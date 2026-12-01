

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= PÊCHE =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  let canFish = false,
    boatScr = { x: -999, y: -999 };
  let audioCtx = null;
  let paused = false,
    cardDone = null;
  let shockT = 0,
    shockC = "255,255,255",
    flashT = 0,
    flashC = "255,255,255";
  let star = null;

  const {
    fish,
    rodAng,
    rodTip,
    drawFootRod,
    drawBoatFishingGear,
    audio,
    tone,
    noise,
    ICON2,
    CARDS,
    glItems,
    seenCard,
    markCard,
    startAim,
    aimTarget,
    startCast,
    currentRodIndex,
    hasFishingSet,
    hookFish,
    drops,
    ripples,
    splashAt,
    drawWater,
    tryFish,
    cancelFish,
    fmtCm,
    fmtKg,
    drawStar,
    drawSpecies,
    FISH_XP,
    fxpEl,
    flvlEl,
    gainFishXp,
    zoneAt,
    habitat,
    pickSpecies,
    fishPos,
    updateFish,
    drawFishWorld,
    qualityOf,
    drawGauge,
  } = (() => {
    // Jauge : largeur de zone et vitesse selon la rareté (Commun -> Légendaire)
    const FISH = {
      waitMin: 2,
      waitMax: 6,
      // Tension de ligne, du Commun au Légendaire (courbe douce)
      reel: [0.39, 0.34, 0.29, 0.23, 0.2], // remontée par seconde quand on maintient
      calm: [0.12, 0.15, 0.18, 0.22, 0.25], // hausse de tension en maintenant, poisson calme
      burst: [0.35, 0.5, 0.7, 0.92, 1.15], // hausse en plus quand le poisson se débat
      burstEvery: [3.8, 3.2, 2.7, 2.3, 1.9],
      burstLen: [0.8, 1, 1.1, 1.3, 1.5],
      pullBack: [0.05, 0.07, 0.09, 0.12, 0.15], // le poisson reprend du fil pendant qu'il se débat
      relax: 0.85,
      start: 0.12,
      perfectMax: 0.8,
    };
    const fish = {
      mode: "idle",
      t: 0,
      r: 0,
      sp: 0,
      lockSp: null,
      bx: 0,
      by: 0,
      prog: 0.3,
      hold: false,
      perfect: true,
      tic: 0,
      jt: 0,
    };

    // À pied, la canne part de l'aventurier (pêche depuis l'île quand un poisson est à portée)
    function rodAng() {
      const tx = fish.mode === "aim" ? fish.ax : fish.bx,
        ty = fish.mode === "aim" ? fish.ay : fish.by;
      return Math.atan2((ty || foot.y) - foot.y, (tx || foot.x + 1) - foot.x);
    }
    const rodTip = {
      get x() {
        return foot.on ? (fish.mode !== "idle" ? foot.x + Math.cos(rodAng()) * 17 : foot.x) : boat.x;
      },
      get y() {
        return foot.on ? (fish.mode !== "idle" ? foot.y - 8 + Math.sin(rodAng()) * 17 : foot.y - 4) : boat.y;
      },
    };
    function fishingRodPose(ox, oy) {
      const a = foot.on
        ? rodAng()
        : Math.atan2(
            (fish.mode === "aim" ? fish.ay : fish.by) - boat.y,
            (fish.mode === "aim" ? fish.ax : fish.bx) - boat.x,
          );
      const dx = Math.cos(a),
        dy = Math.sin(a),
        facing = dx < 0 ? -1 : 1;
      const x = foot.on ? foot.x : boat.x - (boatParts.canon > 1 ? 10 : 0),
        y = foot.on ? foot.y : boat.y + 3;
      const bend =
        fish.mode === "reel"
          ? 3 + fish.ten * 11 + Math.sin(gameTime * 20)
          : fish.mode === "jump"
            ? Math.max(0, 8 - fish.jt * 35)
            : 1.8;
      const hx = x + ox + facing * 4.9,
        hy = y + oy - 12;
      const tx = x + ox + dx * (foot.on ? 21 : 25),
        ty = y + oy + dy * (foot.on ? 21 : 25) - 14 + bend * 0.45;
      return {
        a,
        x: x + ox,
        y: y + oy,
        hx,
        hy,
        cx: (hx + tx) / 2 - dy * bend,
        cy: (hy + ty) / 2 - 7 + bend,
        tx,
        ty,
      };
    }
    function drawHeldFishingRod(P) {
      drawRodShaft(ctx, P.hx, P.hy, P.cx, P.cy, P.tx, P.ty, partie.outfit.rod === CURRENT_ROD, rodCharge());
    }
    function drawFootRod(ox, oy) {
      if (foot.on && fish.mode !== "idle" && !mine.on) drawHeldFishingRod(fishingRodPose(ox, oy));
    }
    function drawBoatFishingGear(ox, oy) {
      if (foot.on || partie.sinking || fish.mode === "idle" || crew.st !== "boat") return;
      const P = fishingRodPose(ox, oy);
      drawAdventurerProfile(ctx, P.x, P.y, P.a, 0, ADVENTURER_SCALE, "rod", 0, 0, 0, Infinity, false, true);
      drawHeldFishingRod(P);
    }
    function shoreFishOK() {
      if (!foot.on || mine.on || fish.mode !== "idle" || partie.sinking) return false;
      const R = CAST_RANGE.max * activeFishingRod().cast + 20;
      return (
        shadowsF.some((f) => Math.hypot(f.x - foot.x, f.y - foot.y) < R) ||
        schools.some(
          (b) => b.stock > 0 && Math.hypot(b.x - foot.x, b.y - foot.y) < R + SEA_LIFE_LIMITS.schoolR * 0.6,
        )
      );
    }

    // --- Sons doux (Web Audio, démarrés au premier toucher) ---

    addEventListener(
      "pointerdown",
      () => {
        try {
          audio();
        } catch (e) {
          softErr(e);
        }
      },
      { capture: true },
    );
    function audio() {
      if (!audioCtx) {
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
          audioCtx = null;
        }
      }
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    }
    function tone(f, dur, type = "sine", vol = 0.12, delay = 0, slide = 0) {
      const a = audioCtx;
      if (!a) return;
      const t0 = a.currentTime + delay,
        o = a.createOscillator(),
        g = a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t0 + dur);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(sfxOut());
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    }
    function noise(dur, vol = 0.18, freq = 900, delay = 0) {
      const a = audioCtx;
      if (!a) return;
      const t0 = a.currentTime + delay,
        n = Math.floor(a.sampleRate * dur),
        buf = a.createBuffer(1, n, a.sampleRate),
        d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = a.createBufferSource(),
        f = a.createBiquadFilter(),
        g = a.createGain();
      src.buffer = buf;
      f.type = "lowpass";
      f.frequency.value = freq;
      g.gain.value = vol;
      src.connect(f).connect(g).connect(sfxOut());
      src.start(t0);
    }
    const SFX = {
      plouf() {
        noise(0.35, 0.16, 700);
        tone(320, 0.18, "sine", 0.06, 0, -180);
      },
      touche() {
        tone(660, 0.09, "triangle", 0.09);
        tone(880, 0.12, "triangle", 0.09, 0.1);
        noise(0.25, 0.1, 1200, 0.02);
      },
      tic() {
        tone(1800, 0.025, "square", 0.025);
      },
      prise() {
        [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.5, "sine", 0.07, i * 0.09));
      },
      parfait() {
        [1568, 1976, 2349].forEach((f, i) => tone(f, 0.6, "sine", 0.05, 0.4 + i * 0.08));
      },
      fuite() {
        tone(440, 0.35, "sine", 0.06, 0, -200);
        noise(0.3, 0.08, 600, 0.05);
      },
    };

    // --- Cartes explicatives (guide) ---
    const ICON = {
      hook: '<svg viewBox="0 0 52 52"><circle cx="32" cy="12" r="3.5" fill="none" stroke="#0f6f8f" stroke-width="3"/><path d="M32 15.5V32a9 9 0 0 1-18 0v-6" fill="none" stroke="#0f6f8f" stroke-width="3.6" stroke-linecap="round"/><path d="M14 26l-4 6h8z" fill="#0f6f8f"/></svg>',
      bobber:
        '<svg viewBox="0 0 52 52"><ellipse cx="26" cy="36" rx="16" ry="4" fill="#9fd8e6"/><circle cx="26" cy="27" r="9" fill="#fff" stroke="#0f6f8f" stroke-width="2"/><path d="M17 27a9 9 0 0 1 18 0z" fill="#e04a3c"/><path d="M26 6v6M20 9l2 4M32 9l-2 4" stroke="#0f6f8f" stroke-width="2.5" stroke-linecap="round"/></svg>',
      gauge:
        '<svg viewBox="0 0 52 52"><path d="M8 44 Q22 30 36 20" stroke="#e04a3c" stroke-width="3" fill="none"/><path d="M26 34 A12 12 0 1 1 46 34" stroke="#0b3a5a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M26 34 A12 12 0 0 1 40 13" stroke="#ffaa3c" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="36" cy="24" r="4" fill="#fff" stroke="#0b3a5a" stroke-width="1.5"/><path d="M32 24a4 4 0 0 1 8 0z" fill="#e04a3c"/></svg>',
    };
    const ICON2 = {
      port: '<svg viewBox="0 0 52 52"><path d="M26 8v30M18 16h16" stroke="#0f6f8f" stroke-width="3.6" stroke-linecap="round"/><circle cx="26" cy="8" r="3.5" fill="none" stroke="#0f6f8f" stroke-width="3"/><path d="M10 30q16 18 32 0" fill="none" stroke="#0f6f8f" stroke-width="3.6" stroke-linecap="round"/></svg>',
      stall:
        '<svg viewBox="0 0 52 52"><rect x="10" y="22" width="32" height="20" rx="2" fill="#c9925a"/><path d="M8 22h36l-3-10H11z" fill="#2a6fb0"/><path d="M14 12v10M22 12v10M30 12v10M38 12v10" stroke="#fff" stroke-width="3"/></svg>',
      wheel:
        '<svg viewBox="0 0 52 52"><circle cx="26" cy="28" r="17" fill="#ffc83d" stroke="#b0201a" stroke-width="4"/><path d="M26 11v34M9 28h34M14 16l24 24M38 16L14 40" stroke="#e8402f" stroke-width="3"/><path d="M21 4h10l-5 9z" fill="#5b6670"/></svg>',
      tide: '<svg viewBox="0 0 52 52"><path d="M6 30q5-5 10 0t10 0 10 0 10 0" fill="none" stroke="#0f6f8f" stroke-width="3.4" stroke-linecap="round"/><path d="M26 8v14M20 16l6 6 6-6" fill="none" stroke="#e04a3c" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="26" cy="42" rx="16" ry="5" fill="#e8d4a0"/></svg>',
      shell:
        '<svg viewBox="0 0 52 52"><path d="M10 34a16 16 0 0 1 32 0z" fill="#ffd0c0" stroke="#e8907a" stroke-width="2"/><path d="M26 34L18 20M26 34V18M26 34l8-14" stroke="#e8907a" stroke-width="2"/></svg>',
      fruit:
        '<svg viewBox="0 0 52 52"><circle cx="18" cy="30" r="10" fill="#7a4a24"/><path d="M28 12q16 2 14 24q-4-14-14-18z" fill="#f2c230"/><circle cx="34" cy="38" r="5" fill="#d94a3a"/></svg>',
      star: '<svg viewBox="0 0 52 52"><path d="M26 6l6 13 14 2-10 10 3 14-13-7-13 7 3-14L6 21l14-2z" fill="#ffd23f" stroke="#6a3a10" stroke-width="2.4" stroke-linejoin="round"/></svg>',
      book: '<svg viewBox="0 0 52 52"><path d="M8 12h14q4 0 4 4v26q0-3-4-3H8zM44 12H30q-4 0-4 4v26q0-3 4-3h14z" fill="#f4efe0" stroke="#6b4423" stroke-width="2.6" stroke-linejoin="round"/></svg>',
    };
    const CARDS = {
      peche: {
        title: "La pêche",
        steps: [
          [
            ICON.hook,
            "<b>Arrête le bateau</b>, touche le bouton <b>Pêcher</b> (ou glisse le doigt depuis le bateau) et vise un <b>poisson visible</b> : ombre ou banc. Ailleurs, rien ne mord.",
          ],
          [
            ICON.bobber,
            "<b>Le flotteur plonge</b> : touche l’eau pour ferrer et prendre de l’avance. Si tu attends, le combat démarre tout seul.",
          ],
          [
            ICON2.star,
            "<b>Bancs de poissons</b> : à chaque touche, 10 % rare, 3 % très rare (épique) et 0,5 % légendaire si une espèce de ce rang est présente. Les appâts et un lancer précis augmentent ces chances.",
          ],
          [
            ICON.gauge,
            "Un <b>arc</b> apparaît sur l’eau. <b>Appuie</b> : la zone verte tourne vers la droite ; <b>lâche</b> : elle revient. Garde le poisson dedans pour remplir l’anneau. Les vagues te bousculent, et si tu appuies plus de 3 s d’affilée, la ligne se tend puis casse.",
          ],
        ],
      },
    };
    const guide = document.getElementById("guide"),
      gTitle = document.getElementById("gTitle"),
      gSteps = document.getElementById("gSteps");
    const guideList = document.getElementById("guideList"),
      glItems = document.getElementById("glItems");

    function seenCard(id) {
      try {
        return lab08LocalStorage.getItem(progressKey("mer-carte-" + id)) === "1";
      } catch (e) {
        return false;
      }
    }
    function markCard(id) {
      try {
        lab08LocalStorage.setItem(progressKey("mer-carte-" + id), "1");
      } catch (e) {
        softErr(e);
      }
    }
    function openCard(id, after) {
      const c = CARDS[id];
      gTitle.textContent = c.title;
      gSteps.innerHTML = c.steps.map(([ic, tx]) => `<li>${ic}<span>${tx}</span></li>`).join("");
      guide.hidden = false;
      guideList.hidden = true;
      paused = true;
      touch = null;
      markCard(id);
      cardDone = after || null;
    }
    function closeCard() {
      guide.hidden = true;
      paused = false;
      const f = cardDone;
      cardDone = null;
      if (f) f();
    }
    document.getElementById("gOk").addEventListener("click", closeCard);
    {
      const tb = document.getElementById("tipBub");
      tb.addEventListener("pointerdown", (e) => e.stopPropagation());
      tb.addEventListener("click", () => {
        tb.hidden = true;
        if (TIPS.id) openCard(TIPS.id);
      });
    }
    document.getElementById("gSkip").addEventListener("click", closeCard);
    glItems.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-card]");
      if (b) openCard(b.dataset.card);
    });
    const helpBtn = document.getElementById("helpBtn");
    helpBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    helpBtn.addEventListener("click", () => {
      tune.hidden = true;
      guideList.hidden = false;
      paused = true;
      touch = null;
    });
    document.getElementById("glClose").addEventListener("click", () => {
      guideList.hidden = true;
      paused = false;
    });
    [guide, guideList].forEach((el) => el.addEventListener("pointerdown", (e) => e.stopPropagation()));

    // --- Lancer ---
    const CAST_RANGE = { min: 45, max: 150 };
    function startAim() {
      if (!foot.on && crew.st !== "boat") {
        if (crew.st === "out") {
          crew.st = "run";
          crew.t = 0;
        }
        crew.dock = -99;
        crew.then = startAim;
        if (crew.playing > 0) {
          crew.playing = 0;
          stopShanty();
        }
        return;
      }
      fish.mode = "aim";
      fish.aiming = false;
      fish.ax = rodTip.x + 60;
      fish.ay = rodTip.y;
    }
    function aimTarget(sx, sy) {
      const z = zoomCur;
      let dx = sx / z - lastOX - rodTip.x,
        dy = sy / z - lastOY - rodTip.y,
        d = Math.hypot(dx, dy) || 1;
      const L = Math.max(CAST_RANGE.min, Math.min(CAST_RANGE.max * activeFishingRod().cast, d));
      let x = rodTip.x + (dx / d) * L,
        y = rodTip.y + (dy / d) * L;
      for (let i = 0; i < 20 && coastDist(x, y) < 8; i++) {
        x -= (dx / d) * 6;
        y -= (dy / d) * 6;
      }
      fish.ax = x;
      fish.ay = y;
    }
    function startCast() {
      fish.pearlFlashAt = -Infinity;
      fish.castBait = partie.baitSel;
      fish.luck =
        (MARSH.pot.luck > 0 ? 1.6 : 1) *
        (whaleBuff > 0 ? 1.5 : 1) *
        (BAITS[partie.baitSel] ? BAITS[partie.baitSel].luck : 1) *
        (activeFishingRod().luck || 1) *
        (1 + 0.2 * Math.min(3, perfStreak));
      if (partie.baitSel) {
        if (partie.outfit.utility !== "baitPouch" || Math.random() >= 0.25) removeRes(partie.baitSel, 1);
        if (!resCount(partie.baitSel)) {
          const n = BAITS[partie.baitSel].name;
          partie.baitSel = null;
          toast.textContent =
            "Plus d’" +
            n.toLowerCase().replace("appât", "appâts") +
            " : choisis-en un autre au prochain lancer";
          toast.style.color = "#ffe9b0";
          biomeBannerT = 2.4;
        }
      }
      fish.mode = "fly";
      fish.ft = 0;
      fish.fx0 = rodTip.x;
      fish.fy0 = rodTip.y;
      fish.bx = fish.ax;
      fish.by = fish.ay;
      if (audioCtx) {
        tone(300, 0.35, "sine", 0.04, 0, 500);
        noise(0.3, 0.05, 3000);
      }
    }
    function castWaterTarget(x, y) {
      // lieux de pêche spéciaux (remous, épaves, sources chaudes, trou bleu) : prioritaires quand on vise dedans
      const lieu = lieuPecheAt(x, y);
      if (lieu) return { lieu, distance: lieu.d };
      let school = null,
        shadow = null,
        schoolDistance = SEA_LIFE_LIMITS.schoolR,
        shadowDistance = SEA_LIFE_LIMITS.shadowR;
      for (const b of schools) {
        if (b.stock <= 0) continue;
        const d = Math.hypot(b.x - x, b.y - y);
        if (d < schoolDistance) {
          schoolDistance = d;
          school = b;
        }
      }
      for (const f of shadowsF) {
        const d = Math.hypot(f.x - x, f.y - y);
        if (d < shadowDistance) {
          shadowDistance = d;
          shadow = f;
        }
      }
      if (
        shadow?.moon ||
        (shadow?.order && shadowDistance < 26 && (!school || shadowDistance < schoolDistance))
      )
        return { shadow, distance: shadowDistance };
      if (
        school &&
        (schoolDistance <= 26 || school.wreck || !shadow || schoolDistance <= shadowDistance + 12)
      )
        return { school, distance: schoolDistance };
      return shadow ? { shadow, distance: shadowDistance } : null;
    }
    const FISH_BITE_TIME = 0.82;
    function currentRodIndex() {
      return betaGearAvailable() ? (partie.betaRodChoice ?? partie.rodIdx) : partie.rodIdx;
    }
    function activeFishingRod() {
      return equippedItem("rod") || FISHING_RODS[currentRodIndex()];
    }
    function manualBiteTime() {
      return FISH_BITE_TIME + (partie.outfit.head === FISH_HAT ? 0.25 : 0);
    }
    function hasFishingSet() {
      return FISHING_SET.every(equippedRelic);
    }
    function hookFish(manual = false) {
      if (fish.mode !== "bite") return;
      fish.mode = "reel";
      fish.ten = 0;
      fish.maxTen = 0;
      touch = null;
      fish.cx = fish.bx;
      fish.cy = fish.by;
      startSV();
      if (fish.precise && hasFishingSet()) fish.sv.c += 0.08;
      if (manual) {
        fish.sv.c += 0.13;
        fish.sv.grace += 0.35;
        popText(fish.bx, fish.by - 19, "Bien ferré !", "255,225,146");
        if (audioCtx) {
          noise(0.09, 0.09, 2400);
          tone(740, 0.12, "triangle", 0.05);
        }
        if (window.haptic) haptic("medium");
      }
      fish.prog = fish.sv.c;
    }
    function landCast() {
      fish.orderCast = { b: biomeAt(fish.bx, fish.by), zone: zoneAt(fish.bx, fish.by), time: fishingHour() };
      fish.castConditions =
        (isNight() ? "Nuit" : "Jour") +
        " · " +
        (weatherState.cur === "orage"
          ? "Orage"
          : weatherState.cur === "storm"
            ? "Tempête"
            : isWet()
              ? "Pluie"
              : weatherState.cur === "fog"
                ? "Brouillard"
                : "Temps clair");
      fish.castPlace = BIOME_NAME[biomeAt(fish.bx, fish.by)] + " · " + ZONE_NAME[zoneAt(fish.bx, fish.by)];
      fish.castTide = tideLabel();
      fish.mode = "wait";
      fish.t =
        (FISH.waitMin + Math.random() * (FISH.waitMax - FISH.waitMin) * 0.6) *
        (isWet() ? 0.7 : 1) *
        (season() === 0 ? 0.75 : 1) *
        (1 + 2 * fishDepletion(rodTip.x, rodTip.y));
      fish.nib = 1 + Math.floor(Math.random() * 3);
      fish.nibA = 0;
      SFX.plouf();
      fish.lockSp = null;
      fish.school = null;
      fish.lieu = null;
      const target = castWaterTarget(fish.bx, fish.by);
      if (target?.lieu) {
        fish.lieu = target.lieu;
        fish.t = fish.precise ? 0.6 : 1 + Math.random() * 0.6;
        fish.nib = 1;
        popText(fish.bx, fish.by - 26, target.lieu.nom, "189,242,211");
      }
      fish.precise = !!target && target.distance <= 26;
      if (target?.school) {
        fish.school = target.school;
        fish.t = fish.precise ? 0.55 : 0.95;
        fish.nib = 1;
      } else if (target?.shadow) {
        fish.lockSp = target.shadow.sp;
        shadowsF.splice(shadowsF.indexOf(target.shadow), 1);
        fish.t = fish.precise ? 0.45 : 0.9 + Math.random() * 0.5;
        fish.nib = 1;
      }
      const goldSpot =
        partie.RUMOR &&
        partie.RUMOR.k === "gold" &&
        partie.RUMOR.told &&
        !partie.RUMOR.done &&
        Math.hypot(partie.RUMOR.x - fish.bx, partie.RUMOR.y - fish.by) < 90;
      if (!target && !goldSpot) {
        splashAt(fish.bx, fish.by, 8, 0.7);
        fish.mode = "idle";
        noFishMsg();
        return;
      }
      if (fish.precise) popText(fish.bx, fish.by - 12, "Lancer précis", "189,242,211");
      ripples.push({ x: fish.bx, y: fish.by, r: 6, life: 1, max: 46 });
      for (let p = 0; p < 14; p++) {
        const a = Math.random() * 7,
          v = 40 + Math.random() * 80;
        drops.push({
          x: fish.bx,
          y: fish.by,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          h: 0,
          vh: 90 + Math.random() * 90,
          life: 1,
        });
      }
    }
    // --- Eau : gouttes qui retombent et ondes ---
    const drops = [],
      ripples = [];
    function splashAt(x, y, n, pow) {
      for (let p = 0; p < n; p++) {
        const a = Math.random() * 7,
          v = (30 + Math.random() * 70) * pow;
        drops.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          h: 0,
          vh: (70 + Math.random() * 90) * pow,
          life: 1,
        });
      }
      ripples.push({ x, y, r: 5, life: 1, max: 30 + 20 * pow });
    }
    function updateWater(dt) {
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.h += d.vh * dt;
        d.vh -= 420 * dt;
        if (d.h <= 0 && d.vh < 0) {
          drops.splice(i, 1);
          if (Math.random() < 0.3) ripples.push({ x: d.x, y: d.y, r: 2, life: 0.6, max: 10 });
        }
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.life -= dt * 1.6;
        r.r += (r.max - r.r) * Math.min(1, dt * 5);
        if (r.life <= 0) ripples.splice(i, 1);
      }
      if (shockT > 0) shockT -= dt;
      if (flashT > 0) flashT -= dt;
    }
    function drawWater(ox, oy) {
      for (const r of ripples) {
        ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.life) * 0.6})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(r.x + ox, r.y + oy, r.r, r.r * 0.8, 0, 0, 7);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${Math.max(0, r.life) * 0.16})`;
        ctx.beginPath();
        ctx.ellipse(r.x + ox, r.y + oy, r.r * 0.55, r.r * 0.18, 0, 0, 7);
        ctx.fill();
      }
      for (const d of drops) {
        ctx.fillStyle = "rgba(0,40,60,.18)";
        ctx.beginPath();
        ctx.arc(d.x + ox, d.y + oy, 2, 0, 7);
        ctx.fill();
        ctx.fillStyle = "rgba(235,250,255,.95)";
        ctx.beginPath();
        ctx.ellipse(d.x + ox, d.y + oy - d.h, 2.2, 3, 0, 0, 7);
        ctx.fill();
      }
      if (shockT > 0) {
        const k = 1 - shockT / 0.6;
        ctx.strokeStyle = `rgba(${shockC},${(1 - k) * 0.9})`;
        ctx.lineWidth = 6 * (1 - k) + 1;
        ctx.beginPath();
        ctx.arc(rodTip.x + ox, rodTip.y + oy, 20 + k * 160, 0, 7);
        ctx.stroke();
      }
    }

    const recastBtn = document.getElementById("recastBtn");
    let recastUntil = 0;
    recastBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    recastBtn.addEventListener("click", () => {
      if (paused || partie.sinking || fish.mode !== "idle" || !canFish) return;
      star = null;
      recastUntil = 0;
      recastBtn.hidden = true;
      tryFish();
    });
    function tryFish() {
      if (fish.mode !== "idle" || !canFish) return false;
      recastUntil = 0;
      recastBtn.hidden = true;
      audio();
      if (holdFull()) {
        sayFull();
        return false;
      }
      if (!fishBaitReady()) {
        partie.baitSel = null;
        openBaitPick();
        return true;
      }
      if (!seenCard("peche")) showTip("peche");
      startAim();
      return true;
    }
    let noFishT = -99;
    function noFishMsg() {
      if (gameTime - noFishT < 4) return;
      noFishT = gameTime;
      toast.textContent = "Suis les oiseaux, les rides serrées ou un remous isolé.";
      toast.style.color = "#bfe9ff";
      biomeBannerT = 2.4;
    }
    function cancelFish(splash) {
      if (fish.mode === "idle" || fish.mode === "jump") return;
      if (fish.mode === "aim") {
        fish.mode = "idle";
        return;
      }
      if (splash) {
        for (let p = 0; p < 6; p++) {
          const a = Math.random() * 7;
          effects.push({
            x: fish.bx,
            y: fish.by,
            vx: Math.cos(a) * 60,
            vy: Math.sin(a) * 60,
            life: 0.5,
            c: "255,255,255",
            r: 2.5,
          });
        }
        if (fish.mode === "reel" || fish.mode === "bite") {
          noteFishEscape();
          SFX.fuite();
          perfStreak = 0;
        }
      }
      fish.mode = "idle";
      fish.hold = false;
    }

    // poisson en vedette
    // prises et observations, indexées par espèce
    function noteFishEscape() {
      if (fish.junk || !SPECIES[fish.sp] || SPECIES[fish.sp].rar < 2 || !fish.castPlace) return;
      const entry = partie.flog[fish.sp] || (partie.flog[fish.sp] = { n: 0, bestKg: 0 });
      entry.sighting = {
        place: fish.school?.label || fish.castPlace,
        tide: fish.castTide,
        conditions: fish.castConditions,
        schedule: fish.school?.sp === fish.sp ? fish.school.schedule : null,
      };
      saveGame();
    }
    function fmtCm(v) {
      return v.toLocaleString("fr-BE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " cm";
    }
    function showCatch(r, perfect, quality = 0) {
      goldCatchBonus();
      perfStreak = perfect ? perfStreak + 1 : 0;
      if (perfect && perfStreak >= 2) {
        toast.textContent =
          "Série parfaite ×" + perfStreak + " : poissons rares +" + Math.min(60, perfStreak * 20) + " %";
        toast.style.color = "#ffd75e";
        biomeBannerT = 2.2;
      }
      dailyProg("fish", 1);
      setTimeout(() => checkCollections(), 3500);
      if (SPECIES[r].rar >= 2) dailyProg("rare", 1);
      const [mn, mx] = SPECIES[r].size,
        size = Math.round((mn + (mx - mn) * Math.pow(Math.random(), 1.6)) * 10) / 10;
      const kg =
        Math.round(
          ((SPECIES[r].dens * size * size * size) / 1e5) *
            (0.9 + Math.random() * 0.2) *
            (fish.kgK || 1) *
            100,
        ) / 100;
      // Le prix et le record de poids sont indépendants du record de taille.
      const e = partie.flog[r] || (partie.flog[r] = { n: 0, bestKg: 0 });
      const record = e.n > 0 && kg > (e.bestKg || 0);
      e.n++;
      e.bestCm = Math.max(e.bestCm || 0, size);
      e.bestQuality = Math.max(e.bestQuality || 0, quality);
      if (kg > (e.bestKg || 0) || (!e.recordConditions && kg === (e.bestKg || 0))) {
        e.bestKg = kg;
        e.recordConditions = {
          place: fish.school?.label || (fish.school?.wreck ? "Au courant de l’épave" : fish.castPlace),
          bait: BAITS[fish.castBait]?.name || "Sans appât",
          conditions: fish.castConditions,
        };
      }
      const trophy = size >= mn + (mx - mn) * 0.85;
      const price = fishPrice({
        id: "f:" + r,
        kg,
        trophy,
        quality,
        dz: foot.on ? 0 : +dangerK(rodTip.x, rodTip.y).toFixed(2),
      });
      const first = e.n === 1,
        rare = SPECIES[r].rar >= 2;
      if (rare) {
        slowT = Math.max(slowT, 1.1);
        if (audioCtx) {
          [880, 1175, 1480, 1760].forEach((f, i) => tone(f, 0.5, "sine", 0.035, i * 0.12));
        }
      }
      star = {
        r: SPECIES[r].rar,
        sp: r,
        perfect,
        quality,
        size,
        kg,
        record,
        trophy,
        price,
        t: 0,
        dur: 2.25 + SPECIES[r].rar * 0.35 + (first || record ? 0.6 : 0),
        first,
        rare,
      };
      if (trophy) victory(null);
      if (record) {
        if (audioCtx) [784, 1047, 1568].forEach((f, i) => tone(f, 0.32, "triangle", 0.05, i * 0.1));
        if (window.haptic) haptic("success");
      }
      return { cm: size, kg, trophy };
    }
    function fmtKg(v) {
      return (
        v.toLocaleString("fr-BE", {
          minimumFractionDigits: v < 1 ? 2 : 1,
          maximumFractionDigits: v < 1 ? 2 : 1,
        }) + " kg"
      );
    }
    function drawStar(dt) {
      if (!star) return;
      star.t += dt;
      const T = star.t,
        D = star.dur;
      if (T >= D) {
        star = null;
        return;
      }
      const R = RARITY[star.r],
        S = SPECIES[star.sp];
      const fadeIn = Math.min(1, T / 0.25),
        fadeOut = Math.min(1, (D - T) / 0.4),
        a = Math.min(fadeIn, fadeOut);
      // Grossissement avec léger rebond
      const k = Math.min(1, T / 0.45),
        pop = k < 1 ? (1 - Math.pow(1 - k, 3)) * (1 + Math.sin(k * Math.PI) * 0.18) : 1;
      const cx = W / 2,
        cy = Math.max(85, H * 0.35),
        sy = Math.min(1, Math.max(0.48, (H - 158) / 420));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = "rgba(0,15,30,.35)";
      ctx.fillRect(0, 0, W, H);
      if (star.rare || star.record) {
        const bw = 70 * pop,
          g = ctx.createLinearGradient(0, 0, 0, cy);
        g.addColorStop(0, `rgba(${R.c},0)`);
        g.addColorStop(0.3, "rgba(255,250,220,.28)");
        g.addColorStop(1, "rgba(255,250,220,.5)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx - bw * 0.35, 0);
        ctx.lineTo(cx + bw * 0.35, 0);
        ctx.lineTo(cx + bw, cy + 20);
        ctx.lineTo(cx - bw, cy + 20);
        ctx.closePath();
        ctx.fill();
      }
      // Rayonnement
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sy, sy);
      ctx.rotate(T * 0.35);
      const rl = Math.min(W, H) * (0.32 + star.r * 0.07) * pop,
        nr = 10 + star.r * 4;
      for (let i = 0; i < nr; i++) {
        ctx.rotate((Math.PI * 2) / nr);
        const g = ctx.createLinearGradient(0, 0, rl, 0);
        g.addColorStop(0, `rgba(${R.c},.55)`);
        g.addColorStop(1, `rgba(${R.c},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(rl, -rl * 0.09);
        ctx.lineTo(rl, rl * 0.09);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      const hg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 110 * pop);
      hg.addColorStop(0, `rgba(${R.c},.75)`);
      hg.addColorStop(1, `rgba(${R.c},0)`);
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(cx, cy, 110 * pop, 0, 7);
      ctx.fill();
      // Étincelles pour les rares
      for (let i = 0; i < (star.r + (star.record ? 2 : 0)) * 6; i++) {
        const a = i * 2.399 + T * (0.4 + (i % 3) * 0.2),
          d = 70 + ((i * 37) % 60) + Math.sin(T * 2 + i) * 10,
          tw = 0.5 + Math.sin(T * 6 + i) * 0.5;
        ctx.fillStyle = `rgba(255,255,255,${tw})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * d * pop, cy + Math.sin(a) * d * pop, 1.5 + tw * 1.8, 0, 7);
        ctx.fill();
      }
      // Poisson
      drawSpecies(
        ctx,
        cx,
        cy + Math.sin(T * 3) * 4,
        (4 + star.r * 0.25) * pop * sy,
        star.sp,
        Math.sin(T * 8),
      );
      // Textes
      ctx.translate(cx, cy);
      ctx.scale(sy, sy);
      ctx.translate(-cx, -cy);
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.shadowColor = "rgba(0,0,0,.55)";
      ctx.shadowBlur = 8;
      ctx.font = "800 26px Nunito, system-ui, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(S.name, cx, cy + 110);
      ctx.font = "800 14px Nunito, system-ui, sans-serif";
      ctx.fillStyle = `rgb(${R.c})`;
      ctx.fillText(R.name.toUpperCase().split("").join(" "), cx, cy + 136);
      let ly = cy + 160;
      ctx.font = "700 17px Nunito, system-ui, sans-serif";
      ctx.fillStyle = "#e6f4f8";
      ctx.fillText(fmtKg(star.kg), cx, ly);
      ly += 24;
      {
        const k2 = Math.min(1, Math.max(0, (T - 0.4) / 0.8)),
          v = Math.round(star.price * (1 - Math.pow(1 - k2, 3)));
        ctx.font = "800 17px Nunito, system-ui, sans-serif";
        ctx.fillStyle = "#ffd75e";
        ctx.fillText(qualityOf(star.quality).name + " · ≈ " + v + " or", cx, ly);
        ly += 24;
      }
      ctx.font = "700 13px Nunito, system-ui, sans-serif";
      ctx.fillStyle = "#bfe3ee";
      ctx.fillText(habitat(S), cx, ly);
      ly += 22;
      if (star.trophy) {
        ctx.font = "900 18px Nunito, system-ui, sans-serif";
        ctx.fillStyle = "#ffd75e";
        ctx.fillText("★ Trophée ★", cx, ly);
        ly += 24;
      }
      if (star.record) {
        ctx.font = "800 16px Nunito, system-ui, sans-serif";
        ctx.fillStyle = "#7ff0c8";
        ctx.fillText("Nouveau record !", cx, ly);
        ly += 22;
      }
      if (star.perfect) {
        ctx.font = "800 16px Nunito, system-ui, sans-serif";
        ctx.fillStyle = "#ffd75e";
        ctx.fillText("Prise parfaite !", cx, ly);
      }
      if (star.first) {
        const k3 = Math.min(1, Math.max(0, (T - 0.3) / 0.35)),
          e3 = 1 - Math.pow(1 - k3, 3),
          by = cy - 150 + (1 - e3) * -30;
        ctx.globalAlpha = a * k3;
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#f4e3bb";
        ctx.strokeStyle = "#8a6a40";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx - 112, by - 24, 224, 46, 10);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.stroke();
        ctx.fillStyle = "#b5832a";
        ctx.beginPath();
        ctx.moveTo(cx - 112, by - 14);
        ctx.lineTo(cx - 126, by - 1);
        ctx.lineTo(cx - 112, by + 12);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + 112, by - 14);
        ctx.lineTo(cx + 126, by - 1);
        ctx.lineTo(cx + 112, by + 12);
        ctx.fill();
        ctx.font = "900 16px Nunito, system-ui, sans-serif";
        ctx.fillStyle = "#6a3d12";
        ctx.fillText("★ NOUVELLE ESPÈCE ★", cx, by - 3);
        ctx.font = "700 11px Nunito, system-ui, sans-serif";
        ctx.fillStyle = "#8a6a40";
        ctx.fillText("ajoutée à ton carnet", cx, by + 13);
      }
      ctx.restore();
    }

    // --- Dessin d'une espèce (vue de profil) ---
    const FISH_PROFILE = SPECIES.map((S) => {
      const n = S.name;
      if (/Sardine|Capelan|Luciole|Anchois/.test(n)) return [19, 3.4, 9, 5.5, "silver"];
      if (/Thon/.test(n)) return [17, 8, 12, 9, "tuna"];
      if (/Goujon|Gobie|Poisson-archer/.test(n)) return [13, 5.4, 7, 5, "bottom"];
      if (/Bar |Saumon|Truite/.test(n)) return [17, 6.1, 9, 6, "stream"];
      if (/Silure/.test(n)) return [17, 7, 8, 5, "barbel"];
      if (/Arapaïma|Esturgeon|Morue/.test(n)) return [18, 6.3, 7, 6, "armored"];
      if (S.round) return [12, 10, 6, 6, "deep"];
      if (S.shape === "shark") return [16, 5.3, 10, 9, "shark"];
      if (S.shape === "bill") return [15, 5.2, 9, 8, "bill"];
      return [14, 7, 8, 6, "reef"];
    });
    // ===== Plus de silhouettes de poissons, dessins fidèles aux noms, raies / flétan / crevette lisibles =====
    const FISH_FAMILY = SPECIES.map((S) => {
      const n = S.name;
      if (/Poisson-lune/.test(n)) return "mola";
      if (/Baudroie/.test(n)) return "angler";
      if (/Papillon|Vieille|Dorade/.test(n)) return "disc";
      if (/Rascasse|Mérou|Grondin/.test(n)) return "heavy";
      return null;
    });
    function finBody(c, S, path, length, depth, kind) {
      const finEdge = "rgba(22,38,44,.66)";
      const coat = c.createLinearGradient(0, -depth, 0, depth);
      coat.addColorStop(0, S.fin);
      coat.addColorStop(0.35, S.body);
      coat.addColorStop(1, kind === "silver" ? "#e1ebea" : "#dacdbd");
      c.fillStyle = coat;
      c.fill(path);
      c.strokeStyle = finEdge;
      c.lineWidth = 0.85;
      c.stroke(path);
      if (S.stripes) {
        c.save();
        c.clip(path);
        c.strokeStyle = "rgba(25,40,52,.42)";
        c.lineWidth = 2.6;
        for (const x of [-length * 0.35, 0, length * 0.35]) {
          c.beginPath();
          c.moveTo(x - 1, -depth * 1.1);
          c.quadraticCurveTo(x + 1.5, 0, x + 2, depth * 1.1);
          c.stroke();
        }
        c.restore();
      }
    }
    function finEye(c, x, y, r = 1.8) {
      iconOval(c, x, y, r, r, "#f9e7b5");
      iconOval(c, x - 0.1 * r, y, r * 0.51, r * 0.51, "#202834");
    }
    function drawFishFamily(c, S, fam, wig) {
      const finEdge = "rgba(22,38,44,.66)";
      if (fam === "disc") {
        const L = 11,
          D = 10.5;
        c.save();
        c.translate(L * 0.82, 0);
        c.rotate(wig * 0.2);
        iconShape(
          c,
          [
            [0, 0],
            [6, -6.5],
            [7.5, -5.5],
            [4.6, 0],
            [7.5, 5.5],
            [6, 6.5],
            [0, 1],
          ],
          S.fin,
          finEdge,
        );
        c.restore();
        iconShape(
          c,
          [
            [-L * 0.45, -D * 0.8],
            [-L * 0.15, -D - 5.5],
            [L * 0.35, -D - 4],
            [L * 0.78, -D * 0.35],
          ],
          S.fin,
          finEdge,
        );
        iconShape(
          c,
          [
            [-L * 0.1, D * 0.78],
            [L * 0.3, D + 4.5],
            [L * 0.78, D * 0.32],
          ],
          S.fin,
          finEdge,
        );
        const p = new Path2D();
        p.moveTo(-L, 1);
        p.bezierCurveTo(-L, -D * 0.95, -L * 0.2, -D * 1.08, L * 0.35, -D * 0.8);
        p.quadraticCurveTo(L * 0.86, -D * 0.32, L * 0.88, 0);
        p.quadraticCurveTo(L * 0.86, D * 0.32, L * 0.35, D * 0.8);
        p.bezierCurveTo(-L * 0.2, D * 1.08, -L, D * 0.95, -L, 1);
        p.closePath();
        finBody(c, S, p, L, D);
        iconShape(
          c,
          [
            [-L * 0.3, 1],
            [0, D * 0.55],
            [L * 0.06, D * 0.2],
            [-L * 0.12, -0.5],
          ],
          S.fin,
          finEdge,
        );
        c.strokeStyle = "rgba(25,42,49,.5)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-L * 0.45, -D * 0.7);
        c.quadraticCurveTo(-L * 0.25, 0, -L * 0.45, D * 0.7);
        c.stroke();
        finEye(c, -L * 0.62, -D * 0.3, 2);
        return;
      }
      if (fam === "mola") {
        const L = 10,
          D = 11;
        iconShape(
          c,
          [
            [L * 0.05, -D * 0.75],
            [L * 0.42, -D - 8 - wig * 1.5],
            [L * 0.78, -D * 0.55],
          ],
          S.fin,
          finEdge,
        );
        iconShape(
          c,
          [
            [L * 0.05, D * 0.75],
            [L * 0.42, D + 8 + wig * 1.5],
            [L * 0.78, D * 0.55],
          ],
          S.fin,
          finEdge,
        );
        const p = new Path2D();
        p.moveTo(-L, 0);
        p.bezierCurveTo(-L, -D, -L * 0.1, -D * 1.08, L * 0.6, -D * 0.82);
        for (let i = 0; i <= 6; i++) {
          const yy = -D * 0.82 + i * ((D * 1.64) / 6);
          p.quadraticCurveTo(L * 1.08, yy - D * 0.14, L * 0.78 + (i % 2 ? 0.6 : 0), yy);
        } // bord arrière festonné (pas de queue)
        p.bezierCurveTo(-L * 0.1, D * 1.08, -L, D, -L, 0);
        p.closePath();
        finBody(c, S, p, L, D);
        c.strokeStyle = "rgba(25,42,49,.35)";
        c.lineWidth = 0.7;
        for (const x of [L * 0.25, L * 0.5]) {
          c.beginPath();
          c.moveTo(x, -D * 0.7);
          c.quadraticCurveTo(x + 1.5, 0, x, D * 0.7);
          c.stroke();
        }
        iconShape(
          c,
          [
            [-L * 0.2, 1],
            [L * 0.08, D * 0.35],
            [L * 0.1, 0],
          ],
          S.fin,
          finEdge,
        );
        c.strokeStyle = "rgba(40,30,30,.6)";
        c.lineWidth = 0.9;
        c.beginPath();
        c.arc(-L * 0.97, 0.6, 1.2, -0.9, 0.9);
        c.stroke();
        finEye(c, -L * 0.6, -D * 0.28, 2.1);
        return;
      }
      if (fam === "heavy" || fam === "angler") {
        const angler = fam === "angler",
          L = angler ? 14 : 16,
          D = angler ? 9 : 7.6;
        c.save();
        c.translate(L * 0.76, 0);
        c.rotate(wig * 0.22);
        iconShape(
          c,
          [
            [0, 0],
            [5, -6],
            [8, -5],
            [9, 0],
            [8, 5],
            [5, 6],
            [0, 1],
          ],
          S.fin,
          finEdge,
        );
        c.restore();
        // nageoire dorsale épineuse
        const spines = angler ? 3 : 6;
        for (let i = 0; i < spines; i++) {
          const x = -L * 0.38 + i * ((L * 0.95) / spines);
          iconShape(
            c,
            [
              [x, -D * 0.82],
              [x + 1.2, -D - (S.spikes ? 6 : 4) - (i % 2)],
              [x + L * 0.16, -D * 0.78],
            ],
            S.fin,
            finEdge,
          );
        }
        iconShape(
          c,
          [
            [0, D * 0.7],
            [L * 0.28, D + 3],
            [L * 0.45, D * 0.4],
          ],
          S.fin,
          finEdge,
        );
        const p = new Path2D();
        p.moveTo(-L, 2.2);
        p.bezierCurveTo(-L * 0.98, -D * 1.05, -L * 0.45, -D * 1.28, L * 0.12, -D * 0.92);
        p.quadraticCurveTo(L * 0.55, -D * 0.55, L * 0.78, -1.3);
        p.lineTo(L * 0.79, 1.6);
        p.quadraticCurveTo(L * 0.4, D * 0.62, -L * 0.1, D * 0.98);
        p.quadraticCurveTo(-L * 0.82, D * 1.2, -L, 2.2);
        p.closePath();
        finBody(c, S, p, L, D);
        // grande bouche
        c.fillStyle = "rgba(40,20,20,.75)";
        c.beginPath();
        c.moveTo(-L - 0.4, 1.4);
        c.quadraticCurveTo(-L * 0.82, 4.2, -L * 0.62, 2.8);
        c.quadraticCurveTo(-L * 0.82, 2.6, -L - 0.4, 1.4);
        c.fill();
        if (angler) {
          c.fillStyle = "#f4efe0";
          for (let i = 0; i < 4; i++) {
            const x = -L * 0.97 + i * 1.6;
            c.beginPath();
            c.moveTo(x, 1.7 + i * 0.35);
            c.lineTo(x + 0.6, 3.3 + i * 0.35);
            c.lineTo(x + 1.2, 1.9 + i * 0.35);
            c.fill();
          }
          // la lanterne
          c.strokeStyle = S.fin;
          c.lineWidth = 1.1;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(-L * 0.55, -D * 1.05);
          c.quadraticCurveTo(-L * 0.7, -D * 2.1, -L * 1.15 + wig, -D * 1.75);
          c.stroke();
          const g = c.createRadialGradient(-L * 1.15 + wig, -D * 1.75, 0, -L * 1.15 + wig, -D * 1.75, 6);
          g.addColorStop(0, "rgba(255,250,200,.95)");
          g.addColorStop(0.35, "rgba(170,255,240,.6)");
          g.addColorStop(1, "rgba(170,255,240,0)");
          c.fillStyle = g;
          c.beginPath();
          c.arc(-L * 1.15 + wig, -D * 1.75, 6, 0, 7);
          c.fill();
          iconOval(c, -L * 1.15 + wig, -D * 1.75, 1.6, 1.6, "#fffbe0", "rgba(22,38,44,.5)");
        }
        iconShape(
          c,
          [
            [-L * 0.36, 1],
            [-L * 0.05, D * 0.95],
            [L * 0.08, D * 0.4],
            [-L * 0.12, -0.3],
          ],
          S.fin,
          finEdge,
        );
        c.strokeStyle = "rgba(25,42,49,.55)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-L * 0.5, -D * 0.75);
        c.quadraticCurveTo(-L * 0.3, 0, -L * 0.52, D * 0.75);
        c.stroke();
        finEye(c, -L * 0.7, -D * 0.48, angler ? 1.6 : 2);
        return;
      }
    }
    function drawRay(c, S, wig) {
      const finEdge = "rgba(22,38,44,.66)",
        w = wig * 2;
      c.strokeStyle = S.fin;
      c.lineWidth = 1.7;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(9, 0);
      c.quadraticCurveTo(18, 1 + w, 28, -1 - w * 0.5);
      c.stroke();
      iconShape(
        c,
        [
          [8, -1],
          [13, -4],
          [12, 0],
        ],
        S.fin,
        finEdge,
      );
      const p = new Path2D();
      p.moveTo(-13, 0);
      p.bezierCurveTo(-11, -6, -6, -14, 1, -18 - w);
      p.bezierCurveTo(5, -12, 9, -5, 11, 0);
      p.bezierCurveTo(9, 5, 5, 12, 1, 18 + w);
      p.bezierCurveTo(-6, 14, -11, 6, -13, 0);
      p.closePath();
      const g = c.createLinearGradient(-13, 0, 11, 0);
      g.addColorStop(0, S.body);
      g.addColorStop(0.65, S.body);
      g.addColorStop(1, S.fin);
      c.fillStyle = g;
      c.fill(p);
      c.strokeStyle = finEdge;
      c.lineWidth = 0.85;
      c.stroke(p);
      c.fillStyle = "rgba(255,255,255,.22)";
      c.beginPath();
      c.ellipse(-4, -4, 6, 2.2, -0.5, 0, 7);
      c.fill();
      c.strokeStyle = "rgba(22,38,44,.25)";
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(-9, 0);
      c.quadraticCurveTo(0, 1, 9, 0);
      c.stroke();
    }
    function drawFlatfish(c, S, wig) {
      const finEdge = "rgba(22,38,44,.66)";
      c.save();
      c.translate(12, 0);
      c.rotate(wig * 0.25);
      iconShape(
        c,
        [
          [0, 0],
          [7, -6],
          [9, -3],
          [9.5, 0],
          [9, 3],
          [7, 6],
          [0, 1],
        ],
        S.fin,
        finEdge,
      );
      c.restore();
      const fr = new Path2D();
      fr.ellipse(0, 0, 15, 9.5, 0, 0, 7);
      c.fillStyle = S.fin;
      c.fill(fr);
      c.strokeStyle = finEdge;
      c.lineWidth = 0.8;
      c.stroke(fr);
      c.save();
      c.clip(fr);
      c.strokeStyle = "rgba(22,38,44,.3)";
      c.lineWidth = 0.6;
      for (let a = 0; a < 7; a += 0.35) {
        c.beginPath();
        c.moveTo(Math.cos(a) * 12.5, Math.sin(a) * 7.5);
        c.lineTo(Math.cos(a) * 16, Math.sin(a) * 10);
        c.stroke();
      }
      c.restore();
      const p = new Path2D();
      p.moveTo(-13, -0.5);
      p.bezierCurveTo(-12, -7.5, 6, -8, 12, -1.5);
      p.lineTo(12, 1.5);
      p.bezierCurveTo(6, 8, -12, 7.5, -13, -0.5);
      p.closePath();
      finBody(c, S, p, 13, 7.5);
      c.strokeStyle = "rgba(25,42,49,.4)";
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(-7, -5.5);
      c.quadraticCurveTo(-4.5, 0, -7, 5.5);
      c.stroke();
      c.beginPath();
      c.moveTo(-6, 0);
      c.lineTo(11, 0);
      c.stroke();
      finEye(c, -9.5, -2.6, 1.5);
      finEye(c, -8, 1.2, 1.5);
    }
    function drawShrimp(c, S, wig) {
      const edge = "rgba(80,30,25,.55)";
      c.strokeStyle = S.fin;
      c.lineWidth = 0.8;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-12, -2);
      c.quadraticCurveTo(-20, -12, -27, -9 + wig);
      c.moveTo(-12, -1);
      c.quadraticCurveTo(-22, -6, -28, -1 + wig);
      c.stroke();
      for (let i = 0; i < 5; i++) {
        const x = -6 + i * 3.4;
        c.beginPath();
        c.moveTo(x, 3);
        c.lineTo(x - 1.5, 7.5 + Math.sin(wig * 3 + i));
        c.stroke();
      }
      // queue en éventail
      c.save();
      c.translate(13, 5);
      c.rotate(0.9 + wig * 0.1);
      for (const a of [-0.45, 0, 0.45])
        iconShape(
          c,
          [
            [0, 0],
            [7 * Math.cos(a) - 2.2 * Math.sin(a), 7 * Math.sin(a) + 2.2 * Math.cos(a)],
            [7 * Math.cos(a) + 2.2 * Math.sin(a), 7 * Math.sin(a) - 2.2 * Math.cos(a)],
          ],
          S.fin,
          edge,
        );
      c.restore();
      // segments de l'abdomen, de la queue vers la tête
      const seg = [
        [12, 4, 3.4, 0.9],
        [9, 1.6, 3.8, 0.6],
        [5.5, -0.2, 4.2, 0.35],
        [1.6, -1.2, 4.5, 0.15],
        [-2.4, -1.4, 4.7, 0],
      ];
      for (const [x, y, r, a] of seg) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        iconOval(c, 0, 0, r * 0.95, r, S.body, 0, edge);
        c.strokeStyle = "rgba(255,255,255,.35)";
        c.lineWidth = 0.7;
        c.beginPath();
        c.arc(0, 0, r * 0.7, -2.4, -1.1);
        c.stroke();
        c.restore();
      }
      // carapace + rostre
      iconShape(
        c,
        [
          [-6, -4.8],
          [-15, -3.4],
          [-21, -5.2],
          [-15, -1.2],
          [-12.5, 2.6],
          [-5, 3.6],
        ],
        S.body,
        edge,
      );
      c.fillStyle = "rgba(255,255,255,.3)";
      c.beginPath();
      c.ellipse(-9.5, -2.6, 3.5, 1.2, -0.1, 0, 7);
      c.fill();
      c.strokeStyle = "#4a2a24";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(-12, -2.6);
      c.lineTo(-13.2, -4.6);
      c.stroke();
      iconOval(c, -13.4, -5, 1.3, 1.3, "#1d1a1a");
    }
    // ===== Une silhouette propre à chaque famille de poissons (corps, nageoires, queue, détails) =====
    const FISH_SPECS = {
      goby: {
        L: 13,
        Dt: 4.2,
        Db: 4.4,
        hx: -4,
        pd: 2.3,
        snout: "blunt",
        ny: 0.6,
        dors: [
          [-3, 2, 4, 1],
          [3, 9, 3],
        ],
        anal: [[2, 8, 2.6]],
        tail: "round",
        eye: [0.72, 0.62, 2.1],
        pect: "big",
      },
      perch: {
        L: 15,
        Dt: 7.6,
        Db: 5.4,
        hx: -3,
        pd: 2.4,
        snout: "point",
        ny: 0.4,
        dors: [
          [-8, 0, 6, 1],
          [1, 8, 4.5],
        ],
        anal: [[2, 8, 3.6]],
        tail: "fork",
        eye: [0.74, 0.4, 1.9],
      },
      bass: {
        L: 17,
        Dt: 6,
        Db: 5.4,
        hx: -2,
        pd: 2.2,
        snout: "point",
        ny: 0.3,
        dors: [
          [-6, -1, 5, 1],
          [1, 8, 4],
        ],
        anal: [[3, 9, 3]],
        tail: "fork",
        eye: [0.76, 0.35, 1.9],
        line: 1,
      },
      tuna: {
        L: 17,
        Dt: 7.6,
        Db: 7,
        hx: -1,
        pd: 1.1,
        snout: "point",
        ny: 0,
        dors: [
          [-5, 1, 5.5, 1],
          [3, 6, 6.5],
        ],
        anal: [[3, 6, 5.5]],
        tail: "lunate",
        eye: [0.78, 0.3, 1.9],
        finlets: 1,
        pect: "long",
        line: 1,
      },
      mackerel: {
        L: 18,
        Dt: 4.6,
        Db: 4,
        hx: -2,
        pd: 1.1,
        snout: "point",
        ny: 0,
        dors: [
          [-5, -1, 3.6, 1],
          [3, 6, 3],
        ],
        anal: [[3, 6, 2.6]],
        tail: "lunate",
        eye: [0.8, 0.3, 1.7],
        finlets: 1,
      },
      shark: {
        L: 19,
        Dt: 5.6,
        Db: 4.5,
        hx: -3,
        pd: 1.5,
        snout: "point",
        ny: -1,
        dors: [
          [-3, 3, 9.5],
          [9, 11.5, 2.5],
        ],
        anal: [[9, 11, 2]],
        tail: "hetero",
        eye: [0.8, 0.3, 1.4],
        gills: 1,
        pect: "swept",
      },
      sword: {
        L: 17,
        Dt: 5.6,
        Db: 5,
        hx: -3,
        pd: 1.2,
        snout: "point",
        ny: 0,
        dors: [[-8, -2, 8.5]],
        anal: [[6, 9, 3]],
        tail: "lunate",
        eye: [0.8, 0.3, 1.8],
        sword: 11,
      },
      sail: {
        L: 17,
        Dt: 5,
        Db: 4.6,
        hx: -3,
        pd: 1.2,
        snout: "point",
        ny: 0,
        sailFin: 1,
        anal: [[5, 9, 3]],
        tail: "lunate",
        eye: [0.8, 0.3, 1.8],
        sword: 9,
      },
      narwhal: {
        L: 16,
        Dt: 6.2,
        Db: 6.6,
        hx: -1,
        pd: 1.6,
        snout: "blunt",
        ny: 0.5,
        dors: [],
        anal: [],
        tail: "fluke",
        eye: [0.78, 0.1, 1.3],
        tusk: 17,
        pect: "flipper",
        mottle: 1,
      },
      archer: {
        L: 12,
        Dt: 7.4,
        Db: 7.4,
        hx: -3,
        pd: 2.6,
        snout: "point",
        ny: -2.4,
        flatBack: 1,
        dors: [[3, 8, 4]],
        anal: [[0, 8, 4.6]],
        tail: "square",
        eye: [0.68, 0.45, 2.4],
      },
      catfish: {
        L: 17,
        Dt: 4.8,
        Db: 5,
        hx: -6,
        pd: 2,
        snout: "blunt",
        ny: 1.2,
        dors: [[-5, -2, 4.5, 1]],
        anal: [[-1, 11, 3]],
        tail: "fork",
        eye: [0.86, 0.55, 1.1],
        barbels: 2,
      },
      sturgeon: {
        L: 19,
        Dt: 4.4,
        Db: 4,
        hx: -2,
        pd: 1.4,
        snout: "long",
        ny: 0.6,
        dors: [[8, 11, 3]],
        anal: [[8, 11, 2.4]],
        tail: "hetero",
        eye: [0.7, 0.4, 1.4],
        scutes: 1,
        barbels: 1,
      },
      arapaima: {
        L: 19,
        Dt: 4.8,
        Db: 4.6,
        hx: -4,
        pd: 3,
        snout: "blunt",
        ny: 0.4,
        dors: [[6, 12, 4]],
        anal: [[6, 12, 3.6]],
        tail: "round",
        eye: [0.84, 0.35, 1.5],
        redTail: 1,
      },
      cod: {
        L: 16,
        Dt: 6,
        Db: 6,
        hx: -4,
        pd: 2,
        snout: "blunt",
        ny: 0.8,
        dors: [
          [-6, -1, 4],
          [0, 5, 4],
          [6, 10, 3],
        ],
        anal: [
          [0, 5, 3],
          [6, 10, 2.5],
        ],
        tail: "square",
        eye: [0.74, 0.4, 1.9],
        chin: 1,
        line: 2,
      },
      salmon: {
        L: 17,
        Dt: 5.8,
        Db: 5.4,
        hx: -2,
        pd: 2.2,
        snout: "point",
        ny: 0.5,
        dors: [[-4, 1, 5]],
        anal: [[4, 8, 3]],
        tail: "fork",
        eye: [0.78, 0.35, 1.7],
        adipose: 1,
        dots: 1,
        hook: 1,
      },
      mullet: {
        L: 16,
        Dt: 5,
        Db: 5,
        hx: -2,
        pd: 2.3,
        snout: "blunt",
        ny: 0.6,
        dors: [
          [-3, 0, 4, 1],
          [4, 7, 3.4],
        ],
        anal: [[4, 7, 3]],
        tail: "fork",
        eye: [0.82, 0.25, 1.9],
        hstripes: 1,
      },
    };
    const FISH_SPEC_OF = SPECIES.map((S) => {
      const n = S.name;
      if (/Goujon|Gobie/.test(n)) return "goby";
      if (/Perche/.test(n)) return "perch";
      if (/^Bar /.test(n)) return "bass";
      if (/Maquereau/.test(n)) return "mackerel";
      if (/Thon/.test(n)) return "tuna";
      if (/Requin/.test(n)) return "shark";
      if (/Espadon/.test(n)) return "sword";
      if (/Voilier/.test(n)) return "sail";
      if (/Narval/.test(n)) return "narwhal";
      if (/Poisson-archer/.test(n)) return "archer";
      if (/Silure/.test(n)) return "catfish";
      if (/Esturgeon/.test(n)) return "sturgeon";
      if (/Arapaïma/.test(n)) return "arapaima";
      if (/Morue/.test(n)) return "cod";
      if (/Saumon|Truite|Omble/.test(n)) return "salmon";
      if (/Mulet/.test(n)) return "mullet";
      return null;
    });
    function drawFishSpec(c, S, P, wig) {
      const finEdge = "rgba(22,38,44,.66)",
        { L, Dt, Db, hx, pd, ny } = P,
        X1 = L * 0.8;
      const e = P.snout === "blunt" ? 0.45 : P.snout === "long" ? 1.9 : 1.05;
      const top = (x) => {
        if (x < hx) {
          const k = Math.max(0, (x + L) / (hx + L));
          return ny + (-Dt - ny) * Math.pow(Math.sin((k * Math.PI) / 2), e);
        }
        const k = (x - hx) / (X1 - hx);
        return P.flatBack ? -Dt + (Dt - pd) * k * k : -Dt + ((Dt - pd) * (1 - Math.cos(k * Math.PI))) / 2;
      };
      const bot = (x) => {
        if (x < hx) {
          const k = Math.max(0, (x + L) / (hx + L));
          return ny + (Db - ny) * Math.pow(Math.sin((k * Math.PI) / 2), e * 0.9);
        }
        const k = (x - hx) / (X1 - hx);
        return Db - ((Db - pd) * (1 - Math.cos(k * Math.PI))) / 2;
      };
      const fin = (x0, x1, h, spiny, f) => {
        const pts = [];
        const n = spiny ? Math.max(3, Math.round((x1 - x0) / 1.6)) : 1;
        pts.push([x0, f(x0) * 0.9]);
        if (spiny)
          for (let i = 0; i <= n; i++) {
            const x = x0 + ((x1 - x0) * i) / n;
            pts.push([x, f(x) + Math.sign(f(x) || -1) * h * (1 - (i / n) * 0.35)]);
            if (i < n) pts.push([x + ((x1 - x0) / n) * 0.5, f(x) + Math.sign(f(x) || -1) * h * 0.55]);
          }
        else {
          pts.push([x0 + (x1 - x0) * 0.25, f(x0) + Math.sign(f(x0) || -1) * h]);
          pts.push([x1, f(x1) + Math.sign(f(x1) || -1) * h * 0.25]);
        }
        pts.push([x1, f(x1) * 0.9]);
        iconShape(c, pts, S.fin, finEdge);
      };
      // queue
      c.save();
      c.translate(X1 - 0.4, 0);
      c.rotate(wig * 0.22);
      const tl = P.tail;
      const T = {
        fork: [
          [0, -pd],
          [8, -6.5],
          [9, -5.5],
          [4.6, 0],
          [9, 5.5],
          [8, 6.5],
          [0, pd],
        ],
        lunate: [
          [0, -pd],
          [4, -3.5],
          [10, -9],
          [6.5, -3],
          [5, 0],
          [6.5, 3],
          [10, 9],
          [4, 3.5],
          [0, pd],
        ],
        round: [
          [0, -pd],
          [5, -5.5],
          [8, -4],
          [9, 0],
          [8, 4],
          [5, 5.5],
          [0, pd],
        ],
        square: [
          [0, -pd],
          [7, -5.5],
          [7.6, 0],
          [7, 5.5],
          [0, pd],
        ],
        hetero: [
          [0, -pd],
          [6, -4.5],
          [12, -9.5],
          [9.5, -4.5],
          [5.5, 0.5],
          [5, 4.5],
          [0, pd],
        ],
        fluke: [
          [0, -pd],
          [5, -1.6],
          [11, -3.4],
          [9.5, 0],
          [11, 3.4],
          [5, 1.6],
          [0, pd],
        ],
      }[tl];
      iconShape(c, T, S.fin, finEdge);
      c.restore();
      // nageoires dorsales et anales
      if (P.sailFin) {
        const pts = [[-9, top(-9)]];
        for (let i = 0; i <= 8; i++) {
          const x = -9 + i * 2.1;
          pts.push([x, top(x) - 11 + Math.abs(i - 2) * 0.9 + (i % 2) * 0.8]);
        }
        pts.push([8, top(8)]);
        iconShape(c, pts, S.fin, finEdge);
        c.strokeStyle = "rgba(22,38,44,.35)";
        c.lineWidth = 0.5;
        for (let i = 0; i < 8; i++) {
          const x = -8 + i * 2.1;
          c.beginPath();
          c.moveTo(x, top(x));
          c.lineTo(x + 0.5, top(x) - 9 + Math.abs(i - 2) * 0.8);
          c.stroke();
        }
      }
      for (const [x0, x1, h, sp] of P.dors || []) fin(x0, x1, h, sp, top);
      for (const [x0, x1, h] of P.anal || []) fin(x0, x1, h, 0, bot);
      if (P.adipose) iconOval(c, L * 0.52, top(L * 0.52) - 0.9, 1.6, 1, S.fin, 0, finEdge);
      if (P.finlets)
        for (const x of [L * 0.5, L * 0.58, L * 0.66])
          for (const f of [top, bot])
            iconShape(
              c,
              [
                [x, f(x)],
                [x + 0.9, f(x) + Math.sign(f(x)) * 2.2],
                [x + 1.8, f(x)],
              ],
              "#ead99c",
              finEdge,
            );
      // rostre / épée / défense (sous le corps)
      if (P.sword) {
        c.fillStyle = S.fin;
        c.strokeStyle = finEdge;
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(-L + 1, ny - 1.2);
        c.lineTo(-L - P.sword, ny - 0.4);
        c.lineTo(-L + 1, ny + 1);
        c.closePath();
        c.fill();
        c.stroke();
      }
      if (P.tusk) {
        c.lineCap = "round";
        c.strokeStyle = "rgba(60,50,40,.75)";
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(-L + 1, ny - 1);
        c.lineTo(-L - P.tusk, ny - 3.5);
        c.stroke();
        c.strokeStyle = "#f3ecd6";
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-L + 1, ny - 1);
        c.lineTo(-L - P.tusk, ny - 3.5);
        c.stroke();
        c.strokeStyle = "rgba(120,100,70,.6)";
        c.lineWidth = 0.5;
        for (let i = 1; i < 7; i++) {
          const x = -L + 1 - (P.tusk * i) / 7,
            y = ny - 1 - (2.5 * i) / 7;
          c.beginPath();
          c.moveTo(x - 0.6, y - 0.9);
          c.lineTo(x + 0.6, y + 0.9);
          c.stroke();
        }
      }
      // corps
      const p = new Path2D();
      const N = 26;
      for (let i = 0; i <= N; i++) {
        const x = -L + ((X1 + L) * i) / N;
        i ? p.lineTo(x, top(x)) : p.moveTo(x, top(x));
      }
      for (let i = N; i >= 0; i--) {
        const x = -L + ((X1 + L) * i) / N;
        p.lineTo(x, bot(x));
      }
      p.closePath();
      finBody(c, S, p, L, Math.max(Dt, Db), tl === "lunate" ? "silver" : "");
      c.save();
      c.clip(p);
      if (P.redTail) {
        const g = c.createLinearGradient(0, 0, X1, 0);
        g.addColorStop(0, "rgba(200,50,40,0)");
        g.addColorStop(1, "rgba(200,50,40,.65)");
        c.fillStyle = g;
        c.fillRect(0, -Dt, X1, Dt + Db);
      }
      if (P.mottle) {
        c.fillStyle = "rgba(30,40,50,.22)";
        for (const [a, b, r] of [
          [-6, -2, 1.6],
          [-1, -3, 1.2],
          [3, -1, 1.5],
          [7, -2, 1],
          [-3, 1.5, 1.1],
          [5, 2, 1.2],
          [10, -0.5, 0.9],
        ]) {
          c.beginPath();
          c.arc(a, b, r, 0, 7);
          c.fill();
        }
      }
      if (P.dots) {
        c.fillStyle = "rgba(30,30,40,.5)";
        for (const [a, b] of [
          [-4, -3.5],
          [0, -4],
          [4, -3],
          [7, -2],
          [-1, -1.5],
          [3, -0.8],
          [9, -1],
        ]) {
          c.beginPath();
          c.arc(a, b, 0.7, 0, 7);
          c.fill();
        }
      }
      if (P.hstripes) {
        c.strokeStyle = "rgba(30,40,50,.22)";
        c.lineWidth = 0.7;
        for (const y of [-2.5, -0.5, 1.5]) {
          c.beginPath();
          c.moveTo(-L * 0.6, y);
          c.lineTo(X1, y * 0.4);
          c.stroke();
        }
      }
      if (P.scutes) {
        c.fillStyle = "rgba(240,240,225,.75)";
        c.strokeStyle = finEdge;
        c.lineWidth = 0.4;
        for (let x = -L * 0.45; x < X1 - 2; x += 2.6)
          for (const yy of [top(x) + 0.9, (top(x) + bot(x)) / 2]) {
            c.beginPath();
            c.moveTo(x - 1, yy);
            c.lineTo(x, yy - 0.9);
            c.lineTo(x + 1, yy);
            c.lineTo(x, yy + 0.9);
            c.closePath();
            c.fill();
            c.stroke();
          }
      }
      if (P.line) {
        c.strokeStyle = P.line === 2 ? "rgba(240,235,215,.7)" : "rgba(247,253,246,.7)";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-L * 0.55, top(-L * 0.55) * 0.45);
        c.quadraticCurveTo(0, top(0) * 0.35, X1, 0);
        c.stroke();
      }
      c.restore();
      // ouïes, pectorale, œil
      c.strokeStyle = "rgba(25,42,49,.55)";
      c.lineWidth = 0.8;
      if (P.gills) {
        for (let i = 0; i < 3; i++) {
          const x = -L * 0.55 + i * 1.4;
          c.beginPath();
          c.moveTo(x, top(x) * 0.4);
          c.quadraticCurveTo(x - 0.6, 0, x, bot(x) * 0.4);
          c.stroke();
        }
      } else if (!P.tusk) {
        const gx = -L * 0.5;
        c.beginPath();
        c.moveTo(gx, top(gx) * 0.75);
        c.quadraticCurveTo(gx + 2, 0, gx, bot(gx) * 0.75);
        c.stroke();
      }
      const px = -L * 0.38;
      if (P.pect === "big")
        iconShape(
          c,
          [
            [px, 0],
            [px + 3, 4.5],
            [px + 6, 3.5],
            [px + 5, 0],
          ],
          S.fin,
          finEdge,
        );
      else if (P.pect === "long")
        iconShape(
          c,
          [
            [px, 0],
            [px + 10, 3.5],
            [px + 3, 1.8],
          ],
          S.fin,
          finEdge,
        );
      else if (P.pect === "swept")
        iconShape(
          c,
          [
            [px, 1],
            [px + 3, Db + 4],
            [px + 5, Db + 3.5],
            [px + 4, 1],
          ],
          S.fin,
          finEdge,
        );
      else if (P.pect === "flipper")
        iconShape(
          c,
          [
            [px, 1.5],
            [px + 2, 5.5],
            [px + 4.5, 5],
            [px + 3, 1],
          ],
          S.fin,
          finEdge,
        );
      else
        iconShape(
          c,
          [
            [px, 1],
            [px + 3.5, 4.2],
            [px + 5, 2.5],
            [px + 3, 0],
          ],
          S.fin,
          finEdge,
        );
      const ex = -L * P.eye[0],
        ey = top(ex) * P.eye[1];
      // bouche
      c.strokeStyle = "rgba(40,25,25,.7)";
      c.lineWidth = 0.8;
      c.beginPath();
      if (P.hook) {
        c.moveTo(-L, ny + 0.6);
        c.quadraticCurveTo(-L * 0.9, ny + 2, -L * 0.78, ny + 1);
      } else {
        c.moveTo(-L + 0.3, ny + 0.6);
        c.lineTo(-L * 0.86, ny + 1);
      }
      c.stroke();
      if (P.barbels) {
        c.strokeStyle = S.fin;
        c.lineWidth = 0.8;
        c.lineCap = "round";
        c.beginPath();
        if (P.barbels === 2) {
          c.moveTo(-L + 0.5, ny);
          c.quadraticCurveTo(-L - 6, ny - 1 + wig, -L - 9, ny + 4);
          c.moveTo(-L + 0.5, ny + 1);
          c.quadraticCurveTo(-L - 4, ny + 3, -L - 6, ny + 7);
          c.moveTo(-L * 0.9, bot(-L * 0.9));
          c.lineTo(-L * 0.95, bot(-L * 0.9) + 3);
        } else
          for (const x of [-L * 0.85, -L * 0.8, -L * 0.75]) {
            c.moveTo(x, bot(x));
            c.lineTo(x - 0.3, bot(x) + 2.2);
          }
        c.stroke();
      }
      if (P.chin) {
        c.strokeStyle = S.fin;
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-L * 0.88, bot(-L * 0.88));
        c.lineTo(-L * 0.9, bot(-L * 0.88) + 2.5);
        c.stroke();
      }
      finEye(c, ex, ey, P.eye[2]);
    }
    function drawFinfish(c, S, r, wig) {
      if (FISH_FAMILY[r]) {
        drawFishFamily(c, S, FISH_FAMILY[r], wig);
        return;
      }
      if (FISH_SPEC_OF[r]) {
        drawFishSpec(c, S, FISH_SPECS[FISH_SPEC_OF[r]], wig);
        return;
      }
      const [length, depth, tail, spread, kind] = FISH_PROFILE[r];
      const finEdge = "rgba(22,38,44,.66)",
        isTuna = kind === "tuna";
      c.save();
      c.translate(length * 0.7, 0);
      c.rotate(wig * 0.23);
      if (kind === "silver")
        iconShape(
          c,
          [
            [0, 0],
            [tail, -spread * 1.25],
            [tail * 0.95, -spread * 0.9],
            [tail * 0.5, 0],
            [tail * 0.95, spread * 0.9],
            [tail, spread * 1.25],
            [0, 1],
          ],
          S.fin,
          finEdge,
        );
      // queue fourchue
      else
        iconShape(
          c,
          [
            [0, 0],
            [tail * 0.78, -spread],
            [tail, -spread * 0.92],
            [tail * 0.55, 0],
            [tail, spread * 0.8],
            [tail * 0.78, spread],
            [0, 1],
          ],
          S.fin,
          finEdge,
        );
      c.restore();
      iconShape(
        c,
        [
          [-length * 0.45, -depth * 0.65],
          [-length * 0.12, -depth - (S.spikes ? 5 : kind === "shark" ? 9 : isTuna ? 5 : 2)],
          [length * 0.18, -depth * 0.86],
          [length * 0.38, -depth * 0.42],
        ],
        S.fin,
        finEdge,
      );
      iconShape(
        c,
        [
          [0, depth * 0.65],
          [length * 0.27, depth + 3],
          [length * 0.42, depth * 0.45],
        ],
        S.fin,
        finEdge,
      );
      if (S.shape === "bill")
        iconShape(
          c,
          [
            [-length + 1, -1],
            [-length - 9, -2.5],
            [-length + 1, 1],
          ],
          S.fin,
          finEdge,
        );
      c.beginPath();
      c.moveTo(-length, 0.8);
      c.bezierCurveTo(
        -length * 0.93,
        -depth * 0.77,
        -length * 0.43,
        -depth * 1.21,
        length * 0.12,
        -depth * 0.93,
      );
      c.quadraticCurveTo(length * 0.55, -depth * 0.67, length * 0.78, -1.25);
      c.lineTo(length * 0.79, 1.65);
      c.quadraticCurveTo(length * 0.41, depth * 0.65, -length * 0.03, depth);
      c.quadraticCurveTo(-length * 0.79, depth * 1.05, -length, 0.8);
      c.closePath();
      const coat = c.createLinearGradient(0, -depth, 0, depth);
      coat.addColorStop(0, S.fin);
      coat.addColorStop(0.35, S.body);
      coat.addColorStop(1, kind === "silver" || kind === "tuna" ? "#e1ebea" : "#dacdbd");
      c.fillStyle = coat;
      c.fill();
      c.strokeStyle = finEdge;
      c.lineWidth = 0.85;
      c.stroke();
      c.save();
      c.clip();
      if (S.stripes) {
        c.strokeStyle = "rgba(25,40,52,.47)";
        c.lineWidth = 1.8;
        for (const x of [-5, 0, 5]) {
          c.beginPath();
          c.moveTo(x - 1, -depth);
          c.quadraticCurveTo(x + 1, 0, x + 2, depth);
          c.stroke();
        }
      }
      if (kind === "silver" || kind === "stream" || isTuna) {
        c.strokeStyle = "rgba(247,253,246,.74)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-length * 0.5, 1);
        c.quadraticCurveTo(0, 2, length * 0.69, 0);
        c.stroke();
      }
      if (kind === "armored")
        for (let i = -2; i < 4; i++)
          iconShape(
            c,
            [
              [i * 3 - 1, -1],
              [i * 3, -3],
              [i * 3 + 1, -1],
              [i * 3, 0.3],
            ],
            S.fin,
          );
      // Détails des poissons imaginaires
      if (/Poisson-braise/.test(S.name)) {
        for (const [x, y, r] of [
          [-5, -2, 1.6],
          [0, 1.5, 1.3],
          [4, -2.5, 1.4],
          [-1, -4, 1],
          [7, 0, 1.1],
          [-6, 2.5, 1],
        ]) {
          const g = c.createRadialGradient(x, y, 0, x, y, r * 2.2);
          g.addColorStop(0, "rgba(255,240,150,.95)");
          g.addColorStop(0.45, "rgba(255,130,40,.7)");
          g.addColorStop(1, "rgba(255,80,20,0)");
          c.fillStyle = g;
          c.beginPath();
          c.arc(x, y, r * 2.2, 0, 7);
          c.fill();
        }
        c.strokeStyle = "rgba(60,20,10,.45)";
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(-8, -3);
        c.lineTo(-3, 0);
        c.lineTo(2, -3);
        c.lineTo(6, 1);
        c.moveTo(-3, 0);
        c.lineTo(-2, 4);
        c.stroke();
      }
      if (/Poisson-étincelle/.test(S.name)) {
        c.fillStyle = "rgba(255,252,220,.95)";
        for (const [x, y, r] of [
          [-5, -2.5, 2.2],
          [1, 1.5, 1.7],
          [5, -3, 1.5],
          [-1, -5, 1.2],
          [8, 0, 1.2],
        ]) {
          c.beginPath();
          c.moveTo(x, y - r);
          c.lineTo(x + r * 0.3, y - r * 0.3);
          c.lineTo(x + r, y);
          c.lineTo(x + r * 0.3, y + r * 0.3);
          c.lineTo(x, y + r);
          c.lineTo(x - r * 0.3, y + r * 0.3);
          c.lineTo(x - r, y);
          c.lineTo(x - r * 0.3, y - r * 0.3);
          c.closePath();
          c.fill();
        }
      }
      if (/Poisson-foudre/.test(S.name)) {
        c.lineJoin = "round";
        const bolt = [
          [-9, -1],
          [-4, -3.5],
          [-3, -0.5],
          [2, -3],
          [3, 0.5],
          [9, -1.5],
        ];
        for (const [w, col] of [
          [2.6, "rgba(60,40,10,.55)"],
          [1.5, "#fff7c2"],
        ]) {
          c.strokeStyle = col;
          c.lineWidth = w;
          c.beginPath();
          bolt.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.stroke();
        }
      }
      c.restore();
      iconShape(
        c,
        [
          [-length * 0.34, 1],
          [-length * 0.02, depth * 0.8],
          [length * 0.03, depth * 0.35],
          [-length * 0.15, 0],
        ],
        S.fin,
        finEdge,
      );
      c.strokeStyle = "rgba(25,42,49,.57)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(-length * 0.53, -depth * 0.65);
      c.quadraticCurveTo(-length * 0.35, 0, -length * 0.56, depth * 0.67);
      c.moveTo(-length, 0.8);
      c.lineTo(-length + 3, 0.7);
      c.stroke();
      iconOval(c, -length * 0.74, -depth * 0.23, 1.8, 1.8, "#f9e7b5");
      iconOval(c, -length * 0.76, -depth * 0.23, 0.92, 0.92, "#202834");
      if (kind === "barbel") {
        c.strokeStyle = S.fin;
        c.beginPath();
        c.moveTo(-length + 2, 1);
        c.quadraticCurveTo(-length - 4, 2, -length - 7, 5);
        c.stroke();
      }
      if (isTuna || kind === "armored")
        for (const x of [8, 10.5, 13])
          iconShape(
            c,
            [
              [x, -2],
              [x + 0.9, -5],
              [x + 2, -1.3],
            ],
            isTuna ? "#ead99c" : S.fin,
          );
    }
    function drawSpecies(c, x, y, s, r, wig) {
      const S = SPECIES[r];
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      if (S.glow) {
        const g = c.createRadialGradient(0, 0, 2, 0, 0, 24);
        g.addColorStop(0, S.glow + "aa");
        g.addColorStop(1, S.glow + "00");
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, 24, 0, 7);
        c.fill();
      }
      const eye = (ex, ey) => {
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(ex, ey, 2.4, 0, 7);
        c.fill();
        c.fillStyle = "#111";
        c.beginPath();
        c.arc(ex - 0.5, ey, 1.2, 0, 7);
        c.fill();
      };
      const sh = /Calmar/.test(S.name) ? "tent" : S.shape; // Tous les calmars dessinés en calmars
      if (S.name === "Murex lumineux") {
        iconShape(
          c,
          [
            [-12, 5],
            [-11, -1],
            [-15, -5],
            [-7, -5],
            [-7, -12],
            [-2, -8],
            [3, -11],
            [4, -5],
            [10, -6],
            [9, -1],
            [15, 5],
            [7, 6],
            [2, 11],
            [-6, 9],
          ],
          S.body,
          S.fin,
        );
        iconOval(c, -1, 1, 7.5, 6, "#c3a9eb", -0.3, S.fin);
        iconOval(c, -1, 1, 4, 3.3, S.body, -0.3);
        iconOval(c, -0.3, 0.2, 1.8, 1.25, S.fin);
      } else if (S.name === "Méduse-lanterne") {
        c.strokeStyle = S.fin;
        c.lineWidth = 1.35;
        c.lineCap = "round";
        for (let j = -2; j <= 2; j++) {
          c.beginPath();
          c.moveTo(j * 3, -1);
          c.quadraticCurveTo(j * 4 + 3, 5, j * 4, 11 + Math.sin(wig + j) * 2);
          c.stroke();
        }
        c.beginPath();
        c.moveTo(-13, -1);
        c.bezierCurveTo(-11, -15, 10, -15, 13, -1);
        c.quadraticCurveTo(0, 5, -13, -1);
        c.fillStyle = S.body;
        c.fill();
        c.strokeStyle = S.fin;
        c.stroke();
        iconOval(c, -4, -7, 3.6, 1.5, "rgba(240,255,252,.66)", -0.35);
      } else if (sh === "flat" && /Flétan/.test(S.name)) {
        drawFlatfish(c, S, wig);
      } else if (sh === "flat") {
        c.save();
        c.scale(0.78, 0.78);
        drawRay(c, S, wig);
        eye(-8, -3.2);
        eye(-8, 3.2);
        c.restore();
      } else if (sh === "flat-old") {
        // raie (ancien dessin)
        c.fillStyle = S.fin;
        c.beginPath();
        c.moveTo(6, 0);
        c.quadraticCurveTo(16, 1 + wig * 2, 22, 0);
        c.lineWidth = 1.6;
        c.strokeStyle = S.fin;
        c.stroke();
        const halibut = /Flétan/.test(S.name);
        c.fillStyle = S.body;
        c.beginPath();
        c.moveTo(-12, 0);
        c.quadraticCurveTo(-2, (halibut ? -8 : -16) - wig * 2, 8, 0);
        c.quadraticCurveTo(-2, (halibut ? 5 : 16) + wig * 2, -12, 0);
        c.fill();
        c.fillStyle = "rgba(255,255,255,.25)";
        c.beginPath();
        c.ellipse(-3, -3, 5, 2, 0, 0, 7);
        c.fill();
        eye(-7, -2);
        eye(-7, 2);
      } else if (sh === "tent") {
        // poulpe, calmar
        c.strokeStyle = S.fin;
        c.lineWidth = 2.4;
        c.lineCap = "round";
        for (let i = -2; i <= 2; i++) {
          c.beginPath();
          c.moveTo(4, i * 2.2);
          c.quadraticCurveTo(
            12,
            i * 3.5 + Math.sin(wig * 2 + i) * 3,
            20,
            i * 4.2 + Math.sin(wig * 3 + i) * 2,
          );
          c.stroke();
        }
        const squid = /Calmar/.test(S.name);
        c.fillStyle = S.body;
        c.beginPath();
        if (squid) {
          c.moveTo(-18, 0);
          c.quadraticCurveTo(-10, -10, 5, -4);
          c.quadraticCurveTo(10, 0, 5, 4);
          c.quadraticCurveTo(-10, 10, -18, 0);
          c.fill();
          c.beginPath();
          c.moveTo(-19, 0);
          c.lineTo(-12, -7.5);
          c.lineTo(-9, -3);
          c.lineTo(-9, 3);
          c.lineTo(-12, 7.5);
          c.closePath();
        } else c.ellipse(-3, 0, 10, 8, 0, 0, 7);
        c.fill();
        c.fillStyle = "rgba(255,255,255,.22)";
        c.beginPath();
        c.ellipse(-6, -3, 5, 2.2, 0, 0, 7);
        c.fill();
        eye(-2, -3);
        eye(-2, 3);
      } else if (sh === "shrimp") {
        c.save();
        c.translate(2, 0);
        c.scale(0.85, 0.85);
        drawShrimp(c, S, wig);
        c.restore();
      } else if (sh === "shrimp-old") {
        c.fillStyle = S.body;
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.ellipse(
            -8 + i * 4,
            Math.sin(i * 0.6) * 2 - (i > 2 ? (i - 2) * 1.5 : 0),
            4 - i * 0.4,
            4 - i * 0.3,
            0,
            0,
            7,
          );
          c.fill();
        }
        c.fillStyle = S.fin;
        c.beginPath();
        c.moveTo(9, -3);
        c.lineTo(14, -8 + wig);
        c.lineTo(14, 1 + wig);
        c.closePath();
        c.fill();
        c.strokeStyle = S.fin;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-11, -1);
        c.quadraticCurveTo(-18, -8, -22, -6);
        c.moveTo(-11, 1);
        c.quadraticCurveTo(-18, -3, -23, 0);
        c.stroke();
        eye(-9, -2);
      } else if (sh === "crab") {
        c.strokeStyle = S.fin;
        c.lineWidth = 2;
        c.lineCap = "round";
        for (let i = 0; i < 3; i++)
          [-1, 1].forEach((sd) => {
            c.beginPath();
            c.moveTo(-3 + i * 4, sd * 5);
            c.lineTo(-5 + i * 5, sd * (12 + Math.sin(wig * 3 + i) * 2));
            c.lineTo(-8 + i * 5, sd * 15);
            c.stroke();
          });
        [-1, 1].forEach((sd) => {
          c.beginPath();
          c.moveTo(-8, sd * 4);
          c.lineTo(-14, sd * 8);
          c.stroke();
          c.fillStyle = S.body;
          c.beginPath();
          c.ellipse(-17, sd * 9, 5, 3.5, sd * 0.5, 0, 7);
          c.fill();
        });
        c.fillStyle = S.body;
        c.beginPath();
        c.ellipse(0, 0, 11, 9, 0, 0, 7);
        c.fill();
        c.fillStyle = "rgba(255,255,255,.22)";
        c.beginPath();
        c.ellipse(-2, -3, 5, 2.5, 0, 0, 7);
        c.fill();
        eye(-9, -3);
        eye(-9, 3);
      } else if (sh === "long") {
        const bend = (i) => Math.sin(i * 0.78 + wig * 2) * 3.2;
        const points = Array.from({ length: 10 }, (_, i) => [-17 + i * 4, bend(i), 4.1 - i * 0.34]);
        const outline = points
          .map(([x, y, w]) => [x, y - w])
          .concat(
            points
              .slice()
              .reverse()
              .map(([x, y, w]) => [x, y + w]),
          );
        const body = c.createLinearGradient(0, -6, 0, 6);
        body.addColorStop(0, S.fin);
        body.addColorStop(0.46, S.body);
        body.addColorStop(1, "#a39c82");
        iconShape(c, outline, body, "rgba(21,36,43,.78)");
        c.strokeStyle = S.fin;
        c.lineWidth = 1.2;
        c.beginPath();
        for (const [i, [x, y, w]] of points.entries()) {
          if (i === 0) c.moveTo(x, y - w);
          else c.lineTo(x, y - w - 1);
        }
        c.stroke();
        iconOval(c, -15, bend(0) - 1, 1.45, 1.45, "#ffe0a6");
        iconOval(c, -15.2, bend(0) - 1, 0.76, 0.76, "#202834");
      } else drawFinfish(c, S, r, wig);
      if (S.spots) {
        c.fillStyle = S.spots;
        for (const [a, b2] of [
          [-6, -2],
          [-1, 2],
          [4, -1],
          [-3, -4],
          [2, 3],
        ]) {
          c.beginPath();
          c.arc(a, b2, 1.1, 0, 7);
          c.fill();
        }
      }
      if (S.rainbow) {
        const g = c.createLinearGradient(-12, 0, 10, 0);
        for (const [k, col] of [
          [0, "rgba(255,90,90,.45)"],
          [0.25, "rgba(255,210,80,.45)"],
          [0.5, "rgba(110,220,120,.45)"],
          [0.75, "rgba(90,160,255,.45)"],
          [1, "rgba(190,110,255,.45)"],
        ])
          g.addColorStop(k, col);
        c.fillStyle = g;
        c.fillRect(-12, -1.4, 22, 2.8);
      }
      c.restore();
    }

    // --- Expérience de pêche (séparée) ---
    const FISH_XP = { byRarity: [2, 4, 8, 15, 30], base: 30 };
    const fxpEl = document.getElementById("fxp"),
      flvlEl = document.getElementById("flvl");
    function gainFishXp(n) {
      partie.fxpVal += n;
      while (partie.fxpVal >= FISH_XP.base * partie.flevel) {
        partie.fxpVal -= FISH_XP.base * partie.flevel;
        partie.flevel++;
        flvlEl.textContent = "Pêche " + partie.flevel;
        victory("NIVEAU " + partie.flevel, "Pêche");
        levelParty();
        for (let p = 0; p < 24; p++) {
          const a = Math.random() * 7,
            v = 80 + Math.random() * 120;
          effects.push({
            x: rodTip.x,
            y: rodTip.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: 0.9,
            c: "95,224,200",
            r: 3,
          });
        }
      }
      fxpEl.style.width = (partie.fxpVal / (FISH_XP.base * partie.flevel)) * 100 + "%";
    }
    const ZONE_NAME = { H: "Hauts-fonds", L: "Eau libre", P: "Eau profonde" };
    function zoneAt(x, y) {
      if (inShallow(x, y)) return "H";
      if (isDeep(x, y)) return "P";
      return "L";
    }
    function habitat(S) {
      if (S.moon) return "Toutes les mers · pleine lune";
      if (S.wxs)
        return (
          (S.bs ? "Tropiques et mangrove" : "Toutes les mers") +
          " · " +
          (S.wxs === "orage" ? "pendant les orages" : "sous la pluie")
        );
      return (S.b || 0) > 0
        ? BIOME_NAME[S.b] + (S.local ? " · " + ZONE_NAME[S.zone] : "")
        : "Tropiques · " + ZONE_NAME[S.zone];
    }
    let perfStreak = 0;
    function spW(i) {
      const S = SPECIES[i];
      if (S.moon || (S.nightOnly && !isNight())) return 0;
      const fk = S.rar >= 2 || S.glow ? 1 + fear.v * 1.5 : 1;
      if (S.glow && auroreIci()) return spW0(i) * 2 * fk;
      return spW0(i) * fk;
    }
    function spW0(i) {
      const S = SPECIES[i];
      if (S.wxs === "rain" && !(isWet() && weatherState.k > 0.4)) return 0;
      if (S.wxs === "orage" && !(weatherState.cur === "orage" && weatherState.k > 0.4)) return 0;
      return RARITY[S.rar].w * (S.night ? (isNight() ? (S.nightOnly ? 1 : 3) : 0.35) : 1);
    }
    const FISH_ODDS = { open: [0.08, 0.025, 0.004], school: [0.1, 0.03, 0.005] };
    function fishingPool(zone, biome, featured = null) {
      const pool = [];
      for (let i = 0; i < SPECIES.length; i++) {
        const S = SPECIES[i],
          same = (S.b || 0) === biome;
        const habitatOK = same && (biome > 0 || S.zone === zone || S.rar < 2);
        if (!habitatOK && !S.anyB && !S.bs?.includes(biome) && i !== featured) continue;
        const weight =
          (spW(i) / RARITY[S.rar].w) *
          (S.zone !== "*" && S.zone !== zone ? 0.22 : 1) *
          (i === featured ? 5 : 1);
        if (weight > 0) pool.push({ id: i, tier: S.rar, weight });
      }
      return pool;
    }
    function fishingOdds(pool, school, luck = 1) {
      const base = school ? FISH_ODDS.school : FISH_ODDS.open;
      const factor = Math.max(1, Math.min(2, Number.isFinite(luck) ? luck : 1));
      return base.map((chance, i) => (pool.some((p) => p.tier === i + 2) ? chance * factor : 0));
    }
    function pickSpecies(
      zone,
      biome = 0,
      { school = false, featured = null, luck = 1, regular = false } = {},
    ) {
      const pool = fishingPool(zone, biome, featured);
      if (!pool.length) return 0;
      const odds = fishingOdds(pool, school, luck);
      let roll = Math.random(),
        tier = -1;
      for (let i = odds.length - 1; !regular && i >= 0; i--) {
        if (roll < odds[i]) {
          tier = i + 2;
          break;
        }
        roll -= odds[i];
      }
      const eligible = pool.filter((p) => (tier < 0 ? p.tier < 2 : p.tier === tier));
      const choices = eligible.length ? eligible : pool;
      const weight = (p) => p.weight * (p.tier === 0 ? 2 : 1);
      roll = Math.random() * choices.reduce((sum, p) => sum + weight(p), 0);
      for (const p of choices) {
        roll -= weight(p);
        if (roll <= 0) return p.id;
      }
      return choices[choices.length - 1].id;
    }
    function fishPos(animated = true) {
      const k = Math.min(1, fish.prog) * 0.82;
      let x = fish.cx + (rodTip.x - fish.cx) * k,
        y = fish.cy + (rodTip.y - fish.cy) * k;
      if (
        animated &&
        fish.mode === "reel" &&
        SPECIES[fish.sp].fight.kind === "zigzag" &&
        fish.sv?.surge > 0
      ) {
        const a = Math.atan2(rodTip.y - y, rodTip.x - x) + Math.PI / 2,
          o = Math.sin(gameTime * 9) * 22;
        x += Math.cos(a) * o;
        y += Math.sin(a) * o;
      }
      return { x, y };
    }
    function updateFish(dt) {
      const sp = foot.on ? 0 : Math.hypot(boat.vx, boat.vy);
      canFish = foot.on
        ? shoreFishOK()
        : fish.mode === "idle" && !partie.sinking && (sp < 10 || (!touch && sp < 45)); // On peut pêcher même si le courant fait dériver le bateau
      if (fish.mode !== "idle" && !touch && !partie.sinking && !foot.on) {
        const k = Math.pow(0.15, dt);
        boat.vx *= k;
        boat.vy *= k;
      } // le bateau se stabilise pendant la pêche
      if ((fish.mode === "aim" || fish.mode === "fly") && (partie.sinking || sp > 25)) fish.mode = "idle";
      recastBtn.hidden =
        paused ||
        partie.sinking ||
        fish.mode !== "idle" ||
        !canFish ||
        gameTime >= recastUntil ||
        !tune.hidden;
      if (partie.sinking) {
        recastUntil = 0;
        cancelFish(false);
        return;
      }
      updateWater(dt);
      if (fish.nibA > 0) fish.nibA -= dt;
      if (fish.mode === "fly") {
        fish.ft += dt;
        if (fish.ft >= 0.45) landCast();
      }
      if (fish.mode === "wait") {
        fish.t -= dt;
        if (fish.t <= 0 && fish.nib > 0) {
          fish.nib--;
          fish.nibA = 0.35;
          fish.t = 0.6 + Math.random() * 0.7;
          if (audioCtx) tone(520, 0.07, "sine", 0.05);
          for (let p = 0; p < 4; p++) {
            const a = Math.random() * 7;
            effects.push({
              x: fish.bx,
              y: fish.by,
              vx: Math.cos(a) * 30,
              vy: Math.sin(a) * 30,
              life: 0.35,
              c: "255,255,255",
              r: 2,
            });
          }
        } else if (fish.t <= 0) {
          // Touche spectaculaire
          fish.mode = "bite";
          fish.t = fish.biteWindow = manualBiteTime();
          fish.junk = !fish.school && fish.lockSp == null && Math.random() < 0.12;
          fish.odd = fish.junk && Math.random() < 0.35;
          const luck =
            (fish.luck || 1) *
            (gasAt(fish.bx, fish.by) ? 2 : 1) *
            (accHas("chance") ? 1.15 : 1) *
            outfitBonuses.luck *
            (fish.precise ? 1.15 : 1);
          const water = fish.school || { x: fish.bx, y: fish.by },
            L = fish.lieu;
          if (L) fish.junk = false;
          fish.sp =
            fish.lockSp ??
            pickSpecies(L?.k === "trou" ? "P" : zoneAt(water.x, water.y), biomeAt(water.x, water.y), {
              school: !!fish.school,
              featured: fish.school?.sp ?? null,
              // remous : espèces rares plus fréquentes ; trou bleu : grands fonds
              luck:
                luck * (fish.school?.rare ? 1.2 : 1) * (L?.k === "remous" ? 2 : L?.k === "trou" ? 1.5 : 1),
            });
          if (L) lieuPecheUtilise(L);
          fish.lockSp = null;
          fish.r = SPECIES[fish.sp].rar;
          shake = Math.max(shake, 0.08);
          SFX.touche();
          if (partie.outfit.float === CORK_FLOAT && audioCtx) tone(1020, 0.1, "triangle", 0.065);
          if (window.haptic) haptic("light");
          for (let p = 0; p < 16; p++) {
            const a = Math.random() * 7,
              v = 60 + Math.random() * 90;
            effects.push({
              x: fish.bx,
              y: fish.by,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              life: 0.6,
              c: "255,255,255",
              r: 3.2,
            });
          }
        }
      } else if (fish.mode === "bite") {
        fish.t -= dt;
        if (fish.t <= 0) hookFish();
      } else if (fish.mode === "reel") {
        const r = fish.r,
          F = SPECIES[fish.sp].fight,
          S = fish.sv,
          kind = F.kind;
        S.t += dt;
        advanceFishFight(S, F, r, dt);
        // zone verte : monte quand on appuie, retombe quand on lâche
        if (fish.hold) {
          S.v += 2.25 * dt;
          S.holdT += dt * (S.surge > 0 ? (kind === "plongée" ? 2.5 : kind === "endurance" ? 1.75 : 1.25) : 1);
        } else {
          S.v -= 1.9 * dt;
          S.holdT = Math.max(0, S.holdT - dt * (S.surge > 0 && kind === "plongée" ? 2.2 : 3.8));
        } // Barre moins nerveuse, tension plus lente
        // vagues par à-coups (plus fortes par gros temps) et dérive de la marée
        {
          const wet = isWet() || weatherState.cur === "storm" || weatherState.cur === "orage";
          const st =
            (weatherState.cur === "storm" || weatherState.cur === "orage"
              ? 1 + weatherState.k * 1.2
              : wet
                ? 1 + weatherState.k * 0.4
                : 1) * (wet && partie.outfit.cape === FISH_CAPE ? 2 / 3 : 1);
          S.wave -= dt;
          if (S.wave <= 0) {
            S.wave = 1.4 + Math.random() * 1.8;
            S.v +=
              (Math.random() < 0.5 ? -1 : 1) *
              (0.12 + Math.random() * 0.22) *
              st *
              (S.easy ? 0.5 : 1) *
              (!foot.on && partie.outrigger ? 0.45 : 1);
            S.waveFx = 0.4;
          }
          const td = Math.sign(tideLevel() - tideLevelAt(partie.dayT - 1));
          S.v += td * 0.22 * dt;
        }
        S.waveFx = Math.max(0, (S.waveFx || 0) - dt);
        if (S.holdT > 7.5) {
          const pp = fishPos();
          fish.bx = pp.x;
          fish.by = pp.y;
          if (audioCtx) {
            tone(900, 0.08, "square", 0.05);
            noise(0.2, 0.08, 2000);
          }
          shake = Math.max(shake, 0.2);
          popText(rodTip.x, rodTip.y - 34, "La ligne a cassé !", "255,150,120");
          cancelFish(true);
          return;
        }
        S.v = Math.max(-1.25, Math.min(1.25, S.v));
        S.pos += S.v * dt;
        if (S.pos < 0) {
          S.pos = 0;
          if (S.v < 0) S.v = -S.v * 0.32;
        }
        if (S.pos > 1 - S.Z) {
          S.pos = 1 - S.Z;
          if (S.v > 0) S.v = 0;
        }
        const inZ = S.fy >= S.pos - 0.01 && S.fy <= S.pos + S.Z + 0.01;
        if (S.t > S.grace) {
          S.scored += dt;
          if (inZ && S.holdT < 4.5) S.control += dt;
          S.miss = inZ ? 0 : S.miss + dt;
          if (S.miss > 0.2 || S.holdT >= 4.5) S.perfect = false;
        }
        // tempérament : tenace = combat plus long, timide = plus court mais se décroche s'il est perdu
        const carK = S.car === "tenace" ? 0.75 : S.car === "timide" ? 1.4 : 1;
        if (inZ) S.c += ((0.26 * carK) / (kind === "endurance" ? 1.3 : 1)) * dt;
        if (S.car === "timide" && S.t > S.grace && S.miss > 1.3) {
          const pp = fishPos();
          fish.bx = pp.x;
          fish.by = pp.y;
          popText(rodTip.x, rodTip.y - 34, "Le poisson timide s’est décroché", "200,225,240");
          cancelFish(true);
          return;
        }
        // furieux : il saute hors de l'eau ; si la zone verte le suit pendant tout le saut, la prise sera plus belle
        if (S.car === "furieux") {
          if (S.saut > 0) {
            S.saut -= dt;
            if (!inZ) S.sautOk = false;
            if (S.saut <= 0) {
              if (S.sautOk) {
                S.control += 1;
                S.scored += 0.5;
                popText(rodTip.x, rodTip.y - 52, "Bien tenu !", "255,225,146");
              }
              S.sautT = 3.5 + Math.random() * 2.5;
            }
          } else if ((S.sautT -= dt) <= 0) {
            S.saut = 0.9;
            S.sautOk = true;
            S.ty = S.fy < 0.5 ? Math.min(0.95, S.fy + 0.35) : Math.max(0.05, S.fy - 0.35);
            S.k = 5;
            S.surge = 0.5;
            const pp = fishPos();
            splashAt(pp.x, pp.y, 16, 1.2);
            popText(pp.x, pp.y - 24, "Il saute !", "255,160,120");
          }
        }
        // prédateur : un aileron fonce vers la prise ; il faut la remonter avant qu'il l'atteigne
        if (S.pred) {
          const Pd = S.pred;
          if (Pd.dans > 0) {
            if ((Pd.dans -= dt) <= 0) {
              Pd.dur = Math.max(4, 2.5 + ((1 - S.c) / 0.26) * 1.7);
              popText(rodTip.x, rodTip.y - 60, "Un prédateur fonce sur ta prise !", "255,140,120");
              if (audioCtx) tone(180, 0.4, "sawtooth", 0.05, 0, -60);
              if (window.haptic) haptic("medium");
            }
          } else if ((Pd.t += dt) >= Pd.dur && S.c < 1) {
            const pp = fishPos();
            fish.bx = pp.x;
            fish.by = pp.y;
            splashAt(pp.x, pp.y, 24, 1.4);
            shake = Math.max(shake, 0.18);
            popText(rodTip.x, rodTip.y - 34, "Un prédateur a volé ta prise !", "255,150,120");
            cancelFish(true);
            return;
          }
        } else if (S.t > S.grace) S.c -= (S.easy ? 0.08 : 0.12 + r * 0.018) * dt;
        S.c = Math.min(1, S.c);
        fish.prog = S.c;
        fish.ten = Math.max(0, Math.min(1, (S.holdT - 3) / 4.5));
        if (!inZ && Math.random() < dt * 10) {
          const pp = fishPos();
          splashAt(pp.x + (Math.random() - 0.5) * 16, pp.y + (Math.random() - 0.5) * 16, 3, 0.7);
        }
        if (Math.random() < dt * 6) {
          const pp = fishPos();
          ripples.push({ x: pp.x, y: pp.y, r: 4, life: 0.8, max: 16 });
        }
        // coffre au trésor
        if (S.chestAt > 0 && S.t >= S.chestAt && !S.chest) {
          S.chest = { y: 0.1 + Math.random() * 0.8, p: 0, got: false };
          if (audioCtx) tone(880, 0.12, "triangle", 0.05);
        }
        if (S.chest && !S.chest.got) {
          const C = S.chest,
            inC = C.y >= S.pos && C.y <= S.pos + S.Z;
          C.p = Math.max(0, Math.min(1, C.p + (inC ? 0.55 : -0.15) * dt));
          if (C.p >= 1) {
            C.got = true;
            if (audioCtx) {
              [988, 1319].forEach((f, i) => tone(f, 0.15, "triangle", 0.06, i * 0.08));
            }
          }
        }
        if (S.c <= 0) {
          const pp = fishPos();
          fish.bx = pp.x;
          fish.by = pp.y;
          if (audioCtx) {
            tone(300, 0.2, "sine", 0.05, 0, -150);
          }
          popText(rodTip.x, rodTip.y - 34, "Le poisson s’est échappé", "200,225,240");
          cancelFish(true);
        } else if (S.c >= 1) {
          const pp = fishPos();
          fish.bx = pp.x;
          fish.by = pp.y;
          fish.perfect = S.perfect;
          fish.quality = catchQuality(S);
          if (fish.lieu?.k === "source") fish.quality = Math.min(2, fish.quality + 1); // sources chaudes
          if (!fish.junk && fish.quality === 2 && catchQuality(S, false) === 1) fish.pearlFlashAt = gameTime;
          if (S.chest && S.chest.got) {
            const g = Math.round((20 + Math.random() * 40) * (1 + r * 0.3));
            partie.gold += g;
            popText(rodTip.x, rodTip.y - 48, "Trésor : +" + g + " or", "255,215,94");
            if (Math.random() < 0.3) lootRes(rodTip.x, rodTip.y - 62, "r:perle", 1);
            else if (Math.random() < 0.45) lootRes(rodTip.x, rodTip.y - 62, "r:fer", 2);
          }
          if (S.perfect) {
            const g = 10 + 15 * r;
            partie.gold += g;
            popText(rodTip.x, rodTip.y - 76, "Prise parfaite : +" + g + " or", "255,215,94");
          }
          if (S.pred && S.pred.dans <= 0)
            popText(rodTip.x, rodTip.y - 90, "Prise sauvée du prédateur !", "189,242,211");
          fish.mode = "jump";
          fish.jt = 0;
          fish.hold = false;
          if (audioCtx) {
            noise(0.22, 0.095, 1050);
            tone(280, 0.18, "triangle", 0.065, 0, 460);
          }
          splashAt(fish.bx, fish.by, 22, 1.3);
          for (let p = 0; p < 14; p++) {
            const a = Math.random() * 7,
              v = 50 + Math.random() * 100;
            effects.push({
              x: fish.bx,
              y: fish.by,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              life: 0.6,
              c: "255,255,255",
              r: 3,
            });
          }
        }
      } else if (fish.mode === "jump") {
        const pj = fish.jt / 0.8;
        fish.jt += dt * (pj > 0.3 && pj < 0.62 ? 0.62 : 1);
        if (fish.jt >= 0.8) {
          if (fish.junk) {
            fish.junk = false;
            splashAt(rodTip.x, rodTip.y, 10, 1);
            if (fish.odd) {
              fish.odd = false;
              oddCatch();
            } else lootRes(rodTip.x, rodTip.y - 20, "r:bois", 1 + Math.floor(Math.random() * 3));
            SFX.plouf();
            fish.mode = "idle";
            return;
          }
          if (fish.r >= 3) parrotSay("rare", true);
          const R = RARITY[fish.r];
          shockT = 0.6;
          shockC = R.c;
          flashT = 0.35 + fish.r * 0.08;
          flashC = R.c;
          if (fish.r >= 3) shake = Math.max(shake, 0.15 + fish.r * 0.06);
          splashAt(rodTip.x, rodTip.y, 14, 1);
          for (let p = 0; p < 16 + fish.r * 6; p++) {
            const a = Math.random() * 7,
              v = 60 + Math.random() * 120;
            effects.push({
              x: rodTip.x,
              y: rodTip.y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              life: 0.8,
              c: R.c,
              r: 3,
            });
          }
          if (fish.perfect) {
            for (let p = 0; p < 36; p++) {
              const a = (p / 36) * Math.PI * 2;
              effects.push({
                x: rodTip.x,
                y: rodTip.y,
                vx: Math.cos(a) * 200,
                vy: Math.sin(a) * 200,
                life: 0.7,
                c: "255,215,94",
                r: 3.5,
              });
            }
            SFX.parfait();
          }
          if (!fish.junk) SFX.prise();
          {
            const school = fish.school;
            const c = showCatch(fish.sp, fish.perfect, fish.quality);
            fish.school = null;
            const stored = addFish(fish.sp, c.cm, c.kg, c.trophy, fish.quality);
            if (stored && fish.r === 4) grantLegendaryRod();
            if (school?.stock > 0 && (!school.wreck || stored)) {
              school.stock--;
              if (!school.stock && !school.wreck) school.life = Math.min(school.life, 1.5);
              if (school.wreck) saveGame();
            }
            noteCatch(rodTip.x, rodTip.y);
            recastUntil = gameTime + 5;
            if (stored && rumorCatch()) {
              const it = partie.inventory[partie.inventory.length - 1];
              if (it && it.id[0] === "f") {
                it.gold = true;
                victory("POISSON DORÉ", "Prix ×5");
              }
            }
          }
          gainFishXp(Math.round(FISH_XP.byRarity[fish.r] * (fish.perfect ? 1.5 : 1)));
          fish.mode = "idle";
        }
      }
    }
    // aileron du prédateur qui fonce vers la prise, à la surface
    function drawPredateur(ox, oy) {
      const S = fish.sv;
      if (fish.mode !== "reel" || !S?.pred || S.pred.dans > 0) return;
      const pp = fishPos(),
        u = Math.min(1, S.pred.t / S.pred.dur),
        d = 220 * (1 - u) + 10,
        a = S.pred.a,
        X = pp.x + Math.cos(a) * d + ox,
        Y = pp.y + Math.sin(a) * d * 0.6 + oy,
        dir = Math.cos(a) > 0 ? -1 : 1;
      ctx.save();
      ctx.strokeStyle = "rgba(240,250,255,.6)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(X - dir * 4, Y + 2);
      ctx.quadraticCurveTo(X - dir * 18, Y + 5, X - dir * 32, Y + 3);
      ctx.stroke();
      ctx.fillStyle = "#3c4e5a";
      ctx.beginPath();
      ctx.moveTo(X - dir * 9, Y + 2);
      ctx.quadraticCurveTo(X - dir * 4, Y - 14, X + dir * 8, Y - 17);
      ctx.quadraticCurveTo(X + dir * 4, Y - 6, X + dir * 7, Y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    function drawFishWorld(ox, oy) {
      drawPredateur(ox, oy);
      if (fish.mode === "idle") return;
      const rod = fishingRodPose(ox, oy);
      const tipX = rod.tx,
        tipY = rod.ty;
      if (fish.mode === "aim") {
        const X0 = tipX,
          Y0 = tipY,
          X = fish.ax + ox,
          Y = fish.ay + oy;
        ctx.save();
        ctx.globalAlpha = fish.aiming ? 0.95 : 0.55 + Math.sin(gameTime * 4) * 0.2;
        ctx.setLineDash([5, 7]);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(X0, Y0);
        ctx.quadraticCurveTo((X0 + X) / 2, (Y0 + Y) / 2 - 30, X, Y);
        ctx.stroke();
        ctx.setLineDash([]);
        const target = castWaterTarget(fish.ax, fish.ay);
        ctx.strokeStyle = target?.distance <= 26 ? "#b5ffd1" : target ? "#ffe7a2" : "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(X, Y, 12, 0, 7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(X, Y, 3, 0, 7);
        ctx.fillStyle = "#fff";
        ctx.fill();
        if (!fish.aiming) {
          ctx.globalAlpha = 1;
          ctx.font = "800 13px Nunito, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.lineWidth = 4;
          ctx.strokeStyle = "rgba(6,40,56,.9)";
          ctx.strokeText("Glisse pour viser, lâche pour lancer", X0, Y0 + 52);
          ctx.fillText("Glisse pour viser, lâche pour lancer", X0, Y0 + 52);
        }
        ctx.restore();
        return;
      }
      const X = fish.bx + ox,
        Y = fish.by + oy;
      if (fish.mode === "fly") {
        const p = Math.min(1, fish.ft / 0.45),
          x = fish.fx0 + (fish.bx - fish.fx0) * p + ox,
          y = fish.fy0 + (fish.by - fish.fy0) * p + oy,
          h = Math.sin(Math.PI * p) * 55;
        ctx.strokeStyle = "rgba(255,255,255,.75)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.quadraticCurveTo((tipX + x) / 2, (tipY + y - h) / 2 - 20, x, y - h);
        ctx.stroke();
        ctx.fillStyle = "rgba(0,40,60,.25)";
        ctx.beginPath();
        ctx.ellipse(x, y, 5, 3, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(x, y - h, 5.5, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#e04a3c";
        ctx.beginPath();
        ctx.arc(x, y - h, 5.5, Math.PI, 0);
        ctx.fill();
        return;
      }
      if (fish.mode === "jump") {
        const p = fish.jt / 0.8,
          fxp = fish.bx + (rodTip.x - fish.bx) * p + ox,
          fyp = fish.by + (rodTip.y - fish.by) * p + oy,
          h = Math.sin(Math.PI * p) * 70;
        ctx.fillStyle = "rgba(0,40,60,.25)";
        ctx.beginPath();
        ctx.ellipse(fxp, fyp, 14 * (1 - Math.sin(Math.PI * p) * 0.4), 6, 0, 0, 7);
        ctx.fill();
        if (Math.random() < 0.6)
          effects.push({
            x: fxp - ox,
            y: fyp - oy - h,
            vx: (Math.random() - 0.5) * 30,
            vy: (Math.random() - 0.5) * 30,
            life: 0.5,
            c: RARITY[fish.r].c,
            r: 2.5,
          });
        if (fish.junk && fish.odd) {
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(fxp, fyp - h, 7, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#7a5530";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = "#7a5530";
          ctx.font = "900 10px Nunito, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("?", fxp, fyp - h + 0.5);
        } else if (fish.junk) drawResIcon(ctx, fxp, fyp - h, 1.3, "r:bois");
        else {
          ctx.save();
          ctx.translate(fxp, fyp - h);
          ctx.scale(rodTip.x > fish.bx ? -1 : 1, 1);
          ctx.rotate((p - 0.5) * 0.65);
          drawSpecies(ctx, 0, 0, 1.2 + Math.sin(Math.PI * p) * 0.7, fish.sp, Math.sin(gameTime * 30));
          ctx.restore();
        }
        return;
      }
      const reel = fish.mode === "reel",
        bite = fish.mode === "bite";
      let PX = X,
        PY = Y;
      if (reel) {
        const pp = fishPos(),
          fight = fish.sv?.surge > 0;
        PX = pp.x + ox;
        PY = pp.y + oy;
        // Ombre du poisson : s'agite quand il se débat
        const sw = fight ? Math.sin(gameTime * 26) * 0.7 : Math.sin(gameTime * 6) * 0.25,
          dir = Math.atan2(PY - tipY, PX - tipX);
        ctx.save();
        ctx.translate(PX + Math.cos(dir) * 14, PY + Math.sin(dir) * 14);
        ctx.rotate(dir + sw);
        ctx.fillStyle = `rgba(5,35,60,${SPECIES[fish.sp].fight.kind === "plongée" && fight ? 0.15 : 0.45})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 7, 0, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(22, -7 + Math.sin(gameTime * 20) * 3);
        ctx.lineTo(22, 7 + Math.sin(gameTime * 20) * 3);
        ctx.fill();
        ctx.restore();
        if (fight) {
          ctx.strokeStyle = "rgba(255,255,255,.45)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(PX, PY, 12 + ((gameTime * 4) % 1) * 16, 0, 7);
          ctx.stroke();
        }
      }
      // Ligne : blanche, puis orange, puis rouge avec la tension
      const warning = reel && partie.outfit.rod === CURRENT_ROD ? fish.sv?.warn || 0 : 0;
      if (warning > 0) {
        const phase = 1 - warning / (fish.sv.warnWindow || 0.16);
        ctx.save();
        ctx.strokeStyle = "rgba(255,213,122," + (0.85 - phase * 0.5) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(PX, PY, 13 + phase * 22, 8 + phase * 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const ten = reel ? fish.ten : 0;
      const lc =
        warning > 0 ? "255,213,122" : ten < 0.5 ? "255,255,255" : ten < 0.75 ? "255,170,60" : "240,60,45";
      const trem = reel ? Math.sin(gameTime * 45) * (1 + ten * 3) : 0,
        sag = reel ? (1 - ten) * 14 : 10;
      ctx.strokeStyle = `rgba(${lc},${reel ? 0.95 : 0.7})`;
      ctx.lineWidth = reel ? 1.4 + ten * 1.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo((tipX + PX) / 2 + trem, (tipY + PY) / 2 + sag + trem, PX, PY);
      ctx.stroke();
      // Bouchon
      const elapsed = (fish.biteWindow || FISH_BITE_TIME) - fish.t,
        carved = partie.outfit.float === CORK_FLOAT;
      const dunk = bite
          ? Math.min(1, elapsed / (carved ? 0.075 : 0.16))
          : fish.nibA > 0
            ? Math.sin(((0.35 - fish.nibA) / 0.35) * Math.PI) * 0.45
            : 0,
        jit = reel ? Math.sin(gameTime * 25) * (1 + ten * 2) : 0;
      ctx.strokeStyle = "rgba(255,255,255,.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(PX, PY, 11 + ((gameTime * 1.5) % 1) * 14, 0, 7);
      ctx.stroke();
      ctx.globalAlpha = 1 - dunk * 0.7;
      const BR = 8.5 * (1 - dunk * 0.4);
      ctx.fillStyle = "rgba(0,30,50,.3)";
      ctx.beginPath();
      ctx.ellipse(PX + jit + 2, PY + 3, BR, BR * 0.6, 0, 0, 7);
      ctx.fill();
      if (carved) drawCarvedFloat(ctx, PX + jit, PY, BR, dunk);
      else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(PX + jit, PY, BR, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#e04a3c";
        ctx.beginPath();
        ctx.arc(PX + jit, PY, BR, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = "#5a1a10";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(PX + jit, PY, BR, 0, 7);
        ctx.stroke();
        ctx.fillStyle = "#3a2a1a";
        ctx.fillRect(PX + jit - 1, PY - BR - 4, 2, 4);
      }
      ctx.globalAlpha = 1;

      // Gros « ! »
      if (bite) {
        const k = 1 + Math.sin(elapsed * 20) * (carved ? 0.24 : 0.15);
        ctx.save();
        ctx.translate(X, Y - 34);
        ctx.scale(k, k);
        ctx.font = "900 38px Nunito, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 6;
        ctx.strokeStyle = "#0b3a5a";
        ctx.strokeText("!", 0, 0);
        ctx.fillStyle = "#ffd75e";
        ctx.fillText("!", 0, 0);
        ctx.restore();
      }
    }
    let tutoSeen = false;
    try {
      tutoSeen = lab08LocalStorage.getItem(progressKey("mer-tuto-peche")) === "1";
    } catch (e) {
      softErr(e);
    }
    let tutoNow = false;
    function drawHand(x, y) {
      // Doigt qui appuie, avec ondes, et flèche vers le haut
      const ph = (gameTime * 1.2) % 1,
        press = ph < 0.5;
      ctx.save();
      ctx.translate(x, y + (press ? 4 : 0));
      if (press) {
        ctx.strokeStyle = `rgba(255,255,255,${0.8 - ph * 1.4})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -34, 10 + ph * 40, 0, 7);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffe2c6";
      ctx.strokeStyle = "#8a5a3a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-11, -40, 22, 58, 11);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-30, 4, 60, 46, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.beginPath();
      ctx.roundRect(-6, -36, 12, 10, 5);
      ctx.fill();
      ctx.restore();
    }
    let dim = 0;
    function svZone() {
      return Math.min(
        0.66 + Math.min(0.06, outfitBonuses.zone),
        outfitBonuses.zone +
          (accHas("hamecon") ? 0.064 : 0) +
          0.25 +
          activeFishingRod().zone +
          Math.min(0.08, (partie.flevel - 1) * 0.008) +
          (buffs.fish > 0 ? 0.08 : 0),
      );
    }
    const CATCH_QUALITY = [
      { name: "Normale", price: 1 },
      { name: "Argent", price: 1.2 },
      { name: "Or", price: 1.45 },
    ];
    function catchQuality(S, pearl = partie.outfit.amulet === PEARL_AMULET) {
      const ratio = S.scored > 0 ? S.control / S.scored : 0;
      return ratio >= (pearl ? 0.82 : 0.89) ? 2 : ratio >= (pearl ? 0.6 : 0.68) ? 1 : 0;
    }
    function qualityOf(value) {
      return (Number.isInteger(value) && CATCH_QUALITY[value]) || CATCH_QUALITY[0];
    }
    function startSV() {
      const easy = partie.flevel <= 2 && fish.r === 0,
        fy = 0.34 + Math.random() * 0.32,
        Z = Math.min(0.72, svZone() + (easy ? 0.02 : 0));
      fish.sv = {
        easy,
        grace: easy ? 1.25 : 0.72,
        holdT: 0,
        wave: easy ? 2.4 : 1.2,
        waveFx: 0,
        fy,
        ty: fy,
        k: 2,
        next: easy ? 1.15 : 0.85,
        pos: Math.max(0, Math.min(1 - Z, fy - Z / 2)),
        v: 0,
        Z,
        c: easy ? 0.33 : 0.25,
        t: 0,
        perfect: true,
        scored: 0,
        control: 0,
        miss: 0,
        warn: 0,
        pending: null,
        surge: 0,
        chest: null,
        chestAt: Math.random() < 0.18 ? 1 + Math.random() * 2 : 0,
        // tempérament du poisson (affiché dès la touche) et prédateur qui peut venir voler la prise
        car: easy || fish.junk ? null : ["ruse", "furieux", "timide", "tenace"][(Math.random() * 4) | 0],
        sautT: 3 + Math.random() * 2,
        saut: 0,
        sautOk: true,
        pred:
          !easy && !fish.junk && Math.random() * REGLAGES.peche.predateurUnSur < 1
            ? { dans: 1.5 + Math.random() * 2, t: 0, dur: 0, a: Math.random() * 7 }
            : null,
      };
      fish.kgK = fish.sv.car === "tenace" ? 1.25 : 1;
      if (fish.lieu?.k === "epave") fish.kgK *= 1.3;
      if (fish.sv.car)
        popText(fish.bx, fish.by - 34, CARACTERES[fish.sv.car].nom, CARACTERES[fish.sv.car].col);
    }
    const CARACTERES = {
      ruse: { nom: "Rusé", col: "190,220,255", aide: "Il fait des feintes" },
      furieux: { nom: "Furieux", col: "255,160,120", aide: "Il saute : tiens bon pendant le saut" },
      timide: { nom: "Timide", col: "200,240,200", aide: "Il se décroche si tu le perds" },
      tenace: { nom: "Tenace", col: "255,215,140", aide: "Combat long · plus lourd" },
    };
    function advanceFishFight(S, F, rarity, dt) {
      if (dt <= 0) return;
      S.surge = Math.max(0, S.surge - dt);
      if (S.pending) {
        S.warn = Math.max(0, S.warn - dt);
        if (S.warn <= 0) {
          const P = S.pending;
          S.ty = P.y;
          S.k = P.speed;
          S.surge = P.duration;
          S.next = P.rest;
          S.pending = null;
          if (P.ring) S.ringFlashAt = S.t;
          const pp = fishPos();
          splashAt(pp.x, pp.y, 7, 0.8);
        }
      } else if ((S.next -= dt) <= 0) {
        const kind = F.kind,
          style = FISH_PROFILE[fish.sp][4],
          rhythm = SPECIES[fish.sp].rhythm;
        const strength = Math.min(1.32, 0.55 + rarity * 0.13 + (F.str || 1) * 0.17) * (S.easy ? 0.67 : 1);
        const lead = F.len || 0.8,
          pace = F.every || 1;
        let step = (0.14 + Math.random() * 0.18) * strength,
          speed = 2.5,
          duration = 0.42,
          rest = 0.75 + pace * 0.5;
        let sign = Math.random() < 0.5 ? -1 : 1;
        if (kind === "plongée") {
          sign = S.fy > 0.64 ? -1 : 1;
          step *= 1.55;
          speed = 4.7;
          duration = 0.62;
        } else if (kind === "zigzag") {
          sign = S.zz = -(S.zz || 1);
          step *= 1.2;
          speed = 4.1;
          rest = 0.5 + pace * 0.46;
          duration = 0.52;
        } else if (kind === "secousses") {
          step *= style === "silver" ? 0.72 : 1.04;
          speed = 5.8;
          rest = 0.36 + pace * 0.52;
          duration = 0.27;
        } else if (kind === "endurance" || style === "tuna") {
          step *= 1.55;
          speed = 3.5;
          rest = 0.72 + pace * 0.52;
          duration = Math.min(1.05, 0.65 + lead * 0.22);
        }
        if (rhythm === "bar") {
          S.beat = ((S.beat ?? -1) + 1) % 3;
          step = (S.beat === 2 ? 0.1 : 0.29) * strength;
          speed = 5;
          duration = 0.27;
          rest = S.beat === 2 ? 1.05 : 0.17;
        } else if (rhythm === "raie") {
          step = 0.44 * strength;
          speed = 4.5;
          duration = 0.68;
          rest = 1.35;
          sign = S.fy > 0.55 ? -1 : 1;
        } else if (rhythm === "thon") {
          step = 0.37 * strength;
          speed = 1.95;
          duration = 1.24;
          rest = 1.15;
        }
        if ((S.fy > 0.81 && sign > 0) || (S.fy < 0.19 && sign < 0)) sign = -sign;
        const ringSlows =
          equippedRelic(CAPTAIN_RING) &&
          (rarity === 4 || kind === "secousses" || kind === "zigzag" || kind === "plongée");
        const P = {
          y: Math.max(0.035, Math.min(0.965, S.fy + step * sign)),
          speed: speed * (S.easy ? 0.73 : 1) * (ringSlows ? 0.85 : 1),
          ring: ringSlows,
          duration,
          rest: duration + rest,
        };
        // rusé : une fois sur trois, il part d'abord du mauvais côté avant son vrai départ
        if (S.car === "ruse" && Math.random() < 0.35) {
          S.ty = Math.max(0.03, Math.min(0.97, S.fy - (P.y - S.fy) * 0.6));
          S.k = 7;
          S.surge = 0.2;
          S.pending = P;
          S.warn = 0.32;
          S.warnWindow = 0;
        } else if (step > 0.2 && !S.easy && partie.outfit.rod === CURRENT_ROD) {
          S.pending = P;
          S.warn = 0.25;
          S.warnWindow = S.warn;
          S.ty = S.fy;
          if (audioCtx) {
            noise(0.14, 0.035, kind === "plongée" ? 820 : kind === "endurance" ? 1600 : 2900);
            tone(420, 0.16, "triangle", 0.028, 0, 220);
          }
        } else {
          S.ty = P.y;
          S.k = P.speed;
          S.surge = P.duration;
          S.next = P.rest;
          if (P.ring) S.ringFlashAt = S.t;
        }
      }
      S.fy = Math.max(0, Math.min(1, S.fy + (S.ty - S.fy) * Math.min(1, dt * S.k)));
    }
    function drawFishBar(R0, CX, CY) {
      if (!fish.sv) return;
      const S = fish.sv;
      const innerEdge = Math.max(1, R0 - 11);
      const ang = (v) => Math.PI + v * Math.PI,
        P = (v, r) => [CX + Math.cos(ang(v)) * r, CY + Math.sin(ang(v)) * r];
      const inZ = S.fy >= S.pos - 0.01 && S.fy <= S.pos + S.Z + 0.01;
      ctx.save();
      // tempérament du poisson et course du prédateur, au-dessus de la jauge
      {
        ctx.textAlign = "center";
        ctx.font = "800 13px Nunito, system-ui, sans-serif";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(6,40,56,.9)";
        let ly = CY - R0 - 44;
        if (S.car) {
          const C = CARACTERES[S.car],
            txt = C.nom + " · " + C.aide;
          ctx.fillStyle = `rgb(${C.col})`;
          ctx.strokeText(txt, CX, ly);
          ctx.fillText(txt, CX, ly);
          ly -= 18;
        }
        if (S.pred && S.pred.dans <= 0) {
          const u = Math.min(1, S.pred.t / S.pred.dur),
            w = 120;
          ctx.fillStyle = "rgba(6,40,56,.75)";
          ctx.fillRect(CX - w / 2, ly - 6, w, 8);
          ctx.fillStyle = "#ff7a6a";
          ctx.fillRect(CX - w / 2, ly - 6, w * u, 8);
          // petit aileron qui avance sur la barre
          const fx = CX - w / 2 + w * u;
          ctx.fillStyle = "#3c4e5a";
          ctx.beginPath();
          ctx.moveTo(fx - 6, ly + 2);
          ctx.quadraticCurveTo(fx - 2, ly - 12, fx + 6, ly - 14);
          ctx.lineTo(fx + 4, ly + 2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#ffb4a8";
          ctx.strokeText("Prédateur !", CX, ly - 14);
          ctx.fillText("Prédateur !", CX, ly - 14);
        }
      }
      ctx.lineCap = "butt";
      // piste : bande d'eau sombre avec liseré d'écume
      ctx.strokeStyle = "rgba(4,24,36,.55)";
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.arc(CX, CY + 3, R0, Math.PI, 0);
      ctx.stroke();
      const g = ctx.createLinearGradient(CX - R0, 0, CX + R0, 0);
      g.addColorStop(0, "rgba(30,110,140,.9)");
      g.addColorStop(0.5, "rgba(50,150,175,.9)");
      g.addColorStop(1, "rgba(30,110,140,.9)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(CX, CY, R0, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = "rgba(235,250,255,.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(CX, CY, R0 + 11, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(CX, CY, innerEdge, Math.PI, 0);
      ctx.stroke();
      // petites vagues qui défilent dans la piste
      ctx.strokeStyle = `rgba(255,255,255,${0.25 + S.waveFx})`;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 7; i++) {
        const v = (i / 7 + gameTime * 0.12) % 1,
          [x, y] = P(v, R0 + Math.sin(gameTime * 3 + i) * 3);
        ctx.beginPath();
        ctx.arc(x, y, 3, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      // zone verte
      ctx.strokeStyle = inZ ? "rgba(120,230,120,.85)" : "rgba(120,210,120,.55)";
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.arc(CX, CY, R0, ang(S.pos), ang(S.pos + S.Z));
      ctx.stroke();
      ctx.strokeStyle = inZ ? "#e0ffd0" : "#9ad890";
      ctx.lineWidth = 2;
      for (const v of [S.pos, S.pos + S.Z]) {
        const [x1, y1] = P(v, innerEdge),
          [x2, y2] = P(v, R0 + 11);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
