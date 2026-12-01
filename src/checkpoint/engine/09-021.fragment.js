
function dangerK(x, y){return merWorld_dangerK(x, y, HOME, FAR);}
  function seaMonsterTier(d) {
    return d < SAFE_COAST ? -1 : d < MEDIUM_SEA ? 0 : d < PREDATOR_SEA ? 1 : d < LEGEND_SEA ? 2 : 3;
  }
  function seaEncounterDelay(d) {
    return 32 - 22 * Math.min(1, Math.max(0, (d - SAFE_COAST) / (LEGEND_SEA - SAFE_COAST)));
  }
  function dangerLvl(x, y) {
    return encounterTier(x, y) + 2;
  }
  const DANGER_NAME = ["", "Eaux sûres", "Eaux côtières", "Mer agitée", "Mer dangereuse", "Mer hostile"];
  