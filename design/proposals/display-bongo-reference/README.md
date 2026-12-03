# Bongo Cat: referencia fiel

Corrección de los bocetos de r4 y de una generación posterior rechazada por
alterar la cara y añadir un cachete. La comprobación anterior de píxeles y GIFs
probaba funcionamiento, no fidelidad al personaje. Esta versión utiliza los
sprites del proyecto que coincide con la segunda foto de referencia, sin
redibujar ni escalar su geometría.

Fuente: [VostokLabs / Bongo Cat Monitor](https://github.com/vostoklabs/bongo_cat_monitor/tree/104701e111b203fcbfa904f8b6d2f52db8864ff6/Sprites),
commit `104701e111b203fcbfa904f8b6d2f52db8864ff6`. Los PNG originales, licencia MIT,
instrucciones de composición y hashes están en `vendor/vostoklabs/`. El constructor
verifica los hashes antes de copiar los recursos. No se ejecuta ni instala la app
del proyecto de referencia.

El personaje de 64×64 ocupa 64×64 píxeles en una pantalla de 68×160. La vista de
referencia conserva los colores originales; las pantallas aplican sólo una
paleta de dos colores: contornos y almohadillas negros, teclas claras y fondo
blancos. La composición conserva el orden original: cuerpo, cara, teclado, patas
y efectos. La secuencia de tecleo es izquierda, arriba, derecha, arriba. Se
pueden inspeccionar las patas por separado o teclear en el campo de prueba.

La derecha sólo usa reposo, parpadeo y sueño con batería baja; no recibe teclas
ni WPM centrales. La interfaz incluye las cuatro capas, perfiles 1–5, Bluetooth,
desconexión, USB y batería baja como estados de demostración. Conserva los nueve
conceptos anteriores. Eduardo aprobó esta dirección visual el 2026-11-14 y
Bongo Cat se suma a la selección conservada; aún no implica aprobación de
implementación en firmware.

```sh
node design/proposals/display-bongo-reference/build.mjs
# Reutilizar el servidor de conceptos existente, o iniciarlo si no está activo:
python3 -m http.server 8767 --bind 127.0.0.1 --directory build/display-concepts
# http://127.0.0.1:8767/bongo/
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node design/proposals/display-bongo-reference/export.cjs
```

El exportador genera un GIF de 16 segundos y capturas en
`build/display-concepts/bongo/`, verifica los controles, las poses, el tamaño
nativo sin remuestreo, 320 paneles monocromos y la selección conservada. Elimina
sus fotogramas temporales al terminar. Inspeccionar además las capturas frente a
la referencia: las comprobaciones digitales no deciden el gusto de Eduardo.

Es un estudio visual del navegador, no ejecución de widgets ZMK. El emulador del
firmware actual sigue en el puerto 8766. No cambia UF2 ni recibos; portar una
propuesta aprobada requerirá compilar y verificar el firmware. Publicación y
prueba física siguen pendientes.
