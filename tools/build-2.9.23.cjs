const fs=require('fs'),z=require('zlib'),vm=require('vm');
const h=fs.readFileSync('Prototype-2.9.22.html','utf8'),m=h.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('      function head() {',t.indexOf('function drawRigHero(')),b=t.indexOf('      c.save(); c.translate(x,y);',a);
if(a<0||b<a)throw Error('head');
let s=t.slice(a,b);
function rep(x,y){if(s.split(x).length!==2)throw Error(x);s=s.replace(x,y);}
rep('const shade=c.createLinearGradient(-3.4,-31,3,-23+len);\n        shade.addColorStop(0,L.hair);shade.addColorStop(.55,L.hair);shade.addColorStop(1,"#30271f");\n        function hairPath(draw){c.beginPath();draw();c.closePath();c.fillStyle=shade;c.fill();c.strokeStyle="rgba(40,29,23,.65)";c.lineWidth=.16;c.stroke();}',`function hairTone(factor){
          const hex=/^#[0-9a-f]{6}$/i.test(L.hair)?L.hair:"#594137";
          const rgb=[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*factor))));
          return "rgb("+rgb.join(",")+")";
        }
        const shade=c.createLinearGradient(-3.4,-31,3,-23+len);
        shade.addColorStop(0,hairTone(1.17));shade.addColorStop(.45,L.hair);shade.addColorStop(1,hairTone(.63));
        function hairPath(draw){
          c.beginPath();draw();c.closePath();c.fillStyle=shade;c.fill();
          c.strokeStyle=hairTone(.60);c.lineWidth=.11;c.stroke();
          c.save();c.clip();c.lineCap="round";
          for(let j=0;j<13;j++){
            const px=-3.7+j*.60,offset=.17*Math.sin(j*2.7);
            c.beginPath();c.moveTo(px*.70,-31.2);
            c.bezierCurveTo(px-.38,-28.4,px+.36+offset,-25.1,px+offset,-22+len);
            c.strokeStyle=hairTone(j%3===0?1.26:.73);c.globalAlpha=j%3===0?.34:.24;c.lineWidth=j%3===0?.13:.10;c.stroke();
          }
          c.restore();
        }`);
rep('const extra=.48*(L.beard-2);','const extra=.40*Math.max(0,Math.min(3,L.beard-2));');
rep('c.closePath();c.fillStyle=L.hair;c.fill();c.strokeStyle="rgba(40,29,23,.65)";c.lineWidth=.14;c.stroke();',`c.closePath();
          const beardShade=c.createLinearGradient(-1.8,-27,1.5,-23+extra);
          beardShade.addColorStop(0,hairTone(.85));beardShade.addColorStop(.45,L.hair);beardShade.addColorStop(1,hairTone(.67));
          c.fillStyle=beardShade;c.fill();c.strokeStyle=hairTone(.69);c.lineWidth=.10;c.stroke();
          c.save();c.clip();c.lineCap="round";
          for(let j=0;j<16;j++){
            const px=(view==="side"?-.65:-2.7)+j*(view==="side"?.25:.35);
            const py=-26.8+.28*Math.sin(j*1.8);
            c.beginPath();c.moveTo(px,py);
            c.quadraticCurveTo(px+.14,py+1.35,px+(view==="side"?.23:-px*.12),-23.1+extra);
            c.strokeStyle=hairTone(j%4===0?1.22:.60);c.globalAlpha=.23;c.lineWidth=.10;c.stroke();
          }
          c.restore();`);
t=t.slice(0,a)+s+t.slice(b);
const anchor='const gear=row();button(gear,"Cape",()=>look.cape=!look.cape);';
if(t.split(anchor).length!==2)throw Error('studio gear');
t=t.replace(anchor,`const hairRow=row();
      const hairButton=button(hairRow,"Cheveux : "+look.hairStage,()=>{look.hairStage=(look.hairStage+1)%5;hairButton.textContent="Cheveux : "+look.hairStage;});
      const beardButton=button(hairRow,"Barbe : "+look.beard,()=>{look.beard=(look.beard+1)%5;beardButton.textContent="Barbe : "+look.beard;});
      const hairColors=["#594137","#332820","#a97a40","#8e4b30","#9b9792"];
      let hairColorIndex=0;
      button(hairRow,"Couleur suivante",()=>{hairColorIndex=(hairColorIndex+1)%hairColors.length;look.hair=hairColors[hairColorIndex];});
      `+anchor);
new vm.Script(t);
const packed=z.gzipSync(Buffer.from(t));if(z.gunzipSync(packed).toString()!==t)throw Error('roundtrip');
fs.writeFileSync('Prototype-2.9.23.html',h.replace(m[1],packed.toString('base64')).replaceAll('2.9.22','2.9.23'));
