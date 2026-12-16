#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Replay both native LVGL renderers at 8 fps and measure repeated LCD content."""

import argparse
import ast
import base64
import hashlib
import itertools
import json
import tempfile
import zlib
from collections import Counter
from datetime import datetime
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
# Keep the body from y=28 through 143 without the changing header/key chips.
MASK = int.from_bytes((bytes(2) + bytes([255]) * 14 + bytes([15]) + bytes(3)) * 68, "little")
TAPS = (384, 412, 440, 446, 452, 456, 459, 462, 473, 494, 515)


# One expected response per stable firmware slot. Check names against the
# exported catalog too: the two entries called Nutria have different IDs.
ACTIONS = (
    ("BONGO", "Bongo Cat", "Cruzan notas y pelotas en fila."),
    ("FIELD", "Ramiel", "Cruza una formación, un satélite o un cohete."),
    ("LUNA", "Luna", "Persigue un objeto y ejecuta una de las 13 rutinas compartidas."),
    ("MAGI", "MAGI", "Se encienden barras rítmicas en el borde inferior."),
    ("BUNNY", "Conejito", "Interactúa con un objeto mediante una de las 13 rutinas compartidas."),
    ("LIFE", "Vida", "Pasan planeadores por encima de la colonia."),
    ("FROG", "Ninja Frog", "Reacciona a un objeto con una de las 13 rutinas compartidas."),
    ("SONAR", "Sonar", "Salen tres pulsos que se deshacen en arcos."),
    ("TOPO", "Topografía", "Se expanden ondas sobre las curvas de nivel."),
    ("OTTER", "Nutria", "Cruza un pez, un corazón, una estrella o una medusa bajo la nutria."),
    ("AQUARIUM", "Acuario", "Visita de una medusa o un cardumen dentro del tanque."),
    ("PLASMA", "Plasma", "Cinco círculos orbitan sobre el campo."),
    ("EYES", "Ojos", "La mirada gira a dos velocidades posibles. La derecha también puede parpadear."),
    ("SEESAW", "Balanza", "Un objeto describe un arco sobre los platos."),
    ("HEAT", "Mapa de calor", "Una ola de barras recorre el mapa."),
    ("CITY", "Ciudad", "Una formación, un satélite o un cohete sobrevuela la ciudad."),
    ("SOLID", "3D", "Cambia entre Flan, teseracto, toroide y Möbius."),
    ("OTTER_PORTRAIT", "Nutria · Retrato", "Pasa un visitante con una estela de burbujas."),
    ("OTTER_FAMILY", "Nutria · Madre y cría", "Pasa un visitante con una estela de burbujas."),
    ("ORBIT", "Órbita", "Pasa una formación, un satélite o un cohete."),
    ("FOREST", "Bosque", "Cruzan mariposas y luciérnagas entre los árboles."),
    ("EXPRESS", "Expreso", "Sobrevuela un globo con café, una bandada o un avión."),
    ("ABYSS", "Abismo", "Asciende un kraken o cruza un cardumen."),
    ("NUTRIA", "Nutria", "Cruza un pez, un corazón, una estrella o una medusa con su estela."),
    ("CANALS", "Canales", "Cruzan rayas o peces bajo los barcos del canal."),
    ("PARADISE", "Paraíso", "Peces o rayas nadan cerca de la orilla."),
    ("SNAKE", "Snake", "Una serpiente come en la franja inferior."),
    ("ARKANOID", "Rebote", "Una pelota rebota entre ladrillos en la franja inferior."),
    ("PONG", "Pong", "Una pala sigue la pelota en la franja inferior."),
    ("ALLEY", "Callejón", "Cruza un globo, una bandada o un avión sobre la calle."),
    ("RIDE", "Viaje en bici", "Sobrevuela la ruta un globo, una bandada o un avión."),
    ("ALLEY_MX", "Callejón mexicano", "Llega una visita al barrio, como la piñata con dulces."),
    ("FRACTALS", "Fractales", "Cambia el recorrido de zoom entre cuatro rutas de Julia."),
)


def catalog_names():
    here = Path(__file__).resolve().parent
    header = (here.parents[1] / "firmware/display/render.h").read_text()
    body = header.split("enum flan_design {", 1)[1].split("}", 1)[0]
    symbols = [part.strip() for part in body.split(",")]
    catalog = next(line for line in (here / "live/catalog.js").read_text().splitlines()
                   if line.startswith("export const catalog="))
    names = ast.literal_eval(catalog.split("=", 1)[1].rstrip(";"))
    if (symbols != ["FLAN_" + key for key, _, _ in ACTIONS] + ["FLAN_DESIGN_COUNT"]
            or names != [name for _, name, _ in ACTIONS]
            or any(not effect.strip() for _, _, effect in ACTIONS)
            or sorted(IDS) != list(range(len(names)))):
        raise ValueError("El catálogo, las acciones y los ID del firmware no coinciden")
    for idx in (9, 17, 18):
        names[idx] += " · archivo"
    return names


def neighbor(design):
    return IDS[(IDS.index(design) + 1) % len(IDS)]


def timeline_length(mode, design):
    # The last brick in paired Rebote falls at 116.8 s.
    return 1024 if mode == "pair" and design == 27 else 544


def validate_tracks(records, *, actions=False):
    expected = [(mode, a, b) for a in IDS for mode, b in (("pair", a), ("mixed", neighbor(a)))]
    actual = [(r["mode"], r["left"], r["right"]) for r in records]
    missing, extra = Counter(expected) - Counter(actual), Counter(actual) - Counter(expected)
    if missing or extra:
        raise ValueError(f"Grabaciones incompletas o duplicadas: faltan {missing}, sobran {extra}")
    if actual != expected:
        raise ValueError("Las grabaciones están fuera de orden")
    for record in records:
        mode, design = record["mode"], record["left"]
        length = LENGTH if actions else timeline_length(mode, design)
        if record["frames"] != length:
            raise ValueError(f"{mode}/{design} necesita {length} cuadros, recibió {record['frames']}")


def inputs(i, design, side, dark, taps=TAPS):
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
        "toss": sum(t <= i for t in taps) % 8,
    }


def pair(workers, a, b, dark, frames, taps=TAPS):
    try:
        for i in range(frames):
            data = workers.render(
                {
                    "session": "review",
                    "left": inputs(i, a, 0, dark, taps),
                    "right": inputs(i, b, 1, dark if a == b else 1 - dark, taps),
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
            for mode, b, dark in (("pair", a, 1), ("mixed", neighbor(a), 0)):
                length = timeline_length(mode, a)
                raw = list(pair(workers, a, b, dark, length))
                target = folder / f"{mode}-{a}.bin"
                target.write_bytes(b"".join(raw))
                st = stats(raw)
                report.append(dict(mode=mode, left=a, right=b, frames=length, **st))
                print(a, mode, st["blocks"], st["held"], st["peak"], st["at"], st["repeat"], flush=True)
    finally:
        workers.close()
    return report


# Three independent replays. Compare 1 vs 0 and 2 vs 1 at identical times.
# Preserve 3.25 s after the last press so actions crossing the seam can finish.
PRESSES = (8, 14)
LENGTH = PRESSES[-1] + 27
SIDES = ("left", "right")


def native_hashes():
    manifest = json.loads((ported.BUILD / "companions-build.json").read_text())
    result = {}
    for side in SIDES:
        binary = ported.BUILD / f"companions-{side}/preview"
        result[side] = hashlib.sha256(binary.read_bytes()).hexdigest()
        if result[side] != manifest[side]["binary_sha256"]:
            raise ValueError(f"Binario sin verificar: {side}")
        for path, digest in manifest[side]["inputs"].items():
            if path.startswith("repo/"):
                source = Path(__file__).resolve().parents[2] / path[5:]
                if hashlib.sha256(source.read_bytes()).hexdigest() != digest:
                    raise ValueError(f"Recompila el motor de {side}: {path}")
    return result


def changes(control, action, press, side, design):
    """Reject false positives in the status row and changes on the playing field."""
    top = 145 if design in (26, 27, 28) else 28
    mask = int.from_bytes(((1 << (160 - top)) - 1).to_bytes(20, "little") * 68, "little")
    panel = slice(side * 1360, (side + 1) * 1360)
    counts = []
    for i, (a, b) in enumerate(zip(control, action, strict=True)):
        if len(a) != 2720 or len(b) != 2720:
            raise ValueError(f"Cuadro incompleto: {i}")
        diff = int.from_bytes(a[panel], "little") ^ int.from_bytes(b[panel], "little")
        if i < press and diff:
            raise ValueError(f"La escena ya difería antes de pulsar en el cuadro {i}")
        if diff & ~mask:
            raise ValueError(f"Cambió la zona protegida en el cuadro {i}")
        counts.append(diff.bit_count())
    if len(counts) != LENGTH or not any(counts):
        raise ValueError("Secuencia incompleta o sin respuesta visible")
    return {"changed": sum(bool(x) for x in counts), "peak": max(counts),
            "peak_frame": counts.index(max(counts))}


def validate_actions(tracks):
    # Count each hand independently. A reacting neighbor cannot cover a silent half.
    expected = Counter(itertools.product(IDS, ("pair", "mixed"), SIDES, (0, 1), (1, 2)))
    actual = Counter()
    for tr in tracks:
        for side in SIDES:
            design, dark = tr[side], tr["dark"]
            if side == "right" and tr["mode"] == "mixed":
                dark = 1 - dark
            for n, result in enumerate(tr["effects"][side], 1):
                if result["changed"] > 0 and result["peak"] > 0:
                    actual[design, tr["mode"], side, dark, n] += 1
    if actual != expected:
        raise ValueError(f"Cobertura de Palo: faltan {expected-actual}, sobran {actual-expected}")
    for dark in (0, 1):
        validate_tracks([t for t in tracks if t["dark"] == dark], actions=True)
    return expected.total()


def action_track(workers, html, names, mode, a, b, dark):
    runs = [list(pair(workers, a, b, dark, LENGTH, PRESSES[:n])) for n in range(3)]
    effects = {}
    for k, (side, design) in enumerate(zip(SIDES, (a, b))):
        effects[side] = []
        for j, press in enumerate(PRESSES):
            try:
                result = changes(runs[j], runs[j + 1], press, k, design)
            except ValueError as exc:
                raise ValueError(f"{names[design]} ({a}/{b}, {mode}, {side}, "
                                 f"dark-left={dark}, pulsación {j + 1}): {exc}") from exc
            effects[side].append(result)
    for n, raw in enumerate(runs):
        embed(html, f"{n}-{mode}-{a}-{dark}", b"".join(raw))
    return {"mode": mode, "left": a, "right": b, "dark": dark, "frames": LENGTH, "effects": effects}


def check_actions(output=OUT):
    # Preserve the last complete film on failure. Its timestamp identifies
    # the run. The current machine-readable status must never inherit a pass.
    output.mkdir(parents=True, exist_ok=True)
    started = datetime.now().astimezone().isoformat(timespec="seconds")
    with tempfile.TemporaryDirectory(dir=output, prefix="palo-") as tmp:
        def record(status, **data):
            path = Path(tmp) / "palo.json"
            path.write_text(json.dumps(dict(status=status, started=started, **data), indent=2) + "\n")
            path.replace(output / path.name)

        stage = Path(tmp) / "palo.html"
        record("running")
        workers = Workers()
        try:
            names, binaries = catalog_names(), native_hashes()
            head, tail = Path(__file__).with_suffix(".html").read_text().split("<!-- CAPTURES -->")
            with stage.open("w") as html:
                html.write(head)
                tracks = [action_track(workers, html, names, mode, a, b, dark)
                          for a in IDS for mode, b in (("pair", a), ("mixed", neighbor(a)))
                          for dark in (0, 1)]
                checks = validate_actions(tracks)
                if native_hashes() != binaries or catalog_names() != names:
                    raise ValueError("El catálogo o el motor cambió durante la revisión")
                index = {"names": names, "tracks": tracks, "actions": [r[2] for r in ACTIONS],
                         "presses": PRESSES, "checks": checks, "binaries": binaries, "compare": True}
                embed_index(html, dict(index, started=started))
                html.write(tail)
            stage.replace(output / stage.name)
            record("passed", **index)
        except Exception as error:
            record("failed", error=str(error))
            raise
        finally:
            workers.close()
    return {"designs": len(names), "checks": checks, "binaries": binaries, "started": started}


def embed(html, key, raw):
    encoded = base64.b64encode(zlib.compress(raw, 6)).decode()
    html.write(f'<script type="application/octet-stream" id="{key}">{encoded}</script>\n')


def embed_index(html, index):
    html.write('<script type="application/json" id="index">' + json.dumps(index) + "</script>\n")


def publish(work, output, versions):
    """Package lossless, synchronized pairs. The HTML opens directly from disk."""
    output.mkdir(parents=True, exist_ok=True)
    template = Path(__file__).with_suffix(".html")
    names = catalog_names()
    head, tail = template.read_text().split("<!-- CAPTURES -->")
    records = versions["after"]
    for tracks in versions.values():
        validate_tracks(tracks)
    index = {"names": names, "tracks": records, "compare": "base" in versions}
    stage = work / "revision.html"
    with stage.open("w") as html:
        html.write(head)
        embed_index(html, index)
        for version, tracks in versions.items():
            for tr, current in zip(tracks, records, strict=True):
                assert all(tr[k] == current[k] for k in ("left", "right", "mode", "frames"))
                stem = f"{tr['mode']}-{tr['left']}"
                raw = (work / version / (stem + ".bin")).read_bytes()
                assert len(raw) == tr['frames'] * 2720
                embed(html, f"{version}-{stem}", raw)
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
    cli.add_argument("--actions-only", action="store_true", help="Check Palo and preserve the long review")
    args = cli.parse_args()
    if args.actions_only and args.previous:
        cli.error("--previous requires the long review")
    result = check_actions(args.out)
    print(f"Palo: {result['designs']} diseños, {result['checks']} comprobaciones · {args.out / 'palo.html'}")
    if args.actions_only:
        return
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
