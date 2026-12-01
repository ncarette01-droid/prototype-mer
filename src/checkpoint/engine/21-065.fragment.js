      function leg(sign) {
        let hip = sign * 2.05 * width;
        let foot = sign * 2.35 * front * L.width + sign * swing * (3.8 * side + .45 * front);
        let yf = -.6 - Math.max(0, -sign * swing) * 1.55;
        let knee = (hip + foot) / 2 + side * (upright ? .28 : .65), kneeY = -6.9, roll = 0;
        if (walking) {
          const cycle = ((phase / (Math.PI * 2) + (sign < 0 ? .5 : 0)) % 1 + 1) % 1;
          const stance = .64, travel = HERO_STRIDE / ((gaitWeight !== null ? scale : ADVENTURER_SCALE) * RIG_K * 2);
          const u = Math.max(0, (cycle - stance) / (1 - stance));
          // Pendant l'appui, la semelle recule de la distance parcourue par le bassin.
          const advance = travel * (stance / 2 - cycle + u*u*(3 - 2*u));
          hip = hip * (1 - .60 * Math.abs(side) * weight) + shift;
          foot = sign * 2.35 * front * L.width + weight * (advance * side + sign * .58 * Math.abs(side));
          // Vue de face : appui franc au milieu du pas, perspective raccourcie
          // aux extrémités pour éviter d'étirer les tibias vers la caméra.
          const depth = advance * V.c;
          const excess = Math.max(0, Math.abs(depth) - 2);
          const groundY = Math.sign(depth) * (Math.min(2, Math.abs(depth)) + excess / (1 + .65 * excess));
          yf = -.6 + weight * (groundY - Math.sin(Math.PI * u)**1.55 * 2.35 + sign * .72 * side);
          const dy = yf - 2.9 - (-12.3 + lift), dx = foot - hip;
          const length = Math.max(.01, Math.hypot(dx, dy));
          const bend = .50 * Math.sqrt(Math.max(.12, 6.6 * 6.6 - length * length / 4));
          knee = (hip + foot) / 2 + side * bend * dy / length;
          kneeY = (-12.3 + lift + yf - 2.9) / 2 - side * bend * dx / length;
          knee += (1 - weight) * ((hip + foot) / 2 + side * .65 - knee);
          kneeY += (1 - weight) * (-6.9 - kneeY);
          roll = weight * side * (cycle < stance
            ? -.17 * Math.max(0, 1 - cycle / .12) + .48 * Math.max(0, (cycle - .42) / .20)**1.4
            : .48 * (1 - u) - .17 * u);
        }
        const posedFoot=opts?.feet?.[sign<0?0:1];
        if (posedFoot) {
          hip=sign*.55;foot=posedFoot.x*.5;yf=posedFoot.y*.5;
          const joint=originJoint({x:hip,y:-12.35+lift},{x:foot,y:yf-2.85},6.5,5.3,-1);
          knee=joint.x;kneeY=joint.y;
        }
        const far=sign*side<0;
        const ankleX=foot+1.58*Math.sin(roll), heel=yf-2.84*Math.max(0,Math.sin(roll)*Math.sign(side));
        const ankleY=heel-1.58*Math.cos(roll);
        if(walking) {
          const dx=ankleX-hip,dy=ankleY-(-12.76+lift),d=Math.max(.01,Math.hypot(dx,dy));
          const bend=Math.sqrt(Math.max(.02,6.24**2-d*d/4));
          knee=(hip+ankleX)/2+side*bend*dy/d;
          kneeY=(-12.76+lift+ankleY)/2-side*bend*dx/d;
        }
        if(merMotionTrace){merMotionSegment(c,"thigh",hip,-12.76+lift,knee,kneeY);merMotionSegment(c,"shin",knee,kneeY,ankleX,ankleY);}
        const dx=ankleX-knee,dy=ankleY-kneeY,n=Math.max(.01,Math.hypot(dx,dy));
        c.save();c.translate(knee,kneeY);c.rotate(Math.atan2(dy,dx)-Math.PI/2);
        shape([[-1.16,0],[-1.42,.43*n],[-.98,n],[.93,n],[1.3,.42*n],[1.16,0]],
          L.baseShoes?fabric("#795238","#ad8055","#39291e",-1.5,1.5):L.boots||skin,.45);
        if(L.baseShoes){
          shape([[-1.32,n*.46],[1.16,n*.62],[1.1,n*.73],[-1.30,n*.55]],"#704d2e",0);
          shape([[1.18,n*.60],[-1.10,n*.84],[-1.14,n*.75],[1.22,n*.51]],"#704d2e",0);
        }
        if(L.baseShoes){c.save();c.globalAlpha=detail;line([[-1.03,n*.2],[-.83,n*.82]],'#bc9167',.14);for(let j=0;j<3;j++){const yy=n*(.28+j*.15);line([[-.62,yy],[.66,yy+.24]],'#35271e',.23);line([[-.62,yy-.12],[.66,yy+.12]],'#b99a72',.09);}c.restore();}
        c.restore();
        const cuffX=knee+.43*dx,cuffY=kneeY+.43*dy,normalX=dy/n,normalY=-dx/n;
        c.beginPath();c.moveTo(hip-1.58,-13.35+lift);
        c.quadraticCurveTo(knee-1.58,kneeY,cuffX-1.40*normalX,cuffY-1.40*normalY);
        c.quadraticCurveTo(cuffX,cuffY+.48,cuffX+1.46*normalX,cuffY+1.46*normalY);
        c.quadraticCurveTo(knee+1.62,kneeY,hip+1.62,-13.35+lift);
        c.closePath();c.fillStyle=L.basePants?fabric(opts?.cinematic?(far?'#39434d':'#505e6a'):(far?'#514338':'#71604b'),opts?.cinematic?'#82909a':(far?'#70604b':'#9a8668'),opts?.cinematic?'#29323a':'#392e26',hip-2,hip+2):L.pants||skin;c.fill();
        if(L.basePants){c.save();c.clip();c.globalAlpha=detail*.65;for(let j=0;j<4;j++){let t=.2+j*.19,px=hip+(knee-hip)*t,py=-13.1+lift+(kneeY+13.1-lift)*t;line([[px-1.6,py],[px-.4,py+.32],[px+.8,py+.05]],'#3e332a',.20);line([[px-1.5,py-.17],[px-.4,py+.13],[px+.65,py-.12]],'#b09a78',.12);}c.restore();}
        c.strokeStyle=ink;c.lineWidth=.58*cinematicInk;c.stroke();
        c.save();c.globalAlpha=.55*1;c.strokeStyle='#a18a70';c.lineWidth=.13;c.setLineDash([.3,.28]);c.beginPath();c.moveTo(hip+1.15,-13.1+lift);c.quadraticCurveTo(knee+1.1,kneeY,cuffX+normalX,cuffY+normalY);c.stroke();c.restore();
        if(!L.pants)shape([[hip-1.9,-13.7+lift],[hip+2,-13.7+lift],[knee+1.5,kneeY-1],[knee-1.6,kneeY-.9]],"#85755b",.45);
        c.save();c.translate(foot,heel);c.rotate(roll);
        const toe=Math.abs(side)>.25?Math.sign(side):sign;
        c.scale(toe,1);
        shape([[-1.34,-2.38],[.94,-2.33],[1.15,-1.32],[2.48,-1.12],[3.04,-.78],[3.12,-.36],[2.88,-.08],[1.42,.02],[-1.4,0],[-1.5,-.84]],L.baseShoes?fabric('#654630','#a47a51','#39291e',-1.6,3.3):L.boots||skin,.53);
        if(L.baseShoes){c.save();c.globalAlpha=detail;line([[-1.45,-.35],[1.3,-.29],[3.04,-.42]],'#30251f',.36);line([[.9,-1.15],[1.65,-.84],[2.65,-.78]],'#b18b61',.16);stitch([[-1.1,-1.9],[-.8,-.6],[.6,-.52]]);c.restore();}
        c.restore();

      }
      function torso() {
        c.save(); c.translate(0,lift); c.rotate(walking ? .045*side*weight*Math.sin(phase) : upright ? 0 : .008*Math.sin(gameTime*3.2)); c.scale(width,1);
        if (L.baseShirt) {
          c.scale(side<0?-1:1,1);
          if(Math.abs(side)>.73) {
            shape([[-2.75,-22.7],[-1.2,-24.1],[.3,-24.3],[2.1,-23.2],[3.35,-21.3],[3.45,-18.8],[2.9,-15.2],[2.8,-12.8],[-2.85,-12.3],[-3.05,-13.2],[-2.95,-18.2]],fabric("#77776c","#b4ad94","#45463f",-3.8,3.8),.59);
            c.save();c.globalAlpha=detail;line([[-2.8,-21.5],[-1.7,-19.2],[-2.2,-16.2]],"#48483e",.22);line([[1.7,-21.8],[2.5,-19.8],[1.6,-17.2]],"#c0b69c",.18);stitch([[-2.7,-22],[-2.9,-18],[-3,-14]]);c.restore();
            shape([[2.75,-14.5],[2.58,-13.05],[-.62,-12.45]],"#423c37",0);
          } else {
            // Shared cloth silhouette replaces the old low-resolution torso atlas.
            const cloth=fabric("#62645d","#8c8d7f","#41433e",-4,4);
            shape([[-1.42,-23.5],[-3.1,-22.9],[-4.0,-21.95],[-3.8,-19.2],[-3.25,-15.0],[-3.48,-12.45],[-1.7,-11.88],[0,-12.15],[1.7,-11.88],[3.48,-12.45],[3.25,-15.0],[3.8,-19.2],[4.0,-21.95],[3.1,-22.9],[1.42,-23.5]],cloth,.48);
            if(!back){
              shape([[-1.45,-23.52],[-.92,-22.77],[0,-20.95],[.92,-22.77],[1.45,-23.52],[.87,-23.53],[0,-22.0],[-.87,-23.53]],"#393b36",.16);
              shape([[-.87,-23.5],[.87,-23.5],[0,-22.0]],skin,0);
              line([[-3.25,-21.65],[-2.8,-19.2],[-2.55,-16.2]],"#a6a392",.16);
              line([[3.2,-21.6],[2.78,-19.4],[2.55,-16.4]],"#494b43",.17);
            }else{
              line([[-2.9,-22.5],[0,-21.9],[2.9,-22.5]],"#42453e",.22);
              line([[0,-21.9],[.16,-17],[0,-13.6]],"#4b4d45",.16);
            }
            c.save();c.globalAlpha=.35;
            for(let j=0;j<3;j++){const y=-15.3+j*.58;line([[-2.3,y],[-.5,y+.2],[1.8,y-.12]],"#41443d",.12);}
            c.restore();
            stitch([[-3.05,-22.1],[-2.75,-19],[-2.6,-14.5]]);
            stitch([[3.05,-22.1],[2.75,-19],[2.6,-14.5]]);
          }
        } else if(opts?.previewGarment&&shirt){
          const p=opts.previewGarment,hem=p.cut==="coat"?-8.8:p.cut==="vest"?-12.4:-11.4,flare=p.cut==="coat"?1.05:0;
          const collar=p.collar==="high"?-24.2:-23.15;
          const sideWidth=Math.abs(side)>.73?.72:1;
          c.save();c.scale(sideWidth,1);
          shape([[-3.5,-22.5],[0,collar],[3.8,-22.4],[4.45,-20.9],[3.25,-15],[3.7+flare,hem],[-3.85-flare,hem],[-3.2,-15.2],[-4.3,-20.65]],fabric(shirt,p.highlight,L.shirtShade,-4,4));
          if(!back){shape([[-1.3,-23.1],[0,-20.6],[1.3,-23.1],[.75,-23.4],[0,-21.7],[-.75,-23.4]],p.trim,.2);line([[0,-21.0],[.12,hem+.35]],L.shirtShade,.22);}
          if(p.stitches){stitch([[-3.0,-21.6],[-2.8,-17],[-3.1,hem+.4]]);stitch([[3.0,-21.6],[2.8,-17],[3.1,hem+.4]]);}
          if(p.cut==="vest"){shape([[-3.5,-20.8],[-1.5,-20.6],[-1.1,-13],[-3.3,-12.6]],p.trim,.2);shape([[3.5,-20.8],[1.5,-20.6],[1.1,-13],[3.3,-12.6]],p.trim,.2);}
          if(p.cut==="coat")line([[-3.6,-12.9],[3.5,-12.9]],p.trim,.8);
          c.restore();
        } else {
          shape([[-3.5,-22.5],[0,-23.15],[3.8,-22.4],[4.45,-20.9],[3.25,-12.8],[3.7,-11.4],[-3.85,-11.4],[-3.2,-15.2],[-4.3,-20.65]],shirt||skin);
        }
        if(L.baseShirt){c.save();c.globalAlpha=detail;shape([[-3.45,-13.6],[3.05,-13.6],[3.25,-12.35],[-3.6,-12.35]],fabric('#62432d','#98704a','#34251c',-3.6,3.2),.18);shape([[-.72,-13.66],[.72,-13.66],[.72,-12.25],[-.72,-12.25]],'#b99a5c',.16);shape([[-.43,-13.4],[.43,-13.4],[.43,-12.55],[-.43,-12.55]],'#4c3828',0);line([[-.4,-12.98],[.35,-12.98]],'#c5a76c',.13);c.restore();}
        c.restore();
        if(!L.hairStage){
        // Neck overlaps the skull under every view, sharing the face material.
        const nx=side*(-.62+(walking?.22*weight:0));
        c.save();c.translate(nx,lift);
        const ng=c.createLinearGradient(-1.3,-25.5,1.3,-22);
        ng.addColorStop(0,rigShade(skin,.16));ng.addColorStop(.55,skin);ng.addColorStop(1,rigShade(skin,-.08));
        c.beginPath();c.moveTo(-1.12,-26.05);c.quadraticCurveTo(-1.05,-24.4,-1.34,-23.25);
        c.quadraticCurveTo(-.75,-22.67,0,-22.28);c.quadraticCurveTo(.75,-22.67,1.34,-23.25);
        c.quadraticCurveTo(1.05,-24.4,1.12,-26.05);c.closePath();c.fillStyle=ng;c.fill();
        c.strokeStyle=ink;c.lineWidth=.14;
        c.beginPath();c.moveTo(-1.12,-25.4);c.quadraticCurveTo(-1.05,-24.4,-1.34,-23.25);c.quadraticCurveTo(-.75,-22.67,0,-22.28);c.quadraticCurveTo(.75,-22.67,1.34,-23.25);c.quadraticCurveTo(1.05,-24.4,1.12,-25.4);c.stroke();
        c.restore();
        }
      }
      function arm(i) {
        const sign=i?1:-1, sh=sign*3.45*(opts?.arms?.[i] ? V.c : width*(1-.56*Math.abs(side)));
        const sw=-sign*swing*side*(walking?2.45*weight:2.4), lateral=sign*(.35+.65*front);
        const reach = -sign * swing * V.c * weight;
        const shoulder=[sh-(upright?side*.18:0),-20.95+lift+.22*reach];
        let elbow=[sh+lateral*.61+sw*.38,-16.6+lift+.52*reach], hand=[sh+lateral*.83+sw,-12.15+lift+.95*reach];
        if (walking) {
          const u=cycleTime+(i?.5:0), upper=trackerPose(u,2)*.85,fore=trackerPose(u-.075,3)*.78+.22;
          elbow[0]=sh+lateral*.45+4.47*Math.sin(upper)*side*weight;
          hand[0]=elbow[0]+lateral*.34+5.33*Math.sin(fore)*side*weight;
          elbow[1]+=(shoulder[1]+4.47*Math.cos(upper)-elbow[1])*weight;
          hand[1]+=(elbow[1]+5.33*Math.cos(fore)+.65*reach-hand[1])*weight;
        }
        const target=opts?.arms?.[i];
        if (target) {
          hand=[target.x/2,target.y/2];
          const joint=originJoint({x:sh,y:shoulder[1]},{x:hand[0],y:hand[1]},4.5,4.3,1);
          elbow=[joint.x,joint.y];
        }
        if(merMotionTrace){merMotionSegment(c,"upper arm",shoulder[0],shoulder[1],elbow[0],elbow[1]);merMotionSegment(c,"forearm",elbow[0],elbow[1],hand[0],hand[1]);}
        const handed=sign>0?1:-1;
        survivorPiece(c,sheet,"forearm",elbow[0],elbow[1]-.38,hand[0],hand[1]+.60,.101,handed);
        if (shirt) {
          c.save();c.translate(sh,shoulder[1]);c.rotate(Math.atan2(elbow[1]-shoulder[1],elbow[0]-sh)-Math.PI/2);
          const len=Math.hypot(elbow[0]-sh,elbow[1]-shoulder[1]);
          const garment=opts?.previewGarment;
          if(garment){
            const sleeve=len*(garment.sleeve==="short"?.48:1);
            shape([[-1.35,-1],[-.85,-1.48],[.85,-1.38],[1.55,0],[1.35,sleeve],[-1.45,sleeve],[-1.55,sleeve*.5]],fabric(shirt,garment.highlight,L.shirtShade,-1.8,1.8),.44);
            shape([[-1.44,sleeve-.4],[1.35,sleeve-.4],[1.35,sleeve+.15],[-1.44,sleeve+.15]],garment.trim,.24);
            if(garment.stitches)stitch([[-1.15,-.4],[-1.27,sleeve*.7]]);
            c.restore();
            if(garment.sleeve==="long"){c.save();c.translate(elbow[0],elbow[1]);c.rotate(Math.atan2(hand[1]-elbow[1],hand[0]-elbow[0])-Math.PI/2);const n=Math.hypot(hand[0]-elbow[0],hand[1]-elbow[1])*.77;shape([[-1.2,0],[1.2,0],[.92,n],[-.92,n]],fabric(shirt,garment.highlight,L.shirtShade,-1.3,1.3),.38);shape([[-1,n-.4],[1,n-.4],[1,n+.15],[-1,n+.15]],garment.trim,.2);c.restore();}
          }else{
          shape([[-1.35,-1.0],[-.85,-1.48],[.05,-1.65],[.85,-1.38],[1.42,-.7],[1.59,.12],[1.38,len],[-1.48,len],[-1.62,len*.53]],L.baseShirt?fabric("#62645d","#929184","#41433e",-1.8,1.7):shirt,.44);
          if(L.baseShirt){c.save();c.globalAlpha=detail;line([[-1.15,-.8],[-.8,len*.35],[-1.15,len*.75]],"#4e4e45",.20);line([[.5,-.9],[.8,len*.35],[.35,len*.65]],"#c1b8a0",.15);stitch([[-1.3,-.4],[-1.45,len*.7]]);c.restore();}
          shape([[-1.55,len-1.05],[1.44,len-1.02],[1.40,len+.28],[-1.55,len+.32]],L.baseShirt?fabric("#696964","#86877b","#44463e",-1.6,1.6):L.shirtShade,.32);
          if (L.baseShirt && Math.abs(side)>.73 && i===(side>0?0:1))shape([[-.98,-1.2],[.36,-1.52],[1.03,-.98],[.84,-.47],[1.12,-.05],[.62,.37],[.19,.22],[-.16,.66],[-.48,.25],[-1.02,.17],[-.84,-.39]],"#d49b4b",0);
          c.restore();
          }
        } else {
          line([shoulder,elbow],ink,2.85);line([shoulder,elbow],skin,2.25);
        }

        if (L.rings?.[i]) line([[hand[0]-.76,hand[1]],[hand[0]+.72,hand[1]+.12]],L.rings[i].color||"#d6af56",.62);
      }
      function head() {
        const profile=Math.abs(side), view=back&&profile<.84?"back":profile>.76?"side":"face";
        const hs=Math.max(0,Math.min(4,Number(L.hairStage)||0)),bs=Math.max(0,Math.min(4,Number(L.beard)||0));
        c.save();c.translate(side*(-.62+(walking?.22*weight:0)),lift);c.rotate(walking?-.018*side*weight*Math.sin(phase):0);c.scale(side<0?-1:1,1);
        c.lineJoin="round";c.lineCap="round";
        function tone(col,f){const h=/^#[0-9a-f]{6}$/i.test(col)?col:"#594137";return "rgb("+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*f))).join(",")+")";}
        const hc=L.hair||"#594137",sc=skin;
        const hairInk=tone(hc,.53), skinInk=tone(sc,.53);
        const hg=c.createLinearGradient(-3.2,-31.7,2.4,-23);hg.addColorStop(0,tone(hc,1.30));hg.addColorStop(.45,hc);hg.addColorStop(1,tone(hc,.64));
        const sg=c.createLinearGradient(-2.6,-29.3,3.0,-25);sg.addColorStop(0,tone(sc,1.07));sg.addColorStop(.55,sc);sg.addColorStop(1,tone(sc,.82));
        function form(fill,outline,draw,w=.13){c.beginPath();draw();c.closePath();c.fillStyle=fill;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke();}}
        function stroke(col,w,draw){c.beginPath();draw();c.strokeStyle=col;c.lineWidth=w;c.stroke();}
        if(hs>0){drawAtlasGroom(c,sheet,view,L);}else{c.save();c.translate(0,.65);
        const long=hs>=3,drop=hs===4?1.35:hs===3?.62:0;
        // A single continuous scalp-to-nape silhouette per view; face and ears mask the roots.
        if(hs>0){
          form(hg,hairInk,()=>{
            if(view==="side"){
              c.moveTo(2.55,-29.35);c.bezierCurveTo(3.35,-31.2,1.35,-32.55,-.25,-32.05);
              c.bezierCurveTo(-2.15,-32.7,-3.85,-31,-3.45,-28.35);
              if(long){c.bezierCurveTo(-3.75,-26.55,-3.25,-25.1,-3.95,-24.4+drop);c.quadraticCurveTo(-2.95,-24.25+drop,-2.62,-25.05+drop*.5);c.quadraticCurveTo(-2.2,-23.9+drop,-1.28,-24.25+drop);c.quadraticCurveTo(-1.6,-25.7,-.85,-26.55);}
              else c.quadraticCurveTo(-3.65,-26.6,-1.7,-26.65);
              c.quadraticCurveTo(.3,-27.1,2.55,-29.35);
            }else{
              c.moveTo(0,-32.15);c.bezierCurveTo(-.9,-32.6,-1.8,-32.2,-2.1,-31.7);c.bezierCurveTo(-3.4,-31.65,-3.8,-30.35,-3.45,-29.2);
              c.quadraticCurveTo(-3.75,-28.05,-3.27,-27.1);
              if(long){c.bezierCurveTo(-3.8,-26.1,-3.1,-25.0,-4.05,-24.45+drop);c.quadraticCurveTo(-3.9,-23.95+drop,-3.18,-24.27+drop);c.quadraticCurveTo(-3.15,-23.55+drop,-2.25,-24.05+drop);}
              else c.quadraticCurveTo(-3.1,-26.6,-2.1,-26.2);
              c.quadraticCurveTo(0,-25.25+drop,2.25,-24.05+(long?drop:-2.1));
              if(long){c.quadraticCurveTo(3.15,-23.55+drop,3.18,-24.27+drop);c.quadraticCurveTo(3.9,-23.95+drop,4.05,-24.45+drop);c.bezierCurveTo(3.1,-25,3.8,-26.1,3.27,-27.1);}
              else c.quadraticCurveTo(3.1,-26.6,3.27,-27.1);
              c.quadraticCurveTo(3.75,-28.05,3.45,-29.2);c.bezierCurveTo(3.8,-30.35,3.4,-31.65,2.1,-31.7);c.quadraticCurveTo(1,-32.65,0,-32.15);
            }
          },.16);
          if(long){
            const signs=view==="side"?[-1]:[-1,1];
            for(const sign of signs){c.save();c.scale(sign,1);
              stroke(tone(hc,1.28),.18,()=>{c.moveTo(2.9,-29.8);c.bezierCurveTo(3.35,-27.7,2.65,-26,3.42,-24.35+drop);});
              stroke(tone(hc,.62),.19,()=>{c.moveTo(2.6,-28.3);c.bezierCurveTo(2.92,-27.2,2.25,-25.6,2.8,-24.12+drop);});
              c.restore();
            }
          }
        }
        // Face silhouette remains independently articulated, but hairline and beard are built from the same head coordinates.
        if(view==="side"){
          form(sg,skinInk,()=>{c.moveTo(-2.45,-29.0);c.quadraticCurveTo(-2.0,-31.5,.4,-31.5);c.quadraticCurveTo(2.75,-31.45,2.65,-29.1);c.quadraticCurveTo(2.7,-28.5,3.4,-27.7);c.quadraticCurveTo(3.5,-27.32,2.89,-27.18);c.lineTo(2.8,-26.65);c.quadraticCurveTo(3.0,-25.2,2.1,-24.85);c.quadraticCurveTo(.95,-24.72,.1,-25.45);c.quadraticCurveTo(-1.8,-25.6,-2.45,-29);},.16);
        }else if(view==="face"){
          form(sg,skinInk,()=>{c.moveTo(-2.7,-29.05);c.quadraticCurveTo(-2.8,-31.8,0,-31.8);c.quadraticCurveTo(2.8,-31.8,2.7,-29.05);c.quadraticCurveTo(2.82,-26.8,1.96,-25.72);c.quadraticCurveTo(1.42,-24.87,.69,-24.76);c.quadraticCurveTo(0,-24.63,-.69,-24.76);c.quadraticCurveTo(-1.42,-24.87,-1.96,-25.72);c.quadraticCurveTo(-2.82,-26.8,-2.7,-29.05);},.16);
        }else if(!hs){
          form(sg,skinInk,()=>{c.moveTo(-2.9,-28.6);c.quadraticCurveTo(-3.2,-32,0,-32);c.quadraticCurveTo(3.2,-32,2.9,-28.6);c.quadraticCurveTo(2.5,-25.2,0,-25.1);c.quadraticCurveTo(-2.5,-25.2,-2.9,-28.6);});
        }
        if(hs>0&&view!=="back"){
          form(hg,hairInk,()=>{
            if(view==="side"){
              c.moveTo(-2.9,-28.2);c.quadraticCurveTo(-3.7,-31.35,-1.9,-31.7);c.quadraticCurveTo(-.9,-32.6,.15,-32.05);c.quadraticCurveTo(1.4,-32.45,2.1,-31.8);c.quadraticCurveTo(3.4,-31.6,2.85,-30.0);c.quadraticCurveTo(1.7,-29.65,.85,-30.12);c.quadraticCurveTo(.6,-28.85,-.35,-28.65);c.quadraticCurveTo(-.8,-27.7,-1.4,-28.2);c.lineTo(-2.4,-27.2);
            }else{
              c.moveTo(-2.78,-27.5);c.quadraticCurveTo(-3.65,-29.3,-3.05,-30.6);c.quadraticCurveTo(-3.0,-31.9,-1.85,-31.8);c.quadraticCurveTo(-.9,-32.7,0,-32.05);c.quadraticCurveTo(.9,-32.7,1.85,-31.8);c.quadraticCurveTo(3.0,-31.9,3.05,-30.6);c.quadraticCurveTo(3.65,-29.3,2.78,-27.5);c.quadraticCurveTo(2.45,-28.7,2.12,-29.55);c.quadraticCurveTo(1.25,-29.45,.65,-30.1);c.quadraticCurveTo(0,-29.4,-.65,-30.1);c.quadraticCurveTo(-1.25,-29.45,-2.12,-29.55);c.quadraticCurveTo(-2.45,-28.7,-2.78,-27.5);
            }
          },.14);
        }
        if(hs>0){
          const n=hs===1?4:6;
          for(let k=0;k<n;k++){const x=-1.95+k*3.9/Math.max(1,n-1);
            stroke(tone(hc,k%2?1.17:1.28),.16,()=>{c.moveTo(x*.72,-31.9);c.bezierCurveTo(x-.35,-31.65,x-.55,-31.0,x+.18,-30.65);});
          }
        }
        // Ears sit on top of the hairline, not behind an added beard panel.
        if(view!=="back"){
          const ears=view==="side"?[-1.28]:[-2.8,2.8];
          for(const ex of ears){
            form(sg,skinInk,()=>{c.moveTo(ex-.37,-28.4);c.quadraticCurveTo(ex-.9,-28.95,ex-.72,-27.9);c.quadraticCurveTo(ex-.56,-27.0,ex,-26.95);c.quadraticCurveTo(ex+.5,-27.1,ex+.45,-27.9);c.quadraticCurveTo(ex+.3,-28.55,ex-.37,-28.4);});
            stroke(tone(sc,.71),.12,()=>{c.moveTo(ex-.34,-28.15);c.quadraticCurveTo(ex+.15,-28.45,ex+.1,-27.75);});
          }
        }
        if(bs>0&&view!=="back"){
          const e=[0,0,.05,.38,.88][bs],fill=bs===1?tone(sc,.70):hg;
          form(fill,bs===1?null:hairInk,()=>{
            if(view==="side"){
              c.moveTo(-.96,-27.6);c.quadraticCurveTo(-.72,-26.5,.25,-26.06);c.quadraticCurveTo(1.6,-25.6,2.78,-26.05);c.quadraticCurveTo(3.07,-25.1,2.65,-24.65+e);c.quadraticCurveTo(2.25,-24.43+e,1.9,-24.5+e);c.quadraticCurveTo(1.2,-24.1+e,.68,-24.82+e*.6);c.quadraticCurveTo(-.65,-25.4,-.96,-27.6);
            }else{
              c.moveTo(-2.43,-27.48);c.quadraticCurveTo(-2.3,-26.25,-1.35,-25.95);c.quadraticCurveTo(0,-25.65,1.35,-25.95);c.quadraticCurveTo(2.3,-26.25,2.43,-27.48);
              c.quadraticCurveTo(2.65,-25.65,1.52,-24.65+e*.6);c.quadraticCurveTo(1.1,-24.27+e,.68,-24.52+e);c.quadraticCurveTo(0,-23.97+e,-.68,-24.52+e);c.quadraticCurveTo(-1.1,-24.27+e,-1.52,-24.65+e*.6);c.quadraticCurveTo(-2.65,-25.65,-2.43,-27.48);
            }
          },.14);
          if(bs>=2){
            for(let k=0;k<5;k++){const x=view==="side"?.3+k*.45:-1.55+k*.77;
              stroke(tone(hc,k%2?1.24:.77),.14,()=>{c.moveTo(x,-25.66);c.quadraticCurveTo(x+.13,-25.12,x*.87+.12,-24.86+e*.75);});
            }
          }
        }
        if(view==="face"){
          for(const sign of [-1,1]){
            form(hairInk,null,()=>{c.moveTo(sign*.55,-28.92);c.quadraticCurveTo(sign*1.15,-29.18,sign*1.75,-28.90);c.lineTo(sign*1.75,-28.62);c.quadraticCurveTo(sign*1.15,-28.77,sign*.55,-28.59);});
            oval(sign*1.08,-28.15,.22,.43,"#392c22");
          }
          stroke(tone(sc,.67),.15,()=>{c.moveTo(.12,-28.3);c.quadraticCurveTo(.61,-27.6,.59,-27.2);c.quadraticCurveTo(.41,-26.94,.04,-26.99);});
          if(bs>=2)form(hg,hairInk,()=>{c.moveTo(0,-26.61);c.quadraticCurveTo(-.7,-27,-1.15,-26.39);c.quadraticCurveTo(-.7,-26.0,0,-26.27);c.quadraticCurveTo(.7,-26.0,1.15,-26.39);c.quadraticCurveTo(.7,-27,0,-26.61);},.09);
          stroke(bs>=2?tone(sc,.94):tone(sc,.55),.14,()=>{c.moveTo(-.48,-26.05);c.quadraticCurveTo(0,-25.89,.48,-26.05);});
        }else if(view==="side"){
          stroke(hairInk,.28,()=>{c.moveTo(1.6,-28.96);c.quadraticCurveTo(2.08,-29.16,2.52,-28.93);});
          oval(2.12,-28.3,.19,.4,"#392c22");
          if(bs>=2)form(hg,hairInk,()=>{c.moveTo(1.71,-26.65);c.quadraticCurveTo(2.4,-27.02,2.86,-26.65);c.lineTo(2.78,-26.28);c.quadraticCurveTo(2.2,-26.4,1.71,-26.65);},.09);
          stroke(bs>=2?tone(sc,.96):tone(sc,.55),.14,()=>{c.moveTo(2.15,-26.2);c.quadraticCurveTo(2.48,-26.05,2.78,-26.2);});
        }
        c.restore();}
        if(L.band&&!L.hat){
          const col=L.band, bg=c.createLinearGradient(0,-30.6,0,-28.8);bg.addColorStop(0,tone(col,1.24));bg.addColorStop(.5,col);bg.addColorStop(1,tone(col,.67));
          const left=view==="side"?-3.1:-3.24,right=view==="side"?2.9:3.24,knot=view==="side"?left+.2:view==="back"?.8:left+.18;
          const wind=walking?Math.sin(phase-.65)*.32*weight:0;
          form(bg,tone(col,.55),()=>{c.moveTo(knot,-29.5);c.quadraticCurveTo(knot-.8+wind,-28.85,knot-1.42+wind,-27.1);c.quadraticCurveTo(knot-.5+wind,-27.18,knot+.18,-28.9);},.12);
          form(bg,tone(col,.55),()=>{c.moveTo(left,-30.15);c.quadraticCurveTo(0,-30.77,right,-30.15);c.quadraticCurveTo(right+.13,-29.55,right-.1,-29.04);c.quadraticCurveTo(0,-29.6,left+.1,-29.04);},.14);
          stroke(tone(col,1.35),.12,()=>{c.moveTo(left+.25,-30.03);c.quadraticCurveTo(0,-30.47,right-.2,-30.03);});
          form(bg,tone(col,.55),()=>{c.ellipse(knot,-29.62,.49,.43,-.35,0,Math.PI*2);},.12);
        }
        c.restore();
      }
      c.save(); c.translate(x,y); c.scale(scale*RIG_K,scale*RIG_K);
      c.lineCap="round"; c.lineJoin="round";
      if (!opts?.cinematic) oval(.8,1.1,10.4*L.width,2.36,"rgba(42,45,23,.28)");
      c.translate(2 * shift, 0);
      const layers=opts?.cinematic?[]:rigGearItems(c,L,V,-2*lift,phase,moving);
      if (opts?.extras) layers.push(...opts.extras);
      const weapon=opts?.noWeapon?null:rigWeaponItem(c,V,-2*lift,L.width);
      if (weapon) layers.push(weapon);
      function layer(depth,draw) {
        layers.push({d:depth,draw(mode) {
          if (mode!=="fill") return;
          c.save(); c.scale(2,2); draw(); c.restore();
        }});
      }
      for (const sign of [-1,1]) layer(-3 + sign * side + sign * Math.cos(phase) * V.c * weight,()=>{ c.translate(-shift,0); leg(sign); });
      layer(0,torso);
      for (const i of [0,1]) layer((i?-1:1)*side*5+front*2,()=>arm(i));
      layers.sort((a,b)=>a.d-b.d);
      for (const item of layers) { item.draw("sil"); item.draw("fill"); }
      c.save();
      if (opts?.look) {c.translate(0,-46);c.rotate(opts.look);c.translate(0,46);}
      c.save(); c.scale(2,2); head(); c.restore();
      if (L.hat) rigHat(c,"fill",side*1.1,-54.7+2*lift,7.4,L,V);
      c.restore();
      c.restore();
    }
    // Poses de la cinématique (vue de profil, tournée vers la droite) : hanche, inclinaison, mains et pieds.
    // Les poses sont écrites dans les unités de l'ancien dessin ; rigAdaptPose les ramène aux nouvelles proportions.
    function rigAdaptPose(pose) {
      const co = Math.cos(pose.lean),
        sn = Math.sin(pose.lean);
      const oldShoulder = { x: pose.hip.x + co + 8.7 * sn, y: pose.hip.y + sn - 8.7 * co };
      pose.hip = { x: pose.hip.x, y: pose.hip.y * 0.675 };
      const sh = { x: pose.hip.x + 0.4 * co + 8.3 * sn, y: pose.hip.y + 0.4 * sn - 8.3 * co };
      pose.hands = pose.hands.map((h) => ({
        x: sh.x + (h.x - oldShoulder.x) * 0.65,
        y: sh.y + (h.y - oldShoulder.y) * 0.65,
      }));
      if (pose.grip) pose.grip = pose.hands[1];
      return pose;
    }
    function drawRigPose(g, x, y, scale, pose, L = rigLook()) {
      const cos=Math.cos(pose.lean), sin=Math.sin(pose.lean), hipY=-24.7;
      function relative(point) {
        const dx=(point.x-pose.hip.x)/RIG_K,dy=(point.y-pose.hip.y)/RIG_K;
        return {x:cos*dx+sin*dy,y:hipY-sin*dx+cos*dy};
      }
      g.save();g.translate(x+pose.hip.x*scale,y+pose.hip.y*scale);g.rotate(pose.lean);
      g.translate(0,-hipY*RIG_K*scale);
      drawRigHero(g,0,0,Math.PI/2,0,false,scale,L,{
        arms:pose.hands.map(relative),feet:pose.feet.map(relative),noWeapon:true,
        cinematic:true,look:pose.lean*.45+(pose.look||0)
      });
      g.restore();
    }
    // Gestes et équipements sur le nouveau squelette.
    // Gestes de profil avec un outil à deux mains (hache, pelle, pioche de combat).
    // L'outil garde son dessin ; sa trajectoire est ramenée vers l'épaule du nouveau corps, plus compact.
    function drawRigAxeProfile(c, x, y, angle, stride, scale, tool, phase, walk) {
      const dir = Math.cos(angle) < 0 ? -1 : 1,
        K = RIG_K;
      const liftEnd = 0.3;
      let tilt, ox, oy;
      if (phase < liftEnd) {
        const p = musketEase(phase / liftEnd);
        tilt = -0.72 - 1.52 * p;
        ox = 6 - 4 * p;
        oy = -11 - 7 * p;
      } else if (phase < AXE_IMPACT) {
        const p = ((phase - liftEnd) / (AXE_IMPACT - liftEnd)) ** 1.65;
        tilt = -2.24 + 2.48 * p;
        ox = 2 + 6 * p;
        oy = -18 + 7 * p;
      } else {
        const p = musketEase((phase - AXE_IMPACT) / (1 - AXE_IMPACT));
        tilt = 0.24 - 0.96 * p;
        ox = 8 - 2 * p;
        oy = -11 + p * 0.6;
      }
      const sh = { x: 0, y: -16.6 },
        f = 0.62,
        size = 0.82;
      const gx = sh.x + (ox - sh.x) * f + 1.2,
        gy = sh.y + (oy - sh.y) * f;
      const co = Math.cos(tilt),
        sn = Math.sin(tilt);
      const near = { x: gx + 2.4 * size * co, y: gy + 2.4 * size * sn },
        far = { x: gx - 0.9 * size * co, y: gy - 0.9 * size * sn };
      const toRig = (q) => ({ x: q.x / K, y: q.y / K });
      const draw = (mode) => {
        if (mode === "sil") return;
        c.save();
        c.scale(1 / K, 1 / K);
        c.translate(gx, gy);
        c.rotate(tilt);
        c.scale(size, size);
        if (tool === "axe") advAxe(c);
        else {
          const haft = () => {
            c.moveTo(-5, 0);
            c.lineTo(16, 0);
          };
          adventurerLine(c, "#50362b", 2.5, haft);
          adventurerLine(c, "#b78049", 1.3, haft);
          if (tool === "combatPick") {
            const head = () => {
              c.moveTo(12, -6);
              c.quadraticCurveTo(18, -3, 17, 1);
              c.quadraticCurveTo(16, 4, 12, 6);
            };
            adventurerLine(c, "#414951", 2.6, head);
            adventurerLine(c, "#a3b0b6", 1.4, head);
          } else
            adventurerForm(
              c,
              "#929da1",
              () => {
                c.moveTo(14, -2.6);
                c.lineTo(20, -3.2);
                c.quadraticCurveTo(25, 0, 20, 3.2);
                c.lineTo(14, 2.6);
                c.closePath();
              },
              "#414951",
            );
        }
        c.restore();
      };
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      // index 0 = bras proche en vue de profil (tourné vers la droite), index 1 = bras éloigné
      // pieds écartés (un pied devant) pour un geste plus stable ; en marchant, les jambes suivent le pas
      drawRigHero(c, 0, 0, Math.PI / 2, walk ?? 1.25, true, scale, rigLook(), {
        arms: [toRig(near), toRig(far)],
        extras: [{ d: 2, draw }],
      });
      c.restore();
    }
    // Pêche : les deux mains tiennent le talon de la canne, au point d'où part la canne dessinée par la pêche.
    function drawRigRodProfile(c, x, y, angle, scale) {
      const dir = Math.cos(angle) < 0 ? -1 : 1,
        K = RIG_K;
      const toRig = (q) => ({ x: q.x / K, y: q.y / K });
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      drawRigHero(c, 0, 0, Math.PI / 2, 0, false, scale, rigLook(), {
        arms: [toRig({ x: 4.1, y: -10 }), toRig({ x: 2.4, y: -10.9 })],
      });
      c.restore();
    }
    // Fusil : la crosse à l'épaule en visée, l'arme en travers du corps au repos.
    let RIG_GUN_SIZE = 0.38; // taille « réaliste » choisie (A)
    function drawRigRifleProfile(c, x, y, angle, scale, model, aim, recoil, flash, shotAge) {
      const dir = Math.cos(angle) < 0 ? -1 : 1,
        K = RIG_K,
        L = model.length;
      const long = model === FIELD_GEAR.corsair,
        slim = model === FIELD_GEAR.cutter,
        stock = long ? -12 : slim ? -9.5 : -11.5;
      const size = RIG_GUN_SIZE,
        big = size > 0.5;
      const sh = { x: 0, y: -16.6 };
      const aimTilt = Math.sin(angle) * 0.14 * dir - recoil * 0.21;
      const aimO = big
        ? { x: sh.x + 5.2 - 2.2 * size, y: sh.y + 1.6 }
        : { x: sh.x + 0.8 - stock * size, y: sh.y + 1.3 };
      aimO.x -= recoil * 1.4;
      const restO = { x: -1.2, y: -10.6 },
        restTilt = -1.05;
      const O = { x: restO.x + (aimO.x - restO.x) * aim, y: restO.y + (aimO.y - restO.y) * aim },
        tilt = restTilt + (aimTilt - restTilt) * aim;
      const co = Math.cos(tilt),
        sn = Math.sin(tilt);
      const point = (px, py) => ({
        x: O.x + (px * co - py * sn) * size,
        y: O.y + (px * sn + py * co) * size,
      });
      const grip = point(2.2, 1.5),
        support = point(big ? 2.2 + 3.6 / size : 0.2 * L, 1.3);
      const toRig = (q) => ({ x: q.x / K, y: q.y / K });
      const draw = (mode) => {
        if (mode === "sil") return;
        c.save();
        c.scale(1 / K, 1 / K);
        c.save();
        c.translate(O.x, O.y);
        c.rotate(tilt);
        c.scale(size, size);
        drawCorsairMusket(c, model);
        if (flash > 0) {
          c.save();
          c.globalCompositeOperation = "screen";
          c.globalAlpha = flash * 0.34;
          c.fillStyle = "#ffaf60";
          c.fillRect(8, -3, L - 8, 1.3);
          c.restore();
          drawCorsairFlash(c, L, -1.65, flash);
        }
        c.restore();
        if (shotAge >= 0 && shotAge < MUSKET_RECOVERY) {
          const u = shotAge / MUSKET_RECOVERY,
            muzzle = point(L, -1.65);
          const wxLocal = Math.cos(weatherState.windA) * dir * wxWindStrength(),
            wyLocal = Math.sin(weatherState.windA) * wxWindStrength();
          const smoke = softDot("216,204,187");
          for (let i = 0; i < 3; i++) {
            const spread = 6 + u * (13 + i * 3),
              dx = (5 + i * 5) * (1 - Math.exp(-u * 4)) + wxLocal * u * 22,
              dy = -3 - i * u * 2 - u * 12 + wyLocal * u * 12;
            c.globalAlpha = (1 - u) ** 1.5 * (0.58 - i * 0.11);
            c.drawImage(smoke, muzzle.x + dx - spread / 2, muzzle.y + dy - spread / 2, spread, spread * 0.88);
          }
          c.globalAlpha = 1;
          if (shotAge < 0.23) {
            c.lineWidth = 0.85;
            for (let i = 0; i < 6; i++) {
              const d = shotAge * (72 + i * 11),
                ddx = d * co,
                ddy = d * sn + (i - 2.5) * shotAge * 20;
              c.strokeStyle = "rgba(255,186,93," + (1 - shotAge / 0.23) + ")";
              c.beginPath();
              c.moveTo(muzzle.x + ddx - 2.6, muzzle.y + ddy);
              c.lineTo(muzzle.x + ddx, muzzle.y + ddy - 0.7);
              c.stroke();
            }
          }
        }
        c.restore();
      };
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      drawRigHero(c, 0, 0, Math.PI / 2, 1.25 * aim, aim > 0, scale, rigLook(), {
        arms: [toRig(grip), toRig(support)],
        extras: [{ d: 2, draw }],
        noWeapon: true,
      });
      c.restore();
    }
    // Pioche de mine (une main), arc et lame : mêmes outils qu'avant, tenus par le nouveau corps.
    function rigProfileStart(c, x, y, angle) {
      const dir = Math.cos(angle) < 0 ? -1 : 1;
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      return dir;
    }
    const rigToRig = (q) => ({ x: q.x / RIG_K, y: q.y / RIG_K });
    const RIG_SH = { x: 0, y: -16.6 };
    function drawRigPickProfile(c, x, y, angle, stride, scale, swing, phase) {
      rigProfileStart(c, x, y, angle);
      const r = -swing * 1.05 - stride * 0.37 + 0.18,
        hand = { x: RIG_SH.x - Math.sin(r) * 6.4, y: RIG_SH.y + Math.cos(r) * 6.4 };
      const draw = (mode) => {
        if (mode === "sil") return;
        c.save();
        c.scale(1 / RIG_K, 1 / RIG_K);
        c.translate(hand.x, hand.y);
        c.rotate(r - 0.85);
        c.strokeStyle = "#795638";
        c.lineWidth = 1.6;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-1, 0);
        c.lineTo(9, 0);
        c.stroke();
        c.strokeStyle = ["#8a8f96", "#b8bcc2", "#d8dce4"][mine.pick];
        c.beginPath();
        c.moveTo(9, -3.6);
        c.quadraticCurveTo(10.8, 0, 9, 3.6);
        c.stroke();
        c.restore();
      };
      drawRigHero(c, 0, 0, Math.PI / 2, phase ?? 0, phase != null, scale, rigLook(), {
        arms: [rigToRig(hand), null],
        extras: [{ d: 2, draw }],
      });
      c.restore();
    }
    function drawRigBowProfile(c, x, y, angle, scale, aim, age) {
      rigProfileStart(c, x, y, angle);
      const released = age >= 0 && age < 0.24,
        pull = released ? 0 : aim * 5,
        f = 0.62,
        sz = 0.8;
      const bx = 4.3 + aim * 5.7,
        by = -10.8 - aim * 4.5;
      const O = { x: RIG_SH.x + (bx - RIG_SH.x) * f + 1, y: RIG_SH.y + (by - RIG_SH.y) * f };
      const bowHand = { x: O.x + 1.5 * sz, y: O.y },
        stringHand = { x: O.x - (2 + pull) * sz, y: O.y + 0.37 };
      const draw = (mode) => {
        if (mode === "sil") return;
        c.save();
        c.scale(1 / RIG_K, 1 / RIG_K);
        c.translate(O.x, O.y);
        c.rotate(0.28 * (1 - aim));
        c.scale(sz, sz);
        drawBow(c, pull);
        if (aim > 0.08 && !released && (age === Infinity || age > MUSKET_RECOVERY))
          drawArrowSprite(c, 13 - pull, 0, 0, partie.selectedArrow);
        c.restore();
      };
      drawRigHero(c, 0, 0, Math.PI / 2, 1.25 * aim, aim > 0, scale, rigLook(), {
        arms: [rigToRig(stringHand), rigToRig(bowHand)],
        extras: [{ d: 2, draw }],
        noWeapon: true,
      });
      c.restore();
    }
    function drawRigBladeProfile(c, x, y, angle, scale, model, aim, shotAge) {
      rigProfileStart(c, x, y, angle);
      const strike = shotAge >= 0 && shotAge < 0.32,
        drawn = shotAge === Infinity ? aim : 1;
      const recover = shotAge >= 0.32 ? musketEase((shotAge - 0.32) / 0.24) : 0;
      const g0 = { x: -2.2 + 7.2 * drawn * (1 - recover), y: -9.4 - 3.6 * drawn * (1 - recover) };
      const grip = { x: RIG_SH.x + (g0.x - RIG_SH.x) * 0.85, y: RIG_SH.y + (g0.y - RIG_SH.y) * 0.85 };
      const sweep = strike
        ? -1.35 + musketEase(shotAge / 0.26) * 1.95
        : 2.03 * (1 - drawn + recover) - 0.81 * drawn * (1 - recover);
      const draw = (mode) => {
        if (mode === "sil") return;
        c.save();
        c.scale(1 / RIG_K, 1 / RIG_K);
        c.translate(grip.x, grip.y);
        c.rotate(sweep);
        if (shotAge >= 0 && shotAge < 0.29) {
          c.strokeStyle = "rgba(" + combatTint(model.element) + "," + 0.65 * (1 - shotAge / 0.29) + ")";
          c.lineWidth = 1.6;
          c.beginPath();
          c.arc(0, 0, 16, -1.05, 0.12);
          c.stroke();
        }
        const k = 0.5 + 0.1 * drawn * (1 - recover);
        c.scale(k, k);
        drawBlade(c, model);
        c.restore();
      };
      drawRigHero(c, 0, 0, Math.PI / 2, 1.25 * drawn, drawn > 0, scale, rigLook(), {
        arms: [rigToRig(grip), null],
        extras: [{ d: 2, draw }],
        noWeapon: true,
      });
      c.restore();
    }
    function drawWalkingAdventurer(
      c,
      x,
      y,
      angle,
      phase,
      moving,
      scale = ADVENTURER_SCALE,
      portrait = false,
      gaitWeight = null,
    ) {
      // Même squelette pour toutes les directions : face, dos, profils et diagonales.
      drawRigHero(c, x, y, Math.PI / 2 - angle, phase || 0, moving, scale, rigLook(), null, gaitWeight);
    }
    function drawKneePatch(c, x, y, tilt) {
      c.save();
      c.translate(x, y);
      c.rotate(tilt);
      iconShape(
        c,
        [
          [-0.95, -1],
          [0.83, -1.13],
          [1.02, 0.82],
          [-0.74, 1.09],
        ],
        "#a68562",
        "#785b46",
      );
      for (const q of [-0.58, 0.57])
        adventurerLine(c, "#d2b288", 0.22, () => {
          c.moveTo(q, -0.77);
          c.lineTo(q + 0.09, -0.5);
          c.moveTo(q, 0.43);
          c.lineTo(q + 0.09, 0.7);
        });
      c.restore();
    }
    function drawTrailBootDetails(c, x, y, side) {
      adventurerLine(c, "#493730", 0.66, () => {
        c.moveTo(x - 1.29, y + 0.12);
        c.quadraticCurveTo(x + 0.65, y + 0.52, x + (side ? 2.85 : 1.52), y - 0.02);
      });
      adventurerLine(c, "#a5825e", 0.41, () => {
        c.moveTo(x - 0.85, y - 1.88);
        c.lineTo(x + 1.08, y - 1.69);
        c.moveTo(x + 0.09, y - 1.33);
        c.lineTo(x + 0.9, y - 1.01);
      });
    }
    function drawAdventurerBelt(c, side, back) {
      const seam = () => {
        c.moveTo(-3.55, -10.75);
        c.quadraticCurveTo(0, -9.45, 3.48, -10.71);
      };
      adventurerLine(c, "#47342c", 1.65, seam);
      adventurerLine(c, "#956743", 0.79, seam);
      if (back) return;
      const x = side ? 2.38 : 0.24;
      iconShape(
        c,
        [
          [x - 0.95, -11.1],
          [x + 0.86, -11],
          [x + 0.8, -9.44],
          [x - 0.93, -9.53],
        ],
        "#c39457",
        "#674a36",
      );
      c.fillStyle = "#604334";
      c.fillRect(x - 0.47, -10.64, 0.94, 0.71);
      adventurerLine(c, "#f1cf86", 0.27, () => {
        c.moveTo(x - 0.67, -10.82);
        c.lineTo(x + 0.63, -10.77);
        c.moveTo(x - 0.57, -10.28);
        c.lineTo(x + 0.22, -10.28);
      });
    }
    function drawLinenSeams(c, shirt, back) {
      if (!shirt) return;
      adventurerLine(c, "rgba(115,88,58,.46)", 0.38, () => {
        c.moveTo(-3.28, -11.5);
        c.quadraticCurveTo(-1.7, -10.95, -0.35, -11.62);
        c.moveTo(0.82, -11.6);
        c.lineTo(2.8, -11.99);
        if (back) {
          c.moveTo(-3.2, -15.4);
          c.quadraticCurveTo(0.15, -14.8, 3.1, -15.45);
        } else {
          c.moveTo(-1.5, -17.8);
          c.lineTo(0.75, -15.35);
          c.lineTo(2.3, -17.47);
        }
      });
      if (!back) {
        adventurerLine(c, "#ead9b2", 0.62, () => {
          c.moveTo(-3.4, -14.75);
          c.quadraticCurveTo(-1.71, -13.4, -1.28, -12.06);
          c.moveTo(3.07, -15.57);
          c.lineTo(1.6, -14.81);
        });
        for (const y of [-15.0, -14.2, -13.4]) iconOval(c, 0.82, y, 0.23, 0.22, "#9f7650");
      }
    }
    function drawAdventurerProfile(
      c,
      x,
      y,
      angle,
      stride,
      scale,
      tool,
      swing = 0,
      recoil = 0,
      flash = 0,
      shotAge = Infinity,
      onDeck = false,
      carryMusket = false,
      portrait = false,
      phase = null,
    ) {
      if (tool === "axe" || tool === "shovel" || tool === "combatPick") {
        drawRigAxeProfile(c, x, y, angle, stride, scale, tool, swing, phase);
        return;
      }
      if (tool === "rod") {
        drawRigRodProfile(c, x, y, angle, scale);
        return;
      }
      {
        const gun = weaponModel(),
          aimK = Math.max(0, Math.min(1, swing));
        if (tool === "rifle" && gun) {
          if (gun.blade) drawRigBladeProfile(c, x, y, angle, scale, gun, aimK, shotAge);
          else if (gun.bow) drawRigBowProfile(c, x, y, angle, scale, aimK, shotAge);
          else drawRigRifleProfile(c, x, y, angle, scale, gun, aimK, recoil, flash, shotAge);
          return;
        }
      }
      if (tool === "pick") {
        drawRigPickProfile(c, x, y, angle, stride, scale, swing, phase);
        return;
      }
      if (!tool || tool === "rifle") {
        drawWalkingAdventurer(c, x, y, angle, phase ?? 0, phase != null || stride !== 0, scale, portrait);
        return;
      }
      const head = equippedItem("head"),
        shirt = equippedItem("shirt"),
        pants = equippedItem("pants"),
        shoes = equippedItem("shoes");
      const dir = Math.cos(angle) < 0 ? -1 : 1,
        bob = phase === null ? Math.abs(stride) * 0.3 : 0.46 * (1 - Math.abs(Math.cos(phase)));
      const baseShirt = partie.outfit.shirt === "base:shirt",
        basePants = partie.outfit.pants === "base:pants";
      c.save();
      c.translate(x, y);
      c.scale(dir * scale * originWidth() * 0.95, scale * 1.095);
      c.fillStyle = "rgba(30,23,19,.25)";
      c.beginPath();
      c.ellipse(0, 1, 7, 2.7, 0, 0, 7);
      c.fill();
      const model = weaponModel(),
        aiming = tool === "rifle" && !!model,
        aim = aiming ? Math.max(0, Math.min(1, swing)) : 0;
      const stance = aim * 0.51 + (onDeck ? 0.22 + recoil * 0.19 : 0);
      const shoulder = aim * 2.05 - recoil * 2.65,
        compression = aim * 0.8 + recoil * (onDeck ? 1.4 : 0.85);
      c.translate(0, -bob + (onDeck ? 0.65 + Math.sin(gameTime * 2.1) * 0.35 : 0));
      c.strokeStyle = "#503932";
      c.lineWidth = 0.7;
      c.lineJoin = "round";
      c.lineCap = "round";
      const clothSway = phase === null ? stride : Math.sin(phase - 0.68);
      drawQuarterCape(c, true, false, clothSway * 0.9);
      const form = (fill, path, edge = true) => adventurerForm(c, fill, path, edge ? "#503932" : null);
      const leg = (step, shade, boot, side) => {
        const dx = step * 4.7 + (portrait ? side * 2.16 : 0),
          lift = phase === null ? Math.max(0, step) * 1.25 : Math.max(0, Math.cos(phase) * side) * 1.95;
        const knee = dx * 0.51 + 0.65 + lift * 0.5,
          hip = (portrait ? side * 1.15 : 0) + stride * 0.38;
        if (basePants) {
          form(originTone("#d2a083"), () => {
            c.moveTo(knee - 1.65, -5.2 - lift);
            c.lineTo(knee + 1.15, -5.2 - lift);
            c.lineTo(dx + 1.1, -1.9 - lift);
            c.lineTo(dx - 1.4, -1.9 - lift);
          });
        }
        const hem = basePants ? -4.2 : -1.85;
        form(shade, () => {
          c.moveTo(hip - 2.12, -11);
          c.quadraticCurveTo(knee - 1.85, -6.85, dx - 1.28, hem - lift);
          c.lineTo(dx + 1.13, hem - lift);
          c.quadraticCurveTo(knee + 1.7, -6.85, hip + 1.95, -10.85);
        });
        if (basePants) {
          if (side > 0) drawKneePatch(c, knee, -6.65 - lift, -step * 0.13);
          adventurerLine(c, "#b49370", 0.38, () => {
            c.moveTo(hip + 0.8, -9.9);
            c.quadraticCurveTo(knee + 0.1, -7.6, dx + 0.25, hem - lift - 0.8);
          });
          c.strokeStyle = "#bf9c73";
          c.lineWidth = 0.62;
          c.beginPath();
          c.moveTo(dx - 1.3, hem - 0.25 - lift);
          c.lineTo(dx + 1, hem - 0.25 - lift);
          c.stroke();
          c.strokeStyle = "#503932";
          c.lineWidth = 0.7;
        }
        if (shoes === MAGIC_GEAR[FISH_BOOTS] || shoes === MAGIC_GEAR[MANGROVE_BOOTS]) {
          drawFishingBoot(c, dx, -lift, shoes === MAGIC_GEAR[MANGROVE_BOOTS], true);
          return;
        }
        form(boot || shade, () => {
          c.moveTo(dx - 1.5, (boot ? -3 : -2) - lift);
          c.lineTo(dx + 1.4, (boot ? -2.9 : -1.8) - lift);
          c.quadraticCurveTo(dx + 1.6, -1.8 - lift, dx + 3, -1.4 - lift);
          c.quadraticCurveTo(dx + 4.1, -0.1 - lift, dx + 2.2, 0.3 - lift);
          c.lineTo(dx - 1.5, 0.2 - lift);
        });
        if (boot) drawTrailBootDetails(c, dx, -lift, true);
      };
      leg(
        -stride - stance,
        basePants ? "#77583f" : pants?.color || originTone("#bd8d75"),
        partie.outfit.shoes === "base:shoes" ? "#513d35" : shoes?.color,
        -1,
      );
      if (model && !model.blade && carryMusket && (!aiming || aim === 0))
        drawSlungMusket(c, model, portrait ? -5.7 : -4.2, -14.6 + stride * 0.26, -1.1 + stride * 0.09);
      c.save();
      c.transform(1, 0, -shoulder / 9, 1 - compression / 16, -shoulder, compression * 0.45);
      if (baseShirt) {
        c.save();
        c.translate(portrait ? -4.9 : -4.3, -11.35);
        c.scale(portrait ? 0.88 : 0.9, 0.88);
        c.rotate(stride * 0.18 + (onDeck ? Math.sin(gameTime * 2.1) * 0.1 : 0));
        form("#9d825f", () => {
          c.moveTo(-3.7, -3.3);
          c.quadraticCurveTo(-0.5, -4.2, 2.3, -2.7);
          c.lineTo(2, 2.6);
          c.quadraticCurveTo(-0.4, 3.7, -3.4, 2.7);
        });
        form("#c5ad83", () => {
          c.moveTo(-3.7, -3.3);
          c.quadraticCurveTo(-0.5, -4.2, 2.3, -2.7);
          c.quadraticCurveTo(0.9, -0.6, -0.5, -0.7);
          c.quadraticCurveTo(-2.1, -0.6, -3.7, -3.3);
        });
        c.fillStyle = "#705747";
        c.fillRect(-0.7, -1.2, 1, 1.4);
        c.restore();
      } else if (shirt) {
        form("#735646", () => {
          c.moveTo(-4.4, -16.5);
          c.quadraticCurveTo(-8.4, -19, -9, -14);
          c.quadraticCurveTo(-10, -7, -5.9, -6.8);
          c.quadraticCurveTo(-4, -6.5, -2.7, -9.2);
        });
        form(
          "#a17c5d",
          () => {
            c.moveTo(-5, -16);
            c.quadraticCurveTo(-8.3, -17.3, -8.7, -13);
            c.quadraticCurveTo(-6.4, -11.7, -4.2, -13);
          },
          false,
        );
      }
      if (portrait && !tool) {
        adventurerLine(c, "#684a3b", 1.8, () => {
          c.moveTo(-1.4, -16.8);
          c.quadraticCurveTo(0.1, -12.5, 3.05, -10.4);
        });
        iconOval(c, 3.1, -10.15, 0.9, 1.14, originTone("#d7a283"), -0.3, "#503932");
        if (partie.outfit.ring2) drawWornRing(c, equippedItem("ring2"), 3.25, -10.2);
      }
      form(shirt?.color || originTone("#dca88c"), () => {
        c.moveTo(-2.8, -18.9);
        c.quadraticCurveTo(2.76, -19.63, 4.93, -16.27);
        c.quadraticCurveTo(4.31, -14.21, 3.11, -12.8);
        c.lineTo(3.03, -10.54);
        c.quadraticCurveTo(-0.12, -9.55, -3.47, -10.36);
        c.quadraticCurveTo(-3.48, -13.04, -5.31, -15.87);
        c.quadraticCurveTo(-4.75, -18.21, -2.8, -18.9);
      });
      if (baseShirt) drawLinenSeams(c, shirt, false);
      if (pants && shirt) drawAdventurerBelt(c, true, false);
      if (shirt && !baseShirt)
        form(
          "#776b50",
          () => {
            c.moveTo(-3.9, -16.8);
            c.quadraticCurveTo(-1.6, -17.2, -0.8, -15);
            c.quadraticCurveTo(-1.8, -11.5, -0.2, -8);
            c.lineTo(-4.2, -8.3);
            c.quadraticCurveTo(-3.2, -13.1, -4.5, -15.7);
          },
          false,
        );
      if (baseShirt) {
        c.strokeStyle = "#96795a";
        c.lineWidth = 1.15;
        c.beginPath();
        c.moveTo(1.9, -16.8);
        c.quadraticCurveTo(-0.8, -12.8, -4, -10.3);
        c.stroke();
        c.strokeStyle = "rgba(137,108,78,.55)";
        c.lineWidth = 0.55;
        c.beginPath();
        c.moveTo(-0.3, -17.2);
        c.lineTo(2.4, -14.8);
        c.lineTo(3.2, -16.3);
        c.stroke();
        c.strokeStyle = "#503932";
        c.lineWidth = 0.7;
      }
      if (model && !model.blade && carryMusket) {
        const strap = () => {
          c.beginPath();
          c.moveTo(0.2, -17.8);
          c.quadraticCurveTo(1.1, -13.8, -3.7, -8.7);
        };
        strap();
        c.strokeStyle = "#514033";
        c.lineWidth = 1.95;
        c.stroke();
        strap();
        c.strokeStyle = "#af8056";
        c.lineWidth = 0.95;
        c.stroke();
        c.strokeStyle = "#d5b477";
        c.lineWidth = 0.6;
        c.strokeRect(-0.25, -12.5, 1.65, 1.5);
        c.strokeStyle = "#503932";
        c.lineWidth = 0.7;
      }
      if (baseShirt) {
        c.strokeStyle = "#b99b77";
        c.lineWidth = 0.55;
        c.beginPath();
        c.moveTo(2.8, -10.5);
        c.lineTo(1, -9.7);
        c.moveTo(2.55, -9.9);
        c.lineTo(1.5, -9.15);
        c.stroke();
        c.strokeStyle = "#503932";
        c.lineWidth = 0.7;
      }
      c.restore();
      leg(stride + stance * 0.8, pants?.color || originTone("#e1ad90"), shoes?.color, 1);
      if (!pants) {
        form("#536176", () => {
          c.moveTo(-3.65, -10.65);
          c.quadraticCurveTo(0, -9.7, 3.65, -10.55);
          c.lineTo(3, -8.15);
          c.quadraticCurveTo(0.3, -8.2, -0.45, -7.15);
          c.quadraticCurveTo(-2, -8.75, -3.25, -8.35);
        });
      }
      if (!shirt) {
        c.strokeStyle = "rgba(150,94,75,.52)";
        c.beginPath();
        c.moveTo(0.8, -16);
        c.quadraticCurveTo(2.5, -15.6, 2.7, -14.6);
        c.stroke();
        c.strokeStyle = "#503932";
      }
      c.save();
      c.translate(shoulder, compression + aim * 0.7);
      c.translate(0, -21);
      c.rotate(aim * 0.13 - recoil * 0.16);
      c.translate(0, 21);
      form(originTone("#c58f73"), () => {
        c.moveTo(-1.75, -21.5);
        c.lineTo(2.44, -21.46);
        c.quadraticCurveTo(1.63, -18.46, 2.72, -17.55);
        c.quadraticCurveTo(-0.2, -15.6, -2.4, -17.4);
      });
      c.save();
      c.translate(0, 0.78);
      drawAdventurerHead(c, head, stride, "side", clothSway);
      c.restore();
      if (aiming && flash > 0 && !model.bow && !model.blade) {
        c.save();
        c.globalCompositeOperation = "screen";
        c.globalAlpha = flash * 0.24;
        iconOval(c, 1.8, -22.1, 2.55, 2.8, "#ffbc7b", -0.18);
        c.restore();
      }
      c.restore();
      if (partie.outfit.utility) {
        c.save();
        c.translate(portrait ? -5.2 : -3.4, -9.7);
        c.scale(0.76, 0.76);
        drawFieldAccessory(c, partie.outfit.utility);
        c.restore();
      }
      if (model?.blade && (!aiming || (carryMusket && aim === 0)))
        drawHipBlade(c, model, -2.2, -9.4, 2.03, stride * 0.52);
      const amulet = equippedItem("amulet");
      if (amulet) drawWornAmulet(c, amulet, 3.12, -13.48, true, portrait);
      if (tool === "rod") {
        const path = () => {
          c.moveTo(1.35, -15.5);
          c.quadraticCurveTo(3.12, -11.55, 4.1, -10);
        };
        adventurerLine(c, "#513b34", 2.7, path);
        adventurerLine(c, shirt?.color || originTone("#dca68a"), 1.65, path);
        iconOval(c, 4.1, -10, 1.14, 0.92, originTone("#dfad8d"), -0.35, "#765850");
        const ring = equippedRelic(CAPTAIN_RING)
          ? MAGIC_GEAR[CAPTAIN_RING]
          : equippedItem("ring1") || equippedItem("ring2");
        if (ring) drawWornRing(c, ring, 4.37, -10.05, -0.38);
        c.restore();
        return;
      }
      if (aiming && (!carryMusket || aim > 0)) {
        if (model.blade) {
          const strike = shotAge >= 0 && shotAge < 0.32;
          const draw = portrait ? 1 : shotAge === Infinity ? aim : 1;
          const recover = shotAge >= 0.32 ? musketEase((shotAge - 0.32) / 0.24) : 0;
          const gripX = -2.2 + 7.2 * draw * (1 - recover),
            gripY = -9.4 - 3.6 * draw * (1 - recover);
          const sweep = portrait
            ? -0.52
            : strike
              ? -1.35 + musketEase(shotAge / 0.26) * 1.95
              : 2.03 * (1 - draw + recover) - 0.81 * draw * (1 - recover);
          const arm = () => {
            c.moveTo(1.35, -15.5);
            c.quadraticCurveTo(gripX * 0.45 + 1, -10.9, gripX, gripY);
          };
          adventurerLine(c, "#503932", 2.85, arm);
          adventurerLine(c, shirt?.color || originTone("#dca88c"), 1.7, arm);
          c.save();
          c.translate(gripX, gripY);
          c.rotate(sweep);
          if (!portrait && shotAge >= 0 && shotAge < 0.29) {
            c.strokeStyle = "rgba(" + combatTint(model.element) + "," + 0.65 * (1 - shotAge / 0.29) + ")";
            c.lineWidth = 1.6;
            c.beginPath();
            c.arc(0, 0, 18, -1.05, 0.12);
            c.stroke();
          }
          c.scale(0.55 + 0.12 * draw * (1 - recover), 0.55 + 0.12 * draw * (1 - recover));
          drawBlade(c, model);
          c.restore();
          iconOval(c, gripX, gripY, 1.12, 0.9, originTone("#dda98b"), 0, "#503932");
        } else if (model.bow) drawBowStance(c, aim, shotAge, shirt?.color, portrait);
        else
          drawRifleStance(
            c,
            model,
            angle,
            aim,
            recoil,
            flash,
            shotAge,
            shirt?.color,
            carryMusket,
            shoulder,
            compression,
            portrait,
          );
        c.restore();
        return;
      }
      if (tool === "axe" || tool === "shovel" || tool === "combatPick") {
        drawAxeStance(c, swing, shirt?.color, tool);
        c.restore();
        return;
      }
      if (portrait && !tool) {
        const skin = originTone("#dfa989");
        form(skin, () => {
          c.moveTo(-1.85, -14);
          c.quadraticCurveTo(-2.1, -11.4, -1.3, -10.3);
          c.lineTo(-0.3, -7.8);
          c.quadraticCurveTo(0.25, -6.95, 0.93, -7.55);
          c.quadraticCurveTo(1.45, -8.12, 0.86, -9.1);
          c.lineTo(0.24, -11.5);
          c.lineTo(0.44, -13.6);
        });
        form(
          shirt?.color || skin,
          () => {
            c.moveTo(-2.4, -17.42);
            c.quadraticCurveTo(-2.85, -16.7, -2.65, -15.35);
            c.lineTo(-2.17, -13.05);
            c.quadraticCurveTo(-0.97, -12.66, 0.55, -13.22);
            c.lineTo(0.75, -15.62);
            c.quadraticCurveTo(0.65, -16.8, -0.15, -17.1);
            c.quadraticCurveTo(-1.4, -17.7, -2.4, -17.42);
          },
          false,
        );
        if (shirt)
          adventurerLine(c, "#a58867", 0.38, () => {
            c.moveTo(0.5, -15.0);
            c.lineTo(-0.26, -14.35);
            c.moveTo(-2.17, -13.05);
            c.quadraticCurveTo(-0.97, -12.66, 0.55, -13.22);
          });
        const nearRing = equippedItem("ring1");
        if (nearRing) drawWornRing(c, nearRing, 0.52, -8);
        c.restore();
        return;
      }
      c.save();
      c.translate(portrait ? 2.6 : 1.45, -15.05);
      c.rotate(tool === "pick" ? -swing - stride * 0.37 : -stride * 0.46 + (portrait ? 0.13 : 0));
      form(baseShirt ? "#ecdfc4" : shirt?.color || originTone("#e1aa8c"), () => {
        c.moveTo(-1.5, -0.6);
        c.quadraticCurveTo(0.65, -1.35, 1.65, 0.22);
        c.quadraticCurveTo(2.25, 1.95, 1.25, 3.1);
        c.quadraticCurveTo(0.18, 3.45, -1.25, 2.9);
        c.quadraticCurveTo(-1.8, 1, -1.5, -0.6);
      });
      form(originTone("#e1aa8c"), () => {
        c.moveTo(-1, 3);
        c.quadraticCurveTo(0.6, 3.6, 1.55, 3.1);
        c.lineTo(1.75, 5.05);
        c.quadraticCurveTo(1, 6.4, -0.25, 5.7);
        c.quadraticCurveTo(-1.1, 4.6, -1, 3);
      });
      if (baseShirt)
        adventurerLine(c, "#b29872", 0.69, () => {
          c.moveTo(-1.28, 2.38);
          c.quadraticCurveTo(0.27, 3.25, 1.65, 2.48);
        });
      const ring = equippedItem("ring1") || equippedItem("ring2");
      if (ring) drawWornRing(c, ring, 0.85, 5.05);
      if (tool === "pick") {
        c.translate(1, 4);
        c.rotate(-0.85);
        c.strokeStyle = "#795638";
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(9, 0);
        c.stroke();
        c.strokeStyle = ["#8a8f96", "#b8bcc2", "#d8dce4"][mine.pick];
        c.beginPath();
        c.moveTo(9, -3.6);
        c.quadraticCurveTo(10.8, 0, 9, 3.6);
        c.stroke();
      }
      c.restore();
      c.restore();
    }
    function advAxe(c) {
      const haft = () => {
        c.moveTo(-5, 1);
        c.quadraticCurveTo(1, -1, 7, -0.6);
        c.quadraticCurveTo(12, -0.3, 16, -1);
      };
      adventurerLine(c, "#483124", 2.8, haft);
      adventurerLine(c, "#a66b3d", 1.8, haft);
      adventurerLine(c, "#d8a46b", 0.55, () => {
        c.moveTo(-4, 0.6);
        c.quadraticCurveTo(1, -0.7, 8, -0.65);
      });
      adventurerForm(
        c,
        "#525f66",
        () => {
          c.moveTo(13, -2.8);
          c.lineTo(16.7, -2.7);
          c.lineTo(17.4, 0.3);
          c.quadraticCurveTo(18, 1.8, 20.2, 3.1);
          c.quadraticCurveTo(17.3, 6.8, 12.1, 7.7);
          c.lineTo(12.9, 5.2);
          c.lineTo(11.8, 4.7);
          c.quadraticCurveTo(13.8, 1, 13, -2.8);
        },
        "#32383c",
      );
      adventurerLine(c, "#d7e2de", 0.85, () => {
        c.moveTo(19.6, 3.4);
        c.quadraticCurveTo(17, 6.2, 12.7, 7.3);
      });
      adventurerLine(c, "#8e9b9c", 0.6, () => {
        c.moveTo(14.6, -1.6);
        c.quadraticCurveTo(14.7, 1.9, 13.7, 3.9);
      });
    }
    function drawAxeStance(c, phase, shirt, tool = "axe") {
      const liftEnd = 0.3;
      let tilt, x, y;
      if (phase < liftEnd) {
        const p = musketEase(phase / liftEnd);
        tilt = -0.72 - 1.52 * p;
        x = 6 - 4 * p;
        y = -11 - 7 * p;
      } else if (phase < AXE_IMPACT) {
        const p = ((phase - liftEnd) / (AXE_IMPACT - liftEnd)) ** 1.65;
        tilt = -2.24 + 2.48 * p;
        x = 2 + 6 * p;
        y = -18 + 7 * p;
      } else {
        const p = musketEase((phase - AXE_IMPACT) / (1 - AXE_IMPACT));
        tilt = 0.24 - 0.96 * p;
        x = 8 - 2 * p;
        y = -11 + p * 0.6;
      }
      const co = Math.cos(tilt),
        sn = Math.sin(tilt);
      const hands = [
        { x: x + 4 * co, y: y + 4 * sn },
        { x: x - co, y: y - sn },
      ];
      const arm = (hand, sx, far) => {
        const ex = (sx + hand.x) * 0.5 - (far ? 1.5 : 2.4),
          ey = (hand.y - 16) * 0.5 + (far ? 1.6 : 2.8);
        const upper = () => {
          c.moveTo(sx, -16);
          c.lineTo(ex, ey);
        };
        const lower = () => {
          c.moveTo(ex, ey);
          c.lineTo(hand.x, hand.y);
        };
        adventurerLine(c, "#503932", 3.35, upper);
        adventurerLine(c, shirt || "#cf9376", 2.45, upper);
        adventurerLine(c, "#503932", 2.7, lower);
        adventurerLine(c, far ? "#c59072" : "#e2aa8e", 1.85, lower);
      };
      arm(hands[0], -2.9, true);
      c.save();
      c.translate(x, y);
      c.rotate(tilt);
      if (tool === "axe") advAxe(c);
      else {
        const haft = () => {
          c.moveTo(-5, 0);
          c.lineTo(16, 0);
        };
        adventurerLine(c, "#50362b", 2.5, haft);
        adventurerLine(c, "#b78049", 1.3, haft);
        if (tool === "combatPick") {
          const head = () => {
            c.moveTo(12, -6);
            c.quadraticCurveTo(18, -3, 17, 1);
            c.quadraticCurveTo(16, 4, 12, 6);
          };
          adventurerLine(c, "#414951", 2.6, head);
          adventurerLine(c, "#a3b0b6", 1.4, head);
        } else
          adventurerForm(
            c,
            "#929da1",
            () => {
              c.moveTo(14, -2.6);
              c.lineTo(20, -3.2);
              c.quadraticCurveTo(25, 0, 20, 3.2);
              c.lineTo(14, 2.6);
              c.closePath();
            },
            "#414951",
          );
      }
      c.restore();
      arm(hands[1], 1.5, false);
      for (const hand of hands) iconOval(c, hand.x, hand.y, 1.3, 1.1, "#e1aa8c", tilt, "#503932");
    }
    function drawRifleStance(
      c,
      model,
      heading,
      aim,
      recoil,
      flash,
      shotAge,
      shirt,
      carryMusket,
      shoulder,
      compression,
      portrait,
    ) {
      // Les points de contact sont calculés dans le repère du fusil.
      const restX = carryMusket ? -4.2 : -5.8,
        restY = carryMusket ? -14.6 : -13,
        restTilt = carryMusket ? -1.1 : -1.39;
      const x = portrait ? 5.2 : restX + (4.9 - restX) * aim + shoulder * 0.75 - recoil * 1.1;
      const y = portrait ? -11.7 : restY + (-18 - restY) * aim + compression - recoil * 0.6;
      const tilt = portrait ? -1.24 : restTilt * (1 - aim) + aim * Math.sin(heading) * 0.14 - recoil * 0.21;
      const size = portrait
        ? Math.min(0.59, 23 / model.length)
        : (carryMusket ? slungMusketScale(model) : 0.57) * (1 - aim) + 0.78 * aim;
      const co = Math.cos(tilt),
        sn = Math.sin(tilt);
      const point = (px, py) => ({ x: x + (px * co - py * sn) * size, y: y + (px * sn + py * co) * size });
      const support = point(model.length * 0.38, 1.3),
        grip = point(2.2, 1.5);
      const arm = (hand, sx, sy, elbowX, elbowY, far) => {
        c.lineCap = "round";
        c.lineJoin = "round";
        const path = () => {
          c.beginPath();
          c.moveTo(sx, sy);
          c.quadraticCurveTo(elbowX, elbowY, hand.x, hand.y);
        };
        path();
        c.strokeStyle = "#503932";
        c.lineWidth = far ? 2.35 : 2.85;
        c.stroke();
        path();
        c.strokeStyle = far ? "#b87e63" : "#d9a180";
        c.lineWidth = far ? 1.53 : 1.95;
        c.stroke();
        if (shirt) {
          const sleeve = 0.53,
            ex = (1 - sleeve) * ((1 - sleeve) * sx + 2 * sleeve * elbowX) + sleeve * sleeve * hand.x;
          const ey = (1 - sleeve) * ((1 - sleeve) * sy + 2 * sleeve * elbowY) + sleeve * sleeve * hand.y;
          adventurerLine(c, shirt, far ? 1.62 : 2.13, () => {
            c.moveTo(sx, sy);
            c.quadraticCurveTo(sx + (elbowX - sx) * sleeve, sy + (elbowY - sy) * sleeve, ex, ey);
          });
          iconOval(c, ex, ey, far ? 0.78 : 0.94, 0.54, "#b79c77", tilt);
        }
      };
      const hand = (p, far) => {
        c.fillStyle = flash > 0.15 ? (far ? "#edb08a" : "#ffc39b") : far ? "#c3937c" : "#e0aa8e";
        c.strokeStyle = "#6a4738";
        c.lineWidth = 0.48;
        c.beginPath();
        c.ellipse(p.x, p.y, 1.38, 1.06, tilt, 0, 7);
        c.fill();
        c.stroke();
      };
      arm(support, -0.9 + shoulder, -15.5 + compression, 3.8 + aim * 4, -10.4 + compression, true);
      c.save();
      c.translate(x, y);
      c.rotate(tilt);
      c.scale(size, size);
      drawCorsairMusket(c, model);
      if (flash > 0) {
        c.save();
        c.globalCompositeOperation = "screen";
        c.globalAlpha = flash * 0.34;
        c.fillStyle = "#ffaf60";
        c.fillRect(8, -3, model.length - 8, 1.3);
        c.restore();
        drawCorsairFlash(c, model.length, -1.65, flash);
      }
      c.restore();
      arm(grip, 1.15 + shoulder, -15.7 + compression, 1.4 + aim * 1.2 - recoil * 2, -10 + compression, false);
      hand(support, true);
      hand(grip, false);
      if (partie.outfit.ring1) drawWornRing(c, equippedItem("ring1"), grip.x - 0.42, grip.y, tilt);
      if (partie.outfit.ring2) drawWornRing(c, equippedItem("ring2"), support.x - 0.36, support.y, tilt);
      if (shotAge >= 0 && shotAge < MUSKET_RECOVERY) {
        const u = shotAge / MUSKET_RECOVERY,
          forward = Math.cos(heading) < 0 ? -1 : 1;
        const smokeTilt = Math.sin(heading) * 0.14;
        const muzzle = {
          x: 5.8 + (model.length * Math.cos(smokeTilt) + 1.65 * Math.sin(smokeTilt)) * 0.78,
          y: -17.45 + (model.length * Math.sin(smokeTilt) - 1.65 * Math.cos(smokeTilt)) * 0.78,
        };
        const wxLocal = Math.cos(weatherState.windA) * forward * wxWindStrength(),
          wyLocal = Math.sin(weatherState.windA) * wxWindStrength();
        c.save();
        const smoke = softDot("216,204,187");
        for (let i = 0; i < 3; i++) {
          const spread = 6 + u * (13 + i * 3),
            dx = (5 + i * 5) * (1 - Math.exp(-u * 4)) + wxLocal * u * 22;
          const dy = -3 - i * u * 2 - u * 12 + wyLocal * u * 12;
          c.globalAlpha = (1 - u) ** 1.5 * (0.58 - i * 0.11);
          c.drawImage(smoke, muzzle.x + dx - spread / 2, muzzle.y + dy - spread / 2, spread, spread * 0.88);
        }
        c.globalAlpha = 1;
        if (shotAge < 0.23) {
          c.lineWidth = 0.85;
          for (let i = 0; i < 6; i++) {
            const d = shotAge * (72 + i * 11),
              dx = d * co,
              dy = d * sn + (i - 2.5) * shotAge * 20;
            c.strokeStyle = "rgba(255,186,93," + (1 - shotAge / 0.23) + ")";
            c.beginPath();
            c.moveTo(muzzle.x + dx - 2.6, muzzle.y + dy);
            c.lineTo(muzzle.x + dx, muzzle.y + dy - 0.7);
            c.stroke();
          }
        }
        c.restore();
      }
    }
    function slungMusketScale(model) {
      return 0.43 * Math.min(1, 40 / model.length);
    }
    function drawHipBlade(c, model, x, y, angle, stride) {
      c.save();
      c.translate(x + stride * 0.48, y);
      adventurerLine(c, "#594235", 1.25, () => {
        c.moveTo(-2.1, -1.7);
        c.quadraticCurveTo(0.1, -1.05, 2.35, -1.4);
      });
      c.rotate(angle + stride * 0.18);
      c.scale(0.48, 0.48);
      drawBlade(c, model);
      iconShape(
        c,
        [
          [0.5, -2.6],
          [5.5, -2.05],
          [5.2, 2.5],
          [0.25, 2.3],
        ],
        "#79523c",
        "#4e3629",
      );
      adventurerLine(c, "#d2a36e", 0.75, () => {
        c.moveTo(2.75, -2.3);
        c.lineTo(2.6, 2.35);
      });
      iconOval(c, 3.95, -0.7, 0.42, 0.45, "#e6be87");
      c.restore();
    }
    function drawSlungMusket(c, model, x, y, angle) {
      if (model.blade) {
        drawHipBlade(c, model, x, y + 4, 1.4, 0);
        return;
      }
      if (model.bow) {
        c.save();
        c.translate(x - 1.1, y + 1.8);
        c.rotate(angle + 1.43);
        for (const x of [-1.23, 0.25, 1.17]) {
          adventurerLine(c, "#815d3c", 0.43, () => {
            c.moveTo(x, -7.9);
            c.lineTo(x, -3);
          });
          iconShape(
            c,
            [
              [x, -5.95],
              [x - 0.65, -7.12],
              [x, -8.41],
              [x + 0.62, -7.43],
            ],
            "#ded0a9",
            "#80684c",
          );
        }
        iconShape(
          c,
          [
            [-2.15, -4.6],
            [1.95, -4.6],
            [1.42, 4.7],
            [-1.45, 4.72],
          ],
          "#6d4937",
          "#41322a",
        );
        adventurerLine(c, "#c28f5e", 0.62, () => {
          c.moveTo(-1.85, -3.8);
          c.lineTo(1.68, -3.8);
          c.moveTo(-1.19, 3.54);
          c.lineTo(1.15, 3.54);
        });
        c.translate(3.8, 0.5);
        c.rotate(0.25);
        drawBow(c);
        c.restore();
        return;
      }
      const size = slungMusketScale(model);
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(size, size);
      drawCorsairMusket(c, model);
      c.restore();
    }
    function drawBow(c, draw = 0) {
      adventurerLine(c, "#cec3a0", 0.48, () => {
        c.moveTo(-2, -7.7);
        c.lineTo(-2 - draw, 0);
        c.lineTo(-2, 7.7);
      });
      const limb = () => {
        c.moveTo(-2, -7.7);
        c.bezierCurveTo(-1, -4.35, 2.2, -4.2, 2, 0);
        c.bezierCurveTo(2.2, 4.2, -1, 4.35, -2, 7.7);
      };
      adventurerLine(c, "#4b3528", 1.55, limb);
      adventurerLine(c, "#be8c59", 0.83, limb);
      adventurerLine(c, "#6e4d36", 1.78, () => {
        c.moveTo(2, -1.67);
        c.lineTo(2, 1.67);
      });
      for (const y of [-1.0, -0.33, 0.34, 1.02])
        adventurerLine(c, "#e2b783", 0.38, () => {
          c.moveTo(1.42, y + 0.19);
          c.lineTo(2.59, y - 0.16);
        });
    }
    function drawBlade(c, model) {
      const length = model.length - 6,
        edge = model.metal,
        element = model.element;
      if (element) {
        const glow = combatTint(element);
        c.save();
        c.globalAlpha = 0.57;
        c.drawImage(softDot(glow), 0, -5.5, length + 5, 10);
        adventurerLine(c, "rgba(" + glow + ",.5)", 3.2, () => {
          c.moveTo(2, -0.5);
          c.quadraticCurveTo(length * 0.5, -2, length - 1, -1.5);
        });
        c.restore();
      }
      adventurerLine(c, "#382a25", 3, () => {
        c.moveTo(-6, 0);
        c.lineTo(1, 0);
      });
      for (const x of [-4.9, -3.7, -2.5])
        adventurerLine(c, "#93684b", 0.55, () => {
          c.moveTo(x, -1.02);
          c.lineTo(x + 0.44, 0.9);
        });
      iconOval(c, -6.04, 0, 1.18, 1.22, "#aa8252", 0, "#47332b");
      adventurerLine(c, "#735234", 2.55, () => {
        c.moveTo(0.55, -3.25);
        c.quadraticCurveTo(-1.55, 0, 0.2, 3.55);
      });
      adventurerLine(c, "#d4aa62", 1.13, () => {
        c.moveTo(0.55, -3.25);
        c.quadraticCurveTo(-1.55, 0, 0.2, 3.55);
      });
      iconShape(
        c,
        [
          [1, -2.3],
          [length - 7, -2.2],
          [length, model.element === "storm" ? -4 : -2.5],
          [length - 4, 1.6],
          [1, 2],
        ],
        edge,
        "#4c4545",
      );
      adventurerLine(c, element ? "#fff9ed" : "#fff1cf", element ? 1.05 : 0.55, () => {
        c.moveTo(2, -0.5);
        c.lineTo(length - 4, -1);
      });
      if (element) {
        const glow = combatTint(element),
          x = length * 0.76;
        prestigeGlint(c, x, -2, 4, glow, 0.38 + 0.26 * Math.sin(performance.now() / 180));
        iconShape(
          c,
          [
            [3, -1.38],
            [4.35, -0.1],
            [3, 0.94],
            [1.85, -0.2],
          ],
          "#f9ecd1",
          edge,
        );
      } else
        adventurerLine(c, "#7c8990", 0.53, () => {
          c.moveTo(3, 0.65);
          c.lineTo(length - 7, 0.08);
        });
      if (element === "ice") {
        for (const f of [0.26, 0.52, 0.73]) {
          const x = length * f;
          iconShape(
            c,
            [
              [x - 1.8, -1.5],
              [x + 0.6, -5],
              [x + 2.35, -1.4],
            ],
            "#ccf5ff",
            "#6eafcc",
          );
        }
      } else if (element === "fire") {
        for (const f of [0.24, 0.48, 0.72]) {
          const x = length * f,
            h = 2.1 + Math.sin(gameTime * 11 + f * 21);
          c.fillStyle = "#ff904a";
          c.beginPath();
          c.moveTo(x - 1.8, -1.1);
          c.quadraticCurveTo(x - 2.8, -3, x - 0.65, -4 - h);
          c.quadraticCurveTo(x - 0.2, -2.7, x + 1.8, -1.1);
          c.closePath();
          c.fill();
        }
      } else if (element === "curse") {
        // runes spectrales vertes qui pulsent sur la lame du roi
        const p = 0.55 + 0.35 * Math.sin(gameTime * 4);
        c.fillStyle = "rgba(150,235,140," + p + ")";
        for (const f of [0.3, 0.5, 0.7]) c.fillRect(length * f - 0.9, -1.6, 1.8, 1.8);
      } else if (element === "storm") {
        const bend = Math.sin(gameTime * 10) * 0.65;
        adventurerLine(c, "#f1e5ff", 1.1, () => {
          c.moveTo(2, -1);
          c.lineTo(length * 0.4, -4 + bend);
          c.lineTo(length * 0.53, -1);
          c.lineTo(length * 0.75, -4 - bend);
          c.lineTo(length - 1, -2);
        });
      }
    }
    function drawArrowSprite(c, x, y, angle, id = "r:fleche") {
      const A = ARROWS[id] || ARROWS["r:fleche"];
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      adventurerLine(c, "#875f3b", 1.05, () => {
        c.moveTo(-13, 0);
        c.lineTo(-2, 0);
      });
      iconShape(
        c,
        [
          [-13, 0],
          [-15, -1.7],
          [-10, -0.2],
          [-10, 0.45],
          [-15, 1.45],
        ],
        "#eee0b1",
      );
      iconShape(
        c,
        [
          [0, 0],
          [-3.35, -1.45],
          [-2.7, 0],
          [-3.35, 1.45],
        ],
        A.tip,
      );
      if (A.element === "fire" || A.element === "ice" || A.element === "light") {
        c.save();
        c.globalAlpha = 0.6;
        c.drawImage(softDot(A.rgb), -10, -7, 16, 14);
        c.restore();
      }
      c.restore();
    }
    function drawBowStance(c, aim, age, shirt, portrait) {
      const released = age >= 0 && age < 0.24,
        draw = released ? 0 : aim * 5;
      const x = portrait ? 8 : 4.3 + aim * 5.7,
        y = portrait ? -15 : -10.8 - aim * 4.5;
      const arm = (sx, sy, ex, ey, hx, hy) => {
        const path = () => {
          c.moveTo(sx, sy);
          c.quadraticCurveTo(ex, ey, hx, hy);
        };
        adventurerLine(c, "#503932", 2.65, path);
        adventurerLine(c, "#dda98b", 1.8, path);
        if (shirt)
          adventurerLine(c, shirt, 1.85, () => {
            c.moveTo(sx, sy);
            c.quadraticCurveTo((sx + ex) / 2, (sy + ey) / 2, (sx + 2 * ex + hx) / 4, (sy + 2 * ey + hy) / 4);
          });
        iconOval(c, hx, hy, 0.88, 0.86, "#dda98b", 0, "#654533");
      };
      arm(-1.3, -15.1, 3, -11.1, x + 1.5, y);
      c.save();
      c.translate(x, y);
      c.rotate(portrait ? 0.22 : 0.28 * (1 - aim));
      c.scale(0.88, 0.88);
      drawBow(c, draw);
      if (aim > 0.08 && !released && (age === Infinity || age > MUSKET_RECOVERY))
        drawArrowSprite(c, 13 - draw, 0, 0, partie.selectedArrow);
      c.restore();
      const gripX = x - (2 + draw) * 0.88;
      arm(1.35, -15.6, 1.9, -10.55, gripX, y + 0.37);
      if (partie.outfit.ring1) drawWornRing(c, equippedItem("ring1"), gripX, y + 0.42);
      if (partie.outfit.ring2) drawWornRing(c, equippedItem("ring2"), x + 1.5, y + 0.3);
    }
    function drawCorsairMusket(c, model) {
      const long = model === FIELD_GEAR.corsair,
        slim = model === FIELD_GEAR.cutter,
        L = model.length;
      const stock = long ? -12 : slim ? -9.5 : -11.5;
      const fore = long ? 35 : slim ? 23 : 16;
      const brass = long ? "#e0af61" : slim ? "#aeb6b6" : "#b78d58";
      const wood = c.createLinearGradient(0, -4, 0, 5);
      wood.addColorStop(0, model.wood);
      wood.addColorStop(0.5, model.wood);
      wood.addColorStop(1, "#4a2d25");
      c.lineJoin = "round";
      c.lineCap = "round";
      c.fillStyle = wood;
      c.strokeStyle = "#312822";
      c.lineWidth = 1.15;
      c.beginPath();
      c.moveTo(stock, -3);
      c.quadraticCurveTo(stock + 3, -3.65, -1, -1.3);
      c.lineTo(fore, -1.1);
      c.lineTo(fore - 1, 1.4);
      c.quadraticCurveTo(13, 2.6, 5, 2.45);
      c.quadraticCurveTo(1, 2.25, -2, 3.5);
      c.quadraticCurveTo(stock + 3, 6.5, stock, 5);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = "#d09a69";
      c.lineWidth = 0.62;
      c.beginPath();
      c.moveTo(stock + 1.8, 3.5);
      c.quadraticCurveTo(-6, 3.7, -1, 1);
      c.moveTo(7, 1.2);
      c.lineTo(fore - 3, 0.35);
      c.stroke();
      if (long) {
        adventurerLine(c, "#aa7651", 0.46, () => {
          c.moveTo(stock + 2.36, 1.95);
          c.quadraticCurveTo(stock + 5.9, 2.03, -2.6, 0.7);
          c.moveTo(stock + 2.4, 4.32);
          c.lineTo(stock + 5.8, 4.14);
        });
        iconShape(
          c,
          [
            [stock + 2.35, -0.93],
            [stock + 5.05, -1.08],
            [stock + 5.77, 0.11],
            [stock + 4.25, 1.44],
            [stock + 2.75, 0.79],
          ],
          "#b08250",
          "#623f2e",
        );
        iconOval(c, stock + 4.08, 0.08, 0.44, 0.44, "#f3cc83");
      }
      c.fillStyle = brass;
      c.fillRect(stock - 0.4, -3, 1.55, 8);
      c.strokeStyle = "#5a4538";
      c.lineWidth = 0.75;
      c.beginPath();
      c.ellipse(3.3, 2.05, 2.6, 2.15, 0, 0, 7);
      c.stroke();
      c.fillStyle = model.metal;
      c.strokeStyle = "#28282a";
      c.lineWidth = 0.92;
      const barrelTop = slim ? -2.55 : -3.58;
      c.beginPath();
      c.moveTo(1.15, barrelTop);
      c.lineTo(L - 6, barrelTop);
      c.lineTo(L - 1, barrelTop - (long ? 1.2 : 0.45));
      c.lineTo(L - 1, 0.2 + (long ? 1.1 : 0.25));
      c.lineTo(L - 6, -0.2);
      c.lineTo(1.15, -0.2);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = "#a4a5a0";
      c.lineWidth = 0.65;
      c.beginPath();
      c.moveTo(4, barrelTop + 0.75);
      c.lineTo(L - 3, barrelTop + 0.75);
      c.stroke();
      c.fillStyle = brass;
      for (const x of model.bands) {
        c.fillRect(x, barrelTop - 0.45, long ? 2.2 : 1.45, x < fore ? 5 : 3.55);
        c.fillStyle = "#f1d6a2";
        c.fillRect(x + 0.27, barrelTop - 0.25, 0.45, 2.55);
        c.fillStyle = brass;
      }
      c.fillRect(1, -0.8, 6.8, 2.15);
      c.fillStyle = "#43342a";
      c.fillRect(2.05, -0.3, 1, 1.02);
      c.fillRect(6.1, -0.3, 0.65, 0.65);
      c.strokeStyle = "#343037";
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(1.8, -0.5);
      c.lineTo(0.6, -4.75);
      c.lineTo(2.7, -4.45);
      c.stroke();
      const collar = long ? 5.8 : slim ? 3.6 : 4.55;
      c.fillStyle = brass;
      c.fillRect(L - 2.25, -1.65 - collar / 2, 1.95, collar);
      c.fillStyle = "#292a2b";
      c.fillRect(L - 1.15, -1.65 - collar * 0.38, 1.15, collar * 0.76);
      c.fillRect(L - 6, barrelTop - 1.25, 1.1, 1.5);
    }
    function drawCorsairFlash(c, x, y, k) {
      c.save();
      c.translate(x, y);
      const length = 24 + 12 * k,
        width = 7 + 6 * k;
      c.save();
      c.globalAlpha *= k * 0.55;
      c.drawImage(softDot("255,147,55"), -11, -17, 42, 34);
      c.restore();
      c.globalAlpha *= Math.min(1, k * 1.4);
      c.fillStyle = "#e9682e";
      c.strokeStyle = "#914124";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, -2);
      c.lineTo(length * 0.29, -width * 0.8);
      c.lineTo(length * 0.27, -width * 0.32);
      c.lineTo(length * 0.79, -width * 0.75);
      c.lineTo(length * 0.65, -width * 0.19);
      c.lineTo(length, 0);
      c.lineTo(length * 0.63, width * 0.21);
      c.lineTo(length * 0.72, width * 0.67);
      c.lineTo(length * 0.26, width * 0.35);
      c.lineTo(length * 0.31, width * 0.83);
      c.lineTo(0, 2);
      c.closePath();
      c.stroke();
      c.fill();
      c.fillStyle = "#ffe4a3";
      c.beginPath();
      c.moveTo(0, -1.5);
      c.quadraticCurveTo(length * 0.22, -width * 0.56, length * 0.69, -0.4);
      c.quadraticCurveTo(length * 0.26, width * 0.45, 0, 1.5);
      c.fill();
      c.fillStyle = "#fff6d7";
      c.beginPath();
      c.ellipse(length * 0.11, 0, length * 0.12, 2.1, 0, 0, 7);
      c.fill();
      c.restore();
    }

    function advMachete(g) {
      // machette en fourreau sur la hanche gauche
      g.save();
      g.translate(-1.2, -5.2);
      g.rotate(0.18);
      g.fillStyle = "#5e3e22";
      g.beginPath();
      g.moveTo(-6.6, -0.3);
      g.quadraticCurveTo(-7.4, 0.6, -6.4, 1.2);
      g.lineTo(-0.6, 0.9);
      g.lineTo(-0.6, -0.6);
      g.closePath();
      g.fill();
      g.strokeStyle = "#3a2414";
      g.lineWidth = 0.3;
      g.stroke();
      g.fillStyle = "#c9a46a";
      g.fillRect(-4.2, -0.6, 0.5, 1.6);
      g.fillStyle = "#2a1a10";
      g.fillRect(-0.6, -0.75, 0.7, 1.8);
      g.fillStyle = "#3e2a1a";
      g.beginPath();
      g.roundRect(0, -0.55, 2.4, 1.1, 0.5);
      g.fill();
      g.restore();
    }
    // ================= L'AVENTURIER (vu de dessus, regarde vers +x) =================
    function advTorso(k) {
      const g = ctx;
      g.save();
      g.scale(k, k);
      g.fillStyle = "#6e4421";
      g.beginPath();
      g.roundRect(-6.6, -3.2, 3.8, 6.4, 1.3);
      g.fill();
      g.fillStyle = "#8a5a2e";
      g.beginPath();
      g.roundRect(-6.6, -3.2, 1.8, 6.4, 1);
      g.fill();
      g.fillStyle = "#d8b06a";
      g.fillRect(-5.4, -0.5, 0.9, 1);
      g.fillStyle = "#6f8fa0";
      g.beginPath();
      g.arc(-4.4, 4.3, 1.3, 0, 7);
      g.fill();
      g.fillStyle = "#4a5a64";
      g.fillRect(-4.8, 2.8, 0.8, 0.7);
      g.save();
      g.beginPath();
      g.ellipse(-0.5, 0, 3.8, 5.6, 0, 0, 7);
      g.clip();
      g.fillStyle = "#e8dcc0";
      g.fillRect(-5, -6, 9, 12);
      g.fillStyle = "#7a5230";
      g.fillRect(-5, -6, 3.2, 12);
      g.fillRect(-5, -6, 8, 2.3);
      g.fillRect(-5, 3.7, 8, 2.3);
      g.fillStyle = "#5e3e22";
      g.fillRect(0.4, -4.4, 1.7, 1.3);
      g.fillRect(0.4, 3.1, 1.7, 1.3);
      g.restore();
      g.strokeStyle = "#4a2a14";
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(-3.2, -3);
      g.lineTo(1.2, -2.4);
      g.moveTo(-3.2, 3);
      g.lineTo(1.2, 2.4);
      g.stroke();
      advMachete(g);
      g.strokeStyle = "#2a1a10";
      g.lineWidth = 0.7;
      g.beginPath();
      g.ellipse(-0.5, 0, 3.8, 5.6, 0, 0, 7);
      g.stroke();
      g.restore();
    }
    function advHead(k, hx) {
      const g = ctx;
      g.save();
      g.scale(k, k);
      g.translate(hx, 0);
      const fl = Math.sin(gameTime * 6);
      g.strokeStyle = "#c62f2a";
      g.lineWidth = 1.1;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-2.4, -0.2);
      g.quadraticCurveTo(-4.4, -0.8 + fl * 1.1, -6.2, -0.4 + fl);
      g.moveTo(-2.4, 0.3);
      g.quadraticCurveTo(-4.2, 1.4 + fl * 0.8, -5.8, 2.2 + fl * 0.6);
      g.stroke();
      g.fillStyle = "#c62f2a";
      g.beginPath();
      g.ellipse(-0.2, 0, 1.7, 3.5, 0, 0, 7);
      g.fill();
      g.fillStyle = "#e9bf95";
      g.beginPath();
      g.arc(1.3, 0, 2.7, 0, 7);
      g.fill();
      g.fillStyle = "#7a4e2a";
      g.beginPath();
      g.arc(2.5, 0, 1.9, -1.2, 1.2);
      g.closePath();
      g.fill();
      g.fillStyle = "#c98a6a";
      g.beginPath();
      g.ellipse(3.1, 0, 0.5, 0.8, 0, 0, 7);
      g.fill();
      g.fillStyle = "#2a1a10";
      g.beginPath();
      g.arc(2.2, -1.15, 0.45, 0, 7);
      g.arc(2.2, 1.15, 0.45, 0, 7);
      g.fill();
      g.strokeStyle = "#5a3a20";
      g.lineWidth = 0.35;
      g.beginPath();
      g.moveTo(1.7, -1.9);
      g.lineTo(2.3, -1.7);
      g.moveTo(1.7, 1.9);
      g.lineTo(2.3, 1.7);
      g.stroke();
      g.fillStyle = "#963e39";
      g.beginPath();
      g.ellipse(-1.7, 0, 2.85, 3.05, 0, 0, 7);
      g.fill();
      g.strokeStyle = "#653532";
      g.lineWidth = 0.55;
      g.stroke();
      g.strokeStyle = "#cf6859";
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(-2.6, -2.1);
      g.quadraticCurveTo(-1.15, -1.7, -0.75, 1.9);
      g.stroke();
      g.restore();
    }
    // Mode économie : moins d'effets pour les iPhone plus anciens
    {
      const b = document.getElementById("ecoBtn");
      const lab = () => {
        swLabel(b, "Mode économie", ecoMode);
      };
      const qualitySelect=document.createElement("select");
      qualitySelect.setAttribute("aria-label","Qualité graphique");
      qualitySelect.style.cssText="min-height:44px;max-width:100%;margin:4px;padding:8px;border-radius:8px";
      for(const [value,label] of [["auto","Graphismes : automatique"],["performance","Graphismes : performance"],["ultra","Graphismes : Ultra HD"]]){
        const o=document.createElement("option");o.value=value;o.textContent=label;qualitySelect.append(o);
      }
      qualitySelect.value=displayProfile;b.insertAdjacentElement("afterend",qualitySelect);
      qualitySelect.addEventListener("change",()=>{displayProfile=qualitySelect.value;ecoMode=displayProfile==="performance";saveDisplayProfile();MAXDPR=displayDPR();curDPR=MAXDPR;resize();lab();});
      lab();
      b.addEventListener("click", () => {
        ecoMode = !ecoMode;displayProfile=ecoMode?"performance":"auto";qualitySelect.value=displayProfile;saveDisplayProfile();
        try {
          lab08LocalStorage.setItem("mer-eco", ecoMode ? "1" : "0");
        } catch (e) {
          softErr(e);
        }
        MAXDPR = displayDPR();
        curDPR = MAXDPR;
        resize();
        lab();
      });
    }

    // ================= LE PERROQUET (compagnon) =================
    // perché sur l'épaule de l'aventurier (à bord, au quai, à pied) ; alerte des monstres hors écran,
    // trouve des objets sur l'île et ramasse ce qui traîne au sol près de l'aventurier
    const parrot = {
      name: "Coco",
      quest: 0,
      intro: false,
      wait: 0,
      x: 0,
      y: 0,
      a: 0,
      mode: "perch",
      tx: 0,
      ty: 0,
      t: 0,
      flap: 0,
      alertT: 0,
      findT: 25,
      fetchT: 3,
      item: null,
      carry: null,
      init: false,
      seaCue: null,
      cueTarget: null,
      cueTimer: 0,
      cueScan: 0,
      silent: false,
    };

    function parrotQuestObjective() {
      if (parrot.quest === 0) return "Parle au pêcheur près du ponton du port.";
      if (parrot.quest === 1)
        return resCount("r:baie") > 0
          ? "Apporte une baie sauvage au perroquet, sur la plage au nord-est du ponton."
          : "Cueille une baie sauvage sur l’île, puis cherche la plume sur la plage au nord-est du ponton.";
      if (parrot.quest === 2) return "Recule de quelques pas et laisse Coco s’approcher de la baie.";
      return parrot.name + " t’accompagne dans tes aventures.";
    }
    function parrotQuestFeather(c, x, y, scale = 1) {
      c.save();
      c.translate(x, y);
      c.scale(scale, scale);
      iconShape(
        c,
        [
          [-6, 4],
          [-7, 0],
          [-3, -5],
          [5, -8],
          [7, -6],
          [5, 0],
          [1, 5],
          [-3, 6],
        ],
        "#e46e56",
        "#67433f",
      );
      iconShape(
        c,
        [
          [-5, 3],
          [-1, -2],
          [4, -5],
          [2, 1],
          [-1, 5],
        ],
        "#efb964",
      );
      iconShape(
        c,
        [
          [-6, 2],
          [-4, 4],
          [-1, 3],
          [-3, 6],
          [-6, 6],
        ],
        "#509bb4",
      );
      adventurerLine(c, "#fbe1b3", 0.75, () => {
        c.moveTo(-8, 8);
        c.quadraticCurveTo(-3, 2, 5, -6);
      });
      c.restore();
    }
    function drawParrotQuestMarker(ox, oy) {
      if (parrot.quest !== 0) return;
      const p = MARKET.folk[2];
      if (!p) return;
      const x = p.x + ox,
        y = p.y + oy - 46;
      if (x < -15 || x > W + 15 || y < -15 || y > H + 15) return;
      iconOval(ctx, x, y, 10, 10, "#fff0cd", 0, "#795440");
      parrotQuestFeather(ctx, x, y, 0.76);
    }
    function parrotQuestSpot() {
      const I = islands[0];
      for (const a of [-0.83, -1.08, -1.32, -0.61, -1.55]) {
        const r = radiusAt(I, a) * 0.86,
          x = I.x + Math.cos(a) * r,
          y = I.y + Math.sin(a) * r;
        if (walkable(I, x, y)) return { x, y };
      }
      return null;
    }
    const parrotTalk = document.getElementById("parrotTalk");
    const parrotOffer = document.getElementById("parrotTalkOffer");
    const parrotClose = document.getElementById("parrotTalkClose");
    function drawParrotPortrait(c) {
      c.clearRect(0, 0, 144, 144);
      c.save();
      c.translate(72, 72);
      const bg = c.createLinearGradient(0, -70, 0, 70);
      bg.addColorStop(0, "#547b68");
      bg.addColorStop(1, "#b4b98a");
      iconOval(c, 0, 0, 67, 67, bg, 0, "#69573d");
      c.strokeStyle = "#574230";
      c.lineWidth = 9;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-46, 29);
      c.quadraticCurveTo(-4, 33, 38, 20);
      c.stroke();
      iconShape(
        c,
        [
          [-15, 7],
          [-24, 46],
          [-19, 57],
          [-3, 32],
          [8, 10],
        ],
        "#224976",
        "#263951",
      );
      iconOval(c, -3, 2, 18, 26, "#a73331", -0.18, "#79302c");
      iconOval(c, 6, -22, 19, 19, "#d84735", 0, "#79302c");
      iconOval(c, -8, 6, 12, 19, "#25618d", 0.2, "#254261");
      iconShape(
        c,
        [
          [-18, 3],
          [-3, 6],
          [-7, 13],
          [-20, 10],
        ],
        "#e1ad47",
      );
      iconOval(c, 13, -23, 8, 10, "#f1ddba", 0.2);
      iconOval(c, 15, -24, 3, 3.3, "#302923");
      iconOval(c, 16, -25, 1, 1, "#fff6d8");
      iconShape(
        c,
        [
          [22, -25],
          [35, -19],
          [27, -11],
          [21, -14],
        ],
        "#e2c390",
        "#684735",
      );
      iconShape(
        c,
        [
          [25, -16],
          [32, -17],
          [27, -10],
        ],
        "#3f3330",
      );
      c.restore();
    }
    function refreshParrotQuestDialog() {
      const hasBerry = resCount("r:baie") > 0;
      document.getElementById("parrotTalkText").textContent =
        parrot.quest === 2
          ? "Coco penche la tête vers la baie. « Krr… » Ferme la fenêtre et recule de quelques pas pour le laisser descendre."
          : hasBerry
            ? "« Krr ? » Coco regarde ta baie, mais garde ses distances. Tu peux la laisser sur la planche."
            : "« Krr… » Coco recule sur la planche. Une baie sauvage cueillie sur l’île pourrait le mettre en confiance.";
      parrotOffer.hidden = parrot.quest !== 1 || !hasBerry;
    }
    function openParrotQuestDialog() {
      const P = parrotQuestSpot();
      if (
        !P ||
        !foot.on ||
        !foot.is?.home ||
        parrot.quest >= 3 ||
        Math.hypot(foot.x - P.x, foot.y - P.y) > 29
      )
        return;
      if (parrot.quest === 0) {
        parrot.quest = 1;
        saveGame();
      }
      document.getElementById("parrotTalkTitle").textContent = parrot.name;
      drawParrotPortrait(document.getElementById("parrotTalkFace").getContext("2d"));
      refreshParrotQuestDialog();
      parrotTalk.hidden = false;
      paused = true;
      touch = null;
      parrotClose.focus();
    }
    function closeParrotQuestDialog() {
      parrotTalk.hidden = true;
      paused = false;
      touch = null;
    }
    parrotClose.addEventListener("click", closeParrotQuestDialog);
    parrotTalk.addEventListener("pointerdown", (e) => e.stopPropagation());
    parrotTalk.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeParrotQuestDialog();
      }
    });
    parrotOffer.addEventListener("click", () => {
      if (parrotTalk.hidden || parrot.quest !== 1) return;
      offerParrotBerry();
      refreshParrotQuestDialog();
      parrotClose.focus();
    });
    function offerParrotBerry() {
      const P = parrotQuestSpot();
      if (
        !P ||
        !foot.on ||
        !foot.is?.home ||
        parrot.quest >= 3 ||
        Math.hypot(foot.x - P.x, foot.y - P.y) > 29
      )
        return false;
      if (parrot.quest === 2) {
        popText(P.x, P.y - 29, "Recule de quelques pas", "255,224,171");
        return false;
      }
      if (parrot.quest === 0) {
        parrot.quest = 1;
        saveGame();
      }
      if (resCount("r:baie") < 1) {
        popText(P.x, P.y - 29, "Apporte une baie sauvage", "255,224,171");
        return false;
      }
      removeRes("r:baie", 1);
      parrot.quest = 2;
      parrot.wait = 0;
      saveGame();
      popText(P.x, P.y - 29, "Baie déposée · éloigne-toi", "255,224,171");
      return true;
    }
    function updateParrotQuest(dt) {
      if (dt <= 0) return;
      if (!foot.on || !foot.is?.home) {
        parrotBeachCue = false;
        return;
      }
      const P = parrotQuestSpot();
      if (!P) return;
      const d = Math.hypot(foot.x - P.x, foot.y - P.y);
      if (d > 150) parrotBeachCue = false;
      if (parrot.quest === 1 && d < 112 && !parrotBeachCue) {
        parrotBeachCue = true;
        squawk();
        popText(P.x, P.y - 18, "Krr…", "255,224,171");
      }
      if (parrot.quest !== 2) return;
      if (d < 56 || d > 150) {
        parrot.wait = 0;
        return;
      }
      parrot.wait += dt;
      if (parrot.wait < 0.8) return;
      parrot.quest = 3;
      parrot.intro = true;
      parrot.init = true;
      parrot.mode = "back";
      parrot.x = P.x;
      parrot.y = P.y - 13;
      parrot.t = 0;
      squawk();
      victory("NOUVEAU COMPAGNON", parrot.name + " te fait confiance");
      saveGame();
    }
    function drawParrotQuest(ox, oy) {
      const P = parrotQuestSpot();
      if (!P) return;
      const X = P.x + ox,
        Y = P.y + oy;
      if (X < -30 || X > W + 30 || Y < -35 || Y > H + 35) return;
      drawRaftMemory(ctx, "plank", X, Y, 1.2);
      const nearby = foot.on && foot.is?.home,
        dist = nearby ? Math.hypot(foot.x - P.x, foot.y - P.y) : Infinity;
      const shy = dist < 48 && parrot.quest < 2,
        dx = shy ? (foot.x < P.x ? 6 : -6) : 0;
      drawParrot(ox, oy, {
        x: P.x + dx,
        y: P.y - (parrot.quest === 2 && dist >= 56 ? 5 : 9),
        a: shy && dx < 0 ? Math.PI : 0,
      });
      if (parrot.quest === 1 && dist < 135) {
        iconOval(ctx, X - 18, Y + 7, 8, 2.5, "#43373044");
        parrotQuestFeather(ctx, X - 18, Y + 4, 0.83);
      }
      if (parrot.quest === 2) iconOval(ctx, X + 7, Y + 3, 2.8, 2.8, "#bf4664", 0, "#702d45");
      if (dist < 105) speech(X, Y - 20, parrot.quest === 2 ? "Recule de quelques pas" : "Parler à Coco", 1);
    }
    function parrotPerch() {
      if (foot.on) {
        const face = Math.cos(foot.a) < 0 ? -1 : 1;
        const V = adventurerWalkView(foot.a),
          side = V.side ? face : V.back ? -1 : 1;
        return { x: foot.x + side * 5.5, y: foot.y - 21, a: face < 0 ? Math.PI : 0 };
      }
      const H = hullDef(),
        c = Math.cos(boat.a),
        sn = Math.sin(boat.a),
        lx = -H.L * 0.42,
        ly = -5;
      return { x: boat.x + lx * c - ly * sn, y: boat.y + lx * sn + ly * c - 4, a: boat.a };
    }
    function parrotTreasure() {
      if (parrot.quest < 3) return;
      const pp = parrotPerch();
      if (!parrot.init) {
        parrot.x = pp.x;
        parrot.y = pp.y;
        parrot.init = true;
      }
      parrot.item = null;
      parrot.carry = null;
      parrotFly(pp.x + Math.cos(pp.a) * 34, pp.y - 25, "alert");
      squawk();
    }
    function squawk() {
      if (!audioCtx) return;
      tone(1400, 0.07, "square", 0.035, 0, -500);
      tone(1750, 0.09, "sawtooth", 0.03, 0.09, -800);
    }
    function parrotFly(tx, ty, mode) {
      parrot.mode = mode;
      parrot.tx = tx;
      parrot.ty = ty;
      parrot.t = 0;
    }
    function updateParrot(dt) {
      if (parrot.quest < 3) {
        updateParrotQuest(dt);
        return;
      }
      const pp = parrotPerch();
      if (!parrot.init) {
        parrot.x = pp.x;
        parrot.y = pp.y;
        parrot.init = true;
      }
      parrot.alertT = Math.max(0, parrot.alertT - dt);
      parrot.t += dt;
      if (Math.hypot(parrot.x - pp.x, parrot.y - pp.y) > 900) {
        parrot.x = pp.x;
        parrot.y = pp.y;
        parrot.mode = "perch";
        parrot.item = null;
        parrot.carry = null;
      }
      if (foot.on) parrotBuriedTreasure();
      updateParrotSeaCue(dt);
      // 2) à terre : trouve des objets et ramasse ce qui traîne
      if (foot.on && parrot.mode === "perch") {
        const is = foot.is;
        parrot.findT -= dt;
        parrot.fetchT -= dt;
        if (parrot.fetchT <= 0) {
          parrot.fetchT = 2;
          let best = null,
            bd = 85;
          for (const g of is.ground || []) {
            const d = Math.hypot(g.x - foot.x, g.y - foot.y);
            if (d > 14 && d < bd) {
              bd = d;
              best = g;
            }
          }
          if (best) {
            parrot.item = best;
            parrot.fetchT = 15;
            parrotFly(best.x, best.y, "fetch");
          }
        }
        if (parrot.mode === "perch" && parrot.findT <= 0) {
          parrot.findT = 28 + Math.random() * 20;
          for (let k = 0; k < 30; k++) {
            const a = Math.random() * 7,
              r = 40 + Math.random() * 60,
              x = foot.x + Math.cos(a) * r,
              y = foot.y + Math.sin(a) * r;
            if (walkable(is, x, y) && !onPier(x, y)) {
              parrotFly(x, y, "dig");
              break;
            }
          }
        }
      }
      if (!foot.on && (parrot.mode === "fetch" || parrot.mode === "dig")) {
        parrot.mode = "back";
        parrot.item = null;
        parrot.carry = null;
      }
      // vol
      if (parrot.mode === "circle" && (parrot.t > 4.2 || foot.on || partie.sinking)) parrot.mode = "back";
      let tx = pp.x,
        ty = pp.y;
      if (parrot.mode === "circle") {
        tx = parrot.tx + Math.cos(parrot.t * 3) * 23;
        ty = parrot.ty - 18 + Math.sin(parrot.t * 3) * 12;
      }
      if (parrot.mode === "alert" || parrot.mode === "fetch" || parrot.mode === "dig")
        ((tx = parrot.tx), (ty = parrot.ty));
      const dx = tx - parrot.x,
        dy = ty - parrot.y,
        d = Math.hypot(dx, dy);
      if (parrot.mode === "perch") {
        parrot.x = tx;
        parrot.y = ty;
        parrot.a = pp.a;
        parrot.flap = 0;
        return;
      }
      parrot.flap += dt * 22;
      if (d > 2) {
        const v = Math.min(d, (parrot.mode === "back" ? 190 : 170) * dt);
        parrot.x += (dx / d) * v;
        parrot.y += (dy / d) * v;
        parrot.a = Math.atan2(dy, dx);
      }
      if (d <= 3) {
        if (parrot.mode === "alert") {
          if (parrot.t > 1.2) parrot.mode = "back";
        } else if (parrot.mode === "fetch") {
          const g = parrot.item;
          if (g && foot.on && (foot.is.ground || []).includes(g)) {
            parrot.carry = g.k;
            footAct({ k: "ground", o: g, x: g.x, y: g.y });
          }
          parrot.item = null;
          parrot.mode = "back";
          parrot.t = 0;
        } else if (parrot.mode === "dig") {
          if (parrot.t > 1.6 && foot.on) {
            const r = Math.random(),
              k = r < 0.4 ? "coin" : r < 0.75 ? "rareshell" : "sprout";
            (foot.is.ground || (foot.is.ground = [])).push({
              x: parrot.x,
              y: parrot.y,
              k,
              ph: Math.random() * 7,
              found: 1,
            });
            squawk();
            parrotSay(k, true);
            parrot.mode = "back";
            parrot.t = 0;
          }
        } else if (parrot.mode === "back") {
          parrot.mode = "perch";
          parrot.carry = null;
        }
      }
      if (parrot.mode === "back" && Math.hypot(pp.x - parrot.x, pp.y - parrot.y) < 3) {
        parrot.mode = "perch";
        parrot.carry = null;
      }
    }
    function updateParrotSeaCue(dt) {
      parrot.cueTimer = Math.max(0, parrot.cueTimer - dt);
      parrot.cueScan -= dt;
      if (foot.on || partie.sinking) {
        parrot.seaCue = null;
        parrot.silent = false;
        return;
      }
      if (parrot.cueScan > 0 || dt <= 0) return;
      parrot.cueScan = 0.23;
      const danger = serpents.find((m) => {
        const h = m.segs[0];
        return (
          SEA_MONSTER_TYPES[m.type].tier >= 2 &&
          Math.hypot(h.x - boat.x, h.y - boat.y) < 440 &&
          encounterTier(boat.x, boat.y) >= SEA_MONSTER_TYPES[m.type].tier
        );
      });
      const wasSilent = parrot.silent;
      parrot.silent = !!danger;
      if (danger) {
        parrot.seaCue = { kind: "danger", target: danger.segs[0] };
        parrot.alertT = 0;
        if (!wasSilent) {
          parrotSpeech.t = 0;
          parrotSpeech.idle = Math.max(parrotSpeech.idle, 20);
        }
        return;
      }
      const nearest = (items, range) =>
        items.reduce((best, obj) => {
          const d = Math.hypot(obj.x - boat.x, obj.y - boat.y);
          return d < range && (!best || d < best.d) ? { obj, d } : best;
        }, null)?.obj;
      let school = nearest(
        schools.filter((B) => B.stock > 0),
        365,
      );
      if (
        parrot.intro &&
        !school &&
        fish.mode === "idle" &&
        Math.hypot(boat.x - DOCK.x, boat.y - DOCK.y) > 260 &&
        homeCoastDistance(boat.x, boat.y) < 540
      ) {
        for (const da of [0, 0.45, -0.45, 1.15, -1.15, Math.PI]) {
          const a = boat.a + da,
            x = boat.x + Math.cos(a) * 150,
            y = boat.y + Math.sin(a) * 150;
          if (!freeWater(x, y) || coastDist(x, y) < 65 || encounterTier(x, y) >= 1) continue;
          school = { x, y, life: 70, ph: 2, stock: 4, max: 4 };
          schools.push(school);
          break;
        }
      }
      const bottle = parrot.intro && school ? null : nearest(bottles, 235);
      const wreck = nearest([wreckAccessPoint()].filter(Boolean), 240);
      const byMast = school?.site === "mast";
      const target = school && (parrot.intro || byMast) ? school : wreck || bottle || school;
      const kind =
        byMast && target === school
          ? "mast"
          : target === wreck && wreck
            ? "wreck"
            : target === bottle && bottle
              ? "bottle"
              : "school";
      if (!target || fish.mode !== "idle" || parrot.mode !== "perch") {
        parrot.seaCue = null;
        if (!target && !calmStart() && parrot.mode === "perch" && fish.mode === "idle") {
          const z = zoomCur,
            small = serpents.find((m) => {
              if (
                m.hidden ||
                (m.parT || 0) > gameTime ||
                SEA_MONSTER_TYPES[m.type].tier >= 2 ||
                encounterTier(boat.x, boat.y) < SEA_MONSTER_TYPES[m.type].tier
              )
                return false;
              const h = m.segs[0],
                x = (h.x + lastOX) * z,
                y = (h.y + lastOY) * z;
              return (
                Math.hypot(h.x - boat.x, h.y - boat.y) < 700 &&
                (x < -10 || x > innerWidth + 10 || y < -10 || y > innerHeight + 10)
              );
            });
          if (small) {
            const h = small.segs[0],
              a = Math.atan2(h.y - parrot.y, h.x - parrot.x);
            small.parT = gameTime + 20;
            parrotFly(parrot.x + Math.cos(a) * 55, parrot.y + Math.sin(a) * 55, "alert");
            parrot.alertT = 2.2;
            squawk();
            parrotSay("alert", true);
          }
        }
        return;
      }
      parrot.seaCue = { kind, target };
      if (parrot.intro && kind === "school") {
        parrot.intro = false;
        parrot.cueTarget = target;
        parrot.cueTimer = 10;
        parrotSay(kind, true);
        saveGame();
        return;
      }
      if (
        (kind !== parrot.cueKind ||
          Math.hypot(
            target.x - (parrot.cueTarget?.x ?? Infinity),
            target.y - (parrot.cueTarget?.y ?? Infinity),
          ) > 60) &&
        parrot.cueTimer <= 0
      ) {
        parrot.cueTarget = target;
        parrot.cueKind = kind;
        parrot.cueTimer = 10;
        parrotSay(kind);
        if (kind === "wreck") {
          parrotFly(target.x, target.y, "circle");
          squawk();
        }
      }
    }
    function drawParrot(ox, oy, perch = null) {
      if (!perch && parrot.quest < 3) {
        drawParrotQuest(ox, oy);
        return;
      }
      const P = perch || parrot,
        fly = !perch && parrot.mode !== "perch",
        X = P.x + ox,
        Y = P.y + oy,
        fl = Math.sin(parrot.flap);
      if (fly) {
        ctx.fillStyle = "rgba(0,0,0,.18)";
        ctx.beginPath();
        ctx.ellipse(X + 6, Y + 10, 5, 2.6, parrot.a, 0, 7);
        ctx.fill();
      }
      const cue = !perch && !fly ? parrot.seaCue : null,
        angle = cue ? Math.atan2(cue.target.y - parrot.y, cue.target.x - parrot.x) : P.a;
      ctx.save();
      ctx.translate(X, Y);
      ctx.rotate(angle);
      const k = fly ? 1.25 : 1;
      ctx.scale(k, k);
      if (cue?.kind === "school") {
        ctx.translate(2, 0.5);
        ctx.scale(1.14, 0.83);
      }
      if (cue?.kind === "bottle") ctx.translate(0, -1.1 - Math.abs(Math.sin(gameTime * 11)) * 2);
      if (cue?.kind === "danger") {
        ctx.translate(-1, 0);
        ctx.scale(0.88, 0.8);
      }
      if (parrot.mode === "dig" && Math.hypot(parrot.tx - parrot.x, parrot.ty - parrot.y) < 3)
        ctx.translate(Math.sin(gameTime * 30) * 0.6, 0);
      // queue
      ctx.strokeStyle = "#2a6fd0";
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(-7.5, -0.6);
      ctx.stroke();
      ctx.strokeStyle = "#d9342b";
      ctx.beginPath();
      ctx.moveTo(-2, 0.3);
      ctx.lineTo(-7.2, 0.9);
      ctx.stroke();
      // ailes
      const wa = fly ? 1.1 + fl * 0.7 : cue?.kind === "bottle" ? 0.5 + Math.sin(gameTime * 11) * 0.43 : 0.15;
      ctx.fillStyle = "#2a6fd0";
      for (const sd of [-1, 1]) {
        ctx.save();
        ctx.translate(-0.2, sd * 1);
        ctx.rotate(sd * wa);
        ctx.beginPath();
        ctx.ellipse(-1.6, sd * (fly ? 2.4 : 0.6), 3, 1.2, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#f2c230";
        ctx.beginPath();
        ctx.ellipse(-3.2, sd * (fly ? 3 : 0.8), 1.2, 0.7, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#2a6fd0";
        ctx.restore();
      }
      // corps et tête
      ctx.fillStyle = "#d9342b";
      ctx.beginPath();
      ctx.ellipse(0, 0, 3, 1.7, 0, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(2.5, 0, 1.35, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(2.9, -0.75, 0.45, 0, 7);
      ctx.arc(2.9, 0.75, 0.45, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(3, -0.75, 0.22, 0, 7);
      ctx.arc(3, 0.75, 0.22, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#f4e6c0";
      ctx.beginPath();
      ctx.moveTo(3.6, -0.6);
      ctx.lineTo(5, 0);
      ctx.lineTo(3.6, 0.6);
      ctx.fill();
      ctx.fillStyle = "#2a2a2a";
      ctx.beginPath();
      ctx.moveTo(4.3, -0.25);
      ctx.lineTo(5, 0);
      ctx.lineTo(4.3, 0.25);
      ctx.fill();
      if (parrot.carry) {
        ctx.fillStyle =
          parrot.carry === "stone"
            ? "#8a8f96"
            : parrot.carry === "mush"
              ? "#c8502a"
              : parrot.carry === "flower"
                ? "#ff9fc8"
                : "#ffd27a";
        ctx.beginPath();
        ctx.arc(5.4, 0, 1, 0, 7);
        ctx.fill();
      }
      ctx.restore();
      if (parrot.alertT > 0) {
        const bx = X,
          by = Y - 14 - Math.sin(gameTime * 8) * 1.5;
        ctx.fillStyle = "rgba(232,80,58,.95)";
        ctx.beginPath();
        ctx.arc(bx, by, 6, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "900 9px Nunito, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("!", bx, by + 0.5);
      }
    }

    // ================= TOUCHE D'HUMOUR =================
    const pickOne = (a) => a[(Math.random() * a.length) | 0];
    // bulles déjà posées pendant cette image : une nouvelle bulle qui en chevaucherait une monte au-dessus
    const SPEECH_ZONES = [];
    function speechReset() {
      SPEECH_ZONES.length = 0;
    }
    function speech(x, y, txt, a) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.font = "800 9.5px Nunito, system-ui, sans-serif";
      const w = ctx.measureText(txt).width + 16,
        h = 17,
        pop = Math.min(1, a * 1.6);
      let yy = y - 2 * (1 - pop); // Bulle illustrée en parchemin
      for (let k = 0; k < 4; k++) {
        const gene = SPEECH_ZONES.find(
          ([zx, zy, zw]) => Math.abs(zx - x) < (zw + w) / 2 + 2 && Math.abs(zy - yy) < h + 3,
        );
        if (!gene) break;
        yy = gene[1] - h - 4;
      }
      SPEECH_ZONES.push([x, yy, w]);
      const path = () => {
        ctx.beginPath();
        ctx.roundRect(x - w / 2, yy - h - 3, w, h, 8);
        ctx.moveTo(x - 5, yy - 3.5);
        ctx.quadraticCurveTo(x - 1, yy + 1, x - 3, yy + 5);
        ctx.quadraticCurveTo(x + 3, yy + 1, x + 5, yy - 3.5);
      };
      ctx.save();
      ctx.translate(1.2, 1.6);
      path();
      ctx.fillStyle = "rgba(40,25,10,.22)";
      ctx.fill();
      ctx.restore();
      path();
      const g = ctx.createLinearGradient(0, yy - h - 3, 0, yy);
      g.addColorStop(0, "#fff8e4");
      g.addColorStop(1, "#f3e2b8");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = "#7a4e2a";
      ctx.lineWidth = 1.1;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.fillStyle = "rgba(122,78,42,.35)";
      ctx.beginPath();
      ctx.arc(x - w / 2 + 4, yy - h + 1, 1, 0, 7);
      ctx.arc(x + w / 2 - 4, yy - h + 1, 1, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#3a2414";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, x, yy - h / 2 - 2.5);
      ctx.restore();
    }
    // perroquet bavard
    const parrotSpeech = { txt: "", t: 0, cd: 0, idle: 140, hullT: 0 };
    const peaceClock = { pt: 9999 };
    function calmStart() {
      return peaceClock.pt < 300;
    }
    const P_LINES = {
      mast: ["Des poissons remontent près du mât !"],
      wreck: ["Coco voit des débris !"],
      school: ["Ça frétille sous les oiseaux !"],
      bottle: ["Quelque chose brille !"],
      alert: ["Monstre ! Monstre !"],
      coin: ["Coco a trouvé un sou !", "Des sous ! Des sous !"],
      rareshell: ["Brillant ! Brillant !", "Coco est riche !"],
      sprout: ["Une graine ! Miam.", "À planter, chef !"],
      hull: ["On coule ? On coule !", "Écope ! Écope !", "Coco sait voler, lui."],
      idle: [
        "Coco veut un biscuit.",
        "Cap au large !",
        "Terre ! Terre ! …ah non.",
        "Coco s’ennuie.",
        "Qui a mangé mon biscuit ?",
        "Bel aventurier ! Bel aventurier !",
      ],
      rare: ["Joli ! Joli !", "Quelle prise !"],
      odd: ["Beurk ! Beurk !", "Ça, c’est pas un poisson.", "Coco ne mange pas ça."],
    };
    function parrotSay(kind, force) {
      if (parrot.quest < 3 || parrot.silent) return;
      if (!force && parrotSpeech.cd > 0) return;
      if ((kind === "coin" || kind === "odd" || kind === "rare" || kind === "idle") && Math.random() < 0.5)
        return;
      parrotSpeech.txt = pickOne(P_LINES[kind]).replaceAll("Coco", () => parrot.name);
      parrotSpeech.t = 2.6;
      parrotSpeech.cd = 8;
    }
    function updateParrotTalk(dt) {
      if (parrot.quest < 3) return;
      parrotSpeech.t = Math.max(0, parrotSpeech.t - dt);
      parrotSpeech.cd = Math.max(0, parrotSpeech.cd - dt);
      parrotSpeech.hullT = Math.max(0, parrotSpeech.hullT - dt);
      parrotSpeech.idle -= dt;
      if (parrotSpeech.idle <= 0) {
        parrotSpeech.idle = 150 + Math.random() * 100;
        if (!partie.sinking && fish.mode === "idle") parrotSay("idle");
      }
      if (!partie.sinking && partie.boatHp / hpMax() < 0.3 && parrotSpeech.hullT <= 0) {
        parrotSpeech.hullT = 40;
        parrotSay("hull", true);
      }
    }
    // pêches absurdes (une collection de bizarreries)
    const ODD_CATCHES = [
      "une vieille botte",
      "un canard en plastique",
      "une lettre d’amour détrempée",
      "une chaussette orpheline",
      "une théière ébréchée",
      "un dentier de pirate",
      "une bouteille de sirop",
      "une couronne en carton",
    ];

    function oddCatch() {
      const i = (Math.random() * ODD_CATCHES.length) | 0;
      if (!partie.ODD_SEEN.includes(i)) partie.ODD_SEEN.push(i);
      const g = 1 + ((Math.random() * 5) | 0);
      partie.gold += g;
      showGold();
      toast.textContent =
        "Tu as pêché… " +
        ODD_CATCHES[i] +
        " ! (bizarreries " +
        partie.ODD_SEEN.length +
        "/" +
        ODD_CATCHES.length +
        ", +" +
        g +
        " or)";
      toast.style.color = "#ffe9b0";
      biomeBannerT = 3;
      parrotSay("odd", true);
      saveGame();
    }
    // villageois blagueurs
    const FOLK_LINES = [
      "Encore toi ? Tu sens le poisson.",
      "Ton perroquet m’a volé une frite.",
      "Belle coque ! …enfin, presque.",
      "Il paraît que le kraken craint les chatouilles.",
      "J’en ai pêché un grand comme ça ! …non, plus petit.",
      "Tu ramènes du bois ? Ma cabane fuit.",
      "Le marin triche à la roue, j’en suis sûr.",
      "Ne nourris pas les mouettes, elles s’organisent.",
      "Mon chapeau ? C’est la mode cette saison.",
    ];
    const villagerTalk = { who: null, txt: "", t: 0, next: 6 };
    function updateFolkTalk(dt) {
      villagerTalk.t = Math.max(0, villagerTalk.t - dt);
      villagerTalk.next -= dt;
      if (villagerTalk.next > 0) return;
      villagerTalk.next = 25 + Math.random() * 15;
      const px = foot.on ? foot.x : boat.x,
        py = foot.on ? foot.y : boat.y;
      if (!foot.on && !docked()) return;
      const all = [...MARKET.folk, ...(partie.vStage >= 3 ? village.folk : [])].filter(
        (f) => Math.hypot(f.x - px, f.y - py) < 200,
      );
      if (!all.length) return;
      const pool = Math.random() < 0.5 ? folkBrag() : [];
      const LS = pool.length ? pool : FOLK_LINES;
      let txt,
        g = 0;
      do {
        txt = pickOne(LS);
      } while (txt === villagerTalk.txt && LS.length > 1 && g++ < 5);
      if (Math.random() < 0.28) {
        const hh = lmHint(HOME.x, HOME.y, "folk");
        if (hh) txt = hh;
      }
      villagerTalk.who = pickOne(all);
      villagerTalk.txt = txt;
      villagerTalk.t = 3.4;
    }
    function drawTalk(ox, oy) {
      if (currentVictory) return;
      if (parrotSpeech.t > 0 && parrot.init)
        speech(parrot.x + ox, parrot.y + oy - 9, parrotSpeech.txt, parrotSpeech.t * 2);
      if (villagerTalk.t > 0 && villagerTalk.who)
        speech(villagerTalk.who.x + ox, villagerTalk.who.y + oy - 8, villagerTalk.txt, villagerTalk.t * 2);
    }

    // Ce que cette partie montre au reste du jeu
    return {
      RIG_BASE,
      rigAdaptPose,
      drawRigPose,
      drawWalkingAdventurer,
      drawAdventurerProfile,
      drawSlungMusket,
      drawBow,
      drawBlade,
      drawArrowSprite,
      drawCorsairMusket,
      advTorso,
      advHead,
      parrot,
      parrotQuestObjective,
      drawParrotQuestMarker,
      parrotQuestSpot,
      openParrotQuestDialog,
      parrotTreasure,
      squawk,
      parrotFly,
      updateParrot,
      drawParrot,
      pickOne,
      speech,
      speechReset,
      parrotSpeech,
      peaceClock,
      calmStart,
      parrotSay,
      updateParrotTalk,
      oddCatch,
      villagerTalk,
      updateFolkTalk,
      drawTalk,
    };
  })();
});