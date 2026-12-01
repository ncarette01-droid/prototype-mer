    // One registry for native assets and all workshop entry points.
    const merStudioAssets=Object.freeze([
      ["palm","Palmier",(g,r)=>coco(g,0,0,1,.6,-1.2)],
      ["fern","Fougère",(g,r)=>fern(g,0,0,1,r)],
      ["leaf","Plante tropicale",(g,r)=>bigLeaf(g,0,0,1,r)],
      ["bush","Buisson",(g,r)=>roundBush(g,0,0,1,r)],
      ["grass","Herbes",(g,r)=>grassClump(g,0,0,1)],
      ["flower","Fleur",(g,r)=>flower5(g,0,0,5,"#f7a2b9")],
      ["rock","Roche",(g,r)=>boulder(g,0,0,1,r)],
      ["pool","Bassin",(g,r)=>pool(g,0,0,1)],
      ["column","Colonne ancienne",(g,r)=>column(g,0,0,1,false,.3)],
      ["wall","Mur de ruines",(g,r)=>wall(g,0,0,1,.15,40)],
      ["crate","Caisse",(g,r)=>crate(g,0,0,1,.2)],
      ["barrel","Tonneau",(g,r)=>barrel(g,0,0,1)]
    ].map(a=>Object.freeze(a)));
    function merStudioDraw(id,g,r){const a=merStudioAssets.find(a=>a[0]===id);if(!a)throw Error("Objet inconnu : "+id);return a[2](g,r);}
    const merStudioEntries=Object.freeze([
      ["Personnages","Personnage","Silhouette, coiffures et équipements","equipmentStudio",()=>window.openEquipmentStudio()],
      ["Personnages","Animations","Marche, ralenti et articulations","motionLab",()=>window.openMotionLab()],
      ["Personnages","Bestiaire","Créatures et animations","bestiaryStudio",()=>openBestiaryStudio()],
      ["Décors","Îles","Comparaisons, zoom HD et export","islandComparison",()=>openIslandComparison()],
      ["Décors","Bibliothèque graphique","Objets natifs, échelle et fonds","assetLibrary",()=>openAssetLibrary()],
      ["Décors","Inspecteur graphique","Dimensions et transformations","graphicInspector",()=>openGraphicInspector()],
      ["Rendu","Matériaux","Couleurs, textures et comparaison","materialLab",()=>openMaterialLab()],
      ["Rendu","Éclairage","Ambiances, ombres et effets","lightingLab",()=>openLightingLab()],
      ["Technique","Performances","FPS, mémoire et résolution","performanceLab",()=>openPerformanceLab()],
      ["Technique","Diagnostic","État du moteur et résolution","workshopDiagnostics",()=>openWorkshopDiagnostics()]
    ].map(a=>Object.freeze(a)));
    function openWorkshopHub(){
      if(document.getElementById("workshopHub"))return;
      const root=document.createElement("section");root.id="workshopHub";root.setAttribute("aria-label","Atelier");
      root.style.cssText="position:fixed;inset:0;z-index:2147483646;background:linear-gradient(160deg,#142b36,#203e44);color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-top:max(16px,env(safe-area-inset-top));padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const panel=document.createElement("div");panel.style.cssText="width:min(100%,760px);margin:auto";root.append(panel);
      const header=document.createElement("div");header.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:12px";panel.append(header);
      const h=document.createElement("h2");h.textContent="Atelier";header.append(h);
      const back=document.createElement("button");back.type="button";back.textContent="Retour";back.style.cssText="min-height:44px;padding:8px 16px";back.onclick=()=>root.remove();header.append(back);
      const p=document.createElement("p");p.textContent="Studio graphique · 2.9.50 · 10 outils indépendants de ta partie";panel.append(p);
      const search=document.createElement("input");search.type="search";search.placeholder="Rechercher un outil…";search.setAttribute("aria-label","Rechercher un outil");search.style.cssText="box-sizing:border-box;width:100%;min-height:44px;padding:10px;margin-bottom:12px";panel.append(search);
      const groups=document.createElement("div");panel.append(groups);
      const empty=document.createElement("p");empty.textContent="Aucun outil trouvé.";empty.hidden=true;panel.append(empty);
      const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
      function render(){
        const q=norm(search.value.trim());groups.replaceChildren();let visible=0;
        for(const cat of ["Personnages","Décors","Rendu","Technique"]){
          const entries=merStudioEntries.filter(a=>a[0]===cat&&norm(a.slice(0,3).join(" ")).includes(q));if(!entries.length)continue;
          visible+=entries.length;const section=document.createElement("section"),title=document.createElement("h3");title.textContent=cat;title.style.cssText="font-size:15px;margin:12px 0 7px;color:#dfc68c";section.append(title);
          const grid=document.createElement("div");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:8px";section.append(grid);
          for(const [,label,desc,id,fn] of entries){
            const b=document.createElement("button");b.type="button";b.dataset.panel=id;b.style.cssText="text-align:left;padding:12px;border:1px solid #879e95;border-radius:10px;background:#284e58;color:#fff4df;min-height:72px";
            const strong=document.createElement("strong"),small=document.createElement("div");strong.textContent=label;small.textContent=desc;small.style.cssText="font-size:12px;margin-top:5px;opacity:.85";b.append(strong,small);b.onclick=fn;grid.append(b);
          }
          groups.append(section);
        }
        empty.hidden=visible!==0;
      }
      search.oninput=render;render();document.body.append(root);
    }
    window.__merWorkshopIsOpen=()=>!!document.getElementById("workshopHub")||merStudioEntries.some(a=>!!document.getElementById(a[3]));
