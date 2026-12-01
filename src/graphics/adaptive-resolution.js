    // Adaptive resolution: measure foreground play, not hidden tabs or menu throttling.
    function merCreateResolutionController(){
      let total=0,n=0,calm=0,discard=true,down=0,up=0,lastAvg=null,lastCap=null,lastCurrent=null;
      function reset(){total=n=calm=0;discard=true;lastAvg=null;}
      function sample(dt,active,current,cap){
        if(!active||!Number.isFinite(dt)||dt<=0||!Number.isFinite(current)||!Number.isFinite(cap)||cap<=0){reset();return current;}
        if(cap!==lastCap||current!==lastCurrent){reset();lastCap=cap;lastCurrent=current;}
        if(discard){discard=false;return current;}
        // Count real slow frames; cap individual stalls so one tab or OS interruption cannot dominate.
        total+=Math.min(.25,dt);n++;
        if(total<1.5)return current;
        lastAvg=total/n*1000;total=n=0;
        const floor=Math.min(1,cap);
        let next=current;
        if(lastAvg>25&&current>floor){next=Math.max(floor,current-.25);calm=0;down++;}
        else if(lastAvg<18.5&&current<cap){if(++calm>=4){next=Math.min(cap,current+.25);calm=0;up++;}}
        else calm=0;
        lastCurrent=next;return next;
      }
      return {sample,reset,stats:()=>({lastAvg,calm,down,up})};
    }
