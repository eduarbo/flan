# Neko y nutria, revisión 8

El gato de la ronda 7 y su estilo fueron rechazados. Eduardo eligió un gato
negro más felino, como mascota clásica de pixel art. La nutria debía flotar
panza arriba, con una piedra y comportamiento natural; la postura sentada y
el aplauso no respondían a esa intención.

Esta revisión cambia sólo esos dos personajes. Neko tiene cuerpo esbelto,
cola larga, parpadeo, acicalado y sueño. La nutria marina mantiene la postura
supina: levanta una concha, la golpea contra una piedra sobre el torso, come
y descansa. La secuencia sigue las descripciones del
[Monterey Bay Aquarium](https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/sea-otter)
y del [National Park Service](https://www.nps.gov/places/sea-otter.htm).
Es una interpretación visual simplificada, no una simulación biológica.

Las dos hojas originales se generaron con la herramienta integrada `image_gen`.
Cada una contiene seis poses en una cuadrícula de 3 × 2; los prompts exactos y
hashes están en `art/`. Las fuentes PNG no se alteran. El navegador las adapta
una vez a la resolución nativa; los detalles grises del gato se vuelven blancos
y la piedra de la nutria conserva una silueta oscura en la versión de dos colores.
Los otros seis personajes usan el mismo arte y animación que antes.

```sh
node design/proposals/display-characters-r8/build.mjs
# Reutilizar el servidor existente; si no está activo:
python3 -m http.server 8767 --bind 127.0.0.1 --directory build/display-concepts
# http://127.0.0.1:8767/characters-r8/
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node design/proposals/display-characters-r8/export.cjs
```

Diez GIFs —incluida una comparativa de los dos cambios— y capturas quedan bajo `build/display-concepts/characters-r8/`. Se conserva
la ronda anterior en `/characters-r7/`, regenerable con sus scripts. Se comprueban
los paneles binarios de 68 × 160, encuadre, poses, acciones, controles y móvil;
también se inspecciona el resultado visual. Seis poses distintas y el tecleo
continuo se verifican: más pulsaciones no reinician una secuencia de alimentación
o acicalado que ya está en curso. El exportador retira sus cuadros
temporales y cierra el navegador.

Se mantienen los ocho personajes activos, los diez conceptos seleccionados y
Bongo Cat. Son propuestas del navegador: no cambian firmware, UF2 ni recibos.
La derecha conserva estado local y animación decorativa. La implementación final
aprobada deberá pasar `tools/build_firmware.sh` y `tools/check_firmware.py`.
Publicar requiere confirmación; ningún dispositivo se ha flasheado.
