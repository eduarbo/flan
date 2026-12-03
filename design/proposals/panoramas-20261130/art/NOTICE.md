# Arte nativo de escenarios

Bosque conserva `forest-source.png`, original generado con image_gen el 1 de
diciembre de 2026. `pack_forest.py` reduce por área y umbral 120, sin tramado, a
136 × 116 píxeles (1.972 bytes). `forest-provenance.json` registra el hash y la
conversión. Agua y luciérnagas se dibujan con enteros, sin asignaciones por cuadro.
Paraíso usa `paradise-source.png`, generado
con image_gen; su prompt y hash están junto a la fuente. `pack_paradise.py` aplica
muestreo por área y umbral de luminancia a 136 × 116 píxeles, un bit por píxel:
1.972 bytes. El agua, el cielo diurno/nocturno y los actores se dibujan en C.

`fauna/deer.png` y `fauna/fox.png` son atlas originales generados con image_gen,
con sus prompts y metadatos. La conversión conserva cobertura de patas delgadas,
registra ocho poses completas y produce dos planos de un bit: ciervo 32 × 32
(2.048 bytes), zorro 32 × 20 (1.280 bytes). La locomoción, apoyo en el terreno,
contacto con agua y oclusión por árboles/puente se calculan en C.

Regeneración desde la raíz:

```sh
python3 design/proposals/panoramas-20261130/pack_forest.py
python3 design/proposals/review-20261130/pack_pose_atlas.py
python3 design/proposals/panoramas-20261130/pack_paradise.py
python3 design/proposals/panoramas-20261130/build.py
```

El manifest del paquete registra fuentes y conversores. `motion.py` produce
capturas del mismo C a resolución nativa, en ambos temas. No se usan imágenes de
mayor resolución para presentar un resultado que el display no pueda dibujar.
Estos escenarios siguen fuera de los UF2; la revisión digital no es prueba física
ni aceptación artística del usuario.
