function merNav_wxWindName(weatherState) {
    const a = ((weatherState.windA % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const rose = ["E", "SE", "S", "SO", "O", "NO", "N", "NE"];
    return rose[Math.round(a / (Math.PI / 4)) % 8];
  }