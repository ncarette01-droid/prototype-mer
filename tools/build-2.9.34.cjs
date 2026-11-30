const fs=require('fs'),z=require('zlib'),vm=require('vm');
const old=fs.readFileSync('Prototype-2.9.32.html','utf8');
const candidate=fs.readFileSync('Prototype-2.9.33.html','utf8');
const extract=h=>h.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/)[1];
const base=z.gunzipSync(Buffer.from(extract(old),'base64')).toString();
let t=z.gunzipSync(Buffer.from(extract(candidate),'base64')).toString();
const start='        const handed=sign>0?1:-1;',end='        if (shirt) {';
function range(s){const p=s.indexOf('function arm(i)',s.indexOf('function drawRigHero('));const a=s.indexOf(start,p),b=s.indexOf(end,a);if(p<0||a<0||b<a)throw Error('arm anchors');return [a,b];}
const [a,b]=range(t),[x,y]=range(base);
t=t.slice(0,a)+base.slice(x,y)+t.slice(b);
if(t!==base)throw Error('Rollback does not match verified previous engine');
new vm.Script(t);
const output=old.replaceAll('2.9.32','2.9.34');
if(extract(output)!==extract(old))throw Error('Packed engine changed');
fs.writeFileSync('Prototype-2.9.34.html',output);
console.log('Exact 2.9.32 engine restored; no other changes');
