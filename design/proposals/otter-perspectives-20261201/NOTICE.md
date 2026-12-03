# Nutrias: perspectivas nativas

## Catálogo activo

Sólo N5 y N7 permanecen entre las nuevas ideas visibles. Las otras perspectivas
se conservan como fuentes históricas y no se ofrecen en el configurador ni
en el renderer de propuestas. La elección de la idea no aprueba su ejecución.

N7 usa `art/lateral-v2.png`, generado con image_gen el 1 de diciembre de 2026;
el prompt está junto a la fuente. `pack.py` compila cuatro poses de 60 × 31,
dos planos y 1.864 bytes. Cuerpo, reflejo y agua comparten una línea de contacto.
N5 usa seis poses de 48 × 70 y 5.040 bytes, descritas en
[su aviso de arte](../otter-native-20261130/NOTICE.md).

## Fuentes anteriores, conservadas fuera del catálogo activo

Las hojas lateral, tres cuartos, familia y cría son arte original generado con image_gen el
1 de diciembre de 2026, usando la hoja R8 del proyecto como referencia de identidad.
Se conservan las fuentes y sus hashes. No se copiaron imágenes de terceros.

pack.py compila las hojas R8/R9 y las nuevas perspectivas a dos planos de 1 bit:
tinta y cobertura. Mantiene la relación de aspecto; la nutria conserva su tinta,
rostro y vientre al cambiar de tema. El contorno exterior permite leer el pelaje
oscuro sobre agua oscura. Ninguna variante nueva se incorpora aún al UF2.

Regenerar con python3 design/proposals/otter-perspectives-20261201/pack.py y
python3 design/proposals/panoramas-20261130/build.py. Requiere ffmpeg/ffprobe de la
misma cadena de herramientas que los estudios anteriores. provenance.json
registra tamaño nativo, recorte, regla de conversión y bytes de cada hoja.

Revisar en /proposals/#nutrias/28: N6 es la referencia R8 convertida sin estirar;
N7 mira a ras del agua; N8 muestra otra anatomía desde tres cuartos; N9 sigue la
inmersión; N10 muestra cuidados con poses propias de madre y cría. En la etapa de vínculo de
N6, la cría tiene una hoja independiente de 28 × 22 píxeles: llega, se acomoda,
busca contacto y se retira sin sustituir el arte del adulto R8. Las elecciones y la aprobación artística siguen perteneciendo a Eduardo.

El progreso portable ocupa 8 bytes: tiempo transcurrido y actividad acotada.
Los hábitos aparecen a las 2 h, 12 h y 48 h; la actividad reduce como máximo
un cuarto de la espera. No hay penalización por descansar. El navegador conserva
ese estado cada minuto y al salir, nunca por tecla; la capa de dibujo no escribe
almacenamiento. El selector permite revisar etapas sin alterar el progreso natural.
Los eventos no repiten la acción anterior y alternan con pausas variables.

Comprobar con `clang -std=c11 -O1 -g -fsanitize=address,undefined
-Ifirmware/display design/proposals/otter-perspectives-20261201/check.c
firmware/display/{drawing,assets}.c -o build/art-review-20261130/check-growth` y ejecutar
el binario. La prueba incluye progresión sin teclas, límite de ayuda, saturación,
repertorio sin repetición inmediata y ciclos nativos bajo sanitizadores.
