
    // Decor composer: bounded layered previews of production-rendered native assets.
    // No collision, island placement, registry insertion or save mutation.
    function openCaveDecorReview(){
      if(document.getElementById("caveDecorReview"))return;
      const root=document.createElement("section");root.id="caveDecorReview";root.setAttribute("aria-label","Décors souterrains");
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const imageCache=new Map();add("h2","Décors souterrains");const close=add("button","Fermer");close.style.cssText="min-height:44px";close.onclick=()=>{imageCache.clear();for(const cv of cvs)cv.width=cv.height=1;root.remove();};
      add("p","Comparaison du motif rocheux commun et de la finition proposée. Les motifs et les salles types utilisent les peintres du jeu. Les salles types sont des modèles représentatifs, pas des captures de la carte générée.");
      const select=add("select","");select.setAttribute("aria-label","Décor de grotte");select.style.cssText="display:block;width:100%;min-height:44px;margin:12px 0";
      for(const [id,n] of [["strata","Strates rocheuses"],["roots","Racines anciennes"],["seep","Ruissellement"],["crystal","Cristaux"],["ruin","Vestige ancien"],["fungi","Champignons"],["cascade","Grande cascade"],["rootHall","Sanctuaire de racines"],["geode","Géode monumentale"],["vestige","Vestige ancien monumental"],["ensemble","Composition souterraine"],["room:wild","Salle sauvage"],["room:crystal","Salle cristalline"],["room:forgotten","Mine oubliée"],["room:water","Salle aquatique"],["room:relic","Salle relique"],["rare:sanctuary","Rare · Sanctuaire des racines"],["rare:vault","Rare · Cathédrale de cristal"],["rare:shrine","Rare · Observatoire englouti"],["secret:relic","Secret · Reliquaire"],["secret:crystal","Secret · Géode cachée"],["secret:root","Secret · Refuge des racines"],["ore:all","Minerais naturels"],["passage:open","Passage rocheux ouvert"],["passage:locked","Passage rocheux fermé"],["mine:rail","Rails anciens"],["mine:cart","Wagonnet ancien"],["edge:wild","Parois · Raccord naturel"],["edge:crystal","Parois · Strates minérales"],["wall:natural","Sortie murale · Roche"],["wall:timber","Sortie murale · Bois"],["wall:ancient","Sortie murale · Porte ancienne"],["wall:locked","Sortie murale · Porte fermée"]]){const o=add("option",n,select);o.value=id;}
      select.value="roots";
      const label=add("label","Zoom");const zoom=add("input","",label);zoom.type="range";zoom.min="1";zoom.max="2.5";zoom.step=".25";zoom.value="1";zoom.setAttribute("aria-label","Zoom grotte");zoom.style.cssText="width:100%;display:block";
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px";
      const cvs=["Roche de référence","Décor proposé"].map(n=>{const box=add("div","",grid);add("strong",n,box);const cv=add("canvas","",box);cv.width=480;cv.height=420;cv.style.cssText="width:100%;height:auto;display:block;background:#263a36";return cv;});
      const motionLabel=add("label","Instant de l’ambiance");const motion=add("input","",motionLabel);motion.type="range";motion.min="0";motion.max="8";motion.step=".5";motion.value="0";motion.setAttribute("aria-label","Instant de l’ambiance");motion.style.cssText="display:block;width:100%";
      const status=add("p","");status.setAttribute("role","status");
      function render(){delete status.dataset.ready;delete status.dataset.error;try{for(let i=0;i<2;i++){
        const cv=cvs[i];cv.width=480;cv.height=420;const g=cv.getContext("2d",{willReadFrequently:true});const key=[i,select.value,zoom.value,select.value.startsWith("room:")&&i?motion.value:0].join(":");if(imageCache.has(key)){const pixels=imageCache.get(key);imageCache.delete(key);imageCache.set(key,pixels);g.putImageData(pixels,0,0);continue;}g.setTransform(1,0,0,1,0,0);g.fillStyle="#263a36";g.fillRect(0,0,480,420);g.save();try{
          g.translate(240,205);g.scale(Number(zoom.value),Number(zoom.value));
          if(select.value.startsWith("wall:")){const kind=select.value.slice(5),locked=kind==="locked";g.fillStyle="#53665a";g.fillRect(-145,-125,290,210);g.fillStyle="#777d61";g.fillRect(-145,85,290,50);if(i)window.__merWallDoorPreview(g,{x:0,y:85,w:108,h:170},locked?"ancient":kind,locked);else window.__merMinePassagePreview(g,0,104,75,0,-1,locked);}
          else if(select.value.startsWith("edge:")){g.translate(-144,-204);window.__merRoomEdgesPreview(g,select.value.slice(5),i===1);}
          else if(select.value==="mine:rail"){g.scale(4,4);if(i){window.__merMineRailPreview(g,-45,0,0,0);window.__merMineRailPreview(g,0,0,38,-24);}else{g.strokeStyle="#b0a18a";g.lineWidth=1;for(const y of [-4,4]){g.beginPath();g.moveTo(-45,y);g.lineTo(45,y);g.stroke();}for(let x=-42;x<45;x+=8)g.fillRect(x,-7,2,14);}}
          else if(select.value==="mine:cart"){g.scale(6,6);if(i)window.__merMineCartPreview(g,0,0,false,true);else{g.fillStyle="#6f6050";g.beginPath();g.moveTo(-13,-12);g.lineTo(13,-12);g.lineTo(8,1);g.lineTo(-8,1);g.closePath();g.fill();for(const x of [-7,7]){g.beginPath();g.arc(x,3,3,0,Math.PI*2);g.fill();}}}
          else if(select.value==="ore:all"){for(const [j,k] of ["stone","coal","iron","gem"].entries()){const x=(j%2?70:-70),y=j<2?-60:60;g.save();g.translate(x,y);g.scale(4,4);if(i)window.__merMineOrePreview(g,k,0,0,23+j);else{g.fillStyle="#7b8780";g.beginPath();g.arc(0,0,9,0,Math.PI*2);g.fill();g.strokeStyle="#a5b0a3";g.lineWidth=.8;g.stroke();}g.restore();}}
          else if(select.value.startsWith("passage:")){if(i)window.__merMinePassagePreview(g,0,0,132,1,0,select.value.endsWith("locked"));else{g.strokeStyle="#a49b7b";g.fillStyle="#293a34";g.beginPath();g.ellipse(0,0,65,58,0,0,Math.PI*2);g.fill();g.stroke();for(let j=-2;j<=2;j++)g.fillRect(-40,j*14,80,2);}}
          else if(select.value.startsWith("secret:")){window.__merSecretAlcovePreview(g,-144,-120,288,240,select.value.slice(7),i===1);}
          else if(select.value.startsWith("rare:")){const rare=select.value.slice(5),type=({sanctuary:"wild",vault:"crystal",shrine:"water"})[rare];g.translate(-144,-204);window.__merRoomArtPreview(g,type,true,i?rare:null);}
          else if(select.value.startsWith("room:")){g.translate(-144,-204);window.__merRoomArtPreview(g,select.value.slice(5),i===1);if(i)window.__merRoomMotionPreview(g,select.value.slice(5),Number(motion.value));}
          else if(select.value==="ensemble"){
            g.fillStyle="#746e57";g.beginPath();g.ellipse(0,67,180,60,0,0,Math.PI*2);g.fill();
            for(const [id,x,y,s] of [["strata",-95,-45,110],["roots",0,-72,135],["seep",95,-45,110],["fungi",-115,32,70],["crystal",115,38,78],["ruin",0,-4,92]])window.__merCaveMotif(g,i?id:"strata",x,y,s,1);
          }else if(["cascade","rootHall","geode","vestige"].includes(select.value)){if(i)window.__merCaveLandmark(g,select.value,0,0,230,147);else window.__merCaveMotif(g,"strata",0,0,135,1);}else window.__merCaveMotif(g,i?select.value:"strata",0,0,135,1);
        }finally{g.restore();}
        const pixels=g.getImageData(0,0,480,420);g.putImageData(pixels,0,0);imageCache.set(key,pixels);while(imageCache.size>6)imageCache.delete(imageCache.keys().next().value);
      }status.textContent="Aperçu natif · sans modification de la carte";status.dataset.ready="1";}catch(e){status.textContent=e.message;status.dataset.error=e.message;}}
      select.oninput=select.onchange=zoom.oninput=zoom.onchange=motion.oninput=motion.onchange=render;document.body.append(root);render();
    }
    function openDecorDesigner(){
      if(document.getElementById("decorDesigner"))return;
      const root=document.createElement("section");root.id="decorDesigner";root.setAttribute("aria-label","Créateur de décors");
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(name,fn,parent=root)=>{const b=add("button",name,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      const head=add("div","");head.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";
      const cache=new Map();let frame=0;add("h2","Créateur de décors",head);button("Fermer",()=>{cancelAnimationFrame(frame);for(const s of cache.values())s.width=s.height=1;cache.clear();root.remove();},head);
      add("p","Compose jusqu’à trois éléments natifs, avec des matières, des proportions et des ancrages distincts. Aucune modification du monde.");
      button("Décors souterrains",openCaveDecorReview);
      function choice(parent,label,items){const l=add("label",label,parent),s=add("select","",l);s.setAttribute("aria-label",label);s.style.cssText="display:block;width:100%;min-height:44px;margin:4px 0 10px";for(const [id,n] of items){const o=add("option",n,s);o.value=id;}return s;}
      function range(parent,label,min,max,step,value){const l=add("label",label,parent),s=add("input","",l);s.type="range";s.min=min;s.max=max;s.step=step;s.value=value;s.setAttribute("aria-label",label);s.style.cssText="display:block;width:100%;margin:4px 0 8px";return s;}
      const biome=choice(root,"Biome cible",merArtPalettes.map(p=>[p[0],p[1]]));
      const presets=choice(root,"Composition de départ",[["single","Objet isolé"],["ruin","Ruine végétalisée"],["rockgarden","Rocaille tropicale"],["camp","Réserve du port"]]);
      const palette=add("div","");palette.style.cssText="display:flex;gap:4px;flex-wrap:wrap;margin:8px 0";
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px";
      const cvs=["Original natif","Composition proposée"].map(n=>{const box=add("div","",grid);add("strong",n,box);const c=add("canvas","",box);c.width=c.height=640;c.style.cssText="display:block;width:100%;height:auto;border-radius:8px;background:#d9cdb6";return c;});
      const status=add("p","");status.setAttribute("role","status");
      const modes=choice(root,"Fond de contrôle",[["sand","Sable"],["grass","Herbe"],["dark","Fond sombre"],["palette","Couleur du biome"]]);
      const guides=add("input","");guides.type="checkbox";guides.setAttribute("aria-label","Afficher les ancrages");guides.style.width="22px";const gl=add("label"," Afficher les ancrages");gl.prepend(guides);
      const slotHost=add("div","");
      const assetOptions=merStudioAssets.map(([id,n])=>[id,n]);
      const slots=[];
      for(let i=0;i<3;i++){
        const card=add("fieldset","",slotHost);card.style.cssText="border:1px solid #879e95;border-radius:10px;padding:10px;margin:12px 0";
        add("legend",i===0?"Élément principal":"Composant "+(i+1),card);
        const item=choice(card,"Objet "+(i+1),i===0?assetOptions:[["none","Aucun"],...assetOptions]);
        const mat=choice(card,"Matière "+(i+1),[["native","Originale"],...Object.entries(merMaterials.defs).map(([id,d])=>[id,d.name])]);
        const cl=add("label","Teinte "+(i+1),card),col=add("input","",cl);col.type="color";col.value="#688f49";col.setAttribute("aria-label","Teinte "+(i+1));col.style.cssText="height:44px;width:75px;display:block";
        const scale=range(card,"Taille "+(i+1),.3,1.3,.05,1);
        const x=range(card,"Position X "+(i+1),-120,120,5,0);
        const y=range(card,"Profondeur Y "+(i+1),-65,65,5,0);
        const layer=choice(card,"Plan "+(i+1),[["ground","Arrière-plan"],["world","Plan du monde"],["front","Premier plan"]]);layer.value="world";
        const mirror=add("input","",card);mirror.type="checkbox";mirror.setAttribute("aria-label","Miroir "+(i+1));add("span"," Symétrie horizontale",card);
        const s={item,mat,col,scale,x,y,layer,mirror};slots.push(s);
        for(const c of Object.values(s))c.oninput=schedule;
      }
      const selectedSlot=choice(root,"Appliquer la palette au composant",[["0","Élément principal"],["1","Composant 2"],["2","Composant 3"]]);
      function paintPalette(){palette.replaceChildren();const p=merArtPalettes.find(p=>p[0]===biome.value);for(const hex of p[2]){const b=button(hex,()=>{const s=slots[Number(selectedSlot.value)];s.col.value=hex;if(s.mat.value==="native")s.mat.value="stone";schedule();},palette);b.style.cssText="background:"+hex+";color:#fff;text-shadow:0 1px 3px #000;min-height:44px;min-width:55px;flex:1;font-size:10px";}}
      biome.onchange=()=>{paintPalette();schedule();};
      const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Fiche décor à copier");out.style.cssText="width:100%;min-height:180px;box-sizing:border-box;font:14px monospace";
      function values(){return slots.map((s,i)=>({slot:i,asset:s.item.value,material:s.mat.value==="native"?null:{id:s.mat.value,color:s.col.value},scale:Number(s.scale.value),x:Number(s.x.value),y:Number(s.y.value),layer:s.layer.value,mirror:s.mirror.checked})).filter(s=>s.asset!=="none");}
      function reset(){
        const data=({single:[["rock",1,0,0,"world"]],ruin:[["wall",1,0,-10,"world"],["fern",.55,-80,45,"front"],["bush",.55,95,20,"world"]],rockgarden:[["rock",1,0,0,"world"],["leaf",.72,-100,35,"front"],["flower",.35,85,40,"front"]],camp:[["crate",1,0,0,"world"],["barrel",.8,100,-25,"world"],["grass",.45,-90,45,"front"]]})[presets.value];
        slots.forEach((s,i)=>{const p=data[i]||["none",1,0,0,"world"];s.item.value=p[0];s.scale.value=String(p[1]);s.x.value=String(p[2]);s.y.value=String(p[3]);s.layer.value=p[4];s.mat.value="native";s.mirror.checked=false;});schedule();
      }
      presets.onchange=reset;modes.onchange=guides.onchange=schedule;paintPalette();
      function sprite(id){
        if(cache.has(id))return cache.get(id);
        const item=merStudioAssets.find(x=>x[0]===id);if(!item)throw Error("Objet inconnu : "+id);
        const scratch=document.createElement("canvas");scratch.width=scratch.height=1024;const g=scratch.getContext("2d");const prev=BUILD_IS,random=Math.random;let seed=127;
        const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        try{
          BUILD_IS=null;Math.random=rnd;g.translate(512,600);g.scale(6,6);item[2](g,rnd);
          const pixels=g.getImageData(0,0,1024,1024).data;let l=1024,t=1024,r=-1,b=-1;
          for(let yy=0;yy<1024;yy++)for(let xx=0;xx<1024;xx++)if(pixels[(yy*1024+xx)*4+3]>0){l=Math.min(l,xx);r=Math.max(r,xx);t=Math.min(t,yy);b=Math.max(b,yy);}
          if(r<l||l<2||t<2||r>1021||b>1021)throw Error("Objet vide ou coupé : "+id);
          const w=r-l+1,h=b-t+1,k=Math.min(220/w,220/h);
          const c=document.createElement("canvas");c.width=Math.max(1,Math.ceil(w*k));c.height=Math.max(1,Math.ceil(h*k));c.getContext("2d").drawImage(scratch,l,t,w,h,0,0,c.width,c.height);
          if(cache.size>=8){const first=cache.keys().next().value,old=cache.get(first);old.width=old.height=1;cache.delete(first);}cache.set(id,c);return c;
        }finally{Math.random=random;BUILD_IS=prev;scratch.width=scratch.height=1;}
      }
      const plane={ground:0,world:1,front:2};
      function render(cv,layers,overlay){
        const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);
        const bg={sand:"#e5cb93",grass:"#72a357",dark:"#253841",palette:merArtPalettes.find(p=>p[0]===biome.value)[2][1]}[modes.value];
        g.fillStyle=bg;g.fillRect(0,0,640,640);
        const sorted=[...layers].sort((a,b)=>plane[a.layer]-plane[b.layer]||a.y-b.y||a.slot-b.slot);
        const metadata=[];
        for(const p of sorted){
          const native=sprite(p.asset),w=native.width*p.scale,h=native.height*p.scale,x=320+p.x,y=435+p.y;
          if(x-w/2<1||x+w/2>639||y-h<1||y>639)throw Error("Le composant dépasse le cadre");
          let c=native;
          try{
            if(p.material){c=document.createElement("canvas");c.width=native.width;c.height=native.height;const ctx=c.getContext("2d");ctx.drawImage(native,0,0);merMaterials.recolor(ctx,c.width,c.height,p.material.id,{color:p.material.color});}
            g.save();try{g.translate(x,y);g.scale(p.mirror?-1:1,1);g.drawImage(c,-w/2,-h,w,h);}finally{g.restore();}
          }finally{if(c!==native)c.width=c.height=1;}
          metadata.push({slot:p.slot,anchor:[x,y],previewBounds:[x-w/2,y-h,w,h],layer:p.layer});
        }
        if(overlay&&guides.checked){for(const p of metadata){const [x,y,w,h]=p.previewBounds;g.strokeStyle="#087e82";g.setLineDash([6,4]);g.strokeRect(x,y,w,h);g.setLineDash([]);g.fillStyle="#a83232";g.beginPath();g.arc(...p.anchor,4,0,Math.PI*2);g.fill();}}
        return metadata;
      }
      let last=null;
      function refresh(){frame=0;if(!root.isConnected)return;delete status.dataset.ready;delete status.dataset.error;
        try{
          const all=values(),base=all[0];if(!base)throw Error("Choisis un objet principal");
          render(cvs[0],[{...base,material:null,scale:1,x:0,y:0,layer:"world",mirror:false}],false);last=render(cvs[1],all,true);
          status.textContent=all.length+" composant(s) · "+cache.size+" sprites en cache · composition isolée";status.dataset.ready="1";status.dataset.layers=String(all.length);
        }catch(e){last=null;status.dataset.error=e.message;status.textContent="Aperçu indisponible : "+e.message;}
      }
      function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(refresh);}
      const actions=add("div","");actions.style.cssText="display:flex;gap:8px;flex-wrap:wrap";
      button("Réinitialiser",reset,actions);
      button("Exporter le concept",()=>{if(!last||frame)return;out.value=JSON.stringify({schema:"mer-decor-concept-1",bible:"1.0",base:"3.1.8",biomeId:biome.value,components:values(),previewAnchors:last,approval:"candidate",scope:"normalized preview; no collision or production world coordinates"},null,2);merArtBoardCapture("decor",JSON.parse(out.value),cvs[1]);out.hidden=false;out.focus();out.select();},actions);
      add("p","Les composants sont normalisés pour la création visuelle. Les ancrages sont propres à cet aperçu : ils ne définissent pas encore les collisions ni les dimensions réelles en jeu.");
      document.body.append(root);reset();
    }
