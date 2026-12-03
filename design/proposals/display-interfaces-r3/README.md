# Seis mundos más

Otros seis conceptos animados solicitados por Eduardo tras valorar positivamente
la ronda anterior: Sonar, Plasma, Obturador, Metro, Autómata e Hyperspace.
Se conserva la presentación y el ciclo de 16 segundos para compararlos; los
dibujos y movimientos son nuevos. Las rondas anteriores permanecen disponibles.

```sh
node design/proposals/display-interfaces-r3/build.mjs
# Reutiliza el servidor de la galería. Si está detenido:
python3 -m http.server 8767 --bind 127.0.0.1 --directory build/display-concepts
# http://127.0.0.1:8767/motion-03/
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node design/proposals/display-interfaces-r3/export.cjs
```

El build reutiliza el presentador y CSS de r2 mediante una adaptación en memoria.
El exportador compartido recibe destino, URL e IDs explícitos; su comportamiento
por defecto para r2 se conserva. GIF comparativo y seis individuales: 160 cuadros,
10 fps, 16 segundos, en `build/display-concepts/motion-03/gifs/`. Los PNG de
referencia, hashes y verificación se regeneran junto a ellos. Los fotogramas
temporales se eliminan después de verificar los GIFs.

El exportador comprueba 1.920 pantallas monocromas de 68 × 160, movimiento real en
cada panel, duración y número de fotogramas, selección de capa, pausa, avance
manual y layout móvil. Son mockups de interfaz: no ejecutan widgets C de ZMK.
El radar no mide distancias; las gotas, colonias y estrellas son ornamentales.
La derecha sólo representa batería local, alimentación y enlace, sin recibir
WPM ni capas de la izquierda. No se modifica firmware, UF2, sitio o emulador;
la viabilidad de refresco y consumo requiere implementación y prueba posterior.
No se ha flasheado ningún dispositivo. Publicar requiere confirmación.
