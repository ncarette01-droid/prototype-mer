'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const html=fs.readFileSync(process.env.MER_TEST_HTML||'Prototype-2.9.50.html');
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
   await page.locator('#tWorkshop').click();
   const hub=page.locator('#workshopHub');await hub.waitFor();
   assert.equal(await hub.locator('button[data-panel]').count(),10);
   assert.deepEqual(await hub.locator('h3').allTextContents(),['Personnages','Décors','Rendu','Technique']);
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const search=hub.getByRole('searchbox',{name:'Rechercher un outil'});
   await search.fill('eclairage');assert.equal(await hub.locator('button[data-panel]').count(),1);
   await hub.getByRole('button',{name:/^Éclairage/}).click();await page.locator('#lightingLab [data-ready="1"]').waitFor();await page.locator('#lightingLab').getByRole('button',{name:'Fermer',exact:true}).click();
   await search.fill('inexistant');assert.equal(await hub.locator('button[data-panel]').count(),0);
   assert.equal(await hub.getByText('Aucun outil trouvé.').isVisible(),true);
   await search.fill('');assert.equal(await hub.locator('button[data-panel]').count(),10);
   await page.screenshot({path:'previews/2.9.50-workshop-'+name+'.png',fullPage:true});
   await hub.getByRole('button',{name:/^Bibliothèque graphique/}).click();await page.locator('#assetLibrary [data-ready="1"]').waitFor();
   const names=await page.locator('#assetLibrary select[aria-label="Objet graphique"] option').allTextContents();
   await page.locator('#assetLibrary').getByRole('button',{name:'Fermer',exact:true}).click();
   await hub.getByRole('button',{name:/^Inspecteur graphique/}).click();await page.locator('#graphicInspector [data-ready="1"]').waitFor();
   assert.deepEqual(await page.locator('#graphicInspector select option').allTextContents(),names);
   assert.equal(names.length,12);
   await page.locator('#graphicInspector').getByRole('button',{name:'Fermer',exact:true}).click();
   await page.evaluate(()=>window.__test.saveGame());
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),before);
   await hub.getByRole('button',{name:'Retour',exact:true}).click();
   assert.equal(await page.evaluate(()=>window.__merWorkshopIsOpen()),false);
   assert.deepEqual(errors,[]);
   report.push({browser:name,groups:4,tools:10,assets:12,search:true,saveUnchanged:true,errors});
  }finally{await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-2.9.50-studio.json',JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
