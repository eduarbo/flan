// SPDX-License-Identifier: GPL-3.0-or-later
// The reference artwork gathered in one folder: the retained sprites, Luna's data and Bongo Cat's
// sheets. The Demo's reference pair draws from it; the firmware asset exporter packs it.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export function prepareReferenceArt(){
  for(const round of ['display-characters-r10','display-bongo-reference'])execFileSync(process.execPath,[path.join(root,'design/proposals',round,'build.mjs')],{stdio:'inherit'});
  const directory=path.join(root,'build/display-concepts/characters');
  fs.cpSync(path.join(root,'build/display-concepts/bongo/vendor/vostoklabs'),path.join(directory,'vendor/vostoklabs'),{recursive:true});
  return directory;
}
