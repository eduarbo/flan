# Ocho personajes, revisión 7

Cambio solicitado: quitar Champiñón, mejorar Fantasma, cambiar Neko por un gatito
negro más tierno y añadir Nutria, Camaleón y Capibara. Se mantienen Luna, Ninja
Frog y Conejito, además de la selección previa y Bongo Cat.

Las cinco hojas de cuatro poses son arte generado con `image_gen`; su procedencia,
prompts y hashes están en [NOTICE.md](NOTICE.md) y `art/`. Kitty tiene ojos claros
para que sus gestos sobrevivan en blanco y negro. El fantasma ocupa más espacio
y tiene contorno fuerte. Los sprites heredados se reutilizan sin redibujarlos.

El constructor produce la galería en la URL histórica `/characters-r7/`. La ronda 6
queda en `/characters-r6/`; sus fuentes y sus GIFs se conservan como historial.
La ronda activa contiene ocho personajes y no muestra Champiñón. Los botones,
campo de tecleo, escenarios de capas/conexión/energía y controles de reproducción
se mantienen. La derecha sólo usa estado local y animación decorativa.

```sh
node design/proposals/display-characters-r7/build.mjs
# Reutilizar el servidor existente o iniciarlo si no está activo:
python3 -m http.server 8767 --bind 127.0.0.1 --directory build/display-concepts
# http://127.0.0.1:8767/characters-r7/
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node design/proposals/display-characters-r7/export.cjs
```

Se generan nueve GIFs de 16 segundos a 20 fps, capturas de escritorio/móvil y
verificación bajo `build/display-concepts/characters-r7/`. El exportador comprueba
5120 paneles binarios, encuadre de todas las poses, acciones y controles, y retira
sus cuadros temporales. La fuente generada se convierte una vez a píxeles nativos;
el renderizado posterior conserva cada píxel, sin interpolación. La apariencia
final se inspecciona también visualmente; no se deduce de los tests.

Es una propuesta del navegador. Aún no modifica firmware, UF2 ni recibos. Portar
el diseño final aprobado requiere compilar con `tools/build_firmware.sh` y
verificar con `tools/check_firmware.py`. No se publica ni se prueba físicamente.
