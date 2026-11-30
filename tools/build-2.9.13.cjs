const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.12.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawRigHero('),b=t.indexOf('function drawRigPose(',a);
let s=t.slice(a,b);
const h=s.indexOf('        if(L.hairStage>=3) {'),j=s.indexOf('        survivorPiece(c,sheet,view',h);
if(h<0||j<h)throw Error('Hair anchor');
s=s.slice(0,h)+`        const hairWind=walking?Math.sin(phase-.6)*.22*weight:Math.sin(gameTime*1.7)*.09;
        function lock(x,y,w,len,bend){
          const gr=c.createLinearGradient(x-w,y,x+w,y+len);
          gr.addColorStop(0,rigShade(L.hair,-.35));gr.addColorStop(.45,rigShade(L.hair,.18));gr.addColorStop(1,rigShade(L.hair,-.18));
          c.beginPath();c.moveTo(x-w,y);c.bezierCurveTo(x-w*1.25,y+len*.35,x+bend-w,y+len*.72,x+bend,y+len);
          c.bezierCurveTo(x+bend+w*.65,y+len*.8,x+w,y+len*.32,x+w,y);c.closePath();c.fillStyle=gr;c.fill();
          c.strokeStyle=rigShade(L.hair,-.35);c.lineWidth=.12;c.stroke();
          c.beginPath();c.moveTo(x-.18,y+.4);c.quadraticCurveTo(x-.45,y+len*.55,x+bend-.08,y+len*.86);c.strokeStyle=rigShade(L.hair,.28);c.lineWidth=.11;c.stroke();
        }
        if(L.hairStage>=3){
          const len=L.hairStage===3?4.1:6.4;
          const xs=view==="side"?[-2.8,-2.05,-1.25]:[-2.6,-1.65,-.65,.45,1.5,2.5];
          xs.forEach((v,i)=>lock(v,-29.2,.65,len+(i%3)*.35,hairWind+Math.sin(i*2)*.35));
        }
`+s.slice(j);
const k=s.indexOf('        if(L.beard>=2 && view!=="back"){'),l=s.indexOf('        c.restore();\n      }',k);
if(k<0||l<k)throw Error('Beard anchor');
s=s.slice(0,k)+`        if(L.beard>=2 && view!=="back"){
          const cx=view==="side"?1.25:0, w=view==="side"?1.65:2.25, len=[0,0,.7,1.6,2.7][Math.min(4,L.beard)];
          const y=-25.8,gr=c.createLinearGradient(cx-w,y,cx+w,y+len+1);
          gr.addColorStop(0,rigShade(L.hair,-.32));gr.addColorStop(.48,rigShade(L.hair,.12));gr.addColorStop(1,rigShade(L.hair,-.24));
          c.beginPath();c.moveTo(cx-w,y-.65);c.quadraticCurveTo(cx-w*.65,y+.3,cx-w*.25,y+.15);
          c.quadraticCurveTo(cx,y+.55,cx+w*.35,y+.05);c.quadraticCurveTo(cx+w*.75,y-.1,cx+w,y-.55);
          c.bezierCurveTo(cx+w,y+len*.65,cx+w*.48,y+len+.6,cx+.12,y+len+.85);
          c.bezierCurveTo(cx-w*.65,y+len+.55,cx-w,y+len*.45,cx-w,y-.65);c.closePath();c.fillStyle=gr;c.fill();c.strokeStyle=rigShade(L.hair,-.4);c.lineWidth=.14;c.stroke();
          for(let i=0;i<5;i++){const u=(i-2)/2;c.beginPath();c.moveTo(cx+u*w*.75,y+.38);c.quadraticCurveTo(cx+u*w*.65,y+len*.6,cx+u*w*.38,y+len+.28);c.strokeStyle=rigShade(L.hair,i%2?.24:-.2);c.lineWidth=.12;c.stroke();}
        }
`+s.slice(l);
t=t.slice(0,a)+s+t.slice(b);new vm.Script(t);
fs.writeFileSync('Prototype-2.9.13.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.12','2.9.13'));
