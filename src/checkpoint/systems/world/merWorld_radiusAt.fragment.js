function merWorld_radiusAt(is, a) {
    // Certains objets temporaires d'île ne possèdent pas de contour `pts`.
    // Utiliser leur rayon circulaire plutôt que faire échouer tout le démarrage.
    const fallback = is && Number.isFinite(is.r) && is.r > 0 ? is.r : 0;
    const pts = is && Array.isArray(is.pts) ? is.pts : null;
    if (!pts || pts.length < 2) return fallback;
    const n = pts.length;
    const angle = Number.isFinite(a) ? a : 0;
    const t = ((((angle / (Math.PI * 2)) % 1) + 1) % 1) * n;
    const i = Math.floor(t),
      f = t - i,
      s = f * f * (3 - 2 * f);
    const r0 = Number.isFinite(pts[i]) ? pts[i] : fallback;
    const r1 = Number.isFinite(pts[(i + 1) % n]) ? pts[(i + 1) % n] : fallback;
    return r0 * (1 - s) + r1 * s;
  }