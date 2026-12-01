
    // Architectural concept components in bounded logical preview units.
    // These are not world buildings: no interactions, collision, economy or save registration.
    const merArchitecture=(()=>{
      const defs=Object.freeze({
        cottage:Object.freeze({name:"Maison de pêcheur",w:96,h:56,roof:"gable",wall:"wood",base:"stone",wallColor:"#ad8963",roofColor:"#80634b",trim:"#d6bf8c"}),
        stilt:Object.freeze({name:"Cabane sur pilotis",w:100,h:52,roof:"hip",wall:"wood",base:"stilts",wallColor:"#a78a60",roofColor:"#667f46",trim:"#d4bd86"}),
        shop:Object.freeze({name:"Échoppe du port",w:120,h:52,roof:"gable",wall:"wood",base:"stone",wallColor:"#bf9d72",roofColor:"#8d6a52",trim:"#d77d63"}),
        ruin:Object.freeze({name:"Ruine maritime",w:110,h:66,roof:"broken",wall:"stone",base:"stone",wallColor:"#929b86",roofColor:"#777168",trim:"#c2b9a2"}),
        temple:Object.freeze({name:"Sanctuaire ancien",w:104,h:76,roof:"tiered",wall:"stone",base:"steps",wallColor:"#a6aa95",roofColor:"#586d70",trim:"#c8ae77"})
      });
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      const bound=(n,a,b,d)=>Number.isFinite(n)?clamp(n,a,b):d;
      const col=(s,d)=>typeof s==="string"&&/^#[0-9a-f]{6}$/i.test(s)?s:d;
      function config(p={}){
        const family=Object.hasOwn(defs,p.family)?p.family:"cottage",d=defs[family];
        return {family,width:bound(p.width,.8,1.2,1),height:bound(p.height,.8,1.2,1),roofHeight:bound(p.roofHeight,.75,1.25,1),wear:bound(p.wear,0,1,.25),
          roof:["gable","hip","broken","tiered"].includes(p.roof)?p.roof:d.roof,
          wall:["wood","stone"].includes(p.wall)?p.wall:d.wall,
          base:["stone","stilts","steps"].includes(p.base)?p.base:d.base,
          opening:["arch","square"].includes(p.opening)?p.opening:"square",
          trimStyle:["simple","rope","carved"].includes(p.trimStyle)?p.trimStyle:"simple",
          wallColor:col(p.wallColor,d.wallColor),roofColor:col(p.roofColor,d.roofColor),trim:col(p.trim,d.trim)};
      }
      function geometry(raw){
        const p=config(raw),d=defs[p.family],w=d.w*p.width,h=d.h*p.height,foundation=p.base==="stilts"?22:p.base==="steps"?12:7,
          x=-w/2,y=-foundation-h,rh=26*p.roofHeight;
        const doorW=Math.min(24,w*.25),doorH=Math.min(37,h*.78),door={x:-doorW/2,y:-foundation-doorH,w:doorW,h:doorH};
        const windows=[-1,1].map(s=>({x:s*w*.31-7,y:y+h*.27,w:14,h:17}));
        const edge=w/2+6;
        let roof;
        if(p.roof==="gable")roof=[[-edge,y+3],[0,y-rh],[edge,y+3],[edge-5,y+6],[-edge+5,y+6]];
        if(p.roof==="hip")roof=[[-edge,y+3],[-w*.33,y-rh],[w*.31,y-rh],[edge,y+3]];
        if(p.roof==="broken")roof=[[-edge+6,y+4],[-w*.31,y-rh*.43],[-w*.16,y-rh*.2],[0,y-3],[w*.18,y-rh*.35],[edge-5,y+4]];
        if(p.roof==="tiered")roof=[[-edge,y+3],[-w*.43,y-rh*.35],[-w*.29,y-rh*.35],[-w*.21,y-rh*.72],[w*.21,y-rh*.72],[w*.29,y-rh*.35],[w*.43,y-rh*.35],[edge,y+3]];
        return {config:p,wall:{x,y,w,h},foundation,door,windows,roof,anchor:[0,0]};
      }
      function shade(hex,k){return "#"+[1,3,5].map(i=>Math.round(clamp(parseInt(hex.slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,"0")).join("");}
      function draw(g,raw,guides=false){
        const q=geometry(raw),p=q.config,{x,y,w,h}=q.wall,f=q.foundation,ink="#483b32";
        function line(points,color,width=1){g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.strokeStyle=color;g.lineWidth=width;g.lineJoin=g.lineCap="round";g.stroke();}
        function polygon(points,color,width=1.2){g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=color;g.fill();g.strokeStyle=ink;g.lineWidth=width;g.lineJoin="round";g.stroke();}
        function rect(a,b,c,d,fill,outline=true){g.fillStyle=fill;g.fillRect(a,b,c,d);if(outline){g.strokeStyle=ink;g.lineWidth=1;g.strokeRect(a,b,c,d);}}
        function gradient(a,b,c,d,color){const gr=g.createLinearGradient(a,b,c,d);gr.addColorStop(0,shade(color,1.17));gr.addColorStop(.52,color);gr.addColorStop(1,shade(color,.74));return gr;}
        g.save();try{
          // Ground contact, foundation, facade, openings and roof: stable order.
          g.fillStyle="rgba(57,48,38,.16)";g.beginPath();g.ellipse(0,-1,w*.61,5,0,0,Math.PI*2);g.fill();
          if(p.base==="stilts"){
            for(const a of [-w*.42,-w*.16,w*.16,w*.42])rect(a-3,-f,6,f,gradient(a-3,0,a+3,0,p.wallColor));
            line([[-w*.42,-2],[-w*.16,-f],[w*.16,-2],[w*.42,-f]],shade(p.wallColor,.66),3);
            rect(x-5,-f-3,w+10,5,shade(p.wallColor,.78));
          }else if(p.base==="steps"){
            for(let i=0;i<3;i++){const ww=w+12-i*4;rect(-ww/2,-(i+1)*4,ww,4,shade(p.wallColor,.71+i*.09));}
          }else{rect(x-3,-f,w+6,f,shade(p.wallColor,.68));}
          rect(x,y,w,h,gradient(x,y,x+w,y+h,p.wallColor));
          g.save();g.beginPath();g.rect(x+1,y+1,w-2,h-2);g.clip();
          if(p.wall==="wood"){
            for(let yy=y+8;yy<y+h;yy+=8){line([[x,yy],[x+w,yy]],shade(p.wallColor,.71),.8);line([[x,yy+1.4],[x+w,yy+1.4]],shade(p.wallColor,1.16),.65);}
            for(let i=0;i<Math.floor(p.wear*13);i++){const a=x+6+((i*37)%Math.floor(w-12)),b=y+5+((i*19)%Math.floor(h-10));line([[a,b],[a+7,b+.4]],shade(p.wallColor,.62),.65);}
          }else{
            for(let row=0;row<Math.ceil(h/9);row++){const yy=y+row*9;line([[x,yy],[x+w,yy]],shade(p.wallColor,.72),.8);
              for(let xx=x+(row%2?7:0);xx<x+w;xx+=15)line([[xx,yy],[xx,yy+9]],shade(p.wallColor,.76),.7);}
            for(let i=0;i<Math.floor(p.wear*9);i++){const a=x+5+((i*31)%Math.floor(w-10)),b=y+5+((i*17)%Math.floor(h-10));line([[a,b],[a+3,b+3],[a+1,b+7]],shade(p.wallColor,.58),.8);}
          }
          g.restore();
          for(const a of [x+3,x+w-7])rect(a,y,4,h,shade(p.trim,.83));
          function opening(o,door){
            const r=2.2,fill=door?"#493c32":"#38535a";
            g.beginPath();g.moveTo(o.x,o.y+o.h);g.lineTo(o.x,o.y+(p.opening==="arch"?o.w*.5:r));
            if(p.opening==="arch")g.quadraticCurveTo(o.x+o.w/2,o.y-o.w*.26,o.x+o.w,o.y+o.w*.5);
            else{g.quadraticCurveTo(o.x,o.y,o.x+r,o.y);g.lineTo(o.x+o.w-r,o.y);g.quadraticCurveTo(o.x+o.w,o.y,o.x+o.w,o.y+r);}
            g.lineTo(o.x+o.w,o.y+o.h);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=p.trim;g.lineWidth=2.4;g.stroke();
            if(!door){line([[o.x+o.w/2,o.y+5],[o.x+o.w/2,o.y+o.h]],p.trim,1);line([[o.x,o.y+o.h*.6],[o.x+o.w,o.y+o.h*.6]],p.trim,1);}
            else{g.fillStyle="#d6b77c";g.beginPath();g.arc(o.x+o.w*.77,o.y+o.h*.63,1.3,0,Math.PI*2);g.fill();}
          }
          opening(q.door,true);q.windows.forEach(o=>opening(o,false));
          polygon(q.roof,gradient(0,y-30,0,y+6,p.roofColor));
          g.save();g.beginPath();q.roof.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.clip();
          for(let yy=y-35;yy<=y+6;yy+=5)line([[-w,yy],[w,yy]],shade(p.roofColor,.76),.8);
          g.restore();line(q.roof.slice(0,-1),shade(p.roofColor,1.17),1);
          if(p.family==="shop"){rect(x+5,y+h*.12,w-10,7,p.trim);line([[x+8,y+h*.12+7],[x+w-8,y+h*.12+7]],ink,1);}
          if(p.trimStyle==="rope"){for(const a of [x+5,x+w-5])line([[a,y+8],[a-2,y+15],[a+2,y+22]],p.trim,2.2);}
          if(p.trimStyle==="carved"){for(const a of [-w*.42,w*.42])polygon([[a,y+9],[a+3,y+14],[a,y+19],[a-3,y+14]],p.trim);}
          if(guides){line([[-w*.7,0],[w*.7,0]],"#087e82",.9);g.strokeStyle="#087e82";g.lineWidth=.8;g.setLineDash([3,3]);g.strokeRect(q.door.x,q.door.y,q.door.w,q.door.h);g.setLineDash([]);g.fillStyle="#087e82";g.beginPath();g.arc(0,0,2,0,Math.PI*2);g.fill();}
        }finally{g.restore();}
        return q;
      }
      return Object.freeze({defs,config,geometry,draw});
    })();

    function openArchitectureLab(){
      if(document.getElementById("architectureLab"))return;
      const root=document.createElement("section");root.id="architectureLab";root.setAttribute("aria-label","Générateur architectural");
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;box-sizing:border-box;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));font:15px system-ui;touch-action:pan-y";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
      const button=(name,fn,parent=root)=>{const b=add("button",name,parent);b.type="button";b.style.cssText="min-height:44px;padding:8px 12px";b.onclick=fn;return b;};
      let raf=0;const head=add("div","");head.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";add("h2","Générateur architectural",head);button("Fermer",()=>{cancelAnimationFrame(raf);root.remove();},head);
      add("p","Bâtiments latéraux inédits par composants. La maison native sert de référence artistique ; les aperçus sont normalisés séparément.");
      const choose=(label,items)=>{const l=add("label",label),s=add("select","",l);s.setAttribute("aria-label",label);s.style.cssText="display:block;width:100%;min-height:44px;margin:4px 0 10px";for(const [id,n] of items){const o=add("option",n,s);o.value=id;}return s;};
      const family=choose("Famille architecturale",Object.entries(merArchitecture.defs).map(([id,f])=>[id,f.name]));
      const biome=choose("Biome cible",merArtPalettes.map(p=>[p[0],p[1]]));
      const grid=add("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px";
      const cvs=["Maison native","Bâtiment proposé"].map(n=>{const box=add("div","",grid);add("strong",n,box);const c=add("canvas","",box);c.width=640;c.height=500;c.style.cssText="display:block;width:100%;border-radius:8px;background:#d9cdb6";return c;});
      const status=add("p","");status.setAttribute("role","status");
      const display=choose("Affichage",[["pair","Comparaison"],["proposal","Proposition agrandie"]]);display.onchange=()=>{cvs[0].parentElement.hidden=display.value==="proposal";grid.style.gridTemplateColumns=display.value==="pair"?"repeat(2,minmax(0,1fr))":"minmax(0,1fr)";};
      const gl=add("label"," Afficher l’ancrage et l’ouverture"),guides=add("input","",gl);guides.type="checkbox";guides.setAttribute("aria-label","Afficher les ancrages");gl.prepend(guides);
      const roof=choose("Toiture",[["gable","Deux pans"],["hip","Quatre pans"],["broken","Ruine"],["tiered","Étages"]]);
      const wall=choose("Murs",[["wood","Bois"],["stone","Pierre"]]);
      const base=choose("Fondations",[["stone","Soubassement"],["stilts","Pilotis"],["steps","Marches"]]);
      const opening=choose("Ouvertures",[["square","Droites"],["arch","Arches"]]);
      const trimStyle=choose("Ornements",[["simple","Sobres"],["rope","Cordages"],["carved","Motifs gravés"]]);
      const slider=(label,min,max,step,v)=>{const l=add("label",label),s=add("input","",l);s.type="range";s.min=min;s.max=max;s.step=step;s.value=v;s.setAttribute("aria-label",label);s.style.cssText="width:100%;display:block;margin:4px 0 10px";return s;};
      const width=slider("Largeur",.8,1.2,.05,1),height=slider("Hauteur",.8,1.2,.05,1),roofHeight=slider("Hauteur du toit",.75,1.25,.05,1),wear=slider("Patine",0,1,.05,.25);
      const color=(label,hex)=>{const l=add("label",label),c=add("input","",l);c.type="color";c.value=hex;c.setAttribute("aria-label",label);c.style.cssText="display:block;width:75px;height:44px;margin:4px 0";return c;};
      const wallColor=color("Couleur des murs","#ad8963"),roofColor=color("Couleur du toit","#80634b"),trim=color("Couleur des ornements","#d6bf8c");
      function preset(){const d=merArchitecture.defs[family.value];roof.value=d.roof;wall.value=d.wall;base.value=d.base;wallColor.value=d.wallColor;roofColor.value=d.roofColor;trim.value=d.trim;opening.value=family.value==="temple"||family.value==="ruin"?"arch":"square";trimStyle.value=family.value==="temple"?"carved":"simple";schedule();}
      family.onchange=preset;biome.onchange=()=>{const p=merArtPalettes.find(p=>p[0]===biome.value)[2];wallColor.value=p[3];roofColor.value=p[2];trim.value=p[4];schedule();};
      const out=add("textarea","");out.hidden=true;out.readOnly=true;out.setAttribute("aria-label","Fiche architecturale à copier");out.style.cssText="width:100%;min-height:150px;box-sizing:border-box;font:14px monospace";
      function config(){return merArchitecture.config({family:family.value,width:Number(width.value),height:Number(height.value),roofHeight:Number(roofHeight.value),wear:Number(wear.value),roof:roof.value,wall:wall.value,base:base.value,opening:opening.value,trimStyle:trimStyle.value,wallColor:wallColor.value,roofColor:roofColor.value,trim:trim.value});}
      function render(){raf=0;if(!root.isConnected)return;delete status.dataset.ready;delete status.dataset.error;
        try{
          const cv=cvs[1],g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,640,500);g.save();let q;
          try{g.translate(320,432);g.scale(2.6,2.6);q=merArchitecture.draw(g,config(),guides.checked);}finally{g.restore();}
          const data=g.getImageData(0,0,640,500).data;let l=640,t=500,r=-1,b=-1;
          for(let y=0;y<500;y++)for(let x=0;x<640;x++)if(data[(y*640+x)*4+3]>0){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
          if(r<l||l<2||t<2||r>637||b>497)throw Error("Bâtiment vide ou coupé");
          status.textContent=merArchitecture.defs[q.config.family].name+" · fondations, façade, ouvertures et toiture · cadre intact";status.dataset.ready="1";status.dataset.family=q.config.family;
        }catch(e){status.dataset.error=e.message;status.textContent="Erreur aperçu : "+e.message;}
      }
      function schedule(){cancelAnimationFrame(raf);delete status.dataset.ready;raf=requestAnimationFrame(render);}
      for(const ctrl of [roof,wall,base,opening,trimStyle,width,height,roofHeight,wear,wallColor,roofColor,trim,guides])ctrl.oninput=schedule;
      button("Exporter le concept",()=>{if(status.dataset.ready!=="1")return;const p=config(),d={schema:"mer-architecture-concept-1",bible:"1.0",base:"3.1.8",biomeId:biome.value,architecture:p,previewGeometry:merArchitecture.geometry(p),approval:"candidate",scope:"lateral exterior concept; no interior, collision, real world scale or gameplay registration"};out.value=JSON.stringify(d,null,2);merArtBoardCapture("decor",d,cvs[1]);out.hidden=false;out.focus();out.select();});
      add("p","L’ouverture et l’ancrage sont des repères graphiques, pas encore des accès ni des collisions. L’export remplace le concept Décor du biome dans le comparateur de cette session.");
      document.body.append(root);
      try{const img=window.__merVillageBuildingSprite("house0",false);if(!img||!img.width||!img.height)throw Error("Maison indisponible");const g=cvs[0].getContext("2d"),k=Math.min(540/img.width,420/img.height);g.drawImage(img,(640-img.width*k)/2,(500-img.height*k)/2,img.width*k,img.height*k);}catch(e){add("p","Référence native indisponible : "+e.message);}
      preset();
    }
