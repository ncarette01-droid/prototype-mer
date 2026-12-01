'use strict';
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const html=fs.readFileSync('Prototype-3.1.8.html'),report=[];
(async()=>{const server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html; charset=utf-8');r.end(html);});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){const b=await type.launch({headless:true});try{
 const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:3,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port+'/?test=1');await p.waitForFunction(()=>window.__merStarted);const crowns=await p.evaluate(()=>window.__merFoldedTreeBounds());assert.equal(crowns.length,32);for(const row of crowns)assert.ok(row.b&&!row.b.clipped,JSON.stringify(row));const houses=await p.evaluate(()=>['house0','house1','bench1','bench2','bench3','yard','shop'].map(id=>{
 const draw=t=>id==='shop'?window.__merVillageShopSprite(false,t):window.__merVillageBuildingSprite(id,false,t),base=draw(0),after=draw(1),repeat=draw(1),a=base.getContext('2d').getImageData(0,0,base.width,base.height).data,b=after.getContext('2d').getImageData(0,0,after.width,after.height).data;
 let changed=0,clipped=false;for(let y=0;y<after.height;y++)for(let x=0;x<after.width;x++){const i=(y*after.width+x)*4;if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])changed++;if(b[i+3]>5&&(x<2||y<2||x>=after.width-2||y>=after.height-2))clipped=true;}
 return {id,changed,clipped,sameFrame:base.width===after.width&&base.height===after.height,deterministic:after.toDataURL()===repeat.toDataURL(),zeroIdentity:base.toDataURL()===draw(0).toDataURL(),before:base.toDataURL(),after:after.toDataURL()};
}));for(const row of houses){assert.ok(row.changed>0&&row.sameFrame&&row.deterministic&&row.zeroIdentity&&!row.clipped,JSON.stringify({...row,before:undefined,after:undefined}));for(const phase of ['before','after'])fs.writeFileSync('previews/native-finish-'+row.id+'-'+phase+'-'+name+'.png',Buffer.from(row[phase].split(',')[1],'base64'));}await p.locator('#tWorkshop').tap();await p.locator('[data-panel="artDirection"]').tap();const lab=p.locator('#artDirection'),before=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));const cs=lab.locator('canvas');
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
 assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);assert.deepEqual(errors,[]);await lab.getByRole('button',{name:'Fermer',exact:true}).tap();
 await p.getByRole('button',{name:/^Village/}).tap();const village=p.locator('#villageReview'),choice=village.getByRole('combobox',{name:'Bâtiment'});
 await choice.selectOption('ensemble');await p.waitForFunction(()=>document.querySelector('#villageReview [data-ready="1"]'));
 const snapshots=()=>village.locator('canvas').evaluateAll(a=>a.map(c=>c.toDataURL()));const [origScene,newScene]=await snapshots();assert.notEqual(origScene,newScene);
 for(const [phase,uri] of [['before',origScene],['after',newScene]])fs.writeFileSync('previews/native-finish-village-composition-'+phase+'-'+name+'.png',Buffer.from(uri.split(',')[1],'base64'));
 await choice.selectOption('house0');await choice.selectOption('ensemble');assert.deepEqual(await snapshots(),[origScene,newScene]);
 const ground=village.getByRole('checkbox',{name:'Finitions au sol'});await ground.uncheck();const withoutGround=await snapshots();assert.equal(withoutGround[0],origScene);assert.notEqual(withoutGround[1],newScene);await ground.check();assert.deepEqual(await snapshots(),[origScene,newScene]);
 const status=village.getByRole('status');assert.ok(Number(await status.getAttribute('data-cache-hits'))>0);assert.ok(Number(await status.getAttribute('data-cache-entries'))<=24);
 const light=village.getByRole('combobox',{name:'Éclairage de la composition'});await light.selectOption('evening');const evening=await snapshots();assert.notEqual(evening[0],origScene);assert.notEqual(evening[1],newScene);await light.selectOption('daylight');assert.deepEqual(await snapshots(),[origScene,newScene]);
 await village.getByRole('slider',{name:'Zoom bâtiment'}).evaluate(e=>{e.value='2';e.dispatchEvent(new Event('input',{bubbles:true}));});assert.notEqual((await snapshots())[0],origScene);
 await village.getByRole('button',{name:'Fermer',exact:true}).tap();assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);assert.deepEqual(errors,[]);
 report.push({browser:name,assets:4,buildings:7,composition:true,referenceUnchanged:true,zeroIdentity:true,saveUnchanged:true});
 }finally{await b.close();}}}finally{server.close();fs.writeFileSync('audit/qa-native-finish.json',JSON.stringify(report,null,2));}assert.equal(report.length,2);})().catch(e=>{console.error(e);process.exitCode=1;});
