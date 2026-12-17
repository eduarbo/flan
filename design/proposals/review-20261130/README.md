# Revisión de las pantallas

[PLAN.md](PLAN.md) registra qué pidió Eduardo, cómo se resolvió y qué falta. Su
primer bloque es el estado actual; el resto es historial.

- `motion.py` graba un diseño con el mismo C del firmware, cuadro por cuadro:
  `python3 design/proposals/review-20261130/motion.py 23 --dive --step-ms 50 --end 12000 --name nutria-buceo`.
  Deja GIF en claro y oscuro, PNG nativos y los hashes de las fuentes en
  `build/art-review-20261130/<nombre>/`. `capture.c` es su ejecutable.
- `pack_pose_atlas.py` convierte los dibujos de animales en los `*-poses.h` que
  compila el firmware. `poses.c` los dibuja sueltos para revisarlos.

Las pruebas y la cadena completa están en la
[guía de pantallas](../../../tools/display_preview/README.md).
