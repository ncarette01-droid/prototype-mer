    // Shared opt-in material renderer: the default world remains untouched.
    const merMaterials=(()=>{
      const defs=Object.freeze({
        wood:Object.freeze({name:"Bois",color:"#b48a58",roughness:70,shine:10,contrast:105,shadow:25}),
        stone:Object.freeze({name:"Pierre",color:"#9a9b8a",roughness:80,shine:8,contrast:110,shadow:30}),
        metal:Object.freeze({name:"Métal",color:"#aebbc2",roughness:20,shine:65,contrast:125,shadow:25}),
        sand:Object.freeze({name:"Sable",color:"#e5c28a",roughness:75,shine:5,contrast:90,shadow:12}),
        water:Object.freeze({name:"Eau",color:"#47b7c8",roughness:12,shine:55,contrast:105,shadow:15}),
        foliage:Object.freeze({name:"Végétation",color:"#71a658",roughness:45,shine:20,contrast:115,shadow:25})
      });
      const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
      function settings(id,over={}){
        if(!Object.hasOwn(defs,id))throw Error("Matériau inconnu");
        const d=defs[id],out={...d};
        if(typeof over.color==="string"&&/^#[0-9a-f]{6}$/i.test(over.color))out.color=over.color;
        for(const [k,min,max] of [["roughness",0,100],["shine",0,100],["contrast",50,150],["shadow",0,60]]){
          if(Number.isFinite(over[k]))out[k]=clamp(over[k],min,max);
        }
        return out;
      }
      function transform(image,id,over={}){
        const p=settings(id,over),a=image.data,w=image.width,h=image.height;
        const rgb=[1,3,5].map(i=>parseInt(p.color.slice(i,i+2),16));
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const i=(y*w+x)*4;if(!a[i+3])continue;
          const l=(a[i]*.2126+a[i+1]*.7152+a[i+2]*.0722)/255;
          const t=clamp((l-.5)*p.contrast/100+.5,0,1);
          const hash=(Math.imul(x+1,374761393)^Math.imul(y+1,668265263))>>>0;
          const noise=(((hash^(hash>>>13))>>>0)%1024/1023-.5)*p.roughness*.38;
          const grain=id==="wood"?Math.sin(y*.28+Math.sin(x*.035)*2)*p.roughness*.12:0;
          const glint=Math.pow(t,6)*p.shine*.68;
          const dark=(1-t)*(1-t)*p.shadow*.5;
          for(let k=0;k<3;k++)a[i+k]=clamp(rgb[k]*(.32+t*1.25)+glint-dark+noise+grain,0,255);
        }
        return image;
      }
      // Operates on an isolated canvas only; caller decides which sprite uses a material.
      function recolor(ctx,w,h,id,over){ctx.putImageData(transform(ctx.getImageData(0,0,w,h),id,over),0,0);}
      return Object.freeze({defs,settings,transform,recolor});
    })();
    window.__merMaterials=merMaterials;
    function openMaterialLab(){
      if(document.getElementById("materialLab"))return;
      const root=document.createElement("section");root.id="materialLab";
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;parent.append(e);return e;};
      add("h2","Laboratoire de matériaux");
      add("p","Comparaison isolée · aucun changement dans la partie. Les paramètres sont expérimentaux.");
      const controls=add("div");controls.style.cssText="display:flex;flex-wrap:wrap;gap:12px;align-items:center";
      const select=add("select","",controls);select.setAttribute("aria-label","Matériau");select.style.minHeight="44px";
      for(const [id,p] of Object.entries(merMaterials.defs)){const o=add("option",p.name,select);o.value=id;}
      const color=add("input","",controls);color.type="color";color.setAttribute("aria-label","Couleur du matériau");color.style.cssText="width:60px;height:44px";
      const reset=add("button","Réinitialiser",controls);reset.style.minHeight="44px";
      const close=add("button","Fermer",controls);close.style.minHeight="44px";
      const sliderGrid=add("div");sliderGrid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin:12px 0";
      const inputs={};
      for(const [key,label,min,max] of [["roughness","Rugosité",0,100],["shine","Reflets",0,100],["contrast","Contraste",50,150],["shadow","Ombres",0,60],["zoom","Zoom",2,12]]){
        const wrap=add("label","",sliderGrid),caption=add("span",label,wrap),input=add("input","",wrap);input.type="range";input.min=min;input.max=max;input.step=1;input.setAttribute("aria-label",label);input.style.cssText="width:100%;display:block";inputs[key]={input,caption,label};
      }
      const grid=add("div");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:950px;margin:auto";
      const views=[];
      for(const name of ["Avant · original","Après · matériau"]){const box=add("div","",grid);add("strong",name,box);const cv=add("canvas","",box);cv.width=cv.height=480;cv.style.cssText="width:100%;display:block;background:linear-gradient(145deg,#e1dac6,#a0ada3);border-radius:8px";views.push(cv);}
      const status=add("p");status.setAttribute("aria-live","polite");
      const details=add("p");details.style.opacity=".85";
      const exportButton=add("button","Exporter les réglages");exportButton.style.minHeight="44px";
      const output=add("textarea");output.readOnly=true;output.hidden=true;output.setAttribute("aria-label","Réglages JSON");output.style.cssText="display:block;width:100%;min-height:100px;box-sizing:border-box";output.style.display="none";
      const native={
        wood:["Caisse",(g,r)=>crate(g,0,0,1,.2)],
        stone:["Roche",(g,r)=>boulder(g,0,0,1,r)],
        water:["Bassin",(g,r)=>pool(g,0,0,1)],
        foliage:["Fougère",(g,r)=>fern(g,0,0,1,r)]
      };
      let raf=0;
      function values(){const over={color:color.value};for(const k of ["roughness","shine","contrast","shadow"])over[k]=Number(inputs[k].input.value);return over;}
      function render(){
        raf=0;if(!root.isConnected)return;delete status.dataset.ready;
        const id=select.value,p=values(),a=views[0].getContext("2d"),b=views[1].getContext("2d");
        for(const g of [a,b]){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,480,480);}
        try{
          const obj=native[id];
          if(obj){
            const previous=BUILD_IS;let seed=127;
            const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
            a.save();try{BUILD_IS=null;a.translate(240,270);const k=Number(inputs.zoom.input.value);a.scale(k,k);obj[1](a,r);}finally{BUILD_IS=previous;a.restore();}
          }else{
            // Metal and sand are neutral samples, not yet linked to a native sprite.
            const k=Number(inputs.zoom.input.value)/6;a.save();a.translate(240,240);a.scale(k,k);
            const g=a.createLinearGradient(-100,-100,100,100);g.addColorStop(0,id==="metal"?"#dce4e5":"#f2dfb6");g.addColorStop(.55,id==="metal"?"#84919a":"#d4b377");g.addColorStop(1,id==="metal"?"#40484d":"#a68a50");
            a.fillStyle=g;a.beginPath();a.ellipse(0,0,103,84,0,0,Math.PI*2);a.fill();a.restore();
          }
          b.drawImage(views[0],0,0);merMaterials.recolor(b,480,480,id,p);
          for(const [key,x] of Object.entries(inputs))x.caption.textContent=x.label+" · "+x.input.value+(key==="zoom"?"×":"");
          details.textContent=obj?"Objet natif : "+obj[0]+" · recoloration du sprite entier.":"Échantillon de surface · aucun objet natif associé pour le moment.";
          status.textContent="Aperçu prêt · "+merMaterials.defs[id].name;status.dataset.ready="1";
        }catch(e){status.textContent="Erreur de rendu : "+e.message;}
      }
      function schedule(){if(!raf)raf=requestAnimationFrame(render);}
      function defaults(){const p=merMaterials.settings(select.value);color.value=p.color;for(const k of ["roughness","shine","contrast","shadow"])inputs[k].input.value=p[k];inputs.zoom.input.value=6;schedule();}
      select.onchange=reset.onclick=defaults;color.oninput=schedule;for(const x of Object.values(inputs))x.input.oninput=schedule;
      exportButton.onclick=()=>{output.hidden=false;output.style.display="block";output.value=JSON.stringify({schema:1,material:select.value,...values()},null,2);output.select();};
      close.onclick=()=>{cancelAnimationFrame(raf);root.remove();};document.body.append(root);defaults();
    }
