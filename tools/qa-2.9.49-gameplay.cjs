'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const html=fs.readFileSync(process.env.MER_TEST_HTML||'Prototype-2.9.49.html');
const saveKey='prototype-lab08:mer-partie-241-beta-lab08';
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const report=[];fs.mkdirSync('audit',{recursive:true});fs.mkdirSync('previews',{recursive:true});
 try{
 for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await type.launch({headless:true});
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});
  const page=await context.newPage(),errors=[],checks=[];
  page.on('pageerror',e=>errors.push(e.message));
  const check=(name,value)=>{assert.ok(value,name);checks.push(name);};
  const url='http://127.0.0.1:'+server.address().port;
  try{
   await page.goto(url+'/?test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted);
   check('menu principal',await page.locator('#tPlay').isVisible());
   check('API de test accessible uniquement sur URL de test',await page.evaluate(()=>typeof window.__test.saveGame==='function'));
   await page.locator('#tWorkshop').click();await page.locator('#workshopHub').waitFor();
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await page.evaluate(()=>window.__test.saveGame());
   check('protection écriture en atelier',before===await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())));
   for(const label of ['Personnage','Îles','Bibliothèque graphique','Bestiaire','Matériaux','Animations','Éclairage','Inspecteur graphique','Performances','Diagnostic']){
    check('entrée atelier '+label,await page.getByRole('button',{name:new RegExp('^'+label)}).count()===1);
   }
   await page.goto(url+'/?beta=1&test=1');await page.waitForFunction(()=>window.__test&&window.__merStarted&&!window.TITLE_ON);
   const basic=await page.evaluate(()=>{const t=window.__test;return {islands:t.islands.length,boat:[t.boat.x,t.boat.y,t.boat.a],hp:t.boatHp,inventory:Array.isArray(t.inventory),species:Object.keys(t.SPECIES).length};});
   check('monde et navigation initialisés',basic.islands>20&&basic.boat.every(Number.isFinite)&&basic.hp>0);
   check('inventaire et espèces de pêche initialisés',basic.inventory&&basic.species>0);
   const movement=await page.evaluate(()=>{const t=window.__test,home=t.islands.find(x=>x.home);t.disembark(home);const landed=t.foot.on&&t.foot.is===home&&Number.isFinite(t.foot.x)&&Number.isFinite(t.foot.y);t.mineEnter(1);const mine=t.MX.on&&t.MX.floor===1&&!!t.MX.map;t.mineExit(false);const exited=!t.MX.on&&t.foot.on;t.embark();return {landed,mine,exited,boarded:!t.foot.on};});
   for(const [k,v] of Object.entries(movement))check('transition '+k,v);
   const state=await page.evaluate(()=>{const t=window.__test;const h=t.boatHp;const damage=t.damageHull(1);const target={test:true};t.setNavalTarget(target);const targeted=t.combat.target===target;t.setNavalTarget(null);const clear=t.combat.target===null;const count=id=>t.inventory.filter(x=>x.id===id).reduce((n,x)=>n+x.n,0);const id='r:bois',n=count(id),added=t.addRes(id,1);t.partie.baitSel=null;t.fish.ax=t.boat.x+60;t.fish.ay=t.boat.y;t.startCast();const cast=t.fish.mode==='fly';t.fish.mode='idle';t.partie.gold=24681;t.saveGame();const stored=JSON.parse(localStorage.getItem('prototype-lab08:mer-partie-241-beta-lab08'));return {damage:damage&&t.boatHp===h-1,targeted,clear,inventory:added===1&&count(id)===n+1,cast,stored:stored?.gold===24681&&Array.isArray(stored.inv)&&!!stored.outfit,quantity:count(id)};});
   for(const k of ['damage','targeted','clear','inventory','cast','stored'])check('mécanique '+k,state[k]);
   await page.reload();await page.waitForFunction(()=>window.__test&&window.__merStarted);
   check('rechargement or et inventaire',await page.evaluate(q=>window.__test.gold===24681&&window.__test.inventory.filter(x=>x.id==='r:bois').reduce((n,x)=>n+x.n,0)===q,state.quantity));
   await page.evaluate(key=>{const current=localStorage.getItem(key);localStorage.setItem(key+'-secours',current);localStorage.setItem(key,'{broken');},saveKey);
   await page.reload();await page.waitForFunction(()=>window.__test&&window.__merStarted);
   check('restauration sauvegarde secours',await page.evaluate(key=>window.__test.gold===24681&&JSON.parse(localStorage.getItem(key)).gold===24681,saveKey));
   await page.screenshot({path:'previews/2.9.49-game-'+name+'.png',fullPage:true});
   const engineErrors=await page.evaluate(()=>window.__merPerf48.snapshot().errors);
   check('aucune erreur boucle moteur',engineErrors===0);
   assert.deepEqual(errors,[]);
   report.push({browser:name,checks,errors,passed:true});
  }catch(e){report.push({browser:name,checks,errors,passed:false,reason:String(e)});await page.screenshot({path:'previews/2.9.49-failure-'+name+'.png',fullPage:true}).catch(()=>{});}
  finally{await context.close();await browser.close();}
 }
 }finally{server.close();fs.writeFileSync('audit/qa-2.9.49-gameplay.json',JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report,null,2));if(report.some(x=>!x.passed))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
