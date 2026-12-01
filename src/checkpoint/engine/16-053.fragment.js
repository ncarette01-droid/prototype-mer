

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= CARTES AU TRÉSOR =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  let bottleT = 0;

  const {
    bottles,
    drawMapIcon,
    hasMap,
    LEGENDS,
    renderLetters,
    makeTreasure,
    updateTreasure,
    updateDrift,
    epaves,
    creerEpave,
    drawTreasure,
    openTreasureMap,
    HOME_ORDER_POOL,
    FISH_ORDERS,
    fishingHour,
    fishOrderIndex,
    renderFishOrder,
    matchingFishOrder,
    HOME_ORDERS,
    renderHomeOrders,
    checkDay,
    dailyProg,
    dailyReady,
    openDaily,
    updateDaily,
    MERCH,
    merchPresent,
    updateMerchant,
    drawMerchant,
    tapMerchant,
    MARKET,
    SHOP_STALL,
    SHOP_HULL_SCALE,
    SHOP_ENTRANCE,
    npcSafePoint,
    npcSafeStep,
    npcPhase,
    npcRoutine,
    updateMarket,
    drawIcon,
    spriteOf,
    drawUtilityHull,
    drawRoleVillager,
    portForeground,
    drawAtDepth,
    drawPortVillagers,
    drawMarket,
    tapShopEntrance,
    tapMarket,
  } = (() => {
    // Une bouteille dérive parfois ; elle contient le croquis d'une île et une croix
    const bottles = [];
    function drawMapIcon(c, x, y, s) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.rotate(-0.12);
      c.fillStyle = "#e8d5a8";
      c.beginPath();
      c.moveTo(-12, -9);
      c.lineTo(11, -10);
      c.lineTo(13, 8);
      c.lineTo(-11, 10);
      c.closePath();
      c.fill();
      c.strokeStyle = "#8a6a3a";
      c.lineWidth = 0.8;
      c.stroke();
      c.fillStyle = "#c9b27a";
      c.beginPath();
      c.ellipse(-3, 1, 6, 4, 0.4, 0, 7);
      c.fill();
      c.strokeStyle = "#c0392b";
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(4, -4);
      c.lineTo(8, 0);
      c.moveTo(8, -4);
      c.lineTo(4, 0);
      c.stroke();
      c.restore();
    }
    function hasMap() {
      return partie.inventory.some((x) => x.id === "m:carte");
    }
    // Bouteilles à la mer — une légende par mer, à relire dans le Carnet de lettres
    const LEGENDS = [
      {
        t: "La Méduse colossale",
        x: "Les anciens disent qu’une méduse avala un jour la lune qui se reflétait dans le lagon. Depuis, elle brille la nuit et grossit à chaque pleine lune. Les pêcheurs qui voient une lueur sous leur coque rament sans se retourner.",
      },
      {
        t: "La Tortue-serpent",
        x: "Une tortue voulut garder les racines de la mangrove pour elle seule. Les racines l’enlacèrent si longtemps que son cou devint aussi long qu’un serpent. Elle dort sous la vase et se réveille quand on coupe trop d’arbres.",
      },
      {
        t: "Le Morse titan",
        x: "Un morse mangea un glacier entier pour ne plus jamais avoir faim. Ses défenses gelèrent et devinrent plus dures que le fer. Quand la glace craque au loin, c’est qu’il se retourne dans son sommeil.",
      },
      {
        t: "Le Dragon de magma",
        x: "Au cœur du volcan dort un dragon qui garde la première flamme du monde. Les bulles qui remontent à la surface sont ses respirations. S’il ouvre un œil, la mer se met à bouillir.",
      },
      {
        t: "Les Poissons-lions",
        x: "Le récif était un jardin royal, gardé par des poissons aux nageoires d’épines. Le roi disparut, mais les gardes n’ont jamais quitté leur poste. Ils attaquent quiconque touche au corail sans les saluer.",
      },
      {
        t: "L’Albatros d’orage",
        x: "Un albatros vola si haut qu’il traversa un éclair et l’emporta sous ses ailes. Depuis, chaque battement d’ailes fait gronder le tonnerre. Les marins disent que les tempêtes ne sont que son vol au-dessus de l’archipel.",
      },
      {
        t: "Le Galion noyé",
        x: "Un galion chargé d’or refusa de payer le passage à la Brume. Elle l’enveloppa et ne le relâcha jamais. On entend encore sa cloche dans le brouillard, et son équipage cherche toujours le port.",
      },
      {
        t: "La Baudroie géante",
        x: "Tout au fond, là où le soleil n’est jamais allé, une baudroie porte une lanterne. Les petits poissons croient voir l’aube et nagent vers elle. On dit que celui qui suit cette lumière ne revient pas, sauf s’il porte un vrai feu.",
      },
    ];

    const letterEl = document.getElementById("letterEl");
    function openLetter(b, isNew) {
      const L = LEGENDS[b];
      document.getElementById("letTitle").textContent = L.t;
      document.getElementById("letSea").textContent = "Légende · " + BIOME_NAME[b];
      document.getElementById("letText").textContent = "« " + L.x + " »";
      document.getElementById("letNew").hidden = !isNew;
      letterEl.hidden = false;
      paused = true;
      touch = null;
    }
    document.getElementById("letClose").addEventListener("click", () => {
      letterEl.hidden = true;
      paused = false;
    });
    letterEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    function legendsCount() {
      return LEGENDS.filter((_, b) => partie.legends[b]).length;
    }
    function gotLegend(b) {
      partie.legends[b] = 1;
      if (!partie.unlocks.legend && legendsCount() >= LEGENDS.length) {
        partie.unlocks.legend = 1;
        victory("NOUVELLE VOILE", "Les 8 légendes des mers");
      }
      saveGame();
    }
    function renderLetters() {
      observationsFromMap = false;
      setObservationTab(null);
      document.getElementById("logTitle").textContent = "Carnet de lettres";
      document.getElementById("logCount").textContent =
        legendsCount() + " / " + LEGENDS.length + " légendes trouvées";
      logList.innerHTML = "";
      if (wreckVisit.read) {
        const entry = document.createElement("button");
        entry.type = "button";
        entry.className = "sell alt";
        entry.textContent = "Relire le journal du capitaine";
        entry.addEventListener("click", () => {
          logEl.hidden = true;
          openWreckNote();
        });
        logList.appendChild(entry);
      }
      LEGENDS.forEach((L, b) => {
        const ok = !!partie.legends[b],
          row = document.createElement("div");
        row.className = "logrow" + (ok ? "" : " unknown");
        row.style.display = "block";
        const txt = document.createElement("div");
        txt.innerHTML = '<div class="iname"></div><p></p>';
        txt.querySelector(".iname").textContent = ok ? L.t : "Bouteille non trouvée";
        txt.querySelector("p").textContent =
          BIOME_NAME[b] + (ok ? " · touche pour relire" : " · cherche une bouteille dans cette mer");
        row.appendChild(txt);
        if (ok) {
          row.style.cursor = "pointer";
          row.addEventListener("click", () => {
            logEl.hidden = true;
            openLetter(b, false);
          });
        }
        logList.appendChild(row);
      });
    }
    document.getElementById("letBtn").addEventListener("click", () => {
      tune.hidden = true;
      renderLetters();
      logEl.hidden = false;
      paused = true;
      touch = null;
    });
    function makeTreasure() {
      const cand = islands
        .map((is, i) => [is, i])
        .filter(
          ([is]) =>
            !is.home &&
            (() => {
              const d = Math.hypot(is.x - boat.x, is.y - boat.y);
              return d > 900 && d < 2800;
            })(),
        );
      for (let k = 0; k < 40 && cand.length; k++) {
        const [is, i] = cand[(Math.random() * cand.length) | 0],
          a = Math.random() * Math.PI * 2,
          d = radiusAt(is, a) * 1.9 + 30 + Math.random() * 60,
          x = is.x + Math.cos(a) * d,
          y = is.y + Math.sin(a) * d;
        if (openWater(x, y, 30) && Math.hypot(x - KRAKEN.x, y - KRAKEN.y) > KRAKEN.R + 200)
          return { x, y, isl: i, dig: 0 };
      }
      return null;
    }
    function updateTreasure(dt) {
      if (partie.tmap && !hasMap()) partie.tmap = null;
      // bouteilles
      const sp = Math.hypot(boat.vx, boat.vy);
      if (
        ((!partie.tmap && !hasMap()) ||
          (LEGENDS[biomeAt(boat.x, boat.y)] && !partie.legends[biomeAt(boat.x, boat.y)])) &&
        !bottles.length &&
        sp > 30 &&
        !partie.sinking
      ) {
        bottleT += dt;
        if (
          bottleT >
          (bottles.nextT ||
            (bottles.nextT =
              ((harborProjects.phare ? 140 : 240) + Math.random() * (harborProjects.phare ? 140 : 240)) *
              (1 - 0.4 * dangerK(boat.x, boat.y))))
        ) {
          const a = boat.a + (Math.random() - 0.5) * 1.2,
            d = 300 + Math.random() * 150,
            x = boat.x + Math.cos(a) * d,
            y = boat.y + Math.sin(a) * d;
          if (openWater(x, y, 40)) {
            bottles.push({ x, y, ph: Math.random() * 7 });
            bottleT = 0;
            bottles.nextT = 0;
          }
        }
      }
      for (let i = bottles.length - 1; i >= 0; i--) {
        const b = bottles[i];
        b.ph += dt;
        b.x += Math.cos(weatherState.windA) * 4 * dt;
        b.y += Math.sin(weatherState.windA) * 4 * dt;
        const d = Math.hypot(b.x - boat.x, b.y - boat.y);
        if (d > 1600) {
          bottles.splice(i, 1);
          continue;
        }
        if (d < T.pick + 6 && !partie.sinking) {
          const lb = biomeAt(b.x, b.y);
          if (LEGENDS[lb] && !partie.legends[lb] && (partie.tmap || hasMap() || Math.random() < 0.5)) {
            bottles.splice(i, 1);
            splashAt(b.x, b.y, 10, 0.8);
            if (audioCtx) {
              tone(660, 0.15, "sine", 0.05);
              tone(990, 0.25, "sine", 0.04, 0.12);
            }
            toast.textContent = "Une légende dans une bouteille !";
            toast.style.color = "#ffe9b0";
            biomeBannerT = 2.2;
            gotLegend(lb);
            setTimeout(() => openLetter(lb, true), 500);
            continue;
          }
          if (partie.tmap || hasMap()) {
            bottles.splice(i, 1);
            continue;
          }
          const m = makeTreasure();
          if (!m) {
            bottles.splice(i, 1);
            continue;
          }
          if (!addItem("m:carte")) {
            if (fullMsgT <= 0) sayFull();
            continue;
          }
          partie.tmap = m;
          bottles.splice(i, 1);
          splashAt(b.x, b.y, 10, 0.8);
          if (audioCtx) {
            tone(880, 0.12, "sine", 0.05);
            tone(1320, 0.2, "sine", 0.04, 0.1);
          }
          toast.textContent = "Un message dans une bouteille !";
          toast.style.color = "#ffe9b0";
          biomeBannerT = 2.2;
          setTimeout(openTreasureMap, 500);
        }
      }
      // fouille
      if (partie.tmap && !partie.sinking) {
        const d = Math.hypot(boat.x - partie.tmap.x, boat.y - partie.tmap.y);
        if (d < 34 && sp < 15) {
          partie.tmap.dig += dt;
          if (Math.random() < dt * 20)
            effects.push({
              x: partie.tmap.x + (Math.random() - 0.5) * 20,
              y: partie.tmap.y + (Math.random() - 0.5) * 20,
              vx: 0,
              vy: -10,
              life: 0.6,
              c: "255,255,255",
              r: 2.5,
            });
          if (partie.tmap.dig >= 2) {
            const r = Math.random() < 0.6 ? 2 : Math.random() < 0.75 ? 3 : 4,
              id = "c" + r;
            const i = partie.inventory.findIndex((x) => x.id === "m:carte");
            if (i >= 0) partie.inventory.splice(i, 1);
            if (!addItem(id)) {
              partie.inventory.splice(Math.max(0, i), 0, { id: "m:carte", n: 1 });
              partie.tmap.dig = 0;
              if (fullMsgT <= 0) sayFull();
            } else {
              const R = RARITY[r];
              for (let p = 0; p < 30 + r * 8; p++) {
                const a = Math.random() * 7,
                  v = 60 + Math.random() * 140;
                effects.push({
                  x: partie.tmap.x,
                  y: partie.tmap.y,
                  vx: Math.cos(a) * v,
                  vy: Math.sin(a) * v,
                  life: 0.9,
                  c: R.c,
                  r: 3,
                });
              }
              splashAt(partie.tmap.x, partie.tmap.y, 24, 1.3);
              parrotTreasure();
              victory("TRÉSOR TROUVÉ", "Coffre " + R.name.toLowerCase());
              partie.tmap = null;
            }
          }
        } else partie.tmap.dig = Math.max(0, partie.tmap.dig - dt * 2);
      }
    }

    // Bois flotté : des morceaux dérivent parfois sur l'eau, on les ramasse en passant dessus
    const DRIFT = [];
    let driftT = 75;
    function updateDrift(dt) {
      updateEpaves(dt);
      const sp = Math.hypot(boat.vx, boat.vy);
      if (sp > 25 && !partie.sinking) {
        driftT -= dt;
        if (driftT <= 0) {
          driftT = (95 + Math.random() * 65) * (season() === 2 ? 0.75 : 1);
          if (DRIFT.length < 1)
            for (let k = 0; k < 8; k++) {
              const a = boat.a + (Math.random() - 0.5) * 1.6,
                d = 260 + Math.random() * 200,
                x = boat.x + Math.cos(a) * d,
                y = boat.y + Math.sin(a) * d;
              if (openWater(x, y, 30)) {
                DRIFT.push({
                  x,
                  y,
                  a: Math.random() * 7,
                  ph: Math.random() * 7,
                  n: 2 + ((Math.random() * 2) | 0),
                });
                break;
              }
            }
        }
      }
      for (let i = DRIFT.length - 1; i >= 0; i--) {
        const w = DRIFT[i];
        w.ph += dt;
        w.x += Math.cos(weatherState.windA) * 5 * dt;
        w.y += Math.sin(weatherState.windA) * 5 * dt;
        w.a += dt * 0.05;
        const d = Math.hypot(boat.x - w.x, boat.y - w.y);
        if (d > 1500) {
          DRIFT.splice(i, 1);
          continue;
        }
        if (d < T.pick && !partie.sinking) {
          if (!spaceFor("r:bois", w.n)) {
            if (fullMsgT <= 0) sayFull();
            continue;
          }
          lootRes(w.x, w.y, "r:bois", w.n);
          splashAt(w.x, w.y, 6, 0.6);
          DRIFT.splice(i, 1);
        }
      }
    }
    function drawDrift(ox, oy) {
      for (const w of DRIFT) {
        const X = w.x + ox,
          Y = w.y + oy + Math.sin(w.ph * 1.6) * 1.2;
        if (X < -40 || X > W + 40 || Y < -40 || Y > H + 40) continue;
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(w.a);
        ctx.strokeStyle = "rgba(255,255,255,.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, 17 + Math.sin(w.ph * 2), 8, 0, 0, 7);
        ctx.stroke();
        for (let k = 0; k < w.n; k++) {
          ctx.save();
          ctx.translate((k - (w.n - 1) / 2) * 3, k % 2 ? 3 : -3);
          ctx.rotate(k * 0.5);
          ctx.fillStyle = "#8a5a33";
          ctx.beginPath();
          ctx.ellipse(0, 0, 12, 3, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#c9925a";
          ctx.beginPath();
          ctx.ellipse(10, 0, 2, 3, 0, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#5a3418";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(-8, 0);
          ctx.lineTo(6, -0.6);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }
    }
    // ===== Petites épaves dérivantes : on s'arrête tout près et on les fouille (bouton « Fouiller l'épave ») =====
    const epaves = [];
    // le quota du jour est dans partie.epavesJour (sauvegardé)
    let epaveT = 20;
    const fouille = { e: null, t: 0 };
    const boutonFouille = document.createElement("button");
    boutonFouille.type = "button";
    boutonFouille.hidden = true;
    boutonFouille.style.cssText =
      "position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 196px);z-index:6;min-height:46px;max-width:52vw;padding:8px 14px;color:#fcf0d3;background:#5a4026;border:1px solid #b6a17b;border-radius:14px;font:700 14px system-ui";
    document.body.append(boutonFouille);
    boutonFouille.addEventListener("pointerdown", (event) => event.stopPropagation());
    boutonFouille.addEventListener("click", () => {
      const e = epaveProche();
      if (e && !fouille.e) {
        fouille.e = e;
        fouille.t = 0;
        if (audioCtx) noise(0.2, 0.06, 700);
      }
    });
    function creerEpave(x, y, reste) {
      const e = { x, y, a: Math.random() * 7, ph: Math.random() * 7 };
      // butin pas encore emporté (sac plein) : il reste sur l'épave
      if (reste) e.reste = reste;
      epaves.push(e);
      return e;
    }
    function epaveProche() {
      if (foot.on || partie.sinking || paused || fish.mode !== "idle" || Math.hypot(boat.vx, boat.vy) > 12)
        return null;
      return epaves.find((e) => Math.hypot(e.x - boat.x, e.y - boat.y) < 60) || null;
    }
    function fouillerEpave(e) {
      const R = REGLAGES.recolte,
        entre = ([a, b]) => a + ((Math.random() * (b - a + 1)) | 0);
      // première fouille : on tire le butin ; ensuite on reprend ce qui était resté sur l'épave
      const premiere = !e.reste;
      if (premiere) e.reste = { "r:bois": entre(R.epaveBois), "r:fer": entre(R.epaveFer) };
      let pris = 0;
      for (const [id, n] of Object.entries(e.reste)) {
        let k = n;
        while (k > 0 && !spaceFor(id, k)) k--;
        if (k > 0) {
          lootRes(e.x, e.y - (id === "r:fer" ? 16 : 0), id, k);
          e.reste[id] = n - k;
          pris += k;
        }
      }
      for (const id in e.reste) if (!e.reste[id]) delete e.reste[id];
      if (premiere && Math.random() * R.epaveBonusUnSur < 1) {
        let carte = false;
        if (Math.random() < 0.5 && !partie.tmap && !hasMap()) {
          const m = makeTreasure();
          if (m && addItem("m:carte")) {
            partie.tmap = m;
            carte = true;
            popText(e.x, e.y - 40, "Une carte au trésor !", "255,215,94");
          }
        }
        if (!carte) {
          if (spaceFor("r:perle", 1)) {
            lootRes(e.x, e.y - 32, "r:perle", 1);
            popText(e.x, e.y - 40, "Une perle !", "235,240,255");
          } else e.reste["r:perle"] = 1;
        }
      }
      const reste = Object.values(e.reste).reduce((a, b) => a + b, 0);
      if (reste) {
        // sac plein : on dit ce qui reste, l'épave ne disparaît pas
        const noms = Object.entries(e.reste)
          .map(([id, n]) => n + " " + (id === "r:bois" ? "bois" : id === "r:fer" ? "fer" : "perle"))
          .join(", ");
        if (!pris) sayFull();
        popText(e.x, e.y - 56, "Reste sur l'épave : " + noms, "252,240,211");
      }
      if (pris) {
        splashAt(e.x, e.y, 12, 0.9);
        if (audioCtx) tone(520, 0.12, "triangle", 0.05);
      }
      saveGame();
      return !reste;
    }
    function updateEpaves(dt) {
      const R = REGLAGES.recolte,
        jour = Math.floor((partie.dayT || 0) / DAY_LENGTH);
      const epavesJour = partie.epavesJour;
      if (epavesJour.jour !== jour) {
        epavesJour.jour = jour;
        epavesJour.nb = 0;
        epavesJour.quota =
          R.epavesParJourMin + ((Math.random() * (R.epavesParJourMax - R.epavesParJourMin + 1)) | 0);
      }
      const loin = Math.hypot(boat.x - HOME.x, boat.y - HOME.y) > HOME.r + 600;
      if (!foot.on && !partie.sinking && loin && !epaves.length && epavesJour.nb < epavesJour.quota) {
        epaveT -= dt;
        if (epaveT <= 0) {
          epaveT = 25;
          for (let k = 0; k < 10; k++) {
            const a = boat.a + (Math.random() - 0.5) * 1.4,
              d = 300 + Math.random() * 200,
              x = boat.x + Math.cos(a) * d,
              y = boat.y + Math.sin(a) * d;
            if (openWater(x, y, 40)) {
              creerEpave(x, y);
              epavesJour.nb++;
              break;
            }
          }
        }
      }
      for (let i = epaves.length - 1; i >= 0; i--) {
        const e = epaves[i];
        e.ph += dt;
        e.x += Math.cos(weatherState.windA) * 3 * dt;
        e.y += Math.sin(weatherState.windA) * 3 * dt;
        if (Math.hypot(boat.x - e.x, boat.y - e.y) > 1800) epaves.splice(i, 1);
      }
      // fouille en cours : il faut rester arrêté près de l'épave
      if (fouille.e) {
        const e = fouille.e;
        if (!epaves.includes(e) || epaveProche() !== e) fouille.e = null;
        else {
          fouille.t += dt;
          if (Math.random() < dt * 10) splashAt(e.x + (Math.random() - 0.5) * 20, e.y, 2, 0.4);
          if (fouille.t >= R.fouilleSecondes) {
            if (fouillerEpave(e)) epaves.splice(epaves.indexOf(e), 1);
            fouille.e = null;
          }
        }
      }
      const proche = epaveProche();
      boutonFouille.hidden = !proche;
      if (proche)
        boutonFouille.textContent = fouille.e
          ? "Fouille… " + Math.max(1, Math.ceil(R.fouilleSecondes - fouille.t)) + " s"
          : "Fouiller l’épave";
    }
    function drawEpaves(ox, oy) {
      for (const e of epaves) {
        const X = e.x + ox,
          Y = e.y + oy + Math.sin(e.ph * 1.4) * 1.4;
        if (X < -50 || X > W + 50 || Y < -50 || Y > H + 50) continue;
        ctx.save();
        ctx.translate(X, Y);
        ctx.scale(1.5, 1.5);
        ctx.rotate(e.a);
        ctx.strokeStyle = "rgba(255,255,255,.5)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, 26 + Math.sin(e.ph * 2) * 1.5, 14, 0, 0, 7);
        ctx.stroke();
        // planches
        for (const [px, py, r, l] of [
          [-6, -4, 0.2, 22],
          [2, 4, -0.15, 20],
          [-2, 0, 0.05, 24],
        ]) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(r);
          ctx.fillStyle = "#8a5a33";
          ctx.strokeStyle = "#4a2e18";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.roundRect(-l / 2, -2.6, l, 5.2, 1.2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        // tonneau
        ctx.rotate(-e.a);
        ctx.fillStyle = "#a06a3a";
        ctx.strokeStyle = "#4a2e18";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(10, -6, 6, 7, 0, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#3a3a3a";
        ctx.beginPath();
        ctx.moveTo(4.5, -9);
        ctx.lineTo(15.5, -9);
        ctx.moveTo(4.5, -3);
        ctx.lineTo(15.5, -3);
        ctx.stroke();
        if (fouille.e === e) {
          ctx.strokeStyle = "rgba(255,230,160,.9)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(
            0,
            0,
            30,
            -Math.PI / 2,
            -Math.PI / 2 + (Math.PI * 2 * fouille.t) / REGLAGES.recolte.fouilleSecondes,
          );
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    function drawTreasure(ox, oy) {
      drawDrift(ox, oy);
      drawEpaves(ox, oy);
      for (const b of bottles) {
        const X = b.x + ox,
          Y = b.y + oy + Math.sin(b.ph * 2) * 1.5;
        if (X < -40 || X > W + 40 || Y < -40 || Y > H + 40) continue;
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(0.5 + Math.sin(b.ph * 1.3) * 0.25);
        ctx.fillStyle = "rgba(0,30,50,.25)";
        ctx.beginPath();
        ctx.ellipse(2, 3, 11, 5, 0, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14 + Math.sin(b.ph * 3) * 2, 7, 0, 0, 7);
        ctx.stroke();
        ctx.fillStyle = "rgba(90,170,110,.85)";
        ctx.beginPath();
        ctx.ellipse(-2, 0, 8, 4.6, 0, 0, 7);
        ctx.fill();
        ctx.fillRect(4, -2, 6, 4);
        ctx.fillStyle = "#8a5a33";
        ctx.fillRect(9.5, -1.8, 3, 3.6);
        ctx.fillStyle = "#f3e4c0";
        ctx.fillRect(-6, -1.6, 8, 3.2);
        ctx.fillStyle = "rgba(255,255,255,.7)";
        ctx.fillRect(-7, -3.2, 9, 1.1);
        if (Math.sin(b.ph * 2.2) > 0.93) {
          ctx.globalCompositeOperation = "lighter";
          ctx.drawImage(softDot("255,255,230"), -12, -12, 24, 24);
        }
        ctx.restore();
      }
      if (partie.tmap) {
        const d = Math.hypot(boat.x - partie.tmap.x, boat.y - partie.tmap.y);
        if (d < 90) {
          const k = Math.min(1, (90 - d) / 40),
            X = partie.tmap.x + ox,
            Y = partie.tmap.y + oy;
          ctx.save();
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * Math.PI * 2 + gameTime * 0.6,
              r = 10 + Math.sin(gameTime * 2 + i) * 4 + ((gameTime * 12 + i * 5) % 14);
            ctx.fillStyle = `rgba(255,255,255,${0.55 * k * (1 - ((gameTime * 12 + i * 5) % 14) / 14)})`;
            ctx.beginPath();
            ctx.arc(X + Math.cos(a) * r, Y + Math.sin(a) * r, 2 + (i % 3), 0, 7);
            ctx.fill();
          }
          ctx.strokeStyle = `rgba(255,240,200,${0.35 * k})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(X, Y, 18 + Math.sin(gameTime * 3) * 2, 0, 7);
          ctx.stroke();
          if (partie.tmap.dig > 0) {
            ctx.strokeStyle = "#ffd75e";
            ctx.lineWidth = 4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.arc(X, Y, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, partie.tmap.dig / 2));
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }
    const tmView = document.getElementById("tmapView");
    function openTreasureMap() {
      if (!partie.tmap) return;
      const cv2 = document.getElementById("tmCv"),
        c = cv2.getContext("2d"),
        S = cv2.width,
        is = islands[partie.tmap.isl];
      c.clearRect(0, 0, S, S);
      c.save();
      // papier déchiré
      c.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2,
          j = 1 + Math.sin(i * 7.3 + partie.tmap.isl) * 0.03 + Math.sin(i * 2.1) * 0.02;
        c.lineTo(S / 2 + Math.cos(a) * S * 0.47 * j * 1.02, S / 2 + Math.sin(a) * S * 0.47 * j);
      }
      c.closePath();
      c.clip();
      c.drawImage(PARCH, 0, 0, S, S);
      c.fillStyle = "rgba(232,213,168,.55)";
      c.fillRect(0, 0, S, S);
      const ext = Math.max(Math.hypot(partie.tmap.x - is.x, partie.tmap.y - is.y) + 60, is.r * 1.5),
        sc = (S * 0.36) / ext,
        cx = S / 2,
        cy = S / 2;
      const tint = [
        "rgba(60,150,170,.18)",
        "rgba(80,120,80,.2)",
        "rgba(120,160,190,.2)",
        "rgba(110,70,60,.2)",
      ][is.b || 0];
      c.fillStyle = tint;
      c.fillRect(0, 0, S, S);
      // vagues dessinées
      c.strokeStyle = "rgba(90,62,34,.35)";
      c.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        const x = (i * 97) % S,
          y = (i * 61 + 40) % S;
        c.beginPath();
        c.arc(x, y, 9, Math.PI * 1.1, Math.PI * 1.9);
        c.arc(x + 18, y, 9, Math.PI * 1.1, Math.PI * 1.9);
        c.stroke();
      }
      // île : contour à l'encre
      c.beginPath();
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2,
          r = radiusAt(is, a) * sc;
        c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      c.closePath();
      c.fillStyle = "rgba(201,168,110,.75)";
      c.fill();
      c.strokeStyle = "#5a3e22";
      c.lineWidth = 3.5;
      c.stroke();
      c.strokeStyle = "rgba(90,62,34,.4)";
      c.lineWidth = 1.5;
      c.setLineDash([6, 6]);
      c.beginPath();
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2,
          r = radiusAt(is, a) * sc * 1.25;
        c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      c.stroke();
      c.setLineDash([]);
      if (is.light) {
        c.fillStyle = "#5a3e22";
        c.fillRect(cx - 4, cy - 14, 8, 14);
      }
      // chemin pointillé et croix
      const X = cx + (partie.tmap.x - is.x) * sc,
        Y = cy + (partie.tmap.y - is.y) * sc;
      c.strokeStyle = "rgba(150,40,30,.6)";
      c.lineWidth = 3;
      c.setLineDash([3, 9]);
      c.beginPath();
      c.moveTo(cx, cy);
      c.quadraticCurveTo((cx + X) / 2 + 30, (cy + Y) / 2 - 30, X, Y);
      c.stroke();
      c.setLineDash([]);
      c.strokeStyle = "#b0281c";
      c.lineWidth = 8;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(X - 16, Y - 16);
      c.lineTo(X + 16, Y + 16);
      c.moveTo(X + 16, Y - 16);
      c.lineTo(X - 16, Y + 16);
      c.stroke();
      compassRose(c, S * 0.82, S * 0.2, S * 0.11);
      c.restore();
      tmView.hidden = false;
      paused = true;
      touch = null;
    }
    document.getElementById("tmClose").addEventListener("click", () => {
      tmView.hidden = true;
      paused = false;
    });
    tmView.addEventListener("pointerdown", (e) => e.stopPropagation());
    document.getElementById("invEat").addEventListener("click", () => {
      const it = partie.inventory[invSel];
      if (it && COOKED_DISHES[it.id]) {
        eatDish(it.id);
        invSel = -1;
        renderInv();
      }
    });
    document.getElementById("invBait").addEventListener("click", () => {
      const it = partie.inventory[invSel];
      if (it && BAITS[it.id]) {
        partie.baitSel = it.id;
        document.getElementById("invCount").textContent = BAITS[it.id].name + " sera utilisé pour pêcher";
        if (audioCtx) tone(660, 0.08, "triangle", 0.05);
      }
    });
    document.getElementById("invMap").addEventListener("click", () => {
      invEl.hidden = true;
      openTreasureMap();
    });

    // ================= DÉFIS DU JOUR ET ROUE =================
    // Contrats du comptoir : renouvellement par jour du monde, progrès conservé.
    const HOME_ORDER_POOL = [
      { id: "bois", item: "r:bois", n: 5, gold: 17, name: "Bois pour les pontons" },
      { id: "pierre", item: "r:pierre", n: 6, gold: 18, name: "Pierres pour le chantier" },
      { id: "fruits", item: "r:fruit", n: 5, gold: 23, name: "Fruits pour les marins" },
      { id: "fleurs", item: "r:fleur", n: 4, gold: 23, name: "Fleurs de l’île" },
      { id: "champignons", item: "r:champi", n: 3, gold: 26, name: "Champignons pour la cuisine" },
      { id: "fer", item: "r:fer", n: 3, gold: 31, name: "Fer pour l’établi" },
    ];
    const FISH_ORDERS = [
      {
        fish: "Goujon des sables",
        zone: "H",
        time: "jour",
        gold: 55,
        hint: "Tropiques · lance dans les hauts-fonds en plein jour. Cherche une petite ombre près du sable.",
      },
      {
        fish: "Bar argenté",
        zone: "L",
        time: "crépuscule",
        gold: 95,
        hint: "Tropiques · à la tombée du jour, cherche les remous en eau libre, au-delà de la plage.",
      },
      {
        fish: "Perche des abysses",
        zone: "P",
        time: "nuit",
        gold: 125,
        hint: "Tropiques · cherche en eau profonde de nuit. Cette perche plonge dès qu’elle sent la ligne.",
      },
    ].map((order) => ({ ...order, species: SPECIES.findIndex((S) => S.name === order.fish) }));
    function fishingHour() {
      const phase = (partie.dayT % DAY_LENGTH) / DAY_LENGTH,
        [dusk, night] = nightB();
      return phase >= dusk && phase < night ? "crépuscule" : isNight() ? "nuit" : "jour";
    }
    function fishOrderOffer() {
      return Math.floor(partie.dayT / DAY_LENGTH) % FISH_ORDERS.length;
    }
    function fishOrderIndex() {
      if (!partie.VOYAGE.order) return -1;
      return partie.inventory.findIndex(
        (it) =>
          it.order === partie.VOYAGE.order.token &&
          it.id === "f:" + FISH_ORDERS[partie.VOYAGE.order.id].species,
      );
    }
    function renderFishOrder(parent) {
      const id = partie.VOYAGE.order?.id ?? fishOrderOffer(),
        o = FISH_ORDERS[id],
        index = fishOrderIndex();
      const day = Math.floor(partie.dayT / DAY_LENGTH);
      const buttons = document.createElement("div");
      if (partie.VOYAGE.order) {
        buttons.append(
          shopBtn("Livrer", index >= 0, () => {
            const i = fishOrderIndex();
            if (i < 0) return;
            partie.inventory.splice(i, 1);
            packInv();
            partie.gold += o.gold;
            partie.homeReputation = Math.min(999, partie.homeReputation + 1);
            partie.VOYAGE.order = null;
            partie.VOYAGE.lastOrderDay = day;
            buyFx();
            saveGame();
          }),
          shopBtn(
            "Abandonner",
            true,
            () => {
              partie.VOYAGE.order = null;
              renderShop();
              saveGame();
            },
            "soft",
          ),
        );
      } else if (partie.VOYAGE.lastOrderDay !== day) {
        buttons.append(
          shopBtn("Accepter", true, () => {
            partie.VOYAGE.order = { id, token: ++partie.VOYAGE.orderSeq };
            saveGame();
            renderShop();
          }),
        );
      }
      parent.appendChild(
        shopRow(
          "Commande de pêche · " + o.fish,
          o.hint,
          buttons,
          partie.VOYAGE.order
            ? index >= 0
              ? "Prise dans le sac · " + o.gold + " or"
              : "Commande active · " + o.gold + " or"
            : partie.VOYAGE.lastOrderDay === day
              ? "Reviens demain"
              : o.gold + " or",
          (g) => drawSpecies(g, 23, 23, 0.8, o.species, 0),
        ),
      );
    }
    function matchingFishOrder(sp) {
      if (!partie.VOYAGE.order || !fish.orderCast) return null;
      const o = FISH_ORDERS[partie.VOYAGE.order.id],
        cast = fish.orderCast;
      return sp === o.species && cast.b === 0 && cast.zone === o.zone && cast.time === o.time
        ? partie.VOYAGE.order.token
        : null;
    }
    const HOME_ORDERS = { day: -1, done: [] };
    // progression commerciale douce, conservée dans la sauvegarde.
    function currentHomeOrders() {
      const day = Math.max(0, Math.floor(partie.dayT / DAY_LENGTH));
      if (HOME_ORDERS.day !== day) {
        HOME_ORDERS.day = day;
        HOME_ORDERS.done = [];
      }
      const a = day % HOME_ORDER_POOL.length,
        b = (a + 2 + (Math.floor(day / HOME_ORDER_POOL.length) % 3)) % HOME_ORDER_POOL.length;
      return [HOME_ORDER_POOL[a], HOME_ORDER_POOL[b]];
    }
    function fulfillHomeOrder(o) {
      if (!o || HOME_ORDERS.done.includes(o.id) || resCount(o.item) < o.n) return;
      const bonus = Math.min(12, Math.floor(partie.homeReputation / 4) * 2);
      removeRes(o.item, o.n);
      partie.gold += o.gold + bonus;
      partie.homeReputation = Math.min(999, partie.homeReputation + 1);
      HOME_ORDERS.done.push(o.id);
      showGold();
      if (audioCtx) tone(880, 0.16, "triangle", 0.06);
      popText(MARKET.x, MARKET.y - 25, "Commande livrée · +" + (o.gold + bonus) + " or", "255,218,100");
      saveGame();
      renderShop();
    }
    function renderHomeOrders(parent) {
      currentHomeOrders();
      const reputationBonus = Math.min(12, Math.floor(partie.homeReputation / 4) * 2);
      parent.appendChild(
        shopRow(
          "Réputation du port · " + partie.homeReputation + " livraisons",
          "Bonus fidélité : +" + reputationBonus + " or par commande · augmente tous les 4 contrats",
          null,
          "Jusqu’à +12 or",
        ),
      );
      for (const o of currentHomeOrders()) {
        const completed = HOME_ORDERS.done.includes(o.id),
          count = resCount(o.item);
        parent.appendChild(
          shopRow(
            o.name,
            (RESOURCES[o.item]?.name || "Ressource") +
              " · " +
              count +
              " / " +
              o.n +
              " · récompense " +
              (o.gold + reputationBonus) +
              " or",
            completed ? null : shopBtn("Livrer", count >= o.n, () => fulfillHomeOrder(o)),
            completed
              ? "Commande terminée"
              : count < o.n
                ? "Récolte encore " + (o.n - count) + " unités"
                : "Prêt à livrer",
          ),
        );
      }
    }
    const DAILY_POOL = [
      { k: "fish", txt: (n) => `Pêche ${n} poissons`, goal: () => 3 + Math.min(5, partie.flevel) },
      { k: "rare", txt: (n) => `Pêche ${n} poisson rare ou mieux`, goal: () => 1 },
      { k: "kill", txt: (n) => `Vaincs ${n} monstres`, goal: () => 3 + Math.min(6, partie.level) },
      { k: "boss", txt: (n) => `Vaincs ${n} monstre dangereux`, goal: () => 1, min: 3 },
      {
        k: "chest",
        txt: (n) => `Ouvre ${n} coffre${n > 1 ? "s" : ""}`,
        goal: () => (partie.level >= 4 ? 2 : 1),
      },
      { k: "night", txt: (n) => `Navigue ${Math.round(n / 60)} minutes la nuit`, goal: () => 120 },
      {
        k: "sell",
        txt: (n) => `Vends pour ${n} or de poissons`,
        goal: () => 60 + 40 * Math.min(8, partie.flevel),
      },
      {
        k: "sail",
        txt: (n) => `Parcours ${Math.round(n / 100) / 10} km en mer`,
        goal: () => 12000 + 2000 * Math.min(6, partie.level),
      },
    ];
    // Roue : 9 cases. w = chances normales, wb = chances du tour bonus
    const WHEEL = [
      {
        lab: "Or",
        sub: "30-60",
        tier: 0,
        w: 15,
        wb: 8,
        give: () => {
          const g = 30 + Math.round(Math.random() * 30);
          partie.gold += g;
          showGold();
          return g + " or";
        },
      },
      {
        lab: "Bois",
        sub: "×3",
        tier: 0,
        w: 14,
        wb: 8,
        give: () => {
          addRes("r:bois", 3);
          return "3 bois flotté";
        },
        need: ["r:bois", 3],
      },
      {
        lab: "Fer",
        sub: "×2",
        tier: 0,
        w: 13,
        wb: 7,
        give: () => {
          addRes("r:fer", 2);
          return "2 fer";
        },
        need: ["r:fer", 2],
      },
      {
        lab: "Écailles",
        sub: "×3",
        tier: 0,
        w: 13,
        wb: 7,
        give: () => {
          addRes("r:ecaille", 3);
          return "3 écailles";
        },
        need: ["r:ecaille", 3],
      },
      {
        lab: "Or",
        sub: "120",
        tier: 1,
        w: 15,
        wb: 20,
        give: () => {
          partie.gold += 120;
          showGold();
          return "120 or";
        },
      },
      {
        lab: "Coffre",
        sub: "rare",
        tier: 1,
        w: 15,
        wb: 20,
        give: () => {
          addItem("c2");
          return "Un coffre rare";
        },
        chest: 2,
      },
      {
        lab: "Coffre",
        sub: "épique",
        tier: 2,
        w: 6,
        wb: 11,
        give: () => {
          addItem("c3");
          return "Un coffre épique !";
        },
        chest: 3,
      },
      {
        lab: "Perles",
        sub: "×2",
        tier: 2,
        w: 6,
        wb: 11,
        give: () => {
          addRes("r:perle", 2);
          return "2 perles !";
        },
        need: ["r:perle", 2],
      },
      {
        lab: "Coffre",
        sub: "légendaire",
        tier: 3,
        w: 3,
        wb: 8,
        give: () => {
          addItem("c4");
          return "UN COFFRE LÉGENDAIRE !";
        },
        chest: 4,
      },
    ];
    const WCOL = ["#cfe9f2", "#bfe0b0", "#c7b6f0", "#ffd75e"];

    function todayKey() {
      const d = new Date();
      return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    }
    function newDaily() {
      const key = todayKey();
      let sd = 0;
      for (const ch of key) sd = (sd * 31 + ch.charCodeAt(0)) % 2147483647;
      const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const pool = DAILY_POOL.filter((q) => !q.min || partie.level >= q.min),
        list = [];
      while (list.length < 3 && pool.length) {
        const q = pool.splice((rnd() * pool.length) | 0, 1)[0];
        list.push({ k: q.k, n: 0, goal: q.goal(), claimed: false });
      }
      partie.daily = { day: key, list, bonus: 0 };
    }
    function checkDay() {
      if (partie.daily.day !== todayKey()) newDaily();
      updDots();
    }
    function dailyProg(k, v) {
      if (partie.daily.day !== todayKey()) newDaily();
      let changed = false;
      for (const q of partie.daily.list)
        if (q.k === k && q.n < q.goal) {
          q.n = Math.min(q.goal, q.n + v);
          changed = true;
          if (q.n >= q.goal) {
            toast.textContent = "Défi réussi ! Récompense à prendre au comptoir";
            toast.style.color = "#ffd75e";
            biomeBannerT = 2.4;
            if (audioCtx) tone(988, 0.15, "triangle", 0.05);
          }
        }
      if (changed) updDots();
    }
    function dailyReady() {
      return (
        !!dailyEvent.freeSpin ||
        partie.daily.list.some((q) => q.n >= q.goal && !q.claimed) ||
        (partie.daily.bonus === 0 && partie.daily.list.length && partie.daily.list.every((q) => q.claimed))
      );
    }
    function updDots() {}
    const dailyEl = document.getElementById("daily"),
      dList = document.getElementById("dList"),
      wheelBox = document.getElementById("wheelBox"),
      wheelRes = document.getElementById("wheelRes"),
      wheelOk = document.getElementById("wheelOk");
    function renderDaily() {
      checkDay();
      const done = partie.daily.list.filter((q) => q.claimed).length;
      document.getElementById("dSub").textContent =
        "« Mes défis du jour, matelot ! » · " + done + " / 3 récompenses · nouveaux défis demain";
      dList.innerHTML = "";
      partie.daily.list.forEach((q, i) => {
        const P = DAILY_POOL.find((x) => x.k === q.k),
          row = document.createElement("div");
        row.className = "drow";
        const ok = q.n >= q.goal,
          pct = Math.round((q.n / q.goal) * 100),
          show =
            q.k === "night"
              ? Math.floor(q.n / 60) + " / " + Math.round(q.goal / 60) + " min"
              : q.k === "sail"
                ? Math.floor(q.n / 100) / 10 + " / " + q.goal / 1000 + " km"
                : q.n + " / " + q.goal;
        row.innerHTML = `<div class="dt"><span></span><span style="color:#5d7d8b;font-size:13px">${q.claimed ? "✓ Obtenu" : show}</span></div><div class="bar"><i style="width:${pct}%"></i></div>`;
        row.querySelector(".dt span").textContent = P.txt(q.goal);
        if (ok && !q.claimed) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "sell";
          b.textContent = "Tourner la roue";
          b.addEventListener("click", () => spin(i, false));
          row.appendChild(b);
        }
        dList.appendChild(row);
      });
      if (dailyEvent.freeSpin) {
        const row = document.createElement("div");
        row.className = "drow";
        row.innerHTML = '<div class="dt"><span>Nuit des lucioles : tour offert !</span></div>';
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sell";
        b.textContent = "Tourner la roue";
        b.addEventListener("click", () => spin(-2, true));
        row.appendChild(b);
        dList.appendChild(row);
      }
      if (partie.daily.list.every((q) => q.claimed) && partie.daily.bonus === 0) {
        const row = document.createElement("div");
        row.className = "drow";
        row.innerHTML = '<div class="dt"><span>Les 3 défis réussis !</span></div>';
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sell";
        b.textContent = "Tour bonus (plus de chances de rare)";
        b.addEventListener("click", () => spin(-1, true));
        row.appendChild(b);
        dList.appendChild(row);
      }
      updDots();
    }

    // Roue façon fête foraine
    const fortuneWheel = { rot: 0, hl: -1, kick: 0, spin: false, done: 0, conf: [], raf: 0 };
    const wheelSegmentColor = (i) => {
      const tr = WHEEL[i].tier;
      return tr === 3 ? "gold" : tr === 2 ? "#8e4fd8" : i % 2 ? "#ffc83d" : "#e8402f";
    };
    function setOk(v) {
      wheelOk.style.visibility = v ? "visible" : "hidden";
    }
    function drawWheel() {
      const cv2 = document.getElementById("wheelCv"),
        c = cv2.getContext("2d"),
        S = cv2.width,
        R = S * 0.36,
        n = WHEEL.length,
        now = performance.now() / 1000;
      c.clearRect(0, 0, S, S);
      c.save();
      c.translate(S / 2, S / 2 + 6);
      // rayons de soleil
      c.save();
      c.beginPath();
      c.arc(0, -6, S * 0.49, 0, 7);
      c.clip();
      c.rotate(now * 0.15);
      for (let k = 0; k < 20; k++) {
        c.fillStyle = k % 2 ? "rgba(255,214,90,.45)" : "rgba(255,246,210,.6)";
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, S * 0.75, (k / 20) * Math.PI * 2, ((k + 1) / 20) * Math.PI * 2);
        c.closePath();
        c.fill();
      }
      c.restore();
      // jante et ampoules
      const rg = c.createRadialGradient(0, 0, R, 0, 0, R + 30);
      rg.addColorStop(0, "#b0201a");
      rg.addColorStop(1, "#6a0e0a");
      c.fillStyle = rg;
      c.beginPath();
      c.arc(0, 0, R + 30, 0, 7);
      c.fill();
      c.strokeStyle = "#ffd75e";
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0, 0, R + 29, 0, 7);
      c.stroke();
      const NB = 24,
        chase = Math.floor(now * 14);
      for (let k = 0; k < NB; k++) {
        const a = (k / NB) * Math.PI * 2,
          bx = Math.cos(a) * (R + 16),
          by = Math.sin(a) * (R + 16);
        const on = fortuneWheel.spin
          ? (k + chase) % 3 === 0
          : fortuneWheel.done > 0
            ? Math.floor(now * 6) % 2 === k % 2
            : 0.5 + 0.5 * Math.sin(now * 2 + k) > 0.25;
        if (on) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.drawImage(softDot("255,230,140"), bx - 16, by - 16, 32, 32);
          c.restore();
        }
        c.fillStyle = on ? "#fff6c0" : "#a87a30";
        c.beginPath();
        c.arc(bx, by, 6.5, 0, 7);
        c.fill();
        c.strokeStyle = "#5a3a10";
        c.lineWidth = 1.5;
        c.stroke();
      }
      // cases
      for (let i = 0; i < n; i++) {
        const a0 = fortuneWheel.rot + (i / n) * Math.PI * 2 - Math.PI / 2,
          a1 = a0 + (Math.PI * 2) / n,
          W2 = WHEEL[i],
          col = wheelSegmentColor(i);
        if (col === "gold") {
          const g = c.createLinearGradient(
            Math.cos(a0) * R,
            Math.sin(a0) * R,
            Math.cos(a1) * R,
            Math.sin(a1) * R,
          );
          g.addColorStop(0, "#fff1a0");
          g.addColorStop(0.5, "#f2b51c");
          g.addColorStop(1, "#ffe170");
          c.fillStyle = g;
        } else c.fillStyle = col;
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, R, a0, a1);
        c.closePath();
        c.fill();
        if (fortuneWheel.hl === i && Math.floor(now * 6) % 2) {
          c.fillStyle = "rgba(255,255,255,.45)";
          c.fill();
        }
        c.strokeStyle = "#fff4d0";
        c.lineWidth = 3;
        c.stroke();
        if (col === "gold") {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 0.5 + 0.5 * Math.sin(now * 5);
          const m = (a0 + a1) / 2;
          c.drawImage(
            softDot("255,250,200"),
            Math.cos(m) * R * 0.75 - 14,
            Math.sin(m) * R * 0.75 - 14,
            28,
            28,
          );
          c.restore();
        }
        c.save();
        c.rotate((a0 + a1) / 2);
        c.translate(R * 0.64, 0);
        c.rotate(Math.PI / 2);
        c.textAlign = "center";
        c.lineJoin = "round";
        const dark = col === "#ffc83d" || col === "gold";
        c.font = "900 24px Nunito, system-ui, sans-serif";
        c.lineWidth = 5;
        c.strokeStyle = dark ? "rgba(255,255,255,.7)" : "rgba(70,10,10,.7)";
        c.strokeText(W2.lab, 0, -2);
        c.fillStyle = dark ? "#5a2a00" : "#ffffff";
        c.fillText(W2.lab, 0, -2);
        c.font = "800 18px Nunito, system-ui, sans-serif";
        c.lineWidth = 4;
        c.strokeText(W2.sub, 0, 18);
        c.fillText(W2.sub, 0, 18);
        c.restore();
      }
      // moyeu en étoile
      c.fillStyle = "#ffd75e";
      c.beginPath();
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2 + fortuneWheel.rot,
          r = k % 2 ? 18 : 34;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
      c.fill();
      c.strokeStyle = "#a8741e";
      c.lineWidth = 2.5;
      c.stroke();
      c.fillStyle = "#e8402f";
      c.beginPath();
      c.arc(0, 0, 12, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.6)";
      c.beginPath();
      c.arc(-4, -4, 4, 0, 7);
      c.fill();
      c.restore();
      // flèche en métal qui claque
      c.save();
      c.translate(S / 2, S / 2 + 6 - R - 34);
      c.rotate(-fortuneWheel.kick * 0.45);
      const mg = c.createLinearGradient(-16, 0, 16, 0);
      mg.addColorStop(0, "#8a939c");
      mg.addColorStop(0.5, "#f4f7fa");
      mg.addColorStop(1, "#6a737c");
      c.fillStyle = mg;
      c.beginPath();
      c.moveTo(-16, -8);
      c.lineTo(16, -8);
      c.lineTo(0, 36);
      c.closePath();
      c.fill();
      c.strokeStyle = "#3a4048";
      c.lineWidth = 2.5;
      c.stroke();
      c.fillStyle = "#e8402f";
      c.beginPath();
      c.arc(0, -2, 6, 0, 7);
      c.fill();
      c.strokeStyle = "#fff";
      c.lineWidth = 2;
      c.stroke();
      c.restore();
      // confettis
      for (let k = fortuneWheel.conf.length - 1; k >= 0; k--) {
        const q = fortuneWheel.conf[k];
        q.life -= 1 / 60;
        q.vy += 0.25;
        q.x += q.vx;
        q.y += q.vy;
        q.r += q.vr;
        if (q.life <= 0 || q.y > S) {
          fortuneWheel.conf.splice(k, 1);
          continue;
        }
        c.save();
        c.translate(q.x, q.y);
        c.rotate(q.r);
        c.scale(1, Math.cos(q.r * 1.5));
        c.fillStyle = q.c;
        c.fillRect(-5, -3, 10, 6);
        c.restore();
      }
      // banderole « GAGNÉ ! »
      if (fortuneWheel.done > 0) {
        const p = Math.min(1, fortuneWheel.done / 0.35),
          sc = p < 1 ? 0.4 + p * 0.75 : 1 + Math.sin(now * 4) * 0.02;
        c.save();
        c.translate(S / 2, S * 0.86);
        c.scale(sc, sc);
        c.fillStyle = "#8a1a12";
        c.beginPath();
        c.moveTo(-170, -6);
        c.lineTo(-200, 8);
        c.lineTo(-186, 22);
        c.lineTo(-150, 22);
        c.fill();
        c.beginPath();
        c.moveTo(170, -6);
        c.lineTo(200, 8);
        c.lineTo(186, 22);
        c.lineTo(150, 22);
        c.fill();
        const bg = c.createLinearGradient(0, -26, 0, 26);
        bg.addColorStop(0, "#ff5a45");
        bg.addColorStop(1, "#c8261a");
        c.fillStyle = bg;
        c.beginPath();
        c.moveTo(-160, -26);
        c.quadraticCurveTo(0, -38, 160, -26);
        c.lineTo(160, 22);
        c.quadraticCurveTo(0, 10, -160, 22);
        c.closePath();
        c.fill();
        c.strokeStyle = "#ffd75e";
        c.lineWidth = 4;
        c.stroke();
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = "900 42px Nunito, system-ui, sans-serif";
        c.lineWidth = 7;
        c.strokeStyle = "#6a0e0a";
        c.strokeText("GAGNÉ !", 0, -4);
        c.fillStyle = "#fff6c8";
        c.fillText("GAGNÉ !", 0, -4);
        c.restore();
      }
    }
    function wheelLoop() {
      if (wheelBox.hidden) {
        fortuneWheel.raf = 0;
        return;
      }
      fortuneWheel.kick *= 0.82;
      if (fortuneWheel.done > 0) fortuneWheel.done += 1 / 60;
      drawWheel();
      fortuneWheel.raf = requestAnimationFrame(wheelLoop);
    }
    function startWheelLoop() {
      if (!fortuneWheel.raf) fortuneWheel.raf = requestAnimationFrame(wheelLoop);
    }
    let spinning = false;
    function spin(idx, bonus) {
      if (spinning) return;
      let tot = 0;
      for (const w of WHEEL) tot += bonus ? w.wb : w.w;
      let x = Math.random() * tot,
        pick = 0;
      for (let i = 0; i < WHEEL.length; i++) {
        x -= bonus ? WHEEL[i].wb : WHEEL[i].w;
        if (x <= 0) {
          pick = i;
          break;
        }
      }
      fortuneWheel.done = 0;
      fortuneWheel.hl = -1;
      fortuneWheel.conf.length = 0;
      if (holdFull()) {
        wheelBox.hidden = false;
        dList.hidden = true;
        startWheelLoop();
        wheelRes.style.color = "#b23a2a";
        wheelRes.textContent = "Cale pleine : libère une place pour tourner la roue.";
        setOk(true);
        return;
      }
      if (idx >= 0) partie.daily.list[idx].claimed = true;
      else if (idx === -2) dailyEvent.freeSpin = 0;
      else partie.daily.bonus = 1;
      spinning = true;
      fortuneWheel.spin = true;
      dList.hidden = true;
      wheelBox.hidden = false;
      setOk(false);
      wheelRes.textContent = "";
      startWheelLoop();
      const n = WHEEL.length,
        seg = (Math.PI * 2) / n,
        from = ((fortuneWheel.rot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2),
        target = -(pick * seg + seg / 2) + (Math.random() - 0.5) * seg * 0.6,
        turns = Math.PI * 2 * (4 + Math.floor(Math.random() * 2)),
        end = target - turns - Math.PI * 2 * Math.ceil(from / (Math.PI * 2)),
        T0 = performance.now(),
        DUR = 3800;
      let lastSeg = -1;
      const anim = (now) => {
        const p = Math.min(1, (now - T0) / DUR),
          e = 1 - Math.pow(1 - p, 3.4);
        fortuneWheel.rot = from + (end - from) * e;
        const sg = Math.floor((((-fortuneWheel.rot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / seg);
        if (sg !== lastSeg) {
          lastSeg = sg;
          fortuneWheel.kick = 1;
          if (audioCtx) tone(1500, 0.025, "square", 0.025);
        }
        if (p < 1) {
          requestAnimationFrame(anim);
          return;
        }
        spinning = false;
        fortuneWheel.spin = false;
        fortuneWheel.hl = pick;
        fortuneWheel.done = 0.001;
        const W2 = WHEEL[pick];
        const txt = W2.give();
        const cols = ["#ffd75e", "#e8402f", "#ffffff", "#8e4fd8", "#3fbf6a", "#2a9fd8"];
        for (let k = 0; k < 70; k++)
          fortuneWheel.conf.push({
            x: 270 + (Math.random() - 0.5) * 120,
            y: 300,
            vx: (Math.random() - 0.5) * 14,
            vy: -6 - Math.random() * 9,
            r: Math.random() * 7,
            vr: (Math.random() - 0.5) * 0.4,
            c: cols[k % 6],
            life: 2 + Math.random(),
          });
        wheelRes.textContent = txt;
        wheelRes.style.color = ["#2c4a55", "#2f7d3a", "#6a3fc0", "#c48a00"][W2.tier];
        setOk(true);
        if (audioCtx) {
          [
            [523.25, 0],
            [659.25, 0.1],
            [783.99, 0.2],
            [1046.5, 0.32],
          ].forEach(([f, d]) => tone(f, 0.25, "triangle", 0.07, d));
          if (W2.tier >= 2)
            [
              [1318.5, 0.5],
              [1568, 0.6],
            ].forEach(([f, d]) => tone(f, 0.3, "triangle", 0.05, d));
        }
        saveGame();
        updDots();
      };
      requestAnimationFrame(anim);
    }
    wheelOk.addEventListener("click", () => {
      wheelBox.hidden = true;
      dList.hidden = false;
      fortuneWheel.done = 0;
      renderDaily();
    });
    function openDaily() {
      tune.hidden = true;
      wheelBox.hidden = true;
      dList.hidden = false;
      renderDaily();
      dailyEl.hidden = false;
      paused = true;
      touch = null;
    }
    document.getElementById("dClose").addEventListener("click", () => {
      if (spinning) return;
      dailyEl.hidden = true;
      paused = false;
    });
    dailyEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    let dTrack = 0;
    function updateDaily(dt) {
      const sp = Math.hypot(boat.vx, boat.vy);
      if (partie.sinking || sp < 25) return;
      dTrack += dt;
      if (dTrack >= 1) {
        const k = dTrack;
        dTrack = 0;
        if (isNight()) dailyProg("night", k);
        dailyProg("sail", sp * k);
      }
    }
    setInterval(checkDay, 60000);

    // ================= VENDEUR AMBULANT (défis du jour) =================
    // À l'entrée du ponton, côté plage. Arrive au matin, repart au coucher du soleil.
    const MERCH = {
      x: HOME.x - HOME.r * 0.38,
      y: HOME.y + HOME.r * 0.27,
      here: false,
      walk: 1,
      scr: { x: -999, y: -999 },
    };
    function merchPresent() {
      return false;
    } // Le marin ne vit plus sur l'île, ses défis sont au comptoir
    function updateMerchant(dt) {
      const h = merchPresent();
      if (h !== MERCH.here) {
        MERCH.here = h;
        MERCH.walk = 0;
      }
      MERCH.walk = Math.min(1, MERCH.walk + dt / 3);
      if (MERCH.here) merchWander(dt);
    }
    // Le marin à la roue se promène autour de l'île ; il s'arrête quand l'aventurier s'approche
    function merchWander(dt) {
      const M = MERCH;
      M.ph = (M.ph || 0) + dt;
      if (M.tx == null) {
        M.tx = M.x;
        M.ty = M.y;
        M.wait = 2;
      }
      if (foot.on && foot.is && foot.is.home && Math.hypot(foot.x - M.x, foot.y - M.y) < 60) {
        M.moving = false;
        M.dir = foot.x < M.x ? -1 : 1;
        return;
      }
      if (M.wait > 0) {
        M.wait -= dt;
        M.moving = false;
        return;
      }
      const dx = M.tx - M.x,
        dy = M.ty - M.y,
        d = Math.hypot(dx, dy);
      if (d < 2) {
        M.wait = 3 + Math.random() * 4;
        for (let k = 0; k < 12; k++) {
          const a = Math.random() * Math.PI * 2,
            r = HOME.r * (0.3 + Math.random() * 0.45),
            [x, y] = npcSafePoint(HOME.x + Math.cos(a) * r, HOME.y + Math.sin(a) * r);
          if (!blocked(x, y, 8) && Math.hypot(x - M.x, y - M.y) > 50) {
            M.tx = x;
            M.ty = y;
            break;
          }
        }
        return;
      }
      const px = M.x,
        py = M.y,
        f = { x: M.x, y: M.y, wait: 0, tx: M.tx, ty: M.ty };
      npcSafeStep(f, dx / d, dy / d, 14, dt);
      M.x = f.x;
      M.y = f.y;
      M.moving = true;
      M.dir = dx < 0 ? -1 : 1;
      M.stuck = Math.hypot(M.x - px, M.y - py) < 0.02 ? (M.stuck || 0) + dt : 0;
      if (M.stuck > 1.5) {
        M.tx = M.x;
        M.ty = M.y;
        M.stuck = 0;
      }
    }
    function drawMerchant(ox, oy, z) {
      // Marin ambulant remplaçant entièrement le kiosque forain.
      // Les récompenses quotidiennes et les sauvegardes restent inchangées.
      const near = typeof foot !== "undefined" && foot && foot.on;
      const phase = Math.sin(gameTime * 0.65),
        walkX = 0,
        walkY = 0;
      const X = MERCH.x + ox + walkX,
        Y = MERCH.y + oy + walkY;
      if (X < -75 || X > W + 75 || Y < -75 || Y > H + 75) {
        MERCH.scr = { x: -999, y: -999 };
        return;
      }
      if (!MERCH.here) {
        MERCH.scr = { x: -999, y: -999 };
        return;
      }
      // Marin vu de dessus, même gabarit et même style que les villageois (rotation dans le sens de la marche).
      {
        const step = MERCH.moving ? Math.sin(gameTime * 9) : 0;
        const mdir = MERCH.dir || 1;
        ctx.save();
        ctx.translate(X, Y - Math.abs(step) * 0.5);
        ctx.scale(2 * mdir, 2);
        ctx.fillStyle = "rgba(0,0,0,.20)";
        ctx.beginPath();
        ctx.ellipse(0, 4, 4.5, 2, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#2c241e";
        ctx.fillRect(-3, 1 + step * 0.7, 2.4, 3.5);
        ctx.fillRect(0.6, 1 - step * 0.7, 2.4, 3.5);
        ctx.fillStyle = "#214a76";
        ctx.beginPath();
        ctx.roundRect(-4.2, -4, 8.4, 7.4, 2);
        ctx.fill();
        ctx.fillStyle = "#e9e3d3";
        ctx.fillRect(-1.2, -4, 2.4, 5);
        ctx.fillStyle = "#e8bd5e";
        ctx.fillRect(-3.4, -1.2, 1, 1);
        ctx.fillRect(2.4, -1.2, 1, 1);
        ctx.fillStyle = "#e6bd91";
        ctx.beginPath();
        ctx.arc(0, -5, 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f4f1e8";
        ctx.beginPath();
        ctx.ellipse(0, -7.4, 3.7, 1.9, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#263c5d";
        ctx.fillRect(-3.5, -6.9, 7, 0.9);
        ctx.fillStyle = "#2b211b";
        ctx.fillRect(0.4, -4.6, 0.8, 0.9);
        ctx.fillRect(1.9, -4.6, 0.8, 0.9);
        ctx.fillStyle = "#efe2c6";
        ctx.fillRect(3.6, -2.4, 2.2, 3.6);
        ctx.fillStyle = "#b8873e";
        ctx.fillRect(3.4, -2.6, 2.6, 0.8);
        ctx.fillRect(3.4, 1, 2.6, 0.8);
        ctx.restore();
      }
      MERCH.scr = { x: X * z, y: Y * z };
      if (dailyReady()) {
        const by = Y - 38 + Math.sin(gameTime * 3) * 1.5;
        ctx.fillStyle = "#fff7e5";
        ctx.beginPath();
        ctx.ellipse(X, by, 13, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#63472d";
        ctx.font = "bold 12px system-ui";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("…", X, by - 1);
      }
    }
    function tapMerchant(e) {
      if (
        MERCH.scr.x < -900 ||
        Math.hypot(e.clientX - MERCH.scr.x, e.clientY - MERCH.scr.y) > Math.max(36, 30 * zoomCur)
      )
        return false;
      audio();
      if (!merchPresent()) {
        toast.textContent = "Le marin revient au matin";
        toast.style.color = "#ffe9b0";
        biomeBannerT = 2;
        return true;
      }
      if (!docked()) {
        toast.textContent = "Accoste pour parler au marin";
        toast.style.color = "#ffe9b0";
        biomeBannerT = 2;
        return true;
      }
      openDaily();
      return true;
    }

    // ================= PLACE DU MARCHÉ (entrée du ponton) =================
    const MARKET = {
      x: HOME.x + HOME.r * 0.66,
      y: HOME.y,
      stalls: [
        {
          k: "shop",
          x: HOME.x + HOME.r * 0.6,
          y: HOME.y - 50,
          c: ["#2a6fb0", "#f4efe0"],
          icon: "anchor",
          name: "Comptoir",
        },
        {
          k: "atelier",
          x: HOME.x + HOME.r * 0.47,
          y: HOME.y + 54,
          c: ["#3f8a52", "#f4efe0"],
          icon: "hammer",
          name: "Établi",
        },
      ],
      folk: [], // Île d'aventurier, plus de villageois
      gulls: [
        { x: HOME.x + HOME.r * 0.47, y: HOME.y - 20, f: 0 },
        { x: HOME.x + HOME.r * 0.76, y: HOME.y + 58, f: 0 },
      ],
      scr: [],
    };
    const SHOP_STALL = MARKET.stalls[0],
      SHOP_HULL_SCALE = 1.3; // (2.6.265 : un peu plus grande, 1,16 avant)
    const SHOP_ENTRANCE = { x: SHOP_STALL.x + 2 * SHOP_HULL_SCALE, y: SHOP_STALL.y + 27 * SHOP_HULL_SCALE };
    if(new URLSearchParams(location.search).get("test")==="1")window.__merArtShopAnchor=()=>({...SHOP_ENTRANCE});
    const MK_WP = [
      [-0.05, -0.12],
      [0.05, 0.1],
      [0.14, -0.02],
      [-0.08, 0.05],
      [0.1, -0.18],
      [0.08, 0.18],
    ].map(([a, b]) => [HOME.x + HOME.r * (0.66 + a), HOME.y + HOME.r * b]);
    function fireSpot() {
      const a = Math.random() * Math.PI * 2;
      return [CAMP.x + Math.cos(a) * 30, CAMP.y + Math.sin(a) * 26];
    }
    // Zone sûre des villageois : marge intérieure conservatrice par rapport au rivage.
    function npcSafePoint(x, y) {
      // Utiliser le contour réel de l'île, et non un cercle approximatif.
      if (!Number.isFinite(x) || !Number.isFinite(y)) return [HOME.x, HOME.y];
      const dx = x - HOME.x,
        dy = y - HOME.y,
        d = Math.hypot(dx, dy);
      if (d < 0.001) return [HOME.x, HOME.y];
      const shore = radiusAt(islands[0], Math.atan2(dy, dx));
      const limit = Math.max(0, Math.min(HOME.r * 0.78, shore * 0.82 - 8));
      return d <= limit ? [x, y] : [HOME.x + (dx / d) * limit, HOME.y + (dy / d) * limit];
    }
    function npcOnLand(x, y) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
      const dx = x - HOME.x,
        dy = y - HOME.y,
        d = Math.hypot(dx, dy);
      const coast = radiusAt(islands[0], Math.atan2(dy, dx));
      return d < Math.max(0, Math.min(HOME.r * 0.78, coast * 0.82 - 8));
    }
    function npcSafeStep(f, dx, dy, speed, dt) {
      // Chaque pas reste sur la terre et hors des batiments.
      const step = Math.min(Math.max(dt, 0), 0.05) * speed;
      if (!Number.isFinite(dx) || !Number.isFinite(dy) || step <= 0) return;
      const nx = f.x + dx * step,
        ny = f.y + dy * step;
      if (npcOnLand(nx, ny) && !blocked(nx, ny, 3)) {
        f.x = nx;
        f.y = ny;
        return;
      }
      // Essai sur chaque axe pour contourner un obstacle sans teleportation.
      if (npcOnLand(nx, f.y) && !blocked(nx, f.y, 3)) {
        f.x = nx;
        return;
      }
      if (npcOnLand(f.x, ny) && !blocked(f.x, ny, 3)) {
        f.y = ny;
        return;
      }
      // L'habitant patiente avant de choisir une nouvelle destination.
      f.wait = 1.2;
      f.tx = f.x;
      f.ty = f.y;
    }
    // Villageois fixes à leur poste le jour ; ils ne se déplacent qu'au matin (vers le poste), au soir (vers le feu s'il brûle) et à la nuit (chez eux).
    function npcPhase() {
      const p = (partie.dayT % DAY_LENGTH) / DAY_LENGTH;
      return p < 0.64 || p > 0.96 ? "jour" : p < 0.8 && FIRE.t > 0 ? "soir" : "nuit";
    } // soirée au feu s'il brûle, puis coucher
    function npcRoutine(f, post, home, speed, dt, fixed) {
      f.ph += dt;
      const ph = fixed ? "jour" : npcPhase();
      if (f.phase !== ph) {
        f.phase = ph;
        const w = ph === "jour" ? post : ph === "soir" ? fireSpot() : home;
        [f.tx, f.ty] = npcSafePoint(w[0], w[1]);
        f.wait = Math.random() * 2.5;
        f.arrived = false;
      }
      if (f.wait > 0 && !f.arrived) {
        f.wait -= dt;
        if (f.wait > 0) return;
        f.wait = 0;
      }
      if (f.arrived) {
        f.wait = 99;
        f.gT = (f.gT == null ? 3 + Math.random() * 5 : f.gT) - dt;
        if (f.gest > 0) f.gest -= dt;
        if (f.gT <= 0) {
          f.gest = 1.4;
          f.gT = 5 + Math.random() * 5;
        }
        return;
      }
      const dx = f.tx - f.x,
        dy = f.ty - f.y,
        d = Math.hypot(dx, dy);
      if (d < 1.5) {
        f.arrived = true;
        f.wait = 99;
        f.social = 2.5;
        if (ph === "jour") f.dir = f.x < post[2] ? 1 : -1;
        else if (ph === "soir") f.dir = f.x < CAMP.x ? 1 : -1;
        return;
      }
      npcSafeStep(f, dx / d, dy / d, speed, dt);
      f.social = 0;
      f.a = Math.atan2(dy, dx);
    }
    function marketPost(i) {
      const st = MARKET.stalls;
      return i === 0
        ? [st[0].x - 6, st[0].y + 24, st[0].x]
        : i === 1
          ? [MARKET.x + 44, MARKET.y + 18, DOCK.x]
          : [st[1].x + 6, st[1].y + 24, st[1].x];
    }
    function updateMarket(dt) {
      for (const [i, f] of MARKET.folk.entries())
        npcRoutine(f, marketPost(i), [MARKET.x - 17 + i * 7, MARKET.y + 20 + i * 8], 14, dt, true); // Ils attendent à côté de leur stand
      for (const g of MARKET.gulls) {
        if (g.f > 0) g.f -= dt;
        else if (Math.hypot(boat.x - g.x, boat.y - g.y) < 60 || Math.random() < dt * 0.05) g.f = 1.2;
      }
    }
    function drawIcon(k, x, y, r) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "rgba(255,255,255,.95)";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "rgba(60,40,20,.5)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (k === "coin") {
        ctx.fillStyle = "#e8b830";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.62, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "#a87a10";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = "#a87a10";
        ctx.font = `900 ${r * 0.8}px Nunito, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", 0, 0.5);
      } else if (k === "anchor") {
        ctx.strokeStyle = "#2a4a6a";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, -r * 0.42, r * 0.16, 0, 7);
        ctx.moveTo(0, -r * 0.26);
        ctx.lineTo(0, r * 0.5);
        ctx.moveTo(-r * 0.32, -r * 0.1);
        ctx.lineTo(r * 0.32, -r * 0.1);
        ctx.moveTo(-r * 0.5, r * 0.18);
        ctx.quadraticCurveTo(0, r * 0.75, r * 0.5, r * 0.18);
        ctx.stroke();
      } else if (k === "brush") {
        ctx.rotate(-0.7);
        ctx.fillStyle = "#8a5a2e";
        ctx.fillRect(-1, -r * 0.05, 2.2, r * 0.62);
        ctx.fillStyle = "#b8bfc6";
        ctx.fillRect(-1.6, -r * 0.2, 3.4, r * 0.18);
        ctx.fillStyle = "#3f8a52";
        ctx.beginPath();
        ctx.moveTo(-1.8, -r * 0.2);
        ctx.lineTo(1.8, -r * 0.2);
        ctx.lineTo(0, -r * 0.62);
        ctx.fill();
      } else if (k === "hammer") {
        ctx.rotate(-0.7);
        ctx.fillStyle = "#8a5a2e";
        ctx.fillRect(-1, -r * 0.2, 2.2, r * 1.05);
        ctx.fillStyle = "#5b6670";
        ctx.fillRect(-r * 0.45, -r * 0.5, r * 0.9, r * 0.36);
      } else {
        ctx.strokeStyle = "#8a5a2e";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.6, 0, 7);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + gameTime;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6);
          ctx.stroke();
        }
        ctx.fillStyle = "#c0392b";
        ctx.beginPath();
        ctx.moveTo(-2, -r * 0.95);
        ctx.lineTo(2, -r * 0.95);
        ctx.lineTo(0, -r * 0.55);
        ctx.fill();
      }
      ctx.restore();
    }
    function personTop(col, hat, extra) {
      // personnage vu de dessus, regard vers +y (vers le client)
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 3.6, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "#e9bf95";
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-4.5, 0.5);
      ctx.lineTo(-3.5, 3.5);
      ctx.moveTo(4.5, 0.5);
      ctx.lineTo(3.5, 3.5);
      ctx.stroke();
      ctx.fillStyle = "#e9bf95";
      ctx.beginPath();
      ctx.arc(0, 0.4, 2.5, 0, 7);
      ctx.fill();
      if (hat) hat();
      if (extra) extra();
    }
    const STALL_C = {};
    // Epave basse sur le sable, dessinée aux mêmes proportions que les étals historiques.
    // L'atelier = un bateau en réparation sur ses cales, dans le style du comptoir
    const SPR=merCreateSpriteStore(32*1024*1024,256,(b,n)=>window.__merBoundedCache(b,n));
    window.__merWorldSpriteStats=()=>SPR.stats();
    function outlinedSprite(key, w, h, fn, contour = 3.3) {
      const c = spriteOf(key, w, h, fn);
      if (!c.outlined) {
        c.outlined = true;
        uiIconOutline(c, contour);
      }
      return c;
    }
    function spriteOf(key, w, h, fn) {
      let c = SPR.get(key);
      if (!c) {
        const K = 3;
        const surface=merCreateSurface(w,h,K,Math.floor);c=surface.cv;const g=surface.g;
        g.setTransform(K, 0, 0, K, (w * K) / 2, (h * K) / 2);
        const o = ctx;
        ctx = g;
        try {
          fn(0, 0);
        } finally {
          ctx = o;
        }
        SPR.put(key,c);
      }
      return c;
    }
    // Le bateau en réparation et l'épave du comptoir sont dessinés une fois puis réutilisés

    function drawShoreWreck(X, Y) {
      const k = SHOP_HULL_SCALE;
      // léger halo clair qui détache la coque de l'herbe
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(softDot("255,246,220"), X - 62 * k, Y - 44 * k, 124 * k, 80 * k);
      ctx.restore();
      // ombre portée au sol, plus franche, décalée vers le bas à droite (relief)
      ctx.fillStyle = `rgba(20,30,24,${0.18 + 0.16 * (sun?.a ?? 1)})`;
      ctx.beginPath();
      ctx.ellipse(X + 8 * k, Y + 14 * k, 48 * k, 10 * k, 0, 0, 7);
      ctx.fill();
      const art=!!window.__merLiveArtPreview;
      const spr = outlinedSprite("shop-hull-relief"+(art?"-art32":""), 150, 120, art?()=>{paintShoreWreckRelief(0,0);merShopArchitecture(ctx,.85);if(new URLSearchParams(location.search).get("test")==="1"){const seen=window.__merLiveArtBuildings||(window.__merLiveArtBuildings={});seen.shop=true;}}:paintShoreWreckRelief, 4.2);
      // relief : une silhouette sombre décalée en bas à droite (épaisseur) et un liseré clair en haut à gauche
      const teinte = (col) => {
        const key = "shop-teinte-" + col+(art?"-art32":"");
        let cached=SPR.get(key);
        if (!cached) {
          const t = document.createElement("canvas");
          t.width = spr.width;
          t.height = spr.height;
          const g = t.getContext("2d");
          g.drawImage(spr, 0, 0);
          g.globalCompositeOperation = "source-in";
          g.fillStyle = col;
          g.fillRect(0, 0, t.width, t.height);
          cached=SPR.put(key,t);
        }
        return cached;
      };
      ctx.drawImage(teinte("rgba(40,24,14,.55)"), X - 75 * k + 2.5, Y - 60 * k + 3, 150 * k, 120 * k);
      ctx.drawImage(teinte("rgba(255,240,205,.6)"), X - 75 * k - 1.6, Y - 60 * k - 1.6, 150 * k, 120 * k);
      ctx.drawImage(spr, X - 75 * k, Y - 60 * k, 150 * k, 120 * k);
    }

    function drawUtilityHull(c, x, y, k, kind, heading = 0) {
      c.save();
      c.translate(x, y);
      c.scale(Math.cos(heading) < 0 ? -k : k, k);
      iconOval(c, 0, 4, 37, 6, "#17383e55");
      if (kind === "raft") {
        iconShape(
          c,
          [
            [-28, -7],
            [20, -8],
            [30, -4],
            [27, 4],
            [-28, 4],
          ],
          "#977352",
          "#503c32",
        );
        for (let i = 0; i < 7; i++) iconOval(c, -24 + i * 8, 2, 3.4, 2.8, "#be986b", 0, "#654733");
        for (const x of [-17, 18])
          adventurerLine(c, "#e3c79b", 1.6, () => {
            c.moveTo(x - 3, -8);
            c.lineTo(x, 4);
          });
      } else {
        adventurerForm(
          c,
          kind === "merchant" ? "#587875" : "#966447",
          () => {
            c.moveTo(-34, -11);
            c.quadraticCurveTo(-2, -4, 22, -13);
            c.lineTo(35, -19);
            c.quadraticCurveTo(29, 1, 15, 4);
            c.lineTo(-22, 4);
            c.quadraticCurveTo(-31, 1, -34, -11);
          },
          "#392d2c",
        );
        for (const y of [-6, -1])
          adventurerLine(c, "#d4af7f", 0.85, () => {
            c.moveTo(-27, y);
            c.quadraticCurveTo(3, y + 5, 29, y - 7);
          });
        if (kind === "merchant") {
          for (const x of [-22, 9])
            adventurerLine(c, "#523c30", 2, () => {
              c.moveTo(x, -8);
              c.lineTo(x, -29);
            });
          iconShape(
            c,
            [
              [-27, -26],
              [-21, -33],
              [9, -33],
              [17, -26],
            ],
            "#ba6654",
            "#57382d",
          );
          for (const x of [-20, -10, 0, 10])
            adventurerLine(c, "#f0cd94", 2, () => {
              c.moveTo(x, -31);
              c.lineTo(x + 3, -26);
            });
        } else
          for (const x of [14, 19, 24])
            adventurerLine(c, "#e5bc83", 1.5, () => {
              c.moveTo(x, -15);
              c.quadraticCurveTo(x + 5, -9, x - 2, -2);
            });
      }
      c.restore();
    }
    // 2.6.265 : l'épave-boutique d'origine, mise en relief : ombre portée plus franche au sol,
    // lumière venue d'en haut à gauche et ombre à droite sur tout le dessin, contour plus marqué
    function paintShoreWreckRelief(X, Y) {
      paintShoreWreck(X, Y);
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      const g = ctx.createLinearGradient(X - 40, Y - 40, X + 40, Y + 30);
      g.addColorStop(0, "rgba(255,236,200,.6)");
      g.addColorStop(0.42, "rgba(255,236,200,0)");
      g.addColorStop(0.58, "rgba(30,16,8,0)");
      g.addColorStop(1, "rgba(30,16,8,.6)");
      ctx.fillStyle = g;
      ctx.fillRect(X - 75, Y - 60, 150, 120);
      // reflet sur le haut du bastingage
      const h = ctx.createLinearGradient(0, Y - 30, 0, Y - 14);
      h.addColorStop(0, "rgba(255,244,215,.5)");
      h.addColorStop(1, "rgba(255,244,215,0)");
      ctx.fillStyle = h;
      ctx.fillRect(X - 40, Y - 30, 84, 16);
      ctx.restore();
    }
    function paintShoreWreck(X, Y) {
      wreck(ctx, X, Y + 7, 0.76, 0, 0);
      iconShape(
        ctx,
        [
          [X - 33, Y + 9],
          [X - 10, Y + 9],
          [X - 10, Y + 15],
          [X - 33, Y + 15],
        ],
        "#a7805d",
        "#58473a",
      );
      ctx.strokeStyle = "#655040";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(X - 26, Y + 12);
      ctx.lineTo(X - 17, Y + 4);
      ctx.moveTo(X - 24, Y + 4);
      ctx.lineTo(X - 17, Y + 8);
      ctx.stroke();
      iconShape(
        ctx,
        [
          [X - 6, Y - 2],
          [X + 9, Y - 2],
          [X + 10, Y + 18],
          [X - 6, Y + 18],
        ],
        "#44352f",
        "#88634e",
      );
      for (const [i, w] of [
        [0, 16],
        [1, 20],
        [2, 24],
      ]) {
        const y = Y + 16 + i * 3;
        iconShape(
          ctx,
          [
            [X + 2 - w / 2, y],
            [X + 2 + w / 2, y],
            [X + 2 + w / 2, y + 3],
            [X + 2 - w / 2, y + 3],
          ],
          "#b48a65",
          "#5b4838",
        );
      }
      merVillageShop(ctx,X,Y);
    }
    function merShopArchitecture(c,amount){
      const a=Math.max(0,Math.min(1,Number(amount)||0));if(!a)return;
      c.save();try{
        c.globalAlpha*=a;c.globalCompositeOperation="source-atop";c.lineCap="round";
        c.fillStyle="rgba(39,26,22,.55)";c.fillRect(-5,-1,13,3);
        for(const x of [-8,11]){const g=c.createLinearGradient(x,0,x+2,0);g.addColorStop(0,"#dfb47a");g.addColorStop(1,"#735036");c.fillStyle=g;c.fillRect(x,1,2,14);}
        c.strokeStyle="#d6b77d";c.lineWidth=.65;c.beginPath();c.moveTo(-7,-10);c.lineTo(-7,-6);c.lineTo(7,-6);c.stroke();
        for(const y of [18,21,24]){c.strokeStyle="rgba(250,220,170,.62)";c.lineWidth=.55;c.beginPath();c.moveTo(-4-(y-18)*.5,y);c.lineTo(8+(y-18)*.5,y);c.stroke();}
        c.strokeStyle="rgba(245,205,147,.56)";c.lineWidth=.6;c.beginPath();c.moveTo(-31,11);c.quadraticCurveTo(-22,10,-12,11);c.stroke();
        c.fillStyle="#5c4232";for(const x of [-30,-13]){c.beginPath();c.arc(x,13,.65,0,Math.PI*2);c.fill();}
      }finally{c.restore();}
    }
    window.__merVillageShopSprite=(before,finish=0)=>{
      const cv=document.createElement("canvas"),K=3;cv.width=150*K;cv.height=120*K;
      const old=ctx,flag=merVillageBefore;ctx=cv.getContext("2d");ctx.setTransform(K,0,0,K,75*K,60*K);
      try{merVillageBefore=before;paintShoreWreckRelief(0,0);if(!before&&finish)merShopArchitecture(ctx,finish);}finally{ctx=old;merVillageBefore=flag;}uiIconOutline(cv,4.2);return cv;
    };
    function drawStall(st, X, Y) {
      if (st.k === "shop") {
        drawShoreWreck(X, Y);
        return;
      }
      if (st.k === "atelier") {
        drawEtabli(X, Y);
        return;
      }
      ctx.save();
      ctx.translate(X, Y);
      ctx.scale(1.5, 1.5);
      /* Ombre douce et arrondie */ ctx.fillStyle = `rgba(0,30,10,${sun.a * 0.28})`;
      ctx.beginPath();
      ctx.roundRect(-19 + sun.x * 5, -13 + sun.y * 5, 38, 27, 8);
      ctx.fill();
      ctx.fillStyle = `rgba(0,30,10,${sun.a * 0.3})`;
      ctx.beginPath();
      ctx.roundRect(-16 + sun.x * 4, -10 + sun.y * 4, 32, 21, 5);
      ctx.fill();
      ctx.restore();
      const on = darkness() > 0.15,
        key = st.k + (on ? 1 : 0);
      let c = STALL_C[key];
      if (!c) {
        const K = 3,
          S = 72;
        c = document.createElement("canvas");
        c.width = c.height = S * K;
        const g = c.getContext("2d");
        g.setTransform(K, 0, 0, K, (S * K) / 2, (S * K) / 2);
        drawStallTo(g, st, on);
        STALL_C[key] = c;
      }
      ctx.drawImage(c, X - 36, Y - 36, 72, 72);
    }
    function drawStallTo(g, st, dkOn) {
      const dk = dkOn ? 1 : 0;
      g.save();
      g.scale(1.5, 1.5);
      g.fillStyle = "#735038";
      g.fillRect(-17, 7, 34, 10);
      g.fillStyle = "#ba875a";
      g.fillRect(-16, 11, 32, 5);
      g.fillStyle = "#66452f";
      for (const x of [-16, 14]) g.fillRect(x, 11, 2, 9);
      const woodG=g.createLinearGradient(-17,-12,17,12);woodG.addColorStop(0,"#dfb47d");woodG.addColorStop(.5,"#b98552");woodG.addColorStop(1,"#775038");g.fillStyle=woodG;g.fillRect(-17,-12,34,24);g.save();g.strokeStyle="rgba(255,221,167,.45)";g.lineWidth=.8;g.strokeRect(-16.5,-11.5,33,23);g.strokeStyle="rgba(53,34,23,.5)";for(let yy=-6;yy<12;yy+=6){g.beginPath();g.moveTo(-17,yy);g.lineTo(17,yy);g.stroke();}g.restore();g.strokeStyle="rgba(82,49,29,.28)";g.lineWidth=.45;for(let q=0;q<12;q++){let x=-16+q*2.7;g.beginPath();g.moveTo(x,-11);g.bezierCurveTo(x+1,-4,x-1,4,x+.4,11);g.stroke();}
      g.strokeStyle = "#8a5a33";
      g.lineWidth = 0.6;
      for (let x = -17; x < 17; x += 4) {
        g.beginPath();
        g.moveTo(x, -12);
        g.lineTo(x, 12);
        g.stroke();
      }
      if (st.k === "shop") {
        // ---- shipchandler ----
        for (let i = 0; i < 7; i++) {
          g.fillStyle = i % 2 ? "#f4efe0" : "#2a6fb0";
          g.fillRect(-18 + i * 5.2, -15, 5.2, 8);
        }
        g.fillStyle = "rgba(0,0,0,.15)";
        g.fillRect(-18, -7, 36.4, 1.5);
        g.save();
        g.translate(0, -3);
        personTop(
          "#3a5a7a",
          () => {
            g.fillStyle = "#1d3a6b";
            g.beginPath();
            g.arc(0, 0.2, 2.7, Math.PI, 0);
            g.fill();
            g.fillStyle = "#f4efe0";
            g.fillRect(-2.7, 0.2, 5.4, 0.9);
          },
          () => {
            g.fillStyle = "#7a4a24";
            g.fillRect(-2.5, 1.5, 5, 2.4);
          },
        );
        g.restore();
        g.fillStyle = "#8a5a33";
        g.fillRect(-17, 3, 34, 5);
        g.fillStyle = "#a8713d";
        g.fillRect(-17, 3, 34, 1.5);
        // râtelier de cannes
        g.strokeStyle = "#6b4423";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(-16, -6);
        g.lineTo(-16, 2);
        g.stroke();
        for (let k = 0; k < 3; k++) {
          g.strokeStyle = ["#c9925a", "#8a6a48", "#2b2b2b"][k];
          g.lineWidth = 0.9;
          g.beginPath();
          g.moveTo(-15 + k * 1.6, 2);
          g.lineTo(-11 + k * 1.6, -10);
          g.stroke();
          g.fillStyle = "#8a9098";
          g.beginPath();
          g.arc(-14.4 + k * 1.6, 0, 0.9, 0, 7);
          g.fill();
        }
        // cordages
        for (const [cx, cy] of [
          [12, -3],
          [9, 5.5],
        ]) {
          g.strokeStyle = "#c8a46a";
          g.lineWidth = 0.9;
          for (let r = 1; r < 4; r += 1) {
            g.beginPath();
            g.arc(cx, cy, r, 0, 7);
            g.stroke();
          }
        }
        // toiles à voile et tonneau de clous
        g.fillStyle = "#efe2c6";
        g.fillRect(-9, 4, 6, 2.4);
        g.fillRect(-9, 6.6, 6, 2.4);
        g.strokeStyle = "#c8b48c";
        g.lineWidth = 0.4;
        g.strokeRect(-9, 4, 6, 2.4);
        g.strokeRect(-9, 6.6, 6, 2.4);
        g.fillStyle = "#7a4a24";
        g.beginPath();
        g.arc(1, 6.2, 3, 0, 7);
        g.fill();
        g.fillStyle = "#8a9098";
        for (let k = 0; k < 5; k++) {
          g.fillRect(-0.6 + Math.cos(k * 1.3) * 1.4, 5.8 + Math.sin(k * 1.3) * 1.4, 0.8, 0.8);
        }
        // ancre devant
        g.save();
        g.translate(0, 14);
        g.strokeStyle = "#5b6670";
        g.lineWidth = 1.6;
        g.lineCap = "round";
        g.beginPath();
        g.arc(0, -3, 1.3, 0, 7);
        g.moveTo(0, -1.7);
        g.lineTo(0, 4);
        g.moveTo(-3, -0.5);
        g.lineTo(3, -0.5);
        g.moveTo(-4, 2);
        g.quadraticCurveTo(0, 6.5, 4, 2);
        g.stroke();
        g.restore();
      } else {
        // ---- charpentière-peintre ----
        for (let i = 0; i < 7; i++) {
          g.fillStyle = i % 2 ? "#f4efe0" : "#3f8a52";
          g.fillRect(-18 + i * 5.2, -15, 5.2, 8);
        }
        g.fillStyle = "rgba(0,0,0,.15)";
        g.fillRect(-18, -7, 36.4, 1.5);
        // corde à pavillons d'exemple
        g.strokeStyle = "rgba(60,40,20,.7)";
        g.lineWidth = 0.5;
        g.beginPath();
        g.moveTo(-17, -6);
        g.quadraticCurveTo(0, -3, 17, -6);
        g.stroke();
        LOOK_FLAG.slice(0, 6).forEach((f, k) => {
          const fx2 = -14 + k * 5.5,
            fy2 = -5 + Math.sin(k) * 0.4;
          g.fillStyle = f.c[0];
          g.fillRect(fx2, fy2, 3.6, 4);
          if (f.c[1]) {
            g.fillStyle = f.c[1];
            g.fillRect(fx2, fy2 + 1.5, 3.6, 1);
          }
        });
        g.save();
        g.translate(4, 1);
        personTop(
          "#c86a3a",
          () => {
            g.fillStyle = "#6a3e22";
            g.beginPath();
            g.arc(0, -0.6, 2.6, Math.PI * 1.05, Math.PI * 1.95);
            g.fill();
            g.beginPath();
            g.arc(0, -2.6, 1.2, 0, 7);
            g.fill();
          },
          () => {
            g.strokeStyle = "#e8c230";
            g.lineWidth = 0.8;
            g.beginPath();
            g.moveTo(2, -1.5);
            g.lineTo(3.8, 0.5);
            g.stroke();
          },
        );
        g.restore();
        // établi : planches et scie
        g.fillStyle = "#8a5a33";
        g.fillRect(-17, 5, 34, 5);
        g.fillStyle = "#d8b07a";
        g.fillRect(-15, 5.6, 14, 1.4);
        g.fillRect(-15, 7.6, 12, 1.4);
        g.fillStyle = "#b8bfc6";
        g.beginPath();
        g.moveTo(2, 6);
        g.lineTo(12, 6);
        g.lineTo(12, 8.6);
        g.lineTo(2, 7.2);
        g.fill();
        g.fillStyle = "#7a4a24";
        g.fillRect(12, 5.4, 3, 3.6);
        // pots de peinture aux couleurs de coque
        LOOK_HULL.forEach((h, k) => {
          const px = -15 + k * 3.6,
            py = -1;
          g.fillStyle = "#6a737c";
          g.beginPath();
          g.arc(px, py, 1.6, 0, 7);
          g.fill();
          g.fillStyle = h.c[0];
          g.beginPath();
          g.arc(px, py, 1.15, 0, 7);
          g.fill();
        });
        // petite figure de proue exposée (hibou)
        g.save();
        g.translate(13, -1);
        g.fillStyle = "#6b4423";
        g.fillRect(-1, 1, 2, 3);
        g.fillStyle = "#8a6a48";
        g.beginPath();
        g.ellipse(0, 0, 2.4, 2, 0, 0, 7);
        g.fill();
        g.fillStyle = "#ffe08a";
        g.beginPath();
        g.arc(-0.8, -0.4, 0.7, 0, 7);
        g.arc(0.8, -0.4, 0.7, 0, 7);
        g.fill();
        g.restore();
        // copeaux au sol
        g.strokeStyle = "#e8c890";
        g.lineWidth = 0.7;
        for (let k = 0; k < 6; k++) {
          const cx = -12 + k * 5 + Math.sin(k * 3) * 2,
            cy = 13 + Math.cos(k * 2) * 1.5;
          g.beginPath();
          g.arc(cx, cy, 1.1, 0, 4.5);
          g.stroke();
        }
      }
      // lanterne
      g.fillStyle = "#3a2a1a";
      g.fillRect(14, -17, 4, 4);
      g.fillStyle = dk > 0.15 ? "#ffe08a" : "#c9b27a";
      g.fillRect(14.8, -16.2, 2.4, 2.4);
      g.restore();
    }
    // Plateformes marchandes sur pilotis (habillage visuel, sans deplacer les interactions).
    // Vie du village : reactions visuelles discretes, sans etat persistant.
    // Habitants : silhouette et détails cohérents avec le héros, sans nouveau sprite ni sauvegarde.
    function drawRoleVillager(f, X, Y, i) {
      drawFolk2(
        f,
        X,
        Y,
        f.outfit ||
          ["Marchande", "Pêcheur", "Charpentier", "Garde forestière", "Habitant du port"][i] ||
          "Habitant du port",
      );
      drawVillagerReaction(f, X, Y, i);
      return;
    }
    function drawVillagerReaction(f, X, Y, i) {
      if (!foot.on || !foot.is || !foot.is.home) return;
      const distance = Math.hypot(foot.x - f.x, foot.y - f.y);
      const near = distance < 42;
      const resting = f.wait > 0;
      if (!near && !resting) return;
      const active = near || (resting && Math.sin(gameTime * 0.7 + i * 2) > 0.82);
      if (!active) return;
      const by = Y - 23 + Math.sin(gameTime * 2 + i) * 1.2;
      ctx.save();
      ctx.globalAlpha = near ? 0.92 : 0.65;
      ctx.fillStyle = "#fff5d9";
      ctx.beginPath();
      ctx.ellipse(X, by, 8.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff5d9";
      ctx.beginPath();
      ctx.moveTo(X - 2, by + 4);
      ctx.lineTo(X - 4, by + 9);
      ctx.lineTo(X + 2, by + 5);
      ctx.fill();
      ctx.fillStyle = "#79573b";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 10px system-ui";
      ctx.fillText(near ? "…" : i % 2 ? "♪" : "·", X, by);
      ctx.restore();
    }
    const portForeground = [];
    function drawAtDepth(x, y, width, draw) {
      if (foot.on && Math.abs(foot.x - x) < width && y > foot.y) portForeground.push({ y, draw });
      else draw();
    }
    function drawPortVillagers(ox, oy) {
      for (const [i, f] of village.folk.entries()) {
        if (f.x + ox < -60 || f.x + ox > W + 60 || f.y + oy < -60 || f.y + oy > H + 60) continue;
        drawAtDepth(f.x, f.y, 34, () => drawRoleVillager(f, f.x + ox, f.y + oy, i + 3));
      }
    }
    function drawMarket(ox, oy, z) {
      const X0 = MARKET.x + ox,
        Y0 = MARKET.y + oy;
      if (X0 < -160 || X0 > W + 160 || Y0 < -160 || Y0 > H + 160) {
        MARKET.scr = [];
        return;
      }
      const dk = darkness();
      const weather=window.__merLiveArtPreview&&window.__merArtWeather?window.__merArtWeather():null;
      const bend=offset=>weather?window.__merPreviewLighting.bend(gameTime,weather.strength,weather.angle,offset,weather.reduced):0;
      // Pas de dalle ni de pavage artificiel.
      // Le sable et la vegetation du terrain original restent visibles.
      // Quelques galets discrets, disperses sur le bord naturel de la plage.
      ctx.save();
      for (let i = 0; i < 17; i++) {
        const ang = i * 2.399963,
          rad = 19 + Math.sqrt((i + 1) / 18) * 55;
        const x = X0 + Math.cos(ang) * rad,
          y = Y0 + Math.sin(ang) * rad;
        ctx.fillStyle = i % 3 === 0 ? "rgba(225,206,169,.42)" : "rgba(173,154,120,.27)";
        ctx.beginPath();
        ctx.ellipse(x, y, 1.2 + (i % 3) * 0.5, 0.8 + (i % 2) * 0.4, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      // Transition douce et irreguliere entre la terre du marche et la plage.
      // Petites touffes en bordure uniquement, sans tracer une bande geometrique.
      ctx.save();
      for (let i = 0; i < 28; i++) {
        const u = (i + 0.5) / 28,
          yy = Y0 - 72 + u * 144;
        const xx = HOME.x + HOME.r * 0.55 + ox + Math.sin(i * 2.37) * 5;
        ctx.strokeStyle = i % 3 === 0 ? "rgba(107,145,76,.36)" : "rgba(69,134,77,.42)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(xx, yy + 2);
        const sw=bend(i*.71);
        ctx.lineTo(xx - 1.8+sw, yy - 2.5);
        ctx.moveTo(xx, yy + 2);
        ctx.lineTo(xx + 1.4+sw, yy - 3.5);
        ctx.stroke();
      }
      ctx.restore();
      // Corbeilles et petites plantes près des étals, sans collision.
      for (const st of MARKET.stalls) {
        if (st.k === "atelier") continue;
        const x = st.x + ox + 24,
          y = st.y + oy + 10;
        ctx.fillStyle = "#996b3f";
        ctx.fillRect(x - 4, y - 2, 8, 6);
        ctx.fillStyle = "#478b57";
        for (let j = 0; j < 4; j++) {
          ctx.beginPath();
          const sw=bend(st.x*.03+j*.6);
          ctx.ellipse(x + (j - 1.5) * 2+sw*.45, y - 4 - (j % 2) * 2, 2.2, 4, (j - 2) * 0.28+sw*.10, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Le relief et le sable existants remplacent la grande plateforme.
      // étals
      for (const st of MARKET.stalls)
        if (st.k !== "atelier") {
          const y = st.y + 12 * SHOP_HULL_SCALE;
          if (foot.on && foot.is.home && y > foot.y + 10)
            portForeground.push({ y, draw: () => drawStall(st, st.x + ox, st.y + oy) });
          else drawStall(st, st.x + ox, st.y + oy);
        }
      // (2.6.264 : les petits fanions entre deux poteaux, à droite du feu, sont retirés à la demande de Nicolas)
      // passants — rôles et animations légères
      for (const [i, f] of MARKET.folk.entries()) {
        const draw = () => drawRoleVillager(f, f.x + ox, f.y + oy, [0, 2, 1][i]);
        if (foot.on && foot.is.home && f.y > foot.y) portForeground.push({ y: f.y + 13, draw });
        else draw();
      }
      // mouettes
      for (const g of MARKET.gulls) {
        const X = g.x + ox,
          Y = g.y + oy - (g.f > 0 ? Math.sin(((1.2 - g.f) / 1.2) * Math.PI) * 16 : 0) - 5;
        const fl = g.f > 0 ? Math.sin(gameTime * 25) * 3 : 0;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(X, Y, 3, 2, 0, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(X - 1, Y);
        ctx.lineTo(X - 4, Y - 1 - fl);
        ctx.moveTo(X + 1, Y);
        ctx.lineTo(X + 4, Y - 1 - fl);
        ctx.stroke();
        ctx.fillStyle = "#e8a030";
        ctx.fillRect(X + 2.6, Y - 0.4, 1.4, 0.8);
      }
      // Lumières du comptoir et des étals au crépuscule : petits halos, sans nouvelle texture.
      if (darkness() > 0.2) {
        const alpha = Math.min(0.38, darkness() * 0.3);
        for (const st of MARKET.stalls) {
          if (st.k === "atelier") continue;
          const X = st.x + ox,
            Y = st.y + oy - 28;
          if(weather){
            // Use existing shop light anchors and the cached soft halo, not a new sprite per frame.
            const flicker=weather.reduced?1:.92+.08*Math.sin(gameTime*3+st.x);
            ctx.save();ctx.globalAlpha=alpha*flicker;ctx.drawImage(softDot("255,211,112"),X-10,Y-10,20,20);ctx.restore();
          }else{
            ctx.fillStyle = "rgba(255,211,112," + alpha + ")";
            ctx.beginPath();
            ctx.arc(X, Y, 7 + Math.sin(gameTime * 2 + st.x) * 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      // enseignes flottantes
      MARKET.scr = [];
      for (const st of MARKET.stalls) {
        if (st.k === "atelier") continue;
        const X = st.x + ox,
          Y = st.y + oy - 34 * SHOP_HULL_SCALE + Math.sin(gameTime * 2 + st.x) * 2;
        drawIcon(st.icon, X, Y, 9);
        MARKET.scr.push({ k: st.k, x: st.x + ox, y: st.y + oy - 6 });
      }
      if (MERCH.here && MERCH.walk >= 1 && !dailyReady())
        drawIcon("wheel", MERCH.x + ox + 18, MERCH.y + oy - 30 + Math.sin(gameTime * 2) * 2, 9);
    }
    function tapShopEntrance(e) {
      if (!canUseShoreAction() || fish.mode !== "idle") return false;
      const dx = e.clientX / zoomCur - lastOX - SHOP_STALL.x,
        dy = e.clientY / zoomCur - lastOY - SHOP_STALL.y;
      if (Math.abs(dx) > 41 * SHOP_HULL_SCALE || dy < -46 * SHOP_HULL_SCALE || dy > 24 * SHOP_HULL_SCALE)
        return false;
      if (shopEntryNearby()) enterShopInterior();
      else foot.goal = { k: "shopEntrance", ...SHOP_ENTRANCE };
      return true;
    }
    function tapMarket(e) {
      const z = zoomCur;
      for (const m of [...MARKET.scr, ...(workbench.scr ? [workbench.scr] : [])]) {
        if (foot.on && m.k === "shop") continue;
        if (Math.hypot(e.clientX - m.x * z, e.clientY - m.y * z) > Math.max(34, 26 * z)) continue;
        if (foot.on) {
          const st = MARKET.stalls.find((q) => q.k === m.k);
          if (Math.hypot(foot.x - st.x, foot.y - st.y) > 45) {
            foot.goal = { k: "stall", stall: m.k, x: st.x, y: st.y + 27 };
            return true;
          }
          enterIslandBuilding("atelier");
          return true;
        }
        audio();
        if (
          (!docked() && !foot.on) ||
          (m.k === "atelier" &&
            !foot.on &&
            Math.hypot(boat.x - PLACE.etabli.x, boat.y - PLACE.etabli.y) > 420)
        ) {
          toast.textContent = "Accoste pour utiliser " + (m.k === "shop" ? "le comptoir" : "ton établi");
          toast.style.color = "#ffe9b0";
          biomeBannerT = 2;
          return true;
        }
        openShop(m.k);
        return true;
      }
      return false;
    }

    // Ce que cette partie montre au reste du jeu
    return {
      bottles,
      drawMapIcon,
      hasMap,
      LEGENDS,
      renderLetters,
      makeTreasure,
      updateTreasure,
      updateDrift,
      epaves,
      creerEpave,
      drawTreasure,
      openTreasureMap,
      HOME_ORDER_POOL,
      FISH_ORDERS,
      fishingHour,
      fishOrderIndex,
      renderFishOrder,
      matchingFishOrder,
      HOME_ORDERS,
      renderHomeOrders,
      checkDay,
      dailyProg,
      dailyReady,
      openDaily,
      updateDaily,
      MERCH,
      merchPresent,
      updateMerchant,
      drawMerchant,
      tapMerchant,
      MARKET,
      SHOP_STALL,
      SHOP_HULL_SCALE,
      SHOP_ENTRANCE,
      npcSafePoint,
      npcSafeStep,
      npcPhase,
      npcRoutine,
      updateMarket,
      drawIcon,
      spriteOf,
      drawUtilityHull,
      drawRoleVillager,
      portForeground,
      drawAtDepth,
      drawPortVillagers,
      drawMarket,
      tapShopEntrance,
      tapMarket,
    };
  })();
});