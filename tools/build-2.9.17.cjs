const fs=require('fs'),z=require('zlib'),vm=require('vm');
const html=fs.readFileSync('Prototype-2.9.16.html','utf8'),m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawRigHero('),b=t.indexOf('function drawRigPose(',a);
if(a<0||b<a)throw Error('rig');
let s=t.slice(a,b);
function rep(x,y){if(s.split(x).length!==2)throw Error(x);s=s.replace(x,y);}
rep('if(opts?.cinematic && points.length>=3){','if(points.length>=3){');
rep('const x0=q[0]+(prev[0]-q[0])*.13,y0=q[1]+(prev[1]-q[1])*.13;','const rounding=opts?.cinematic?.18:.12;\n            const x0=q[0]+(prev[0]-q[0])*rounding,y0=q[1]+(prev[1]-q[1])*rounding;');
rep('const x1=q[0]+(next[0]-q[0])*.13,y1=q[1]+(next[1]-q[1])*.13;','const x1=q[0]+(next[0]-q[0])*rounding,y1=q[1]+(next[1]-q[1])*rounding;');
rep('[[-1.22,-1.65],[-.45,-2.02],[.48,-1.94],[1.25,-1.35],[1.65,-.35],[1.47,len],[-1.62,len],[-1.76,len*.53]]','[[-1.30,-1.05],[-.78,-1.72],[.05,-1.85],[.85,-1.52],[1.42,-.8],[1.61,.12],[1.38,len],[-1.48,len],[-1.62,len*.53]]');
rep('[[-1.85,len-1.28],[1.64,len-1.20],[1.63,len+.38],[-1.85,len+.44]]','[[-1.55,len-1.05],[1.44,len-1.02],[1.40,len+.28],[-1.55,len+.32]]');
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.17.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.16','2.9.17'));
