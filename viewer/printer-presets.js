// SPDX-License-Identifier: GPL-3.0-or-later
import catalog from '../design/bambu-presets.json' with {type:'json'};

export const printerModels=catalog.models;
export const printerFor=name=>Object.hasOwn(printerModels,name)?printerModels[name]:null;
export const printerSuffix=setup=>setup.printer?'-'+setup.printer.replaceAll(' ','-')+'-'+setup.nozzle+'mm':'';

// Bambu ranges have their own profile; every other brand uses the generic one for its type, or for its polymer.
function materialFor(spool){
 const polymer=spool.material||'PLA';
 const name=[spool.series,'Generic '+(spool.type||polymer),'Generic '+polymer].find(name=>Object.hasOwn(catalog.materials,name));
 return {name:name||spool.series,...catalog.materials[name]};
}
function presetName({name,printers={}},printer){
 const suffix=Object.keys(printers).find(suffix=>printers[suffix].includes(printer));
 return suffix===undefined?null:name+(suffix&&' @'+suffix);
}
// Materials that Bambu Studio does not offer for the chosen printer and nozzle.
export function withoutProfile(setup,spools){
 if(!printerFor(setup.printer))return [];
 const printer=setup.printer+' '+setup.nozzle;
 return [...new Set(spools.map(materialFor).filter(m=>!presetName(m,printer)).map(m=>m.name.replace(/^(Bambu|Generic) /,'')))];
}
// Studio refuses to slice these on one bed with PLA, PETG or TPU.
export const runsHot=material=>['ABS','ASA','PC','PA','PET','PPS'].includes(material);

export function printSettings(setup,spools){
 const machine=printerFor(setup.printer),profile=machine?.nozzles[setup.nozzle];
 const bed=machine?.bed??setup.bed,diameter=setup.nozzle??'0.4';
 const materials=spools.map(materialFor),printer=setup.printer+' '+setup.nozzle;
 const settings={
  version:'02.00.00.00',printer_technology:'FFF',printer_model:machine?'Bambu Lab '+setup.printer:'',
  printer_settings_id:profile?.machine??'',print_settings_id:profile?.process??'',
  printable_area:['0x0',bed+'x0',bed+'x'+bed,'0x'+bed],printable_height:String(machine?.height??Math.min(250,bed)),
  nozzle_diameter:Array(machine?.extruders??1).fill(diameter),
  filament_colour:spools.map(s=>s.color),filament_settings_id:materials.map((m,i)=>profile?presetName(m,printer)??m.name:'Generic '+(spools[i].material||'PLA')),
  filament_type:materials.map((m,i)=>m.type||spools[i].type||spools[i].material),filament_diameter:spools.map(()=>'1.75'),filament_is_support:spools.map(()=>'0')
 };
 if(profile){
  settings.printer_variant=diameter;
  settings.filament_ids=materials.map(m=>m.id||'');
 }
 return settings;
}
