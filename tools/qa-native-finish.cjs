'use strict';
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const html=fs.readFileSync('Prototype-3.1.8.html'),report=[];
(async()=>{const server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html; charset=utf-8');r.end(html);});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){const b=await type.launch({headless:true});try{
 const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:3,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port+'/?test=1');await p.waitForFunction(()=>window.__merStarted);const crowns=await p.evaluate(()=>window.__merFoldedTreeBounds());assert.equal(crowns.length,32);for(const row of crowns)assert.ok(row.b&&!row.b.clipped,JSON.stringify(row));await p.locator('#tWorkshop').tap();await p.locator('[data-panel="artDirection"]').tap();const lab=p.locator('#artDirection'),before=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));const cs=lab.locator('canvas');
 for(const id of ['palm','banana','rock','house']){
  await lab.getByRole('combobox',{name:'Référence artistique'}).selectOption(id);
  await p.waitForFunction(id=>document.querySelector('#artDirection [data-ready="1"]')?.dataset.reference===id,id);
  const orig=await cs.first().evaluate(c=>c.toDataURL());await lab.getByRole('button',{name:'Comparer la finition',exact:true}).tap();await p.waitForFunction(()=>Number(document.querySelector('#artDirection [data-finish-pixels]')?.dataset.finishPixels)>0);
  assert.equal(await cs.count(),2);assert.equal(await cs.first().evaluate(c=>c.toDataURL()),orig);assert.notEqual(await cs.nth(1).evaluate(c=>c.toDataURL()),orig);
  fs.writeFileSync('previews/native-finish-'+id+'-before-'+name+'.png',Buffer.from((await cs.first().evaluate(c=>c.toDataURL())).split(',')[1],'base64'));fs.writeFileSync('previews/native-finish-'+id+'-after-'+name+'.png',Buffer.from((await cs.nth(1).evaluate(c=>c.toDataURL())).split(',')[1],'base64'));
  await lab.getByRole('slider',{name:'Intensité de finition de la matière'}).evaluate(e=>{e.value='0';e.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await cs.nth(1).evaluate(c=>c.toDataURL()),orig);
  await lab.getByRole('slider',{name:'Intensité de finition de la matière'}).evaluate(e=>{e.value='.65';e.dispatchEvent(new Event('input',{bubbles:true}));});
  await lab.getByRole('button',{name:'Masquer la finition',exact:true}).tap();assert.equal(await cs.count(),1);
 }
 assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);assert.deepEqual(errors,[]);await lab.getByRole('button',{name:'Fermer',exact:true}).tap();report.push({browser:name,assets:4,referenceUnchanged:true,zeroIdentity:true,saveUnchanged:true});
 }finally{await b.close();}}}finally{server.close();fs.writeFileSync('audit/qa-native-finish.json',JSON.stringify(report,null,2));}assert.equal(report.length,2);})().catch(e=>{console.error(e);process.exitCode=1;});
