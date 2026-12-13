#!/usr/bin/env python3
"""Build against an existing, verified local Flan configurator export.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path
import re
import sys

if not __debug__:
    raise SystemExit("Enable assertions.")
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from firmware_configuration import read, directory, devicetree, SIDES
from firmware_customization import BOOT_NODE, keymap_source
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


MODE_NODE = ('/ { behaviors { pmode: pmode { compatible = "flan,power-mode"; '
             '#binding-cells = <0>; }; }; };\n')


def runtime_map(config):
    # Use the actual configured locations. Never overwrite a non-Boot key.
    original = keymap_source(config)
    if original.count(BOOT_NODE) != 1 or "&bth 0 0" not in original:
        raise ValueError("The source map must have a Boot shortcut to replace.")
    mapped = original.replace(BOOT_NODE, MODE_NODE).replace("&bth 0 0", "&pmode")
    assert "&bootloader" not in mapped and "&bth" not in mapped
    return mapped


def write_map(folder, config, side):
    from verify import OUT
    path = OUT / "configured" / folder.name / f"runtime-{side}.keymap"
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_text(runtime_map(config))
    print(path)


def mode_notes(config):
    """Describe the actual binding on each half, including edited layouts."""
    from check_firmware import keyboard_keys
    from firmware_customization import profile_for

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
                name = layer.get("title", layer["name"])
                shortcuts[key["side"]].append(f"{name} (`{layer['display']}`) + {location}")
    return "\n".join(f"* {label} — {', '.join(shortcuts[side])}"
                     for side, label in (("left", "Izquierda"), ("right", "Derecha"))
                     if shortcuts[side])


def check_inputs(before, after):
    flag = "CONFIG_DT_HAS_FLAN_POWER_MODE_ENABLED=y\n"  # Devicetree-derived Kconfig flag.
    cfg = (after / ".config").read_text()
    assert cfg.count(flag) == 1 and cfg.replace(flag, "") == (before / ".config").read_text()

    def tree(folder):
        # dtc renumbers phandles after removing &bootloader. The source tree
        # uses symbolic references, so compare those and every other property.
        return re.sub(r"^\s*phandle = < 0x[0-9a-f]+ >;\n", "",
                      (folder / "zephyr.dts").read_text(), flags=re.M)

    old, new = tree(before), tree(after)
    node = ('bth: boothold {\n\t\t\tcompatible = "zmk,behavior-hold-tap";\n'
            '\t\t\t#binding-cells = < 0x2 >;\n\t\t\tflavor = "tap-preferred";\n'
            '\t\t\ttapping-term-ms = < 0x7d0 >;\n\t\t\tbindings = < &bootloader >, < &none >;')
    mode = ('pmode: pmode {\n\t\t\tcompatible = "flan,power-mode";\n'
            '\t\t\t#binding-cells = < 0x0 >;')
    assert old.count(node) == 1 and "&bth 0x0 0x0" in old
    assert new == old.replace(node, mode).replace("&bth 0x0 0x0", "&pmode")
    assert "&bootloader" not in new and "&bth" not in new


def check(folder, config):
    from verify import OUT, validate_board, package
    from test_input import Matrix, compare_input, compare_matrix
    from test_mode import exercise

    keyboard = config["keyboard"]
    size = keyboard.removeprefix("flan")
    output = OUT / "configured" / folder.name
    settings = config["settings"]
    files = {}
    for side in SIDES:
        before = folder / "firmware" / side / "zephyr"
        assert (output / f"runtime-{side}.keymap").read_text() == runtime_map(config)
        after = output / f"fw/{size}-{side}-runtime/zephyr"
        check_inputs(before, after)
        _, uf2 = validate_board(after, keyboard, side, "companions", settings["idleMs"],
                                settings["sleepMs"], len(config["layers"]), still=True, runtime=True)
        original = (before / "zmk.uf2").read_bytes()
        assert original == (folder / "export" / f"{keyboard}-{side}.uf2").read_bytes()
        assert original != uf2
        if side == "left":
            compare_input(Matrix(before / "zmk.elf"), Matrix(after / "zmk.elf"),
                          long_active=settings["idleMs"] > 30000)
        else:
            compare_matrix(Matrix(before / "zmk.elf"), Matrix(after / "zmk.elf"), optimized=False)
        files[f"Instalar/{keyboard}-{side}.uf2"] = uf2
        files[f"Respaldo/{keyboard}-{side}-anterior.uf2"] = original
    exercise(folder / "firmware/left/zephyr/zmk.elf",
             output / f"fw/{size}-left-runtime/zephyr/zmk.elf",
             output / f"fw/{size}-right-runtime/zephyr/zmk.elf", int(size), len(config["layers"]))
    text = f"""# Flan{size} · V1.2 · perfil Eduardo · dos nice!view

## Alternar Eco y Normal

Instala una vez el par de `Instalar`. Pulsa y suelta el atajo para cambiar las dos pantallas.

{mode_notes(config)}

La pantalla izquierda indica `ECO` o `NORM` durante 1,5 s. Empieza en Eco. La izquierda guarda el cambio tras 1,5 s sin otro toque y comunica el modo a la derecha al reconectar. Espera dos segundos antes de cortar la alimentación.

Los dos modos solo se diferencian con Ramiel.

- **Eco** deja fija la imagen de Ramiel al entrar en reposo con batería. Al escribir o conectar USB vuelve a animarse. Sigue mostrando los cambios de estado y conserva las animaciones de otros diseños.
- **Normal** mantiene la animación durante el reposo.

Ambos modos conservan las {len(config['layers'])} capas y las preferencias de pantalla. El reposo empieza tras {settings['idleMs']//1000} s y la suspensión está configurada a {settings['sleepMs']//1000} s. La radio entre mitades pide 7,5 ms al escribir, 15 ms tras 8 s sin teclas pulsadas y 30 ms tras 30 s o al entrar en reposo, lo que ocurra antes. La primera tecla derecha y la reconexión pueden tardar más.

## Instalación de prueba en nice!nano v2

Descomprime el ZIP y conserva los dos UF2 que te funcionan. En macOS puedes verificar el paquete ejecutando `shasum -a 256 -c SHA256SUMS` en la carpeta extraída.

1. Conecta solo la izquierda con un cable USB de datos. Pulsa el reset físico dos veces seguidas. Comprueba que aparece la unidad NICENANO.
2. Copia a la raíz de NICENANO únicamente el UF2 con `left` de `Instalar`. Espera a que desaparezca la unidad y se reinicie la placa. Comprueba la escritura por USB desde la izquierda antes de continuar.
3. Repite con la derecha y el archivo `right` de la misma carpeta. Con ambas mitades encendidas, prueba teclas de cada lado, combinaciones, pantallas, Bluetooth y despertar desde reposo y suspensión.
4. Prueba el atajo en batería. Verifica el rótulo, la pausa de Ramiel en Eco y la animación en Normal tras el reposo. Reinicia las dos mitades y confirma el último modo. Prueba también el cambio con la derecha apagada y su posterior reconexión.

Este par ya no tiene tecla Boot. Se conserva el bootloader para entrar por doble reset.

## Recuperación

La carpeta `Respaldo` contiene el par de la exportación local anterior con su atajo Boot original. Para volver a esa versión instala ambos archivos en sus lados respectivos. No se leyó el contenido de las placas.

Los UF2 se verificaron en software. La corriente, la latencia y el funcionamiento físico siguen pendientes.

[Guía de nice!nano](https://nicekeyboards.com/docs/nice-nano/getting-started/) · [Instalación de ZMK](https://zmk.dev/docs/user-setup#flash-uf2-files)
"""
    package(output / f"Flan{size}-Eduardo-V1.2-local.zip", files, text.encode())


if __name__ == "__main__":
    folder, config = source()
    if sys.argv[1:] == ["inputs", config["keyboard"]]:
        print(folder)
    elif len(sys.argv) == 3 and sys.argv[1] == "keymap" and sys.argv[2] in SIDES:
        write_map(folder, config, sys.argv[2])
    elif sys.argv[1:] == ["check"]:
        check(folder, config)
    else:
        raise SystemExit("Expected inputs <keyboard>, keymap <side> or check.")
