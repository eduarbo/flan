#!/usr/bin/env python3
"""Build against an existing, verified local Flan configurator export.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path
import sys

if not __debug__:
    raise SystemExit("Enable assertions.")
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from firmware_configuration import read, directory, devicetree, SIDES
from firmware_customization import keymap_source
from firmware_inputs import verify_attestation


def source():
    config = read()
    if config["schema"] != "flan-firmware-5" or config["keymap"] != "eduarbo":
        raise ValueError("Use the Eduardo profile from the current configurator.")
    folder = directory(config)
    assert (folder / "custom.keymap").read_text() == keymap_source(config)
    for side in SIDES:
        verify_attestation(side, "configured")
        assert (folder / f"{side}.overlay").exists() == bool(devicetree(config, side))
    return folder, config


def check(folder, config):
    from verify import OUT, validate_board, package
    from test_input import Matrix, compare_input, compare_matrix

    keyboard = config["keyboard"]
    size = keyboard.removeprefix("flan")
    output = OUT / "configured" / folder.name
    settings = config["settings"]
    files = {}
    for side in SIDES:
        before = folder / "firmware" / side / "zephyr"
        after = output / f"fw/{size}-{side}-configured/zephyr"
        # Require identical pin routing, wake keys, display settings and layer bindings.
        for name in ("zephyr.dts", ".config"):
            assert (before / name).read_bytes() == (after / name).read_bytes(), (name, side)
        _, uf2 = validate_board(after, keyboard, side, "companions", settings["idleMs"],
                                settings["sleepMs"], len(config["layers"]))
        original = (before / "zmk.uf2").read_bytes()
        assert original == (folder / "export" / f"{keyboard}-{side}.uf2").read_bytes()
        assert original != uf2
        if side == "left":
            compare_input(Matrix(before / "zmk.elf"), Matrix(after / "zmk.elf"),
                          long_active=settings["idleMs"] > 30000)
        else:
            compare_matrix(Matrix(before / "zmk.elf"), Matrix(after / "zmk.elf"), optimized=False)
        still = output / f"fw/{size}-{side}-still/zephyr"
        for name in ("zephyr.dts", ".config"):
            assert (before / name).read_bytes() == (still / name).read_bytes(), (name, side)
        _, paused = validate_board(still, keyboard, side, "companions", settings["idleMs"],
                                   settings["sleepMs"], len(config["layers"]), still=True)
        assert paused != uf2
        files[f"Pausa/{keyboard}-{side}-pausa.uf2"] = paused
        files[f"V1.2/{keyboard}-{side}-V1.2.uf2"] = uf2
        files[f"Anterior/{keyboard}-{side}-anterior.uf2"] = original
    text = f"""# Flan{size} · Eduardo · dos nice!view

Prueba local de firmware para nice!nano v2. Usa el par de la misma carpeta.

- `V1.2` mantiene la animación durante el reposo.
- `Pausa` añade una opción de ahorro para Ramiel. En batería la imagen queda fija durante el reposo y vuelve a moverse al escribir o conectar USB. Conserva las actualizaciones de estado y la animación de otros diseños.
- `Anterior` contiene una copia exacta de la exportación que sirvió de referencia para volver al perfil previo. No se leyó el firmware instalado en las placas.

Se conservan las {len(config['layers'])} capas, las pantallas y los tiempos de la configuración original. El reposo empieza tras {settings['idleMs']//1000} s y la suspensión está configurada a {settings['sleepMs']//1000} s. La izquierda pide intervalos de 7,5 ms al escribir, 15 ms tras 8 s sin teclas pulsadas y 30 ms tras 30 s sin pulsaciones o al entrar en reposo, lo que ocurra antes. El reloj de la pantalla se mantiene independiente. Pueden tardar más la primera tecla derecha y la reconexión.

Comprobar los seis UF2 con `shasum -a 256 -c SHA256SUMS` en la carpeta extraída. Se verificaron los binarios, el mapa, los pines y la configuración. La corriente, la latencia y el funcionamiento físico siguen pendientes.
"""
    package(output / f"Flan{size}-Eduardo-V1.2-local.zip", files, text.encode())


if __name__ == "__main__":
    folder, config = source()
    if sys.argv[1:] == ["inputs", config["keyboard"]]:
        print(folder)
    elif sys.argv[1:] == ["check"]:
        check(folder, config)
    else:
        raise SystemExit("Expected inputs <keyboard> or check.")
