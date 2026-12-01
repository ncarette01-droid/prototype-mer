
    function openWorkshopHub(){
      if(document.getElementById("workshopHub"))return;
      const root=document.createElement("section");root.id="workshopHub";root.setAttribute("aria-label","Atelier");
      root.style.cssText="position:fixed;inset:0;z-index:2147483646;background:linear-gradient(160deg,#142b36,#203e44);color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-top:max(16px,env(safe-area-inset-top));padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const panel=document.createElement("div");panel.style.cssText="width:min(100%,760px);margin:auto";root.append(panel);
      const header=document.createElement("div");header.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:12px";panel.append(header);
      const h=document.createElement("h2");h.textContent="Atelier";header.append(h);
      const back=document.createElement("button");back.type="button";back.textContent="Retour";back.style.cssText="min-height:44px;padding:8px 16px";back.onclick=()=>root.remove();header.append(back);
      const p=document.createElement("p");p.textContent="Studio graphique · 3.1.8 · "+merStudioEntries.length+" outils indépendants de ta partie";panel.append(p);
      const search=document.createElement("input");search.type="search";search.placeholder="Rechercher un outil…";search.setAttribute("aria-label","Rechercher un outil");search.style.cssText="box-sizing:border-box;width:100%;min-height:44px;padding:10px;margin-bottom:12px";panel.append(search);
      const groups=document.createElement("div");panel.append(groups);
      const empty=document.createElement("p");empty.textContent="Aucun outil trouvé.";empty.hidden=true;panel.append(empty);
      const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
      function render(){
        const q=norm(search.value.trim());groups.replaceChildren();let visible=0;
        for(const cat of ["Personnages","Décors","Rendu","Technique"]){
          const entries=merStudioEntries.filter(a=>a[0]===cat&&norm(a.slice(0,3).join(" ")).includes(q));if(!entries.length)continue;
          visible+=entries.length;const section=document.createElement("section"),title=document.createElement("h3");title.textContent=cat;title.style.cssText="font-size:15px;margin:12px 0 7px;color:#dfc68c";section.append(title);
          const grid=document.createElement("div");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:8px";section.append(grid);
          for(const [,label,desc,id,fn] of entries){
            const b=document.createElement("button");b.type="button";b.dataset.panel=id;b.style.cssText="text-align:left;padding:12px;border:1px solid #879e95;border-radius:10px;background:#284e58;color:#fff4df;min-height:72px";
            const strong=document.createElement("strong"),small=document.createElement("div");strong.textContent=label;small.textContent=desc;small.style.cssText="font-size:12px;margin-top:5px;opacity:.85";b.append(strong,small);b.onclick=fn;grid.append(b);
          }
          groups.append(section);
        }
        empty.hidden=visible!==0;
      }
      search.oninput=render;render();document.body.append(root);
    }
    window.__merWorkshopIsOpen=()=>!!document.getElementById("workshopHub")||merStudioEntries.some(a=>!!document.getElementById(a[3]));
    window.openWorkshopHub=openWorkshopHub;
    function bindWorkshopMenu(){const b=document.getElementById("tWorkshop");if(b)b.onclick=openWorkshopHub;}
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bindWorkshopMenu,{once:true});else bindWorkshopMenu();
    window.openIslandComparison=openIslandComparison;
    function installIslandComparison(){if(!new URLSearchParams(location.search).has("islands"))return;const b=document.createElement("button");b.textContent="Atelier des îles";b.style.cssText="position:fixed;right:10px;bottom:110px;z-index:99999;min-height:44px;padding:10px;background:#294e58;color:white;border:1px solid #d5bd85;border-radius:8px";b.onclick=openIslandComparison;document.body.append(b);}
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",installIslandComparison,{once:true});else installIslandComparison();
    // Surface detail is purely visual: deterministic, baked, no new collision or world RNG.
    function enrichIslandCoast(c,is,cx,cy,kind){
      if(is.b!==0)return;
      let seed=(Math.abs(Math.floor(is.x*223+is.y*131))>>>0)||517;
      const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      c.save();c.lineCap="round";c.lineJoin="round";
      function coastArc(a,span,k,width,col){
        c.beginPath();for(let j=0;j<=16;j++){const v=a+span*j/16,r=radiusAt(is,v)*(k+.005*Math.sin(v*17+is.x));const x=cx+Math.cos(v)*r,y=cy+Math.sin(v)*r;j?c.lineTo(x,y):c.moveTo(x,y);}
        c.strokeStyle=col;c.lineWidth=width;c.stroke();
      }
      // Broken lines of foam, following the actual coastline.
      for(let j=0;j<20;j++){
        const a=j*Math.PI/10+rnd()*.12;
        if(is.home&&Math.abs(Math.sin(a))<.15&&Math.cos(a)>0)continue;
        coastArc(a,.13+rnd()*.10,1.043+rnd()*.015,.8+rnd()*.9,"rgba(255,255,242,.50)");
        if(j%3!==0)coastArc(a+.04,.08+rnd()*.10,1.105+rnd()*.023,.6+rnd()*.6,"rgba(222,255,244,.28)");
      }
      // Warm sand and wet sand pockets, painted below the objects and vegetation.
      c.save();blob(c,is,cx,cy,.985);c.clip();
      const inner=kind==="epave"?.66:kind==="roche"?.85:.81;
      for(let j=0;j<34;j++){
        const a=rnd()*Math.PI*2,k=inner+rnd()*(.96-inner),d=radiusAt(is,a)*k;
        const x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,rx=4+rnd()*14,ry=2+rnd()*5;
        if(is.home&&!homeFree(x-cx,y-cy,7))continue;
        c.save();c.translate(x,y);c.rotate(a+Math.PI/2);
        const g=c.createRadialGradient(0,0,0,0,0,rx);
        g.addColorStop(0,j%3===0?"rgba(255,239,181,.52)":"rgba(159,112,62,.23)");
        g.addColorStop(1,"rgba(0,0,0,0)");c.scale(1,ry/rx);c.fillStyle=g;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore();
      }
      for(let j=0;j<Math.min(90,Math.max(20,is.r*.34));j++){
        const a=rnd()*Math.PI*2,d=radiusAt(is,a)*(inner+rnd()*(.96-inner)),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;
        if(is.home&&!homeFree(x-cx,y-cy,4))continue;
        c.strokeStyle=j%3===0?"rgba(255,245,206,.65)":"rgba(161,116,68,.28)";c.lineWidth=.55+rnd()*.3;
        c.beginPath();c.moveTo(x-1.6,y);c.quadraticCurveTo(x,y-.8,x+1.6,y-.2);c.stroke();
      }
      c.restore();c.restore();
    }
    function enrichIslandRelief(c,is,cx,cy,kind){
      if(is.b!==0)return;
      let seed=(Math.abs(Math.floor(is.x*397+is.y*73))>>>0)||792;
      const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const points=[],goal=is.home?13:Math.min(16,Math.max(4,Math.round(is.r/13)));
      const colors=kind==="roche"?["#79766a","#a7a38f","#66665b"]:["#7b816c","#b4b49a","#5b6b52"];
      function slab(x,y,s,tilt){
        c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);
        c.fillStyle="rgba(34,56,35,.18)";c.beginPath();c.ellipse(1,3,11,4,0,0,Math.PI*2);c.fill();
        const g=c.createLinearGradient(-5,-8,5,4);g.addColorStop(0,colors[1]);g.addColorStop(.52,colors[0]);g.addColorStop(1,colors[2]);
        c.beginPath();c.moveTo(-9,1);c.quadraticCurveTo(-10,-2,-6,-5);c.quadraticCurveTo(-3,-8,2,-7);c.quadraticCurveTo(8,-7,9,-2);c.quadraticCurveTo(10,1,6,3);c.quadraticCurveTo(-2,4,-9,1);c.closePath();c.fillStyle=g;c.fill();
        c.strokeStyle="rgba(55,66,48,.65)";c.lineWidth=.65;c.stroke();
        if(is.home&&is.previewHomeArt){
          c.save();try{
            c.clip(new Path2D("M-8.4 .8 Q-9.2 -2 -5.7 -4.7 Q-3 -7.3 2 -6.5 Q7.6 -6.6 8.5 -2 Q9.3 .8 5.7 2.5 Q-2 3.4 -8.4 .8Z"));
            c.globalAlpha*=is.previewHomeArt;
            const face=c.createLinearGradient(0,-7,0,4);face.addColorStop(0,"rgba(246,236,202,.29)");face.addColorStop(.44,"rgba(156,162,129,.08)");face.addColorStop(1,"rgba(52,65,46,.37)");c.fillStyle=face;c.fillRect(-11,-9,22,15);
            for(const [x,y] of [[-5,-2],[1,-4],[5,-1]]){c.strokeStyle="rgba(58,70,53,.38)";c.lineWidth=.36;c.beginPath();c.moveTo(x-2,y);c.lineTo(x,y+.6);c.lineTo(x+2,y-.4);c.stroke();}
          }finally{c.restore();}
        }
        c.beginPath();c.moveTo(-6,-3);c.quadraticCurveTo(-1,-6,3,-5);c.strokeStyle="rgba(238,232,193,.47)";c.lineWidth=.65;c.stroke();
        if(kind!=="roche"){c.fillStyle="#729249";c.beginPath();c.moveTo(-7,-3);c.quadraticCurveTo(-6,-6,-1,-6);c.quadraticCurveTo(2,-5,1,-3);c.quadraticCurveTo(-3,-4,-4,-1);c.quadraticCurveTo(-6,0,-7,-3);c.fill();}
        c.restore();
      }
      for(let tries=0;tries<350&&points.length<goal;tries++){
        const a=rnd()*Math.PI*2,k=.27+rnd()*.43,d=radiusAt(is,a)*k,dx=Math.cos(a)*d,dy=Math.sin(a)*d;
        if(is.home&&(!homeFree(dx,dy,18)||couronneGene(HOME.x+dx,HOME.y+dy,12)||Math.hypot(dx-(MINE.x-HOME.x),dy-(MINE.y-HOME.y))<72||Math.hypot(dx-(CAMP.x-HOME.x),dy-(CAMP.y-HOME.y))<80))continue;
        if(points.some(p=>Math.hypot(dx-p[0],dy-p[1])<26))continue;
        if(!is.home&&(is.props||[]).some(p=>Math.hypot(cx+dx-p[0],cy+dy-p[1])<(p[2]||0)+13))continue;
        points.push([dx,dy]);const x=cx+dx,y=cy+dy,s=.6+rnd()*.45;
        // Low stone clusters are passable ground details, not cliff barriers.
        slab(x-5*s,y+2*s,s*.72,-.3+rnd()*.3);slab(x+3*s,y-1*s,s,.2+rnd()*.3);slab(x+9*s,y+3*s,s*.47,-.35);
        if(kind!=="roche"){for(let j=0;j<3;j++){const px=x+(rnd()-.5)*18,py=y+4+rnd()*3;c.fillStyle=j%2?"#aec46a":"#668d43";c.beginPath();c.ellipse(px,py,1.5+rnd()*1.5,.9,.4,0,Math.PI*2);c.fill();}}
      }
    }
    function paintIslandLandmark(c,is,cx,cy,kind){
      if(is.b!==0)return;
      if(islandPreviewLegacy){const flag=islandPreviewLegacy;try{islandPreviewLegacy=false;return paintIslandLandmark239(c,is,cx,cy,kind);}finally{islandPreviewLegacy=flag;}}
      let seed=(Math.abs(Math.floor(is.x*181+is.y*277))>>>0)||113;
      const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const size=Math.min(is.home?1.32:1.12,Math.max(.60,is.r/125));
      let pos=null;
      for(let j=0;j<180;j++){
        const a=rnd()*Math.PI*2,d=radiusAt(is,a)*(.30+rnd()*.30),dx=Math.cos(a)*d,dy=Math.sin(a)*d;
        if(is.home&&(!homeFree(dx,dy,34*size)||couronneGene(HOME.x+dx,HOME.y+dy,30*size)||Math.hypot(dx-(CAMP.x-HOME.x),dy-(CAMP.y-HOME.y))<95||Math.hypot(dx-(MINE.x-HOME.x),dy-(MINE.y-HOME.y))<82))continue;
        if((is.props||[]).some(p=>Math.hypot(cx+dx-p[0],cy+dy-p[1])<(p[2]||0)+31*size))continue;
        if((is.crowns||[]).some(p=>Math.hypot(cx+dx-p[5],cy+dy-p[6])<25*size))continue;
        pos=[cx+dx,cy+dy];break;
      }
      if(!pos)return;
      is.previewLandmark=[pos[0]-cx,pos[1]-cy];
      c.save();c.translate(...pos);c.scale(size,size);c.lineJoin=c.lineCap="round";
      function form(fill,edge,draw,w=.8){c.beginPath();draw();c.closePath();c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}}
      function ellipse(x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();}
      function line(col,w,draw){c.beginPath();draw();c.strokeStyle=col;c.lineWidth=w;c.stroke();}
      function stone(x,y,s,moss=true){
        c.save();c.translate(x,y);c.scale(s,s);
        const g=c.createLinearGradient(-7,-12,8,2);g.addColorStop(0,"#b7b7a1");g.addColorStop(.4,"#8d9480");g.addColorStop(1,"#575e51");
        form(g,"#555e4d",()=>{c.moveTo(-10,1);c.quadraticCurveTo(-12,-4,-7,-9);c.quadraticCurveTo(-2,-15,4,-12);c.quadraticCurveTo(10,-10,11,-4);c.quadraticCurveTo(14,1,7,3);c.quadraticCurveTo(-3,4,-10,1);});
        line("rgba(237,235,203,.58)",.8,()=>{c.moveTo(-7,-6);c.quadraticCurveTo(-3,-11,2,-10);});
        if(moss)form("#74934c",null,()=>{c.moveTo(-8,-7);c.quadraticCurveTo(-6,-12,-2,-12);c.quadraticCurveTo(3,-14,5,-10);c.lineTo(1,-8);c.quadraticCurveTo(-3,-10,-5,-5);});
        c.restore();
      }
      ellipse(1,5,30,17,"rgba(35,65,41,.19)");
      if(kind==="ruines"){
        // A low archaeological mosaic, not a blocking wall or a fake interactable.
        c.save();c.scale(1,.72);
        ellipse(0,0,28,28,"#687962");ellipse(0,0,24,24,"#a3a88a");ellipse(0,0,18,18,"#777e67");
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;c.save();c.rotate(a);
          form(i%2?"#b7b498":"#90977d","#646e58",()=>{c.moveTo(-5,-25);c.lineTo(5,-25);c.lineTo(4,-19);c.lineTo(-4,-19);},.6);
          c.restore();
        }
        form("#b8aa7a","#5b6754",()=>{for(let k=0;k<8;k++){const a=k*Math.PI/4-Math.PI/2,r=k%2?7:15;const x=Math.cos(a)*r,y=Math.sin(a)*r;k?c.lineTo(x,y):c.moveTo(x,y);}},.8);
        ellipse(0,0,4,4,"#d4c591");c.restore();
        stone(-23,-2,.54);stone(21,8,.50);stone(-14,17,.36);
        for(let i=0;i<6;i++)flower5(c,-24+rnd()*48,9+rnd()*10,1.7,i%2?"#e6b2ce":"#e6d9a5");
      }else if(kind==="epave"){
        // Washed-up remains, visually distinct from loot containers.
        const wood=c.createLinearGradient(-18,-12,14,9);wood.addColorStop(0,"#c49a68");wood.addColorStop(1,"#795237");
        c.save();c.rotate(-.27);
        for(let j=0;j<5;j++){const y=-8+j*4;
          form(wood,"#78553a",()=>{c.moveTo(-18+j%2*4,y);c.lineTo(15-j%3*3,y-1);c.lineTo(18-j%2*3,y+1);c.lineTo(14,y+3);c.lineTo(-18+j%2*4,y+3);},.6);
          line("rgba(245,207,151,.55)",.55,()=>{c.moveTo(-12,y+.5);c.quadraticCurveTo(1,y-.2,12,y+1);});
        }c.restore();
        line("#8b7554",2.5,()=>{c.moveTo(-5,12);c.bezierCurveTo(-22,12,-21,-5,-11,-4);c.bezierCurveTo(0,-4,4,13,16,10);});
        line("#d1b584",.7,()=>{c.moveTo(-5,11);c.bezierCurveTo(-22,11,-21,-6,-11,-5);c.bezierCurveTo(0,-5,4,12,16,9);});
        for(let j=0;j<5;j++)ellipse(-23+rnd()*45,12+rnd()*5,1.9,1,"#d8c29a");
      }else if(kind==="roche"){
        // Mineral outcrop and small reflective puddle.
        const water=c.createRadialGradient(-4,1,1,0,4,22);water.addColorStop(0,"#8ed7ca");water.addColorStop(.64,"#559d98");water.addColorStop(1,"#416f70");
        ellipse(0,6,24,13,"#666b5c");ellipse(0,5,20,10,water);
        for(let j=0;j<6;j++){const a=Math.PI+j*Math.PI/5;stone(Math.cos(a)*22,Math.sin(a)*12,.55+rnd()*.35,false);}
        line("rgba(230,255,245,.75)",.8,()=>{c.moveTo(-11,3);c.quadraticCurveTo(-3,0,6,3);c.moveTo(-5,8);c.quadraticCurveTo(4,6,11,8);});
      }else if(true){
        // Multi-level spring: rock shelf, upper pool, water curtain and lower basin.
        const poolGrad=c.createRadialGradient(-7,6,1,0,9,29);
        poolGrad.addColorStop(0,"#a4e7cd");poolGrad.addColorStop(.38,"#65c5bc");poolGrad.addColorStop(.77,"#3e9899");poolGrad.addColorStop(1,"#356c70");
        form("#788a50",null,()=>{c.moveTo(-26,2);c.bezierCurveTo(-31,11,-22,23,-4,23);c.bezierCurveTo(14,24,31,16,28,5);c.bezierCurveTo(26,-6,9,-10,-3,-5);c.bezierCurveTo(-15,-8,-24,-4,-26,2);});
        form(poolGrad,"#456f61",()=>{c.moveTo(-23,3);c.bezierCurveTo(-27,13,-17,20,-3,20);c.bezierCurveTo(14,21,28,14,25,5);c.bezierCurveTo(21,-4,10,-7,-3,-3);c.bezierCurveTo(-13,-6,-21,-2,-23,3);},.65);
        // Rock bank rises behind the water; broad shadowed faces, no black cartoon outline.
        const cliff=c.createLinearGradient(-18,-35,18,0);cliff.addColorStop(0,"#c0c2aa");cliff.addColorStop(.37,"#919982");cliff.addColorStop(1,"#536453");
        form(cliff,"#55624f",()=>{c.moveTo(-26,-3);c.lineTo(-28,-15);c.quadraticCurveTo(-26,-25,-19,-29);c.lineTo(-7,-33);c.quadraticCurveTo(2,-36,10,-32);c.lineTo(22,-29);c.quadraticCurveTo(28,-22,27,-12);c.lineTo(23,1);c.lineTo(12,4);c.lineTo(4,-3);c.lineTo(-7,-1);c.lineTo(-15,3);},.9);
        form("#78816e",null,()=>{c.moveTo(-25,-15);c.lineTo(-14,-18);c.lineTo(-11,-9);c.lineTo(-16,1);c.lineTo(-25,-3);});
        form("#65755f",null,()=>{c.moveTo(13,-22);c.lineTo(24,-20);c.lineTo(26,-10);c.lineTo(21,0);c.lineTo(14,3);c.lineTo(10,-6);});
        for(const [x,y,s] of [[-21,-4,.56],[19,0,.60],[-23,-19,.55],[21,-21,.48]])stone(x,y,s);
        line("#bac3a4",.9,()=>{c.moveTo(-23,-23);c.lineTo(-14,-26);c.lineTo(-11,-30);c.moveTo(12,-29);c.lineTo(20,-26);});
        form("#728c4a",null,()=>{c.moveTo(-20,-29);c.quadraticCurveTo(-15,-36,-5,-33);c.lineTo(-7,-28);c.lineTo(-13,-25);c.lineTo(-18,-26);});
        form("#85a356",null,()=>{c.moveTo(7,-32);c.quadraticCurveTo(17,-36,22,-29);c.lineTo(17,-25);c.lineTo(11,-27);});
        ellipse(0,-29,12,4,"#527c70");ellipse(0,-29,9.5,2.7,"#86cfbd");
        // Thin transparent strands of water on the cliff, then a short second cascade.
        const fall=c.createLinearGradient(-7,0,8,0);fall.addColorStop(0,"#8bcec4");fall.addColorStop(.28,"#d4f5e8");fall.addColorStop(.55,"#a6e3d8");fall.addColorStop(.83,"#e6f9e9");fall.addColorStop(1,"#74b9b7");
        form(fall,"rgba(66,122,120,.45)",()=>{c.moveTo(-7,-28);c.quadraticCurveTo(-9,-21,-6,-16);c.quadraticCurveTo(-4,-10,-7,-7);c.quadraticCurveTo(1,-4,7,-8);c.quadraticCurveTo(4,-16,7,-21);c.lineTo(8,-28);},.65);
        ellipse(0,-7,11,4,"#73bcb3");ellipse(0,-7,8,2.5,"#b6ead5");
        form(fall,"rgba(66,122,120,.38)",()=>{c.moveTo(-6,-7);c.quadraticCurveTo(-8,-2,-5,2);c.lineTo(-8,8);c.quadraticCurveTo(1,12,8,8);c.lineTo(5,2);c.quadraticCurveTo(8,-3,6,-7);},.55);
        for(let j=0;j<4;j++){const x=-4+j*2.7;line("rgba(250,255,243,.74)",.5,()=>{c.moveTo(x,-26+j%2);c.quadraticCurveTo(x-1,-18,x+.4,-12);c.lineTo(x,-9);c.moveTo(x,-5);c.quadraticCurveTo(x-1,2,x+.5,7);});}
        for(let j=0;j<4;j++){c.beginPath();c.ellipse(0,8,5+j*4,2+j*1.6,0,0,Math.PI*2);c.strokeStyle="rgba(226,255,237,"+(.65-j*.12)+")";c.lineWidth=.65;c.stroke();}
        for(let j=0;j<12;j++){const a=j*2.399963;ellipse(Math.cos(a)*(4+j*.5),8+Math.sin(a)*(2+j*.24),.7+(j%3)*.25,.55,"rgba(243,255,242,.85)");}
        for(const [x,y] of [[-21,11],[21,11],[-25,3],[24,3],[-13,19],[15,19]]){
          ellipse(x,y,3.8,2.1,"#548e42");line("#a7c46a",.55,()=>{c.moveTo(x-2,y);c.lineTo(x+2,y);});flower5(c,x,y-1,1.8,"#ebadc5");
        }
      }else{
        // A shallow spring with rock ledge and water trickle, kept passable.
        const water=c.createRadialGradient(-5,1,1,0,7,26);water.addColorStop(0,"#a3e6cf");water.addColorStop(.55,"#57b8aa");water.addColorStop(1,"#357e77");
        ellipse(0,7,27,15,"#698450");ellipse(0,6,24,12,water);
        stone(-19,-8,.9);stone(18,-7,.88);stone(-9,-12,.94);stone(8,-13,.88);
        const stream=c.createLinearGradient(-4,-14,5,3);stream.addColorStop(0,"#d4f4e3");stream.addColorStop(.6,"#74c9c1");stream.addColorStop(1,"#c0f0df");
        form(stream,"rgba(78,133,126,.38)",()=>{c.moveTo(-5,-17);c.quadraticCurveTo(-8,-10,-4,-4);c.quadraticCurveTo(-1,0,-6,6);c.quadraticCurveTo(1,9,7,4);c.quadraticCurveTo(3,0,5,-6);c.quadraticCurveTo(7,-12,3,-17);},.55);
        line("rgba(245,255,238,.83)",.9,()=>{c.moveTo(-2,-15);c.quadraticCurveTo(-4,-8,0,-3);c.quadraticCurveTo(2,1,-1,5);});
        for(let j=0;j<3;j++){c.beginPath();c.ellipse(0,7,5+j*4,2+j*1.6,0,0,Math.PI*2);c.strokeStyle="rgba(223,255,235,"+(.55-j*.12)+")";c.lineWidth=.65;c.stroke();}
        for(const [x,y] of [[-19,10],[19,12],[-25,3],[22,1]]){
          ellipse(x,y,3.8,2.4,"#548e42");line("#a7c46a",.55,()=>{c.moveTo(x-2,y);c.lineTo(x+2,y);});
          flower5(c,x,y-1,1.6,"#ebadc5");
        }
      }
      c.restore();
    }
    function paintIslandLandmark239(c,is,cx,cy,kind){
      if(islandPreviewLegacy||is.b!==0)return;
      let seed=(Math.abs(Math.floor(is.x*181+is.y*277))>>>0)||113;
      const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const size=Math.min(is.home?1.32:1.12,Math.max(.60,is.r/125));
      let pos=null;
      for(let j=0;j<180;j++){
        const a=rnd()*Math.PI*2,d=radiusAt(is,a)*(.30+rnd()*.30),dx=Math.cos(a)*d,dy=Math.sin(a)*d;
        if(is.home&&(!homeFree(dx,dy,34*size)||couronneGene(HOME.x+dx,HOME.y+dy,30*size)||Math.hypot(dx-(CAMP.x-HOME.x),dy-(CAMP.y-HOME.y))<95||Math.hypot(dx-(MINE.x-HOME.x),dy-(MINE.y-HOME.y))<82))continue;
        if((is.props||[]).some(p=>Math.hypot(cx+dx-p[0],cy+dy-p[1])<(p[2]||0)+31*size))continue;
        if((is.crowns||[]).some(p=>Math.hypot(cx+dx-p[5],cy+dy-p[6])<25*size))continue;
        pos=[cx+dx,cy+dy];break;
      }
      if(!pos)return;
      is.previewLandmark=[pos[0]-cx,pos[1]-cy];
      c.save();c.translate(...pos);c.scale(size,size);c.lineJoin=c.lineCap="round";
      function form(fill,edge,draw,w=.8){c.beginPath();draw();c.closePath();c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}}
      function ellipse(x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();}
      function line(col,w,draw){c.beginPath();draw();c.strokeStyle=col;c.lineWidth=w;c.stroke();}
      function stone(x,y,s,moss=true){
        c.save();c.translate(x,y);c.scale(s,s);
        const g=c.createLinearGradient(-7,-12,8,2);g.addColorStop(0,"#b7b7a1");g.addColorStop(.4,"#8d9480");g.addColorStop(1,"#575e51");
        form(g,"#555e4d",()=>{c.moveTo(-10,1);c.quadraticCurveTo(-12,-4,-7,-9);c.quadraticCurveTo(-2,-15,4,-12);c.quadraticCurveTo(10,-10,11,-4);c.quadraticCurveTo(14,1,7,3);c.quadraticCurveTo(-3,4,-10,1);});
        line("rgba(237,235,203,.58)",.8,()=>{c.moveTo(-7,-6);c.quadraticCurveTo(-3,-11,2,-10);});
        if(moss)form("#74934c",null,()=>{c.moveTo(-8,-7);c.quadraticCurveTo(-6,-12,-2,-12);c.quadraticCurveTo(3,-14,5,-10);c.lineTo(1,-8);c.quadraticCurveTo(-3,-10,-5,-5);});
        c.restore();
      }
      ellipse(1,5,30,17,"rgba(35,65,41,.19)");
      if(kind==="ruines"){
        // A low archaeological mosaic, not a blocking wall or a fake interactable.
        c.save();c.scale(1,.72);
        ellipse(0,0,28,28,"#687962");ellipse(0,0,24,24,"#a3a88a");ellipse(0,0,18,18,"#777e67");
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;c.save();c.rotate(a);
          form(i%2?"#b7b498":"#90977d","#646e58",()=>{c.moveTo(-5,-25);c.lineTo(5,-25);c.lineTo(4,-19);c.lineTo(-4,-19);},.6);
          c.restore();
        }
        form("#b8aa7a","#5b6754",()=>{for(let k=0;k<8;k++){const a=k*Math.PI/4-Math.PI/2,r=k%2?7:15;const x=Math.cos(a)*r,y=Math.sin(a)*r;k?c.lineTo(x,y):c.moveTo(x,y);}},.8);
        ellipse(0,0,4,4,"#d4c591");c.restore();
        stone(-23,-2,.54);stone(21,8,.50);stone(-14,17,.36);
        for(let i=0;i<6;i++)flower5(c,-24+rnd()*48,9+rnd()*10,1.7,i%2?"#e6b2ce":"#e6d9a5");
      }else if(kind==="epave"){
        // Washed-up remains, visually distinct from loot containers.
        const wood=c.createLinearGradient(-18,-12,14,9);wood.addColorStop(0,"#c49a68");wood.addColorStop(1,"#795237");
        c.save();c.rotate(-.27);
        for(let j=0;j<5;j++){const y=-8+j*4;
          form(wood,"#78553a",()=>{c.moveTo(-18+j%2*4,y);c.lineTo(15-j%3*3,y-1);c.lineTo(18-j%2*3,y+1);c.lineTo(14,y+3);c.lineTo(-18+j%2*4,y+3);},.6);
          line("rgba(245,207,151,.55)",.55,()=>{c.moveTo(-12,y+.5);c.quadraticCurveTo(1,y-.2,12,y+1);});
        }c.restore();
        line("#8b7554",2.5,()=>{c.moveTo(-5,12);c.bezierCurveTo(-22,12,-21,-5,-11,-4);c.bezierCurveTo(0,-4,4,13,16,10);});
        line("#d1b584",.7,()=>{c.moveTo(-5,11);c.bezierCurveTo(-22,11,-21,-6,-11,-5);c.bezierCurveTo(0,-5,4,12,16,9);});
        for(let j=0;j<5;j++)ellipse(-23+rnd()*45,12+rnd()*5,1.9,1,"#d8c29a");
      }else if(kind==="roche"){
        // Mineral outcrop and small reflective puddle.
        const water=c.createRadialGradient(-4,1,1,0,4,22);water.addColorStop(0,"#8ed7ca");water.addColorStop(.64,"#559d98");water.addColorStop(1,"#416f70");
        ellipse(0,6,24,13,"#666b5c");ellipse(0,5,20,10,water);
        for(let j=0;j<6;j++){const a=Math.PI+j*Math.PI/5;stone(Math.cos(a)*22,Math.sin(a)*12,.55+rnd()*.35,false);}
        line("rgba(230,255,245,.75)",.8,()=>{c.moveTo(-11,3);c.quadraticCurveTo(-3,0,6,3);c.moveTo(-5,8);c.quadraticCurveTo(4,6,11,8);});
      }else{
        // A shallow spring with rock ledge and water trickle, kept passable.
        const water=c.createRadialGradient(-5,1,1,0,7,26);water.addColorStop(0,"#a3e6cf");water.addColorStop(.55,"#57b8aa");water.addColorStop(1,"#357e77");
        ellipse(0,7,27,15,"#698450");ellipse(0,6,24,12,water);
        stone(-19,-8,.9);stone(18,-7,.88);stone(-9,-12,.94);stone(8,-13,.88);
        const stream=c.createLinearGradient(-4,-14,5,3);stream.addColorStop(0,"#d4f4e3");stream.addColorStop(.6,"#74c9c1");stream.addColorStop(1,"#c0f0df");
        form(stream,"rgba(78,133,126,.38)",()=>{c.moveTo(-5,-17);c.quadraticCurveTo(-8,-10,-4,-4);c.quadraticCurveTo(-1,0,-6,6);c.quadraticCurveTo(1,9,7,4);c.quadraticCurveTo(3,0,5,-6);c.quadraticCurveTo(7,-12,3,-17);},.55);
        line("rgba(245,255,238,.83)",.9,()=>{c.moveTo(-2,-15);c.quadraticCurveTo(-4,-8,0,-3);c.quadraticCurveTo(2,1,-1,5);});
        for(let j=0;j<3;j++){c.beginPath();c.ellipse(0,7,5+j*4,2+j*1.6,0,0,Math.PI*2);c.strokeStyle="rgba(223,255,235,"+(.55-j*.12)+")";c.lineWidth=.65;c.stroke();}
        for(const [x,y] of [[-19,10],[19,12],[-25,3],[22,1]]){
          ellipse(x,y,3.8,2.4,"#548e42");line("#a7c46a",.55,()=>{c.moveTo(x-2,y);c.lineTo(x+2,y);});
          flower5(c,x,y-1,1.6,"#ebadc5");
        }
      }
      c.restore();
    }
    function paintBeachMicroRelief(c,is,cx,cy,kind){
      if(islandPreviewLegacy||is.b!==0)return;
      let seed=(Math.abs(Math.floor(is.x*907+is.y*17))>>>0)||532;
      const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      c.save();blob(c,is,cx,cy,.985);c.clip();c.lineCap="round";
      const min=kind==="epave"?.73:kind==="roche"?.86:.82;
      for(let j=0;j<Math.min(32,Math.max(7,is.r/7));j++){
        const a=rnd()*Math.PI*2,r=radiusAt(is,a)*(min+rnd()*(.96-min)),dx=Math.cos(a)*r,dy=Math.sin(a)*r;
        if(is.home&&!homeFree(dx,dy,10))continue;
        c.save();c.translate(cx+dx,cy+dy);c.rotate(a+Math.PI/2);
        const length=3+rnd()*6;
        for(let k=0;k<3;k++){
          c.beginPath();c.moveTo(-length,k*2.1);c.quadraticCurveTo(0,k*2.1-1.6,length,k*2.1);
          c.strokeStyle="rgba(150,109,66,.23)";c.lineWidth=.7;c.stroke();
          c.translate(0,-.7);c.strokeStyle="rgba(255,244,198,.45)";c.lineWidth=.5;c.stroke();c.translate(0,.7);
        }
        if(j%4===0){
          c.rotate(rnd()*3);c.beginPath();c.moveTo(-2,1);c.quadraticCurveTo(-4,-2,0,-4);c.quadraticCurveTo(4,-2,2,1);c.closePath();
          c.fillStyle=j%8?"#dfbfa1":"#eddbbd";c.fill();c.strokeStyle="#ac896d";c.lineWidth=.45;c.stroke();
          c.beginPath();c.moveTo(0,1);c.lineTo(-1,-2);c.moveTo(0,1);c.lineTo(1,-2);c.stroke();
        }
        c.restore();
      }c.restore();
    }
    function* islandBuildSteps(is,preview=null) {
      // Apply only to the actual home island in explicit review mode. Atelier clones keep their own settings.
      if(!preview&&is.home&&window.__merLiveArtPreview)is.previewHomeArt=.65;
      const pad = is.r * 0.9,
        size = Math.ceil((is.r * 1.25 + pad) * 2);
      const SPR = Math.min(devicePixelRatio || 1, 2); // Toutes les îles plafonnées à ×2 (île de départ : ~23 Mo au lieu de ~52 Mo)
      const oc = preview ? preview.canvas : document.createElement("canvas");
      if(!preview){oc.width = Math.ceil(size * SPR);oc.height = Math.ceil(size * SPR);}
      const c = oc.getContext("2d");
      c.lineJoin = c.lineCap = "round";
      if(preview)c.setTransform(preview.scale,0,0,preview.scale,preview.offsetX-size/2*preview.scale,preview.offsetY-size/2*preview.scale);else c.scale(SPR, SPR);
      const cx = size / 2,
        cy = size / 2;
      yield;
      // Hauts-fonds selon le biome
      const SH = [
        ["74,196,226", "86,207,230", "116,221,232", "156,235,232"],
        ["90,140,90", "100,150,95", "120,160,100", "140,170,110"],
        ["170,215,235", "185,225,240", "205,235,245", "225,245,250"],
        ["110,70,60", "125,75,60", "140,80,60", "160,90,60"],
        ["90,230,215", "120,240,220", "170,248,230", "215,252,238"],
        ["70,95,110", "85,110,125", "105,128,140", "130,150,160"],
        ["150,165,172", "165,178,184", "182,192,196", "200,208,210"],
        ["20,40,80", "28,52,96", "40,66,112", "56,84,130"],
      ][is.b];
      {
        const SHL = [
          [1.9, 0.1],
          [1.6, 0.18],
          [1.35, 0.3],
          [1.15, 0.45],
        ];
        for (let i = 0; i < 4; i++) {
          const [k, a] = SHL[i];
          c.fillStyle = `rgba(${SH[i]},${a})`;
          blob(c, is, cx, cy, k);
          c.fill();
          if (is.home) yield;
        }
      }
      if (is.b === 0) {
        c.fillStyle = "rgba(236,214,156,.2)";
        blob(c, is, cx, cy, 1.24);
        c.fill();
        c.fillStyle = "rgba(242,226,176,.22)";
        blob(c, is, cx, cy, 1.12);
        c.fill();
      }
      let s2 = Math.floor(is.x * 13 + is.y * 7) % 2147483647 || 1;
      const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
      yield;
      if (is.b > 0) {
        yield* decorateBiome(c, is, cx, cy, r2);
        is.sprite = oc;
        is.size = size;
        return;
      }
      if (!is.home && r2() < 0.55) corals(c, is, cx, cy, r2);
      // Lab10: shoreline shading, baked into island sprite.
      if(is.home){c.save();c.strokeStyle="rgba(248,255,242,.48)";c.lineWidth=2.2;blob(c,is,cx,cy,1.055);c.stroke();c.strokeStyle="rgba(218,250,239,.23)";c.lineWidth=1;blob(c,is,cx,cy,1.09);c.stroke();c.restore();}
      // Sable mouillé + sable sec
      c.fillStyle = is.home ? "#d2b67c" : "#d9bf86";
      blob(c, is, cx, cy, 1.03);
      c.fill();
      if (is.home) yield;
      const sg = c.createRadialGradient(cx, cy, is.r * 0.3, cx, cy, is.r * 1.05);
      sg.addColorStop(0, is.home ? "#f1dca2" : "#f6e3ad");
      sg.addColorStop(1, is.home ? "#e6cb8c" : "#ecd394"); // Sable doré
      c.fillStyle = sg;
      blob(c, is, cx, cy, 0.97);
      c.fill();
      yield;
      const kind = is.kind || "coco";
      enrichIslandCoast(c,is,cx,cy,kind);
      paintHomeCoastalVolume(c,is,cx,cy);
      paintBeachMicroRelief(c,is,cx,cy,kind);
      merHomeArtFinish(c,is,cx,cy,"coast");
      const N = (k) => Math.max(1, Math.round(is.r / k));
      if (kind === "roche") {
        // île rocheuse : sol de pierre, falaises, mares, touffes
        const rg = c.createRadialGradient(cx, cy, is.r * 0.1, cx, cy, is.r * 0.9);
        rg.addColorStop(0, "#a59a86");
        rg.addColorStop(1, "#857a68");
        c.fillStyle = rg;
        blob(c, is, cx, cy, 0.82, [6, is.x, 7]);
        c.fill();
        c.fillStyle = "rgba(60,52,44,.35)";
        blob(c, is, cx, cy, 0.55, [5, is.y, 8]);
        c.fill();
        paintBiomeSurface(c,is,cx,cy,.79);
        for (let i = 0; i < N(12); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.15, 0.95);
          boulder(c, x, y, 0.8 + r2() * 0.9, r2);
        }
        for (let i = 0; i < N(55) + 1; i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.1, 0.6);
          pool(c, x, y, 0.8 + r2() * 0.6);
        }
        for (let i = 0; i < N(9); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.1, 0.85);
          tuft(c, x, y, 0.9);
        }
        for (let i = 0; i < N(70); i++) {
          const [x, y, a] = randomIslandPoint(is, cx, cy, r2, 0.5, 0.7);
          coco(c, x, y, 0.8, r2() * 6, a);
        }
      } else {
        const gg = c.createRadialGradient(cx - is.r * 0.2, cy - is.r * 0.2, is.r * 0.1, cx, cy, is.r * 0.85);
        gg.addColorStop(0, kind === "ruines" ? "#6fb24c" : is.home ? "#6db353" : "#86c95d");
        gg.addColorStop(1, kind === "ruines" ? "#3f8a3b" : is.home ? "#4c9a46" : "#5ea845");
        c.fillStyle = gg;
        blob(c, is, cx, cy, kind === "epave" ? 0.62 : 0.78, [5, is.x, 4]);
        c.fill();
        if (is.home) {
          // Zones de verts de plus en plus profonds vers le cœur de l'île
          for (const [k, col, j] of [
            [0.66, "rgba(38,112,56,.24)", [5, is.x, 5]],
            [0.52, "rgba(32,104,54,.26)", [4, is.y, 5]],
            [0.37, "rgba(28,96,52,.24)", [3, is.x + 2, 4]],
            [0.22, "rgba(120,138,70,.22)", [3, is.y + 1, 3]],
          ]) {
            c.fillStyle = col;
            blob(c, is, cx, cy, k, j);
            c.fill();
          }
        } else {
          c.fillStyle = "rgba(40,110,45,.35)";
          blob(c, is, cx, cy, 0.48, [4, is.y, 5]);
          c.fill();
        }
        if(is.home){
          c.save();blob(c,is,cx,cy,.77,[5,is.x,4]);c.clip();
          // Independent deterministic texture; does not consume world RNG.
          for(let i=0;i<95;i++){
            const a=i*2.399963, d=is.r*.73*Math.sqrt((i+.5)/95), x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;
            const r=9+((i*37)%19), g=c.createRadialGradient(x,y,0,x,y,r);
            g.addColorStop(0,i%3===0?"rgba(219,232,140,.19)":"rgba(24,85,47,.15)");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
          }c.restore();
        }
        paintBiomeSurface(c,is,cx,cy,kind === "epave" ? .58 : .74);
        paintHomeTerrainVolume(c,is,cx,cy);
        merHomeArtFinish(c,is,cx,cy,"ground");
        groundDetails(c, is, cx, cy, r2, kind, kind === "epave" ? 0.62 : 0.78);
        if (is.home) {
          // (plus de tache dorée au sol autour de l'arbre central : elle tranchait trop, 2.6.247)
          enrichTropicalGround(c,is,cx,cy);
          homeFlora(c, is, cx, cy);
          homeJungle(c, is, cx, cy);
        }
        yield;
        if (is.home) {homeRelief(c, is, cx, cy);merHomePathMargins(c,is,cx,cy);}
        yield;
        for (let i = 0; i < N(40) + 1; i++) {
          const a = r2() * Math.PI * 2,
            d = radiusAt(is, a) * (1.0 + r2() * 0.08);
          addCoastRock(is, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.8 + r2() * 0.7);
        }
        if (kind === "ruines") {
          for (let i = 0; i < N(14); i++) {
            const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.7);
            bush(c, x, y, 0.8 + r2() * 0.5);
          }
          const wx = cx + (r2() - 0.5) * is.r * 0.4,
            wy = cy + (r2() - 0.5) * is.r * 0.4,
            ro = r2() * 3;
          wall(c, wx, wy, 1, ro, 40);
          wall(c, wx + Math.cos(ro + 1.57) * 22, wy + Math.sin(ro + 1.57) * 22, 1, ro + 1.57, 30);
          for (let i = 0; i < N(18) + 2; i++) {
            const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.62);
            column(c, x, y, 0.9 + r2() * 0.3, r2() < 0.35, r2() * 6);
          }
          for (let i = 0; i < N(12); i++) {
            const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.7);
            vine(c, x, y, 1, r2);
          }
          for (let i = 0; i < N(30); i++) {
            const [x, y, a] = randomIslandPoint(is, cx, cy, r2, 0.4, 0.75);
            coco(c, x, y, 0.9 + r2() * 0.3, r2() * 6, a);
          }
        } else if (kind === "epave") {
          for (let i = 0; i < N(24); i++) {
            const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.55);
            flowerBush(c, x, y, 0.7 + r2() * 0.4, r2);
          }
          const randomAngle = r2() * Math.PI * 2,
            tilt = (r2() - 0.5) * 0.6,
            P = (is.previewSource||is) === STARTER_WRECK ? wreckAccessPoint() : null;
          const a = P?.a ?? randomAngle,
            d = radiusAt(is, a) * 0.86;
          if (!P)
            wreck(
              c,
              cx + Math.cos(a) * d,
              cy + Math.sin(a) * d,
              Math.min(1.1, is.r / 110),
              a + Math.PI / 2 + tilt,
            );
          for (let i = 0; i < 6; i++) {
            const aa = a + (r2() - 0.5) * 1.2,
              dd = radiusAt(is, aa) * (0.62 + r2() * 0.3),
              x = cx + Math.cos(aa) * dd,
              y = cy + Math.sin(aa) * dd;
            r2() < 0.5 ? crate(c, x, y, 0.9, r2() * 3) : barrel(c, x, y, 0.9);
          }
          for (let i = 0; i < N(40) + 1; i++) {
            const [x, y, a2] = randomIslandPoint(is, cx, cy, r2, 0.3, 0.6);
            coco(c, x, y, 0.9 + r2() * 0.3, r2() * 6, a2);
          }
        } else {
          // cocotiers
          for (let i = 0; i < (is.home ? 0 : N(16)); i++) {
            const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.65);
            if (is.home && !homeFree(x - cx, y - cy, 10)) continue;
            flowerBush(c, x, y, 0.7 + r2() * 0.5, r2);
          }
          const TP = [];
          for (
            let i = 0, n = is.home ? N(7) + 2 : N(12) + 2, tries = 0;
            i < n && tries < (is.home ? 1400 : 400);
            tries++
          ) {
            // île principale : palmiers seulement sur l'ancienne plage, nombre dans REGLAGES.decor.ilePrincipale.palmiersPlage
            if (is.home) n = Math.min(n, REGLAGES.decor.ilePrincipale.palmiersPlage);
            // île principale : les palmiers restent sur l'ancienne plage ; la bande gagnée (HOME_TERRE) reste libre
            const [x, y, a] = randomIslandPoint(
                is,
                cx,
                cy,
                r2,
                is.home ? 0.82 / HOME_TERRE : 0.35,
                is.home ? 0.97 / HOME_TERRE : 0.92,
              ),
              s1 = 0.85 + r2() * 0.45,
              ro = r2() * 6,
              le = a + (r2() - 0.5) * 0.6;
            if (
              is.home &&
              (!homeFree(x - cx, y - cy, 24) ||
                couronneGene(HOME.x + x - cx, HOME.y + y - cy) ||
                TP.some((q) => Math.hypot(q[0] - x, q[1] - y) < 26))
            )
              continue;
            // (2.6.279 : ailleurs aussi, les palmiers gardent un écart : ils ne s'empilent plus et le héros reste visible)
            if (!is.home && TP.some((q) => Math.hypot(q[0] - x, q[1] - y) < 26)) continue;
            TP.push([x, y]);
            i++;
            coco(c, x, y, s1, ro, le);
          }
        }
      }
      if (is.light) {
        const a = ((is.x * 0.013) % 1) * Math.PI * 2,
          d = radiusAt(is, a) * 0.72,
          lx = cx + Math.cos(a) * d,
          ly = cy + Math.sin(a) * d;
        lighthouse(c, lx, ly);
        if (BUILD_IS) BUILD_IS.lightPos = [lx - cx, ly - cy];
      }
      yield;
      enrichIslandRelief(c,is,cx,cy,kind);
      paintIslandLandmark(c,is,cx,cy,kind);
      beachDetails(c, is, cx, cy, r2, kind === "epave" ? 0.62 : kind === "roche" ? 0.82 : 0.78);
      yield;
      // Petits détails de terrain persistants, sans nouveau blocage de chemin.
      // Dessinés une seule fois dans le sprite : coût nul pendant la navigation.
      {
        const shades =
          kind === "roche"
            ? ["rgba(55,50,44,.17)", "rgba(245,232,210,.16)"]
            : kind === "ruines"
              ? ["rgba(42,91,45,.18)", "rgba(246,224,172,.15)"]
              : ["rgba(55,133,58,.17)", "rgba(250,237,181,.17)"];
        for (let i = 0; i < Math.min(76, Math.round(is.r * 0.42)); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.12, 0.83),
            a = r2() * 6.283,
            k = 0.9 + r2() * 1.9;
          c.save();
          c.translate(x, y);
          c.rotate(a);
          c.strokeStyle = shades[i % 2];
          c.lineWidth = 0.8 + r2() * 0.7;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(-2.8 * k, 0);
          c.quadraticCurveTo(0, -1.4 * k, 3.7 * k, 0);
          c.stroke();
          if (i % 5 === 0) {
            c.fillStyle = shades[0];
            c.beginPath();
            c.ellipse(0, 0, 3 * k, 1.6 * k, 0, 0, Math.PI * 2);
            c.fill();
          }
          c.restore();
        }
      }
      if (is.home) {
        // Ponton
        const x0 = cx + is.r * 0.75,
          x1 = cx + is.r + 70;
        const broken=merPortPreviewStage===null?originDockBroken():merPortPreviewStage<2;
        const stage=merPortPreviewStage===null?(partie.origin?.dockStage||0):merPortPreviewStage;
        paintHomePortWater(c,is,cx,cy,x0,x1,broken,stage);
        if(broken){
          for(let x=x0+6;x<x1;x+=22){
            for(const side of [-1,1]){
              c.save();c.translate(x,cy+side*11);c.rotate(stage?0:.26*Math.sin(x+side));
              const h=stage?15:5+4*Math.abs(Math.sin(x));
              c.fillStyle="#67442e";c.beginPath();c.moveTo(-3,4);c.lineTo(-3,-h);c.lineTo(-1,-h-3);c.lineTo(1,-h+1);c.lineTo(3,-h-1);c.lineTo(3,4);c.closePath();c.fill();
              c.strokeStyle="#b68b5c";c.lineWidth=1;c.beginPath();c.moveTo(-1,2);c.lineTo(-1,-h+2);c.stroke();c.restore();
            }
          }
          for(let x=x0;x<x1;x+=7){
            if(x>x0+22 && (!stage || Math.sin(x*2)>.15))continue;
            c.save();c.translate(x,cy);c.rotate(stage?0:.18*Math.sin(x));
            c.fillStyle="#b48655";c.beginPath();c.moveTo(0,-10);c.lineTo(6,-9);c.lineTo(5,7);c.lineTo(2,5);c.lineTo(0,8);c.closePath();c.fill();
            c.strokeStyle="#735137";c.lineWidth=.6;c.stroke();c.restore();
          }
          if(!stage){
            for(let j=0;j<7;j++){
              const x=x0+18+(x1-x0-18)*(j+1)/8,y=cy+(j%2?1:-1)*(17+5*Math.sin(j*3));
              c.save();c.translate(x,y);c.rotate(.7*Math.sin(j*4));
              c.fillStyle="rgba(40,70,65,.2)";c.fillRect(-7,1,16,5);
              c.fillStyle="#946c45";c.beginPath();c.moveTo(-8,-3);c.lineTo(6,-3);c.lineTo(9,-1);c.lineTo(5,0);c.lineTo(8,3);c.lineTo(-7,3);c.closePath();c.fill();
              c.strokeStyle="#c6a171";c.lineWidth=.8;c.beginPath();c.moveTo(-6,-1);c.lineTo(5,-1);c.stroke();c.restore();
            }
            c.strokeStyle="#a58a60";c.lineWidth=1.3;c.beginPath();c.moveTo(x0+9,cy-10);c.quadraticCurveTo(x0+25,cy-25,x0+34,cy-15);c.stroke();
          }
        }else{
        c.save();
        const shore= cx+radiusAt(is,0);
        const ramp=c.createLinearGradient(x0-17,cy,x0+7,cy);
        ramp.addColorStop(0,"rgba(170,132,78,0)");ramp.addColorStop(1,"rgba(139,91,48,.65)");
        c.fillStyle=ramp;c.beginPath();c.moveTo(x0-17,cy-7);c.lineTo(x0,cy-11);c.lineTo(x0,cy+9);c.lineTo(x0-17,cy+7);c.fill();
        c.restore();
        c.fillStyle = "rgba(0,40,60,.25)";
        c.save();const shadow=c.createLinearGradient(0,cy+6,0,cy+29);shadow.addColorStop(0,"rgba(48,39,26,.28)");shadow.addColorStop(1,"rgba(48,39,26,0)");c.fillStyle=shadow;c.fillRect(x0,cy+6,x1-x0,23);c.restore();
        c.fillStyle = "#6b4423";
        for (let x = x0 + 6; x < x1; x += 22) {
          c.beginPath();
          c.arc(x, cy - 12, 3.2, 0, 7);
          c.arc(x, cy + 12, 3.2, 0, 7);
          c.fill();
        }
        // Contour brun extérieur, comme les arbres
        c.strokeStyle = "#3a2a1e";
        c.lineWidth = 2.4;
        c.lineJoin = "round";
        c.strokeRect(x0, cy + 6, x1 - x0, 12);
        for (let x = x0 + 9; x < x1; x += 22) c.strokeRect(x - 3, cy + 9, 6, x < shore ? 10 : 15);
        c.fillStyle = "#543728";
        c.fillRect(x0, cy + 6, x1 - x0, 12);
        c.fillStyle = "#9d6a42";
        c.fillRect(x0, cy + 8, x1 - x0, 3);
        for (let x = x0 + 9; x < x1; x += 22) {
          c.fillStyle = "#67402b";
          c.fillRect(x - 3, cy + 9, 6, x < shore ? 10 : 15);
          c.fillStyle = "#b18456";
          c.fillRect(x - 2, cy + 10, 2, x < shore ? 7 : 12);
          c.fillStyle = "#63432f";
          c.fillRect(x - 4, cy + 14, 8, 2);
        }
        c.strokeStyle = "#3a2a1e";
        c.lineWidth = 2.4;
        c.strokeRect(x0, cy - 11, x1 - x0, 18);
        c.save();c.fillStyle="#795035";c.fillRect(x0,cy+7,x1-x0,6);c.fillStyle="#a67449";c.fillRect(x0,cy+7,x1-x0,1.5);c.restore();
        c.fillStyle = "#d4a16b";
        c.fillRect(x0, cy - 11, x1 - x0, 18);
        for(let x=x0;x<x1;x+=7){const w=Math.min(7,x1-x);const g=c.createLinearGradient(x,cy-11,x,cy+7);g.addColorStop(0,"#e3b77e");g.addColorStop(1,Math.sin(x*2)>0?"#ba8754":"#c89a64");c.fillStyle=g;c.fillRect(x,cy-11,w,18);c.strokeStyle="rgba(100,62,32,.20)";c.lineWidth=.5;c.beginPath();c.moveTo(x+2,cy-8);c.quadraticCurveTo(x+4,cy-1,x+2,cy+4);c.stroke();}
        c.strokeStyle = "#8a5a33";
        c.lineWidth = 1.2;
        for (let x = x0; x < x1; x += 7) {
          c.beginPath();
          c.moveTo(x, cy - 11);
          c.lineTo(x, cy + 7);
          c.stroke();
        }
        }
        paintHomePortDetails(c,is,cx,cy,x0,x1,broken,stage);
        // Ancienne cabane retirée (elle restait visible en transparence sous le sol du village).
      }
      is.sprite = oc;
      is.size = size;
    }
    // Les îles sont dessinées à la demande, seulement près du bateau (voir manageIslands)
    islands.forEach((is) => {
      is.size = Math.ceil((is.r * 1.25 + is.r * 0.9) * 2);
      is.sprite = null;
    });
    function manageIslands() {
      let built = 0;
      for (const is of islands) {
        const d = Math.hypot(is.x - cam.x, is.y - cam.y);
        // 2.6.244 : distances réduites (îles plus grandes = images plus lourdes ; l'écran ne voit qu'environ 600 autour)
        const B = 1150 + is.size / 2,
          U = B + 500; // préparation à l'approche (B), oubli plus loin (U) : jamais de va-et-vient
        if (is.sprite && d > U) is.sprite = null;
        else if (is.gen && d > U) is.gen = null;
        else if (!is.sprite && d < 850 + is.size / 2 && built < 1) {
          buildIsland(is);
          built++;
        } // trop près : on termine d'un coup
        else if (!is.sprite && d < B && built < 1) {
          if (!is.gen) startIslandBuild(is);
          stepIslandBuild(is);
          built++;
        }
      }
    } // à l'approche : une étape par image

    // --- Eau profonde : loin des côtes ---
    const DEEP = 450; // distance à la côte (~1 écran)
    function coastDistExact(x, y) {
      let m = 1e9;
      for (const is of islands) {
        const dx = x - is.x,
          dy = y - is.y;
        m = Math.min(m, Math.hypot(dx, dy) - radiusAt(is, Math.atan2(dy, dx)));
      }
      return m;
    }
    // Monde plus grand (≈ 115 îles) → on ne teste que les îles proches (grille de 1 000), au-delà de 2 500 la distance est plafonnée

    function isDeep(x, y, extra = 0) {
      return coastDist(x, y) > DEEP + extra;
    }
    const DEPTH_CELL_SIZE = 40,
      DEPTH_CELLS = WORLD / DEPTH_CELL_SIZE,
      deepMask = document.createElement("canvas");
    deepMask.width = DEPTH_CELLS;
    deepMask.height = DEPTH_CELLS;
    {
      const mc = deepMask.getContext("2d"),
        img = mc.createImageData(DEPTH_CELLS, DEPTH_CELLS);
      for (let j = 0; j < DEPTH_CELLS; j++)
        for (let i = 0; i < DEPTH_CELLS; i++) {
          const d = coastDist(
            i * DEPTH_CELL_SIZE + DEPTH_CELL_SIZE / 2,
            j * DEPTH_CELL_SIZE + DEPTH_CELL_SIZE / 2,
          );
          let k = Math.max(0, Math.min(1, (d - (DEEP - 150)) / 250));
          k = k * k * (3 - 2 * k);
          const o = (j * DEPTH_CELLS + i) * 4;
          img.data[o] = 0;
          img.data[o + 1] = 14;
          img.data[o + 2] = 30;
          img.data[o + 3] = Math.round(k * 150);
        }
      mc.putImageData(img, 0, 0);
    }

    // --- Rochers à pieuvre gardienne : 1 par biome hors tropical, plus fort au loin ---
    const ROCKS = [];
    for (let bi = 1; bi <= 3; bi++) {
      let tries = 0;
      while (tries++ < 6000) {
        const x = 300 + seededRandom() * (WORLD - 600),
          y = 300 + seededRandom() * (WORLD - 600),
          d = Math.hypot(x - HOME.x, y - HOME.y);
        if (
          biomeAt(x, y) !== bi ||
          d < BIOME_R[bi - 1] + 350 ||
          (bi < 3 && d > BIOME_R[bi] - 350) ||
          coastDist(x, y) < 300
        )
          continue;
        const pts = [];
        for (let k = 0; k < 10; k++) pts.push(0.8 + seededRandom() * 0.35);
        ROCKS.push({
          x,
          y,
          pts,
          algae: Array.from({ length: 7 }, () => [seededRandom() * Math.PI * 2, 0.6 + seededRandom() * 0.5]),
          tier: bi,
        });
        break;
      }
    }
    ROCKS.forEach((r) => {
      r.px = r.x;
      r.py = r.y;
      r.mode = "rock";
      r.face = 0;
      r.mu = distMult(r.x, r.y);
      r.max = Math.round([0, 8, 12, 18][r.tier] * r.mu);
      r.hp = r.max;
      r.alive = true;
      r.cd = 1.5;
      r.atk = null;
      r.flash = 0;
      r.R = 34 * (1 + (r.tier - 1) * 0.15);
    });

    // --- Fosse du kraken : zone fixe en eau profonde des mers glacées ---
    const KRAKEN = { x: 0, y: 0, R: 600, state: "idle", t: 0, cd: 12, bx: 0, by: 0, eat: false };
    {
      let best = null,
        bd = -1;
      for (let i = 0; i < 4000; i++) {
        const x = 300 + seededRandom() * (WORLD - 600),
          y = 300 + seededRandom() * (WORLD - 600);
        if (biomeAt(x, y) !== 2) continue;
        const c = coastDistExact(x, y);
        if (c > bd && Math.hypot(x - HOME.x, y - HOME.y) > BIOME_R[1] + 700) {
          bd = c;
          best = [x, y];
        }
      }
      if (best) {
        KRAKEN.x = best[0];
        KRAKEN.y = best[1];
      }
    }
    // --- Dangers des biomes : racines (mangrove), plaques de glace (glacial), cheminées (volcanique) ---
    const ROOTS = [],
      FLOES = [],
      VENTS = [];
    function placeIn(bi, arr, n, minCoast, mk) {
      let tries = 0;
      while (arr.length < n && tries++ < 20000) {
        const x = 200 + seededRandom() * (WORLD - 400),
          y = 200 + seededRandom() * (WORLD - 400);
        if (
          biomeAt(x, y) !== bi ||
          coastDist(x, y) < minCoast ||
          arr.some((o) => Math.hypot(o.x - x, o.y - y) < 110)
        )
          continue;
        if (ROCKS.some((r) => Math.hypot(r.x - x, r.y - y) < 200)) continue;
        arr.push(mk(x, y));
      }
    }
    placeIn(1, ROOTS, 70, 50, (x, y) => ({
      x,
      y,
      r: 16 + seededRandom() * 14,
      n: 5 + Math.floor(seededRandom() * 4),
      a: seededRandom() * 7,
    }));
    placeIn(2, FLOES, 90, 50, (x, y) => {
      const pts = [];
      for (let k = 0; k < 8; k++) pts.push(0.75 + seededRandom() * 0.35);
      return {
        x,
        y,
        r: 22 + seededRandom() * 30,
        pts,
        rot: seededRandom() * 7,
        vx: (seededRandom() - 0.5) * 8,
        vy: (seededRandom() - 0.5) * 8,
        vr: (seededRandom() - 0.5) * 0.1,
      };
    });
    placeIn(3, VENTS, 60, 50, (x, y) => ({ x, y, r: 26 + seededRandom() * 16, ph: seededRandom() * 7 }));
    // Récif corallien : écueils sous la surface (abîment la coque si on fonce dessus)
    const REEFS = [];
    placeIn(4, REEFS, 140, 45, (x, y) => {
      const pts = [];
      for (let k = 0; k < 9; k++) pts.push(0.7 + seededRandom() * 0.4);
      return {
        x,
        y,
        r: 16 + seededRandom() * 18,
        pts,
        rot: seededRandom() * 7,
        c: seededRandom() < 0.5 ? 0 : 1,
        ph: seededRandom() * 7,
      };
    });

    // Repères fixes, calculés sur les côtes existantes.
    function coastalSite(is, offset, distance) {
      const a = Math.atan2(is.y - HOME.y, is.x - HOME.x) + offset;
      const r = radiusAt(is, a) + distance;
      return { x: is.x + Math.cos(a) * r, y: is.y + Math.sin(a) * r, a, is };
    }
    function pickCoastalSite(group, distance, test) {
      for (const is of group) {
        for (const offset of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8, Math.PI]) {
          const P = coastalSite(is, offset, distance);
          if (freeWater(P.x, P.y) && test(P)) return P;
        }
      }
      return null;
    }
    const reefCove = pickCoastalSite(
      islands
        .filter((I) => I !== STARTER_WRECK && !I.home && I.b === 0)
        .sort(
          (a, b) =>
            Math.hypot(a.x - (STARTER_WRECK?.x ?? HOME.x), a.y - (STARTER_WRECK?.y ?? HOME.y)) -
            Math.hypot(b.x - (STARTER_WRECK?.x ?? HOME.x), b.y - (STARTER_WRECK?.y ?? HOME.y)),
        ),
      105,
      (P) => [36, -36].every((d) => freeWater(P.x - Math.sin(P.a) * d, P.y + Math.cos(P.a) * d)),
    );
    const mangrovePass = pickCoastalSite(
      islands.filter((I) => I.b === 1),
      79,
      (P) =>
        [0, 1, 2, 3].every((i) => coastDist(P.x + Math.cos(P.a) * i * 28, P.y + Math.sin(P.a) * i * 28) > 30),
    );
    const mistWreck = pickCoastalSite(
      islands.filter((I) => I.b === 6),
      140,
      (P) => biomeAt(P.x, P.y) === 6,
    );
    const teeth = reefCove
      ? [36, -36].map((d) => ({
          x: reefCove.x - Math.sin(reefCove.a) * d,
          y: reefCove.y + Math.cos(reefCove.a) * d,
        }))
      : [];

    const barqueCost = { "r:bois": 12, "r:fer": 2 };
    function tideRising() {
      return partie.dayT % TIDE_T > TIDE_T * 0.5;
    }
    function ventPhase(o) {
      return (((gameTime + o.ph) % 9) + 9) % 9;
    }
    function mangroveShoalExposed() {
      return tideLevel() < 0.35;
    }
    function nearBiomeSite(P, x, y, r) {
      return !!P && Math.hypot(x - P.x, y - P.y) < r;
    }
    function restoreBiomeVoyages(data) {
      partie.barquePlan = data?.barquePlan === true;
      partie.mistSeen = data?.mistSeen === true;
      partie.mistMarked = partie.mistSeen && data?.mistMarked === true;
      mistBellAt = -Infinity;
      for (const B of biomeSchools) {
        const v = data?.stocks?.[B.site];
        B.day = Number.isInteger(v?.day) ? v.day : -1;
        B.stock = Number.isInteger(v?.stock) ? Math.max(0, Math.min(B.max, v.stock)) : B.max;
      }
    }
    function tapCovePlan(e) {
      if (!reefCove || partie.barquePlan || foot.is !== reefCove.is) return false;
      const { x, y } = covePlanPosition(),
        z = zoomCur;
      if (Math.hypot(e.clientX - (x + lastOX) * z, e.clientY - (y - 15 + lastOY) * z) > 30) return false;
      foot.goal = { k: "barquePlan", x, y };
      return true;
    }
    function covePlanPosition() {
      const { is, a } = reefCove,
        r = radiusAt(is, a) * 0.77;
      return { x: is.x + Math.cos(a) * r, y: is.y + Math.sin(a) * r };
    }

    // --- Bateau ---

    const BOAT_PHYSICS = Object.freeze({ max: 100, acc: 70, turn: 2.4, glide: 0.35, stick: 80 });
    const HULL_HANDLING = [
      { turn: 1.22, wind: 1, shore: 11, speed: 1, acc: 1, impact: 1 },
      { turn: 1.06, wind: 0.6, shore: 16, speed: 1.25, acc: 1.32, impact: 0.82 },
      { turn: 0.99, wind: 0.49, shore: 18, speed: 1.55, acc: 1.38, impact: 0.76 },
      { turn: 0.77, wind: 0.39, shore: 20, speed: 1.3, acc: 1.13, impact: 0.48 },
      { turn: 0.61, wind: 0.24, shore: 22, speed: 1.34, acc: 1.06, impact: 0.55 },
    ];
    const tune = document.getElementById("tune");
    {
      let n = 0;
      try {
        n = +(lab08LocalStorage.getItem("mer-help-n") || 0) + 1;
        lab08LocalStorage.setItem("mer-help-n", n);
      } catch (e) {
        softErr(e);
      }
      // aide de déplacement : seulement aux 2 premières parties, et elle s'efface seule après 8 s
      // (ou dès que le doigt touche l'écran) pour ne pas rester sous le héros
      const aide = document.getElementById("help");
      if (n > 2) aide.style.display = "none";
      else {
        // le compte à rebours ne part qu'une fois la partie commencée (plus d'écran titre ni de création)
        const attente = setInterval(() => {
          const origine = document.getElementById("originOverlay");
          if (document.body.classList.contains("titling") || (origine && !origine.hidden)) return;
          clearInterval(attente);
          setTimeout(() => (aide.style.opacity = 0), 8000);
        }, 500);
      }
    }
    document.getElementById("gear").addEventListener("click", () => {
      tune.hidden = !tune.hidden;
      if (!tune.hidden) {
        touch = null;
        syncHullReserve();
        syncZoomSettings();
        document.getElementById("zoomSelect").focus();
      }
      armsUIk = "";
      document.getElementById("gear").classList.remove("dot");
    });
    document.getElementById("settingsClose").addEventListener("click", () => {
      tune.hidden = true;
      armsUIk = "";
      document.getElementById(window.TITLE_ON ? "tSet" : "gear").focus();
    });
    tune.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        document.getElementById("settingsClose").click();
      }
    });
    tune.addEventListener("pointerdown", (e) => e.stopPropagation());

    // --- Contrôle : glisser relatif ---
    const help = document.getElementById("help");
    // Toucher bref = action (menu, étal, vendeur…) au relâcher ; glisser = déplacement, même s'il commence sur un objet
    function doTap(e) {
      if (wreckVisit.active) {
        wreckTap(e);
        return;
      }
      if (mine.on) {
        mineTap(e);
        return;
      }
      if (boatMenu) {
        const L = bubblePos(-1),
          Rb = bubblePos(1),
          hr = BUBBLE.r * zoomCur + 10;
        if (Math.hypot(e.clientX - L.x, e.clientY - L.y) < hr) {
          boatMenu = false;
          tryFish();
          return;
        }
        if (docked()) {
          const T0 = bubblePos(0);
          if (Math.hypot(e.clientX - T0.x, e.clientY - T0.y) < hr) {
            boatMenu = false;
            audio();
            openShop();
            return;
          }
        }
        boatMenu = false;
        return;
      }
      if (foot.on) {
        foot.goal = null;
        if (plantMode) {
          selectPlantSpot(e.clientX / zoomCur - lastOX, e.clientY / zoomCur - lastOY);
          return;
        }
        if (decoMode) {
          footTap(e);
          return;
        }
        if (foot.is?.home && tapShopEntrance(e)) return;
        if (foot.is && foot.is.home && tapVillager(e)) return; // Un villageois touché passe avant l'étal derrière lui
        if (tapMarket(e) || tapMine(e) || tapCovePlan(e)) return;
        if (!foot.goal) footTap(e);
        return;
      }
      if (tapMerchant(e) || tapMarket(e) || tapMine(e)) return;
      if (tapNode(e)) return;
      if (tapMonster(e)) return;
      const sp0 = Math.hypot(boat.vx, boat.vy);
      if (
        fish.mode === "idle" &&
        sp0 < 10 &&
        !partie.sinking &&
        Math.hypot(e.clientX - boatScr.x, e.clientY - boatScr.y) < Math.max(44, hullDef().L * 1.1 * zoomCur)
      ) {
        if (crew.st === "out" && docked()) {
          crewHold();
          crew.dock = -3;
          return;
        }
        boatMenu = true;
      }
    }
    // Joystick flottant sur mer ET à pied.
    // Le même pointeur reste attaché au canvas; un simple tap conserve ses interactions.
    const mobileStick = document.getElementById("mobileStick");
    const mobileKnob = mobileStick?.querySelector(".knob");
    let stickPointer = null,
      stickOrigin = null,
      stickDragged = false;
    const zoneHintEl = document.getElementById("zoneHint");
    const zoneHintTxt = document.getElementById("zoneHintTxt");

    function islandHudName(is) {
      if (!is) return "Au large";
      if (is.home) return "Port";
      if (is === whaleIsland) return "Crique de la baleine";
      if (is.crater) return "Île volcanique";
      if (is.kind === "maudite") return "Île maudite";
      // nom d'après la mer (biome) de l'île ; avant, « is.flies » (toujours un tableau) donnait « Île de mangrove » partout
      return (
        [
          "Île tropicale",
          "Île de mangrove",
          "Île glacée",
          "Île de cendre",
          "Île corallienne",
          "Île des tempêtes",
          "Île des brumes",
          "Île des abysses",
        ][is.b] || "Île"
      );
    }
    function updateZoneHint(dt) {
      if (!zoneHintTxt) return;
      zoneHintClock -= dt;
      if (zoneHintClock > 0) return;
      zoneHintClock = 0.16;
      zoneHintEl.classList.remove("harvest");
      shoreHint = null;
      if (foot.on) {
        if (foot.is?.home && partie.dayT < homeHarvestUntil) {
          zoneHintEl.classList.add("harvest");
          zoneHintEl.style.opacity = "1";
          zoneHintTxt.textContent = "Récolte · " + homeHarvestLine();
        }
        const candidates = foot.is?.home
          ? [
              { p: CAMP, n: "Feu de camp", r: 46, lift: 31 },
              { p: STORE_POS, n: STORE.built ? "Coffre" : "Construire le coffre", r: 35, lift: 22 },
              { p: ovenPosition(), n: "Four en pierre", r: 36, lift: 30, on: oven.built },
              { p: MARKET, n: "Commercer", r: 66, lift: 30 },
              { p: MINE, n: "Explorer la mine", r: 55, lift: 51 },
              { p: HUT_POS, n: canSleep() ? "Dormir" : "Abri", r: 36, lift: 39, on: !!PLACE.tente },
              ...bldActifs().map((k) => ({
                p: bldPos(k),
                n: buildings[k].stock ? "Récolter" : "Ouvrir " + BLD_DEF[k].name.toLowerCase(),
                r: 34,
                lift: 34,
                on: buildings[k].built,
              })),
              { p: village.yard, n: "Chantier naval", r: 48, lift: 30, on: partie.vStage >= 5 },
            ]
          : [];
        let nearest = Infinity;
        for (const q of candidates) {
          const d = Math.hypot(foot.x - q.p.x, foot.y - q.p.y);
          if (q.on !== false && d < q.r && d < nearest) {
            shoreHint = q;
            nearest = d;
          }
        }
        return;
      }
      if (docked()) {
        zoneHintEl.style.opacity = "1";
        zoneHintTxt.textContent = "À quai";
        return;
      }
      let best = null;
      for (const is of islands) {
        const d = Math.hypot(boat.x - is.x, boat.y - is.y) - is.r;
        if (!best || d < best.d) best = { is, d };
      }
      if (best && best.d < 900) {
        const name = islandHudName(best.is),
          dist = Math.max(0, Math.round(best.d));
        const near = dist < 120;
        zoneHintEl.style.opacity = "1";
        zoneHintTxt.innerHTML = near
          ? `<b>${name}</b> · <em>Accoste pour explorer</em>`
          : `<b>${name}</b> · ${dist} m`;
        return;
      }
      const wxLabel =
        { clear: "Mer calme", rain: "Pluie", fog: "Brouillard", storm: "Tempête", orage: "Orage" }[
          weatherState.cur
        ] || "Au large";
      const gust = wxWindStrength() > 0.1 ? " · vent " + wxWindName() : "";
      zoneHintEl.style.opacity = ".92";
      zoneHintTxt.innerHTML = `<b>${wxLabel}</b>${gust} · ${BIOME_NAME[biomeAt(boat.x, boat.y)] || "Cap au large"}`;
    }
    function floatingEnabled() {
      return matchMedia("(pointer:coarse) and (orientation:portrait)").matches;
    }
    function beginFloating(e) {
      stickPointer = e.pointerId;
      stickDragged = false;
      const radius = mobileStick.offsetWidth / 2 || 71;
      const cx = Math.max(radius + 5, Math.min(innerWidth / 2 - radius * 0.25, e.clientX));
      const cy = Math.max(radius + 5, Math.min(innerHeight - radius - 5, e.clientY));
      stickOrigin = { x: cx, y: cy };
      mobileStick.style.left = cx + "px";
      mobileStick.style.top = cy + "px";
      mobileStick.classList.add("active");
      if (mobileKnob) mobileKnob.style.transform = "translate(0,0)";
      touch = {
        ox: e.clientX,
        oy: e.clientY,
        x: e.clientX,
        y: e.clientY,
        t0: performance.now(),
        moved: false,
        mobileStick: true,
      };
    }
    function moveFloating(e) {
      if (stickPointer !== e.pointerId || !stickOrigin) return;
      const dx = e.clientX - stickOrigin.x,
        dy = e.clientY - stickOrigin.y,
        dist = Math.hypot(dx, dy);
      const radius = Math.min(46, mobileStick.offsetWidth * 0.33),
        scale = dist ? Math.min(1, radius / dist) : 0;
      if (mobileKnob) mobileKnob.style.transform = `translate(${dx * scale}px,${dy * scale}px)`;
      if (dist > 10) stickDragged = true;
      const strength = Math.max(0, Math.min(1, (Math.min(dist, radius) / radius - 0.1) / 0.9));
      const power = strength * strength * (3 - 2 * strength);
      if (touch?.mobileStick) {
        touch.x = touch.ox + (dist ? dx / dist : 0) * power * 110;
        touch.y = touch.oy + (dist ? dy / dist : 0) * power * 110;
        touch.moved = stickDragged;
      }
    }
    function endFloating() {
      stickPointer = null;
      stickOrigin = null;
      stickDragged = false;
      mobileStick?.classList.remove("active");
      if (mobileKnob) mobileKnob.style.transform = "translate(0,0)";
    }
    canvas.addEventListener("pointerdown", (e) => {
      if (placing) {
        plDown(e);
        return;
      }
      if (stickPointer !== null) return;
      help.style.opacity = 0;
      if (!wreckVisit.active && star && star.t > 0.4) {
        star.t = Math.max(star.t, star.dur - 0.4);
        return;
      }
      if (paused) return;
      if (fish.mode === "bite") {
        hookFish(true);
        canvas.setPointerCapture(e.pointerId);
        return;
      }
      if (fish.mode === "fly" || fish.mode === "jump") return;
      if (fish.mode === "wait") {
        cancelFish(true);
        return;
      }
      if (fish.mode === "reel" && !paused) {
        fish.hold = true;
        canvas.setPointerCapture(e.pointerId);
        return;
      }
      if (fish.mode === "aim") {
        fish.aiming = true;
        aimTarget(e.clientX, e.clientY);
        canvas.setPointerCapture(e.pointerId);
        return;
      }
      if (fish.mode !== "idle") cancelFish(true);
      if (floatingEnabled() && !paused && e.clientX < innerWidth * 0.5) {
        beginFloating(e);
        canvas.setPointerCapture(e.pointerId);
        return;
      }
      touch = {
        ox: e.clientX,
        oy: e.clientY,
        x: e.clientX,
        y: e.clientY,
        t0: performance.now(),
        moved: false,
        onBoat:
          !foot.on &&
          Math.hypot(e.clientX - boatScr.x, e.clientY - boatScr.y) <
            Math.max(34, hullDef().L * 0.75 * zoomCur),
      };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (placing) {
        plMove(e);
        return;
      }
      if (stickPointer !== null) {
        if (e.pointerId === stickPointer) moveFloating(e);
        return;
      }
      if (fish.mode === "aim" && fish.aiming) {
        aimTarget(e.clientX, e.clientY);
        return;
      }
      if (touch) {
        touch.x = e.clientX;
        touch.y = e.clientY;
        if (!touch.moved && Math.hypot(touch.x - touch.ox, touch.y - touch.oy) > 10) {
          touch.moved = true;
          boatMenu = false;
          if (
            touch.onBoat &&
            canFish &&
            fish.mode === "idle" &&
            crew.st === "boat" &&
            !docked() &&
            Math.hypot(boat.x - DOCK.x, boat.y - DOCK.y) > 260 &&
            seenCard("peche") &&
            !holdFull() &&
            fishBaitReady()
          ) {
            audio();
            startAim();
            fish.aiming = true;
            aimTarget(e.clientX, e.clientY);
            touch = null;
          }
        }
      }
    });
    const end = () => {
      touch = null;
      fish.hold = false;
      if (fish.mode === "aim" && fish.aiming) {
        fish.aiming = false;
        startCast();
      }
    };
    canvas.addEventListener("pointerup", (e) => {
      if (placing) {
        plUp(e);
        return;
      }
      if (stickPointer !== null) {
        if (e.pointerId !== stickPointer) return;
        const tc = touch;
        const dragged = stickDragged;
        endFloating();
        end();
        if (tc && !dragged && !paused) doTap({ clientX: tc.ox, clientY: tc.oy });
        return;
      }
      const tc = touch;
      end();
      if (tc && !tc.moved && !tc.harp && !paused) doTap({ clientX: tc.ox, clientY: tc.oy });
    });
    canvas.addEventListener("pointercancel", (e) => {
      if (placing) {
        plUp(e);
        return;
      }
      if (e.pointerId === stickPointer) endFloating();
      end();
    });
    addEventListener("blur", () => {
      endFloating();
      if (touch?.mobileStick) touch = null;
    });

    // Commandes clavier (ordinateur et clavier physique sur tablette) : WASD / flèches.
    // Elles réutilisent le même système de déplacement que le glisser tactile.
    const heldKeys = new Set();
    const MOVE_KEYS = new Set([
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "w",
      "a",
      "s",
      "d",
      "W",
      "A",
      "S",
      "D",
    ]);
    function isTypingTarget(el) {
      return !!(
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.isContentEditable)
      );
    }
    addEventListener("keydown", (e) => {
      if (paused || document.hidden || isTypingTarget(e.target)) return;
      if (MOVE_KEYS.has(e.key)) {
        e.preventDefault();
        heldKeys.add(e.key);
      }
    });
    addEventListener("keyup", (e) => {
      heldKeys.delete(e.key);
    });
    addEventListener("blur", () => heldKeys.clear());

    const wake = [];

    function landingCameraX() {
      const reach = W / zoomCur,
        land = foot.land;
      const weight = Math.max(0, 1 - Math.hypot(foot.x - land.x, foot.y - land.y) / (reach * 0.46));
      const bias = Math.min(98, reach * 0.23) * weight;
      const inward = foot.x - Math.sign(land.x - HOME.x) * bias;
      const pierMargin = 24 / zoomCur;
      const farEdge = DOCK.x - reach / 2 + pierMargin;
      return Math.max(inward, Math.min(foot.x, farEdge));
    }
    function step(dt) {
      gameTime += dt;
      updateIsleCreatures(dt);
      syncIsleHp();
      if (foot.on) updateShoreMusket(dt);
      if (ANCHOR.on) {
        if (touch && touch.moved && !foot.on) {
          ANCHOR.on = false;
          armsUIk = "";
        } else {
          boat.vx *= Math.pow(0.02, dt);
          boat.vy *= Math.pow(0.02, dt);
        }
      } // Ancre jetée
      const sx = W / 2,
        sy = H * 0.58;
      let throttle = 0,
        prevA = boat.a;
      if (foot.on && Math.hypot(boat.x - foot.is.x, boat.y - foot.is.y) > foot.is.r * 3) embark(); // sécurité : bateau téléporté loin
      if (foot.on) {
        footStep(dt);
        updateForgeCrab(dt);
        boat.vx *= 0.9;
        boat.vy *= 0.9;
      } else if (touch && !partie.sinking) {
        const dx = touch.x - touch.ox,
          dy = touch.y - touch.oy;
        const d = Math.hypot(dx, dy);
        if (d > 10) {
          const want = Math.atan2(dy, dx);
          let diff = ((want - boat.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          const speed = Math.hypot(boat.vx, boat.vy);
          const turnRate =
            BOAT_PHYSICS.turn *
            HULL_HANDLING[boatParts.coque - 1].turn *
            (VOIES.voile[partie.voies?.voile]?.virage || 1) *
            (RAFT_MEMORIES.rudder.mounted ? 1.2 : 1) *
            dmgK() *
            (0.45 + 0.55 * Math.min(1, speed / (BOAT_PHYSICS.max * 0.5)));
          boat.a += Math.max(-turnRate * dt, Math.min(turnRate * dt, diff));
          throttle =
            Math.min(1, (d - 10) / BOAT_PHYSICS.stick) * (1 - Math.min(1, Math.abs(diff) / Math.PI) * 0.6);
        }
      }
      if (touch && !partie.sinking && Math.hypot(touch.x - touch.ox, touch.y - touch.oy) > 10 && crewHold()) {
        boat.a = prevA;
        throttle = 0;
      }
      boat.turn += ((boat.a - prevA) / Math.max(dt, 1e-4) - boat.turn) * Math.min(1, dt * 6);
      const fx = Math.cos(boat.a),
        fy = Math.sin(boat.a);
      weatherShelter = wxShelterFactor(boat.x, boat.y);
      boat.vx +=
        fx *
        BOAT_PHYSICS.acc *
        HULL_HANDLING[boatParts.coque - 1].acc *
        sailK() *
        throttle *
        sea202WeatherFactor() *
        dt;
      boat.vy +=
        fy *
        BOAT_PHYSICS.acc *
        HULL_HANDLING[boatParts.coque - 1].acc *
        sailK() *
        throttle *
        sea202WeatherFactor() *
        dt;
      // Rafales et dérive douce : perceptibles à vitesse de croisière, quasiment nulles près du port.
      const windK = wxWindStrength();
      if (!foot.on && !partie.sinking && windK > 0.01) {
        const speed0 = Math.hypot(boat.vx, boat.vy);
        const portSafety = Math.max(
          0,
          Math.min(1, (Math.hypot(boat.x - DOCK.x, boat.y - DOCK.y) - 120) / 240),
        );
        const moving = Math.max(0, Math.min(1, (speed0 - 4) / 35));
        const gust = 0.78 + 0.22 * Math.sin(gameTime * 0.85 + Math.sin(gameTime * 0.21) * 2);
        const push =
          17 *
          windK *
          portSafety *
          moving *
          gust *
          dt *
          weatherShelter *
          HULL_HANDLING[boatParts.coque - 1].wind *
          (boatParts.coque === 3 ? 0.72 : 1) *
          (1 - 0.25 * EQUIP.ancre) *
          (ANCHOR.on ? 0 : 1);
        boat.vx += Math.cos(weatherState.windA) * push;
        boat.vy += Math.sin(weatherState.windA) * push;
      }
      let fwd = boat.vx * fx + boat.vy * fy,
        lat = -boat.vx * fy + boat.vy * fx;
      lat *= Math.pow(1 - (0.98 - BOAT_PHYSICS.glide * 0.9), dt * 8);
      fwd *= Math.pow(throttle > 0 ? 0.92 : 0.177, dt);
      const gust = !foot.on && !partie.sinking && !ANCHOR.on ? secondaryWeapons.dash : 0;
      fwd += BOAT_PHYSICS.max * sailK() * 1.9 * gust * dt;
      fwd = Math.min(fwd, BOAT_PHYSICS.max * sailK() * (1 + 0.55 * gust));
      boat.vx = fx * fwd - fy * lat;
      boat.vy = fy * fwd + fx * lat;
      // Amarrage automatique : doigt levé près du ponton, le bateau glisse à sa place et s'aligne
      if (!touch && !partie.sinking && fish.mode === "idle") {
        const mx = MOORING_X - boat.x,
          my = DOCK.y - boat.y,
          md = Math.hypot(mx, my);
        if (md < DOCK_ZONE) {
          const k = Math.min(1, dt * 4),
            sp = Math.min(2 * md, 72),
            wa = md > 22 ? Math.atan2(my, mx) : 0;
          boat.vx += ((mx / (md || 1)) * sp - boat.vx) * k;
          boat.vy += ((my / (md || 1)) * sp - boat.vy) * k;
          boat.a += angDiff(wa, boat.a) * Math.min(1, dt * (md > 22 ? 4 : 3));
          if (md < 2.5 && Math.hypot(boat.vx, boat.vy) < 5) {
            boat.vx = boat.vy = 0;
            boat.x = MOORING_X;
            boat.y = DOCK.y;
          }
        }
      }
      const drift =
        wreckCurrentAt(boat.x, boat.y) *
        (foot.on || partie.sinking || ANCHOR.on || fish.mode !== "idle" ? 0 : 1);
      boat.x += (boat.vx + (wreckSchool?.ux || 0) * drift) * dt;
      boat.y += (boat.vy + (wreckSchool?.uy || 0) * drift) * dt;
      for (const is of islands) {
        const dx = boat.x - is.x,
          dy = boat.y - is.y,
          d = Math.hypot(dx, dy);
        const R = radiusAt(is, Math.atan2(dy, dx)) + HULL_HANDLING[boatParts.coque - 1].shore;
        if (d < R) {
          const nx = dx / d,
            ny = dy / d;
          boat.x = is.x + nx * R;
          boat.y = is.y + ny * R;
          const vn = boat.vx * nx + boat.vy * ny;
          if (vn < 0) {
            boat.vx -= vn * nx * 1.3;
            boat.vy -= vn * ny * 1.3;
          }
          boat.vx *= 0.7;
          boat.vy *= 0.7;
        }
      }
      const bump = (ox2, oy2, RR, hurtK) => {
        const dx = boat.x - ox2,
          dy = boat.y - oy2,
          d = Math.hypot(dx, dy) || 1;
        if (d >= RR) return;
        const nx = dx / d,
          ny = dy / d;
        boat.x = ox2 + nx * RR;
        boat.y = oy2 + ny * RR;
        const vn = boat.vx * nx + boat.vy * ny;
        if (vn < 0) {
          if (hurtK && -vn > 50 && damageHull(-vn * hurtK * (1 - 0.25 * EQUIP.proue))) {
            shake = Math.max(shake, 0.25);
            hurtT = 0.3;
            if (audioCtx) noise(0.2, 0.12, 1500);
            for (let p = 0; p < 10; p++)
              particles.push({
                x: boat.x - nx * 14,
                y: boat.y - ny * 14,
                vx: (Math.random() - 0.5) * 120,
                vy: (Math.random() - 0.5) * 120,
                life: 0.5,
                c: "225,240,250",
                r: 3,
              });
          }
          boat.vx -= vn * nx * 1.3;
          boat.vy -= vn * ny * 1.3;
        }
        boat.vx *= 0.75;
        boat.vy *= 0.75;
      };
      for (const P of teeth) bump(P.x, P.y, boatParts.coque === 1 ? 12 : 22, 0);
      if (mangrovePass && mangroveShoalExposed())
        bump(mangrovePass.x, mangrovePass.y, boatParts.coque === 1 ? 28 : 57, 0);
      for (const o of ROOTS)
        if (Math.abs(o.x - boat.x) < 80 && Math.abs(o.y - boat.y) < 80) bump(o.x, o.y, o.r + 14, 0);
      for (const l of landmarks.list)
        if (Math.abs(l.x - boat.x) < 260 && Math.abs(l.y - boat.y) < 260)
          for (const [sx, sy, sr] of lmSolid(l)) bump(l.x + sx, l.y + sy, sr + 14, 0);
      for (const o of FLOES)
        if (Math.abs(o.x - boat.x) < 110 && Math.abs(o.y - boat.y) < 110)
          bump(o.x, o.y, o.r * 0.9 + 14, 1 / 12);
      for (const o of REEFS)
        if (Math.abs(o.x - boat.x) < 90 && Math.abs(o.y - boat.y) < 90) {
          const sp0 = Math.hypot(boat.vx, boat.vy),
            hp0 = partie.boatHp;
          bump(o.x, o.y, o.r * 0.85 + 12, 1 / 9);
          if (partie.boatHp < hp0) {
            popText(boat.x, boat.y - 26, "Écueil !", "255,150,140");
            if (window.haptic) haptic("heavy");
          }
        }
      updateStrikes(dt);
      for (const o of VENTS)
        if (
          !partie.sinking &&
          !foot.on &&
          ventPhase(o) >= 6 &&
          Math.hypot(o.x - boat.x, o.y - boat.y) < o.r
        ) {
          damageHull(7 * dt);
          hurtT = Math.max(hurtT, 0.15);
          if (Math.random() < dt * 20)
            particles.push({
              x: boat.x + (Math.random() - 0.5) * 26,
              y: boat.y + (Math.random() - 0.5) * 14,
              vx: 0,
              vy: -35,
              life: 0.7,
              c: "235,235,235",
              r: 4,
              grow: 1,
            });
        }
      // Les plaques de glace dérivent et restent dans leur biome
      for (const o of FLOES) {
        if (Math.abs(o.x - boat.x) > 2200 || Math.abs(o.y - boat.y) > 2200) continue;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.rot += o.vr * dt;
        if (biomeAt(o.x, o.y) !== 2 || coastDist(o.x, o.y) < o.r + 10) {
          o.x -= o.vx * dt * 2;
          o.y -= o.vy * dt * 2;
          o.vx = -o.vx;
          o.vy = -o.vy;
        }
      }
      for (const rk of ROCKS) {
        if (!rk.alive) continue;
        const dx = boat.x - rk.x,
          dy = boat.y - rk.y,
          d = Math.hypot(dx, dy) || 1,
          RR = rk.R + 16;
        if (d < RR) {
          const nx = dx / d,
            ny = dy / d;
          boat.x = rk.x + nx * RR;
          boat.y = rk.y + ny * RR;
          const vn = boat.vx * nx + boat.vy * ny;
          if (vn < 0) {
            boat.vx -= vn * nx * 1.3;
            boat.vy -= vn * ny * 1.3;
          }
          boat.vx *= 0.7;
          boat.vy *= 0.7;
        }
      }
      boat.x = Math.max(40, Math.min(WORLD - 40, boat.x));
      boat.y = Math.max(40, Math.min(WORLD - 40, boat.y));
      let tcx = boat.x,
        tcy = boat.y;
      if (foot.on) {
        tcx = foot.land.port ? landingCameraX() : foot.x;
        tcy = foot.y;
      }
      if (
        typeof fish !== "undefined" &&
        (fish.mode === "reel" || fish.mode === "bite" || fish.mode === "wait")
      ) {
        const fp = fish.mode === "reel" ? fishPos(false) : { x: fish.bx, y: fish.by };
        tcx = (rodTip.x + fp.x) / 2;
        tcy = (rodTip.y + fp.y) / 2;
      }
      // À quai, garder le bateau au centre et dégager la voile au-dessus du pont.
      let camK = 3;
      if (!foot.on && docked() && !touch && crew.st !== "run" && fish.mode === "idle") {
        tcy = boat.y + (H * 0.04) / zoomCur;
        camK = 2.6;
      }
      if (placing && placing.cam) {
        tcx = placing.cam.x;
        tcy = placing.cam.y;
        camK = 9;
      } // Vue libre pendant la pose
      // À pied, la caméra colle au héros comme dans la mine
      const follow =
        foot.on && !placing && !(typeof fish !== "undefined" && fish.mode !== "idle")
          ? 1 - Math.exp(-10 * dt)
          : Math.min(1, dt * camK);
      cam.x += (tcx - cam.x) * follow;
      cam.y += (tcy - cam.y) * follow;
      const sp = Math.hypot(boat.vx, boat.vy);
      {
        const HC = hullDef(),
          kk = Math.min(1, sp / (BOAT_PHYSICS.max * sailK()));
        if (sp > 15) {
          wakeT -= dt;
          if (wakeT <= 0) {
            wakeT = 0.05;
            wake.push({
              x: boat.x + fx * HC.L * 0.55,
              y: boat.y + fy * HC.L * 0.55,
              nx: -fy,
              ny: fx,
              life: 1,
              s: kk,
              arm: 1,
              B: HC.B,
            });
          }
          if (Math.random() < dt * 22)
            wake.push({ x: boat.x + fx * (HC.S + 4), y: boat.y + fy * (HC.S + 4), life: 1, s: kk });
        }
        if (kk > 0.45 && Math.random() < dt * 28 * kk && typeof drops !== "undefined") {
          const sd = Math.random() < 0.5 ? -1 : 1,
            bx = boat.x + fx * (HC.L - 4) - fy * sd * 4,
            by = boat.y + fy * (HC.L - 4) + fx * sd * 4;
          drops.push({
            x: bx,
            y: by,
            vx: -fy * sd * (40 + Math.random() * 50) + fx * sp * 0.3,
            vy: fx * sd * (40 + Math.random() * 50) + fy * sp * 0.3,
            h: 2,
            vh: 50 + Math.random() * 60 * kk,
            life: 1,
          });
        }
      }
      for (let i = wake.length - 1; i >= 0; i--) {
        wake[i].life -= dt * 0.8;
        if (wake[i].life <= 0) wake.splice(i, 1);
      }
      const nb = biomeAt(boat.x, boat.y);
      if (nb !== curBiome) {
        if (curBiome >= 0) {
          SEA_TITLE.t = 0;
          SEA_TITLE.name = BIOME_NAME[nb];
          SEA_TITLE.b = nb;
          if (audioCtx) {
            tone(392, 0.5, "sine", 0.04);
            tone(523, 0.7, "sine", 0.035, 0.25);
          }
        }
        curBiome = nb;
      }
      tickToast(dt);
      return { sx, sy, sp, throttle };
    }

    // --- Mer ---
    function hash(x, y) {
      const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      return h - Math.floor(h);
    }
    function drawHazards(ox, oy) {
      const vis = (o, m) => o.x + ox > -m && o.x + ox < W + m && o.y + oy > -m && o.y + oy < H + m;
      for (const o of VENTS) {
        if (!vis(o, 80)) continue;
        const X = o.x + ox,
          Y = o.y + oy,
          phase = ventPhase(o),
          p = phase >= 6 ? 1 : phase >= 4 ? 0.8 : 0.58;
        const g = ctx.createRadialGradient(X, Y, 2, X, Y, o.r * 1.5);
        g.addColorStop(0, phase >= 6 ? "rgba(255,200,90,.85)" : "rgba(220,190,145,.23)");
        g.addColorStop(0.45, phase >= 6 ? "rgba(255,90,30,.55)" : "rgba(220,190,145,.13)");
        g.addColorStop(1, "rgba(255,60,20,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(X, Y, o.r * 1.5 * p, 0, 7);
        ctx.fill();
        sideVent(ctx, X, Y, o.r * 0.52, phase >= 6 ? 1 : phase >= 4 ? 0.5 : 0.15);
        for (let k = 0; k < 5; k++) {
          const ph = (gameTime * 0.9 + k * 0.2 + o.ph) % 1,
            a = k * 1.3 + o.ph,
            d = o.r * 0.5 * ph;
          ctx.strokeStyle = `rgba(255,230,180,${(1 - ph) * 0.8})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, 2 + ph * 5, 0, 7);
          ctx.stroke();
        }
        if (phase >= 4 && Math.random() < (phase >= 6 ? 0.14 : 0.045))
          effects.push({
            x: o.x + (Math.random() - 0.5) * o.r,
            y: o.y + (Math.random() - 0.5) * o.r,
            vx: (Math.random() - 0.5) * 10,
            vy: -25,
            life: 1.2,
            c: "200,200,200",
            r: 4,
            grow: 1,
          });
      }
      for (const o of REEFS) {
        if (!vis(o, 70)) continue;
        const X = o.x + ox,
          Y = o.y + oy;
        const path = (k) => {
          ctx.beginPath();
          for (let i = 0; i <= 9; i++) {
            const a = o.rot + (i / 9) * Math.PI * 2,
              r = o.r * o.pts[i % 9] * k;
            ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
          }
        };
        ctx.fillStyle = "rgba(20,90,110,.28)";
        path(1.25);
        ctx.fill();
        const r = o.r;
        for (let i = 0; i < 5; i++) {
          const x = X + (i - 2) * r * 0.29,
            h = r * (0.52 + o.pts[i] * 0.44),
            y = Y + (i % 2) * r * 0.14,
            col = o.c ? "#d87788" : "#d68c62";
          ctx.strokeStyle = "#634b54";
          ctx.lineWidth = Math.max(3, r * 0.18);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x - r * 0.12, y - h * 0.45, x + r * 0.04, y - h);
          ctx.moveTo(x, y - h * 0.33);
          ctx.quadraticCurveTo(x + r * 0.16, y - h * 0.51, x + r * 0.19, y - h * 0.7);
          ctx.stroke();
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(2, r * 0.13);
          ctx.stroke();
          iconOval(
            ctx,
            x + r * 0.04,
            y - h,
            Math.max(1, r * 0.064),
            Math.max(0.7, r * 0.048),
            o.c ? "#ffc3c3" : "#ffdb9e",
          );
        }
        ctx.strokeStyle = `rgba(255,255,255,${0.45 + 0.25 * Math.sin(gameTime * 2 + o.ph)})`;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 6]);
        ctx.lineDashOffset = -gameTime * 8;
        path(1.12 + 0.04 * Math.sin(gameTime * 1.5 + o.ph));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      for (const o of ROOTS) {
        if (vis(o, 72)) sideMangrove(ctx, o.x + ox, o.y + oy, o.r / 22, Math.cos(o.a) < 0 ? -1 : 1);
      }
      for (const o of FLOES) {
        if (!vis(o, 90)) continue;
        const X = o.x + ox,
          Y = o.y + oy,
          v = Math.hypot(o.vx, o.vy) || 1;
        ctx.strokeStyle = "rgba(188,226,244,.62)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(X - (o.vx / v) * o.r * 0.45, Y + 5 - (o.vy / v) * o.r * 0.45);
        ctx.lineTo(X - (o.vx / v) * (o.r + 14), Y + 5 - (o.vy / v) * (o.r + 14));
        ctx.stroke();
        sideIce(ctx, X, Y, o.r * (0.93 + 0.05 * Math.sin(o.rot)), Math.max(6, o.r * 0.34));
      }
      drawBiomeSites(ox, oy, vis);
    }
    function drawBiomeSites(ox, oy, vis) {
      for (const P of teeth) {
        if (!vis(P, 85)) continue;
        const X = P.x + ox,
          Y = P.y + oy;
        iconOval(ctx, X, Y, 23, 9, "#a7e5d3");
        iconShape(
          ctx,
          [
            [X - 17, Y],
            [X - 15, Y - 14],
            [X - 1, Y - 54],
            [X + 7, Y - 42],
            [X + 16, Y - 5],
            [X + 9, Y + 3],
          ],
          "#879481",
          "#505f57",
        );
        iconShape(
          ctx,
          [
            [X - 15, Y - 14],
            [X - 1, Y - 54],
            [X + 2, Y - 26],
            [X - 7, Y - 8],
          ],
          "#c9bfa0",
        );
        for (let i = -2; i <= 2; i++) {
          const x = X + i * 8,
            y = Y + 7 + Math.sin(i + gameTime * 2) * 2;
          ctx.strokeStyle = "#e1fff2bb";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x - 3, y);
          ctx.lineTo(x + 3, y - 1);
          ctx.stroke();
          ctx.strokeStyle = i % 2 ? "#cb788b" : "#dc986b";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x, y + 14);
          ctx.lineTo(x, y + 5);
          ctx.lineTo(x + 4, y + 1);
          ctx.stroke();
        }
      }
      if (reefCove && !partie.barquePlan) {
        const P = covePlanPosition();
        if (vis(P, 45)) {
          const X = P.x + ox,
            Y = P.y + oy;
          iconShape(
            ctx,
            [
              [X - 10, Y - 15],
              [X + 8, Y - 18],
              [X + 11, Y - 5],
              [X - 7, Y - 3],
            ],
            "#f6df9c",
            "#79603e",
          );
          ctx.strokeStyle = "#7e6341";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(X - 6, Y - 8);
          ctx.lineTo(X + 6, Y - 10);
          ctx.moveTo(X - 4, Y - 12);
          ctx.lineTo(X + 3, Y - 13);
          ctx.stroke();
          if (foot.on && foot.is === reefCove.is && Math.hypot(foot.x - P.x, foot.y - P.y) < 110)
            speech(X, Y - 31, "Plan de barque", 1);
        }
      }
      if (mangrovePass && vis(mangrovePass, 95)) {
        const P = mangrovePass,
          X = P.x + ox,
          Y = P.y + oy,
          low = mangroveShoalExposed();
        iconOval(ctx, X, Y, 54, 22, low ? "#806747" : "#789b7766", P.a);
        for (const side of [-1, 1]) {
          const x = X - Math.sin(P.a) * side * 49,
            y = Y + Math.cos(P.a) * side * 49;
          ctx.strokeStyle = "#684b32";
          ctx.lineWidth = 5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x, y - 24);
          ctx.quadraticCurveTo(x - 10, y - 10, x - 15, y + 2);
          ctx.moveTo(x, y - 24);
          ctx.quadraticCurveTo(x + 7, y - 9, x + 13, y + 3);
          ctx.stroke();
          iconOval(ctx, x, y - 29, 21, 12, "#416749", side * 0.16, "#2b4d38");
          iconOval(ctx, x - 5, y - 33, 11, 6, "#638558");
        }
      }
      if (mistWreck && vis(mistWreck, 95)) {
        const X = mistWreck.x + ox,
          Y = mistWreck.y + oy,
          fog = weatherState.cur === "fog" && weatherState.k > 0.25;
        ctx.save();
        const distance = Math.hypot(boat.x - mistWreck.x, boat.y - mistWreck.y);
        ctx.globalAlpha = fog ? Math.max(0.46, Math.min(0.94, 1 - distance / 980)) : 0.95;
        wreck(ctx, X, Y, 1.12, mistWreck.a, 0.7);
        ctx.restore();
        const glow = 0.62 + 0.18 * Math.sin(gameTime * 2),
          near = Math.max(0, 1 - Math.hypot(boat.x - mistWreck.x, boat.y - mistWreck.y) / 620);
        for (const [dx, dy, k] of [
          [-17, -13, 0.8],
          [13, -39, 1],
        ]) {
          ctx.save();
          ctx.globalAlpha = glow * (0.42 + near * 0.58);
          ctx.drawImage(softDot("255,205,100"), X + dx - 18 * k, Y + dy - 18 * k, 36 * k, 36 * k);
          iconOval(ctx, X + dx, Y + dy, 2.4 * k, 3.8 * k, "#ffdf92", 0, "#856234");
          ctx.restore();
        }
      }
    }
    // Identité des mers — teinte et lumière propres, décor flottant, vie propre à chaque mer
    const SEA_GRADE = [
      [255, 190, 100, 0.5, 0.04],
      [110, 170, 60, 0.55, 0.06],
      [175, 215, 255, 0.5, 0.07],
      [255, 110, 50, 0.28, 0.04], // volcanique (allégé en 2.6.245 : l'île se détache de la lave)
      [30, 255, 215, 0.6, 0.05],
      [108, 124, 143, 0.36, 0.06],
      [215, 222, 226, 0.5, 0.05],
      [91, 102, 166, 0.35, 0.07],
    ];
    function drawGrade() {
      if (mine.on) return;
      {
        const dk4 = foot.on ? 0 : dangerK(boat.x, boat.y),
          dn = darkness();
        if (dk4 > 0.2 && dn > 0.3) {
          ctx.fillStyle = `rgba(0,4,18,${(dk4 - 0.2) * 0.12 * dn})`;
          ctx.fillRect(0, 0, W, H);
        }
      }
      if (ecoMode) return;
      const f = Math.min(BIOME_COUNT - 1, biomeF(cam.x, cam.y)),
        b0 = Math.floor(f),
        b1 = Math.min(BIOME_COUNT - 1, b0 + 1),
        k = f - b0,
        kk = k * k * (3 - 2 * k),
        A = SEA_GRADE[b0],
        B = SEA_GRADE[b1];
      const c = [0, 1, 2, 3, 4].map((i) => A[i] * (1 - kk) + B[i] * kk),
        dm = 1 - darkness() * 0.5;
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3] * dm})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[4] * dm})`;
      ctx.fillRect(0, 0, W, H);
      // 2.6.261 : près de l'île maudite, la teinte verte de la mangrove laisse place à un gris-bleu lugubre
      const IM = ILE_MAUDITE;
      if (IM) {
        const d = Math.hypot(cam.x - IM.x, cam.y - IM.y),
          km = Math.max(0, Math.min(1, 1 - (d - IM.r) / (IM.r * 1.2)));
        if (km > 0.01) {
          ctx.globalCompositeOperation = "color";
          ctx.fillStyle = `rgba(78,88,104,${0.55 * km})`;
          ctx.fillRect(0, 0, W, H);
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = `rgba(12,16,26,${0.22 * km})`;
          ctx.fillRect(0, 0, W, H);
        }
      }
      ctx.restore();
    }
    const ILE_MAUDITE = islands.find((is) => is.kind === "maudite") || null;
    function seaCells(G, sx, sy, fn) {
      const x0 = Math.floor((cam.x - sx) / G) * G,
        y0 = Math.floor((cam.y - sy) / G) * G;
      for (let x = x0 - G; x < cam.x - sx + W + G; x += G)
        for (let y = y0 - G; y < cam.y - sy + H + G; y += G) fn(x, y);
    }
    function drawSeaDecor(ox, oy, sx, sy) {
      if (ecoMode || mine.on) return;
      const dk = darkness();
      ctx.save();
      seaCells(150, sx, sy, (x, y) => {
        const r = hash(x + 31, y + 17);
        if (r > 0.3) return;
        const wx0 = x + hash(y + 3, x) * 150 + Math.sin(gameTime * 0.07 + r * 40) * 18,
          wy0 = y + hash(x, y + 9) * 150 + Math.cos(gameTime * 0.05 + r * 30) * 14;
        if (coastDistQ(wx0, wy0) < 26) return;
        const b = biomeAt(wx0, wy0),
          X = wx0 + ox,
          Y = wy0 + oy + Math.sin(gameTime * 1.4 + r * 50) * 1.2,
          rot = r * 40 + Math.sin(gameTime * 0.6 + r * 9) * 0.15,
          v = hash(x + 1, y + 1);
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(rot);
        ctx.scale(1.4, 1.4);
        ctx.globalAlpha = 1 - dk * 0.35;
        if (b === 0) {
          if (v < 0.6) {
            ctx.fillStyle = "rgba(0,40,60,.18)";
            ctx.beginPath();
            ctx.ellipse(1, 2, 6, 4, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#67472c";
            ctx.beginPath();
            ctx.arc(0, 0, 5, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#845d39";
            ctx.beginPath();
            ctx.arc(-1.5, -1.5, 2.5, 0, 7);
            ctx.fill();
          } else {
            ctx.fillStyle = "#ea688b";
            for (let i = 0; i < 5; i++) {
              ctx.beginPath();
              ctx.ellipse(Math.cos(i * 1.256) * 3.5, Math.sin(i * 1.256) * 3.5, 3.6, 2.2, i * 1.256, 0, 7);
              ctx.fill();
            }
            ctx.fillStyle = "#f5d05a";
            ctx.beginPath();
            ctx.arc(0, 0, 1.6, 0, 7);
            ctx.fill();
          }
        } else if (b === 1) {
          for (let i = 0; i < 3; i++) {
            ctx.fillStyle = ["#64863c", "#7e9f4a", "#537132"][i];
            ctx.beginPath();
            ctx.ellipse(i * 5 - 5, (i % 2) * 4 - 2, 5, 2.4, i * 0.9, 0, 7);
            ctx.fill();
          }
        } else if (b === 2) {
          const s = 5 + v * 9;
          ctx.fillStyle = "rgba(30,70,110,.25)";
          ctx.beginPath();
          ctx.ellipse(1, s * 0.4, s * 1.1, s * 0.55, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#eef6fa";
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2,
              q = s * (0.7 + hash(x + i, y) * 0.4);
            ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.75);
          }
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#c4dfed";
          ctx.beginPath();
          ctx.ellipse(s * 0.2, s * 0.15, s * 0.5, s * 0.3, 0, 0, 7);
          ctx.fill();
        } else if (b === 3) {
          ctx.fillStyle = "rgba(60,60,60,.25)";
          ctx.beginPath();
          ctx.ellipse(0, 0, 16, 7, 0, 0, 7);
          ctx.fill();
          for (let i = 0; i < 3; i++) {
            ctx.fillStyle = i ? "#9a948d" : "#7d7871";
            ctx.beginPath();
            ctx.arc(i * 5 - 5, (i % 2) * 3, 3 + (i % 2), 0, 7);
            ctx.fill();
          }
          ctx.fillStyle = "#5c5852";
          ctx.fillRect(-4, -1, 1.2, 1.2);
          ctx.fillRect(1, 1, 1.2, 1.2);
        } else if (b === 4) {
          ctx.strokeStyle = "#b0873d";
          ctx.lineWidth = 1.6;
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(i * 4 - 6, -7, i * 6 - 9, -3 + i);
            ctx.stroke();
          }
          ctx.fillStyle = "#cfa84f";
          for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.arc(i * 3.5 - 7, -3 + (i % 2) * 3, 1.5, 0, 7);
            ctx.fill();
          }
        } else if (b === 5) {
          if (v < 0.6) {
            ctx.fillStyle = "rgba(0,20,30,.25)";
            ctx.fillRect(-13, -1, 28, 8);
            ctx.fillStyle = "#76583b";
            ctx.fillRect(-14, -4, 28, 6);
            ctx.fillStyle = "#584029";
            ctx.fillRect(-14, -1, 28, 1);
            ctx.fillRect(-6, -4, 1, 6);
            ctx.fillRect(6, -4, 1, 6);
          } else {
            ctx.fillStyle = "#76583b";
            ctx.beginPath();
            ctx.ellipse(0, 0, 8, 6, 0, 0, 7);
            ctx.fill();
            ctx.strokeStyle = "#403f44";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-4, -5);
            ctx.lineTo(-4, 5);
            ctx.moveTo(4, -5);
            ctx.lineTo(4, 5);
            ctx.stroke();
          }
        } else if (b === 6) {
          ctx.strokeStyle = "rgba(200,225,205,.8)";
          ctx.lineWidth = 2;
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(-8, i * 3 - 4);
            ctx.bezierCurveTo(
              -3,
              i * 3 - 4 + Math.sin(gameTime + i) * 3,
              3,
              i * 3 - 4 - Math.sin(gameTime + i) * 3,
              9,
              i * 3 - 4,
            );
            ctx.stroke();
          }
        } else {
          ctx.globalCompositeOperation = "lighter";
          const g = 0.55 + 0.45 * Math.sin(gameTime * 2 + r * 30);
          for (let i = 0; i < 4; i++) {
            const px = Math.cos(i * 1.7 + r * 9) * 7,
              py = Math.sin(i * 2.3 + r * 5) * 5;
            ctx.globalAlpha = g * 0.8;
            ctx.drawImage(softDot(i % 2 ? "80,240,255" : "120,255,190"), px - 7, py - 7, 14, 14);
          }
        }
        ctx.restore();
      });
      ctx.restore();
    }
    function drawSeaFauna(ox, oy, sx, sy) {
      if (ecoMode || mine.on) return;
      const dk = darkness();
      ctx.save();
      ctx.lineCap = "round";
      seaCells(520, sx, sy, (x, y) => {
        const r = hash(x + 71, y + 29);
        if (r > 0.62) return;
        const cx = x + hash(y + 11, x + 2) * 520,
          cy = y + hash(x + 13, y + 4) * 520,
          b = biomeAt(cx, cy);
        if (coastDistQ(cx, cy) < 90) return;
        if (b === 0) {
          const P = 10,
            ph = ((gameTime + r * 97) % P) / P;
          if (ph > 0.4) return;
          const u = ph / 0.4,
            a = r * 50,
            dx = Math.cos(a),
            dy = Math.sin(a);
          for (let d = 0; d < 2; d++) {
            const uu = u - d * 0.12;
            if (uu < 0 || uu > 1) continue;
            const s = (uu * 3) % 1,
              hj = Math.sin(s * Math.PI) * 16,
              px = cx + ox + dx * (uu * 200 - 100) + -dy * d * 14,
              py = cy + oy + dy * (uu * 200 - 100) + dx * d * 14;
            ctx.globalAlpha = 0.25;
            ctx.fillStyle = "#0a3a52";
            ctx.beginPath();
            ctx.ellipse(px, py, 9, 3.5, a, 0, 7);
            ctx.fill();
            ctx.globalAlpha = 1;
            if (hj < 3) {
              ctx.strokeStyle = "rgba(255,255,255,.7)";
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.ellipse(px, py, 6 + (3 - hj) * 2, 3, 0, 0, 7);
              ctx.stroke();
              continue;
            }
            ctx.save();
            ctx.translate(px, py - hj);
            ctx.rotate(a + (s - 0.5) * 0.9 * (dx < 0 ? -1 : 1));
            ctx.fillStyle = "#5d7f99";
            ctx.beginPath();
            ctx.ellipse(0, 0, 10, 3.6, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#a9c3d4";
            ctx.beginPath();
            ctx.ellipse(1, 1.3, 7, 1.6, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#4b6b84";
            ctx.beginPath();
            ctx.moveTo(-9, 0);
            ctx.lineTo(-14, -4);
            ctx.lineTo(-13, 4);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-1, -3);
            ctx.lineTo(-4, -7);
            ctx.lineTo(2, -3);
            ctx.fill();
            ctx.restore();
          }
        } else if (b === 4) {
          for (let m = 0; m < 2; m++) {
            const a = gameTime * 0.12 * (m ? -1 : 1) + r * 40 + m * 3,
              R0 = 70 + m * 40,
              px = cx + ox + Math.cos(a) * R0,
              py = cy + oy + Math.sin(a) * R0,
              hd = a + ((m ? -1 : 1) * Math.PI) / 2,
              fl = Math.sin(gameTime * 2.2 + m) * 0.25;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(hd);
            ctx.globalAlpha = 0.38 * (1 - dk * 0.5);
            ctx.fillStyle = "#0b3a4a";
            ctx.beginPath();
            ctx.moveTo(14, 0);
            ctx.quadraticCurveTo(2, -20 * (1 + fl), -8, -22 * (1 + fl));
            ctx.quadraticCurveTo(-4, 0, -8, 22 * (1 + fl));
            ctx.quadraticCurveTo(2, 20 * (1 + fl), 14, 0);
            ctx.fill();
            ctx.strokeStyle = "#0b3a4a";
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(-6, 0);
            ctx.quadraticCurveTo(-18, Math.sin(gameTime * 3) * 4, -30, 0);
            ctx.stroke();
            ctx.restore();
          }
        } else if (b === 5) {
          const P = 7,
            ph = ((gameTime + r * 61) % P) / P;
          if (ph > 0.45) return;
          const u = ph / 0.45,
            a = r * 33,
            dx = Math.cos(a),
            dy = Math.sin(a);
          for (let k = 0; k < 4; k++) {
            const uu = u - k * 0.05;
            if (uu < 0) continue;
            const hj = Math.sin(Math.min(1, uu) * Math.PI) * 10,
              px = cx + ox + dx * (uu * 260 - 130) + -dy * (k - 1.5) * 9,
              py = cy + oy + dy * (uu * 260 - 130) + dx * (k - 1.5) * 9;
            ctx.globalAlpha = 0.2;
            ctx.fillStyle = "#061820";
            ctx.beginPath();
            ctx.ellipse(px, py, 5, 2, a, 0, 7);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.save();
            ctx.translate(px, py - hj);
            ctx.rotate(a);
            ctx.fillStyle = "#c9d6e0";
            ctx.beginPath();
            ctx.ellipse(0, 0, 5.5, 1.8, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = "rgba(220,235,255,.75)";
            const w = 2 + Math.sin(gameTime * 20 + k) * 1;
            ctx.beginPath();
            ctx.moveTo(1, 0);
            ctx.lineTo(-3, -6 - w);
            ctx.lineTo(-2, 0);
            ctx.lineTo(-3, 6 + w);
            ctx.fill();
            ctx.restore();
          }
        } else if (b === 6 || b === 7) {
          const glow = b === 7;
          for (let j = 0; j < 4; j++) {
            const jx = cx + ox + Math.sin(gameTime * 0.05 + j * 2 + r * 9) * 90 + hash(x + j, y) * 80 - 40,
              jy = cy + oy + Math.cos(gameTime * 0.04 + j * 3 + r * 7) * 70 + hash(y + j, x) * 80 - 40,
              pu = Math.sin(gameTime * 1.8 + j + r * 20),
              s = 6 + (j % 2) * 2;
            if (coastDistQ(jx - ox, jy - oy) < 40) continue;
            if (glow) {
              ctx.globalCompositeOperation = "lighter";
              ctx.globalAlpha = 0.55 + 0.25 * pu;
              ctx.drawImage(
                softDot(j % 2 ? "90,220,255" : "220,110,255"),
                jx - s * 3,
                jy - s * 3,
                s * 6,
                s * 6,
              );
              ctx.globalCompositeOperation = "source-over";
            }
            ctx.globalAlpha = glow ? 0.85 : 0.55 * (1 - dk * 0.3);
            ctx.strokeStyle = glow ? (j % 2 ? "#7fe8ff" : "#e59bff") : "rgba(235,240,245,.8)";
            ctx.lineWidth = 1;
            for (let q = -2; q <= 2; q++) {
              ctx.beginPath();
              ctx.moveTo(jx + q * 1.8, jy);
              ctx.quadraticCurveTo(
                jx + q * 2 + Math.sin(gameTime * 2 + q) * 2,
                jy + s * 1.2,
                jx + q * 1.6,
                jy + s * 2.2 + pu,
              );
              ctx.stroke();
            }
            ctx.fillStyle = glow
              ? j % 2
                ? "rgba(140,235,255,.8)"
                : "rgba(230,160,255,.8)"
              : "rgba(240,245,250,.75)";
            ctx.beginPath();
            ctx.ellipse(jx, jy, s * (1 + pu * 0.12), s * (0.75 - pu * 0.1), 0, Math.PI, 0);
            ctx.fill();
          }
        }
      });
      ctx.restore();
    }
    function drawFog() {
      if (inkT > 0 && !foot.on) {
        const k = Math.min(1, inkT / 1.2);
        ctx.save();
        ctx.globalAlpha = 0.5 * k;
        /* Encre transparente, le bateau reste devinable */ for (let i = 0; i < 9; i++) {
          const a = i * 0.7 + 1,
            r = 60 + ((i * 37) % 70),
            x = boatScr.x + Math.cos(a) * r,
            y = boatScr.y + Math.sin(a) * r * 0.8,
            R2 = 55 + ((i * 19) % 45);
          const g = ctx.createRadialGradient(x, y, R2 * 0.3, x, y, R2);
          g.addColorStop(0, "rgba(12,8,22,.95)");
          g.addColorStop(1, "rgba(12,8,22,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, R2, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      }
      const bf = biomeF(cam.x, cam.y),
        k = Math.max(0, 1 - Math.abs(bf - 1) * 2);
      const mistScale = weatherState.cur === "fog" ? 1 - 0.42 * weatherState.k : 1,
        span = Math.min(W, H);
      if (k >= 0.02) {
        const aPied = foot.on ? REGLAGES.decor.brumeMangroveAPied : 1;
        vignette(boatScr.x, boatScr.y, span * 0.32, span * 0.91, "205,220,205", 0.38 * k * mistScale * aPied);
        ctx.fillStyle = `rgba(210,225,210,${0.055 * k * mistScale * aPied})`;
        ctx.fillRect(0, 0, W, H);
      }
      // La brume régionale s’atténue lorsque le voile météo se superpose.
      const k6 = Math.max(0, Math.min(1, (bf - 5.55) * 2.5)) * Math.max(0, Math.min(1, (6.9 - bf) * 3));
      if (k6 > 0.02 && !foot.on) {
        vignette(
          boatScr.x,
          boatScr.y,
          span * (0.27 + 0.06 * EQUIP.lanterne),
          span * (0.88 + 0.09 * EQUIP.lanterne),
          "196,204,208",
          0.45 * k6 * mistScale,
        );
        ctx.fillStyle = `rgba(200,208,212,${0.075 * k6 * mistScale})`;
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.globalAlpha = 0.1 * k6 * mistScale;
        for (let i = 0; i < 6; i++) {
          const x = ((i * 173 + gameTime * (8 + i * 3)) % (W + 300)) - 150,
            y = (i * 131) % H;
          ctx.drawImage(softDot("235,240,242"), x - 120, y - 60, 240, 120);
        }
        ctx.restore();
      }
      // Les abysses conservent leur pénombre bleue et leur plancton lumineux.
      const k7 = Math.max(0, Math.min(1, (bf - 6.55) * 2.5));
      if (k7 > 0.02 && !foot.on) {
        vignette(
          boatScr.x,
          boatScr.y,
          span * (0.29 + 0.065 * EQUIP.lanterne),
          span * (0.85 + 0.09 * EQUIP.lanterne),
          "12,22,48",
          0.44 * k7,
        );
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const z = zoomCur,
          cx0 = cam.x,
          cy0 = cam.y,
          G = 90;
        for (let gx = Math.floor((cx0 - W / z) / G); gx <= Math.floor((cx0 + W / z) / G); gx++)
          for (let gy = Math.floor((cy0 - H / z) / G); gy <= Math.floor((cy0 + H / z) / G); gy++) {
            const h = hash(gx * 7.13, gy * 3.71);
            if (h > 0.55) continue;
            const wx2 = gx * G + hash(gx, gy) * G,
              wy2 = gy * G + hash(gy, gx) * G,
              sx2 = (wx2 + lastOX) * z,
              sy2 = (wy2 + lastOY) * z;
            if (sx2 < -10 || sy2 < -10 || sx2 > W + 10 || sy2 > H + 10) continue;
            const tw = 0.5 + 0.5 * Math.sin(gameTime * (1.5 + h * 3) + h * 20);
            ctx.globalAlpha = k7 * (0.35 + 0.6 * tw);
            ctx.drawImage(
              softDot(h < 0.2 ? "120,240,255" : h < 0.38 ? "190,140,255" : "120,255,200"),
              sx2 - 6,
              sy2 - 6,
              12,
              12,
            );
          }
        ctx.restore();
      }
    }
    const lowCv = document.createElement("canvas"),
      lowCtx = lowCv.getContext("2d");
    function blobSprite(rgba) {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d"),
        gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, rgba);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
      return c;
    }
    const BLOB_L = blobSprite("rgba(120,225,235,.16)"),
      BLOB_D = blobSprite("rgba(5,70,105,.18)");
    // Voiles plein écran (brume, nuit) : dégradé gardé en mémoire puis étiré
    const VIG = {};

    // Ce que cette partie montre au reste du jeu
    return {
      wreck,
      sideMangrove,
      sideIce,
      sideColumn,
      sideArch,
      sideVent,
      stiltHut,
      lighthouse,
      buildIsland,
      manageIslands,
      coastDistExact,
      isDeep,
      DEPTH_CELL_SIZE,
      deepMask,
      ROCKS,
      KRAKEN,
      FLOES,
      VENTS,
      placeIn,
      coastalSite,
      pickCoastalSite,
      reefCove,
      mangrovePass,
      mistWreck,
      barqueCost,
      tideRising,
      nearBiomeSite,
      restoreBiomeVoyages,
      BOAT_PHYSICS,
      HULL_HANDLING,
      tune,
      help,
      updateZoneHint,
      heldKeys,
      wake,
      step,
      hash,
      drawHazards,
      drawGrade,
      drawSeaDecor,
      drawSeaFauna,
      drawFog,
      lowCv,
      lowCtx,
      BLOB_L,
      BLOB_D,
      VIG,
    };
  })();
});