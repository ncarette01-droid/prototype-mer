    // A1: visual relief only, on the starting island. No collision or world generation changes.
    let merHomeReliefBefore=false;
    function paintHomeCoastalVolume(c,is,cx,cy){
      if(!is.home||merHomeReliefBefore||islandPreviewLegacy)return;
      const tau=Math.PI*2;
      function ring(a,k){const r=radiusAt(is,a);return [cx+Math.cos(a)*r*k,cy+Math.sin(a)*r*k];}
      function band(a0,a1,outer,inner,fill){
        c.beginPath();for(let i=0;i<=36;i++){const a=a0+(a1-a0)*i/36,p=ring(a,outer(a));i?c.lineTo(...p):c.moveTo(...p);}
        for(let i=36;i>=0;i--){const a=a0+(a1-a0)*i/36;c.lineTo(...ring(a,inner(a)));}
        c.closePath();c.fillStyle=fill;c.fill();
      }
      const wav=a=>.012*Math.sin(a*7+.9)+.008*Math.sin(a*13);
      c.save();try{
        // Respect the original walkable coastline. Different profiles give the impression of coves.
        const wet=c.createLinearGradient(cx-is.r,cy-is.r,cx+is.r,cy+is.r);
        wet.addColorStop(0,"rgba(145,112,65,.19)");wet.addColorStop(.45,"rgba(188,151,92,.07)");wet.addColorStop(1,"rgba(133,99,61,.28)");
        band(0,tau,a=>1.018,a=>.968+wav(a),wet);
        const dry=c.createLinearGradient(cx,cy-is.r,cx,cy+is.r);
        dry.addColorStop(0,"rgba(255,244,198,.34)");dry.addColorStop(.55,"rgba(250,229,174,.19)");dry.addColorStop(1,"rgba(214,171,103,.12)");
        band(0,tau,a=>.957+wav(a),a=>.806+.025*Math.sin(a*3+1),dry);
        // Long, feathered sand banks, away from the existing pier corridor.
        for(const [a0,a1] of [[.28,1.05],[1.35,2.18],[2.46,3.10],[3.32,4.14],[4.42,5.25],[5.47,5.92]]){
          const a=(a0+a1)/2,[x,y]=ring(a,.91),r=is.r*.14;
          const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba(255,247,205,.38)");g.addColorStop(.55,"rgba(255,240,191,.18)");g.addColorStop(1,"rgba(255,240,191,0)");
          band(a0,a1,v=>.964+wav(v),v=>.82+.025*Math.sin(v*3+1),g);
        }
      }finally{c.restore();}
    }
    function paintHomeTerrainVolume(c,is,cx,cy){
      if(!is.home||merHomeReliefBefore||islandPreviewLegacy)return;
      // Broad soft hill shading under vegetation; no new cliffs, steps or blocked passage.
      c.save();try{
        blob(c,is,cx,cy,.77,[5,is.x,4]);c.clip();
        const sectors=[[-2.63,.43,35,25],[-1.95,.49,33,24],[-.65,.43,28,21],[.98,.49,34,25],[2.16,.52,39,26],[2.91,.37,31,20]];
        for(const [a,f,rx,ry] of sectors){
          const d=radiusAt(is,a)*f,dx=Math.cos(a)*d,dy=Math.sin(a)*d;
          // The same protected zones as existing decor placement.
          if(!homeFree(dx,dy,15))continue;
          c.save();c.translate(cx+dx,cy+dy);c.scale(1,ry/rx);
          const shade=c.createRadialGradient(rx*.23,rx*.26,0,rx*.23,rx*.26,rx*1.25);
          shade.addColorStop(0,"rgba(34,75,47,.34)");shade.addColorStop(.6,"rgba(40,84,48,.15)");shade.addColorStop(1,"rgba(40,84,48,0)");c.fillStyle=shade;c.fillRect(-rx*1.5,-rx*1.5,rx*3,rx*3);
          const light=c.createRadialGradient(-rx*.28,-rx*.25,0,-rx*.28,-rx*.25,rx);
          light.addColorStop(0,"rgba(211,222,141,.36)");light.addColorStop(.5,"rgba(179,205,119,.19)");light.addColorStop(1,"rgba(179,205,119,0)");c.fillStyle=light;c.fillRect(-rx*1.5,-rx*1.5,rx*3,rx*3);
          c.restore();
        }
        // A gradual edge between grass and sand, not a blocking wall.
        const n=72;
        for(let i=0;i<n;i++){
          const a=i*Math.PI*2/n,r=radiusAt(is,a)*.735,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
          if(!homeFree(dx,dy,9))continue;
          const x=cx+dx,y=cy+dy,w=8+4*Math.sin(i*2.7)**2;
          const g=c.createRadialGradient(x,y,0,x,y,w);g.addColorStop(0,i%3?"rgba(45,99,53,.15)":"rgba(223,226,151,.21)");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(x-w,y-w,2*w,2*w);
        }
      }finally{c.restore();}
    }
