

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= OMBRES ET BANCS DE POISSONS =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  const WRECK_STOCK = 5,
    WRECK_STREAM = 285;
  const wreckSchool = (() => {
    if (!STARTER_WRECK) return null;
    const I = STARTER_WRECK,
      a0 = Math.atan2(HOME.y - I.y, HOME.x - I.x),
      sp = SPECIES.findIndex((S) => S.name === "Bar argenté");
    if (sp < 0) return null;
    for (const da of [0, 0.32, -0.32, 0.68, -0.68, 1.1, -1.1]) {
      const a = a0 + da,
        ux = -Math.cos(a),
        uy = -Math.sin(a),
        d = radiusAt(I, a) + 180,
        x = I.x - ux * d,
        y = I.y - uy * d;
      if (
        [0, 100, 200, WRECK_STREAM].every(
          (n) => freeWater(x - ux * n, y - uy * n) && coastDist(x - ux * n, y - uy * n) > 80,
        )
      )
        return {
          x,
          y,
          ux,
          uy,
          sp,
          stock: WRECK_STOCK,
          max: WRECK_STOCK,
          day: -1,
          life: Infinity,
          ph: 1.9,
          wreck: true,
        };
    }
    return null;
  })();
  const wreckMastSchool = (() => {
    const P = wreckAccessPoint();
    if (!P) return null;
    const a = P.a,
      x = P.x + Math.cos(a) * 105,
      y = P.y + Math.sin(a) * 105;
    const sp = SPECIES.findIndex((S) => S.name === "Thon des courants");
    return sp >= 0 && freeWater(x, y)
      ? {
          x,
          y,
          sp,
          stock: 3,
          max: 3,
          day: -1,
          life: Infinity,
          ph: 3.2,
          wreck: true,
          site: "mast",
          label: "Au large du mât",
          schedule: "Marée haute",
        }
      : null;
  })();
  const biomeSchools = [
    {
      point: polarWatch,
      site: "polar",
      label: "Au large du poste",
      species: "Flétan polaire",
      distance: 20,
      schedule: "Hiver et printemps",
    },
    {
      point: reefCove,
      site: "reef",
      label: "Récif des Deux Dents",
      species: "Murex lumineux",
      distance: 21,
      schedule: "Marée montante",
    },
    {
      point: mangrovePass,
      site: "mangrove",
      label: "Berge des palétuviers",
      species: "Crabe des palétuviers",
      distance: -37,
      schedule: "Marée basse",
    },
  ].flatMap(({ point, site, label, species, distance, schedule }) => {
    if (!point) return [];
    const x = point.x + Math.cos(point.a) * distance,
      y = point.y + Math.sin(point.a) * distance;
    const sp = SPECIES.findIndex((S) => S.name === species);
    return sp >= 0 && freeWater(x, y)
      ? [{ x, y, site, label, schedule, sp, stock: 3, max: 3, day: -1, life: Infinity, ph: 2.4, wreck: true }]
      : [];
  });
  