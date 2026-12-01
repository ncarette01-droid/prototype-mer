'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
(async()=>{
 const html=fs.readFileSync('Prototype-2.9.45.html');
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
   await page.getByRole('button',{name:/^Animations/}).click();
   const lab=page.locator('#motionLab'),ready=lab.locator('[data-ready="1"]');
   try{await ready.waitFor({timeout:20000});}catch(e){throw Error("Motion initialization: "+await lab.innerText()+" | "+errors.join("; "));}
   assert.ok(Number(await ready.getAttribute('data-segments'))>=8,'No traced native segments');
   const frame=lab.getByRole('slider',{name:'Image du cycle'}),canvas=lab.locator('canvas').first();
   const first=await canvas.evaluate(c=>c.toDataURL());
   await frame.evaluate(el=>{el.value='15';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await page.waitForFunction(first=>document.querySelector('#motionLab canvas').toDataURL()!==first,first);
   assert.match(await ready.textContent(),/Image 16\/60/);
   await lab.getByRole('button',{name:'Image +1',exact:true}).click();
   assert.equal(await frame.inputValue(),'16');
   for(const angle of ['0',String(Math.PI/2),String(Math.PI),String(3*Math.PI/2)]){
    await lab.getByRole('combobox',{name:'Orientation'}).selectOption(angle);await ready.waitFor();
   }
   await lab.getByRole('combobox',{name:'Mouvement'}).selectOption('idle');await ready.waitFor();
   await lab.getByRole('combobox',{name:'Mouvement'}).selectOption('walk');await ready.waitFor();
   await lab.getByRole('button',{name:'Lire',exact:true}).click();
   await page.waitForFunction(()=>Number(document.querySelector('#motionLab input[aria-label="Image du cycle"]').value)!==16);
   await lab.getByRole('button',{name:'Pause',exact:true}).click();
   const stopped=await frame.inputValue();await page.waitForTimeout(150);assert.equal(await frame.inputValue(),stopped);
   await lab.getByRole('combobox',{name:'Orientation'}).selectOption(String(Math.PI/2));
   await page.screenshot({path:'previews/2.9.45-motion-'+name+'.png',fullPage:true});
   const segments=Number(await ready.getAttribute('data-segments'));
   await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   assert.deepEqual(errors,[]);
   results.push({browser:name,segments,orientations:4,frameStep:true,playPause:true,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-2.9.45.json',JSON.stringify(results,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
