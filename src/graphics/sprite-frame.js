    // Shared sprite geometry: padding is measured in world units, not a scale change.
    const merSpriteFrame=(w,h,pad=0)=>{
      if(![w,h,pad].every(Number.isFinite)||w<=0||h<=0||pad<0)throw Error("Invalid sprite frame");
      return {w:w+2*pad,h:h+2*pad,x:-w/2-pad,y:-h/2-pad,pad};
    };
    function merDrawFramedSprite(g,cv,x,y,w,h,pad=0){
      const f=merSpriteFrame(w,h,pad);g.drawImage(cv,x+f.x,y+f.y,f.w,f.h);
    }
    const MER_BUILDING_PAD=8;
