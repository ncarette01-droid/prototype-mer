const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.8.5.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawMineSorties(c)'),b=t.indexOf('function mineSortiePiece()',a);
if(a<0||b<a)throw Error('Missing exits');
t=t.slice(0,a)+`function drawMineSorties(c) {
 const T=MT_TILE;
 for(const e of mine.map.exits||[]){
 const cx=(e.i+.5)*T,cy=(e.j+.5)*T;
 c.save();c.translate(cx,cy);c.rotate(Math.atan2(e.dy,e.dx));
 const g=c.createLinearGradient(-T*.85,0,T*.9,0);
 g.addColorStop(0,"rgba(35,29,24,0)");g.addColorStop(.45,"#302a25");g.addColorStop(1,"#0c1012");
 c.fillStyle=g;c.beginPath();c.moveTo(-T*.85,-T*.35);
 c.bezierCurveTo(-T*.4,-T*.46,T*.05,-T*.65,T*.9,-T*.54);
 c.lineTo(T*.9,T*.54);c.bezierCurveTo(T*.1,T*.67,-T*.4,T*.45,-T*.85,T*.35);c.closePath();c.fill();
 for(const side of [-1,1]){
 c.beginPath();c.moveTo(-T*.42,side*T*.48);
 c.quadraticCurveTo(-T*.08,side*T*.73,T*.24,side*T*.62);
 c.quadraticCurveTo(T*.66,side*T*.76,T*.94,side*T*.55);
 c.strokeStyle="#292a28";c.lineWidth=T*.18;c.lineCap="round";c.stroke();
 c.strokeStyle="#69665b";c.lineWidth=T*.065;c.stroke();
 }
 if(sortieFermee(e)){c.strokeStyle="#6a5140";c.lineWidth=T*.09;for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(T*.25,j*T*.19);c.lineTo(T*.65,j*T*.19);c.stroke();}}
 c.restore();lanterneDeSortie(c,e);
 }
}
`+t.slice(b);
function rep(a,b){if(t.split(a).length!==2)throw Error(a);t=t.replace(a,b);}
rep('if (!E || mine.slide) return;','if (!E || mine.slide || gameTime < (mine.passageUntil || 0)) return;');
rep('mine.room = mine.map.rooms[e.to];','mine.room = mine.map.rooms[e.to];\n      mine.passageUntil=gameTime+0.35;');
rep('popText(foot.x, foot.y - 30, "Sortie fermée : vaincs les créatures", "255,140,110");','');
new vm.Script(t);
fs.writeFileSync('Prototype-2.8.6.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.8.5','2.8.6'));
