

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ===== Équipements (figure de proue, ancre, lanterne) et armes au choix (canon, harpon lourd, mortier) =====
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :

  const NODE_RES = [
    "r:nacre",
    "r:resine",
    "r:givre",
    "r:obsidienne",
    "r:corail",
    "r:fulgurite",
    "r:brume",
    "r:perlen",
  ];
  const VISIBLE_NODES = [];
  function tapNode(e) {
    const z = zoomCur;
    for (const n of VISIBLE_NODES) {
      if (n.until > partie.dayT) continue;
      const sx = (n.x + lastOX) * z,
        sy = (n.y + lastOY) * z;
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > Math.max(30, 22 * z)) continue;
      if (Math.hypot(n.x - boat.x, n.y - boat.y) > 170) {
        toast.textContent = "Approche-toi pour récolter";
        toast.style.color = "#ffe9b0";
        biomeBannerT = 1.6;
        return true;
      }
      const id = NODE_RES[n.b],
        q = 1 + (Math.random() < 0.35 ? 1 : 0);
      if (!spaceFor(id, q)) {
        sayFull();
        return true;
      }
      lootRes(n.x, n.y, id, q);
      n.until = partie.dayT + DAY_LENGTH;
      audio();
      if (audioCtx) {
        tone(988, 0.08, "triangle", 0.05);
        tone(1318, 0.1, "triangle", 0.04, 0.06);
      }
      splashAt(n.x, n.y, 8, 0.7);
      return true;
    }
    return false;
  }
  const STRIKES = [];
  let strikeT = 3;
  function updateStrikes(dt) {
    const inStorm = biomeAt(boat.x, boat.y) === 5 && !foot.on && !partie.sinking && !docked();
    if (inStorm && !paused) {
      strikeT -= dt;
      if (strikeT <= 0) {
        strikeT = 3 + Math.random() * 3;
        const a = Math.atan2(boat.vy, boat.vx) + (Math.random() - 0.5) * 2.2,
          d = 60 + Math.random() * 190;
        STRIKES.n = (STRIKES.n || 0) + 1;
        STRIKES.push({
          x: boat.x + Math.cos(a) * d + (Math.random() - 0.5) * 40,
          y: boat.y + Math.sin(a) * d + (Math.random() - 0.5) * 40,
          t: 1.3,
          T: 1.3,
          r: 58,
        });
      }
    }
    for (let i = STRIKES.length - 1; i >= 0; i--) {
      const S = STRIKES[i];
      S.t -= dt;
      if (S.t > 0) continue;
      STRIKES.splice(i, 1);
      flashT = 0.3;
      flashC = "225,235,255";
      shake = Math.max(shake, 0.35);
      eshots.push({ k: "boltfx", x: S.x, y: S.y, life: 0.28, seed: Math.random() * 99 });
      if (audioCtx) {
        noise(0.9, 0.22, 400);
        tone(70, 0.8, "sine", 0.09, 0, -30);
      }
      for (let p = 0; p < 14; p++)
        particles.push({
          x: S.x,
          y: S.y,
          vx: (Math.random() - 0.5) * 160,
          vy: (Math.random() - 0.5) * 160,
          life: 0.5,
          c: "220,235,255",
          r: 3,
        });
      if (Math.hypot(boat.x - S.x, boat.y - S.y) < S.r && damageHull(12 * distMult(boat.x, boat.y))) {
        hurtT = 0.4;
        popText(boat.x, boat.y - 26, "Foudre !", "200,220,255");
        if (window.haptic) haptic("heavy");
      }
    }
  }
  function vignette(X, Y, inner, outer, rgb, alpha) {
    if (alpha < 0.01) return;
    // une seule image couvre tout l'écran : pas de raccord visible
    const half =
      Math.max(Math.hypot(X, Y), Math.hypot(W - X, Y), Math.hypot(X, H - Y), Math.hypot(W - X, H - Y)) + 2;
    const ri = Math.round((inner / half) * 50) / 50,
      ro = Math.max(ri + 0.02, Math.round((outer / half) * 50) / 50),
      key = rgb + "|" + ri + "|" + ro;
    let c = VIG[key];
    if (!c) {
      c = document.createElement("canvas");
      c.width = c.height = 192;
      const g = c.getContext("2d"),
        gr = g.createRadialGradient(96, 96, 96 * ri, 96, 96, 96 * ro);
      gr.addColorStop(0, `rgba(${rgb},0)`);
      gr.addColorStop(1, `rgba(${rgb},1)`);
      g.fillStyle = gr;
      g.fillRect(0, 0, 192, 192);
      VIG[key] = c;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(c, 1, 1, 190, 190, X - half, Y - half, half * 2, half * 2);
    ctx.restore();
  }
  function lmSolid(l) {
    if (l.sol) return l.sol;
    const rot = (pts, a) =>
      pts.map(([x, y, r]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), r]);
    const k = 1.35;
    const S = {
      arche: [
        [-58, 6, 34],
        [60, -4, 30],
      ],
      galion: rot(
        [
          [50, 0, 8],
          [-10, 0, 9],
          [-70, 0, 7],
        ],
        -0.5,
      ),
      lagon: [[0, 0, 126]],
      statue: [[0, 20, 78]],
      arbre: [[0, 0, 70]],
      pilotis: [
        [-60, -30],
        [10, -50],
        [60, 10],
        [-20, 30],
        [-80, 40],
      ].map(([x, y]) => [x * k, y * k, 26]),
      temple: [[0, 0, 100]],
      barques: [],
      navglace: [[0, 0, 104]],
      archeglace: [
        [-62, 4, 46],
        [64, -6, 42],
      ],
      baleine: [[0, 0, 100]],
      phare: [[0, 9, 98]],
      orgues: [[0, 0, 86]],
      geyser: [[0, 0, 84]],
      forge: [[0, 0, 98]],
      crane: rot(
        [
          [0, 0, 58],
          [78, 0, 28],
          [-100, 0, 24],
        ],
        0.4,
      ),
    };
    return (l.sol = S[l.id] || []);
  }
  const coastDistanceCache = new Map();
  let CDQ_N = -1;
  function coastDistQ(x, y) {
    if (CDQ_N !== islands.length || coastDistanceCache.size > 40000) {
      coastDistanceCache.clear();
      CDQ_N = islands.length;
    }
    const k = Math.round(x / 6) * 100000 + Math.round(y / 6);
    let v = coastDistanceCache.get(k);
    if (v === undefined) {
      v = coastDist(x, y);
      coastDistanceCache.set(k, v);
    }
    return v;
  }
  