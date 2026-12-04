// SPDX-License-Identifier: GPL-3.0-or-later
// What the displays' header shows (firmware/display/header.h), as the halves would read it: the left
// from ZMK, the right from the left's last message while their link holds. The firmware C draws it;
// this only packs the state into the header's input word (tools/display_preview/ported_host.c).
const USB={off:0,ready:1,power:2,unknown:3},BT={ready:1,waiting:2,pairing:3,unknown:4},ACTIVE={none:0,usb:1,bt:2};
// `usb`: the left half has USB; `usbData`: from a computer, not only power; `ble`: Bluetooth is the
// output chosen; the active profile connected, bonded (waiting for its computer) or open (pairing).
export function route({usb,usbData=1,ble,profile,bonded,connected}){
  const usbState=!usb?USB.off:usbData?USB.ready:USB.power;
  const bt=connected>>profile&1?BT.ready:bonded>>profile&1?BT.waiting:BT.pairing;
  const usbReady=usbState===USB.ready,btReady=bt===BT.ready;
  // As ZMK picks: the output chosen when both ways are ready, otherwise the one that is.
  const active=usbReady&&btReady?(ble?ACTIVE.bt:ACTIVE.usb):btReady?ACTIVE.bt:usbReady?ACTIVE.usb:ACTIVE.none;
  return {usb:usbState,bt,active,profile};
}
// One half's header word. On USB the firmware C deduces the cell's level and a running charge from
// the charger's output (`millivolts`, firmware/display/cell.h); without that reading there is no level.
// `windows`: the right display's GUI key shows the Windows key instead of ⌘.
export function headerWord(half,side,left,{showPercent=true,windows=false}={}){
  const known=side==='left'||half.link,r=route(left);
  const packed=known?r.usb|r.bt<<2|r.active<<5|(r.profile&7)<<7:USB.unknown|BT.unknown<<2;
  return (half.usb&&!half.millivolts?1:0)|(showPercent?0:4)|8|(windows?16:0)|packed<<8;
}
// The keys' word (firmware/display/header.h, flan_keys_word): the modifiers whose one use is pending,
// as Ctrl, Shift, Alt and GUI of either hand; the lock lights, Num 1, Caps 2, Scroll 4; Caps Word; and
// for the left, its layer's mark (1 stays on by itself, 2 waits for its one use) and its base layer.
export function keysWord({pending=0,locks=0,capsWord=false,mark=0,base=0}={}){
  return ((pending|pending>>4)&15)|(locks&7)<<4|(capsWord?128:0)|(mark&3)<<8|(base&15)<<12;
}
// What a keymap simulation's snapshot says of them. eduarbo's core names its one-shot modifiers; a
// layer it keeps on is the one still there with every key up, as the firmware sees it.
let kept=null;
export function keysOf(k){
  const eduarbo=k.keymap==='eduarbo',layer=k.layer||0,base=eduarbo?k.base||0:0;
  if(layer===base)kept=null;else if(!(k.pressed||[]).length)kept=layer;else if(kept!==layer)kept=null;
  const mark=eduarbo?(kept===layer?1:0):(k.toggled||[]).includes(layer)?1:0;
  return {pending:eduarbo?k.oneshot||0:k.pending||0,capsWord:!!k.capsWord,mark,base};
}
