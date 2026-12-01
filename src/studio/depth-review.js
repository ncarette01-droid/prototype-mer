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
      const tree=window.__merHomeTreePreviewA4b(0,0,false,true,true);
      const [folkName,folkOutfit]=Object.entries(OUTFIT)[0];
      function render(){
        delete status.dataset.ready;delete status.dataset.error;
        try{
          const y=Number(slider.value),orders=[];
          for(let index=0;index<2;index++){
            const g=views[index].getContext("2d"),q=merCreateDepthQueue();
            g.clearRect(0,0,480,340);
            q.add("terrain","ground",0,c=>{c.fillStyle="#c5d3a6";c.fillRect(0,0,480,340);c.fillStyle="#dbcc9d";c.fillRect(0,187,480,45);});
            const shadow=(x,y,w)=>c=>{c.fillStyle="rgba(45,63,38,.22)";c.beginPath();c.ellipse(x,y,w,5,0,0,Math.PI*2);c.fill();};
            q.add("ombre-arbre","shadow",treeY,shadow(treeX,treeY,29));
            q.add("ombre-villageois","shadow",y,shadow(actorX,y,12));
            q.add("arbre","world",treeY,c=>c.drawImage(tree,treeX-240*.65,treeY-360*.65,480*.65,440*.65));
            q.add("villageois","world",index===0?treeY+1:y,c=>{c.translate(actorX,y-33);c.scale(1.35,1.35);folkBody(c,folkOutfit,folkName,0,0);});
            if(check.checked)q.add("reperes","overlay",0,c=>{for(const [x,yy,col] of [[treeX,treeY,"#145b50"],[actorX,y,"#a84432"]]){c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.moveTo(x-9,yy);c.lineTo(x+9,yy);c.moveTo(x,yy-5);c.lineTo(x,yy+5);c.stroke();}});
            orders.push(q.flush(g));
          }
          status.dataset.order=JSON.stringify(orders);status.dataset.ready="1";status.textContent=y<treeY?"Villageois derrière l’arbre":y>treeY?"Villageois devant l’arbre":"Même profondeur · ordre stable";
        }catch(e){status.dataset.error=e.message;status.textContent="Erreur : "+e.message;}
      }
      slider.oninput=render;check.onchange=render;document.body.append(root);render();
    }
