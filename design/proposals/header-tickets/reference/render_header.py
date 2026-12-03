"""Pixel-exact reference for the approved Tickets + Corchetes header.

Python + Pillow only. This file does not integrate with firmware, query hardware,
or draw display content. Inputs must already describe the observed runtime state.
Pixels are black (0) and white (1); every exported PNG has 1-bit grayscale IHDR.
"""
from pathlib import Path
import json
import struct
from PIL import Image, ImageDraw

WIDTH, TOP_HEIGHT, TAB_HEIGHT, HEADER_HEIGHT = 68, 11, 17, 28
CELLS = {'usb': (1, 32), 'bt': (35, 66)}  # inclusive x bounds

# Source-derived constants. A '1' in a glyph row means an ink pixel.
FONT = {'0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'], '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'], '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], '5': ['11111', '10000', '10000', '11110', '00001', '00001', '11110'], '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'], '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'], '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'], '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'], 'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'], 'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'], 'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], 'F': ['11111', '10000', '10000', '11110', '10000', '10000', '10000'], '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'], '?': ['01110', '10001', '00001', '00010', '00100', '00000', '00100']}
ICONS = {'usb': ['011111110', '010000010', '010101010', '010000010', '111111111', '100000001', '100000001', '111111111', '000010000', '000010000', '000010000'], 'bluetooth': ['0001000', '0001100', '1001010', '0101001', '0011010', '0001100', '0011010', '0101001', '1001010', '0001100', '0001000'], 'bolt': ['00010', '00110', '01100', '11111', '00110', '01100', '01000']}
STATES = [{'id': 'both-bt', 'name': 'Ambos · salida Bluetooth', 'usb': 'ready', 'bt': 'ready', 'active': 'bt', 'profile': 1, 'battery': {'L': 76, 'R': 82}, 'charge': {'L': False, 'R': False}, 'link': True}, {'id': 'both-usb', 'name': 'Ambos · salida USB', 'usb': 'ready', 'bt': 'ready', 'active': 'usb', 'profile': 1, 'battery': {'L': 76, 'R': 82}, 'charge': {'L': False, 'R': False}, 'link': True}, {'id': 'bt-off', 'name': 'Bluetooth deshabilitado', 'usb': 'ready', 'bt': 'off', 'active': 'usb', 'profile': 1, 'battery': {'L': 76, 'R': 82}, 'charge': {'L': False, 'R': False}, 'link': True}, {'id': 'bt-only', 'name': 'Solo Bluetooth', 'usb': 'off', 'bt': 'ready', 'active': 'bt', 'profile': 1, 'battery': {'L': 76, 'R': 82}, 'charge': {'L': False, 'R': False}, 'link': True}, {'id': 'waiting', 'name': 'Esperando conexión', 'usb': 'off', 'bt': 'waiting', 'active': None, 'profile': 1, 'battery': {'L': 76, 'R': 82}, 'charge': {'L': False, 'R': False}, 'link': True}, {'id': 'pairing', 'name': 'Emparejando · perfil 2', 'usb': 'off', 'bt': 'pairing', 'active': None, 'profile': 2, 'battery': {'L': 76, 'R': 82}, 'charge': {'L': False, 'R': False}, 'link': True}, {'id': 'charging-usb', 'name': 'Cargando · salida USB', 'usb': 'ready', 'bt': 'ready', 'active': 'usb', 'profile': 1, 'battery': {'L': 42, 'R': 82}, 'charge': {'L': True, 'R': False}, 'link': True}, {'id': 'charging-bt', 'name': 'Cargando · salida Bluetooth', 'usb': 'ready', 'bt': 'ready', 'active': 'bt', 'profile': 1, 'battery': {'L': 42, 'R': 82}, 'charge': {'L': True, 'R': False}, 'link': True}, {'id': 'power-only', 'name': 'USB solo alimentación', 'usb': 'power', 'bt': 'off', 'active': None, 'profile': 1, 'battery': {'L': 42, 'R': 82}, 'charge': {'L': True, 'R': False}, 'link': True}, {'id': 'full', 'name': 'Batería completa', 'usb': 'ready', 'bt': 'ready', 'active': 'usb', 'profile': 1, 'battery': {'L': 100, 'R': 82}, 'charge': {'L': False, 'R': False}, 'link': True}, {'id': 'low', 'name': 'Batería baja', 'usb': 'off', 'bt': 'ready', 'active': 'bt', 'profile': 1, 'battery': {'L': 12, 'R': 56}, 'charge': {'L': False, 'R': False}, 'link': True}, {'id': 'split-lost', 'name': 'Enlace entre mitades perdido', 'usb': 'ready', 'bt': 'ready', 'active': 'bt', 'profile': 1, 'battery': {'L': 76, 'R': 82}, 'charge': {'L': False, 'R': False}, 'link': False}]
BY_ID = {state['id']: state for state in STATES}


def _bitmap(im, rows, x, y, ink=0):
    d = ImageDraw.Draw(im)
    for yy, row in enumerate(rows):
        for xx, value in enumerate(row):
            if value == '1':
                px, py = x + xx, y + yy
                assert 0 <= px < im.width and 0 <= py < im.height
                d.point((px, py), fill=ink)


def _text(im, value, x, y, ink=0):
    width = len(value) * 6 - 1
    assert x >= 0 and x + width <= im.width and y >= 0 and y + 7 <= im.height
    for i, char in enumerate(value):
        _bitmap(im, FONT[char], x + 6 * i, y, ink)


def segment_count(percent):
    """Nearest 20%, but a positive charge retains at least one segment."""
    assert isinstance(percent, int) and not isinstance(percent, bool)
    assert 0 <= percent <= 100
    return 0 if percent == 0 else max(1, min(5, int(percent / 20 + 0.5)))


def render_battery(percent):
    im = Image.new('1', (23, 9), 1)
    d = ImageDraw.Draw(im)
    d.line([(2, 0), (0, 0), (0, 8), (2, 8)], fill=0)
    d.line([(20, 0), (22, 0), (22, 8), (20, 8)], fill=0)
    filled = segment_count(percent)
    for i in range(5):
        x = 2 + i * 4
        if i < filled:
            d.rectangle((x, 2, x + 2, 6), fill=0)
        else:
            d.line((x, 6, x + 2, 6), fill=0)
    return im


def _state(state):
    return BY_ID[state] if isinstance(state, str) else state


def render_top(state, side='L', show_percent=True):
    state = _state(state)
    assert side in ('L', 'R')
    im = Image.new('1', (WIDTH, TOP_HEIGHT), 1)
    _text(im, side, x=3, y=2)
    percent = state['battery'][side]
    if show_percent:
        label = str(percent) + '%'
        _text(im, label, x=35 - (len(label) * 6 - 1), y=2)
    if state['charge'][side]:
        _bitmap(im, ICONS['bolt'], x=37, y=2)
    im.paste(render_battery(percent), (44, 1))
    return im


def _sprite(rows):
    mask = Image.new('1', (len(rows[0]), len(rows)), 0)
    _bitmap(mask, rows, 0, 0, ink=1)
    return mask.crop(mask.getbbox())


def _label(value):
    mask = Image.new('1', (len(value) * 6 - 1, 7), 0)
    _text(mask, value, 0, 0, ink=1)
    # Center by visible ink, not the five-column advance of every character.
    return mask.crop(mask.getbbox())


def _waiting_profile(profile):
    number = _label(str(profile))
    mask = Image.new('1', (10, 11), 0)
    mask.paste(number, ((10 - number.width) // 2, 1))
    d = ImageDraw.Draw(mask)
    for x in (0, 4, 8):
        d.rectangle((x, 9, x + 1, 10), fill=1)
    return mask


def _group(kind, status, profile):
    icon = _sprite(ICONS['usb' if kind == 'usb' else 'bluetooth'])
    if status == 'unknown':
        label = _label('?')
    elif status == 'off':
        label = _label('OFF')
    elif kind == 'bt':
        label = _waiting_profile(profile) if status in ('waiting', 'pairing') else _label(str(profile))
    else:
        # USB ready and USB power-only intentionally have identical glyphs.
        label = None
    width = icon.width + (2 + label.width if label is not None else 0)
    mask = Image.new('1', (width, 11), 0)
    mask.paste(icon, (0, 0))
    if label is not None:
        mask.paste(label, (icon.width + 2, (11 - label.height) // 2))
    assert mask.getbbox() == (0, 0, width, 11)
    return mask


def render_tabs(state, side='L'):
    state = _state(state)
    assert side in ('L', 'R')
    # L is the primary in these fixtures. Adapt physical role in the integration.
    known = side == 'L' or state['link']
    active = state['active'] if known else None
    assert active is None or state[active] == 'ready'
    im = Image.new('1', (WIDTH, TAB_HEIGHT), 1)
    d = ImageDraw.Draw(im)
    for kind, (left, right) in CELLS.items():
        selected = kind == active
        d.polygon([(left + 2, 1), (right - 2, 1), (right, 3), (right, 13),
                   (right - 2, 15), (left + 2, 15), (left, 13), (left, 3)],
                  fill=0 if selected else 1, outline=0)
        status = state[kind] if known else 'unknown'
        mask = _group(kind, status, state['profile'])
        x = left + (right - left + 1 - mask.width) // 2
        y = (TAB_HEIGHT - mask.height) // 2
        im.paste(1 if selected else 0, (x, y), mask)
    return im


def render_header(state, side='L', show_percent=True):
    im = Image.new('1', (WIDTH, HEADER_HEIGHT), 1)
    im.paste(render_top(state, side, show_percent), (0, 0))
    im.paste(render_tabs(state, side), (0, TOP_HEIGHT))
    return im


def _save(im, path):
    assert im.mode == '1'
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path)
    assert struct.unpack('>IIBB', path.read_bytes()[16:26]) == (*im.size, 1, 0)


def export_fixture(output_dir=None):
    """Write 48 header fixtures, native glyphs, state inputs, and geometry."""
    out = Path(output_dir) if output_dir else Path(__file__).resolve().parent
    fixtures = []
    for state in STATES:
        for show_percent, mode in ((True, 'percent-on'), (False, 'percent-off')):
            for side in ('L', 'R'):
                relative = Path('fixtures') / state['id'] / mode / (side + '.png')
                _save(render_header(state, side, show_percent), out / relative)
                fixtures.append({'state': state['id'], 'side': side,
                                 'show_percent': show_percent, 'file': relative.as_posix()})
    (out / 'states.json').write_text(json.dumps(STATES, ensure_ascii=False, indent=2) + '\n')
    glyphs = {'bit_order': 'Rows top to bottom; each string left to right; 1 is ink.',
              'font': {'size': [5, 7], 'advance_x': 6, 'rows': FONT},
              'icons': {name: {'size': [len(rows[0]), len(rows)], 'rows': rows}
                        for name, rows in ICONS.items()}}
    (out / 'glyphs.json').write_text(json.dumps(glyphs, ensure_ascii=False, indent=2) + '\n')
    filenames = {'%': 'percent', '?': 'question'}
    for char, rows in FONT.items():
        im = Image.new('1', (5, 7), 1)
        _bitmap(im, rows, 0, 0)
        _save(im, out / 'glyphs' / ('font-' + filenames.get(char, char) + '.png'))
    for name, rows in ICONS.items():
        im = Image.new('1', (len(rows[0]), len(rows)), 1)
        _bitmap(im, rows, 0, 0)
        _save(im, out / 'glyphs' / (name + '.png'))
    layout = {
        'coordinate_origin': 'top-left', 'bounds_convention': 'inclusive unless stated',
        'header': {'width': 68, 'height': 28},
        'top_row': {'origin': [0, 0], 'size': [68, 11]},
        'tabs': {'origin': [0, 11], 'size': [68, 17]},
        'side_label': {'origin': [3, 2], 'glyph_size': [5, 7]},
        'percentage': {'y': 2, 'last_advance_column': 34,
                       'x_formula': '35 - (len(str(percent) + "%") * 6 - 1)'},
        'charge_bolt': {'origin': [37, 2], 'size': [5, 7]},
        'battery': {'origin': [44, 1], 'size': [23, 9], 'segments': 5,
                    'segment_local_x': [2, 6, 10, 14, 18],
                    'filled_segment_size': [3, 5], 'filled_segment_y': 2,
                    'empty_segment_size': [3, 1], 'empty_segment_y': 6,
                    'segment_ranges': {'0': [0, 0], '1': [1, 29], '2': [30, 49],
                                       '3': [50, 69], '4': [70, 89], '5': [90, 100]}},
        'ticket_cells_local': {'usb': [1, 0, 32, 16], 'bt': [35, 0, 66, 16]},
        'ticket_polygon_formula': [['left+2', 1], ['right-2', 1], ['right', 3],
                                  ['right', 13], ['right-2', 15], ['left+2', 15],
                                  ['left', 13], ['left', 3]],
        'content_group': {'height': 11, 'tabs_local_y': 3, 'header_y': 14,
                          'vertical_clear_margin_each': 3, 'icon_label_gap': 2,
                          'x_formula': 'left + floor((right-left+1-visible_group_width)/2)',
                          'horizontal_margin_difference_max': 1},
        'waiting_profile_local': {'size': [10, 11], 'number_y': 1,
                                  'dots': [[0, 9, 1, 10], [4, 9, 5, 10], [8, 9, 9, 10]]},
        'fixtures': fixtures,
    }
    (out / 'layout.json').write_text(json.dumps(layout, ensure_ascii=False, indent=2) + '\n')
    return {'fixtures': len(fixtures), 'glyphs': len(FONT) + len(ICONS), 'output': str(out)}


if __name__ == '__main__':
    print(json.dumps(export_fixture(), ensure_ascii=False))
