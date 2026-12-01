function merNav_wreckCurrentAt(x, y, wreckSchool, WRECK_STREAM) {
    if (!wreckSchool) return 0;
    const B = wreckSchool,
      dx = x - B.x,
      dy = y - B.y,
      along = -(dx * B.ux + dy * B.uy),
      across = Math.abs(dx * B.uy - dy * B.ux);
    if (along < 8 || along > WRECK_STREAM || across >= 60) return 0;
    return 10 * Math.sin((Math.PI * along) / WRECK_STREAM) * (1 - across / 60);
  }