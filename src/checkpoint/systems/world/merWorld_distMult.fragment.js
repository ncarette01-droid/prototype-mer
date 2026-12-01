function merWorld_distMult(x, y, HOME, FAR) {
    return 1 + 2 * Math.min(1, Math.hypot(x - HOME.x, y - HOME.y) / FAR);
  }