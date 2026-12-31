# Flan V1.2 · prueba local para PCB revI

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

- La izquierda evita trabajo de rebote en teclas estables y pide al enlace entre mitades intervalos de 7,5 ms al escribir, 15 ms tras 8 s sin teclas pulsadas y 30 ms tras 30 s sin pulsaciones o al entrar en reposo, lo que ocurra antes. Vuelve a pedir 7,5 ms con la actividad. El equipo conserva su conexión HID habitual.
- Si falta la derecha, la izquierda reduce la búsqueda tras 3 s. Si falta el equipo ya emparejado, espacia los anuncios tras 30 s. Puede tardar más en reconectar. El emparejamiento inicial conserva su velocidad.
- Ambas mitades omiten comprobaciones de actividad hasta acercarse al próximo plazo. El perfil clásico conserva los umbrales de 30 s y 15 min de ZMK, sus reglas de USB y el despertar por tecla.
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

Las 119 107 capturas de 160 × 68 píxeles fueron idénticas al comparar los dos recorridos en LVGL a 1 000 y 32 768 Hz. Se recorrieron 31 diseños por lado. Se incluyeron cambios de capa, escritura, USB en reposo y recuperación de imagen. La primera versión duplicaba una llamada cuando una animación se reactivaba a sí misma. Ahora el temporizador usa el plazo que devuelve LVGL y la prueba incluye ese caso.

**Copia de pantalla del 13 de diciembre.** En la V1 con diseños de Flan, la imagen de un bit ya viene dibujada. Para filas completas de nice!view el firmware invierte los bits de cada byte de 32 píxeles a la vez. Conserva la función de Zephyr para recortes parciales en X y otros formatos. Se comprobaron los 2346 intervalos verticales posibles, incluidos buffers parciales y datos desalineados.

En los dos ELF del perfil Eduardo se comparó la función `paint` con la entrega anterior del mismo perfil (`c10dfd7`). El cuadro completo pasó de 757 346 a 2803 instrucciones en Cortex-M4 emulado. El código añade 208 bytes por lado, con el mismo tamaño de datos y BSS. Se simularon las dos consultas de LVGL al contexto y al dispositivo. Se ejecutaron la función de capacidades LS0xx, la conversión y la escritura en memoria. No es una medición de corriente ni de todo el trabajo de renderizado. Se mantuvo la agrupación de filas SPI. En el ensayo de 320 s, escoger los tres huecos más largos solo ahorró un 0.67 % de bytes a la izquierda y un 0.04 % a la derecha.

En emulación Cortex-M4 se conservaron los eventos de entrada en 4 812 barridos con las 12 imágenes izquierdas de Flan clásico y en otros 362 con el perfil Eduardo de Flan36. La rutina de matriz ejecutó un 23,2–23,3 % menos de instrucciones. La separación entre activar una columna y la primera lectura pasó de 37 a 34 instrucciones. Falta comprobar el margen eléctrico en el PCB.

La derecha conservó la secuencia de señales, los resultados de antirrebote, los eventos, los plazos y el número de instrucciones de la matriz en los mismos 5 174 barridos. Se comprobaron los registros solicitados por el controlador de interrupciones GPIO en las dos mitades. La activación eléctrica de esos pines y el enlace físico siguen pendientes.

### Cambios desde V1.1

La radio de la izquierda ya puede pasar a 30 ms sin esperar a que una pantalla con reposo largo cambie de estado. Con ambas mitades conectadas, el perfil de cinco minutos y sin pulsaciones, entre los segundos 30 y 300 se pasa de 18 000 a 9 000 oportunidades nominales si la negociación es inmediata. La primera tecla de la derecha en ese tramo puede esperar hasta 15 ms adicionales por intervalo frente a V1.1. No se midió el tiempo hasta el equipo.

El temporizador de actividad ahora usa la hora del último evento de ZMK para saltarse comprobaciones prematuras. En emulación ARM con el teclado intacto desde el arranque hasta la suspensión, el perfil de 30 s pasó de 32 a 4 vencimientos de ese temporizador y el de 300 s de 302 a 4. ZMK ejecutó 3 comprobaciones en ambos. No cuentan otras fuentes de actividad. Se conservaron los instantes de reposo y suspensión, incluida la recuperación ante un fallo de suspensión simulado.

En el configurador, el perfil Eduardo lleva **Eco / Normal** en Ajustes + Z para Flan36. El nombre de la capa puede cambiar. Un toque alterna el modo para las dos mitades. El mapa usa doble reset físico para actualizar cada lado. Las asignaciones explícitas del usuario prevalecen al importar una configuración.

**Eco** es el valor inicial. Con las mitades enlazadas, la pausa se decide en conjunto para los 31 diseños. Puedes elegir un diseño distinto en cada lado. Los indicadores de alimentación y carga corresponden a cada placa.

| Alimentación al entrar en reposo | Eco | Normal |
|---|---|---|
| Dos USB | Ritmo habitual | Ritmo habitual |
| Una o dos baterías con carga suficiente | Pausa | Ritmo habitual |
| Alguna batería al 15 % o menos, o falta un dato | Pausa | Pausa |

El ahorro por reserva se mantiene hasta el 20 % o hasta conectar a USB la mitad afectada. Por debajo del 10 % también se pausa la escena durante el uso. La pausa conserva la imagen y permite redibujar los indicadores. No cambia la preferencia guardada. Al separarse, cada mitad decide con su propia alimentación. El ritmo habitual respeta las escenas que ya se quedan quietas, como el mapa de calor. Al despertar se reajustan los relojes de los juegos y hábitats para evitar que una partida avance todo el tiempo en reposo.

La izquierda indica `ECO` o `NORM` durante 1,5 s y guarda la última elección al terminar ese plazo. Espera dos segundos antes de apagarla. El modo viaja en el mensaje de estado habitual. La izquierda envía una copia adicional tras el cambio o la reconexión. La derecha arranca en Eco hasta recibir el estado de la izquierda. La derecha comparte un byte de alimentación por GATT cifrado al enlazar y cambiar de estado. Los reintentos son limitados, sin sondeo periódico.

| Ramiel compartido en batería durante 589 s sin eventos | Cuadros Normal → Eco | Bytes SPI simulados Normal → Eco |
|---|---:|---:|
| Izquierda | 4 418 → 0 | 4 799 416 → 0 |
| Derecha | 4 527 → 0 | 5 608 998 → 0 |

En esa ventana se midieron solo escrituras de imagen en el simulador. La pantalla permanece alimentada. El ensayo comprobó también el redibujo al cambiar la batería, la animación con USB y una actualización en los primeros 100 ms tras una tecla derecha. Se comparó cada imagen activa antes del reposo y a partir de esos 100 ms. No se compararon los píxeles del tramo intencionalmente estático.

La descarga del configurador contiene un único par. El ZIP local de migración incluye además el respaldo de la exportación anterior y la configuración para volver a generarlo.

## Prueba física pendiente

Usar dos mitades funcionales. Comparar con los UF2 anteriores sobre las mismas placas, pantallas, mapas, carga de batería y equipo. Registrar corriente media y carga acumulada **por mitad** mientras se escribe, después de 8 y 30 s, a los 15 min y con cada enlace ausente. Probar arranque, suspensión, USB, reconexión, teclas mantenidas y alternancia rápida entre manos.

Confirmar el intervalo aceptado por la radio y medir la primera tecla derecha. El espacio entre oportunidades de transmisión puede aumentar en 7,5 o 22,5 ms durante una pausa. La latencia real depende de la negociación. Rechazar pérdidas, repeticiones, teclas atascadas o imágenes incompletas. No convertir las cifras de software en horas de autonomía.

## Reproducir desde el repositorio

Usa el entorno fijado en `docs/firmware.md` y `firmware/west-frozen.yml`, con `FLAN36_ZMK_WORKSPACE`, `CROSS_COMPILE`, west, CMake y Ninja. Para las pruebas ARM se usaron pyelftools 0.33 y Unicorn 2.1.4. Si faltan los ELF de referencia, en una copia limpia ejecuta `FLAN36_DISPLAY_PROFILE=stock sh tools/build_firmware.sh left right flan42-left flan42-right flan46-left flan46-right flan54-left flan54-right`.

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
python3 -B "$v/test_paint.py" build/flan-v1.2/fw/*-companions/zephyr/zmk.elf
python3 -B "$v/test_input.py"
python3 -B "$v/test_stack.py" build/flan-v1.2/fw/*-companions/zephyr/zmk.elf
python3 -B "$v/test_key_stack.py" build/flan-v1.2/fw/*-companions/zephyr/zmk.elf
python3 -B "$v/verify.py"
```

El verificador compara pines, capas y configuración de referencia, inspecciona las llamadas ARM y coteja cada bloque UF2 con el ELF y la partición de aplicación. Genera `build/flan-v1.2/Flan-V1.2-local.zip` y verifica su contenido. Los archivos de compilación quedan en `build/flan-v1.2/fw/`. Los UF2 de referencia permanecen en `firmware/uf2/`.

### Perfil Eduardo con dos nice!view

Usa el configurador local para cargar el JSON, elegir las pantallas y generar ambos UF2. En **Pantallas → En reposo** se simulan las cuatro combinaciones de alimentación. Después de instalar el par se puede cambiar de modo sin volver a compilar.

En **Ajustes → Bloqueo de capa** elige de 1 a 10 segundos, o 0 para desactivarlo.
El valor predeterminado es 3. La izquierda compara las marcas de tiempo de los
eventos de las dos mitades. Al soltar Tab después del plazo, Símbolos sigue
activa. Pulsa Tab o Esc para salir. Una combinación antes del plazo cancela
el bloqueo durante esa pulsación. El gesto no programa despertares.

Para repetir la comparación de migración y generar el ZIP con respaldo, define `FLAN36_CONFIGURATION` con el JSON de la carpeta verificada anterior a la migración (`build/firmware-configurations/<id anterior>/configuration.json`, esquema 5, con sus ELF y recibos). El configurador y los comandos siguientes usan el mismo compilador. Se necesitan las referencias stock y companions y el simulador local de la guía de firmware. Si cambió el código compartido de pantalla, actualizar primero la referencia local. El verificador compara los hashes de los fuentes además de los píxeles.

```sh
FLAN36_DISPLAY_PROFILE=companions sh tools/build_firmware.sh left right right-no-display
python3 -B tools/check_firmware.py --profile companions --zephyr "$FLAN36_ZMK_WORKSPACE/zephyr"
python3 -B tools/display_preview/build.py --profile companions --workspace "$FLAN36_ZMK_WORKSPACE"
```

```sh
# JSON_PREVIO_A_MODO apunta al JSON verificado con Boot.
# ID_ECO_ANTERIOR identifica el par instalado antes de ampliar el catálogo.
# FLAN36_EXTEND_CATALOG=1 añade a las dos listas los diseños que el catálogo ganó desde ese par.
export FLAN36_DISPLAY_PROFILE=configured
export FLAN36_CONFIGURATION=$(PYTHONPATH=tools python3 -B - "$ID_ECO_ANTERIOR" <<'PY'
from pathlib import Path
import sys
from firmware_configuration import AVAILABLE, read, prepare
config = read(Path('build/firmware-configurations') / sys.argv[1] / 'configuration.json')
for side in ('left', 'right'):
    config[side]['favorites'] = list(AVAILABLE)
print(prepare(config) / 'configuration.json')
PY
)
sh tools/build_firmware.sh left right
python3 -B tools/check_firmware.py --profile configured --zephyr "$FLAN36_ZMK_WORKSPACE/zephyr"
python3 -B tools/display_preview/build.py --profile configured --workspace "$FLAN36_ZMK_WORKSPACE"
python3 -B tools/display_preview/verify_configuration.py --configuration "$FLAN36_CONFIGURATION" --nm "${CROSS_COMPILE}nm"
# Para incluir el par previo con Eco y Normal, usar el ID de su exportación local verificada.
FLAN36_CONFIGURATION="$JSON_PREVIO_A_MODO" FLAN36_EXTEND_CATALOG=1 \
  FLAN36_ROLLBACK_ID="$ID_ECO_ANTERIOR" python3 -B firmware/v1/configured.py check
job=$(PYTHONPATH=tools python3 -B -c 'from firmware_configuration import directory; print(directory())')
python3 -B firmware/v1/test_paint.py "$job"/firmware/*/zephyr/zmk.elf
python3 -B firmware/v1/test_design.py "$job"
python3 -B firmware/v1/test_layer_lock.py "$job"
python3 -B firmware/v1/test_key_stack.py "$job"/firmware/*/zephyr/zmk.elf
python3 -B tools/display_preview/prepare_install.py "${job##*/}"
node tools/display_preview/check_power_mode.cjs --download
```

La prueba de navegador usa el sitio local activo en el puerto 8770 con Playwright. El verificador rechaza diferencias de pines, capas o asignaciones ajenas al cambio de Boot al selector. Compara el par con la descarga verificada y deja `build/flan-v1.2/configured/<id>/Flan36-Eduardo-V1.2-todos-los-disenos.zip`. Verifica los archivos extraídos con `shasum -a 256 -c SHA256SUMS`. La prueba ARM ejecuta los dos ELF con radio, almacenamiento y dibujo simulados. Comprueba los plazos de las 961 parejas ordenadas con cuatro alimentaciones y dos modos. LVGL prueba los 31 diseños en cada lado y conserva el reloj de las partidas tras una pausa de 60 s. La prueba del navegador usa los dos lienzos de cada configuración. La aceptación física sigue pendiente.

Si se omite `FLAN36_ROLLBACK_ID`, el respaldo será el par original con Boot que se usó para comprobar la migración. El ZIP local de esta revisión incluye el par anterior de Eco y Normal, con los mismos pines y las mismas asignaciones, sin los diseños nuevos ni el bloqueo de capa. La nueva compilación y su respaldo entran al bootloader con doble reset.

### Actualizar el mismo perfil Eco/Normal

Cuando la versión de partida ya tiene Eco/Normal, usa la exportación completa
anterior de ese perfil con sus recibos, ELF y UF2. Para el par nuevo construido
por el configurador local, ejecuta en el entorno ARM de esta guía, con
`ID_ECO_ANTERIOR` igual al identificador de la exportación que quieres conservar.

```sh
(
  unset FLAN36_ROLLBACK_ID
  # Solo si el par nuevo añade los diseños que el catálogo ganó desde el anterior.
  export FLAN36_EXTEND_CATALOG=1
  export FLAN36_DISPLAY_PROFILE=configured
  export FLAN36_CONFIGURATION="$PWD/build/firmware-configurations/$ID_ECO_ANTERIOR/configuration.json"
  python3 -B firmware/v1/configured.py check-update
)
```

Esta comprobación exige las mismas asignaciones, pines, árbol de dispositivos,
configuración compilada y tiempos de matriz. Admite que en el par de partida
otra tecla no cancelara aún el apagado ni Boot. Con `FLAN36_EXTEND_CATALOG=1`
admite además las listas de favoritos ampliadas a todo el catálogo. El ZIP usa como respaldo los dos UF2
verificados de la exportación de partida. Para una migración desde Boot sigue
vigente la prueba `check` anterior.

### Comparación con V1.1

Las referencias de V1.1 se generan con `11eb8cf` y la misma configuración local. Conserva sus directorios de compilación en `build/flan-v1/`. Para repetir la prueba de tiempos en un par de imágenes usa `python3 -B "$a/test_deadlines.py" build/flan-v1/fw/36-left-status build/flan-v1.2/fw/36-left-status`. El ensayo requiere que ambas imágenes tengan la misma configuración y cubre reposo de 30 o 300 s y suspensión de 15 min. Para reproducir las comparaciones históricas de los modos fijos usa las opciones `still` y `configured` del commit `498e92a`.

Fuentes de Flan bajo GPL-3.0-or-later. El paquete incluye las licencias de las dependencias y los créditos de los diseños.
