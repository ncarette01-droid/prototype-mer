    // Native rig inspection: collect atlas segment anchors only while an isolated preview is active.
    let merMotionTrace=null;
    function merMotionPiece(...args){
      const [ctx,sheet,part,x0,y0,x1,y1]=args;
      if(merMotionTrace && [x0,y0,x1,y1].every(Number.isFinite)){
        const m=ctx.getTransform(),point=(x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f];
        merMotionTrace.push({part:String(part),a:point(x0,y0),b:point(x1,y1)});
      }
      return survivorPiece(...args);
    }
    function openMotionLab(){
      if(document.getElementById("motionLab"))return;
      const root=document.createElement("section");root.id="motionLab";
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;parent.append(e);return e;};
      add("h2","Atelier d’animation");
      add("p","Personnage natif · inspection de la marche et des segments réellement dessinés · aucun changement dans la partie.");
      const row=add("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";
      const button=(name,action)=>{const b=add("button",name,row);b.type="button";b.style.minHeight="44px";b.onclick=action;return b;};
      const select=(name,opts)=>{const s=add("select","",row);s.setAttribute("aria-label",name);s.style.minHeight="44px";for(const [v,label] of opts){const o=add("option",label,s);o.value=v;}return s;};
      const facing=select("Orientation",[["0","Face"],[String(Math.PI/2),"Profil droit"],[String(Math.PI),"Dos"],[String(3*Math.PI/2),"Profil gauche"]]);facing.value=String(Math.PI/2);
      const mode=select("Mouvement",[["walk","Marche"],["idle","Repos"]]);
      const speed=select("Vitesse",[["0.25","×0,25"],["0.5","×0,5"],["1","×1"],["1.5","×1,5"]]);speed.value="0.5";
      const controls=add("div");controls.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0";
      function slider(name,min,max,value,step){const l=add("label",name,controls),s=add("input","",l);s.type="range";s.min=min;s.max=max;s.step=step;s.value=value;s.setAttribute("aria-label",name);s.style.cssText="display:block;width:100%";return s;}
      const frame=slider("Image du cycle",0,59,0,1),zoom=slider("Zoom",3,12,7,.5),weight=slider("Amplitude",0,100,100,5);
      const grid=add("div");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:950px;margin:auto";
      const cvs=[];
      for(const name of ["Rendu natif","Segments du modèle"]){const box=add("div","",grid);add("strong",name,box);const cv=add("canvas","",box);cv.width=480;cv.height=520;cv.style.cssText="width:100%;display:block;background:#d9cdb6;border-radius:8px";cvs.push(cv);}
      const status=add("p");status.setAttribute("aria-live","polite");
      const note=add("p","Les points indiquent les ancrages des pièces d’atlas, pas un squelette anatomique complet. L’amplitude est expérimentale et ne modifie pas la marche en jeu.");
      let raf=0,playing=false,previous=0,position=0,showWeapon=true;
      const base=rigLook(),look={...base,rings:[...(base.rings||[])]};
      function render(){
        if(!root.isConnected)return;delete status.dataset.ready;
        const a=cvs[0].getContext("2d"),b=cvs[1].getContext("2d"),walking=mode.value==="walk",phase=Number(frame.value)*Math.PI*2/60,k=Number(zoom.value)/RIG_K;
        for(const c of [a,b]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,480,520);}
        const old=merMotionTrace,segments=[];merMotionTrace=segments;
        try{
          a.save();try{drawRigHero(a,240,470,Number(facing.value),walking?phase:0,walking,k,look,{noWeapon:!showWeapon},walking?Number(weight.value)/100:0);}finally{a.restore();}
          b.drawImage(cvs[0],0,0);b.fillStyle="rgba(20,43,54,.40)";b.fillRect(0,0,480,520);b.lineWidth=2.5;b.lineCap="round";
          for(const s of segments){b.strokeStyle="#ffe28b";b.beginPath();b.moveTo(...s.a);b.lineTo(...s.b);b.stroke();for(const p of [s.a,s.b]){b.beginPath();b.arc(p[0],p[1],3.2,0,Math.PI*2);b.fillStyle="#46e7d5";b.fill();}}
          status.textContent="Image "+(Number(frame.value)+1)+"/60 · "+segments.length+" segments natifs";status.dataset.ready="1";status.dataset.segments=String(segments.length);
        }catch(e){status.textContent="Erreur de rendu : "+e.message;stop();}
        finally{merMotionTrace=old;}
      }
      function tick(now){if(!playing||!root.isConnected)return;if(previous)position=(position+Math.min(100,now-previous)*.06*Number(speed.value))%60;previous=now;frame.value=Math.floor(position);render();if(playing)raf=requestAnimationFrame(tick);}
      function stop(){playing=false;cancelAnimationFrame(raf);raf=0;previous=0;if(play)play.textContent="Lire";}
      const play=button("Lire",()=>{if(playing){stop();return;}playing=true;position=Number(frame.value);previous=0;play.textContent="Pause";raf=requestAnimationFrame(tick);});
      const step=n=>{stop();frame.value=(Number(frame.value)+n+60)%60;render();};
      button("Image −1",()=>step(-1));button("Image +1",()=>step(1));
      button("Arme",()=>{showWeapon=!showWeapon;render();});
      button("Fermer",()=>{stop();root.remove();});
      frame.oninput=()=>{stop();render();};zoom.oninput=weight.oninput=facing.onchange=mode.onchange=render;
      document.body.append(root);render();
    }
