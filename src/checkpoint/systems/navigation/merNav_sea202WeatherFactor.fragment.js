function merNav_sea202WeatherFactor(boat, weatherState, weatherShelter, HULL_HANDLING, boatParts) {
    if (!weatherState.k || weatherState.cur === "clear") return 1;
    const angle = Math.cos(boat.a - weatherState.windA),
      wet = weatherState.cur === "rain",
      rough = weatherState.cur === "storm" || weatherState.cur === "orage";
    // Vent arrière favorable, vent de face légèrement défavorable.
    const angleK = rough ? 0.085 : wet ? 0.035 : 0;
    const base = weatherState.cur === "storm" ? 0.96 : weatherState.cur === "orage" ? 0.975 : 1;
    return Math.max(
      0.86,
      Math.min(
        1.07,
        1 +
          (base + angle * angleK * weatherState.k - 1) *
            weatherShelter *
            (rough ? HULL_HANDLING[boatParts.coque - 1].wind : 1),
      ),
    );
  }