
    // Shared concept-rendering kernel. Pure helpers and explicit Canvas ownership.
    const merConceptCore=(()=>{
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      const bounded=(n,a,b,d)=>Number.isFinite(n)?clamp(n,a,b):d;
      const shade=(hex,k)=>"#"+[1,3,5].map(i=>Math.round(clamp(parseInt(hex.slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,"0")).join("");
      const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      function isolated(g,fn){g.save();try{return fn(g);}finally{g.restore();}}
      function order(items){return [...items].sort((a,b)=>a.plane-b.plane||a.y-b.y||a.id-b.id);}
      function gradient(g,x0,y0,x1,y1,col){const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,shade(col,1.17));gr.addColorStop(.52,col);gr.addColorStop(1,shade(col,.74));return gr;}
      function bounds(g,w,h){const a=g.getImageData(0,0,w,h).data;let l=w,t=h,r=-1,b=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>0){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}return r<l?null:{l,t,r,b,w:r-l+1,h:b-t+1,clipped:l<2||t<2||r>w-3||b>h-3};}
      function clock(){let phase=0,previous=null,weight=0;return {reset(){phase=0;previous=null;weight=0;},step(now,active,speed=1){const dt=previous===null?0:clamp(now-previous,0,100);previous=now;weight+=(Number(active)-weight)*(1-Math.exp(-dt/130));phase=(phase+dt*.006*bounded(speed,.25,2,1)*weight)%(Math.PI*2);return {phase,weight,dt};}};}
      const components=Object.freeze([
        {id:"anatomy.stalker",category:"Anatomie",name:"Quadrupède",kind:"creature",schema:"mer-anatomy-concept-1",params:{family:"stalker"}},
        {id:"anatomy.shell",category:"Anatomie",name:"Crustacé",kind:"creature",schema:"mer-anatomy-concept-1",params:{family:"shell",armor:"shell"}},
        {id:"anatomy.beetle",category:"Anatomie",name:"Insecte",kind:"creature",schema:"mer-anatomy-concept-1",params:{family:"beetle",armor:"plates"}},
        ...["palm","banana","mangrove","conifer","dragon"].map(id=>({id:"botany."+id,category:"Végétation",name:id,kind:"decor",schema:"mer-botany-concept-1",params:{family:id}})),
        ...["cottage","stilt","shop","ruin","temple"].map(id=>({id:"architecture."+id,category:"Architecture",name:id,kind:"decor",schema:"mer-architecture-concept-1",params:{family:id}}))
      ].map(x=>Object.freeze({...x,params:Object.freeze(x.params)})));
      return Object.freeze({clamp,bounded,shade,rng,isolated,order,gradient,bounds,clock,components});
    })();
