# Seis personajes animados

Neko, Luna, Ninja Frog, Fantasma, Conejito y Champiñón. Sigue la dirección visual
que Eduardo aprobó para Bongo Cat: sprites existentes sin redibujar su identidad,
con la referencia a color junto a su adaptación monocroma. Son propuestas nuevas
para revisión, no selecciones ni implementación en firmware.

Las fuentes, autores, licencias y commits están en [NOTICE.md](NOTICE.md) y
`vendor/provenance.json`. Los originales se conservan byte por byte. El constructor
verifica sus hashes y extrae las cinco parejas de bitmaps de Luna; no ejecuta
código ni instala aplicaciones de los proyectos de referencia.

Los fotogramas se recortan sólo por su margen transparente, con un rectángulo
común a todas las poses. Se amplían por enteros y se convierten a blanco y negro
en el renderizador. Neko y Luna ya son monocromos. Fantasma conserva su resolución
nativa para que sus poses de aparición de 44 píxeles quepan completas; los demás
se muestran al doble. No hay redibujo ni interpolación de ojos o contornos.

La galería incluye reproducción, pausa, línea temporal, estados de capa,
conexión, perfil 2, batería baja y USB. Los botones individuales activan cada gesto;
el campo de escritura activa los seis personajes izquierdos. La derecha utiliza
reposo y estado local, sin reaccionar a las teclas centrales. Los colores de la
referencia son ilustrativos; la nice!view utiliza dos colores.

```sh
node design/proposals/display-characters-r6/build.mjs
# Reutilizar el servidor existente o iniciarlo si no está activo:
python3 -m http.server 8767 --bind 127.0.0.1 --directory build/display-concepts
# http://127.0.0.1:8767/characters-r6/
FLAN36_PLAYWRIGHT_MODULE=/absolute/path/to/playwright node design/proposals/display-characters-r6/export.cjs
```

El resultado reproducible queda en `build/display-concepts/characters-r6/`: una
comparativa animada y seis GIFs individuales, cada uno de 16 s, 320 cuadros y
20 fps; capturas de escritorio/móvil y `verification.json`. La comparativa muestra
referencia e izquierda; cada GIF individual incluye ambas pantallas. El exportador
comprueba 3840 paneles binarios, encuadre, escala entera, gestos y controles, y
elimina sus fotogramas temporales. Revisar además las capturas para evaluar el
aspecto del personaje.

Bongo Cat queda conservado tras la respuesta positiva de Eduardo. Los nueve
conceptos previos permanecen. Los seis de esta tanda esperan su selección.
Ningún personaje de esta galería ejecuta widgets ZMK ni modifica UF2 o recibos.
La implementación aprobada requerirá build/check del firmware; publicación y
prueba física siguen pendientes.
