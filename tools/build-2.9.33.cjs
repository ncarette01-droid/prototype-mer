const fs=require('fs'),z=require('zlib'),vm=require('vm');
const h=fs.readFileSync('Prototype-2.9.32.html','utf8'),m=h.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawRigHero('),b=t.indexOf('function drawRigPose(',a);if(a<0||b<a)throw Error('rig');
let s=t.slice(a,b);
const old='        const handed=sign>0?1:-1;\n        survivorPiece(c,sheet,"forearm",elbow[0],elbow[1]-.38,hand[0],hand[1]+.60,.101,handed);';
if(s.split(old).length!==2)throw Error('forearm anchor');
const hand="        const handed=sign>0?1:-1;\n        // The wrist and grip retain the original IK target; only the skin geometry changes.\n        const ex=elbow[0],ey=elbow[1]-.38,hx=hand[0],hy=hand[1];\n        const dx=hx-ex,dy=hy-ey,lenArm=Math.max(.15,Math.hypot(dx,dy));\n        c.save();c.translate(ex,ey);c.rotate(Math.atan2(dy,dx)-Math.PI/2);c.scale(handed,1);\n        const flesh=c.createLinearGradient(-1.35,0,1.35,0);\n        flesh.addColorStop(0,rigShade(skin,-.18));flesh.addColorStop(.42,skin);flesh.addColorStop(.68,rigShade(skin,.12));flesh.addColorStop(1,rigShade(skin,-.12));\n        const wrist=Math.max(.12,lenArm-.63);\n        c.beginPath();c.moveTo(-1.24,-.34);c.quadraticCurveTo(-1.36,lenArm*.29,-.89,wrist-.18);c.quadraticCurveTo(-.78,wrist+.04,-.82,wrist+.35);\n        c.lineTo(.79,wrist+.35);c.quadraticCurveTo(.69,wrist-.09,.92,wrist-.35);c.quadraticCurveTo(1.34,lenArm*.32,1.24,-.34);\n        c.closePath();c.fillStyle=flesh;c.fill();\n        c.beginPath();c.moveTo(-1.24,-.34);c.quadraticCurveTo(-1.36,lenArm*.29,-.89,wrist-.18);c.quadraticCurveTo(-.78,wrist+.04,-.82,wrist+.35);\n        c.moveTo(.79,wrist+.35);c.quadraticCurveTo(.69,wrist-.09,.92,wrist-.35);c.quadraticCurveTo(1.34,lenArm*.32,1.24,-.34);\n        c.strokeStyle=rigShade(skin,-.40);c.lineWidth=.21;c.stroke();\n        c.translate(0,lenArm);\n        c.beginPath();c.moveTo(-.75,-.78);c.quadraticCurveTo(-1.06,-.25,-1.04,.28);c.quadraticCurveTo(-1.01,1.04,-.43,1.26);c.quadraticCurveTo(.05,1.52,.62,1.20);c.quadraticCurveTo(1.13,.97,1.09,.38);c.quadraticCurveTo(1.11,-.18,.76,-.38);c.quadraticCurveTo(.78,-.60,.65,-.78);c.closePath();\n        c.fillStyle=flesh;c.fill();c.strokeStyle=rigShade(skin,-.40);c.lineWidth=.19;c.stroke();\n        c.beginPath();c.moveTo(.78,-.23);c.quadraticCurveTo(.29,-.19,.25,.35);c.quadraticCurveTo(.29,.61,.55,.57);c.strokeStyle=rigShade(skin,-.28);c.lineWidth=.14;c.stroke();\n        for(let k=0;k<3;k++){const x=-.58+k*.31;c.beginPath();c.moveTo(x,.91);c.quadraticCurveTo(x+.03,1.03,x+.11,1.09);c.strokeStyle=rigShade(skin,-.23);c.lineWidth=.09;c.stroke();}\n        c.restore();\n";
s=s.replace(old,hand);
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
// Test geometry across idle, moving and extreme target angles, including collapsed length.
let depth=0;
const grad={addColorStop(){}};
const c=new Proxy({save(){depth++},restore(){if(--depth<0)throw Error('restore')},createLinearGradient(){return grad}},{get(o,k){if(k in o)return o[k];return (...v)=>{if(v.some(x=>typeof x==='number'&&!Number.isFinite(x)))throw Error('nonfinite '+String(k));};}});
const f=vm.runInNewContext('(function(c,sign,elbow,hand,skin,rigShade){'+hand+'})');
for(const sign of [-1,1])for(let i=0;i<32;i++)for(const r of [0,1,4,8]){
f(c,sign,[0,0],[r*Math.cos(i*Math.PI/16),r*Math.sin(i*Math.PI/16)],'#dda98b',x=>x);
if(depth!==0)throw Error('canvas state');
}
console.log('256 arm geometry cases passed');
const packed=z.gzipSync(Buffer.from(t));if(z.gunzipSync(packed).toString()!==t)throw Error('roundtrip');
fs.writeFileSync('Prototype-2.9.33.html',h.replace(m[1],packed.toString('base64')).replaceAll('2.9.32','2.9.33'));
