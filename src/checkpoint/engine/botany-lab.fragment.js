
    // Botanical concepts: seeded geometry, bounded components, shared visual grammar.
    // Logical preview units; no placement in world, no save mutation.
    const merBotany=(()=>{
      const defs=Object.freeze({
        palm:Object.freeze({name:"Palmier",height:92,crown:42,branches:8,bark:"#9d7549",leaf:"#688f49",accent:"#a8bb64"}),
        banana:Object.freeze({name:"Bananier",height:70,crown:46,branches:7,bark:"#7d9259",leaf:"#527c43",accent:"#92b667"}),
        mangrove:Object.freeze({name:"Palétuvier",height:76,crown:40,branches:7,bark:"#826b4b",leaf:"#667f46",accent:"#a7ad5c"}),
        conifer:Object.freeze({name:"Conifère des glaces",height:108,crown:32,branches:5,bark:"#776c60",leaf:"#456c65",accent:"#c1d9d4"}),
        dragon:Object.freeze({name:"Dragonnier volcanique",height:66,crown:42,branches:5,bark:"#777168",leaf:"#6f8054",accent:"#d1a96b"})
      });
      const clamp=merConceptCore.clamp;
      const bounded=(n,a,b,d)=>Number.isFinite(n)?clamp(n,a,b):d;
      const color=(x,d)=>typeof x==="string"&&/^#[0-9a-f]{6}$/i.test(x)?x:d;
      function config(p={}){
        const family=Object.hasOwn(defs,p.family)?p.family:"palm",d=defs[family];
        return {family,seed:Math.round(bounded(p.seed,1,9999,127)),height:bounded(p.height,.75,1.25,1),spread:bounded(p.spread,.75,1.25,1),
          thickness:bounded(p.thickness,.75,1.25,1),density:bounded(p.density,.6,1.4,1),lean:bounded(p.lean,-1,1,0),
          wind:bounded(p.wind,0,1,.25),bark:color(p.bark,d.bark),leaf:color(p.leaf,d.leaf),accent:color(p.accent,d.accent)};
      }
      function geometry(raw,phase=0){
        const p=config(raw),d=defs[p.family];let seed=p.seed;
        const rnd=merConceptCore.rng(seed);
        const h=d.height*p.height,r=d.crown*p.spread,bend=p.lean*18,sw=Math.sin(Number.isFinite(phase)?phase:0)*p.wind*5;
        const trunk=[[0,0],[bend*.15,-h*.34],[bend*.55+sw*.3,-h*.72],[bend+sw,-h]];
        const roots=[],branches=[],leaves=[];
        const rootCount=p.family==="mangrove"?7:4;
        for(let i=0;i<rootCount;i++){const t=i/(rootCount-1)*2-1;roots.push([[bend*.04,-(p.family==="mangrove"?24:7)],[t*(p.family==="mangrove"?22:10),-5-rnd()*4],[t*(p.family==="mangrove"?35:17),0]]);}
        const count=Math.max(3,Math.min(12,Math.round(d.branches*p.density)));
        for(let i=0;i<count;i++){
          const side=i%2?-1:1,angle=i/(count-1),j=(rnd()-.5)*8;
          if(p.family==="conifer"){
            const y=-h*(.27+.66*angle),w=r*(1-angle*.73);
            const x=bend*(.2+.65*angle)+sw*angle;
            branches.push({points:[[x,y],[x+side*w*.55,y+4],[x+side*w,y+9]],width:3.1});
            leaves.push({kind:"needle",x,y,w,depth:i%2,side});
          }else if(p.family==="palm"||p.family==="banana"){
            const x=trunk[3][0],y=-h;
            const a=(angle-.5)*Math.PI*1.52;
            const tx=x+Math.sin(a)*r*1.08+j,ty=y-Math.cos(a)*r*.53+(Math.abs(Math.sin(a))**2)*r*.48;
            branches.push({points:[[x,y],[x+(tx-x)*.47,y-r*.28],[tx,ty]],width:1.6});
            leaves.push({kind:p.family,x,y,tx,ty,w:(p.family==="banana"?11:7)*p.spread,depth:i%2,side,seed:i});
          }else{
            const start=[trunk[2][0],-h*.68],tx=trunk[3][0]+side*r*(.35+.6*rnd()),ty=-h-rnd()*13+j;
            branches.push({points:[start,[tx*.55,ty+10],[tx,ty]],width:4.7*(1-angle*.3)*p.thickness});
            leaves.push({kind:"cluster",x:tx,y:ty,w:r*(.31+.18*rnd()),depth:i%2,side,seed:i});
          }
        }
        return {config:p,trunk,roots,branches,leaves,trunkWidth:(p.family==="banana"?6:p.family==="mangrove"?10:8)*p.thickness};
      }
      const shade=merConceptCore.shade;
      function draw(g,raw,phase=0,guides=false){
        const q=geometry(raw,phase),p=q.config,ink="#483b32";
        function stroke(points,c,w){g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length-1;i++){const a=points[i],b=points[i+1];g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}g.lineTo(...points[points.length-1]);g.lineCap=g.lineJoin="round";g.strokeStyle=c;g.lineWidth=w;g.stroke();}
        function woody(points,w){stroke(points,shade(ink,.9),w+1.6);stroke(points,p.bark,w);stroke(points,shade(p.bark,1.24),Math.max(.7,w*.26));}
        function oval(x,y,rx,ry,c){const grad=g.createLinearGradient(x,y-ry,x,y+ry);grad.addColorStop(0,shade(c,1.24));grad.addColorStop(.52,c);grad.addColorStop(1,shade(c,.7));g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=grad;g.fill();g.strokeStyle=shade(c,.58);g.lineWidth=.85;g.stroke();}
        function leaf(l){
          const c=l.depth? p.leaf:shade(p.leaf,.78);
          if(l.kind==="cluster"){oval(l.x,l.y,l.w,l.w*.63,c);oval(l.x-l.w*.58,l.y+2,l.w*.65,l.w*.47,c);oval(l.x+l.w*.48,l.y+3,l.w*.66,l.w*.45,c);oval(l.x,l.y-l.w*.26,l.w*.72,l.w*.43,shade(c,1.12));return;}
          if(l.kind==="needle"){
            g.beginPath();g.moveTo(l.x,l.y-17);g.quadraticCurveTo(l.x+l.w*.6,l.y-3,l.x+l.w,l.y+10);g.quadraticCurveTo(l.x,l.y+17,l.x-l.w,l.y+10);g.quadraticCurveTo(l.x-l.w*.6,l.y-3,l.x,l.y-17);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=shade(c,.55);g.lineWidth=1;g.stroke();
            stroke([[l.x-l.w*.8,l.y+8],[l.x,l.y+13],[l.x+l.w*.8,l.y+8]],p.accent,2);return;
          }
          const dx=l.tx-l.x,dy=l.ty-l.y,n=Math.max(.01,Math.hypot(dx,dy)),nx=-dy/n,ny=dx/n;
          const cx=l.x+dx*.48,cy=l.y+dy*.48-8;
          const grad=g.createLinearGradient(l.x,l.y,l.tx,l.ty);grad.addColorStop(0,shade(c,.7));grad.addColorStop(.5,c);grad.addColorStop(1,shade(p.accent,1.04));
          g.beginPath();g.moveTo(l.x,l.y);g.quadraticCurveTo(cx+nx*l.w,cy+ny*l.w,l.tx,l.ty);g.quadraticCurveTo(cx-nx*l.w,cy-ny*l.w,l.x,l.y);g.closePath();g.fillStyle=grad;g.fill();g.strokeStyle=shade(c,.55);g.lineWidth=.8;g.stroke();
          stroke([[l.x,l.y],[cx,cy],[l.tx,l.ty]],shade(p.accent,.86),.85);
          const veins=l.kind==="banana"?6:9;
          for(let i=1;i<veins;i++){
            const t=i/veins,xx=l.x+dx*t,yy=l.y+dy*t-8*Math.sin(t*Math.PI),w=l.w*Math.sin(t*Math.PI)*.74;
            for(const sign of [-1,1])stroke([[xx,yy],[xx+nx*w*sign+dx*.07,yy+ny*w*sign+dy*.07]],shade(c,.7),.55);
          }
        }
        g.save();
        try{
          q.roots.forEach(r=>woody(r,q.trunkWidth*.43));
          q.leaves.filter(l=>!l.depth).forEach(leaf);
          woody(q.trunk,q.trunkWidth);
          q.branches.forEach(b=>woody(b.points,b.width));
          q.leaves.filter(l=>l.depth).forEach(leaf);
          if(guides){
            stroke([[-90,0],[90,0]],"#087e82",.9);
            for(const [x,y] of [q.trunk[0],q.trunk[3],...q.branches.map(b=>b.points[0])]){g.beginPath();g.arc(x,y,2,0,Math.PI*2);g.fillStyle="#087e82";g.fill();}
          }
        }finally{g.restore();}
        return q;
      }
      return Object.freeze({defs,config,geometry,draw});
    })();

    function openBotanyLab(){
      if(document.getElementById("botanyLab"))return;
      const root=document.createElement("section");root.id="botanyLab";root.setAttribute("aria-label","Générateur botanique");
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(name,fn,parent=root)=>{const b=add("button",name,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      let raf=0,playing=false,phase=0,last=0;
      const head=add("div","");head.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";add("h2","Générateur botanique",head);button("Fermer",()=>{playing=false;cancelAnimationFrame(raf);root.remove();},head);
      add("p","Variantes végétales inédites, structurées et reproductibles. Les dimensions sont propres à l’atelier ; aucun arbre existant n’est modifié.");
      const choose=(label,items)=>{const l=add("label",label),s=add("select","",l);s.setAttribute("aria-label",label);s.style.cssText="display:block;width:100%;min-height:44px;margin:4px 0 10px";for(const [id,n] of items){const o=add("option",n,s);o.value=id;}return s;};
      const family=choose("Famille végétale",Object.entries(merBotany.defs).map(([id,f])=>[id,f.name]));
      const biome=choose("Biome cible",merArtPalettes.map(p=>[p[0],p[1]]));
      const cv=add("canvas","");cv.width=720;cv.height=600;cv.style.cssText="display:block;width:100%;border-radius:8px;background:#d9cdb6";
      const status=add("p","");status.setAttribute("role","status");
      const anim=button("Animer le vent",()=>{playing=!playing;anim.textContent=playing?"Arrêter le vent":"Animer le vent";schedule();});
      const gl=add("label"," Afficher les ancrages"),guides=add("input","",gl);guides.type="checkbox";guides.setAttribute("aria-label","Afficher les ancrages");gl.prepend(guides);
      const slider=(label,min,max,step,v)=>{const l=add("label",label),s=add("input","",l);s.type="range";s.min=min;s.max=max;s.step=step;s.value=v;s.setAttribute("aria-label",label);s.style.cssText="width:100%;display:block;margin:4px 0 10px";return s;};
      const height=slider("Hauteur",.75,1.25,.05,1),spread=slider("Envergure",.75,1.25,.05,1),thickness=slider("Épaisseur du tronc",.75,1.25,.05,1),density=slider("Densité des feuilles",.6,1.4,.1,1),lean=slider("Inclinaison",-1,1,.1,0),wind=slider("Intensité du vent",0,1,.05,.25);
      const sl=add("label","Graine de génération"),seed=add("input","",sl);seed.type="number";seed.min=1;seed.max=9999;seed.value="127";seed.setAttribute("aria-label","Graine de génération");seed.style.cssText="display:block;width:100%;min-height:44px;box-sizing:border-box";
      button("Variante suivante",()=>{seed.value=String(Number(seed.value)%9999+1);schedule();});
      const color=(label,hex)=>{const l=add("label",label),c=add("input","",l);c.type="color";c.value=hex;c.setAttribute("aria-label",label);c.style.cssText="display:block;width:75px;height:44px;margin:4px 0";return c;};
      const bark=color("Couleur du tronc","#9d7549"),leaf=color("Couleur du feuillage","#688f49"),accent=color("Couleur d’accent","#a8bb64");
      function preset(){const d=merBotany.defs[family.value];bark.value=d.bark;leaf.value=d.leaf;accent.value=d.accent;schedule();}
      family.onchange=preset;biome.onchange=()=>{const p=merArtPalettes.find(p=>p[0]===biome.value)[2];bark.value=p[3];leaf.value=p[2];accent.value=p[4];schedule();};
      const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Fiche botanique à copier");out.style.cssText="width:100%;min-height:150px;box-sizing:border-box;font:14px monospace";
      function config(){return merBotany.config({family:family.value,seed:Number(seed.value),height:Number(height.value),spread:Number(spread.value),thickness:Number(thickness.value),density:Number(density.value),lean:Number(lean.value),wind:Number(wind.value),bark:bark.value,leaf:leaf.value,accent:accent.value});}
      let lastBoundsAt=-Infinity,checkedBounds=null;
      function render(now=0){raf=0;if(!root.isConnected)return;if(playing&&last&&now-last<66){raf=requestAnimationFrame(render);return;}if(playing)phase=(phase+Math.min(100,last?now-last:0)*.003)%(Math.PI*2);last=now;
        delete status.dataset.ready;delete status.dataset.error;
        try{
          const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,720,600);g.save();let q;
          try{g.translate(360,510);g.scale(2.7,2.7);q=merBotany.draw(g,config(),phase,guides.checked);}finally{g.restore();}
          if(!playing||!checkedBounds||now-lastBoundsAt>=250){checkedBounds=merConceptCore.bounds(g,720,600);lastBoundsAt=now;
            if(!checkedBounds||checkedBounds.clipped)throw Error("Végétation vide ou coupée");}
          status.textContent=merBotany.defs[q.config.family].name+" · "+q.roots.length+" racines · "+q.branches.length+" branches · cadre intact";status.dataset.ready="1";status.dataset.family=q.config.family;
        }catch(e){playing=false;anim.textContent="Animer le vent";status.dataset.error=e.message;status.textContent="Erreur aperçu : "+e.message;}
        if(playing)raf=requestAnimationFrame(render);
      }
      function schedule(){cancelAnimationFrame(raf);last=0;checkedBounds=null;delete status.dataset.ready;raf=requestAnimationFrame(render);}
      for(const ctrl of [height,spread,thickness,density,lean,wind,seed,bark,leaf,accent,guides])ctrl.oninput=schedule;
      button("Exporter le concept",()=>{if(status.dataset.ready!=="1")return;const b=merConceptCore.bounds(cv.getContext("2d"),720,600);if(!b||b.clipped){status.textContent="Export refusé : végétation coupée";delete status.dataset.ready;return;}const d={schema:"mer-botany-concept-1",bible:"1.0",base:"3.1.8",biomeId:biome.value,botany:config(),approval:"candidate",scope:"seeded botanical preview; no collision, world placement or existing tree changes"};out.value=JSON.stringify(d,null,2);merArtBoardCapture("decor",d,cv);out.hidden=false;out.focus();out.select();});
      add("p","Le rendu est vectoriel et déterministe pour une même graine et une même phase. Les modèles restent à valider artistiquement et à adapter à la taille réelle du jeu.");
      document.body.append(root);preset();
    }
