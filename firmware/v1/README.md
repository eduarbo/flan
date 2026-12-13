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

Las 119 107 capturas de 160 × 68 píxeles fueron idénticas al comparar los dos firmwares a 1 000 y 32 768 Hz. Se recorrieron 31 diseños por lado. Se incluyeron cambios de capa, escritura, USB en reposo y recuperación de imagen. La primera versión duplicaba una llamada cuando una animación se reactivaba a sí misma. Ahora el temporizador usa el plazo que devuelve LVGL y la prueba incluye ese caso.

En emulación Cortex-M4 se conservaron los eventos de entrada en 4 812 barridos con las 12 imágenes izquierdas de Flan clásico y en otros 362 con el perfil Eduardo de Flan36. La rutina de matriz ejecutó un 23,2–23,3 % menos de instrucciones. La separación entre activar una columna y la primera lectura pasó de 37 a 34 instrucciones. Falta comprobar el margen eléctrico en el PCB.

La derecha conservó la secuencia de señales, los resultados de antirrebote, los eventos, los plazos y el número de instrucciones de la matriz en los mismos 5 174 barridos. Se comprobaron los registros solicitados por el controlador de interrupciones GPIO en las dos mitades. La activación eléctrica de esos pines y el enlace físico siguen pendientes.

### Cambios desde V1.1

La radio de la izquierda ya puede pasar a 30 ms sin esperar a que una pantalla con reposo largo cambie de estado. Con ambas mitades conectadas, el perfil de cinco minutos y sin pulsaciones, entre los segundos 30 y 300 se pasa de 18 000 a 9 000 oportunidades nominales si la negociación es inmediata. La primera tecla de la derecha en ese tramo puede esperar hasta 15 ms adicionales por intervalo frente a V1.1. No se midió el tiempo hasta el equipo.

El temporizador de actividad ahora usa la hora del último evento de ZMK para saltarse comprobaciones prematuras. En emulación ARM con el teclado intacto desde el arranque hasta la suspensión, el perfil de 30 s pasó de 32 a 4 vencimientos de ese temporizador y el de 300 s de 302 a 4. ZMK ejecutó 3 comprobaciones en ambos. No cuentan otras fuentes de actividad. Se conservaron los instantes de reposo y suspensión, incluida la recuperación ante un fallo de suspensión simulado.

El ZIP personal incluye un solo par en `Instalar`. Al compilar, cada atajo Boot de la exportación pasa a alternar **Eco** y **Normal** con un toque. El LEEME del ZIP indica la tecla exacta. Para volver al bootloader se usa doble reset físico en cada mitad. `Respaldo` conserva la exportación anterior con sus atajos originales.

**Eco** es el valor inicial. En batería, Ramiel queda fijo durante el reposo y sigue mostrando los cambios de estado. La animación vuelve al teclear o conectar USB. **Normal** mantiene la animación en reposo. Los demás diseños, la radio y los tiempos de suspensión se conservan en ambos modos.

La izquierda indica `ECO` o `NORM` durante 1,5 s y guarda la última elección al terminar ese plazo. Espera dos segundos antes de apagarla. El modo viaja en el mensaje de estado habitual. La izquierda envía una copia adicional tras el cambio o la reconexión. La derecha arranca en Eco hasta recibir el estado de la izquierda. No hay sondeo periódico nuevo.

| Escena compartida en batería durante 589 s sin eventos | Cuadros Normal → Eco | Bytes SPI simulados Normal → Eco |
|---|---:|---:|
| Izquierda | 4 418 → 0 | 4 799 416 → 0 |
| Derecha | 4 527 → 0 | 5 608 998 → 0 |

En esa ventana se midieron solo escrituras de imagen en el simulador. La pantalla permanece alimentada. El ensayo comprobó también el redibujo al cambiar la batería, la animación con USB y una actualización en los primeros 100 ms tras una tecla derecha. Se comparó cada imagen activa antes del reposo y a partir de esos 100 ms. No se compararon los píxeles del tramo intencionalmente estático.

Los nombres Eco y Normal identifican dos compilaciones distintas. Para cambiar de modo hay que instalar el par correspondiente. El archivo `LEEME.md` del ZIP personal indica el acceso Boot de cada mitad según el mapa generado. Si el mapa instalado difiere, usa el atajo de ese mapa o el reset físico.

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
python3 -B "$v/test_input.py"
python3 -B "$v/verify.py"
```

El verificador compara pines, capas y configuración de referencia, inspecciona las llamadas ARM y coteja cada bloque UF2 con el ELF y la partición de aplicación. Genera `build/flan-v1.2/Flan-V1.2-local.zip` y verifica su contenido. Los archivos de compilación quedan en `build/flan-v1.2/fw/`. Los UF2 de referencia permanecen en `firmware/uf2/`.

### Perfil Eduardo con dos nice!view

Usa una exportación local verificada del configurador con esquema `flan-firmware-5`. Define `FLAN36_CONFIGURATION` con la ruta a su `configuration.json`. El siguiente ejemplo corresponde al Flan36.

```sh
sh firmware/v1/build.sh 36 left runtime
sh firmware/v1/build.sh 36 right runtime
python3 -B firmware/v1/configured.py check
```

El proceso conserva la referencia de `build/firmware-configurations/` y deja el par de prueba y el anterior en un ZIP bajo `build/flan-v1.2/configured/<id>/`. La exportación original y el configurador general siguen incluyendo Boot. Para regenerar el par con el selector usa los comandos anteriores sobre una exportación con al menos un atajo Boot.

Se compara cada asignación del ELF y el árbol de dispositivos con la referencia. Solo se admite el cambio de Boot al selector y la renumeración de referencias que genera. En emulación ARM se prueban pulsación, liberación, guardado, restauración y mensajes duplicados o perdidos. Se simulan los servicios del sistema, la memoria persistente y el enlace. La prueba de LVGL comprueba el rótulo, su retirada y la pausa y reanudación del dibujo. Sigue pendiente comprobar ambos módulos físicos.

### Comparación con V1.1

Las referencias de V1.1 se generan con `11eb8cf` y la misma configuración local. Conserva sus directorios de compilación en `build/flan-v1/`. Para repetir la prueba de tiempos en un par de imágenes usa `python3 -B "$a/test_deadlines.py" build/flan-v1/fw/36-left-status build/flan-v1.2/fw/36-left-status`. El ensayo requiere que ambas imágenes tengan la misma configuración y cubre reposo de 30 o 300 s y suspensión de 15 min. Las opciones de compilación `still` y `configured` se conservan para reproducir las comparaciones históricas de los modos fijos.

Fuentes de Flan bajo GPL-3.0-or-later. El paquete incluye las licencias de las dependencias y los créditos de los diseños.
