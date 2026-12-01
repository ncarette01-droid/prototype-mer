'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const html=fs.readFileSync('Prototype-3.0.2.html');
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
   await select.selectOption(String(home));
   const port=lab.getByRole('combobox',{name:'État du port'});
   const zone=lab.locator('select').nth(1);await zone.selectOption('east');
   async function renderAfter(action){await page.evaluate(()=>delete window.__merBiomeComparison);await action();await page.waitForFunction(()=>window.__merBiomeComparison&&document.querySelector('#islandComparison [data-ready="1"]'));}
   async function measure(){return page.evaluate(()=>{const a=[...document.querySelectorAll('#islandComparison canvas')];const x=a[0].getContext('2d').getImageData(0,0,a[0].width,a[0].height).data,y=a[1].getContext('2d').getImageData(0,0,a[1].width,a[1].height).data;let changed=0,significant=0,maxDelta=0;for(let i=0;i<x.length;i+=4){const d=Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])+Math.abs(x[i+3]-y[i+3]);if(d)changed++;if(d>6)significant++;maxDelta=Math.max(maxDelta,d);}return {...window.__merBiomeComparison,...window.__islandInspectionStats,changed,significant,maxDelta};});}
   const states=[];
   for(const stage of ['0','1','2']){
     await renderAfter(()=>port.selectOption(stage));const m=await measure();assert.equal(m.geometryUnchanged,true);assert.ok(m.significant>100,'No visible port improvement '+stage);states.push({stage,...m});
     await page.screenshot({path:'previews/3.0.2-port-'+stage+'-'+name+'.png',fullPage:true});
     for(const [i,cv] of (await lab.locator('canvas').all()).entries()){const uri=await cv.evaluate(c=>c.toDataURL());fs.writeFileSync('previews/3.0.2-port-'+stage+'-'+(i?'after':'before')+'-'+name+'.png',Buffer.from(uri.split(',')[1],'base64'));}
   }
   // A second independent render of each side must reproduce the first result.
   async function repeatCheck(){
     const first=await page.evaluate(()=>[...document.querySelectorAll('#islandComparison canvas')].map(c=>c.toDataURL()));
     await renderAfter(()=>lab.getByRole('button',{name:'Recentrer',exact:true}).click());
     const second=await page.evaluate(()=>[...document.querySelectorAll('#islandComparison canvas')].map(c=>c.toDataURL()));
     assert.deepEqual(second,first,'Non-home preview is not repeatable');
   }
   const unchanged=[];
   for(const i of other.filter(i=>i>=0)){await renderAfter(()=>select.selectOption(String(i)));const m=await measure();assert.equal(m.geometryUnchanged,true);if(m.changed>16||m.significant!==0){
       const pixels=await page.evaluate(()=>{const [a,b]=document.querySelectorAll('#islandComparison canvas');const x=a.getContext('2d').getImageData(0,0,a.width,a.height).data,y=b.getContext('2d').getImageData(0,0,b.width,b.height).data;const out=[];for(let j=0;j<x.length;j+=4){if(x[j]!==y[j]||x[j+1]!==y[j+1]||x[j+2]!==y[j+2]||x[j+3]!==y[j+3]){out.push({x:(j/4)%a.width,y:Math.floor(j/4/a.width),before:Array.from(x.slice(j,j+4)),after:Array.from(y.slice(j,j+4))});if(out.length>=64)break;}}return out;});
       fs.writeFileSync('audit/qa-3.0.2-port-diff-'+name+'.json',JSON.stringify({browser:name,island:i,measure:m,pixels},null,2));
       for(const [j,cv] of (await lab.locator('canvas').all()).entries()){const uri=await cv.evaluate(c=>c.toDataURL());fs.writeFileSync('previews/3.0.2-other-'+i+'-'+(j?'after':'before')+'-'+name+'.png',Buffer.from(uri.split(',')[1],'base64'));}
     }
     assert.ok(m.changed<=16&&m.significant===0,'Non-home render changed: '+JSON.stringify(m));await repeatCheck();unchanged.push({i,changed:m.changed,maxDelta:m.maxDelta,repeatable:true});}
   await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);assert.deepEqual(errors,[]);
   report.push({browser:name,states,unchanged,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-3.0.2-port.json',JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
