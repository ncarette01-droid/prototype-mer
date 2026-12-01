'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const html=fs.readFileSync('Prototype-3.0.3.html');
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
   await page.getByRole('button',{name:/^Village/}).click();
   const lab=page.locator('#villageReview'),select=lab.getByRole('combobox',{name:'Bâtiment'});
   const results=[];
   async function ready(id){
    const status=lab.getByRole('status');await page.waitForFunction(()=>{const s=document.querySelector('#villageReview [role="status"]');return s&&(s.dataset.ready==='1'||s.dataset.error);});
    const err=await status.getAttribute('data-error');assert.equal(err,null,'Native preview '+id+': '+err);
    assert.equal(await status.getAttribute('data-ready'),'1');
   }
   for(const id of ['house0','house1','well','bench1','bench2','bench3','shop']){
    await select.selectOption(id);await ready(id);
    const diff=await page.evaluate(()=>{const a=[...document.querySelectorAll('#villageReview canvas')];const x=a[0].getContext('2d').getImageData(0,0,a[0].width,a[0].height).data,y=a[1].getContext('2d').getImageData(0,0,a[1].width,a[1].height).data;let changed=0;for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>12)changed++;return changed;});
    assert.ok(diff>100,'No visible change: '+id);results.push({id,diff});
    await page.screenshot({path:'previews/3.0.3-'+id+'-'+name+'.png',fullPage:true});
   }
   await lab.getByRole('slider',{name:'Zoom bâtiment'}).evaluate(el=>{el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await ready('zoom');
   await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);assert.deepEqual(errors,[]);
   report.push({browser:name,buildings:results,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-3.0.3-village.json',JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
