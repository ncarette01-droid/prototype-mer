
  function hullDef() {
    return HULLS[Math.max(0, Math.min(4, boatParts.coque - 1))];
  }
  const {
    EQUIP,
    ownedWeapons,
    EQ_INFO,
    EQ_COST,
    WP_INFO,
    costParts,
    payCost,
    ANCHOR,
    mortarShells,
    NODES,
    TROPHY_NAME,
    TROPH,
    addTrophy,
    trophyName,
    drawNodes,
    hordeKill,
    BOSS,
    bossKill,
    updateHordeBoss,
    drawLairs,
    drawStrikes,
    glowSprite,
    causticPat,
    drawBeams,
    LM_DEF,
    LM_GOLD,
    LM_TITLE,
    landmarks,
    lmPct,
    lmHint,
    lmInit,
    updateLandmarks,
    drawLandmarksLM,
    drawLandmarks,
    drawCoastRocks,
    drawCoastIdentity,
    drawIslandLife,
    drawSeaLife,
    drawSea,
    turretLocalX,
    hullPath,
    drawRaftMemory,
    drawBoat,
  } = (() => {
    const EQUIP = { proue: 0, ancre: 0, lanterne: 0 };
    const ownedWeapons = { canon: true, harpon: false, mortier: false };
    const EQ_INFO = {
      proue: {
        name: "Figure de proue",
        eff: (l) =>
          l
            ? "Éperonnage " +
              Math.round((0.6 + 0.4 * l) * 100) +
              " % des dégâts de l’arme · chocs −" +
              25 * l +
              " %"
            : "Aucun effet",
      },
      ancre: {
        name: "Ancre",
        eff: (l) => (l ? "Bouton Ancre (arrêt net) · vent et dérive −" + 25 * l + " %" : "Aucun effet"),
      },
      lanterne: {
        name: "Lanterne",
        eff: (l) => (l ? "Halo +" + 35 * l + " % la nuit, dans la brume et les abysses" : "Aucun effet"),
      },
    };
    const EQ_COST = {
      proue: [
        { g: 250, bo: 8, tr: { 5: 2 } },
        { g: 700, ob: 4, gi: 4, tr: { 9: 2 } },
        { g: 1600, fu: 5, cr: 6, tr: { 20: 2 } },
      ],
      ancre: [
        { g: 200, fe: 3, tr: { 1: 2 } },
        { g: 600, re: 6, tr: { 2: 2 } },
        { g: 1400, fu: 4, tr: { 23: 2 } },
      ],
      lanterne: [
        { g: 150, na: 4, tr: { 0: 3 } },
        { g: 550, bm: 3, tr: { 24: 1 } },
        { g: 1300, pn: 3, tr: { 25: 2 } },
      ],
    };
    const WP_INFO = {
      canon: { name: "Canon", desc: "Équilibré : rafales de 2 boulets, portée moyenne." },
      harpon: {
        name: "Harpon lourd",
        desc: "Tir lent mais très puissant : traverse jusqu’à 3 monstres et les ralentit.",
        cost: { g: 900, fe: 6, tr: { 9: 1 } },
      },
      mortier: {
        name: "Mortier",
        desc: "Tir en cloche qui explose en zone : idéal contre les bancs et les hordes.",
        cost: { g: 1100, ob: 6, tr: { 11: 2 } },
      },
    };
    function costParts(c) {
      if (freePurchases()) return { ok: true, txt: "Gratuit en bêta" };
      const parts = c.g ? [c.g + " or"] : [];
      let ok = partie.gold >= (c.g || 0);
      for (const r in RESOURCE_KEYS)
        if (c[r]) {
          const have = resCount(RESOURCE_KEYS[r]),
            nm = RESOURCES[RESOURCE_KEYS[r]].name.toLowerCase();
          parts.push(c[r] + " " + nm + " (" + have + ")");
          if (have < c[r]) ok = false;
        }
      if (c.tr)
        for (const k in c.tr) {
          const have = TROPH[k] || 0;
          parts.push(c.tr[k] + " × " + (trophyName(k) || "trophée").toLowerCase() + " (" + have + ")");
          if (have < c.tr[k]) ok = false;
        }
      return { ok, txt: "Coût : " + parts.join(" · ") };
    }
    function payCost(c) {
      if (freePurchases()) return;
      partie.gold -= c.g;
      for (const r in RESOURCE_KEYS) if (c[r]) removeRes(RESOURCE_KEYS[r], c[r]);
      if (c.tr) for (const k in c.tr) TROPH[k] = Math.max(0, (TROPH[k] || 0) - c.tr[k]);
      showGold();
    }
    const ANCHOR = { on: false };
    const mortarShells = [];
    // ===== Ressources des mers, points de récolte et trophées =====

    const NODES = [];
    for (let b = 0; b < 8; b++) {
      const arr = [];
      placeIn(b, arr, b < 4 ? 32 : 44, 60, (x, y) => ({ x, y, b, until: 0, ph: seededRandom() * 7 }));
      NODES.push(...arr);
    }
    // Garder les indices d’origine pour lire les délais de réapparition des anciennes sauvegardes.

    const biomeNodeCount = Array(8).fill(0);
    for (const n of NODES) {
      if (biomeNodeCount[n.b] >= (n.b < 4 ? 18 : 25)) continue;
      if (VISIBLE_NODES.some((other) => Math.hypot(n.x - other.x, n.y - other.y) < 460)) continue;
      VISIBLE_NODES.push(n);
      biomeNodeCount[n.b]++;
    }
    const TROPHY_NAME = [
      "Filament de méduse",
      "Écaille de tortue",
      "Défense de morse",
      "Croc de magma",
      "Dent de barracuda",
      "Dent de requin",
      "Écaille argentée",
      "Cuir de crocodile",
      "Fourrure de phoque",
      "Corne de narval",
      "Braise de salamandre",
      "Pince de lave",
      "Médaillon fantôme",
      "Écaille lunaire",
      "Croc d’hydre",
      "Aileron d’orage",
      "Pince de crabe",
      "Peau d’anguille",
      "Encre de poulpe",
      "Ventouse de sangsue",
      "Aileron spectral",
      "Écaille de cendres",
      "Épine venimeuse",
      "Plume d’orage",
      "Lanterne noyée",
      "Leurre lumineux",
    ];
    let TROPH = {};
    function addTrophy(k, n) {
      TROPH[k] = (TROPH[k] || 0) + (n || 1);
    }
    function trophyName(k) {
      return k.startsWith("boss") ? "Trophée de boss · " + BIOME_NAME[+k.slice(4)] : TROPHY_NAME[+k];
    }
    function drawNodes(ox, oy) {
      for (const n of VISIBLE_NODES) {
        if (n.until > partie.dayT) continue;
        const X = n.x + ox,
          Y = n.y + oy;
        if (X < -40 || Y < -40 || X > W + 40 || Y > H + 40) continue;
        const bob = Math.sin(gameTime * 2 + n.ph) * 2;
        ctx.save();
        ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.2 * Math.sin(gameTime * 2 + n.ph)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(X, Y + 6, 15, 6, 0, 0, 7);
        ctx.stroke();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.55 + 0.3 * Math.sin(gameTime * 3 + n.ph);
        ctx.drawImage(softDot(RESOURCES[NODE_RES[n.b]].c), X - 18, Y - 18 + bob, 36, 36);
        ctx.restore();
        drawResIcon(ctx, X, Y + bob, 0.9, NODE_RES[n.b]);
        if (Math.sin(gameTime * 1.7 + n.ph * 3) > 0.96) {
          ctx.fillStyle = "#fff";
          ctx.font = "900 10px Nunito,system-ui";
          ctx.textAlign = "center";
          ctx.fillText("✦", X + 9, Y - 9 + bob);
        }
      }
    }

    // ===== Hordes annoncées et boss de mer =====
    const HORDE = { t: 420, active: null, warn: 0, id: 0 };
    function hordeKill(s) {
      if (HORDE.active && s.horde === HORDE.active.id) HORDE.active.dead++;
    }
    // repaires de boss : un par mer, toujours au même endroit
    const BOSS_TYPE = [5, 7, 9, 3, 18, 23, 24, 25],
      BOSS = { done: {}, lairs: [], alive: null };
    (function () {
      const R = lmRng(90731);
      for (let b = 0; b < BIOME_COUNT; b++) {
        const lo = b === 0 ? PREDATOR_SEA + HOME.r + 30 : BIOME_R[b - 1] + 400,
          hi = b === 0 ? BIOME_R[0] - 70 : b < BIOME_R.length ? BIOME_R[b] - 400 : WORLD * 1.3;
        let best = null;
        for (let k = 0; k < 900 && !best; k++) {
          const a = -Math.PI / 2 + (R() * Math.PI) / 2,
            dd = lo + R() * (hi - lo),
            x = HOME.x + Math.cos(a) * dd,
            y = HOME.y + Math.sin(a) * dd;
          if (
            x < 400 ||
            y < 400 ||
            x > WORLD - 400 ||
            y > WORLD - 400 ||
            biomeAt(x, y) !== b ||
            coastDistExact(x, y) < 300
          )
            continue;
          best = { x, y };
        }
        if (best) BOSS.lairs.push({ b, x: best.x, y: best.y });
      }
      // Déplace uniquement le premier repaire et conserve les positions des autres boss.
      const sharkLair = BOSS.lairs.find((l) => l.b === 0),
        offshore = lmRng(28079);
      for (let k = 0; k < 900; k++) {
        const a = -Math.PI / 2 + (offshore() * Math.PI) / 2,
          d = 3500 + offshore() * 450;
        const x = HOME.x + Math.cos(a) * d,
          y = HOME.y + Math.sin(a) * d;
        if (
          coastDistExact(x, y) < 440 ||
          wreckShelterAt(x, y) ||
          BOSS.lairs.some((l) => l.b !== 0 && Math.hypot(l.x - x, l.y - y) < 1000)
        )
          continue;
        if (sharkLair) Object.assign(sharkLair, { x, y });
        else BOSS.lairs.unshift({ b: 0, x, y });
        break;
      }
    })();
    function bossKill(s) {
      const b = s.boss;
      BOSS.done[b] = 1;
      BOSS.alive = null;
      const h = s.segs[0];
      addTrophy("boss" + b);
      lootRes(h.x, h.y, NODE_RES[b], 5);
      for (let k = 0; k < 2; k++)
        chests.push({ x: h.x + (k ? 30 : -30), y: h.y, r: 4, ph: Math.random() * 7, keep: true });
      partie.gold += 150 * (b + 1);
      showGold();
      victory("BOSS VAINCU", SEA_MONSTER_TYPES[s.type].name + " · " + BIOME_NAME[biomeAt(s.hx, s.hy)]);
      splashAt(h.x, h.y, 36, 1.6);
      shake = Math.max(shake, 0.4);
      if (window.haptic) haptic("success");
    }
    function updateHordeBoss(dt) {
      // Boss : on entre dans le repaire → il surgit
      if (!foot.on && !partie.sinking && !BOSS.alive && encounterTier(boat.x, boat.y) >= 2) {
        for (const L of BOSS.lairs) {
          if (BOSS.done[L.b]) continue;
          if (Math.hypot(L.x - boat.x, L.y - boat.y) < (L.b === 0 ? 260 : 620)) {
            const ty = BOSS_TYPE[L.b],
              M = SEA_MONSTER_TYPES[ty],
              a = Math.atan2(boat.y - L.y, boat.x - L.x),
              s2 = makeMonster(ty, L.x, L.y, a, distMult(L.x, L.y) * 1.15);
            s2.sk *= 2.4;
            s2.maxHp = s2.hp = Math.round(s2.hp * 7);
            s2.boss = L.b;
            s2.bossK = 4;
            s2.aggro = 999;
            s2.hx = L.x;
            s2.hy = L.y;
            if (M.ai === "ambush") {
              s2.mode = "strike";
              s2.hidden = false;
            }
            serpents.push(s2);
            BOSS.alive = s2;
            victory("BOSS DE LA MER", M.name + " · " + BIOME_NAME[biomeAt(L.x, L.y)]);
            if (audioCtx) {
              tone(90, 1.4, "sawtooth", 0.06, 0, -30);
              tone(60, 1.6, "sine", 0.09);
            }
            if (window.haptic) haptic("heavy");
            break;
          }
        }
      }
      if (BOSS.alive) {
        const s2 = BOSS.alive;
        if (!serpents.includes(s2)) BOSS.alive = null;
        else if (s2.boss === 0 && Math.hypot(boat.x - s2.hx, boat.y - s2.hy) > 850) {
          serpents.splice(serpents.indexOf(s2), 1);
          BOSS.alive = null;
        } else {
          if (!s2.phase2 && s2.hp < s2.maxHp * 0.5) {
            s2.phase2 = true;
            s2.rage = 1.4;
            popText(s2.segs[0].x, s2.segs[0].y - 40, "Furie !", "255,120,90");
            shake = Math.max(shake, 0.3);
          }
          s2.aggro = 999;
        }
      }
      // Horde : un cor retentit, puis 6 à 8 petits monstres arrivent ensemble
      if (HORDE.active) {
        const A = HORDE.active,
          left = serpents.filter((m) => m.horde === A.id).length;
        if (left === 0) {
          if (A.dead >= A.n * 0.75) {
            const a2 = boat.a;
            chests.push({
              x: boat.x + Math.cos(a2) * 70,
              y: boat.y + Math.sin(a2) * 70,
              r: 4,
              ph: 0,
              keep: true,
            });
            victory("HORDE VAINCUE", A.n + " monstres repoussés · un coffre t’attend");
            lootRes(boat.x, boat.y - 20, NODE_RES[Math.min(7, biomeAt(boat.x, boat.y))], 2);
            if (window.haptic) haptic("success");
          }
          HORDE.active = null;
          HORDE.t = 360 + Math.random() * 240;
        }
      } else if (HORDE.warn > 0) {
        HORDE.warn -= dt;
        if (HORDE.warn <= 0) spawnHorde();
      } else if (
        !calmStart() &&
        !foot.on &&
        !partie.sinking &&
        !docked() &&
        !BOSS.alive &&
        encounterTier(boat.x, boat.y) >= 2
      ) {
        HORDE.t -= dt;
        if (HORDE.t <= 0) {
          HORDE.warn = 3;
          toast.textContent = "Un cor résonne… une horde approche !";
          toast.style.color = "#ffb0a0";
          biomeBannerT = 3;
          if (audioCtx) {
            tone(147, 1.1, "sawtooth", 0.05, 0, -10);
            tone(110, 1.3, "sawtooth", 0.05, 0.5, -10);
          }
          if (window.haptic) haptic("medium");
        }
      }
    }
    function spawnHorde() {
      if (foot.on || partie.sinking || encounterTier(boat.x, boat.y) < 2) return;
      const b = biomeAt(boat.x, boat.y),
        bs = BIOME_POOL[b] || [b],
        cand = [];
      SEA_MONSTER_TYPES.forEach((M, i) => {
        if (M.tier === 0 && bs.includes(M.b) && M.b >= 0) cand.push(i);
      });
      if (!cand.length) cand.push(4);
      const n = 6 + ((Math.random() * 3) | 0),
        id = ++HORDE.id,
        a0 = Math.random() * Math.PI * 2;
      HORDE.active = { id, n, dead: 0 };
      let made = 0;
      for (let k = 0; k < n * 4 && made < n; k++) {
        const ty = cand[(Math.random() * cand.length) | 0],
          a = a0 + (Math.random() - 0.5) * 1.2,
          d = 480 + Math.random() * 120,
          x = boat.x + Math.cos(a) * d,
          y = boat.y + Math.sin(a) * d;
        if (!openWater(x, y, 40) || nearHome(x, y, ty)) continue;
        const m = makeMonster(ty, x, y, a + Math.PI, distMult(x, y));
        m.horde = id;
        m.aggro = 90;
        if (isNight() && Math.random() < 1 / 3) m.noct = true;
        serpents.push(m);
        made++;
      }
      HORDE.active.n = made;
      if (!made) HORDE.active = null;
    }
    function drawLairs(ox, oy) {
      for (const L of BOSS.lairs) {
        const X = L.x + ox,
          Y = L.y + oy;
        if (X < -200 || Y < -200 || X > W + 200 || Y > H + 200) continue;
        const done = BOSS.done[L.b];
        ctx.save();
        const g = ctx.createRadialGradient(X, Y, 10, X, Y, 150);
        g.addColorStop(0, done ? "rgba(255,240,200,.12)" : "rgba(10,0,10,.35)");
        g.addColorStop(1, "rgba(10,0,10,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(X, Y, 150, 0, 7);
        ctx.fill();
        if (!done) {
          ctx.strokeStyle = "rgba(255,90,70,.45)";
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 10]);
          ctx.lineDashOffset = gameTime * 12;
          ctx.beginPath();
          ctx.arc(X, Y, 110, 0, 7);
          ctx.stroke();
          ctx.setLineDash([]);
          for (let k = 0; k < 5; k++) {
            const a = gameTime * 0.4 + k * 1.26,
              r = 60 + Math.sin(gameTime + k) * 10;
            ctx.fillStyle = "rgba(235,225,205,.7)";
            ctx.beginPath();
            ctx.ellipse(X + Math.cos(a) * r, Y + Math.sin(a) * r, 5, 2, a, 0, 7);
            ctx.fill();
          }
          ctx.font = "900 22px Nunito,system-ui,sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "rgba(255,235,220,.85)";
          ctx.fillText("☠", X, Y);
        }
        ctx.restore();
      }
    }
    // Archipel des tempêtes : éclairs annoncés par un cercle au sol (1,3 s) — s'écarter !

    function drawStrikes(ox, oy) {
      for (const S of STRIKES) {
        const X = S.x + ox,
          Y = S.y + oy,
          k = 1 - S.t / S.T;
        ctx.save();
        ctx.fillStyle = `rgba(255,80,60,${0.1 + 0.2 * k})`;
        ctx.beginPath();
        ctx.arc(X, Y, S.r * k, 0, 7);
        ctx.fill();
        ctx.strokeStyle = `rgba(255,240,200,${0.6 + 0.4 * Math.sin(gameTime * 20)})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(X, Y, S.r, 0, 7);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(255,240,200,.9)";
        ctx.font = "900 18px Nunito,system-ui,sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⚡", X, Y);
        ctx.restore();
      }
    }

    const GLOW = {};
    function glowSprite(c) {
      let g = GLOW[c];
      if (!g) {
        g = document.createElement("canvas");
        g.width = g.height = 64;
        const x = g.getContext("2d"),
          gr = x.createRadialGradient(32, 32, 1, 32, 32, 32);
        gr.addColorStop(0, `rgba(${c},1)`);
        gr.addColorStop(1, `rgba(${c},0)`);
        x.fillStyle = gr;
        x.fillRect(0, 0, 64, 64);
        GLOW[c] = g;
      }
      return g;
    }
    let CAUSTIC = null;
    function causticPat() {
      if (CAUSTIC) return CAUSTIC;
      const c0 = document.createElement("canvas");
      c0.width = c0.height = 256;
      const c = c0.getContext("2d");
      let sd = 7;
      const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      c.strokeStyle = "rgba(255,255,240,.55)";
      c.lineWidth = 2;
      for (let i = 0; i < 46; i++) {
        const x = rr() * 256,
          y = rr() * 256,
          r = 10 + rr() * 22;
        for (const dx of [-256, 0, 256])
          for (const dy of [-256, 0, 256]) {
            c.beginPath();
            for (let q = 0; q <= 12; q++) {
              const a = (q / 12) * Math.PI * 2,
                rq = r * (1 + Math.sin(a * 3 + i) * 0.18);
              c.lineTo(x + dx + Math.cos(a) * rq, y + dy + Math.sin(a) * rq);
            }
            c.stroke();
          }
      }
      CAUSTIC = ctx.createPattern(c0, "repeat");
      return CAUSTIC;
    }
    function lightPosOf(is) {
      const a = ((is.x * 0.013) % 1) * Math.PI * 2;
      return is.lightPos || [Math.cos(a) * radiusAt(is, a) * 0.72, Math.sin(a) * radiusAt(is, a) * 0.72];
    }
    function drawBeams(ox, oy, z) {
      const dk = darkness();
      if (partie.vStage >= 4 && Math.hypot(village.light.x - cam.x, village.light.y - cam.y) < 2200) {
        const X = (village.light.x + ox) * z,
          Y = (village.light.y + oy) * z,
          ang = gameTime * 0.9,
          L = 520 * z,
          al = 0.12 + 0.55 * dk;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const aC = Math.atan2(HOME.y - village.light.y, HOME.x - village.light.x);
        for (const off of [0, Math.PI]) {
          const a = ang + off,
            fk = 0.06 + 0.94 * Math.max(0, Math.min(1, (0.35 - Math.cos(a - aC)) / 0.6)),
            g = ctx.createRadialGradient(X, Y, 4, X, Y, L);
          g.addColorStop(0, `rgba(255,240,180,${al * fk})`);
          g.addColorStop(1, "rgba(255,240,180,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(X, Y);
          ctx.arc(X, Y, L, a - 0.12, a + 0.12);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      for (const is of islands) {
        if (!is.light || Math.hypot(is.x - cam.x, is.y - cam.y) > 2200) continue;
        const lp = lightPosOf(is),
          X = (is.x + lp[0] + ox) * z,
          Y = (is.y + lp[1] + oy - 38) * z;
        const ang = gameTime * 0.9 + is.x,
          L = 520 * z,
          al = 0.12 + 0.55 * dk;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const off of [0, Math.PI]) {
          const a = ang + off,
            g = ctx.createRadialGradient(X, Y, 4, X, Y, L);
          g.addColorStop(0, `rgba(255,240,180,${al})`);
          g.addColorStop(1, "rgba(255,240,180,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(X, Y);
          ctx.arc(X, Y, L, a - 0.12, a + 0.12);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = (0.5 + 0.4 * Math.sin(gameTime * 6)) * (0.4 + 0.6 * dk);
        ctx.drawImage(glowSprite("255,230,150"), X - 18 * z, Y - 18 * z, 36 * z, 36 * z);
        ctx.restore();
      }
    }
    // ===================== LIEUX REMARQUABLES & CARNET D'EXPLORATEUR =====================
    const LM_DEF = [
      { id: "arche", b: 0, name: "Arche de corail", art: "une arche de corail" },
      { id: "galion", b: 0, name: "Galion englouti", art: "un galion englouti" },
      { id: "lagon", b: 0, name: "Lagon turquoise", art: "un lagon turquoise" },
      { id: "statue", b: 0, name: "Statue du marin", art: "une statue géante de marin" },
      { id: "arbre", b: 1, name: "Arbre-mère", art: "un palétuvier géant, l’Arbre-mère" },
      { id: "pilotis", b: 1, name: "Village sur pilotis", art: "un village sur pilotis abandonné" },
      { id: "temple", b: 1, name: "Temple noyé", art: "un temple noyé" },
      { id: "barques", b: 1, name: "Cimetière de barques", art: "un cimetière de barques" },
      { id: "navglace", b: 2, name: "Navire pris dans la glace", art: "un navire prisonnier de la glace" },
      { id: "archeglace", b: 2, name: "Arche de glace", art: "une arche de glace" },
      { id: "baleine", b: 2, name: "Squelette de baleine", art: "un squelette de baleine" },
      { id: "phare", b: 2, name: "Phare gelé", art: "un phare gelé" },
      { id: "orgues", b: 3, name: "Orgues basaltiques", art: "des orgues de basalte" },
      { id: "geyser", b: 3, name: "Geyser bouillant", art: "un geyser bouillant" },
      { id: "forge", b: 3, name: "Forge des anciens", art: "la forge des anciens" },
      { id: "crane", b: 3, name: "Crâne de dragon", art: "un crâne de dragon fossilisé" },
    ];
    const LM_IN = [
        "dans les mers tropicales",
        "dans la mangrove",
        "dans les mers glacées",
        "dans les mers volcaniques",
      ],
      LM_GOLD = [40, 70, 110, 160],
      LM_XP = [10, 18, 28, 40],
      LM_TITLE = [
        "Maître des tropiques",
        "Maître de la mangrove",
        "Maître des glaces",
        "Maître des volcans",
        "Maître du récif",
        "Maître des tempêtes",
        "Maître des brumes",
        "Maître des abysses",
      ];
    const landmarks = { list: [], found: {}, titles: {}, pct: [0, 0, 0, 0, 0, 0, 0, 0], pctT: 0, hintT: 0 };
    function lmRng(seed) {
      let s = seed >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    }
    function placeLandmarks() {
      const R = lmRng(48271),
        out = [];
      for (const d of LM_DEF) {
        const lo = d.b === 0 ? 1800 : BIOME_R[d.b - 1] + 250,
          hi = d.b < BIOME_R.length ? BIOME_R[d.b] - 250 : WORLD * 1.25;
        let best = null;
        for (let k = 0; k < 600 && !best; k++) {
          const a = -Math.PI / 2 + (R() * Math.PI) / 2,
            dd = lo + R() * (hi - lo),
            x = HOME.x + Math.cos(a) * dd,
            y = HOME.y + Math.sin(a) * dd;
          if (
            x < 350 ||
            y < 350 ||
            x > WORLD - 350 ||
            y > WORLD - 350 ||
            biomeAt(x, y) !== d.b ||
            !openWater(x, y, 200)
          )
            continue;
          if (Math.hypot(x - KRAKEN.x, y - KRAKEN.y) < KRAKEN.R + 350) continue;
          if (out.some((o) => Math.hypot(o.x - x, o.y - y) < 800)) continue;
          best = { x, y };
        }
        if (best) out.push({ ...d, x: best.x, y: best.y, seed: Math.floor(R() * 1e6), i: out.length });
      }
      landmarks.list = out;
    }
    let FOG_B = null;
    function lmPct() {
      if (!FOG_B) {
        FOG_B = new Uint8Array(FOG_N * FOG_N);
        for (let j = 0; j < FOG_N; j++)
          for (let i = 0; i < FOG_N; i++)
            FOG_B[j * FOG_N + i] = biomeAt((i + 0.5) * FOG_C, (j + 0.5) * FOG_C);
      }
      const tot = new Array(BIOME_COUNT).fill(0),
        got = new Array(BIOME_COUNT).fill(0);
      for (let k = 0; k < fogOfWar.length; k++) {
        const b = FOG_B[k];
        tot[b]++;
        if (fogOfWar[k]) got[b]++;
      }
      // « 100 % » = 98 % des cases : on pardonne les coins de carte inaccessibles
      for (let b = 0; b < BIOME_COUNT; b++)
        landmarks.pct[b] = Math.min(100, Math.floor((got[b] / Math.max(1, tot[b]) / 0.98) * 100));
      return landmarks.pct;
    }
    function lmDir(fx, fy, x, y) {
      const a = Math.atan2(y - fy, x - fx),
        i = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
      return [
        "à l’est",
        "au sud-est",
        "au sud",
        "au sud-ouest",
        "à l’ouest",
        "au nord-ouest",
        "au nord",
        "au nord-est",
      ][i];
    }
    function lmHint(fromX, fromY, who) {
      if (calmStart()) return null;
      const left = landmarks.list.filter((l) => !landmarks.found[l.id]);
      if (!left.length) return null;
      const l = left[(Math.random() * left.length) | 0],
        dir = lmDir(fromX, fromY, l.x, l.y),
        bn = LM_IN[l.b];
      return who === "coco"
        ? pickOne([
            `Coco a vu ${l.art} ${dir} !`,
            `Cap ${dir.replace(/^(à l’|au )/, "")} ! ${l.name}, crôaa !`,
            `${l.art[0].toUpperCase() + l.art.slice(1)}… ${dir}, foi de Coco !`,
          ])
        : pickOne([
            `On raconte qu’il y a ${l.art} ${dir}, ${bn}.`,
            `Mon grand-père jurait avoir vu ${l.art} ${dir}.`,
            `Des pêcheurs ont aperçu ${l.art} ${dir}, ${bn}.`,
          ]);
    }

    function lmInit() {
      if (!landmarks.placed) {
        landmarks.placed = 1;
        placeLandmarks();
      }
    }
    function updateLandmarks(dt) {
      lmInit();
      if (!landmarks.list.length) return;
      const px = foot.on ? foot.x : boat.x,
        py = foot.on ? foot.y : boat.y;
      for (const l of landmarks.list) {
        if (landmarks.found[l.id]) continue;
        if (Math.hypot(l.x - px, l.y - py) < 210) discoverLM(l);
      }
      landmarks.pctT -= dt;
      if (landmarks.pctT <= 0) {
        landmarks.pctT = 3;
        lmPct();
        for (let b = 0; b < BIOME_COUNT; b++)
          if (landmarks.pct[b] >= 100 && !landmarks.titles[b]) {
            landmarks.titles[b] = 1;
            chests.push({
              x: boat.x + Math.cos(boat.a) * 60,
              y: boat.y + Math.sin(boat.a) * 60,
              r: 4,
              ph: 0,
              keep: true,
            });
            victory(LM_TITLE[b].toUpperCase(), BIOME_NAME[b] + " explorées à 100 % · coffre légendaire");
            saveGame();
          }
      }
      // indices du perroquet en mer
      landmarks.hintT -= dt;
      if (landmarks.hintT <= 0) {
        landmarks.hintT = 200 + Math.random() * 120;
        if (
          parrot.quest >= 3 &&
          !parrot.silent &&
          !foot.on &&
          !partie.sinking &&
          fish.mode === "idle" &&
          parrotSpeech.cd <= 0 &&
          Math.random() < 0.6
        ) {
          const h = lmHint(boat.x, boat.y, "coco");
          if (h) {
            parrotSpeech.txt = h;
            parrotSpeech.t = 3.6;
            parrotSpeech.cd = 10;
          }
        }
      }
    }
    function discoverLM(l) {
      landmarks.found[l.id] = 1;
      wantCard("carnet");
      const g = LM_GOLD[l.b];
      partie.gold += g;
      gainXp(LM_XP[l.b]);
      gainFishXp(Math.round(LM_XP[l.b] * 0.6));
      if (l.i % 4 === 1)
        chests.push({ x: l.x + 70, y: l.y + 60, r: Math.min(4, 1 + l.b), ph: 0, keep: true });
      const n = Object.keys(landmarks.found).length;
      victory("DÉCOUVERTE", l.name + " · +" + g + " or · " + n + "/" + landmarks.list.length);
      for (let p = 0; p < 30; p++) {
        const a = Math.random() * 7,
          v = 60 + Math.random() * 120;
        effects.push({
          x: l.x,
          y: l.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 0.9,
          c: "255,225,140",
          r: 3,
        });
      }
      if (audioCtx) {
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, "triangle", 0.05, i * 0.1));
      }
      revealAround(l.x, l.y);
      saveGame();
    }
    // ---------- dessins des lieux remarquables (vue de dessus, lumière en haut à gauche) ----------
    function lmBlob(c, R, n, irr, x, y, rot) {
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2 + (rot || 0),
          r = 1 + Math.sin(a * 3 + (x || 0)) * irr * 0.5 + Math.sin(a * 7 + (y || 0)) * irr * 0.5;
        c.lineTo((x || 0) + Math.cos(a) * R * r, (y || 0) + Math.sin(a) * R * r);
      }
      c.closePath();
    }
    function lmRock(c, R, cx, cy, base, light, dark, seed) {
      const r = lmRng(seed),
        n = 9,
        pts = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + r() * 0.3,
          rr = R * (0.75 + r() * 0.35);
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85]);
      }
      c.fillStyle = "rgba(0,20,30,.28)";
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x + 5, y + 7) : c.moveTo(x + 5, y + 7)));
      c.closePath();
      c.fill();
      c.fillStyle = base;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
      c.fillStyle = light;
      c.beginPath();
      c.moveTo(cx, cy);
      for (let i = 0; i < 4; i++) {
        const [x, y] = pts[(i + n - 3) % n];
        c.lineTo(cx + (x - cx) * 0.88, cy + (y - cy) * 0.88);
      }
      c.closePath();
      c.fill();
      c.fillStyle = dark;
      c.beginPath();
      c.moveTo(cx, cy);
      for (let i = 0; i < 4; i++) {
        const [x, y] = pts[(i + 2) % n];
        c.lineTo(cx + (x - cx) * 0.95, cy + (y - cy) * 0.95);
      }
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(0,0,0,.25)";
      c.lineWidth = 0.8;
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        const [x, y] = pts[(i * 3) % n];
        c.moveTo(cx + (x - cx) * 0.2, cy + (y - cy) * 0.2);
        c.lineTo(cx + (x - cx) * 0.75, cy + (y - cy) * 0.75);
      }
      c.stroke();
    }
    function lmShallow(c, R, col, a) {
      const g = c.createRadialGradient(0, 0, R * 0.3, 0, 0, R);
      g.addColorStop(0, `rgba(${col},${a})`);
      g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, R, 0, 7);
      c.fill();
    }
    function lmFish(c, n, R, col, seed) {
      const r = lmRng(seed);
      for (let i = 0; i < n; i++) {
        const a0 = r() * 7,
          rr = R * (0.2 + r() * 0.7),
          sp = (r() < 0.5 ? -1 : 1) * (0.3 + r() * 0.5),
          a = a0 + gameTime * sp * 0.5,
          x = Math.cos(a) * rr,
          y = Math.sin(a) * rr * 0.8,
          h = a + (Math.PI / 2) * Math.sign(sp);
        c.save();
        c.translate(x, y);
        c.rotate(h);
        c.fillStyle = col[i % col.length];
        c.beginPath();
        c.ellipse(0, 0, 3.2, 1.5, 0, 0, 7);
        c.fill();
        c.beginPath();
        c.moveTo(-2.5, 0);
        c.lineTo(-5, -1.6);
        c.lineTo(-5, 1.6);
        c.fill();
        c.restore();
      }
    }
    function lmCoral(c, x, y, s, col, seed) {
      const r = lmRng(seed);
      c.fillStyle = col;
      for (let i = 0; i < 7; i++) {
        const a = r() * 7,
          d = r() * s * 0.6;
        c.beginPath();
        c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s * (0.25 + r() * 0.25), 0, 7);
        c.fill();
      }
      c.fillStyle = "rgba(255,255,255,.25)";
      c.beginPath();
      c.arc(x - s * 0.2, y - s * 0.25, s * 0.18, 0, 7);
      c.fill();
    }

    function drawLM(c, l) {
      const id = l.id,
        dk = darkness(),
        S = l.seed;
      if (id === "arche") {
        lmShallow(c, 150, "90,220,210", 0.55);
        lmRock(c, 34, -58, 6, "#8a7e6a", "#a89c84", "#625846", S);
        lmRock(c, 30, 60, -4, "#857a66", "#a39880", "#5e5442", S + 1);
        // l'arche : bande de roche courbée au-dessus de l'eau
        c.fillStyle = "rgba(0,20,30,.3)";
        c.beginPath();
        c.moveTo(-50, -14);
        c.quadraticCurveTo(4, -56, 58, -18);
        c.lineTo(58, -2);
        c.quadraticCurveTo(4, -34, -50, 2);
        c.fill();
        const g = c.createLinearGradient(0, -50, 0, -10);
        g.addColorStop(0, "#b0a48a");
        g.addColorStop(1, "#6e6450");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(-56, -20);
        c.quadraticCurveTo(2, -66, 62, -24);
        c.lineTo(60, -8);
        c.quadraticCurveTo(2, -46, -54, -4);
        c.closePath();
        c.fill();
        c.strokeStyle = "rgba(40,30,20,.45)";
        c.lineWidth = 0.8;
        c.beginPath();
        for (let i = 0; i < 7; i++) {
          const f = i / 6,
            x = -55 + f * 116,
            y = -20 - Math.sin(f * Math.PI) * 38;
          c.moveTo(x, y);
          c.lineTo(x + 2, y + 12);
        }
        c.stroke();
        [
          ["#ff7a8a", -62, -8, 10],
          ["#ffa64a", -44, 12, 8],
          ["#b07aff", 52, 6, 9],
          ["#ff7a8a", 70, -14, 7],
          ["#ffd24a", -8, -38, 6],
          ["#5ad0c0", 22, -36, 6],
          ["#ff9ac0", 40, 18, 7],
        ].forEach(([col, x, y, s2], i) => lmCoral(c, x, y, s2, col, S + 10 + i));
        lmFish(c, 9, 120, ["#ffd24a", "#4ab0ff", "#ff7a5a"], S + 3);
      } else if (id === "galion") {
        lmShallow(c, 170, "65,146,151", 0.35);
        wreck(c, 0, 8, 2.15, 0, 0.62);
        lmFish(c, 5, 140, ["#a0b8c0"], S + 5);
      } else if (id === "lagon") {
        const r = lmRng(S);
        c.fillStyle = "rgba(235,220,170,.95)";
        lmBlob(c, 128, 48, 0.08, 0, 0);
        c.fill();
        c.fillStyle = "#e8d6a0";
        lmBlob(c, 118, 48, 0.07, 0, 0);
        c.fill();
        const g = c.createRadialGradient(-20, -20, 10, 0, 0, 100);
        g.addColorStop(0, "#7af0e8");
        g.addColorStop(1, "#28b8c8");
        c.fillStyle = g;
        lmBlob(c, 96, 40, 0.06, 0, 0);
        c.fill();
        c.save();
        lmBlob(c, 96, 40, 0.06, 0, 0);
        c.clip();
        c.globalAlpha = 0.25;
        c.fillStyle = causticPat();
        c.translate((gameTime * 6) % 256, (gameTime * 4) % 256);
        c.fillRect(-400, -400, 800, 800);
        c.restore();
        for (let i = 0; i < 22; i++) {
          const a = r() * 7,
            d = 104 + r() * 16;
          lmCoral(
            c,
            Math.cos(a) * d,
            Math.sin(a) * d,
            5 + r() * 5,
            ["#ff8a9a", "#ffb04a", "#c08aff", "#6ad8c0"][i % 4],
            S + 20 + i,
          );
        }
        c.fillStyle = "rgba(60,120,60,.9)";
        for (const [x, y] of [
          [118, -30],
          [-110, 52],
        ]) {
          c.save();
          c.translate(x, y);
          for (let k = 0; k < 6; k++) {
            c.rotate(Math.PI / 3);
            c.beginPath();
            c.ellipse(9, 0, 10, 3, 0, 0, 7);
            c.fill();
          }
          c.restore();
        }
        lmFish(c, 14, 80, ["#ffd24a", "#ff6a8a", "#4ab0ff", "#ffffff"], S + 7);
      } else if (id === "statue") {
        lmShallow(c, 170, "90,200,200", 0.35);
        c.save();
        c.scale(1.35, 1.35);
        lmRock(c, 62, 0, 16, "#6e6c62", "#8e8c80", "#4e4c44", S);
        // buste : épaules et manteau
        c.fillStyle = "rgba(0,20,30,.35)";
        c.beginPath();
        c.moveTo(-42, 0);
        c.lineTo(46, -4);
        c.lineTo(52, 30);
        c.lineTo(-48, 34);
        c.closePath();
        c.translate(6, 8);
        c.fill();
        c.translate(-6, -8);
        const sg = c.createLinearGradient(0, -10, 0, 34);
        sg.addColorStop(0, "#b4b2a6");
        sg.addColorStop(1, "#7e7c72");
        c.fillStyle = sg;
        c.beginPath();
        c.moveTo(-44, -2);
        c.quadraticCurveTo(0, -14, 44, -6);
        c.lineTo(50, 28);
        c.lineTo(-46, 32);
        c.closePath();
        c.fill();
        c.strokeStyle = "rgba(50,48,42,.55)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-4, -8);
        c.lineTo(-2, 30);
        c.moveTo(-26, 2);
        c.lineTo(-30, 30);
        c.moveTo(22, 0);
        c.lineTo(26, 28);
        c.stroke();
        c.fillStyle = "#8a887c";
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.arc(-1, 2 + i * 7, 1.6, 0, 7);
          c.fill();
        }
        // tête et barbe
        c.fillStyle = "rgba(0,20,30,.3)";
        c.beginPath();
        c.ellipse(4, -12, 18, 16, 0, 0, 7);
        c.fill();
        c.fillStyle = "#bebcb0";
        c.beginPath();
        c.ellipse(0, -16, 17, 16, 0, 0, 7);
        c.fill();
        c.fillStyle = "#a2a094";
        c.beginPath();
        c.moveTo(-12, -8);
        c.quadraticCurveTo(0, 6, 12, -8);
        c.quadraticCurveTo(0, -2, -12, -8);
        c.fill();
        // tricorne
        c.fillStyle = "#5e5c54";
        c.beginPath();
        c.moveTo(-30, -24);
        c.quadraticCurveTo(0, -44, 30, -26);
        c.lineTo(18, -14);
        c.quadraticCurveTo(0, -22, -18, -14);
        c.closePath();
        c.fill();
        c.fillStyle = "#74726a";
        c.beginPath();
        c.moveTo(-20, -26);
        c.quadraticCurveTo(0, -38, 20, -27);
        c.quadraticCurveTo(0, -30, -20, -26);
        c.fill();
        c.strokeStyle = "rgba(30,30,25,.5)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-30, -24);
        c.quadraticCurveTo(0, -44, 30, -26);
        c.stroke();
        // bras levé et lanterne
        c.strokeStyle = "#9c9a8e";
        c.lineWidth = 12;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(40, 0);
        c.quadraticCurveTo(62, -10, 70, -40);
        c.stroke();
        c.strokeStyle = "rgba(60,58,50,.5)";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(44, 4);
        c.quadraticCurveTo(66, -6, 74, -36);
        c.stroke();
        c.fillStyle = "#8e8c80";
        c.beginPath();
        c.arc(70, -42, 7, 0, 7);
        c.fill();
        c.fillStyle = "#3e3c36";
        c.fillRect(63, -62, 14, 16);
        c.fillStyle = `rgba(255,215,130,${0.35 + dk * 0.6})`;
        c.fillRect(65.5, -59.5, 9, 11);
        c.fillStyle = "#3e3c36";
        c.fillRect(69.2, -60, 1.6, 12);
        c.beginPath();
        c.moveTo(62, -62);
        c.lineTo(70, -68);
        c.lineTo(78, -62);
        c.fill();
        if (dk > 0.15) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = dk;
          c.drawImage(softDot("255,205,120"), 40, -84, 60, 60);
          c.restore();
        }
        // mousse, coquillages, fissures
        const r = lmRng(S);
        for (let i = 0; i < 16; i++) {
          c.fillStyle = i % 3 ? "rgba(70,110,60,.55)" : "rgba(220,210,190,.6)";
          c.beginPath();
          c.ellipse(-44 + r() * 92, -20 + r() * 52, 1.5 + r() * 3.5, 1 + r() * 2, r() * 3, 0, 7);
          c.fill();
        }
        c.strokeStyle = "rgba(40,40,35,.55)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-10, -28);
        c.lineTo(-4, -18);
        c.lineTo(-8, -10);
        c.moveTo(20, 6);
        c.lineTo(28, 18);
        c.lineTo(24, 26);
        c.stroke();
        c.restore();
      } else if (id === "arbre") {
        lmShallow(c, 142, "42,94,61", 0.33);
        sideMangrove(c, 0, 12, 4.2, 1);
        sideMangrove(c, -52, 18, 2.7, -1);
        sideMangrove(c, 56, 20, 2.45, 1);
      } else if (id === "pilotis") {
        lmShallow(c, 155, "73,99,72", 0.3);
        const huts = [
          [-74, 6, 1.25],
          [-29, -13, 1.45],
          [23, 8, 1.4],
          [73, 21, 1.18],
        ];
        for (let i = 1; i < huts.length; i++) {
          const [x, y] = huts[i - 1],
            [u, v] = huts[i];
          c.strokeStyle = "#41332a";
          c.lineWidth = 10;
          c.beginPath();
          c.moveTo(x, y - 13);
          c.lineTo(u, v - 13);
          c.stroke();
          c.strokeStyle = "#a57b53";
          c.lineWidth = 5;
          c.stroke();
        }
        for (const [x, y, k] of huts.sort((a, b) => a[1] - b[1])) stiltHut(c, x, y, k, 0);
      } else if (id === "temple") {
        lmShallow(c, 146, "82,119,98", 0.31);
        sideArch(c, 0, 21, 2.25, ["#889477", "#586956", "#afaf8c"]);
        sideArch(c, -62, 30, 1.25, ["#79876c", "#4f6354", "#a1ac88"]);
        sideArch(c, 59, 29, 1.32, ["#879376", "#596b58", "#b4b896"]);
        c.fillStyle = "#b2b092";
        c.fillRect(-24, 23, 48, 4);
        c.fillRect(-32, 30, 64, 4);
      } else if (id === "barques") {
        lmShallow(c, 151, "73,104,79", 0.32);
        for (const [x, y, k, dir] of [
          [-66, -19, 0.78, 0],
          [44, -12, 0.85, 3.1],
          [-24, 21, 1.05, 0],
          [72, 40, 0.69, 3.1],
          [-71, 52, 0.64, 3.1],
        ])
          wreck(c, x, y, k, dir, 0.38);
      } else if (id === "navglace") {
        sideIce(c, 0, 12, 94, 18);
        wreck(c, 0, 1, 1.63, 0, 0.22);
        sideIce(c, -56, 14, 29, 10);
        sideIce(c, 61, 20, 31, 11);
      } else if (id === "archeglace") {
        sideIce(c, -64, 11, 45, 12);
        sideIce(c, 66, 13, 39, 11);
        sideArch(c, 0, 16, 2.25, ["#95c4d7", "#52849e", "#e0f3fa"]);
      } else if (id === "baleine") {
        sideIce(c, 0, 24, 95, 15);
        c.save();
        c.translate(-4, 3);
        c.lineCap = "round";
        c.strokeStyle = "#786e62";
        c.lineWidth = 8;
        c.beginPath();
        c.moveTo(-88, 7);
        c.quadraticCurveTo(-26, -34, 49, -15);
        c.stroke();
        c.strokeStyle = "#ede1c3";
        c.lineWidth = 5;
        c.stroke();
        for (let i = 0; i < 9; i++) {
          const x = -65 + i * 12,
            y = -10 - Math.sin(i * 0.34) * 13;
          c.strokeStyle = "#786e62";
          c.lineWidth = 6;
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + 17, y + 16, x + 9, 18 - (i % 3) * 3);
          c.stroke();
          c.strokeStyle = "#eee0c1";
          c.lineWidth = 3.6;
          c.stroke();
        }
        iconShape(
          c,
          [
            [39, -16],
            [52, -29],
            [74, -26],
            [106, -13],
            [103, -4],
            [81, 0],
            [67, 14],
            [48, 10],
          ],
          "#ded0b0",
          "#756b61",
        );
        iconOval(c, 62, -12, 6, 4, "#564f4c");
        c.restore();
      } else if (id === "phare") {
        sideIce(c, 0, 15, 68, 12);
        c.save();
        c.scale(2.25, 2.25);
        lighthouse(c, 0, 2);
        c.restore();
      } else if (id === "orgues") {
        const rand = lmRng(S);
        for (let i = 0; i < 13; i++) {
          const x = -92 + i * 15,
            h = 21 + Math.sin((i / 12) * Math.PI) * 58 + rand() * 13;
          sideColumn(c, x, 16 + (i % 3) * 5, 14, h);
        }
      } else if (id === "geyser") {
        c.save();
        c.scale(2.35, 2.35);
        sideVent(c, 0, 6, 26, Math.max(0, Math.sin(gameTime * 1.1)));
        c.restore();
      } else if (id === "forge") {
        lmShallow(c, 144, "137,67,52", 0.21);
        for (const [x, h] of [
          [-65, 29],
          [-50, 35],
          [49, 42],
          [64, 32],
        ])
          sideColumn(c, x, 25, 15, h);
        iconShape(
          c,
          [
            [-53, 22],
            [-53, -38],
            [43, -38],
            [58, -27],
            [58, 22],
          ],
          "#685754",
          "#332c32",
        );
        iconShape(
          c,
          [
            [-60, -37],
            [-23, -69],
            [38, -67],
            [66, -39],
            [41, -28],
          ],
          "#504249",
          "#322933",
        );
        iconShape(
          c,
          [
            [43, -37],
            [58, -27],
            [58, 22],
            [43, 19],
          ],
          "#45383d",
        );
        c.fillStyle = "#382931";
        c.fillRect(-18, -15, 35, 38);
        const fire = c.createLinearGradient(0, -12, 0, 24);
        fire.addColorStop(0, "#562e27");
        fire.addColorStop(1, "#ff873e");
        c.fillStyle = fire;
        c.beginPath();
        c.roundRect(-15, -12, 29, 35, [12, 12, 0, 0]);
        c.fill();
        c.strokeStyle = "#493c3d";
        c.lineWidth = 2;
        for (const y of [-26, -10, 7]) {
          c.beginPath();
          c.moveTo(-52, y);
          c.lineTo(-19, y);
          c.moveTo(18, y);
          c.lineTo(43, y);
          c.stroke();
        }
        c.drawImage(softDot("255,146,64"), -30, 1, 60, 36);
      } else if (id === "crane") {
        c.save();
        c.rotate(0.4);
        lmShallow(c, 150, "255,120,60", 0.12);
        c.fillStyle = "rgba(0,0,0,.35)";
        const skull = () => {
          c.beginPath();
          c.moveTo(110, 0);
          c.lineTo(90, -14);
          c.lineTo(40, -22);
          c.lineTo(0, -40);
          c.lineTo(-40, -44);
          c.lineTo(-70, -30);
          c.lineTo(-80, 0);
          c.lineTo(-70, 30);
          c.lineTo(-40, 44);
          c.lineTo(0, 40);
          c.lineTo(40, 22);
          c.lineTo(90, 14);
          c.closePath();
        };
        c.translate(6, 9);
        skull();
        c.fill();
        c.translate(-6, -9);
        const g = c.createLinearGradient(0, -44, 0, 44);
        g.addColorStop(0, "#e8dcc0");
        g.addColorStop(1, "#a89878");
        c.fillStyle = g;
        skull();
        c.fill();
        c.strokeStyle = "rgba(80,60,40,.5)";
        c.lineWidth = 1;
        c.stroke();
        c.fillStyle = "#2a1e18";
        c.beginPath();
        c.moveTo(-6, -30);
        c.lineTo(22, -20);
        c.lineTo(10, -8);
        c.lineTo(-14, -14);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(-6, 30);
        c.lineTo(22, 20);
        c.lineTo(10, 8);
        c.lineTo(-14, 14);
        c.closePath();
        c.fill();
        c.fillStyle = `rgba(255,120,40,${0.25 + 0.2 * Math.sin(gameTime * 2)})`;
        c.beginPath();
        c.arc(4, -18, 3, 0, 7);
        c.arc(4, 18, 3, 0, 7);
        c.fill();
        c.fillStyle = "#2a1e18";
        c.beginPath();
        c.ellipse(96, -5, 4, 2, 0, 0, 7);
        c.ellipse(96, 5, 4, 2, 0, 0, 7);
        c.fill();
        c.fillStyle = "#f0e6cc";
        for (let i = 0; i < 8; i++) {
          const x = 44 + i * 6;
          for (const sd of [-1, 1]) {
            c.beginPath();
            c.moveTo(x, sd * (20 - i * 0.8));
            c.lineTo(x + 2, sd * (27 - i * 0.8));
            c.lineTo(x + 4, sd * (20 - i * 0.8));
            c.fill();
          }
        }
        [-1, 1].forEach((sd) => {
          const hg = c.createLinearGradient(-60, 0, -130, 0);
          hg.addColorStop(0, "#8a7a60");
          hg.addColorStop(1, "#d8ccb0");
          c.fillStyle = hg;
          c.beginPath();
          c.moveTo(-60, sd * 30);
          c.quadraticCurveTo(-110, sd * 60, -140, sd * 44);
          c.quadraticCurveTo(-106, sd * 44, -72, sd * 18);
          c.closePath();
          c.fill();
        });
        c.strokeStyle = "rgba(60,40,30,.6)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-40, -6);
        c.lineTo(-20, 2);
        c.lineTo(-30, 14);
        c.moveTo(40, -6);
        c.lineTo(60, 0);
        c.stroke();
        c.restore();
      }
    }
    function drawLandmarksLM(ox, oy) {
      lmInit();
      for (const l of landmarks.list) {
        const X = l.x + ox,
          Y = l.y + oy;
        if (X < -260 || Y < -260 || X > W + 260 || Y > H + 260) continue;
        ctx.save();
        ctx.translate(X, Y);
        drawLM(ctx, l);
        ctx.restore();
      }
    }

    function drawLandmarks(ox, oy) {
      const dk = darkness(),
        cxw = cam.x,
        cyw = cam.y;
      for (const is of islands) {
        const dd = Math.hypot(is.x - cxw, is.y - cyw);
        if (dd > 1900) continue;
        if (is.b === 3) {
          const X = is.x + ox,
            Y = is.y + oy;
          for (let i = 0; i < 11; i++) {
            const ph = (gameTime * 0.06 + i / 11) % 1,
              rise = ph * 440,
              sz = (18 + ph * 80) * (is.r / 150 + 0.5),
              al = (1 - ph * 0.8) * Math.min(1, ph * 6) * 0.8,
              dr = Math.sin(ph * 3 + i) * 18 + ph * 40;
            ctx.globalAlpha = al;
            ctx.drawImage(
              softDot(ph < 0.12 ? "190,110,70" : "150,144,140"),
              X + dr - sz,
              Y - rise - sz,
              sz * 2,
              sz * 2,
            );
          }
          ctx.globalAlpha = 1;
        }
      }
    }
    // Les rochers du rivage sont au-dessus du sable, y compris à marée basse.
    function drawCoastRocks(ox, oy) {
      for (const is of islands) {
        if (!is.sprite || !is.coastRocks?.length) continue;
        const h = is.size / 2,
          X = is.x + ox - h,
          Y = is.y + oy - h;
        if (X > W + 24 || Y > H + 24 || X + is.size < -24 || Y + is.size < -24) continue;
        for (const [lx, ly, s] of is.coastRocks) {
          const x = X + lx,
            y = Y + ly;
          if (x < -24 || x > W + 24 || y < -24 || y > H + 24) continue;
          rock(ctx, x, y, s, is.b);
          const dx = lx - h,
            dy = ly - h,
            shore = radiusAt(is, Math.atan2(dy, dx));
          if (
            Math.abs(Math.hypot(dx, dy) - shore) < 18 &&
            Math.hypot(dx, dy) > shore - 5 + Math.max(0, -tideLevel()) * 8
          ) {
            ctx.save();
            ctx.strokeStyle = "rgba(228,255,247," + (0.52 + Math.sin(gameTime * 2 + lx) * 0.15) + ")";
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(x - 13 * s, y + 5 * s);
            ctx.quadraticCurveTo(x - 6 * s, y + 10 * s, x + 1 * s, y + 8 * s);
            ctx.moveTo(x + 4 * s, y + 8 * s);
            ctx.quadraticCurveTo(x + 11 * s, y + 8 * s, x + 14 * s, y + 3 * s);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    }
    const COAST_MARKS = [
      ["#bc8458", "#645042", "#fff09d"],
      ["#507d61", "#3d4737", "#b9e39a"],
      ["#628dab", "#345363", "#8fe9ff"],
      ["#625258", "#302b35", "#ffc082"],
      ["#b57c84", "#704d63", "#ffd4a9"],
      ["#6d7394", "#393f5c", "#d1d7ff"],
      ["#687c76", "#384e50", "#ffe6ac"],
      ["#515773", "#2e3653", "#a2f9ee"],
    ];
    function drawCoastIdentity(is, X, Y) {
      const region = is.b;
      if (is.home || (region !== 2 && region !== 3)) return;
      const a = 1.4 + hash(is.x, is.y) * 0.36,
        r = radiusAt(is, a);
      const x = X + Math.cos(a) * r * 0.86,
        y = Y + Math.sin(a) * r * 0.86;
      if (x < -115 || x > W + 115 || y < -120 || y > H + 120) return;
      const [wall, trim, light] = COAST_MARKS[region],
        ice = region === 2,
        volcano = region === 3;
      const image = spriteOf("coast-identity-" + region, 148, 126, () => {
        const c = ctx;
        c.translate(0, 23);
        c.lineJoin = "round";
        iconOval(c, 0, 8, 59, 13, "rgba(40,44,47,.2)");
        if (ice) {
          for (const [dx, scale] of [
            [22, 0.78],
            [-17, 1],
          ]) {
            c.save();
            c.translate(dx, 0);
            c.scale(scale, scale);
            for (const stake of [-16, 12])
              iconShape(
                c,
                [
                  [stake - 2, -16],
                  [stake + 2, -16],
                  [stake + 2, 7],
                  [stake - 2, 7],
                ],
                trim,
                trim,
              );
            iconShape(
              c,
              [
                [-21, -34],
                [17, -34],
                [19, -12],
                [-21, -12],
              ],
              wall,
              trim,
            );
            iconShape(
              c,
              [
                [-27, -32],
                [-16, -47],
                [11, -47],
                [24, -32],
                [14, -30],
                [-1, -34],
              ],
              "#e1f6f7",
              trim,
            );
            iconShape(
              c,
              [
                [-7, -27],
                [2, -27],
                [2, -14],
                [-7, -14],
              ],
              light,
              trim,
            );
            c.restore();
          }
        } else if (volcano) {
          for (let i = 0; i < 6; i++) {
            const dx = -47 + i * 16;
            iconShape(
              c,
              [
                [dx, -4],
                [dx - 1, -15],
                [dx + 14, -16],
                [dx + 16, -3],
                [dx + 13, 5],
                [dx - 1, 5],
              ],
              i % 2 ? wall : "#4d444e",
              trim,
            );
          }
          iconShape(
            c,
            [
              [-32, -26],
              [-13, -43],
              [15, -40],
              [31, -22],
              [-32, -22],
            ],
            "#817078",
            trim,
          );
          iconShape(
            c,
            [
              [-26, -23],
              [25, -23],
              [24, -14],
              [-26, -13],
            ],
            wall,
            trim,
          );
          iconShape(
            c,
            [
              [-7, -28],
              [5, -28],
              [5, -15],
              [-7, -15],
            ],
            light,
            trim,
          );
        }
        for (const dx of ice ? [-53, 53] : [-44, 43]) {
          iconShape(
            c,
            [
              [dx - 2, -1],
              [dx - 2, -24],
              [dx + 2, -24],
              [dx + 2, -1],
            ],
            trim,
            trim,
          );
          iconShape(
            c,
            [
              [dx - 5, -31],
              [dx + 5, -31],
              [dx + 4, -21],
              [dx - 4, -21],
            ],
            light,
            trim,
          );
          iconShape(
            c,
            [
              [dx - 7, -31],
              [dx, -36],
              [dx + 7, -31],
            ],
            trim,
            trim,
          );
        }
      });
      ctx.drawImage(image, x - 74, y - 86, 148, 126);
      if (volcano) {
        for (let i = 0; i < (ecoMode ? 2 : 4); i++) {
          const q = (gameTime * 0.35 + i * 0.26) % 1;
          iconOval(
            ctx,
            x + 19 + q * 18,
            y - 28 - q * 37,
            5 + q * 10,
            3 + q * 5,
            "rgba(222,199,187," + (1 - q) * 0.3 + ")",
            -0.2,
          );
        }
      }
    }
    function drawIslandLife(is, X, Y) {
      const h = is.size / 2,
        L = (lx, ly) => [X - h + lx, Y - h + ly];
      // palmes au vent
      if (is.home && season() === 3) {
        const h2 = is.size / 2;
        ctx.save();
        ctx.translate(X, Y);
        ctx.fillStyle = "rgba(228,240,255,.32)";
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2,
            r = grassR(is, a);
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.75)";
        for (let i = 0; i < 70; i++) {
          const a = hash(i, 4.1) * 7,
            r = radiusAt(is, a) * (0.8 + hash(i, 7.3) * 0.17);
          ctx.beginPath();
          ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.2 + hash(i, 2.2) * 1.6, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      }
      if (is.home) homeShadows(X, Y);
      if (is.b === 2 || is.b === 3) {
        const ice = is.b === 2;
        for (let i = 0; i < 7; i++) {
          const a = 0.15 + i * 0.45,
            r = radiusAt(is, a) * 0.91;
          const x = X + Math.cos(a) * r,
            y = Y + Math.sin(a) * r,
            h = 18 + hash(is.x, i) * 25;
          iconShape(
            ctx,
            [
              [x - 14, y],
              [x - 13, y - h * 0.7],
              [x - 4, y - h],
              [x + 11, y - h * 0.82],
              [x + 15, y],
            ],
            ice ? "#77adc4" : "#474047",
            ice ? "#5689a3" : "#332c32",
          );
          iconShape(
            ctx,
            [
              [x - 13, y - h * 0.7],
              [x - 4, y - h],
              [x + 11, y - h * 0.82],
              [x + 5, y - h * 0.58],
            ],
            ice ? "#d8f0f4" : "#726268",
          );
        }
      }
      // crabes sur la plage
      if (is.crabs)
        for (const cb of is.crabs) {
          const a = cb.a + Math.sin(gameTime * 0.35 + cb.ph) * 0.06,
            R0 = radiusAt(is, a) * 0.95,
            x = X + Math.cos(a) * R0,
            y = Y + Math.sin(a) * R0,
            step = Math.sin(gameTime * 14 + cb.ph);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(a + Math.PI / 2);
          ctx.strokeStyle = "#b8461f";
          ctx.lineWidth = 0.9;
          for (let i = -1; i <= 1; i++)
            for (const sd of [-1, 1]) {
              ctx.beginPath();
              ctx.moveTo(i * 1.4, sd * 1.5);
              ctx.lineTo(i * 1.8 + step * 0.6 * sd, sd * 4);
              ctx.stroke();
            }
          ctx.fillStyle = "#e0602e";
          ctx.beginPath();
          ctx.ellipse(0, 0, 3.2, 2.4, 0, 0, 7);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(-3.6, -2, 1.3, 0, 7);
          ctx.arc(3.6, -2, 1.3, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#111";
          ctx.beginPath();
          ctx.arc(-1, -2.2, 0.5, 0, 7);
          ctx.arc(1, -2.2, 0.5, 0, 7);
          ctx.fill();
          ctx.restore();
        }
      // mouettes : s'envolent quand le bateau approche
      if (is.gulls) {
        const near = Math.hypot(boat.x - is.x, boat.y - is.y) < is.r + 170;
        for (const g of is.gulls) {
          g.flee += ((near ? 1 : 0) - g.flee) * Math.min(1, lastDt * (near ? 2.5 : 0.3));
          const a = gameTime * g.sp + g.ph,
            r = is.r * g.rad * (1 + g.flee * 4),
            alpha = 1 - g.flee * 0.9;
          if (alpha < 0.05) continue;
          const x = X + Math.cos(a) * r,
            y = Y + Math.sin(a) * r - g.flee * 40,
            dir = a + (Math.PI / 2) * Math.sign(g.sp),
            flap = Math.sin(gameTime * (9 + g.flee * 6) + g.ph);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = "rgba(0,30,50,.18)";
          ctx.beginPath();
          ctx.ellipse(x + 14, y + 18, 5, 2, dir, 0, 7);
          ctx.fill();
          ctx.translate(x, y);
          ctx.rotate(dir);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(-1, -8);
          ctx.quadraticCurveTo(-3, -4, 0, -1 + flap * 2);
          ctx.quadraticCurveTo(-3, 4, -1, 8);
          ctx.stroke();
          ctx.fillStyle = "#f0f0f0";
          ctx.beginPath();
          ctx.ellipse(0, 0, 3.5, 1.6, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#f2a93b";
          ctx.beginPath();
          ctx.moveTo(3.5, -0.6);
          ctx.lineTo(5.6, 0);
          ctx.lineTo(3.5, 0.6);
          ctx.fill();
          ctx.restore();
        }
      }
      // volcans : cratère qui pulse et fumée
      if (is.crater) {
        const [cx2, cy2, cr0] = is.crater,
          ek = is.erupt > 0 ? Math.min(1, is.erupt, 7 - is.erupt) : 0,
          cr = cr0 * (1 + ek * 0.8),
          [px, py] = L(cx2, cy2),
          pu =
            0.5 +
            Math.sin(gameTime * 2.2 + is.x) * 0.25 +
            Math.sin(gameTime * 5.3) * 0.1 +
            ek * (0.5 + Math.random() * 0.2);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = pu;
        ctx.drawImage(glowSprite("255,120,40"), px - cr * 1.6, py - cr * 1.6, cr * 3.2, cr * 3.2);
        ctx.restore();
      }
      if (is.fums)
        for (const [lx, ly] of is.fums)
          if (Math.random() < lastDt * 3) {
            effects.push({
              x: is.x - h + lx,
              y: is.y - h + ly,
              vx: (Math.random() - 0.5) * 8,
              vy: -18 - Math.random() * 10,
              life: 1.6,
              c: "215,215,215",
              r: 4,
              grow: 1,
              a: 0.22,
            });
          }
      // glaces : cristaux qui scintillent
      if (is.crys)
        for (const [lx, ly, s0] of is.crys) {
          const tw = Math.max(0, Math.sin(gameTime * 2.6 + lx * 0.7 + ly));
          if (tw < 0.6) continue;
          const [px, py] = L(lx, ly),
            k = (tw - 0.6) / 0.4,
            r = 6 * s0 * k;
          ctx.strokeStyle = `rgba(255,255,255,${k})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(px - r, py);
          ctx.lineTo(px + r, py);
          ctx.moveTo(px, py - r);
          ctx.lineTo(px, py + r);
          ctx.stroke();
        }
      // mangrove : lucioles la nuit
      if (is.flies && darkness() > 0.25) {
        const dk = darkness();
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const [lx, ly, ph] of is.flies) {
          const [px, py] = L(
              lx + Math.sin(gameTime * 0.7 + ph) * 14,
              ly + Math.cos(gameTime * 0.9 + ph * 1.3) * 10,
            ),
            bl = Math.max(0, Math.sin(gameTime * 3 + ph * 3));
          ctx.globalAlpha = dk * (0.3 + bl * 0.7);
          ctx.drawImage(glowSprite("230,255,120"), px - 7, py - 7, 14, 14);
        }
        ctx.restore();
      }
    }
    // Mer vivante — crêtes d'écume selon le vent, reflets du soleil, eau qui clapote contre la coque

    // Distance à la côte mémorisée pour les décors de mer
    function drawSeaLife(ox, oy, sx, sy) {
      if (ecoMode || mine.on) return;
      const dk = darkness(),
        wet = isWet() ? weatherState.k : 0,
        wind = Math.min(1, wxWindStrength() + (weatherState.cur === "storm" ? weatherState.k * 0.5 : 0)),
        wa = weatherState.windA,
        cw = Math.cos(wa),
        sw = Math.sin(wa);
      // crêtes d'écume : plus nombreuses et plus marquées quand le vent forcit
      if (wind > 0.05) {
        const G = 64,
          x0 = Math.floor((cam.x - sx) / G) * G,
          y0 = Math.floor((cam.y - sy) / G) * G,
          th = 1 - wind * 0.55;
        ctx.lineCap = "round";
        for (let x = x0 - G; x < cam.x - sx + W + G; x += G)
          for (let y = y0 - G; y < cam.y - sy + H + G; y += G) {
            const r = hash(x + 7, y + 13);
            if (r < th) continue;
            const ph = (gameTime * (0.28 + wind * 0.3) + r * 7) % 1,
              a = Math.sin(ph * Math.PI);
            if (a < 0.08) continue;
            const wx0 = x + hash(y, x + 3) * G,
              wy0 = y + hash(x + 5, y) * G;
            if (coastDistQ(wx0, wy0) < 14) continue;
            const px = wx0 + ox + cw * ph * 16,
              py = wy0 + oy + sw * ph * 16,
              L = 7 + wind * 9;
            ctx.strokeStyle = `rgba(255,255,255,${a * (0.35 + wind * 0.4)})`;
            ctx.lineWidth = 1.6 + wind * 1.4;
            ctx.beginPath();
            ctx.moveTo(px - sw * L, py + cw * L);
            ctx.quadraticCurveTo(px + cw * 4, py + sw * 4, px + sw * L, py - cw * L);
            ctx.stroke();
            if (wind > 0.4 && r > 0.9) {
              ctx.fillStyle = `rgba(255,255,255,${a * 0.4 * wind})`;
              ctx.beginPath();
              ctx.ellipse(px - cw * 5, py - sw * 5, 5 + wind * 4, 2.2, wa, 0, 7);
              ctx.fill();
            }
          }
      }
      // reflets du soleil : petites étincelles, plus nombreuses du côté du soleil
      const sunK = (1 - dk) * (1 - wet * 0.9) * (weatherState.cur === "fog" ? 1 - weatherState.k : 1);
      if (sunK > 0.05) {
        const G = 38,
          x0 = Math.floor((cam.x - sx) / G) * G,
          y0 = Math.floor((cam.y - sy) / G) * G,
          sxs = W * (0.5 - sun.x * 0.35),
          sys = H * (0.15 + sun.y * 0.3);
        for (let x = x0 - G; x < cam.x - sx + W + G; x += G)
          for (let y = y0 - G; y < cam.y - sy + H + G; y += G) {
            const r = hash(x + 31, y + 17),
              px = x + ox + hash(y + 9, x) * G,
              py = y + oy + hash(x, y + 21) * G;
            const near = Math.max(0, 1 - Math.hypot(px - sxs, py - sys) / (Math.max(W, H) * 0.75));
            const sp = Math.sin(gameTime * (2.2 + r * 2) + r * 40);
            if (sp < 0.94 - near * 0.22) continue;
            const wx0 = px - ox,
              wy0 = py - oy;
            if (coastDistQ(wx0, wy0) < 10) continue;
            const a = ((sp - (0.94 - near * 0.22)) / (0.06 + near * 0.22)) * sunK * (0.45 + near * 0.55),
              L = 1.5 + near * 3.5;
            ctx.fillStyle = `rgba(255,253,235,${Math.min(1, a)})`;
            ctx.beginPath();
            ctx.moveTo(px - L * 1.6, py);
            ctx.lineTo(px, py - L * 0.45);
            ctx.lineTo(px + L * 1.6, py);
            ctx.lineTo(px, py + L * 0.45);
            ctx.closePath();
            ctx.fill();
          }
      }
      // clapotis contre la coque quand le bateau est arrêté
      if (!foot.on && !partie.sinking && Math.hypot(boat.vx, boat.vy) < 12) {
        boat.lap = (boat.lap || 0) - (lastDt || 0.016);
        if (boat.lap <= 0) {
          boat.lap = 0.9 + Math.random() * 0.6;
          const HC = hullDef(),
            sd = Math.random() < 0.5 ? -1 : 1,
            q = Math.random() * 0.8 - 0.2,
            lx = HC.S + (HC.L - HC.S) * (q + 0.2),
            c = Math.cos(boat.a),
            s2 = Math.sin(boat.a);
          ripples.push({
            x: boat.x + lx * c - sd * HC.B * s2,
            y: boat.y + lx * s2 + sd * HC.B * c,
            r: 3,
            life: 0.9,
            max: 16 + wind * 10,
          });
        }
      }
    }
    function drawSea(ox, oy, sx, sy) {
      const bf = biomeF(cam.x, cam.y),
        b0 = Math.min(BIOME_COUNT - 1, Math.floor(bf)),
        b1 = Math.min(BIOME_COUNT - 1, b0 + 1),
        k = Math.min(1, bf - b0);
      const SEA = [
        [
          [35, 177, 195],
          [16, 139, 180],
          [12, 88, 143],
        ],
        [
          [65, 121, 91],
          [44, 103, 82],
          [28, 75, 71],
        ],
        [
          [99, 155, 187],
          [73, 128, 168],
          [47, 97, 148],
        ],
        [
          [76, 80, 107],
          [58, 61, 91],
          [37, 43, 72],
        ],
        [
          [64, 214, 206],
          [30, 186, 190],
          [16, 140, 168],
        ],
        [
          [62, 84, 102],
          [46, 66, 86],
          [30, 46, 64],
        ],
        [
          [128, 142, 150],
          [106, 120, 130],
          [82, 96, 108],
        ],
        [
          [16, 30, 58],
          [10, 20, 44],
          [4, 10, 28],
        ],
      ];
      const mix = (i) =>
        "rgb(" +
        [0, 1, 2].map((c) => Math.round(SEA[b0][i][c] * (1 - k) + SEA[b1][i][c] * k)).join(",") +
        ")";
      // Fond, reflets et eau profonde : dessinés dans une petite image (1/4) puis agrandie d'un coup
      const LK = 0.25,
        lw = Math.ceil(W * LK) + 2,
        lh = Math.ceil(H * LK) + 2;
      if (lowCv.width !== lw || lowCv.height !== lh) {
        lowCv.width = lw;
        lowCv.height = lh;
      }
      lowCtx.setTransform(1, 0, 0, 1, 0, 0);
      const g = lowCtx.createLinearGradient(0, 0, lw, lh);
      g.addColorStop(0, mix(0));
      g.addColorStop(0.5, mix(1));
      g.addColorStop(1, mix(2));
      lowCtx.imageSmoothingEnabled = true;
      lowCtx.drawImage(tintCv, -ox / TINT_C, -oy / TINT_C, W / TINT_C, H / TINT_C, 0, 0, W * LK, H * LK);
      {
        const g2 = lowCtx.createLinearGradient(0, 0, lw, lh);
        g2.addColorStop(0, "rgba(190,245,237,.15)");
        g2.addColorStop(0.5, "rgba(0,0,0,0)");
        g2.addColorStop(1, "rgba(0,20,40,.19)");
        lowCtx.fillStyle = g2;
        lowCtx.fillRect(0, 0, lw, lh);
      }
      lowCtx.setTransform(LK, 0, 0, LK, 0, 0);
      const L = 420;
      const lx0 = Math.floor((cam.x - sx) / L) * L,
        ly0 = Math.floor((cam.y - sy) / L) * L;
      for (let x = lx0 - L; x < cam.x - sx + W + L; x += L)
        for (let y = ly0 - L; y < cam.y - sy + H + L; y += L) {
          const r = hash(x, y);
          const px = x + ox + r * L + Math.sin(gameTime * 0.15 + r * 9) * 30,
            py = y + oy + hash(y, x) * L,
            R2 = 180 + r * 120;
          lowCtx.drawImage(r > 0.5 ? BLOB_L : BLOB_D, px - R2, py - R2, R2 * 2, R2 * 2);
        }
      // Houle : grandes ondulations qui traversent la mer (plus fortes en tempête)
      if (!ecoMode) {
        const storm = weatherState.cur === "storm" ? weatherState.k : 0,
          da = 0.5 + Math.sin(gameTime * 0.02) * 0.2,
          dx = Math.cos(da),
          dy = Math.sin(da),
          SP = 170,
          cx0 = cam.x - sx + W / 2,
          cy0 = cam.y - sy + H / 2,
          c0 = cx0 * dx + cy0 * dy,
          ph = gameTime * (22 + storm * 30);
        const n0 = Math.floor((c0 - H - W) / SP),
          n1 = Math.ceil((c0 + H + W) / SP),
          len = W + H;
        lowCtx.lineCap = "butt";
        for (let n = n0; n <= n1; n++) {
          const sv = n * SP + (ph % SP),
            px = dx * sv - cx0 * 0 + ox,
            py = dy * sv + oy,
            mx = px + -dy * 0,
            my = py;
          const qx = dx * sv + ox,
            qy = dy * sv + oy,
            proj = cx0 * -dy + cy0 * dx,
            bx = qx + -dy * proj,
            by = qy + dx * proj;
          lowCtx.strokeStyle = `rgba(255,255,255,${0.045 + storm * 0.035})`;
          lowCtx.lineWidth = 32;
          lowCtx.beginPath();
          lowCtx.moveTo(bx - -dy * len, by - dx * len);
          lowCtx.lineTo(bx + -dy * len, by + dx * len);
          lowCtx.stroke();
          lowCtx.strokeStyle = `rgba(0,35,60,${0.03 + storm * 0.04})`;
          lowCtx.lineWidth = 40;
          const ex = bx + dx * SP * 0.5,
            ey = by + dy * SP * 0.5;
          lowCtx.beginPath();
          lowCtx.moveTo(ex - -dy * len, ey - dx * len);
          lowCtx.lineTo(ex + -dy * len, ey + dx * len);
          lowCtx.stroke();
        }
      }
      lowCtx.imageSmoothingEnabled = true;
      lowCtx.drawImage(
        deepMask,
        -ox / DEPTH_CELL_SIZE,
        -oy / DEPTH_CELL_SIZE,
        W / DEPTH_CELL_SIZE,
        H / DEPTH_CELL_SIZE,
        0,
        0,
        W,
        H,
      );
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(lowCv, 0, 0, lw / LK, lh / LK);
      // Petites vagues animées
      const stormK = weatherState.cur === "storm" ? weatherState.k : 0;
      const G = 70,
        x0 = Math.floor((cam.x - sx) / G) * G,
        y0 = Math.floor((cam.y - sy) / G) * G;
      ctx.lineCap = "round";
      if (!ecoMode) {
        const BK = [[], [], [], [], [], [], [], []]; // Vagues regroupées par opacité (8 traits au lieu d'une centaine)
        for (let x = x0 - G; x < cam.x - sx + W + G; x += G)
          for (let y = y0 - G; y < cam.y - sy + H + G; y += G) {
            const r = hash(x, y),
              ph = (gameTime * (0.35 + stormK * 0.4) + r) % 1;
            const a = Math.sin(ph * Math.PI);
            if (a < 0.05) continue;
            const px = x + ox + r * 50 + ph * 14,
              py = y + oy + hash(y, x) * 50;
            if (stormK > 0.2 && r > 0.55) {
              ctx.fillStyle = `rgba(255,255,255,${a * 0.55 * stormK})`;
              ctx.beginPath();
              ctx.ellipse(px + 4, py - 3, 9 + r * 6, 3.5, 0, 0, 7);
              ctx.fill();
            }
            const w = 8 + r * 10;
            BK[Math.min(7, Math.floor(a * 8))].push(px, py, w, r);
          }
        ctx.lineWidth = 2.2 + stormK * 1.4;
        for (let q = 0; q < 8; q++) {
          const L = BK[q];
          if (!L.length) continue;
          const a = (q + 0.5) / 8;
          ctx.strokeStyle = `rgba(255,255,255,${a * (0.28 + stormK * 0.3)})`;
          ctx.beginPath();
          for (let i = 0; i < L.length; i += 4) {
            const px = L[i],
              py = L[i + 1],
              w = L[i + 2];
            ctx.moveTo(px - w, py);
            ctx.quadraticCurveTo(px - w / 2, py - 4, px, py);
            ctx.quadraticCurveTo(px + w / 2, py - 4, px + w, py);
          }
          ctx.stroke();
          ctx.fillStyle = `rgba(255,255,255,${a * 0.5})`;
          ctx.beginPath();
          let any = false;
          for (let i = 0; i < L.length; i += 4)
            if (L[i + 3] > 0.86) {
              const px = L[i],
                py = L[i + 1],
                w = L[i + 2];
              ctx.moveTo(px + w * 1.4 + 1.6, py - 6);
              ctx.arc(px + w * 1.4, py - 6, 1.6, 0, 7);
              any = true;
            }
          if (any) ctx.fill();
        }
      }
      // Reflets de soleil et textures selon le biome
      {
        const day = 1 - darkness(),
          G2 = 56,
          gx0 = Math.floor((cam.x - sx) / G2) * G2,
          gy0 = Math.floor((cam.y - sy) / G2) * G2;
        for (let x = gx0 - G2; x < cam.x - sx + W + G2; x += G2)
          for (let y = gy0 - G2; y < cam.y - sy + H + G2; y += G2) {
            const r = hash(x * 1.7, y * 1.3),
              r2 = hash(y * 0.9, x * 2.1),
              wx2 = x + r * G2,
              wy2 = y + r2 * G2,
              px = wx2 + ox,
              py = wy2 + oy,
              bi = biomeAt(wx2, wy2);
            if (bi === 1) {
              if (r > 0.55) {
                const dr = Math.sin(gameTime * 0.4 + r * 9) * 3;
                ctx.fillStyle = "rgba(85,140,55,.62)";
                ctx.beginPath();
                ctx.ellipse(px + dr, py, 4 + r2 * 7, 2 + r * 2, r * 6, 0, 7);
                ctx.fill();
                ctx.fillStyle = "rgba(60,105,40,.55)";
                ctx.beginPath();
                ctx.ellipse(px + dr - 4, py + 3, 3 + r * 4, 1.6, r2 * 6, 0, 7);
                ctx.fill();
                if (r > 0.85) {
                  ctx.fillStyle = "rgba(110,160,70,.5)";
                  ctx.beginPath();
                  ctx.ellipse(px + dr + 5, py + 2, 4, 2.4, r2 * 6, 0, 7);
                  ctx.fill();
                  ctx.fillStyle = "rgba(255,220,240,.7)";
                  ctx.beginPath();
                  ctx.arc(px + dr + 5, py + 2, 1, 0, 7);
                  ctx.fill();
                }
              }
              continue;
            }
            if (bi === 2 && r > 0.7) {
              ctx.fillStyle = "rgba(235,248,255,.16)";
              ctx.beginPath();
              const nv = 7 + ((r2 * 4) | 0),
                base = 9 + r2 * 14,
                pts = [];
              for (let q = 0; q < nv; q++) {
                const a = (q / nv) * Math.PI * 2 + hash(q, r2) * 0.5,
                  rr = base * (0.55 + hash(q * 3.1, r) * 0.75);
                pts.push([px + Math.cos(a) * rr, py + Math.sin(a) * rr]);
              }
              for (let q = 0; q <= nv; q++) {
                const A = pts[q % nv],
                  B2 = pts[(q + 1) % nv],
                  mx = (A[0] + B2[0]) / 2,
                  my = (A[1] + B2[1]) / 2;
                if (q === 0) ctx.moveTo(mx, my);
                else ctx.quadraticCurveTo(A[0], A[1], mx, my);
              }
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = "rgba(255,255,255,.22)";
              ctx.lineWidth = 1;
              ctx.stroke();
            }
            if (bi === 3 && r > 0.7) {
              const fl = Math.max(0, Math.sin(gameTime * 2 + r * 30));
              if (fl > 0.3) {
                ctx.fillStyle = `rgba(255,${(110 + r2 * 60) | 0},40,${(fl - 0.3) * 0.35})`;
                ctx.beginPath();
                ctx.ellipse(px, py, 6 + r2 * 8, 1.6, 0, 0, 7);
                ctx.fill();
              }
              continue;
            }
            if (day > 0.2 && r > 0.88 && bi !== 3) {
              const tw = Math.pow(Math.max(0, Math.sin(gameTime * 2.2 + r * 40 + r2 * 13)), 8) * day * 0.45;
              if (tw < 0.04) continue;
              const sz = 1.5 + r2 * 2.2;
              ctx.strokeStyle = `rgba(255,255,240,${tw * 0.8})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(px - sz * 1.6, py);
              ctx.lineTo(px + sz * 1.6, py);
              ctx.moveTo(px, py - sz);
              ctx.lineTo(px, py + sz);
              ctx.stroke();
              ctx.fillStyle = `rgba(255,255,255,${tw * 0.8})`;
              ctx.beginPath();
              ctx.arc(px, py, 0.9, 0, 7);
              ctx.fill();
            }
          }
      }
      // Bord du monde : eau profonde
      const e = ctx.createLinearGradient(0, 0, 0, 1);
      {
        const B0 = 420,
          edges = [
            [ox, 0, 1, 0],
            [ox + WORLD, 0, -1, 0],
            [0, oy, 0, 1],
            [0, oy + WORLD, 0, -1],
          ];
        for (const [ex, ey, nx, ny] of edges) {
          const pos = nx ? ex : ey,
            lim = nx ? W : H;
          if (nx > 0 ? pos + B0 < 0 : nx < 0 ? pos - B0 > lim : ny > 0 ? pos + B0 < 0 : pos - B0 > lim)
            continue;
          const g = nx
            ? ctx.createLinearGradient(pos - nx * 200, 0, pos + nx * B0, 0)
            : ctx.createLinearGradient(0, pos - ny * 200, 0, pos + ny * B0);
          g.addColorStop(0, "rgba(200,214,222,.95)");
          g.addColorStop(0.35, "rgba(170,190,204,.7)");
          g.addColorStop(1, "rgba(170,190,204,0)");
          ctx.fillStyle = g;
          if (nx)
            ctx.fillRect(
              nx > 0 ? Math.min(pos, lim) - 2000 : Math.max(0, pos - B0),
              0,
              nx > 0 ? 2000 + B0 : 2000 + B0,
              H,
            );
          else ctx.fillRect(0, ny > 0 ? Math.min(pos, lim) - 2000 : Math.max(0, pos - B0), W, 2000 + B0);
        }
      }
    }

    // --- Bateau ---
    // Gabarits de navigation, du cotre au galion

    // Coques et mâts dimensionnés autour du personnage.
    const BOAT_K = 1.5;
    HULLS.forEach((h) => {
      for (const k of ["L", "S", "B", "bow", "tx"]) h[k] *= BOAT_K;
      h.masts = h.masts.map((m) => m * BOAT_K);
    });

    // Le personnage reste à la barre (devant le château arrière du galion) ; dès qu'il ne tient pas lui-même
    // le fusil, l'arme lourde se place à l'avant du pont.
    function helmLocalX() {
      const h = hullDef();
      return h.castle ? h.S + 27 : h.tx;
    }
    function heroHoldsGun() {
      return boatParts.canon === 1 && partie.WEAPON === "canon";
    }
    function turretLocalX() {
      const h = hullDef();
      return heroHoldsGun() ? helmLocalX() : h.masts[0] + (h.L - h.masts[0]) * 0.45;
    }
    function shadeHex(h, k) {
      const n = parseInt(h.slice(1), 16),
        f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
      return (
        "#" + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("")
      );
    }
    function mixHex(a, b, k) {
      const p = parseInt(a.slice(1), 16),
        q = parseInt(b.slice(1), 16),
        m = (x, y) => Math.round(x + (y - x) * k);
      return `rgb(${m(p >> 16, q >> 16)},${m((p >> 8) & 255, (q >> 8) & 255)},${m(p & 255, q & 255)})`;
    }
    function hullPath(L, S, B) {
      const h = new Path2D();
      h.moveTo(L, 0);
      h.bezierCurveTo(L * 0.72, -B * 1.05, L * 0.1, -B * 1.2, S + 4, -B * 0.95);
      h.quadraticCurveTo(S - 1, 0, S + 4, B * 0.95);
      h.bezierCurveTo(L * 0.1, B * 1.2, L * 0.72, B * 1.05, L, 0);
      return h;
    }
    let lanternFlick = 0;
    function cutterOutline(L, S, B, liftX, liftY) {
      const p = new Path2D();
      p.moveTo(L + liftX, liftY);
      p.bezierCurveTo(
        L * 0.83 + liftX * 0.54,
        -B * 0.36 + liftY * 0.54,
        L * 0.19,
        -B * 1.18,
        S + 9,
        -B * 0.84,
      );
      p.quadraticCurveTo(S, -B * 0.71, S, -B * 0.39);
      p.lineTo(S, B * 0.39);
      p.quadraticCurveTo(S, B * 0.71, S + 9, B * 0.84);
      p.bezierCurveTo(L * 0.19, B * 1.18, L * 0.83 + liftX * 0.54, B * 0.36 + liftY * 0.54, L + liftX, liftY);
      p.closePath();
      return p;
    }
    function drawExpeditionGear(c, stern, bow, beam, level) {
      // Matériel regroupé sur les deux bords de la poupe.
      const x = stern + (bow - stern) * 0.27,
        y = beam * 0.67,
        len = Math.min(21, bow * 0.57);
      c.lineCap = "round";
      c.strokeStyle = "#3d3029";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x - len * 0.6, y);
      c.quadraticCurveTo(x, y - 1, x + len * 0.6, y - 4);
      c.stroke();
      c.strokeStyle = "#b69460";
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(x - len * 0.6, y - 0.3);
      c.quadraticCurveTo(x, y - 1.3, x + len * 0.6, y - 4.3);
      c.stroke();
      c.fillStyle = "#bc5d49";
      c.beginPath();
      c.arc(x + len * 0.6, y - 4.3, 1.5, 0, 7);
      c.fill();
      const rx = stern + (bow - stern) * 0.26,
        ry = -beam * 0.66;
      for (const [r, col] of [
        [4.3, "#614634"],
        [3.4, "#be995f"],
        [2.2, "#d1b17c"],
        [1, "#e0c38a"],
      ]) {
        c.strokeStyle = col;
        c.lineWidth = 1.35;
        c.beginPath();
        c.ellipse(rx, ry, r, r * 0.62, -0.2, 0, 7);
        c.stroke();
      }
      c.strokeStyle = "#a58356";
      c.lineWidth = 1.05;
      c.beginPath();
      c.moveTo(rx - 3, ry + 1);
      c.quadraticCurveTo(rx - 7, ry + 5, rx - 10, ry + 2);
      c.stroke();
      // Casier de pêche : bois, filet et flotteurs.
      const tx = stern + (bow - stern) * 0.075,
        ty = -beam * 0.43,
        w = level > 2 ? 13 : 10;
      if (level === 1 && boatParts.cale > 1) {
        c.fillStyle = "#513a29";
        c.fillRect(tx - 2, ty - 6, 15, 12);
        c.fillStyle = "#b3854d";
        c.fillRect(tx - 1, ty - 6, 13, 5);
        c.fillStyle = "#857f65";
        c.fillRect(tx + 1, ty - 6, 2, 12);
        c.fillRect(tx + 8, ty - 6, 2, 12);
        c.fillStyle = "#dfbd6d";
        c.fillRect(tx + 5, ty - 1, 3, 3);
        return;
      }
      c.fillStyle = "#503c32";
      c.fillRect(tx - 1, ty - 1, w + 2, 7);
      c.fillStyle = "#856d53";
      c.fillRect(tx, ty - 3, w, 7);
      c.strokeStyle = "#c2a978";
      c.lineWidth = 0.65;
      c.strokeRect(tx, ty - 3, w, 7);
      for (let j = 2; j < w; j += 2.5) {
        c.beginPath();
        c.moveTo(tx + j, ty - 3);
        c.lineTo(tx + j, ty + 4);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(tx, ty - 0.6);
      c.lineTo(tx + w, ty - 0.6);
      c.moveTo(tx, ty + 1.8);
      c.lineTo(tx + w, ty + 1.8);
      c.stroke();
      c.fillStyle = "#d88765";
      for (const fx of [tx + 1, tx + w - 1]) {
        c.beginPath();
        c.arc(fx, ty - 3.3, 1.25, 0, 7);
        c.fill();
      }
    }
    function drawCutterSail(c, height, width, rake, flutter, colors, small = false) {
      const peak = -height + (small ? 5 : 3),
        clew = small ? -height * 0.64 : -height * 0.32;
      const aft = -width * 0.84 + rake * 0.16,
        forward = width * 0.48 + rake * 0.37,
        top = rake * 0.67;
      const g = c.createLinearGradient(-width, peak, width, clew);
      g.addColorStop(0, colors[0]);
      g.addColorStop(0.62, colors[1]);
      g.addColorStop(1, colors[0]);
      c.beginPath();
      c.moveTo(top, peak);
      c.quadraticCurveTo(forward * 0.68, peak + height * 0.18, forward, clew - 3);
      c.quadraticCurveTo(rake * 0.5 + flutter, clew + 4, aft, clew);
      c.bezierCurveTo(
        aft + width * 0.13 + flutter,
        clew - height * 0.34,
        top - width * 0.16,
        peak + 6,
        top,
        peak,
      );
      c.closePath();
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = "#958a71";
      c.lineWidth = 1;
      c.stroke();
      c.save();
      c.clip();
      c.strokeStyle = "rgba(109,90,72,.35)";
      c.lineWidth = 0.75;
      for (const f of [0.36, 0.72]) {
        const y = peak + (clew - peak) * f;
        c.beginPath();
        c.moveTo(aft - 2, y);
        c.quadraticCurveTo(rake * 0.35 + flutter, y + 2, forward + 2, y - 1);
        c.stroke();
      }
      c.fillStyle = "rgba(74,65,54,.11)";
      c.beginPath();
      c.moveTo(top, peak);
      c.quadraticCurveTo(top + width * 0.15, peak + height * 0.29, forward, clew - 3);
      c.lineTo(forward - width * 0.21, clew + 3);
      c.quadraticCurveTo(rake * 0.4, peak + height * 0.27, top, peak);
      c.fill();
      c.restore();
      c.strokeStyle = "#4d4238";
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(aft - 1, clew + 1);
      c.lineTo(forward + 1, clew - 1);
      c.stroke();
    }
    function drawRaftDeck(c, L, S, B, heading) {
      const logColors = ["#956749", "#ad7952", "#b78458", "#a2714e", "#be8b5c", "#a57551"];
      const dx = Math.sin(heading) * 6,
        dy = Math.cos(heading) * 6;
      const width = (B * 1.72) / logColors.length,
        r = width * 0.48;
      const capsule = (x, y, length) => {
        c.beginPath();
        c.roundRect(x, y, length, r * 2, r);
      };
      const order = Math.cos(heading) < 0 ? -1 : 1;
      for (let i = 0; i < logColors.length; i++) {
        const j = order > 0 ? i : logColors.length - 1 - i;
        const x = S + 2 + (j % 3) * 3,
          y = (j - logColors.length / 2 + 0.5) * width - r,
          length = L - x - 1 - (j % 2) * 4;
        c.fillStyle = "#553d30";
        capsule(x + dx, y + dy, length);
        c.fill();
        c.fillStyle = logColors[j];
        c.strokeStyle = look.hull ? LOOK_HULL[look.hull]?.c[0] || "#5a4031" : "#5a4031";
        c.lineWidth = 0.85;
        capsule(x, y, length);
        c.fill();
        c.stroke();
        c.strokeStyle = "rgba(232,193,140,.55)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(x + 5, y + r * 0.7);
        c.quadraticCurveTo(x + length * 0.56, y + r * 0.27, x + length - 6, y + r * 0.7);
        c.stroke();
        c.strokeStyle = "rgba(91,56,39,.5)";
        c.beginPath();
        c.moveTo(x + 6, y + r * 1.45);
        c.quadraticCurveTo(x + length * 0.64, y + r * 1.09, x + length - 5, y + r * 1.43);
        c.stroke();
        const end = Math.sin(heading) > 0 ? x + length - r : x + r;
        c.fillStyle = "#d7ad75";
        c.beginPath();
        c.ellipse(end + dx * 0.65, y + r + dy * 0.65, r * 0.53, r * 0.72, 0, 0, 7);
        c.fill();
        c.strokeStyle = "#a3754d";
        c.beginPath();
        c.ellipse(end + dx * 0.65, y + r + dy * 0.65, r * 0.26, r * 0.37, 0, 0, 7);
        c.stroke();
      }
      for (const x of [S * 0.64, L * 0.55]) {
        c.fillStyle = "#684c39";
        c.fillRect(x - 2, -B * 0.9 + 1.5, 6, B * 1.8);
        c.fillStyle = "#bc8e63";
        c.fillRect(x - 2, -B * 0.9, 5, B * 1.8);
        c.strokeStyle = "#dfbb83";
        c.lineWidth = 1.65;
        for (const side of [-1, 1]) {
          const y = side * B * 0.72;
          c.beginPath();
          c.moveTo(x - 3, y - 2);
          c.lineTo(x + 4, y + 2);
          c.moveTo(x - 3, y + 2);
          c.lineTo(x + 4, y - 2);
          c.stroke();
        }
      }
    }
    function drawRaftMemory(c, id, x, y, scale = 1) {
      c.save();
      c.translate(x, y);
      c.scale(scale, scale);
      if (id === "plank") {
        iconShape(
          c,
          [
            [-13, -3],
            [-9, -5],
            [10, -4],
            [14, -1],
            [11, 4],
            [-10, 5],
            [-14, 2],
          ],
          "#5f8d81",
          "#384c41",
        );
        c.strokeStyle = "#9ca984";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-9, -2);
        c.quadraticCurveTo(1, -4, 10, -1);
        c.moveTo(-8, 2);
        c.lineTo(8, 1);
        c.stroke();
        for (const at of [-8, 8]) {
          c.strokeStyle = "#d8bc91";
          c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(at - 1, -4);
          c.lineTo(at + 1, 4);
          c.stroke();
        }
      } else if (id === "rudder") {
        iconShape(
          c,
          [
            [-5, -11],
            [-2, -12],
            [0, -3],
            [6, -4],
            [8, 9],
            [1, 11],
            [-3, 6],
          ],
          "#a77d4e",
          "#533824",
        );
        c.strokeStyle = "#e2bb80";
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(2, -2);
        c.lineTo(5, 7);
        c.stroke();
        c.strokeStyle = "#62726d";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-4, -4);
        c.lineTo(3, -5);
        c.stroke();
      } else {
        c.strokeStyle = "#563b25";
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(0, -10);
        c.lineTo(0, -6);
        c.stroke();
        const g = c.createLinearGradient(-6, 0, 6, 0);
        g.addColorStop(0, "#77502f");
        g.addColorStop(0.5, "#e3b462");
        g.addColorStop(1, "#806243");
        c.fillStyle = g;
        c.strokeStyle = "#604632";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-6, 4);
        c.quadraticCurveTo(-3, 2, -3, -2);
        c.quadraticCurveTo(0, -9, 3, -2);
        c.quadraticCurveTo(3, 2, 6, 4);
        c.closePath();
        c.fill();
        c.stroke();
        iconOval(c, 0, 5.3, 1.5, 1.1, "#4a3829");
      }
      c.restore();
    }
    function drawBoat(X, Y, sp, throttle) {
      const HC = hullDef(),
        { L, S, B } = HC,
        k = Math.min(1, sp / (BOAT_PHYSICS.max * sailK())),
        SL = boatParts.voile,
        lvl = boatParts.coque;
      ctx.save();
      ctx.translate(X, Y);
      ctx.rotate(boat.a);
      // Tangage et roulis
      const stability = HULL_HANDLING[lvl - 1].wind,
        shock = shipPreview ? 0 : Math.min(1, hurtT / 0.38);
      const roll = Math.max(
          -0.17,
          Math.min(
            0.17,
            (Math.sin(gameTime * 1.6) * 0.05 - boat.turn * 0.05) * stability +
              Math.sin(gameTime * 33) * shock * 0.1,
          ),
        ),
        pitch = Math.sin(gameTime * 2.2) * 0.025;
      // Hauts-fonds lisibles : près des côtes, l'ombre de la coque se rapproche et fonce (le fond est proche)
      const fond = shipPreview ? 1 : Math.max(0, Math.min(1, coastDistQ(boat.x, boat.y) / 220)),
        ko = 0.3 + 0.7 * fond;
      ctx.fillStyle = `rgba(0,40,60,${(0.28 + 0.2 * (1 - fond)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(4 * ko + (L + S) / 2, 6 * ko + roll * 20, (L - S) / 2 + 3, B + 2, 0, 0, 7);
      ctx.fill();
      const hullScaleX = 1 + Math.sin(gameTime * 2.2) * 0.008,
        hullScaleY = 1 - Math.abs(roll) * 0.6;
      ctx.rotate(pitch);
      ctx.translate(0, roll * 4);
      ctx.scale(hullScaleX, hullScaleY);
      // Remous de proue
      if (k > 0.05) {
        ctx.strokeStyle = `rgba(255,255,255,${0.35 + k * 0.45})`;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(L - 6, -6 - k * 3);
        ctx.quadraticCurveTo(L, 0, L - 6, 6 + k * 3);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(L - 16, -B + 1);
        ctx.lineTo(L - 28, -B - 5 - k * 6);
        ctx.moveTo(L - 16, B - 1);
        ctx.lineTo(L - 28, B + 5 + k * 6);
        ctx.stroke();
      }
      const heading = boat.a + pitch,
        raft = lvl === 1,
        deckPitch = raft ? 0.64 : 0.69;
      // Raccourci vertical dans le repère de l’écran pour montrer davantage les flancs.
      ctx.rotate(-heading);
      ctx.scale(1, deckPitch);
      ctx.rotate(heading);
      const dS = S + 5,
        dL = L - 7,
        dB = B * 0.76;
      if (raft) {
        if (partie.outrigger) {
          ctx.lineCap = "round";
          ctx.strokeStyle = "#87623b";
          ctx.lineWidth = 4;
          for (const x of [-18, 18]) {
            ctx.beginPath();
            ctx.moveTo(x, B * 0.55);
            ctx.lineTo(x, B + 15);
            ctx.stroke();
          }
          ctx.strokeStyle = "#392c24";
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.moveTo(-28, B + 15);
          ctx.lineTo(28, B + 15);
          ctx.stroke();
          ctx.strokeStyle = "#bd9360";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-26, B + 13);
          ctx.lineTo(26, B + 13);
          ctx.stroke();
        }
        drawRaftDeck(ctx, L, S, B, heading);
        drawExpeditionGear(ctx, dS, dL, dB, lvl);
      } else {
        // ===== Coque =====
        const depth = [0, 18, 17, 27, 33][lvl - 1] / deckPitch,
          dx = Math.sin(heading) * depth,
          dy = Math.cos(heading) * depth;
        const liftX = -Math.sin(heading) * 7,
          liftY = -Math.cos(heading) * 7;
        const hull = cutterOutline(L, S, B, liftX, liftY);
        const hg = ctx.createLinearGradient(0, -B, 0, B);
        const palette = look.hull
          ? (LOOK_HULL[look.hull] || LOOK_HULL[0]).c
          : [
              null,
              ["#b98958", "#875f3a", "#573d2a"],
              ["#71a29b", "#497d78", "#315558"],
              ["#8d6659", "#5c413d", "#322d2c"],
              ["#b6814a", "#704831", "#413029"],
            ][lvl - 1];
        // Un seul flanc plein (au lieu de deux coques décalées), posé dans l'eau avec une ligne de flottaison.
        {
          const side = palette[2],
            dark = shadeHex(side, -0.42),
            WL = 0.6;
          ctx.save();
          ctx.translate(dx, dy);
          ctx.strokeStyle = "#241912";
          ctx.lineWidth = 2.6;
          ctx.stroke(hull);
          ctx.restore();
          const N = Math.max(8, Math.ceil(Math.hypot(dx, dy) / 1.1));
          for (let i = N; i >= 1; i--) {
            const f = i / N;
            ctx.save();
            ctx.translate(dx * f, dy * f);
            ctx.fillStyle = mixHex(side, dark, f);
            ctx.fill(hull);
            ctx.restore();
          }
          for (let i = 0; i < 5; i++) {
            const f = WL + ((1 - WL) * (i + 1)) / 5;
            ctx.save();
            ctx.translate(dx * f, dy * f);
            ctx.fillStyle = "rgba(28,86,100,.075)";
            ctx.fill(hull);
            ctx.restore();
          }
          ctx.save();
          ctx.translate(dx * WL, dy * WL);
          ctx.strokeStyle = "rgba(232,246,248,.62)";
          ctx.lineWidth = 1.5;
          ctx.stroke(hull);
          ctx.restore();
          ctx.save();
          ctx.translate(dx * 0.18, dy * 0.18);
          ctx.strokeStyle = shadeHex(side, 0.25);
          ctx.lineWidth = 1.1;
          ctx.stroke(hull);
          ctx.restore();
        }
        hg.addColorStop(0, palette[0]);
        hg.addColorStop(0.5, palette[1]);
        hg.addColorStop(1, palette[2]);
        ctx.fillStyle = hg;
        ctx.fill(hull);
        ctx.save();
        ctx.clip(hull);
        ctx.strokeStyle = "rgba(50,28,12,.5)";
        ctx.lineWidth = 1;
        for (const f of [0.82, 0.92])
          for (const sd of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(L * 0.92, sd * B * f * 0.12);
            ctx.bezierCurveTo(
              L * 0.6,
              sd * B * f * 1.05,
              L * 0.05,
              sd * B * f * 1.15,
              S + 3,
              sd * B * f * 0.97,
            );
            ctx.stroke();
          }
        // Planches reprises au fil des traversées et traces de sel.
        for (const [x, y, w] of [
          [S * 0.57, -B * 0.71, 12],
          [L * 0.18, B * 0.77, 15],
          [L * 0.58, -B * 0.44, 9],
        ]) {
          ctx.fillStyle = "rgba(58,38,27,.30)";
          ctx.fillRect(x, y - 1.6, w, 3.2);
          ctx.strokeStyle = "rgba(218,178,126,.42)";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(x, y - 1.6);
          ctx.lineTo(x + w, y - 1.6);
          ctx.stroke();
          ctx.fillStyle = "rgba(38,32,28,.58)";
          ctx.fillRect(x + 1.2, y - 0.2, 0.85, 0.85);
          ctx.fillRect(x + w - 2, y - 0.2, 0.85, 0.85);
        }
        ctx.strokeStyle = "rgba(255,230,190,.22)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(L * 0.85, -B * 0.2);
        ctx.bezierCurveTo(L * 0.6, -B * 1.02, L * 0.05, -B * 1.12, S + 5, -B * 0.9);
        ctx.stroke();
        if (lvl >= 4) {
          ctx.strokeStyle = "#6f767c";
          ctx.lineWidth = 2.4;
          for (const xx of [L * 0.55, L * 0.15, (S + L * 0.15) / 2, S + 8]) {
            ctx.beginPath();
            ctx.moveTo(xx, -B * 1.3);
            ctx.lineTo(xx, B * 1.3);
            ctx.stroke();
          }
        }
        ctx.restore();
        ctx.strokeStyle = "#4a2a14";
        ctx.lineWidth = 2;
        ctx.stroke(hull);
        ctx.strokeStyle = lvl >= 5 ? "#749994" : "#477a77";
        ctx.lineWidth = 1.35;
        ctx.stroke(hull);
        // étrave
        ctx.fillStyle = "#6f6853";
        ctx.beginPath();
        ctx.moveTo(L + liftX + 1, liftY);
        ctx.lineTo(L - 11, -2.5);
        ctx.lineTo(L - 11, 2.5);
        ctx.closePath();
        ctx.fill();
        ctx.save();
        ctx.translate(liftX, liftY);
        drawFigurehead(L - 3);
        ctx.restore();
        // beaupré
        if (HC.bow) {
          ctx.strokeStyle = "#5b3a20";
          ctx.lineWidth = 2.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(L - 6, 0);
          ctx.lineTo(L + HC.bow, 0);
          ctx.stroke();
        }
        // ===== Pont =====
        const deck = cutterOutline(dL, dS, dB, liftX * 0.65, liftY * 0.65);
        const deckColor = ctx.createLinearGradient(0, -dB, 0, dB);
        deckColor.addColorStop(0, "#b79a77");
        deckColor.addColorStop(0.58, "#927657");
        deckColor.addColorStop(1, "#705840");
        ctx.fillStyle = deckColor;
        ctx.fill(deck);
        ctx.save();
        ctx.clip(deck);
        ctx.strokeStyle = "rgba(120,70,30,.35)";
        ctx.lineWidth = 1;
        for (let yy = -dB; yy <= dB; yy += 4.5) {
          ctx.beginPath();
          ctx.moveTo(S, yy);
          ctx.lineTo(L, yy);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(120,70,30,.25)";
        for (let xx = S + 3; xx < L; xx += 13)
          for (let yy = -dB; yy <= dB; yy += 9) {
            ctx.beginPath();
            ctx.moveTo(xx + (yy % 2 ? 6 : 0), yy);
            ctx.lineTo(xx + (yy % 2 ? 6 : 0), yy + 4.5);
            ctx.stroke();
          }
        if (HC.castle) {
          const cx0 = S + 2,
            cw = 16;
          ctx.fillStyle = "#b98552";
          ctx.fillRect(cx0, -dB * 0.95, cw, dB * 1.9);
          ctx.strokeStyle = "#6e4421";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(cx0, -dB * 0.95, cw, dB * 1.9);
          for (let yy = -dB * 0.95 + 3; yy < dB * 0.95; yy += 4) {
            ctx.beginPath();
            ctx.moveTo(cx0, yy);
            ctx.lineTo(cx0 + cw, yy);
            ctx.stroke();
          }
        }
        ctx.restore();
        // liston (lisse du pont)
        ctx.strokeStyle = "#31595a";
        ctx.lineWidth = 2.45;
        ctx.stroke(deck);
        ctx.strokeStyle = "rgba(80,45,20,.6)";
        ctx.lineWidth = 0.7;
        ctx.stroke(deck);
        if (lvl >= 3) {
          ctx.fillStyle = lvl >= 5 ? "#ffd76a" : "#c0c6cc";
          for (let q = 0; q <= 1; q += 0.06)
            for (const sd of [-1, 1]) {
              const xx = dS + 4 + (dL - dS - 4) * q,
                yy = sd * dB * Math.min(1.05, Math.sin(Math.PI * Math.min(1, q * 1.05 + 0.08)) * 1.08);
              ctx.beginPath();
              ctx.arc(xx, yy, 0.8, 0, 7);
              ctx.fill();
            }
        }
        if (HC.castle) {
          ctx.fillStyle = darkness() > 0.3 ? "#ffd36a" : "#3a2a1a";
          for (const yy of [-8, -3, 3, 8]) {
            ctx.fillRect(S - 1, yy - 1.4, 2, 2.8);
          }
        }
        ctx.save();
        ctx.clip(deck);
        drawExpeditionGear(ctx, dS, dL, dB, lvl);
        ctx.restore();
      }
      if (lvl >= 4) {
        ctx.save();
        ctx.translate(S + 11, 0);
        ctx.rotate(-heading);
        ctx.scale(1, 1 / deckPitch);
        if (lvl === 5) {
          iconShape(
            ctx,
            [
              [-16, 1],
              [-14, -22],
              [10, -22],
              [15, -13],
              [15, 2],
            ],
            "#865735",
            "#3e2e25",
          );
          ctx.fillStyle = "#cda05b";
          ctx.fillRect(-15, -22, 29, 3);
          ctx.fillRect(-15, -12, 29, 1.8);
          for (const x of [-10, 0, 10]) {
            ctx.fillStyle = "#402d24";
            ctx.fillRect(x - 3, -17, 6, 8);
            ctx.fillStyle = "#f3c76f";
            ctx.fillRect(x - 2, -16, 4, 5);
          }
        } else {
          for (const x of [-12, 0, 12]) {
            ctx.fillStyle = "#2e2928";
            ctx.fillRect(x - 4, -6, 8, 8);
            ctx.strokeStyle = "#ab8156";
            ctx.strokeRect(x - 4, -6, 8, 8);
          }
        }
        ctx.restore();
      }
      if (RAFT_MEMORIES.plank.mounted) drawRaftMemory(ctx, "plank", L * 0.21, B * 0.77, 1.05);
      if (RAFT_MEMORIES.rudder.mounted) drawRaftMemory(ctx, "rudder", -L * 0.89, B * 0.28, 0.92);
      if (RAFT_MEMORIES.bell.mounted) drawRaftMemory(ctx, "bell", S * 0.55, -B * 0.47, 1.15);
      // dégâts : planches cassées et fumée
      const hr = partie.boatHp / hpMax();
      if (hr < 0.55) {
        const holes =
          hr < 0.3
            ? [
                [L * 0.35, -B * 0.35],
                [S * 0.3, B * 0.3],
                [L * 0.05, B * 0.45],
              ]
            : [[L * 0.3, B * 0.3]];
        for (const [hx, hy] of holes) {
          ctx.fillStyle = "#2a160a";
          ctx.beginPath();
          ctx.moveTo(hx - 5, hy - 2);
          ctx.lineTo(hx - 1, hy - 4);
          ctx.lineTo(hx + 4, hy - 2.5);
          ctx.lineTo(hx + 5, hy + 2);
          ctx.lineTo(hx, hy + 3.5);
          ctx.lineTo(hx - 4, hy + 2);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#e8c08a";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(hx - 5, hy - 2);
          ctx.lineTo(hx - 8, hy - 4);
          ctx.moveTo(hx + 4, hy - 2.5);
          ctx.lineTo(hx + 7, hy - 5);
          ctx.stroke();
        }
        if (hr < 0.3 && !partie.sinking && Math.random() < lastDt * 8) {
          const c = Math.cos(boat.a),
            s2 = Math.sin(boat.a),
            [hx, hy] = holes[(Math.random() * holes.length) | 0];
          effects.push({
            x: boat.x + hx * c - hy * s2,
            y: boat.y + hx * s2 + hy * c,
            vx: (Math.random() - 0.5) * 10,
            vy: -20,
            life: 1.4,
            c: "70,70,70",
            r: 3,
            grow: 1,
            a: 0.45,
          });
        }
      }
      // caisses de la cale
      for (let i = 0; i < boatParts.cale - 1; i++) {
        const cx2 = HC.tx + 10 + (i % 2) * 7,
          cy2 = i < 2 ? -dB * 0.75 : dB * 0.75 - 6;
        ctx.fillStyle = "#a8713d";
        ctx.fillRect(cx2, cy2, 6, 6);
        ctx.strokeStyle = "#6e4421";
        ctx.lineWidth = 1;
        ctx.strokeRect(cx2, cy2, 6, 6);
        ctx.beginPath();
        ctx.moveTo(cx2, cy2);
        ctx.lineTo(cx2 + 6, cy2 + 6);
        ctx.stroke();
      }

      // ===== Voiles =====
      const swing = Math.max(-0.5, Math.min(0.5, -boat.turn * 0.35));
      const sw0 = B * 1.28 + (SL - 1) * 2.2;
      // haubans (cordages vers les bords)
      ctx.strokeStyle = "rgba(60,40,20,.55)";
      ctx.lineWidth = 0.8;
      for (const mx of HC.masts) {
        for (const sd of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(mx, 0);
          ctx.lineTo(mx - 7, sd * dB * 1.02);
          ctx.moveTo(mx, 0);
          ctx.lineTo(mx + 5, sd * dB * 1.02);
          ctx.stroke();
        }
      }
      // Les mâts s’élèvent à l’écran, tandis que leur pied tourne avec le pont.
      const sailColors = (LOOK_SAIL[look.sail] || LOOK_SAIL[0]).c,
        vent = ventCommun();
      const flagColors = (LOOK_FLAG[look.flag] || LOOK_FLAG[0]).c;
      const masts = HC.masts.slice().sort((a, b) => (a - b) * Math.sin(heading));
      for (const [i, mx] of masts.entries()) {
        const main = mx === HC.masts[0],
          height = [25, 45, 58, 50, 61][lvl - 1] + SL * 4 - (main ? 0 : 10);
        const width =
          sw0 * (0.64 + 0.36 * Math.abs(Math.cos(heading))) * (main ? 1 : 0.72) * (raft ? 0.66 : 1);
        const flutter = Math.sin(gameTime * 4.8 + i) * 1.15 * (0.6 + Math.min(1.2, vent.f)) + swing * 5,
          rake = Math.cos(heading) * width * 0.57;
        ctx.save();
        ctx.translate(mx, 0);
        ctx.rotate(-heading);
        ctx.scale(1, 1 / deckPitch);
        ctx.strokeStyle = "rgba(56,46,40,.64)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-width * 0.72, 0);
        ctx.lineTo(0, -height);
        ctx.lineTo(width * 0.66, 0);
        ctx.stroke();
        ctx.strokeStyle = "#473b34";
        ctx.lineWidth = 2.35;
        ctx.beginPath();
        ctx.moveTo(0, 1);
        ctx.lineTo(0, -height);
        ctx.stroke();
        // Foc dressé entre le beaupré et le haut du mât avant (il ne dépasse plus en pointe plate sur l'eau)
        if (HC.jib && mx === HC.masts[0]) {
          const ch = Math.cos(heading),
            shh = Math.sin(heading) * deckPitch,
            dT = L + HC.bow - mx,
            tip = { x: dT * ch, y: dT * shh },
            top = { x: 0, y: -height };
          const lerp = (p, q, f) => ({ x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f });
          const tack = lerp(tip, top, 0.07),
            head = lerp(tip, top, 0.8),
            dC = dT * 0.26,
            clew = { x: dC * ch, y: dC * shh - height * 0.1 };
          const bulge = (2.5 + k * 4) * Math.sign(ch || 1) + flutter * 0.6;
          ctx.strokeStyle = "rgba(56,46,40,.7)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(top.x, top.y);
          ctx.lineTo(tip.x, tip.y);
          ctx.stroke();
          const jg = ctx.createLinearGradient(clew.x, 0, tip.x, 0);
          jg.addColorStop(0, sailColors[1]);
          jg.addColorStop(1, sailColors[0]);
          ctx.fillStyle = jg;
          ctx.strokeStyle = "#8f795e";
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(tack.x, tack.y);
          ctx.lineTo(head.x, head.y);
          ctx.quadraticCurveTo((head.x + clew.x) / 2 - bulge, (head.y + clew.y) / 2, clew.x, clew.y);
          ctx.quadraticCurveTo((clew.x + tack.x) / 2, (clew.y + tack.y) / 2 + 3, tack.x, tack.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        if (HC.square) {
          const panels = HC.castle ? 2 : 1;
          for (let row = 0; row < panels; row++) {
            const y = -height + 5 + row * height * 0.38,
              w = width * (row ? 1 : 0.82),
              h = height * (panels === 1 ? 0.52 : 0.31);
            const g = ctx.createLinearGradient(-w, 0, w, 0);
            g.addColorStop(0, sailColors[0]);
            g.addColorStop(0.55, sailColors[1]);
            g.addColorStop(1, sailColors[0]);
            ctx.fillStyle = g;
            ctx.strokeStyle = "#8f795e";
            ctx.lineWidth = 1;
            // Voile carrée gonflée, pendue à une vergue bien visible
            const sail = new Path2D();
            sail.moveTo(-w, y);
            sail.quadraticCurveTo(flutter, y + 4, w, y);
            sail.quadraticCurveTo(w * 0.98 + flutter * 0.3, y + h * 0.55, w * 0.83, y + h);
            sail.quadraticCurveTo(flutter, y + h + 8 + k * 3, -w * 0.83, y + h);
            sail.quadraticCurveTo(-w * 0.98 + flutter * 0.3, y + h * 0.55, -w, y);
            sail.closePath();
            ctx.fill(sail);
            const vg = ctx.createLinearGradient(0, y, 0, y + h + 8);
            vg.addColorStop(0, "rgba(255,255,255,.22)");
            vg.addColorStop(0.45, "rgba(255,255,255,0)");
            vg.addColorStop(1, "rgba(110,80,45,.22)");
            ctx.fillStyle = vg;
            ctx.fill(sail);
            ctx.save();
            ctx.clip(sail);
            ctx.strokeStyle = "rgba(143,121,94,.35)";
            ctx.lineWidth = 0.7;
            for (const f of [-0.5, 0, 0.5]) {
              ctx.beginPath();
              ctx.moveTo(w * f, y);
              ctx.quadraticCurveTo(w * f * 1.05 + flutter * 0.5, y + h * 0.6, w * f * 0.9, y + h + 6);
              ctx.stroke();
            }
            ctx.restore();
            ctx.stroke(sail);
            ctx.strokeStyle = "#4f3a2a";
            ctx.lineWidth = 2.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-w - 4, y - 0.5);
            ctx.lineTo(w + 4, y - 0.5);
            ctx.stroke();
            ctx.fillStyle = "#4f3a2a";
            for (const sd of [-1, 1]) {
              ctx.beginPath();
              ctx.arc(sd * (w + 4), y - 0.5, 1.4, 0, 7);
              ctx.fill();
            }
            if (row === panels - 1) {
              ctx.strokeStyle = "rgba(56,46,40,.5)";
              ctx.lineWidth = 0.6;
              for (const sd of [-1, 1]) {
                ctx.beginPath();
                ctx.moveTo(sd * w * 0.83, y + h);
                ctx.lineTo(sd * w * 0.55, y + h + height * 0.18);
                ctx.stroke();
              }
            }
          }
        } else {
          drawCutterSail(ctx, height, width, rake, flutter, sailColors, lvl === 3 ? !main : false);
          if (raft) {
            ctx.fillStyle = "#a88966";
            ctx.fillRect(-width * 0.27, -height * 0.53, 6, 5);
            ctx.strokeStyle = "#725940";
            ctx.lineWidth = 0.6;
            ctx.strokeRect(-width * 0.27, -height * 0.53, 6, 5);
          }
        }
        if (mx === HC.masts[HC.castle ? 1 : 0]) {
          // le pavillon flotte du côté où souffle le vent commun (plus long quand il forcit)
          ctx.save();
          const cote = vent.x > 0 ? -1 : 1,
            longueur =
              Math.max(0.35, Math.abs(Math.cos(weatherState.windA))) * (0.75 + 0.3 * Math.min(1, vent.f));
          ctx.scale(cote * longueur, 1);
          ctx.fillStyle = flagColors[0];
          ctx.beginPath();
          ctx.moveTo(0, -height);
          ctx.quadraticCurveTo(-7, -height - 3 + flutter, -15, -height + 1);
          ctx.lineTo(-13, -height + 5);
          ctx.quadraticCurveTo(-6, -height + 3 + flutter, 0, -height + 4);
          ctx.fill();
          if (flagColors[1]) {
            ctx.strokeStyle = flagColors[1];
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(0, -height + 2);
            ctx.quadraticCurveTo(-7, -height + flutter, -14, -height + 3);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.restore();
      }
      // Lanterne dressée sur la poupe, avec un reflet à la surface.
      {
        const dk = darkness(),
          lit = dk > 0.2,
          Lan = 1 + EQUIP.lanterne * 0.12;
        lanternFlick += (0.85 + Math.random() * 0.3 - lanternFlick) * 0.3;
        ctx.save();
        ctx.translate(S + 5, 0);
        ctx.rotate(-heading);
        ctx.scale(Lan, Lan / deckPitch);
        if (lit) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = dk * 0.34 * lanternFlick;
          const glow = glowSprite("255,190,91");
          ctx.drawImage(glow, -21, -31, 42, 42);
          ctx.drawImage(glow, -15, 4, 30, 10);
          ctx.strokeStyle = "#f9b76a";
          ctx.lineWidth = 0.75;
          for (let i = 0; i < 3; i++) {
            const yy = 10 + i * 2.8,
              xx = Math.sin(gameTime * 3 + i) * 2.2;
            ctx.beginPath();
            ctx.moveTo(xx - 4 + i * 0.8, yy);
            ctx.lineTo(xx + 4 - i * 0.8, yy);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.fillStyle = "#45362e";
        ctx.fillRect(-1.1, -4, 2.2, 5);
        ctx.fillStyle = lit ? "#ffd794" : "#ad9573";
        ctx.strokeStyle = "#584735";
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.roundRect(-3.7, -13, 7.4, 8.5, 1.1);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#8b7149";
        ctx.beginPath();
        ctx.moveTo(0, -12.5);
        ctx.lineTo(0, -4.8);
        ctx.stroke();
        ctx.fillStyle = "#6a5539";
        ctx.beginPath();
        ctx.moveTo(-4.6, -13);
        ctx.lineTo(0, -16.4);
        ctx.lineTo(4.6, -13);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // Personnage à la barre quand l'arme est un canon, un harpon ou un mortier
      if (!heroHoldsGun() && crew.st === "boat" && fish.mode === "idle") {
        ctx.save();
        ctx.translate(helmLocalX(), 0);
        ctx.rotate(-heading);
        ctx.scale(1, 1 / deckPitch);
        ctx.rotate(heading);
        ctx.scale(1 / hullScaleX, 1 / hullScaleY);
        ctx.rotate(-heading);
        drawAdventurerProfile(ctx, 0, 4, boat.a, 0, ADVENTURER_SCALE, null, 0, 0, 0, Infinity, true);
        ctx.restore();
      }
      // Canon pivotant
      ctx.save();
      ctx.translate(turretLocalX(), 0);
      ctx.rotate(turretA - boat.a);
      const CL = boatParts.canon,
        bl = 14 + (CL - 1) * 2,
        bc = CL >= 3 ? "#b07a2c" : "#2b2b2b",
        bc2 = CL >= 3 ? "#d4a24a" : "#4a4a4a";
      const barrel = (yy) => {
        ctx.fillStyle = bc;
        ctx.fillRect(-2 - turretKick * 3, yy - 2.6, bl, 5.2);
        ctx.fillStyle = bc2;
        ctx.fillRect(bl - 5 - turretKick * 3, yy - 3.2, 3, 6.4);
      };
      if (partie.WEAPON !== "canon" && !(crew.st !== "boat" && CL === 1)) {
        // Harpon lourd (baliste) ou mortier
        const kb = turretKick * 3;
        if (partie.WEAPON === "harpon") {
          ctx.fillStyle = "rgba(0,0,0,.22)";
          ctx.fillRect(-6, -3, 26, 8);
          ctx.fillStyle = "#7a4e2a";
          ctx.fillRect(-8 - kb * 0.3, -3, 24, 6);
          ctx.fillStyle = "#5a3418";
          ctx.fillRect(-8 - kb * 0.3, -1, 24, 2);
          const bend = 1 - Math.min(1, turretKick) * 0.6;
          ctx.strokeStyle = "#4a2c14";
          ctx.lineWidth = 2.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(8, -14 * bend - 2);
          ctx.quadraticCurveTo(12, 0, 8, 14 * bend + 2);
          ctx.stroke();
          ctx.strokeStyle = "rgba(235,230,215,.85)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(8, -14 * bend - 2);
          ctx.lineTo(-4 + kb, 0);
          ctx.lineTo(8, 14 * bend + 2);
          ctx.stroke();
          if (turretCd > 0.4 || turretKick < 0.3) {
            ctx.strokeStyle = "#5a3a1e";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-4 + kb, 0);
            ctx.lineTo(20, 0);
            ctx.stroke();
            ctx.fillStyle = "#c9ced4";
            ctx.beginPath();
            ctx.moveTo(26, 0);
            ctx.lineTo(19, -3.4);
            ctx.lineTo(20, 0);
            ctx.lineTo(19, 3.4);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillStyle = "#3a2414";
          ctx.beginPath();
          ctx.arc(0, 0, 3, 0, 7);
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(0,0,0,.22)";
          ctx.beginPath();
          ctx.arc(2, 3, 10, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#6b4423";
          ctx.beginPath();
          ctx.roundRect(-9, -9, 18, 18, 3);
          ctx.fill();
          ctx.fillStyle = "#8a5a33";
          ctx.fillRect(-9, -2, 18, 4);
          const sc = 1 - turretKick * 0.08;
          ctx.save();
          ctx.scale(sc, sc);
          const g = ctx.createRadialGradient(-2, -2, 1, 0, 0, 8);
          g.addColorStop(0, "#e0b060");
          g.addColorStop(1, "#8a5a1a");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(2, 0, 7.5, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#1c1410";
          ctx.beginPath();
          ctx.arc(2.6, 0, 4.4, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#b8862e";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(2, 0, 7.5, 0, 7);
          ctx.stroke();
          ctx.restore();
        }
      } else if (CL === 1 && (crew.st !== "boat" || fish.mode !== "idle")) {
        /* marin à quai ou dessiné avec sa canne */
      } else if (CL === 1) {
        const pose = musketShotPose(rifleShotAt),
          aim = pose.age < MUSKET_RECOVERY ? rifleShotAngle : turretA;
        ctx.save();
        ctx.rotate(boat.a - turretA);
        ctx.rotate(-heading);
        ctx.scale(1, 1 / deckPitch);
        ctx.rotate(heading);
        ctx.scale(1 / hullScaleX, 1 / hullScaleY);
        ctx.rotate(-heading);
        const model = weaponModel(),
          lift = musketEase(turretAimK) * (model?.bow ? 1 - musketEase(turretCd / 0.46) : 1);
        drawAdventurerProfile(
          ctx,
          0,
          4,
          aim,
          0,
          ADVENTURER_SCALE,
          model ? "rifle" : null,
          Math.max(lift, pose.after),
          pose.recoil,
          pose.flash,
          pose.age,
          true,
        );
        ctx.restore();
      } else {
        if (CL >= 5) {
          barrel(-3);
          barrel(3);
        } else barrel(0);
        ctx.fillStyle = "#6b4423";
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#3a3a3a";
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, 7);
        ctx.fill();
      }
      ctx.restore();
      ctx.restore();
    }

    // Ce que cette partie montre au reste du jeu
    return {
      EQUIP,
      ownedWeapons,
      EQ_INFO,
      EQ_COST,
      WP_INFO,
      costParts,
      payCost,
      ANCHOR,
      mortarShells,
      NODES,
      TROPHY_NAME,
      TROPH,
      addTrophy,
      trophyName,
      drawNodes,
      hordeKill,
      BOSS,
      bossKill,
      updateHordeBoss,
      drawLairs,
      drawStrikes,
      glowSprite,
      causticPat,
      drawBeams,
      LM_DEF,
      LM_GOLD,
      LM_TITLE,
      landmarks,
      lmPct,
      lmHint,
      lmInit,
      updateLandmarks,
      drawLandmarksLM,
      drawLandmarks,
      drawCoastRocks,
      drawCoastIdentity,
      drawIslandLife,
      drawSeaLife,
      drawSea,
      turretLocalX,
      hullPath,
      drawRaftMemory,
      drawBoat,
    };
  })();
});