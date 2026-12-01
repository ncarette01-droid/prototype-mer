    // A3: detail pass on the existing village buildings; same sprite size and anchors.
    let merVillageBefore=false;
    function merVillageHouse(c,v){
      if(merVillageBefore)return;
      c.save();try{
        // Fine timber framing and coloured shutters; maintain the two roof silhouettes.
        for(const x of [-82,76]){
          const g=c.createLinearGradient(x,0,x+6,0);g.addColorStop(0,"#c49b68");g.addColorStop(1,"#70482e");c.fillStyle=g;c.fillRect(x,0,6,47);
          c.strokeStyle="#e0b47c";c.lineWidth=1.2;c.beginPath();c.moveTo(x+1,3);c.lineTo(x+1,43);c.stroke();
        }
        c.strokeStyle="#775033";c.lineWidth=4;c.beginPath();c.moveTo(-86,45);c.lineTo(86,45);c.stroke();
        c.strokeStyle="#d3ab73";c.lineWidth=1.4;c.beginPath();c.moveTo(-85,43);c.lineTo(85,43);c.stroke();
        for(const x of [-73,-31,23,65]){
          c.strokeStyle="rgba(241,219,179,.6)";c.lineWidth=1.2;for(let y=9;y<29;y+=5){c.beginPath();c.moveTo(x,y);c.lineTo(x+8,y+1);c.stroke();}
        }
        // A darker eave beneath the leaf roof, with individually bound bamboo ends.
        c.strokeStyle="#694e34";c.lineWidth=4;c.beginPath();c.moveTo(-111,-3);c.lineTo(111,-3);c.stroke();
        c.strokeStyle="#d7bb80";c.lineWidth=1.2;for(let x=-106;x<=106;x+=15){c.beginPath();c.moveTo(x,-5);c.lineTo(x+1,1);c.stroke();}
        // Distinct door finish and brass hinges.
        c.strokeStyle="#c5a06e";c.lineWidth=1.7;c.strokeRect(-14,7,28,40);
        c.fillStyle="#c9ac72";for(const y of [15,39])c.fillRect(-15,y,6,2.4);
      }finally{c.restore();}
    }
    function merVillageWell(c){
      if(merVillageBefore)return;
      c.save();try{
        c.strokeStyle="#d6c9ad";c.lineWidth=1.6;
        for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/8,x=Math.cos(a)*30,y=12+Math.sin(a)*12;c.beginPath();c.ellipse(x-1,y-1.6,4,1.3,0,Math.PI,2*Math.PI);c.stroke();}
        c.strokeStyle="#c4a16d";c.lineWidth=1.2;for(const x of [-30,30])for(const y of [-36,-29]){c.beginPath();c.moveTo(x-3,y);c.lineTo(x+3,y+1);c.stroke();}
        c.strokeStyle="#b6e0d9";c.lineWidth=1.3;c.beginPath();c.ellipse(-4,5,12,2.5,0,Math.PI,1.8*Math.PI);c.stroke();
      }finally{c.restore();}
    }
    function merVillageBench(c,lvl){
      if(merVillageBefore)return;
      c.save();try{
        c.strokeStyle="#e1bd8b";c.lineWidth=1.4;for(const y of [10,17,23]){c.beginPath();c.moveTo(-65,y);c.bezierCurveTo(-20,y-1,20,y+1,68,y);c.stroke();}
        c.fillStyle="#604b39";for(const x of [-62,-17,30,65])for(const y of [9,22]){c.beginPath();c.arc(x,y,1.9,0,Math.PI*2);c.fill();}
        if(lvl>=2){c.strokeStyle="#d9bd86";c.lineWidth=2;for(const x of [-94,94])for(const y of [-49,-42]){c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y+2);c.stroke();}}
      }finally{c.restore();}
    }
    function merVillageShop(c,X,Y){
      if(merVillageBefore)return;
      c.save();try{
        c.translate(X,Y);
        // Keep the doorway and stairs clear. A small nautical emblem marks the actual entrance.
        c.fillStyle="#365b58";c.strokeStyle="#543c2b";c.lineWidth=1.1;c.beginPath();c.roundRect(-9,-12,18,8,2);c.fill();c.stroke();
        c.strokeStyle="#f1d8a1";c.lineWidth=1.1;c.beginPath();c.arc(0,-10,1.2,0,Math.PI*2);c.moveTo(0,-8.8);c.lineTo(0,-5.7);c.moveTo(-3,-8);c.lineTo(3,-8);c.moveTo(-3,-7);c.quadraticCurveTo(0,-4,3,-7);c.stroke();
        for(const x of [-8,11]){c.fillStyle="#a17c49";c.fillRect(x,0,2,15);c.fillStyle="#d0aa70";c.fillRect(x,1,.65,13);}
        for(let i=0;i<3;i++){const y=17+i*3;c.strokeStyle="#dfba82";c.lineWidth=.6;c.beginPath();c.moveTo(-5-i*2,y);c.lineTo(9+i*2,y);c.stroke();}
      }finally{c.restore();}
    }
