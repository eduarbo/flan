# Configura e instala tu Flan

Abre **[Iniciar Flan.command](../Iniciar%20Flan.command)** con doble clic en esta
Mac. Arranca el servicio local y abre **Firmware** en
[http://127.0.0.1:8770/configure/](http://127.0.0.1:8770/configure/). No publica
el sitio ni instala nada como servicio del sistema.

También está en **[flankbd.com/configure](https://flankbd.com/configure/)**: ahí las
pantallas se animan en el navegador con el mismo código C del firmware, y las teclas y
las capas se editan y prueban igual que aquí. Compilar e instalar el firmware solo se
puede con el servicio local.

La página tiene cuatro pasos, siempre a mano en la barra superior. Las dos
pantallas se animan, dibujadas por el
mismo C del firmware. Todo se guarda solo en este navegador; no hay botón de
guardar.

## 1. Teclas

1. Elige el tamaño: **Flan36**, **Flan42**, **Flan46** o **Flan54**. Empieza en el
   que elegiste en la portada, y el mapa muestra todas sus teclas. Al cambiarlo, tus
   cambios siguen en las mismas teclas; los de una tecla que ese tamaño no tiene
   esperan aparte y vuelven al elegir uno que la tenga.
2. Elige un layout: **eduarbo**, **Flan clásico**, **Colemak-DH** o uno tuyo.
   eduarbo comienza en macOS y conserva su modo Winux. En las teclas que añade
   cada tamaño, la capa base trae las del firmware de ese tamaño (números, Tab,
   Esc, Shift, Ctrl…) y las demás capas dejan pasar la base.
3. En **Editar**, elige una capa y pulsa una tecla del mapa. En una pantalla
   ancha y alta el editor aparece al lado del mapa, bajo tus pantallas, así que ves el
   mapa entero y el efecto en las pantallas; en una estrecha, bajo el mapa. Todo
   está a la vista, sin listas que abrir:
   - **Tecla:** una paleta por grupos (letras, números, símbolos…), un buscador
     y **Pulsarla en mi teclado**, que toma la siguiente tecla que pulses. Con
     Ctrl, Shift, Alt o ⌘ forma un atajo.
   - **Tocar · mantener:** una tecla al tocar, y al mantener un modificador de
     cualquier lado (en el layout eduarbo también su Super, Ctrl+Alt+⌘) o una
     capa.
   - **Capa:** mantener o alternar una capa.
   - **Escritura:** mayúsculas por palabra, un modificador pegajoso (vale para
     la siguiente tecla) y repetir la última tecla.
   - **Ratón:** botones, mover el puntero y la rueda. Con la primera tecla de
     ratón el teclado se presenta también como ratón: si el ordenador no lo
     reconoce tras instalar, olvídalo en Bluetooth y vuelve a emparejarlo.
   - **Teclado:** claro/oscuro, anterior o siguiente diseño de una pantalla, perfil
     Bluetooth (elegir o borrar), salida USB o Bluetooth, apagar el teclado,
     modo de arranque, reiniciar y, en el layout eduarbo, cambiar la base entre
     macOS y Winux, cada una con lo que hace.
   - **Sin acción:** nada, o heredar la capa inferior.

   Al elegir una tecla, el editor abre en lo que hace ahora, con esa opción
   marcada y a la vista; en una tecla de tocar y mantener, también lo que
   mantiene. Todo lo que traen los layouts publicados es una de
   estas opciones. Cada elección se aplica al momento y el mapa la muestra; el
   punto marca las teclas que cambiaste. **Sin acción** (o Supr) la deja
   sin función, **Volver a la original** deshace el cambio de esa tecla y Esc
   cierra el editor.
4. En **Probar**, pulsa las teclas del mapa o haz clic en él y usa tu teclado
   actual: los números 1–6 son los pulgares de eduarbo (1 y 2 mantienen Números
   y Símbolos en los otros layouts). Tab sale. No se guarda lo escrito. Las
   pantallas dejan el tecleo de muestra y responden a tus teclas.

**Restaurar el layout original** deshace todas las teclas y capas cambiadas del
layout actual; pide una segunda pulsación en el mismo botón.

### Capas

Cada pestaña de capa lleva su nombre y, en negro, lo que las dos pantallas
muestran mientras está activa (hasta cinco mayúsculas, cifras o `! % + - . / : > [ ]`).
**Doble clic** en una pestaña la renombra ahí mismo; en la elegida, pulsar ese
nombre de pantalla lo cambia. **Enter** guarda y **Esc** deja lo que había.

- **+ Nueva** añade una capa vacía (sus teclas dejan pasar las de abajo) y pide
  su nombre; el de pantalla sale de él (Juegos → JUEG) hasta que elijas otro.
  Hasta ocho capas.
- **Arrastra** una pestaña para cambiarla de lugar. El **⋯** de la capa elegida
  tiene lo mismo: renombrar, nombre en pantalla, mover a la izquierda o a la
  derecha y **Quitar capa**, que pide una segunda pulsación. En una pantalla
  táctil, el ⋯ es el camino.
- La capa base va primero y no se quita.
- Al mover o quitar una capa, los cambios de sus teclas van con ella y las teclas
  que la activan siguen llevando a ella. Una tecla del layout que llevaba a una
  capa quitada deja de hacer nada.
- En el layout **eduarbo** las capas son las de su QMK: se pueden renombrar, no
  añadir, mover ni quitar.

### Layouts propios y compartidos

Los layouts son pestañas como las capas; los tuyos llevan un punto. Lo que se
hace con el elegido está en su **⋯**:

- **+ Nuevo → Copia de…** crea uno tuyo a partir del elegido, con sus cambios,
  y pide su nombre. **Renombrar** (o doble clic) y **Borrar layout** (segunda
  pulsación) solo están en los tuyos. Los cambios en uno tuyo no tocan los
  publicados.
- **Exportar archivo** guarda el layout en un `.flan-layout.json`; **Copiar
  enlace** copia una dirección que lo lleva dentro. Quien abra el archivo con
  **+ Nuevo → Importar archivo…** (o lo suelte sobre el paso), o abra el
  enlace, lo tiene como layout suyo. Importar también acepta una configuración
  completa de Flan. Un layout o una configuración de otro tamaño cambia a ese tamaño.
- **Importar archivo…** lee además el `.keymap` de ZMK de otro teclado de 36
  teclas (Corne, Piantor…) o de 42, 46 o 54 en el orden de Flan: cada tecla de cada capa, con las teclas, tocar ·
  mantener, capas, Bluetooth, ratón y demás acciones de esta página. Lo que no
  tiene equivalente aquí (combos, macros, otros comportamientos) queda sin
  acción y la página lo dice. Los tiempos de tocar · mantener son los del
  layout.
- Se comparten las teclas, las capas y los tiempos, no las pantallas.

Lo que hizo cada acción, o por qué no pudo, aparece en una línea bajo las capas.

### Apagar el teclado

El interruptor de cada mitad solo desconecta su batería: con el cable USB puesto
el controlador sigue alimentado y encendido aunque esté en OFF. Para apagarlo
también así, asigna la acción **Apagar el teclado** a una tecla:

- Un toque no hace nada. Al mantenerla 2 segundos se apaga la mitad derecha y,
  al soltar, la izquierda. Pulsar otra tecla mientras tanto lo cancela.
- **Cada mitad se enciende con su tecla interior del pulgar** (la más cercana
  al centro). Solo esa tecla la despierta. También vuelve al quitarle y
  devolverle la alimentación, o con el botón de reset de dentro de la carcasa.
- Apagada, la mitad no responde a las teclas ni mantiene Bluetooth.
- Si las mitades no están enlazadas, solo se apaga la izquierda.

### Eco y Normal en el perfil Eduardo

En Flan36, toca **Ajustes + Z** para alternar el modo. La capa suele llamarse
**CFG** y puede estar renombrada. La izquierda indica **ECO** o **NORM** durante
1,5 s y guarda la elección. Instala ambas mitades de la misma generación.

Los 31 diseños admiten ambos modos, incluso con diseños distintos en cada mitad.

- **Eco** viene seleccionado de inicio. Al entrar en reposo, ambas pantallas se
  pausan si alguna mitad usa batería. Con los dos USB se mantiene el ritmo habitual.
- **Normal** conserva el ritmo propio de cada diseño. El mapa de calor sigue
  esperando datos nuevos sin animarse innecesariamente.
- En ambos modos, si una batería baja al 15 % se pausa en reposo hasta recuperar
  el 20 % o conectar esa mitad. Por debajo del 10 % también se pausa durante el uso.
- Cada pantalla conserva sus indicadores locales. Si falta una lectura, se pausa
  en reposo. Al perder el enlace cada mitad usa su propia alimentación.

En **Pantallas → En reposo** puedes probar ambos modos con USB a cada lado,
en ambos o en ninguno. Es una simulación. Al regenerar se conserva la tecla
del perfil salvo que la hayas editado. El perfil Eduardo usa doble reset
físico para entrar en modo de arranque.

### Entrar en modo de arranque

El botón de reset queda dentro de la carcasa. Consulta **Instalar** para
saber qué tecla **Boot** tendrá cada mitad con el mapa elegido. La posición
depende de las capas y de las teclas disponibles. Si la posición prevista
ya tiene otra función, el configurador la conserva.

- Si el mapa instalado incluye **Boot**, mantén esa tecla 2 segundos en su
  capa. La mitad correspondiente se reinicia y aparece la unidad NICENANO.
  Pulsar otra tecla mientras tanto lo cancela.
- Si esa mitad carece de **Boot**, usa dos pulsaciones seguidas del reset
  físico. Puedes asignar **Modo de arranque** en el editor para la próxima vez.
- Para actualizar cuenta el mapa que ya está instalado. Algunas versiones
  antiguas usan un toque en lugar de una pulsación larga.

## 2. Pantallas

Arriba de cada pantalla va la misma cabecera, con cualquier diseño (68 × 28 px,
[diseño Tickets + Corchetes](../design/proposals/header-tickets/SPEC_HEADER.md)):

- **Primera fila:** `L` o `R`, el porcentaje de la pila de esa mitad y cinco
  segmentos entre corchetes. **Mostrar porcentaje de batería** activa o quita el
  número en la pantalla o pareja que editas; los segmentos permanecen.
- **Tickets:** por dónde llegan las teclas al equipo, USB o Bluetooth con su
  perfil. El relleno es la salida en uso; ninguno, si no hay una lista. Tres
  puntos bajo el perfil: espera a su equipo o se está emparejando. `OFF`: sin
  USB. La derecha lo sabe por la izquierda; sin enlace entre mitades marca `?`.
- **Abajo**, una franja de 15 px con lo que comparten las dos mitades, una sola
  vez:
  - **Izquierda, la capa:** su nombre corto en un ticket, con contorno en la
    capa base (eduarbo: macOS o Winux) y relleno en cualquier otra, como Fn
    sostenida. Un candado si sigue activa sin ninguna tecla pulsada (una capa
    fijada, como GAME); un punto si espera su único uso. Ningún layout usa hoy
    capas de un solo uso, así que el punto de capa no aparece.
  - **Derecha, las teclas en efecto, solo mientras lo están:** Ctrl, Shift, Alt
    y GUI desde la izquierda, siempre en ese orden; CW (Caps Word), Bloq Mayús,
    Bloq Núm y Bloq Despl. desde la derecha. Con más de cuatro, el cuarto lugar
    cuenta el resto (+N). Un punto en la esquina: el modificador espera su único
    uso; relleno si ya está en efecto (los one-shot de eduarbo y `&sk` lo están),
    con contorno si aún no (un `&sk` lazy). GUI se ve como ⌘ o ⊞ según Ajustes
    (en eduarbo, según la capa macOS o Winux). Los bloqueos los manda el equipo:
    macOS no tiene Bloq Núm ni Bloq Despl. La derecha lo sabe por la izquierda;
    sin enlace no muestra ninguna.
- **El diseño** ocupa 68 × 132 píxeles debajo de la cabecera. En las filas 145–159
  el fondo sigue visible detrás de la capa y de las teclas activas. Solo cada
  indicador tiene fondo opaco. En MAGI y Topografía la capa forma parte de la escena.
  Los controles y los efectos de los juegos quedan fuera del área jugable.

**Estado** permite probar uso, reposo, USB, carga, batería baja, pila agotada,
carga detenida, desconexión, mitades separadas y otra capa. No cambia el firmware guardado.

El catálogo está siempre visible, con previews estáticos del C nativo: busca,
las 31 opciones aparecen juntas, sin paginación. Pulsa una tarjeta para animarla en el par principal. **Ambas**, **Izquierda** y **Derecha** eligen qué
configuras. Claro/oscuro se aplica a esa pantalla o combo, nunca a la página.

**Comparar diseños** abre una cuadrícula plana, con búsqueda y paginación de 1 a
12 diseños. Sólo se animan los visibles. Cada combo tiene su propio tema y **Probar**
lo lleva al par principal sin alterar la configuración guardada. Comparar y
configurar son modos excluyentes; ya no hay una vista «En el teclado» ni una demo
separada. Los siete estudios nuevos se pueden probar aquí; su disponibilidad para
compilar se indica únicamente en Instalar.

### Varios diseños en el mismo firmware

El botón del nombre elige el diseño inicial; su casilla lo incluye en el recorrido
de **Anterior / Siguiente**. El inicial siempre está incluido. Cada mitad puede
tener favoritos distintos. Los atajos pueden dirigirse a izquierda, derecha o ambas.
El recorrido da la vuelta al llegar al extremo y omite los descartados. La selección
y el tema se recuerdan mediante los ajustes de ZMK; se guardan tras un minuto sin
cambios, no en cada pulsación. La derecha necesita el enlace con la izquierda.

El navegador guarda la configuración automáticamente. Una prueba temporal no
la reemplaza. El tecleo real mueve las mascotas y actualiza capas y modificadores;
no se conserva el texto. En el firmware, la actividad baja gradualmente al reposo.
El comportamiento de cada diseño respeta su naturaleza: Vida sigue evolucionando
y Pinball termina la bola y luego entra en una demostración más lenta.

Con el cable USB puesto, el sensor mide la salida del cargador, que es la pila
más 0,225 V. De ese voltaje la mitad deduce el nivel de la pila, y muestra un
rayo mientras la pila carga, hasta unos 4,18 V. Los diseños que nombran la
alimentación muestran ese voltaje («USB 4.18V»).

Al conectar o desconectar el USB, el nivel desaparece unos 2 segundos, hasta la
primera medición nueva: una tomada antes no sirve. Con SW1 apagado, el cargador
da lo mismo que con una pila llena. Por eso, con USB, el 100 % solo aparece si
la mitad vio subir la carga hasta ahí, o si leyó una pila cargada justo antes de
conectar. Si no, no muestra nivel.

Cada mitad vigila su pila, con cualquier diseño:

- **NO CHARGE / REPLUG USB:** con USB, la carga lleva 40 minutos sin avanzar. El
  cargador del nice!nano se detiene solo por seguridad (por ejemplo, con una pila
  muy descargada) y el firmware no puede reiniciarlo. Para que cargue de nuevo:
  desconecta el USB, apaga SW1, conecta el USB y enciende SW1. Conectar la pila
  con el cargador ya activo también despierta su protección si se disparó.
- **CELL EMPTY / TURNING OFF:** sin USB, la pila bajó de 3,3 V. La mitad se apaga
  a los 10 segundos para no descargarla más, que es lo que lleva al cargador a
  detenerse. También se apaga en cuanto desconectas el USB si con él la pila
  seguía bajo 3,3 V. Cualquier tecla la vuelve a encender; con el USB conectado y
  SW1 encendido carga aunque esté apagada.

Si retiras una pantalla y la vuelves a poner con el teclado en uso, se repinta
sola en unos cinco segundos; en reposo, con la siguiente tecla.

### Las dos pantallas juntas

La mitad izquierda le cuenta a la derecha, por el enlace entre mitades, cuánto
teclea cada mano, la capa y su reloj. Con eso, algunos diseños usan las dos
pantallas; la página lo muestra igual en el par en vivo:

- **Ojos:** cada pantalla es un ojo. Miran hacia la mano que teclea, parpadean
  a la vez, se entrecierran con la pila baja y se cierran en reposo. Con otro
  diseño en la otra pantalla, los dos ojos van en la misma.
- **Balanza:** una tabla cruza las dos pantallas y se inclina hacia la mano que
  más trabaja; cada lado muestra su parte del reparto. Sola, una pantalla
  muestra la balanza entera: la parte de la mano que más trabaja, la tabla con
  las dos manos y una barra con el reparto. Sin datos de la otra mano, muestra
  las pulsaciones observadas.
- **Mapa de calor:** si solo una mitad tiene este diseño, muestra las 36 teclas en dos grupos, con la carga de cada dedo. Con el mapa en las dos, cada pantalla amplía sus 18 teclas. La izquierda conoce ambas manos por los eventos del teclado. La derecha recibe la otra mano por el enlace. Si montaste un solo panel, elige otro diseño para la posición vacía. El enlace del teclado no detecta qué LCD está instalado.
- **3D:** una figura completa por pantalla. Se coordinan los giros y las transiciones,
  con piezas distintas y vistas complementarias; ninguna escultura se parte en el bisel.
- **Bongo Cat:** el gato ocupa la izquierda y **Pinball** la derecha; cada mano
  acciona su flipper. Hay impactos visibles al teclear y demostración en reposo.
- **A la deriva:** flota, abre conchas, come y se sumerge para buscar más alimento
  desde el inicio. Descansa entera en una mitad y puede emerger en la otra. A las
  2/12/48 horas de vida guardada gana destreza, visitas y cuidados con una cría.
- **Ciudad:** un solo horizonte en las dos pantallas. De noche (modo oscuro)
  luna, estrellas, un gato en la cornisa y ventanas que se encienden al
  teclear; de día (modo claro) un sol a franjas, nubes y aves.
- **Topografía:** curvas cerradas alrededor de una cumbre por ventana.
- **Luna, Conejito y Ninja Frog:** con la misma mascota en las dos pantallas
  hay una sola. Descansa en la mitad que menos usas y cruza a la otra cuando
  cambias de mano. Con **Lanzar sorpresa** hace una de sus tres rutinas.
- **Acuario:** en las dos pantallas es un solo acuario: los animales
  cruzan de una a otra y se alimenta el lado de la mano que teclea.
- **Vida:** en las dos pantallas, sus dos mundos son uno.

Con diseños distintos, cada pantalla compone su propia escena. El mapa de calor aprovecha ese espacio para mostrar las dos manos.

### Lanzar sorpresa

En el perfil Eduardo pulsa **CFG + Retroceso**. Puedes asignar la acción a otra tecla en el editor. Si ya habías asignado `toss`, se conserva. No se cambia tu lista de favoritos.

Ocurre algo propio de lo que esté en pantalla. Con el mismo diseño en las dos pantallas es una sola escena de lado a lado. Con diseños distintos, cada pantalla hace lo suyo. Dos pulsaciones seguidas nunca repiten.

| Diseño | Qué puede pasar |
|---|---|
| Bongo Cat | Teclea con furia hasta el TILT, se pelotea una bola con el pinball o toca con lentes oscuros mientras sale el MULTIBALL |
| Ramiel | Un Campo AT, el disparo del rifle de positrones con la ciudad a oscuras, o explosiones en cruz |
| Luna | Persigue la pelota, una mariposa se le posa en la nariz y estornuda, o nieva y se sacude |
| Conejito | Arranca una zanahoria, sopla un diente de león o lo sigue una nube que deja flores |
| Ninja Frog | Atrapa una mosca, esquiva un shuriken con un tronco en su lugar o corta bambú |
| MAGI | Se cierra el panal, votan las tres computadoras o se sincronizan tres señales |
| Vida | Aparece un patrón conocido que la colonia podría formar sola y sigue con las reglas de siempre |
| Sonar | Responde un cardumen, o los dos radares se unen y descubren una ballena o un submarino |
| Topografía | Tiembla, el mapa se levanta y se ve como cordillera, o sube la marea y pasa un velero |
| Acuario | Una cortina de burbujas, un cardumen que gira o una mantarraya |
| Plasma | Las gotas hacen un remolino, se juntan y estallan, o forman un corazón que late |
| Ojos | Se asustan, siguen a una mosca hasta quedar bizcos o caen hipnotizados |
| Balanza | Se posa un pájaro, dos ranas se lanzan una a otra o cruza un equilibrista |
| Mapa de calor | Una onda levanta las teclas, las recorre un gusano de luz o bailan como ecualizador |
| Ciudad | La señal del gato en las nubes, un apagón que descubre la Vía Láctea o una visita gigante. De día, un avión escribe en el cielo y llueve hasta que sale el arcoíris |
| 3D y Fractales | La figura se pliega en la siguiente. El fractal se abre en espiral sobre otra ruta |
| Nutria | Llueve sobre el agua, pasa una tortuga por debajo o una pata con sus patitos |
| Órbita | Estrellas fugaces, un lanzamiento o una llamada que el planeta contesta |
| Bosque | Una ráfaga de hojas, el ciervo viejo en el claro o un cárabo que se posa |
| Expreso | Pasa otro tren, un túnel o un aguacero con gotas en el vidrio |
| Abismo | Se enciende el plancton, se abre un ojo enorme o baja un submarino |
| Canales | Fuegos artificiales, farolillos que suben o las palomas del reloj a las tres |
| Paraíso | Pelícanos que pescan, una ballena jorobada o tortugas que corren al mar |
| Callejón | Cohetes, un ovni que se lleva a un gato o un eclipse que invierte la luz |
| Callejón mexicano | Lo mismo con un perro, o pasa alguien del barrio: el perro y su balón, el panadero o el camión del fierro |
| Viaje en bici | Crecen hongos, la bici vuela frente a la luna o todo se derrite |
| Snake, Rebote y Pong | Debajo del tablero: luces, una persecución, marcianos, la ola del estadio o una ficha. No se tocan jugador, pelota ni marcador |

A veces, en lugar de eso, llega **el Vacío**, inspirado en el de r/place: una mancha negra nace en un punto, crece por ramas, espirales o una retícula, se come el dibujo y después lo devuelve. Nunca sale dos veces seguidas ni en los juegos.

Puedes pulsar varias veces: los efectos se suman, hasta cuatro a la vez. Luna, Conejito y Ninja Frog prefieren terminar lo que hacen. Un corazón confirma que te oyeron y lo siguiente empieza al acabar. 3D y Fractales también esperan su turno.

Si los dos lados tienen el mismo inicio y los mismos favoritos, **CFG + O** y **CFG + U** vuelven a alinearlos al avanzar o retroceder. Los inicios o favoritos distintos conservan recorridos independientes. Instala las dos mitades de la misma versión.


MAGI muestra la capa bajo su consola y Topografía en una placa junto al WPM. Ciudad usa la franja inferior compartida. El candado indica una capa fija.

| Diseño | Qué puedes leer o ver al teclear |
|---|---|
| Bongo Cat | Gato con acentos del golpe, historial de WPM y sucesos ocasionales. Pinball en la derecha: paletas por mano, rebotes, puntuación acotada y demostración lenta en reposo. |
| Ramiel | Diez formas geométricas se abren, defienden, cargan y atacan; en pareja hay un solo ángel, a la derecha. Las baterías de Tokio-3 ocupan la izquierda y el disparo cruza la separación física. A solas conserva al ángel y su ciudad. |
| Luna, Conejito y Ninja Frog | Luna corre junto a pinos anclados al relieve, con luna de noche y sol de día. Conejito da saltos breves sobre la hierba y recupera el ciclo de carrera. Ninja Frog gira sobre piedras y juncos. Cada objeto puede rebotar, flotar o hacer saltar a la mascota. A solas, el suelo avanza con la distancia recorrida y se queda quieto al descansar. En pareja, la cámara es fija: la mascota cruza y descansa entera en una mitad, también en reposo o con batería baja. |
| MAGI | Consola de actividad y capa; pulsos al teclear y lectura de velocidad. La inspiración es visual, sin nombres de personajes. |
| Sonar | La izquierda dibuja la onda del WPM y la derecha barre el radar. Los contactos aparecen al alcanzarlos el barrido y se apagan gradualmente. Cada eco nace en la posición de una tecla local y completa su expansión, incluso durante una ráfaga. |
| Topografía y Plasma | Las teclas guían la colina o la gota por la cuadrícula de esa mitad. El relieve crece mientras tecleas y se disipa al parar. En eco las curvas y el plasma siguen moviéndose despacio. |
| A la deriva | Vista desde arriba: alimentación completa, inmersión, reaparición con comida y agua que responde a su movimiento. La edad añade encuentros y cuidados; el progreso natural persiste sin acelerar al usar las muestras. |
| Acuario | La campana de la medusa se contrae y sus filamentos siguen la corriente. Un cazador amaga ante el pez globo. El tiburón viene del fondo, abre y cierra las fauces, pasa frente al cristal y los habitantes regresan en nuevas rondas. Una porción de cuatro granos dura hasta 40 segundos: peces cercanos la interceptan con la boca; lo que no comen llega a la arena, reposa y se mezcla con ella. Las teclas durante esa porción no reinician la caída. |
| Callejón mexicano | El tianguis, la plaza, la cancha, el malecón, el atrio, los talleres, la subida, la feria, las vías y los patios cambian de orden en cada vuelta. Al llegar al agua puedes cruzarte con una panga de pesca o con una trajinera de arco florido. En el cruce pasa un tren de carga. Busca al gato que se roba el pescado. El recorrido acelera al teclear. Al entrar en reposo, la cámara se detiene y puedes ver cómo se mueve el barrio. Al elegirlo de nuevo puedes entrar en otra cuadra. |
| Fractales | La cámara profundiza en una espiral y acelera al teclear. Cada acercamiento revela nuevos bordes sin regresar al plano inicial. Con el mismo diseño a ambos lados, el centro está en la unión de las pantallas. |
| Ojos | Las pupilas siguen la columna, la fila y el escalonamiento de la última tecla, incluidos los pulgares. Con ambas mitades conectadas, también siguen las teclas de la otra mitad aunque muestre un diseño diferente. Los párpados bajan al parpadear o sostener un modificador. Bajo el ojo izquierdo queda la tendencia del WPM. |
| Balanza | Cada mano emite arena hacia su platillo. El peso aumenta al caer los granos; el brazo se inclina y los platillos permanecen horizontales. La arena drena lentamente. |
| Mapa de calor | Una tecla conserva su trama de uso cuando se ilumina. Las barras resumen meñique, anular, medio, índice y pulgar por separado para cada mano. |
| Ciudad | Una ráfaga lanza fuegos artificiales de noche o un globo de día. El lanzamiento sigue su trayectoria al parar de teclear. En pareja usa una trayectoria continua entre ambas ventanas del horizonte. Hay visitas ocasionales de un OVNI, un dirigible tras los edificios y peces que salen de un portal; comparten coordenadas entre las dos pantallas. |
| 3D | Flan estriado con caramelo y plato, teseracto, toroide y cinta de Möbius. En los últimos dos segundos de cada turno se descubre la pieza siguiente. El tecleo acelera el giro. En combo hay una figura completa en cada pantalla y transiciones coordinadas, con dos piezas diferentes. |

**Vida** conserva las reglas de Conway, sin reinicios ni
semillas por capa. Cada pantalla tiene su mundo, de 22 × 40 celdas y cerrado
sobre sí mismo; la izquierda muestra las generaciones vividas y la derecha su
población. Las cifras quedan bajo las 40 filas de celdas. Cada cuatro pulsaciones
de una mano siembran un planeador en su mundo: sin eso, un mundo tan pequeño se queda quieto en minutos. Con
Vida en las dos pantallas, lo que sale por un borde entra en la otra.

- **Reposo vivo.** En standby evoluciona una generación cada dos segundos, sin pedir teclas ni reiniciar el mundo. Una pila por debajo del 10 % detiene el trabajo; el sueño profundo del microcontrolador conserva el último mundo y no simula tiempo apagado. El contador se abrevia con K/M/G y se satura antes de desbordarse.
- **Se conserva.** El mundo se guarda en la memoria del teclado al entrar en
  reposo, cada cinco minutos de uso y al quedar la pila baja. Sigue donde
  estaba tras apagarlo, agotarse la pila o reinstalar el firmware; un corte
  seco con el interruptor pierde como mucho esos minutos.
- **La izquierda lleva los dos mundos.** La mitad derecha no puede enviar nada
  a la izquierda. La izquierda calcula ambos y le manda su copia a la derecha
  al conectarse, al entrar en reposo y cada diez minutos de uso; durante esa
  copia, unos ocho segundos, las teclas no siembran.

## 3. Ajustes

Nombre Bluetooth, tiempo para mantener, repetición de toque y tiempos de reposo
y suspensión, cada uno con lo que hace y su rango. Los tiempos se cambian con −
y + o escribiendo el valor. Se guardan al cambiarlos; un valor fuera de rango
explica por qué, queda marcado y no se guarda. eduarbo conserva la repetición
de toque en 0 para sus gestos.

**Bloqueo de capa** mantiene activa una capa al soltar su tecla. Mantenla sola
durante 3 s. Pulsa la misma tecla o Esc para salir de inmediato. El teclado
consume esa pulsación. Si usas otra tecla antes del plazo, la capa funciona
solo mientras la mantienes. Puedes elegir de 1 a 10 s o 0 para desactivar el
gesto. El cambio de tiempo se aplica al generar e instalar el firmware.

En el mapa eduarbo, mantén **Tab** para fijar Símbolos. Los acordes de Ajustes
y Funciones conservan su comportamiento. Para fijar otra capa, asigna a una
tecla **Mantener capa** o una tecla de toque con capa al mantener.

**Tecla GUI** elige cómo se ve GUI en la pantalla derecha: **⌘ Command**
o **⊞ Windows**. El teclado no puede saber qué sistema usa el equipo, así que
se compila; eduarbo no la tiene: sigue su capa macOS o Winux.

## 4. Instalar

**Generar los UF2** compila y verifica las dos mitades en esta Mac (alrededor de
un minuto) y muestra su avance. Una configuración idéntica reutiliza los
archivos si siguen verificados; cambiarla requiere generar de nuevo. El
simulador funciona sin el servicio local; compilar e instalar lo necesitan.
Esta versión prepara **Flan36, Flan42, Flan46 o Flan54 con nice!nano v2 y dos nice!view**;
los archivos llevan el nombre del tamaño (`flan42-left.uf2`…).

Antes de conectar baterías, prueba por USB. Revisa orientación, soldaduras y
polaridad; no cierres el puente **BOOST**. La [guía de nice!nano](https://nicekeyboards.com/docs/nice-nano/getting-started/)
recomienda probar el firmware antes de conectar la batería.

Elige **Derecha**, **Izquierda** o **Probar**: el orden es tuyo y puedes
instalar una sola mitad. La página propone la izquierda primero.

1. Conecta solo esa mitad con un cable USB de datos y ponla en modo de
   arranque: con su tecla Boot o pulsando reset dos veces. Aparece la unidad
   **NICENANO**; la página la busca sola cada dos segundos y **Detectar
   controlador** la busca al momento. Bajo las instrucciones se indica qué tecla
   Boot tendrá esa mitad con esta configuración, o que no tendrá ninguna.
2. Confirma qué mitad conectaste y pulsa **Instalar**. Mientras copia, la
   página pide no desconectarla. Al terminar muestra un único resultado, con un
   botón hacia el siguiente paso (la otra mitad o Probar):
   - **Instalada.** Recibió el firmware completo y se reinició sola; su unidad
     NICENANO se retira y el sistema puede avisar de que el disco no se expulsó: es
     lo esperado. Ya puedes desconectarla. De la izquierda, la página comprueba
     además que la Mac la reconoce como teclado por USB; de la derecha solo lo
     confirma su pantalla, que debe mostrar el diseño.
   - **Sigue en modo de arranque.** La copia terminó pero el controlador no la
     aplicó: instala de nuevo.
   - **La copia se interrumpió.** Dice cuánto llegó: vuelve al modo de arranque
     e instala de nuevo.
3. **Probar:** alimenta ambas mitades (sin baterías, dos cables USB). La
   izquierda envía las teclas al ordenador. Prueba todas las teclas, capas,
   modificadores, ambas pantallas y el atajo de claro/oscuro si lo asignaste.

Los controladores se identifican igual: el software no distingue qué mitad
conectaste, por eso se confirma cada una. Solo se acepta un nice!nano v2; otra
unidad UF2 se nombra y se ignora. Varios controladores en modo de arranque, un
archivo cambiado o una copia interrumpida detienen la instalación; no hay
reintentos automáticos. Comprueba si arrancó antes de repetir.

En **Descargas y verificación** están el ZIP con ambos UF2, cada mitad por
separado y el recibo; también puedes copiar tú un UF2 a NICENANO. En
**Configuraciones guardadas** guardas variantes con nombre: cada una muestra lo
que contiene, con **Cargar** y **Eliminar** (segunda pulsación para confirmar).
También puedes exportar o importar un JSON. Los archivos publicados del sitio no cambian.

Para Bluetooth, selecciona un perfil libre, desconecta el USB de la izquierda y
empareja el nombre elegido en macOS. Comprueba reconexión, reposo y despertar.
Las mitades se enlazan solas; consulta [la ayuda de ZMK](https://zmk.dev/docs/troubleshooting/connection-issues)
si no ocurre. No borres emparejamientos como paso rutinario de actualización.

La comprobación que marques se registra **como confirmación tuya en este
navegador**.

## Alcance actual

- El dibujo de las pantallas y los gestos de eduarbo comparten C con el
  firmware. Flan clásico y Colemak usan un modelo de entrada en el simulador;
  sus asignaciones se contrastan con los bindings compilados.
- El editor cubre un catálogo fijo de acciones y las capas existentes. No genera
  código arbitrario ni edita los gestos del QMK de referencia.
- Los UF2 se compilan y comprueban antes de ofrecerse.
- Una unidad UF2 no guarda el archivo, así que no se puede releer. «Instalada»
  se deduce de que el controlador solo se reinicia por sí mismo al recibir el
  archivo completo; que el teclado funcione lo confirmas tú en Probar.

Los comandos de regeneración y pruebas están en el
[README técnico](../tools/display_preview/README.md#firmware-page-and-demo).

## Reposo profundo y animación de encendido

El firmware incluye el sueño profundo de ZMK: reposo a los 30 segundos y apagado
tras 15 minutos sin actividad, salvo alimentación USB. Una tecla despierta la
mitad; el apagado manual explicado arriba usa su tecla específica. Al entrar en
sueño profundo se pausa también el temporizador de animación. Los tiempos se
configuran en Ajustes.

En Ajustes eliges la animación de encendido: **Sello**, **Destello**,
**Encuentro** o ninguna. Se muestra al encender cada mitad, hasta que se
conecta, y **Ver arranque** la reproduce en la página.

## Compilar en tu Mac

El simulador funciona en el navegador sin un servidor de render. Compilar UF2
requiere el entorno local de ZMK: en la web pública configuras y exportas.

1. Prepara el [workspace y toolchain de firmware](firmware.md#prepare-a-new-workspace).
2. En este checkout, inicia `Iniciar Flan.command`. El [servicio local](../tools/display_preview/README.md)
   verifica sus dependencias antes de compilar; conserva el workspace externo limpio.
3. Importa tu configuración exportada en `/configure/`, revisa las teclas y las dos
   pantallas y abre **Instalar**. Genera el par y espera su comprobación.
4. Sigue la guía de la página para entrar al bootloader e instalar **una mitad cada
   vez**. Comprueba la unidad NICENANO y el lado antes de escribir. La primera
   instalación necesita el reset físico si el firmware actual no tiene atajo Boot.
5. Tras instalar ambas mitades, comprueba teclas, Bluetooth, pantallas y despertar.
