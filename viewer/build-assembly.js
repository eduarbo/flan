// SPDX-License-Identifier: GPL-3.0-or-later
// The assembly of one half, in the order it is done. Each step lists only what it adds:
// its pictures, the parts to pick up and what to do with them. The saved plan prints the same steps.
// Color rim (`rim`): SW1 is moved through a window in the inner side wall, the plate rests on the PCB without spacers, over the
// two short screws, and the frame holds the display and clicks into the case's north wall and the plate's opening.
// Each view is [picture, caption, alternative text]; a picture that speaks for itself has no caption.
export function assemblySteps({cover,common,structural,keys,rim=false,battery},say){
 const hardware=common?'-common':'',held=rim&&cover;
 return [
  {title:say('Battery and PCB','Batería y PCB'),
   views:[['battery-stack','',say('Base, battery and PCB','Base, batería y PCB')]],
   parts:[['battery']],
   steps:[
    say('Unplug USB and the battery. Check that the battery has the size and charge rating of your design.','Desconecta el USB y la batería. Comprueba que la batería tenga el tamaño y el límite de carga de tu diseño.'),
    say('Lay the battery flat on the base floor, centred under where the PCB\'s battery opening will sit. Keep its wires clear of the posts.','Coloca la batería plana sobre el piso de la base, centrada bajo donde quedará la ventana de batería de la PCB. Aleja sus cables de los postes.'),
    rim?say('Lower the PCB straight down so the battery passes through its opening: the switch lever slides down its relief inside the inner side wall.','Baja la PCB en vertical para que la batería pase por su ventana: la palanca del interruptor baja por su canal dentro de la pared del lado interior.')
     :say('Lower the PCB so the battery passes through its opening.','Baja la PCB para que la batería pase por su ventana.'),
    say('The PCB must rest on its posts without touching the battery or pinching its wires. If it does not sit flat, lift it and re-centre the battery; never pull it down with the screws.','La PCB debe apoyar en sus postes sin tocar la batería ni pellizcar sus cables. Si no queda plana, levántala y vuelve a centrar la batería; nunca la bajes apretando los tornillos.')]},
  {title:say('Screws and plate','Tornillos y placa'),
   views:[['board-screws',say('PCB · 2 short screws','PCB · 2 tornillos cortos')],
    ['plate-screws',rim?say('Plate on the PCB and '+structural+' long screws','Placa sobre la PCB y '+structural+' tornillos largos'):say('Spacers, plate and '+structural+' long screws','Separadores, placa y '+structural+' tornillos largos')]],
   parts:[['m4'+hardware,2],...(rim?[]:[['spacer',structural]]),['plate'],['m6'+hardware,structural],['driver']],
   steps:[
    say('Fasten the PCB with the two short M2 × 4 mm screws.','Fija la PCB con los dos tornillos cortos M2 × 4 mm.'),
    rim?say('Lower the switch plate onto the PCB. It rests on the board, flush with the rim; the heads of the two short screws pass through its two holes at the south end. Both short screws are needed: the frame\'s south clip pushes up on the plate there.','Baja la placa de switches sobre la PCB. Descansa sobre la PCB, al ras del borde; las cabezas de los dos tornillos cortos pasan por sus dos huecos del extremo sur. Hacen falta los dos tornillos cortos: el clip sur del marco empuja la placa hacia arriba ahí.')
     :say('Set a printed spacer on each of the '+structural+' posts and lower the switch plate onto them.','Pon un separador impreso en cada uno de los '+structural+' postes y baja la placa de switches sobre ellos.'),
    say('Fasten the plate with the '+structural+' long M2 × 6 mm screws.','Atornilla la placa con los '+structural+' tornillos largos M2 × 6 mm.')],
   note:say('Avoid countersunk, self-tapping or longer screws.','Evita los tornillos avellanados, autorroscantes o más largos.')+
    (common?say(' With common M2 machine screws, use heads up to Ø4 × 2 mm and a 1.5 mm hex key for socket caps.',' Con tornillos de máquina M2 comunes, usa cabezas de hasta Ø4 × 2 mm y una llave Allen de 1.5 mm para los de cabeza cilíndrica.'):'')},
  {title:say('Switches and keycaps','Switches y teclas'),
   views:[['key-stack',say('Switch through the plate, keycap on its stem','Switch a través de la placa y tecla sobre su vástago')]],
   parts:[['switch',keys/2],['keycap',keys/2]],
   steps:[
    say('Check that the pins of each switch are straight.','Comprueba que los pines de cada switch estén rectos.'),
    say('Press the switch straight through the plate until it seats in its socket on the PCB.','Presiona el switch en vertical a través de la placa hasta que asiente en su zócalo de la PCB.'),
    say('Press a keycap onto each stem.','Encaja una tecla sobre cada vástago.')]},
  {title:say('Battery connector','Conector de batería'),
   views:[['battery-port',say('J1 takes the battery plug. SW1 is the power switch: on is toward the USB end on the right half and toward the thumb keys on the left half.','J1 recibe el enchufe de la batería. SW1 es el interruptor: enciende hacia el extremo del USB en la mitad derecha y hacia las teclas de pulgar en la izquierda.')+(rim?say(' On Color rim, move it through the window in the inner side wall with a toothpick or a fingernail.',' En Color rim se mueve por la ventana de la pared del lado interior, con un palillo o la uña.'):'')]],
   parts:[['nano'],['plug'],['meter']],
   steps:[
    say('Unplug USB and switch SW1 off.','Desconecta el USB y apaga SW1.'),
    say('If you removed the controller after the USB test, seat it again.','Si retiraste el controlador tras la prueba por USB, vuelve a asentarlo.'),
    say('Measure the battery plug with the multimeter: its positive contact must meet pin 1 of J1, BAT+. Do not go by the wire colors, and do not plug it in if they differ.','Mide el enchufe de la batería con el multímetro: su contacto positivo debe coincidir con el pin 1 de J1, BAT+. No te guíes por el color de los cables y no la conectes si no coinciden.'),
    ...(battery==='301230'?[say('Some 301230 units arrive with the plug reversed for this board. If yours is, swap its two wires in the plug: lift each terminal latch with a pin, pull the wire out, put them back crossed and measure again.','Algunas 301230 llegan con el enchufe invertido para esta PCB. Si la tuya también, intercambia sus dos cables en el enchufe: levanta la pestaña de cada terminal con una aguja, saca el cable, vuelve a meterlos cruzados y mide de nuevo.')]:[]),
    say('Plug the battery into J1 while J1 is still within reach.','Conecta la batería a J1 mientras J1 sigue accesible.')]},
  {title:cover?say('Display and frame','Pantalla y marco'):say('Display','Pantalla'),
   views:[['display-stack',held?say('Display into the frame, then the frame onto the case','La pantalla en el marco y después el marco sobre la caja'):cover?say('Display onto its support, then the frame','La pantalla sobre su soporte y después el marco'):say('Display onto its support and socket','La pantalla sobre su soporte y su zócalo')]],
   parts:[['view'],...(held?[]:[['sled']]),...(cover?[['frame']]:[])],
   steps:held?[
    say('Fit the display into the frame from below, glass toward the frame\'s visible face: slide its flex end under the two ledges, then press its pin end in until both sides click.','Mete la pantalla en el marco por debajo, con el vidrio hacia la cara visible del marco: desliza el lado del flex bajo las dos pestañas y luego presiona el lado de los pines hasta que los dos costados hagan clic.'),
    say('Lower the frame straight onto the case, with the display pins over their socket. Press the USB end down until both clips click into the north wall, then the south end until its clip clicks into the plate.','Baja el marco en vertical sobre la caja, con los pines de la pantalla sobre su zócalo. Presiona el extremo del USB hasta que los dos clips hagan clic en la pared norte y luego el extremo sur hasta que su clip haga clic en la placa.'),
    say('To lift it, pull straight up at the USB end first, then at the south end: each end\'s clips let go.','Para levantarlo, jala hacia arriba en vertical, primero en el extremo del USB y luego en el sur: se sueltan los clips de cada extremo.')]:[
    say('Guide the five display pins straight into their socket until the display rests on its printed support.','Introduce en vertical los cinco pines de la pantalla en su zócalo, hasta que la pantalla descanse en su soporte impreso.'),
    ...(cover?[say('Lower the frame over it. Check that it does not press on the glass.','Baja el marco sobre ella. Comprueba que no presione el vidrio.')]:[])]},
  {title:say('Feet and final test','Patas y prueba final'),
   views:[['base-feet',say('Base, seen from underneath','Base, vista desde abajo')]],
   parts:[['feet',4]],
   steps:[
    say('Stick the four feet underneath, clear of the reset hole and the screws.','Pega las cuatro patas debajo, sin tapar el orificio de reset ni los tornillos.'),
    say('Check that the USB-C port is within reach and that every key goes down and comes back freely.','Comprueba que el puerto USB-C quede accesible y que cada tecla baje y regrese libremente.'),
    say('Switch it on and test charging over USB, within the battery rating. Stop if anything gets unexpectedly hot.','Enciéndela y prueba la carga por USB dentro del límite de la batería. Detente si algo se calienta de forma inesperada.'),
    say('Pair the left half, then test both: all '+keys+' keys, chords, thumb tap and hold, the four layers, reconnecting, and waking after 15 minutes.','Empareja la mitad izquierda y prueba ambas: las '+keys+' teclas, combinaciones, pulsar y mantener de los pulgares, las cuatro capas, la reconexión y el despertar tras 15 minutos.'),
    cover?say('Check that lifting the frame still gives access to the battery plug.','Comprueba que, al levantar el marco, el enchufe de la batería siga accesible.')
     :say('Check that the battery plug is still within reach.','Comprueba que el enchufe de la batería siga accesible.')]}
 ];
}
