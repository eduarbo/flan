#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Keep the art that only one design draws compressed in flash, and only that design's in RAM.

The headers listed in GROUPS stay the art's source: their pack scripts write them as before. This
reads every integer array of at least MIN_BYTES in them and gives each group a struct of its arrays,
deflated on its own. The groups share one buffer in RAM, `union flan_art`, as large as the largest
group: the drawing of a design calls flan_art_need() for its group, which inflates it there unless it
is already there. Each pet and the cat are groups of their own: only their own design draws each.
Art that many designs draw (the acts) stays plain in flash.

  firmware/display/packed/art.h      the union of the groups
  firmware/display/packed/store.inc  the deflated groups and flan_art_need(), included by assets.c
  firmware/display/packed/<stem>.h   one per source: each array's name stands for its copy in RAM

A file that draws includes the source header, then its packed/<stem>.h. The arrays in the source are
then never referenced, so the compiler leaves them out of the image.

  pack_art.py          write the files
  pack_art.py --check  fail unless the packed files hold exactly the art the sources hold now
"""
from pathlib import Path
import argparse, hashlib, re, struct, sys, zlib

ROOT = Path(__file__).resolve().parents[2]
DISPLAY = ROOT / 'firmware/display'
OUT = DISPLAY / 'packed'
GROUPS = {
    # Nutria and Entre mareas are two designs: each view draws only its own poses.
    'otter': ['design/proposals/otter-native-20261130/feeding-poses.h',
              'design/proposals/otter-native-20261130/behavior-poses.h',
              'design/proposals/otter-native-20261130/pup-poses.h'],
    'otter_side': ['design/proposals/otter-native-20261130/side-poses.h'],
    'forest': ['design/proposals/panoramas-20261130/forest.h',
               'design/proposals/panoramas-20261130/deer-poses.h',
               'design/proposals/panoramas-20261130/fox-poses.h',
               'design/proposals/panoramas-20261130/forest-turns.h'],
    'train': ['design/proposals/panoramas-20261130/train.h'],
    'paradise': ['design/proposals/panoramas-20261130/paradise.h'],
    # Written by tools/display_preview/export_firmware_assets.mjs. One per design, so the buffer is
    # the size of the largest, not of all of them. Luna, the bunny and the frog keep flan_pets' order.
    'luna': ['firmware/display/luna-art.h'],
    'bunny': ['firmware/display/bunny-art.h'],
    'frog': ['firmware/display/frog-art.h'],
    'bongo': ['firmware/display/bongo-art.h'],
}
SOURCES = [source for sources in GROUPS.values() for source in sources]
MIN_BYTES = 32
TYPES = {'uint8_t': 'B', 'int8_t': 'b', 'uint16_t': 'H', 'int16_t': 'h', 'uint32_t': 'I', 'int32_t': 'i'}
DECLARATION = re.compile(r'^(?:static\s+)?const\s+(?P<type>u?int(?:8|16|32)_t)\s+(?P<name>\w+)\s*(?P<dims>(?:\[\s*\d*\s*\])+)\s*=\s*\{', re.M)
TOKEN = re.compile(r'\s*(?:(\{)|(\})|(,)|(0[xX][0-9a-fA-F]+|-?\d+)[uU]?)')


def parse(text, at):
    """The braced initializer that starts at text[at] == '{', as nested lists, and where it ends."""
    stack, i = [[]], at
    while True:
        m = TOKEN.match(text, i)
        if not m:
            raise SystemExit(f'cannot read the initializer near: {text[i:i + 40]!r}')
        i = m.end()
        if m.group(1):
            stack.append([])
        elif m.group(2):
            done = stack.pop()
            stack[-1].append(done)
            if len(stack) == 1:
                return stack[0][0], i
        elif m.group(4):
            stack[-1].append(int(m.group(4), 0))


def flatten(node, dims):
    """Row-major elements of an array of these dimensions, zero-filled as C fills them."""
    inner = 1
    for d in dims[1:]:
        inner *= d
    out = []
    if all(isinstance(x, list) for x in node):
        for x in node:
            out += flatten(x, dims[1:]) if len(dims) > 1 else x
    else:
        if any(isinstance(x, list) for x in node):
            raise SystemExit('mixed braces are not supported')
        out = list(node)
    count = dims[0] * inner if dims and dims[0] else None
    if count is not None:
        if len(out) > count:
            raise SystemExit('too many initializers')
        out += [0] * (count - len(out))
    return out


def arrays(path):
    text = path.read_text()
    found = []
    for m in DECLARATION.finditer(text):
        dims = [int(d) if d.strip() else 0 for d in re.findall(r'\[\s*(\d*)\s*\]', m.group('dims'))]
        node, end = parse(text, m.end() - 1)
        if not dims[0]:
            if len(dims) > 1:
                raise SystemExit(f'{m.group("name")}: give every dimension')
            dims[0] = len(node)
        values = flatten(node, dims)
        code = TYPES[m.group('type')]
        size = struct.calcsize(code)
        if len(values) * size < MIN_BYTES:
            continue
        if code.isupper():
            values = [v & (256 ** size - 1) for v in values]
        found.append(dict(name=m.group('name'), type=m.group('type'), dims=dims, size=size,
                          data=struct.pack('<%d%s' % (len(values), code), *values), source=path))
    return found


def collect():
    """Each group's arrays, widest elements first: with every size a multiple of its element, a
    group's struct has no padding."""
    groups, names = {}, []
    for group, sources in GROUPS.items():
        every = []
        for source in sources:
            every += arrays(ROOT / source)
        every.sort(key=lambda a: -a['size'])
        groups[group] = every
        names += [a['name'] for a in every]
    duplicate = {n for n in names if names.count(n) > 1}
    if duplicate:
        raise SystemExit(f'two arrays share a name: {sorted(duplicate)}')
    return groups


def stem(source):
    return Path(source).stem


def deflate(raw):
    packer = zlib.compressobj(9, zlib.DEFLATED, -15, 9)
    deflated = packer.compress(raw) + packer.flush()
    if zlib.decompress(deflated, -15) != raw:
        raise SystemExit('deflate round trip failed')
    return deflated


def write(groups):
    head = '/* SPDX-License-Identifier: GPL-3.0-or-later */\n/* Generated by tools/display_preview/pack_art.py. Do not edit. */\n'
    raws = {g: b''.join(a['data'] for a in every) for g, every in groups.items()}
    deflated = {g: deflate(raw) for g, raw in raws.items()}
    art = (head + '#pragma once\n#include <stdint.h>\n'
           f'/* {sum(map(len, raws.values()))} bytes of art in {len(groups)} groups, {sum(map(len, deflated.values()))} in flash, '
           f'{max(map(len, raws.values()))} in RAM. */\n'
           'enum flan_art_group { ' + ', '.join(f'FLAN_ART_{g.upper()}' for g in groups) + ', FLAN_ART_GROUPS };\n'
           'union flan_art {\n')
    for g, every in groups.items():
        art += f'    struct {{  /* {len(raws[g])} bytes, sha256 {hashlib.sha256(raws[g]).hexdigest()} */\n'
        art += ''.join(f'        {a["type"]} {a["name"]}{"".join(f"[{d}]" for d in a["dims"])};  /* {a["source"].relative_to(ROOT)} */\n'
                       for a in every)
        art += f'    }} {g};\n'
    art += '};\n'
    art += ''.join(f'_Static_assert(sizeof(((union flan_art *)0)->{g}) == {len(raws[g])}, "the {g} art is laid out without padding");\n'
                   for g in groups)
    art += ('extern union flan_art flan_art;\n'
            "/* Puts a group's art in RAM before it is drawn; at once if it is already there. */\n"
            'void flan_art_need(enum flan_art_group group);\n')
    store = head + '#include "../inflate.h"\n#include "art.h"\n'
    for g in groups:
        rows = ',\n'.join(','.join(str(b) for b in deflated[g][i:i + 40]) for i in range(0, len(deflated[g]), 40))
        store += f'static const uint8_t flan_art_{g}[{len(deflated[g])}] = {{\n{rows}}};\n'
    store += ('static const uint8_t *const flan_art_streams[FLAN_ART_GROUPS] = {' + ', '.join(f'flan_art_{g}' for g in groups) + '};\n'
              'union flan_art flan_art;\n'
              'void flan_art_need(enum flan_art_group group) {\n'
              '    static int held = -1;\n'
              '    if (held == (int)group) return;\n'
              '    held = (int)group;\n'
              '    flan_inflate((uint8_t *)&flan_art, flan_art_streams[group]);\n'
              '}\n')
    files = {OUT / 'art.h': art, OUT / 'store.inc': store}
    for g, every in groups.items():
        for source in GROUPS[g]:
            names = [a['name'] for a in every if a['source'] == ROOT / source]
            files[OUT / f'{stem(source)}.h'] = (head + f'/* Include after {source}: its arrays are read from RAM. */\n'
                                                '#pragma once\n#include "art.h"\n' +
                                                ''.join(f'#define {n} (flan_art.{g}.{n})\n' for n in names))
    return files, raws, deflated


def stored_art():
    """The art each group's stream in the committed store holds, and the layout its art.h names."""
    store = (OUT / 'store.inc').read_text()
    held = {}
    for g in GROUPS:
        body = store[store.index(f'flan_art_{g}['):]
        data = bytes(int(x) for x in re.findall(r'\d+', body[body.index('{') + 1:body.index('}')]))
        held[g] = zlib.decompress(data, -15)
    return held, (OUT / 'art.h').read_text()


def main():
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    groups = collect()
    files, raws, deflated = write(groups)
    total = sum(map(len, raws.values()))
    if args.check:
        held, header = stored_art()
        layout = lambda text: re.sub(r'sha256 \w+|\d+ bytes of art in \d+ groups, \d+ in flash, \d+ in RAM', '', text)
        stale = [str(p.relative_to(ROOT)) for p, text in files.items()
                 if p.name not in ('store.inc', 'art.h') and (not p.exists() or p.read_text() != text)]
        if held != raws or layout(header) != layout(files[OUT / 'art.h']) or stale:
            raise SystemExit(f'packed art is stale: run tools/display_preview/pack_art.py ({stale or "store"})')
        print(f'packed art matches its {len(SOURCES)} sources: {total} bytes in {len(groups)} groups')
        return
    OUT.mkdir(exist_ok=True)
    for old in OUT.glob('*.h'):
        if old not in files:
            old.unlink()
    for path, text in files.items():
        path.write_text(text)
    print(f'{sum(map(len, groups.values()))} arrays from {len(SOURCES)} sources in {len(groups)} groups: {total} bytes of art, '
          f'{sum(map(len, deflated.values()))} in flash, {max(map(len, raws.values()))} in RAM')


if __name__ == '__main__':
    main()
