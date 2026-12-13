# Flan V1.1 · prueba local para PCB revI

Para Flan36, Flan42, Flan46 y Flan54 con **nice!nano v2** y bootloader UF2 estándar. Conserva las cuatro capas de Flan clásico. El ZIP general usa el mapa clásico. El perfil Eduardo se compila por separado. Pendiente de probar en placas físicas.

## Elegir el par

Abre la carpeta del número de teclas de tu PCB. `left` corresponde a la central que se conecta al equipo y `right` a la periférica. Elige una variante por mitad.

| Carpeta | Uso |
|---|---|
| `status` | nice!view con el indicador de estado de ZMK. Primera opción para comparar con el firmware habitual. |
| `bare` | Sin pantalla instalada. Disponible también en la izquierda. |
| `companions` | Dos nice!view con los diseños y la sincronización de Flan. Usa el par completo. |

Para una sola nice!view a la izquierda, combina `left-status` y `right-bare` del mismo tamaño. Las pruebas de software cubren los archivos individuales. Falta comprobar la conexión física de cada par.

Antes de actualizar, conserva los dos UF2 que te funcionan. Para volver, instala esos mismos archivos en sus respectivas mitades. El paquete local no contiene un borrado de ajustes ni modifica el bootloader. Para comprobar los archivos extraídos en macOS, ejecuta `shasum -a 256 -c SHA256SUMS` desde la raíz del ZIP.

## Qué cambia

- La izquierda evita trabajo de rebote en teclas estables y pide al enlace entre mitades intervalos de 7,5 ms al escribir, 15 ms tras 8 s sin teclas pulsadas y 30 ms en reposo. Vuelve a pedir 7,5 ms con la actividad. El equipo conserva su conexión HID habitual.
- Si falta la derecha, la izquierda reduce la búsqueda tras 3 s. Si falta el equipo ya emparejado, espacia los anuncios tras 30 s. Puede tardar más en reconectar. El emparejamiento inicial conserva su velocidad.
- Ambas mitades dejan de comprobar la inactividad cada segundo durante el reposo. Conservan los umbrales de 30 s y 15 min de ZMK, sus reglas de USB y el despertar por tecla.
- La imagen sigue visible en reposo. El firmware espera al siguiente trabajo de LVGL y compara filas completas antes de enviarlas. En `status` gira el dibujo en memoria. En `companions` conserva el repintado al volver a la actividad y cada 5 s de uso.
- Se comparten las rutinas de radio, matriz, reposo y pantalla con U1. La V1 mantiene sus 256 KiB de RAM, su lectura de batería por VDDH y su circuito de carga. El indicador USB no confirma que la batería esté cargando.

## Resultados de software

Comparación con el mismo contenido y las mismas entradas a 32 768 Hz. Los bytes SPI se calcularon a partir de las escrituras al controlador simulado. Las llamadas corresponden al temporizador de LVGL, no a todos los eventos de la CPU.

| Prueba | Llamadas antes → después | Cuadros en ambos | Bytes SPI antes → después |
|---|---:|---:|---:|
| Estado izquierdo, 90 s | 8 991 → 22 | 20 | 29 960 → 15 614 |
| Animaciones izquierdas, 93 s | 9 290 → 744 | 632 | 798 874 → 654 576 |
| Animaciones derechas, 93 s | 9 290 → 747 | 645 | 824 266 → 652 786 |
| Escena compartida izquierda, 320 s | 31 968 → 2 792 | 2 450 | 3 303 140 → 2 700 584 |
| Escena compartida derecha, 320 s | 31 968 → 2 792 | 2 506 | 3 540 940 → 3 094 658 |

La escena compartida usa `FLAN_FIELD` en claro, dos pantallas, 40 pulsaciones, cinco minutos sin teclear y una pulsación derecha tras el reposo. Los dos paneles reciben las mismas marcas de tiempo simuladas. Esta prueba adicional usa el reloj de 32 768 Hz y el tiempo de reposo del perfil Eduardo.

Las 119 107 capturas de 160 × 68 píxeles fueron idénticas al comparar los dos firmwares a 1 000 y 32 768 Hz. Se recorrieron 31 diseños por lado. Se incluyeron cambios de capa, escritura, USB en reposo y recuperación de imagen. La primera versión duplicaba una llamada cuando una animación se reactivaba a sí misma. Ahora el temporizador usa el plazo que devuelve LVGL y la prueba incluye ese caso.

En emulación Cortex-M4 se conservaron los eventos de entrada en 4 812 barridos con las 12 imágenes izquierdas de Flan clásico y en otros 362 con el perfil Eduardo de Flan36. La rutina de matriz ejecutó un 23,2–23,3 % menos de instrucciones. La separación entre activar una columna y la primera lectura pasó de 37 a 34 instrucciones. Falta comprobar el margen eléctrico en el PCB.

## Prueba física pendiente

Usar dos mitades funcionales. Comparar con los UF2 anteriores sobre las mismas placas, pantallas, mapas, carga de batería y equipo. Registrar corriente media y carga acumulada **por mitad** mientras se escribe, después de 8 y 30 s, a los 15 min y con cada enlace ausente. Probar arranque, suspensión, USB, reconexión, teclas mantenidas y alternancia rápida entre manos.

Confirmar el intervalo aceptado por la radio y medir la primera tecla derecha. El espacio entre oportunidades de transmisión puede aumentar en 7,5 o 22,5 ms durante una pausa. La latencia real depende de la negociación. Rechazar pérdidas, repeticiones, teclas atascadas o imágenes incompletas. No convertir las cifras de software en horas de autonomía.

## Reproducir desde el repositorio

Usa el entorno fijado en `docs/firmware.md` y `firmware/west-frozen.yml`, con `FLAN36_ZMK_WORKSPACE`, `CROSS_COMPILE`, west, CMake y Ninja. Para las pruebas ARM se usaron pyelftools 0.33 y Unicorn 2.1.4. Si faltan los ELF de referencia, en una copia limpia ejecuta `FLAN36_DISPLAY_PROFILE=stock sh tools/build_firmware.sh left flan42-left flan46-left flan54-left`.

```sh
set -eu
v=firmware/v1
a=design/proposals/pcb-v2/u1-a0/firmware
for n in 36 42 46 54; do
  for s in left right; do
    for m in status bare companions; do
      sh "$v/build.sh" "$n" "$s" "$m"
    done
  done
done
sh "$a/test.sh" --host-only
sh "$a/test_host.sh"
sh "$v/test_screen.sh"
python3 -B "$v/test_input.py"
python3 -B "$v/verify.py"
```

El verificador compara pines, capas y configuración de referencia, inspecciona las llamadas ARM y coteja cada bloque UF2 con el ELF y la partición de aplicación. Genera `build/flan-v1/Flan-V1.1-local.zip` y verifica su contenido. Los archivos de compilación quedan en `build/flan-v1/fw/`. Los UF2 de referencia permanecen en `firmware/uf2/`.

### Perfil Eduardo con dos nice!view

Usa una exportación local verificada del configurador con esquema `flan-firmware-5`. Define `FLAN36_CONFIGURATION` con la ruta a su `configuration.json`. El siguiente ejemplo corresponde al Flan36.

```sh
sh firmware/v1/build.sh 36 left configured
sh firmware/v1/build.sh 36 right configured
python3 -B firmware/v1/configured.py check
```

El proceso lee la referencia de `build/firmware-configurations/` y deja los dos UF2 de prueba y los dos anteriores en un ZIP separado bajo `build/flan-v1/configured/<id>/`. Exige que la configuración y el árbol de dispositivos de cada lado coincidan byte por byte con la compilación verificada. Se comprueban además el origen del mapa de teclas y los archivos de regreso. Se preservan los tiempos elegidos en el configurador, incluso si difieren de los 30 s y 15 min del perfil clásico.

Fuentes de Flan bajo GPL-3.0-or-later. El paquete incluye las licencias de las dependencias y los créditos de los diseños.
