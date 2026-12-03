# Flan / nice!view — Header Tickets + Corchetes

## 1. Alcance y autoridad de las referencias

Implementar el header común de estado de las pantallas del teclado. El diseño
ya está elegido: **Tickets** para los transportes y **Corchetes** para batería.
No hay un selector de diseños en el producto. No se implementan en esta tarea
los rediseños de contenido, mascotas, gráficos, footers ni animaciones.

Orden de autoridad visual:

1. PNG nativos `reference/fixtures/` y matrices `reference/glyphs.json`.
2. Coordenadas de esta especificación y `reference/layout.json`.
3. Capturas ampliadas de `captures/`, que explican composición y estados.

El renderer Python solo produce referencias reproducibles. La implementación
debe adaptarse al renderer y al modelo de estado del proyecto, sin añadir
Python/Pillow como dependencia de firmware.

## 2. Coordenadas y composición

Coordenadas lógicas en orientación vertical; origen arriba a la izquierda.
Los rangos de esta tabla son **inclusivos**. Las APIs con tamaño o fin exclusivo
deben convertirlos explícitamente para evitar errores de un píxel.

| Elemento | Origen o rango | Tamaño / regla |
| --- | --- | --- |
| Pantalla | `(0,0)` | 68 × 160 px |
| Header | `x=0..67`, `y=0..27` | 68 × 28 px |
| Fila superior | `(0,0)` | 68 × 11 px |
| Fila de tickets | `(0,11)` | 68 × 17 px |
| Contenido restante | `(0,28)` | 68 × 132 px |
| Lateralidad | `(3,2)` | Un glifo L o R de 5 × 7 |
| Porcentaje | `y=2`, extremo derecho `x=34` | Fuente 5 × 7; avance horizontal de 6 px |
| Rayo | `(37,2)` | 5 × 7 px |
| Batería | `(44,1)` | 23 × 9 px |
| Celda USB | `x=1..32` | 32 px de ancho |
| Celda Bluetooth | `x=35..66` | 32 px de ancho |
| Separación de celdas | `x=33..34` | 2 px |

Todo el producto es negro/blanco de un bit. Las etiquetas y líneas de medición
de las capturas están fuera del producto. No se copian al display.

### Porcentaje

Texto `str(percent) + "%"`. Para `n` caracteres, ancho de avance `6*n-1`;
posición horizontal `35-(6*n-1)`. Ejemplos: `76%` empieza en `x=18`, `100%`
en `x=12`, `0%` en `x=24`. Se omite el texto cuando la opción está desactivada;
las demás coordenadas no cambian.

### Ticket

Para cada celda, con `left/right` inclusivos, usa este polígono. Sus coordenadas
`y` son relativas al inicio de la fila de tickets, no al header completo:

```json
[["left+2",1],["right-2",1],["right",3],["right",13],
 ["right-2",15],["left+2",15],["left",13],["left",3]]
```

- Activo: polígono negro y grupo icono/etiqueta blanco.
- Inactivo: fondo blanco, contorno de un píxel y grupo negro.
- Sin salida: ambos inactivos.

### Glifos y centrado

USB 9 × 11, Bluetooth 7 × 11, fuente 5 × 7. Las matrices exactas están en
`glyphs.json`; `1` dentro de esas matrices significa tinta. Invertir la tinta
solo cuando el ticket está activo. No sustituir por emojis, fuentes del sistema,
iconos vectoriales similares ni una variante distinta del logotipo Bluetooth.

Recorta el margen transparente del texto del ticket antes de centrarlo. Por
ejemplo, el dígito `1` tiene tres columnas visibles aunque el avance tipográfico
sea de cinco. Icono + espacio de dos píxeles + etiqueta forman un solo grupo.
El grupo mide once píxeles de alto y se sitúa en `y=3..13` local, es decir,
`y=14..24` global. Deja **3 px arriba y 3 abajo de la fila**; respecto al borde
recto del ticket queda una fila interior vacía arriba y abajo.

```text
x = left + floor((right-left+1-visibleGroupWidth)/2)
y = 3   # relativo a la fila de tickets
```

La diferencia entre márgenes horizontales puede ser de un píxel por paridad.
No uses padding visual arbitrario para centrar.

En espera/emparejamiento, el perfil usa un bloque 10 × 11: número centrado en
`y=1`, y tres puntos cuadrados 2 × 2 en `(0,9)`, `(4,9)` y `(8,9)` relativos al
bloque. El icono Bluetooth queda separado de ese bloque por 2 px.

## 3. Batería segmentada Corchetes

Coordenadas locales al bitmap de 23 × 9:

- Corchete izquierdo: `(2,0) → (0,0) → (0,8) → (2,8)`.
- Derecho: `(20,0) → (22,0) → (22,8) → (20,8)`.
- Segmento `i=0..4`: empieza en `x=2+4*i`.
- Lleno: rectángulo de 3 × 5, `x..x+2`, `y=2..6`.
- Vacío: guion de 3 × 1, `x..x+2`, `y=6`.

| Porcentaje entero válido | Segmentos llenos |
| --- | ---: |
| 0 | 0 |
| 1–29 | 1 |
| 30–49 | 2 |
| 50–69 | 3 |
| 70–89 | 4 |
| 90–100 | 5 |

Equivalente para enteros válidos: si `p == 0`, cero; de lo contrario
`max(1, min(5, floor((p+10)/20)))`. No usar `ceil(p/20)` ni redondeo bancario.
El adaptador debe validar el dato recibido. Un dato ausente no equivale a cero.

El estado de carga es independiente de este nivel: los ejemplos `charging-*`
usan 42 % con carga activa; `full` usa 100 % con carga inactiva. No convertir
esos valores de ejemplo en reglas de negocio. Es válido mostrar 100 % y rayo
si la fuente real todavía informa carga activa.

## 4. Modelo de estado

Mantén separados estos conceptos, aunque la API existente los agrupe:

| Dato | Significado |
| --- | --- |
| Lado físico | L o R, solo identificación espacial |
| Rol | Primaria/central o secundaria/peripheral; no deducir de L/R |
| Nivel local | Porcentaje válido de batería de esta mitad |
| Carga local | Señal de carga activa, independiente de USB/ruta/porcentaje |
| Estado USB de la ruta al host | Ausente, disponible, solo alimentación o desconocido |
| Estado Bluetooth al host | Deshabilitado, conectado, esperando, emparejando o desconocido |
| Perfil visible | Número que entiende el usuario; mapear la base de la API |
| Ruta activa | USB, Bluetooth o ninguna, según el estado operativo conocido |
| Validez de ruta remota | Si la secundaria dispone de información vigente de la primaria |
| Mostrar porcentaje | Opción de presentación; por defecto activada |

El shape de `states.json` es un formato de pruebas, no una API impuesta al
proyecto. Convención de esas pruebas: L es primaria y R secundaria. El renderer
de referencia conserva esa convención para coincidir con las imágenes ya
aprobadas. **No copiar `side == "L"` como detección del rol de hardware.**

### Transporte y salida

| Situación | USB | Bluetooth | Ticket activo |
| --- | --- | --- | --- |
| Ambos conectados; salida Bluetooth | Icono USB | Runa + perfil | Bluetooth |
| Ambos conectados; salida USB | Icono USB | Runa + perfil | USB |
| BT deshabilitado; USB operativo | Icono USB | Runa + OFF | USB |
| USB ausente; Bluetooth operativo | Icono USB + OFF | Runa + perfil | Bluetooth |
| Bluetooth habilitado sin host | Icono USB + OFF si ausente | Runa + perfil + puntos | Ninguno |
| Emparejando | Según USB | Runa + perfil + puntos | Ninguno en la fixture |
| Carga; salida USB | Icono USB | Runa + perfil | USB |
| Carga; salida Bluetooth | Icono USB | Runa + perfil | Bluetooth |
| Solo alimentación; BT deshabilitado | Icono USB | Runa + OFF | Ninguno |
| USB solo alimentación; BT operativo | Icono USB | Runa + perfil | Bluetooth |
| Ruta remota desconocida | Icono USB + ? | Runa + ? | Ninguno |

Los tickets muestran la ruta al ordenador. No describen el enlace Bluetooth
interno entre mitades ni el cable USB local de la secundaria. La carga local
sí se representa en la fila de batería de cada mitad.

USB conectado tiene **un único glifo** para `ready` y `power`. No aparece `5V`
ni otro texto distinto según la salida elegida. Bluetooth conserva la runa
entera incluso con `OFF`: sin diagonal, tachado ni sustitución por una cruz.

La salida activa se deriva de la ruta operativa conocida por el sistema, no
solo de una preferencia persistida. Tampoco promete que la aplicación del host
haya recibido físicamente cada tecla. La detección USB de datos puede tener
limitaciones: no crear certeza que la API no aporta.

### Espera, emparejamiento y avisos

Espera y emparejamiento con el mismo perfil producen **el mismo header**.
Las fixtures usan perfiles 1 y 2 respectivamente; esa diferencia de número
no es un marcador de estado. Los puntos son estáticos en esta entrega.

Los textos `ESPERA BT`, `EMPAREJANDO`, `SOLO CARGA`, `BAT BAJA`, `FALTA R` y
`SIN ENLACE` pertenecían al footer de los mockups completos. Quedan fuera del
alcance. En particular, este header muestra nivel bajo mediante porcentaje
y segmentos; no añade una alarma textual ni parpadeo.

### Datos no disponibles

No tratar Bluetooth desconectado como deshabilitado. No tratar alimentación
USB como prueba de carga química activa. No asumir que una secundaria puede
leer el endpoint actual de la primaria sin sincronización.

Si no se conoce la ruta remota, usa el estado `unknown` ya representado por
icono + `?` y ningún ticket activo, tanto al arrancar como al perder validez.
Recupera los datos al reconectar; no mantengas una selección obsoleta.

Los ejemplos de nivel/carga de batería suponen datos válidos. Si la plataforma
carece de señal de carga real, conserva esa limitación en el modelo, omite el
rayo no verificable y documenta la ausencia. Si falta el porcentaje, no inventes
0 % ni 100 %: conserva el tratamiento de dato ausente que ya tenga el proyecto,
si es explícito, u omite esa información hasta recibir una muestra válida.
Estos fallbacks técnicos no son nuevos estados visuales aprobados para sustituir
los fixtures; deben quedar identificados en la entrega de Claude.

## 5. Integración y rendimiento

- Componente o función compartida para los temas, con constantes de geometría.
- Adaptador de datos separado del render puro, para probar sin hardware.
- Actualizar al cambiar estado; reutilizar el mecanismo de invalidación y
  la cola de UI del proyecto. No introducir animaciones o sondeo agresivo.
- Respetar rotación y polaridad del display. 68 × 160 son coordenadas lógicas
  verticales; el panel está documentado como 160 × 68 antes de orientación.
- Comprobar el orden de bits y stride de la API utilizada. Un bitmap empaquetado
  por filas a un bit tiene `ceil(68/8)=9` bytes por fila, cuatro bits de padding
  por fila y 252 bytes para 28 filas. El driver puede usar otra representación.
- No añadir un adaptador de hardware, cambiar pines o migrar drivers solo por
  este cambio visual. Usar la configuración que ya funciona en el proyecto.
- Si el header anterior tenía otra altura, adaptar el contenedor a la zona
  restante de 132 px. Mantener identidad y tamaño nativo de los assets; hacer
  únicamente los ajustes de anclaje necesarios para evitar solapamientos.

## 6. Comprobaciones de aceptación

1. Los 48 PNG de referencia se reproducen sin diferencias de píxeles en el
   área 68 × 28. Comparar matrices, no bytes del archivo comprimido.
2. Confirmar 1 bit, negro y blanco, sin suavizado; glifos idénticos.
3. Confirmar centrado 3/3 px vertical y diferencia horizontal máxima de 1 px.
4. Carga USB ↔ carga Bluetooth con el mismo nivel: fila superior idéntica;
   la selección cambia únicamente en la fila de tickets.
5. Porcentaje oculto: misma posición de lateralidad, rayo, batería y tickets.
6. Bluetooth deshabilitado conserva el icono completo + OFF. Desconectado
   habilitado usa el estado pendiente, no OFF.
7. Baterías locales distintas en L/R; pérdida de enlace invalida solo la ruta
   remota de la secundaria, no su batería local ni la ruta conocida por central.
8. Probar límites 0, 1, 29, 30, 49, 50, 69, 70, 89, 90 y 100; perfil 1 y otro
   perfil configurado; espera/emparejamiento con el mismo perfil.
9. Probar USB solo alimentación + Bluetooth activo y 100 % con carga activa.
10. Revisar al menos dos contenidos existentes bajo el nuevo header, sin
    cambios de assets ni nuevos avisos en el pie.
11. Ejecutar compilación/checks pertinentes. Reportar por separado pruebas en
    renderer/visor, compilación de firmware y pruebas físicas realizadas.

La igualdad de los 48 fixtures valida el dibujo, no demuestra que todos los
inputs sean detectables por el firmware. El adaptador real necesita sus propias
comprobaciones de las señales disponibles.

## 7. Fuentes técnicas para comprobar integración

Documentación consultada el 25 de noviembre de 2026. Verificar también la
versión y configuración concretas que usa el proyecto.

- [nice!view, especificaciones del fabricante](https://nicekeyboards.com/docs/nice-view/): panel 160 × 68; orientación lógica vertical de esta UI 68 × 160.
- [ZMK, Output Selection Behavior](https://zmk.dev/docs/keymaps/behaviors/outputs): separación entre alimentación USB y salida Bluetooth; los comandos cambian la preferencia. La documentación también advierte que la capacidad del otro extremo USB para recibir entrada no siempre es detectable.
- [ZMK, Display Configuration](https://zmk.dev/docs/config/displays): configuración de pantallas y status screen. Comprobar los símbolos/API de la revisión del proyecto antes de copiar opciones.

La geometría, la batería, los glifos y los estados visuales son decisiones del
diseño aprobado para Flan, no un layout estándar del fabricante o de ZMK.
