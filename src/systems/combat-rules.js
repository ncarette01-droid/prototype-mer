// Native combat rules. Explicit clock, creature type and angle dependencies.
function merImpactElement(target, element, damage, small, gameTime) {
      if (element === "storm") target.sparkUntil = gameTime + 0.32;
      if (element === "ice") target.chillUntil = gameTime + 2.3;
      if (element === "bind" && small) target.boundUntil = gameTime + 1.2;
      if (element === "fire") {
        target.burnUntil = gameTime + 3;
        target.burnRate = Math.max(target.burnRate || 0, damage * 0.18);
      }
    }
function merElementalMobility(target, gameTime) {
      return target.boundUntil > gameTime ? 0 : target.chillUntil > gameTime ? 0.55 : 1;
    }
function merBurnDamage(target, dt, gameTime) {
      if (!(target.burnUntil > gameTime)) {
        target.burnRate = 0;
        return 0;
      }
      return target.burnRate * dt;
    }
function merNavalOpen(s) {
      return s.naval?.phase === "open";
    }
function merNavalDamageFactor(s, x, y, REEF_CRAB, angDiff) {
      if (s.type !== REEF_CRAB) return 1;
      const h = s.segs[0],
        facing = s.naval?.phase === "warn" ? s.naval.a : s.h;
      return Math.abs(angDiff(Math.atan2(y - h.y, x - h.x), facing)) < 1.05 ? 0.22 : 1;
    }
