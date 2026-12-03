// SPDX-License-Identifier: GPL-3.0-or-later
// Reusable local UI gate for the native display/game configuration. No flashing.
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),ui=require(path.join(root,'tools/display_preview/firmware_page.cjs'));
const wanted=['up','right','down','left','p1up','p1down','p1left','p1right','start','reset','pause'];
const original=ui.config('eduarbo',[29,'dark'],[28,'light'],{bindings:wanted.map((control,position)=>({layer:3,position,action:{type:'game',control}}))});
original.left.favorites=[23,26,27,28,29];original.right.favorites=[23,26,27,28,29];
const out=path.resolve(process.env.FLAN36_CONFIG_REVIEW_OUT||path.join(root,'build/display-preview/native-configuration'));
fs.mkdirSync(out,{recursive:true});
const report={configuration:original,started:new Date().toISOString(),errors:[],checks:[]};
let browser,context,page;
const same=(actual,expected,label)=>{assert.deepEqual(ui.sorted(actual),ui.sorted(expected),label);report.checks.push(label);};
async function exported(name,expected){
 await page.locator('#saved-options').evaluate(e=>e.open=true);
 const event=page.waitForEvent('download');await page.locator('#export-configuration').click();
 const download=await event,target=path.join(out,name);await download.saveAs(target);
 same(JSON.parse(fs.readFileSync(target)),expected,name+' exact readback');return target;
}
(async()=>{
 browser=await chromium.launch({headless:true});context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:1000}});
 page=await context.newPage();page.on('pageerror',error=>report.errors.push(error.message));
 await ui.open(page);assert.match(await ui.load(page,original),/importada/i);same(await ui.current(page),original,'Imported configuration exact');
 assert.deepEqual(original.bindings.map(b=>b.action.control),wanted);
 const current=await ui.current(page);assert.ok(current.bindings.every(b=>b.action.type==='game'));report.checks.push('All11 game controls imported without conversion');
 await ui.choose(page,3,0);await page.locator('#edit-kind [data-kind=system]').click();
 for(const control of wanted)assert.equal(await page.locator(`#edit-system [data-option="game:${control}"]`).count(),1);
 report.checks.push('All11 game control options available in real key editor');
 const edited=structuredClone(original);edited.bindings[0].action={type:'game',control:'pause'};
 await ui.assign(page,3,0,{type:'game',control:'pause'});same(await ui.current(page),edited,'Editor changed only selected binding');
 await page.locator('#key-editor').screenshot({path:path.join(out,'game-control-edited.png')});
 await page.locator('[data-jump=install]').click();await exported('edited-configuration.json',edited);
 await ui.open(page);same(await ui.current(page),edited,'Edited configuration persists after reload');
 await ui.assign(page,3,0,{type:'game',control:'up'});same(await ui.current(page),original,'Original configuration restored before build');
 await ui.open(page);same(await ui.current(page),original,'Original configuration persisted exactly');
 await page.locator('[data-jump=install]').click();await exported('restored-configuration.json',original);
 console.log('PASS import/edit/export/reload/restore; generating the exact prepared configuration');
 const {submitted,receipt}=await ui.generate(page,original);
 report.submitted=submitted;report.receipt=receipt;
 assert.equal(receipt.game_controls,true);assert.equal(receipt.physical_acceptance,false);
 await ui.saveZip(page,path.join(out,'flan36-firmware.zip'));
 same(await ui.current(page),original,'Generation preserves exact configuration');
 await ui.open(page);same(await ui.current(page),original,'Generated configuration still exact after reload');
 await ui.noOverflow(page);await ui.noPageSwitch(page);assert.deepEqual(report.errors,[]);
 report.status='pass';console.log('PASS local UI + qualified UF2 downloads, no physical flashing');
})().catch(async error=>{report.status='failed';report.failure=error.stack;if(page)await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});console.error(error);process.exitCode=1;}).finally(async()=>{
 report.finished=new Date().toISOString();if(context)await context.close();if(browser)await browser.close();
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
});
