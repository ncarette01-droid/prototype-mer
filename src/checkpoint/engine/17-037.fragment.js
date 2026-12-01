

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ===================== MINE À ÉTAGES (façon Stardew) =====================
  // La mine est isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Clés, accès profonds et boss des autres mines : partagés avec la sauvegarde

  const {
    mine,
    FOSSILS,
    PICKS,
    MT_TILE,
    mineRandom,
    MINES2,
    MINES2_ORDER,
    mineIsland,
    drawMineEntrances,
    openMine2Menu,
    mineLineOfSight,
    fillMineShape,
    mineEnter,
    MINE_OBJECTIVES,
    mineLoad,
    mineExit,
    breakMineRock,
    mineTap,
    mineUpdate,
    defeatMineEnemy,
    mineDraw,
    openMineMenu,
    dessinerSquelette,
    drawAnnonce,
    dessinerIle,
  } = (() => {
    const MINE_ZONES = [
      {
        name: "Galeries ruisselantes",
        floor: ["#5a4632", "#6a543c"],
        wall: ["#2e2218", "#4a3826", "#6e5a40"],
        rock: ["#7a746a", "#9a948a", "#57524a"],
        gem: "r:amethyste",
        gemC: ["#b07ae0", "#e0c0ff"],
        light: "255,200,130",
        mons: ["bat", "worm"],
      },
      {
        name: "Grottes de corail fossile",
        floor: ["#5a4a46", "#6a5650"],
        wall: ["#2a1e1e", "#4a3430", "#8a6a5c"],
        rock: ["#a08a7a", "#c0aa98", "#7a665a"],
        gem: "r:emeraude",
        gemC: ["#3ac87a", "#a8f0c8"],
        light: "255,200,180",
        mons: ["crab", "eel"],
      },
      {
        name: "Abysses volcaniques",
        floor: ["#4a2a22", "#5a3428"],
        wall: ["#1e100c", "#3a1e16", "#5a3024"],
        rock: ["#5a4a46", "#7a6a64", "#3e322e"],
        gem: "r:rubis",
        gemC: ["#e03a4a", "#ffb0b8"],
        light: "255,140,80",
        mons: ["beetle", "firebat"],
      },
    ];
    