

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  const lab08Storage = (storage) => {const prefix="prototype-lab08:";return {getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,v),removeItem:k=>storage.removeItem(prefix+k),get length(){return Object.keys(storage).filter(k=>k.startsWith(prefix)).length},key:i=>Object.keys(storage).filter(k=>k.startsWith(prefix))[i]?.slice(prefix.length)??null};};
  const lab08LocalStorage=lab08Storage(window.localStorage),lab08SessionStorage=lab08Storage(window.sessionStorage);
  const canvas = document.getElementById("c");
    // Adaptive resolution: measure foreground play, not hidden tabs or menu throttling.
    function merCreateResolutionController(){
      let total=0,n=0,calm=0,discard=true,down=0,up=0,lastAvg=null,lastCap=null,lastCurrent=null;
      function reset(){total=n=calm=0;discard=true;lastAvg=null;}
      function sample(dt,active,current,cap){
        if(!active||!Number.isFinite(dt)||dt<=0||!Number.isFinite(current)||!Number.isFinite(cap)||cap<=0){reset();return current;}
        if(cap!==lastCap||current!==lastCurrent){reset();lastCap=cap;lastCurrent=current;}
        if(discard){discard=false;return current;}
        // Count real slow frames; cap individual stalls so one tab or OS interruption cannot dominate.
        total+=Math.min(.25,dt);n++;
        if(total<1.5)return current;
        lastAvg=total/n*1000;total=n=0;
        const floor=Math.min(1,cap);
        let next=current;
        if(lastAvg>25&&current>floor){next=Math.max(floor,current-.25);calm=0;down++;}
        else if(lastAvg<18.5&&current<cap){if(++calm>=4){next=Math.min(cap,current+.25);calm=0;up++;}}
        else calm=0;
        lastCurrent=next;return next;
      }
      return {sample,reset,stats:()=>({lastAvg,calm,down,up})};
    }

    // Shared offscreen surface geometry, independent from collision and save state.
    function merCreateSurface(w,h,k,round=Math.ceil){
      if(![w,h,k].every(Number.isFinite)||w<=0||h<=0||k<=0)throw Error("Invalid surface geometry");
      const cv=document.createElement("canvas");
      cv.width=round(w*k);cv.height=round(h*k);
      if(!cv.width||!cv.height)throw Error("Empty surface");
      const g=cv.getContext("2d");if(!g)throw Error("Canvas unavailable");
      return {cv,g};
    }
    function merCreateSpriteStore(maxBytes,maxEntries,createCache){
      let cache;
      const use=()=>cache||(cache=createCache(maxBytes,maxEntries));
      return {
        get:key=>use().get(key),
        put(key,cv){return use().put(key,cv,cv.width*cv.height*4);},
        stats:()=>use().stats()
      };
    }
    function merCycle(frame,count){
      if(!Number.isFinite(frame)||!Number.isInteger(count)||count<=0)throw Error("Invalid animation cycle");
      return ((frame%count)+count)%count/count*Math.PI*2;
    }

    // Migrate the existing foreground pass first, preserving original depths and insertion ties.
    // Reuse a single queue, do not change gameplay coordinates or old occlusion decisions.
    const merWorldDepthQueue=merCreateDepthQueue();
    const merWorldDepthAudit=new URLSearchParams(location.search).get("test")==="1"?{frames:0,nonempty:0,maxEntries:0,mismatches:0}:null;
    function merFlushWorldForeground(g,entries){
      let order;
      try{
        for(let i=0;i<entries.length;i++){
          const e=entries[i];
          merWorldDepthQueue.add(String(i),"world",e.y,e.draw,i);
        }
        order=merWorldDepthQueue.flush(g,!!merWorldDepthAudit);
      }finally{merWorldDepthQueue.clear();}
      if(merWorldDepthAudit){
        const reference=entries.map((e,i)=>({y:e.y,i})).sort((a,b)=>a.y-b.y).map(e=>String(e.i));
        merWorldDepthAudit.frames++;
        if(order.length)merWorldDepthAudit.nonempty++;
        merWorldDepthAudit.maxEntries=Math.max(merWorldDepthAudit.maxEntries,order.length);
        if(order.length!==reference.length||order.some((id,i)=>id!==reference[i]))merWorldDepthAudit.mismatches++;
      }
    }
    if(merWorldDepthAudit)window.__merWorldDepthStats=()=>({...merWorldDepthAudit});

    // Frame-local, deterministic painter order. Ground anchors are independent of sprite bounds.
    function merCreateDepthQueue(){
      const entries=[],ids=new Set(),passes={ground:0,shadow:1,world:2,overlay:3};
      return {
        add(id,pass,y,draw,priority=0){
          if(typeof id!=="string"||!id||ids.has(id)||!Object.hasOwn(passes,pass)||!Number.isFinite(y)||!Number.isFinite(priority)||typeof draw!=="function")throw Error("Invalid depth entry: "+id);
          ids.add(id);entries.push({id,pass,y,priority,draw});
        },
        clear(){entries.length=0;ids.clear();},
        flush(g,collect=true){
          entries.sort((a,b)=>passes[a.pass]-passes[b.pass]||a.y-b.y||a.priority-b.priority||(a.id<b.id?-1:a.id>b.id?1:0));
          const order=[];
          try{for(const e of entries){g.save();try{e.draw(g);if(collect)order.push(e.id);}finally{g.restore();}}return order;}
          finally{entries.length=0;ids.clear();}
        },
        get size(){return entries.length;}
      };
    }

    // Shared sprite geometry: padding is measured in world units, not a scale change.
    const merSpriteFrame=(w,h,pad=0)=>{
      if(![w,h,pad].every(Number.isFinite)||w<=0||h<=0||pad<0)throw Error("Invalid sprite frame");
      return {w:w+2*pad,h:h+2*pad,x:-w/2-pad,y:-h/2-pad,pad};
    };
    function merDrawFramedSprite(g,cv,x,y,w,h,pad=0){
      const f=merSpriteFrame(w,h,pad);g.drawImage(cv,x+f.x,y+f.y,f.w,f.h);
    }
    const MER_BUILDING_PAD=8;

    // A3: detail pass on the existing village buildings; same sprite size and anchors.
    let merVillageBefore=false;
    function merVillageHouse(c,v){
      if(merVillageBefore)return;
      c.save();try{
        // Fine timber framing and coloured shutters; maintain the two roof silhouettes.
        for(const x of [-82,76]){
          const g=c.createLinearGradient(x,0,x+6,0);g.addColorStop(0,"#c49b68");g.addColorStop(1,"#70482e");c.fillStyle=g;c.fillRect(x,0,6,47);
          c.strokeStyle="#e0b47c";c.lineWidth=1.2;c.beginPath();c.moveTo(x+1,3);c.lineTo(x+1,43);c.stroke();
        }
        c.strokeStyle="#775033";c.lineWidth=4;c.beginPath();c.moveTo(-86,45);c.lineTo(86,45);c.stroke();
        c.strokeStyle="#d3ab73";c.lineWidth=1.4;c.beginPath();c.moveTo(-85,43);c.lineTo(85,43);c.stroke();
        for(const x of [-73,-31,23,65]){
          c.strokeStyle="rgba(241,219,179,.6)";c.lineWidth=1.2;for(let y=9;y<29;y+=5){c.beginPath();c.moveTo(x,y);c.lineTo(x+8,y+1);c.stroke();}
        }
        // A darker eave beneath the leaf roof, with individually bound bamboo ends.
        c.strokeStyle="#694e34";c.lineWidth=4;c.beginPath();c.moveTo(-111,-3);c.lineTo(111,-3);c.stroke();
        c.strokeStyle="#d7bb80";c.lineWidth=1.2;for(let x=-106;x<=106;x+=15){c.beginPath();c.moveTo(x,-5);c.lineTo(x+1,1);c.stroke();}
        // Distinct door finish and brass hinges.
        c.strokeStyle="#c5a06e";c.lineWidth=1.7;c.strokeRect(-14,7,28,40);
        c.fillStyle="#c9ac72";for(const y of [15,39])c.fillRect(-15,y,6,2.4);
      }finally{c.restore();}
    }
    function merVillageWell(c){
      if(merVillageBefore)return;
      c.save();try{
        c.strokeStyle="#d6c9ad";c.lineWidth=1.6;
        for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/8,x=Math.cos(a)*30,y=12+Math.sin(a)*12;c.beginPath();c.ellipse(x-1,y-1.6,4,1.3,0,Math.PI,2*Math.PI);c.stroke();}
        c.strokeStyle="#c4a16d";c.lineWidth=1.2;for(const x of [-30,30])for(const y of [-36,-29]){c.beginPath();c.moveTo(x-3,y);c.lineTo(x+3,y+1);c.stroke();}
        c.strokeStyle="#b6e0d9";c.lineWidth=1.3;c.beginPath();c.ellipse(-4,5,12,2.5,0,Math.PI,1.8*Math.PI);c.stroke();
      }finally{c.restore();}
    }
    function merVillageBench(c,lvl){
      if(merVillageBefore)return;
      c.save();try{
        c.strokeStyle="#e1bd8b";c.lineWidth=1.4;for(const y of [10,17,23]){c.beginPath();c.moveTo(-65,y);c.bezierCurveTo(-20,y-1,20,y+1,68,y);c.stroke();}
        c.fillStyle="#604b39";for(const x of [-62,-17,30,65])for(const y of [9,22]){c.beginPath();c.arc(x,y,1.9,0,Math.PI*2);c.fill();}
        if(lvl>=2){c.strokeStyle="#d9bd86";c.lineWidth=2;for(const x of [-94,94])for(const y of [-49,-42]){c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y+2);c.stroke();}}
      }finally{c.restore();}
    }
    function merVillageShop(c,X,Y){
      if(merVillageBefore)return;
      c.save();try{
        c.translate(X,Y);
        // Keep the doorway and stairs clear. A small nautical emblem marks the actual entrance.
        c.fillStyle="#365b58";c.strokeStyle="#543c2b";c.lineWidth=1.1;c.beginPath();c.roundRect(-9,-12,18,8,2);c.fill();c.stroke();
        c.strokeStyle="#f1d8a1";c.lineWidth=1.1;c.beginPath();c.arc(0,-10,1.2,0,Math.PI*2);c.moveTo(0,-8.8);c.lineTo(0,-5.7);c.moveTo(-3,-8);c.lineTo(3,-8);c.moveTo(-3,-7);c.quadraticCurveTo(0,-4,3,-7);c.stroke();
        for(const x of [-8,11]){c.fillStyle="#a17c49";c.fillRect(x,0,2,15);c.fillStyle="#d0aa70";c.fillRect(x,1,.65,13);}
        for(let i=0;i<3;i++){const y=17+i*3;c.strokeStyle="#dfba82";c.lineWidth=.6;c.beginPath();c.moveTo(-5-i*2,y);c.lineTo(9+i*2,y);c.stroke();}
      }finally{c.restore();}
    }

    function openHomeTreeReview(){
      if(document.getElementById("homeTreeReview"))return;
      const root=document.createElement("section");root.id="homeTreeReview";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      add("h2","Arbres · comparaison native");add("p","3.0.5 / 3.0.5.1 · mêmes parties graphiques que dans le jeu, sans modifier la partie.");
      const row=add("div","");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";
      const select=add("select","",row);select.setAttribute("aria-label","Arbre");select.style.minHeight="44px";
      const variants=[[0,0,false,"Palmier de plage A"],[1,0,false,"Palmier de plage B"],[2,1,false,"Palmier de jungle"],[3,1,true,"Arbre ancien"]];
      variants.forEach((v,i)=>{const o=add("option",v[3],select);o.value=i;});
      const zoom=add("input","",row);zoom.type="range";zoom.min="1";zoom.max="2";zoom.step=".25";zoom.value="1";zoom.setAttribute("aria-label","Zoom arbre");
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:10px";
      const cvs=["Avant · 3.0.5","Après · 3.0.5.1"].map(label=>{const box=add("div","",grid);add("h3",label,box);const cv=add("canvas","",box);cv.width=720;cv.height=660;cv.style.cssText="width:100%;display:block;border-radius:8px";return cv;});
      const status=add("p","");status.setAttribute("role","status");
      function render(){delete status.dataset.ready;delete status.dataset.error;try{
        const [v,j,ancient]=variants[Number(select.value)],k=Number(zoom.value);
        cvs.forEach((cv,i)=>{const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle="#a4bd88";g.fillRect(0,0,720,660);const sprite=window.__merHomeTreePreviewA4b(v,j,ancient,i===1);cv.parentElement.style.overflow="auto";cv.style.width=(100*k)+"%";g.drawImage(sprite,120,110,480,440);});
        status.textContent=variants[Number(select.value)][3]+" · "+k+"×";status.dataset.ready="1";
      }catch(e){status.dataset.error=e.message;status.textContent="Erreur : "+e.message;}}
      const close=add("button","Fermer",row);close.style.minHeight="44px";close.onclick=()=>root.remove();select.onchange=zoom.oninput=render;document.body.append(root);render();
    }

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

  let ctx = canvas.getContext("2d");
  let W, H, DPR;
  const betaParams = new URLSearchParams(location.search);
  const betaRequestedHull = /^[1-5]$/.test(betaParams.get("bateau-beta") || "")
    ? Number(betaParams.get("bateau-beta"))
    : null;
  const betaDirect = betaParams.get("beta") === "1";
  const betaMode = betaDirect || betaRequestedHull !== null;
  const progressKey = (key) => (betaMode ? key + "-beta-lab08" : key + "-lab08");

  const betaLoanedGear = new Set();
  function betaGearAvailable() {
    return betaMode && partie.betaGearEnabled;
  }
  let betaFree = false;
  if (betaMode) {
    try {
      betaFree = lab08LocalStorage.getItem("mer-achats-gratuits-beta") === "1";
    } catch (e) {
      softErr(e);
    }
  }
  const freePurchases = () => betaMode && betaFree;
  const purchasePrice = (amount) => (freePurchases() ? 0 : amount);
  function payPurchase(need) {
    if (freePurchases()) return;
    partie.gold -= need.g || 0;
    for (const [id, n] of Object.entries(need)) if (id !== "g") removeRes(id, n);
  }
  let ecoMode = false;
  try {
    ecoMode = lab08LocalStorage.getItem("mer-eco") === "1";
  } catch (e) {
    softErr(e);
  }
  let displayProfile=ecoMode?"performance":"auto";
  try{const p=lab08LocalStorage.getItem("mer-display-profile");if(["auto","performance","ultra"].includes(p))displayProfile=p;}catch(e){softErr(e);}
  ecoMode=displayProfile==="performance";
  const displayDesktop=()=>matchMedia("(pointer:fine) and (hover:hover)").matches;
  function displayDPR(eco=ecoMode){
    const native=window.devicePixelRatio||1;
    if(eco)return Math.min(native,1.5);
    if(displayProfile==="ultra")return displayDesktop()?Math.min(3,Math.max(3,native)):Math.min(native,2.5);
    return displayDesktop()?Math.min(2.5,Math.max(native,2.25)):Math.min(native,2);
  }
  function displayBudget(w,h,d){
    const budget=displayDesktop()?10000000:5000000;
    return Math.max(.5,Math.min(d,Math.sqrt(budget/Math.max(1,w*h)),8192/Math.max(1,w,h)));
  }
  function saveDisplayProfile(){
    try{lab08LocalStorage.setItem("mer-display-profile",displayProfile);lab08LocalStorage.setItem("mer-eco",ecoMode?"1":"0");}catch(e){softErr(e);}
  }
  let MAXDPR = displayDPR();
  let curDPR = MAXDPR;
  function resize() {
    W = Math.max(1, innerWidth);
    H = Math.max(1, innerHeight);
    DPR = displayBudget(W,H,curDPR);
    const pixelW=Math.max(1,Math.floor(W*DPR)),pixelH=Math.max(1,Math.floor(H*DPR));
    if(canvas.width!==pixelW)canvas.width=pixelW;
    if(canvas.height!==pixelH)canvas.height=pixelH;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality=displayDesktop()&&!ecoMode?"high":"medium";
  }
  addEventListener("resize", resize);
  resize();

  // --- Monde ---
  const WORLD = 13000; // Monde agrandi (8 000 → 13 000) pour 4 nouvelles mers
  let seed = 7;
  const seededRandom = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const islands = [];
  // Île de référence (coin bas gauche) avec ponton vers l'est
  const HOME = { x: 560, y: WORLD - 560, r: 150 };
  // décalage du portique à cloche vers le ponton (2.6.265 : 26 au lieu de 14, la boutique agrandie le touchait)
  const PORTIQUE_DX = 26;
  {
    const pts = [];
    for (let k = 0; k < 18; k++) pts.push(HOME.r * (0.92 + seededRandom() * 0.12));
    islands.push({ x: HOME.x, y: HOME.y, r: HOME.r, pts, home: true });
  }
  for (let i = 0; i < 9000 && islands.length < 132; i++) {
    const r = 70 + seededRandom() * 170,
      x = 300 + seededRandom() * (WORLD - 600),
      y = 300 + seededRandom() * (WORLD - 600);
    // Écart aléatoire entre les côtes : entre ~1 et ~3 écrans de mer
    const gap = 450 + seededRandom() * 900;
    {
      const dd = Math.hypot(x - HOME.x, y - HOME.y);
      if ([2600, 4600, 6600, 8600, 10600, 12600, 14600].some((R0) => Math.abs(dd - R0) < r * 1.9 + 180))
        continue;
    }
    if (islands.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + r + gap)) continue;
    const pts = [];
    const n = 18;
    for (let k = 0; k < n; k++) pts.push(r * (0.8 + seededRandom() * 0.35));
    islands.push({ x, y, r, pts });
  }
  // 2.6.244 : les îles des mers sont agrandies (REGLAGES.monde.tailleIles), à la même place. Le tirage ne change pas,
  // donc le monde reste le même (mêmes îles, même ordre, sauvegardes compatibles) ; seule la mer entre elles rétrécit.
  for (const is of islands)
    if (!is.home) {
      is.r *= REGLAGES.monde.tailleIles;
      is.pts = is.pts.map((v) => v * REGLAGES.monde.tailleIles);
    }
  // île principale : +25 % de rayon par rapport à la version précédente, autres îles inchangées
  const HOME_K = 1.875,
    CAB = [0.27, -0.13]; // CAB : position de la cabane (fraction du rayon)
  HOME.r *= HOME_K;
  // 2.6.229 : la terre de l'île principale s'étend de 15 % (HOME_TERRE). HOME.r ne change pas, pour que le village,
  // le marché, la mine et tout ce qui est placé en fraction de HOME.r restent exactement au même endroit.
  const HOME_TERRE = 1.15;
  islands[0].r = HOME.r * HOME_TERRE;
  islands[0].pts = islands[0].pts.map((v) => v * HOME_K * HOME_TERRE);
  const DOCK = { x: HOME.x + islands[0].r + 70, y: HOME.y }; // bout du ponton (il s'allonge avec la côte)
  // Flamboyant au centre de l'île principale, au milieu d'une petite plaine d'herbes hautes (ovale rx × ry)
  const ARBRE_CENTRE = { x: HOME.x + 64, y: HOME.y - 54, rx: 74, ry: 44 };
  // (si l'arbre central est retiré — REGLAGES.decor.ilePrincipale.arbreCentral —, la plaine n'est plus réservée)
  const dansPlaineCentre = (x, y, m = 0) =>
    REGLAGES.decor.ilePrincipale.arbreCentral &&
    ((x - ARBRE_CENTRE.x) / (ARBRE_CENTRE.rx + m)) ** 2 +
      ((y - ARBRE_CENTRE.y) / (ARBRE_CENTRE.ry + m)) ** 2 <
      1;
  // --- Biomes en anneaux autour de l'île de référence ---
  const BIOME_R = [2600, 4600, 6600, 8600, 10600, 12600, 14600],
    BIOME_NAME = [
      "Mers tropicales",
      "Mangrove",
      "Mers glacées",
      "Mers volcaniques",
      "Récif corallien",
      "Archipel des tempêtes",
      "Mer des brumes",
      "Abysses",
    ],
    BIOME_COUNT = BIOME_NAME.length;
  // Force selon la distance à l'île de référence : x1 près de chez soi, jusqu'à x3 au bout du monde
  const FAR = Math.hypot(WORLD - 200 - HOME.x, HOME.y - 200);
  // Danger selon la distance au port (0 au port, 1 au bout du monde) et 5 crans
  function showSeaDanger() {
    return !foot.on && !mine.on && !docked() && encounterTier(boat.x, boat.y) >= 0;
  }
  let dangerShown = -1;
  function dangerHud() {
    const L = showSeaDanger() ? dangerLvl(boat.x, boat.y) : 0,
      row = document.getElementById("dangerRow");
    if (L === dangerShown) return;
    dangerShown = L;
    row.hidden = !L;
    if (!L) return;
    let h = "";
    for (let i = 1; i <= 5; i++) h += '<i class="' + (i <= L ? "on d" + L : "") + '">●</i>';
    document.getElementById("dangerDots").innerHTML = h;
    row.title = DANGER_NAME[L];
    if (L >= 3 && !dangerHud.warned) {
      dangerHud.warned = 1;
      toast.textContent = DANGER_NAME[L] + " : monstres plus nombreux, mais prises plus précieuses";
      toast.style.color = "#ffd0a0";
      biomeBannerT = 3;
    }
  }
  const SAFE_COAST = 680,
    MEDIUM_SEA = 1350,
    PREDATOR_SEA = 2050,
    LEGEND_SEA = 6500;
  function homeCoastDistance(x, y) {
    const dx = x - HOME.x,
      dy = y - HOME.y;
    return Math.hypot(dx, dy) - radiusAt(islands[0], Math.atan2(dy, dx));
  }
  function dangerK(x, y) {
    return Math.min(1, Math.hypot(x - HOME.x, y - HOME.y) / FAR);
  }
  function seaMonsterTier(d) {
    return d < SAFE_COAST ? -1 : d < MEDIUM_SEA ? 0 : d < PREDATOR_SEA ? 1 : d < LEGEND_SEA ? 2 : 3;
  }
  function seaEncounterDelay(d) {
    return 32 - 22 * Math.min(1, Math.max(0, (d - SAFE_COAST) / (LEGEND_SEA - SAFE_COAST)));
  }
  function dangerLvl(x, y) {
    return encounterTier(x, y) + 2;
  }
  const DANGER_NAME = ["", "Eaux sûres", "Eaux côtières", "Mer agitée", "Mer dangereuse", "Mer hostile"];
  function distMult(x, y) {
    return 1 + 2 * Math.min(1, Math.hypot(x - HOME.x, y - HOME.y) / FAR);
  }
  function biomeAt(x, y) {
    const d = Math.hypot(x - HOME.x, y - HOME.y);
    for (let i = 0; i < BIOME_R.length; i++) if (d < BIOME_R[i]) return i;
    return BIOME_R.length;
  }
  function biomeF(x, y) {
    const d = Math.hypot(x - HOME.x, y - HOME.y),
      T = 260;
    let f = 0;
    for (let i = 0; i < BIOME_R.length; i++) {
      f += Math.max(0, Math.min(1, (d - BIOME_R[i] + T) / (2 * T)));
    }
    return f;
  }
  // Pas d'île à cheval sur une frontière de biome : elle resterait dans l'eau d'une autre zone
  for (let i = islands.length - 1; i >= 0; i--) {
    const is = islands[i];
    if (is.home) continue;
    const d = Math.hypot(is.x - HOME.x, is.y - HOME.y);
    // (rayon d'origine, avant agrandissement : les mêmes îles restent ; la marge couvre encore la taille ×1,5)
    const r0 = is.r / REGLAGES.monde.tailleIles;
    if (BIOME_R.some((R0) => Math.abs(d - R0) < Math.max(r0 * 1.9 + 180, is.r + 60))) islands.splice(i, 1);
  }
  islands.forEach((is) => (is.b = is.home ? 0 : biomeAt(is.x, is.y)));
  // Carte de teinte de l'eau : transitions progressives entre biomes
  const TINT_C = 62.5,
    TINT_N = Math.ceil(WORLD / TINT_C),
    tintCv = document.createElement("canvas");
  tintCv.width = tintCv.height = TINT_N;
  {
    const c = tintCv.getContext("2d"),
      img = c.createImageData(TINT_N, TINT_N),
      SEA = [
        [24, 121, 172],
        [52, 86, 58],
        [70, 122, 150],
        [72, 71, 84],
        [40, 170, 178],
        [63, 82, 98],
        [107, 124, 132],
        [29, 46, 73],
      ];
    for (let j = 0; j < TINT_N; j++)
      for (let i = 0; i < TINT_N; i++) {
        const x = (i + 0.5) * TINT_C,
          y = (j + 0.5) * TINT_C,
          d = Math.hypot(x - HOME.x, y - HOME.y),
          T = 520;
        let f = 0;
        for (const R0 of BIOME_R) f += Math.max(0, Math.min(1, (d - R0 + T) / (2 * T)));
        f = Math.min(BIOME_COUNT - 1, f);
        const b0 = Math.floor(f),
          b1 = Math.min(BIOME_COUNT - 1, b0 + 1),
          k = f - b0,
          kk = k * k * (3 - 2 * k),
          o = (j * TINT_N + i) * 4;
        for (let q = 0; q < 3; q++) img.data[o + q] = Math.round(SEA[b0][q] * (1 - kk) + SEA[b1][q] * kk);
        img.data[o + 3] = 255;
      }
    c.putImageData(img, 0, 0);
  }
  // Types d'îles tropicales répartis à tour de rôle pour qu'on les croise tous
  {
    let li = 0;
    islands
      .filter((is) => is.b === 0 && !is.home)
      .forEach((is) => {
        if (li++ % 3 === 1) is.light = true;
      });
    let lg = 0;
    islands
      .filter((is) => is.b === 2)
      .forEach((is) => {
        if (lg++ % 2 === 0) is.light = true;
      });
  }
  {
    const KINDS = ["coco", "ruines", "epave", "roche"];
    let k = 0;
    islands
      .filter((is) => is.b === 0 && !is.home)
      .sort((a, b) => Math.hypot(a.x - HOME.x, a.y - HOME.y) - Math.hypot(b.x - HOME.x, b.y - HOME.y))
      .forEach((is) => {
        is.kind = KINDS[k++ % 4];
      });
    // 2.6.261 : une île maudite unique, dans la mer de la mangrove (la première mer n'a pas d'île libre).
    // On évite les îles qui ont déjà un rôle : celles à chenaux (une sur deux) et celle de la cabane (2e plus proche).
    const mangrove = islands.filter((is) => is.b === 1 && !is.home),
      parDistance = mangrove
        .slice()
        .sort((a, b) => Math.hypot(a.x - HOME.x, a.y - HOME.y) - Math.hypot(b.x - HOME.x, b.y - HOME.y)),
      cabane = parDistance[1];
    const maudite = parDistance.find((is) => is !== cabane && mangrove.indexOf(is) % 2 === 1);
    if (maudite) maudite.kind = "maudite";
  }
  const STARTER_WRECK = islands
    .filter((is) => is.kind === "epave")
    .reduce(
      (first, is) =>
        !first || homeCoastDistance(is.x, is.y) < homeCoastDistance(first.x, first.y) ? is : first,
      null,
    );
  const WRECK_SHELTER = 650;

  const WRECK_PATROL_RADIUS = 300;
  function wreckSandPath() {
    const P = wreckAccessPoint();
    if (!P) return null;
    const radius = radiusAt(STARTER_WRECK, P.a);
    const d = radius * 0.19 + 36;
    return { x: P.x + Math.cos(P.a) * d, y: P.y + Math.sin(P.a) * d, point: P };
  }
  const RAFT_MEMORIES = {
    plank: { name: "Planche de la première épave", site: STARTER_WRECK, found: false, mounted: false },
    rudder: { name: "Gouvernail de récupération", site: STARTER_WRECK, found: false, mounted: false },
    bell: {
      name: "Cloche des ruines",
      site: islands.find((is) => is.kind === "ruines"),
      found: false,
      mounted: false,
    },
  };
  function wreckAccessPoint() {
    const I = STARTER_WRECK;
    if (!I) return null;
    const a = Math.atan2(HOME.y - I.y, HOME.x - I.x),
      d = radiusAt(I, a) * 0.81;
    return { x: I.x + Math.cos(a) * d, y: I.y + Math.sin(a) * d, a };
  }
  function memoryTarget(is) {
    if (!is) return null;
    if (is === RAFT_MEMORIES.bell.site && !RAFT_MEMORIES.bell.found)
      return { k: "raftMemory", id: "bell", x: is.x, y: is.y };
    return null;
  }
  function memoryAtLowTide() {
    return tideLevel() <= -0.6;
  }
  function restoreRaftMemories(saved) {
    for (const [id, M] of Object.entries(RAFT_MEMORIES)) {
      M.found = saved?.[id]?.found === true;
      M.mounted = M.found && saved[id].mounted === true;
    }
    RAFT_MEMORIES.rudder.found ||= RAFT_MEMORIES.plank.found;
    partie.wreckSighted = RAFT_MEMORIES.plank.found || saved?.plank?.sighted === true;
    partie.wreckMarked = partie.wreckSighted && saved?.plank?.marked === true;
    if (STARTER_WRECK)
      STARTER_WRECK.guardBack = Number.isFinite(saved?.plank?.guardBack) ? saved.plank.guardBack : 0;
  }
  function collectRaftMemory(target) {
    const M = RAFT_MEMORIES[target.id];
    if (!foot.on || !M || foot.is !== M.site || Math.hypot(foot.x - target.x, foot.y - target.y) > 24)
      return false;
    if (target.id === "plank" && !memoryAtLowTide()) {
      popText(target.x, target.y - 16, "L’eau couvre la brèche · reviens à marée basse", "214,240,255");
      return false;
    }
    foot.x = target.x;
    foot.y = target.y;
    if (!claimRaftMemory(target.id)) return false;
    victory("SOUVENIR DE VOYAGE", M.name + " · à fixer au chantier naval");
    return true;
  }
  function claimRaftMemory(id) {
    const M = RAFT_MEMORIES[id];
    if (!M || M.found) return false;
    M.found = true;
    if (id === "plank") {
      partie.wreckSighted = true;
      RAFT_MEMORIES.rudder.found = true;
    }
    parrotTreasure();
    saveGame();
    return true;
  }
  function canMountRaftMemory() {
    if (mine.on || partie.sinking || fish.mode !== "idle") return false;
    return canUseShipyard();
  }
  function mountRaftMemory(id) {
    const M = RAFT_MEMORIES[id];
    if (!M?.found || !canMountRaftMemory()) return false;
    M.mounted = !M.mounted;
    if (id === "bell" && M.mounted && audioCtx) tone(920, 0.32, "triangle", 0.065);
    saveGame();
    return true;
  }
  function wreckShelterAt(x, y) {
    return (
      STARTER_WRECK && Math.hypot(x - STARTER_WRECK.x, y - STARTER_WRECK.y) < STARTER_WRECK.r + WRECK_SHELTER
    );
  }
  function encounterTier(x, y, distance = homeCoastDistance(x, y)) {
    const tier = seaMonsterTier(distance);
    return tier > 0 && wreckShelterAt(x, y) ? 0 : tier;
  }
  function radiusAt(is, a) {
    // Certains objets temporaires d'île ne possèdent pas de contour `pts`.
    // Utiliser leur rayon circulaire plutôt que faire échouer tout le démarrage.
    const fallback = is && Number.isFinite(is.r) && is.r > 0 ? is.r : 0;
    const pts = is && Array.isArray(is.pts) ? is.pts : null;
    if (!pts || pts.length < 2) return fallback;
    const n = pts.length;
    const angle = Number.isFinite(a) ? a : 0;
    const t = ((((angle / (Math.PI * 2)) % 1) + 1) % 1) * n;
    const i = Math.floor(t),
      f = t - i,
      s = f * f * (3 - 2 * f);
    const r0 = Number.isFinite(pts[i]) ? pts[i] : fallback;
    const r1 = Number.isFinite(pts[(i + 1) % n]) ? pts[(i + 1) % n] : fallback;
    return r0 * (1 - s) + r1 * s;
  }

  // --- Rendu des îles une seule fois (sprites) ---
  function blob(c, is, cx, cy, k, jit) {
    c.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2,
        r = radiusAt(is, a) * k + (jit ? Math.sin(a * jit[0] + jit[1]) * jit[2] : 0);
      c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    c.closePath();
  }

  function bush(c, x, y, s) {
    c.fillStyle = "rgba(0,40,20,.22)";
    c.beginPath();
    c.arc(x + 3 * s, y + 4 * s, 10 * s, 0, 7);
    c.fill();
    [
      [0, 0, 9],
      [-6, 2, 6],
      [6, 3, 6],
      [1, -5, 6],
    ].forEach(([dx, dy, r], i) => {
      c.fillStyle = i ? "#4f9e45" : "#3f8a3b";
      c.beginPath();
      c.arc(x + dx * s, y + dy * s, r * s, 0, 7);
      c.fill();
    });
    c.fillStyle = "rgba(255,255,255,.18)";
    c.beginPath();
    c.arc(x - 2 * s, y - 4 * s, 3 * s, 0, 7);
    c.fill();
  }
  function addCoastRock(is, x, y, s) {
    is.coastRocks.push([x, y, s * (is.home ? 1.25 : 1)]);
  }
  function rock(c,x,y,s,biome){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='rgba(20,35,39,.18)';c.beginPath();c.ellipse(2,5,12,5,0,0,7);c.fill();const k=Math.sin(s*12.7+biome*3.1),g=c.createLinearGradient(-7,-12,8,8);g.addColorStop(0,biome===4?'#d2e0e5':biome===3||biome===7?'#a4939d':'#b9b6a1');g.addColorStop(.55,biome===4?'#91aebc':'#858779');g.addColorStop(1,'#515a55');c.fillStyle=g;c.beginPath();c.moveTo(-10,3);c.bezierCurveTo(-13,-3,-7,-12,1+k,-12);c.bezierCurveTo(8,-13,13,-2,10,4);c.bezierCurveTo(7,9,-7,9,-10,3);c.fill();c.strokeStyle='rgba(255,255,225,.24)';c.lineWidth=.8;c.beginPath();c.moveTo(-8,-2);c.quadraticCurveTo(-5,-10,2,-10);c.stroke();c.strokeStyle='rgba(48,55,49,.24)';c.beginPath();c.moveTo(5,-7);c.quadraticCurveTo(2,-2,7,2);c.stroke();for(let q=0;q<7;q++){const px=Math.sin(s*3+biome+q*7)*6,py=-3+Math.cos(s*2+q*4)*4;c.fillStyle=q%2?"rgba(230,225,190,.18)":"rgba(40,55,43,.15)";c.beginPath();c.ellipse(px,py,.7+q%3*.35,.55,0,0,7);c.fill();}if(biome!==4&&biome!==3&&biome!==7){c.fillStyle="rgba(104,135,65,.48)";c.beginPath();c.moveTo(-8,1);c.quadraticCurveTo(-5,-4,-1,1);c.quadraticCurveTo(3,-2,5,4);c.quadraticCurveTo(-3,6,-8,1);c.fill();}c.restore();}
  
});