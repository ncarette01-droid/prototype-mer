    // A4.2b: transparent padding and a single, depth-sorted crown; world coordinates unchanged.
    function merA4bSprite(key,w,h,draw,outline){
      if(ST_SPR[key])return ST_SPR[key];
      const K=Math.max(1.5,Math.min(displayDesktop()?2.5:2,devicePixelRatio||1)),cv=document.createElement("canvas");
      cv.width=Math.ceil(w*K);cv.height=Math.ceil(h*K);const g=cv.getContext("2d");
      g.setTransform(K,0,0,K,cv.width/2,cv.height/2);draw(g);
      return ST_SPR[key]=outline?spriteOutline(cv,outline,.65*K):cv;
    }
    function merA4bTrunk(v,j,ancient){
      return merA4bSprite("homeTreeTrunkA4b|"+v+"|"+j+"|"+Number(ancient),60,80,g=>{
        const base=ancient?stTrunkAncien(v,j):stTrunk(v,j),H=j?50:40,bx=stBend(v,j);
        g.translate(0,26);g.lineJoin=g.lineCap="round";
        for(const side of [-1,1]){
          const bark=g.createLinearGradient(0,-7,side*10,3);bark.addColorStop(0,ancient?"#746044":"#ad8456");bark.addColorStop(1,"#68503a");
          g.fillStyle=bark;g.strokeStyle="#604731";g.lineWidth=.55;
          g.beginPath();g.moveTo(side*1.5,-8);g.quadraticCurveTo(side*3,-1,side*10,3);g.quadraticCurveTo(side*6,4,side*1,1);g.closePath();g.fill();g.stroke();
        }
        // Already outlined native trunk: never outline the composite again.
        g.drawImage(base,-22,-58,44,64);
        g.strokeStyle="rgba(235,208,161,.36)";g.lineWidth=.5;
        for(let k=1;k<7;k++){const u=k/7,px=2*u*(1-u)*bx*.08+u*u*bx,py=-H*u;g.beginPath();g.moveTo(px-1.6,py+1);g.quadraticCurveTo(px-.9,py+2.6,px+1.9,py+.5);g.stroke();}
      });
    }
    function merA4bCanopy(v,j,autumn,ancient){
      return merA4bSprite("homeTreeCanopyA4b|"+v+"|"+j+"|"+Number(autumn)+"|"+Number(ancient),112,104,g=>{
        const species=Math.floor(stRnd(v,j,301)*3),count=species===0?6:species===1?8:9;
        // The three depth bands are painted back to front, not layered over an older crown.
        const palette=autumn?[["#ad864d","#785a3b","#d3ae72"],["#c69c61","#876340","#ead19a"],["#d2ad71","#a17a4b","#efd8a4"]]:ancient?[["#467647","#254d34","#719757"],["#53894d","#315b37","#94b566"],["#77a65d","#437342","#b7cf87"]]:[["#51814a","#2b5b39","#82a960"],["#64994f","#397b46","#adcb77"],["#8fb86b","#518c4d","#c8dc94"]];
        for(let depth=0;depth<3;depth++){
          const n=depth===0?count:depth===1?4:3;
          for(let i=0;i<n;i++){
            const t=n===1?.5:i/(n-1),a=depth===0?-Math.PI+t*Math.PI:depth===1?(-2.87+t*2.85):(-.48+t*3.82);
            const L=(j?34:29)*(.84+stRnd(v,j,201)*.23+stRnd(v,j,i+depth*23+9)*.13)*(depth===0?1:depth===1?.91:.68)*(species===0?.85:1);
            const bend=4+stRnd(v,j,i+depth*31+92)*7,wide=species===0?6.7:species===1?5.7:4.7;
            const [mid,dark,light]=palette[depth];
            g.save();g.rotate(a+(stRnd(v,j,i+depth*17+81)-.5)*.19);
            const grad=g.createLinearGradient(0,-wide,0,wide+6);grad.addColorStop(0,light);grad.addColorStop(.52,mid);grad.addColorStop(1,dark);g.fillStyle=grad;
            if(species===0){
              g.beginPath();g.moveTo(0,0);g.bezierCurveTo(L*.22,-wide,L*.68,-wide,L,bend);g.bezierCurveTo(L*.75,bend*.56+wide,L*.3,wide,0,0);g.fill();
            }else{
              // Leaflets follow one central arc and shrink continuously towards its pointed tip.
              for(let k=1;k<=8;k++){
                const u=k/9,x=L*u,y=bend*u*u,w=wide*Math.pow(Math.sin(Math.PI*u),.85),tip=Math.min(L,L*(u+.19));
                for(const side of [-1,1]){
                  g.beginPath();g.moveTo(x-1,y);g.quadraticCurveTo(x+2,y+side*w*.8,tip,bend*(tip/L)**2+side*w*.74);g.quadraticCurveTo(x+2,y+side*1.4,x-1,y);g.fill();
                }
              }
              g.beginPath();g.moveTo(L*.77,bend*.59);g.quadraticCurveTo(L*.9,bend*.67,L,bend);g.quadraticCurveTo(L*.9,bend*1.02,L*.77,bend*.59);g.fill();
            }
            g.strokeStyle=light;g.lineWidth=.48;g.lineCap="round";g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.52,0,L*.97,bend*.96);g.stroke();
            g.restore();
          }
        }
        const heart=g.createRadialGradient(-1,-1,.3,0,0,6);heart.addColorStop(0,palette[2][2]);heart.addColorStop(1,palette[1][1]);g.fillStyle=heart;
        g.beginPath();g.ellipse(0,0,5.5,4.2,0,0,Math.PI*2);g.fill();
      },autumn?"#65523b":"#294b35");
    }
    function merA4bDrawTrunk(g,v,j,ancient,home){
      if(home)g.drawImage(merA4bTrunk(v,j,ancient),-30,-66,60,80);
      else g.drawImage(merA4TreeTrunk(v,j,ancient,false),-22,-58,44,64);
    }
    function merA4bDrawCanopy(g,v,j,autumn,ancient,home){
      if(home)g.drawImage(merA4bCanopy(v,j,autumn,ancient),-56,-52,112,104);
      else g.drawImage(merA4TreeCanopy(v,j,autumn,ancient,false),-42,-34,84,68);
    }
    window.__merHomeTreePreviewA4b=(v,j,ancient,enhanced,home=true)=>{
      if(!enhanced||!home)return window.__merHomeTreePreview(v,j,ancient,true,home);
      const cv=document.createElement("canvas");cv.width=480;cv.height=440;const g=cv.getContext("2d");
      // Same scale and anchor as 3.0.5; only the internal sprite surface changes.
      g.translate(240,360);g.scale(3.5,3.5);merA4bDrawTrunk(g,v,j,ancient,true);
      g.translate(stBend(v,j),-(j?50:40));merA4bDrawCanopy(g,v,j,false,ancient,true);return cv;
    };
    if(new URLSearchParams(location.search).get("test")==="1")window.__merA4bTreeBounds=()=>{
      function inspect(cv){const {width:w,height:h}=cv,a=cv.getContext("2d").getImageData(0,0,w,h).data;let minX=w,minY=h,maxX=-1,maxY=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(a[(y*w+x)*4+3]>0){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}}return {w,h,minX,minY,maxX,maxY,margin:Math.min(minX,minY,w-1-maxX,h-1-maxY),nonempty:maxX>=0};}
      const out=[];
      for(let v=0;v<4;v++)for(let j=0;j<2;j++)for(const ancient of [false,true])for(const autumn of [false,true]){
        out.push({v,j,ancient,autumn,trunk:inspect(merA4bTrunk(v,j,ancient)),canopy:inspect(merA4bCanopy(v,j,autumn,ancient))});
      }return out;
    };
