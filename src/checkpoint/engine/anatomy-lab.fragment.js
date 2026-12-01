
    // Independent concept rig. All geometry is in logical preview units; no world or combat state.
    const merCreatureRig=(()=>{
      const families=Object.freeze({
        stalker:Object.freeze({name:"Quadrupède insulaire",pairs:2,body:[39,23],head:[17,15],leg:38,tail:true}),
        shell:Object.freeze({name:"Crustacé carapacé",pairs:4,body:[43,24],head:[12,11],leg:34,tail:false}),
        beetle:Object.freeze({name:"Insecte des cavernes",pairs:3,body:[36,27],head:[15,13],leg:40,tail:false})
      });
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      const bounded=(n,a,b,d)=>Number.isFinite(n)?clamp(n,a,b):d;
      function config(p={}){
        return {family:Object.hasOwn(families,p.family)?p.family:"stalker",
          body:bounded(p.body,.8,1.2,1),head:bounded(p.head,.7,1.3,1),limbs:bounded(p.limbs,.8,1.2,1),
          crest:["none","horn","leaf","crystal"].includes(p.crest)?p.crest:"none",
          armor:["hide","plates","shell"].includes(p.armor)?p.armor:"hide",
          base:/^#[0-9a-f]{6}$/i.test(p.base)?p.base:"#688f49",
          accent:/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:"#d77d63"};
      }
      // A two-link limb solver with equal-length segments. Clamp the requested foot to its reach.
      function limb(hx,hy,tx,ty,len,bend){
        const dx=tx-hx,dy=ty-hy,d=Math.hypot(dx,dy),reach=clamp(d,.01,len*1.999);
        const ux=d>1e-8?dx/d:0,uy=d>1e-8?dy/d:1;
        const mid=reach/2,offset=Math.sqrt(Math.max(0,len*len-mid*mid))*bend;
        return {hip:[hx,hy],joint:[hx+ux*mid-uy*offset,hy+uy*mid+ux*offset],foot:[hx+ux*reach,hy+uy*reach],length:len};
      }
      function pose(raw,phase=0,mode="idle"){
        const p=config(raw),f=families[p.family],walk=mode==="walk",attack=mode==="attack";
        const t=Number.isFinite(phase)?phase:0,bodyY=-42+(walk?2*Math.sin(t*2):1.2*Math.sin(t)),lunge=attack?8*Math.max(0,Math.sin(t)):0;
        const legs=[];
        for(const side of [-1,1])for(let i=0;i<f.pairs;i++){
          const u=f.pairs===1?.5:i/(f.pairs-1),hx=(u-.5)*f.body[0]*1.35*p.body+lunge,hy=bodyY+9+(side===1?2:-2);
          const a=t+i*Math.PI+(side===1?Math.PI:0),stride=walk?Math.cos(a)*11:0,lift=walk?Math.max(0,Math.sin(a))*9:0;
          const tx=hx+stride+(u-.5)*11+(side===1?3:-3),ty=-lift+(side===1?0:-3);
          legs.push({...limb(hx,hy,tx,ty,f.leg*p.limbs*.57,side===1?1:-1),side,index:i});
        }
        return {config:p,body:[lunge,bodyY],head:[lunge+f.body[0]*.78*p.body,bodyY-8-(attack?4*Math.max(0,Math.sin(t)):0)],legs};
      }
      function shade(hex,k){return "#"+[1,3,5].map(i=>Math.round(clamp(parseInt(hex.slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,"0")).join("");}
      function draw(g,raw,phase=0,mode="idle",joints=false){
        const q=pose(raw,phase,mode),p=q.config,f=families[p.family],ink="#483b32";
        function oval(x,y,rx,ry,col){const gr=g.createLinearGradient(x,y-ry,x,y+ry);gr.addColorStop(0,shade(col,1.2));gr.addColorStop(.48,col);gr.addColorStop(1,shade(col,.66));g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=gr;g.fill();g.strokeStyle=ink;g.lineWidth=1.5;g.stroke();}
        function line(pts,col,width){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=col;g.lineWidth=width;g.lineJoin=g.lineCap="round";g.stroke();}
        function poly(pts,col){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill();g.lineWidth=1.4;g.strokeStyle=ink;g.stroke();}
        const [bx,by]=q.body,[hx,hy]=q.head,rx=f.body[0]*p.body,ry=f.body[1]*p.body;
        // Far limbs, trunk, head, near limbs: explicit depth ordering.
        function leg(l){const pts=[l.hip,l.joint,l.foot];line(pts,ink,8.5);line(pts,shade(p.base,l.side<0?.65:.9),6);oval(l.joint[0],l.joint[1],3.2,3.2,shade(p.base,.88));oval(l.foot[0]+2,l.foot[1],5,2.7,p.base);}
        q.legs.filter(l=>l.side<0).forEach(leg);
        if(f.tail){const sway=Math.sin(phase)*5;line([[bx-rx+4,by],[bx-rx-14,by+3],[bx-rx-26,by-7+sway]],ink,8);line([[bx-rx+4,by],[bx-rx-14,by+3],[bx-rx-26,by-7+sway]],p.base,5);}
        oval(bx,by,rx,ry,p.base);
        if(p.armor!=="hide"){for(let i=0;i<4;i++){const x=bx-rx*.66+i*rx*.43;oval(x,by-ry*.25,rx*.26,ry*.78,shade(p.base,p.armor==="shell"?1.05:1.18));}}
        oval(hx,hy,f.head[0]*p.head,f.head[1]*p.head,p.base);
        if(p.family==="shell"){for(const s of [-1,1]){const x=hx+12,y=hy+s*12;line([[hx,hy],[x,y]],ink,7);oval(x+5,y,9,5,p.accent);poly([[x+7,y-4],[x+17,y-5],[x+11,y],[x+17,y+5],[x+7,y+4]],p.accent);}}
        if(p.family==="beetle"){line([[hx+3,hy-8],[hx+11,hy-21],[hx+18,hy-24]],ink,2.6);}
        if(p.crest!=="none"){for(let i=0;i<3;i++){const x=bx-rx*.52+i*rx*.42,y=by-ry*.83,h=p.crest==="crystal"?18:12;poly([[x-5,y],[x-3,y-h*.7],[x+3,y-h],[x+7,y]],p.accent);}}
        oval(hx+f.head[0]*p.head*.47,hy-4,3.5,4.2,"#f1dba4");oval(hx+f.head[0]*p.head*.52,hy-3.7,1.6,2.1,ink);
        q.legs.filter(l=>l.side>0).forEach(leg);
        if(joints){for(const l of q.legs){line([l.hip,l.joint,l.foot],"#fff4df",.8);for(const [x,y] of [l.hip,l.joint,l.foot]){g.beginPath();g.arc(x,y,2.3,0,Math.PI*2);g.fillStyle="#087e82";g.fill();}}}
        return q;
      }
      return Object.freeze({families,config,pose,draw});
    })();

    function openAnatomyLab(){
      if(document.getElementById("anatomyLab"))return;
      const root=document.createElement("section");root.id="anatomyLab";root.setAttribute("aria-label","Générateur anatomique");
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(name,fn,parent=root)=>{const b=add("button",name,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      let raf=0,playing=false,phase=0,last=0;
      const head=add("div","");head.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";
      add("h2","Générateur anatomique",head);button("Fermer",()=>{playing=false;cancelAnimationFrame(raf);root.remove();},head);
      add("p","Créatures inédites dessinées par le moteur : parties séparées, articulations et couches de profondeur. Concepts expérimentaux.");
      const choose=(label,items)=>{const l=add("label",label),s=add("select","",l);s.setAttribute("aria-label",label);s.style.cssText="display:block;width:100%;min-height:44px;margin:4px 0 10px";for(const [id,n] of items){const o=add("option",n,s);o.value=id;}return s;};
      const family=choose("Famille anatomique",Object.entries(merCreatureRig.families).map(([id,f])=>[id,f.name]));
      const biome=choose("Biome cible",merArtPalettes.map(p=>[p[0],p[1]]));
      const cv=add("canvas","");cv.width=720;cv.height=440;cv.style.cssText="display:block;width:100%;border-radius:8px;background:#d9cdb6";
      const status=add("p","");status.setAttribute("role","status");
      const mode=choose("Animation",[["idle","Repos"],["walk","Marche"],["attack","Mouvement d’attaque"]]);
      const run=button("Animer",()=>{playing=!playing;run.textContent=playing?"Pause":"Animer";schedule();});
      const l=add("label"," Afficher les articulations"),joints=add("input","",l);joints.type="checkbox";joints.setAttribute("aria-label","Afficher les articulations");l.prepend(joints);
      const slider=(label,min,max)=>{const l=add("label",label),s=add("input","",l);s.type="range";s.min=min;s.max=max;s.step=".05";s.value="1";s.setAttribute("aria-label",label);s.style.cssText="width:100%;display:block;margin:4px 0 10px";return s;};
      const body=slider("Volume du corps",.8,1.2),headSize=slider("Volume de la tête",.7,1.3),limbs=slider("Longueur des membres",.8,1.2);
      const armor=choose("Revêtement",[["hide","Peau"],["plates","Plaques"],["shell","Carapace"]]),crest=choose("Ornements",[["none","Aucun"],["horn","Cornes"],["leaf","Crêtes végétales"],["crystal","Cristaux"]]);
      const color=(label,hex)=>{const l=add("label",label),c=add("input","",l);c.type="color";c.value=hex;c.setAttribute("aria-label",label);c.style.cssText="display:block;width:75px;height:44px;margin:4px 0";return c;};
      const base=color("Couleur principale","#688f49"),accent=color("Couleur d’accent","#d77d63");
      function palette(){const p=merArtPalettes.find(p=>p[0]===biome.value)[2];base.value=p[2];accent.value=p[4];schedule();}
      biome.onchange=palette;
      const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Fiche anatomique à copier");out.style.cssText="width:100%;min-height:150px;box-sizing:border-box;font:14px monospace";
      function config(){return merCreatureRig.config({family:family.value,body:Number(body.value),head:Number(headSize.value),limbs:Number(limbs.value),armor:armor.value,crest:crest.value,base:base.value,accent:accent.value});}
      function render(now=0){
        raf=0;if(!root.isConnected)return;if(playing&&last&&now-last<66){raf=requestAnimationFrame(render);return;}
        if(playing)phase=(phase+Math.min(100,last?now-last:0)*.006)%(Math.PI*2);last=now;
        delete status.dataset.ready;delete status.dataset.error;
        try{
          const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,720,440);g.save();
          let q;try{g.translate(340,328);g.scale(3.1,3.1);q=merCreatureRig.draw(g,config(),phase,mode.value,joints.checked);}finally{g.restore();}
          status.textContent=merCreatureRig.families[family.value].name+" · "+q.legs.length+" membres à deux segments · concept latéral";status.dataset.ready="1";status.dataset.family=family.value;
        }catch(e){playing=false;run.textContent="Animer";status.dataset.error=e.message;status.textContent="Erreur aperçu : "+e.message;}
        if(playing)raf=requestAnimationFrame(render);
      }
      function schedule(){cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(render);}
      for(const ctrl of [family,mode,joints,body,headSize,limbs,armor,crest,base,accent])ctrl.oninput=schedule;
      button("Exporter le concept",()=>{if(status.dataset.ready!=="1")return;const p=config(),d={schema:"mer-anatomy-concept-1",bible:"1.0",base:"3.1.8",biomeId:biome.value,anatomy:p,approval:"candidate",scope:"lateral prototype rig; no collision, behavior, damage or world registration"};out.value=JSON.stringify(d,null,2);merArtBoardCapture("creature",d,cv);out.hidden=false;out.focus();out.select();});
      add("p","Les trois familles partagent le même solveur de membres. Les mouvements d’attaque sont des poses de prévisualisation, sans mécanique de combat. Les formes sont des prototypes à valider artistiquement.");
      document.body.append(root);schedule();
    }
