
    // Isolated native creature variation studio. Geometry is an affine preview, not a new anatomical rig.
    function openCreatureDesigner(){
      if(document.getElementById("creatureDesigner"))return;
      const root=document.createElement("section");root.id="creatureDesigner";root.setAttribute("aria-label","Créateur de monstres");
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;overflow:auto;background:#142b36;color:#fff4df;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(label,fn,parent=root)=>{const b=add("button",label,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      const heading=add("div","");heading.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";
      add("h2","Créateur de monstres",heading);
      let raf=0,running=false,last=0;
      button("Fermer",()=>{running=false;cancelAnimationFrame(raf);root.remove();},heading);
      add("p","Prototype de variantes · modèle natif, silhouette et matériau. Rien n'est ajouté au bestiaire ni à la sauvegarde.");
      const entries=[...(window.__merMarineStudio?.()||[]),...(window.__merMineStudio?.()||[])];
      const choice=(label,items)=>{const l=add("label",label),s=add("select","",l);s.setAttribute("aria-label",label);s.style.cssText="display:block;width:100%;min-height:44px;margin:4px 0 10px";for(const [id,name] of items){const o=add("option",name,s);o.value=id;}return s;};
      const model=choice("Modèle natif",entries.map(e=>[e.id,e.name+" · "+e.category]));
      const biome=choice("Biome cible",merArtPalettes.map(p=>[p[0],p[1]]));
      const mat=choice("Matière de variante",[["native","Matière originale"],...Object.entries(merMaterials.defs).map(([id,d])=>[id,d.name])]);
      const colorLabel=add("label","Teinte de la matière"),color=add("input","",colorLabel);color.type="color";color.value="#688f49";color.setAttribute("aria-label","Teinte de la matière");color.style.cssText="height:44px;width:80px;margin:4px";
      const swatches=add("div","");swatches.style.cssText="display:flex;gap:5px;margin:6px 0 12px;flex-wrap:wrap";
      function palette(){swatches.replaceChildren();for(const hex of merArtPalettes.find(p=>p[0]===biome.value)[2]){const b=button(hex,()=>{color.value=hex;if(mat.value==="native")mat.value="stone";refresh();},swatches);b.style.cssText="background:"+hex+";color:#fff;text-shadow:0 1px 3px #000,0 -1px 2px #000;min-height:44px;min-width:55px;flex:1;font-size:10px";}}
      biome.onchange=()=>{palette();refresh();};palette();
      const direction=choice("Orientation",[["0","Profil droit"],[String(Math.PI),"Profil gauche"],[String(Math.PI/2),"Face"],[String(-Math.PI/2),"Dos"]]);
      const slider=(label,min,max,step,value)=>{const l=add("label",label),i=add("input","",l);i.type="range";i.min=min;i.max=max;i.step=step;i.value=value;i.setAttribute("aria-label",label);i.style.cssText="width:100%;display:block;margin:4px 0 10px";return i;};
      const width=slider("Largeur relative",.7,1.3,.05,1),height=slider("Hauteur relative",.7,1.3,.05,1),speed=slider("Vitesse de lecture",.25,2,.25,1),rough=slider("Rugosité",0,100,5,45);
      const pair=add("div","");pair.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px";
      const canvases=["Original natif","Variante proposée"].map(label=>{const box=add("div","",pair);add("strong",label,box);const c=add("canvas","",box);c.width=c.height=480;c.style.cssText="display:block;width:100%;background:#c9bca5;border-radius:8px;margin:5px 0";return c;});
      const status=add("p","");status.setAttribute("role","status");
      const controls=add("div","");controls.style.cssText="display:flex;gap:8px;flex-wrap:wrap";
      const anim=button("Animer",()=>{running=!running;anim.textContent=running?"Pause":"Animer";refresh();},controls);
      button("Réinitialiser la variante",()=>{width.value=height.value=speed.value="1";mat.value="native";rough.value="45";refresh();},controls);
      const txt=add("textarea","");txt.readOnly=true;txt.hidden=true;txt.setAttribute("aria-label","Fiche monstre à copier");txt.style.cssText="width:100%;min-height:160px;box-sizing:border-box;font:14px monospace";
      button("Exporter le concept",()=>{if(status.dataset.ready!=="1")return;const e=entries.find(x=>x.id===model.value);txt.value=JSON.stringify({schema:"mer-creature-concept-1",bible:"1.0",base:"3.1.8",nativeId:e?.id,name:e?.name,biomeId:biome.value,orientation:Number(direction.value),silhouette:{width:Number(width.value),height:Number(height.value)},material:mat.value==="native"?null:{id:mat.value,color:color.value,roughness:Number(rough.value)},previewSpeed:Number(speed.value),approval:"candidate",limitations:"Affine silhouette and native time playback; no anatomical rig or attacks generated."},null,2);merArtBoardCapture("creature",JSON.parse(txt.value),canvases[1]);txt.hidden=false;txt.focus();txt.select();},controls);
      add("p","Les dimensions sont relatives au modèle natif. L'animation utilise les mouvements déjà disponibles ; les articulations et les nouvelles attaques nécessitent un futur modèle dédié.");
      const temp=document.createElement("canvas");temp.width=temp.height=480;
      function draw(now=0){
        if(!root.isConnected)return;
        if(running&&now-last<100){raf=requestAnimationFrame(draw);return;}last=now;
        const e=entries.find(x=>x.id===model.value);delete status.dataset.error;
        try{
          if(!e)throw Error("Modèle indisponible");
          const g=temp.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,480,480);g.save();
          let seed=127,old=Math.random;
          try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);g.translate(240,240);g.scale(e.scale*.44,e.scale*.44);e.draw(g,Number(direction.value),running?now/1000*Number(speed.value):.25);}finally{g.restore();Math.random=old;}
          const im=g.getImageData(0,0,480,480),a=im.data;let x0=480,y0=480,x1=-1,y1=-1;
          for(let y=0;y<480;y++)for(let x=0;x<480;x++)if(a[(y*480+x)*4+3]>5){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
          if(x1<x0||y1<y0)throw Error("Aperçu vide");
          if(x0<2||y0<2||x1>477||y1>477)throw Error("Modèle dépasse le cadre natif");
          for(let i=0;i<2;i++){
            const c=canvases[i].getContext("2d");c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,480,480);
            const sx=i?Number(width.value):1,sy=i?Number(height.value):1;
            const w=x1-x0+1,h=y1-y0+1,k=Math.min(340/w,340/h);
            c.drawImage(temp,x0,y0,w,h,(480-w*k*sx)/2,(480-h*k*sy)/2,w*k*sx,h*k*sy);
            if(i&&mat.value!=="native")merMaterials.recolor(c,480,480,mat.value,{color:color.value,roughness:Number(rough.value)});
          }
          status.textContent=e.name+" · comparaison isolée";status.dataset.ready="1";status.dataset.model=e.id;
        }catch(error){delete status.dataset.ready;status.dataset.error=error.message;status.textContent="Aperçu indisponible : "+error.message;}
        if(running)raf=requestAnimationFrame(draw);
      }
      function refresh(){cancelAnimationFrame(raf);last=0;draw(performance.now());}
      model.onchange=()=>{const e=entries.find(x=>x.id===model.value);direction.options[2].disabled=direction.options[3].disabled=e?.category==="Mer";if(direction.selectedOptions[0]?.disabled)direction.value="0";refresh();};
      for(const ctrl of [direction,mat,color,width,height,speed,rough])ctrl.oninput=refresh;
      document.body.append(root);model.onchange();
    }
