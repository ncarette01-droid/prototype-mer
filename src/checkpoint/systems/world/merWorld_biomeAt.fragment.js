function merWorld_biomeAt(x, y, HOME, BIOME_R) {
    const d = Math.hypot(x - HOME.x, y - HOME.y);
    for (let i = 0; i < BIOME_R.length; i++) if (d < BIOME_R[i]) return i;
    return BIOME_R.length;
  }