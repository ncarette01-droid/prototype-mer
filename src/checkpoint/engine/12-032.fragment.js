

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
    