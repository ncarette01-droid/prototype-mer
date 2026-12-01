    // Native sprite inspection, entirely isolated from world placement and persistence.
    function openGraphicInspector(){
      if(document.getElementById("graphicInspector"))return;
      const root=document.createElement("section");root.id="graphicInspector";
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;parent.append(e);return e;};
      add("h2","Inspecteur graphique");add("p","Objets natifs · transformations expérimentales · aucune modification de l’île ou de la sauvegarde.");
      const row=add("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";
      const button=(name,action)=>{const b=add("button",name,row);b.type="button";b.style.minHeight="44px";b.onclick=action;return b;};
      const assets=[
        ["palm","Palmier",(c,r)=>coco(c,0,0,1,.6,-1.2)],
        ["fern","Fougère",(c,r)=>fern(c,0,0,1,r)],
        ["leaf","Plante tropicale",(c,r)=>bigLeaf(c,0,0,1,r)],
        ["bush","Buisson",(c,r)=>roundBush(c,0,0,1,r)],
        ["grass","Herbes",(c,r)=>grassClump(c,0,0,1)],
        ["flower","Fleur",(c,r)=>flower5(c,0,0,5,"#f7a2b9")],
        ["rock","Roche",(c,r)=>boulder(c,0,0,1,r)],
        ["pool","Bassin",(c,r)=>pool(c,0,0,1)],
        ["column","Colonne ancienne",(c,r)=>column(c,0,0,1,false,.3)],
        ["wall","Mur de ruines",(c,r)=>wall(c,0,0,1,.15,40)],
        ["crate","Caisse",(c,r)=>crate(c,0,0,1,.2)],
        ["barrel","Tonneau",(c,r)=>barrel(c,0,0,1)]
      ];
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
