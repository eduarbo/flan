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
- **Reloj.** Las dos rutas XL1 y XL2 van a Y1 y C1/C2 por la cara inferior. Comparar LFRC sin montar esas tres piezas frente a LFXO de 32.768 kHz con ellas. [Nordic especifica](https://docs.nordicsemi.com/r/bundle/ps_nrf52840/page/clock.html) 0.70 y 0.23 µA típicos para los osciladores. Medir el efecto total con calibraciones y conexión BLE. Faltan modelo de cristal, cálculo de carga, revisión del retorno y prueba de arranque.
- **U2, [nPM1300 QEAA](https://docs.nordicsemi.com/r/bundle/ps_npm1300/page/chapters/hw_layout/ref_circuitry/frontpage.html).** [VSET2 a tierra por 150 kΩ](https://docs.nordicsemi.com/r/bundle/ps_npm1300/page/chapters/core_components/buck/doc/frontpage.html-output-voltage?contentId=RnDu_N7nSC0iWM3R4qoY9Q) propone 3.0 V al arranque. R4 es de 1 %. BUCK1 apagado, VSET1 a tierra, SW1 del integrado libre y VOUT1 a VSYS. BUCK2 usa L1 de 2.2 µH y alimenta VDDIO, LSIN1, LSIN2 y el núcleo. Comprobar arranque desde batería y USB. Evitar PWM forzado en reposo. Los [0.8 µA típicos del gestor](https://docs.nordicsemi.com/r/bundle/ps_npm1300/page/chapters/product_overview/doc/system_el_spec.html) con un buck automático, sin carga ni USB, excluyen los demás componentes.
- **Control.** I²C dedicado y GPIO0 del gestor para aviso. R5–R7 de 10 kΩ a 3.0 V. Una sola línea retenida a cero consumiría unos 300 µA en el lado regulado. Verificar que quedan altas en sueño y que la interrupción se atiende y libera. TP1 da acceso a SHPHLD.
- **Medición.** R1, R2 y R3 son puentes de 0 Ω en serie con núcleo, pantalla y expansión. Abrir el puente de la rama para instrumentarla. Los símbolos indican el sentido de alimentación previsto. La suma por ramas excluye pérdidas y consumo propio del gestor.
- **Pantalla y expansión.** LSOUT1 alimenta el display por R2 y LSOUT2 los accesorios por R3. Exigir arranque con ambas apagadas. Al suspender, detener transferencias, llevar las señales al estado seguro del periférico y evitar alimentación por GPIO o resistencias de subida. Verificar caída de tensión y corriente residual con el periférico presente. Sin alimentación, el sensor no puede despertar al teclado. El primer perfil despierta por tecla. Un perfil de despertar por movimiento tendrá presupuesto propio.
- **Batería.** En las ocho bases, J1.1 de la placa de teclas pasa por SW1 antes de RAW. Al abrir SW1 se aísla la celda. No puede cargar ni medirse desde U2 en esa posición. Con alimentación regulada, leer VDDH del micro no representa la tensión de la batería. Usar la medida de VBAT y los estados del gestor. Distinguir USB presente, carga real, fin de carga y [fallo](https://docs.nordicsemi.com/r/bundle/ps_npm1300/page/chapters/charger.html-charger_error_cond?contentId=d6ze4pfYF8paiwtQ17PTwQ).
- **Carga inhibida como requisito de firmware.** La batería de dos hilos necesita un termistor externo adherido a la celda, con dos cables a J5. Falta validar la curva NTC, su detección en circuito abierto y cortocircuito, la protección de celda, la polaridad, el límite de entrada y el perfil térmico y de carga. La protección contra polaridad inversa no está implementada. No puentear el termistor ni habilitar la carga con valores supuestos.
- **USB-C.** CC1 y CC2 llegan por separado a U2. La entrada VBUS de la radio viene de [VBUSOUT](https://docs.nordicsemi.com/r/bundle/ps_npm1300/page/vbusin.html-unique_35881163?contentId=XJp4M9g81KHtl7sj4tORmw). J6 está en la cara inferior. D+ y D− de 0.15 mm discurren por la cara inferior sobre In2.Cu, salvo el cruce de D+ junto al conector. Faltan impedancia con el apilado real, retorno del cruce, comparación de longitudes desde cada orientación, ESD D1–D4 y protección de entrada.
- **Referencia sin resolver.** Huella propia según el [plano 918-418K2023S40033, revisión A0](https://datasheet.lcsc.com/datasheet/pdf/c26680a47779df2150f1403f3fec276a.pdf). El [catálogo C168688](https://www.lcsc.com/product-detail/C168688.html) identifica 918-418K2024S40000. No asumir equivalencia. Confirmar anclajes, colas, grosor de placa admisible y dibujo de la pieza entregada antes de recomendarla.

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

- **KiCad 10.0.6.** De 46 conexiones abiertas en el primer estudio a 0 tras sustituir los dos bloques provisionales y trazar las redes. ERC y DRC sin infracciones reportadas. Paridad sin diferencias. La comprobación independiente contrasta los 33 contactos de U2, las ramas, USB, las vías y la exclusión de antena. Estos controles no verifican funcionamiento ni consumo.
- **Ocho bases.** En Flan36 revI, 42, 46 y 54 coinciden posiciones relativas y taladros de 24/24 contactos por lado, redes de alimentación, RESET, J2 y matriz con los archivos fuente de ZMK. GND3 queda libre en la izquierda de 46/54. No hay GPIO libre común. Sin cambios en las bases.
- **FreeCAD, ambos lados de los cuatro modelos.** El STEP de 17.78 × 33.10 mm conserva la cara de apoyo de la controladora. Coinciden las posiciones de los 24 postes. La envolvente de la radio debajo deja 1.986 mm a la 1570, 2.786 mm a la 301230 y 1.10 mm a las tiras. U2 y J6 son envolventes hechas a partir de planos. Los modelos no acreditan fuerza de retención, continuidad, recorrido del conector, rigidez ni tolerancias de soldadura.
- **Pantalla.** Con 0.80 mm de PCB el margen era 0.274 mm nominal y 0.020 mm al sumar solo los 0.254 mm de [variación de altura de BBL-E](../../../../validation/revI-u1-fit.txt). Un PCB 0.10 mm más grueso podía tocarla. Con **0.60 mm** quedan 0.474 mm nominales y **0.120 mm** contando ambas variaciones a la vez. Se probaron también 24 uniones de soldadura de 0.50 mm sobre la placa. Faltan dispersión del socket, deformación, pantalla, componentes y ensayos de esfuerzo al insertar y retirar el cable.
- **Paso del cable.** El metal de 8.28 × 2.43 mm pasa en la posición nominal. El plástico de 12.35 × 6.50 mm invade 32.953 mm³ del marco Talavera y 25.788 mm³ de la base Color rim en la simulación a tope. Se supuso radio de esquina de 1.25 mm. Referencias de [USB-IF para la clavija](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf) y [la cubierta](https://www.usb.org/sites/default/files/USB_Type-C_Compliance_Document_rev_1_2.pdf). Las copias STEP con rebaje dejan **0.350 mm** de separación mínima al reabrirlas en tres posiciones de altura de la tira (−0.254, 0, +0.254 mm). Validar con cables reales y comprobar la resistencia del borde. Los originales siguen intactos.
- **Riesgo de radio.** La exclusión de KiCad cubre 12.4 × 3.75 mm en la antena. Los dos extremos de las tiras siguen junto a ella y la batería queda debajo. No se consigue una franja libre de metal a todo lo ancho. Revisar el §2.3 de [Raytac](https://www.tme.eu/Document/ca89adf7c649a664a86d3b9f353f04d5/MDBT50Q-1MV2-INS.pdf) antes de congelar la posición. Comparar alcance, pérdida de paquetes, reconexiones y consumo dentro del case y con ambos tamaños de batería.

## Fabricación pendiente

- Cuatro capas para conservar una referencia de masa interior bajo USB. In2.Cu queda sin pistas. Se presupone cobre de hasta 1 oz. [JLCPCB admite 0.6 mm en cuatro capas](https://jlcpcb.com/features/4-layer-pcb). Sus [capacidades publicadas](https://jlcpcb.com/capabilities/Capabilities?type=1) indican ±0.10 mm de espesor por debajo de 1 mm y recargo por vías de taladro 0.20 mm con diámetro inferior a 0.45 mm. Se usaron 94 vías de 0.45/0.20 mm. Sin cotización ni revisión del fabricante.
- [Reglas locales](Flan-U1-A0.kicad_dru) de 0.15 mm entre pistas, 0.125 mm a vías y 0.10 mm entre vías. Pista mínima de 0.10 mm. Entre vías, el anillo de 0.125 mm más la separación deja al menos 0.225 mm del taladro al cobre. En J1, el anillo de 0.25 mm asegura al menos 0.375 mm desde su taladro al cobre de otra vía. Las reglas son específicas de esta geometría. Revisar máscara, metalización, ranuras y montaje a doble cara.
- Huella QEAA contrastada con el [diseño de referencia 1.2 de Nordic](https://nsscprodmedia.blob.core.windows.net/prod/software-and-other-downloads/reference-layouts/npm1300/qfn/npm1300-qeaa-reference-layout-1_2.zip). Paso 0.50 mm, contactos de 0.30 × 0.85 mm y pad central de 3.50 mm. Revisar pasta, disipación y vías de masa, lazo de conmutación, sección de pistas de alimentación y caída máxima. Calificar L1, su saturación y resistencia, capacidad efectiva de los condensadores y estabilidad con cargas reales.

## Siguiente etapa y aceptación

Lucca debe resolver las referencias y protecciones pendientes, la antena, el apilado y la configuración segura del gestor. Repetir ERC, DRC, paridad y encaje después de cada cambio. Las pruebas siguientes requieren un prototipo apto para banco.

1. Comparar con una nice!nano funcional en la misma base, usando la misma batería comprobada, escena, tráfico de teclas, distancia y versión de ZMK. Medir ambas mitades de forma independiente.
2. Con USB desconectado, integrar corriente en la entrada de batería con un instrumento capaz de registrar picos BLE y fugas en µA. Repetir escritura, pausa, sueño y reconexión con pantalla, sin ella y con cada sensor. Incluir el teclado apagado y comprobar el primer evento tras despertar.
3. Registrar la carga diaria y las medias por estado. Contar los transitorios una sola vez. Un hueco de datos BLE es una lectura ausente. Confirmar la autonomía con ciclos reales hasta que deje de despertar. Exigir los límites anteriores sin regresión frente a la base funcional, ni pérdida de teclas o enlaces.
4. Con alimentación externa comprobar por separado presencia de batería, tensión de celda, corriente real de carga y estados de suspensión, fin y fallo. Verificar encaje y continuidad tras ciclos de extracción antes de recomendar piezas.

## Reproducir desde la raíz en macOS

Con KiCad 10 y sus bibliotecas estándar, FreeCAD y Python 3. Los archivos editables están aquí. Los informes, PDF, STEP y vistas de ambas caras se regeneran en `build/flan-u1-a0/`. La exportación falla con conexiones abiertas. Los STEP de base y marco con rebaje se generan por separado. La prueba usa Flan36 por defecto. Para las otras tallas se pueden pasar los documentos de la [validación de U1](../../../../validation/revI-u1-fit.txt) como argumentos.

```sh
a=design/proposals/pcb-v2/u1-a0
sh "$a/export.sh"
/Applications/KiCad/KiCad.app/Contents/Frameworks/Python.framework/Versions/Current/bin/python3 -B "$a/verify_pins.py"
python3 tools/freecad/run_macos.py "$a/verify_fit.py"
# Con los tres documentos adicionales de la validación de U1
python3 tools/freecad/run_macos.py "$a/verify_fit.py" build/U1/Flan42.FCStd build/U1/Flan46.FCStd build/U1/Flan54.FCStd
python3 "$a/energy.py"
python3 "$a/energy.py" --extra-izquierda 2400
```

La última simulación debe fallar por exceso diario. Al medir, pasar `--izquierda` y `--derecha` con las tres medias en µA en orden de la tabla. Usar `--extra-izquierda` o `--extra-derecha` solo para carga adicional en µAh/día aún no incluida. El código 0 indica que las cifras caben en el presupuesto, 1 que lo exceden y 2 que las entradas son inválidas.

Huellas y modelos de Raytac, cristal, diodos, punto de prueba y pasivos de las [bibliotecas de KiCad](https://www.kicad.org/libraries/license/) bajo CC BY-SA 4.0 con excepción de diseño. Símbolos locales de interfaz y huellas propias de U2, J1 y J3–J6. Las envolventes de U2 y J6 se regeneran con el exportador.
