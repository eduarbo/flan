#!/usr/bin/env python3
"""Compile the pinned firmware's original nice!view/LVGL sources on the host."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'tools'))
from firmware_inputs import verify_attestation, build_directory


def run(args):
    p = subprocess.run(list(map(str, args)), capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError(p.stderr or p.stdout)
    return p.stdout.strip()


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def config_value(value):
    if value == 'y':
        return 1
    if re.fullmatch(r'-?(?:0x[0-9a-fA-F]+|[0-9]+)', value):
        return int(value, 16 if 'x' in value else 10)
    return value


def layer_labels(dts):
    """Read direct keymap children from the compiled DTS, including display-name."""
    text = dts.read_text()
    start = re.search(r'\bkeymap\s*\{', text)
    if not start:
        raise ValueError('Compiled keymap missing')
    depth, begin, children = 1, None, []
    for i in range(start.end(), len(text)):
        if text[i] == '{':
            if depth == 1:
                begin = i
            depth += 1
        elif text[i] == '}':
            depth -= 1
            if depth == 1 and begin is not None:
                child = text[begin:i]
                label = re.search(r'display-name\s*=\s*("(?:[^"\\]|\\.)*")', child)
                children.append(json.loads(label[1]) if label else None)
            if depth == 0:
                break
    if not 1 <= len(children) <= 32:
        raise ValueError(f'Invalid compiled layer count: {len(children)}')
    return children


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--workspace', type=Path, default=os.environ.get('FLAN36_ZMK_WORKSPACE'))
    parser.add_argument('--sanitize', action='store_true')
    parser.add_argument('--profile', choices=('stock', 'companions', 'configured'), default='stock')
    parser.add_argument('--configuration', type=Path)
    args = parser.parse_args()
    if args.configuration:
        assert args.profile == 'configured'
        os.environ['FLAN36_CONFIGURATION'] = str(args.configuration.resolve())
    if not args.workspace:
        parser.error('Set --workspace or FLAN36_ZMK_WORKSPACE')
    # The art the firmware unpacks must be the art its sources hold now.
    subprocess.run([sys.executable, str(HERE / 'pack_art.py'), '--check'], check=True)
    ws = args.workspace.resolve()
    lv = ws / 'modules/lib/gui/lvgl'
    zephyr = ws / 'zephyr'
    widget = ws / 'app/boards/shields/nice_view'
    for path, revision in ((ws, 'edf5c0814fd3ea202e43aad2d68fd32e882a518c'),
                           (zephyr, 'dacab4875df72109b96cc8977547a0dc04875bcd')):
        assert run(['git', '-C', path, 'rev-parse', 'HEAD']) == revision
    for path in (ws, zephyr, lv):
        assert not run(['git', '-C', path, 'status', '--porcelain']), f'Dirty dependency: {path}'
    pins = json.loads((ROOT / 'firmware/dependencies.json').read_text())
    lv_revision = next(p['revision'] for p in pins if p['name'] == 'lvgl')
    assert run(['git', '-C', lv, 'rev-parse', 'HEAD']) == lv_revision
    assert '#define LVGL_VERSION_PATCH 7' in (lv / 'lvgl.h').read_text()
    compiler = run(['clang', '--version'])
    common = sorted((lv / 'src').rglob('*.c')) + [widget / 'custom_status_screen.c',
        widget / 'widgets/bolt.c', widget / 'widgets/util.c',
        zephyr / 'modules/lvgl/lvgl_display_mono.c', HERE / 'preview.c']
    if args.profile in ('companions', 'configured'):
        common = sorted((lv / 'src').rglob('*.c')) + [zephyr / 'modules/lvgl/lvgl_display_mono.c',
            HERE / 'ported_host.c'] + [ROOT / 'firmware/display' / p for p in ('render.c', 'drawing.c', 'header.c', 'scenes.c', 'assets.c', 'duo.c', 'life.c', 'city.c', 'aquarium.c', 'solid.c', 'panoramas.c', 'otter_native.c', 'game_sync.c', 'game_runtime.c', 'view.c')]
    out = ROOT / 'build/display-preview'
    if args.profile == 'configured':
        from firmware_configuration import directory
        out = directory() / 'preview'
    manifests = {}
    for side in ('left', 'right'):
        attestation = verify_attestation(side, args.profile)
        name = (args.profile + '-' if args.profile != 'stock' else '') + side
        build = out / ('sanitized-' + name if args.sanitize else name)
        build.mkdir(parents=True, exist_ok=True)
        firmware = build_directory(side, args.profile) / 'zephyr'
        config = firmware / 'include/generated/autoconf.h'
        # autoconf.h is not in the existing UF2 receipt; bind it to the attested .config.
        kconfig = dict(re.findall(r'^(CONFIG_\w+)=(.*)$', (firmware / '.config').read_text(), re.M))
        defines = dict(re.findall(r'^#define (CONFIG_\w+) (.*)$', config.read_text(), re.M))
        assert {k: config_value(v) for k, v in defines.items()} == {
            k: config_value(v) for k, v in kconfig.items()}, 'Stale autoconf.h'
        assert defines['CONFIG_LV_COLOR_DEPTH'] == '1' and defines['CONFIG_LV_Z_VDB_SIZE'] == '100'
        config_hash = sha(config)
        labels = layer_labels(firmware / 'zephyr.dts')
        (build / 'layer_names.h').write_text('static const char *const layer_names[] = {' +
            ','.join('NULL' if x is None else json.dumps(x) for x in labels) + '};\n')
        sources = common + ([widget / 'widgets/status.c'] if side == 'left' else
                            [widget / 'widgets/peripheral_status.c', widget / 'widgets/art.c'])
        if args.profile in ('companions', 'configured'):
            sources = common
        flags = ['-std=gnu11', '-O1' if args.sanitize else '-O2', '-funsigned-char',
                 '-include', config, '-DLV_CONF_INCLUDE_SIMPLE', '-I' + str(build),
                 '-I' + str(HERE / 'stubs'), '-I' + str(lv),
                 '-I' + str(zephyr / 'modules/lvgl/include')]
        flags += ['-I' + str(ROOT / 'firmware/display')]
        if args.sanitize:
            flags += ['-fsanitize=address,undefined', '-g', '-fno-omit-frame-pointer']

        def compile_one(pair):
            i, src = pair
            obj = build / f'{i:03d}-{src.stem}.o'
            # The firmware's linker gives LVGL the empty renderer of view.c (firmware/display/CMakeLists.txt);
            # the same here, while the browser build keeps the real one: check_wasm.cjs compares their frames.
            bare = args.profile != 'stock' and src.name == 'lv_hal_disp.c'
            run(['clang', *flags, *(['-Dlv_draw_sw_init_ctx=__wrap_lv_draw_sw_init_ctx'] if bare else []), '-MMD', '-c', src, '-o', obj])
            return obj

        with ThreadPoolExecutor(max_workers=6) as pool:
            objects = list(pool.map(compile_one, enumerate(sources)))
        binary = build / 'preview'
        run(['clang', *(['-fsanitize=address,undefined'] if args.sanitize else []),
             *objects, '-o', binary])
        deps = set(sources) | {config, firmware / 'zephyr.dts'}
        for obj in objects:
            text = obj.with_suffix('.d').read_text().replace('\\\n', ' ')
            deps.update(Path(p) for p in text.split(':', 1)[1].split())
        inputs = {}
        for path in sorted(deps):
            path = path.resolve()
            if path.is_relative_to(ws):
                name = 'workspace/' + str(path.relative_to(ws))
            elif path.is_relative_to(ROOT):
                name = 'repo/' + str(path.relative_to(ROOT))
            else:
                continue
            inputs[name] = sha(path)
        manifests[side] = dict(compiler=compiler, binary_sha256=sha(binary),
            zmk_revision=run(['git', '-C', ws, 'rev-parse', 'HEAD']),
            lvgl_revision=run(['git', '-C', lv, 'rev-parse', 'HEAD']), lvgl_version='8.3.7',
            config_sha256=sha(config), firmware_uf2_sha256=attestation['outputs']['zmk.uf2'], layer_labels=labels,
            inputs=inputs, inputs_sha256=hashlib.sha256(json.dumps(inputs, sort_keys=True).encode()).hexdigest(),
            source_count=len(sources), sanitized=args.sanitize)
        print(f'{side}: compiled {len(sources)} original/adapter units → {binary}')
        assert sha(config) == config_hash and verify_attestation(side, args.profile) == attestation
    for path in (ws, zephyr, lv):
        assert not run(['git', '-C', path, 'status', '--porcelain']), f'Dependency changed: {path}'
    target = out / (('sanitized-' if args.sanitize else '') + (args.profile + '-' if args.profile != 'stock' else '') + 'build.json')
    target.write_text(json.dumps(manifests, indent=2) + '\n')


if __name__ == '__main__':
    main()
