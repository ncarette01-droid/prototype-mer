
    // Shared concept-rendering kernel. Pure helpers and explicit Canvas ownership.
    const merConceptCore=(()=>{
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      const bounded=(n,a,b,d)=>Number.isFinite(n)?clamp(n,a,b):d;
      const shade=(hex,k)=>"#"+[1,3,5].map(i=>Math.round(clamp(parseInt(hex.slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,"0")).join("");
      const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      function isolated(g,fn){g.save();try{return fn(g);}finally{g.restore();}}
      function order(items){return [...items].sort((a,b)=>a.plane-b.plane||a.y-b.y||a.id-b.id);}
      function gradient(g,x0,y0,x1,y1,col,high=1.17,mid=.52,low=.74){const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,shade(col,high));gr.addColorStop(mid,col);gr.addColorStop(1,shade(col,low));return gr;}
      // Proposed common silhouette sizes, not measurements of world geometry.
      function targetHeight(kind,h=90){return h*({creature:.8,botany:2.1,architecture:2.2}[kind]||1);}
      function silhouetteScale(kind,bounds,pixelsPerUnit=2,h=90){if(!bounds||bounds.clipped||!Number.isFinite(bounds.h)||bounds.h<=0)throw Error("Silhouette de référence invalide");return targetHeight(kind,h)*pixelsPerUnit/bounds.h;}
      function bounds(g,w,h){const a=g.getImageData(0,0,w,h).data;let l=w,t=h,r=-1,b=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>0){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}return r<l?null:{l,t,r,b,w:r-l+1,h:b-t+1,clipped:l<2||t<2||r>w-3||b>h-3};}
      function clock(){let phase=0,previous=null,weight=0;return {reset(){phase=0;previous=null;weight=0;},step(now,active,speed=1){const dt=previous===null?0:clamp(now-previous,0,100);previous=now;weight+=(Number(active)-weight)*(1-Math.exp(-dt/130));phase=(phase+dt*.006*bounded(speed,.25,2,1)*weight)%(Math.PI*2);return {phase,weight,dt};}};}
      // Rate gate for animated previews, not the live game loop.
      function frameGate(fps=15){
        const normal=1000/bounded(fps,5,30,15);let interval=normal,last=-Infinity,mean=0,frames=0,skips=0;
        return {reset(){last=-Infinity;},allow(now,active){if(!active||now-last>=interval-1){last=now;return true;}skips++;return false;},
          record(ms){const n=bounded(ms,0,500,0);mean=frames?mean*.85+n*.15:n;frames++;interval=Math.max(normal,Math.min(200,mean*2.5));},
          stats(){return {frames,skips,meanMs:Math.round(mean*100)/100,targetFps:Math.round(1000/interval*10)/10};}};
      }
      // Small, owned LRU. Eviction and disposal must release canvas backing stores.
      function ownedCache(limit=6,dispose=()=>{}){
        const map=new Map(),cap=Math.round(bounded(limit,1,16,6));let hits=0,misses=0;
        return {get(key,make){if(map.has(key)){const value=map.get(key);map.delete(key);map.set(key,value);hits++;return value;}
          misses++;const value=make();map.set(key,value);while(map.size>cap){const k=map.keys().next().value;dispose(map.get(k));map.delete(k);}return value;},
          clear(){for(const v of map.values())dispose(v);map.clear();},stats(){return {entries:map.size,limit:cap,hits,misses};}};
      }
      // Surface-only finish on original RGBA pixels. RGB changes, exact alpha preserved.
      // Color gates keep dark outlines, shadows and unrelated parts largely intact.
      const surfaceProfiles=Object.freeze({palm:"Bois et feuillage",rock:"Pierre érodée",house:"Bois et toiture"});
      function surfaceFinish(image,id,amount=.65){
        if(!Object.hasOwn(surfaceProfiles,id))throw Error("Finition inconnue");
        const a=image.data,w=image.width,h=image.height,strength=bounded(amount,0,1,.65);
        if(!strength)return {changed:0,foliage:0,wood:0,stone:0};
        const stats={changed:0,foliage:0,wood:0,stone:0};
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
          const i=(y*w+x)*4;if(a[i+3]<230||a[i-1]<230||a[i+7]<230||a[i-w*4+3]<230||a[i+w*4+3]<230)continue;
          const r=a[i],g=a[i+1],b=a[i+2],l=r*.2126+g*.7152+b*.0722;
          const mid=clamp((l-42)/55,0,1)*clamp((242-l)/55,0,1);
          if(mid<=0)continue;
          const green=g>r*1.08&&g>b*1.1,wood=r>g*1.06&&g>b*1.06;
          const hash=(Math.imul(x+17,374761393)^Math.imul(y+11,668265263))>>>0;
          const grain=(((hash^(hash>>>13))>>>0)%1024/1023-.5);
          let value=0,tint=[0,0,0];
          if(id==="palm"&&green){value=grain*3+Math.sin(x*.061+y*.044)*2.6+Math.sin(y*.19-x*.07)*1.4;tint=[2,4,0];stats.foliage++;}
          else if((id==="palm"||id==="house")&&wood){
            const u=id==="palm"?x:y,v=id==="palm"?y:x;
            value=Math.sin(u*.32+Math.sin(v*.05)*1.5)*2.8+Math.sin(u*.075+v*.025)*3+grain*3;tint=[3,1,-1];stats.wood++;
          }else if(id==="rock"&&Math.max(r,g,b)-Math.min(r,g,b)<72){
            value=Math.sin(x*.105-y*.11+Math.sin(y*.064)*1.2)*3.2+Math.sin(y*.071+x*.025)*4.1+grain*4;
            tint=[1,1.3,-1.2];stats.stone++;
          }else continue;
          const f=strength*mid;
          for(let c=0;c<3;c++)a[i+c]=clamp(Math.round(a[i+c]+f*(value+tint[c])),0,255);
          if(a[i]!==r||a[i+1]!==g||a[i+2]!==b)stats.changed++;
        }
        return stats;
      }
      // Reusable preview light: preserve alpha, dark outlines and antialiased edges.
      const lightProfiles=Object.freeze({
        daylight:Object.freeze({name:"Lumière tropicale",dx:7,dy:3,shadow:.29,low:[-2,0,3],high:[4,3,-1]}),
        evening:Object.freeze({name:"Lumière de fin de journée",dx:13,dy:5,shadow:.35,low:[-5,-3,4],high:[9,4,-4]})
      });
      function harmonize(image,profile="daylight",amount=.65){
        const p=lightProfiles[profile];if(!Object.hasOwn(lightProfiles,profile))throw Error("Éclairage inconnu");
        const a=image.data,w=image.width,h=image.height,t=bounded(amount,0,1,.65);let changed=0;
        if(!t)return changed;
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
          const i=(y*w+x)*4;if(a[i+3]<245||a[i-1]<245||a[i+7]<245||a[i-w*4+3]<245||a[i+w*4+3]<245)continue;
          const l=a[i]*.2126+a[i+1]*.7152+a[i+2]*.0722;
          const gate=clamp((l-45)/65,0,1)*clamp((248-l)/50,0,1);
          if(!gate)continue;
          const mix=clamp((l-65)/135,0,1);let diff=false;
          for(let k=0;k<3;k++){const next=clamp(Math.round(a[i+k]+(p.low[k]*(1-mix)+p.high[k]*mix)*gate*t),0,255);if(next!==a[i+k])diff=true;a[i+k]=next;}
          if(diff)changed++;
        }
        return changed;
      }
      // Deterministic decorative ground geometry with a protected front access lane.
      // Scene/world adapters can reuse this layout without consuming world RNG.
      function foundationLayout(rx,ry,seed=1){
        rx=bounded(rx,15,90,30);ry=bounded(ry,4,36,12);
        const random=rng(seed>>>0),lane=Math.max(9,rx*.33),details=[];
        for(let i=0;i<18;i++){
          const side=i%2?1:-1,x=side*(lane+5+random()*Math.max(1,rx-lane-4)),y=(random()*.85-.35)*ry;
          const kind=i<10?"stone":"grass",size=kind==="stone"?1+random()*1.7:1.6+random()*2;
          details.push({x,y,kind,size});
        }
        const outline=Array.from({length:28},(_,i)=>{const a=i/28*Math.PI*2,k=1+.07*Math.sin(a*3+seed%9)+.035*Math.cos(a*5);return [Math.cos(a)*rx*k,Math.sin(a)*ry*k];});
        return {rx,ry,lane,outline,details};
      }
      // Bounded ambient motion from the live game's weather; no random or state writes.
      function ambientBend(time,wind,angle,offset=0,reduced=false){
        if(reduced)return 0;
        const t=Math.floor((Number.isFinite(time)?time:0)*15)/15;
        const f=bounded(wind,0,2,0),a=Number.isFinite(angle)?angle:0;
        return clamp((Math.cos(a)*.95+Math.sin(t*1.35+offset)*.65)*f,-2.8,2.8);
      }
      const components=Object.freeze([
        {id:"anatomy.stalker",category:"Anatomie",name:"Quadrupède",kind:"creature",schema:"mer-anatomy-concept-1",params:{family:"stalker"}},
        {id:"anatomy.shell",category:"Anatomie",name:"Crustacé",kind:"creature",schema:"mer-anatomy-concept-1",params:{family:"shell",armor:"shell"}},
        {id:"anatomy.beetle",category:"Anatomie",name:"Insecte",kind:"creature",schema:"mer-anatomy-concept-1",params:{family:"beetle",armor:"plates"}},
        ...["palm","banana","mangrove","conifer","dragon"].map(id=>({id:"botany."+id,category:"Végétation",name:id,kind:"decor",schema:"mer-botany-concept-1",params:{family:id}})),
        ...["cottage","stilt","shop","ruin","temple"].map(id=>({id:"architecture."+id,category:"Architecture",name:id,kind:"decor",schema:"mer-architecture-concept-1",params:{family:id}}))
      ].map(x=>Object.freeze({...x,params:Object.freeze(x.params)})));
      return Object.freeze({clamp,bounded,shade,rng,isolated,order,gradient,targetHeight,silhouetteScale,bounds,clock,frameGate,ownedCache,surfaceProfiles,surfaceFinish,lightProfiles,harmonize,foundationLayout,ambientBend,components});
    })();

    // Folded, tapered frond geometry; identical anchor and outer extent budget.
    // Preview only, independent of the live tree cache keys.
    function merFoldedFrond(g,L,bend,wide,species,mid,dark,light,strength){
      const curve=u=>bend*u*u-(3.5*strength)*Math.sin(Math.PI*u);
      const width=u=>wide*Math.pow(Math.sin(Math.PI*u),.8);
      const edge=(u,side)=>[L*u,curve(u)+side*width(u)];
      function ribbon(side){
        g.beginPath();g.moveTo(0,0);
        for(let i=1;i<=16;i++)g.lineTo(...edge(i/16,side));
        for(let i=16;i>=0;i--)g.lineTo(L*i/16,curve(i/16));g.closePath();
        g.fillStyle=merConceptCore.gradient(g,0,-wide,L*.5,wide,side<0?light:mid,1.08,.48,.68);g.fill();
      }
      if(species===0){
        ribbon(-1);ribbon(1);
        for(let i=1;i<8;i++){const u=i/9,x=L*u,y=curve(u),tip=Math.min(.98,u+.11);for(const side of [-1,1]){
          const [tx,ty]=edge(tip,side);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(tx-x)*.6,y+(ty-y)*.35,tx,ty);g.strokeStyle=side<0?"rgba(232,239,178,.32)":"rgba(32,77,43,.38)";g.lineWidth=.35;g.stroke();
        }}
      }else{
        for(let k=1;k<=10;k++){const u=k/11,x=L*u,y=curve(u),tip=Math.min(1,u+.17),tx=L*tip,w=width(u);
          for(const side of [-1,1]){
            const ty=curve(tip)+side*w*(side<0?.85:.78);
            g.fillStyle=merConceptCore.gradient(g,x,y,tx,ty,side<0?light:mid,.78,.45,1.06);
            g.beginPath();g.moveTo(x-.6,y);g.quadraticCurveTo(x+2.6,y+side*w*.7,tx,ty);g.quadraticCurveTo(x+2,y+side*1.1,x-.6,y);g.fill();
          }
        }
        g.fillStyle=mid;g.beginPath();g.moveTo(L*.81,curve(.81));g.quadraticCurveTo(L*.93,curve(.91)-1.4,L,bend);g.quadraticCurveTo(L*.94,curve(.94)+1.2,L*.81,curve(.81));g.fill();
      }
      g.strokeStyle=dark;g.lineWidth=.95;g.lineCap="round";g.beginPath();g.moveTo(0,0);for(let i=1;i<=20;i++)g.lineTo(L*i/20,curve(i/20));g.stroke();
      g.strokeStyle=light;g.lineWidth=.43;g.stroke();
    }

    // Native preview bridge: callers live in distinct engine scopes.
    if(typeof window!=="undefined"){
      window.__merFoldedFrond=merFoldedFrond;
      window.__merConceptBounds=merConceptCore.bounds;
      window.__merPreviewLighting=Object.freeze({profiles:merConceptCore.lightProfiles,harmonize:merConceptCore.harmonize,cache:merConceptCore.ownedCache,foundation:merConceptCore.foundationLayout,bend:merConceptCore.ambientBend});
    }
