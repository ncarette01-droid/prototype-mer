    // A4.2: native side-view tree details; the same footprint and existing growth/harvest state.
    function merA4TreeTrunk(v,j,ancient,home){
      const base=ancient?stTrunkAncien(v,j):stTrunk(v,j);
      if(!home)return base;
      return stSpr("stTA4|"+v+"|"+j+"|"+Number(ancient),44,64,()=>{
        const g=ctx,H=j?50:40,bx=stBend(v,j);g.save();try{
          g.translate(0,26);g.lineJoin=g.lineCap="round";
          // Root silhouettes hug the existing foot and never create a new obstacle.
          for(const side of [-1,1]){
            const bark=g.createLinearGradient(0,-7,side*8,2);bark.addColorStop(0,ancient?"#6e5639":"#a77b4d");bark.addColorStop(1,"#63472f");
            g.fillStyle=bark;g.beginPath();g.moveTo(side*1.5,-8);g.quadraticCurveTo(side*3,-1,side*9,2);g.quadraticCurveTo(side*6,3,side*2,1);g.closePath();g.fill();
          }
          g.drawImage(base,-22,-58,44,64);
          g.strokeStyle="rgba(235,208,161,.45)";g.lineWidth=.6;
          for(let k=1;k<7;k++){const u=k/7,px=2*u*(1-u)*bx*.08+u*u*bx,py=-H*u;g.beginPath();g.moveTo(px-1.6,py+1);g.quadraticCurveTo(px-.9,py+2.6,px+1.9,py+.5);g.stroke();}
        }finally{g.restore();}
      });
    }
    function merA4TreeCanopy(v,j,autumn,ancient,home){
      const base=ancient?stCanopyGold(v,j,autumn):stCanopy(v,j,autumn);
      if(!home)return base;
      return stSpr("stCA4|"+v+"|"+j+"|"+Number(autumn)+"|"+Number(ancient),84,68,()=>{
        const g=ctx;g.drawImage(base,-42,-34,84,68);
        const species=Math.floor(stRnd(v,j,301)*3),count=species===0?5:species===1?8:11;
        for(let i=0;i<count;i++){
          const a=-Math.PI+i/(count-1)*Math.PI+(stRnd(v,j,i+81)-.5)*.24;
          const L=(j?34:29)*(.73+stRnd(v,j,201)*.32+stRnd(v,j,i+9)*.18)*(species===0?.78:.91);
          const bend=5+stRnd(v,j,i+92)*10;g.save();try{
            g.rotate(a);
            // Broad curved fronds and finely tapered leaflet accents, baked once.
            const tint=g.createLinearGradient(0,-7,0,9);
            tint.addColorStop(0,autumn?"#dcb578":ancient?"#789c54":"#bad982");
            tint.addColorStop(.55,autumn?"#ad854e":ancient?"#477944":"#579d59");
            tint.addColorStop(1,autumn?"#776039":"#2d6542");
            g.fillStyle=tint;
            if(species===0){
              g.beginPath();g.moveTo(1,0);g.bezierCurveTo(L*.24,-7,L*.72,-8,L,bend);g.bezierCurveTo(L*.74,5,L*.37,7,1,0);g.fill();
              g.strokeStyle=autumn?"#ead2a1":"#bfd591";g.lineWidth=.5;
              for(let k=2;k<6;k++){const u=k/7,x=L*u,y=bend*u*u;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2,y-2,x+4,y-4);g.stroke();}
            }else{
              for(let k=1;k<=7;k++){const u=k/8,x=L*u,y=bend*u*u,w=(species===1?6.6:4.7)*Math.sin(Math.PI*u)+.7;
                for(const side of [-1,1]){g.beginPath();g.moveTo(x-1,y);g.quadraticCurveTo(x+2,y+side*w*.7,x+L*.14,y+side*w);g.quadraticCurveTo(x+2,y+side*1.4,x-1,y);g.fill();}
              }
            }
            g.strokeStyle=autumn?"#dec18b":ancient?"#91b369":"#b3d185";g.lineWidth=.65;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.55,-.4,L,bend);g.stroke();
          }finally{g.restore();}
        }
      });
    }
    function merA4TreeWind(sw,ph,home){
      return home&&!ecoMode?sw+Math.sin(gameTime*.83+ph*.6)*.012:sw;
    }
    // Same cached parts as the production renderer, without changing tree state.
    window.__merHomeTreePreview=(v,j,ancient,enhanced,home=true)=>{
      const cv=document.createElement("canvas");cv.width=480;cv.height=440;const g=cv.getContext("2d");
      const k=3.5,H=j?50:40,bx=stBend(v,j);
      g.translate(240,360);g.scale(k,k);
      g.drawImage(merA4TreeTrunk(v,j,ancient,home&&enhanced),-22,-58,44,64);
      g.translate(bx,-H);g.drawImage(merA4TreeCanopy(v,j,false,ancient,home&&enhanced),-42,-34,84,68);
      return cv;
    };
