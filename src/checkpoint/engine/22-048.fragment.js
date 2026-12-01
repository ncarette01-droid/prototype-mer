

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ===== BÂTIMENTS PRODUCTEURS DE L'ÎLE (poulailler, ruche, séchoir, scierie) =====
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  let uprootMode = false;
  let craftCategory = "gear",
    craftStation = null;
  let placing = null;
  partie.visitedTripPlaces = new Set();

  let decoMode = false,
    decoSel = "dalle";

  const {
    BLD_ORDER,
    bldActifs,

    toolWear,
    fieldBenches,
    grantStarterTools,
    toolDisplayName,
    toolUsesText,
    toolCapacity,
    toolUsable,
    wearTool,
    nearCraftPoint,
    activeBench,
    lockedLabel,
    payCraft,
    markCraftStation,
    drawCraftStation,
    addCraftSources,
    openCraft,
    catalogRecipe,
    renderCraft,
    workbench,
    WORKBENCH_NAMES,
    PLACE,
    STOCK,
    PL_ORDER,
    PL_DEF,
    plDown,
    plMove,
    plUp,
    placeSync,
    stBend,
    uiIconOutline,
    stTrunk,
    stCanopy,
    drawSideTree,
    sideTreesPass,
    drawPlacing,
    castaway,
    drawCastaway,
    openCast,
    buildings,
    bldPos,
    bldTick,
    homeBase,
    canPay,
    bldCollect,
    openProduction,
    renderProduction,
    renderIsleLive,
    openIsle,
    isleBtnSync,
    drawBuildings,
    hutState,
    HUT_POS,
    HUT_LV,
    canSleep,
    openHut,
    ensureHutFooting,
    drawHut,
    campfireEvening,
    veilleeTick,
    drawVeillee,
    tripDiscover,
    tripTick,
    restoreTripJournal,
    invOnly,
    invTake,
    dayNo,
    demandIds,
    priceOf,
    demandTxt,
    sellHere,
    quickValue,
    quickSell,
    toggleLock,
    openTroc,
    harborProjects,
    PROJ_DEF,
    projCostTxt,
    projCanPay,
    applyYard,
    drawProjPlot,
    drawSpyglassHint,
    drawHomeArrow,
    updateNewFolk,
    drawNewFolk,
    talkers,
    NEWF_LINE,
    NEWF_ACT,
    openBuyer,

    accAvailable,
    accHas,
    grantAcc,
    accCanCraft,
    accCraft,
    accThumb,
    drawCompass,
    accShield,
    specialEvent,
    evt2Tick,
    goldCatchBonus,
    drawEvt2World,
    drawEvt2Screen,
    parrotBury,
    parrotBuriedTreasure,
    restoreParrot,
    DECO_DEF,
    decoTapWorld,
    decoEnd,
    drawDecos,
    lumieresNuit,
    drawHalosLumiere,
    secondaryWeapons,
    SEC_INFO,
    restoreSeaAbilities,
    secTick,
    drawSecWorld,
    abilityIcon,
    secUI,
    drawIconRect,
    iPort,
    isleHouse,
    isleWell,
    isleLight,
    isleYard,
    drawEtabliWorld,
    drawEtabli,
    drawIsleGrounds,
    drawIsle,
    drawFolk2,
    STORE,
    STORE_POS,
    OVEN_POS,
    storeSlots,
    storeTap,
    openFire,
    ovenPosition,
    ovenTap,
    eatDish,
    drawOven,
    drawPierStone,
    drawStore,
  } = (() => {
    const BLD_ORDER = ["poule", "ruche", "sechoir", "scierie"]; // ordre fixe : il sert aussi à la sauvegarde
    // bâtiments en jeu (sans ceux retirés pour l'instant, REGLAGES.batiments.desactives) ; les données des
    // bâtiments retirés restent dans la sauvegarde, ils sont seulement cachés
    const bldActifs = () => BLD_ORDER.filter((k) => !REGLAGES.batiments.desactives.includes(k));
    const STARTER_TOOLS = {
      axe: { uses: 8, name: "Hache ébréchée" },
      shovel: { uses: 3, name: "Pelle tordue" },
      pick: { uses: 10, name: "Pioche fissurée" },
    };
    const toolWear = { axe: -1, shovel: -1, pick: -1, faux: -1 },
      fieldBenches = {};
    function grantStarterTools() {
      for (const [kind, tool] of Object.entries(STARTER_TOOLS)) toolWear[kind] = tool.uses;
    }
    function toolDisplayName(kind) {
      const baseName = kind === "pick" ? PICKS[mine.pick].name : TOOLS[kind].name;
      const starter = STARTER_TOOLS[kind];
      return (kind !== "pick" || mine.pick === 0) && toolWear[kind] >= 0 && toolWear[kind] <= starter.uses
        ? starter.name
        : baseName;
    }
    function toolUsesText(wear) {
      if (wear === 0) return "À réparer";
      return wear === 1 ? "1 utilisation restante" : wear + " utilisations restantes";
    }

    function toolCapacity(k) {
      return TOOLS[k].uses + (k === "pick" ? mine.pick * 25 : 0);
    }
    function toolUsable(k) {
      return toolWear[k] > 0;
    }
    function wearTool(k) {
      toolWear[k]--;
      if (!toolWear[k]) popText(foot.x, foot.y - 22, TOOLS[k].name + " à réparer", "255,191,137");
      if (!toolWear[k]) saveGame();
    }
    function nearCraftPoint(P) {
      return !!(foot.on && !mine.on && P && Math.hypot(foot.x - P.x, foot.y - P.y) <= 90);
    }
    function activeBench() {
      return nearCraftPoint(PLACE.etabli) || nearCraftPoint(fieldBenches[islands.indexOf(foot.is)]);
    }
    function pierThumb(g) {
      g.fillStyle = "#81bab7";
      g.fillRect(3, 22, 40, 19);
      for (const x of [8, 20, 32])
        iconShape(
          g,
          [
            [x, 20],
            [x + 7, 20],
            [x + 8, 34],
            [x - 1, 34],
          ],
          "#989288",
          "#534e49",
        );
      for (let x = 5; x < 40; x += 5)
        iconShape(
          g,
          [
            [x, 12],
            [x + 5, 12],
            [x + 9, 23],
            [x + 4, 23],
          ],
          "#c38d50",
          "#6c4a2e",
        );
    }
    function campStoreThumb(g) {
      drawChestIcon(g, 23, 24, 1.28, 1);
    }
    function campUpgradeThumb(g) {
      drawCampfireIcon(g, 12, 33);
      iconShape(
        g,
        [
          [12, 21],
          [29, 10],
          [43, 20],
          [25, 27],
        ],
        "#ba9753",
        "#60432c",
      );
      g.strokeStyle = "#69442c";
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(25, 27);
      g.lineTo(25, 38);
      g.moveTo(40, 22);
      g.lineTo(40, 33);
      g.stroke();
    }
    function drawCampfireIcon(g, x, y) {
      iconOval(g, x, y, 8, 3, "#57453a");
      iconShape(
        g,
        [
          [x - 5, y - 1],
          [x - 5, y - 6],
          [x - 1, y - 11],
          [x + 1, y - 6],
          [x + 4, y - 8],
          [x + 5, y - 1],
        ],
        "#ed9145",
        "#894b2d",
      );
      iconOval(g, x, y - 3, 2, 2.8, "#ffda7f");
    }
    // Un bouton indisponible dit pourquoi (ce qui manque), avec un cadenas.
    function lockedLabel(label, need) {
      if (freePurchases()) return "🔒 " + label;
      const miss = Object.entries(need)
        .map(([id, n]) => {
          const have = id === "g" ? partie.gold : potHave(id);
          return have < n
            ? n -
                have +
                " " +
                (id === "g" ? "or" : id === "fish" ? "poisson" : RESOURCES[id].name.toLowerCase())
            : null;
        })
        .filter(Boolean);
      return miss.length
        ? "🔒 Il manque " + miss.slice(0, 2).join(", ") + (miss.length > 2 ? "…" : "")
        : "🔒 " + label;
    }
    function craftCost(need) {
      if (freePurchases()) return "Gratuit en bêta";
      return Object.entries(need)
        .map(([id, n]) => {
          const have = id === "g" ? partie.gold : potHave(id),
            name = id === "g" ? "or" : id === "fish" ? "poisson commun" : RESOURCES[id].name.toLowerCase();
          // (ce qui manque est déjà écrit sur le bouton : ici seulement « possédé / nécessaire »)
          return n + " " + name + " (" + have + "/" + n + ")";
        })
        .join(" · ");
    }
    function payCraft(need) {
      if (freePurchases()) return;
      for (const [id, n] of Object.entries(need)) removeRes(id, n);
    }
    function buildFieldBench() {
      if (!foot.on || mine.on || (!STOCK.etabli && !canPay(WORKBENCH_COSTS[0]))) return;
      const is = foot.is,
        index = islands.indexOf(is);
      if (!PLACE.etabli) {
        if (!STOCK.etabli) {
          payCraft(WORKBENCH_COSTS[0]);
          STOCK.etabli = true;
          saveGame();
        }
        plStart("etabli");
        return;
      }
      if (fieldBenches[index]) return;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6,
          x = Math.round(foot.x + Math.cos(a) * 36),
          y = Math.round(foot.y + Math.sin(a) * 36);
        if (
          !walkable(is, x, y) ||
          plValid("etabli", x, y) ||
          Math.hypot(x - PLACE.etabli.x, y - PLACE.etabli.y) < 70
        )
          continue;
        payCraft(WORKBENCH_COSTS[0]);
        fieldBenches[index] = { x, y };
        saveGame();
        renderCraft();
        return;
      }
      document.getElementById("shopTitle").textContent = "Établi · choisis un endroit dégagé";
    }
    const CRAFT_CATEGORIES = { gear: "Outils et armes", fish: "Pêche", build: "Constructions" };

    