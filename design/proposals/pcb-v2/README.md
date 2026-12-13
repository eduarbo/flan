# Flan36 V2 · Estudio modular del 13 de diciembre de 2026

**Estudio local de Lucca. Sin autorización de fabricación ni de alimentación.** Abrir `Flan36-V2.html` en el paquete local permite girar ambas mitades, alternar tres montajes y tres acabados y separar las piezas. En Touchpad se puede comparar el uso diario de dos familias de sensores. Elegir Pinnacle y «Ver flex y conector» para inspeccionar la cinta. «Ver apoyo de J3» muestra su unión con la U1. «Ver contactos sin cinta» identifica los cinco pads y marca el primero en rojo solo en el visor. La derecha permite simular también el panel de la izquierda. El visor funciona sin red.

El diseño conserva los agujeros y la matriz de Flan36 revI. Requiere un chasis nuevo para intercambiar la carcasa. El firmware V1 del teclado actual sigue separado de la [U1 A0](u1-a0/README.md). El proyecto KiCad de la placa de teclas hereda los modelos de referencia de revI. Para estudiar la U1 con el sistema térmico y el cableado se usan los sólidos específicos de A0.

## Qué se puede cambiar

| Pieza | Cómo se libera | Qué permanece colocado |
|---|---|---|
| Carcasa dividida | En «Solo carcasa», con el equipo apagado, retirar el pasador exterior y su relleno. Mantener abiertas las dos pestañas mientras se levanta la pieza de color. | Módulo, pasador interior, flex, marco, plate, teclas y electrónica. |
| Carcasa completa | Con la alimentación desconectada, liberar los seguros por arriba, extraer los dos pasadores hacia el USB y retirar módulo y rellenos. Levantar la carcasa. | Chasis, PCB, batería, switches y plate. La tapa inferior de los cables permanece en el chasis. |
| Marco Talavera | Desconectar el módulo, despejar el puente y liberar los dos clips delanteros y el trasero. La pantalla va sujeta al marco. | Plate y cinco fijaciones. El archivo histórico de imanes corresponde a otra revisión. |
| Módulo lateral | Liberar solo el pasador del lado de la electrónica y levantar el soporte sin arrastrar el cable. Sustituirlo por el relleno al dejar libre el puerto. | El pasador del otro lado retiene la carcasa. Nunca intercambiar con tensión. |
| Plate estructural | Retirar keycaps, switches de sus zócalos, marco y tornillos que sujetan el plate. Los tornillos cortos de la PCB pasan por sus huecos. | No exige desoldar los switches en este montaje hot-swap. Se conserva el plate para los cambios frecuentes de color. |

En las dos placas, [plate.py](plate.py) abrió el STEP y cruzó las ventanas de 14 × 14 mm con las mallas de Choc y KLP en sus ángulos reales. Encontró material del reborde del switch que sobresale 0.50 mm por encima de la zona sólida del plate en los 36 puestos. El plate no puede salir verticalmente dejando esos switches fijos. El [marco vigente](../../../tools/freecad/rim_frame.py) usa clips y conserva los apoyos H4 y H5.

### Cambio de color sin tocar el flex

Al levantar 3 mm la carcasa de una pieza con Pinnacle instalado, el volumen de choque con la cuna es de 36.48 mm³ en cada mitad. Para cambios frecuentes, [la alternativa dividida](theme.py) sustituye cada `*-trim` por **dos** piezas de `carcasa/dividida`. En el primer montaje se instala `*-keeper` junto a la electrónica. Después solo se intercambia `*-color`, que cubre tres lados. El marco y el lateral fijo conservan el color de base. Es una variante de V2, incompatible con el chasis revI sin modificar.

- En el visor, abrir **Solo carcasa** y recorrer los cinco pasos. «Lado USB» y «Lado del pulgar» acercan las pestañas. «Desmontaje completo» vuelve al modelo de una pieza.
- Con las pestañas cerradas, levantar 0.65 mm produce 0.504 mm³ de interferencia por tope. Con una apertura rígida de ensayo de 6° queda un paso de 0.480 mm por pestaña. Se compararon las proyecciones de las mallas durante todo el recorrido vertical libre. Quedan 0.35 mm al tramo fijo y al chasis, 1.53 mm al plate y 9.34 mm al marco. La cubierta deja 1.55 mm en X hasta los volúmenes estudiados del módulo y su cableado.
- Las cuatro muestras `probetas/test-{front,rear}-{tab,ledge}` se recortan de los sólidos reales. Emparejar las dos del mismo borde. Probar entrada, liberación, recuperación y desgaste antes del conjunto. Verificar después que ambas se mantienen abiertas durante la extracción sin cargar el flex. El visor representa las posiciones extremas. La simulación no resuelve la deformación, la resistencia ni la fatiga.

### Interfaz mecánica

Todas las cotas están en mm. X sigue a KiCad, Y se invierte en el STEP y la cara superior del PCB queda en Z 5.4. A la izquierda, el borde interior está en X 135 y el exterior en 18.25. Reflejar las fijaciones en X = 80 para la derecha. La controladora y la numeración de sus señales conservan la orientación.

- Dos orejas del chasis por lado en Y 26.5–31 y 40–44.5. Los dos ganchos del módulo ocupan Y 21.5–25.5 y 45.5–49.5. El alojamiento admite el mismo relleno si no hay módulo.
- Un pasador de sección 2.40 × 2.40 por lado, eje 3.5 hacia afuera y Z 3, con 0.25 por cara y 0.35 entre oreja y carcasa. Reservar 36 hacia el USB para extraerlo. El conjunto añade hasta 8.4 de ancho por borde sin accesorio. La extensión llega a X 184 en la izquierda, 49 más allá del chasis. Dejar ese espacio entre mitades.
- La guía recta inicial retenía verticalmente pero permitía que el pasador retrocediera. [retention.py](retention.py) añade un diente inferior. Al desplazarlo 0.35 hacia afuera no topa. A 0.70 interfiere 0.444 mm³ en ambos lados de cada mitad y en la probeta. La primera ventana quedaba oculta bajo el puente del touchpad. Ahora un calibre de Ø1.4 alcanza el diente desde arriba. La geometría permite ensayar 1.05 de liberación en el extremo. Falta comprobar la flexión real, fuerza, orientación de impresión, rotura y desgaste.
- [mechanical.py](mechanical.py) verificó los STEP reabiertos, el barrido de los pasadores rectos y cinco alturas de extracción, con las dos bases U1, las tapas, los marcos y los plates Color rim. Las teclas dejan al menos 3.44 hasta la carcasa en planta. Los volúmenes nuevos guardan 0.60 al acceso SW1, 2.21 a la zona reservada al cable USB y 0.30 a la proyección de antena. Esas distancias describen las piezas añadidas. El conector USB y la radio siguen sujetos a sus propias pruebas.
- Los módulos se apoyan a la cota inferior de la tapa de cables, Z −2.75. Si se usan patas, hay que igualar la altura real bajo el módulo. Medir balanceo, torsión del soporte, alcance del pulgar y golpes durante transporte. El imán no interviene en la sujeción.

El paquete incluye los cierres **con seguro**. Para probar primero solo el mecanismo se usan `lock-base`, `lock-sleeve` y `lock-key`. La holgura es nominal, las probetas no traen perfil de laminado. Verificar que el seguro entre sin forzar, retenga al tirar, salga al presionarlo y mantenga la retención tras cambios repetidos antes de ensayar el chasis. Rechazar cualquier contacto con interruptor, batería o cables.

## Montajes y límites eléctricos

1. **Pantalla sola.** nice!view en J2, marco Talavera y ambos rellenos. La entrada al bootloader de la nice!nano se mantiene en el reset físico.
2. **Touchpad en vez de la pantalla.** El soporte toma carga del lateral y pasa sobre el hueco. [Cirque Gen6s TM023023-1-306I](https://www.cirque.com/glidepoint-circle-trackpads/) usa I²C, seis contactos y una envolvente de referencia Ø23 × 5.05. [Pinnacle TM023023](https://www.mouser.com/pdfdocs/TM023023_SPI-I2C-PINNTrackpad_SPEC1-11.pdf#page=5) usa otro conector de 12 contactos. Su máximo sin cubierta adicional es Ø23.45 × 5.36. En el alojamiento original quedaban solo 0.075 por lado. La primera ampliación de [pinnacle.py](pinnacle.py) solo verificaba el diámetro. El visor y el ZIP usan la cuna abierta de [flex.py](flex.py), con 0.30 por lado y Z superior de 24.51 para el sensor.
3. **Trackball lateral y pantalla reubicada.** [Pimoroni PIM447](https://shop.pimoroni.com/products/trackball-breakout) ocupa 25 × 22 × 11. La bola del visor es ilustrativa. El fabricante indica 3.3 o 5 V. **No conectarlo a la salida propuesta de 3.0 V.** [display.py](display.py) gira la nice!view 90° en sentidos opuestos, abre paso a los contactos y deja 0.30 bajo el respaldo y 0.40 al espaciador y al zócalo. El módulo, el adaptador y su fijación final siguen sin calificar. El visor muestra capturas del panel de estado horizontal de prueba. La posición del área activa sobre el cristal es aproximada.

El estudio inicial de [port.py](port.py) genera el inserto de Gen6s y de la extensión y evalúa la salida desde J3. Un calibre vertical de 10.2 × 0.5 pasa por el hueco. La banda horizontal de 0.20 deja 0.25 al marco y 0.30 al soporte del touchpad. Son dos secciones de control independientes. No demuestran que se pueda doblar el flex, soldarlo ni aliviar la tracción. Faltan el retorno J2 de la pantalla desplazada, el adaptador Gen6s y las pruebas físicas de ambos montajes.

### Asignación y alimentación

[mate.py](mate.py) coteja las dos placas generadas y el KiCad de U1 A0. Ambos campos de 24 contactos coinciden y la zona de exclusión de antena sigue libre de cobre de la placa de teclas. Los diez pads de J3 miden 0.6 × 1.2, paso 1.0, Y 25.60 y centro X 122.8 / 37.2. **Son pads de prueba.** El pin 1 está en el extremo de menor X en ambas mitades.

| J3 | Función | Recurso A0 |
|---|---|---|
| 1 y 10 | GND | Retorno |
| 2 | V_AUX | LSOUT2 a través de R3, apagada |
| 3, 4, 5 | SDA, SCL, IRQ | P0.14, P0.16, P0.15 |
| 6, 7, 8, 9 | SCK, MOSI, MISO, CS | P0.19, P0.21, P0.23, P0.25 |

El FFC de cada sensor exige su propio adaptador. La interfaz común en esta etapa es mecánica. Para el adaptador eléctrico hay que verificar identificación, orientación del contacto 1, tensión, resistencias de bus, estado al desconectar y ausencia de retorno por GPIO. J2 conserva su propia rama. Los datos de batería y la protección de polaridad estudiada provienen de la U1 A0. Con nice!nano se mantienen las limitaciones de revI.

La pantalla original y TWIM0 comparten 0x40003000 en el árbol del nRF52840 fijado en el repositorio. [buses.py](buses.py) probó SPIM2 para el panel en 0x40023000, TWIM1 para el gestor y TWIM0 para el puerto. No cambia la placa ni el firmware en uso. En las dos compilaciones ARM de banco, con RC, el incremento frente al panel A0 fue de 212 bytes de imagen por lado. Se ocuparon 74 456 bytes de RAM a la izquierda y 61 884 a la derecha. Se verificaron los símbolos de bajo consumo. Esta referencia inicial precede al ensayo de Pinnacle y deja AUX apagada. Se descartan los binarios al terminar.

### Flex de Pinnacle

**Solo estudio, sin alimentación.** El candidato es [Cirque TM023023-2023-000, Pinnacle I²C sin cubierta](https://www.mouser.com/pdfdocs/TM023023_SPI-I2C-PINNTrackpad_SPEC1-11.pdf#page=8). No intercambiar con Gen6s. [El dibujo de Molex SD-78127-001](https://4donline.ihs.com/images/VipMasterIC/IC/MOLE/MOLE-S-A0000325714/MOLE-S-A0000325714-1.pdf?hkey=6D3A4C79FDBF58556ACFDE234799DDF0#page=2) corresponde al conector vertical 78127-1128. La entrada de doce vías usa paso 0.50 y ancho de cinta 6.50 ±0.07. El extremo de estudio tiene contactos de 0.35 × 3.08, radio de esquina 0.30, espesor final 0.30 y refuerzo de 4.25. En el sólido se conservan esquinas cuadradas como límite exterior.

| Pad de U1 | J1 del sensor | Señal |
|---|---|---|
| J3.1 | 11 | GND |
| J3.2 | 12 | V_AUX |
| J3.3 | 10 | SDA |
| J3.4 | 9 | SCL |
| J3.5 | 4 | DR, interrupción activa en alto |

- [El trazado](flex_pcb.py) genera dos variantes. Las dos placas conservan la misma orientación aunque la carcasa vaya reflejada. J3.1 queda en X menor y se supone J1.1 en X mayor con la cara sensible arriba y el conector hacia Y creciente. La cara de cobre quedaría hacia Y creciente al subir. Verificar en frío la numeración, cara, giro, continuidad de las cinco vías, aislamiento y ausencia de uniones a los otros siete contactos. Una cinta invertida puede cruzar alimentación y señal.
- Una sola cara con cobre, 27 tramos de 0.15 y 21 pads por lado. Reglas del estudio de 0.12 entre conductores y al borde. Las dos placas reabiertas coinciden con J3 en U1. KiCad encontró cero infracciones y cero conexiones abiertas. R1 y R2 de 4.7 kΩ hacia V_AUX sobre zona reforzada, 0603 para SDA y 0805 para SCL. Es un punto de partida según la [integración I²C](https://beekeeb.com/cirque-trackpad-i2c-on-corne-keyboard/). Confirmar resistencias presentes, capacidad de línea, tiempos de subida y fugas reales.
- [Geometría común](flex_geometry.py) de 21.85743 de desarrollo nominal, película de 0.10 y tres curvas estáticas de radio 1.10. El centro del sensor queda en X 126.30 o 33.70, Y 28.95. La entrada en Y 36.15 y la penetración de 2.70 son **hipótesis**. El dibujo no fija la posición exacta del conector montado. El plano medio de la película se situó en Y 36.16 para centrar el extremo reforzado. La galga deja 0.06 al terminal. Del flex al núcleo STEP quedan 0.095. Al incluir la cara superior nominal de la placa terminada de 0.80 quedan 0.05 en J3. Son márgenes nominales sin acumulación de tolerancias.
- El inserto anterior invadía la cinta en 0.9182 mm³ y se trababa con el marco al levantarlo. Un apoyo periférico deja libre el conector. La nueva guía abierta sale **con** el marco, la cinta queda en J3. El [barrido](flex.py) comprueba siete alturas para retirar cuna y conector y el paso del marco y la guía frente a la proyección de la cinta. Quedan como mínimo 0.30 y 0.45 respectivamente en los dos lados. El estudio anterior desplazaba U1 y cinta juntos ±0.354 sin cotejar J1 fijo. Al subir 0.354, el extremo invadía el fondo del conector en 0.2613 mm³. Reducir 0.20 la altura final y aumentar 0.01 el tramo horizontal eliminó esa interferencia en CAD.
- El extremo de ancho máximo 6.57 y espesor nominal 0.30 pasó en ocho combinaciones de X e Y ±0.03 y Z ±0.354. Quedan al menos 0.03 de paso y entre 2.346 y 3.054 de penetración en ese modelo rígido. Falta cotejar la zona real de contacto y la presión. El cálculo no modela flexión ni esfuerzo.
- La primera cuna invadía la proyección de antena y su puente bloqueaba la liberación del pasador. Mover el centro 3.05 hacia el USB y acortar el puente despejó ambos. El diseño reserva el acceso de una punta de Ø1.4 y deja 0.25 hasta la zona reservada de antena, 1.95 alrededor del útil y al menos 1.00 hasta las teclas con las pestañas del aro separadas. El cálculo solo comprueba geometría. Hay que ensayar radio con el dedo sobre el sensor.
- El [montaje en dos piezas de Cirque](https://www.mouser.com/pdfdocs/TM023023_SPI-I2C-PINNTrackpad_SPEC1-11.pdf#page=12) orienta el ensayo. El aro anterior de Ø21.2 tapaba parte de la [zona activa de Ø21.6](https://www.mouser.com/pdfdocs/TM023023_SPI-I2C-PINNTrackpad_SPEC1-11.pdf#page=6). La ventana ahora mide Ø22.70. En la cuna de Ø23.85, con un disco de Ø22.95 a 23.45, quedan al menos 0.10 delante de la zona activa si se desplaza hasta el borde. Con el disco mínimo centrado, el aro solapa solo 0.125 por lado. Sus pestañas se separan hacia fuera para retirarlo. En CAD, al subir 0.35 el sensor topa con el aro y al subir 0.60 los dos ganchos topan con la cuna. La posición de liberación se comprobó desplazando cada punta 0.68, sin simular esfuerzo. Hay 0.19 de juego superior para la galga máxima. Falta ajustar la precarga con la cubierta real, comprobar las muescas, evitar giro, validar tacto, resistencia, ESD y ciclos de apertura. No presionar una placa desnuda con el aro de prueba.
- La cuna añade un tope por tres lados y un hueco para el circuito. En los giros de 90°, 180° y 270°, centrados o desplazados 0.45 en cada sentido de X o Y, el conector de prueba ya interfiere con la cuna cuando todavía está 0.25 por encima del extremo del flex. Son 15 posiciones por lado. Esta prueba no descarta giros pequeños, una cinta invertida ni un contacto desplazado. **No usar la cinta para centrar el sensor.** El juego radial máximo de 0.45 supera el margen de inserción de 0.06. Las cuatro posiciones extremas en X e Y chocan con la cinta en ambas mitades. Es necesario medir la posición y el tipo de cierre de J1, elaborar la referencia final de centrado y probar la extracción sin carga sobre J3.
- El apoyo lateral aporta una superficie adhesiva de 1.75 × 4.05 sobre la U1 y otra de 3.90 × 2.10 en la cara recta del flex. La primera propuesta cruzaba un pad pasante. Se recortó el pie y se comprobó contra los contornos rectangulares de todos los pads de la cara superior y vías en KiCad. Deja 0.375 como mínimo. Las capas de 0.10 y 0.15 son supuestos. El puente deja 0.346 hasta la guía y al menos 0.90 al marco en el barrido estudiado. No se ha medido ninguna fuerza ni probado el adhesivo.
- En el ZIP, combinar `modulos/Pinnacle/*-cup`, `*-bezel`, `*-guide` y `*-anchor` con las referencias de la misma mitad en `referencias/Pinnacle`. La U1 está situada en las mismas coordenadas. `base-bond` y `face-bond` representan adhesivo. No añadir el inserto genérico. `routing` contiene los estudios KiCad y sus informes. Falta calificar retención, tracción, apilado, metalización, máscara flexible, radios y fatiga. El DRC no cubre esos procesos. No hay archivos de producción.

### Centrado de Pinnacle

**No insertar a ciegas.** En el modelo, la punta del flex alcanza J1 **1.75 mm antes** de que entren las guías de la cuna. Estudiar el asentamiento del sensor fuera del teclado, sin cinta, y comprobar después la posición de J1 respecto a la cinta por separado. Cambiar solo la cubierta evita repetir esta operación.

«Touchpad → Pinnacle → Ver centrado» muestra las dos piezas de `probetas/Pinnacle`. Las tres referencias proceden del [plano de Cirque, figura 2](https://www.mouser.com/pdfdocs/TM023023_SPI-I2C-PINNTrackpad_SPEC1-11.pdf#page=7) y su [recomendación de montaje](https://www.mouser.com/pdfdocs/TM023023_SPI-I2C-PINNTrackpad_SPEC1-11.pdf#page=12). Vista desde arriba y con J1 hacia el pulgar, la placa tiene la misma orientación en ambas manos. En el STEP los ángulos son 150°, 120° y −45°. Se supuso una ranura rectangular de ancho 1.00 en las tres posiciones y fondo a radio 11.00. El plano solo acota un ancho. La probeta mantiene el diámetro exterior como envolvente y omite los planos del borde. Faltan el perfil, las tolerancias de las muescas y la posición del conector de la pieza entregada.

[El cálculo](indexing.py) cruza traslaciones en pasos de 0.01 dentro del juego radial máximo de 0.45 con giros de −2° a +2° cada 0.05°. Usa el disco mínimo, flex de 6.57 × 0.30 y cuna sin desplazamiento. Para caras planas se descartan posiciones que meten una de las esquinas interiores en el material. Las restantes son candidatas, no una prueba de asiento. La última columna compara las cuatro esquinas del terminal con el hueco de J1. Los valores negativos indican invasión.

| Ensayo en mm | Candidatas | Posibles choques con J1 | Margen mínimo en mm |
|---|---:|---:|---:|
| Redonda de Ø0.94 a radio 11.60 | 884 | 343 | −0.0705 |
| Plana de 0.94 desde radio 11.03 | 95 | 0 | +0.0271 |
| Plana de 0.90 desde radio 11.05 | 441 | 2 | −0.0029 |

Se reprodujo en los STEP de ambas manos una posición que la guía redonda permite pese a chocar con J1. La guía plana de 0.94 la bloquea. También bloquea tres giros incorrectos y las cuatro traslaciones extremas. Subir el juego por cara de 0.03 a 0.05 basta para perder el margen en la simulación. No se presupone esa precisión de impresión ni se sustituye la cuna base del ZIP. Ver `pruebas/indexing.json`.

### Controlador de banco

[Protocolo RAP de Cirque, GT-AN-090620 v1.6](https://dl.dropboxusercontent.com/s/0g2b2ysrly41hi8/GT-AN-090620%20InterfacingtoPinnacle_I2C-SPI.pdf) y [referencia de Zephyr](https://github.com/zephyrproject-rtos/zephyr/blob/main/drivers/input/input_pinnacle.c). El [controlador](touch/pinnacle.c) comprueba ID 7, estado tras encendido y lectura de configuración en 0x2A. Separa con STOP la selección de registro y la lectura. Usa movimiento relativo y filtra los informes nulos. Los clics y la rueda se controlan desde la izquierda para no requerir gestos ni una segunda transmisión de la derecha.

[La integración](touch/touch_zmk.c) sustituye solo la pantalla derecha. DR despierta al trabajador sin leer I²C en la interrupción. Empaqueta X e Y en un evento de ZMK por movimiento. La izquierda prepara un informe HID y borra ambos deltas. Tras 1.5 s sin movimiento, al perder enlace o al dejar el estado activo, se solicita el apagado del sensor inicializado, se desconecta DR y se solicita la suspensión de TWIM0. Un fallo de bus puede impedir el apagado. La petición no demuestra corte físico.

**Controles provisionales para banco.** En las copias temporales de Flan36 con `--touch`, mantener primero el pulgar de símbolos y después el de números para entrar a CFG. Las cinco posiciones libres A, S, D, F y G accionan respectivamente clic izquierdo, central, derecho, rueda arriba y rueda abajo. El botón izquierdo se puede mantener durante el movimiento. El verificador comprueba las 36 posiciones de CFG, los cinco códigos nuevos y la ausencia de Boot. Ni el mapa V1 ni su cambio Eco/Normal en CFG + Z se modifican.

**Sin encendido automático.** La imagen temporal de prueba enlaza dos funciones sin llamarlas. La derecha incluye el [control de alimentación](touch/touch_power.c) y utiliza TWIM1 bajo el mismo bloqueo que el voltímetro. La izquierda no incluye este control. El firmware no pide encender AUX ni habilitar la carga. Se mantiene pendiente la activación por tecla, supeditada a las mediciones del banco.

1. `flan_touch_prepare` solicita corte y consulta el [estado de LDSW2 del nPM1304](https://docs.nordicsemi.com/r/bundle/ps_npm1304/page/chapters/core_components/loadsw/doc/frontpage.html). Rechaza un interruptor o regulador todavía activo, carga habilitada, control por GPIO, modo LDO2 o lectura fallida. Se abre una ventana de 1500 ms para un solo intento. Si vence o cae el enlace, se vuelve a pedir corte.
2. El banco debe comprobar por separado la tensión en J3.2 respecto a J3.1 antes y después del ciclo. El registro del interruptor no mide la salida tras R3 ni el retorno desde SDA, SCL o DR. Solo tras comprobar el ciclo en banco corresponde probar `flan_touch_begin`. La función coteja interruptor activo, LDO2 inactivo y configuración antes de activar TWIM0. El primer aviso válido del sensor tiene su propio plazo de 1500 ms.
3. Al salir se intenta parar el sensor, aislar DR, suspender TWIM0 y cortar LDSW2 aunque falle el bus del sensor. Se distingue el motivo de salida de `last_cut_error`. Se necesita otra preparación válida antes de reentrar. El arranque, la descarga de J3, la corriente residual, el primer movimiento, el enlace real, la orientación y la calibración siguen pendientes.

- Sin señal de arranque, el diagnóstico anterior devolvía cero tras 1.5 s, igual que al cerrar por inactividad. Ahora registra `-ETIMEDOUT` si vence el plazo sin inicializar y `-ECANCELED` si la sesión se interrumpe durante la espera. El bus se suspende en ambos casos. La [prueba de servicio](touch/test_service.c) confirma que un aviso tardío no reactiva el bus y que una nueva sesión iniciada expresamente acepta el primer movimiento.
- El ensayo anterior solo simulaba el corte fuera del controlador. Ahora se ejecuta el mismo código de registros que se enlaza en ARM. La prueba de servicio simula el gestor y una sonda independiente después de R3. Cubre retorno con el interruptor apagado, encendido sin tensión, lectura desconocida, salida atascada y pérdida de enlace. La sonda simulada se mantiene fuera del firmware. El ensayo de movimiento no generó consultas al gestor.
- La [prueba nativa](touch/test_host.py) con ASan y UBSan recorrió 262 144 combinaciones de signos y bytes y 21 posiciones de fallo en I²C. Probó también el trabajador con reloj, pines y cola simulados, incluyendo ausencia de arranque, interrupción tardía, contador desbordado, enlace perdido, inactividad, error de GPIO y cola llena.
- En [Cortex-M4 emulado](touch/test_touch_arm.py) se ejecutaron las funciones RAP y los manejadores ZMK enlazados. También se probaron 32 combinaciones de los cinco bits de estado para cada una de las dos operaciones y ocho rechazos de configuración. La única escritura del control de AUX fue la petición de corte. Seis movimientos dieron seis eventos divididos y seis pares HID correctos. Cinco eventos XY inválidos no generaron informe. Los manejadores de ZMK rechazaron el evento de clic sin origen. Con los dispositivos enlazados pasaron tres pulsaciones con sus liberaciones, un arrastre y ambos sentidos de rueda. Se inyectaron eventos después del procesamiento de teclas, sin emular el escaneo ni la temporización de rueda. Se sustituyeron el bus, la planificación, la transmisión entre mitades y la entrega al host. No se ejecutó un arranque completo del teclado.
- El ensayo ARM anterior reservaba memoria y pila de prueba por encima del límite de la variante compacta. Ahora [el emulador](touch/test_touch_arm.py) toma el final de RAM del ELF, deja sus datos auxiliares en 64 bytes disponibles fuera de la imagen y ejecuta las llamadas en áreas de pila enlazadas. Se observaron descensos máximos aislados de 160 bytes para dibujo, 104 para los controles de ratón, 88 para abrir el sensor y 40 para el control de AUX. Falta medir el uso total por hilo e interrupciones en hardware.
- El perfil de puntero elimina TWIM0 sin uso a la izquierda, que conserva TWIM1 y SPIM2. La derecha conserva los dos buses I²C. Con el panel habitual se enlazaron 75 980 / 34 348 bytes de RAM. La variante compacta conserva el panel vertical de estado y deja a la derecha solo el puntero y el teclado. Con 64 KiB por lado se enlazaron **63 300 / 34 356 bytes**, con márgenes de 2236 / 31 180. La izquierda usa 12 680 bytes menos. Las dos rutinas de inicio pasaron 1024 casos por mitad en el emulador. Los márgenes de enlace no miden las pilas. Se prueban los registros de RAM de ambas mitades y la orientación del panel con 259 estados y una etiqueta larga adicional. Esta variante no cambia el firmware V1.

### Pantalla horizontal de la extensión

En **Trackball + LCD** se puede simular batería, USB y pérdida de datos por separado en cada mitad. El visor muestra las salidas del [ensayo de LVGL](test_landscape.py). En la izquierda se distinguen la ruta de escritura, la fuente local, la capa, las palabras por minuto y cinco perfiles. La línea continua indica conexión y la discontinua indica vínculo guardado. En la derecha se ve el enlace entre mitades. USB no acredita carga. La tensión procede de la última lectura válida disponible para ese evento. Puede quedar desactualizada entre eventos.

En el montaje normal la pantalla gira 90° en sentido antihorario respecto al plano de píxeles. Con las poses de la extensión la [imagen de estado](landscape.h) queda invertida 180° en la izquierda y directa en la derecha. Se escribe en el orden de bits del LS0xx. El [adaptador de ZMK](landscape_zmk.c) usa sus eventos y la última muestra disponible sin añadir consultas periódicas al gestor de energía. El ensayo usa un perfil propio de estado. Los 31 diseños verticales y la selección Eco y Normal siguen en el firmware V1.

Se probaron 259 estados por orientación bajo LVGL con datos simulados. Se comparó la copia directa con el dibujo por píxel de Zephyr. En horizontal, al cambiar únicamente de 3.8 V a USB se enviaron 7 de 68 filas. Repetir el estado no disparó otro refresco. Se comprobó la reposición de la imagen después de perder la copia de referencia.

**Trabajo de la pantalla izquierda.** Si solo cambia la velocidad de escritura, se actualizan los dígitos y las diferencias de altura en las barras. El [ensayo de LVGL](test_landscape.c) cotejó 520 cambios con el raster completo en cada orientación. Ocho actualizaciones por orientación conservaron todos los píxeles y evitaron el refresco. En [ARM emulado](touch/test_touch_arm.py), la misma secuencia de diez cuadros en la rutina de dibujo de la izquierda pasó de 685 567 instrucciones con redibujo completo a 55 678 en vertical y de 881 433 a 51 180 en horizontal. Se midieron las instrucciones de esa función con y sin el cuadro anterior, sin incluir LVGL, SPI o radio. Falta medir la batería, las pilas y la primera tecla en el equipo.

| Prueba Flan36 con reloj RC | RAM izquierda en bytes | RAM derecha en bytes |
|---|---:|---:|
| Estado vertical con los tres buses | 74 456 | 61 884 |
| Estado horizontal con el mapa de memoria de A0 | 61 776 | 44 716 |
| Estado horizontal con 64 KiB por mitad | 61 776 | 44 724 |

**Prueba aislada de memoria.** La última variante deja 3760 bytes de margen de enlace en la izquierda y 20 812 en la derecha. [El ensayo en Cortex-M4 emulado](test_compact.py) ejecuta la rutina de arranque enlazada con los 192 KiB superiores sin mapear. En 1024 combinaciones por mitad se comprobó la lectura posterior, la conservación de las solicitudes de retención y el fallo de escritura. La prueba no arranca el sistema completo. La versión ordinaria de A0 conserva 96 KiB a la izquierda y 256 KiB a la derecha.

La reducción de RAM permite ensayar apagar una sección de 32 KiB adicional en la izquierda. No se le asigna un ahorro de corriente sin medición. Antes de adoptar esta variante hay que medir el máximo de pila y uso dinámico durante conexión, actividad simultánea y despertar. Para pasar a una imagen que use más RAM hay que seguir la [secuencia de reinicio de A0](u1-a0/firmware/README.md#ram-y-despertar-por-tecla). El ensayo descarta todos los binarios y mantiene AUX y carga apagadas.

### Consumo antes de elegir el puntero

Objetivo de la [U1](u1-a0/README.md#presupuesto-de-energía) de 30 días, 76 mAh útiles previstos y márgenes de 173 / 813 µAh al día. [pair_energy.py](pair_energy.py) supone batería de 3.7 V, salida de 3 V y 90 % de eficiencia, sin coste de encendido, transmisión adicional ni reposo del accesorio. Las corrientes de las fichas se usan como hipótesis a 3 V. Cirque ensayó Pinnacle a 3.3 V. La capacidad de la celda hasta el corte de Flan sigue sin medir.

| 10 minutos activos diarios y el resto sin alimentación | Coste extra estimado | Margen izquierdo | Margen derecho |
|---|---:|---:|---:|
| Gen6s, 11.6 mA | 1 742 µAh | −1 568 µAh | −928 µAh |
| Pinnacle, 2.9 mA | 435 µAh | −262 µAh | +378 µAh |

**Ensayar primero Pinnacle a la derecha en batería**, una vez verificados la pieza y el adaptador físicos. Los 40 µA de sueño de su ficha requieren un intervalo táctil de tres segundos. Su apagado profundo no detecta el tacto. Con 870 µA de sueño en Gen6s tampoco cabe mantener el sensor alimentado. Estudiar activación por tecla o capa de puntero y corte al salir. No equiparar el USB de la izquierda con alimentación de la derecha. Medir el incremento en ambas mitades y la primera acción tras reactivar.

El cálculo ampliado del visor suma 11.2 µAh al día de resistencias y 38.3 µAh de pausas para 10 minutos de movimiento y 60 sesiones. Supone 100 muestras por segundo, 13 bytes por muestra contando direcciones, nueve pulsos por byte a 100 kHz, ambas líneas bajas la mitad del tiempo de reloj y 1.5 s a 1.7 mA al final de cada sesión. Presupone corte el resto del día. Quedan **328 µAh diarios a la derecha y 173 a la izquierda** antes del coste adicional de radio y arranque. Con 1.2 mA hipotéticos extra en la izquierda durante esos diez minutos, faltan 27 µAh al día. El control de corriente permite ajustar esa hipótesis. No son mediciones.

**Coste después del movimiento.** La [central de banco](u1-a0/firmware/radio.c) ahora incluye los desplazamientos XY válidos en la actividad del enlace entre mitades. Una ráfaga continua aplaza la pausa sin renegociar cada cuadro. Después de mover sin pulsar, solicita pasar de 7.5 a 15 ms al cumplirse los 1.5 s de espera del sensor. Respeta los 8 s desde la última liberación de tecla o reconexión, incluso durante un arrastre. A los 30 s de inactividad se solicita el intervalo de 30 ms. El ensayo nativo con reloj simulado cubre 1200 movimientos, 1000 durante arrastre, cambio de orden entre tecla y movimiento, desbordamiento de tiempo, desconexión y recuperación con dos plazos de inactividad. En ARM se sustituye la llamada a la política de radio y se cuenta solo el aviso de movimiento válido.

En «Incluir pausas, bus y radio», con el sensor derecho, ajustar los incrementos de corriente a batería en la izquierda para movimiento, tramo rápido y pausa posterior. Son 60 sesiones **separadas** en el escenario inicial. Si movimiento y tramo rápido costaran 1200 µA adicionales cada uno y la pausa posterior 0, el tramo rápido añadiría 30 µAh/día sin tecla o 160 con tecla al terminar. Sumando diez minutos de movimiento, **faltarían 57 o 187 µAh diarios** respectivamente. Con 1200 µA en ambas etapas de pausa no hay diferencia. Si los incrementos durante movimiento y tramo rápido fuesen iguales, sin coste posterior ni de arranque, el techo para cumplir 30 días sería de 904 µA en 690 s diarios de radio rápida, o 578 µA en 1080 s con tecla al terminar. Solo comparar ahorro real con trazas completas, incluidas las renegociaciones y el retorno a reposo.

Para comparar en banco, usar un directorio con doce CSV de descarga `{before,after}-{left,right}-{typing,pause,sleep}.csv`. Igualar estado, duración, escena, radio y tráfico. Los registros deben provenir de la entrada de batería, con columnas `time_us,current_ua` o formato Nordic. En cada estado las cuatro capturas deben durar lo mismo. El intervalo máximo procede del instrumento. Usar la menor capacidad útil medida de ambas celdas antes de reserva. El verificador marca tanto la regresión diaria por lado como el exceso sobre el presupuesto. Una mejora en la izquierda no oculta una regresión derecha. No extrapolar esta prueba a una autonomía real.

**Coste de una sesión.** Con `--sesiones N` añadir cuatro CSV de igual duración, `{control,pointer}-{left,right}-session.csv`. Las doce capturas base se toman sin movimientos del sensor. Para las cuatro adicionales se usa la versión candidata, la misma actividad del teclado y un intervalo idéntico desde el reposo hasta volver al reposo tras corte. Solo en `pointer` se incluye un ciclo de activación, movimiento y salida. La prueba suma por batería el incremento integrado de una sesión, incluidas radio y transiciones, multiplicado por N. No descuenta diferencias negativas ni permite solaparlas más allá de las cuatro horas activas. El control de regresión sigue comparando las cargas base equivalentes y el presupuesto diario incluye las sesiones. El instrumento debe registrar los picos. El programa comprueba duración y huecos, el operador debe sincronizar las sondas y verificar la secuencia.

## PCB, tiras y fabricación

- [board.py](board.py) deriva dos copias en KiCad 10.0.6. El [PCM12SMTR](https://www.littelfuse.com/assetdocs/littelfuse-ck-slide-pcm-series-datasheet?assetguid=d2f6a96c-7a9a-4c4e-a5aa-4fe3075dffe5#page=2) conserva la posición y el común. En la izquierda se conecta BAT+ al contacto 3. En la derecha sigue en 1. Los dos contactos de encendido quedan hacia USB. Se añadieron marcas de alimentación, polaridad e identificadores. Permanecen en su posición los 108 pads numerados por mitad. Cero infracciones ERC y DRC, conexiones abiertas o diferencias con el esquema bajo las reglas de revI. Probar el sentido real y el cable de batería antes de conceder aceptación.
- [gauges.py](gauges.py) genera dos plantillas **para evaluación en frío**. La muesca apunta al USB. Dos filas de 12, paso 2.54, separación 15.24, orificios de 1.0 en la inferior y 0.8 en la superior. Validar el diámetro impreso. Retirar las plantillas y comprobar que las dos tiras quedan verticales por sí solas y mantienen contacto tras desmontar. La plantilla no acredita retención, ni sustituye al portador permanente. No usarla al soldar.
- [usb_window.py](usb_window.py) estudia el [J6 de Same Sky](https://www.sameskydevices.com/product/resource/uj20-c-h-g-msmt-3-p16-tr.pdf#page=2) contra la [tolerancia publicada por JLCPCB](https://jlcpcb.com/capabilities/pcb-capabilities). Al exigir como hipótesis 0.05 de separación y 0.05 de solape, el cuerpo largo deja solo 0.0028 de ventana axial nominal. Con ranuras reducidas 0.08, el margen es −0.040. Manteniendo centro, anillo y margen de cobre al borde, la ranura frontal solo puede crecer de 1.60 a 1.62. Incluso así falta 0.030. La U1 queda sin calificar. Resolver cotas correlacionadas, registro, montaje y espesor con proveedor y muestra. El recorte de J6 pertenece únicamente a la controladora.

### USB-C y cierre del marco

El ensayo anterior de A0 verificaba espacio para el cable y continuidad del sólido. Al medir cuánto material de cada diente entraba en la pared de la base se encontró el fallo. En Flan36 el rebaje dejaba **0 mm³** de los 0.148 originales. Además, al retrasar la boca 0.455 mm, el plástico del cable invadía 0.521 mm³ del marco. El marco original de revI sigue intacto.

**Usar el marco y el chasis V2 como pareja.** [usb_clips.py](usb_clips.py) cambia los brazos delanteros por dos lengüetas verticales de 1.60 × 0.70 mm en cada mitad. Conserva el cierre trasero. Los cuatro dientes nuevos entran 0.25 mm en sus alojamientos, con 0.140 mm³ por diente. Admiten 0.05 mm de levantamiento y topan a 0.30 mm. Se comprobó el espacio para desplazar la punta 0.30 mm durante la liberación. La cubierta del cable de 12.35 × 6.50 mm, radio 1.25 y altura de tira variable en ±0.254, deja 0.35 mm al marco y a la base. Falta ensayar resistencia, flexión, cable real y desmontajes repetidos.

[usb_trial.py](usb_trial.py) genera una copia temporal de U1 con el contorno exterior original. El fondo pasa de 6.70 a 6.98. Se acortan los doce pads posteriores de 1.10 a 0.82, se conservan sus extremos interiores y se ajustan los alivios de las esquinas. Las ranuras pasan a 0.60 × 2.18 y 0.60 × 1.86. Se retira cobre de masa en los alivios y se desplaza un tramo de J2_MOSI 0.05 en In1.Cu. El DRC se hizo tras rellenar las zonas, con reglas originales, cero infracciones, cero conexiones abiertas y paridad con el esquema. El paquete de PCB contiene solo las dos placas de teclas.

| Cuerpo y cola en mm | Ventana A0 | Ventana de ensayo | Posición de la boca de ensayo hacia el interior |
|---|---:|---:|---:|
| 6.20 y 0.60 | −0.2427 | +0.0373 | 0.4400 a 0.4773 |
| 6.80 y 0.60 | −0.2627 | +0.0273 | 0.1027 a 0.1300 |

Se combinan las dos reservas axiales de 0.05 con una reducción de ranuras de 0.08, desplazamiento adverso de 0.075 por eje y patas supuestas 0.20 más largas. También se probaron colas de 1.00. En una comprobación independiente del STEP se evaluó el perfil nominal con calibre de 9.34 de ancho y desplazamiento transversal de ±0.075. La distancia mínima a las esquinas fue 0.0237 para el cuerpo largo y 0.075 para el corto. **Las posiciones axiales no coinciden.** La tolerancia del fondo fresado puede agotar la ventana. Antes de adoptar una variante faltan cotas correlacionadas del conector, tolerancias de fabricación y registro, criterio de solape, soldadura y pruebas de inserción, tracción y datos en las dos orientaciones.

### Comparación de repuestos

Referencias de catálogo en USD para EE. UU., consultadas el 13 de diciembre de 2026. Precios indexados, sin impuestos, sin validar stock efectivo ni cotizar el código postal. Mantener las compras en espera.

| Un proveedor por opción | Para dos mitades | Con repuesto | Límite |
|---|---:|---:|---|
| [Samtec SL-112-G-19](https://www.samtec.com/products/sl-112-g-19) y [BBL-112-G-E](https://www.samtec.com/products/bbl-112-g-e) | 4 de cada, 43.76 | 5 de cada, 54.70 | Precio OEM, flete y entrega inciertos. |
| [DigiKey SL-114-G-19](https://www.digikey.com/en/products/detail/samtec-inc/SL-114-G-19/6693893) y [BBL-112-G-E](https://www.digikey.com/en/products/detail/samtec-inc/BBL-112-G-E/1099342) | 4 de cada, 50.24 | 5 de cada, 62.80 | La hembra requiere recorte. Con [envío desde 4.99](https://www.digikey.com/), mínimos orientativos de 55.23 y 67.79 en un paquete. |
| [Typeractive EZ-Solder](https://typeractive.xyz/products/ez-machine-sockets-and-headers) | 2 kits, 18 | 3 kits, 27 | Anuncia envío gratuito desde 25. Falta altura total, disponibilidad y prueba de retención. |

Los recortes sobrantes de una tira de 14 no dan una tira completa adicional. La combinación de Samtec tiene 3.8862 de altura nominal. Su extremo alto invade el marco Color rim de revI. Ver [ensayos y combinaciones de Amazon](../../../docs/level-stack.md#controller-clearance). No sustituir una mitad de la pareja con los Mill-Max sueltos.

## Reproducción local

Desde la raíz en macOS con KiCad 10.0.6, CadQuery 2.6.1, NumPy, Shapely, Node, las dependencias fijadas en `viewer` y Playwright. Preparar los STEP A0 de Flan36 con [export.sh y verify_fit.py](u1-a0/README.md#reproducir-desde-la-raíz-en-macos). Los generadores conservan las carpetas de piezas existentes y requieren una salida nueva para regenerar esas piezas. Usar un directorio de trabajo limpio o preservar la salida anterior antes de repetirlos.

```sh
set -eu
v=design/proposals/pcb-v2
k=/Applications/KiCad/KiCad.app/Contents/Frameworks/Python.framework/Versions/Current/bin/python3
"$k" -B "$v/board.py"
"$k" -B "$v/mate.py"
"$k" -B "$v/usb_window.py"
"$k" -B "$v/usb_trial.py"
python3 -B "$v/mechanical.py"
python3 -B "$v/retention.py"
python3 -B "$v/display.py"
python3 -B "$v/pinnacle.py"
python3 -B "$v/usb_clips.py"
python3 -B "$v/port.py"
"$k" -B "$v/flex_pcb.py"
python3 -B "$v/flex.py"
python3 -B "$v/theme.py"
python3 -B "$v/indexing.py"
sh "$v/u1-a0/firmware/test.sh" --host-only
python3 -B "$v/touch/test_host.py"
python3 -B "$v/gauges.py"
python3 -B "$v/plate.py"
python3 -B "$v/pair_energy.py"
python3 -B "$v/test_pair_energy.py"
# Requiere FLAN36_ZMK_WORKSPACE y CROSS_COMPILE del entorno fijado de U1.
python3 -B "$v/buses.py"
python3 -B "$v/buses.py" --horizontal
# El ensayo de memoria usa pyelftools 0.33 y Unicorn 2.1.4.
python3 -B "$v/buses.py" --horizontal --compact
python3 -B "$v/buses.py" --touch --emulate-xy
python3 -B "$v/buses.py" --touch --compact --emulate-xy
python3 -B "$v/test_landscape.py"
python3 -B "$v/review.py"
node "$v/test_review.cjs"
python3 -B "$v/package_study.py"
```

Para comparar capturas se usa `python3 -B "$v/pair_energy.py" --trazas "$CARPETA" --max-gap-us "$INTERVALO_US" --hasta-corte-mah "$CAPACIDAD_MAH"`. Para incluir las sesiones de puntero, añadir `--sesiones "$SESIONES_POR_DIA" --ultima-actividad-us "$ULTIMO_EVENTO_US"`. La marca cuenta desde el inicio de la captura hasta el último movimiento o cambio de tecla, el que ocurra después. Antes se aceptaban muestras sintéticas de diez segundos como ciclos completos. La central requiere 30 segundos después de la actividad para solicitar el intervalo de reposo. El verificador rechaza duraciones menores y deja el análisis parcial si falta la marca. En el banco continuar hasta confirmar el cambio de intervalo y la corriente estable. La duración por sí sola no confirma la recuperación. Las pruebas sintéticas se generan en temporales. El paquete no contiene mediciones de hardware.

Las carpetas de trabajo quedan en `build/flan-v2`. El ZIP selecciona los modelos del estudio y separa los volúmenes de referencia. Los scripts se ejecutan en el repositorio con las dependencias indicadas. Solo el visor es autónomo. El visor incorpora las geometrías de Flan36 y los componentes de terceros identificados en [ATTRIBUTION.md](../../../ATTRIBUTION.md).
