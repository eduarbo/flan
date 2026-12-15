#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Replay both native LVGL renderers at 8 fps and measure repeated LCD content."""

import argparse
import ast
import base64
import itertools
import json
import tempfile
import zlib
from pathlib import Path
from statistics import median

import ported
from ported import Workers
from serve import integer

OUT = Path(__file__).resolve().parents[2] / "build/display-preview/movimiento"
# The last three slots are retained by the renderer for previous profiles.
GROUPS = (
    (0, 3, 13, 14, 7, 8),
    (2, 4, 6, 10, 12, 5),
    (1, 11, 15, 16, 19, 32),
    (20, 21, 22, 23, 24, 25),
    (29, 30, 31, 26, 27, 28),
    (9, 17, 18),
)
IDS = sum(GROUPS, ())
assert sorted(IDS) == list(range(33))
# Keep the body from y=28 through 143 without the changing header/key chips.
MASK = int.from_bytes((bytes(2) + bytes([255]) * 14 + bytes([15]) + bytes(3)) * 68, "little")
TAPS = (384, 412, 440, 446, 452, 456, 459, 462, 473, 494, 515)


def inputs(i, design, side, dark):
    # 16 seconds with no keys, 16 at 60 WPM, 16 at 150, then a burst of actions.
    pace = (0, 60, 150, 0)[min(i // 128, 3)]
    n = 5 * min(128, max(0, i - 128)) // 8 + 25 * min(128, max(0, i - 256)) // 16
    # Real positions on a 36-key layout. Alternate hands in short clusters.
    left = n // 12 * 6 + min(6, n % 12)
    right = n - left
    hand = right if side else left
    keys = hand if side else n
    pos = (hand * 7 + 2) % 18
    if design == 12:
        pos = (13, 15, 17, 18, 20, 22, 34, 31, 29, 27, 25, 37, 39, 42, 46, 53, 51, 50, 48)[n % 19]
    heat = [0, 0, 0]
    for j in range(min(9, hand)):
        k = ((hand - j) * 7 + 2) % 18
        heat[k // 8] |= (15 - j) << ((k % 8) * 4)
    peer = [0, 0]
    other = left if side else right
    for j in range(min(9, other)):
        k = ((other - j) * 7 + 2) % 18
        peer[k // 9] |= ((15 - j) // 2) << ((k % 9) * 3)
    return {
        # Both panels know USB is off and BT profile 1 is connected and active.
        # An unknown route discards the right half's WPM in input_packet.h.
        "header": 8 | (((1 << 2) | (2 << 5)) << 8),
        "band": pace << 16 if side else 0,
        "peerHeat0": peer[0],
        "peerHeat1": peer[1],
        "design": design,
        "battery": 76,
        "usb": 0,
        "ble": 1,
        "profile": 0,
        "bonded": 1,
        "connected": 1,
        "layer": 0,
        "link": 1,
        "wpm": pace,
        "dark": dark,
        "active": 1,
        "keys": keys,
        "keymap": 1,
        "paw": int(6 < n % 12 or n % 12 == 0),
        "now": i * 125,
        "shared": 1,
        "syncMs": i * 125,
        "lastKey": pos if n else 255,
        "handLeft": left,
        "handRight": right,
        "heat0": heat[0],
        "heat1": heat[1],
        "heat2": heat[2],
        "toss": sum(t <= i for t in TAPS) % 8,
    }


def pair(workers, a, b, dark, frames):
    try:
        for i in range(frames):
            data = workers.render(
                {
                    "session": "review",
                    "left": inputs(i, a, 0, dark),
                    "right": inputs(i, b, 1, dark if a == b else 1 - dark),
                },
                integer,
            )
            yield b"".join(base64.b64decode(data[key]["frame"]) for key in ("left", "right"))
    finally:
        workers.render({"session": "review", "release": True}, integer)


def stats(raw):
    frames = [
        (int.from_bytes(f[:1360], "little") & MASK)
        | ((int.from_bytes(f[1360:], "little") & MASK) << 10880)
        for f in raw
    ]
    diffs = [(a ^ b).bit_count() for a, b in itertools.pairwise(frames)]
    # Replays starting with a visual change. Exclude holds and retain both starts.
    seen = {}
    best = (0, 0, 0)
    for i, f in enumerate(frames):
        if not i or diffs[i - 1]:
            for k in seen.get(f, ()):
                count = 1
                while i + count < len(frames) and frames[k + count] == frames[i + count]:
                    count += 1
                if count > best[0] and any(diffs[i : i + count - 1]):
                    best = (count, k, i)
        seen.setdefault(f, []).append(i)
    return {
        "distinct": len(seen),
        "held": diffs.count(0),
        "median": median(diffs),
        "peak": max(diffs),
        "at": diffs.index(max(diffs)) + 1,
        "repeat": best,
        "blocks": [len(set(frames[j : j + 128])) for j in range(0, len(frames), 128)],
    }


def capture(folder, selected=IDS):
    folder.mkdir(exist_ok=True, parents=True)
    workers = Workers()
    report = []
    try:
        for a in selected:
            for mode, b, dark, length in (
                # Rebote clears its last brick after 116.8 seconds.
                ("pair", a, 1, 1024 if a == 27 else 544),
                ("mixed", IDS[(IDS.index(a) + 1) % len(IDS)], 0, 544),
            ):
                raw = list(pair(workers, a, b, dark, length))
                target = folder / f"{mode}-{a}.bin"
                target.write_bytes(b"".join(raw))
                st = stats(raw)
                report.append(dict(mode=mode, left=a, right=b, frames=length, **st))
                print(a, mode, st["blocks"], st["held"], st["peak"], st["at"], st["repeat"], flush=True)
    finally:
        workers.close()
    return report


def publish(work, output, versions):
    """Package lossless, synchronized pairs. The HTML opens directly from disk."""
    output.mkdir(parents=True, exist_ok=True)
    template = Path(__file__).with_suffix(".html")
    catalog = next(
        line
        for line in (template.parent / "live/catalog.js").read_text().splitlines()
        if line.startswith("export const catalog=")
    )
    names = ast.literal_eval(catalog.split("=", 1)[1].rstrip(";"))
    for idx in (9, 17, 18):
        names[idx] += " · archivo"
    head, tail = template.read_text().split("<!-- CAPTURES -->")
    records = versions["after"]
    assert len(records) == 66 and {r["right"] for r in records if r["mode"] == "mixed"} == set(IDS)
    index = {"names": names, "tracks": records, "compare": "base" in versions}
    stage = work / "revision.html"
    with stage.open("w") as html:
        html.write(head)
        html.write('<script type="application/json" id="index">' + json.dumps(index) + "</script>\n")
        for version, tracks in versions.items():
            for tr, current in zip(tracks, records, strict=True):
                assert all(tr[k] == current[k] for k in ("left", "right", "mode", "frames"))
                stem = f"{tr['mode']}-{tr['left']}"
                raw = (work / version / (stem + ".bin")).read_bytes()
                assert len(raw) == tr['frames'] * 2720
                encoded = base64.b64encode(zlib.compress(raw, 6)).decode()
                html.write(
                    f'<script type="application/octet-stream" id="{version}-{stem}">{encoded}</script>\n'
                )
        html.write(tail)
    stage.replace(output / stage.name)
    (output / "motion.json").write_text(json.dumps(versions, indent=2) + "\n")
    print(output / stage.name)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument(
        "--previous", type=Path, help="Prior display-preview folder with both native companions workers"
    )
    cli.add_argument("--out", type=Path, default=OUT)
    args = cli.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=args.out, prefix="frames-") as tmp:
        work = Path(tmp)
        versions = {}
        if args.previous:
            original = ported.BUILD
            try:
                ported.BUILD = args.previous.resolve()
                versions["base"] = capture(work / "base")
            finally:
                ported.BUILD = original
        versions["after"] = capture(work / "after")
        publish(work, args.out, versions)


if __name__ == "__main__":
    main()
