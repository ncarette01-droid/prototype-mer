function merNav_wxWindStrength(weatherState) {
    if (weatherState.cur === "storm") return weatherState.k * 0.9;
    if (weatherState.cur === "orage") return weatherState.k * 0.65;
    if (weatherState.cur === "rain") return weatherState.k * 0.25;
    return 0;
  }