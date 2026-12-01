'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
(async()=>{
 const html=fs.readFileSync('Prototype-2.9.44.html');
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const results=[];fs.mkdirSync('previews',{recursive:true});
 try{
 for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await type.launch({headless:true});
  try{
   const page=await browser.newPage({viewport:name==='webkit'?{width:390,height:844}:{width:1100,height:950},deviceScaleFactor:1,hasTouch:name==='webkit',isMobile:name==='webkit'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.address().port);
   await page.waitForFunction(()=>typeof window.openWorkshopHub==='function',{timeout:45000});
   await page.locator('#tWorkshop').evaluate(b=>b.click());await page.waitForSelector('#workshopHub');
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await page.getByRole('button',{name:/^Matériaux/}).click();
   const lab=page.locator('#materialLab'),select=lab.getByRole('combobox',{name:'Matériau',exact:true});
   const ids=await select.locator('option').evaluateAll(o=>o.map(x=>x.value));
   assert.equal(ids.length,6);
   for(const id of ids){
    await select.selectOption(id);
    await page.waitForFunction(id=>{const el=document.querySelector('#materialLab [data-ready="1"]');return el?.textContent.endsWith(window.__merMaterials.defs[id].name);},id);
    const pixels=await lab.locator('canvas').evaluateAll(c=>c.map(x=>x.toDataURL()));
    assert.notEqual(pixels[0],pixels[1]);
    const old=pixels[1];
    await lab.getByRole('slider',{name:'Contraste'}).evaluate(el=>{el.value='145';el.dispatchEvent(new Event('input',{bubbles:true}));});
    await page.waitForFunction(old=>document.querySelectorAll('#materialLab canvas')[1].toDataURL()!==old,old);
   }
   await select.selectOption('wood');await page.waitForFunction(()=>document.querySelector('#materialLab [data-ready="1"]')?.textContent.endsWith('Bois'));
   await page.screenshot({path:'previews/2.9.44-materials-'+name+'.png',fullPage:true});
   await lab.getByRole('button',{name:'Exporter les réglages'}).click();
   const exported=JSON.parse(await lab.getByRole('textbox',{name:'Réglages JSON'}).inputValue());assert.equal(exported.material,'wood');
   assert.equal(await page.evaluate(()=>window.__merWorkshopIsOpen()),true);
   await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   assert.deepEqual(errors,[]);
   results.push({browser:name,materials:ids.length,controls:true,export:true,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-2.9.44.json',JSON.stringify(results,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
