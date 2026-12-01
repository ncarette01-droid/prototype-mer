

  // Les erreurs « ignorées » sont notées une fois dans le Journal des erreurs, au lieu de disparaître
  function softErr(e) {
    try {
      if (!e || !window.__merStarted) return;
      const m = "(ignorée) " + String((e && e.message) || e).slice(0, 200);
      const S = softErr.seen || (softErr.seen = new Set());
      if (S.has(m)) return;
      S.add(m);
      window.__merReport && window.__merReport(m);
    } catch (_) {}
  }
});