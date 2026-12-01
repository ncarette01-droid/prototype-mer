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
