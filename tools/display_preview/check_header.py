#!/usr/bin/env python3
"""The displays' header against the approved design (design/proposals/header-tickets): the firmware C
draws each of the 48 reference headers, and the extra one, without a pixel of difference, and keeps
the rules the specification sets beside them. Then the bottom band: the keys in effect as Eduardo
drew them, and the layer."""
import json
from pathlib import Path
import struct
import subprocess
import zlib

ROOT = Path(__file__).resolve().parents[2]
REFERENCE = ROOT / 'design/proposals/header-tickets/reference'
OUT = ROOT / 'build/display-preview'
USB = {'off': 0, 'ready': 1, 'power': 2, 'unknown': 3}
BT = {'off': 0, 'ready': 1, 'waiting': 2, 'pairing': 3, 'unknown': 4}
ACTIVE = {None: 0, 'usb': 1, 'bt': 2}


def png(path):
    """Rows of 0/1 (1 white) from a non-interlaced grayscale PNG of 1 or 8 bits."""
    data, at, idat = path.read_bytes(), 8, b''
    while at < len(data):
        n, kind = struct.unpack('>I4s', data[at:at + 8]); body = data[at + 8:at + 8 + n]; at += 12 + n
        if kind == b'IHDR': width, height, depth, color, _, _, interlace = struct.unpack('>IIBBBBB', body)
        elif kind == b'IDAT': idat += body
    assert color == 0 and interlace == 0 and depth in (1, 8), path
    raw, stride, rows, previous, i = zlib.decompress(idat), (width * depth + 7) // 8, [], bytearray((width * depth + 7) // 8), 0
    for _ in range(height):
        kind, line = raw[i], bytearray(raw[i + 1:i + 1 + stride]); i += 1 + stride
        for x in range(stride):
            a, b, c = (line[x - 1] if x else 0), previous[x], (previous[x - 1] if x else 0)
            if kind == 1: line[x] = (line[x] + a) & 255
            elif kind == 2: line[x] = (line[x] + b) & 255
            elif kind == 3: line[x] = (line[x] + (a + b) // 2) & 255
            elif kind == 4:
                p = a + b - c; pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        previous = line
        rows.append([(line[x >> 3] >> (7 - (x & 7)) & 1) if depth == 1 else int(line[x] > 127) for x in range(width)])
    return rows


def harness():
    exe = OUT / 'test-header'
    OUT.mkdir(parents=True, exist_ok=True)
    subprocess.run(['clang', '-std=c11', '-O1', '-g', '-fsanitize=address,undefined', '-Wall', '-Wextra', '-Werror',
                    '-Wno-misleading-indentation', '-Ifirmware/display', 'tools/display_preview/test_header.c', 'firmware/display/header.c', 'firmware/display/drawing.c', 'firmware/display/assets.c',
                    '-o', str(exe)], cwd=ROOT, check=True)
    return exe


def draw(exe, headers, rows=28):
    """Each header: (side, level known, level, charging, percent, usb, bt, active, profile, modifiers, windows, dark,
    band, pending, locks, Caps Word, base, mark, name); band 0 none, 1 the keys, 2 the layer.
    The header's 28 rows; with `rows`, as many of the frame's."""
    out = subprocess.run([str(exe)], input=''.join(' '.join(map(str, h)) + '\n' for h in headers), capture_output=True, text=True, check=True).stdout.split('\n')
    return [[[int(c) for c in row] for row in out[i * 160:i * 160 + rows]] for i in range(len(headers))]


def header(state, side, percent=True, **change):
    """A reference state as one half shows it. The references take the left as the half that holds the
    route; the right knows it while their link holds (the firmware asks the real role)."""
    known = side == 'L' or state['link']
    route = (USB[state['usb']], BT[state['bt']], ACTIVE[state['active']]) if known else (USB['unknown'], BT['unknown'], 0)
    h = dict(side=int(side == 'R'), known=1, level=state['battery'][side], charging=int(state['charge'][side]), percent=int(percent),
             usb=route[0], bt=route[1], active=route[2], profile=state['profile'] - 1, modifiers=0, windows=0, dark=0,
             band=0, pending=0, locks=0, caps_word=0, base=1, mark=0, name='BASE')
    h.update(change)
    return tuple(h.values())


def differ(a, b):
    return {(x, y) for y, (ra, rb) in enumerate(zip(a, b)) for x, (pa, pb) in enumerate(zip(ra, rb)) if pa != pb}


def cell():
    """On USB the level and the bolt are deduced from the charger's output (cell.h), in the firmware and the preview."""
    exe = OUT / 'test-cell'
    OUT.mkdir(parents=True, exist_ok=True)
    subprocess.run(['clang', '-std=c11', '-O1', '-g', '-fsanitize=address,undefined', '-Wall', '-Wextra', '-Werror',
                    '-Wno-misleading-indentation', '-Ifirmware/display', '-Itools/display_preview',
                    'tools/display_preview/test_cell.c', '-o', str(exe)], cwd=ROOT, check=True)
    subprocess.run([str(exe)], check=True)


def main():
    cell()
    exe = harness()
    states = json.loads((REFERENCE / 'states.json').read_text())
    by_id = {s['id']: s for s in states}
    extra = json.loads((REFERENCE / 'additional/power-bt.json').read_text())
    # 1. The 48 references and the extra one, pixel for pixel.
    cases = [(f"fixtures/{s['id']}/{'percent-on' if p else 'percent-off'}/{side}.png", header(s, side, p)) for s in states for p in (True, False) for side in 'LR']
    cases.append(('additional/power-bt.png', header(extra, 'L')))
    drawn = draw(exe, [h for _, h in cases])
    for (path, _), rows in zip(cases, drawn):
        want = png(REFERENCE / path)
        assert len(want) == 28 and len(want[0]) == 68, path
        assert not differ(rows, want), f'{path}: {len(differ(rows, want))} pixels differ'
    # 2. Dark polarity: the same header, every pixel inverted.
    light, dark = draw(exe, [header(by_id['both-bt'], 'L'), header(by_id['both-bt'], 'L', dark=1)])
    assert all(a != b for ra, rb in zip(light, dark) for a, b in zip(ra, rb))
    # 3. Icon and label sit 3 px clear of the ticket band's top and bottom, centred within a pixel.
    for state in states:
        for side in 'LR':
            rows = draw(exe, [header(state, side)])[0]
            for left, right in ((1, 32), (35, 66)):
                filled = rows[16][left + 1] == 0
                ink = [(x, y) for y in range(13, 26) for x in range(left + 2, right - 1) if (rows[y][x] == 0) != filled]
                assert {y for _, y in ink} <= set(range(14, 25)) and min(y for _, y in ink) == 14 and max(y for _, y in ink) == 24, (state['id'], side)
                xs = [x for x, _ in ink]
                assert abs((min(xs) - left) - (right - max(xs))) <= 1, (state['id'], side, left)
    # 4. Switching the output at the same charge changes the tickets only.
    usb, bt = draw(exe, [header(by_id['charging-usb'], 'L'), header(by_id['charging-bt'], 'L')])
    assert differ(usb, bt) and all(y >= 11 for _, y in differ(usb, bt))
    # 5. Hiding the percentage moves nothing else.
    for state in states:
        shown, hidden = draw(exe, [header(state, 'L'), header(state, 'L', percent=False)])
        assert all(12 <= x <= 34 and 2 <= y <= 8 for x, y in differ(shown, hidden)), state['id']
    # 6. Segments at the edges of their ranges.
    edges = {0: 0, 1: 1, 29: 1, 30: 2, 49: 2, 50: 3, 69: 3, 70: 4, 89: 4, 90: 5, 100: 5}
    for level, rows in zip(edges, draw(exe, [header(by_id['both-bt'], 'L', level=level) for level in edges])):
        assert sum(rows[3][44 + 2 + 4 * i] == 0 for i in range(5)) == edges[level], level
    # 7. What cannot be said is not drawn: no filled ticket for a way that is not ready or not known,
    # no level without a reading, and a charge shows at 100 % as at any other level.
    none = draw(exe, [header(by_id['both-usb'], 'L', usb=USB['power']), header(by_id['both-bt'], 'L', bt=BT['waiting']),
                      header(by_id['both-bt'], 'R', usb=USB['unknown']), header(by_id['bt-off'], 'L', active=ACTIVE['bt'])])
    for rows in none:
        assert rows[16][2] == 1 and rows[16][36] == 1, 'a ticket filled without a ready way'
    unknown = draw(exe, [header(by_id['both-bt'], 'L', known=0)])[0]
    assert all(rows == 1 for row in unknown[:11] for rows in row[12:68]), 'a level without a reading'
    full = draw(exe, [header(by_id['full'], 'L', charging=1)])[0]
    assert sum(full[3][46 + 4 * i] == 0 for i in range(5)) == 5 and any(full[y][x] == 0 for y in range(2, 9) for x in range(37, 42))
    # 8. Waiting and pairing on the same profile look the same; another profile shows its number.
    waiting, pairing, third = draw(exe, [header(by_id['waiting'], 'L'), header(by_id['waiting'], 'L', bt=BT['pairing']), header(by_id['waiting'], 'L', profile=2)])
    assert waiting == pairing and differ(waiting, third)
    # 9. The link lost: the right half fills no ticket and marks both with ?; the left keeps its own.
    lost_left, lost_right = draw(exe, [header(by_id['split-lost'], 'L'), header(by_id['split-lost'], 'R')])
    assert lost_left[16][36] == 0 and lost_right[16][36] == 1 and lost_right[16][2] == 1
    # 10. The bottom band, rows 145-159. The right shows only the keys in effect, each chip as Eduardo
    # drew it (his mockups of 2026-11-29, read here pixel by pixel; # is ink): modifiers from the left in
    # their order, Caps Word and the locks from the right, a dot for a use still pending.
    band, base = 145, header(by_id['both-bt'], 'R')
    def keys(**k):
        h = dict(zip(('side', 'known', 'level', 'charging', 'percent', 'usb', 'bt', 'active', 'profile', 'modifiers', 'windows', 'dark',
                      'band', 'pending', 'locks', 'caps_word', 'base', 'mark', 'name'), base))
        h.update(band=1, **k)
        return draw(exe, [tuple(h.values())], 160)[0]
    def region(frame, x, y, w, h):
        return [''.join('.' if frame[yy][xx] else '#' for xx in range(x, x + w)) for yy in range(y, y + h)]
    drawn = {'ctrl': ['.#############.', '#.............#', '#.............#', '#.............#', '#......#......#', '#.....#.#.....#',
                      '#....#...#....#', '#...#.....#...#', '#..#.......#..#', '#.............#', '#.............#', '#.............#', '.#############.'],
             'alt': ['.#############.', '#.............#', '#.............#', '#..###...###..#', '#....#........#', '#.....#.......#', '#......#......#',
                     '#.......#.....#', '#........#....#', '#........###..#', '#.............#', '#.............#', '.#############.'],
             'gui': ['.#############.', '#.............#', '#...##...##...#', '#..#..#.#..#..#', '#..#..#.#..#..#', '#...#######...#', '#.....#.#.....#',
                     '#...#######...#', '#..#..#.#..#..#', '#..#..#.#..#..#', '#...##...##...#', '#.............#', '.#############.'],
             'caps': ['.#############.', '#######.#######', '######.#.######', '#####.###.#####', '####.#####.####', '###...###...###', '#####.###.#####',
                      '#####.###.#####', '#####.###.#####', '#####.....#####', '###############', '###.........###', '.#############.'],
             'num': ['.#############.', '###############', '#####.##.######', '#####.##.######', '###.........###', '#####.##.######', '#####.##.######',
                     '#####.##.######', '###.........###', '#####.##.######', '#####.##.######', '###############', '.#############.'],
             'scroll': ['.#############.', '###############', '#######.#######', '######...######', '#####.#.#.#####', '#######.#######', '#######.#######',
                        '#######.#######', '#####.#.#.#####', '######...######', '#######.#######', '###############', '.#############.'],
             'cw': ['.#############.', '###############', '###############', '###....#.###.##', '##.#####.###.##', '##.#####.###.##', '##.#####.#.#.##',
                    '##.#####.#.#.##', '##.#####.#.#.##', '###....##.#.###', '###############', '###############', '.#############.'],
             # Shift in effect with its one use pending: the dot, and the pixel of paper around it.
             'shift once': ['..............##.', '..###########.##.', '.############....', '.#######.####....', '.######.#.######.', '.#####.###.#####.',
                            '.####.#####.####.', '.###...###...###.', '.#####.###.#####.', '.#####.###.#####.', '.#####.###.#####.', '.#####.....#####.',
                            '.###############.', '..#############..']}
    nothing = keys()
    assert all(all(nothing[y][x] == 1 for x in range(68)) for y in range(band, 160)), 'nothing in effect: an empty band'
    assert region(keys(modifiers=2, pending=2), 0, band, 17, 14) == drawn['shift once']
    # A modifier waiting for its one use before it takes effect (a lazy sticky key): its outline, and the dot.
    for name, bit in (('ctrl', 1), ('alt', 4), ('gui', 8)):
        chip = region(keys(pending=bit), 1, band + 1, 15, 13)
        assert [r[:12] for r in chip[3:]] == [r[:12] for r in drawn[name][3:]] and [r[:12] for r in chip[:3]] == [r[:12] for r in drawn[name][:3]], name
        assert [r[12:] for r in chip[:3]] == ['.##', '...', '...'] and region(keys(pending=bit), 14, band, 2, 1) == ['##'], name
    locked = keys(locks=7)
    for slot, name in ((1, 'caps'), (2, 'num'), (3, 'scroll')):
        assert region(locked, 1 + 17 * slot, band + 1, 15, 13) == drawn[name], name
    assert region(keys(caps_word=1), 52, band + 1, 15, 13) == drawn['cw']
    # Places: modifiers from the left, the rest from the right; past four, the fourth counts the rest.
    mixed = keys(modifiers=2, locks=2)
    assert region(mixed, 18, band + 1, 32, 13) == ['.' * 32] * 13 and region(mixed, 52, band + 1, 15, 13) == drawn['caps']
    assert region(keys(modifiers=0x22), 1, band + 1, 15, 13)[1] == '###############', 'either hand: one Shift'
    full = keys(modifiers=0x0f, locks=2)
    assert region(full, 1, band + 1, 15, 13)[4] == '#######.#######' and region(full, 52, band + 1, 15, 13)[0] == '.#############.'
    assert region(full, 52, band + 1, 15, 13) != drawn['caps'], '+2 in the fourth place'
    windows = keys(modifiers=8, windows=1)
    assert region(windows, 1, band + 1, 15, 13) != region(keys(modifiers=8), 1, band + 1, 15, 13)
    dark = keys(modifiers=2, pending=2, dark=1)
    assert region(dark, 0, band, 17, 14) == [r.replace('#', '_').replace('.', '#').replace('_', '.') for r in drawn['shift once']], 'dark: inverted'
    assert keys(modifiers=0xff)[:band] == nothing[:band], 'the band keeps to its rows'
    # The left shows the layer: outlined on the base layer, filled on another, a padlock when it stays
    # on by itself, the dot while it waits for its one use; its name centred by its ink.
    def layer(name, base=1, mark=0, dark=0):
        h = dict(zip(('side', 'known', 'level', 'charging', 'percent', 'usb', 'bt', 'active', 'profile', 'modifiers', 'windows', 'dark',
                      'band', 'pending', 'locks', 'caps_word', 'base', 'mark', 'name'), header(by_id['both-bt'], 'L')))
        h.update(band=2, name=name, base=base, mark=mark, dark=dark)
        return draw(exe, [tuple(h.values())], 160)[0]
    plain, held, kept, once = layer('MAC'), layer('FN', base=0), layer('GAME', base=0, mark=1), layer('SYM', base=0, mark=2)
    assert region(plain, 20, band + 1, 28, 13)[0] == '.' + '#' * 26 + '.' and region(plain, 20, band + 1, 28, 13)[6][:2] == '#.'
    assert region(held, 23, band + 1, 22, 13)[6][:2] == '##' and region(held, 0, band, 68, 1) == ['.' * 68]
    for frame, inked, edge in ((plain, 0, 20), (held, 1, 23)):
        columns = [x for x in range(edge+1, 67-edge) for y in range(band + 3, band + 12) if frame[y][x] == inked]
        assert abs((min(columns) - 1) - (66 - max(columns))) <= 1, 'the name centred'
    # GAME and its padlock, 3 px apart, centred together: the padlock in paper on the filled ticket.
    padlock = ['.###.', '#...#', '#...#', '#####', '##.##', '##.##', '#####']
    assert region(kept, 1 + (66 - 31) // 2 + 26, band + 4, 5, 7) == [r.replace('#', '_').replace('.', '#').replace('_', '.') for r in padlock]
    assert region(once, 45, band, 3, 3) == ['.##', '.##', '...'], 'the dot over its corner'
    assert layer('MAC', dark=1)[band:] == [[1 - v for v in r] for r in plain[band:]], 'dark: inverted'
    assert layer('mac') == plain, 'the font has capitals only'
    # 11. The pages read the way to the computer as the firmware does (live/header.js).
    subprocess.run(['node', '--input-type=module', '-e', '''
import assert from 'node:assert/strict';
import {route,headerWord,keysWord,keysOf} from './tools/display_preview/live/header.js';
const left={usb:1,usbData:1,ble:1,profile:0,bonded:1,connected:1,link:1};
assert.deepEqual(route(left),{usb:1,bt:1,active:2,profile:0});                       // both ready: the output chosen
assert.equal(route({...left,ble:0}).active,1);
assert.deepEqual(route({...left,usbData:0}),{usb:2,bt:1,active:2,profile:0});        // power only: Bluetooth carries keys
assert.equal(route({...left,usbData:0,connected:0}).active,0);                       // power only, no computer: none
assert.equal(route({...left,connected:0}).active,1);                                  // Bluetooth not ready: USB carries them
assert.equal(route({...left,connected:0}).bt,2);assert.equal(route({...left,connected:0,bonded:0}).bt,3);
assert.equal(route({...left,usb:0,connected:0}).active,0);
const word=headerWord({usb:0,link:0},'right',left);                                   // the right without its link: unknown
assert.equal(word>>8&3,3);assert.equal(word>>10&7,4);assert.equal(word>>13&3,0);
assert.equal(headerWord({usb:0,link:1},'right',left)>>8,headerWord(left,'left',left)>>8);
assert.equal(headerWord(left,'left',left)&1,1);assert.equal(headerWord({...left,usb:0},'left',left)&1,0);  // no level on USB
// The keys' word as header.h packs it: either hand's modifier is one; the layer's mark and base above.
assert.equal(keysWord({pending:0x20,locks:2,capsWord:true,mark:1,base:1}),2|2<<4|128|1<<8|1<<12);
// A layer kept on is the one still there with every key up, until it goes; a held one is not.
assert.equal(keysOf({keymap:'eduarbo',layer:2,base:0,pressed:[30]}).mark,0);
assert.equal(keysOf({keymap:'eduarbo',layer:5,base:0,pressed:[]}).mark,1);
assert.equal(keysOf({keymap:'eduarbo',layer:5,base:0,pressed:[4]}).mark,1);
assert.equal(keysOf({keymap:'eduarbo',layer:0,base:0,pressed:[]}).mark,0);
assert.equal(keysOf({keymap:'classic',layer:2,toggled:[2],pressed:[3]}).mark,1);
assert.equal(keysOf({keymap:'eduarbo',layer:0,oneshot:0x01,capsWord:1}).pending,1);
'''], cwd=ROOT, check=True)
    print(f'PASS: header matches the {len(cases)} reference images to the pixel; polarity, centring, output switch, hidden percentage, '
          'segment edges, unknown and unready ways, waiting and pairing, a lost link; the keys in effect as Eduardo drew them, their order and '
          'overflow, and the layer\'s ticket; and the pages\' route as the firmware reads it')


if __name__ == '__main__':
    main()
