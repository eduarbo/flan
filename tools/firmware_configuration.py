#!/usr/bin/env python3
"""Validated, versioned firmware preferences; no simulated telemetry in firmware."""
# SPDX-License-Identifier: GPL-3.0-or-later
import hashlib
import json
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = 'flan-display-1'


CUSTOM = ('flan-firmware-3', 'flan-firmware-4', 'flan-firmware-5')
# Schemas with a design and a theme for each display.
PER_DISPLAY = ('flan-firmware-4', 'flan-firmware-5')
# The catalog of firmware/display (enum flan_design). A keyboard keeps its choice by number, so a
# number that loses its design stays empty.
DESIGNS = 33
AVAILABLE = tuple(i for i in range(DESIGNS) if i not in (17, 18))
SIDES = ('left', 'right')


def design_of(config, side):
    """Catalog index of one half, in every schema version."""
    return config[side]['design'] if config['schema'] in PER_DISPLAY else config[side]


def theme_of(config, side):
    """Schema 4 stores a theme per display; earlier versions share one."""
    return config[side]['theme'] if config['schema'] in PER_DISPLAY else config['theme']


def percent_of(config, side):
    """Whether the display's header prints its battery level; a display may say `"percent": false`."""
    return config[side].get('percent', True) if config['schema'] in PER_DISPLAY else True


def validate(data):
    if type(data) is not dict:
        raise ValueError('Expected a configuration object')
    from keymap_profiles import PROFILES
    schema = data.get('schema')
    expected = {'schema', 'keyboard', 'left', 'right'}
    if schema not in PER_DISPLAY: expected.add('theme')
    if schema in ('flan-firmware-2',) + CUSTOM: expected.add('keymap')
    if schema in CUSTOM: expected |= {'settings','bindings'}
    # Schema 5 names its layers: which of the layout's each is, its name and the short name the displays show.
    if schema == 'flan-firmware-5': expected.add('layers')
    if set(data) != expected:
        raise ValueError('Unexpected configuration fields')
    # Every size from schema 5 on; Flan36 alone before it.
    from keyboard_sizes import KEYBOARDS
    if schema not in (SCHEMA, 'flan-firmware-2') + CUSTOM or data.get('keymap', 'classic') not in PROFILES or data['keyboard'] not in KEYBOARDS \
            or (data['keyboard'] != 'flan36' and schema != 'flan-firmware-5'):
        raise ValueError('Unsupported configuration')
    for side in SIDES:
        if schema in PER_DISPLAY and (type(data[side]) is not dict or set(data[side]) - ({'percent','favorites'} if schema=='flan-firmware-5' else {'percent'}) != {'design', 'theme'}):
            raise ValueError('Each display needs a design and a theme')
        if schema in PER_DISPLAY and data[side].get('percent', False) is not False:
            raise ValueError('A display hides its battery percentage with "percent": false, or leaves it out')
        design = design_of(data, side)
        if type(design) is not int or design not in AVAILABLE:
            raise ValueError('Design must be one of the %d in the catalog' % len(AVAILABLE))
        if schema=='flan-firmware-5' and 'favorites' in data[side]:
            f=data[side]['favorites']
            if type(f) is not list or not f or any(type(i) is not int or i not in AVAILABLE for i in f) or len(set(f))!=len(f) or design not in f:
                raise ValueError('Favorites must contain the initial design and unique valid designs')
        if theme_of(data, side) not in ('light', 'dark'):
            raise ValueError('Theme must be light or dark')
    if schema in CUSTOM:
        from firmware_customization import validate_custom
        validate_custom(data)
    return dict(data)


def canonical(data):
    return json.dumps(validate(data), sort_keys=True, separators=(',', ':')).encode()


def read(path=None):
    path = Path(path or os.environ['FLAN36_CONFIGURATION'])
    if path.stat().st_size > 65536:
        raise ValueError('Configuration too large')
    return validate(json.loads(path.read_text()))


def identifier(config):
    from firmware_inputs import source_records
    inputs = {'configuration': validate(config), 'sources': source_records('configured')}
    return hashlib.sha256(json.dumps(inputs, sort_keys=True).encode()).hexdigest()


def directory(config=None):
    return ROOT / 'build/firmware-configurations' / identifier(config or read())


# The key of each half that wakes it from soft-off: its innermost thumb key, as the pins of its row
# (an input with a pull-down) and of its column (driven while off), on the controller's own numbering.
# Left: firmware/config/boards/shields/flan36/flan36.dtsi row 3 and column 2; right: its overlay's. The other
# sizes keep these pins (tools/build_variant_firmware.py adds the number row's after them).
WAKE = {'left': {'row': 5, 'column': 8}, 'right': {'row': 18, 'column': 8}}


def devicetree(config, side):
    """Devicetree of one half beyond its keymap. With a power-off key, what ZMK needs to wake the half
    from soft-off by one key of the matrix; the reset button is inside the case."""
    from firmware_customization import power_off
    if not power_off(config): return ''
    pins = WAKE[side]
    return ('#include <dt-bindings/gpio/gpio.h>\n/ {\n'
            f' flan_wake_keys {{ compatible = "gpio-keys"; wake_key: wake_key {{ gpios = <&pro_micro {pins["row"]} (GPIO_ACTIVE_HIGH | GPIO_PULL_DOWN)>; }}; }};\n'
            f' wake_scan: wake_scan {{ compatible = "zmk,gpio-key-wakeup-trigger"; trigger = <&wake_key>; wakeup-source; extra-gpios = <&pro_micro {pins["column"]} GPIO_ACTIVE_HIGH>; }};\n'
            ' soft_off_wakers { compatible = "zmk,soft-off-wakeup-sources"; wakeup-sources = <&wake_scan>; };\n};\n')


def overlay(config, side):
    extra = ''
    if config['schema'] in CUSTOM:
        s = config['settings']
        from firmware_customization import layer_taps, power_off, pointing
        extra = (f'CONFIG_ZMK_KEYBOARD_NAME="{s["name"]}"\n' if side == 'left' else '') + f'CONFIG_ZMK_IDLE_TIMEOUT={s["idleMs"]}\nCONFIG_ZMK_IDLE_SLEEP_TIMEOUT={s["sleepMs"]}\n'
        # Mouse keys act on the half that talks to the computer. The wake key is a pin of the matrix,
        # not a button for Zephyr's input driver, which pointing would otherwise bring in.
        if side == 'left' and pointing(config): extra += 'CONFIG_ZMK_POINTING=y\n' + ('CONFIG_INPUT_GPIO_KEYS=n\n' if power_off(config) else '')
        # Layer-taps let go one inside another replay their keys nested on the system queue: 2,036 bytes of its 2,048
        # with two of them, some 350 more for each one after (firmware/v1/test_key_stack.py).
        if side == 'left' and layer_taps(config): extra += 'CONFIG_SYSTEM_WORKQUEUE_STACK_SIZE=3072\n'
    # Both halves turn themselves off, so both need ZMK's soft-off (Eduardo's layout carries the key).
    from firmware_customization import power_off
    if power_off(config): extra += 'CONFIG_ZMK_PM_SOFT_OFF=y\n'
    if config['schema']=='flan-firmware-5':
        if side == 'left': extra += f'CONFIG_FLAN_LAYER_LOCK_MS={config["settings"].get("layerLockMs", 3000)}\n'
        for target,key in [(side,'CYCLE_MASK'),('right' if side=='left' else 'left','PEER_CYCLE_MASK')]:
            chosen=config[target].get('favorites',AVAILABLE)
            mask=sum(1<<i for i in {*chosen,design_of(config,target)})
            extra+=f'CONFIG_FLAN_DISPLAY_{key}=0x{mask:x}\n'
    # The right half sends nothing about its display: the left is told what it was built with, and
    # a scene spans both displays when the two show the same design.
    if side == 'left': extra += f'CONFIG_FLAN_DISPLAY_PEER_DESIGN={design_of(config, "right")}\n'
    # Both halves show the layer by its short name: the right learns which layer from the left.
    if config['schema'] in CUSTOM:
        from firmware_customization import layers_of
        extra += 'CONFIG_FLAN_DISPLAY_LAYER_NAMES="' + ','.join(l['short'] for l in layers_of(config)) + '"\n'
    if not percent_of(config, side): extra += 'CONFIG_FLAN_DISPLAY_BATTERY_PERCENT=n\n'
    # Each half shows the treatment on its own, until it knows how its keys travel.
    if config['schema'] in CUSTOM:
        from firmware_customization import boot_treatment
        if boot_treatment(config): extra += f'CONFIG_FLAN_DISPLAY_BOOT={boot_treatment(config)}\n'
    # Only the left half knows the modifiers held, so only it draws their bar.
    if side == 'left' and config['schema'] in CUSTOM and config['settings'].get('gui') == 'windows': extra += 'CONFIG_FLAN_DISPLAY_GUI_WINDOWS=y\n'
    return extra + f'CONFIG_FLAN_DISPLAY_DESIGN={design_of(config, side)}\nCONFIG_FLAN_DISPLAY_DARK={"y" if theme_of(config, side) == "dark" else "n"}\n'


def prepare(config):
    config = validate(config)
    target = directory(config)
    target.mkdir(parents=True, exist_ok=True)
    contents = {'configuration.json': canonical(config).decode() + '\n',
                **{f'{side}.conf': overlay(config, side) for side in ('left', 'right')}}
    # Eduardo's layout carries keys whose behaviors are defined with the keymap, whatever the schema.
    if config['schema'] in CUSTOM or config.get('keymap') == 'eduarbo':
        from firmware_customization import keymap_source
        contents['custom.keymap'] = keymap_source(config)
    contents.update({f'{side}.overlay': devicetree(config, side) for side in ('left', 'right') if devicetree(config, side)})
    for name, text in contents.items():
        path = target / name
        if path.exists() and path.read_text() != text:
            raise ValueError('Configuration artifacts changed')
        path.write_text(text)
    return target


if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] != 'prepare':
        raise SystemExit('Usage: firmware_configuration.py prepare configuration.json')
    print(prepare(read(sys.argv[2])))
