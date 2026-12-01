

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= COMBAT =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  let turretA = 0,
    turretCd = 0,
    turretKick = 0,
    turretAimK = 0,
    rifleShotAt = -Infinity,
    rifleShotAngle = 0;

  let shake = 0,
    hurtT = 0;

  let slowT = 0,
    realDt = 0;
  let currentVictory = null;
  let burnT = 0,
    poisonT = 0,
    inkT = 0;

  let armsUIk = "",
    buffK = "";
  let toastT = 0;
  let monsterCtx = ctx;
  const {
    boatParts,
    OUTRIGGER_COST,
    shipPartStats,
    hpMax,
    cRange,
    dmgK,
    sailK,
    cDmg,
    cReload,
    showHp,
    damageHull,
    serpents,
    balls,
    effects,
    particles,
    xpEl,
    lvlEl,
    xpNeed,
    tickToast,
    levelParty,
    drawFireworks,
    victory,
    SEA_TITLE,
    drawVictory,
    gainXp,
    orbs,
    dropOrbs,
    updateOrbs,
    drawOrbs,
    inShallow,
    angDiff,
    zoneK,
    SEA_MONSTER_TYPES,
    PIRATE,
    COAST_SHARK,
    MIRROR_ANGLER,
    GIANT_CLAM,
    FLYING_FISH,
    GHOST_SQUID,
    GIANT_ISOPOD,
    NAVAL_ATTACK,
    TIER_NAME,
    LEVIATHAN,
    HYDRA,
    MANTA,
    eshots,
    openWater,
    monsterCanGo,
    BIOME_POOL,
    makeMonster,
    nightIdx,
    fullMoon,
    nearHome,
    updateCoastal,
    seeMonster,
    distSeg,
    BURST,
    fireShot,
    drawMortar,
    drawMuzzle,
    monsterAt,
    dmgMonster,
    updateArms,
    drawArms,
    endNavalAttack,
    navalOpen,
    updateCombat,
    updateGuardians,
    drawGuardians,
    updateKraken,
    drawKrakenZone,
    drawKrakenRise,
    drawLateralOctopus,
    RARITY,
    T,
    chests,
    toast,
    rollRarity,
    updateChests,
    drawChests,
    hpBar,
    drawSerpents,
    sharkBody,
    drawMonsterBody,
    drawMonsterSlit,
    shadeMonsterShape,
    textureMonsterShape,
    drawMonsterScars,
    drawMonsterEye,
    drawMonsterTeeth,
    drawMonsterHead,
  } = (() => {
    const SZ = 0.7;
    const C = { ballSpeed: 460, maxSerp: 2 };
    // Pièces du bateau (niveaux 1 à 5)
    const boatParts = { coque: 1, voile: 1, canon: 1, cale: 1 };

    const OUTRIGGER_COST = { "r:bois": 7, "r:fer": 2 };
    const shipPartStats = {
      coque: REGLAGES.combat.coque,
      voile: [1, 1.1, 1.2, 1.3, 1.4],
      canonDmg: [1, 1.5, 2, 2.5, 3],
      canonReload: [2, 1.8, 1.6, 1.4, 1.2],
      canonRange: [280, 300, 320, 340, 360],
      cale: [12, 15, 20, 24, 30],
    };
    // effet de la voie choisie pour une pièce (ex. voie("coque").solidite), ou {} si aucune
    function voie(k) {
      return VOIES[k][partie.voies?.[k]] || {};
    }
    function hpMax() {
      return Math.round(shipPartStats.coque[boatParts.coque - 1] * (voie("coque").solidite || 1));
    }
    // Bateau abîmé : moins rapide, tourne moins bien et tire plus lentement (par paliers)
    function dmgK() {
      const p = partie.boatHp / hpMax();
      return p > 0.6 ? 1 : p > 0.3 ? 0.85 : 0.7;
    }
    function sailK() {
      return (
        shipPartStats.voile[boatParts.voile - 1] *
        HULL_HANDLING[boatParts.coque - 1].speed *
        (voie("coque").vitesse || 1) *
        (voie("voile").vitesse || 1) *
        dmgK() *
        (MARSH.pot.speed > 0 ? 1.3 : 1) *
        (buffs.speed > 0 ? 1.15 : 1) *
        (buffs.rest > 0 ? 1.1 : 1)
      );
    }
    function cDmg() {
      return (
        shipPartStats.canonDmg[boatParts.canon - 1] *
        (buffs.ragout > 0 ? 1.25 : 1) *
        (buffs.rest > 0 ? 1.1 : 1)
      );
    }
    function cReload() {
      return shipPartStats.canonReload[boatParts.canon - 1] / dmgK();
    }
    function cRange() {
      return shipPartStats.canonRange[boatParts.canon - 1] * (voie("canon").portee || 1);
    }
    let dmgTier = 0;
    const hpLbl = document.getElementById("hpLbl");
    let lastHpShown = -1;
    function showHp() {
      const p = (Math.max(0, partie.boatHp) / hpMax()) * 100;
      if (Math.round(p * 2) === lastHpShown) return;
      lastHpShown = Math.round(p * 2);
      hpEl.style.width = p + "%";
      hpEl.style.background = p > 60 ? "#7be08a" : p > 30 ? "#f2a03e" : "#ef5b4c";
      const tier = p > 60 ? 0 : p > 30 ? 1 : 2;
      hpLbl.textContent = tier ? "⚠ Abîmé" : "Coque";
      hpLbl.style.color = tier === 2 ? "#ff8a7a" : tier === 1 ? "#ffc078" : "";
      if (tier !== dmgTier) {
        if (!partie.sinking && partie.boatHp > 0) {
          toast.textContent =
            tier > dmgTier
              ? tier === 2
                ? "Coque très abîmée : bateau et tir −30 %"
                : "Coque abîmée : bateau et tir −15 %"
              : tier === 0
                ? "Coque en bon état"
                : "Coque abîmée : bateau et tir −15 %";
          toast.style.color = tier > dmgTier ? "#ffb08a" : "#9fe8a8";
          biomeBannerT = 2.2;
        }
        dmgTier = tier;
      }
    }

    function damageHull(amount) {
      if (foot.on || partie.sinking) return false;
      if (amount > 0 && partie.VOYAGE.bounty === "active") {
        for (const s of serpents)
          if (s.wreckPatrol && Math.hypot(s.segs[0].x - boat.x, s.segs[0].y - boat.y) < cRange() + 140)
            s.bountyDamaged = true;
      }
      partie.boatHp -= amount;
      return true;
    }
    const serpents = [],
      balls = [],
      effects = [],
      particles = effects;
    const XP = { perSerpent: 10, base: REGLAGES.progression.xpCombatParNiveau };
    const xpEl = document.getElementById("xp"),
      lvlEl = document.getElementById("lvl");
    function xpNeed(l) {
      return XP.base * l;
    }
    // ================= EFFETS DE VICTOIRE =================
    // Ralenti, grand texte au centre, confettis dorés et fanfare
    const vicQ = [],
      confetti = [];
    // un seul message à la fois en haut de l'écran : les suivants attendent leur tour, et rien ne s'affiche pendant un grand titre
    const toastQueue = { cur: "", col: "", left: 0, shown: 0, q: [] };
    function tickToast(dt) {
      const txt = toast.textContent;
      if (txt !== toastQueue.cur) {
        if (toastQueue.cur && toastQueue.left > 0 && toastQueue.shown < 1.8) {
          if (!toastQueue.q.some((m) => m.txt === txt)) {
            toastQueue.q.push({ txt, col: toast.style.color, dur: Math.max(1.8, biomeBannerT) });
            if (toastQueue.q.length > 4) toastQueue.q.shift();
          }
          toast.textContent = toastQueue.cur;
          toast.style.color = toastQueue.col;
          biomeBannerT = toastQueue.left;
        } else {
          toastQueue.cur = txt;
          toastQueue.col = toast.style.color;
          toastQueue.shown = 0;
          toastQueue.left = biomeBannerT;
        }
      }
      if (currentVictory) {
        toast.style.opacity = 0;
        return;
      }
      toastQueue.shown += dt;
      if (biomeBannerT > 0) {
        biomeBannerT -= dt;
        toastQueue.left = biomeBannerT;
      }
      if (biomeBannerT <= 0 && toastQueue.q.length) {
        const m = toastQueue.q.shift();
        toast.textContent = m.txt;
        toast.style.color = m.col;
        biomeBannerT = m.dur;
        toastQueue.cur = m.txt;
        toastQueue.col = m.col;
        toastQueue.shown = 0;
        toastQueue.left = m.dur;
      }
      toast.style.opacity = biomeBannerT > 0 ? 1 : 0;
    }
    const FWORK = [];
    function levelParty() {
      for (let i = 0; i < 6; i++)
        FWORK.push({
          x: W * (0.15 + Math.random() * 0.7),
          y: H + 10,
          vy: -(H * 0.9 + Math.random() * H * 0.35),
          ty: H * (0.14 + Math.random() * 0.26),
          t: -i * 0.28,
          c: ["255,215,94", "255,120,120", "120,220,255", "160,255,170", "255,160,240", "255,255,255"][i],
          sp: null,
        });
      if (audioCtx) {
        [
          [392, 0, 0.16],
          [523.25, 0.16, 0.16],
          [659.25, 0.32, 0.16],
          [783.99, 0.48, 0.3],
          [659.25, 0.8, 0.14],
          [783.99, 0.94, 0.6],
        ].forEach(([f, d, l]) => {
          tone(f, l, "square", 0.025, d + 0.5);
          tone(f * 2, l, "triangle", 0.02, d + 0.5);
        });
        tone(196, 1.4, "sine", 0.04, 1.44);
      }
    }
    function drawFireworks(dt) {
      for (let i = FWORK.length - 1; i >= 0; i--) {
        const F = FWORK[i];
        F.t += dt;
        if (F.t < 0) continue;
        if (!F.sp) {
          F.y += F.vy * dt;
          F.vy *= 0.985;
          ctx.fillStyle = `rgba(${F.c},.9)`;
          ctx.beginPath();
          ctx.arc(F.x, F.y, 2.2, 0, 7);
          ctx.fill();
          ctx.fillStyle = `rgba(${F.c},.3)`;
          ctx.fillRect(F.x - 1, F.y, 2, 14);
          if (F.y <= F.ty) {
            F.sp = [];
            for (let k = 0; k < 34; k++) {
              const a = (k / 34) * Math.PI * 2,
                v = 70 + Math.random() * 60;
              F.sp.push({ x: F.x, y: F.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v });
            }
            F.life = 1.3;
            if (audioCtx) {
              noise(0.25, 0.05, 900);
              tone(140, 0.25, "sine", 0.03);
            }
          }
          continue;
        }
        F.life -= dt;
        if (F.life <= 0) {
          FWORK.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const q of F.sp) {
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.vy += 60 * dt;
          q.vx *= 0.98;
          ctx.globalAlpha = Math.min(1, F.life);
          ctx.fillStyle = `rgb(${F.c})`;
          ctx.beginPath();
          ctx.arc(q.x, q.y, 1.8, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    function victory(txt, sub) {
      vicQ.push({ txt, sub: sub || "" });
      if (!currentVictory) nextVictory();
    }
    function nextVictory() {
      const v = vicQ.shift();
      if (!v) {
        currentVictory = null;
        return;
      }
      currentVictory = { ...v, t: 0, dur: v.txt ? 2.1 : 0 };
      slowT = 0.4;
      const cols = ["#ffd75e", "#ffbf2e", "#fff3c4", "#f6a821", "#ffe58a", "#ffffff"];
      for (let i = 0; i < 70; i++)
        confetti.push({
          x: Math.random() * W,
          y: -10 - Math.random() * H * 0.3,
          vx: (Math.random() - 0.5) * 60,
          vy: 60 + Math.random() * 120,
          r: Math.random() * 7,
          vr: (Math.random() - 0.5) * 10,
          w: 4 + Math.random() * 4,
          h: 2 + Math.random() * 3,
          c: cols[i % cols.length],
          life: 3 + Math.random(),
        });
      if (audioCtx) {
        [
          [523.25, 0],
          [659.25, 0.1],
          [783.99, 0.2],
          [1046.5, 0.32],
        ].forEach(([f, d]) => {
          tone(f, d === 0.32 ? 0.6 : 0.18, "triangle", 0.07, d);
          tone(f / 2, d === 0.32 ? 0.6 : 0.18, "sine", 0.04, d);
        });
      }
      if (!v.txt)
        setTimeout(() => {
          if (currentVictory && !currentVictory.txt) nextVictory();
        }, 900);
    }
    // Nom de la mer en grand, avec fondu, quand on y entre
    const SEA_TITLE = { t: 99, name: "", b: 0 },
      SEA_SUB = [
        "Eaux turquoise de ton archipel",
        "Racines et eaux troubles",
        "Glaces et banquises",
        "Cendres et lave",
        "Coraux et lagons",
        "Vents et éclairs",
        "Brume épaisse",
        "Profondeurs sans fond",
      ];
    function drawSeaTitle(rdt) {
      const S = SEA_TITLE;
      if (S.t > 4.2 || !S.name) return;
      S.t += rdt;
      const p = S.t / 4.2,
        al = p < 0.18 ? p / 0.18 : p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1,
        cy = H * 0.3,
        dy = (1 - Math.min(1, p / 0.18)) * 10;
      ctx.save();
      ctx.globalAlpha = al;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const g = ctx.createLinearGradient(0, cy - 40, 0, cy + 40);
      g.addColorStop(0, "rgba(6,32,46,0)");
      g.addColorStop(0.5, "rgba(6,32,46,.55)");
      g.addColorStop(1, "rgba(6,32,46,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, cy - 44, W, 88);
      ctx.strokeStyle = "rgba(255,236,190,.7)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 120, cy + 20);
      ctx.lineTo(W / 2 + 120, cy + 20);
      ctx.stroke();
      ctx.font = "900 26px Georgia, serif";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(6,20,30,.7)";
      ctx.strokeText(S.name.toUpperCase(), W / 2, cy - 4 + dy);
      ctx.fillStyle = "#fff3d6";
      ctx.fillText(S.name.toUpperCase(), W / 2, cy - 4 + dy);
      ctx.font = "italic 700 13px Georgia, serif";
      ctx.fillStyle = "rgba(255,236,190,.95)";
      ctx.fillText(SEA_SUB[S.b] || "", W / 2, cy + 34 + dy);
      ctx.restore();
    }
    function drawVictory(rdt) {
      drawSeaTitle(rdt);
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.life -= rdt;
        c.vy += 40 * rdt;
        c.x += (c.vx + Math.sin(c.life * 3 + i) * 30) * rdt;
        c.y += c.vy * rdt;
        c.r += c.vr * rdt;
        if (c.life <= 0 || c.y > H + 20) {
          confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.r);
        ctx.scale(1, Math.cos(c.r * 1.7));
        ctx.globalAlpha = Math.min(1, c.life);
        ctx.fillStyle = c.c;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      if (!currentVictory || !currentVictory.txt) return;
      currentVictory.t += rdt;
      const p = currentVictory.t / currentVictory.dur;
      if (p >= 1) {
        nextVictory();
        return;
      }
      const pop = p < 0.15 ? 0.6 + (p / 0.15) * 0.5 : p < 0.25 ? 1.1 - ((p - 0.15) / 0.1) * 0.1 : 1,
        al = p > 0.8 ? 1 - (p - 0.8) / 0.2 : 1,
        cy = H * 0.36;
      ctx.save();
      ctx.globalAlpha = al;
      ctx.translate(W / 2, cy);
      ctx.scale(pop, pop);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 170);
      g.addColorStop(0, "rgba(255,215,94,.35)");
      g.addColorStop(1, "rgba(255,215,94,0)");
      ctx.fillStyle = g;
      ctx.fillRect(-180, -90, 360, 180);
      let fs = 40;
      ctx.font = `900 ${fs}px Nunito, system-ui, sans-serif`;
      const mw = ctx.measureText(currentVictory.txt).width;
      if (mw > (W * 0.84) / pop) {
        fs = Math.floor((fs * W * 0.84) / pop / mw);
        ctx.font = `900 ${fs}px Nunito, system-ui, sans-serif`;
      }
      ctx.lineWidth = 7;
      ctx.strokeStyle = "rgba(60,30,0,.75)";
      ctx.strokeText(currentVictory.txt, 0, 0);
      const tg = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2);
      tg.addColorStop(0, "#fff6c8");
      tg.addColorStop(1, "#ffbf2e");
      ctx.fillStyle = tg;
      ctx.fillText(currentVictory.txt, 0, 0);
      if (currentVictory.sub) {
        ctx.font = "800 17px Nunito, system-ui, sans-serif";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(6,30,45,.8)";
        ctx.strokeText(currentVictory.sub, 0, fs * 0.85);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(currentVictory.sub, 0, fs * 0.85);
      }
      ctx.restore();
    }
    function gainXp(n) {
      partie.xp += n;
      while (partie.xp >= xpNeed(partie.level)) {
        partie.xp -= xpNeed(partie.level);
        partie.level++;
        lvlEl.textContent = "Combat " + partie.level;
        victory("NIVEAU " + partie.level, "Combat");
        levelParty();
        for (let p = 0; p < 24; p++) {
          const a = Math.random() * 7,
            v = 80 + Math.random() * 120;
          effects.push({
            x: boat.x,
            y: boat.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: 0.9,
            c: "111,195,255",
            r: 3,
          });
        }
      }
      xpEl.style.width = (partie.xp / xpNeed(partie.level)) * 100 + "%";
    }
    // Orbes d'expérience à ramasser
    const orbs = [];
    const XP_ORBS = { count: 3, attract: 230, pick: 22 };
    function dropOrbs(x, y, total) {
      const v = total / XP_ORBS.count;
      for (let i = 0; i < XP_ORBS.count; i++) {
        const a = Math.random() * 7,
          s = 90 + Math.random() * 90;
        orbs.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, v, ph: Math.random() * 7, pull: false });
      }
    }
    function updateOrbs(dt) {
      for (let i = orbs.length - 1; i >= 0; i--) {
        const o = orbs[i];
        const dx = boat.x - o.x,
          dy = boat.y - o.y,
          d = Math.hypot(dx, dy);
        if (!partie.sinking && d < XP_ORBS.attract) o.pull = true;
        if (o.pull && !partie.sinking) {
          const acc = 900;
          o.vx += (dx / d) * acc * dt;
          o.vy += (dy / d) * acc * dt;
          o.vx *= 0.94;
          o.vy *= 0.94;
        } else {
          o.vx *= Math.pow(0.05, dt);
          o.vy *= Math.pow(0.05, dt);
        }
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        if (!partie.sinking && d < XP_ORBS.pick) {
          gainXp(o.v);
          orbPing();
          for (let p = 0; p < 6; p++) {
            const a = Math.random() * 7;
            effects.push({
              x: boat.x,
              y: boat.y,
              vx: Math.cos(a) * 70,
              vy: Math.sin(a) * 70,
              life: 0.4,
              c: "111,195,255",
              r: 2.5,
            });
          }
          orbs.splice(i, 1);
        }
      }
    }
    function drawOrbs(ox, oy) {
      for (const o of orbs) {
        const X = o.x + ox,
          Y = o.y + oy + (o.pull ? 0 : Math.sin(gameTime * 2.5 + o.ph) * 3),
          p = 0.8 + Math.sin(gameTime * 4 + o.ph) * 0.2;
        const g = ctx.createRadialGradient(X, Y, 1, X, Y, 16 * p);
        g.addColorStop(0, "rgba(111,195,255,.75)");
        g.addColorStop(1, "rgba(111,195,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(X, Y, 16 * p, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#e9f6ff";
        ctx.beginPath();
        ctx.arc(X, Y, 4, 0, 7);
        ctx.fill();
      }
    }
    const hpEl = document.getElementById("hp"),
      msg = document.getElementById("msg"),
      hurt = document.getElementById("hurt");
    function inShallow(x, y, extra = 0) {
      for (const is of islands) {
        const dx = x - is.x,
          dy = y - is.y;
        if (Math.hypot(dx, dy) < radiusAt(is, Math.atan2(dy, dx)) * 1.9 + extra) return is;
      }
      return null;
    }
    function angDiff(a, b) {
      return ((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    }
    let spawnT = 0;
    // ===== Pression des zones reculées : plus on combat longtemps loin de chez soi, plus les monstres affluent =====
    const DANGER = { v: 0, waveCd: 0, shown: -1 };
    function zoneK() {
      return Math.max(
        0,
        Math.min(1, (Math.hypot(boat.x - HOME.x, boat.y - HOME.y) - BIOME_R[0]) / (BIOME_R[2] - BIOME_R[0])),
      );
    }
    function updateDanger(dt) {
      const zf = zoneK();
      DANGER.waveCd = Math.max(0, DANGER.waveCd - dt);
      const fight =
        !foot.on &&
        !partie.sinking &&
        serpents.some(
          (m) =>
            !m.hidden &&
            SEA_MONSTER_TYPES[m.type].tier < 3 &&
            Math.hypot(m.segs[0].x - boat.x, m.segs[0].y - boat.y) < 560,
        );
      if (zf > 0 && fight) DANGER.v += dt * 0.004 * zf;
      else DANGER.v -= dt * (0.01 + 0.04 * (1 - zf));
      DANGER.v = Math.max(0, Math.min(1, DANGER.v));
      if (DANGER.v >= 1 && DANGER.waveCd <= 0 && zf > 0) {
        DANGER.waveCd = 90;
        DANGER.v = 0.85;
        dangerWave();
      }
      const pc = Math.round(DANGER.v * 100);
      const r = document.getElementById("dgRow"),
        hidden = pc < 2 || !showSeaDanger();
      if (r.hidden !== hidden) r.hidden = hidden;
      if (pc !== DANGER.shown) {
        DANGER.shown = pc;
        document.getElementById("dg").style.width = pc + "%";
        r.classList.toggle("max", pc >= 95);
      }
    }
    function dangerKill() {
      const zf = zoneK();
      if (zf > 0) DANGER.v = Math.min(1, DANGER.v + 0.05 * (0.3 + 0.7 * zf));
    }
    // vague finale : plusieurs monstres et un dangereux de la zone
    function dangerWave() {
      if (encounterTier(boat.x, boat.y) < 2) return;
      const b = biomeAt(boat.x, boat.y),
        n0 = serpents.length;
      for (let k = 0; k < 4; k++) spawnSerpent();
      const big = SEA_MONSTER_TYPES.map((M, i) => [M, i])
        .filter(([M]) => M.b === b && M.tier === 2)
        .map(([, i]) => i);
      if (big.length) {
        const ty = big[(Math.random() * big.length) | 0];
        for (let k = 0; k < 20; k++) {
          const a = Math.random() * 7,
            x = boat.x + Math.cos(a) * 560,
            y = boat.y + Math.sin(a) * 560;
          if (!monsterCanGo(ty, x, y)) continue;
          serpents.push(makeMonster(ty, x, y, a + Math.PI, distMult(x, y)));
          break;
        }
      }
      for (let i = n0; i < serpents.length; i++) {
        serpents[i].rage = 1.4;
        serpents[i].aggro = 60;
      }
      shake = Math.max(shake, 0.25);
    }
    // ================= BESTIAIRE : 3 monstres par biome + pirate fantôme =================
    // tier : 0 petit, 1 moyen, 2 dangereux, 3 légende de la nuit
    const SEA_MONSTER_TYPES = [
      {
        name: "Méduse colossale",
        b: 0,
        tier: 1,
        n: 9,
        gap: 11,
        hp: 5,
        speed: 34,
        wander: 18,
        bite: 12,
        poison: 3,
        xp: 10,
        ec: 1,
        rad: (k) => (k ? 5 : 20),
        ai: "chase",
        atk: "Dérive vers toi. Ses filaments électriques brûlent et empoisonnent.",
      },
      {
        name: "Tortue-serpent",
        b: 1,
        tier: 1,
        n: 3,
        gap: 16,
        hp: 10,
        speed: 32,
        wander: 18,
        bite: 18,
        xp: 15,
        ec: 2,
        rad: (k) => [22, 13, 7][k],
        ai: "chase",
        jawD: 115,
        atk: "Son long cou jaillit de la carapace moussue pour mordre.",
      },
      {
        name: "Morse titan",
        b: 2,
        tier: 1,
        n: 4,
        gap: 14,
        hp: 12,
        speed: 40,
        wander: 26,
        bite: 20,
        xp: 25,
        ec: 3,
        dash: 165,
        rad: (k) => [17, 20, 17, 11][k],
        ai: "chase",
        atk: "Charge défenses en avant et fend les plaques de glace.",
      },
      {
        name: "Dragon de magma",
        b: 3,
        tier: 2,
        n: 10,
        gap: 12,
        hp: 9,
        speed: 46,
        wander: 24,
        bite: 14,
        burn: 2,
        xp: 35,
        ec: 4,
        fire: true,
        rad: (k) => (17 - k * 1.1) * 0.9,
        ai: "chase",
        atk: "Crache des boules de feu à distance. Sa morsure brûle.",
      },
      {
        name: "Banc de barracudas",
        b: 0,
        tier: 0,
        n: 2,
        gap: 9,
        hp: 2,
        speed: 62,
        wander: 30,
        bite: 5,
        xp: 4,
        ec: 1,
        rad: (k) => [7, 5][k],
        ai: "circle",
        grp: [3, 4],
        atk: "Tourne autour du bateau en banc, puis fonce mordre.",
      },
      {
        name: "Requin-marteau géant",
        b: 0,
        tier: 2,
        n: 4,
        gap: 15,
        hp: 16,
        speed: 48,
        wander: 26,
        bite: 26,
        xp: 40,
        ec: 4,
        dash: 240,
        rad: (k) => [16, 15, 12, 8][k],
        ai: "stalk",
        atk: "Seul son aileron dépasse. Il tourne autour, puis charge de loin.",
      },
      {
        name: "Poisson-archer géant",
        b: 1,
        tier: 0,
        n: 1,
        gap: 10,
        hp: 4,
        speed: 24,
        wander: 12,
        bite: 6,
        xp: 6,
        ec: 1,
        rad: (k) => 13,
        ai: "spit",
        atk: "Garde ses distances et tire des jets venimeux (dégâts sur la durée).",
      },
      {
        name: "Crocodile des abysses",
        b: 1,
        tier: 2,
        n: 5,
        gap: 13,
        hp: 18,
        speed: 38,
        wander: 8,
        bite: 30,
        xp: 40,
        ec: 4,
        dash: 220,
        rad: (k) => [13, 15, 14, 10, 6][k],
        ai: "ambush",
        jawD: 130,
        atk: "Attend immobile, seuls les yeux dépassent, puis bondit.",
      },
      {
        name: "Meute de phoques-loups",
        b: 2,
        tier: 0,
        n: 2,
        gap: 11,
        hp: 3,
        speed: 56,
        wander: 26,
        bite: 7,
        xp: 6,
        ec: 1,
        rad: (k) => [10, 8][k],
        ai: "pack",
        grp: [3, 4],
        atk: "Chasse en meute et attaque de tous les côtés à la fois.",
      },
      {
        name: "Narval titan",
        b: 2,
        tier: 2,
        n: 4,
        gap: 15,
        hp: 18,
        speed: 44,
        wander: 22,
        bite: 32,
        xp: 45,
        ec: 4,
        dash: 270,
        rad: (k) => [13, 15, 13, 9][k],
        ai: "dive",
        atk: "Plonge et disparaît, puis ressurgit pour transpercer.",
      },
      {
        name: "Salamandres de braise",
        b: 3,
        tier: 0,
        n: 3,
        gap: 7,
        hp: 2,
        speed: 66,
        wander: 30,
        bite: 12,
        burn: 2,
        xp: 5,
        ec: 1,
        rad: (k) => [7, 6, 4][k],
        ai: "boom",
        grp: [3, 5],
        atk: "Se jettent sur le bateau et explosent en brûlant.",
      },
      {
        name: "Crabe-volcan",
        b: 3,
        tier: 1,
        n: 1,
        gap: 10,
        hp: 16,
        speed: 24,
        wander: 12,
        bite: 18,
        xp: 25,
        ec: 3,
        rad: (k) => 22,
        ai: "lob",
        armor: true,
        atk: "Carapace de roche presque invulnérable de face. Lance des rochers en cloche.",
      },
      {
        name: "Pirate fantôme",
        b: -1,
        tier: 3,
        n: 1,
        gap: 10,
        hp: 45,
        speed: 58,
        wander: 30,
        bite: 0,
        xp: 80,
        ec: 5,
        rad: (k) => 26,
        ai: "pirate",
        where: "Au large, certaines nuits",
        atk: "Tire en bordée et devient intangible par moments (tes tirs le traversent).",
      },
      {
        name: "Léviathan lunaire",
        b: -1,
        ev: "moon",
        tier: 3,
        n: 14,
        gap: 14,
        hp: 40,
        speed: 50,
        wander: 28,
        bite: 16,
        xp: 120,
        ec: 6,
        rad: (k) => Math.max(7, 21 - k * 1.05),
        ai: "lev",
        where: "Au large, les nuits de pleine lune",
        atk: "Surgit du reflet de la lune et lance des vagues de lumière en cercle.",
      },
      {
        name: "Hydre des tempêtes",
        b: -1,
        ev: "storm",
        tier: 3,
        n: 1,
        gap: 10,
        hp: 12,
        speed: 30,
        wander: 16,
        bite: 14,
        xp: 120,
        ec: 6,
        rad: (k) => 30,
        ai: "hydra",
        where: "Au large, pendant les tempêtes",
        atk: "Corps immergé, trois têtes qui frappent. Il faut abattre chaque tête.",
      },
      {
        name: "Raie-tonnerre",
        taille: 1.6, // légende : envergure nettement plus grande que le bateau
        b: -1,
        ev: "orage",
        tier: 3,
        n: 1,
        gap: 10,
        hp: 32,
        speed: 72,
        wander: 40,
        bite: 0,
        xp: 120,
        ec: 6,
        rad: (k) => 24,
        ai: "manta",
        where: "Au large, pendant les orages",
        atk: "Elle lève une nageoire avant de plonger. Écarte-toi des cercles qui se resserrent, puis profite de sa remontée.",
      },
      {
        name: "Crabe de rivage",
        b: -2,
        coast: true,
        tier: 0,
        n: 1,
        gap: 10,
        hp: 3,
        speed: 30,
        wander: 12,
        bite: 6,
        xp: 5,
        ec: 1,
        rad: (k) => 11,
        ai: "chase",
        where: "Près des côtes de toutes les îles",
        atk: "Sort de l’écume et pince la coque. Lent et facile à battre.",
      },
      {
        name: "Anguille des rochers",
        b: -2,
        coast: true,
        tier: 0,
        n: 6,
        gap: 6,
        hp: 3,
        speed: 52,
        wander: 14,
        bite: 8,
        xp: 6,
        ec: 1,
        dash: 190,
        rad: (k) => Math.max(2.5, 5 - k * 0.4),
        ai: "ambush",
        where: "Près des côtes de toutes les îles",
        atk: "Se cache le long des rochers et jaillit quand tu passes.",
      },
      // Un nouveau monstre par mer
      {
        name: "Poulpe à encre",
        b: 0,
        tier: 1,
        n: 1,
        gap: 10,
        hp: 7,
        speed: 30,
        wander: 16,
        bite: 9,
        xp: 12,
        ec: 2,
        rad: (k) => 15,
        ai: "spit",
        ink: true,
        atk: "Garde ses distances et crache de l’encre noire qui masque la vue autour du bateau.",
      },
      {
        name: "Sangsue géante",
        b: 1,
        tier: 1,
        n: 7,
        gap: 8,
        hp: 9,
        speed: 38,
        wander: 16,
        bite: 6,
        xp: 14,
        ec: 2,
        leech: true,
        rad: (k) => Math.max(4, 9 - k * 0.6),
        ai: "chase",
        atk: "Fonce sur le bateau, s’y accroche et draine la coque. Tire-lui dessus pour la décrocher.",
      },
      {
        name: "Orque spectrale",
        b: 2,
        tier: 2,
        n: 3,
        gap: 15,
        hp: 17,
        speed: 50,
        wander: 24,
        bite: 28,
        xp: 42,
        ec: 4,
        dash: 250,
        rad: (k) => [15, 14, 9][k],
        ai: "stalk",
        ghost: true,
        atk: "Presque invisible sous la glace, elle rôde puis charge d’un coup.",
      },
      {
        name: "Serpent de cendres",
        b: 3,
        tier: 2,
        n: 10,
        gap: 10,
        hp: 16,
        speed: 46,
        wander: 22,
        bite: 20,
        burn: 2,
        xp: 42,
        ec: 4,
        embers: true,
        rad: (k) => Math.max(4, 11 - k * 0.7),
        ai: "dive",
        atk: "Enchaîne deux charges précédées de sillages. L’ouverture arrive après la deuxième.",
      },
      {
        name: "Poissons-lions",
        b: 4,
        tier: 0,
        n: 1,
        gap: 8,
        hp: 3,
        speed: 58,
        wander: 28,
        bite: 6,
        poison: 3,
        xp: 6,
        ec: 1,
        rad: (k) => 8,
        ai: "circle",
        grp: [3, 5],
        atk: "Petit banc venimeux qui tourne autour du bateau. Leur piqûre empoisonne.",
      },
      {
        name: "Albatros d’orage",
        b: 5,
        tier: 1,
        n: 1,
        gap: 10,
        hp: 10,
        speed: 60,
        wander: 30,
        bite: 14,
        xp: 20,
        ec: 3,
        storm: true,
        rad: (k) => 16,
        ai: "dive",
        atk: "Plane dans l’orage, puis pique sur le bateau en attirant la foudre.",
      },
      {
        name: "Galion noyé",
        b: 6,
        tier: 2,
        n: 1,
        gap: 10,
        hp: 22,
        speed: 26,
        wander: 12,
        bite: 16,
        xp: 48,
        ec: 5,
        ghostShip: true,
        rad: (k) => 26,
        ai: "lob",
        atk: "Épave hantée qui surgit du brouillard et tire des boulets fantômes en cloche.",
      },
      {
        name: "Baudroie géante",
        b: 7,
        tier: 2,
        n: 1,
        gap: 10,
        hp: 20,
        speed: 44,
        wander: 8,
        bite: 30,
        xp: 50,
        ec: 5,
        dash: 220,
        lure: true,
        rad: (k) => 22,
        ai: "ambush",
        jawD: 120,
        atk: "Cachée dans le noir : seul son leurre lumineux est visible. Elle mord quand on s’approche.",
      },
    ];
    // Réglage : morsures des monstres de rang « petit » (voir REGLAGES.combat dans js/00-reglages.js)
    for (const M of SEA_MONSTER_TYPES)
      if (M.tier === 1 && M.bite) M.bite = Math.max(1, Math.round(M.bite * REGLAGES.combat.morsurePetits));
    const PIRATE = 12,
      COAST_SHARK = SEA_MONSTER_TYPES.length;
    SEA_MONSTER_TYPES.push({
      name: "Requin des récifs",
      b: 0,
      tier: 0,
      n: 4,
      gap: 11,
      hp: 8,
      speed: 50,
      wander: 24,
      bite: 9,
      xp: 12,
      ec: 2,
      dash: 215,
      rad: (k) => [13, 10, 8, 5][k],
      ai: "stalk",
      atk: "Son sillage annonce une charge droite. Écarte-toi de sa trajectoire, puis profite de son demi-tour.",
    });
    TROPHY_NAME[COAST_SHARK] = "Dent de requin des récifs";
    const REEF_CRAB = SEA_MONSTER_TYPES.length,
      FOG_JELLY = REEF_CRAB + 1,
      MIRROR_ANGLER = REEF_CRAB + 2;
    SEA_MONSTER_TYPES.push(
      {
        name: "Crabe cuirassé",
        b: 4,
        tier: 1,
        n: 1,
        gap: 12,
        hp: 16,
        speed: 36,
        wander: 16,
        bite: 13,
        xp: 26,
        ec: 3,
        rad: () => 24,
        ai: "chase",
        profile: "crab",
        atk: "Il claque deux fois des pinces avant de frapper devant lui. Écarte-toi du secteur marqué, puis vise son flanc.",
      },
      {
        name: "Méduse des brumes",
        b: 6,
        tier: 1,
        n: 1,
        gap: 12,
        hp: 13,
        speed: 34,
        wander: 17,
        bite: 12,
        xp: 28,
        ec: 3,
        rad: () => 22,
        ai: "chase",
        profile: "jelly",
        atk: "Ses filaments s’allument. Sors de l’anneau avant la décharge et reviens pendant qu’elle s’éteint.",
      },
      {
        name: "Baudroie miroir",
        b: 7,
        tier: 2,
        n: 1,
        gap: 12,
        hp: 22,
        speed: 47,
        wander: 18,
        bite: 16,
        xp: 49,
        ec: 5,
        rad: () => 25,
        ai: "chase",
        profile: "angler",
        atk: "Deux lueurs apparaissent. Touche celle qui fend l’eau pour révéler la baudroie et interrompre son attaque.",
      },
    );
    TROPHY_NAME[REEF_CRAB] = "Pince de corail";
    TROPHY_NAME[FOG_JELLY] = "Filament des brumes";
    TROPHY_NAME[MIRROR_ANGLER] = "Leurre miroir";
    // Quatre nouvelles espèces pour les mers qui en manquaient
    const GIANT_CLAM = SEA_MONSTER_TYPES.length,
      FLYING_FISH = GIANT_CLAM + 1,
      GHOST_SQUID = GIANT_CLAM + 2,
      GIANT_ISOPOD = GIANT_CLAM + 3;
    SEA_MONSTER_TYPES.push(
      {
        name: "Bénitier géant",
        b: 4,
        tier: 1,
        n: 1,
        gap: 12,
        hp: 20,
        speed: 22,
        wander: 6,
        bite: 15,
        xp: 30,
        ec: 3,
        rad: () => 24,
        ai: "ambush",
        jawD: 110,
        atk: "Caché dans le corail, il s’ouvre d’un coup et happe ce qui passe. Tire dès que sa coquille s’entrouvre.",
      },
      {
        name: "Poissons-volants",
        b: 5,
        tier: 0,
        n: 1,
        gap: 8,
        hp: 3,
        speed: 72,
        wander: 30,
        bite: 5,
        xp: 6,
        ec: 1,
        rad: (k) => 8,
        ai: "circle",
        grp: [3, 5],
        atk: "Un banc qui bondit hors de l’eau autour du bateau. Vise-les quand ils retombent.",
      },
      {
        name: "Calmar fantôme",
        b: 6,
        tier: 2,
        n: 3,
        gap: 12,
        hp: 24,
        speed: 50,
        wander: 14,
        bite: 18,
        xp: 46,
        ec: 4,
        rad: (k) => [16, 13, 9][k],
        ai: "stalk",
        atk: "Il s’efface dans la brume puis réapparaît tout près. Tire quand ses taches lumineuses s’allument.",
      },
      {
        name: "Isopode colossal",
        b: 7,
        tier: 1,
        n: 2,
        gap: 12,
        hp: 26,
        speed: 40,
        wander: 12,
        bite: 16,
        xp: 32,
        ec: 4,
        dash: 200,
        rad: (k) => [20, 16][k],
        ai: "chase",
        atk: "Il se roule en boule cuirassée puis charge droit. Écarte-toi et vise ses plaques arrière.",
      },
    );
    TROPHY_NAME[GIANT_CLAM] = "Nacre géante";
    TROPHY_NAME[FLYING_FISH] = "Nageoire-aile";
    TROPHY_NAME[GHOST_SQUID] = "Bec spectral";
    TROPHY_NAME[GIANT_ISOPOD] = "Plaque abyssale";

    const NAVAL_ATTACK = {
      [REEF_CRAB]: { wind: 1.45, range: 104, radius: 110, arc: 0.68, opening: 2.45 },
      [FOG_JELLY]: { wind: 1.8, range: 110, radius: 128, opening: 2.7 },
      [MIRROR_ANGLER]: { wind: 2.05, range: 215, dive: true, mirror: true, radius: 42, opening: 2.6 },
      [COAST_SHARK]: { wind: 1.65, run: 1.15, range: 225, opening: 2.8, wake: true },
      5: { wind: 1, run: 1.42, range: 285, opening: 1.95 },
      15: { wind: 1.72, range: 310, opening: 2.15, dive: true, surfaceLead: 0.52 },
      21: { wind: 1.04, run: 1.27, range: 255, opening: 2.2, dash: 221, combo: true },
    };
    const TIER_NAME = ["Petit", "Moyen", "Dangereux", "Légende"];
    const LEVIATHAN = 13,
      HYDRA = 14,
      MANTA = 15;
    const eshots = []; // tirs ennemis : feu, poison, rochers, boulets fantômes
    function openWater(x, y, m = 25) {
      return x > 100 && y > 100 && x < WORLD - 100 && y < WORLD - 100 && coastDist(x, y) > m;
    }
    function monsterCanGo(ty, x, y) {
      if (x < 100 || y < 100 || x > WORLD - 100 || y > WORLD - 100 || nearHome(x, y, ty)) return false;
      const M = SEA_MONSTER_TYPES[ty];
      if (M.coast) {
        const cd = coastDist(x, y);
        return cd > 8 && cd < 170;
      }
      if (M.b < 0) return coastDist(x, y) > 40;
      if (biomeAt(x, y) !== M.b) return false;
      if (ty === 0 || ty === 5) return isDeep(x, y);
      return coastDist(x, y) > (ty === 7 ? 12 : 25);
    }

    // En attendant leurs propres monstres (phase C), les nouvelles mers empruntent ceux des mers voisines
    const BIOME_POOL = { 4: [4, 0], 5: [5, 3], 6: [6, 1], 7: [7, 2] };
    function pickType(b, mu, noGrp, maxTier = 2) {
      const c = [],
        bs = BIOME_POOL[b] || [b];
      SEA_MONSTER_TYPES.forEach((M, i) => {
        if (bs.includes(M.b) && M.tier <= maxTier && !(noGrp && M.grp))
          c.push([
            i,
            (M.tier === 0 ? 5 : M.tier === 1 ? 3 : 0.3 + (mu - 1) * 2) / (1 + (huntCounts[i] || 0) * 0.5),
          ]);
      });
      if (!c.length) return null;
      let x = Math.random() * c.reduce((a, e) => a + e[1], 0);
      for (const [i, w] of c) {
        x -= w;
        if (x <= 0) return i;
      }
      return c[0][0];
    }
    let grpId = 0;
    // Les gros monstres sont vraiment gros. Le dessin ET la zone de touche grandissent ensemble
    // (la zone de touche du jeu est le rayon × sk). Petit ×1, Moyen ×1,25, Dangereux ×1,5, Légende ×1,8 ;
    // un nom « géant / titan / colossal » vaut au moins ×1,5.
    const SIZE_BY_TIER = [1, 1.25, 1.5, 1.8];
    function monsterSizeK(ty) {
      const M = SEA_MONSTER_TYPES[ty];
      if (!M || M.ghostShip || ty === PIRATE) return 1;
      let k = SIZE_BY_TIER[M.tier] || 1;
      if (/géant|titan|colossal/i.test(M.name)) k = Math.max(k, 1.5);
      return k * (M.taille || 1); // taille : agrandissement propre à un monstre (ex. la Raie-tonnerre)
    }
    function makeMonster(ty, x, y, h, mu) {
      const M = SEA_MONSTER_TYPES[ty],
        segs = [];
      for (let i = 0; i < M.n; i++)
        segs.push({ x: x - Math.cos(h) * i * M.gap, y: y - Math.sin(h) * i * M.gap });
      const hv = Math.max(1, Math.round(M.hp * mu));
      return {
        type: ty,
        mu,
        sk: (1 + 0.125 * (mu - 1)) * monsterSizeK(ty),
        jaw: 0,
        maxHp: hv,
        hp: hv,
        segs,
        h,
        bite: 0,
        flash: 0,
        wob: Math.random() * 9,
        wander: h,
        dash: 0,
        dashCd: 2,
        st: 0,
        mode: "",
        hidden: false,
        aggro: 0,
        hx: x,
        hy: y,
        seed: Math.random() * 1000,
        orb: Math.random() * 7,
        gs: 1,
        fireCd: 2,
        charge: 0,
        fade: 1,
        tink: 0,
        side: 1,
        phT: 7,
        heads:
          ty === HYDRA
            ? [-0.75, 0, 0.75].map((o, i) => ({
                o,
                hp: Math.max(1, Math.round(M.hp * mu)),
                max: Math.max(1, Math.round(M.hp * mu)),
                L: 55,
                strike: 0,
                cd: 1 + i * 0.9,
                x: x,
                y: y,
                a: 0,
                flash: 0,
              }))
            : null,
      };
    }
    const MAX_SMALL = 8;
    function spawnSerpent() {
      const distance = homeCoastDistance(boat.x, boat.y),
        tier = encounterTier(boat.x, boat.y, distance);
      if (foot.on || tier < 0) return;
      const b = biomeAt(boat.x, boat.y),
        small = serpents.filter((m) => SEA_MONSTER_TYPES[m.type].grp).length;
      const ty =
        b === 0 && tier === 0 && Math.random() < 0.58
          ? COAST_SHARK
          : pickType(b, distMult(boat.x, boat.y), small > MAX_SMALL - 2, tier);
      if (ty == null) return;
      const M = SEA_MONSTER_TYPES[ty];
      for (let tries = 0; tries < 20; tries++) {
        // le crocodile se poste en embuscade devant le bateau
        const a =
            ty === 7
              ? Math.atan2(boat.vy, boat.vx) + (Math.random() - 0.5) * 1.2
              : Math.random() * Math.PI * 2,
          d =
            ty === COAST_SHARK
              ? 305 + Math.random() * 95
              : ty === 7
                ? 300 + Math.random() * 150
                : 520 + Math.random() * 260;
        const x = boat.x + Math.cos(a) * d,
          y = boat.y + Math.sin(a) * d;
        if (wreckShelterAt(x, y) || !monsterCanGo(ty, x, y) || ((ty === 0 || ty === 5) && !isDeep(x, y, 120)))
          continue;
        const h = Math.random() * Math.PI * 2,
          mu = distMult(x, y);
        if (M.grp) {
          const n = Math.min(
              tier === 0 ? 2 : MAX_SMALL - small,
              M.grp[0] + ((Math.random() * (M.grp[1] - M.grp[0] + 1)) | 0),
            ),
            g = ++grpId;
          for (let i = 0; i < n; i++) {
            let px = x + (Math.random() - 0.5) * 70,
              py = y + (Math.random() - 0.5) * 70;
            if (!monsterCanGo(ty, px, py) || nearHome(px, py, ty)) {
              px = x;
              py = y;
            }
            const s = makeMonster(ty, px, py, h, mu);
            if (isNight() && Math.random() < 1 / 3) s.noct = true;
            s.gs = n;
            s.grp = g;
            s.orb = (i / n) * Math.PI * 2;
            s.dashCd = 1 + i * 1.2;
            serpents.push(s);
          }
        } else {
          const s = makeMonster(ty, x, y, h, mu);
          makeElite(s);
          if (isNight() && Math.random() < 1 / 3 && M.tier < 3) s.noct = true;
          if (M.ai === "ambush") {
            s.mode = "lurk";
            s.hidden = true;
          }
          if (M.ai === "stalk") {
            s.mode = "fin";
            s.st = 3;
          }
          serpents.push(s);
        }
        return;
      }
    }
    // Pirate fantôme : environ une nuit sur trois, une seule apparition, se dissout à l'aube
    let pirRoll = false,
      pirNight = false,
      pirT = 0;
    function updatePirate(dt) {
      if (!isNight()) {
        pirRoll = false;
        return;
      }
      if (!pirRoll) {
        pirRoll = true;
        pirNight = Math.random() < 1 / 3;
        pirT = 15 + Math.random() * 45;
      }
      if (!pirNight || partie.sinking || foot.on || seaMonsterTier(homeCoastDistance(boat.x, boat.y)) < 3)
        return;
      pirT -= dt;
      if (pirT > 0 || serpents.some((s) => s.type === PIRATE)) return;
      for (let k = 0; k < 14; k++) {
        const a = Math.random() * 7,
          x = boat.x + Math.cos(a) * 620,
          y = boat.y + Math.sin(a) * 620;
        if (!monsterCanGo(PIRATE, x, y) || nearHome(x, y)) continue;
        const s = makeMonster(PIRATE, x, y, a + Math.PI, distMult(x, y));
        s.fade = 0;
        s.side = Math.random() < 0.5 ? 1 : -1;
        s.phT = 7;
        s.fireCd = 3;
        serpents.push(s);
        pirNight = false;
        toast.textContent = "Un navire fantôme approche…";
        toast.style.color = "#9dffc8";
        biomeBannerT = 2.6;
        return;
      }
    }
    // Lune : pleine une nuit sur quatre
    function nightIdx() {
      return Math.floor(partie.dayT / DAY_LENGTH);
    }
    function fullMoon() {
      return nightIdx() % 4 === 3;
    }
    function nearHome(x, y, ty) {
      return encounterTier(x, y) < (SEA_MONSTER_TYPES[ty]?.tier ?? 0);
    }
    // monstres côtiers et gardiens des îles
    let coastT = 6;
    function nearIsle() {
      let best = null,
        bd = 1e9;
      for (const is of islands) {
        if (is.home) continue;
        const d = Math.hypot(boat.x - is.x, boat.y - is.y) - is.r;
        if (d < bd) {
          bd = d;
          best = is;
        }
      }
      return bd < 700 ? best : null;
    }
    const wreckPatrolRoute = (() => {
      const I = STARTER_WRECK,
        P = wreckAccessPoint();
      if (!P) return [];
      for (const side of [1, -1]) {
        const route = [0.85, 1.45, 2.05].map((offset) => {
          const a = P.a + side * offset,
            d = radiusAt(I, a) + 170;
          return { x: I.x + Math.cos(a) * d, y: I.y + Math.sin(a) * d };
        });
        if (
          route.every(
            (from, i) =>
              i === 0 ||
              [0, 0.25, 0.5, 0.75, 1].every((k) => {
                const prev = route[i - 1],
                  x = prev.x + (from.x - prev.x) * k,
                  y = prev.y + (from.y - prev.y) * k;
                return wreckShelterAt(x, y) && monsterCanGo(COAST_SHARK, x, y);
              }),
          )
        )
          return route;
      }
      return [];
    })();
    function updateWreckPatrol() {
      const I = STARTER_WRECK,
        from = wreckPatrolRoute[0];
      if (
        !from ||
        !wreckShelterAt(boat.x, boat.y) ||
        I.guardBack > partie.dayT ||
        serpents.some((m) => m.wreckPatrol)
      )
        return;
      const start = wreckPatrolRoute.reduce(
        (far, P) =>
          Math.hypot(P.x - boat.x, P.y - boat.y) > Math.hypot(far.x - boat.x, far.y - boat.y) ? P : far,
        from,
      );
      if (Math.hypot(start.x - boat.x, start.y - boat.y) < 220) return;
      const m = makeMonster(COAST_SHARK, start.x, start.y, 0, 1);
      m.wreckPatrol = true;
      m.isle = I;
      m.patrolIndex = wreckPatrolRoute.indexOf(start);
      m.patrolDirection = m.patrolIndex === 2 ? -1 : 1;
      serpents.push(m);
    }
    // Pendant qu'on est à terre (sauf au port) : de temps en temps, un monstre marin vient rôder près de la côte.
    // Il tourne autour de l'île sans attaquer (ni le héros, ni le bateau amarré), puis repart. REGLAGES.merAPied.
    let rodeurT = 0;
    function updateRodeurs(dt) {
      const R = REGLAGES.merAPied,
        is = foot.on ? foot.is : null,
        aTerre = is && !is.home && is !== STARTER_WRECK && !mine.on;
      for (let i = serpents.length - 1; i >= 0; i--) {
        const m = serpents[i];
        if (m.partant > 0) {
          m.partant -= dt;
          if (m.partant <= 0) serpents.splice(i, 1);
          continue;
        }
        if (!m.rodeur) continue;
        m.rodeur -= dt;
        // fin de la ronde (ou retour au bateau) : il s'éloigne vers le large puis disparaît
        if (m.rodeur <= 0 || !aTerre) {
          const I = m.isle,
            h = m.segs[0],
            a = I ? Math.atan2(h.y - I.y, h.x - I.x) : m.h;
          m.rodeur = 0;
          m.isle = null;
          m.aggro = 0;
          m.hx = h.x + Math.cos(a) * 900;
          m.hy = h.y + Math.sin(a) * 900;
          m.breakAway = 14;
          m.partant = 12;
        }
      }
      if (!aTerre) {
        rodeurT = R.rodeurToutesLesSecondes * (0.5 + Math.random());
        return;
      }
      if (serpents.some((m) => m.rodeur)) return;
      rodeurT = Math.min(rodeurT, R.rodeurToutesLesSecondes * 1.5) - dt; // un réglage modifié s'applique tout de suite
      if (rodeurT > 0) return;
      rodeurT = R.rodeurToutesLesSecondes * (0.5 + Math.random());
      for (let k = 0; k < 16; k++) {
        const a = Math.random() * 7,
          Rr = radiusAt(is, a) * 1.15 + 40,
          x = is.x + Math.cos(a) * Rr,
          y = is.y + Math.sin(a) * Rr;
        const ty = pickType(is.b, distMult(x, y), false);
        if (
          ty == null ||
          SEA_MONSTER_TYPES[ty].tier > 1 ||
          SEA_MONSTER_TYPES[ty].grp ||
          !monsterCanGo(ty, x, y)
        )
          continue;
        const m = makeMonster(ty, x, y, a + Math.PI / 2, distMult(x, y));
        m.isle = is;
        m.orbA = a;
        m.rodeur = R.rodeurDuree;
        serpents.push(m);
        break;
      }
    }
    function updateCoastal(dt) {
      updateRodeurs(dt);
      if (foot.on || partie.sinking) return;
      updateWreckPatrol();
      if (wreckShelterAt(boat.x, boat.y)) return;
      const is = nearIsle();
      coastT -= dt;
      if (is && coastT <= 0) {
        coastT = 8 + Math.random() * 6;
        if (serpents.filter((m) => SEA_MONSTER_TYPES[m.type].coast).length < 3) {
          const ty = Math.random() < 0.5 ? 16 : 17,
            ba = Math.atan2(boat.y - is.y, boat.x - is.x);
          for (let k = 0; k < 20; k++) {
            const a = ba + (Math.random() - 0.5) * 1.6,
              R = radiusAt(is, a) + 30 + Math.random() * 60,
              x = is.x + Math.cos(a) * R,
              y = is.y + Math.sin(a) * R;
            if (!monsterCanGo(ty, x, y) || Math.hypot(x - boat.x, y - boat.y) < 180) continue;
            const m = makeMonster(ty, x, y, a, distMult(x, y));
            if (ty === 17) {
              m.mode = "lurk";
              m.hidden = true;
            }
            serpents.push(m);
            break;
          }
        }
      }
      // gardiens : 1 ou 2 monstres qui tournent autour de chaque île proche
      for (const I of islands) {
        if (serpents.filter((m) => m.isle).length >= 3) break;
        if (I.home || I === STARTER_WRECK || Math.hypot(boat.x - I.x, boat.y - I.y) > 1100) continue;
        if ((I.guardBack || 0) > partie.dayT) continue;
        const want = 1 + (islands.indexOf(I) % 2),
          have = serpents.filter((m) => m.isle === I).length;
        if (have >= want) continue;
        for (let k = 0; k < 12; k++) {
          const a = Math.random() * 7,
            R = radiusAt(I, a) * 1.4 + 70,
            x = I.x + Math.cos(a) * R,
            y = I.y + Math.sin(a) * R;
          const ty = pickType(I.b, distMult(x, y), false);
          if (
            ty == null ||
            SEA_MONSTER_TYPES[ty].tier > 1 ||
            !monsterCanGo(ty, x, y) ||
            Math.hypot(x - boat.x, y - boat.y) < 350
          )
            continue;
          const m = makeMonster(ty, x, y, a + Math.PI / 2, distMult(x, y));
          m.isle = I;
          m.orbA = a;
          serpents.push(m);
          break;
        }
      }
    }
    function guardOrbit(s, head) {
      if (s.wreckPatrol) {
        let P = wreckPatrolRoute[s.patrolIndex];
        if (Math.hypot(head.x - P.x, head.y - P.y) < 27) {
          if (s.patrolIndex === 0) s.patrolDirection = 1;
          if (s.patrolIndex === wreckPatrolRoute.length - 1) s.patrolDirection = -1;
          s.patrolIndex += s.patrolDirection;
          P = wreckPatrolRoute[s.patrolIndex];
        }
        return Math.atan2(P.y - head.y, P.x - head.x);
      }
      const I = s.isle;
      s.orbA += (0.12 / (I.r / 100)) * (1 / 60);
      // un rôdeur passe plus près de la côte que les gardiens habituels
      const R = s.rodeur ? radiusAt(I, s.orbA) * 1.15 + 40 : radiusAt(I, s.orbA) * 1.4 + 70,
        tx = I.x + Math.cos(s.orbA) * R,
        ty = I.y + Math.sin(s.orbA) * R;
      return Math.atan2(ty - head.y, tx - head.x);
    }
    function evActive(ev) {
      return ev === "moon"
        ? isNight() && fullMoon()
        : ev === "storm"
          ? weatherState.cur === "storm" && weatherState.k > 0.6
          : ev === "orage"
            ? weatherState.cur === "orage" && weatherState.k > 0.6
            : true;
    }
    const SPECIAL_MONSTER_EVENTS = {
      moon: { ty: 13, msg: "La pleine lune se reflète… quelque chose remue.", c: "#dfe9ff" },
      storm: { ty: 14, msg: "Trois têtes surgissent des vagues…", c: "#9fe0ff" },
      orage: { ty: 15, msg: "L'air crépite… une ombre plane au-dessus des vagues.", c: "#fff3a0" },
    };
    const evSt = {
      moon: { on: false, done: false, t: 0 },
      storm: { on: false, done: false, t: 0 },
      orage: { on: false, done: false, t: 0 },
    };
    function updateEvents(dt) {
      for (const k in SPECIAL_MONSTER_EVENTS) {
        const E = SPECIAL_MONSTER_EVENTS[k],
          S = evSt[k],
          on = evActive(k);
        if (on && !S.on) {
          S.done = false;
          S.t = 12 + Math.random() * 25;
        }
        S.on = on;
        if (
          !on ||
          S.done ||
          partie.sinking ||
          foot.on ||
          seaMonsterTier(homeCoastDistance(boat.x, boat.y)) < 3
        )
          continue;
        S.t -= dt;
        if (S.t > 0) continue;
        if (serpents.some((m) => m.type === E.ty)) {
          S.done = true;
          continue;
        }
        for (let q = 0; q < 16; q++) {
          const a = Math.random() * 7,
            x = boat.x + Math.cos(a) * 560,
            y = boat.y + Math.sin(a) * 560;
          if (!monsterCanGo(E.ty, x, y) || nearHome(x, y) || (E.ty === HYDRA && coastDist(x, y) < 90))
            continue;
          const m = makeMonster(E.ty, x, y, a + Math.PI, distMult(x, y));
          m.fade = 0;
          if (m.heads) m.hp = m.maxHp = m.heads.reduce((a2, q2) => a2 + q2.hp, 0);
          serpents.push(m);
          S.done = true;
          splashAt(x, y, 30, 1.6);
          toast.textContent = E.msg;
          toast.style.color = E.c;
          biomeBannerT = 2.8;
          break;
        }
      }
    }
    // Bestiaire : monstres vus et tués

    function seeMonster(ty) {
      if (partie.bseen[ty]) return;
      partie.bseen[ty] = 1;
      wantCard("bestiaire");
      wantCard("combat");
      setTimeout(() => checkCollections(), 2600);
      document.getElementById("gear").classList.add("dot");
      document.getElementById("bestBtn").classList.add("dot");
    }
    function killMonster(s, si) {
      if (s.isle) s.isle.guardBack = partie.dayT + DAY_LENGTH * 2;
      const M = SEA_MONSTER_TYPES[s.type],
        h = s.segs[0],
        mu = (s.mu || 1) * (1 + DANGER.v * 0.8) * (s.noct ? 1.5 : 1) * (s.bossK || 1);
      if (s.horde) hordeKill(s);
      if (s.boss != null) bossKill(s);
      if (combat.target === s) combat.target = null;
      dangerKill();
      huntCounts[s.type] = (huntCounts[s.type] || 0) + 1;
      rumorKill(s);
      if (s.inv) specialEvent.killed++;
      if (specialEvent.cur === "sang" && !s.inv) {
        dropOrbs(h.x, h.y, Math.round(M.xp * mu));
        lootRes(h.x, h.y - 4, "r:ecaille", Math.max(1, Math.round(M.ec * mu * (M.grp ? 0.5 : 1))));
        addTrophy(String(s.type));
      }
      const col =
        [
          "190,140,255",
          "140,170,90",
          "200,170,150",
          "255,120,50",
          "200,215,225",
          "150,170,185",
          "130,150,60",
          "90,110,70",
          "150,160,170",
          "230,235,240",
          "255,150,60",
          "255,120,40",
          "150,255,200",
          "220,235,255",
          "80,150,140",
          "140,210,255",
        ][s.type] ||
        ["230,120,70", "90,110,80"][s.type - 16] ||
        "200,180,150";
      for (const gg of s.segs)
        for (let p = 0; p < (s.type === PIRATE ? 14 : 3); p++)
          effects.push({
            x: gg.x + (Math.random() - 0.5) * 30,
            y: gg.y + (Math.random() - 0.5) * 30,
            vx: (Math.random() - 0.5) * 90,
            vy: (Math.random() - 0.5) * 90,
            life: 0.9,
            c: col,
            r: 4,
          });
      serpents.splice(si, 1);
      DYING.push({ s, t: 0 });
      if (M.name === "Poulpe à encre" && !partie.ownedAccessories.cape && Math.random() < 0.2)
        grantAcc("cape");
      partie.bseen[s.type] = 1;
      partie.bkill[s.type] = (partie.bkill[s.type] || 0) + 1;
      dailyProg("kill", 1);
      if (M.tier >= 2) dailyProg("boss", 1);
      if (M.tier >= 2) victory(M.tier === 3 ? "LÉGENDE VAINCUE" : "MONSTRE VAINCU", M.name);
      addTrophy(String(s.type));
      popText(h.x, h.y - 30, "+1 " + TROPHY_NAME[s.type].toLowerCase(), "255,230,170");
      {
        const dk5 = dangerK(h.x, h.y);
        let g = Math.round([5, 12, 30, 80][M.tier] * (s.mu || 1) * (M.grp ? 0.5 : 1));
        if (dk5 > 0.2 && Math.random() < dk5 * 0.5) g += Math.round(5 + dk5 * 30 * (1 + M.tier));
        partie.gold += g;
        showGold();
        popText(h.x, h.y - 44, "+" + g + " or", "255,215,94");
      } // Toujours de l'or
      if (Math.random() < [0.02, 0.04, 0.08, 0.2][M.tier]) lootRes(h.x, h.y - 20, "r:coeur", 1); // Objet rare
      {
        const rb = M.b >= 0 ? M.b : biomeAt(h.x, h.y),
          pr = [0.35, 0.6, 0.85, 1][M.tier] || 0.35;
        if (Math.random() < pr) lootRes(h.x, h.y - 8, NODE_RES[rb], 1 + (M.tier >= 2 ? 1 : 0));
      }
      dropOrbs(h.x, h.y, Math.round(M.xp * mu));
      lootRes(h.x, h.y, "r:ecaille", Math.max(1, Math.round(M.ec * mu * (M.grp ? 0.5 : 1))));
      if (M.tier === 3) {
        chests.push({ x: h.x, y: h.y, r: 4, ph: Math.random() * 7, keep: true });
        lootRes(h.x, h.y - 16, "r:perle", 1 + Math.round(mu));
        splashAt(h.x, h.y, 30, 1.4);
        shake = Math.max(shake, 0.3);
      } else if (Math.random() < (M.tier === 2 ? 0.3 : 0.15) * (1 + DANGER.v))
        lootRes(h.x, h.y - 16, "r:fer", Math.max(1, Math.round(mu)));
      wreckBountyKill(s);
      if (M.ghostShip) grantBlade("stormBlade");
      if (partie.bkill[s.type] === 1 && (s.type === COAST_SHARK || M.ghostShip)) {
        victory("PLAN DE DÉCORATION", M.ghostShip ? "Lanterne du Galion noyé" : "Dent de requin sculptée");
        saveGame();
      } else if (s.boss != null || s.wreckPatrol) saveGame();
    }
    function distSeg(px, py, ax, ay, bx, by) {
      const vx = bx - ax,
        vy = by - ay,
        l = vx * vx + vy * vy || 1,
        k = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l));
      return Math.hypot(px - ax - vx * k, py - ay - vy * k);
    }
    // ===== Tir en rafale, éclair de bouche, harpon, barils explosifs =====
    const BURST = { n: 0, t: 0 },
      muzzleFlashes = [],
      harpoonState = { cd: 0, on: null },
      BARRELS = [],
      sulfurPlumes = { list: [], t: 0 };
    function fireShot(best, k) {
      const model = boatParts.canon === 1 ? weaponModel() : null;
      if (boatParts.canon === 1 && !spendWeaponAmmo(model)) return;
      const arrow = model?.bow ? partie.selectedArrow : null;
      if (model?.blade) {
        if (Math.hypot(best.x - boat.x, best.y - boat.y) > model.range) return;
        const a = Math.atan2(best.y - boat.y, best.x - boat.x);
        balls.push({
          x: best.x,
          y: best.y,
          vx: 0,
          vy: 0,
          life: 0.01,
          dmg: cDmg() * k * model.damage,
          blade: true,
          wearDeckBlade: model === FIELD_GEAR.deckBlade,
          element: model.element,
        });
        rifleShotAt = gameTime;
        rifleShotAngle = a;
        turretAimK = 1;
        weaponFeedback(model);
        return;
      }
      if (window.haptic) haptic("light");
      const tx0 = turretLocalX(),
        rf0 = boatParts.canon === 1,
        mo = arrow ? 12 : rf0 ? 21 : 14,
        lat = rf0 ? 2.2 : 0,
        ox = boat.x + Math.cos(boat.a) * tx0 + Math.cos(turretA) * mo - Math.sin(turretA) * lat,
        oy = boat.y + Math.sin(boat.a) * tx0 + Math.sin(turretA) * mo + Math.cos(turretA) * lat;
      const ang = Math.atan2(best.y - oy, best.x - ox) + (Math.random() - 0.5) * 0.07;
      const rifle = boatParts.canon === 1,
        bs = arrow ? 395 : rifle ? 760 : C.ballSpeed;
      {
        // canon à mitraille : plusieurs boulets en éventail, chacun plus faible
        const M = !model && !rifle && voie("canon").boulets ? voie("canon") : null,
          n = M ? M.boulets : 1;
        for (let j = 0; j < n; j++) {
          const crit = Math.random() < 0.1,
            aj = ang + (n > 1 ? (j - (n - 1) / 2) * 0.16 : 0);
          balls.push({
            x: ox,
            y: oy,
            vx: Math.cos(aj) * bs,
            vy: Math.sin(aj) * bs,
            life: ((model?.range ?? cRange()) + 40) / bs,
            delay: 0,
            dmg: cDmg() * k * (model?.damage ?? 1) * (crit ? 2 : 1) * (M ? M.degatsParBoulet : 1),
            crit,
            bullet: rifle && !arrow,
            arrow,
            element: ARROWS[arrow]?.element,
            tr: 1,
          });
        }
      }
      if (rifle) {
        rifleShotAt = gameTime;
        rifleShotAngle = turretA;
        turretAimK = 1;
        weaponFeedback(model);
      } else {
        muzzleFlashes.push({ x: ox, y: oy, a: ang, t0: gameTime, big: true });
        for (let p = 0; p < 6; p++)
          effects.push({
            x: ox,
            y: oy,
            vx: Math.cos(ang) * 90 + (Math.random() - 0.5) * 50,
            vy: Math.sin(ang) * 90 + (Math.random() - 0.5) * 50,
            life: 0.7,
            c: "225,225,220",
            r: 5,
            grow: 1,
          });
      }
      turretKick = arrow ? 0.35 : rifle ? 1.5 : 1;
      if (!arrow) shake = Math.max(shake, rifle ? 0.13 : 0.09);
      if (audioCtx && !rifle) {
        noise(0.2, 0.18, 380);
        tone(70, 0.22, "sine", 0.12, 0, -30);
      }
    }
    let ramCd = 0;
    function updateRam(dt) {
      ramCd -= dt;
      if (!EQUIP.proue || foot.on || partie.sinking || ramCd > 0) return;
      const sp = Math.hypot(boat.vx, boat.vy);
      if (sp < 70) return;
      const fx0 = boat.x + Math.cos(boat.a) * 18,
        fy0 = boat.y + Math.sin(boat.a) * 18;
      for (let si = serpents.length - 1; si >= 0; si--) {
        const s = serpents[si];
        if (s.hidden) continue;
        const g = s.segs[0];
        if (Math.hypot(g.x - fx0, g.y - fy0) > SEA_MONSTER_TYPES[s.type].rad(0) * (s.sk || 1) + 16) continue;
        const dm =
          cDmg() * (0.6 + 0.4 * EQUIP.proue) * Math.min(1.5, sp / 110) * navalDamageFactor(s, boat.x, boat.y);
        ramCd = 0.8;
        dmgNum(g.x, g.y, dm, false);
        s.hp -= dm;
        s.flash = 0.15;
        s.aggro = 4;
        popText(g.x, g.y - 26, "Éperonnage !", "255,220,150");
        shake = Math.max(shake, 0.25);
        if (window.haptic) haptic("heavy");
        if (audioCtx) noise(0.25, 0.15, 500);
        if (s.hp <= 0) killMonster(s, si);
        break;
      }
    }
    function fireHeavy(best) {
      if (window.haptic) haptic("medium");
      const tx0 = turretLocalX(),
        ox = boat.x + Math.cos(boat.a) * tx0 + Math.cos(turretA) * 16,
        oy = boat.y + Math.sin(boat.a) * tx0 + Math.sin(turretA) * 16,
        ang = Math.atan2(best.y - oy, best.x - ox),
        bs = 640;
      balls.push({
        x: ox,
        y: oy,
        vx: Math.cos(ang) * bs,
        vy: Math.sin(ang) * bs,
        life: (cRange() + 80) / bs,
        delay: 0,
        dmg: cDmg() * 2.6,
        crit: false,
        harpoon: true,
        pierce: 3,
        hitSet: new Set(),
        tr: 1,
      });
      muzzleFlashes.push({ x: ox, y: oy, a: ang, t0: gameTime, big: true });
      turretKick = 1.4;
      shake = Math.max(shake, 0.12);
      if (audioCtx) {
        tone(180, 0.18, "triangle", 0.08, 0, -90);
        noise(0.18, 0.12, 900);
      }
    }
    function fireMortar(best) {
      if (window.haptic) haptic("medium");
      const T = 0.95,
        tx = best.x + (best.vx || 0) * 0,
        ty = best.y;
      mortarShells.push({
        x0: boat.x,
        y0: boat.y,
        tx: tx + (Math.random() - 0.5) * 12,
        ty: ty + (Math.random() - 0.5) * 12,
        t: 0,
        T,
        dmg: cDmg() * 2,
        R: 62,
      });
      muzzleFlashes.push({ x: boat.x, y: boat.y, a: turretA, t0: gameTime, big: true });
      turretKick = 1.6;
      shake = Math.max(shake, 0.14);
      if (audioCtx) {
        noise(0.3, 0.2, 240);
        tone(55, 0.35, "sine", 0.12, 0, -20);
      }
    }
    function updateMortar(dt) {
      for (let i = mortarShells.length - 1; i >= 0; i--) {
        const m = mortarShells[i];
        m.t += dt;
        if (m.t < m.T) continue;
        mortarShells.splice(i, 1);
        splashAt(m.tx, m.ty, 26, 1.5);
        shake = Math.max(shake, 0.2);
        if (audioCtx) noise(0.4, 0.18, 320);
        for (let p = 0; p < 26; p++) {
          const a = Math.random() * 7,
            v = 60 + Math.random() * 170;
          effects.push({
            x: m.tx,
            y: m.ty,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: 0.7,
            c: p % 2 ? "255,190,90" : "255,110,40",
            r: 4,
          });
        }
        for (let si = serpents.length - 1; si >= 0; si--) {
          const s = serpents[si];
          if (s.hidden) continue;
          let dmin = 1e9;
          for (const g of s.segs) dmin = Math.min(dmin, Math.hypot(g.x - m.tx, g.y - m.ty));
          if (dmin > m.R + SEA_MONSTER_TYPES[s.type].rad(0) * (s.sk || 1) * 0.5) continue;
          const dm = m.dmg * (dmin < m.R * 0.5 ? 1 : 0.6) * navalDamageFactor(s, m.tx, m.ty);
          dmgNum(s.segs[0].x, s.segs[0].y, dm, false);
          s.hp -= dm;
          s.flash = 0.15;
          s.aggro = 4;
          onMonsterHit(s, { x: m.tx, y: m.ty, vx: 0, vy: 0 }, dm);
          if (s.heads) for (const H2 of s.heads) H2.hp -= dm / 3;
          if (s.hp <= 0) killMonster(s, si);
        }
      }
    }
    function drawMortar(ox, oy) {
      for (const m of mortarShells) {
        const k = m.t / m.T,
          x = m.x0 + (m.tx - m.x0) * k,
          y = m.y0 + (m.ty - m.y0) * k,
          z = Math.sin(k * Math.PI) * 70;
        ctx.fillStyle = "rgba(0,0,0,.25)";
        ctx.beginPath();
        ctx.ellipse(x + ox, y + oy, 6, 3, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#2b2b2b";
        ctx.beginPath();
        ctx.arc(x + ox, y + oy - z, 6, 0, 7);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.3)";
        ctx.beginPath();
        ctx.arc(x + ox - 2, y + oy - z - 2, 2, 0, 7);
        ctx.fill();
        ctx.strokeStyle = `rgba(255,80,60,${0.3 + 0.4 * k})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(m.tx + ox, m.ty + oy, m.R * (1 - k * 0.25), 0, 7);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    function drawMuzzle(ox, oy) {
      for (let i = muzzleFlashes.length - 1; i >= 0; i--) {
        const m = muzzleFlashes[i],
          k = 1 - (gameTime - m.t0) / 0.07;
        if (k <= 0 || k > 1.5) {
          muzzleFlashes.splice(i, 1);
          continue;
        }
        const X = m.x + ox,
          Y = m.y + oy,
          L = (m.big ? 26 : 18) * k;
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(m.a);
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(softDot("255,200,110"), -L * 0.6, -L * 0.6, L * 1.2, L * 1.2);
        ctx.fillStyle = `rgba(255,240,190,${0.9 * k})`;
        ctx.beginPath();
        ctx.moveTo(0, -2.4 * k);
        ctx.lineTo(L, 0);
        ctx.lineTo(0, 2.4 * k);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = `rgba(255,190,90,${0.7 * k})`;
        ctx.beginPath();
        ctx.moveTo(1, 0);
        ctx.lineTo(L * 0.45, -L * 0.32);
        ctx.lineTo(L * 0.3, 0);
        ctx.lineTo(L * 0.45, L * 0.32);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    function monsterAt(sx, sy) {
      const z = zoomCur;
      let best = null,
        bd = 44;
      for (const m of serpents) {
        if (m.hidden) continue;
        const pts = m.heads ? m.heads.filter((q) => q.hp > 0) : m.segs;
        for (const g of pts) {
          const d = Math.hypot(sx - (g.x + lastOX) * z, sy - (g.y + lastOY) * z);
          if (d < bd) {
            bd = d;
            best = m;
          }
        }
      }
      return best;
    }
    // dégâts directs (harpon, baril) : bouclier, têtes d'hydre, chiffres, impact, mort
    function dmgMonster(s, dm, b, H2) {
      const si = serpents.indexOf(s);
      if (si < 0) return;
      if (navalOpen(s)) dm *= 1.25;
      dm *= navalDamageFactor(s, boat.x, boat.y);
      if (H2) {
        if (H2.hp <= 0) return;
        H2.hp -= dm;
        H2.flash = 0.15;
        s.aggro = 4;
        s.hp = s.heads.reduce((a, q) => a + Math.max(0, q.hp), 0);
        if (H2.hp <= 0) {
          splashAt(H2.x, H2.y, 16, 1.2);
          if (audioCtx) noise(0.4, 0.14, 600);
        }
      } else {
        if (s.shield > 0) {
          const ab = Math.min(s.shield, dm);
          s.shield -= ab;
          dm -= ab;
          s.tink = 0.2;
          if (s.shield <= 0) popText(b.x, b.y - 14, "Bouclier brisé", "140,200,255");
        }
        s.hp -= dm;
        s.flash = 0.15;
        s.aggro = 4;
        if (s.grp) for (const o of serpents) if (o.grp === s.grp) o.aggro = 4;
      }
      dmgNum(b.x, b.y, dm, false);
      onMonsterHit(s, b, dm);
      if (s.hp <= 0) killMonster(s, si);
    }
    function harpOrigin() {
      const tx0 = turretLocalX();
      return { x: boat.x + Math.cos(boat.a) * tx0, y: boat.y + Math.sin(boat.a) * tx0 };
    }
    function fireHarpoon(m) {
      const o = harpOrigin();
      let tg = m.segs[0],
        H2 = null;
      if (m.heads) {
        let bd = 1e9;
        for (const q of m.heads)
          if (q.hp > 0) {
            const d = Math.hypot(q.x - o.x, q.y - o.y);
            if (d < bd) {
              bd = d;
              H2 = q;
            }
          }
        if (H2) tg = H2;
      }
      const a = Math.atan2(tg.y - o.y, tg.x - o.x);
      harpoonState.on = {
        x: o.x,
        y: o.y,
        vx: Math.cos(a) * 950,
        vy: Math.sin(a) * 950,
        a,
        m,
        H2,
        st: "fly",
        d: 0,
        pull: 0,
      };
      harpoonState.cd = 6;
      turretA = a;
      turretKick = 1;
      shake = Math.max(shake, 0.12);
      if (audioCtx) {
        noise(0.12, 0.12, 900);
        tone(320, 0.18, "triangle", 0.06, 0, -180);
      }
    }
    function updateArms(dt) {
      if (!paused) peaceClock.pt += dt;
      tickTip(dt);
      harpoonState.cd = Math.max(0, harpoonState.cd - dt);
      buffs.ragout = Math.max(0, buffs.ragout - dt);
      buffs.speed = Math.max(0, buffs.speed - dt);
      buffs.fish = Math.max(0, buffs.fish - dt);
      buffs.rest = Math.max(0, (buffs.rest || 0) - dt);
      buffs.cool = Math.max(0, (buffs.cool || 0) - dt);
      FIRE.t = Math.max(0, FIRE.t - dt);
      if (PIER.strong && docked() && partie.boatHp < hpMax() && !partie.sinking) {
        partie.boatHp = Math.min(hpMax(), partie.boatHp + hpMax() * 0.015 * dt);
        if (Math.random() < dt * 3) showHp();
      }
      buffUI();
      // appui long sur un monstre = harpon
      if (
        touch &&
        !touch.moved &&
        !touch.harp &&
        !foot.on &&
        crew.st === "boat" &&
        !partie.sinking &&
        fish.mode === "idle" &&
        performance.now() - touch.t0 > 380
      ) {
        const m = monsterAt(touch.ox, touch.oy);
        if (m) {
          touch.harp = true;
          boatMenu = false;
          setNavalTarget(m);
          if (harpoonState.cd <= 0 && !harpoonState.on) fireHarpoon(m);
          else popText(boat.x, boat.y - 34, "Harpon en recharge", "220,225,230");
        }
      }
      const H = harpoonState.on;
      if (H) {
        const o = harpOrigin();
        if (H.st === "fly") {
          H.x += H.vx * dt;
          H.y += H.vy * dt;
          H.d += 950 * dt;
          const m = H.m;
          if (!serpents.includes(m) || m.hidden || (H.H2 && H.H2.hp <= 0)) H.st = "back";
          else {
            const pts = H.H2 ? [H.H2] : m.segs;
            for (let k = 0; k < pts.length; k++) {
              const g = pts[k],
                r = H.H2 ? 16 * m.sk : SEA_MONSTER_TYPES[m.type].rad(k) * (m.sk || 1) + 6;
              if (Math.hypot(g.x - H.x, g.y - H.y) < r) {
                const b = { x: H.x, y: H.y, vx: H.vx, vy: H.vy };
                dmgMonster(m, cDmg() * 4, b, H.H2);
                splashAt(H.x, H.y, 10, 1);
                for (let p = 0; p < 10; p++)
                  effects.push({
                    x: H.x,
                    y: H.y,
                    vx: (Math.random() - 0.5) * 220,
                    vy: (Math.random() - 0.5) * 220,
                    life: 0.35,
                    c: "255,215,150",
                    r: 2,
                  });
                combat.hitStop = Math.max(combat.hitStop, 0.08);
                shake = Math.max(shake, 0.2);
                if (audioCtx) {
                  noise(0.1, 0.2, 300);
                  tone(70, 0.2, "sine", 0.12, 0, -30);
                }
                if (serpents.includes(m) && !m.heads && SEA_MONSTER_TYPES[m.type].tier < 3) {
                  H.st = "pull";
                  H.pull = 0.55;
                  H.k = k;
                } else H.st = "back";
                break;
              }
            }
            if (H.d > cRange() * 1.5) H.st = "back";
          }
        } else if (H.st === "pull") {
          const m = H.m;
          H.pull -= dt;
          if (!serpents.includes(m) || H.pull <= 0) H.st = "back";
          else {
            const g = m.segs[0],
              dx = o.x - g.x,
              dy = o.y - g.y,
              d = Math.hypot(dx, dy);
            if (d > 70) {
              const st = Math.min(320 * dt, d - 70);
              for (const sg of m.segs) {
                sg.x += (dx / d) * st;
                sg.y += (dy / d) * st;
              }
            } else H.st = "back";
            const tip = m.segs[Math.min(H.k || 0, m.segs.length - 1)];
            H.x = tip.x;
            H.y = tip.y;
            if (Math.random() < dt * 20) ripples.push({ x: g.x, y: g.y, r: 2, life: 0.5, max: 10 });
          }
        }
        if (H.st === "back") {
          const dx = o.x - H.x,
            dy = o.y - H.y,
            d = Math.hypot(dx, dy);
          if (d < 20) harpoonState.on = null;
          else {
            const st = Math.min(d, 1100 * dt);
            H.x += (dx / d) * st;
            H.y += (dy / d) * st;
            H.a = Math.atan2(-dy, -dx);
          }
        }
      }
      // barils
      for (let i = BARRELS.length - 1; i >= 0; i--) {
        const B = BARRELS[i];
        B.t += dt;
        B.x += B.vx * dt;
        B.y += B.vy * dt;
        B.vx *= 1 - dt * 1.5;
        B.vy *= 1 - dt * 1.5;
        let go = B.t > 40;
        if (B.t > 0.7 && !go)
          for (const m of serpents) {
            if (m.hidden) continue;
            const pts = m.heads ? m.heads.filter((q) => q.hp > 0) : m.segs;
            if (
              pts.some(
                (g, k) =>
                  Math.hypot(g.x - B.x, g.y - B.y) <
                  (m.heads ? 16 : SEA_MONSTER_TYPES[m.type].rad(k) * (m.sk || 1)) + 34,
              )
            ) {
              go = true;
              break;
            }
          }
        if (go) {
          BARRELS.splice(i, 1);
          explodeBarrel(B);
        }
      }
      // cristaux de soufre au bord des îles volcaniques
      if (biomeAt(boat.x, boat.y) === 3 && !foot.on) {
        sulfurPlumes.t -= dt;
        if (sulfurPlumes.t <= 0 && sulfurPlumes.list.length < 6) {
          sulfurPlumes.t = 3;
          for (let k = 0; k < 14; k++) {
            const a = Math.random() * 7,
              d = 250 + Math.random() * 500,
              x = boat.x + Math.cos(a) * d,
              y = boat.y + Math.sin(a) * d,
              cd = coastDist(x, y);
            if (biomeAt(x, y) !== 3 || cd < 8 || cd > 50) continue;
            sulfurPlumes.list.push({ x, y, ph: Math.random() * 7, n: 3 + ((Math.random() * 3) | 0) });
            break;
          }
        }
      }
      for (let i = sulfurPlumes.list.length - 1; i >= 0; i--) {
        const p = sulfurPlumes.list[i],
          d = Math.hypot(p.x - boat.x, p.y - boat.y);
        if (d > 1300) {
          sulfurPlumes.list.splice(i, 1);
          continue;
        }
        if (d < 32 && !partie.sinking && !foot.on) {
          const n = Math.random() < 0.3 ? 2 : 1;
          if (spaceFor("r:poudre", n)) {
            lootRes(p.x, p.y - 10, "r:poudre", n);
            sulfurPlumes.list.splice(i, 1);
            if (audioCtx) tone(980, 0.08, "triangle", 0.05);
          } else if (fullMsgT <= 0) sayFull();
        }
      }
      armsUI();
    }
    function dropBarrel() {
      if (
        !secondaryWeapons.slots.includes("baril") ||
        paused ||
        !tune.hidden ||
        docked() ||
        fish.mode !== "idle"
      )
        return;
      if (foot.on || partie.sinking || crew.st !== "boat") {
        popText(boat.x, boat.y - 34, "Remonte à bord pour larguer un baril", "220,225,230");
        return;
      }
      if (resCount("r:baril") < 1) {
        popText(boat.x, boat.y - 34, "Aucun baril : fabrique-en au port", "255,200,150");
        if (audioCtx) tone(300, 0.08, "square", 0.03);
        return;
      }
      removeRes("r:baril", 1);
      const L = hullDef().L || 40,
        x = boat.x - Math.cos(boat.a) * L * 0.7,
        y = boat.y - Math.sin(boat.a) * L * 0.7;
      BARRELS.push({
        x,
        y,
        vx: -Math.cos(boat.a) * 30 + boat.vx * 0.2,
        vy: -Math.sin(boat.a) * 30 + boat.vy * 0.2,
        t: 0,
        ph: Math.random() * 7,
      });
      splashAt(x, y, 8, 0.7);
      if (audioCtx) {
        noise(0.15, 0.08, 500);
        tone(180, 0.1, "sine", 0.05);
      }
    }
    function explodeBarrel(B) {
      const R = 100;
      for (const m of [...serpents]) {
        if (m.hidden || !serpents.includes(m)) continue;
        if (m.heads) {
          for (const q of m.heads) {
            if (q.hp <= 0) continue;
            const d = Math.hypot(q.x - B.x, q.y - B.y);
            if (d < R)
              dmgMonster(
                m,
                cDmg() * 6 * (1 - (0.5 * d) / R),
                { x: q.x, y: q.y, vx: q.x - B.x, vy: q.y - B.y },
                q,
              );
          }
          continue;
        }
        let bd = 1e9;
        for (const g of m.segs) bd = Math.min(bd, Math.hypot(g.x - B.x, g.y - B.y));
        if (bd > R) continue;
        const h = m.segs[0],
          dx = h.x - B.x,
          dy = h.y - B.y,
          dd = Math.hypot(dx, dy) || 1,
          kb = 30 * (1 - bd / R);
        for (const g of m.segs) {
          g.x += (dx / dd) * kb;
          g.y += (dy / dd) * kb;
        }
        dmgMonster(m, cDmg() * 6 * (1 - (0.5 * bd) / R), { x: h.x, y: h.y, vx: dx, vy: dy }, null);
      }
      splashAt(B.x, B.y, 40, 2.2);
      ripples.push({ x: B.x, y: B.y, r: 6, life: 0.9, max: R * 1.2 });
      for (let p = 0; p < 34; p++) {
        const a = Math.random() * 7,
          v = 60 + Math.random() * 260;
        effects.push({
          x: B.x,
          y: B.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 0.35 + Math.random() * 0.4,
          c: p % 3 ? "255,170,60" : "255,235,170",
          r: 2.5 + Math.random() * 3,
        });
      }
      for (let p = 0; p < 10; p++) {
        const a = Math.random() * 7,
          v = 20 + Math.random() * 50;
        effects.push({
          x: B.x,
          y: B.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 1.4,
          c: "70,70,70",
          r: 8,
          grow: 1,
          a: 0.5,
        });
      }
      explosions.push({ x: B.x, y: B.y, t0: gameTime });
      shake = Math.max(shake, 0.45);
      combat.hitStop = Math.max(combat.hitStop, 0.09);
      if (audioCtx) {
        noise(0.8, 0.3, 170);
        tone(52, 0.6, "sine", 0.18, 0, -22);
        noise(0.3, 0.15, 900, 0.02);
      }
    }
    const explosions = [];
    function drawArms(ox, oy) {
      for (let i = explosions.length - 1; i >= 0; i--) {
        const b = explosions[i],
          k = (gameTime - b.t0) / 0.35;
        if (k > 1 || k < 0) {
          explosions.splice(i, 1);
          continue;
        }
        const X = b.x + ox,
          Y = b.y + oy;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 1 - k;
        ctx.drawImage(
          softDot("255,170,70"),
          X - 90 * (0.4 + k),
          Y - 90 * (0.4 + k),
          180 * (0.4 + k),
          180 * (0.4 + k),
        );
        ctx.restore();
        ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - k)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(X, Y, 20 + k * 90, 0, 7);
        ctx.stroke();
      }
      for (const p of sulfurPlumes.list) {
        const X = p.x + ox,
          Y = p.y + oy;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.25 + 0.12 * Math.sin(gameTime * 2 + p.ph);
        ctx.drawImage(softDot("255,225,80"), X - 16, Y - 16, 32, 32);
        ctx.restore();
        ctx.fillStyle = "rgba(40,30,20,.55)";
        ctx.beginPath();
        ctx.ellipse(X + 1, Y + 3, 9, 4, 0, 0, 7);
        ctx.fill();
        for (let j = 0; j < p.n; j++) {
          const a = -1.9 + j * (1.5 / (p.n - 1 || 1)) + Math.sin(p.ph + j) * 0.2,
            L = 6 + ((j * 7 + p.n) % 4) * 1.6;
          ctx.save();
          ctx.translate(X + (j - (p.n - 1) / 2) * 2.4, Y + 2);
          ctx.rotate(a + Math.PI / 2);
          ctx.fillStyle = j % 2 ? "#e8c838" : "#d4b020";
          ctx.beginPath();
          ctx.moveTo(-1.8, 0);
          ctx.lineTo(-1.6, -L * 0.75);
          ctx.lineTo(0, -L);
          ctx.lineTo(1.6, -L * 0.75);
          ctx.lineTo(1.8, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "rgba(255,250,200,.6)";
          ctx.beginPath();
          ctx.moveTo(-1.2, -1);
          ctx.lineTo(-1, -L * 0.7);
          ctx.lineTo(0, -L * 0.92);
          ctx.lineTo(0, -1);
          ctx.fill();
          ctx.restore();
        }
      }
      for (const B of BARRELS) {
        const X = B.x + ox,
          Y = B.y + oy + Math.sin(gameTime * 2.4 + B.ph) * 1.2;
        ctx.fillStyle = "rgba(0,20,30,.3)";
        ctx.beginPath();
        ctx.ellipse(X + 2, Y + 3, 9, 8, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#6a4024";
        ctx.beginPath();
        ctx.arc(X, Y, 8, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "#2a2520";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(X, Y, 7.2, 0, 7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(X, Y, 4.6, 0, 7);
        ctx.stroke();
        ctx.strokeStyle = "rgba(30,18,10,.6)";
        ctx.lineWidth = 0.6;
        for (let j = 0; j < 6; j++) {
          const a = (j / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(X + Math.cos(a) * 4.6, Y + Math.sin(a) * 4.6);
          ctx.lineTo(X + Math.cos(a) * 7.2, Y + Math.sin(a) * 7.2);
          ctx.stroke();
        }
        const arm = B.t > 0.7,
          bl = arm && Math.sin(gameTime * 10) > 0;
        ctx.fillStyle = bl ? "#ff4a2a" : "#7a2a1a";
        ctx.beginPath();
        ctx.arc(X, Y, 2, 0, 7);
        ctx.fill();
        if (bl) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.drawImage(softDot("255,80,40"), X - 8, Y - 8, 16, 16);
          ctx.restore();
        }
      }
      const H = harpoonState.on;
      if (H) {
        const o = harpOrigin(),
          X0 = o.x + ox,
          Y0 = o.y + oy,
          X = H.x + ox,
          Y = H.y + oy,
          mx = (X0 + X) / 2,
          my = (Y0 + Y) / 2 + (H.st === "pull" ? 0 : 8);
        ctx.strokeStyle = "rgba(0,20,30,.25)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(X0 + 2, Y0 + 3);
        ctx.quadraticCurveTo(mx + 2, my + 3, X + 2, Y + 3);
        ctx.stroke();
        ctx.strokeStyle = H.st === "pull" ? "#d8c49a" : "#a8946a";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(X0, Y0);
        ctx.quadraticCurveTo(mx, my, X, Y);
        ctx.stroke();
        const a =
          H.st === "fly" ? Math.atan2(H.vy, H.vx) : H.st === "back" ? H.a || 0 : Math.atan2(Y - Y0, X - X0);
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(a);
        ctx.strokeStyle = "#5a3a20";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(-4, 0);
        ctx.stroke();
        ctx.fillStyle = "#c8ccd0";
        ctx.beginPath();
        ctx.moveTo(5, 0);
        ctx.lineTo(-4, -2.2);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-4, 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#8a9096";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-3, -1.6);
        ctx.lineTo(-7, -3.6);
        ctx.moveTo(-3, 1.6);
        ctx.lineTo(-7, 3.6);
        ctx.stroke();
        ctx.restore();
      }
    }

    function buffUI() {
      const el = document.getElementById("buffs");
      if (!el) return;
      const L = [];
      if (buffs.ragout > 0) L.push(["Ragoût +25 % dégâts", buffs.ragout]);
      if (buffs.speed > 0) L.push(["Bateau plus rapide", buffs.speed]);
      if (buffs.fish > 0) L.push(["Zone verte élargie", buffs.fish]);
      if (buffs.rest > 0) L.push(["Bien reposé +10 %", buffs.rest]);
      if (buffs.cool > 0) L.push(["Potion fraîche", buffs.cool]);
      if (MARSH.pot.speed > 0) L.push(["Potion de vitesse", MARSH.pot.speed]);
      if (MARSH.pot.luck > 0) L.push(["Potion de chance", MARSH.pot.luck]);
      const f = (s2) => Math.floor(s2 / 60) + ":" + String(Math.floor(s2 % 60)).padStart(2, "0"),
        k = foot.on + "|" + L.map((x) => x[0] + f(x[1])).join("|");
      if (k === buffK) return;
      buffK = k;
      el.hidden = !L.length || foot.on;
      el.innerHTML = "";
      for (const [n, v] of L) {
        const d = document.createElement("div");
        d.textContent = n + " · " + f(v);
        el.appendChild(d);
      }
    }
    const harpInd = document.getElementById("harpInd"),
      barrelBtn = document.getElementById("barrelBtn"),
      fishBtn = document.getElementById("fishBtn");
    fishBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    fishBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      audio();
      boatMenu = false;
      if (fish.mode !== "idle") return;
      if (!canFish) {
        popText(boat.x, boat.y - 34, "Arrête le bateau pour pêcher", "220,235,245");
        return;
      }
      tryFish();
      armsUIk = "";
    });
    harpInd.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      audio();
      boatMenu = false; // Choisir un monstre puis toucher l'icône du harpon
      if (crew.st !== "boat" || partie.sinking || fish.mode !== "idle") return;
      const m =
        combat.target && serpents.includes(combat.target) && !combat.target.hidden ? combat.target : null;
      if (!m) {
        popText(boat.x, boat.y - 34, "Touche d\u2019abord un monstre", "255,225,200");
        return;
      }
      if (harpoonState.cd > 0 || harpoonState.on) {
        popText(boat.x, boat.y - 34, "Harpon en recharge", "220,225,230");
        return;
      }
      fireHarpoon(m);
      if (window.haptic) haptic("medium");
      armsUIk = "";
    });
    document.getElementById("anchorBtn").addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      ANCHOR.on = !ANCHOR.on;
      if (ANCHOR.on) {
        boat.vx *= 0.1;
        boat.vy *= 0.1;
        splashAt(boat.x, boat.y, 14, 1);
        if (audioCtx) noise(0.3, 0.12, 300);
      }
      if (window.haptic) haptic("medium");
      armsUIk = "";
    });
    barrelBtn.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      audio();
      dropBarrel();
      armsUIk = "";
    });
    function armsUI() {
      const show = !foot.on && !paused && tune.hidden,
        fsh = foot.on && canFish,
        sea = !docked(),
        harpoon = partie.WEAPON === "harpon" && ownedWeapons.harpon,
        n = resCount("r:baril"),
        cd = harpoonState.cd / 6,
        fs = fish.mode === "idle" ? (canFish ? 2 : 1) : 0,
        key =
          show +
          "|" +
          sea +
          "|" +
          harpoon +
          "|" +
          secondaryWeapons.slots.includes("baril") +
          "|" +
          n +
          "|" +
          Math.ceil(cd * 24) +
          "|" +
          fs +
          "|" +
          EQUIP.ancre +
          ANCHOR.on +
          "|" +
          !!combat.target +
          "|" +
          foot.on +
          paused +
          fish.mode +
          fsh;
      if (key === armsUIk) return;
      armsUIk = key;
      {
        const ab = document.getElementById("anchorBtn");
        ab.hidden = !show || !sea || !EQUIP.ancre;
        ab.classList.toggle("on", ANCHOR.on);
      }
      harpInd.hidden = !show || !sea || !harpoon;
      barrelBtn.hidden = !show || !sea || !secondaryWeapons.slots.includes("baril");
      fishBtn.hidden = foot.on ? mine.on || paused || !tune.hidden || !canFish : !show || fs === 0;
      fishBtn.classList.toggle("off", fs === 1);
      if (!show) return;
      harpInd.style.background =
        cd > 0
          ? `conic-gradient(rgba(6,32,46,.82) ${cd}turn, rgba(60,110,130,.9) 0)`
          : "rgba(60,110,130,.92)";
      harpInd.dataset.cooldown = cd > 0 ? Math.ceil(harpoonState.cd) + " s" : "";
      harpInd.classList.toggle("ready", cd <= 0);
      harpInd.classList.toggle("armed", cd <= 0 && !!combat.target);
      barrelBtn.querySelector("b").textContent = n;
      barrelBtn.classList.toggle("empty", n < 1);
      barrelBtn.setAttribute("aria-disabled", String(n < 1));
    }

    function beginNavalAttack(s, plan, second = false) {
      const h = s.segs[0],
        lead = plan.dive ? 0.4 : 0.23;
      const x = boat.x + boat.vx * lead,
        y = boat.y + boat.vy * lead;
      const wind = second ? 0.73 : plan.wind;
      s.naval = {
        phase: "warn",
        time: wind,
        total: wind,
        x,
        y,
        a: Math.atan2(y - h.y, x - h.x),
        second,
        hit: false,
      };
      if (plan.mirror) {
        const side = Math.sin(s.seed + partie.dayT) > 0 ? 1 : -1;
        const A = s.naval;
        if (!monsterCanGo(s.type, x, y)) {
          A.x = h.x;
          A.y = h.y;
        }
        const dx = -Math.sin(A.a) * 84 * side,
          dy = Math.cos(A.a) * 84 * side;
        const first = { x: A.x + dx, y: A.y + dy };
        A.decoy = openWater(first.x, first.y, 8) ? first : { x: A.x - dx, y: A.y - dy };
      }
      if (audioCtx && SEA_MONSTER_TYPES[s.type].profile) {
        if (plan.arc) {
          noise(0.1, 0.06, 470);
          noise(0.1, 0.055, 520, 0.36);
        } else
          tone(plan.mirror ? 830 : 330, plan.mirror ? 0.2 : 0.42, "sine", 0.055, 0, plan.mirror ? -160 : 180);
      }
      s.mode = plan.wake ? "fin" : "";
      s.hidden = !!plan.dive && !plan.surfaceLead;
    }
    function navalPursuit(s, M, d, allowed, dt) {
      const range = M.tier === 0 ? 430 : M.tier === 1 ? 610 : 850 + M.tier * 80;
      if (!allowed || secondaryWeapons.fog > 0) {
        s.chasing = false;
        s.outOfRange = 0;
        return false;
      }
      if (s.breakAway > 0) {
        s.breakAway -= dt;
        return false;
      }
      if (!s.chasing && d < (M.tier === 0 ? 365 : 510)) {
        s.chasing = true;
        s.outOfRange = 0;
      }
      if (!s.chasing) return false;
      s.outOfRange = d > range ? (s.outOfRange || 0) + dt : 0;
      if (s.outOfRange < (M.tier === 0 ? 1.3 : M.tier === 1 ? 2.3 : 4.0)) return true;
      s.chasing = false;
      s.outOfRange = 0;
      s.breakAway = 12;
      s.aggro = 0;
      return false;
    }
    function endNavalAttack(s, plan) {
      const A = s.naval;
      if (plan.combo && !A.second) {
        beginNavalAttack(s, plan, true);
        return;
      }
      s.naval = { phase: "open", time: plan.opening, total: plan.opening, a: s.h };
      s.hidden = false;
      s.mode = "";
      if (!A.hit) popText(s.segs[0].x, s.segs[0].y - 15, "Ouverture !", "243,218,151");
    }
    function navalMotion(s, M, plan, d, toB, dt, spK, boatSafe) {
      const h = s.segs[0];
      if (!s.naval && s.dashCd <= 0 && d < plan.range && (plan.radius || d > 45)) beginNavalAttack(s, plan);
      const A = s.naval;
      if (!A) return { target: d < 76 ? toB + 0.85 : toB, speed: M.speed * 0.93, turn: 2.6 };
      A.time -= dt;
      if (A.phase === "warn") {
        if (A.time > 0) {
          s.hidden = !!plan.dive && A.total - A.time >= (plan.surfaceLead || 0);
          return { target: A.a, speed: 0, turn: 7 };
        }
        if (plan.radius && !plan.dive) {
          const distance = Math.hypot(boat.x - h.x, boat.y - h.y),
            angle = Math.atan2(boat.y - h.y, boat.x - h.x);
          if (
            !boatSafe &&
            distance < plan.radius &&
            (!plan.arc || Math.abs(angDiff(angle, A.a)) < plan.arc)
          ) {
            navalHullImpact(h.x, h.y, M.bite * s.mu);
            A.hit = true;
          }
          splashAt(h.x, h.y, 18, 1.2);
          endNavalAttack(s, plan);
          return { target: A.a, speed: 0, turn: 0 };
        }
        if (plan.dive) {
          if (monsterCanGo(s.type, A.x, A.y)) {
            h.x = A.x;
            h.y = A.y;
          }
          const close =
            monsterCanGo(s.type, A.x, A.y) && Math.hypot(boat.x - A.x, boat.y - A.y) < (plan.radius || 40);
          if (close && !boatSafe) {
            navalHullImpact(h.x, h.y, (plan.mirror ? M.bite : 14) * s.mu);
            A.hit = true;
          }
          splashAt(h.x, h.y, 22, 1.35);
          endNavalAttack(s, plan);
          return { target: toB + Math.PI / 2, speed: M.speed * 0.55, turn: 2.3 };
        }
        A.phase = "run";
        A.time = plan.run;
        s.h = A.a;
        s.mode = "";
        splashAt(h.x, h.y, 12, 1.1);
      }
      if (A.phase === "run") {
        if (A.time > 0) return { target: A.a, speed: (plan.dash || M.dash) * spK, turn: 0 };
        endNavalAttack(s, plan);
        return { target: s.h, speed: 0, turn: 0 };
      }
      if (A.time <= 0) {
        s.naval = null;
        s.dashCd = M.tier === 0 ? 2.3 : 1.35;
      }
      return { target: toB + Math.PI * 0.72, speed: M.speed * 0.64, turn: 2.1 };
    }
    function navalHullImpact(x, y, damage) {
      const dx = boat.x - x,
        dy = boat.y - y,
        d = Math.hypot(dx, dy) || 1;
      if (!damageHull(damage * HULL_HANDLING[boatParts.coque - 1].impact)) return;
      hurtT = Math.max(hurtT, 0.38);
      shake = Math.max(shake, 0.17);
      const push = 36 * HULL_HANDLING[boatParts.coque - 1].impact;
      boat.vx += (dx / d) * push;
      boat.vy += (dy / d) * push;
      splashAt(boat.x, boat.y, 16, 1.14);
      cancelFish(true);
      if (window.haptic) haptic("medium");
    }
    function navalOpen(s) {
      return s.naval?.phase === "open";
    }
    function navalDamageFactor(s, x, y) {
      if (s.type !== REEF_CRAB) return 1;
      const h = s.segs[0],
        facing = s.naval?.phase === "warn" ? s.naval.a : s.h;
      return Math.abs(angDiff(Math.atan2(y - h.y, x - h.x), facing)) < 1.05 ? 0.22 : 1;
    }
    function updateCombat(dt) {
      if (dt <= 0) return;
      for (let i = serpents.length - 1; i >= 0; i--) {
        const s = serpents[i];
        if (s.heads) {
          for (const head of s.heads) if (head.hp > 0) head.hp -= burnDamage(head, dt);
          s.hp = s.heads.reduce((sum, h) => sum + Math.max(0, h.hp), 0);
        } else s.hp -= burnDamage(s, dt);
        if (s.hp <= 0) killMonster(s, i);
      }
      // Apparitions (un banc compte pour un seul monstre)
      updateDanger(dt);
      const DV = DANGER.v;
      const coast = homeCoastDistance(boat.x, boat.y),
        tier = encounterTier(boat.x, boat.y, coast),
        harborSafe = tier < 0,
        dk = dangerK(boat.x, boat.y);
      if (harborSafe) {
        spawnT = 0;
        burnT = 0;
        poisonT = 0;
        inkT = 0;
      } else if (!foot.on && !partie.sinking) {
        spawnT -= dt;
        if (spawnT <= 0) {
          const offshore = tier >= 1,
            night = isNight(),
            bloodMoon = specialEvent.cur === "sang",
            isle = offshore && nearIsle();
          spawnT =
            (seaEncounterDelay(coast) + Math.random() * 6) *
            0.8 *
            (offshore && night ? 0.72 : 1) *
            (offshore && bloodMoon ? 0.5 : 1) *
            (1 - 0.55 * DV) *
            (isle ? 0.8 : 1);
          const load = serpents.reduce(
            (a, s) => a + (SEA_MONSTER_TYPES[s.type].tier === 3 ? 0 : 1 / (s.gs || 1)),
            0,
          );
          const cap = offshore
            ? C.maxSerp + 1 + Math.floor(dk * 3) + (night ? 1 : 0) + Math.floor(DV * 3) + (isle ? 1 : 0)
            : 1;
          if (load < cap - 0.01) {
            const n0 = serpents.length,
              reps = Math.min(Math.ceil(cap - load), 1 + Math.floor(DV * 2.2));
            for (let k = 0; k < reps; k++) spawnSerpent();
            for (let i = n0; i < serpents.length; i++) {
              const s = serpents[i];
              s.rage = offshore ? Math.max(1 + 0.4 * DV, 1 + 0.35 * dk, bloodMoon ? 1.3 : 1) : 1;
              if (offshore && (DV > 0.3 || bloodMoon)) s.aggro = 60;
            }
          }
        }
      }
      updatePirate(dt);
      updateEvents(dt);
      updateHordeBoss(dt);
      updateMortar(dt);
      updateRam(dt);
      if (inkT > 0) inkT -= dt;
      const boatSafe = harborSafe || (biomeAt(boat.x, boat.y) === 0 && inShallow(boat.x, boat.y, -10));
      if (burnT > 0 && !partie.sinking) {
        burnT -= dt;
        damageHull(2 * dt);
        if (Math.random() < dt * 12)
          effects.push({
            x: boat.x + (Math.random() - 0.5) * 30,
            y: boat.y + (Math.random() - 0.5) * 16,
            vx: 0,
            vy: -30,
            life: 0.6,
            c: "255,140,40",
            r: 3,
          });
      }
      if (poisonT > 0 && !partie.sinking) {
        poisonT -= dt;
        damageHull(1.6 * dt);
        if (Math.random() < dt * 10)
          effects.push({
            x: boat.x + (Math.random() - 0.5) * 30,
            y: boat.y + (Math.random() - 0.5) * 16,
            vx: 0,
            vy: -18,
            life: 0.8,
            c: "150,230,80",
            r: 3,
          });
      }
      for (let i = serpents.length - 1; i >= 0; i--) {
        const s = serpents[i],
          head = s.segs[0],
          ty = s.type || 0,
          M = SEA_MONSTER_TYPES[ty],
          mu = s.mu || 1;
        const dx = boat.x - head.x,
          dy = boat.y - head.y,
          d = Math.hypot(dx, dy),
          toB = Math.atan2(dy, dx);
        if (d > 1500) {
          serpents.splice(i, 1);
          continue;
        }
        const retreat = harborSafe || tier < M.tier,
          plan = NAVAL_ATTACK[ty];
        const patrolNear =
          !s.wreckPatrol ||
          (Math.hypot(boat.x - s.hx, boat.y - s.hy) < WRECK_PATROL_RADIUS && wreckShelterAt(boat.x, boat.y));
        const chasing = navalPursuit(s, M, d, !retreat && patrolNear && !partie.sinking && !foot.on, dt);
        if (plan && !chasing && s.naval) {
          s.naval = null;
          s.hidden = false;
          s.mode = "";
          s.dashCd = 2;
        }
        const refuge = M.tier > 0 && wreckShelterAt(boat.x, boat.y) ? STARTER_WRECK : HOME;
        if (retreat) {
          s.latch = null;
          s.aggro = 0;
          s.dash = 0;
          s.charge = 0;
          if (s.mode === "dart") s.mode = "";
          if (s.heads) for (const h of s.heads) h.strike = 0;
        }
        if (s.heads && foot.on) for (const h of s.heads) h.strike = 0;
        if (ty === PIRATE || M.ev) {
          if (ty === PIRATE ? !isNight() && !s.inv : !evActive(M.ev)) {
            s.fade -= dt * 0.4;
            s.hidden = true;
            if (s.fade <= 0) {
              serpents.splice(i, 1);
              continue;
            }
          } else {
            s.fade = Math.min(1, s.fade + dt * 0.5);
            if (M.ev && s.fade < 1) s.hidden = s.fade < 0.6;
            else if (M.ev) s.hidden = false;
          }
        }
        const nightK =
            (isNight() ? 1.15 : 1) *
            (s.noct ? 1.25 : 1) *
            (s.slowT > 0 ? 0.5 : elementalMobility(s)) *
            (1 + 0.15 * (mu - 1)) *
            (s.rage || 1),
          spK = (1 + 0.15 * (mu - 1)) * (s.rage || 1);
        s.aggro -= dt;
        s.dashCd -= dt;
        s.st -= dt;
        s.tink -= dt;
        if (s.slowT > 0) s.slowT -= dt;
        if (s.latch) {
          const L = s.latch;
          L.t -= dt;
          s.bite = 1;
          const ba = boat.a + L.a;
          head.x = boat.x + Math.cos(ba) * 18;
          head.y = boat.y + Math.sin(ba) * 18;
          s.h = ba + Math.PI;
          s.hidden = false;
          for (let k = 1; k < s.segs.length; k++) {
            const a2 = s.segs[k - 1],
              b2 = s.segs[k];
            const ddx = b2.x - a2.x,
              ddy = b2.y - a2.y,
              dd = Math.hypot(ddx, ddy) || 1;
            b2.x = a2.x + (ddx / dd) * M.gap;
            b2.y = a2.y + (ddy / dd) * M.gap;
          }
          if (damageHull(3 * mu * dt)) {
            hurtT = Math.max(hurtT, 0.08);
            if (Math.random() < dt * 6)
              effects.push({
                x: head.x,
                y: head.y,
                vx: (Math.random() - 0.5) * 30,
                vy: (Math.random() - 0.5) * 30,
                life: 0.5,
                c: "150,30,40",
                r: 2.5,
              });
          }
          if (L.t <= 0 || s.hp < L.hp0 * 0.65 || foot.on || docked()) {
            s.latch = null;
            s.dash = 0;
            s.dashCd = 3;
            s.h = boat.a + L.a;
            head.x += Math.cos(s.h) * 30;
            head.y += Math.sin(s.h) * 30;
            popText(head.x, head.y - 14, "Décrochée !", "220,200,160");
          }
          s.flash -= dt;
          if (s.flinch > 0) s.flinch -= dt;
          continue;
        }
        const LEG = M.tier === 3;
        const approaching = chasing && !s.rodeur;
        if (
          M.tier === 0 &&
          !s.warned &&
          approaching &&
          d < Math.max(165, (Math.min(W, H) / zoomCur) * 0.42)
        ) {
          s.warned = true;
          s.ripple = 1.25;
        }
        s.ripple = Math.max(0, (s.ripple || 0) - dt);
        const engaged = approaching && (M.tier !== 0 || (s.warned && s.ripple <= 0));
        if (engaged && !s.hidden && d < 460) seeMonster(ty);
        let target = s.wander,
          speed = M.wander,
          turn = 1.9;
        if (!engaged) s.wander += (Math.random() - 0.5) * dt * 2;
        if (!engaged && s.isle) {
          if (!s.wreckPatrol) s.orbA += dt * 0.12;
          target = s.wander = guardOrbit(s, head);
        }
        if (plan && engaged) ({ target, speed, turn } = navalMotion(s, M, plan, d, toB, dt, spK, boatSafe));
        else if (s.dash > 0) {
          s.dash -= dt;
          target = s.h;
          speed = (M.dash || M.speed * 2) * spK;
          turn = 0;
        } else if (engaged)
          switch (M.ai) {
            case "circle": {
              // barracudas : tournent autour puis foncent
              if (s.mode === "dart") {
                target = toB;
                speed = M.speed * 1.9 * nightK;
                turn = 4;
                if (s.st <= 0) s.mode = "";
              } else {
                s.orb += dt * 1.1;
                const tx = boat.x + Math.cos(s.orb) * 95,
                  ty2 = boat.y + Math.sin(s.orb) * 95;
                target = Math.atan2(ty2 - head.y, tx - head.x);
                speed = M.speed * nightK;
                turn = 4;
                if (s.dashCd <= 0 && d < 170) {
                  s.mode = "dart";
                  s.st = 0.8;
                  s.dashCd = 2.5 + Math.random() * 2.5;
                }
              }
              break;
            }
            case "pack": {
              // phoques-loups : chacun arrive par un côté différent
              const off = d > 110 ? 75 : 0,
                tx = boat.x + Math.cos(s.orb) * off,
                ty2 = boat.y + Math.sin(s.orb) * off;
              target = Math.atan2(ty2 - head.y, tx - head.x);
              speed = M.speed * nightK;
              turn = 3.2;
              break;
            }
            case "boom":
              target = toB;
              speed = M.speed * nightK;
              turn = 3.5;
              break;
            case "stalk": {
              // requin : aileron qui tourne, puis charge
              if (s.mode === "fin") {
                if (s.st > 0) {
                  const ta = Math.atan2(head.y - boat.y, head.x - boat.x) + 0.55,
                    tx = boat.x + Math.cos(ta) * 240,
                    ty2 = boat.y + Math.sin(ta) * 240;
                  target = Math.atan2(ty2 - head.y, tx - head.x);
                  speed = M.speed * nightK;
                } else {
                  target = toB;
                  speed = M.speed * 0.6;
                  turn = 2.6;
                  if (Math.abs(angDiff(toB, s.h)) < 0.3 && d < 380) {
                    s.mode = "hunt";
                    s.dash = 1.4;
                    s.h = Math.atan2(boat.y + boat.vy * 0.6 - head.y, boat.x + boat.vx * 0.6 - head.x);
                    s.st = 2.2;
                    splashAt(head.x, head.y, 12, 1.2);
                  }
                }
              } else {
                target = toB;
                speed = M.speed * nightK;
                if (s.st <= 0) {
                  s.mode = "fin";
                  s.st = 3.5 + Math.random() * 2;
                }
              }
              break;
            }
            case "spit":
            case "lob": {
              // poisson-archer, crabe : gardent leurs distances
              const lo = M.ai === "spit" ? 150 : 170,
                hi = M.ai === "spit" ? 250 : 270;
              if (M.ai === "lob" && d < M.rad(0) * s.sk + 60) {
                target = toB;
                speed = M.speed;
              } else {
                target = d < lo ? toB + Math.PI : d > hi ? toB : toB + Math.PI / 2;
                speed = d > lo && d < hi ? M.speed * 0.5 : M.speed * nightK;
              }
              if (M.ai === "lob") {
                turn = 0.6;
                if (d > lo && d < hi + 60) {
                  target = toB;
                  speed = 0;
                }
              }
              break;
            }
            case "ambush": {
              // crocodile
              if (s.mode === "lurk") {
                speed = 4;
                target = s.h;
                turn = 0;
                s.hidden = true;
                if (d < 170 && !partie.sinking) {
                  s.mode = "strike";
                  s.hidden = false;
                  s.h = toB;
                  s.dash = 0.75;
                  s.jaw = 1;
                  s.st = 5;
                  splashAt(head.x, head.y, 18, 1.5);
                  shake = Math.max(shake, 0.2);
                  seeMonster(ty);
                }
              } else {
                target = toB;
                speed = M.speed * nightK;
                if (s.st <= 0 && d > 280 && s.aggro <= 0) {
                  s.mode = "lurk";
                  s.hidden = true;
                  splashAt(head.x, head.y, 10, 0.8);
                }
              }
              break;
            }
            case "dive": {
              // narval
              if (s.mode === "dive") {
                s.hidden = true;
                target = toB;
                speed = M.speed * 1.4;
                turn = 2.5;
                if (Math.random() < dt * 14) ripples.push({ x: head.x, y: head.y, r: 2, life: 0.7, max: 12 });
                if (s.st <= 0 || d < 110) {
                  s.mode = "";
                  s.hidden = false;
                  s.h = toB;
                  s.dash = 0.9;
                  splashAt(head.x, head.y, 20, 1.5);
                  shake = Math.max(shake, 0.15);
                  if (M.embers) {
                    for (let p = 0; p < 30; p++) {
                      const a = Math.random() * 7,
                        v = 60 + Math.random() * 160;
                      effects.push({
                        x: head.x,
                        y: head.y,
                        vx: Math.cos(a) * v,
                        vy: Math.sin(a) * v,
                        life: 0.9,
                        c: p % 2 ? "255,170,60" : "255,90,30",
                        r: 3.5,
                      });
                    }
                    if (d < 95 && !partie.sinking) {
                      damageHull(6 * mu);
                      burnT = 3;
                      hurtT = 0.3;
                    }
                  }
                }
              } else {
                target = toB;
                speed = M.speed * nightK;
                if (d < 380 && d > 150 && s.dashCd <= 0) {
                  s.mode = "dive";
                  s.st = 2.2;
                  s.dashCd = 7;
                  if (!M.storm) splashAt(head.x, head.y, 14, 1.1);
                  if (M.storm && !foot.on) {
                    STRIKES.n = (STRIKES.n || 0) + 1;
                    STRIKES.push({
                      x: boat.x + boat.vx * 1.2,
                      y: boat.y + boat.vy * 1.2,
                      t: 1.4,
                      T: 1.4,
                      r: 50,
                    });
                  }
                }
              }
              break;
            }
            case "pirate": {
              // garde le bateau par le travers
              const pa = Math.atan2(head.y - boat.y, head.x - boat.x) + 0.3 * s.side,
                tx = boat.x + Math.cos(pa) * 200,
                ty2 = boat.y + Math.sin(pa) * 200;
              target = Math.atan2(ty2 - head.y, tx - head.x);
              speed = M.speed * (d > 280 ? 1.3 : 1);
              turn = 1.1;
              s.phT -= dt;
              if (!s.hidden && s.phT <= 0) {
                s.hidden = true;
                s.phT = 2.5;
              } else if (s.hidden && s.phT <= 0) {
                s.hidden = false;
                s.phT = 6 + Math.random() * 2;
              }
              break;
            }
            case "lev": {
              target = toB;
              speed = M.speed * (d > 300 ? 1.3 : 1);
              turn = 1.6;
              break;
            }
            case "hydra": {
              target = toB;
              speed = d > 120 ? M.speed : 0;
              turn = 0.8;
              break;
            }
            case "manta": {
              s.orb += dt * 0.7;
              const tx = boat.x + Math.cos(s.orb) * 160,
                ty2 = boat.y + Math.sin(s.orb) * 160;
              target = Math.atan2(ty2 - head.y, tx - head.x);
              speed = M.speed;
              turn = 2.2;
              break;
            }
            default: {
              target = toB;
              speed = M.speed * nightK;
              if (M.dash && d < 320 && s.dashCd <= 0 && Math.abs(angDiff(target, s.h)) < 0.35) {
                s.dash = 1.1;
                s.dashCd = 3.8;
                splashAt(head.x, head.y, 8, 1);
              }
            }
          }
        else if (M.ai === "ambush" && s.mode === "lurk") {
          speed = 4;
          turn = 0;
          target = s.h;
        }
        if (retreat) {
          target = Math.atan2(head.y - refuge.y, head.x - refuge.x);
          speed = M.wander;
          turn = 3;
        } else if (s.breakAway > 0) {
          target = Math.atan2(s.hy - head.y, s.hx - head.x);
          speed = M.speed * 0.8;
          turn = 2.7;
        }
        // Hors de sa zone (après une poursuite) : rentre chez lui, sauf s'il est encore sous le feu
        const inHab = monsterCanGo(ty, head.x, head.y);
        if (!retreat && !inHab && s.aggro <= 0 && !LEG && s.dash <= 0 && !s.naval) {
          target = Math.atan2(s.hy - head.y, s.hx - head.x);
          speed = M.speed;
          turn = 2.5;
        }
        if (turn > 0) s.h += Math.max(-turn * dt, Math.min(turn * dt, angDiff(target, s.h)));
        let nx = head.x + Math.cos(s.h) * speed * dt,
          ny = head.y + Math.sin(s.h) * speed * dt;
        const free = ty === MANTA || openWater(nx, ny, LEG ? 40 : 25);
        const homeBlock = nearHome(nx, ny, ty);
        const patrolBlock =
          s.wreckPatrol &&
          (!wreckShelterAt(nx, ny) || Math.hypot(nx - s.hx, ny - s.hy) > WRECK_PATROL_RADIUS + 120);
        const ok =
          !homeBlock &&
          !patrolBlock &&
          (s.aggro > 0 || LEG || !inHab || s.naval?.phase === "run" ? free : monsterCanGo(ty, nx, ny));
        if (!ok) {
          s.dash = 0;
          if (patrolBlock) {
            const away = Math.atan2(s.hy - head.y, s.hx - head.x);
            s.h += angDiff(away, s.h) * Math.min(1, dt * 5);
          } else if (homeBlock) {
            const center = M.tier > 0 && wreckShelterAt(nx, ny) ? STARTER_WRECK : HOME;
            const away = Math.atan2(head.y - center.y, head.x - center.x);
            s.h += angDiff(away, s.h) * Math.min(1, dt * 4);
            if (nearHome(head.x, head.y, ty)) {
              nx = head.x + Math.cos(away) * M.speed * dt;
              ny = head.y + Math.sin(away) * M.speed * dt;
              head.x = nx;
              head.y = ny;
            }
          } else if (!free) {
            let near = islands[0],
              nd = 1e9;
            for (const is of islands) {
              const dd = Math.hypot(head.x - is.x, head.y - is.y) - is.r;
              if (dd < nd) {
                nd = dd;
                near = is;
              }
            }
            const away = Math.atan2(head.y - near.y, head.x - near.x);
            s.h += angDiff(away, s.h) * Math.min(1, dt * 4);
          } else {
            const home = Math.atan2(s.hy - head.y, s.hx - head.x);
            s.h += angDiff(home, s.h) * Math.min(1, dt * 4);
          }
          s.wander = s.h;
          nx = head.x;
          ny = head.y;
        }
        if (
          engaged &&
          !boatSafe &&
          s.naval?.phase === "run" &&
          !s.naval.hit &&
          distSeg(boat.x, boat.y, head.x, head.y, nx, ny) < M.rad(0) * s.sk + 12
        ) {
          s.naval.hit = true;
          navalHullImpact(head.x, head.y, M.bite * mu);
          if (M.burn) burnT = 2;
        }
        if (!ok && s.naval?.phase === "run") endNavalAttack(s, plan);
        head.x = nx;
        head.y = ny;
        s.wob += dt * (Math.max(speed, 10) / 30);
        for (let k = 1; k < s.segs.length; k++) {
          const a = s.segs[k - 1],
            b = s.segs[k];
          const ddx = b.x - a.x,
            ddy = b.y - a.y,
            dd = Math.hypot(ddx, ddy) || 1;
          b.x = a.x + (ddx / dd) * M.gap;
          b.y = a.y + (ddy / dd) * M.gap;
        }
        s.bite -= dt;
        s.flash -= dt;
        if (s.flinch > 0) s.flinch -= dt;
        s.jaw +=
          ((d < (M.jawD || 85) && !partie.sinking && !s.hidden ? 1 : 0) - (s.jaw || 0)) *
          Math.min(1, dt * (ty === 1 ? 5 : 8));
        // Contact
        const skk = s.sk || 1;
        let contact = false;
        if (!plan && !s.hidden && ty !== PIRATE && ty !== HYDRA && ty !== MANTA) {
          if (ty === 0)
            contact = s.segs.some((g, k) => Math.hypot(boat.x - g.x, boat.y - g.y) < M.rad(k) * skk + 16);
          else if (ty === 1) contact = s.jaw > 0.6 && d < (22 + 44 * s.jaw) * skk + 10;
          else if (ty === 9)
            contact =
              d < M.rad(0) * skk + 14 ||
              distSeg(
                boat.x,
                boat.y,
                head.x,
                head.y,
                head.x + Math.cos(s.h) * 70 * skk,
                head.y + Math.sin(s.h) * 70 * skk,
              ) < 16;
          else if (ty === 5) contact = d < (M.rad(0) + 10) * skk + 14;
          else contact = d < M.rad(0) * skk + 14;
        }
        if (s.rodeur) contact = false; // un rôdeur n'abîme jamais le bateau amarré
        // Morse : sa charge fend les plaques de glace
        if (ty === 2 && s.dash > 0)
          for (let fi = FLOES.length - 1; fi >= 0; fi--) {
            const o = FLOES[fi];
            if (Math.hypot(o.x - head.x, o.y - head.y) < o.r + 20 * skk) {
              FLOE_GONE.push(FLOES.splice(fi, 1)[0]);
              shake = Math.max(shake, 0.15);
              for (let p = 0; p < 22; p++) {
                const a = Math.random() * 7,
                  v = 60 + Math.random() * 120;
                effects.push({
                  x: o.x,
                  y: o.y,
                  vx: Math.cos(a) * v,
                  vy: Math.sin(a) * v,
                  life: 0.8,
                  c: "225,240,250",
                  r: 3.5,
                });
              }
            }
          }
        // Tirs à distance
        if (!partie.sinking && engaged && !s.hidden) {
          if (M.fire) {
            s.fireCd -= dt;
            if (s.charge > 0) {
              s.charge -= dt;
              if (s.charge <= 0) {
                const lead = 0.5,
                  tx = boat.x + boat.vx * lead,
                  ty2 = boat.y + boat.vy * lead,
                  a = Math.atan2(ty2 - head.y, tx - head.x);
                eshots.push({
                  tier: M.tier,
                  x: head.x + Math.cos(s.h) * 16,
                  y: head.y + Math.sin(s.h) * 16,
                  vx: Math.cos(a) * 230,
                  vy: Math.sin(a) * 230,
                  life: 1.8,
                  dmg: 10 * mu,
                });
                if (audioCtx) noise(0.3, 0.1, 900);
              }
            } else if (s.fireCd <= 0 && d > 110 && d < 330) {
              s.charge = 0.6;
              s.fireCd = 3 + Math.random() * 1.5;
            }
          }
          if (M.ai === "spit") {
            s.fireCd -= dt;
            if (s.charge > 0) {
              s.charge -= dt;
              if (s.charge <= 0) {
                const tx = boat.x + boat.vx * 0.4,
                  ty2 = boat.y + boat.vy * 0.4,
                  a = Math.atan2(ty2 - head.y, tx - head.x);
                if (M.ink)
                  eshots.push({
                    tier: M.tier,
                    k: "ink",
                    x: head.x + Math.cos(s.h) * 12,
                    y: head.y + Math.sin(s.h) * 12,
                    vx: Math.cos(a) * 170,
                    vy: Math.sin(a) * 170,
                    life: 2,
                    dmg: 4 * mu,
                    ink: 3,
                  });
                else
                  eshots.push({
                    tier: M.tier,
                    k: "poison",
                    x: head.x + Math.cos(s.h) * 12,
                    y: head.y + Math.sin(s.h) * 12,
                    vx: Math.cos(a) * 175,
                    vy: Math.sin(a) * 175,
                    life: 2,
                    dmg: 3 * mu,
                    poison: 4,
                  });
                if (audioCtx) noise(0.15, 0.08, 2200);
              }
            } else if (s.fireCd <= 0 && d < 300) {
              s.charge = 0.7;
              s.fireCd = 2.6 + Math.random();
            }
          }
          if (M.ghostShip && s.lanternSilence > 0) {
            s.lanternSilence = Math.max(0, s.lanternSilence - dt);
            s.charge = 0;
          } else if (M.ai === "lob") {
            s.fireCd -= dt;
            if (s.charge > 0) {
              s.charge -= dt;
              if (s.charge <= 0) {
                const T = 1.3;
