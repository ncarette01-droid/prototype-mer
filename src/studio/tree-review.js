    function openHomeTreeReview(){
      if(document.getElementById("homeTreeReview"))return;
      const root=document.createElement("section");root.id="homeTreeReview";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      add("h2","Arbres · comparaison native");add("p","3.0.4 / 3.0.5 · mêmes parties graphiques que dans le jeu, sans modifier la partie.");
      const row=add("div","");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";
      const select=add("select","",row);select.setAttribute("aria-label","Arbre");select.style.minHeight="44px";
      const variants=[[0,0,false,"Palmier de plage A"],[1,0,false,"Palmier de plage B"],[2,1,false,"Palmier de jungle"],[3,1,true,"Arbre ancien"]];
      variants.forEach((v,i)=>{const o=add("option",v[3],select);o.value=i;});
      const zoom=add("input","",row);zoom.type="range";zoom.min="1";zoom.max="2";zoom.step=".25";zoom.value="1";zoom.setAttribute("aria-label","Zoom arbre");
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:10px";
      const cvs=["Avant · 3.0.4","Après · 3.0.5"].map(label=>{const box=add("div","",grid);add("h3",label,box);const cv=add("canvas","",box);cv.width=720;cv.height=660;cv.style.cssText="width:100%;display:block;border-radius:8px";return cv;});
      const status=add("p","");status.setAttribute("role","status");
      function render(){delete status.dataset.ready;delete status.dataset.error;try{
        const [v,j,ancient]=variants[Number(select.value)],k=Number(zoom.value);
        cvs.forEach((cv,i)=>{const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle="#a4bd88";g.fillRect(0,0,720,660);const sprite=window.__merHomeTreePreview(v,j,ancient,i===1);g.drawImage(sprite,360-240*k,330-220*k,480*k,440*k);});
        status.textContent=variants[Number(select.value)][3]+" · "+k+"×";status.dataset.ready="1";
      }catch(e){status.dataset.error=e.message;status.textContent="Erreur : "+e.message;}}
      const close=add("button","Fermer",row);close.style.minHeight="44px";close.onclick=()=>root.remove();select.onchange=zoom.oninput=render;document.body.append(root);render();
    }
