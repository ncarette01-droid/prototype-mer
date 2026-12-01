function merNavalDamageFactor(s, x, y, REEF_CRAB, angDiff) {
      if (s.type !== REEF_CRAB) return 1;
      const h = s.segs[0],
        facing = s.naval?.phase === "warn" ? s.naval.a : s.h;
      return Math.abs(angDiff(Math.atan2(y - h.y, x - h.x), facing)) < 1.05 ? 0.22 : 1;
    }