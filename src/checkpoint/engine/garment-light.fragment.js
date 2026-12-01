
    // Common preview light: preserves the silhouette and alpha, never used in live gameplay.
    const merArtLight=(()=>{
      const presets=Object.freeze({neutral:{name:"Neutre",tint:"#ffffff",strength:0,contrast:1},sun:{name:"Soleil tropical",tint:"#ffe2b0",strength:.23,contrast:1.04},mist:{name:"Brume froide",tint:"#b7d0de",strength:.22,contrast:.92},volcano:{name:"Reflets volcaniques",tint:"#ffad72",strength:.28,contrast:1.08},night:{name:"Nuit abyssale",tint:"#8daed6",strength:.3,contrast:.93}});
      function apply(g,w,h,id){
        const p=presets[id]||presets.neutral;if(!p.strength)return;
        const im=g.getImageData(0,0,w,h),a=im.data,t=[1,3,5].map(i=>parseInt(p.tint.slice(i,i+2),16)/255);
        for(let i=0;i<a.length;i+=4)if(a[i+3])for(let c=0;c<3;c++)a[i+c]=Math.max(0,Math.min(255,((a[i+c]-128)*p.contrast+128)*(1-p.strength+p.strength*t[c])));
        g.putImageData(im,0,0);
      }
      return Object.freeze({presets,apply});
    })();
    function openGarmentLab(){
      if(document.getElementById("garmentLab"))return;
      const root=document.createElement("section");root.id="garmentLab";root.setAttribute("aria-label","Générateur vestimentaire");root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;font:15px system-ui;touch-action:pan-y;padding-bottom:max(24px,env(safe-area-inset-bottom))";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(n,fn)=>{const b=add("button",n);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      let raf=0,playing=false,phase=0,last=0;
      add("h2","Générateur vestimentaire");button("Fermer",()=>{playing=false;cancelAnimationFrame(raf);root.remove();});
      add("p","Nouvelles découpes graphiques attachées au squelette natif. Aucun vêtement n’est enregistré dans la partie.");
      const choose=(n,items)=>{const l=add("label",n),s=add("select","",l);s.setAttribute("aria-label",n);s.style.cssText="display:block;width:100%;min-height:44px;margin:4px 0 10px";for(const [id,v] of items){const o=add("option",v,s);o.value=id;}return s;};
      const biome=choose("Biome cible",merArtPalettes.map(p=>[p[0],p[1]])),cut=choose("Découpe",[["tunic","Tunique"],["vest","Gilet"],["coat","Manteau"]]),sleeve=choose("Manches",[["short","Courtes"],["long","Longues"]]),collar=choose("Col",[["open","Ouvert"],["high","Montant"]]);
      const color=(n,hex)=>{const l=add("label",n),c=add("input","",l);c.type="color";c.value=hex;c.setAttribute("aria-label",n);c.style.cssText="height:44px;display:block;width:80px";return c;};
      const cloth=color("Tissu","#688f49"),trim=color("Finitions","#d77d63");
      const st=add("label"," Coutures"),stitches=add("input","",st);stitches.type="checkbox";stitches.checked=true;stitches.setAttribute("aria-label","Coutures");st.prepend(stitches);
      const view=choose("Orientation",[["0","Face"],[String(Math.PI/2),"Profil droit"],[String(Math.PI),"Dos"],[String(-Math.PI/2),"Profil gauche"]]);
      const light=choose("Éclairage commun",Object.entries(merArtLight.presets).map(([id,p])=>[id,p.name]));
      const pair=add("div","");pair.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px";
      const cvs=["Référence native","Nouvelle découpe"].map(n=>{const box=add("div","",pair);add("strong",n,box);const c=add("canvas","",box);c.width=c.height=512;c.style.cssText="display:block;width:100%;border-radius:8px;background:#d9cdb6";return c;});
      const status=add("p","");status.setAttribute("role","status");
      const anim=button("Marche",()=>{playing=!playing;anim.textContent=playing?"Repos":"Marche";schedule();});
      const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Fiche vêtement à copier");out.style.cssText="width:100%;min-height:150px;box-sizing:border-box";
      function base(){return {skin:"#dda98b",ear:"#d39c80",nose:"#cf947a",width:1,baseShirt:true,basePants:true,baseShoes:true,shirt:"#ead6ab",shirtShade:"#cdb287",pants:"#77765a",boots:"#5b3d2b",belt:"#a45442",hair:"#594137",hairStage:1,beard:1,band:"#80343f",hat:null,bootKind:null,cape:false,amulet:null,rings:[null,null],utility:null};}
      const shade=(hex,k)=>"#"+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k)).toString(16).padStart(2,"0")).join("");
      function config(){return {cut:cut.value,sleeve:sleeve.value,collar:collar.value,cloth:cloth.value,trim:trim.value,stitches:stitches.checked,highlight:shade(cloth.value,1.25)};}
      function render(now=0){raf=0;if(!root.isConnected)return;if(playing&&last&&now-last<100){raf=requestAnimationFrame(render);return;}if(playing)phase=(phase+Math.min(100,last?now-last:0)*.006)%(2*Math.PI);last=now;
        delete status.dataset.ready;delete status.dataset.error;
        try{const p=config();for(let i=0;i<2;i++){const cv=cvs[i],g=cv.getContext("2d"),look=base();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,512,512);if(i){look.baseShirt=false;look.shirt=p.cloth;look.shirtShade=shade(p.cloth,.7);}g.save();try{g.scale(.5,.5);window.__merArtHeroReference(g,look,Number(view.value),phase,playing,i?p:null);}finally{g.restore();}merArtLight.apply(g,512,512,light.value);}status.textContent="Découpe attachée au torse et aux articulations natives";status.dataset.ready="1";}
        catch(e){playing=false;anim.textContent="Marche";status.dataset.error=e.message;status.textContent="Erreur aperçu : "+e.message;}if(playing)raf=requestAnimationFrame(render);
      }
      function schedule(){cancelAnimationFrame(raf);last=0;delete status.dataset.ready;raf=requestAnimationFrame(render);}
      biome.onchange=()=>{const p=merArtPalettes.find(x=>x[0]===biome.value)[2];cloth.value=p[2];trim.value=p[4];schedule();};
      for(const ctrl of [cut,sleeve,collar,cloth,trim,stitches,view,light])ctrl.oninput=schedule;
      button("Exporter le concept",()=>{if(status.dataset.ready!=="1")return;const d={schema:"mer-garment-concept-1",bible:"1.0",base:"3.1.8",biomeId:biome.value,garment:config(),lighting:light.value,approval:"candidate",scope:"preview-only torso and sleeves; no equipment registration"};out.value=JSON.stringify(d,null,2);merArtBoardCapture("outfit",d,cvs[1]);out.hidden=false;out.focus();out.select();});
      add("p","Coupes expérimentales du torse et des manches ; pas encore de simulation physique du tissu. Éclairage colorimétrique commun de prévisualisation uniquement.");
      document.body.append(root);schedule();
    }
