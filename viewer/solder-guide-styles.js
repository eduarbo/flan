// SPDX-License-Identifier: GPL-3.0-or-later
import {cardStyles} from "./guide-parts.js";
import {motionStyles} from "./solder-motion.js";
// Inside the Build panel the guide takes the page's theme variables; on its own page it uses the fallbacks.
// Used inside the solder guide shadow root and by the assembly navigator.
export const stepBarFrame='padding:5px 8px;background:var(--bg0,#faf7ef);border:1px solid var(--line,#cad1c8);border-radius:14px;';
export default `
${cardStyles}
${motionStyles}
* { box-sizing:border-box; }
:host { display:block; container-type:inline-size; color:var(--ink,#222e2b); font:15px/1.5 var(--sans,system-ui),sans-serif; }
main { max-width:1050px; margin:auto; padding:clamp(16px,4vw,40px); }
:host([data-embedded]) main { padding:0; }
header,.tools,.reference { display:flex; gap:12px; align-items:center; flex-wrap:wrap; }
header { justify-content:space-between; }
h1,h2,h3,p,figure { margin:0; }
h1,h2 { font-family:var(--serif,Georgia),serif; font-weight:500; line-height:1.1; }
h1 { font-size:clamp(28px,4vw,44px); }
h2 { font-size:clamp(25px,3vw,32px); }
h3 { font-size:16px; }
a { color:var(--accent,#7a4f12); text-underline-offset:3px; }
#intro { margin:0 0 12px; }
.tools { margin-bottom:10px; font-size:14px; }
.choice { display:flex; align-items:center; gap:10px; }
button { min-height:44px; max-width:100%; font:inherit; color:inherit; border:1px solid var(--line,#a7b2a8); border-radius:8px; background:var(--field,#fff); padding:6px 10px; cursor:pointer; }
button:focus-visible { outline:3px solid #3472aa; outline-offset:1px; }
/* The Half, Size and Language choices are the explorer's segmented buttons, as in Assemble. */
.segments { display:flex; flex-wrap:wrap; gap:6px; }
.segments button { min-height:44px; padding:8px 10px; border:1px solid transparent; background:var(--soft,rgba(34,46,43,.07)); color:var(--muted,#465a50); font-size:12.5px; font-weight:500; line-height:1.4; }
.segments button:hover { color:var(--ink,#222e2b); }
.segments button[aria-pressed=true] { border-color:var(--ink,#222e2b); background:var(--bg0,#faf7ef); color:var(--ink,#222e2b); }
nav { position:sticky; top:0; z-index:2; display:grid; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:6px; ${stepBarFrame} }
:host([data-embedded]) nav { top:var(--build-nav-height,0px); }
/* One numbered button per step; the step's name is the heading below and each button's label. */
.step-pills { display:flex; justify-content:center; gap:4px; min-width:0; }
.step-pills button { flex:1 1 0; min-width:0; max-width:52px; padding:0; border-color:transparent; background:var(--soft,rgba(34,46,43,.07)); color:var(--muted,#465a50); font:500 13px/1 var(--mono,ui-monospace),monospace; }
.step-pills button:hover { color:var(--ink,#222e2b); }
.step-pills button[aria-pressed=true] { border-color:var(--ink,#222e2b); background:var(--bg0,#faf7ef); color:var(--ink,#222e2b); font-weight:650; }
#next { background:var(--ink,#22342e); color:var(--bg0,#fff); }
@container(max-width:430px) { #next-label { display:none; } #next,#prev { min-width:44px; } }
#prev-label { display:none; }
@container(max-width:300px) {
 nav { grid-template-columns:1fr 1fr; gap:4px; }
 .step-pills { grid-row:1; grid-column:1/-1; gap:3px; }
 #prev-label,#next-label { display:inline; }
}
button:disabled { opacity:.45; cursor:default; }
.stage { display:grid; grid-template-areas:"heading" "parts" "board" "detail" "motion"; gap:12px; padding:14px 0; }
.step-head {grid-area:heading}.part-step{grid-area:parts}.board-figure{grid-area:board}.pad-detail{grid-area:detail;min-width:0}#motion{grid-area:motion;min-width:0}#motion:empty{display:none}
#face,.meta { color:var(--muted,#465a50); font-size:13px; }
#face { margin-bottom:4px; }
#map,.detail svg { display:block; width:100%; height:auto; background:#e7eae5; border-radius:9px; }
.photo-group { cursor:pointer; }
#heading:focus { outline:none; }
figure { min-width:0; }
#caption { margin-top:5px; }
#instruction {margin:4px 0 12px}
#part .guide-parts {grid-template-columns:repeat(2,minmax(0,1fr))}
#part .guide-parts:has(figure:only-child){grid-template-columns:minmax(120px,180px)}
.part-step ol {padding-left:1.4em;margin:4px 0 12px}.part-step li+li{margin-top:5px}
/* Disclosures open with + and close with −, like the rest of the Build page. */
#workbench-tools{margin-bottom:10px;border-top:1px solid var(--line,#cad1c8)}
#workbench-tools summary{display:flex;align-items:center;gap:12px;min-height:44px;padding:12px 0;cursor:pointer;font-size:13px;font-weight:500;list-style:none}
#workbench-tools summary::-webkit-details-marker{display:none}
#workbench-tools summary::after{content:"+";margin-left:auto;font-size:18px;font-weight:400;color:var(--muted,#465a50)}
#workbench-tools[open] summary::after{content:"−"}
#workbench-tools summary:focus-visible{outline:3px solid #3472aa;outline-offset:1px}
#workbench-tools .guide-parts,#inspection .guide-parts{max-width:560px}
.detail svg { width:100%; max-height:215px; margin:6px 0; }
.reference { justify-content:space-between; }
#overview-link { display:none; padding:2px 6px; min-height:36px; font-size:12px; }
@container(max-width:679px) { #overview-link { display:inline-block; } }
.stepper { display:flex; align-items:center; gap:4px; font-size:13px; }
.stepper #ref-label { margin-right:4px; }
.stepper button { min-width:40px; min-height:38px; padding:0 8px; }
#ref-count { min-width:4.5ch; text-align:center; font:500 13px var(--mono,ui-monospace),monospace; }
.finish { display:flex; flex-wrap:wrap; gap:8px; }
#origin { margin-top:10px; }
[hidden] { display:none!important; }
@container(min-width:680px) {
 .stage { grid-template-areas:"heading heading" "board parts" "detail motion";grid-template-columns:minmax(0,1.3fr) minmax(0,1fr); align-items:start; gap:10px 20px; }
 .step-head { grid-column:1/-1; }
}
:host([data-embedded]) header,:host([data-embedded]) #size-field { display:none; }
@container(max-width:430px) { nav > button { padding-inline:9px; } }
@media (pointer:coarse) { .stepper button, #overview-link { min-height:44px; } .stepper button { min-width:44px; } #origin a { display:flex; align-items:center; width:fit-content; min-height:44px; } }
@media print { :host,main { background:white; padding:0; } nav,.tools,header .segments,.stepper,button { display:none!important; } figure { break-inside:avoid; } * { print-color-adjust:exact; } }
`;
