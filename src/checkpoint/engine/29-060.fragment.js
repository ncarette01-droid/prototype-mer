

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= SAUVEGARDE AUTOMATIQUE =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  const SAVE_KEY = progressKey("mer-partie-241"),
    SAVE_BACKUP = SAVE_KEY + "-secours",
    SAVE_VERSION = 2;
  const SAVE_RESET = SAVE_KEY + "-nouveau";
  let resetting = false;
  const SAVE_FIELDS = [
    "level",
    "xp",
    "flevel",
    "fxpVal",
    "hp",
    "gold",
    "pt",
    "fire",
    "bs",
    "bf",
    "buff",
    "dayT",
    "carry",
    "lastCampRest",
  ];
  function validSave(d) {
    if (!d || typeof d !== "object" || Array.isArray(d) || ![1, 2].includes(d.v)) return false;
    for (const k of SAVE_FIELDS)
      if (d[k] !== undefined && (!Number.isFinite(d[k]) || Math.abs(d[k]) > 1e10)) return false;
    if (
      d.boat &&
      (!Number.isFinite(d.boat.x) ||
        !Number.isFinite(d.boat.y) ||
        !Number.isFinite(d.boat.a) ||
        Math.abs(d.boat.x) > 1e7 ||
        Math.abs(d.boat.y) > 1e7)
    )
      return false;
    if (
      d.inv !== undefined &&
      (!Array.isArray(d.inv) ||
        d.inv.length > 1000 ||
        d.inv.some(
          (x) =>
            !x ||
            typeof x.id !== "string" ||
            x.id.length > 100 ||
            !Number.isFinite(x.n) ||
            x.n < 0 ||
            x.n > 1e6,
        ))
    )
      return false;
    for (const k of ["chests", "orbs", "rocks"])
      if (d[k] !== undefined && (!Array.isArray(d[k]) || d[k].length > 20000)) return false;
    for (const k of ["chests", "orbs"])
      if (
        d[k] &&
        d[k].some(
          (x) =>
            !x ||
            !Number.isFinite(x.x) ||
            !Number.isFinite(x.y) ||
            Math.abs(x.x) > 1e7 ||
            Math.abs(x.y) > 1e7,
        )
      )
        return false;
    if (d.fog !== undefined && (typeof d.fog !== "string" || d.fog.length > 100000)) return false;
    if (
      d.garden !== undefined &&
      (!Array.isArray(d.garden) ||
        d.garden.length !== 3 ||
        d.garden.some((v) => !Number.isFinite(v) || v < 0 || v > 1e10))
    )
      return false;
    if (
      d.gardenTypes !== undefined &&
      (!Array.isArray(d.gardenTypes) ||
        d.gardenTypes.length !== 3 ||
        d.gardenTypes.some((v) => !["fruit", "flower", "herb"].includes(v)))
    )
      return false;
    if (
      d.gardenWater !== undefined &&
      (!Array.isArray(d.gardenWater) ||
        d.gardenWater.length !== 3 ||
        d.gardenWater.some((v) => typeof v !== "boolean"))
    )
      return false;
    if (
      d.toolWear !== undefined &&
      (!d.toolWear ||
        Object.keys(TOOLS).some(
          (k) =>
            !(k === "faux" && d.toolWear[k] === undefined) && // (parties d'avant la faux, 2.6.252)
            (!Number.isInteger(d.toolWear[k]) || d.toolWear[k] < -1 || d.toolWear[k] > 110),
        ))
    )
      return false;
    if (
      d.fieldBenches !== undefined &&
      (!d.fieldBenches ||
        typeof d.fieldBenches !== "object" ||
        Object.keys(d.fieldBenches).length > islands.length)
    )
      return false;
    if (
      d.uprootedBushes !== undefined &&
      (!Array.isArray(d.uprootedBushes) ||
        d.uprootedBushes.length !== WILD_BUSHES.length ||
        d.uprootedBushes.some((x) => typeof x !== "boolean"))
    )
      return false;
    if (
      d.wildBerries !== undefined &&
      (!Array.isArray(d.wildBerries) ||
        d.wildBerries.length !== WILD_BUSHES.length ||
        d.wildBerries.some((v) => !Number.isFinite(v) || v < 0 || v > 1e10))
    )
      return false;
    if (
      d.relics !== undefined &&
      (!d.relics ||
        !Array.isArray(d.relics.found) ||
        d.relics.found.length > Object.values(MAGIC_GEAR).filter((g) => g.relic).length ||
        d.relics.found.some((id) => !MAGIC_GEAR[id]?.relic) ||
        !Number.isInteger(d.relics.shoalDay) ||
        d.relics.shoalDay < -1 ||
        d.relics.shoalDay > 1e8 ||
        (d.relics.whaleStage !== undefined &&
          (!Number.isInteger(d.relics.whaleStage) || d.relics.whaleStage < 0 || d.relics.whaleStage > 3)))
    )
      return false;
    if (d.campLevel !== undefined && (!Number.isInteger(d.campLevel) || d.campLevel < 0 || d.campLevel > 2))
      return false;
    if (
      d.homeOrders !== undefined &&
      (!d.homeOrders ||
        typeof d.homeOrders !== "object" ||
        !Number.isInteger(d.homeOrders.day) ||
        d.homeOrders.day < -1 ||
        d.homeOrders.day > 1e8 ||
        !Array.isArray(d.homeOrders.done) ||
        d.homeOrders.done.length > 2 ||
        d.homeOrders.done.some((x) => typeof x !== "string" || x.length > 40))
    )
      return false;
    if (
      d.homeReputation !== undefined &&
      (!Number.isInteger(d.homeReputation) || d.homeReputation < 0 || d.homeReputation > 999)
    )
      return false;
    if (
      d.store !== undefined &&
      (!d.store ||
        typeof d.store !== "object" ||
        !Array.isArray(d.store.items) ||
        d.store.items.length > 40 ||
        d.store.items.some(
          (x) =>
            !x ||
            typeof x.id !== "string" ||
            x.id.length > 100 ||
            !Number.isFinite(x.n) ||
            x.n < 1 ||
            x.n > 1e6,
        ))
    )
      return false;
    return true;
  }
  function readSave(raw) {
    try {
      const d = JSON.parse(raw);
      return validSave(d) ? d : null;
    } catch (e) {
      return null;
    }
  }
  function saveGame() {
    if (resetting || window.__merWorkshopIsOpen?.()) return;
    try {
      const atHome = partie.sinking || partie.boatHp <= 0;
      const next = JSON.stringify({
        v: SAVE_VERSION,
        world: 4,
        origin: partie.origin,
        originLook: partie.originLook,
        originCustomUsed: partie.originCustomUsed,
        level: partie.level,
        xp: partie.xp,
        flevel: partie.flevel,
        fxpVal: partie.fxpVal,
        voyage: partie.VOYAGE,
        ...(betaMode
          ? {
              betaGear: {
                enabled: partie.betaGearEnabled,
                loans: [...betaLoanedGear],
                rod: partie.betaRodChoice,
              },
            }
          : {}),
        relics: {
          found: [...foundRelics],
          whaleStage: partie.whaleRescueStage,
          whaleCorkRemoved: partie.whaleCorkRemoved,
          shoalDay: partie.shoalDay,
        },
        wreckVisit: { read: wreckVisit.read, bait: wreckVisit.bait, tracks: wreckVisit.tracks },
        wildlife: {
          collectorStage: partie.collectorStage,
          forgeOpened: partie.forgeOpened,
          forgeMined: partie.forgeMined,
        },
        treasureMap: partie.tmap,
        biomeVoyages: {
          barquePlan: partie.barquePlan,
          mistSeen: partie.mistSeen,
          mistMarked: partie.mistMarked,
          stocks: Object.fromEntries(biomeSchools.map((B) => [B.site, { day: B.day, stock: B.stock }])),
        },
        hp: atHome ? hpMax() : partie.boatHp,
        parts: boatParts,
        outrigger: partie.outrigger,
        tripJournal: {
          last: partie.lastTrip,
          active: atHome ? null : partie.currentTrip,
          visited: [...partie.visitedTripPlaces],
        },
        boat: atHome ? { x: MOORING_X, y: DOCK.y, a: 0 } : { x: boat.x, y: boat.y, a: boat.a },
        chests: chests.map((c) => ({ x: c.x, y: c.y, r: c.r, ph: c.ph, keep: !!c.keep })),
        rocks: ROCKS.map((r) => ({ a: r.alive, hp: r.hp })),
        orbs: orbs.map((o) => ({ x: o.x, y: o.y, v: o.v, ph: o.ph })),
        inv: partie.inventory,
        flog: partie.flog,
        firsts: partie.FIRSTS,
        legends: partie.legends,
        sec: { own: secondaryWeapons.own, slots: secondaryWeapons.slots },
        fauche: partie.herbesFauchees,
        deco: partie.decorations.map((d) => [d.k, Math.round(d.x - HOME.x), Math.round(d.y - HOME.y)]),
        parrot: { name: parrot.name, quest: parrot.quest, intro: parrot.intro },
        acco: partie.ownedAccessories,
        acce: partie.equippedAccessories,
        outfit: partie.outfit,
        selectedArrow: partie.selectedArrow,
        fieldGearVersion: 1,
        deckBladeWear: partie.deckBladeWear,
        fieldGear: [...partie.fieldGearOwned],
        proj: harborProjects,
        etab: { lvl: workbench.lvl, plans: workbench.plans, gave: castaway.gave },
        place: PLACE,
        stock: Object.keys(STOCK),
        jv: 2,
        mkeys: partie.MKEYS,
        mdeep2: partie.MDEEP2,
        mboss: partie.MBOSS,
        locks: partie.LOCKS,
        troc: partie.barter,
        hut: hutState.lvl,
        veil: campfireEvening.day,
        bld: BLD_ORDER.map((k) => [
          buildings[k].built ? 1 : 0,
          buildings[k].stock,
          +buildings[k].acc.toFixed(3),
          buildings[k].q.map((v) => +v.toFixed(3)),
        ]),
        gold: partie.gold,
        rod: partie.rodIdx,
        bait: partie.baitSel,
        pt: Math.round(peaceClock.pt),
        fire: Math.round(FIRE.t),
        bs: Math.round(buffs.speed),
        bf: Math.round(buffs.fish),
        lm: { f: Object.keys(landmarks.found), t: Object.keys(landmarks.titles) },
        oven: oven.built,
        pier: PIER.strong,
        mine: { d: mine.deep, p: mine.pick, f: Object.keys(mine.fos), t: mine.fosTitle },
        buff: Math.round(buffs.ragout),
        slots: INVENTORY_LIMITS.slots,
        dayT: partie.dayT,
        beardSince: partie.beardSince,
        hairSince: partie.hairSince,
        hairShaved: partie.hairShaved,
        lastCampRest: partie.lastCampRest,
        campLevel: partie.campLevel,
        raftMemories: Object.fromEntries(
          Object.entries(RAFT_MEMORIES).map(([id, M]) => [
            id,
            {
              found: M.found,
              mounted: M.mounted,
              ...(id === "plank"
                ? {
                    sighted: partie.wreckSighted,
                    marked: partie.wreckMarked,
                    guardBack: STARTER_WRECK?.guardBack || 0,
                  }
                : {}),
            },
          ]),
        ),
        mastStock: wreckMastSchool ? { day: wreckMastSchool.day, stock: wreckMastSchool.stock } : null,
        wreckStock: wreckSchool ? { day: wreckSchool.day, stock: wreckSchool.stock } : null,
        toolWear,
        fieldBenches,
        uprootedBushes: WILD_BUSHES.map((b) => !!b.uprooted),
        wildBerries: WILD_BUSHES.map((b) => (b.ripeAt > partie.dayT ? b.ripeAt : 0)),
        homeOrders: HOME_ORDERS,
        homeReputation: partie.homeReputation,
        wx: weatherState.cur,
        fog: fogToStr(),
        bossDone: BOSS.done,
        troph: TROPH,
        equip: EQUIP,
        weapon: partie.WEAPON,
        ownw: ownedWeapons,
        nodes: NODES.map((n) => (n.until > partie.dayT ? Math.round(n.until) : 0)),
        kseen: partie.krakenSeen,
        corsaire: partie.corsaire,
        voies: partie.voies,
        epavesJour: partie.epavesJour,
        epaves: epaves.map((e) => ({ x: Math.round(e.x), y: Math.round(e.y), reste: e.reste || null })),
        bseen: partie.bseen,
        bkill: partie.bkill,
        tmap: partie.tmap ? { x: partie.tmap.x, y: partie.tmap.y, isl: partie.tmap.isl } : null,
        daily: partie.daily,
        look,
        owned,
        unlocks: partie.unlocks,
        vStage: partie.vStage,
        isl3: islSave(),
        odd: partie.ODD_SEEN,
        store: STORE,
        rumor: partie.RUMOR,
        evt: { k: dailyEvent.k, end: dailyEvent.end, next: dailyEvent.next, fs: dailyEvent.freeSpin },
        baitSel: partie.baitSel,
        baitInit: partie.baitInit,
        carry: partie.carry,
        iev: partie.islandEvent
          ? {
              type: partie.islandEvent.type,
              isl: islands.indexOf(partie.islandEvent.is),
              a: partie.islandEvent.a,
              bx: partie.islandEvent.bx,
              by: partie.islandEvent.by,
              wx: partie.islandEvent.wx,
              wy: partie.islandEvent.wy,
              T: partie.islandEvent.T,
              mu: partie.islandEvent.mu,
              sold: !!partie.islandEvent.sold,
              pir: partie.islandEvent.pir ? partie.islandEvent.pir.map((q) => q.hp) : null,
            }
          : null,
      });
      if (!readSave(next)) return;
      const fresh = lab08LocalStorage.getItem(SAVE_RESET) === "1";
      const previous = fresh ? null : lab08LocalStorage.getItem(SAVE_KEY);
      if (previous && readSave(previous)) lab08LocalStorage.setItem(SAVE_BACKUP, previous);
      if (fresh) lab08LocalStorage.removeItem(SAVE_BACKUP);
      lab08LocalStorage.setItem(SAVE_KEY, next);
      nativeMirror(next, fresh);
      if (fresh) lab08LocalStorage.removeItem(SAVE_RESET);
    } catch (e) {
      console.warn("Sauvegarde impossible", e);
    }
  }
  var nativeLast = 0,
    nativePending = null;
  function nativePrefs() {
    const P = window.Capacitor && window.Capacitor.Plugins;
    return P && P.Preferences;
  }
  function nativeMirror(raw, force) {
    if (betaMode) return;
    const N = nativePrefs();
    if (!N) return;
    nativePending = raw;
    const now = Date.now();
    if (!force && now - nativeLast < 10000) return;
    nativeLast = now;
    const v = nativePending;
    nativePending = null;
    N.set({ key: SAVE_KEY + "-natif", value: v }).catch(() => {});
  }
  const ORIGIN_PADDLE = { "r:bois": 2 },
    ORIGIN_LOGS = { "r:bois": 3 };
  const ORIGIN_TONES = [0, 20, 44, 68],
    ORIGIN_WIDTHS = [0.83, 1, 1.28];
  let originDraft = null;
  function originAppearance() {
    return originDraft || partie.originLook;
  }
  function originWidth() {
    return ORIGIN_WIDTHS[originAppearance()?.body ?? 1];
  }
  const originToneCache = new Map();
  function originTone(hex) {
    const shift = ORIGIN_TONES[originAppearance()?.skin ?? 0];
    if (!shift) return hex;
    const key = hex + shift;
    if (!originToneCache.has(key)) {
      const rgb = [1, 3, 5].map((i, j) =>
        Math.max(0, parseInt(hex.slice(i, i + 2), 16) - Math.round(shift * [0.88, 1, 1.07][j])),
      );
      originToneCache.set(key, "rgb(" + rgb.join(",") + ")");
    }
    return originToneCache.get(key);
  }
  function originDockBroken(){return !!partie.origin && partie.origin.dockStage<2 && !partie.origin.launched;}
  function originDockPoint(){return {x:HOME.x+radiusAt(homeIsland(),0)*.83,y:HOME.y};}
  function originNeedsRaft() {
    return !!partie.origin && !partie.origin.launched;
  }
  let originBeach = null;
  function footClearOfTrees() {
    try {
      const is = foot.is;
      if (!is) return;
      ensureTrees(is);
      const T = is.trees || [];
      const clear = (x, y) =>
        !T.some(
          (tr) =>
            !tr.cut &&
            !tr.uprooted &&
            (Math.hypot(tr.bx - x, tr.by - y) < 34 || Math.hypot(tr.x - x, tr.y - (y - 14)) < 30),
        );
      if (clear(foot.x, foot.y)) return;
      for (let r = 14; r <= 96; r += 8)
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2 + (r % 16 ? 0.2 : 0),
            x = foot.x + Math.cos(a) * r,
            y = foot.y + Math.sin(a) * r;
          if (walkable(is, x, y) && clear(x, y)) {
            foot.x = x;
            foot.y = y;
            return;
          }
        }
    } catch (e) {
      softErr(e);
    }
  }
  function findOriginBeach() {
    const is = homeIsland();
    for (const a of [1.05, 0.79, 0.63, 0.46, 0.31, -0.33, 0]) {
      const r = radiusAt(is, a),
        x = is.x + Math.cos(a) * r * 0.87,
        y = is.y + Math.sin(a) * r * 0.87;
      const tx = -Math.sin(a) * 23,
        ty = Math.cos(a) * 23;
      if (walkable(is, x, y) && walkable(is, x + tx, y + ty) && walkable(is, x - tx * 0.56, y - ty * 0.56))
        return { x, y, salvage: { x: x + tx, y: y + ty }, wake: { x: x - tx * 0.56, y: y - ty * 0.56 } };
    }
    return {
      x: DOCK.x - 16,
      y: DOCK.y,
      salvage: { x: DOCK.x + 9, y: DOCK.y },
      wake: { x: DOCK.x - 31, y: DOCK.y },
    };
  }
  function originRaftPoint() {
    return originBeach || (originBeach = findOriginBeach());
  }
  function originSalvagePoint() {
    return originRaftPoint().salvage;
  }
  function drawOriginLog(c, left, right, y, thickness, broken, seed) {
    const edge = right - 1.65;
    const grain = c.createLinearGradient(0, y - thickness, 0, y + thickness);
    grain.addColorStop(0, "#d3a06a");
    grain.addColorStop(0.44, seed % 2 ? "#ae7546" : "#bf8851");
    grain.addColorStop(1, "#67432e");
    adventurerForm(
      c,
      grain,
      () => {
        c.moveTo(left, y - thickness);
        c.quadraticCurveTo((left + right) * 0.5, y - thickness - 0.7, edge, y - thickness + 0.35);
        if (broken) {
          c.lineTo(right + 0.7, y - 1);
          c.lineTo(edge - 1.8, y - 0.33);
          c.lineTo(right - 0.1, y + thickness + 0.3);
        } else c.quadraticCurveTo(right + 1.25, y - 0.2, right - 0.1, y + thickness);
        c.quadraticCurveTo((left + right) * 0.5, y + thickness + 0.45, left, y + thickness);
        c.quadraticCurveTo(left - 1.3, y, left, y - thickness);
      },
      "#4e372b",
    );
    adventurerLine(c, "#edbc7c", 0.48, () => {
      c.moveTo(left + 1, y - thickness + 0.55);
      c.quadraticCurveTo(left + (right - left) * 0.54, y - thickness - 0.04, edge - 1, y - thickness + 0.72);
    });
    const knot = left + (right - left) * (0.36 + (seed % 4) * 0.12);
    adventurerLine(c, "#845438", 0.41, () => {
      c.moveTo(left + 2, y + 0.68);
      c.quadraticCurveTo(knot - 3, y - 0.94, knot + 2, y + 0.4);
      c.lineTo(edge - 1, y + 0.71);
    });
    iconOval(c, knot, y + 0.19, 1.42, 0.41, "#805337", -0.08);
    if (!broken) {
      iconOval(c, right - 0.4, y, 0.92, thickness * 0.86, "#d6a26c", -0.14, "#765038");
      iconOval(c, right - 0.35, y, 0.37, thickness * 0.48, "#95613e", -0.14);
    } else
      adventurerLine(c, "#f1c68f", 0.6, () => {
        c.moveTo(edge - 2, y + 1);
        c.lineTo(edge + 0.8, y + 0.24);
        c.moveTo(edge - 1, y - 1.2);
        c.lineTo(right, y - 1.43);
      });
  }
  function drawBrokenOriginRaft(c, x, y, scale, angle, progress) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.rotate(angle);
    iconOval(c, 1, 5.6, 29, 10.3, "rgba(48,40,26,.28)", -0.04);
    for (let i = 0; i < 6; i++) {
      const y = (i - 2.5) * 3.65,
        broken = !progress.logs && (i === 0 || i === 4);
      const left = [-24, -28, -26, -27, -25, -21][i];
      const right = broken ? (i === 0 ? 4 : 8) : [21, 25, 28, 27, 24, 22][i];
      drawOriginLog(c, left, right, y, 2.18, broken, i);
      if (broken && !progress.detached) {
        c.save();
        c.translate(i === 0 ? 11 : 15, y + (i === 0 ? -3.5 : 3.9));
        c.rotate(i === 0 ? -0.14 : 0.19);
        drawOriginLog(c, 0, 13, 0, 1.65, true, i);
        c.restore();
      }
    }
    for (const x of [-15, 14]) {
      const start = !progress.ties && x > 0 ? -3.6 : -9.85;
      adventurerForm(
        c,
        "#865533",
        () => {
          c.moveTo(x - 3, start);
          c.lineTo(x + 0.3, start - 0.54);
          c.lineTo(x + 3, 10);
          c.lineTo(x - 0.75, 10.5);
        },
        "#51382c",
      );
      adventurerLine(c, "#bf8856", 0.55, () => {
        c.moveTo(x - 2.08, start + 0.42);
        c.lineTo(x + 0.21, 9.66);
      });
      for (const y of [-6.7, -0.8, 5, 8.2]) {
        if (y < start) continue;
        for (const offset of [-0.56, 0.54]) {
          const knot = x + y * 0.15;
          const wrap = () => {
            c.moveTo(knot - 2.26, y + offset + 0.35);
            c.quadraticCurveTo(knot, y + offset - 0.47, knot + 2.05, y + offset - 0.12);
          };
          adventurerLine(c, "#755139", 1.26, wrap);
          adventurerLine(c, "#e0ba79", 0.59, wrap);
        }
      }
      if (!progress.ties && x > 0) {
        adventurerLine(c, "#d6ab68", 0.92, () => {
          c.moveTo(x - 0.7, start);
          c.bezierCurveTo(x + 3, -7, x + 6, -2, x + 10, -5.5);
        });
        adventurerLine(c, "#e9c991", 0.42, () => {
          c.moveTo(x + 9, -5.3);
          c.lineTo(x + 11, -6.2);
          c.moveTo(x + 9.8, -5.4);
          c.lineTo(x + 11.1, -4.9);
        });
      }
    }
    if (progress.paddle) {
      c.save();
      c.translate(4, 1);
      c.rotate(-0.21);
      c.scale(0.5, 0.5);
      drawOriginPaddle(c, 0, 0);
      c.restore();
    }
    c.restore();
  }
  function drawOriginPaddle(c, x = 23, y = 23) {
    adventurerLine(c, "#714b30", 3.1, () => {
      c.moveTo(x - 16, y + 9);
      c.lineTo(x + 12, y - 8);
    });
    iconShape(
      c,
      [
        [x + 4, y - 2],
        [x + 9, y - 9],
        [x + 15, y - 12],
        [x + 19, y - 6],
        [x + 15, y - 1],
        [x + 8, y + 1],
      ],
      "#aa7647",
      "#68452e",
    );
    adventurerLine(c, "#d9a66d", 0.85, () => {
      c.moveTo(x + 11, y - 7);
      c.lineTo(x + 15, y - 9);
    });
  }
  function drawOriginBeach(ox, oy) {
    const p = originRaftPoint(),
      q = p.salvage;
    drawBrokenOriginRaft(ctx, p.x + ox, p.y + oy, 1, -0.27, partie.origin);
    if (partie.origin.salvage) return;
    ctx.save();
    ctx.translate(q.x + ox, q.y + oy);
    iconOval(ctx, 0, 3, 11, 5, "rgba(58,51,34,.28)");
    drawDriftTimber(ctx, 0, 0, 0.56);
    ctx.restore();
  }
  function takeOriginSalvage() {
    if (!originNeedsRaft() || partie.origin.salvage) return false;
    if (!spaceFor("r:bois", 3)) {
      sayFull();
      return false;
    }
    addRes("r:bois", 3);
    partie.origin.salvage = true;
    const p = originSalvagePoint();
    popText(p.x, p.y - 16, "Corde du filet · +3 bois", "255,222,154");
    saveGame();
    return true;
  }
  const originOverlay = document.createElement("div");
  function originView(title, fullscreen = false) {
    originOverlay.classList.toggle("originFullscreen", fullscreen);
    originOverlay.classList.remove("originCreator");
    originOverlay.replaceChildren();
    const box = document.createElement("section"),
      heading = document.createElement("h2");
    heading.id = "originTitle";
    heading.textContent = title;
    box.append(heading);
    originOverlay.append(box);
    originOverlay.hidden = false;
    paused = true;
    touch = null;
    return box;
  }
  function originButton(box, title, action, disabled = false) {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = title;
    node.disabled = disabled;
    node.addEventListener("click", action);
    box.append(node);
    return node;
  }
  function originActions(box) {
    const actions = document.createElement("div");
    actions.className = "originActions";
    box.append(actions);
    return actions;
  }
  function openOriginRepair() {
    if (!originNeedsRaft() || !foot.on || !foot.is?.home) return;
    if(originDockBroken()){
      const p=originDockPoint();
      if(Math.hypot(foot.x-p.x,foot.y-p.y)>44){foot.goal={k:"originRaft",...p};return;}
      const stage=partie.origin.dockStage,cost={"r:bois":stage===0?5:7};
      const box=originView("Reconstruire le ponton");
      const hint=document.createElement("p");hint.textContent=stage===0?"Réparer les pieux · 5 bois":"Poser les planches · 7 bois";box.append(hint);
      originButton(box,canPay(cost)?"Construire":lockedLabel("Construire",cost),()=>{if(!canPay(cost)||partie.origin.dockStage!==stage)return;payCraft(cost);partie.origin.dockStage++;const is=homeIsland();is.sprite=null;is.gen=null;saveGame();if(originDockBroken())openOriginRepair();else{originOverlay.hidden=true;paused=false;}},!canPay(cost));
      originButton(box,"Continuer à explorer",()=>{originOverlay.hidden=true;paused=false;});return;
    }
    // L'étape en cours en grand, les autres dans une petite liste
    const box = originView("Le radeau échoué");
    box.classList.add("originRepair");
    const journal = document.createElement("p");
    journal.className = "originJournal";
    journal.textContent =
      "Le journal a pris l’eau. Une phrase reste lisible : « La lumière a changé de place. »";
    box.append(journal);
    const steps = originSteps(),
      cur = steps.findIndex((s) => !s.done),
      step = steps[cur];
    const card = document.createElement("div");
    card.className = "originTask";
    const num = document.createElement("span");
    num.className = "originTaskNum";
    num.textContent = "Étape " + (cur + 1) + " sur " + steps.length;
    const title = document.createElement("strong");
    title.textContent = step.label;
    const hint = document.createElement("p");
    hint.textContent = step.hint;
    card.append(num, title, hint);
    box.append(card);
    const close = () => {
      originOverlay.hidden = true;
      paused = false;
    };
    if (cur === 1)
      originButton(
        card,
        canPay(ORIGIN_LOGS) ? "Remplacer les rondins" : lockedLabel("Remplacer les rondins", ORIGIN_LOGS),
        () => {
          if (partie.origin.logs || !canPay(ORIGIN_LOGS)) return;
          payCraft(ORIGIN_LOGS);
          partie.origin.logs = true;
          saveGame();
          openOriginRepair();
        },
        !canPay(ORIGIN_LOGS),
      ).classList.add("sell");
    if (cur === 2)
      originButton(card, "Nouer la corde", () => {
        partie.origin.ties = true;
        saveGame();
        openOriginRepair();
      }).classList.add("sell");
    if (cur === 3)
      originButton(card, "Ouvrir Fabriquer", () => {
        close();
        document.getElementById("craftBtn")?.click();
      }).classList.add("sell");
    if (cur === 5)
      originButton(card, "Mettre à l’eau", () => {
        partie.origin.launched = true;
        close();
        boat.x = MOORING_X;
        boat.y = DOCK.y;
        boat.vx = boat.vy = 0;
        const p = originRaftPoint();
        popText(p.x, p.y - 23, "Radeau à flot · retrouve-le au ponton", "255,226,164");
        saveGame();
      }).classList.add("sell");
    const list = document.createElement("ol");
    list.className = "originChecklist";
    steps.forEach((s, i) => {
      const li = document.createElement("li");
      li.textContent = (s.done ? "✓ " : i === cur ? "➜ " : "○ ") + s.label;
      if (s.done) li.className = "done";
      if (i === cur) li.className = "now";
      list.append(li);
    });
    box.append(list);
    const actions = originActions(box);
    originButton(actions, "Revenir à la plage", close).focus();
  }
  function originSteps() {
    const p = originRaftPoint(),
      bench = PLACE.etabli ? { x: PLACE.etabli.x, y: PLACE.etabli.y } : null;
    return [
      {
        done: partie.origin.salvage,
        label: "Récupère la corde du filet",
        hint: "Le filet est échoué sur la plage, juste à côté du radeau.",
        target: originSalvagePoint(),
      },
      {
        done: partie.origin.logs,
        label: "Remplace les rondins du radeau",
        hint: "Il faut 3 bois. Le filet t’en a donné.",
        target: p,
        cost: ORIGIN_LOGS,
      },
      {
        done: partie.origin.ties,
        label: "Noue la corde au radeau",
        hint: "La corde du filet tiendra les rondins ensemble.",
        target: p,
      },
      {
        done: !!PLACE.etabli,
        label: "Pose un établi",
        hint: "Ouvre Fabriquer, onglet Constructions, puis pose-le près du radeau.",
        ui: "craftBtn",
      },
      {
        done: partie.origin.paddle,
        label: "Taille la pagaie à l’établi",
        hint: "Il faut 2 bois. Ramasse les branches et le bois flotté sur la plage.",
        target: bench,
        cost: ORIGIN_PADDLE,
      },
      {
        done: false,
        label: "Mets le radeau à l’eau",
        hint: "Tout est prêt. Le radeau t’attendra au ponton.",
        target: p,
      },
    ];
  }
  function originLightIsland() {
    if (!partie.origin) return null;
    const home = homeIsland();
    if (!home) return null;
    const seen = partie.origin.lightSeen || [];
    let best = null,
      bd = Infinity;
    islands.forEach((is, i) => {
      if (is.home || seen.includes(i)) return;
      const d = Math.hypot(is.x - home.x, is.y - home.y);
      if (d < bd) {
        bd = d;
        best = is;
      }
    });
    return best;
  }
  function originLightPoint() {
    const is = originLightIsland();
    return is ? { x: is.x, y: is.y, is } : null;
  }
  function currentObjective() {
    if (!partie.origin || !partie.origin.introDone || mine.on || wreckVisit.active) return null;
    if (originNeedsRaft()) {
      if (!foot.on || !foot.is?.home) return null;
      if(originDockBroken())return {label:"Reconstruis le ponton",hint:partie.origin.dockStage===0?"Rassemble 5 bois pour les pieux.":"Rassemble 7 bois pour les planches.",target:originDockPoint()};
      const step = originSteps().find((s) => !s.done);
      return step ? { ...step } : null;
    }
    if (!partie.origin.boarded)
      return {
        label: "Rejoins ton radeau au ponton",
        hint: "Monte à bord pour prendre la mer.",
        target: { x: DOCK.x, y: DOCK.y },
      };
    const light = originLightPoint();
    if (!light) return null;
    return {
      label: "Suis la lumière au large",
      hint: "La nuit, elle clignote dans sa direction.",
      target: light,
      light: true,
    };
  }
  function drawObjectiveMarker(ox, oy) {
    const o = currentObjective();
    const dark = typeof darkness === "function" ? darkness() : 0;
    // la lumière au large clignote la nuit, même pendant la réparation du radeau
    const light = partie.origin && partie.origin.introDone && !mine.on ? originLightPoint() : null;
    const m = 20,
      pulse = 0.5 + 0.5 * Math.sin(gameTime * 5);
    const toScreen = (q) => ({ x: q.x + ox, y: q.y + oy });
    const edge = (q) => {
      const cx = W / 2,
        cy = H / 2,
        dx = q.x - cx,
        dy = q.y - cy,
        k = Math.min((W / 2 - m) / Math.abs(dx || 1e-6), (H / 2 - m - 40) / Math.abs(dy || 1e-6), 1);
      return { x: cx + dx * k, y: cy + dy * k, out: k < 1, a: Math.atan2(dy, dx) };
    };
    if (light && dark > 0.35) {
      const e = edge(toScreen(light)),
        blink = Math.sin(gameTime * 3.1) > -0.2 ? 1 : 0.25,
        r = (e.out ? 7 : 12) * (1 + 0.25 * pulse);
      ctx.save();
      const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r * 4);
      glow.addColorStop(0, `rgba(255,236,170,${0.85 * blink * dark})`);
      glow.addColorStop(0.35, `rgba(255,214,120,${0.35 * blink * dark})`);
      glow.addColorStop(1, "rgba(255,214,120,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r * 4, 0, 7);
      ctx.fill();
      ctx.fillStyle = `rgba(255,248,220,${blink})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r * 0.4, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    if (!o || !o.target) return;
    const p = toScreen(o.target),
      e = edge(p);
    ctx.save();
    ctx.lineJoin = "round";
    if (e.out) {
      ctx.translate(e.x, e.y);
      ctx.rotate(e.a);
      ctx.fillStyle = o.light ? "#f0bf45" : "#fffaf0";
      ctx.strokeStyle = "#33241b";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-7, -9);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-7, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (!o.light) {
      const y = p.y - 30 - 4 * pulse;
      ctx.fillStyle = "#f0bf45";
      ctx.strokeStyle = "#33241b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, y + 9);
      ctx.lineTo(p.x - 8, y - 2);
      ctx.lineTo(p.x - 3, y - 2);
      ctx.lineTo(p.x - 3, y - 9);
      ctx.lineTo(p.x + 3, y - 9);
      ctx.lineTo(p.x + 3, y - 2);
      ctx.lineTo(p.x + 8, y - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  function originJoint(a, b, upper, lower, bend) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      d = Math.max(0.001, Math.hypot(dx, dy));
    const reach = Math.min(d, upper + lower - 0.001);
    const along = (upper * upper - lower * lower + reach * reach) / (2 * reach);
    const height = Math.sqrt(Math.max(0, upper * upper - along * along)) * bend;
    return { x: a.x + (dx / d) * along - (dy / d) * height, y: a.y + (dy / d) * along + (dx / d) * height };
  }
  function drawDriftTimber(g, x, y, size) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    drawOriginLog(g, -23, 20, -2, 3, true, 1);
    drawOriginLog(g, -20, 24, 2, 3, false, 2);
    for (const x of [-6, -4, -2])
      adventurerLine(g, "#cda768", 1.6, () => {
        g.moveTo(x, -4.6);
        g.lineTo(x + 1, 4.8);
      });
    g.restore();
  }
  let lastDt = 0,
    hintA = 0;
  const { ORIGIN_HAIR_DAYS, ORIGIN_BEARD_DAYS, originCustomize, loop } = (() => {
    // Dans l'app, copie de la sauvegarde dans le stockage natif de l'iPhone (au plus toutes les 10 s, et à la mise en arrière-plan)

    addEventListener("pagehide", () => {
      if (nativePending) nativeMirror(nativePending, true);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && nativePending) nativeMirror(nativePending, true);
    });
    (async function () {
      if (betaMode) return;
      const N = nativePrefs();
      if (!N) return;
      let local = null;
      try {
        if (lab08LocalStorage.getItem(SAVE_RESET) === "1") return;
        local = readSave(lab08LocalStorage.getItem(SAVE_KEY));
      } catch (e) {
        softErr(e);
      }
      if (local) return;
      try {
        const r = await N.get({ key: SAVE_KEY + "-natif" });
        if (
          !resetting &&
          lab08LocalStorage.getItem(SAVE_RESET) !== "1" &&
          r &&
          r.value &&
          readSave(r.value) &&
          !lab08SessionStorage.getItem("mer-restored")
        ) {
          lab08LocalStorage.setItem(SAVE_KEY, r.value);
          lab08SessionStorage.setItem("mer-restored", "1");
          location.reload();
        }
      } catch (e) {
        softErr(e);
      }
    })();
    function getSavedGame() {
      let primary = null,
        backup = null;
      try {
        if (lab08LocalStorage.getItem(SAVE_RESET) === "1") return null;
        primary = readSave(lab08LocalStorage.getItem(SAVE_KEY));
        backup = readSave(lab08LocalStorage.getItem(SAVE_BACKUP));
      } catch (e) {
        softErr(e);
      }
      if (primary) return primary;
      if (backup) {
        try {
          lab08LocalStorage.setItem(SAVE_KEY, JSON.stringify(backup));
        } catch (e) {
          softErr(e);
        }
        return backup;
      }
      return null;
    }
    function loadGame() {
      let d = getSavedGame();
      partie.originLook = normalizeOriginLook(d?.originLook);
      partie.originCustomUsed = d?.originCustomUsed === true;
      partie.origin = !betaMode && d?.world === 4 && d.origin ? restoreOrigin(d.origin) : null;
      partie.betaGearEnabled = betaMode && d?.betaGear?.enabled === true;
      betaLoanedGear.clear();
      if (betaGearAvailable() && Array.isArray(d.betaGear.loans)) {
        for (const id of d.betaGear.loans)
          if (Object.hasOwn(MAGIC_GEAR, id) && Object.values(d.outfit || {}).includes(id))
            betaLoanedGear.add(id);
      }
      const testRod = d?.betaGear?.rod;
      partie.betaRodChoice =
        betaGearAvailable() && Number.isInteger(testRod) && FISHING_RODS[testRod] ? testRod : null;
      restoreRelics(d?.relics);
      partie.collectorStage = [0, 1, 2, 3, 4].includes(d?.wildlife?.collectorStage)
        ? d.wildlife.collectorStage
        : 0;
      partie.forgeOpened = d?.wildlife?.forgeOpened === true;
      partie.forgeMined = partie.forgeOpened && d?.wildlife?.forgeMined === true;
      resetForgeCrab();
      partie.shoalDay = Number.isInteger(d?.relics?.shoalDay) ? d.relics.shoalDay : -1;
      wreckVisit.read = d?.wreckVisit?.read === true;
      wreckVisit.bait = d?.wreckVisit?.bait === true;
      wreckVisit.tracks = d?.wreckVisit?.tracks === true;
      if (!d || d.world !== 4) {
        if (!betaMode) partie.origin = restoreOrigin({ dockStage: 0 });
        peaceClock.pt = 0;
        grantStarterTools();
        restoreFieldGear(["bow", "deckBlade"]);
        partie.deckBladeWear = DECK_BLADE_CAPACITY / 2;
        setOutfit(null, "deckBlade");
        addRes("r:fleche", STARTING_ARROWS);
        return;
      } // Parties d'avant l'agrandissement du monde → nouvelle partie
      restoreVoyage(d.voyage);
      partie.level = d.level || 1;
      partie.xp = d.xp || 0;
      partie.flevel = d.flevel || 1;
      partie.fxpVal = d.fxpVal || 0;
      partie.boatHp = d.hp ?? 100;
      const sameWorld = d.world === 4;
      if (!sameWorld) {
        d.boat = null;
        d.chests = [];
        d.orbs = [];
        d.rocks = null;
      }
      if (d.boat) {
        boat.x = d.boat.x;
        boat.y = d.boat.y;
        boat.a = d.boat.a;
        cam.x = boat.x;
        cam.y = boat.y;
      }
      (d.chests || []).forEach((c) => chests.push({ x: c.x, y: c.y, r: c.r, ph: c.ph, keep: !!c.keep }));
      if (Array.isArray(d.rocks))
        d.rocks.forEach((q, i) => {
          if (ROCKS[i]) {
            ROCKS[i].alive = !!q.a;
            ROCKS[i].hp = Math.max(1, Math.min(ROCKS[i].max, q.hp | 0 || ROCKS[i].max));
          }
        });
      partie.outrigger = d.outrigger === true;
      if (d.flog && typeof d.flog === "object") partie.flog = d.flog;
      if (d.bseen && typeof d.bseen === "object") partie.bseen = d.bseen;
      if (d.bkill && typeof d.bkill === "object") partie.bkill = d.bkill;
      if (d.daily && typeof d.daily === "object" && Array.isArray(d.daily.list)) partie.daily = d.daily;
      if (d.look && typeof d.look === "object") for (const k in look) look[k] = d.look[k] | 0;
      if (d.owned && typeof d.owned === "object")
        for (const k in owned) if (Array.isArray(d.owned[k])) owned[k] = d.owned[k];
      if (d.unlocks && typeof d.unlocks === "object") partie.unlocks = d.unlocks;
      if (d.vStage) partie.vStage = Math.max(1, Math.min(5, d.vStage | 0));
      if (typeof d.carry === "number") partie.carry = d.carry;
      if (d.isl3 && sameWorld && typeof d.isl3 === "object") {
        Object.assign(ISL_SAVE, d.isl3);
        if (!d.jv) {
          const sv = ISL_SAVE[islands.findIndex((q) => q.home)];
          if (sv && Array.isArray(sv.c))
            sv.c = sv.c
              .filter((q) => q[0] < 28 || q[0] >= 38)
              .map((q) => (q[0] >= 38 ? [q[0] - 10, ...q.slice(1)] : q));
        }
      }
      if (d.rumor && typeof d.rumor === "object" && isFinite(d.rumor.x)) partie.RUMOR = d.rumor;
      if (d.evt && typeof d.evt === "object") {
        dailyEvent.k = d.evt.k || null;
        dailyEvent.end = +d.evt.end || 0;
        dailyEvent.next = +d.evt.next || dailyEvent.next;
        dailyEvent.freeSpin = d.evt.fs ? 1 : 0;
      }
      if (Array.isArray(d.odd)) partie.ODD_SEEN = d.odd.filter((i) => i >= 0 && i < 8);
      if (d.store && typeof d.store === "object") {
        STORE.built = true;
        STORE.lvl = Math.max(0, Math.min(3, d.store.lvl | 0));
        STORE.items = Array.isArray(d.store.items)
          ? d.store.items
              .filter((x) => x && typeof x.id === "string" && Number.isFinite(x.n) && x.n > 0)
              .slice(0, storeSlots())
          : [];
      }
      if (typeof d.baitSel === "string" && BAITS[d.baitSel]) partie.baitSel = d.baitSel;
      partie.baitInit = !!d.baitInit;
      if (d.iev && sameWorld && islands[d.iev.isl]) {
        const q = d.iev;
        partie.islandEvent = {
          type: q.type,
          is: islands[q.isl],
          a: q.a,
          bx: q.bx,
          by: q.by,
          wx: q.wx,
          wy: q.wy,
          T: q.T,
          mu: q.mu,
          dig: 0,
          opened: false,
          sold: q.sold,
          offer: null,
          pir: q.pir
            ? [-1, 0, 1].map((k2, i) => ({
                o: k2 * 0.12,
                hp: q.pir[i],
                max: Math.max(1, Math.round(2 * q.mu)),
                cd: 2 + i,
                flash: 0,
              }))
            : null,
        };
      }
      if (d.tmap && sameWorld && islands[d.tmap.isl])
        partie.tmap = { x: +d.tmap.x, y: +d.tmap.y, isl: d.tmap.isl | 0, dig: 0 };
      setTimeout(() => {
        partie.boatHp = Math.max(1, Math.min(hpMax(), partie.boatHp));
        showHp();
      }, 0);
      if (typeof d.fog === "string" && sameWorld) fogFromStr(d.fog);
      restoreTripJournal(d.tripJournal);
      if (d.bossDone && typeof d.bossDone === "object" && sameWorld)
        for (const k in d.bossDone) if (/^[0-7]$/.test(k)) BOSS.done[k] = 1;
      if (d.equip && typeof d.equip === "object")
        for (const k of ["proue", "ancre", "lanterne"])
          if (Number.isInteger(d.equip[k])) EQUIP[k] = Math.max(0, Math.min(3, d.equip[k]));
      if (d.ownw && typeof d.ownw === "object")
        for (const k of ["harpon", "mortier"]) ownedWeapons[k] = !!d.ownw[k];
      if (typeof d.weapon === "string" && ownedWeapons[d.weapon]) partie.WEAPON = d.weapon;
      if (d.troph && typeof d.troph === "object")
        for (const k in d.troph)
          if (/^(\d{1,2}|boss[0-7])$/.test(k) && Number.isFinite(d.troph[k]))
            TROPH[k] = Math.max(0, Math.min(99999, d.troph[k] | 0));
      if (Array.isArray(d.nodes) && sameWorld && d.nodes.length === NODES.length)
        d.nodes.forEach((v, i) => {
          if (Number.isFinite(v)) NODES[i].until = v;
        });
      partie.krakenSeen = !!d.kseen && sameWorld;
      partie.corsaire = Object.assign(
        { cloison: false, tresor: false, vaincu: false },
        sameWorld && d.corsaire ? d.corsaire : {},
      );
      partie.voies = { coque: null, voile: null, canon: null, cale: null };
      if (d.voies && typeof d.voies === "object")
        for (const k in partie.voies) if (VOIES[k][d.voies[k]]) partie.voies[k] = d.voies[k];
      // petites épaves : quota du jour et épaves encore à flot (anciennes sauvegardes : rien)
      const ej = d.epavesJour;
      partie.epavesJour =
        sameWorld && ej && Number.isFinite(ej.jour) && Number.isFinite(ej.nb) && Number.isFinite(ej.quota)
          ? { jour: ej.jour | 0, nb: ej.nb | 0, quota: ej.quota | 0 }
          : { jour: -1, nb: 0, quota: 1 };
      epaves.length = 0;
      if (sameWorld && Array.isArray(d.epaves))
        for (const e of d.epaves.slice(0, 4))
          if (e && Number.isFinite(e.x) && Number.isFinite(e.y)) {
            const reste = {};
            if (e.reste && typeof e.reste === "object")
              for (const id of ["r:bois", "r:fer", "r:perle"])
                if (Number.isFinite(e.reste[id]) && e.reste[id] > 0)
                  reste[id] = Math.min(20, e.reste[id] | 0);
            creerEpave(e.x, e.y, Object.keys(reste).length ? reste : null);
          }
      if (typeof d.dayT === "number") partie.dayT = d.dayT;
      partie.beardSince = Number.isFinite(d.beardSince)
        ? Math.min(partie.dayT, Math.max(partie.dayT - 10 * DAY_LENGTH, d.beardSince))
        : partie.dayT;
      partie.hairSince = Number.isFinite(d.hairSince)
        ? Math.min(partie.dayT, Math.max(partie.dayT - 10 * DAY_LENGTH, d.hairSince))
        : partie.dayT;
      partie.hairShaved = d.hairShaved === true;
      restoreRaftMemories(d.raftMemories);
      restoreBiomeVoyages(d.biomeVoyages);
      if (wreckMastSchool) {
        const w = d.mastStock;
        wreckMastSchool.day = Number.isInteger(w?.day) ? w.day : -1;
        wreckMastSchool.stock = Number.isInteger(w?.stock)
          ? Math.max(0, Math.min(wreckMastSchool.max, w.stock))
          : wreckMastSchool.max;
      }
      if (wreckSchool) {
        const w = d.wreckStock;
        wreckSchool.day = Number.isInteger(w?.day) ? w.day : -1;
        wreckSchool.stock = Number.isInteger(w?.stock)
          ? Math.max(0, Math.min(WRECK_STOCK, w.stock))
          : WRECK_STOCK;
      }
      WILD_BUSHES.forEach((b, i) => {
        b.ripeAt = d.wildBerries?.[i] || 0;
        b.uprooted = !!d.uprootedBushes?.[i];
      });
      for (const k of Object.keys(toolWear))
        toolWear[k] = Number.isInteger(d.toolWear?.[k])
          ? Math.max(
              -1,
              Math.min(
                TOOLS[k].uses + (k === "pick" ? Math.max(0, Math.min(2, d.mine?.p | 0)) * 25 : 0),
                d.toolWear[k],
              ),
            )
          : k === "pick" && (d.mine?.p || 0) > 0
            ? TOOLS.pick.uses + Math.min(2, d.mine.p) * 25
            : -1;
      for (const k of Object.keys(fieldBenches)) delete fieldBenches[k];
      for (const [k, q] of Object.entries(d.fieldBenches || {}))
        if (
          islands[k] &&
          q &&
          Number.isFinite(q.x) &&
          Number.isFinite(q.y) &&
          inIsland(islands[k], q.x, q.y, 0.85)
        )
          fieldBenches[k] = { x: q.x, y: q.y };
      if (typeof d.lastCampRest === "number") partie.lastCampRest = d.lastCampRest;
      if (typeof d.campLevel === "number") partie.campLevel = Math.max(0, Math.min(2, d.campLevel | 0));
      if (Number.isInteger(d.homeReputation))
        partie.homeReputation = Math.max(0, Math.min(999, d.homeReputation));
      if (d.homeOrders && typeof d.homeOrders === "object") {
        HOME_ORDERS.day = Math.max(-1, d.homeOrders.day | 0);
        HOME_ORDERS.done = (Array.isArray(d.homeOrders.done) ? d.homeOrders.done : [])
          .filter((id) => HOME_ORDER_POOL.some((o) => o.id === id))
          .slice(0, 2);
      }
      if (d.wx && WX_NAME[d.wx] !== undefined) {
        weatherState.cur = d.wx;
        weatherState.k = d.wx === "clear" ? 0 : 1;
      }
      partie.rodIdx = Math.max(0, Math.min(FISHING_RODS.length - 1, d.rod | 0));
      if (typeof d.bait === "string" && BAITS[d.bait]) partie.baitSel = d.bait;
      peaceClock.pt = d.pt != null ? +d.pt || 0 : 9999;
      FIRE.t = d.fire != null ? Math.max(0, Math.min(FIRE.max, +d.fire || 0)) : 120;
      buffs.speed = Math.max(0, +d.bs || 0);
      buffs.fish = Math.max(0, +d.bf || 0);
      oven.built = !!d.oven;
      PIER.strong = !!d.pier;
      if (d.mine && typeof d.mine === "object") {
        mine.deep = Math.max(0, Math.min(30, d.mine.d | 0));
        mine.pick = Math.max(0, Math.min(2, d.mine.p | 0));
        mine.fos = {};
        (Array.isArray(d.mine.f) ? d.mine.f : []).forEach((k) => {
          if (FOSSILS.some((f) => f[0] === k)) mine.fos[k] = 1;
        });
        mine.fosTitle = !!d.mine.t;
      }
      buffs.ragout = Math.max(0, Math.min(RAGOUT.dur, +d.buff || 0));
      if (d.lm && typeof d.lm === "object") {
        landmarks.found = {};
        landmarks.titles = {};
        (Array.isArray(d.lm.f) ? d.lm.f : []).forEach((k) => {
          if (LM_DEF.some((x) => x.id === k)) landmarks.found[k] = 1;
        });
        (Array.isArray(d.lm.t) ? d.lm.t : []).forEach((k) => {
          if (+k >= 0 && +k < 4) landmarks.titles[+k] = 1;
        });
      }
      if (d.parts) {
        for (const k in boatParts) boatParts[k] = Math.max(1, Math.min(5, d.parts[k] | 0 || 1));
      } else {
        const sl = d.slots | 0 || 10;
        boatParts.cale = 1;
        shipPartStats.cale.forEach((v, i) => {
          if (sl >= v) boatParts.cale = i + 1;
        });
      }
      INVENTORY_LIMITS.slots = cargoSlots(boatParts.coque, boatParts.cale);
      partie.gold = Math.max(0, +d.gold || 0);
      restoreFieldGear(d.fieldGear, d.fieldGearVersion !== 1);
      partie.deckBladeWear = Number.isInteger(d.deckBladeWear)
        ? Math.max(0, Math.min(DECK_BLADE_CAPACITY, d.deckBladeWear))
        : DECK_BLADE_CAPACITY;
      restoreBladeRewards(d.mboss, d.bkill);
      restoreMineGear(d.mboss);
      partie.selectedArrow = Object.hasOwn(ARROWS, d.selectedArrow) ? d.selectedArrow : "r:fleche";
      setOutfit(d.outfit);
      if (Array.isArray(d.inv))
        partie.inventory = d.inv
          .filter((x) => x && typeof x.id === "string" && x.n > 0 && (x.id[0] !== "f" || x.kg))
          .slice(0, 80);
      const savedMap = d.treasureMap;
      partie.tmap =
        hasMap() &&
        savedMap &&
        Number.isFinite(savedMap.x) &&
        Number.isFinite(savedMap.y) &&
        islands[savedMap.isl]
          ? { x: savedMap.x, y: savedMap.y, isl: savedMap.isl, dig: 0 }
          : hasMap()
            ? makeTreasure()
            : null;
      try {
        packInv();
      } catch (_) {}
      for (const k of BLD_ORDER) buildings[k] = { built: false, stock: 0, acc: 0, q: [] };
      if (Array.isArray(d.bld))
        BLD_ORDER.forEach((k, i) => {
          const q = d.bld[i];
          if (Array.isArray(q)) {
            buildings[k].built = !!q[0];
            buildings[k].stock = Math.max(0, Math.min(BLD_DEF[k].max, q[1] | 0));
            buildings[k].acc = +q[2] || 0;
            buildings[k].q = Array.isArray(q[3])
              ? q[3]
                  .map(Number)
                  .filter(isFinite)
                  .slice(0, BLD_DEF[k].slots || 0)
              : [];
          }
        });
      hutState.lvl = Math.max(0, Math.min(2, d.hut | 0));
      restoreSeaAbilities(d.sec);
      partie.decorations = Array.isArray(d.deco)
        ? d.deco
            .filter((q) => Array.isArray(q) && DECO_DEF[q[0]])
            .slice(0, 400)
            .map((q) => ({ k: q[0], x: HOME.x + (+q[1] || 0), y: HOME.y + (+q[2] || 0) }))
        : [];
      partie.herbesFauchees = {};
      if (d.fauche && typeof d.fauche === "object")
        for (const [k, v] of Object.entries(d.fauche)) if (Number.isFinite(+v)) partie.herbesFauchees[k] = +v;
      restoreParrot(d);
      partie.ownedAccessories = {};
      partie.equippedAccessories = [null, null, null];
      if (d.acco && typeof d.acco === "object")
        Object.keys(d.acco).forEach((k) => {
          if (ACCESSORIES[k]) partie.ownedAccessories[k] = 1;
        });
      if (Array.isArray(d.acce))
        d.acce.slice(0, 3).forEach((k, i) => {
          if (k && accAvailable(k) && !partie.equippedAccessories.includes(k))
            partie.equippedAccessories[i] = k;
        });
      partie.MKEYS = {};
      partie.MDEEP2 = {};
      partie.MBOSS = {};
      for (const id of [...MINES2_ORDER, "crypte"]) {
        if (d.mkeys && d.mkeys[id]) partie.MKEYS[id] = true;
        if (d.mboss && d.mboss[id]) partie.MBOSS[id] = true;
        if (d.mdeep2 && isFinite(+d.mdeep2[id])) partie.MDEEP2[id] = Math.max(0, Math.min(10, +d.mdeep2[id]));
      }
      if (d.proj && typeof d.proj === "object") {
        for (const k in harborProjects) harborProjects[k] = !!d.proj[k];
      } else {
        harborProjects.puits = partie.vStage >= 3;
        harborProjects.phare = partie.vStage >= 4;
        harborProjects.chantier = partie.vStage >= 5;
      }
      if (d.etab && typeof d.etab === "object") {
        workbench.lvl = Math.max(0, Math.min(3, d.etab.lvl | 0));
        workbench.plans = Math.max(0, Math.min(2, d.etab.plans | 0));
        castaway.gave = isFinite(+d.etab.gave) ? +d.etab.gave : -1;
      }
      for (const k in PLACE) delete PLACE[k];
      for (const k in STOCK) delete STOCK[k];
      if (d.place && typeof d.place === "object")
        for (const k of PL_ORDER) {
          const q = d.place[k];
          if (q && isFinite(+q.x) && isFinite(+q.y)) PLACE[k] = { x: +q.x, y: +q.y };
        }
      if (Array.isArray(d.stock)) for (const k of d.stock) if (PL_DEF[k] && !PLACE[k]) STOCK[k] = 1;
      placeSync();
      applyYard();
      partie.LOCKS = {};
      if (d.locks && typeof d.locks === "object") Object.keys(d.locks).forEach((k) => (partie.LOCKS[k] = 1));
      partie.barter = { day: -1, done: [] };
      if (d.troc && Array.isArray(d.troc.done))
        partie.barter = { day: isFinite(+d.troc.day) ? +d.troc.day : -1, done: d.troc.done.map(Number) };
      campfireEvening.day = isFinite(+d.veil) ? +d.veil : -1;
      partie.legends = {};
      if (d.legends && typeof d.legends === "object")
        Object.keys(d.legends).forEach((k) => {
          if (LEGENDS[+k]) partie.legends[+k] = 1;
        });
      partie.FIRSTS = {};
      if (d.firsts && typeof d.firsts === "object")
        Object.keys(d.firsts).forEach((k) => (partie.FIRSTS[k] = 1));
      else partie.inventory.forEach((x) => (partie.FIRSTS[x.id] = 1));
      (d.orbs || []).forEach((o) =>
        orbs.push({ x: o.x, y: o.y, vx: 0, vy: 0, v: o.v, ph: o.ph, pull: false }),
      );
      lvlEl.textContent = "Combat " + partie.level;
      xpEl.style.width = (partie.xp / xpNeed(partie.level)) * 100 + "%";
      flvlEl.textContent = "Pêche " + partie.flevel;
      fxpEl.style.width = (partie.fxpVal / (FISH_XP.base * partie.flevel)) * 100 + "%";
      showHp();
      showGold();
    }
    // Import/export volontaire : aucune donnée importée n'est appliquée sans confirmation.
    const saveStatus = document.getElementById("saveStatus");
    function saveNotice(msg) {
      saveStatus.textContent = msg;
    }
    document.getElementById("saveExport").addEventListener("click", () => {
      saveGame();
      let raw = null;
      try {
        raw = lab08LocalStorage.getItem(SAVE_KEY);
      } catch (e) {
        softErr(e);
      }
      if (!readSave(raw)) {
        saveNotice("Export impossible : sauvegarde invalide.");
        return;
      }
      const name = "prototype-mer-sauvegarde-" + new Date().toISOString().slice(0, 10) + ".json";
      exportShare(raw, name)
        .then((r) => saveNotice(r))
        .catch(() => saveNotice("Export annulé."));
    });
    // Export par le menu Partager d'iOS (dans l'app, via Capacitor ; dans Safari, partage de fichier), sinon téléchargement classique
    async function exportShare(raw, name) {
      const P = (window.Capacitor && window.Capacitor.Plugins) || {};
      if (P.Filesystem && P.Share) {
        const w = await P.Filesystem.writeFile({
          path: name,
          data: raw,
          directory: "CACHE",
          encoding: "utf8",
        });
        await P.Share.share({ title: "Sauvegarde Prototype", files: [w.uri] });
        return "Sauvegarde partagée.";
      }
      try {
        const file = new File([raw], name, { type: "application/json" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: "Sauvegarde Prototype" });
          return "Sauvegarde partagée.";
        }
      } catch (e) {
        if (e && e.name === "AbortError") return "Export annulé.";
      }
      const url = URL.createObjectURL(new Blob([raw], { type: "application/json" })),
        a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return "Sauvegarde exportée.";
    }
    const saveFile = document.getElementById("saveFile");
    document.getElementById("saveImport").addEventListener("click", () => saveFile.click());
    saveFile.addEventListener("change", async () => {
      const f = saveFile.files && saveFile.files[0];
      saveFile.value = "";
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) {
        saveNotice("Fichier trop volumineux (maximum 2 Mo).");
        return;
      }
      let raw;
      try {
        raw = await f.text();
      } catch (e) {
        saveNotice("Lecture du fichier impossible.");
        return;
      }
      const imported = readSave(raw);
      if (!imported) {
        saveNotice("Fichier non reconnu ou données invalides.");
        return;
      }
      if (
        !confirm(
          "Importer cette partie ? La progression actuelle sera remplacée. Exportez-la d’abord si nécessaire.",
        )
      )
        return;
      try {
        const current = lab08LocalStorage.getItem(SAVE_KEY);
        if (current && readSave(current)) lab08LocalStorage.setItem(SAVE_BACKUP, current);
        lab08LocalStorage.setItem(SAVE_KEY, raw);
        saveNotice("Import terminé. Rechargement…");
        location.reload();
      } catch (e) {
        saveNotice("Import impossible : espace de stockage indisponible.");
      }
    });
    const betaHull = document.getElementById("betaHull"),
      betaLaunch = document.getElementById("betaLaunch");
    const betaExit = document.getElementById("betaExit"),
      betaFlag = document.getElementById("betaFlag");
    for (const [i, hull] of HULLS.entries()) betaHull.add(new Option(hull.name, String(i + 1)));
    function updateBetaComparison() {
      const candidate = Number(betaHull.value) - 1,
        current = boatParts.coque - 1;
      const A = HULL_HANDLING[current],
        B = HULL_HANDLING[candidate];
      if (!B) return;
      const preview = document.getElementById("betaBoatPreview");
      if (preview.clientWidth)
        previewBoat(preview, () => {
          boatParts.coque = candidate + 1;
        });
      document.getElementById("betaCurrent").textContent = HULLS[current].name;
      document.getElementById("betaCandidate").textContent = HULLS[candidate].name;
      const pct = (v, base) => Math.round((v / base) * 100) + " %";
      const rows = [
        ["Vitesse", pct(A.speed, 1), pct(B.speed, 1)],
        ["Virage", pct(A.turn, HULL_HANDLING[0].turn), pct(B.turn, HULL_HANDLING[0].turn)],
        ["Résistance", shipPartStats.coque[current] + " PV", shipPartStats.coque[candidate] + " PV"],
        ["Dérive au vent", pct(A.wind, 1), pct(B.wind, 1)],
        ["Recul après une charge", pct(A.impact, 1), pct(B.impact, 1)],
        [
          "Cale",
          cargoSlots(current + 1, boatParts.cale) + " cases",
          cargoSlots(candidate + 1, boatParts.cale) + " cases",
        ],
      ];
      const body = document.querySelector("#betaCompare tbody");
      body.replaceChildren();
      for (const [label, actual, next] of rows) {
        const row = body.insertRow(),
          heading = document.createElement("th");
        heading.scope = "row";
        heading.textContent = label;
        row.append(heading);
        row.insertCell().textContent = actual;
        row.insertCell().textContent = next;
      }
    }
    betaHull.addEventListener("change", updateBetaComparison);
    document.getElementById("gear").addEventListener("click", updateBetaComparison);
    document
      .getElementById("tSet")
      .addEventListener("click", () => requestAnimationFrame(updateBetaComparison));
    function selectBetaHull(level) {
      if (!betaMode || !Number.isInteger(level) || !HULLS[level - 1]) return;
      boatParts.coque = level;
      packInv();
      partie.boatHp = hpMax();
      betaHull.value = String(level);
      betaFlag.textContent = "Bêta · " + hullDef().name;
      showHp();
    }
    function launchBeta(hull = null) {
      const url = new URL(location.href);
      url.searchParams.delete("beta");
      url.searchParams.delete("bateau-beta");
      if (hull === null) url.searchParams.set("beta", "1");
      else url.searchParams.set("bateau-beta", String(hull));
      if (window.TITLE_ON) {
        location.assign(url.href);
        return;
      }
      saveGame();
      // La session normale reste ouverte lorsque l’essai est lancé en pleine partie.
      const link = document.createElement("a");
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener";
      document.body.append(link);
      link.click();
      link.remove();
    }
    const betaOpen = document.getElementById("betaOpen"),
      titleBeta = document.getElementById("titleBeta");
    for (const button of [betaOpen, titleBeta]) {
      button.hidden = betaMode;
      button.addEventListener("click", () => launchBeta());
    }
    betaLaunch.addEventListener("click", () => {
      if (!betaMode) {
        launchBeta(Number(betaHull.value));
        return;
      }
      if (partie.sinking) {
        document.getElementById("betaHelp").textContent =
          "Attends le retour au port avant de changer de bateau.";
        return;
      }
      selectBetaHull(Number(betaHull.value));
      if (!betaDirect) {
        const url = new URL(location.href);
        url.searchParams.set("bateau-beta", betaHull.value);
        history.replaceState(null, "", url);
      }
      document.getElementById("betaHelp").textContent = hullDef().name + " prêt pour l’essai.";
      saveGame();
      tune.hidden = true;
    });
    betaExit.addEventListener("click", () => {
      saveGame();
      const url = new URL(location.href);
      url.searchParams.delete("beta");
      url.searchParams.delete("bateau-beta");
      if (!betaDirect) window.close();
      location.replace(url.href);
    });
    if (betaMode) {
      const betaGear = document.getElementById("betaGear");
      betaGear.hidden = false;
      betaGear.addEventListener("click", () => {
        partie.betaGearEnabled = true;
        saveGame();
        if (window.TITLE_ON) document.getElementById("tPlay").click();
        tune.hidden = true;
        openCharacter();
      });
      const freeToggle = document.getElementById("betaFree"),
        workshop = document.getElementById("betaWorkshop");
      document.getElementById("betaFreeLabel").hidden = false;
      freeToggle.checked = freePurchases();
      workshop.hidden = !freePurchases();
      freeToggle.addEventListener("change", () => {
        betaFree = freeToggle.checked;
        workshop.hidden = !freePurchases();
        try {
          lab08LocalStorage.setItem("mer-achats-gratuits-beta", betaFree ? "1" : "0");
        } catch (e) {
          softErr(e);
        }
      });
      workshop.addEventListener("click", () => {
        if (!freePurchases()) return;
        if (window.TITLE_ON) {
          document.getElementById("tPlay").click();
        }
        openShipyard();
        tune.hidden = true;
      });
      betaExit.hidden = false;
      betaFlag.hidden = false;
      betaLaunch.textContent = "Choisir ce bateau";
      document.getElementById("betaHelp").textContent = "Cette partie utilise une sauvegarde d’essai.";
      for (const id of ["saveExport", "saveImport"]) document.getElementById(id).hidden = true;
    }

    const ORIGIN_HAIR_DAYS = [0, 0, 2, 5, 10],
      ORIGIN_BEARD_DAYS = [0, 1, 2, 5, 10];

    const ORIGIN_HAIR = ["#594137", "#302b2a", "#a56941", "#b48b59", "#b4ac9c"];
    const ORIGIN_BANDANAS = ["#a54f45", "#316f78", "#647344", "#71517b", "#b2813c"];

    function normalizeOriginLook(saved) {
      const index = (value, max, fallback = 0) =>
        Number.isInteger(value) && value >= 0 && value < max ? value : fallback;
      return {
        name: typeof saved?.name === "string" ? saved.name.trim().slice(0, 22) : "",
        body: index(saved?.body, ORIGIN_WIDTHS.length, 1),
        skin: index(saved?.skin, ORIGIN_TONES.length),
        hair: index(saved?.hair, ORIGIN_HAIR_DAYS.length, 1),
        beard: index(saved?.beard, ORIGIN_BEARD_DAYS.length),
        hairColor: ORIGIN_HAIR.includes(saved?.hairColor) ? saved.hairColor : ORIGIN_HAIR[0],
        bandana: ORIGIN_BANDANAS.includes(saved?.bandana) ? saved.bandana : ORIGIN_BANDANAS[0],
      };
    }
    function restoreOrigin(saved) {
      return {
        introDone: saved.introDone === true,
        dockStage: saved.dockStage === 0 || saved.dockStage === 1 ? saved.dockStage : 2,
        salvage: saved.salvage === true,
        logs: saved.logs === true,
        ties: saved.ties === true,
        paddle: saved.paddle === true,
        launched: saved.launched === true,
        boarded: saved.boarded === true,
        lightSeen: Array.isArray(saved.lightSeen)
          ? saved.lightSeen.filter(Number.isInteger).slice(0, 60)
          : [],
      };
    }

    // On ne réapparaît jamais juste sous un arbre (débarquement, sortie de mine)

    function wakeOnOriginBeach() {
      const p = partie.origin.launched ? { x: DOCK.x - 26, y: DOCK.y } : originRaftPoint().wake,
        is = homeIsland();
      foot.on = true;
      foot.is = is;
      foot.x = p.x;
      foot.y = p.y;
      foot.a = Math.PI / 2;
      foot.goal = null;
      foot.land = { x: DOCK.x - 10, y: DOCK.y, port: true };
      crew.st = "foot";
      boat.x = MOORING_X;
      boat.y = DOCK.y;
      boat.vx = boat.vy = 0;
      cam.x = p.x;
      cam.y = p.y;
      document.body.classList.add("onfoot");
      ensureTrees(is);
      if (!is.planted) is.planted = [];
      spawnGround(is);
      if (!partie.origin.launched)
        schools.push({ x: DOCK.x + 59, y: DOCK.y + 24, life: 180, ph: 2, stock: 4, max: 4 });
    }

    function syncOriginAction() {
      updateObjective();
      const show =
        originNeedsRaft() &&
        foot.on &&
        foot.is?.home &&
        canUseShoreAction() &&
        fish.mode === "idle" &&
        !decoMode;
      if (originAction.hidden === show) originAction.hidden = !show;
      if (show) {
        const label =
          originDockBroken() ? "Reconstruire le ponton" : partie.origin.logs && partie.origin.ties && partie.origin.paddle
            ? "Remettre le radeau à flot"
            : "Réparer le radeau";
        if (originAction.textContent !== label) originAction.textContent = label;
      }
    }

    originOverlay.id = "originOverlay";
    originOverlay.hidden = true;
    originOverlay.setAttribute("role", "dialog");
    originOverlay.setAttribute("aria-modal", "true");
    originOverlay.setAttribute("aria-labelledby", "originTitle");
    document.body.append(originOverlay);
    const originCustomize = document.createElement("button");
    originCustomize.type = "button";
    originCustomize.className = "soft dark";
    originCustomize.textContent = "Personnaliser";
    document.getElementById("gearFilterClear").before(originCustomize);
    originCustomize.addEventListener("click", () => openOriginCreator(false));

    originOverlay.addEventListener("pointerdown", (event) => event.stopPropagation());

    // ===== Un seul objectif à la fois au début du jeu, puis la lumière au large =====
    // Étapes du radeau, dans l'ordre. Chaque étape dit quoi faire et où aller.

    // La lumière : l'île inexplorée la plus proche du port. Quand on l'atteint, elle « se déplace » vers la suivante.

    // Bandeau « Objectif » en haut de l'écran
    const objBanner = document.createElement("div");
    objBanner.id = "objBanner";
    objBanner.hidden = true;
    objBanner.setAttribute("role", "status");
    objBanner.setAttribute("aria-live", "polite");
    objBanner.innerHTML = '<span class="objTag">Objectif</span><span class="objTxt"></span>';
    document.body.append(objBanner);
    const objTxt = objBanner.querySelector(".objTxt");
    let objShown = "";
    function updateObjective() {
      const o = window.TITLE_ON || paused ? null : currentObjective();
      const text = o
        ? o.label + (o.cost && !canPay(o.cost) ? " · " + lockedLabel("", o.cost).replace("🔒 ", "") : "")
        : "";
      if (text !== objShown) {
        objShown = text;
        objTxt.textContent = text;
        objBanner.hidden = !text;
        document.body.classList.toggle("hasObjective", !!text);
      }
      const craft = document.getElementById("craftBtn");
      if (craft) craft.classList.toggle("objPulse", !!o && o.ui === "craftBtn");
      // la lumière atteinte se déplace vers l'île suivante
      if (partie.origin && partie.origin.boarded && !originNeedsRaft()) {
        const light = originLightPoint();
        if (light) {
          const near =
            (foot.on && foot.is === light.is) ||
            (!foot.on && Math.hypot(boat.x - light.x, boat.y - light.y) < light.is.r + 90);
          if (near) {
            (partie.origin.lightSeen || (partie.origin.lightSeen = [])).push(islands.indexOf(light.is));
            const next = originLightIsland();
            toast.textContent = next
              ? "La lumière s’est déplacée… elle brille plus loin."
              : "La lumière s’est éteinte. Pour l’instant.";
            toast.style.color = "#ffe9b0";
            biomeBannerT = 3.2;
            saveGame();
          }
        }
      }
    }
    // Repère : flèche au bord de l'écran si la cible est hors champ, chevron qui flotte au-dessus sinon.

    // Chute plus lisible, carton de texte dans le noir, dérive raccourcie, réveil à vitesse normale.
    const ORIGIN_DAWN = 9.7,
      ORIGIN_LANDED = 14.3,
      ORIGIN_CINE_END = 18.1,
      ORIGIN_DAWN_LANDED = 6.9;
    // Temps réel de l'aube -> temps de l'animation : la dérive passe plus vite, le début et la fin gardent leur vitesse.
    function originDawnTime(r) {
      return r + 2.3 * originEase((r - 0.8) / 3.8);
    }
    function originEase(x) {
      const p = Math.max(0, Math.min(1, x));
      return p * p * (3 - 2 * p);
    }
    function originCineViewport(width, height) {
      const scale = Math.min(width / 480, height / 280);
      const x = (width - 480 * scale) * 0.5,
        y = (height - 280 * scale) * 0.5;
      return {
        scale,
        x,
        y,
        left: -x / scale,
        top: -y / scale,
        right: (width - x) / scale,
        bottom: (height - y) / scale,
      };
    }
    function originCineFill(g, view) {
      g.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);
    }
    function originSeaBand(g, view, y, age, amplitude, color, foam = false) {
      g.fillStyle = color;
      g.beginPath();
      const left = Math.floor(view.left / 12) * 12 - 12,
        right = Math.ceil(view.right / 12) * 12 + 12;
      for (let x = left; x <= right; x += 12) {
        const h =
          y + Math.sin(x * 0.025 - age * 2) * amplitude + Math.sin(x * 0.053 + age * 2.4) * amplitude * 0.38;
        if (x === left) g.moveTo(x, h);
        else g.lineTo(x, h);
      }
      if (foam) {
        g.strokeStyle = color;
        g.lineWidth = 2;
        g.stroke();
        return;
      }
      g.lineTo(right, view.bottom + 20);
      g.lineTo(left, view.bottom + 20);
      g.fill();
    }

    function drawOriginSeaTexture(g, view, age, col, depth) {
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 0.8;
      g.beginPath();
      const width = view.right - view.left;
      for (let i = 0; i < 94; i++) {
        const y = depth + (((i * 37) % 113) / 113) * Math.max(30, view.bottom - depth);
        const x = view.left + ((i * 0.618 + age * (0.035 + (i % 5) * 0.003)) % 1) * width;
        const length = 4 + (i % 9) * 1.75;
        g.moveTo(x, y);
        g.quadraticCurveTo(x + length * 0.5, y - 1.4, x + length, y);
      }
      g.stroke();
      g.restore();
    }

    function drawOriginActor(g, x, y, scale, pose) {
      // Le héros de la cinématique utilise le même squelette que dans le jeu.
      drawRigPose(g, x, y, scale, pose);
    }
    function originRowPose(time, impact) {
      const phase = time * 3.15,
        drive = Math.sin(phase),
        returning = Math.cos(phase);
      const lean = 0.12 + drive * 0.19 + impact * 0.44;
      const hip = { x: -1 - drive * 0.6, y: -11 + returning * 0.35 };
      const shaft = 0.11 + 0.3 * drive;
      const grip = { x: 9.8 + 1.8 * drive, y: -15 + 2.4 * returning };
      return rigAdaptPose({
        hip,
        lean,
        look: -drive * 0.08,
        hands: [{ x: grip.x - 5 * Math.sin(shaft), y: grip.y - 5 * Math.cos(shaft) }, grip],
        feet: [
          { x: -4.8, y: 0 },
          { x: 5, y: -0.5 },
        ],
        sway: drive * 0.16,
        grip,
        shaft,
        immersion: originEase((returning - 0.25) / 0.75),
      });
    }
    function originWakePose(age) {
      const shift = originEase((age - 0.8) / 1.4),
        rise = originEase((age - 1.8) / 2);
      const step = originEase((age - 3.55) / 0.8),
        liftHead = originEase((age - 1.75) / 1.15);
      const hip = { x: -4 + shift * 4 + step * 1.25, y: -4 - 7.8 * rise };
      const lean = 0.85 * (1 - rise) + 0.07;
      const brace = originEase((age - 1.3) / 1.55),
        relax = originEase((age - 3.15) / 1.35);
      const shoulderY = hip.y - 8.7 * Math.cos(lean) + Math.sin(lean);
      const shoulderX = hip.x + Math.cos(lean) + 8.7 * Math.sin(lean);
      return rigAdaptPose({
        hip,
        lean,
        look: 0.26 - 0.36 * liftHead,
        gaze: originEase((age - 1.3) / 0.48),
        sway: 0,
        feet: [
          { x: -7 + 6 * step, y: -1.35 * Math.sin(Math.PI * step) },
          { x: 4, y: 0 },
        ],
        hands: [
          { x: shoulderX - 6.8 + 2.3 * relax, y: shoulderY + 7.1 + relax * 3 },
          { x: 9.6 - 4.3 * brace - 2.8 * relax, y: -0.9 - 5.9 * brace - 3 * relax },
        ],
      });
    }
    function drawOriginStorm(g, age, reduce, view) {
      const wave = reduce ? age * 0.22 : age;
      const rise = originEase((age - 4.55) / 1.45),
        impact = originEase((age - 5.92) / 0.24),
        drift = Math.max(0, age - 6.14);
      const sky = g.createLinearGradient(0, 0, 0, 280);
      sky.addColorStop(0, "#162733");
      sky.addColorStop(0.46, "#43555d");
      sky.addColorStop(0.47, "#234c5f");
      sky.addColorStop(1, "#102831");
      g.fillStyle = sky;
      originCineFill(g, view);
      for (let i = 0; i < 6; i++) {
        const cy = view.top + (127 - view.top) * (0.18 + i * 0.102),
          span = (view.right - view.left) * (0.56 + i * 0.06);
        const mist = g.createRadialGradient(
          140 + i * 35 - wave * 5,
          cy,
          8,
          140 + i * 35 - wave * 5,
          cy,
          span,
        );
        mist.addColorStop(0, i % 2 ? "#59697165" : "#0c1a247e");
        mist.addColorStop(1, "#1b2e3900");
        g.fillStyle = mist;
        g.fillRect(view.left, view.top, view.right - view.left, 127 - view.top);
      }
      for (let i = 0; i < 4; i++)
        originSeaBand(
          g,
          view,
          127 + i * 21,
          wave + i * 0.53,
          7 + i * 1.5,
          ["#345968", "#294e5f", "#305a66", "#284b5c"][i],
        );
      drawOriginSeaTexture(g, view, wave, "#86b2b42e", 132);
      const emerge = originEase((age - 3.55) / 1.72),
        fall = originEase((age - 6.14) / 0.95);
      const x = 218 + age * 6 + Math.sin(wave * 2) * 7 + impact * 12,
        y = 169 + Math.sin(wave * 3) * 7 - rise * 5 + impact * 13 + fall * 29;
      const tilt = Math.sin(wave * 2) * 0.1 - rise * 0.23 + impact * 0.59;
      g.save();
      g.translate(x, y);
      g.rotate(tilt);
      const depth = 210 * (1 - emerge) + fall * 210;
      if (age > 2.5 && fall < 1) {
        g.save();
        g.globalAlpha = originEase((age - 2.5) / 1.3) * (1 - fall);
        iconOval(g, 2, 40, 183, 30, "#142f3e", -0.04);
        g.translate(0, depth);
        for (const side of [-1, 1]) {
          g.save();
          g.translate(side * 5, -88);
          g.scale(side * 1.63, side > 0 ? 2.48 : 2.14);
          adventurerForm(
            g,
            "#374356",
            () => {
              g.moveTo(9, 108);
              g.bezierCurveTo(28, 68, 82, 59, 94, 23);
              g.bezierCurveTo(106, -12, 75, -40, 65, -17);
              g.bezierCurveTo(78, -29, 91, -9, 80, 13);
              g.bezierCurveTo(65, 38, 12, 43, -15, 89);
            },
            "#243544",
          );
          adventurerLine(g, "#89696a", 3, () => {
            g.moveTo(18, 75);
            g.bezierCurveTo(58, 42, 100, 28, 87, -8);
          });
          for (let i = 0; i < 8; i++) {
            const u = i / 7,
              px = 38 + 51 * Math.sin(u * 1.5),
              py = 62 - u * 65;
            iconOval(g, px, py, 3.8 - u * 2, 2.2 - u, "#c39887", -0.72);
            iconOval(g, px, py, 1.7 - u, 0.9, "#674e56", -0.72);
          }
          g.restore();
        }
        g.restore();
      }
      drawBrokenOriginRaft(g, 0, 0, 2.2, 0, { logs: drift === 0, ties: impact < 0.35, detached: drift > 0 });
      if (emerge > 0 && fall < 1) {
        g.save();
        g.translate(-27, depth - 4);
        g.scale(1.65, 1.65);
        g.globalAlpha = emerge * (1 - fall);
        adventurerForm(
          g,
          "#635369",
          () => {
            g.moveTo(84, 75);
            g.bezierCurveTo(53, 51, 32, 31, 40, 7);
            g.bezierCurveTo(47, -11, 61, -9, 60, 2);
            g.quadraticCurveTo(56, -3, 52, 7);
            g.bezierCurveTo(45, 25, 70, 38, 96, 48);
          },
          "#303243",
        );
        for (let i = 0; i < 5; i++) iconOval(g, 46 + i * i * 0.85, 9 + i * 6, 2.8, 1.7, "#c89986", 0.65);
        g.restore();
      }
      if (age < 8) {
        const pose = originRowPose(wave, impact);
        const slip = originEase(drift / 1.05);
        pose.hands[1].x += 5 * slip;
        pose.hands[1].y -= 3 * slip;
        pose.feet[0].y -= 4 * slip;
        g.save();
        g.translate(-19 + 40 * slip, -13 + 122 * slip - 58 * Math.sin(Math.PI * slip));
        g.rotate(1.05 * slip);

        if (drift === 0) {
          const gx = pose.grip.x * 2.35,
            gy = pose.grip.y * 2.35;
          g.save();
          g.translate(gx, gy);
          g.rotate(-pose.shaft);
          adventurerLine(g, "#694635", 1.9, () => {
            g.moveTo(0, -16);
            g.lineTo(0, 61);
          });
          adventurerForm(
            g,
            "#ad784a",
            () => {
              g.moveTo(-0.9, 49);
              g.quadraticCurveTo(-4, 54, -3.2, 67);
              g.quadraticCurveTo(0, 73, 3.2, 67);
              g.quadraticCurveTo(4, 54, 0.9, 49);
            },
            "#775439",
          );
          g.restore();
          const waterY = 37,
            depth = gy + 70 * Math.cos(pose.shaft) - waterY;
          if (depth > 0) {
            const waterX = gx + (waterY - gy) * Math.tan(pose.shaft);
            g.save();
            g.globalAlpha = Math.min(0.78, depth * 0.13);
            g.strokeStyle = "#d4e8db";
            g.lineWidth = 1;
            g.beginPath();
            g.ellipse(waterX, waterY, 3 + depth * 0.85, 1.3, 0, 0, Math.PI * 2);
            g.stroke();
            g.restore();
          }
        }
        g.save();
        g.lineJoin="round";g.lineCap="round";
        drawOriginActor(g, 0, 0, 2.35, pose);
        g.restore();
        g.restore();
      }
      g.restore();
      if (drift > 0) {
        for (const dir of [-1, 1]) {
          g.save();
          g.translate(x + dir * (19 + drift * 120), y + 12 + drift * 51);
          g.rotate(dir * (0.21 + drift * 2.6));
          g.scale(1.7, 1.7);
          drawOriginLog(g, -12, 13, 0, 2.4, true, dir + 1);
          g.restore();
        }
        g.save();
        g.translate(x + 33 + drift * 98, y - 32 + drift * 38);
        g.rotate(0.8 + drift * 4);
        drawOriginPaddle(g, 0, 0);
        g.restore();
        for (let i = 0; i < 13; i++) {
          const ax = (i - 6) * 9,
            dy = (i % 4) * 5;
          iconOval(
            g,
            x + ax * drift * 2,
            y - 30 - dy - 112 * drift + drift * drift * 120,
            2.6,
            1.2,
            "#b7d4c9",
            -0.4,
          );
        }
      }
      if (drift > 0 && drift < 1.15) {
        g.save();
        g.globalAlpha = 1 - drift / 1.15;
        for (let i = 0; i < 36; i++) {
          const dx = ((i * 29) % 73) - 36,
            length = 5 + (i % 4);
          const sx = x - 12 + dx * (0.4 + drift * 2.6),
            sy = 176 - (30 + (i % 12) * 7) * drift + 115 * drift * drift;
          adventurerLine(g, i % 3 ? "#c4ddd7" : "#a3bcb6", i % 2 ? 1 : 0.6, () => {
            g.moveTo(sx, sy);
            g.lineTo(sx + Math.sign(dx) * length, sy + length * 0.4);
          });
        }
        g.restore();
      }
      g.save();
      g.globalAlpha *= .48 + .42 * Math.min(1, drift);
      originSeaBand(g, view, 214 - rise * 7, wave + 1.4, 13, "#294f5c");
      originSeaBand(g, view, 241, wave + 0.35, 13, "#244653");
      originSeaBand(g, view, 216 - rise * 9, wave + 1.4, 15, "#6f9b9d", true);
      drawOriginSeaTexture(g, view, wave * 0.69, "#9fc1bd32", 222);
      g.restore();
      // Gerbe d'eau à l'endroit où le héros tombe.
      const splash = drift - 0.58;
      if (splash > 0 && splash < 0.8) {
        const k = splash / 0.8,
          sx = x + 14,
          sy = 207 - rise * 7;
        g.save();
        g.globalAlpha = 1 - k;
        for (let i = 0; i < 14; i++) {
          const dir = (i / 13 - 0.5) * 2.4,
            speed = 55 + (i % 4) * 18;
          iconOval(
            g,
            sx + Math.sin(dir) * speed * k * 1.2,
            sy - Math.cos(dir) * speed * k * 1.6 + 120 * k * k,
            3.2 - 1.6 * k,
            2 - k,
            "#e4f0e6",
            dir,
          );
        }
        g.strokeStyle = "#d4e8db";
        g.lineWidth = 1.4;
        g.beginPath();
        g.ellipse(sx, sy + 2, 10 + 44 * k, 2.5 + 6 * k, 0, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      if (!reduce) {
        g.strokeStyle = "#bbcdd244";
        g.lineWidth = 0.9;
        g.beginPath();
        const width = view.right - view.left,
          height = view.bottom - view.top;
        for (let i = 0; i < 103; i++) {
          const x = view.left + width * ((i * 0.6180339 + wave * 0.14) % 1),
            y = view.top + height * ((i * 0.371 + wave * (0.48 + (i % 6) * 0.032)) % 1);
          const length = 6 + (i % 9) * 2.7;
          g.moveTo(x, y);
          g.lineTo(x - length * 0.44, y + length);
        }
        g.stroke();
      }
      if (age > 7.1) {
        g.fillStyle = "rgba(9,17,23," + originEase((age - 7.1) / 0.85) + ")";
        originCineFill(g, view);
      }
    }

    function drawOriginDawn(g, a, reduce, view, wakeTime = 0, preview = null, wave = a) {
      const approach = originEase(a / 3.6);
      const dawn = g.createLinearGradient(0, 0, 0, 280);
      dawn.addColorStop(0, "#e0b78a");
      dawn.addColorStop(0.29, "#f3d39b");
      dawn.addColorStop(0.31, "#62a8a6");
      dawn.addColorStop(1, "#a8c3aa");
      g.fillStyle = dawn;
      originCineFill(g, view);
      const halo = g.createRadialGradient(362, 54, 8, 362, 54, 117);
      halo.addColorStop(0, "#fff2cb90");
      halo.addColorStop(1, "#fff2cb00");
      g.fillStyle = halo;
      originCineFill(g, view);
      iconOval(g, 362, 54, 16, 16, "#f6e8c1");
      adventurerForm(
        g,
        "#718e8f88",
        () => {
          g.moveTo(0, 86);
          g.quadraticCurveTo(26, 62, 65, 74);
          g.quadraticCurveTo(102, 60, 150, 86);
        },
        null,
      );
      for (let i = 0; i < 4; i++)
        originSeaBand(g, view, 103 + i * 19, reduce ? i : wave * 0.48 + i, 3, "#9bc4b5", true);
      const focus = originEase((a - 7) / 3.7),
        close = originEase((a - 0.65) / 1.9),
        scale = 0.98 + approach * 0.23 + close * 0.53 + focus * 0.22;
      g.save();
      g.translate(240, 146);
      g.scale(scale, scale);
      g.translate(-240 + close * 23 + focus * 53, -146 - close * 16 - focus * 34);
      const shore = () => {
        g.moveTo(-120, 239);
        g.bezierCurveTo(80, 233, 249, 133, 575, 118);
      };
      g.fillStyle = "#efd29b";
      g.beginPath();
      shore();
      const left = Math.min(-470, view.left - 320),
        right = Math.max(950, view.right + 320);
      g.lineTo(right, 118);
      g.lineTo(right, view.bottom + 280);
      g.lineTo(left, view.bottom + 280);
      g.lineTo(left, 239);
      g.fill();
      for (let i = 0; i < 2; i++) {
        g.save();
        g.translate(0, Math.sin(wave * 1.6 + i) * 3 - i * 6);
        adventurerLine(g, i ? "#c9e1cb" : "#fbf2d6", i ? 2.4 : 4, shore);
        g.restore();
      }
      g.save();
      g.strokeStyle = "#b3825847";
      g.lineWidth = 0.8;
      g.beginPath();
      for (let i = 0; i < 110; i++) {
        const sx = left + (((i * 193) % 997) / 997) * (right - left),
          sy = 245 + (((i * 71) % 531) / 531) * Math.max(70, view.bottom - 210);
        g.moveTo(sx, sy);
        g.lineTo(sx + 1.7 + (i % 3), sy + 0.25);
      }
      g.stroke();
      g.restore();
      drawBrokenOriginRaft(g, 334, 176, 2.15, -0.28, {});
      g.save();
      g.translate(334, 176);
      g.rotate(-0.28);
      for (let i = 0; i < 3; i++) {
        g.strokeStyle = "#68473c";
        g.lineWidth = 1.3;
        g.beginPath();
        g.ellipse(-8 + i * 13, 3 + i * 0.5, 5.2 - i * 0.5, 2.8 - i * 0.22, -0.2, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
      const landing = originEase((a - 3.65) / 2.45),
        wash = 1 - landing;
      const drift = originEase(a / 5.8),
        bob = reduce ? 0 : Math.sin(wave * 2.7) * 3 * wash;
      const release = originEase((a - 6.1) / 0.78);
      const ax = 117 + 65 * drift - 20 * release,
        ay = 173 + 52 * landing + bob;
      const ropeX = 117 + 65 * drift + 20,
        ropeY = ay - 8;
      const pose = originWakePose(wakeTime),
        width = originWidth();
      pose.hip.x -= 5 * wash;
      pose.hip.y -= 2 * wash;
      pose.lean += 0.22 * wash;
      pose.feet[0].x -= 15 * wash;
      pose.feet[1].x -= 16 * wash;
      pose.feet[0].y += 5 * wash;
      pose.feet[1].y += 4 * wash;
      // Nouvelles proportions (bras plus courts) : le héros reste collé au bois tant qu'il le tient.
      const hold = 5 * (1 - release);
      pose.hip.x += hold;
      pose.feet[0].x += hold;
      pose.feet[1].x += hold;
      pose.look += 0.3 * (1 - originEase((a - 2) / 1.3));
      const hand = pose.hands[1];
      hand.x = hand.x * release + ((ropeX - ax) / 2.48) * (1 - release);
      hand.y = hand.y * release + ((ropeY - ay) / 2.48) * (1 - release);
      // Use the same crest for the silhouette, the timber and the surface highlight.
      const crestY = (x) =>
        ay - 6 + landing * 14 + wash * 1.25 * Math.sin((x - ax) * 0.054 + (reduce ? 0 : wave * 1.8));
      const crest = new Path2D(),
        startX = ax - 120,
        endX = ropeX + 66;
      crest.moveTo(startX, crestY(startX));
      for (let x = startX + 2; x < endX; x += 2) crest.lineTo(x, crestY(x));
      crest.lineTo(endX, crestY(endX));
      g.save();
      const above = new Path2D(crest);
      above.lineTo(endX, ay - 200);
      above.lineTo(startX, ay - 200);
      above.closePath();
      const below = new Path2D(crest);
      below.lineTo(endX, ay + 200);
      below.lineTo(startX, ay + 200);
      below.closePath();
      function actor(){
        g.save();g.translate(ax,ay);
        if(preview)preview(g,0,0,2.48);
        else drawOriginActor(g,0,0,2.48,pose);
        g.restore();
      }
      if(wash>0){
        g.save();g.clip(below);g.globalAlpha=1-wash*.68;actor();g.restore();
      }
      if (landing > 0.78)
        adventurerLine(g, "#c4a16e", 1, () => {
          g.moveTo(ropeX - 21, ropeY - 3);
          g.quadraticCurveTo(ropeX - 12, ropeY + 2, ropeX, ropeY + 3);
        });
      g.save();if(wash>0)g.clip(above);
      drawDriftTimber(g, ropeX + 4.5, ropeY, 1.12);
      actor();g.restore();
      if (!preview && release < 1) {
        g.save();
        g.globalAlpha = 1 - release;
        iconOval(g, ax + hand.x * 2.48, ay + hand.y * 2.48, 2.6, 1.8, originTone("#dda98b"), -0.4, "#694b3c");
        g.restore();
      }
      g.restore();
      if (wash > 0) {
        g.save();
        const foam = g.createLinearGradient(startX, 0, endX, 0);
        foam.addColorStop(0, "transparent");
        foam.addColorStop(0.32, "#b2d2c8");
        foam.addColorStop(0.72, "#e2ecdb");
        foam.addColorStop(1, "transparent");
        g.globalAlpha = wash * 0.83;
        g.lineWidth = 1.25;
        g.strokeStyle = foam;
        g.stroke(crest);
        g.restore();
      }
      if (a < 3) {
        g.save();
        g.translate(81 - a * 25, 207 + Math.sin(a * 2) * 2);
        g.rotate(0.2 + a * 0.16);
        drawOriginPaddle(g, 0, 0);
        g.restore();
      }

      if (wash > 0) {
        g.save();
        g.globalAlpha = wash * 0.78;
        adventurerLine(g, "#f3f3db", 2, () => {
          g.moveTo(117, 221 - 13 * wash);
          g.quadraticCurveTo(162, 232 - 12 * wash, 201, 221 - 14 * wash);
          g.quadraticCurveTo(226, 210, 243, 213 - 13 * wash);
        });
        g.restore();
      }
      g.restore();
      if (a < 0.75) {
        g.fillStyle = "rgba(12,23,28," + (1 - originEase(a / 0.75)) + ")";
        originCineFill(g, view);
      }
    }
    function showOriginIntro() {
      const box = originView("Le matin du naufrage", true);
      box.querySelector("#originTitle").style.cssText="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;";
      const scene = document.createElement("div");
      scene.className = "originScene";
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      scene.append(canvas);
      box.append(scene);
      const g = canvas.getContext("2d");
      const controls = document.createElement("div");
      controls.className = "originCineControls";
      box.append(controls);
      const started = performance.now(),
        reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let next = 0,
        closed = false,
        lastCue = -1;
      const soundCues = [
        [0, () => noise(2.3, 0.13, 790)],
        [3.5, () => tone(42, 1.35, "sine", 0.095, 0, -13)],
        [
          5.95,
          () => {
            noise(0.42, 0.26, 650);
            tone(94, 0.21, "triangle", 0.15, 0, -58);
            noise(0.32, 0.16, 1950, 0.16);
          },
        ],
        [
          6.72,
          () => {
            noise(0.5, 0.13, 900);
            noise(0.25, 0.07, 2100, 0.08);
          },
        ],
        [ORIGIN_DAWN, () => noise(1.55, 0.11, 1300)],
        [
          ORIGIN_DAWN + 1.65,
          () => {
            noise(0.14, 0.11, 730);
            noise(0.12, 0.08, 810, 0.2);
          },
        ],
        [ORIGIN_DAWN + 2.6, () => noise(0.3, 0.08, 1650)],
      ];
      const go = () => {
        if (closed) return;
        closed = true;
        cancelAnimationFrame(next);
        openOriginCreator(true);
      };
      const skip = originButton(originActions(controls), "Passer la cinématique", go);
      skip.focus();
      function frame(now) {
        if (closed) return;
        const age = Math.min(ORIGIN_CINE_END, (now - started) / 1000);
        let cue = lastCue;
        while (cue + 1 < soundCues.length && age >= soundCues[cue + 1][0]) cue++;
        if (cue !== lastCue) {
          lastCue = cue;
          if (age - soundCues[cue][0] < 0.42) soundCues[cue][1]();
        }
        const density = displayBudget(scene.clientWidth,scene.clientHeight,displayDPR());
        const width = Math.max(1, Math.round(scene.clientWidth * density)),
          height = Math.max(1, Math.round(scene.clientHeight * density));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        const view = originCineViewport(width, height);
        g.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
        if (age < ORIGIN_DAWN) {
          if (height > width) {
            // Portrait : caméra serrée qui suit le radeau, sans recul avant l'attaque.
            const cx = 205 + Math.min(age, 7) * 6,
              cy = 160;
            g.translate(240, 140);
            g.scale(1.8, 1.8);
            g.translate(-cx, -cy);
          } else {
            const zoom = 1 + 0.18 * (1 - originEase((age - 1.55) / 1.25));
            g.translate(222, 153);
            g.scale(zoom, zoom);
            g.translate(-222, -153);
          }
          drawOriginStorm(g, age, reduce, view);
        } else {
          const r = age - ORIGIN_DAWN;
          drawOriginDawn(
            g,
            originDawnTime(Math.min(r, ORIGIN_LANDED - ORIGIN_DAWN)),
            reduce,
            view,
            4.55 * originEase((age - ORIGIN_LANDED) / (ORIGIN_CINE_END - ORIGIN_LANDED)),
            null,
            r,
          );
          const out = originEase((age - ORIGIN_CINE_END + 0.25) / 0.25);
          if (out > 0) {
            g.fillStyle = "rgba(18,39,51," + out + ")";
            originCineFill(g, view);
          }
        }
        if (age >= ORIGIN_CINE_END) {
          go();
          return;
        }
        next = requestAnimationFrame(frame);
      }
      next = requestAnimationFrame(frame);
    }
    function openOriginCreator(intro) {
      if (!intro && partie.originCustomUsed) return;
      const currentHair = hairStage(),
        currentBeard = beardStage();
      originDraft = { ...partie.originLook };
      if (!intro) {
        originDraft.hair = currentHair;
        originDraft.beard = currentBeard;
      }
      const initialHair = originDraft.hair,
        initialBeard = originDraft.beard;
      const box = originView(intro ? "Qui es-tu, naufragé\u00a0?" : "Personnaliser ton aventurier", intro);
      if (intro) {
        box.classList.add("originFadeIn");
        originOverlay.classList.add("originCreator");
      }
      const stage = document.createElement("div");
      stage.className = intro ? "originScene" : "originStage";
      const canvas = document.createElement("canvas");
      canvas.width = 380;
      canvas.height = 350;
      canvas.setAttribute("aria-label", "Aperçu de l’aventurier");
      stage.append(canvas);
      box.append(stage);
      let direction = 0,
        world = false;
      const views = ["De face", "Profil droit", "De dos", "Profil gauche"];
      const angles = [Math.PI / 2, 0, -Math.PI / 2, Math.PI];
      const panel = intro ? document.createElement("div") : box;
      if (intro) {
        panel.className = "beachCreator";
        box.append(panel);
      }
      let previewResize;
      const controls = originActions(intro ? stage : panel);
      if (intro) controls.classList.add("beachTurn");
      let frame = 0,
        progress = 1,
        previous = 0;
      function rotate(step) {
        cancelAnimationFrame(frame);
        previous = direction;
        direction = (direction + step + 4) % 4;
        const start = performance.now(),
          duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 150;
        function turn(now) {
          progress = duration ? Math.min(1, (now - start) / duration) : 1;
          draw();
          if (progress < 1) frame = requestAnimationFrame(turn);
        }
        turn(start);
      }
      const spin = originButton(controls, "‹", () => rotate(-1));
      spin.setAttribute("aria-label", "Tourner à gauche");
      const labelView = document.createElement("span");
      controls.append(labelView);
      const nextView = originButton(controls, "›", () => rotate(1));
      nextView.setAttribute("aria-label", "Tourner à droite");
      const zoom = originButton(controls, "Voir en jeu", () => {
        world = !world;
        draw();
      });
      zoom.hidden = intro;
      canvas.style.touchAction = "pan-y";
      let swipe = null;
      canvas.onpointerdown = (e) => {
        if (e.isPrimary) {
          swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
          canvas.setPointerCapture(e.pointerId);
        }
      };
      canvas.onpointercancel = () => {
        swipe = null;
      };
      canvas.onpointerup = (e) => {
        if (!swipe || swipe.id !== e.pointerId) return;
        const dx = e.clientX - swipe.x,
          dy = e.clientY - swipe.y;
        swipe = null;
        if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy)) rotate(dx > 0 ? 1 : -1);
      };
      function preview(c, x, y, size) {
        const view = progress < 0.5 ? previous : direction;
        // Juste après le naufrage, le héros n'a plus d'arme.
        const weapon = partie.outfit.weapon;
        if (intro) partie.outfit.weapon = null;
        try {
          c.save();
          c.translate(x, y);
          c.scale(1 - 0.14 * Math.sin(Math.PI * progress), 1);
          drawWalkingAdventurer(c, 0, 0, angles[view], 0, false, size, true);
          c.restore();
        } finally {
          partie.outfit.weapon = weapon;
        }
        labelView.textContent = views[direction];
      }
      const heading = box.querySelector("h2");
      function draw() {
        const c = canvas.getContext("2d");
        if (intro) {
          const d = displayBudget(stage.clientWidth,stage.clientHeight,displayDPR()),
            w = Math.max(1, Math.round(stage.clientWidth * d)),
            h = Math.max(1, Math.round(stage.clientHeight * d));
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
          // Zone libre pour le personnage : au-dessus du panneau en portrait, à sa gauche en paysage.
          const box = panel.getBoundingClientRect(),
            side = box.top < 4 && box.left > 0;
          const aw = side ? Math.max(1, box.left * d) : w,
            ah = side ? h : Math.max(1, box.top * d);
          const head = (heading.getBoundingClientRect().bottom + 6) * d,
            row = 56 * d;
          const room = Math.max(1, ah - head - row);
          const scale = Math.min(aw / 222, room / 208) * 1.3;
          const x = aw / 2 - 150 * scale,
            y = head + room * 0.42 - 170 * scale;
          controls.style.left = "8px";
          controls.style.width = Math.max(0, aw / d - 16) + "px";
          controls.style.top = (ah - row * 0.55) / d + "px";
          const v = {
            scale,
            x,
            y,
            left: -x / scale,
            right: (w - x) / scale,
            top: -y / scale,
            bottom: (h - y) / scale,
          };
          c.setTransform(scale, 0, 0, scale, x, y);
          drawOriginDawn(c, ORIGIN_DAWN_LANDED, true, v, 4.55, preview);
          return;
        }
        c.clearRect(0, 0, 380, 350);
        const scale = world ? Math.max(2, ADVENTURER_SCALE * zoomCur * 2) : 9.35;
        preview(c, 190, 306, scale);
        zoom.textContent = world ? "Voir de près" : "Voir en jeu";
        zoom.setAttribute("aria-pressed", String(world));
      }
      const fields = document.createElement("div");
      fields.className = "originFields";
      panel.append(fields);
      // Choix directs : pastilles pour les couleurs, flèches pour les formes. Le héros change tout de suite.
      const refresh = [];
      const update = () => {
        for (const f of refresh) f();
        draw();
      };
      function option(title) {
        const cell = document.createElement("div"),
          label = document.createElement("span");
        cell.className = "originOpt";
        cell.setAttribute("role", "group");
        label.textContent = title;
        label.id = "originOpt" + refresh.length;
        cell.setAttribute("aria-labelledby", label.id);
        cell.append(label);
        fields.append(cell);
        return { cell, label };
      }
      function stepper(title, key, labels) {
        const { cell } = option(title),
          row = document.createElement("div"),
          value = document.createElement("output");
        row.className = "originStep";
        value.setAttribute("aria-live", "polite");
        const move = (step) => {
          originDraft[key] = (originDraft[key] + step + labels.length) % labels.length;
          update();
        };
        const back = originButton(row, "‹", () => move(-1));
        back.setAttribute("aria-label", title + " : choix précédent");
        row.append(value);
        const next = originButton(row, "›", () => move(1));
        next.setAttribute("aria-label", title + " : choix suivant");
        cell.append(row);
        refresh.push(() => {
          value.textContent = labels[originDraft[key]];
        });
        return cell;
      }
      function swatches(title, key, labels, colors, values = colors) {
        const part = option(title),
          row = document.createElement("div");
        row.className = "originSwatches";
        const buttons = labels.map((name, i) => {
          const b = originButton(row, "", () => {
            originDraft[key] = values[i];
            update();
          });
          b.style.background = colors[i];
          b.setAttribute("aria-label", name);
          b.title = name;
          return b;
        });
        part.cell.append(row);
        refresh.push(() =>
          buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(originDraft[key] === values[i]))),
        );
        return part;
      }
      const skinColor = (shift) =>
        "rgb(" +
        [1, 3, 5]
          .map((i, j) =>
            Math.max(0, parseInt("dda98b".slice(i - 1, i + 1), 16) - Math.round(shift * [0.88, 1, 1.07][j])),
          )
          .join(",") +
        ")";
      const nameRow = document.createElement("div");
      nameRow.className = "originNameRow";
      fields.append(nameRow);
      const label = document.createElement("label"),
        name = document.createElement("input");
      label.textContent = "Nom";
      name.maxLength = 22;
      name.placeholder = "Aventurier";
      name.value = originDraft.name;
      name.addEventListener("input", () => {
        originDraft.name = name.value;
      });
      label.append(name);
      nameRow.append(label);
      if (intro)
        originButton(nameRow, "🎲 Au hasard", () => {
          const pick = (n) => Math.floor(Math.random() * n);
          originDraft.body = pick(ORIGIN_WIDTHS.length);
          originDraft.skin = pick(ORIGIN_TONES.length);
          originDraft.hair = pick(ORIGIN_HAIR_DAYS.length);
          originDraft.beard = pick(ORIGIN_BEARD_DAYS.length);
          originDraft.hairColor = ORIGIN_HAIR[pick(ORIGIN_HAIR.length)];
          originDraft.bandana = ORIGIN_BANDANAS[pick(ORIGIN_BANDANAS.length)];
          update();
        }).className = "originRandom";
      stepper("Silhouette", "body", ["Fine", "Athlétique", "Robuste"]);
      swatches(
        "Teint",
        "skin",
        ["Clair", "Doré", "Brun", "Foncé"],
        ORIGIN_TONES.map(skinColor),
        ORIGIN_TONES.map((_, i) => i),
      );
      stepper("Coiffure", "hair", ["Crâne rasé", "Court", "Fourni", "À la nuque", "Aux épaules"]);
      const hairColor = swatches(
        "Couleur des cheveux",
        "hairColor",
        ["Châtain", "Noir", "Roux", "Blond", "Gris"],
        ORIGIN_HAIR,
      );
      stepper("Barbe", "beard", ["Rasée", "Naissante", "Courte", "Fournie", "Très longue"]);
      swatches("Bandana", "bandana", ["Rouge", "Bleu", "Vert", "Prune", "Ocre"], ORIGIN_BANDANAS);
      // La barbe prend la couleur des cheveux : la couleur ne disparaît que si tout est rasé.
      refresh.push(() => {
        const hair = originDraft.hair > 0,
          beard = originDraft.beard > 0;
        hairColor.cell.style.visibility = hair || beard ? "visible" : "hidden";
        hairColor.label.textContent =
          hair && beard ? "Cheveux et barbe" : beard ? "Couleur de la barbe" : "Couleur des cheveux";
      });
      if (intro) {
        const note = document.createElement("p");
        note.className = "originNote";
        note.textContent =
          "Tes cheveux et ta barbe pousseront avec le temps. Tu pourras retoucher ton apparence une fois plus tard.";
        panel.append(note);
      }
      if(intro){
        const tabs=document.createElement("div");tabs.className="originActions";
        const options=Array.from(fields.querySelectorAll(".originOpt"));
        const groups=[[0,1],[2,3,4],[5]];
        function showGroup(i){options.forEach((o,j)=>o.hidden=!groups[i].includes(j));for(const [j,b] of Array.from(tabs.children).entries())b.setAttribute("aria-pressed",String(i===j));requestAnimationFrame(draw);}
        ["Corps","Cheveux et barbe","Bandana"].forEach((label,i)=>originButton(tabs,label,()=>showGroup(i)));
        panel.insertBefore(tabs,fields);showGroup(0);
        const style=document.createElement("style");style.textContent="#originOverlay .originOpt[hidden]{display:none!important} #originOverlay button{min-height:44px} #originOverlay .beachCreator .originActions{flex-wrap:wrap}";box.append(style);
      }
      for (const f of refresh) f();
      const actions = originActions(panel);
      if (!intro)
        originButton(actions, "Annuler", () => {
          originDraft = null;
          originOverlay.hidden = true;
          renderCharacter();
        });
      const confirm = originButton(actions, intro ? "Commencer l’aventure" : "Confirmer", () => {
        cancelAnimationFrame(frame);
        previewResize?.disconnect();
        const look = normalizeOriginLook(originDraft);
        if (intro || look.hair !== initialHair) {
          partie.hairSince = partie.dayT - ORIGIN_HAIR_DAYS[look.hair] * DAY_LENGTH;
          partie.hairShaved = look.hair === 0;
        }
        if (intro || look.beard !== initialBeard)
          partie.beardSince = partie.dayT - ORIGIN_BEARD_DAYS[look.beard] * DAY_LENGTH;
        partie.originLook = look;
        originDraft = null;
        if (!intro) partie.originCustomUsed = true;
        originOverlay.hidden = true;
        if (intro) {
          partie.origin.introDone = true;
          footClearOfTrees();cam.x=foot.x;cam.y=foot.y;
          // A short visual reveal, independent of the game simulation.
          const veil=document.createElement("div");
          veil.setAttribute("aria-hidden","true");
          veil.style.cssText="position:fixed;inset:0;background:#171c1c;opacity:1;z-index:2147483647;pointer-events:none;transition:opacity 900ms ease-out";
          document.body.appendChild(veil);
          requestAnimationFrame(()=>requestAnimationFrame(()=>{veil.style.opacity="0";}));
          setTimeout(()=>veil.remove(),1100);
          paused = false;
        } else {
          originCustomize.hidden = true;
          document.getElementById("characterTitle").textContent = look.name || "Personnage";
          renderCharacter();
        }
        saveGame();
      });
      if (intro) {
        previewResize = new ResizeObserver(draw);
        previewResize.observe(stage);
        previewResize.observe(panel);
      }
      draw();
      (intro ? confirm : spin).focus();
    }

    initBars();
    loadGame();
    if (partie.origin && !partie.origin.boarded) wakeOnOriginBeach();
    if (betaMode) {
      const savedHull = boatParts.coque;
      if (betaRequestedHull !== null && (savedHull !== betaRequestedHull || !getSavedGame()))
        selectBetaHull(betaRequestedHull);
      else {
        betaHull.value = String(savedHull);
        betaFlag.textContent = "Bêta · " + hullDef().name;
      }
    } else betaHull.value = String(boatParts.coque);
    updateBetaComparison();
    if (!partie.baitInit) {
      partie.baitInit = true;
      addRes("r:appat1", 10);
    }
    checkDay();
    checkCollections(true);
    updateVillage(true);
    setInterval(saveGame, 2000);
    addEventListener("pagehide", saveGame);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        saveGame();
        if (crew.playing > 0) {
          crew.playing = 0;
          crew.nextTune = 4;
          stopShanty();
        }
      }
    });
    // Nouvelle partie (confirmation dans le panneau)
    const resetBtn = document.getElementById("resetBtn"),
      resetAsk = document.getElementById("resetAsk");
    resetBtn.addEventListener("click", () => {
      resetBtn.hidden = true;
      resetAsk.hidden = false;
    });
    document.getElementById("resetNo").addEventListener("click", () => {
      resetBtn.hidden = false;
      resetAsk.hidden = true;
    });
    async function resetCurrentGame() {
      if (resetting) return;
      resetting = true;
      try {
        lab08LocalStorage.setItem(SAVE_RESET, "1");
      } catch (e) {
        resetting = false;
        alert("Impossible de réinitialiser la sauvegarde.");
        return;
      }
      nativePending = null;
      try {
        for (const key of Object.keys(lab08LocalStorage)) {
          const card = key.startsWith("mer-carte-") && key.endsWith("-beta") === betaMode;
          if (card || key === progressKey("mer-tuto-peche") || key === SAVE_KEY || key === SAVE_BACKUP)
            lab08LocalStorage.removeItem(key);
        }
        if (!betaMode) lab08LocalStorage.removeItem("mer-help-n");
      } catch (e) {
        console.warn("Nettoyage de la sauvegarde incomplet", e);
      }
      if (!betaMode) {
        try {
          await nativePrefs()?.remove({ key: SAVE_KEY + "-natif" });
        } catch (e) {
          console.warn("Nettoyage de la copie native impossible", e);
        }
      }
      const url = new URL(location.href);
      if (betaMode) {
        url.searchParams.delete("bateau-beta");
        url.searchParams.set("beta", "1");
      }
      location.replace(url.href);
    }
    document.getElementById("resetYes").addEventListener("click", resetCurrentGame);

    // Résolution adaptative : baisse la définition si le jeu rame, la remonte quand ça va mieux
    const merResolutionController=merCreateResolutionController();
    window.__merAdaptiveStats=()=>merResolutionController.stats();
    document.addEventListener("visibilitychange",()=>merResolutionController.reset());
    const MER_PERF = { frames: 0, totalMs: 0, maxMs: 0, lastReport: 0 };
    // Diagnostic non intrusif : consulter window.MER_PERF dans la console.
    window.MER_PERF = MER_PERF;

    function adaptRes(rawDt) {
      const active=!document.hidden&&!skipAdapt&&!paused&&!window.TITLE_ON&&tune.hidden;
      const next=merResolutionController.sample(rawDt,active,curDPR,MAXDPR);
      if(next!==curDPR){curDPR=next;resize();}
    }
    // Discrète écume dynamique, limitée à quelques traits pour les appareils mobiles.
    function drawMerFoam() {
      if (
        ecoMode ||
        paused ||
        document.hidden ||
        !boat ||
        !Number.isFinite(boat.vx) ||
        !Number.isFinite(boat.vy)
      )
        return;
      const speed = Math.hypot(boat.vx, boat.vy);
      if (speed < 18 || !boatScr || !Number.isFinite(boatScr.x)) return;
      const a = Math.atan2(boat.vy, boat.vx),
        wake = Math.min(1, speed / 185);
      ctx.save();
      ctx.strokeStyle = `rgba(225,248,250,${(0.12 + 0.18 * wake).toFixed(3)})`;
      ctx.lineWidth = 1.7;
      ctx.lineCap = "round";
      for (let i = 0; i < 4; i++) {
        const d = 18 + i * 13,
          px = boatScr.x - Math.cos(a) * d,
          py = boatScr.y - Math.sin(a) * d;
        const side = 8 + i * 4.5,
          wiggle = Math.sin(gameTime * 3.2 + i * 1.4) * 2.2;
        ctx.beginPath();
        ctx.moveTo(px + Math.sin(a) * (side + wiggle), py - Math.cos(a) * (side + wiggle));
        ctx.lineTo(px - Math.sin(a) * (side + wiggle), py + Math.cos(a) * (side + wiggle));
        ctx.stroke();
      }
      if (speed > 42) {
        for (const sd of [-1, 1]) {
          const px = boatScr.x + Math.cos(a) * 18 - Math.sin(a) * sd * 10,
            py = boatScr.y + Math.sin(a) * 18 + Math.cos(a) * sd * 10;
          ctx.fillStyle = `rgba(245,252,255,${0.18 + 0.2 * wake})`;
          ctx.beginPath();
          ctx.ellipse(px, py, 8 + 6 * wake, 3 + 2 * wake, a + sd * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    // Compteur d'images/s (Réglages) et journal des erreurs
    const fpsMeter = { on: false, n: 0, t0: 0, worst: 0 };
    try {
      fpsMeter.on = lab08LocalStorage.getItem("mer-fps") === "1";
    } catch (e) {
      softErr(e);
    }
    const fpsChip = document.getElementById("fpsChip"),
      fpsBtn = document.getElementById("fpsBtn");
    function fpsUI() {
      fpsBtn.textContent = "Images/s : " + (fpsMeter.on ? "oui" : "non");
      fpsChip.hidden = !fpsMeter.on;
    }
    fpsUI();
    fpsBtn.addEventListener("click", () => {
      fpsMeter.on = !fpsMeter.on;
      try {
        lab08LocalStorage.setItem("mer-fps", fpsMeter.on ? "1" : "0");
      } catch (e) {
        softErr(e);
      }
      fpsMeter.n = 0;
      fpsMeter.t0 = 0;
      fpsChip.textContent = "…";
      fpsUI();
    });
    function fpsTick(now, ms) {
      if (!fpsMeter.on) return;
      if (!fpsMeter.t0) {
        fpsMeter.t0 = now;
        fpsMeter.n = 0;
        fpsMeter.worst = 0;
        return;
      }
      fpsMeter.n++;
      fpsMeter.worst = Math.max(fpsMeter.worst, ms);
      const el = now - fpsMeter.t0;
      if (el >= 1000) {
        fpsChip.textContent =
          Math.round((fpsMeter.n * 1000) / el) +
          " i/s · pire " +
          Math.round(fpsMeter.worst) +
          " ms · ×" +
          curDPR.toFixed(2).replace(/\.?0+$/, "");
        fpsMeter.t0 = now;
        fpsMeter.n = 0;
        fpsMeter.worst = 0;
      }
    }
    const errLogEl = document.getElementById("errLogEl"),
      errLogBtn = document.getElementById("errLogBtn");
    function errLogRead() {
      try {
        return JSON.parse(lab08LocalStorage.getItem("mer-log") || "[]");
      } catch (e) {
        return [];
      }
    }
    window.__merLogUpd = () => {
      const n = errLogRead().length;
      errLogBtn.textContent = "Journal des erreurs : " + (n ? n : "aucune");
    };
    window.__merLogUpd();
    errLogBtn.addEventListener("click", () => {
      const L = errLogRead();
      document.getElementById("errLogTxt").textContent = L.length
        ? document.title + " · " + navigator.userAgent + "\n\n" + L.join("\n")
        : "Aucune erreur enregistrée.";
      errLogEl.hidden = false;
    });
    document.getElementById("errLogClose").addEventListener("click", () => {
      errLogEl.hidden = true;
    });
    document.getElementById("errLogClear").addEventListener("click", () => {
      try {
        lab08LocalStorage.removeItem("mer-log");
      } catch (e) {
        softErr(e);
      }
      document.getElementById("errLogTxt").textContent = "Aucune erreur enregistrée.";
      window.__merLogUpd();
    });
    document.getElementById("errLogCopy").addEventListener("click", () => {
      const tx = document.getElementById("errLogTxt").textContent;
      const b = document.getElementById("errLogCopy");
      (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject())
        .then(
          () => {
            b.textContent = "Copié ✓";
          },
          () => {
            const r = document.createRange();
            r.selectNodeContents(document.getElementById("errLogTxt"));
            const sel = getSelection();
            sel.removeAllRanges();
            sel.addRange(r);
            b.textContent = "Texte sélectionné";
          },
        )
        .finally(() => setTimeout(() => (b.textContent = "Copier"), 1800));
    });
    errLogEl.addEventListener("pointerdown", (e) => e.stopPropagation());

    // ===== Écran titre + fermeture en fondu des fenêtres =====
    (function () {
      // Fermeture en fondu : les fenêtres (.overlay, journal, météo) disparaissent en 0,16 s au lieu d'un coup.
      const desc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "hidden");
      const fades = (el) =>
        el.classList &&
        (el.classList.contains("overlay") || el.id === "errLogEl" || el.id === "weatherPanel");
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      Object.defineProperty(HTMLElement.prototype, "hidden", {
        configurable: true,
        enumerable: desc.enumerable,
        get() {
          return this._merClosing ? true : desc.get.call(this);
        },
        set(v) {
          if (this._merClosing) {
            clearTimeout(this._merClosing);
            this._merClosing = 0;
            this.classList.remove("merClosing");
            if (v) {
              desc.set.call(this, true);
              return;
            }
          }
          if (v && !reduce && fades(this) && !desc.get.call(this)) {
            this.classList.add("merClosing");
            this._merClosing = setTimeout(() => {
              this._merClosing = 0;
              this.classList.remove("merClosing");
              desc.set.call(this, true);
            }, 160);
            return;
          }
          desc.set.call(this, v);
        },
      });
    })();
    const TITLE = { on: true };
    window.TITLE_ON = true;
    (function () {
      const el = document.getElementById("titleEl"),
        play = document.getElementById("tPlay"),
        nw = document.getElementById("tNew"),
        ask = document.getElementById("tAsk");
      let has = false;
      try {
        has = !!getSavedGame();
      } catch (e) {
        softErr(e);
      }
      play.textContent = betaMode ? "Naviguer en bêta" : has ? "Continuer" : "Jouer";
      nw.hidden = !has || betaMode;
      document.body.classList.add("titling");
      paused = true;
      const start = (withAudio = true) => {
        TITLE.on = false;
        window.TITLE_ON = false;
        document.body.classList.remove("titling");
        el.classList.add("out");
        paused = false;
        if (withAudio) audio();
        if (originNeedsRaft() && !partie.origin.introDone) showOriginIntro();
        setTimeout(() => el.remove(), 400);
      };
      if (betaDirect) {
        start(false);
        document.addEventListener("pointerdown", () => audio(), { once: true });
      } else play.addEventListener("click", () => start());
      nw.addEventListener("click", () => {
        nw.hidden = true;
        ask.hidden = false;
      });
      document.getElementById("tNewNo").addEventListener("click", () => {
        ask.hidden = true;
        nw.hidden = false;
      });
      document.getElementById("tNewYes").addEventListener("click", () => {
        resetCurrentGame();
      });
      document.getElementById("tSet").addEventListener("click", () => {
        el.hidden = true;
        document.body.classList.remove("titling");
        tune.hidden = false;
        syncZoomSettings();
        const mo = new MutationObserver(() => {
          if (tune.hidden && TITLE.on) {
            mo.disconnect();
            el.hidden = false;
            document.body.classList.add("titling");
            paused = true;
          }
        });
        mo.observe(tune, { attributes: true, attributeFilter: ["hidden"] });
      });
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
    })();

    // ===== Vibrations, sons des menus, pièces qui volent =====
    // Vibrations : moteur haptique de l'iPhone dans l'app (Capacitor Haptics) ; ailleurs, vibration simple si le navigateur la permet.
    let hapticOn = true;
    try {
      hapticOn = lab08LocalStorage.getItem("mer-haptic") !== "0";
    } catch (e) {
      softErr(e);
    }
    const HAPT_LAST = {};
    window.haptic = function (kind) {
      if (!hapticOn) return;
      const now = performance.now(),
        gap = { light: 90, medium: 140, heavy: 250, success: 400 }[kind] || 100;
      if (now - (HAPT_LAST[kind] || 0) < gap) return;
      HAPT_LAST[kind] = now;
      try {
        const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
        if (H) {
          if (kind === "success") H.notification({ type: "SUCCESS" });
          else H.impact({ style: kind === "heavy" ? "HEAVY" : kind === "medium" ? "MEDIUM" : "LIGHT" });
          return;
        }
        if (navigator.vibrate)
          navigator.vibrate(
            kind === "heavy" ? 40 : kind === "medium" ? 22 : kind === "success" ? [18, 40, 18] : 10,
          );
      } catch (e) {
        softErr(e);
      }
    };
    (function () {
      const tb = document.getElementById("tipsBtn");
      const b = document.createElement("button");
      b.type = "button";
      b.id = "hapBtn";
      b.className = tb.className;
      const up = () => swLabel(b, "Vibrations", hapticOn);
      up();
      tb.after(b);
      b.addEventListener("click", () => {
        hapticOn = !hapticOn;
        try {
          lab08LocalStorage.setItem("mer-haptic", hapticOn ? "1" : "0");
        } catch (e) {
          softErr(e);
