#!/usr/bin/env python3
"""Verify built devicetrees, all key positions and UF2 blocks before publishing.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import struct
import sys
from pathlib import Path
from firmware_inputs import verify_attestation, build_directory

ROOT = Path(__file__).resolve().parents[1]


PARTS = ("left", "right", "right-no-display")

def keyboard_keys(keyboard):
    """Physical key order (rows top to bottom, left half then right, each by x) and pins."""
    pinmap = json.loads((ROOT / "design/pinmap.json").read_text())
    pins = {s: dict(pinmap["halves"][s], rows=list(pinmap["halves"][s]["rows"])) for s in ("left", "right")}
    if keyboard == "flan36":
        halves, rows = json.loads((ROOT / "design/layout.json").read_text())["halves"], (0, 1, 2, 3)
    else:
        v = json.loads((ROOT / "design/variants.json").read_text())["variants"][keyboard]
        halves, rows = v["keys"], ((4, 0, 1, 2, 3) if v["number_row"] else (0, 1, 2, 3))
        if v["number_row"]:
            for s in pins:
                pins[s]["rows"].append(pinmap["variants"][keyboard][s]["row4"])
    order = []
    for row in rows:
        for side in ("left", "right"):
            for key in sorted((k for k in halves[side] if k["row"] == row), key=lambda k: k["x"]):
                order.append({"side": side, "ref": key["ref"], "row": row,
                              "column": key["col"] + (6 if side == "right" else 0)})
    if keyboard == "flan36":
        assert order == json.loads((ROOT / "design/key-order.json").read_text()) and len(order) == 36
    return order, pins

def verify(zephyr, publish=False, keyboard=None, profile="stock", report_path=None):
    assert profile in ("stock", "companions", "configured"), profile
    configuration = None
    if profile == 'configured':
        # A configured pair is the size its configuration names.
        from firmware_configuration import read
        configuration = read()
        assert keyboard in (None, configuration['keyboard']), 'The configuration names another size'
        keyboard = configuration['keyboard']
    keyboard = keyboard or "flan36"
    assert not (profile != "stock" and publish), "Experimental profiles are local-only"
    if profile != "stock":
        # The display reads Caps Word from the data of ZMK's behavior, which nothing else exposes
        # (firmware/display/adapter_zmk.c): it must still be that one flag.
        caps_word = (zephyr.parent / "app/src/behaviors/behavior_caps_word.c").read_text()
        assert re.search(r"struct behavior_caps_word_data \{\s*bool active;\s*\};", caps_word), "ZMK's Caps Word data changed"
    sys.path.insert(0, str(zephyr / "scripts/dts/python-devicetree/src"))
    from devicetree import dtlib
    def cells(prop):
        assert len(prop.value) % 4 == 0
        return list(struct.unpack(">" + "I" * (len(prop.value) // 4), prop.value))
    order, pins = keyboard_keys(keyboard)
    encoded = [(k["row"] << 8) + k["column"] for k in order]
    assert len(set(encoded)) == len(order)
    report = {"schema": "flan36-firmware-1", "keyboard": keyboard, "physical_acceptance": False,
              "zmk_revision": "edf5c0814fd3ea202e43aad2d68fd32e882a518c",
              "board": "nice_nano_v2", "keys": order, "variants": {}, "sources": []}
    if configuration:
        from firmware_configuration import design_of, theme_of, CUSTOM
        report['configuration'] = configuration
    parts = ('left', 'right') if configuration else PARTS
    builds = {(part if keyboard == "flan36" or configuration else f"{keyboard}-{part}"): part for part in parts}
    # Validate every input/output binding before touching any published artifact.
    attestations = {v: verify_attestation(v, profile) for v in builds}
    for variant, part in builds.items():
        directory = build_directory(variant, profile) / 'zephyr'
        dt = dtlib.DT(str(directory / "zephyr.dts"))
        conf = dict(re.findall(r"^(CONFIG_\w+)=(.*)$", (directory / ".config").read_text(), re.M))
        central = part == "left"
        display = part != "right-no-display"
        if configuration:
            selected_keymap = configuration.get('keymap', 'classic')
            assert (conf.get('CONFIG_FLAN_KEYMAP_EDUARBO') == 'y') == (selected_keymap == 'eduarbo')
            keymap = dt.get_node('/keymap')
            if configuration['schema'] in CUSTOM:
                from firmware_customization import profile_for
                import subprocess
                expected = profile_for(configuration)
                assert list(keymap.nodes) == [l['id'] for l in expected['layers']]
                # Resolve the exact trusted generated key expressions using pinned ZMK headers.
                def expanded(binding):
                    return ['0','0'] if binding['args']==['BT_CLR'] else binding['args']
                expressions = [arg for layer in expected['layers'] for binding in layer['bindings'] for arg in expanded(binding)]
                source = '#include <stdio.h>\n#include <dt-bindings/zmk/keys.h>\n#include <dt-bindings/zmk/bt.h>\n#include <dt-bindings/zmk/outputs.h>\n#include <dt-bindings/zmk/pointing.h>\nint main(void){\n'
                source += ''.join('printf("%u\\n",(unsigned)('+x+'));\n' for x in expressions)+'return 0;}\n'
                binary = directory.parent/'expected-bindings'
                subprocess.run(['clang','-x','c','-I',str(zephyr.parent/'app/include'),'-I',str(zephyr/'include'),'-o',str(binary),'-'],input=source.encode(),check=True)
                values = iter(map(int,subprocess.check_output([binary],text=True).splitlines()))
                for layer in expected['layers']:
                    wanted = []
                    for b in layer['bindings']:
                        wanted += [dt.label2node[b['behavior']].props['phandle'].to_num(), *[next(values) for _ in expanded(b)]]
                    assert cells(keymap.nodes[layer['id']].props['bindings']) == wanted, ('Custom bindings differ',layer['id'])
                settings = configuration['settings']
                tap = dt.label2node['et' if selected_keymap=='eduarbo' else 'mt']
                assert tap.props['tapping-term-ms'].to_num() == settings['tappingTerm']
                assert tap.props['quick-tap-ms'].to_num() == settings['quickTap']
                assert conf['CONFIG_ZMK_IDLE_TIMEOUT'] == str(settings['idleMs'])
                if central: assert conf['CONFIG_ZMK_KEYBOARD_NAME'] == json.dumps(settings['name'])
            elif selected_keymap == 'eduarbo':
                expected = json.loads((ROOT / 'firmware/keymaps/eduarbo/profile.json').read_text())
                assert list(keymap.nodes) == [l['id'] for l in expected['layers']]
                for layer in expected['layers']:
                    actual = cells(keymap.nodes[layer['id']].props['bindings'])
                    wanted = []
                    for binding in layer['bindings']:
                        node = dt.label2node[binding['behavior']]
                        args = binding['args']
                        if args and args[0] == 'BT_SEL': args = ['3', args[1]]
                        elif args == ['BT_CLR']: args = ['0', '0']
                        elif args == ['OUT_BLE']: args = ['2']
                        elif args == ['OUT_USB']: args = ['1']
                        wanted += [node.props['phandle'].to_num(), *map(int, args)]
                    assert actual == wanted, ('Wrong compiled keymap', layer['id'])
                et = dt.label2node['et']
                assert et.props['tapping-term-ms'].to_num() == 250 and et.props['quick-tap-ms'].to_num() == 0
                assert et.props['flavor'].to_string() == 'hold-preferred'
            else:
                assert len(keymap.nodes) == 4
                if selected_keymap == 'colemak-dh':
                    alphas = 'Q W F P B J L U Y SEMI A R S T G M N E I O Z X C D V K H COMMA DOT FSLH'.split()
                    usage = {chr(65+i): 4+i for i in range(26)} | {'SEMI':51,'COMMA':54,'DOT':55,'FSLH':56}
                    actual = cells(keymap.nodes['base'].props['bindings'])[:60]
                    phandle = dt.label2node['kp'].props['phandle'].to_num()
                    assert actual == sum(([phandle, 0x70000 | usage[c]] for c in alphas), [])
        assert (conf.get("CONFIG_ZMK_SPLIT_ROLE_CENTRAL") == "y") == central
        for name in ("ZMK_SPLIT", "ZMK_BLE", "ZMK_SLEEP", "ZMK_BATTERY_REPORTING"):
            assert conf.get("CONFIG_" + name) == "y", name
        for name in ("ZMK_RGB_UNDERGLOW", "ZMK_BACKLIGHT", "ZMK_USB_LOGGING"):
            assert conf.get("CONFIG_" + name, "n") == "n", name
        assert conf["CONFIG_ZMK_IDLE_SLEEP_TIMEOUT"] == str(configuration['settings']['sleepMs'] if configuration and configuration['schema'] in CUSTOM else 900000)
        assert (conf.get("CONFIG_ZMK_DISPLAY") == "y") == display
        transform = dt.label2node["default_transform"]
        assert transform.props["map"].to_nums() == encoded
        assert transform.props["columns"].to_num() == 12
        offset = transform.props.get("col-offset")
        assert (offset.to_num() if offset else 0) == (0 if central else 6)
        scan = dt.label2node["kscan0"]
        assert scan.props["diode-direction"].to_string() == "col2row"
        assert "wakeup-source" in scan.props
        rows = cells(scan.props["row-gpios"])
        cols = cells(scan.props["col-gpios"])
        pm = dt.label2node["pro_micro"].props["phandle"].to_num()
        side_pins = pins["left" if central else "right"]
        assert rows == sum(([pm, pin, 32] for pin in side_pins["rows"]), [])  # pull-down
        assert cols == sum(([pm, pin, 0] for pin in side_pins["cols"]), [])
        # Resolve the connector map, not just the Pro Micro aliases.
        mapping = cells(dt.label2node["pro_micro"].props["gpio-map"])
        gpio = {mapping[i]: (mapping[i+2], mapping[i+3]) for i in range(0, len(mapping), 5)}
        gp0 = dt.label2node["gpio0"].props["phandle"].to_num()
        gp1 = dt.label2node["gpio1"].props["phandle"].to_num()
        assert gpio[0] == (gp0, 8) and gpio[1] == (gp0, 6) and gpio[14] == (gp1, 11)
        used = [gpio[n] for n in [0, 1, 14, *side_pins["rows"], *side_pins["cols"]]]
        assert len(set(used)) == len(used)
        for bus in ("uart0", "i2c0", "spi1"):
            assert dt.label2node[bus].props["status"].to_string() == "disabled", bus
        if display:
            spi = dt.label2node["nice_view_spi"]
            assert spi.props["status"].to_string() == "okay"
            assert cells(spi.props["cs-gpios"]) == [pm, 14, 0]
            for label in ("slim_spi_default", "slim_spi_sleep"):
                group = dt.label2node[label].nodes["group1"]
                assert group.props["psels"].to_nums() == [0x40008, 0x50006]
            assert "low-power-enable" in dt.label2node["slim_spi_sleep"].nodes["group1"].props
            screen = dt.label2node["nice_view"]
            assert [screen.props[x].to_num() for x in ("width", "height")] == [160, 68]
            assert screen.props["spi-max-frequency"].to_num() == 1000000
            widget = "status.c.obj" if central else "peripheral_status.c.obj"
            if profile in ("companions", "configured"):
                assert conf.get("CONFIG_FLAN_DISPLAY") == "y"
                assert conf.get("CONFIG_NICE_VIEW_WIDGET_STATUS", "n") == "n"
                assert not any(directory.rglob(widget))
                assert any(directory.parent.rglob("adapter_zmk.c.obj"))
                assert "flan_display_render" in (directory / "zmk.map").read_text()
                # What the two displays share travels as a behavior that the split runs on the right
                # half: both halves carry its node, under a name the split can send (eight characters).
                sync = dt.label2node['dsync']
                assert sync.name == 'dsync' and len(sync.name) <= 8 and sync.props['compatible'].to_strings() == ['flan,display-sync']
                assert conf.get('CONFIG_FLAN_DISPLAY_SYNC') == 'y' and any(directory.parent.rglob('sync_zmk.c.obj'))
                # Each half watches its own cell: a charge that stopped, and an empty cell that turns it off.
                assert conf.get('CONFIG_ZMK_PM') == 'y' and conf.get('CONFIG_POWEROFF') == 'y' and any(directory.parent.rglob('cell_zmk.c.obj'))
                if configuration:
                    lock_ms = configuration['settings'].get('layerLockMs', 3000) if part == 'left' and configuration['schema'] == 'flan-firmware-5' else 0
                    assert int(conf.get('CONFIG_FLAN_LAYER_LOCK_MS', 0)) == lock_ms
                    assert any(directory.parent.rglob('layer_lock.c.obj')) == bool(lock_ms)
                    assert conf.get('CONFIG_FLAN_DISPLAY_DESIGN') == str(design_of(configuration, part))
                    assert (conf.get('CONFIG_FLAN_DISPLAY_DARK') == 'y') == (theme_of(configuration, part) == 'dark')
                    from firmware_customization import theme_toggle, power_off, design_key, toss_key, game_keys, pointing, boot_hold, profile_for, BOOT_HOLD_MS, boot_treatment
                    # Both halves are built with the boot treatment the configuration names, or none.
                    assert conf.get('CONFIG_FLAN_DISPLAY_BOOT', '0') == str(boot_treatment(configuration) if configuration['schema'] in CUSTOM else 0)
                    # Both halves name the layers as the configuration does.
                    if configuration['schema'] in CUSTOM:
                        from firmware_customization import layers_of
                        assert conf.get('CONFIG_FLAN_DISPLAY_LAYER_NAMES') == json.dumps(','.join(l['short'] for l in layers_of(configuration)))
                    # The left half is told the design the right was built with.
                    if central: assert conf.get('CONFIG_FLAN_DISPLAY_PEER_DESIGN') == str(design_of(configuration, 'right'))
                    # The surprise is launched from the left half, which tells the right.
                    assert (conf.get('CONFIG_FLAN_DISPLAY_TOSS_KEY') == 'y') == (central and toss_key(configuration))
                    assert ('toss' in dt.label2node) == toss_key(configuration)
                    assert ('gctl' in dt.label2node) == game_keys(configuration)
                    if game_keys(configuration):
                        control=dt.label2node['gctl']
                        assert control.name=='gamectl' and len(control.name)<=8
                        assert control.props['compatible'].to_strings()==['flan,game-control']
                        assert control.props['#binding-cells'].to_num()==1
                        assert any(directory.parent.rglob('game_zmk.c.obj'))
                    from firmware_configuration import WAKE
                    # The runtime shortcut is in both halves, or in neither.
                    assert (conf.get('CONFIG_FLAN_DISPLAY_THEME_TOGGLE') == 'y') == theme_toggle(configuration)
                    assert any(directory.parent.rglob('theme_zmk.c.obj')) == theme_toggle(configuration)
                    # So is the power-off key: ZMK's soft-off, and the node the split addresses by name.
                    assert (conf.get('CONFIG_ZMK_PM_SOFT_OFF') == 'y') == power_off(configuration)
                    assert any(directory.parent.rglob('behavior_soft_off.c.obj')) == power_off(configuration)
                    if power_off(configuration):
                        assert dt.label2node['soft_off'].name == 'z_so_off' and 'split-peripheral-off-on-press' in dt.label2node['soft_off'].props
                        hold = dt.label2node['pwr']
                        assert hold.props['flavor'].to_string() == 'hold-preferred' and hold.props['tapping-term-ms'].to_num() == 2000
                        assert cells(hold.props['hold-trigger-key-positions']) == [255]  # no key: any other one cancels the hold
                        assert cells(hold.props['bindings']) == [dt.label2node['soft_off'].props['phandle'].to_num(), dt.label2node['none'].props['phandle'].to_num()]
                        # One key of this half's matrix wakes it: its row pin is the trigger, and its
                        # column pin is the one kept driven while off. Zephyr's own button driver stays out.
                        wake, waker = WAKE[part], dt.label2node['wake_scan']
                        nexus = dt.label2node['pro_micro'].props['phandle'].to_num()
                        assert conf.get('CONFIG_ZMK_GPIO_KEY_WAKEUP_TRIGGER') == 'y' and conf.get('CONFIG_INPUT_GPIO_KEYS') != 'y'
                        assert 'wakeup-source' in waker.props and waker.props['trigger'].to_node() is dt.label2node['wake_key']
                        assert cells(dt.label2node['wake_key'].props['gpios'])[:2] == [nexus, wake['row']]
                        assert cells(waker.props['extra-gpios'])[:2] == [nexus, wake['column']]
                        wakers = [n for n in dt.node_iter() if 'compatible' in n.props and 'zmk,soft-off-wakeup-sources' in n.props['compatible'].to_strings()]
                        assert len(wakers) == 1 and wakers[0].props['wakeup-sources'].to_nodes() == [waker]
                        row = cells(dt.label2node['kscan0'].props['row-gpios']); column = cells(dt.label2node['kscan0'].props['col-gpios'])
                        assert row[3 * 3:3 * 3 + 2] == [nexus, wake['row']] and column[2 * 3:2 * 3 + 2] == [nexus, wake['column']]
                    else:
                        assert 'wake_scan' not in dt.label2node and conf.get('CONFIG_ZMK_GPIO_KEY_WAKEUP_TRIGGER') != 'y'
                    # The design key is in both halves, or in neither.
                    assert (conf.get('CONFIG_FLAN_DISPLAY_DESIGN_KEY') == 'y') == design_key(configuration)
                    assert any(directory.parent.rglob('design_zmk.c.obj')) == design_key(configuration)
                    # Mouse keys act on the half that talks to the computer; the other carries nothing for them.
                    assert (conf.get('CONFIG_ZMK_POINTING') == 'y') == (central and pointing(configuration))
                    from firmware_customization import uses
                    mode_key = uses(configuration, 'pmode')
                    assert ('pmode' in dt.label2node) == mode_key
                    assert any(directory.parent.rglob('mode.c.obj')) == mode_key
                    if mode_key:
                        node = dt.label2node['pmode']
                        assert node.props['compatible'].to_strings() == ['flan,power-mode']
                        assert node.props['#binding-cells'].to_num() == 0
                    # Earlier display-only exports use the raw stock keymap.
                    if configuration['schema'] in CUSTOM or selected_keymap == 'eduarbo':
                        assert ('bth' in dt.label2node) == boot_hold(profile_for(configuration))
                    # Every Boot key is behind its hold, and the hold reaches ZMK's own bootloader behavior.
                    if configuration['schema'] in CUSTOM and boot_hold(profile_for(configuration)):
                        boot = dt.label2node['bth']
                        assert boot.name == 'boothold' and boot.props['flavor'].to_string() == 'hold-preferred' and boot.props['tapping-term-ms'].to_num() == BOOT_HOLD_MS
                        assert cells(boot.props['hold-trigger-key-positions']) == [255]
                        assert cells(boot.props['bindings']) == [dt.label2node['bootloader'].props['phandle'].to_num(), dt.label2node['none'].props['phandle'].to_num()]
                        assert dt.label2node['bootloader'].name == 'bootload'
            else:
                assert any(directory.rglob(widget))
        else:
            assert "nice_view" not in dt.label2node
        data = (directory / "zmk.uf2").read_bytes()
        assert data and len(data) % 512 == 0
        start, length = dt.label2node["code_partition"].props["reg"].to_nums()
        addresses = []
        for i in range(0, len(data), 512):
            block = data[i:i+512]
            a, b, flags, address, size, number, count, family = struct.unpack("<8I", block[:32])
            assert (a, b, struct.unpack("<I", block[-4:])[0]) == (0x0A324655, 0x9E5D5157, 0x0AB16F30)
            assert family == 0xADA52840 and flags & 0x2000
            assert number == i // 512 and count == len(data) // 512 and size == 256
            assert start <= address and address + size <= start + length
            addresses.append(address)
        assert addresses == list(range(0x26000, 0x26000+len(addresses)*256, 256))
        report["variants"][variant] = {"role": "central" if central else "peripheral",
            "display": display, "matrix_positions": len(order), "sleep": True,
            "uf2_bytes": len(data), "uf2_sha256": hashlib.sha256(data).hexdigest(),
            "devicetree_sha256": hashlib.sha256((directory / "zephyr.dts").read_bytes()).hexdigest(),
            "config_sha256": hashlib.sha256((directory / ".config").read_bytes()).hexdigest()}
        report["variants"][variant]["build_attestation"] = attestations[variant]
    for path in sorted((ROOT / "firmware/config").rglob("*")):
        if path.is_file():
            report["sources"].append({"path": str(path.relative_to(ROOT)), "sha256": hashlib.sha256(path.read_bytes()).hexdigest()})
    if publish:
        dest = ROOT / "firmware/uf2"; dest.mkdir(exist_ok=True)
        for variant, part in builds.items():
            shutil.copyfile(ROOT / "build" / ("firmware-" + variant) / "zephyr/zmk.uf2", dest / f"{keyboard}-{part}.uf2")
    receipt = "revI-firmware.json" if keyboard == "flan36" else f"{keyboard}-firmware.json"
    report["display_profile"] = profile
    destination = report_path or (ROOT / "build" / "firmware-companions-check.json" if profile == "companions" else ROOT / "validation" / receipt)
    if configuration and not report_path:
        from firmware_configuration import directory
        destination = directory(configuration) / 'firmware-check.json'
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(report, indent=2) + "\n")
    print(f"PASS: {keyboard}: {len(parts)} UF2 variants, {len(order)} physical positions, roles, GPIO, displays and sleep configuration")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--zephyr", type=Path, required=True)
    p.add_argument("--publish", action="store_true", help="Copy verified UF2 files into firmware/uf2")
    p.add_argument("--keyboard", help="flan36 (the default) or a variant in design/variants.json; a configuration names its own")
    p.add_argument("--profile", choices=("stock", "companions", "configured"), default="stock")
    p.add_argument('--configuration', type=Path, help='Versioned display selection for the configured profile')
    p.add_argument("--report", type=Path, help="Write verification to a local report without replacing the published receipt")
    a = p.parse_args()
    if a.configuration:
        assert a.profile == 'configured'
        os.environ['FLAN36_CONFIGURATION'] = str(a.configuration.resolve())
    verify(a.zephyr, a.publish, a.keyboard, a.profile, a.report)
