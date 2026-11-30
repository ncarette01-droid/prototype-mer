const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.13.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function rep(a,b){if(t.split(a).length!==2)throw Error(a);t=t.replace(a,b);}
rep('const len=L.hairStage===3?4.1:6.4;','const len=L.hairStage===3?5.4:8.1;');
rep('[-2.6,-1.65,-.65,.45,1.5,2.5]','[-3.35,-2.35,-1.35,1.35,2.35,3.35]');
rep('lock(v,-29.2,.65,len+(i%3)*.35,hairWind+Math.sin(i*2)*.35)','lock(v,-29.2,.78,len+(i%3)*.55,hairWind+Math.sign(v)*.65+Math.sin(i*2)*.35)');
rep('len=[0,0,.7,1.6,2.7][Math.min(4,L.beard)]','len=[0,0,.65,2.1,4.2][Math.min(4,L.beard)]');
rep('c.bezierCurveTo(cx+w,y+len*.65,cx+w*.48,y+len+.6,cx+.12,y+len+.85);','c.bezierCurveTo(cx+w*.92,y+len*.38,cx+w*.42,y+len*.9,cx+.12,y+len+.85);');
rep('c.bezierCurveTo(cx-w*.65,y+len+.55,cx-w,y+len*.45,cx-w,y-.65);','c.bezierCurveTo(cx-w*.42,y+len*.95,cx-w*.9,y+len*.38,cx-w,y-.65);');
new vm.Script(t);fs.writeFileSync('Prototype-2.9.14.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.13','2.9.14'));