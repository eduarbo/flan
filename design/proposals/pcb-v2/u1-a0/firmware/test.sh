#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d "${TMPDIR:-/tmp}/flan-u1.XXXXXXXX")
trap 'rm -f "$tmp/test_power"; rmdir "$tmp"' EXIT
cc -std=c11 -Wall -Wextra -Werror power.c test_power.c -o "$tmp/test_power"
"$tmp/test_power"
for n in 36 42 46 54; do
    for side in left right; do
        for mode in panel bare; do
            sh build.sh "$n" "$side" "$mode" rc
        done
    done
done
for side in left right; do sh build.sh 36 "$side" panel lfxo; done
python3 -B verify.py
