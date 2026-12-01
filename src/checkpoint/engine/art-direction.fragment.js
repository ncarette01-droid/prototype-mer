
// Prototype Mer — Bible v1.0, native reference candidates. No gameplay or save writes.
const merArtPalettes=Object.freeze([["0","Mers tropicales",["#459BA8","#E7CA8F","#688F49","#9D7549","#D77D63"]],["1","Mangrove",["#426D69","#826B4B","#667F46","#A7AD5C","#D9C46F"]],["2","Mers glacées",["#477D9A","#A8D8E0","#E4EBE4","#456C65","#B17F58"]],["3","Mers volcaniques",["#424348","#777168","#A38C76","#E27F40","#F4BF61"]],["4","Récif corallien",["#53B5B5","#E6DFC3","#DB8791","#E2A16F","#856C9C"]],["5","Archipel des tempêtes",["#3B657D","#53646B","#9D8464","#73926E","#E4D47C"]],["6","Mer des brumes",["#A5B9B0","#526E75","#776C60","#8A928B","#E1B66A"]],["7","Abysses",["#304854","#596674","#728C82","#7BD3C5","#A99BC4"]]].map(x=>Object.freeze([x[0],x[1],Object.freeze(x[2])])));
const merArtReferences=Object.freeze([["hero","Héros · tenue de départ","Silhouette adulte, proportions, contours et matières. Comparer les personnages et équipements.","Personnage"],["palm","Palmier de l’île principale","Tronc organique, volumes des feuilles et douceur des ombres. Référence de végétation.","Arbres"],["banana","Plante tropicale à grandes feuilles","Feuilles larges et nervures. Référence du sous-bois tropical.","Végétation"],["rock","Roche","Volumes érodés, ombrage coloré, détail modéré. Référence des minéraux et terrains.","Bibliothèque graphique"],["house","Maison de pêcheur","Bois, assemblages, toit et ancrage. Référence de l’architecture.","Village"],["crab","Crabe de roche","Carapace, pinces, anatomie identifiable. Référence de créature terrestre.","Bestiaire"],["blade","Lame de matelot","Fer, manche, garde et silhouette. Référence de la forge et des armes.","Personnage"]].map(x=>Object.freeze(x)));
// Native terrain props for the village composition preview; no game registration.
window.__merVillageGroundSprite=(id,finish=0)=>{
  if(id!=="rock"&&id!=="banana")throw Error("Décor inconnu");
  const cv=document.createElement("canvas");cv.width=cv.height=360;
  const c=cv.getContext("2d");c.setTransform(3,0,0,3,180,180);
  let seed=127;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),previous=BUILD_IS,random=Math.random;
  try{
    BUILD_IS=null;Math.random=rand;
    if(id==="rock"&&finish)boulder(c,0,0,1,rand,undefined,finish);
    else if(id==="banana"&&finish)bigLeaf(c,0,0,1,rand,1);
    else merStudioDraw(id==="rock"?"rock":"leaf",c,rand);
    c.setTransform(1,0,0,1,0,0);
    if(finish){const im=c.getImageData(0,0,360,360);const stat=merConceptCore.surfaceFinish(im,id==="rock"?"rock":"palm",finish);if(stat.changed)c.putImageData(im,0,0);}
    const b=merConceptCore.bounds(c,360,360);if(!b||b.clipped)throw Error("Décor coupé dans la composition");
    return cv;
  }finally{BUILD_IS=previous;Math.random=random;}
};
function openArtDirection(){
  if(document.getElementById("artDirection"))return;
  const root=document.createElement("section");root.id="artDirection";root.setAttribute("aria-label","Direction artistique");root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-top:max(16px,env(safe-area-inset-top));padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
  const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
  const btn=(name,fn,parent=root)=>{const b=add("button",name,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 14px";b.onclick=fn;return b;};
  const head=add("div","");head.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:12px";
  add("h2","Direction artistique",head);btn("Fermer",()=>root.remove(),head);
  add("p","Bible v1.0 · Sept références natives à valider. Les univers changent, la grammaire reste commune.");
  add("h3","Palette du biome");
  const biome=add("select","");biome.setAttribute("aria-label","Palette du biome");biome.style.cssText="min-height:44px;max-width:100%";
  for(const [id,name] of merArtPalettes){const o=add("option",name,biome);o.value=id;}
  const swatches=add("div","");swatches.style.cssText="display:flex;gap:5px;margin:10px 0;flex-wrap:wrap";
  function colors(){swatches.replaceChildren();for(const hex of merArtPalettes.find(p=>p[0]===biome.value)[2]){const wrap=add("div","",swatches);wrap.style.cssText="flex:1;min-width:54px;text-align:center;font-size:10px";const s=add("div","",wrap);s.style.cssText="height:34px;border-radius:6px;border:1px solid #fff4df55;background:"+hex;add("span",hex,wrap);}}
  biome.onchange=colors;colors();
  add("p","Palettes proposées : elles ne modifient pas les couleurs du jeu.");
  add("h3","Références natives");
  const select=add("select","");select.setAttribute("aria-label","Référence artistique");select.style.cssText="width:100%;min-height:44px";
  for(const [id,name] of merArtReferences){const o=add("option",name,select);o.value=id;}
  const cv=add("canvas","");cv.width=720;cv.height=600;cv.style.cssText="display:block;width:min(100%,520px);height:auto;margin:10px auto;border-radius:8px;background:#d9cdb6";
  const finishBar=add("div","");finishBar.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0";finishBar.hidden=true;finishBar.style.display="none";
  const toggle=btn("Comparer la finition",()=>{finishActive=!finishActive;toggle.textContent=finishActive?"Masquer la finition":"Comparer la finition";paint();},finishBar);
  const levelLabel=add("label","Intensité de la finition",finishBar),level=add("input","",levelLabel);level.type="range";level.min="0";level.max="1";level.step=".05";level.value=".65";level.setAttribute("aria-label","Intensité de finition de la matière");level.style.cssText="display:block;width:130px";
  let finishActive=false,variant=null;
  const desc=add("p",""),status=add("p","");status.setAttribute("role","status");
  const finishStatus=add("p","");finishStatus.hidden=true;
  function showFinish(id){const eligible=id==="banana"||Object.hasOwn(merConceptCore.surfaceProfiles,id);finishBar.hidden=!eligible;finishBar.style.display=eligible?"flex":"none";if(!eligible||!finishActive){if(variant){variant.parentElement.remove();variant.width=variant.height=1;variant=null;}finishStatus.hidden=true;return false;}if(!variant){const wrap=document.createElement("div");const h=add("strong","Après · finition expérimentale",wrap);h.style.display="block";variant=add("canvas","",wrap);variant.width=720;variant.height=600;variant.style.cssText=cv.style.cssText;cv.after(wrap);}finishStatus.hidden=false;return true;}
  level.oninput=()=>{if(finishActive)paint();};
  const decisions=Object.fromEntries(merArtReferences.map(r=>[r[0],{status:"à examiner",note:""}]));
  const review=add("select","");review.setAttribute("aria-label","Avis sur la référence");review.style.cssText="min-height:44px;width:100%";
  for(const label of ["à examiner","retenir comme référence","à retravailler"]){const o=add("option",label,review);o.value=label;}
  const note=add("textarea","");note.setAttribute("aria-label","Note artistique");note.placeholder="Ce que tu souhaites conserver ou modifier…";note.style.cssText="width:100%;min-height:70px;font:16px system-ui;box-sizing:border-box;margin:8px 0";
  const saveReview=()=>{decisions[select.value]={status:review.value,note:note.value};};review.onchange=note.oninput=saveReview;
  function paint(){
    if(!root.isConnected)return;
    const id=select.value,ref=merArtReferences.find(r=>r[0]===id),compare=showFinish(id);desc.textContent=ref[2]+" · Aperçu agrandi, pas à l’échelle relative.";
    const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle="#d9cdb6";g.fillRect(0,0,720,600);delete status.dataset.ready;delete status.dataset.error;
    const tmp=document.createElement("canvas");tmp.width=tmp.height=1024;const c=tmp.getContext("2d");let seed=127;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),previous=BUILD_IS,random=Math.random;
    try{
      BUILD_IS=null;Math.random=rand;
      if(id==="palm"||id==="house"){
        const sprite=id==="palm"?window.__merHomeTreePreviewA4b(0,0,false,true,true):window.__merVillageBuildingSprite("house0",false);
        if(!sprite||!sprite.width||!sprite.height)throw Error("Modèle natif indisponible");
        const k=Math.min(800/sprite.width,800/sprite.height);
        c.drawImage(sprite,(1024-sprite.width*k)/2,(1024-sprite.height*k)/2,sprite.width*k,sprite.height*k);
      }else if(id==="rock"){c.translate(512,512);c.scale(9,9);merStudioDraw("rock",c,rand);}else if(id==="banana"){c.translate(512,512);c.scale(14,14);merStudioDraw("leaf",c,rand);}
      else if(id==="crab"){const e=window.__merMineStudio().find(e=>e.id==="mine:crab");if(!e)throw Error("Crabe natif indisponible");c.translate(512,512);c.scale(e.scale,e.scale);e.draw(c,0,.25);}
      else if(id==="blade"){c.translate(350,512);c.scale(14,14);drawBlade(c,FIELD_GEAR.deckBlade);}
      else if(id==="hero"){
        const look={skin:"#dda98b",ear:"#d39c80",nose:"#cf947a",width:1,baseShirt:true,basePants:true,baseShoes:true,shirt:"#ead6ab",shirtShade:"#cdb287",pants:"#77765a",boots:"#5b3d2b",belt:"#a45442",hair:"#594137",hairStage:1,beard:1,band:"#80343f",hat:null,bootKind:null,cape:false,amulet:null,rings:[null,null],utility:null};
        window.__merArtHeroReference(c,look);
      }
      const pixels=c.getImageData(0,0,1024,1024).data;let x0=1024,y0=1024,x1=-1,y1=-1;
      for(let y=0;y<1024;y++)for(let x=0;x<1024;x++)if(pixels[(y*1024+x)*4+3]>5){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
      if(x1<x0||y1<y0)throw Error("Aperçu vide");
      if(x0<2||y0<2||x1>1021||y1>1021)throw Error("Aperçu coupé : réduire l’échelle de référence");
      const w=x1-x0+1,h=y1-y0+1,k=Math.min(620/w,500/h);g.drawImage(tmp,x0,y0,w,h,(720-w*k)/2,(600-h*k)/2,w*k,h*k);
      if(compare){
        c.setTransform(1,0,0,1,0,0);
        const intensity=Number(level.value);
        if(id==="rock"&&intensity>0){
          c.clearRect(0,0,1024,1024);c.save();try{c.translate(512,512);c.scale(9,9);seed=127;boulder(c,0,0,1,rand,undefined,intensity);}finally{c.restore();}
        }
        if(intensity>0&&(id==="palm"||id==="banana")){
          c.clearRect(0,0,1024,1024);
          if(id==="palm"){const sprite=window.__merHomeTreePreviewA4b(0,0,false,true,true,1),k=Math.min(800/sprite.width,800/sprite.height);c.drawImage(sprite,(1024-sprite.width*k)/2,(1024-sprite.height*k)/2,sprite.width*k,sprite.height*k);}
          else{c.save();try{c.translate(512,512);c.scale(14,14);seed=127;bigLeaf(c,0,0,1,rand,1);}finally{c.restore();}}
        }
        if(id==="house"&&intensity>0){
          c.clearRect(0,0,1024,1024);
          const sprite=window.__merVillageBuildingSprite("house0",false,intensity),k=Math.min(800/sprite.width,800/sprite.height);
          c.drawImage(sprite,(1024-sprite.width*k)/2,(1024-sprite.height*k)/2,sprite.width*k,sprite.height*k);
        }
        const b=merConceptCore.bounds(c,1024,1024);if(!b||b.clipped)throw Error("Finition hors cadre");
        const im=c.getImageData(0,0,1024,1024),stats=merConceptCore.surfaceFinish(im,id==="banana"?"palm":id,intensity);
        if(stats.changed)c.putImageData(im,0,0);const vg=variant.getContext("2d");vg.setTransform(1,0,0,1,0,0);vg.fillStyle="#d9cdb6";vg.fillRect(0,0,720,600);if(intensity===0)vg.drawImage(cv,0,0);else vg.drawImage(tmp,0,0,1024,1024,(720-w*k)/2-x0*k,(600-h*k)/2-y0*k,1024*k,1024*k);
        finishStatus.textContent=(id==="banana"?"Grandes feuilles":merConceptCore.surfaceProfiles[id])+(id==="palm"||id==="banana"?" · formes et nervures redessinées":id==="rock"?" · volumes, fissures et mousse · silhouette native conservée":" · toiture, assemblages, ouvertures et ombres · modèle natif")+" · "+stats.changed+" pixels de finition dans l’échantillon";
        status.dataset.finishPixels=String(stats.changed);
      }else delete status.dataset.finishPixels;
      status.textContent="Rendu natif · candidat à valider";status.dataset.ready="1";status.dataset.reference=id;
    }catch(error){status.textContent="Aperçu indisponible : "+error.message;status.dataset.error=error.message;}finally{BUILD_IS=previous;Math.random=random;tmp.width=tmp.height=1;}
  }
  select.onchange=()=>{review.value=decisions[select.value].status;note.value=decisions[select.value].note;paint();};
  const tools=add("div","");tools.style.cssText="display:flex;flex-wrap:wrap;gap:8px";
  btn("Actualiser l’aperçu",paint,tools);
  const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Fiche artistique à copier");out.style.cssText="width:100%;min-height:150px;box-sizing:border-box;font:14px monospace;margin:10px 0";
  btn("Exporter mes avis",()=>{saveReview();out.value=JSON.stringify({bible:"1.0",base:"3.1.8",references:merArtReferences.map(r=>({id:r[0],name:r[1],...decisions[r[0]]})),palette:merArtPalettes.find(p=>p[0]===biome.value),finishProposal:finishActive&&(select.value==="banana"||Object.hasOwn(merConceptCore.surfaceProfiles,select.value))?{reference:select.value,intensity:Number(level.value),approval:"candidate"}:null},null,2);out.hidden=false;out.focus();out.select();},tools);
  add("p","Avis temporaires, sans écriture de sauvegarde. Exporte-les avant de fermer.");
  document.body.append(root);requestAnimationFrame(paint);
}
