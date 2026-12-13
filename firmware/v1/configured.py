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


def boot_notes(config):
    """Describe the actual binding on each half, including edited layouts."""
    from check_firmware import keyboard_keys
    from firmware_customization import BOOT_HOLD_MS, profile_for

    keys, _ = keyboard_keys(config["keyboard"])
    shortcuts = {side: [] for side in SIDES}
    layers = profile_for(config)["layers"]
    for layer in layers:
        for key, binding, base in zip(keys, layer["bindings"], layers[0]["bindings"], strict=True):
            if binding["behavior"] == "bth":
                code = base.get("qmk")
                location = key["ref"]
                if isinstance(code, int) and 4 <= code <= 29:  # QMK KC_A through KC_Z
                    location = f"{chr(ord('A') + code - 4)} ({location})"
                shortcuts[key["side"]].append(f"{layer['name']} · {location}")
    lines = []
    for side, label in (("left", "Izquierda"), ("right", "Derecha")):
        if shortcuts[side]:
            names = ", ".join(shortcuts[side])
            lines.append(f"- {label} ({side}) — {names}. Mantén Boot {BOOT_HOLD_MS / 1000:g} s.")
        else:
            lines.append(f"- {label} ({side}) — sin tecla Boot. Pulsa dos veces el reset físico.")
    return "\n".join(lines)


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
        files[f"Eco/{keyboard}-{side}-eco.uf2"] = paused
        files[f"Normal/{keyboard}-{side}-normal.uf2"] = uf2
        files[f"Respaldo/{keyboard}-{side}-anterior.uf2"] = original
    text = f"""# Flan{size} · V1.2 · perfil Eduardo · dos nice!view

## Elige un solo modo

- **Eco** deja fija la imagen de Ramiel al entrar en reposo con batería. Al escribir o conectar USB vuelve a animarse. Sigue mostrando los cambios de estado y conserva las animaciones de otros diseños.
- **Normal** mantiene la animación durante el reposo.

Ambos modos conservan las {len(config['layers'])} capas y las preferencias de pantalla. El reposo empieza tras {settings['idleMs']//1000} s y la suspensión está configurada a {settings['sleepMs']//1000} s. La radio entre mitades pide 7,5 ms al escribir, 15 ms tras 8 s sin teclas pulsadas y 30 ms tras 30 s o al entrar en reposo, lo que ocurra antes. La primera tecla derecha y la reconexión pueden tardar más.

## Instalación de prueba en nice!nano v2

Descomprime el ZIP y conserva los dos UF2 que te funcionan. En macOS puedes verificar el paquete ejecutando `shasum -a 256 -c SHA256SUMS` en la carpeta extraída.

1. Conecta solo la izquierda con un cable USB de datos. Pulsa reset dos veces seguidas o usa el atajo Boot del firmware instalado. Comprueba que aparece la unidad NICENANO.
2. Copia a la raíz de NICENANO únicamente el UF2 con `left` del modo elegido. Espera a que desaparezca la unidad y se reinicie la placa. Comprueba la escritura por USB desde la izquierda antes de continuar.
3. Repite con la derecha y el archivo `right` de la misma carpeta. Con ambas mitades encendidas, prueba teclas de cada lado, combinaciones, pantallas, Bluetooth y despertar desde reposo y suspensión.

El mapa incluido tiene estos accesos. Solo sirven para entrar al modo de arranque si el firmware que ya está instalado los incluye.

{boot_notes(config)}

## Recuperación

La carpeta `Respaldo` contiene el par de la exportación local anterior. Para volver a esa versión instala ambos archivos en sus lados respectivos. No se leyó el contenido de las placas.

Los UF2 se verificaron en software. La corriente, la latencia y el funcionamiento físico siguen pendientes.

[Guía de nice!nano](https://nicekeyboards.com/docs/nice-nano/getting-started/) · [Instalación de ZMK](https://zmk.dev/docs/user-setup#flash-uf2-files)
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
