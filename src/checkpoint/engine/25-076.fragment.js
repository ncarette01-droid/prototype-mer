
function sea202WeatherFactor(){return merNav_sea202WeatherFactor(boat, weatherState, weatherShelter, HULL_HANDLING, boatParts);}
  // Vent commun : une seule direction et une seule force pour tout ce qui bouge au vent
  // (voile et pavillon du bateau, fanion du port, feuillages, herbes, bandana du héros…).
  // x, y : composantes à l'écran (vers où il souffle), f : force (brise de beau temps + météo).
  function ventCommun() {
    const f = REGLAGES.vent.brise + wxWindStrength();
    return { f, x: Math.cos(weatherState.windA) * f, y: Math.sin(weatherState.windA) * f };
  }
  