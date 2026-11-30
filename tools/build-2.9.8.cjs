const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.7.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function rep(a,b){if(t.split(a).length!==2)throw Error('Anchor '+a);t=t.replace(a,b);}
rep('if (!betaMode) partie.origin = restoreOrigin({});','if (!betaMode) partie.origin = restoreOrigin({ dockStage: 0 });');
rep('introDone: saved.introDone === true,','introDone: saved.introDone === true,\n        dockStage: saved.dockStage === 0 || saved.dockStage === 1 ? saved.dockStage : 2,');
rep('function originNeedsRaft() {','function originDockBroken(){return !!partie.origin && partie.origin.dockStage<2 && !partie.origin.launched;}\n  function originDockPoint(){return {x:HOME.x+radiusAt(homeIsland(),0)*.83,y:HOME.y};}\n  function originNeedsRaft() {');
rep('        // Ponton\n        const x0', '        // Ponton\n        const x0');
const a=t.indexOf('        // Ponton\n        const x0'),b=t.indexOf('        // Ancienne cabane retirée',a);
if(a<0||b<a)throw Error('Dock drawing');
let s=t.slice(a,b);
const p=s.indexOf('        c.save();');
s=s.slice(0,p)+`        if(originDockBroken()){
          const stage=partie.origin.dockStage;
          for(let x=x0+6;x<x1;x+=22){
            c.fillStyle="#67442e";c.fillRect(x-3,cy-12,6,stage?25:9);
            c.fillStyle="#bc9565";c.fillRect(x-2,cy-12,4,2);
            c.fillStyle="#67442e";c.fillRect(x-3,cy+9,6,8);
          }
          for(let x=x0;x<x1;x+=7){
            if(x>x0+22 && (!stage || Math.sin(x*2)>.15))continue;
            c.save();c.translate(x,cy);c.rotate(stage?0:.18*Math.sin(x));
            c.fillStyle="#b48655";c.fillRect(0,-10,6,17);
            c.strokeStyle="#735137";c.lineWidth=.6;c.strokeRect(0,-10,6,17);c.restore();
          }
        }else{
`+s.slice(p)+'        }\n';
t=t.slice(0,a)+s+t.slice(b);
rep('function onPier(x, y) {','function onPier(x, y) {\n      if(originDockBroken())return false;');
rep('const point = originRaftPoint();\n      if (Math.hypot','const point = originDockBroken()?originDockPoint():originRaftPoint();\n      if (Math.hypot');
rep('      const is = foot.is;\n      if (tg.k === "originRaft") {','      const is = foot.is;\n      if (tg.k === "originRaft") {');
rep('    // L\'étape en cours en grand, les autres dans une petite liste','    if(originDockBroken()){\n      const p=originDockPoint();\n      if(Math.hypot(foot.x-p.x,foot.y-p.y)>44){foot.goal={k:"originRaft",...p};return;}\n      const stage=partie.origin.dockStage,cost={"r:bois":stage===0?5:7};\n      const box=originView("Reconstruire le ponton");\n      const hint=document.createElement("p");hint.textContent=stage===0?"Réparer les pieux · 5 bois":"Poser les planches · 7 bois";box.append(hint);\n      originButton(box,canPay(cost)?"Construire":lockedLabel("Construire",cost),()=>{if(!canPay(cost)||partie.origin.dockStage!==stage)return;payCraft(cost);partie.origin.dockStage++;const is=homeIsland();is.sprite=null;is.gen=null;saveGame();if(originDockBroken())openOriginRepair();else{originOverlay.hidden=true;paused=false;}},!canPay(cost));\n      originButton(box,"Continuer à explorer",()=>{originOverlay.hidden=true;paused=false;});return;\n    }\n    // L\'étape en cours en grand, les autres dans une petite liste');
rep('      const step = originSteps().find((s) => !s.done);','      if(originDockBroken())return {label:"Reconstruis le ponton",hint:partie.origin.dockStage===0?"Rassemble 5 bois pour les pieux.":"Rassemble 7 bois pour les planches.",target:originDockPoint()};\n      const step = originSteps().find((s) => !s.done);');
rep('          partie.origin.logs && partie.origin.ties && partie.origin.paddle','          originDockBroken() ? "Reconstruire le ponton" : partie.origin.logs && partie.origin.ties && partie.origin.paddle');
rep('        const raft = originRaftPoint(),','        const raft = originDockBroken()?originDockPoint():originRaftPoint(),');
rep('for (const a of [0.46, 0.31, 0.63, 0.79, -0.33, 1.05, 0])','for (const a of [1.05, 0.79, 0.63, 0.46, 0.31, -0.33, 0])');
rep('      const initialHair = originDraft.hair,','      const initialHair = originDraft.hair,');
rep('      for (const f of refresh) f();\n      const actions = originActions(panel);',`      if(intro){
        const tabs=document.createElement("div");tabs.className="originActions";
        const options=Array.from(fields.querySelectorAll(".originOpt"));
        const groups=[[0,1],[2,3,4],[5]];
        function showGroup(i){options.forEach((o,j)=>o.hidden=!groups[i].includes(j));for(const [j,b] of Array.from(tabs.children).entries())b.setAttribute("aria-pressed",String(i===j));requestAnimationFrame(draw);}
        ["Corps","Cheveux et barbe","Bandana"].forEach((label,i)=>originButton(tabs,label,()=>showGroup(i)));
        panel.insertBefore(tabs,fields);showGroup(0);
        const style=document.createElement("style");style.textContent="#originOverlay .originOpt[hidden]{display:none!important} #originOverlay button{min-height:44px} #originOverlay .beachCreator .originActions{flex-wrap:wrap}";box.append(style);
      }
      for (const f of refresh) f();
      const actions = originActions(panel);`);
rep('          partie.origin.introDone = true;\n          paused = false;','          partie.origin.introDone = true;\n          footClearOfTrees();cam.x=foot.x;cam.y=foot.y;\n          paused = false;');
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.8.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.7','2.9.8'));
