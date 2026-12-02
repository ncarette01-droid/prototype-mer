if(mine.floor===1){c.save();const px=width*.78,py=height*.24,rx=Math.min(width*.085,42),ry=rx*.65;const water=c.createRadialGradient(px-rx*.2,py-ry*.2,1,px,py,rx);water.addColorStop(0,"#63c5c1");water.addColorStop(.55,"#247e87");water.addColorStop(1,"#173e48");c.fillStyle="#424c49";c.beginPath();c.ellipse(px,py,rx+5,ry+5,0,0,Math.PI*2);c.fill();c.fillStyle=water;c.beginPath();c.ellipse(px,py,rx,ry,0,0,Math.PI*2);c.fill();c.strokeStyle="rgba(169,240,229,.48)";c.lineWidth=1;for(let j=0;j<3;j++){c.beginPath();c.ellipse(px,py-ry*.25,rx*(.25+j*.2),ry*(.16+j*.13),0,0,Math.PI*2);c.stroke();}const fall=c.createLinearGradient(px-7,0,px+7,0);fall.addColorStop(0,"rgba(66,161,171,.2)");fall.addColorStop(.5,"#a3dedb");fall.addColorStop(1,"rgba(66,161,171,.3)");c.fillStyle=fall;c.beginPath();c.moveTo(px-7,py-ry-25);c.lineTo(px+5,py-ry-25);c.lineTo(px+9,py-ry*.2);c.lineTo(px-10,py-ry*.2);c.closePath();c.fill();c.restore();}

if(mine.floor===1){c.save();for(let y=1;y<Rw-1;y++)for(let x=1;x<C-1;x++){if(!g[y][x]||![g[y+1][x],g[y-1][x],g[y][x+1],g[y][x-1]].includes(0))continue;const X=x*T,Y=y*T;for(let j=0;j<4;j++){const a=X+T*(.15+.7*R()),b=Y+T*(.15+.7*R()),rx=T*(.25+.28*R()),ry=T*(.22+.24*R());const gr=c.createLinearGradient(a-rx,b-ry,a+rx,b+ry);gr.addColorStop(0,"#77766b");gr.addColorStop(.45,"#494e4c");gr.addColorStop(1,"#242b2e");c.fillStyle=gr;c.beginPath();const rot=R()-.5;const pts=[];for(let q=0;q<7;q++){const ang=q*Math.PI*2/7+rot,rr=.78+.22*Math.sin(q*17.3+x*4.1+y*7.2);pts.push([a+Math.cos(ang)*rx*rr,b+Math.sin(ang)*ry*rr]);}for(let q=0;q<pts.length;q++){const u=pts[q],v=pts[(q+1)%pts.length];if(q===0)c.moveTo(u[0],u[1]);c.quadraticCurveTo(u[0],u[1],(u[0]+v[0])/2,(u[1]+v[1])/2);}c.closePath();c.fill();c.strokeStyle="rgba(19,28,29,.28)";c.lineWidth=.7;c.stroke();c.beginPath();c.moveTo(pts[4][0],pts[4][1]);c.lineTo(a-rx*.1,b-ry*.25);c.lineTo(pts[6][0],pts[6][1]);c.strokeStyle="rgba(170,174,157,.24)";c.stroke();}if(g[y+1][x]===0&&R()<.45){const a=X+T*.5,b=Y+T;const gr=c.createLinearGradient(a-4,b-12,a+5,b+9);gr.addColorStop(0,"#9d9681");gr.addColorStop(1,"#454d49");c.fillStyle=gr;c.beginPath();c.moveTo(a-8,b-8);c.quadraticCurveTo(a-3,b+1,a,b+12+R()*9);c.quadraticCurveTo(a+4,b,a+8,b-8);c.fill();}}c.restore();}
        paintMineThemes(c);
        if(window.__merLiveArtPreview){const counts=merWildMineSurface(c,g,T,mine.floor,mine.map.ent);const ledges=merCaveLedges(c,g,T,mine.floor,mine.map.ent);const landmarks=merCaveLandmarks(c,g,T,mine.floor,mine.map.ent);const compositions=merComposeMineRooms(c,g,T,mine.floor,mine.map.ent);if(new URLSearchParams(location.search).get("test")==="1")window.__merWildMineAudit={...counts,ledges,landmarks,compositions,floor:mine.floor,cols:C,rows:Rw};}
        degagerSolides();
        mine.cache = cv;
        return;
      }
      const baseShade=c.createLinearGradient(0,0,width,height);baseShade.addColorStop(0,Z.floor[1]);baseShade.addColorStop(.35,Z.floor[0]);baseShade.addColorStop(1,Z.floor[0]);c.fillStyle=baseShade;c.fillRect(0,0,width,height);
      for (let i = 0; i < C * Rw * 1.6; i++) {
        c.fillStyle = R() < 0.5 ? Z.floor[1] : "rgba(0,0,0,.12)";
        c.beginPath();
        c.ellipse(R() * width, R() * height, 1 + R() * 5, 1 + R() * 3, R() * 3, 0, 7);
        c.fill();
      }
      c.strokeStyle = "rgba(0,0,0,.15)";
      c.lineWidth = 1;
      for (let i = 0; i < 40; i++) {
        const x = R() * width,
          y = R() * height;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (R() - 0.5) * 30, y + (R() - 0.5) * 20);
        c.lineTo(x + (R() - 0.5) * 40, y + (R() - 0.5) * 30);
        c.stroke();
      }
      if (mine.map.z === 0) {
        for (let i = 0; i < 26; i++) {
          const x = R() * width,
            y = R() * height;
          if (g[Math.floor(y / T)][Math.floor(x / T)]) continue;
          c.fillStyle = "rgba(120,170,190,.22)";
          c.beginPath();
          c.ellipse(x, y, 6 + R() * 12, 3 + R() * 5, R() * 3, 0, 7);
          c.fill();
          c.fillStyle = "rgba(220,240,255,.18)";
          c.beginPath();
          c.ellipse(x - 2, y - 1, 3, 1.2, 0, 0, 7);
          c.fill();
        }
      }
      if (mine.map.z === 1) {
        for (let i = 0; i < 40; i++) {
          const x = R() * width,
            y = R() * height;
          if (g[Math.floor(y / T)][Math.floor(x / T)]) continue;
          c.strokeStyle = "rgba(230,200,180,.35)";
          c.lineWidth = 1.2;
          c.lineCap = "round";
          const n = 3 + Math.floor(R() * 3);
          for (let k = 0; k < n; k++) {
            const a = -Math.PI / 2 + (R() - 0.5) * 1.6,
              L = 4 + R() * 6;
            c.beginPath();
            c.moveTo(x, y);
            c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
            c.stroke();
          }
        }
        for (let i = 0; i < 14; i++) {
          const x = R() * width,
            y = R() * height;
          if (g[Math.floor(y / T)][Math.floor(x / T)]) continue;
          c.strokeStyle = "rgba(240,220,200,.3)";
          c.lineWidth = 0.8;
          for (let k = 1; k < 4; k++) {
            c.beginPath();
            c.arc(x, y, k * 2.4, Math.PI * 0.2, Math.PI * 1.8);
            c.stroke();
          }
        }
      }
      if (mine.map.z === 2) {
        for (let i = 0; i < 14; i++) {
          const x = R() * width,
            y = R() * height;
          if (g[Math.floor(y / T)][Math.floor(x / T)]) continue;
          c.strokeStyle = "rgba(255,120,40,.55)";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + (R() - 0.5) * 30, y + (R() - 0.5) * 20);
          c.lineTo(x + (R() - 0.5) * 50, y + (R() - 0.5) * 30);
          c.stroke();
        }
      }
      if (mine.map.z >= 3) {
        const z = mine.map.z;
        for (let i = 0; i < 34; i++) {
          const x = R() * width,
            y = R() * height;
          if (g[Math.floor(y / T)][Math.floor(x / T)]) continue;
          if (z === 3) {
            const s = 0.6 + R() * 0.9;
            c.fillStyle = "rgba(240,230,210,.5)";
            c.fillRect(x - 1 * s, y - 4 * s, 2 * s, 5 * s);
            c.fillStyle = R() < 0.5 ? "rgba(120,230,180,.55)" : "rgba(200,90,180,.5)";
            c.beginPath();
            c.ellipse(x, y - 4 * s, 4 * s, 2.6 * s, 0, Math.PI, 0);
            c.fill();
          } else if (z === 4) {
            c.fillStyle = "rgba(150,220,255,.45)";
            c.strokeStyle = "rgba(220,245,255,.5)";
            c.lineWidth = 0.8;
            c.beginPath();
            c.moveTo(x, y - 6);
            c.lineTo(x + 2.4, y);
            c.lineTo(x - 2.4, y);
            c.closePath();
            c.fill();
            c.stroke();
          } else if (z === 5) {
            c.strokeStyle = "rgba(255,110,30,.6)";
            c.lineWidth = 1.8;
            c.beginPath();
            c.moveTo(x, y);
            c.lineTo(x + (R() - 0.5) * 26, y + (R() - 0.5) * 18);
            c.lineTo(x + (R() - 0.5) * 34, y + (R() - 0.5) * 26);
            c.stroke();
          } else {
            c.strokeStyle = "rgba(200,200,180,.25)";
            c.lineWidth = 1;
            c.strokeRect(x - 6, y - 6, 12, 12);
            c.fillStyle = "rgba(80,140,110,.25)";
            c.beginPath();
            c.ellipse(x, y, 5, 2, 0, 0, 7);
            c.fill();
          }
        }
      }
      paintMineRelief(c, g, R);
      // murs : ombre portée, face avant sombre, dessus clair, arêtes
      for (let y = 0; y < Rw; y++)
        for (let x = 0; x < C; x++) {
          if (!g[y][x]) continue;
          const X = x * T,
            Y = y * T,
            below = y + 1 < Rw && !g[y + 1][x];
          if (below) {
            const sg = c.createLinearGradient(0, Y + T, 0, Y + T * 1.9);
            sg.addColorStop(0, "rgba(0,0,0,.5)");
            sg.addColorStop(1, "rgba(0,0,0,0)");
            c.fillStyle = sg;
            c.fillRect(X, Y + T, T, T * 0.9);
          }
        }
      for (let y = 0; y < Rw; y++)
        for (let x = 0; x < C; x++) {
          if (!g[y][x]) continue;
          const X = x * T,
            Y = y * T,
            below = y + 1 < Rw && !g[y + 1][x];
          c.fillStyle = Z.wall[0];
          c.fillRect(X, Y, T, T);
          if (below) {
            const fg = c.createLinearGradient(0, Y + T * 0.15, 0, Y + T);
            fg.addColorStop(0, Z.wall[2]);
            fg.addColorStop(0.12, Z.wall[1]);
            fg.addColorStop(1, Z.wall[0]);
            c.fillStyle = fg;
            c.fillRect(X, Y + T * 0.15, T, T * 0.85);
            c.fillStyle = "rgba(0,0,0,.25)";
            for (let k = 0; k < 3; k++) c.fillRect(X + R() * T, Y + T * 0.3 + R() * T * 0.6, 2 + R() * 4, 2);
            if (mine.map.z === 0 && R() < 0.5) {
              c.fillStyle = "rgba(150,200,220,.35)";
              c.fillRect(X + R() * T, Y + T * 0.15, 1.4, T * 0.85);
            }
          }
        }
      for (let y = 0; y < Rw; y++)
        for (let x = 0; x < C; x++) {
          if (!g[y][x]) continue;
          const X = x * T,
            Y = y * T,
            o = (dx, dy) => {
              const yy = y + dy,
                xx = x + dx;
              return yy >= 0 && xx >= 0 && yy < Rw && xx < C && !g[yy][xx];
            };
          c.strokeStyle = Z.wall[2];
          c.lineWidth = 2;
          c.beginPath();
          if (o(0, -1)) {
            c.moveTo(X, Y + 1);
            c.lineTo(X + T, Y + 1);
          }
          if (o(-1, 0)) {
            c.moveTo(X + 1, Y);
            c.lineTo(X + 1, Y + T * 0.5);
          }
          if (o(1, 0)) {
            c.moveTo(X + T - 1, Y);
            c.lineTo(X + T - 1, Y + T * 0.5);
          }
          if (o(0, 1)) {
            c.moveTo(X, Y + T * 0.15);
            c.lineTo(X + T, Y + T * 0.15);
          }
          c.stroke();
        }
      const crypte = mine.cur === "crypte"; // (2.6.266 : pas d'objets de mine dans la crypte)
      if (!crypte) paintMineProps(c, g, R);
      paintMineZoneDecor(c, g, R);
      // Étais en bois sur les parois, rails le long de la galerie principale, lampes accrochées
      if (!crypte)
        for (let y = 0; y < Rw - 1; y++)
          for (let x = 0; x < C; x++) {
            if (!g[y][x] || g[y + 1][x]) continue;
            if (R() > 0.1) continue;
            const X = x * T,
              Y = y * T;
            c.fillStyle = "#6b4423";
            c.fillRect(X + 2, Y + T * 0.38, 3, T * 0.62 + 2);
            c.fillRect(X + T - 5, Y + T * 0.38, 3, T * 0.62 + 2);
            c.fillStyle = "#8a5a30";
            c.fillRect(X, Y + T * 0.34, T, 4);
            c.fillStyle = "rgba(0,0,0,.3)";
            c.fillRect(X, Y + T * 0.34 + 4, T, 1.5);
            c.fillStyle = "#3a2416";
            c.beginPath();
            c.arc(X + 3.5, Y + T * 0.36 + 2, 0.9, 0, 7);
            c.arc(X + T - 3.5, Y + T * 0.36 + 2, 0.9, 0, 7);
            c.fill();
          }
      if (!crypte) {
        const P = mine.map.path || [];
        for (let i = 0; i + 1 < P.length; i++) {
          const [x1, y1] = P[i],
            [x2, y2] = P[i + 1],
            ax = (x1 + 0.5) * T,
            ay = (y1 + 0.5) * T,
            bx = (x2 + 0.5) * T,
            by = (y2 + 0.5) * T,
            L = Math.hypot(bx - ax, by - ay) || 1,
            nx = -(by - ay) / L,
            ny = (bx - ax) / L;
          if (Math.abs(x1 - x2) > 1 || Math.abs(y1 - y2) > 1) continue; // (passage d'une pièce à l'autre)
          if (sortieProche(x1, y1, 1.2) || sortieProche(x2, y2, 1.2)) continue; // (pas sous l'échelle de sortie, 2.6.279)
          c.strokeStyle = "#5a3a20";
          c.lineWidth = 2.4;
          for (let k = 0; k < 3; k++) {
            const q = k / 3,
              px = ax + (bx - ax) * q,
              py = ay + (by - ay) * q;
            c.beginPath();
            c.moveTo(px - nx * 6, py - ny * 6);
            c.lineTo(px + nx * 6, py + ny * 6);
            c.stroke();
          }
          c.strokeStyle = "#8a8f96";
          c.lineWidth = 1.2;
          for (const sd of [-4, 4]) {
            c.beginPath();
            c.moveTo(ax + nx * sd, ay + ny * sd);
            c.lineTo(bx + nx * sd, by + ny * sd);
            c.stroke();
          }
        }
      }
      for (const L of mine.map.lamps || []) {
        c.fillStyle = "#3a2a1a";
        c.fillRect(L.x - 0.8, L.y - 7, 1.6, 5);
        c.fillStyle = "#2a1e14";
        c.beginPath();
        c.roundRect(L.x - 3, L.y - 3, 6, 7, 1.5);
        c.fill();
        c.fillStyle = "#ffd27a";
        c.fillRect(L.x - 1.8, L.y - 1.6, 3.6, 4);
      }
      if (mine.cur === "champi") paintMushroomForest(c, g);
      paintMineThemes(c); // (pièces à thème hors de la mine principale : la crypte)
      degagerSolides();
      mine.cache = cv;
    }
    function paintMushroomForest(c, g) {
      const T = MT_TILE;
      for (let y = 1; y < g.length - 1; y++)
        for (let x = 1; x < g[y].length - 1; x++) {
          const roll = hash(x + 17, y - 2);
          const X = (x + 0.5) * T,
            Y = (y + 0.5) * T;
          const hue = Math.floor(hash(y + 31, x) * 3);
          if (g[y][x] && !g[y + 1][x]) {
            if (roll < 0.58 && !sortieProche(x, y + 1)) {
              const scale = roll < 0.27 ? 1.52 + hash(x, y) * 0.48 : 0.7 + roll * 0.7;
              drawSwampMushroom(c, X, Y + T * 0.5 - 3, scale, hue);
              // (2.6.278 : le pied des grands champignons est solide)
              if (scale >= 1) mine.solides.push({ x: X, y: Y + T * 0.5, r: 8 });
              drawSwampMushroom(c, X - 6, Y + T * 0.5, 0.34, hue);
            }
          } else if (!g[y][x] && roll < 0.64 && (g[y - 1][x] || g[y][x - 1] || g[y][x + 1])) {
            for (let j = 0; j < 3; j++) {
              const sx = X - 7 + j * 6,
                sy = Y + hash(x + j, y) * 7;
              drawSwampMushroom(c, sx, sy, 0.18 + hash(y + j, x) * 0.16, (hue + j) % 3);
            }
          }
        }
    }
    // crypte : les pierres à casser sont des dalles brisées et des gravats (2.6.266)
    function drawCryptRubble(c, rk) {
      const R = mineRandom(rk.seed),
        sh = rk.shk > 0 ? (Math.random() - 0.5) * 2.4 : 0;
      c.save();
      c.translate(rk.x + sh, rk.y);
      c.fillStyle = "rgba(0,0,0,.35)";
      c.beginPath();
      c.ellipse(2, 5, 11, 5, 0, 0, 7);
      c.fill();
      // dalle fendue, posée de biais
      c.rotate((R() - 0.5) * 0.5);
      c.fillStyle = "#8b8c93";
      c.strokeStyle = "#191a1d";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-10, 2);
      c.lineTo(-8, -6);
      c.lineTo(9, -7);
      c.lineTo(10, 2);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#a9aab1";
      c.fillRect(-8, -6, 16, 2);
      c.strokeStyle = "rgba(22,23,28,.8)";
      c.beginPath();
      c.moveTo(-2, -7);
      c.lineTo(1, -2);
      c.lineTo(-1, 2);
      c.stroke();
      // gravats autour
      c.fillStyle = "#6c6d74";
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.ellipse(-9 + k * 6 + R() * 2, 4 + R() * 2, 2 + R(), 1.4, R() * 3, 0, 7);
        c.fill();
      }
      c.restore();
    }
    // 2.6.283 : ce qui se collecte se distingue du décor peint — contour clair, éclat qui scintille de temps en
    // temps, et l'élément s'éclaire et se soulève quand le héros approche
    // (2.6.285 : loin du héros, l'élément et son contour sont préparés une fois dans une petite image,
    // recalculée seulement s'il change — le flou du contour coûtait cher à chaque image)
    const cacheCollecte = new WeakMap();
    function dessinerCollectable(c, x, y, seed, dessin, objet, cle) {
      const Rg = REGLAGES.mine.collecte,
        d = Math.hypot(x - foot.x, y - foot.y),
        pres = Math.max(0, Math.min(1, (Rg.distance - d) / 20)),
        S = c.getTransform().a;
      if (pres === 0 && cle && objet) {
        let e = cacheCollecte.get(objet);
        if (!e || e.cle !== cle || e.S !== S) {
          const cv = document.createElement("canvas");
          cv.width = cv.height = Math.ceil(64 * S);
          const cc = cv.getContext("2d");
          cc.scale(S, S);
          cc.translate(32 - x, 38 - y);
          cc.shadowColor = `rgba(255,236,190,${Rg.contour})`;
          cc.shadowBlur = 2.5 * S;
          dessin(cc);
          e = { cle, S, cv };
          cacheCollecte.set(objet, e);
        }
        c.drawImage(e.cv, x - 32, y - 38, 64, 64);
      } else {
        c.save();
        if (pres > 0) c.translate(0, -2 * pres);
        c.shadowColor = `rgba(255,236,190,${Rg.contour + 0.15 * pres})`;
        c.shadowBlur = (2.5 + 1 * pres) * S;
        dessin(c);
        c.restore();
      }
      if (pres > 0) {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.17 * pres;
        c.drawImage(softDot("255,230,170"), x - 16, y - 18 - 2 * pres, 32, 32);
        c.restore();
      }
      // éclat : une petite étoile, environ toutes les 3 secondes, décalée pour chaque élément
      const ph = (gameTime / Rg.eclat + (((seed * 0.6180339) % 1) + 1)) % 1;
      if (ph < 0.14) {
        const k = Math.sin((ph / 0.14) * Math.PI),
          ex = x + (((seed * 13.7) % 1) - 0.5) * 10,
          ey = y - 6 - ((seed * 7.3) % 1) * 5 - 2 * pres,
          L = 5.5 * k;
        c.save();
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = `rgba(255,250,225,${0.95 * k})`;
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(ex - L, ey);
        c.lineTo(ex + L, ey);
        c.moveTo(ex, ey - L);
        c.lineTo(ex, ey + L);
        c.stroke();
        c.fillStyle = `rgba(255,255,240,${k})`;
        c.beginPath();
        c.arc(ex, ey, 1.3 * k, 0, 7);
        c.fill();
        c.restore();
      }
    }
    // Side-view resource painter: irregular mass, contact shadow, distinct embedded veins.
    // No badge, circular surround or change to collision radius.
    function merPaintMineOre(c,kind,x,y,seed,damage=0){
      const R=mineRandom(seed||1),s=0.90+R()*.17;
      c.save();try{
        c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap="round";
        const shape=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d));};
        const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d));};
        const g=c.createRadialGradient(1,4,0,1,4,13);g.addColorStop(0,"rgba(22,25,22,.55)");g.addColorStop(1,"rgba(22,25,22,0)");c.fillStyle=g;c.beginPath();c.ellipse(1,4,13,5,0,0,Math.PI*2);c.fill();
        const body=c.createLinearGradient(-7,-12,7,5);body.addColorStop(0,"#a3a397");body.addColorStop(.4,"#737c73");body.addColorStop(1,"#3d4b46");
        const ridge=-4-R()*5,left=-9-R()*2,right=8+R()*3;
        shape("M"+left+" 2 Q"+(left-1)+" -2 "+(left+2)+" -5 Q"+ridge+" -13 2 -12 Q7 -11 8 -7 Q"+(right+2)+" -5 "+right+" 0 Q"+(right-1)+" 6 2 6 Q-9 7 "+left+" 2Z",body);
        const sheen=c.createRadialGradient(-4,-8,0,-4,-8,11);sheen.addColorStop(0,"#b7b5a1");sheen.addColorStop(1,"rgba(150,156,141,0)");
        shape("M"+(left+2)+" -5 Q"+ridge+" -13 2 -12 Q7 -10 5 -7 Q0 -2 -6 -3Z",sheen);
        const face=c.createLinearGradient(0,-8,8,7);face.addColorStop(0,"rgba(74,89,83,0)");face.addColorStop(1,"#42504a");
        shape("M-1 -4 Q5 -8 7 -8 Q"+right+" -5 "+right+" 0 Q"+(right-1)+" 6 2 6 Q5 1 -1 -4Z",face);
        for(let i=0;i<8;i++){const a=-6+R()*12,b=-5+R()*7;c.fillStyle=i%2?"rgba(220,215,188,.18)":"rgba(32,42,37,.16)";c.beginPath();c.ellipse(a,b,.35+R()*.75,.25+R()*.3,0,0,Math.PI*2);c.fill();}
        line("M"+(left+2)+" -4 L-6 -3 -1 -4 3 0 2 5","rgba(43,54,49,.55)",.7);
        line("M"+ridge+" -10 L2 -11 5 -7","rgba(216,218,188,.55)",.8);
        if(kind==="iron"){
          line("M-8 0 L-4 -5 0 -3 4 -8","#604336",3.0);line("M-8 0 L-4 -5 0 -3 4 -8","#c58d61",1.3);
          line("M0 -3 L3 1 7 0","#e8ba84",.9);
        }else if(kind==="coal"){
          shape("M-8 -3 L-4 -8 2 -6 0 -1 -5 1Z","#252d2c");shape("M1 0 L5 -5 9 -2 6 3 2 4Z","#293331");
          line("M-4 -8 L2 -6 M5 -5 L8 -2","#74807a",.8);
        }else if(kind==="gem"){
          for(const [a,b,h] of [[-5,-2,7],[1,1,14],[6,1,9]]){shape("M"+(a-3)+" "+b+" L"+(a-4)+" "+(b-h*.67)+" "+a+" "+(b-h)+" "+(a+4)+" "+(b-h*.6)+" "+(a+3)+" "+(b+1)+"Z","#619caa");shape("M"+a+" "+(b-h)+" L"+(a+4)+" "+(b-h*.6)+" "+(a+3)+" "+(b+1)+" "+a+" "+b+"Z","#b5ddd3");line("M"+a+" "+(b-h+1)+" L"+(a-1)+" "+(b-2),"#e0f0d7",.7);}
        }else{line("M-6 2 L-2 -1 0 1","#b2b4a1",.75);}
        if(damage>0){line("M-2 -11 L-1 -6 -4 -2 -1 4","#303933",.9);if(damage>.5)line("M-1 -6 L5 -3 7 0","#303933",.9);}
      }finally{c.restore();}
    }
    window.__merMineOrePreview=merPaintMineOre;
    function drawMineRock(c, rk) {
      if (rk.k === "crate" || rk.k === "jar" || rk.k === "crack") return drawMineProp(c, rk);
      if (mine.cur === "crypte" && rk.k === "stone" && !rk.lad) return drawCryptRubble(c, rk);
      if(merRoomMode()&&!rk.lad&&!rk.crab&&!rk.sealed&&["stone","coal","iron","gem"].includes(rk.k)){merPaintMineOre(c,rk.k,rk.x+(rk.shk>0?Math.sin(gameTime*65)*1.1:0),rk.y,rk.seed,1-rk.hp/Math.max(1,rk.max));return;}
      const Z = MINE_ZONES[mine.map.z],
        R = mineRandom(rk.seed),
        sh = rk.shk > 0 ? (Math.random() - 0.5) * 2.4 : 0;
      c.save();
      c.translate(rk.x + sh, rk.y);
      c.fillStyle = "rgba(0,0,0,.35)";
      c.beginPath();
      c.ellipse(2, 5, 10, 6, 0, 0, 7);
      c.fill();
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2,
          r = 8.5 * (0.8 + R() * 0.3);
        pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.85]);
      }
      c.fillStyle = Z.rock[0];
      c.beginPath();
      for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],r=pts[(i+pts.length-1)%pts.length];if(!i)c.moveTo((r[0]+p[0])/2,(r[1]+p[1])/2);c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);}
      c.closePath();
      c.fill();
      c.fillStyle = Z.rock[1];
      c.beginPath();
      c.moveTo(0, -1);
      for (let i = 4; i < 8; i++) {
        const [x, y] = pts[i];
        c.lineTo(x * 0.85, y * 0.85);
      }
      c.closePath();
      c.fill();
      c.fillStyle = Z.rock[2];
      c.beginPath();
      c.moveTo(0, 0);
      for (let i = 0; i < 4; i++) {
        const [x, y] = pts[i];
        c.lineTo(x * 0.95, y * 0.95);
      }
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(0,0,0,.35)";
      c.lineWidth = 0.7;
      c.beginPath();
      for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],r=pts[(i+pts.length-1)%pts.length];if(!i)c.moveTo((r[0]+p[0])/2,(r[1]+p[1])/2);c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);}
      c.closePath();
      c.stroke();
      if(isMainMine() && ["iron","coal","gem"].includes(rk.k)){
const palette=rk.k==="iron"?["#554c48","#b0b9ba","#eef3ef"]:rk.k==="coal"?["#10171d","#303d47","#75838a"]:Z.gemC;
for(let j=0;j<4;j++){const x=(R()-.5)*10,y=(R()-.5)*7,w=1.8+R()*2,h= rk.k==="gem"?4+R()*4:2+R()*2;const gr=c.createLinearGradient(x-w,y-h,x+w,y+2);gr.addColorStop(0,palette[2]||palette[1]);gr.addColorStop(.4,palette[1]);gr.addColorStop(1,palette[0]);c.fillStyle=gr;c.beginPath();c.moveTo(x-w,y);c.lineTo(x-w*.6,y-h*.65);c.lineTo(x+w*.2,y-h);c.lineTo(x+w,y-h*.25);c.lineTo(x+w*.6,y+2);c.closePath();c.fill();c.strokeStyle=palette[2]||palette[1];c.lineWidth=.55;c.beginPath();c.moveTo(x-w*.6,y-h*.65);c.lineTo(x+w*.2,y-h);c.lineTo(x+w*.35,y);c.stroke();}
} else if (isMainMine() && rk.k === "iron") {
        c.strokeStyle = "#783f30";
        c.lineWidth = 3.1;
        c.lineJoin = "round";
        c.beginPath();
        c.moveTo(-6, 1);
        c.lineTo(-2, -2);
        c.lineTo(1, -1);
        c.lineTo(5, -4);
        c.stroke();
        c.strokeStyle = "#e69860";
        c.lineWidth = 1.45;
        c.stroke();
        c.beginPath();
        c.moveTo(-2, -2);
        c.lineTo(-3, -5);
        c.moveTo(1, -1);
        c.lineTo(5, 1);
        c.stroke();
        c.fillStyle = "#f6c78c";
        c.fillRect(-1.8, -2.4, 2, 0.7);
      } else if (isMainMine() && rk.k === "coal") {
        for (const [dx, dy] of [
          [-3, -3],
          [1, -1],
          [-2, 2],
        ])
          fillMineShape(
            c,
            [
              [dx - 3, dy],
              [dx, dy - 2],
              [dx + 5, dy - 1],
              [dx + 3, dy + 2],
              [dx - 2, dy + 2],
            ],
            "#1d232a",
          );
        c.strokeStyle = "#929998";
        c.lineWidth = 0.55;
        c.beginPath();
        c.moveTo(-4, -3);
        c.lineTo(1, -4);
        c.moveTo(0, 0);
        c.lineTo(5, -1);
        c.stroke();
      } else if (isMainMine() && rk.k === "gem") {
        drawMineCrystal(c, 1, -1, 0.84, Z.gemC);
      } else if (rk.k === "iron") {
        for (let i = 0; i < 5; i++) {
          c.fillStyle = i % 2 ? "#c87a3a" : "#e8a060";
          c.beginPath();
          c.arc((R() - 0.5) * 10, (R() - 0.5) * 8, 1.2 + R() * 1.2, 0, 7);
          c.fill();
        }
      } else if (rk.k === "coal") {
        for (let i = 0; i < 5; i++) {
          c.fillStyle = "#141414";
          c.beginPath();
          c.arc((R() - 0.5) * 10, (R() - 0.5) * 8, 1.4 + R() * 1.4, 0, 7);
          c.fill();
          c.fillStyle = "rgba(255,255,255,.25)";
          c.beginPath();
          c.arc((R() - 0.5) * 10, (R() - 0.5) * 8, 0.5, 0, 7);
          c.fill();
        }
      } else if (rk.k === "gem" && !rk.seen && rk.hp >= rk.max) {
        const sp = Math.sin(gameTime * 1.6 + (rk.seed % 97));
        if (sp > 0.93) {
          const k = (sp - 0.93) / 0.07,
            sx = ((rk.seed >> 3) % 7) - 3,
            sy = ((rk.seed >> 6) % 5) - 3;
          c.fillStyle = `rgba(255,255,240,${k})`;
          c.beginPath();
          c.moveTo(sx, sy - 3.5 * k);
          c.lineTo(sx + 0.8, sy);
          c.lineTo(sx, sy + 3.5 * k);
          c.lineTo(sx - 0.8, sy);
          c.closePath();
          c.moveTo(sx - 3.5 * k, sy);
          c.lineTo(sx, sy + 0.8);
          c.lineTo(sx + 3.5 * k, sy);
          c.lineTo(sx, sy - 0.8);
          c.closePath();
          c.fill();
        }
      } else if (rk.k === "gem") {
        for (let i = 0; i < 3; i++) {
          const x = (R() - 0.5) * 8,
            y = (R() - 0.5) * 6,
            a = R() * 1 - 0.5;
          c.save();
          c.translate(x, y);
          c.rotate(a);
          c.fillStyle = Z.gemC[0];
          c.beginPath();
          c.moveTo(0, -4);
          c.lineTo(2.2, 0);
          c.lineTo(0, 3);
          c.lineTo(-2.2, 0);
          c.closePath();
          c.fill();
          c.fillStyle = Z.gemC[1];
          c.beginPath();
          c.moveTo(0, -4);
          c.lineTo(1, -0.5);
          c.lineTo(-1.2, 0);
          c.closePath();
          c.fill();
          c.restore();
        }
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.25 + 0.15 * Math.sin(gameTime * 3 + rk.seed);
        c.drawImage(
          softDot(mine.map.z === 0 ? "200,140,255" : mine.map.z === 1 ? "90,240,150" : "255,70,90"),
          -14,
          -14,
          28,
          28,
        );
        c.restore();
      }
      if (rk.crab) {
        c.fillStyle = "rgba(0,0,0,.6)";
        c.beginPath();
        c.arc(-2.5, -1, 0.9, 0, 7);
        c.arc(2.5, -1, 0.9, 0, 7);
        c.fill();
      }
      if (rk.hp < rk.max) {
        c.strokeStyle = "rgba(20,15,10,.7)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-3, -5);
        c.lineTo(0, 0);
        c.lineTo(-2, 4);
        if (rk.hp < rk.max - 1) {
          c.moveTo(0, 0);
          c.lineTo(5, -2);
        }
        c.stroke();
      }
      c.restore();
    }

    function drawMineLadder(c, x, y, up) {
      c.save();
      c.translate(x, y);
      if (!up) {
        c.fillStyle = "#0a0604";
        c.beginPath();
        c.ellipse(0, 2, 13, 10, 0, 0, 7);
        c.fill();
        c.fillStyle = "rgba(0,0,0,.6)";
        c.beginPath();
        c.ellipse(0, 3, 10, 7, 0, 0, 7);
        c.fill();
      }
      c.strokeStyle = "#8a5a2e";
      c.lineWidth = 2.2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-5, up ? -16 : -10);
      c.lineTo(-5, 8);
      c.moveTo(5, up ? -16 : -10);
      c.lineTo(5, 8);
      c.stroke();
      c.strokeStyle = "#b07a44";
      c.lineWidth = 1.6;
      for (let k = up ? -14 : -8; k <= 6; k += 4.5) {
        c.beginPath();
        c.moveTo(-5, k);
        c.lineTo(5, k);
        c.stroke();
      }
      if (up) {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.35;
        c.drawImage(softDot("255,240,200"), -26, -40, 52, 52);
        c.restore();
      }
      c.restore();
    }
    function drawDungeonCreature(c, m) {
      const D = m.studioDungeon ? {creature:m.k,peaceful:!!MINE_CREATURES[m.k]?.peaceful} : mine.map?.dungeon;
      if (!D || D.creature !== m.k) return false;
      const x = m.x,
        y = m.y,
        side = Math.cos(m.a) < 0 ? -1 : 1;
      c.save();
      c.translate(x, y);
      c.scale(side, 1);
      iconOval(c, 0, 3, 11, 4, "#211c25aa");
      if (m.k === "lanternMoth") {
        const wing = 3 + Math.sin(gameTime * 9) * 3;
        c.drawImage(softDot("255,206,124"), -26, -28, 52, 52);
        for (const sign of [-1, 1]) {
          adventurerForm(
            c,
            "#c79d6c",
            () => {
              c.moveTo(0, -8);
              c.quadraticCurveTo(sign * 5, -10 - wing, sign * 12, -12 - wing);
              c.quadraticCurveTo(sign * 14, -3, sign * 4, -3);
              c.lineTo(0, -6);
            },
            "#69524f",
          );
          iconOval(c, sign * 7, -8 - wing * 0.5, 1.5, 1.4, "#f9ddb0");
        }
        iconOval(c, 0, -7, 2.4, 5, "#fff0a7");
      } else if (m.k === "coalMaw") {
        iconShape(
          c,
          [
            [-16, 1],
            [-12, -8],
            [-3, -13],
            [11, -12],
            [16, -8],
            [9, -4],
            [15, 0],
            [10, 5],
            [-10, 5],
          ],
          "#423037",
          "#271f27",
        );
        for (const sx of [-9, -3, 3, 9])
          iconShape(
            c,
            [
              [sx, -5],
              [sx + 2, -1],
              [sx + 4, -6],
            ],
            "#ffb871",
          );
        iconOval(c, 6, -9, 1.5, 1, "#ff6f47");
      } else if (m.k === "micaDrowned") {
        c.globalAlpha = 0.75;
        adventurerForm(
          c,
          "#86bdb8",
          () => {
            c.moveTo(-7, 4);
            c.quadraticCurveTo(-3, -3, -4, -11);
            c.quadraticCurveTo(0, -20, 6, -13);
            c.quadraticCurveTo(10, -7, 5, -3);
            c.lineTo(11, 4);
            c.lineTo(5, 2);
            c.lineTo(2, 6);
            c.lineTo(-1, 3);
          },
          "#426970",
        );
        iconOval(c, 5, -10, 1.4, 1.2, "#e1f9e8");
        adventurerLine(c, "#c4e7d5", 0.65, () => {
          c.moveTo(-2, -9);
          c.lineTo(2, -12);
          c.lineTo(1, -5);
          c.lineTo(5, -2);
        });
      } else if (m.k === "quartzWeaver") {
        for (const dy of [-3, 0, 3, 6])
          for (const sign of [-1, 1]) {
            const j = Math.sin(gameTime * 12 + dy) * 1.3;
            adventurerLine(c, "#a6b9d2", 1.6, () => {
              c.moveTo(sign * 4, dy - 5);
              c.lineTo(sign * 9, dy - 6 + j);
              c.lineTo(sign * 13, dy + 1);
            });
          }
        iconShape(
          c,
          [
            [-9, 0],
            [-10, -6],
            [-5, -13],
            [4, -10],
            [8, -4],
            [4, 3],
          ],
          "#947bc2",
          "#403759",
        );
        iconShape(
          c,
          [
            [-7, -6],
            [-5, -13],
            [3, -10],
            [-1, -4],
          ],
          "#dec4f0",
        );
        iconOval(c, 7, -3, 3.6, 2.5, "#74659f");
        iconOval(c, 8, -3.5, 0.9, 0.7, "#f8d6ff");
      } else if (m.guardian) {
        const horn = m.st === "wind" || m.st === "charge" ? "#ff9b55" : "#cdb8a0";
        iconShape(
          c,
          [
            [-17, 2],
            [-15, -11],
            [-8, -17],
            [5, -15],
            [16, -11],
            [18, 1],
            [10, 5],
            [-12, 5],
          ],
          "#8c7169",
          "#42343b",
        );
        iconShape(
          c,
          [
            [-12, -11],
            [-7, -16],
            [4, -14],
            [10, -9],
            [-6, -7],
          ],
          "#b69c81",
        );
        iconShape(
          c,
          [
            [8, -8],
            [13, -21],
            [18, -23],
            [16, -13],
            [12, -6],
          ],
          horn,
          "#57413e",
        );
        iconShape(
          c,
          [
            [14, -6],
            [21, -15],
            [25, -14],
            [20, -6],
            [16, -2],
          ],
          horn,
          "#57413e",
        );
        iconOval(c, 14, -5, 1.5, 1.3, "#ffcd8e");
        if (m.armorBroken)
          adventurerLine(c, "#ffd194", 1.2, () => {
            c.moveTo(-8, -12);
            c.lineTo(-2, -8);
            c.lineTo(-5, -4);
            c.lineTo(3, 1);
          });
      }
      c.restore();
      if (m.hp < m.max && !D.peaceful) {
        c.fillStyle = "#271e26";
        c.fillRect(x - 13, y - 28, 26, 4);
        c.fillStyle = "#ed7c67";
        c.fillRect(x - 12, y - 27, 24 * Math.max(0, m.hp / m.max), 2);
      }
      return true;
    }
    function drawDungeonFloor(c) {
      const map = mine.map,
        D = map.dungeon;
      if (!D) return;
      if (D.water && map.water) {
        const E = map.water,
          T = MT_TILE,
          hh = E.y1 - E.y0 + 1;
        c.fillStyle = "#38717b9f";
        c.fillRect(E.x0 * T, E.y0 * T, (E.x1 - E.x0 + 1) * T, hh * T);
        for (const x of map.bridges) {
          c.fillStyle = "#6e4f3a";
          c.fillRect(x * T, E.y0 * T, T, hh * T);
          c.fillStyle = "#bc956d";
          for (let i = 0; i < hh * 4; i++) c.fillRect(x * T, E.y0 * T + i * 6 + 1, T, 3);
        }
        const m = mine.mons.find((m) => m.k === "micaDrowned");
        if (m)
          for (let i = 0; i < 3; i++) {
            const r = 5 + ((gameTime * 13 + i * 7) % 20);
            c.strokeStyle = "#aee3e78f";
            c.lineWidth = 0.75;
            c.beginPath();
            c.ellipse(m.x, m.y, r, r * 0.38, 0, 0, 7);
            c.stroke();
          }
      }
      if (D.creature === "quartzWeaver") {
        const m = mine.mons.find((m) => m.k === D.creature),
          shake = m?.st === "leap" ? Math.sin(gameTime * 34) * 2 : 0;
        const H0 = map.weaverHome || { x: 13, y: 21.5 };
        for (const [x, y] of [
          [-1, 1.5],
          [0, -0.5],
          [1, -1.5],
        ]) {
          const px = (H0.x + x) * MT_TILE,
            py = (H0.y + y) * MT_TILE;
          adventurerLine(c, "#beb9da94", 0.8, () => {
            c.moveTo(px - 15, py - 5);
            c.quadraticCurveTo(px + shake, py + 8, px + 15, py - 4);
          });
        }
      }
      for (const p of map.pillars) {
        iconShape(
          c,
          [
            [p.x - 11, p.y + 10],
            [p.x - 9, p.y - 21],
            [p.x + 8, p.y - 23],
            [p.x + 11, p.y + 9],
          ],
          "#7c6257",
          "#3a3038",
        );
        adventurerLine(c, "#b59270", 1.1, () => {
          c.moveTo(p.x - 6, p.y - 19);
          c.lineTo(p.x - 7, p.y + 6);
        });
      }
      if (D.creature === "lanternMoth") {
        for (let i = 5; i < map.path.length; i += 4) {
          const [x, y] = map.path[i],
            px = (x + 0.5) * MT_TILE,
            py = (y + 0.5) * MT_TILE;
          c.globalAlpha = 0.45 + 0.3 * Math.sin(gameTime * 1.4 - i * 0.58);
          iconShape(
            c,
            [
              [px - 4, py + 2],
              [px, py - 4],
              [px + 4, py + 2],
            ],
            "#e8bc7c",
          );
          c.globalAlpha = 1;
        }
      }
    }
    // ===== Mine — contour brun pour toutes les créatures, détails propres aux 4 boss =====
    let mineOffscreenDraw = false,
      mineSkipShadow = false;
    function drawMineBossDecor(c, m, D, K, F) {
      if (m.k === "sporeking") {
        c.strokeStyle = F("rgba(235,225,200,.85)");
        c.lineWidth = 0.5;
        for (let i = -3; i <= 3; i++) {
          c.beginPath();
          c.moveTo(i * 2.2, -3);
          c.quadraticCurveTo(i * 2.4 + Math.sin(gameTime * 2 + i) * 0.6, 0, i * 2.1, 2.5 + Math.abs(i) * 0.2);
          c.stroke();
        }
        c.fillStyle = "#e8402a";
        c.beginPath();
        c.arc(0, -10.6, 0.9, 0, 7);
        c.fill();
        c.fillStyle = "#7ad0ff";
        c.beginPath();
        c.arc(-2.8, -10, 0.6, 0, 7);
        c.arc(2.8, -10, 0.6, 0, 7);
        c.fill();
        if (!mineOffscreenDraw || true)
          for (let i = 0; i < 6; i++) {
            const a = gameTime * 0.8 + i * 1.05,
              r = 11 + Math.sin(gameTime * 2 + i) * 1.5,
              x = Math.cos(a) * r,
              y = -6 + Math.sin(a) * r * 0.5 - ((gameTime * 0.5 + i * 0.3) % 1) * 3;
            c.fillStyle = `rgba(220,170,255,${0.55 + 0.3 * Math.sin(gameTime * 3 + i)})`;
            c.beginPath();
            c.arc(x, y, 0.8, 0, 7);
            c.fill();
          }
      } else if (m.k === "cgolem") {
        for (const [x, y, h, a] of [
          [-8, -6, 7, -0.5],
          [-5.5, -7, 9, -0.2],
          [6, -6, 8, 0.4],
          [8.5, -4, 6, 0.7],
        ]) {
          c.save();
          c.translate(x, y);
          c.rotate(a);
          c.fillStyle = F("#9fd8ff");
          c.strokeStyle = "#1a2030";
          c.lineWidth = 0.6;
          c.beginPath();
          c.moveTo(-1.6, 0);
          c.lineTo(0, -h);
          c.lineTo(1.6, 0);
          c.closePath();
          c.fill();
          c.stroke();
          c.fillStyle = "rgba(255,255,255,.6)";
          c.beginPath();
          c.moveTo(-0.4, -1);
          c.lineTo(0, -h + 1.5);
          c.lineTo(0.4, -1);
          c.fill();
          c.restore();
        }
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.55 + 0.25 * Math.sin(gameTime * 3);
        c.drawImage(softDot("150,220,255"), -5, -2, 10, 10);
        c.restore();
        c.fillStyle = "#e8f8ff";
        c.beginPath();
        c.moveTo(0, 1);
        c.lineTo(1.4, 3);
        c.lineTo(0, 5);
        c.lineTo(-1.4, 3);
        c.closePath();
        c.fill();
        c.strokeStyle = "rgba(20,30,50,.6)";
        c.lineWidth = 0.5;
        c.beginPath();
        c.moveTo(-6, 2);
        c.lineTo(-3, 4);
        c.lineTo(-4, 6);
        c.moveTo(5, -4);
        c.lineTo(3, -2);
        c.stroke();
      } else if (m.k === "stoneguard") {
        c.fillStyle = F("#5a5a4c");
        c.strokeStyle = "#1a2030";
        c.lineWidth = 0.6;
        for (const sd of [-1, 1]) {
          c.beginPath();
          c.moveTo(sd * 4, -6);
          c.quadraticCurveTo(sd * 9, -9, sd * 8, -14);
          c.quadraticCurveTo(sd * 7, -10, sd * 2.5, -6);
          c.closePath();
          c.fill();
          c.stroke();
        }
        c.fillStyle = "rgba(90,130,60,.8)";
        for (const [x, y, rx] of [
          [-4, -5.6, 3],
          [3, -5.8, 2.4],
          [-6, 3, 1.8],
          [5, 4, 2],
        ]) {
          c.beginPath();
          c.ellipse(x, y, rx, 1.1, 0, 0, 7);
          c.fill();
        }
        c.save();
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = `rgba(120,240,255,${0.55 + 0.35 * Math.sin(gameTime * 2.5)})`;
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(-3, 1);
        c.lineTo(-1, 3);
        c.lineTo(-3, 5);
        c.moveTo(1, 2);
        c.lineTo(3, 2);
        c.moveTo(2, 1);
        c.lineTo(2, 5);
        c.moveTo(-5.5, -3);
        c.lineTo(-4.5, -1);
        c.moveTo(4.5, -3);
        c.lineTo(5.5, -1);
        c.stroke();
        c.restore();
      } else if (m.k === "magmaw") {
        c.strokeStyle = F("#e8dcc0");
        c.lineWidth = 1;
        c.lineCap = "round";
        for (const sd of [-1, 1]) {
          c.beginPath();
          c.moveTo(4, sd * 2.4);
          c.quadraticCurveTo(2, sd * 5, -1, sd * 5.6);
          c.stroke();
        }
        for (let i = 0; i < 6; i++) {
          const x = -i * 3.4 - 1,
            y = Math.sin(gameTime * 8 - i * 0.7 + m.ph) * 2 * (i / 5),
            fl = Math.sin(gameTime * 10 + i * 1.7) * 1.2,
            h = 3.4 - i * 0.35;
          c.fillStyle = `rgba(255,${170 + i * 10},60,.9)`;
          c.beginPath();
          c.moveTo(x - 1.2, y - h + 0.6);
          c.quadraticCurveTo(x - 0.6, y - h - 3 - fl, x + 0.2, y - h - 4.4 - fl);
          c.quadraticCurveTo(x + 0.9, y - h - 2, x + 1.2, y - h + 0.6);
          c.fill();
        }
        c.strokeStyle = "rgba(60,10,0,.7)";
        c.lineWidth = 0.5;
        c.beginPath();
        c.moveTo(1, -2.6);
        c.lineTo(3, -1);
        c.moveTo(-6, 1.6);
        c.lineTo(-4, 3);
        c.stroke();
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.35;
        c.drawImage(softDot("255,110,30"), -18, -10, 30, 20);
        c.restore();
        c.fillStyle = "#fff3b0";
        c.beginPath();
        c.arc(6, -1.4, 0.5, 0, 7);
        c.arc(6, 1.4, 0.5, 0, 7);
        c.fill();
      }
    }
    const mineOutlineCanvas = document.createElement("canvas"),
      mineOutlineTint = document.createElement("canvas"),
      mineOutlineHalo = document.createElement("canvas"); // (liseré de lumière, 2.6.291)
    {
      const o = mineOutlineCanvas.getContext("2d"),
        di = o.drawImage.bind(o);
      o.drawImage = function (...a) {
        if (this.globalCompositeOperation === "lighter") return;
        return di(...a);
      };
    } // les halos lumineux ne reçoivent pas de contour
    function drawMineCreature(c, m) {
      const D = MINE_CREATURES[m.k];
      if (!D || mine.map?.dungeon?.creature === m.k) {
        paintMineCreature(c, m);
        return;
      }
      const tr = c.getTransform(),
        sc = Math.hypot(tr.a, tr.b) || 1,
        q = sc > 2.5 ? 0.5 : 1,
        so = sc * q,
        R = D.r * (D.big || 1) * 1.6 + 18,
        S = Math.ceil(R * 2 * so),
        SD = S / q;
      if (S > 1400) {
        paintMineCreature(c, m);
        return;
      }
      // ombre au sol directement sur la carte
      c.fillStyle = "rgba(0,0,0,.35)";
      c.beginPath();
      c.ellipse(m.x, m.y + (D.fly ? 10 : 4), D.r * 0.9, D.r * 0.45, 0, 0, 7);
      c.fill();
      if (mineOutlineCanvas.width < S || mineOutlineCanvas.height < S) {
        mineOutlineCanvas.width =
          mineOutlineTint.width =
          mineOutlineCanvas.height =
          mineOutlineTint.height =
            Math.max(S, mineOutlineCanvas.width);
      }
      const o = mineOutlineCanvas.getContext("2d");
      o.setTransform(1, 0, 0, 1, 0, 0);
      o.clearRect(0, 0, S, S);
      o.setTransform(so, 0, 0, so, S / 2, S / 2);
      mineOffscreenDraw = true;
      try {
        paintMineCreature(o, Object.assign(Object.create(m), { x: 0, y: 0 }));
      } finally {
        mineOffscreenDraw = false;
      }
      const g = mineOutlineTint.getContext("2d");
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, S, S);
      g.globalCompositeOperation = "source-over";
      g.drawImage(mineOutlineCanvas, 0, 0, S, S, 0, 0, S, S);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#1a1410";
      g.fillRect(0, 0, S, S);
      g.globalCompositeOperation = "source-over";
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      const px = tr.a * m.x + tr.c * m.y + tr.e - SD / 2,
        py = tr.b * m.x + tr.d * m.y + tr.f - SD / 2,
        w = Math.max(1.2, 1.15 * sc * (D.big ? 1.25 : 1));
      // 2.6.291 : liseré de lumière (couleur de la lanterne de la zone) au-dessus du contour sombre,
      // pour détacher le monstre du sol sombre
      if (REGLAGES.mine.lisere > 0) {
        const h = mineOutlineHalo.getContext("2d");
        if (mineOutlineHalo.width < S)
          mineOutlineHalo.width = mineOutlineHalo.height = Math.max(S, mineOutlineHalo.width);
        h.setTransform(1, 0, 0, 1, 0, 0);
        h.globalCompositeOperation = "source-over";
        h.clearRect(0, 0, S, S);
        h.drawImage(mineOutlineCanvas, 0, 0, S, S, 0, 0, S, S);
        h.globalCompositeOperation = "source-in";
        h.fillStyle = `rgba(${MINE_ZONES[mine.map.z]?.light || "255,220,170"},1)`;
        h.fillRect(0, 0, S, S);
        h.globalCompositeOperation = "source-over";
        c.globalAlpha = REGLAGES.mine.lisere;
        const L = w * 1.9;
        for (const [dx, dy] of [
          [0, -L],
          [-L * 0.8, -L * 0.7],
          [L * 0.8, -L * 0.7],
          [-L, 0],
          [L, 0],
        ])
          c.drawImage(mineOutlineHalo, 0, 0, S, S, px + dx, py + dy, SD, SD);
        c.globalAlpha = 1;
      }
      // Contour en 4 passes au lieu de 8 (même rendu à cette épaisseur, deux fois moins de calcul)
      for (const [dx, dy] of [
        [w, 0],
        [-w, 0],
        [0, w],
        [0, -w],
      ])
        c.drawImage(mineOutlineTint, 0, 0, S, S, px + dx, py + dy, SD, SD);
      c.restore();
      mineSkipShadow = true;
      try {
        paintMineCreature(c, m);
      } finally {
        mineSkipShadow = false;
      }
    }
    // ===== 2.6.258 : bestiaire sombre de la mine principale (3 vues : face, dos, profil) =====
    // Proportions plus réalistes, petits yeux qui luisent, ombres et textures ; contour sombre du jeu.
    const OL2 = "#1a120e";
    function bf(c, F, col, trace, lw = 1.2) {
      c.beginPath();
      trace();
      c.fillStyle = typeof col === "string" ? F(col) : col;
      c.fill();
      c.strokeStyle = OL2;
      c.lineWidth = lw;
      c.stroke();
    }
    function bGrad(c, F, y0, y1, a, b) {
      const g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, F(a));
      g.addColorStop(1, F(b));
      return g;
    }
    function bYeux(c, pts, col, r = 0.9) {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (const [x, y] of pts) {
        c.globalAlpha = 0.5;
        c.drawImage(softDot(col), x - r * 4, y - r * 4, r * 8, r * 8);
        c.globalAlpha = 1;
        c.fillStyle = `rgb(${col})`;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
      c.restore();
    }
    function bTrait(c, col, w, trace) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.lineCap = "round";
      c.beginPath();
      trace();
      c.stroke();
    }
    // --- Mineur perdu : silhouette voûtée, manteau en lambeaux, casque à lampe éteinte, pioche rouillée
    function bMineur(c, v, t, F) {
      const pas = Math.sin(t * 6) * 1.4,
        manteau = bGrad(c, F, -20, 0, "#3a3430", "#1e1a18"),
        peau = "#8a9a9c";
      const pioche = (x, y, a) => {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        bTrait(c, OL2, 2.6, () => {
          c.moveTo(0, 0);
          c.lineTo(0, -15);
        });
        bTrait(c, F("#5a4030"), 1.4, () => {
          c.moveTo(0, 0);
          c.lineTo(0, -15);
        });
        bf(
          c,
          F,
          "#6a5040",
          () => {
            c.moveTo(-7, -13);
            c.quadraticCurveTo(0, -18, 7, -13);
            c.lineTo(6, -12);
            c.quadraticCurveTo(0, -15.5, -6, -12);
            c.closePath();
          },
          1,
        );
        c.fillStyle = "rgba(150,70,30,.7)";
        c.fillRect(2, -15, 3, 1.4);
        c.restore();
      };
      const casque = (x, y, avant) => {
        bf(
          c,
          F,
          "#4a4038",
          () => {
            c.ellipse(x, y, 5.4, 3.6, 0, Math.PI, 0);
            c.lineTo(x + 6.4, y + 0.6);
            c.lineTo(x - 6.4, y + 0.6);
            c.closePath();
          },
          1,
        );
        if (avant) {
          bf(c, F, "#2a2622", () => c.ellipse(x + (avant === 2 ? 4 : 0), y - 1.6, 1.8, 1.6, 0, 0, 7), 0.8);
          c.fillStyle = `rgba(120,200,160,${0.25 + 0.15 * Math.sin(t * 2)})`;
          c.beginPath();
          c.arc(x + (avant === 2 ? 4 : 0), y - 1.6, 1, 0, 7);
          c.fill();
        }
      };
      if (v === "profil") {
        bTrait(c, OL2, 3.2, () => {
          c.moveTo(-1, -6);
          c.lineTo(-2 - pas, 0);
          c.moveTo(2, -6);
          c.lineTo(3 + pas, 0);
        });
        bf(c, F, manteau, () => {
          c.moveTo(-5, -3);
          c.quadraticCurveTo(-7, -14, -2, -19);
          c.quadraticCurveTo(4, -20, 5, -14);
          c.lineTo(4, -3);
          c.lineTo(1, -1.5);
          c.lineTo(-1, -3.5);
          c.lineTo(-3, -1);
          c.closePath();
        });
        bf(c, F, peau, () => c.ellipse(3, -18, 3.4, 3.6, 0.3, 0, 7), 1);
        c.fillStyle = F("rgba(20,24,26,.6)");
        c.beginPath();
        c.ellipse(4.2, -17, 1.6, 1.2, 0, 0, 7);
        c.fill();
        casque(2.5, -20.5, 2);
        bYeux(c, [[4.8, -18.6]], "150,230,230", 0.7);
        pioche(5, -10, 0.9 + Math.sin(t * 3) * 0.1);
        bf(c, F, peau, () => c.ellipse(5.5, -10, 1.6, 1.4, 0, 0, 7), 0.8);
        return;
      }
      bTrait(c, OL2, 3.2, () => {
        c.moveTo(-2.5, -6);
        c.lineTo(-3, 0 + Math.min(0, pas));
        c.moveTo(2.5, -6);
        c.lineTo(3, 0 + Math.min(0, -pas));
      });
      if (v === "dos") pioche(-4, -12, -0.5);
      bf(c, F, manteau, () => {
        c.moveTo(-6.5, -3);
        c.quadraticCurveTo(-8, -13, -5, -18);
        c.quadraticCurveTo(0, -20, 5, -18);
        c.quadraticCurveTo(8, -13, 6.5, -3);
        c.lineTo(4, -1.5);
        c.lineTo(2, -3.5);
        c.lineTo(0, -1);
        c.lineTo(-2, -3.5);
        c.lineTo(-4, -1.5);
        c.closePath();
      });
      // pièces et coutures du manteau
      bTrait(c, "rgba(0,0,0,.35)", 0.7, () => {
        c.moveTo(0, -17);
        c.lineTo(0, -4);
        c.moveTo(-4, -11);
        c.lineTo(-2, -10);
      });
      if (v === "dos") {
        bf(c, F, "#4a3a2a", () => c.roundRect(-4, -15, 8, 7, 1.5), 1);
        bf(c, F, peau, () => c.ellipse(0, -20, 3.6, 3.4, 0, 0, 7), 1);
        casque(0, -21.5, 0);
        return;
      }
      bf(c, F, peau, () => c.ellipse(0, -20, 3.6, 3.8, 0, 0, 7), 1);
      c.fillStyle = F("rgba(20,24,26,.55)");
      c.beginPath();
      c.ellipse(-1.4, -19.6, 1.3, 1.1, 0, 0, 7);
      c.ellipse(1.4, -19.6, 1.3, 1.1, 0, 0, 7);
      c.fill();
      bTrait(c, "rgba(20,20,20,.7)", 0.6, () => {
        c.moveTo(-1.2, -17.5);
        c.lineTo(1.2, -17.6);
      });
      casque(0, -22.5, 1);
      bYeux(
        c,
        [
          [-1.4, -19.6],
          [1.4, -19.6],
        ],
        "150,230,230",
        0.6,
      );
      pioche(5, -9, 0.5 + Math.sin(t * 3) * 0.1);
      bf(c, F, peau, () => c.ellipse(5, -9, 1.6, 1.4, 0, 0, 7), 0.8);
    }
    // --- Rampant des galeries : mille-pattes aux plaques d'os, mandibules
    function bRampant(c, v, t, F) {
      const plaque = (x, y, r, k) => {
        bf(c, F, k % 2 ? "#5e5248" : "#4e443c", () => c.ellipse(x, y, r, r * 0.72, 0, 0, 7), 1);
        bTrait(c, F("#a89a86"), 0.8, () =>
          c.ellipse(x, y - r * 0.15, r * 0.75, r * 0.4, 0, Math.PI * 1.1, Math.PI * 1.9),
        );
      };
      const pattes = (x, y, s) =>
        bTrait(c, OL2, 0.9, () => {
          for (const sg of [-1, 1]) {
            c.moveTo(x, y);
            c.lineTo(x + sg * s * 1.1, y + 1.6 + Math.sin(t * 14 + x) * 0.8);
            c.lineTo(x + sg * s * 1.4, y + 3.4);
          }
        });
      if (v === "profil") {
        for (let i = 6; i >= 0; i--) {
          const x = -i * 3.6,
            y = -4 - Math.sin(t * 5 - i * 0.8) * 1.6;
          bTrait(c, OL2, 0.8, () => {
            c.moveTo(x, y + 2);
            c.lineTo(x - 1 + Math.sin(t * 14 + i) * 1.2, y + 5.5);
          });
          plaque(x, y, 3.6 - i * 0.18, i);
        }
        bf(c, F, "#3e3630", () => c.ellipse(3.5, -5.5, 4, 3.2, 0, 0, 7));
        bTrait(c, F("#c8b8a0"), 1.1, () => {
          c.moveTo(6, -6);
          c.quadraticCurveTo(9.5, -5.5 + Math.sin(t * 8), 8, -2.5);
          c.moveTo(6, -4.5);
          c.quadraticCurveTo(9, -2, 7, -1);
        });
        bYeux(c, [[5, -7]], "255,70,50", 0.6);
        return;
      }
      const n = 5;
      if (v === "face") c.scale(1.4, 1.4); // (de face, il paraissait trop petit)
      for (let i = n; i >= 1; i--) {
        const y = v === "dos" ? -3 - i * 2.4 : -2 - i * 1.4,
          x = Math.sin(t * 5 - i) * 1.4;
        pattes(x, y + 1, 4.5 - i * 0.3);
        plaque(x, y, 5 - i * 0.45, i);
      }
      if (v === "dos") {
        bf(
          c,
          F,
          "#8a7a66",
          () => {
            c.moveTo(-1.5, -15);
            c.lineTo(0, -19);
            c.lineTo(1.5, -15);
          },
          0.8,
        );
        return;
      }
      bf(c, F, "#3e3630", () => c.ellipse(0, -3, 5, 4, 0, 0, 7));
      bTrait(c, F("#c8b8a0"), 1.2, () => {
        for (const sg of [-1, 1]) {
          c.moveTo(sg * 2.5, -1);
          c.quadraticCurveTo(sg * (5 + Math.sin(t * 8)), 1, sg * 1.5, 2.5);
        }
      });
      bYeux(
        c,
        [
          [-1.8, -4.4],
          [1.8, -4.4],
          [-3.2, -3.2],
          [3.2, -3.2],
        ],
        "255,70,50",
        0.55,
      );
    }
    // --- Craqueleur : bloc de roche vivant fendu par une bouche
    function bCraqueleur(c, v, t, F, magma) {
      const ouv = 0.5 + 0.5 * Math.sin(t * 3),
        r1 = magma ? "#2a2422" : "#6a625a",
        r2 = magma ? "#3e3430" : "#857c72",
        lueur = magma ? "255,120,40" : "255,190,110";
      const bloc = (w, h) =>
        bf(c, F, bGrad(c, F, -h, 0, r2, r1), () => {
          c.moveTo(-w, -1);
          c.lineTo(-w - 1, -h * 0.55);
          c.lineTo(-w * 0.55, -h);
          c.lineTo(w * 0.4, -h - 1);
          c.lineTo(w + 1, -h * 0.6);
          c.lineTo(w, -1);
          c.closePath();
        });
      // pattes trapues
      for (const x of v === "profil" ? [-4, 3] : [-6, 6])
        bf(c, F, r1, () => c.roundRect(x - 2, -4, 4, 4, 1), 1);
      if (magma && v !== "dos") {
        // bras massifs
        for (const s of v === "profil" ? [1] : [-1, 1])
          bf(c, F, r1, () => c.ellipse(s * 12, -9 + Math.sin(t * 3 + s) * 1, 3.4, 5, s * 0.3, 0, 7));
      }
      const w = magma ? 10 : 9,
        h = magma ? 22 : 18;
      bloc(w, h);
      // fissures (et lave pour le craqueleur de magma)
      bTrait(c, magma ? `rgba(${lueur},.95)` : "rgba(20,14,10,.6)", magma ? 1.3 : 0.8, () => {
        c.moveTo(-w * 0.6, -h * 0.85);
        c.lineTo(-w * 0.2, -h * 0.65);
        c.lineTo(-w * 0.5, -h * 0.45);
        c.moveTo(w * 0.5, -h * 0.9);
        c.lineTo(w * 0.2, -h * 0.75);
        if (magma) {
          c.moveTo(w * 0.7, -h * 0.4);
          c.lineTo(w * 0.3, -h * 0.25);
        }
      });
      if (!magma)
        for (const [x, y] of [
          [-5, -16],
          [4, -17],
        ]) {
          c.fillStyle = F("rgba(70,110,60,.8)");
          c.beginPath();
          c.ellipse(x, y, 2.6, 1.2, 0, 0, 7);
          c.fill();
        }
      if (v === "dos") return;
      // la fente-bouche, avec dents de pierre et lueur intérieure
      const yb = -h * 0.42,
        hw = v === "profil" ? w * 0.55 : w * 0.8,
        xo = v === "profil" ? w * 0.45 : 0;
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.6;
      c.drawImage(softDot(lueur), xo - hw - 4, yb - 6, hw * 2 + 8, 12);
      c.restore();
      bf(
        c,
        F,
        "#120a08",
        () => {
          c.moveTo(xo - hw, yb);
          c.quadraticCurveTo(xo, yb - 2.5 - ouv * 2.5, xo + hw, yb);
          c.quadraticCurveTo(xo, yb + 2.5 + ouv * 2.5, xo - hw, yb);
        },
        1,
      );
      c.fillStyle = F("#b8ac9c");
      for (let k = -2; k <= 2; k++) {
        const x = xo + k * hw * 0.38;
        c.beginPath();
        c.moveTo(x - 1, yb - 1 - ouv * 1.5);
        c.lineTo(x, yb + 0.5);
        c.lineTo(x + 1, yb - 1 - ouv * 1.5);
        c.moveTo(x - 1 + hw * 0.19, yb + 1 + ouv * 1.5);
        c.lineTo(x + hw * 0.19, yb - 0.5);
        c.lineTo(x + 1 + hw * 0.19, yb + 1 + ouv * 1.5);
        c.fill();
      }
      bYeux(
        c,
        v === "profil"
          ? [[xo + 2, -h * 0.7]]
          : [
              [-3, -h * 0.72],
              [3, -h * 0.72],
            ],
        lueur,
        0.8,
      );
    }
    // --- Noyé des grottes : corps gonflé, coquillages, algues
    function bNoye(c, v, t, F) {
      const peau = bGrad(c, F, -22, 0, "#6a7a70", "#3a4640"),
        balance = Math.sin(t * 2.4) * 0.06;
      c.save();
      c.rotate(balance);
      bTrait(c, OL2, 3.6, () => {
        c.moveTo(-3, -6);
        c.lineTo(-3.5, 0);
        c.moveTo(3, -6);
        c.lineTo(3.5, 0);
      });
      if (v === "profil") {
        bf(c, F, peau, () => c.ellipse(0, -11, 7, 8, 0, 0, 7));
        bf(c, F, peau, () => c.ellipse(3, -20, 4, 4, 0, 0, 7));
        bf(c, F, "#4a5a50", () => c.ellipse(6, -11, 2, 4.5, -0.3, 0, 7), 1);
      } else {
        for (const s of [-1, 1]) bf(c, F, "#4a5a50", () => c.ellipse(s * 8, -10, 2.4, 5, s * 0.25, 0, 7), 1);
        bf(c, F, peau, () => c.ellipse(0, -11, 8.5, 8.5, 0, 0, 7));
        bf(c, F, peau, () => c.ellipse(0, -21, 4.4, 4.2, 0, 0, 7));
      }
      // coquillages en cône et algues collées (plus de bernacles rondes qui ressemblaient à des yeux)
      for (const [x, y, a] of v === "profil"
        ? [
            [-3, -14, -0.4],
            [1, -8, 0.3],
            [-4, -7, -0.2],
          ]
        : [
            [-4, -14, -0.5],
            [3, -9, 0.4],
            [5, -15, 0.6],
            [-2, -6, -0.2],
          ]) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        bf(
          c,
          F,
          "#b8ab94",
          () => {
            c.moveTo(-1.6, 1);
            c.lineTo(0, -2.6);
            c.lineTo(1.6, 1);
            c.closePath();
          },
          0.7,
        );
        bTrait(c, "rgba(70,60,45,.8)", 0.5, () => {
          c.moveTo(-0.9, -0.2);
          c.lineTo(0.9, -0.2);
        });
        c.restore();
      }
      // algues qui pendent
      const hx = v === "profil" ? 3 : 0;
      for (let k = -2; k <= 2; k++)
        bTrait(c, F("#2f5a3a"), 1.1, () => {
          c.moveTo(hx + k * 1.6, -24);
          c.quadraticCurveTo(hx + k * 2 + Math.sin(t * 2 + k), -20, hx + k * 2.2, -15 - Math.abs(k));
        });
      if (v !== "dos") {
        const e =
          v === "profil"
            ? [[5, -20.5]]
            : [
                [-1.6, -21],
                [1.6, -21],
              ];
        bYeux(c, e, "210,235,220", 0.6);
        bTrait(c, "rgba(10,14,12,.8)", 0.8, () => {
          c.moveTo(hx - 1.4 + (v === "profil" ? 2 : 0), -18.6);
          c.lineTo(hx + 1.4 + (v === "profil" ? 2 : 0), -18.2);
        });
      }
      // gouttes
      const u = (t * 0.8) % 1;
      c.fillStyle = "rgba(170,210,220,.7)";
      c.fillRect(-6, -6 + u * 6, 0.8, 1.6);
      c.restore();
    }
    // --- Crabe-ossuaire : un crâne de poisson pour carapace
    function bCrabeOs(c, v, t, F) {
      const pas = Math.sin(t * 9);
      bTrait(c, OL2, 1.6, () => {
        for (let i = 0; i < 3; i++)
          for (const s of [-1, 1]) {
            const x = s * (4 + i * 2.5);
            c.moveTo(s * 3, -5);
            c.lineTo(x + s * 2, -7 + (i % 2 ? pas : -pas) * 0.6);
            c.lineTo(x + s * 4, 0);
          }
      });
      bTrait(c, F("#6a2a22"), 0.8, () => {
        for (let i = 0; i < 3; i++)
          for (const s of [-1, 1]) {
            const x = s * (4 + i * 2.5);
            c.moveTo(s * 3, -5);
            c.lineTo(x + s * 2, -7 + (i % 2 ? pas : -pas) * 0.6);
            c.lineTo(x + s * 4, 0);
          }
      });
      const pince = (s, k) => {
        c.save();
        c.translate(s * 9, -8 + pas * 0.5 * s);
        c.scale(s * k, k);
        bf(
          c,
          F,
          "#6a2a22",
          () => {
            c.moveTo(-2, 1);
            c.lineTo(3, -5);
            c.lineTo(8, -4);
            c.lineTo(4, -1.5);
            c.lineTo(8, 1);
            c.lineTo(3, 3);
            c.closePath();
          },
          1,
        );
        c.restore();
      };
      if (v !== "dos") pince(-1, 0.8);
      // crâne-carapace
      const os = bGrad(c, F, -17, -3, "#d8cdb8", "#8a806e");
      if (v === "profil") {
        bf(c, F, os, () => {
          c.moveTo(-9, -5);
          c.quadraticCurveTo(-8, -16, 2, -15);
          c.quadraticCurveTo(10, -13, 11, -6);
          c.lineTo(6, -5);
          c.closePath();
        });
        bf(c, F, "#1a120e", () => c.ellipse(3, -11, 2.4, 2.2, 0, 0, 7), 0.8);
        bTrait(c, "rgba(40,30,20,.7)", 0.7, () => {
          c.moveTo(7, -6.5);
          c.lineTo(10, -8);
          c.moveTo(-6, -12);
          c.lineTo(-3, -9);
        });
        bYeux(c, [[3, -11]], "120,230,200", 0.7);
      } else {
        bf(c, F, os, () => {
          c.moveTo(-10, -5);
          c.quadraticCurveTo(-11, -17, 0, -17);
          c.quadraticCurveTo(11, -17, 10, -5);
          c.quadraticCurveTo(0, -2, -10, -5);
        });
        if (v === "face") {
          for (const s of [-1, 1]) bf(c, F, "#1a120e", () => c.ellipse(s * 4, -11, 2.6, 2.4, 0, 0, 7), 0.8);
          bf(
            c,
            F,
            "#1a120e",
            () => {
              c.moveTo(-1, -7.5);
              c.lineTo(0, -9);
              c.lineTo(1, -7.5);
            },
            0.6,
          );
          bYeux(
            c,
            [
              [-4, -11],
              [4, -11],
            ],
            "120,230,200",
            0.7,
          );
        } else
          bTrait(c, "rgba(40,30,20,.6)", 0.8, () => {
            c.moveTo(0, -16);
            c.lineTo(0, -4);
            for (const y of [-13, -10, -7]) {
              c.moveTo(-5, y);
              c.lineTo(5, y);
            }
          });
      }
      pince(1, 1.15);
      if (v === "dos") pince(-1, 0.8);
    }
    // --- Anguille spectrale : translucide, nage dans l'air
    function bAnguilleSp(c, v, t, F) {
      c.save();
      c.globalAlpha = 0.78;
      const corps = "#6ab8b0",
        os = "rgba(220,255,250,.85)";
      const seg = [];
      for (let i = 0; i <= 7; i++) seg.push([-i * 3.6, -9 - Math.sin(t * 6 - i * 0.8) * 2.2]);
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.35;
      c.drawImage(softDot("120,230,220"), -26, -22, 40, 26);
      c.restore();
      if (v === "profil") {
        for (let i = 7; i >= 1; i--)
          bf(c, F, corps, () => c.ellipse(seg[i][0], seg[i][1], 3.6 - i * 0.3, 3.2 - i * 0.25, 0, 0, 7), 0.8);
        bTrait(c, os, 0.8, () => seg.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))));
        bf(
          c,
          F,
          "#88d0c8",
          () => {
            c.moveTo(-6, -12);
            c.quadraticCurveTo(-12, -18 + Math.sin(t * 6) * 2, -20, -11);
            c.closePath();
          },
          0.7,
        );
        bf(c, F, corps, () => {
          c.moveTo(-2, -12);
          c.quadraticCurveTo(6, -14, 9, -9);
          c.quadraticCurveTo(6, -6, -2, -6.5);
          c.closePath();
        });
        bTrait(c, OL2, 0.8, () => {
          c.moveTo(9, -9);
          c.lineTo(3, -8.6);
        });
        bYeux(c, [[4, -11]], "230,255,250", 0.7);
      } else {
        for (let i = 4; i >= 1; i--)
          bf(
            c,
            F,
            corps,
            () =>
              c.ellipse(Math.sin(t * 6 - i) * 2.4, -9 - i * (v === "dos" ? 2.6 : 1), 4 - i * 0.4, 3, 0, 0, 7),
            0.8,
          );
        for (const s of [-1, 1])
          bf(
            c,
            F,
            "#88d0c8",
            () => {
              c.moveTo(s * 3, -12);
              c.quadraticCurveTo(s * 10, -16 + Math.sin(t * 6) * 2, s * 9, -8);
              c.closePath();
            },
            0.7,
          );
        bf(c, F, corps, () => c.ellipse(0, -10, 5, 4.6, 0, 0, 7));
        if (v === "face") {
          bTrait(c, OL2, 0.8, () => {
            c.moveTo(-3, -8.4);
            c.quadraticCurveTo(0, -6.6, 3, -8.4);
          });
          bYeux(
            c,
            [
              [-2, -11],
              [2, -11],
            ],
            "230,255,250",
            0.6,
          );
        } else
          bTrait(c, os, 0.8, () => {
            c.moveTo(0, -14);
            c.lineTo(0, -6);
          });
      }
      c.restore();
    }
    // --- Tisseuse de quartz : araignée anguleuse, pattes de cristal tranchant
    function bTisseuse(c, v, t, F) {
      const patte = (s, i) => {
        const a = (i - 1.5) * 0.45,
          pas = Math.sin(t * 11 + i * 1.7 + (s > 0 ? 0 : 3)) * 1.2,
          gx = s * (6 + Math.cos(a) * 5),
          gy = -14 + Math.sin(a) * 3,
          px = s * (8 + Math.cos(a) * 11),
          py = 0 + Math.sin(a) * 2 + pas;
        bTrait(c, OL2, 2.2, () => {
          c.moveTo(s * 2, -9);
          c.lineTo(gx, gy);
          c.lineTo(px, py);
        });
        bTrait(c, F("#2a2238"), 1.1, () => {
          c.moveTo(s * 2, -9);
          c.lineTo(gx, gy);
          c.lineTo(px, py);
        });
        bTrait(c, F("#bfe8ff"), 1.1, () => {
          c.moveTo(px + (gx - px) * 0.3, py + (gy - py) * 0.3);
          c.lineTo(px, py);
        });
      };
      const n = v === "profil" ? [0, 1, 2, 3] : [0, 1, 2, 3];
      for (const i of n) patte(-1, i);
      if (v === "profil") {
        bf(c, F, bGrad(c, F, -16, -4, "#3a2e50", "#18121f"), () => {
          c.moveTo(-10, -9);
          c.lineTo(-6, -15);
          c.lineTo(-1, -13);
          c.lineTo(0, -8);
          c.lineTo(-5, -5);
          c.closePath();
        });
        bf(c, F, "#241c30", () => {
          c.moveTo(0, -11);
          c.lineTo(5, -12);
          c.lineTo(6, -8);
          c.lineTo(1, -7);
          c.closePath();
        });
        for (const [x, y, h] of [
          [-7, -14, 6],
          [-3, -13, 5],
        ])
          bf(
            c,
            F,
            "#a8d8f0",
            () => {
              c.moveTo(x - 1.4, y + 1);
              c.lineTo(x + 0.6, y - h);
              c.lineTo(x + 1.6, y + 1);
            },
            0.8,
          );
        bYeux(
          c,
          [
            [4.5, -10.4],
            [3, -11],
          ],
          "255,60,80",
          0.5,
        );
        for (const i of n) patte(1, i);
        return;
      }
      for (const i of n) patte(1, i);
      bf(c, F, bGrad(c, F, -20, -6, "#3a2e50", "#18121f"), () => {
        c.moveTo(0, -21);
        c.lineTo(6, -15);
        c.lineTo(5, -9);
        c.lineTo(0, -7);
        c.lineTo(-5, -9);
        c.lineTo(-6, -15);
        c.closePath();
      });
      for (const [x, h] of [
        [-3, 6],
        [0, 8],
        [3, 6],
      ])
        bf(
          c,
          F,
          v === "dos" ? "#d8f2ff" : "#a8d8f0",
          () => {
            c.moveTo(x - 1.3, -16);
            c.lineTo(x, -16 - h);
            c.lineTo(x + 1.3, -16);
          },
          0.8,
        );
      if (v === "dos") return;
      bf(c, F, "#241c30", () => {
        c.moveTo(-3.4, -9);
        c.lineTo(3.4, -9);
        c.lineTo(2, -4);
        c.lineTo(-2, -4);
        c.closePath();
      });
      bYeux(
        c,
        [
          [-1.2, -7.6],
          [1.2, -7.6],
          [-2.4, -8.4],
          [2.4, -8.4],
          [-0.6, -6],
          [0.6, -6],
        ],
        "255,60,80",
        0.45,
      );
    }
    // --- Forgeron maudit : nain spectral, marteau rougi
    function bForgeron(c, v, t, F) {
      const spectre = bGrad(c, F, -22, 0, "#5a6478", "#2a2e3a"),
        frappe = Math.max(0, Math.sin(t * 3)) ** 3,
        marteau = (x, y, a) => {
          c.save();
          c.translate(x, y);
          c.rotate(a - frappe * 1.2);
          bTrait(c, OL2, 2.4, () => {
            c.moveTo(0, 0);
            c.lineTo(0, -11);
          });
          bTrait(c, F("#4a3428"), 1.2, () => {
            c.moveTo(0, 0);
            c.lineTo(0, -11);
          });
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 0.5;
          c.drawImage(softDot("255,120,40"), -8, -18, 16, 12);
          c.restore();
          bf(c, F, "#c84a1a", () => c.roundRect(-5, -15, 10, 5, 1.2), 1);
          c.fillStyle = "rgba(255,210,120,.9)";
          c.fillRect(-4, -14, 8, 1);
          c.restore();
        };
      c.save();
      c.globalAlpha = 0.9;
      // jambes courtes, corps trapu, barbe
      bTrait(c, OL2, 3.4, () => {
        c.moveTo(-3, -5);
        c.lineTo(-3, 0);
        c.moveTo(3, -5);
        c.lineTo(3, 0);
      });
      if (v === "dos") marteau(-6, -8, -0.6);
      bf(c, F, spectre, () => {
        c.moveTo(-7.5, -4);
        c.quadraticCurveTo(-9, -14, -5, -16);
        c.lineTo(5, -16);
        c.quadraticCurveTo(9, -14, 7.5, -4);
        c.closePath();
      });
      bf(c, F, "#3a3028", () => c.fillRect(-7.5, -7, 15, 2.4), 0.8);
      const hx = v === "profil" ? 2 : 0;
      bf(c, F, spectre, () => c.ellipse(hx, -19, 4.4, 4, 0, 0, 7));
      // casque à cornes
      bf(
        c,
        F,
        "#3e3a36",
        () => {
          c.ellipse(hx, -20.5, 4.8, 3, 0, Math.PI, 0);
          c.closePath();
        },
        1,
      );
      for (const s of v === "profil" ? [-1] : [-1, 1])
        bf(
          c,
          F,
          "#c8bca8",
          () => {
            c.moveTo(hx + s * 4, -21.5);
            c.quadraticCurveTo(hx + s * 8, -23, hx + s * 7.5, -27);
            c.quadraticCurveTo(hx + s * 6, -24, hx + s * 3, -23);
            c.closePath();
          },
          0.8,
        );
      if (v !== "dos") {
        bf(
          c,
          F,
          "#8a9098",
          () => {
            c.moveTo(hx - 3.6, -18);
            c.quadraticCurveTo(hx + (v === "profil" ? 3 : 0), -9, hx + 3.6, -18);
            c.closePath();
          },
          0.9,
        );
        bYeux(
          c,
          v === "profil"
            ? [[hx + 2.2, -19.4]]
            : [
                [-1.6, -19.4],
                [1.6, -19.4],
              ],
          "255,150,60",
          0.6,
        );
        marteau(v === "profil" ? 7 : 8, -9, v === "profil" ? 0.5 : 0.3);
      }
      c.restore();
    }
    // --- Charognard de cendre : oiseau décharné, ailes en lambeaux bordées de braises
    function bCharognard(c, v, t, F) {
      const bat = Math.sin(t * 9);
      const aile = (s) => {
        c.save();
        c.scale(s, 1);
        c.rotate(-0.4 * bat);
        bf(c, F, "#2a2222", () => {
          c.moveTo(2, -11);
          c.quadraticCurveTo(12, -19, 24, -15);
          c.lineTo(21, -12);
          c.lineTo(23, -9);
          c.lineTo(18, -8);
          c.lineTo(19, -5);
          c.lineTo(13, -6);
          c.lineTo(12, -3);
          c.lineTo(6, -6);
          c.closePath();
        });
        bTrait(c, F("#c8bca8"), 0.9, () => {
          c.moveTo(3, -10);
          c.lineTo(12, -15);
          c.lineTo(23, -15);
        });
        c.fillStyle = `rgba(255,${120 + Math.sin(t * 10) * 40},40,.9)`;
        for (const [x, y] of [
          [21, -12],
          [18, -8],
          [13, -6],
        ]) {
          c.beginPath();
          c.arc(x, y, 0.8, 0, 7);
          c.fill();
        }
        c.restore();
      };
      if (v === "profil") {
        aile(-1);
        bf(c, F, "#3a3030", () => c.ellipse(-1, -9, 6, 4, -0.2, 0, 7));
        bf(c, F, "#c8bca8", () => c.ellipse(5, -13, 3, 2.8, 0, 0, 7), 1);
        bf(
          c,
          F,
          "#a89a86",
          () => {
            c.moveTo(7, -14);
            c.quadraticCurveTo(12, -13, 11, -9);
            c.lineTo(7, -12);
            c.closePath();
          },
          0.9,
        );
        bYeux(c, [[5.5, -13.6]], "255,120,40", 0.6);
        // (l'aile du premier plan passe derrière la tête, qui dépasse devant)
        c.save();
        c.translate(-3, 0);
        aile(1);
        c.restore();
        bf(c, F, "#c8bca8", () => c.ellipse(5, -13, 3, 2.8, 0, 0, 7), 1);
        bf(
          c,
          F,
          "#a89a86",
          () => {
            c.moveTo(7, -14);
            c.quadraticCurveTo(12, -13, 11, -9);
            c.lineTo(7, -12);
            c.closePath();
          },
          0.9,
        );
        bYeux(c, [[5.5, -13.6]], "255,120,40", 0.6);
        return;
      }
      aile(-1);
      aile(1);
      bf(c, F, "#3a3030", () => c.ellipse(0, -9, 5, 6, 0, 0, 7));
      // cou décharné et crâne d'oiseau
      bTrait(c, F("#a89a86"), 1.2, () => {
        c.moveTo(0, -13);
        c.lineTo(0, -16);
      });
      bf(c, F, "#c8bca8", () => c.ellipse(0, -18, 3, 3, 0, 0, 7), 1);
      if (v === "dos") return;
      bf(
        c,
        F,
        "#a89a86",
        () => {
          c.moveTo(-1.3, -17);
          c.lineTo(0, -12.5);
          c.lineTo(1.3, -17);
          c.closePath();
        },
        0.8,
      );
      bYeux(
        c,
        [
          [-1.2, -18.6],
          [1.2, -18.6],
        ],
        "255,120,40",
        0.55,
      );
    }
    // --- Squelette de mineur : os jaunis, reste de casque, ceinture d'outils, pioche rouillée.
    // Abattu une première fois, il s'effondre en tas d'os puis se relève (m.tas > 0 : il est à terre).
    function bSquelette(c, v, t, F, m) {
      const os = "#d8caa0",
        osS = "#a8986e",
        pas = Math.sin(t * 6) * 1.4;
      const tas = m?.tas > 0;
      if (tas) {
        // tas d'os qui tremble un peu avant de se relever
        const tr = m.tas < 0.8 ? Math.sin(t * 40) * 0.8 : 0;
        c.translate(tr, 0);
        for (const [x, y, a, l] of [
          [-5, -1.5, 0.3, 7],
          [3, -2, -0.5, 8],
          [0, -3, 1.2, 6],
          [-2, -1, -1.1, 6],
        ]) {
          c.save();
          c.translate(x, y);
          c.rotate(a);
          bf(c, F, os, () => c.roundRect(-l / 2, -0.9, l, 1.8, 0.9), 0.8);
          c.restore();
        }
        bf(c, F, os, () => c.ellipse(1, -4.5, 3.4, 3, 0.4, 0, 7), 0.9);
        bf(c, F, "#1a120e", () => c.ellipse(2, -4.8, 0.9, 0.8, 0, 0, 7), 0.4);
        return;
      }
      const casque = (x, y) =>
        bf(
          c,
          F,
          "#4a4038",
          () => {
            c.moveTo(x - 4.6, y + 0.4);
            c.quadraticCurveTo(x - 4.4, y - 4, x, y - 4.2);
            c.quadraticCurveTo(x + 3, y - 4.2, x + 3.6, y - 1.6);
            c.lineTo(x + 2, y - 1.2);
            c.lineTo(x + 3.2, y + 0.4);
            c.closePath();
          },
          0.9,
        );
      const pioche = (x, y, a) => {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        bTrait(c, OL2, 2.4, () => {
          c.moveTo(0, 0);
          c.lineTo(0, -14);
        });
        bTrait(c, F("#5a4030"), 1.2, () => {
          c.moveTo(0, 0);
          c.lineTo(0, -14);
        });
        bf(
          c,
          F,
          "#7a5a40",
          () => {
            c.moveTo(-6, -12);
            c.quadraticCurveTo(0, -16.5, 6, -12);
            c.lineTo(5, -11);
            c.quadraticCurveTo(0, -14, -5, -11);
            c.closePath();
          },
          0.9,
        );
        c.fillStyle = "rgba(160,80,30,.8)";
        c.fillRect(-4, -13.4, 3, 1.2);
        c.restore();
      };
      const jambes = (x1, x2) =>
        bTrait(c, os, 1.4, () => {
          c.moveTo(x1, -7);
          c.lineTo(x1 - pas * 0.4, -3.5);
          c.lineTo(x1 - pas * 0.6, 0);
          c.moveTo(x2, -7);
          c.lineTo(x2 + pas * 0.4, -3.5);
          c.lineTo(x2 + pas * 0.6, 0);
        });
      if (v === "profil") {
        jambes(-0.5, 1);
        bf(c, F, os, () => c.ellipse(0, -7.5, 3, 1.5, 0, 0, 7), 0.8); // bassin
        bTrait(c, OL2, 1.6, () => {
          c.moveTo(0, -8);
          c.quadraticCurveTo(-1.5, -12, 0, -16);
        });
        bTrait(c, os, 0.9, () => {
          c.moveTo(0, -8);
          c.quadraticCurveTo(-1.5, -12, 0, -16);
        });
        for (let k = 0; k < 3; k++)
          bTrait(c, os, 0.9, () => {
            c.moveTo(-0.6, -14.5 + k * 1.8);
            c.quadraticCurveTo(3.5, -14 + k * 1.8, 2.5, -12 + k * 1.8);
          });
        bf(c, F, "#5a4630", () => c.roundRect(-3.2, -9.4, 6.4, 1.8, 0.6), 0.7); // ceinture d'outils
        bf(c, F, os, () => c.ellipse(1.5, -18.5, 3.2, 3.4, 0, 0, 7), 1);
        bf(c, F, os, () => c.roundRect(1, -16.6, 3.6, 1.8, 0.6), 0.7); // mâchoire
        bf(c, F, "#1a120e", () => c.ellipse(2.7, -18.6, 1.1, 1.1, 0, 0, 7), 0.4);
        casque(1.2, -20);
        bYeux(c, [[2.7, -18.6]], "170,255,200", 0.55);
        pioche(4.5, -11, 0.8 + Math.sin(t * 3) * 0.12);
        bTrait(c, os, 1, () => {
          c.moveTo(0.5, -15);
          c.lineTo(3, -12.5);
          c.lineTo(4.5, -11);
        });
        return;
      }
      jambes(-2, 2);
      if (v === "dos") pioche(-4.5, -12, -0.5);
      bf(c, F, os, () => c.ellipse(0, -7.5, 4, 1.8, 0, 0, 7), 0.8);
      bTrait(c, OL2, 1.6, () => {
        c.moveTo(0, -8);
        c.lineTo(0, -16);
      });
      bTrait(c, os, 0.9, () => {
        c.moveTo(0, -8);
        c.lineTo(0, -16);
      });
      // cage thoracique
      for (let k = 0; k < 4; k++)
        bTrait(c, k % 2 ? osS : os, 0.9, () => {
          const y = -15 + k * 1.7,
            w = 4.2 - k * 0.4;
          c.moveTo(-w, y + 1);
          c.quadraticCurveTo(0, y - 1.4, w, y + 1);
        });
      bf(c, F, "#5a4630", () => c.roundRect(-4, -9.4, 8, 1.8, 0.6), 0.7);
      bf(c, F, "#8a8478", () => c.roundRect(2, -9.6, 2, 3, 0.4), 0.5); // marteau à la ceinture
      // bras
      bTrait(c, os, 1, () => {
        c.moveTo(-4, -15);
        c.lineTo(-5.5, -11);
        c.lineTo(-5, -8);
        c.moveTo(4, -15);
        c.lineTo(5.5, -12);
      });
      bf(c, F, os, () => c.ellipse(0, -19, 3.6, 3.6, 0, 0, 7), 1);
      if (v === "dos") {
        casque(0, -20.4);
        return;
      }
      for (const s of [-1, 1]) bf(c, F, "#1a120e", () => c.ellipse(s * 1.4, -19.2, 1.1, 1.2, 0, 0, 7), 0.4);
      bf(c, F, os, () => c.roundRect(-2.4, -16.8, 4.8, 1.8, 0.6), 0.7);
      bTrait(c, "rgba(26,18,14,.8)", 0.5, () => {
        for (const x of [-1.2, 0, 1.2]) {
          c.moveTo(x, -16.8);
          c.lineTo(x, -15);
        }
      });
      casque(0, -20.6);
      bYeux(
        c,
        [
          [-1.4, -19.2],
          [1.4, -19.2],
        ],
        "170,255,200",
        0.55,
      );
      pioche(5.8, -12, 0.45 + Math.sin(t * 3) * 0.12);
    }
    function roiSquelette(c, v, t, F, m) {
      // cape en lambeaux derrière
      if (v !== "face" || true) {
        bf(
          c,
          F,
          "#3a1424",
          () => {
            c.moveTo(-6, -17);
            c.lineTo(6, -17);
            c.lineTo(8, -2);
            c.lineTo(5, -4);
            c.lineTo(3, 0);
            c.lineTo(0, -3);
            c.lineTo(-3, 0);
            c.lineTo(-5, -4);
            c.lineTo(-8, -2);
            c.closePath();
          },
          1,
        );
      }
      bSquelette(c, v, t, F, null);
      // couronne d'or ternie à la place du casque
      const hx = v === "profil" ? 1.5 : 0,
        hy = v === "profil" ? -21.5 : -22.4;
      bf(
        c,
        F,
        "#b8902a",
        () => {
          c.moveTo(hx - 4, hy + 1);
          c.lineTo(hx - 4.4, hy - 3);
          c.lineTo(hx - 2.2, hy - 1.2);
          c.lineTo(hx, hy - 4);
          c.lineTo(hx + 2.2, hy - 1.2);
          c.lineTo(hx + 4.4, hy - 3);
          c.lineTo(hx + 4, hy + 1);
          c.closePath();
        },
        0.8,
      );
      c.fillStyle = F("#c83a3a");
      c.beginPath();
      c.arc(hx, hy - 0.6, 0.7, 0, 7);
      c.fill();
      // épée longue rouillée tenue devant
      if (v !== "dos") {
        c.save();
        c.translate(v === "profil" ? 5 : 6, -9);
        c.rotate(v === "profil" ? 0.9 : 0.35 + Math.sin(t * 2) * 0.08);
        bf(c, F, "#8a8e96", () => c.roundRect(-0.9, -17, 1.8, 15, 0.6), 0.8);
        bf(c, F, "#6a4a2a", () => c.roundRect(-3, -2.4, 6, 1.4, 0.5), 0.6);
        bf(c, F, "#4a3020", () => c.roundRect(-0.7, -1, 1.4, 4, 0.5), 0.6);
        c.fillStyle = "rgba(160,80,30,.6)";
        c.fillRect(-0.9, -10, 1.8, 2);
        c.restore();
      }
      bYeux(
        c,
        v === "profil"
          ? [[2.7, -18.6]]
          : v === "face"
            ? [
                [-1.4, -19.2],
                [1.4, -19.2],
              ]
            : [],
        "120,220,255",
        0.7,
      );
    }
    // ===== 2.6.287 : bestiaire sombre de la Champignonnière =====
    // --- Rongeur de spores : bête maigre à quatre pattes, dos hérissé de chapeaux de champignons ; elle bondit
    function bRongeur(c, v, t, F) {
      const pas = Math.sin(t * 9) * 1.3,
        poil = bGrad(c, F, -12, 0, "#4a403a", "#2a2420");
      const chapeau = (x, y, r, k) => {
        bTrait(c, F("#b8b0a0"), 1, () => {
          c.moveTo(x, y + 2.5);
          c.lineTo(x, y);
        });
        bf(c, F, k ? "#7c4c5c" : "#6a4252", () => c.ellipse(x, y, r, r * 0.55, 0, Math.PI, 0), 0.9);
        c.fillStyle = F("rgba(230,215,200,.75)");
        c.fillRect(x - r * 0.4, y - r * 0.3, 0.9, 0.9);
        c.fillRect(x + r * 0.25, y - r * 0.38, 0.8, 0.8);
      };
      if (v === "profil") {
        // pattes arrière et avant, fines
        for (const [x, ph] of [
          [-6, 0],
          [-3.5, Math.PI],
          [4, Math.PI],
          [6.5, 0],
        ])
          bTrait(c, OL2, 1.5, () => {
            c.moveTo(x, -5);
            c.lineTo(x + Math.sin(t * 9 + ph) * 1.6, -1.6);
            c.lineTo(x + 1 + Math.sin(t * 9 + ph) * 1.6, 0);
          });
        bf(c, F, poil, () => c.ellipse(0, -7, 9, 4.2, -0.05, 0, 7));
        // échine osseuse
        bTrait(c, F("#8a7e70"), 0.7, () => {
          for (let i = -6; i <= 5; i += 2.2) {
            c.moveTo(i, -10.6);
            c.lineTo(i + 0.6, -9.4);
          }
        });
        // tête allongée
        bf(c, F, "#3a322c", () => {
          c.moveTo(7, -9.5);
          c.quadraticCurveTo(13.5, -9 + pas * 0.2, 14.5, -6.2);
          c.lineTo(8, -4.5);
          c.closePath();
        });
        bTrait(c, F("#d8ccb8"), 0.8, () => {
          c.moveTo(13.6, -5.8);
          c.lineTo(13.2, -4.4);
        });
        bf(c, F, "#2e2824", () => c.ellipse(8.6, -10.6, 1.4, 2.4, -0.4, 0, 7), 0.8);
        bYeux(c, [[11.2, -8.2]], "190,255,120", 0.6);
        // queue nue
        bTrait(c, F("#6a5a54"), 1, () => {
          c.moveTo(-8.5, -7);
          c.quadraticCurveTo(-13, -8 + pas, -15, -4.5);
        });
        chapeau(-4.5, -11.4, 4.6, 1);
        chapeau(0.2, -12.6, 3.6, 0);
        chapeau(4, -11.4, 2.8, 1);
        return;
      }
      // face / dos : corps ramassé
      for (const [x, ph] of [
        [-4.5, 0],
        [4.5, Math.PI],
        [-2.2, Math.PI],
        [2.2, 0],
      ])
        bTrait(c, OL2, 1.5, () => {
          c.moveTo(x, -4);
          c.lineTo(x * 1.15, -0.6 + Math.sin(t * 9 + ph) * 0.7);
        });
      bf(c, F, poil, () => c.ellipse(0, -7, 6.2, 5.2, 0, 0, 7));
      if (v === "dos") {
        bTrait(c, F("#6a5a54"), 1, () => {
          c.moveTo(0, -3);
          c.quadraticCurveTo(2 + pas, 1, 1, 3);
        });
        chapeau(-3.2, -11.2, 4, 1);
        chapeau(2.6, -12, 4.4, 0);
        chapeau(0, -8.8, 3, 1);
        return;
      }
      chapeau(-3.6, -11.6, 3.8, 0);
      chapeau(3.4, -12.2, 4, 1);
      bf(c, F, "#3a322c", () => c.ellipse(0, -5.5, 3.8, 3.4, 0, 0, 7));
      bf(c, F, "#2e2824", () => c.ellipse(-3.6, -8.6, 1.3, 2.2, -0.5, 0, 7), 0.8);
      bf(c, F, "#2e2824", () => c.ellipse(3.6, -8.6, 1.3, 2.2, 0.5, 0, 7), 0.8);
      bTrait(c, F("#d8ccb8"), 0.8, () => {
        c.moveTo(-0.8, -3);
        c.lineTo(-0.8, -1.8);
        c.moveTo(0.8, -3);
        c.lineTo(0.8, -1.8);
      });
      bYeux(
        c,
        [
          [-1.7, -6.4],
          [1.7, -6.4],
        ],
        "190,255,120",
        0.55,
      );
    }
    // --- Carapace moussue : gros escargot sombre, coquille couverte de mousse et de petits champignons luminescents
    function bCarapace(c, v, t, F) {
      const ond = Math.sin(t * 2.2) * 0.8,
        chair = bGrad(c, F, -8, 0, "#6a6a62", "#3c3c36");
      const champi = (x, y, s) => {
        bTrait(c, F("#c8d0c0"), 0.8, () => {
          c.moveTo(x, y);
          c.lineTo(x, y - 2 * s);
        });
        bf(c, F, "#5aa898", () => c.ellipse(x, y - 2 * s, 1.6 * s, 0.9 * s, 0, Math.PI, 0), 0.6);
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.35 + 0.2 * Math.sin(t * 2 + x);
        c.drawImage(softDot("120,230,200"), x - 4 * s, y - 2 * s - 4 * s, 8 * s, 8 * s);
        c.restore();
      };
      const coquille = (cx, cy, r) => {
        bf(c, F, bGrad(c, F, cy - r, cy + r, "#4a443e", "#24201c"), () => c.arc(cx, cy, r, 0, 7), 1.3);
        bTrait(c, F("#6a6056"), 1, () => {
          for (let a = 0, rr = r * 0.85; a < 9; a += 0.35, rr *= 0.93)
            a ? c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : c.moveTo(cx + rr, cy);
        });
        // mousse sur le dessus
        bf(
          c,
          F,
          "#3e5a36",
          () => {
            c.moveTo(cx - r * 0.95, cy - r * 0.2);
            c.quadraticCurveTo(cx - r * 0.6, cy - r * 1.25, cx + r * 0.1, cy - r * 1.05);
            c.quadraticCurveTo(cx + r * 0.8, cy - r * 1.05, cx + r * 0.95, cy - r * 0.3);
            c.quadraticCurveTo(cx, cy - r * 0.55, cx - r * 0.95, cy - r * 0.2);
          },
          0.8,
        );
      };
      if (v === "profil") {
        bf(c, F, chair, () => {
          c.moveTo(-10, -0.5);
          c.quadraticCurveTo(0, -6 + ond, 9, -5);
          c.quadraticCurveTo(12.5, -6, 12, -1.5);
          c.lineTo(-10, 0);
          c.closePath();
        });
        for (const [x, a] of [
          [10.5, -0.5],
          [8.8, -0.9],
        ])
          bTrait(c, F("#5a5a52"), 0.9, () => {
            c.moveTo(x, -5);
            c.lineTo(x + Math.cos(a - 1) * 4.5, -5 + Math.sin(a - 1) * 4.5 + ond * 0.4);
          });
        bYeux(
          c,
          [
            [13.2, -9.2],
            [11, -9.6],
          ],
          "200,240,180",
          0.5,
        );
        coquille(-1.5, -9, 7.5);
        champi(-4.5, -15, 1);
        champi(0.5, -16.2, 1.25);
        champi(3.6, -14.6, 0.85);
        return;
      }
      // face / dos
      bf(c, F, chair, () => c.ellipse(0, -2, 7.5, 3, 0, 0, 7));
      coquille(0, -9.5, 7.2);
      if (v === "face") {
        bf(c, F, chair, () => c.ellipse(0, -3.6, 3.6, 3, 0, 0, 7));
        for (const sg of [-1, 1])
          bTrait(c, F("#5a5a52"), 0.9, () => {
            c.moveTo(sg * 1.4, -5.5);
            c.lineTo(sg * 3.2, -10.5 + ond * 0.4);
          });
        bYeux(
          c,
          [
            [-3.2, -10.8],
            [3.2, -10.8],
          ],
          "200,240,180",
          0.5,
        );
      }
      champi(-3.5, -15.5, 1);
      champi(1.5, -16.6, 1.25);
      champi(4.4, -14.8, 0.8);
    }
    // --- Phalène des spores : grand papillon de nuit terne, ailes poudrées, des spores tombent de ses ailes
    function bPhalene(c, v, t, F) {
      const bat = Math.sin(t * 16),
        aile = bGrad(c, F, -14, 4, "#6a5e50", "#3a332c");
      const ailes = (ouv) => {
        for (const sg of [-1, 1]) {
          bf(
            c,
            F,
            aile,
            () => {
              c.moveTo(0, -8);
              c.quadraticCurveTo(sg * 9 * ouv, -17, sg * 13 * ouv, -11);
              c.quadraticCurveTo(sg * 12 * ouv, -6, sg * 4 * ouv, -6.5);
              c.quadraticCurveTo(sg * 9 * ouv, -4, sg * 7 * ouv, 0.5);
              c.quadraticCurveTo(sg * 3 * ouv, 0, 0, -5);
              c.closePath();
            },
            1,
          );
          // ocelle terne
          bf(c, F, "#2a2420", () => c.ellipse(sg * 7.4 * ouv, -11, 1.8 * ouv + 0.2, 1.4, 0, 0, 7), 0.6);
          c.fillStyle = F("#9a8a70");
          c.beginPath();
          c.arc(sg * 7.4 * ouv, -11.2, 0.6, 0, 7);
          c.fill();
          bTrait(c, F("rgba(200,190,160,.35)"), 0.6, () => {
            c.moveTo(sg * 1.5 * ouv, -8.5);
            c.lineTo(sg * 11 * ouv, -12);
          });
        }
      };
      const spores = () => {
        c.save();
        c.globalCompositeOperation = "lighter";
        for (let i = 0; i < 4; i++) {
          const k = (t * 0.6 + i * 0.25) % 1;
          c.globalAlpha = 0.6 * (1 - k);
          c.fillStyle = "rgb(190,230,150)";
          c.fillRect(((i * 37) % 13) - 6, -6 + k * 14, 1, 1);
        }
        c.restore();
      };
      if (v === "profil") {
        ailes(0.35 + 0.25 * (bat + 1));
        bf(c, F, "#4a4038", () => c.ellipse(0, -6.5, 2.2, 5, 0.3, 0, 7));
        bf(c, F, "#5a5046", () => c.ellipse(1.8, -11.2, 2, 1.8, 0, 0, 7), 0.9);
        bTrait(c, F("#8a7a64"), 0.6, () => {
          c.moveTo(2.6, -12.6);
          c.quadraticCurveTo(5, -16, 6.5, -15);
        });
        bYeux(c, [[3.2, -11.4]], "210,240,140", 0.55);
        spores();
        return;
      }
      ailes(0.7 + 0.3 * bat);
      bf(c, F, "#4a4038", () => c.ellipse(0, -6, 2, 5.2, 0, 0, 7));
      bTrait(c, F("#2a2420"), 0.6, () => {
        for (let y = -9; y < -2; y += 1.8) {
          c.moveTo(-1.6, y);
          c.lineTo(1.6, y);
        }
      });
      if (v === "face") {
        bf(c, F, "#5a5046", () => c.ellipse(0, -11.4, 2.2, 1.9, 0, 0, 7), 0.9);
        bTrait(c, F("#8a7a64"), 0.6, () => {
          for (const sg of [-1, 1]) {
            c.moveTo(sg * 0.8, -13);
            c.quadraticCurveTo(sg * 3, -17, sg * 5, -16);
          }
        });
        bYeux(
          c,
          [
            [-1, -11.6],
            [1, -11.6],
          ],
          "210,240,140",
          0.5,
        );
      }
      spores();
    }
    // --- Roi des spores (boss) : colosse fongique, chapeau-couronne à lamelles, bras de racines, spores qui flottent
    function bRoiSpores(c, v, t, F) {
      const souffle = Math.sin(t * 2) * 0.6,
        pied = bGrad(c, F, -18, 0, "#5a5048", "#2a2420"),
        chap = bGrad(c, F, -30, -16, "#8a5468", "#4a2a38");
      // racines-jambes
      for (const x of [-5, -1.5, 2, 5.5])
        bTrait(c, F("#3a302a"), 2, () => {
          c.moveTo(x * 0.6, -3);
          c.quadraticCurveTo(x, -1, x * 1.35, 0.5);
        });
      // tronc
      bf(
        c,
        F,
        pied,
        () => {
          c.moveTo(-6, -1);
          c.quadraticCurveTo(-8, -10, -5, -18);
          c.lineTo(5, -18);
          c.quadraticCurveTo(8, -10, 6, -1);
          c.closePath();
        },
        1.3,
      );
      bTrait(c, F("rgba(20,14,10,.5)"), 0.8, () => {
        c.moveTo(-3, -4);
        c.lineTo(-2.4, -15);
        c.moveTo(2.6, -3);
        c.lineTo(2, -14);
      });
      // bras de racines
      if (v !== "dos")
        for (const sg of v === "profil" ? [1] : [-1, 1])
          bTrait(c, F("#3e342c"), 1.8, () => {
            c.moveTo(sg * 5.5, -13);
            c.quadraticCurveTo(sg * 11, -10 + souffle, sg * 10, -4);
            c.moveTo(sg * 10, -4);
            c.lineTo(sg * 11.5, -2.5);
            c.moveTo(sg * 10, -4);
            c.lineTo(sg * 9, -2);
          });
      // chapeau-couronne
      bf(
        c,
        F,
        chap,
        () => {
          c.moveTo(-13, -17);
          c.quadraticCurveTo(-12, -29, 0, -30.5 + souffle * 0.4);
          c.quadraticCurveTo(12, -29, 13, -17);
          c.quadraticCurveTo(0, -19.5, -13, -17);
          c.closePath();
        },
        1.4,
      );
      // pointes de couronne
      bf(
        c,
        F,
        "#6a3a4c",
        () => {
          for (const x of [-7, -2.5, 2.5, 7]) {
            c.moveTo(x - 1.6, -27.6);
            c.lineTo(x, -32.5 - Math.abs(x) * -0.1);
            c.lineTo(x + 1.6, -27.6);
          }
        },
        0.8,
      );
      // taches pâles et lamelles
      c.fillStyle = F("rgba(225,205,200,.7)");
      for (const [x, y, r] of [
        [-7, -24, 1.4],
        [-1.5, -27, 1.1],
        [5.5, -24.5, 1.6],
        [9, -20.5, 0.9],
      ]) {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
      if (v !== "dos") {
        bTrait(c, F("#2e2026"), 0.6, () => {
          for (let x = -11; x <= 11; x += 1.6) {
            c.moveTo(x * 0.92, -17.4);
            c.lineTo(x * 0.6, -15.5);
          }
        });
        bYeux(
          c,
          v === "profil"
            ? [[4, -14.5]]
            : [
                [-2.2, -14.6],
                [2.2, -14.6],
              ],
          "190,255,120",
          0.8,
        );
      }
      // spores qui flottent
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 7; i++) {
        const k = (t * 0.35 + i / 7) % 1,
          x = Math.sin(i * 2.4 + t) * 12;
        c.globalAlpha = 0.55 * Math.sin(k * Math.PI);
        c.fillStyle = "rgb(200,240,150)";
        c.fillRect(x, -18 - k * 18, 1.2, 1.2);
      }
      c.restore();
    }
    // ===== 2.6.288 : bestiaire sombre de la Grotte de cristal =====
    // --- Éclat volant : fragment de cristal tranchant, animé d'une lueur froide ; il fond sur toi
    function bEclat(c, v, t, F) {
      const rot = Math.sin(t * 3) * 0.25,
        pul = 0.5 + 0.5 * Math.sin(t * 5);
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.35 + 0.25 * pul;
      c.drawImage(softDot("150,210,255"), -12, -20, 24, 24);
      c.restore();
      c.save();
      c.translate(0, -8);
      c.rotate(rot + (v === "profil" ? 0.5 : 0));
      const w = v === "profil" ? 2.6 : 4.2;
      bf(
        c,
        F,
        bGrad(c, F, -9, 7, "#b8dcf0", "#3a5a78"),
        () => {
          c.moveTo(0, -10);
          c.lineTo(w, -2);
          c.lineTo(w * 0.6, 6);
          c.lineTo(0, 9);
          c.lineTo(-w * 0.7, 5);
          c.lineTo(-w, -3);
          c.closePath();
        },
        1.1,
      );
      // facettes
      bTrait(c, F("rgba(235,250,255,.7)"), 0.6, () => {
        c.moveTo(0, -10);
        c.lineTo(-w * 0.2, 9);
        c.moveTo(w, -2);
        c.lineTo(-w * 0.2, 1);
      });
      // éclats satellites
      for (const [x, y, s] of [
        [-6, 2, 1],
        [6, -4, 0.8],
      ])
        bf(
          c,
          F,
          "#7aa8c8",
          () => {
            c.moveTo(x, y - 2.6 * s);
            c.lineTo(x + 1.2 * s, y);
            c.lineTo(x, y + 2.2 * s);
            c.lineTo(x - 1.2 * s, y);
            c.closePath();
          },
          0.7,
        );
      if (v !== "dos") bYeux(c, [[0, -2]], "170,230,255", 0.9);
      c.restore();
    }
    // --- Mante de quartz : insecte élancé aux pattes de cristal, qui avance par saccades
    function bMante(c, v, t, F) {
      const sac = Math.sin(t * 7) > 0.6 ? 1 : 0,
        corps = bGrad(c, F, -14, 0, "#4a5560", "#252c34");
      const patte = (x0, y0, x1, y1, x2, y2) =>
        bTrait(c, F("#8ab4cc"), 1, () => {
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
          c.lineTo(x2, y2);
        });
      if (v === "profil") {
        patte(-3, -6, -6, -9, -8, 0);
        patte(-1, -6, -2, -10, -3.5, 0);
        patte(1.5, -6, 3, -9, 3.5, 0);
        bf(c, F, corps, () => c.ellipse(-4, -6.5, 6, 2.6, 0.15, 0, 7));
        bf(c, F, corps, () => c.ellipse(2.5, -9.5, 1.8, 4, -0.4, 0, 7));
        // bras ravisseurs de quartz
        bf(
          c,
          F,
          "#a8d4ea",
          () => {
            c.moveTo(3.5, -11);
            c.lineTo(8.5 + sac * 1.5, -14);
            c.lineTo(9 + sac * 1.5, -9);
            c.lineTo(5, -10);
            c.closePath();
          },
          0.8,
        );
        bf(
          c,
          F,
          "#3a444e",
          () => {
            c.moveTo(3.5, -12.5);
            c.lineTo(7, -15);
            c.lineTo(6, -11.5);
            c.closePath();
          },
          0.8,
        );
        bYeux(c, [[6.2, -14]], "170,230,255", 0.55);
        // cristaux dorsaux
        bf(
          c,
          F,
          "#7aa8c8",
          () => {
            for (const x of [-7, -4.5, -2]) {
              c.moveTo(x - 1, -8.5);
              c.lineTo(x, -12.5);
              c.lineTo(x + 1, -8.5);
            }
          },
          0.6,
        );
        return;
      }
      for (const sg of [-1, 1]) {
        patte(sg * 1.5, -6, sg * 6, -9, sg * 7.5, 0);
        patte(sg * 1, -5, sg * 4, -8, sg * 4.5, 0);
      }
      bf(c, F, corps, () => c.ellipse(0, -6, 3, 5, 0, 0, 7));
      if (v === "dos") {
        bf(
          c,
          F,
          "#7aa8c8",
          () => {
            for (const y of [-9, -6, -3]) {
              c.moveTo(-1, y + 1);
              c.lineTo(0, y - 2.5);
              c.lineTo(1, y + 1);
            }
          },
          0.6,
        );
        return;
      }
      for (const sg of [-1, 1])
        bf(
          c,
          F,
          "#a8d4ea",
          () => {
            c.moveTo(sg * 1.5, -10);
            c.lineTo(sg * (5 + sac), -15);
            c.lineTo(sg * (3.5 + sac), -9.5);
            c.closePath();
          },
          0.8,
        );
      bf(
        c,
        F,
        "#3a444e",
        () => {
          c.moveTo(-3, -13);
          c.lineTo(0, -10);
          c.lineTo(3, -13);
          c.lineTo(0, -15);
          c.closePath();
        },
        0.8,
      );
      bYeux(
        c,
        [
          [-1.7, -13],
          [1.7, -13],
        ],
        "170,230,255",
        0.55,
      );
    }
    // --- Gardien géode : rocher sombre fendu, intérieur de géode qui luit ; il charge
    function bGeode(c, v, t, F, boss) {
      const ouv = 0.6 + 0.4 * Math.sin(t * 2.5),
        roc = bGrad(c, F, -16, 0, "#4a4a52", "#26262c");
      const cristaux = (x, y, s) => {
        for (const [dx, h, a] of [
          [-2, 5, -0.3],
          [0, 7, 0],
          [2.2, 5.5, 0.35],
        ])
          bf(
            c,
            F,
            bGrad(c, F, y - h * s, y, "#d8f0ff", "#5a8ab0"),
            () => {
              c.save();
              c.translate(x + dx * s, y);
              c.rotate(a);
              c.moveTo(-1.2 * s, 0);
              c.lineTo(0, -h * s);
              c.lineTo(1.2 * s, 0);
              c.closePath();
              c.restore();
            },
            0.6,
          );
      };
      // jambes trapues
      for (const x of v === "profil" ? [-4, 3.5] : [-5.5, 5.5])
        bf(c, F, "#2e2e34", () => c.roundRect(x - 2.2, -4.5, 4.4, 4.5, 1.2), 1);
      bf(
        c,
        F,
        roc,
        () => {
          c.moveTo(-9, -3);
          c.lineTo(-10, -11);
          c.lineTo(-5, -16.5);
          c.lineTo(4, -17);
          c.lineTo(9.5, -11);
          c.lineTo(9, -3);
          c.closePath();
        },
        1.3,
      );
      if (v !== "dos") {
        // fente de géode lumineuse
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.45 * ouv;
        c.drawImage(softDot("140,200,255"), -10, -20, 20, 20);
        c.restore();
        bf(
          c,
          F,
          "#1a2a3a",
          () => {
            c.moveTo(-5, -6);
            c.lineTo(-2, -13 * (0.8 + 0.2 * ouv));
            c.lineTo(3, -12.5 * (0.8 + 0.2 * ouv));
            c.lineTo(5, -6);
            c.quadraticCurveTo(0, -4, -5, -6);
          },
          0.9,
        );
        cristaux(0, -6.5, 0.8);
        bYeux(
          c,
          v === "profil"
            ? [[5, -13.5]]
            : [
                [-3.5, -13.5],
                [3.5, -13.5],
              ],
          "170,230,255",
          0.6,
        );
      } else cristaux(0, -16, boss ? 1.4 : 1);
      // bras
      if (v !== "dos")
        for (const sg of v === "profil" ? [1] : [-1, 1])
          bf(c, F, "#38383f", () => c.ellipse(sg * 10.5, -7, 2.6, 4.2, sg * 0.3, 0, 7), 1);
      if (boss) {
        // le Colosse porte une forêt de cristaux sur le dos
        cristaux(-5, -15.5, 1.1);
        cristaux(4, -16, 1.3);
      }
    }
    // ===== 2.6.289 : bestiaire sombre des Galeries de lave =====
    const braise = (c, x, y, r, t, ph = 0) => {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.45 + 0.3 * Math.sin(t * 4 + ph);
      c.drawImage(softDot("255,120,40"), x - r * 3, y - r * 3, r * 6, r * 6);
      c.restore();
    };
    // --- Loup d'obsidienne : grand loup voûté en verre volcanique noir, crinière de flammes, gueule incandescente ; il charge
    function bLoup(c, v, t, F) {
      const pas = Math.sin(t * 9),
        verre = bGrad(c, F, -16, 0, "#2c2a30", "#0e0c10");
      const criniere = (pts) => {
        for (const [x, y, a, i] of pts) {
          braise(c, x, y, 1.5, t, i);
          bf(
            c,
            F,
            i % 2 ? "#ff8a3a" : "#ffb04a",
            () => {
              c.save();
              c.translate(x, y);
              c.rotate(a + Math.sin(t * 10 + i) * 0.15);
              c.moveTo(-1.4, 0.8);
              c.lineTo(0, -4.4);
              c.lineTo(1.4, 0.8);
              c.restore();
            },
            0.5,
          );
        }
      };
      const reflet = (x0, y0, x1, y1) =>
        bTrait(c, F("rgba(170,180,210,.45)"), 0.6, () => {
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
        });
      if (v === "profil") {
        for (const [x, ph] of [
          [-7, 0],
          [-4.5, Math.PI],
          [4.5, Math.PI],
          [7.5, 0],
        ])
          bf(
            c,
            F,
            "#18161a",
            () => {
              c.moveTo(x - 1.2, -6);
              c.lineTo(x + 1.2, -6);
              c.lineTo(x + 0.8 + Math.sin(t * 9 + ph) * 1.8, 0);
              c.lineTo(x - 0.8 + Math.sin(t * 9 + ph) * 1.8, 0);
              c.closePath();
            },
            0.8,
          );
        // corps voûté anguleux
        bf(
          c,
          F,
          verre,
          () => {
            c.moveTo(-10, -6);
            c.lineTo(-8, -10.5);
            c.lineTo(-2, -12);
            c.lineTo(5, -14);
            c.lineTo(9, -11);
            c.lineTo(8.5, -6);
            c.lineTo(-1, -5);
            c.closePath();
          },
          1.2,
        );
        reflet(-6, -10, -1, -11.2);
        reflet(2, -12.6, 6, -12.4);
        // tête
        bf(
          c,
          F,
          "#1a181c",
          () => {
            c.moveTo(6.5, -13.5);
            c.lineTo(9.5, -17.5);
            c.lineTo(10.5, -14);
            c.lineTo(16, -11);
            c.lineTo(15, -8.5);
            c.lineTo(9, -8);
            c.closePath();
          },
          1,
        );
        // gueule incandescente
        braise(c, 14, -9, 1.6, t, 2);
        bf(
          c,
          F,
          "#ff6a1a",
          () => {
            c.moveTo(16, -10.6);
            c.lineTo(10.5, -9.4);
            c.lineTo(15, -7.8);
            c.closePath();
          },
          0.6,
        );
        bTrait(c, F("#f0e6d0"), 0.7, () => {
          for (const x of [14.8, 13.4, 12]) {
            c.moveTo(x, -10.4);
            c.lineTo(x - 0.3, -9.3);
          }
        });
        bYeux(c, [[11.8, -12.6]], "255,200,90", 0.85);
        bf(
          c,
          F,
          "#18161a",
          () => {
            c.moveTo(-9.5, -7);
            c.lineTo(-15, -9 + pas);
            c.lineTo(-10, -9.2);
            c.closePath();
          },
          0.8,
        );
        criniere([
          [-1, -12.4, -0.4, 0],
          [2, -13.6, -0.2, 1],
          [5, -14.6, 0, 2],
          [7.5, -15.2, 0.3, 3],
        ]);
        return;
      }
      for (const [x, ph] of [
        [-5, 0],
        [5, Math.PI],
        [-2.6, Math.PI],
        [2.6, 0],
      ])
        bf(c, F, "#18161a", () => c.roundRect(x - 1, -5.5, 2, 5.5 + Math.sin(t * 9 + ph) * 0.4, 0.6), 0.8);
      bf(
        c,
        F,
        verre,
        () => {
          c.moveTo(-6.5, -4);
          c.lineTo(-7, -11);
          c.lineTo(0, -14);
          c.lineTo(7, -11);
          c.lineTo(6.5, -4);
          c.closePath();
        },
        1.2,
      );
      reflet(-4.5, -10.5, -1.5, -12.6);
      if (v === "dos") {
        criniere([
          [-3, -12.5, -0.5, 0],
          [0, -14, 0, 1],
          [3, -12.5, 0.5, 2],
          [0, -10.5, 0, 3],
        ]);
        bf(
          c,
          F,
          "#18161a",
          () => {
            c.moveTo(-1, -4.5);
            c.lineTo(pas * 2, 2.5);
            c.lineTo(1, -4.5);
            c.closePath();
          },
          0.8,
        );
        return;
      }
      criniere([
        [-5, -12, -0.6, 0],
        [5, -12, 0.6, 1],
        [-2.5, -14, -0.3, 2],
        [2.5, -14, 0.3, 3],
      ]);
      bf(
        c,
        F,
        "#1a181c",
        () => {
          c.moveTo(-4, -12);
          c.lineTo(-5, -16.5);
          c.lineTo(-2, -13.5);
          c.lineTo(2, -13.5);
          c.lineTo(5, -16.5);
          c.lineTo(4, -12);
          c.lineTo(2.6, -6.5);
          c.lineTo(-2.6, -6.5);
          c.closePath();
        },
        1,
      );
      braise(c, 0, -7.5, 1.4, t, 1);
      bf(c, F, "#ff6a1a", () => c.ellipse(0, -7.6, 2, 1.2, 0, 0, 7), 0.5);
      bTrait(c, F("#f0e6d0"), 0.7, () => {
        for (const x of [-1.4, -0.45, 0.45, 1.4]) {
          c.moveTo(x, -8.8);
          c.lineTo(x, -7.8);
        }
      });
      bYeux(
        c,
        [
          [-1.8, -11],
          [1.8, -11],
        ],
        "255,200,90",
        0.8,
      );
    }
    // --- Golem de scories : silhouette lourde en blocs de lave refroidie, cœur rougeoyant dans la poitrine ; lent, cuirassé
    function bGolemScories(c, v, t, F, boss) {
      const pul = 0.5 + 0.5 * Math.sin(t * (boss ? 3 : 2.2)),
        pas = Math.sin(t * 3) * 0.7,
        bloc = (x, y, w, h, k) =>
          bf(
            c,
            F,
            bGrad(c, F, y - h, y, k ? "#3a3432" : "#332e2c", "#161312"),
            () => {
              c.moveTo(x - w, y);
              c.lineTo(x - w - 0.6, y - h * 0.6);
              c.lineTo(x - w * 0.5, y - h);
              c.lineTo(x + w * 0.6, y - h - 0.5);
              c.lineTo(x + w + 0.4, y - h * 0.4);
              c.lineTo(x + w, y);
              c.closePath();
            },
            1.1,
          );
      const veines = (pts) =>
        bTrait(c, F(`rgba(255,${110 + 70 * pul},40,.95)`), 0.7, () => {
          for (const [a, b, d, e] of pts) {
            c.moveTo(a, b);
            c.lineTo(d, e);
          }
        });
      const coeur = (x, y, r) => {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.45 + 0.4 * pul;
        c.drawImage(softDot("255,110,30"), x - r * 4, y - r * 4, r * 8, r * 8);
        c.restore();
        bf(c, F, "#1a0c08", () => c.ellipse(x, y, r * 1.5, r * 1.3, 0, 0, 7), 0.8);
        bf(
          c,
          F,
          `rgb(255,${120 + 80 * pul},50)`,
          () => c.ellipse(x, y, r * (0.8 + 0.2 * pul), r * 0.8, 0, 0, 7),
          0.4,
        );
      };
      // jambes
      bloc(-3.6, 0, 2.4, 6 + pas * 0.3, 0);
      bloc(3.6, 0, 2.4, 6 - pas * 0.3, 1);
      // torse
      bloc(0, -5.5, 7, 11, 1);
      veines([
        [-5, -8, -2, -11],
        [4, -7, 6, -12],
        [-1, -14, 2, -15.5],
      ]);
      if (v !== "dos") coeur(v === "profil" ? 2 : 0, -10.5, 1.8);
      // bras massifs
      const bras =
        v === "profil"
          ? [[5.5, 1]]
          : [
              [-8.5, 0],
              [8.5, 1],
            ];
      for (const [x, k] of bras) {
        bloc(x, -3 + (k ? pas : -pas), 2.4, 10, k);
        veines([[x - 1, -7, x + 0.6, -10]]);
      }
      // tête basse enfoncée dans les épaules
      bloc(v === "profil" ? 2.5 : 0, -15.5, 3.4, 4.2, 0);
      if (v !== "dos")
        bYeux(
          c,
          v === "profil"
            ? [[4.2, -18]]
            : [
                [-1.4, -18],
                [1.4, -18],
              ],
          "255,170,60",
          boss ? 1 : 0.75,
        );
      else veines([[-2, -17, 2, -18.5]]);
    }
    // --- Cœur du volcan (boss) : colosse de roche, poitrine ouverte sur un cœur de lave qui bat
    function bCoeurVolcan(c, v, t, F) {
      const bat = Math.max(0, Math.sin(t * 3.2)) ** 3;
      bGolemScories(c, v, t, F, true);
      if (v === "dos") return;
      // poitrine fendue, côtes de roche autour du cœur
      const x0 = v === "profil" ? 2 : 0;
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.4 + 0.5 * bat;
      c.drawImage(softDot("255,90,20"), x0 - 12, -22, 24, 24);
      c.restore();
      bf(
        c,
        F,
        `rgb(255,${100 + 110 * bat},40)`,
        () => c.ellipse(x0, -10.5, 2.6 + bat * 0.8, 2.4 + bat * 0.6, 0, 0, 7),
        0.6,
      );
      bTrait(c, F("#1a1412"), 1.2, () => {
        for (const sg of [-1, 1])
          for (const y of [-13.5, -10.5, -7.5]) {
            c.moveTo(x0 + sg * 1.6, y);
            c.quadraticCurveTo(x0 + sg * 4.6, y - 0.6, x0 + sg * 5.2, y + 1.4);
          }
      });
      // coulées sur les épaules
      bTrait(c, F("rgba(255,140,50,.9)"), 0.9, () => {
        c.moveTo(x0 - 6, -15);
        c.lineTo(x0 - 7, -11);
        c.moveTo(x0 + 6, -15);
        c.lineTo(x0 + 6.5, -12);
      });
    }
    // --- Feu follet de cendre : petite flamme sombre à visage, traînée d'étincelles ; il fond sur toi
    function bFollet(c, v, t, F) {
      const fl = Math.sin(t * 12) * 0.8;
      braise(c, 0, -8, 2.4, t);
      // traînée d'étincelles
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5; i++) {
        const k = (t * 1.4 + i * 0.2) % 1;
        c.globalAlpha = 0.8 * (1 - k);
        c.fillStyle = "rgb(255,170,80)";
        c.fillRect(Math.sin(i * 3 + t * 3) * 3, -2 + k * 8, 1, 1);
      }
      c.restore();
      bf(
        c,
        F,
        bGrad(c, F, -18, 0, "#3a1e18", "#120a08"),
        () => {
          // flamme déchiquetée (2.6.289 : plus inquiétant)
          c.moveTo(0, -18 - fl);
          c.lineTo(1.6, -13.5);
          c.lineTo(3.8 + fl, -15.5);
          c.lineTo(3.6, -11);
          c.lineTo(6, -9 - fl * 0.5);
          c.quadraticCurveTo(6, -2, 0, -1);
          c.quadraticCurveTo(-6, -2, -6, -9 + fl * 0.5);
          c.lineTo(-3.6, -11);
          c.lineTo(-4.2 - fl, -15);
          c.lineTo(-1.6, -13.5);
          c.closePath();
        },
        1.1,
      );
      // cœur rougeoyant
      bf(
        c,
        F,
        "#ff7a2a",
        () => {
          c.moveTo(0, -11 - fl * 0.5);
          c.quadraticCurveTo(2.5, -7.5, 2.2, -4.5);
          c.quadraticCurveTo(0, -3, -2.2, -4.5);
          c.quadraticCurveTo(-2.5, -7.5, 0, -11 - fl * 0.5);
        },
        0.5,
      );
      if (v === "dos") return;
      // orbites creuses qui brûlent, bouche béante (2.6.289 : plus inquiétant)
      const yeux =
        v === "profil"
          ? [[2.6, -8.2]]
          : [
              [-1.9, -8.2],
              [1.9, -8.2],
            ];
      c.fillStyle = F("#0e0604");
      for (const [x, y] of yeux) {
        c.beginPath();
        c.moveTo(x - 1.4, y - 0.6);
        c.lineTo(x + 1.4, y - 1.2);
        c.lineTo(x + 0.8, y + 1.2);
        c.lineTo(x - 1, y + 1);
        c.closePath();
        c.fill();
      }
      bYeux(c, yeux, "255,230,150", 0.55);
      c.fillStyle = F("#0e0604");
      c.beginPath();
      const bx = v === "profil" ? 2.2 : 0;
      c.moveTo(bx - 2, -5.4);
      c.lineTo(bx + 2, -5.4);
      c.lineTo(bx + 1, -2.6 - Math.abs(fl));
      c.lineTo(bx - 1, -2.6 - Math.abs(fl));
      c.closePath();
      c.fill();
    }
    // ===== 2.6.290 : bestiaire sombre des Ruines englouties =====
    // --- Prêtre englouti : robe déchirée alourdie d'eau, visage voilé, lanterne verdâtre ; il traverse les murs
    function bPretre(c, v, t, F) {
      const fl = Math.sin(t * 2.5),
        robe = bGrad(c, F, -20, 0, "rgba(70,86,84,.92)", "rgba(30,40,42,.35)");
      c.save();
      c.globalAlpha = 0.9;
      // robe qui s'effiloche vers le bas
      bf(
        c,
        F,
        robe,
        () => {
          c.moveTo(-4, -17);
          c.quadraticCurveTo(-7, -9, -7.5 + fl * 0.6, -1);
          for (let i = 0; i < 5; i++) c.lineTo(-6 + i * 3 + fl * 0.5, i % 2 ? 0.5 : -2.4);
          c.quadraticCurveTo(7, -9, 4, -17);
          c.closePath();
        },
        1,
      );
      bTrait(c, F("rgba(20,28,28,.6)"), 0.7, () => {
        c.moveTo(-2, -14);
        c.lineTo(-3, -2);
        c.moveTo(2, -14);
        c.lineTo(2.6, -3);
      });
      // algues accrochées
      bTrait(c, F("#3e6a4a"), 0.8, () => {
        c.moveTo(-5.5, -8);
        c.quadraticCurveTo(-6.5, -5, -5, -2 + fl);
        c.moveTo(4.5, -11);
        c.quadraticCurveTo(6, -8, 5, -5 - fl);
      });
      // capuche et voile
      bf(
        c,
        F,
        "#33403f",
        () => {
          c.moveTo(-4.6, -16);
          c.quadraticCurveTo(-5, -23, 0, -23.5);
          c.quadraticCurveTo(5, -23, 4.6, -16);
          c.quadraticCurveTo(0, -14.5, -4.6, -16);
        },
        1,
      );
      if (v !== "dos") {
        bf(c, F, "#0c1212", () => c.ellipse(v === "profil" ? 1.6 : 0, -18.5, 2.8, 3.2, 0, 0, 7), 0.6);
        bYeux(
          c,
          v === "profil"
            ? [[2.6, -19]]
            : [
                [-1.1, -19],
                [1.1, -19],
              ],
          "150,255,200",
          0.5,
        );
        // lanterne verdâtre au bout d'une chaîne
        const lx = v === "profil" ? 6.5 : -6.5,
          ly = -8 + fl * 0.8;
        bTrait(c, F("#5a5a50"), 0.5, () => {
          c.moveTo(lx * 0.6, -12);
          c.lineTo(lx, ly - 2.5);
        });
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.6;
        c.drawImage(softDot("120,255,180"), lx - 7, ly - 7, 14, 14);
        c.restore();
        bf(c, F, "#7affc0", () => c.roundRect(lx - 1.3, ly - 2, 2.6, 3.4, 0.6), 0.7);
      }
      c.restore();
    }
    // --- Chien de mer noyé : chien squelettique couvert d'algues et de coquillages, mâchoire pendante ; il bondit
    function bChienMer(c, v, t, F) {
      const pas = Math.sin(t * 9),
        os = "#c8c2ae",
        algue = "#3e6a4a";
      const cotes = (x0, n, y0) =>
        bTrait(c, F(os), 0.8, () => {
          for (let i = 0; i < n; i++) {
            c.moveTo(x0 + i * 1.8, y0);
            c.quadraticCurveTo(x0 + i * 1.8 + 0.8, y0 + 2.4, x0 + i * 1.8, y0 + 4);
          }
        });
      if (v === "profil") {
        for (const [x, ph] of [
          [-6.5, 0],
          [-4, Math.PI],
          [4, Math.PI],
          [6.5, 0],
        ])
          bTrait(c, F(os), 1.1, () => {
            c.moveTo(x, -6);
            c.lineTo(x + Math.sin(t * 9 + ph) * 1.6, -2.6);
            c.lineTo(x + 0.8 + Math.sin(t * 9 + ph) * 1.6, 0);
          });
        // échine et cage thoracique
        bTrait(c, F(os), 1.2, () => {
          c.moveTo(-9, -8);
          c.quadraticCurveTo(-1, -11.5, 6, -9.5);
        });
        cotes(-4, 5, -10);
        bf(c, F, "#2e3a34", () => c.ellipse(-6.5, -7.5, 3, 2.4, 0, 0, 7), 0.8);
        // crâne
        bf(
          c,
          F,
          os,
          () => {
            c.moveTo(5, -11.5);
            c.quadraticCurveTo(10, -13.5, 13.5, -9.5);
            c.lineTo(12.5, -8);
            c.lineTo(6, -8);
            c.closePath();
          },
          1,
        );
        // mâchoire pendante
        bf(
          c,
          F,
          os,
          () => {
            c.moveTo(6.5, -7.6);
            c.lineTo(12, -6.4 + Math.abs(pas) * 0.6);
            c.lineTo(11, -5.2 + Math.abs(pas) * 0.6);
            c.lineTo(6.5, -6.4);
            c.closePath();
          },
          0.8,
        );
        bTrait(c, F("#efe8d4"), 0.6, () => {
          for (const x of [12, 10.6, 9.2]) {
            c.moveTo(x, -8.2);
            c.lineTo(x - 0.3, -7.2);
          }
        });
        bf(c, F, "#0c1210", () => c.ellipse(9, -10.6, 1.3, 1, 0, 0, 7), 0.5);
        bYeux(c, [[9, -10.6]], "150,255,180", 0.6);
        // algues et coquillages
        bTrait(c, F(algue), 1, () => {
          c.moveTo(-6, -10);
          c.quadraticCurveTo(-7, -6, -5.5, -3 + pas * 0.6);
          c.moveTo(1, -10.8);
          c.quadraticCurveTo(0.5, -7, 1.6, -4.5 - pas * 0.6);
          c.moveTo(7, -12);
          c.quadraticCurveTo(5, -9.5, 5.6, -7);
        });
        bf(c, F, "#d8cfc0", () => c.ellipse(-2, -10.4, 1.3, 0.9, 0.3, 0, 7), 0.5);
        bTrait(c, F(os), 0.9, () => {
          c.moveTo(-9, -8);
          c.quadraticCurveTo(-13, -9 + pas, -15, -6);
        });
        return;
      }
      for (const [x, ph] of [
        [-4.5, 0],
        [4.5, Math.PI],
        [-2.4, Math.PI],
        [2.4, 0],
      ])
        bTrait(c, F(os), 1.1, () => {
          c.moveTo(x, -5);
          c.lineTo(x * 1.1, -0.4 + Math.sin(t * 9 + ph) * 0.6);
        });
      bf(c, F, "#2e3a34", () => c.ellipse(0, -7.5, 5, 4.4, 0, 0, 7), 0.8);
      bTrait(c, F(os), 0.8, () => {
        for (const y of [-10, -8, -6]) {
          c.moveTo(-4.4, y);
          c.quadraticCurveTo(0, y - 1.2, 4.4, y);
        }
      });
      bTrait(c, F(algue), 1, () => {
        c.moveTo(-4, -10);
        c.quadraticCurveTo(-5.5, -6, -4, -2.5 + pas * 0.5);
        c.moveTo(3.5, -10.5);
        c.quadraticCurveTo(5, -7, 3.6, -3.5 - pas * 0.5);
      });
      if (v === "dos") return;
      bf(
        c,
        F,
        os,
        () => {
          c.moveTo(-3.4, -12.5);
          c.lineTo(3.4, -12.5);
          c.lineTo(2.4, -6.8);
          c.lineTo(-2.4, -6.8);
          c.closePath();
        },
        1,
      );
      bf(c, F, os, () => c.roundRect(-2, -6.6, 4, 2.4 + Math.abs(pas) * 0.5, 0.6), 0.7);
      for (const sg of [-1, 1]) {
        bf(c, F, "#0c1210", () => c.ellipse(sg * 1.4, -10.4, 1.1, 1, 0, 0, 7), 0.5);
      }
      bYeux(
        c,
        [
          [-1.4, -10.4],
          [1.4, -10.4],
        ],
        "150,255,180",
        0.55,
      );
    }
    // --- Soldat corallien : ancien soldat envahi de corail, armure soudée au corps ; cuirassé, il se cache dans les rochers
    function bSoldatCorail(c, v, t, F) {
      const pas = Math.sin(t * 5) * 0.8,
        armure = bGrad(c, F, -20, -4, "#5a6260", "#2e3432");
      const corail = (x, y, s, col) =>
        bTrait(c, F(col), 1.1 * s, () => {
          c.moveTo(x, y);
          c.lineTo(x, y - 3 * s);
          c.moveTo(x, y - 1.6 * s);
          c.lineTo(x - 1.4 * s, y - 3.4 * s);
          c.moveTo(x, y - 2.2 * s);
          c.lineTo(x + 1.5 * s, y - 3.8 * s);
        });
      for (const x of [-2.4, 2.4])
        bf(c, F, "#3a403e", () => c.roundRect(x - 1.5, -6 + (x > 0 ? pas : -pas), 3, 6, 0.8), 0.9);
      bf(
        c,
        F,
        armure,
        () => {
          c.moveTo(-5, -5.5);
          c.lineTo(-5.6, -15);
          c.lineTo(5.6, -15);
          c.lineTo(5, -5.5);
          c.closePath();
        },
        1.2,
      );
      bTrait(c, F("#1e2422"), 0.6, () => {
        c.moveTo(-4.6, -11);
        c.lineTo(4.6, -11);
        c.moveTo(0, -15);
        c.lineTo(0, -6);
      });
      // bras : épée rouillée
      if (v !== "dos") {
        const sx = v === "profil" ? 5 : 6.5;
        bf(c, F, "#3a403e", () => c.ellipse(sx, -10, 1.8, 3.4, 0.2, 0, 7), 0.9);
        bTrait(c, F("#8a5a3a"), 1.4, () => {
          c.moveTo(sx + 0.5, -7);
          c.lineTo(sx + 2 + pas, -18);
        });
      }
      // casque à visière
      bf(
        c,
        F,
        "#4a5250",
        () => {
          c.moveTo(-3.6, -15);
          c.quadraticCurveTo(-4, -21, 0, -21.5);
          c.quadraticCurveTo(4, -21, 3.6, -15);
          c.closePath();
        },
        1.1,
      );
      if (v !== "dos") {
        bf(
          c,
          F,
          "#0c100f",
          () => c.roundRect(v === "profil" ? 0.4 : -2.4, -19, v === "profil" ? 3 : 4.8, 1.4, 0.4),
          0.5,
        );
        bYeux(
          c,
          v === "profil"
            ? [[2.2, -18.3]]
            : [
                [-1.2, -18.3],
                [1.2, -18.3],
              ],
          "255,140,120",
          0.5,
        );
      }
      // corail qui l'envahit
      corail(-4.5, -14.5, 1, "#c85a5a");
      corail(3.5, -20.5, 0.9, "#e08a6a");
      corail(-3, -20.6, 0.7, "#c85a5a");
      corail(4.5, -7, 0.8, "#d8a070");
      bf(c, F, "#d8cfc0", () => c.ellipse(-2.5, -8, 1.2, 0.9, 0.3, 0, 7), 0.5);
    }
    // --- Gardien de pierre (boss) : guerrier de pierre antique, fissuré, couvert d'algues ; yeux qui luisent sous le casque
    function bStatue(c, v, t, F, brise) {
      const pas = Math.sin(t * 2.4) * 0.6,
        pierre = bGrad(c, F, -24, 0, "#8a8676", "#4a473e");
      const algues = (x, y, h) =>
        bTrait(c, F("#3e6a4a"), 0.9, () => {
          c.moveTo(x, y);
          c.quadraticCurveTo(x - 1.5, y + h * 0.5, x + Math.sin(t * 2 + x) * 0.8, y + h);
        });
      // jambes et socle
      for (const x of [-3.5, 3.5])
        bf(c, F, "#5a564c", () => c.roundRect(x - 2.2, -8 + (x > 0 ? pas : -pas), 4.4, 8, 1), 1);
      // torse cuirassé
      bf(
        c,
        F,
        pierre,
        () => {
          c.moveTo(-7.5, -8);
          c.lineTo(-8.5, -19);
          c.lineTo(8.5, -19);
          c.lineTo(7.5, -8);
          c.closePath();
        },
        1.3,
      );
      bTrait(c, F("#3a382f"), 0.7, () => {
        c.moveTo(-6, -15);
        c.lineTo(6, -15);
        c.moveTo(-5.5, -11.5);
        c.lineTo(5.5, -11.5);
        // fissures (plus profondes une fois la cuirasse brisée)
        c.moveTo(-3, -19);
        c.lineTo(-1.5, -15.5);
        c.lineTo(-2.5, -12);
        if (brise) {
          c.moveTo(3, -18.5);
          c.lineTo(1.5, -13);
          c.lineTo(3.5, -9);
        }
      });
      // bras, bouclier rond et lance
      if (v !== "dos") {
        bf(c, F, "#6a665a", () => c.ellipse(v === "profil" ? 7 : -9.5, -13, 3.6, 4.4, 0, 0, 7), 1.1);
        bTrait(c, F("#3a382f"), 0.6, () => c.ellipse(v === "profil" ? 7 : -9.5, -13, 2, 2.6, 0, 0, 7));
        bTrait(c, F("#5a564c"), 1.6, () => {
          c.moveTo(v === "profil" ? -6 : 9.5, -2);
          c.lineTo(v === "profil" ? -6 : 9.5, -30);
        });
        bf(
          c,
          F,
          "#7a766a",
          () => {
            const x = v === "profil" ? -6 : 9.5;
            c.moveTo(x - 1.6, -30);
            c.lineTo(x, -34);
            c.lineTo(x + 1.6, -30);
            c.closePath();
          },
          0.8,
        );
      }
      // casque à crête
      bf(
        c,
        F,
        "#7a766a",
        () => {
          c.moveTo(-4.5, -19);
          c.quadraticCurveTo(-5, -27, 0, -27.5);
          c.quadraticCurveTo(5, -27, 4.5, -19);
          c.closePath();
        },
        1.2,
      );
      bf(
        c,
        F,
        "#5a564c",
        () => {
          c.moveTo(-1, -27);
          c.quadraticCurveTo(0, -31, 4, -30.5);
          c.lineTo(1, -27);
          c.closePath();
        },
        0.8,
      );
      if (v !== "dos") {
        bf(
          c,
          F,
          "#1a1814",
          () => {
            c.moveTo(-3, -24);
            c.lineTo(3, -24);
            c.lineTo(1, -20.5);
            c.lineTo(-1, -20.5);
            c.closePath();
          },
          0.6,
