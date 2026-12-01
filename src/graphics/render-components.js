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
