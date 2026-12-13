# Flan U1 · A0

**Estudio local en KiCad 10. No fabricar ni alimentar.** Conserva los 24 contactos del teclado. Permite estudiar una controladora nueva sin cambiar las placas de teclas ni reutilizar pines de la matriz. La eficiencia energética es requisito de aceptación en ambas mitades, también con accesorios.

[Abrir proyecto](Flan-U1-A0.kicad_pro) · [Esquema](Flan-U1-A0.kicad_sch) · [PCB](Flan-U1-A0.kicad_pcb) · [Antecedentes de v2](../notes.md)

## Presupuesto antes de elegir piezas

Propongo como referencia 30 días por mitad con la [1570 de 100 mAh](../../../../docs/parts.md). Reservar un 20 % deja 80 mAh, o **2.667 mAh/día y 111.11 µA de promedio por mitad**. Es una meta de diseño. Aún no hay medidas de esta controladora.

| Perfil de 24 h | Escritura 4 h | Pausa BLE 4 h | Sueño 16 h | Total diario | Margen |
|---|---:|---:|---:|---:|---:|
| Izquierda, central | 450 µA | 100 µA | 10 µA | 2.360 mAh | 307 µAh |
| Derecha, periférica | 320 µA | 70 µA | 10 µA | 1.720 mAh | 947 µAh |

Cada cifra de corriente es un límite propuesto en la batería, con radio, pantalla y regulación incluidas. Las horas son acumuladas en el día. Los perfiles actuales de Flan pasan a inactividad a los 30 s y a sueño a los 15 min. Medir ambos intervalos, incluidos los despertares. La mitad que primero agota su presupuesto limita al conjunto.

**Un accesorio puede dominar el consumo.** En el escenario de la izquierda, sumar 100 µA continuos cuesta 2.4 mAh/día y excede el margen. Sumar 1 mA solo diez minutos cuesta 167 µAh/día. Son ejemplos a la entrada de batería. Con ese margen y sin otras pérdidas extra cabrían 18.4 minutos diarios a 1 mA adicional. Probar primero el puntero en la derecha por su mayor margen estimado. Medir el coste en las dos mitades, incluida la retransmisión BLE a la central.

## Arquitectura propuesta

- **Núcleo.** [Raytac MDBT50Q-1MV2](https://www.tme.eu/Document/ca89adf7c649a664a86d3b9f353f04d5/MDBT50Q-1MV2-INS.pdf) con nRF52840. VDD y VDDH en V_CORE, DCCH libre. El objetivo de 3.0 V requiere validar arranque, mínimos, transitorios y compatibilidad con los periféricos. Sin LED de encendido permanente ni divisor resistivo continuo.
- **Reloj.** Las dos rutas XL1 y XL2 van a Y1 y C1/C2 por la cara inferior. Comparar LFRC sin montar esas tres piezas frente a LFXO de 32.768 kHz con ellas. [Nordic especifica](https://docs.nordicsemi.com/r/bundle/ps_nrf52840/page/clock.html) 0.70 y 0.23 µA típicos para los osciladores. Medir el efecto total con calibraciones y conexión BLE. Faltan modelo de cristal, capacitancias de carga, retorno a tierra y prueba de arranque.
- **A1, alimentación por desarrollar.** Estudiar [nPM1300](https://www.nordicsemi.com/Products/nPM1300) con un buck automático y dos interruptores alimentados desde la salida regulada. [Nordic indica](https://docs.nordicsemi.com/r/bundle/ps_npm1300/page/chapters/product_overview/doc/system_el_spec.html) 0.8 µA típicos del integrado sin carga, con un buck automático y USB desconectado. No extrapolar al teclado. Verificar configuración al arrancar, consumo de I²C y ausencia de PWM forzado en reposo.
- **Medición.** R1, R2 y R3 son puentes de 0 Ω en serie con núcleo, pantalla y expansión. Abrir el puente de la rama para instrumentarla. Los símbolos indican el sentido de alimentación previsto. La suma por ramas excluye pérdidas y consumo propio del gestor.
- **Pantalla y expansión.** Objetivo de arranque con ambas apagadas. Al suspender, detener transferencias, llevar las señales al estado seguro del periférico y evitar alimentación por GPIO o resistencias de subida. Verificar caída de tensión y corriente residual con el periférico presente. Sin alimentación, el sensor no puede despertar al teclado. El primer perfil despierta por tecla. Un perfil de despertar por movimiento tendrá presupuesto propio.
- **Carga.** En las ocho bases, J1.1 de batería pasa por SW1 antes de RAW. Con SW1 abierto la controladora queda separada de la celda. Ni carga ni lectura directa en esa posición. Con SW1 cerrado, diseñar medida de BAT_SW, estado y fallo del cargador, detección de alimentación externa y suspensión controlada. No inferir carga de un LED ni reiniciar automáticamente ante fallos. Falta dimensionar protección, polaridad, temperatura y corriente para la celda concreta. La reserva de 5 × 5 mm es un dibujo sin pads.
- **A2, USB-C por desarrollar.** Reservado el recorte nominal. Faltan receptáculo, anclajes, CC, protección, retorno y par diferencial. A1 y A2 representan funciones en el esquema y carecen de huellas. El STEP omite esos componentes.

## Interfaz con Flan

El conector J1 de **esta controladora** se inserta en U1 de la placa de teclas. Su U1 interno es la radio. Vista superior con USB arriba, dos filas de 12 a 2.54 mm, separadas 15.24 mm. Taladros de 1.00 mm y anillos de cobre de 1.50 mm de diámetro exterior. La retención depende de las piezas acopladas. Mantener en espera la compra de las tiras hasta medir una pareja física.

| Interfaz | Uso |
|---|---|
| J1 | Matriz y RESET según [mapa de firmware](../../../../docs/firmware.md). D1, D0 y D14 llegan a MOSI, SCK y CS activo alto de J2. VCC es la rama de pantalla. |
| J3, paso 1 mm | 1 GND · 2 V_AUX · 3 SDA · 4 SCL · 5 IRQ · 6 SCK · 7 MOSI · 8 MISO · 9 CS · 10 GND |
| J4, paso 1.27 mm | 1 V_CORE de referencia · 2 SWDIO · 3 SWCLK · 4 RESET · 5 GND |

J3 y J4 son pads de prueba, accesibles retirando la pantalla. No hay conector universal definido. Para un touchpad se reserva I²C e IRQ, para un trackball SPI e IRQ. El mismo puerto podría salir por una placa adaptadora que reemplace el display o por un flex lateral para conservarlo. Falta validar altura, retención, alimentación y controladores de cada sensor. Intercambiar sin USB ni batería.

**Firmware pendiente.** Crear una [placa ZMK](https://zmk.dev/docs/hardware-integration/new-board) propia, conservar la matriz, configurar P0.09 y P0.10 como GPIO y P0.18 como RESET, y validar arranque por SWD. Resolver los recursos de SPI/I²C del display, gestor y sensor antes de habilitar [punteros](https://zmk.dev/docs/hardware-integration/pointing). El mapa actual usa SPI0 para el display y desactiva I²C0. No dar por válido el binario de nice!nano.

## Pruebas locales del 12 de diciembre de 2026

- **KiCad 10.0.6.** ERC sin mensajes, sin discrepancias entre esquema y PCB, sin infracciones geométricas. **46 conexiones pendientes** después de trazar XL1 y XL2, incluidas las tierras de C1 y C2. El ERC evalúa los bloques declarados. Faltan sus circuitos internos.
- **Ocho bases.** En Flan36 revI, 42, 46 y 54 coinciden posiciones relativas y taladros de 24/24 contactos por lado, redes de alimentación, RESET, J2 y matriz con los archivos fuente de ZMK. GND3 queda libre en la izquierda de 46/54. No hay GPIO libre común. Sin cambios en las bases.
- **FreeCAD, Flan36 izquierdo y derecho.** STEP de KiCad alineado por el plano medio del PCB de 17.78 × 33.10 × 1 mm. La envolvente de radio de 2.10 mm encima invadiría 143.42 mm³ del display. Debajo deja 1.9862 mm a la 1570, 2.7862 mm a la 301230 y 1.10 mm a las tiras. El STEP parcial deja 0.7238 mm al display y 0.3500 mm al marco Talavera. El USB redondeado de referencia solo deja 0.1138 mm al marco. La [variación de altura de las tiras](../../../../validation/revI-u1-fit.txt) puede agotar ese margen. No hay prueba de tolerancias ni de retención física.
- **Riesgo de radio.** La exclusión de KiCad cubre 12.4 × 3.75 mm en la antena. Los dos extremos de las tiras siguen junto a ella y la batería queda debajo. No se consigue una franja libre de metal a todo lo ancho. Revisar el §2.3 de [Raytac](https://www.tme.eu/Document/ca89adf7c649a664a86d3b9f353f04d5/MDBT50Q-1MV2-INS.pdf) antes de congelar la posición. Comparar alcance, pérdida de paquetes, reconexiones y consumo dentro del case y con ambos tamaños de batería.

## Siguiente etapa y aceptación

Lucca debe resolver antena, A1, A2 y tolerancias antes de cerrar el ruteo. Exigir conectividad completa, ERC, DRC, paridad y revisión de carga antes de plantear una fabricación. Las pruebas siguientes requieren un prototipo físico apto para banco.

1. Comparar con una nice!nano funcional en la misma base, usando la misma batería comprobada, escena, tráfico de teclas, distancia y versión de ZMK. Medir ambas mitades de forma independiente.
2. Con USB desconectado, integrar corriente en la entrada de batería con un instrumento capaz de registrar picos BLE y fugas en µA. Repetir escritura, pausa, sueño y reconexión con pantalla, sin ella y con cada sensor. Incluir el teclado apagado y comprobar el primer evento tras despertar.
3. Registrar la carga diaria y las medias por estado. Contar los transitorios una sola vez. Un hueco de datos BLE es una lectura ausente. Confirmar la autonomía con ciclos reales hasta que deje de despertar. Exigir los límites anteriores sin regresión frente a la base funcional, ni pérdida de teclas o enlaces.
4. Con alimentación externa comprobar por separado presencia de batería, tensión de celda, corriente real de carga y estados de suspensión, fin y fallo. Verificar encaje y continuidad tras ciclos de extracción antes de recomendar piezas.

## Reproducir desde la raíz en macOS

Con KiCad 10 y sus bibliotecas estándar, FreeCAD y Python 3. Los archivos editables están aquí. Los informes, PDF, STEP y vistas de ambas caras se regeneran en `build/flan-u1-a0/`. Revisar el número de conexiones pendientes aunque la exportación termine bien.

```sh
a=design/proposals/pcb-v2/u1-a0
sh "$a/export.sh"
/Applications/KiCad/KiCad.app/Contents/Frameworks/Python.framework/Versions/Current/bin/python3 -B "$a/verify_pins.py"
python3 tools/freecad/run_macos.py "$a/verify_fit.py"
python3 "$a/energy.py"
python3 "$a/energy.py" --extra-izquierda 2400
```

La última simulación debe fallar por exceso diario. Al medir, pasar `--izquierda` y `--derecha` con las tres medias en µA en orden de la tabla. Usar `--extra-izquierda` o `--extra-derecha` solo para carga adicional en µAh/día aún no incluida. El código 0 indica que las cifras caben en el presupuesto, 1 que lo exceden y 2 que las entradas son inválidas.

Huellas y modelos de Raytac, cristal y pasivos de las [bibliotecas de KiCad](https://www.kicad.org/libraries/license/) bajo CC BY-SA 4.0 con excepción de diseño. Símbolos locales de interfaz y huellas J1, J3 y J4 propios.
