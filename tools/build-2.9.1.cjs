const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.0.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawMineSorties(c)'),b=t.indexOf('function mineSortiePiece()',a);
if(a<0||b<a)throw Error('Missing renderer');
let s=t.slice(a,b);
function rep(x,y){if(s.split(x).length!==2)throw Error(x);s=s.replace(x,y);}
rep('g.addColorStop(.45,"#302a25");g.addColorStop(1,"#0c1012");','g.addColorStop(.45,"rgba(58,49,39,.32)");g.addColorStop(1,"rgba(28,30,29,.48)");');
rep('for(const side of [-1,1]){\n c.beginPath();',`for(let j=0;j<12;j++){
 const u=Math.sin((e.i*73+e.j*31+j*19)*12.9898)*43758.5453;
 const f=u-Math.floor(u),x=(-.7+j*.14)*T,y=(f-.5)*T*.65;
 c.fillStyle=j%3===0?"rgba(163,143,109,.26)":"rgba(32,29,25,.28)";
 c.beginPath();c.ellipse(x,y,T*(.025+f*.045),T*.022,f*3,0,Math.PI*2);c.fill();
 }
 for(const side of [-1,1]){
 for(let j=0;j<5;j++){
 const x=(-.48+j*.32)*T,y=side*T*(.63+.06*Math.sin(j*2+e.i));
 const rg=c.createRadialGradient(x-T*.04,y-T*.04,0,x,y,T*.23);
 rg.addColorStop(0,"#77786c");rg.addColorStop(.55,"#50554f");rg.addColorStop(1,"#303631");
 c.fillStyle=rg;c.beginPath();c.moveTo(x-T*.18,y);
 c.bezierCurveTo(x-T*.22,y-T*.13,x+T*.08,y-T*.22,x+T*.18,y-T*.08);
 c.bezierCurveTo(x+T*.25,y+T*.12,x-T*.08,y+T*.18,x-T*.18,y);c.fill();
 }
 c.beginPath();`);
rep('c.strokeStyle="#292a28";c.lineWidth=T*.18;','c.strokeStyle="rgba(41,42,40,.65)";c.lineWidth=T*.09;');
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.1.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.0','2.9.1'));
