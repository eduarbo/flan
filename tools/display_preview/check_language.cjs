// SPDX-License-Identifier: GPL-3.0-or-later
// The configurator follows the site's language (live/i18n.js): with no 'flan.lang' it is English, with 'es' Spanish,
// and the EN·ES pair switches it and remembers it. In each language, walk the four steps, the key editor of every
// kind, the comparison, the saves dialog and the layer menu, and read every visible text and every aria-label, title,
// placeholder and alt: none may be in the other language.
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict');
const h=require('./firmware_page.cjs');
// Words only Spanish uses (and its accents), and words only English uses. Names that are the same in both
// (Luna, MAGI, Pong, Snake, Layout, firmware, Boot, macOS…) are in neither list; the brand («flan keyboard»),
// the F-Keys layer and each language button's own name («Español») are proper names too.
const SPANISH=/[áéíóúñ¿¡]|\b(de|del|la|las|el|los|una|un|para|con|sin|por|que|tu|tus|pantalla|pantallas|tecla|teclas|capa|capas|guardar|guardado|guardada|izquierda|derecha|ajustes|instalar|configurar|configuración|mantener|tocar|elige|borrar|probar|editar|vista|previa|claro|oscuro|diseño|diseños|mitad|controlador|teclado|ninguna|ninguno|buscar|cerrar|listo|volver|usar|copia|cambiar|abrir|aquí|esta|este|más|menos)\b/iu;
const ENGLISH=/\b(the|and|your|with|without|key|keys|display|displays|layer|layers|save|saved|settings|install|left|right|choose|preview|light|dark|half|controller|keyboard|none|search|close|done|back|use|copy|change|open|here|this|more|less|hold|tap)\b/iu;
async function texts(page){
  return page.evaluate(()=>{
    const seen=[],visible=e=>{const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&e.getClientRects().length>0;};
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    for(let n;(n=walker.nextNode());){const t=n.textContent.trim();if(t&&n.parentElement&&visible(n.parentElement)&&!n.parentElement.closest('script,style,.nav-home'))seen.push(['text',t,n.parentElement.id||n.parentElement.className]);}
    for(const e of document.querySelectorAll('[aria-label],[title],[placeholder],[alt]'))if((visible(e)||e.closest('[role=group],dialog[open]'))&&!e.matches('[data-lang]'))
      for(const a of ['aria-label','title','placeholder','alt'])if(e.getAttribute(a))seen.push([a,e.getAttribute(a),e.id||e.className]);
    return seen.map(([kind,text,owner])=>[kind,text.replace(/\bFlan Keyboard\b|\bF-Keys\b/g,''),owner]);
  });
}
async function walk(page,label){
  const found=[];const take=async where=>{for(const [kind,text,owner] of await texts(page))found.push({where,kind,text,owner});};
  for(const step of ['keys','displays','settings','install']){await page.locator(`[data-jump=${step}]`).click();await page.waitForTimeout(150);await take(step);}
  await h.choose(page,0,0);
  for(const kind of await page.locator('#edit-kind [data-kind]').evaluateAll(b=>b.map(e=>e.dataset.kind))){
    await page.locator(`#edit-kind [data-kind=${kind}]`).click();await page.waitForTimeout(80);await take('editor:'+kind);
  }
  await page.keyboard.press('Escape');
  await page.locator('#mode-compare').click();await page.waitForTimeout(300);await take('compare');
  await page.locator('#mode-adjust').click();await page.waitForTimeout(150);
  await page.locator('#open-saves').click();await page.waitForTimeout(150);await take('saves');await page.keyboard.press('Escape');
  return found;
}
(async()=>{const b=await chromium.launch();try{
  const page=await b.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  // Markup integrity: an element with data-en has no element children, or its English would erase them.
  await h.open(page);
  assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('[data-en]')].filter(e=>e.children.length).map(e=>e.outerHTML.slice(0,80))),[]);
  assert.equal(await page.evaluate(()=>document.documentElement.lang),'en');
  assert.equal(await page.locator('#language [data-lang=en]').getAttribute('aria-pressed'),'true');
  const allEnglish=await walk(page,'en'),english=allEnglish.filter(f=>SPANISH.test(f.text));
  // The pair switches and remembers: ES reloads in Spanish, and a new load stays Spanish.
  await Promise.all([page.waitForNavigation(),page.locator('#language [data-lang=es]').click()]);
  await page.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.equal(await page.evaluate(()=>[document.documentElement.lang,localStorage.getItem('flan.lang')].join()),'es,es');
  await page.reload();await page.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.equal(await page.evaluate(()=>document.documentElement.lang),'es');
  const allSpanish=await walk(page,'es'),spanish=allSpanish.filter(f=>ENGLISH.test(f.text));
  await Promise.all([page.waitForNavigation(),page.locator('#language [data-lang=en]').click()]);
  await page.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.equal(await page.evaluate(()=>document.documentElement.lang),'en');
  const report=(name,list)=>[...new Map(list.map(f=>[f.kind+'|'+f.text,f])).values()].map(f=>`${name} ${f.where} ${f.kind} «${f.text.slice(0,90)}» (${String(f.owner).slice(0,30)})`);
  if(process.env.LANGUAGE_DUMP)require('node:fs').writeFileSync(process.env.LANGUAGE_DUMP,JSON.stringify({english:allEnglish,spanish:allSpanish},null,1));
  const leaks=[...report('Spanish in English:',english),...report('English in Spanish:',spanish)];
  if(leaks.length){console.error(leaks.join('\n'));throw Error(leaks.length+' texts in the other language');}
  assert.deepEqual(errors,[]);
  console.log('PASS: the configurator follows flan.lang; EN·ES switches and remembers; no text in the other language across steps, editor, comparison and saves');
}finally{await b.close();}})().catch(e=>{console.error(e.message||e);process.exitCode=1;});
