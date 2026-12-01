'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
(async()=>{
 const html=fs.readFileSync('Prototype-2.9.47.html');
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
   await page.getByRole('button',{name:/^Inspecteur graphique/}).click();
   const lab=page.locator('#graphicInspector'),ready=lab.locator('[data-ready="1"]'),select=lab.getByRole('combobox',{name:'Objet à inspecter'});
   const opts=await select.locator('option').evaluateAll(a=>a.map(x=>({value:x.value,name:x.textContent})));
   assert.equal(opts.length,12);
   for(const o of opts){
     await select.selectOption(o.value);
     await page.waitForFunction(n=>document.querySelector('#graphicInspector [data-ready="1"]')?.textContent.endsWith(n),o.name);
   }
   await select.selectOption('rock');await page.waitForFunction(()=>document.querySelector('#graphicInspector [data-ready="1"]')?.textContent.endsWith('Roche'));
   const cv=lab.locator('canvas').nth(1),old=await cv.evaluate(c=>c.toDataURL());
   await lab.getByRole('slider',{name:'Rotation',exact:true}).evaluate(el=>{el.value='45';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await page.waitForFunction(old=>document.querySelectorAll('#graphicInspector canvas')[1].toDataURL()!==old,old);
   await lab.getByRole('slider',{name:'Échelle',exact:true}).evaluate(el=>{el.value='1.5';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await lab.getByRole('button',{name:'Miroir : non'}).click();
   await lab.getByRole('button',{name:'Exporter',exact:true}).click();
   const data=JSON.parse(await lab.getByRole('textbox',{name:'Transformation JSON'}).inputValue());
   assert.equal(data.asset,'rock');assert.equal(data.rotation,45);assert.equal(data.scale,1.5);assert.equal(data.mirror,true);
   await page.screenshot({path:'previews/2.9.47-inspector-'+name+'.png',fullPage:true});
   await lab.getByRole('button',{name:'Réinitialiser'}).click();assert.equal(await lab.getByRole('slider',{name:'Rotation',exact:true}).inputValue(),'0');
   await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   assert.deepEqual(errors,[]);
   results.push({browser:name,assets:12,rotation:true,scale:true,mirror:true,export:true,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-2.9.47.json',JSON.stringify(results,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
