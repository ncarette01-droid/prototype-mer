

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= MENU DU BATEAU (deux bulles) =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  let boatMenu = false,
    menuA = 0;
  let observationsFromMap = false;

  let look = { hull: 0, sail: 0, flag: 0, fig: 0 },
    owned = { hull: [0], sail: [0], flag: [0], fig: [0] };
  let shipPreview = null,
    bpRAF = 0;
  let shopSub = "vendre";
  let forgeSite = null;

  const {
    BUBBLE,
    bubOff,
    bubblePos,
    logEl,
    logList,
    setObservationTab,
    openObservations,
    renderLog,
    renderBest,

    rodEffect,
    TRAVEL_EFFECTS,
    shipPartUpgradeCosts,
    RESOURCE_KEYS,
    bossTrophies,
    syncDockRepair,
    shopEl,
    shopBody,
    LOOK_HULL,
    LOOK_SAIL,
    LOOK_FLAG,
    checkCollections,
    previewBoat,
    syncHullReserve,
    drawFigurehead,
    shopBtn,
    itemThumb,
    appendResourceThumbs,
    thumbEl,
    pickThumb,
    rodThumb,
    shopRow,
    buyFx,
    renderShop,
    openShop,
    WRECK_SCENE,
    CORSAIR_SCENE,
    scaph,
    drawCorsaire,
    drawCorsaireMer,
    updateCorsaireMer,
    corsaireSite,
    FORGE_CAVE,
    resetForgeCrab,
    updateForgeCrab,
    tapForge,
    actForge,
    BUILDING_SCENE,
    TENT_SCENE,
    WHALE_SCENE,
    shopEnter,
    shopEntryNearby,
    enterShopInterior,
    enterIslandBuilding,
    wreckVisit,
    wreckEnterBtn,
    availableWreckEntry,
    leaveWreck,
    openWreckNote,
    wreckTap,
    updateWreckVisit,
    drawIslandInterior,
    drawForgeEncounter,
    drawForgeCave,
    drawWreckVisit,
    whaleIsland,
    rescueShore,
    whaleSide,
    syncWhaleRescue,
    whaleRescueStep,
    tapWhaleRescue,
    drawWhaleMouth,
    drawRescueWhale,
    polarWatch,
    mayWade,
    wadingProgress,
    collectWorldRelic,
    collectShoalCache,
    tapRelicSite,
    drawRelicSites,
  } = (() => {
    const BUBBLE = { off: 56, r: 22 };
    function bubOff() {
      return Math.max(56, hullDef().L * 1.25);
    }
    function bubblePos(side) {
      const z = zoomCur;
      if (side === 0) return { x: boatScr.x, y: boatScr.y - (bubOff() + 4) * z };
      return { x: boatScr.x + side * bubOff() * z, y: boatScr.y - 6 * z };
    }

    // ================= CARNET DE PÊCHE =================
    const logEl = document.getElementById("logbook"),
      logList = document.getElementById("logList");
    const journalFish = document.getElementById("journalFish"),
      journalBest = document.getElementById("journalBest");

    function setObservationTab(active) {
      for (const button of [journalFish, journalBest]) {
        button.parentElement.hidden = !active;
        button.classList.toggle("on", button === active);
        button.setAttribute("aria-pressed", String(button === active));
      }
    }
    function openObservations(render, fromMap = false) {
      observationsFromMap = fromMap;
      tune.hidden = true;
      render();
      logEl.hidden = false;
      paused = true;
      touch = null;
    }
    journalFish.addEventListener("click", renderLog);
    journalBest.addEventListener("click", renderBest);
    function renderLog() {
      setObservationTab(journalFish);
      document.getElementById("logTitle").textContent = "Carnet de pêche";
      const known = SPECIES.filter((_, r) => partie.flog[r] && partie.flog[r].n > 0).length;
      document.getElementById("logCount").textContent =
        known +
        " / " +
        SPECIES.length +
        " espèces pêchées · " +
        SPECIES.filter((_, r) => partie.flog[r]?.sighting && !partie.flog[r].n).length +
        " aperçues";
      logList.innerHTML = "";
      SPECIES.map((S, i) => i)
        .sort((a, b) => (SPECIES[a].b || 0) - (SPECIES[b].b || 0) || SPECIES[a].rar - SPECIES[b].rar || a - b)
        .forEach((r) => {
          const S = SPECIES[r],
            e = partie.flog[r],
            ok = e?.n > 0,
            seen = !!e?.sighting,
            R = RARITY[S.rar];
          const row = document.createElement("div");
          row.className = "logrow" + (ok || seen ? "" : " unknown");
          const cvs = document.createElement("canvas");
          cvs.width = 152;
          cvs.height = 112;
          const c = cvs.getContext("2d");
          drawSpecies(c, 74, 56, 3, r, 0);
          if (!ok && !seen) {
            c.globalCompositeOperation = "source-atop";
            c.fillStyle = "#284653";
            c.fillRect(0, 0, 152, 112);
          }
          const txt = document.createElement("div");
          txt.innerHTML = ok
            ? `<div class="ln"></div><div class="lr" style="color:${darker(R.c)}">${R.name}</div><p></p><div class="logstats"><div><span>Lieu </span>${habitat(S)}${S.night ? " · la nuit" : ""}</div><div><span>Poids record </span>${e.bestKg ? fmtKg(e.bestKg) : "—"}</div><div><span>Taille record </span>${e.bestCm ? fmtCm(e.bestCm) : "—"}</div><div><span>Prises </span>${e.n}</div><div><span>Meilleure qualité </span>${qualityOf(e.bestQuality).name}</div></div>`
            : `<div class="ln">???</div><div class="lr" style="color:${darker(R.c)}">${R.name}</div><p>Pas encore pêché. Lieu : ${habitat(S)}.${S.night ? " Surtout la nuit." : ""}</p>`;
          if (ok) {
            txt.querySelector(".ln").textContent = S.name;
            txt.querySelector("p").textContent = S.desc;
            const record = e.recordConditions;
            if (
              record &&
              [record.place, record.bait, record.conditions].every((v) => typeof v === "string")
            ) {
              const detail = document.createElement("p");
              detail.textContent =
                "Record pris à " + record.place + " · " + record.bait + " · " + record.conditions;
              txt.querySelector(".logstats").appendChild(detail);
            }
          }
          if (seen) {
            if (!ok) {
              txt.querySelector(".ln").textContent = S.name;
              txt.querySelector("p").textContent = "Aperçu · à pêcher";
            }
            const hint = document.createElement("p"),
              O = e.sighting;
            hint.textContent =
              "Dernière fuite · " + [O.place, O.tide, O.conditions].filter(Boolean).join(" · ");
            txt.append(hint);
            if (O.schedule && O.schedule !== O.tide) {
              const schedule = document.createElement("p");
              schedule.textContent = "Banc actif · " + O.schedule;
              txt.append(schedule);
            }
          }
          row.append(cvs, txt);
          logList.appendChild(row);
        });
    }
    document.getElementById("logBtn").addEventListener("click", () => openObservations(renderLog));

    // ================= BESTIAIRE =================
    // cadrage horizontal des vignettes du bestiaire
    const BEST_BOX = [
      [-100, 26],
      [-40, 62],
      [-60, 50],
      [-125, 46],
      [-30, 18],
      [-58, 26],
      [-24, 16],
      [-80, 44],
      [-32, 18],
      [-62, 74],
      [-26, 13],
      [-38, 40],
      [-48, 62],
      [-200, 46],
      [-45, 120],
      [-64, 34],
      [-16, 16],
      [-34, 12],
      [-32, 22],
      [-58, 14],
      [-62, 22],
      [-98, 22],
      [-16, 12],
      [-20, 18],
      [-34, 34],
      [-26, 40],
    ];
    function drawBestThumb(cvs, ty, known) {
      const c = cvs.getContext("2d"),
        M = SEA_MONSTER_TYPES[ty],
        [a, b] = M.profile ? [-55, 63] : BEST_BOX[ty] || [-67, 30],
        sc = Math.min(2.6, (cvs.width - 16) / (b - a), (cvs.height - 12) / 76);
      const s = {
        type: ty,
        segs: [],
        h: 0,
        sk: 1,
        jaw: 0.35,
        wob: 1.3,
        flash: 0,
        mode: "",
        hidden: false,
        preview: true,
        seed: 7,
        fade: 1,
        charge: 0,
        hp: 1,
        maxHp: 1,
        dash: 0,
      };
      for (let i = 0; i < M.n; i++) s.segs.push({ x: -i * M.gap, y: 0 });
      if (ty === HYDRA)
        s.heads = [-0.75, 0, 0.75].map((o) => ({ o, hp: 1, max: 1, L: 62, a: o, strike: 0, flash: 0 }));
      c.save();
      c.translate(cvs.width / 2 - ((a + b) / 2) * sc, cvs.height / 2);
      c.scale(sc, sc);
      monsterCtx = c;
      try {
        drawMonster(s, 0, 0);
      } finally {
        monsterCtx = ctx;
      }
      c.restore();
      if (!known) {
        c.globalCompositeOperation = "source-atop";
        c.fillStyle = "#1d3440";
        c.fillRect(0, 0, cvs.width, cvs.height);
        c.globalCompositeOperation = "source-over";
      }
    }
    function renderBest() {
      setObservationTab(journalBest);
      const order = SEA_MONSTER_TYPES.map((_, i) => i).sort(
        (x, y) =>
          (SEA_MONSTER_TYPES[x].b === -2 ? 98 : SEA_MONSTER_TYPES[x].b < 0 ? 99 : SEA_MONSTER_TYPES[x].b) -
            (SEA_MONSTER_TYPES[y].b === -2 ? 98 : SEA_MONSTER_TYPES[y].b < 0 ? 99 : SEA_MONSTER_TYPES[y].b) ||
          SEA_MONSTER_TYPES[x].tier - SEA_MONSTER_TYPES[y].tier,
      );
      const known = order.filter((i) => partie.bseen[i]).length;
      document.getElementById("logTitle").textContent = "Bestiaire";
      document.getElementById("logCount").textContent =
        known + " / " + SEA_MONSTER_TYPES.length + " monstres rencontrés";
      logList.innerHTML = "";
      let lastB = null;
      order.forEach((ty) => {
        const M = SEA_MONSTER_TYPES[ty],
          ok = !!partie.bseen[ty],
          where = M.b < 0 ? M.where : BIOME_NAME[M.b];
        if (M.b !== lastB) {
          lastB = M.b;
          const hd = document.createElement("div");
          hd.className = "besthead";
          hd.textContent = M.b === -2 ? "Côtes" : M.b < 0 ? "Légendes" : BIOME_NAME[M.b];
          logList.appendChild(hd);
        }
        const row = document.createElement("div");
        row.className = "logrow" + (ok ? "" : " unknown");
        const cvs = document.createElement("canvas");
        cvs.width = 152;
        cvs.height = 112;
        drawBestThumb(cvs, ty, ok);
        const txt = document.createElement("div");
        txt.innerHTML =
          `<div class="ln"></div><div class="lr"></div><p></p>` +
          (ok
            ? `<div class="logstats"><div><span>Lieu </span>${where}</div><div><span>Vaincus </span>${partie.bkill[ty] || 0}</div></div>`
            : "");
        txt.querySelector(".ln").textContent = ok ? M.name : "???";
        const lr = txt.querySelector(".lr");
        lr.textContent = TIER_NAME[M.tier];
        lr.style.color = ["#3f7d5a", "#a8741e", "#b23a2a", "#2e8f6a"][M.tier];
        txt.querySelector("p").textContent = ok ? M.atk : "Jamais rencontré. Lieu : " + where + ".";
        row.append(cvs, txt);
        logList.appendChild(row);
      });
    }
    document.getElementById("bestBtn").addEventListener("click", () => {
      document.getElementById("bestBtn").classList.remove("dot");
      openObservations(renderBest);
    });
    document.getElementById("logClose").addEventListener("click", () => {
      logEl.hidden = true;
      if (observationsFromMap) {
        observationsFromMap = false;
        mapTab(true);
        bigEl.hidden = false;
      } else paused = false;
    });
    logEl.addEventListener("pointerdown", (e) => e.stopPropagation());

    // ================= BOUTIQUE DU PONTON =================
    const RODS_RARE_START = 3;
    function rodEffect(index) {
      if (index === 0) return playerEffect("La canne de départ pour pêcher près de toi.");
      const rod = FISHING_RODS[index];
      return playerEffect(
        "Lance plus loin et élargit la zone verte pendant le combat.",
        "Portée +" +
          Math.round((rod.cast - 1) * 100) +
          " % par rapport au bambou et zone verte +" +
          Math.round(rod.zone * 100) +
          " points avant les autres bonus.",
      );
    }

    const HOLD = { step: 2, max: 20, base: 80 };
    const PARTS_INFO = {
      coque: { name: "Coque", summary: "Encaisse plus de dégâts." },
      voile: { name: "Voile", summary: "Permet de naviguer plus vite." },
      canon: { name: "Arme", summary: "Augmente les dégâts et raccourcit le délai entre les tirs." },
      cale: { name: "Cale", summary: "Donne plus de place pour transporter des objets." },
    };
    function shipChangeEffect(key, level, requirements = "") {
      const before = boatParts[key],
        format = (n) => n.toLocaleString("fr-BE", { maximumFractionDigits: 1 });
      let text = PARTS_INFO[key].summary,
        details;
      if (key === "coque") {
        const speed = (i) => Math.round(HULL_HANDLING[i - 1].speed * 100);
        const cargo = (i) => cargoSlots(i, boatParts.cale);
        text += " " + HULL_TRAITS[level - 1];
        details =
          "Résistance " +
          shipPartStats.coque[before - 1] +
          " → " +
          shipPartStats.coque[level - 1] +
          " points. ";
        details += "Vitesse de base " + speed(before) + " % → " + speed(level) + " % par rapport au radeau. ";
        details += "Cale " + cargo(before) + " → " + cargo(level) + " cases.";
      } else if (key === "cale") {
        details =
          "Cale " +
          cargoSlots(boatParts.coque, before) +
          " → " +
          cargoSlots(boatParts.coque, level) +
          " cases.";
      } else if (key === "voile") {
        const speed = (i) => format((shipPartStats.voile[i - 1] - 1) * 100);
        details = "Bonus de vitesse de la voile +" + speed(before) + " % → +" + speed(level) + " %.";
      } else {
        const { canonDmg, canonReload, canonRange } = shipPartStats;
        details =
          "Dégâts de base ×" + format(canonDmg[before - 1]) + " → ×" + format(canonDmg[level - 1]) + ". ";
        details +=
          "Intervalle de base entre deux tirs " +
          format(canonReload[before - 1]) +
          " s → " +
          format(canonReload[level - 1]) +
          " s. ";
        details += "Portée de base " + canonRange[before - 1] + " → " + canonRange[level - 1] + ".";
      }
      return playerEffect(text, details, requirements);
    }
    function deckGearEffect(key, level) {
      if (key === "proue")
        return playerEffect(
          "Pour éperonner les monstres et mieux encaisser les collisions.",
          "Dégâts subis lors des chocs −" +
            25 * level +
            " %. Les dégâts d’éperonnage augmentent avec le niveau de la proue et avec ta vitesse.",
        );
      if (key === "ancre")
        return playerEffect(
          "Permet de s’immobiliser d’un geste et de moins dériver sous le vent.",
          "Poussée du vent réduite de " + 25 * level + " %.",
        );
      return playerEffect("Éclaire davantage autour du bateau la nuit, dans la brume et dans les abysses.");
    }
    const TRAVEL_EFFECTS = {
      bottes: playerEffect(
        "Permet de marcher plus vite sur les îles et dans les mines.",
        "Vitesse à pied +25 %.",
      ),
      boussole: playerEffect("Indique la direction d’un trésor, d’une bouteille ou d’une île."),
      chance: playerEffect(
        "Augmente tes chances de ferrer une prise rare.",
        "Chances de rareté ×1,15. Le total est plafonné à ×2.",
      ),
      gants: playerEffect(
        "Permet de casser les rochers de la mine en moins de coups.",
        "Dégâts aux rochers ×1,5.",
      ),
      givre: playerEffect("Protège de la chaleur des galeries de lave."),
      cape: playerEffect("Empêche l’encre des poulpes de gêner la vue."),
      bouclier: playerEffect(
        "Permet à la coque de mieux encaisser les coups.",
        "Dégâts de coque réduits de 15 %.",
      ),
      etoile: playerEffect("Rapporte plus d’or lors des ventes.", "Prix de vente +10 %."),
      hamecon: playerEffect(
        "Élargit la zone verte pendant le combat de pêche.",
        "Zone verte +6,4 points avant les autres bonus.",
      ),
    };
    // Coût du niveau suivant (niveau 2 à 5) : or, ressources, niveau de combat
    const shipPartUpgradeCosts = {
      coque: [
        { g: 320, ec: 4, fe: 2, lv: 2 },
        { g: 720, ec: 12, fe: 5, lv: 4 },
        { g: 1450, ec: 24, fe: 6, li: 2, lv: 6 },
        { g: 2560, ec: 48, fe: 7, li: 4, lv: 9 },
      ],
      canon: [
        { g: 280, fe: 2, ec: 3, lv: 2 },
        { g: 640, fe: 6, ec: 8, lv: 4 },
        { g: 1280, fe: 10, ec: 16, em: 2, lv: 6 },
        { g: 2400, fe: 15, ec: 32, ru: 2, lv: 9 },
      ],
      voile: [
        { g: 240, bo: 5 },
        { g: 560, bo: 12 },
        { g: 1120, bo: 24, pe: 1 },
        { g: 2080, bo: 40, pe: 2 },
      ],
      cale: [
        { g: 120, bo: 4 },
        { g: 320, bo: 8 },
        { g: 720, bo: 16 },
        { g: 1440, bo: 28 },
      ],
    };
    const RESOURCE_KEYS = {
      bo: "r:bois",
      pi: "r:pierre",
      ec: "r:ecaille",
      fe: "r:fer",
      pe: "r:perle",
      li: "r:lingot",
      em: "r:emeraude",
      ru: "r:rubis",
      na: "r:nacre",
      re: "r:resine",
      gi: "r:givre",
      ob: "r:obsidienne",
      cr: "r:corail",
      fu: "r:fulgurite",
      bm: "r:brume",
      pn: "r:perlen",
    };
    // Plus d'or dans les fabrications — chaque tranche d'or devient du bois et de la pierre (l'or reste la monnaie du comptoir)
    function noGold(c) {
      if (c && c.g) {
        c.bo = (c.bo || 0) + Math.ceil(c.g / 50);
        c.pi = (c.pi || 0) + Math.ceil(c.g / 100);
        c.g = 0;
      }
      return c;
    }
    function noGoldR(c) {
      if (c && c.g) {
        c["r:bois"] = (c["r:bois"] || 0) + Math.ceil(c.g / 50);
        c["r:pierre"] = (c["r:pierre"] || 0) + Math.ceil(c.g / 100);
        delete c.g;
      }
      return c;
    }
    for (const k in shipPartUpgradeCosts) shipPartUpgradeCosts[k].forEach(noGold);
    for (const k in EQ_COST) EQ_COST[k].forEach(noGold);
    for (const k in WP_INFO) if (WP_INFO[k].cost) noGold(WP_INFO[k].cost);
    for (const P of PROJ_DEF) noGoldR(P.cost);
    for (const k in ACCESSORIES) if (ACCESSORIES[k].craft) noGoldR(ACCESSORIES[k].craft);
    for (const k in SEC_INFO) if (SEC_INFO[k].cost) noGoldR(SEC_INFO[k].cost);
    // Les niveaux 4 et 5 demandent les ressources des mers lointaines et des trophées de boss (gardés, pas dépensés)
    {
      const X = {
        coque: [
          { ob: 6, cr: 6, bt: 1 },
          { pn: 4, fu: 6, bt: 2 },
        ],
        canon: [
          { ob: 6, fu: 4, bt: 1 },
          { pn: 3, bm: 6, bt: 2 },
        ],
        voile: [
          { re: 8, cr: 6, bt: 1 },
          { bm: 6, fu: 6, bt: 2 },
        ],
        cale: [
          { na: 8, gi: 6, bt: 1 },
          { cr: 8, pn: 3, bt: 2 },
        ],
      };
      for (const k in X) {
        Object.assign(shipPartUpgradeCosts[k][2], X[k][0]);
        Object.assign(shipPartUpgradeCosts[k][3], X[k][1]);
      }
    }
    // Réglage d'équilibrage des améliorations du bateau (voir REGLAGES.progression dans js/00-reglages.js)
    {
      const R = REGLAGES.progression.ameliorationsBateau,
        facteur = { ec: R.ecailles, bo: R.boisPierre, pi: R.boisPierre };
      for (const k of ["ob", "cr", "pn", "fu", "bm", "re", "na", "gi"]) facteur[k] = R.mersLointaines;
      for (const k in shipPartUpgradeCosts)
        for (const c of shipPartUpgradeCosts[k])
          for (const r in facteur) if (c[r]) c[r] = Math.max(1, Math.round(c[r] * facteur[r]));
    }
    function bossTrophies() {
      let n = 0;
      for (let b = 0; b < 8; b++) n += TROPH["boss" + b] ? 1 : 0;
      return n;
    }

    function upgradePart(k) {
      const c = shipPartUpgradeCosts[k][boatParts[k] - 1];
      if (!c || !canUseShipyard()) return;
      payCost(c);
      const before = hpMax();
      boatParts[k]++;
      if (k === "cale" || k === "coque") packInv();
      if (k === "coque") partie.boatHp += hpMax() - before;
      showHp();
      buyFx();
    }
    const dockRepair = document.getElementById("dockRepair");
    function canOfferDockRepair() {
      return (
        !paused &&
        !window.TITLE_ON &&
        !foot.on &&
        !mine.on &&
        partie.boatHp > 0 &&
        partie.boatHp < hpMax() &&
        docked()
      );
    }
    function syncDockRepair() {
      const show = canOfferDockRepair();
      dockRepair.hidden = !show;
      if (!show) return;
      const cost = purchasePrice(repairCost()),
        pct = Math.round((partie.boatHp / hpMax()) * 100);
      const label = "Coque " + pct + " % · Réparer · " + cost + " or";
      if (dockRepair.lastElementChild.textContent !== label) dockRepair.lastElementChild.textContent = label;
      dockRepair.disabled = partie.gold < cost;
      dockRepair.title =
        partie.gold < cost ? "Il manque " + (cost - partie.gold) + " or" : "Réparer toute la coque";
    }
    dockRepair.addEventListener("pointerdown", (e) => e.stopPropagation());
    dockRepair.addEventListener("click", () => {
      if (!canOfferDockRepair()) return;
      const cost = purchasePrice(repairCost());
      if (partie.gold < cost) return;
      partie.gold -= cost;
      partie.boatHp = hpMax();
      showGold();
      showHp();
      saveGame();
      syncDockRepair();
      popText(boat.x, boat.y - 35, "Coque réparée", "255,230,160");
    });
    function repairCost() {
      return Math.ceil((hpMax() - partie.boatHp) * 0.75);
    }
    const shopEl = document.getElementById("shop"),
      shopBody = document.getElementById("shopBody");
    // ================= ATELIER (apparence) ET PALIERS DE COLLECTION =================
    const LOOK_HULL = [
      { n: "Chêne patiné", c: ["#775e49", "#574638", "#3d332c"], p: 0 },
      { n: "Noyer sombre", c: ["#6a4228", "#523220", "#3a2214"], p: 150 },
      { n: "Bleu marine", c: ["#3f5f86", "#2e4a6c", "#1f3450"], p: 200 },
      { n: "Rouge corsaire", c: ["#a8443a", "#8a3229", "#64221b"], p: 200 },
      { n: "Vert émeraude", c: ["#3f7a5a", "#2e6046", "#1f4432"], p: 200 },
      { n: "Noir pirate", c: ["#3a3a40", "#2a2a30", "#18181d"], p: 300 },
    ];
    const LOOK_SAIL = [
      { n: "Toile crème", c: ["#f6eedb", "#cfc2a5"], p: 0 },
      { n: "Blanc pur", c: ["#ffffff", "#e8eef2"], p: 120 },
      { n: "Rouge brique", c: ["#ec8a72", "#b8503c"], p: 150 },
      { n: "Bleu nuit", c: ["#6680b4", "#3a5080"], p: 150 },
      { n: "Vert sauge", c: ["#c4dab4", "#8eae7c"], p: 150 },
      { n: "Noire", c: ["#55555e", "#2c2c33"], p: 250 },
      {
        n: "Turquoise des tropiques",
        c: ["#a8f0e8", "#5cc4bc"],
        lock: "fish0",
        how: "Complète les poissons des Mers tropicales",
      },
      {
        n: "Vert mangrove",
        c: ["#b8d488", "#7a9e4e"],
        lock: "fish1",
        how: "Complète les poissons de la Mangrove",
      },
      {
        n: "Bleu glacier",
        c: ["#eef8ff", "#a8d0ee"],
        lock: "fish2",
        how: "Complète les poissons des Mers glacées",
      },
      {
        n: "Pourpre volcanique",
        c: ["#d888a4", "#8e3e5c"],
        lock: "fish3",
        how: "Complète les poissons des Mers volcaniques",
      },
      {
        n: "Voile dorée",
        c: ["#fff4c0", "#e0b440"],
        lock: "all",
        how: "Complète tout le carnet et tout le bestiaire",
      },
      {
        n: "Voile étoilée",
        c: ["#3a4a8a", "#1a2458"],
        lock: "rare_sail",
        how: "Vendue par le marchand rare",
      },
      {
        n: "Voile des légendes",
        c: ["#f3e2b4", "#b98d4e"],
        lock: "legend",
        how: "Trouve les 8 légendes des mers dans les bouteilles",
      },
    ];
    const LOOK_FLAG = [
      { n: "Fanion rouge", c: ["#e04a3c", null], p: 0 },
      { n: "Fanion bleu", c: ["#2a6fb0", "#ffffff"], p: 80 },
      { n: "Croix blanche", c: ["#c0392b", "#ffffff"], p: 80 },
      { n: "Pavillon noir", c: ["#1d1d22", "#f4f0e0"], p: 150 },
      {
        n: "Pavillon des tropiques",
        c: ["#2bb5b0", "#ffd75e"],
        lock: "best0",
        how: "Rencontre les 3 monstres des Mers tropicales",
      },
      {
        n: "Pavillon de la mangrove",
        c: ["#4a7a3a", "#c8e86a"],
        lock: "best1",
        how: "Rencontre les 3 monstres de la Mangrove",
      },
      {
        n: "Pavillon des glaces",
        c: ["#9fd2ee", "#ffffff"],
        lock: "best2",
        how: "Rencontre les 3 monstres des Mers glacées",
      },
      {
        n: "Pavillon des volcans",
        c: ["#3a1a14", "#ff7a2a"],
        lock: "best3",
        how: "Rencontre les 3 monstres des Mers volcaniques",
      },
      {
        n: "Pavillon du marchand",
        c: ["#8e4fd8", "#ffd75e"],
        lock: "rare_flag",
        how: "Vendu par le marchand rare",
      },
    ];
    const LOOK_FIG = [
      { n: "Aucune", p: 0, ic: "—" },
      { n: "Sirène", p: 400, ic: "🧜" },
      { n: "Dragon", p: 500, ic: "🐉" },
      { n: "Hibou", p: 400, ic: "🦉" },
    ];

    function lookOwned(k, i, it) {
      return owned[k].includes(i) || (it.lock && partie.unlocks[it.lock]);
    }
    function checkCollections(silent) {
      const news = [];
      for (let b = 0; b < BIOME_COUNT; b++) {
        if (!partie.unlocks["best" + b] && SEA_MONSTER_TYPES.every((M, i) => M.b !== b || partie.bseen[i])) {
          partie.unlocks["best" + b] = 1;
          news.push(["NOUVEAU PAVILLON", "Bestiaire complet · " + BIOME_NAME[b]]);
        }
        if (
          !partie.unlocks["fish" + b] &&
          SPECIES.every((S, i) => (S.b || 0) !== b || (partie.flog[i] && partie.flog[i].n > 0))
        ) {
          partie.unlocks["fish" + b] = 1;
          news.push(["NOUVELLE VOILE", "Carnet complet · " + BIOME_NAME[b]]);
        }
      }
      if (
        !partie.unlocks.all &&
        SEA_MONSTER_TYPES.every((M, i) => partie.bseen[i]) &&
        SPECIES.every((S, i) => partie.flog[i] && partie.flog[i].n > 0)
      ) {
        partie.unlocks.all = 1;
        news.push(["VOILE DORÉE", "Collection complète !"]);
      }
      if (!silent) for (const [a, b] of news) victory(a, b + " · au chantier naval");
    }
    let shopTab = "shop";
    function lookSection(title, k, list, extra) {
      const e = document.createElement("h3");
      e.textContent = title;
      shopBody.appendChild(e);
      list.forEach((it, i) => {
        const d = document.createElement("div");
        d.className = "shoprow look";
        const sw = document.createElement("div");
        sw.className = "sw";
        if (k === "fig") {
          sw.textContent = it.ic;
          sw.style.background = "#f6ead0";
        } else if (k === "flag") {
          sw.style.background = it.c[1]
            ? `linear-gradient(${it.c[0]} 0 38%,${it.c[1]} 38% 62%,${it.c[0]} 62%)`
            : it.c[0];
        } else sw.style.background = `linear-gradient(${it.c[0]},${it.c[it.c.length - 1]})`;
        const t = document.createElement("div");
        t.innerHTML = '<div class="iname"></div><div class="sstate"></div>';
        t.querySelector(".iname").textContent = it.n;
        const st = t.querySelector(".sstate");
        let btn = null;
        const own = lookOwned(k, i, it);
        if (look[k] === i) st.textContent = "✓ Équipé";
        else if (!freePurchases() && extra && extra(i)) {
          st.textContent = extra(i);
        } else if (own)
          btn = shopBtn("Équiper", true, () => {
            look[k] = i;
            if (audioCtx) tone(660, 0.08, "triangle", 0.05);
            saveGame();
            renderShop();
          });
        else if (it.lock && !freePurchases()) st.textContent = "🔒 " + it.how;
        else
          btn = shopBtn(
            "Acheter · " + purchasePrice(it.p) + " or",
            partie.gold >= purchasePrice(it.p),
            () => {
              partie.gold -= purchasePrice(it.p);
              owned[k].push(i);
              look[k] = i;
              saveGame();
              buyFx();
            },
          );
        d.append(sw, t);
        if (btn) d.append(btn);
        shopBody.appendChild(
          look[k] === i ? d : pvRow(d, { k: "look", key: k, v: i, label: title + " : " + it.n }),
        );
      });
    }
    // Aperçu en temps réel (actuel à gauche, après l'amélioration à droite), le bateau tangue doucement

    function previewBoat(c, mod) {
      const dpr = Math.min(2, window.devicePixelRatio || 1),
        w = c.clientWidth || 150,
        h = c.clientHeight || 96;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      const g = c.getContext("2d");
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, c.width, c.height);
      // petite mer animée
      g.fillStyle = "rgba(255,255,255,.18)";
      g.lineWidth = 1.4 * dpr;
      g.strokeStyle = "rgba(255,255,255,.22)";
      for (let k = 0; k < 5; k++) {
        const y = (k * 23 + ((gameTime * 8) % 23)) * dpr,
          x = ((k * 53) % w) * dpr;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 6 * dpr, y - 3 * dpr, x + 12 * dpr, y);
        g.stroke();
      }
      const sv = {
        ctx,
        P: { ...boatParts },
        E: { ...EQUIP },
        W: partie.WEAPON,
        L: { ...look },
        a: boat.a,
        tn: boat.turn,
        hp: partie.boatHp,
        cs: crew.st,
        ta: turretA,
        tk: turretKick,
        tak: turretAimK,
        shot: rifleShotAt,
        sk: partie.sinking,
      };
      try {
        ctx = g;
        if (mod) mod();
        boat.a = -0.32 + Math.sin(gameTime * 0.7) * 0.04;
        boat.turn = 0;
        partie.boatHp = hpMax();
        crew.st = "boat";
        turretA = boat.a;
        turretKick = 0;
        turretAimK = 0;
        rifleShotAt = -Infinity;
        partie.sinking = 0;
        const HC = hullDef(),
          span = HC.L - HC.S + 20,
          sc = Math.min((w * 0.8) / span, (h * 0.77) / (HC.B + 69)) * dpr;
        g.setTransform(
          sc,
          0,
          0,
          sc,
          c.width / 2 - ((HC.L + HC.S) / 2) * sc * Math.cos(boat.a) * 0.5,
          c.height * 0.62,
        );
        drawBoat(0, 0, 0, 0);
      } catch (e) {
        softErr(e);
      } finally {
        ctx = sv.ctx;
        Object.assign(boatParts, sv.P);
        Object.assign(EQUIP, sv.E);
        partie.WEAPON = sv.W;
        Object.assign(look, sv.L);
        boat.a = sv.a;
        boat.turn = sv.tn;
        partie.boatHp = sv.hp;
        crew.st = sv.cs;
        turretA = sv.ta;
        turretKick = sv.tk;
        turretAimK = sv.tak;
        rifleShotAt = sv.shot;
        partie.sinking = sv.sk;
      }
    }
    function prevMod(P = shipPreview) {
      if (!P) return null;
      return () => {
        if (P.k === "part") boatParts[P.key] = P.v;
        else if (P.k === "eq") EQUIP[P.key] = P.v;
        else if (P.k === "wp") partie.WEAPON = P.key;
        else if (P.k === "look") look[P.key] = P.v;
      };
    }
    function navyThumb(spec) {
      const image = document.createElement("canvas");
      previewBoat(image, prevMod(spec));
      return (g) => g.drawImage(image, 0, 5, 46, 36);
    }
    function navyNeed(cost) {
      return Object.fromEntries(
        Object.entries(RESOURCE_KEYS)
          .filter(([key]) => cost[key])
          .map(([key, id]) => [id, cost[key]]),
      );
    }
    function bpLoop() {
      bpRAF = 0;
      const box = document.querySelector("#shopBody .boatPrev");
      if (!box || shopEl.hidden) return;
      const [a, b] = box.querySelectorAll("canvas");
      previewBoat(a, null);
      previewBoat(b, prevMod());
      bpRAF = requestAnimationFrame(bpLoop);
    }
    function addBoatPreview() {
      const box = document.createElement("div");
      box.className = "boatPrev";
      box.innerHTML =
        '<figure><canvas></canvas><figcaption>Actuel</figcaption></figure><figure><canvas></canvas><figcaption>Après</figcaption></figure><div class="bpHint"></div>';
      box.querySelector(".bpHint").textContent = shipPreview
        ? "Aperçu : " + shipPreview.label
        : "Touche une amélioration pour voir le résultat à droite";
      shopBody.appendChild(box);
      if (!bpRAF) bpRAF = requestAnimationFrame(bpLoop);
    }
    function pvRow(row, P) {
      row.classList.add("pv");
      if (shipPreview && shipPreview.k === P.k && shipPreview.key === P.key && shipPreview.v === P.v)
        row.classList.add("sel");
      row.addEventListener("click", (e) => {
        if (e.target.closest("button,summary,details")) return;
        shipPreview = P;
        document.querySelectorAll("#shopBody .shoprow.pv.sel").forEach((r) => r.classList.remove("sel"));
        row.classList.add("sel");
        const hnt = document.querySelector("#shopBody .bpHint");
        if (hnt) hnt.textContent = "Aperçu : " + P.label;
      });
      return row;
    }
    const HULL_TRAITS = [
      "Faible tirant d’eau · faufile-toi entre les dents du récif et dans les hauts-fonds de mangrove.",
      "Approche discrète · les bancs restent en place quand tu arrives vite.",
      "Tenue au vent · les rafales déportent moins la goélette.",
      "Bordée · le canon tire trois coups par salve.",
      "Réserve de réparation · rends 30 % de coque une fois par jour depuis Réglages.",
    ];
    function useHullReserve() {
      const day = Math.floor(partie.dayT / DAY_LENGTH);
      if (
        boatParts.coque !== 5 ||
        partie.VOYAGE.repairDay === day ||
        partie.sinking ||
        foot.on ||
        partie.boatHp <= 0 ||
        partie.boatHp >= hpMax()
      )
        return;
      partie.VOYAGE.repairDay = day;
      partie.boatHp = Math.min(hpMax(), partie.boatHp + hpMax() * 0.3);
      showHp();
      sea202Notice("Réserve utilisée · coque réparée");
      saveGame();
      syncHullReserve();
    }
    function syncHullReserve() {
      const button = document.getElementById("hullReserve");
      button.hidden = boatParts.coque !== 5 || foot.on || partie.sinking;
      const used = partie.VOYAGE.repairDay === Math.floor(partie.dayT / DAY_LENGTH);
      button.disabled = used || partie.boatHp <= 0 || partie.boatHp >= hpMax();
      button.textContent = used ? "Réserve utilisée aujourd’hui" : "Utiliser la réserve de réparation";
    }
    document.getElementById("hullReserve").addEventListener("click", useHullReserve);
    function drawParrotRecipe(g) {
      iconShape(
        g,
        [
          [3, 27],
          [15, 16],
          [22, 19],
          [29, 15],
          [43, 23],
          [31, 24],
          [24, 31],
          [17, 25],
        ],
        "#f1e4bb",
        "#6b5540",
      );
      iconOval(g, 26, 23, 4.1, 3.6, "#fff2d0");
      iconShape(
        g,
        [
          [29, 21],
          [35, 24],
          [29, 26],
        ],
        "#c89447",
      );
    }
    function abilityThumb(key) {
      return (g) => {
        const icon = abilityIcon(key);
        if (icon === "barrel") {
          drawResIcon(g, 23, 23, 1.35, "r:baril");
          return;
        }
        if (icon === "bird") {
          drawParrotRecipe(g);
          return;
        }
        if (icon === "sail") {
          iconShape(
            g,
            [
              [10, 34],
              [34, 34],
              [28, 39],
              [15, 39],
            ],
            "#ad7e51",
            "#553e2d",
          );
          iconShape(
            g,
            [
              [22, 8],
              [22, 30],
              [36, 28],
            ],
            "#dae7d9",
            "#516459",
          );
          return;
        }
        if (icon === "fog") {
          for (const [x, y, w] of [
            [20, 15, 13],
            [26, 23, 14],
            [19, 31, 11],
          ])
            iconOval(g, x, y, w, 3, "#9ebbb1", 0, "#506d68");
          return;
        }
        iconShape(
          g,
          [
            [23, 6],
            [28, 19],
            [33, 15],
            [35, 28],
            [31, 37],
            [16, 37],
            [11, 29],
            [16, 23],
            [19, 30],
          ],
          "#db8664",
          "#814e36",
        );
        iconOval(g, 23, 30, 4, 5, "#ffdfa2");
      };
    }
    function renderAtelier() {
      shopBody.replaceChildren();
      addBoatPreview();
      shopBody.appendChild(shopRow(hullDef().name, HULL_TRAITS[boatParts.coque - 1]));
      {
        const h = document.createElement("h3");
        h.textContent = "Équipement";
        shopBody.appendChild(h);
        for (const k of ["proue", "ancre", "lanterne"]) {
          const L = EQUIP[k],
            I = EQ_INFO[k];
          if (L >= 3) {
            shopBody.appendChild(
              shopRow(I.name + " · niveau 3", deckGearEffect(k, 3), null, "Niveau maximal"),
            );
            continue;
          }
          const c = EQ_COST[k][L],
            cp = costParts(c);
          const card = shopRow(
            I.name + " · niveau " + L + " → " + (L + 1),
            deckGearEffect(k, L + 1),
            shopBtn(
              L ? "Améliorer" : "Fabriquer",
              cp.ok && (freePurchases() || workbench.lvl >= L + 1),
              () => {
                payCost(c);
                EQUIP[k]++;
                shipPreview = null;
                buyFx();
                saveGame();
                renderShop();
                armsUIk = "";
              },
            ),
            cp.txt +
              (!freePurchases() && workbench.lvl < L + 1 ? " · " + WORKBENCH_NAMES[L + 1] + " requis" : ""),
            navyThumb({ k: "eq", key: k, v: L + 1 }),
            Object.keys(navyNeed(c)),
          );
          addCraftSources(card, navyNeed(c));
          shopBody.append(pvRow(card, { k: "eq", key: k, v: L + 1, label: I.name + " niveau " + (L + 1) }));
        }
        const h2 = document.createElement("h3");
        h2.textContent = "Arme équipée";
        shopBody.appendChild(h2);
        for (const k of ["canon", "harpon", "mortier"]) {
          const I = WP_INFO[k];
          let btn, state;
          if (ownedWeapons[k]) {
            btn =
              partie.WEAPON === k
                ? null
                : shopBtn("Équiper", true, () => {
                    partie.WEAPON = k;
                    saveGame();
                    renderShop();
                  });
            state = partie.WEAPON === k ? "Équipée · niveau d’arme " + boatParts.canon : "Achetée";
          } else {
            const cp = costParts(I.cost);
            btn = shopBtn("Acheter", cp.ok, () => {
              payCost(I.cost);
              ownedWeapons[k] = true;
              partie.WEAPON = k;
              buyFx();
              saveGame();
              renderShop();
            });
            state = cp.txt;
          }
          shopBody.appendChild(
            partie.WEAPON === k
              ? shopRow(I.name, I.desc, btn, state)
              : pvRow(
                  shopRow(
                    I.name,
                    I.desc,
                    btn,
                    state,
                    navyThumb({ k: "wp", key: k }),
                    Object.keys(navyNeed(I.cost || {})),
                  ),
                  { k: "wp", key: k, label: I.name },
                ),
          );
        }
        const hs = document.createElement("h3");
        hs.textContent = "Capacités de combat · " + secondaryWeapons.slots.length + "/2";
        shopBody.append(hs);
        for (const [key, ability] of Object.entries(SEC_INFO)) {
          const owned = key === "baril" || secondaryWeapons.own[key],
            equipped = secondaryWeapons.slots.includes(key);
          const full = secondaryWeapons.slots.length >= 2;
          const button = owned
            ? shopBtn(equipped ? "Retirer" : "Équiper", equipped || !full, () => {
                if (!canUseShipyard()) return;
                if (equipped) secondaryWeapons.slots = secondaryWeapons.slots.filter((id) => id !== key);
                else if (secondaryWeapons.slots.length < 2 && !secondaryWeapons.slots.includes(key))
                  secondaryWeapons.slots.push(key);
                saveGame();
                renderShop();
              })
            : shopBtn("Acheter", projCanPay(ability.cost), () => {
                if (!canUseShipyard() || secondaryWeapons.own[key] || !projCanPay(ability.cost)) return;
                payPurchase(ability.cost);
                secondaryWeapons.own[key] = true;
                showGold();
                saveGame();
                renderShop();
              });
          const state = equipped
            ? "Équipée"
            : owned
              ? full
                ? "Retire une capacité pour libérer une place"
                : "Disponible"
              : "Coût : " + projCostTxt(ability.cost);
          shopBody.append(
            shopRow(
              ability.name,
              ability.desc,
              button,
              state,
              abilityThumb(key),
              Object.keys(ability.cost || {}).filter((id) => RESOURCES[id]),
            ),
          );
        }
        const h3 = document.createElement("h3");
        h3.textContent = "Apparence";
        shopBody.appendChild(h3);
      }
      const p = document.createElement("p");
      p.style.cssText = "margin:0;font-size:13px;color:#5a4428";
      p.textContent =
        "Chantier naval · voiles, coques, pavillons et figures de proue. Ces changements sont cosmétiques, sans gain de puissance.";
      shopBody.appendChild(p);
      lookSection("Couleur de coque", "hull", LOOK_HULL);
      lookSection("Voile", "sail", LOOK_SAIL);
      lookSection("Pavillon", "flag", LOOK_FLAG);
      lookSection("Style de la figure de proue", "fig", LOOK_FIG, (i) =>
        i > 0 && boatParts.coque < 4 && look.fig !== i ? "Disponible à partir du Brick (coque niveau 4)" : "",
      );
    }
    // Figure de proue (coordonnées du bateau, proue vers +x)
    function drawFigurehead(x) {
      const f = look.fig;
      if (!f || boatParts.coque < 4) return;
      ctx.save();
      ctx.translate(x, 0);
      if (f === 1) {
        ctx.fillStyle = "#3aa59a";
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.quadraticCurveTo(-1, -3, 3, -1.5);
        ctx.lineTo(3, 1.5);
        ctx.quadraticCurveTo(-1, 3, -4, 0);
        ctx.fill();
        ctx.fillStyle = "#f0c8a0";
        ctx.beginPath();
        ctx.arc(5, 0, 2.4, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#d8a030";
        ctx.beginPath();
        ctx.arc(4.2, 0, 2.4, Math.PI * 0.55, Math.PI * 1.45);
        ctx.fill();
        ctx.fillStyle = "#e8b840";
        ctx.fillRect(1, -3, 3, 1);
        ctx.fillRect(1, 2, 3, 1);
      } else if (f === 2) {
        ctx.fillStyle = "#a8301f";
        ctx.beginPath();
        ctx.moveTo(-3, -2.5);
        ctx.lineTo(6, -1.2);
        ctx.lineTo(8, 0);
        ctx.lineTo(6, 1.2);
        ctx.lineTo(-3, 2.5);
        ctx.fill();
        ctx.fillStyle = "#e8d8b0";
        ctx.beginPath();
        ctx.moveTo(1, -2);
        ctx.lineTo(-3, -5);
        ctx.lineTo(0, -1.5);
        ctx.moveTo(1, 2);
        ctx.lineTo(-3, 5);
        ctx.lineTo(0, 1.5);
        ctx.fill();
        ctx.fillStyle = "#ffd040";
        ctx.fillRect(3.2, -1.5, 1, 1);
        ctx.fillRect(3.2, 0.5, 1, 1);
      } else {
        ctx.fillStyle = "#8a6a48";
        ctx.beginPath();
        ctx.ellipse(2, 0, 4, 3.4, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#6a4e34";
        ctx.beginPath();
        ctx.moveTo(1, -3);
        ctx.lineTo(-1, -4.5);
        ctx.lineTo(0, -2);
        ctx.moveTo(1, 3);
        ctx.lineTo(-1, 4.5);
        ctx.lineTo(0, 2);
        ctx.fill();
        ctx.fillStyle = "#ffe08a";
        ctx.beginPath();
        ctx.arc(3.4, -1.4, 1.2, 0, 7);
        ctx.arc(3.4, 1.4, 1.2, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#222";
        ctx.fillRect(3.6, -1.7, 0.7, 0.7);
        ctx.fillRect(3.6, 1.1, 0.7, 0.7);
        ctx.fillStyle = "#d09030";
        ctx.beginPath();
        ctx.moveTo(5.5, -0.5);
        ctx.lineTo(6.8, 0);
        ctx.lineTo(5.5, 0.5);
        ctx.fill();
      }
      ctx.restore();
    }

    function shopBtn(label, ok, fn, cls = "sell") {
      const b = document.createElement("button");
      b.type = "button";
      b.className = cls;
      b.textContent = label;
      b.disabled = !ok;
      if (ok) b.addEventListener("click", fn);
      return b;
    }
    // Vignette dessinée à gauche des objets qu'on peut créer ou acheter
    function itemThumb(id) {
      const item = (f) => ((f.item = true), f); // Ces vignettes reçoivent le contour des objets
      if (id === "fish") return item((g) => drawSpecies(g, 23, 23, 0.95, 0, 0));
      if (id.startsWith("f:")) return item((g) => drawSpecies(g, 23, 23, 0.95, spOf(id), 0));
      if (id.startsWith("c")) return item((g) => drawChestIcon(g, 23, 23, 1.4, Number(id[1]) || 0));
      if (id.startsWith("m:")) return item((g) => drawMapIcon(g, 23, 23, 1.4));
      return id;
    }
    let resourceAliases;
    function resourceWords(s) {
      return (
        " " +
        String(s ?? "")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, " ")
          .trim() +
        " "
      );
    }
    function mentionedResources(...parts) {
      if (!resourceAliases) {
        const names = Object.fromEntries(Object.entries(RESOURCES).map(([id, r]) => [id, [r.name]]));
        for (const [id, words] of Object.entries({
          "r:baie": ["baie sauvage", "baies sauvages"],
          "r:baiesgrillees": ["brochette de baies grillées"],
          "r:bois": ["bois", "bûche", "bûches"],
          "r:pierre": ["pierre", "pierres"],
          "r:fer": ["fer"],
          "r:ecaille": ["écaille", "écailles"],
          "r:fruit": ["fruit", "fruits"],
          "r:herbe": ["herbe", "herbes"],
          "r:fleur": ["fleur", "fleurs"],
          "r:champi": ["champignon", "champignons"],
          "r:charbon": ["charbon"],
          "r:lingot": ["lingot", "lingots"],
          "r:planche": ["planche", "planches"],
          "r:perle": ["perle", "perles"],
          "r:ragout": ["ragoût", "ragoûts"],
          "r:soupe": ["soupe", "soupes"],
          "r:brochette": ["brochette", "brochettes"],
          "r:infusion": ["infusion", "infusions"],
          fish: ["poisson commun", "poissons communs", "filet de poisson"],
        })) {
          (names[id] || (names[id] = [])).push(...words);
        }
        resourceAliases = Object.entries(names)
          .flatMap(([id, words]) => words.map((w) => [resourceWords(w), id]))
          .sort((a, b) => b[0].length - a[0].length);
      }
      return parts.flatMap((part) => {
        let words = resourceWords(part);
        const found = [];
        for (const [label, id] of resourceAliases) {
          if (!words.includes(label)) continue;
          found.push(id);
          words = words.split(label).join("  ");
        }
        return found;
      });
    }
    function appendResourceThumbs(node, ids) {
      if (!ids.length) return;
      const strip = document.createElement("div");
      strip.className = "resThumbs";
      for (const id of new Set(ids)) {
        const label = RESOURCES[id]?.name || (id === "fish" ? "Poisson commun" : id);
        const icon = thumbEl(itemThumb(id));
        icon.title = label;
        icon.setAttribute("role", "img");
        icon.setAttribute("aria-label", label);
        strip.append(icon);
      }
      node.append(strip);
    }
    function thumbEl(ic) {
      const c = document.createElement("canvas");
      c.className = "thumb";
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = c.height = Math.round(46 * dpr);
      const g = c.getContext("2d");
      g.scale(dpr, dpr);
      try {
        if (typeof ic === "string") drawResIcon(g, 23, 23, 1.25, ic);
        else ic(g);
      } catch (e) {
        softErr(e);
      }
      if (typeof ic === "string" || (ic && ic.item))
        uiIconOutline(c, 1.9 * dpr, typeof ic === "string" ? ic : null);
      return c;
    }
    function pickThumb(i) {
      return (g) => {
        g.save();
        g.translate(23, 23);
        g.scale(1.3, 1.3);
        drawToolGlyph(g, "pick", ["#8a8f96", "#b8bcc2", "#dfe4ea"][i] || "#8a8f96");
        if (i >= 2) {
          g.fillStyle = "#e03a4a";
          g.beginPath();
          g.arc(4, -10, 2, 0, 7);
          g.fill();
        }
        g.restore();
      };
    }
    function rodThumb(i) {
      return (g) => {
        const col = ["#c9a86a", "#9a6a3c", "#2b2b2b", "#e8e0f0"][i] || "#c9a86a";
        g.save();
        g.lineCap = "round";
        g.strokeStyle = "#3e3024";
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(8, 40);
        g.quadraticCurveTo(20, 18, 40, 6);
        g.stroke();
        g.strokeStyle = col;
        g.lineWidth = 2.4;
        g.stroke();
        g.fillStyle = "#6b4423";
        g.beginPath();
        g.arc(13, 32, 3.4, 0, 7);
        g.fill();
        g.strokeStyle = "#8a9098";
        g.lineWidth = 1;
        g.beginPath();
        g.arc(13, 32, 2, 0, 7);
        g.stroke();
        g.strokeStyle = "rgba(60,60,60,.7)";
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(40, 6);
        g.quadraticCurveTo(43, 22, 38, 34);
        g.stroke();
        g.fillStyle = "#e8402f";
        g.beginPath();
        g.arc(38, 36, 2.6, 0, Math.PI);
        g.fill();
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(38, 36, 2.6, Math.PI, 0);
        g.fill();
        if (i === 3) {
          g.fillStyle = "rgba(255,255,255,.8)";
          for (const [x, y] of [
            [22, 22],
            [30, 13],
          ]) {
            g.beginPath();
            g.arc(x, y, 1.3, 0, 7);
            g.fill();
          }
        }
        g.restore();
      };
    }
    function ic2(row) {
      return row.classList.contains("hasthumb") ? 1 : 0;
    }
    function shopRow(title, desc, btn, state, ic, ingredients = []) {
      const [result] = mentionedResources(title),
        art = ic || result;
      const effect = desc && typeof desc === "object" ? desc : null;
      const d = document.createElement("div");
      d.className = "shoprow" + (art ? " hasthumb" : "");
      if (art) {
        const result = thumbEl(typeof art === "string" ? itemThumb(art) : art);
        result.setAttribute("aria-hidden", "true");
        d.append(result);
      }
      const t = document.createElement("div");
      t.innerHTML = '<div class="iname"></div><p></p>' + (state ? '<div class="sstate"></div>' : "");
      t.querySelector(".iname").textContent = title;
      const description = t.querySelector("p");
      if (effect) {
        const effectBody = document.createElement("div");
        renderEffect(effectBody, effect);
        description.replaceWith(effectBody);
      } else description.textContent = desc;
      if (state) t.querySelector(".sstate").textContent = state;
      appendResourceThumbs(
        t,
        [...ingredients, ...mentionedResources(title, effect?.text ?? desc, state)].filter(
          (id) => id !== art || ingredients.includes(id),
        ),
      );
      d.append(t);
      if (btn) d.append(btn);
      return d;
    }
    function buyFx() {
      sellCoins();
      showGold();
      renderShop();
    }
    function shopTabsBar(tabs) {
      const bar = document.createElement("nav");
      bar.className = "maptabs";
      for (const [key, label] of tabs) {
        const b = shopBtn(
          label,
          true,
          () => {
            shopSub = key;
            shipPreview = null;
            renderShop();
            shopEl.querySelector(".card").scrollTop = 0;
          },
          key === shopSub ? "on" : "",
        );
        b.setAttribute("aria-pressed", String(key === shopSub));
        bar.append(b);
      }
      shopBody.prepend(bar);
    }
    function renderShop() {
      if (shopTab === "craft") {
        renderCraft();
        return;
      }
      if (shopTab === "production") {
        renderProduction(shopSub);
        return;
      }
      if (shopTab === "yard") {
        renderShipyard();
        return;
      }
      if (!["vendre", "acheter"].includes(shopSub)) shopSub = "vendre";
      document.getElementById("shopTitle").textContent = "Comptoir du ponton";
      document.getElementById("shopGold").parentElement.style.display = "";
      document.getElementById("shopGold").textContent = partie.gold.toLocaleString("fr-BE") + " or";
      shopBody.replaceChildren();
      const h = (text) => {
        const heading = document.createElement("h3");
        heading.textContent = text;
        shopBody.append(heading);
      };
      h("Réparation");
      if (partie.boatHp < hpMax()) {
        const c = purchasePrice(repairCost());
        shopBody.appendChild(
          shopRow(
            "Réparer la coque",
            "Coque à " + Math.round((partie.boatHp / hpMax()) * 100) + " %. Remise à neuf complète.",
            shopBtn("Réparer · " + c + " or", partie.gold >= c, () => {
              partie.gold -= c;
              partie.boatHp = hpMax();
              showHp();
              buyFx();
            }),
          ),
        );
      } else
        shopBody.appendChild(shopRow("Réparer la coque", "Ta coque est en parfait état.", null, "100 %"));
      if (partie.boatHp < hpMax()) {
        const need = Math.ceil((hpMax() - partie.boatHp) / 8),
          have = resCount("r:ecaille"),
          use = Math.min(need, have);
        shopBody.appendChild(
          shopRow(
            "Plaques d’écailles",
            "1 écaille répare 8 points de coque. Il en faut " +
              need +
              " pour tout réparer (tu en as " +
              have +
              ").",
            shopBtn(
              use ? "Réparer · " + use + " écaille" + (use > 1 ? "s" : "") : "Aucune écaille",
              use > 0,
              () => {
                removeRes("r:ecaille", use);
                partie.boatHp = Math.min(hpMax(), partie.boatHp + use * 8);
                showHp();
                buyFx();
              },
            ),
          ),
        );
      }
      if (shopSub === "vendre") {
        h("Commandes du comptoir");
        renderHomeOrders(shopBody);
      }
      if (shopSub === "vendre") {
        renderFishOrder(shopBody);
        renderReefBounty(shopBody);
      }

      h("Défis du jour");
      shopBody.appendChild(
        shopRow(
          "Défis et roue du jour",
          "Trois défis chaque jour, et une roue à tourner quand ils sont remplis.",
          shopBtn(dailyReady() ? "Récompense !" : "Voir", true, () => {
            shopEl.hidden = true;
            paused = false;
            openDaily();
          }),
          "",
        ),
      );
      if (buildings.ruche.built) {
        h("Produits de l’île");
        shopBody.appendChild(
          shopRow(
            "Miel, fleurs et confitures",
            "Le comptoir les paie plus cher que le prix courant.",
            shopBtn("Vendre", true, () => {
              shopEl.hidden = true;
              paused = false;
              openBuyer();
            }),
            "",
          ),
        );
      }
      h("Matériaux");
      for (const id of ["r:bois", "r:pierre", "r:fer", "r:poudre"]) {
        const pu = purchasePrice(Math.ceil(SELLP[id] * 3)),
          w = document.createElement("span");
        w.style.cssText = "display:flex;flex-direction:column;gap:6px;align-items:stretch";
        w.append(
          shopBtn("Acheter 1 · " + pu + " or", partie.gold >= pu && spaceFor(id, 1), () => {
            partie.gold -= pu;
            addRes(id, 1);
            buyFx();
          }),
          shopBtn(
            "Acheter 5 · " + pu * 5 + " or",
            partie.gold >= pu * 5 && spaceFor(id, 5),
            () => {
              partie.gold -= pu * 5;
              addRes(id, 5);
              buyFx();
            },
            "sell alt",
          ),
        );
        shopBody.appendChild(
          shopRow(
            RESOURCES[id].name,
            "Tu en as " + resCount(id) + " · pour ton établi quand la récolte ne suffit pas.",
            w,
            "",
            id,
          ),
        );
      }
      {
        const held = SELL_ORDER.filter((id) => invOnly(id) > 0);
        h("Revente des ressources");
        shopBody.appendChild(
          shopRow(
            "Prix du jour",
            "Demandés aujourd’hui : " + demandTxt() + " · prix ×1,6",
            shopBtn(
              "Troc du jour",
              true,
              () => {
                shopEl.hidden = true;
                openTroc();
              },
              "sell alt",
            ),
            "Le coffre n’est jamais vendu : seulement ton Sac",
            demandIds()[0],
          ),
        );
        {
          const qv = quickValue();
          shopBody.appendChild(
            shopRow(
              "Vente rapide",
              "Vend tout le Sac sauf les objets protégés et les trophées.",
              shopBtn("Tout vendre · " + qv + " or", qv > 0, () => {
                quickSell();
                renderShop();
              }),
              "",
            ),
          );
        }
        if (!held.length)
          shopBody.appendChild(
            shopRow(
              "Rien à vendre",
              "Rapporte des ressources de tes sorties : bois, pierres, fleurs, écailles, fer, perles…",
              null,
              "",
            ),
          );
        for (const id of held) {
          const n = invOnly(id),
            pu = priceOf(id),
            tot = Math.floor(n * pu),
            one = Number.isInteger(pu) ? 1 : Math.max(1, Math.ceil(1 / (pu % 1 || 1))),
            wrap = document.createElement("span");
          wrap.className = "btn2";
          const b1 = shopBtn(
            "Vendre " + one + " · " + Math.floor(one * pu) + " or",
            n >= one && !partie.LOCKS[id],
            () => {
              invTake(id, one);
              partie.gold += Math.floor(one * pu);
              buyFx();
            },
          );
          const b2 = shopBtn(
            "Tout · " + tot + " or",
            tot > 0 && n > one && !partie.LOCKS[id],
            () => {
              invTake(id, n);
              partie.gold += tot;
              buyFx();
            },
            "sell alt",
          );
          wrap.append(b1, b2);
          wrap.style.cssText = "display:flex;flex-direction:column;gap:6px;align-items:stretch";
          const row = shopRow(
              RESOURCES[id].name + " × " + n,
              (demandIds().includes(id) ? "★ Demandé aujourd’hui · " : "") +
                pu.toLocaleString("fr-BE") +
                " or pièce",
              wrap,
              "",
              id,
            ),
            lk = document.createElement("button");
          lk.type = "button";
          lk.className = "lockBtn" + (partie.LOCKS[id] ? " on" : "");
          lk.textContent = partie.LOCKS[id] ? "🔒 Protégé" : "🔓 Protéger";
          lk.addEventListener("click", () => {
            toggleLock(id);
            renderShop();
          });
          row.children[ic2(row)].appendChild(lk);
          shopBody.appendChild(row);
        }
      }
      let tab = "vendre";
      for (const el of shopBody.children) {
        if (el.tagName === "H3") tab = el.textContent === "Matériaux" ? "acheter" : "vendre";
        el.hidden = tab !== shopSub;
      }
      shopTabsBar([
        ["vendre", "Réparer et vendre"],
        ["acheter", "Acheter"],
      ]);
    }
    let shipyardReadOnly = false;
    function renderShipyard() {
      const use = !shipyardReadOnly && canUseShipyard();
      document.getElementById("shopTitle").textContent = shipyardReadOnly
        ? "Plans du chantier naval"
        : "Chantier naval";
      document.getElementById("shopGold").parentElement.style.display = "";
      document.getElementById("shopGold").textContent = partie.gold.toLocaleString("fr-BE") + " or";
      shopBody.replaceChildren();
      if (use && shopSub === "perso") {
        renderAtelier();
        shopTabsBar([
          ["amel", "Améliorer"],
          ["perso", "Personnaliser"],
        ]);
        return;
      }
      addBoatPreview();
      if (!use)
        shopBody.append(
          shopRow(
            "Plans du bateau",
            harborProjects.chantier
              ? "Approche-toi du chantier naval pour installer une amélioration."
              : "Construis et pose le chantier naval depuis Fabriquer → Constructions.",
            harborProjects.chantier
              ? null
              : shopBtn("Voir le plan", true, () => openCraft("build", "chantier")),
          ),
        );
      const pct = Math.round((partie.boatHp / hpMax()) * 100);
      if (use && pct < 100) {
        const cost = purchasePrice(repairCost());
        shopBody.append(
          shopRow(
            "Inspection de la coque",
            "Intégrité : " + pct + " %",
            shopBtn("Réparer · " + cost + " or", partie.gold >= cost, () => {
              if (!canUseShipyard() || partie.gold < cost) return;
              partie.gold -= cost;
              partie.boatHp = hpMax();
              showHp();
              saveGame();
              renderShipyard();
            }),
            "",
            navyThumb(),
          ),
        );
      }
      for (const k of ["coque", "voile", "canon", "cale"]) {
        const L = boatParts[k],
          info = PARTS_INFO[k],
          c = shipPartUpgradeCosts[k][L - 1];
        if (!c) continue;
        const need = navyNeed(c),
          stage = L < 3 ? 1 : L === 3 ? 2 : 3;
        const ready =
          use &&
          (freePurchases() ||
            (workbench.lvl >= stage &&
              partie.level >= (c.lv || 0) &&
              bossTrophies() >= (c.bt || 0) &&
              costParts(c).ok));
        const spec = { k: "part", key: k, v: L + 1, label: info.name + " niveau " + (L + 1) };
        const title = k === "coque" ? HULLS[L - 1].name + " → " + HULLS[L].name : spec.label;
        const requirements = [
          WORKBENCH_NAMES[stage],
          c.lv ? "combat niveau " + c.lv : "",
          c.bt ? c.bt + " trophée(s) de boss" : "",
        ]
          .filter(Boolean)
          .join(" · ");
        // niveau 3 : on choisit une des deux voies (choix définitif)
        if (L === 2 && !partie.voies[k]) {
          for (const [v, V] of Object.entries(VOIES[k]))
            shopBody.append(
              pvRow(
                catalogRecipe(
                  V.nom + " (niveau 3)",
                  V.effet + " Choix définitif. " + shipChangeEffect(k, L + 1, requirements),
                  need,
                  ready,
                  () => {
                    if (!canUseShipyard() || boatParts[k] !== L || partie.voies[k]) return;
                    shipPreview = null;
                    const avant = hpMax();
                    partie.voies[k] = v;
                    if (k === "coque") partie.boatHp += hpMax() - avant;
                    upgradePart(k);
                    toast.textContent = V.nom + " · " + V.effet;
                    toast.style.color = "#ffe29a";
                    biomeBannerT = 3;
                    saveGame();
                    renderShipyard();
                  },
                  navyThumb(spec),
                  "Choisir",
                ),
                spec,
              ),
            );
          continue;
        }
        shopBody.append(
          pvRow(
            catalogRecipe(
              title + (partie.voies[k] ? " · " + VOIES[k][partie.voies[k]].nom : ""),
              shipChangeEffect(k, L + 1, requirements),
              need,
              ready,
              () => {
                if (!canUseShipyard() || boatParts[k] !== L) return;
                shipPreview = null;
                upgradePart(k);
                saveGame();
              },
              navyThumb(spec),
              "Améliorer",
            ),
            spec,
          ),
        );
      }
      if ((partie.barquePlan || freePurchases()) && boatParts.coque === 1) {
        const spec = { k: "part", key: "coque", v: 2, label: "Barque de découverte" };
        shopBody.append(
          pvRow(
            catalogRecipe(
              spec.label,
              "Plan de la crique · coque plus stable.",
              barqueCost,
              use && canPay(barqueCost),
              () => {
                if (!canUseShipyard() || boatParts.coque !== 1 || !canPay(barqueCost)) return;
                payCraft(barqueCost);
                const oldMax = hpMax();
                boatParts.coque = 2;
                partie.boatHp += hpMax() - oldMax;
                showHp();
                packInv();
                saveGame();
                renderShipyard();
              },
              navyThumb(spec),
              "Construire",
            ),
            spec,
          ),
        );
      }
      if (boatParts.coque === 1 || partie.outrigger) {
        shopBody.append(
          catalogRecipe(
            "Stabilisateur latéral",
            playerEffect(
              "Stabilise la ligne quand tu pêches depuis le bateau.",
              "À-coups des vagues réduits de 55 %.",
            ),
            OUTRIGGER_COST,
            use && !partie.outrigger && canPay(OUTRIGGER_COST),
            () => {
              if (!canUseShipyard() || partie.outrigger || !canPay(OUTRIGGER_COST)) return;
              payCraft(OUTRIGGER_COST);
              partie.outrigger = true;
              saveGame();
              renderShipyard();
            },
            stabilizerThumb,
            partie.outrigger ? "Installé" : "Installer",
          ),
        );
      }
      for (const [id, M] of Object.entries(RAFT_MEMORIES))
        if (M.found) {
          shopBody.append(
            shopRow(
              M.name,
              M.mounted ? "Fixé au bateau" : "Souvenir du radeau",
              shopBtn(M.mounted ? "Retirer" : "Fixer", use && canMountRaftMemory(), () => {
                mountRaftMemory(id);
                renderShipyard();
              }),
              "",
              (g) => drawRaftMemory(g, id, 23, 23, 1.2),
            ),
          );
        }
      const shield = ACCESSORIES.bouclier;
      if (!partie.ownedAccessories.bouclier)
        shopBody.append(
          catalogRecipe(
            shield.name,
            TRAVEL_EFFECTS.bouclier,
            shield.craft,
            use && accCanCraft("bouclier"),
            () => accCraft("bouclier", renderShipyard),
            accThumb("bouclier"),
          ),
        );
      if (use)
        shopTabsBar([
          ["amel", "Améliorer"],
          ["perso", "Personnaliser"],
        ]);
    }
    function stabilizerThumb(g) {
      iconShape(
        g,
        [
          [5, 20],
          [35, 14],
          [41, 18],
          [12, 25],
        ],
        "#ba874e",
        "#6c4a2e",
      );
      for (const x of [12, 27]) {
        g.strokeStyle = "#69452d";
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x, 21);
        g.lineTo(x + 5, 33);
        g.stroke();
      }
      iconShape(
        g,
        [
          [9, 34],
          [37, 29],
          [41, 33],
          [13, 39],
        ],
        "#bf935c",
        "#634028",
      );
    }

    function openShop(tab = "shop", sub, readOnly = false) {
      shopTab = tab === "atelier" ? "craft" : tab;
      if (tab === "atelier") craftCategory = "gear";
      if (sub !== undefined) shopSub = sub;
      shipyardReadOnly = readOnly;
      shipPreview = null;
      renderShop();
      shopEl.hidden = false;
      paused = true;
      touch = null;
      shopEl.querySelector(".card").scrollTop = 0;
    }
    document.getElementById("shopClose").addEventListener("click", () => {
      shopEl.hidden = true;
      paused = false;
    });
    shopEl.addEventListener("pointerdown", (e) => e.stopPropagation());

    // Première épave : trois pièces de plain-pied, avec une échelle qui reste émergée.
    const WRECK_ROOMS = ["Brèche", "Réserve", "Cabine du capitaine"];
    const WRECK_SCENE = { length: 536, exit: 38, collector: 112, crate: 229, tracks: 325, journal: 440 };
    const FORGE_CAVE = { length: 180, exit: 26, ore: 132 };

    const forgeCrab = { mode: "idle", elapsed: 0, x: 0, y: 0, dx: 0, dy: 0, hit: false };
    function resetForgeCrab() {
      Object.assign(forgeCrab, {
        mode: "idle",
        elapsed: 0,
        hit: false,
        x: forgeSite?.cx ?? 0,
        y: forgeSite?.cy ?? 0,
      });
    }
    function forgeLocation() {
      const is = mineIsland("lave");
      if (!is) {
        forgeSite = null;
        return null;
      }
      if (forgeSite?.is === is) return forgeSite;
      const mine = MINES2.lave;
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12,
          ux = Math.cos(a),
          uy = Math.sin(a),
          r = radiusAt(is, a);
        const x = is.x + ux * r * 0.79,
          y = is.y + uy * r * 0.79,
          cx = is.x + ux * r * 0.33,
          cy = is.y + uy * r * 0.33;
        if (Math.hypot(x - mine.ex, y - mine.ey) < 38 || Math.hypot(x - cx, y - cy) < 36) continue;
        if (![0, 17, 32].every((d) => walkable(is, x - d * ux, y - d * uy)) || !walkable(is, cx, cy))
          continue;
        if (![-18, 18].every((d) => walkable(is, x - 15 * ux - d * uy, y - 15 * uy + d * ux))) continue;
        forgeSite = { is, x, y, cx, cy, ux, uy };
        resetForgeCrab();
        return forgeSite;
      }
      return null;
    }
    function updateForgeCrab(dt) {
      const site = foot.on && foot.is?.b === 3 ? forgeLocation() : null,
        C = forgeCrab;
      if (!site || foot.is !== site.is || partie.forgeOpened) {
        if (C.mode !== "idle") resetForgeCrab();
        return;
      }
      C.elapsed += dt;
      if (C.mode === "idle") {
        if (Math.hypot(foot.x - C.x, foot.y - C.y) < 81) {
          C.mode = "wind";
          C.elapsed = 0;
        }
      } else if (C.mode === "wind") {
        const d = Math.hypot(foot.x - C.x, foot.y - C.y);
        if (d > 102) {
          resetForgeCrab();
          return;
        }
        if (C.elapsed >= 0.85 && d > 0) {
          C.dx = (foot.x - C.x) / d;
          C.dy = (foot.y - C.y) / d;
          C.elapsed = 0;
          C.hit = false;
          C.mode = "charge";
        }
      } else if (C.mode === "charge") {
        const x = C.x + C.dx * 142 * dt,
          y = C.y + C.dy * 142 * dt;
        if (Math.hypot(x - site.x, y - site.y) < 11 && !C.hit) {
          partie.forgeOpened = true;
          resetForgeCrab();
          victory("PASSAGE OUVERT", "Le crabe-forge a fendu la roche.");
          saveGame();
          return;
        }
        if (!walkable(site.is, x, y) || C.elapsed > 0.84) {
          C.mode = "rest";
          C.elapsed = 0;
          return;
        }
        C.x = x;
        C.y = y;
        if (!C.hit && Math.hypot(x - foot.x, y - foot.y) < 13) {
          C.hit = true;
          foot.goal = null;
          foot.swing = Math.max(foot.swing, 0.45);
          popText(foot.x, foot.y - 24, "Bousculé !", "255,174,116");
        }
      } else if (C.elapsed > 1.15) resetForgeCrab();
    }
    function tapForge(x, y) {
      if (foot.is?.b !== 3) return false;
      const P = forgeLocation();
      if (!P || foot.is !== P.is || Math.hypot(x - P.x, y - (P.y - 8)) > 24) return false;
      if (!partie.forgeOpened && forgeCrab.mode === "charge") return false;
      foot.goal = { k: "forge", x: P.x - P.ux * 16, y: P.y - P.uy * 16 };
      return true;
    }
    function actForge() {
      if (partie.forgeOpened) {
        beginHullVisit(FORGE_CAVE);
        return;
      }
      shoreRescueMessage("Attends que le crabe s’élance, puis écarte-toi sur le côté.");
    }
    function mineForgeOre() {
      if (partie.forgeMined) return;
      const S = wreckVisit;
      if (!toolUsable("pick")) {
        S.message = "Il te faut une pioche en état.";
        S.messageUntil = gameTime + 4;
        return;
      }
      if (mine.pick < 2) {
        S.message = "Une pioche d’acier est nécessaire pour l’obsidienne.";
        S.messageUntil = gameTime + 4;
        return;
      }
      if (!spaceFor("r:obsidienne", 4)) {
        S.message = "Fais de la place pour 4 obsidiennes.";
        S.messageUntil = gameTime + 4;
        return;
      }
      partie.forgeMined = true;
      addRes("r:obsidienne", 4);
      wearTool("pick");
      S.message = "4 obsidiennes dans le Sac";
      S.messageUntil = gameTime + 4;
      bagBump();
      saveGame();
    }
    function collectorLabel() {
      return (
        ["Déposer un coquillage", "Reculer", "Prendre le fragment", "Compléter la carte"][
          partie.collectorStage
        ] || ""
      );
    }
    function collectorAction() {
      const S = wreckVisit;
      if (S.scene !== WRECK_SCENE) return;
      const say = (message) => {
        S.message = message;
        S.messageUntil = gameTime + 5;
      };
      if (partie.collectorStage === 0) {
        if (!memoryAtLowTide()) {
          say("Le poulpe reviendra à marée basse.");
          return;
        }
        if (!invOnly("r:coquillage")) {
          say("Il tend son bras vers les coquillages brillants.");
          return;
        }
        invTake("r:coquillage", 1);
        partie.collectorStage = 1;
        say("Recule pour le laisser sortir de sa cachette.");
        saveGame();
      } else if (partie.collectorStage === 1) {
        S.target = { x: WRECK_SCENE.collector - 62 };
      } else if (partie.collectorStage === 2) {
        partie.collectorStage = 3;
        say("Fragment de carte trouvé · tu peux compléter le tracé.");
        saveGame();
      } else if (partie.collectorStage === 3) {
        if (hasMap()) {
          say("Suis ta carte actuelle avant de compléter le fragment.");
          return;
        }
        const map = makeTreasure();
        if (!map || !addItem("m:carte")) {
          say(!map ? "Le tracé est illisible ici. Reviens plus tard." : "Libère une case dans le Sac.");
          return;
        }
        partie.tmap = map;
        partie.collectorStage = 4;
        say("Carte au trésor complétée · ouvre-la depuis le Sac.");
        saveGame();
      }
    }
    const SHOP_INTERIOR_WIDTH = 0.9;
    const SHOP_SCENE = {
      length: 242 * SHOP_INTERIOR_WIDTH,
      exit: 29 * SHOP_INTERIOR_WIDTH,
      counter: 170 * SHOP_INTERIOR_WIDTH,
    };
    const ISLAND_ROOMS = {
      atelier: {
        name: () => WORKBENCH_NAMES[workbench.lvl],
        label: "Fabriquer",
        action: () => openShop("atelier"),
        prop: "workbench",
      },
      hut: { name: () => HUT_LV[hutState.lvl].name, label: "Se reposer", action: () => openHut() },
      house: { name: () => "Maison du village", prop: "home" },
      light: { name: () => "Phare", prop: "light" },
      yard: {
        name: () => "Chantier naval",
        label: "Utiliser le chantier",
        action: () => openShipyard(),
        prop: "yard",
      },
      scierie: {
        name: () => BLD_DEF.scierie.name,
        label: "Scier des planches",
        action: () => openProduction("scierie"),
        prop: "saw",
      },
      sechoir: {
        name: () => BLD_DEF.sechoir.name,
        label: "Utiliser le séchoir",
        action: () => openProduction("sechoir"),
        prop: "dry",
      },
      poule: {
        name: () => BLD_DEF.poule.name,
        label: "Récolter les œufs",
        action: () => {
          bldCollect("poule");
          openIsle();
        },
        prop: "coop",
      },
    };
    const BUILDING_SCENE = { length: 224, exit: 29, counter: 161 };
    const TENT_SCENE = { length: 159, exit: 25, counter: 110 };
    const WHALE_SCENE = { length: 158, exit: 26, cork: 105 };
    const shopEnter = document.getElementById("shopEnter");
    function shopEntryNearby() {
      return (
        foot.on &&
        foot.is?.home &&
        canUseShoreAction() &&
        tune.hidden &&
        fish.mode === "idle" &&
        Math.hypot(foot.x - SHOP_ENTRANCE.x, foot.y - SHOP_ENTRANCE.y) < 29
      );
    }
    function enterShopInterior() {
      if (!shopEntryNearby()) return;
      beginHullVisit(SHOP_SCENE);
    }
    function enterIslandBuilding(key) {
      if (!canUseShoreAction() || !foot.on || !tune.hidden || fish.mode !== "idle") return;
      beginHullVisit(key === "hut" && hutState.lvl === 0 ? TENT_SCENE : BUILDING_SCENE, key);
    }
    shopEnter.addEventListener("pointerdown", (e) => e.stopPropagation());
    shopEnter.addEventListener("click", enterShopInterior);
    const wreckVisit = {
      active: false,
      scene: WRECK_SCENE,
      x: 38,
      cam: 38,
      walk: 0,
      face: 0,
      target: null,
      read: false,
      bait: false,
      tracks: false,
      messageUntil: 0,
    };
    const wreckEnterBtn = document.getElementById("wreckEnter");
    const wreckRoom = document.getElementById("wreckRoom");
    const wreckAction = document.getElementById("wreckAction");
    const wreckExitBtn = document.getElementById("wreckExit");
    const wreckNote = document.getElementById("wreckNote");

    function availableWreckEntry() {
      if (
        !STARTER_WRECK ||
        wreckVisit.active ||
        !canUseShoreAction() ||
        partie.sinking ||
        fish.mode !== "idle" ||
        !memoryAtLowTide() ||
        !tune.hidden
      )
        return false;
      const P = wreckAccessPoint();
      if (foot.on) return foot.is === STARTER_WRECK && Math.hypot(foot.x - P.x, foot.y - P.y) < 46;
      const shore = wreckSandPath();
      return Math.hypot(boat.x - shore.x, boat.y - shore.y) < 88 && Math.hypot(boat.vx, boat.vy) < 18;
    }
    function enterWreck() {
      if (!availableWreckEntry()) return;
      if (!foot.on) disembark(STARTER_WRECK);
      beginHullVisit(WRECK_SCENE);
      saveGame();
    }
    function beginHullVisit(scene, building = null) {
      arrowLight = null;
      shoreTarget = null;
      setNavalTarget(null);
      audio();
      endTreePlanting();
      touch = null;
      boatMenu = false;
      shoreMusket = null;
      foot.goal = null;
      foot.axeStroke = null;
      foot.swing = 0;
      Object.assign(wreckVisit, {
        active: true,
        scene,
        building,
        x: scene.exit,
        cam: scene.exit,
        walk: 0,
        face: 0,
        moving: false,
        target: null,
        messageUntil: 0,
      });
      document.body.classList.add("inmine", "inwreck");
      wreckRoom.hidden = false;
      wreckExitBtn.hidden = false;
      wreckExitBtn.textContent =
        scene === WRECK_SCENE || scene === CORSAIR_SCENE ? "Rejoindre le bateau" : "Sortir";
      for (const id of ["tipBub", "recastBtn", "bossBar"]) document.getElementById(id).hidden = true;
      syncWreckControls();
      if (audioCtx) noise(0.36, 0.07, 480);
    }
    function leaveWreck(completeWhale = true) {
      const scene = wreckVisit.scene,
        building = wreckVisit.building;
      const onIsland = scene !== WRECK_SCENE && scene !== CORSAIR_SCENE;
      wreckVisit.building = null;
      wreckVisit.scene = WRECK_SCENE;
      wreckVisit.active = false;
      wreckVisit.target = null;
      touch = null;
      wreckRoom.hidden = true;
      wreckExitBtn.hidden = true;
      wreckAction.hidden = true;
      document.body.classList.remove("inmine", "inwreck");
      if (onIsland) {
        foot.goal = null;
        foot.moving = false;
        if (building === "hut") ensureHutFooting();
        if (completeWhale && scene === WHALE_SCENE) finishWhaleRescue();
        return;
      }
      embark();
      cam.x = boat.x;
      cam.y = boat.y;
    }
    function openWreckNote() {
      wreckVisit.target = null;
      if (!wreckVisit.read) {
        wreckVisit.read = true;
        saveGame();
      }
      wreckNote.hidden = false;
      paused = true;
      touch = null;
      document.getElementById("wreckNoteClose").focus();
    }
    function takeWreckSupplies() {
      wreckVisit.target = null;
      const needed = !wreckVisit.bait;
      const hasRoom = needed && spaceFor("r:appat1", 5);
      const newMemory = claimRaftMemory("plank");
      if (hasRoom) {
        addRes("r:appat1", 5);
        wreckVisit.bait = true;
        saveGame();
      }
      if (newMemory || hasRoom || needed) {
        wreckVisit.message = newMemory
          ? "Planche et gouvernail récupérés" +
            (hasRoom ? " · 5 appâts" : needed ? " · sac plein pour les appâts" : "")
          : hasRoom
            ? "5 appâts récupérés"
            : "Ton sac est plein";
        wreckVisit.messageUntil = gameTime + 3.6;
      }
    }
    function inspectWreckTracks() {
      if (wreckVisit.tracks) return;
      wreckVisit.tracks = true;
      wreckVisit.message = "Des traces de pinces mènent à la cabine.";
      wreckVisit.messageUntil = gameTime + 4.5;
      saveGame();
    }
    function syncWreckControls() {
      const S = wreckVisit;
      const shop = S.scene === SHOP_SCENE;
      const building = ISLAND_ROOMS[S.building];
      const whale = S.scene === WHALE_SCENE;
      const cave = S.scene === FORGE_CAVE;
      const byCollector =
        S.scene === WRECK_SCENE &&
        Math.abs(S.x - WRECK_SCENE.collector) < 26 &&
        partie.collectorStage < 4 &&
        (memoryAtLowTide() || partie.collectorStage > 0);
      const corsaire = S.scene === CORSAIR_SCENE;
      const title = corsaire
        ? "Épave du corsaire · " + CORSAIR_ROOMS[S.x < 300 ? 0 : S.x < CORSAIR_CLOISON + 20 ? 1 : 2]
        : cave
          ? "Grotte du crabe-forge"
          : whale
            ? "Dans la bouche de la baleine"
            : shop
              ? "Échoppe de l’île"
              : building
                ? building.name()
                : WRECK_ROOMS[S.x < 154 ? 0 : S.x < 331 ? 1 : 2] + " · " + tideLabel();
      if (wreckRoom.textContent !== title) wreckRoom.textContent = title;
      const target = corsaire
        ? scaphEnPortee()
          ? "frapper"
          : partie.corsaire.cloison && !partie.corsaire.tresor && Math.abs(S.x - CORSAIR_SCENE.tresor) < 30
            ? "tresor"
            : ""
        : cave
          ? partie.forgeMined
            ? ""
            : "ore"
          : byCollector
            ? "collector"
            : whale
              ? partie.whaleCorkRemoved
                ? ""
                : "cork"
              : building
                ? building.action
                  ? "counter"
                  : ""
                : shop
                  ? "counter"
                  : Math.abs(S.x - WRECK_SCENE.crate) < 27 && !S.bait
                    ? "crate"
                    : !S.tracks && Math.abs(S.x - WRECK_SCENE.tracks) < 25
                      ? "tracks"
                      : Math.abs(S.x - WRECK_SCENE.journal) < 26
                        ? "journal"
                        : "";
      if (whale) wreckExitBtn.textContent = partie.whaleCorkRemoved ? "Retour sur la plage" : "Sortir";
      wreckAction.hidden = !target;
      if (target) {
        const label =
          target === "frapper"
            ? "Frapper"
            : target === "tresor"
              ? "Ouvrir le coffre du corsaire"
              : target === "ore"
                ? "Miner l’obsidienne"
                : target === "collector"
                  ? collectorLabel()
                  : whale
                    ? "Dégager le bouchon"
                    : building
                      ? building.label
                      : shop
                        ? "Commercer"
                        : target === "crate"
                          ? "Fouiller la caisse"
                          : target === "tracks"
                            ? "Examiner les traces"
                            : "Lire le journal";
        if (wreckAction.textContent !== label) wreckAction.textContent = label;
        wreckAction.dataset.target = target;
      }
    }
    function wreckTap(e) {
      const { scale, left, floor } = wreckFrame();
      const x = left + e.clientX / scale,
        y = (e.clientY - floor) / scale;
      if (y < -145 || y > 28) return;
      const scene = wreckVisit.scene;
      const key = Object.keys(scene).find(
        (k) =>
          k !== "length" &&
          (k !== "collector" ||
            (partie.collectorStage < 4 && (memoryAtLowTide() || partie.collectorStage > 0))) &&
          (k !== "ore" || !partie.forgeMined) &&
          (k !== "tresor" || (partie.corsaire.cloison && !partie.corsaire.tresor)) &&
          (k !== "counter" || !wreckVisit.building || ISLAND_ROOMS[wreckVisit.building].action) &&
          Math.abs(x - scene[k]) < 23 &&
          !(k === "cork" && partie.whaleCorkRemoved),
      );
      if (
        !key &&
        scene === WRECK_SCENE &&
        weaponModel()?.bow &&
        partie.selectedArrow === "r:flechelue" &&
        Math.abs(x - wreckVisit.x) > 22 &&
        Math.abs(x - wreckVisit.x) < 190 &&
        spendWeaponAmmo(weaponModel())
      ) {
        addArrowLight(x, y, WRECK_SCENE);
        weaponFeedback(weaponModel());
        return;
      }
      wreckVisit.target = key ? { x: scene[key], key } : { x: Math.max(15, Math.min(scene.length - 17, x)) };
    }
    function updateWreckVisit(dt) {
      const S = wreckVisit;
      gameTime += dt;
      partie.dayT += dt;
      if (S.scene !== WRECK_SCENE) bldTick(dt);
      if (S.scene === CORSAIR_SCENE) {
        updateScaph(dt);
        if (!wreckVisit.active) return;
      }
      const dx = touch ? touch.x - touch.ox : 0;
      let direction = 0;
      if (Math.abs(dx) > 10) {
        direction = Math.sign(dx) * Math.min(1, (Math.abs(dx) - 10) / 46);
        S.target = null;
      } else if (S.target) direction = Math.sign(S.target.x - S.x);
      const distance = 68 * dt;
      const old = S.x;
      if (S.target && Math.abs(S.target.x - S.x) <= distance) {
        S.x = S.target.x;
        const { key } = S.target;
        S.target = null;
        if (key === "exit") {
          leaveWreck();
          return;
        }
        if (key === "crate") takeWreckSupplies();
        if (key === "tracks") inspectWreckTracks();
        if (key === "cork") removeWhaleCork();
        if (key === "journal") openWreckNote();
        if (key === "collector") collectorAction();
        if (key === "ore") mineForgeOre();
        if (key === "tresor") ouvrirTresorCorsaire();
        if (key === "counter") {
          if (S.scene === SHOP_SCENE) openShop("shop", "vendre");
          else ISLAND_ROOMS[S.building]?.action?.();
        }
      } else S.x = Math.max(15, Math.min(S.scene.length - 17, S.x + direction * distance));
      if (
        S.scene === WRECK_SCENE &&
        partie.collectorStage === 1 &&
        Math.abs(S.x - WRECK_SCENE.collector) >= 48
      ) {
        partie.collectorStage = 2;
        S.message = "Le poulpe emporte le coquillage et dépose un fragment.";
        S.messageUntil = gameTime + 5;
        saveGame();
      }
      if (S.scene === CORSAIR_SCENE && !partie.corsaire.cloison && S.x > CORSAIR_CLOISON - 16) {
        S.x = CORSAIR_CLOISON - 16;
        if (S.target && S.target.x > S.x) S.target = null;
      }
      if (S.x !== old) S.face = S.x > old ? 0 : Math.PI;
      S.moving = S.x !== old;
      S.walk += Math.abs(S.x - old) * 0.19;
      S.cam += (S.x - S.cam) * Math.min(1, dt * 9);
      if (audioCtx && dt > 0 && Math.floor(gameTime / 3.6) !== Math.floor((gameTime - dt) / 3.6))
        noise(0.15, 0.025, 1750);
      syncWreckControls();
    }
    function wreckFrame() {
      const scene = wreckVisit.scene;
      const length = scene.length;
      const room = scene === SHOP_SCENE || !!wreckVisit.building;
      const previousScale = Math.max(
        1.2,
        scene === SHOP_SCENE ? Math.min(3.25, H / 205, W / 125) : Math.min(2.65, H / 235, W / 155),
      );
      const scale = room ? Math.min(previousScale * 0.8, W / (length + 16), H / 255) : previousScale;
      const view = W / scale;
      const left =
        view >= length
          ? (length - view) / 2
          : Math.max(0, Math.min(length - view, wreckVisit.cam - view * 0.5));
      return { scale, left, floor: H * (room ? 0.55 : 0.61) };
    }
    for (const button of [wreckEnterBtn, wreckAction, wreckExitBtn, wreckNote])
      button.addEventListener("pointerdown", (e) => e.stopPropagation());
    wreckEnterBtn.addEventListener("click", enterWreck);
    wreckExitBtn.addEventListener("click", () => {
      if (!wreckVisit.active || paused) return;
      touch = null;
      wreckVisit.target = { x: wreckVisit.scene.exit, key: "exit" };
    });
    wreckAction.addEventListener("click", () => {
      if (!wreckVisit.active || paused) return;
      const key = wreckAction.dataset.target;
      if (key === "frapper") frapperScaph();
      else if (key === "counter" || key === "cork" || key === "ore" || key === "tresor") {
        touch = null;
        wreckVisit.target = { x: wreckVisit.scene[key], key };
      } else if (key === "collector") collectorAction();
      else if (key === "journal") openWreckNote();
      else if (key === "tracks") inspectWreckTracks();
      else takeWreckSupplies();
    });
    document.getElementById("wreckNoteClose").addEventListener("click", () => {
      wreckNote.hidden = true;
      paused = false;
      if (wreckVisit.active && !wreckAction.hidden) wreckAction.focus();
    });
    wreckNote.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        document.getElementById("wreckNoteClose").click();
      }
    });

    function wreckTimber(c, x, y, w, h, angle, color) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      iconShape(
        c,
        [
          [0, 1],
          [w - 2, 0],
          [w, h * 0.44],
          [w - 4, h * 0.7],
          [w - 1, h],
          [1, h],
        ],
        color,
        "#392724",
      );
      adventurerLine(c, "#bd8d5e", 0.85, () => {
        c.moveTo(4, 2);
        c.quadraticCurveTo(w * 0.47, h * 0.38, w - 5, 2);
      });
      adventurerLine(c, "#50382f", 0.7, () => {
        c.moveTo(6, h - 2);
        c.lineTo(w * 0.48, h * 0.57);
        c.lineTo(w - 7, h - 1.5);
      });
      iconOval(c, 4, h * 0.5, 0.9, 0.82, "#2e2826");
      iconOval(c, w - 6, h * 0.56, 0.9, 0.82, "#2e2826");
      c.restore();
    }
    function wreckKelp(c, x, y, size, down = false) {
      c.save();
      c.translate(x, y);
      c.scale(size, down ? size : -size);
      for (let i = 0; i < 5; i++) {
        const sway = Math.sin(gameTime * 1.85 + i + x * 0.06) * 3,
          tip = (i - 2) * 4 + sway,
          len = 14 + (i % 3) * 6;
        const end = i - 2;
        adventurerForm(
          c,
          ["#45664e", "#65864f", "#92a769"][i % 3],
          () => {
            c.moveTo(end, 0);
            c.bezierCurveTo(end - 5, len * 0.42, tip + 6, len * 0.63, tip, len);
            c.bezierCurveTo(tip + 1, len * 0.56, end + 3, len * 0.5, end + 2, 0);
          },
          null,
        );
        adventurerLine(c, "rgba(190,214,143,.46)", 0.52, () => {
          c.moveTo(end + 0.6, 1);
          c.quadraticCurveTo(end - 1, len * 0.45, tip + 0.3, len * 0.85);
        });
      }
      c.restore();
    }
    function wreckCrab(c, x, y, size, phase) {
      const gait = Math.sin(gameTime * 14 + phase),
        wave = Math.sin(gameTime * 3.4 + phase);
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      iconOval(c, 0, 1, 9, 2.4, "rgba(28,22,19,.52)");
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const lift = Math.max(0, gait * (i % 2 ? -side : side)) * 2;
          adventurerLine(c, "#743b2b", 1.45, () => {
            c.moveTo(side * (3 + i * 0.6), -3 - i);
            c.lineTo(side * (7 + i), -3 - i * 0.7);
            c.lineTo(side * (8 + i), -lift);
          });
        }
        adventurerLine(c, "#ac4f32", 1.8, () => {
          c.moveTo(side * 4, -4);
          c.lineTo(side * 8, -7 + wave);
        });
        adventurerForm(
          c,
          "#df8051",
          () => {
            c.moveTo(side * 7, -6 + wave);
            c.quadraticCurveTo(side * 12, -4 + wave, side * 13, -10 + wave);
            c.lineTo(side * 10, -9 + wave);
            c.lineTo(side * 10, -12 + wave);
            c.quadraticCurveTo(side * 6, -11 + wave, side * 7, -6 + wave);
          },
          "#68392a",
        );
        adventurerLine(c, "#be6a41", 1, () => {
          c.moveTo(side * 2.5, -6);
          c.lineTo(side * 3, -9);
        });
        iconOval(c, side * 3, -9, 1.03, 1.13, "#362424");
      }
      iconOval(c, 0, -4.6, 6.2, 3.6, "#c36440", 0, "#693829");
      adventurerLine(c, "#e88e59", 0.85, () => {
        c.moveTo(-3.5, -6);
        c.quadraticCurveTo(0, -8, 3.1, -6.4);
      });
      c.restore();
    }
    const WRECK_HULL = new Path2D();
    WRECK_HULL.moveTo(1, -58);
    WRECK_HULL.quadraticCurveTo(3, -119, 63, -139);
    WRECK_HULL.lineTo(477, -138);
    WRECK_HULL.quadraticCurveTo(518, -138, WRECK_SCENE.length, -111);
    WRECK_HULL.quadraticCurveTo(534, 8, 492, 28);
    WRECK_HULL.lineTo(52, 28);
    WRECK_HULL.quadraticCurveTo(3, 19, 1, -58);
    WRECK_HULL.closePath();
    const SHOP_BREAKS = [
      [
        [32, -79],
        [56, -79],
        [50, -74],
        [67, -74],
        [63, -66],
        [75, -64],
        [58, -61],
        [62, -55],
        [32, -55],
        [36, -62],
        [25, -64],
        [39, -70],
      ],
      [
        [153, -89],
        [180, -89],
        [175, -83],
        [205, -83],
        [201, -76],
        [224, -75],
        [215, -68],
        [225, -65],
        [211, -60],
        [214, -54],
        [194, -54],
        [201, -48],
        [171, -48],
        [174, -55],
        [152, -55],
        [158, -62],
        [145, -63],
        [152, -70],
        [140, -71],
        [157, -78],
      ],
    ];
    const SHOP_OPENINGS = new Path2D();
    for (const points of SHOP_BREAKS) {
      SHOP_OPENINGS.moveTo(...points[0]);
      for (const [x, y] of points.slice(1)) SHOP_OPENINGS.lineTo(x, y);
      SHOP_OPENINGS.closePath();
    }
    function drawShopThroughPlanks(c) {
      const is = homeIsland(),
        viewX = SHOP_STALL.x - 165,
        viewY = SHOP_STALL.y + 67;
      c.save();
      c.clip(SHOP_OPENINGS);
      const water = c.createLinearGradient(0, -92, 0, -47);
      water.addColorStop(0, "#3b8f92");
      water.addColorStop(1, "#71bfad");
      c.fillStyle = water;
      c.fillRect(10, -100, 225, 60);
      for (let i = 0; i < 6; i++) {
        const x = 194 + i * 9,
          y = -94 + i * 8;
        adventurerLine(c, "rgba(219,249,226,.68)", 1.15, () => {
          c.moveTo(x, y);
          c.quadraticCurveTo(x + 6, y - 3 + Math.sin(gameTime * 1.7 + i), x + 12, y - 1);
        });
      }
      if (is.sprite) {
        const half = is.size / 2;
        c.save();
        c.scale(0.72, 0.72);
        c.drawImage(is.sprite, is.x - half - viewX, is.y - half - viewY, is.size, is.size);
        for (const tree of is.trees || []) {
          const x = tree.bx - viewX,
            y = tree.by - viewY;
          if (x >= 0 && x <= 353 && y >= -125 && y <= 20) drawSideTree(tree, x, y);
        }
        c.restore();
      }
      const night = darkness();
      if (night > 0.05) {
        c.fillStyle = "rgba(19,42,63," + night * 0.56 + ")";
        c.fillRect(10, -100, 225, 60);
      }
      c.restore();
      c.strokeStyle = "#392a25";
      c.lineWidth = 3;
      c.lineJoin = "bevel";
      c.stroke(SHOP_OPENINGS);
      c.strokeStyle = "#c4925e";
      c.lineWidth = 1.1;
      c.stroke(SHOP_OPENINGS);
      for (const [x, y, w, h] of [
        [29, -82, -14, -3],
        [60, -57, 12, 5],
        [150, -74, -13, -3],
        [215, -54, 12, -2],
      ]) {
        adventurerLine(c, "#4a3328", 1.25, () => {
          c.moveTo(x, y);
          c.lineTo(x + w * 0.55, y + h * 0.25);
          c.lineTo(x + w, y + h);
        });
      }
    }
    function drawShopkeeper(c, x, y) {
      const lean = Math.sin(gameTime * 1.65) * 0.24;
      const figureScale = ADVENTURER_SCALE * 0.475;
      c.save();
      c.translate(x, y);
      c.scale(figureScale / SHOP_INTERIOR_WIDTH, figureScale);
      const ink = "#49362f",
        linen = "#d8c9aa",
        skin = "#d39d77",
        hair = "#48332d";
      adventurerForm(
        c,
        "#426259",
        () => {
          c.moveTo(-10, 3);
          c.quadraticCurveTo(-11, -6, -4, -11);
          c.quadraticCurveTo(1, -14, 7, -11);
          c.quadraticCurveTo(13, -7, 12, 3);
        },
        ink,
      );
      adventurerForm(
        c,
        linen,
        () => {
          c.moveTo(-5, -10);
          c.quadraticCurveTo(-9, -11, -11, -7);
          c.lineTo(-13, -1);
          c.quadraticCurveTo(-11, 1, -8, 0);
          c.lineTo(-6, -4);
        },
        ink,
      );
      adventurerForm(
        c,
        linen,
        () => {
          c.moveTo(7, -9);
          c.quadraticCurveTo(11, -9, 13, -5);
          c.lineTo(14, -1);
          c.quadraticCurveTo(11, 1, 8, 0);
          c.lineTo(6, -4);
        },
        ink,
      );
      adventurerLine(c, "#a78259", 2.3, () => {
        c.moveTo(7, -10);
        c.quadraticCurveTo(3, -4, 0, 2);
      });
      iconShape(
        c,
        [
          [1, -1],
          [4, -3],
          [6, -1],
          [4, 1],
        ],
        "#d1ae70",
        ink,
      );
      c.save();
      c.translate(0, lean);
      adventurerForm(
        c,
        skin,
        () => {
          c.moveTo(-4, -16);
          c.lineTo(4, -17);
          c.lineTo(5, -9);
          c.quadraticCurveTo(0, -5, -5, -10);
          c.lineTo(-5, -13);
        },
        ink,
      );
      adventurerForm(
        c,
        hair,
        () => {
          c.moveTo(4, -25);
          c.quadraticCurveTo(12, -24, 10, -15);
          c.quadraticCurveTo(10, -10, 13, -7);
          c.quadraticCurveTo(10, -1, 7, -5);
          c.quadraticCurveTo(6, -9, 6, -15);
          c.lineTo(3, -19);
        },
        ink,
      );
      for (const [bx, by] of [
        [9, -15],
        [9.8, -12],
        [10.2, -9],
      ]) {
        adventurerLine(c, "#8b5a43", 0.8, () => {
          c.moveTo(bx - 2, by - 1);
          c.lineTo(bx + 1, by + 1);
        });
      }
      adventurerLine(c, "#c69262", 1.35, () => {
        c.moveTo(9, -6.8);
        c.lineTo(12, -7.5);
      });
      adventurerForm(
        c,
        skin,
        () => {
          c.moveTo(-8, -25);
          c.quadraticCurveTo(-4, -30, 2, -29);
          c.quadraticCurveTo(8, -28, 8, -23);
          c.lineTo(7, -18);
          c.quadraticCurveTo(4, -12, -2, -13);
          c.quadraticCurveTo(-6, -14, -7, -17);
          c.lineTo(-9, -18);
          c.quadraticCurveTo(-11, -19, -8, -21);
          c.lineTo(-8, -25);
        },
        ink,
      );
      adventurerForm(
        c,
        hair,
        () => {
          c.moveTo(-9, -24);
          c.quadraticCurveTo(-12, -31, -3, -33);
          c.quadraticCurveTo(5, -35, 9, -29);
          c.quadraticCurveTo(11, -25, 8, -19);
          c.lineTo(5, -21);
          c.quadraticCurveTo(4, -26, 0, -27);
          c.lineTo(-6, -24);
        },
        ink,
      );
      adventurerForm(
        c,
        "#9c4d42",
        () => {
          c.moveTo(-10, -27);
          c.quadraticCurveTo(-3, -26, 4, -30);
          c.quadraticCurveTo(7, -32, 9, -28);
          c.quadraticCurveTo(2, -23, -9, -23);
        },
        ink,
      );
      adventurerLine(c, "#c77760", 0.85, () => {
        c.moveTo(-8, -25.5);
        c.quadraticCurveTo(0, -26, 7, -29.5);
      });
      iconShape(
        c,
        [
          [7, -28],
          [13, -28],
          [10, -25],
          [15, -22],
          [9, -21],
          [7, -24],
        ],
        "#a95144",
        ink,
      );
      adventurerLine(c, ink, 0.75, () => {
        c.moveTo(-6, -22);
        c.quadraticCurveTo(-4, -23, -2.7, -22.6);
      });
      if ((gameTime + 1.45) % 4.7 < 0.12) {
        adventurerLine(c, ink, 0.75, () => {
          c.moveTo(-5.9, -20.2);
          c.lineTo(-3.7, -20.3);
        });
      } else iconOval(c, -5, -20.4, 0.82, 1.05, ink);
      adventurerLine(c, "#8f553f", 0.75, () => {
        c.moveTo(-6.4, -16.4);
        c.quadraticCurveTo(-5, -16, -3.9, -16.7);
      });
      iconOval(c, 5, -17.3, 1.4, 1.65, "#d9b978", -0.12, "#664837");
      adventurerForm(
        c,
        "#684b3c",
        () => {
          c.moveTo(-6, -12);
          c.quadraticCurveTo(-1, -8, 5, -12);
          c.lineTo(6, -9);
          c.quadraticCurveTo(1, -5, -4, -7);
          c.lineTo(-6, -10);
        },
        ink,
      );
      c.restore();
      c.restore();
    }
    function drawIslandInterior() {
      const c = ctx,
        S = wreckVisit,
        { scale, left, floor } = wreckFrame();
      if (S.building) {
        drawBuildingInterior(c, S, scale, left, floor);
        return;
      }
      const widthScale = SHOP_INTERIOR_WIDTH;
      const { exit, counter, length } = S.scene;
      const door = exit / widthScale,
        worktop = counter / widthScale,
        roomWidth = length / widthScale;
      const room = c.createLinearGradient(0, 0, 0, H);
      room.addColorStop(0, "#223b3c");
      room.addColorStop(0.64, "#48615a");
      room.addColorStop(1, "#253734");
      c.fillStyle = room;
      c.fillRect(0, 0, W, H);
      c.save();
      c.translate(-left * scale, floor);
      c.scale(scale * widthScale, scale);
      const hull = new Path2D();
      hull.moveTo(5, -48);
      hull.quadraticCurveTo(15, -94, 52, -99);
      hull.lineTo(216, -99);
      hull.quadraticCurveTo(243, -95, 241, -59);
      hull.quadraticCurveTo(230, 25, 195, 25);
      hull.lineTo(36, 25);
      hull.quadraticCurveTo(9, 19, 5, -48);
      hull.closePath();
      c.save();
      c.clip(hull);
      const timber = c.createLinearGradient(0, -100, 0, 19);
      timber.addColorStop(0, "#443630");
      timber.addColorStop(0.54, "#865b40");
      timber.addColorStop(1, "#614032");
      c.fillStyle = timber;
      c.fillRect(0, -100, roomWidth, 126);
      for (let y = -97; y < 3; y += 11) {
        wreckTimber(c, 0, y, roomWidth, 10, 0, "rgba(189,132,83,.13)");
        for (let x = 40 + (y % 3) * 12; x < roomWidth; x += 63)
          adventurerLine(c, "#674632", 1, () => {
            c.moveTo(x, y);
            c.lineTo(x, y + 10);
          });
      }
      drawShopThroughPlanks(c);
      for (const x of [75, 136, 219]) {
        adventurerLine(c, "#4c352a", 8, () => {
          c.moveTo(x + 7, -99);
          c.quadraticCurveTo(x - 9, -56, x, -3);
        });
        adventurerLine(c, "#a77650", 3, () => {
          c.moveTo(x + 7, -99);
          c.quadraticCurveTo(x - 9, -56, x, -3);
        });
      }
      c.fillStyle = "#7c5035";
      c.fillRect(0, 0, roomWidth, 27);
      drawRoomFloor(c, roomWidth, 25, "#936743", "#714a34");
      roomHanging(c, 184, -88, 17, "#75938b");
      roomContact(c, worktop + 23, 4, 30);
      iconShape(
        c,
        [
          [door - 15, 0],
          [door - 15, -42],
          [door - 9, -51],
          [door + 11, -51],
          [door + 17, -43],
          [door + 17, 0],
        ],
        "#392d29",
        "#a97b50",
      );
      iconShape(
        c,
        [
          [door - 11, -2],
          [door - 11, -39],
          [door - 7, -45],
          [door + 9, -45],
          [door + 13, -39],
          [door + 13, -2],
        ],
        "#7fa498",
        "#4c5040",
      );
      iconShape(
        c,
        [
          [door - 11, -10],
          [door + 13, -10],
          [door + 13, -2],
          [door - 11, -2],
        ],
        "#d6b883",
      );
      adventurerLine(c, "#c7be8c", 1.4, () => {
        c.moveTo(door - 10, -30);
        c.quadraticCurveTo(door - 4, -31, door + 11, -27);
      });
      iconOval(c, 104, -67, 13, 12, "#4a392d", 0, "#c09461");
      iconOval(c, 104, -67, 9, 8, "#83a799", 0, "#4d6260");
      adventurerLine(c, "#cbdbb0", 1.1, () => {
        c.moveTo(98, -64);
        c.lineTo(108, -71);
      });
      c.drawImage(softDot("255,192,98"), 67, -70, 62, 62);
      iconShape(
        c,
        [
          [94, -59],
          [102, -59],
          [104, -48],
          [92, -48],
        ],
        "#ffd485",
        "#725038",
      );
      wreckTimber(c, 92, -61, 12, 3, 0, "#50392b");
      wreckTimber(c, 119, -45, 41, 4, 0, "#a47850");
      for (const [x, height, color] of [
        [124, 8, "#b89b62"],
        [134, 12, "#83908a"],
        [144, 7, "#bf845a"],
        [152, 9, "#e0ad69"],
      ]) {
        iconShape(
          c,
          [
            [x, -45],
            [x - 1, -44 - height],
            [x + 4, -45 - height],
            [x + 6, -45],
          ],
          color,
          "#5d4433",
        );
      }
      for (const x of [57, 220]) {
        iconOval(c, x, 0, 9, 4, "rgba(49,31,25,.35)");
        iconShape(
          c,
          [
            [x - 9, -14],
            [x + 9, -14],
            [x + 7, 1],
            [x - 7, 1],
          ],
          "#966541",
          "#51392d",
        );
        for (const y of [-11, -4]) wreckTimber(c, x - 8, y, 16, 2, 0, "#534358");
      }
      drawShopkeeper(c, worktop + 26, -8);
      c.save();
      c.translate(0, 16);
      wreckTimber(c, worktop + 5, -23, 41, 14, 0, "#77513a");
      wreckTimber(c, worktop + 1, -25, 47, 5, 0, "#c38c58");
      for (const x of [worktop + 9, worktop + 40]) wreckTimber(c, x, -20, 3, 11, 0, "#a07149");
      iconShape(
        c,
        [
          [worktop + 8, -25],
          [worktop + 12, -30],
          [worktop + 29, -29],
          [worktop + 30, -25],
        ],
        "#e6cf9f",
        "#654931",
      );
      adventurerLine(c, "#788875", 0.7, () => {
        c.moveTo(worktop + 13, -27);
        c.quadraticCurveTo(worktop + 19, -28.8, worktop + 20, -26.3);
        c.lineTo(worktop + 26, -27.4);
      });
      iconOval(c, worktop + 13, -26, 2.9, 1.65, "#ad8c62", -0.2, "#624936");
      iconOval(c, worktop + 36, -26.8, 3.3, 1.8, "#b4a06f", 0.2, "#624936");
      c.restore();
      c.save();
      c.scale(1 / widthScale, 1);
      drawWalkingAdventurer(c, S.x, 5, S.face, S.walk, S.moving, ADVENTURER_SCALE);
      c.restore();
      c.restore();
      c.strokeStyle = "#3d2d26";
      c.lineWidth = 2;
      c.stroke(hull);
      c.restore();
    }
    function drawRoomPlayer(c, S) {
      drawWalkingAdventurer(c, S.x, 5, S.face, S.walk, S.moving, ADVENTURER_SCALE);
    }
    function drawCampTent(c, S) {
      const { exit, counter } = S.scene;
      const sail = c.createLinearGradient(0, -91, 0, 13);
      sail.addColorStop(0, "#f4e1aa");
      sail.addColorStop(0.56, "#d4b479");
      sail.addColorStop(1, "#927149");
      const canvas = [
        [2, 12],
        [37, -77],
        [63, -92],
        [117, -92],
        [157, 12],
      ];
      iconShape(c, canvas, sail, "#644b34");
      iconShape(
        c,
        [
          [37, -77],
          [63, -92],
          [117, -92],
          [138, -42],
          [96, -61],
        ],
        "#e1c897",
        "#a48658",
      );
      iconShape(
        c,
        [
          [2, 12],
          [27, -43],
          [42, 12],
        ],
        "#95764f",
        "#795a3c",
      );
      for (const [a, b] of [
        [63, 36],
        [117, 139],
        [37, 25],
      ]) {
        adventurerLine(c, "#ab8a56", 1.1, () => {
          c.moveTo(a, -78);
          c.quadraticCurveTo((a + b) * 0.5, -28, b, 7);
        });
      }
      for (const [sx, sy, ex, ey] of [
        [41, -74, 13, -6],
        [63, -88, 45, -13],
        [116, -86, 147, -11],
      ]) {
        c.save();
        c.setLineDash([0.9, 1.6]);
        adventurerLine(c, "#eed9a8", 0.65, () => {
          c.moveTo(sx, sy);
          c.quadraticCurveTo((sx + ex) / 2 + 3, (sy + ey) / 2, ex, ey);
        });
        c.restore();
      }
      const patch = [
        [134, -39],
        [145, -30],
        [153, -13],
        [143, -16],
        [137, -27],
      ];
      c.save();
      c.setLineDash([2, 2]);
      iconShape(c, patch, "#a08763", "#755c42");
      c.restore();
      iconShape(
        c,
        [
          [2, 0],
          [156, 0],
          [159, 21],
          [0, 21],
        ],
        "#9f794f",
        "#644b34",
      );
      for (let i = 0; i < 37; i++) {
        const x = 4 + hash(923, i) * 150,
          y = 2 + hash(i, 347) * 16;
        iconOval(c, x, y, 1 + hash(i, 92) * 2, 0.65, i % 4 ? "#846344" : "#c59a65");
      }
      iconShape(
        c,
        [
          [exit - 14, 1],
          [exit + 2, -47],
          [exit + 19, 1],
        ],
        "#526150",
        "#634c37",
      );
      iconShape(
        c,
        [
          [exit - 9, 1],
          [exit + 2, -38],
          [exit + 13, 1],
        ],
        "#a2be83",
      );
      iconShape(
        c,
        [
          [exit - 14, 1],
          [exit + 2, -47],
          [exit + 1, -13],
          [exit - 7, 1],
        ],
        "#e8cf9d",
        "#9b774a",
      );
      adventurerLine(c, "#ddc58d", 1.4, () => {
        c.moveTo(exit - 10, -10);
        c.lineTo(exit - 17, -7);
      });
      adventurerLine(c, "#755032", 4, () => {
        c.moveTo(72, -88);
        c.lineTo(71, 0);
      });
      adventurerLine(c, "#c19158", 1.3, () => {
        c.moveTo(71, -88);
        c.lineTo(70, 0);
      });
      c.drawImage(softDot("255,195,107"), 49, -73, 47, 47);
      drawIconRect(c, 64, -59, 7, 11, "#ffcd78", 2, 0.9);
      adventurerLine(c, "#604533", 1.2, () => {
        c.moveTo(67, -60);
        c.lineTo(69, -69);
        c.moveTo(64, -57);
        c.lineTo(71, -57);
      });
      roomContact(c, counter + 10, 4, 29);
      roomHanging(c, 96, -71, 12, "#947b50");
      iconOval(c, counter + 27, -27, 7, 3, "#af8359", 0, "#6c5137");
      iconShape(
        c,
        [
          [counter + 20, -27],
          [counter + 34, -27],
          [counter + 32, -15],
          [counter + 22, -15],
        ],
        "#9c714b",
        "#694d36",
      );
      for (const y of [-24, -21, -18])
        adventurerLine(c, "#c49b66", 0.65, () => {
          c.moveTo(counter + 22, y);
          c.lineTo(counter + 32, y);
        });
      iconShape(
        c,
        [
          [counter - 12, -8],
          [counter + 26, -10],
          [counter + 38, 3],
          [counter - 17, 4],
        ],
        "#826348",
        "#5f4835",
      );
      iconShape(
        c,
        [
          [counter - 10, -11],
          [counter + 25, -13],
          [counter + 33, -2],
          [counter - 13, 0],
        ],
        "#577465",
        "#3e5147",
      );
      iconOval(c, counter + 27, -8, 7.4, 4.2, "#dbcea4", -0.1, "#947957");
      adventurerLine(c, "#8c9c7c", 1.5, () => {
        c.moveTo(counter - 10, -5);
        c.lineTo(counter + 20, -7);
      });
      drawIconRect(c, counter - 22, -12, 11, 13, "#8e644a", 3, 1);
      iconOval(c, counter - 16, -12, 4, 1.5, "#bd9867", 0, "#765639");
    }
    const ROOM_PALETTES = {
      bed: ["#5f4335", "#b18b62", "#775339"],
      home: ["#726953", "#dacaab", "#a18668"],
      light: ["#565e60", "#b2b3a6", "#73766e"],
      yard: ["#526365", "#aca176", "#8b7251"],
      saw: ["#5f6543", "#af9057", "#8e6d46"],
      dry: ["#486853", "#a3a473", "#988454"],
      coop: ["#675439", "#c09357", "#aa8048"],
      workbench: ["#5f6048", "#ba9b69", "#967b56"],
    };
    function roomContact(c, x, y, r) {
      iconOval(c, x, y, r, 3.5, "rgba(45,34,26,.16)");
      iconOval(c, x, y - 1, r * 0.72, 1.8, "rgba(45,34,26,.19)");
    }
    function roomHanging(c, x, y, w, color) {
      adventurerLine(c, "#624c3e", 0.8, () => {
        c.moveTo(x, y - 4);
        c.lineTo(x - w * 0.5, y);
        c.lineTo(x + w * 0.5, y);
        c.closePath();
      });
      iconShape(
        c,
        [
          [x - w * 0.5, y],
          [x + w * 0.5, y],
          [x + w * 0.44, y + w],
          [x, y + w * 0.84],
          [x - w * 0.4, y + w],
        ],
        color,
        "#64523c",
      );
      adventurerLine(c, "rgba(249,214,153,.65)", 0.65, () => {
        c.moveTo(x - w * 0.26, y + 2);
        c.lineTo(x - w * 0.22, y + w * 0.67);
        c.moveTo(x + w * 0.26, y + 2);
        c.lineTo(x + w * 0.22, y + w * 0.68);
      });
    }
    function drawRoomFloor(c, length, depth, wood, edge) {
      iconShape(
        c,
        [
          [5, 0],
          [length - 6, 0],
          [length - 2, depth],
          [2, depth],
        ],
        wood,
        edge,
      );
      c.save();c.beginPath();c.moveTo(5,0);c.lineTo(length-6,0);c.lineTo(length-2,depth);c.lineTo(2,depth);c.closePath();c.clip();const floorLight=c.createLinearGradient(0,0,0,depth);floorLight.addColorStop(0,"rgba(35,24,17,.24)");floorLight.addColorStop(.45,"rgba(255,215,155,.12)");floorLight.addColorStop(1,"rgba(255,230,180,.20)");c.fillStyle=floorLight;c.fillRect(0,0,length,depth);c.restore();
      for (let y = 4, row = 0; y < depth; y += 5, row++) {
        adventurerLine(c, "rgba(66,43,32,.5)", 0.65, () => {
          c.moveTo(5, y);
          c.lineTo(length - 5, y);
          for (let x = 26 + (row % 2) * 21; x < length - 10; x += 42) {
            c.moveTo(x, y);
            c.lineTo(x - 2, Math.min(depth, y + 5));
          }
        });
        for (let x = 14; x < length - 17; x += 22) {
          const knot = x + hash(row, x) * 10;
          adventurerLine(c, "rgba(235,188,119,.26)", 0.55, () => {
            c.moveTo(knot, y + 2);
            c.quadraticCurveTo(knot + 4, y + 0.5, knot + 8, y + 2);
          });
        }
      }
      adventurerLine(c, edge, 1.25, () => {
        c.moveTo(4, depth - 1);
        c.lineTo(length - 4, depth - 1);
      });
    }
    function drawBuildingInterior(c, S, scale, left, floor) {
      const room = ISLAND_ROOMS[S.building],
        { exit, counter, length } = S.scene;
      const prop =
        S.building === "hut" && hutState.lvl >= 2 ? "home" : S.building === "hut" ? "bed" : room.prop;
      const [shadow, wall, ground] = ROOM_PALETTES[prop];
      const light = c.createLinearGradient(0, 0, 0, H);
      light.addColorStop(0, "#222d2b");
      light.addColorStop(0.58, shadow);
      light.addColorStop(1, "#30352b");
      c.fillStyle = light;
      c.fillRect(0, 0, W, H);
      c.save();
      c.translate(-left * scale, floor);
      c.scale(scale, scale);
      if (S.scene === TENT_SCENE) {
        drawCampTent(c, S);
        drawRoomPlayer(c, S);
        c.restore();
        return;
      }

      const open = ["yard", "saw", "dry"].includes(prop) || (prop === "workbench" && workbench.lvl < 2);
      const lighthouse = prop === "light";
      const roofY = lighthouse ? -120 : prop === "coop" ? -74 : -102;
      const frame = lighthouse
        ? [
            [7, 17],
            [22, roofY],
            [length - 22, roofY],
            [length - 7, 17],
          ]
        : [
            [6, 19],
            [6, roofY + 23],
            [41, roofY],
            [length - 43, roofY],
            [length - 7, roofY + 24],
            [length - 7, 19],
          ];
      const wallPaint = c.createLinearGradient(0, roofY, 0, 15);
      wallPaint.addColorStop(0, shadow);
      wallPaint.addColorStop(0.64, wall);
      wallPaint.addColorStop(1, ground);
      iconShape(c, frame, wallPaint, shadow);

      if (open) {
        iconShape(
          c,
          [
            [10, -1],
            [10, roofY + 33],
            [49, roofY + 12],
            [length - 49, roofY + 12],
            [length - 11, roofY + 33],
            [length - 11, -1],
          ],
          "#a4c4a1",
        );
        iconShape(
          c,
          [
            [10, -25],
            [59, -45],
            [96, -41],
            [137, -34],
            [181, -47],
            [length - 11, -44],
            [length - 11, 0],
            [10, 0],
          ],
          prop === "yard" ? "#639fa3" : "#79955f",
        );
        iconShape(
          c,
          [
            [10, -7],
            [66, -18],
            [113, -13],
            [158, -19],
            [length - 11, -8],
            [length - 11, 6],
            [10, 6],
          ],
          "#b4a36e",
        );
        for (const x of [40, 113, 203]) {
          adventurerLine(c, "#665137", 5, () => {
            c.moveTo(x, roofY + 14);
            c.lineTo(x, 4);
          });
          adventurerLine(c, "#ba975d", 1.4, () => {
            c.moveTo(x - 1, roofY + 17);
            c.lineTo(x - 1, 3);
          });
        }
        const eave = prop === "yard" ? "#e1cba0" : prop === "dry" ? "#809455" : "#b6965e";
        iconShape(
          c,
          [
            [6, roofY + 31],
            [41, roofY],
            [length - 43, roofY],
            [length - 7, roofY + 31],
            [length - 43, roofY + 15],
            [41, roofY + 15],
          ],
          eave,
          shadow,
        );
        for (let i = 0; i < 9; i++) {
          const x = 44 + i * 17;
          adventurerLine(c, "rgba(91,72,45,.4)", 0.9, () => {
            c.moveTo(x, roofY + 3);
            c.lineTo(x - 4, roofY + 12);
          });
        }
      } else if (lighthouse) {
        for (let row = 1; row < 8; row++) {
          const y = roofY + row * 15;
          adventurerLine(c, "rgba(77,79,76,.42)", 0.85, () => {
            c.moveTo(21 - row * 1.6, y);
            c.lineTo(length - 21 + row * 1.6, y);
            for (let x = 40 + (row % 2) * 14; x < length - 19; x += 30) {
              c.moveTo(x, y - 15);
              c.lineTo(x, y);
            }
          });
        }
        drawIconRect(c, 139, -101, 24, 28, "#82adb0", 5, 1.7);
        drawIconRect(c, 141, -88, 20, 10, "#5c858e", 2, 1);
        adventurerLine(c, "#c2ccac", 0.8, () => {
          c.moveTo(142, -88);
          c.lineTo(157, -88);
        });
        for (let i = 0; i < 6; i++) drawIconRect(c, 49 + i * 11, -8 - i * 7, 24, 5, "#92928a", 1, 0.75);
        for (const [a, b] of [
          [51, 114],
          [50, 112],
        ]) {
          adventurerLine(c, "#5d6160", 1.65, () => {
            c.moveTo(a, -22);
            c.lineTo(b, -61);
            c.lineTo(b + 6, -61);
          });
        }
      } else if (prop === "bed" || prop === "coop" || prop === "workbench") {
        for (let y = roofY + 15; y < 0; y += 10) {
          adventurerLine(c, "rgba(75,53,38,.42)", 1, () => {
            c.moveTo(11, y);
            c.lineTo(length - 13, y);
          });
        }
        for (const x of [15, 74, 203])
          adventurerLine(c, "#755538", 3, () => {
            c.moveTo(x, -68);
            c.lineTo(x, 5);
          });
        if (prop === "coop") {
          drawIconRect(c, 81, -40, 64, 22, "#8caaa0", 1, 1.6);
          for (let x = 86; x < 145; x += 8)
            adventurerLine(c, "#674f38", 1.1, () => {
              c.moveTo(x, -39);
              c.lineTo(x, -19);
            });
        }
      } else {
        for (let i = 0; i < 12; i++) {
          const x = 17 + i * 17;
          drawIconRect(c, x, -18, 15, 16, i % 2 ? "#a88161" : "#b7906e", 1, 1);
        }
        adventurerLine(c, "#775842", 5, () => {
          c.moveTo(10, -69);
          c.lineTo(length - 14, -69);
        });
      }

      if (open || lighthouse || prop === "coop")
        iconShape(
          c,
          [
            [6, 0],
            [length - 7, 0],
            [length - 3, 21],
            [3, 21],
          ],
          ground,
          shadow,
        );
      else drawRoomFloor(c, length, 21, ground, shadow);
