const CRAFT_SOURCES = {
      "r:planche": {
        key: "scierie",
        name: "Scierie",
        point: () => (buildings.scierie.built ? bldPos("scierie") : null),
        recipe: "scierie",
      },
      "r:lingot": {
        key: "four",
        name: "Four en pierre",
        point: () => (oven.built ? ovenPosition() : null),
        recipe: "four",
      },
      "r:oeuf": {
        key: "poule",
        name: "Poulailler",
        point: () => (buildings.poule.built ? bldPos("poule") : null),
        recipe: "poule",
      },
      "r:miel": {
        key: "ruche",
        name: "Ruche",
        point: () => (buildings.ruche.built ? bldPos("ruche") : null),
        recipe: "ruche",
      },
      "r:poissec": {
        key: "sechoir",
        name: "Séchoir à poissons",
        point: () => (buildings.sechoir.built ? bldPos("sechoir") : null),
        recipe: "sechoir",
      },
    };