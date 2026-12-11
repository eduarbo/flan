// SPDX-License-Identifier: GPL-3.0-or-later
import finishes from '../design/frame-finishes.json';
import {printFrameColors,bindPresetParts} from './preset-filaments.js';
export {finishes};

export function framePalette(style,body,accents){
  const theme=finishes.styles[style];
  const p=theme?{...theme.colors,body:body||theme.colors.body}:{body:body||'#304d4e'};
  for(const role of ['detail','accent','secondary'])p[role]=accents?.[role]||p[role]||p.body;return p;
}
export function applyFramePreset(config,side,style){
 const palette=printFrameColors(framePalette(style)),frame=config.frames[side];
 frame.color=palette.body;
 frame.accents=Object.fromEntries(['detail','accent','secondary'].map(role=>[role,palette[role]]));
 bindPresetParts(config,side,['frame','detail','accent','secondary']);
}
export function createFrameFinishes(geometryFor,material){
  const cache=new Map();
  // `looks`: the filament look of each role, when the design names its spools.
  return function frame(style,side,body,accents,path=`mechanical/revI/${side}-frame-${style}.stl`,looks={}){
    if(!cache.has(path)){
      // Groups come from exact native material volumes. Geometry, winding and
      // role boundaries must survive unchanged into previews and GLB exports.
      const g=geometryFor(path).clone();
      if(!g.groups.length){
        if(finishes.styles[style])throw Error('Native flush materials unavailable: '+path);
        g.addGroup(0,g.index.count,0);
      }
      let offset=0;
      for(const group of g.groups){
        if(group.start!==offset||group.count%3||!Number.isInteger(group.materialIndex)||!finishes.roles[group.materialIndex])throw Error('Invalid native frame material group: '+path);
        offset+=group.count;
      }
      if(offset!==g.index.count)throw Error('Incomplete native frame material groups: '+path);
      cache.set(path,g);
    }
    const palette=framePalette(style,body,accents);
    return {geometry:cache.get(path),material:finishes.roles.map(role=>material(palette[role]||palette.body,looks[role])),palette};
  };
}
