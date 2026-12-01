

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ===== Contenu : Créatures des îles =====
  // Ce fichier ne contient que des données. Voir GUIDE.md pour ajouter un élément.

  // ===== Créatures des îles =====
  // Une espèce par mer. Paisibles le jour (sauf si on les frappe ou si on s'approche trop), agressives la nuit.
  // Sur chaque île (sauf la tienne, qui n'en a que la nuit) : 2 à 3 créatures + un « alpha » qui garde une cache.
  // On sélectionne une créature d'un toucher, l'arme du personnage attaque toute seule (comme sur le bateau).
  const ICDEF = [
    { k: "crab", name: "Crabe de cocotier", hp: 6, dmg: 8, sp: 30, r: 10 },
    { k: "monitor", name: "Varan de mangrove", hp: 7, dmg: 9, sp: 44, r: 11, beh: "lunge" },
    { k: "fox", name: "Renard des glaces", hp: 4, dmg: 6, sp: 68, r: 9, beh: "hitrun" },
    { k: "lizard", name: "Lézard de braise", hp: 6, dmg: 7, sp: 38, r: 9, beh: "spit" },
    { k: "hermit", name: "Bernard-l’ermite corail", hp: 8, dmg: 6, sp: 24, r: 10, beh: "hide" },
    { k: "gull", name: "Mouette-tempête", hp: 4, dmg: 6, sp: 78, r: 9, beh: "dive", fly: true },
    { k: "wisp", name: "Feu follet", hp: 5, dmg: 7, sp: 44, r: 8, beh: "blink", fly: true },
    { k: "lantern", name: "Crabe-lanterne", hp: 9, dmg: 9, sp: 30, r: 11, beh: "dazzle" },
  ];
  // Île maudite (2.6.261) : des squelettes qui se relèvent une fois
  const IC_SQUELETTE = { k: "squelette", name: "Squelette maudit", hp: 8, dmg: 8, sp: 40, r: 9 };
});