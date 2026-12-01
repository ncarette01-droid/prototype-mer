'use strict';
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const target=process.env.MER_TEST_HTML||'Prototype-3.0.8.html',version=require('node:path').basename(target).match(/^Prototype-(\d+\.\d+\.\d+(?:\.\d+)?)\.html$/)?.[1];
assert.ok(version,'Expected versioned prototype');
const html=fs.readFileSync(target),report=[];
(async()=>{
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});await new Promise(r=>server.listen(0,'127.0.0.1',r));
fs.mkdirSync('audit',{recursive:true});fs.mkdirSync('previews',{recursive:true});
try{for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
const browser=await type.launch({headless:true});try{
const page=await browser.newPage({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
const url='http://127.0.0.1:'+server.address().port;
await page.goto(url+'/?beta=1&test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted&&!window.TITLE_ON);
await page.evaluate(()=>{const t=window.__test;t.disembark(t.islands.find(i=>i.home));});
await page.waitForFunction(()=>window.__test.islands.find(i=>i.home)?.trees?.some(t=>!t.uprooted&&!t.cut),undefined,{timeout:45000});
const tree=await page.evaluate(()=>{const t=window.__test,home=t.islands.find(i=>i.home),tr=home.trees.find(q=>!q.uprooted&&!q.cut);return {x:tr.bx,y:tr.by};});
for(const dy of [-16,16,-24,24]){
await page.evaluate(({x,y,dy})=>{const t=window.__test;t.foot.x=x;t.foot.y=y+dy;t.cam.x=x;t.cam.y=y+dy;},{...tree,dy});
const prev=await page.evaluate(()=>window.__merWorldDepthStats().frames);
await page.waitForFunction(n=>window.__merWorldDepthStats().frames>=n+3,prev,{timeout:20000});
}
const stats=await page.evaluate(()=>window.__merWorldDepthStats());assert.ok(stats.nonempty>0,'No foreground frames exercised');assert.equal(stats.mismatches,0);assert.equal(await page.evaluate(()=>window.__merPerf48.snapshot().errors),0);
await page.screenshot({path:'previews/'+version+'-world-depth-'+name+'.png'});
await page.goto(url+'/?test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted);
await page.locator('#tWorkshop').click();await page.locator('#workshopHub').waitFor();
const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
const monsters=await page.evaluate(()=>window.__merMineStudio().filter(e=>['mine:lanternMoth','mine:coalMaw','mine:micaDrowned','mine:quartzWeaver','mine:deepRam'].includes(e.id)).map(e=>{const cv=document.createElement('canvas');cv.width=cv.height=1024;const g=cv.getContext('2d');g.translate(512,512);g.scale(e.scale,e.scale);e.draw(g,0,.25);const data=g.getImageData(0,0,1024,1024).data;let pixels=0;for(let i=3;i<data.length;i+=4)if(data[i])pixels++;return {id:e.id,pixels};}));
assert.equal(monsters.length,5);assert.ok(monsters.every(m=>m.pixels>0),JSON.stringify(monsters));assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);assert.deepEqual(errors,[]);
report.push({browser:name,stats,monsters,saveUnchanged:true});
}finally{await browser.close();}
}}finally{server.close();fs.writeFileSync('audit/qa-'+version+'-world-depth.json',JSON.stringify(report,null,2));}
assert.equal(report.length,2);console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
