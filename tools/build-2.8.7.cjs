const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.8.6.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function edit(name,fn){const a=t.indexOf('function '+name+'('),b=t.indexOf('\n    function ',a+1);if(a<0||b<a)throw Error(name);const s=t.slice(a,b),v=fn(s);if(v===s)throw Error('No edit '+name);t=t.slice(0,a)+v+t.slice(b);}
edit('buildMineForeground',s=>s.replace('lo = 0.3','lo = 0.65').replace('h = 10 + R() * (R() < 0.3 ? 95 : 26)','h = 8 + R() * (R() < 0.22 ? 62 : 22)').replace('ct.quadraticCurveTo(x - w * 0.4, h * 0.5, x, h);','ct.bezierCurveTo(x-w*.75,h*.25,x-w*.18,h*.98,x,h);').replace('ct.quadraticCurveTo(x + w * 0.4, h * 0.5, x + w, 0);','ct.bezierCurveTo(x+w*.22,h*.96,x+w*.35,h*.23,x+w,0);'));
edit('drawMineWallLips',s=>s.replace('c.lineTo(xx, E + 2 + j);','c.quadraticCurveTo(xx+T/8,E+1+j*.6,xx,E+2+j);').replace('lg.addColorStop(0.6, RC.dark);','lg.addColorStop(0.6, RC.dark + "aa");'));
new vm.Script(t);
fs.writeFileSync('Prototype-2.8.7.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.8.6','2.8.7'));
