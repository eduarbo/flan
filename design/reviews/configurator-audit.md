# Auditoría del configurador de firmware

Petición de Eduardo (2026-11-23): el configurador «está incompleto y hecho todo un
caos»; rediseño completo con auditoría UI/UX, claro/oscuro por pantalla (y en
runtime si cabe), quitar el interruptor claro/oscuro de página y separar el
configurador de la demo.

Base revisada: `main` en `de14819`, servido por `Iniciar Flan.command` en
`http://127.0.0.1:8770/configure/`. Recorrido completo en 1440 × 900, 1280 × 720 y
390 × 844 (49 capturas en `build/configurator-audit/before/`, ignoradas por Git) y
sondeo funcional en navegador. Referencia visual: pestaña Build del explorador.

## Hallazgos, de más a menos bloqueante

**Hacen perder trabajo o impiden terminar**

1. **Las pantallas elegidas no se guardan.** Solo viven en la URL. El lanzador abre
   una URL fija, así que cada arranque vuelve a Bongo Cat / Ventana acuática.
   Comprobado: elegir Luna / Reel y reabrir devuelve 0 / 10.
2. **Claro/oscuro no es configurable por pantalla.** Un único interruptor cambia la
   página y las dos pantallas a la vez; el esquema guarda un solo `theme` y ambos
   UF2 compilan el mismo.
3. **El almacén de compilaciones se bloquea a las 16 configuraciones** (hay 13).
   El mensaje pide «limpiar builds anteriores» y la interfaz no ofrece cómo. Cada
   tecla retocada es una configuración nueva.
4. **«Guardar e instalar» es un modal con cuatro tareas** (guardar/cargar, generar,
   instalar, ayuda): 1 223 px de contenido en escritorio y 1 497 en móvil, con
   scroll propio y encima del teclado que se está instalando. Instalar, que es el
   objetivo, no tiene sitio ni estado visibles fuera del modal.
5. **«Versión de pantalla» rompe la configuración.** Elegir «Widgets originales» o
   «Bongo + agua» cambia en silencio el layout a Flan clásico, oculta «Guardar e
   instalar» y al volver no restaura Eduardo. Son referencias de desarrollo.

**Confunden o estorban**

6. **La demo arranca sola.** Al abrir, el recorrido automático pulsa teclas y cambia
   de capa mientras se intenta configurar.
7. **Tres niveles de navegación para una tarea:** sitio → Ajustar/Comparar →
   Teclado/Mapa/Solo pantallas, más cinco desplegables. La vista inicial muestra
   101 controles; la página tiene 83 botones, 21 selectores, 34 campos y 14 notas.
8. **Editar teclas es un modo escondido.** El editor sustituye la columna, no dice
   qué hace hoy la tecla («Conservar función original») y la capa se elige en un
   selector aparte. En móvil queda encima del mapa: cada tecla obliga a subir al
   editor y volver a bajar.
9. **Los ajustes** (nombre Bluetooth, tiempos) están en un desplegable entre
   pantallas y pruebas, con su propio botón «Aplicar».
10. **Comparar no sirve para elegir:** muestra los doce diseños, pero no permite
    asignar uno a una mitad.
11. **Las pantallas no se ven como son.** En portátil se reducen a 51 × 120 px
    (escala 0,75) y el texto del firmware queda ilegible; las miniaturas del
    catálogo van a media escala.
12. **Controles de demo dentro de la configuración:** batería, USB, perfil y estado
    Bluetooth, PPM, despiece 3D, colores del teclado, velocidad del recorrido.
    Ninguno entra en el firmware.

**No siguen el sitio o son ruido**

13. **Lenguaje visual propio:** cabecera, logotipo y navegación distintos, paleta
    crema fija y títulos serif. El explorador sigue el tema del teclado y usa pasos
    numerados, tarjetas y sans. Solo existe en español; el sitio es bilingüe.
14. **Texto repetido:** antetítulo, titular, descripción, «Vista previa local»,
    estado del motor, pie con dos frases y la misma advertencia de prueba física
    tres veces.
15. **Tres guardados sin relación visible:** ediciones por perfil (automático),
    configuraciones con nombre (dentro del modal) y parámetros en la URL.

**Controles sin efecto o a medias**

- Selector de colores del teclado 3D: cambia el modelo y no se guarda.
- «1 · Derecha / 2 · Izquierda / 3 · Probar»: parecen botones y no lo son.
- Selector de cantidad en Comparar: duplica las doce casillas.
- «Despiece», insignia de volumen y casilla oculta «Recorrido en marcha».
- Motor «Bongo + agua»: duplicado en JavaScript de dos diseños ya portados a C.

**Se conserva:** simulador WebAssembly con el mismo C del firmware, mapa con las
posiciones reales, editor de acciones por catálogo, compilación verificada con
recibo e instalador con confirmación por mitad.

## Estructura nueva

- **`/configure/` — Firmware.** Una página con cuatro pasos en el lenguaje de Build
  (navegación de pasos fija, una tarjeta por paso): **Teclas**, **Pantallas**,
  **Ajustes**, **Instalar**. Las dos pantallas se ven siempre en vivo, a escala
  entera. Sin modal: guardar, generar e instalar son el paso 4. Un solo guardado
  automático; las variantes con nombre y el JSON quedan en Instalar.
- **`/configure/demo/` — Demo.** Página aparte con los doce diseños animados, el
  teclado 3D, los recorridos y los estados simulados. Separada por dirección y no
  por modo porque la auditoría muestra que el modo compartido es la causa del
  ruido (hallazgos 5–7 y 12): dos propósitos, dos conjuntos de estado y controles
  condicionados entre sí. La demo lee tu configuración y no la modifica.
- **Claro/oscuro por pantalla** en Pantallas, guardado en la configuración
  (esquema `flan-firmware-4`) y compilado en cada UF2.
- **Atajo en runtime:** acción «Pantalla: claro/oscuro» en el editor de teclas
  (izquierda, derecha o ambas), sin reinstalar.
- **Sin interruptor de página:** la página toma los colores del tema de teclado
  guardado, como el inicio y el explorador.

## Resultado

| Hallazgo | Qué cambió |
|---|---|
| 1, 15 | Un solo guardado automático (`live/store.js`); la dirección del lanzador ya no lleva estado. Las variantes con nombre y el JSON quedan en Instalar. |
| 2 | Tema por pantalla en el esquema `flan-firmware-4`, en el simulador, en las miniaturas y en el `.conf` de cada mitad. |
| 3 | El almacén conserva completas las 16 compilaciones más recientes; de las anteriores quedan los archivos entregados y se compilan de nuevo si se piden. |
| 4, 9 | Sin modal. Guardar, generar e instalar son el paso 4; los ajustes, el paso 3, y se guardan al cambiarlos. |
| 5, 6, 12 | Motores, recorridos, estados simulados y teclado 3D viven en la Demo. Firmware no reproduce nada solo. |
| 7 | Una barra de cuatro pasos sustituye modo, vista y desplegables. Firmware carga 150 KB de script en lugar de 1,5 MB. |
| 8 | El mapa abre listo para editar; el editor se acopla bajo el mapa, nombra la tecla y su función original, y la capa se elige en pestañas. |
| 10 | Pantallas muestra los doce diseños de cada mitad como miniaturas reales; elegir es un clic. |
| 11 | Pantallas a múltiplos enteros de 68 × 160 en ambas páginas, incluido el muro de doce. |
| 13, 14 | Cabecera, tipografía, pasos numerados y colores del explorador; la página toma el tema de teclado guardado y no tiene interruptor propio. |
| Sin efecto | Retirados el selector de colores 3D, el despiece, la casilla oculta y el antetítulo; los pasos de instalación son un indicador, no botones. |

La galería de referencia del puerto 8767 (prototipos en JavaScript anteriores
al port a C) se retiró: el muro de la Demo enseña los mismos doce diseños con
los píxeles del firmware. Quedan el arte original y sus renderizadores, y el
exportador de arte del firmware ya no necesita ningún servidor.

Pendiente, fuera de esta petición: la página sigue solo en español.

**Atajo en runtime.** Cabe. Sin el atajo los binarios no cambian un byte: las
referencias stock y companions recompiladas son idénticas a las anteriores. Con
él, cada mitad crece 360 bytes de flash y 48 de RAM:

| Mitad | Flash sin atajo | Flash con atajo | Stock | Partición |
|---|---:|---:|---:|---:|
| Izquierda | 311 676 | 312 036 | 337 912 | 811 008 |
| Derecha | 262 532 | 262 892 | 262 540 | 811 008 |

La derecha supera en 352 bytes la regla heredada «no más que el firmware stock»,
que le dejaba 8 de margen y no responde a un límite físico (usa el 32 % de la
partición). La regla se mantiene para todo lo demás; una configuración con el
atajo puede superar el flash stock en 512 bytes como máximo, y el recibo anota
el presupuesto aplicado. La RAM queda por debajo de stock en todos los casos.

**Verificado en navegador** (Chrome for Testing, 1440 × 900, 1280 × 720, 390 × 844
y 320 × 740): edición de teclas y ajustes con persistencia tras recargar; el
atajo invierte en el simulador solo sus pantallas, dibujadas por el C del
firmware; tema por pantalla en vivo, miniaturas y recibo; compilaciones reales de
Eduardo, Colemak-DH y Flan clásico con descargas comprobadas contra su recibo;
instalación guiada con los puntos de escritura interceptados; Demo sin escritura
sobre la configuración; uso sin conexión.

**Sin verificar en el teclado físico:** instalar estos UF2, que el atajo cambie
cada pantalla, que la derecha lo reciba por el enlace entre mitades y que el
modo se conserve tras apagar o suspender. El simulador no ejecuta esa parte.

## Primer uso con el teclado (2026-11-23)

Lo que el primer intento de instalar de Eduardo sacó a la luz, y su arreglo:

| Hallazgo | Causa | Arreglo |
|---|---|---|
| El instalador no veía el controlador que Finder sí montaba | Exigía `Board-ID: nRF52840-nicenano`; un nice!nano v2 real dice `nRF52840-nicenano-v2`. Las unidades simuladas de las pruebas llevaban el texto equivocado | Identificador leído del controlador; las pruebas usan su `INFO_UF2.TXT` real; otra unidad UF2 se nombra en vez de ignorarse en silencio |
| «Detectar controlador» no respondía | Repetía el mismo texto, y la búsqueda automática paraba al minuto | Busca cada dos segundos mientras hay una mitad elegida; el botón siempre muestra que buscó |
| Orden fijo derecha → izquierda → probar | Asistente lineal | Las tres son una elección |
| Entrar en modo de arranque exige desmontar la carcasa | El reset queda dentro, y cada layout solo traía tecla de arranque en una mitad | Acción «Modo de arranque (instalar)» (`&bootloader` de ZMK); el instalador dice qué tecla tendrá cada mitad o abre el editor para añadirla |
| Vistas previas quietas | Miniaturas en PNG; el par entraba en reposo a los 30 s | Todo son fotogramas vivos del C del firmware, en bucle |
| Vistas previas y controles repetidos por mitad | Dos galerías de doce | Se elige la pantalla, en el paso o sobre el par, y una sola galería la edita |

Una configuración con tecla de arranque mide lo mismo que sin ella (312 044 /
262 804 bytes de flash en la pareja probada).

**Sigue sin verificar en el teclado:** que la tecla de arranque lleve cada mitad
a su modo de arranque, y la instalación desde la página con un controlador real
(la detección sí se comprobó contra su unidad montada, solo leyendo).
