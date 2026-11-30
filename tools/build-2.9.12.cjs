const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.11.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const old='footClearOfTrees();cam.x=foot.x;cam.y=foot.y;\n          paused = false;';
if(t.split(old).length!==2)throw Error('Creator confirmation anchor');
t=t.replace(old,`footClearOfTrees();cam.x=foot.x;cam.y=foot.y;
          // A short visual reveal, independent of the game simulation.
          const veil=document.createElement("div");
          veil.setAttribute("aria-hidden","true");
          veil.style.cssText="position:fixed;inset:0;background:#171c1c;opacity:1;z-index:2147483647;pointer-events:none;transition:opacity 900ms ease-out";
          document.body.appendChild(veil);
          requestAnimationFrame(()=>requestAnimationFrame(()=>{veil.style.opacity="0";}));
          setTimeout(()=>veil.remove(),1100);
          paused = false;`);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.12.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.11','2.9.12'));
