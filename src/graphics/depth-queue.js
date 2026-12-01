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
