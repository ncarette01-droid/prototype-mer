

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= SAUVEGARDE AUTOMATIQUE =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  const SAVE_KEY = progressKey("mer-partie-241"),
    SAVE_BACKUP = SAVE_KEY + "-secours",
    SAVE_VERSION = 2;
  const SAVE_RESET = SAVE_KEY + "-nouveau";
  let resetting = false;
  const SAVE_FIELDS = [
    "level",
    "xp",
    "flevel",
    "fxpVal",
    "hp",
    "gold",
    "pt",
    "fire",
    "bs",
    "bf",
    "buff",
    "dayT",
    "carry",
    "lastCampRest",
  ];
  // Native save codec: validation and parsing only. No storage, DOM or gameplay mutation.
