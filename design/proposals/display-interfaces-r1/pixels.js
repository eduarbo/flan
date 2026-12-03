// SPDX-License-Identifier: GPL-3.0-or-later
// Concept artwork only. These layouts do not execute the firmware widgets.
export const glyphs={
 ' ':'00000/00000/00000/00000/00000/00000/00000',
 A:'01110/10001/10001/11111/10001/10001/10001',B:'11110/10001/10001/11110/10001/10001/11110',C:'01111/10000/10000/10000/10000/10000/01111',D:'11110/10001/10001/10001/10001/10001/11110',E:'11111/10000/10000/11110/10000/10000/11111',F:'11111/10000/10000/11110/10000/10000/10000',G:'01111/10000/10000/10111/10001/10001/01110',H:'10001/10001/10001/11111/10001/10001/10001',I:'11111/00100/00100/00100/00100/00100/11111',J:'00111/00010/00010/00010/10010/10010/01100',K:'10001/10010/10100/11000/10100/10010/10001',L:'10000/10000/10000/10000/10000/10000/11111',M:'10001/11011/10101/10101/10001/10001/10001',N:'10001/11001/10101/10011/10001/10001/10001',O:'01110/10001/10001/10001/10001/10001/01110',P:'11110/10001/10001/11110/10000/10000/10000',Q:'01110/10001/10001/10001/10101/10010/01101',R:'11110/10001/10001/11110/10100/10010/10001',S:'01111/10000/10000/01110/00001/00001/11110',T:'11111/00100/00100/00100/00100/00100/00100',U:'10001/10001/10001/10001/10001/10001/01110',V:'10001/10001/10001/10001/10001/01010/00100',W:'10001/10001/10001/10101/10101/10101/01010',X:'10001/10001/01010/00100/01010/10001/10001',Y:'10001/10001/01010/00100/00100/00100/00100',Z:'11111/00001/00010/00100/01000/10000/11111',
 '0':'01110/10001/10011/10101/11001/10001/01110','1':'00100/01100/00100/00100/00100/00100/01110','2':'01110/10001/00001/00010/00100/01000/11111','3':'11110/00001/00001/01110/00001/00001/11110','4':'00010/00110/01010/10010/11111/00010/00010','5':'11111/10000/10000/11110/00001/00001/11110','6':'01110/10000/10000/11110/10001/10001/01110','7':'11111/00001/00010/00100/01000/01000/01000','8':'01110/10001/10001/01110/10001/10001/01110','9':'01110/10001/10001/01111/00001/00001/01110',
 '%':'11001/11010/00010/00100/01000/01011/10011','/':'00001/00010/00010/00100/01000/01000/10000',':':'00000/00100/00100/00000/00100/00100/00000','-':'00000/00000/00000/11111/00000/00000/00000','.':'00000/00000/00000/00000/00000/00110/00110','+':'00000/00100/00100/11111/00100/00100/00000','>':'10000/01000/00100/00010/00100/01000/10000','!':'00100/00100/00100/00100/00100/00000/00100','[':'01110/01000/01000/01000/01000/01000/01110',']':'01110/00010/00010/00010/00010/00010/01110'
};
export const concepts=[
 {id:'sync',name:'Sincronía',number:'01',tag:'EVANGELION / CONTROL TÁCTICO',color:'#8771b7',theme:'eva-01',description:'Capas como modos de operación. Números enormes, cortes diagonales y alertas que toman la pantalla.',detail:'La izquierda manda; la derecha acompaña con un emblema mecánico y su enlace. La alerta de batería amplía las franjas y ocupa el centro.'},
 {id:'orbit',name:'Orbital',number:'02',tag:'ERA ESPACIAL / INSTRUMENTACIÓN',color:'#bb613a',theme:'orbit',description:'Un pequeño instrumento de misión: esfera, escalas radiales y mucho blanco para respirar.',detail:'La esfera derecha es ilustración. Capa, ritmo de escritura, batería y conexión conservan una lectura clara.'},
 {id:'vector',name:'Vector',number:'03',tag:'ARCADE VECTORIAL / CIBERESPACIO',color:'#378275',theme:'cyber-mint',description:'Negro profundo, horizonte de alambre y cifras suspendidas. Más atmosférica, más nocturna.',detail:'La gráfica izquierda usa el ritmo de escritura. El objeto geométrico derecho aporta carácter sin inventar telemetría.'},
 {id:'terminal',name:'Terminal',number:'04',tag:'SISTEMA OPERATIVO / 1984',color:'#6e7761',theme:'pocket',description:'Ventanas, títulos invertidos y barras de píxeles. Una computadora diminuta dentro del teclado.',detail:'La propuesta más cotidiana: jerarquía simple, información explícita y un aviso de batería que parece un diálogo clásico.'}
];
export const states={
 base:{label:'Base',layer:0},numbers:{label:'Números',layer:1},symbols:{label:'Símbolos',layer:2},settings:{label:'Ajustes',layer:3},low:{label:'Batería baja',layer:0,low:true},offline:{label:'Sin conexión',layer:0,offline:true},usb:{label:'USB / cargando',layer:0,usb:true}
};
const names=['BASE','NUM','SYM','SET'];
export function painter(canvas,light=false){
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
 const fg=light?'#000':'#fff',bg=light?'#fff':'#000';
 const rect=(x,y,w,h,col=fg)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
 rect(0,0,68,160,bg);
 function text(str,x,y,s=1,col=fg){[...str].forEach((ch,i)=>(glyphs[ch]||glyphs[' ']).split('/').forEach((row,j)=>[...row].forEach((v,k)=>{if(v==='1')rect(x+(i*6+k)*s,y+j*s,s,s,col);})));}
 const center=(str,y,s=1,col=fg)=>text(str,Math.floor((68-(str.length*6-1)*s)/2),y,s,col);
 function line(x0,y0,x1,y1,col=fg){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let e=dx+dy;for(;;){rect(x0,y0,1,1,col);if(x0===x1&&y0===y1)break;const e2=e*2;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
 function poly(points,col=fg,close=true){for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],col);if(close)line(...points.at(-1),...points[0],col);}
 function circle(x,y,r,col=fg){for(let a=0;a<Math.PI*2;a+=.015)rect(x+Math.cos(a)*r,y+Math.sin(a)*r,1,1,col);}
 const box=(x,y,w,h,col=fg)=>{rect(x,y,w,1,col);rect(x,y+h-1,w,1,col);rect(x,y,1,h,col);rect(x+w-1,y,1,h,col);};
 function hatch(y,h=5){for(let yy=y;yy<y+h;yy++)for(let x=0;x<68;x++)if((x+yy)%8<4)rect(x,yy,1,1);}
 function bar(x,y,w,value){box(x,y,w,5);rect(x+2,y+2,Math.round((w-4)*value/100),1);}
 function graph(y,h=18){const data=[3,7,5,11,8,10,6,15,10,16];data.forEach((v,i)=>rect(5+i*6,y+h-Math.round(v/16*h),3,Math.round(v/16*h)));}
 function profiles(y,selected=0){for(let i=0;i<5;i++){const x=5+i*12;if(i===selected){rect(x,y,9,11);text(String(i+1),x+2,y+2,1,bg);}else text(String(i+1),x+2,y+2);}}
 return {c,fg,bg,rect,text,center,line,poly,circle,box,hatch,bar,graph,profiles};
}
export function draw(canvas,id,side,stateName='base'){
 const s={...states[stateName]},right=side==='right',battery=s.low?(right?5:8):(right?82:76),link=!s.offline;
 const p=painter(canvas,id==='orbit'||id==='terminal'),{fg,bg,rect,text,center,line,poly,circle,box,hatch,bar,graph,profiles}=p;
 const layer=names[s.layer],conn=s.usb?'USB':link?'BT 1':'BT --';
 if(id==='sync'){
  rect(0,0,68,12);text(right?'R-02':'L-01',3,3,1,bg);text(String(battery).padStart(2,'0')+'%',47,3,1,bg);
  hatch(15,3);
  if(!right){
   text('LAYER',5,23);text('>',57,23);poly([[2,38],[9,31],[65,31],[65,68],[58,75],[2,75]]);
   center('0'+s.layer,39,4);center(layer,80,2);line(4,99,63,99);
   text('WPM',4,106);text('64',30,106,3);bar(4,134,60,battery);text(conn,4,145);text(s.usb?'PWR':link?'ON':'OFF',47,145);
  }else{
   center(link?'LINK OK':'NO LINK',23);
   // Original geometric mecha emblem; decorative, not a sensor readout.
   poly([[34,36],[39,53],[54,60],[57,87],[46,108],[34,119],[22,108],[11,87],[14,60],[29,53]]);
   poly([[34,46],[34,111],[20,101],[17,72],[29,58]]);poly([[34,53],[49,66],[51,83],[42,98],[34,104]]);
   poly([[18,70],[30,77],[26,82],[18,77]]);poly([[38,77],[50,70],[50,77],[42,82]]);
   line(28,88,34,82);line(34,82,40,88);line(34,92,34,104);line(23,98,29,101);line(45,98,39,101);
   line(5,44,5,105);line(62,44,62,105);for(let y=48;y<105;y+=7){line(5,y,8,y);line(59,y,62,y);}
   center('FLAN36',126);bar(4,139,60,battery);center(s.usb?'EXT POWER':link?'STAND BY':'LINK LOST',149);
  }
  if(s.low){rect(0,18,68,126,bg);hatch(22,7);center('BATTERY',38);center(String(battery).padStart(2,'0'),56,4);center('LOW',92,2);bar(4,117,60,battery);hatch(130,7);}
 }
 if(id==='orbit'){
  rect(0,0,68,12);center('FLAN-36',3,1,bg);text(right?'R':'L',3,17);text(String(battery)+'%',45,17);bar(3,28,62,battery);
  if(!right){
   center(layer,40,2);center('LAYER '+s.layer,59);
   circle(34,101,27);circle(34,101,23);rect(8,100,52,20,bg);
   for(let a=0;a<Math.PI*2;a+=Math.PI/6)line(34+Math.cos(a)*25,101+Math.sin(a)*25,34+Math.cos(a)*28,101+Math.sin(a)*28);
   rect(16,86,37,30,bg);center('64',88,3);center('WPM',113);line(4,133,63,133);
   for(let i=0;i<4;i++){const x=10+i*13;if(i===s.layer){rect(x,138,9,11);text(String(i),x+2,140,1,bg);}else text(String(i),x+2,140);}
   center(conn,152);
  }else{
   center('ORBITAL',40);circle(34,83,27);
   for(let x=-14;x<=14;x+=14){const rx=12+Math.abs(x);for(let a=0;a<Math.PI*2;a+=.02)rect(34+Math.cos(a)*rx,83+Math.sin(a)*27,1,1);}
   for(let y=-14;y<=14;y+=14){const w=Math.sqrt(27*27-y*y);line(34-w,83+y,34+w,83+y);}
   line(2,112,65,53);circle(56,61,3);rect(54,59,5,5);
   center('UNIT / R',121);rect(5,136,58,13);center(link?'LINK OK':'NO LINK',139,1,bg);center(s.usb?'EXT POWER':'LOCAL CELL',153);
  }
  if(s.low){rect(0,37,68,94,bg);box(4,40,60,85);center('CAUTION',48);center(String(battery).padStart(2,'0'),65,4);center('LOW CELL',104);}
 }
 if(id==='vector'){
  text(right?'R/36':'L/36',3,2);text(String(battery)+'%',46,2);line(3,13,64,13);
  if(!right){
   text('WPM',4,21);text('64',29,20,3);
   // A sampled WPM profile drawn over a decorative perspective grid.
   for(let x=-50;x<140;x+=22)line(34,55,x,104);
   for(const y of [63,72,85,104])line(1,y,66,y);
   poly([[2,82],[8,77],[14,83],[20,65],[27,74],[34,61],[41,68],[48,52],[55,62],[65,48]],fg,false);
   rect(0,109,68,1);text('0'+s.layer,3,116,3);text(layer,43,116);text('LAYER',37,129);text(conn,4,150);bar(4,140,60,battery);
  }else{
   center(link?'CONNECTED':'NO LINK',22);
   poly([[34,38],[59,53],[59,89],[34,105],[9,89],[9,53]]);poly([[34,54],[47,62],[47,81],[34,89],[21,81],[21,62]]);
   for(const [a,b,c,d] of [[34,38,34,54],[59,53,47,62],[59,89,47,81],[34,105,34,89],[9,89,21,81],[9,53,21,62]])line(a,b,c,d);
   line(34,54,34,89);line(21,62,47,81);line(47,62,21,81);for(let i=0;i<5;i++){rect(1,47+i*12,2,2);rect(65,47+i*12,2,2);}
   center('LINK',116);bar(4,132,60,battery);center(s.usb?'EXT POWER':'FLAN / R',149);
  }
  if(s.low){rect(0,16,68,128,bg);center('POWER',22);poly([[34,39],[63,89],[5,89]]);center('!',56,3);center('LOW '+String(battery)+'%',104);bar(4,128,60,battery);}
 }
 if(id==='terminal'){
  rect(0,0,68,12);center('FLAN/OS',3,1,bg);text(right?'R:':'L:',3,18);text(String(battery)+'%',45,18);
  box(2,31,64,96);for(let y=33;y<40;y+=2)for(let x=5;x<64;x+=2)rect(x,y,1,1);rect(16,32,36,9,bg);center(right?'POWER':'LAYER',33);line(3,43,64,43);
  if(!right){center('0'+s.layer,50,4);center(layer,84,2);line(3,104,64,104);text('64 WPM',6,113);text(conn,4,134);graph(145,12);}
  else{
   box(16,58,35,53);rect(27,53,13,4);for(let i=0;i<5;i++){if(i<Math.ceil(battery/20))rect(20,100-i*9,27,6);else box(20,100-i*9,27,6);}
   center(s.usb?'CHARGING':'LOCAL CELL',115);text('>'+ (link?'LINK OK':'NO LINK'),4,135);text('>UNIT R',4,149);
  }
  if(s.low){rect(0,31,68,97,bg);box(2,31,64,96);rect(3,32,62,12);center('ALERT',34,1,bg);center('!',52,2);center(String(battery).padStart(2,'0')+'%',78,2);center('LOW CELL',110);}
 }
 return canvas;
}
