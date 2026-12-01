'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
(async()=>{
 const html=fs.readFileSync('Prototype-2.9.48.html');
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const results=[];fs.mkdirSync('previews',{recursive:true});
 try{
 for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await type.launch({headless:true});
  try{
   const page=await browser.newPage({viewport:name==='webkit'?{width:390,height:844}:{width:1100,height:950},deviceScaleFactor:name==='webkit'?2:1,hasTouch:name==='webkit',isMobile:name==='webkit'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const url='http://127.0.0.1:'+server.address().port;
   await page.goto(url+'/?test=1');
   await page.waitForFunction(()=>window.__merStarted&&typeof window.__merAtlasProbe==='function'&&typeof window.openWorkshopHub==='function',undefined,{timeout:45000});
   await page.locator('#tWorkshop').evaluate(b=>b.click());await page.waitForSelector('#workshopHub');
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const cache=await page.evaluate(()=>{const c=window.__merBoundedCache(12,2);c.put('a',1,4);c.put('b',2,4);c.get('a');c.put('c',3,4);return {a:c.get('a'),b:c.get('b')??null,c:c.get('c'),stats:c.stats()};});
   assert.equal(cache.a,1);assert.equal(cache.b,null);assert.equal(cache.c,3);assert.equal(cache.stats.evictions,1);
   const atlas=await page.evaluate(()=>window.__merAtlasProbe());
   assert.equal(atlas.sameCanvas,true);assert.equal(atlas.distinct,true);assert.ok(atlas.stats.hits>=1);assert.ok(atlas.stats.estimatedBytes<=16*1024*1024);
   await page.getByRole('button',{name:/^Performances/}).click();
   const lab=page.locator('#performanceLab'),ready=lab.locator('[data-ready="1"]');await ready.waitFor();
   const report=JSON.parse(await ready.textContent());assert.equal(report.version,process.env.MER_EXPECTED_VERSION||'2.9.48');assert.ok(report.resolution.largeur>0);assert.ok(report.iles.total>0);assert.ok(report.atlas.hits>=1);
   await page.screenshot({path:'previews/2.9.48-performance-'+name+'.png',fullPage:true});
   await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await page.goto(url+'/?beta=1&test=1');
   await page.waitForFunction(()=>window.__merStarted&&!window.TITLE_ON,undefined,{timeout:45000});
   try{
    await page.waitForFunction(()=>window.__merLastGameplayPerf?.samples>=10,undefined,{timeout:45000});
   }catch(e){
    const debug=await page.evaluate(()=>({started:window.__merStarted,title:window.TITLE_ON,hidden:document.hidden,profiler:window.__merPerf48?.snapshot(),lastGameplay:window.__merLastGameplayPerf,workshop:window.__merWorkshopIsOpen?.()}));
    console.error('Gameplay profiler timeout',name,JSON.stringify(debug),errors);
    await page.screenshot({path:'previews/2.9.48-performance-timeout-'+name+'.png',fullPage:true}).catch(()=>{});
    throw e;
   }
   const perf=await page.evaluate(()=>window.__merLastGameplayPerf);
   assert.ok(perf.samples>=10,'Insufficient measured gameplay frames');
   // The old profiler skipped foreground intervals >=250ms. Exercise the corrected
   // collector without altering the recorded live gameplay report.
   if(['3.0.3','3.0.4','3.0.5','3.0.5.1','3.0.6'].includes(process.env.MER_EXPECTED_VERSION||'')){
     const slow=await page.evaluate(()=>{
       const p=window.__merPerf48;
       try{p.reset('test');p.record(1000,15,'jeu',false);p.record(1400,20,'jeu',false);p.record(1800,25,'jeu',false);return p.snapshot();}
       finally{p.reset('test-finished');}
     });
     assert.equal(slow.samples,2);assert.equal(slow.fps,2.5);assert.equal(slow.framesOver33ms,2);
   }
   assert.ok(perf.fps>0&&perf.cpuFrameMeanMs>=0&&perf.cpuFrameP95Ms>=perf.cpuFrameMeanMs*.5);
   assert.equal(perf.errors,0);assert.deepEqual(errors,[]);
   results.push({browser:name,cache,atlas,report,gameplay:perf,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-2.9.48.json',JSON.stringify(results,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
