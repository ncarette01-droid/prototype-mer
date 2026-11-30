const fs=require('fs'),z=require('zlib'),vm=require('vm');
const html=fs.readFileSync('Prototype-2.9.15.html','utf8'),m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('      function head() {',t.indexOf('function drawRigHero(')),b=t.indexOf('      c.save(); c.translate(x,y);',a);
if(a<0||b<a)throw Error('head');
let s=t.slice(a,b);
const i=s.indexOf('        if(L.hairStage>=3)'),j=s.indexOf('        if(L.band',i);
s=s.slice(0,i)+`        const long=L.hairStage>=3, len=L.hairStage===3?1.5:3.1;
        const shade=c.createLinearGradient(-3.4,-31,3,-23+len);
        shade.addColorStop(0,L.hair);shade.addColorStop(.55,L.hair);shade.addColorStop(1,"#30271f");
        function hairPath(draw){c.beginPath();draw();c.closePath();c.fillStyle=shade;c.fill();c.strokeStyle="rgba(40,29,23,.65)";c.lineWidth=.16;c.stroke();}
        if(long){
          if(view==="side")hairPath(()=>{c.moveTo(.4,-31.6);c.bezierCurveTo(-3.9,-32,-4.2,-28.3,-3.6,-26);c.quadraticCurveTo(-3.7,-23,-2.9,-22.9+len);c.quadraticCurveTo(-2.2,-23.7+len,-1.3,-23+len);c.quadraticCurveTo(-1.9,-26,-.8,-28);c.lineTo(.4,-31.6);});
          else hairPath(()=>{c.moveTo(0,-32);c.bezierCurveTo(-3.6,-32,-3.8,-29,-3.5,-26);c.quadraticCurveTo(-3.9,-23,-3.2,-23+len);c.quadraticCurveTo(0,-22+len,3.2,-23+len);c.quadraticCurveTo(3.9,-23,3.5,-26);c.bezierCurveTo(3.8,-29,3.6,-32,0,-32);});
        }
        survivorPiece(c,sheet,view,0,neck,.15,-32,.132);
        if(long && view==="back")hairPath(()=>{c.moveTo(-2.8,-30);c.quadraticCurveTo(0,-31,2.8,-30);c.bezierCurveTo(3.5,-27,3.4,-24,2.8,-23+len);c.quadraticCurveTo(0,-22+len,-2.8,-23+len);c.bezierCurveTo(-3.4,-24,-3.5,-27,-2.8,-30);});
`+s.slice(j);
const k=s.indexOf('        if(L.beard>=2'),l=s.indexOf('        c.restore();\n      }',k);
s=s.slice(0,k)+`        if(L.beard>=2 && view!=="back"){
          const extra=.48*(L.beard-2);
          c.beginPath();
          if(view==="side"){c.moveTo(-.55,-27.1);c.quadraticCurveTo(.1,-25.5,1.3,-25.1);c.quadraticCurveTo(2.5,-25.15,3.05,-25.55);c.quadraticCurveTo(3.35,-24.3,2.25,-23.8+extra);c.quadraticCurveTo(.7,-23.5+extra,-.55,-25.2);}
          else {c.moveTo(-2.45,-27);c.quadraticCurveTo(-2.1,-25.4,-1.15,-25.1);c.quadraticCurveTo(0,-24.6,1.15,-25.1);c.quadraticCurveTo(2.1,-25.4,2.45,-27);c.quadraticCurveTo(2.8,-24.4,1.4,-23.7+extra);c.quadraticCurveTo(0,-23.1+extra,-1.4,-23.7+extra);c.quadraticCurveTo(-2.8,-24.4,-2.45,-27);}
          c.closePath();c.fillStyle=L.hair;c.fill();c.strokeStyle="rgba(40,29,23,.65)";c.lineWidth=.14;c.stroke();
        }
`+s.slice(l);
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.16.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.15','2.9.16'));
