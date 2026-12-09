// SPDX-License-Identifier: GPL-3.0-or-later
// Run from the repository root with the built docs. FLAN36_SITE can point to the published site.
const assert = require('node:assert/strict');
const {chromium} = require(process.env.FLAN36_PLAYWRIGHT_MODULE || 'playwright');
const serve = require('./serve-docs.cjs');

async function checkExplorer(page, base, width) {
  await page.goto(base + 'explore/?diagnostics');
  await page.waitForFunction(() => window.flan36?.settled);
  await page.evaluate(() => flan36.settled());
  const tab = name => page.locator('#editor-tabs [data-panel="' + name + '"]');
  if (width === 320) {
    const card = page.locator('#panel-cases .preview-card').first();
    const bounds = await card.boundingBox(), panel = await page.locator('#inspector').boundingBox();
    assert.ok(bounds.y >= panel.y && bounds.y + bounds.height <= panel.y + panel.height, 'First option fits inside the initial drawer');
    await page.locator('[aria-controls=tune-cases]').click();
    await page.locator('#case-colors .swatch-button').first().click();
    const palette = page.locator('.swatch-popover:popover-open');
    assert.ok(await palette.locator('button').evaluateAll(buttons => buttons.every(b => {
      const r = b.getBoundingClientRect();
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b;
    })), 'Every swatch has a reachable center');
    await page.keyboard.press('Escape');
  } else {
    await tab('cases').focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => !!document.activeElement.closest('#panel-pcb')), 'Tab enters the selected design section');
  }
  const pendingMeshes = [];
  const meshRoute = '**/geometry-*.bin';
  let holding = true;
  const holdMesh = route => holding ? pendingMeshes.push(route) : route.continue();
  if (width === 320) {
    await page.route(meshRoute,holdMesh);
    if (!await tab('frames').isVisible()) await page.locator('#nav-customize').click();
    await tab('frames').click();
    await page.locator('[data-style=gameboy]').click();
  }
  await page.locator('#nav-files').click();
  await page.locator('#build-nav [data-target=build-boards]').click();
  const clearance = await page.locator('#build-boards .build-settings').evaluate(table => {
    const bar = document.getElementById('build-nav');
    document.getElementById('inspector').scrollBy({top:table.getBoundingClientRect().top-bar.getBoundingClientRect().bottom+12,behavior:'instant'});
    return bar.getBoundingClientRect().bottom - bar.querySelector('[aria-current]').getBoundingClientRect().bottom;
  });
  assert.ok(clearance>=12, 'The sticky index keeps space below its controls halfway through PCB ordering');
  for (const link of await page.locator('#build-nav button').all()) {
    const id = await link.getAttribute('data-target');
    await link.focus();
    await link.press('Enter');
    assert.ok(await page.evaluate(id => !!document.activeElement.closest('#' + id), id), id);
  }
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(() => !!document.activeElement.closest('#build-close')), 'Tab stays at the assembly step');
  await page.locator('#build-close .step-pills button').last().click();
  await page.locator('.assembly-finish button').last().click();
  assert.ok(await page.evaluate(() => document.querySelector('.keyboard-test h3').getBoundingClientRect().top >=
    document.querySelector('.assembly-nav').getBoundingClientRect().bottom), 'The final test title clears both sticky bars');
  if (width === 320) {
    holding = false;
    assert.ok(pendingMeshes.length, 'The selected Game Boy frame is still loading');
    for (const route of pendingMeshes) await route.continue();
    await page.evaluate(() => flan36.settled());
    await page.unroute(meshRoute,holdMesh);
    assert.ok(await page.locator('.keyboard-test').isVisible(), 'Loading the frame preserves the open test');
    assert.ok(await page.evaluate(() => document.activeElement.matches('.keyboard-test h3')), 'The reader keeps focus after the download');
  }
  for (const image of await page.locator('.keyboard-test img').all()) {
    await image.scrollIntoViewIfNeeded();
    await page.waitForFunction(img => img.naturalWidth>0, await image.elementHandle());
  }
  if (width === 1440) {
    await page.locator('#build-focus-toggle').click();
    await page.locator('#build-nav [data-target=build-boards]').click();
    await page.waitForFunction(() => document.querySelector('#build-nav [aria-current]')?.dataset.target==='build-boards');
  }
}

async function checkRecoveryLayout(page, width) {
  const original='{"revision":"H","example":"recovery layout"}';
  await page.evaluate(raw=>localStorage.setItem('flan36.configuration.v1',raw),original);
  await page.reload();
  await page.locator('#save-warning').click();
  const summary=page.locator('#recovery > summary');
  assert.ok(await summary.evaluate(el=>{
    const r=el.getBoundingClientRect(),panel=document.querySelector('#inspector').getBoundingClientRect();
    return el===document.activeElement && r.top>=panel.top-1 && r.bottom<=panel.bottom+1;
  }), 'The save warning opens recovery in view and transfers focus');
  assert.ok(await page.locator('#recovery-warning').isVisible());
  assert.ok(await page.locator('#config-status').evaluate(el=>el.getBoundingClientRect().width<=1), 'Storage feedback leaves the viewport free');
  assert.equal(await page.evaluate(()=>localStorage.getItem('flan36.configuration.v1')),original);
  if(width===320){
    await page.evaluate(()=>{
      const panel=document.querySelector('#inspector');
      panel.scrollTop+=document.querySelector('#build-workflow').getBoundingClientRect().bottom-panel.getBoundingClientRect().top-18;
    });
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#build-nav')).visibility==='hidden');
    await page.locator('#inspector').evaluate(el=>el.scrollBy(0,-120));
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#build-nav')).visibility==='visible');
  }
  await summary.click();
  await page.locator('#inspector').evaluate(el=>el.scrollTop=el.scrollHeight);
  const files=await page.locator('.build-design-files > section').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()));
  const links=await page.locator('.design-downloads .downloads > *').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()));
  assert.equal(links.length,3);
  assert.ok(links.every(r=>r.height>=44 && r.left>=12 && r.right<=width-12));
  if(width===1440){
    assert.ok(files[0].height<files[1].height && files[0].top===files[1].top, 'Sharing uses only its own height');
    assert.ok(links.every(r=>r.top===links[0].top), 'Downloads fit on one row in the wide reader');
  }else{
    assert.ok(files[1].top-files[0].bottom>=16);
    assert.ok(links[2].top>=links[1].bottom && links[1].top>=links[0].bottom, 'Downloads stack in the narrow reader');
  }
  await page.locator('#load-config').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('invalid')});
  await page.waitForFunction(()=>document.querySelector('#config-status').dataset.source==='' && document.querySelector('#config-status').dataset.error==='true');
  const alert=await page.locator('#config-status').boundingBox();
  assert.ok(alert.width>20 && alert.width<=700 && alert.x>=12 && alert.x+alert.width<=width-12,'Other errors stay readable with side margins');
}

async function swipeKey(page, key) {
  await key.evaluate(el => el.scrollIntoView({block:'center'}));
  const box = await key.boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
  const cdp = await page.context().newCDPSession(page);
  try {
    for (const [type, dy] of [['touchStart',0], ['touchMove',-25], ['touchMove',-65], ['touchMove',-100], ['touchEnd',0]]) {
      await cdp.send('Input.dispatchTouchEvent', {type, touchPoints:type === 'touchEnd' ? [] : [{x,y:y+dy}]});
    }
  } finally { await cdp.detach(); }
  assert.ok(await page.locator('#key-editor').isHidden(), 'Scrolling across keys must leave the editor closed');
  await key.tap();
  assert.ok(await page.locator('#key-editor').isVisible(), 'A tap edits a key');
  await page.locator('#edit-close').click();
}

async function checkFirmware(page, base, width) {
  await page.goto(base + 'configure/');
  await page.waitForFunction(() => document.body.dataset.ready === 'true');
  const key = page.locator('#keymap-board [data-position="0"]');
  if (width === 320) await swipeKey(page, key);
  await key.focus();
  await key.press('Enter');
  assert.ok(await page.evaluate(() => !!document.activeElement.closest('#key-editor')), 'Keyboard activation enters the editor');
  await page.locator('#edit-search').focus();
  await page.keyboard.press('Escape');
  assert.ok(await key.evaluate(el => el === document.activeElement), 'Escape returns to the edited key');
  await page.locator('#keys-mode [data-mode=test]').click();
  await key.scrollIntoViewIfNeeded();
  const box = await key.boundingBox();
  await page.mouse.move(box.x + box.width/2, box.y + box.height/2);
  await page.mouse.down();
  assert.equal(await key.getAttribute('aria-pressed'), 'true', 'Test mode registers a held key');
  await page.mouse.up();
  assert.equal(await key.getAttribute('aria-pressed'), 'false', 'Test mode releases the key');
  await page.locator('[data-jump=displays]').click();
  const search = page.locator('#design-search');
  await search.fill('zzzzzz');
  assert.ok(await page.locator('#design-status').innerText(), 'Empty search has feedback');
  await search.fill('');
  assert.ok(await page.locator('#designs button:visible').count());
  await page.locator('#mode-compare').click();
  for (const quantity of [3, 12]) {
    await page.locator('#comparison-quantity [data-size="' + quantity + '"]').click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    const cards = page.locator('.comparison-card:visible');
    assert.equal(await cards.count(), quantity);
    const overlaps = await cards.evaluateAll(nodes => nodes.filter(card => {
      const bounds = card.getBoundingClientRect();
      const [title, pair, action] = [...card.children].map(el => el.getBoundingClientRect());
      const pagination = document.querySelector('#comparison-pages').getBoundingClientRect();
      return title.bottom > pair.top + 1 || pair.bottom > action.top + 1 || action.bottom > bounds.bottom + 1 || bounds.bottom > pagination.top + 1;
    }).map(el => el.dataset.compareDesign));
    assert.deepEqual(overlaps, [], 'Comparison cards contain their screens and controls at '+width+'px, '+quantity+' designs');
  }
}

(async () => {
  const server = await serve(), base = process.env.FLAN36_SITE || server.base;
  const browser = await chromium.launch({executablePath:process.env.FLAN36_BROWSER});
  try {
    for (const [width,height] of [[320,568],[844,390],[1024,768],[1440,900]]) {
      const context = await browser.newContext({viewport:{width,height}, hasTouch:width<=844, reducedMotion:'reduce'});
      const page = await context.newPage();
      await page.addInitScript(() => localStorage.setItem('flan.lang','es'));
      try {
        if (width===320 || width===1440) {
          await checkExplorer(page,base,width);
          await checkRecoveryLayout(page,width);
        }
        await checkFirmware(page,base,width);
        console.log('PASS',width,height);
      } finally { await context.close(); }
    }
  } finally { await browser.close();server.close(); }
})().catch(error => { console.error(error);process.exitCode=1; });
