

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ===== Contenu : Équipement : armes et objets portés, flèches, appâts, cannes, accessoires, outils =====
  // Ce fichier ne contient que des données. Voir GUIDE.md pour ajouter un élément.

  // Améliorations à embranchement du bateau : au niveau 3 de chaque pièce, on choisit une voie (définitif).
  // Les chiffres se lisent dans js/04-combat.js (hpMax, sailK, cRange…), js/02-decor-iles.js (virage),
  // js/07-cale-marin.js (cale, prix du poisson).
  const VOIES = {
    coque: {
      blindee: {
        nom: "Coque blindée",
        effet: "+25 % de solidité, 6 % plus lente.",
        solidite: 1.25,
        vitesse: 0.94,
      },
      legere: { nom: "Coque légère", effet: "+10 % de vitesse.", vitesse: 1.1 },
    },
    voile: {
      largue: { nom: "Voile de grand largue", effet: "+12 % de vitesse en ligne droite.", vitesse: 1.12 },
      agile: { nom: "Voile agile", effet: "Vire 35 % plus serré.", virage: 1.35 },
    },
    canon: {
      long: { nom: "Canon long", effet: "+25 % de portée.", portee: 1.25 },
      mitraille: {
        nom: "Canon à mitraille",
        effet: "3 boulets en éventail (55 % des dégâts chacun), portée −20 %.",
        portee: 0.8,
        boulets: 3,
        degatsParBoulet: 0.55,
      },
    },
    cale: {
      soute: { nom: "Grande soute", effet: "Une rangée de cases en plus dans la cale.", rangee: 1 },
      vivier: { nom: "Cale-vivier", effet: "Les poissons se vendent 15 % plus cher.", prixPoisson: 1.15 },
    },
  };
  