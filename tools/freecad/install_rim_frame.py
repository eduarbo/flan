"""Install the Color rim case and display frame approved on the Flan36 prototype, and remove the Terrace case style.

1. Raise the controller to its measured height: Parameters.MCUBottom 8.2 -> 9.28 mm (Eduardo's photos, 2026-11-25:
   the USB receptacle sits 1.08 mm above the model). The printed controller support follows the parameter; the USB
   openings and the frames' relief over the controller keep their bottoms and grow 1.08 mm upward.
2. Remove the Terrace case style (Eduardo, 2026-11-25): its two case parts and the sketches, extrusions and cuts that
   only they use, in both halves, and its entries in the native recipe receipts.
3. Color rim (rim_frame.py), as printed by Eduardo on the prototype (frame v21, USB clips v22, south clip v23 over the
   screw heads as v25, case v29: an M2 screw in all five mounts and the switch moved through a window, 2026-12-01):
   - the rim base and plate become static shapes (RimBaseInstalled, RimPlateInstalled) derived from their parametric sources, which
     they keep as ParametricSource so build_variant_case.py can derive them again for the larger sizes;
   - the six selected frame styles get a Color rim frame each (RimFrame_<style>, with its colour volumes), which
     replaces the display sled and the electronics cover on this case;
   - the rim base has a relief for SW1's lever and a window through its east wall (rim_switch.py); no printed knob
     (Eduardo, 2026-12-01: the printed knobs did not work).
4. Record which parts each case style uses (CaseStyles): the rim frames only the rim; the published
   frames, the electronics cover and the printed washers only Solid and Level. A rim frame lists the display sled in
   FrameReplaces: the sled stays for a rim case shown without its frame.

Saves a candidate and its receipt; never writes over its source.
Run: python3 tools/freecad/run_macos.py tools/freecad/install_rim_frame.py --source mechanical/revI/Flan36.FCStd
     --output build/rim-frame/Flan36.FCStd --report build/rim-frame/installation.json
SPDX-License-Identifier: GPL-3.0-or-later
"""
import argparse, hashlib, json, os, sys, time, traceback
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import FreeCAD as A, FreeCADGui as G, Part
from check_audit_delivery import shape_digest
import rim_frame as rf

ROOT = Path(__file__).resolve().parents[2]
V = A.Vector
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
MCU_BOTTOM = 9.28
SELECTED = json.loads((ROOT / 'design/frame-selection.json').read_text())['selected']
TERRACE = ('Case_terrace_base', 'Case_terrace_plate', 'SocketH3_terrace', 'AuditUSB_terrace', 'SlimResetAccess_terrace',
           'TerraceCut1', 'TerraceCut0', 'TerraceBand1', 'TerraceBand0', 'TerraceInner1', 'TerraceOuter1', 'TerraceInner0', 'TerraceOuter0',
           'TerraceInner1Sketch', 'TerraceOuter1Sketch', 'TerraceInner0Sketch', 'TerraceOuter0Sketch')
NOT_RIM = ('electronics-lid', 'washer-1', 'washer-2', 'washer-3')      # the rim plate rests on the PCB: no printed washers
FRAME_REPLACES = ['display-sled']                                       # with the rim frame installed the display needs no sled
OTHER_STYLES = ['solid', 'level']


def log(*a): print(*a, file=sys.__stdout__, flush=True)


def containers(doc, obj):
    return [g for g in doc.Objects if obj in getattr(g, 'Group', ())]


def measures(shape):
    b = shape.BoundBox
    return [len(shape.Solids), len(shape.Faces), len(shape.Edges), len(shape.Vertexes), shape.Volume, shape.Area, b.XMin, b.YMin, b.ZMin, b.XMax, b.YMax, b.ZMax]


def feature(doc, name, shape, label, home, **props):
    """A hidden static shape in the same containers as `home`, with string/link/list properties."""
    o = doc.addObject('Part::Feature', name); o.Shape = shape; o.Label = label; o.Visibility = False
    for g in containers(doc, home): g.addObject(o)
    for key, value in props.items():
        kind = ('App::PropertyLink' if isinstance(value, A.DocumentObject) else 'App::PropertyLinkList' if isinstance(value, list) and value and isinstance(value[0], A.DocumentObject)
                else 'App::PropertyStringList' if isinstance(value, list) else 'App::PropertyBool' if isinstance(value, bool) else 'App::PropertyString')
        o.addProperty(kind, key, 'Rim'); setattr(o, key, value)
    return o


def case_styles(o, styles):
    if 'CaseStyles' not in o.PropertiesList: o.addProperty('App::PropertyStringList', 'CaseStyles', 'Rim', 'Case styles this part is used with')
    o.CaseStyles = styles


def drop_terrace(doc, prefix):
    """Remove the Terrace objects of one half, after checking nothing else uses them."""
    names = [prefix + n for n in TERRACE]
    objs = [doc.getObject(n) for n in names]
    assert all(objs), [n for n, o in zip(names, objs) if o is None]
    for o in objs:
        users = [u.Name for u in o.InList if u.Name not in names and o not in getattr(u, 'Group', ())]
        assert not users, (o.Name, 'still used by', users)
    for n in names: doc.removeObject(n)
    return names


def derive(doc, side, profiles):
    """Every Color rim shape of one half from the current native document: base, plate, and per selected frame style
    the frame, its colour volumes and its press-fit solids, with their reports. The screws are taken as the envelope of
    any M2 screw the case takes (rim_frame.common_screws), at their own places."""
    prefix = 'L_' if side == 'left' else 'R_'
    get = lambda n: doc.getObject(prefix + n)
    parts = rf.common_screws({o.PartID.split('-', 1)[1]: o.Shape for o in doc.Objects if getattr(o, 'PartID', '').startswith(side + '-')})
    prof = profiles[side]; O, I, H = rf.profiles(prof['outer'], prof['inner'], prof['hood'])
    rb, rp = get('RimBaseInstalled'), get('RimPlateInstalled')
    src_base = rb.ParametricSource if rb else get('Case_rim_base').Links[0]
    src_plate = rp.ParametricSource if rp else get('Case_rim_plate').Links[0]
    t = time.time()
    base, base_info = rf.rim_base(src_base.Shape, src_plate.Shape, side, O, I, H, parts)
    plate, plate_info = rf.rim_plate(src_plate.Shape, side, I, {n: s for n, s in parts.items() if n.startswith('screw-')})
    log(side, f'rim base and plate {time.time() - t:.0f} s')
    usb, usb_info = rf.usb_end(parts)
    out = {'src_base': src_base, 'src_plate': src_plate, 'base': base, 'plate': plate, 'frames': {},
           'report': {'base': base_info, 'plate': plate_info, 'usb': usb_info, 'frames': {}}}
    for style in SELECTED:
        t = time.time()
        old = get(f'FlushFrame_{style}_Final')
        colours = {c.ColorRole: c.Shape for c in old.MaterialParts if c.ColorRole != 'body'}
        shape, vols, press, info = rf.frame(old.Shape, colours, side, parts, base, plate, usb, O, I, H, get('SlimDisplayMaleSpacer').Shape)
        # Like the published flush frames: the body and colour volumes fused without merging their faces, so every
        # face belongs to one colour (configuration.apply_finish colours them in FreeCAD).
        split = vols['body'].multiFuse([v for r, v in vols.items() if r != 'body'])
        assert split.isValid() and len(split.Solids) == 1 and abs(split.Volume - shape.Volume) < 1e-3, (side, style, 'split frame')
        shape = split
        info['clip_contact_with_base_mm3'] = info['usb_clips']['seated_overlap_with_base_mm3']
        info['clip_contact_with_plate_mm3'] = info['south_clip']['seated_overlap_with_plate_mm3']
        info['plate_overlap_mm3'] = round(shape.common(plate).Volume, 5)
        assert abs(info['plate_overlap_mm3'] - info['clip_contact_with_plate_mm3']) < 1e-3, (side, style, 'frame meets the plate outside its south clip')
        out['frames'][style] = (old, shape, vols, press)
        out['report']['frames'][style] = {k: v for k, v in info.items() if k != 'insertion_path'} | {'insertion_path_steps': len(info['insertion_path'])}
        log(side, style, f'{time.time() - t:.0f} s', info['colour_volumes_mm3'], 'strip', info['old_window_strip_role'])
    return out


def update(doc, profiles=None):
    """Derive the installed Color rim shapes again from their sources, after a parametric change (common_fasteners.py)."""
    profiles = profiles or json.loads((ROOT / 'design/revI-profiles.json').read_text())
    poses = {q: A.Placement(doc.getObject(q + 'Half').Placement) for q in ('L_', 'R_')}
    for q in poses: doc.getObject(q + 'Half').Placement = A.Placement()
    doc.recompute()
    report = {}
    for side, prefix in (('left', 'L_'), ('right', 'R_')):
        d = derive(doc, side, profiles)
        doc.getObject(prefix + 'RimBaseInstalled').Shape = d['base']; doc.getObject(prefix + 'RimPlateInstalled').Shape = d['plate']
        for style, (old, shape, vols, press) in d['frames'].items():
            fo = doc.getObject(f'{prefix}RimFrame_{style}'); fo.Shape = shape; fo.PressParts.Shape = press
            assert sorted(p.ColorRole for p in fo.MaterialParts) == sorted(vols), (side, style, 'colour roles changed')
            for part in fo.MaterialParts: part.Shape = vols[part.ColorRole]
            fo.CaseContactMM3 = d['report']['frames'][style]['clip_contact_with_base_mm3']
            fo.PlateContactMM3 = d['report']['frames'][style]['clip_contact_with_plate_mm3']
        report[side] = d['report']
    for q, pose in poses.items(): doc.getObject(q + 'Half').Placement = pose
    doc.recompute()
    return report


def run():
    argv = sys.argv[1:]
    while argv and not argv[0].startswith('--'): argv.pop(0)
    p = argparse.ArgumentParser()
    p.add_argument('--source', type=Path, required=True); p.add_argument('--output', type=Path, required=True); p.add_argument('--report', type=Path, required=True)
    a = p.parse_args(argv)
    digest = sha(a.source); assert a.source.resolve() != a.output.resolve() and not a.output.exists()
    profiles = json.loads((ROOT / 'design/revI-profiles.json').read_text())
    G.showMainWindow(); G.getMainWindow().hide(); doc = A.openDocument(str(a.source)); doc.recompute()
    poses = {q: A.Placement(doc.getObject(q + 'Half').Placement) for q in ('L_', 'R_')}
    for q in poses: doc.getObject(q + 'Half').Placement = A.Placement()
    doc.recompute()
    report = {'schema': 'flan-rim-frame-1', 'parent_source_sha256': digest, 'installer_sha256': sha(__file__),
              'modules_sha256': {m: sha(Path(__file__).parent / m) for m in ('rim_frame.py', 'rim_bay.py', 'rim_switch.py')},
              'mcu_bottom_mm': [float(doc.Parameters.MCUBottom), MCU_BOTTOM], 'frame_styles': SELECTED,
              'case_styles': {'rim': 'Color rim frame, plate on the PCB, switch window', 'solid': 'published frames', 'level': 'published frames'},
              'not_with_rim': list(NOT_RIM), 'replaced_by_the_rim_frame': FRAME_REPLACES, 'halves': {}, 'physical_acceptance': 'Flan36 prototype printed and assembled by Eduardo through v28 (2026-11-30); v29 (screws in H4 and H5, south beam over their heads) not printed yet; larger sizes not printed'}
    # Unrelated parts must not change; what the controller height and this installer change is listed.
    changed = ('mcu', 'mcu-riser', 'tray', 'electronics-lid')
    kept = {o.Name: (shape_digest(o.Shape), measures(o.Shape)) for o in doc.Objects if hasattr(o, 'Shape') and getattr(o, 'PartID', '') and o.PartID.split('-', 1)[1] not in changed}
    # 1. controller height
    # The USB openings and the frames' relief over the controller follow MCUBottom; their bottoms stay where they were
    # and only their tops rise with the controller, so no strip of a published frame is left under the receptacle.
    rise = MCU_BOTTOM - float(doc.Parameters.MCUBottom)
    for q in poses:
        for name, below in (('USBPlugAccess', 2.3), ('AuditUSBAccess', 2.3), ('MCUCornerClearance', 2.6)):
            o = doc.getObject(q + name); assert o.ExpressionEngine and ('.Placement.Base.z', f'Parameters.MCUBottom - {below} mm') in o.ExpressionEngine, (q, name)
            o.setExpression('Placement.Base.z', f'Parameters.MCUBottom - {below + rise:.2f} mm'); o.Height = o.Height.Value + rise
    t = time.time(); doc.Parameters.set('MCUBottom', f'={MCU_BOTTOM} mm'); doc.recompute()
    bad = [o.Name for o in doc.Objects if 'Invalid' in o.State or 'Error' in o.State]; assert not bad, bad[:20]
    log(f'controller raised, recompute {time.time() - t:.0f} s')
    # 2. Terrace
    for q in poses: report['halves'].setdefault('left' if q == 'L_' else 'right', {})['terrace_objects_removed'] = drop_terrace(doc, q)
    for marker, path in (('SocketH3Clearance', 'changes'), ('BaseSupports', 'bases')):
        o = doc.getObject(marker); recipe = json.loads(o.RecipeJSON)
        for side in ('left', 'right'): recipe['halves'][side][path].pop('terrace')
        o.RecipeJSON = json.dumps(recipe, sort_keys=True)
    doc.recompute()
    assert not [o.Name for o in doc.Objects if 'terrace' in o.Name.lower() or 'terrace' in o.Label.lower()], 'Terrace object left'
    # 3. Color rim, per half
    for side, prefix in (('left', 'L_'), ('right', 'R_')):
        get = lambda n: doc.getObject(prefix + n)
        d = derive(doc, side, profiles)
        rb = feature(doc, prefix + 'RimBaseInstalled', d['base'], 'Color rim · base (installed)', d['src_base'], ParametricSource=d['src_base'], Recipe='rim_frame.rim_base')
        rp = feature(doc, prefix + 'RimPlateInstalled', d['plate'], 'Color rim · plate (installed)', d['src_plate'], ParametricSource=d['src_plate'], Recipe='rim_frame.rim_plate')
        get('Case_rim_base').Links = [rb]; get('Case_rim_plate').Links = [rp]
        for style, (old, shape, vols, press) in d['frames'].items():
            roles = [feature(doc, f'{prefix}RimFrame_{style}_{r}', v, f'Color rim frame · {style} · {r}', old, ColorRole=r) for r, v in vols.items()]
            pp = feature(doc, f'{prefix}RimFrame_{style}_press', press, f'Color rim frame · {style} · press-fit ribs and catches', old)
            fo = feature(doc, f'{prefix}RimFrame_{style}', shape, f'Color rim frame · {style}', old, FrameStyle=style, FrameCase='rim', CaseStyles=['rim'],
                         MaterialParts=roles, PressParts=pp, SourceFrame=old, PrototypePrintable=True, FrameReplaces=FRAME_REPLACES)
            fo.addProperty('App::PropertyFloat', 'CaseContactMM3', 'Rim', 'Designed contact with the rim base: the USB clips\' teeth preloaded against their grooves')
            fo.CaseContactMM3 = d['report']['frames'][style]['clip_contact_with_base_mm3']
            fo.addProperty('App::PropertyFloat', 'PlateContactMM3', 'Rim', 'Designed contact with the rim plate: the south clip\'s tooth preloaded against its groove')
            fo.PlateContactMM3 = d['report']['frames'][style]['clip_contact_with_plate_mm3']
        # 4. which parts each case style uses
        for o in doc.Objects:
            if not o.Name.startswith(prefix): continue
            if getattr(o, 'PartID', '').split('-', 1)[-1] in NOT_RIM: case_styles(o, OTHER_STYLES)
            if o.Name.startswith(prefix + 'FlushFrame_') and o.Name.endswith('_Final'): case_styles(o, OTHER_STYLES)
        report['halves'][side].update(d['report'])
    doc.recompute()
    bad = [o.Name for o in doc.Objects if 'Invalid' in o.State or 'Error' in o.State]; assert not bad, bad[:20]
    for name, (d, m) in kept.items():                                      # a part that only gained CaseStyles is recomputed: same shape
        now = doc.getObject(name).Shape
        assert shape_digest(now) == d or (measures(now)[:4] == m[:4] and all(abs(u - v) < 1e-6 * max(1, abs(u)) for u, v in zip(measures(now)[4:], m[4:]))), ('Unrelated part changed', name)
    marker = doc.addObject('App::DocumentObjectGroup', 'RimFrame'); marker.addProperty('App::PropertyString', 'RecipeJSON'); marker.RecipeJSON = json.dumps(report, sort_keys=True)
    for q, pose in poses.items(): doc.getObject(q + 'Half').Placement = pose
    doc.recompute(); a.output.parent.mkdir(parents=True, exist_ok=True); doc.saveAs(str(a.output)); A.closeDocument(doc.Name)
    # Reopen both files: every kept part must measure the same.
    original = A.openDocument(str(a.source))
    for q in poses: original.getObject(q + 'Half').Placement = A.Placement()
    original.recompute()
    was = {name: (shape_digest(original.getObject(name).Shape), measures(original.getObject(name).Shape)) for name in kept}
    A.closeDocument(original.Name)
    doc = A.openDocument(str(a.output)); doc.recompute(); assert not any('Invalid' in o.State or 'Error' in o.State for o in doc.Objects)
    for q in poses: doc.getObject(q + 'Half').Placement = A.Placement()
    doc.recompute()
    same = {}
    for name, (old_digest, old) in was.items():
        now = doc.getObject(name).Shape
        if shape_digest(now) == old_digest: same[name] = 'identical serialized BRep'
        else:
            new = measures(now)
            assert old[:4] == new[:4] and all(abs(u - v) < 1e-6 * max(1, abs(u)) for u, v in zip(old[4:], new[4:])), ('Unrelated part changed after reopening', name, old, new)
            same[name] = 'same topology counts, volume, area and bounds'
    for q in poses:
        for style in ('solid', 'rim', 'level'):
            for g in ('base', 'plate'):
                s = doc.getObject(f'{q}Case_{style}_{g}').Shape; assert s.isValid() and len(s.Solids) == 1, (q, style, g)
        for style in SELECTED:
            f = doc.getObject(f'{q}RimFrame_{style}'); assert f and f.Shape.isValid() and len(f.Shape.Solids) == 1, (q, style)
    assert abs(float(doc.Parameters.MCUBottom) - MCU_BOTTOM) < 1e-9
    A.closeDocument(doc.Name); assert sha(a.source) == digest
    report.update(source_sha256=sha(a.output), saved_reopened=True, unrelated_parts_unchanged=len(same),
                  unrelated_part_comparisons={k: v for k, v in same.items() if v != 'identical serialized BRep'}, passed=True)
    a.report.parent.mkdir(parents=True, exist_ok=True); a.report.write_text(json.dumps(report, indent=2) + '\n')
    log(f'PASS: controller at {MCU_BOTTOM} mm, Terrace removed, Color rim base, plate and {len(SELECTED)} frames per half; {len(same)} other parts unchanged after reopening')


if __name__ == '__main__':
    try: run()
    except Exception: traceback.print_exc(file=sys.__stderr__); sys.__stderr__.flush(); os._exit(1)
    os._exit(0)
