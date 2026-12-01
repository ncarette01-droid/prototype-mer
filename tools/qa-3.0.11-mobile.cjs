'use strict';
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const versions=['3.0.10','3.0.11'],pages=Object.fromEntries(versions.map(v=>[v,fs.readFileSync('Prototype-'+v+'.html')])),report=[];
(async()=>{
const server=http.createServer((req,res)=>{const v=req.url.split('?')[0].slice(1);res.setHeader('Content-Type','text/html; charset=utf-8');res.end(pages[v]||pages['3.0.11']);});await new Promise(r=>server.listen(0,'127.0.0.1',r));fs.mkdirSync('audit',{recursive:true});
try{for(const [browserName,type] of [['chromium',chromium],['webkit',webkit]]){
const browser=await type.launch({headless:true});
try{for(const version of versions){
const page=await browser.newPage({viewport:{width:393,height:852},deviceScaleFactor:3,isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
try{await page.goto('http://127.0.0.1:'+server.address().port+'/'+version+'?beta=1&test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted&&!window.TITLE_ON);
const sample=async()=>{await page.waitForFunction(()=>window.__merLastGameplayPerf?.samples>=40,undefined,{timeout:60000});return page.evaluate(()=>({perf:window.__merLastGameplayPerf,canvas:{width:document.getElementById('c').width,height:document.getElementById('c').height},sprites:window.__merWorldSpriteStats?.()||null,adaptive:window.__merAdaptiveStats?.()||null,trees:window.__merTreeSpriteStats?.()||null}));};
const sea=await sample();await page.evaluate(()=>{const t=window.__test;t.disembark(t.islands.find(i=>i.home));window.__merPerf48.reset('qa-transition');window.__merLastGameplayPerf=null;});
const home=await sample();
for(const data of [sea,home]){assert.ok(data.perf.samples>=40);assert.equal(data.perf.errors,0);assert.ok(data.canvas.width*data.canvas.height<=5000000);if(version==='3.0.11'){assert.ok(data.sprites);assert.ok(data.adaptive);assert.ok(data.trees);assert.ok(data.trees.entries<=256&&data.trees.estimatedBytes<=24*1024*1024);assert.ok(data.sprites.entries<=256&&data.sprites.estimatedBytes<=32*1024*1024);}}
if(version==='3.0.11'){
await page.goto('http://127.0.0.1:'+server.address().port+'/'+version+'?test=1');await page.waitForFunction(()=>window.__merStarted);
await page.locator('#tWorkshop').evaluate(b=>b.click());await page.waitForSelector('#workshopHub');
const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
await page.getByRole('button',{name:/^Performances/}).click();const lab=page.locator('#performanceLab');await lab.locator('[data-ready="1"]').waitFor();await lab.getByRole('button',{name:'Partager le diagnostic'}).click();const exported=JSON.parse(await lab.getByRole('textbox',{name:'Diagnostic à copier'}).inputValue());
assert.equal(exported.version,version);assert.ok(exported.spritesArbres&&exported.spritesMonde&&exported.adaptation);
assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
}
assert.deepEqual(errors,[]);report.push({browser:browserName,version,sea,home});
}finally{await page.close();}
}}finally{await browser.close();}
}}finally{server.close();fs.writeFileSync('audit/qa-3.0.11-mobile.json',JSON.stringify(report,null,2));}
assert.equal(report.length,4);console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
