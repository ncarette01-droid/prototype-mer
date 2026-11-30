const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.8.9.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawMineSorties(c)'),b=t.indexOf('function mineSortiePiece()',a);
if(a<0||b<a)throw Error('Missing tunnel renderer');
let s=t.slice(a,b);
function rep(x,y){if(s.split(x).length!==2)throw Error('Missing '+x);s=s.replace(x,y);}
rep('c.restore();lanterneDeSortie(c,e);',`if(!sortieFermee(e)){
 for(const side of [-1,1]){
 const lx=-T*.28,ly=side*T*.56;
 const glow=c.createRadialGradient(lx,ly,0,lx,ly,T*.58);
 glow.addColorStop(0,"rgba(255,195,105,.24)");
 glow.addColorStop(1,"rgba(255,195,105,0)");
 c.fillStyle=glow;c.fillRect(lx-T*.58,ly-T*.58,T*1.16,T*1.16);
 c.fillStyle="#44382c";c.fillRect(lx-T*.075,ly-T*.12,T*.15,T*.24);
 c.fillStyle="#e9b86d";c.fillRect(lx-T*.035,ly-T*.075,T*.07,T*.15);
 }
 }
 c.restore();`);
rep('c.strokeStyle="#69665b";c.lineWidth=T*.065;c.stroke();','c.strokeStyle="#777064";c.lineWidth=T*.045;c.stroke();');
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.0.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.8.9','2.9.0'));
