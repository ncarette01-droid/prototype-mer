    function openAssetLibrary(){
      if(document.getElementById("assetLibrary"))return;
      const root=document.createElement("section");root.id="assetLibrary";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;font:15px system-ui";
      const head=document.createElement("h2");head.textContent="Bibliothèque graphique";root.append(head);
      const note=document.createElement("p");note.textContent="Objets rendus par les fonctions originales du moteur, isolés du monde et de la sauvegarde.";root.append(note);
      const toolbar=document.createElement("div");toolbar.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";root.append(toolbar);
      const assets=[
        ["Palmier",(g,r)=>coco(g,0,0,1,.6,-1.2)],
        ["Fougère",(g,r)=>fern(g,0,0,1,r)],
        ["Plante tropicale",(g,r)=>bigLeaf(g,0,0,1,r)],
        ["Buisson",(g,r)=>roundBush(g,0,0,1,r)],
        ["Herbes",(g,r)=>grassClump(g,0,0,1)],
        ["Fleur",(g,r)=>flower5(g,0,0,5,"#f7a2b9")],
        ["Roche",(g,r)=>boulder(g,0,0,1,r)],
        ["Bassin",(g,r)=>pool(g,0,0,1)],
        ["Colonne ancienne",(g,r)=>column(g,0,0,1,false,.3)],
        ["Mur de ruines",(g,r)=>wall(g,0,0,1,.15,40)],
        ["Caisse",(g,r)=>crate(g,0,0,1,.2)],
        ["Tonneau",(g,r)=>barrel(g,0,0,1)]
      ];
      const select=document.createElement("select");select.setAttribute("aria-label","Objet graphique");assets.forEach(([n],i)=>{const o=document.createElement("option");o.value=i;o.textContent=n;select.append(o);});toolbar.append(select);
      const range=document.createElement("input");range.type="range";range.min="2";range.max="14";range.step=".5";range.value="6";range.setAttribute("aria-label","Échelle de l’objet");toolbar.append(range);
      const bg=document.createElement("select");["Sable","Herbe","Fond neutre","Fond sombre"].forEach((n,i)=>{const o=document.createElement("option");o.textContent=n;o.value=i;bg.append(o);});toolbar.append(bg);
      const status=document.createElement("p");root.append(status);
      const cv=document.createElement("canvas");cv.width=cv.height=960;cv.style.cssText="display:block;width:min(100%,650px);margin:auto;border-radius:12px;aspect-ratio:1";root.append(cv);
      function render(){
        const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle=["#e5cb93","#72a357","#d7cdb8","#253841"][Number(bg.value)];g.fillRect(0,0,960,960);
        const k=Number(range.value);let seed=127;const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),previous=BUILD_IS;
        g.save();try{BUILD_IS=null;g.translate(480,530);g.scale(k,k);assets[Number(select.value)][1](g,r);status.textContent=assets[Number(select.value)][0]+" · "+k+"× · rendu natif";status.dataset.ready="1";}catch(e){delete status.dataset.ready;status.textContent="Erreur de rendu : "+e.message;}finally{BUILD_IS=previous;g.restore();}
      }
      select.onchange=range.oninput=bg.onchange=render;
      const close=document.createElement("button");close.textContent="Fermer";close.style.cssText="min-height:44px;margin:12px;padding:8px 18px";close.onclick=()=>root.remove();root.append(close);
      document.body.append(root);render();
    }
    function openWorkshopDiagnostics(){
      if(document.getElementById("workshopDiagnostics"))return;
      const root=document.createElement("section");root.id="workshopDiagnostics";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;font:15px system-ui";
      const h=document.createElement("h2");h.textContent="Diagnostic de l’atelier";root.append(h);
      const result=document.createElement("pre");result.style.cssText="white-space:pre-wrap;line-height:1.6";root.append(result);
      const info={version:"2.9.41",screen:innerWidth+" × "+innerHeight,DPR:devicePixelRatio||1,islands:islands.length,canvas2D:!!document.createElement("canvas").getContext("2d"),renderer:window.__islandInspectionStats||null,saveAccess:"Lecture seule ; aucun test destructif"};
      result.textContent=JSON.stringify(info,null,2);
      const close=document.createElement("button");close.textContent="Fermer";close.style.cssText="min-height:44px;padding:8px 18px";close.onclick=()=>root.remove();root.append(close);document.body.append(root);
    }
