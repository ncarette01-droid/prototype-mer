function merNav_angDiff(a, b) {
      return ((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    }