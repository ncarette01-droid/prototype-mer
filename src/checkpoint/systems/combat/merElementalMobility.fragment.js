function merElementalMobility(target, gameTime) {
      return target.boundUntil > gameTime ? 0 : target.chillUntil > gameTime ? 0.55 : 1;
    }