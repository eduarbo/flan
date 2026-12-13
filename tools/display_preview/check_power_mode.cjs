// SPDX-License-Identifier: GPL-3.0-or-later
// Restore an existing export in an isolated browser and use the former Boot position.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {inSpanish,open,mode,layer,load,config,current,pick,sorted,generate,base,noOverflow}=require('./firmware_page.cjs');
const {chromium}=inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const saved=process.env.FLAN36_CONFIGURATION?JSON.parse(fs.readFileSync(process.env.FLAN36_CONFIGURATION)):config('eduarbo',[1,'light'],[1,'light']);
(async()=>{
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage({viewport:{width:1400,height:1024}}),errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    page.setDefaultTimeout(12000);
    await open(page);
    await load(page,saved);
    await page.reload();
    await page.waitForFunction(()=>document.body.dataset.ready==='true');
    await mode(page,'edit');await layer(page,3);
    const key=page.locator('#keymap-board [data-position="20"]');
    assert.deepEqual(await key.evaluate(b=>[b.firstChild.textContent,b.lastChild.textContent]),['Eco','Normal']);
    assert.match(await key.getAttribute('aria-label'),/Alternar Eco y Normal con un toque/);
    const prior=await current(page);
    assert.equal(prior.keymap,'eduarbo');
    console.log('Import, reload and layer legend OK');
    await mode(page,'test');
    await page.keyboard.down('Digit1');await page.keyboard.down('Digit3');
    await page.waitForFunction(()=>flanFirmware.keys().layer===3);
    for(const value of ['normal','eco']){
      await page.keyboard.press('KeyZ');
      assert.equal(await page.evaluate(()=>flanFirmware.displayMode()),value);
      assert.equal(await page.evaluate(()=>flanFirmware.booting()),null);
    }
    await page.keyboard.up('Digit3');await page.keyboard.up('Digit1');
    await page.waitForFunction(()=>flanFirmware.keys().layer===0);
    console.log('Two taps, no boot/reset, base restored');
    await page.waitForFunction(()=>!flanFirmware.modeNotice());
    await pick(page,'left');
    await page.locator('[data-preview=rest]').click();
    for(const value of ['eco','normal']){
      await page.locator('[data-mode-preview='+value+']').click();
      for(const power of ['none','left','right','both']){
        const generation=await page.evaluate(()=>flanFirmware.displays().generation);
        await page.locator('[data-usb='+power+']').click();
        await page.waitForFunction(g=>flanFirmware.displays().generation>g,generation);
        const paused=value==='eco'&&power!=='both';
        await page.waitForFunction(([power,paused])=>{
          const d=flanFirmware.displays();
          return ['left','right'].every(side=>!!d.state[side].usb===(power==='both'||power===side)&&
            d.parked[side]===paused);
        },[power,paused]);
        const screens=()=>page.evaluate(()=>['left','right'].map(side=>document.getElementById(side+'-screen').toDataURL()));
        await page.waitForTimeout(220);
        const a=await screens();await page.waitForTimeout(640);const b=await screens();
        for(let i=0;i<2;i++)assert.equal(a[i]===b[i],paused,[value,power,i].join(' '));
        console.log(value,power,paused?'parked':'animated');
      }
    }
    assert.deepEqual(await current(page),prior);
    await page.setViewportSize({width:390,height:844});
    await noOverflow(page);
    await page.setViewportSize({width:1400,height:1024});
    if(process.argv.includes('--download')){
      assert.deepEqual(sorted(prior),sorted(saved));
      const {submitted,receipt,href}=await generate(page,saved);
      assert.equal(receipt.power_mode,true);
      assert.equal(receipt.rev_i,true);
      for(const side of ['left','right']){
        await page.locator('[data-install-step='+side+']').click();
        assert.match(await page.locator('#install-instructions').textContent(),/pulsa dos veces su reset físico/);
        assert.match(await page.locator('#install-boot-text').textContent(),/no deja tecla Boot/);
        assert.equal(await page.locator('#add-boot-key').isVisible(),false);
      }
      const name=saved.keyboard+'-firmware.zip';
      const zip=await page.request.get(base+await href(name));
      assert.equal(zip.status(),200);
      assert.match(submitted.id,/^[a-f0-9]{64}$/);
      assert.deepEqual(await zip.body(),fs.readFileSync(__dirname+'/../../build/firmware-configurations/'+submitted.id+'/export/'+name));
      console.log('Verified local download and double reset on both halves');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
