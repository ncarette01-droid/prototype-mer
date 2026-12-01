const BIOMES = {
      1: (R) => [
        ["barque", R.barques, 55, 0.55, 0.72, 1.4, 1.4],
        ["flaque", R.flaques, 36, 0.1, 0.7, 1.4, 1.6],
        ["paletuvier", R.paletuviers, 34, 0.12, 0.78, 1.3, 1.6],
        ["tronc", R.troncs, 32, 0.15, 0.74, 1.4, 1.5],
        ["herbes", R.herbes, 16, 0.08, 0.84, 1.2, 1.5],
      ],
      2: (R) => [
        ["archeGlace", R.arches, 60, 0.2, 0.6, 1.3, 1.3],
        ["pin", R.pins, 26, 0.1, 0.8, 1.6, 2],
        ["congere", R.congeres, 34, 0.1, 0.78, 1.8, 2.2],
        ["traces", R.traces, 30, 0.1, 0.75, 2, 2.4],
      ],
      4: (R) => [
        ["archeCorail", R.arches, 60, 0.2, 0.6, 1.3, 1.3],
        ["conque", R.conques, 44, 0.2, 0.7, 1.3, 1.5],
        ["bassin", R.bassins, 40, 0.1, 0.72, 1.4, 1.6],
        ["eventail", R.eventails, 22, 0.1, 0.8, 1.3, 1.6],
      ],
      6: (R) => [
        ["membrures", R.membrures, 56, 0.2, 0.65, 1.4, 1.4],
        ["mat", R.mats, 28, 0.15, 0.75, 1.2, 1.4],
        ["bouee", R.bouees, 26, 0.15, 0.78, 1.7, 2],
        ["arbreMort", R.arbresMorts, 22, 0.1, 0.8, 1.3, 1.6],
        ["brume", R.brumes, 10, 0.05, 0.8, 1.4, 1.8],
      ],
      3: (R) => [
        ["orgues", R.orgues, 30, 0.15, 0.75, 1.4, 1.7],
        ["dragonnier", R.dragonniers, 34, 0.12, 0.78, 1.8, 2.1],
        ["event", R.events, 26, 0.1, 0.8, 2.2, 2.5],
        ["coulee", R.coulees, 40, 0.1, 0.72, 2.3, 2.6],
      ],
      5: (R) => [
        ["paratonnerre", R.paratonnerres, 40, 0.1, 0.45, 1.8, 1.8],
        ["rocherBattu", R.rochers, 34, 0.3, 0.84, 2.1, 2.5],
        ["boisFlotte", R.boisFlottes, 40, 0.3, 0.84, 2.1, 2.4],
        ["flaquePluie", R.flaques, 36, 0.1, 0.75, 2.6, 2.9],
      ],
      home: (R) => [
        ["rocherMousse", R.rochers, 24, 0.7, 0.95, 0.8, 1],
        // sur l'herbe seulement (la plage commence vers 0,7 du rayon)
        ["heliconia", R.heliconias, 10, 0.15, 0.7, 0.8, 1],
        ["taro", R.taros, 10, 0.15, 0.7, 0.8, 1],
        ["nain", R.nains, 12, 0.15, 0.75, 0.9, 1.1],
      ],
      7: (R) => [
        ["champi", R.champignons, 34, 0.12, 0.76, 1.2, 1.5],
        ["cristaux", R.cristaux, 24, 0.1, 0.8, 1.4, 1.7],
        ["borne", R.bornes, 20, 0.1, 0.8, 1.7, 2],
        ["lichen", R.lichens, 26, 0.05, 0.8, 1.8, 2.2],
      ],
    };