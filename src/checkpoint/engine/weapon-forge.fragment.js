
    // Fictional weapon concept workshop. Visual components only; no gameplay stats or equipment writes.
    function openWeaponForge(){
      if(document.getElementById("weaponForge"))return;
      const root=document.createElement("section");root.id="weaponForge";root.setAttribute("aria-label","Forge d’armes");
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(name,fn,parent=root)=>{const b=add("button",name,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      const head=add("div","");head.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";
      let frame=0;add("h2","Forge d’armes",head);button("Fermer",()=>{cancelAnimationFrame(frame);root.remove();},head);
      add("p","Conception graphique de lames fantastiques. Les pièces ne modifient ni les armes existantes, ni leurs statistiques.");
      const choose=(label,items)=>{const l=add("label",label),s=add("select","",l);s.setAttribute("aria-label",label);s.style.cssText="display:block;width:100%;min-height:44px;margin:4px 0 10px";for(const [id,n] of items){const o=add("option",n,s);o.value=id;}return s;};
      const native=Object.entries(FIELD_GEAR).filter(([,w])=>w.blade);
      const ref=choose("Lame native",native.map(([id,w])=>[id,w.name]));
      const biome=choose("Biome cible",merArtPalettes.map(p=>[p[0],p[1]]));
      const profile=choose("Silhouette de lame",[["deck","Matelot"],["sabre","Sabre courbe"],["relic","Relique facettée"],["coral","Lame corallienne"]]);
      const guard=choose("Garde",[["straight","Traverse"],["shell","Coquille"],["ring","Anneau corsaire"]]);
      const grip=choose("Manche",[["wood","Bois"],["wrap","Cuir enroulé"],["rope","Cordage"]]);
      const pommel=choose("Pommeau",[["round","Rond"],["diamond","Losange"],["shell","Conque"]]);
      const effect=choose("Effet visuel",[["none","Aucun"],["ice","Givre"],["fire","Braise"],["storm","Orage"],["curse","Relique ancienne"]]);
      const colorLabel=add("label","Teinte de la lame"),color=add("input","",colorLabel);color.type="color";color.value="#c3cac8";color.setAttribute("aria-label","Teinte de la lame");color.style.cssText="display:block;width:80px;height:44px;margin:4px 0";
      const palette=add("div","");palette.style.cssText="display:flex;gap:5px;flex-wrap:wrap;margin:8px 0";
      function paintPalette(){palette.replaceChildren();for(const hex of merArtPalettes.find(p=>p[0]===biome.value)[2]){const b=button(hex,()=>{color.value=hex;schedule();},palette);b.style.cssText="background:"+hex+";color:#fff;text-shadow:0 1px 3px #000;min-height:44px;min-width:55px;flex:1;font-size:10px";}}
      biome.onchange=()=>{paintPalette();schedule();};
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px";
      const cvs=["Référence native figée","Concept modulaire"].map(n=>{const box=add("div","",grid);add("strong",n,box);const c=add("canvas","",box);c.width=640;c.height=420;c.style.cssText="display:block;width:100%;border-radius:8px;background:#d9cdb6";return c;});
      const iconBox=add("div","");iconBox.style.cssText="display:flex;gap:12px;align-items:center;margin:10px 0";
      const icon=add("canvas","",iconBox);icon.width=icon.height=64;icon.style.cssText="width:64px;height:64px;border:1px solid #879e95;border-radius:8px;background:#304854";
      add("span","Contrôle de lisibilité · icône 64 px",iconBox);
      const status=add("p","");status.setAttribute("role","status");
      const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Fiche arme à copier");out.style.cssText="width:100%;min-height:160px;box-sizing:border-box;font:14px monospace";
      function cfg(){return {nativeId:ref.value,biomeId:biome.value,profile:profile.value,guard:guard.value,grip:grip.value,pommel:pommel.value,metal:color.value,effect:effect.value};}
      function reset(){const w=FIELD_GEAR[ref.value];profile.value="deck";guard.value="straight";grip.value="wood";pommel.value="round";effect.value=w.element||"none";color.value=w.metal||"#c3cac8";schedule();}
      function drawConcept(g,p){
        // All coordinates are illustrative Canvas units, not physical manufacturing specifications.
        const ink="#483b32",gold="#ba945a";
        function path(pts,fill,stroke=ink,width=.75){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin="round";g.stroke();}
        const gradient=g.createLinearGradient(0,-5,0,5);gradient.addColorStop(0,"#eef1df");gradient.addColorStop(.4,p.metal);gradient.addColorStop(1,"#49585d");
        const silhouettes={deck:[[0,-3],[26,-4],[34,0],[26,4],[0,3]],sabre:[[0,-3],[14,-5],[27,-9],[35,-14],[31,-5],[19,3],[0,3]],relic:[[0,-3],[8,-6],[24,-5],[35,0],[24,5],[8,6],[0,3]],coral:[[0,-3],[8,-4],[12,-7],[17,-3],[22,-6],[27,-2],[35,0],[26,4],[18,3],[10,5],[0,3]]};
        const points=silhouettes[p.profile],accent={ice:"#88dbf8",fire:"#ff9953",storm:"#c5b4ff",curse:"#b1d1a3"}[p.effect];
        if(accent){g.save();g.shadowColor=accent;g.shadowBlur=8;path(points,gradient,accent,1);g.restore();}
        path(points,gradient);
        g.beginPath();g.moveTo(2,0);g.lineTo(p.profile==="sabre"?28:29,p.profile==="sabre"?-5:0);g.strokeStyle=accent||"#eef1df";g.lineWidth=.6;g.stroke();
        path([[-11,-2.3],[0,-2.3],[0,2.3],[-11,2.3]],p.grip==="wood"?"#a77959":p.grip==="wrap"?"#765245":"#d4ba84");
        if(p.grip!=="wood"){for(let x=-10;x<0;x+=2){g.beginPath();g.moveTo(x,-2.2);g.lineTo(x+1.5,2.2);g.strokeStyle=ink;g.lineWidth=.45;g.stroke();}}
        if(p.guard==="straight"){path([[-1,-6],[1.5,-5],[1.5,5],[-1,6],[-2,0]],gold);}
        if(p.guard==="shell"){g.beginPath();g.ellipse(-1,0,3.8,6.6,0,0,Math.PI*2);g.fillStyle=gold;g.fill();g.lineWidth=.7;g.strokeStyle=ink;g.stroke();}
        if(p.guard==="ring"){g.beginPath();g.moveTo(0,-5);g.quadraticCurveTo(-15,-10,-12,1);g.lineTo(-1,5);g.strokeStyle=ink;g.lineWidth=2.2;g.stroke();g.strokeStyle=gold;g.lineWidth=1.3;g.stroke();}
        if(p.pommel==="diamond"){path([[-11,-3],[-15,0],[-11,3],[-9,0]],gold);}
        else{g.beginPath();g.ellipse(-12,0,p.pommel==="shell"?3.2:2.4,2.7,0,0,Math.PI*2);g.fillStyle=gold;g.fill();g.strokeStyle=ink;g.lineWidth=.7;g.stroke();if(p.pommel==="shell"){g.beginPath();g.moveTo(-14,-1);g.quadraticCurveTo(-12,-2,-11,0);g.strokeStyle=ink;g.lineWidth=.4;g.stroke();}}
      }
      function paint(cv,draw){
        const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.save();
        try{g.translate(cv.width*.36,cv.height*.5);const scale=cv.width/75;g.scale(scale,scale);draw(g);}finally{g.restore();}
      }
      let referenceId=null;
      function render(){frame=0;if(!root.isConnected)return;delete status.dataset.ready;delete status.dataset.error;
        try{const p=cfg();if(referenceId!==p.nativeId){cvs[0].width=640;cvs[0].height=420;paint(cvs[0],g=>drawBlade(g,FIELD_GEAR[p.nativeId]));referenceId=p.nativeId;}paint(cvs[1],g=>drawConcept(g,p));
          paint(icon,g=>{g.rotate(-.5);drawConcept(g,p);});
          status.textContent="Concept isolé · composants graphiques · aucune nouvelle arme dans la partie";status.dataset.ready="1";
        }catch(e){status.dataset.error=e.message;status.textContent="Aperçu indisponible : "+e.message;}}
      function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render);}
      ref.onchange=reset;for(const c of [profile,guard,grip,pommel,effect,color])c.oninput=schedule;
      button("Réinitialiser le concept",reset);
      button("Exporter le concept",()=>{if(frame||status.dataset.ready!=="1")return;out.value=JSON.stringify({schema:"mer-weapon-concept-1",bible:"1.0",base:"3.1.8",type:"blade",...cfg(),approval:"candidate",scope:"fictional appearance only; no gameplay stats, rig attachment or combat registration"},null,2);merArtBoardCapture("weapon",JSON.parse(out.value),cvs[1]);out.hidden=false;out.focus();out.select();});
      add("p","Première famille : lames. Le rendu porté par le héros, les arcs et les armes à distance feront l’objet d’adaptateurs ultérieurs.");
      paintPalette();document.body.append(root);reset();
    }
