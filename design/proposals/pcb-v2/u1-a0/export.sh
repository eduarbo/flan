#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
cd "$(dirname "$0")"
out=../../../../build/flan-u1-a0
mkdir -p "$out"
out=$(cd "$out" && pwd)
cli=${KICAD_CLI:-/Applications/KiCad/KiCad.app/Contents/MacOS/kicad-cli}
pcb=Flan-U1-A0.kicad_pcb
sch=Flan-U1-A0.kicad_sch
"$cli" sch erc --exit-code-violations -o "$out/erc.txt" "$sch"
"$cli" pcb drc --refill-zones --schematic-parity --format json -o "$out/drc.json" "$pcb"
python3 - "$out/drc.json" <<'PY'
import json, sys
with open(sys.argv[1]) as f:
    report = json.load(f)
if report["violations"] or report["schematic_parity"] or report["unconnected_items"]:
    sys.exit("Revisar geometría, conexiones y paridad en " + sys.argv[1])
print("Sin trazar:", len(report["unconnected_items"]), "· A0 NO FABRICAR")
PY
"$cli" sch export pdf -o "$out/esquema.pdf" "$sch"
python3 ../../../../tools/freecad/run_macos.py envelopes.py
"$cli" pcb export step --force --user-origin 100x80mm -o "$out/u1.step" "$pcb"
for side in top bottom; do
    "$cli" pcb render --side "$side" --width 500 --height 820 --quality high --zoom 0.87 -o "$out/$side.png" "$pcb"
done
