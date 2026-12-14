#!/usr/bin/env python3
"""Compile the same Eduardo userspace as the firmware, in fixed 64 KiB memory."""
# SPDX-License-Identifier: GPL-3.0-or-later
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'firmware/keymaps/eduarbo'
SDK = ROOT / 'build/display-preview/toolchain/emsdk'


def main():
    assert subprocess.check_output(['git', '-C', str(SDK), 'rev-parse', 'HEAD'], text=True).strip() == 'b2436aafa7351ee1b581f15841f1b45ed716a279'
    out = ROOT / 'build/display-preview/wasm';out.mkdir(parents=True, exist_ok=True)
    exports = ['init','cancel','select_layer','lock_layer','event','advance','binding','layer','modifiers','base','oneshot','caps_word','layers','action','action_mods','generation','next_ms']
    # relative source paths: a module names no folder of this computer and builds the same from any checkout
    subprocess.run([str(SDK / 'upstream/emscripten/emcc'), '-std=gnu11', '-Oz', '-flto', '-I'+str(SOURCE),
        f'-ffile-prefix-map={ROOT}=.', f'-ffile-prefix-map={SDK}=emsdk',
        str(SOURCE / 'core.c'), str(SOURCE / 'wasm.c'), '--no-entry', '-o', str(out / 'keymap-eduarbo.mjs'),
        '-sMODULARIZE=1', '-sEXPORT_ES6=1', '-sENVIRONMENT=web,node', '-sFILESYSTEM=0',
        '-sALLOW_MEMORY_GROWTH=0', '-sINITIAL_MEMORY=65536', '-sSTACK_SIZE=8192', '-sASSERTIONS=1', '-sMALLOC=none',
        '-sEXPORTED_RUNTIME_METHODS=["HEAPU8"]', '-sEXPORTED_FUNCTIONS='+json.dumps(['_ek_'+n for n in exports])],check=True)
    files = [out/'keymap-eduarbo.mjs', out/'keymap-eduarbo.wasm']
    for f in files:
        if any(local.encode() in f.read_bytes() for local in {str(ROOT), str(SDK), str(Path.home())}):
            raise SystemExit(f'{f.name} names a local folder')
    receipt = {'memory_bytes':65536,'files':{p.name: {'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in files},
               'sources':{str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(SOURCE.rglob('*')) if p.is_file()}}
    (out/'keymap-manifest.json').write_text(json.dumps(receipt,indent=2)+'\n')
    print('Eduardo keymap Wasm:',sum(p.stat().st_size for p in files),'bytes; fixed 64 KiB memory')


if __name__ == '__main__':main()
