const fs=require('fs'),z=require('zlib'),vm=require('vm');
const h=fs.readFileSync('Prototype-2.9.21.html','utf8'),m=h.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function rep(a,b,n=1){const count=t.split(a).length-1;if(count!==n)throw Error('Anchor '+a+' found '+count);t=t.split(a).join(b);}
rep('  let MAXDPR = Math.min(devicePixelRatio || 1, ecoMode ? 1.5 : 2);',`  let displayProfile=ecoMode?"performance":"auto";
  try{const p=lab08LocalStorage.getItem("mer-display-profile");if(["auto","performance","ultra"].includes(p))displayProfile=p;}catch(e){softErr(e);}
  ecoMode=displayProfile==="performance";
  const displayDesktop=()=>matchMedia("(pointer:fine) and (hover:hover)").matches;
  function displayDPR(eco=ecoMode){
    const native=window.devicePixelRatio||1;
    if(eco)return Math.min(native,1.5);
    if(displayProfile==="ultra")return displayDesktop()?Math.min(3,Math.max(3,native)):Math.min(native,2.5);
    return displayDesktop()?Math.min(2.5,Math.max(native,2.25)):Math.min(native,2);
  }
  function displayBudget(w,h,d){
    const budget=displayDesktop()?10000000:5000000;
    return Math.max(.5,Math.min(d,Math.sqrt(budget/Math.max(1,w*h)),8192/Math.max(1,w,h)));
  }
  function saveDisplayProfile(){
    try{lab08LocalStorage.setItem("mer-display-profile",displayProfile);lab08LocalStorage.setItem("mer-eco",ecoMode?"1":"0");}catch(e){softErr(e);}
  }
  let MAXDPR = displayDPR();`);
rep('    DPR = curDPR;\n    W = Math.max(1, innerWidth);\n    H = Math.max(1, innerHeight);', '    W = Math.max(1, innerWidth);\n    H = Math.max(1, innerHeight);\n    DPR = displayBudget(W,H,curDPR);');
rep('    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);\n  }\n  addEventListener("resize", resize);','    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);\n    ctx.imageSmoothingEnabled=true;\n    ctx.imageSmoothingQuality=displayDesktop()&&!ecoMode?"high":"medium";\n  }\n  addEventListener("resize", resize);');
rep('      lab();\n      b.addEventListener("click", () => {\n        ecoMode = !ecoMode;',`      const qualitySelect=document.createElement("select");
      qualitySelect.setAttribute("aria-label","Qualité graphique");
      qualitySelect.style.cssText="min-height:44px;max-width:100%;margin:4px;padding:8px;border-radius:8px";
      for(const [value,label] of [["auto","Graphismes : automatique"],["performance","Graphismes : performance"],["ultra","Graphismes : Ultra HD"]]){
        const o=document.createElement("option");o.value=value;o.textContent=label;qualitySelect.append(o);
      }
      qualitySelect.value=displayProfile;b.insertAdjacentElement("afterend",qualitySelect);
      qualitySelect.addEventListener("change",()=>{displayProfile=qualitySelect.value;ecoMode=displayProfile==="performance";saveDisplayProfile();MAXDPR=displayDPR();curDPR=MAXDPR;resize();lab();});
      lab();
      b.addEventListener("click", () => {
        ecoMode = !ecoMode;displayProfile=ecoMode?"performance":"auto";qualitySelect.value=displayProfile;saveDisplayProfile();`);
rep('MAXDPR = Math.min(devicePixelRatio || 1, ecoMode ? 1.5 : 2);','MAXDPR = displayDPR();');
rep('const density = Math.min(2, window.devicePixelRatio || 1);','const density = displayBudget(scene.clientWidth,scene.clientHeight,displayDPR());');
rep('const d = Math.min(2, devicePixelRatio || 1),\n            w = Math.max(1, Math.round(stage.clientWidth * d)),','const d = displayBudget(stage.clientWidth,stage.clientHeight,displayDPR()),\n            w = Math.max(1, Math.round(stage.clientWidth * d)),');
rep('canvas.width=640;canvas.height=600;canvas.style.cssText="width:min(100%,420px);height:auto;background:#d9cdb6;border-radius:12px"','canvas.width=1280;canvas.height=1200;canvas.style.cssText="width:min(100%,560px);height:auto;background:#d9cdb6;border-radius:12px"');
rep('let angle=0,walk=false,raf=0;','let angle=Math.PI/2,walk=false,raf=0;');
rep('()=>angle=i*Math.PI/2','()=>angle=[Math.PI/2,0,-Math.PI/2,Math.PI][i]');
rep('g.clearRect(0,0,640,600);try{const scale=7/RIG_K;','g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.clearRect(0,0,640,600);try{const scale=7/RIG_K;');
rep('const K = Math.max(1.5, Math.min(2, devicePixelRatio || 1));','const K = Math.max(1.5, Math.min(displayDesktop()?2.5:2, devicePixelRatio || 1));');
new vm.Script(t);
const packed=z.gzipSync(Buffer.from(t));if(z.gunzipSync(packed).toString()!==t)throw Error("roundtrip");
fs.writeFileSync('Prototype-2.9.22.html',h.replace(m[1],packed.toString('base64')).replaceAll('2.9.21','2.9.22'));
