

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= RELIEF DE L'ÎLE PRINCIPALE =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  const HERO_STRIDE = 30;
  const footGait = { weight: 0, angle: null };
  function advanceFootWalk(startX, startY, dt) {
    const distance = Math.hypot(foot.x - startX, foot.y - startY);
    foot.moving = distance > 0.00001;
    const heading = foot.moving ? Math.atan2(foot.y - startY, foot.x - startX) : foot.a;
    if (footGait.angle === null) footGait.angle = heading;
    const turn = Math.atan2(Math.sin(heading - footGait.angle), Math.cos(heading - footGait.angle));
    footGait.angle += Math.sign(turn) * Math.min(Math.abs(turn), 20 * dt);
    footGait.weight = foot.moving ? Math.min(1, footGait.weight + dt / .10)
                                 : Math.max(0, footGait.weight - dt / .14);
    if (foot.moving) foot.walk = ((foot.walk || 0) + distance * 2 * Math.PI / HERO_STRIDE) % (2 * Math.PI);
  }
  let lastOX = 0,
    lastOY = 0;
  let homeHarvestUntil = 0;
  let FOB = null,
    FOBk = "";
  let plantMode = null;
  let shoreMusket = null;
  let shoreTarget = null;
  let cibleAutoRive = null; // cible choisie toute seule par le tir à l'arrêt (2.6.268 : pas de poursuite)
  const {
    homePath,
    nearPath,
    homeFree,
    grassR,
    canStep,
    homeRelief,
    sun,
    updateSun,
    homeShadows,
    foot,
    ISL_SAVE,
    ensureTrees,
    treeG,
    treeSync,
    treeReplant,
    treeAlive,
    homeHarvestNotice,
    homeHarvestLine,
    treeGrow,
    surpriseRecolte,
    pickTree,
    WILD_BUSHES,
    drawSapling,
    homeIsland,
    landBtn,
    embarkBtn,
    originAction,
    canUseShoreAction,
    availableBoarding,
    availableLanding,
    onPier,
    inIsland,
    blocked,
    walkable,
    spawnGround,
    disembark,
    embark,
    footAct,
    AXE_IMPACT,
    canPlantOnFoot,
    endTreePlanting,
    selectPlantSpot,
    footStep,
    tapVillager,
    footTap,
    drawWreckSandPath,
    drawTidalWreck,
    drawTreePlantSpot,
    drawFoot,
    islSave,
    MUSKET_AIM,
    MUSKET_RECOVERY,
    musketEase,
    musketShotPose,
    beginLandMusket,
    toolCombatSwing,
    landMusketPose,
    weaponFeedback,
    updateIsleAmb,
    drawIsleAmb,
    updateIsleCreatures,
    piedPv,
    islandCreatures,
    icHitAt,
    coupLame,
    drawIsleCreatures,
    syncIsleHp,
    updateShoreMusket,
    ADVENTURER_SCALE,
    hairStage,
    groomHair,
    RAZOR_COST,
    beardStage,
    groomBeard,
    craftRazor,
    adventurerLine,
    adventurerForm,
    prestigeGlint,
    drawMarinerHat,
    drawFishingBoot,
    drawPearlShell,
    drawWornRing,
    drawWornAmulet,
    drawCarvedFloat,
    drawRodShaft,
    rodCharge,
    drawAdventurerHead,
    adventurerWalkView,
    drawQuarterCape,
  } = (() => {
    // paliers (collines), escaliers, falaises au bord de l'herbe — positions relatives au centre de l'île
    const HILLS = []; // relief retiré à la demande (île plate) ; à réutiliser pour les îles volcaniques ou rocheuses
    const CLEARING = { x: 80, y: 85, r: 34 }; // clairière libre pour planter
    const STAIRS = [].map(([hi, a]) => {
      const H = HILLS[hi],
        r = hillR(H, a),
        c = Math.cos(a),
        sn = Math.sin(a);
      return {
        hi,
        a,
        lo: { x: H.x + c * (r + 8), y: H.y + sn * (r + 8) },
        up: { x: H.x + c * (r - 8), y: H.y + sn * (r - 8) },
        mx: H.x + c * r,
        my: H.y + sn * r,
      };
    });
    const CLIFF_SEC = [];
    const HOME_PATH = [
      [-150, 62],
      [-105, 52],
      [-55, 46],
      [0, 40],
      [60, 30],
      [120, 12],
      [200, 2],
    ];
    function homePath(c, cx, cy) {
      const P = HOME_PATH;
      c.lineCap = "round";
      c.lineJoin = "round";
      for (const [w, col] of [
        [10, "rgba(150,110,60,.45)"],
        [6, "rgba(214,180,120,.9)"],
      ]) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        P.forEach((p, i) => {
          const x = cx + p[0],
            y = cy + p[1];
          if (!i) c.moveTo(x, y);
          else {
            const q = P[i - 1];
            c.quadraticCurveTo(cx + q[0], cy + q[1], (cx + q[0] + x) / 2, (cy + q[1] + y) / 2);
          }
        });
        c.lineTo(cx + P[P.length - 1][0], cy + P[P.length - 1][1]);
        c.stroke();
      }
      c.fillStyle = "rgba(120,85,45,.45)";
      for (let i = 1; i < P.length - 1; i++) {
        const [px, py] = P[i];
        c.beginPath();
        c.ellipse(cx + px + 2, cy + py, 1.3, 0.9, 0, 0, 7);
        c.ellipse(cx + px - 3, cy + py + 2, 1.2, 0.8, 0, 0, 7);
        c.fill();
      }
    }
    function nearPath(dx, dy) {
      for (let i = 1; i < HOME_PATH.length; i++) {
        const a = HOME_PATH[i - 1],
          b = HOME_PATH[i];
        if (distSeg(dx, dy, a[0], a[1], b[0], b[1]) < 14) return true;
      }
      return false;
    }
    function homeFree(dx, dy, m) {
      if (nearPath(dx, dy)) return false;
      const x = HOME.x + dx,
        y = HOME.y + dy;
      if (dansPlaineCentre(x, y, m)) return false; // la plaine du flamboyant reste dégagée
      if (Math.hypot(dx - CLEARING.x, dy - CLEARING.y) < CLEARING.r + m) return false;
      if (footObstacles(true).some(([ox2, oy2, r]) => Math.hypot(x - ox2, y - oy2) < r + m)) return false;
      for (const v of [village.nets, village.light, village.yard, ...village.flags])
        if (Math.hypot(x - v.x, y - v.y) < 10 + m) return false;
      if (Math.abs(x - MARKET.x - 8) < 56 + m && Math.abs(y - MARKET.y) < 88 + m) return false;
      if (Math.abs(dy) < 20 && dx > HOME.r * 0.6) return false;
      for (const S of STAIRS) if (Math.hypot(dx - S.mx, dy - S.my) < 14 + m) return false;
      return true;
    }
    function hillR(H, a) {
      return H.R * (1 + 0.07 * Math.sin(3 * a + H.ph) + 0.04 * Math.sin(5 * a + H.ph * 2));
    }
    function inHill(H, dx, dy) {
      return Math.hypot(dx - H.x, dy - H.y) < hillR(H, Math.atan2(dy - H.y, dx - H.x));
    }
    function hillLvl(x, y) {
      const dx = x - HOME.x,
        dy = y - HOME.y;
      let l = 0;
      for (const H of HILLS) if (inHill(H, dx, dy)) l++;
      return l;
    }
    function grassR(is, a) {
      return radiusAt(is, a) * 0.78 + Math.sin(a * 5 + is.x) * 4;
    }
    function inSec(a) {
      a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      return CLIFF_SEC.some(([a0, a1]) => a >= a0 && a <= a1);
    }
    function onStair(x, y) {
      const dx = x - HOME.x,
        dy = y - HOME.y;
      return STAIRS.some((S) => distSeg(dx, dy, S.lo.x, S.lo.y, S.up.x, S.up.y) < 7);
    }
    // peut-on passer de (ox,oy) à (nx,ny) ? (paliers seulement par les escaliers, falaises infranchissables)
    function canStep(is, ox, oy, nx, ny) {
      if (is.b === 1 && !inIsland(is, nx, ny, 0.92) && !mayWade()) {
        const from = wadingProgress(is, ox, oy),
          to = wadingProgress(is, nx, ny);
        return Number.isFinite(from) && Number.isFinite(to) && to < from;
      }
      if (is === STARTER_WRECK && !memoryAtLowTide()) {
        const P = wreckAccessPoint(),
          to = Math.hypot(nx - P.x, ny - P.y);
        if (to < 20 && to <= Math.hypot(ox - P.x, oy - P.y)) return false;
      }
      if (!is.home) return true;
      if (hillLvl(ox, oy) !== hillLvl(nx, ny) && !onStair(ox, oy) && !onStair(nx, ny)) return false;
      const ao = Math.atan2(oy - HOME.y, ox - HOME.x),
        an = Math.atan2(ny - HOME.y, nx - HOME.x);
      if (
        (inSec(ao) || inSec(an)) &&
        Math.hypot(ox - HOME.x, oy - HOME.y) < grassR(is, ao) !==
          Math.hypot(nx - HOME.x, ny - HOME.y) < grassR(is, an)
      )
        return false;
      return true;
    }

    // falaises entre l'herbe et la plage (dessinées sous l'herbe)

    // paliers, escaliers et sentiers (dessinés sur l'herbe)
    function homeRelief(c, is, cx, cy) {
      {
        const g = c.createRadialGradient(
          cx + CLEARING.x,
          cy + CLEARING.y,
          4,
          cx + CLEARING.x,
          cy + CLEARING.y,
          CLEARING.r,
        );
        g.addColorStop(0, "rgba(170,220,120,.55)");
        g.addColorStop(0.8, "rgba(160,210,110,.4)");
        g.addColorStop(1, "rgba(160,210,110,0)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(cx + CLEARING.x, cy + CLEARING.y, CLEARING.r, 0, 7);
        c.fill();
      }
    }
    // trajet automatique : passer par les escaliers pour changer de palier
    function routeTo(g) {
      if (!foot.is.home) return g;
      const lf = hillLvl(foot.x, foot.y),
        lg = hillLvl(g.x, g.y);
      if (lf === lg) return g;
      const up = lg > lf,
        cand = STAIRS.filter((S) => S.hi === (up ? lf : lf - 1));
      if (!cand.length) return g;
      const P = (S) => {
          const a = up ? S.lo : S.up;
          return { x: HOME.x + a.x, y: HOME.y + a.y };
        },
        Q = (S) => {
          const a = up ? S.up : S.lo;
          return { x: HOME.x + a.x, y: HOME.y + a.y };
        };
      let best = cand[0],
        bd = 1e9;
      for (const S of cand) {
        const a = P(S),
          d = Math.hypot(a.x - foot.x, a.y - foot.y) + Math.hypot(a.x - g.x, a.y - g.y) * 0.5;
        if (d < bd) {
          bd = d;
          best = S;
        }
      }
      const a = P(best);
      if (onStair(foot.x, foot.y) || Math.hypot(a.x - foot.x, a.y - foot.y) < 3) return Q(best);
      return a;
    }
    // ombres qui tournent avec le soleil
    const sun = { x: 0, y: 0.5, a: 0.2 };
    function updateSun() {
      const p = (partie.dayT % DAY_LENGTH) / DAY_LENGTH,
        n1 = nightB()[1];
      const u = p < n1 ? p / n1 : p > 0.97 ? 0 : 1;
      sun.x = (2 * u - 1) * 1.1;
      sun.y = 0.35 + (1 - Math.sin(Math.PI * Math.max(0, Math.min(1, u)))) * 0.45;
      sun.a = 0.26 * (1 - darkness());
    }
    function homeShadows(X, Y) {
      // Cabane retirée, plus d'ombre
      return;
    }
    // ================= À PIED SUR LES ÎLES =================
    // Débarquer, marcher, couper des arbres, cueillir, planter des pousses, ramasser au sol
    const foot = {
      on: false,
      is: null,
      x: 0,
      y: 0,
      a: 0,
      walk: 0,
      swing: 0,
      axeStroke: null,
      goal: null,
      land: { x: 0, y: 0 },
    };
    const ISL_SAVE = {},
      PRINTS = [];
    const TREE_REGROW = 1200; // 2 jours
    function ensureTrees(is) {
      if (is.trees || !is.crowns) return;
      const h = is.size / 2,
        sv = ISL_SAVE[islands.indexOf(is)];
      is.trees = is.crowns.map(([lx, ly, s0, , , bx = lx, by = ly, , jungle], i) => {
        // Les anciennes plantations hors de l’île principale n’avaient que la position au sol.
        const tr = {
          x: is.x - h + lx,
          y: is.y - h + ly,
          bx: is.x - h + bx,
          by: is.y - h + by,
          s0,
          v: i % 4,
          j: jungle || is.b === 1 ? 1 : 0,
          biome: is.b,
          home: !!is.home,
          hp: TREE_HP,
          hitT: 0,
          cut: 0,
          pt: 0,
          ripeAt: 0,
          growT: FRUIT_T,
          shk: 0,
          fall: 0,
          ancient: arbreAncien(islands.indexOf(is), i),
        };
        if (tr.ancient) tr.s0 *= REGLAGES.recolte.arbreAncienTaille;
        // île principale : quelques autres espèces, par zone (penchés sur la plage ; éventails et bananiers
        // dans la jungle). Tirage fixe par arbre, pour qu'un arbre garde toujours la même espèce.
        if (is.home && !tr.ancient) {
          const E = REGLAGES.decor.ilePrincipale.especes,
            q = Math.sin(i * 12.9898 + 78.233) * 43758.5453,
            u = q - Math.floor(q);
          if (!tr.j && u < E.penches) {
            tr.esp = "penche";
            tr.dir = tr.bx < is.x ? -1 : 1; // penché vers la mer
          } else if (tr.j) {
            const q2 = Math.sin(i * 7.131 + 3.17) * 43758.5453,
              u2 = q2 - Math.floor(q2);
            if (u2 < E.eventails) tr.esp = "eventail";
            else if (u2 < E.eventails + E.bananiers) tr.esp = "bananier";
          }
        }
        treeSync(tr);
        return tr;
      });
      // Aucun arbre juste au-dessus du réveil sur la plage (le radeau échoué) — on l'écarte un peu, sans le supprimer
      if (is.home && !ensureTrees.busy) {
        ensureTrees.busy = true;
        try {
          const P = findOriginBeach(),
            pts = [P, P.wake, P.salvage];
          for (const tr of is.trees) {
            for (const q of pts) {
              const d = Math.min(Math.hypot(tr.bx - q.x, tr.by - q.y), Math.hypot(tr.x - q.x, tr.y - q.y));
              if (d < 50) {
                const a =
                    Math.atan2(tr.by - is.y, tr.bx - is.x) +
                    (Math.atan2(tr.by - q.y, tr.bx - q.x) > Math.atan2(q.y - is.y, q.x - is.x)
                      ? 0.12
                      : -0.12),
                  rr = Math.hypot(tr.bx - is.x, tr.by - is.y) * 0.92,
                  nx = is.x + Math.cos(a) * rr,
                  ny = is.y + Math.sin(a) * rr,
                  dx = nx - tr.bx,
                  dy = ny - tr.by;
                tr.bx += dx;
                tr.by += dy;
                tr.x += dx;
                tr.y += dy;
                treeSync(tr);
              }
            }
          }
        } catch (e) {
          softErr(e);
        }
        ensureTrees.busy = false;
      }
      if (sv) {
        (sv.c || []).forEach(([k, c, r, pt, uprooted]) => {
          if (is.trees[k]) {
            is.trees[k].uprooted = !!uprooted;
            is.trees[k].cut = c;
            is.trees[k].ripeAt = r;
            is.trees[k].pt = pt || 0;
            is.trees[k].hitT = -1e9;
            treeSync(is.trees[k]);
          }
        });
        is.planted = (sv.p || []).map(([x, y, at, r]) => ({ x, y, at, ripeAt: r }));
      }
    }
    const TREE_HP = 5; // coups de hache par arbre
    // Les arbres poussent en 3 stades (pousse, jeune, adulte) en 1 jour ; bois 1 / 2 / 4
    const TREE_STG_HP = [1, 3, 5],
      TREE_STG_WOOD = [1, 2, 4],
      TREE_STG_NAME = ["Pousse", "Jeune arbre", "Arbre adulte"];
    // Arbre ancien : choisi une fois pour toutes selon l'île et la place de l'arbre (rien à sauvegarder)
    function arbreAncien(ile, rang) {
      const h = (Math.imul(ile + 1, 2654435761) ^ Math.imul(rang + 1, 40503)) >>> 0;
      return h % REGLAGES.recolte.arbreAncienUnSur === 0;
    }
    function treeG(tr) {
      const duree = tr.ancient ? REGLAGES.recolte.croissanceArbreAncienJours * DAY_LENGTH : DAY_LENGTH;
      return tr.pt ? Math.max(0, Math.min(1, (partie.dayT - tr.pt) / duree)) : 1;
    }
    // Petite surprise en récoltant (arbre abattu, rocher de la mine)
    function surpriseRecolte(x, y, donner = (id, n, px, py) => lootRes(px, py, id, n)) {
      if (Math.random() * REGLAGES.recolte.surpriseUnSur >= 1) return false;
      const r = (Math.random() * 4) | 0;
      if (r === 0) {
        donner("r:oeuf", 2, x, y - 18);
        popText(x, y - 40, "Un nid !", "255,236,170");
      } else if (r === 1) {
        donner("r:appat1", 3, x, y - 18);
        popText(x, y - 40, "Des vers pour la pêche !", "255,236,170");
      } else if (r === 2) {
        const g = 15 + ((Math.random() * 26) | 0);
        partie.gold += g;
        showGold();
        popText(x, y - 40, "Une petite bourse : +" + g + " or", "255,215,94");
      } else {
        const graines = ["r:gfruit", "r:gfleur", "r:gherbe"];
        for (let k = 0; k < 2; k++) donner(graines[(Math.random() * 3) | 0], 1, x, y - 18 - k * 8);
        popText(x, y - 40, "Des graines !", "255,236,170");
      }
      if (audioCtx) tone(880, 0.1, "triangle", 0.05);
      return true;
    }
    function treeStage(tr) {
      const g = treeG(tr);
      return g < 0.4 ? 0 : g < 1 ? 1 : 2;
    }
    function treeSync(tr) {
      const g = treeG(tr),
        k = tr.s0 * (tr.j ? 1.1 : 1) * (0.45 + 0.55 * g);
      tr.x = tr.bx + stBend(tr.v, tr.j) * k;
      tr.y = tr.by - (g < 0.4 ? 0 : (tr.j ? 50 : 40) * k);
    }
    function treeReplant(tr, at) {
      tr.cut = 0;
      tr.pt = at || partie.dayT || 0.001;
      tr.hp = TREE_STG_HP[0];
      tr.hitT = -1e9;
      tr.ripeAt = 0;
      treeSync(tr);
    }
    function treeAlive(tr) {
      if (tr.cut) {
        const age = partie.dayT - tr.cut;
        if (age < 0) tr.cut = partie.dayT || 0.001; // souche : la Garde forestière replante sur l'île principale ; ailleurs une pousse repart seule
      } // Une souche ne repart plus seule, il faut replanter une graine
      if (!tr.cut) {
        const mx = TREE_STG_HP[treeStage(tr)];
        if (tr.hp > mx || (tr.hp < mx && gameTime - tr.hitT > 10)) tr.hp = mx;
      }
      return !tr.cut;
    }
    // Bilan de collecte limité à l'île principale, sans modifier les objets sauvés.
    const homeHarvestSummary = { wood: 0, fruit: 0, stone: 0, other: 0 };

    function homeHarvestNotice(id, n) {
      if (!foot.on || !foot.is?.home || !n) return;
      const k = id === "r:bois" ? "wood" : id === "r:fruit" ? "fruit" : id === "r:pierre" ? "stone" : "other";
      homeHarvestSummary[k] += n;
      homeHarvestUntil = partie.dayT + 8;
    }
    function homeHarvestLine() {
      return [
        ["bois", homeHarvestSummary.wood],
        ["fruits", homeHarvestSummary.fruit],
        ["pierres", homeHarvestSummary.stone],
        ["divers", homeHarvestSummary.other],
      ]
        .filter((x) => x[1] > 0)
        .map((x) => x[1] + " " + x[0])
        .join(" · ");
    }
    function homeTreeRegrowth(tr) {
      if (!tr.cut) return TREE_STG_NAME[treeStage(tr)];
      const remaining = Math.max(0, DAY_LENGTH - (partie.dayT - tr.cut));
      return (
        "Repousse dans " +
        Math.ceil(remaining / DAY_LENGTH) +
        " jour" +
        (remaining > DAY_LENGTH ? "s" : "") +
        " de jeu"
      );
    }
    function treeGrow(tr) {
      return tr.ripeAt ? Math.max(0, Math.min(1, 1 - (tr.ripeAt - partie.dayT) / (tr.growT || FRUIT_T))) : 1;
    }
    function pickTree(tr) {
      const g = fruitT();
      tr.growT = g;
      tr.ripeAt = partie.dayT + g;
    }
    function drawBerryBush(x, y, s, ripe, seed, g = ctx) {
      g.fillStyle = "rgba(0,25,10,.25)";
      g.beginPath();
      g.ellipse(x + 2, y + 3, 11 * s, 6 * s, 0, 0, 7);
      g.fill();
      const B = [
        [0, -2, 8],
        [-6, 0, 6],
        [6, 0, 6],
        [-3, -6, 5.5],
        [4, -6, 5.5],
      ];
      g.fillStyle = "#1e3a1c";
      g.beginPath();
      for (const [dx, dy, r] of B) {
        g.moveTo(x + dx * s + (r + 1.2) * s, y + dy * s);
        g.arc(x + dx * s, y + dy * s, (r + 1.2) * s, 0, 7);
      }
      g.fill(); // Contour du buisson
      const bushLight=g.createLinearGradient(x,y-12*s,x,y+7*s);bushLight.addColorStop(0,"#83ad55");bushLight.addColorStop(.48,"#4d843d");bushLight.addColorStop(1,"#244d2d");g.fillStyle=bushLight;
      g.beginPath();
      for (const [dx, dy, r] of B) {
        g.moveTo(x + dx * s + r * s, y + dy * s);
        g.arc(x + dx * s, y + dy * s, r * s, 0, 7);
      }
      g.fill();
      g.fillStyle = "rgba(167,204,107,.42)";
      g.beginPath();
      for (const [dx, dy, r] of B) {
        g.moveTo(x + dx * s - 1 * s + r * 0.6 * s, y + dy * s - 1.4 * s);
        g.arc(x + dx * s - 1 * s, y + dy * s - 1.4 * s, r * 0.6 * s, 0, 7);
      }
      g.fill();
      if (ripe) {
        g.fillStyle = "#d63a4a";
        g.beginPath();
        for (let k = 0; k < 7; k++) {
          const a = k * 2.4 + seed,
            r = (3 + ((k * 37 + seed) % 5)) * s;
          g.moveTo(x + Math.cos(a) * r + 1.6 * s, y - 3 * s + Math.sin(a) * r * 0.7);
          g.arc(x + Math.cos(a) * r, y - 3 * s + Math.sin(a) * r * 0.7, 1.6 * s, 0, 7);
        }
        g.fill();
        g.fillStyle = "rgba(255,255,255,.7)";
        g.beginPath();
        for (let k = 0; k < 7; k++) {
          const a = k * 2.4 + seed,
            r = (3 + ((k * 37 + seed) % 5)) * s;
          g.moveTo(x + Math.cos(a) * r - 0.4 * s + 0.5 * s, y - 3.5 * s + Math.sin(a) * r * 0.7);
          g.arc(x + Math.cos(a) * r - 0.4 * s, y - 3.5 * s + Math.sin(a) * r * 0.7, 0.5 * s, 0, 7);
        }
        g.fill();
      }
    }
    const WILD_BUSHES = [
      [-154, 28],
      [-122, 88],
      [-76, 95],
      [30, 140], // (était dans le cercle du feu de camp)
      [-64, -91], // entre la mine et le poulailler (était posé sur l'échoppe)
      [-135, -68],
    ].map(([dx, dy], i) => ({
      x: HOME.x + dx,
      y: HOME.y + dy,
      s: 1.12 + (i % 3) * 0.11,
      ripeAt: 0,
    }));
    function drawWildBush(b, ox, oy) {
      const x = b.x + ox,
        y = b.y + oy,
        s = b.s;
      ctx.save();
      ctx.strokeStyle = "#76563a";
      ctx.lineWidth = 1.6 * s;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 4 * s, y + 2 * s);
      ctx.lineTo(x - 1 * s, y - 9 * s);
      ctx.moveTo(x + 5 * s, y + 2 * s);
      ctx.lineTo(x + 2 * s, y - 8 * s);
      ctx.stroke();
      drawBerryBush(x, y - 6 * s, s, b.ripeAt <= partie.dayT, b.x);
      ctx.restore();
    }
    function drawSapling(x, y, s, g = ctx) {
      g.fillStyle = "rgba(0,25,10,.22)";
      g.beginPath();
      g.ellipse(x + 1.5, y + 2, 6 * s, 3.5 * s, 0, 0, 7);
      g.fill();
      g.fillStyle = "#8a6a48";
      g.beginPath();
      g.ellipse(x, y + 1, 4.5 * s, 2.4 * s, 0, 0, 7);
      g.fill();
      g.strokeStyle = "#5f8f34";
      g.lineWidth = 1.4 * s;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x, y + 1);
      g.lineTo(x, y - 4 * s);
      g.stroke();
      g.fillStyle = "#6fb34a";
      g.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + 0.6;
        g.moveTo(x, y - 4 * s);
        g.ellipse(x + Math.cos(a) * 4 * s, y - 4 * s + Math.sin(a) * 2.4 * s, 4.2 * s, 1.7 * s, a, 0, 7);
      }
      g.fill();
      g.fillStyle = "#8fd060";
      g.beginPath();
      g.arc(x, y - 4.5 * s, 1.4 * s, 0, 7);
      g.fill();
    }
    // Pour l'instant : seulement l'île principale (au ponton, ou bateau arrêté près de sa plage)
    function homeIsland() {
      return islands.find((i) => i.home);
    }
    function landIsland() {
      if (foot.on || Math.hypot(boat.vx, boat.vy) > 18 || partie.sinking || fish.mode !== "idle") return null;
      const is = homeIsland();
      if (docked()) return is;
      // On peut débarquer sur toutes les îles (une fois dessinées), pour y collecter
      let best = null,
        bd = 80;
      for (const q of islands) {
        if (!q.home && (!q.sprite || q.gen || !q.crowns)) continue;
        if (Math.abs(boat.x - q.x) > q.size || Math.abs(boat.y - q.y) > q.size) continue;
        const d =
          Math.hypot(boat.x - q.x, boat.y - q.y) - radiusAt(q, Math.atan2(boat.y - q.y, boat.x - q.x));
        if (d < bd) {
          bd = d;
          best = q;
        }
      }
      return best;
    }
    const landBtn = document.getElementById("landBtn"),
      embarkBtn = document.getElementById("embarkBtn");
    const BOARDING_RANGE = 30;
    const originAction = document.createElement("button");
    originAction.type = "button";
    originAction.id = "originAction";
    originAction.className = "shore-action";
    originAction.hidden = true;
    document.body.append(originAction);
    originAction.addEventListener("pointerdown", (event) => event.stopPropagation());
    originAction.addEventListener("click", () => {
      if (!originNeedsRaft() || !canUseShoreAction() || !foot.on || !foot.is?.home) return;
      const point = originDockBroken()?originDockPoint():originRaftPoint();
      if (Math.hypot(foot.x - point.x, foot.y - point.y) > 44) {
        foot.goal = { k: "originRaft", ...point };
        return;
      }
      openOriginRepair();
    });
    function canUseShoreAction() {
      return (
        !wreckVisit.active &&
        !paused &&
        !window.TITLE_ON &&
        !mine.on &&
        !placing &&
        !decoMode &&
        !(touch && touch.moved)
      );
    }
    function availableBoarding() {
      return (
        !originNeedsRaft() &&
        canUseShoreAction() &&
        foot.on &&
        fish.mode === "idle" &&
        Math.hypot(foot.x - foot.land.x, foot.y - foot.land.y) < BOARDING_RANGE
      );
    }
    embarkBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    embarkBtn.addEventListener("click", () => {
      if (!availableBoarding()) return;
      touch = null;
      embarkBtn.hidden = true;
      audio();
      embark();
    });
    function availableLanding() {
      return canUseShoreAction() ? landIsland() : null;
    }
    landBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    landBtn.addEventListener("click", () => {
      const island = availableLanding();
      if (!island) return;
      touch = null;
      boatMenu = false;
      landBtn.hidden = true;
      audio();
      if (island.home && docked()) wantCard("port");
      disembark(island);
    });
    function onPier(x, y) {
      if(originDockBroken())return false;
      return x > HOME.x + HOME.r * 0.75 && x < DOCK.x - 4 && Math.abs(y - HOME.y) < 8;
    }
    