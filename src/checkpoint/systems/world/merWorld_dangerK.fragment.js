function merWorld_dangerK(x, y, HOME, FAR) {
    return Math.min(1, Math.hypot(x - HOME.x, y - HOME.y) / FAR);
  }