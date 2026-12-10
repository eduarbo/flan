// SPDX-License-Identifier: GPL-3.0-or-later
// Run against built docs, a published explorer, or an extracted offline HTML file.
const assert = require('node:assert/strict');
const {chromium} = require(process.env.FLAN36_PLAYWRIGHT_MODULE || 'playwright');
const serve = require('./serve-docs.cjs');

async function check(browser, url) {
  const context = await browser.newContext({reducedMotion:'reduce'});
  const page = await context.newPage();
  const slot = 'flan36.configuration.v1';
  const config = () => page.evaluate(() => flan36.snapshot().configuration);
  const themeButton = id => page.locator('#themes-grid [data-theme="' + id + '"]');
  async function open(query = '') {
    await page.goto(url + '?diagnostics' + query);
    await page.waitForFunction(() => window.flan36?.settled, null, {timeout:120000});
    await page.evaluate(() => flan36.settled());
  }
  try {
    await open();
    const fresh = await config();
    for (const side of ['left','right']) {
      assert.equal(fresh.cases[side].style, 'rim');
      assert.equal(fresh.cases[side].cover, true);
      assert.equal(fresh.frames[side].style, 'talavera');
    }
    assert.equal(await page.locator('[data-case=rim]').getAttribute('aria-pressed'), 'true');
    assert.equal(await themeButton('eva-01').getAttribute('aria-pressed'), 'true');
    await page.click('#nav-files');
    assert.deepEqual(await config(), fresh);
    assert.equal(await page.evaluate(k => localStorage.getItem(k), slot), null);
    await open('#build-close-display');
    assert.deepEqual(await config(), fresh);
    await page.locator('.assembly-step:visible [data-build-view=rim-display-assembly]').waitFor();

    const custom = structuredClone(fresh);
    Object.assign(custom.cases.left, {style:'level', cover:true, match_frame:false, base_color:'#26472d', plate_color:'#8ca888'});
    Object.assign(custom.cases.right, {style:'solid', cover:false, match_frame:false, base_color:'#2d3559', plate_color:'#bfaec9'});
    Object.assign(custom.frames.left, {style:'gameboy', color:'#5e7c4b'});
    Object.assign(custom.frames.right, {style:'phone', color:'#c189ae'});
    custom.batteries.right = '301230';
    custom.keycaps.left.K01.color = '#574921';
    custom.keycaps.right.K01.color = '#513366';
    await page.locator('#load-config').setInputFiles({name:'mixed.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(custom))});
    await page.waitForFunction(() => document.getElementById('save-state').dataset.state === 'saved');
    const raw = await page.evaluate(k => localStorage.getItem(k), slot);
    const saved = JSON.parse(raw);
    for (const key of ['cases','frames','keycaps','batteries']) assert.deepEqual(saved[key], custom[key]);
    await open();
    assert.deepEqual(await config(), saved);
    await page.click('#nav-files');
    assert.deepEqual(await config(), saved);
    await open('&guideLook=1&case=rim#build-close-display');
    assert.deepEqual(await config(), saved);
    assert.equal(await page.evaluate(k => localStorage.getItem(k), slot), raw);
    await open('&case=level');
    for (const half of Object.values((await config()).cases)) {
      assert.equal(half.style, 'level');
      assert.equal(half.cover, true);
    }
    assert.equal(await themeButton('eva-01').getAttribute('aria-pressed'), 'true');
    await open('&theme=snes&frame=talavera&case=rim');
    assert.equal(await themeButton('snes').getAttribute('aria-pressed'), 'true');
    await page.click('#editor-tabs [data-panel=themes]');
    await themeButton('eva-01').click();
    assert.deepEqual(await config(), fresh, 'The starter matches selecting EVA-01 for both halves');
    await themeButton('snes').click();
    await page.click('#nav-files');
    await page.locator('#recovery summary').click();
    await page.click('#default-config');
    assert.deepEqual(await config(), fresh, 'Reset restores EVA-01 with both frames');
    console.log('PASS', url, 'EVA-01 startup and reset, saved halves, explicit looks and Color rim guide');
  } finally { await context.close(); }
}

(async () => {
  const server = await serve();
  const browser = await chromium.launch({executablePath:process.env.FLAN36_BROWSER, args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
  try {
    const targets = process.argv.slice(2);
    for (const url of targets.length ? targets : [server.base + 'explore/']) await check(browser, url);
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
