# Propuesta: medir la celda desde la PCB (Flan36, próxima revisión)

**Estado: propuesta para aprobar.** Nada cambiado en KiCad, firmware, documentación ni recibos. Rutas trazadas sobre las placas `hardware/revI/flan36-{left,right}.kicad_pcb`, sin rutear ni pasar DRC. Nada medido en el teclado.

## Resumen

Sí se puede, pero no es un cambio pequeño. Propongo medir la celda **antes del interruptor** (`/BAT_PLUS`, J1.1) con un divisor 2,2 MΩ / 2,2 MΩ + 100 nF, conmutado por el propio estado de alimentación, y leerlo en **D19 (P0.02/AIN0) en las dos mitades**. Es la única toma que, con USB y SW1 en OFF, distingue «no carga» de «llena». Bajo cada nice!nano está la abertura de la pila, así que no caben piezas ni pistas entre las filas de pines. En la izquierda la señal ocuparía el carril de GND3, como ya hace ROW4 en Flan46/54. En la derecha hay que mover ROW2 de D19 a D6 por el recorrido que ya usa ROW4 en Flan46/54. Llevar `/BAT_PLUS` 25–30 mm desde J1 hasta el divisor es el tramo más dudoso. Flan42 hereda el cambio tal cual; Flan46/54 no tienen carril libre y necesitan un estudio aparte. Ni la placa ni el firmware pueden rearmar el temporizador del cargador: esto mejora el diagnóstico, no la recuperación. Para eso sigue haciendo falta desconectar y volver a conectar el USB.

| Decisión | Propuesta |
|---|---|
| Punto de medida | `/BAT_PLUS` (lado celda de SW1). Alternativa: `/BAT_SW` (RAW) |
| Divisor | R1 = R2 = 2,2 MΩ 1 %, C = 100 nF X7R en el nodo; par N+P que lo desconecta si `/BAT_SW` cae a 0 |
| Pin | D19 = P0.02 = AIN0, en ambas mitades |
| Izquierda | GND3 pasa a no-conexión; la señal usa su carril |
| Derecha | ROW2: D19 → D6; la señal reutiliza el escape actual de ROW2 |
| SW1 | No se lee directamente en esta revisión; se deduce |
| Firmware | El divisor pasa a ser `zmk,battery`; VDDH se lee en un canal propio |

## 1. Dónde tomar la señal

| Estado | `/BAT_PLUS` (J1.1, SW1.1) | `/BAT_SW` (SW1.2 = RAW/B+) |
|---|---|---|
| USB, SW1 ON | Celda; sube mientras carga | Celda (más la caída de SW1 con la corriente de carga) |
| USB, SW1 OFF | Celda, plana: no carga | Pin BAT del cargador sin pila, ≈ 4,17 V (VDDH 4,39 V medido el 2026-11-24): **parece llena** |
| Sin USB, SW1 ON | Celda | Celda |
| Sin USB, SW1 OFF | Celda; el nRF está apagado: el divisor consume y empuja corriente al pin si no se conmuta | ≈ 0 V; no consume |

`/BAT_SW` es más sencilla eléctricamente, pero con USB y SW1 en OFF el firmware mostraría «cargada» con la pila vacía. Para evitarlo haría falta un segundo pin para SW1 (§4), y no hay carril para él. `/BAT_PLUS` cumple el objetivo con un solo pin, a cambio de estar siempre conectada a la celda. Por eso se propone conmutarla.

## 2. Divisor, filtro y firmware

**Valores.** Pin = VBAT/2: 2,1 V con 4,2 V, por debajo de VDD (3,3 V). Nordic no admite AIN0–AIN7 por encima de VDD y fija el máximo absoluto de una E/S en VDD + 0,3 V ([SAADC](https://docs.nordicsemi.com/r/bundle/ps_nrf52840/page/saadc.html), [máximos absolutos](https://docs.nordicsemi.com/r/bundle/ps_nrf52840/page/abs_max_ratings.html)).

**Impedancia de fuente.** El divisor ofrece 1,1 MΩ. Con el tiempo de adquisición máximo (40 µs, el que usa ZMK), el SAADC admite como mucho 800 kΩ (tabla de la página SAADC). El condensador de 100 nF en el nodo resuelve la diferencia: cada muestra toma del orden de pF, un error de partes por millón. Se recarga con τ = 0,11 s, y ZMK muestrea cada 60 s (`CONFIG_ZMK_BATTERY_REPORT_INTERVAL=60`). Al arrancar hay que descartar la primera lectura.

**Conmutación.** Un P-MOSFET entre `/BAT_PLUS` y R1. Su puerta sube a `/BAT_PLUS` por 10 MΩ y la baja un N-MOSFET cuya puerta va a `/BAT_SW`. Está encendido con SW1 en ON o con USB (`/BAT_SW` lleva entonces la tensión de la celda o ≈ 4,17 V) y apagado en almacén, cuando `/BAT_SW` cae a 0. Componente candidato: un par complementario N+P en SOT-563 (p. ej. NTZD3155C; sin verificar disponibilidad).

| Corriente desde la celda | Conmutado (2,2 + 2,2 MΩ) | Sin conmutar (10 + 10 MΩ) |
|---|---|---|
| Almacén (SW1 OFF, sin USB) | nA (fuga del MOSFET) | ≤ 0,42 µA ≈ 0,3 mAh/mes; ≤ 0,37 µA entran al pin sin alimentar |
| Teclado encendido | ≈ 1,4 µA (divisor + 10 MΩ de puerta) | ≈ 0,21 µA |
| Impedancia vista por el ADC | 1,1 MΩ | 5 MΩ: más sensible a fugas y a restos de flux |

Una LiPo pierde típicamente unos pocos % al mes por autodescarga (1–3 mAh en 100 mAh; dato general, no medido en estas celdas). La versión conmutada queda muy por debajo y no inyecta corriente al pin. **Alternativa** si las cinco piezas no caben: sin conmutar, con 10 MΩ / 10 MΩ. Queda bajo la autodescarga, pero sale del máximo absoluto en almacén (corriente limitada a < 0,4 µA; Nordic no especifica corriente de inyección).

**Firmware (ZMK fijado `edf5c08`).** `zmk,battery-voltage-divider` y `zmk,battery-nrf-vddh` configuran los dos el canal 0 del ADC (`.channels = BIT(0)`, sin `channel_id`). Activar ambos hace que el último en iniciarse pise al otro. Propuesta para el dtsi común del shield:

```dts
/ {
    chosen { zmk,battery = &vbat_cell; };
    vbat_cell: vbat_cell {
        compatible = "zmk,battery-voltage-divider";
        io-channels = <&adc 0>;              /* AIN0 = P0.02 = D19 */
        output-ohms = <2200000>;
        full-ohms = <(2200000 + 2200000)>;
    };
};
&vbatt { status = "disabled"; };             /* nodo VDDH de nice_nano_v2.dts */
```

Así el nivel BLE y `millivolts()` del adaptador de pantalla pasan a ver la celda real. Los avisos actuales («NO CHARGE», apagado bajo 3,3 V) se pensaron para VDDH y hay que revisarlos. Flan lee VDDH con su propio código: canal 1, entrada VDDHDIV5, adquisición ≥ 10 µs (requisito de Nordic). Reglas iniciales, a ajustar con medidas:

- Con USB, VBAT sube → **cargando**; VBAT ≥ 4,15 V y estable → **cargada**.
- Con USB, VBAT < 4,10 V y plana durante más que la precarga (30 min) → **sin carga** («REPLUG USB / SWITCH»). Vale para cualquier variante del cargador.
- Cargador tipo BQ24072 (con USB, VDDH < 4,6 V): VDDH ≥ 4,30 V con VBAT ≤ 4,00 V → **SW1 en OFF**. Con el BQ24075 del esquema publicado, VDDH sigue a VBUS y esta deducción no es posible.
- Sin USB: apagado por debajo de 3,3 V medidos en la celda, no en VDDH.

La precisión absoluta depende del ADC y de las resistencias al 1 %, sin medir. La lógica debe apoyarse en tendencias más que en umbrales finos.

## 3. Pin por mitad y rerruteo

**La restricción.** Bajo cada controlador está la abertura de la pila en Edge.Cuts: x 116,55–129,05 (izquierda) y x 30,95–43,45 (derecha), y 13,2–47,6, con una muesca para el cable hasta y 49,4. El borde interior de los pads queda a 0,52 mm de ella, y el puente norte (0,55 mm) no admite cobre ([decisión](electronics-20261008/right-escape/decision.json)). Cada fila de pines solo escapa hacia fuera. Su franja exterior admite tres pistas por capa con las reglas de revI, 0,2/0,2 mm y 0,5 mm al borde ([docs/variants.md](../../docs/variants.md), «GND3 on the left»). En esa franja de cara superior apoya además el soporte impreso del controlador (`tools/freecad/build_revI.py`, `Riser`), así que las piezas nuevas van en la cara inferior, fuera de la cuna de la pila (x 115,8–129,8 en la izquierda).

**Izquierda: D19, dificultad media-baja.** D18–D21 están libres en todas las variantes. Están en el canal de RAW, que pasado D10 ya lleva 3 + 3 pistas: GND3, DISP_CS y COL5 en F.Cu; VCC, RESET y BAT_SW en B.Cu. Solución con precedente: dejar GND3 sin conectar, como Flan46/54 (`RELEASE` en `tools/build_variant_pcb.py:37`). El checker ya prueba que J1.2 y todos los pads GND siguen en una sola isla de cobre (`tools/check_routed_pcb.py:205-214`). La señal sale de D19 hacia el este y ocupa el carril de GND3 (x 132,44) hasta y ≈ 48. Allí baja con una vía a la cara inferior, junto a SW1: x 130,5–132,8, y 49,3–57,5, una zona hoy sin cobre. `/BAT_SW` (B.Cu, x 130,15) queda al lado; `/BAT_PLUS` llega desde SW1.1 con una vía al este de los taladros de SW1; la masa se toma del tramo GND en diagonal que sigue unido a J1.2.

**Derecha: D19, dificultad alta.** D21/D20/D19/D18 son ROW0–ROW3 y los únicos pines analógicos del nice!nano (P0.02/P0.29/P0.31) están ahí. Mover ROW2 de D19 a **D6**, libre en Flan36/42. Ruta: carril oeste en F.Cu x 27,5 (verificado libre en Flan36 y Flan42), sur de la abertura y bahía este, donde se une a ROW2 cerca de (51,9; 54,5). Es el mismo recorrido que ROW4 hace en Flan46/54 derecha (en Flan46, 8 vías hasta el canal x 48,6). El resto del pasillo en Flan36 está pendiente de comprobar. El escape actual de ROW2 queda libre y se reutiliza para la señal: F.Cu de D19 a (51,0; 33,9), vía, B.Cu x 51,0 hacia el sur. El divisor iría en la cara inferior, al este de ese carril: x ≈ 51,4–53,2, hoy sin cobre. El pad trasero de K25 (COL5) empieza en x 53,4. Además, el poste de apoyo bajo la PCB en (50,5; 43,0) (Ø3 mm más 0,9 mm de holgura, [`design/pcb-supports.json`](../pcb-supports.json)) ocupa hasta y 45,4. Queda un hueco de ~1,8 × 4,6 mm (y 45,4–50): por área caben las tres piezas sin conmutar, no las cinco. En la derecha, la versión conmutada necesita otro sitio. `/BAT_SW` pasa a 0,8 mm (x 50,2). Lo incierto es `/BAT_PLUS`: 25–30 mm desde J1 (34,55; 59,2) cruzando COL3, la nueva ROW2 y COL4. **Si no cierra con DRC 0, la derecha toma `/BAT_SW`** y pierde solo la deducción de SW1 en esa mitad.

**D19 en ambas** permite un solo nodo en el dtsi común y no choca con ROW4 (D15 izquierda, D6 derecha en Flan46/54).

**Archivos que codifican el mapa de pines:** [`design/pinmap.json`](../pinmap.json) (derecha `rows` → `[21, 20, 6, 18]`, más el pin de medida), `firmware/config/boards/shields/flan36/flan36_right.overlay` y su copia en `flan42/`, `flan36.dtsi` (nodo del divisor), `tools/check_firmware.py` (lee `pinmap.json`), `tools/check_routed_pcb.py` y `tools/build_variant_pcb.py` (red nueva y GND3 en Flan36/42 izquierda), [`docs/electronics.md`](../../docs/electronics.md), `docs/firmware.md` y `docs/variants.md`.

**Firmware por revisión.** El UF2 nuevo no sirve para las placas revI: en la derecha revI, D19 es ROW2. Hay que separar los nombres de archivo por revisión.

## 4. Leer SW1

SW1.3 no está conectado. En OFF queda unido a `/BAT_SW`, que con USB flota a ≈ 4,17 V; sin USB el controlador está apagado y no hay nada que leer. Leerlo pediría un divisor por debajo de VDD con su resistencia a masa y **un segundo pin con su carril**. Tras §3 no queda ninguno: la izquierda vuelve a tener el canal de RAW lleno, y en la derecha el carril oeste x 27,5 lo ocupa la nueva ROW2, F.Cu está bloqueado por COL1/COL2 entre y 41,7 y 48,6, y B.Cu está lleno. **No se incluye en esta revisión.** Con `/BAT_PLUS`, el firmware deduce SW1 en placas BQ24072 (§2). En cualquier variante del cargador avisa de «sin carga» por tendencia, aunque sin distinguir la causa.

## 5. Coste, riesgos e incógnitas

**Coste.** Cinco piezas por mitad: 2 × 2,2 MΩ, 10 MΩ y 100 nF en 0402, y el par N+P en SOT-563. Ocupan unos 2,4 × 7 mm en la cara inferior; en la derecha, entre el pad de K25 y un poste de apoyo, solo quedan ~1,8 × 4,6 mm. La alternativa sin conmutar se queda en tres piezas. Además, el rerruteo y una fabricación nueva de las dos mitades (precio no consultado). 0402 y SOT-563 a mano son exigentes: `tools/export_assembly.py` ya prepara montaje de cara inferior, pero no está validado para estas piezas.

**Riesgos.**
- Las rutas son un plan sobre las placas, no un ruteo: pueden no cerrar con DRC 0, sobre todo `/BAT_PLUS` en la derecha.
- Nodos de MΩ: los restos de flux y la humedad falsean la lectura; hay que limpiar con IPA.
- GND3 sin conectar en Flan36/42 izquierda: tiene precedente y comprobación, pero cambia el checker de esas placas.
- Si se elige la versión sin conmutar, el pin queda fuera del máximo absoluto en almacén.
- Firmware de revI y de la revisión nueva mezclados: una fila de la derecha dejaría de funcionar.

**Incógnitas que solo resuelve medir en el teclado.**
1. Error real del ADC con 1,1 MΩ y 100 nF, frente a un multímetro, en las dos mitades.
2. Si el pin BAT del cargador sin pila (SW1 en OFF) se queda en ≈ 4,17 V o oscila: afecta a la regla de SW1.
3. Variante real del cargador en cada nice!nano (BQ24072 frente a BQ24075) y el umbral de VDDH que las separa.
4. Caída IR durante la carga (celda, protección, SW1, JST): diferencia entre VBAT cargando y en reposo.
5. Consumo en reposo del teclado y de la protección de la celda, para fijar los valores definitivos.
6. Holgura real de las piezas traseras sobre el suelo de la base. Postes y cuna ya están contrastados con `design/pcb-supports.json` y `tools/freecad/build_revI.py`; falta comprobarlo en el modelo nativo.

## Flan42, Flan46 y Flan54

U1, J1, SW1, SW2 y J2 ocupan las mismas coordenadas en las ocho placas, y la abertura de la pila es idéntica (comprobado en Edge.Cuts).

- **Flan42:** mismos pines y GND3 conectado: el cambio de Flan36 vale tal cual en las dos mitades.
- **Flan46/54:** el carril de GND3 en la izquierda ya lo usa ROW4 (D15) y el carril oeste x 27,5 de la derecha también (ROW4 desde D6). No queda carril en ninguna mitad. Opciones a estudiar: en la derecha, soltar el carril B.Cu de GND1/GND2 (simétrico de GND3); en la izquierda, un divisor junto a RAW en la esquina NE que lea `/BAT_SW` y use GND3 como masa local, lo que exige declarar unidos los pads GND del nice!nano en la huella. Nada de esto está comprobado.

## Preguntas para decidir

1. ¿Divisor conmutado (+2 piezas) o sin conmutar con 10 MΩ / 10 MΩ?
2. ¿Aceptas `/BAT_SW` en la derecha si `/BAT_PLUS` no se puede rutear con DRC 0?
3. ¿Montaje a mano de 0402/SOT-563 o montaje de la cara inferior por el fabricante?
4. ¿Flan46/54 se estudian ahora o tras validar Flan36?

**Siguiente paso si apruebas:** estudio de ruteo en una copia de revI (sin tocar `hardware/revI/`) con Freerouting y el checker, hasta DRC/ERC/paridad 0. Después, firmware y medidas en el teclado.

**Fuentes:** placas y esquemas de `hardware/revI/`, `hardware/flan42/`, `flan46/` y `flan54/` (leídas con KiCad 10.0.6); `design/pinmap.json`; ZMK `edf5c0814fd3ea202e43aad2d68fd32e882a518c`, `app/module/drivers/sensor/battery/battery_{voltage_divider,nrf_vddh}.c` y `app/boards/arm/nice_nano/nice_nano_v2.dts`; especificación del nRF52840 (tabla de adquisición del SAADC, AIN0 = P0.02, máximos absolutos); comportamiento del cargador y lecturas de VDDH del 2026-11-24 en las notas de diagnóstico de batería.
