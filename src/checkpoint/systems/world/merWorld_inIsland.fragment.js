function merWorld_inIsland(is, x, y, k, radiusAt) {
      return Math.hypot(x - is.x, y - is.y) < radiusAt(is, Math.atan2(y - is.y, x - is.x)) * (k || 0.9);
    }