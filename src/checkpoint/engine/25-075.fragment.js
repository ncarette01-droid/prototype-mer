
function wreckCurrentAt(x, y){return merNav_wreckCurrentAt(x, y, wreckSchool, WRECK_STREAM);}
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
  