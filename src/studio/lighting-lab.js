    // Shared opt-in 2D light pass; it never mutates the world or reads the save.
    const merLighting=(()=>{
      const presets=Object.freeze({
        day:Object.freeze({name:"Jour",ambient:100,intensity:25,shadow:18,fog:0,color:"#fff1cc",direction:35,motes:0}),
        sunset:Object.freeze({name:"Crépuscule",ambient:73,intensity:62,shadow:48,fog:16,color:"#ffc47d",direction:145,motes:10}),
        night:Object.freeze({name:"Nuit",ambient:38,intensity:72,shadow:35,fog:12,color:"#8cbbff",direction:30,motes:30}),
        mist:Object.freeze({name:"Brume",ambient:80,intensity:35,shadow:12,fog:45,color:"#c4dfdb",direction:80,motes:12})
      });
      const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
      function settings(id,over={}){
        if(!Object.hasOwn(presets,id))throw Error("Ambiance inconnue");
        const p={...presets[id]};
        for(const [k,min,max] of [["ambient",20,110],["intensity",0,100],["shadow",0,70],["fog",0,70],["direction",0,360],["motes",0,50]])if(Number.isFinite(over[k]))p[k]=clamp(over[k],min,max);
        if(typeof over.color==="string"&&/^#[a-f0-9]{6}$/i.test(over.color))p.color=over.color;
        return p;
      }
      function paint(ctx,scene,p,time=0){
        const w=ctx.canvas.width,h=ctx.canvas.height,ang=p.direction*Math.PI/180;
        ctx.save();
        try{
          ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";ctx.clearRect(0,0,w,h);
          ctx.drawImage(scene.ground,0,0,w,h);
          // Project actual sprite alpha onto the ground; the mask is cached per asset.
          for(const o of scene.objects){
            ctx.save();ctx.translate(o.x,o.y);ctx.globalAlpha=p.shadow/100*.65;
            ctx.transform(1,0,Math.cos(ang)*.85,.26,Math.sin(ang)*12,2);
            ctx.drawImage(o.mask,-o.anchorX,-o.anchorY);ctx.restore();
          }
          for(const o of scene.objects)ctx.drawImage(o.sprite,o.x-o.anchorX,o.y-o.anchorY);
          const darkness=Math.max(0,1-p.ambient/100);
          if(darkness){ctx.fillStyle="rgba(13,25,48,"+darkness*.84+")";ctx.fillRect(0,0,w,h);}
          if(p.ambient>100){ctx.fillStyle="rgba(255,255,255,"+(p.ambient-100)/100+")";ctx.fillRect(0,0,w,h);}
          const x=w*(.5+.34*Math.cos(ang)),y=h*(.36+.19*Math.sin(ang)),r=Math.max(w,h)*.82;
          const light=ctx.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,p.color);light.addColorStop(1,p.color+"00");
          ctx.globalCompositeOperation="screen";ctx.globalAlpha=p.intensity/100*.70;ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
          ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
          if(p.fog){const mist=ctx.createLinearGradient(0,0,0,h);mist.addColorStop(0,"rgba(207,227,220,0)");mist.addColorStop(.52,"rgba(207,227,220,"+p.fog/100*.32+")");mist.addColorStop(1,"rgba(207,227,220,"+p.fog/100*.68+")");ctx.fillStyle=mist;ctx.fillRect(0,0,w,h);}
          ctx.globalCompositeOperation="screen";
          for(let i=0;i<Math.round(p.motes);i++){
            const px=((i*137.53+time*(4+i%3))%w+w)%w,py=((i*91.17+Math.sin(time*.7+i)*13+h)%h+h)%h;
            ctx.globalAlpha=.22+.20*(1+Math.sin(time*1.6+i))*.5;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(px,py,1+i%3*.65,0,Math.PI*2);ctx.fill();
          }
        }finally{ctx.restore();}
      }
      return Object.freeze({presets,settings,paint});
    })();
    window.__merLighting=merLighting;
    function openLightingLab(){
      if(document.getElementById("lightingLab"))return;
      const root=document.createElement("section");root.id="lightingLab";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;parent.append(e);return e;};
      add("h2","Laboratoire d’éclairage");
      add("p","Composition d’objets natifs · effets d’éclairage 2D expérimentaux · aucun changement dans le monde.");
      const row=add("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";
      const button=(name,action)=>{const b=add("button",name,row);b.type="button";b.style.minHeight="44px";b.onclick=action;return b;};
      function select(label,opts){const e=add("select","",row);e.setAttribute("aria-label",label);e.style.minHeight="44px";for(const [v,n] of opts){const o=add("option",n,e);o.value=v;}return e;}
      const sceneSelect=select("Décor",[["forest","Clairière"],["port","Port"]]);
      const preset=select("Ambiance",Object.entries(merLighting.presets).map(([v,p])=>[v,p.name]));preset.value="sunset";
      const layout=select("Comparaison",[["side","Côte à côte"],["before","Avant seul"],["after","Après seul"]]);
      const color=add("input","",row);color.type="color";color.setAttribute("aria-label","Couleur de lumière");color.style.cssText="width:60px;height:44px";
      const controls=add("div");controls.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0";
      const inputs={};
      for(const [key,name,min,max] of [["ambient","Luminosité",20,110],["intensity","Intensité",0,100],["shadow","Ombres",0,70],["direction","Direction",0,360],["fog","Brume",0,70],["motes","Particules",0,50]]){
        const l=add("label","",controls),caption=add("span",name,l),s=add("input","",l);s.type="range";s.min=min;s.max=max;s.step=1;s.setAttribute("aria-label",name);s.style.cssText="display:block;width:100%";inputs[key]={s,caption,name};
      }
      const grid=add("div");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:1000px;margin:auto";
      const cvs=[],boxes=[];
      for(const name of ["Avant · original","Après · éclairage"]){const box=add("div","",grid);boxes.push(box);add("strong",name,box);const cv=add("canvas","",box);cv.width=640;cv.height=440;cv.style.cssText="width:100%;display:block;border-radius:8px;background:#d9cdb6";cvs.push(cv);}
      const status=add("p");status.setAttribute("aria-live","polite");
      const output=add("textarea");output.readOnly=true;output.setAttribute("aria-label","Réglages JSON");output.style.cssText="display:none;width:100%;min-height:110px;box-sizing:border-box";
      function canvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
      function makeScene(id){
        const ground=canvas(640,440),g=ground.getContext("2d"),port=id==="port";
        const grad=g.createLinearGradient(0,0,0,440);grad.addColorStop(0,port?"#67a6b0":"#8ca873");grad.addColorStop(.48,port?"#99bfc0":"#a6bd79");grad.addColorStop(1,port?"#dbc594":"#c4b789");g.fillStyle=grad;g.fillRect(0,0,640,440);
        let seed=127;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        for(let i=0;i<230;i++){const x=rnd()*640,y=170+rnd()*270;g.fillStyle=i%2?"rgba(255,245,206,.16)":"rgba(62,71,42,.13)";g.fillRect(x,y,1+rnd()*6,1+rnd()*2);}
        const defs=port?[
          [135,270,5,(c,r)=>crate(c,0,0,1,.2)],[255,323,8,(c,r)=>barrel(c,0,0,1)],[415,280,7,(c,r)=>boulder(c,0,0,1,r)],[520,365,7,(c,r)=>fern(c,0,0,1,r)]
        ]:[
          [118,218,5,(c,r)=>coco(c,0,0,1,.6,-1.2)],[257,330,7,(c,r)=>fern(c,0,0,1,r)],[440,290,7,(c,r)=>boulder(c,0,0,1,r)],[525,365,8,(c,r)=>pool(c,0,0,1)],[175,375,5,(c,r)=>bigLeaf(c,0,0,1,r)]
        ];
        const objects=[],old=BUILD_IS;
        try{BUILD_IS=null;for(const [x,y,k,draw] of defs.sort((a,b)=>a[1]-b[1])){
          const sprite=canvas(260,260),c=sprite.getContext("2d");c.save();try{c.translate(130,192);c.scale(k,k);draw(c,rnd);}finally{c.restore();}
          const mask=canvas(260,260),m=mask.getContext("2d");m.drawImage(sprite,0,0);m.globalCompositeOperation="source-in";m.fillStyle="#13212a";m.fillRect(0,0,260,260);m.globalCompositeOperation="source-over";objects.push({sprite,mask,x,y,anchorX:130,anchorY:192});
        }}finally{BUILD_IS=old;}
        return {ground,objects};
      }
      let scene=null,raf=0,animated=false,last=0;
      function values(){const over={color:color.value};for(const [k,x] of Object.entries(inputs))over[k]=Number(x.s.value);return merLighting.settings(preset.value,over);}
      function redraw(now=0){
        raf=0;if(!root.isConnected)return;delete status.dataset.ready;
        try{
          if(!scene){scene=makeScene(sceneSelect.value);const c=cvs[0].getContext("2d");c.drawImage(scene.ground,0,0);for(const o of scene.objects)c.drawImage(o.sprite,o.x-o.anchorX,o.y-o.anchorY);}
          const p=values();merLighting.paint(cvs[1].getContext("2d"),scene,p,animated?now/1000:0);
          for(const x of Object.values(inputs))x.caption.textContent=x.name+" · "+x.s.value;
          status.textContent="Aperçu prêt · "+p.name+" · "+scene.objects.length+" objets natifs";status.dataset.ready="1";
        }catch(e){status.textContent="Erreur de rendu : "+e.message;animated=false;toggle.textContent="Animer";}
        if(animated)raf=requestAnimationFrame(redraw);
      }
      function schedule(){if(!raf)raf=requestAnimationFrame(redraw);}
      function defaults(){const p=merLighting.settings(preset.value);color.value=p.color;for(const [k,x] of Object.entries(inputs))x.s.value=p[k];schedule();}
      function setLayout(){grid.style.gridTemplateColumns=layout.value==="side"?"repeat(2,minmax(0,1fr))":"minmax(0,1fr)";boxes[0].style.display=layout.value==="after"?"none":"block";boxes[1].style.display=layout.value==="before"?"none":"block";}
      const toggle=button("Animer",()=>{animated=!animated;toggle.textContent=animated?"Arrêter":"Animer";if(!animated){cancelAnimationFrame(raf);raf=0;}schedule();});
      button("Réinitialiser",defaults);
      button("Exporter",()=>{output.style.display="block";output.value=JSON.stringify({schema:1,preset:preset.value,...values()},null,2);output.select();});
      button("Fermer",()=>{animated=false;cancelAnimationFrame(raf);root.remove();});
      sceneSelect.onchange=()=>{scene=null;schedule();};preset.onchange=defaults;layout.onchange=setLayout;color.oninput=schedule;for(const x of Object.values(inputs))x.s.oninput=schedule;
      document.body.append(root);defaults();setLayout();
    }
