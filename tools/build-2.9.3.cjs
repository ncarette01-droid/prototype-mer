const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.2.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function rep(a,b){if(t.split(a).length!==2)throw Error('Anchor '+a);t=t.replace(a,b);}
rep('m.flash = 0.16;','m.flash = 0.19;');
rep('const nx=m.x+dx/L*4,ny=m.y+dy/L*4;', 'const nx=m.x+dx/L*6,ny=m.y+dy/L*6;');
rep('shake=Math.max(shake,0.055);','shake=Math.max(shake,0.065);');
rep('REGLAGES.mine.marcheMonstres * (D.boss ? 1 : 1.16)', 'REGLAGES.mine.marcheMonstres * (D.boss ? 1 : (m.flash>0 ? .72 : 1.16))');
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.3.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.2','2.9.3'));
