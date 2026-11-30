const fs=require('fs'),z=require('zlib'),vm=require('vm');
const h=fs.readFileSync('Prototype-2.9.23.html','utf8'),m=h.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('      function head() {',t.indexOf('function drawRigHero(')),b=t.indexOf('      c.save(); c.translate(x,y);',a);
if(a<0||b<a)throw Error('head');
let s=t.slice(a,b);
const i=s.indexOf('        const shade=c.createLinearGradient'),j=s.indexOf('        if(L.band',i);
if(i<0||j<i)throw Error('hair');
s=s.slice(0,i)+`        const extraHair=L.hairStage>=4?1.05:0;
        function lock(draw,light=1){
          const g=c.createLinearGradient(-3.8,-31,2.4,-23+extraHair);
          g.addColorStop(0,hairTone(1.13*light));g.addColorStop(.58,hairTone(light));g.addColorStop(1,hairTone(.70*light));
          c.beginPath();draw();c.closePath();c.fillStyle=g;c.fill();
          c.strokeStyle=hairTone(.60);c.lineWidth=.10;c.stroke();
        }
        // Keep the existing scalp atlas; extend only the nape, not the cheeks.
        if(long){
          if(view==="side"){
            lock(()=>{c.moveTo(-2.2,-30.4);c.bezierCurveTo(-3.6,-30.1,-3.9,-28,-3.45,-26.4);c.bezierCurveTo(-3.9,-25.1,-3.55,-24.4,-4.0,-23.8+extraHair);c.quadraticCurveTo(-3.0,-23.9+extraHair,-2.5,-24.7+extraHair);c.quadraticCurveTo(-1.6,-25.7,-1.65,-27.5);});
            lock(()=>{c.moveTo(-2.8,-28.3);c.bezierCurveTo(-2.5,-26.3,-1.8,-25.4,-2.05,-24.15+extraHair);c.quadraticCurveTo(-1.15,-24.65+extraHair,-1.0,-26.5);c.lineTo(-1.6,-28.8);},1.06);
          }else{
            for(const sign of [-1,1]){
              c.save();c.scale(sign,1);
              lock(()=>{c.moveTo(2.15,-30.4);c.bezierCurveTo(3.55,-29.3,3.8,-27.8,3.55,-26.2);c.quadraticCurveTo(3.8,-25.3,3.3,-24.15+extraHair);c.quadraticCurveTo(2.55,-24.4+extraHair,2.45,-25.3+extraHair*.55);c.quadraticCurveTo(2.0,-26.5,2.15,-28.2);});
              c.restore();
            }
          }
        }
        survivorPiece(c,sheet,view,0,neck,.15,-32,.132);
        if(long&&view==="back"){
          for(let n=0;n<5;n++){
            const x=-2.25+n*1.1,y=-24.55+extraHair+.20*Math.cos(n*1.8);
            lock(()=>{c.moveTo(x-.65,-29.2);c.quadraticCurveTo(x-.83,-26.7,x-.5,y-.5);c.quadraticCurveTo(x-.2,y+.15,x+.25,y);c.quadraticCurveTo(x+.8,-26.4,x+.65,-29.4);},.92+.07*(n%3));
          }
        }
`+s.slice(j);
const k=s.indexOf('        if(L.beard>=2'),l=s.indexOf('        c.restore();\n      }',k);
if(k<0||l<k)throw Error('beard');
s=s.slice(0,k)+`        if(L.beard>=2&&view!=="back"){
          const e=[0,0,.0,.35,.85][Math.min(4,L.beard)],profileView=view==="side";
          const g=c.createLinearGradient(-2,-26.7,1.8,-23+e);
          g.addColorStop(0,hairTone(.91));g.addColorStop(.48,L.hair);g.addColorStop(1,hairTone(.68));
          c.beginPath();
          if(profileView){
            c.moveTo(-.15,-26.55);c.quadraticCurveTo(.35,-25.5,1.45,-25.15);
            c.quadraticCurveTo(2.45,-25.05,3.0,-25.55);
            c.quadraticCurveTo(3.17,-24.8,2.63,-24.22+e);
            c.quadraticCurveTo(2.31,-23.98+e,1.94,-24.08+e);
            c.quadraticCurveTo(1.45,-23.9+e,1.12,-24.28+e*.72);
            c.quadraticCurveTo(.22,-24.6,-.15,-26.55);
          }else{
            c.moveTo(-2.08,-26.45);c.quadraticCurveTo(-1.77,-25.35,-1.1,-25.13);
            c.quadraticCurveTo(0,-24.85,1.1,-25.13);c.quadraticCurveTo(1.77,-25.35,2.08,-26.45);
            c.quadraticCurveTo(2.15,-24.45,1.30,-24.02+e);
            c.quadraticCurveTo(.95,-23.78+e,.62,-23.96+e);
            c.quadraticCurveTo(.14,-23.62+e,-.28,-23.85+e);
            c.quadraticCurveTo(-.8,-23.7+e,-1.3,-24.02+e);c.quadraticCurveTo(-2.15,-24.45,-2.08,-26.45);
          }
          c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=hairTone(.7);c.lineWidth=.09;c.stroke();
          c.save();c.clip();c.lineCap="round";
          for(let n=0;n<9;n++){
            const x=(profileView?.05:-1.9)+n*(profileView?.32:.46);
            const y=-25.45+.13*Math.sin(n*2.6);
            c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+.15,y+.32,x+.07,y+.58+.17*(n%3));
            c.strokeStyle=hairTone(n%3===0?1.25:.72);c.globalAlpha=.35;c.lineWidth=.12;c.stroke();
          }
          c.restore();
        }
`+s.slice(l);
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
const packed=z.gzipSync(Buffer.from(t));if(z.gunzipSync(packed).toString()!==t)throw Error('roundtrip');
fs.writeFileSync('Prototype-2.9.24.html',h.replace(m[1],packed.toString('base64')).replaceAll('2.9.23','2.9.24'));
