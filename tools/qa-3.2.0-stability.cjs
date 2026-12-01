'use strict';
// A comparative endurance audit of the actual consolidated engine, not a performance claim about physical phones.
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const versions=['3.0.11','3.1.8'],html=Object.fromEntries(versions.map(v=>[v,fs.readFileSync('Prototype-'+v+'.html')])),report={schema:1,environment:'headless mobile emulation',sessions:[],touch:[]};
const viewport={viewport:{width:393,height:852},deviceScaleFactor:3,isMobile:true,hasTouch:true};
const raw=page=>page.evaluate(()=>{
 const t=window.__test,cv=document.getElementById('c'),islands=t.islands.filter(i=>i.sprite);
 return {perf:window.__merLastGameplayPerf,canvas:{width:cv.width,height:cv.height},world:window.__merWorldSpriteStats(),trees:window.__merTreeSpriteStats(),atlas:window.__merAtlasStats(),adaptive:window.__merAdaptiveStats(),islandSurfaces:{count:islands.length,bytes:islands.reduce((n,i)=>n+i.sprite.width*i.sprite.height*4,0)},foot:t.foot.on,domNodes:document.querySelectorAll('*').length,log:JSON.parse(localStorage.getItem('prototype-lab08:mer-log')||'[]').slice(-20)};
});
const inspect=s=>{
 assert.ok(s.perf?.samples>=40);assert.equal(s.perf.errors,0);
 assert.ok(s.canvas.width*s.canvas.height<=5000000,'Canvas budget exceeded');
 for(const [key,bytes,entries] of [['world',32*1024*1024,256],['trees',24*1024*1024,256],['atlas',16*1024*1024,Infinity]]){
  assert.ok(s[key]&&Number.isFinite(s[key].estimatedBytes),key+' metrics missing');
  assert.ok(s[key].estimatedBytes<=bytes&&s[key].entries<=entries,key+' cache budget exceeded');
 }
 assert.ok(Number.isFinite(s.islandSurfaces.bytes));
};
(async()=>{
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html[req.url.split('?')[0].slice(1)]||html['3.1.8']);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const root='http://127.0.0.1:'+server.address().port+'/';
try{for(const [browserName,type] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await type.launch({headless:true});
 try{
 for(const [button,after] of [['#tWorkshop',p=>p.locator('#workshopHub').waitFor({state:'visible'})],['#tSet',p=>p.locator('#tune').waitFor({state:'visible'})],['#tPlay',p=>p.waitForFunction(()=>window.TITLE_ON===false)]]){
  const c=await browser.newContext(viewport),page=await c.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(root+'3.1.8');await page.waitForFunction(()=>window.__merStarted&&window.TITLE_ON===true,undefined,{timeout:60000});
   assert.equal(await page.evaluate(()=>typeof window.__test),'undefined');
   await page.locator(button).tap({timeout:15000});await after(page);
   assert.deepEqual(errors,[]);report.touch.push({browser:browserName,button,normalMode:true,pass:true});
  }finally{await c.close();}
 }
 for(const version of versions){
  const context=await browser.newContext(viewport),page=await context.newPage(),errors=[],checkpoints=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const begin=Date.now();
   await page.goto(root+version+'?beta=1&test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted&&!window.TITLE_ON,undefined,{timeout:60000});
   const sample=async(label,foot)=>{
    await page.waitForFunction(()=>window.__merLastGameplayPerf?.samples>=40,undefined,{timeout:90000});
    const s=await raw(page);inspect(s);assert.equal(s.foot,foot,label+' wrong location');checkpoints.push({label,elapsedSeconds:Math.round((Date.now()-begin)/1000),...s});
   };
   const transition=async(home)=>page.evaluate(home=>{
    const t=window.__test;if(home)t.disembark(t.islands.find(i=>i.home));else t.embark();
    window.__merPerf48.reset('qa-transition');window.__merLastGameplayPerf=null;
   },home);
   // Repeated gameplay transitions, with a timed final home session. No player's actual save is accessed.
   for(let cycle=1;cycle<=3;cycle++){
    if(cycle>1)await transition(false);
    await sample('sea-'+cycle,false);
    await transition(true);await sample('home-'+cycle,true);
   }
   await page.waitForTimeout(30000);await sample('home-after-30s',true);
   assert.deepEqual(errors,[]);
   report.sessions.push({browser:browserName,version,elapsedSeconds:Math.round((Date.now()-begin)/1000),checkpoints});
   console.log(JSON.stringify({browser:browserName,version,checkpoints:checkpoints.map(s=>({label:s.label,fps:s.perf.fps,p95:s.perf.frameIntervalP95Ms,worldBytes:s.world.estimatedBytes,treeBytes:s.trees.estimatedBytes,islandBytes:s.islandSurfaces.bytes,domNodes:s.domNodes}))}));
  }finally{await context.close();}
 }
 }finally{await browser.close();}
}}finally{server.close();fs.mkdirSync('audit',{recursive:true});fs.writeFileSync('audit/qa-3.2.0-stability.json',JSON.stringify(report,null,2));}
assert.equal(report.touch.length,6);assert.equal(report.sessions.length,4);
report.comparison=[];
for(const browser of ['chromium','webkit']){
 const a=report.sessions.find(s=>s.browser===browser&&s.version==='3.0.11'),b=report.sessions.find(s=>s.browser===browser&&s.version==='3.1.8');
 for(const label of ['sea','home']){
  const samples=s=>s.checkpoints.filter(x=>x.label.startsWith(label)&&!x.label.includes('after'));
  const mean=(s,key)=>samples(s).reduce((n,x)=>n+x.perf[key],0)/samples(s).length;
  const before=mean(a,'fps'),after=mean(b,'fps');
  report.comparison.push({browser,scene:label,baselineFPS:before,candidateFPS:after,relativeFPSChange:after/before-1,baselineP95:mean(a,'frameIntervalP95Ms'),candidateP95:mean(b,'frameIntervalP95Ms'),investigate:after<before*.8});
 }
}
fs.writeFileSync('audit/qa-3.2.0-stability.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report.comparison,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
