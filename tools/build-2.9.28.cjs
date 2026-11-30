const fs=require('fs'),z=require('zlib'),vm=require('vm');
const h=fs.readFileSync('Prototype-2.9.27.html','utf8'),m=h.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf("    const n=view==='side'?5:7;",t.indexOf('function drawAtlasGroom(')),b=t.indexOf('    c.restore();',a);
if(a<0||b<a)throw Error('lock anchors');
t=t.slice(0,a)+"    const n=view==='side'?5:7;\n    for(let k=0;k<n;k++){\n      const x=3+k*(view==='side'?5.0:7.7),v=(k%3)-1;\n      const end=54+e+v*3, mid=x+((k%2)?2:-2), start=x+4+v*1.6;\n      const d='M '+start+' 3 C '+(x-8)+' 13 '+(x-4)+' 23 '+(mid+1)+' 30 C '+(mid+6)+' 39 '+(x-5)+' 48 '+(x-3)+' '+(end-5)+' Q '+(x-3)+' '+end+' '+(x+2)+' '+(end+2)+' C '+(x+10)+' '+(end-8)+' '+(mid+1)+' 47 '+(mid+7)+' 36 C '+(mid+12)+' 24 '+(x+3)+' 16 '+start+' 3 Z';\n      const lg=c.createLinearGradient(x-5,24,x+9,27);\n      lg.addColorStop(0,tone(.65));lg.addColorStop(.28,tone(.97));lg.addColorStop(.49,tone(1.25));lg.addColorStop(.69,tone(1.04));lg.addColorStop(1,tone(.73));\n      form(d,lg,tone(.72),.65);\n      line('M '+(start-1)+' 8 C '+(x-5)+' 16 '+(x+1)+' 25 '+(mid+3)+' 32',tone(1.34),.75);\n    }\n"+t.slice(b);
new vm.Script(t);
const packed=z.gzipSync(Buffer.from(t));if(z.gunzipSync(packed).toString()!==t)throw Error('roundtrip');
fs.writeFileSync('Prototype-2.9.28.html',h.replace(m[1],packed.toString('base64')).replaceAll('2.9.27','2.9.28'));
