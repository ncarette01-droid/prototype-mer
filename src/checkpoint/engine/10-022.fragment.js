      zoom.oninput=view.onchange=refresh;
      const toggle=document.createElement("button");toggle.textContent="Animer";toggle.style.minHeight="44px";toggle.onclick=()=>{animated=!animated;toggle.textContent=animated?"Arrêter":"Animer";refresh();};row.append(toggle);
      const close=document.createElement("button");close.textContent="Fermer";close.style.cssText="min-height:44px;padding:8px 18px;margin:12px";close.onclick=()=>{animated=false;cancelAnimationFrame(raf);root.remove();};root.append(close);
      document.body.append(root);select.onchange();
    }
    // Shared opt-in material renderer: the default world remains untouched.
    const merMaterials=(()=>{
      const defs=Object.freeze({
        wood:Object.freeze({name:"Bois",color:"#b48a58",roughness:70,shine:10,contrast:105,shadow:25}),
        stone:Object.freeze({name:"Pierre",color:"#9a9b8a",roughness:80,shine:8,contrast:110,shadow:30}),
        metal:Object.freeze({name:"Métal",color:"#aebbc2",roughness:20,shine:65,contrast:125,shadow:25}),
        sand:Object.freeze({name:"Sable",color:"#e5c28a",roughness:75,shine:5,contrast:90,shadow:12}),
        water:Object.freeze({name:"Eau",color:"#47b7c8",roughness:12,shine:55,contrast:105,shadow:15}),
        foliage:Object.freeze({name:"Végétation",color:"#71a658",roughness:45,shine:20,contrast:115,shadow:25})
      });
      const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
      function settings(id,over={}){
        if(!Object.hasOwn(defs,id))throw Error("Matériau inconnu");
        const d=defs[id],out={...d};
        if(typeof over.color==="string"&&/^#[0-9a-f]{6}$/i.test(over.color))out.color=over.color;
        for(const [k,min,max] of [["roughness",0,100],["shine",0,100],["contrast",50,150],["shadow",0,60]]){
          if(Number.isFinite(over[k]))out[k]=clamp(over[k],min,max);
        }
        return out;
      }
      function transform(image,id,over={}){
        const p=settings(id,over),a=image.data,w=image.width,h=image.height;
        const rgb=[1,3,5].map(i=>parseInt(p.color.slice(i,i+2),16));
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const i=(y*w+x)*4;if(!a[i+3])continue;
          const l=(a[i]*.2126+a[i+1]*.7152+a[i+2]*.0722)/255;
          const t=clamp((l-.5)*p.contrast/100+.5,0,1);
          const hash=(Math.imul(x+1,374761393)^Math.imul(y+1,668265263))>>>0;
          const noise=(((hash^(hash>>>13))>>>0)%1024/1023-.5)*p.roughness*.38;
          const grain=id==="wood"?Math.sin(y*.28+Math.sin(x*.035)*2)*p.roughness*.12:0;
          const glint=Math.pow(t,6)*p.shine*.68;
          const dark=(1-t)*(1-t)*p.shadow*.5;
          for(let k=0;k<3;k++)a[i+k]=clamp(rgb[k]*(.32+t*1.25)+glint-dark+noise+grain,0,255);
        }
        return image;
      }
      // Operates on an isolated canvas only; caller decides which sprite uses a material.
      function recolor(ctx,w,h,id,over){ctx.putImageData(transform(ctx.getImageData(0,0,w,h),id,over),0,0);}
      return Object.freeze({defs,settings,transform,recolor});
    })();
    window.__merMaterials=merMaterials;
    function openMaterialLab(){
      if(document.getElementById("materialLab"))return;
      const root=document.createElement("section");root.id="materialLab";
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;parent.append(e);return e;};
      add("h2","Laboratoire de matériaux");
      add("p","Comparaison isolée · aucun changement dans la partie. Les paramètres sont expérimentaux.");
      const controls=add("div");controls.style.cssText="display:flex;flex-wrap:wrap;gap:12px;align-items:center";
      const select=add("select","",controls);select.setAttribute("aria-label","Matériau");select.style.minHeight="44px";
      for(const [id,p] of Object.entries(merMaterials.defs)){const o=add("option",p.name,select);o.value=id;}
      const color=add("input","",controls);color.type="color";color.setAttribute("aria-label","Couleur du matériau");color.style.cssText="width:60px;height:44px";
      const reset=add("button","Réinitialiser",controls);reset.style.minHeight="44px";
      const close=add("button","Fermer",controls);close.style.minHeight="44px";
      const sliderGrid=add("div");sliderGrid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin:12px 0";
      const inputs={};
      for(const [key,label,min,max] of [["roughness","Rugosité",0,100],["shine","Reflets",0,100],["contrast","Contraste",50,150],["shadow","Ombres",0,60],["zoom","Zoom",2,12]]){
        const wrap=add("label","",sliderGrid),caption=add("span",label,wrap),input=add("input","",wrap);input.type="range";input.min=min;input.max=max;input.step=1;input.setAttribute("aria-label",label);input.style.cssText="width:100%;display:block";inputs[key]={input,caption,label};
      }
      const grid=add("div");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:950px;margin:auto";
      const views=[];
      for(const name of ["Avant · original","Après · matériau"]){const box=add("div","",grid);add("strong",name,box);const cv=add("canvas","",box);cv.width=cv.height=480;cv.style.cssText="width:100%;display:block;background:linear-gradient(145deg,#e1dac6,#a0ada3);border-radius:8px";views.push(cv);}
      const status=add("p");status.setAttribute("aria-live","polite");
      const details=add("p");details.style.opacity=".85";
      const exportButton=add("button","Exporter les réglages");exportButton.style.minHeight="44px";
      const output=add("textarea");output.readOnly=true;output.hidden=true;output.setAttribute("aria-label","Réglages JSON");output.style.cssText="display:block;width:100%;min-height:100px;box-sizing:border-box";output.style.display="none";
      const native={
        wood:["Caisse",(g,r)=>merStudioDraw("crate",g,r)],
        stone:["Roche",(g,r)=>merStudioDraw("rock",g,r)],
        water:["Bassin",(g,r)=>merStudioDraw("pool",g,r)],
        foliage:["Fougère",(g,r)=>merStudioDraw("fern",g,r)]
      };
      let raf=0;
      function values(){const over={color:color.value};for(const k of ["roughness","shine","contrast","shadow"])over[k]=Number(inputs[k].input.value);return over;}
      function render(){
        raf=0;if(!root.isConnected)return;delete status.dataset.ready;
        const id=select.value,p=values(),a=views[0].getContext("2d"),b=views[1].getContext("2d");
        for(const g of [a,b]){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,480,480);}
        try{
          const obj=native[id];
          if(obj){
            const previous=BUILD_IS;let seed=127;
            const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
            a.save();try{BUILD_IS=null;a.translate(240,270);const k=Number(inputs.zoom.input.value);a.scale(k,k);obj[1](a,r);}finally{BUILD_IS=previous;a.restore();}
          }else{
            // Metal and sand are neutral samples, not yet linked to a native sprite.
            const k=Number(inputs.zoom.input.value)/6;a.save();a.translate(240,240);a.scale(k,k);
            const g=a.createLinearGradient(-100,-100,100,100);g.addColorStop(0,id==="metal"?"#dce4e5":"#f2dfb6");g.addColorStop(.55,id==="metal"?"#84919a":"#d4b377");g.addColorStop(1,id==="metal"?"#40484d":"#a68a50");
            a.fillStyle=g;a.beginPath();a.ellipse(0,0,103,84,0,0,Math.PI*2);a.fill();a.restore();
          }
          b.drawImage(views[0],0,0);merMaterials.recolor(b,480,480,id,p);
          for(const [key,x] of Object.entries(inputs))x.caption.textContent=x.label+" · "+x.input.value+(key==="zoom"?"×":"");
          details.textContent=obj?"Objet natif : "+obj[0]+" · recoloration du sprite entier.":"Échantillon de surface · aucun objet natif associé pour le moment.";
          status.textContent="Aperçu prêt · "+merMaterials.defs[id].name;status.dataset.ready="1";
        }catch(e){status.textContent="Erreur de rendu : "+e.message;}
      }
      function schedule(){if(!raf)raf=requestAnimationFrame(render);}
      function defaults(){const p=merMaterials.settings(select.value);color.value=p.color;for(const k of ["roughness","shine","contrast","shadow"])inputs[k].input.value=p[k];inputs.zoom.input.value=6;schedule();}
      select.onchange=reset.onclick=defaults;color.oninput=schedule;for(const x of Object.values(inputs))x.input.oninput=schedule;
      exportButton.onclick=()=>{output.hidden=false;output.style.display="block";output.value=JSON.stringify({schema:1,material:select.value,...values()},null,2);output.select();};
      close.onclick=()=>{cancelAnimationFrame(raf);root.remove();};document.body.append(root);defaults();
    }
    // Shared opt-in 2D light pass; it never mutates the world or reads the save.
    const merLighting=(()=>{
      const presets=Object.freeze({
        day:Object.freeze({name:"Jour",ambient:100,intensity:25,shadow:18,fog:0,color:"#fff1cc",direction:35,motes:0}),
        sunset:Object.freeze({name:"Crépuscule",ambient:73,intensity:62,shadow:48,fog:16,color:"#ffc47d",direction:145,motes:10}),
        night:Object.freeze({name:"Nuit",ambient:38,intensity:72,shadow:35,fog:12,color:"#8cbbff",direction:30,motes:30}),
        mist:Object.freeze({name:"Brume",ambient:80,intensity:35,shadow:12,fog:45,color:"#c4dfdb",direction:80,motes:12})
      });
      const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
      function settings(id,over={}){
        if(!Object.hasOwn(presets,id))throw Error("Ambiance inconnue");
        const p={...presets[id]};
        for(const [k,min,max] of [["ambient",20,110],["intensity",0,100],["shadow",0,70],["fog",0,70],["direction",0,360],["motes",0,50]])if(Number.isFinite(over[k]))p[k]=clamp(over[k],min,max);
        if(typeof over.color==="string"&&/^#[a-f0-9]{6}$/i.test(over.color))p.color=over.color;
        return p;
      }
      function paint(ctx,scene,p,time=0){
        const w=ctx.canvas.width,h=ctx.canvas.height,ang=p.direction*Math.PI/180;
        ctx.save();
        try{
          ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";ctx.clearRect(0,0,w,h);
          ctx.drawImage(scene.ground,0,0,w,h);
          // Project actual sprite alpha onto the ground; the mask is cached per asset.
          for(const o of scene.objects){
            ctx.save();ctx.translate(o.x,o.y);ctx.globalAlpha=p.shadow/100*.65;
            ctx.transform(1,0,Math.cos(ang)*.85,.26,Math.sin(ang)*12,2);
            ctx.drawImage(o.mask,-o.anchorX,-o.anchorY);ctx.restore();
          }
          for(const o of scene.objects)ctx.drawImage(o.sprite,o.x-o.anchorX,o.y-o.anchorY);
          const darkness=Math.max(0,1-p.ambient/100);
          if(darkness){ctx.fillStyle="rgba(13,25,48,"+darkness*.84+")";ctx.fillRect(0,0,w,h);}
          if(p.ambient>100){ctx.fillStyle="rgba(255,255,255,"+(p.ambient-100)/100+")";ctx.fillRect(0,0,w,h);}
          const x=w*(.5+.34*Math.cos(ang)),y=h*(.36+.19*Math.sin(ang)),r=Math.max(w,h)*.82;
          const light=ctx.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,p.color);light.addColorStop(1,p.color+"00");
          ctx.globalCompositeOperation="screen";ctx.globalAlpha=p.intensity/100*.70;ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
          ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
          if(p.fog){const mist=ctx.createLinearGradient(0,0,0,h);mist.addColorStop(0,"rgba(207,227,220,0)");mist.addColorStop(.52,"rgba(207,227,220,"+p.fog/100*.32+")");mist.addColorStop(1,"rgba(207,227,220,"+p.fog/100*.68+")");ctx.fillStyle=mist;ctx.fillRect(0,0,w,h);}
          ctx.globalCompositeOperation="screen";
          for(let i=0;i<Math.round(p.motes);i++){
            const px=((i*137.53+time*(4+i%3))%w+w)%w,py=((i*91.17+Math.sin(time*.7+i)*13+h)%h+h)%h;
            ctx.globalAlpha=.22+.20*(1+Math.sin(time*1.6+i))*.5;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(px,py,1+i%3*.65,0,Math.PI*2);ctx.fill();
          }
        }finally{ctx.restore();}
      }
      return Object.freeze({presets,settings,paint});
    })();
    window.__merLighting=merLighting;
    function openLightingLab(){
      if(document.getElementById("lightingLab"))return;
      const root=document.createElement("section");root.id="lightingLab";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;parent.append(e);return e;};
      add("h2","Laboratoire d’éclairage");
      add("p","Composition d’objets natifs · effets d’éclairage 2D expérimentaux · aucun changement dans le monde.");
      const row=add("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";
      const button=(name,action)=>{const b=add("button",name,row);b.type="button";b.style.minHeight="44px";b.onclick=action;return b;};
      function select(label,opts){const e=add("select","",row);e.setAttribute("aria-label",label);e.style.minHeight="44px";for(const [v,n] of opts){const o=add("option",n,e);o.value=v;}return e;}
      const sceneSelect=select("Décor",[["forest","Clairière"],["port","Port"]]);
      const preset=select("Ambiance",Object.entries(merLighting.presets).map(([v,p])=>[v,p.name]));preset.value="sunset";
      const layout=select("Comparaison",[["side","Côte à côte"],["before","Avant seul"],["after","Après seul"]]);
      const color=add("input","",row);color.type="color";color.setAttribute("aria-label","Couleur de lumière");color.style.cssText="width:60px;height:44px";
      const controls=add("div");controls.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0";
      const inputs={};
      for(const [key,name,min,max] of [["ambient","Luminosité",20,110],["intensity","Intensité",0,100],["shadow","Ombres",0,70],["direction","Direction",0,360],["fog","Brume",0,70],["motes","Particules",0,50]]){
        const l=add("label","",controls),caption=add("span",name,l),s=add("input","",l);s.type="range";s.min=min;s.max=max;s.step=1;s.setAttribute("aria-label",name);s.style.cssText="display:block;width:100%";inputs[key]={s,caption,name};
      }
      const grid=add("div");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:1000px;margin:auto";
      const cvs=[],boxes=[];
      for(const name of ["Avant · original","Après · éclairage"]){const box=add("div","",grid);boxes.push(box);add("strong",name,box);const cv=add("canvas","",box);cv.width=640;cv.height=440;cv.style.cssText="width:100%;display:block;border-radius:8px;background:#d9cdb6";cvs.push(cv);}
      const status=add("p");status.setAttribute("aria-live","polite");
      const output=add("textarea");output.readOnly=true;output.setAttribute("aria-label","Réglages JSON");output.style.cssText="display:none;width:100%;min-height:110px;box-sizing:border-box";
      function canvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
      function makeScene(id){
        const ground=canvas(640,440),g=ground.getContext("2d"),port=id==="port";
        const grad=g.createLinearGradient(0,0,0,440);grad.addColorStop(0,port?"#67a6b0":"#8ca873");grad.addColorStop(.48,port?"#99bfc0":"#a6bd79");grad.addColorStop(1,port?"#dbc594":"#c4b789");g.fillStyle=grad;g.fillRect(0,0,640,440);
        let seed=127;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        for(let i=0;i<230;i++){const x=rnd()*640,y=170+rnd()*270;g.fillStyle=i%2?"rgba(255,245,206,.16)":"rgba(62,71,42,.13)";g.fillRect(x,y,1+rnd()*6,1+rnd()*2);}
        const defs=port?[
          [135,270,5,(c,r)=>crate(c,0,0,1,.2)],[255,323,8,(c,r)=>barrel(c,0,0,1)],[415,280,7,(c,r)=>boulder(c,0,0,1,r)],[520,365,7,(c,r)=>fern(c,0,0,1,r)]
        ]:[
          [118,218,5,(c,r)=>coco(c,0,0,1,.6,-1.2)],[257,330,7,(c,r)=>fern(c,0,0,1,r)],[440,290,7,(c,r)=>boulder(c,0,0,1,r)],[525,365,8,(c,r)=>pool(c,0,0,1)],[175,375,5,(c,r)=>bigLeaf(c,0,0,1,r)]
        ];
        const objects=[],old=BUILD_IS;
        try{BUILD_IS=null;for(const [x,y,k,draw] of defs.sort((a,b)=>a[1]-b[1])){
          const sprite=canvas(260,260),c=sprite.getContext("2d");c.save();try{c.translate(130,192);c.scale(k,k);draw(c,rnd);}finally{c.restore();}
          const mask=canvas(260,260),m=mask.getContext("2d");m.drawImage(sprite,0,0);m.globalCompositeOperation="source-in";m.fillStyle="#13212a";m.fillRect(0,0,260,260);m.globalCompositeOperation="source-over";objects.push({sprite,mask,x,y,anchorX:130,anchorY:192});
        }}finally{BUILD_IS=old;}
        return {ground,objects};
      }
      let scene=null,raf=0,animated=false,last=0;
      function values(){const over={color:color.value};for(const [k,x] of Object.entries(inputs))over[k]=Number(x.s.value);return merLighting.settings(preset.value,over);}
      function redraw(now=0){
        raf=0;if(!root.isConnected)return;delete status.dataset.ready;
        try{
          if(!scene){scene=makeScene(sceneSelect.value);const c=cvs[0].getContext("2d");c.drawImage(scene.ground,0,0);for(const o of scene.objects)c.drawImage(o.sprite,o.x-o.anchorX,o.y-o.anchorY);}
          const p=values();merLighting.paint(cvs[1].getContext("2d"),scene,p,animated?now/1000:0);
          for(const x of Object.values(inputs))x.caption.textContent=x.name+" · "+x.s.value;
          status.textContent="Aperçu prêt · "+p.name+" · "+scene.objects.length+" objets natifs";status.dataset.ready="1";
        }catch(e){status.textContent="Erreur de rendu : "+e.message;animated=false;toggle.textContent="Animer";}
        if(animated)raf=requestAnimationFrame(redraw);
      }
      function schedule(){if(!raf)raf=requestAnimationFrame(redraw);}
      function defaults(){const p=merLighting.settings(preset.value);color.value=p.color;for(const [k,x] of Object.entries(inputs))x.s.value=p[k];schedule();}
      function setLayout(){grid.style.gridTemplateColumns=layout.value==="side"?"repeat(2,minmax(0,1fr))":"minmax(0,1fr)";boxes[0].style.display=layout.value==="after"?"none":"block";boxes[1].style.display=layout.value==="before"?"none":"block";}
      const toggle=button("Animer",()=>{animated=!animated;toggle.textContent=animated?"Arrêter":"Animer";if(!animated){cancelAnimationFrame(raf);raf=0;}schedule();});
      button("Réinitialiser",defaults);
      button("Exporter",()=>{output.style.display="block";output.value=JSON.stringify({schema:1,preset:preset.value,...values()},null,2);output.select();});
      button("Fermer",()=>{animated=false;cancelAnimationFrame(raf);root.remove();});
      sceneSelect.onchange=()=>{scene=null;schedule();};preset.onchange=defaults;layout.onchange=setLayout;color.oninput=schedule;for(const x of Object.values(inputs))x.s.oninput=schedule;
      document.body.append(root);defaults();setLayout();
    }
    // Native sprite inspection, entirely isolated from world placement and persistence.
    // Native depth review, isolated from the world, collision data and persistence.
    function openDepthReview(){
      if(document.getElementById("depthReview"))return;
      const root=document.createElement("section");root.id="depthReview";
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const el=document.createElement(tag);if(txt)el.textContent=txt;parent.append(el);return el;};
      add("h2","Profondeur graphique");add("p","Arbre et villageois natifs · comparaison ordre fixe / profondeur au sol. Aucun changement de la partie.");
      const row=add("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:12px;align-items:center";
      const close=add("button","Fermer",row);close.type="button";close.style.minHeight="44px";close.onclick=()=>root.remove();
      const label=add("label","Position du villageois",row),slider=add("input","",label);slider.type="range";slider.min="135";slider.max="265";slider.value="170";slider.step="1";slider.setAttribute("aria-label","Position du villageois");
      const checkLabel=add("label","Repères au sol",row),check=add("input","",checkLabel);check.type="checkbox";check.checked=true;
      const grid=add("div");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px";
      const views=[];
      for(const name of ["Ordre fixe (référence)","Tri par ancrage (candidat)"]){const panel=add("div","",grid);add("strong",name,panel);const cv=add("canvas","",panel);cv.width=480;cv.height=340;cv.style.cssText="display:block;width:100%;border-radius:8px";views.push(cv);}
      const status=add("p");status.setAttribute("role","status");
      const treeY=200,treeX=230,actorX=242;
      let tree=null;
      function render(){
        delete status.dataset.ready;delete status.dataset.error;
        try{
          if(!tree)tree=window.__merHomeTreePreviewA4b(0,0,false,true,true);
          const y=Number(slider.value),orders=[];
          for(let index=0;index<2;index++){
            const g=views[index].getContext("2d"),q=merCreateDepthQueue();
            g.clearRect(0,0,480,340);
            q.add("terrain","ground",0,c=>{c.fillStyle="#c5d3a6";c.fillRect(0,0,480,340);c.fillStyle="#dbcc9d";c.fillRect(0,187,480,45);});
            const shadow=(x,y,w)=>c=>{c.fillStyle="rgba(45,63,38,.22)";c.beginPath();c.ellipse(x,y,w,5,0,0,Math.PI*2);c.fill();};
            q.add("ombre-arbre","shadow",treeY,shadow(treeX,treeY,29));
            q.add("ombre-villageois","shadow",y,shadow(actorX,y,12));
            q.add("arbre","world",treeY,c=>c.drawImage(tree,treeX-240*.65,treeY-360*.65,480*.65,440*.65));
            q.add("villageois","world",index===0?treeY+1:y,c=>window.__merDepthFolkPreview(c,actorX,y));
            if(check.checked)q.add("reperes","overlay",0,c=>{for(const [x,yy,col] of [[treeX,treeY,"#145b50"],[actorX,y,"#a84432"]]){c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.moveTo(x-9,yy);c.lineTo(x+9,yy);c.moveTo(x,yy-5);c.lineTo(x,yy+5);c.stroke();}});
            orders.push(q.flush(g));
          }
          status.dataset.order=JSON.stringify(orders);status.dataset.ready="1";status.textContent=y<treeY?"Villageois derrière l’arbre":y>treeY?"Villageois devant l’arbre":"Même profondeur · ordre stable";
        }catch(e){status.dataset.error=e.message;status.textContent="Erreur : "+e.message;}
      }
      slider.oninput=render;check.onchange=render;document.body.append(root);render();
    }

    function openGraphicInspector(){
      if(document.getElementById("graphicInspector"))return;
      const root=document.createElement("section");root.id="graphicInspector";
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;parent.append(e);return e;};
      add("h2","Inspecteur graphique");add("p","Objets natifs · transformations expérimentales · aucune modification de l’île ou de la sauvegarde.");
      const row=add("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";
      const button=(name,action)=>{const b=add("button",name,row);b.type="button";b.style.minHeight="44px";b.onclick=action;return b;};
      const assets=merStudioAssets;
      const select=add("select","",row);select.setAttribute("aria-label","Objet à inspecter");select.style.minHeight="44px";
      for(const [id,name] of assets){const o=add("option",name,select);o.value=id;}
      const controls=add("div");controls.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0";
      const inputs={};
      for(const [key,name,min,max,value,step] of [["scale","Échelle",.25,2.5,1,.05],["rotation","Rotation",-180,180,0,1],["x","Position X",-200,200,0,1],["y","Position Y",-160,160,0,1],["opacity","Opacité",10,100,100,1],["zoom","Zoom",1,3,1,.1]]){
        const l=add("label","",controls),caption=add("span",name,l),s=add("input","",l);s.type="range";s.min=min;s.max=max;s.step=step;s.value=value;s.setAttribute("aria-label",name);s.style.cssText="display:block;width:100%";inputs[key]={s,caption,name,value};
      }
      const grid=add("div");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:1000px;margin:auto";
      const views=[];
      for(const name of ["Avant · original","Après · transformation"]){const box=add("div","",grid);add("strong",name,box);const cv=add("canvas","",box);cv.width=cv.height=480;cv.style.cssText="width:100%;display:block;border-radius:8px;background:#d9cdb6;touch-action:pan-y";views.push(cv);}
      const status=add("p");status.setAttribute("aria-live","polite");const metrics=add("p");
      const output=add("textarea");output.readOnly=true;output.setAttribute("aria-label","Transformation JSON");output.style.cssText="display:none;width:100%;min-height:110px;box-sizing:border-box";
      let sprite=null,bounds=null,raf=0,showBounds=true,flip=false;
      const values=()=>Object.fromEntries(Object.entries(inputs).map(([k,x])=>[k,Number(x.s.value)]));
      function prepare(){
        const c=document.createElement("canvas");c.width=c.height=640;const g=c.getContext("2d");const item=assets.find(x=>x[0]===select.value),old=BUILD_IS;let seed=127;
        const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        g.save();try{BUILD_IS=null;g.translate(320,390);g.scale(6,6);item[2](g,rnd);}finally{BUILD_IS=old;g.restore();}
        const data=g.getImageData(0,0,640,640).data;let l=640,t=640,r=-1,b=-1;
        for(let y=0;y<640;y++)for(let x=0;x<640;x++)if(data[(y*640+x)*4+3]>16){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
        if(r<l)throw Error("Objet vide");
        sprite=c;bounds={left:l-320,top:t-390,width:r-l+1,height:b-t+1};
      }
      function paint(cv,p,overlay){
        const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,480,480);g.fillStyle="#d9cdb6";g.fillRect(0,0,480,480);
        g.save();try{
          g.translate(240,270);g.scale(p.zoom,p.zoom);g.strokeStyle="rgba(57,73,71,.16)";g.lineWidth=1/p.zoom;
          for(let n=-480;n<=480;n+=24){g.beginPath();g.moveTo(n,-480);g.lineTo(n,480);g.stroke();g.beginPath();g.moveTo(-480,n);g.lineTo(480,n);g.stroke();}
          g.translate(p.x,p.y);g.rotate(p.rotation*Math.PI/180);g.scale(p.scale*(overlay&&flip?-1:1),p.scale);
          g.globalAlpha=p.opacity/100;g.drawImage(sprite,-320,-390);g.globalAlpha=1;
          if(overlay&&showBounds){g.lineWidth=1.5/(p.zoom*p.scale);g.strokeStyle="#087e82";g.setLineDash([6,4]);g.strokeRect(bounds.left,bounds.top,bounds.width,bounds.height);g.setLineDash([]);g.strokeStyle="#b24733";g.beginPath();g.moveTo(-8,0);g.lineTo(8,0);g.moveTo(0,-8);g.lineTo(0,8);g.stroke();}
        }finally{g.restore();}
      }
      function render(){raf=0;if(!root.isConnected)return;delete status.dataset.ready;try{
        if(!sprite)prepare();const p=values();paint(views[0],{scale:1,rotation:0,x:0,y:0,opacity:100,zoom:p.zoom},false);paint(views[1],p,true);
        for(const x of Object.values(inputs))x.caption.textContent=x.name+" · "+x.s.value;
        const a=p.rotation*Math.PI/180,w=bounds.width*p.scale/6,h=bounds.height*p.scale/6;
        metrics.textContent="Emprise visuelle native : "+(bounds.width/6).toFixed(1)+" × "+(bounds.height/6).toFixed(1)+" unités · après rotation : "+(Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a))).toFixed(1)+" × "+(Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a))).toFixed(1)+" unités. Hors collision.";
        status.textContent="Aperçu prêt · "+assets.find(x=>x[0]===select.value)[1];status.dataset.ready="1";
      }catch(e){status.textContent="Erreur de rendu : "+e.message;}}
      function schedule(){if(!raf)raf=requestAnimationFrame(render);}
      function reset(){for(const x of Object.values(inputs))x.s.value=x.value;flip=false;mirror.textContent="Miroir : non";schedule();}
      const mirror=button("Miroir : non",()=>{flip=!flip;mirror.textContent="Miroir : "+(flip?"oui":"non");schedule();});
      const box=button("Repères : oui",()=>{showBounds=!showBounds;box.textContent="Repères : "+(showBounds?"oui":"non");schedule();});
      button("Réinitialiser",reset);
      button("Exporter",()=>{output.style.display="block";const {zoom,...transform}=values();output.value=JSON.stringify({schema:1,asset:select.value,...transform,mirror:flip},null,2);output.select();});
      button("Fermer",()=>{cancelAnimationFrame(raf);root.remove();});
      select.onchange=()=>{sprite=null;reset();};for(const x of Object.values(inputs))x.s.oninput=schedule;
      document.body.append(root);schedule();
    }
    // Bounded cache and timing helpers. No save access and no per-frame DOM writes.
    function merBoundedCache(maxBytes,maxEntries){
      const map=new Map();let bytes=0,hits=0,misses=0,evictions=0;
      return {
        get(key){if(!map.has(key)){misses++;return undefined;}const item=map.get(key);map.delete(key);map.set(key,item);hits++;return item.value;},
        put(key,value,size){if(!Number.isFinite(size)||size<=0||size>maxBytes)return value;if(map.has(key)){bytes-=map.get(key).size;map.delete(key);}map.set(key,{value,size});bytes+=size;
          while(bytes>maxBytes||map.size>maxEntries){const k=map.keys().next().value;bytes-=map.get(k).size;map.delete(k);evictions++;}return value;},
        clear(){map.clear();bytes=0;},
        stats(){return {entries:map.size,estimatedBytes:bytes,maxBytes,maxEntries,hits,misses,evictions};}
      };
    }
    window.__merBoundedCache=merBoundedCache;
    const merPerf48=(()=>{
      const limit=180,work=new Float64Array(limit),intervals=new Float64Array(limit);let pos=0,n=0,prev=0,mode="initialisation",errors=0;
      const round=x=>Math.round(x*100)/100;
      function reset(next){if(mode!==next){mode=next;pos=n=prev=0;}}
      function record(now,elapsed,next,failed){reset(next);if(failed)errors++;if(next!=="jeu"){prev=0;return;}
        if(prev){const dt=now-prev;if(Number.isFinite(dt)&&dt>0){work[pos]=elapsed;intervals[pos]=dt;pos=(pos+1)%limit;n=Math.min(limit,n+1);}}
        prev=now;
      }
      function snapshot(){const w=Array.from(work.slice(0,n)).sort((a,b)=>a-b),d=Array.from(intervals.slice(0,n)).sort((a,b)=>a-b);
        const avg=a=>a.reduce((s,v)=>s+v,0)/a.length,p95=a=>a[Math.ceil(a.length*.95)-1];
        return {mode,samples:n,fps:n?round(1000/avg(d)):null,frameIntervalP95Ms:n?round(p95(d)):null,cpuFrameMeanMs:n?round(avg(w)):null,cpuFrameP95Ms:n?round(p95(w)):null,framesOver33ms:d.filter(v=>v>33.33).length,errors};
      }
      return {record,reset,snapshot};
    })();
    window.__merPerf48=merPerf48;
    function openPerformanceLab(){
      if(document.getElementById("performanceLab"))return;
      const root=document.createElement("section");root.id="performanceLab";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;root.append(e);return e;};
      add("h2","Performances du moteur");add("p","Mesures CPU JavaScript et intervalle entre images. Les estimations de mémoire concernent les surfaces RGBA, pas la mémoire totale du navigateur.");
      const data=add("pre","");data.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55";
      function read(){
        const surfaces=islands.filter(i=>i.sprite).map(i=>i.sprite);
        const memory=surfaces.reduce((n,c)=>n+c.width*c.height*4,0);
        const report={version:"3.0.11",jeu:window.__merLastGameplayPerf||null,etat:merPerf48.snapshot().mode,resolution:{largeur:canvas.width,hauteur:canvas.height,DPR:Math.round(DPR*100)/100,maximum:MAXDPR},iles:{chargees:surfaces.length,total:islands.length,rgbaEstimeOctets:memory},atlas:window.__merAtlasStats?.()||null,spritesMonde:window.__merWorldSpriteStats?.()||null,spritesArbres:window.__merTreeSpriteStats?.()||null,adaptation:window.__merAdaptiveStats?.()||null,comparateur:window.__islandInspectionStats||null};
        data.textContent=JSON.stringify(report,null,2);data.dataset.ready="1";return report;
      }
      const refresh=add("button","Actualiser");refresh.style.minHeight="44px";refresh.onclick=read;
      const exportBtn=add("button","Partager le diagnostic");exportBtn.style.cssText="min-height:44px;margin:6px";
      const exportField=add("textarea","");exportField.readOnly=true;exportField.hidden=true;exportField.setAttribute("aria-label","Diagnostic à copier");exportField.style.cssText="width:100%;min-height:140px;font-size:16px;box-sizing:border-box";
      exportBtn.onclick=()=>{exportField.value=JSON.stringify(read(),null,2);exportField.hidden=false;exportField.focus();exportField.select();};
      const close=add("button","Fermer");close.style.cssText="min-height:44px;margin-left:10px";close.onclick=()=>root.remove();
      document.body.append(root);read();
    }
    // One registry for native assets and all workshop entry points.
    