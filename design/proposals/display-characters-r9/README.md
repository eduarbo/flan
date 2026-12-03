# Gatito, nutria y acuario, revisión 9

Eduardo aceptó el diseño de la nutria y pidió flotación, inmersión y más
movimiento, con dos imágenes como inspiración. Rechazó el estilo de gato adulto
y pidió un gatito tierno y juguetón. Añadió un acuario a las opciones.

- Gatito negro: ojos redondos, postura agachada, salto con trayectoria, aterrizaje,
  juego con su cola y descanso. Seis poses nuevas; la animación tiene anticipación
  y regreso al suelo.
- Nutria: se conserva el arte aceptado de la ronda 8 para flotar y comer con su
  piedra. Añade giro, inmersión con ocultación bajo el agua, un intervalo en que
  sólo se ven burbujas, cabeza que reaparece y vuelta a flotar. La escena oscila
  suavemente; las nuevas poses usan la hoja anterior como referencia de identidad.
- Acuario: tres peces, aletas animadas, recorridos de ida y vuelta, plantas que
  se mecen, burbujas y alimento al teclear. Los peces se acercan al alimento.

La galería mantiene los otros seis personajes, Bongo Cat y los conceptos ya
seleccionados. Hay nueve opciones activas. La ronda 8 queda en `/characters-r8/`.
La derecha muestra animación decorativa y su estado local; no recibe pulsaciones
ni WPM de la izquierda. El tecleo continuo no reinicia una acción en curso.

```sh
node design/proposals/display-characters-r9/build.mjs
# Reutilizar el servidor existente; iniciar sólo si está detenido:
python3 -m http.server 8767 --bind 127.0.0.1 --directory build/display-concepts
# http://127.0.0.1:8767/characters-r9/
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node design/proposals/display-characters-r9/export.cjs
```

El exportador genera once GIFs de 16 segundos a 20 fps, capturas y comprobaciones
en `build/display-concepts/characters-r9/`; `gifs/revised.gif` reúne los tres cambios.
Comprueba paneles binarios de 68 × 160, actores dentro del encuadre, independencia
entre mitades, salto, intervalo sumergido, regreso a superficie, movimiento del
acuario, acciones y controles. La ocultación por agua es deliberada. Los cuadros
temporales y el navegador se retiran al terminar.

Las tres hojas originales se generaron con la herramienta integrada `image_gen`;
los prompts y hashes están en `art/`. Las referencias adjuntas no se publican.
Son propuestas del navegador, aún sin cambios a firmware, UF2 ni recibos. La
implementación final aprobada requiere `tools/build_firmware.sh` y
`tools/check_firmware.py`. Publicar requiere confirmación; no hay prueba física.
