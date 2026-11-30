const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.8.8.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function rep(a,b){if(t.split(a).length!==2)throw Error(a);t=t.replace(a,b);}
rep('        exits.push(\n',`        // Connect both room mouths with a three-tile walkable corridor.
        for(let x=oa[0],y=oa[1],n=0;n<200;n++){
          for(let k=-1;k<=1;k++){
            const xx=x+dy*k,yy=y+dx*k;
            if(xx>0&&yy>0&&xx<C-1&&yy<g.length-1)g[yy][xx]=0;
          }
          if(x===ob[0]&&y===ob[1])break;
          x+=Math.sign(ob[0]-x);y+=Math.sign(ob[1]-y);
        }
        exits.push(
`);
const a=t.indexOf('    function mineSortiePiece() {'),b=t.indexOf('    function wormSurface(',a);
if(a<0||b<a)throw Error('transition');
t=t.slice(0,a)+`    function mineSortiePiece() {
      const T=MT_TILE, rooms=mine.map.rooms;
      if(!rooms)return;
      const r=rooms.find(q=>foot.x/T>=q.x0&&foot.x/T<q.x1+1&&foot.y/T>=q.y0&&foot.y/T<q.y1+1);
      if(r)mine.room=r;
    }
`+t.slice(b);
rep('      if (mine.room && mine.map.rooms && !mine.slide) {\n        const ri = mine.map.rooms.indexOf(mine.room);','      if (false && mine.room && mine.map.rooms && !mine.slide) {\n        const ri = mine.map.rooms.indexOf(mine.room);');
rep('          const r = cur;','          const r = null;');
new vm.Script(t);
fs.writeFileSync('Prototype-2.8.9.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.8.8','2.8.9'));
