const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.8.8.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function rep(a,b){if(t.split(a).length!==2)throw Error('Anchor count '+(t.split(a).length-1)+': '+a);t=t.replace(a,b);}
rep('        exits.push(\n          { i: oa[0]',`        for(let x=oa[0],y=oa[1],n=0;n<200;n++){
          carve(x,y,1);
          if(x===ob[0]&&y===ob[1])break;
          x+=Math.sign(ob[0]-x);y+=Math.sign(ob[1]-y);
        }
        exits.push(
          { i: oa[0]`);
const a=t.indexOf('function mineSortiePiece() {');
const b=a<0?-1:t.indexOf('function wormSurface(',a+1);
console.log('Transition anchors',a,b);
if(a<0||b<a)throw Error('transition');
t=t.slice(0,a)+`function mineSortiePiece() {
      const T=MT_TILE, rooms=mine.map.rooms;
      if(!rooms)return;
      const r=rooms.find(q=>foot.x/T>=q.x0&&foot.x/T<q.x1+1&&foot.y/T>=q.y0&&foot.y/T<q.y1+1);
      if(r)mine.room=r;
    }
`+t.slice(b);
rep('          const r = cur;','          const r = null;');
rep('      for (const rk of mine.rocks) if (Math.hypot(rk.x - x, rk.y - y) < r + 8) return true;',`      for(const e of mine.map.exits||[]){
        if(!sortieFermee(e))continue;
        const dx=x-(e.i+.5)*MT_TILE,dy=y-(e.j+.5)*MT_TILE;
        if(Math.abs(dx*e.dx+dy*e.dy)<r+MT_TILE*.5 && Math.abs(dx*e.dy-dy*e.dx)<r+MT_TILE*1.5)return true;
      }
      for (const rk of mine.rocks) if (Math.hypot(rk.x - x, rk.y - y) < r + 8) return true;`);
t=t.replace('for (const e of mine.map.exits || []) if (e.from === ri && !sortieFermee(e)) flecheSortie(ctx, e);','// No navigation arrows.');
new vm.Script(t);
fs.writeFileSync('Prototype-2.8.9.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.8.8','2.8.9'));
