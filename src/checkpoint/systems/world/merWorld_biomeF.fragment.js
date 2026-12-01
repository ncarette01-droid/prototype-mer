function merWorld_biomeF(x, y, HOME, BIOME_R) {
    const d = Math.hypot(x - HOME.x, y - HOME.y),
      T = 260;
    let f = 0;
    for (let i = 0; i < BIOME_R.length; i++) {
      f += Math.max(0, Math.min(1, (d - BIOME_R[i] + T) / (2 * T)));
    }
    return f;
  }