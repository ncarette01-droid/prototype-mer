const fs=require('fs');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
  page.on('pageerror',e=>console.log('Page error:',e.message));
  await page.goto('http://127.0.0.1:8765/Prototype-2.9.37.html?islands=1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.openIslandComparison==='function',{timeout:45000});
  await page.evaluate(()=>window.openIslandComparison());
  await page.waitForSelector('#islandComparison [data-ready="1"]',{timeout:45000});
  fs.mkdirSync('previews',{recursive:true});
  const selections=await page.locator('#islandComparison select option').evaluateAll(o=>o.map(x=>({value:x.value,text:x.textContent})));
  const ids=[selections.find(x=>x.text==='Île principale'),...['roche','ruines','epave'].map(k=>selections.find(x=>x.text.includes('Mers tropicales')&&x.text.includes(k)))].filter(Boolean);
  for(const item of ids){
    await page.selectOption('#islandComparison select',item.value);
    await page.waitForSelector('#islandComparison [data-ready="1"]',{timeout:30000});
    const result=await page.evaluate(()=>{
      const src=[...document.querySelectorAll('#islandComparison canvas')];
      const cv=document.createElement('canvas');cv.width=1680;cv.height=920;const g=cv.getContext('2d');
      g.fillStyle='#142b36';g.fillRect(0,0,1680,920);g.fillStyle='#fff4df';g.font='bold 28px system-ui';
      g.fillText('Avant · 2.9.36',20,42);g.fillText('Après · 2.9.37',860,42);g.drawImage(src[0],0,70);g.drawImage(src[1],840,70);
      const a=src[0].getContext('2d').getImageData(0,0,840,840).data,b=src[1].getContext('2d').getImageData(0,0,840,840).data;let changed=0;
      for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;
      return {data:cv.toDataURL('image/png').split(',')[1],changed};
    });
    if(result.changed<20)throw Error('No visible modification for '+item.text);
    fs.writeFileSync('previews/2.9.37-ile-'+item.value+'.png',Buffer.from(result.data,'base64'));
    console.log(item.text,result.changed,'changed pixels');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
