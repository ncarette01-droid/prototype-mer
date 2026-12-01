'use strict';
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const html=fs.readFileSync('Prototype-3.1.8-mobile.html'),report=[];
(async()=>{
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/Prototype-3.1.8-mobile.html';
try{for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await type.launch({headless:true});try{
 const opts={viewport:{width:393,height:852},deviceScaleFactor:3,isMobile:true,hasTouch:true};
 for(const [button,after] of [['#tWorkshop',p=>p.locator('#workshopHub').waitFor({state:'visible'})],['#tSet',p=>p.locator('#tune').waitFor({state:'visible'})],['#tPlay',p=>p.waitForFunction(()=>window.TITLE_ON===false)]]){
 const context=await browser.newContext(opts),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{await page.goto(url);await page.waitForFunction(()=>window.__merStarted,{},{timeout:45000});await page.locator('#merBootHint').waitFor({state:'detached'});
 assert.equal(await page.evaluate(()=>window.TITLE_ON),true);
 await page.locator(button).tap({timeout:15000});await after(page);
 assert.deepEqual(errors,[]);report.push({browser:name,button,touch:true,normalMode:true,pass:true});}finally{await context.close();}
 }
 const context=await browser.newContext({...opts,javaScriptEnabled:false}),p=await context.newPage();try{await p.goto(url);await p.locator('#merBootHint').waitFor({state:'visible'});assert.match(await p.locator('#merBootHint').innerText(),/JavaScript/);report.push({browser:name,javaScriptDisabled:true,visibleDiagnostic:true});}finally{await context.close();}
 }finally{await browser.close();}
}}finally{server.close();fs.mkdirSync('audit',{recursive:true});fs.writeFileSync('audit/qa-mobile-entry-3.1.8.json',JSON.stringify(report,null,2));}
assert.equal(report.length,8);console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
