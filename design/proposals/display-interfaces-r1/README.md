# Cuatro interfaces para Flan36

Mockups locales a **68 × 160 píxeles, blanco y negro**, solicitados como exploración
visual. No ejecutan widgets ZMK ni sustituyen el emulador del firmware en :8766.
Sincronía toma referencias de composición de Evangelion; su emblema mecánico es
original. Orbital, Vector y Terminal exploran otras interfaces retrofuturistas.

La izquierda usa capa, WPM, perfil/salida, estado de conexión y batería local. La
derecha usa sólo batería local, alimentación y enlace entre mitades; su esfera,
emblema u objeto de alambre son ilustraciones. No se inventan sensores, RSSI,
latencia, sincronización porcentual ni datos de la central recibidos a la derecha.
Los valores de los mockups son muestras ilustrativas, no lecturas de un dispositivo.

```sh
node design/proposals/display-interfaces-r1/build.mjs
python3 -m http.server 8767 --bind 127.0.0.1 --directory build/display-concepts
# En otra terminal, usando el Playwright instalado:
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node design/proposals/display-interfaces-r1/capture.cjs
```

La galería permite elegir diseño y estado (cuatro capas, batería baja, desconexión
y USB). Las texturas se aplican al modelo original de Flan36 mediante una adaptación
del módulo en memoria. Los packs y la tipografía se copian al build aislado; no se
modifica el render público, el emulador actual, ZMK, UF2 ni recibos de firmware.

`build/display-concepts/` contiene bundle, assets, PNG y verificación regenerables.
Las capturas incluyen los cuatro pares de pantallas, cada diseño sobre el teclado,
alertas de batería y Settings. Los dibujos son código nativo de interfaz y fuente
bitmap de este directorio; no son imágenes generadas por IA. El antialiasing del
modelo 3D no afecta a los lienzos monocromos de las pantallas.

Una selección visual aún requiere implementación en los widgets C, compilación
con `tools/build_firmware.sh`, comprobación con `tools/check_firmware.py` y revisión
en el emulador antes de considerarla firmware. La publicación requiere confirmación.
