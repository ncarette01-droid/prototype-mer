'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http'),crypto=require('node:crypto'),{chromium,webkit}=require('playwright');
const reference=process.env.MER_VISUAL_REFERENCE?JSON.parse(fs.readFileSync(process.env.MER_VISUAL_REFERENCE,'utf8')):null;
const files=[reference?process.env.MER_TEST_HTML||'Prototype-3.0.11-reassembled.html':process.env.MER_BASE||'Prototype-3.0.11.html',process.env.MER_TEST_HTML||'Prototype-3.0.11-reassembled.html'],html=files.map(f=>fs.readFileSync(f)),report=[];
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
(async()=>{
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html[req.url.startsWith('/candidate')?1:0]);});await new Promise(r=>server.listen(0,'127.0.0.1',r));fs.mkdirSync('audit',{recursive:true});
try{for(const [browser,type] of [['chromium',chromium],['webkit',webkit]]){
const b=await type.launch({headless:true});try{
const results=[];
for(const route of reference?['/candidate']:['/base','/candidate']){
const page=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
try{await page.goto('http://127.0.0.1:'+server.address().port+route+'?test=1');await page.waitForFunction(()=>window.__merStarted&&window.__test);
await page.locator('#tWorkshop').click();await page.locator('#workshopHub').waitFor();
const samples=await page.evaluate(()=>{
 const before=JSON.stringify(Object.entries(localStorage).sort()),out={};let seed=123456;const random=Math.random;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 try{
 for(let i=0;i<4;i++){const c=window.__merHomeTreePreviewA4b(i,0,false,true,true);out['tree:'+i]=c.toDataURL();}
 for(const e of [...window.__merMarineStudio(),...window.__merMineStudio()]){
  const cv=document.createElement('canvas');cv.width=cv.height=1024;const g=cv.getContext('2d');g.translate(512,512);g.scale(e.scale,e.scale);e.draw(g,0,.25);out['creature:'+e.id]=cv.toDataURL();
 }
 }finally{Math.random=random;}
 if(before!==JSON.stringify(Object.entries(localStorage).sort()))throw Error('Preview wrote saves');
 return out;
});
assert.deepEqual(errors,[]);results.push(Object.fromEntries(Object.entries(samples).map(([k,v])=>[k,sha(v)])));
}finally{await page.close();}
}
const actual=results.at(-1),expected=reference?reference.find(r=>r.browser===browser)?.hashes:results[0];assert.deepEqual(actual,expected,browser+' visual baseline mismatch');report.push({browser,images:Object.keys(actual).length,hashes:actual});
}finally{await b.close();}
}}finally{server.close();fs.writeFileSync('audit/qa-checkpoint-visual.json',JSON.stringify(report,null,2));}
assert.equal(report.length,2);console.log('Native visual reference comparison passed',report.map(r=>[r.browser,r.images]));
})().catch(e=>{console.error(e);process.exitCode=1;});
