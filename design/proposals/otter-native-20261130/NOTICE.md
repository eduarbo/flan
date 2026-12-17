# Nutria

Las dos vistas de la Nutria comparten motor (`firmware/display/otter_native.c`): flota,
come, bucea, se acicala, cuida a su cría y recibe visitas según el mismo reloj y los
mismos hábitos. Nutria la mira desde arriba; Entre mareas, de perfil y a ras del agua
(`nutria-side.h`).

Arte original: las hojas PNG se generaron con image_gen y sus prompts están al lado;
los `poses.json` se dibujaron a mano en filas nativas. No hay arte de terceros.
`../review-20261130/pack_pose_atlas.py` convierte todo a tinta y cobertura de un bit
en los `*-poses.h`. La tinta del animal no cambia entre claro y oscuro.

| Fuente | Qué dibuja | Resultado |
|---|---|---|
| `art/feeding/two-paws.png` | Ocho poses de comer, 48 × 64, sobre un mismo torso. Las dos patas llevan la comida al hocico y el bocado se reduce. | `feeding-poses.h`, 6.144 B |
| `art/motion/behaviors.png` | Las cuatro primeras poses: nadar, 48 × 62. Las otras cuatro no se usan. | `behavior-poses.h`, 2.976 B |
| `art/care/poses.json` | La banda entre el mentón y la concha (filas 18–33): recibe a la cría, la abraza y duermen. El resto es la adulta de la alimentación. | `care-poses.h`, 1.152 B |
| `art/care/pup.json` | La cría hecha bolita, cuatro poses de 28 × 22, a partir de `art/care/pup.png`. | `pup-poses.h`, 616 B |
| `art/peek/poses.json` | Lo que asoma del agua: cuellos, cabeza de la cría, lomo y cola. | `peek-poses.h`, 286 B |
| `art/side/poses.json` | Entre mareas: 34 piezas de perfil (un solo cuerpo con cadera, cuello y panza, sus patas y brazos, cabeza, concha, cría, nadadora, gaviota, lobo marino y fondo). La postura y las proporciones parten de `art/side/reference.png`. | `side-poses.h`, 1.678 B |

Regenerar y revisar desde la raíz:

```sh
python3 design/proposals/review-20261130/pack_pose_atlas.py
python3 design/proposals/review-20261130/motion.py 23 --dive --step-ms 50 --end 12000 --name nutria-buceo
python3 design/proposals/review-20261130/motion.py 9 --dive --step-ms 50 --end 12000 --name mareas-buceo
```

`--care` muestra los cuidados y `--family` los repite en la otra mitad, tras cruzar.
