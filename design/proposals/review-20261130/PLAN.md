# Flan36 — plan de revisión y desarrollo local

## Control actual de las pantallas · 17 de diciembre de 2026

El resto del documento conserva el historial. Para retomar la revisión,
usar este bloque y la evidencia de la versión correspondiente. Registrar
cada petición con su alcance, efecto esperado y prueba. Si falla o falta
un caso, mantenerlo abierto con el ID, la mitad y la acción que lo
reproduce. Corregir y repetir la revisión completa afectada. Separar la
respuesta al comando, la variedad y el juicio visual sobre la escena.

| Resultado solicitado | Estado local | Evidencia y límite |
| --- | --- | --- |
| Revisión visual de principio a fin | Once pasadas completas con correcciones, duodécima en pausa | Eduardo revisa antes en el teclado. Al retomar, recorrer las 66 secuencias completas y repetir si aparece otro defecto. |
| Análisis de movimiento y selección visual | Segunda pasada sin otro defecto reproducible en la muestra | El análisis automático cubrió todos los cuadros. La inspección visual anterior cubrió fragmentos de cada diseño y zonas señaladas. |
| Sorpresas propias de cada vista | Rehechas el 16 de diciembre, por probar en el teclado | Sección «Sorpresas propias de cada vista». Película de todas en `build/display-preview/sorpresas.mp4`. |
| Firmware que cabe en el controlador | Corregido e instalado el 17 de diciembre | Sección «Tamaño que admite el controlador». El par anterior no podía instalarse en la izquierda. |
| Sorpresas solas, eclipse, nutrias, ciudad y el resto del encargo del 17 | Hecho el 17 de diciembre, por instalar | Sección «Sorpresas solas y escenas vivas». Par `eaa99e32…`. Eduardo revisa en el teclado. |
| Escenas compartidas con mitades encendidas a destiempo | Corregido el 17 de diciembre, por instalar (también va en `eaa99e32…`) | Sección «Mitades que se encuentran a destiempo». Par `b480bfe4…`. |
| Solo los diseños vigentes | Hecho el 16 de diciembre | Sección «Entre mareas y limpieza». 31 diseños, sin nutrias descartadas ni estudios. |
| Palo en cada diseño | Verificado en el mismo motor | 496 de 496 respuestas. El registro por ID está en `palo.json` y las grabaciones sincronizadas en `palo.html`. |
| Detección de omisiones | Verificada | Los siete casos de `test_motion_review.py` cubren omisiones, duplicados, orden, duración por pista y estado después de un fallo. Cambiar entre sí los tiempos de Rebote antes pasaba inadvertido pese a recortar la partida. |

### Sorpresas solas y escenas vivas · 17 de diciembre de 2026

Commits `c565990` y `1700830`. Eduardo pidió que las sorpresas también
llegaran solas, quitar el Vacío y corregir lo que no se movía con la
escena o no reaccionaba a la acción.

- Las sorpresas llegan solas: la primera entre 40 y 100 s después de
  despertar y luego cada 70 a 170 s. La tecla las pide al momento.
- El Vacío se quitó del firmware. La sección «Sorpresas propias de cada
  vista» lo describe como estaba el 16.
- Callejón: el gato y el perro corren de perfil a nuestra velocidad hasta
  que el ovni se los lleva. El eclipse cubre el sol o la luna llena de cada
  calle; la luz baja y vuelve poco a poco. El callejón japonés tiene sol y luna.
- Bosque: una ardilla en el puente reemplaza al venado blanco.
- Bongo cat: lentes que caen derechos, onomatopeyas manga y destellos nuevos.
  Las mascotas abren la boca y reaccionan con la cara.
- Entre mareas y Nutria: duermen, cazan la presa que está a la vista y
  conviven con foca, cormorán, pelícanos, lobo marino y gaviota. Los patos
  ya no pasan por debajo de la nutria.
- Ciudad: reptil gigante redibujado, sus defensores y el acto DUELO contra
  tres rivales. Acuario: peces payaso, morena y un buzo. 3D: nudo de
  trébol, estrella de Kepler y doble hélice. En bici: espejo y caras.
- Memoria: el arte que solo dibuja un diseño (nutria de frente, nutria de
  lado, bosque, tren, paraíso, cada mascota y el gato) vive comprimido en
  flash y se infla para ese diseño en un búfer de 6 236 bytes
  (`tools/display_preview/pack_art.py`). Los actos siguen sin comprimir.
- El par configurado mide 550 360 bytes en la izquierda, 2 560 bajo el
  límite del bootloader, y la RAM queda bajo la de stock en ambas mitades.
  El margen se mide siempre en un par configurado: el keymap suma ~15,7 KB.

### Tamaño que admite el controlador · 17 de diciembre de 2026

La mitad izquierda se quedaba en modo de arranque con los pares
`d982efe2…` y `c8a78c2f…`. El bootloader 0.5.0 del nice!nano v2 no
escribe nada desde 0xAD000: admite 552 960 bytes y la izquierda medía
593 664. Rechazaba los últimos 159 de 2319 bloques y esperaba el resto.
Las comprobaciones solo miraban la partición de Zephyr, de 811 008 bytes.

- La izquierda baja a 546 304 bytes y la derecha a 488 448, con los 31
  diseños. Quedan 6656 y 64 512 bytes libres.
- No se dibuja nada distinto: 218 492 cuadros iguales antes y después, con
  sorpresas, Vacío, mitad sola y los dos temas.
- «En bici» dividía entre cero al brotar un hongo, lo que reiniciaba la
  mitad. Corregido. Otros 5,1 millones de cuadros no encontraron más casos.
- La compilación se detiene si una mitad no cabe. El instalador compara el
  archivo con lo que admite el controlador conectado antes de copiar.
- Todo arte nuevo se mide en la izquierda, que es la mitad justa.
- Después de una copia que no terminó hay que pulsar dos veces el reset. El
  bootloader sigue contando los bloques del archivo anterior y otro de
  distinto tamaño tampoco termina. El instalador ya lo exige.
- El par `1ba6a62b…` quedó instalado en las dos mitades a las 13:28. Falta
  que Eduardo revise Entre mareas y las sorpresas en el teclado.

### Mitades que se encuentran a destiempo · 17 de diciembre de 2026

Con el Callejón, la derecha se quedaba en el logo si se encendía después
de la izquierda, hasta reiniciar las dos a la vez. ZMK da la derecha por
conectada antes de encontrar dónde escribirle y tira sin aviso lo que se
manda mientras tanto: el principio de la escena se perdía y la izquierda
no lo repetía. En reposo no volvía a intentarlo nunca.

- La izquierda espera a que salga su primera escritura a la derecha (o
  5 s), y cada enlace nuevo vuelve a empezar la escena desde cero.
- La escena se manda dos veces, la segunda 3 s después, también en reposo.
- Ya no hay logo de espera: cada mitad sigue con su propia escena hasta
  recibir una copia entera, y un corte o una reconexión no la reinicia.
- Una batería sin leer cuenta como llena, no como vacía.
- `tools/display_preview/check_split_link.py` reproduce los arranques:
  antes, hasta 33 s en el logo y 12 casos sin unirse nunca en reposo;
  ahora, 0 tardíos en 11 diseños × 12 historias × 12 variantes, el peor
  en 8,0 s, contando el tiempo que tarda el enlace.
- Flash: izquierda 546 048 bytes de 552 960, derecha 487 936.

### Movimiento · revisión visual completa desde `1e7eefa`

La revisión anterior combinó métricas completas con muestras visuales.
Este registro separa las dos cosas. Cada pasada visual abarca las 33
parejas y las 33 combinaciones mixtas del recorrido, incluidos los tres
diseños de archivo, las pausas y los cuadros idénticos.

- Primera pasada completa, 66 de 66. La viga de Balanza compacta se quedaba
  horizontal en los 384 cuadros previos a Palo. El redondeo ocultaba la
  diferencia de carga. Se ajustó la respuesta sin cambiar los porcentajes.
  Se diferenciaron las carreras de mascotas y los cruces de primer plano,
  se corrigieron los saltos de generación de Vida y se acotaron las caras
  de nutria, el encuentro de Abismo, la luna de Órbita y los vértices 3D.
  Acuario recupera sus peces pequeños después del tiburón. Se separó el
  sorteo compartido de la interpretación de cada vista.
- Segunda pasada completa, 66 de 66. Algunas trayectorias cruzaban rótulos
  y caras. Los dos lados eligen ahora la altura según los diseños que ya
  conocen. Se diferenciaron saltos y objetos musicales, y se reforzaron
  siluetas sobre ramas, bandas y espirales. En Canales las aletas se
  fundían con los pilares y la cabina aunque ya se pintaban detrás.
  Se añadió una separación de fondo. En Expreso se repetía la cabaña
  a los 32, 37, 42 y 47 s. Ahora se distinguen estación, depósito, muelle
  y cabaña. En el malecón, el perro cruzaba la baranda a los 50.25 s
  porque recorría todo el ancho. Ahora usa la perspectiva de la calle.
- Tercera pasada completa, 66 de 66. Los ojos, las mascotas compactas
  y el ciclista perdían la cara detrás de un portal. Los peces de Acuario
  se fundían al cruzarse. En Bosque el venado se volteaba de golpe, en
  Abismo el cardumen nadaba de espaldas, en Ciudad el edificio ocultaba
  la abducción y en Paraíso se cortaba la arena. Las Nutrias repetían
  el buceo. Faltaba apoyar las ruedas del taller en el piso del callejón.
  El título de los juegos interfería con la pelota y el regalo cambiaba
  de altura entre Pong y Nutria.
- Partidas con entradas. En la demostración, el título y ENTER ocupan
  la cabecera. Al arrancar, Rebote podía conservar la pelota de muestra
  en la otra mitad mientras recibía el tablero inicial. Se reutiliza el
  tablero inicial intacto cuando el reloj y la secuencia lo permiten.
  Al recuperar el enlace se perdía parte del movimiento. Ahora el reloj
  de la partida espera la transferencia y se distingue la reconexión de
  una pausa. Con 351 de 352 casillas, la derecha podía declarar silencio
  a 8 ms de reanudar. El temporizador ahora cuenta a partir de la
  reanudación programada si ya tiene una copia válida.
  Se siguieron los cambios de imagen de seis partidas del motor en C
  con entradas, cortes y pérdidas simulados, en los dos contrastes.
  En cada partida de Snake hubo dos cruces de ida y dos de vuelta.
  `test_game_runtime.c` conserva los casos de arranque, pérdida de un
  fragmento, recuperación y serpiente larga con desbordamiento del reloj.
- Cuarta pasada completa, 66 de 66. Las notas y los portales tapaban
  caras, pinball, aletas y parte de la lectura de Bongo. Se separaron las
  trayectorias y el arco de Balanza. Se suavizaron las curvas de Topografía
  y se recuperó el borde de los discos de Plasma. La mariposa pliega las
  alas sobre el cuerpo. La nutria que emerge entra y sale con sus burbujas.
  El perro de Callejón mexicano mira de frente durante el giro. La fruta
  de Snake queda fuera del candado y se aparta el rayado de los tres juegos.
- Al encadenar Palo a los 55,75 y 56,5 s desaparecían visitas a medio camino.
  La piñata, el perro, los bancos de peces y las demás visitas ya conservan
  su salida. `test_surprise.c` compara el cuadro antes y después de la
  pulsación al mismo instante. En 27 diseños usa nueve combinaciones de
  intervalos, hasta 3 199 ms, y añade al resultado esperado solo el portal
  de entrada cuando toca. Son 3 888 comparaciones exactas. Las tres mascotas
  conservan el objeto sujeto al pasar a los portales y retroceden de frente.
  Ojos, 3D y Fractales conservan la selección inmediata.
- Quinta pasada completa, 66 de 66. En Conejito con Ninja Frog, a los
  56,5 s la oreja atravesaba el portal. El giro ahora espera el cierre y
  los acompañantes siguen el hombro fuera de las orejas. Al completar o
  interrumpir el portal, el aro inferior tapaba el brazo, la culebra salía
  del cuadro y el salto se cortaba. El recorrido se adapta al ancho,
  conserva el aterrizaje y retira la culebra por la boca más cercana.
  Si la mascota ya había cruzado de mitad con el objeto sujeto, el toque
  siguiente invertía su dirección. Ahora conserva el sentido de entrada.
  Al atrapar el premio en Acuario a los 59,125 s se perdían el ajolote y
  su estela. A los 64,375 s también se cortaba la salida del ovni. Se
  guarda el progreso del regreso hasta que el visitante termina de salir.
  La prueba compara 7 392 capturas al mismo instante en las seis rutas,
  1 200 posturas al interrumpir el salto y 46 336 posturas de Conejito.
  El estado compartido sigue ocupando 76 bytes en ARM.
- Sexta pasada completa, 66 de 66. En Luna con Conejito, al sumar el
  segundo y el tercer apoyo a los 57,375 y 57,750 s se borraba el
  primer ajolote. Ahora cada entrada conserva su tiempo. En Ramiel con
  Plasma, del segundo 63 al 65 la franja recortaba la gota hasta a 27
  píxeles del premio. El contorno sigue al objeto y preserva el fondo.
  Las marcas de recepción se perdían en la nieve, edificios y follaje.
  Se separaron del premio y recibieron su propio contorno. En una prueba
  adicional con MAGI y Bongo, el borde del ajolote borraba parte de la
  base del pinball a los 550 ms. El margen se limita a la franja.
  Se comparan 4 536 apoyos a igual instante, 3 072 posiciones sobre
  la franja, 4 032 llegadas a las marcas y 2 640 cuadros con juegos
  o pinball a la derecha. En Callejón mexicano faltaban trazos de COPIAS
  al acercarse entre 2,375 y 4,375 s, y la cuerda de la lona atravesaba
  CHURROS. Los siete rótulos de fachadas y los dos de carritos usan una
  letra de 3 × 5 píxeles a media distancia. Se comprueban las letras,
  los huecos y el margen en 424 vistas.
  En Madre y cría las caras se superponían hasta 28 píxeles en
  el regreso del segundo 51. La curva de vuelta en pareja se aleja
  de la cría. Una prueba comprueba la separación en 828 posiciones
  de los tres recorridos. Fallaban 251 y ahora pasan las 828.
- Séptima pasada completa, 66 de 66. Al terminar de teclear, Balanza
  marcaba 50 % en los dos lados con la viga inclinada. A los 49 s
  había 400 granos contra 394. La etiqueta ahora indica 50.4 % y 49.6 %
  con una décima calculada en enteros, sin variar la caída ni el giro.
  Se comprueba la etiqueta completa en 48 casos, incluida una diferencia
  de un grano al límite de capacidad.
  El redondeo conserva el lado dominante en los 160 801 pares posibles.
  En Luna la flecha de la pantalla libre se confundía con un pino
  desde el inicio y de nuevo al otro lado a los 19,375 s. En Ninja Frog
  una libélula tapaba la punta entre 27,5 y 27,875 s. En las tres
  mascotas queda a la altura del cuerpo, entre el horizonte y las flores
  o juncos. La prueba de silueta y margen cubre los dos sentidos y temas.
  En Acuario junto a Ojos, un alevín tocaba al pez azul a los 27,875 s
  y el perseguidor le atravesaba la cara a los 28,625 s. El cardumen
  tiene un píxel de agua alrededor de cada silueta y el perseguidor
  evita la cara por arriba. La prueba de 112 poses compara los bordes
  en los dos fondos y comprueba el cruce contra el pez azul aislado.
  La aceleración se calcula una vez para los siete alevines.
  En Ciudad el haz del ovni se perdía sobre la luna y el sol entre
  los 19,5 y 23,5 s y en la orilla derecha de la pareja a los 26 s.
  Cada trazo y ambos bordes llevan un píxel a contraluz. Se comprueban
  144 poses de día y de noche, con la ciudad sola y en pareja.
  En 3D las aristas inferiores del Tesseract se perdían en la sombra
  entre los 9,5 y 16 s del panel claro. Ajusté la cámara, el ángulo
  de los aros, la luz y el pedestal. La sombra deja intacto el filo.
  La fila 108 separa las tres figuras flotantes de la base y la 132
  separa la base de la gráfica. La prueba recorre 147 456 combinaciones
  de giro e inclinación y comprueba la abertura del giro en ambos lados.
  En Órbita junto a Fractales la luna tocaba el receptor de la antena
  a los 10,25 y 33,5 s. La nueva posición deja una fila de cielo libre
  en 1 136 cuadros. El satélite pasa por detrás del planeta, la luna
  cruza los anillos según su órbita y el cometa conserva su contorno.
  En Abismo, la anguila de fondo parecía atar el ctenóforo a la pared
  a los 12 s y se pegaba al pez remo a los 34,5 s. Los peces lejanos
  respetan el contorno de la fauna principal y la nieve marina pasa
  detrás. Se verifican 3 936 cuadros en los dos temas y tres encuadres.
  En Canales el casco asomaba bajo el puente a los 6, 26 y 39 s.
  Los pilares llegan ahora hasta la última fila de estela y la cabeza
  del ciclista conserva su silueta delante de las barcas. Se probaron
  5 896 vistas de los pilares y 2 114 del ciclista en ambos temas con
  los cuatro barcos y los dos sentidos.
  En Paraíso la punta de la vela atravesaba la palmera de los 9 a los
  15 s y se fundía con el cielo y el acantilado. La máscara del tronco
  sigue la orilla desde la punta del mástil hasta la estela. Un borde
  oscuro conserva el aparejo en ambos temas. Se comprueban 400 vistas
  del mástil y 112 800 píxeles de la palmera.
  En la demostración de Snake se repetían dos rectas de trece casillas
  y el cuerpo no cambiaba al comer. Hay desvíos en los cuatro lados.
  La cola espera un paso cuando se recoge la fruta y se ve una marca
  que avanza hasta el noveno tramo. Se verificaron 20 000 pasos y 128
  capturas en los dos anchos y fondos. El cambio se limita a la demo.
  A los 45,5 s del Retrato, el primer pez y los bigotes parecían
  una sola pieza. El borde de agua sigue la silueta en el lado
  derecho durante la inmersión. Se comparan las poses con y sin peces
  en los dos fondos. Hay 5 690 píxeles de pez separados en 192 poses.
  El bucle de dibujo escribe en columnas ya recortadas. Las tres
  secuencias de pareja conservan los 1 632 cuadros dobles después
  de optimizar ese bucle.
- Octava pasada completa, 66 de 66. En MAGI con Balanza, a los
  17,375 s se leía 100 % sobre la balanza de la pantalla derecha,
  aunque solo había granos a la izquierda. En compacto cada plato
  tiene su lectura. En pareja se mantienen el ancho y el tamaño.
  En Sonar la onda inferior se cortaba en 339 de los 384 cuadros
  anteriores a Palo, con saltos de hasta nueve píxeles. Se ajustó la
  fase de la escala y se alinearon las marcas. La pendiente no supera un píxel en la unión.
  En Topografía, a los 9–13 s, las curvas se cortaban entre las cimas.
  La transición gradual conserva el nivel en los 2 051 cruces de la
  primera parte. Se omite el interior de los dos recuadros y se usa
  una raíz entera exacta, comprobada para los 4 194 304 valores del
  intervalo. Los 1 632 cuadros de las tres secuencias con Topografía
  son idénticos antes y después de optimizar la raíz.
  En Ramiel se confundían los bordes con la antena sobre el edificio
  a los 40 s. Las diez siluetas ahora despejan el fondo con la misma
  memoria que luego usa el sombreado. Al ampliar las pruebas, el giro
  reducía la anchura a cero en dos instantes del reloj de escena.
  A los 443,965 y 570,105 s, el cristal aislado pasó de cero a 381
  y 366 píxeles. El giro se aplica a la figura entera y cada cambio
  parte del octaedro cerrado. Desaparecieron los 222 saltos de más de
  dos unidades de apertura en 1 094 000 pasos de un milisegundo.
  Se comprobó el contraste en 40 960 poses y se revisaron en detalle
  ambos pasos por la vertical y el cambio brusco de los 55,388 s.
  Al girar cerca de los 16 s, la cola de Nutria salía hasta tres
  columnas del panel en solitario. La trayectoria y sus burbujas se
  desplazaron cuatro píxeles. De 746 recortes en 5 076 poses pasó a cero.
  La prueba de las dos polaridades comprueba lo que se dibuja tras
  el borde. El cruce en pareja permanece igual.
  En Canales el globo se perdía contra la luna y los techos hacia
  los 35,5 s. La canasta y los gajos pasan delante de los tejados
  y detrás del reloj, con espacio bajo la luna. Se repasaron 652
  vistas del cruce y los dos temas.
  El farol de la plaza del Callejón mexicano se fundía con los
  portales entre los 19,125 y 20 s. Ya se distingue el poste del
  arco y el cristal de la cubierta en 1 730 proyecciones de día y
  de noche. El tramo de la vía de 42 a 45 s queda idéntico en las tres
  secuencias que pasan por el barrio.
  En los planos abiertos de Nutria de archivo y Madre y cría, el giro
  ocupaba hasta 75 píxeles en un panel de 68. Se aprecia a los 21,625–24 s.
  El encuadre sigue bigotes, aletas y cola y se aleja cuando hace falta.
  Retrato conserva el primer plano. Se pasó de 1 118 recortes a cero en
  las mismas 10 080 poses. Tampoco hubo recortes en la prueba ampliada
  de 80 640 poses. El borde de la cría se distingue de la cola de la
  madre al reencontrarse. Se verificó en 600 poses en los dos fondos.
- Novena pasada completa, 66 de 66. En Bosque con Expreso a los
  0,25 s se perdía el poste sobre la nieve. Los travesaños se fundían
  con la luna y en la ventana izquierda se mezclaba el vapor con los
  árboles. Se separaron los planos y las nubes que atravesaban el sol
  a los 39–42 s. En 1 404 ventanas las pérdidas de contraste del poste
  pasaron de 1 248 a cero. En 936 vistas con taza los cruces con el
  borde, el asa o el vapor pasaron de 736 a cero.
  En Canales con Paraíso, a los 42–47 s una nube dibujaba una línea
  dentro del sol. Las tres nubes pasan delante de él y detrás del
  reloj. Los solapamientos bajaron de 81 a cero en 108 posiciones.
  Se comprobó el borde del campanario en 180 pasos de 800 ms.
  En Viaje en bici con Callejón mexicano las torres tocaban el sol
  desde el primer cuadro. Se redujo la altura de las agujas y se
  ajustaron la posición del astro y el largo de sus rayos. De 224
  contactos directos en 1 856 posiciones se pasó a cero. En las dos
  anchuras hay espacio para los dos píxeles de vaivén al acelerar.
- Décima pasada completa, 66 de 66. En Ciudad los apoyos de la
  vía elevada invadían la avenida. Se desplazaron a las banquetas y
  se ajustaron las marcas del carril a la perspectiva. En la versión
  clara se perdían la antena contra la nube a los 9–12 s y la gaviota
  contra el sol a los 33–35 s. Se separaron de ambas siluetas los
  planos del fondo. En Plasma con Ciudad, el dirigible se fundía con
  la luna a los 66–68 s y la hélice no tocaba la góndola. La revisión
  ampliada hasta 157,5 s mostró el mismo problema de contraste con el
  portal y los peces. Se revisaron 1 760 posiciones del dirigible y
  814 de los peces, incluida la salida de la cola.
  En Expreso con Abismo, a los 41,125 y 41,25 s el filo de la sierra
  tocaba el sol por el costado. La prueba cubre 3 132 separaciones de
  la sierra respecto al sol o la luna en 1 476 vistas.
  En Callejón mexicano con Snake, las aves, el poste y la lámpara se
  fundían con el sol a los 22–26 s. En la costa, los trazos de velocidad
  atravesaban el sol a los 33 s y los cables se perdían a los 54–56 s.
  Los trazos bajaron a la zona de fachadas y suelo. El cielo deja un
  píxel alrededor de cada silueta antes de que se dibuje la calle.
  La comparación con el primer plano aislado reprodujo las uniones
  anteriores y no encontró ninguna en las 17 434 vistas corregidas.
  El relleno por bloques conserva los 36 384 cuadros dobles del
  recorrido frente al trazado por píxel. Se compararon ocho vistas
  por mitad en el emulador Cortex-M4. Con las correcciones y las
  optimizaciones, el dibujo en la izquierda ejecutó un 57–69 % menos
  de instrucciones en Ciudad y un 29–46 % menos en Callejón mexicano.
  Son cargas de dibujo en poses concretas. Falta medir consumo real.
- Undécima pasada completa, 66 de 66. En Luna la bandada perdía las
  alas sobre la media luna a los 27–28,5 s y sobre el sol del modo
  claro a los 43,875–44,875 s. En Conejito la mariposa se fundía con
  la nube a los 2,5–3,25 s y con la oreja a los 18–19 s. La libélula
  de Ninja Frog también tocaba la cabeza. Ahora los visitantes pasan
  delante del cielo y detrás de las mascotas. Se verificaron 4 838
  posiciones de vuelo, 295 872 píxeles de margen, 4 510 944 de dibujo
  y 6 060 cuadros de apoyo. El dibujo por columnas evita recorrer
  varias veces cada píxel ampliado y omite lo que sale de la pantalla.
  En Plasma a los 60,625–61,375 s y sobre ventanales y lunas se
  perdían las estrellas de Palo. El borde de cada destello protege
  todas las rutas. En la franja inferior empieza después del tablero.
  En Acuario las pinzas se confundían con el coral y la anémona,
  las hojas se soltaban, y entre los 6 y 8 s el alga parecía parte
  del caballito. Una segunda pasada de arena tapaba a los residentes
  de la izquierda. El tiburón se pegaba al pez globo a los 38–39 s
  y al azul a los 45,375–45,875 s. Se respeta el orden de los planos
  y se deja un píxel de agua entre las siluetas. Las pruebas cubren
  640 vistas por lado del cangrejo y el caballito, la estrella y la
  almeja, 924 de algas y anémonas y 408 del tiburón, con 5 932
  píxeles suyos sobre la unión.
  Al extender la prueba de comida a los 25,625 s se vio que el
  cangrejo levantaba de golpe un grano de la arena. Con otro inicio
  lo recogía mientras todavía caía. Ahora coloca la pinza junto al
  grano ya asentado, la cierra y lo lleva a la boca. Las patas siguen
  la distancia recorrida al regresar a la orilla. Se verificaron 400
  poses de ambas pinzas en dos alturas de suelo y 20 cuadros sobre la
  unión. En 40 000 combinaciones del instante inicial y el lado de
  la comida, la posición del cuerpo varió a lo sumo 3 píxeles por
  cuadro a 8 Hz. Al probarlo con MAC se vio que el rótulo escondía
  la recogida de la izquierda. La orilla se subió 9 píxeles y la arena
  continúa detrás de los indicadores. La estrella, antes pegada a los
  tentáculos de la anémona, queda entre ella y la almeja. Al acercar
  la imagen, la comida se confundía con la concha de la almeja.
  Cada grano conserva el contorno al caer. Las patas pasan por delante
  de los que quedan en el suelo y la pinza toma el tercero. La prueba
  fallaba al rastrear ese grano. Ahora verifica 12 448 posiciones con
  la capa bloqueada o los cuatro modificadores.
  Se comprobó que la arena respeta los bordes con 16 alturas de recorte.
  En Cortex-M4 emulado, dibujar las mascotas en la izquierda costó
  entre 59,12 % y 87,06 % menos instrucciones en 96 casos. En Acuario
  el ahorro fue de 4,85 % a 64,64 % en 32 casos sin comida.
  En Canales y Paraíso los reflejos se pegaban a las colas y aletas
  a los 49 y 56–57 s. Se protege cada silueta antes de superponer el
  banco siguiente. Con las 48 rutas por costa, el dibujo sobre agua
  limpia coincide en 15 552 vistas. Con el fondo cubierto de brillo,
  la prueba falló en la versión anterior y pasó 1 885 958 comparaciones
  alrededor del contorno en la nueva. En 118 vistas con peces visibles,
  el dibujo de los bancos en la izquierda ejecutó un 16,51–43,60 % menos
  de instrucciones. Se compararon ambos temas y anchos. Estas cifras
  describen la carga de dibujo y no miden el consumo eléctrico.
- Duodécima pasada en pausa por indicación de Eduardo el 16 de diciembre.
  Antes instalará el par y lo revisará en el teclado. Se retoma cuando lo pida.
  - **Estado.** Claude Code recibió el relevo de Codex. Las once pasadas
    quedaron en `07f74ac` tras repetir las pruebas del motor con
    sanitizadores, las de escenas y las siete de `test_motion_review.py`.
  - **Par para instalar.** `10a3e610…` de `build/firmware-configurations`,
    perfil Eduardo de Flan36 con los 30 diseños activos. Sus 196 entradas
    por mitad coinciden con este árbol. El ZIP de
    `build/flan-v1.2/configured/10a3e610…` pasa sus sumas, y sus dos UF2 son
    los de la exportación verificada. No deja tecla Boot en la izquierda.
    Sin aceptación física.
  - **Pasada 12.** Iniciada sobre `integral/revision.html` de las 03:25 e
    interrumpida sin hallazgos verificados. El registro de reproducción de
    Codex llega a la secuencia 40 de 66. Hay notas parciales de 11 diseños
    en `build/display-preview/movimiento/pasada12/reports`, junto a las
    utilidades de hojas. Son pistas por comprobar.
  - **Al retomar.** Recorrer las 66 completas, comprobar cada hallazgo con
    ampliación, corregir y recalificar. La base `1e7eefa` para `--previous`
    está en `build/display-preview/movimiento/base-1e7eefa`.
  - **Limpieza pendiente.** La carpeta temporal de Codex
    `flan-orden66-1215.*` ocupa 1.4 GB con los registros de cada ciclo.
    Borrarla al cerrar la revisión.

El recorrido reproduce ambos paneles a 8 cuadros por segundo.
Se leen ocho cuadros contiguos por fila en orden cronológico a tamaño
nativo de 68 × 160 por mitad. Una secuencia normal tiene 544 cuadros
dobles. Rebote en pareja tiene 1 024 para incluir el regreso del muro.
Son 36 384 cuadros dobles por pasada, 75 min 48 s a velocidad normal.
El juicio visual se hace sobre esas secuencias de imágenes. Las pruebas
automáticas de Palo, geometría, radio simulada y consumo de memoria se
registran por separado.

### Movimiento · revisión sobre `8ecdb85` y después de la corrección

En Conejito (ID 4), la nube pequeña desaparecía a los 29.625 s con sus
15 píxeles todavía visibles. El ciclo de desplazamiento se reiniciaba
al llegar el origen de la nube al borde izquierdo. Ahora se reserva el
ancho del dibujo. La prueba de `test_seam.c` reprodujo el corte y comprueba
la salida columna por columna en ambos contrastes, en pareja y por separado.

En cada pasada se analizaron 280 272 cuadros individuales de panel.
Las 66 secuencias del [comparador](../../../tools/display_preview/README.md#motion-review)
aportan 72 768 cuadros en reposo, al teclear a 60 y 150 ppm y con acciones.
Otras 66 secuencias temporales aportaron 207 504 cuadros con pausas,
reanudación, ráfagas hasta 252 ppm, distintas combinaciones de USB y
un segundo vecino en modo mixto. Se revisaron visualmente secuencias de
los 33 diseños y los cambios bruscos, pausas y repeticiones señalados por
el análisis. En Snake se comprobó además el cruce en partida con pérdida
simulada de paquetes.

Al repetir todo, solo cambiaron 217 cuadros de Conejito en las columnas
0–6 y filas 56–60. Los otros 32 diseños coinciden bit a bit. El configurador
local y el ZIP de V1.2 se regeneraron con la corrección. La evidencia
corresponde al motor local y no mide el refresco en el teclado físico.

### Sorpresas propias de cada vista · 16 de diciembre de 2026

Eduardo instaló el par `10a3e610…` y lo revisó en el teclado. Pidió que
la taza de Expreso no flotara, que el venado de Bosque saliera del
arbusto, que cada sorpresa perteneciera a su vista y que las mascotas
reaccionaran con naturalidad. Después pidió un efecto como el Vacío de
r/place entre los eventos al azar.

**Qué falló antes.** Las 48 sorpresas eran objetos que cruzaban cualquier
escena. Se probaba que fueran distintas entre sí, no que tuvieran que ver
con lo que había en pantalla. Las mascotas cambiaban de pose para
alcanzarlas. Las variantes y los relevos de las secciones anteriores se retiraron.

**Qué hay ahora.** Cada diseño tiene sus propios actos, dibujados con su
escenario, su luz y sus reglas. `flan_toss_act` elige y `act_ms` en
`firmware/display/duo.c` fija la duración.

| ID | Diseño | Actos |
| --- | --- | --- |
| 0 | Bongo Cat y Pinball | Furia hasta el TILT · peloteo · multibola |
| 1 | Ramiel | Campo AT · rifle de positrones · explosiones en cruz |
| 2 | Luna | Pelota · mariposa en la nariz · nieve |
| 3 | MAGI | Panal · votación · sincronía |
| 4 | Conejito | Zanahoria · diente de león · nube con flores |
| 5 | Vida | Patrón conocido sembrado como células |
| 6 | Ninja Frog | Mosca · sustitución · bambú |
| 7 | Sonar | Cardumen · ballena · submarino |
| 8 | Topografía | Temblor · relieve en pie · marea con velero |
| 10 | Acuario | Burbujas · cardumen · mantarraya |
| 11 | Plasma | Remolino · estallido · corazón |
| 12 | Ojos | Susto · mosca · hipnosis |
| 13 | Balanza | Pájaro · dos ranas · equilibrista |
| 14 | Mapa de calor | Onda · gusano de luz · ecualizador |
| 15 | Ciudad | Señal en el cielo · apagón (de día, lluvia y arcoíris) · visita gigante |
| 16 | 3D | La figura siguiente |
| 19 | Órbita | Estrellas fugaces · lanzamiento · llamada contestada |
| 20 | Bosque | Ráfaga · ciervo viejo · cárabo |
| 21 | Expreso | Otro tren · túnel · aguacero |
| 22 | Abismo | Plancton · ojo · submarino |
| 23 | Nutria | Lluvia · tortuga · pata con patitos |
| 24 | Canales | Fuegos · farolillos · palomas del reloj |
| 25 | Paraíso | Pelícanos · ballena · tortugas |
| 26–28 | Snake, Rebote y Pong | Bajo el tablero: luces · función · ficha |
| 29 | Callejón | Cohetes · ovni · eclipse |
| 30 | Viaje en bici | Hongos · vuelo · todo se derrite |
| 31 | Callejón mexicano | Los del callejón · alguien del barrio |
| 32 | Fractales | Otra ruta |
| 9 | Entre mareas | Cardumen · lobo marino · gaviota |

**El Vacío** sale en una de cada cinco pulsaciones, nunca dos veces
seguidas ni en los juegos. Nace en un punto, crece por raíces, espirales
o retícula, se come el dibujo y lo devuelve en 9 s. La referencia es la
entrada de [r/place en Wikipedia](https://en.wikipedia.org/wiki/R/place) y
la de [Know Your Meme](https://knowyourmeme.com/memes/events/rplace-place-reddit).
La página de Fandom que envió Eduardo no permite lectura automática.

**Mascotas.** Cada acto empieza donde está la mascota y termina en casa,
por un solo recorrido con aceleración. Si está ocupada, un corazón
confirma la pulsación y la siguiente espera su turno.

**Pruebas.** `test_surprise.c` recorre los 31 diseños: reparto, ráfagas,
colas, unión de las dos mitades, respuesta de cada mitad antes de 0,9 s
y escena intacta al terminar. `motion_review.py` compara cada pulsación
con la misma escena sin ella. Prueban que hay respuesta y que no deja
rastro. El juicio sobre el dibujo es de Eduardo en el teclado.

**Saltos de un cuadro.** Se buscaron en la película y en `palo.html`
cambios grandes de un solo cuadro al pulsar y al terminar. Plasma en
pareja usaba un reloj en reposo y otro durante el acto, y las gotas
cambiaban de lugar justo al pulsar. Ahora las dos mitades siguen el mismo
reloj siempre. La luz del submarino de Abismo aparecía completa de golpe
y ahora avanza delante del casco. Los demás cambios bruscos son gestos,
como el venado que levanta la cabeza.

**Par para instalar.** `f91b613c…`, con la misma configuración que
`10a3e610…`, que queda como respaldo dentro del ZIP
`build/flan-v1.2/configured/f91b613c…/`. Izquierda 589 964 B de Flash y
69 008 B de RAM, derecha 530 216 B y 51 524 B. Pasan la calificación
completa de los perfiles, la comparación con el par instalado, las pruebas
ARM de plazos, diseños y bloqueo de capa, y siete pruebas de navegador.
Falta la prueba física: refresco, radio, consumo y cómo se ven las
sorpresas en el panel.

### Entre mareas y limpieza · 16 de diciembre de 2026

Eduardo vio las seis nutrias que había dibujado el proyecto y pidió quitar
del firmware las descartadas y toda la basura. Solo le gustó la perspectiva
de la sexta, Entre mareas, y pidió una variante de la Nutria así.

**Entre mareas (ID 9).** Es la misma Nutria vista de perfil, a ras del agua.
Comparte motor, reloj, hábitos, cría y visitas con la de arriba (ID 23, sin
un solo píxel distinto). Cada tecla es un golpe de la concha contra la
piedra. Al bucear la cámara la sigue hasta el fondo. El arte son 34 piezas
dibujadas a mano en filas nativas (`art/side/poses.json`) y la escena está
en `firmware/display/nutria-side.h`.

El primer dibujo tenía las patas y los brazos sueltos sobre el cuerpo, y
Eduardo lo vio. Se había revisado a tamaño de panel y no ampliado. Se
redibujó entero sobre la anatomía de la sexta: tronco, cadera y cuello son
una pieza y todo miembro nace dentro de ella. En oscuro el contorno rodea a
todo el animal y ya no corta los tobillos. `pack_pose_atlas.py` rechaza una
pata que no entre en el cuerpo.

En pareja, el motor local no pasaba los mensajes de este diseño entre
mitades y se quedaba en la pantalla de carga. `ported.py` ya lo incluye. El
relevo del teclado nunca dependió de esa lista.

**Qué se quitó.**
- Las tres nutrias descartadas (9, 17 y 18) y el código que solo usaban.
  17 y 18 quedan como números vacíos, porque el teclado guarda su elección
  por número. `flan_design_exists()` los rechaza en teclas, en lo guardado
  y en las rotaciones.
- Los estudios, sus renderers y su módulo Wasm, la carpeta
  `otter-perspectives-20261201` y la página Demo retirada.
- Las maquetas de personajes r6 a r10, las de interfaz r1 a r4 y Bongo. El
  arte que sí se usa está junto en `design/display-art/`. `assets.c` sale
  idéntico byte a byte.
- Las pruebas y los documentos que solo hablaban de lo anterior.

**Tamaño.** Izquierda 576 344 B de Flash y 65 880 B de RAM, derecha 528 752 B
y 49 012 B. La cadena de dibujo más larga usa 1 660 B de pila.

**Par para instalar.** `c8a78c2f…`, con Entre mareas entre los favoritos de
las dos mitades y lo demás igual que en `10a3e610…`, que queda como respaldo
dentro del ZIP `build/flan-v1.2/configured/c8a78c2f…/`. Izquierda 593 552 B de
Flash y 69 000 B de RAM, derecha 533 832 B y 51 516 B. Pasan la calificación
completa, las pruebas ARM contra el par anterior y siete pruebas de
navegador. Las otras 30 vistas salen idénticas en la película de sorpresas.
`wasm_fixtures.py` compara ahora las dos nutrias en pareja con el relevo
real entre mitades, que antes no se probaba. Falta la prueba física.

### Palo · alcance y resultados

El alcance es el catálogo entero del firmware, incluidos los perfiles de
archivo. Cada diseño debe tener una respuesta esperada y evidencia visible
de la primera y la segunda pulsación en las dos mitades, tanto en pareja
como con diseños distintos, en claro y oscuro. Comparar a igual tiempo con
la misma escena sin esa pulsación. Un total de grabaciones o de variantes
no acredita estas respuestas. Si falta un caso o aparece un defecto,
identificarlo por diseño y repetir el conjunto después de corregirlo.

La [guía de reproducción](../../../tools/display_preview/README.md#palo)
vincula las pruebas con los resultados de `build/display-preview/movimiento/`.
Cada ID tiene 16 comparaciones de respuesta, con un vecino por lado en
modo mixto. Se prueban omisiones, duplicados, vecinos intercambiados y
pérdida de la segunda pulsación en una mitad. La prueba del motor local no
acredita el refresco físico, la radio ni el consumo.

## Revisión completa después de e8ad6d9 · 15 de diciembre de 2026

Revisar las 33 vistas unidas y por separado, en movimiento continuo,
con cambios de ritmo, alimentación, reposo, sorpresas y reanudación.
Buscar cortes, repeticiones, congelamientos y errores de trayectoria en
los píxeles de cada mitad. Si se reproduce un defecto, corregir la causa
y repetir el conjunto completo. Mantener los controles y el perfil local.

### Hallazgos y correcciones

El fondo cambiaba aunque el premio repitiera la misma secuencia. Al aislar
la acción, Vida solo daba tres recorridos y las franjas de Rebote y Pong
daban cuatro. Se variaron las formaciones, velocidades, fases y direcciones.
Las 24 vistas de efectos generales, las dos costas y Callejón mexicano dan
48 secuencias distintas cada una a 8 fps en ambos anchos y contrastes.
Se cuentan variantes del mismo motivo. Las mascotas, Ojos, 3D y Fractales
conservan sus controles propios.

- Sonar salía del aro y cruzaba la velocidad a 240 ppm. La amplitud ahora
  se reduce hacia el borde. Se verificó de 60 a 255 ppm.
- Canales y Paraíso dibujaban nadadores encima de edificios y tierra. El
  agua limita sus trayectorias y los primeros planos vuelven a taparlos.
  En Acuario, el tiburón oculta al cardumen durante la mordida. Se corrigió
  el sombreado del primer plano y se compararon los 48 premios con el tanque
  sin visita en ese instante.
- El balanceo de un píxel solo se movía en 10 de 256 fases por truncamiento.
  Se redondearon los movimientos de las embarcaciones, el panadero, Órbita
  y Abismo. En Órbita, los destellos de las estrellas redujeron la pausa
  máxima de la escena izquierda de 153 a 33 intervalos en esta prueba.

### Pasada completa tras las correcciones

Se repitió la carga de la base en los 33 diseños. Por diseño se registraron
1 680 pares cada 125 ms y 1 200 pares con diseños distintos cada 67 ms,
usando a la derecha el índice izquierdo más 11, módulo 33. Se incluyeron
ráfagas de hasta 240 ppm, acciones consecutivas, pausas, reanudación y
cambios de USB. En los 190 080 cuadros de panel de la repetición no se
detectó un cuerpo vacío ni un cambio de más de 400 píxeles que se revirtiera
por completo en el siguiente cuadro. El análisis de píxeles cubre las filas
28–143. Se inspeccionaron las secuencias, los cambios máximos y las pausas
por mitad. En Snake, Rebote y las mascotas el movimiento continuaba en la
otra pantalla. No surgió otro defecto reproducible en esta pasada.

Pasaron las 18 pruebas de escenas y las diez de renderizado con sanitizadores,
7 926 cuadros de paridad web y las 8 712 combinaciones de diseños, modos y
alimentación en ARM emulado. El perfil local usa 530 756 y 471 264 B de flash,
con 68 992 y 51 508 B de RAM. La cadena estática máxima de referencia aumentó
de 1 564 a 1 580 B. El [comparador local](../../../tools/display_preview/README.md)
conserva 66 tomas sincronizadas de la base y la revisión. Se comprobaron los
cuatro archivos descargables y el ZIP con la pareja anterior. No se publicó
ni se instaló en el teclado. Radio, consumo y refresco físico quedan sin medir.

## Segunda pasada de movimiento · 15 de diciembre de 2026

Partida local `21a03c8`. Buscar cortes que un muestreo regular ocultaría.
Comprobar la entrada y salida de las 48 sorpresas, finales de ciclo, cambios
de mano, vistas individuales y enlazadas, pulsaciones durante las transiciones
y sesiones prolongadas. Conservar mapa, controles, reposo, nivel de detalle
y las entregas locales. Reproducir los hallazgos, corregir y contrastar la
misma carga contra la base hasta que pase la verificación afectada.

### Resultado local

- Se compararon los 33 diseños del motor (30 actuales y tres de archivo)
  con la misma entrada antes y después. La prueba prolongada recorrió
  1 280 pares de cuadros por diseño a 8 fps, con ráfagas de hasta 228 ppm,
  reposo, alimentación mixta y retirada del USB. Ninguno de los 84 480
  cuadros individuales de la nueva versión dejó el área central en blanco.
- El recorte de las sorpresas borraba de golpe hasta 180 píxeles en Abismo
  y 168 en Vida. Se ajustó la salida de las formaciones y sus estelas. Las
  notas de Bongo Cat conservan su forma al cruzar. Ciudad encuadra el cielo
  y las visitas en el panel disponible. Pasaron 25 344 comprobaciones de
  extremos sobre fondo tramado, con las dos polaridades y anchos.
- Callejón mexicano daba 24 secuencias para 48 premios al quitar el fondo.
  Ahora hay 48 recorridos distintos en cada ancho y contraste. Incluyen
  variantes de dirección de una misma familia. Se comprobaron el balanceo
  y los dulces de la piñata, el carrito del tinaco, el regreso del perro,
  la orientación de la camioneta y el pedaleo del panadero. Se inspeccionaron
  los cambios máximos de los recorridos a 60 y 150 ppm, día y noche.
- En la demostración de Rebote, la pared reaparecía en un cuadro. El máximo
  cambio entre cuadros en las filas 28–143 bajó de 2 127 a 752 píxeles
  en el recorrido prolongado. La prueba de colisión examina cada 8 ms que
  la pelota deje libre cada fila antes de reconstruirla. La comparación
  interactiva, con otra secuencia de teclas, pasó de 2 123 a 408 píxeles.
  El botón **Último ladrillo** salta a 116,25 s en la toma de 128 s.
- Se contrastaron 66 tomas de las dos versiones con los píxeles nativos
  y 7 926 cuadros web con C. Pasaron las 18 pruebas de escenas, las diez
  de renderizado con sanitizadores y las 8 712 combinaciones de diseños,
  modos y alimentación en ARM emulado. Flash del perfil de Eduardo
  528 888 y 469 444 B, RAM sin cambios en 68 992 y 51 508 B. La cadena
  estática máxima estimada en la referencia es de 1 564 B por lado.

El [procedimiento de reproducción](../../../tools/display_preview/README.md)
genera el comparador, las métricas y el video de 48 acciones. Se probaron
las cuatro descargas locales y se cotejaron ambos pares de UF2 del ZIP con
la nueva exportación y la anterior. Quedan fuera de la simulación el
refresco físico, la radio y la autonomía medida. Sin publicación ni flasheo.

## Revisión del movimiento · 15 de diciembre de 2026

Base local `ae95d20`. Revisar los 30 diseños del perfil de Eduardo y las
tres variantes históricas del motor. Capturar pantallas unidas y distintas,
pausas y escritura a distintas velocidades, sorpresas y juegos. Distinguir
los ciclos deliberados de escenas clonadas, saltos, cortes y falta de
respuesta. Conservar legibilidad, mapa, consumo en reposo y entrega local.
Comparar las correcciones con la misma secuencia en la versión anterior.

Se reprodujeron 68 s por secuencia a 8 Hz en los dos motores C independientes.
Cada diseño apareció en pareja, a la izquierda con otro y a la derecha con
otro. Son 33 parejas iguales y 33 combinaciones distintas por versión.
Se midieron los 71 808 fotogramas por versión y se inspeccionaron series
de cuadros, cruces y cambios de ritmo. El visor compara los mismos instantes.
La ruta Bluetooth de la captura debe estar definida para que la derecha
acepte la velocidad recibida. Se vio el pico de MAGI pasar por 60 y 150.

| Grupo | Hallazgo y resultado local |
| --- | --- |
| Luna, Conejito y Ninja Frog | La carga equilibrada dejaba la mascota en su destino. Ahora hay recorridos de ida y vuelta con giro, pausa y regreso, además de movimiento ambiental. A 150 ppm se pasó de 2, 8 y 5 imágenes distintas en 128 cuadros a 119, 128 y 113. Hubo contacto con el suelo en 5 508 cuadros de marcha. |
| Snake, Rebote y Pong | Las demostraciones ignoraban la comida, los ladrillos y el papel de cada jugador. Ahora se ve la captura de la manzana, se retiran filas por impacto y cada pala cubre su devolución. Se conservaron las partidas y sus controles. |
| Órbita, Bosque, Expreso, Abismo, Canales y Paraíso | La mitad física decidía qué parte del mundo sobrevivía en modo individual. Se recompuso la vista de 68 columnas. El ave aterriza y sale, la luna cruza el borde, cambian las embarcaciones y las entradas de los delfines. Se corrigió el desbordamiento del pedaleo con una prueba a las tres horas. |
| Viaje en bici, Callejón, Callejón mexicano y Nutria | Hay zonas arboladas y claros entre pueblos. Los pétalos conservan trayectoria. Se verificaron 80 transiciones de manzana, vías, pesca y 48 acciones. Los diez panoramas enlazados ahora mantienen capa y modificadores y un distintivo propio al esperar el estado inicial. |
| Bongo Cat, MAGI, Balanza, Mapa de calor, Sonar y Topografía | Se preservaron los ciclos que expresan datos. Mapa de calor reproduce 15 cuadros al repetir el patrón de teclas. La quietud con las manos en reposo no se contó como una animación duplicada. |
| Vida, Acuario, Ojos, Ramiel, Plasma, Ciudad, 3D, Fractales y tres Nutrias de archivo | Se inspeccionaron las secuencias. En pareja se mantuvieron idénticas a la base. Se comprobaron la mirada por tecla, cuatro rutas de zoom, cruces, acciones y reanudación. |

Se verificaron las tres entradas de arranque, 7 926 fotogramas del motor
web frente a C, las acciones en batería baja y la cadencia Eco/Normal.
La compilación de Eduardo usa 526 104 y 466 680 B de flash y conserva
68 992 y 51 508 B de RAM. La cadena estática máxima del renderizador de
referencia pasó de 1 440 a 1 572 B por Abismo. La medición excluye
llamadores externos y no sustituye la medición física de pila o consumo.

El [procedimiento de reproducción](../../../tools/display_preview/README.md)
genera `build/display-preview/movimiento/revision.html` y `motion.json`.
Se comprobaron sin red los dos lienzos y 66 selecciones. El instalador
entregó los cuatro archivos del perfil. El ZIP incluye como respaldo la
pareja de la revisión anterior. El resultado es local. La prueba física
de radio, pantalla y consumo requiere el teclado con ambas mitades instaladas.

## Devoluciones en vuelo · 14 de diciembre de 2026

Partida local `d4b0f36`. La cuarta pulsación repetía el despegue aunque
el objeto ya estuviera por llegar a la otra pantalla. Mantener la posición
y el reloj al intervenir en pleno vuelo. Permitir devolver el premio al
regresar, premiar la precisión y mostrar la oportunidad en ambas mascotas y
en el configurador. Dar a los visitantes y a las vistas mixtas reacciones
propias sin tapar el tablero. Verificar trayectorias, cadencia, memoria,
teclado personalizado, configuración y descargas, sin publicar ni flashear.

Se conservaron el lanzamiento y las tres ventanas de invitación. Durante
el vuelo, pulsar añade un ajolote, murciélago o pulpo según el invitado,
luego otro y por último los fusiona sin reiniciar el reloj. La flecha
invertida y el botón naranja indican la devolución entre 2 350 y 3 199 ms.
Tres aciertos seguidos coronan el premio. Ojos sigue su trayectoria y el
paso por Acuario, Abismo y Paraíso deja burbujas que suben por su cuenta.

Se comprobó continuidad de la posición y del salto en 15 instantes del vuelo
y caducidad a los 3 200 ms en ambos sentidos, los tres recorridos y dos
anchuras. Se probaron rachas, pérdidas de mensajes y vuelta del contador. Los sanitizadores pasaron y los
7 926 fotogramas de referencia coincidieron en el navegador. Se reprodujo
una racha completa en el configurador sin cambiar el mapa.
`python3 -B tools/display_preview/motion_samples.py --mascotas` genera
`build/display-preview/devoluciones.mp4`, 222 cuadros a 8 fps. La guía del
simulador incluye composición y validación.

Par local `054108de913e37609e1bcaf0eafb23cbfbcf1fa518118f31fa978b6c71978cef`.
Flash de 522 400 y 462 928 B. Sin aumento de RAM, paquetes adicionales
por cuadro ni cambios de cadencia. Se verificaron las 216 asignaciones,
matriz, modos, cuatro descargas y respaldo de ambos UF2 mediante
`firmware/v1/README.md` con `check-update` e `ID_ECO_ANTERIOR` igual a
`5d9057d43e57010272644617e93b1ef4494f663d59193c9d9260c82da2ee17eb`.
Las vistas simuladas del instalador se comprobaron a 1 365 y 390 px.
Sin publicación. La aceptación física queda pendiente de instalar ambas
mitades, probar la devolución por radio y medir consumo en el teclado.

## Sorpresas encadenadas · 14 de diciembre de 2026

Partida local `988569a`. Una ráfaga repetía el portal desde el segundo
toque. En vistas distintas cada mascota recibía una copia sin cruzar de
una escena a otra. Conservar las dos primeras pulsaciones, indicar cuándo
pulsar y dar continuidad al premio en una tercera acción. Distinguir los
alimentos más frecuentes por lo que desencadenan. Comprobar las trayectorias
a velocidad de batería, los dos sentidos, las partidas y la vuelta al reposo.
Conservar los seis pesos, el mapa y la cadencia. Preparar el par de firmware,
el configurador y una muestra de movimiento locales.

La tercera pulsación en menos de 3,2 s desde la segunda cruza el premio con
el invitado elegido. Las siguientes alternan los tres invitados. Si se pierde
una pulsación, el contador interrumpe la cadena. Se evita repetir la silueta
consecutiva dentro de la misma rareza. En Pantallas, el botón de prueba usa
el reloj del simulador. En el mapa de Eduardo se conserva CFG + Retroceso.
El pan atrae pájaros, la zanahoria germina, el dogo atrae un cachorro y
el flan deja una corona. Hay reacciones propias al limón y al café.

La prueba de trayectorias cubre ida y regreso, ambos sentidos, vuelta de
contador, pérdida y caducidad. El área de juego queda intacta. Con
sanitizadores se comprobaron además el apoyo en 5 508 cuadros de marcha y
4 510 944 píxeles de cruce. El motor web coincidió en 7 540 fotogramas.
`python3 -B tools/display_preview/motion_samples.py --mascotas` genera
`build/display-preview/relevos.mp4` con 269 cuadros a 8 fps. La guía del
simulador incluye las comprobaciones y la composición de las muestras.

Par local `5d9057d43e57010272644617e93b1ef4494f663d59193c9d9260c82da2ee17eb`.
Flash de 520 408 y 460 904 B. Se mantienen 68 992 y 51 508 B de RAM, las
216 asignaciones y los tiempos de matriz. Para regenerar el ZIP se usa
`firmware/v1/README.md` con `check-update` e `ID_ECO_ANTERIOR` igual a
`56121c19d79efd805644eee8c9d0c4dae14d29e98daf8c60e384268455864afc`.
Las cuatro descargas coinciden con la exportación, y los UF2 de recuperación
con el par anterior. Se comprobó el instalador en escritorio y móvil simulado.
Sin publicación, instalación en el teclado ni medición física de consumo.

## Suelo y sorpresas · 13 de diciembre de 2026

Partida local `7692be1`. Una elevación adicional de hasta 32 px se
sumaba a las zancadas. Las 48 siluetas repetían la misma ida y vuelta.
Revisar apoyo, dirección y continuidad en marcha, al interrumpir una
acción y en los cruces. Cada premio debe tener una consecuencia legible
en movimiento a 68 × 160. Diferenciar las tres mascotas y mantenerlas en
su pantalla al mezclar diseños. Conservar pesos, teclas, ahorro de energía
y escenas compartidas. Verificar con secuencias del motor, ambas mitades
locales y la configuración de Eduardo sin publicar ni flashear.

Se separaron zancada y salto, se fijó la sombra al sendero y se corrigió el
sentido de avance al volver. El perro que persigue la pelota en Callejón
Mexicano ahora alterna el apoyo mientras los rebotes pierden altura. En las
vistas de viaje pasan vuelos por encima del camino. Las visitas de agua
respetan la posición de la nutria. Los 48 premios activan 13 rutinas y una
segunda pulsación recupera el premio anterior para el portal, los fuegos
artificiales o el platillo según el momento. Los dos bytes caben en el
relleno de la estructura compartida y el mensaje de radio conserva su tamaño.

Prueba de regresión en `tools/display_preview/test_seam.c`. Se resta el
paisaje sin mascota durante los pasos de marcha y carrera. Con la misma
secuencia de 48 sorteos, ambos sentidos y temas, faltaban cambios en los
siete píxeles sobre el suelo en 4 404 de 10 644 fotogramas de marcha de
`7692be1`. Ahora son 0 de 5 508. El total cambia porque ya no todos los
premios hacen correr a la mascota. La prueba excluye saltos intencionales y
no identifica patas individuales. En el cruce coincidieron los 4 510 944
píxeles contrastados. Las pruebas con sanitizadores usan una compilación
limpia por versión. Los 7 252 fotogramas de referencia coincidieron en web.

Con el motor nativo, `python3 -B tools/display_preview/motion_samples.py --mascotas`
genera `build/display-preview/mascotas.mp4`, 556 cuadros a 8 fps. La sección
final muestra los tres momentos de la segunda pulsación. Se actualizaron
también las muestras de calle con `--recorrido --barrio`.

Par local `56121c19d79efd805644eee8c9d0c4dae14d29e98daf8c60e384268455864afc`.
Flash de 517 496 y 457 944 B, RAM de 68 992 y 51 508 B. Se verificaron
los dos UF2, la descarga en escritorio y la vista móvil. Las compilaciones
históricas de la migración ya no conservan sus ELF en la ruta original.
Se comprobó esta actualización contra la exportación completa inmediata
anterior `1b1e85dbf85f1a5ac8c2e11dd0b0076381116667157b75dd046e38b2989f334d`
mediante `firmware/v1/configured.py check-update`. Se conservan los 216
enlaces compilados y los tiempos de matriz. La copia de recuperación en
el ZIP coincide con esa exportación. Instalación y mediciones físicas
pendientes. Sin publicación.

## Ubicación de escenas · 13 de diciembre de 2026

Partida local `388b461`. La revisión anterior medía continuidad y
perspectiva sin comprobar dónde tenía sentido poner cada objeto.
La portería se veía a media cancha y atravesaba la malla. El paso peatonal
llevaba pintado el círculo central. Mantener los 48 encuentros, las dos
variantes de cada zona, ambas orientaciones, uno y dos paneles, modos de
energía y cambios de tema. Anclar la cancha y la portería al terreno.
Revisar también la posición de vehículos, puestos, edificios y personajes
durante el recorrido. Comparar los píxeles nativos y actualizar el par
personal y el configurador local.

La portería anterior usaba el mismo cálculo de posición que el kiosco.
Ahora la cancha está a un lado de la banqueta, con las líneas, la portería,
la red y dos jugadores en el mismo terreno. La cámara mira hacia la
jugada. También se reservaron espacios abiertos para el templo, la rueda,
la fuente y el kiosco, zonas de carga para los camiones y una rampa en
Lomas. Las esquinas próximas ocultan los objetos del siguiente tramo.

En `build/display-preview/barrio-posiciones.mp4` se comparan seis tramos
a la misma velocidad, incluida la cancha de día y de noche. Se revisaron
los recorridos a 60 y 150 ppm. La receta está en
`tools/display_preview/README.md`, con `take=posiciones`.

La prueba con sanitizadores cubrió 8,000 lotes, 156 vistas de la cancha,
312 postes, 80 cambios de zona, 216 siluetas y 128,928 puntos de riel.
El simulador reprodujo 7,252 cuadros idénticos a la referencia nativa.
Las pruebas ARM y las descargas del instalador local pasaron con el par
personal y su respaldo. Se añadieron 1,760 bytes de flash por mitad.
La RAM enlazada y la estimación de pila de referencia se mantuvieron.
Sin publicación ni flasheo. Falta medición física del consumo.

## Esquinas y recorridos de Fractales · 13 de diciembre de 2026

Partida local `ff3c0ff`. Eduardo sigue viendo fachadas planas en los
cambios de escena. Revisar la unión entre calle cerrada y claros en
movimiento. Exigir caras de esquina con profundidad real, visibles desde
lejos y hasta salir del encuadre en ambos anchos. Conservar el paso por las
diez zonas, los pescadores, la sincronía y las políticas de energía. Capturar
Fractales en MP4 con el renderizador nativo y mantener el instalador local.

En la versión anterior el edificio se terminaba en una arista. Desde los
claros se seguía viendo el fondo en lugar del muro perpendicular. La
nueva prueba de píxeles reprodujo la ausencia del techo en `ff3c0ff`.
Ahora el muro y la entrada en diagonal se proyectan hasta la calle
lateral. Las medianeras continúan por encima de las casas más bajas.
El barandal del balcón y la cara inferior de la losa se separan de las
ventanas al acercarse.

La prueba nativa con sanitizadores comprobó 72 esquinas a tres distancias
en 6,588 columnas, 80 cambios de zona, 216 entradas y salidas y la pesca
en ambas orillas. Se mantuvieron los 128,928 puntos de control del riel.
La referencia ARM suma 2,044 bytes de flash por mitad. En el par de Eduardo
el incremento es de 2,048 bytes a la izquierda y 2,044 a la derecha.
La RAM enlazada no cambió. La mayor cadena de llamadas estimada del
renderizador de referencia sigue en 1,504 bytes por mitad.

Con `python3 -B tools/display_preview/motion_samples.py --fractales` se
generó `build/display-preview/fractales.mp4`. Dura 60 s a 8 fps con tres
pulsaciones simuladas para visitar las cuatro rutas. La comparación de
seis tramos en `barrio-esquinas.mp4` usa los mismos instantes del recorrido
a 60 ppm antes y después del cambio. La receta está en
`tools/display_preview/README.md`. Los recorridos a 60 y 150 ppm pasaron
las comparaciones de cuadros consecutivos. Se inspeccionaron las entradas,
las salidas y los mayores cambios de píxeles de ambos videos.

El navegador reprodujo 7,252 cuadros idénticos a la referencia nativa.
El par de Eduardo pasó las pruebas ARM, la comprobación del respaldo y las
descargas del instalador local. Sin publicación ni flasheo. La lectura en
los paneles físicos y el consumo quedan sin medir.

## Pesca y profundidad · 13 de diciembre de 2026

Partida local `977b4af`. Eduardo pide pescadores y estructuras con volumen.
El motorista de la panga y el remero de la trajinera no comunican pesca.
Las fachadas del fondo conservan la misma altura y distancia entre columnas
al avanzar. Distinguir pesca desde embarcación y orilla, preservar ambas
embarcaciones y sus recorridos. Comprobar perspectiva en los cuatro espacios
abiertos y estructuras cercanas en ambas direcciones, con uno y dos paneles,
de día y noche, sin perder la continuidad ni cambiar la frecuencia de cuadros.
Mantener el configurador y el par de Eduardo en local.

Se añadió un pescador a la panga y otro al muelle del canal, con tirón de
la caña, pez y ondas. Se conservó al remero. Los portales, las gradas, las
carpas y las naves del cruce se proyectan detrás de la banqueta. El kiosco,
el templo, la portería, los puestos y la rueda muestran caras laterales
o soportes traseros que se separan al acercarse.

Con los binarios nativos actualizados, ejecutar
`python3 -B tools/display_preview/motion_samples.py --barrio --recorrido`.
En `build/display-preview/`, `barrio-pesca.gif` muestra el tirón a 6 ppm y
`barrio-orilla.gif` reúne la panga y el muelle. Se revisaron las estructuras
en los recorridos de 60 y 150 ppm. La prueba nativa con sanitizadores verificó
la pesca en ambas orillas, la perspectiva de la plaza, 216 proyecciones,
80 cambios de zona y 128,928 píxeles de riel. El simulador coincidió en
7,252 cuadros con los binarios nativos del catálogo.

El par de referencia añade 3,072 bytes de flash a cada mitad respecto a
`977b4af`. La RAM y la estimación máxima de pila del renderizador permanecen
iguales. El par de Eduardo pasó las pruebas ARM, las descargas del instalador
y la comprobación del respaldo según `firmware/v1/README.md`. Sin publicación
ni flasheo. La legibilidad y el consumo físicos quedan sin medir.

## Continuidad en movimiento · 13 de diciembre de 2026

Partida local `68e6930`. La revisión del cruce y los fotogramas individuales
no detectaron la desaparición de los árboles del canal ni la entrada de
los rótulos a tamaño de lectura. Revisar las dos secuencias de cada zona y
los encuentros de principio a fin, con una y dos ventanas de 68 × 160,
ambos temas y varias velocidades. Mantener las historias, las acciones, la
sincronía, los límites de consumo y el instalador local. Comparar el paso
por las fachadas y los cambios de zona entre cuadros consecutivos.

La causa del corte era retirar las figuras a una distancia fija, aunque
todavía ocuparan parte del cuadro. La proyección ahora separa la posición
de los pies, la talla y el desplazamiento lateral. Los puestos, vehículos,
árboles y edificios se acercan desde el punto de fuga y salen por el borde.
Se estabilizó el horizonte al correr y se conservaron los desniveles y
el giro a la orilla. Las aves y el globo se despegan del suelo. El confeti
entra por arriba y sale por abajo. Se conserva el límite de 8 fps en batería.

Para reproducir el recorrido completo con los binarios nativos actualizados,
ejecutar `python3 -B tools/display_preview/motion_samples.py --recorrido`.
En `build/display-preview/`, `barrio-60ppm.mp4` y `barrio-150ppm.mp4`
muestran dos vueltas con las 48 situaciones de las diez zonas. Se ven el
par y la pantalla individual de día y de noche. El análisis compara la zona
de animación entre cuadros consecutivos y señala los máximos para inspección.

Se compararon 6,200 pares de cuadros consecutivos en las cuatro vistas.
En las 216 proyecciones aisladas del dibujo común se contaron hasta 12
píxeles al entrar y 34 al salir. Las 80 pruebas de cambio de zona pasaron
con el reloj ambiental fijo. El confeti se comprobó en 113 fases por ancho.
Los diez cuadros de video distintos tras optimizar la pila y corregir
el confeti coinciden con la entrada y la salida de ese efecto en la feria.

El listado de luces se guarda en la memoria ya reservada para la escena.
La estimación estática máxima del renderizador bajó de 1,764 bytes en el
primer intento a 1,504. El binario de referencia usa 2,160 bytes más de flash
por mitad que `68e6930` con la misma RAM. Pasaron las pruebas nativas con
sanitizadores, las 7,252 comparaciones del simulador y las pruebas ARM del
perfil de Eduardo. Se verificaron las descargas del instalador y el ZIP con
respaldo local según `firmware/v1/README.md`. Falta observar la legibilidad,
sincronía y consumo en el teclado físico. Sin flasheo ni publicación.

## Callejón mexicano · 13 de diciembre de 2026

Partida local `7495142`. El circuito de 28 fachadas repite el orden de los
encuentros. Sustituirlo por tramos de longitud variable con aperturas,
desniveles, historias breves y sorpresas relacionadas con el entorno.
Priorizar siluetas y movimiento legibles en una ventana de 68 × 160 y en dos
de 68 × 160. Comprobar a tamaño nativo con ambos temas, tecleo, pausas,
aceleración, acciones y reencuentro de las dos mitades. Conservar cabecera,
indicadores, Eco, límite de fotogramas y formato de sincronización.
Actualizar el simulador local y el par compatible con el perfil de Eduardo.
Mantener la publicación y el flasheo fuera de este cambio.

**Verificado en local.** Diez zonas, 48 encuentros y dos secuencias por
zona. El reloj del panorama conserva la distancia al cambiar de una a dos
ventanas. La piñata que invoca la tecla de sorpresa antes se partía en la
unión. Ahora la estrella y la salida de los dulces caben en una pantalla.
`test_barrio.c` comprueba ese límite, las 48 tiradas y la distribución de
8,000 fachadas. Solo 7 de 3,000 encuentros coinciden con el situado 28
fachadas después. Se comprobaron 200 fachadas a tres distancias en ambos
temas y anchos, 5,354 comparaciones entre mitades y 7,252 cuadros de todo
el catálogo en el navegador frente al código nativo.

Eduardo detectó que se cortaba la vía. Los rieles se limitaban al ancho
del callejón y el tren usaba una distancia distinta. La proyección del
cruce ocupa todo el claro y las ruedas llegan al riel cercano. La prueba
comprueba 128,928 píxeles de riel y la entrada y salida completas del tren.
La plaza, la cancha y la feria abren sus propios espacios. La cámara se
vuelve hacia una panga en el malecón o una trajinera en el canal. El kiosco,
la portería y la rueda se encuadran según haya una o dos pantallas.

Con los binarios nativos de `companions`, ejecutar
`python3 -B tools/display_preview/motion_samples.py --barrio`.
En `build/display-preview/` quedan la lámina de diez zonas y los GIF del paseo,
de la orilla, del cruce y de las sorpresas. Ver tamaños y pruebas en `tools/display_preview/README.md`.
El par de Flan36 pasó las pruebas ARM de diseños, bloqueo, refresco y consumo
por modo y fuente simulada. El instalador local entregó los dos UF2
verificados. Se validó el ZIP con el respaldo anterior. Las pruebas de
consumo se limitan a la política de energía y a instrucciones ejecutadas.
No se midieron corriente, autonomía ni legibilidad física. Sin publicación
ni flasheo.


## Continuidad vigente — Claude, 3 de diciembre: configurador bilingüe y cuatro tamaños

**partial: listo en local, sin publicar.** Encargo de Eduardo, recibido por la sesión que publica: el
configurador sigue el idioma del sitio (EN·ES), acepta Flan36, 42, 46 y 54 (por defecto, el tamaño
elegido en Diseño) y corrige los 28 hallazgos de `build/prototipo/auditoria-configurador-2026-12-03.md`.
Commits locales sobre `1c3762b`: `3ca2850` bilingüe, `2bb7982` auditoría, `3144351`/`1e81cd5`/`7531857`
cuatro tamaños, `8b22757` layer-tap al mover capas, `50cbda5` recibo, `31e2311` arreglos de las dos
revisiones (tamaño nombrado, pantallas visibles con el editor en una columna, teclas táctiles de 44 px,
pasos en inglés del compilador local).
**Verificado:** auditoría 30/30 en ES y EN; 19 comprobaciones (incluida `check_sizes.cjs` con builds
reales de 42/46/54 y las seis de cualificación); tres configuraciones Flan36 dan UF2 idénticos byte a
byte en `1c3762b` y en HEAD. Revisión de dos agentes: «publicar tras arreglos», sin HIGH ni CRITICAL;
los arreglos están en `31e2311`.
**Pendiente:** el párrafo del gato cuando Eduardo elija redacción; pruebas físicas. `check_home_displays.cjs` se retiró
al quitar la portada sus tarjetas de pantallas.
**Fallan igual en `1c3762b` (viejas, no de esta entrega):** `check_keymap_ui`, `check_comparison`,
`check_site`, `check_visibility`, `check_comparison_layout`, `check_live`, `check_ported`,
`check_companions`, `check_startup`, `check_input`, `check_configuration`, `check_assembly` y
`check_configuration_binding.py` (depende de `check_configuration.cjs`).

## Continuidad — Claude, 2 de diciembre

**partial.** Eduardo pausó Codex y Claude es el único escritor de esta carpeta.
El 2 de diciembre Eduardo aceptó la Nutria («Sí, aceptada») y después, ante la
lista de pendientes (aceptación de los otros 27 diseños, pruebas físicas,
publicación), respondió «apruebo todo»: los 28 diseños están aceptados y la
publicación aprobada (así leyó Claude esas dos palabras; la sesión que publica
recibió la cita literal). **Publicado:** la sesión que publica el sitio llevó
los 28 diseños a flankbd.com en `13d5634` (Pages 47037193020), con sus nombres
en inglés en el home; Claude comprobó que `origin/main` contiene los 17
commits por parche, `DESIGNS = 31`, y que los 125 archivos del configurador
servidos coinciden con `validation/configurator-release.json`. **Seguimiento,**
publicado con este plan sobre `fc1842a` (teclas de 44 px en teléfonos y arreglos
del editor, de la sesión que publica): `27c703d` reproduce el arranque solo si
quedó guardado (antes, tras un guardado fallido, «Ver arranque» mostraba el
anterior) y nombra 27 y 30 en Kconfig como el home; `2b731af` lo prueba en
`check_runtime_cycle.cjs`; `a838b00` publica el configurador construido desde
`4612266`. Las pruebas físicas siguen pendientes. Las secciones de abajo son historial, no prueba de la
fuente actual.

- **Viaje en bici (native30/study43), nuevo:** el regreso de Albert Hofmann del
  19 de abril de 1943. La distancia recorrida es el reloj de la escena y avanza
  con el tecleo; lo extraño que se ve es la velocidad de ese mismo reloj. En
  reposo: sol, el casco viejo de Basilea con la catedral, un campo y un hombre
  con abrigo y sombrero en bici. Al teclear más rápido salen anillos del sol,
  la ciudad oscila, campo y camino ondulan y el ciclista deja estelas. Todo es
  fórmula de posición y tiempo, sin atlas. Una pantalla sola muestra la
  composición entera.
- **Callejón (native29/study42):** reescrito. Muros por columna de pantalla y
  pavimento por línea; seis tipos de fachada, rótulos con caracteres,
  farolillos, postes, cables, cerezo y gato. El tema oscuro es la noche: una
  superficie sólo se ve dentro del charco de un farolillo, una tienda o una
  farola. Coste en host: de 0,187 a 0,125 ms por cuadro.
- **Expreso:** la cresta de cada motivo se lee del dibujo a su resolución
  original y se traza como una línea continua; la cordillera sigue por un
  collado entre motivos. La nieve tiene borde de día y silueta limpia de noche.
  Una ventana izquierda sola conserva su sol o su luna.
- **Juegos:** Snake, Rebote y Pong ya no quedan inmóviles hasta Enter. Un juego
  sin empezar se demuestra a sí mismo desde el reloj compartido, a la cadencia
  del panel, sin escribir en el estado ni enviar nada. Pausa y fin siguen
  quietos. La herramienta de captura ahora puede jugar (`motion.py --games`).
- **Abismo:** un segundo nadador sube medio ciclo después de cada encuentro.
- **Tokyo-3:** cuatro identidades de torre: blindadas (las únicas que se
  retraen), bloques acristalados, losas oscuras y un rascacielos escalonado con
  mástil y baliza.
- **Nutria, en la línea del agua — aceptada por Eduardo el 2 de diciembre, tal
  como está en `176f7d3`** (pedido del 2 de diciembre: no se leía cómo se
  sumerge ni cómo emerge, faltaban las ondas y las variantes que solo sacan la
  cabeza):** al bucear, el cuerpo se hunde y queda la cabeza erguida sobre su
  cuello entre sus ondas; mira, parpadea, se agacha, rueda el lomo y entra la
  cola; bajo el agua nada su contorno con burbujas (en pareja cruza a la otra
  pantalla); las ondas se abren donde va a salir, asoma la cabeza, mira a ambos
  lados y el cuerpo se tiende con lo que trajo. La mitad de las visitas llegan
  por debajo y solo sacan la cabeza junto a ella; la mitad de las veces la cría
  se detiene con la cabeza fuera antes de subir (lo decide el inicio del
  evento, igual en ambas mitades). Las ondas son elipses partidas en arcos que
  se abren y se acortan: alrededor del cuerpo que flota, una más mientras se
  teclea, y de toda cabeza erguida. Cuellos, cabeza de la cría, lomo y cola se
  dibujan a mano en `art/peek/poses.json` (286 B); las cabezas son los píxeles
  de sus atlas. Capturas: `otter-dive-v5`, `otter-dive-solo-v5`, `otter-care-v5`
  (cría con la cabeza fuera), `otter-care-mirrored-v5` (nadando, reflejado) y
  `nutria-waterline/` (visitante, ambos temas).
- **Nutria, antes:** algas con tallo ondulante y hojas alternas. **Cuidados
  redibujados:** la madre que recibe a la cría es el adulto de la alimentación,
  píxel por píxel; solo se redibuja la banda entre el mentón y la concha
  (`art/care/poses.json`, seis poses: antebrazos abiertos, cría recibida,
  abrazada, dormidas, la cría se estira y la mira). La cría nada hasta su
  flanco, sube al pecho que ella le abre y se va por el mismo camino, con el
  dibujo vuelto hacia donde nada. Probado en pareja, reflejado tras cruzar
  (`motion.py 23 --family`) y en una pantalla sola. El atlas ocupa 1.824 B menos.
- **Arranque, conectado:** la animación de encendido es un ajuste real
  (`settings.boot`: `seal`, `flash`, `meet`; ausente, ninguna) que el
  configurador guarda y ambas mitades compilan como `CONFIG_FLAN_DISPLAY_BOOT`.
  El logotipo tiene la pantalla desde el primer cuadro hasta que esa mitad sabe
  por dónde viajan sus teclas (USB o el equipo de su perfil en la izquierda, la
  izquierda en la derecha), 0,9 s como máximo; una mitad lista en su primer
  cuadro no lo muestra. El renderizador corre debajo desde el primer cuadro, así
  que enlaces, mascota y juegos no notan diferencia. Sin ajuste, el firmware es
  el de antes.
- **Revisados sin cambio:** Bongo Cat y Pinball, Luna, MAGI, Conejito, Vida,
  Ninja Frog, Sonar, Topografía, Acuario, Plasma, Ojos, Balanza, Mapa de calor,
  Ciudad, 3D, Órbita, Bosque, Canales y Paraíso, en pareja, ambos temas.
- **Verificado en `176f7d3` (antes del rebase, `d22b5cc`; mismas fuentes):** todas las suites nativas ASan/UBSan, con pruebas
  nuevas para la demostración de juegos, el reloj y el enlace del diseño 30 y
  el paso del arranque (listo desde el primer cuadro, tope de 0,9 s, vuelta del
  reloj); 240.000 cuadros de panorámicas bajo sanitizers (corridos en
  `64f9d20`; esas fuentes no cambiaron después); ARM companions y
  stock con `check_firmware.py`; mismas fuentes y paridad de píxeles host/ARM
  por LVGL; 6.876 cuadros exactos nativo/Wasm; 213 comprobaciones del
  catálogo; los tres juegos en navegador; el ajuste de arranque guardado y
  reproducido en navegador (`check_runtime_cycle.cjs`, `check_layouts.cjs`);
  generación local real de UF2 con Callejón y Pong y con Nutria en ambas
  mitades (trabajo `99d1b371eac1`); los builds con arranque «Sello» y
  «Encuentro» son de `64f9d20`; localhost sirve el Wasm de este build. `check_layouts.cjs` se detenía en su primera línea vieja desde
  el 1 de diciembre; está al día en `047c20e` y pasa entero. La prueba de
  Nutria corre cada evento en sus dos llegadas, en una pantalla y en pareja,
  antes y después de cruzar, y comprueba que un buceo deja solo una cabeza y
  luego un contorno.
- **Recursos:** flash 452.676/404.976 B, RAM 65.864/48.996 B. Delta de la derecha 142.436 B
  bajo un tope documentado de 142.712 B en `check_ported.py` (Nutria en la
  línea del agua: +2.128/+2.132 B, desglosados allí). Un build con
  arranque añade 548 B de flash por mitad (564 B en la izquierda con «Encuentro») y 8/16 B de RAM, bajo un margen de 768 B
  (`verify_configuration.py`). Pila estática 1.496 B por la cadena de Ramiel, sin cambio. El hilo de pantalla tiene
  2.048 B.
- **Seguimiento verificado:** las 15 etapas de recalificación (ARM companions
  y stock con `check_firmware.py`, host, Wasm, fixtures, recursos, miniaturas,
  estudios, frontend, sitio y simulador) y los seis checks del navegador con UF2
  real, sobre el mismo parche antes del rebase (`debd107`, igual por patch-id a
  `27c703d`); tras el rebase sobre `fc1842a`, sitio, simulador,
  `prepare_release.py` y los seis checks sobre los bytes publicados.
  `check_runtime_cycle` comprueba además que elegir un arranque lo reproduce
  solo. El UF2 companions y el Wasm son byte a byte los publicados: la ayuda de
  Kconfig no cambia el binario. El mensaje de `a838b00` dice que las
  atestaciones no cambiaron; se regeneraron con la nueva ayuda de Kconfig, y lo
  que no cambió son sus salidas. Revisión de dos agentes (corrección y
  pre-mortem): push, sin HIGH ni CRITICAL. Sin cambio de esquema: un
  configurador viejo descarta `boot` al importar, pero solo existe en cachés o
  copias locales viejas, y subir a `flan-firmware-6` obligaría a reatestar lo
  publicado.
- **Pendiente:** pruebas físicas; entre ellas, cuánto tarda una mitad real en
  estar lista y por tanto cuánto del arranque se llega a ver (no medido en un
  teclado).
- **Localhost:** `http://127.0.0.1:8770/configure/` sirve este candidato;
  `start_local.py` reemplaza los servicios que arrancaron con reglas viejas.
- **Git:** los commits anteriores de esta tarea entraron en `origin/main` como
  cherry-picks de la sesión que publica (`13d5634`); el seguimiento, sobre
  `fc1842a`, va en el mismo push que este plan.

Reproducibilidad: capturas con comando y hashes en `manifest.json`, registros y
builds bajo `build/art-review-20261130/claude-round-20261202/` (seguimiento:
`build-r8/`, `build-r9/`, `logs/*-r8.log`, `logs/*-r9*.log`). Sin flasheo; los
28 diseños los publicó la sesión que publica el sitio y el seguimiento, Claude.
Se conservan los cuatro cambios previos
de home, que no pertenecen a esta tarea.

Estado del proyecto: **partial**. Los 26 diseños están portados a ARM. Quedan revisión artística conjunta, arranque y aceptación física.
La revisión local solicitada el 1 de diciembre está integrada en un único
configurador. Codex es el escritor; las revisiones solicitadas a Claude Opus 5.5 Extra
son de sólo lectura; el bloqueo del canal fue recuperado el 2 de diciembre. Los apartados antiguos que siguen son históricos, no el catálogo vigente.

## Revisión integral — resolución nativa, 2 de diciembre

Se revisaron los 26 activos con tres agentes de crítica de arte, movimiento e
integración; Codex conserva la edición. Claude completó las revisiones nuevas de Acuario y trayectoria de Ramiel. Se
aplicaron sus hallazgos; su canal leyó C y cuadros codificados como texto, no vídeo.
Codex inspecciona los cuadros nativos y las secuencias en movimiento. La aceptación
artística del catálogo sigue abierta.

La estrategia anterior de añadir extremidades y efectos a dibujos estáticos
falló en anatomía y contactos. Se sustituyó por poses completas registradas y
contactos derivados de la misma geometría que el dibujo:

- **Nutria:** dos patas llevan el bocado al hocico, mordidas visibles, natación
  reconocible y alimento recogido en una roca con apoyo. Poses completas de
  acogida/acicalado; se preservan progreso de 2/12/48 h, visitas y cría.
- **Bosque:** ciervo/zorro con ocho poses cada uno; patas apoyadas, hocico en el
  agua y oclusión por árbol/puente. **Paraíso:** fondo nativo nuevo de 136 × 116,
  costa curva, roca/palmera y actores sobre el agua; eliminado pulso sin causa.
- **Bongo Cat:** impulsos independientes de ambas manos, incluidos simultáneos;
  Pinball conserva controles y física. **Topografía:** contornos conectados por
  cruces de nivel, conservando el campo original y sus lecturas.
- **Ramiel:** Tokyo-3 se desplaza horizontalmente; vehículos/aviones móviles,
  destrucción por contacto, sombra de la malla transformada y profundidad
  correcta en la cruz. Las figuras permanecen completas en su viewport.
- **Acuario:** tiburón conserva ojos/mandíbula al acercarse y se retira; los peces
  huyen hasta salir del campo, sin saltar atrás ni desaparecer todos juntos.
  **Abismo:** agarre/retirada continuos, seis brazos detrás del cachalote y dos
  delante; la tinta nace en el sifón al escapar.
- **Actividad:** eco conserva el tiempo real; reposo mantiene movimiento ambiente.
  Batería crítica y sueño profundo siguen deteniendo el render. En estudios,
  un snapshot conjunto de energía evita congelar al compañero sano; entradas
  críticas se descartan y las acciones usan el reloj correcto.

Nombres activos: **Nutria, Ninja Frog, Bongo Cat, Mapa de calor**. Catálogo y
comparador conservan sólo los 26 activos, temas por display/combo y controles.
Todo sigue local, sin aprobación artística ni física. Las capturas de abajo
marcadas como anteriores no constituyen la versión vigente.

Evidencia de esta revisión: `otter-two-paws-v2`, `otter-swim-complete-v3`,
`redesign-20261202/atlas-review-v4/care`, `integration-forest-current`,
`integration-paradise-current`, `bongo-hands-v3`, `topo-connected-v4`,
`aquarium-hunter-v3`, `motion-anatomy-20261202-abyss-patch` y capturas Ramiel
`ramiel-aim-combo-v3` y `ramiel-aim-solo-v3`. Cada manifest guarda comando/tiempos/hashes. Logs de compilación y
pruebas en `build/art-review-20261130/redesign-20261202/*-current.log`.

Medición ARM de referencia (6af5267): flash **426.024/378.384**, RAM
**65.864/48.996** bytes (izquierda/derecha), incluidos los 26 diseños y juegos.
Pila estática del renderer **1.440 bytes**, sin llamadores/interrupciones ni
bibliotecas. No-display: 170.300/32.452. La animación ambiente en reposo tiene
un coste energético aún no medido físicamente.

## Revisión artística abierta — 2 de diciembre

Los tests anteriores acreditan integración, no aprobación de dibujos o movimiento.
Se revisan secuencialmente los 26 diseños con capturas nativas de ciclos completos.
Claude requiere reparar el cierre de una ejecución A0 ambigua y conservar la
cualificación válida entre tareas; no se atribuye una revisión nueva hasta recibirla.

Feedback actual que permanece abierto:

- Pinball: marcador sin trazos sobre los números; Bongo conserva golpes por mano.
- Ramiel: conservar formas y sombras, romper la repetición y representar Tokyo-3.
- MAGI: historial legible incluso con velocidad constante y una sola muestra.
- Acuario: rediseñar anatomía del tiburón frontal, coherente entre ambos temas.
- Mapa de calor: retirar la línea horizontal entre mapa y distribución por dedo.
- Paraíso: corregir inconsistencias visuales conservando el fondo mejorado.
- Nutria: entradas/salidas continuas, cambios de pose y ondas naturales.
- Expreso: rediseño completo con ventana protagonista y velocidad por tecleo.
- Bosque: cuatro estaciones y tiempo atmosférico con transiciones graduales.

El resto del catálogo conserva su revisión pendiente. Todo local; sin publicación,
flasheo ni reducción del objetivo original.

## Avance local del 2 de diciembre

- Lucca: despacho abandonado conciliado sin reinvocar; grants A0 por tarea ya no
  invalidan la calificación del mismo runtime. Las 113 pruebas del orquestador pasan.
- Ramiel: vuelo continuo sin frenar al disparar, corredor real sobre el escudo,
  civiles separados, tropiezo al final de la fila y accesos con escalones.
- Expreso: tres motivos alpinos de 1 bit, parallax, noche con nieve clara y árboles
  oscuros. Los motivos y siluetas suman 5.184 bytes; sigue la revisión de las uniones.
- Nutria: comando de inmersión/cuidados fechado al enviarse; continuidad de flotación
  al sumergirse y emerger; la cría llega al punto de contacto de la pose de cuidados.
- Bosque: estaciones y clima en desarrollo; no se consideran terminados por añadir
  partículas. Se revisan follaje, suelo y transiciones sobre el arte nativo.
- Fuentes de arte: el recibo del firmware ahora recorre inclusiones locales y el
  chequeo contrasta todas las dependencias compartidas detectadas por el compilador.

Las pruebas anteriores corresponden al candidato servido antes de esta última
ronda. Se reconstruirá y comprobará el conjunto al integrar la revisión visual.
No hubo publicación ni flasheo físico.

## Historial de revisiones

Los estados, catálogos y cifras siguientes describen versiones anteriores.
La sección inicial es la vigente. Se conserva este historial como evidencia,
no como opciones activas ni aceptación de las ejecuciones rechazadas.

## Correcciones sobre c084baa — rechazadas; revisión artística abierta

Eduardo rechazó la ejecución visual de Paraíso, Órbita, juegos y Pinball, y no
reconocía la acción de comer en Deriva. Ese commit conserva la revisión previa,
no constituye aceptación. Se rehacen la parábola con montura sólida y la escala/
oclusiones del satélite; el planeta y su anillo caben completos en la derecha.
Paraíso usa playa asimétrica, palmera de frondas curvas e isla estratificada; el
velero se mantiene por debajo de la tierra. La pata lleva un bocado con contorno
al hocico, conserva contacto y lo reduce durante las mordidas. Pinball usa
componentes sólidos, relieve y una bola más visible.

Los juegos reciben arte y HUD revisados. Snake usa celdas mayores y manzana
reconocible; su buffer baja de 832 a 384 posiciones (808 bytes para el estado de
juego completo). Arkanoid conserva **una sola barra a través de las dos pantallas**;
Pong sigue siendo de dos jugadores. Puntos/vidas o longitud se distribuyen en el
combo, sin repetir el mismo HUD. No se declara aceptación artística por pruebas.

## Revisión vigente — interacciones y juegos, 2 de diciembre UTC

[Portada local](http://127.0.0.1:8770/) ·
[Pantallas](http://127.0.0.1:8770/configure/#displays).

**26 diseños activos:** 16 del firmware y diez estudios C nativo/Wasm.
Pantallas muestra todos los pares estáticos; sólo anima la selección. El comparador
sigue separado, con búsqueda y 1–12 pares animados por página. Tema por display/combo.
Los nombres activos usan términos breves y las excepciones pedidas por Eduardo. Vértigo se retiró; su ID no se reutiliza.
Los otros descartes anteriores siguen fuera del catálogo.

| Petición | Cambio y verificación local |
|---|---|
| Ramiel | Diez formas coordinadas con impactos, defensa, retroceso, carga y contraataques. Seis encuentros de duración desigual, salvas y barridos. Geometría completa en su mitad; pruebas de contacto y límites durante 219 s, captura de 125 s. |
| Canales / Paraíso | Ciclista opaco y contrastado, ruedas apoyadas y pedaleo. Paraíso reemplaza Vértigo: palmeras en tierra, oleaje que sigue la costa, velero, delfines y ave playera. Ambos en catálogo y portada. |
| Bosque | Ciervo/zorro llegan a la orilla, caminan, bajan el hocico, beben y se van; martín pescador baja al agua y vuelve con pescado. Otro recorrido cruza el puente. Secuencia nativa de 120 s, ambos temas. |
| Pinball | Dianas superiores, scoop desbloqueable con órbita continua, cadenas de bumpers, luces, tirador, rastro y rebote visual de slingshots. Conserva paletas por mano, drenaje y reposo. Pruebas de contacto, puntuación y trayectoria sin salto. |
| Órbita | Anillo con separación y oclusión delante/detrás, luna, eclipses, cometa, sonda legible y antena parabólica. Secuencia de 71 s con límites revisados. |
| Deriva | Conserva sprites y edad; cola/columna/patas articuladas, respiración, flotación y giro de cabeza para sumergirse. Nada visible entre mitades, vuelve con alimento y come en la boca. Se conservan compañía/cría por progreso. Captura a 20 fps y pruebas de todas las etapas. |
| Snake | Flechas, comida fuera del cuerpo, sin reversa instantánea, colisión y velocidad gradual. Tablero solo o combo continuo. Enter inicia; Espacio pausa; R reinicia. |
| Arkanoid / Pong | Arkanoid tiene una sola barra que recorre el combo, controlada por A/D o ←/→. Pong conserva W/S y ↑/↓ por jugador. Colisiones, puntos y reinicio en C; pausa y controles de puntero. Pruebas de una barra que cruza el bisel, jugadores independientes en Pong y 3 min de simulación con sanitizers. |
| UI / nombres | 26 previews sin paginar, controles de juego junto al par seleccionado y pulsaciones breves conservadas entre cuadros. Se conserva configuración al probar. Editor sin desbordamiento a 320/390/800/1080/1100/1440 px. |

Los diez estudios son **Órbita, Bosque, Expreso, Abismo, Nutria, Canales, Paraíso,
Snake, Arkanoid y Pong**. Están en el simulador, todavía no en los UF2. Los juegos
comparten `firmware/display/games.h`, con 808 bytes de estado fijo, física entera
y sin heap. Faltan su conexión de teclas ZMK y sincronización autoritativa de la
partida por el enlace entre mitades. No se simula esa conexión como si ya existiera.

Validación: tres candidatos ARM construidos y verificados; **4.620** cuadros exactos
firmware/widgets y **20.840** estudios nativo/Wasm; ASan/UBSan, entrada real por
teclado en los tres juegos, pausa, reinicio y persistencia de la configuración.
Flash izquierda/derecha **353.600/308.840**, RAM **64.880/48.068** bytes.
Respecto a c084baa: +176/+192 flash, 0 RAM. Pila estática **1.100 bytes**;
no es medición física. Los juegos y estudios no están incluidos en esas cifras ARM.
El no-display sigue en 170.300/32.452 bytes.

Capturas reproducibles en `build/art-review-20261130/`: `ramiel-combat-v2`,
`canals-rider-v2`, `paradise-v1`, `forest-fauna-final`, `pinball-table-v2`,
`orbit-legibility-final`, `otter-articulated-v3` y `{snake,arkanoid,pong}-native`.
La corrección posterior conserva esas referencias y añade `pinball-final`,
`paradise-final`, `orbit-final`, `otter-feeding-final`, `snake-final`,
`arkanoid-final` y `pong-final`; logs actuales en `redesign-20261202/`.
Cada manifest conserva comando, tiempo y hashes. Resultados del navegador y
logs en `revision-20261202/interaction/`. La revisión de píxeles complementa
las pruebas; no equivale a aprobación artística de Eduardo.

Se preservan las mejoras previas: arena por mano, persecución/escape y alimentación
por contacto en Acuario, pelea articulada de Abismo, paisaje continuo de Expreso,
3D entero por mitad, pinos anclados, día/noche terrestre, favoritos y temas
independientes, generación verificada de UF2/ZIP y suspensión profunda.

**Pendientes del objetivo original:** port ARM y mediciones de los diez estudios;
conectar juegos a ZMK y al split; elegir/conectar uno de los tres arranques cortos;
revisión artística conjunta y del usuario; publicación confirmada; montaje,
flasheo y pruebas físicas. La revisión nueva con Claude sigue bloqueada por una
invocación sintética IN_DOUBT sin recuperación A0 soportada encontrada. No se
reintentó, alteró su diario ni atribuyó una revisión nueva a Claude. Lucca conserva
la recuperación del canal y Codex la implementación. No hay compras pendientes.

Los candidatos a58aa3e y c084baa se conservan como referencias. Todo sigue local: sin push,
despliegue, promoción de UF2 oficial ni dispositivo flasheado; workspace ZMK intacto.
Los apartados siguientes son históricos y no definen el catálogo vigente.

## Revisión anterior — 2 de diciembre UTC

[Configurador único](http://127.0.0.1:8770/configure/) ·
[Propuestas](http://127.0.0.1:8770/configure/?mode=compare&group=shortlist&perPage=6) ·
[Bongo](http://127.0.0.1:8770/configure/?mode=compare&compare=52,53,54&perPage=3) ·
[Nutrias](http://127.0.0.1:8770/configure/?mode=compare&group=nutrias&perPage=2).

| Resultado solicitado | Implementación y comprobación |
|---|---|
| Una sola página | Comparador, configuración y teclado dentro de `/configure/`, sin iframe. La URL anterior redirige conservando selección. Comparar y configurar son excluyentes; previsualizar desde el comparador no modifica el firmware guardado. |
| Retirar opciones | Relojería, Mini Piano y las tres nutrias anteriores fuera del catálogo activo y las miniaturas. Quedan 16 diseños del firmware y nueve estudios; los IDs antiguos se conservan internamente para compatibilidad y paridad, sin ofrecerlos en la interfaz. |
| Nutrias | **A la deriva** y **Entre mareas**: flotación lenta, inmersión con giro rígido y poses propias, agua menos uniforme y acciones con pausas variables. Crecen a 2/12/48 h; la actividad adelanta hábitos como máximo 25%. Cuidados y cría aparecen en la última etapa; las muestras no alteran la edad guardada. |
| Descenso | Ocho formas de fauna, chimeneas, caída de ballena y plancton luminoso. Los encuentros atraviesan la columna de agua; vehículo secundario más pequeño. Segunda revisión conjunta corrige mandíbula abierta y dientes desiguales, manto tubular del calamar y aletas coordinadas/membrana del pulpo dumbo. Captura de 242 s y muestras centradas de las ocho especies. |
| Expreso | Ventana de 103 px de alto; tres planos de paisaje, poblaciones con claros, postes próximos más lentos. Taza, libro y alféizar ocupan una franja pequeña. |
| Balanza | Lotes de granos ligados a cada mano; el peso cambia al aterrizar, los platillos siguen horizontales y la arena se vacía lentamente. Reposo termina las caídas y drena hasta detenerse. Pruebas de contacto, reloj, predicción sin mutación y reposo. |
| Acuario | Desvíos por proximidad, cardumen por carriles, globo ante amenaza, pulpo que escapa y cangrejo que recoge comida del fondo sólo al alcanzarla. Se conservan alimentación y recuperación de porciones entre mitades. |
| Nuevos Bongo | Teatro de sombras con actos y articulación; Canicas con gravedad, choque y drenaje; Jardín lunar con gotas persistentes, crecimiento, flor y mariposa. El gato sigue en la primera pantalla. Ninguna de estas propuestas se incorpora automáticamente al UF2. |

Claude recibió cada diseño por separado: C y cuatro cuadros nativos codificados
sin pérdida, no vídeo. Codex inspeccionó secuencias de píxeles y el navegador.
Se aplicaron sus correcciones de contacto, anatomía, ritmos y composición. En el
acuario se descartó su sugerencia de invertir el globo: los bits originales tienen
hocico a la derecha y cola a la izquierda, así que invertirlo con avance positivo
habría creado precisamente una reversa. Se verificó contra el asset, no por consenso.

La inspección posterior detectó y corrigió dos reinicios ajenos a la naturaleza del
movimiento: gotas y canicas ya no se reemplazan en pleno recorrido al teclear rápido.
Los cupos fijos admiten nuevas sólo cuando hay lugar. La prueba de pulsaciones cada
80 ms comprueba 20 impactos de gotas y que las canicas salgan por el drenaje.

Evidencia reproducible: `build/art-review-20261130/revision-20261202/` (cada captura
incluye comando y hashes); `studies-parity.json`, `studies-browser-check.json`,
`growth-browser-check.json`, `build/review-ui-20261201/integration.json` y
`build/display-preview/wasm-check.json`. Revisión técnica y propuestas locales
no equivalen a aprobación artística de Eduardo.

Medida ARM local: flash/RAM izquierda **346.764/64.880**, derecha
**301.852/48.068** bytes; sin pantalla **170.300/32.452**. Diferencia contra f764567:
**+1.984/+2.028 bytes de flash y 0 RAM**. La arena reutiliza la unión de escenas.
Estimación estática de pila: **1.016 bytes** por mitad. El presupuesto explícito
crece por esa funcionalidad medida, manteniendo 416 bytes de margen. No se infiere
consumo de batería ni latencia física a partir de esas mediciones.

Validación: construcción y checker de los tres candidatos ARM; fuentes vinculadas
host/ARM/Wasm; 18.756 cuadros exactos de estudios y 4.620 de firmware/widgets;
ASan/UBSan, alimentación y 4.510.944 muestras de costura; progreso persistente;
comparador a 320/390/800/1440 px y Retina (píxeles físicos enteros), temas por display/combo y teclado; previsualizaciones compartidas conservan configuración al recargar; recarga offline
con el servidor apagado. Publicados, descargas oficiales y workspace ZMK intactos.

Sigue pendiente la selección/aceptación artística del usuario y el montaje,
flasheo y prueba real. Las propuestas elegidas se portarán y medirán antes de
ofrecer UF2 para ellas. No hay compras pendientes. No se hizo push ni despliegue.

## Historial de la revisión anterior

## Pulido artístico activo — 1 de diciembre

Eduardo pidió continuar las ocho con Claude, una por una y en movimiento. Esta
ronda no usa el paso de pruebas como cierre artístico. Codex sigue como escritor;
Claude Opus 5.5 Extra contrasta composición y comportamiento sobre secuencias
nativas y su código, dentro del canal de revisión de sólo lectura.

Para cada propuesta: reconocer la figura a 68 × 160; dar profundidad y jerarquía
sin ruido de píxeles; conservar identidad en ambos temas; revisar un ciclo completo,
transiciones y reposo; corregir movimientos sin causa, saltos y repeticiones evidentes.
Se conserva la comparación anterior para valorar si el cambio mejora realmente.
Sólo después se comprueban paridad, recursos e integración. Ningún resultado de
esta ronda se declara aprobado por Eduardo ni se incorpora automáticamente al UF2.

Orden: Anillos orbitales, Bosque, Expreso, Descenso, Relojería, Mini Piano, N5, N7.
Se mantienen sólo esas ocho propuestas, los 19 diseños actuales y los controles
por display/combo. Capturas reproducibles en `build/art-review-20261130/polish-20261201/`.

### Nueva iteración de las ocho

Revisadas en orden con Claude Opus 5.5 Extra. Codex inspeccionó las secuencias
nativas en ambos temas y el resultado en localhost. Claude recibió cuatro cuadros
codificados sin pérdida y su C coincidente; no vio vídeos. Sus ocho respuestas
quedan en los recibos locales `flan36-*-polish-20261201` de Lucca.

| Propuesta | Corrección artística y de movimiento |
|---|---|
| Anillos orbitales | Profundidad real de los anillos, luna pequeña, bandas curvas y observatorio anclado al terreno. Un reloj de 48 s evita fases incongruentes. |
| Bosque | Conserva árboles y puente; reflejos recorren el cauce a velocidad uniforme, hojas sujetas a sus ramas y luciérnagas en huecos visibles. Una hoja cae y genera su onda al tocar el agua. |
| Expreso | Fachadas variadas y textura fija al paisaje, tres velocidades de profundidad, vapor ascendente, taza y mesa con soporte, pliegue del libro alineado. |
| Descenso | Tentáculos desiguales con retraso, brazos orales diferenciados, vehículo completo que deriva y partículas que atraviesan el haz de su lámpara. |
| Relojería | Dientes que engranan, ruedas pequeñas abiertas, radios con volumen, puentes separados y espacio entre balance, espiral y áncora. |
| Mini Piano | Tecla, martillo y cuerda alineados; rebote del martillo antes de soltar la tecla, sombras de profundidad y tres golpes recientes que pueden solaparse. Bongo Cat intacto. |
| N5 | Agua alrededor del cuerpo; giro, avance hacia el hocico y regreso a flotar. La silueta no se disuelve. Golpes de concha en grupos con pausas; burbujas desde el hocico. |
| N7 | Agua fija que cubre la parte inferior del cuerpo al flotar, reflejo horizontal tenue, contactos de piedra sostenidos y peces con visitas espaciadas. |

El agua de N5 no usa una trama para borrar el animal. Se conserva el arte de sus
poses y se reduce uniformemente al descender; no se estira el cuerpo. En N7 el
plano de agua permanece fijo mientras el cuerpo sube o baja un píxel. Las fases
breves del piano duran al menos un cuadro de los 8 fps reales del visor.

No se declara acabado ni aceptación artística. Permanecen las ocho ideas elegidas,
los 19 diseños actuales y el tema por display/combo. Estos cambios sólo afectan a
los estudios locales; no cambian UF2, recibos de firmware ni el workspace ZMK.
Las capturas anteriores se conservan para comparar. Cada `manifest.json` dentro de
`build/art-review-20261130/polish-20261201/` contiene el comando de regeneración,
los tiempos y los hashes de fuente. Los GIF son ampliaciones exactas del raster
nativo de 68 × 160, sin suavizado ni detalle añadido.

Validación de esta ronda: 16.672 cuadros idénticos entre C nativo y Wasm, 65 s por
estudio en ambas mitades y temas; ASan/UBSan sin errores; animación del catálogo,
tema independiente, progreso de mascotas, teclado 3D y conservación del firmware
verificados. La prueba de reproducción ahora observa ambas mitades: antes exigía
movimiento en el observatorio fijo, aunque el planeta sí se movía a la derecha.

El módulo mide 130.287 bytes (9.078 más que la corrección anterior); mantiene 1 MiB
de memoria lineal fija por estudio. No hay asignaciones dinámicas por cuadro,
nuevas texturas ni cálculo en coma flotante en estos cambios. El piano añade un
historial fijo de tres golpes. `host-render-cost.json` mide el navegador de esta
Mac; no representa tiempo, consumo o autonomía en el microcontrolador.

## Corrección de alcance — 1 de diciembre

La entrega anterior incumplió la selección: conservar 33 estudios detrás de un filtro
no retiraba los 25 descartados. Sus pruebas técnicas tampoco resolvían las ejecuciones
artísticas rechazadas. Esa entrega queda supersedida por esta corrección:

- Catálogo activo: 19 diseños actuales y **ocho ideas nuevas**, con IDs estables.
  Las descartadas no tienen tarjetas, opciones, enlaces seleccionables, PNG de
  distribución ni rutas activas en el renderer C. El código histórico se conserva.
- Las propuestas se prueban dentro del configurador. Comparador y teclado 3D
  abren en el mismo espacio; el formulario queda conservado y suspendido mientras
  el visor está abierto. Seleccionar una propuesta no navega fuera de la página.
- La selección temporal no entra en el firmware guardado; generación, instalación,
  exportación y guardado quedan protegidos hasta volver a la configuración real.
- Catálogo visible, paginación de 1 a 12 y tema por display/combo se mantienen.
- Nueva iteración de los ocho diseños, todavía sin aprobación artística. Bosque
  usa una textura nativa de 1.972 bytes; el resto de las escenas usa geometría
  entera, y las mascotas conservan poses/sprites. No se fuerza todo a fórmulas.
- Verificados 16.672 cuadros nativo/Wasm, movimientos en el navegador, ausencia de
  descartadas, misma página al seleccionar estudios, textura del teclado, controles
  por combo y conservación del firmware. Revisión física pendiente.

Iteración disponible por idea:

| Idea retenida | Cambio visible y comportamiento |
|---|---|
| Anillos orbitales | Planeta entero, anillos con oclusión, observatorio y satélite orbital. |
| Bosque | Composición nativa de árboles, puente y río; corriente y luciérnagas sobre arte de 1 bit. |
| Expreso | Ventana de vagón fija, tres planos de paisaje, taza con vapor y libro. |
| Descenso | Cámara descendente, vehículo de exploración y medusa con contracción y recuperación distintas. |
| Relojería | Tren de engranajes relacionado por dientes, apoyos fijos, balance y espiral anclada. |
| Mini Piano | Piano de cola opaco, teclas dentro de la caja, golpe en cuerdas y pedales unidos. |
| N5 | Seis poses proporcionadas para flotar, golpear concha, girar, sumergirse y volver. |
| N7 | Cuatro poses laterales, cuerpo/reflejo/agua unidos y pez avanzando de frente. |

Las revisiones de Claude son lecturas de código y raster, con límites declarados.
Codex aplica los hallazgos y revisa capturas nativas. Las hojas nuevas de Bosque,
N5 y N7 se convierten a 68 × 160 antes de juzgarlas; la ilustración fuente no
sustituye el resultado del display. No se afirma que Claude haya visto los vídeos
ni todas las hojas posteriores a su recomendación.

En esa corrección se excluyeron las ramas de mascotas/compañeros retirados:
121.209 bytes Wasm; 1 MiB lineal fijo por estudio visible. Los 19 diseños del
firmware y sus UF2 no se modificaron en esta corrección. Sólo cambian estudios,
catálogo, guardas de configuración y UI locales.

Claude recibe código y rasters como texto; no se atribuye visionado de vídeo.
Dos paquetes intermedios mezclaron código previo y raster nuevo: se detectó el
error, se registró y se corrigieron las fuentes de los paquetes siguientes. Las
recomendaciones de esos paquetes no prueban la ejecución vigente.

Pruebas y capturas: `build/review-ui-20261201/correction/`,
`build/art-review-20261130/*-rework-final/`. Generadores en `tools/display_preview/`
y `design/proposals/review-20261130/motion.py`. Todo local; sin publicación ni UF2 nuevos.

## Registro anterior — supersedido en alcance

### Revisión del catálogo y del UI — 1 de diciembre

La devolución de Eduardo supersede cualquier lectura de las pruebas técnicas como
aceptación artística: sólo conserva las **ideas** de Anillos orbitales, Bosque,
Expreso, Descenso, Relojería, Bongo Mini Piano, N7 y N5. Sus ejecuciones están
rechazadas. La conservación visible de las otras alternativas fue un error corregido arriba.
Topografía, MAGI y Balanza mantienen su aceptación artística pendiente.

Hecho en local:

- Los 19 diseños del firmware y los 33 estudios comparten catálogo, comparador y
  teclado 3D. Filtro «Ideas elegidas» para los ocho conceptos, sin declararlos aprobados.
- Catálogo visible desde el inicio, búsqueda, categorías, selección propia,
  páginas numeradas con rango y entre 1 y 12 diseños por página. Distribución
  según espacio disponible; sin popover superpuesto ni scroll horizontal.
- Claro/oscuro por display o combo, sin cambiar el tema de la página. En el teclado,
  un combo tiene un control compartido; diseños distintos tienen controles por mitad.
- Los estudios se dibujan con su C original y reciben el mismo paquete de capas,
  modificadores, batería y conexión que el host del firmware. El puente sólo
  adapta el orden de bits. Se conservan evolución natural e inmersión de nutrias.
- Instancias sólo para la página visible, liberación al cambiar de página y
  suspensión fuera del viewport. Los estudios usan una instancia de 1 MiB por combo;
  los diseños actuales conservan 256 KiB por mitad. No hay cambios de código ARM ni UF2.
- Las propuestas nunca se guardan como una selección compilable. Se prueban en el
  visor y la configuración real conserva sus diseños del firmware.
- Claude Opus 5.5 Extra revisó esta integración por código, sin adquirir escritura.
  Corregidas sus tres observaciones: instancia compartida independiente del orden
  de selección, seguimiento de visibilidad al filtrar rápido y destino consistente
  de estudios de una sola pantalla. Codex verificó las correcciones en el navegador.
- Corregida además la escena congelada al pasar del comparador al teclado.

Pruebas: `check_comparison.cjs`, `check_comparison_layout.cjs`, `check_visibility.cjs`,
`check_wasm.cjs` y los checks de estudios/progreso. 4.620 cuadros exactos del firmware
nativo/Wasm; 70.336 de los estudios. Capturas reales, funcionamiento offline,
texturas del teclado y reacciones a capas/modificadores verificados. Evidencia
reproducible: `build/review-ui-20261201/` y `build/art-review-20261130/`.

[Catálogo central](http://127.0.0.1:8770/configure/demo.html?mode=compare) ·
[Ocho ideas elegidas](http://127.0.0.1:8770/configure/demo.html?mode=compare&group=shortlist) ·
[Configurador](http://127.0.0.1:8770/configure/#displays).

Siguiente trabajo artístico: rehacer las ocho ejecuciones elegidas, una por una
con Claude y revisión de movimiento nativo; no incorporarlas al firmware por su
mera selección conceptual. Después, medir y compilar los cambios elegidos con
`tools/build_firmware.sh` y verificar con `tools/check_firmware.py`. Mantener la
aceptación física y cualquier publicación separadas de las pruebas digitales.

## Avance de las correcciones

- Acuario: persecución y salida hacia delante; pez globo orientado según su avance;
  el depredador pequeño se gira antes de huir. La comida sigue llegando a boca o suelo.
- Movimiento compartido: corregido el redondeo prematuro de smoothstep que producía
  retrocesos de un paso. Una prueba recorre todo su dominio y las trayectorias de comida.
- Topografía: Eduardo rechazó las dos revisiones nuevas. Recuperados los contornos
  radiales amplios y el recuadro central del primer port C (a7dec15), conservando
  el reloj continuo para evitar el salto cada 16 segundos. Aprobación artística pendiente.
- Balanza: recuperados barra, apoyo y bloques; los pesos rotan con la barra y quedan
  apoyados, sin cortar su línea. Se conserva la lectura de porcentaje sin desbordar
  al llegar a 100; el empate no atribuye ventaja a una mano.
- MAGI: Eduardo rechazó la consola nueva. Recuperada la composición angular inicial
  y los tres instrumentos enlazados; sin nombres ficticios ni marca dentro del dibujo.
  Aprobación artística pendiente.
- Comparador: corregidos menú transparente, títulos recortados, selector de cantidad
  y solape de controles. Fondo opaco, espacio medido y barra adaptable; prueba visual
  en claro/oscuro y anchuras de 320 a 1440 píxeles.
- Carga local: corregidos resets de conexiones al abrir varias vistas, ampliando
  la cola del servidor. Tres pestañas simultáneas cargan Wasm, animan y completan
  su caché offline sin peticiones fallidas.
- 3D existente: pedestal separado de la gráfica, según la revisión anterior de Claude.

Vista local: [cuatro correcciones animadas](http://127.0.0.1:8770/configure/demo.html?display=ported&mode=compare&view=displays&polarity=dark&compare=3,8,10,13).
Cada diseño se puede aislar con el selector de comparación. Para teclear, cambiar
al modo de ajuste; comparar y ajustar siguen siendo modos excluyentes.

La integración de Claude se calificó con un runtime compatible y configuración
local aislada. Una primera petición extensa agotó su tiempo; la revisión acotada
por diseño sí respondió. Topografía: confirmó la fórmula, corrigió un desfase
entre mitades y propuso una optimización que resultó idéntica píxel a píxel durante
60 segundos, ambas mitades y polaridades. MAGI: propuso una consola simétrica con
historial real y señaló el salto del contador al pasar 100 WPM; cambios aplicados,
con capturas nativas nuevas. La preferencia artística sigue pendiente de Eduardo.

## Avance local del 1 de diciembre (UTC)

- Claude Opus 5.5 Extra vuelve a responder por la integración aislada y calificada.
  Codex conserva la escritura. En esta ronda Claude recibe código y observaciones
  de Codex, no imágenes ni vídeo; Codex inspecciona los píxeles y los ciclos nativos.
- Las diez panorámicas tienen revisión individual y correcciones aplicadas: órbita,
  bosque, tren, abismo, ruta, pozo, dunas, santuario, tormenta y relojería. Se
  conservaron sus cámaras, profundidades y ritmos diferentes.
- Cuatro compañeros nuevos de Bongo, revisados individualmente: mezclador, piano,
  percusión de escritorio y péndulos. Se conservan las tres alternativas anteriores.
- Seis estudios nuevos de volumen: astrolabio, cristal ensamblable, escalera infinita,
  escáner fósil, motor cinético y tejido óptico. Las seis revisiones terminaron.
  Corregidos oclusión, grietas, cierre de la escalera,
  barrido causal y articulaciones del motor.
- N6 recupera el arte R8 sin estirarlo; N7 es lateral, N8 tres cuartos, N9 cámara
  submarina y N10 otro diseño de madre y cría. Las alternativas N1–N5 se conservan.
  N6 mantiene al adulto original al recibir una cría dibujada por separado.
- Progresión de mascota de 8 bytes: hábitos a las 2 h, 12 h y 48 h; ayuda acotada
  por actividad, sin penalización por descansar. Repertorio con pausas variables;
  inmersión y cuidados se pueden previsualizar sin fabricar progreso. Revisión
  terminada: acciones compatibles por vista, comida no interrumpible y centros de
  sprites precalculados. Estado transitorio: 200 bytes, sin heap.
- Nutrias anteriores: corregidos ciclo de golpes, burbujas, ondas de salida,
  encuadre, brazos y parpadeo. La cría tiene silueta más estable y las colas no
  convergen sobre las aletas. Se conservan como alternativas antiguas no aprobadas.
- Acuario: la instantánea de comida se publica desde el hilo de dibujo y se copia
  atómicamente; caduca y no provoca reintentos sin pausa durante el reposo.
- El configurador guarda, recupera, importa/exporta y genera los dos UF2 reales.
  La navegación móvil incluye ambas pantallas. Guía y selección de mitad probadas
  con hardware simulado: ningún dispositivo real se escribió.
- Las propuestas se animan en Wasm con el mismo C nativo, fuera del UF2 hasta elegir
  candidatos. Seis miniaturas estáticas por página y sólo un estudio animado;
  la animación se suspende fuera de vista. Un toggle global de claro/oscuro.

Vistas: [Bongo](http://127.0.0.1:8770/proposals/#bongo/18),
[Panorámicas](http://127.0.0.1:8770/proposals/#panoramas/0),
[Óptica y volumen](http://127.0.0.1:8770/proposals/#optica/22),
[Nutrias](http://127.0.0.1:8770/proposals/#nutrias/28),
[Configurar e instalar](http://127.0.0.1:8770/configure/).

## Entrega local y aceptación pendiente

La implementación y revisión técnica local de este plan están disponibles: catálogo
actual de 19 diseños configurables y biblioteca de 33 estudios (25 nuevos, ocho
conservados). Los estudios se eligen y animan de uno en uno en localhost. La elección
artística de los candidatos sigue siendo de Eduardo; no se incorporaron propuestas
sin elegir a los UF2. No queda una revisión de Claude esperando respuesta.

Verificado: tres variantes ARM con `tools/build_firmware.sh` y
`tools/check_firmware.py`; 4.620 fotogramas exactos nativo/Wasm del firmware;
70.336 de los estudios; cero asignaciones durante animación estable; cadena de pila
calculada de 944 bytes en ambas mitades. Navegador offline, temas, navegación móvil,
guardado, importación/exportación y descarga de UF2 reales comprobados. Las pruebas
de instalación interceptan los endpoints de hardware: no prueban un flasheo real.

Pendientes concretos: elección artística de las propuestas y port de las elegidas
con medición ARM; aceptación física de montaje, LCD, radio, carga y consumo;
publicación sólo con autorización específica. El workspace ZMK externo permanece
limpio. Se conservaron intactos los cuatro cambios ajenos de la página principal.
Los clips, recibos y builds están ignorados y son reproducibles con los comandos
versionados de `tools/display_preview/README.md` y los manifiestos de captura.

## Corrección del alcance

La revisión del catálogo existente no cubre los entregables nuevos. Siguen siendo
obligatorios las diez escenas, una serie nueva que explore el efecto visual de 3D,
variantes de nutria por cámara y anatomía, alternativas para el segundo display de
Bongo Cat y un configurador práctico con firmware verificable.

Feedback de Eduardo incorporado el 2026-11-30:

- Peces en reversa: defecto de naturalidad. La trayectoria de comida puede cambiar
  de dirección, mientras el sprite conserva su orientación. La prueba anterior
  solo comprobaba continuidad y contacto; no comprobaba orientación.
- Topografía: revisiones nuevas rechazadas; las primeras versiones eran mejores.
  Recuperar esa composición antes de proponer otro cambio de estilo.
- Balanza: revisión rechazada. Recuperar una composición anterior como referencia,
  comparar ambas en movimiento y pulirla sin sustituir su carácter por otro diseño.
- MAGI: quitar nombres literales no basta; la nueva composición también fue rechazada.
  La referencia es una dirección visual. Recuperar la composición inicial sin rótulos ficticios.
- Bongo: Caja de ritmos deja de ser una elección final; presentar alternativas nuevas.
- Nutrias: conservar la primera que gustó como referencia visual. Las alternativas
  deben cambiar perspectiva, cámara y diseño del animal. Una cría requiere diseño
  propio y evolución coherente; no añadir una copia pequeña apresurada.
- Mascotas: explorar evolución tipo Tamagotchi, con variedad y consecuencias
  legibles, no un bucle idéntico ni una obligación de teclear continuamente.

## Orden de ejecución

1. **Restablecer comportamiento natural.** Peces (orientación, giro, boca y comida),
   Topografía (recuperar composición inicial y continuidad), Balanza (recuperar y pulir),
   y retirar los nombres literales de MAGI. Mostrar ciclos completos antes/después.
2. **Nutrias y Bongo.** Preparar variantes nativas realmente diferentes; conservar
   la referencia aceptada. Mostrar opciones animadas y numeradas para elegir.
3. **Diez panorámicas.** Revisar y terminar cada escena nueva, no darlas por
   entregadas porque exista un archivo o una miniatura. Las dos cámaras deben
   compartir coordenadas y ritmo sin columnas ocultas.
4. **Nueva serie de impacto 3D.** Crear seis estudios distintos del actual carrusel
   de flan/cubo/toro/Möbius. Cada uno explora un efecto visual diferente.
5. **Evolución de mascotas.** Prototipar una máquina de estados pequeña con
   transiciones, descansos, memoria de eventos recientes y progresión configurable.
   Aplicarla primero a la nutria elegida. La cría queda para una etapa explícita.
6. **Integración y verificación.** Galería central, selección práctica, comparador,
   global light/dark, controles reales, compilación y guía de flasheo. Propuestas
   sin elegir se conservan fuera del UF2; candidatos aprobados se portan al C compartido.

## Diez escenas nuevas

| Escena | Cámara / ejecución | Diferencia que debe verse |
| --- | --- | --- |
| Órbita | Movimiento orbital lento | Estación con estructura ligera, planeta, oclusión y sombra; no un edificio flotante |
| Bosque | Recorrido lateral con varias profundidades | Vegetación irregular, claros y luciérnagas; sin repetir árboles idénticos |
| Tren nocturno | Interior mirando por las ventanas | Primer plano estable, paisaje y postes a velocidades distintas, lluvia coherente |
| Descenso abisal | Desplazamiento vertical | Haz del sumergible revela criaturas y relieve; no duplicar el acuario |
| Ruta infinita | Desde el vehículo, perspectiva frontal | Curvas, escala y velocidad consistentes; foco principal entero en una pantalla |
| Pozo industrial | Profundidad y descenso | Estructuras que pasan cerca/lejos, mecanismos y oclusión; no estantes repetidos |
| Dunas | Caravana lateral | Pasos apoyados en el suelo, arena, viento y profundidad |
| Santuario suspendido | Isométrica | Islas, raíces y cascadas con volumen, viento y caída continua |
| Costa en tormenta | Escena atmosférica | Faro, oleaje y lluvia; luz que revela el entorno |
| Relojería | Macro de mecanismo | Engranajes acoplados, escape, péndulo y movimiento con causa |

Estas son diez entregas, no diez variaciones del mismo desplazamiento de fondo.

## Seis estudios nuevos del efecto 3D

El objetivo es complejidad legible y sorpresa a baja resolución; no obliga a que
todos los estudios sean 3D. Candidatos aún no aprobados ni integrados en firmware:

1. **Astrolabio:** anillos entrelazados que se ocultan correctamente al girar.
2. **Cristal ensamblable:** piezas que forman y desarman un volumen con caras legibles.
3. **Escultura imposible:** una ilusión espacial que se resuelve al cambiar el ángulo.
4. **Escáner de volumen:** cortes que descubren la estructura interior de una figura.
5. **Mecanismo cinético:** masas y articulaciones con movimiento físicamente conectado.
6. **Grabado óptico:** tramas y contornos que revelan figuras al desplazarse,
   explorando detalle aparente y transformación sin depender de una escena 3D.

Se descartará o replanteará cualquier estudio demasiado parecido a otro. La técnica
se elige por el resultado y su coste: mallas pequeñas, oclusión, tramado estable y
enteros cuando convengan; ningún efecto obliga a introducir ray marching costoso.

## Nutrias: cámara, diseño y evolución

- Referencia aceptada: la primera indicada por Eduardo; conservar su arte y mostrar
  su miniatura junto a las nuevas opciones para evitar ambigüedad de numeración.
- Perspectivas: cenital flotando sobre el lomo; lateral a ras del agua; tres cuartos
  con deriva de cámara; seguimiento durante inmersión y regreso a la superficie.
- Diseños: al menos dos tratamientos anatómicos reconocibles, manteniendo hocico,
  orejas pequeñas, manos, vientre, aletas y cola. No basta reflejar o rotar el sprite.
- Movimiento: flotación, respiración, uso de piedra/concha, impulso, giro, inmersión
  y salida enlazados. Cada plano debe funcionar sin cortar al animal en reposo.
- Evolución: etapas y repertorio que cambian lentamente; eventos condicionados por
  estado/contexto, variaciones y pausas. Evitar repetir el mismo evento inmediatamente.
- Cría: silueta, postura, interacción y ritmo propios después de fijar el adulto.
- Eficiencia: estado pequeño, sin asignaciones por fotograma y sin guardar en flash
  por tecla; medir tamaño y coste antes de incorporar persistencia o nuevas etapas.

## Segundo display de Bongo Cat

Conservar Caja de ritmos como alternativa, no como decisión cerrada. Presentar al
menos cuatro compañeros nuevos con roles distintos, a resolución real: mezclador
musical, mini piano, percusión con objetos y juguete físico reactivo. Cada propuesta
necesita causa/efecto claro por mano y tecla, reposo atractivo y personalidad propia;
no presentar el mismo VU-meter con otra carcasa. Se elige por clips, no por nombres.

## Revisión conjunta de cada diseño

1. Fijar qué conserva de la referencia y qué efecto debe producir.
2. Renderizar el C nativo a 68 × 160, claro y oscuro, solo y combinado cuando aplique.
3. Inspeccionar llegada, actividad, cambio de dirección, evento, salida y reposo;
   mostrar un clip suficientemente largo para descubrir repeticiones y discontinuidades.
4. Contrastar cada diseño con Claude. Registrar qué recibió: las revisiones previas
   incluyen tiras; el adaptador sellado actual recibe código y observaciones de
   Codex. No atribuirle inspección de imágenes o vídeo que no recibió.
5. Revisar contacto, anatomía, oclusión, dirección, aceleración y cruce del bisel.
   Un contador correcto o una trayectoria continua no prueban naturalidad.
6. Corregir y volver a ver la secuencia; la preferencia artística pertenece a Eduardo.
7. Actualizar el simulador local y el registro de estado. No marcar como completo
   algo rechazado ni sustituir una entrega nueva por una revisión del catálogo viejo.

## Condiciones para integrar en firmware

- Mismo C/configuración en host y navegador/Wasm; sin dibujar una imitación en JS.
- RAM, flash, pila, frecuencia y asignaciones medidos y comparados con una base fija.
  Este bloque de correcciones añade 2.460 bytes de flash en la derecha y 2.148 en la
  izquierda respecto a 737715f (0,30 % de la partición de 792 KiB). El coste se
  atribuyó por objeto: Ramiel/3D +1.383, acuario +644, ciudad +250, escenas +40,
  duo +148, Vida +4, render −12, dibujo −4; enlace/alineación +7. La asignación
  local se amplió entonces por ese coste funcional medido. La revisión actual mantiene
  el mismo límite de 37.700 bytes: quedan 416 bytes de margen en la derecha.
  Flash actual: 344.780/299.824 bytes; RAM: 64.880/48.068 bytes (izquierda/derecha). No se retiró arte ni se redujo la frecuencia
  para alcanzar el presupuesto. La balanza evita divisiones dentro de cada píxel.
- Construir las variantes con tools/build_firmware.sh y verificar tools/check_firmware.py.
- Comparar píxeles nativos/Wasm, estados de batería, reposo y reanudación; mantener
  Vida evolucionando de manera independiente con su contador acotado.
- Acuario: el evento completo de comida recupera el instante y los peces admitidos
  tras omitir/coalescer actividad. Verificados 20 intervalos de 200–4.000 ms y
  cuadros idénticos. No equivale a una prueba física de BLE ni cubre toda pérdida
  arbitraria de mensajes de admisión de fauna.
- Mantener selección/comparación de 1–19, paginación, suspensión fuera de vista,
  Solo pantallas, edición separada de comparación y un único toggle light/dark.
- Preservar layout macOS primero + Winux, presets conocidos, teclas/capas/modificadores,
  configuración guardable, UF2 correspondiente y guía de flasheo paso a paso.
- Validación digital separada de LCD, radio, consumo y flasheo físicos. Workspace ZMK
  externo limpio. Sin push, despliegue ni compras.

## Antecedente del 30 de noviembre (superado por el avance anterior)

Las recuperaciones de Topografía y MAGI y las correcciones de Balanza y acuario
están compiladas y visibles en localhost. Verificados los tres UF2 experimentales
y 4.620 fotogramas idénticos entre C nativo y Wasm.
No implican aprobación artística. El defecto visual del selector fue reproducido
y corregido; la revisión del sitio completo sigue dentro del alcance. El solape del pedestal
del 3D existente está corregido y no sustituye la serie nueva de seis estudios.
El Bongo derecho sigue abierto a nuevas propuestas. Las diez panorámicas, las
variantes nuevas de nutria y la evolución de mascotas siguen pendientes. La
revisión conjunta de los cambios nuevos espera la integración calificada de Claude.


## Evidencia y siguiente paso

- `build/display-preview/ported-check.json`: mismo código/configuración que ARM,
  cero asignaciones durante animación estable, RAM sin aumento y flash medido.
- `build/display-preview/wasm-check.json`: 4.620 fotogramas idénticos, memoria acotada
  y funcionamiento offline. `build/local-site/comparison-check.json`: animación de
  las 38 pantallas, selección de 1–19, modos separados y tamaños adaptables.
- `build/display-preview/comparison-layout-check.json`: selector opaco, títulos y
  pantallas completos, controles separados y cierre accesible en ambos temas.
- `build/display-preview/visibility-check.json`: galería de seis opciones, selección
  conservada y suspensión fuera de vista. `startup-check.json`: tres vistas
  simultáneas sin errores de carga. La prueba de suspensión ahora observa que
  la galería haya salido de vista; esperar 400 ms no bastaba durante scroll suave.
- Siguiente registrado el 30 de noviembre (ya ejecutado): reanudar la crítica
  conjunta y comenzar con las recuperaciones de Topografía
  y MAGI, después variantes de nutria y Bongo. El resto del orden no se elimina.
- Conservados fuera de Git: builds, capturas, registros y el checkpoint privado.
  Regeneración y comprobaciones en `tools/display_preview/README.md`; los servidores
  de loopback 8766/8770 se mantienen para la revisión solicitada. Codex conserva
  su limpieza al dejar de necesitarlos. Sin nuevos procesos de Claude ni tareas programadas.

## Corrección solicitada — 1 de diciembre, segunda ronda

El usuario rechazó la integración mediante demo y parte del movimiento. Las pruebas anteriores no acreditan aceptación artística. Único escritor: Codex; revisión conjunta con Claude, un diseño cada vez. Todo local.

- [x] **workspace**: Comparador y teclado dentro de /configure/, sin página demo ni iframe; antigua URL redirige conservando selección.
- [x] **retire**: Retirar Relojería y las tres nutrias viejas de todas las opciones activas; conservar sólo N5/N7 con nombres propios.
- [x] **otters**: Recuperar cualidad del movimiento antiguo con arte N5/N7, agua natural y evolución persistente gradual; revisar cada una con Claude.
- [x] **abyss**: Descenso con fauna abisal y fenómenos variados, encuentros coherentes y animados.
- [x] **train**: Ventanilla dominante y paisaje con profundidad; interior subordinado.
- [x] **balance**: Arena emitida por uso de cada mano, caída, acumulación y balanza físicamente coherentes.
- [x] **aquarium**: Interacciones entre especies cuando corresponde y escenarios diversos, sin reversas ni comida fantasma.
- [x] **bongo**: Nuevos conceptos para display2, distintos de todos los instrumentos, papel, ovillo y péndulos anteriores.

Verificar cada resultado en el configurador real, no en una galería paralela. Conservar configuración, teclas, instalación y alternativas aún elegidas.
