# Progress

**Current mechanical revision: I. Eduardo printed, soldered and assembled a Flan36 in the Color rim case (2026-11-26 to 2026-11-30).**

| Outcome | State | Evidence / next step |
|---|---|---|
| 36 Piantor key centers and angles | Checked | [Layout](../design/layout.json), upstream files and checker |
| Editable source and CAD exchange | Available | Native FCStd, parameters and [FreeCAD/StepUp examples](freecad.md) |
| KLP catalog and themed frames | Available | 38 source variants, 28 with qualified positions; six frame styles, per-key colors and configuration export/import |
| Wireless electronics and displays | Routed | Both halves: DRC/ERC/parity 0, unconnected 0; purchase references selected |
| Firmware and fabrication files | Available | Three compiled UF2 variants and source-bound Gerber/drill packages; complete purchasing list |
| Printing and assembly | Built | Flan36: Color rim case, plate and frame printed and assembled (2026-11-26 to 2026-11-30); the frame's clips hold; the printed switch knobs did not work and were dropped; the Ø2.1 mm pilots took the M2 screws; controller height measured on the build; screws in H4 and H5 under the frame's south beam since 2026-12-01 |
| Working keyboard | Built | Flan36 in the Color rim case |
| Flan42, Flan46, Flan54 | Available | [Family](variants.md): routed PCBs with editions, three case styles, ZMK firmware and viewer; complete-configuration cap envelopes checked |

## Plan de cierre de Flan · 13 de diciembre de 2026

**Alcance.** El configurador sigue dando soporte a revI. Lucca mantiene en paralelo los estudios de la controladora U1 sobre esa PCB y de la [base modular V2](../design/proposals/pcb-v2/README.md). Las comprobaciones digitales no acreditan ajuste físico, carga ni autonomía.

### 1. Firmware V1 y configurador

| Orden | Resultado y estado | Prueba de cierre |
|---|---|---|
| 1.1 | **Verificado en software.** El perfil Eduardo conserva Ajustes + Z para alternar Eco y Normal y mantiene el doble reset físico como entrada al bootloader. | Importación, recarga y descarga desde el JSON anterior. Una asignación cambió respecto al mapa con Boot y se conservaron las otras 215. |
| 1.2 | **Verificado en ARM emulado.** El selector ya cubre los 31 diseños del firmware, incluidas las 3 variantes antiguas que no aparecen en el selector. | [Prueba de plazos](../firmware/v1/test_mode.py) en 961 parejas ordenadas × 4 combinaciones de USB × 2 modos. Se probaron también reserva, separación, reconexión y restauración. El transporte y el dibujo se simulan aquí. |
| 1.3 | **Verificado con LVGL.** Las pantallas enlazadas aplican la misma pausa incluso con diseños diferentes. Sin enlace se usa la fuente local. | [Prueba de pantalla](../firmware/v1/test_screen.c) para cada diseño a ambos lados. El reloj de las tres partidas se conservó al reanudar después de 60 s. Se comprobaron los indicadores y la primera tecla. |
| 1.4 | **Verificado en el configurador local.** Se generó el par personal y otro con Bongo Cat, Acuario y animación de encendido. | [Prueba de navegador](../tools/display_preview/check_power_mode.cjs) con Ramiel, Luna y Acuario, Mapa de calor y Plasma. Se comprobó la descarga, el ZIP personal, el respaldo y la vista móvil. [Reproducción](../firmware/v1/README.md). |
| 1.5 | **Pendiente de banco**. Lucca prepara la prueba con ambas placas. | Medir corriente y latencia por mitad, con énfasis en la izquierda. Comprobar escritura, BLE, USB de cada lado, despertar, selección tras reinicio y autonomía en las mismas condiciones. |
| 1.6 | **Verificado en software.** La copia de un cuadro completo en el perfil personal pasó de 757 346 a 2803 instrucciones ARM por lado, con 208 bytes más de programa y la misma RAM estática. | [Prueba del código enlazado](../firmware/v1/test_paint.py) y [comparación de píxeles](../firmware/v1/test_screen.c). Se verificaron 24 UF2 generales, el par personal y un par mixto. El respaldo personal de esta entrega mantiene Eco y Normal sin Boot en CFG. Queda medir el efecto eléctrico en 1.5. |

### 2. Placas, montaje y personalización

| Prioridad | Estado y dependencia | Próxima acción de Lucca y criterio de cierre |
|---|---|---|
| 2.0 · Carga izquierda revI | **Diagnóstico físico pendiente**. El [intercambio de baterías](../design/proposals/pcb-v2/notes.md) situó el problema en la mitad izquierda. | Distinguir la controladora de sus uniones RAW y GND en banco. Separar la reparación de la medición de consumo. Verificar carga y descarga reales antes de atribuir al firmware una mejora de autonomía. |
| 2.1 · Montaje revI | **Parcial**. Las piezas sueltas fallaron. Hay dos plantillas de 24 contactos para evaluación en frío y una [comparación de kits y repuestos](../design/proposals/pcb-v2/README.md#comparación-de-repuestos). | Probar [tiras con portador](parts.md) sin la plantilla. Exigir retención vertical, continuidad y holgura con pantalla y marco tras varios cambios. Confirmar existencias y coste entregado con repuestos en un envío antes de cualquier compra. |
| 2.2 · Controladora U1 sobre revI | **Parcial**. El montaje A0 pierde margen axial en USB-C. La variante con ranuras de 2.18 y 1.86 mm pasa el DRC en copia, con posiciones de montaje distintas según el cuerpo. | Cotejar el dictamen de JLCPCB con A0, recorte de **9.64 mm** y ranuras delanteras de **1.60 mm**. La consulta mencionaba **9.24 y 1.20 mm**. Exigir límites propios para la variante. Aplicar la [tabla de aceptación de U1](../design/proposals/pcb-v2/u1-a0/README.md#siguiente-etapa-y-aceptación) para USB-C, cableado, batería, protección térmica, RF y consumo. |
| 2.3 · V2 modular | **Prototipo digital.** Hay dos PCB de estudio, dos flex de Pinnacle con DRC limpio, un controlador de movimiento de banco y tres montajes en el visor sin red. | Validar los puntos siguientes en el orden indicado. El teclado actual conserva su propia guía y sus descargas. |
| 2.4 · Distribución | **Web publicada el 17 de diciembre por indicación de Eduardo**, con los 31 diseños en la portada y el configurador. | Mantener las descargas y el respaldo verificables. Los pedidos, la fabricación y el flasheo quedan fuera de esta entrega. |

### Orden de trabajo de la V2

**Continuidad.** La espera de JLCPCB afecta a las cotas de J6. La [prueba de la U1](../design/proposals/pcb-v2/touch/test_service.c) ya comprueba el corte solicitado por el controlador, rechaza la reentrada sin preparación y distingue la falta de arranque de la inactividad. La lectura digital describe el interruptor. La tensión y el retorno tras R3 se deben medir entre J3.2 y J3.1. La imagen de banco no activa AUX ni la carga.

1. **Base eléctrica.** Ambas mitades conservan los 108 contactos numerados, el conmutador enciende hacia USB y se indican los polos de J1. Pasaron ERC, DRC, paridad y el cotejo de los 24 contactos de U1. Verificar el interruptor y el arnés reales. Contrastar VBAT y el estado del cargador con el banco.
2. **Cambio de tema.** El recorte del cable de A0 anulaba los dos dientes delanteros. En el [marco V2](../design/proposals/pcb-v2/usb_clips.py) se comprueban los dos topes por lado y el paso del cable. Probar primero el seguro y los pasadores, luego el conjunto. Medir esfuerzo, desgaste y acceso con todos los soportes. El plate exige sacar los 36 switches del par, sin desoldar. La carcasa completa choca con la cuna de Pinnacle si se levanta sin retirar el módulo. La [versión dividida](../design/proposals/pcb-v2/README.md#cambio-de-color-sin-tocar-el-flex) mantiene fijo el módulo y deja 0.35 mm al chasis durante toda la subida en ambas mitades. Ensayar las cuatro probetas de pestañas antes del montaje y medir desgaste y recuperación.
3. **Interfaz de módulos.** Los [dos flex](../design/proposals/pcb-v2/README.md#flex-de-pinnacle) conectan cinco pads de J3 en el trazado. La guía sale con el marco y deja 0.45 mm en CAD. El nuevo aro removible y la cuna dejan 0.25 mm a la zona reservada de la antena y 1.95 mm al útil de liberación. Se amplió la abertura a Ø22.70 mm. El tope de la cuna bloquea 15 posiciones incorrectas por lado antes de la punta del flex. El pie adhesivo deja 0.375 mm a pads y vías. Probar la sujeción y la orientación de la cinta en frío. El flex revisado mide 21.85743 mm en plano. Se eliminó el choque de fondo a Z +0.354 mm. Pasan ocho combinaciones de inserción por mitad con la cinta de ancho máximo. Evitar la inserción a ciegas. El juego radial de 0.45 mm supera el margen del conector de prueba de 0.06 mm. Medir J1 y ajustar el centrado antes de validar el contacto. Mantener AUX apagada hasta verificar tensión, desconexión y corrientes de retorno.
   - **Centrado.** La [probeta plana](../design/proposals/pcb-v2/README.md#centrado-de-pinnacle) descarta en los dos STEP la posición incorrecta que dejaba pasar la guía redonda. El barrido deja 0.027 mm entre punta y conector, margen que desaparece al sumar 0.02 mm de juego por cara. Medir el perfil de las muescas y orientar el sensor fuera de la placa. La cinta alcanza J1 antes que las guías.
   - **Puntero derecho.** [Controlador de banco](../design/proposals/pcb-v2/README.md#controlador-de-banco) con 262 144 casos de movimiento y 21 fallos de bus simulados. Seis pares XY llegaron al informe HID en emulación ARM con transporte sustituido. Las cinco teclas de prueba de CFG generan clics y rueda. Se probaron los manejadores de tres botones, arrastre y dos sentidos de rueda en ARM. El [corte y la lectura del nPM1304](../design/proposals/pcb-v2/touch/touch_power.c) pasaron 64 casos de estado y ocho rechazos de configuración en ARM emulado. Faltan la calificación eléctrica, la activación, el corte efectivo, el primer movimiento, las teclas físicas, BLE y USB. La pantalla izquierda vertical compacta ocupa junto con el resto del firmware 63 300 de 65 536 bytes de RAM tras eliminar el bus izquierdo sin uso y ajustar la radio. Se corrigió la emulación para usar los límites de RAM y las áreas de pila del ELF. Medir el uso de pila antes de adoptarla.
   - **Consumo de la izquierda.** El dibujo incremental de la velocidad de escritura pasó 520 cambios por orientación con los mismos píxeles. En diez cuadros de ARM emulado, redujo las instrucciones de dibujo un 91.9 % en vertical y un 94.2 % en horizontal. La radio solicita la pausa tras 1.5 s sin movimiento y respeta los 8 s desde la última tecla. La prueba nativa cubre 1200 movimientos y 1000 de arrastre en dos configuraciones. Medir escritura, movimiento y pausa por separado. Con 60 sesiones y un incremento supuesto de 1.2 mA durante diez minutos de movimiento más 1.5 s por sesión, la izquierda excede el objetivo en 57 µAh/día aun sin coste extra en la pausa posterior.
4. **Pantalla reubicada.** Se enlazó el [perfil de estado horizontal](../design/proposals/pcb-v2/README.md#pantalla-horizontal-de-la-extensión) para las dos poses. La prueba con 64 KiB deja 3760 bytes de margen en la izquierda. LVGL pasó 259 estados por mitad y la rutina de memoria pasó 1024 casos por mitad en ARM emulado. Verificar orientación, pila, reinicio y corriente reales. La prueba de estado no incluye las animaciones de V1.
5. **Intercambio y consumo.** Comparar pantalla, touchpad en su lugar y extensión con trackball y pantalla reubicada. La tensión del PIM447 es incompatible con la salida propuesta. Con Pinnacle a la derecha, 10 minutos y 60 sesiones, el estudio deja 328 µAh/día a la derecha y 173 a la izquierda antes de radio y arranque. Medir también el coste de radio en la izquierda, primera acción, reposo y despertar. Usar [trazas pareadas](../design/proposals/pcb-v2/pair_energy.py) con `--sesiones N --ultima-actividad-us T` para exigir 30 s de captura tras la última actividad y sumar el ciclo completo por separado en ambas baterías. Las pruebas sintéticas ya detectan un exceso exclusivo de la izquierda.

## Stability and first-build preparation · 2026-10-20

Flan36 is the reference for the first physical build; all four sizes remain in the digital audit. The explorer now blocks geometry exports until the requested size has loaded, keeps PCB/firmware links on that size even after a network failure, and preserves the latest selection during overlapping loads. Configuration validation checks the added keys in Flan42/46/54. The home page now describes physical tests as pending and distinguishes nominal frame height and battery envelopes from measured fit.

The [first-build guide](first-build.md) provides the order sequence, frozen file package and blank acceptance record. The [introduction kit](launch.md) provides English/Spanish copy and existing visual assets. Current evidence, reproduction and remaining limits are in the [stability audit](../design/reviews/2026-10-20-stability.md). No parts have been ordered and no campaign has been sent.

## Explorer redesign and a consolidated repository

On 2026-10-18 and 19 the [explorer](viewer.md) took the home page's look and became bilingual. Its spec art now draws dimensions between the edges they measure, at 1:1 on every screen. The Flan42, Flan46 and Flan54 viewer PCBs now have every added key's footprint drilled. The README and guide images come from the current site ([`capture-readme.cjs`](../viewer/capture-readme.cjs)). The [parts guide](parts.md) lists quantities for every size. Superseded proposal pages, the home configurator's old renders and revE–revH images left the published site; they remain in Git history.

## Home page and explorer address

On 2026-10-18 the site root became the **Flan Keyboard** home: a live, simplified configurator of size, theme, case, keycaps and the six frames, with the layers easing apart and a slow standby motion. Its page colors follow the chosen theme. The full explorer moved to [`/explore/`](https://flankbd.com/explore/) and opens on the home's look from its address; the flan lockup returns home. See [the home page](viewer.md#the-home-page). The old `offline.html` address redirects.

## The Flan family: PCBs, cases, firmware and viewer

On 2026-10-18 every variant was built digitally. Flan42, Flan46 and Flan54 have routed PCBs (DRC, ERC and parity 0) with the six silkscreen editions, and the four case styles from the revI document with their added keys and fasteners. They also have ZMK firmware: number row on D15/D6, and Flan36's UF2 files rebuilt byte-identical. The viewer offers a **Keyboard size** choice that loads each variant on demand. The number-row left boards leave the nice!nano's GND3 unconnected so ROW4 fits; a check proves GND stays one net. [Details](variants.md).

## The Flan family: layouts and outlines

On 2026-10-18 the family got its first stage: [layouts, matrices and preliminary case outlines](variants.md) for Flan42 (outer pinky column from the Piantor sources), Flan46 (number row) and Flan54 (both). Flan36 does not move: the shared outline rule (`tools/outline.py`) reproduces its revI control vertices exactly, and its matrix transform matches the shipped firmware. `build_variants.py` also replaces the original Filo36 layout diagram.

## Repository renamed to eduarbo/flan

On 2026-10-17 the repository moved from `eduarbo/flan36` to **[eduarbo/flan](https://github.com/eduarbo/flan)** so it can hold the whole family (Flan 36, 42, 46, 54). The repository id is unchanged and GitHub redirects old repository, clone and raw-file links. The old site address `eduarbo.github.io/flan36` no longer works; the viewer is now at **[eduarbo.github.io/flan](https://eduarbo.github.io/flan/)**. [Rename record](../design/rename-flan.json).

## Revision I — Flan logo and silkscreen editions

**Flan** is the name and the logo is the three-quarter tecla-flan with “flan” in Fraunces ([logo](branding.md)). Both boards carry it on the back as a signature with `REV I · 2026` and the credit `by ⬢ eduarbo` (the eduarbo cube). Six back-silkscreen editions (Asanoha, Kikkō, Sayagata, Seigaiha, Meandro and Vías) ship as separate Gerber packages; each differs from the base package only in `B_Silkscreen`. Routing, DRC/ERC/parity and geometry against the routing baseline still pass. Campo was installed and removed the same day. [Editions](electronics.md#editions).

## Revision I — October audit corrections

The current assembly adds the approved Hanafuda frame, repairs display/frame parameter dependencies and case USB access, and includes all 36 diodes and hot-swap sockets. Current delivery evidence and remaining prototype limits are recorded in the [audit correction report](../design/reviews/2026-10-07-corrections.md).

Publication verified: **1,875 source files**, the online/offline viewer, print resources and thirteen rendered images match the tested source. The public viewer preserves the camera through case/frame changes and exports the selected configuration and exact STL kit. [Publication evidence](../validation/revI-audit-publication.json). This is a historical publication snapshot. Current routing and firmware evidence is in the [build continuation](../design/reviews/2026-10-08-build-continuation.md); physical acceptance remains open.

The entries below retain their original historical snapshots.

## Revision I — readable right-hand artwork

Both halves now keep the same artwork direction. Game Boy's D-pad stays on the left and its buttons on the right; the right shell retains its existing corner radii and mounting geometry. The correction is recorded in the native document and carried through the material STL/STEP files, viewer and print kit. Historical documents retain their original interpretation. [Construction and checks](../design/frame-orientation.md).

## Revision I — approved viewer selection

The earlier withdrawal changed only the proposal gallery, leaving rejected shapes in the main viewer. The viewer now offers Talavera (default), Game Boy, SNES, Phone and iPod; Flan, Tape, Orbit, Manga, NES and Walkman are excluded from its selector, geometry and print kit. Saved and imported retired IDs migrate to Talavera with original colors and recoverable source JSON. Hanafuda remains approved but not integrated. [Correction and reproducible checks](../design/approved-viewer-selection.md).

## Revision I — approved gallery selection (earlier snapshot)

The user rejected Evangelion and requested its removal. The collection now contains only Talavera, Game Boy, SNES, Phone, iPod and Hanafuda. The rejected proposal and its public previews were removed from the gallery. There is no pending artwork approval. Hanafuda integration remains pending; the main assembly and explorer are unchanged. [Selection record](../design/frame-selection.json).

That decision was about a display frame. On 2026-11-12 the owner asked for color themes inspired by the EVA units: EVA-00, EVA-01 and EVA-02 are palettes only, with no frame or artwork ([themes](themes-printing.md)).

## Revision I — historical R8 proposal

[R8](../design/proposals/frame-redesign-r8/) retained the six approved designs and proposed an Evangelion frame using M1's palette. That proposal was subsequently rejected and never installed. Historical source and verification receipts are preserved.

## Revision I — Hanafuda retained; historical R7 choices

The user selected Hanafuda with its R6 shapes and palette unchanged. Caramelo, Lucha, Cartucho 8 and Terminal were rejected; the previous Mecha was rejected for redesign. [R7](../design/proposals/frame-redesign-r7/) offered three Mecha and three Kumiko alternatives with exact dimensions, colors and matching review solids. Selection precedes artwork integration; the production assembly and main viewer are unchanged.

## Revision I — six new artwork directions, historical R6

R5 was rejected. [R6](../design/proposals/frame-redesign-r6/) proposed Caramelo, Lucha, Hanafuda, Mecha, Cartucho 8 and Terminal with exact paths, solid HEX colors, dimensioned sheets and matching editable FreeCAD review solids. Subsequent selection is recorded above; the frozen proposal files remain available.

## Revision I — corrected display seam and six exact proposals

The opening is now centered on the glass with 0.10 mm nominal clearance on all sides. It closes the exposed side bands without moving the display or raising the stack. The five approved bezels remain exactly 2.40 mm wide; their other artwork and colors are unchanged. [Correction and limits](../design/display-seam-implementation.md).

Flan, Tape, Orbit, Manga, NES and Walkman received [dimensioned R5 proposals](../design/proposals/frame-redesign-r5/), including editable review solids and actual mesh renders. This historical proposal was subsequently rejected and superseded by R6; its artwork was never installed. [Verified public source, viewer, print kit and R5 snapshot](../validation/revI-display-seam-public.json).

## Revision I — approved R4 frames (earlier snapshot)

Talavera, Game Boy, SNES, 2000s Phone and iPod now use the approved exact paths and solid palettes. The frame and Level shell rise 0.20 mm to Z13.59; the centered glass stays at Z13.39 and the pin row gains a 0.40 mm cover. Flan, Tape, Orbit, Manga, NES and Walkman retain their existing artwork pending redesign. Flan remains the default. [Construction and verification](frames-extra.md). Public source, viewer, images and an actual print-kit download match the implemented files. [Public readback](../validation/revI-approved-frames-public.json).

The entries below describe their historical snapshots. Their receipts retain original hashes.

## Revision I — frame fidelity correction

The first collection passed structural checks but did not preserve the selected compositions, and its support mask silently severed several decorations. The correction restores the reference motifs and adds per-feature rejection for unsupported artwork. [Reference comparison](../design/frame-comparison.md) · [Digital checks](../validation/revI-frame-fidelity.json). Earlier verification receipts describe their original snapshots. Public source, images, viewer and downloaded print files match the corrected implementation. [Publication receipt](../validation/revI-frame-fidelity-public.json).

## Revision I — solid-color frame collection

Flan is the default frame in the native assembly, viewer and presets. Tape, Orbit, Manga, Talavera, Game Boy, NES, SNES, 2000s Phone, Walkman and iPod complete the new collection. Every design uses up to four solid colors in flush 0.4 mm co-print regions. The case, keys, electronics and 13.39 mm roof remain unchanged.

Older frame IDs migrate to Flan with the original saved bytes retained for recovery. Their colors, battery, cases and caps survive. The current exports contain only the eleven designs. [Collection and regeneration](frames-extra.md) · [Current digital checks](../validation/revI-frame-collection.json).

## Revision I — sculpted cap direction correction

The Normal and Saddle sculpted presets had the top and bottom rotations reversed. Both now place the higher edges away from the home row. This changes 20 rotations per preset, with no changes to stems, seating or key centers. Actual side-profile previews replace the former side-by-side arrangement. **Caps → Fix top/bottom slopes** repairs older configurations without replacing custom variants, colors or other components. [Directional checks](../validation/revI-cap-rows.json).

## Revision I — floor battery and Level case

The glass, frame and new **Level** upper shell share a **13.39 mm** plane: **1.41 mm lower** than the previous frame. Both batteries sit directly on the 1.4 mm case floor. The nice!nano PCB is at 8.2 mm and the nice!view PCB at 11.49 mm. Key centers and the selected caps' 17.87 mm height are unchanged.

Level covers switch bodies using the existing removable plate and its three screws. Its openings reserve the full 3.5 mm cap travel. The current collection has eleven flush frames, both battery profiles and twenty-seven linked color themes. [Dimensions and connector qualification](level-stack.md) · [Current digital delivery checks](../validation/revI-level-delivery.json).

The Samtec display pair is dimensioned as a nominal candidate. Finished nice!view hole fit, actual engagement, printed strength and physical assembly remain unqualified. The boards remain unrouted.

The entries below describe their historical snapshots. Current files may supersede their geometry; original receipts retain the hashes of the files tested at the time.

## Earlier revision I — slimmer stack and flush decoration

The electronics cover now targets **14.8 mm** from the case underside, with a **12.4 mm display PCB datum**. The battery moves 0.8 mm toward USB without rotation. A lateral PH connector, retained display socket and recessed underside reset make the interfaces explicit. Both Adafruit 1570 and 301230 have their own continuous nominal lead routes.

Handheld, Retro TV, Cyberpunk, Cartridge, Arcade, Mecha and Kintsugi use **0.4 mm flush color volumes** with at least 0.8 mm nominal backing. The ten frame styles, 36 original key transforms, case contour and magnetic interface are preserved. Selected KLP caps still set the overall 17.87 mm height, excluding feet.

[Design and service sequence](slim-flush.md) · [Historical digital delivery checks](../validation/revI-slim-flush.json). Exact supplied parts, wire flex, printed fits and electrical operation remain unqualified.

## Earlier revision I — keycap palettes and creative frames

Color all keys, a row, a column or one key, on either half or both. Eight keycap palettes and sixteen coordinated global themes provide starting points. Personal palettes can be saved, imported and exported; configurations retain all 36 colors without changing key shapes or rotations. [Color editor](customize.md#keycap-colors).

Cartridge, Arcade, Mecha and Kintsugi bring the frame catalog to ten. Their relief is actual printable geometry; previews and print kits use the corresponding meshes. Native FreeCAD preserves custom colors through save/reopen. [Frame guide](frames-extra.md).

The [measured support study](slim-mount-study.md) covers both halves, both batteries and all ten frames. Integrating plate washers removes six loose parts; optional integrated battery saddles remove two more. Neither changes height. A 15.6 mm plain roof clears modeled static geometry, but overall height stays **17.87 mm** with the selected caps, excluding feet. A 14.8 mm roof intersects the JST envelope. Display/sled extraction crosses modeled battery leads in all three recipes; cable routing, connector engagement and physical fit remain open. Separately named experimental STEP/STL files are included; the reference print kit keeps its original stack.

Publication verified: all **1,013 implementation files** match the anonymous archive. The public viewer passes desktop/touch checks, per-key palettes, coordinated themes, configuration/GLB round trips and six selected print kits. [Public readback](../validation/revI-customization-publication.json). Physical keyboard acceptance remains open.

## Earlier revision I — shared frame corner and height study

The USB-side frame corner now uses the case's actual R2.4 arc. The previous R1.2 frame produced a roughly 0.497 mm diagonal overhang. The cavity, plate clearance and beveled profiles follow that shared definition. Case/PCB outlines and key positions are unchanged. [Close view and height comparison](design.md#can-the-stack-be-thinner) · [Native corner check](../validation/revI-frame-corner.json).

That snapshot’s 16.6 mm plain / 17.2 mm decorated cover was **not a proven minimum**. A preliminary left-half study lowers the display and evaluates 15.6 / 16.2 mm covers; actual connector engagement and tolerances remain open. A 14.8 mm plain cover intersects the existing battery-connector envelope. Printable source heights remain unchanged. [Study](../validation/revI-stack-study.json) · [Correction scope](../design/corner-stack-workflow.json) · [Independent review](../validation/revI-corner-stack-review.json).

Publication verified: all **922 implementation files** matched the anonymous archive; public Pages, the corner image, desktop/touch UI and selected print exports matched the tested source. [Public readback](../validation/revI-corner-stack-publication.json).

## Revision I — linked colors, print kits and component models

Sixteen color themes coordinate the frame with the case rim. Per-half body, plate and three detail colors survive JSON and local browser storage; applying a theme preserves the selected shapes and keycaps. Print kits include the selected native STL parts, generic color 3MF files, supports, washers and the actual screw/magnet instructions. No clip variant is claimed. [Themes and printing](themes-printing.md).

The nice!nano v2 and nice!view now have nominal board/contact/package geometry. Choc v1 uses licensed KiSwitch meshes; the power and reset switches use KiCad models placed at the existing footprints. The narrower nano board uses scalloped support ledges, leaving the underside pad reserves clear. [Component evidence and limitations](../components/README.md).

The offline explorer passed desktop/touch emulation down to 320 px, per-half configuration and custom-color GLB export. Native FreeCAD preserved colors through save/reopen. Selected print kits preserve native STL bytes and closed, oriented 3MF surfaces. [Configuration checks](../validation/revI-theme-customization.json) · [Print checks](../validation/revI-print-kit.json).

With 4× CPU throttling, orbit p95 is **16.7 ms**, frame choice **68 ms** and case choice **124 ms**, with no orbit long tasks. First readiness takes **8.7 s** in this local stress test; the self-contained viewer is about **45 MiB**. Physical-phone loading and timing remain unmeasured. [Measurement](../validation/revI-theme-performance.json).

Publication verified: all **914 implementation files** matched the anonymous source archive. The actual public viewer passed desktop/touch emulation, 16 theme previews, linked colors, JSON/GLB and selected print-kit checks. All 11 relative KiCad STEP models passed geometry, footprint-placement and colored-surface readback. [Public verification](../validation/revI-themes-components-publication.json).

**Still partial:** Bambu Studio needs manual palette mapping; GUI import/save/reopen has not been validated. Hotswap socket registration, actual connector contacts, the 7 versus 8.8 mm display connection and physical fit remain open. [Scope and review](../design/themes-components-workflow.json).

## Revision I — local curves and interchangeable cases

The contour now follows each thumb’s angle with local tangent rounds, plus softer finger corners. Solid, Color rim and Terrace are real base/plate variants. Per-half choices and optional exposed display stacks transfer between the explorer, JSON, GLB and native FreeCAD. [Case gallery and files](cases.md) · [Decision record](../validation/revI-case-variants-review.json).

Native solids, all six case pairs, mixed configuration save/reopen and exact selected GLB meshes passed. The explorer uses distinct mesh previews in a two-column grid; desktop and touch emulation pass through 320 px. Local 4× CPU checks: orbit p95 **16.8 ms**, case selection p95 **123.5 ms**, frame selection p95 **68.6 ms**, zero orbit long tasks. Publication verified: **824 source files** match the anonymous archive; public viewer, case gallery images, desktop/touch interactions, per-half case selection, open covers and exact JSON/GLB exports pass. [Public readback](../validation/revI-case-variants-publication.json). Physical-phone timing and printed fit remain untested.

## Previous revision I — uniform exposed rim

That revision made the case, switch plate and PCB follow a **curved lower thumb edge and LCD-aligned flank**. The 2.55 mm thumb-side protrusion is removed without moving keys or widening the bay. Finger margins stay 4.75 mm; the pinky foot retains 90° backbone corners with R0.8 blends. View tools remain below the model, with clearer Part links/Fit view feedback and full-row explorer hover. [Measured view](images/revI-rim.png) · [Correction review](../design/reviews/revI-review.md#key-aligned-local-curves-and-case-variants).

Publication verified: **785 source files** match the anonymous download. The public viewer passes desktop/touch emulation, layers, frame/battery selection, JSON and exact GLB checks; the dimensioned image matches its source. [Public readback](../validation/revI-rim-publication.json).

That revision’s local viewer check: 4× CPU orbit p95 **16.7 ms**, theme change p95 **64.6 ms**, and zero orbit long tasks. Desktop/touch emulation, layers, JSON and exact GLB exports pass. Physical-phone timing remains unmeasured.

## Earlier revision I — Contour, magnetic frames and dual battery cradle

The case and PCB follow the stepped reference: rectangular pinky foot, shallow recess and continuous thumb fan. The **117 × 92.85 mm** case uses 20 control corners at R0.8. All 36 original key transforms remain fixed.

Three captive magnet/steel stations release each frame vertically; five independent internal M2 screws retain the structure without adding perimeter lobes. Both nominal **Adafruit 1570 and 301230** envelopes share one low saddle, aperture and captured cage. The viewer and FreeCAD configuration include battery selection.

The viewer passed offline desktop and emulated mobile checks, exact selected battery/frame GLB exports and JSON round trips. Local 4× CPU measurements: **16.8 ms orbit p95**, **67 ms frame-change p95**, zero orbit long tasks. Physical-phone performance remains untested.

The earlier slot/copper conflict and displaced mount were corrected without relaxing the 0.5 mm edge rule. Native solids, six frame styles, two battery envelopes, saved configurations, CAD-derived renders and the viewer are checked as digital artifacts. Routing, connector qualification, printed retention, charging and BLE remain open.

Publication verified: all **775 source files** matched the anonymous archive; public viewer bytes and actual browser-loaded geometry matched the tested source. Desktop/touch emulation, batteries, frames, JSON and exact selected GLB geometry passed. [Public readback](../validation/revI-publication.json).

[Review and limits](../design/reviews/revI-review.md) · [Mechanical checks](../validation/revI-mechanical.json) · [PCB readback](../validation/revI-electrical.json) · [Service/coupons](../validation/revI-service.json).

## Multicolor frame previews

Handheld, Retro TV and Cyberpunk now use distinct body, detail and accent colors on the existing raised faces. Larger upright previews show the corresponding meshes and palettes; one click applies both. Body-color overrides remain independent per half and survive JSON export/import. The shared palette also drives the GLB materials, FreeCAD configuration import and frame comparison image.

The former thumbnails referenced different STL files, but used one green material and a distant oblique view. Their distinct-image test did not establish readable design details. Current checks identify actual left/right raised features, preserve every original vertex/normal/triangle and verify the exported material colors. Geometry and manufacturing status remain unchanged.

Verified on the public viewer, including mobile emulation, JSON and GLB; all 579 published source files matched the tested commit. FreeCAD applied four colors per native theme/half and preserved them through save/reopen. The 4× CPU benchmark retained a 16.7 ms orbit p95 and 57.5 ms theme-change p95.

[Color and print guide](customize.md#print-a-themed-display-frame) · [Checks](../validation/viewer-multicolor.json) · [Public readback](../validation/viewer-multicolor-publication.json) · [Correction scope](../design/viewer-multicolor-workflow.json).

## Persistent component sidebar

All 12 component entries remain visible while their details scroll or collapse. Hover, focus or select a part to highlight it; the connecting line ends at its own sidebar entry. Frame previews still apply in one click. Desktop, 390 px and 320 px touch layouts, short landscape, configuration and exact GLB export passed local and public checks.

The previous floating-tag iteration passed functional tests but missed the intended sidebar relationship and had no latency acceptance. Its anchor search could run up to 192 full-scene intersection queries per camera update. Surface searching now pauses during gestures and resolves only the active component afterward; rendering is coalesced and highlights are reused.

On the same Chromium 152 setup at 1200 × 800 with 4× CPU throttling, **p95 orbit frame interval fell from 1,616.5 to 16.8 ms**, with 59 long tasks reduced to zero. **Frame-change p95 fell from 1,692.4 to 59.0 ms**. These are local benchmark results; physical-phone performance remains untested.

[Usage guide](viewer.md) · [Checks and measurements](../validation/viewer-sidebar.json) · [Public readback](../validation/viewer-sidebar-publication.json), including all 571 source-commit files · [Correction scope](../design/viewer-sidebar-workflow.json). Historical acceptance of the first visual explorer remains in its [original receipt](../validation/viewer-ux-publication.json).

## Revision H — continuous edge and printable themes

The user’s red-line reference replaces the old display notch and thumb wing with one straight inner case flank. The case is approximately **8.1 mm narrower**, keeping every switch center and angle. Sixteen intentional corners use a common **1.2 mm radius**.

Handheld, Retro TV and Cyberpunk add actual roof relief within the same bay. Plain styles remain available. The high cover ends before the thumb; base and plate continue the aligned edge. Both KiCad contours match the new CAD reference without moving footprints or changing nets. There are still **26 DRC violations and 104 unconnected items per half**.

Publication verified: all **561 source files** matched the anonymous archive. Public HTML and the browser-loaded scene matched the tested source; layers, orbit, all three themes, JSON, selected GLB geometry and narrow-screen emulation passed. Actual phone and hardware tests remain pending. [Publication receipt](../validation/revH-publication.json).

[Revision review](../design/reviews/revH-review.md) · [Keycap checks](../validation/revH-keycaps.json) · [Mechanical checks](../validation/revH-mechanical.json).

## Revision G — keycaps and frames

Opaque covers replace revF’s side rails. The separate display sled stays in place. Smooth, beveled and faceted styles share the same mounting centers, inner cavity and service openings. Bay width and top height remain 24 and 16.6 mm.

The viewer selects KLP variants by position/orientation, checks complete combinations and writes a JSON configuration used by the FreeCAD macro. GLB exports carry the active configuration. The cap check is separate from solid-part collision checks, which did not include KLP meshes in revF.

Documentation, current CAD labels, viewer and new render captions are in English. The [parts guide](parts.md) separates references from alternatives and adds technical links, supplier photos and Typeractive pack quantities. Conflicting part numbers and missing exact datasheets are kept visible.

Publication verified: an anonymous archive matched all **404 files** of the design commit; public viewer bytes matched the tested source. Keycap/frame selection, JSON round trip, exact selected GLB vertices, layers, rotation and narrow-screen behavior passed on the public URL. [Publication receipt](../validation/revG-publication.json).

[Review and limits](../design/reviews/revG-review.md) · [Keycap checks](../validation/revG-keycaps.json) · [Mechanical checks](../validation/revG-mechanical.json).

## Earlier revisions

- **RevD:** wide side-by-side electronics and one display; visual direction discarded. The render survives only in Git history.
- **RevE:** 24 mm stacked bay, two displays and a 19 mm cover. CAD-derived images replaced the stale revD render.
- **RevF:** recessed battery opening, moved controller/display and 16.6 mm open rails. Native FreeCAD source added. Approximate case depth became 94.5 mm; width remained 126.2 mm because the thumb layout stayed unchanged.

RevF’s CAD/StepUp exchange, anonymous source download and public viewer were checked; physical acceptance was not. [Historical review](../design/reviews/revF-review.md) · [publication receipt](../validation/revF-publication.json).

On September 22, 2026, Eduardo selected **Flan36** and the **Outline** logo. The current presentation shows only that selection. On September 23, the rename was extended to the repository, Pages site, current native filenames and new configuration exports. Legacy configuration imports remain supported. Geometry and unfinished electrical/physical requirements are unchanged.

The LCD-flank/curved-thumb and viewer correction is published. Anonymous source readback verified all **788 implementation files**; public browser checks passed for individual visibility, Solo/Show all, temporary X-ray hover, fixed View controls and mobile layouts. [Publication receipt](../validation/revI-lcd-curve-publication.json). Physical assembly and electronics acceptance remain open.

## 2026-10-11 — All-magnet frame closure

The six Ø2 × 4 mm steel targets are superseded by six axial neodymium magnets of the same dimensions, paired with the six Ø2 × 3 mm base magnets. Native visible labels, the BOM, viewer and print-kit joining instructions now agree. Printed geometry is unchanged; historical magnet/steel descriptions above record earlier revisions. [Identity and delivery evidence](../validation/revI-all-magnets-delivery.json). Polarity, print-in capture/temperature and whole-frame holding force still require physical checks.

## 2026-11-24 — Base after the first printed build

The first printed Flan36 case showed that the Ø1.7 mm pilots did not take the M2 screws. Every base of the four sizes now has Ø2.1 mm pilots, which took the screw without tapping on the tested printer, and solid posts under the PCB. The magnets are removed from the model, parts list, guide and print kits; their three base stations remain as open Ø2.4 mm sockets for a display frame that will hold on to the display. The glue-in print files and the magnet samples are retired; the frames are unchanged. The guide also warns that a Typeractive 301230 arrived with its plug reversed for J1 and states which way SW1 is on in each half. [CAD notes](cad.md#base-after-the-first-printed-build) · [receipt](../validation/revI-base-supports.json). Earlier receipts that bind the previous native file are history. Physical fit beyond one screw coupon is not measured.

## 2026-12-01 — Color rim after assembling the prototype

Eduardo assembled the Flan36 Color rim prototype. With the two short screws, H4 and H5, left out (an earlier change to clear their heads under the frame), the thumb end of the PCB and plate lifted, and the frame with it: the frame's south clip pulls the frame down by pushing up on the edge of the plate's opening, about 10 N, between H4 and H5, and the nearest screw was 40 mm away. All five screws are back: M2 × 6 in H1–H3, their heads on the plate, and M2 × 4 in H4 and H5, their heads on the PCB; any M2 head up to Ø4 × 2 mm, socket caps included. The south clip's beam now runs over the two heads, 1.5 × 3.5 mm, and carries the same tooth on a rigid bridge into the same groove (about 21.5 N to click, 10 N preload); the plate has Ø4.6 mm holes for the heads. The printed power-switch knobs did not work and are dropped: SW1 is moved through the window in the east wall with a toothpick or a fingernail, and a relief inside the wall lets the PCB go in straight down past the lever's tip. The Color rim plate prints face down for the bed's texture, with 0.1 mm elephant-foot compensation. The six frame designs keep their colors on the Color rim frame. The new beam and the screws in H4 and H5 are checked only in the model. [Geometry](cases.md#color-rim) · [assembly](build.md#display-frame-and-service) · [source and checks](cad.md#color-rim-case-and-frame).

## 2026-11-26 — Color rim case and display frame

The Color rim case of all four sizes now has a display frame that holds the display and clips onto the case. The display presses into the frame from below and clicks in at both long sides; two clips at the USB end, either side of the connector, click into grooves inside the north wall, and a beam clip at the south end clicks into a groove in the plate's opening, all preloaded 0.15 mm. Both came out of the prints: on 2026-11-28 the USB-end clip became two short clips, because its beam passed under the connector and the controller and kept the frame from going on and off straight up with the electronics in place; on 2026-11-29 the south clip replaced three friction posts that jammed or broke. The rim rises to 7.7 mm round the whole case with a 2.3 mm plate resting on the PCB, so Color rim uses no printed washers; with the frame installed it needs no display sled or electronics cover. The frame face is at 14.85 mm. A printed knob in the east wall was tried for the power switch; it did not work and was dropped on 2026-12-01. Solid and Level keep their published frames for now. The controller of every case style is raised to Z9.28 mm, its height measured on the first build.

Eduardo printed the Flan36 left half (Bambu Lab X2D, 0.4 mm nozzle, PLA): the case, a power-switch knob (dropped on 2026-12-01) and the frame on case coupons. The frame's friction posts jammed or broke and gave way to the south clip, which held together with the USB clips (2026-11-29). The right half and the larger sizes are checked only in the model. The USB plug goes in about 1 mm less, with its overmould at the frame wall; Eduardo accepted that. Click, pull-out and preload forces are estimates, and PLA may relax the preload over weeks. [Geometry](cases.md#color-rim) · [assembly](build.md#display-frame-and-service) · [source and checks](cad.md#color-rim-case-and-frame) · [receipt](../validation/revI-rim-frame.json).
