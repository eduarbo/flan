# Flan U1 A0 · firmware de banco

**Solo compilación y pruebas locales. No grabar, fabricar ni alimentar la A0.** Esta placa de ZMK está aislada del firmware publicado. No hay cargador habilitado, gestor de arranque ni imagen UF2. Los binarios empiezan en 0 y reservan los últimos 32 KiB para NVS. Están pensados para un módulo nuevo por SWD en J4. En el primer arranque, Zephyr puede escribir UICR para usar P0.09 y P0.10 como GPIO y P0.18 como RESET. No son compatibles con las nice!nano actuales.

## Reproducir

Desde la raíz, preparar el [entorno fijado de Flan](../../../../../docs/firmware.md) con west 1.5, Ninja, CMake, Python 3, cc y GNU Arm. El script exige los árboles limpios de ZMK `edf5c081` y Zephyr `dacab487`. Activar el entorno de west y definir `FLAN36_ZMK_WORKSPACE` como en esa guía.

```sh
a=design/proposals/pcb-v2/u1-a0
export CROSS_COMPILE="$(dirname "$(command -v arm-none-eabi-gcc)")/arm-none-eabi-"
sh "$a/firmware/test.sh"
# Solo pruebas nativas con un compilador C
sh "$a/firmware/test.sh" --host-only
# Para comparar los cuadros de nice!view con LVGL y el entorno fijado
sh "$a/firmware/test_refresh.sh"
# Para repetir una variante
sh "$a/firmware/build.sh" 36 left panel rc
# Para comprobar solo los archivos ya generados
python3 -B "$a/firmware/verify.py"
```

La batería de pruebas compila [power.c](power.c) en el host con un bus simulado, prueba la radio y las filas, compara la salida gráfica y después compila 32 imágenes ARM. Cruza los GPIO del árbol de dispositivos generado con el [mapa comprobado contra KiCad](../verify_pins.py). Revisa el archivo de configuración, la presencia de los controladores y la ausencia del indicador de carga de nice!view en los ELF. El ensayo local pasó con GNU Arm 15.2. CMake no encontró el ejecutable independiente dtc. La comprobación leyó los árboles generados por Zephyr.

Para repetir las comparaciones entre revisiones, ejecutar `sh "$a/firmware/test.sh"` desde cada revisión indicada en una copia local independiente y verificar con `python3 -B "$a/firmware/verify.py"`. Guardar por variante `.config`, `zephyr.dts`, `zmk.elf`, `zmk.bin` y `zmk.hex` de `build/flan-u1-a0/fw/<variante>/zephyr/` bajo `build/flan-u1-a0-<revisión>/fw/<variante>/zephyr/`. Conservar los relojes y el panel al emparejar imágenes.

- Flan36, 42, 46 y 54, izquierda central con HID USB y derecha periférica, con `panel` o sin él (`bare`). La radio BLE se conserva en ambas. Se generan copias del mapa bajo `build/flan-u1-a0/keymaps`, sustituyendo solo `&bootloader` por `&none`. Los artefactos `.config`, `zephyr.dts`, `zmk.elf`, `zmk.hex` y `zmk.bin` quedan en `build/flan-u1-a0/fw/<talla>-<lado>-<pantalla>-<reloj>/zephyr/`.
- Base `rc` con calibración y 500 ppm, sin montar Y1, C1 ni C2. Las mismas 16 variantes compilan en `lfxo` a 150 ppm con [Y1 y los dos condensadores](../README.md#reloj-de-bajo-consumo). No usar el perfil de cristal sin esas piezas. Confirmar la precisión y el arranque.
- Regulador interno REG1 en DC/DC, REG0 de alta tensión deshabilitado. [Raytac, versión L](https://atta.szlcsc.com/upload/public/pdf/source/20230606/35774BD2C96BA53AFB7E2DA8EC789E8F.pdf#page=35) incluye el inductor y el reloj de 32 MHz. La política de [BUCK](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/core_components/buck/doc/frontpage.html) retira el control externo de PWM, libera los modos forzados de BUCK2 y exige modo automático, BUCK2 con potencia válida y BUCK1 apagado. No cambia los voltajes ni los bits de descarga.

## Estados que hay que comprobar en banco

| Estado | Comportamiento previsto | Criterio |
|---|---|---|
| Reinicio, incluido reset solo del micro | Ordenar carga, LSOUT2 y LSOUT1 apagados, leer su estado y desactivar ADC automático e IBAT. Configurar GPIO0 sin pull-down, limitar la entrada USB a 100 mA en ambos registros y verificar BUCK2 antes de admitir la pantalla. | Verificar físicamente las salidas y el reinicio con fallo de I²C. El firmware no puede garantizar el estado del gestor si el bus falla. |
| Activo | nice!view por SPI0 en P0.08, P0.06 y P1.11. U2 por TWIM1 a 100 kHz en P0.27 y P0.26, dirección 0x6B. | Medir tráfico, latencia de tecla y picos. Temporizador de 50 ms mientras LVGL necesite actualizar. El dibujo usa la última lectura disponible sin despertar I²C. |
| Pausa a los 30 s | ZMK detiene los temporizadores periódicos de pantalla y batería. Se pausa WPM en la central con pantalla. Se bloquean escrituras y se suspende SPI antes de cortar LSOUT1. Tras tres intentos fallidos el estado queda incierto. Volver a verificar el corte antes de despertar o dormir. | Verificar CS bajo, ausencia de alimentación por señales y repintado al despertar. |
| Sueño a los 15 min sin USB | Suspender dispositivos antes de System OFF. El corte de pantalla también es síncrono en esta ruta. | Medir µA con SWD desconectado. Probar primera tecla, reanudación, enlace y pantalla de las dos mitades. |
| Batería baja | Tras una lectura inferior a 3300 mV se solicitan dos confirmaciones, incluso en pausa. Tres muestras válidas en total, separadas entre 20 y 40 s, solicitan suspensión y System OFF. | USB detectado, error, hueco superior a 40 s o recuperación rompen la serie. Una tecla puede despertar al micro. Se requiere protección física de celda. |

**Fallo de arranque.** Una respuesta de error en la primera escritura podía dejar activa la carga heredada del gestor. La prueba anterior solo comprobaba el código de error y si se había vuelto a encender la pantalla. Ahora se repite la configuración una vez con la pantalla y la expansión apagadas. Se conserva el error original para impedir que Zephyr publique el dispositivo como disponible. Se comprueban también el ADC periódico, la medida continua de corriente y las ramas después de cada fallo aislado. Una desconexión persistente de I²C aún exige verificación en banco.

[idle.c](idle.c) usa los temporizadores de [actividad](https://github.com/zmkfirmware/zmk/blob/edf5c0814fd3ea202e43aad2d68fd32e882a518c/app/src/activity.c) y [WPM](https://github.com/zmkfirmware/zmk/blob/edf5c0814fd3ea202e43aad2d68fd32e882a518c/app/src/wpm.c) de la revisión fijada. Al recibir IDLE aplaza la siguiente comprobación de actividad 870 s, hasta el umbral de sueño. Después recupera el periodo de un segundo para comprobar USB o reintentar una suspensión fallida. Una tecla durante la pausa restablece el periodo normal. BLE y otros eventos pueden despertar al procesador.

LSOUT2 permanece apagada. Los GPIO de J3 y la interrupción de U2 en P1.10 están reservados. Este ensayo utiliza el panel de estado de nice!view con el indicador de batería adaptado. Los dibujos animados de Flan y los controladores de puntero quedan fuera de esta medición de referencia. Comparar su coste por separado antes de activarlos.

### Plazos de actividad

[deadline.c](deadline.c) usa la última actividad registrada por ZMK. Si falta más de un segundo para el reposo, salta hasta la última comprobación que aún puede ser anterior al umbral. Mantiene la fase del reloj y delega en ZMK la transición de estado. No cambia el envío de teclas, la política USB, la decisión de suspender ni los reintentos de suspensión. Las imágenes A0 mantienen el intervalo de radio de 30 ms al entrar en IDLE.

El ensayo [test_deadlines.py](test_deadlines.py) ejecuta los manejadores ARM de las dos imágenes. Simula reloj, cola de trabajos, USB, entrega de eventos al observador de actividad y suspensión de dispositivos. En el caso sin entradas desde el arranque, el temporizador de actividad pasa de 32 vencimientos en `11eb8cf` a 4 y los envíos a la cola de 32 a 3. Se conserva el cambio de estado en los segundos 31 y 901, por la comparación estricta de ZMK al superar cada umbral. La segunda secuencia incluye entradas cerca del límite, el desbordamiento del contador de milisegundos, la salida de IDLE, USB cuando corresponde y el reintento tras una suspensión fallida.

```sh
a=design/proposals/pcb-v2/u1-a0
p=36-left-panel-rc
python3 -B "$a/firmware/test_deadlines.py" "build/flan-u1-a0-11eb8cf/fw/$p" "build/flan-u1-a0/fw/$p"
```

La prueba cubre los plazos con y sin panel para los dos relojes y las cuatro tallas. En el banco, comparar ambas mitades con la referencia `11eb8cf` sin cambiar el tráfico BLE y comprobar el primer evento después de una suspensión real. El recuento de este temporizador no representa todos los despertares de la CPU.

## Consumo de la izquierda

La central mantiene dos enlaces distintos. [radio.c](radio.c) comprueba el rol y actúa solo donde la U1 es central BLE. La conexión HID con el equipo queda bajo la política de ZMK. La U1 admite una sola mitad remota. Revisar la selección de destino si se añaden otros dispositivos BLE.

| Estado | Revisión anterior | Solicitud de A0 | Qué verificar |
|---|---|---|---|
| Escritura | 7.5 ms | 7.5 ms, latencia periférica 30 | Conservar la cadencia y detectar teclas perdidas o duplicadas. |
| Pausa breve desde los 8 s | 7.5 ms | 15 ms, latencia periférica 15 | Conservar 7.5 ms durante la escritura y si queda una tecla sostenida antes de IDLE. |
| Pausa desde los 30 s | 7.5 ms | 30 ms, latencia periférica 7 | Baja de unas 133 a 33 oportunidades de enlace por segundo si se acepta. El espaciado puede añadir 22.5 ms a la espera del primer evento. Medir también el regreso a 7.5 ms. |
| Derecha ausente | Ventana de 30 ms cada 60 ms | Igual durante 3 s. Después 7.5 ms cada 600 ms | La ventana pasa del 50 % al 1.25 %. La búsqueda sigue abierta. La reconexión puede tardar más, sobre todo con anuncios espaciados. |

La primera tecla que sale de pausa reactiva la búsqueda rápida durante 3 s si falta la derecha. Se mantienen el filtro de duplicados y el emparejamiento de [ZMK](https://github.com/zmkfirmware/zmk/blob/edf5c0814fd3ea202e43aad2d68fd32e882a518c/app/src/split/bluetooth/central.c). El [controlador de Zephyr](https://github.com/zephyrproject-rtos/zephyr/blob/dacab4875df72109b96cc8977547a0dc04875bcd/subsys/bluetooth/host/scan.c) requiere detener y reanudar el escaneo al cambiar su ventana. Si falla la transición se intenta recuperar la configuración previa. Los reintentos tienen límite. Tras un fallo persistente, revisar el estado en banco.

**Diagnóstico por SWD.** En `u1_radio_probe`, `requests` cuenta solicitudes y `confirmations` cuenta notificaciones de cambio. Leer `interval` en unidades de 1.25 ms y `latency` como eventos que puede omitir la derecha. Son la última lectura de un enlace conectado. Un resultado de envío cero no confirma la negociación. Probar una respuesta tardía al volver a escribir. En desconexión, revisar `fast_starts`, `slow_starts` y `scan_errors`. Desconectar SWD para medir corriente.

**Escenario calculado.** En 900 s sin derecha, sin nuevas teclas y sin reconectar, se solicitan 12.7125 s de escucha en vez de 450 s. A los [4.6 mA típicos del receptor a 1 Mbps, 3 V y DC/DC](https://docs.nordicsemi.com/r/bundle/ps_nrf52840/page/radio.html), las ventanas equivalen a 16.24 frente a 575 µAh en ese riel si se usaran por completo. Se excluyen arranques de radio, colisiones, CPU, enlaces simultáneos y conversión. Esta estimación no entra en el presupuesto de batería. Los intervalos de conexión tampoco equivalen a transmisiones efectivas.

**Matriz.** Conservar interrupciones, escaneo de 1 ms al pulsar y antirrebote de 5 ms. Con el [integrador de ZMK](https://github.com/zmkfirmware/zmk/blob/edf5c0814fd3ea202e43aad2d68fd32e882a518c/app/module/lib/zmk_debounce/debounce.c) y una entrada alta durante los primeros 6 ms, el paso de 1 ms registra la pulsación a los 5 ms. El paso de 2 ms pierde esa pulsación en la prueba. Se descartó ese cambio.

### Pausas cortas con las dos mitades conectadas

A los **8 s** sin teclas presionadas, [radio.c](radio.c) pide 15 ms solo para el enlace con la derecha. Usa una tarea aplazada, sin sondeo por tecla. La pantalla, USB y el temporizador de actividad de ZMK siguen activos. El ajuste completo de pausa sigue el evento IDLE de ZMK hacia los 30 s. Los intervalos se expresan en [unidades BLE de 1.25 ms](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/Core-61/out/en/low-energy-controller/link-layer-specification.html). En la pausa breve la latencia periférica es 15. En la pausa larga es 7. Ambas permiten espaciar hasta 240 ms los eventos atendidos por la derecha sin datos.

La primera pulsación de cualquiera de las mitades solicita volver a 7.5 ms. El evento conserva origen, posición, estado y tiempo, incluso si una combinación lo consume. Hasta confirmar el cambio, el intervalo de 15 ms puede añadir hasta 7.5 ms por oportunidad frente al de escritura. Esa diferencia no acota la latencia completa. Verificar también las teclas siguientes y los acordes rápidos entre mitades.

**Confirmación tardía.** Con tres rechazos seguidos, una confirmación tardía de un intervalo distinto podía dejar a la derecha en el modo incorrecto. Se reprodujo el fallo con la lógica de `7a91e54`. Ahora queda una corrección adicional al recibir la notificación. Se vuelve a leer el enlace antes de solicitarla. Ocho notificaciones conflictivas consecutivas no generaron un ciclo de solicitudes. Si tampoco se acepta la corrección, comprobar el intervalo observado en `u1_radio_probe`.

**Comparación virtual con `7a91e54`.** Se ejecutó la lógica de radio de ambas revisiones con el reloj de [test_radio.c](test_radio.c), un enlace inicial de 7.5 ms y confirmaciones simuladas a 0, 300 y 1500 ms. Se cuentan oportunidades nominales durante el hueco, antes de la tecla de regreso. Para un hueco de `t` ms y una demora `d` ms, la reducción ideal es `max(0, t − 8000 − d) / 15`. El escenario de 30 s termina antes de IDLE.

| Hueco | Antes | Con cambio inmediato | Con demora de 300 ms | Con demora de 1500 ms |
|---|---:|---:|---:|---:|
| 4 s | 533 | 533 | 533 | 533 |
| 7.999 s | 1067 | 1067 | 1067 | 1067 |
| 8.1 s | 1080 | 1073 | 1080 | 1080 |
| 10 s | 1333 | 1200 | 1220 | 1300 |
| 20 s | 2667 | 1867 | 1887 | 1967 |
| 30 s | 4000 | 2533 | 2553 | 2633 |

**Límite de la estimación.** Un regreso a los 8.1 s puede provocar dos solicitudes sin reducir oportunidades dentro de la pausa. El seguimiento de teclas y la negociación tienen coste. No se descuentan µAh del presupuesto. En banco incluir en las dos trazas el regreso a la escritura y la confirmación de modo rápido. Comparar `7a91e54` con `6c6b282` con los mismos relojes y paneles. Medir el gasto total de la izquierda y comprobar la derecha con escritura continua, pausas cercanas a 8 s y huecos de 20 y 30 s. Usar [la comparación de corriente](../README.md#reproducir-desde-la-raíz-en-macos) y comprobar la entrega de las teclas antes de elegir el umbral definitivo.

### Matriz y anuncios al equipo

[La matriz](matrix.h) integra en la rutina de lectura las funciones GPIO y de antirrebote de la revisión fijada de ZMK. Si la tecla ya está estable y la muestra coincide, solo limpia la marca de cambio. La optimización afecta únicamente al controlador de matriz de la izquierda. El mapa, las interrupciones, el periodo de 1 ms y el umbral de 5 ms se conservan.

[La política de anuncios](host_policy.h) mantiene los 100–150 ms de [ZMK](https://github.com/zmkfirmware/zmk/blob/edf5c0814fd3ea202e43aad2d68fd32e882a518c/app/src/ble.c) durante 30 s. Si el perfil ya tiene vínculo y el equipo sigue ausente, solicita **546.25 ms**, uno de los [intervalos de descubrimiento de Apple](https://developer.apple.com/library/archive/qa/qa1931/_index.html). Se conserva el anuncio original para emparejar. Al salir de pausa o cambiar de perfil se vuelve a pedir la ventana rápida. Puede tardar más en reconectar si el equipo regresa por sí solo. La conexión HID establecida y la búsqueda de la derecha siguen sus políticas independientes.

Si la radio rechaza el nuevo intervalo se intenta recuperar el anuncio normal. Hay hasta dos reintentos de recuperación tras un error. Leer por SWD `u1_host_probe.normal`, `quiet`, `slow`, `faults` y `result` para distinguir los arranques locales, el último modo solicitado con éxito y los errores. Confirmar las emisiones y el tiempo hasta la primera tecla con un receptor externo.

**Comparación con `3425252`** en Cortex-M4 emulado. [test_arm.py](test_arm.py) ejecuta los ELF y sustituye el hardware, las consultas de perfil, la programación de tareas y la entrega de eventos. Compara por barrido GPIO, contadores de rebote, interrupciones, plazos y eventos, incluidas pulsaciones de 6 ms, grupos y rebotes. También lee los argumentos al entrar en `bt_le_adv_start`. El [ensayo nativo](test_host.sh) cubre fallos y conexión durante el cambio de intervalo.

| Izquierda | Barridos por imagen | Instrucciones anteriores | Con optimización | Cambio |
|---|---:|---:|---:|---:|
| Flan36 y 42 | 362 | 882 771 | 676 860 | −23.3 % |
| Flan46 y 54 | 440 | 1 318 244 | 1 011 903 | −23.2 % |

En las 16 imágenes, 6416 barridos coincidieron. El mínimo desde activar una columna hasta la primera lectura pasó de 37 a 34 instrucciones. No equivale a ciclos de reloj ni a corriente. Verificar con osciloscopio que la fila se estabilice antes de leer, especialmente en la pista más larga. Exigir cero eventos perdidos o duplicados en ambas mitades. Medir en batería con el mismo patrón de teclas y luego con el equipo vinculado ausente. Separar el tiempo de reconexión del periodo estable.

Para repetir la comparación usar los dos ELF de la misma variante. Conservar el de `3425252` antes de recompilar. El ensayo usó pyelftools 0.33 y Unicorn 2.1.4 en un entorno temporal de Python.

```sh
sh "$a/firmware/test_host.sh"
p=36-left-bare-rc/zephyr/zmk.elf
python3 -B "$a/firmware/test_arm.py" "build/flan-u1-a0-3425252/fw/$p" "build/flan-u1-a0/fw/$p"
```

### RAM y despertar por tecla

[El mapa de la central](central.overlay) limita a 96 KiB la RAM de Zephyr desde el enlace. Incluye las pilas, el espacio de LVGL y las colas de BLE. La derecha conserva 256 KiB. En el [nRF52840](https://docs.nordicsemi.com/r/bundle/ps_nrf52840/page/memory.html), los bloques 0–7 y la primera sección del bloque 8 cubren los primeros 96 KiB. Los 160 KiB restantes quedan fuera de la imagen y del asignador. Conservar el mismo mapa con y sin pantalla permite pasar de una variante a otra sin depender de reactivar secciones adicionales. La mayor ocupa 74 480 bytes. Los 23 824 bytes restantes son margen de enlace. Medir el uso de pila en ejecución antes de añadir accesorios.

En el arranque [ram.c](ram.c) solicita desactivar solo S1–S5 del bloque 8 en System ON. Si falta alimentación en S0 o hay retención solicitada en alguna sección de destino, omite la escritura. Los [registros POWER](https://docs.nordicsemi.com/r/bundle/ps_nrf52840/page/power.html) pueden conservarse al reiniciar por software. El firmware deja intactos los bits de retención de System OFF. Antes de comparar con una imagen que use más de 96 KiB, partir de un reinicio por alimentación y comprobar que todas las secciones estén activas.

**Ensayo de límite.** Con Flan36, pantalla y reloj RC, añadir 23 KiB de datos sintéticos permitió enlazar 97 856 bytes. Añadir 24 KiB excedió la región en 576 bytes y el enlace falló como se esperaba. Las cargas se aplicaron a copias de ensayo. [verify.py](verify.py) comprueba el límite, el puntero de pila inicial y los símbolos. El emulador deja sin mapear los 160 KiB superiores y comprueba la función de arranque en trece escenarios por izquierda, incluidos reinicio, retención y fallo de escritura. Para las filas comprueba en el [controlador de Zephyr](https://github.com/zephyrproject-rtos/zephyr/blob/dacab4875df72109b96cc8977547a0dc04875bcd/drivers/gpio/gpio_nrfx.c) el disparo por nivel alto sin reservar canales IN de GPIOTE. Este comportamiento ya existía.

**Recompilación.** Al cambiar solo el árbol de dispositivos, Zephyr reutilizó el tamaño anterior de 128 KiB. La comprobación estática de [ram.c](ram.c) detuvo la compilación. Se actualizó [central.conf](central.conf) junto con el árbol para regenerar los valores predeterminados. El tamaño debe coincidir en Kconfig, árbol y ELF.

**Banco.** Comparar con `689e02a` (128 KiB) y `90d37bf` (256 KiB) en las mismas condiciones de radio y pantalla. Por SWD leer `u1_ram_probe.before`, `after` y `result`. Esperar resultado cero y cambio exclusivo de la máscara `0x3e` a cero si partía activa. Repetir con reinicio por software y al despertar. Desconectar SWD para medir. Los [valores de Nordic](https://docs.nordicsemi.com/r/bundle/ps_nrf52840/page/_tmp/nrf52840/autodita/current/parameters.i_sleep.html) para 0 y 256 KiB no permiten atribuir una cifra de ahorro a 96 KiB. Evaluar en System ON, incluida la pausa BLE. No atribuir ahorro adicional en System OFF.

### Pantalla de estado

[El giro directo](turn.h) actúa solo en los tres lienzos cuadrados del indicador de la izquierda. El [código de nice!view](https://github.com/zmkfirmware/zmk/blob/edf5c0814fd3ea202e43aad2d68fd32e882a518c/app/boards/shields/nice_view/widgets/util.c) copiaba cada lienzo de 68 × 68 a un segundo búfer y pasaba por la transformación genérica de LVGL. Ahora permuta cuatro píxeles a la vez en el mismo búfer e invalida el lienzo. Se mantienen el tiempo de actualización y el indicador de palabras por minuto.

En las ocho izquierdas con pantalla frente a `6c6b282`, el giro de un patrón binario pasó de 1 176 281 a 15 445 instrucciones de Cortex-M4 en Unicorn (−98.7 %). Se sustituyen las llamadas de reserva, liberación e invalidación. La reserva temporal de dos bloques de 68 bytes desaparece. El [ensayo con LVGL](test_refresh.c) compara los 4624 píxeles en 26 planos de coordenadas y 64 patrones pseudoaleatorios. La secuencia de 30 s se compara además con el giro original. Medir con la misma traza de escritura y el mismo panel. El porcentaje solo corresponde al giro, sin contar dibujo, radio ni transmisión.

```sh
p=36-left-panel-rc/zephyr/zmk.elf
python3 -B "$a/firmware/test_arm.py" --rotation "build/flan-u1-a0-6c6b282/fw/$p" "build/flan-u1-a0/fw/$p"
```

[refresh.c](refresh.c) detiene el temporizador de 50 ms cuando LVGL indica que no hay tareas pendientes. La primera invalidación lo reactiva respetando la fase anterior. Reiniciarlo siempre a 50 ms fusionaba dos cuadros durante una ráfaga. Al apagar se descarta la fase para respetar el arranque de ZMK.

[rows.h](rows.h) reserva 1360 bytes para la última imagen de 160 × 68 más un indicador. Envía filas completas y agrupa cambios próximos en hasta cuatro escrituras por bloque. Tras apagar o detectar error de SPI, reenvía todos los datos solicitados hasta confirmar un cuadro entero. El [controlador LS0xx](https://github.com/zephyrproject-rtos/zephyr/blob/dacab4875df72109b96cc8977547a0dc04875bcd/drivers/display/ls0xx.c) añade dos bytes por fila y dos por transacción.

[Ensayo nativo](test_refresh.sh) con LVGL, dibujo de nice!view, indicador de la U1 y conversión monocroma de Zephyr. En 30 s de entradas simuladas con escritura, capas, pausa y reactivación, coincidieron las 600 capturas tomadas cada 50 ms. Los dos recorridos produjeron 17 actualizaciones. Las llamadas al temporizador pasaron de 519 a 18, las filas de 1156 a 682 y los bytes SPI calculados de 25 466 a 15 058. No se midió energía ni tráfico físico. [test_rows.c](test_rows.c) cubre los 2346 intervalos de filas, fallos y reenvíos. [test_radio.c](test_radio.c) usa un transporte simulado. [verify.py](verify.py) comprueba las llamadas en el código ARM.

## Medición y diagnóstico

Se revisaron para el nPM1304 el [bus de 16 bits de dirección](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/core_components/ctrl_reg/doc/frontpage.html), los [eventos de medida](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/core_components/ctrl_reg/doc/main-registers.html), [VBUS](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/vbusin.html) y los [interruptores de carga de los periféricos](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/core_components/loadsw/doc/frontpage.html). La protección de entrada es de hardware. El programa rechaza muestras con límite de corriente, sobretensión, suspensión, subtensión con VBUS presente o VBUSOUT aún activo tras desconectar. Si cambia cualquiera de los seis bits de estado durante la conversión se descarta el resultado. Con batería, VBAT se lee después de Q1 y R11. Medir también en los bornes al evaluar el corte.

Cada 60 s de actividad y al reanudar, ZMK solicita una [conversión puntual de VBAT](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/core_components/saadc/doc/frontpage.html). Se descarta la bandera anterior y se verifica VBUS antes y después de convertir. TWIM1 se suspende entre consultas. No se lee VDDH como batería. Sin USB, ZMK estima el porcentaje por tensión para BLE. La pantalla muestra el último voltaje a décimas de voltio, «--» sin muestra o «USB» con alimentación externa. El indicador original de nice!view interpretaba USB como carga. El enlace sustituye esa función y la prueba comprueba que no queda el rayo en el ejecutable.

### Inhibición de carga y termistor

En el arranque se ordena apagar la carga y se exige leerla apagada antes de programar los [límites de U2](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/charger.html). Se bloquea la recarga automática y se exige el NTC de 10 kΩ. Para el [103JT-025](https://www.semitec-global.com/uploads/2022/01/P9-JT-Thermistor.pdf), la tabla da 18 070 Ω a 10 °C y 5811 Ω a 40 °C. El código de 10 bits es `1024 × R / (R + 10000)`. Redondeando hacia dentro se escriben 659 para COLD y COOL, 377 para WARM y HOT. Nordic admite umbrales adyacentes iguales. Se verifican ambos bytes de cada límite.

Los [temporizadores del gestor](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/core_components/saadc/doc/frontpage.html) para una eventual carga quedan configurados a 64 ms para la celda y 4 ms para el chip. Se relee 0x50B y se emite el pulso de aplicación en 0x50C, de solo escritura. **No hay orden de inicio de carga.** El pulso no prueba la cadencia física. Verificarla en banco y limitar a 100 pF la capacidad total en paralelo con el NTC.

En batería se conservan las ocho operaciones I²C del camino normal de VBAT. Con VBUS, cada solicitud comprueba el perfil y pide una conversión nueva del termistor. Un error de configuración o lectura provoca otro intento de inhibición. Un bus caído puede impedirlo. La medida de software cada 60 s de actividad no sirve como corte térmico independiente.

| `sample.ntc_raw` válido | `sample.thermal` | Resultado en USB |
|---|---|---|
| 0–1 | Posible corto | `-ERANGE` |
| 2–377 | Caliente | `-ERANGE` |
| 378–658 | Dentro de la ventana nominal | `-ENODATA` si VBAT se pudo medir |
| 659–1021 | Frío | `-ERANGE` |
| 1022–1023 | Posible circuito abierto | `-ERANGE` |

Comprobar primero `diagnostics` y `result`. Con muestra ausente, el cero inicial no significa corto. La ventana se refiere a la resistencia medida. Un desprendimiento con continuidad eléctrica puede dar un valor normal. Verificar el retardo entre la superficie de la celda y el sensor, su aislamiento, tolerancias y la respuesta ante desprendimiento antes de considerar una versión que cargue.

Con USB conectado, la tensión de BAT puede flotar si SW1 está abierto. `-ENODATA` retiene la última estimación BLE y `-EAGAIN` descarta una transición. El porcentaje puede quedar desactualizado. El bit 0 de [BCHGCHARGESTATUS](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/charger.html) está reservado. No inferir presencia de celda ni corriente real.

El símbolo `u1_probe` se inspecciona por **SWD**. USB no transmite este diagnóstico. Aceptar una instantánea solo si `sequence` tiene el mismo valor par distinto de cero antes y después. Comprobar `uptime_ms`, `result` y `sample`. Con `diagnostics` se conservan los bytes de NTC (0x332), estado (0x334), [motivo del fallo](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/charger.html) (0x336) y sensores (0x337). No se limpian los fallos del cargador.

[test_power.c](test_power.c) inyecta 54 fallos de bus durante el arranque, 8 al medir sin USB y 31 con USB. Aparte de esos 93 puntos comprueba cuatro fallos de lectura o inhibición cuando el gestor simulado ya tenía la carga activa. Recorre los 1024 códigos del termistor y altera por separado 11 registros del perfil. Cubre además lectura vencida, espera agotada, cambios de alimentación, conmutadores, carga persistente, umbral y desbordamiento de tiempo. [test_panel.c](test_panel.c) simula fallos de SPI, corte y reactivación. [test_idle.c](test_idle.c) prueba con temporizadores simulados el plazo de sueño, la reactivación y el periodo de reintento. Ninguna prueba nativa ejecuta el planificador de Zephyr ni mide corriente. Faltan las [pruebas físicas y el presupuesto de autonomía](../README.md).
