"""Assemble the local V2 review kit. Keep intermediate solids out of the kit.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import hashlib
import re
import tempfile
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / "build/flan-v2"


def manual(entries):
    def link(match):
        label, ref = match.groups()
        if ref.startswith("https://"):
            return match[0]
        path = (HERE / ref.split("#")[0]).resolve()
        assert path.is_file()
        key = (
            "fuentes/" + path.relative_to(HERE).as_posix()
            if path.is_relative_to(HERE)
            else path.relative_to(ROOT).as_posix()
        )
        if key in entries:
            return f"[{label}]({key})"
        return f"{label} (`{path.relative_to(ROOT)}` en el repositorio)"

    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", link, (HERE / "README.md").read_text())


def build():
    entries = {"Flan36-V2.html": OUT / "Flan36-V2.html"}
    for name in (
        "LICENSE",
        "ATTRIBUTION.md",
        "LICENSES/Three-MIT.txt",
        "LICENSES/CC-BY-SA-4.0.txt",
        "LICENSES/Keyswitches.md",
        "LICENSES/Keebio-MIT.txt",
        "LICENSES/KiCad-Libraries.md",
        "LICENSES/TPCWare-KiCad.txt",
    ):
        entries[name] = ROOT / name
    for path in sorted((OUT / "pcb").rglob("*")):
        assert not path.is_symlink()
        if path.is_file() and path.suffix in (
            ".kicad_pro",
            ".kicad_sch",
            ".kicad_pcb",
            ".kicad_mod",
            ".kicad_sym",
            ".step",
            ".txt",
            ".json",
            "",
        ):
            entries[path.relative_to(OUT).as_posix()] = path
    for name in (
        "desmontaje",
        "estado",
        "extension",
        "movil",
        "pantalla",
        "touchpad",
        "flex",
        "flex-movil",
        "anclaje",
        "contactos",
        "anclaje-movil",
        "centrado",
        "centrado-movil",
        "pestana-movil",
        "pestana",
        "cambio",
        "cambio-lateral",
    ):
        entries["vistas/" + name + ".png"] = OUT / (name + ".png")
    entries["pruebas/landscape.json"] = OUT / "landscape.json"
    for directory, name in [
        ("retained", "retention"),
        ("cad", "checks"),
        ("pinnacle", "limits"),
        ("flex", "fit"),
        ("theme", "fit"),
        ("indexing", "fit"),
        ("display", "fit"),
        ("port", "limits"),
        ("clips", "clips"),
        ("usb-trial", "window"),
    ]:
        entries[f"pruebas/{directory}.json"] = OUT / directory / (name + ".json")

    def add_pair(directory, base, category):
        for ext in (".step", ".stl"):
            key = f"{category}/{base}{ext}"
            assert key not in entries
            entries[key] = OUT / directory / (base + ext)

    for side in ("left", "right"):
        for identifier in ("pin", "outer-pin", "blind", "outer-blind", "trim"):
            add_pair("retained", side + "-" + identifier, "carcasa")
        for directory, part, tag in [
            ("clips", "chassis", "carcasa"),
            ("clips", "frame", "carcasa"),
            ("display", "extension-lcd", "modulos"),
            ("port", "insert", "modulos"),
            ("cad", "touch-carrier", "modulos"),
            ("cad", "touch", "referencias"),
            ("cad", "trackball", "referencias"),
        ]:
            add_pair(directory, side + "-" + part, tag)
        for part in (
            "cup",
            "bezel",
            "guide",
            "anchor",
            "base-bond",
            "face-bond",
            "support",
            "ribbon",
            "pull1",
            "pull2",
            "sensor",
            "socket",
        ):
            kind = (
                "modulos"
                if part in ("cup", "guide", "bezel", "anchor")
                else "referencias"
            )
            add_pair("flex", side + "-" + part, kind + "/Pinnacle")
        entries[f"referencias/Pinnacle/{side}-U1.step"] = (
            OUT / "flex" / f"{side}-U1.step"
        )
        for part in ("cup-index", "sensor-index"):
            add_pair("indexing", side + "-" + part, "probetas/Pinnacle")
        for piece in ("color", "keeper"):
            add_pair("theme", side + "-" + piece, "carcasa/dividida")
        for suffix in (".json", ".kicad_pcb", ".kicad_pro"):
            key = f"routing/FPC-{side}{suffix}"
            entries[key] = OUT / key
        letter = side[0].upper()
        name = f"pack-{letter}-tray.step"
        entries["referencias/" + name] = ROOT / "build/flan-u1-a0" / name
        entries[f"referencias/{side}-case-rim-plate.step"] = (
            ROOT / f"mechanical/revI/{side}-case-rim-plate.step"
        )
    for part in ("base", "key", "sleeve"):
        add_pair("retained", "lock-" + part, "probetas")
    for edge in ("front", "rear"):
        for part in ("tab", "ledge"):
            add_pair("theme", f"test-{edge}-{part}", "probetas")
    for name in ("header-template", "socket-template"):
        add_pair("gauges", name, "probetas")
    for name in [
        "board.py",
        "buses.py",
        "display.py",
        "flex.py",
        "flex_geometry.py",
        "flex_pcb.py",
        "gauges.py",
        "inspect.html",
        "inspect.js",
        "indexing.py",
        "landscape.h",
        "landscape_zmk.c",
        "test_compact.py",
        "test_landscape.c",
        "test_landscape.py",
        "mate.py",
        "mechanical.py",
        "package_study.py",
        "pair_energy.py",
        "pinnacle.py",
        "plate.py",
        "port.py",
        "retention.py",
        "review.py",
        "test_pair_energy.py",
        "test_review.cjs",
        "theme.py",
        "usb_clips.py",
        "usb_trial.py",
        "usb_window.py",
    ]:
        entries["fuentes/" + name] = HERE / name
    for filename in (
        "pinnacle.h",
        "pinnacle.c",
        "touch.yaml",
        "touch_zmk.c",
        "touch_power.c",
        "touch_power.h",
        "test_pinnacle.c",
        "test_service.c",
        "test_host.py",
        "test_touch_arm.py",
    ):
        entries["fuentes/touch/" + filename] = HERE / "touch" / filename
    entries["fuentes/u1-a0/Flan-U1-A0.kicad_pcb"] = HERE / "u1-a0/Flan-U1-A0.kicad_pcb"
    entries["fuentes/u1-a0/energy.py"] = HERE / "u1-a0/energy.py"
    for name in (
        "verify.py",
        "sensor.c",
        "radio.c",
        "test_radio.c",
        "power.h",
        "rows.h",
    ):
        entries["fuentes/u1-a0/firmware/" + name] = HERE / "u1-a0/firmware" / name
    assert all(path.is_file() and path.stat().st_size for path in entries.values())
    assert all(
        ".." not in Path(name).parts and not Path(name).is_absolute()
        for name in entries
    )
    target = OUT / "Flan36-V2-estudio-local.zip"
    with tempfile.TemporaryDirectory(dir=OUT) as stage:
        readme = Path(stage) / "LEEME.md"
        readme.write_text(manual(entries))
        entries[readme.name] = readme
        archive = Path(stage) / target.name
        hashes = []
        with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as z:
            for name, path in sorted(entries.items()):
                data = path.read_bytes()
                hashes.append(hashlib.sha256(data).hexdigest() + "  " + name)
                z.writestr(
                    zipfile.ZipInfo(name), data, compress_type=zipfile.ZIP_DEFLATED
                )
            z.writestr("SHA256SUMS", "\n".join(hashes) + "\n")
        with zipfile.ZipFile(archive) as z:
            assert set(z.namelist()) == set(entries) | {"SHA256SUMS"}
            for line in z.read("SHA256SUMS").decode().splitlines():
                expected, name = line.split("  ", 1)
                assert hashlib.sha256(z.read(name)).hexdigest() == expected
                assert z.read(name) == entries[name].read_bytes()
        archive.replace(target)
    print(target.name, len(entries), hashlib.sha256(target.read_bytes()).hexdigest())


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    build()
