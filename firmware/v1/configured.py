#!/usr/bin/env python3
"""Build against an existing, verified local Flan configurator export.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path
import hashlib
import json
import os
import re
import sys

if not __debug__:
    raise SystemExit("Enable assertions.")
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from firmware_configuration import AVAILABLE, SIDES, devicetree, design_of, directory, read
from firmware_customization import keymap_source
sys.path.insert(0, str(ROOT / 'tools/display_preview'))
from firmware_jobs import verified_files
from uf2 import FLASH_END, image_end
from firmware_inputs import verify_attestation


def expanded(config):
    """Opt in to the designs the catalog gained since this pair: both displays cycle through them all."""
    if os.environ.get("FLAN36_EXTEND_CATALOG") != "1":
        return config
    from copy import deepcopy
    current = deepcopy(config)
    for side in SIDES:
        assert set(config[side]["favorites"]) <= set(AVAILABLE)
        current[side]["favorites"] = list(AVAILABLE)
    return current


def cycle_mask(config, side):
    return sum(1 << i for i in {*config[side]["favorites"], design_of(config, side)})


def updated_holds(text):
    """2026-12-30: any other key cancels the power-off and Boot holds. Takes a keymap or a compiled devicetree."""
    def change(found):
        gap = found[1]
        return f'flavor = "hold-preferred";{gap}hold-trigger-key-positions = <{"255" if gap == " " else " 0xff "}>;{gap}'
    return re.sub(r'flavor = "tap-preferred";(\s+)(?=tapping-term-ms = <(?:2000| 0x7d0 )>;)', change, text)


def updated_masks(text, side, config):
    # 2026-12-17: what never runs left the image, so that it fits (firmware/display/companions.conf).
    for had, has in (("CONFIG_LV_DRAW_COMPLEX=y\nCONFIG_LV_SHADOW_CACHE_SIZE=0\nCONFIG_LV_CIRCLE_CACHE_SIZE=4\n", "# CONFIG_LV_DRAW_COMPLEX is not set\n"),
                     ("CONFIG_BT_ASSERT_VERBOSE=y\n", "# CONFIG_BT_ASSERT_VERBOSE is not set\n")):
        assert text.count(had) + text.count(has) == 1
        text = text.replace(had, has)
    # 2026-12-30: the battery event got the stack it needs.
    text, stacks = re.subn(r"^CONFIG_ZMK_LOW_PRIORITY_THREAD_STACK_SIZE=(768|1024)$",
                           "CONFIG_ZMK_LOW_PRIORITY_THREAD_STACK_SIZE=1024", text, flags=re.M)
    assert stacks == 1
    if "CONFIG_ZMK_SPLIT_ROLE_CENTRAL=y\n" in text and "CONFIG_FLAN_LAYER_LOCK_MS=" not in text:
        assert text.count("CONFIG_FLAN_DISPLAY=y\n") == 1
        text = text.replace("CONFIG_FLAN_DISPLAY=y\n", "CONFIG_FLAN_DISPLAY=y\nCONFIG_FLAN_LAYER_LOCK_MS=3000\n")
    if os.environ.get("FLAN36_EXTEND_CATALOG") == "1":
        new = expanded(config)
        for flag, half in (("CYCLE_MASK", side), ("PEER_CYCLE_MASK", SIDES[side == "left"])):
            line = "CONFIG_FLAN_DISPLAY_%s=0x%x\n"
            assert text.count(line % (flag, cycle_mask(config, half))) == 1
            text = text.replace(line % (flag, cycle_mask(config, half)), line % (flag, cycle_mask(new, half)))
    return text


def source():
    config = read()
    if config["schema"] != "flan-firmware-5" or config["keymap"] != "eduarbo":
        raise ValueError("Use the Eduardo profile from the current configurator.")
    previous = Path(os.environ["FLAN36_CONFIGURATION"]).resolve().parent
    original = json.loads((previous / "download-manifest.json").read_text())
    assert original["id"] == previous.name and original["configuration"] == config
    config = expanded(config)
    folder = directory(config)
    os.environ['FLAN36_CONFIGURATION'] = str(folder / 'configuration.json')
    assert original["id"] != folder.name and verified_files(folder.name)["configuration"] == config
    assert (folder / "custom.keymap").read_text() == keymap_source(config)
    for side in SIDES:
        build = previous / "firmware" / side
        baseline = json.loads((build / "build-attestation.json").read_text())
        assert baseline["profile"] == "configured" and baseline["variant"] == side
        assert baseline["inputs_unchanged_after_build"] and baseline["inputs"]["configuration"] == original["configuration"]
        assert set(baseline["outputs"]) == {"zmk.uf2", "zmk.elf", "zephyr.dts", ".config"}
        for name, digest in baseline["outputs"].items():
            assert hashlib.sha256((build / "zephyr" / name).read_bytes()).hexdigest() == digest
        assert baseline["outputs"]["zmk.uf2"] == original["files"][f"{config['keyboard']}-{side}.uf2"]
        verify_attestation(side, "configured")
        assert (folder / f"{side}.overlay").exists() == bool(devicetree(config, side))
    return folder, config, previous


def mode_notes(config):
    """Describe the actual binding on each half, including edited layouts."""
    from check_firmware import keyboard_keys
    from firmware_customization import profile_for

    keys, _ = keyboard_keys(config["keyboard"])
    shortcuts = {side: [] for side in SIDES}
    layers = profile_for(config)["layers"]
    for layer in layers:
        for key, binding, base in zip(keys, layer["bindings"], layers[0]["bindings"], strict=True):
            if binding["behavior"] == "pmode":
                code = base.get("qmk")
                location = key["ref"]
                if isinstance(code, int) and 4 <= code <= 29:  # QMK KC_A through KC_Z
                    location = f"{chr(ord('A') + code - 4)} ({location})"
                name = layer.get("title", layer["name"])
                shortcuts[key["side"]].append(f"{name} (`{layer['display']}`) + {location}")
    return "\n".join(f"* {label} — {', '.join(shortcuts[side])}"
                     for side, label in (("left", "Izquierda"), ("right", "Derecha"))
                     if shortcuts[side])


def check_inputs(before, after, side, config):
    flag = "CONFIG_DT_HAS_FLAN_POWER_MODE_ENABLED=y\n"  # Devicetree-derived Kconfig flag.
    cfg = (after / ".config").read_text()
    assert cfg.count(flag) == 1 and cfg.replace(flag, "") == updated_masks((before / ".config").read_text(), side, config)

    def tree(folder):
        # dtc renumbers phandles after removing &bootloader. The source tree
        # uses symbolic references, so compare those and every other property.
        return re.sub(r"^\s*phandle = < 0x[0-9a-f]+ >;\n", "",
                      (folder / "zephyr.dts").read_text(), flags=re.M)

    old, new = updated_holds(tree(before)), tree(after)
    node = ('bth: boothold {\n\t\t\tcompatible = "zmk,behavior-hold-tap";\n'
            '\t\t\t#binding-cells = < 0x2 >;\n\t\t\tflavor = "hold-preferred";\n'
            '\t\t\thold-trigger-key-positions = < 0xff >;\n'
            '\t\t\ttapping-term-ms = < 0x7d0 >;\n\t\t\tbindings = < &bootloader >, < &none >;')
    mode = ('pmode: pmode {\n\t\t\tcompatible = "flan,power-mode";\n'
            '\t\t\t#binding-cells = < 0x0 >;')
    assert old.count(node) == 1 and "&bth 0x0 0x0" in old
    assert new == old.replace(node, mode).replace("&bth 0x0 0x0", "&pmode")
    assert "&bootloader" not in new and "&bth" not in new


def rollback_pair(folder, config, job_id):
    """Only accept a previous export with the same compiled map, pinout and mode."""
    from firmware_jobs import root_for
    other = root_for(job_id)
    if other == folder:
        raise ValueError("The rollback must come from a different build.")
    manifest = json.loads((other / "download-manifest.json").read_text())
    assert manifest["id"] == job_id and expanded(manifest["configuration"]) == config
    report = json.loads((other / "export/verification.json").read_text())
    assert report.get("power_mode") is True and report["id"] == job_id
    assert updated_holds((other / "custom.keymap").read_text()) == (folder / "custom.keymap").read_text()
    pair = {}
    for side in SIDES:
        root = other / "firmware" / side
        receipt = json.loads((root / "build-attestation.json").read_text())
        assert receipt["inputs_unchanged_after_build"] and receipt["inputs"]["configuration"] == manifest["configuration"]
        assert receipt["variant"] == side and receipt["profile"] == "configured"
        for name in (".config", "zephyr.dts"):
            old = (root / "zephyr" / name).read_bytes()
            assert hashlib.sha256(old).hexdigest() == receipt["outputs"][name]
            expected = updated_masks(old.decode(), side, manifest["configuration"]) if name == ".config" else updated_holds(old.decode())
            assert expected == (folder / "firmware" / side / "zephyr" / name).read_text()
        filename = f"{config['keyboard']}-{side}.uf2"
        pair[side] = (other / "export" / filename).read_bytes()
        assert hashlib.sha256(pair[side]).hexdigest() == manifest["files"][filename] == receipt["outputs"]["zmk.uf2"]
        assert pair[side] != (folder / "export" / filename).read_bytes()
    return pair


def check(folder, config, previous, *, update=False):
    from verify import OUT, validate_board, package
    from test_input import Matrix, compare_input, compare_matrix
    from test_mode import exercise

    keyboard = config["keyboard"]
    size = keyboard.removeprefix("flan")
    output = OUT / "configured" / folder.name
    settings = config["settings"]
    output.mkdir(parents=True, exist_ok=True)
    files = {name: (folder / "export" / name).read_bytes()
             for name in ("configuration.json", "verification.json")}
    installed = json.loads((previous / "configuration.json").read_text())
    rollback_id = os.environ.get("FLAN36_ROLLBACK_ID")
    if update:
        # Keep the exact compiled Eco/Normal baseline as the recovery pair.
        assert rollback_id in (None, previous.name)
        rollback_id = previous.name
    rollback = rollback_pair(folder, config, rollback_id) if rollback_id else {}
    # A pair larger than the bootloader writes cannot bring a keyboard back.
    fits = all(image_end(rollback.get(side) or (previous / "export" / f"{keyboard}-{side}.uf2").read_bytes()) <= FLASH_END
               for side in SIDES)
    recovery = ("El respaldo conserva Eco y Normal con el mismo mapa y sin tecla Boot."
                if rollback else "El respaldo conserva el atajo Boot original anterior a la migración.")
    for side in SIDES:
        before = previous / "firmware" / side / "zephyr"
        after = folder / "firmware" / side / "zephyr"
        if update:
            assert updated_masks((before / ".config").read_text(), side, installed) == (after / ".config").read_text()
            assert updated_holds((before / "zephyr.dts").read_text()) == (after / "zephyr.dts").read_text()
            tree = (after / "zephyr.dts").read_text()
            assert "&pmode" in tree and "&bootloader" not in tree and "&bth" not in tree
        else:
            check_inputs(before, after, side, installed)
        _, uf2 = validate_board(after, keyboard, side, "companions", settings["idleMs"],
                                settings["sleepMs"], len(config["layers"]), still=True, runtime=True)
        original = (before / "zmk.uf2").read_bytes()
        assert uf2 == (folder / "export" / f"{keyboard}-{side}.uf2").read_bytes()
        assert original == (previous / "export" / f"{keyboard}-{side}.uf2").read_bytes()
        assert original != uf2
        if update and side == "left":
            # Both builds already have the optimized matrix. Require exact timing.
            old, new = Matrix(before / "zmk.elf"), Matrix(after / "zmk.elf")
            new.advertising()
            new.split(settings["idleMs"] > 30000)
            compare_matrix(old, new, optimized=False)
        elif side == "left":
            compare_input(Matrix(before / "zmk.elf"), Matrix(after / "zmk.elf"),
                          long_active=settings["idleMs"] > 30000)
        else:
            compare_matrix(Matrix(before / "zmk.elf"), Matrix(after / "zmk.elf"), optimized=False)
        files[f"Instalar/{keyboard}-{side}.uf2"] = uf2
        if fits:
            files[f"Respaldo/{keyboard}-{side}-anterior.uf2"] = rollback.get(side, original)
    exercise(previous / "firmware/left/zephyr/zmk.elf",
             folder / "firmware/left/zephyr/zmk.elf",
             folder / "firmware/right/zephyr/zmk.elf", int(size), len(config["layers"]), update=update)
    restore = (f"La carpeta `Respaldo` contiene el par de una exportación local anterior. {recovery} Para volver a esa versión instala ambos archivos en sus lados respectivos. No se leyó el contenido de las placas."
               if fits else "El par anterior no cabe en el controlador, así que no se incluye como respaldo.")
    text = f"""# Flan{size} · V1.2 · perfil Eduardo · dos nice!view

## Pantallas

Al cambiar ambas pantallas con listas e inicios iguales se recupera la alineación. Si las listas o los diseños iniciales difieren, cada lado avanza en su propio orden.

**Lanzar sorpresa** hace que ocurra algo propio de lo que esté en pantalla: cohetes, un ovni o un eclipse en Callejón, una mantarraya en Acuario, una votación en MAGI, un patrón nuevo en Vida. Dos pulsaciones seguidas nunca repiten. A veces llega el Vacío: una mancha negra que crece por ramas, se come el dibujo y lo devuelve. En Snake, Rebote y Pong todo pasa debajo del tablero.

Luna, Conejito y Ninja Frog terminan lo que están haciendo. Si vuelves a pulsar, un corazón confirma que te oyeron y después hacen lo siguiente.

Puedes ensayar en el configurador, en Pantallas → Lanzar sorpresa. La prueba conserva tu mapa de teclas.

## Alternar Eco y Normal

Instala una vez el par de `Instalar`. Pulsa y suelta el atajo para cambiar las dos pantallas.

{mode_notes(config)}

La pantalla izquierda indica `ECO` o `NORM` durante 1,5 s. Empieza en Eco. La izquierda guarda el cambio tras 1,5 s sin otro toque y comunica el modo a la derecha al reconectar. Espera dos segundos antes de cortar la alimentación.

Todos los diseños admiten ambos modos. Con las mitades enlazadas, la pausa se aplica a ambas aunque tengan diseños distintos. Cada una indica su propio nivel de batería y alimentación. El cambio automático no modifica tu elección guardada.

- **Eco** pausa la imagen en reposo si alguna mitad funciona con batería. Con ambos USB conectados se conserva la animación propia de cada diseño.
- **Normal** mantiene el comportamiento habitual de cada diseño en reposo, incluso con batería.
- Si una mitad usa batería al 15 % o menos, ambas pausan en reposo hasta recuperar el 20 % o conectar esa mitad. Por debajo del 10 % se pausa también al escribir. Si falta una lectura, se pausa en reposo.
- Sin enlace, cada mitad decide con su alimentación local. Los diseños estáticos, como el mapa de calor, solo cambian cuando hay datos nuevos.
- Para regenerar, importa `configuration.json` en el configurador local actualizado. Usa el par de una misma generación.

Para fijar una capa momentánea, mantén su tecla sola durante {settings.get('layerLockMs', 3000)//1000} s y suéltala. Pulsa esa misma tecla o Esc para salir al instante. En el configurador, **Ajustes → Bloqueo de capa** define el tiempo. El valor 0 desactiva el gesto.

Ambos modos conservan las {len(config['layers'])} capas y las preferencias de pantalla. El reposo empieza tras {settings['idleMs']//1000} s y la suspensión está configurada a {settings['sleepMs']//1000} s. La radio entre mitades pide 7,5 ms al escribir, 15 ms tras 8 s sin teclas pulsadas y 30 ms tras 30 s o al entrar en reposo, lo que ocurra antes. La primera tecla derecha y la reconexión pueden tardar más.

## Instalación de prueba en nice!nano v2

Descomprime el ZIP y conserva los dos UF2 que te funcionan. En macOS puedes verificar el paquete ejecutando `shasum -a 256 -c SHA256SUMS` en la carpeta extraída.

1. Conecta solo la derecha con un cable USB de datos. Pulsa el reset físico dos veces seguidas. Comprueba que aparece la unidad NICENANO.
2. Copia a la raíz de NICENANO únicamente el UF2 con `right` de `Instalar`. Espera a que desaparezca la unidad y se reinicie la placa.
3. Repite con la izquierda y el archivo `left` de la misma carpeta. Con ambas mitades encendidas, prueba teclas de cada lado, combinaciones, pantallas, Bluetooth y despertar desde reposo y suspensión.
4. Prueba el atajo con ambas en batería, solo la izquierda por USB, solo la derecha y ambas por USB. Verifica el rótulo, la pausa en Eco y el comportamiento habitual en Normal tras el reposo, tanto con el mismo diseño como con diseños distintos. Reinicia las dos mitades y confirma el último modo. Prueba también el cambio con la derecha apagada y su posterior reconexión.

Este par ya no tiene tecla Boot. Se conserva el bootloader para entrar por doble reset.

## Recuperación

{restore}

Los UF2 se verificaron en software. La corriente, la latencia y el funcionamiento físico siguen pendientes.

[Guía de nice!nano](https://nicekeyboards.com/docs/nice-nano/getting-started/) · [Instalación de ZMK](https://zmk.dev/docs/user-setup#flash-uf2-files)
"""
    package(output / f"Flan{size}-Eduardo-V1.2-todos-los-disenos.zip", files, text.encode())


if __name__ == "__main__":
    if sys.argv[1:] not in (["check"], ["check-update"]):
        raise SystemExit("Use check for migration or check-update for the same Eco/Normal map.")
    check(*source(), update=sys.argv[1] == "check-update")
