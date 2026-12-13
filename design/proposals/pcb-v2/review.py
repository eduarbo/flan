"""Embed validated V2 parts in one offline review file. No network at runtime."""

import base64
import gzip
import json
import subprocess
import tempfile
from pathlib import Path

from display import POSE
import flex_geometry as g
from pair_energy import accessory_costs

from mechanical import MECH, OUTPUT, ROOT, U1, step


def build():
    here = Path(__file__).parent
    cad = OUTPUT / "cad"
    checks = json.loads((cad / "checks.json").read_text())
    scripts = ROOT / "viewer"
    bundle = subprocess.check_output(
        [
            str(scripts / "node_modules/.bin/esbuild"),
            "--bundle",
            "--minify",
            "--legal-comments=inline",
            "--loader=js",
        ],
        input=(here / "inspect.js").read_bytes(),
        cwd=scripts,
    )
    meshes = {}
    instances = []

    def add(path, group, color, at=(0, 0, 0), angle=0):
        if path.name not in meshes:
            meshes[path.name] = base64.b64encode(
                gzip.compress(path.read_bytes(), compresslevel=5, mtime=0)
            ).decode()
        instances.append((side, path.name, group, color, at, angle))

    catalog = json.loads((ROOT / "keycaps/catalog.json").read_text())
    variants = {v["id"]: v for v in catalog["variants"]}
    keys = json.loads((ROOT / "design/layout.json").read_text())["halves"]
    switches = json.loads((ROOT / "components/switches.json").read_text())
    with tempfile.TemporaryDirectory(dir=OUTPUT) as tmp:
        for side in ("left", "right"):
            short = side[0].upper()
            for name, group, color in [
                ("chassis", "fixed", "body"),
                ("trim", "trim", "theme"),
                ("pin", "key", "brass"),
                ("outer-pin", "outerkey", "brass"),
                ("blind", "fill", "dark"),
                ("outer-blind", "outer", "dark"),
                ("touch-carrier", "pad", "theme"),
                ("touch", "pad", "dark"),
                ("trackball", "ball", "dark"),
            ]:
                model = (
                    OUTPUT / "retained"
                    if group in ("trim", "key", "outerkey", "fill", "outer")
                    else cad
                )
                if name == "chassis":
                    model = OUTPUT / "clips"
                add(model / f"{side}-{name}.stl", group, color)
            for piece, color in [
                ("keeper", "plate"),
                ("color", "shell"),
                ("opened", "shell"),
            ]:
                add(OUTPUT / "theme" / f"{side}-{piece}.stl", piece, color)
            add(OUTPUT / f"clips/{side}-frame.stl", "frame", "theme")
            add(OUTPUT / f"display/{side}-extension-lcd.stl", "ball", "theme")
            add(OUTPUT / f"port/{side}-insert.stl", "insert", "plate")
            for piece, group, color in [
                ("sensor", "pinnacle", "dark"),
                ("cup", "cup", "theme"),
                ("bezel", "cup", "accent"),
                ("socket", "pinnacle", "ivory"),
                ("ribbon", "flex", "flex"),
                ("guide", "flexguide", "plate"),
                ("anchor", "flex", "plate"),
                ("base-bond", "flex", "ivory"),
                ("face-bond", "flex", "ivory"),
                ("u1", "controller", "pcb"),
                ("u1-parts", "controller", "dark"),
                ("support", "flex", "glass"),
                ("pull1", "flex", "dark"),
                ("pull2", "flex", "dark"),
            ]:
                add(OUTPUT / "flex" / f"{side}-{piece}.stl", group, color)
            for piece, color in [("cup", "plate"), ("sensor", "dark")]:
                add(
                    OUTPUT / "indexing" / f"{side}-{piece}-index.stl",
                    "index_" + piece,
                    color,
                )
            angle, at = POSE[side]
            for part in ("display", "display-socket"):
                add(
                    MECH / f"{side}-{part}.stl",
                    "ball",
                    "glass" if part == "display" else "dark",
                    at,
                    angle,
                )
            for name, group, color in [
                ("case-rim-plate", "fixed", "plate"),
                ("pcb", "fixed", "pcb"),
            ]:
                add(MECH / f"{side}-{name}.stl", group, color)
            name = f"pack-{short}-tray"
            path = Path(tmp) / (name + ".stl")
            step(U1 / (name + ".step")).exportStl(str(path), 0.04, 0.18)
            add(path, "fixed", "body")
            # Rim seats nice!view 0.20 mm higher. Only the outside of the display is shown.
            add(MECH / f"{side}-display.stl", "screen", "glass", (0, 0, 0.2))
            for key in keys[side]:
                choice = catalog["default_configuration"]["keycaps"][side][key["ref"]]
                v = variants[choice["variant"]]
                add(
                    ROOT / v["path"],
                    "fixed",
                    "accent" if key["row"] == 3 else "ivory",
                    (key["x"], -key["y"], v["seating_z_mm"]),
                    key["angle"] + choice["rotation_deg"],
                )
                for name in ("choc-body", "choc-stem"):
                    for entry in switches[name]:
                        add(
                            ROOT / entry["path"],
                            "fixed",
                            "dark",
                            (key["x"], -key["y"], 5.4),
                            key["angle"],
                        )
    html = (here / "inspect.html").read_text()
    raw = json.dumps(
        {
            "meshes": meshes,
            "parts": instances,
            "checks": checks,
            "swap": json.loads((OUTPUT / "theme/fit.json").read_text()),
            "indexing": json.loads((OUTPUT / "indexing/fit.json").read_text()),
            "sensor_x": {side: g.locations(side)[1] for side in ("left", "right")},
            "costs": accessory_costs(),
            "flex": json.loads((OUTPUT / "flex/fit.json").read_text()),
            "sensor_y": g.CY,
            "boardTop": g.BOARD_TOP,
            "landing": g.LAND,
            "signals": [v for _, v in g.SIGNALS.values()],
            "j3": {hand: g.locations(hand)[0] + 2.5 for hand in ("left", "right")},
            "contacts": {
                hand: [
                    [g.locations(hand)[1] + dx, -g.Y5 - g.T / 2, g.TIP - 1.72, w, h]
                    for _, dx, w, h, _ in g.fingers()
                ]
                for hand in ("left", "right")
            },
            "frames": json.loads((OUTPUT / "landscape.json").read_text()),
        },
        separators=(",", ":"),
    )
    html = html.replace("/*DATA*/", raw).replace(
        "/*APP*/", bundle.decode().replace("</script", "<\\/script")
    )
    out = OUTPUT / "Flan36-V2.html"
    out.write_text(html)
    print(out, len(meshes), "meshes", len(instances), "instances")


if __name__ == "__main__":
    build()
