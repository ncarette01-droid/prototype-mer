const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.8.1.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function edit(name,next,fn){let a=t.indexOf('function '+name+'('),b=t.indexOf('function '+next+'(',a+1);if(a<0||b<a)throw Error(name);let s=t.slice(a,b),v=fn(s);if(v===s)throw Error('No edit '+name);t=t.slice(0,a)+v+t.slice(b);}
edit('drawMineSorties','mineSortiePiece',s=>s.replace('if (REGLAGES.mine.sortieEchelle) {','if (REGLAGES.mine.sortieEchelle && e.ladder === true) {').replace('c.strokeStyle = "#8a7a66";','c.strokeStyle = "#9c876b";').replace('c.lineWidth = 2.6;','c.lineWidth = 3.2;'));
edit('mineSortiePiece','wormSurface',s=>s.replace('dur: REGLAGES.mine.glissement','dur: Math.max(0.22, REGLAGES.mine.glissement)'));
edit('drawMineVignette','mineZoneAmbience',s=>s.replace('rgba(0,0,0,.72)','rgba(0,0,0,.48)').replace('rgba(0,0,0,.3)','rgba(0,0,0,.18)'));
new vm.Script(t);
fs.writeFileSync('Prototype-2.8.2.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')));
