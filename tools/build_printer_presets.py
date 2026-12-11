"""Generate the Flan preset index from an official Bambu Studio Resources/profiles folder."""
# SPDX-License-Identifier: GPL-3.0-or-later
import argparse
import json
from pathlib import Path

# These models use a rectangular, square bed and the existing Flan plate layout.
MODELS = ('A1 mini', 'A1', 'P1P', 'P1S', 'P2S', 'X1', 'X1 Carbon', 'X1E', 'X2D')
NOZZLES = ('0.2', '0.4', '0.6', '0.8')
ROOT = Path(__file__).resolve().parents[1]
# One profile per Bambu range in the catalog; every other brand uses the generic one for its type.
GENERICS = ('Generic PLA', 'Generic PLA-CF', 'Generic PETG', 'Generic PETG-CF', 'Generic ABS', 'Generic ASA',
            'Generic PC', 'Generic PA', 'Generic PA-CF')


def catalog_materials():
    ranges = json.loads((ROOT / 'design/filament-ranges.json').read_text())
    return ('Bambu PLA Basic', 'Bambu PLA Matte', *(r['series'] for r in ranges if r['brand'] == 'Bambu Lab'), *GENERICS)


def build(root):
    families = catalog_materials()
    manifest = json.loads((root / 'BBL.json').read_text())

    def load(kind):
        return {entry['name']: json.loads((root / 'BBL' / entry['sub_path']).read_text())
                for entry in manifest[kind + '_list'] if ' template ' not in entry['name']}

    def inherited(settings, name):
        profile = settings[name]
        parent = profile.get('inherits')
        return {**(inherited(settings, parent) if parent else {}), **profile}

    machines, processes, filaments = (load(k) for k in ('machine', 'process', 'filament'))
    filaments = {name: inherited(filaments, name) for name, profile in filaments.items()
                 if profile.get('instantiation') == 'true' and name.split(' @')[0] in families}
    materials = {}
    for name, profile in filaments.items():
        family, _, suffix = name.partition(' @')
        entry = materials.setdefault(family, {'id': profile['filament_id'], 'type': profile['filament_type'][0], 'printers': {}})
        assert (entry['id'], entry['type']) == (profile['filament_id'], profile['filament_type'][0]), name
        entry['printers'][suffix] = profile['compatible_printers']
    assert set(materials) == set(families), set(families) - set(materials)
    # Keep the printers Flan offers, as "<model> <nozzle>" under the profile that names them.
    for family, entry in materials.items():
        served = {}
        for suffix, printers in entry['printers'].items():
            names = [f'{model} {size}' for model in MODELS for size in NOZZLES if f'Bambu Lab {model} {size} nozzle' in printers]
            if names:
                served[suffix] = names
        everyone = [name for names in served.values() for name in names]
        assert len(everyone) == len(set(everyone)), (family, 'two profiles for one printer')
        entry['printers'] = served
    result = {}
    for model in MODELS:
        nozzles = {}
        for diameter in NOZZLES:
            name = f'Bambu Lab {model} {diameter} nozzle'
            machine = inherited(machines, name)
            process = machine['default_print_profile']
            assert name in inherited(processes, process)['compatible_printers'], (name, process)
            points = [tuple(map(float, p.strip().split('x'))) for p in machine['printable_area']]
            bed = int(points[2][0])
            assert points == [(0, 0), (bed, 0), (bed, bed), (0, bed)]
            nozzles[diameter] = {'machine': name, 'process': process}
        # Keep dual-extruder parts reachable by either extruder, including AMS remapping.
        areas = machine.get('extruder_printable_area', [])
        left = max((min(float(p.split('x')[0]) for p in area.split(',')) for area in areas), default=0)
        result[model] = {'bed': bed, 'height': int(machine['printable_height']),
                         'extruders': len(machine['nozzle_diameter']), 'leftInset': left,
                         'headRadius': float(machine['extruder_clearance_max_radius']),
                         'gantryHeight': float(machine['extruder_clearance_height_to_rod']),
                         'nozzles': nozzles}
    return {'vendorVersion': manifest['version'], 'materials': {name: materials[name] for name in families}, 'models': result}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('profiles', type=Path)
    args = parser.parse_args()
    target = ROOT / 'design/bambu-presets.json'
    target.write_text(json.dumps(build(args.profiles), indent=2) + '\n')
