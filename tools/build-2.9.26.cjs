const fs=require('fs'),z=require('zlib'),vm=require('vm');
const h=fs.readFileSync('Prototype-2.9.25.html','utf8'),m=h.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawRigHero('),b=t.indexOf('function drawRigPose(',a);
if(a<0||b<a)throw Error('rig');
let s=t.slice(a,b);
function rep(x,y){if(s.split(x).length!==2)throw Error(x);s=s.replace(x,y);}
rep('shape([[-1.53-side*.42,-24.25+lift],[1.48-side*.42,-24.25+lift],[1.45-side*.22,-22.6+lift],[side*.12,-21.9+lift],[-1.43,-22.55+lift]],L.ear,.48);',`// Neck overlaps the skull under every view, sharing the face material.
        const nx=side*(-.62+(walking?.22*weight:0));
        c.save();c.translate(nx,lift);
        const ng=c.createLinearGradient(-1.3,-25.5,1.3,-22);
        ng.addColorStop(0,rigShade(skin,.16));ng.addColorStop(.55,skin);ng.addColorStop(1,rigShade(skin,-.08));
        c.beginPath();c.moveTo(-1.12,-26.05);c.quadraticCurveTo(-1.05,-24.4,-1.34,-23.25);
        c.quadraticCurveTo(-.75,-22.67,0,-22.28);c.quadraticCurveTo(.75,-22.67,1.34,-23.25);
        c.quadraticCurveTo(1.05,-24.4,1.12,-26.05);c.closePath();c.fillStyle=ng;c.fill();
        c.strokeStyle=ink;c.lineWidth=.14;
        c.beginPath();c.moveTo(-1.12,-25.4);c.quadraticCurveTo(-1.05,-24.4,-1.34,-23.25);c.quadraticCurveTo(-.75,-22.67,0,-22.28);c.quadraticCurveTo(.75,-22.67,1.34,-23.25);c.quadraticCurveTo(1.05,-24.4,1.12,-25.4);c.stroke();
        c.restore();`);
rep('c.quadraticCurveTo(2.87,-26.9,1.85,-25.65);c.quadraticCurveTo(.8,-24.65,0,-24.62);c.quadraticCurveTo(-.8,-24.65,-1.85,-25.65);c.quadraticCurveTo(-2.87,-26.9,-2.7,-29.05);','c.quadraticCurveTo(2.82,-26.8,1.96,-25.72);c.quadraticCurveTo(1.42,-24.87,.69,-24.76);c.quadraticCurveTo(0,-24.63,-.69,-24.76);c.quadraticCurveTo(-1.42,-24.87,-1.96,-25.72);c.quadraticCurveTo(-2.82,-26.8,-2.7,-29.05);');
rep('const n=hs===1?3:5;','const n=hs===1?4:6;');
rep('stroke(tone(hc,k%2?1.25:1.41),.14,()=>{c.moveTo(x*.72,-31.9);c.quadraticCurveTo(x-.35,-31.05,x+.18,-30.65);});','stroke(tone(hc,k%2?1.17:1.28),.16,()=>{c.moveTo(x*.72,-31.9);c.bezierCurveTo(x-.35,-31.65,x-.55,-31.0,x+.18,-30.65);});');
rep('stroke(tone(sc,.68),.15,()=>{c.moveTo(.12,-28.1);c.quadraticCurveTo(.68,-27.2,.27,-26.97);c.quadraticCurveTo(.04,-26.85,-.22,-27.02);});','stroke(tone(sc,.67),.15,()=>{c.moveTo(.12,-28.3);c.quadraticCurveTo(.61,-27.6,.59,-27.2);c.quadraticCurveTo(.41,-26.94,.04,-26.99);});');
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
const packed=z.gzipSync(Buffer.from(t));if(z.gunzipSync(packed).toString()!==t)throw Error('roundtrip');
fs.writeFileSync('Prototype-2.9.26.html',h.replace(m[1],packed.toString('base64')).replaceAll('2.9.25','2.9.26'));
