'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const html=fs.readFileSync('Prototype-3.0.4.html'),report=[];
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));fs.mkdirSync('audit',{recursive:true});fs.mkdirSync('previews',{recursive:true});
 try{for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await type.launch({headless:true});try{
   const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.address().port+'/?test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted);
   await page.locator('#tWorkshop').click();await page.locator('#workshopHub').waitFor();
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const home=await page.evaluate(()=>window.__test.islands.findIndex(i=>i.home));
   const other=await page.evaluate(()=>Array.from({length:8},(_,b)=>window.__test.islands.findIndex(i=>i.b===b&&!i.home)));
   await page.getByRole('button',{name:/^Îles/}).click();
   const lab=page.locator('#islandComparison'),select=lab.locator('select').first(),zone=lab.locator('select').nth(1);
   const baseline=lab.getByRole('combobox',{name:'Version de référence'});assert.match(await baseline.locator('option:checked').textContent(),/3\.0\.3/);
   async function renderAfter(action){await page.evaluate(()=>delete window.__merBiomeComparison);await action();await page.waitForFunction(()=>window.__merBiomeComparison&&document.querySelector('#islandComparison [data-ready="1"]'));}
   async function measure(){return page.evaluate(()=>{const [a,b]=document.querySelectorAll('#islandComparison canvas');const x=a.getContext('2d').getImageData(0,0,a.width,a.height).data,y=b.getContext('2d').getImageData(0,0,b.width,b.height).data;let changed=0,significant=0;for(let i=0;i<x.length;i+=4){const d=Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])+Math.abs(x[i+3]-y[i+3]);if(d)changed++;if(d>6)significant++;}return {...window.__merBiomeComparison,...window.__islandInspectionStats,changed,significant};});}
   async function capture(label){await page.screenshot({path:'previews/3.0.4-'+label+'-'+name+'.png',fullPage:true});for(const [j,cv] of (await lab.locator('canvas').all()).entries()){const uri=await cv.evaluate(c=>c.toDataURL());fs.writeFileSync('previews/3.0.4-'+label+'-'+(j?'after':'before')+'-'+name+'.png',Buffer.from(uri.split(',')[1],'base64'));}}
   await renderAfter(()=>select.selectOption(String(home)));const general=await measure();assert.equal(general.geometryUnchanged,true);assert.ok(general.significant>100,'Home flora not visible '+JSON.stringify(general));await capture('flora-general');
   await renderAfter(()=>zone.selectOption('north'));const north=await measure();assert.equal(north.geometryUnchanged,true);await capture('flora-north');
   const unchanged=[];for(const i of other.filter(i=>i>=0)){await renderAfter(()=>select.selectOption(String(i)));const m=await measure();assert.equal(m.geometryUnchanged,true);assert.equal(m.changed,0,'Non-home flora changed: '+JSON.stringify(m));unchanged.push({island:i,changed:m.changed});}
   await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);assert.deepEqual(errors,[]);
   report.push({browser:name,general,north,unchanged,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }}finally{server.close();fs.writeFileSync('audit/qa-3.0.4-flora.json',JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
