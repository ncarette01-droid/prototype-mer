

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= OMBRES ET BANCS DE POISSONS =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  const WRECK_STOCK = 5,
    WRECK_STREAM = 285;
  const wreckSchool = (() => {
    if (!STARTER_WRECK) return null;
    const I = STARTER_WRECK,
      a0 = Math.atan2(HOME.y - I.y, HOME.x - I.x),
      sp = SPECIES.findIndex((S) => S.name === "Bar argenté");
    if (sp < 0) return null;
    for (const da of [0, 0.32, -0.32, 0.68, -0.68, 1.1, -1.1]) {
      const a = a0 + da,
        ux = -Math.cos(a),
        uy = -Math.sin(a),
        d = radiusAt(I, a) + 180,
        x = I.x - ux * d,
        y = I.y - uy * d;
      if (
        [0, 100, 200, WRECK_STREAM].every(
          (n) => freeWater(x - ux * n, y - uy * n) && coastDist(x - ux * n, y - uy * n) > 80,
        )
      )
        return {
          x,
          y,
          ux,
          uy,
          sp,
          stock: WRECK_STOCK,
          max: WRECK_STOCK,
          day: -1,
          life: Infinity,
          ph: 1.9,
          wreck: true,
        };
    }
    return null;
  })();
  const wreckMastSchool = (() => {
    const P = wreckAccessPoint();
    if (!P) return null;
    const a = P.a,
      x = P.x + Math.cos(a) * 105,
      y = P.y + Math.sin(a) * 105;
    const sp = SPECIES.findIndex((S) => S.name === "Thon des courants");
    return sp >= 0 && freeWater(x, y)
      ? {
          x,
          y,
          sp,
          stock: 3,
          max: 3,
          day: -1,
          life: Infinity,
          ph: 3.2,
          wreck: true,
          site: "mast",
          label: "Au large du mât",
          schedule: "Marée haute",
        }
      : null;
  })();
  const biomeSchools = [
    {
      point: polarWatch,
      site: "polar",
      label: "Au large du poste",
      species: "Flétan polaire",
      distance: 20,
      schedule: "Hiver et printemps",
    },
    {
      point: reefCove,
      site: "reef",
      label: "Récif des Deux Dents",
      species: "Murex lumineux",
      distance: 21,
      schedule: "Marée montante",
    },
    {
      point: mangrovePass,
      site: "mangrove",
      label: "Berge des palétuviers",
      species: "Crabe des palétuviers",
      distance: -37,
      schedule: "Marée basse",
    },
  ].flatMap(({ point, site, label, species, distance, schedule }) => {
    if (!point) return [];
    const x = point.x + Math.cos(point.a) * distance,
      y = point.y + Math.sin(point.a) * distance;
    const sp = SPECIES.findIndex((S) => S.name === species);
    return sp >= 0 && freeWater(x, y)
      ? [{ x, y, site, label, schedule, sp, stock: 3, max: 3, day: -1, life: Infinity, ph: 2.4, wreck: true }]
      : [];
  });
  function wreckCurrentAt(x, y) {
    if (!wreckSchool) return 0;
    const B = wreckSchool,
      dx = x - B.x,
      dy = y - B.y,
      along = -(dx * B.ux + dy * B.uy),
      across = Math.abs(dx * B.uy - dy * B.ux);
    if (along < 8 || along > WRECK_STREAM || across >= 60) return 0;
    return 10 * Math.sin((Math.PI * along) / WRECK_STREAM) * (1 - across / 60);
  }
  function specialSchoolInSeason(B) {
    switch (B.site) {
      case "reef":
        return tideRising();
      case "mangrove":
        return memoryAtLowTide();
      case "mast":
        return tideLevel() >= 0.6;
      case "polar":
        return season() === 0 || season() === 3;
      default:
        return true;
    }
  }
  const WATCH_RADIUS = 1800;
  function visibleWatchSchools() {
    if (!equippedRelic(WATCH_BROOCH)) return [];
    const here = foot.on ? foot : boat;
    return [wreckMastSchool, ...biomeSchools]
      .filter((B) => B && Math.hypot(here.x - B.x, here.y - B.y) <= WATCH_RADIUS)
      .sort((A, B) => Math.hypot(here.x - A.x, here.y - A.y) - Math.hypot(here.x - B.x, here.y - B.y));
  }
  function watchSchoolReady(B) {
    return specialSchoolInSeason(B) && (B.day !== dayNo() || B.stock > 0);
  }
  function renderWatchSchools(log) {
    const panel = document.getElementById("watchSchools");
    panel.hidden = log || !equippedRelic(WATCH_BROOCH);
    if (panel.hidden) return;
    const found = visibleWatchSchools();
    const title = document.createElement("strong");
    title.textContent = "Bancs repérés par la broche";
    panel.replaceChildren(title);
    if (!found.length) {
      const p = document.createElement("div");
      p.textContent = "Aucun banc spécial à moins de " + WATCH_RADIUS.toLocaleString("fr-BE") + " m.";
      panel.append(p);
      return;
    }
    for (const [i, B] of found.entries()) {
      const row = document.createElement("div");
      const status = watchSchoolReady(B)
        ? " · actif"
        : specialSchoolInSeason(B)
          ? " · épuisé aujourd’hui"
          : "";
      row.textContent = i + 1 + ". " + B.label + " · " + SPECIES[B.sp].name + " · " + B.schedule + status;
      panel.append(row);
    }
  }
  function freeWater(x, y) {
    return x > 120 && y > 120 && x < WORLD - 120 && y < WORLD - 120 && coastDist(x, y) > 25;
  }
  const ZOOMS = [1, 1 / 1.3, 1.23, (1.45 * REGLAGES.camera.zoomAPied) / 1.12];
  const cameraMode = { world: 0, island: 3 };
  let zoomCur = ZOOMS[cameraMode.world];
  const zoomSelect = document.getElementById("zoomSelect"),
    zoomLabel = document.getElementById("zoomLabel");
  function cameraContext() {
    return !window.TITLE_ON && foot.on && !mine.on ? "island" : "world";
  }
  function syncZoomSettings() {
    const context = cameraContext();
    const mineOpt = zoomSelect.querySelector('option[value="3"]');
    if (mineOpt) mineOpt.hidden = context !== "island";
    zoomSelect.value = String(cameraMode[context]);
    zoomLabel.textContent = context === "island" ? "Distance de la caméra à pied" : "Distance de la caméra";
  }
  function updateCameraZoom(fishing = false) {
    const onFoot = foot.on && !placing && !decoMode;
    const framing = fishing ? 1.35 : onFoot ? 1.12 : 1;
    zoomCur += (ZOOMS[cameraMode[cameraContext()]] * framing - zoomCur) * (fishing ? 0.05 : 0.08);
  }
  function newVoyage() {
    return {
      order: null,
      orderSeq: 0,
      lastOrderDay: -1,
      bounty: null,
      mission: null,
      repairDay: -1,
      mineGoals: {},
    };
  }
  partie.VOYAGE = newVoyage();
  function sea202Notice(msg, color = "#b9f2ff") {
    toast.textContent = msg;
    toast.style.color = color;
    biomeBannerT = 3;
  }
  function seaMissionHint(m) {
    if (m.kind === "escort") return "Naufragé à bord · ramène-le au ponton de départ.";
    const a = Math.atan2(m.y - boat.y, m.x - boat.x),
      dir = ["E", "SE", "S", "SO", "O", "NO", "N", "NE"][(Math.round(a / (Math.PI / 4)) + 8) % 8];
    const task = {
      wreck: "Rejoins la cale avant la marée haute",
      bag: "Récupère le sac à la dérive",
      ghost: "Suis la seconde lanterne",
      ruin: "Retrouve la borne gravée",
    }[m.kind];
    return task + " · " + Math.round(Math.hypot(m.x - boat.x, m.y - boat.y)) + " m " + dir;
  }
  function sea202WeatherFactor() {
    if (!weatherState.k || weatherState.cur === "clear") return 1;
    const angle = Math.cos(boat.a - weatherState.windA),
      wet = weatherState.cur === "rain",
      rough = weatherState.cur === "storm" || weatherState.cur === "orage";
    // Vent arrière favorable, vent de face légèrement défavorable.
    const angleK = rough ? 0.085 : wet ? 0.035 : 0;
    const base = weatherState.cur === "storm" ? 0.96 : weatherState.cur === "orage" ? 0.975 : 1;
    return Math.max(
      0.86,
      Math.min(
        1.07,
        1 +
          (base + angle * angleK * weatherState.k - 1) *
            weatherShelter *
            (rough ? HULL_HANDLING[boatParts.coque - 1].wind : 1),
      ),
    );
  }
  // Vent commun : une seule direction et une seule force pour tout ce qui bouge au vent
  // (voile et pavillon du bateau, fanion du port, feuillages, herbes, bandana du héros…).
  // x, y : composantes à l'écran (vers où il souffle), f : force (brise de beau temps + météo).
  function ventCommun() {
    const f = REGLAGES.vent.brise + wxWindStrength();
    return { f, x: Math.cos(weatherState.windA) * f, y: Math.sin(weatherState.windA) * f };
  }
  function wxWindStrength() {
    if (weatherState.cur === "storm") return weatherState.k * 0.9;
    if (weatherState.cur === "orage") return weatherState.k * 0.65;
    if (weatherState.cur === "rain") return weatherState.k * 0.25;
    return 0;
  }
  function wxShelterFactor(x, y) {
    let protection = Math.max(0, 1 - Math.hypot(x - DOCK.x, y - DOCK.y) / 360) * 0.72;
    const vx = Math.cos(weatherState.windA),
      vy = Math.sin(weatherState.windA);
    for (const is of islands) {
      const dx = x - is.x,
        dy = y - is.y,
        d = Math.hypot(dx, dy);
      if (d > is.r + 260) continue;
      const coast = d - radiusAt(is, Math.atan2(dy, dx));
      if (coast > 230) continue;
      const lee = Math.max(0, (dx * vx + dy * vy) / (d || 1));
      protection = Math.max(protection, Math.max(0, 1 - Math.max(0, coast) / 230) * lee * 0.62);
    }
    return Math.max(0.28, 1 - protection);
  }
  function wxWindName() {
    const a = ((weatherState.windA % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const rose = ["E", "SE", "S", "SO", "O", "NO", "N", "NE"];
    return rose[Math.round(a / (Math.PI / 4)) % 8];
  }
  const DAY_LENGTH = 600;
  partie.dayT = DAY_LENGTH * 0.1;
  partie.beardSince = partie.dayT;
  partie.hairSince = partie.dayT;
  const SEASON_NAME = ["Printemps", "Été", "Automne", "Hiver"],
    SEASON_MSG = [
      "Le printemps arrive : les fruits repoussent plus vite et les poissons mordent mieux",
      "L’été arrive : longues journées, beau temps et grandes marées",
      "L’automne arrive : pluies, tempêtes et bois flotté",
      "L’hiver arrive : longues nuits, banquise étendue et neige",
    ];
  function season() {
    return Math.floor(partie.dayT / DAY_LENGTH / 3) % 4;
  }
  function nightB() {
    const s2 = season();
    return s2 === 1 ? [0.68, 0.75, 0.94] : s2 === 3 ? [0.55, 0.62, 0.97] : [0.62, 0.7, 0.95];
  }
  let lastSeason = -1;
  function updateSeason() {
    const s2 = season();
    if (lastSeason >= 0 && s2 !== lastSeason) {
      toast.textContent = SEASON_MSG[s2];
      toast.style.color = ["#ffc8e0", "#ffe08a", "#ffb070", "#dff0ff"][s2];
      biomeBannerT = 3;
    }
    lastSeason = s2;
  }
  function darkness() {
    const p = (partie.dayT % DAY_LENGTH) / DAY_LENGTH;
    const [n0, n1, n2] = nightB();
    const ss = (a, b, x) => {
      const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };
    return p < n0 ? 0 : p < n1 ? ss(n0, n1, p) : p < n2 ? 1 : 1 - ss(n2, 1, p);
  }
  function isNight() {
    return darkness() > 0.6;
  }
  const weatherState = {
    cur: "clear",
    next: null,
    k: 0,
    timer: 90,
    windA: Math.random() * 7,
    flashT: 0,
    boltT: 8,
    planned: null,
    warned: false,
  };
  function isWet() {
    return weatherState.cur === "rain" || weatherState.cur === "storm" || weatherState.cur === "orage";
  }
  const FOG_N = 208,
    FOG_C = WORLD / FOG_N;
  let fogOfWar = new Uint8Array(FOG_N * FOG_N),
    fogDirty = true;
  function compassRose(c, x, y, r) {
    c.save();
    c.translate(x, y);
    c.globalAlpha = 0.85;
    c.strokeStyle = "#5a3e22";
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(0, 0, r * 0.72, 0, 7);
    c.stroke();
    c.beginPath();
    c.arc(0, 0, r * 0.62, 0, 7);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2,
        L = i % 2 ? r * 0.55 : r;
      c.fillStyle = i % 2 ? "#a07a48" : i === 0 ? "#9a2a1a" : "#5a3e22";
      c.beginPath();
      c.moveTo(Math.cos(a) * L, Math.sin(a) * L);
      c.lineTo(Math.cos(a + 0.22) * r * 0.18, Math.sin(a + 0.22) * r * 0.18);
      c.lineTo(0, 0);
      c.lineTo(Math.cos(a - 0.22) * r * 0.18, Math.sin(a - 0.22) * r * 0.18);
      c.closePath();
      c.fill();
    }
    c.fillStyle = "#5a3e22";
    c.font = "bold " + Math.round(r * 0.32) + "px Georgia, serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("N", 0, -r - r * 0.25);
    c.restore();
  }
  function revealAround(x, y) {
    const R = (Math.max(W, H) * 0.55) / zoomCur,
      cx = Math.floor(x / FOG_C),
      cy = Math.floor(y / FOG_C),
      rc = Math.ceil(R / FOG_C);
    for (let j = cy - rc; j <= cy + rc; j++)
      for (let i = cx - rc; i <= cx + rc; i++) {
        if (i < 0 || j < 0 || i >= FOG_N || j >= FOG_N) continue;
        const k = j * FOG_N + i;
        if (fogOfWar[k]) continue;
        if (Math.hypot((i + 0.5) * FOG_C - x, (j + 0.5) * FOG_C - y) < R) {
          fogOfWar[k] = 1;
          fogDirty = true;
        }
      }
    if (!partie.krakenSeen && Math.hypot(x - KRAKEN.x, y - KRAKEN.y) < KRAKEN.R + R * 0.5)
      partie.krakenSeen = true;
  }
  const bigEl = document.getElementById("bigmap");
  const wreckBookmark = document.getElementById("wreckBookmark"),
    mistBookmark = document.getElementById("mistBookmark");
  function showWreckBookmark(log) {
    mistBookmark.hidden = log || !partie.mistSeen;
    mistBookmark.textContent = partie.mistMarked
      ? "Enlever le repère des brumes"
      : "Marquer l’épave des brumes";
    mistBookmark.setAttribute("aria-pressed", String(partie.mistMarked));
    const clue = document.getElementById("reefClue");
    clue.hidden = log || !partie.wreckSighted || !reefCove || partie.barquePlan;
    if (!clue.hidden) {
      const a = Math.atan2(reefCove.y - STARTER_WRECK.y, reefCove.x - STARTER_WRECK.x);
      const direction = ["est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest", "nord", "nord-est"][
        (Math.round(a / (Math.PI / 4)) + 8) % 8
      ];
      clue.textContent = "Depuis la première épave, cherche deux rochers en dents au " + direction + ".";
    }
    wreckBookmark.hidden = log || !partie.wreckSighted;
    wreckBookmark.textContent = partie.wreckMarked
      ? "Enlever le repère de l’épave"
      : "Marquer la première épave";
    wreckBookmark.setAttribute("aria-pressed", String(partie.wreckMarked));
  }
  function mapTab(log) {
    showWreckBookmark(log);
    renderWatchSchools(log);
    document.getElementById("tabMap").classList.toggle("on", !log);
    document.getElementById("tabLog").classList.toggle("on", log);
    document.getElementById("bigCv").hidden = log;
    document.querySelector(".maplegend").hidden = log;
    document.getElementById("mapPct").hidden = log;
    const L = document.getElementById("lmLog");
    L.hidden = !log;
    if (log) renderLmLog();
  }
  function renderLmLog() {
    lmInit();
    lmPct();
    const L = document.getElementById("lmLog");
    L.innerHTML = "";
    const journal = document.createElement("div");
    journal.className = "lmb";
    const title = document.createElement("h3");
    title.textContent = "Observations";
    journal.append(title);
    const tabs = document.createElement("div");
    tabs.className = "duo";
    for (const [label, render] of [
      ["Poissons", renderLog],
      ["Créatures", renderBest],
    ]) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "soft";
      b.textContent = label;
      b.addEventListener("click", () => {
        bigEl.hidden = true;
        openObservations(render, true);
      });
      tabs.append(b);
    }
    journal.append(tabs);
    const coco = document.createElement("section");
    const cocoTitle = document.createElement("h4");
    cocoTitle.textContent =
      parrot.quest === 3 ? "Le perroquet du naufrage · Terminée" : "Le perroquet du naufrage";
    const objective = document.createElement("p");
    objective.textContent = parrotQuestObjective();
    coco.append(cocoTitle, objective);
    journal.append(coco);
    if (wreckVisit.tracks || wreckVisit.read) {
      const clue = document.createElement("p");
      clue.textContent = wreckVisit.read
        ? "Thon des courants · Au large du mât, à marée haute."
        : "Des traces de pinces mènent à la cabine. Cherche le journal du capitaine.";
      journal.append(clue);
      if (wreckVisit.read) {
        const stormClue = document.createElement("p");
        stormClue.textContent = "Lame d’orage · Cherche le Galion noyé dans la Mer des brumes.";
        journal.append(stormClue);
      }
    }
    if (partie.collectorStage >= 3) {
      const note = document.createElement("p");
      note.textContent =
        partie.collectorStage === 3
          ? "Poulpe collectionneur · Le fragment peut être complété dans l’épave."
          : "Poulpe collectionneur · Carte reconstituée.";
      journal.append(note);
    }
    if (partie.whaleRescueStage > 0 && !foundRelics.has(CAPTAIN_RING)) {
      const hint = document.createElement("p");
      hint.textContent = "Sauvetage de la baleine · Petite île au nord-est du port.";
      journal.append(hint);
    }
    L.append(journal);
    const n = Object.keys(landmarks.found).length,
      top = document.createElement("div");
    top.className = "invcount";
    top.textContent = "Découvertes " + n + " / " + landmarks.list.length;
    L.appendChild(top);
    for (let b = 0; b < BIOME_COUNT; b++) {
      const box = document.createElement("div");
      box.className = "lmb";
      const h = document.createElement("h3");
      h.textContent = BIOME_NAME[b];
      const sp = document.createElement("span");
      sp.textContent = landmarks.pct[b] + " %";
      h.appendChild(sp);
      box.appendChild(h);
      const bar = document.createElement("div");
      bar.className = "lmbar" + (landmarks.pct[b] >= 100 ? " done" : "");
      const bi = document.createElement("i");
      bi.style.width = landmarks.pct[b] + "%";
      bar.appendChild(bi);
      box.appendChild(bar);
      if (landmarks.titles[b]) {
        const tt = document.createElement("div");
        tt.className = "lmtitle";
        tt.textContent = "Titre obtenu : " + LM_TITLE[b];
        box.appendChild(tt);
      }
      for (const l of landmarks.list.filter((x) => x.b === b)) {
        const ok = !!landmarks.found[l.id],
          row = document.createElement("div");
        row.className = "lmrow" + (ok ? "" : " no");
        const st = document.createElement("span");
        st.className = "lmstar";
        st.textContent = ok ? "★" : "☆";
        const tx = document.createElement("div");
        const bb = document.createElement("b");
        bb.textContent = ok ? l.name : "Lieu inconnu";
        const sm = document.createElement("small");
        sm.textContent = ok
          ? "Découvert · +" + LM_GOLD[l.b] + " or"
          : "Indice : écoute les rumeurs du port et Coco";
        tx.append(bb, sm);
        row.append(st, tx);
        box.appendChild(row);
      }
      L.appendChild(box);
    }
    {
      const box = document.createElement("div");
      box.className = "lmb";
      const h = document.createElement("h3");
      h.textContent = "Fossiles de la mine";
      const sp = document.createElement("span");
      sp.textContent = Object.keys(mine.fos).length + " / 6";
      h.appendChild(sp);
      box.appendChild(h);
      if (mine.fosTitle) {
        const tt = document.createElement("div");
        tt.className = "lmtitle";
        tt.textContent = "Titre obtenu : Paléontologue";
        box.appendChild(tt);
      }
      for (const [k, n] of FOSSILS) {
        const ok = !!mine.fos[k],
          row = document.createElement("div");
        row.className = "lmrow" + (ok ? "" : " no");
        const st = document.createElement("span");
        st.className = "lmstar";
        st.textContent = ok ? "★" : "☆";
        const tx = document.createElement("div");
        const bb = document.createElement("b");
        bb.textContent = ok ? n : "Fossile inconnu";
        const sm = document.createElement("small");
        sm.textContent = ok ? "Trouvé dans la mine" : "Se cache dans les rochers de la mine";
        tx.append(bb, sm);
        row.append(st, tx);
        box.appendChild(row);
      }
      L.appendChild(box);
    }
  }
  const {
    shadowsF,
    schools,
    SEA_LIFE_LIMITS,
    updateLife,
    draw,
    restoreVoyage,
    SEA202,
    updateSea202,
    drawSea202,
    WX_NAME,
    updateSky,
    PARCH,
    updateMap,
    fogToStr,
    fogFromStr,
  } = (() => {
    const shadowsF = [],
      schools = [];
    let shadowT = 1,
      schoolT = 4;
    const SEA_LIFE_LIMITS = { maxShadows: 7, maxSchools: 2, schoolR: 85, shadowR: 55 };

    function updateWreckSchool() {
      const day = Math.floor(partie.dayT / DAY_LENGTH);
      for (const B of [wreckSchool, wreckMastSchool, ...biomeSchools]) {
        if (!B) continue;
        if (B.day !== day) {
          B.day = day;
          B.stock = B.max;
        }
        const tideOK = specialSchoolInSeason(B);
        const index = schools.indexOf(B),
          visible = tideOK && Math.hypot(boat.x - B.x, boat.y - B.y) < 1250;
        if (visible && index < 0) schools.push(B);
        else if (!visible && index >= 0) schools.splice(index, 1);
      }
    }
    function drawWreckCurrent(ox, oy) {
      if (!wreckSchool) return;
      const B = wreckSchool,
        X = B.x + ox,
        Y = B.y + oy;
      if (X < -360 || X > W + 360 || Y < -360 || Y > H + 360) return;
      ctx.save();
      ctx.translate(X, Y);
      ctx.rotate(Math.atan2(B.uy, B.ux));
      ctx.lineCap = "round";
      for (let i = 0; i < (ecoMode ? 6 : 12); i++) {
        const phase = (((gameTime * 0.14 + i / 12) % 1) + 1) % 1,
          d = phase * WRECK_STREAM,
          y = Math.sin(i * 2.31 + gameTime * 0.7) * (16 + (i % 3) * 5);
        ctx.strokeStyle = "rgba(219,249,240," + 0.48 * Math.sin(phase * Math.PI) + ")";
        ctx.lineWidth = i % 3 === 0 ? 2 : 1.25;
        ctx.beginPath();
        ctx.moveTo(-WRECK_STREAM + d, y);
        ctx.quadraticCurveTo(-WRECK_STREAM + d + 10, y - 3, -WRECK_STREAM + d + 19, y);
        ctx.stroke();
        if (i % 3 === 0) {
          ctx.save();
          ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.9;
          ctx.translate(-WRECK_STREAM + d, y);
          ctx.rotate(Math.sin(gameTime + i) * 0.23);
          iconShape(
            ctx,
            [
              [-7, -2],
              [6, -3],
              [8, 0],
              [4, 2],
              [-6, 2],
            ],
            "#ae8050",
            "#69523d",
          );
          ctx.restore();
        }
      }
      ctx.restore();
    }
    function drawSchoolBirds(B, ox, oy) {
      const X = B.x + ox,
        Y = B.y + oy;
      if (X < -110 || X > W + 110 || Y < -110 || Y > H + 110) return;
      for (let i = 0; i < (ecoMode ? 2 : 4); i++) {
        const a = gameTime * 0.72 + i * 1.57 + B.ph,
          rx = 34 + i * 9,
          x = X + Math.cos(a) * rx,
          y = Y - 26 + Math.sin(a) * rx * 0.56;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.cos(a) * 0.54);
        const lift = 2.2 + Math.sin(gameTime * 9 + i * 1.9) * 2.7;
        const dive = Math.pow(Math.max(0, Math.sin(gameTime * 1.6 + i * 2.6)), 9);
        ctx.translate(0, 19 * dive);
        ctx.rotate(0.65 * dive);
        ctx.strokeStyle = "#354b51";
        ctx.lineWidth = 3.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-8, -lift);
        ctx.quadraticCurveTo(-3, -5, 0, 1);
        ctx.quadraticCurveTo(3, -5, 8, -lift);
        ctx.stroke();
        ctx.strokeStyle = "#fff2d7";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }
    function drawFishingWake(f, ox, oy) {
      const X = f.x + ox,
        Y = f.y + oy;
      if (X < -35 || X > W + 35 || Y < -35 || Y > H + 35) return;
      const S = SPECIES[f.sp],
        phase = (gameTime * 0.8 + f.ph) % 1,
        isLong = S.shape === "long",
        rush = S.shape === "shark" || S.fight.kind === "endurance";
      ctx.save();
      ctx.translate(X, Y);
      ctx.rotate(f.h);
      ctx.strokeStyle = "rgba(225,251,238," + 0.58 * (1 - phase) + ")";
      ctx.lineWidth = rush ? 1.8 : 1.2;
      ctx.beginPath();
      if (S.rar >= 2 && !isLong && !rush) {
        ctx.ellipse(0, 0, 12 + phase * 22, 5 + phase * 10, 0, 0, Math.PI * 2);
        ctx.ellipse(0, 0, 5 + phase * 14, 2 + phase * 7, 0, 0, Math.PI * 2);
      } else if (isLong) {
        ctx.moveTo(-18, 0);
        ctx.bezierCurveTo(-9, -7, 2, 6, 12, 0);
      } else if (rush) {
        ctx.moveTo(-24, 10);
        ctx.quadraticCurveTo(-3, 3, 8, 0);
        ctx.quadraticCurveTo(-3, -3, -24, -10);
      } else if (S.fight.kind === "zigzag") {
        ctx.moveTo(-21, 6);
        ctx.quadraticCurveTo(-11, -6, -3, 1);
        ctx.quadraticCurveTo(5, 6, 13, -3);
      } else ctx.ellipse(0, 0, 9 + phase * 15, 4 + phase * 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function updateLife(dt) {
      updateWreckSchool();
      shadowT -= dt;
      if (shadowT <= 0) {
        shadowT = 2.5;
        if (shadowsF.length < SEA_LIFE_LIMITS.maxShadows)
          for (let k = 0; k < 10; k++) {
            const O = foot.on ? foot : boat,
              a = Math.random() * 7,
              d = foot.on ? 70 + Math.random() * 200 : 160 + Math.random() * 420,
              x = O.x + Math.cos(a) * d,
              y = O.y + Math.sin(a) * d;
            if (freeWater(x, y) && Math.random() > fishDepletion(x, y) * 0.9) {
              const z = zoneAt(x, y),
                bb = biomeAt(x, y),
                o = partie.VOYAGE.order && FISH_ORDERS[partie.VOYAGE.order.id];
              const target =
                o &&
                bb === 0 &&
                z === o.zone &&
                fishingHour() === o.time &&
                fishOrderIndex() < 0 &&
                Math.random() < 0.45
                  ? o.species
                  : -1;
              const sp = target >= 0 ? target : pickSpecies(z, bb);
              shadowsF.push({
                x,
                y,
                z,
                bb,
                sp,
                order: target >= 0,
                h: Math.random() * 7,
                v: 12 + Math.random() * 12,
                ph: Math.random() * 7,
              });
              break;
            }
          }
      }
      schoolT -= dt;
      if (schoolT <= 0) {
        schoolT = 12;
        if (schools.filter((b) => !b.wreck).length < SEA_LIFE_LIMITS.maxSchools)
          for (let k = 0; k < 10; k++) {
            const a = Math.random() * 7,
              d = 300 + Math.random() * 500,
              x = boat.x + Math.cos(a) * d,
              y = boat.y + Math.sin(a) * d;
            if (freeWater(x, y) && coastDist(x, y) > 60 && fishDepletion(x, y) < 0.5) {
              {
                const st = 4 + Math.floor(Math.random() * 4);
                const reef = biomeAt(x, y) === 4 && coastDist(x, y) < 190 && !tideRising();
                schools.push({
                  x,
                  y,
                  life: 60 + Math.random() * 30,
                  ph: Math.random() * 7,
                  stock: st,
                  max: st,
                  sp: pickSpecies(zoneAt(x, y), biomeAt(x, y), { regular: true }),
                  reef,
                });
              }
              break;
            }
          }
      }
      for (let i = shadowsF.length - 1; i >= 0; i--) {
        const f = shadowsF[i];
        f.h += (Math.random() - 0.5) * dt * 1.5;
        const nx = f.x + Math.cos(f.h) * f.v * dt,
          ny = f.y + Math.sin(f.h) * f.v * dt;
        if (
          !freeWater(nx, ny) ||
          biomeAt(nx, ny) !== f.bb ||
          ((f.bb === 0 || SPECIES[f.sp].local) && zoneAt(nx, ny) !== f.z)
        )
          f.h += Math.PI * (0.6 + Math.random() * 0.4);
        else {
          f.x = nx;
          f.y = ny;
        }
        if (!f.moon && Math.hypot(f.x - rodTip.x, f.y - rodTip.y) > 1200) {
          shadowsF.splice(i, 1);
          continue;
        }
        if (!f.moon && fishDepletion(f.x, f.y) > 0.5 && Math.random() < dt * fishDepletion(f.x, f.y) * 0.25) {
          splashAt(f.x, f.y, 6, 0.6);
          shadowsF.splice(i, 1);
        }
      }
      {
        const dir = (season() * Math.PI) / 2 + ((partie.dayT % DAY_LENGTH) / DAY_LENGTH) * Math.PI * 2;
        for (const b of schools) {
          if (b.wreck) continue;
          const nx = b.x + Math.cos(dir) * 7 * dt,
            ny = b.y + Math.sin(dir) * 7 * dt;
          const sp = Math.hypot(boat.vx, boat.vy),
            d = Math.hypot(b.x - boat.x, b.y - boat.y);
          const flee = boatParts.coque !== 2 && sp > 72 && d > 1 && d < 80 ? (11 * dt) / d : 0;
          const x = nx + (b.x - boat.x) * flee,
            y = ny + (b.y - boat.y) * flee;
          if (freeWater(x, y) && coastDist(x, y) > 60) {
            b.x = x;
            b.y = y;
          }
          if (flee) b.life -= dt * 0.8;
        }
      }
      for (let i = schools.length - 1; i >= 0; i--) {
        const b = schools[i];
        if (b.wreck) continue;
        b.life -= dt;
        if (b.life <= 0 || Math.hypot(b.x - boat.x, b.y - boat.y) > 1500) schools.splice(i, 1);
        else if (Math.random() < dt * 3)
          ripples.push({
            x: b.x + (Math.random() - 0.5) * 60,
            y: b.y + (Math.random() - 0.5) * 60,
            r: 3,
            life: 0.7,
            max: 12,
          });
      }
    }
    function drawNavalWarnings(ox, oy) {
      if (foot.on || partie.sinking) return;
      for (const s of serpents) {
        const A = s.naval;
        if (!A || A.phase === "run") continue;
        const h = s.segs[0],
          plan = NAVAL_ATTACK[s.type];
        const x = h.x + ox,
          y = h.y + oy,
          q = 1 - Math.max(0, A.time / A.total);
        ctx.save();
        ctx.lineCap = "round";
        if (A.phase === "open") {
          ctx.strokeStyle = "rgba(255,225,148," + 0.8 * (1 - q * 0.75) + ")";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(x, y + 4, 21 + q * 8, 12 + q * 4, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (plan.mirror) {
          for (const [p, real] of [
            [A.decoy, false],
            [A, true],
          ]) {
            if (!p) continue;
            const X = p.x + ox,
              Y = p.y + oy;
            ctx.strokeStyle = "rgba(164,245,206,.8)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            if (real) {
              ctx.moveTo(X - Math.cos(A.a) * 34, Y - Math.sin(A.a) * 34 - 5);
              ctx.quadraticCurveTo(X - 15, Y + 8, X, Y);
              ctx.quadraticCurveTo(X - 13, Y - 8, X - Math.cos(A.a) * 24, Y - Math.sin(A.a) * 24 + 5);
            } else ctx.ellipse(X, Y, 8 + q * 9, 4 + q * 4, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#b4ffcf";
            ctx.beginPath();
            ctx.arc(X, Y - 3, 5 + Math.sin(gameTime * 7) * 0.7, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (plan.radius && !plan.dive) {
          ctx.fillStyle = "rgba(249,170,80,.12)";
          ctx.strokeStyle = "rgba(255,220,154,.9)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          if (plan.arc) ctx.moveTo(x, y);
          ctx.arc(x, y, plan.radius, A.a - (plan.arc || Math.PI), A.a + (plan.arc || Math.PI));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (!plan.arc) {
            ctx.beginPath();
            ctx.arc(x, y, Math.max(3, plan.radius * q), 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (plan.dive) {
          const X = A.x + ox,
            Y = A.y + oy;
          ctx.fillStyle = "rgba(7,25,46,.55)";
          ctx.beginPath();
          ctx.ellipse(X, Y, 42, 33, 0, 0, Math.PI * 2);
          ctx.fill();
          for (let i = 0; i < 3; i++) {
            const z = 1 - ((q + i / 3) % 1);
            ctx.strokeStyle = "rgba(202,243,255," + (0.55 + q * 0.3) + ")";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(X, Y, 6 + z * 36, 5 + z * 28, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          ctx.translate(x, y);
          ctx.rotate(A.a);
          const reach =
            plan.run *
            (plan.dash || SEA_MONSTER_TYPES[s.type].dash) *
            (1 + 0.15 * ((s.mu || 1) - 1)) *
            (s.rage || 1);
          ctx.fillStyle = plan.wake ? "rgba(9,47,61,.37)" : "rgba(124,43,24,.29)";
          ctx.beginPath();
          const half = SEA_MONSTER_TYPES[s.type].rad(0) * s.sk + 12;
          ctx.roundRect(0, -half, reach, 2 * half, 14);
          ctx.fill();
          ctx.strokeStyle = (plan.wake ? "rgba(236,255,244," : "rgba(255,220,154,") + (0.68 + q * 0.25) + ")";
          ctx.lineWidth = 2.5;
          if (plan.wake) {
            ctx.beginPath();
            ctx.moveTo(0, -3);
            ctx.lineTo(reach, 0);
            ctx.lineTo(0, 3);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(8, -half);
          ctx.lineTo(reach, -half);
          ctx.moveTo(8, half);
          ctx.lineTo(reach, half);
          ctx.stroke();
          for (let j = 32; j < reach; j += 38) {
            const k = j + ((q * 36) % 38);
            if (k > reach) break;
            ctx.beginPath();
            ctx.moveTo(k - 9, -10);
            ctx.lineTo(k, 0);
            ctx.lineTo(k - 9, 10);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }
    function drawPredatorSigns(ox, oy) {
      if (foot.on || encounterTier(boat.x, boat.y) < 0) return;
      for (const m of serpents) {
        const M = SEA_MONSTER_TYPES[m.type],
          h = m.segs[0],
          d = Math.hypot(h.x - boat.x, h.y - boat.y);
        if ((M.tier < 1 && m.type !== COAST_SHARK) || d < 115 || d > 530 || !monsterCanGo(m.type, h.x, h.y))
          continue;
        const x = h.x + ox,
          y = h.y + oy;
        if (x < -50 || x > W + 50 || y < -50 || y > H + 50) continue;
        const q = (gameTime * 0.63 + m.type * 0.21) % 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(m.h);
        ctx.fillStyle = "rgba(10,28,42,.35)";
        ctx.beginPath();
        ctx.ellipse(-12, 0, 32, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(218,244,240," + 0.73 * (1 - q) + ")";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(3, 0);
        ctx.quadraticCurveTo(-9, -2, -22 - q * 13, -8 - q * 7);
        ctx.moveTo(3, 0);
        ctx.quadraticCurveTo(-9, 2, -22 - q * 13, 8 + q * 7);
        ctx.stroke();
        ctx.restore();
      }
    }
    function drawLife(ox, oy) {
      drawWreckCurrent(ox, oy);
      drawPredatorSigns(ox, oy);
      for (const b of schools) {
        if (b.stock <= 0) continue;
        drawSchoolBirds(b, ox, oy);
        const a = Math.min(1, b.life / 3);
        const X = b.x + ox,
          Y = b.y + oy;
        if (X < -90 || X > W + 90 || Y < -90 || Y > H + 90) continue;
        ctx.lineWidth = 1.25;
        for (let i = 0; i < 3; i++) {
          const q = (gameTime * 0.72 + i / 3 + b.ph) % 1;
          ctx.strokeStyle = "rgba(230,255,246," + 0.65 * (1 - q) * a + ")";
          ctx.beginPath();
          ctx.ellipse(X, Y, 10 + q * 35, 3 + q * 10, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        const nk = Math.max(0, Math.round((11 * b.stock) / b.max));
        for (let k = 0; k < nk; k++) {
          const ang = gameTime * (0.6 + (k % 3) * 0.15) + k * 0.57 + b.ph,
            rr = 14 + ((k * 13) % 34),
            x = b.x + ox + Math.cos(ang) * rr,
            y = b.y + oy + Math.sin(ang) * rr * 0.8;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang + Math.PI / 2);
          ctx.fillStyle = `rgba(5,35,60,${0.3 * a})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, 5, 2.2, 0, 0, 7);
          ctx.fill();
          ctx.restore();
        }
        if (b.reef) {
          ctx.strokeStyle = "rgba(255,220,168,.65)";
          ctx.beginPath();
          ctx.ellipse(X, Y, 22, 8, 0.2, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (Math.sin(gameTime * 3 + b.ph) > 0.9) {
          ctx.fillStyle = `rgba(255,255,255,${0.7 * a})`;
          ctx.beginPath();
          ctx.arc(b.x + ox + Math.sin(gameTime * 7) * 20, b.y + oy + Math.cos(gameTime * 5) * 15, 1.8, 0, 7);
          ctx.fill();
        }
      }
      for (const f of shadowsF) {
        drawFishingWake(f, ox, oy);
        const S0 = SPECIES[f.sp],
          sc = 0.8 + S0.rar * 0.28,
          w = Math.sin(gameTime * 5 + f.ph) * 0.35,
          abyssFlash = f.bb === 7 && S0.local && Math.sin(gameTime * 2.2 + f.ph) > 0.68,
          lum = S0.glow && (abyssFlash || (S0.night && darkness() > 0.3)),
          pu = 0.65 + 0.35 * Math.sin(gameTime * 2.4 + f.ph);
        if (S0.bolt) {
          const X = f.x + ox,
            Y = f.y + oy;
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.5 + 0.3 * Math.sin(gameTime * 6 + f.ph);
          ctx.drawImage(softDot("255,240,110"), X - 26, Y - 26, 52, 52);
          ctx.restore();
          if (Math.random() < 0.35) {
            ctx.strokeStyle = "rgba(255,250,170,.95)";
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            let x = X + (Math.random() - 0.5) * 20,
              y = Y + (Math.random() - 0.5) * 12;
            ctx.moveTo(x, y);
            for (let q = 0; q < 4; q++) {
              x += (Math.random() - 0.5) * 12;
              y += (Math.random() - 0.5) * 12;
              ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
        }
        ctx.save();
        ctx.translate(f.x + ox, f.y + oy);
        ctx.rotate(f.h);
        ctx.scale(sc, sc);
        ctx.fillStyle =
          (lum || S0.bolt) && S0.bolt
            ? "rgba(255,230,80,.5)"
            : lum
              ? hexA(S0.glow, abyssFlash ? 0.8 : 0.55 * pu * darkness() + 0.15)
              : "rgba(5,35,60,.32)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 5.5, 0, 0, 7);
        ctx.fill();
        ctx.save();
        ctx.translate(-11, 0);
        ctx.rotate(w);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, -5);
        ctx.lineTo(-8, 5);
        ctx.fill();
        ctx.restore();
        ctx.restore();
      }
    }

    function hexA(h, a) {
      const n = parseInt(h.slice(1), 16);
      return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
    }
    function hexRGB(h) {
      const n = parseInt(h.slice(1), 16);
      return `${n >> 16},${(n >> 8) & 255},${n & 255}`;
    }
    // ================= VUE (zoom 3 crans) =================
    // 4e cran « comme dans la mine » (1,45× à pied, cadrage compris), par défaut à pied
    // Caméra 15 % plus proche à pied et dans la mine ; plus de réglage de distance

    const CAMERA_STORAGE = { world: "mer-zoom2", island: "mer-zoom-foot" };

    syncZoomSettings();
    zoomSelect.addEventListener("change", () => {
      const value = Number(zoomSelect.value);
      if (!ZOOMS[value]) return;
      const context = cameraContext();
      cameraMode[context] = value;
      try {
        lab08LocalStorage.setItem(CAMERA_STORAGE[context], String(value));
      } catch (e) {
        softErr(e);
      }
    });

    function draw(st) {
      updateSun();
      const fishing = fish.mode === "reel" || fish.mode === "bite" || fish.mode === "jump";
      updateCameraZoom(fishing);
      const z = zoomCur,
        oW = W,
        oH = H;
      W = oW / z;
      H = oH / z;
      const sx = st.sx / z,
        sy = st.sy / z,
        sp = st.sp,
        throttle = st.throttle;
      ctx.save();
      ctx.scale(z, z);
      const sh = shake * 18;
      const PX = z * DPR,
        ox = Math.round((sx - cam.x + (Math.random() - 0.5) * sh) * PX) / PX,
        oy = Math.round((sy - cam.y + (Math.random() - 0.5) * sh) * PX) / PX;
      lastOX = ox;
      lastOY = oy; // Calé sur les pixels de l'écran
      drawSea(ox, oy, sx, sy);
      drawSeaLife(ox, oy, sx, sy);
      drawSeaDecor(ox, oy, sx, sy);
      drawSeaFauna(ox, oy, sx, sy);
      drawVieEau(ox, oy);
      {
        let prev = null;
        ctx.lineCap = "round";
        for (const w of wake) {
          if (!w.arm) {
            /* Écume légère et éparse derrière la poupe, plus de traînée de fumée */ const rr =
                3 + (1 - w.life) * 9,
              j =
                w.j ||
                (w.j = [(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 0.6 + Math.random() * 0.8]);
            ctx.globalAlpha = w.life * w.life * 0.42 * w.s + 0.02;
            ctx.drawImage(
              softDot("255,255,255"),
              w.x + ox + j[0] - rr * j[2],
              w.y + oy + j[1] - rr / j[2],
              rr * 2 * j[2],
              (rr * 2) / j[2],
            );
            ctx.globalAlpha = 1;
            continue;
          }
          if (prev && Math.hypot(prev.x - w.x, prev.y - w.y) < 40) {
            for (const sd of [-1, 1]) {
              const spA = (prev.B * 0.9 + (1 - prev.life) * 52) * (0.5 + prev.s * 0.5),
                spB = (w.B * 0.9 + (1 - w.life) * 52) * (0.5 + w.s * 0.5);
              ctx.strokeStyle = `rgba(255,255,255,${w.life * 0.6 * w.s})`;
              ctx.lineWidth = 1.5 + (1 - w.life) * 3.5;
              ctx.beginPath();
              ctx.moveTo(prev.x + prev.nx * spA * sd + ox, prev.y + prev.ny * spA * sd + oy);
              ctx.lineTo(w.x + w.nx * spB * sd + ox, w.y + w.ny * spB * sd + oy);
              ctx.stroke();
            }
          }
          prev = w;
        }
      }
      for (const is of islands) {
        const X = is.x + ox,
          Y = is.y + oy,
          h = is.size / 2;
        if (X < -h || X > W + h || Y < -h || Y > H + h) continue;
        // Vague qui monte et redescend sur le sable
        {
          const p = (gameTime * 0.22 + is.x * 0.0013) % 1,
            k = 1.13 - p * 0.11,
            al = Math.sin(p * Math.PI) * 0.55;
          ctx.strokeStyle = `rgba(255,255,255,${al})`;
          ctx.lineWidth = 2 + 3 * (1 - p);
          ctx.beginPath();
          for (let i = 0; i <= 60; i++) {
            const a = (i / 60) * Math.PI * 2,
              r = radiusAt(is, a) * (k + Math.sin(a * 5 + gameTime) * 0.008);
            ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
          }
          ctx.stroke();
        }
        // Écume qui respire le long de la plage
        ctx.strokeStyle = `rgba(255,255,255,${0.45 + Math.sin(gameTime * 1.6 + is.x) * 0.2})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2,
            r = radiusAt(is, a) * (1.08 + Math.sin(gameTime * 1.6 + a * 3) * 0.02);
          ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
        }
        ctx.stroke();
        if (!is.sprite) buildIsland(is);
        ctx.drawImage(is.sprite, X - h, Y - h, is.size, is.size);
        {
          const dBoat = Math.hypot(boat.x - is.x, boat.y - is.y) - is.r;
          if (!foot.on && dBoat < 720) {
            const pulse = 0.5 + 0.5 * Math.sin(gameTime * 2 + is.x * 0.01),
              rk = 1.12 + pulse * 0.05;
            ctx.strokeStyle = `rgba(255,255,255,${0.08 + 0.16 * pulse})`;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let i = 0; i <= 54; i++) {
              const a = (i / 54) * Math.PI * 2,
                r = radiusAt(is, a) * rk;
              ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
            }
            ctx.stroke();
            if (dBoat < 130) {
              ctx.strokeStyle = `rgba(255,231,168,${0.25 + 0.25 * pulse})`;
              ctx.lineWidth = 2.8;
              ctx.beginPath();
              for (let i = 0; i <= 36; i++) {
                const a = (i / 36) * Math.PI * 2,
                  r = radiusAt(is, a) * (1.03 + Math.sin(a * 4 + gameTime) * 0.01);
                ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
              }
              ctx.stroke();
            }
          }
        }
        if (is.b === 0 || is.b === 2) {
          ctx.save();
          ctx.beginPath();
          for (let i = 0; i <= 48; i++) {
            const a = (i / 48) * Math.PI * 2,
              r = radiusAt(is, a) * 1.62;
            ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
          }
          ctx.closePath();
          for (let i = 48; i >= 0; i--) {
            const a = (i / 48) * Math.PI * 2,
              r = radiusAt(is, a) * 1.04;
            ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.clip();
          ctx.globalCompositeOperation = "lighter";
          const pat = causticPat(),
            R0 = is.r * 1.7;
          for (const [vx, vy, al] of [
            [9, 5, 0.09],
            [-6, 8, 0.065],
          ]) {
            ctx.save();
            const offx = (gameTime * vx + is.x) % 256,
              offy = (gameTime * vy + is.y) % 256;
            ctx.translate(X + offx, Y + offy);
            ctx.globalAlpha = al * (is.b === 2 ? 0.6 : 1) * (1 - darkness() * 0.7);
            ctx.fillStyle = pat;
            ctx.fillRect(-R0 - offx - 256, -R0 - offy - 256, R0 * 2 + 512, R0 * 2 + 512);
            ctx.restore();
          }
          ctx.restore();
        }
        tideBeach(is, X, Y);
        drawIslandLife(is, X, Y);
        drawCoastIdentity(is, X, Y);
      }
      portForeground.length = 0;
      drawHomeGround(ox, oy);
      drawMineEntrances(ox, oy);
      drawDecos(ox, oy);
      drawTide(ox, oy);
      drawCoastRocks(ox, oy);
      drawMarsh(ox, oy);
      drawWev(ox, oy);
      drawEvtWorld(ox, oy);
      drawFearWorld(ox, oy);
      drawFauna(ox, oy);
      drawIEV(ox, oy);
      drawIsleCreatures(ox, oy);
      drawLandmarks(ox, oy);
      drawLandmarksLM(ox, oy);
      drawGuardians(ox, oy);
      drawChests(ox, oy);
      drawTreasure(ox, oy);
      drawCorsaireMer(ox, oy);
      drawDockZone(ox, oy);
      drawSerpents(ox, oy);
      drawKrakenZone(ox, oy);
      drawHazards(ox, oy);
      drawLife(ox, oy);
      drawNavalWarnings(ox, oy);
      drawWater(ox, oy);
      drawFishWorld(ox, oy);
      drawOrbs(ox, oy);
      if (partie.sinking) {
        const k = partie.sinking / 2.2;
        ctx.save();
        ctx.globalAlpha = k;
        ctx.translate(boat.x + ox, boat.y + oy);
        ctx.scale(0.5 + k * 0.5, 0.5 + k * 0.5);
        ctx.translate(-(boat.x + ox), -(boat.y + oy));
        drawBoat(boat.x + ox, boat.y + oy, 0, 0);
        ctx.restore();
      } else if (!originNeedsRaft()) drawBoat(boat.x + ox, boat.y + oy, sp, throttle);
      drawBoatFishingGear(ox, oy);
      if (originNeedsRaft()) drawOriginBeach(ox, oy);
      drawHomeAlive(ox, oy);
      drawIsleGrounds(ox, oy);
      drawCampGround(ox, oy);
      drawRelicSites(ox, oy);
      drawWreckSandPath(ox, oy);
      drawTidalWreck(ox, oy);
      drawRescueWhale(ox, oy);
      drawForgeEncounter(ox, oy);
      decorBiomesPass(ox, oy, 0);
      sideTreesPass(ox, oy, 0);
      drawCastaway(ox, oy);
      drawEtabliWorld(ox, oy);
      drawVillage(ox, oy);
      drawPlacing(ox, oy);
      if (partie.vStage < 2) drawPortVillagers(ox, oy);
      drawMine(ox, oy);
      drawAtDepth(CAMP.x, CAMP.y + 9, 23, () => drawCampfire(ox, oy));
      drawCampProps(ox, oy);
      drawMarket(ox, oy, z);
      drawCrew(ox, oy);
      drawMerchant(ox, oy, z);
      drawStore(ox, oy);
      drawOven(ox, oy);
      drawBuildings(ox, oy);
      drawProjPlot(ox, oy);
      drawNewFolk(ox, oy);
      drawHut(ox, oy);
      drawVeillee(ox, oy);
      drawPierStone(ox, oy);
      drawCatchBoard(ox, oy);
      drawPortVivant(ox, oy);
      sideTreesPass(ox, oy, 1);
      decorBiomesPass(ox, oy, 1);
      drawFoot(ox, oy);
      drawFootRod(ox, oy);
      sideTreesPass(ox, oy, 2);
      decorBiomesPass(ox, oy, 2);
      drawTreePlantSpot(ox, oy);
      merFlushWorldForeground(ctx,portForeground);
      drawParrot(ox, oy);
      drawParrotQuestMarker(ox, oy);
      drawTalk(ox, oy);
      drawCraftStation(ox, oy);
      drawFloatTxt(ox, oy, lastDt); // Étiquettes flottantes au-dessus des arbres et du héros
      drawObjectiveMarker(ox, oy); // Repère de l'objectif en cours
      if (foot.on && shoreHint && !paused && !placing && !decoMode && !plantMode && !touch?.moved) {
        const x = shoreHint.p.x + ox,
          y = shoreHint.p.y + oy - shoreHint.lift;
        if (x > 86 / z && x < W - 86 / z && y > 125 / z && y < H - 105 / z)
          speech(x, y, "Touche · " + shoreHint.n, 1);
      }
      boatScr = { x: (boat.x + ox) * z, y: (boat.y + oy) * z };
      if (!canFish) boatMenu = false;
      hintA += ((canFish && !star && !boatMenu ? 1 : 0) - hintA) * 0.1;
      if (hintA > 0.02) {
        const pr = (gameTime * 0.8) % 1;
        ctx.strokeStyle = `rgba(255,255,255,${hintA * 0.5 * (1 - pr)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(boat.x + ox, boat.y + oy, hullDef().L * 0.9 + pr * 14, 0, 7);
        ctx.stroke();
      }
      menuA += ((boatMenu ? 1 : 0) - menuA) * 0.25;
      if (menuA > 0.02) {
        const full = holdFull();
        [-1].forEach((side) => {
          /* L'inventaire s'ouvre par l'icône du sac */ const bx = boat.x + ox + side * bubOff() * menuA,
            by = boat.y + oy - 6;
          ctx.save();
          ctx.globalAlpha = menuA;
          ctx.fillStyle = "rgba(6,40,56,.85)";
          ctx.beginPath();
          ctx.arc(bx, by, BUBBLE.r, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,.55)";
          ctx.lineWidth = 2;
          ctx.stroke();
          if (side < 0) {
            // hameçon
            ctx.globalAlpha = menuA * (full ? 0.4 : 1);
            ctx.strokeStyle = "#f2fbfd";
            ctx.lineWidth = 2.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.arc(bx + 3, by - 8.5, 2.4, 0, 7);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(bx + 3, by - 6);
            ctx.lineTo(bx + 3, by + 2.5);
            ctx.arc(bx - 2, by + 2.5, 5, 0, Math.PI);
            ctx.lineTo(bx - 7, by - 1.5);
            ctx.stroke();
            if (full) {
              ctx.globalAlpha = menuA;
              ctx.fillStyle = "#ef5b4c";
              ctx.beginPath();
              ctx.arc(bx + 15, by - 15, 7, 0, 7);
              ctx.fill();
              ctx.fillStyle = "#fff";
              ctx.font = "900 11px Nunito, system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText("!", bx + 15, by - 14.5);
            }
          } else {
            drawChestIcon(ctx, bx, by + 1.5, 0.82, 0, true);
          }
          ctx.restore();
        });
        if (docked()) {
          const bx = boat.x + ox,
            by = boat.y + oy - (bubOff() + 4) * menuA;
          ctx.save();
          ctx.globalAlpha = menuA;
          ctx.fillStyle = "rgba(6,40,56,.85)";
          ctx.beginPath();
          ctx.arc(bx, by, BUBBLE.r, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,.55)";
          ctx.lineWidth = 2;
          ctx.stroke();
          const g = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, 10);
          g.addColorStop(0, "#fff1b0");
          g.addColorStop(0.6, "#f2c14e");
          g.addColorStop(1, "#b98a1c");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, 10, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#a07414";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(bx, by, 6, 0, 7);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (fullMsgT > 0) {
        fullMsgT -= lastDt;
        ctx.save();
        ctx.globalAlpha = Math.min(1, fullMsgT * 2);
        ctx.font = "800 15px Nunito, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(6,40,56,.9)";
        const fm = foot.on ? "Sac plein" : "Cale pleine",
          fx2 = foot.on ? foot.x + ox : boat.x + ox,
          fy2 = foot.on ? foot.y + oy - 30 : boat.y + oy - 44;
        ctx.strokeText(fm, fx2, fy2);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(fm, fx2, fy2);
        ctx.restore();
      }
      drawNodes(ox, oy);
      drawLairs(ox, oy);
      drawStrikes(ox, oy);
      drawJuice(ox, oy);
      drawTarget(ox, oy);
      drawFlocks(ox, oy);
      drawCloudShadows(ox, oy);
      drawGulls(ox, oy);
      updateIsleAmb(lastDt || 1 / 60);
      drawIsleAmb(ox, oy);
      updateSeaAmb(lastDt || 1 / 60);
      drawSeaAmb(ox, oy);
      drawKrakenRise(ox, oy);
      drawShots(ox, oy);
      drawEvt2World(ox, oy);
      drawSecWorld(ox, oy);
      ctx.restore();
      W = oW;
      H = oH;
      drawSky(sx - cam.x, sy - cam.y, z);
      drawBeams(sx - cam.x, sy - cam.y, z);
      drawGrade();
      drawFog();
      drawSeaMorning();
      drawEvtSky();
      drawFearSky();
      drawSpyglassHint();
      drawHomeArrow();
      drawCompass();
      drawEvt2Screen();
      if (flashT > 0) {
        ctx.fillStyle = `rgba(${flashC},${Math.min(0.55, flashT * 1.3)})`;
        ctx.fillRect(0, 0, W, H);
      }
      drawGauge();
      drawStar(lastDt);
      drawFireworks(lastDt);
      drawVictory(realDt);
      // Repère du glisser
      if (touch) {
        ctx.strokeStyle = "rgba(255,255,255,.5)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(touch.ox, touch.oy, BOAT_PHYSICS.stick + 10, 0, 7);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.15)";
        ctx.beginPath();
        ctx.arc(touch.ox, touch.oy, BOAT_PHYSICS.stick + 10, 0, 7);
        ctx.fill();
        const dx = touch.x - touch.ox,
          dy = touch.y - touch.oy,
          d = Math.hypot(dx, dy),
          m = Math.min(d, BOAT_PHYSICS.stick + 10);
        const kx = d ? touch.ox + (dx / d) * m : touch.ox,
          ky = d ? touch.oy + (dy / d) * m : touch.oy;
        ctx.fillStyle = "rgba(255,255,255,.75)";
        ctx.beginPath();
        ctx.arc(kx, ky, 18, 0, 7);
        ctx.fill();
      }
    }

    // ===== Événements complémentaires, sans remplacement des systèmes existants =====

    function restoreVoyage(data) {
      partie.VOYAGE = newVoyage();
      if (!data || typeof data !== "object") return;
      const int = (n) => Number.isSafeInteger(n) && n >= 0;
      for (const k of ["orderSeq", "lastOrderDay", "repairDay"]) if (int(data[k])) partie.VOYAGE[k] = data[k];
      if (
        int(data.order?.id) &&
        FISH_ORDERS[data.order.id] &&
        int(data.order.token) &&
        data.order.token <= partie.VOYAGE.orderSeq
      )
        partie.VOYAGE.order = { id: data.order.id, token: data.order.token };
      if (["active", "ready", "done"].includes(data.bounty)) partie.VOYAGE.bounty = data.bounty;
      const m = data.mission;
      if (
        m &&
        ["wreck", "bag", "escort", "ghost", "ruin"].includes(m.kind) &&
        Number.isFinite(m.end) &&
        Number.isFinite(m.x) &&
        Number.isFinite(m.y) &&
        m.x > 0 &&
        m.y > 0 &&
        m.x < WORLD &&
        m.y < WORLD
      )
        partie.VOYAGE.mission = { kind: m.kind, x: m.x, y: m.y, end: m.end };
      for (const k of Object.keys(MINE_OBJECTIVES))
        if (data.mineGoals?.[k] === true) partie.VOYAGE.mineGoals[k] = true;
    }
    const SEA202 = {
      elapsed: 0,
      next: 240 + Math.random() * 180,
      active: [],
      found: 0,
      weatherHint: "",
      soundCooldown: 0,
    };
    const SEA202_TYPES = [
      { id: "debris", name: "Débris flottants", glyph: "◆", color: "#d9a16b", weight: 24, life: 110 },
      { id: "fish", name: "Banc de poissons", glyph: "◈", color: "#9cf5e8", weight: 20, life: 100 },
      { id: "chest", name: "Coffre dérivant", glyph: "▣", color: "#f4cf6e", weight: 16, life: 110 },
      { id: "vortex", name: "Tourbillon", glyph: "◎", color: "#a8dcff", weight: 8, life: 95 },
      { id: "wreck", name: "Épave récente", glyph: "⚑", color: "#d7c4a3", weight: 12, life: 130 },
      { id: "merchant", name: "Marchand en mer", glyph: "✦", color: "#f5dc8b", weight: 8, life: 135 },
      { id: "castaway", name: "Naufragé", glyph: "!", color: "#ffedba", weight: 8, life: 130 },
      { id: "abandoned", name: "Navire abandonné", glyph: "⚑", color: "#cad4e3", weight: 7, life: 130 },
      { id: "ghost", name: "Navire fantôme", glyph: "☽", color: "#c4b1ff", weight: 2, life: 145 },
      { id: "island_treasure", name: "Île aux trésors", glyph: "✧", color: "#ffe29a", weight: 3, life: 180 },
      { id: "island_ruin", name: "Île oubliée", glyph: "✧", color: "#b3e8d4", weight: 3, life: 180 },
      { id: "island_cursed", name: "Île maudite", glyph: "✧", color: "#e4a0ef", weight: 2, life: 180 },
    ];
    const SEA202_RARITIES = [
      { name: "commun", color: "#cbd5df", chance: 55 },
      { name: "inhabituel", color: "#80dfaa", chance: 25 },
      { name: "rare", color: "#80bbff", chance: 13 },
      { name: "épique", color: "#c99aff", chance: 6 },
      { name: "légendaire", color: "#ffcf68", chance: 1 },
    ];

    function sea202Spawn() {
      if (SEA202.active.length >= 2) return;
      let total = SEA202_TYPES.reduce((a, b) => a + b.weight, 0),
        r = Math.random() * total,
        kind = SEA202_TYPES[0];
      for (const q of SEA202_TYPES) {
        r -= q.weight;
        if (r <= 0) {
          kind = q;
          break;
        }
      }
      for (let n = 0; n < 28; n++) {
        const a = Math.random() * Math.PI * 2,
          d = 280 + Math.random() * 250,
          x = boat.x + Math.cos(a) * d,
          y = boat.y + Math.sin(a) * d;
        if (!openWater(x, y, 65)) continue;
        SEA202.active.push({ type: kind.id, x, y, life: kind.life, ph: Math.random() * 7 });
        sea202Notice("En mer : " + kind.name + " — approchez-vous !", kind.color);
        return;
      }
    }
    const seaChoice = document.getElementById("seaChoice");
    let seaPrompt = null;
    function closeSeaChoice() {
      seaChoice.hidden = true;
      paused = false;
      seaPrompt = null;
    }
    document.getElementById("seaChoiceClose").addEventListener("click", closeSeaChoice);
    seaChoice.addEventListener("pointerdown", (e) => e.stopPropagation());
    seaChoice.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeSeaChoice();
      }
    });

    function seaMissionTarget(e) {
      const heading = Math.atan2(e.y - boat.y, e.x - boat.x);
      for (const turn of [0, 0.8, -0.8, 1.6, -1.6, Math.PI]) {
        const a = heading + turn,
          x = e.x + Math.cos(a) * 180,
          y = e.y + Math.sin(a) * 180;
        if (openWater(x, y, 80)) return { x, y };
      }
      return { x: e.x, y: e.y };
    }
    function openSeaChoice(e) {
      const title = SEA202_TYPES.find((q) => q.id === e.type).name,
        body = document.getElementById("seaChoiceRows");
      seaPrompt = e;
      seaChoice.hidden = false;
      paused = true;
      touch = null;
      boat.vx = boat.vy = 0;
      document.getElementById("seaChoiceTitle").textContent = title;
      body.replaceChildren();
      const take = (label, desc, action) =>
        body.append(
          shopRow(
            label,
            desc,
            shopBtn(label, true, () => {
              if (seaPrompt !== e) return;
              const index = SEA202.active.indexOf(e);
              if (index < 0) return;
              SEA202.active.splice(index, 1);
              SEA202.found++;
              closeSeaChoice();
              action();
              saveGame();
            }),
          ),
        );
      const begin = (kind) => {
        partie.VOYAGE.mission = {
          kind,
          ...(kind === "escort" ? { x: HOME.x, y: HOME.y } : seaMissionTarget(e)),
          end: kind === "escort" ? partie.dayT + DAY_LENGTH : partie.dayT + (kind === "wreck" ? 100 : 180),
        };
        sea202Notice(seaMissionHint(partie.VOYAGE.mission));
      };
      if (e.type === "castaway") {
        take("Ramener au port", "Le naufragé embarque. Le comptoir te paiera à ton retour.", () =>
          begin("escort"),
        );
        take("Chercher son sac", "Récupère le sac à la dérive. Le naufragé te rejoindra sur place.", () =>
          begin("bag"),
        );
      } else if (e.type === "wreck" || e.type === "abandoned") {
        take("Fouiller le pont", "Emporte du bois et du fer à portée de main.", () => {
          lootRes(e.x, e.y, "r:bois", 3);
          lootRes(e.x, e.y, "r:fer", 2);
        });
        if (tideLevel() < 0.6)
          take("Chercher la cale", "Suis l’épave immergée et récupère le coffre avant la marée haute.", () =>
            begin("wreck"),
          );
        else
          body.append(
            shopRow("Cale immergée", "La marée est trop haute. La fouille du pont reste accessible."),
          );
      } else if (e.type === "ghost") {
        take("Suivre la lanterne", "Une seconde lueur indique le coffre du navire.", () => begin("ghost"));
        take("Reprendre le large", "La silhouette disparaît dans la brume.", () => {});
      } else {
        take("Relever la gravure", "Cherche la borne indiquée par les marques de l’île.", () =>
          begin("ruin"),
        );
        take("Continuer la route", "Tu peux poursuivre ton voyage.", () => {});
      }
      document.getElementById("seaChoiceClose").focus();
    }
    function updateSeaMission() {
      const m = partie.VOYAGE.mission;
      if (!m) return;
      if (partie.dayT >= m.end || (m.kind === "wreck" && tideLevel() >= 0.6)) {
        partie.VOYAGE.mission = null;
        sea202Notice(m.kind === "wreck" ? "La marée a recouvert la cale." : "La rencontre a pris fin.");
        saveGame();
        return;
      }
      const reached =
        m.kind === "escort"
          ? docked()
          : Math.hypot(m.x - boat.x, m.y - boat.y) < 36 && Math.hypot(boat.vx, boat.vy) <= 95;
      if (!reached) return;
      if (m.kind === "escort" || m.kind === "bag") {
        partie.gold += m.kind === "escort" ? 85 : 60;
        showGold();
        sea202Notice(
          m.kind === "escort" ? "Naufragé ramené au port · +85 or" : "Sac remis au naufragé · +60 or",
        );
      } else {
        chests.push({ x: m.x, y: m.y, r: m.kind === "ghost" ? 4 : 3, ph: 0, keep: true });
        sea202Notice("Cache trouvée · un coffre flotte à proximité.");
      }
      partie.VOYAGE.mission = null;
      saveGame();
    }
    function sea202Reward(e) {
      const type = e.type;
      let r = Math.random() * 100,
        rank = 0;
      for (const q of SEA202_RARITIES) {
        r -= q.chance;
        if (r <= 0) break;
        rank++;
      }
      rank = Math.min(rank, 4);
      if (type === "ghost" || type === "island_cursed") rank = Math.max(rank, 2);
      if (type === "island_treasure" || type === "island_ruin") rank = Math.max(rank, 1);
      const rare = SEA202_RARITIES[rank],
        money = (12 + Math.floor(Math.random() * 22)) * (rank + 1) * (type === "merchant" ? 2 : 1);
      if (type === "vortex") {
        boat.vx *= 0.65;
        boat.vy *= 0.65;
        sea202Notice("Tourbillon traversé ! Courant ralenti.");
        return;
      }
      if (type === "fish") {
        schools.push({ x: e.x, y: e.y, life: 100, ph: 0, stock: 5 + rank, max: 5 + rank, rare: rank >= 2 });
        sea202Notice("Banc de poissons découvert !", rare.color);
        return;
      }
      if (type === "merchant") {
        partie.gold += money;
        showGold();
        sea202Notice("Échange maritime : +" + money + " pièces", rare.color);
        return;
      }
      const resource =
        rank >= 3 ? "r:perle" : rank >= 2 ? "r:fer" : type === "debris" ? "r:bois" : "r:pierre";
      const amount = 1 + Math.min(3, rank);
      if (spaceFor(resource, amount)) lootRes(e.x, e.y, resource, amount);
      partie.gold += money;
      showGold();
      sea202Notice(
        rare.name.toUpperCase() +
          " — " +
          SEA202_TYPES.find((q) => q.id === type).name +
          " : +" +
          money +
          " pièces",
        rare.color,
      );
    }
    function updateSea202(dt) {
      if (dt <= 0 || foot.on || partie.sinking || paused) return;
      updateSeaMission();
      SEA202.soundCooldown = Math.max(0, SEA202.soundCooldown - dt);
      const speed = Math.hypot(boat.vx, boat.vy);
      if (speed > 25) {
        SEA202.elapsed += dt;
        if (SEA202.elapsed >= SEA202.next) {
          SEA202.elapsed = 0;
          SEA202.next = 240 + Math.random() * 180;
          sea202Spawn();
        }
      }
      for (let i = SEA202.active.length - 1; i >= 0; i--) {
        const e = SEA202.active[i];
        e.life -= dt;
        e.ph += dt;
        const dist = Math.hypot(boat.x - e.x, boat.y - e.y);
        if (dist > 100) e.prompted = false;
        if (e.life <= 0 || dist > 1800) {
          SEA202.active.splice(i, 1);
          continue;
        }
        if (dist < 40 && speed < 95) {
          if (
            [
              "wreck",
              "abandoned",
              "castaway",
              "ghost",
              "island_ruin",
              "island_treasure",
              "island_cursed",
            ].includes(e.type)
          ) {
            if (!e.prompted && !partie.VOYAGE.mission && fish.mode === "idle") {
              e.prompted = true;
              openSeaChoice(e);
              return;
            }
            continue;
          }
          sea202Reward(e);
          SEA202.found++;
          SEA202.active.splice(i, 1);
          if (audioCtx && SEA202.soundCooldown <= 0) {
            tone(720, 0.12, "sine", 0.035);
            SEA202.soundCooldown = 1;
          }
        }
      }
    }
    function drawSea202() {
      const m = partie.VOYAGE.mission;
      if (m && m.kind !== "escort") {
        const x = (m.x + lastOX) * zoomCur,
          y = (m.y + lastOY) * zoomCur;
        ctx.save();
        ctx.fillStyle = "#ffe3a1";
        ctx.strokeStyle = "#392d1e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          Math.max(26, Math.min(W - 26, x)),
          Math.max(148, Math.min(H - 120, y)),
          9 + 2 * Math.sin(gameTime * 4),
          0,
          Math.PI * 2,
        );
        ctx.stroke();
        ctx.fill();
        ctx.restore();
      }
      if (!SEA202.active.length) return;
      ctx.save();
      for (const e of SEA202.active) {
        const kind = SEA202_TYPES.find((q) => q.id === e.type);
        if (!kind) continue;
        const x = (e.x - cam.x + W / 2 / zoomCur) * zoomCur,
          y = (e.y - cam.y + (H * 0.58) / zoomCur) * zoomCur;
        if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue;
        const pulse = 1 + Math.sin(e.ph * 2.5) * 0.13;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = "rgba(6,35,53,.82)";
        ctx.strokeStyle = kind.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = kind.color;
        ctx.font = "bold 24px system-ui";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(kind.glyph, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }
    // Effets météorologiques modérés : aucun dégât automatique ajouté.
    // Vent léger lié à la route du navire, sans punition excessive.

    // ===== Ambiance en mer : reflets, embruns, brume du matin, gouttes sur l'écran =====
    const seaAmbience = { g: [], spray: [] };
    function seaIsLand(x, y) {
      for (const is of islands)
        if (Math.abs(x - is.x) < is.r * 1.3 && Math.abs(y - is.y) < is.r * 1.3 && inIsland(is, x, y, 1.02))
          return true;
      return false;
    }
    function dawnK() {
      const p = (partie.dayT % DAY_LENGTH) / DAY_LENGTH,
        [n0, n1, n2] = nightB();
      const d = (p - n2 + 1) % 1;
      return d < 0.08 ? 1 - d / 0.08 : 0;
    }
    function updateSeaAmb(dt) {
      if (foot.on || mine.on) {
        seaAmbience.g.length = 0;
        seaAmbience.spray.length = 0;
        return;
      }
      const dn = darkness(),
        want = ecoMode ? 14 : dn > 0.6 ? 18 : 34;
      while (seaAmbience.g.length < want) {
        const x = cam.x + (Math.random() - 0.5) * W * 1.1,
          y = cam.y + (Math.random() - 0.5) * H * 1.1;
        seaAmbience.g.push({
          x,
          y,
          ph: Math.random() * 7,
          sp: 1.5 + Math.random() * 2.5,
          life: 0,
          max: 0.8 + Math.random() * 1.6,
          land: seaIsLand(x, y),
        });
      }
      for (let i = seaAmbience.g.length - 1; i >= 0; i--) {
        const q = seaAmbience.g[i];
        q.life += dt;
        if (q.life > q.max || Math.abs(q.x - cam.x) > W * 0.6 || Math.abs(q.y - cam.y) > H * 0.6)
          seaAmbience.g.splice(i, 1);
      }
      const rough = weatherState.cur === "storm" || weatherState.cur === "orage" ? weatherState.k : 0,
        sp = Math.hypot(boat.vx, boat.vy);
      if (rough > 0.2 && sp > 30 && Math.random() < dt * 14 * rough) {
        const a = boat.a + (Math.random() - 0.5) * 1.2,
          HC = hullDef();
        seaAmbience.spray.push({
          x: boat.x + Math.cos(boat.a) * HC.L * 0.6,
          y: boat.y + Math.sin(boat.a) * HC.L * 0.6,
          vx: Math.cos(a) * 40 + boat.vx * 0.5 + (Math.random() - 0.5) * 40,
          vy: Math.sin(a) * 40 + boat.vy * 0.5 - 20,
          life: 0.7,
          r: 6 + Math.random() * 10,
        });
      }
      for (let i = seaAmbience.spray.length - 1; i >= 0; i--) {
        const q = seaAmbience.spray[i];
        q.life -= dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.r += dt * 18;
        if (q.life <= 0) seaAmbience.spray.splice(i, 1);
      }
    }
    function drawSeaAmb(ox, oy) {
      if (foot.on || mine.on) return;
      const dn = darkness(),
        c = ctx;
      c.save();
      c.globalCompositeOperation = "lighter";
      const col = dn > 0.6 ? "200,215,255" : "255,250,225";
      for (const q of seaAmbience.g) {
        if (q.land) continue;
        const k = Math.sin((q.life / q.max) * Math.PI);
        if (k < 0.05) continue;
        const x = q.x + ox,
          y = q.y + oy,
          s = (dn > 0.6 ? 1 : 1.4) * q.sp;
        c.globalAlpha = (dn > 0.6 ? 0.45 : 0.7) * k;
        c.fillStyle = `rgb(${col})`;
        c.fillRect(x - s, y - 0.4, s * 2, 0.8);
        c.fillRect(x - 0.4, y - s * 0.5, 0.8, s);
        if (k > 0.7) {
          c.globalAlpha = 0.25 * k;
          c.drawImage(softDot(col), x - 5, y - 5, 10, 10);
        }
      }
      c.globalCompositeOperation = "source-over";
      for (const q of seaAmbience.spray) {
        c.globalAlpha = 0.35 * q.life;
        c.drawImage(softDot("235,245,250"), q.x + ox - q.r, q.y + oy - q.r, q.r * 2, q.r * 2);
      }
      c.restore();
    }
    function drawSeaMorning() {
      if (foot.on || mine.on) return;
      const k = dawnK();
      if (k < 0.02) return;
      ctx.save();
      ctx.globalAlpha = 0.16 * k;
      for (let i = 0; i < 7; i++) {
        const x = ((i * 211 + gameTime * (6 + i * 2)) % (W + 360)) - 180,
          y = (i * 157) % H;
        ctx.drawImage(softDot("245,235,225"), x - 160, y - 60, 320, 120);
      }
      ctx.globalAlpha = 0.08 * k;
      ctx.fillStyle = "rgb(250,235,220)";
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    const LENS = [];
    function updateLensRain(dt, k) {
      if (mine.on) k = 0;
      if (k > 0.25 && LENS.length < Math.round(16 * k) && Math.random() < dt * 6 * k)
        LENS.push({
          x: Math.random() * W,
          y: Math.random() * H * 0.9,
          r: 2 + Math.random() * 3.5,
          v: 0,
          hold: 0.5 + Math.random() * 2.5,
          trail: [],
        });
      for (let i = LENS.length - 1; i >= 0; i--) {
        const d = LENS[i];
        d.hold -= dt;
        if (d.hold < 0) {
          d.v = Math.min(160, d.v + 260 * dt);
          d.y += d.v * dt;
          d.x += Math.sin(d.y * 0.05) * 0.3;
          if (Math.random() < dt * 20) d.trail.push({ x: d.x, y: d.y, r: d.r * 0.4, life: 1 });
          d.r = Math.max(1.2, d.r - dt * 0.6);
        }
        for (let j = d.trail.length - 1; j >= 0; j--) {
          d.trail[j].life -= dt * 0.8;
          if (d.trail[j].life <= 0) d.trail.splice(j, 1);
        }
        if (d.y > H + 10 || (k <= 0.05 && d.hold < -3)) LENS.splice(i, 1);
      }
    }
    function drawLensRain() {
      if (!LENS.length || ecoMode) return;
      const c = ctx;
      c.save();
      for (const d of LENS) {
        for (const q of d.trail) {
          c.globalAlpha = 0.35 * q.life;
          c.fillStyle = "rgba(220,235,250,.8)";
          c.beginPath();
          c.arc(q.x, q.y, q.r, 0, 7);
          c.fill();
        }
        c.globalAlpha = 0.55;
        c.fillStyle = "rgba(30,50,70,.35)";
        c.beginPath();
        c.ellipse(d.x, d.y + d.r * 0.15, d.r, d.r * 1.1, 0, 0, 7);
        c.fill();
        c.globalAlpha = 0.8;
        c.fillStyle = "rgba(235,245,255,.55)";
        c.beginPath();
        c.ellipse(d.x, d.y, d.r * 0.82, d.r * 0.92, 0, 0, 7);
        c.fill();
        c.fillStyle = "rgba(255,255,255,.9)";
        c.beginPath();
        c.arc(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.25, 0, 7);
        c.fill();
      }
      c.restore();
    }

    // ================= JOUR, NUIT ET MÉTÉO =================
    // une journée complète = 10 minutes

    // 0 = plein jour, 1 = pleine nuit (jour ~7 min, nuit ~3 min, transitions douces)
    // ================= SAISONS =================
    // 4 saisons de 3 journées chacune (une année = 2 h de jeu)

    const MOON = {};
    function moonSprite(full) {
      const k = full ? 1 : 0;
      if (MOON[k]) return MOON[k];
      const c0 = document.createElement("canvas");
      c0.width = c0.height = 80;
      const c = c0.getContext("2d"),
        R = full ? 34 : 20;
      c.fillStyle = "#eef2ff";
      c.beginPath();
      c.arc(40, 40, R, 0, 7);
      c.fill();
      if (full) {
        c.fillStyle = "rgba(150,165,200,.45)";
        for (const [a, b, r] of [
          [-10, -8, 7],
          [8, 6, 5],
          [-4, 12, 4],
          [14, -12, 4],
          [2, -2, 3],
        ]) {
          c.beginPath();
          c.arc(40 + a, 40 + b, r, 0, 7);
          c.fill();
        }
      } else {
        c.globalCompositeOperation = "destination-out";
        c.beginPath();
        c.arc(31, 37, R * 0.92, 0, 7);
        c.fill();
      }
      return (MOON[k] = c0);
    }
    function skyLabel() {
      const p = (partie.dayT % DAY_LENGTH) / DAY_LENGTH,
        [n0, n1, n2] = nightB();
      return p < n0
        ? "Jour"
        : p < n1
          ? "Crépuscule"
          : p < n2
            ? fullMoon()
              ? "Pleine lune"
              : "Nuit"
            : "Aube";
    }
    // Météo par périodes au hasard. La pluie devient neige aux glaces et cendres aux volcans.
    const WX_NAME = { clear: "", rain: "Pluie", storm: "Tempête", fog: "Brouillard", orage: "Orage" };

    const weatherBtn = document.getElementById("skyChip"),
      weatherPanel = document.getElementById("weatherPanel"),
      weatherClose = document.getElementById("weatherClose");
    weatherBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    weatherBtn.addEventListener("click", () => {
      weatherPanel.hidden = false;
      renderWeatherPanel();
      weatherClose.focus();
    });
    function closeWeather() {
      weatherPanel.hidden = true;
      weatherBtn.focus();
    }
    weatherClose.addEventListener("click", closeWeather);
    weatherPanel.addEventListener("click", (e) => {
      if (e.target === weatherPanel) closeWeather();
    });
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !weatherPanel.hidden) closeWeather();
    });
    let weatherPanelRefresh = 0;
    function weatherName(k) {
      return (
        { clear: "Mer calme", rain: "Pluie", fog: "Brouillard", storm: "Tempête", orage: "Orage" }[k] ||
        "Variable"
      );
    }
    function renderWeatherPanel() {
      if (weatherPanel.hidden) return;
      const wind = wxWindStrength(),
        next = weatherState.planned || weatherState.next;
      document.getElementById("weatherNow").textContent = weatherName(weatherState.cur);
      document.getElementById("weatherWind").textContent =
        wind < 0.08
          ? "Vent faible"
          : "Vent vers " + wxWindName() + " · " + (wind > 0.55 ? "fort" : wind > 0.22 ? "modéré" : "léger");
      document.getElementById("weatherNeedle").style.transform =
        "rotate(" + (weatherState.windA + Math.PI / 2) + "rad)";
      document.getElementById("weatherShelter").textContent =
        weatherShelter < 0.75
          ? "À l’abri du vent"
          : weatherShelter < 0.93
            ? "Partiellement abrité"
            : "Vent de pleine mer";
      document.getElementById("weatherNext").textContent = next
        ? "Tendance : " +
          weatherName(next) +
          " dans " +
          Math.max(1, Math.ceil(weatherState.timer)) +
          " s environ"
        : "Conditions " +
          (weatherState.cur === "clear" ? "stables" : "variables") +
          " · tendance prochainement";
      document.getElementById("weatherAlert").textContent =
        next === "storm" || next === "orage"
          ? "⚠ Risque de " + (next === "storm" ? "tempête" : "orage") + " : cherche un abri."
          : "";
    }
    function weatherApproach(dt) {
      if (weatherState.timer <= 45 && weatherState.timer > 0 && !weatherState.planned && !weatherState.next) {
        weatherState.planned = pickWeather();
        weatherState.warned = false;
      }
      if (
        !weatherState.warned &&
        weatherState.planned &&
        (weatherState.planned === "storm" || weatherState.planned === "orage") &&
        weatherState.timer <= 35
      ) {
        weatherState.warned = true;
        if (!foot.on && !partie.sinking) {
          toast.textContent = "⚠ Avis météo : " + weatherName(weatherState.planned) + " dans moins de 35 s";
          toast.style.color = "#ffe19a";
          biomeBannerT = Math.max(biomeBannerT, 3);
        }
      }
      weatherPanelRefresh -= dt;
      if (weatherPanelRefresh <= 0) {
        weatherPanelRefresh = 1;
        renderWeatherPanel();
      }
    }

    function pickWeather() {
      const dk3 = dangerK(boat.x, boat.y);
      if (Math.random() < dk3 * 0.35) return Math.random() < 0.5 ? "storm" : "orage";
      const r = Math.random(),
        s2 = season();
      if (s2 === 1)
        return r < 0.75 ? "clear" : r < 0.84 ? "rain" : r < 0.9 ? "fog" : r < 0.94 ? "storm" : "orage";
      if (s2 === 2)
        return r < 0.4 ? "clear" : r < 0.62 ? "rain" : r < 0.72 ? "fog" : r < 0.86 ? "storm" : "orage";
      return r < 0.6 ? "clear" : r < 0.733 ? "rain" : r < 0.837 ? "fog" : r < 0.918 ? "storm" : "orage";
    }

    function precipKind() {
      const b = biomeAt(boat.x, boat.y);
      return b === 2 || (b === 1 && season() === 3) ? "snow" : b === 3 ? "ash" : "rain";
    }
    function wxLabel() {
      if (weatherState.cur === "clear" || weatherState.k < 0.3) return "";
      if (weatherState.cur === "orage") return "Orage";
      if (weatherState.cur === "rain" || weatherState.cur === "storm") {
        const pk = precipKind();
        const base = pk === "snow" ? "Neige" : pk === "ash" ? "Cendres" : "Pluie";
        return weatherState.cur === "storm" ? "Tempête" : base;
      }
      return WX_NAME[weatherState.cur];
    }
    const skyChip = document.getElementById("skyChip");
    let skyTxt = "";
    const drops2 = [];
    function updateSky(dt) {
      partie.dayT += dt;
      if (biomeAt(boat.x, boat.y) === 5) {
        if (weatherState.cur !== "orage" && weatherState.next !== "orage") {
          weatherState.next = "orage";
          weatherState.k = Math.min(weatherState.k, 0.6);
        } else if (weatherState.cur === "orage") weatherState.timer = Math.max(weatherState.timer, 20);
      } // Orage permanent dans l'archipel des tempêtes
      weatherState.timer -= dt;
      weatherApproach(dt);
      if (weatherState.timer <= 0 && !weatherState.next) {
        weatherState.next = weatherState.planned || pickWeather();
        weatherState.planned = null;
        weatherState.warned = false;
        if (weatherState.next === weatherState.cur) {
          weatherState.next = null;
          weatherState.timer = 60 + Math.random() * 90;
        }
      }
      if (weatherState.next) {
        weatherState.k -= dt / 8;
        if (weatherState.k <= 0) {
          weatherState.k = 0;
          weatherState.cur = weatherState.next;
          weatherState.next = null;
          weatherState.planned = null;
          weatherState.warned = false;
          weatherState.timer = 90 + Math.random() * 90;
          weatherState.windA = Math.random() * 7;
        }
      } else if (weatherState.cur !== "clear") weatherState.k = Math.min(1, weatherState.k + dt / 8);
      weatherState.windA += dt * 0.02;
      if (weatherState.cur === "orage" && weatherState.k > 0.6) {
        weatherState.boltT -= dt;
        if (weatherState.boltT <= 0) {
          weatherState.boltT = 4 + Math.random() * 5;
          weatherState.flashT = 0.5;
          eshots.push({
            k: "boltfx",
            x: boat.x + (Math.random() - 0.5) * W * 0.8,
            y: boat.y + (Math.random() - 0.5) * H * 0.7,
            life: 0.28,
            seed: Math.random() * 99,
          });
          if (audioCtx) {
            setTimeout(
              () => {
                noise(1.4, 0.22, 300);
                tone(60, 1, "sine", 0.08, 0, -20);
              },
              400 + Math.random() * 700,
            );
          }
        }
      }
      if (weatherState.flashT > 0) weatherState.flashT -= dt;
      // pluie, neige, cendres : particules à l'écran
      const wet = isWet() ? weatherState.k : 0,
        pk = precipKind();
      const rate =
        wet *
        (weatherState.cur === "storm" ? 260 : weatherState.cur === "orage" ? 200 : pk === "rain" ? 140 : 70);
      for (let n = Math.floor(rate * dt + Math.random()); n > 0; n--)
        drops2.push({
          x: Math.random() * (W + 200) - 100,
          y: -20,
          v: pk === "rain" ? 520 + Math.random() * 200 : 60 + Math.random() * 50,
          dx: pk === "rain" ? (weatherState.cur === "storm" ? -160 : -60) : (Math.random() - 0.5) * 30,
          life: pk === "rain" ? 4 : 16,
          pk,
        });
      for (let i = drops2.length - 1; i >= 0; i--) {
        const d = drops2[i];
        d.y += d.v * dt;
        d.x += d.dx * dt + (d.pk !== "rain" ? Math.sin(gameTime * 2 + i) * 12 * dt : 0);
        d.life -= dt;
        if (d.y > H + 20 || d.life <= 0) drops2.splice(i, 1);
      }
      if (wet > 0.2 && Math.random() < dt * 20 * wet) {
        const P = foot.on ? foot : boat;
        ripples.push({
          x: P.x + (Math.random() - 0.5) * W,
          y: P.y + (Math.random() - 0.5) * H,
          r: 2,
          life: 0.6,
          max: 10,
        });
      }
      updateLensRain(dt, isWet() && precipKind() === "rain" ? weatherState.k : 0);
      const phase = skyLabel(),
        seasonIndex = season(),
        tide = tideLabel(),
        weather = wxLabel();
      const details =
        SEASON_NAME[seasonIndex] +
        " · " +
        tide +
        (weather ? " · " + weather : "") +
        (wxWindStrength() > 0.1 ? " · Vent " + wxWindName() : "");
      const night = darkness() > 0.3;
      const weatherIcon = weather
        ? { rain: "rain", fog: "fog", storm: "storm", orage: "storm" }[weatherState.cur] || "cloud"
        : night
          ? "moon"
          : "sun";
      const txt = phase + "|" + details + "|" + night + "|" + weatherIcon;
      if (txt !== skyTxt) {
        skyTxt = txt;
        skyChip.classList.toggle("nuit", night);
        document.getElementById("boardSkyUse").setAttribute("href", "#board-" + weatherIcon);
        document
          .getElementById("boardTideUse")
          .setAttribute(
            "href",
            tide === "Marée basse" || tide.endsWith("↓") ? "#board-tide-down" : "#board-tide-up",
          );
        document.getElementById("skyPhase").textContent = phase;
        document.getElementById("skyDetails").textContent = details;
        document.getElementById("skyPhaseShort").textContent =
          phase + " · " + ["Print.", "Été", "Aut.", "Hiver"][seasonIndex];
        document.getElementById("skyTideShort").textContent = tide.replace(/ [↑↓]$/, "");
        skyChip.title = phase + " · " + details;
        skyChip.setAttribute("aria-label", skyChip.title);
      }
    }
    function drawSky(ox, oy, z) {
      const dk = darkness(),
        wet = isWet() ? weatherState.k : 0;
      // assombrissement : nuit + mauvais temps
      const grey = wet * (weatherState.cur === "storm" ? 0.19 : weatherState.cur === "orage" ? 0.24 : 0.1);
      if (grey > 0.01) {
        ctx.fillStyle = `rgba(30,40,55,${grey})`;
        ctx.fillRect(0, 0, W, H);
      }
      // Coucher de soleil orange et rose, aube rose et dorée, lumière dorée en fin de journée
      const p = (partie.dayT % DAY_LENGTH) / DAY_LENGTH;
      const nb = nightB(),
        cl = 1 - wet * 0.7,
        dusk = Math.min(1, 1.25 * Math.max(0, 1 - Math.abs(p - (nb[0] + 0.015)) / 0.095)) * cl,
        dawn = Math.min(1, 1.25 * Math.max(0, 1 - Math.abs(p - (nb[2] + (1 - nb[2]) * 0.8)) / 0.075)) * cl,
        gold = Math.max(0, 1 - Math.abs(p - (nb[0] - 0.06)) / 0.06) * cl;
      if (gold > 0.01) {
        ctx.fillStyle = `rgba(255,200,110,${0.1 * gold})`;
        ctx.fillRect(0, 0, W, H);
      }
      if (dusk > 0.01) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, `rgba(255,120,50,${0.5 * dusk})`);
        g.addColorStop(0.55, `rgba(245,95,105,${0.26 * dusk})`);
        g.addColorStop(1, `rgba(130,70,150,${0.24 * dusk})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      if (dawn > 0.01) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, `rgba(255,160,195,${0.44 * dawn})`);
        g.addColorStop(0.6, `rgba(255,190,120,${0.22 * dawn})`);
        g.addColorStop(1, `rgba(170,190,240,${0.12 * dawn})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      if (dk > 0.01) {
        const X = boatScr.x,
          Y = boatScr.y;
        // près du port : la nuit s'écarte de l'île pour qu'elle reste nette
        const hk = Math.max(0, Math.min(1, 1 - (Math.hypot(boat.x - HOME.x, boat.y - HOME.y) - 350) / 500)),
          hX = (HOME.x + HOME.r * 0.3 + ox) * z,
          hY = (HOME.y + oy) * z;
        if (hk > 0) {
          ctx.fillStyle = `rgba(12,22,55,${REGLAGES.soirees.nuitPortIle * dk * hk})`;
          ctx.fillRect(0, 0, W, H);
        }
        const hublot = partie.outfit.head === "r:casque-scaphandrier" ? 1.35 : 1;
        vignette(
          X + (hX - X) * hk * 0.65,
          Y + (hY - Y) * hk * 0.65,
          (82 * hublot + 140 * hk) * z,
          (315 * hublot + 190 * hk) * z,
          "12,20,49",
          0.44 * dk * (1 - 0.28 * hk),
        );
        const lg = ctx.createRadialGradient(X, Y, 2, X, Y, 60 * z);
        lg.addColorStop(0, `rgba(255,210,120,${0.28 * dk})`);
        lg.addColorStop(1, "rgba(255,210,120,0)");
        ctx.fillStyle = lg;
        ctx.fillRect(X - 70 * z, Y - 70 * z, 140 * z, 140 * z);
        // lueurs plus visibles la nuit
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const glow = (x, y, r, c, a) => {
          const X2 = (x + ox) * z,
            Y2 = (y + oy) * z,
            rr = r * z;
          if (X2 < -rr || X2 > W + rr || Y2 < -rr || Y2 > H + rr) return;
          ctx.globalAlpha = a * dk;
          ctx.drawImage(glowSprite(c), X2 - rr, Y2 - rr, rr * 2, rr * 2);
          ctx.globalAlpha = 1;
        };
        for (const o of VENTS) glow(o.x, o.y, o.r * 2, "255,110,40", 0.55);
        // lumières du port pré-dessinées une seule fois (une seule image au lieu d'une dizaine de halos)
        {
          const L = portLights(),
            X2 = (L.x0 + ox) * z,
            Y2 = (L.y0 + oy) * z,
            S2 = L.size * z;
          if (Math.hypot(boat.x - HOME.x, boat.y - HOME.y) < 1300) {
            ctx.globalAlpha = dk * (0.9 + 0.1 * campFlick);
            ctx.drawImage(L.cv, X2, Y2, S2, S2);
            ctx.globalAlpha = 1;
            if (FIRE.t > 0) {
              glow(CAMP.x, CAMP.y, 240, "255,140,60", 0.14 * dk * (0.9 + 0.1 * campFlick));
              glow(CAMP.x, CAMP.y, 80 * campFlick, "255,170,80", 0.45 * (0.15 + 0.85 * dk));
            }
          }
        }

        for (const is of islands) if (is.b === 3) glow(is.x, is.y, is.r * 0.7, "255,120,40", 0.45);
        for (const sp of serpents) {
          if (sp.type === 3) for (const g of sp.segs) glow(g.x, g.y, 26, "255,110,40", 0.35);
          if (sp.type === 10) glow(sp.segs[0].x, sp.segs[0].y, 30, "255,120,40", 0.5);
          if (sp.type === PIRATE) glow(sp.segs[0].x, sp.segs[0].y, 90, "90,255,170", 0.45 * (sp.fade ?? 1));
          if (sp.type === 0) glow(sp.segs[0].x, sp.segs[0].y, 40, "120,255,220", 0.45);
          if (sp.type === LEVIATHAN)
            for (let k = 0; k < sp.segs.length; k += 3)
              glow(sp.segs[k].x, sp.segs[k].y, 50, "190,210,255", 0.16 * (sp.fade ?? 1));
          if (sp.type === MANTA) glow(sp.segs[0].x, sp.segs[0].y, 70, "140,210,255", 0.35 * (sp.fade ?? 1));
        }
        for (const o of orbs) glow(o.x, o.y, 30, "111,195,255", 0.6);
        for (const c of chests) glow(c.x, c.y, 44, RARITY[c.r].c, 0.5);
        for (const f of shadowsF) {
          const S0 = SPECIES[f.sp];
          if (!S0.glow) continue;
          if (S0.night) {
            const pu = 0.6 + 0.4 * Math.sin(gameTime * 2.4 + f.ph);
            if (S0.moon) glow(f.x, f.y, 110, "220,235,255", 0.7 * pu);
            glow(f.x, f.y, 46, hexRGB(S0.glow), 0.85 * pu);
            glow(f.x, f.y, 18, "255,255,255", 0.35 * pu);
            if (Math.random() < 0.04)
              effects.push({
                x: f.x + (Math.random() - 0.5) * 20,
                y: f.y + (Math.random() - 0.5) * 14,
                vx: 0,
                vy: -8,
                life: 0.7,
                c: hexRGB(S0.glow),
                r: 1.6,
              });
          } else glow(f.x, f.y, 28, "200,230,255", 0.5);
        }
        for (const rk of ROCKS) if (rk.alive && rk.tier === 3) glow(rk.px, rk.py, 60, "170,120,255", 0.45);
        // soirées : étoiles et lune sur l'eau, torches, étincelles, lucioles (js/17d-soirees.js)
        soireesLumieres(glow, ox, oy, z, dk);
        ctx.restore();
      }
      // brouillard météo
      if (weatherState.cur === "fog" && weatherState.k > 0.01)
        vignette(
          boatScr.x,
          boatScr.y,
          Math.min(W, H) * 0.34,
          Math.min(W, H) * 0.96,
          "215,222,228",
          0.34 * weatherState.k,
        );
      // précipitations
      if ((weatherState.cur === "fog" && weatherState.k > 0.05) || dawn > 0.3) {
        const fk = Math.max(weatherState.cur === "fog" ? weatherState.k : 0, dawn * 0.45);
        ctx.save();
        ctx.globalAlpha = 0.12 * fk;
        for (let i = 0; i < 7; i++) {
          const x = ((i * 197 + gameTime * (10 + i * 4)) % (W + 360)) - 180,
            y = (i * 137 + Math.sin(gameTime * 0.2 + i) * 20) % H;
          ctx.drawImage(softDot("232,238,240"), x - 150, y - 60, 300, 120);
        }
        ctx.restore();
      } // Brume qui dérive
      if (isWet() && weatherState.k > 0.2 && precipKind() === "rain") {
        ctx.save();
        ctx.fillStyle = "rgba(235,245,255,.7)";
        for (let i = 0; i < Math.round(14 * weatherState.k); i++) {
          const x = (Math.sin(i * 91.7 + Math.floor(gameTime * 6) * 13.1) * 0.5 + 0.5) * W,
            y = (Math.sin(i * 47.3 + Math.floor(gameTime * 6) * 7.7) * 0.5 + 0.5) * H;
          ctx.beginPath();
          ctx.ellipse(x, y, 2.4, 1, 0, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      } // éclaboussures
      for (const d of drops2) {
        if (d.pk === "rain") {
          ctx.strokeStyle = "rgba(225,238,255,.62)";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + d.dx * 0.04, d.y + 18);
          ctx.stroke();
        } else {
          ctx.fillStyle = d.pk === "snow" ? "rgba(255,255,255,.9)" : "rgba(90,85,85,.75)";
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.pk === "snow" ? 2.2 : 1.8, 0, 7);
          ctx.fill();
        }
      }
      {
        const dk = darkness();
        if (dk > 0.3 && !(weatherState.cur === "fog" && weatherState.k > 0.5)) {
          const a0 = ((dk - 0.3) / 0.7) * (1 - (isWet() ? weatherState.k * 0.8 : 0));
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const mx = W * 0.78,
            FM = fullMoon(),
            mR = FM ? 34 : 20,
            my = FM ? -4 : -2;
          const mg = ctx.createRadialGradient(mx, -10, 2, mx, -10, FM ? 150 : 90);
          mg.addColorStop(0, `rgba(220,230,255,${(FM ? 0.45 : 0.25) * a0})`);
          mg.addColorStop(1, "rgba(220,230,255,0)");
          ctx.fillStyle = mg;
          ctx.fillRect(mx - 150, -150, 300, 310);
          ctx.globalAlpha = Math.min(1, a0 * 1.4);
          ctx.drawImage(moonSprite(FM), mx - 40, my - 40, 80, 80);
          ctx.globalAlpha = 1;
          for (let i = 0; i < 46; i++) {
            const yy = (i / 46) * H,
              hh = hash(i, 3.7),
              xx = mx - (mx - W * 0.5) * (yy / H) + Math.sin(gameTime * 1.8 + i * 1.7) * 10 * (yy / H + 0.3),
              ww = (6 + hh * 22) * (0.4 + yy / H) * (FM ? 1.5 : 1),
              al = a0 * (FM ? 0.42 : 0.28) * (0.55 + 0.45 * Math.sin(gameTime * 2.4 + i * 2.3));
            if (coastDist(xx / z - ox, yy / z - oy) < 4) continue; // Le reflet de la lune reste sur l'eau
            ctx.fillStyle = `rgba(225,232,255,${al})`;
            ctx.beginPath();
            ctx.ellipse(xx, yy, ww, 1.4 + (yy / H) * 1.2, 0, 0, 7);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      if (weatherState.flashT > 0) {
        const f = weatherState.flashT,
          fl = f > 0.4 ? 1 : f > 0.32 ? 0.15 : f > 0.24 ? 0.85 : f > 0.12 ? 0.2 : 0.5;
        ctx.fillStyle = `rgba(235,240,255,${Math.min(0.75, f * 1.5 * fl)})`;
        ctx.fillRect(0, 0, W, H);
      }
      drawLensRain();
    }

    // ================= CARTE (brouillard d'exploration) =================

    const terrain = document.createElement("canvas");
    terrain.width = terrain.height = 384;
    {
      const N = 384,
        c = terrain.getContext("2d"),
        img = c.createImageData(N, N),
        U = WORLD / N;
      const SEA = [
          [146, 186, 184],
          [150, 172, 134],
          [176, 196, 204],
          [156, 146, 144],
          [143, 214, 204],
          [125, 140, 152],
          [180, 188, 194],
          [60, 70, 96],
        ],
        LAND = [
          [214, 188, 134],
          [118, 138, 88],
          [236, 234, 224],
          [104, 88, 82],
          [240, 170, 180],
          [96, 104, 92],
          [150, 150, 140],
          [70, 64, 90],
        ],
        INK = [70, 50, 30];
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const x = (i + 0.5) * U,
            y = (j + 0.5) * U,
            b = biomeAt(x, y),
            cd = coastDist(x, y),
            o = (j * N + i) * 4;
          let col;
          if (cd < 0) col = LAND[b].slice();
          else {
            col = SEA[b].map((v) => v);
            if (cd < 140) col = col.map((v) => Math.round(v + (245 - v) * 0.28 * (1 - cd / 140)));
            if (isDeep(x, y)) col = col.map((v) => Math.round(v * 0.86));
          }
          if (Math.abs(cd) < U * 0.85) col = INK.slice();
          else if (cd > 0 && Math.abs(cd - 80) < U * 0.5 && (i + j) % 3 === 0)
            col = col.map((v, k) => Math.round(v * 0.6 + INK[k] * 0.4));
          else if (cd > 0 && Math.abs(cd - 170) < U * 0.5 && (i * 7 + j) % 5 === 0)
            col = col.map((v, k) => Math.round(v * 0.75 + INK[k] * 0.25));
          const n = (Math.sin(i * 12.9898 + j * 78.233) * 43758.5) % 1;
          const nz = (n < 0 ? n + 1 : n) * 10 - 5;
          img.data[o] = Math.max(0, Math.min(255, col[0] + nz));
          img.data[o + 1] = Math.max(0, Math.min(255, col[1] + nz));
          img.data[o + 2] = Math.max(0, Math.min(255, col[2] + nz * 0.8));
          img.data[o + 3] = 255;
        }
      c.putImageData(img, 0, 0);
    }
    // Texture de parchemin (taches, vieillissement)
    const PARCH = (() => {
      const c0 = document.createElement("canvas");
      c0.width = c0.height = 320;
      const c = c0.getContext("2d");
      let sd = 11;
      const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 70; i++) {
        const x = rr() * 320,
          y = rr() * 320,
          r = 10 + rr() * 50,
          g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(120,80,30,${0.03 + rr() * 0.05})`);
        g.addColorStop(1, "rgba(120,80,30,0)");
        c.fillStyle = g;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      const v = c.createRadialGradient(160, 160, 90, 160, 160, 230);
      v.addColorStop(0, "rgba(90,55,20,0)");
      v.addColorStop(1, "rgba(90,55,20,.38)");
      c.fillStyle = v;
      c.fillRect(0, 0, 320, 320);
      return c0;
    })();

    const fogCv = document.createElement("canvas");
    fogCv.width = fogCv.height = FOG_N;

    function rebuildFog() {
      const c = fogCv.getContext("2d"),
        img = c.createImageData(FOG_N, FOG_N);
      for (let k = 0; k < fogOfWar.length; k++) {
        const o = k * 4;
        img.data[o] = 231;
        img.data[o + 1] = 214;
        img.data[o + 2] = 172;
        img.data[o + 3] = fogOfWar[k] ? 0 : 255;
      }
      c.putImageData(img, 0, 0);
      fogDirty = false;
    }
    function drawMap(cv, big) {
      const c = cv.getContext("2d"),
        S = cv.width;
      c.imageSmoothingEnabled = true;
      const V = big ? WORLD : 2400,
        x0 = big ? 0 : Math.max(0, Math.min(WORLD - V, boat.x - V / 2)),
        y0 = big ? 0 : Math.max(0, Math.min(WORLD - V, boat.y - V / 2)),
        k = S / V;
      const P = (x, y) => [(x - x0) * k, (y - y0) * k];
      c.fillStyle = "#e7d6ac";
      c.fillRect(0, 0, S, S);
      const tS = terrain.width / WORLD;
      c.drawImage(terrain, x0 * tS, y0 * tS, V * tS, V * tS, 0, 0, S, S);
      if (partie.krakenSeen) {
        const [kx, ky] = P(KRAKEN.x, KRAKEN.y),
          kr = KRAKEN.R * k;
        c.fillStyle = "rgba(60,30,40,.25)";
        c.beginPath();
        c.arc(kx, ky, kr, 0, 7);
        c.fill();
        c.strokeStyle = "#8a2a1a";
        c.lineWidth = big ? 2 : 1.5;
        c.setLineDash([5, 4]);
        c.beginPath();
        c.arc(kx, ky, kr, 0, 7);
        c.stroke();
        c.setLineDash([]);
        if (big) {
          c.fillStyle = "#6a1a10";
          c.font = "italic bold 15px Georgia, serif";
          c.textAlign = "center";
          c.fillText("Ici vit le kraken", kx, ky + 5);
        }
      }
      if (big) {
        const [hx, hy] = P(HOME.x, HOME.y);
        c.save();
        c.setLineDash([6, 6]);
        c.lineWidth = 1.5;
        c.font = "bold 11px Georgia, serif";
        c.textAlign = "center";
        for (let i = 1; i < 5; i++) {
          const R0 = (HOME.r + [SAFE_COAST, MEDIUM_SEA, PREDATOR_SEA, LEGEND_SEA][i - 1]) * k;
          c.strokeStyle = [
            "",
            "rgba(120,110,60,.5)",
            "rgba(150,100,40,.55)",
            "rgba(170,70,30,.6)",
            "rgba(170,30,20,.65)",
          ][i];
          c.beginPath();
          c.arc(hx, hy, R0, 0, 7);
          c.stroke();
          c.fillStyle = c.strokeStyle;
          c.fillText(DANGER_NAME[i + 1], hx, hy - R0 + 13);
        }
        c.restore();
      }
      if (fogDirty) rebuildFog();
      const fS = FOG_N / WORLD;
      c.save();
      c.filter = big ? "blur(5px)" : "blur(3px)";
      c.drawImage(fogCv, x0 * fS, y0 * fS, V * fS, V * fS, 0, 0, S, S);
      c.drawImage(fogCv, x0 * fS, y0 * fS, V * fS, V * fS, 0, 0, S, S);
      c.restore();
      // vieillissement du parchemin
      c.globalAlpha = 0.9;
      c.drawImage(PARCH, 0, 0, S, S);
      c.globalAlpha = 1;
      // île de référence
      const [hx, hy] = P(DOCK.x, DOCK.y),
        m = big ? 1 : 1.6;
      c.fillStyle = "#9a2a1a";
      c.strokeStyle = "#4a1a0a";
      c.lineWidth = 1.2 * m;
      c.beginPath();
      c.moveTo(hx, hy - 6 * m);
      c.lineTo(hx + 5 * m, hy);
      c.lineTo(hx, hy + 6 * m);
      c.lineTo(hx - 5 * m, hy);
      c.closePath();
      c.fill();
      c.stroke();
      if (big) {
        c.fillStyle = "#4a2a10";
        c.font = "italic bold 15px Georgia, serif";
        c.textAlign = "left";
        c.fillText("Ton île", hx + 10, hy + 5);
      }
      const station = craftStation?.point();
      if (station) {
        const [x, y] = P(station.x, station.y);
        c.save();
        c.fillStyle = "#fad88e";
        c.strokeStyle = "#714821";
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x, y, 6, 0, 7);
        c.fill();
        c.stroke();
        if (big) {
          c.fillStyle = "#4a2a10";
          c.font = "bold 11px Georgia, serif";
          c.textAlign = "center";
          c.fillText(craftStation.name, x, y - 11);
        }
        c.restore();
      }
      {
        const seen = new Set();
        for (const k2 in PLACE) {
          const Q = PLACE[k2],
            is2 = islands.find((q) => Math.hypot(Q.x - q.x, Q.y - q.y) < q.r * 1.2);
          if (!is2 || is2.home || seen.has(is2)) continue;
          seen.add(is2);
          const [px, py] = P(is2.x, is2.y);
          if (px < -10 || py < -10 || px > S + 10 || py > S + 10) continue;
          c.fillStyle = "#efe4c8";
          c.strokeStyle = "#4a2a10";
          c.lineWidth = 1.3 * m;
          c.beginPath();
          c.moveTo(px, py - 7 * m);
          c.lineTo(px + 6.5 * m, py + 4 * m);
          c.lineTo(px - 6.5 * m, py + 4 * m);
          c.closePath();
          c.fill();
          c.stroke();
          c.fillStyle = "#4a2a10";
          c.beginPath();
          c.moveTo(px, py - 1 * m);
          c.lineTo(px + 2.2 * m, py + 4 * m);
          c.lineTo(px - 2.2 * m, py + 4 * m);
          c.fill();
          if (big) {
            c.font = "italic bold 13px Georgia, serif";
            c.textAlign = "left";
            c.fillText("Ton camp", px + 10, py + 5);
          }
        }
      }
      for (const L of BOSS.lairs) {
        const fi = Math.floor(L.x / FOG_C),
          fj = Math.floor(L.y / FOG_C);
        if (!fogOfWar[fj * FOG_N + fi]) continue;
        const [lx, ly] = P(L.x, L.y);
        if (lx < -10 || ly < -10 || lx > S + 10 || ly > S + 10) continue;
        c.save();
        c.font = (big ? "900 18px" : "900 13px") + " Nunito,system-ui,sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = BOSS.done[L.b] ? "rgba(90,70,40,.5)" : "#7a1a10";
        c.fillText("☠", lx, ly);
        c.restore();
      }
      lmInit();
      for (const l of landmarks.list) {
        if (!landmarks.found[l.id]) continue;
        const [lx, ly] = P(l.x, l.y);
        if (lx < -10 || ly < -10 || lx > S + 10 || ly > S + 10) continue;
        const m2 = big ? 1 : 1.5;
        c.save();
        c.translate(lx, ly);
        c.fillStyle = "#f4e2a8";
        c.strokeStyle = "#5a3a12";
        c.lineWidth = 1.2 * m2;
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            rr = (i % 2 ? 2.6 : 6.2) * m2;
          c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
        if (big) {
          c.font = "italic bold 17px Georgia, serif";
          c.textAlign = lx > S - 110 ? "right" : "left";
          const tx = lx > S - 110 ? lx - 9 : lx + 9;
          c.lineWidth = 3;
          c.strokeStyle = "rgba(231,214,172,.9)";
          c.strokeText(l.name, tx, ly + 4);
          c.fillStyle = "#4a2a10";
          c.fillText(l.name, tx, ly + 4);
        }
      }
      {
        const mf = shadowsF.find((f) => f.moon);
        if (mf) {
          const [mx, my] = P(mf.x, mf.y),
            r = big ? 9 : 13;
          c.fillStyle = "#f4f8ff";
          c.strokeStyle = "#4a5a7a";
          c.lineWidth = big ? 2 : 3;
          c.beginPath();
          c.arc(mx, my, r, 0, 7);
          c.fill();
          c.stroke();
          c.fillStyle = "#e7d6ac";
          c.beginPath();
          c.arc(mx + r * 0.45, my - r * 0.25, r * 0.8, 0, 7);
          c.fill();
          if (big) {
            c.fillStyle = "#2a3a5a";
            c.font = "italic bold 14px Georgia, serif";
            c.textAlign = "left";
            c.fillText("Saumon de lune", mx + 14, my + 5);
          }
        }
      }
      if (partie.islandEvent) {
        const [ex, ey] = P(partie.islandEvent.wx, partie.islandEvent.wy),
          r = big ? 11 : 16;
        c.save();
        c.translate(ex, ey);
        c.fillStyle = "#ffd23f";
        c.strokeStyle = "#6a3a10";
        c.lineWidth = big ? 2 : 3;
        c.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 - Math.PI / 2,
            rr = k % 2 ? r * 0.45 : r;
          c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
        if (big) {
          c.fillStyle = "#4a2a10";
          c.font = "italic bold 14px Georgia, serif";
          c.textAlign = "left";
          c.fillText(
            { naufrages: "Naufragés", camp: "Pirates", marchand: "Marchand rare", epave: "Épave" }[
              partie.islandEvent.type
            ],
            ex + 14,
            ey + 5,
          );
        }
      }
      if (partie.RUMOR && partie.RUMOR.told && !partie.RUMOR.done) {
        const [rx, ry] = P(partie.RUMOR.x, partie.RUMOR.y),
          r = big ? 10 : 15;
        c.fillStyle = "#fff3c8";
        c.strokeStyle = "#8a5a12";
        c.lineWidth = big ? 2 : 3;
        c.beginPath();
        c.arc(rx, ry, r, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = "#8a5a12";
        c.font = `900 ${big ? 14 : 20}px Nunito, system-ui, sans-serif`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("?", rx, ry + 1);
        if (big) {
          c.fillStyle = "#4a2a10";
          c.font = "italic bold 14px Georgia, serif";
          c.textAlign = "left";
          c.fillText(
            { gold: "Poisson doré", wanted: "Monstre recherché", lost: "Trésor perdu" }[partie.RUMOR.k],
            rx + 14,
            ry + 5,
          );
        }
      }
      if (partie.wreckMarked && STARTER_WRECK) {
        const [wx, wy] = P(STARTER_WRECK.x, STARTER_WRECK.y);
        if (wx >= 0 && wy >= 0 && wx <= S && wy <= S) {
          c.save();
          c.translate(wx, wy);
          c.fillStyle = "#277471";
          c.strokeStyle = "#f8e3b6";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(-7, -9);
          c.lineTo(0, -16);
          c.lineTo(7, -9);
          c.closePath();
          c.fill();
          c.stroke();
          if (big) {
            c.font = "bold 14px Georgia,serif";
            c.textAlign = "left";
            c.lineWidth = 3;
            c.strokeText("Première épave", 11, -5);
            c.fillStyle = "#26392d";
            c.fillText("Première épave", 11, -5);
          }
          c.restore();
        }
      }
      if (partie.mistMarked && mistWreck) {
        const [x, y] = P(mistWreck.x, mistWreck.y);
        if (x >= 0 && y >= 0 && x <= S && y <= S) {
          c.save();
          c.translate(x, y);
          c.fillStyle = "#435e63";
          c.strokeStyle = "#ffe0a5";
          c.lineWidth = 2;
          c.beginPath();
          c.arc(0, 0, 6, 0, 7);
          c.fill();
          c.stroke();
          if (big) {
            c.font = "bold 13px Georgia,serif";
            c.textAlign = x > S - 120 ? "right" : "left";
            c.fillText("Épave des brumes", x > S - 120 ? -10 : 10, 4);
          }
          c.restore();
        }
      }
      for (const [index, B] of visibleWatchSchools().entries()) {
        let [x, y] = P(B.x, B.y);
        if (x < 10 || x > S - 10 || y < 10 || y > S - 10) continue;
        const radius = big ? 9 : 6;
        if (big && Math.hypot(boat.x - B.x, boat.y - B.y) * k < 25) {
          x += 13;
          y -= 16;
        }
        c.save();
        c.translate(x, y);
        iconOval(c, 0, 0, radius, radius, watchSchoolReady(B) ? "#215a5e" : "#536f73", 0, "#fff0bd");
        if (big) {
          c.font = "bold 11px Nunito,system-ui,sans-serif";
          c.fillStyle = "#fff4d1";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText(String(index + 1), 0, 0.5);
        } else iconOval(c, 0, 0, 1.7, 1.7, "#fff3c3");
        c.restore();
      }
      // bateau
      const [bx, by] = P(boat.x, boat.y),
        sz = big ? 11 : 14;
      c.save();
      c.translate(bx, by);
      c.rotate(boat.a);
      c.fillStyle = "#fff6e0";
      c.strokeStyle = "#9a2a1a";
      c.lineWidth = big ? 2.5 : 3;
      c.beginPath();
      c.moveTo(sz, 0);
      c.lineTo(-sz * 0.7, -sz * 0.6);
      c.lineTo(-sz * 0.4, 0);
      c.lineTo(-sz * 0.7, sz * 0.6);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
      // cadre
      c.strokeStyle = "#5a3e22";
      c.lineWidth = big ? 3 : 4;
      c.strokeRect(big ? 4 : 2, big ? 4 : 2, S - (big ? 8 : 4), S - (big ? 8 : 4));
      if (big) {
        c.lineWidth = 1;
        c.strokeRect(10, 10, S - 20, S - 20);
        compassRose(c, S - 92, S - 92, 62);
        const pct = Math.round((fogOfWar.reduce((a, v) => a + v, 0) / fogOfWar.length) * 100);
        document.getElementById("mapPct").textContent = pct + " % des mers explorées";
      }
    }
    let miniT = 0;
    function updateMap(dt) {
      revealAround(boat.x, boat.y);
      const P = wreckAccessPoint();
      if (!partie.wreckSighted && P && Math.hypot(boat.x - P.x, boat.y - P.y) < 480) {
        partie.wreckSighted = true;
        saveGame();
      }
      if (dt > 0 && !partie.sinking && !partie.mistSeen && nearBiomeSite(mistWreck, boat.x, boat.y, 235)) {
        partie.mistSeen = true;
        saveGame();
      }
      if (
        dt > 0 &&
        !partie.sinking &&
        nearBiomeSite(mistWreck, boat.x, boat.y, 470) &&
        gameTime - mistBellAt > 11
      ) {
        mistBellAt = gameTime;
        if (audioCtx) {
          const gain = 0.025 + 0.065 * (1 - Math.hypot(boat.x - mistWreck.x, boat.y - mistWreck.y) / 470);
          tone(440, 0.8, "sine", gain);
          tone(661, 0.9, "sine", gain * 0.4, 0.12);
        }
        if (!partie.mistSeen) {
          toast.textContent = "Une cloche résonne dans la brume";
          toast.style.color = "#f7e4b4";
          biomeBannerT = 2.5;
        }
      }
      miniT -= dt;
      if (miniT <= 0) {
        miniT = 0.25;
        drawMap(document.getElementById("miniCv"), false);
      }
    }

    mistBookmark.addEventListener("click", () => {
      if (!partie.mistSeen) return;
      partie.mistMarked = !partie.mistMarked;
      showWreckBookmark(false);
      saveGame();
      drawMap(document.getElementById("bigCv"), true);
    });

    wreckBookmark.addEventListener("click", () => {
      if (!partie.wreckSighted) return;
      partie.wreckMarked = !partie.wreckMarked;
      showWreckBookmark(false);
      saveGame();
      drawMap(document.getElementById("bigCv"), true);
    });
    document.getElementById("miniBtn").addEventListener("pointerdown", (e) => e.stopPropagation());
    document.getElementById("miniBtn").addEventListener("click", () => {
      mapTab(false);
      drawMap(document.getElementById("bigCv"), true);
      bigEl.hidden = false;
      paused = true;
      touch = null;
    });
    document.getElementById("mapClose").addEventListener("click", () => {
      bigEl.hidden = true;
      paused = false;
    });

    document.getElementById("tabMap").addEventListener("click", () => mapTab(false));
    document.getElementById("tabLog").addEventListener("click", () => mapTab(true));

    bigEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    function fogToStr() {
      let o = "";
      for (let i = 0; i < fogOfWar.length; i += 6) {
        let v = 0;
        for (let b = 0; b < 6; b++) v |= (fogOfWar[i + b] || 0) << b;
        o += String.fromCharCode(48 + v);
      }
      return o;
    }
    function fogFromStr(str) {
      fogOfWar = new Uint8Array(FOG_N * FOG_N);
      for (let i = 0; i < str.length; i++) {
        const v = str.charCodeAt(i) - 48;
        for (let b = 0; b < 6; b++) {
          const k = i * 6 + b;
          if (k < fogOfWar.length) fogOfWar[k] = (v >> b) & 1;
        }
      }
      fogDirty = true;
    }

    // Ce que cette partie montre au reste du jeu
    return {
      shadowsF,
      schools,
      SEA_LIFE_LIMITS,
      updateLife,
      draw,
      restoreVoyage,
      SEA202,
      updateSea202,
      drawSea202,
      WX_NAME,
      updateSky,
      PARCH,
      updateMap,
      fogToStr,
      fogFromStr,
    };
  })();
});