function merCreateSaveCodec(context){
function validSave(d) {
    if (!d || typeof d !== "object" || Array.isArray(d) || ![1, 2].includes(d.v)) return false;
    for (const k of context.SAVE_FIELDS)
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
        Object.keys(context.TOOLS).some(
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
        Object.keys(d.fieldBenches).length > context.islands.length)
    )
      return false;
    if (
      d.uprootedBushes !== undefined &&
      (!Array.isArray(d.uprootedBushes) ||
        d.uprootedBushes.length !== context.WILD_BUSHES.length ||
        d.uprootedBushes.some((x) => typeof x !== "boolean"))
    )
      return false;
    if (
      d.wildBerries !== undefined &&
      (!Array.isArray(d.wildBerries) ||
        d.wildBerries.length !== context.WILD_BUSHES.length ||
        d.wildBerries.some((v) => !Number.isFinite(v) || v < 0 || v > 1e10))
    )
      return false;
    if (
      d.relics !== undefined &&
      (!d.relics ||
        !Array.isArray(d.relics.found) ||
        d.relics.found.length > Object.values(context.MAGIC_GEAR).filter((g) => g.relic).length ||
        d.relics.found.some((id) => !context.MAGIC_GEAR[id]?.relic) ||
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
return {validSave,readSave};
}