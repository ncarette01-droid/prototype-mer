    // Surface-only identity pass, baked into each island sprite at generation.
    // No collision objects, loot, global RNG calls, or changes to island geometry.
    let merSurfaceBefore=false;
    const merBiomeSurfaces=Object.freeze([
      ["tropical","rgba(231,221,143,.23)","rgba(33,91,47,.23)","rgba(247,237,182,.42)"],
      ["mangrove","rgba(168,185,105,.24)","rgba(36,62,43,.32)","rgba(152,192,156,.42)"],
      ["glacial","rgba(255,255,255,.62)","rgba(82,142,180,.23)","rgba(139,201,228,.55)"],
      ["volcanic","rgba(178,132,107,.26)","rgba(33,26,38,.44)","rgba(220,162,100,.37)"],
      ["reef","rgba(255,251,228,.62)","rgba(170,139,112,.19)","rgba(217,142,160,.38)"],
      ["storm","rgba(159,180,185,.24)","rgba(28,48,55,.34)","rgba(177,208,211,.42)"],
      ["mist","rgba(232,237,218,.31)","rgba(69,92,87,.24)","rgba(205,220,207,.49)"],
      ["abyss","rgba(117,116,181,.25)","rgba(12,21,45,.35)","rgba(119,204,217,.42)"],
      ["cursed","rgba(192,180,137,.23)","rgba(54,56,46,.3)","rgba(169,158,118,.36)"]
    ].map(a=>Object.freeze(a)));
    function paintBiomeSurface(c,is,cx,cy,extent=.89){
      if(merSurfaceBefore||islandPreviewLegacy)return;
      const [kind,light,dark,accent]=merBiomeSurfaces[is.kind==="maudite"?8:is.b]||merBiomeSurfaces[0];
      let seed=(Math.abs(Math.floor(is.x*181+is.y*277))>>>0)||113;
      const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const n=Math.min(100,Math.max(28,Math.round(is.r*.34)));
      c.save();
      try{
        blob(c,is,cx,cy,extent);c.clip();
        // Broad, soft terrain relief without hiding existing paths or objects.
        for(let i=0;i<Math.min(18,Math.max(7,Math.round(is.r/23)));i++){
          const a=rand()*Math.PI*2,d=radiusAt(is,a)*extent*.78*Math.sqrt(rand()),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;
          const r=10+rand()*is.r*.15,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%3===0?light:dark);g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
        }
        // Characteristic ground motifs; strictly decorative.
        for(let i=0;i<n;i++){
          const a=rand()*Math.PI*2,d=radiusAt(is,a)*extent*.94*Math.sqrt(rand()),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,k=.7+rand()*2.2;
          c.save();c.translate(x,y);c.rotate(rand()*Math.PI*2);c.lineCap="round";c.lineJoin="round";c.lineWidth=.55;
          c.strokeStyle=i%3===0?accent:dark;c.fillStyle=light;
          if(kind==="glacial"||kind==="volcanic"||kind==="abyss"||kind==="cursed"){
            c.beginPath();c.moveTo(-3*k,0);c.lineTo(-.8*k,-1.2*k);c.lineTo(.9*k,.6*k);c.lineTo(3*k,-.6*k);
            if(i%3===0){c.moveTo(-.8*k,-1.2*k);c.lineTo(-.4*k,-3*k);}c.stroke();
            c.strokeStyle=light;c.beginPath();c.moveTo(-2.7*k,.65*k);c.lineTo(-.6*k,-.6*k);c.stroke();
          }else if(kind==="mangrove"||kind==="storm"||kind==="reef"){
            c.beginPath();c.ellipse(0,0,2.4*k,.85*k,0,0,Math.PI*2);c.fill();
            c.beginPath();c.ellipse(0,.35*k,3.3*k,1.3*k,0,.2,Math.PI*.9);c.stroke();
            if(i%4===0){c.strokeStyle=accent;c.beginPath();c.moveTo(-2*k,-.8*k);c.quadraticCurveTo(0,-1.8*k,2*k,-.8*k);c.stroke();}
          }else{
            c.beginPath();c.moveTo(-2.3*k,.2*k);c.quadraticCurveTo(-.4*k,-1.8*k,2.4*k,.2*k);c.stroke();
            c.strokeStyle=light;c.beginPath();c.moveTo(-1.6*k,.75*k);c.quadraticCurveTo(0,-.8*k,1.8*k,.7*k);c.stroke();
          }
          c.restore();
        }
      }finally{c.restore();}
    }
