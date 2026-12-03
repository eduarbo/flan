# Interfaces en movimiento

Segunda exploración, tras el rechazo de las cuatro composiciones estáticas. Se
cambia la composición y el lenguaje de movimiento: MAGI, Campo AT, Datafall,
Reel, Topografía y Split-flap. La primera ronda se preserva.

Cada ciclo dura 16 segundos: escritura, Numbers, Symbols, Settings/perfil 2,
desconexión, batería baja y USB. Los seis pares funcionan en la galería; el GIF
comparativo y los seis GIF individuales contienen 160 fotogramas a 10 fps.

Son **mockups**, no ejecución ZMK/LVGL. La resolución de cada pantalla es 68 × 160,
con sólo negro y blanco. Los datos son ilustrativos. La derecha sólo usa sus
estados locales de batería, alimentación y enlace; el movimiento de sus gráficos
es decorativo y no representa WPM, capas ni nueva telemetría recibida de la central.
Rendimiento, refresco real y consumo de estas animaciones no están verificados.

```sh
node design/proposals/display-interfaces-r2/build.mjs
# Reutiliza el servidor local de la galería; si está detenido:
python3 -m http.server 8767 --bind 127.0.0.1 --directory build/display-concepts
# Abre http://127.0.0.1:8767/motion/
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node design/proposals/display-interfaces-r2/export.cjs
```

El exportador requiere FFmpeg/ffprobe y el Playwright instalado. Genera los GIFs
en `build/display-concepts/motion/gifs/`, comprueba fotogramas/duración, píxeles
monocromos y controles, y elimina sólo sus fotogramas temporales tras verificar.
PNG de referencia, capturas de la galería, hashes y verificación quedan en el
mismo build ignorado y regenerable. No descarga assets ni usa generación de imágenes:
las animaciones proceden del código de interfaz. La fuente de píxeles reutiliza
el alfabeto y primitivas de r1 mediante exportaciones sin cambiar su dibujo.

No cambia el firmware, el sitio público ni el emulador original. Una elección
requiere implementación C y compilación/verificación de firmware antes de darla
por implementada. Ningún dispositivo fue flasheado; publicar sigue requiriendo
confirmación de Eduardo.
