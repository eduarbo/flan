#!/usr/bin/env python3
"""Compile the attested native preview sources to bounded browser modules."""
# SPDX-License-Identifier: GPL-3.0-or-later
import argparse
from concurrent.futures import ThreadPoolExecutor
import gzip
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

from build import run, sha, config_value, layer_labels

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'tools'))
from firmware_inputs import verify_attestation, build_directory

MEMORY = 262144
SDK_COMMIT = 'b2436aafa7351ee1b581f15841f1b45ed716a279'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--workspace', type=Path, default=os.environ.get('FLAN36_ZMK_WORKSPACE'))
    parser.add_argument('--emcc', type=Path, default=ROOT / 'build/display-preview/toolchain/emsdk/upstream/emscripten/emcc')
    args = parser.parse_args()
    if not args.workspace:
        parser.error('Set --workspace or FLAN36_ZMK_WORKSPACE')
    ws = args.workspace.resolve(); lv = ws / 'modules/lib/gui/lvgl'; zephyr = ws / 'zephyr'
    emcc = args.emcc.resolve(); version = run([emcc, '--version'])
    assert '4.0.21' in version.splitlines()[0], 'Qualify a new compiler explicitly'
    sdk = emcc.parents[2]
    assert run(['git', '-C', sdk, 'rev-parse', 'HEAD']) == SDK_COMMIT
    assert not run(['git', '-C', sdk, 'status', '--porcelain'])
    toolchain = json.loads((HERE / 'wasm-toolchain.json').read_text())
    for name, digest in toolchain['installed_files'].items():
        assert sha(sdk / name) == digest, 'Compiler integrity changed: ' + name
    pins = json.loads((ROOT / 'firmware/dependencies.json').read_text())
    revisions = {ws: 'edf5c0814fd3ea202e43aad2d68fd32e882a518c', zephyr: 'dacab4875df72109b96cc8977547a0dc04875bcd',
                 lv: next(p['revision'] for p in pins if p['name'] == 'lvgl')}
    for path, revision in revisions.items():
        assert run(['git', '-C', path, 'rev-parse', 'HEAD']) == revision
        assert not run(['git', '-C', path, 'status', '--porcelain'])
    out = ROOT / 'build/display-preview/wasm'; out.mkdir(parents=True, exist_ok=True)
    manifest = {'schema': 'flan-browser-1', 'compiler': version.splitlines()[0], 'emsdk_commit': SDK_COMMIT,
                'compiler_sha256': sha(emcc), 'clang_sha256': sha(sdk / 'upstream/bin/clang'),
                'lvgl_version': '8.3.7', 'linear_memory_bytes_per_instance': MEMORY, 'modules': {}}
    for profile in ('companions', 'stock'):
        for side in ('left', 'right'):
            name = f'{profile}-{side}'; objdir = out / 'objects' / name; objdir.mkdir(parents=True, exist_ok=True)
            attested = verify_attestation(side, profile)
            firmware = build_directory(side, profile) / 'zephyr'; config = firmware / 'include/generated/autoconf.h'
            kconfig = dict(re.findall(r'^(CONFIG_\w+)=(.*)$', (firmware / '.config').read_text(), re.M))
            defines = dict(re.findall(r'^#define (CONFIG_\w+) (.*)$', config.read_text(), re.M))
            assert {k: config_value(v) for k, v in defines.items()} == {k: config_value(v) for k, v in kconfig.items()}
            assert defines['CONFIG_LV_COLOR_DEPTH'] == '1' and defines['CONFIG_LV_Z_VDB_SIZE'] == '100'
            config_hash = sha(config)
            (objdir / 'layer_names.h').write_text('static const char *const layer_names[] = {' +
                ','.join('NULL' if x is None else json.dumps(x) for x in layer_labels(firmware / 'zephyr.dts')) + '};\n')
            sources = sorted((lv / 'src').rglob('*.c')) + [zephyr / 'modules/lvgl/lvgl_display_mono.c']
            if profile == 'companions':
                sources += [HERE / 'ported_host.c'] + [ROOT / 'firmware/display' / n for n in ('render.c', 'drawing.c', 'header.c', 'scenes.c', 'assets.c', 'duo.c', 'life.c', 'city.c', 'aquarium.c', 'solid.c', 'panoramas.c', 'otter_native.c', 'game_sync.c', 'game_runtime.c', 'view.c')]
                exports = ['flan_ported_init', 'flan_ported_input', 'flan_ported_render', 'flan_ported_metrics', 'flan_ported_boot', 'flan_ported_pet', 'flan_ported_link_peek', 'flan_ported_link_commit', 'flan_ported_link_receive', 'flan_ported_game_pair', 'flan_ported_game_input', 'flan_ported_game_pause', 'flan_ported_game_status']
            else:
                widget = ws / 'app/boards/shields/nice_view'
                sources += [HERE / 'preview.c', widget / 'custom_status_screen.c', widget / 'widgets/bolt.c', widget / 'widgets/util.c']
                sources += [widget / 'widgets/status.c'] if side == 'left' else [widget / 'widgets/peripheral_status.c', widget / 'widgets/art.c']
                exports = ['flan_preview_init', 'flan_preview_state', 'flan_preview_wpm', 'flan_preview_render']
            # Source paths in assert messages are relative, so a published module names no folder of this computer
            # and builds the same bytes from any checkout.
            flags = ['-std=gnu11', '-Oz', '-flto', '-funsigned-char', '-include', config, '-DLV_CONF_INCLUDE_SIMPLE',
                     f'-ffile-prefix-map={ROOT}=.', f'-ffile-prefix-map={ws}=zmk', f'-ffile-prefix-map={sdk}=emsdk',
                     '-I' + str(objdir), '-I' + str(HERE / 'stubs'), '-I' + str(lv),
                     '-I' + str(zephyr / 'modules/lvgl/include'), '-I' + str(ROOT / 'firmware/display')]
            def compile_one(pair):
                i, src = pair; obj = objdir / f'{i:03d}-{src.stem}.o'
                run([emcc, *flags, '-MMD', '-c', src, '-o', obj]); return obj
            with ThreadPoolExecutor(max_workers=6) as pool:
                objects = list(pool.map(compile_one, enumerate(sources)))
            module = out / (name + '.mjs')
            run([emcc, '-Oz', '-flto', *objects, '--no-entry', '-o', module,
                 '-sMODULARIZE=1', '-sEXPORT_ES6=1', '-sENVIRONMENT=worker', '-sFILESYSTEM=0',
                 '-sMALLOC=emmalloc', '-sALLOW_MEMORY_GROWTH=0', f'-sINITIAL_MEMORY={MEMORY}',
                 '-sSTACK_SIZE=32768', '-sASSERTIONS=1', '-sEXPORTED_RUNTIME_METHODS=["HEAPU8","HEAPU32"]',
                 '-sEXPORTED_FUNCTIONS=' + json.dumps(['_' + n for n in exports])])
            deps = set(sources) | {config, firmware / '.config', firmware / 'zephyr.dts', Path(__file__), HERE / 'wasm-toolchain.json'}
            for obj in objects:
                deps.update(Path(p) for p in obj.with_suffix('.d').read_text().replace('\\\n', ' ').split(':', 1)[1].split())
            inputs = {}
            for p in sorted(deps):
                p = p.resolve()
                if p.is_relative_to(ws): key = 'workspace/' + str(p.relative_to(ws))
                elif p.is_relative_to(ROOT): key = 'repo/' + str(p.relative_to(ROOT))
                else: continue
                inputs[key] = sha(p)
            assert sha(config) == config_hash and verify_attestation(side, profile) == attested
            files = [module, module.with_suffix('.wasm')]
            for f in files:
                data = f.read_bytes()
                if any(local.encode() in data for local in {str(ROOT), str(ws), str(sdk), str(Path.home())}):
                    raise SystemExit(f'{f.name} names a local folder')
            manifest['modules'][name] = {'inputs': inputs, 'config_sha256': config_hash,
                'firmware_uf2_sha256': attested['outputs']['zmk.uf2'],
                'files': {p.name: {'sha256': sha(p), 'bytes': p.stat().st_size, 'gzip_bytes': len(gzip.compress(p.read_bytes(), mtime=0))} for p in files}}
            print(name, sum(p.stat().st_size for p in files), 'bytes', flush=True)
    for p in revisions: assert not run(['git', '-C', p, 'status', '--porcelain'])
    (out / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')


if __name__ == '__main__':
    main()
