# Selección · 2026-11-20

Los doce ejemplos de `design/proposals/display-interface-selection.json`, en el
orden de Eduardo, son los que se portaron a C en `firmware/display/`. Se ven
animados, con los píxeles del firmware, en la Demo local
(`http://127.0.0.1:8770/configure/demo.html?mode=compare`).

La galería de prototipos en JavaScript que los mostraba (puerto 8767,
`tools/display_preview/build_library.mjs`) se retiró el 2026-11-23: la Demo la
reemplaza. El arte original y sus renderizadores siguen en estas carpetas, y
`tools/display_preview/export_firmware_assets.mjs` los empaqueta para el
firmware sin necesitar ningún servidor. `build.mjs` conserva la regeneración
histórica de r4.

# Exploración histórica de personajes

En la selección del 14 de noviembre se conservaban los seis conceptos de r2 y Sonar, Plasma y Autómata de r3.
Obturador, Metro e Hyperspace quedan archivados fuera de la selección activa;
se preservan sus fuentes y entregables. La selección está en
`design/proposals/display-interface-selection.json` y se muestra en `/selection/`.
Conservar un concepto no aprueba implementarlo en firmware.


La nueva exploración incluye Bongo Cat, Dino, Flanito, Rana Zen, Robotito y
Acuario. Son dibujos originales en código de interfaz; no se descargaron sprites.
La referencia a Bongo Cat es visual. Alternancia de patas, parpadeos, saltos,
temblores y burbujas se acompañan de gestos de batería baja y alimentación USB.
Los seis fueron rechazados por su calidad visual y permanecen como historial.
La revisión de Bongo Cat usa los sprites de referencia en
[display-bongo-reference](../display-bongo-reference/README.md), en `/bongo/`.
La selección activa se redujo el 20 de noviembre a doce ejemplos; ver el índice canónico.

```sh
node design/proposals/display-interfaces-r4/build.mjs
# Reutiliza el servidor de la galería; si está detenido:
python3 -m http.server 8767 --bind 127.0.0.1 --directory build/display-library
# http://127.0.0.1:8767/selection/

```

El presentador, la hoja de estilos y exportador de r2 se reutilizan. La única
modificación en r3 es exportar la primitiva de relleno de polígonos; sus dibujos
se conservan. Siete GIFs de 160 fotogramas, 10 fps y 16 segundos; capturas y
verificación quedan bajo `build/display-concepts/motion-04/`. Son regenerables;
el exportador elimina sus cuadros temporales después de verificar los GIFs.

No es ejecución de widgets ZMK: los gestos responden al guion de la demo. La
derecha utiliza sólo su batería, alimentación y enlace, con un reloj decorativo;
no se añaden eventos de tecla ni WPM de la central. Firmware, UF2, recibos y
emulador original no cambian. La implementación C, refresco y consumo deben
validarse después de elegir; publicación requiere confirmación. Ningún dispositivo
se ha flasheado.
