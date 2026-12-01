'use strict';
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const target=process.env.MER_TEST_HTML||'Prototype-3.0.7.html',version=require('node:path').basename(target).match(/^Prototype-(\d+\.\d+\.\d+(?:\.\d+)?)\.html$/)?.[1];
assert.ok(version,'Expected versioned prototype');
const html=fs.readFileSync(target),report=[];
(async()=>{
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});await new Promise(r=>server.listen(0,'127.0.0.1',r));
fs.mkdirSync('audit',{recursive:true});fs.mkdirSync('previews',{recursive:true});
try{for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
const browser=await type.launch({headless:true});
try{for(const dpr of [1,2,3]){
const page=await browser.newPage({viewport:{width:393,height:852},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
try{await page.goto('http://127.0.0.1:'+server.address().port+'/?test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted);
await page.locator('#tWorkshop').click();await page.locator('#workshopHub').waitFor();
const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
await page.getByRole('button',{name:/^Profondeur graphique/}).click();const lab=page.locator('#depthReview'),status=lab.getByRole('status'),slider=lab.getByRole('slider');
await lab.waitFor({timeout:15000});assert.equal(await status.getAttribute('data-error'),null,await status.textContent());
const frames=[];
for(const y of [135,170,199,200,201,235,265,170]){
await slider.evaluate((e,y)=>{e.value=y;e.dispatchEvent(new Event('input',{bubbles:true}));},y);
assert.equal(await status.getAttribute('data-error'),null);assert.equal(await status.getAttribute('data-ready'),'1');
const orders=JSON.parse(await status.getAttribute('data-order'));
assert.ok(orders[0].indexOf('arbre')<orders[0].indexOf('villageois'));
assert.equal(orders[1].indexOf('villageois')<orders[1].indexOf('arbre'),y<200);
assert.ok(orders[1].indexOf('ombre-arbre')<orders[1].indexOf('arbre'));
const images=await lab.locator('canvas').evaluateAll(cs=>cs.map(c=>c.toDataURL()));
if(y>=200)assert.equal(images[0],images[1]);
if(y===170&&dpr===2)await page.screenshot({path:'previews/'+version+'-depth-'+name+'.png',fullPage:true});
frames.push({y,orders,different:images[0]!==images[1]});
}
assert.ok(frames.some(f=>f.y<200&&f.different),'Native drawings must visibly overlap for at least one position');
await lab.getByRole('button',{name:'Fermer',exact:true}).click();
assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);assert.deepEqual(errors,[]);
report.push({name,dpr,frames,saveUnchanged:true});
}finally{await page.close();}
}}finally{await browser.close();}
}}finally{server.close();fs.writeFileSync('audit/qa-'+version+'-depth.json',JSON.stringify(report,null,2));}
assert.equal(report.length,6);console.log('Native depth review passed on both browsers and three DPRs');
})().catch(e=>{console.error(e);process.exitCode=1;});
