// SPDX-License-Identifier: GPL-3.0-or-later
// The assembly of one half, in the order it is done. Each step lists only what it adds:
// its pictures, the parts to pick up and what to do with them. The saved plan prints the same steps.
// Color rim (`rim`): SW1 is moved through a window in the inner side wall, the plate rests on the PCB without spacers, over the
// two short screws, and the frame holds the display and clicks into the case's north wall and the plate's opening.
// Each view is [picture, caption, alternative text]; a picture that speaks for itself has no caption.
export function assemblySteps({cover,common,structural,keys,rim=false,battery,side},say){
 const hardware=common?'-common':'',held=rim&&cover;
 return [
  {title:say('Battery and PCB','Batería y PCB'),
   views:[['battery-stack',say('The cell passes through the PCB opening. The PCB lands on the posts around it.','La batería pasa por la ventana de la PCB. La PCB apoya en los postes alrededor de la batería.')]],
   parts:[['battery']],
   steps:[
    say('Unplug USB and the battery. Check that the battery has the size and charge rating of your design.','Desconecta el USB y la batería. Comprueba que la batería tenga el tamaño y el límite de carga de tu diseño.'),
    say('Lay the battery flat on the base floor, centred under where the PCB\'s battery opening will sit. Keep its wires clear of the posts.','Coloca la batería plana sobre el piso de la base, centrada bajo donde quedará la ventana de batería de la PCB. Aleja sus cables de los postes.'),
    rim?say('Lower the PCB straight down so the battery passes through its opening: the switch lever slides down its relief inside the inner side wall.','Baja la PCB en vertical para que la batería pase por su ventana: la palanca del interruptor baja por su canal dentro de la pared del lado interior.')
     :say('Lower the PCB so the battery passes through its opening.','Baja la PCB para que la batería pase por su ventana.'),
    say('The PCB must rest on its posts without touching the battery or pinching its wires. If it does not sit flat, lift it and re-centre the battery; never pull it down with the screws.','La PCB debe apoyar en sus postes sin tocar la batería ni pellizcar sus cables. Si no queda plana, levántala y vuelve a centrar la batería; nunca la bajes apretando los tornillos.')]},
  {title:say('Screws and plate','Tornillos y placa'),
   views:[['board-screws',say('PCB · 2 short screws','PCB · 2 tornillos cortos')],
    ['plate-screws',rim?say('Plate on the PCB and '+structural+' long screws','Placa sobre la PCB y '+structural+' tornillos largos'):say('Switch-plate washers and '+structural+' long screws','Arandelas de la placa de teclas y '+structural+' tornillos largos')]],
   parts:[['m4'+hardware,2],...(rim?[]:[['spacer',structural]]),['plate'],['m6'+hardware,structural],['driver']],
   steps:[
    say('Start the two short M2 × 4 mm screws at H4 and H5, toward the thumb keys. Seat the PCB on its posts before tightening.','Coloca los dos tornillos cortos M2 × 4 mm en H4 y H5, hacia las teclas de pulgar. Asienta la PCB en los postes antes de apretar.'),
    rim?say('Lower the switch plate onto the PCB. It rests on the board, flush with the rim; the heads of the two short screws pass through its two holes at the south end. Both short screws are needed: the frame\'s south clip pushes up on the plate there.','Baja la placa de switches sobre la PCB. Descansa sobre la PCB, al ras del borde; las cabezas de los dos tornillos cortos pasan por sus dos huecos del extremo sur. Hacen falta los dos tornillos cortos: el clip sur del marco empuja la placa hacia arriba ahí.')
     :say('Put an M2 switch-plate washer on each of the '+structural+' posts and lower the switch plate onto them.','Pon una arandela M2 de la placa de teclas en cada uno de los '+structural+' postes y baja la placa de switches sobre ellos.'),
    say('Fasten the plate with the '+structural+' long M2 × 6 mm screws.','Atornilla la placa con los '+structural+' tornillos largos M2 × 6 mm.')],
   note:say('Avoid countersunk, self-tapping or longer screws.','Evita los tornillos avellanados, autorroscantes o más largos.')+
    (common?say(' With common M2 machine screws, use heads up to Ø4 × 2 mm and a 1.5 mm hex key for socket caps.',' Con tornillos de máquina M2 comunes, usa cabezas de hasta Ø4 × 2 mm y una llave Allen de 1.5 mm para los de cabeza cilíndrica.'):'')},
  {title:say('Switches and keycaps','Switches y teclas'),
   views:[['key-stack',say('Switch through the plate, keycap on its stem','Switch a través de la placa y tecla sobre su vástago')]],
   parts:[['switch',keys/2],['keycap',keys/2]],
   steps:[
    say('Start with one switch. Straighten both pins and press it squarely through the plate. If it tilts or resists, lift it out and check for a folded pin. Both clips should catch the plate.','Empieza con un switch. Alinea sus dos pines y presiónalo recto a través de la placa. Si se ladea o se atora, retíralo y busca un pin doblado. Los dos clips deben enganchar en la placa.'),
    say('Fit a keycap and check that it returns freely before installing the rest.','Encaja una tecla y comprueba que regrese libremente antes de montar las demás.')]},
  {title:say('Battery connector','Conector de batería'),
   views:[['battery-port',say('J1 takes the battery plug. SW1 is the power switch: on is toward the USB end on the right half and toward the thumb keys on the left half.','J1 recibe el enchufe de la batería. SW1 es el interruptor: enciende hacia el extremo del USB en la mitad derecha y hacia las teclas de pulgar en la izquierda.')+(rim?say(' On Color rim, move it through the window in the inner side wall with a toothpick or a fingernail.',' En Color rim se mueve por la ventana de la pared del lado interior, con un palillo o la uña.'):'')]],
   parts:[['nano'],['plug'],['meter']],
   steps:[
    say('Unplug USB and switch SW1 off.','Desconecta el USB y apaga SW1.'),
    say('Measure the battery plug with the multimeter: its positive contact must meet pin 1 of J1, BAT+. Do not go by the wire colors, and do not plug it in if they differ.','Mide el enchufe de la batería con el multímetro: su contacto positivo debe coincidir con el pin 1 de J1, BAT+. No te guíes por el color de los cables y no la conectes si no coinciden.'),
    ...(battery==='301230'?[say('The tested 301230 plug was reversed. If yours measures reversed, use a correctly wired plug or repin it with the battery unplugged. Insulate the first loose terminal before releasing the second. Seat both in the correct cavities and recheck polarity.','La 301230 probada traía el enchufe invertido. Si mides la polaridad al revés, usa un enchufe con el cableado correcto o cambia de sitio los terminales con la batería desenchufada. Aísla el primer terminal suelto antes de liberar el segundo. Encaja ambos en su posición y vuelve a medir.')]:[]),
    say('If the controller covers J1, lift it evenly from both socket rows. Guide the plug straight into J1 by its housing. Route the wires clear of the plate, then reseat the controller in both rows with SW1 still off.','Si el controlador tapa J1, levántalo parejo de las dos tiras. Introduce el enchufe recto en J1 sujetándolo por el plástico. Aleja los cables del borde de la placa y vuelve a asentar el controlador en ambas filas con SW1 aún apagado.')]},
  {title:cover?say('Display and frame','Pantalla y marco'):say('Display','Pantalla'),
   views:held?[
    ['rim-display-fit',say('Frame face down. At the USB opening, tuck the flex end of the display under the two fixed ledges. The five pins stay raised.','Pon el marco boca abajo. En el lado de la abertura USB, mete el extremo del flex bajo las dos pestañas fijas. El extremo de los cinco pines queda levantado.')],
    ['rim-display-latch',say('Keep the USB end tucked in. Press the board edges beside the five pins toward the frame until both sides catch. Keep pressure off the glass and flex.','Con el extremo del USB ya metido, presiona los bordes de la placa junto a los cinco pines hacia el marco hasta que enganchen ambos costados. Evita presionar el vidrio o el flex.')],
    ['rim-display-install',say('Turn the frame and display over together. Guide all five pins into J2 as you lower the assembly onto the case.','Voltea juntos el marco y la pantalla. Baja el conjunto sobre la caja guiando los cinco pines al zócalo J2.')]]:[
    ['display-stack',say('Sight along the five posts as they enter J2. The display board should stay level.','Mira la fila de cinco pines de lado al entrar en J2. La placa de la pantalla debe quedar nivelada.')]],
   parts:[['view'],...(cover?[['frame']]:[])],
   steps:held?[
    say('With USB unplugged and SW1 off, fit the display to the loose frame as shown, with the glass facing the window. Check both side catches hold before turning the assembly over.','Con el USB desconectado y SW1 apagado, monta la pantalla en el marco suelto como se muestra, con el vidrio hacia la ventana. Comprueba que los dos costados estén enganchados antes de voltear el conjunto.'),
    say('Once the five pins have entered J2 straight, press the frame by the USB port to seat its two case clips, then press the thumb end to seat the last clip in the switch plate.','Cuando los cinco pines hayan entrado rectos en J2, presiona el marco junto al puerto USB para enganchar sus dos clips en la caja. Después presiona el extremo del pulgar para enganchar el último clip en la placa de switches.'),
    say('To lift it, pull straight up at the USB end first, then at the south end: each end\'s clips let go.','Para levantarlo, jala hacia arriba en vertical, primero en el extremo del USB y luego en el sur: se sueltan los clips de cada extremo.')]:[
    say('With USB unplugged and SW1 off, hold the edges of the display board near the header. Align pin 1 and the four remaining posts with J2, then press evenly beside the header. A tilted board or a visible pin beside the socket means it is misaligned.','Con el USB desconectado y SW1 apagado, sujeta la placa de la pantalla por los bordes cerca del conector. Alinea el pin 1 y los otros cuatro con J2 y presiona parejo junto al conector. Si la placa se ladea o queda un pin fuera del zócalo, vuelve a alinearla.'),
    ...(cover?[say('Lower the frame over it. Check that it does not press on the glass.','Baja el marco sobre ella. Comprueba que no presione el vidrio.')]:[])]},
  {title:say('Feet and access','Patas y accesos'),
   views:[['base-feet',say('Base, seen from underneath','Base, vista desde abajo')]],
   parts:[['feet',4]],
   steps:[
    say('Stick the four feet underneath, clear of the reset hole and the screws.','Pega las cuatro patas debajo, sin tapar el orificio de reset ni los tornillos.'),
    say('Check that the USB-C port is within reach and that every key goes down and comes back freely.','Comprueba que el puerto USB-C quede accesible y que cada tecla baje y regrese libremente.'),
    side==='right'?say('Check the reset button is reachable from below. Move SW1 toward USB to power the right half from its battery.','Comprueba que puedes pulsar reset desde abajo. Desliza SW1 hacia el USB para encender la mitad derecha con su batería.'):
     say('Check the reset button is reachable from below. Move SW1 toward the thumb keys to power the left half from its battery.','Comprueba que puedes pulsar reset desde abajo. Desliza SW1 hacia las teclas de pulgar para encender la mitad izquierda con su batería.'),
    cover?say('Check that the frame sits flush and the keys beside it return freely.','Comprueba que el marco esté al ras y que las teclas contiguas regresen libremente.')
     :say('Check that the battery plug is still within reach.','Comprueba que el enchufe de la batería siga accesible.')]}
 ];
}
