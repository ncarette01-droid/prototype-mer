    // A4.1: home-only botanical finish, with no change to placement, RNG or collisions.
    let merHomeFloraBefore=false;
    function merHomeFloraEnabled(){return !!BUILD_IS?.home&&!merHomeFloraBefore&&!islandPreviewLegacy;}
    function merHomeGrass(c,x,y,s){
      c.save();try{
        c.translate(x,y);c.scale(s*.62,s*.62);
        c.fillStyle="rgba(34,66,34,.17)";c.beginPath();c.ellipse(0,1,9,2.4,0,0,Math.PI*2);c.fill();
        for(let i=0;i<9;i++){
          const a=(i-4)*2.5,H=7+5*Math.abs(Math.sin(x*.31+y*.17+i*2.1)),b=(i-4)*.7;
          const g=c.createLinearGradient(b,0,a,-H);g.addColorStop(0,"#315d37");g.addColorStop(.52,i%3?"#608b49":"#83a654");g.addColorStop(1,i%3?"#a8c270":"#d4d68b");
          c.fillStyle=g;c.beginPath();c.moveTo(b-1,0);c.bezierCurveTo(a*.1,-H*.42,a*.75,-H*.84,a,-H);c.quadraticCurveTo(a*.82,-H*.46,b+1,0);c.closePath();c.fill();
          c.strokeStyle="rgba(221,231,157,.36)";c.lineWidth=.34;c.beginPath();c.moveTo(b,-.7);c.quadraticCurveTo(a*.4,-H*.63,a*.91,-H*.91);c.stroke();
        }
      }finally{c.restore();}
    }
    function merHomeFern(c,x,y,s){
      c.save();try{
        c.translate(x,y);c.scale(s,s);
        c.fillStyle="rgba(27,65,41,.19)";c.beginPath();c.ellipse(0,1,7.5,2.8,0,0,Math.PI*2);c.fill();
        for(let j=0;j<7;j++){
          c.save();try{
            c.rotate((j-3)*.38);const H=12+4*Math.sin(x+y+j*2),curve=(j-3)*.3;
            for(let k=1;k<7;k++){
              const u=k/7,w=5*Math.sin(Math.PI*u),bx=curve*u*u,by=-H*u;
              for(const side of [-1,1]){
                const tx=bx+side*w*1.3,ty=by-4.4;
                const g=c.createLinearGradient(bx,by,tx,ty);g.addColorStop(0,"#3d7041");g.addColorStop(.58,k%2?"#78a95d":"#90b76c");g.addColorStop(1,"#b8cd84");
                c.fillStyle=g;c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+side*w,by-1.6,tx,ty);c.quadraticCurveTo(bx+side*w*.32,by-4,bx,by-1);c.closePath();c.fill();
              }
            }
            c.strokeStyle="#527e42";c.lineWidth=.65;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(0,-H*.56,curve,-H);c.stroke();
            c.strokeStyle="rgba(214,228,151,.55)";c.lineWidth=.25;c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(0,-H*.6,curve,-H+.7);c.stroke();
          }finally{c.restore();}
        }
      }finally{c.restore();}
    }
    function merHomeBushHighlights(c){
      c.save();try{
        for(let i=0;i<9;i++){
          const x=-12+(i%5)*5.5,y=-14+Math.floor(i/5)*7+Math.sin(i*2.3)*2.2;
          const g=c.createLinearGradient(x-2,y-2,x+2,y+2);g.addColorStop(0,"rgba(181,205,119,.44)");g.addColorStop(1,"rgba(57,105,56,.15)");
          c.fillStyle=g;c.beginPath();c.moveTo(x-3,y+1);c.quadraticCurveTo(x-1,y-4,x+3,y-2);c.quadraticCurveTo(x+2,y+2,x-3,y+1);c.fill();
        }
      }finally{c.restore();}
    }
    function merHomeLeafGradient(c,L,s,i){
      const g=c.createLinearGradient(L*.1,-5*s,L*.6,5*s);
      g.addColorStop(0,i%2?"#8cb975":"#aad08a");g.addColorStop(.44,i%2?"#488c52":"#559e5d");g.addColorStop(1,"#285b3c");return g;
    }
    function merHomeLeafVeins(c,L,s){
      c.save();try{
        c.strokeStyle="rgba(203,228,153,.48)";c.lineWidth=.45*s;c.lineCap="round";
        for(let j=1;j<=4;j++){const u=j/5,px=L*u,w=Math.sin(Math.PI*u)*3.2*s;
          c.beginPath();c.moveTo(px,0);c.quadraticCurveTo(px+L*.08,-w*.75,px+L*.16,-w);c.moveTo(px,0);c.quadraticCurveTo(px+L*.08,w*.75,px+L*.16,w);c.stroke();}
      }finally{c.restore();}
    }
