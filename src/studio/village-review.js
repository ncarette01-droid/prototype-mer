    function openVillageReview(){
      if(document.getElementById("villageReview"))return;
      const root=document.createElement("section");root.id="villageReview";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      add("h2","Village · comparaison native");add("p","3.0.2 / 3.0.3 · mêmes modèles et proportions que dans le jeu. Aucun bâtiment n'est construit par cet aperçu.");
      const row=add("div","");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";
      const select=add("select","",row);select.setAttribute("aria-label","Bâtiment");select.style.minHeight="44px";
      const labels=[["house0","Maison de pêcheur"],["house1","Maison du village"],["well","Puits"],["bench1","Établi niveau 1"],["bench2","Établi niveau 2"],["bench3","Établi niveau 3"],["shop","Épave-boutique"]];
      for(const [id,name] of labels){const opt=add("option",name,select);opt.value=id;}
      const zoom=add("input","",row);zoom.type="range";zoom.min="1";zoom.max="3";zoom.step=".25";zoom.value="1";zoom.setAttribute("aria-label","Zoom bâtiment");
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:10px";
      const cvs=["Avant · 3.0.2","Après · 3.0.3"].map(name=>{const box=add("div","",grid);add("h3",name,box);const cv=add("canvas","",box);cv.width=720;cv.height=600;cv.style.cssText="width:100%;display:block;border-radius:8px;background:#d8d0b4";return cv;});
      const status=add("p","");
      status.setAttribute("role","status");
      function render(){delete status.dataset.ready;delete status.dataset.error;try{
        for(let i=0;i<2;i++){
          const cv=cvs[i],g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle="#d8d0b4";g.fillRect(0,0,cv.width,cv.height);
          const adapter=select.value==="shop"?window.__merVillageShopSprite:window.__merVillageBuildingSprite;
          if(typeof adapter!=="function")throw Error("Adaptateur de rendu natif indisponible : "+select.value);
          const sprite=select.value==="shop"?adapter(i===0):adapter(select.value,i===0);
          const k=Math.min(620/sprite.width,500/sprite.height)*Number(zoom.value);
          g.drawImage(sprite,(cv.width-sprite.width*k)/2,(cv.height-sprite.height*k)/2,sprite.width*k,sprite.height*k);
        }
        status.textContent="Aperçu natif · "+labels.find(x=>x[0]===select.value)[1]+" · "+zoom.value+"×";status.dataset.ready="1";
      }catch(e){status.dataset.error=e.message;status.textContent="Erreur : "+e.message;console.error(e);}}
      const close=add("button","Fermer",row);close.style.minHeight="44px";close.onclick=()=>root.remove();
      select.onchange=zoom.oninput=render;document.body.append(root);render();
    }
