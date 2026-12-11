"""Build the filament catalog from the color tables their manufacturers publish.

Writes design/filament-ranges.json and design/filament-color-codes.json. Spool ids are
"<series>/<color>" and live in people's browsers, share links and saved designs, so a rebuild
keeps every published id and color, and only adds to them.

    python3 tools/build_filament_catalog.py /Applications/BambuStudio.app/Contents/Resources/profiles
"""
# SPDX-License-Identifier: GPL-3.0-or-later
import argparse
import collections
import html
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RANGES = ROOT / 'design/filament-ranges.json'
CODES = ROOT / 'design/filament-color-codes.json'
HEX = re.compile(r'#?([0-9A-Fa-f]{6})(?:FF)?$')
# Prusa's measured value for its colorless PETG. Bambu lists its colorless filaments as #00000000.
COLORLESS = '#E4E7E3'

BAMBU = 'https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json'
POLYMAKER = 'https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances'
OVERTURE = 'https://wiki.overture3d.com/en/Basics/HexCode'
PRUSA = 'https://help.prusa3d.com/article/hueforge-filament-transparency-values-and-hexcodes_762314'
SUNLU = 'https://store.sunlu.com/products/'
ELEGOO = 'https://us.elegoo.com/products/'

# Rigid filaments only: a case, plate, frame or keycap. (name in the table, line, polymer[, Studio type])
# The type picks a generic profile for a brand without its own, and defaults to the polymer.
BAMBU_LINES = [
    *((line, line, 'PLA') for line in (
        'PLA Lite', 'PLA Tough+', 'PLA Tough', 'PLA Pure', 'PLA Silk+', 'PLA Silk', 'PLA Translucent', 'PLA Metal',
        'PLA Galaxy', 'PLA Sparkle', 'PLA Marble', 'PLA Wood', 'PLA Glow', 'PLA Palette', 'PLA Dynamic', 'PLA Aero', 'PLA-CF')),
    *((line, line, 'PETG') for line in ('PETG Basic', 'PETG Matte', 'PETG Translucent', 'PETG-CF')),
    ('ABS', 'ABS', 'ABS'), ('ABS-GF', 'ABS-GF', 'ABS'),
    ('ASA', 'ASA', 'ASA'), ('ASA Aero', 'ASA-Aero', 'ASA'), ('ASA-CF', 'ASA-CF', 'ASA'),
    ('PC', 'PC', 'PC'), ('PC FR', 'PC FR', 'PC'),
    *((line, line, 'PA') for line in ('PA6-GF', 'PA6-CF', 'PAHT-CF', 'PPA-CF')),
    ('PET-CF', 'PET-CF', 'PET'), ('PPS-CF', 'PPS-CF', 'PPS'),
]
POLYMAKER_LINES = [
    *((f'Panchroma {effect} PLA', f'Panchroma {effect}', 'PLA') for effect in (
        'Satin', 'Silk', 'Metallic', 'Starlight', 'Galaxy', 'Celestial', 'Neon', 'Luminous', 'Translucent', 'Marble')),
    ('PolyLite PLA', 'PolyLite PLA', 'PLA'), ('PolyTerra PLA', 'PolyTerra PLA', 'PLA'),
    ('PolyTerra PLA+', 'PolyTerra PLA+', 'PLA'), ('PolyLite PLA Pro', 'PolyLite PLA Pro', 'PLA'),
    ('Polymaker PLA Pro', 'PLA Pro', 'PLA'), ('PolyMax PLA', 'PolyMax PLA', 'PLA'),
    ('PolySonic PLA', 'PolySonic PLA', 'PLA'), ('Polymaker HT-PLA', 'HT-PLA', 'PLA'),
    ('Polymaker HT-PLA-GF', 'HT-PLA-GF', 'PLA', 'PLA-CF'), ('PolyLite PLA-CF', 'PolyLite PLA-CF', 'PLA', 'PLA-CF'),
    ('Wood PLA', 'Wood PLA', 'PLA'),
    ('Polymaker PETG', 'PETG', 'PETG'), ('PolyLite PETG', 'PolyLite PETG', 'PETG'), ('PolyMax PETG', 'PolyMax PETG', 'PETG'),
    ('Fiberon PETG-rCF08', 'Fiberon PETG-rCF08', 'PETG', 'PETG-CF'),
    ('PolyLite ABS', 'PolyLite ABS', 'ABS'),
    ('Polymaker ASA', 'ASA', 'ASA'), ('PolyLite ASA', 'PolyLite ASA', 'ASA'), ('Fiberon ASA-CF08', 'Fiberon ASA-CF08', 'ASA'),
    ('PolyMax PC', 'PolyMax PC', 'PC'), ('PolyLite PC', 'PolyLite PC', 'PC'),
    ('Fiberon PA6-GF25', 'Fiberon PA6-GF25', 'PA', 'PA-CF'), ('Fiberon PA6-CF20', 'Fiberon PA6-CF20', 'PA', 'PA-CF'),
    ('Fiberon PA12-CF10', 'Fiberon PA12-CF10', 'PA', 'PA-CF'), ('Fiberon PA612-CF15', 'Fiberon PA612-CF15', 'PA', 'PA-CF'),
]
OVERTURE_LINES = [
    ('Overture PLA Professional', 'PLA Professional', 'PLA'), ('Overture Super PLA+', 'Super PLA+', 'PLA'),
    ('Overture Matte PLA', 'Matte PLA', 'PLA'), ('Overture Silk PLA', 'Silk PLA', 'PLA'), ('Overture Rock PLA', 'Rock PLA', 'PLA'),
    ('Overture Easy PLA', 'Easy PLA', 'PLA'), ('Overture Air PLA', 'Air PLA', 'PLA'),
    ('Overture ABS', 'ABS', 'ABS'), ('Overture ASA', 'ASA', 'ASA'),
    ('Oveture PC Profesional', 'PC Professional', 'PC'), ('Overture Easy Nylon', 'Easy Nylon', 'PA'),
]
PRUSA_LINES = [
    ('Prusament PLA', 'PLA', 'PLA'), ('Prusament Woodfill', 'Woodfill', 'PLA'), ('Prusament PETG', 'PETG', 'PETG'),
    ('Prusament ASA', 'ASA', 'ASA'), ('Prusament PC Blend', 'PC Blend', 'PC'),
]
SUNLU_LINES = [
    ('over-6kg-of-pla-pla-meta-3d-filaments-1kg-2-2lbs-fit-most-of-fdm-printer', 'PLA', 'PLA'),
    ('over-6kg-bundle-sale-pla-and-pla-plus-pla-meta-macaron-filament1kg-roll', 'PLA+', 'PLA'),
    ('moq-6-rolls-high-speed-pla-filament-1kg', 'High Speed PLA', 'PLA'),
    ('moq-6kg-high-speed-pla-2-0hspla-plus-2-0-high-speed-3d-printer-filament-1kg', 'High Speed PLA+ 2.0', 'PLA'),
    ('moq-6kg-high-speed-matte-pla-3d-printer-filament-1kg', 'High Speed Matte PLA', 'PLA'),
    ('over-6kg-of-sunlu-silk-pla-3d-printer-filament-1-75mm-1kg-2-2lbs', 'Silk PLA+', 'PLA'),
    ('high-speed-matte-petg-3d-printer-filament-1kg', 'High Speed Matte PETG', 'PETG'),
    ('over-6kg-bundle-sale-abs-filament-1kg-roll', 'ABS', 'ABS'),
    ('sunlu-asa-filament-1-75mm', 'ASA', 'ASA'),
]
ELEGOO_LINES = [
    ('pla-filament-1-75mm-colored-1kg', 'PLA', 'PLA'),
    ('pla-basic-filament-1-75mm-colored-1kg', 'PLA Basic', 'PLA'),
    ('elegoo-pla-plus-3d-printer-filament-1-75mm-colored-1kg', 'PLA Plus', 'PLA'),
    ('elegoo-rapid-pla-plus-filament-1-75mm-colored-1kg', 'Rapid PLA Plus', 'PLA'),
    ('pla-pro-filament-1-75mm-colored-1kg', 'PLA Pro', 'PLA'),
    ('pla-matte-filament-1-75mm-colored-1kg', 'PLA Matte', 'PLA'),
    ('elegoo-silk-pla-filament-1-75mm-colored-1kg', 'PLA Silk', 'PLA'),
    ('pla-metal-filament-1-75-mm-colored-1-kg', 'PLA Metallic', 'PLA'),
    ('pla-translucent', 'PLA Translucent', 'PLA'), ('pla-wood', 'PLA Wood', 'PLA'), ('pla-glow', 'PLA Glow', 'PLA'),
    ('pla-cf-filament-1-75mm-black-1kg', 'PLA-CF', 'PLA', 'PLA-CF'),
    ('petg-hf', 'PETG HF', 'PETG'), ('petg-pro-filament-1-75mm-colored-1kg', 'PETG Pro', 'PETG'),
    ('petg-translucent', 'PETG Translucent', 'PETG'), ('petg-glitter', 'PETG Glitter', 'PETG'),
    ('petg-cf-filament-1-75mm-colored-1kg', 'PETG-CF', 'PETG', 'PETG-CF'),
    ('petg-gf-filament-1-75mm-colored-1kg', 'PETG-GF', 'PETG', 'PETG-CF'),
    ('abs-filament-1-75mm-colored-1kg', 'ABS', 'ABS'),
    ('asa-filament-1-75mm-colored-1kg', 'ASA', 'ASA'), ('asa-cf', 'ASA-CF', 'ASA'),
]
# Spelling slips in the shops' own option names.
SPELLING = {'Megenta': 'Magenta', 'Crytal White': 'Crystal White'}


def fetch(url, cache):
    saved = cache / re.sub(r'[^a-z0-9.-]+', '_', url.split('//')[1].lower())
    if not saved.exists():
        request = urllib.request.Request(url, headers={'User-Agent': 'flan-filament-catalog'})
        saved.write_bytes(urllib.request.urlopen(request, timeout=60).read())
    return saved.read_text(errors='replace')


def rows(page):
    """Every table row of a page, as plain text cells."""
    for row in re.findall(r'(?s)<tr.*?</tr>', page):
        yield [re.sub(r'[\s​]+', ' ', html.unescape(re.sub(r'<[^>]+>', '', cell))).strip()
               for cell in re.findall(r'(?s)<t[dh].*?</t[dh]>', row)]


def short(name, line):
    """A color's name without the words its line already says: "Silk Gold" in "PLA Silk" is "Gold"."""
    name = SPELLING.get(name, name)
    for word in ('Carbon Fiber', 'Glass Fiber', *re.split(r'[ +-]', line)):
        if word and re.match(re.escape(word) + ' [A-Z]', name):
            name = name[len(word) + 1:]
    return name


class Catalog:
    def __init__(self):
        self.ranges = json.loads(RANGES.read_text())
        self.codes = json.loads(CODES.read_text())
        self.added = 0

    def add(self, brand, line, material, kind, source, colors, codes=None, series=None):
        series = series or f'{brand} {line}'
        entry = next((r for r in self.ranges if r['series'] == series), None)
        if not entry:
            entry = {'series': series, 'brand': brand, 'line': line, 'material': material, 'source': source, 'colors': {}}
            if kind != material:
                entry['type'] = kind
            self.ranges.append(entry)
        assert colors, f'No colors for {series}: did {source} change?'
        for name, value in colors.items():
            if name not in entry['colors']:
                entry['colors'][name] = value.upper()
                self.added += 1
        if codes:
            self.codes[series] = {**self.codes.get(series, {}), **codes}


def spec(line):
    name, title, material, *kind = line
    return name, title, material, kind[0] if kind else material


def bambu(catalog, profiles):
    table = collections.defaultdict(list)
    for color in json.loads((profiles / 'BBL/filament/filaments_color_codes.json').read_text())['data']:
        if len(color['fila_color']) == 1:   # gradients and dual colors have no single value
            table[color['fila_type']].append(color)
    for name, line, material, kind in map(spec, BAMBU_LINES):
        colors, codes = {}, {}
        for color in sorted(table[name], key=lambda c: c['fila_color_code']):
            title, value = color['fila_color_name']['en'], color['fila_color'][0]
            assert title not in colors, (name, title)
            colors[title] = COLORLESS if value == '#00000000' else value[:7]
            codes[title] = color['fila_color_code']
        catalog.add('Bambu Lab', line, material, kind, BAMBU, colors, codes, series='Bambu ' + line)


def polymaker(catalog, cache):
    table = collections.defaultdict(lambda: collections.defaultdict(list))
    for row in rows(fetch(POLYMAKER + '.md', cache)):
        if len(row) == 5 and re.fullmatch(r'#[0-9A-Fa-f]{6}', row[3]):
            table[row[1]][re.sub(r' ?\*\d+$', '', row[2])].append(row[3])
    for name, line, material, kind in map(spec, POLYMAKER_LINES):
        # One row per weight and diameter: the value most of them share, the newest if they disagree.
        colors = {short(color, line): max(reversed(values), key=values.count) for color, values in table[name].items()}
        catalog.add('Polymaker', line, material, kind, POLYMAKER, colors)


def overture(catalog, cache):
    table = collections.defaultdict(dict)
    for row in rows(fetch(OVERTURE, cache)):
        if len(row) == 3 and re.fullmatch(r'#[0-9A-Fa-f]{6}', row[2]):
            table[row[0]].setdefault(row[1], row[2])
    for name, line, material, kind in map(spec, OVERTURE_LINES):
        catalog.add('Overture', line, material, kind, OVERTURE, {short(c, line): v for c, v in table[name].items()})


def prusament(catalog, cache):
    found = [(row[1], HEX.fullmatch(row[3])) for row in rows(fetch(PRUSA, cache)) if len(row) == 5]
    for name, line, material, kind in map(spec, PRUSA_LINES):
        colors = {}
        for title, value in found:
            title = re.sub(r' \d[\d.]* ?[Kk]?g$', '', title)
            # Filled and flame-retardant grades are other materials sold under the same name.
            if value and title.startswith(name + ' ') and not re.search(r'Recycled|Carbon|Magnetite|Tungsten|V0', title):
                colors[title[len(name) + 1:].removeprefix('Premium ').removeprefix('Blend ')] = '#' + value[1]
        catalog.add('Prusament', line, material, kind, PRUSA, colors)


def sunlu(catalog, cache):
    for handle, line, material, kind in map(spec, SUNLU_LINES):
        colors = {}
        for row in rows(fetch(SUNLU + handle, cache)):
            if len(row) == 3 and re.fullmatch(r'#[0-9a-f]{6}', row[1]):
                title = re.fullmatch(r'(?:Purple|Blue|Orange) \((.+)\)', row[0])
                colors.setdefault(title[1] if title else row[0].removesuffix(' (Wood)'), row[1])
        catalog.add('SUNLU', line, material, kind, SUNLU + handle, colors)


def elegoo(catalog, cache):
    for handle, line, material, kind in map(spec, ELEGOO_LINES):
        page, colors = fetch(ELEGOO + handle, cache), {}
        for option in re.finditer(r'<input\s[^>]*name="[Cc]olor"[^>]*value="([^"]+)"[^>]*>', page):
            value = re.search(r'--option-color:\s*(#[0-9A-Fa-f]{6})\b', page[option.end():option.end() + 400])
            if value:   # dual colors and glitter show a photo instead
                colors.setdefault(short(html.unescape(option[1]), line), value[1])
        catalog.add('ELEGOO', line, material, kind, ELEGOO + handle, colors)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('profiles', type=Path, help='Bambu Studio Resources/profiles folder')
    parser.add_argument('--cache', type=Path, default=ROOT / 'build/filament-sources', help='downloaded tables; delete to refresh')
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    catalog = Catalog()
    bambu(catalog, args.profiles)
    for brand in (polymaker, overture, prusament, sunlu, elegoo):
        brand(catalog, args.cache)
    RANGES.write_text(json.dumps(catalog.ranges, indent=2, ensure_ascii=False) + '\n')
    CODES.write_text(json.dumps(catalog.codes, indent=2, ensure_ascii=False) + '\n')
    total = sum(len(r['colors']) for r in catalog.ranges)
    print(f'{catalog.added} colors added; {total} in {len(catalog.ranges)} ranges.')


if __name__ == '__main__':
    main()
