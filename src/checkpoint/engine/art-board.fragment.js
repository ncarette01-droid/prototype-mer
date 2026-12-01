
    // Temporary cross-laboratory review board. Never writes localStorage or gameplay state.
    const merArtBoard=(()=>{
      const records=new Map(),types=Object.freeze(["biome","creature","decor","weapon","outfit"]);
      const labels=Object.freeze({biome:"Terrain",creature:"Monstre",decor:"Décor",weapon:"Arme",outfit:"Équipement"});
      function capture(kind,descriptor,canvas){
        const id=String(kind==="biome"?descriptor.targetBiome:descriptor.biomeId);
        if(!types.includes(kind)||!merArtPalettes.some(p=>p[0]===id)||descriptor.approval!=="candidate")return false;
        try{
          const cv=document.createElement("canvas");cv.width=cv.height=256;
          const g=cv.getContext("2d");g.fillStyle="#d9cdb6";g.fillRect(0,0,256,256);
          const k=Math.min(256/canvas.width,256/canvas.height);
          g.drawImage(canvas,(256-canvas.width*k)/2,(256-canvas.height*k)/2,canvas.width*k,canvas.height*k);
          const image=cv.toDataURL("image/jpeg",.86);cv.width=cv.height=1;
          const json=JSON.stringify(descriptor);if(image.length>150000||json.length>20000)return false;
          records.set(id+":"+kind,{kind,biomeId:id,descriptor:JSON.parse(json),image});return true;
        }catch(e){return false;}
      }
      return {types,labels,capture,records,remove:(id,kind)=>records.delete(id+":"+kind)};
    })();
    function merArtBoardCapture(kind,descriptor,canvas){return merArtBoard.capture(kind,descriptor,canvas);}
    function openArtBoard(){
      if(document.getElementById("artBoard"))return;
      const root=document.createElement("section");root.id="artBoard";root.setAttribute("aria-label","Comparateur artistique global");
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(name,fn,parent=root)=>{const b=add("button",name,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      const head=add("div","");head.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";add("h2","Comparateur artistique",head);button("Fermer",()=>root.remove(),head);
      add("p","Les concepts exportés dans les cinq créateurs sont réunis ici par biome. Une proposition par catégorie et par biome. Les miniatures sont de vrais rendus de l’atelier, pas des éléments intégrés au monde.");
      const label=add("label","Univers à examiner"),select=add("select","",label);select.setAttribute("aria-label","Biome à comparer");select.style.cssText="width:100%;min-height:44px;display:block;margin:8px 0";
      for(const [id,n] of merArtPalettes){const o=add("option",n,select);o.value=id;}
      const swatches=add("div","");swatches.style.cssText="display:flex;gap:5px;margin:10px 0";
      const lightLabel=add("label","Éclairage commun"),light=add("select","",lightLabel);light.setAttribute("aria-label","Éclairage de la planche");light.style.cssText="display:block;width:100%;min-height:44px;margin:8px 0";
      for(const [id,p] of Object.entries(merArtLight.presets)){const o=add("option",p.name,light);o.value=id;}
      const summary=add("p","");summary.setAttribute("role","status");
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px";
      const heroBox=add("div","",grid);add("strong","Héros · référence commune",heroBox);
      const hero=add("canvas","",heroBox);hero.width=hero.height=512;hero.style.cssText="display:block;width:100%;border-radius:8px;background:#d9cdb6";
      try{const g=hero.getContext("2d");g.scale(.5,.5);window.__merArtHeroReference(g,{skin:"#dda98b",ear:"#d39c80",nose:"#cf947a",width:1,baseShirt:true,basePants:true,baseShoes:true,shirt:"#ead6ab",shirtShade:"#cdb287",pants:"#77765a",boots:"#5b3d2b",belt:"#a45442",hair:"#594137",hairStage:1,beard:1,band:"#80343f",hat:null,bootKind:null,cape:false,amulet:null,rings:[null,null],utility:null});}catch(e){add("p","Référence héros indisponible : "+e.message,heroBox);}
      const cards=merArtBoard.types.map(kind=>{const box=add("div","",grid);box.style.cssText="border:1px solid #879e95;border-radius:8px;padding:8px;min-width:0";add("strong",merArtBoard.labels[kind],box);return [kind,add("div","",box)];});
      const criteria=[["silhouette","Silhouettes lisibles"],["materials","Matières cohérentes"],["palette","Palette compatible"],["lighting","Lumières et contrastes"],["identity","Identité propre au biome"]];
      const reviewHost=add("div","");add("h3","Avis artistique",reviewHost);
      const reviewState=new Map(),checks=criteria.map(([id,n])=>{const l=add("label","",reviewHost);l.style.cssText="display:flex;align-items:center;gap:8px;min-height:44px";const c=add("input","",l);c.type="checkbox";c.setAttribute("aria-label",n);add("span",n,l);return [id,c];});
      const note=add("textarea","");note.setAttribute("aria-label","Avis global");note.placeholder="Ce qui fonctionne, ce qui doit être retravaillé…";note.style.cssText="width:100%;min-height:90px;box-sizing:border-box;font:16px system-ui";
      let current=select.value;
      function keep(){reviewState.set(current,{criteria:Object.fromEntries(checks.map(([id,c])=>[id,c.checked])),note:note.value});}
      function refresh(){
        current=select.value;swatches.replaceChildren();const palette=merArtPalettes.find(p=>p[0]===current);
        for(const hex of palette[2]){const e=add("span",hex,swatches);e.style.cssText="background:"+hex+";flex:1;padding:10px 0;text-align:center;font-size:10px;color:white;text-shadow:0 1px 3px #000";}
        let count=0;
        for(const [kind,box] of cards){
          box.replaceChildren();const rec=merArtBoard.records.get(current+":"+kind);
          if(!rec){add("p","Aucun concept exporté",box);continue;}
          count++;const im=add("img","",box);im.src=rec.image;im.alt=merArtBoard.labels[kind]+" proposé";im.style.cssText="display:block;width:100%;height:auto;border-radius:6px";
          if(light.value!=="neutral"){const source=rec.image,selectedLight=light.value;im.onload=()=>{im.onload=null;if(!im.isConnected||light.value!==selectedLight)return;const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");g.drawImage(im,0,0);merArtLight.apply(g,256,256,selectedLight);im.src=c.toDataURL("image/jpeg",.9);c.width=c.height=1;};im.src=source;}
          add("p","Proposition à examiner",box);
          button("Retirer",()=>{merArtBoard.remove(current,kind);refresh();},box);
        }
        summary.textContent=count+" / 5 concepts pour "+palette[1];summary.dataset.count=String(count);
        const saved=reviewState.get(current);for(const [id,c] of checks)c.checked=!!saved?.criteria[id];note.value=saved?.note||"";
      }
      select.onchange=()=>{keep();refresh();};light.onchange=()=>{keep();refresh();};for(const [,c] of checks)c.onchange=keep;note.oninput=keep;
      const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Dossier artistique à copier");out.style.cssText="width:100%;min-height:180px;box-sizing:border-box;font:14px monospace";
      button("Exporter le dossier du biome",()=>{keep();const p=merArtPalettes.find(p=>p[0]===current);out.value=JSON.stringify({schema:"mer-biome-board-1",bible:"1.0",base:"3.1.8",biomeId:current,palette:p[2],previewLighting:light.value,concepts:merArtBoard.types.map(k=>merArtBoard.records.get(current+":"+k)?.descriptor).filter(Boolean),review:reviewState.get(current),approval:"candidate"},null,2);out.hidden=false;out.focus();out.select();});
      add("p","Éléments agrandis séparément : pas d’échelle relative garantie. Les concepts restent en mémoire pendant la session ; exporte le dossier avant de recharger le jeu. Les avis n’approuvent pas automatiquement une intégration.");
      document.body.append(root);refresh();
    }
