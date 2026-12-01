    // Bounded cache and timing helpers. No save access and no per-frame DOM writes.
    function merBoundedCache(maxBytes,maxEntries){
      const map=new Map();let bytes=0,hits=0,misses=0,evictions=0;
      return {
        get(key){if(!map.has(key)){misses++;return undefined;}const item=map.get(key);map.delete(key);map.set(key,item);hits++;return item.value;},
        put(key,value,size){if(!Number.isFinite(size)||size<=0||size>maxBytes)return value;if(map.has(key)){bytes-=map.get(key).size;map.delete(key);}map.set(key,{value,size});bytes+=size;
          while(bytes>maxBytes||map.size>maxEntries){const k=map.keys().next().value;bytes-=map.get(k).size;map.delete(k);evictions++;}return value;},
        clear(){map.clear();bytes=0;},
        stats(){return {entries:map.size,estimatedBytes:bytes,maxBytes,maxEntries,hits,misses,evictions};}
      };
    }
    window.__merBoundedCache=merBoundedCache;
    const merPerf48=(()=>{
      const limit=180,work=new Float64Array(limit),intervals=new Float64Array(limit);let pos=0,n=0,prev=0,mode="initialisation",errors=0;
      const round=x=>Math.round(x*100)/100;
      function reset(next){if(mode!==next){mode=next;pos=n=prev=0;}}
      function record(now,elapsed,next,failed){reset(next);if(failed)errors++;if(next!=="jeu"){prev=0;return;}
        if(prev){const dt=now-prev;if(dt>0&&dt<250){work[pos]=elapsed;intervals[pos]=dt;pos=(pos+1)%limit;n=Math.min(limit,n+1);}}
        prev=now;
      }
      function snapshot(){const w=Array.from(work.slice(0,n)).sort((a,b)=>a-b),d=Array.from(intervals.slice(0,n)).sort((a,b)=>a-b);
        const avg=a=>a.reduce((s,v)=>s+v,0)/a.length,p95=a=>a[Math.ceil(a.length*.95)-1];
        return {mode,samples:n,fps:n?round(1000/avg(d)):null,frameIntervalP95Ms:n?round(p95(d)):null,cpuFrameMeanMs:n?round(avg(w)):null,cpuFrameP95Ms:n?round(p95(w)):null,framesOver33ms:d.filter(v=>v>33.33).length,errors};
      }
      return {record,reset,snapshot};
    })();
    window.__merPerf48=merPerf48;
    function openPerformanceLab(){
      if(document.getElementById("performanceLab"))return;
      const root=document.createElement("section");root.id="performanceLab";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;root.append(e);return e;};
      add("h2","Performances du moteur");add("p","Mesures CPU JavaScript et intervalle entre images. Les estimations de mémoire concernent les surfaces RGBA, pas la mémoire totale du navigateur.");
      const data=add("pre","");data.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55";
      function read(){
        const surfaces=islands.filter(i=>i.sprite).map(i=>i.sprite);
        const memory=surfaces.reduce((n,c)=>n+c.width*c.height*4,0);
        const report={version:"2.9.48",jeu:window.__merLastGameplayPerf||null,etat:merPerf48.snapshot().mode,resolution:{largeur:canvas.width,hauteur:canvas.height,DPR:Math.round(DPR*100)/100,maximum:MAXDPR},iles:{chargees:surfaces.length,total:islands.length,rgbaEstimeOctets:memory},atlas:window.__merAtlasStats?.()||null,comparateur:window.__islandInspectionStats||null};
        data.textContent=JSON.stringify(report,null,2);data.dataset.ready="1";return report;
      }
      const refresh=add("button","Actualiser");refresh.style.minHeight="44px";refresh.onclick=read;
      const close=add("button","Fermer");close.style.cssText="min-height:44px;margin-left:10px";close.onclick=()=>root.remove();
      document.body.append(root);read();
    }
