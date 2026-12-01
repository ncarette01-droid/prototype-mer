'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const html=fs.readFileSync('Prototype-3.0.0.html');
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
   const indexes=await page.evaluate(()=>Array.from({length:8},(_,b)=>window.__test.islands.findIndex(i=>i.b===b&&i.kind!=='maudite')));
   assert.ok(indexes.every(i=>i>=0),'Missing biome in world');
   await page.getByRole('button',{name:/^Îles/}).click();
   const lab=page.locator('#islandComparison'),select=lab.locator('select').first();
   const results=[];
   for(let b=0;b<8;b++){
    const i=indexes[b];await select.selectOption(String(i));
    await page.waitForFunction(i=>window.__islandInspectionStats?.island===i&&document.querySelector('#islandComparison [data-ready="1"]'),i);
    const metrics=await page.evaluate(()=>{const a=[...document.querySelectorAll('#islandComparison canvas')];const x=a[0].getContext('2d').getImageData(0,0,a[0].width,a[0].height).data,y=a[1].getContext('2d').getImageData(0,0,a[1].width,a[1].height).data;let changed=0;for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>6)changed++;return {...window.__merBiomeComparison,...window.__islandInspectionStats,changedPixels:changed};});
    assert.equal(metrics.biome,b);assert.equal(metrics.geometryUnchanged,true);assert.ok(metrics.changedPixels>100,'No meaningful visible change in biome '+b);
    await page.screenshot({path:'previews/3.0.0-biome-'+b+'-'+name+'.png',fullPage:true});
    results.push(metrics);
   }
   await select.selectOption(String(indexes[0]));await page.waitForFunction(i=>window.__islandInspectionStats?.island===i,indexes[0]);
   await lab.getByRole('slider',{name:'Zoom synchronisé'}).evaluate(el=>{el.value='3';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await page.waitForFunction(()=>window.__islandInspectionStats?.zoom===3&&document.querySelector('#islandComparison [data-ready="1"]'));
   await page.screenshot({path:'previews/3.0.0-tropical-zoom-'+name+'.png',fullPage:true});
   await lab.getByRole('combobox',{name:'Version de référence'}).selectOption('legacy');
   await page.waitForFunction(()=>window.__merBiomeComparison?.baseline==='legacy');
   await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   assert.deepEqual(errors,[]);
   report.push({browser:name,biomes:results,zoom:true,legacy:true,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-3.0.0-biomes.json',JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
