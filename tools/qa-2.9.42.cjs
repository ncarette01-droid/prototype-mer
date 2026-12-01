const fs=require('fs');const pw=require('playwright');
(async()=>{
 const results=[];
 for(const name of ['chromium','webkit']){
  const browser=await pw[name].launch({headless:true,...(name==='chromium'?{channel:'chrome',args:['--no-sandbox']}:{})});
  try{
   const page=await browser.newPage({viewport:name==='webkit'?{width:390,height:844}:{width:1440,height:1000},deviceScaleFactor:name==='webkit'?2:1,hasTouch:name==='webkit',isMobile:name==='webkit'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8765/Prototype-2.9.42.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof window.openWorkshopHub==='function',{timeout:45000});
   await page.locator('#tWorkshop').evaluate(b=>b.click());await page.waitForSelector('#workshopHub');
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   await page.getByRole('button',{name:/^Bibliothèque graphique/}).click();
   const lib=page.locator('#assetLibrary'),select=lib.getByRole('combobox',{name:'Objet graphique'});
   const count=await select.locator('option').count();
   for(let i=0;i<count;i++){await select.selectOption(String(i));await lib.locator('[data-ready="1"]').waitFor({timeout:5000});}
   await select.selectOption('6');await page.screenshot({path:'previews/2.9.42-bibliotheque-'+name+'.png'});
   await lib.getByRole('button',{name:'Fermer',exact:true}).click();
   await page.getByRole('button',{name:/^Îles/}).click();
   const panel=page.locator('#islandComparison');await panel.locator('[data-ready="1"]').waitFor({timeout:45000});
   await panel.getByRole('combobox',{name:'Mode de comparaison'}).selectOption('wipe');
   await panel.locator('select').nth(1).selectOption('landmark');
   await page.waitForTimeout(500);await panel.locator('[data-ready="1"]').waitFor();
   await page.screenshot({path:'previews/2.9.42-comparateur-'+name+'.png'});
   await panel.getByRole('slider',{name:'Zoom synchronisé'}).evaluate(el=>{el.value='5';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await page.waitForFunction(()=>window.__islandInspectionStats?.zoom===5&&window.__islandInspectionStats?.quality==='HD',{timeout:15000});
   const stats=await page.evaluate(()=>window.__islandInspectionStats);
   if(stats?.zoom!==5||stats?.quality!=='HD')throw Error('Zoom HD non restauré '+JSON.stringify(stats));
   await panel.getByRole('button',{name:'Fermer',exact:true}).click();
   await page.getByRole('button',{name:/^Bestiaire/}).click();
   const beasts=page.locator('#bestiaryStudio'),creature=beasts.getByRole('combobox',{name:'Créature'});
   const creatureCount=await creature.locator('option').count();if(creatureCount<4)throw Error('Missing native creatures');
   const options=await creature.locator('option').evaluateAll(o=>o.map(x=>x.value));
   for(const id of options){await creature.selectOption(id);await beasts.locator('[data-ready="1"]').waitFor({timeout:5000});}
   await creature.selectOption(options[0]);await page.screenshot({path:'previews/2.9.42-bestiaire-'+name+'.png'});
   await beasts.getByRole('button',{name:'Fermer',exact:true}).click();
   await page.getByRole('button',{name:/^Diagnostic/}).click();await page.screenshot({path:'previews/2.9.42-diagnostic-'+name+'.png'});
   await page.locator('#workshopDiagnostics').getByRole('button',{name:'Fermer'}).click();
   const after=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   if(before!==after){const a=Object.fromEntries(JSON.parse(before)),b=Object.fromEntries(JSON.parse(after));throw Error('localStorage changed during inspection: '+[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k]).join(','));}
   await page.locator('#workshopHub').getByRole('button',{name:/^Retour/}).click();
   if(errors.length)throw Error('Page errors: '+errors.join('; '));
   results.push({browser:name,assets:count,creatures:creatureCount,stats,saveUnchanged:true,errors});
  }catch(e){results.push({browser:name,error:String(e)});}finally{await browser.close();}
 }
 fs.writeFileSync('audit/qa-2.9.42.json',JSON.stringify(results,null,2));if(results.some(r=>r.error))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
