# Flan U1 · A0

**Estudio local en KiCad 10. No fabricar ni alimentar.** Conserva los 24 contactos del teclado. Permite estudiar una controladora nueva sin cambiar las placas de teclas ni reutilizar pines de la matriz. La eficiencia energética es requisito de aceptación en ambas mitades, también con accesorios.

[Abrir proyecto](Flan-U1-A0.kicad_pro) · [Esquema](Flan-U1-A0.kicad_sch) · [PCB](Flan-U1-A0.kicad_pcb) · [Firmware de banco](firmware/README.md) · [Antecedentes de v2](../notes.md)

Para explorar el montaje, abrir `build/flan-u1-a0/Flan36-U1-A0.FCStd` después de reproducir la prueba. Hay 17 objetos por lado. La pantalla, el marco y la base están ocultos al abrir. Ocultar U1 permite ver la película del sensor, el retenedor y el par corto de estudio. El apoyo es el nominal. La mitad derecha se desplazó 125 mm solo en esta vista para separar ambas placas. Las teclas y los demás componentes ajenos a este corte no se incluyen.

## Presupuesto de energía

Objetivo de diseño de **30 días por mitad** con la [PKCELL LP401230 con PCM](https://cdn-shop.adafruit.com/product-files/1570/1570datasheet.pdf#page=2). Se presupuestan los 95 mAh mínimos de fábrica y un 20 % de reserva. Quedan 76 mAh, **2.533 mAh/día o 105.56 µA de promedio**. La ficha mide hasta 3.0 V. Hay que verificar la capacidad útil hasta el corte de Flan a 3.3 V. Ninguna cifra de autonomía está medida en esta controladora.

| Perfil de 24 h | Escritura 4 h | Pausa BLE 4 h | Sueño 16 h | Total diario | Margen |
|---|---:|---:|---:|---:|---:|
| Izquierda, central | 450 µA | 100 µA | 10 µA | 2.360 mAh | 173 µAh |
| Derecha, periférica | 320 µA | 70 µA | 10 µA | 1.720 mAh | 813 µAh |

Cada cifra de corriente es un límite propuesto en la batería, con radio, pantalla y regulación incluidas. Las horas son acumuladas en el día. Los perfiles actuales de Flan pasan a inactividad a los 30 s y a sueño a los 15 min. Medir ambos intervalos, incluidos los despertares. La mitad que primero agota su presupuesto limita al conjunto.

**La izquierda limita la autonomía estimada.** El margen diario equivale a 7.22 µA continuos a la izquierda y 33.89 µA a la derecha. Con el perfil propuesto hacen falta 70.8 y 51.6 mAh útiles respectivamente para 30 días. Medir por separado las dos mitades, con el mismo uso.

Un accesorio de 100 µA continuos suma 2.4 mAh/día. Solo diez minutos diarios a 1 mA añaden 167 µAh, casi todo el margen de la izquierda con 95 mAh. Probar primero el puntero en la derecha. Medir el coste en ambas mitades, incluida la retransmisión BLE a la central.

## Arquitectura propuesta

- **Núcleo.** [Raytac MDBT50Q-1MV2](https://www.tme.eu/Document/ca89adf7c649a664a86d3b9f353f04d5/MDBT50Q-1MV2-INS.pdf) con nRF52840. VDD y VDDH en V_CORE, DCCH libre. El objetivo de 3.0 V requiere validar arranque, mínimos, transitorios y compatibilidad con los periféricos. Sin LED de encendido permanente ni divisor resistivo continuo.
- **Reloj.** Las dos rutas XL1 y XL2 van a Y1 y C1/C2 por la cara inferior. Comparar LFRC sin montar esas tres piezas frente a LFXO de 32.768 kHz con ellas. [Nordic especifica](https://docs.nordicsemi.com/r/bundle/ps_nrf52840/page/clock.html) 0.70 y 0.23 µA típicos para los osciladores. Medir el efecto total con calibraciones y conexión BLE. Faltan modelo de cristal, cálculo de carga, revisión del retorno y prueba de arranque.
- **U2, [nPM1304-QEAA](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/hw_layout/pegasus_ref_circuitry/frontpage.html).** VSET2 a tierra por R4 de 150 kΩ al 1 % selecciona 3.0 V. BUCK1 apagado, VSET1 a tierra, SW1 del integrado libre y VOUT1 a VSYS. BUCK2 usa L1 de 2.2 µH y alimenta VDDIO, LSIN1, LSIN2 y el núcleo. Confirmar arranque desde batería y USB. Un buck en modo automático sin carga ni USB consume [0.8 µA típicos frente a 4 mA en PWM forzado a 1.8 V](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/product_overview.html). Es el consumo del gestor en condiciones de ficha. No incluye la radio ni la pantalla. Exigir modo automático en reposo.
- **Control.** I²C dedicado y GPIO0 del gestor para aviso. R5–R7 de 10 kΩ a 3.0 V. Una sola línea retenida a cero consumiría unos 300 µA en el lado regulado. Verificar que quedan altas en sueño y que la interrupción se atiende y libera. TP1 da acceso a SHPHLD.
- **Medición.** R1, R2 y R3 son puentes de 0 Ω en serie con núcleo, pantalla y expansión. Abrir el puente de la rama para instrumentarla. Los símbolos indican el sentido de alimentación previsto. La suma por ramas excluye pérdidas y consumo propio del gestor.
- **Pantalla y expansión.** LSOUT1 alimenta el display por R2 y LSOUT2 los accesorios por R3. Exigir arranque con ambas apagadas. Al suspender, detener transferencias, llevar las señales al estado seguro del periférico y evitar alimentación por GPIO o resistencias de subida. Verificar caída de tensión y corriente residual con el periférico presente. Sin alimentación, el sensor no puede despertar al teclado. El primer perfil despierta por tecla. Un perfil de despertar por movimiento tendrá presupuesto propio.
- **Batería.** En las ocho bases, J1.1 de la placa de teclas pasa por SW1 antes de RAW. Al abrir SW1 se aísla la celda. No puede cargar ni medirse desde U2 en esa posición. Con alimentación regulada, leer VDDH del micro no representa la tensión de la batería. Usar la medida de VBAT y los estados del gestor. Distinguir USB presente, carga real, fin de carga y [fallo](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/charger.html).
- **Carga deshabilitada.** La referencia anterior, [nPM1300](https://docs.nordicsemi.com/r/bundle/ps_npm1300/page/chapters/charger.html-charging-current?contentId=ibrDTuARtm2siBuqwX2adw), partía de 32 mA y terminaba al 10 o 20 %. El [nPM1304](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/charger.html) admite 4–100 mA en incrementos de 0.5 mA y terminación del 5 o 10 %. Puede representar 21 mA y 1.05 mA nominales sin cambiar el ruteo. Su registro de corriente es distinto. No intercambiar configuraciones ni deducir del pinout que ambos son equivalentes.
- **Seguridad.** Falta protección ante polaridad inversa. El conector de la base debe recibir el positivo en J1.1 y el retorno en J1.2. La ficha muestra un PH de dos vías con una anotación de inversión. Verificar el conjunto preterminado real, incluida la correspondencia por contacto en las dos mitades. El color y la forma del conector son insuficientes.
- **USB-C.** CC1 y CC2 llegan por separado a U2. La entrada VBUS de la radio viene de [VBUSOUT](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/vbusin.html). J6 está en la cara inferior. D+ y D− de 0.15 mm van por esa cara sobre In2.Cu, salvo el cruce de D+ junto al conector. La primera revisión omitía las resistencias de datos y usaba 4.7 µF en C13. Se añadieron R8 y R9 de 27 Ω y se subió C13 a 10 µF según [Raytac §8.3](https://atta.szlcsc.com/upload/public/pdf/source/20230606/35774BD2C96BA53AFB7E2DA8EC789E8F.pdf#page=40). C4 conserva 1 µF en VBUSOUT según el circuito de Nordic. Validar el transitorio con esta alimentación intermedia, impedancia y retorno con el apilado real y señal en ambas orientaciones.
- **Componentes provisionales.** D1–D4 comparten la referencia [PESD5V5C1BL](https://assets.nexperia.com/documents/data-sheet/PESD5V5C1BL.pdf) para CC1, CC2 y los dos datos. L1 usa [DFE201610P-2R2M=P2](https://static.chipdip.ru/lib/007/DOC044007275.pdf) de 2.2 µH ±20 %, con resistencia máxima de 0.168 Ω. Pendientes la prueba ESD y la protección de entrada. No es una lista de compra.
- **Referencia sin resolver.** Huella propia según el [plano 918-418K2023S40033, revisión A0](https://datasheet.lcsc.com/datasheet/pdf/c26680a47779df2150f1403f3fec276a.pdf). El [catálogo C168688](https://www.lcsc.com/product-detail/C168688.html) identifica 918-418K2024S40000. El [segundo plano localizado](https://static.chipdip.ru/lib/593/DOC042593762.pdf) también lleva 2023 en el cajetín. La abertura de 9.16 mm frente al cuerpo nominal de 8.94 mm deja solo 0.11 mm por lado. No asumir equivalencia. Confirmar anclajes, colas, grosor de placa admisible y dibujo de la pieza entregada antes de recomendarla.

## Batería de referencia y límites

La selección para A0 es la **PKCELL LP401230 de 3.7 V con protección 1S**, documento QA.S.0228 edición A. [Adafruit 1570](https://www.adafruit.com/product/1570) enlaza esa ficha pero anuncia 100 mAh, 11.5 × 31 × 3.8 mm y cables de 105 mm. El [plano de PKCELL, pág. 5](https://cdn-shop.adafruit.com/product-files/1570/1570datasheet.pdf#page=5) indica 105 mAh, 12 ±0.3 × 30 ±2 × 4 ±0.3 mm y cables de 100 mm. La selección es de ingeniería. El paquete de venta aún no queda calificado para este montaje.

- **Perfil para el banco.** La [pág. 2 de la ficha](https://cdn-shop.adafruit.com/product-files/1570/1570datasheet.pdf#page=2) especifica CC de 0.2 C (21 mA), CV de 4.2 V, fin a 0.01 C (1.05 mA), carga de 0 a 45 °C y descarga continua máxima de 1 C (105 mA). Para dimensionar el equipo usar siempre el dato del lote verificado. Comprobar margen por tolerancia, temporizador, VBUS, picos de radio y corriente conjunta con el puntero. Los valores nominales de la ficha no autorizan la carga.
- **Protección térmica.** En J5 se propone una [SEMITEC 103JT-025](https://www.semitec-global.com/uploads/2022/01/P9-JT-Thermistor.pdf) de película, 10 kΩ a 25 °C y B25/85 de 3435 K, ambos ±1 %. De la tabla R50 = 4.147 kΩ se infiere B25/50 ≈ 3392 K, cerca de los [3380 K de Nordic](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/charger.html). Calibrar la curva completa con tolerancias y retardo. La zona tibia predeterminada de Nordic llega a 60 °C y excede el máximo de la celda. Requerir inhibición con margen dentro de 0–45 °C, sensor abierto, en corto o sin contacto térmico. Nada de puentes ni reintento automático.
- **Encaje.** El [ensayo de FreeCAD](battery_fit.py) usa 12.3 × 32 × 4.3 mm antes del envejecimiento. La envolvente máxima invade 12.279 mm³ del retenedor original. Se desplazó el centro 0.275 mm hacia la salida y se modificaron cuna y retenedor en copias. Se reservan 26 × 4.1 × 0.6 mm para película y fijación en la cara superior. Quedan 0.10 mm a cada lado de la abertura, 0.125 mm a los topes, 1.232 mm a la U1 baja y 0.692 mm entre película y U1. Son holguras geométricas estrechas. Faltan aislamiento de bordes, tolerancia de impresión, holgura por hinchamiento, los terminales hasta J5 y la sujeción de un paquete más pequeño. No comprimir la celda.
- **Cables.** El segundo conductor almacenado sobre la celda en revI invade 5.493 mm³ de la controladora nueva en posición nominal. La alternativa usa un rebaje abierto por abajo en el soporte de pantalla y simula un par corto preterminado de Ø0.70 mm con recorridos de 18.75 y 17.70 mm y radios de 1.4 mm. Se comprueban ambos extremos y el paso junto a J2. Son recorridos geométricos sin holgura de servicio. No corresponden a los cables comerciales de 100 o 105 mm. Se necesita un conjunto terminado de origen con sección, flexión, aislamiento, longitud útil y polaridad comprobados, o rediseñar el alojamiento del sobrante. No cortar los cables de una batería.
- **Soporte.** La U1 baja 0.254 mm respecto al montaje nominal en el extremo inferior simulado de las tiras. El apoyo original impediría ese desplazamiento. La copia de apoyo bajo reduce los topes solo para ese caso. Falta medir la altura asentada real y confirmar que la placa no queda en flexión.

## Interfaz con Flan

El conector J1 de **esta controladora** se inserta en U1 de la placa de teclas. Su U1 interno es la radio. Vista superior con USB arriba, dos filas de 12 a 2.54 mm, separadas 15.24 mm. Taladros de 1.00 mm y anillos de cobre de 1.50 mm de diámetro exterior. La retención depende de las piezas acopladas. Mantener en espera la compra de las tiras hasta medir una pareja física.

| Interfaz | Uso |
|---|---|
| J1 | Matriz y RESET según [mapa de firmware](../../../../docs/firmware.md). D1, D0 y D14 llegan a MOSI, SCK y CS activo alto de J2. VCC es la rama de pantalla. |
| J3, paso 1 mm | 1 GND · 2 V_AUX · 3 SDA · 4 SCL · 5 IRQ · 6 SCK · 7 MOSI · 8 MISO · 9 CS · 10 GND |
| J4, paso 1.27 mm | 1 V_CORE de referencia · 2 SWDIO · 3 SWCLK · 4 RESET · 5 GND |

J3 y J4 son pads de prueba, accesibles retirando la pantalla. No hay conector universal definido. Para un touchpad se reserva I²C e IRQ, para un trackball SPI e IRQ. El mismo puerto podría salir por una placa adaptadora que reemplace el display o por un flex lateral para conservarlo. Falta validar altura, retención, alimentación y controladores de cada sensor. Intercambiar sin USB ni batería.

**[Firmware ZMK de banco](firmware/README.md).** La placa flan_u1 conserva la matriz, usa P0.09 y P0.10 como GPIO y P0.18 como RESET. La pantalla usa SPI0 y el gestor usa TWIM1. La expansión queda apagada. Antes de habilitar [punteros](https://zmk.dev/docs/hardware-integration/pointing) faltan las pruebas de consumo, los controladores y la validación de recursos. No grabar el firmware de nice!nano en esta placa.

## Pruebas locales del 12 de diciembre de 2026

- **KiCad 10.0.6.** De 46 conexiones abiertas en el primer estudio a 0 tras sustituir los dos bloques provisionales y trazar las redes. ERC y DRC sin infracciones reportadas. Paridad sin diferencias. La comprobación independiente contrasta los 33 contactos de U2, las ramas, USB, las vías y la exclusión de antena. Estos controles no verifican funcionamiento ni consumo.
- **Ocho bases.** En Flan36 revI, 42, 46 y 54 coinciden posiciones relativas y taladros de 24/24 contactos por lado, redes de alimentación, RESET, J2 y matriz con los archivos fuente de ZMK. GND3 queda libre en la izquierda de 46/54. No hay GPIO libre común. Sin cambios en las bases.
- **FreeCAD, ambos lados de los cuatro modelos.** El STEP de 17.78 × 33.10 mm conserva la cara de apoyo de la controladora. Coinciden las posiciones de los 24 postes. La envolvente de la radio debajo deja 1.986 mm a la 1570, 2.786 mm a la 301230 y 1.10 mm a las tiras. U2 y J6 son envolventes hechas a partir de planos. Los modelos no acreditan fuerza de retención, continuidad, recorrido del conector, rigidez ni tolerancias de soldadura.
- **Pantalla.** Con 0.80 mm de PCB el margen era 0.274 mm nominal y 0.020 mm al sumar solo los 0.254 mm de [variación de altura de BBL-E](../../../../validation/revI-u1-fit.txt). Un PCB 0.10 mm más grueso podía tocarla. Con **0.60 mm** quedan 0.474 mm nominales y **0.120 mm** contando ambas variaciones a la vez. Se probaron también 24 uniones de soldadura de 0.50 mm sobre la placa. Faltan dispersión del socket, deformación, pantalla, componentes y ensayos de esfuerzo al insertar y retirar el cable.
- **Paso del cable.** El metal de 8.28 × 2.43 mm pasa en la posición nominal. El plástico de 12.35 × 6.50 mm invade 32.953 mm³ del marco Talavera y 25.788 mm³ de la base Color rim en la simulación a tope. Se supuso radio de esquina de 1.25 mm. Referencias de [USB-IF para la clavija](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf) y [la cubierta](https://www.usb.org/sites/default/files/USB_Type-C_Compliance_Document_rev_1_2.pdf). Las copias STEP con rebaje dejan **0.350 mm** de separación mínima al reabrirlas en tres posiciones de altura de la tira (−0.254, 0, +0.254 mm). Validar con cables reales y comprobar la resistencia del borde. Los originales siguen intactos.
- **Radio.** La exclusión original de 3.75 mm no cubría los 3.80 mm de antena. El área nueva de 12.59 × 4.20 mm bloquea pistas, pads, vías y rellenos en las cuatro capas hasta el borde. La proyección de los 10.50 × 3.80 mm de antena sobre las ocho bases está libre de cobre según la comprobación geométrica. Las tiras metálicas siguen a los lados y la batería debajo. Comparar alcance, pérdidas, reconexiones y consumo en el case con ambos tamaños de batería según [Raytac §2.3](https://atta.szlcsc.com/upload/public/pdf/source/20230606/35774BD2C96BA53AFB7E2DA8EC789E8F.pdf#page=12).
- **Firmware.** 16 compilaciones con RC para las ocho bases con y sin pantalla, más dos de Flan36 con cristal externo para comparar. Pasaron la comprobación de árboles de dispositivos y ELF y las 35 inyecciones de fallo de bus en el modelo local. Aún falta ejecutar el código en hardware.

## Fabricación pendiente

- Cuatro capas para conservar una referencia de masa interior bajo USB. In2.Cu queda sin pistas. Se presupone cobre de hasta 1 oz. [JLCPCB admite 0.6 mm en cuatro capas](https://jlcpcb.com/features/4-layer-pcb). Sus [capacidades publicadas](https://jlcpcb.com/capabilities/Capabilities?type=1) indican ±0.10 mm de espesor por debajo de 1 mm y recargo por vías de taladro 0.20 mm con diámetro inferior a 0.45 mm. Se usaron 94 vías de 0.45/0.20 mm. Sin cotización ni revisión del fabricante.
- [Reglas locales](Flan-U1-A0.kicad_dru) de 0.15 mm entre pistas, 0.125 mm a vías y 0.10 mm entre vías. Pista mínima de 0.10 mm. Entre vías, el anillo de 0.125 mm más la separación deja al menos 0.225 mm del taladro al cobre. En J1, el anillo de 0.25 mm asegura al menos 0.375 mm desde su taladro al cobre de otra vía. Las reglas son específicas de esta geometría. Revisar máscara, metalización, ranuras y montaje a doble cara.
- Huella QEAA contrastada contra la [referencia de Nordic 1.0](https://www.nordicsemi.com/Products/nPM1304/Development-resources). Se cotejaron **33/33 pads** con el cobre superior de config1 del [ZIP original](https://nsscprodmedia.blob.core.windows.net/prod/software-and-other-downloads/reference-layouts/npm1304/npm1304-qeaa-reference-layout-1_0.zip). Diferencia máxima de coordenadas y dimensiones de 0.0011 mm por redondeo. Paso 0.50 mm, contactos de 0.30 × 0.85 mm y centro de 3.50 mm. El control de [asignación de pines](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/pin.html) incluye la masa expuesta. Revisar pasta, disipación, vías de masa, lazo de conmutación y caída máxima. Calificar saturación de L1 y capacidad efectiva de los condensadores.

## Siguiente etapa y aceptación

**Estado parcial.** Lucca conserva los fuentes y pruebas locales. Antes de definir una versión de banco se requieren el plano inequívoco o la muestra de J6, un paquete terminado compatible con la salida de cable, las tolerancias del apilado, la revisión de radio y la protección eléctrica. La carga se mantiene deshabilitada hasta validar polaridad, protección, NTC, límites y comportamiento en fallo con instrumentación de banco. Repetir ERC, DRC, paridad y encaje después de cada cambio. Las pruebas siguientes requieren un prototipo apto para banco.

1. Comparar con una nice!nano funcional en la misma base, usando la misma batería comprobada, escena, tráfico de teclas, distancia y versión de ZMK. Medir ambas mitades de forma independiente.
2. Con USB desconectado, integrar corriente en la entrada de batería con un instrumento capaz de registrar picos BLE y fugas en µA. Repetir escritura, pausa, sueño y reconexión con pantalla, sin ella y con cada sensor. Incluir el teclado apagado y comprobar el primer evento tras despertar.
3. Registrar la carga diaria y las medias por estado. Contar los transitorios una sola vez. Un hueco de datos BLE es una lectura ausente. Confirmar la autonomía con ciclos reales hasta que deje de despertar. Exigir los límites anteriores sin regresión frente a la base funcional, ni pérdida de teclas o enlaces.
4. Con alimentación externa comprobar por separado presencia de batería, tensión de celda, corriente real de carga y estados de suspensión, fin y fallo. Verificar encaje y continuidad tras ciclos de extracción antes de recomendar piezas.

## Reproducir desde la raíz en macOS

Con KiCad 10 y sus bibliotecas estándar, FreeCAD y Python 3. Para compilar y verificar las 18 imágenes seguir [las instrucciones del firmware](firmware/README.md). Los archivos editables están aquí. Los informes, PDF, STEP y vistas de ambas caras se regeneran en `build/flan-u1-a0/`. La exportación falla con conexiones abiertas. Los STEP de base y marco con rebaje y los ocho STEP por montaje de la prueba de batería se generan por separado con los prefijos `usb-` y `pack-`. No son archivos de fabricación. La prueba usa Flan36 por defecto. Para las otras tallas se pueden pasar los documentos de la [validación de U1](../../../../validation/revI-u1-fit.txt) como argumentos.

```sh
a=design/proposals/pcb-v2/u1-a0
sh "$a/export.sh"
/Applications/KiCad/KiCad.app/Contents/Frameworks/Python.framework/Versions/Current/bin/python3 -B "$a/verify_pins.py"
python3 tools/freecad/run_macos.py "$a/verify_fit.py"
# Con los tres documentos adicionales de la validación de U1
python3 tools/freecad/run_macos.py "$a/verify_fit.py" mechanical/revI/Flan36.FCStd build/U1/Flan42.FCStd build/U1/Flan46.FCStd build/U1/Flan54.FCStd
python3 tools/freecad/run_macos.py "$a/stack.py"
python3 "$a/energy.py"
python3 "$a/energy.py" --capacidad-mah 100
python3 "$a/energy.py" --extra-izquierda 2400
```

La última simulación debe fallar por exceso diario. Al medir, pasar `--izquierda` y `--derecha` con las tres medias en µA en orden de la tabla. Usar `--extra-izquierda` o `--extra-derecha` solo para carga adicional en µAh/día aún no incluida. El código 0 indica que las cifras caben en el presupuesto, 1 que lo exceden y 2 que las entradas son inválidas.

Para procesar capturas reales, exportar seis CSV de descarga con cabecera exacta `time_us,current_ua`. El tiempo es un entero creciente en µs y la corriente es positiva en µA. Elegir el hueco máximo según el instrumento. El ejemplo admite 100 µs entre muestras. Se integra por trapecios y se informa la duración, la carga, el pico y la media de cada captura. Para proyectar un día se ponderan las medias por las horas de la tabla. Se rechazan huecos, trazas vacías o sin descarga y muestras no válidas.

```sh
python3 "$a/energy.py" --capacidad-mah 95 --max-gap-us 100 \
    --csv-izquierda izq-activa.csv izq-pausa.csv izq-sueno.csv \
    --csv-derecha der-activa.csv der-pausa.csv der-sueno.csv
```

Huellas y modelos de Raytac, cristal, diodos, punto de prueba y pasivos de las [bibliotecas de KiCad](https://www.kicad.org/libraries/license/) bajo CC BY-SA 4.0 con excepción de diseño. Símbolos locales de interfaz y huellas propias de U2, J1 y J3–J6. Las envolventes de U2 y J6 se regeneran con el exportador.
