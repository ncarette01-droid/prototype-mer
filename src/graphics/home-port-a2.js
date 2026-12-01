    // A2: a more crafted harbour, preserving the existing dock footprint and repair state.
    let merPortBefore=false,merPortPreviewStage=null;
    function paintHomePortWater(c,is,cx,cy,x0,x1,broken,stage){
      if(merPortBefore||islandPreviewLegacy||!is.home)return;
      const shore=cx+radiusAt(is,0),start=Math.max(x0,shore-8);
      c.save();try{
        const wash=c.createLinearGradient(0,cy-45,0,cy+45);
        wash.addColorStop(0,"rgba(125,217,207,0)");wash.addColorStop(.38,"rgba(125,217,207,.24)");wash.addColorStop(.54,"rgba(31,83,86,.19)");wash.addColorStop(1,"rgba(125,217,207,0)");
        c.fillStyle=wash;c.beginPath();c.ellipse((start+x1)/2,cy+3,(x1-start)/2+12,44,0,0,Math.PI*2);c.fill();
        for(const side of [-1,1]){
          c.strokeStyle="rgba(226,250,231,.42)";c.lineWidth=.85;c.lineCap="round";
          for(let x=start+9,i=0;x<x1-3;x+=14,i++){
            const y=cy+side*(20+4*Math.sin(i*1.8));c.beginPath();c.moveTo(x-3,y);c.quadraticCurveTo(x,y+side*1.8,x+6,y);c.stroke();
          }
        }
        // Soft sand approach beneath the deck; never changes the walkable area.
        const g=c.createRadialGradient(x0-8,cy,1,x0-8,cy,29);
        g.addColorStop(0,"rgba(197,159,99,.48)");g.addColorStop(1,"rgba(197,159,99,0)");c.fillStyle=g;c.fillRect(x0-37,cy-29,58,58);
      }finally{c.restore();}
    }
    function paintHomePortDetails(c,is,cx,cy,x0,x1,broken,stage){
      if(merPortBefore||islandPreviewLegacy||!is.home)return;
      c.save();try{
        c.lineCap="round";c.lineJoin="round";
        if(broken){
          // Weathered grain on existing boards only; no repair is simulated in the game.
          for(let x=x0;x<x1;x+=7){
            if(x>x0+22&&(!stage||Math.sin(x*2)>.15))continue;
            c.save();c.translate(x,cy);c.rotate(stage?0:.18*Math.sin(x));
            c.strokeStyle="rgba(76,51,36,.55)";c.lineWidth=.6;c.beginPath();c.moveTo(2,-7);c.quadraticCurveTo(3,-1,2,4);c.stroke();
            c.fillStyle="#594335";c.fillRect(1,-8,1,1);c.restore();
          }
          return;
        }
        // Longitudinal edge trim and subtle grain on existing deck.
        c.strokeStyle="#ead0a0";c.lineWidth=.8;c.beginPath();c.moveTo(x0+2,cy-9.7);c.lineTo(x1-2,cy-9.7);c.stroke();
        c.strokeStyle="#795035";c.lineWidth=.8;c.beginPath();c.moveTo(x0+2,cy+5.7);c.lineTo(x1-2,cy+5.7);c.stroke();
        for(let x=x0+4,i=0;x<x1-3;x+=7,i++){
          c.fillStyle="#765339";c.beginPath();c.arc(x,cy-7,.65,0,Math.PI*2);c.arc(x,cy+3,.65,0,Math.PI*2);c.fill();
          c.strokeStyle="rgba(244,215,166,.55)";c.lineWidth=.6;c.beginPath();c.moveTo(x-2,cy-5);c.quadraticCurveTo(x+Math.sin(i)*1.7,cy-1,x-1,cy+3);c.stroke();
        }
        // Rope lashings on the native posts, outside the central walking lane.
        for(let x=x0+6,i=0;x<x1-3;x+=22,i++){
          for(const side of [-1,1]){
            const y=cy+side*11;
            c.fillStyle="#805432";c.beginPath();c.ellipse(x,y,3.8,3.5,0,0,Math.PI*2);c.fill();
            c.fillStyle="#c69d69";c.beginPath();c.ellipse(x-.6,y-1.1,2.5,1.7,0,0,Math.PI*2);c.fill();
            c.strokeStyle="#ead3a2";c.lineWidth=.85;for(let j=0;j<2;j++){c.beginPath();c.moveTo(x-3,y+j*1.15);c.quadraticCurveTo(x,y+1.5+j*1.15,x+3,y+j*1.15);c.stroke();}
          }
        }
        // Painted iron cleats on the two outer edges of the existing deck.
        for(const x of [x1-9,x1-31])for(const side of [-1,1]){
          const y=cy+side*5;
          c.fillStyle="#454b48";c.fillRect(x-2,y-1,4,2);c.strokeStyle="#a5a9a0";c.lineWidth=.75;c.beginPath();c.moveTo(x-3,y-1);c.lineTo(x+3,y-1);c.stroke();
        }
      }finally{c.restore();}
    }
