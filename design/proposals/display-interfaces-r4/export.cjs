// SPDX-License-Identifier: GPL-3.0-or-later
const path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../..');
const result=spawnSync(process.execPath,[path.resolve(__dirname,'../display-interfaces-r2/export.cjs')],{stdio:'inherit',env:{...process.env,
 FLAN36_MOTION_OUTPUT:path.join(root,'build/display-concepts/motion-04'),
 FLAN36_MOTION_URL:process.env.FLAN36_MOTION_URL||'http://127.0.0.1:8767/motion-04/',
 FLAN36_MOTION_IDS:'bongo,dino,flanito,frog,robot,aquarium'}});
if(result.error)throw result.error;process.exit(result.status??1);
