'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const html=fs.readFileSync('Prototype-3.0.1.html');
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const report=[];
 fs.mkdirSync('audit',{recursive:true});fs.mkdirSync('previews',{recursive:true});
 try{
 for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await type.launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.address().port+'/?test=1');
   await page.waitForFunction(()=>window.__test&&window.__merStarted);
   await page.locator('#tWorkshop').click();await page.locator('#workshopHub').waitFor();
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const home=await page.evaluate(()=>window.__test.islands.findIndex(i=>i.home));
   const other=await page.evaluate(()=>Array.from({length:8},(_,b)=>window.__test.islands.findIndex(i=>i.b===b&&!i.home)));
   await page.getByRole('button',{name:/^Îles/}).click();
   const lab=page.locator('#islandComparison'),select=lab.locator('select').first();
   async function read(i){
    await select.selectOption(String(i));
    await page.waitForFunction(i=>window.__islandInspectionStats?.island===i&&document.querySelector('#islandComparison [data-ready="1"]'),i);
    return page.evaluate(()=>{const a=[...document.querySelectorAll('#islandComparison canvas')];const x=a[0].getContext('2d').getImageData(0,0,a[0].width,a[0].height).data,y=a[1].getContext('2d').getImageData(0,0,a[1].width,a[1].height).data;let changed=0;for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])+Math.abs(x[i+3]-y[i+3])>0)changed++;return {...window.__merBiomeComparison,...window.__islandInspectionStats,changedPixels:changed};});
   }
   const result=await read(home);assert.equal(result.geometryUnchanged,true);assert.ok(result.changedPixels>1000);
   assert.equal(await lab.locator('h3').first().textContent(),'Avant · 3.0.0');
   await page.screenshot({path:'previews/3.0.1-home-'+name+'.png',fullPage:true});
   for(const [i,cv] of (await lab.locator('canvas').all()).entries()){const uri=await cv.evaluate(c=>c.toDataURL());fs.writeFileSync('previews/3.0.1-home-'+(i?'after':'before')+'-'+name+'.png',Buffer.from(uri.split(',')[1],'base64'));}
   const unchanged=[];
   for(const i of other.filter(i=>i>=0)){const r=await read(i);assert.equal(r.changedPixels,0,'Non-home island changed '+i);assert.equal(r.geometryUnchanged,true);unchanged.push(i);}
   await read(home);await lab.getByRole('slider',{name:'Zoom synchronisé'}).evaluate(el=>{el.value='3';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await page.waitForFunction(()=>window.__islandInspectionStats?.zoom===3&&document.querySelector('#islandComparison [data-ready="1"]'));
   await page.screenshot({path:'previews/3.0.1-home-zoom-'+name+'.png',fullPage:true});
   await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   assert.deepEqual(errors,[]);
   report.push({browser:name,home:result,unchangedIslands:unchanged,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-3.0.1-home.json',JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
