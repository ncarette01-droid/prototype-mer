

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ======== Éléments de décor des îles ========
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  const CD_G = 1000,
    CD_MAX = 2500;
  let CD_GRID = null,
    CD_N = -1;
    // Les mêmes tracés vectoriels servent aux îles mises en cache et aux cristaux des mines.
    const decorPaths = new Map();
    function paintDecor(c, description, color, edge, width = 1) {
      let path = decorPaths.get(description);
      if (!path) {
        path = new Path2D(description);
        decorPaths.set(description, path);
      }
      c.fillStyle = color;
      c.fill(path);
      if (edge) {
        c.strokeStyle = edge;
        c.lineWidth = width;
        c.stroke(path);
      }
    }
  function cdBuild() {
    CD_GRID = new Map();
    CD_N = islands.length;
    for (const is of islands) {
      const R = (is.r || 0) * 1.4 + CD_MAX;
      for (let gx = Math.floor((is.x - R) / CD_G); gx <= Math.floor((is.x + R) / CD_G); gx++)
        for (let gy = Math.floor((is.y - R) / CD_G); gy <= Math.floor((is.y + R) / CD_G); gy++) {
          const k = gx * 4096 + gy;
          let L = CD_GRID.get(k);
          if (!L) CD_GRID.set(k, (L = []));
          L.push(is);
        }
    }
  }
  function coastDist(x, y) {
    if (CD_N !== islands.length) cdBuild();
    const L = CD_GRID.get(Math.floor(x / CD_G) * 4096 + Math.floor(y / CD_G));
    if (!L) return CD_MAX;
    let m = CD_MAX;
    for (const is of L) {
      const dx = x - is.x,
        dy = y - is.y;
      m = Math.min(m, Math.hypot(dx, dy) - radiusAt(is, Math.atan2(dy, dx)));
    }
    return m;
  }
  let mistBellAt = -Infinity;
  const MOORING_X = DOCK.x + 74;
  const boat = { x: MOORING_X, y: DOCK.y, a: 0, vx: 0, vy: 0, turn: 0 };
  let touch = null;
  let zoneHintClock = 0,
    shoreHint = null;
  let cam = { x: boat.x, y: boat.y },
    last = performance.now(),
    gameTime = 0;
  let wakeT = 0,
    curBiome = -1,
    biomeBannerT = 0;
  let weatherShelter = 1;
  const {
    wreck,
    sideMangrove,
    sideIce,
    sideColumn,
    sideArch,
    sideVent,
    stiltHut,
    lighthouse,
    buildIsland,
    manageIslands,
    coastDistExact,
    isDeep,
    DEPTH_CELL_SIZE,
    deepMask,
    ROCKS,
    KRAKEN,
    FLOES,
    VENTS,
    placeIn,
    coastalSite,
    pickCoastalSite,
    reefCove,
    mangrovePass,
    mistWreck,
    barqueCost,
    tideRising,
    nearBiomeSite,
    restoreBiomeVoyages,
    BOAT_PHYSICS,
    HULL_HANDLING,
    tune,
    help,
    updateZoneHint,
    heldKeys,
    wake,
    step,
    hash,
    drawHazards,
    drawGrade,
    drawSeaDecor,
    drawSeaFauna,
    drawFog,
    lowCv,
    lowCtx,
    BLOB_L,
    BLOB_D,
    VIG,
  } = (() => {
    const randomIslandPoint = (is, cx, cy, r2, kMin, kMax) => {
      const a = r2() * Math.PI * 2,
        d = radiusAt(is, a) * (kMin + r2() * (kMax - kMin));
      return [cx + Math.cos(a) * d, cy + Math.sin(a) * d, a];
    };
    let BUILD_IS = null;
    // Couronne de palmes pré-dessinée une fois, tournée en direct pour l'effet du vent
    const mkCrown = (colA, colB, colO) => {
      const c0 = document.createElement("canvas");
      c0.width = c0.height = 128;
      const c = c0.getContext("2d");
      c.translate(64, 64);
      c.scale(2, 2);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + (i % 2) * 0.2,
          L = 20 + (i % 3) * 3;
        c.save();
        c.rotate(a);
        const g = c.createLinearGradient(0, 0, L, 0);
        g.addColorStop(0, colA);
        g.addColorStop(1, colB);
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(L * 0.5, -7, L, -1.5);
        c.quadraticCurveTo(L * 0.5, 3, 0, 0);
        c.strokeStyle = colO;
        c.lineWidth = 0.9;
        c.lineJoin = "round";
        c.stroke();
        c.fill();
        c.strokeStyle = "rgba(20,60,20,.55)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(L * 0.5, -2.5, L, -1.5);
        c.stroke();
        c.restore();
      }
      c.fillStyle = "#6b4a22";
      [
        [2, 1],
        [-2, 2],
        [0, -2.4],
      ].forEach(([dx, dy]) => {
        c.beginPath();
        c.arc(dx, dy, 2.4, 0, 7);
        c.fill();
      });
      c.fillStyle = "rgba(255,255,255,.25)";
      c.beginPath();
      c.arc(-0.6, -3, 1, 0, 7);
      c.fill();
      return c0;
    };
    const CROWN = mkCrown("#174a22", "#3b8f3a", "rgba(16,56,24,.55)"),
      CROWN_HOME = mkCrown("#164822", "#3a8c3a", "rgba(12,46,22,.75)"),
      CROWN_JUNGLE = mkCrown("#0d3519", "#2a7434", "rgba(6,30,14,.85)"); // Palmes vert profond sur l'île principale
    function coco(c, x, y, s, rot, lean) {
      // cocotier penché : tronc courbe, palmes nervurées, noix de coco
      const tx = x + Math.cos(lean) * 14 * s,
        ty = y + Math.sin(lean) * 14 * s;
      // Le pied reste sur le terrain ; le tronc et la cime sont dessinés avec les autres éléments en relief.
      if (BUILD_IS) {
        BUILD_IS.crowns.push([tx, ty, s, rot, Math.random() * 7, x, y, lean]);
        return;
      }
      c.fillStyle = "rgba(0,40,20,.22)";
      c.beginPath();
      c.ellipse(tx + 8 * s, ty + 9 * s, 20 * s, 15 * s, 0, 0, 7);
      c.fill();
      c.strokeStyle = "#7a5530";
      c.lineWidth = 4.2 * s;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        (x + tx) / 2 + Math.sin(lean) * 4 * s,
        (y + ty) / 2 - Math.cos(lean) * 4 * s,
        tx,
        ty,
      );
      c.stroke();
      c.save();
      c.translate(tx, ty);
      c.rotate(rot);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + (i % 2) * 0.2,
          L = (20 + (i % 3) * 3) * s;
        c.save();
        c.rotate(a);
        const g = c.createLinearGradient(0, 0, L, 0);
        g.addColorStop(0, "#2a6e30");
        g.addColorStop(1, "#6cc052");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(L * 0.5, -7 * s, L, -1.5 * s);
        c.quadraticCurveTo(L * 0.5, 3 * s, 0, 0);
        c.fill();
        c.strokeStyle = "rgba(20,60,20,.55)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(L * 0.5, -2.5 * s, L, -1.5 * s);
        c.stroke();
        c.restore();
      }
      c.fillStyle = "#6b4a22";
      [
        [2, 1],
        [-2, 2],
        [0, -2.4],
      ].forEach(([dx, dy]) => {
        c.beginPath();
        c.arc(dx * s, dy * s, 2.4 * s, 0, 7);
        c.fill();
      });
      c.fillStyle = "rgba(255,255,255,.25)";
      c.beginPath();
      c.arc(-0.6 * s, -3 * s, 1 * s, 0, 7);
      c.fill();
      c.restore();
    }
    function flowerBush(c, x, y, s, r2) {
      bush(c, x, y, s);
      const cols = ["#ff7aa8", "#ffd84a", "#ffffff", "#ff9a3c"];
      for (let i = 0; i < 5; i++) {
        c.fillStyle = cols[(r2() * 4) | 0];
        c.beginPath();
        c.arc(x + (r2() - 0.5) * 16 * s, y + (r2() - 0.5) * 12 * s, 1.6 * s, 0, 7);
        c.fill();
      }
    }
    // Flore de l'île principale. Tirage séparé (mRng) : la place des palmiers ne bouge pas.
    function grassClump(c,x,y,s){if(merHomeFloraEnabled())return merHomeGrass(c,x,y,s);c.save();c.translate(x,y);c.scale(s*.62,s*.62);iconOval(c,0,1,9,2,'rgba(44,48,34,.15)');for(let i=0;i<9;i++){const a=(i-4)*2.5,H=7+5*Math.abs(Math.sin(x*.31+y*.17+i*2.1));const grad=c.createLinearGradient(0,0,a,-H);grad.addColorStop(0,'#426c35');grad.addColorStop(1,i%3===0?'#b4c66a':'#79a64e');c.fillStyle=grad;c.beginPath();c.moveTo((i-4)*.7-1,0);c.quadraticCurveTo(a*.3,-H*.7,a,-H);c.quadraticCurveTo(a*.55,-H*.35,(i-4)*.7+1,0);c.fill();}c.restore();}
    function fern(c,x,y,s,R){if(merHomeFloraEnabled())return merHomeFern(c,x,y,s);c.save();c.translate(x,y);c.scale(s,s);for(let j=0;j<7;j++){c.save();c.rotate((j-3)*.38);const H=12+4*Math.sin(x+y+j*2);for(let k=1;k<7;k++){const u=k/7,w=5*Math.sin(Math.PI*u);c.fillStyle=k%2?"#64974e":"#85ae5d";for(const side of [-1,1]){c.beginPath();c.moveTo(0,-H*u);c.quadraticCurveTo(side*w,-H*u-3,side*w*1.3,-H*u-5);c.quadraticCurveTo(side*w*.3,-H*u-3,0,-H*u-1);c.fill();}}c.strokeStyle="#507e40";c.lineWidth=.65;c.beginPath();c.moveTo(0,0);c.lineTo(0,-H);c.stroke();c.restore();}c.restore();}
    // Interior-only leaf volume. Same contour and same random sequence as the native bush.
    function merHomeBushVolume(c,amount){
      c.save();try{
        c.clip(new Path2D("M-15.1 -.5 Q-18.7 -8 -12.4 -12.7 Q-13.2 -18.1 -6.8 -20.1 Q-1 -24.4 4 -19 Q10.6 -21.7 12.3 -15.6 Q19.3 -10.6 15.1 -3 Q9.2 1.1 2 1.1Z"));
        c.globalAlpha*=amount;
        const light=c.createLinearGradient(-7,-22,7,3);light.addColorStop(0,"rgba(202,223,142,.44)");light.addColorStop(.42,"rgba(125,170,93,.13)");light.addColorStop(1,"rgba(31,67,43,.42)");
        c.fillStyle=light;c.fillRect(-21,-28,43,32);
        for(let i=0;i<15;i++){
          const x=-12+(i%5)*6+(Math.sin(i*2.7)*1.1),y=-16+Math.floor(i/5)*6+Math.cos(i*1.9)*1.7;
          c.save();c.translate(x,y);c.rotate((i%3-1)*.52);
          const leaf=c.createLinearGradient(-2,-3,2,2);leaf.addColorStop(0,"rgba(175,203,123,.72)");leaf.addColorStop(.5,"rgba(101,151,79,.45)");leaf.addColorStop(1,"rgba(37,84,48,.48)");
          c.beginPath();c.moveTo(-2,1);c.quadraticCurveTo(-3,-3,3,-4);c.quadraticCurveTo(4,0,-2,1);c.closePath();c.fillStyle=leaf;c.fill();
          c.strokeStyle="rgba(219,232,158,.38)";c.lineWidth=.35;c.beginPath();c.moveTo(-1.5,.5);c.quadraticCurveTo(0,-1,2.4,-3.1);c.stroke();c.restore();
        }
      }finally{c.restore();}
    }
    function roundBush(c, x, y, s, R, previewFinish=0) {
      if (BUILD_IS?.home) BUILD_IS.props.push([x, y, 13 * s]);
      c.save();
      c.translate(x, y + 5 * s);
      c.scale(s * .85, s * .85);
      c.lineJoin = "round";
      iconOval(c,0,2,17,3.8,'rgba(44,48,34,.20)');paintDecor(c,'M-16 0 Q-20 -8 -13 -13 Q-14 -19 -7 -21 Q-1 -26 4 -20 Q11 -23 13 -16 Q21 -11 16 -3 Q10 2 2 2Z','#577a44','#3d5737',1.15);paintDecor(c,'M-14 -10 Q-15 -16 -9 -16 Q-6 -23 0 -20 Q3 -19 4 -15 Q-1 -16 -4 -11 Q-9 -13 -14 -10Z','#789459');paintDecor(c,'M-10 -5 Q-3 -4 2 -9 Q6 -8 9 -13 Q15 -13 16 -16 Q19 -5 12 -3 Q4 3 -10 0Z','#45683d')
      if(merHomeFloraEnabled())merHomeBushHighlights(c);
      const finish=merConceptCore.bounded(previewFinish||BUILD_IS?.previewHomeArt,0,1,0);if(finish)merHomeBushVolume(c,finish);
      if (R() < 0.5) {
        const col = ["#ff6fa0", "#ffd84a", "#ffffff"][(R() * 3) | 0];
        for (let i = 0; i < 4; i++) {
          c.fillStyle = col;
          c.beginPath();
          c.arc((R() - 0.5) * 19, -9 + (R() - 0.5) * 12, 1.5, 0, 7);
          c.fill();
        }
      }
      c.restore();
    }
    function flower5(c, x, y, r, col) {
      for (let k = 0; k < 5; k++) {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x + Math.cos(k * 1.2566) * r * 1.25, y + Math.sin(k * 1.2566) * r * 1.25, r, 0, 7);
        c.fill();
      }
      c.fillStyle = "#e4a63e";
      c.beginPath();
      c.arc(x, y, r * 0.72, 0, 7);
      c.fill();
    }
    function flowerPatch(c, x, y, R) {
      const col = ["#eba7b8", "#eed19a", "#f2eedd", "#b8d4e2", "#e7a0c4"][(R() * 5) | 0];
      for (let i = 0; i < 3 + ((R() * 3) | 0); i++) {
        const fx = x + (R() - 0.5) * 14,
          fy = y + (R() - 0.5) * 9;
        c.strokeStyle = "#499345";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(fx, fy + 3.4);
        c.lineTo(fx, fy);
        c.stroke();
        c.fillStyle = col;
        for (let k = 0; k < 5; k++) {
          c.beginPath();
          c.arc(fx + Math.cos(k * 1.2566) * 1.5, fy + Math.sin(k * 1.2566) * 1.5, 1.15, 0, 7);
          c.fill();
        }
        c.fillStyle = "#e3a247";
        c.beginPath();
        c.arc(fx, fy, 0.85, 0, 7);
        c.fill();
      }
    }
    function pebbles(c, x, y, s, R) {
      for (let i = 0; i < 2 + ((R() * 2) | 0); i++) {
        const px = x + (i ? (R() - 0.5) * 15 * s : 0),
          py = y + (i ? (R() - 0.5) * 9 * s : 0),
          r = (i ? 2.2 + R() * 1.6 : 4.4 + R() * 1.6) * s,
          ro = R() * 3;
        c.fillStyle = "rgba(0,30,10,.2)";
        c.beginPath();
        c.ellipse(px + 1.2, py + 1.8, r * 1.15, r * 0.8, ro, 0, 7);
        c.fill();
        c.fillStyle = "#8f979b";
        c.strokeStyle = "rgba(60,66,72,.8)";
        c.lineWidth = 0.9;
        c.beginPath();
        c.ellipse(px, py, r * 1.15, r * 0.82, ro, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = "#c1c8ca";
        c.beginPath();
        c.ellipse(px - r * 0.25, py - r * 0.25, r * 0.55, r * 0.32, ro, 0, 7);
        c.fill();
      }
    }
    function bigLeaf(c, x, y, s, R, previewFinish=0) {
      if (BUILD_IS?.home) BUILD_IS.props.push([x, y, 10 * s]);
      c.fillStyle = "rgba(0,30,14,.22)";
      c.beginPath();
      c.ellipse(x + 2 * s, y + 3 * s, 12 * s, 7 * s, 0, 0, 7);
      c.fill();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.62 + (R() - 0.5) * 0.3,
          L = (13 + R() * 5) * s;
        c.save();
        c.translate(x, y);
        c.rotate(a);
        if(previewFinish||BUILD_IS?.previewHomeArt){window.__merFoldedFrond(c,L,1.7*s,4.7*s,0,"#559e5d","#285b3c","#aad08a",1);c.restore();continue;}
        c.fillStyle = merHomeFloraEnabled()?merHomeLeafGradient(c,L,s,i):i % 2 ? "#2e6b3e" : "#3c8449";
        c.strokeStyle = "rgba(8,44,22,.85)";
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(L * 0.3, -6 * s, L * 0.8, -5 * s, L, 0);
        c.bezierCurveTo(L * 0.8, 5 * s, L * 0.3, 6 * s, 0, 0);
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(L * 0.9, 0);
        c.stroke();
        if(merHomeFloraEnabled())merHomeLeafVeins(c,L,s);
        c.restore();
      }
    }
    // Île principale : un palmier ne pousse pas juste au sud d'un lieu fixe (feu, mine, échoppes, portique,
    // buissons à baies), sinon sa couronne le cacherait : elle monte jusqu'à environ 140 pas au-dessus de son pied,
    // et un tronc penché déborde un peu au nord. Les bâtiments construits plus tard rendent plutôt la couronne
    // transparente (js/14-batiments.js, sideTreesPass). Coordonnées absolues ; m = marge en plus.
    function couronneGene(x, y, m = 0) {
      const Z = [
        [CAMP.x, CAMP.y, 75],
        [MINE.x, MINE.y, 90],
        [HOME.x + HOME.r * 0.75 + PORTIQUE_DX, HOME.y, 40], // portique à cloche
        ...MARKET.stalls.map((st) => [st.x, st.y, 75]),
        ...WILD_BUSHES.map((b) => [b.x, b.y, 40]),
      ];
      return Z.some(([zx, zy, w]) => Math.abs(x - zx) < w + m && y > zy - 30 && y < zy + 140);
    }
    // Cœur de l'île en jungle dense — sol sombre, sous-bois, lianes et grands arbres à défricher pour bâtir
    function homeJungle(c, is, cx, cy) {
      const R = mineRandom(77123),
        keep = (dx, dy, m) =>
          Math.hypot(dx - (CAMP.x - HOME.x), dy - (CAMP.y - HOME.y)) < 92 + m ||
          Math.hypot(dx - (MINE.x - HOME.x), dy - (MINE.y - HOME.y)) < 62 + m ||
          // pas de palmier dont la couronne cacherait un lieu important (feu, mine, échoppes, bâtiments…)
          couronneGene(HOME.x + dx, HOME.y + dy, m) ||
          Math.hypot(dx + 68, dy - 42) < 44 + m ||
          MARKET.stalls.some(
            (st) => st.k === "shop" && Math.hypot(dx - (st.x - HOME.x), dy - (st.y - HOME.y)) < 70 + m,
          ) ||
          dansPlaineCentre(HOME.x + dx, HOME.y + dy, m + 38) ||
          nearPath(dx, dy);
      const pick = (k0, k1, m) => {
        for (let t2 = 0; t2 < 40; t2++) {
          const a = R() * 6.2832,
            d = radiusAt(is, a) * (k0 + Math.sqrt(R()) * (k1 - k0)),
            dx = Math.cos(a) * d,
            dy = Math.sin(a) * d;
          if (!keep(dx, dy, m)) return [dx, dy];
        }
        return null;
      };
      for (let i = 0; i < 70; i++) {
        const q = pick(0.05, 0.6, -10);
        if (!q) continue;
        c.fillStyle = i % 3 ? "rgba(16,62,34,.2)" : "rgba(40,52,24,.16)";
        c.beginPath();
        c.ellipse(cx + q[0], cy + q[1], 18 + R() * 22, 11 + R() * 14, R() * 3, 0, 7);
        c.fill();
      }
      for (let i = 0; i < 46; i++) {
        const q = pick(0.05, 0.62, -6);
        if (q) bigLeaf(c, cx + q[0], cy + q[1], 0.8 + R() * 0.5, R);
      }
      for (let i = 0; i < 34; i++) {
        const q = pick(0.05, 0.64, -6);
        if (q) fern(c, cx + q[0], cy + q[1], 0.8 + R() * 0.45, R);
      }
      for (let i = 0; i < 16; i++) {
        const q = pick(0.08, 0.6, 0);
        if (q) roundBush(c, cx + q[0], cy + q[1], 0.6 + R() * 0.3, R);
      }
      for (let i = 0; i < 10; i++) {
        const q = pick(0.1, 0.6, 0);
        if (!q) continue;
        const x = cx + q[0],
          y = cy + q[1];
        c.strokeStyle = "#2c7a3a";
        c.lineWidth = 1.6;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x - 14, y);
        c.bezierCurveTo(x - 6, y - 9, x + 2, y + 8, x + 14, y - 2);
        c.stroke();
        for (let k = 0; k < 4; k++) {
          c.fillStyle = k % 2 ? "#3f9a48" : "#2c7a3a";
          c.beginPath();
          c.ellipse(x - 11 + k * 7.5, y + (k % 2 ? 3 : -3), 3.4, 1.9, k, 0, 7);
          c.fill();
        }
      }
      const J = [];
      let tries = 0;
      // palmiers de la jungle (nombre dans REGLAGES.decor.ilePrincipale.palmiersJungle), plus espacés
      // petit bosquet fixe au sud-est du feu (sinon cette clairière paraît vide), placé loin des caisses,
      // du feu et du chemin ; ces palmiers se coupent et repoussent comme les autres
      for (const [dx, dy] of [
        [86, 112],
        [92, 158],
        [190, 112],
      ]) {
        J.push([dx, dy]);
        coco(c, cx + dx, cy + dy, 1 + R() * 0.35, R() * 6, R() * 6.2832);
        is.crowns[is.crowns.length - 1][8] = 1;
      }
      while (J.length < REGLAGES.decor.ilePrincipale.palmiersJungle && tries++ < 1400) {
        const q = pick(0.06, 0.6, 0);
        if (!q || J.some((p2) => Math.hypot(p2[0] - q[0], p2[1] - q[1]) < 38)) continue;
        J.push(q);
        coco(c, cx + q[0], cy + q[1], 1 + R() * 0.35, R() * 6, R() * 6.2832);
        is.crowns[is.crowns.length - 1][8] = 1;
      }
      // 2.6.249 : palmiers en plus dans la moitié du bas (moins fournie que le haut), surtout en bas à droite.
      // Ils peuvent pousser sur un emplacement de bâtiment encore vide : ils disparaissent à la construction.
      const nBas = REGLAGES.decor.ilePrincipale.palmiersBas;
      // (règle un peu plus souple que la jungle : seuls le feu, la mine, les échoppes et le chemin restent dégagés,
      // les buissons à baies peuvent avoir un palmier derrière eux)
      const libreBas = (dx, dy) =>
        Math.hypot(dx - (CAMP.x - HOME.x), dy - (CAMP.y - HOME.y)) > 92 &&
        !(Math.abs(dx - (CAMP.x - HOME.x)) < 70 && dy > CAMP.y - HOME.y - 20 && dy < CAMP.y - HOME.y + 125) &&
        Math.hypot(dx - (MINE.x - HOME.x), dy - (MINE.y - HOME.y)) > 70 &&
        !MARKET.stalls.some(
          (st) => Math.abs(dx - (st.x - HOME.x)) < 75 && dy > st.y - HOME.y - 30 && dy < st.y - HOME.y + 125,
        ) &&
        !nearPath(dx, dy) &&
        Math.abs(dy) > 30 - (dx < HOME.r * 0.55 ? 30 : 0); // ni sur le ponton
      for (let n = 0, essais = 0; n < nBas && essais < 3000; essais++) {
        const a = R() * 6.2832,
          d = radiusAt(is, a) * (0.12 + Math.sqrt(R()) * 0.56),
          q = [Math.cos(a) * d, Math.sin(a) * d];
        if (!libreBas(q[0], q[1])) continue;
        if (!q || q[1] < 25 || (essais < 1500 && n % 3 !== 2 && q[0] < 0)) continue; // de préférence en bas à droite
        if (J.some((p2) => Math.hypot(p2[0] - q[0], p2[1] - q[1]) < 32)) continue;
        J.push(q);
        coco(c, cx + q[0], cy + q[1], 1 + R() * 0.35, R() * 6, R() * 6.2832);
        is.crowns[is.crowns.length - 1][8] = 1;
        n++;
      }
    }
    function homeFlora(c, is, cx, cy) {
      const R = mineRandom(20319),
        GK = 0.78;
      // emplacements réservés : parcelles à bâtir, refuge, coffre, four, maisons, puits, mine et feu
      const KEEP = [
        ...bldActifs().map((k) => [BLD_DEF[k].dx, BLD_DEF[k].dy, 40]),
        [HUT_POS.x - HOME.x, HUT_POS.y - HOME.y, 44],
        [STORE_POS.x - HOME.x, STORE_POS.y - HOME.y, 26],
        [OVEN_POS.x - HOME.x, OVEN_POS.y - HOME.y, 34],
        ...village.houses.map((h) => [h.x - HOME.x, h.y - HOME.y, 48]),
        [village.forestPost.x - HOME.x, village.forestPost.y - HOME.y, 42],
        [village.well.x - HOME.x, village.well.y - HOME.y, 28],
        [MINE.x - HOME.x, MINE.y - HOME.y, 62],
        [CAMP.x - HOME.x, CAMP.y - HOME.y, 66],
      ];
      const clear = (dx, dy) => !KEEP.some((q) => Math.hypot(q[0] - dx, q[1] - dy) < q[2]);
      const spot = (k0, k1, m, list, gap) => {
        for (let t2 = 0; t2 < 60; t2++) {
          const a = R() * 6.2832,
            d = radiusAt(is, a) * (k0 + R() * (k1 - k0)),
            dx = Math.cos(a) * d,
            dy = Math.sin(a) * d;
          if (!homeFree(dx, dy, m) || !clear(dx, dy)) continue;
          if (list.some((q) => Math.hypot(q[0] - dx, q[1] - dy) < gap)) continue;
          list.push([dx, dy]);
          return [cx + dx, cy + dy];
        }
        return null;
      };
      // touffes plus foncées sur toute la pelouse (hors chemins)
      for (let i = 0; i < 46; i++) {
        const a = R() * 6.2832,
          d = radiusAt(is, a) * (0.06 + Math.sqrt(R()) * 0.66),
          dx = Math.cos(a) * d,
          dy = Math.sin(a) * d;
        if (nearPath(dx, dy)) continue;
        grassClump(c, cx + dx, cy + dy, 0.75 + R() * 0.5);
      }
      // Semis de petites fleurs pastel sur toute la pelouse (hors chemins et place du feu)
      {
        const COL = ["#f7a2b9", "#f5d28e", "#f4f0dc", "#b3d7e9", "#f29ac8", "#ffd86a"];
        for (let i = 0; i < 120; i++) {
          const a = R() * 6.2832,
            d = radiusAt(is, a) * (0.1 + Math.sqrt(R()) * 0.62),
            dx = Math.cos(a) * d,
            dy = Math.sin(a) * d;
          if (nearPath(dx, dy) || Math.hypot(dx - (CAMP.x - HOME.x), dy - (CAMP.y - HOME.y)) < 60) continue;
          flower5(c, cx + dx, cy + dy, 1.5 + R() * 0.9, COL[(R() * COL.length) | 0]);
        }
      }
      const used = [];
      for (let i = 0; i < 8; i++) {
        const p = spot(GK - 0.07, GK - 0.01, 14, used, 34);
        if (p) roundBush(c, p[0], p[1], 0.62 + R() * 0.2, R);
      }
      for (let i = 0; i < 8; i++) {
        const p = spot(GK - 0.12, GK + 0.02, 10, used, 26);
        if (p) fern(c, p[0], p[1], 0.75 + R() * 0.3, R);
      }
      for (let i = 0; i < 7; i++) {
        const p = spot(GK - 0.2, GK - 0.04, 8, used, 22);
        if (p) flowerPatch(c, p[0], p[1], R);
      }
      for (let i = 0; i < 7; i++) {
        const p = spot(GK - 0.03, GK + 0.07, 8, used, 22);
        if (p) pebbles(c, p[0], p[1], 0.8 + R() * 0.3, R);
      }
    }
    function boulder(c, x, y, s, r2, col, previewFinish=0) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, 14 * s]);
      const palette = col ? [col[0], col[1], col[2], col[2]] : ["#91958a","#b4b5a2","#70796e","#525950"];
      const p = Array.from({length: 7}, () => .75 + .4 * r2());
      c.save();
      c.translate(x, y);
      c.scale(s * (p[0] + p[4]) / 2, s * p[2]);
      c.lineJoin = "round";
      iconOval(c,1,3,14,3.6,'rgba(44,48,34,.20)');paintDecor(c,'M-13 0 Q-12 -6 -8 -11 Q-6 -16 -1 -16 L5 -15 Q10 -12 12 -7 L14 -1 Q12 3 5 3 L-7 3 Q-12 3 -13 0Z',palette[0],palette[3],1.25);paintDecor(c,'M-11 -4 Q-9 -11 -4 -14 Q1 -16 6 -13 L2 -9 Q-3 -8 -7 -4Z',palette[1]);paintDecor(c,'M3 -6 Q7 -7 10 -11 Q14 -5 13 0 Q11 2 5 2 L0 2Z',palette[2]);
      const finish=merConceptCore.bounded(previewFinish||BUILD_IS?.previewHomeArt,0,1,0);
      if(finish)merHomeRockVolume(c,palette,finish);

      c.restore();
    }
    // The existing silhouette, anchor, scale and RNG are retained.
    // This opt-in pass adds volume inside the stone contour, never new props.
    function merHomeRockVolume(c,palette,strength){
      merConceptCore.isolated(c,()=>{
        const shape=new Path2D("M-12.15 -.2 Q-11.2 -6 -7.5 -10.6 Q-5.8 -15.1 -1 -15.15 L4.7 -14.2 Q9.2 -11.6 11.1 -6.8 L13 -.8 Q11.6 2.15 5 2.15 L-7 2.15 Q-11.8 2.1 -12.15 -.2Z");
        c.clip(shape);c.globalAlpha=strength*.9;
        const g=c.createLinearGradient(-7,-16,9,4);g.addColorStop(0,palette[1]);g.addColorStop(.38,palette[0]);g.addColorStop(.75,palette[2]);g.addColorStop(1,palette[3]);c.fillStyle=g;c.fillRect(-15,-18,31,23);
        const light=c.createRadialGradient(-5,-11,0,-5,-11,12);light.addColorStop(0,"rgba(246,236,198,.37)");light.addColorStop(1,"rgba(246,236,198,0)");c.fillStyle=light;c.fillRect(-15,-18,31,23);
        paintDecor(c,"M-10 -4 Q-9 -10 -3 -13 Q1 -14 5 -12 L1 -9 Q-4 -9 -6 -5Z","rgba(241,234,201,.24)");
        paintDecor(c,"M2 -8 Q6 -8 9 -10 Q13 -4 12 0 Q8 2 1 1 L4 -3Z","rgba(42,57,51,.24)");
        c.lineCap=c.lineJoin="round";
        // Short curved fractures, tapering highlight and gentle mineral seams.
        for(const [pts,width] of [[[[-9,-5],[-5,-6],[-2,-4],[0,-4]],.37],[[[5,-11],[3,-7],[5,-5]],.32],[[[-3,1],[-1,-1],[1,-.8]],.25]]){
          c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=width;c.strokeStyle="rgba(57,66,54,.36)";c.stroke();
          c.translate(0,-.35);c.strokeStyle="rgba(244,235,202,.29)";c.stroke();c.translate(0,.35);
        }
        // Restrained moss on the sheltered base, not a separate collision shape.
        c.globalAlpha=strength*.65;
        for(let i=0;i<7;i++){const x=-9+i*1.6,y=.9+Math.sin(i*1.8)*.6;c.fillStyle=i%2?"#7f9460":"#627a4d";c.beginPath();c.ellipse(x,y,1.05,.48,Math.sin(i)*.35,0,Math.PI*2);c.fill();}
      });
    }
    function pool(c, x, y, s) {
      c.fillStyle = "#6f7a72";
      c.beginPath();
      c.ellipse(x, y, 11 * s, 7 * s, 0.3, 0, 7);
      c.fill();
      c.fillStyle = "#4fb6c8";
      c.beginPath();
      c.ellipse(x, y, 9 * s, 5.5 * s, 0.3, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.45)";
      c.beginPath();
      c.ellipse(x - 3 * s, y - 2 * s, 3 * s, 1.2 * s, 0.3, 0, 7);
      c.fill();
    }
    function tuft(c, x, y, s, previewFinish=0) {

      c.save();
      c.translate(x, y);
      c.scale(s * .65, s * .65);
      c.lineJoin = "round";
      iconOval(c,-1,1,9,1.5,'rgba(44,48,34,.20)');paintDecor(c,'M-9 0 Q-9 -4 -12 -7 Q-6 -7 -2 -2 Q-4 -9 -2 -12 Q1 -8 1 -3 Q5 -9 9 -10 Q6 -5 5 -2 Q8 -4 12 -4 Q9 0 4 1Z','#698342','#455e35',.7);
      const finish=merConceptCore.bounded(previewFinish||BUILD_IS?.previewHomeArt,0,1,0);if(finish){c.save();try{c.clip(new Path2D('M-8.5 -.2 Q-8.5 -4 -11 -6.6 Q-5.8 -6.6 -2 -2 Q-3.5 -9 -2 -11.2 Q.8 -7.5 1 -3 Q5 -8.7 8.3 -9.3 Q5.6 -5 5 -2 Q8 -3.7 11 -3.7 Q8.7 -.3 4 .5Z'));c.globalAlpha*=finish;const g=c.createLinearGradient(0,-12,0,1);g.addColorStop(0,'#b1c879');g.addColorStop(.58,'#789b54');g.addColorStop(1,'#405f38');c.fillStyle=g;c.fillRect(-13,-13,26,15);}finally{c.restore();}}

      c.restore();
    }
    if(new URLSearchParams(location.search).get("test")==="1")window.__merNativeGroundAudit=()=>{
      const out=[];
      for(const id of ["bush","tuft","rock"])for(const seed of [17,127,411]){
        const draw=finish=>{
          const cv=document.createElement("canvas");cv.width=cv.height=300;const g=cv.getContext("2d");g.setTransform(4,0,0,4,150,180);
          const R=merConceptCore.rng(seed),old=BUILD_IS;BUILD_IS=null;
          try{if(id==="bush")roundBush(g,0,0,1,R,finish);else if(id==="tuft")tuft(g,0,0,1,finish);else boulder(g,0,0,1,R,undefined,finish);return {cv,next:R()};}finally{BUILD_IS=old;}
        };
        const a=draw(0),b=draw(1),repeat=draw(1),read=o=>o.cv.getContext("2d").getImageData(0,0,300,300).data;
        const av=read(a),bv=read(b);let changed=0,expanded=0;for(let i=0;i<av.length;i+=4){if(av[i]!==bv[i]||av[i+1]!==bv[i+1]||av[i+2]!==bv[i+2])changed++;if(!av[i+3]&&bv[i+3])expanded++;}
        out.push({id,seed,changed,expanded,stableRandom:a.next===b.next,deterministic:b.cv.toDataURL()===repeat.cv.toDataURL(),bounds:merConceptCore.bounds(b.cv.getContext("2d"),300,300),before:a.cv.toDataURL(),after:b.cv.toDataURL()});
        for(const o of [a,b,repeat])o.cv.width=o.cv.height=1;
      }
      return out;
    };
    function crate(c, x, y, s, rot) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, 8 * s]);
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = "rgba(0,0,0,.2)";
      c.fillRect(-5 * s + 2, -5 * s + 2, 10 * s, 10 * s);
      c.fillStyle = "#a07449";
      c.fillRect(-5 * s, -5 * s, 10 * s, 10 * s);
      c.strokeStyle = "#69472a";
      c.lineWidth = 1;
      c.strokeRect(-5 * s, -5 * s, 10 * s, 10 * s);
      c.beginPath();
      c.moveTo(-5 * s, -5 * s);
      c.lineTo(5 * s, 5 * s);
      c.moveTo(5 * s, -5 * s);
      c.lineTo(-5 * s, 5 * s);
      c.stroke();
      c.restore();
    }
    function barrel(c, x, y, s) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, 7 * s]);
      c.fillStyle = "rgba(0,0,0,.2)";
      c.beginPath();
      c.arc(x + 2, y + 2, 5.5 * s, 0, 7);
      c.fill();
      c.fillStyle = "#845d3d";
      c.beginPath();
      c.arc(x, y, 5.5 * s, 0, 7);
      c.fill();
      c.strokeStyle = "#4c4c4b";
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(x, y, 5.5 * s, 0, 7);
      c.stroke();
      c.beginPath();
      c.arc(x, y, 3.2 * s, 0, 7);
      c.stroke();
    }
    // ===== 2.6.261 : éléments de l'île maudite (peints dans l'image de l'île) =====
    function tombe(c, x, y, s, croix, a) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.rotate(a);
      c.fillStyle = "rgba(0,0,0,.3)";
      c.beginPath();
      c.ellipse(1, 1, 7, 2.4, 0, 0, 7);
      c.fill();
      c.fillStyle = "#4c4b42";
      c.fillRect(-5, -1.5, 10, 3); // tertre
      c.strokeStyle = "#211f1a";
      c.lineWidth = 1;
      if (croix) {
        c.fillStyle = "#8a867a";
        c.fillRect(-1.2, -13, 2.4, 13);
        c.fillRect(-4, -10, 8, 2.2);
        c.strokeRect(-1.2, -13, 2.4, 13);
        c.strokeRect(-4, -10, 8, 2.2);
      } else {
        c.fillStyle = "#8a867a";
        c.beginPath();
        c.moveTo(-4, 0);
        c.lineTo(-4, -8);
        c.quadraticCurveTo(0, -13, 4, -8);
        c.lineTo(4, 0);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = "#a7a496";
        c.fillRect(-3.2, -8, 1.2, 7);
        c.strokeStyle = "rgba(30,28,24,.6)";
        c.beginPath();
        c.moveTo(-2, -6);
        c.lineTo(2, -6);
        c.moveTo(-2, -4);
        c.lineTo(1.4, -4);
        c.stroke();
        c.fillStyle = "rgba(80,110,60,.6)";
        c.beginPath();
        c.ellipse(2.5, -1, 2.4, 1, 0, 0, 7);
        c.fill();
      }
      c.restore();
    }
    function arbreMort(c, x, y, s, R) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.fillStyle = "rgba(0,0,0,.28)";
      c.beginPath();
      c.ellipse(5, 1, 12, 3.5, 0, 0, 7);
      c.fill();
      const branche = (x0, y0, a, l, w, d) => {
        const x1 = x0 + Math.cos(a) * l,
          y1 = y0 + Math.sin(a) * l;
        c.strokeStyle = "#1d1915";
        c.lineWidth = w + 1.4;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x0, y0);
        c.quadraticCurveTo((x0 + x1) / 2 + (R() - 0.5) * 4, (y0 + y1) / 2, x1, y1);
        c.stroke();
        c.strokeStyle = "#3f3833";
        c.lineWidth = w;
        c.stroke();
        if (d < 3) {
          branche(x1, y1, a - 0.5 - R() * 0.3, l * 0.68, w * 0.62, d + 1);
          if (R() < 0.8) branche(x1, y1, a + 0.45 + R() * 0.3, l * 0.62, w * 0.6, d + 1);
        }
      };
      branche(0, 0, -Math.PI / 2 + (R() - 0.5) * 0.3, 16, 3.6, 0);
      c.restore();
    }
    function navireFantome(c, x, y, s, rot) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.scale(s, s);
      c.fillStyle = "rgba(0,0,0,.3)";
      c.beginPath();
      c.ellipse(2, 3, 30, 9, 0, 0, 7);
      c.fill();
      // coque brisée, couchée
      c.fillStyle = "#3c3632";
      c.strokeStyle = "#171512";
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-28, 0);
      c.quadraticCurveTo(-20, 9, 4, 9);
      c.lineTo(10, 4);
      c.lineTo(16, 8);
      c.lineTo(22, 2);
      c.lineTo(26, -4);
      c.quadraticCurveTo(0, -8, -28, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = "rgba(120,110,96,.6)";
      c.lineWidth = 0.8;
      for (const yy of [-2, 2, 5]) {
        c.beginPath();
        c.moveTo(-24, yy);
        c.quadraticCurveTo(0, yy + 2, 22, yy - 2);
        c.stroke();
      }
      // mât cassé et voile en lambeaux
      c.strokeStyle = "#171512";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-4, -2);
      c.lineTo(-8, -26);
      c.stroke();
      c.strokeStyle = "#4b423b";
      c.lineWidth = 1.6;
      c.stroke();
      c.fillStyle = "rgba(190,210,190,.55)";
      c.beginPath();
      c.moveTo(-7.5, -24);
      c.lineTo(8, -20);
      c.lineTo(5, -14);
      c.lineTo(7, -10);
      c.lineTo(2, -9);
      c.lineTo(-5, -8);
      c.closePath();
      c.fill();
      c.restore();
    }
    function crypte(c, x, y, s) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.fillStyle = "rgba(0,0,0,.35)";
      c.beginPath();
      c.ellipse(2, 4, 26, 7, 0, 0, 7);
      c.fill();
      // marches
      c.fillStyle = "#6b675c";
      c.fillRect(-14, 0, 28, 4);
      c.fillStyle = "#7e7b6e";
      c.fillRect(-12, -2, 24, 3);
      // corps du mausolée
      c.strokeStyle = "#171512";
      c.lineWidth = 1.4;
      const g = c.createLinearGradient(0, -30, 0, 0);
      g.addColorStop(0, "#8a867a");
      g.addColorStop(1, "#5b574e");
      c.fillStyle = g;
      c.beginPath();
      c.rect(-18, -26, 36, 25);
      c.fill();
      c.stroke();
      // fronton
      c.fillStyle = "#9a9688";
      c.beginPath();
      c.moveTo(-21, -26);
      c.lineTo(0, -38);
      c.lineTo(21, -26);
      c.closePath();
      c.fill();
      c.stroke();
      // colonnes
      for (const xx of [-15, 11]) {
        c.fillStyle = "#a7a496";
        c.fillRect(xx, -25, 4, 24);
        c.strokeRect(xx, -25, 4, 24);
      }
      // porte sombre en arche, lueur verte
      c.fillStyle = "#10110c";
      c.beginPath();
      c.moveTo(-7, -1);
      c.lineTo(-7, -14);
      c.quadraticCurveTo(0, -22, 7, -14);
      c.lineTo(7, -1);
      c.closePath();
      c.fill();
      c.stroke();
      const lg = c.createRadialGradient(0, -6, 1, 0, -6, 9);
      lg.addColorStop(0, "rgba(120,255,150,.55)");
      lg.addColorStop(1, "rgba(120,255,150,0)");
      c.fillStyle = lg;
      c.fillRect(-8, -18, 16, 18);
      // crâne au-dessus de la porte
      c.fillStyle = "#ddd5bf";
      c.beginPath();
      c.ellipse(0, -30, 3.2, 2.8, 0, 0, 7);
      c.fill();
      c.fillStyle = "#171512";
      c.beginPath();
      c.arc(-1.2, -30.2, 0.8, 0, 7);
      c.arc(1.2, -30.2, 0.8, 0, 7);
      c.fill();
      // lierre mort
      c.strokeStyle = "rgba(70,90,50,.8)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(18, -24);
      c.quadraticCurveTo(14, -16, 17, -6);
      c.moveTo(-18, -20);
      c.quadraticCurveTo(-15, -12, -17, -4);
      c.stroke();
      c.restore();
    }
    function wreck(c, x, y, s, rot, flood = 0) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, 40 * s]);
      c.save();
      c.translate(x, y);
      c.scale(Math.cos(rot) < 0 ? -s : s, s);
      c.fillStyle = "rgba(26,36,34,.27)";
      c.beginPath();
      c.ellipse(2, 3, 47, 8, 0, 0, 7);
      c.fill();
      // Le pont et le flanc partagent la même ligne de sol, quel que soit le cap de l’épave.
      iconShape(
        c,
        [
          [-45, -21],
          [-37, -28],
          [-23, -25],
          [0, -26],
          [31, -25],
          [44, -36],
          [48, -29],
          [34, -18],
          [-29, -15],
        ],
        "#957358",
        "#4a3a2f",
      );
      const hull = new Path2D();
      hull.moveTo(-45, -22);
      hull.lineTo(-30, -17);
      hull.lineTo(-15, -20);
      hull.lineTo(-7, -14);
      hull.lineTo(3, -19);
      hull.lineTo(15, -15);
      hull.lineTo(31, -20);
      hull.lineTo(46, -31);
      hull.bezierCurveTo(42, -9, 29, 1, 13, 3);
      hull.lineTo(-27, 3);
      hull.quadraticCurveTo(-43, -2, -45, -22);
      hull.closePath();
      const oak = c.createLinearGradient(0, -27, 0, 4);
      oak.addColorStop(0, "#c2a17b");
      oak.addColorStop(.28,"#987656");
      oak.addColorStop(0.65, "#70513c");
      oak.addColorStop(1, "#39332c");
      c.fillStyle = oak;
      c.fill(hull);
      c.strokeStyle = "#3b2e27";
      c.lineWidth = 1.6;
      c.stroke(hull);
      c.save();
      c.clip(hull);
      for(let j=0;j<24;j++){const xx=-44+j*3.8, yy=-24+(j*13%21);c.strokeStyle=j%3?"rgba(45,34,26,.35)":"rgba(167,190,126,.38)";c.lineWidth=.65;c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+5,yy+1,xx+9,yy-1);c.stroke();}
      for (let yy = -24; yy <= 1; yy += 5) {
        c.strokeStyle = "#49362c";
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-49, yy);
        c.quadraticCurveTo(5, yy + 6, 47, yy - 6);
        c.stroke();
        c.strokeStyle = "rgba(225,181,127,.34)";
        c.lineWidth = 0.75;
        c.beginPath();
        c.moveTo(-43, yy + 1.3);
        c.quadraticCurveTo(6, yy + 7.5, 45, yy - 5);
        c.stroke();
      }
      iconShape(
        c,
        [
          [-12, 2],
          [-11, -10],
          [-6, -15],
          [-1, -12],
          [5, -16],
          [9, -8],
          [13, 2],
        ],
        "#26221f",
        "#372822",
      );
      iconShape(
        c,
        [
          [-12, 1],
          [-9, -8],
          [-5, -10],
          [-6, -2],
          [8, 1],
        ],
        "#483a30",
      );
      for (const [px, py] of [
        [-35, -10],
        [-23, -5],
        [23, -5],
        [33, -13],
      ])
        iconOval(c, px, py, 1, 0.75, "#352f2a");
      if (flood > 0) {
        const waterline = -1 - flood * 12;
        c.fillStyle = "rgba(34,124,148,.75)";
        c.fillRect(-49, waterline, 99, 16);
        c.strokeStyle = "#a4d8d5";
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-48, waterline);
        c.quadraticCurveTo(0, waterline - 2, 49, waterline);
        c.stroke();
      }
      c.restore();
      c.strokeStyle = "#4a382c";
      c.lineWidth = 4.4;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(9, -21);
      c.lineTo(-3, -54);
      c.stroke();
      c.strokeStyle = "#a78260";
      c.lineWidth = 1.4;
      c.stroke();
      c.strokeStyle = "#665342";
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(-1, -49);
      c.lineTo(-28, -23);
      c.moveTo(2, -43);
      c.lineTo(30, -22);
      c.stroke();
      iconShape(
        c,
        [
          [-1, -50],
          [19, -47],
          [15, -42],
          [19, -39],
          [8, -38],
          [6, -35],
          [2, -40],
        ],
        "#d1c2a2",
        "#806e55",
      );
      if (flood > 0) {
        const y = -1 - flood * 12;
        c.strokeStyle = "rgba(222,255,246,.72)";
        c.lineWidth = 1.25;
        for (const x of [-46, -16, 21]) {
          c.beginPath();
          c.moveTo(x, y + 4);
          c.quadraticCurveTo(x + 9, y + 1, x + 17, y + 3);
          c.stroke();
        }
      }
      c.restore();
    }
    function column(c, x, y, s, fallen, rot) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, (fallen ? 22 : 10) * s]);
      if (fallen) {
        c.save();
        c.translate(x, y);
        c.rotate(Math.sin(rot) * 0.26);
        c.fillStyle = "rgba(0,0,0,.2)";
        c.fillRect(-14 * s + 2, -2 * s, 28 * s, 8 * s);
        c.fillStyle = "#7e7769";
        c.fillRect(-14 * s, 0, 28 * s, 4.5 * s);
        c.fillStyle = "#d6cfbe";
        c.fillRect(-14 * s, -4 * s, 28 * s, 8 * s);
        c.strokeStyle = "#a59c88";
        c.lineWidth = 1;
        for (let k = -10; k <= 10; k += 5) {
          c.beginPath();
          c.moveTo(k * s, -4 * s);
          c.lineTo(k * s, 4 * s);
          c.stroke();
        }
        c.restore();
        return;
      }
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.fillStyle = "rgba(0,0,0,.22)";
      c.beginPath();
      c.ellipse(4, 3, 11, 5, 0, 0, 7);
      c.fill();
      c.fillStyle = "#908778";
      c.fillRect(-9, -4, 18, 6);
      const shaft = c.createLinearGradient(-7, 0, 7, 0);
      shaft.addColorStop(0, "#ebe4cf");
      shaft.addColorStop(0.55, "#bbb19e");
      shaft.addColorStop(1, "#7f7667");
      c.fillStyle = shaft;
      c.fillRect(-6, -24, 12, 23);
      c.fillStyle = "#8b8171";
      c.fillRect(-8, -26, 16, 4);
      c.fillStyle = "#dcd3c1";
      c.beginPath();
      c.ellipse(0, -26, 8, 3, 0, 0, 7);
      c.fill();
      c.strokeStyle = "rgba(64,55,42,.35)";
      c.lineWidth = 0.8;
      for (const dx of [-3, 0, 3]) {
        c.beginPath();
        c.moveTo(dx, -22);
        c.lineTo(dx, -3);
        c.stroke();
      }
      c.restore();
    }
    function wall(c, x, y, s, rot, len) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, (len || 40) * s * 0.5]);
      const dx = Math.sign(Math.cos(rot) || 1) * len * s * (0.38 + 0.12 * Math.abs(Math.cos(rot))),
        dy = Math.sin(rot) * len * s * 0.15,
        h = 17 * s;
      const quad = (a, b, offset) => {
        c.beginPath();
        c.moveTo(x - dx + a, y - dy + offset);
        c.lineTo(x + dx + a, y + dy + offset);
        c.lineTo(x + dx + b, y + dy + offset - h);
        c.lineTo(x - dx + b, y - dy + offset - h);
        c.closePath();
        c.fill();
      };
      c.fillStyle = "rgba(0,0,0,.18)";
      quad(3, 3, 4);
      c.fillStyle = "#998e7a";
      quad(0, 0, 2);
      iconShape(
        c,
        [
          [x + dx, y + dy + 2],
          [x + dx + Math.sin(rot) * 5 * s, y + dy - Math.cos(rot) * 5 * s + 2],
          [x + dx + Math.sin(rot) * 5 * s, y + dy - Math.cos(rot) * 5 * s - h],
          [x + dx, y + dy - h + 2],
        ],
        "#756d5c",
      );
      c.strokeStyle = "#665e50";
      c.lineWidth = 0.7;
      for (let i = 0; i <= 1; i++) {
        c.beginPath();
        c.moveTo(x - dx, y - dy - (i * h) / 2);
        c.lineTo(x + dx, y + dy - (i * h) / 2);
        c.stroke();
      }
      for (let i = 1; i < len / 7; i++) {
        const f = (2 * i) / (len / 7) - 1;
        for (const row of [0, 1]) {
          const u = f + (row ? 0.035 : 0);
          c.beginPath();
          c.moveTo(x + dx * u, y + dy * u - (row * h) / 2);
          c.lineTo(x + dx * u, y + dy * u - ((row + 1) * h) / 2);
          c.stroke();
        }
      }
      c.fillStyle = "#dfd6c0";
      c.beginPath();
      c.moveTo(x - dx, y - dy - h + 2);
      c.lineTo(x + dx, y + dy - h + 2);
      c.lineTo(x + dx + Math.sin(rot) * 5 * s, y + dy - h - Math.cos(rot) * 5 * s);
      c.lineTo(x - dx + Math.sin(rot) * 5 * s, y - dy - h - Math.cos(rot) * 5 * s);
      c.closePath();
      c.fill();
    }
    function vine(c, x, y, s, r2) {
      c.strokeStyle = "#498545";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(x, y);
      let px = x,
        py = y;
      for (let i = 0; i < 4; i++) {
        px += (r2() - 0.5) * 14 * s;
        py += (r2() - 0.5) * 14 * s;
        c.lineTo(px, py);
      }
      c.stroke();
      c.fillStyle = "#599a50";
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.ellipse(x + (r2() - 0.5) * 16 * s, y + (r2() - 0.5) * 16 * s, 2.4 * s, 1.3 * s, r2() * 3, 0, 7);
        c.fill();
      }
    }
    function sideMangrove(c, x, y, s, lean) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.lineCap = "round";
      iconOval(c, 0, 4, 22, 6, "rgba(27,50,37,.23)");
      c.strokeStyle = "#4c3c30";
      c.lineWidth = 4.5;
      c.beginPath();
      c.moveTo(-2, -5);
      c.quadraticCurveTo(lean * 5, -23, lean * 3, -37);
      c.stroke();
      for (const [dx, depth] of [
        [-23, 5],
        [-14, 7],
        [-7, 1],
        [8, 6],
        [19, 4],
      ]) {
        c.lineWidth = Math.abs(dx) > 16 ? 2.6 : 3.2;
        c.beginPath();
        c.moveTo(lean, -17);
        c.quadraticCurveTo(dx * 0.58, -15, dx, depth);
        c.stroke();
        c.strokeStyle = "#8f7253";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(lean - 1, -16);
        c.quadraticCurveTo(dx * 0.59, -14, dx - 1, depth - 1);
        c.stroke();
        c.strokeStyle = "#4c3c30";
      }
      iconOval(c, -11, -35, 14, 9, "#43644f", -0.32, "#354e43");
      iconOval(c, 12, -36, 15, 9, "#496b4f", 0.26, "#354e43");
      iconOval(c, 1, -42, 15, 9, "#6b835c", -0.04, "#3c5649");
      c.strokeStyle = "rgba(199,224,189,.62)";
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-22, 7);
      c.quadraticCurveTo(-15, 9, -10, 6);
      c.moveTo(11, 7);
      c.quadraticCurveTo(19, 10, 24, 7);
      c.stroke();
      c.restore();
    }
    function sideIce(c, x, y, r, depth) {
      c.save();
      c.translate(x, y);
      iconOval(c, 2, depth * 0.75, r * 1.06, depth * 0.75, "rgba(19,73,112,.27)");
      iconShape(
        c,
        [
          [-r, -3],
          [-r * 0.79, depth * 0.8],
          [-r * 0.26, depth],
          [r * 0.54, depth * 0.87],
          [r * 0.86, depth * 0.48],
          [r, -4],
        ],
        "#7da6be",
        "#618397",
      );
      iconShape(
        c,
        [
          [-r, -3],
          [-r * 0.7, -depth * 0.66],
          [-r * 0.31, -depth * 0.8],
          [r * 0.19, -depth * 0.68],
          [r * 0.64, -depth * 0.87],
          [r, -4],
          [r * 0.69, 2],
          [-r * 0.29, 3],
        ],
        "#e5f0f3",
        "#a0bdc8",
      );
      iconShape(
        c,
        [
          [-r * 0.66, -depth * 0.53],
          [-r * 0.29, -depth * 0.68],
          [r * 0.23, -depth * 0.55],
          [r * 0.54, -depth * 0.69],
          [r * 0.78, -4],
          [-r * 0.27, -1],
        ],
        "#f7fafb",
      );
      c.strokeStyle = "#b6d6e1";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-r * 0.45, 2);
      c.lineTo(-r * 0.34, depth * 0.38);
      c.lineTo(-r * 0.43, depth * 0.84);
      c.moveTo(r * 0.3, 1);
      c.lineTo(r * 0.21, depth * 0.33);
      c.lineTo(r * 0.34, depth * 0.71);
      c.stroke();
      c.restore();
    }
    function sideColumn(c, x, y, w, h) {
      c.save();
      c.translate(x, y);
      const edge = "#352f36";
      iconShape(
        c,
        [
          [-w * 0.5, 0],
          [-w * 0.5, -h],
          [w * 0.25, -h],
          [w * 0.53, -h + 5],
          [w * 0.53, -3],
          [w * 0.25, 3],
        ],
        "#686266",
        edge,
      );
      iconShape(
        c,
        [
          [w * 0.25, -h],
          [w * 0.53, -h + 5],
          [w * 0.53, -3],
          [w * 0.25, 3],
        ],
        "#48464f",
      );
      iconShape(
        c,
        [
          [-w * 0.5, -h],
          [-w * 0.23, -h - 4],
          [w * 0.27, -h - 3],
          [w * 0.53, -h + 5],
          [w * 0.25, -h + 2],
        ],
        "#8b8380",
        edge,
      );
      c.strokeStyle = "#a9a09b";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-w * 0.28, -h + 5);
      c.lineTo(-w * 0.28, -4);
      c.stroke();
      c.restore();
    }
    function sideCliffs(c, is, cx, cy, palette) {
      const [face, shadow, edge] = palette;
      const n = Math.max(5, Math.ceil(is.r / 14)),
        vertices = [];
      for (let i = 0; i <= n; i++) {
        const a = 0.28 + (i / n) * (Math.PI - 0.56),
          r = radiusAt(is, a) * 0.95;
        vertices.push({
          x: cx + Math.cos(a) * r,
          y: cy + Math.sin(a) * r,
          depth: 8 + Math.sin(i * 2.1 + is.x) * 4 + Math.min(12, is.r * 0.07),
        });
      }
      for (let i = 1; i < vertices.length; i++) {
        const a = vertices[i - 1],
          b = vertices[i],
          mx = (a.x + b.x) * 0.5,
          my = (a.y + b.y) * 0.5;
        iconShape(
          c,
          [
            [a.x, a.y],
            [b.x, b.y],
            [b.x - 2, b.y + b.depth],
            [mx, my + (a.depth + b.depth) * 0.52],
            [a.x, a.y + a.depth],
          ],
          i % 3 === 0 ? shadow : face,
          shadow,
        );
        c.strokeStyle = edge;
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.stroke();
      }
    }
    function sideArch(c, x, y, s, palette) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      const [front, edge, light] = palette;
      iconOval(c, 2, 4, 39, 7, "rgba(19,40,52,.29)");
      c.beginPath();
      c.moveTo(-38, 0);
      c.bezierCurveTo(-38, -56, 35, -64, 39, 0);
      c.lineTo(23, 3);
      c.bezierCurveTo(23, -35, -22, -33, -22, 4);
      c.closePath();
      c.fillStyle = front;
      c.strokeStyle = edge;
      c.lineWidth = 1.8;
      c.fill();
      c.stroke();
      c.strokeStyle = light;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-34, -3);
      c.bezierCurveTo(-35, -48, 31, -55, 35, -5);
      c.stroke();
      c.strokeStyle = edge;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-28, -27);
      c.lineTo(-18, -22);
      c.moveTo(1, -42);
      c.lineTo(3, -31);
      c.moveTo(28, -25);
      c.lineTo(20, -19);
      c.stroke();
      c.restore();
    }
    function sideVent(c, x, y, r, heat) {
      c.save();
      c.translate(x, y);
      const chimney = r * 0.8;
      iconOval(c, 0, 3, r, r * 0.31, "rgba(35,24,27,.29)");
      iconShape(
        c,
        [
          [-r * 0.81, 1],
          [-r * 0.38, -chimney],
          [-r * 0.1, -chimney - 2],
          [r * 0.26, -chimney],
          [r * 0.63, 1],
          [r * 0.29, 5],
        ],
        "#54464a",
        "#30282c",
      );
      iconShape(
        c,
        [
          [-r * 0.81, 1],
          [-r * 0.38, -chimney],
          [-r * 0.18, -chimney],
          [-r * 0.29, 3],
        ],
        "#786669",
      );
      iconOval(c, -r * 0.07, -chimney, r * 0.31, r * 0.12, heat > 0.3 ? "#f3b684" : "#392c2f", 0, "#3c2e32");
      if (heat > 0) {
        for (let i = 0; i < 3; i++) {
          c.globalAlpha = heat * (0.42 - i * 0.08);
          iconOval(
            c,
            -r * 0.02 + i * r * 0.23,
            -chimney - r * (0.28 + i * 0.27),
            r * (0.25 + i * 0.11),
            r * 0.19,
            "#e9d1b4",
          );
        }
      }
      c.restore();
    }
    function sideCoral(c, x, y, s, color) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.lineCap = "round";
      iconOval(c, 1, 2, 9, 3, "rgba(55,65,70,.2)");
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-3, -8, -1, -20);
      c.moveTo(-1, -6);
      c.quadraticCurveTo(-9, -8, -10, -15);
      c.moveTo(-1, -10);
      c.quadraticCurveTo(7, -11, 8, -18);
      c.moveTo(-1, -14);
      c.lineTo(3, -21);
      c.strokeStyle = "#7d5765";
      c.lineWidth = 4;
      c.stroke();
      c.strokeStyle = color;
      c.lineWidth = 2.6;
      c.stroke();
      c.restore();
    }
    function stiltHut(c, x, y, s, rot) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, 26 * s]);
      c.save();
      c.translate(x, y);
      c.scale(Math.cos(rot) < 0 ? -s : s, s);
      c.lineJoin = "round";
      iconOval(c,1,4,25,7,'rgba(52,47,31,.23)');for(const x of [-15,-5,12,18])paintDecor(c,'M'+x+' -8h3v15h-3Z','#725238','#503e2e',.75);
paintDecor(c,'M-17 -24L14 -24L20 -28V-5L14 0L-17 -1Z','#a87e50','#58412e',1.2);paintDecor(c,'M14 -21L20 -26V-6L14 -1Z','#83613e');paintDecor(c,'M-8 -1V-13Q-7 -17 -3 -17Q1 -17 2 -14V-1Z','#4b3e32','#624832',.8);
paintDecor(c,'M-23 -21 Q-16 -30 -4 -41 Q-1 -43 4 -44 L10 -46 Q20 -38 27 -28 L16 -20 Q5 -22 -2 -21 Q-10 -19 -23 -21Z','#c69e63','#644d34',1.3);paintDecor(c,'M-3 -40 L9 -44 Q17 -38 25 -28 L16 -23 Q7 -34 -3 -40Z','#a77b4b');paintDecor(c,'M-20 -22 Q-12 -29 -7 -35 Q-8 -29 -13 -24 L-6 -25 Q-14 -21 -20 -22Z','#dfbd80');

      c.restore();
    }
    function iceSpike(c, x, y, s, rot) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, 10 * s]);
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = "rgba(30,60,90,.2)";
      c.beginPath();
      c.moveTo(-6 * s + 3, 4);
      c.lineTo(16 * s + 3, 2 * s + 4);
      c.lineTo(-6 * s + 3, 8 * s + 4);
      c.fill();
      c.fillStyle = "#c4e3ef";
      c.beginPath();
      c.moveTo(-6 * s, -5 * s);
      c.lineTo(16 * s, 0);
      c.lineTo(-6 * s, 5 * s);
      c.closePath();
      c.fill();
      c.fillStyle = "#eaf5fa";
      c.beginPath();
      c.moveTo(-6 * s, -5 * s);
      c.lineTo(16 * s, 0);
      c.lineTo(-4 * s, 0);
      c.closePath();
      c.fill();
      c.restore();
    }
    function seal(c, x, y, s, rot) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, 12 * s]);
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = "rgba(0,0,0,.2)";
      c.beginPath();
      c.ellipse(2, 3, 12 * s, 6 * s, 0, 0, 7);
      c.fill();
      c.fillStyle = "#7d8790";
      c.beginPath();
      c.ellipse(0, 0, 12 * s, 6 * s, 0, 0, 7);
      c.fill();
      c.beginPath();
      c.ellipse(-12 * s, 0, 4 * s, 3 * s, 0, 0, 7);
      c.fill();
      c.beginPath();
      c.ellipse(11 * s, 0, 5 * s, 4.5 * s, 0, 0, 7);
      c.fill();
      c.fillStyle = "#9aa5ad";
      c.beginPath();
      c.ellipse(-1 * s, -2 * s, 7 * s, 2 * s, 0, 0, 7);
      c.fill();
      c.fillStyle = "#111";
      c.beginPath();
      c.arc(13 * s, -1.8 * s, 0.9 * s, 0, 7);
      c.arc(13 * s, 1.8 * s, 0.9 * s, 0, 7);
      c.fill();
      c.restore();
    }
    function igloo(c, x, y, s) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, 22 * s]);
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      iconOval(c, 1, 3, 18, 6, "rgba(42,79,106,.22)");
      const g = c.createLinearGradient(-10, -23, 11, 5);
      g.addColorStop(0, "#f8fafb");
      g.addColorStop(1, "#abc8d7");
      c.beginPath();
      c.moveTo(-16, 0);
      c.bezierCurveTo(-15, -25, 14, -28, 17, 0);
      c.closePath();
      c.fillStyle = g;
      c.strokeStyle = "#89a5b3";
      c.lineWidth = 1.2;
      c.fill();
      c.stroke();
      c.strokeStyle = "#a5bcc7";
      c.beginPath();
      c.moveTo(-13, -7);
      c.quadraticCurveTo(1, -9, 15, -7);
      c.moveTo(-9, -15);
      c.quadraticCurveTo(0, -17, 11, -15);
      c.moveTo(2, -16);
      c.lineTo(2, -8);
      c.stroke();
      c.beginPath();
      c.roundRect(2, -10, 11, 11, [6, 6, 1, 1]);
      c.fillStyle = "#d4e5ec";
      c.fill();
      c.stroke();
      c.beginPath();
      c.roundRect(4, -7, 7, 8, [4, 4, 0, 0]);
      c.fillStyle = "#455765";
      c.fill();
      c.restore();
    }
    function crystal(c, x, y, s, rot) {
      if (BUILD_IS) { BUILD_IS.props.push([x, y, 10 * s]); BUILD_IS.crys.push([x, y, s]); }
      c.save();
      c.translate(x, y);
      c.scale(Math.cos(rot) < 0 ? -s : s, s);
      c.lineJoin = "round";
      iconOval(c,0,2,15,4,'rgba(44,48,34,.20)');for(const [x,y,k,rot] of [[-5,1,.68,-.35],[2,1,1,.03],[9,1,.61,.46]]){c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);paintDecor(c,'M-5 1 Q-6 -6 -5 -15 L0 -25 Q1 -26 2 -24 L6 -17 L6 -1 L2 2Z','#80b5c2','#426777',1.2);paintDecor(c,'M-4 -15L0 -23L1 -15L0 0L-4 -1Z','#c4dfdd');paintDecor(c,'M2 -14L5 -17L5 -1L2 1Z','#6293a5');c.restore()}

      c.restore();
    }
    function charredTree(c, x, y, s, rot) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, 10 * s]);
      c.save();
      c.translate(x, y);
      c.scale(Math.cos(rot) < 0 ? -s : s, s);
      c.lineCap = "round";
      iconOval(c, 1, 3, 13, 4, "rgba(20,20,28,.25)");
      c.strokeStyle = "#392f31";
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-2, 1);
      c.quadraticCurveTo(1, -16, -3, -34);
      c.stroke();
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-1, -11);
      c.quadraticCurveTo(-13, -16, -13, -23);
      c.moveTo(0, -15);
      c.quadraticCurveTo(9, -19, 14, -27);
      c.moveTo(-2, -25);
      c.lineTo(3, -32);
      c.stroke();
      c.strokeStyle = "#776564";
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-2, -3);
      c.quadraticCurveTo(0, -16, -3, -29);
      c.stroke();
      c.restore();
    }
    function fumarole(c, x, y, s) {
      if (BUILD_IS) BUILD_IS.fums.push([x, y - 8 * s]);
      sideVent(c, x, y, 10 * s, 0.35);
    }
    function obsidian(c, x, y, s, rot) {
      if (BUILD_IS) BUILD_IS.props.push([x, y, 12 * s]);
      c.save();
      c.translate(x, y);
      c.scale(Math.cos(rot) < 0 ? -s : s, s);
      iconOval(c, 1, 2, 10, 3.5, "rgba(0,0,0,.27)");
      iconShape(
        c,
        [
          [-10, 1],
          [-8, -7],
          [-2, -20],
          [6, -14],
          [10, -4],
          [7, 3],
        ],
        "#292532",
        "#19161d",
      );
      iconShape(
        c,
        [
          [-8, -7],
          [-2, -20],
          [1, -8],
          [-1, 2],
          [-10, 1],
        ],
        "#53465a",
      );
      iconShape(
        c,
        [
          [-2, -20],
          [6, -14],
          [1, -8],
        ],
        "#857487",
      );
      iconShape(
        c,
        [
          [1, -8],
          [6, -14],
          [10, -4],
          [7, 3],
          [-1, 2],
        ],
        "#24222a",
      );
      c.strokeStyle = "#9c807f";
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(-7, -4);
      c.lineTo(-3, -10);
      c.lineTo(-2, -14);
      c.stroke();
      c.restore();
    }
    function lavaFlow(c, cx, cy, is, a, r2) {
      const R = radiusAt(is, a);
      c.lineCap = "round";
      const pts = [];
      let ang = a;
      for (let k = 0; k <= 8; k++) {
        const q = 0.3 + (k / 8) * 0.72;
        ang += (r2() - 0.5) * 0.25;
        pts.push([cx + Math.cos(ang) * R * q, cy + Math.sin(ang) * R * q]);
      }
      for (const [w, col] of [
        [11, "#5a2a1a"],
        [7, "#ff5a1f"],
        [3.5, "#ffd36a"],
      ]) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
        c.stroke();
      }
    }
    function shell(c, x, y, s, rot) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = "#f7e7d8";
      c.beginPath();
      c.moveTo(0, 3 * s);
      c.arc(0, 0, 3.4 * s, Math.PI * 0.15, Math.PI * 0.85, true);
      c.closePath();
      c.fill();
      c.strokeStyle = "#d2ab91";
      c.lineWidth = 0.6;
      for (let k = -2; k <= 2; k++) {
        c.beginPath();
        c.moveTo(0, 3 * s);
        c.lineTo(k * 1.4 * s, -2.6 * s);
        c.stroke();
      }
      c.restore();
    }
    function starfish(c, x, y, s, rot, col) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = col;
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2,
          r = (i % 2 ? 1.6 : 4.6) * s;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(255,255,255,.5)";
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        c.beginPath();
        c.arc(Math.cos(a) * 2.2 * s, Math.sin(a) * 2.2 * s, 0.5 * s, 0, 7);
        c.fill();
      }
      c.restore();
    }
    function driftwood(c, x, y, s, rot) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = "rgba(0,0,0,.18)";
      c.beginPath();
      c.ellipse(2, 3, 16 * s, 3.5 * s, 0, 0, 7);
      c.fill();
      c.fillStyle = "#b6a58f";
      c.beginPath();
      c.ellipse(0, 0, 16 * s, 3.2 * s, 0, 0, 7);
      c.fill();
      c.strokeStyle = "#8c7b64";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(-12 * s, -0.5 * s);
      c.lineTo(10 * s, 0.6 * s);
      c.stroke();
      c.lineWidth = 1.6 * s;
      c.strokeStyle = "#b6a58f";
      c.beginPath();
      c.moveTo(4 * s, 0);
      c.lineTo(9 * s, -6 * s);
      c.stroke();
      c.restore();
    }

    function groundDetails(c, is, cx, cy, r2, kind, grassK) {
      if (is.home) homePath(c, cx, cy);
      const greens = ["#599448", "#75b158", "#477d40", "#89be68"],
        flowers = ["#ec799f", "#f6d664", "#fefdfc", "#bb83df", "#ef9e51"];
      for (let i = 0; i < Math.round(is.r / (is.home ? 14 : 3)); i++) {
        const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, grassK * 0.95);
        if (is.home || r2() < 0.55) {
          c.strokeStyle = greens[(r2() * 4) | 0];
          c.lineWidth = 1;
          for (let k = -1; k <= 1; k++) {
            c.beginPath();
            c.moveTo(x, y);
            c.lineTo(x + k * 2, y - 4 - r2() * 2);
            c.stroke();
          }
        } else {
          c.fillStyle = flowers[(r2() * 5) | 0];
          c.beginPath();
          c.arc(x, y, 1.3, 0, 7);
          c.fill();
          c.fillStyle = "rgba(255,240,150,.9)";
          c.beginPath();
          c.arc(x, y, 0.5, 0, 7);
          c.fill();
        }
      }
    }
    function beachDetails(c, is, cx, cy, r2, grassK) { 
c.save();for(let j=0;j<48;j++){const a=j*2.399963,rr=is.r*(.82+.09*(.5+.5*Math.sin(j*17.3)));const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;const g=c.createRadialGradient(x,y,0,x,y,3);g.addColorStop(0,"rgba(150,113,62,.13)");g.addColorStop(1,"rgba(150,113,62,0)");c.fillStyle=g;c.fillRect(x-3,y-3,6,6);}c.restore();
      c.save();for(let j=0;j<Math.min(180,Math.round(is.r*.65));j++){const a=j*2.399963, d=radiusAt(is,a)*(grassK+.08+(1-grassK-.14)*((j*37%101)/101));const px=cx+Math.cos(a)*d,py=cy+Math.sin(a)*d;c.fillStyle=j%3?"rgba(255,244,208,.26)":"rgba(121,89,51,.18)";c.beginPath();c.ellipse(px,py,1+j%3*.45,.45+j%2*.3,a,0,Math.PI*2);c.fill();}c.restore();
      for (let i = 0; i < Math.round(is.r / 14); i++) {
        const [x, y] = randomIslandPoint(is, cx, cy, r2, grassK + 0.05, 0.97);
        shell(c, x, y, 0.9 + r2() * 0.5, r2() * 6);
      }
      for (let i = 0; i < Math.max(1, Math.round(is.r / 45)); i++) {
        const [x, y] = randomIslandPoint(is, cx, cy, r2, grassK + 0.06, 0.96);
        starfish(c, x, y, 0.9 + r2() * 0.4, r2() * 6, ["#ff7a4a", "#ff5f8a", "#ffb03a"][(r2() * 3) | 0]);
      }
      for (let i = 0; i < Math.max(1, Math.round(is.r / 70)); i++) {
        const [x, y, a] = randomIslandPoint(is, cx, cy, r2, grassK + 0.08, 0.95);
        driftwood(c, x, y, 0.9 + r2() * 0.4, a + Math.PI / 2 + (r2() - 0.5) * 0.6);
      }
    }
    function corals(c, is, cx, cy, r2) {
      const cols = ["#ec7893", "#f0a258", "#aa73cf", "#f5d05a", "#ea687e", "#60c5bd"];
      c.save();
      c.globalAlpha = 0.78;
      const arcs = 1 + Math.floor(r2() * 2);
      for (let k = 0; k < arcs; k++) {
        const a0 = r2() * Math.PI * 2,
          span = 1 + r2() * 1.2;
        for (let i = 0; i < Math.round(((is.r / 9) * span) / 2); i++) {
          const a = a0 + r2() * span,
            d = radiusAt(is, a) * (1.1 + r2() * 0.22),
            x = cx + Math.cos(a) * d,
            y = cy + Math.sin(a) * d,
            col = cols[(r2() * cols.length) | 0],
            t2 = r2();
          if (t2 < 0.35) {
            c.strokeStyle = col;
            c.lineCap = "round";
            for (let b = 0; b < 5; b++) {
              const ba = r2() * Math.PI * 2,
                L = 4 + r2() * 5;
              c.lineWidth = 2.2;
              c.beginPath();
              c.moveTo(x, y);
              const mx = x + Math.cos(ba) * L * 0.66,
                my = y - L * 0.6;
              c.lineTo(mx, my);
              c.lineTo(mx + Math.cos(ba + 0.5) * L * 0.42, my - L * 0.51);
              c.stroke();
            }
          } else if (t2 < 0.6) {
            const r = 3.5 + r2() * 3;
            c.fillStyle = col;
            c.beginPath();
            c.arc(x, y, r, 0, 7);
            c.fill();
            c.strokeStyle = "rgba(0,0,0,.25)";
            c.lineWidth = 0.7;
            c.beginPath();
            for (let q = 0; q < 5; q++) {
              c.moveTo(x - r * 0.7, y - r * 0.6 + q * r * 0.3);
              c.quadraticCurveTo(x, y - r * 0.8 + q * r * 0.3, x + r * 0.7, y - r * 0.6 + q * r * 0.3);
            }
            c.stroke();
          } else if (t2 < 0.8) {
            c.fillStyle = col;
            c.beginPath();
            c.moveTo(x, y);
            c.arc(x, y, 5 + r2() * 3, a - 1, a + 1);
            c.closePath();
            c.fill();
            c.strokeStyle = "rgba(255,255,255,.35)";
            c.lineWidth = 0.6;
            for (let q = -2; q <= 2; q++) {
              c.beginPath();
              c.moveTo(x, y);
              c.lineTo(x + Math.cos(a + q * 0.4) * 6, y + Math.sin(a + q * 0.4) * 6);
              c.stroke();
            }
          } else {
            for (let q = 0; q < 4; q++) {
              const tx = x + (r2() - 0.5) * 6,
                ty = y + (r2() - 0.5) * 6;
              c.fillStyle = col;
              c.beginPath();
              c.arc(tx, ty, 1.8, 0, 7);
              c.fill();
              c.fillStyle = "rgba(60,20,40,.6)";
              c.beginPath();
              c.arc(tx, ty, 0.8, 0, 7);
              c.fill();
            }
          }
        }
      }
      c.restore();
      c.fillStyle = "rgba(140,235,230,.12)";
      blob(c, is, cx, cy, 1.35);
      c.fill();
    }
    function lighthouse(c, x, y) {
      c.save();
      c.translate(x, y);
      iconOval(c, 2, 4, 19, 6, "rgba(0,32,49,.27)");
      iconShape(
        c,
        [
          [-13, 2],
          [-10, -6],
          [10, -6],
          [14, 1],
          [9, 5],
          [-10, 5],
        ],
        "#8b8f8c",
        "#656a68",
      );
      iconShape(
        c,
        [
          [-9, 0],
          [-6, -35],
          [6, -35],
          [10, 0],
        ],
        "#e5e2d5",
        "#6d6b66",
      );
      iconShape(
        c,
        [
          [-7, -12],
          [-6, -21],
          [7, -21],
          [8, -12],
        ],
        "#9b5f55",
      );
      c.fillStyle = "#776056";
      c.fillRect(-2, -8, 4, 8);
      iconShape(
        c,
        [
          [-10, -34],
          [-10, -43],
          [10, -43],
          [10, -34],
        ],
        "#d9c296",
        "#5e5653",
      );
      c.fillStyle = "#fbeebe";
      c.fillRect(-5, -41, 10, 5);
      iconShape(
        c,
        [
          [-12, -43],
          [0, -52],
          [12, -43],
        ],
        "#80574e",
        "#52474b",
      );
      c.restore();
    }
    // 2.6.261 : île maudite (une île de la mangrove) — sable gris, sol de cendre, herbe morte, ossements,
    // tombes, arbres morts, épave d'un navire fantôme et entrée de la crypte au centre
    function* decorMaudite(c, is, cx, cy, r2) {
      const N = (k) => Math.max(1, Math.round(is.r / k));
      c.fillStyle = "#4a4638";
      blob(c, is, cx, cy, 1.03);
      c.fill();
      const sg = c.createRadialGradient(cx, cy, is.r * 0.3, cx, cy, is.r * 1.05);
      sg.addColorStop(0, "#b4ae98");
      sg.addColorStop(1, "#9c9680");
      c.fillStyle = sg;
      blob(c, is, cx, cy, 0.97);
      c.fill();
      yield;
      const mg = c.createRadialGradient(cx, cy, is.r * 0.1, cx, cy, is.r * 0.92);
      mg.addColorStop(0, "#5a5a4c");
      mg.addColorStop(1, "#77735e");
      c.fillStyle = mg;
      blob(c, is, cx, cy, 0.8, [5, is.x, 4]);
      c.fill();
      c.fillStyle = "rgba(40,48,36,.35)";
      blob(c, is, cx, cy, 0.5, [4, is.y, 5]);
      c.fill();
      paintBiomeSurface(c,is,cx,cy,.76);
      // herbe morte
      for (let i = 0; i < N(4); i++) {
        const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.78);
        c.strokeStyle = r2() < 0.5 ? "#8a845c" : "#6a6a48";
        c.lineWidth = 1;
        c.beginPath();
        for (let k = -2; k <= 2; k++) {
          c.moveTo(x + k * 1.5, y);
          c.lineTo(x + k * 2.2 + (r2() - 0.5) * 2, y - 4 - r2() * 3);
        }
        c.stroke();
      }
      yield;
      // ossements épars
      for (let i = 0; i < N(14); i++) {
        const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.1, 0.8);
        c.save();
        c.translate(x, y);
        c.rotate(r2() * 3);
        c.fillStyle = "#d8cdb0";
        c.strokeStyle = "#2a2218";
        c.lineWidth = 0.8;
        c.beginPath();
        c.roundRect(-4, -0.8, 8, 1.6, 0.8);
        c.fill();
        c.stroke();
        c.restore();
      }
      // tombes
      for (let i = 0; i < N(10) + 3; i++) {
        const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.25, 0.7);
        tombe(c, x, y, 0.9 + r2() * 0.3, r2() < 0.3, r2() * 0.3 - 0.15);
      }
      // arbres morts
      for (let i = 0; i < N(22) + 3; i++) {
        const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.2, 0.75);
        arbreMort(c, x, y, 0.8 + r2() * 0.5, r2);
      }
      // épave du navire fantôme, échouée sur la plage
      {
        const a = r2() * Math.PI * 2,
          d = radiusAt(is, a) * 0.84;
        navireFantome(
          c,
          cx + Math.cos(a) * d,
          cy + Math.sin(a) * d,
          Math.min(1.2, is.r / 100),
          a + Math.PI / 2,
        );
      }
      // entrée de la crypte au centre
      crypte(c, cx, cy - is.r * 0.05, Math.min(1.25, is.r / 110));
      if (BUILD_IS) BUILD_IS.crypte = [0, -is.r * 0.05 + 6];
    }
    function* decorateBiome(c, is, cx, cy, r2) {
      if (is.kind === "maudite") {
        yield* decorMaudite(c, is, cx, cy, r2);
        return;
      }
      if (is.b === 1) {
        // Mangrove : vase, canopée sombre, racines
        c.fillStyle = "#6f6040";
        blob(c, is, cx, cy, 1.03);
        c.fill();
        yield;
        for (let i = 0; i < Math.floor(is.r / 6); i++) r2();
        const gg = c.createRadialGradient(cx, cy, is.r * 0.1, cx, cy, is.r);
        gg.addColorStop(0, "#4f7d3e");
        gg.addColorStop(1, "#2f5a2e");
        c.fillStyle = gg;
        blob(c, is, cx, cy, 0.92, [6, is.x, 6]);
        c.fill();
        paintBiomeSurface(c,is,cx,cy,0.88);
        yield;
        for (let i = 0; i < Math.floor(is.r / 9); i++) {
          const a = r2() * Math.PI * 2,
            d = radiusAt(is, a) * r2() * 0.8,
            x = cx + Math.cos(a) * d,
            y = cy + Math.sin(a) * d,
            rr = 10 + r2() * 12;
          c.fillStyle = "rgba(10,30,15,.3)";
          c.beginPath();
          c.arc(x + 4, y + 5, rr, 0, 7);
          c.fill();
          c.fillStyle = ["#3c6b34", "#467a3a", "#2f5a2b"][i % 3];
          c.beginPath();
          c.arc(x, y, rr, 0, 7);
          c.fill();
          c.fillStyle = "rgba(255,255,255,.1)";
          c.beginPath();
          c.arc(x - rr * 0.3, y - rr * 0.3, rr * 0.4, 0, 7);
          c.fill();
        }
        for (let i = 0; i < Math.round(is.r / 14); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.85);
          vine(c, x, y, 1.1, r2);
          const cols = ["#ff8ac0", "#ffffff", "#ffd84a"];
          for (let k = 0; k < 3; k++) {
            c.fillStyle = cols[k];
            c.beginPath();
            c.arc(x + (r2() - 0.5) * 18, y + (r2() - 0.5) * 18, 1.8, 0, 7);
            c.fill();
          }
        }
        for (let i = 0; i < Math.max(1, Math.round(is.r / 90)); i++) {
          const [x, y, a] = randomIslandPoint(is, cx, cy, r2, 0.85, 1.02);
          stiltHut(c, x, y, 1, a);
        }
        yield;
        const rootCount = Math.max(5, Math.floor(is.r / 13));
        const roots = Array.from({ length: rootCount }, (_, i) => {
          const a = (i / rootCount) * Math.PI * 2,
            R = radiusAt(is, a) * 0.96;
          return {
            x: cx + Math.cos(a) * R,
            y: cy + Math.sin(a) * R,
            k: 0.84 + 0.14 * Math.sin(i * 2.3 + is.x),
          };
        }).sort((a, b) => a.y - b.y);
        for (const root of roots) sideMangrove(c, root.x, root.y, root.k, root.x < cx ? -1 : 1);
      } else if (is.b === 2) {
        // Glacial : glace, neige, sapins
        c.fillStyle = "#cfe2ec";
        blob(c, is, cx, cy, 1.04);
        c.fill();
        yield;
        const gg = c.createRadialGradient(cx - is.r * 0.2, cy - is.r * 0.2, is.r * 0.1, cx, cy, is.r);
        gg.addColorStop(0, "#ffffff");
        gg.addColorStop(1, "#dfeaf2");
        c.fillStyle = gg;
        blob(c, is, cx, cy, 0.95, [5, is.x, 4]);
        c.fill();
        c.fillStyle = "rgba(150,180,205,.35)";
        blob(c, is, cx, cy, 0.5, [4, is.y, 6]);
        c.fill();
        paintBiomeSurface(c,is,cx,cy,0.89);
        yield;
        for (let i = 0; i < 3; i++) {
          const a = r2() * Math.PI * 2,
            d = radiusAt(is, a) * 1.01;
          addCoastRock(is, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.8 + r2() * 0.6);
        }
        for (let i = 0; i < Math.floor(is.r / 14); i++) {
          const a = r2() * Math.PI * 2,
            d = radiusAt(is, a) * r2() * 0.75,
            x = cx + Math.cos(a) * d,
            y = cy + Math.sin(a) * d,
            s = 0.8 + r2() * 0.6;
          c.fillStyle = "rgba(30,50,70,.22)";
          c.beginPath();
          c.ellipse(x + 5 * s, y + 6 * s, 9 * s, 7 * s, 0, 0, 7);
          c.fill();
          for (let k = 0; k < 3; k++) {
            const rr = (10 - k * 3) * s;
            c.fillStyle = k % 2 ? "#2f5d4a" : "#24503f";
            c.beginPath();
            c.moveTo(x, y - rr - k * 4 * s);
            c.lineTo(x + rr, y + rr * 0.6 - k * 4 * s);
            c.lineTo(x - rr, y + rr * 0.6 - k * 4 * s);
            c.fill();
          }
          c.fillStyle = "#ffffff";
          c.beginPath();
          c.arc(x, y - 14 * s, 2.2 * s, 0, 7);
          c.fill();
        }
        for (let i = 0; i < Math.round(is.r / 16); i++) {
          const [x, y, a] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.9);
          iceSpike(c, x, y, 0.8 + r2() * 0.6, r2() * 6);
        }
        for (let i = 0; i < Math.round(is.r / 35); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.1, 0.8);
          crystal(c, x, y, 0.9 + r2() * 0.4, r2() * 6);
        }
        for (let i = 0; i < Math.max(1, Math.round(is.r / 60)); i++) {
          const [x, y, a] = randomIslandPoint(is, cx, cy, r2, 0.85, 1.0);
          seal(c, x, y, 1, a + Math.PI / 2);
        }
        if (is.r > 110) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.2, 0.5);
          igloo(c, x, y, 1);
        }
        if (is.light) {
          const a = ((is.x * 0.013) % 1) * Math.PI * 2,
            d = radiusAt(is, a) * 0.72,
            lx = cx + Math.cos(a) * d,
            ly = cy + Math.sin(a) * d;
          lighthouse(c, lx, ly);
          if (BUILD_IS) BUILD_IS.lightPos = [lx - cx, ly - cy];
        }
      } else if (is.b === 4) {
        // Récif corallien : sable blanc, coraux roses et orangés, eaux turquoise
        c.fillStyle = "rgba(120,240,225,.35)";
        blob(c, is, cx, cy, 1.18);
        c.fill();
        for (let i = 0; i < Math.round(is.r / 5); i++) {
          const a = r2() * Math.PI * 2,
            d = radiusAt(is, a) * (1.02 + r2() * 0.14),
            x = cx + Math.cos(a) * d,
            y = cy + Math.sin(a) * d,
            sz = 3 + r2() * 5; // coraux sous l'eau
          sideCoral(c, x, y, sz * 0.11, ["#d57990", "#d99a65", "#ae8ad0", "#e0ba77"][i % 4]);
        }
        yield;
        c.fillStyle = "#f3ead2";
        blob(c, is, cx, cy, 1.0);
        c.fill();
        const gs = c.createRadialGradient(cx, cy, is.r * 0.2, cx, cy, is.r);
        gs.addColorStop(0, "#fff8e6");
        gs.addColorStop(1, "#efe2c0");
        c.fillStyle = gs;
        blob(c, is, cx, cy, 0.94, [5, is.x, 4]);
        c.fill();
        c.fillStyle = "rgba(120,190,110,.55)";
        blob(c, is, cx, cy, 0.42, [4, is.y, 5]);
        c.fill();
        paintBiomeSurface(c,is,cx,cy,0.9);
        yield;
        for (let i = 0; i < Math.round(is.r / 12); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.55, 0.95);
          sideCoral(c, x, y, 0.56 + r2() * 0.2, ["#e195a5", "#e4a071", "#b994ce"][i % 3]);
          for (let j = 0; j < 9; j++) r2();
        }
        // (2.6.279 : les palmiers gardent un écart, ils ne s'empilent plus et le héros reste visible)
        const TPc = [];
        for (let i = 0, essais = 0; i < Math.round(is.r / 30) && essais < 200; essais++) {
          const [x, y, a] = randomIslandPoint(is, cx, cy, r2, 0.15, 0.5);
          const s1 = 0.85 + r2() * 0.3,
            ro = r2() * 6;
          if (TPc.some((q) => Math.hypot(q[0] - x, q[1] - y) < 34)) continue;
          TPc.push([x, y]);
          i++;
          coco(c, x, y, s1, ro, a);
        }
        for (let i = 0; i < Math.round(is.r / 9); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.6, 1);
          c.fillStyle = ["#fff", "#ffd6e0", "#ffe9c4"][i % 3];
          c.beginPath();
          c.arc(x, y, 1.6, 0, 7);
          c.fill();
        }
      } else if (is.b === 5) {
        // Archipel des tempêtes : roche sombre et mouillée, palmiers couchés par le vent, flaques
        c.fillStyle = "#5b6658";
        blob(c, is, cx, cy, 1.03);
        c.fill();
        yield;
        const gg = c.createRadialGradient(cx, cy, is.r * 0.1, cx, cy, is.r);
        gg.addColorStop(0, "#4f6b4c");
        gg.addColorStop(1, "#3a4a3c");
        c.fillStyle = gg;
        blob(c, is, cx, cy, 0.9, [5, is.x, 6]);
        c.fill();
        paintBiomeSurface(c,is,cx,cy,0.86);
        yield;
        for (let i = 0; i < Math.round(is.r / 10); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.2, 1);
          boulder(c, x, y, 0.6 + r2() * 0.7, r2, ["#59616a", "#7b858d", "#3f464d"]);
        }
        for (let i = 0; i < Math.round(is.r / 30) + 1; i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.1, 0.6);
          c.fillStyle = "rgba(150,180,200,.55)";
          c.beginPath();
          c.ellipse(x, y, 7 + r2() * 8, 4 + r2() * 4, r2() * 3, 0, 7);
          c.fill();
          c.strokeStyle = "rgba(255,255,255,.35)";
          c.lineWidth = 1;
          c.stroke();
        }
        const wind = -0.6; // tous les palmiers couchés dans le même sens
        const TPt = [];
        for (let i = 0, essais = 0; i < Math.round(is.r / 22) && essais < 200; essais++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.1, 0.7);
          const s1 = 0.9 + r2() * 0.3,
            ro = wind + r2() * 0.3;
          if (TPt.some((q) => Math.hypot(q[0] - x, q[1] - y) < 30)) continue; // (2.6.279 : écart entre palmiers)
          TPt.push([x, y]);
          i++;
          coco(c, x, y, s1, ro, wind);
        }
        for (let i = 0; i < Math.max(1, Math.round(is.r / 90)); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.85, 1.0);
          wreck(c, x, y, 0.53 + r2() * 0.2, Math.PI, 0.38);
        }
        sideCliffs(c, is, cx, cy, ["#4a5159", "#2f414c", "#889193"]);
      } else if (is.b === 6) {
        // Mer des brumes : falaises pâles, arbres morts, ruines de pierre
        c.fillStyle = "#9aa39e";
        blob(c, is, cx, cy, 1.03);
        c.fill();
        yield;
        const gg = c.createRadialGradient(cx, cy, is.r * 0.1, cx, cy, is.r);
        gg.addColorStop(0, "#a9b3a6");
        gg.addColorStop(1, "#87928a");
        c.fillStyle = gg;
        blob(c, is, cx, cy, 0.9, [5, is.x, 5]);
        c.fill();
        c.fillStyle = "rgba(110,130,105,.45)";
        blob(c, is, cx, cy, 0.5, [4, is.y, 6]);
        c.fill();
        paintBiomeSurface(c,is,cx,cy,0.87);
        yield;
        for (let i = 0; i < Math.round(is.r / 14); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.3, 1);
          boulder(c, x, y, 0.6 + r2() * 0.6, r2, ["#b6bcb8", "#d4d9d5", "#8d9490"]);
        }
        for (let i = 0; i < Math.round(is.r / 20); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.8);
          charredTree(c, x, y, 0.8 + r2() * 0.4, r2() * 6);
        }
        for (let i = 0; i < Math.round(is.r / 40) + 1; i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.6);
          column(c, x, y, 0.9, r2() < 0.4, r2() * 6);
        }
        for (let i = 0; i < Math.round(is.r / 16); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.1, 0.85);
          tuft(c, x, y, 0.8);
        }
        sideCliffs(c, is, cx, cy, ["#7e908b", "#576d6c", "#acb6aa"]);
        const a = 0.7 + hash(is.x, is.y) * 1.7,
          R = radiusAt(is, a) * 0.83;
        const x = cx + Math.cos(a) * R,
          y = cy + Math.sin(a) * R;
        wreck(c, x, y, 0.68, Math.PI, 0.6);
        iconOval(c, x - 13, y - 31, 3, 4, "#e7ba7d", 0, "#5d5346");
      } else if (is.b === 7) {
        // Abysses : basalte noir, cristaux et champignons lumineux
        c.fillStyle = "#1c2030";
        blob(c, is, cx, cy, 1.03);
        c.fill();
        yield;
        const gg = c.createRadialGradient(cx, cy, is.r * 0.1, cx, cy, is.r);
        gg.addColorStop(0, "#2a2f45");
        gg.addColorStop(1, "#151827");
        c.fillStyle = gg;
        blob(c, is, cx, cy, 0.92, [6, is.x, 5]);
        c.fill();
        paintBiomeSurface(c,is,cx,cy,0.89);
        yield;
        for (let i = 0; i < Math.round(is.r / 12); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.2, 1);
          boulder(c, x, y, 0.6 + r2() * 0.6, r2, ["#2c3044", "#3d4360", "#181b28"]);
        }
        for (let i = 0; i < Math.round(is.r / 22); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.1, 0.85);
          crystal(c, x, y, 0.8 + r2() * 0.5, r2() * 6);
        }
        for (let i = 0; i < Math.round(is.r / 7); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.05, 0.95),
            col = i % 2 ? "120,240,255" : "200,140,255",
            r = 1.4 + r2() * 1.6; // champignons lumineux
          const g = c.createRadialGradient(x, y, 0, x, y, r * 4);
          g.addColorStop(0, `rgba(${col},.55)`);
          g.addColorStop(1, `rgba(${col},0)`);
          c.fillStyle = g;
          c.beginPath();
          c.arc(x, y, r * 4, 0, 7);
          c.fill();
          c.fillStyle = `rgb(${col})`;
          c.beginPath();
          c.arc(x, y, r, 0, 7);
          c.fill();
        }
        sideCliffs(c, is, cx, cy, ["#39445e", "#212a45", "#647799"]);
        const a = 0.9 + hash(is.y, is.x) * 1.35,
          R = radiusAt(is, a) * 0.79;
        const x = cx + Math.cos(a) * R,
          y = cy + Math.sin(a) * R;
        sideArch(c, x, y, 0.52 + Math.min(0.43, is.r / 320), ["#495570", "#27364e", "#778ba5"]);
        c.save();
        c.globalAlpha = 0.46;
        wreck(c, x + 20, y + 10, 0.45, Math.PI, 0.86);
        c.restore();
        iconOval(c, x - 19, y - 11, 2, 3, "#93cfc9");
      } else {
        // Volcanique : roche noire, fissures de lave, cratère
        // rivage de cendre clair autour du basalte (2.6.245), pour que l'île se détache de la mer de lave
        c.fillStyle = "#a49c94";
        blob(c, is, cx, cy, 1.06);
        c.fill();
        c.fillStyle = "#c9c2b8";
        blob(c, is, cx, cy, 1.0);
        c.fill();
        yield;
        const gg = c.createRadialGradient(cx, cy, is.r * 0.1, cx, cy, is.r);
        gg.addColorStop(0, "#6a605a"); // basalte (plus clair qu'avant 2.6.245)
        gg.addColorStop(1, "#4e4642");
        c.fillStyle = gg;
        blob(c, is, cx, cy, 0.95, [5, is.x, 5]);
        c.fill();
        paintBiomeSurface(c,is,cx,cy,0.9);
        yield;
        c.strokeStyle = "#ff7a2a";
        c.lineWidth = 2.4;
        c.lineCap = "round";
        for (let i = 0; i < Math.floor(is.r / 22); i++) {
          let a = r2() * Math.PI * 2,
            x = cx + Math.cos(a) * is.r * 0.25,
            y = cy + Math.sin(a) * is.r * 0.25;
          c.beginPath();
          c.moveTo(x, y);
          for (let k = 0; k < 4; k++) {
            a += (r2() - 0.5) * 0.9;
            x += Math.cos(a) * is.r * 0.15;
            y += Math.sin(a) * is.r * 0.15;
            c.lineTo(x, y);
          }
          c.stroke();
        }
        const cr = is.r * 0.32;
        if (BUILD_IS) BUILD_IS.crater = [cx, cy, cr];
        const g2 = c.createRadialGradient(cx, cy - cr * 0.54, 2, cx, cy - cr * 0.54, cr * 0.52);
        g2.addColorStop(0, "#ffd36a");
        g2.addColorStop(0.35, "#ff6a1f");
        g2.addColorStop(0.7, "#5a2a20");
        g2.addColorStop(1, "#2a2222");
        for (let i = 0; i < Math.max(2, Math.round(is.r / 50)); i++)
          lavaFlow(c, cx, cy, is, r2() * Math.PI * 2, r2);
        for (let i = 0; i < Math.round(is.r / 18); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.45, 0.92);
          charredTree(c, x, y, 0.9 + r2() * 0.4, r2() * 6);
        }
        for (let i = 0; i < Math.round(is.r / 20); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.4, 0.95);
          obsidian(c, x, y, 0.8 + r2() * 0.6, r2() * 6);
        }
        for (let i = 0; i < Math.max(1, Math.round(is.r / 60)); i++) {
          const [x, y] = randomIslandPoint(is, cx, cy, r2, 0.45, 0.85);
          fumarole(c, x, y, 1);
        }
        iconShape(
          c,
          [
            [cx - cr * 1.5, cy + cr * 0.48],
            [cx - cr * 0.8, cy - cr * 0.62],
            [cx - cr * 0.44, cy - cr * 0.82],
            [cx + cr * 0.42, cy - cr * 0.82],
            [cx + cr * 0.86, cy - cr * 0.55],
            [cx + cr * 1.45, cy + cr * 0.53],
            [cx + cr * 0.54, cy + cr * 0.84],
            [cx - cr * 0.72, cy + cr * 0.77],
          ],
          "#524248",
          "#33292f",
        );
        iconShape(
          c,
          [
            [cx - cr * 1.5, cy + cr * 0.48],
            [cx - cr * 0.8, cy - cr * 0.62],
            [cx - cr * 0.49, cy - cr * 0.68],
            [cx - cr * 0.67, cy + cr * 0.69],
          ],
          "#756063",
        );
        iconOval(c, cx, cy - cr * 0.58, cr * 0.64, cr * 0.24, "#4d2c31", 0, "#44333a");
        iconOval(c, cx, cy - cr * 0.54, cr * 0.47, cr * 0.13, g2);
        for (let i = 0; i < 3; i++) {
          const a = r2() * Math.PI * 2,
            d = radiusAt(is, a) * 1.0;
          addCoastRock(is, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.8 + r2() * 0.6);
        }
      }
    }
    // Une île se prépare par petits morceaux (une étape par image) quand on s'en approche, au lieu d'un seul coup.
    function startIslandBuild(is) {
      is.coastRocks = [];
      is.crowns = [];
      is.crys = [];
      is.fums = [];
      is.props = []; // objets peints sur l'île (rochers, cabanes, colonnes…) : le décor des biomes les évite
      is.crater = null;
      is.gen = islandBuildSteps(is);
    }
    function stepIslandBuild(is) {
      BUILD_IS = is;
      let r;
      try {
        r = is.gen.next();
      } catch (e) {
        is.gen = null;
        throw e;
      } finally {
        BUILD_IS = null;
      }
      if (r.done) {
        is.gen = null;
        finishIsland(is);
      }
    }
    function buildIsland(is) {
      if (!is.gen) startIslandBuild(is);
      while (is.gen) stepIslandBuild(is);
    }
    function finishIsland(is) {
      // Arbres plantés par le joueur, rajoutés à la suite des arbres d'origine
      if (is.xt === undefined) {
        const sv = ISL_SAVE[islands.indexOf(is)];
        is.xt =
          sv && Array.isArray(sv.x)
            ? sv.x.filter((q) => Array.isArray(q) && q.length >= 5).map((q) => q.slice())
            : [];
      }
      for (const q of is.xt) is.crowns.push(q);
      // animaux et effets (positions fixes par île)
      let sd = Math.floor(is.x * 7 + is.y * 13) % 2147483647 || 1;
      const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
        half = is.size / 2;
      is.crabs = [];
      is.gulls = [];
      is.flies = [];
      if (is.b === 0)
        for (let i = 0; i < 2 + Math.floor(rr() * 2); i++)
          is.crabs.push({ a: rr() * Math.PI * 2, ph: rr() * 7 });
      if (is.b === 0 || is.b === 2)
        for (let i = 0; i < 2; i++)
          is.gulls.push({
            ph: rr() * 7,
            rad: 0.45 + rr() * 0.4,
            sp: (0.25 + rr() * 0.2) * (rr() < 0.5 ? 1 : -1),
            flee: 0,
          });
      if (is.b === 1)
        for (let i = 0; i < 12; i++) {
          const a = rr() * Math.PI * 2,
            d = rr() * is.r * 0.9;
          is.flies.push([half + Math.cos(a) * d, half + Math.sin(a) * d, rr() * 7]);
        }
    }
    // Richesse visuelle : végétation basse en bosquets, sans collision ni ressource ajoutée.
    let islandPreviewLegacy=false;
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
      const [kind,light,dark,accent]=is.previewArtSurface?.colors||(merBiomeSurfaces[is.kind==="maudite"?8:is.b]||merBiomeSurfaces[0]);
      let seed=(Math.abs(Math.floor(is.x*181+is.y*277))>>>0)||113;
      const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const n=Math.min(130,Math.max(1,Math.round(Math.min(100,Math.max(28,Math.round(is.r*.34)))*(is.previewArtSurface?.density??1))));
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

    function enrichTropicalGround(c,is,cx,cy){
      if(is.b!==0||!is.home)return;
      let seed=(Math.abs(Math.floor(is.x*133+is.y*97))>>>0)||741;
      const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const placed=[];
      function leaf(x,y,a,l,w,col){
        c.save();c.translate(x,y);c.rotate(a);
        const g=c.createLinearGradient(-w,0,w,-l);
        g.addColorStop(0,col[0]);g.addColorStop(.55,col[1]);g.addColorStop(1,col[2]);
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.25,-w*.82,-l*.72,0,-l);c.bezierCurveTo(w*.9,-l*.68,w*.8,-l*.24,0,0);
        c.fillStyle=g;c.fill();c.strokeStyle="rgba(33,81,39,.7)";c.lineWidth=.55;c.stroke();
        c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(-w*.1,-l*.54,0,-l+1);c.strokeStyle="rgba(218,235,140,.48)";c.lineWidth=.55;c.stroke();c.restore();
      }
      const palettes=[["#295c35","#579744","#a5c35d"],["#245f42","#3d955d","#87bb70"],["#456a34","#80ad4a","#c4d77b"]];
      for(let tries=0;tries<480&&placed.length<24;tries++){
        const a=rnd()*Math.PI*2,d=radiusAt(is,a)*(.36+rnd()*.36),dx=Math.cos(a)*d,dy=Math.sin(a)*d;
        if(!homeFree(dx,dy,13)||couronneGene(HOME.x+dx,HOME.y+dy,10)||Math.hypot(dx-(CAMP.x-HOME.x),dy-(CAMP.y-HOME.y))<78||Math.hypot(dx-(MINE.x-HOME.x),dy-(MINE.y-HOME.y))<68||placed.some(p=>Math.hypot(dx-p[0],dy-p[1])<30))continue;
        placed.push([dx,dy]);
        const x=cx+dx,y=cy+dy,s=.78+rnd()*.45,pal=palettes[placed.length%3];
        c.fillStyle="rgba(32,74,35,.18)";c.beginPath();c.ellipse(x,y+1,13*s,5*s,0,0,Math.PI*2);c.fill();
        for(let k=0;k<6;k++)leaf(x+(rnd()-.5)*8,y+(rnd()-.5)*4,(k-2.5)*.49+(rnd()-.5)*.3,(9+rnd()*10)*s,(3+rnd()*2)*s,pal);
        const colors=["#e88ca9","#f6d57b","#e9ead3","#ef9867"];
        for(let k=0;k<5;k++){
          const fx=x+(rnd()-.5)*23*s,fy=y-2+(rnd()-.5)*11*s;
          flower5(c,fx,fy,1.8+rnd()*.9,colors[(placed.length+k)%4]);
        }
      }
    }

    // Home island surface proposal. Baked beneath paths and native vegetation,
    // only when the isolated comparison clone explicitly requests it.
    // Art32: thin organic path margins, sampled from the actual path predicate.
    // These are baked pigment marks only, not props or collision geometry.
    function merHomePathMargins(c,is,cx,cy){
      if(!is.home||!is.previewHomeArt)return;
      const strength=merConceptCore.bounded(is.previewHomeArt,0,1,0),R=merConceptCore.rng(73419);
      const points=[],dirs=[[1,0],[-1,0],[0,1],[0,-1]],span=is.r*.73;
      c.save();try{
        blob(c,is,cx,cy,.77);c.clip();c.lineCap="round";
        // Grid offsets are deterministic and separate from gameplay RNG.
        for(let gy=-span;gy<=span;gy+=12)for(let gx=-span;gx<=span;gx+=12){
          const dx=gx+(R()-.5)*8,dy=gy+(R()-.5)*8;
          if(points.length>=90||Math.hypot(dx,dy)>span||nearPath(dx,dy)||!homeFree(dx,dy,4))continue;
          if(Math.hypot(dx-(CAMP.x-HOME.x),dy-(CAMP.y-HOME.y))<75||Math.hypot(dx-(MINE.x-HOME.x),dy-(MINE.y-HOME.y))<66)continue;
          if(MARKET.stalls.some(st=>Math.hypot(dx-(st.x-HOME.x),dy-(st.y-HOME.y))<54))continue;
          // Find the direction of the nearest actual trail. Never invent a path.
          const toward=dirs.find(([u,v])=>nearPath(dx+u*18,dy+v*18));
          if(!toward||points.some(p=>Math.hypot(dx-p[0],dy-p[1])<10))continue;
          // Entire small painted patch stays off the known path.
          if(dirs.some(([u,v])=>nearPath(dx+u*4,dy+v*4)))continue;
          points.push([dx,dy]);
          const x=cx+dx,y=cy+dy,a=Math.atan2(toward[1],toward[0]),r=3+R()*1.5;
          c.save();try{
            c.translate(x,y);c.rotate(a);c.globalAlpha=strength*.75;
            const tint=c.createRadialGradient(0,0,.2,0,0,r);
            tint.addColorStop(0,"rgba(183,153,95,.48)");tint.addColorStop(1,"rgba(183,153,95,0)");c.fillStyle=tint;c.fillRect(-r,-r,r*2,r*2);
            // Leaf litter and fine exposed root fragments, not raised obstacles.
            c.strokeStyle="rgba(116,84,48,.48)";c.lineWidth=.55;c.beginPath();c.moveTo(-2.8,-1.3);c.quadraticCurveTo(-.5,-1.8,2.4,.8);c.stroke();
            c.fillStyle="#a5b56d";c.beginPath();c.ellipse(-1.3,1.3,1.4,.55,-.4,0,Math.PI*2);c.fill();
            c.fillStyle="#728b4c";c.beginPath();c.ellipse(.9,-1.5,1.25,.5,.5,0,Math.PI*2);c.fill();
          }finally{c.restore();}
        }
      }finally{c.restore();}
      if(new URLSearchParams(location.search).get("test")==="1")window.__merPathMarginAudit={count:points.length,clear:points.every(([x,y])=>!nearPath(x,y)&&dirs.every(([u,v])=>!nearPath(x+u*4,y+v*4)))};
    }
    function merHomeArtFinish(c,is,cx,cy,zone){
      if(!is.home||!is.previewHomeArt)return;
      const strength=is.previewHomeArt;
      let seed=(Math.abs(Math.floor(is.x*181+is.y*277))>>>0)||741;
      const rand=merConceptCore.rng(seed+(zone==="coast"?139:397));
      merConceptCore.isolated(c,()=>{
        blob(c,is,cx,cy,zone==="coast"?.995:.745);c.clip();
        if(zone==="coast"){
          // Short irregular shoreline ripples, underneath the original dock.
          for(let i=0;i<64;i++){
            const a=(i+.28*rand())*Math.PI*2/64,d=radiusAt(is,a)*(.83+rand()*.125),dx=Math.cos(a)*d,dy=Math.sin(a)*d;
            if(!homeFree(dx,dy,11)||Math.abs(a)<.22||a>Math.PI*2-.22)continue;
            const x=cx+dx,y=cy+dy,w=2.5+rand()*5;
            merConceptCore.isolated(c,()=>{c.translate(x,y);c.rotate(a+Math.PI/2);c.globalAlpha=strength*.42;
              c.beginPath();c.moveTo(-w,1);c.quadraticCurveTo(-w*.1,-1.7,w,0);c.strokeStyle="#fff0bd";c.lineWidth=.85;c.lineCap="round";c.stroke();
              c.beginPath();c.moveTo(-w*.75,2.1);c.quadraticCurveTo(0,.1,w*.62,1.3);c.strokeStyle="#aa8752";c.lineWidth=.65;c.stroke();
            });
          }
          return;
        }
        // Layered translucent soil highlights and organic low-ground details.
        const placed=[];
        for(let i=0;i<280&&placed.length<34;i++){
          const a=rand()*Math.PI*2,d=radiusAt(is,a)*(.22+.46*rand()),dx=Math.cos(a)*d,dy=Math.sin(a)*d;
          if(!homeFree(dx,dy,18)||couronneGene(HOME.x+dx,HOME.y+dy,12)||Math.hypot(dx-(CAMP.x-HOME.x),dy-(CAMP.y-HOME.y))<78||Math.hypot(dx-(MINE.x-HOME.x),dy-(MINE.y-HOME.y))<68||placed.some(p=>Math.hypot(dx-p[0],dy-p[1])<24))continue;
          placed.push([dx,dy]);const x=cx+dx,y=cy+dy,r=7+rand()*7;
          const soft=c.createRadialGradient(x-2,y-2,0,x,y,r);soft.addColorStop(0,"rgba(177,199,112,"+(.23*strength)+")");soft.addColorStop(1,"rgba(177,199,112,0)");c.fillStyle=soft;c.fillRect(x-r,y-r,r*2,r*2);
          // Small individually curved leaves; no tall obstacle or collision proxy.
          for(let j=0;j<4;j++){
            const k=.48+rand()*.35,angle=(j-1.5)*.8+(rand()-.5)*.35;
            merConceptCore.isolated(c,()=>{c.translate(x+(rand()-.5)*9,y+(rand()-.5)*6);c.rotate(angle);c.scale(k,k);c.globalAlpha=strength;
              c.fillStyle=merConceptCore.gradient(c,-3,0,3,-8,j%2?"#719a55":"#567f45",1.3,.5,.65);
              c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-3,-2,-4,-7,0,-10);c.bezierCurveTo(4,-7,3,-2,0,0);c.closePath();c.fill();
              c.strokeStyle="#d2dda0";c.lineWidth=.48;c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(-.3,-4,0,-8);c.stroke();
            });
          }
        }
      });
    }

    function openIslandComparison(){
      if(document.getElementById("islandComparison"))return;
      const root=document.createElement("section");root.id="islandComparison";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:12px;font:15px system-ui;touch-action:pan-y";
      const head=document.createElement("h2");head.textContent="Atelier des îles · inspection HD";root.append(head);
      const controls=document.createElement("div");controls.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px";root.append(controls);
      function button(label,action,where=controls){const b=document.createElement("button");b.type="button";b.textContent=label;b.style.cssText="min-height:44px;padding:8px 12px;border:1px solid #b8c5bd;border-radius:8px;background:#284e58;color:white";b.onclick=action;where.append(b);return b;}
      const select=document.createElement("select");select.style.cssText="max-width:100%;min-height:44px;padding:8px";controls.append(select);
      islands.forEach((is,i)=>{const o=document.createElement("option");o.value=i;o.textContent=is.home?"Île principale":(BIOME_NAME[is.b]||"Île")+" · "+(is.kind||"")+" #"+i;select.append(o);});
      const zone=document.createElement("select");zone.style.cssText="min-height:44px;padding:8px";controls.append(zone);
      const baseline=document.createElement("select");baseline.setAttribute("aria-label","Version de référence");for(const [id,name] of [["current","Avant : actuel / finition proposée"],["previous","Avant : 3.0.3"],["port","Avant : 3.0.1"],["relief","Avant : 3.0.0"],["surface","Avant : 2.9.50"],["legacy","Avant : 2.9.39"]]){const o=document.createElement("option");o.value=id;o.textContent=name;baseline.append(o);}controls.append(baseline);baseline.value="previous";
      const finish=document.createElement("select");finish.setAttribute("aria-label","Intensité de la finition");for(const [id,n] of [[".65","Finition douce"],["1","Finition détaillée"]]){const o=document.createElement("option");o.value=id;o.textContent=n;finish.append(o);}finish.hidden=true;controls.append(finish);
      const portState=document.createElement("select");portState.setAttribute("aria-label","État du port");for(const [id,name] of [["actual","Port : état actuel"],["0","Port : endommagé"],["1","Port : en réparation"],["2","Port : réparé"]]){const o=document.createElement("option");o.value=id;o.textContent=name;portState.append(o);}controls.append(portState);
      [["all","Vue générale"],["north","Nord / jungle"],["south","Plage sud"],["east","Côte est / port"],["west","Côte ouest"],["center","Centre / village"],["landmark","Nouveau décor"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;zone.append(o);});
      let zoom=1,px=0,py=0,ready=false,dirty=false,frame=0,lastLandmark=null,settle=0,lowQuality=false;
      const range=document.createElement("input");range.type="range";range.min="1";range.max="5";range.step=".25";range.value="1";range.setAttribute("aria-label","Zoom synchronisé");range.style.width="120px";controls.append(range);
      const read=document.createElement("span");read.textContent="1×";controls.append(read);
      const grid=document.createElement("div");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:10px;max-width:1800px;margin:auto";root.append(grid);
      const canvases=["Avant · 3.0.3","Après · 3.0.4"].map(label=>{const box=document.createElement("div"),h=document.createElement("h3"),cv=document.createElement("canvas");h.textContent=label;h.style.margin="5px 0";cv.width=cv.height=840;cv.style.cssText="display:block;width:100%;aspect-ratio:1;border-radius:8px;background:#268ba5;touch-action:none;cursor:grab";box.append(h,cv);grid.append(box);return cv;});
      const mode=document.createElement("select");mode.setAttribute("aria-label","Mode de comparaison");[["side","Côte à côte"],["wipe","Curseur avant/après"],["after","Après uniquement"],["before","Avant uniquement"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;mode.append(o);});controls.append(mode);
      const wipe=document.createElement("input");wipe.type="range";wipe.min="0";wipe.max="100";wipe.value="50";wipe.setAttribute("aria-label","Séparation avant après");wipe.hidden=true;controls.append(wipe);
      function layout(){const [a,b]=canvases.map(cv=>cv.parentElement);const v=mode.value;grid.style.position="relative";grid.style.gridTemplateColumns=v==="side"?"repeat(auto-fit,minmax(min(100%,310px),1fr))":"minmax(0,1fr)";grid.style.maxWidth=v==="side"?"1800px":"800px";a.style.display=v==="after"?"none":"block";b.style.display=v==="before"?"none":"block";b.style.position=v==="wipe"?"absolute":"relative";b.style.inset=v==="wipe"?"0":"auto";b.style.clipPath=v==="wipe"?"inset(0 0 0 "+wipe.value+"%)":"none";wipe.hidden=v!=="wipe";}
      mode.onchange=()=>{layout();schedule();};wipe.oninput=layout;
      const status=document.createElement("p");root.append(status);
      const note=document.createElement("p");note.textContent="Glisse sur une vue, pince avec deux doigts ou utilise la molette. Les deux vues partagent la même caméra. Les bâtiments et personnages dynamiques ne sont pas inclus.";root.append(note);
      const dock=document.createElement("div");dock.style.cssText="position:sticky;bottom:0;display:flex;gap:8px;flex-wrap:wrap;background:#142b36;padding:8px 0";root.append(dock);
      button("Fermer",()=>{cancelAnimationFrame(frame);clearTimeout(settle);root.remove();},dock);
      button("Plein écran",async()=>{if(document.fullscreenElement){await document.exitFullscreen();return;}if(root.requestFullscreen){try{await root.requestFullscreen();return;}catch(e){}}root.style.padding=root.style.padding==="0px"?"12px":"0px";window.scrollTo(0,0);},dock);
      const hide=button("Masquer les commandes",()=>{const hidden=controls.hidden=!controls.hidden;head.hidden=note.hidden=status.hidden=hidden;controls.style.display=hidden?"none":"flex";hide.textContent=hidden?"Afficher les commandes":"Masquer les commandes";},dock);
      function clamp(){const lim=Math.max(0,.5-.5/zoom);px=Math.max(-lim,Math.min(lim,px));py=Math.max(-lim,Math.min(lim,py));range.value=String(zoom);read.textContent=Number(zoom.toFixed(2))+"×";}
      const comparisonSurface=document.createElement("canvas");
      comparisonSurface.getContext("2d",{willReadFrequently:true});
      function draw(original,legacy,cv,res){
        const output=cv;cv=comparisonSurface;
        const is={...original,pts:original.pts?.slice(),coastRocks:[],crowns:[],crys:[],fums:[],props:[],crater:null,sprite:null,gen:null,previewSource:original,previewHomeArt:baseline.value==="current"&&!legacy&&original.home?Number(finish.value):0};
        const previous=BUILD_IS,old=islandPreviewLegacy,oldSurface=merSurfaceBefore,oldHome=merHomeReliefBefore,oldPort=merPortBefore,oldStage=merPortPreviewStage,oldFlora=merHomeFloraBefore,rand=Math.random;
        let seed=127;
        try{
          Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
          const historic=legacy&&baseline.value!=="current";islandPreviewLegacy=historic&&baseline.value==="legacy";merSurfaceBefore=historic&&["surface","legacy"].includes(baseline.value);merHomeReliefBefore=historic&&!["previous","port"].includes(baseline.value);merPortBefore=historic&&!!is.home&&baseline.value!=="previous";merHomeFloraBefore=historic;merPortPreviewStage=is.home&&portState.value!=="actual"?Number(portState.value):null;BUILD_IS=is;
          const span=is.r*2.7+100,k=res/span*zoom;
          cv.width=cv.height=res;const g=cv.getContext("2d");g.fillStyle="#268ba5";g.fillRect(0,0,res,res);
          const target={canvas:cv,scale:k,offsetX:res/2-px*span*k,offsetY:res/2-py*span*k};
          const gen=islandBuildSteps(is,target);let steps=0;while(!gen.next().done){if(++steps>10000)throw Error("Construction trop longue");}
          BUILD_IS=null;
          g.setTransform(k,0,0,k,target.offsetX-is.size/2*k,target.offsetY-is.size/2*k);
          for(const q of is.crowns)if(q.length>=8)coco(g,q[5],q[6],q[2],q[3],q[7]);
          g.setTransform(1,0,0,1,0,0);
          output.width=output.height=res;output.getContext("2d",{willReadFrequently:true}).putImageData(g.getImageData(0,0,res,res),0,0);
          if(!legacy)lastLandmark=is.previewLandmark||null;
          return JSON.stringify([is.props,is.crowns,is.coastRocks,is.crys,is.fums,is.crater,is.previewLandmark]);
        }finally{Math.random=rand;BUILD_IS=previous;islandPreviewLegacy=old;merSurfaceBefore=oldSurface;merHomeReliefBefore=oldHome;merPortBefore=oldPort;merPortPreviewStage=oldStage;merHomeFloraBefore=oldFlora;}
      }
      function refresh(){
        frame=0;dirty=false;if(!root.isConnected)return;delete status.dataset.ready;ready=false;
        try{const start=performance.now();clamp();const is=islands[Number(select.value)],res=lowQuality?480:Math.min(1440,Math.max(840,Math.ceil(Math.max(canvases[0].clientWidth,canvases[1].clientWidth)*Math.min(devicePixelRatio||1,2))));
          const geometryBefore=draw(is,true,canvases[0],res),geometryAfter=draw(is,false,canvases[1],res);window.__merBiomeComparison={biome:is.b,geometryUnchanged:geometryBefore===geometryAfter,baseline:baseline.value,homeProposal:baseline.value==="current"&&!!is.home};ready=true;status.dataset.ready="1";const ms=Math.round(performance.now()-start);window.__islandInspectionStats={island:Number(select.value),zoom,resolution:res,renderMs:ms,quality:lowQuality?"interactive":"HD"};status.textContent=(lowQuality?"Aperçu léger":"Inspection HD")+" · "+read.textContent+" · "+res+" px · "+ms+" ms";
        }catch(e){status.textContent="Erreur aperçu : "+e.message;}
      }
      function schedule(interactive=false){dirty=true;lowQuality=interactive;clearTimeout(settle);if(!frame)frame=requestAnimationFrame(refresh);if(interactive)settle=setTimeout(()=>{lowQuality=false;schedule(false);},160);}
      baseline.onchange=()=>{canvases[0].parentElement.querySelector("h3").textContent=baseline.value==="current"?"Avant · rendu actuel":baseline.value==="legacy"?"Avant · 2.9.39":baseline.value==="surface"?"Avant · 2.9.50":baseline.value==="relief"?"Avant · 3.0.0":baseline.value==="port"?"Avant · 3.0.1":"Avant · 3.0.3";canvases[1].parentElement.querySelector("h3").textContent=baseline.value==="current"?"Après · finition expérimentale":"Après · 3.0.4";finish.hidden=baseline.value!=="current";schedule();};finish.onchange=()=>schedule();
      portState.onchange=()=>{schedule();};
      function setZoom(z){zoom=Math.max(1,Math.min(5,z));clamp();schedule(false);}
      button("−",()=>setZoom(zoom-.5));button("+",()=>setZoom(zoom+.5));button("Recentrer",()=>{zoom=1;px=py=0;zone.value="all";schedule();});
      range.oninput=()=>setZoom(Number(range.value));range.onchange=()=>setZoom(Number(range.value));
      zone.onchange=()=>{const v=zone.value;zoom=v==="all"?1:2.5;px=py=0;
        if(v==="north")py=-.23;if(v==="south")py=.28;if(v==="east")px=.28;if(v==="west")px=-.28;
        if(v==="landmark"&&lastLandmark){const is=islands[Number(select.value)],span=is.r*2.7+100;px=lastLandmark[0]/span;py=lastLandmark[1]/span;zoom=3;}
        schedule();
      };
      select.onchange=()=>{zoom=1;px=py=0;zone.value="all";schedule();};
      for(const cv of canvases){
        const fingers=new Map();
        cv.addEventListener("pointerdown",e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);cv.style.cursor="grabbing";});
        cv.addEventListener("pointermove",e=>{
          if(!fingers.has(e.pointerId))return;const old=fingers.get(e.pointerId),before=[...fingers.values()];fingers.set(e.pointerId,[e.clientX,e.clientY]);const after=[...fingers.values()];
          if(after.length===2){const d0=Math.hypot(before[0][0]-before[1][0],before[0][1]-before[1][1]),d1=Math.hypot(after[0][0]-after[1][0],after[0][1]-after[1][1]);if(d0>3)zoom=Math.max(1,Math.min(5,zoom*d1/d0));}
          else if(after.length===1){const w=Math.max(1,cv.clientWidth);px-=(e.clientX-old[0])/(w*zoom);py-=(e.clientY-old[1])/(w*zoom);}
          clamp();schedule(true);
        });
        const end=e=>{fingers.delete(e.pointerId);cv.style.cursor="grab";if(!fingers.size)schedule(false);};cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
        cv.addEventListener("wheel",e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.0015));},{passive:false});
      }
      button("Exporter 4K",()=>{
        if(!ready||dirty)return;
        try{const a=document.createElement("canvas"),b=document.createElement("canvas"),out=document.createElement("canvas"),is=islands[Number(select.value)];
          draw(is,true,a,1920);draw(is,false,b,1920);
          out.width=3840;out.height=2040;const g=out.getContext("2d");g.fillStyle="#142b36";g.fillRect(0,0,out.width,out.height);g.fillStyle="#fff4df";g.font="bold 44px system-ui";
          g.fillText(baseline.value==="current"?"Avant · rendu actuel":baseline.value==="legacy"?"Avant · 2.9.39":baseline.value==="surface"?"Avant · 2.9.50":baseline.value==="relief"?"Avant · 3.0.0":baseline.value==="port"?"Avant · 3.0.1":"Avant · 3.0.3",35,65);g.fillText(baseline.value==="current"?"Après · finition expérimentale":"Après · 3.0.4",1955,65);g.drawImage(a,0,100);g.drawImage(b,1920,100);
          out.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="Prototype-Mer-ile-"+select.value+"-4K.png";link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);},"image/png");
        }catch(e){status.textContent="Erreur export : "+e.message;}
      },dock);
      document.body.append(root);layout();refresh();
    }
    function openAssetLibrary(){
      if(document.getElementById("assetLibrary"))return;
      const root=document.createElement("section");root.id="assetLibrary";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;font:15px system-ui";
      const head=document.createElement("h2");head.textContent="Bibliothèque graphique";root.append(head);
      const note=document.createElement("p");note.textContent="Objets rendus par les fonctions originales du moteur, isolés du monde et de la sauvegarde.";root.append(note);
      const toolbar=document.createElement("div");toolbar.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";root.append(toolbar);
      const assets=merStudioAssets.map(([id,name,draw])=>[name,draw]);
      const select=document.createElement("select");select.setAttribute("aria-label","Objet graphique");assets.forEach(([n],i)=>{const o=document.createElement("option");o.value=i;o.textContent=n;select.append(o);});toolbar.append(select);
      const range=document.createElement("input");range.type="range";range.min="2";range.max="14";range.step=".5";range.value="6";range.setAttribute("aria-label","Échelle de l’objet");toolbar.append(range);
      const bg=document.createElement("select");["Sable","Herbe","Fond neutre","Fond sombre"].forEach((n,i)=>{const o=document.createElement("option");o.textContent=n;o.value=i;bg.append(o);});toolbar.append(bg);
      const status=document.createElement("p");root.append(status);
      const cv=document.createElement("canvas");cv.width=cv.height=960;cv.style.cssText="display:block;width:min(100%,650px);margin:auto;border-radius:12px;aspect-ratio:1";root.append(cv);
      function render(){
        const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle=["#e5cb93","#72a357","#d7cdb8","#253841"][Number(bg.value)];g.fillRect(0,0,960,960);
        const k=Number(range.value);let seed=127;const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),previous=BUILD_IS;
        g.save();try{BUILD_IS=null;g.translate(480,530);g.scale(k,k);assets[Number(select.value)][1](g,r);status.textContent=assets[Number(select.value)][0]+" · "+k+"× · rendu natif";status.dataset.ready="1";}catch(e){delete status.dataset.ready;status.textContent="Erreur de rendu : "+e.message;}finally{BUILD_IS=previous;g.restore();}
      }
      select.onchange=range.oninput=bg.onchange=render;
      const close=document.createElement("button");close.textContent="Fermer";close.style.cssText="min-height:44px;margin:12px;padding:8px 18px";close.onclick=()=>root.remove();root.append(close);
      document.body.append(root);render();
    }
    function openWorkshopDiagnostics(){
      if(document.getElementById("workshopDiagnostics"))return;
      const root=document.createElement("section");root.id="workshopDiagnostics";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;font:15px system-ui";
      const h=document.createElement("h2");h.textContent="Diagnostic de l’atelier";root.append(h);
      const result=document.createElement("pre");result.style.cssText="white-space:pre-wrap;line-height:1.6";root.append(result);
      const info={version:"2.9.41",screen:innerWidth+" × "+innerHeight,DPR:devicePixelRatio||1,islands:islands.length,canvas2D:!!document.createElement("canvas").getContext("2d"),renderer:window.__islandInspectionStats||null,saveAccess:"Lecture seule ; aucun test destructif"};
      result.textContent=JSON.stringify(info,null,2);
      const close=document.createElement("button");close.textContent="Fermer";close.style.cssText="min-height:44px;padding:8px 18px";close.onclick=()=>root.remove();root.append(close);document.body.append(root);
    }

    // Shared isolated preview panels. Each adapter calls the production renderer in its own scope.
    function openBestiaryStudio(){
      if(document.getElementById("bestiaryStudio"))return;
      const root=document.createElement("section");root.id="bestiaryStudio";root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;font:15px system-ui";
      const head=document.createElement("h2");head.textContent="Atelier du bestiaire";root.append(head);
      const note=document.createElement("p");note.textContent="Modèles natifs du jeu. Aucun monstre n'est créé dans la partie.";root.append(note);
      const row=document.createElement("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px";root.append(row);
      const entries=[...(window.__merMarineStudio?.()||[]),...(window.__merMineStudio?.()||[])];
      const select=document.createElement("select");select.setAttribute("aria-label","Créature");select.style.cssText="min-height:44px;max-width:100%";row.append(select);
      for(const [category,list] of [["Mer",entries.filter(e=>e.category==="Mer")],["Mines",entries.filter(e=>e.category==="Mines")]]){
        const group=document.createElement("optgroup");group.label=category;
        for(const e of list){const opt=document.createElement("option");opt.value=e.id;opt.textContent=e.name;group.append(opt);}if(list.length)select.append(group);
      }
      const view=document.createElement("select");view.setAttribute("aria-label","Orientation");view.style.minHeight="44px";row.append(view);
      for(const [value,name] of [["0","Profil droit"],["3.141592653589793","Profil gauche"],["1.5707963267948966","Face"],["-1.5707963267948966","Dos"]]){const opt=document.createElement("option");opt.value=value;opt.textContent=name;view.append(opt);}
      const zoom=document.createElement("input");zoom.type="range";zoom.min="1";zoom.max="3";zoom.step=".25";zoom.value="1";zoom.setAttribute("aria-label","Zoom créature");row.append(zoom);
      const status=document.createElement("p");root.append(status);
      const cv=document.createElement("canvas");cv.width=cv.height=1024;cv.style.cssText="display:block;width:min(100%,650px);margin:auto;border-radius:12px;aspect-ratio:1";const viewport=document.createElement("div");viewport.style.cssText="overflow:auto;max-width:100%;";root.append(viewport);viewport.append(cv);
      let animated=false,raf=0;const g=cv.getContext("2d");
      function draw(now=0){
        if(!root.isConnected)return;const e=entries.find(x=>x.id===select.value);delete status.dataset.ready;
        g.setTransform(1,0,0,1,0,0);const sky=g.createLinearGradient(0,0,0,cv.height);sky.addColorStop(0,e?.category==="Mer"?"#376e83":"#565d59");sky.addColorStop(1,e?.category==="Mer"?"#164358":"#282d30");g.fillStyle=sky;g.fillRect(0,0,cv.width,cv.height);
        if(!e){status.textContent="Aucun modèle disponible";return;}
        const facing=Number(view.value);g.save();
        try{g.translate(cv.width/2,cv.height/2);cv.style.width=(100*Number(zoom.value))+"%";cv.style.maxWidth="none";const scale=e.scale;g.scale(scale,scale);e.draw(g,facing,animated?now/1000:0);status.textContent=e.name+" · "+e.category+(e.category==="Mer"?" · profil latéral":" · orientation selon le modèle");status.dataset.ready="1";}
        catch(error){status.textContent="Erreur de rendu : "+error.message;}finally{g.restore();}
        if(animated)raf=requestAnimationFrame(draw);
      }
      function refresh(){cancelAnimationFrame(raf);draw(performance.now());}
      select.onchange=()=>{const e=entries.find(x=>x.id===select.value);view.options[2].disabled=view.options[3].disabled=e?.category==="Mer";if(view.selectedOptions[0]?.disabled)view.value="0";refresh();};
