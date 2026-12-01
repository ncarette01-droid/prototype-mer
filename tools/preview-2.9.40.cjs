const fs=require('fs');const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
  page.on('pageerror',e=>console.log('Page error:',e.message));
  await page.goto('http://127.0.0.1:8765/Prototype-2.9.40.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.openWorkshopHub==='function',{timeout:45000});
  if(await page.locator('#tSet + #tWorkshop').count()!==1)throw Error('Missing menu tab');
  await page.locator('#tWorkshop').evaluate(b=>b.click());
  await page.waitForSelector('#workshopHub');
  fs.mkdirSync('previews',{recursive:true});
  await page.screenshot({path:'previews/2.9.40-atelier.png'});
  await page.getByRole('button',{name:/^Personnage/}).click();
  await page.waitForSelector('#equipmentStudio canvas');await page.waitForTimeout(300);
  await page.screenshot({path:'previews/2.9.40-personnage.png'});
  await page.locator('#equipmentStudio').getByRole('button',{name:'Fermer',exact:true}).click();
  await page.getByRole('button',{name:/^Îles/}).click();
  const panel=page.locator('#islandComparison');
  await panel.locator('[data-ready="1"]').waitFor({timeout:45000});
  const select=panel.locator('select').first();
  const options=await select.locator('option').evaluateAll(o=>o.map(x=>({value:x.value,text:x.textContent})));
  const selected=[options.find(x=>x.text==='Île principale'),...['coco','roche','ruines','epave'].map(k=>options.find(x=>x.text.includes('Mers tropicales')&&x.text.includes(k)))].filter(Boolean);
  for(const item of selected){
   await select.selectOption(item.value);
   await page.waitForTimeout(400);await panel.locator('[data-ready="1"]').waitFor({timeout:30000});
   await panel.locator('select').nth(1).selectOption('landmark');
   await page.waitForTimeout(400);await panel.locator('[data-ready="1"]').waitFor({timeout:30000});
   const result=await panel.evaluate(root=>{
     const src=[...root.querySelectorAll('canvas')];const n=src[0].width;
     if(src[1].width!==n)throw Error('Resolution mismatch');
     const a=src[0].getContext('2d').getImageData(0,0,n,n).data,b=src[1].getContext('2d').getImageData(0,0,n,n).data;let changed=0;
     for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;
     const cv=document.createElement('canvas');cv.width=2*n;cv.height=n+70;const g=cv.getContext('2d');
     g.fillStyle='#142b36';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#fff4df';g.font='bold 28px system-ui';g.fillText('Avant · 2.9.39',20,42);g.fillText('Après · 2.9.40',n+20,42);g.drawImage(src[0],0,70);g.drawImage(src[1],n,70);
     return {data:cv.toDataURL('image/png').split(',')[1],changed};
   });
   fs.writeFileSync('previews/2.9.40-ile-'+item.value+'.png',Buffer.from(result.data,'base64'));
   console.log(item.text,result.changed,'changed pixels');
   if(item.text==='Île principale'){await panel.locator('select').nth(1).selectOption('south');await page.waitForTimeout(500);await panel.locator('[data-ready="1"]').waitFor({timeout:30000});await page.screenshot({path:'previews/2.9.40-plage-sud.png'});}
  }
  const range=panel.getByRole('slider',{name:'Zoom synchronisé'});
  await range.evaluate(el=>{el.value='5';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.waitForTimeout(400);await panel.locator('[data-ready="1"]').waitFor({timeout:30000});
  if(!(await panel.locator('[data-ready="1"]').textContent()).includes('5×'))throw Error('Zoom not applied');
  await panel.getByRole('button',{name:'Recentrer',exact:true}).click();
  await page.waitForTimeout(400);await panel.locator('[data-ready="1"]').waitFor({timeout:30000});
  await panel.getByRole('button',{name:'Fermer',exact:true}).click();
  await page.locator('#workshopHub').getByRole('button',{name:/^Retour/}).click();
  if(await page.locator('#workshopHub').count())throw Error('Hub did not close');
  console.log('Workshop navigation and zoom passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
