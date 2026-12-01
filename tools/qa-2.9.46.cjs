'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
(async()=>{
 const html=fs.readFileSync('Prototype-2.9.46.html');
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
   await page.getByRole('button',{name:/^Éclairage/}).click();
   const lab=page.locator('#lightingLab'),ready=lab.locator('[data-ready="1"]'),preset=lab.getByRole('combobox',{name:'Ambiance'});
   await ready.waitFor({timeout:20000});
   const resultsByScene={};
   for(const scene of ['forest','port']){
    await lab.getByRole('combobox',{name:'Décor'}).selectOption(scene);
    await page.waitForFunction(scene=>document.querySelector('#lightingLab [data-ready="1"]')?.textContent.endsWith((scene==='forest'?5:4)+' objets natifs'),scene);
    const images=[];
    for(const id of ['day','sunset','night','mist']){
     await preset.selectOption(id);
     await page.waitForFunction(id=>document.querySelector('#lightingLab [data-ready="1"]')?.textContent.includes(window.__merLighting.presets[id].name),id);
     const [a,b]=await lab.locator('canvas').evaluateAll(c=>c.map(x=>x.toDataURL()));
     assert.notEqual(a,b);images.push(b);
    }
    assert.equal(new Set(images).size,4);
    resultsByScene[scene]=4;
   }
   await preset.selectOption('night');await ready.waitFor();
   const prev=await lab.locator('canvas').nth(1).evaluate(c=>c.toDataURL());
   await lab.getByRole('slider',{name:'Luminosité'}).evaluate(el=>{el.value='95';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await page.waitForFunction(prev=>document.querySelectorAll('#lightingLab canvas')[1].toDataURL()!==prev,prev);
   await lab.getByRole('combobox',{name:'Comparaison'}).selectOption('after');
   assert.equal(await lab.locator('canvas').first().isVisible(),false);
   await lab.getByRole('combobox',{name:'Comparaison'}).selectOption('side');
   await lab.getByRole('button',{name:'Exporter',exact:true}).click();
   assert.equal(JSON.parse(await lab.getByRole('textbox',{name:'Réglages JSON'}).inputValue()).ambient,95);
   await lab.getByRole('combobox',{name:'Décor'}).selectOption('forest');await preset.selectOption('sunset');
   await page.waitForFunction(()=>document.querySelector('#lightingLab [data-ready="1"]')?.textContent.includes('Crépuscule'));
   await page.screenshot({path:'previews/2.9.46-lighting-'+name+'.png',fullPage:true});
   await lab.getByRole('button',{name:'Animer',exact:true}).click();
   const frame=await lab.locator('canvas').nth(1).evaluate(c=>c.toDataURL());
   await page.waitForFunction(frame=>document.querySelectorAll('#lightingLab canvas')[1].toDataURL()!==frame,frame);
   await lab.getByRole('button',{name:'Arrêter',exact:true}).click();
   await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   assert.deepEqual(errors,[]);
   results.push({browser:name,scenes:resultsByScene,slider:true,layout:true,export:true,animated:true,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-2.9.46.json',JSON.stringify(results,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
