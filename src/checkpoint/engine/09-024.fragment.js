
function biomeF(x, y){return merWorld_biomeF(x, y, HOME, BIOME_R);}
  // Pas d'île à cheval sur une frontière de biome : elle resterait dans l'eau d'une autre zone
  for (let i = islands.length - 1; i >= 0; i--) {
    const is = islands[i];
    if (is.home) continue;
    const d = Math.hypot(is.x - HOME.x, is.y - HOME.y);
    // (rayon d'origine, avant agrandissement : les mêmes îles restent ; la marge couvre encore la taille ×1,5)
    const r0 = is.r / REGLAGES.monde.tailleIles;
    if (BIOME_R.some((R0) => Math.abs(d - R0) < Math.max(r0 * 1.9 + 180, is.r + 60))) islands.splice(i, 1);
  }
  islands.forEach((is) => (is.b = is.home ? 0 : biomeAt(is.x, is.y)));
  // Carte de teinte de l'eau : transitions progressives entre biomes
  const TINT_C = 62.5,
    TINT_N = Math.ceil(WORLD / TINT_C),
    tintCv = document.createElement("canvas");
  tintCv.width = tintCv.height = TINT_N;
  {
    const c = tintCv.getContext("2d"),
      img = c.createImageData(TINT_N, TINT_N),
      SEA = [
        [24, 121, 172],
        [52, 86, 58],
        [70, 122, 150],
        [72, 71, 84],
        [40, 170, 178],
        [63, 82, 98],
        [107, 124, 132],
        [29, 46, 73],
      ];
    for (let j = 0; j < TINT_N; j++)
      for (let i = 0; i < TINT_N; i++) {
        const x = (i + 0.5) * TINT_C,
          y = (j + 0.5) * TINT_C,
          d = Math.hypot(x - HOME.x, y - HOME.y),
          T = 520;
        let f = 0;
        for (const R0 of BIOME_R) f += Math.max(0, Math.min(1, (d - R0 + T) / (2 * T)));
        f = Math.min(BIOME_COUNT - 1, f);
        const b0 = Math.floor(f),
          b1 = Math.min(BIOME_COUNT - 1, b0 + 1),
          k = f - b0,
          kk = k * k * (3 - 2 * k),
          o = (j * TINT_N + i) * 4;
        for (let q = 0; q < 3; q++) img.data[o + q] = Math.round(SEA[b0][q] * (1 - kk) + SEA[b1][q] * kk);
        img.data[o + 3] = 255;
      }
    c.putImageData(img, 0, 0);
  }
  // Types d'îles tropicales répartis à tour de rôle pour qu'on les croise tous
  {
    let li = 0;
    islands
      .filter((is) => is.b === 0 && !is.home)
      .forEach((is) => {
        if (li++ % 3 === 1) is.light = true;
      });
    let lg = 0;
    islands
      .filter((is) => is.b === 2)
      .forEach((is) => {
        if (lg++ % 2 === 0) is.light = true;
      });
  }
  {
    const KINDS = ["coco", "ruines", "epave", "roche"];
    let k = 0;
    islands
      .filter((is) => is.b === 0 && !is.home)
      .sort((a, b) => Math.hypot(a.x - HOME.x, a.y - HOME.y) - Math.hypot(b.x - HOME.x, b.y - HOME.y))
      .forEach((is) => {
        is.kind = KINDS[k++ % 4];
      });
    // 2.6.261 : une île maudite unique, dans la mer de la mangrove (la première mer n'a pas d'île libre).
    // On évite les îles qui ont déjà un rôle : celles à chenaux (une sur deux) et celle de la cabane (2e plus proche).
    const mangrove = islands.filter((is) => is.b === 1 && !is.home),
      parDistance = mangrove
        .slice()
        .sort((a, b) => Math.hypot(a.x - HOME.x, a.y - HOME.y) - Math.hypot(b.x - HOME.x, b.y - HOME.y)),
      cabane = parDistance[1];
    const maudite = parDistance.find((is) => is !== cabane && mangrove.indexOf(is) % 2 === 1);
    if (maudite) maudite.kind = "maudite";
  }
  const STARTER_WRECK = islands
    .filter((is) => is.kind === "epave")
    .reduce(
      (first, is) =>
        !first || homeCoastDistance(is.x, is.y) < homeCoastDistance(first.x, first.y) ? is : first,
      null,
    );
  const WRECK_SHELTER = 650;

  const WRECK_PATROL_RADIUS = 300;
  function wreckSandPath() {
    const P = wreckAccessPoint();
    if (!P) return null;
    const radius = radiusAt(STARTER_WRECK, P.a);
    const d = radius * 0.19 + 36;
    return { x: P.x + Math.cos(P.a) * d, y: P.y + Math.sin(P.a) * d, point: P };
  }
  const RAFT_MEMORIES = {
    plank: { name: "Planche de la première épave", site: STARTER_WRECK, found: false, mounted: false },
    rudder: { name: "Gouvernail de récupération", site: STARTER_WRECK, found: false, mounted: false },
    bell: {
      name: "Cloche des ruines",
      site: islands.find((is) => is.kind === "ruines"),
      found: false,
      mounted: false,
    },
  };
  function wreckAccessPoint() {
    const I = STARTER_WRECK;
    if (!I) return null;
    const a = Math.atan2(HOME.y - I.y, HOME.x - I.x),
      d = radiusAt(I, a) * 0.81;
    return { x: I.x + Math.cos(a) * d, y: I.y + Math.sin(a) * d, a };
  }
  function memoryTarget(is) {
    if (!is) return null;
    if (is === RAFT_MEMORIES.bell.site && !RAFT_MEMORIES.bell.found)
      return { k: "raftMemory", id: "bell", x: is.x, y: is.y };
    return null;
  }
  function memoryAtLowTide() {
    return tideLevel() <= -0.6;
  }
  function restoreRaftMemories(saved) {
    for (const [id, M] of Object.entries(RAFT_MEMORIES)) {
      M.found = saved?.[id]?.found === true;
      M.mounted = M.found && saved[id].mounted === true;
    }
    RAFT_MEMORIES.rudder.found ||= RAFT_MEMORIES.plank.found;
    partie.wreckSighted = RAFT_MEMORIES.plank.found || saved?.plank?.sighted === true;
    partie.wreckMarked = partie.wreckSighted && saved?.plank?.marked === true;
    if (STARTER_WRECK)
      STARTER_WRECK.guardBack = Number.isFinite(saved?.plank?.guardBack) ? saved.plank.guardBack : 0;
  }
  function collectRaftMemory(target) {
    const M = RAFT_MEMORIES[target.id];
    if (!foot.on || !M || foot.is !== M.site || Math.hypot(foot.x - target.x, foot.y - target.y) > 24)
      return false;
    if (target.id === "plank" && !memoryAtLowTide()) {
      popText(target.x, target.y - 16, "L’eau couvre la brèche · reviens à marée basse", "214,240,255");
      return false;
    }
    foot.x = target.x;
    foot.y = target.y;
    if (!claimRaftMemory(target.id)) return false;
    victory("SOUVENIR DE VOYAGE", M.name + " · à fixer au chantier naval");
    return true;
  }
  function claimRaftMemory(id) {
    const M = RAFT_MEMORIES[id];
    if (!M || M.found) return false;
    M.found = true;
    if (id === "plank") {
      partie.wreckSighted = true;
      RAFT_MEMORIES.rudder.found = true;
    }
    parrotTreasure();
    saveGame();
    return true;
  }
  function canMountRaftMemory() {
    if (mine.on || partie.sinking || fish.mode !== "idle") return false;
    return canUseShipyard();
  }
  function mountRaftMemory(id) {
    const M = RAFT_MEMORIES[id];
    if (!M?.found || !canMountRaftMemory()) return false;
    M.mounted = !M.mounted;
    if (id === "bell" && M.mounted && audioCtx) tone(920, 0.32, "triangle", 0.065);
    saveGame();
    return true;
  }
  function wreckShelterAt(x, y) {
    return (
      STARTER_WRECK && Math.hypot(x - STARTER_WRECK.x, y - STARTER_WRECK.y) < STARTER_WRECK.r + WRECK_SHELTER
    );
  }
  function encounterTier(x, y, distance = homeCoastDistance(x, y)) {
    const tier = seaMonsterTier(distance);
    return tier > 0 && wreckShelterAt(x, y) ? 0 : tier;
  }
  