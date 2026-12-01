'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http'),{chromium,webkit}=require('playwright');
const fixtures=process.env.MER_SAVE_FIXTURES?JSON.parse(fs.readFileSync(process.env.MER_SAVE_FIXTURES,'utf8')):null;
const versions=['3.0.10','3.0.11',process.env.MER_SAVE_CANDIDATE||'3.0.11-reassembled'],html=Object.fromEntries((fixtures?[versions[2]]:versions).map(v=>[v,fs.readFileSync('Prototype-'+v+'.html')])),key='prototype-lab08:mer-partie-241-beta-lab08',report=[],created={};
(async()=>{
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html[req.url.split('?')[0].slice(1)]||html[versions[2]]);});await new Promise(r=>server.listen(0,'127.0.0.1',r));fs.mkdirSync('audit',{recursive:true});
try{for(const [browser,type] of [['chromium',chromium],['webkit',webkit]]){
const b=await type.launch({headless:true});try{
const page=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
const open=async v=>{await page.goto('http://127.0.0.1:'+server.address().port+'/'+v+'?beta=1&test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted&&!window.TITLE_ON);};
await open(fixtures?versions[2]:versions[0]);const fixture=fixtures?fixtures[browser]:await page.evaluate(key=>{const t=window.__test;t.partie.gold=24681;t.addRes('r:bois',2);t.saveGame();return localStorage.getItem(key);},key);created[browser]=fixture;
assert.equal(JSON.parse(fixture).gold,24681);const qty=JSON.parse(fixture).inv.filter(x=>x.id==='r:bois').reduce((n,x)=>n+x.n,0);
for(const v of fixtures?[versions[2]]:versions.slice(1)){await page.evaluate(({key,fixture})=>{localStorage.setItem(key,fixture);localStorage.setItem(key+'-secours',fixture);},{key,fixture});await open(v);
assert.equal(await page.evaluate(()=>window.__test.gold),24681);assert.equal(await page.evaluate(()=>window.__test.inventory.filter(x=>x.id==='r:bois').reduce((n,x)=>n+x.n,0)),qty);
await page.evaluate(key=>{localStorage.setItem(key,'{"v":');},key);await page.reload();await page.waitForFunction(()=>window.__test&&window.__merStarted);assert.equal(await page.evaluate(()=>window.__test.gold),24681);assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).gold,key),24681);}
assert.deepEqual(errors,[]);report.push({browser,versions,quantity:qty,migration:true,corruptPrimaryRecovery:true});
}finally{await b.close();}
}}finally{server.close();fs.writeFileSync('audit/qa-checkpoint-saves.json',JSON.stringify(report,null,2));}
assert.equal(report.length,2);if(!fixtures)fs.writeFileSync('audit/checkpoint-synthetic-saves.json',JSON.stringify(created,null,2));console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
