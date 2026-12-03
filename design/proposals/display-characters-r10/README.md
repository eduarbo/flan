# Alternativas de gatito y ventana acuática

Eduardo pidió alternativas al gatito mejorado, conservándolo como comparación.
La pecera debía ser una ventana por la que distintas especies pasaran e
interactuaran. La revisión 9 mantenía tres peces en recorridos cerrados.

Se añaden Bolita, Orejitas y Calcetines, cada uno con seis poses de juego. El
gatito actual, la nutria y los otros seis personajes se mantienen. Son doce
opciones activas. `gifs/cats.gif` compara los cuatro gatos.

La ventana ocupa la pantalla completa con dos bandas compactas de estado. Los
animales entran y salen por sus bordes; los recortes al cruzar son intencionales.
Peces pequeños, pez globo, tortuga, medusa y pulpo siguen recorridos escalonados.
Los peces se siguen y se apartan de la medusa, el globo se infla al acercarse la
tortuga, y los peces visibles se aproximan al alimento cuando se escribe. Son
gestos ilustrativos. La derecha conserva animación decorativa y estado local;
no recibe las pulsaciones de la izquierda.

```sh
node design/proposals/display-characters-r10/build.mjs
# Reutilizar el servidor existente; iniciar sólo si está detenido:
python3 -m http.server 8767 --bind 127.0.0.1 --directory build/display-concepts
# http://127.0.0.1:8767/characters/
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node design/proposals/display-characters-r10/export.cjs
```

Los GIFs de 16 segundos a 20 fps, capturas y comprobaciones quedan bajo
`build/display-concepts/characters/`. La ronda 9 se conserva en `/characters-r9/`
y sus scripts la regeneran allí. Se comprueban los paneles binarios de 68 × 160,
las poses, el salto, trayectorias que entran y salen, interacciones visibles,
alimentación, independencia entre mitades, controles y móvil. Los cuadros
temporales y navegadores se retiran al terminar.

La primera exportación mostró fragmentos de poses vecinas en dos hojas. Se
corrigieron los márgenes con `image_gen` y se añadió un rechazo al cargar una
pose de gatito que toca el borde de su celda.

Las cuatro hojas nuevas se generaron con `image_gen`; prompts y hashes están en
`art/`. Estas propuestas no cambian firmware, UF2 ni recibos. Una implementación
aprobada necesita `tools/build_firmware.sh` y `tools/check_firmware.py`. Publicar
requiere confirmación; no se ha flasheado ningún dispositivo.
