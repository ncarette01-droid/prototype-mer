const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.3.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('else if (m.k === "spider" || m.k === "eel" || D.beh === "leap")'),b=t.indexOf('// Épauler avant de tirer.',a);
if(a<0||b<a)throw Error('combat anchors');
let s=t.slice(a,b);
function rep(x,y){if(s.split(x).length!==2)throw Error(x);s=s.replace(x,y);}
rep('m.stT = cd + Math.random();','m.stT = cd + Math.random();\n              m.recoveryUntil=gameTime+.38;');
rep('m.stT = 2.4;','m.stT = 2.4;\n            m.recoveryUntil=gameTime+.55;');
rep('m.stT = 2.2 + Math.random();','m.stT = 2.2 + Math.random();\n              m.recoveryUntil=gameTime+.42;');
rep('m.ann.a = Math.atan2(dy, dx);','if(m.stT > .22) m.ann.a = Math.atan2(dy, dx);');
rep('const heading = turn ?', 'if((m.recoveryUntil||0)>gameTime) spd*=.25;\n          const heading = turn ?');
rep('m.cd <= 0 &&','m.cd <= 0 &&\n          !(m.recoveryUntil>gameTime) &&\n          !["wind","leapWind","swoopWind"].includes(m.st) &&');
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.4.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.3','2.9.4'));
