

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= CALE (inventaire) =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :

  let FL_NOISE = null;

  let arrowLight = null;
  partie.fieldGearOwned = new Set(["bow"]);
  const STARTING_ARROWS = 16,
    DECK_BLADE_CAPACITY = 40;
  partie.deckBladeWear = DECK_BLADE_CAPACITY;
  let whaleReleaseAt = -Infinity;

  let outfitBonuses = { zone: 0, luck: 1, walk: 1 };
  let invMove = false;

  let fullMsgT = 0;
  let invSel = -1;
  const {
    INVENTORY_LIMITS,
    spOf,
    itemInfo,
    addFish,
    fishPrice,
    showGold,
    playShanty,
    stopShanty,
    crew,
    updateCrew,
    crewHold,
    drawCrew,
    DOCK_ZONE,
    drawDockZone,
    docked,
    sellCoins,
    addItem,
    holdFull,

    addArrowLight,
    combatTint,
    syncFieldAttack,
    arcStrike,
    drawArcStrikes,
    impactElement,
    drawElementStatus,
    elementalMobility,
    burnDamage,
    MINE_BLADE_REWARDS,
    restoreBladeRewards,
    grantBlade,
    MINE_GEAR_REWARDS,
    restoreMineGear,
    grantMineGear,

    wearDeckBlade,
    deckBladeStatus,
    restoreFieldGear,
    weaponModel,
    landCombatModel,
    weaponCanShoot,
    spendWeaponAmmo,
    fieldGearThumb,
    drawFieldAccessory,
    equippedItem,
    CAPTAIN_RING,
    MANGROVE_BOOTS,
    WATCH_BROOCH,
    CURRENT_ROD,
    CORK_FLOAT,
    FISH_BOOTS,
    FISH_HAT,
    FISH_CAPE,
    PEARL_AMULET,
    FISHING_SET,
    MAGIC_GEAR,
    foundRelics,
    equippedRelic,
    discoverRelic,
    grantLegendaryRod,
    restoreRelics,
    setOutfit,
    RES_STACK,
    cargoSlots,
    baseShape,
    packInv,
    invRoom,
    invStacksFit,
    invPush,
    cellsUsed,
    invRepack,
    invRotate,

    SELL_ORDER,
    FIRE,
    COOKED_DISHES,
    buffs,
    oven,
    OVEN_COST,
    PIER,
    PIER_COST,
    RAGOUT,
    resCount,
    addRes,
    spaceFor,
    removeRes,
    floatTxt,
    popText,
    LOOTFLY,
    lootRes,
    flyLoot,
    bagBump,
    firstGot,
    drawFirstStars,
    iconShape,
    iconOval,
    drawResIcon,
    sayFull,
    drawChestIcon,
    playerEffect,
    itemEffect,
    renderEffect,
    gearEffect,
    invEl,
    darker,
    drawToolGlyph,
    renderInv,
    sacEtat,
    characterPanel,
    openCharacter,
    renderCharacter,
    openInv,
  } = (() => {
    const INVENTORY_LIMITS = { slots: 10, stack: 10 }; // slots s'agrandit à la boutique
    // [{id:'f0'|'c3', n, cm?, kg?, trophy?}]
    function spOf(id) {
      return id[1] === ":" ? +id.slice(2) : +id[1];
    }
    function itemInfo(id) {
      if (id === "m:carte") return { name: "Carte au trésor", r: 2, kind: "m" };
      if (id[0] === "r")
        return {
          name: RESOURCES[id]?.name || id,
          r: MAGIC_GEAR[id]?.relic ? 3 : MAGIC_GEAR[id] ? 2 : 0,
          kind: "r",
        };
      if (id[0] === "f") {
        const sp = spOf(id);
        return { name: SPECIES[sp].name, r: SPECIES[sp].rar, sp, kind: "f" };
      }
      const r = +id[1];
      return { name: "Coffre " + RARITY[r].name.toLowerCase(), r, kind: "c" };
    }

    function addFish(r, cm, kg, trophy, quality = 0) {
      if (!invRoom([baseShape("f:" + r)])) return false;
      const dz = foot.on ? 0 : +dangerK(rodTip.x, rodTip.y).toFixed(2);
      const order = matchingFishOrder(r);
      invPush({
        id: "f:" + r,
        n: 1,
        cm,
        kg,
        trophy: !!trophy,
        dz,
        quality,
        ...(order == null ? {} : { order }),
      });
      return true;
    }
    // Prix : base selon la rareté, augmente avec le poids, +50 % pour un trophée
    const PRICE = { base: REGLAGES.progression.prixPoissons };
    function maxKg(sp) {
      const S = SPECIES[sp];
      return ((S.dens * S.size[1] ** 3) / 1e5) * 1.1;
    }
    function fishPrice(it) {
      const sp = spOf(it.id),
        r = SPECIES[sp].rar;
      return Math.max(
        1,
        Math.round(
          PRICE.base[r] *
            (1 + (it.kg || 0) / maxKg(sp)) *
            (it.trophy ? 1.5 : 1) *
            (it.gold ? 5 : 1) *
            qualityOf(it.quality).price *
            (accHas("etoile") ? 1.1 : 1) *
            (VOIES.cale[partie.voies?.cale]?.prixPoisson || 1) *
            (1 + 0.6 * (it.dz || 0)),
        ),
      );
    }
    const goldEl = document.getElementById("gold");
    function showGold() {
      goldEl.textContent = partie.gold.toLocaleString("fr-BE");
    }
    // ================= ACCORDÉON DU MARIN =================
    // Airs de marins originaux : [demi-tons depuis ré, durée en croches]
    const SHANTY = [
      {
        bpm: 0.19,
        bass: 3,
        n: [
          [0, 1],
          [4, 1],
          [7, 1],
          [7, 1],
          [4, 1],
          [0, 1],
          [2, 1],
          [5, 1],
          [9, 1],
          [9, 1],
          [7, 1],
          [5, 1],
          [4, 1],
          [7, 1],
          [12, 1],
          [12, 1],
          [11, 1],
          [9, 1],
          [7, 1],
          [4, 1],
          [2, 1],
          [0, 3],
        ],
      },
      {
        bpm: 0.24,
        bass: 3,
        n: [
          [0, 1],
          [3, 1],
          [7, 1],
          [5, 1],
          [3, 1],
          [2, 1],
          [0, 1],
          [2, 1],
          [3, 1],
          [7, 3],
          [8, 1],
          [7, 1],
          [5, 1],
          [3, 1],
          [2, 1],
          [0, 1],
          [-2, 1],
          [2, 1],
          [5, 1],
          [0, 3],
        ],
      },
      {
        bpm: 0.17,
        bass: 2,
        n: [
          [7, 1],
          [7, 1],
          [12, 1],
          [12, 1],
          [11, 1],
          [9, 1],
          [7, 1],
          [4, 1],
          [5, 1],
          [5, 1],
          [9, 1],
          [9, 1],
          [7, 1],
          [5, 1],
          [4, 1],
          [2, 1],
          [4, 1],
          [7, 1],
          [12, 1],
          [16, 1],
          [14, 1],
          [11, 1],
          [9, 1],
          [7, 1],
          [5, 1],
          [4, 1],
          [2, 1],
          [4, 1],
          [0, 4],
        ],
      },
      {
        bpm: 0.2,
        bass: 3,
        n: [
          [4, 1],
          [5, 1],
          [7, 1],
          [9, 1],
          [7, 1],
          [4, 1],
          [0, 1],
          [2, 1],
          [4, 1],
          [2, 1],
          [0, 2],
          [7, 1],
          [9, 1],
          [11, 1],
          [12, 1],
          [11, 1],
          [7, 1],
          [9, 1],
          [7, 1],
          [4, 1],
          [0, 3],
        ],
      },
    ];
    let musicBus = null;

    // note de flûte : son doux, souffle léger, vibrato

    function fluteNote(a, bus, f, t0, dur, vol) {
      const g = a.createGain();
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.06);
      g.gain.setValueAtTime(vol * 0.9, t0 + Math.max(0.08, dur - 0.08));
      g.gain.linearRampToValueAtTime(0, t0 + dur);
      const o = a.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const o2 = a.createOscillator(),
        g2 = a.createGain();
      o2.type = "triangle";
      o2.frequency.value = f * 2;
      g2.gain.value = 0.12;
      const lfo = a.createOscillator(),
        lg = a.createGain();
      lfo.frequency.value = 5.5;
      lg.gain.setValueAtTime(0, t0);
      lg.gain.linearRampToValueAtTime(f * 0.006, t0 + Math.min(0.25, dur * 0.6));
      lfo.connect(lg);
      lg.connect(o.frequency);
      lg.connect(o2.frequency);
      o.connect(g);
      o2.connect(g2).connect(g);
      for (const x of [o, o2, lfo]) {
        x.start(t0);
        x.stop(t0 + dur + 0.05);
      }
      if (!FL_NOISE) {
        const n = (a.sampleRate * 0.3) | 0;
        FL_NOISE = a.createBuffer(1, n, a.sampleRate);
        const d = FL_NOISE.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      const ns = a.createBufferSource(),
        bp = a.createBiquadFilter(),
        ng = a.createGain();
      ns.buffer = FL_NOISE;
      bp.type = "bandpass";
      bp.frequency.value = f * 2;
      bp.Q.value = 1.5;
      ng.gain.setValueAtTime(vol * 0.35, t0);
      ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      ns.connect(bp).connect(ng).connect(bus);
      ns.start(t0);
      ns.stop(t0 + 0.2);
      g.connect(bus);
    }
    // Joue un air (deux fois) et renvoie sa durée en secondes
    function playShanty() {
      const S = SHANTY[(crew.tune = (crew.tune || 0) + 1) % SHANTY.length],
        D4 = 293.66;
      let len = 0;
      for (const [, d] of S.n) len += d;
      const total = len * S.bpm * 2;
      const a = audioCtx;
      if (!a) return total;
      musicBus = a.createGain();
      musicBus.gain.value = 0.11;
      musicBus.connect(sfxOut());
      let tt = a.currentTime + 0.05;
      for (let rep = 0; rep < 2; rep++) {
        let beat = 0;
        for (const [sm, d] of S.n) {
          const f = D4 * 2 * Math.pow(2, sm / 12),
            dur = d * S.bpm;
          fluteNote(a, musicBus, f, tt, dur * 0.92, 0.9);
          beat += d;
          tt += dur;
        }
      }
      return total;
    }
    function stopShanty() {
      if (musicBus && audioCtx) {
        const g = musicBus;
        g.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
        setTimeout(() => {
          try {
            g.disconnect();
          } catch (e) {
            softErr(e);
          }
        }, 400);
      }
      musicBus = null;
    }
    // ================= MARIN À QUAI =================
    // Au ponton de l'île de départ, le marin descend et attend ; au départ, il remonte à bord avant que le bateau parte
    const crew = { st: "boat", t: 0, dock: 0, from: { x: 0, y: 0 }, stretch: 3 };
    function crewSeat() {
      const tx = hullDef().tx;
      return { x: boat.x + Math.cos(boat.a) * tx, y: boat.y + Math.sin(boat.a) * tx };
    }
    function crewSpot() {
      return { x: DOCK.x - 16, y: DOCK.y - 3 };
    }
    const CREW_OUT = 0.55,
      CREW_RUN = 0.42,
      CREW_JUMP = 0.4;
    function updateCrew(dt) {
      crew.t += dt;
      updateMarsh(dt);
      updateJuice(dt);
      updateCoastal(dt);
      updateVieEau(dt);
      updateTargets(dt);
      updateMusic(dt);
      updateFear(dt);
      updateWev(dt);
      updateRumor(dt);
      updateDepletion(dt);
      updateEvt(dt);
      updateParrot(dt);
      updateParrotTalk(dt);
      updateFolkTalk(dt);
      updateArms(dt);
      updateLandmarks(dt);
      if (foot.on) return;
      if (partie.sinking || (crew.st !== "boat" && Math.hypot(boat.x - DOCK.x, boat.y - DOCK.y) > 200)) {
        crew.st = "boat";
        crew.dock = 0;
        if (crew.playing > 0) {
          crew.playing = 0;
          stopShanty();
        }
        return;
      }
      const threat = serpents.some(
        (m) => !m.hidden && Math.hypot(m.segs[0].x - boat.x, m.segs[0].y - boat.y) < 480,
      );
      if (crew.st === "out" && threat) {
        crew.st = "run";
        crew.t = 0;
        crew.dock = -3;
        if (crew.playing > 0) {
          crew.playing = 0;
          stopShanty();
        }
      }
      if (crew.st === "out" && crew.t > CREW_OUT) {
        crew.nextTune = (crew.nextTune ?? 3) - dt;
        if (crew.playing > 0) {
          crew.playing -= dt;
          crew.noteT = (crew.noteT || 0) - dt;
          if (crew.noteT <= 0) {
            crew.noteT = 0.45 + Math.random() * 0.4;
            const P = crewSpot();
            popText(
              P.x + 6 + (Math.random() - 0.5) * 10,
              P.y - 10,
              Math.random() < 0.5 ? "♪" : "♫",
              "255,240,200",
            );
          }
          if (crew.playing <= 0) {
            crew.nextTune = 8 + Math.random() * 5;
          }
        } else if (crew.nextTune <= 0 && FIRE.t > 0) crew.playing = playShanty();
      }
      if (crew.st !== "out" && crew.playing > 0) {
        crew.playing = 0;
        stopShanty();
      }
      if (crew.st === "out" && crew.t <= CREW_OUT) {
        crew.nextTune = 3;
        crew.playing = 0;
      } else if (crew.st === "run" && crew.t >= CREW_RUN + CREW_JUMP) {
        crew.st = "boat";
        if (crew.dock > -3) crew.dock = -99;
        if (crew.then) {
          const f = crew.then;
          crew.then = null;
          setTimeout(f, 0);
        }
        if (audioCtx) tone(520, 0.06, "sine", 0.04, 0, 200);
      }
      if (crew.st === "boat" && !docked()) crew.dock = 0;
      if (crew.st === "boat" && crew.dock < 0 && crew.dock > -99) crew.dock = Math.min(crew.dock + dt, 0);
    }
    // Le bateau attend que le marin soit remonté
    function crewHold() {
      if (crew.st === "boat") return false;
      if (crew.st === "out" && crew.t > CREW_OUT) {
        crew.st = "run";
        crew.t = 0;
        if (crew.playing > 0) {
          crew.playing = 0;
          stopShanty();
        }
      }
      return true;
    }
    function crewPose() {
      const sp = crewSpot();
      if (crew.st === "out") {
        const p = Math.min(1, crew.t / CREW_OUT);
        if (p < 1) {
          const e = p * p * (3 - 2 * p);
          return {
            x: crew.from.x + (sp.x - crew.from.x) * e,
            y: crew.from.y + (sp.y - crew.from.y) * e,
            z: Math.sin(p * Math.PI),
            a: Math.atan2(sp.y - crew.from.y, sp.x - crew.from.x),
            walk: 0,
          };
        }
        const it = crew.t - CREW_OUT,
          ph = it % (crew.stretch + 3.2),
          st =
            ph > crew.stretch && ph < crew.stretch + 1.4
              ? Math.sin(((ph - crew.stretch) / 1.4) * Math.PI)
              : 0;
        return crew.playing > 0
          ? { x: sp.x, y: sp.y, z: 0, a: Math.sin(gameTime * 2.6) * 0.18, walk: 0, play: 1 }
          : { x: sp.x, y: sp.y, z: 0, a: Math.sin(it * 0.4) * 0.5, walk: 0, stretch: st };
      }
      const seat = crewSeat(),
        edge = { x: DOCK.x - 2, y: DOCK.y };
      if (crew.t < CREW_RUN) {
        const p = crew.t / CREW_RUN;
        return {
          x: sp.x + (edge.x - sp.x) * p,
          y: sp.y + (edge.y - sp.y) * p,
          z: 0,
          a: Math.atan2(edge.y - sp.y, edge.x - sp.x),
          walk: crew.t * 14,
        };
      }
      const p = Math.min(1, (crew.t - CREW_RUN) / CREW_JUMP);
      return {
        x: edge.x + (seat.x - edge.x) * p,
        y: edge.y + (seat.y - edge.y) * p,
        z: Math.sin(p * Math.PI) * 1.2,
        a: Math.atan2(seat.y - edge.y, seat.x - edge.x),
        walk: 0,
      };
    }
    function drawCrew(ox, oy) {
      if (crew.st === "boat" || crew.st === "foot") return;
      const P = crewPose(),
        sc = 1.65 * (1 + P.z * 0.35);
      ctx.save();
      ctx.translate(P.x + ox + P.z * 5, P.y + oy + P.z * 7);
      ctx.fillStyle = `rgba(0,0,0,${0.22 - P.z * 0.08})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.5 * 1.4, 5 * 1.4, 0, 0, 7);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(P.x + ox, P.y + oy - P.z * 6);
      ctx.rotate(P.a);
      ctx.scale(sc, sc);
      if (P.walk && !P.play) {
        ctx.restore();
        drawWalkingAdventurer(ctx, P.x + ox, P.y + oy - P.z * 6, P.a, P.walk, true, ADVENTURER_SCALE);
        return;
      }
      const sw = Math.sin(P.walk || 0),
        str = P.stretch || 0;
      // bottes (pas de marche)
      ctx.fillStyle = "#3a2416";
      [
        [-1, sw],
        [1, -sw],
      ].forEach(([sd, k]) => {
        ctx.beginPath();
        ctx.ellipse(-0.5 + k * 2.6, sd * 2.4, 2.2, 1.5, 0, 0, 7);
        ctx.fill();
      });
      advTorso(1);
      const model = weaponModel();
      if (model) drawSlungMusket(ctx, model, -3.6, 0, 1.25);
      if (partie.outfit.utility) {
        ctx.save();
        ctx.translate(-2, 4.8);
        ctx.scale(0.6, 0.6);
        drawFieldAccessory(ctx, partie.outfit.utility);
        ctx.restore();
      }
      if (P.play) {
        // flûte traversière tenue sur le côté, doigts qui bougent
        const f1 = Math.sin(gameTime * 9) * 0.5,
          f2 = Math.sin(gameTime * 7 + 1) * 0.5;
        ctx.strokeStyle = "#b07a46";
        ctx.lineWidth = 1.3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(3.6, -1.6);
        ctx.lineTo(5, 9.5);
        ctx.stroke();
        ctx.fillStyle = "#5a3418";
        for (let k = 0; k < 5; k++) {
          const q = 0.3 + k * 0.13;
          ctx.beginPath();
          ctx.arc(3.6 + 1.4 * q, -1.6 + 11.1 * q, 0.32, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = "#d8b06a";
        ctx.beginPath();
        ctx.arc(5, 9.5, 0.7, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "#e9bf95";
        ctx.lineWidth = 2;
        [
          [-4.6, 4, 1.4 + f1],
          [4.6, 4.6, 6.4 + f2],
        ].forEach(([sy, hx, hy]) => {
          ctx.beginPath();
          ctx.moveTo(-0.5, sy);
          ctx.lineTo(hx, hy);
          ctx.stroke();
        });
        ctx.fillStyle = "#e9bf95";
        ctx.beginPath();
        ctx.arc(4, 1.4 + f1, 1.1, 0, 7);
        ctx.arc(4.6, 6.4 + f2, 1.1, 0, 7);
        ctx.fill();
      } else {
        // bras : balancés en marchant, levés quand il s'étire
        ctx.strokeStyle = "#e9bf95";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        [-1, 1].forEach((sd) => {
          const k = sd * sw;
          ctx.beginPath();
          ctx.moveTo(-0.5, sd * 4.6);
          ctx.lineTo(-0.5 + k * 2.2 + str * 4, sd * (6.2 - str * 1.5));
          ctx.stroke();
        });
      }
      advHead(1, 0.2);
      ctx.restore();
    }
    const DOCK_ZONE = 140;
    function drawDockZone(ox, oy) {
      const mx = MOORING_X,
        my = DOCK.y,
        d = Math.hypot(boat.x - mx, boat.y - my);
      if (d > 520 || docked()) return;
      const X = mx + ox,
        Y = my + oy,
        a = d < DOCK_ZONE ? 0.45 : 0.22;
      ctx.save();
      ctx.strokeStyle = `rgba(255,255,255,${a})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 10]);
      ctx.lineDashOffset = -gameTime * 8;
      ctx.beginPath();
      ctx.arc(X, Y, DOCK_ZONE, 0, 7);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = a * 1.6;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(X, Y - 2, 2.6, 0, 7);
      ctx.moveTo(X, Y + 0.6);
      ctx.lineTo(X, Y + 12);
      ctx.moveTo(X - 6, Y + 5);
      ctx.lineTo(X + 6, Y + 5);
      ctx.moveTo(X - 8, Y + 9);
      ctx.quadraticCurveTo(X, Y + 16, X + 8, Y + 9);
      ctx.stroke();
      ctx.restore();
    }
    function docked() {
      return (
        Math.hypot(boat.x - MOORING_X, boat.y - DOCK.y) < 120 &&
        Math.hypot(boat.vx, boat.vy) < 10 &&
        !partie.sinking
      );
    }
    function sellAt(i) {
      const it = partie.inventory[i];
      if (!it || it.id[0] !== "f") return 0;
      const g = fishPrice(it);
      partie.gold += g;
      dailyProg("sell", g);
      partie.inventory.splice(i, 1);
      return g;
    }
    function sellCoins() {
      if (audioCtx) {
        [1319, 1568].forEach((f, i) => tone(f, 0.25, "triangle", 0.06, i * 0.07));
      }
      for (let p = 0; p < 14; p++) {
        const a = Math.random() * 7,
          v = 60 + Math.random() * 80;
        effects.push({
          x: boat.x,
          y: boat.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 0.7,
          c: "255,205,70",
          r: 3,
        });
      }
    }
    function addItem(id) {
      if (id[0] === "f") return false;
      const s = partie.inventory.find((s) => s.id === id && s.n < INVENTORY_LIMITS.stack);
      if (s) {
        s.n++;
        return true;
      }
      if (invRoom([baseShape(id)])) {
        invPush({ id, n: 1 });
        return true;
      }
      return false;
    }
    function holdFull() {
      return !invRoom([[1, 1]]);
    }
    const GEAR_SLOTS = [
      ["head", "Chapeau ou bandana"],
      ["amulet", "Amulette"],
      ["ring1", "Anneau gauche"],
      ["shirt", "T-shirt"],
      ["pants", "Pantalon"],
      ["ring2", "Anneau droit"],
      ["shoes", "Chaussures"],
      ["weapon", "Arme"],
      ["utility", "Accessoire"],
      ["rod", "Canne"],
      ["float", "Flotteur"],
      ["cape", "Cape"],
    ];
    const BASE_GEAR = {
      head: { slot: "head", name: "Bandana rouge délavé", color: "#a54f45" },
      shirt: { slot: "shirt", name: "Chemise de lin", color: "#e3d7b8" },
      pants: { slot: "pants", name: "Pantalon brun retroussé", color: "#937255" },
      shoes: { slot: "shoes", name: "Chaussures de toile", color: "#6d5845" },
    };
    for (const [id, A] of Object.entries(ARROWS)) RESOURCES[id] = { name: A.name, c: A.rgb };

    function arrowCount() {
      return invOnly(partie.selectedArrow);
    }
    function addArrowLight(x, y, scene) {
      arrowLight = { x, y, scene, until: gameTime + 7 };
    }
    function combatTint(element) {
      return (
        {
          fire: "255,138,64",
          ice: "135,216,255",
          storm: "192,172,255",
          bind: "219,174,113",
          light: "255,222,115",
          curse: "160,225,150",
        }[element] || "240,213,163"
      );
    }
    const ARC_STRIKES = [];
    const fieldAttack = document.createElement("button");
    fieldAttack.type = "button";
    fieldAttack.hidden = true;
    fieldAttack.style.cssText =
      "position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 140px);z-index:6;min-height:46px;max-width:44vw;padding:8px 14px;color:#fcf0d3;background:#23444a;border:1px solid #b6a17b;border-radius:14px;font:700 14px system-ui";
    document.body.append(fieldAttack);
    fieldAttack.addEventListener("pointerdown", (event) => event.stopPropagation());
    fieldAttack.addEventListener("click", () => {
      const model = foot.on && !wreckVisit.active ? landCombatModel() : weaponModel();
      if (!model || paused) return;
      if (!weaponCanShoot(model)) {
        if (model.bow) {
          openInv();
          document.querySelector(".munitions button")?.focus();
        }
        return;
      }
      const range = model.range ?? 145;
      if (wreckVisit.active) {
        if (model.bow && partie.selectedArrow === "r:flechelue" && spendWeaponAmmo(model)) {
          addArrowLight(Math.min(wreckVisit.scene.length - 15, wreckVisit.x + 72), -25, WRECK_SCENE);
          weaponFeedback(model);
        }
        return;
      }
      if (mine.on) {
        if (mine.fireT > 0 || mine.musket?.target) return;
        const target = mine.target;
        if (
          target &&
          !target.under &&
          Math.hypot(target.x - foot.x, target.y - foot.y) < Math.min(range, 170) &&
          mineLineOfSight(foot.x, foot.y, target.x, target.y)
        ) {
          mine.musket = beginLandMusket(target);
        } else if (model.bow && partie.selectedArrow === "r:flechelue" && spendWeaponAmmo(model)) {
          mine.shots.push({
            x: foot.x,
            y: foot.y,
            vx: Math.cos(foot.a) * 395,
            vy: Math.sin(foot.a) * 395,
            life: 0.38,
            flare: true,
            arrow: partie.selectedArrow,
          });
        }
        return;
      }
      if (foot.on) {
        if (shoreTarget) updateShoreMusket(1 / 60);
      } else if (boatParts.canon === 1 && partie.WEAPON === "canon" && turretCd <= 0 && !partie.sinking) {
        const target = navalSelectedPoint(range)?.point;
        if (target) {
          turretA = Math.atan2(target.y - boat.y, target.x - boat.x);
          fireShot(target, 1);
          turretCd = cReload() * model.reload;
        }
      }
    });
    function syncFieldAttack() {
      const wreck = wreckVisit.active,
        model = foot.on && !wreck ? landCombatModel() : weaponModel();
      const active =
        !window.TITLE_ON &&
        !paused &&
        !placing &&
        !decoMode &&
        !partie.sinking &&
        fish.mode === "idle" &&
        !!model &&
        (wreck
          ? wreckVisit.scene === WRECK_SCENE && model.bow && partie.selectedArrow === "r:flechelue"
          : mine.on ||
            (foot.on && partie.islandEvent?.is === foot.is && partie.islandEvent?.type === "camp") ||
            (!foot.on && boatParts.canon === 1 && partie.WEAPON === "canon" && !docked()));
      if (fieldAttack.hidden === active) fieldAttack.hidden = !active;
      if (!active) return;
      const label = model.bow
        ? (wreck ? "Éclairer" : "Tirer") + " · " + (freePurchases() ? "∞" : arrowCount())
        : model.blade
          ? "Frapper"
          : "Tirer";
      if (fieldAttack.textContent !== label) fieldAttack.textContent = label;
      if (model.bow) fieldAttack.title = ARROWS[partie.selectedArrow].name;
      else if (model.tool) fieldAttack.title = toolDisplayName(model.tool);
      else fieldAttack.removeAttribute("title");
    }
    function arcStrike(from, to) {
      ARC_STRIKES.push({ x: from.x, y: from.y, endX: to.x, endY: to.y, until: gameTime + 0.19 });
    }
    function drawArcStrikes(c, ox, oy) {
      while (ARC_STRIKES.length && ARC_STRIKES[0].until <= gameTime) ARC_STRIKES.shift();
      c.save();
      for (const a of ARC_STRIKES) {
        c.globalAlpha = Math.min(1, (a.until - gameTime) * 8);
        adventurerLine(c, "#d6baff", 1.65, () => {
          c.moveTo(a.x + ox, a.y + oy);
          c.lineTo(a.x * 0.65 + a.endX * 0.35 + ox + 3, a.y * 0.65 + a.endY * 0.35 + oy - 4);
          c.lineTo(a.x * 0.3 + a.endX * 0.7 + ox - 3, a.y * 0.3 + a.endY * 0.7 + oy + 4);
          c.lineTo(a.endX + ox, a.endY + oy);
        });
      }
      c.restore();
    }
    function impactElement(target, element, damage, small) {
      if (element === "storm") target.sparkUntil = gameTime + 0.32;
      if (element === "ice") target.chillUntil = gameTime + 2.3;
      if (element === "bind" && small) target.boundUntil = gameTime + 1.2;
      if (element === "fire") {
        target.burnUntil = gameTime + 3;
        target.burnRate = Math.max(target.burnRate || 0, damage * 0.18);
      }
    }
    function drawElementStatus(c, target, x, y, radius) {
      const ice = target.chillUntil - gameTime,
        fire = target.burnUntil - gameTime,
        spark = target.sparkUntil - gameTime;
      if (!(ice > 0 || fire > 0 || spark > 0)) return;
      const size = Math.max(5, Math.min(28, radius));
      c.save();
      c.translate(x, y);
      c.scale(size / 10, size / 10);
      if (ice > 0) {
        c.globalAlpha = Math.min(0.84, ice * 3.5);
        c.fillStyle = "#9bddf138";
        c.beginPath();
        c.ellipse(0, -2, 10, 6, -0.15, 0, Math.PI * 2);
        c.fill();
        for (const [dx, dy, angle] of [
          [-7, 1, -0.42],
          [1, -6, 0.15],
          [7, -1, 0.48],
        ]) {
          c.save();
          c.translate(dx, dy);
          c.rotate(angle);
          iconShape(
            c,
            [
              [-2.4, 2],
              [-3, -1.4],
              [0, -5.5],
              [2.7, -2],
              [2.5, 1.8],
              [0, 3],
            ],
            "#79c9ec",
            "#365e89",
          );
          iconShape(
            c,
            [
              [0, -5.5],
              [2.7, -2],
              [2.5, 1.8],
              [-0.2, 1.2],
            ],
            "#d9f8ff",
          );
          if (ice < 0.4)
            adventurerLine(c, "#effcff", 0.65, () => {
              c.moveTo(0, -4.5);
              c.lineTo(-1.1, -1.4);
              c.lineTo(0.8, 0.4);
              c.lineTo(-0.4, 2.7);
            });
          c.restore();
        }
      }
      if (fire > 0) {
        c.globalAlpha = Math.min(0.9, fire * 3.8);
        for (const [dx, dy, phase] of [
          [-7, 2, 0],
          [2, -3, 2.3],
          [8, 2, 4.5],
        ]) {
          const rise = 5.5 + Math.sin(gameTime * 14 + phase) * 1.5;
          c.save();
          c.translate(dx, dy);
          c.fillStyle = "#f2693b";
          c.beginPath();
          c.moveTo(-2.8, 0);
          c.quadraticCurveTo(-3.8, -2.6, -0.2, -rise);
          c.quadraticCurveTo(-0.5, -rise * 0.56, 2.1, -rise * 0.63);
          c.quadraticCurveTo(4.1, 0.5, 0, 1);
          c.closePath();
          c.fill();
          c.fillStyle = "#ffd383";
          c.beginPath();
          c.ellipse(0.25, -1.2, 1.25, 2, 0.18, 0, Math.PI * 2);
          c.fill();
          const lift = (gameTime * 3 + phase) % 1;
          c.fillStyle = "#ffb873";
          c.fillRect(-1 + lift * 3, -rise - lift * 4, 0.85, 0.85);
          c.restore();
        }
      }
      if (spark > 0) {
        c.globalAlpha = Math.min(1, spark * 6);
        adventurerLine(c, "#e8d9ff", 1.3, () => {
          c.moveTo(-11, 0);
          c.lineTo(-7, -4);
          c.lineTo(-8, -0.5);
          c.lineTo(-4, -2);
          c.moveTo(4, -7);
          c.lineTo(8, -4);
          c.lineTo(7, -7);
          c.lineTo(11, -4);
        });
      }
      c.restore();
    }
    function elementalMobility(target) {
      return target.boundUntil > gameTime ? 0 : target.chillUntil > gameTime ? 0.55 : 1;
    }
    function burnDamage(target, dt) {
      if (!(target.burnUntil > gameTime)) {
        target.burnRate = 0;
        return 0;
      }
      return target.burnRate * dt;
    }
    const MINE_BLADE_REWARDS = { cristal: "frostBlade", lave: "emberBlade", crypte: "roiBlade" };
    function restoreBladeRewards(mineVictories, seaVictories) {
      for (const [mine, blade] of Object.entries(MINE_BLADE_REWARDS)) {
        if (mineVictories?.[mine] === true) partie.fieldGearOwned.add(blade);
      }
      if (SEA_MONSTER_TYPES.some((monster, id) => monster.ghostShip && Number(seaVictories?.[id]) > 0))
        partie.fieldGearOwned.add("stormBlade");
    }
    function grantBlade(id) {
      if (partie.fieldGearOwned.has(id)) return false;
      partie.fieldGearOwned.add(id);
      victory(FIELD_GEAR[id].name.toUpperCase(), "Nouvelle arme · onglet Personnage");
      saveGame();
      return true;
    }
    const MINE_GEAR_REWARDS = {
      champi: "sporeMask",
      cristal: "geodeGreaves",
      lave: "basaltBoots",
      ruines: "lastBreath",
    };
    function restoreMineGear(victories) {
      for (const [mine, id] of Object.entries(MINE_GEAR_REWARDS)) {
        if (victories?.[mine] === true) partie.fieldGearOwned.add(id);
      }
    }
    function grantMineGear(id) {
      if (!id || partie.fieldGearOwned.has(id)) return;
      partie.fieldGearOwned.add(id);
      victory(FIELD_GEAR[id].name.toUpperCase(), "Nouvel équipement · onglet Personnage");
      saveGame();
    }

    function wearDeckBlade() {
      if (partie.deckBladeWear <= 0) return;
      partie.deckBladeWear--;
      if (partie.deckBladeWear === 0) {
        const actor = foot.on ? foot : boat;
        popText(actor.x, actor.y - 24, "Lame de matelot à réparer", "255,191,137");
      }
    }
    function deckBladeStatus() {
      return partie.deckBladeWear > 0
        ? partie.deckBladeWear + " / " + DECK_BLADE_CAPACITY + " coups restants"
        : "À réparer à l’établi";
    }
    function fieldGearAvailable(id) {
      return partie.fieldGearOwned.has(id) || (betaGearAvailable() && Object.hasOwn(FIELD_GEAR, id));
    }
    function restoreFieldGear(saved, legacy = false) {
      partie.fieldGearOwned = new Set(legacy ? ["drifter"] : []);
      if (Array.isArray(saved))
        for (const id of Object.keys(FIELD_GEAR)) if (saved.includes(id)) partie.fieldGearOwned.add(id);
    }
    function weaponModel() {
      return FIELD_GEAR[partie.outfit.weapon] || null;
    }
    const TOOL_COMBAT = {
      axe: { tool: "axe", blade: true, range: 29, damage: 0.48, reload: 1.3 },
      pick: { tool: "pick", blade: true, range: 27, damage: 0.34, reload: 1.45 },
      shovel: { tool: "shovel", blade: true, range: 26, damage: 0.25, reload: 1.55 },
    };
    function landCombatModel() {
      const model = weaponModel();
      if (model && !(model === FIELD_GEAR.deckBlade && partie.deckBladeWear === 0)) return model;
      return Object.values(TOOL_COMBAT).find((tool) => toolUsable(tool.tool)) || null;
    }
    function weaponCanShoot(model) {
      return (
        !!model &&
        (model.tool
          ? toolUsable(model.tool)
          : model === FIELD_GEAR.deckBlade
            ? partie.deckBladeWear > 0
            : !model.bow || freePurchases() || arrowCount() > 0)
      );
    }
    function spendWeaponAmmo(model) {
      if (!weaponCanShoot(model)) return false;
      if (model.tool) {
        wearTool(model.tool);
        return true;
      }
      // arc : une flèche sur deux se récupère
      if (model.bow && !freePurchases() && Math.random() >= 0.5) invTake(partie.selectedArrow, 1);
      return true;
    }
    function fieldGearThumb(item, id) {
      return (c) => {
        c.save();
        c.translate(22, 24);
        if (item.slot === "weapon") {
          const size = item.length > 45 ? 0.64 : 0.73;
          if (item.blade) {
            c.rotate(-0.65);
            c.scale(0.9, 0.9);
            c.translate(-12, 0);
            drawBlade(c, item);
          } else if (item.bow) {
            c.rotate(0.37);
            c.scale(2.25, 2.25);
            drawBow(c);
          } else {
            c.rotate(-0.53);
            c.scale(size, size);
            c.translate(-(item.length - 10) / 2, 0);
            drawCorsairMusket(c, item);
          }
        } else if (item.bossGear) {
          const shapes = {
            shirt: [
              [-14, -11],
              [-7, -15],
              [7, -15],
              [14, -11],
              [10, 3],
              [9, 13],
              [-9, 13],
              [-10, 3],
            ],
            head: [
              [-13, -7],
              [-5, -13],
              [6, -13],
              [13, -7],
              [8, 7],
              [0, 13],
              [-8, 7],
            ],
            pants: [
              [-10, -13],
              [10, -13],
              [13, 13],
              [2, 13],
              [0, -1],
              [-2, 13],
              [-13, 13],
            ],
            shoes: [
              [-12, -13],
              [3, -13],
              [4, 3],
              [14, 6],
              [14, 13],
              [-12, 13],
            ],
            amulet: [
              [0, -14],
              [10, -5],
              [7, 7],
              [0, 14],
              [-7, 7],
              [-10, -5],
            ],
          };
          iconShape(c, shapes[item.slot], item.color, "#423944");
          iconShape(
            c,
            [
              [-5, -4],
              [0, -9],
              [6, -4],
              [2, 5],
              [-3, 4],
            ],
            "#e4cf9c",
            "#665463",
          );
        } else {
          c.scale(3.5, 3.5);
          drawFieldAccessory(c, id);
        }
        c.restore();
      };
    }
    function drawFieldAccessory(c, id) {
      c.save();
      if (id === "beltLamp") {
        iconShape(
          c,
          [
            [-2.9, -2],
            [2.5, -2],
            [3, 3],
            [-2.9, 3],
          ],
          "#f3ca76",
          "#664b36",
        );
        c.strokeStyle = "#705238";
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(-2.7, -2);
        c.lineTo(0, -4);
        c.lineTo(2.6, -2);
        c.moveTo(0, -1.5);
        c.lineTo(0, 3);
        c.stroke();
      } else if (id === "baitPouch") {
        iconShape(
          c,
          [
            [-2.8, -2.3],
            [2.9, -2.3],
            [3, 2.8],
            [1.2, 4],
            [-2.1, 3.6],
          ],
          "#a66d45",
          "#594134",
        );
        iconShape(
          c,
          [
            [-2.8, -2.6],
            [2.9, -2.6],
            [1.7, 0.1],
            [-1.8, 0.1],
          ],
          "#cf9560",
          "#684b36",
        );
        iconOval(c, 0, 0.2, 0.47, 0.47, "#e2bc72");
      } else if (id === "spyglass") {
        c.rotate(-0.56);
        iconShape(
          c,
          [
            [-4, -1.3],
            [1, -1.3],
            [1, -1.8],
            [4, -1.8],
            [4, 1.8],
            [1, 1.8],
            [1, 1.3],
            [-4, 1.3],
          ],
          "#b28b54",
          "#5b4738",
        );
        c.fillStyle = "#91c3cb";
        c.fillRect(3, -1.35, 1, 2.7);
        c.fillStyle = "#665042";
        c.fillRect(-3.4, -0.95, 3.6, 1.9);
      }
      c.restore();
    }
    function equippedItem(slot) {
      const id = partie.outfit[slot];
      return id === "base:" + slot ? BASE_GEAR[slot] : FIELD_GEAR[id] || MAGIC_GEAR[id];
    }
    function gearThumb(item) {
      const id = Object.keys(FIELD_GEAR).find((key) => FIELD_GEAR[key] === item);
      if (id) return fieldGearThumb(item, id);
      if (item.slot === "weapon") return fieldGearThumb(FIELD_GEAR.drifter, "drifter");
      if (item.slot === "utility") return fieldGearThumb(FIELD_GEAR.beltLamp, "beltLamp");
      return (c) => {
        c.save();
        c.translate(23, 23);
        c.scale(1.35, 1.35);
        drawGearIcon(c, item);
        c.restore();
      };
    }
    const CAPTAIN_RING = "r:anneau-capitaine",
      MANGROVE_BOOTS = "r:bottes-paletuvier",
      WATCH_BROOCH = "r:broche-veilleur";
    const CURRENT_ROD = "r:canne-courants",
      CORK_FLOAT = "r:flotteur-grave",
      FISH_BOOTS = "r:bottes-peche";
    const FISH_HAT = "r:chapeau-pecheur",
      FISH_CAPE = "r:cape-quart",
      PEARL_AMULET = "r:amulette-nacre";
    const FISHING_SET = [
      CAPTAIN_RING,
      CURRENT_ROD,
      CORK_FLOAT,
      FISH_BOOTS,
      FISH_HAT,
      FISH_CAPE,
      PEARL_AMULET,
    ];
    