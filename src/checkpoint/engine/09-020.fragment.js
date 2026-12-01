

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // Explicit playable art candidate; never use the normal progress namespace.
  const merLiveArtPreview=new URLSearchParams(location.search).get("art-preview")==="1";
  window.__merLiveArtPreview=merLiveArtPreview;
  const lab08Storage = (storage) => {const prefix=merLiveArtPreview?"prototype-art-preview-32:":"prototype-lab08:";return {getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,v),removeItem:k=>storage.removeItem(prefix+k),get length(){return Object.keys(storage).filter(k=>k.startsWith(prefix)).length},key:i=>Object.keys(storage).filter(k=>k.startsWith(prefix))[i]?.slice(prefix.length)??null};};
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

    // Shared presentation scene, not a reconstruction of world positions.
    // Native sprite ratios, same lighting and camera for both variants.
    // Ground pass only: no solid obstacles or changes to native building geometry.
    function merVillageFoundation(g,o,layout){
      const {rx,ry,outline,details}=layout;
      g.save();try{
        g.translate(o.x,o.y);g.lineCap="round";
        const soil=g.createRadialGradient(0,0,1,0,0,rx*1.14);
        soil.addColorStop(0,"rgba(141,109,66,.49)");soil.addColorStop(.65,"rgba(196,158,98,.37)");soil.addColorStop(1,"rgba(211,183,123,0)");
        g.save();g.scale(1,ry/rx);g.fillStyle=soil;g.fillRect(-rx*1.2,-rx*1.2,rx*2.4,rx*2.4);g.restore();
        g.fillStyle="rgba(210,179,123,.22)";g.beginPath();outline.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
        // Short contact shadow, distinct from the existing projected shadow.
        const sh=g.createRadialGradient(0,0,1,0,0,rx*.75);sh.addColorStop(0,"rgba(55,43,29,.28)");sh.addColorStop(1,"rgba(55,43,29,0)");
        g.save();g.scale(1,Math.max(.15,ry/rx*.64));g.fillStyle=sh;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore();
        for(const d of details){
          const {x,y,size}=d;
          if(d.kind==="stone"){
            g.fillStyle="rgba(95,85,58,.21)";g.beginPath();g.ellipse(x+.5,y+.5,size,size*.46,0,0,Math.PI*2);g.fill();
            g.fillStyle="#b9ac8a";g.beginPath();g.ellipse(x,y-.2,size*.8,size*.42,-.2,0,Math.PI*2);g.fill();
            g.strokeStyle="#ded0a5";g.lineWidth=.45;g.beginPath();g.moveTo(x-size*.5,y-.4);g.lineTo(x+size*.25,y-size*.4);g.stroke();
          }else{
            for(let j=-1;j<=1;j++){g.strokeStyle=j?"#63844a":"#91a765";g.lineWidth=.7;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+j*size*.6,y-size*.6,x+j*size,y-size);g.stroke();}
          }
        }
      }finally{g.restore();}
    }
    window.__merPaintVillageFoundation=merVillageFoundation;
    function merVillageComposition(g,width,height,finish=0,zoom=1,profile="daylight",cache=null,groundFinish=true){
      const light=window.__merPreviewLighting,p=light.profiles[profile];
      g.save();try{
        g.setTransform(1,0,0,1,0,0);g.fillStyle="#e0d1ad";g.fillRect(0,0,width,height);
        const scale=Math.min(width/720,height/600)*1.65*zoom;
        g.translate(width/2,height/2);g.scale(scale,scale);
        const ground=g.createLinearGradient(-150,-110,145,120);ground.addColorStop(0,"#b5c28a");ground.addColorStop(.52,"#a4b37b");ground.addColorStop(1,"#e2cb98");g.fillStyle=ground;g.fillRect(-width/scale,-height/scale,2*width/scale,2*height/scale);
        g.fillStyle="#d6bf8e";g.beginPath();g.moveTo(-170,12);g.bezierCurveTo(-85,-8,-38,30,18,18);g.bezierCurveTo(85,7,111,30,170,15);g.lineTo(170,59);g.bezierCurveTo(112,70,42,38,-8,54);g.bezierCurveTo(-77,62,-104,28,-170,48);g.closePath();g.fill();
        // x/y are scene coordinates, not game placements. Baselines and native scale
        // are identical between before and after; sort by depth, then stable index.
        const items=[
          {id:"palm",x:-123,y:-37,v:1,shadow:17},{id:"palm",x:123,y:-28,v:2,shadow:17},
          {id:"house0",x:-69,y:-24,foot:28.8,shadow:35},{id:"house1",x:41,y:-32,foot:28.8,shadow:35},
          {id:"rock",x:-141,y:22,shadow:9},{id:"banana",x:98,y:10,shadow:10},
          {id:"shop",x:-106,y:74,foot:25,shadow:34},{id:"bench3",x:2,y:69,foot:19.2,shadow:32},
          {id:"yard",x:104,y:95,foot:23.8,shadow:38},{id:"banana",x:-25,y:110,shadow:10}
        ].map((o,i)=>({...o,i})).sort((a,b)=>a.y-b.y||a.i-b.i);
        if(finish&&groundFinish){
          for(const o of items)if(o.foot!==undefined)merVillageFoundation(g,o,light.foundation(o.shadow,Math.max(5,o.shadow*.32),o.i+17));
        }
        for(const o of items){
          g.save();try{
            // Same projected light from upper left; shadows stay below all sprites.
            const sx=o.x+p.dx,sy=o.y+p.dy,shadow=g.createRadialGradient(sx,sy,1,sx,sy,o.shadow);
            shadow.addColorStop(0,"rgba(49,58,35,"+p.shadow+")");shadow.addColorStop(1,"rgba(49,58,35,0)");
            g.translate(sx,sy);g.scale(1,.35);g.translate(-sx,-sy);g.fillStyle=shadow;g.fillRect(sx-o.shadow,sy-o.shadow,2*o.shadow,2*o.shadow);
          }finally{g.restore();}
        }
        for(const o of items){
          const make=()=>{
            let cv,unit,ax,ay;
            if(o.id==="palm"){cv=window.__merHomeTreePreviewA4b(o.v,0,false,true,true,finish);unit=3.5;ax=240;ay=360;}
            else if(o.id==="rock"||o.id==="banana"){cv=window.__merVillageGroundSprite(o.id,finish);unit=3;ax=180;ay=180;}
            else{cv=o.id==="shop"?window.__merVillageShopSprite(false,finish):window.__merVillageBuildingSprite(o.id,false,finish);unit=3;ax=cv.width/2;ay=cv.height/2+o.foot*unit;}
            if(!cv||!cv.width||!cv.height)throw Error("Modèle absent : "+o.id);
            if(finish){const c=cv.getContext("2d"),im=c.getImageData(0,0,cv.width,cv.height);if(light.harmonize(im,profile,.65))c.putImageData(im,0,0);}
            return {cv,unit,ax,ay};
          };
          const key=[o.id,o.v||0,finish,profile].join("|"),item=cache?cache.get(key,make):make(),{cv,unit,ax,ay}=item;
          g.drawImage(cv,o.x-ax/unit,o.y-ay/unit,cv.width/unit,cv.height/unit);
          if(!cache)cv.width=cv.height=1;
        }
      }finally{g.restore();}
    }
    // Small ambient motion over the frozen candidate scene. No world actors,
    // collision objects, timers in the game loop, or regeneration of native sprites.
    function merVillageAmbience(g,w,h,zoom,phase,profile,windStrength=1){
      const k=Math.min(w/720,h/600)*1.65*zoom;
      g.save();try{
        g.setTransform(k,0,0,k,w/2,h/2);g.lineCap="round";
        // Small roadside grass clusters, away from building entrances.
        for(const [x,y,offset] of [[-156,48,0],[-46,112,1.4],[67,114,2.1],[150,48,3.8]]){
          const wind=Math.sin(phase*1.35+offset)*1.9*windStrength;
          for(let j=-2;j<=2;j++){
            g.strokeStyle=j%2?"#547e42":"#839d57";g.lineWidth=.85;g.beginPath();g.moveTo(x+j*.8,y);g.quadraticCurveTo(x+j*1.6+wind*.4,y-4,x+j*2+wind,y-7-Math.abs(j)*.4);g.stroke();
          }
        }
        // Standalone maritime props in the open foreground: fixed anchors, soft wind.
        const breeze=Math.sin(phase*1.15)*windStrength;
        // Fishing net drying between posts: both endpoints stay fixed.
        g.save();try{
          const x=-150,y=92,w=25,h=14;
          g.strokeStyle="#786044";g.lineWidth=2;for(const dx of [0,w]){g.beginPath();g.moveTo(x+dx,y+4);g.lineTo(x+dx,y-18);g.stroke();}
          const net=(u,v)=>[x+w*u,y-15+v*h+Math.sin(Math.PI*u)*(2+1.6*breeze)*v];
          g.strokeStyle="rgba(111,91,60,.75)";g.lineWidth=.55;
          for(let i=0;i<=7;i++){const u=i/7;g.beginPath();for(let j=0;j<=5;j++){const p=net(u,j/5);j?g.lineTo(...p):g.moveTo(...p);}g.stroke();}
          for(let j=0;j<=5;j++){g.beginPath();for(let i=0;i<=14;i++){const p=net(i/14,j/5);i?g.lineTo(...p):g.moveTo(...p);}g.stroke();}
          g.strokeStyle="#9f8050";g.lineWidth=1.1;g.beginPath();g.moveTo(x,y-15);g.lineTo(x+w,y-15);g.stroke();
        }finally{g.restore();}
        // A small cloth pennant on its own mast, tethered at the leading edge.
        g.save();try{
          const x=151,y=101,bend=2.1*breeze;
          g.strokeStyle="#805c3b";g.lineWidth=1.8;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-27);g.stroke();
          g.fillStyle="#b86d51";g.beginPath();g.moveTo(x,y-25);g.quadraticCurveTo(x+9,y-27+bend,x+16,y-22+bend);g.lineTo(x+12,y-18+bend*.7);g.quadraticCurveTo(x+6,y-21+bend*.6,x,y-19);g.closePath();g.fill();
          g.strokeStyle="#e1a47c";g.lineWidth=.55;g.beginPath();g.moveTo(x+1,y-24);g.quadraticCurveTo(x+9,y-25+bend,x+14,y-22+bend);g.stroke();
          g.strokeStyle="#c2a477";g.beginPath();g.moveTo(x-3,y-25);g.lineTo(x-3,y-20);g.stroke();
        }finally{g.restore();}
        // Two independent fishing-village lanterns with gently moving flame.
        for(const [x,y,offset] of [[-44,48,0],[64,47,1.6]]){
          const flicker=.8+.2*Math.sin(phase*3+offset),glow=profile==="evening"?.28:.12;
          const halo=g.createRadialGradient(x+5,y-14,1,x+5,y-14,10);halo.addColorStop(0,"rgba(255,191,91,"+glow*flicker+")");halo.addColorStop(1,"rgba(255,191,91,0)");g.fillStyle=halo;g.fillRect(x-6,y-25,22,22);
          g.strokeStyle="#72563b";g.lineWidth=1.8;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-20);g.lineTo(x+5,y-20);g.stroke();
          g.fillStyle="#593f2b";g.fillRect(x+2,y-18,6,9);g.fillStyle="#e1ae67";g.fillRect(x+3,y-17,4,7);
          g.fillStyle="#fff0b0";g.beginPath();g.moveTo(x+4,y-11);g.quadraticCurveTo(x+3,y-13,x+5+Math.sin(phase*2+offset)*.65,y-16);g.quadraticCurveTo(x+7,y-13,x+6,y-11);g.closePath();g.fill();
        }
      }finally{g.restore();}
    }
    function openVillageReview(){
      if(document.getElementById("villageReview"))return;
      const root=document.createElement("section");root.id="villageReview";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      add("h2","Village · comparaison native");add("p","3.2 · modèles natifs et finitions expérimentales. Aucun bâtiment n'est construit par cet aperçu.");
      const row=add("div","");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";
      const select=add("select","",row);select.setAttribute("aria-label","Bâtiment");select.style.minHeight="44px";
      const labels=[["house0","Maison de pêcheur"],["house1","Maison du village"],["well","Puits"],["bench1","Établi niveau 1"],["bench2","Établi niveau 2"],["bench3","Établi niveau 3"],["shop","Épave-boutique"],["yard","Chantier naval"],["ensemble","Composition · village et nature"]];
      for(const [id,name] of labels){const opt=add("option",name,select);opt.value=id;}
      const lighting=add("select","",row);lighting.setAttribute("aria-label","Éclairage de la composition");lighting.style.minHeight="44px";for(const [id,p] of Object.entries(window.__merPreviewLighting.profiles)){const option=add("option",p.name,lighting);option.value=id;}lighting.hidden=true;
      const groundLabel=add("label","",row),groundToggle=add("input","",groundLabel);groundToggle.type="checkbox";groundToggle.checked=true;groundToggle.setAttribute("aria-label","Finitions au sol");groundLabel.append(document.createTextNode(" Finitions au sol"));groundLabel.hidden=true;
      const motionLabel=add("label","",row),motion=add("input","",motionLabel);motion.type="checkbox";motion.setAttribute("aria-label","Ambiance animée");motionLabel.append(document.createTextNode(" Ambiance animée"));motionLabel.hidden=true;
      const windControl=add("select","",row);windControl.setAttribute("aria-label","Vent de la composition");windControl.style.minHeight="44px";for(const [v,n] of [["0","Vent calme"],["1","Brise légère"],["1.6","Vent soutenu"]]){const opt=add("option",n,windControl);opt.value=v;}windControl.value="1";windControl.hidden=true;
      const zoom=add("input","",row);zoom.type="range";zoom.min="1";zoom.max="3";zoom.step=".25";zoom.value="1";zoom.setAttribute("aria-label","Zoom bâtiment");
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:10px";
      const cvs=["Avant · modèle actuel","Après · finition proposée"].map(name=>{const box=add("div","",grid);add("h3",name,box);const cv=add("canvas","",box);cv.width=720;cv.height=600;cv.style.cssText="width:100%;display:block;border-radius:8px;background:#d8d0b4";return cv;});
      const status=add("p","");
      status.setAttribute("role","status");
      const explanation=add("p","");
      // Two bounded caches, one per side, keep zoom and comparison independent.
      const caches=[0,1].map(()=>window.__merPreviewLighting.cache(12,o=>{o.cv.width=o.cv.height=1;}));
      let lastLighting=lighting.value,frame=0,lastPaint=-Infinity,started=0;
      const frozen=document.createElement("canvas");frozen.width=frozen.height=1;
      function stopMotion(){cancelAnimationFrame(frame);frame=0;lastPaint=-Infinity;frozen.width=frozen.height=1;}
      function tick(now){
        frame=0;if(!root.isConnected||!motion.checked||select.value!=="ensemble"||document.hidden){stopMotion();return;}
        if(now-lastPaint>=1000/15){const c=cvs[1],g=c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.drawImage(frozen,0,0);merVillageAmbience(g,c.width,c.height,Number(zoom.value),(now-started)/1000,lighting.value,Number(windControl.value));lastPaint=now;status.dataset.motionFrames=String(Number(status.dataset.motionFrames||0)+1);}
        frame=requestAnimationFrame(tick);
      }
      function startMotion(){if(!motion.checked||select.value!=="ensemble"||document.hidden)return;const c=cvs[1];frozen.width=c.width;frozen.height=c.height;frozen.getContext("2d").drawImage(c,0,0);started=performance.now();status.dataset.motionFrames="0";frame=requestAnimationFrame(tick);}
      function visibility(){if(!document.hidden&&root.isConnected&&motion.checked&&select.value==="ensemble")render();else stopMotion();}
      document.addEventListener("visibilitychange",visibility);
      function render(){stopMotion();delete status.dataset.motionFrames;delete status.dataset.ready;delete status.dataset.error;try{
        lighting.hidden=groundLabel.hidden=motionLabel.hidden=select.value!=="ensemble";windControl.hidden=select.value!=="ensemble"||!motion.checked;if(lighting.value!==lastLighting){for(const cache of caches)cache.clear();lastLighting=lighting.value;}
        explanation.textContent=select.value==="ensemble"?"Composition de contrôle : positions illustratives, modèles natifs, échelle commune et même lumière. Ce n’est pas la carte jouable.":"";
        for(let i=0;i<2;i++){
          const cv=cvs[i],g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle="#d8d0b4";g.fillRect(0,0,cv.width,cv.height);
          if(select.value==="ensemble"){merVillageComposition(g,cv.width,cv.height,i,Number(zoom.value),lighting.value,caches[i],groundToggle.checked);continue;}
          const adapter=select.value==="shop"?window.__merVillageShopSprite:window.__merVillageBuildingSprite;
          if(typeof adapter!=="function")throw Error("Adaptateur de rendu natif indisponible : "+select.value);
          const legacy=select.value==="well";
          const sprite=select.value==="shop"?adapter(false,i):adapter(select.value,legacy&&i===0,i);
          const k=Math.min(620/sprite.width,500/sprite.height)*Number(zoom.value);
          g.drawImage(sprite,(cv.width-sprite.width*k)/2,(cv.height-sprite.height*k)/2,sprite.width*k,sprite.height*k);sprite.width=sprite.height=1;
        }
        status.textContent="Aperçu natif · "+labels.find(x=>x[0]===select.value)[1]+" · "+zoom.value+"×"+(select.value==="well"?" · comparaison historique 3.0.2/3.0.3":" · candidat 3.2");status.dataset.ready="1";if(select.value==="ensemble"){status.dataset.cacheHits=String(caches.reduce((n,c)=>n+c.stats().hits,0));status.dataset.cacheEntries=String(caches.reduce((n,c)=>n+c.stats().entries,0));}else{delete status.dataset.cacheHits;delete status.dataset.cacheEntries;}startMotion();
      }catch(e){stopMotion();status.dataset.error=e.message;status.textContent="Erreur : "+e.message;console.error(e);}}
      const close=add("button","Fermer",row);close.style.minHeight="44px";close.onclick=()=>{stopMotion();document.removeEventListener("visibilitychange",visibility);for(const cache of caches)cache.clear();for(const cv of cvs)cv.width=cv.height=1;root.remove();};
      select.onchange=zoom.oninput=lighting.onchange=groundToggle.onchange=motion.onchange=windControl.onchange=render;document.body.append(root);render();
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
  