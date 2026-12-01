function merNav_wxShelterFactor(x, y, DOCK, weatherState, islands, radiusAt) {
    let protection = Math.max(0, 1 - Math.hypot(x - DOCK.x, y - DOCK.y) / 360) * 0.72;
    const vx = Math.cos(weatherState.windA),
      vy = Math.sin(weatherState.windA);
    for (const is of islands) {
      const dx = x - is.x,
        dy = y - is.y,
        d = Math.hypot(dx, dy);
      if (d > is.r + 260) continue;
      const coast = d - radiusAt(is, Math.atan2(dy, dx));
      if (coast > 230) continue;
      const lee = Math.max(0, (dx * vx + dy * vy) / (d || 1));
      protection = Math.max(protection, Math.max(0, 1 - Math.max(0, coast) / 230) * lee * 0.62);
    }
    return Math.max(0.28, 1 - protection);
  }