

  // ===== ACCESSOIRES — 3 emplacements =====
  const ACCESSORIES = {
    bottes: {
      name: "Bottes de marin",
      eff: "+25 % de vitesse à pied et dans les mines",
      src: "Fabriquées à l’établi",
      craft: { g: 80, "r:ecaille": 6, "r:fer": 2 },
      at: "home",
    },
    boussole: {
      name: "Boussole",
      eff: "Une flèche montre le trésor, la bouteille ou l’île la plus proche",
      src: "Fabriquée à l’établi",
      craft: { g: 120, "r:fer": 3, "r:perle": 1 },
      at: "home",
    },
    chance: {
      name: "Amulette de chance",
      eff: "+15 % de chance de poissons rares",
      src: "Parfois dans les coffres de trésor (cartes)",
    },
    gants: {
      name: "Gants de mineur",
      eff: "Casse les rochers 1,5 fois plus vite",
      src: "Roi des spores (Champignonnière) ou forge",
      craft: { "r:lingot": 3, "r:spore": 3 },
      at: "forge",
    },
    givre: {
      name: "Amulette de givre",
      eff: "Protège de la chaleur des galeries de lave",
      src: "Colosse de cristal (Grotte de cristal) ou forge",
      craft: { "r:cristal": 4, "r:givre": 2 },
      at: "forge",
    },
    cape: {
      name: "Cape anti-encre",
      eff: "L’encre des poulpes ne te cache plus la vue",
      src: "Parfois en battant un Poulpe à encre",
    },
    bouclier: {
      name: "Bouclier de coque",
      eff: "-15 % de dégâts subis par le bateau",
      src: "Cœur du volcan (Galeries de lave) ou forge",
      craft: { "r:obsidienne": 4, "r:fer": 3 },
      at: "forge",
    },
    etoile: {
      name: "Amulette étoilée",
      eff: "+10 % d’or sur toutes les ventes",
      src: "Fabriquée au comptoir avec des éclats d’étoile (pluies d’étoiles)",
      craft: { g: 100, "r:eclat": 5, "r:perle": 1 },
      at: "home",
    },
    hamecon: {
      name: "Hameçon doré",
      eff: "Zone verte de pêche 20 % plus grande",
      src: "Gardien de pierre (Ruines englouties)",
    },
  };

  // L'établi, fabriqué puis amélioré par le joueur. Tout ce qui s'améliore passe par lui, payé en ressources.
  