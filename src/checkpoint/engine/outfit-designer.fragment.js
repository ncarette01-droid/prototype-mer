
    // Equipment concept designer, native hero rig. No registration, inventory or save changes.
    function openOutfitDesigner(){
      if(document.getElementById("outfitDesigner"))return;
      const root=document.createElement("section");root.id="outfitDesigner";root.setAttribute("aria-label","Créateur d’équipements");
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(name,fn,parent=root)=>{const b=add("button",name,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      const head=add("div","");head.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";
      let frame=0,running=false,clock=0;add("h2","Créateur d’équipements",head);button("Fermer",()=>{running=false;cancelAnimationFrame(frame);root.remove();},head);
      add("p","Composer une tenue à partir du héros natif. Couleurs, accessoires et vues synchronisées ; aucune modification de ton personnage en jeu.");
      function choose(parent,label,items){const l=add("label",label,parent),s=add("select","",l);s.setAttribute("aria-label",label);s.style.cssText="display:block;width:100%;min-height:44px;margin:4px 0 10px";for(const [id,n] of items){const o=add("option",n,s);o.value=id;}return s;}
      const biome=choose(root,"Biome cible",merArtPalettes.map(p=>[p[0],p[1]]));
      const view=choose(root,"Orientation",[["0","Face"],[String(Math.PI/2),"Profil droit"],[String(Math.PI),"Dos"],[String(-Math.PI/2),"Profil gauche"]]);
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px";
      const cvs=["Tenue de référence","Tenue proposée"].map(n=>{const box=add("div","",grid);add("strong",n,box);const c=add("canvas","",box);c.width=512;c.height=512;c.style.cssText="display:block;width:100%;border-radius:8px;background:#d9cdb6";return c;});
      const status=add("p","");status.setAttribute("role","status");
      const anim=button("Marche",()=>{running=!running;anim.textContent=running?"Repos":"Marche";schedule();});
      const controls=add("div","");controls.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px";
      const slots={};
      const slotDefs=[["head","Tête",[["bandana","Bandana"],["hat","Chapeau"],["none","Sans couvre-chef"]],"#80343f"],["shirt","Torse",[["native","Tenue de départ"],["color","Tunique colorée"],["none","Sans tunique"]],"#88ae91"],["pants","Pantalon",[["native","Tenue de départ"],["color","Pantalon coloré"],["none","Sans pantalon long"]],"#507187"],["shoes","Chaussures",[["native","Tenue de départ"],["color","Bottes colorées"],["fish","Bottes de pêche"],["mangrove","Bottes de mangrove"],["none","Pieds nus"]],"#63424e"]];
      for(const [id,label,options,defaultColor] of slotDefs){
        const box=add("fieldset","",controls);box.style.cssText="min-width:0;border:1px solid #879e95;border-radius:8px;padding:8px";
        add("legend",label,box);const model=choose(box,label,options);
        const col=add("input","",box);col.type="color";col.value=defaultColor;col.setAttribute("aria-label","Couleur "+label.toLowerCase());col.style.cssText="width:60px;height:44px";
        slots[id]={model,col};model.onchange=col.oninput=schedule;
      }
      const accessories=window.__merArtEquipmentChoices();
      const jewelOptions=slot=>[["none","Aucun"],...accessories.filter(v=>v.slot===slot).map(v=>[v.id,v.name])];
      const amulet=choose(root,"Amulette",jewelOptions("amulet")),ring1=choose(root,"Anneau gauche",jewelOptions("ring")),ring2=choose(root,"Anneau droit",jewelOptions("ring"));
      const cape=choose(root,"Cape",[["none","Aucune"],["native","Cape de quart"]]);
      const utility=choose(root,"Accessoire de ceinture",[["none","Aucun"],...Object.entries(FIELD_GEAR).filter(([,v])=>v.slot==="utility").map(([id,v])=>[id,v.name])]);
      const selectPart=choose(root,"Appliquer une couleur de palette",slotDefs.map(([id,n])=>[id,n]));
      const swatches=add("div","");swatches.style.cssText="display:flex;gap:4px;flex-wrap:wrap";
      function palette(){swatches.replaceChildren();for(const hex of merArtPalettes.find(p=>p[0]===biome.value)[2]){
        const b=button(hex,()=>{const id=selectPart.value,s=slots[id];s.col.value=hex;s.model.value=id==="head"?"bandana":"color";schedule();},swatches);
        b.style.cssText="background:"+hex+";color:#fff;text-shadow:0 1px 3px #000;min-height:44px;min-width:55px;flex:1;font-size:10px";
      }}
      biome.onchange=()=>{palette();schedule();};
      const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Fiche équipement à copier");out.style.cssText="width:100%;min-height:180px;box-sizing:border-box;font:14px monospace";
      function baseLook(){return {skin:"#dda98b",ear:"#d39c80",nose:"#cf947a",width:1,baseShirt:true,basePants:true,baseShoes:true,shirt:"#ead6ab",shirtShade:"#cdb287",pants:"#77765a",boots:"#5b3d2b",belt:"#a45442",hair:"#594137",hairStage:1,beard:1,band:"#80343f",hat:null,bootKind:null,cape:false,amulet:null,rings:[null,null],utility:null};}
      function config(){return {biomeId:biome.value,pieces:Object.fromEntries(Object.entries(slots).map(([k,s])=>[k,{variant:s.model.value,color:s.col.value}])),amulet:amulet.value,ring1:ring1.value,ring2:ring2.value,cape:cape.value,utility:utility.value};}
      function look(cfg){
        const b=baseLook(),p=cfg.pieces,shade=hex=>"#"+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*.76).toString(16).padStart(2,"0")).join("");
        b.band=p.head.variant==="none"?null:p.head.color;b.hat=p.head.variant==="hat"?"mariner":null;
        b.baseShirt=p.shirt.variant==="native";if(!b.baseShirt){b.shirt=p.shirt.variant==="none"?null:p.shirt.color;b.shirtShade=b.shirt?shade(b.shirt):null;}
        b.basePants=p.pants.variant==="native";if(!b.basePants)b.pants=p.pants.variant==="none"?null:p.pants.color;
        b.baseShoes=p.shoes.variant==="native";if(!b.baseShoes)b.boots=p.shoes.variant==="none"?null:p.shoes.color;
        if(["fish","mangrove"].includes(p.shoes.variant)){b.bootKind=p.shoes.variant;b.boots=p.shoes.variant==="fish"?"#795339":"#626d4c";}
        const jewel=id=>accessories.find(x=>x.id===id)||null;
        b.amulet=jewel(cfg.amulet);b.rings=[jewel(cfg.ring1),jewel(cfg.ring2)];b.cape=cfg.cape==="native";b.utility=cfg.utility==="none"?null:cfg.utility;
        return b;
      }
      function reset(){
        for(const [id,,options,col] of slotDefs){slots[id].model.value=options[0][0];slots[id].col.value=col;}
        amulet.value=ring1.value=ring2.value=cape.value=utility.value="none";schedule();
      }
      const compose=button("Composer la tenue du biome",()=>{
        const p=merArtPalettes.find(x=>x[0]===biome.value)[2];
        for(const [id,i] of [["head",4],["shirt",2],["pants",3],["shoes",3]]){slots[id].model.value=id==="head"?"bandana":"color";slots[id].col.value=p[i];}schedule();
      });
      const resetButton=button("Réinitialiser la tenue",reset);
      // Keep frequent actions above the long accessory form on a small touch screen.
      biome.parentElement.after(compose,resetButton);
      button("Exporter le concept",()=>{if(status.dataset.ready!=="1")return;out.value=JSON.stringify({schema:"mer-outfit-concept-1",bible:"1.0",base:"3.1.8",...config(),approval:"candidate",scope:"native garment variants and colors; no gameplay stats, equipment registry changes or new mesh"},null,2);merArtBoardCapture("outfit",JSON.parse(out.value),cvs[1]);out.hidden=false;out.focus();out.select();});
      add("p","Les anneaux et amulettes réutilisent les accessoires natifs. Les formes inédites de vêtements et les nouvelles pièces articulées nécessiteront une extension du modèle.");
      const angle=()=>Number(view.value);
      function render(now=0){frame=0;if(!root.isConnected)return;if(running&&now-clock<100){frame=requestAnimationFrame(render);return;}clock=now;delete status.dataset.ready;delete status.dataset.error;
        try{
          const a=angle(),phase=running?now*.006:0;
          for(const [i,l] of [baseLook(),look(config())].entries()){
            const cv=cvs[i],g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,512,512);g.save();
            try{g.scale(.5,.5);window.__merArtHeroReference(g,l,a,phase,running);}finally{g.restore();}
          }
          status.textContent="Aperçu natif · même silhouette, vue et mouvement";status.dataset.ready="1";
        }catch(e){running=false;anim.textContent="Marche";status.dataset.error=e.message;status.textContent="Aperçu indisponible : "+e.message;}
        if(running)frame=requestAnimationFrame(render);
      }
      function schedule(){cancelAnimationFrame(frame);clock=0;delete status.dataset.ready;frame=requestAnimationFrame(render);}
      for(const c of [view,amulet,ring1,ring2,cape,utility])c.onchange=schedule;
      palette();document.body.append(root);reset();
    }
