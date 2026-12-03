/* Study motion in the unified catalog: no separate theme or navigation surface. */
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch(),errors=[],checks=[];try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(e.message));
 for(const [group,ids]of [['nutrias',[17]],['panoramas',[0,1,2,3,36,38]]])for(const id of ids){
  const review=id+19;await page.goto('http://127.0.0.1:8770/proposals/#'+group+'/'+id);
  await page.waitForFunction(id=>window.flanPorted?.inspect().frames?.designs?.[id],review);
  const frames=new Set();for(let sample=0;sample<5;sample++){frames.add(await page.locator(`[data-compare-design="${review}"] canvas`).evaluateAll(cs=>cs.map(c=>c.toDataURL()).join(':')));await page.waitForTimeout(400);}
  assert.ok(frames.size>1,'Animation '+id);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.locator('#comparison-play').click();await page.waitForTimeout(150);
  const before=await page.evaluate(id=>({pixels:flanPorted.inspect().frames.designs[id].left.frame,palette:document.documentElement.getAttribute('style')}),review);
  await page.locator(`[data-theme-for="${review}"]`).click();await page.waitForFunction(([id,frame])=>flanPorted.inspect().frames.designs[id].left.frame!==frame,[review,before.pixels]);
  assert.equal(await page.evaluate(()=>document.documentElement.getAttribute('style')),before.palette);
  checks.push({id,animated:true,independentTheme:true});
 }
 assert.deepEqual(errors,[]);fs.writeFileSync('build/art-review-20261130/studies-browser-check.json',JSON.stringify({checks,errors},null,2));console.log('PASS: seven retained studies animate in the central catalog; themes leave the page palette unchanged');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
