const REGLAGES = {
    scaphandrier: {
      pv: 140, // points de vie du Scaphandrier enchaîné (épave du corsaire)
      ancre: 35, // dégâts de son ancre (toi à pied : 100 points de vie)
      armement: 0.85, // durée de l'ancre levée avant le coup, en secondes
      portee: 52, // distance couverte par le coup d'ancre, devant lui
      coup: 10, // dégâts de ton coup ; ×3 dans le dos (coquillage rose)
      dosMultiplicateur: 3,
      xp: 80,
      or: [300, 500],
      perlesNoires: 3,
      lingots: 2,
    },
    lumiere: {
      // La nuit, les créatures des îles fuient les zones éclairées et n'y attaquent pas. Rayons en pas.
      feuDeCamp: 160, // feu de camp allumé
      phare: 260, // phare construit
      decoration: 90, // torche ou lanterne posée en décoration
      lanterneCeinture: 70, // lanterne de ceinture équipée, autour du personnage
      aplatissement: 0.75, // la zone protégée est un ovale, comme le halo dessiné au sol (hauteur = rayon × 0,75)
    },
    peche: {
      predateurUnSur: 12, // un prédateur fonce sur la prise une fois sur 12 (au large comme près des côtes)
      remousMax: 2, // remous à la fois autour du bateau
      remousPrises: 3, // un remous se dissipe après 3 prises
    },
    vent: {
      brise: 0.25, // vent commun par beau temps (0 = aucun) ; la pluie et la tempête s'y ajoutent
    },
    vieDeLEau: {
      eclatsPoissons: 1, // reflets argentés au-dessus des bancs de poissons (0 = aucun, 2 = deux fois plus)
      empreintesSecondes: 6, // après avoir débarqué, on laisse des traces mouillées pendant 6 s
    },
    creaturesIles: {
      vuesDepuisLaMer: 450, // on voit les créatures d'une île depuis le bateau quand on est à moins de 450 pas de sa côte
    },
    merAPied: {
      // Pendant qu'on est à terre (sauf au port), un monstre marin vient parfois rôder près de la côte. Il n'attaque pas.
      rodeurToutesLesSecondes: 45, // en moyenne, un rôdeur toutes les 45 s
      rodeurDuree: 25, // il tourne autour de l'île pendant 25 s puis repart
    },
    soirees: {
      nuitPortIle: 0.6, // voile bleu de nuit près de l’île principale (0,17 puis 0,42 ; 0,60 depuis 2.6.293)
      etoilesDensite: 0.45, // part des cases de mer (64 pas) qui reflètent une étoile
      luneX: 0.72, // position de la colonne de lune sur l'écran (0 = gauche, 1 = droite)
      etincelles: 14, // étincelles qui montent du feu de camp
      luciolesParEssaim: 8,
    },
    decor: {
      // Décor des îles régionales, pour une île de taille moyenne (rayon 220 ; plus grande = plus de décor)
      mangrove: { paletuviers: 7, flaques: 3, troncs: 2, barques: 1, herbes: 20 },
      glacee: { pins: 8, arches: 1, congeres: 5, traces: 4 },
      recif: { eventails: 7, conques: 2, bassins: 3, arches: 1 },
      brumes: { mats: 3, membrures: 1, bouees: 3, arbresMorts: 6, brumes: 5 },
      abysses: { champignons: 5, cristaux: 6, bornes: 5, lichens: 6 },
      ilePrincipale: {
        arbreCentral: false, // flamboyant au centre (retiré en 2.6.247 : la clairière redevient naturelle)
        herbesClairiere: 6, // touffes d'herbes hautes dans la clairière sans arbre
        herbesRepousse: 1, // jours avant qu'une touffe fauchée repousse
        herbesFeu: 6, // touffes d'herbes hautes autour du feu, à faucher (2.6.252)
        herbesPlaine: 16,
        rochers: 4,
        taros: 7,
        heliconias: 4,
        palmiersJungle: 19,
        palmiersPlage: 29,
        palmiersBas: 12, // palmiers en plus dans la moitié du bas, pour équilibrer avec le haut
        nains: 8, // palmiers nains (décor de sous-bois)
        // part des arbres d'une autre espèce : penchés parmi ceux de la plage, éventails et bananiers dans la jungle
        especes: { penches: 0.3, eventails: 0.16, bananiers: 0.12 },
      },
      volcanique: { dragonniers: 5, events: 4, orgues: 3, coulees: 3 },
      tempetes: { boisFlottes: 4, rochers: 5, paratonnerres: 1, flaques: 4 },
      brumeMangroveAPied: 0.5, // la brume verte de la mangrove est 2 fois plus légère quand on est à pied
    },
    recolte: {
      arbreAncienUnSur: 12, // environ 1 arbre sur 12 est un arbre ancien (toujours au même endroit)
      arbreAncienTaille: 1.25, // un peu plus grand
      boisArbreAncien: 10, // bois donné par un arbre ancien adulte (arbre normal : 4)
      resineArbreAncien: 1,
      croissanceArbreAncienJours: 2, // une pousse plantée à sa place redevient un arbre ancien en 2 jours (arbre normal : 1)
      pierreBrillanteUnSur: 8, // sur les îles, 1 pierre au sol sur 8 brille
      pierresBrillante: 3, // pierres données par une pierre brillante
      amethysteUnSur: 4, // et 1 fois sur 4, une améthyste en plus
      surpriseUnSur: 12, // surprise en abattant un arbre adulte ou en cassant un rocher de pierre dans la mine
      epavesParJourMin: 1, // petites épaves dérivantes en mer, loin de l'île : 1 ou 2 par jour de jeu
      epavesParJourMax: 2,
      fouilleSecondes: 3,
      epaveBois: [4, 8], // butin d'une épave : bois (mini, maxi), fer (mini, maxi)
      epaveFer: [1, 2],
      epaveBonusUnSur: 5, // 1 fois sur 5 : une perle ou une carte au trésor en plus
    },
    combat: {
      // Morsures des monstres de rang « petit » (méduse, tortue-serpent, morse, crabe-volcan, poulpe, sangsue, albatros),
      // multipliées par cette valeur. Avant 2.6.211 : 1.
      morsurePetits: 0.7,
      // Pause entre deux morsures d'un même monstre, en secondes (seul / en groupe). Avant 2.6.211 : 1.2 et 1.6.
      pauseMorsure: 1.8,
      pauseMorsureGroupe: 2.4,
      // Points de vie de la coque à chaque niveau (1 à 5). Avant 2.6.211 : 100, 140, 190, 260, 380.
      coque: [130, 170, 220, 290, 410],
    },
    // 2.6.267 : combats à pied inspirés d'Archero
    archero: {
      annonce: 0.5, // durée (s) du trait ou du cercle rouge avant un saut, un piqué, une ruée ou un crachat
      annonceCharge: 0.55,
      annonceInvocation: 0.6, // cercles rouges avant que les serviteurs d'un boss surgissent (2.6.286) // la charge des scarabées et craqueleurs avait déjà ce temps d'élan
    },
    progression: {
      // Or de base d'un poisson selon sa rareté (commun, peu commun, rare, épique, légendaire).
      // Le prix final grandit avec le poids et la qualité de la prise. Avant 2.6.210 : 3, 8, 20, 50, 150.
      prixPoissons: [4, 10, 25, 63, 188],
      // Expérience de combat à gagner par niveau (niveau 1 → 2 : ×1, 2 → 3 : ×2…). Avant 2.6.210 : 42.
      xpCombatParNiveau: 30,
      // Coûts des améliorations du bateau (coque, canon, voile, cale), multipliés par ces valeurs. Avant 2.6.210 : tout à 1.
      ameliorationsBateau: {
        ecailles: 0.65,
        boisPierre: 0.7,
        mersLointaines: 0.75, // obsidienne, corail, fulgurite, perle noire, brume, résine, nacre, givre
      },
    },
    batiments: {
      desactives: ["poule", "ruche"], // retirés pour l'instant (pas encore aboutis) ; les remettre en les ôtant d'ici
    },
    monde: {
      tailleIles: 1.5, // rayon des îles des mers (1 = taille d'avant 2.6.244) ; l'île principale ne change pas
    },
    camera: {
      zoomAPied: 1.0, // caméra à pied sur les îles (1 = distance d'origine, plus grand = plus proche)
      zoomMine: 1.15, // caméra dans la mine
    },
    mine: {
      piecesMin: 2, // nombre de pièces par étage (hors donjons 1 à 5)
      piecesMax: 4,
      creaturesBase: 3, // créatures : base + 1 tous les « creaturesTousLes » étages, multiplié par « creaturesMultiplicateur »
      creaturesTousLes: 4,
      creaturesMultiplicateur: 1.34, // (2 avant la 2.6.253 : un tiers en moins, les pièces sont plus petites)
      donjonCreaturesEnPlus: [2, 2, 3, 3, 3], // créatures ajoutées aux donjons des étages 1 à 5
      glissement: 0.45, // secondes : glissement de l'écran d'une pièce à l'autre (2.6.255)
      // marche dans la mine (2.6.270) : la caméra y est plus proche (×1,87 contre ×1,29 à pied sur l'île) ;
      // à 0,69, le personnage avance au même rythme à l'écran que sur l'île. Avant 2.6.270 : 1.
      // Les créatures de la mine sont ralenties d'autant (2.6.271).
      vitesseMarche: 0.69,
      marcheMonstres: 0.75, // marche des créatures de la mine, en plus de vitesseMarche (2.6.277 ; avant : 1). Ruées, sauts et piqués non concernés
      decalageSortieHaut: 0.07, // part de l'écran dont la vue descend quand la pièce a une sortie en haut (2.6.279)
      // ce qui se collecte (rochers, filons, caisses, jarres, champignons) se distingue du décor (2.6.283)
      collecte: { contour: 0.55, eclat: 3.2, distance: 48 },
      entreeSombre: true, // entrée de la mine plus inquiétante sur l'île (2.6.295)
      obscuriteDebut: 0.6, // obscurité de la mine principale à l'étage 1 (avant 2.6.295 : 0,78 partout)
      obscuriteFond: 0.86, // obscurité atteinte en profondeur (étage 10 et plus)
      lisere: 0.55, // liseré de lumière autour des monstres de mine, opacité (0 = sans) (2.6.291)
      vitesseLucioles: 0.5, // vol des lucioles de la mine (2.6.276 : moitié moins vite ; avant : 1)
      sortieEchelle: true, // 2.6.274 : changer de pièce par une échelle (false = ouverture sombre en arche)
      tailleHeros: 1.1, // taille du personnage dans la mine (2.6.258 : ×1,5 ; 2.6.268 : ×1,1, même taille à l’écran que sur l’île)
      squeletteReleve: 2.5, // secondes à terre avant que le squelette se relève (2.6.259)
    },
    elite: {
      etageMin: 6, // une créature d'élite par étage à partir de cet étage
      pv: 2.5, // multiplicateur de points de vie
      degats: 1.5, // multiplicateur de dégâts
      orBase: 15, // or gagné : orBase + étage
    },
    eboulement: {
      etageMin: 4,
      intervalleMin: 35, // secondes entre deux éboulements (tirage entre min et max)
      intervalleMax: 55,
      alerte: 1.5, // secondes entre le cercle rouge et la chute
      rayon: 34,
      degats: 15,
    },
    nid: {
      etageMin: 7,
      tousLes: 3, // étages 7, 10, 13…
      creaturesMin: 5,
      creaturesMax: 7,
      orBase: 20, // or du coffre : orBase + orParEtage × étage
      orParEtage: 2,
      fer: 2,
      potions: 1,
    },
    // 2.6.266 : crypte de l'île maudite — coffre maudit (valeurs provisoires, à valider)
    crypte: {
      coffre: [
        ["r:relique", 3],
        ["r:emeraude", 2],
      ],
      or: 600,
      xp: 40,
    },
    salleSecrete: {
      tousLes: 3, // étages 8, 11, 14… (étage % tousLes === 2)
      orBase: 25,
      orParEtage: 2,
      fer: 2,
      gemmesMin: 1,
      gemmesMax: 2,
      chanceFossile: 0.15,
    },
    caisses: {
      nombreMin: 2,
      nombreMax: 4,
      chanceCharbon: 0.45, // tirage dans l'ordre : charbon, or, fer, soin
      chanceOr: 0.3,
      chanceFer: 0.15,
      orMin: 3,
      orMax: 8,
      soin: 12,
    },
    mineurEgare: {
      etageMin: 3,
      chance: 0.25, // probabilité par étage
      orBase: 20, // récompense : orBase + orParEtage × étage, et un lingot de fer
      orParEtage: 3,
    },
  };