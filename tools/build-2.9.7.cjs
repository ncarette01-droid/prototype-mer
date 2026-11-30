const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.6.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawRigHero('),b=t.indexOf('function drawRigPose(',a);
if(a<0||b<a)throw Error('Rig anchors');
let s=t.slice(a,b);
const old='const ink = "#483b32", skin =';
if(!s.includes(old))throw Error('Ink anchor');
s=s.replace(old,'const cinematicInk = opts?.cinematic ? .66 : 1;\n      const ink = opts?.cinematic ? "#59483c" : "#483b32", skin =');
s=s.replace('c.lineWidth=border*.69;', 'c.lineWidth=border*.69*cinematicInk;');
s=s.replace(/c\.strokeStyle=ink;c\.lineWidth=(\.[0-9]+);/g,'c.strokeStyle=ink;c.lineWidth=$1*cinematicInk;');
const p='path(points); c.closePath(); c.fillStyle=color; c.fill();';
if(!s.includes(p))throw Error('Shape anchor');
s=s.replace(p,`if(opts?.cinematic && points.length>=3){
          c.beginPath();
          for(let i=0;i<points.length;i++){
            const prev=points[(i+points.length-1)%points.length],q=points[i],next=points[(i+1)%points.length];
            const x0=q[0]+(prev[0]-q[0])*.13,y0=q[1]+(prev[1]-q[1])*.13;
            const x1=q[0]+(next[0]-q[0])*.13,y1=q[1]+(next[1]-q[1])*.13;
            if(i===0)c.moveTo(x0,y0);else c.lineTo(x0,y0);
            c.quadraticCurveTo(q[0],q[1],x1,y1);
          }
        }else path(points);
        c.closePath(); c.fillStyle=color; c.fill();`);
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.7.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.6','2.9.7'));
