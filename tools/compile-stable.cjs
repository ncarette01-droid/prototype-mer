// Compile the validated loader offline, without executing the game.
const fs=require('node:fs'),vm=require('node:vm'),z=require('node:zlib'),crypto=require('node:crypto');
const base=fs.readFileSync(process.argv[2]||'Prototype-Lab10.html','utf8');
const loader=fs.readFileSync(process.argv[3]||'Prototype-2.7-alpha60.html','utf8');
const out=process.argv[4]||'Prototype-2.8.html';
(async()=>{let html;const document={open(){},write(s){html=s},close(){},body:{}};await vm.runInNewContext(loader.match(/<script>([\s\S]*?)<\/script>/)[1],{document,fetch:async()=>({ok:true,text:async()=>base})});if(!html)throw Error('Loader failed');
const marker='s.textContent=t;document.body.appendChild(s)';
const original=base.match(/<script id="merCode"[^>]*>([\s\S]*?)<\/script>/)[1];
const source=z.gunzipSync(Buffer.from(original,'base64')).toString('utf8');
const prefix='var s=document.createElement("script");';const pos=html.indexOf(prefix);if(pos<0)throw Error('Script insertion missing');const start=pos+prefix.length;
const end=html.indexOf(marker,start);if(start<40||end<start)throw Error('Patch boundaries missing');
const patch=html.slice(start,end);const flags={};const warnings=[];const log={info:console.info,warn(...a){warnings.push(a.map(String).join(' '));console.warn(...a)},error(...a){warnings.push(a.map(String).join(' '));console.error(...a)}};const compiled=vm.runInNewContext('(function(t){'+patch+';return t})',{window:flags,console:log})(source);
new vm.Script(compiled);const packed=z.gzipSync(Buffer.from(compiled)).toString('base64');
html=html.slice(0,start)+html.slice(end);html=html.replace(original,packed).replaceAll('Alpha 60','2.8 Build 1').replaceAll('2.7.0-alpha60','2.8.0-build1');
fs.writeFileSync(out+'.report.json',JSON.stringify({flags,warnings},null,2));fs.writeFileSync(out,html);fs.writeFileSync(out+'.js',compiled);console.log({flags,sha256:crypto.createHash('sha256').update(compiled).digest('hex')});})().catch(e=>{console.error(e);process.exitCode=1});
