/* Exact native/Wasm comparison of complete motion cycles; no hardware effects. */
const { chromium } = require(process.env.FLAN36_PLAYWRIGHT_MODULE || 'playwright');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../..');
const out = path.join(root, 'build/art-review-20261130');
const binary = path.join(out, 'studies-parity');
const files = ['design/proposals/panoramas-20261130/scenes.c',
  'design/proposals/panoramas-20261130/companions.c',
  'design/proposals/otter-perspectives-20261201/scenes.c',
  'design/proposals/fauna-20261130/mockups.c',
  'design/proposals/otter-native-20261130/mockup.c',
  ...['render','drawing','header','scenes','assets','duo','life','city','aquarium','solid','panoramas','otter_native','game_sync','game_runtime']
    .map(n => `firmware/display/${n}.c`)];
const compile = spawnSync('clang', ['-std=c11','-O2','-DFLAN_STUDIES_LIBRARY=1',
  '-Ifirmware/display', ...files, '-o', binary], { cwd: root, encoding: 'utf8' });
assert.equal(compile.status, 0, compile.stderr);
(async () => {
  const browser = await chromium.launch();
  let frames = 0;
  try {
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:8770/configure/');
    await page.waitForFunction(() => document.body.dataset.ready === 'true');
    const results = [];
    for (const id of require('./catalog.json').filter(e=>e.shortlisted).map(e=>e.id)) {
      for (let side=0; side<2; side++) for (let dark=0; dark<2; dark++) {
        const native = spawnSync(binary, [id,side,dark,65000,id>=39?'play':'stream'].map(String),
          { cwd: root, maxBuffer: 2*1024*1024 });
        assert.equal(native.status, 0, native.stderr.toString());
        const expected = createHash('sha256').update(native.stdout).digest('hex');
        const actual = await page.evaluate(async ({id,side,dark}) => {
          const { default: make } = await import('./studies/studies.js');
          const m = await make();
          const output = new Uint8Array(521*1360);
          const memory = m.HEAPU8.length;
          for (let t=0; t<=65000; t+=125) {
            const phase=t%8000;
            const bongo=id>=33&&id<=35;
            const hits=bongo?Math.floor(t/8000)*9+(phase<5400?Math.floor(phase/600)+1:9):0;
            if(id>=39){const a=t%10000,keys=a<125?(t?512:256):id===39?[1,8,4,2][Math.floor(a/900)%4]:Math.floor(a/1400)%2?16|64|4|2:32|128|1|8;m._proposal_game_input(keys);}
            m._proposal_key_age(phase<5400?phase%600:phase-4800);
            m._proposal_render(id,side,dark,t,hits);
            output.set(m.HEAPU8.subarray(m._proposal_pixels(),m._proposal_pixels()+1360),t/125*1360);
          }
          const digest=await crypto.subtle.digest('SHA-256',output);
          return { hash:[...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join(''),
            bounded:memory===m.HEAPU8.length, memory };
        }, {id,side,dark});
        assert.equal(actual.hash, expected, `Native/Wasm difference: ${id}/${side}/${dark}`);
        assert.ok(actual.bounded);
        frames += 521;
        results.push({id,side,dark,sha256:expected,memory:actual.memory});
      }
      console.log(`Study ${id}: both panels and themes match for 65 seconds`);
    }
    fs.writeFileSync(path.join(out,'studies-parity.json'),JSON.stringify({frames,results},null,2)+'\n');
    console.log(`PASS: ${frames} exact native/Wasm frames, bounded memory`);
  } finally {
    await browser.close(); fs.rmSync(binary,{force:true});
  }
})().catch(e => { console.error(e); process.exitCode=1; });
