const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.1.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function edit(name,fn){const a=t.indexOf('function '+name+'('),b=t.indexOf('\n    function ',a+1);if(a<0||b<a)throw Error(name);let s=t.slice(a,b),v=fn(s);if(v===s)throw Error('No edit '+name);t=t.slice(0,a)+v+t.slice(b);}
edit('hitMineEnemy',s=>s.replace('m.flash = 0.12;',`m.flash = 0.16;
      if(!D.boss && !m.guardian && !m.under && D.r<16){
        const dx=m.x-foot.x,dy=m.y-foot.y,L=Math.hypot(dx,dy)||1;
        const nx=m.x+dx/L*4,ny=m.y+dy/L*4;
        if(mineMobCanStand(m,D,nx,ny)){m.x=nx;m.y=ny;}
      }
      shake=Math.max(shake,0.055);`));
const old=': REGLAGES.mine.marcheMonstres) *';
if(t.split(old).length!==2)throw Error('movement anchor');
t=t.replace(old,': REGLAGES.mine.marcheMonstres * (D.boss ? 1 : 1.16)) *');
edit('paintMineZoneDecor',s=>s.replace('const glow = [];',`const glow = [];
      // Stable room-specific accents on wall faces; no new obstacles.
      const rooms=mine.map.rooms||[];
      for(const [x,y] of faces){
        const ri=rooms.findIndex(q=>x>=q.x0&&x<=q.x1&&y>=q.y0-1&&y<=q.y1);
        if(ri<0||R()>.26)continue;
        const X=(x+.5)*T,Y=(y+.8)*T,kind=(ri+mine.floor)%3;
        c.save();c.translate(X,Y);
        if(kind===0){
          for(let j=0;j<3;j++){c.strokeStyle="rgba(90,116,69,.65)";c.lineWidth=1.5;c.beginPath();c.moveTo(j*4-4,-T*.35);c.quadraticCurveTo(j*4-8,-2,j*4-2,T*.22);c.stroke();}
        }else if(kind===1){
          for(let j=0;j<3;j++){const h=4+R()*7;c.fillStyle=j%2?"#648d99":"#9cc5cb";c.beginPath();c.moveTo(j*4-7,0);c.lineTo(j*4-5,-h);c.lineTo(j*4-2,-h*.6);c.lineTo(j*4-2,0);c.fill();}
        }else{
          c.fillStyle="#594333";c.fillRect(-T*.3,-T*.22,T*.6,3);c.fillStyle="#987653";c.fillRect(-T*.3,-T*.22,T*.6,1);
        }
        c.restore();
      }`));
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.2.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.1','2.9.2'));
