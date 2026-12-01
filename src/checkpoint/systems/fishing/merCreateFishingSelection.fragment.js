function merCreateFishingSelection(context){
    function spW(i) {
      const S = context.SPECIES[i];
      if (S.moon || (S.nightOnly && !context.isNight())) return 0;
      const fk = S.rar >= 2 || S.glow ? 1 + context.fear.v * 1.5 : 1;
      if (S.glow && context.auroreIci()) return spW0(i) * 2 * fk;
      return spW0(i) * fk;
    }
    function spW0(i) {
      const S = context.SPECIES[i];
      if (S.wxs === "rain" && !(context.isWet() && context.weatherState.k > 0.4)) return 0;
      if (S.wxs === "orage" && !(context.weatherState.cur === "orage" && context.weatherState.k > 0.4)) return 0;
      return context.RARITY[S.rar].w * (S.night ? (context.isNight() ? (S.nightOnly ? 1 : 3) : 0.35) : 1);
    }
    const FISH_ODDS = { open: [0.08, 0.025, 0.004], school: [0.1, 0.03, 0.005] };
    function fishingPool(zone, biome, featured = null) {
      const pool = [];
      for (let i = 0; i < context.SPECIES.length; i++) {
        const S = context.SPECIES[i],
          same = (S.b || 0) === biome;
        const habitatOK = same && (biome > 0 || S.zone === zone || S.rar < 2);
        if (!habitatOK && !S.anyB && !S.bs?.includes(biome) && i !== featured) continue;
        const weight =
          (spW(i) / context.RARITY[S.rar].w) *
          (S.zone !== "*" && S.zone !== zone ? 0.22 : 1) *
          (i === featured ? 5 : 1);
        if (weight > 0) pool.push({ id: i, tier: S.rar, weight });
      }
      return pool;
    }
    function fishingOdds(pool, school, luck = 1) {
      const base = school ? FISH_ODDS.school : FISH_ODDS.open;
      const factor = Math.max(1, Math.min(2, Number.isFinite(luck) ? luck : 1));
      return base.map((chance, i) => (pool.some((p) => p.tier === i + 2) ? chance * factor : 0));
    }
    function pickSpecies(
      zone,
      biome = 0,
      { school = false, featured = null, luck = 1, regular = false } = {},
    ) {
      const pool = fishingPool(zone, biome, featured);
      if (!pool.length) return 0;
      const odds = fishingOdds(pool, school, luck);
      let roll = Math.random(),
        tier = -1;
      for (let i = odds.length - 1; !regular && i >= 0; i--) {
        if (roll < odds[i]) {
          tier = i + 2;
          break;
        }
        roll -= odds[i];
      }
      const eligible = pool.filter((p) => (tier < 0 ? p.tier < 2 : p.tier === tier));
      const choices = eligible.length ? eligible : pool;
      const weight = (p) => p.weight * (p.tier === 0 ? 2 : 1);
      roll = Math.random() * choices.reduce((sum, p) => sum + weight(p), 0);
      for (const p of choices) {
        roll -= weight(p);
        if (roll <= 0) return p.id;
      }
      return choices[choices.length - 1].id;
    }

return {spW,spW0,fishingPool,fishingOdds,pickSpecies};
}