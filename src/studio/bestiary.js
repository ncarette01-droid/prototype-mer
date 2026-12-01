    // Shared isolated preview panels. Each adapter calls the production renderer in its own scope.
    function openBestiaryStudio(){
      if(document.getElementById("bestiaryStudio"))return;
      const root=document.createElement("section");root.id="bestiaryStudio";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;font:15px system-ui";
      const head=document.createElement("h2");head.textContent="Atelier du bestiaire";root.append(head);
      const note=document.createElement("p");note.textContent="Modèles natifs du jeu. Aucun monstre n'est créé dans la partie.";root.append(note);
      const row=document.createElement("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px";root.append(row);
      const entries=[...(window.__merMarineStudio?.()||[]),...(window.__merMineStudio?.()||[])];
      const select=document.createElement("select");select.setAttribute("aria-label","Créature");select.style.cssText="min-height:44px;max-width:100%";row.append(select);
      for(const [category,list] of [["Mer",entries.filter(e=>e.category==="Mer")],["Mines",entries.filter(e=>e.category==="Mines")]]){
        const group=document.createElement("optgroup");group.label=category;
        for(const e of list){const opt=document.createElement("option");opt.value=e.id;opt.textContent=e.name;group.append(opt);}if(list.length)select.append(group);
      }
      const view=document.createElement("select");view.setAttribute("aria-label","Orientation");view.style.minHeight="44px";row.append(view);
      for(const [value,name] of [["0","Profil droit"],["3.141592653589793","Profil gauche"],["1.5707963267948966","Face"],["-1.5707963267948966","Dos"]]){const opt=document.createElement("option");opt.value=value;opt.textContent=name;view.append(opt);}
      const zoom=document.createElement("input");zoom.type="range";zoom.min="1";zoom.max="3";zoom.step=".25";zoom.value="1";zoom.setAttribute("aria-label","Zoom créature");row.append(zoom);
      const status=document.createElement("p");root.append(status);
      const cv=document.createElement("canvas");cv.width=cv.height=840;cv.style.cssText="display:block;width:min(100%,650px);margin:auto;border-radius:12px;aspect-ratio:1";root.append(cv);
      let animated=false,raf=0;const g=cv.getContext("2d");
      function draw(now=0){
        if(!root.isConnected)return;const e=entries.find(x=>x.id===select.value);delete status.dataset.ready;
        g.setTransform(1,0,0,1,0,0);const sky=g.createLinearGradient(0,0,0,840);sky.addColorStop(0,e?.category==="Mer"?"#376e83":"#565d59");sky.addColorStop(1,e?.category==="Mer"?"#164358":"#282d30");g.fillStyle=sky;g.fillRect(0,0,840,840);
        if(!e){status.textContent="Aucun modèle disponible";return;}
        const facing=Number(view.value);g.save();
        try{g.translate(420,420);const scale=e.scale*Number(zoom.value);g.scale(scale,scale);e.draw(g,facing,animated?now/1000:0);status.textContent=e.name+" · "+e.category+(e.category==="Mer"?" · profil latéral":" · orientation selon le modèle");status.dataset.ready="1";}
        catch(error){status.textContent="Erreur de rendu : "+error.message;}finally{g.restore();}
        if(animated)raf=requestAnimationFrame(draw);
      }
      function refresh(){cancelAnimationFrame(raf);draw(performance.now());}
      select.onchange=()=>{const e=entries.find(x=>x.id===select.value);view.options[2].disabled=view.options[3].disabled=e?.category==="Mer";if(view.selectedOptions[0]?.disabled)view.value="0";refresh();};
      zoom.oninput=view.onchange=refresh;
      const toggle=document.createElement("button");toggle.textContent="Animer";toggle.style.minHeight="44px";toggle.onclick=()=>{animated=!animated;toggle.textContent=animated?"Arrêter":"Animer";refresh();};row.append(toggle);
      const close=document.createElement("button");close.textContent="Fermer";close.style.cssText="min-height:44px;padding:8px 18px;margin:12px";close.onclick=()=>{animated=false;cancelAnimationFrame(raf);root.remove();};root.append(close);
      document.body.append(root);select.onchange();
    }
