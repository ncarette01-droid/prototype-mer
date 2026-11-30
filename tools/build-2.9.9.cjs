const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.8.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function rep(a,b){if(t.split(a).length!==2)throw Error('Anchor '+a);t=t.replace(a,b);}
rep("L.basePants?fabric(far?'#514338':'#71604b',far?'#70604b':'#9a8668','#392e26',hip-2,hip+2):L.pants||skin","L.basePants?fabric(opts?.cinematic?(far?'#39434d':'#505e6a'):(far?'#514338':'#71604b'),opts?.cinematic?'#82909a':(far?'#70604b':'#9a8668'),opts?.cinematic?'#29323a':'#392e26',hip-2,hip+2):L.pants||skin");
const a=t.indexOf('function drawOriginDawn('),b=t.indexOf('function showOriginIntro()',a);
if(a<0||b<a)throw Error('Dawn');
let s=t.slice(a,b);
const start=s.indexOf('      g.save();\n      if (wash > 0) {\n        const above'),end=s.indexOf('      if (!preview && release < 1)',start);
if(start<0||end<start)throw Error('Water layers');
s=s.slice(0,start)+`      g.save();
      const above = new Path2D(crest);
      above.lineTo(endX, ay - 200);
      above.lineTo(startX, ay - 200);
      above.closePath();
      const below = new Path2D(crest);
      below.lineTo(endX, ay + 200);
      below.lineTo(startX, ay + 200);
      below.closePath();
      function actor(){
        g.save();g.translate(ax,ay);
        if(preview)preview(g,0,0,2.48);
        else drawOriginActor(g,0,0,2.48,pose);
        g.restore();
      }
      if(wash>0){
        g.save();g.clip(below);g.globalAlpha=1-wash*.68;actor();g.restore();
      }
      if (landing > 0.78)
        adventurerLine(g, "#c4a16e", 1, () => {
          g.moveTo(ropeX - 21, ropeY - 3);
          g.quadraticCurveTo(ropeX - 12, ropeY + 2, ropeX, ropeY + 3);
        });
      g.save();if(wash>0)g.clip(above);
      drawDriftTimber(g, ropeX + 4.5, ropeY, 1.12);
      actor();g.restore();
`+s.slice(end);
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.9.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.8','2.9.9'));
