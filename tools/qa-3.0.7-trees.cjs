'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const target=process.env.MER_TEST_HTML||'Prototype-3.0.7.html',version=require('node:path').basename(target).match(/^Prototype-(\d+\.\d+\.\d+(?:\.\d+)?)\.html$/)?.[1];
assert.ok(version,'Expected versioned prototype');
const html=fs.readFileSync(target),report=[];
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});await new Promise(r=>server.listen(0,'127.0.0.1',r));fs.mkdirSync('audit',{recursive:true});fs.mkdirSync('previews',{recursive:true});
 try{for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await type.launch({headless:true});try{
   for(const dpr of [1,2,3]){
    const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
    try{
     const url='http://127.0.0.1:'+server.address().port;
     await page.goto(url+'/?test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted);
     await page.locator('#tWorkshop').click();await page.locator('#workshopHub').waitFor();
     const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
     const bounds=await page.evaluate(()=>window.__merA4bTreeBounds());assert.equal(bounds.length,32);
     for(const row of bounds)for(const part of ['trunk','canopy']){assert.ok(row[part].nonempty&&row[part].margin>=3,'Clipped '+part+': '+JSON.stringify(row));}
     await page.getByRole('button',{name:/^Arbres/}).click();const lab=page.locator('#homeTreeReview'),select=lab.getByRole('combobox',{name:'Arbre'});
     for(let i=0;i<4;i++){await select.selectOption(String(i));await page.waitForFunction(()=>document.querySelector('#homeTreeReview [data-ready="1"],#homeTreeReview [data-error]'));assert.equal(await lab.getByRole('status').getAttribute('data-error'),null);
      if(dpr===2)await page.screenshot({path:'previews/'+version+'-tree-'+i+'-'+name+'.png',fullPage:true});
     }
     await lab.getByRole('slider',{name:'Zoom arbre'}).evaluate(el=>{el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}));});
     assert.equal(await lab.locator('canvas').first().evaluate(c=>c.style.width),'200%');
     const same=await page.evaluate(()=>[0,1,2,3].every(v=>window.__merHomeTreePreviewA4b(v,v%2,false,false,false).toDataURL()===window.__merHomeTreePreviewA4b(v,v%2,false,true,false).toDataURL()));assert.ok(same);
     await lab.getByRole('button',{name:'Fermer',exact:true}).click();assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
     if(dpr===2){
       await page.goto(url+'/?beta=1&test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted&&!window.TITLE_ON);
       await page.evaluate(()=>{const t=window.__test;t.disembark(t.islands.find(i=>i.home));});
       await page.waitForFunction(()=>{const h=window.__test.islands.find(i=>i.home);return h.trees?.length>0;},undefined,{timeout:45000});
       await page.screenshot({path:'previews/'+version+'-home-game-'+name+'.png'});
       assert.equal(await page.evaluate(()=>window.__merPerf48.snapshot().errors),0);
     }
     assert.deepEqual(errors,[]);report.push({browser:name,dpr,bounds,offHome:same,saveUnchanged:true,errors});
    }finally{await page.close();}
   }
  }finally{await browser.close();}
 }}finally{server.close();fs.writeFileSync('audit/qa-'+version+'-trees.json',JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report.map(r=>({browser:r.browser,dpr:r.dpr,combinations:r.bounds.length,minMargin:Math.min(...r.bounds.flatMap(b=>[b.trunk.margin,b.canopy.margin])),offHome:r.offHome})),null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
