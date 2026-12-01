
    // Bounded permanent design library. Separate key, explicit save only, no game-state reads.
    const merConceptLibrary=(()=>{
      const key="prototype-mer:art-library-v1",limit=48,revisionLimit=3;
      const schemas=Object.freeze({"mer-anatomy-concept-1":"creature","mer-creature-concept-1":"creature","mer-botany-concept-1":"decor","mer-architecture-concept-1":"decor","mer-decor-concept-1":"decor","mer-biome-concept-1":"biome","mer-weapon-concept-1":"weapon","mer-outfit-concept-1":"outfit","mer-garment-concept-1":"outfit"});
      function clean(raw){
        if(!raw||typeof raw!=="object"||Array.isArray(raw)||!Object.hasOwn(schemas,raw.schema))throw Error("Format de concept non reconnu");
        const biome=String(raw.biomeId??raw.targetBiome);if(!/^[0-7]$/.test(biome))throw Error("Biome invalide");
        const json=JSON.stringify(raw);if(json.length>16000)throw Error("Fiche trop volumineuse");
        const d=JSON.parse(json);d.approval="candidate";return d;
      }
      function imageValue(s){return typeof s==="string"&&s.length<150000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s)?s:null;}
      function validate(raw){
        if(!Array.isArray(raw)||raw.length>limit)throw Error("Bibliothèque invalide ou trop grande");
        const seen=new Set();return raw.map(r=>{
          if(!r||typeof r.id!=="string"||!/^c[0-9a-z-]{1,60}$/.test(r.id)||seen.has(r.id))throw Error("Identifiant invalide");seen.add(r.id);
          const desc=clean(r.descriptor),history=Array.isArray(r.history)?r.history.slice(-revisionLimit).map(x=>clean(x)):[];
          return {id:r.id,name:String(r.name||"Concept").slice(0,100),descriptor:desc,kind:schemas[desc.schema],status:["candidate","review","approved"].includes(r.status)?r.status:"candidate",version:Math.max(1,Math.min(99999,Math.floor(Number(r.version)||1))),image:imageValue(r.image),history};
        });
      }
      function load(){try{const raw=window.localStorage.getItem(key);return raw?validate(JSON.parse(raw)):[];}catch(e){throw Error("Lecture bibliothèque impossible : "+e.message);}}
      function save(rows){const data=JSON.stringify(validate(rows));if(data.length>3000000)throw Error("Bibliothèque trop volumineuse : exporte ou retire des concepts");window.localStorage.setItem(key,data);}
      function create(rows,descriptor,name,image=null){const d=clean(descriptor);if(rows.length>=limit)throw Error("Limite de 48 créations atteinte");let n=1;while(rows.some(r=>r.id==="c"+n.toString(36)))n++;return {id:"c"+n.toString(36),name:String(name||d.schema).slice(0,100),descriptor:d,kind:schemas[d.schema],status:"candidate",version:1,image:imageValue(image),history:[]};}
      return Object.freeze({key,limit,clean,validate,load,save,create});
    })();
    function openContentLibrary(){
      if(document.getElementById("contentLibrary"))return;
      const root=document.createElement("section");root.id="contentLibrary";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;font:15px system-ui;touch-action:pan-y;padding-bottom:max(24px,env(safe-area-inset-bottom))";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(n,fn,parent=root)=>{const b=add("button",n,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      add("h2","Bibliothèque permanente");button("Fermer",()=>root.remove());
      add("p","Sauvegarde distincte de la partie. Les concepts sont enregistrés uniquement sur action explicite. Exporte régulièrement une copie JSON.");
      const status=add("p","");status.setAttribute("role","status");let rows=[];
      try{rows=merConceptLibrary.load();}catch(e){status.textContent=e.message;add("p","Les données existantes ne seront pas écrasées. Répare la bibliothèque avant de continuer.");document.body.append(root);return;}
      const fromBoard=add("select","");fromBoard.setAttribute("aria-label","Concept de la planche");fromBoard.style.cssText="display:block;width:100%;min-height:44px";
      for(const [key,r] of merArtBoard.records){const o=add("option",merArtBoard.labels[r.kind]+" · biome "+r.biomeId,fromBoard);o.value=key;}
      const name=add("input","");name.placeholder="Nom de la création";name.setAttribute("aria-label","Nom de la création");name.style.cssText="width:100%;box-sizing:border-box;min-height:44px";
      const list=add("select","");list.setAttribute("aria-label","Création enregistrée");list.style.cssText="display:block;width:100%;min-height:44px;margin:10px 0";
      const image=add("img","");image.alt="Aperçu de la création";image.hidden=true;image.style.cssText="width:min(100%,256px);height:auto;display:block";
      const review=add("select","");review.setAttribute("aria-label","Statut artistique");for(const [id,n] of [["candidate","Proposition"],["review","À revoir"],["approved","Validé par le créateur"]]){const o=add("option",n,review);o.value=id;}
      const json=add("textarea","");json.setAttribute("aria-label","JSON de la création");json.style.cssText="display:block;width:100%;min-height:180px;box-sizing:border-box;font:14px monospace";
      function selected(){return rows.find(r=>r.id===list.value);}
      function refresh(id){list.replaceChildren();for(const r of rows){const o=add("option",r.name+" · v"+r.version+" · "+r.status,list);o.value=r.id;}if(id)list.value=id;inspect();status.textContent=rows.length+" / 48 créations enregistrées";status.dataset.count=String(rows.length);}
      function inspect(){const r=selected();json.value=r?JSON.stringify(r.descriptor,null,2):"";name.value=r?.name||"";review.value=r?.status||"candidate";image.hidden=!r?.image;if(r?.image)image.src=r.image;else image.removeAttribute("src");}
      function transact(fn){try{const next=JSON.parse(JSON.stringify(rows)),id=fn(next);merConceptLibrary.save(next);rows=next;refresh(id);}catch(e){status.textContent=e.message;}}
      list.onchange=inspect;
      button("Enregistrer depuis la planche",()=>transact(next=>{const r=merArtBoard.records.get(fromBoard.value);if(!r)throw Error("Aucun concept sur la planche");const v=merConceptLibrary.create(next,r.descriptor,name.value,r.image);next.push(v);return v.id;}));
      button("Importer le JSON",()=>transact(next=>{const raw=JSON.parse(json.value);const v=merConceptLibrary.create(next,raw,name.value);next.push(v);return v.id;}));
      button("Enregistrer une révision",()=>transact(next=>{const r=next.find(x=>x.id===list.value);if(!r)throw Error("Sélectionne une création");const d=merConceptLibrary.clean(JSON.parse(json.value));if(d.schema!==r.descriptor.schema)throw Error("Type de création différent");r.history=[...r.history,r.descriptor].slice(-3);r.descriptor=d;r.name=name.value||r.name;r.status="candidate";r.image=null;r.version++;return r.id;}));
      button("Restaurer la révision précédente",()=>transact(next=>{const r=next.find(x=>x.id===list.value);if(!r?.history.length)throw Error("Aucune révision précédente");r.descriptor=r.history.pop();r.version++;r.status="candidate";r.image=null;return r.id;}));
      button("Dupliquer",()=>transact(next=>{const r=selected();if(!r)throw Error("Sélectionne une création");const v=merConceptLibrary.create(next,r.descriptor,r.name+" copie",r.image);next.push(v);return v.id;}));
      button("Enregistrer le statut et le nom",()=>transact(next=>{const r=next.find(x=>x.id===list.value);if(!r)throw Error("Sélectionne une création");r.status=review.value;r.name=name.value||r.name;return r.id;}));
      const confirm=add("label"," Confirmer la suppression"),check=add("input","",confirm);check.type="checkbox";check.setAttribute("aria-label","Confirmer la suppression");confirm.prepend(check);
      button("Supprimer",()=>{if(!check.checked){status.textContent="Coche la confirmation";return;}transact(next=>{const i=next.findIndex(x=>x.id===list.value);if(i<0)throw Error("Sélectionne une création");next.splice(i,1);check.checked=false;});});
      button("Exporter toute la bibliothèque",()=>{json.value=JSON.stringify({schema:"mer-art-library-1",records:rows},null,2);json.focus();json.select();});
      button("Importer une bibliothèque (ajouter)",()=>transact(next=>{const d=JSON.parse(json.value);if(d.schema!=="mer-art-library-1")throw Error("Format de bibliothèque invalide");const records=merConceptLibrary.validate(d.records);for(const r of records){const v=merConceptLibrary.create(next,r.descriptor,r.name,r.image);next.push({...v,history:r.history,version:r.version,status:"candidate"});}return next.at(-1)?.id;}));
      document.body.append(root);refresh();
    }
    // Shared bounded atmospheric effects, deliberately preview-only.
    const merConceptEffects=(()=>{
      const defs=Object.freeze({none:{name:"Aucun",color:"#ffffff"},dust:{name:"Poussière",color:"#ddbf8a"},spores:{name:"Spores",color:"#b7d98a"},fireflies:{name:"Lucioles",color:"#f3dd7e"},snow:{name:"Neige",color:"#e5eff3"},rain:{name:"Pluie",color:"#a6c8d6"},embers:{name:"Braises",color:"#ffad72"},mist:{name:"Brume",color:"#c8d8d0"},splash:{name:"Éclaboussures",color:"#86d5e0"},magic:{name:"Particules magiques",color:"#c5b4ff"}});
      function draw(g,w,h,type,phase,intensity){
        if(!Object.hasOwn(defs,type)||type==="none")return 0;
        const count=Math.round(merConceptCore.bounded(intensity,0,1,.5)*64),r=merConceptCore.rng(981);
        merConceptCore.isolated(g,()=>{g.fillStyle=defs[type].color;g.strokeStyle=defs[type].color;g.lineCap="round";
        for(let i=0;i<count;i++){const a=r(),b=r(),v=.15+r()*.4,size=1+r()*3;const x=((a+Math.sin(phase*v+i)*.04+1)%1)*w,y=((b+phase*v*.08+100)%1)*h;
          g.globalAlpha=type==="mist"?.055:.25+.45*r();
          if(type==="rain"){g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+10);g.stroke();}
          else if(type==="mist"){g.beginPath();g.ellipse(x,y,30+size*10,8+size*3,0,0,Math.PI*2);g.fill();}
          else{g.beginPath();g.arc(x,type==="splash"?h*.8-Math.abs(Math.sin(phase+i))*45:y,type==="snow"?size*.65:size,0,Math.PI*2);g.fill();}
        }});return count;
      }
      return Object.freeze({defs,draw});
    })();
    function openSceneStudio(){
      if(document.getElementById("sceneStudio"))return;
      const root=document.createElement("section");root.id="sceneStudio";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;font:15px system-ui;touch-action:pan-y;padding-bottom:max(24px,env(safe-area-inset-bottom))";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(n,fn,parent=root)=>{const b=add("button",n,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      let raf=0,playing=false,serial=0,items=[],selected=null;
      const clock=merConceptCore.clock(),gate=merConceptCore.frameGate(15),buildings=merConceptCore.ownedCache(6,v=>{v.canvas.width=v.canvas.height=1;}),measurements=merConceptCore.ownedCache(16);
      add("h2","Éditeur de scènes");button("Fermer",()=>{playing=false;cancelAnimationFrame(raf);buildings.clear();measurements.clear();hero.width=hero.height=1;lightBuffer.width=lightBuffer.height=1;root.remove();});
      add("p","Composition à échelle de référence commune H = hauteur du héros. Les silhouettes sont mesurées dans l’atelier et ajustées selon les ratios proposés : monstre 0,8 H, végétation 2,1 H, bâtiment 2,2 H. Pas encore d’échelle réelle en jeu. 12 objets maximum.");
      const choose=(n,options)=>{const l=add("label",n),s=add("select","",l);s.setAttribute("aria-label",n);s.style.cssText="display:block;width:100%;min-height:44px;margin:4px 0 10px";for(const [id,v] of options){const o=add("option",v,s);o.value=id;}return s;};
      const biome=choose("Biome de la scène",merArtPalettes.map(p=>[p[0],p[1]]));
      const cv=add("canvas","");cv.width=720;cv.height=480;cv.style.cssText="display:block;width:100%;border-radius:8px;touch-action:pan-y";
      const status=add("p","");status.setAttribute("role","status");
      const source=choose("Composant graphique",merConceptCore.components.map(c=>[c.id,c.category+" · "+c.name]));
      let saved=[];try{saved=merConceptLibrary.load();}catch(e){add("p",e.message);}
      const available=choose("Création enregistrée",[["none","Aucune"],...saved.filter(r=>["mer-anatomy-concept-1","mer-botany-concept-1","mer-architecture-concept-1"].includes(r.descriptor.schema)).map(r=>[r.id,r.name])]);
      const picker=choose("Objet à modifier",[]);
      const slider=(n,min,max,step,v)=>{const l=add("label",n),s=add("input","",l);s.type="range";s.min=min;s.max=max;s.step=step;s.value=v;s.setAttribute("aria-label",n);s.style.cssText="width:100%;display:block";return s;};
      const x=slider("Position horizontale",60,660,5,360),y=slider("Ancrage vertical",250,430,5,370),scale=slider("Échelle relative à H",.5,2,.05,1);
      const plane=choose("Plan",[[0,"Arrière-plan"],[1,"Monde"],[2,"Premier plan"]]);plane.value="1";
      const light=choose("Ambiance",Object.entries(merArtLight.presets).map(([id,p])=>[id,p.name]));
      const directional=choose("Lumière directionnelle",[["none","Désactivée"],...Object.entries(merLighting.presets).map(([id,p])=>[id,p.name])]);
      const fx=choose("Effet visuel",Object.entries(merConceptEffects.defs).map(([id,p])=>[id,p.name]));
      const intensity=slider("Intensité des particules",0,1,.05,.5);
      const anim=button("Animer la scène",()=>{playing=!playing;anim.textContent=playing?"Mettre en pause":"Animer la scène";schedule();});
      const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Fiche scène à copier");out.style.cssText="width:100%;min-height:150px;box-sizing:border-box";
      function sync(){picker.replaceChildren();for(const o of items){const p=add("option",o.name,picker);p.value=String(o.id);}if(selected!==null)picker.value=String(selected);const o=items.find(i=>i.id===selected);if(o){x.value=o.x;y.value=o.y;scale.value=o.scale;plane.value=o.plane;}schedule();}
      function addItem(d,name){if(items.length>=12){status.textContent="Limite de 12 objets";return;}const o={id:++serial,name,descriptor:d,x:360,y:375,scale:1,plane:1};items.push(o);selected=o.id;sync();}
      function descriptor(c){const p=merArtPalettes.find(p=>p[0]===biome.value)[2],d={schema:c.schema,biomeId:biome.value,approval:"candidate"};if(c.schema==="mer-anatomy-concept-1")d.anatomy={...c.params,base:p[2],accent:p[4]};if(c.schema==="mer-botany-concept-1")d.botany={...c.params,bark:p[3],leaf:p[2],accent:p[4]};if(c.schema==="mer-architecture-concept-1")d.architecture={...c.params,wallColor:p[3],roofColor:p[2],trim:p[4]};return d;}
      button("Ajouter le composant",()=>{const c=merConceptCore.components.find(v=>v.id===source.value);addItem(descriptor(c),c.name);});
      button("Ajouter la création enregistrée",()=>{const r=saved.find(r=>r.id===available.value);if(r)addItem(r.descriptor,r.name);});
      button("Retirer l’objet",()=>{items=items.filter(o=>o.id!==selected);selected=items[0]?.id??null;sync();});
      button("Scène de départ",()=>{items=[];for(const [id,xx,yy,ss,pp] of [["architecture.cottage",530,355,1,0],["botany.palm",165,365,1,0],["anatomy.stalker",450,400,.8,1]]){const c=merConceptCore.components.find(v=>v.id===id);items.push({id:++serial,name:c.name,descriptor:descriptor(c),x:xx,y:yy,scale:ss,plane:pp});}selected=items[0].id;sync();});
      picker.onchange=()=>{selected=Number(picker.value);sync();};
      for(const ctrl of [x,y,scale,plane])ctrl.oninput=()=>{const o=items.find(o=>o.id===selected);if(o){o.x=Number(x.value);o.y=Number(y.value);o.scale=Number(scale.value);o.plane=Number(plane.value);}schedule();};
      for(const ctrl of [biome,light,directional,fx,intensity])ctrl.oninput=schedule;
      const hero=document.createElement("canvas");hero.width=hero.height=512;const hg=hero.getContext("2d");hg.scale(.5,.5);
      window.__merArtHeroReference(hg,{skin:"#dda98b",ear:"#d39c80",nose:"#cf947a",width:1,baseShirt:true,basePants:true,baseShoes:true,shirt:"#ead6ab",shirtShade:"#cdb287",pants:"#77765a",boots:"#5b3d2b",belt:"#a45442",hair:"#594137",hairStage:1,beard:1,band:"#80343f",hat:null,bootKind:null,cape:false,amulet:null,rings:[null,null],utility:null});
      const hb=merConceptCore.bounds(hg,512,512);
      const lightBuffer=document.createElement("canvas");lightBuffer.width=720;lightBuffer.height=480;
      function staticBuilding(raw){
        const p=merArchitecture.config(raw),key=JSON.stringify(p);
        return buildings.get(key,()=>{
          const c=document.createElement("canvas");c.width=c.height=384;const g=c.getContext("2d");
          try{g.translate(192,336);g.scale(2,2);merArchitecture.draw(g,p);const bounds=merConceptCore.bounds(g,384,384);if(!bounds||bounds.clipped)throw Error("Sprite architectural coupé");return {canvas:c,bounds};}
          catch(e){c.width=c.height=1;throw e;}
        });
      }
      function restScale(kind,raw){
        const p=kind==="creature"?merCreatureRig.config(raw):merBotany.config(raw);
        return measurements.get(kind+JSON.stringify(p),()=>{
          const c=document.createElement("canvas");c.width=512;c.height=512;const g=c.getContext("2d");
          try{g.translate(256,416);g.scale(2,2);if(kind==="creature")merCreatureRig.draw(g,p,0,"idle");else merBotany.draw(g,p,0);return merConceptCore.silhouetteScale(kind,merConceptCore.bounds(g,512,512));}
          finally{c.width=c.height=1;}
        });
      }
      function draw(now=0){raf=0;if(!root.isConnected)return;if(!gate.allow(now,playing)){raf=requestAnimationFrame(draw);return;}const started=performance.now(),tick=clock.step(now,playing);const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);const p=merArtPalettes.find(p=>p[0]===biome.value)[2];g.fillStyle=p[0];g.fillRect(0,0,720,480);g.fillStyle=p[1];g.fillRect(0,270,720,210);g.fillStyle=p[2];g.fillRect(0,270,720,50);
        try{
          const all=merConceptCore.order([...items,{id:0,name:"Héros",x:360,y:395,scale:1,plane:1,hero:true}]);
          for(const o of all)merConceptCore.isolated(g,()=>{g.translate(o.x,o.y);if(o.hero){if(hb)g.drawImage(hero,hb.l,hb.t,hb.w,hb.h,-45*hb.w/hb.h,-90,90*hb.w/hb.h,90);return;}g.scale(o.scale,o.scale);const d=o.descriptor;if(d.anatomy){const k=restScale("creature",d.anatomy);g.scale(k,k);merCreatureRig.draw(g,d.anatomy,tick.phase,playing?"walk":"idle");}else if(d.botany){const k=restScale("botany",d.botany);g.scale(k,k);merBotany.draw(g,d.botany,tick.phase);}else if(d.architecture){const v=staticBuilding(d.architecture),k=merConceptCore.silhouetteScale("architecture",v.bounds);g.scale(k,k);g.drawImage(v.canvas,-96,-168,192,192);}});
          const count=merConceptEffects.draw(g,720,480,fx.value,tick.phase,Number(intensity.value));merArtLight.apply(g,720,480,light.value);
          // Reuse the native workshop's light compositor on an isolated scene buffer.
          if(directional.value!=="none"){const b=lightBuffer.getContext("2d");b.clearRect(0,0,720,480);b.drawImage(cv,0,0);const lp=merLighting.settings(directional.value,{motes:0});merLighting.paint(g,{ground:lightBuffer,objects:[]},lp,tick.phase);}
          gate.record(performance.now()-started);const perf=gate.stats(),cache=buildings.stats();
          status.textContent=items.length+" objets · héros H=90 · "+count+" particules · aperçu limité à "+perf.targetFps+" i/s";
          status.dataset.ready="1";status.dataset.count=String(items.length);status.dataset.cache=String(cache.entries);status.dataset.cacheHits=String(cache.hits);status.dataset.frames=String(perf.frames);status.dataset.targetFps=String(perf.targetFps);status.dataset.renderMs=String(perf.meanMs);status.dataset.proportions="measured-preview";
        }catch(e){playing=false;delete status.dataset.ready;status.textContent="Erreur scène : "+e.message;}
        if(playing)raf=requestAnimationFrame(draw);
      }
      function schedule(){cancelAnimationFrame(raf);gate.reset();delete status.dataset.ready;raf=requestAnimationFrame(draw);}
      button("Exporter la scène",()=>{if(status.dataset.ready!=="1")return;out.value=JSON.stringify({schema:"mer-scene-concept-1",bible:"1.0",biomeId:biome.value,heroHeight:90,ratios:{creature:.8,botany:2.1,architecture:2.2},objects:items,lighting:light.value,directionalLighting:directional.value,effect:{id:fx.value,intensity:Number(intensity.value)},approval:"candidate",scope:"concept composition only; no real world scales, collisions or gameplay"},null,2);out.hidden=false;out.focus();out.select();});
      document.body.append(root);sync();
    }
