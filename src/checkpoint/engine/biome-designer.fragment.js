
    // Biome direction lab: only detached, seeded native island previews.
    function openBiomeDesigner(){
      if(document.getElementById("biomeDesigner"))return;
      const root=document.createElement("section");root.id="biomeDesigner";root.setAttribute("aria-label","Créateur de biomes");
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(name,fn,parent=root)=>{const b=add("button",name,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      const head=add("div","");head.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";
      add("h2","Créateur de biomes",head);let frame=0;button("Fermer",()=>{cancelAnimationFrame(frame);root.remove();},head);
      add("p","Comparer le terrain natif à une proposition de matière et de palette. Aucun changement de la carte ni de la sauvegarde.");
      const choice=(label,items)=>{const l=add("label",label),s=add("select","",l);s.setAttribute("aria-label",label);s.style.cssText="display:block;width:100%;min-height:44px;margin:6px 0 12px";for(const [id,n] of items){const o=add("option",n,s);o.value=id;}return s;};
      const models=islands.map((is,index)=>({is,index}));const home=models.find(m=>m.is.home);
      const source=choice("Île de référence",models.map(m=>[String(m.index),m.is.home?"Île principale":(BIOME_NAME[m.is.b]||"Île")+" · "+(m.is.kind||"")+" #"+m.index]));
      if(home)source.value=String(home.index);
      const palette=choice("Palette cible",merArtPalettes.map(p=>[p[0],p[1]]));
      const swatches=add("div","");swatches.style.cssText="display:flex;gap:5px;margin:0 0 10px";
      const kinds=["tropical","mangrove","glacial","volcanic","reef","storm","mist","abyss"];
      const type=choice("Motifs du terrain",kinds.map((k,i)=>[k,merArtPalettes[i][1]]));
      const colors=["Relief clair","Relief sombre","Accent"].map((n,i)=>{const l=add("label",n),c=add("input","",l);c.type="color";c.setAttribute("aria-label",n);c.style.cssText="display:block;width:80px;height:44px;margin:4px 0";return c;});
      const dl=add("label","Densité des motifs au sol"),density=add("input","",dl);density.type="range";density.min=".5";density.max="1.3";density.step=".1";density.value="1";density.setAttribute("aria-label","Densité des motifs");density.style.cssText="display:block;width:100%;margin:8px 0";
      const mode=choice("Vue", [["pair","Comparaison"],["native","Original uniquement"],["candidate","Proposition uniquement"]]);
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px";
      const canvases=["Terrain natif","Proposition artistique"].map(n=>{const box=add("div","",grid);add("strong",n,box);const c=add("canvas","",box);c.width=c.height=640;c.style.cssText="display:block;width:100%;height:auto;border-radius:8px";return c;});
      const status=add("p","");status.setAttribute("role","status");
      const concept=add("textarea","");concept.placeholder="Identité, végétation, point d'intérêt, créatures et ressources à proposer…";concept.setAttribute("aria-label","Intention du biome");concept.style.cssText="width:100%;min-height:100px;box-sizing:border-box;font:16px system-ui";
      const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Fiche biome à copier");out.style.cssText="width:100%;min-height:180px;box-sizing:border-box;font:14px monospace";
      function applyPalette(){const p=merArtPalettes.find(p=>p[0]===palette.value);swatches.replaceChildren();for(const hex of p[2]){const e=add("span",hex,swatches);e.style.cssText="flex:1;background:"+hex+";font:10px system-ui;text-align:center;padding:12px 0;color:#fff;text-shadow:0 1px 3px #000";}type.value=kinds[Number(p[0])];[colors[0].value,colors[1].value,colors[2].value]=[p[2][1],p[2][2],p[2][4]];}
      function rgba(hex,a){return "rgba("+[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(",")+","+a+")";}
      const getConfig=()=>({colors:[type.value,rgba(colors[0].value,.28),rgba(colors[1].value,.28),rgba(colors[2].value,.48)],density:Number(density.value)});
      function render(original,cv,config){
        const is={...original,pts:original.pts?.slice(),coastRocks:[],crowns:[],crys:[],fums:[],props:[],crater:null,sprite:null,gen:null,previewSource:original,previewArtSurface:config};
        const previous=BUILD_IS,old=islandPreviewLegacy,oldSurface=merSurfaceBefore,oldHome=merHomeReliefBefore,oldPort=merPortBefore,oldStage=merPortPreviewStage,oldFlora=merHomeFloraBefore,rand=Math.random;
        let seed=127;
        try{
          Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
          islandPreviewLegacy=merSurfaceBefore=merHomeReliefBefore=merPortBefore=merHomeFloraBefore=false;merPortPreviewStage=null;BUILD_IS=is;
          const res=640,k=res/(is.r*2.7+100);
          cv.width=cv.height=res;const g=cv.getContext("2d");g.fillStyle="#268ba5";g.fillRect(0,0,res,res);
          const target={canvas:cv,scale:k,offsetX:res/2,offsetY:res/2};
          const gen=islandBuildSteps(is,target);let steps=0;while(!gen.next().done){if(++steps>10000)throw Error("Construction trop longue");}
          BUILD_IS=null;g.setTransform(k,0,0,k,target.offsetX-is.size/2*k,target.offsetY-is.size/2*k);
          for(const q of is.crowns)if(q.length>=8)coco(g,q[5],q[6],q[2],q[3],q[7]);
          g.setTransform(1,0,0,1,0,0);
          return JSON.stringify([is.props,is.crowns,is.coastRocks,is.crys,is.fums,is.crater,is.previewLandmark]);
        }finally{Math.random=rand;BUILD_IS=previous;islandPreviewLegacy=old;merSurfaceBefore=oldSurface;merHomeReliefBefore=oldHome;merPortBefore=oldPort;merPortPreviewStage=oldStage;merHomeFloraBefore=oldFlora;}
      }
      function refresh(){frame=0;if(!root.isConnected)return;delete status.dataset.ready;delete status.dataset.error;
        try{const original=islands[Number(source.value)],config=getConfig(),a=render(original,canvases[0],null),b=render(original,canvases[1],config);
          if(a!==b)throw Error("La variante a modifié la géométrie des décors");
          status.textContent="Terrain natif · géométrie des décors inchangée · proposition non appliquée";status.dataset.ready="1";status.dataset.geometry="unchanged";
        }catch(e){status.dataset.error=e.message;status.textContent="Erreur aperçu : "+e.message;}}
      function schedule(){cancelAnimationFrame(frame);delete status.dataset.ready;frame=requestAnimationFrame(refresh);}
      source.onchange=()=>{palette.value=String(islands[Number(source.value)].b||0);if(!palette.value)palette.value="0";applyPalette();schedule();};
      palette.onchange=()=>{applyPalette();schedule();};for(const c of [type,...colors])c.onchange=schedule;density.onchange=schedule;
      mode.onchange=()=>{canvases[0].parentElement.hidden=mode.value==="candidate";canvases[1].parentElement.hidden=mode.value==="native";grid.style.gridTemplateColumns=mode.value==="pair"?"repeat(2,minmax(0,1fr))":"minmax(0,1fr)";};
      button("Exporter le concept",()=>{if(frame||status.dataset.ready!=="1")return;out.value=JSON.stringify({schema:"mer-biome-concept-1",bible:"1.0",base:"3.1.8",sourceBiome:islands[Number(source.value)].b,sourceIsland:Number(source.value),targetBiome:palette.value,terrain:getConfig(),intent:concept.value,approval:"candidate",geometryUnchanged:status.dataset.ready==="1",scope:"static native ground preview; vegetation, weather, monsters and gameplay unchanged"},null,2);merArtBoardCapture("biome",JSON.parse(out.value),canvases[1]);out.hidden=false;out.focus();out.select();});
      add("p","Aperçu de terrain uniquement : bâtiments et personnages dynamiques non inclus. Les nouveaux arbres, créatures, ressources et effets météo restent à concevoir.");
      document.body.append(root);source.onchange();
    }
