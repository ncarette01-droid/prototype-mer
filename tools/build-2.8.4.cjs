const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.8.3.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function rep(a,b){if(t.split(a).length!==2)throw Error('Anchor '+a);t=t.replace(a,b);}
rep('if(isMainMine() && floor===1) opts={...opts,pieces:1};','if(isMainMine() && floor===1) opts={...opts,pieces:3};');
rep('mine.ladder = null;\n      mine.broke = 0;',`mine.ladder = null;
      if(isMainMine() && !mine.map.dungeon && floor < mineMaxFloor()){
        const r=mine.rocks.find(q=>q.lad);
        if(r){mine.ladder={x:r.x,y:r.y};mine.rocks.splice(mine.rocks.indexOf(r),1);}
      }
      mine.hudSince=gameTime;
      mine.broke = 0;`);
rep('const w = Math.max(150, c.measureText(tx).width + 24);','const w = 132;');
rep('c.roundRect(x0, y0, w, 62, 12);','c.roundRect(x0, y0, w, mine.air<99?44:32, 8);');
rep('c.fillText(tx, x0 + 12, y0 + 15);','c.fillText("Étage "+mine.floor, x0 + 8, y0 + 9);');
rep('bar(y0 + 30, mine.php, "#e8503a", "PV");','bar(y0 + 19, mine.php, "#e8503a", "PV");');
rep('bar(y0 + 46, mine.air,','if(mine.air<99) bar(y0 + 32, mine.air,');
rep('if (mine.floor < mineMaxFloor()) {\n        const ob =','if (mine.floor < mineMaxFloor() && gameTime-(mine.hudSince??gameTime)<5) {\n        const ob =');
rep('Objectif : trouve l’échelle cachée sous un rocher','Explore les galeries');
rep('c.globalAlpha = (0.13 + 0.05 * Math.sin(gameTime * 0.4 + m.ph)) * Z.mk;','c.globalAlpha = (0.055 + 0.025 * Math.sin(gameTime * 0.4 + m.ph)) * Z.mk;');
const a=t.indexOf('function drawMineRock(c, rk)'),b=t.indexOf('function drawMineLadder(',a);
if(a<0||b<a)throw Error('rock');
let s=t.slice(a,b);
const old='pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));';
if(!s.includes(old))throw Error('rock outline');
s=s.replaceAll(old,`for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],r=pts[(i+pts.length-1)%pts.length];if(!i)c.moveTo((r[0]+p[0])/2,(r[1]+p[1])/2);c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);}`);
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
html=html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.8 Build 1','2.8.4').replaceAll('2.8.0-build1','2.8.4');
fs.writeFileSync('Prototype-2.8.4.html',html);
