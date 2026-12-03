# Nutria

Arte original generado con image_gen; los prompts y hashes acompañan a cada fuente.
No se descargó arte de terceros ni se atribuye aprobación artística a Eduardo.

La alimentación usa ocho poses completas de `art/feeding/two-paws.png`, registradas
sobre un mismo cuerpo a 48 × 64 píxeles. Tinta y cobertura ocupan 6.144 bytes.
Ambas patas levantan la comida hasta el hocico; tres siluetas nativas reducen el
bocado. El registro del torso, la concha vacía y esos retoques están definidos en
`../review-20261130/pack_pose_atlas.py`, sin miembros dibujados encima del sprite.
La tinta del animal conserva su identidad en claro/oscuro.

`art/motion/behaviors.png` aporta las cuatro poses de natación: 48 × 62,
2.976 bytes en `behavior-poses.h`, del mismo conversor. Sus otros cuatro
cuadros, una madre con cría dibujada como otro adulto (más estrecho, sin concha
y con otras aletas), ya no se empaquetan.

Los cuidados usan al adulto de la alimentación. `art/care/poses.json` redibuja a
mano, en filas nativas, solo la banda entre el mentón y la concha (filas 18–33):
antebrazos abiertos, la cría recibida en el pecho, abrazada, las dos dormidas,
la cría que se estira y la que mira a su madre. Cabeza, flancos, concha y aletas
son los píxeles del atlas de alimentación; con los ojos cerrados, la cabeza es
la de su pose 6. Seis bandas de tinta y cobertura ocupan 1.152 bytes en
`care-poses.h`. La cría nada hasta el flanco, sube al pecho y se va por el mismo
camino; `motion.py 23 --care` y `--family` (reflejado, tras cruzar) lo muestran.

En el agua, las nutrias sacan solo la cabeza. `art/peek/poses.json` dibuja a
mano lo que falta para eso, en filas nativas: el cuello sobre el que se yergue
la cabeza del adulto y el de la visitante (ocho filas bajo la cabeza de sus
atlas, que no cambian), la cabeza de la cría, el lomo que rueda al sumergirse y
la cola que entra detrás. Todo ocupa 286 bytes en `peek-poses.h`. Al bucear, el
cuerpo se hunde y queda la cabeza erguida entre sus ondas; mira, se agacha,
rueda el lomo, entra la cola, y bajo el agua nada su contorno con burbujas. Las
ondas se abren donde va a salir: asoma la cabeza, mira a ambos lados y el
cuerpo se tiende con lo que trajo. La mitad de las visitas llegan así, por
debajo, y solo sacan la cabeza a su lado; la mitad de las veces la cría también
se detiene con la cabeza fuera antes de subir. Las ondas son elipses partidas en
arcos que se abren y se acortan: alrededor del cuerpo que flota (una más
mientras se escribe) y de toda cabeza erguida. `motion.py 23 --dive`, `--care`
(cabeza) y `--family` (nadando) lo muestran.

La comida se recoge bajo el agua y sube en las patas, junto al cuello.
`mockup.c` coordina flotación, comer,
bucear, regresar con alimento y cruzar el combo sin detenerse en el bisel.
Los hábitos se amplían a las 2, 12 y 48 horas, con ayuda acotada de actividad:
compañía y cría aparecen en etapas posteriores. La muestra de etapa no altera
el tiempo natural guardado. Este estudio todavía no forma parte del UF2.

Regenerar desde la raíz:

```sh
python3 design/proposals/otter-perspectives-20261201/pack.py
python3 design/proposals/review-20261130/pack_pose_atlas.py
python3 design/proposals/panoramas-20261130/build.py
```

Comprobar los cuadros y transiciones con `python3 tools/display_preview/check_scene_units.py`
y `python3 design/proposals/review-20261130/motion.py 17 --study --dive --step-ms 50 --end 20000 --name otter-dive-review`.
Los manifests de captura identifican los hashes y tiempos realmente inspeccionados.

`float.txt`, `float.h`, `pack.py`, `retouch.json` y `provenance.json` conservan
la versión anterior derivada del arte R8; no se dibuja en el catálogo activo.
