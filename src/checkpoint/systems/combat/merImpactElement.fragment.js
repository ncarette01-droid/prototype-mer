function merImpactElement(target, element, damage, small, gameTime) {
      if (element === "storm") target.sparkUntil = gameTime + 0.32;
      if (element === "ice") target.chillUntil = gameTime + 2.3;
      if (element === "bind" && small) target.boundUntil = gameTime + 1.2;
      if (element === "fire") {
        target.burnUntil = gameTime + 3;
        target.burnRate = Math.max(target.burnRate || 0, damage * 0.18);
      }
    }