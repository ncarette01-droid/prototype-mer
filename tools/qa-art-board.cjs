'use strict';
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const html=fs.readFileSync('Prototype-3.1.8.html'),report=[];
(async()=>{const server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html; charset=utf-8');r.end(html);});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){const b=await type.launch({headless:true});try{
 const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:3,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port+'/?test=1');await p.waitForFunction(()=>window.__merStarted);await p.locator('#tWorkshop').tap();const before=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
 for(const id of ['biomeDesigner','creatureDesigner','decorDesigner','weaponForge','outfitDesigner']){
 await p.locator('[data-panel="'+id+'"]').tap();const lab=p.locator('#'+id);
 if(id==='creatureDesigner')await lab.getByRole('combobox',{name:'Modèle natif'}).selectOption('mine:crab');
 await p.waitForFunction(id=>document.querySelector('#'+id+' [data-ready="1"]'),id,{timeout:30000});
 await lab.getByRole('button',{name:'Exporter le concept'}).tap();await lab.getByRole('button',{name:'Fermer',exact:true}).tap();await lab.waitFor({state:'detached'});
 }
 await p.locator('[data-panel="artBoard"]').tap();const lab=p.locator('#artBoard'),status=lab.getByRole('status');assert.equal(await status.getAttribute('data-count'),'5');assert.equal(await lab.locator('img').count(),5);
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('#artBoard img')).every(i=>i.complete&&i.naturalWidth===256));
 await lab.getByRole('checkbox',{name:'Silhouettes lisibles'}).check();await lab.getByRole('textbox',{name:'Avis global'}).fill('À examiner');
 await lab.getByRole('combobox',{name:'Biome à comparer'}).selectOption('7');assert.equal(await status.getAttribute('data-count'),'0');
 await lab.getByRole('combobox',{name:'Biome à comparer'}).selectOption('0');assert.equal(await status.getAttribute('data-count'),'5');
 await lab.getByRole('button',{name:'Exporter le dossier du biome'}).tap();const d=JSON.parse(await lab.getByRole('textbox',{name:'Dossier artistique à copier'}).inputValue());assert.equal(d.concepts.length,5);assert.equal(d.review.note,'À examiner');assert.equal(d.review.criteria.silhouette,true);assert.equal(d.approval,'candidate');
 await lab.screenshot({path:'previews/art-board-'+name+'.png'});await lab.getByRole('button',{name:'Retirer',exact:true}).first().tap();assert.equal(await status.getAttribute('data-count'),'4');assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);assert.deepEqual(errors,[]);await lab.getByRole('button',{name:'Fermer',exact:true}).tap();report.push({browser:name,concepts:5,biomeIsolation:true,reviewExport:true,saveUnchanged:true});
 }finally{await b.close();}}}finally{server.close();fs.writeFileSync('audit/qa-art-board.json',JSON.stringify(report,null,2));}assert.equal(report.length,2);})().catch(e=>{console.error(e);process.exitCode=1;});
