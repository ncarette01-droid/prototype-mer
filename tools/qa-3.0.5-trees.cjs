'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const html=fs.readFileSync('Prototype-3.0.5.html'),report=[];
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));fs.mkdirSync('audit',{recursive:true});fs.mkdirSync('previews',{recursive:true});
 try{for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await type.launch({headless:true});try{
   const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.address().port+'/?test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted);
   await page.locator('#tWorkshop').click();await page.locator('#workshopHub').waitFor();
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await page.getByRole('button',{name:/^Arbres/}).click();
   const lab=page.locator('#homeTreeReview'),select=lab.getByRole('combobox',{name:'Arbre'}),results=[];
   async function ready(){await page.waitForFunction(()=>document.querySelector('#homeTreeReview [data-ready="1"],#homeTreeReview [data-error]'));assert.equal(await lab.getByRole('status').getAttribute('data-error'),null);}
   for(let i=0;i<4;i++){await select.selectOption(String(i));await ready();
    const diff=await page.evaluate(()=>{const [a,b]=document.querySelectorAll('#homeTreeReview canvas');const x=a.getContext('2d').getImageData(0,0,a.width,a.height).data,y=b.getContext('2d').getImageData(0,0,b.width,b.height).data;let n=0;for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>12)n++;return n;});
    assert.ok(diff>100,'Tree difference '+i+' '+diff);results.push({i,diff});
    await page.screenshot({path:'previews/3.0.5-tree-'+i+'-'+name+'.png',fullPage:true});
   }
   await lab.getByRole('slider',{name:'Zoom arbre'}).evaluate(el=>{el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}));});await ready();
   const offHome=await page.evaluate(()=>[0,1,2,3].every(v=>window.__merHomeTreePreview(v,v%2,false,false,false).toDataURL()===window.__merHomeTreePreview(v,v%2,false,true,false).toDataURL()));
   assert.equal(offHome,true);await lab.getByRole('button',{name:'Fermer',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);assert.deepEqual(errors,[]);
   report.push({browser:name,results,offHome,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }}finally{server.close();fs.writeFileSync('audit/qa-3.0.5-trees.json',JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
