"""Finite visual-edit schema and generated keymaps; no user-provided source code."""
# SPDX-License-Identifier: GPL-3.0-or-later
import copy
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
ACTIONS = {a['id']: a for a in json.loads((ROOT/'firmware/keymaps/actions.json').read_text())}
MODS = {'LCTRL': 1, 'LSHFT': 2, 'LALT': 4, 'LGUI': 8}
# What a tap-hold key holds, as QMK's MT() bits (0x10 marks the right side): a modifier of either side or, on
# Eduardo's layout, his Super (Ctrl+Alt+GUI, SUPER_MOD in his userspace). holdMods in live/customize.js.
HOLD_MODS = {**MODS, 'RCTRL': 0x11, 'RSHFT': 0x12, 'RALT': 0x14, 'RGUI': 0x18, 'SUPER': 0x0d}
# The QMK codes of Eduardo's layout for its macOS/Winux switch (TG_BASE, the first user keycode, which only his
# userspace runs) and for a reboot (QK_USER_0 and QK_REBOOT in firmware/keymaps/eduarbo/qmk/keycodes.h).
QMK_CODES = {'basetoggle': 0x7e40, 'reset': 0x7c01}
# Parameter of firmware/display's flan,display-theme behavior (theme.h).
THEME_TARGETS = ('left', 'right', 'both')
THEME_NODE = '/ { behaviors { dth: dtheme { compatible = "flan,display-theme"; #binding-cells = <1>; }; }; };\n'
# Power off with ZMK's own parts: a hold-tap that does nothing on a tap and invokes &soft_off once
# the key has been held for POWER_HOLD_MS. &soft_off is global: the split turns the right half off
# on that press and the left half follows on release. Needs CONFIG_ZMK_PM_SOFT_OFF on both halves.
POWER_HOLD_MS = 2000
# Any other key makes the hold a tap at once: hold-preferred decides on it, and as it is in none of the listed
# positions (255 is no key), ZMK takes the tap. Left undecided, the key would keep back all that is typed and
# replay it nested on release, past the end of the system queue's stack (firmware/v1/test_key_stack.py).
HOLD_ALONE = 'flavor = "hold-preferred"; hold-trigger-key-positions = <255>;'
POWER_NODE = ('/ { behaviors { pwr: poweroff { compatible = "zmk,behavior-hold-tap"; #binding-cells = <2>; '
              f'{HOLD_ALONE} tapping-term-ms = <{POWER_HOLD_MS}>; bindings = <&soft_off>, <&none>; }}; }}; }};\n')
MODE_NODE = ('/ { behaviors { pmode: pmode { compatible = "flan,power-mode"; '
             '#binding-cells = <0>; }; }; };\n')
# Boot is ZMK's &bootloader behind the same kind of hold: a touch does nothing, BOOT_HOLD_MS restarts
# the half the key is on into its bootloader (the hold-tap forwards which half the key is on). The
# classic layouts can fill vacant Boot slots. The personal map uses physical reset.
BOOT_HOLD_MS = 2000
BOOT_NODE = ('/ { behaviors { bth: boothold { compatible = "zmk,behavior-hold-tap"; #binding-cells = <2>; '
             f'{HOLD_ALONE} tapping-term-ms = <{BOOT_HOLD_MS}>; bindings = <&bootloader>, <&none>; }}; }}; }};\n')
BOOT_LAYER = 3
BOOT_DEFAULT = {'left': 24, 'right': 25}
OUTPUTS = {'usb': 'OUT_USB', 'ble': 'OUT_BLE', 'toggle': 'OUT_TOG'}
# The next display design at runtime: firmware/display's flan,display-design behavior (theme.h),
# with the same parameter as the theme shortcut.
DESIGN_NODE = '/ { behaviors { dds: ddesign { compatible = "flan,display-design"; #binding-cells = <1>; }; }; };\n'
# A surprise on both displays, from the design they show: firmware/display's flan,display-toss behavior. It
# acts on the left half, which tells the right.
TOSS_NODE = '/ { behaviors { toss: dtoss { compatible = "flan,display-toss"; #binding-cells = <0>; }; }; };\n'
GAME_CONTROLS = {name: 1 << i for i, name in enumerate(('up','right','down','left','p1up','p1down','p1left','p1right','start','reset','pause'))}
GAME_NODE = '/ { behaviors { gctl: gamectl { compatible = "flan,game-control"; #binding-cells = <1>; }; }; };\n'
# ZMK's pointing behaviors, with the names of dt-bindings/zmk/pointing.h. They need CONFIG_ZMK_POINTING
# on the half that talks to the computer, and make the keyboard announce itself as a mouse too.
CLICKS = {'left': 'LCLK', 'right': 'RCLK', 'middle': 'MCLK'}
MOVES = {'up': 'MOVE_UP', 'down': 'MOVE_DOWN', 'left': 'MOVE_LEFT', 'right': 'MOVE_RIGHT'}
SCROLLS = {'up': 'SCRL_UP', 'down': 'SCRL_DOWN', 'left': 'SCRL_LEFT', 'right': 'SCRL_RIGHT'}
POINTING_INCLUDE = '#include <dt-bindings/zmk/pointing.h>\n'


# Layers. A layout has its own (4, or Eduardo's 6); schema 5 lists the ones a configuration keeps, in its
# order, each with a name and the short name the displays show. A layer is one of the layout's (`source`)
# or a new one whose keys all fall through (`source: null`). Eduardo's layers are his userspace's: they
# can be renamed, not removed or moved.
MAX_LAYERS = 8
SHORT_NAME = re.compile(r'[A-Z0-9!%+./:>\[\]-][A-Z0-9 !%+./:>\[\]-]{0,4}')   # the display font's characters
DEFAULT_LAYERS = {
    'eduarbo': (('macOS', 'MAC'), ('Winux', 'WIN'), ('F-Keys', 'FN'), ('Ajustes', 'CFG'), ('Símbolos', 'SYM'), ('Gamepad', 'GAME')),
    'classic': (('Base', 'BASE'), ('Números', 'NUM'), ('Símbolos', 'SYM'), ('Ajustes', 'SET')),
    'colemak-dh': (('Base', 'BASE'), ('Números', 'NUM'), ('Símbolos', 'SYM'), ('Ajustes', 'SET')),
}
# Behaviors whose first argument is a layer.
LAYER_BEHAVIORS = ('mo', 'tog', 'to', 'sl', 'lt')


def default_layers(keymap):
    return [{'source': i, 'name': name, 'short': short} for i, (name, short) in enumerate(DEFAULT_LAYERS[keymap])]


def layers_of(config):
    """The layers a configuration keeps; before schema 5, all of its layout's."""
    return config['layers'] if config.get('schema') == 'flan-firmware-5' else default_layers(config.get('keymap', 'classic'))


def validate_layers(config):
    layers, keymap = config['layers'], config['keymap']
    if type(layers) is not list or not 1 <= len(layers) <= MAX_LAYERS:
        raise ValueError('From 1 to %d layers' % MAX_LAYERS)
    count = len(DEFAULT_LAYERS[keymap]); seen = set()
    for layer in layers:
        if type(layer) is not dict or set(layer) != {'source', 'name', 'short'}:
            raise ValueError('Invalid layer')
        source = layer['source']
        if source is not None and (type(source) is not int or not 0 <= source < count or source in seen):
            raise ValueError('Invalid layer source')
        seen.add(source)
        if type(layer['name']) is not str or not re.fullmatch(r'\S(.{0,14}\S)?', layer['name']):
            raise ValueError('Layer names have 1 to 16 characters')
        if type(layer['short']) is not str or not SHORT_NAME.fullmatch(layer['short']):
            raise ValueError('Short names have 1 to 5 capital letters, digits or ! % + - . / : > [ ]')
    if layers[0]['source'] != 0:
        raise ValueError('The base layer stays first')
    if keymap == 'eduarbo' and [l['source'] for l in layers] != list(range(count)):
        raise ValueError("The eduarbo layout's layers are fixed by its userspace")


def layer_names_words(config):
    """The short names as the display's input carries them: 8 slots of 5 characters, 4 to a word, low byte first."""
    data = bytearray(40)
    for i, layer in enumerate(layers_of(config)[:MAX_LAYERS]): data[i * 5:i * 5 + len(layer['short'])] = layer['short'].encode()
    return [int.from_bytes(data[i:i + 4], 'little') for i in range(0, 40, 4)]


def side_of(position):
    """The half of one of the 36 positions: rows of five and five, then three thumbs each."""
    return 'left' if (position < 33 if position >= 30 else position % 10 < 5) else 'right'


def with_boot_keys(profile):
    """Keep explicit Boot holds. Only the classic layouts fill vacant default slots."""
    if profile.get('id') == 'eduarbo':
        return profile
    for layer in profile['layers']:
        for b in layer['bindings']:
            if b['behavior'] == 'bootloader': b.update(behavior='bth', args=['0', '0'])
    have = {side_of(p) for layer in profile['layers'] for p, b in enumerate(layer['bindings']) if b['behavior'] == 'bth'}
    for side, position in BOOT_DEFAULT.items():
        target = profile['layers'][BOOT_LAYER]['bindings'][position]
        if side not in have and target['behavior'] == 'none': target.update(behavior='bth', args=['0', '0'])
    return profile


def defaults(profile, keyboard='flan36'):
    from keyboard_sizes import variant
    return {'name': variant(keyboard)['title'], 'tappingTerm': 250 if profile == 'eduarbo' else 200,
            'quickTap': 0 if profile == 'eduarbo' else 175, 'idleMs': 30000, 'sleepMs': 900000}


# `boot`: what the displays show while a half starts, or left out for nothing. In the order of
# CONFIG_FLAN_DISPLAY_BOOT, which counts them from 1.
BOOT_TREATMENTS = ('seal', 'flash', 'meet')


def boot_treatment(config):
    return BOOT_TREATMENTS.index(config['settings']['boot']) + 1 if config.get('settings', {}).get('boot') else 0


def validate_custom(config):
    settings = config['settings']
    # `gui`: GUI's icon among the keys in effect, "windows" or left out for Command. The eduarbo layout takes
    # it from its macOS and Winux layers.
    if type(settings) is not dict or set(settings) - {'gui', 'boot', 'layerLockMs'} != set(defaults(config['keymap'])):
        raise ValueError('Invalid firmware settings')
    if 'layerLockMs' in settings:
        ms = settings['layerLockMs']
        if config['schema'] != 'flan-firmware-5' or type(ms) is not int or ms not in range(0, 10001, 1000):
            raise ValueError('Layer lock requires 0–10 whole seconds')
    if 'boot' in settings and settings['boot'] not in BOOT_TREATMENTS:
        raise ValueError('The boot treatment is "seal", "flash" or "meet", or left out')
    if 'gui' in settings and (settings['gui'] != 'windows' or config['keymap'] == 'eduarbo'):
        raise ValueError('The GUI icon is "windows" or left out; eduarbo takes it from its layers')
    if type(settings['name']) is not str or not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9 _-]{0,15}', settings['name']):
        raise ValueError('Keyboard name must be 1–16 letters, digits, spaces, - or _')
    for field, low, high in [('tappingTerm', 120, 400), ('quickTap', 0, 300), ('idleMs', 10000, 300000), ('sleepMs', 60000, 3600000)]:
        if type(settings[field]) is not int or not low <= settings[field] <= high:
            raise ValueError('Invalid '+field)
    if settings['quickTap'] > settings['tappingTerm'] or settings['sleepMs'] <= settings['idleMs']:
        raise ValueError('Quick tap must not exceed hold time; sleep must follow idle')
    if config['keymap'] == 'eduarbo' and settings['quickTap'] != 0:
        raise ValueError('eduarbo gestures require quickTap=0')
    if config['schema'] == 'flan-firmware-5': validate_layers(config)
    from keyboard_sizes import count
    layers, keys = len(layers_of(config)), count(config.get('keyboard', 'flan36'))
    edits = config['bindings']
    if type(edits) is not list or len(edits) > layers*keys:
        raise ValueError('Invalid binding count')
    seen = set()
    for edit in edits:
        if type(edit) is not dict or set(edit) != {'layer', 'position', 'action'}:
            raise ValueError('Invalid binding')
        l, p = edit['layer'], edit['position']
        if type(l) is not int or type(p) is not int or not 0 <= l < layers or not 0 <= p < keys or (l,p) in seen:
            raise ValueError('Invalid or duplicate key position')
        seen.add((l,p))
        a = edit['action']
        fields = {'key': {'type','key','mods'}, 'modtap': {'type','key','mod'},
                  'layer': {'type','layer','mode'}, 'none': {'type'}, 'trans': {'type'}}
        if config['schema'] in ('flan-firmware-4', 'flan-firmware-5'):
            fields.update(display={'type','target'}, poweroff={'type'}, pmode={'type'}, bootloader={'type'}, reset={'type'}, basetoggle={'type'}, bt={'type','profile'}, btclear={'type'},
                          output={'type','to'}, capsword={'type'}, sticky={'type','mod'}, repeat={'type'},
                          design={'type','target'}, designprev={'type','target'}, toss={'type'}, game={'type','control'}, layertap={'type','key','layer'}, click={'type','button'}, pointer={'type','dir'}, scroll={'type','dir'})
        if type(a) is not dict or a.get('type') not in fields or set(a) != fields[a['type']]:
            raise ValueError('Unsupported action')
        if a['type'] in ('key','modtap','layertap'):
            if type(a['key']) is not str or a['key'] not in ACTIONS:
                raise ValueError('Unsupported key')
            key = ACTIONS[a['key']]
            if a['type'] == 'key':
                if type(a['mods']) is not int or not 0 <= a['mods'] <= 15 or (a['mods'] and (key['page'] != 7 or key['usage'] >= 224)):
                    raise ValueError('Unsupported modifier chord')
            elif a['type'] == 'modtap' and (type(a['mod']) is not str or a['mod'] not in HOLD_MODS or (a['mod'] == 'SUPER' and config['keymap'] != 'eduarbo')):
                raise ValueError('Unsupported hold modifier')
            elif key['page'] != 7 or key['usage'] >= 224 or key['mods']:
                raise ValueError('Tap-hold requires an unmodified keyboard key')
        # A key that is a key when tapped and holds a layer: ZMK's &lt, or QMK's LT() in Eduardo's userspace.
        if a['type'] == 'layertap' and (type(a['layer']) is not int or not 0 < a['layer'] < layers):
            raise ValueError('Invalid layer-tap')
        if a['type'] == 'basetoggle' and config['keymap'] != 'eduarbo':
            raise ValueError('The macOS/Winux switch is part of the eduarbo layout')
        if a['type'] == 'layer' and (type(a['layer']) is not int or not 0 < a['layer'] < layers or a['mode'] not in ('hold','toggle')):
            raise ValueError('Invalid layer action')
        if a['type'] in ('display', 'design', 'designprev') and a['target'] not in THEME_TARGETS:
            raise ValueError('Invalid display')
        if a['type'] == 'game' and (type(a['control']) is not str or a['control'] not in GAME_CONTROLS):
            raise ValueError('Invalid game control')
        if a['type'] == 'click' and a['button'] not in CLICKS:
            raise ValueError('Invalid mouse button')
        if a['type'] in ('pointer', 'scroll') and a['dir'] not in MOVES:
            raise ValueError('Invalid direction')
        if a['type'] == 'bt' and (type(a['profile']) is not int or not 0 <= a['profile'] <= 4):
            raise ValueError('Invalid Bluetooth profile')
        if a['type'] == 'output' and a['to'] not in OUTPUTS:
            raise ValueError('Invalid output')
        if a['type'] == 'sticky' and a['mod'] not in MODS:
            raise ValueError('Invalid sticky modifier')
    return config


def binding(action, profile):
    a = action; kind = a['type']; edu = profile == 'eduarbo'
    b = {'behavior': kind, 'args': [], 'custom': copy.deepcopy(a)}
    code = 0
    if kind == 'trans': code = 1
    elif kind == 'key':
        k = ACTIONS[a['key']]; mods = a['mods'] | k['mods']
        code = k['qmk'] | (a['mods'] << 8)
        b.update(behavior='kp', args=[str(k['page'] << 16 | k['usage'] | mods << 24)])
    elif kind == 'modtap':
        k = ACTIONS[a['key']]; code = 0x2000 | HOLD_MODS[a['mod']] << 8 | k['usage']
        b.update(behavior='mt', args=[a['mod'], a['key']])
    elif kind == 'layertap':
        code = 0x4000 | a['layer'] << 8 | ACTIONS[a['key']]['usage']
        b.update(behavior='lt', args=[str(a['layer']), a['key']])
    elif kind == 'layer':
        code = (0x5220 if a['mode'] == 'hold' else 0x5260) | a['layer']
        b.update(behavior='mo' if a['mode']=='hold' else 'tog', args=[str(a['layer'])])
    elif kind == 'display':
        b.update(behavior='dth', args=[str(THEME_TARGETS.index(a['target']))])
    elif kind == 'poweroff':
        b.update(behavior='pwr', args=['0', '0'])
    elif kind == 'bootloader':
        b.update(behavior='bth', args=['0', '0'])
    elif kind == 'reset':
        b.update(behavior='sys_reset')
    # Eduardo's macOS/Winux switch exists only in his userspace (validate_custom keeps it to his layout).
    elif kind == 'basetoggle':
        b.update(behavior='ek', args=[str(QMK_CODES[kind])])
    # The rest are ZMK's own behaviors, bound as its documentation writes them.
    elif kind == 'bt':
        b.update(behavior='bt', args=['BT_SEL', str(a['profile'])])
    elif kind == 'btclear':
        b.update(behavior='bt', args=['BT_CLR'])
    elif kind == 'output':
        b.update(behavior='out', args=[OUTPUTS[a['to']]])
    elif kind == 'capsword':
        b.update(behavior='caps_word')
    elif kind == 'sticky':
        b.update(behavior='sk', args=[a['mod']])
    elif kind == 'repeat':
        b.update(behavior='key_repeat')
    elif kind in ('design', 'designprev'):
        b.update(behavior='dds', args=[str(THEME_TARGETS.index(a['target']) + (4 if kind == 'designprev' else 0))])
    elif kind == 'toss':
        b.update(behavior='toss')
    elif kind == 'game':
        b.update(behavior='gctl', args=[str(GAME_CONTROLS[a['control']])])
    elif kind == 'click':
        b.update(behavior='mkp', args=[CLICKS[a['button']]])
    elif kind == 'pointer':
        b.update(behavior='mmv', args=[MOVES[a['dir']]])
    elif kind == 'scroll':
        b.update(behavior='msc', args=[SCROLLS[a['dir']]])
    if kind in QMK_CODES: code = QMK_CODES[kind]
    if edu:
        b.update(qmk=code)
        # Keys, tap-holds and layers go through the Eduardo userspace; everything else is plain ZMK.
        if kind in ('key','modtap','layertap','layer'):
            hold = kind in ('modtap','layertap')
            b.update(behavior='et' if hold else 'ek', args=[str(code)]*(2 if hold else 1))
    return b


def base_profile(profile, keyboard='flan36'):
    """A layout with its own defaults, on one of the sizes."""
    from keymap_profiles import keymap_path
    from keyboard_sizes import sized
    if profile == 'eduarbo':
        result = json.loads((ROOT/'firmware/keymaps/eduarbo/profile.json').read_text())
    else:
        sys.path.insert(0,str(ROOT/'tools/display_preview'))
        from export_keymap import parse
        result = parse(keymap_path(profile)); result['id'] = profile
        for layer in result['layers']: layer['id'] = layer['name']
    return sized(with_boot_keys(copy.deepcopy(result)), keyboard)


def with_layers(result, layers):
    """The layout's layers as a configuration keeps them. A key that reached a layer that is gone does nothing."""
    if [l['source'] for l in layers] == list(range(len(result['layers']))):
        for layer, kept in zip(result['layers'], layers): layer.update(display=kept['short'], title=kept['name'])
        return result
    where = {l['source']: i for i, l in enumerate(layers) if l['source'] is not None}
    rebuilt = []
    for i, kept in enumerate(layers):
        if kept['source'] is None:
            layer = {'id': f'layer{i}', 'name': f'layer{i}', 'bindings': [{'behavior': 'trans', 'args': []} for _ in result['layers'][0]['bindings']]}
        else:
            layer = copy.deepcopy(result['layers'][kept['source']])
            for b in layer['bindings']:
                if b['behavior'] in LAYER_BEHAVIORS and b['args'] and b['args'][0].isdigit():
                    target = where.get(int(b['args'][0]))
                    if target is None: b.update(behavior='none', args=[])
                    else: b['args'] = [str(target)] + b['args'][1:]
        layer.update(display=kept['short'], title=kept['name'])
        rebuilt.append(layer)
    result['layers'] = rebuilt
    return result


def profile_for(config):
    profile = config.get('keymap', 'classic')
    result = with_layers(base_profile(profile, config.get('keyboard', 'flan36')), layers_of(config))
    for edit in config.get('bindings', []):
        result['layers'][edit['layer']]['bindings'][edit['position']] = binding(edit['action'],profile)
    settings = config.get('settings', defaults(profile))
    result.update(tappingTerm=settings['tappingTerm'],quickTap=settings['quickTap'])
    if 'layerLockMs' in settings: result['layerLockMs'] = settings['layerLockMs']
    return result


def uses(config, *behaviors):
    """Whether the layout as built, its own keys and the edits, carries one of these behaviors."""
    return any(b['behavior'] in behaviors for layer in profile_for(config)['layers'] for b in layer['bindings'])


def theme_toggle(config):
    """Whether a key carries the runtime light/dark shortcut; only then is it compiled."""
    return uses(config, 'dth')


def power_off(config):
    """Whether a key powers the keyboard off; only then is ZMK's soft-off compiled."""
    return uses(config, 'pwr')


def design_key(config):
    """Whether a key moves a display to its next design; only then is the behavior compiled."""
    return uses(config, 'dds')


def toss_key(config):
    """Whether a key launches a surprise; only then is the behavior compiled."""
    return uses(config, 'toss')


def game_keys(config):
    return uses(config, 'gctl')


def pointing(config):
    """Whether a key acts as a mouse; only then does the left half carry ZMK's pointing support."""
    return uses(config, 'mkp', 'mmv', 'msc')


def layer_taps(config):
    """Whether a key is ZMK's layer-tap, which keeps every other key back until it is decided."""
    return uses(config, 'lt')


def boot_hold(profile):
    """Whether a layout carries a Boot key."""
    return any(b['behavior'] == 'bth' for layer in profile['layers'] for b in layer['bindings'])


def keymap_source(config):
    from keymap_profiles import eduarbo_dts
    from keyboard_sizes import rows
    profile = profile_for(config); settings = config.get('settings', defaults(config.get('keymap', 'classic')))
    extra = ((THEME_NODE if theme_toggle(config) else '') + (DESIGN_NODE if design_key(config) else '') + (TOSS_NODE if toss_key(config) else '') + (GAME_NODE if game_keys(config) else '') + (POWER_NODE if power_off(config) else '')
             + (MODE_NODE if uses(config, 'pmode') else '') + (BOOT_NODE if boot_hold(profile) else ''))
    head = POINTING_INCLUDE if pointing(config) else ''
    if config.get('keymap') == 'eduarbo':
        return head + eduarbo_dts(profile, rows(config.get('keyboard', 'flan36'))).replace('tapping-term-ms = <250>',f'tapping-term-ms = <{settings["tappingTerm"]}>') + extra
    source = head + '#include <behaviors.dtsi>\n#include <dt-bindings/zmk/keys.h>\n#include <dt-bindings/zmk/bt.h>\n#include <dt-bindings/zmk/outputs.h>\n/ { keymap { compatible = "zmk,keymap";\n'
    for layer in profile['layers']:
        source += layer['id']+' { bindings = <\n'
        source += '\n'.join('&'+b['behavior']+' '+' '.join(b['args']) for b in layer['bindings'])
        source += '\n>; };\n'
    return source+'}; };\n&mt { flavor = "hold-preferred"; tapping-term-ms = <'+str(settings['tappingTerm'])+'>; quick-tap-ms = <'+str(settings['quickTap'])+'>; };\n'+extra
