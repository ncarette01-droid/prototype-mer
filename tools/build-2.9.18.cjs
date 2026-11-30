const fs=require('fs'),z=require('zlib'),vm=require('vm');
const html=fs.readFileSync('Prototype-2.9.17.html','utf8'),m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawRigHero('),b=t.indexOf('function drawRigPose(',a);
if(a<0||b<a)throw Error('rig');
let s=t.slice(a,b);
function rep(x,y){if(s.split(x).length!==2)throw Error(x);s=s.replace(x,y);}
rep('const walking = moving && !opts?.arms;','const walking = moving && !opts?.arms;\n      const upright = !moving && !opts?.cinematic && !opts?.arms;');
rep('c.rotate(walking ? .045*side*weight*Math.sin(phase) : .008*Math.sin(gameTime*3.2));','c.rotate(walking ? .045*side*weight*Math.sin(phase) : upright ? 0 : .008*Math.sin(gameTime*3.2));');
rep('c.translate(side*.38,lift);','c.translate(side*(upright ? -.12 : .38),lift);');
rep('knee = (hip + foot) / 2 + side * .65,','knee = (hip + foot) / 2 + side * (upright ? .28 : .65),');
rep('const shoulder=[sh,-20.65+lift+.22*reach];','const shoulder=[sh-(upright?side*.18:0),-20.65+lift+.22*reach];');
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.18.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.17','2.9.18'));
