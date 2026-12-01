function merBurnDamage(target, dt, gameTime) {
      if (!(target.burnUntil > gameTime)) {
        target.burnRate = 0;
        return 0;
      }
      return target.burnRate * dt;
    }