

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ===== État de la partie =====
  // Tout ce que la sauvegarde enregistre et que plusieurs parties du jeu modifient est rangé ici,
  // dans un seul objet : partie.gold, partie.xp, partie.inventory…
  // Les valeurs ci-dessous sont celles d'une nouvelle partie. « calculé au démarrage » : la valeur de départ
  // est calculée dans le fichier indiqué, car elle dépend d'autres éléments du jeu.
  // Ajouter un champ ici ne suffit pas pour qu'il soit sauvegardé : il faut aussi l'ajouter dans saveGame() et loadGame()
  // (js/18-sauvegarde-demarrage.js).
  const partie = {
    // Épave du corsaire (Mer des brumes) : cloison brisée, trésor pris, Scaphandrier vaincu
    corsaire: { cloison: false, tresor: false, vaincu: false },
    // Voies choisies au niveau 3 des pièces du bateau (VOIES dans js/contenu/equipement.js)
    voies: { coque: null, voile: null, canon: null, cale: null },
    // Petites épaves dérivantes : quota du jour (js/08-cartes-defis-marche.js)
    epavesJour: { jour: -1, nb: 0, quota: 1 },
    // Base (écran, monde) — js/01-base.js
    betaGearEnabled: false,
    betaRodChoice: null,
    wreckSighted: false,
    wreckMarked: false,
    // Décor des îles — js/02-decor-iles.js
    barquePlan: false,
    mistMarked: false,
    mistSeen: false,
    // Mer et équipements — js/03-mer-equipements.js
    WEAPON: "canon",
    // Combat et bateau — js/04-combat.js
    outrigger: false,
    boatHp: 100,
    sinking: 0,
    xp: 0,
    level: 1,
    bseen: {},
    bkill: {},
    // Pêche — js/06-peche.js
    flog: {},
    fxpVal: 0,
    flevel: 1,
    // Sac, cale et équipement porté — js/07-cale-marin.js
    inventory: [],
    gold: 0,
    selectedArrow: "r:fleche",
    fieldGearOwned: undefined, // calculé au démarrage dans js/07-cale-marin.js
    deckBladeWear: undefined, // calculé au démarrage dans js/07-cale-marin.js
    whaleRescueStage: 0,
    whaleCorkRemoved: false,
    outfit: {},
    FIRSTS: {},
    // Cartes au trésor, défis, réputation — js/08-cartes-defis-marche.js
    tmap: null,
    legends: {},
    homeReputation: 0,
    daily: { day: "", list: [], bonus: 0 },
    // Mine — js/09-mine.js
    MKEYS: {},
    MDEEP2: {},
    MBOSS: {},
    // Île principale et feu de camp — js/10-ile-principale.js
    vStage: 1,
    islandEvent: null,
    carry: 0,
    baitSel: null,
    baitInit: false,
    // Aventurier — js/13-aventurier.js
    ODD_SEEN: [],
    // Bâtiments, voyages, troc, décoration — js/14-batiments.js
    currentTrip: null,
    lastTrip: null,
    visitedTripPlaces: undefined, // calculé au démarrage dans js/14-batiments.js
    LOCKS: {},
    barter: { day: -1, done: [] },
    ownedAccessories: {},
    equippedAccessories: [null, null, null],
    decorations: [],
    herbesFauchees: {}, // touffes d'herbes du feu fauchées : numéro → moment (partie.dayT), 2.6.252
    lastCampRest: -10000,
    campLevel: 0,
    // Monde vivant — js/15-monde-vivant.js
    RUMOR: null,
    // Boutique, cannes, déblocages — js/16-menus-boutique.js
    rodIdx: 0,
    unlocks: {},
    collectorStage: 0,
    forgeOpened: false,
    forgeMined: false,
    shoalDay: -1,
    // Jour, voyage, apparence — js/17-rendu-monde.js
    VOYAGE: undefined, // calculé au démarrage dans js/17-rendu-monde.js
    dayT: undefined, // calculé au démarrage dans js/17-rendu-monde.js
    beardSince: undefined, // calculé au démarrage dans js/17-rendu-monde.js
    hairSince: undefined, // calculé au démarrage dans js/17-rendu-monde.js
    hairShaved: false,
    krakenSeen: false,
    // Démarrage (origine du personnage) — js/18-sauvegarde-demarrage.js
    origin: null,
    originLook: null,
    originCustomUsed: false,
  };
});