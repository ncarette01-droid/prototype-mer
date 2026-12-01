        pos: () => village.well,
        cost: { g: 200, "r:pierre": 15, "r:planche": 10 },
        desc: "Un point d’eau douce pour le village et les équipages de passage.",
      },
      {
        k: "phare",
        name: "Phare",
        et: 3,
        pos: () => village.light,
        cost: { g: 600, "r:pierre": 30, "r:planche": 20, "r:fer": 6 },
        desc: "Éclaire le port la nuit, une flèche montre l’île quand tu es loin, les bouteilles arrivent plus souvent.",
      },
      {
        k: "chantier",
        name: "Chantier naval",
        et: 3,
        pos: () => village.yard,
        cost: { g: 1200, "r:planche": 40, "r:fer": 10, "r:lingot": 2 },
        desc: "Ouvre le chantier naval : les améliorations du bateau demandent 15 % de bois et de pierre en moins.",
      },
    ];
    plInit();
    function projNext() {
      return PROJ_DEF.find((P) => !harborProjects[P.k]);
    }
    function projCostTxt(c) {
      if (freePurchases()) return "Gratuit en bêta";
      const p = [];
      if (c.g) p.push(c.g + " or");
      for (const id in c)
        if (id !== "g") p.push(c[id] + " " + RESOURCES[id].name.toLowerCase() + " (" + resCount(id) + ")");
      return p.join(" + ");
    }
    function projCanPay(c) {
      return (
        freePurchases() ||
        (partie.gold >= (c.g || 0) && Object.entries(c).every(([id, n]) => id === "g" || resCount(id) >= n))
      );
    }
    const PCOST_G0 = {};
    function applyYard() {
      if (!Object.keys(PCOST_G0).length)
        for (const k in shipPartUpgradeCosts)
          PCOST_G0[k] = shipPartUpgradeCosts[k].map((c) => ({ bo: c.bo || 0, pi: c.pi || 0 }));
      const f = harborProjects.chantier ? 0.85 : 1;
      for (const k in shipPartUpgradeCosts)
        shipPartUpgradeCosts[k].forEach((c, i) => {
          c.bo = Math.ceil(PCOST_G0[k][i].bo * f);
          c.pi = Math.ceil(PCOST_G0[k][i].pi * f);
        });
    }

    function drawProjPlot(ox, oy) {
      return;
    }
    function drawSpyglassHint() {
      if (partie.outfit.utility !== "spyglass" || foot.on || partie.sinking || fish.mode !== "idle") return;
      let target = null;
      for (const b of schools) {
        if (b.stock <= 0) continue;
        const d = Math.hypot(b.x - boat.x, b.y - boat.y);
        if (d < (target?.d ?? 1100)) target = { x: b.x, y: b.y, d, label: "Banc" };
      }
      for (const e of [
        mistWreck,
        wreckAccessPoint(),
        ...SEA202.active.filter((e) => e.type === "wreck" || e.type === "abandoned"),
      ]) {
        if (!e) continue;
        const d = Math.hypot(e.x - boat.x, e.y - boat.y);
        if (d < (target?.d ?? 1100)) target = { x: e.x, y: e.y, d, label: "Épave" };
      }
      if (target) drawArrowTo(target.x, target.y, target.label, "#ffe5aa", 50);
    }
    // Flèche du phare : montre la direction de l’île quand on est loin.
    function drawHomeArrow() {
      if (!harborProjects.phare || foot.on || mine.on) return;
      const dx = HOME.x - boat.x,
        dy = HOME.y - boat.y,
        d = Math.hypot(dx, dy);
      if (d < 1600) return;
      const a = Math.atan2(dy, dx),
        cx = W / 2,
        cy = H / 2,
        R = Math.min(W, H) * 0.42,
        X = cx + Math.cos(a) * R,
        Y = cy + Math.sin(a) * R * 1.25;
      ctx.save();
      ctx.translate(X, Y);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = "rgba(18,40,60,.8)";
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, 7);
      ctx.fill();
      ctx.rotate(a);
      ctx.fillStyle = "#ffd06a";
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(4, -7);
      ctx.lineTo(4, 7);
      ctx.closePath();
      ctx.fill();
      ctx.rotate(-a);
      ctx.fillStyle = "#ffe9b0";
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.lineTo(-1, -4);
      ctx.lineTo(4, 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-5, 1, 8, 5);
      ctx.font = "800 9px Nunito, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.fillText(Math.round(d / 100) / 10 + " km", 0, 29);
      ctx.restore();
    }
    // Nouveaux habitants
    const newVillagers = [
      {
        name: "Cuisinière",
        req: () => buildings.poule.built,
        col: "#e8d9c0",
        at: () => {
          const P = bldPos("poule");
          return [P.x + 28, P.y + 22, P.x];
        },
      },
      {
        name: "Apicultrice",
        req: () => buildings.ruche.built,
        col: "#e0a020",
        at: () => {
          const P = bldPos("ruche");
          return [P.x - 30, P.y + 18, P.x];
        },
      },
      {
        name: "Gardien du phare",
        req: () => harborProjects.phare,
        col: "#2c3e66",
        at: () => [village.light.x + 26, village.light.y + 20, village.light.x],
      },
      {
        name: "Forgeron",
        req: () => harborProjects.chantier,
        col: "#4a5058",
        at: () => [village.yard.x + 30, village.yard.y - 18, village.yard.x],
      },
    ];
    newVillagers.length = 0; // Plus de nouveaux habitants
    for (const N of newVillagers) {
      N.f = {
        x: HOME.x,
        y: HOME.y,
        tx: 0,
        ty: 0,
        wait: 1,
        col: N.col,
        ph: Math.random() * 7,
        placed: false,
        outfit: N.name,
      };
    }
    function newFolk() {
      return newVillagers.filter((N) => N.req());
    }
    function updateNewFolk(dt) {
      for (const N of newFolk()) {
        const f = N.f;
        if (!f.placed) {
          const a = N.at();
          f.x = a[0];
          f.y = a[1];
          f.placed = true;
        }
        const h = village.houses[newVillagers.indexOf(N) % 2];
        npcRoutine(f, N.at(), [h.x + 22, h.y - 14], 12, dt);
      }
    }
    function drawNewFolk(ox, oy) {
      for (const N of newFolk()) drawRoleVillager(N.f, N.f.x + ox, N.f.y + oy, 0);
    }
    function talkers() {
      return [
        ...MARKET.folk.map((p, i) => ({ p, name: ["Marchande", "Charpentier", "Pêcheur"][i] })),
        ...(partie.vStage >= 3
          ? village.folk.map((p, i) => ({ p, name: ["Garde forestière", "Habitant du port"][i] }))
          : []),
        ...newFolk().map((N) => ({ p: N.f, name: N.name })),
      ];
    }
    const NEWF_LINE = {
      Cuisinière:
        "Avec les œufs du poulailler, je t’apprends deux recettes : la tarte aux fruits et les beignets de poisson. Allume le feu de camp pour cuisiner !",
      Apicultrice:
        "Mes abeilles adorent tes fleurs ! Je t’achète le miel, les fleurs et la confiture plus cher que le comptoir.",
      "Gardien du phare": () => {
        const miss = LEGENDS.map((_, b) => b).filter((b) => !partie.legends[b]);
        return miss.length
          ? "Du haut du phare, je vois des bouteilles flotter. Il te manque encore des légendes dans : " +
              miss.map((b) => BIOME_NAME[b]).join(", ") +
              "."
          : "Tu as retrouvé toutes les légendes des mers. Les anciens marins seraient fiers de toi.";
      },
      Forgeron: "Ma forge est chaude : je fonds tes lingots sans four, et je fabrique les pioches.",
    };
    const NEWF_ACT = {
      Cuisinière: "Cuisiner au feu",
      Apicultrice: "Lui vendre",
      "Gardien du phare": "Carnet de lettres",
      Forgeron: "La forge",
    };
    const beekeeperPrices = { "r:miel": 10, "r:fleur": 2, "r:confiture": 22 };
    function openBuyer() {
      const b = document.getElementById("trocBody");
      b.innerHTML = "";
      document.getElementById("trocTitle").textContent = "Produits de l’île";
      document.getElementById("trocNote").textContent =
        "Le comptoir achète depuis ton Sac uniquement. Les objets protégés ne sont pas proposés.";
      for (const id in beekeeperPrices) {
        const n = invOnly(id),
          tot = n * beekeeperPrices[id];
        b.appendChild(
          shopRow(
            RESOURCES[id].name + " × " + n,
            beekeeperPrices[id] + " or pièce (comptoir : " + SELLP[id] + " or)",
            shopBtn("Vendre · " + tot + " or", n > 0 && !partie.LOCKS[id], () => {
              invTake(id, n);
              partie.gold += tot;
              showGold();
              buyFx();
              saveGame();
              openBuyer();
            }),
            partie.LOCKS[id] ? "Protégé" : "",
            id,
          ),
        );
      }
      document.getElementById("trocEl").hidden = false;
      paused = true;
      touch = null;
    }
    const ACC_ORDER = [
      "bottes",
      "boussole",
      "chance",
      "gants",
      "givre",
      "cape",
      "bouclier",
      "etoile",
      "hamecon",
    ];

    function accAvailable(id) {
      return !!partie.ownedAccessories[id] || (betaGearAvailable() && Object.hasOwn(ACCESSORIES, id));
    }
    function accHas(id) {
      return partie.equippedAccessories.includes(id);
    }
    function grantAcc(id) {
      if (!ACCESSORIES[id] || partie.ownedAccessories[id]) return false;
      partie.ownedAccessories[id] = 1;
      const free = partie.equippedAccessories.indexOf(null);
      if (free >= 0) partie.equippedAccessories[free] = id;
      victory(
        "NOUVEL ACCESSOIRE",
        ACCESSORIES[id].name + (free >= 0 ? " · équipé" : " · à équiper dans Personnage"),
      );
      saveGame();
      return true;
    }
    function accCanCraft(id) {
      const A = ACCESSORIES[id];
      if (!A.craft || partie.ownedAccessories[id]) return false;
      if (id === "bouclier") return canUseShipyard() && projCanPay(A.craft);
      return (
        freePurchases() || (activeBench() && (A.at !== "forge" || workbench.lvl >= 2) && projCanPay(A.craft))
      );
    }
    function accCraft(id, refresh) {
      if (!accCanCraft(id)) return;
      payPurchase(ACCESSORIES[id].craft);
      showGold();
      grantAcc(id);
      refresh();
    }
    function accToggle(id) {
      if (!accAvailable(id)) return;
      const i = partie.equippedAccessories.indexOf(id);
      if (i >= 0) partie.equippedAccessories[i] = null;
      else {
        const f = partie.equippedAccessories.indexOf(null);
        if (f < 0) {
          toast.textContent = "Les 3 emplacements sont pris : retire d’abord un accessoire";
          toast.style.color = "#ffe9b0";
          biomeBannerT = 2.2;
          return;
        }
        partie.equippedAccessories[f] = id;
      }
      if (audioCtx) tone(i >= 0 ? 440 : 660, 0.07, "triangle", 0.04);
      saveGame();
      openAcc();
    }
    function accThumb(id) {
      return (g) => {
        g.save();
        g.translate(23, 23);
        g.lineJoin = "round";
        g.lineWidth = 1.6;
        g.strokeStyle = "#3a2410";
        if (id === "bottes") {
          g.fillStyle = "#6a4520";
          g.beginPath();
          g.moveTo(-10, -12);
          g.lineTo(-2, -12);
          g.lineTo(-2, 6);
          g.lineTo(10, 6);
          g.lineTo(10, 12);
          g.lineTo(-10, 12);
          g.closePath();
          g.fill();
          g.stroke();
          g.fillStyle = "#c9a46a";
          g.fillRect(-10, -12, 8, 3);
        } else if (id === "boussole") {
          g.fillStyle = "#d8b84a";
          g.beginPath();
          g.arc(0, 0, 13, 0, 7);
          g.fill();
          g.stroke();
          g.fillStyle = "#f4ecd8";
          g.beginPath();
          g.arc(0, 0, 10, 0, 7);
          g.fill();
          g.fillStyle = "#c0392b";
          g.beginPath();
          g.moveTo(0, -9);
          g.lineTo(3, 0);
          g.lineTo(-3, 0);
          g.fill();
          g.fillStyle = "#3a4a5a";
          g.beginPath();
          g.moveTo(0, 9);
          g.lineTo(3, 0);
          g.lineTo(-3, 0);
          g.fill();
        } else if (id === "chance") {
          g.strokeStyle = "#b8902a";
          g.beginPath();
          g.arc(0, -6, 9, Math.PI * 0.15, Math.PI * 0.85, true);
          g.stroke();
          g.fillStyle = "#3ac87a";
          for (let i = 0; i < 4; i++) {
            g.save();
            g.translate(0, 6);
            g.rotate((i * Math.PI) / 2);
            g.beginPath();
            g.ellipse(0, -4, 3.4, 4.4, 0, 0, 7);
            g.fill();
            g.restore();
          }
        } else if (id === "gants") {
          g.fillStyle = "#8a5a30";
          g.beginPath();
          g.roundRect(-9, -4, 14, 14, 3);
          g.fill();
          g.stroke();
          for (let i = 0; i < 3; i++) {
            g.beginPath();
            g.roundRect(-8 + i * 4.4, -12, 3.6, 9, 1.5);
            g.fill();
            g.stroke();
          }
          g.beginPath();
          g.roundRect(5, -2, 6, 4, 2);
          g.fill();
          g.stroke();
        } else if (id === "givre") {
          g.strokeStyle = "#b8902a";
          g.beginPath();
          g.arc(0, -6, 9, Math.PI * 0.15, Math.PI * 0.85, true);
          g.stroke();
          g.fillStyle = "#9ae0ff";
          g.strokeStyle = "#2a5a8a";
          g.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            g.lineTo(Math.cos(a) * 8, 6 + Math.sin(a) * 8);
            g.lineTo(Math.cos(a + 0.52) * 3.4, 6 + Math.sin(a + 0.52) * 3.4);
          }
          g.closePath();
          g.fill();
          g.stroke();
        } else if (id === "cape") {
          g.fillStyle = "#3a3a6a";
          g.beginPath();
          g.moveTo(-6, -12);
          g.lineTo(6, -12);
          g.lineTo(12, 12);
          g.quadraticCurveTo(0, 8, -12, 12);
          g.closePath();
          g.fill();
          g.stroke();
          g.fillStyle = "#d8b84a";
          g.beginPath();
          g.arc(0, -10, 2.4, 0, 7);
          g.fill();
        } else if (id === "bouclier") {
          g.fillStyle = "#7a5532";
          g.beginPath();
          g.moveTo(0, -13);
          g.lineTo(11, -8);
          g.quadraticCurveTo(10, 8, 0, 13);
          g.quadraticCurveTo(-10, 8, -11, -8);
          g.closePath();
          g.fill();
          g.stroke();
          g.strokeStyle = "#4a5560";
          g.lineWidth = 2.4;
          g.beginPath();
          g.moveTo(0, -11);
          g.lineTo(0, 11);
          g.moveTo(-9, -2);
          g.lineTo(9, -2);
          g.stroke();
        } else if (id === "etoile") {
          g.strokeStyle = "#b8902a";
          g.beginPath();
          g.arc(0, -6, 9, Math.PI * 0.15, Math.PI * 0.85, true);
          g.stroke();
          g.fillStyle = "#fffbe0";
          g.strokeStyle = "#8a9ac0";
          g.beginPath();
          for (let q = 0; q < 10; q++) {
            const r = q % 2 ? 3.6 : 9,
              a = (q * Math.PI) / 5 - Math.PI / 2;
            g.lineTo(Math.cos(a) * r, 6 + Math.sin(a) * r);
          }
          g.closePath();
          g.fill();
          g.stroke();
        } else {
          g.strokeStyle = "#d8a820";
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(2, -12);
          g.lineTo(2, 5);
          g.arc(-3, 5, 5, 0, Math.PI * 0.95);
          g.stroke();
          g.fillStyle = "#d8a820";
          g.beginPath();
          g.arc(2, -12, 2.4, 0, 7);
          g.fill();
        }
        g.restore();
      };
    }
    function openAcc() {
      const b = document.getElementById("accBody");
      b.innerHTML = "";
      const sl = document.getElementById("accSlots");
      sl.innerHTML = "";
      partie.equippedAccessories.forEach((id, i) => {
        const d = document.createElement("button");
        d.type = "button";
        d.className = "accSlot" + (id ? " on" : "");
        if (id) {
          d.append(thumbEl(accThumb(id)));
          const s = document.createElement("span");
          s.textContent = ACCESSORIES[id].name;
          d.append(s);
          d.addEventListener("click", () => accToggle(id));
        } else {
          const s = document.createElement("span");
          s.textContent = "Emplacement " + (i + 1);
          d.append(s);
          d.disabled = true;
        }
        sl.append(d);
      });
      for (const id of ACC_ORDER) {
        const A = ACCESSORIES[id],
          own = accAvailable(id);
        if (own)
          b.appendChild(
            shopRow(
              A.name,
              TRAVEL_EFFECTS[id],
              shopBtn(
                accHas(id) ? "Retirer" : "Équiper",
                true,
                () => accToggle(id),
                accHas(id) ? "soft dark" : "sell",
              ),
              accHas(id) ? "Équipé" : partie.ownedAccessories[id] ? "" : "Essai bêta",
              accThumb(id),
            ),
          );
        else {
          const st = A.craft ? (id === "bouclier" ? "Au chantier naval" : "Recette dans Fabriquer") : A.src;
          const row = shopRow(A.name + " · pas encore trouvé", TRAVEL_EFFECTS[id], null, st, accThumb(id));
          row.style.opacity = 0.72;
          b.appendChild(row);
        }
      }
      document.getElementById("accCount").textContent = betaGearAvailable()
        ? ACC_ORDER.length + " accessoires disponibles en bêta"
        : Object.keys(partie.ownedAccessories).length + " / " + ACC_ORDER.length + " accessoires trouvés";
      document.getElementById("accEl").hidden = false;
      paused = true;
      touch = null;
    }
    document.getElementById("accClose").addEventListener("click", () => {
      document.getElementById("accEl").hidden = true;
      openCharacter();
    });
    document.getElementById("accEl").addEventListener("pointerdown", (e) => e.stopPropagation());
    document.getElementById("invPack").addEventListener("click", () => {
      invRepack();
      invMove = false;
      if (audioCtx) tone(560, 0.08, "triangle", 0.04);
      saveGame();
      renderInv();
    });
    document.getElementById("invMoveB").addEventListener("click", () => {
      if (invSel < 0) return;
      invMove = !invMove;
      renderInv();
      if (invMove)
        document.getElementById("invCount").textContent =
          "Touche la case où poser l’objet (coin en haut à gauche)";
    });
    document.getElementById("invRotB").addEventListener("click", () => {
      if (invSel < 0) return;
      if (!invRotate(invSel))
        document.getElementById("invCount").textContent = "Pas assez de place pour le tourner";
      else {
        saveGame();
        renderInv();
      }
    });
    document.getElementById("characterAcc").addEventListener("click", () => {
      characterPanel.hidden = true;
      openAcc();
    });
    // Boussole : flèche vers le trésor, la bouteille ou l'île la plus proche
    function drawCompass() {
      if (!accHas("boussole") || foot.on || mine.on) return;
      let tg = null,
        lab = "";
      if (partie.tmap) {
        tg = partie.tmap;
        lab = "Trésor";
      } else if (bottles.length) {
        tg = bottles[0];
        lab = "Bouteille";
      } else {
        let bd = 1e9;
        for (const is of islands) {
          if (is.home) continue;
          const d = Math.hypot(is.x - boat.x, is.y - boat.y) - is.r;
          if (d > 250 && d < bd) {
            bd = d;
            tg = is;
          }
        }
        lab = "Île";
      }
      if (!tg) return;
      const dx = tg.x - boat.x,
        dy = tg.y - boat.y,
        d = Math.hypot(dx, dy);
      if (d < 160) return;
      const a = Math.atan2(dy, dx),
        R = Math.min(W, H) * 0.3,
        X = W / 2 + Math.cos(a) * R,
        Y = H / 2 + Math.sin(a) * R;
      ctx.save();
      ctx.translate(X, Y);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "rgba(60,40,10,.75)";
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, 7);
      ctx.fill();
      ctx.rotate(a);
      ctx.fillStyle = lab === "Trésor" ? "#ffd23f" : lab === "Bouteille" ? "#bfe8ff" : "#e8d6b0";
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(2, -6);
      ctx.lineTo(2, 6);
      ctx.closePath();
      ctx.fill();
      ctx.rotate(-a);
      ctx.font = "800 9px Nunito, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(6,30,45,.85)";
      ctx.strokeText(lab, 0, 25);
      ctx.fillText(lab, 0, 25);
      ctx.restore();
    }
    // Bouclier de coque : une partie des dégâts est absorbée
    let accLastHp = null;
    function accShield() {
      if (
        accHas("bouclier") &&
        accLastHp != null &&
        partie.boatHp < accLastHp &&
        partie.boatHp > 0 &&
        !partie.sinking
      )
        partie.boatHp = Math.min(hpMax(), partie.boatHp + (accLastHp - partie.boatHp) * 0.15);
      accLastHp = partie.boatHp;
    }

    // ===== ÉVÉNEMENTS SPÉCIAUX — lune de sang, pirates, étoiles filantes, marée d'or =====
    const specialEvent = {
      cur: null,
      nightRolled: -1,
      dayRolled: -1,
      pirAt: 0,
      orAt: 0,
      t: 0,
      killed: 0,
      stolen: 0,
      got: 0,
    };
    const EVT2_NAME = {
      sang: "Lune de sang",
      etoiles: "Pluie d’étoiles",
      pirates: "Invasion de pirates",
      or: "Marée d’or",
    };
    let fallingStars = [],
      starStreaks = [],
      goldTide = null;
    function evtBanner(title, sub, col) {
      toast.textContent = title + (sub ? " · " + sub : "");
      toast.style.color = col || "#ffe9b0";
      biomeBannerT = 4;
    }
    function evt2Start(k) {
      specialEvent.cur = k;
      specialEvent.t = 0;
      specialEvent.killed = 0;
      specialEvent.stolen = 0;
      specialEvent.got = 0;
      if (k === "sang") {
        evtBanner("LUNE DE SANG", "monstres déchaînés, butin doublé", "#ff8a7a");
        if (audioCtx) {
          tone(110, 1.6, "sawtooth", 0.04, 0, -30);
          tone(55, 2, "sine", 0.05);
        }
      }
      if (k === "etoiles") {
        evtBanner("PLUIE D’ÉTOILES", "ramasse les éclats tombés", "#d8e8ff");
        fallingStars = [];
        if (audioCtx) [1568, 2093, 2637].forEach((f, i) => tone(f, 0.4, "sine", 0.03, i * 0.12));
      }
      if (k === "or") {
        const a = Math.random() * 7;
        goldTide = {
          x: boat.x + Math.cos(a) * 520,
          y: boat.y + Math.sin(a) * 520,
          a: a + Math.PI + (Math.random() - 0.5),
          T: 150,
        };
        if (!freeWater(goldTide.x, goldTide.y)) {
          goldTide.x = boat.x + Math.cos(a) * 300;
          goldTide.y = boat.y + Math.sin(a) * 300;
        }
        evtBanner("MARÉE D’OR", "un banc de poissons dorés passe tout près", "#ffd75e");
        if (audioCtx) [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.3, "triangle", 0.04, i * 0.1));
      }
      if (k === "pirates") {
        if (foot.on || seaMonsterTier(homeCoastDistance(boat.x, boat.y)) < 3) {
          specialEvent.cur = null;
          return;
        }
        let n = 0;
        for (let tr = 0; tr < 60 && n < 3; tr++) {
          const a = Math.random() * 7,
            d = 580 + Math.random() * 200,
            x = boat.x + Math.cos(a) * d,
            y = boat.y + Math.sin(a) * d;
          if (!monsterCanGo(PIRATE, x, y)) continue;
          const s = makeMonster(PIRATE, x, y, a + Math.PI, Math.max(1, distMult(x, y)));
          s.inv = 1;
          s.fade = 1;
          s.hidden = false;
          s.side = Math.random() < 0.5 ? 1 : -1;
          s.phT = 7;
          s.fireCd = 3;
          serpents.push(s);
          n++;
        }
        if (!n) {
          specialEvent.cur = null;
          return;
        }
        specialEvent.n = n;
        evtBanner("DES PIRATES ATTAQUENT AU LARGE !", "prépare-toi à les repousser", "#ff9a7a");
        if (audioCtx) {
          [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, "square", 0.035, i * 0.15));
        }
      }
    }
    function evt2End(msg) {
      if (specialEvent.cur === "or") goldTide = null;
      if (specialEvent.cur === "etoiles") fallingStars = [];
      specialEvent.cur = null;
      if (msg) evtBanner(msg[0], msg[1], msg[2]);
    }
    function evt2Tick(dt) {
      if (mine.on) return;
      const n = nightIdx(),
        night = isNight();
      specialEvent.t += dt;
      if (night && specialEvent.nightRolled !== n) {
        specialEvent.nightRolled = n;
        if (n >= 2 && !fullMoon() && !specialEvent.cur) {
          const r = Math.random();
          if (r < 0.18) evt2Start("sang");
          else if (r < 0.45 && weatherState.cur === "clear") evt2Start("etoiles");
        }
      }
      if (!night && (specialEvent.cur === "sang" || specialEvent.cur === "etoiles"))
        evt2End(
          specialEvent.cur === "etoiles" && specialEvent.got
            ? [
                "L’AUBE SE LÈVE",
                specialEvent.got +
                  " éclat" +
                  (specialEvent.got > 1 ? "s" : "") +
                  " d’étoile ramassé" +
                  (specialEvent.got > 1 ? "s" : ""),
                "#d8e8ff",
              ]
            : null,
        );
      if (!night && specialEvent.dayRolled !== n && dayP() > 0.08 && dayP() < 0.45) {
        specialEvent.dayRolled = n;
        if (n >= 2) {
          const r = Math.random();
          if (r < 0.2) specialEvent.pirAt = partie.dayT + 30 + Math.random() * 120;
          else if (r < 0.4) specialEvent.orAt = partie.dayT + 20 + Math.random() * 150;
        }
      }
      if (
        specialEvent.pirAt &&
        partie.dayT >= specialEvent.pirAt &&
        !specialEvent.cur &&
        !partie.sinking &&
        !foot.on &&
        homeCoastDistance(boat.x, boat.y) >= LEGEND_SEA
      ) {
        specialEvent.pirAt = 0;
        evt2Start("pirates");
      }
      if (
        specialEvent.orAt &&
        partie.dayT >= specialEvent.orAt &&
        !specialEvent.cur &&
        !foot.on &&
        !partie.sinking
      ) {
        specialEvent.orAt = 0;
        evt2Start("or");
      }
      if (specialEvent.cur === "pirates") pirInvTick(dt);
      if (specialEvent.cur === "or") goldTick(dt);
      if (specialEvent.cur === "etoiles") starTick(dt);
    }
    function pirInvTick(dt) {
      const ships = serpents.filter((s) => s.inv);
      if (foot.on || homeCoastDistance(boat.x, boat.y) < LEGEND_SEA) {
        for (const ship of ships) serpents.splice(serpents.indexOf(ship), 1);
      }
      if (!serpents.some((s) => s.inv) || specialEvent.t > 300) {
        for (let i = serpents.length - 1; i >= 0; i--) if (serpents[i].inv) serpents.splice(i, 1);
        const k = specialEvent.killed;
        if (k > 0) {
          const g = k * 60;
          partie.gold += g;
          showGold();
          addRes("r:piece", k * 2);
          firstGot("r:piece", boat.x, boat.y);
        }
        evt2End(
          k > 0
            ? [
                "PIRATES REPOUSSÉS",
                k +
                  " navire" +
                  (k > 1 ? "s" : "") +
                  " coulé" +
                  (k > 1 ? "s" : "") +
                  " · +" +
                  k * 60 +
                  " or, +" +
                  k * 2 +
                  " pièces de pirate" +
                  (specialEvent.stolen ? " · pillé : " + specialEvent.stolen + " or" : ""),
                "#9dffc8",
              ]
            : [
                "LES PIRATES S’EN VONT",
                specialEvent.stolen ? "ils ont pillé " + specialEvent.stolen + " or" : "ils n’ont rien pris",
                "#ffe9b0",
              ],
        );
      }
    }
    function goldTick(dt) {
      if (!goldTide) return;
      goldTide.T -= dt;
      goldTide.x += Math.cos(goldTide.a) * 18 * dt;
      goldTide.y += Math.sin(goldTide.a) * 18 * dt;
      if (!freeWater(goldTide.x, goldTide.y)) goldTide.a += dt * 1.5;
      if (goldTide.T <= 0)
        evt2End([
          "LA MARÉE D’OR S’ÉLOIGNE",
          specialEvent.got
            ? specialEvent.got +
              " poisson" +
              (specialEvent.got > 1 ? "s" : "") +
              " doré" +
              (specialEvent.got > 1 ? "s" : "")
            : "",
          "#ffd75e",
        ]);
    }
    function goldCatchBonus() {
      if (
        specialEvent.cur !== "or" ||
        !goldTide ||
        Math.hypot(fish.bx - goldTide.x, fish.by - goldTide.y) > 200
      )
        return;
      const g = 40 + Math.floor(Math.random() * 41);
      partie.gold += g;
      showGold();
      specialEvent.got++;
      popText(rodTip.x, rodTip.y - 40, "Poisson doré ! +" + g + " or", "255,215,94");
      if (Math.random() < 0.25) lootRes(rodTip.x, rodTip.y - 20, "r:perle", 1);
      sellCoins();
    }
    function starTick(dt) {
      if (Math.random() < dt * 0.6) {
        const w = Math.random() * W,
          s = { x: w, y: -10, vx: -160 - Math.random() * 120, vy: 160 + Math.random() * 100, life: 1.1 };
        starStreaks.push(s);
        if (Math.random() < 0.45 && fallingStars.length < 6) {
          let x,
            y,
            ok = false;
          for (let k = 0; k < 20 && !ok; k++) {
            if (foot.on && foot.is) {
              const a = Math.random() * 7,
                d = 40 + Math.random() * 130;
              x = foot.x + Math.cos(a) * d;
              y = foot.y + Math.sin(a) * d;
              ok = walkable(foot.is, x, y);
            } else {
              const a = Math.random() * 7,
                d = 120 + Math.random() * 220;
              x = boat.x + Math.cos(a) * d;
              y = boat.y + Math.sin(a) * d;
              ok = freeWater(x, y);
            }
          }
          if (ok)
            setTimeout(() => {
              if (specialEvent.cur === "etoiles") {
                fallingStars.push({ x, y, t: 0, land: 1 });
                splashAt && !foot.on && splashAt(x, y, 6, 0.5);
                if (audioCtx) tone(1800, 0.15, "sine", 0.03, 0, -600);
              }
            }, 900);
        }
      }
      for (const p of fallingStars) {
        p.t += dt;
        const P = foot.on ? foot : boat,
          r = foot.on ? 20 : 34;
        if (!p.got && Math.hypot(P.x - p.x, P.y - p.y) < r) {
          p.got = 1;
          if (spaceFor("r:eclat", 1)) {
            lootRes(p.x, p.y, "r:eclat", 1);
            specialEvent.got++;
          } else sayFull();
        }
      }
      fallingStars = fallingStars.filter((p) => !p.got);
    }
    function drawEvt2World(ox, oy) {
      for (const p of fallingStars) {
        const X = p.x + ox,
          Y = p.y + oy;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const k = 0.7 + 0.3 * Math.sin(gameTime * 5 + p.x);
        ctx.globalAlpha = k;
        ctx.drawImage(softDot("200,220,255"), X - 16, Y - 16, 32, 32);
        ctx.restore();
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(gameTime * 1.5);
        ctx.fillStyle = "#fffbe0";
        ctx.beginPath();
        for (let q = 0; q < 10; q++) {
          const r = q % 2 ? 2.2 : 5.5,
            a = (q * Math.PI) / 5;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (goldTide) {
        const X = goldTide.x + ox,
          Y = goldTide.y + oy;
        if (X > -200 && Y > -200 && X < W + 200 && Y < H + 200) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          for (let i = 0; i < 14; i++) {
            const a = i * 2.4 + gameTime * 0.4,
              d = 30 + ((i * 37) % 110),
              px = X + Math.cos(a) * d,
              py = Y + Math.sin(a) * d * 0.7;
            ctx.globalAlpha = 0.25 + 0.2 * Math.sin(gameTime * 4 + i);
            ctx.drawImage(softDot("255,210,80"), px - 22, py - 22, 44, 44);
          }
          ctx.restore();
          for (let i = 0; i < 8; i++) {
            const a = gameTime * 0.8 + i * 0.8,
              px = X + Math.cos(a) * (60 + i * 8),
              py = Y + Math.sin(a * 1.1) * (40 + i * 5);
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(a + Math.PI / 2);
            ctx.fillStyle = "rgba(255,200,40,.75)";
            ctx.beginPath();
            ctx.ellipse(0, 0, 7, 2.6, 0, 0, 7);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-6, 0);
            ctx.lineTo(-10, -3);
            ctx.lineTo(-10, 3);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      }
    }
    function drawArrowTo(x, y, lab, col, rr) {
      const dx = x - boat.x,
        dy = y - boat.y,
        d = Math.hypot(dx, dy);
      if (d < (rr || 300)) return;
      const a = Math.atan2(dy, dx),
        R = Math.min(W, H) * 0.36,
        X = W / 2 + Math.cos(a) * R,
        Y = H / 2 + Math.sin(a) * R;
      ctx.save();
      ctx.translate(X, Y);
      ctx.fillStyle = "rgba(20,20,30,.75)";
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, 7);
      ctx.fill();
      ctx.rotate(a);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(2, -6);
      ctx.lineTo(2, 6);
      ctx.closePath();
      ctx.fill();
      ctx.rotate(-a);
      ctx.font = "800 9px Nunito, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(6,30,45,.85)";
      ctx.strokeText(lab, 0, 25);
      ctx.fillStyle = "#fff";
      ctx.fillText(lab, 0, 25);
      ctx.restore();
    }
    function drawEvt2Screen() {
      if (mine.on) return;
      if (specialEvent.cur === "sang") {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = "rgba(255,120,120,.55)";
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
        ctx.fillStyle = "rgba(120,0,10,.12)";
        ctx.fillRect(0, 0, W, H);
      }
      if (specialEvent.cur === "etoiles") {
        for (let i = starStreaks.length - 1; i >= 0; i--) {
          const s = starStreaks[i];
          s.life -= lastDt;
          s.x += s.vx * lastDt;
          s.y += s.vy * lastDt;
          if (s.life <= 0) {
            starStreaks.splice(i, 1);
            continue;
          }
          const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.25, s.y - s.vy * 0.25);
          g.addColorStop(0, "rgba(255,255,240,.95)");
          g.addColorStop(1, "rgba(200,220,255,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 0.25, s.y - s.vy * 0.25);
          ctx.stroke();
        }
      }
      if (!foot.on) {
        if (specialEvent.cur === "or" && goldTide)
          drawArrowTo(goldTide.x, goldTide.y, "Marée d’or", "#ffd23f", 350);
        if (specialEvent.cur === "pirates") {
          const s = serpents.find((q) => q.inv);
          if (s) drawArrowTo(s.segs[0].x, s.segs[0].y, "Pirates", "#ff6a5a", 420);
        }
      }
      if (specialEvent.cur) {
        const ships = serpents.filter((s) => s.inv).length,
          txt =
            specialEvent.cur === "pirates"
              ? "Pirates : " +
                ships +
                " navire" +
                (ships > 1 ? "s" : "") +
                " · " +
                Math.max(0, Math.ceil((300 - specialEvent.t) / 60)) +
                " min"
              : specialEvent.cur === "or"
                ? "Marée d’or · " + Math.max(0, Math.ceil(goldTide ? goldTide.T : 0)) + " s"
                : specialEvent.cur === "etoiles"
                  ? "Pluie d’étoiles · " + specialEvent.got + " éclat" + (specialEvent.got > 1 ? "s" : "")
                  : "Lune de sang · butin doublé";
        ctx.save();
        ctx.font = "800 12px Nunito, system-ui, sans-serif";
        const w = ctx.measureText(txt).width + 26,
          x = (W - w) / 2,
          y = Math.max(150, H * 0.31);
        ctx.fillStyle =
          specialEvent.cur === "sang"
            ? "rgba(120,10,20,.88)"
            : specialEvent.cur === "pirates"
              ? "rgba(90,30,20,.88)"
              : specialEvent.cur === "or"
                ? "rgba(120,90,10,.88)"
                : "rgba(30,40,90,.88)";
        ctx.beginPath();
        ctx.roundRect(x, y, w, 24, 12);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(txt, W / 2, y + 12);
        ctx.restore();
      }
    }

    // Trésors que le perroquet peut repérer sur une île.
    function parrotBury(is) {
      if (parrot.quest < 3) return;
      const day = Math.floor(partie.dayT / DAY_LENGTH);
      if (!is || (is.dig && is.dig.day === day)) return;
      is.dig = { day, got: false, found: false };
      if (Math.random() > 0.55) {
        is.dig.got = true;
        return;
      }
      for (let k = 0; k < 30; k++) {
        const a = Math.random() * 7,
          R0 = radiusAt(is, a) * Math.sqrt(Math.random()) * 0.75,
          x = is.x + Math.cos(a) * R0,
          y = is.y + Math.sin(a) * R0;
        if (walkable(is, x, y) && !(is.home && blocked(x, y, 8))) {
          is.dig.x = x;
          is.dig.y = y;
          return;
        }
      }
      is.dig.got = true;
    }
    function parrotBuriedTreasure() {
      const dig = foot.is?.dig;
      if (!foot.on || !dig || dig.got) return;
      const d = Math.hypot(foot.x - dig.x, foot.y - dig.y);
      if (d < 130 && !dig.found && parrot.mode === "perch") {
        dig.found = true;
        parrotFly(dig.x, dig.y, "alert");
        squawk();
        popText(dig.x, dig.y - 20, parrot.name + " a repéré un trésor !", "255,230,160");
      }
      if (d < 20 && dig.found) {
        dig.got = true;
        const reward = 20 + Math.floor(Math.random() * 41);
        partie.gold += reward;
        showGold();
        popText(dig.x, dig.y - 20, "Trésor enterré ! +" + reward + " or", "255,215,94");
        lootRes(
          dig.x,
          dig.y,
          pickOne(["r:perle", "r:fer", "r:nacre", "r:piece", "r:ecaille"]),
          1 + (Math.random() < 0.4 ? 1 : 0),
        );
        sellCoins();
        saveGame();
      }
    }
    function restoreParrot(d) {
      parrot.quest = Number.isInteger(d.parrot?.quest)
        ? Math.min(3, Math.max(0, d.parrot.quest))
        : d.parrot?.name || d.dog?.a
          ? 3
          : 0;
      parrot.intro = parrot.quest === 3 && d.parrot?.intro === true;
      parrot.wait = 0;
      parrotBeachCue = false;
      parrotSpeech.t = 0;
      const name = d.parrot?.name || (d.dog?.a ? d.dog.n : "");
      parrot.name = typeof name === "string" ? name.trim().slice(0, 14) || "Coco" : "Coco";
      Object.assign(parrot, {
        init: false,
        mode: "perch",
        item: null,
        carry: null,
        t: 0,
        alertT: 0,
        fetchT: 3,
        findT: 25,
        flap: 0,
        seaCue: null,
        cueTarget: null,
        cueTimer: 0,
        cueScan: 0,
        silent: false,
      });
    }
    // ===== DÉCORATION LIBRE de l'île principale =====
    const DECO_DEF = {
      dalle: { n: "Dalle de pierre", g: "Chemins", cost: { "r:pierre": 1 }, r: 7 },
      planche: { n: "Chemin de planches", g: "Chemins", cost: { "r:planche": 1 }, r: 7 },
      cloture: { n: "Clôture", g: "Chemins", cost: { "r:bois": 2 }, r: 7, block: 1 },
      lanterne: { n: "Lanterne", g: "Lumières", cost: { "r:fer": 1, "r:bois": 1 }, r: 6, light: 1, block: 1 },
      torche: { n: "Torche", g: "Lumières", cost: { "r:bois": 2, "r:charbon": 1 }, r: 5, light: 1, block: 1 },
      guirlande: { n: "Guirlande", g: "Lumières", cost: { "r:bois": 2, "r:fleur": 2 }, r: 9, light: 1 },
      massif: { n: "Massif de fleurs", g: "Jardin", cost: { "r:fleur": 3 }, r: 8 },
      pot: { n: "Pot de fleurs", g: "Jardin", cost: { "r:pierre": 2, "r:fleur": 1 }, r: 6, block: 1 },
      arbuste: { n: "Petit arbre", g: "Jardin", cost: { "r:pousse": 1, "r:pierre": 1 }, r: 8, block: 1 },
      banc: { n: "Banc", g: "Jardin", cost: { "r:planche": 3 }, r: 10, block: 1 },
      fontaine: { n: "Fontaine", g: "Jardin", cost: { "r:pierre": 12, "r:cristal": 1 }, r: 13, block: 1 },
      statue: {
        n: "Statue de monstre",
        g: "Trophées",
        cost: { "r:pierre": 10 },
        need: () => bossTrophies() >= 1,
        needTxt: "il faut un trophée de boss",
        r: 11,
        block: 1,
      },
      poissonE: {
        n: "Poisson empaillé",
        g: "Trophées",
        cost: { "r:planche": 2 },
        need: () =>
          partie.inventory.some((x) => x.trophy) || Object.values(partie.flog).some((e) => e.bestKg > 3),
        needTxt: "il faut une belle prise",
        r: 8,
        block: 1,
      },
      dentRecif: {
        n: "Dent de requin sculptée",
        g: "Trophées",
        cost: { "r:bois": 3, "r:ecaille": 2 },
        need: () => partie.bkill[COAST_SHARK] > 0,
        needTxt: "vaincre un requin des récifs",
        r: 10,
        block: 1,
      },
      lanterneNoyee: {
        n: "Lanterne du Galion noyé",
        g: "Trophées",
        cost: { "r:fer": 3, "r:brume": 1 },
        need: () => partie.bkill[24] > 0,
        needTxt: "vaincre un Galion noyé",
        r: 9,
        block: 1,
      },
      ancre: { n: "Ancre décorative", g: "Trophées", cost: { "r:fer": 4 }, r: 9, block: 1 },
      filets: { n: "Filets de pêche", g: "Trophées", cost: { "r:bois": 3, "r:fleur": 1 }, r: 10, block: 1 },
    };
    const DECO_ORDER = Object.keys(DECO_DEF);
    for (const k of DECO_ORDER) DECO_DEF[k].r *= 1.5;
    function decoFree(x, y, k) {
      const is = islands[0];
      if (!is || !walkable(is, x, y) || blocked(x, y, 4) || Math.hypot(x - DOCK.x, y - DOCK.y) < 30)
        return false;
      const r = DECO_DEF[k].r;
      return !partie.decorations.some((d) => Math.hypot(d.x - x, d.y - y) < r + DECO_DEF[d.k].r - 3);
    }
    function decoTapWorld(x, y) {
      const G = 8;
      x = Math.round(x / G) * G;
      y = Math.round(y / G) * G;
      const hit = partie.decorations.find((d) => Math.hypot(d.x - x, d.y - y) < DECO_DEF[d.k].r + 2);
      if (hit) {
        partie.decorations.splice(partie.decorations.indexOf(hit), 1);
        for (const [id, n] of Object.entries(DECO_DEF[hit.k].cost)) addRes(id, n);
        popText(hit.x, hit.y - 12, "Repris", "230,220,200");
        if (audioCtx) tone(420, 0.06, "triangle", 0.04);
        saveGame();
        decoBar();
        return;
      }
      const D = DECO_DEF[decoSel];
      if (D.need && !D.need()) {
        popText(x, y - 12, "Pas encore : " + D.needTxt, "255,200,170");
        return;
      }
      if (!canPay(D.cost)) {
        popText(x, y - 12, "Il manque : " + costTxt(D.cost), "255,200,170");
        return;
      }
      if (!decoFree(x, y, decoSel)) {
        popText(x, y - 12, "Pas de place ici", "255,200,170");
        return;
      }
      for (const [id, n] of Object.entries(D.cost)) removeRes(id, n);
      partie.decorations.push({ k: decoSel, x, y });
      for (let i = 0; i < 6; i++)
        effects.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 40,
          vy: -Math.random() * 30,
          life: 0.4,
          c: "230,210,160",
          r: 1.8,
        });
      if (audioCtx) tone(640 + Math.random() * 80, 0.06, "triangle", 0.04);
      saveGame();
      decoBar();
    }
    function decoStart() {
      endTreePlanting();
      if (!foot.on || !foot.is || !foot.is.home) return;
      decoMode = true;
      document.body.classList.add("decoing");
      document.getElementById("isleEl").hidden = true;
      paused = false;
      decoBar();
    }
    function decoEnd() {
      decoMode = false;
      document.body.classList.remove("decoing");
      document.getElementById("decoBar").hidden = true;
      saveGame();
    }
    function decoBar() {
      const bar = document.getElementById("decoBar"),
        L = document.getElementById("decoList");
      bar.hidden = false;
      L.innerHTML = "";
      for (const k of DECO_ORDER) {
        const D = DECO_DEF[k],
          b = document.createElement("button");
        b.type = "button";
        b.className =
          "decoIt" + (k === decoSel ? " on" : "") + (canPay(D.cost) && (!D.need || D.need()) ? "" : " off");
        const cv = document.createElement("canvas");
        cv.width = cv.height = 80;
        const c = cv.getContext("2d");
        c.translate(40, 46);
        c.scale(2.2, 2.2);
        try {
          drawDecoItem(c, k, 0, 0, true);
        } catch (_) {}
        b.append(cv);
        const s = document.createElement("span");
        s.textContent = D.n;
        b.append(s);
        const s2 = document.createElement("small");
        s2.textContent = costTxt(D.cost);
        b.append(s2);
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          decoSel = k;
          decoBar();
        });
        L.append(b);
      }
      document.getElementById("decoInfo").textContent =
        "Touche le sol pour poser « " + DECO_DEF[decoSel].n + " » · touche une décoration pour la reprendre";
    }
    function drawDecoItem(c, k, X, Y, icon) {
      const night = !icon && darkness() > 0.45;
      c.save();
      c.translate(X, Y);
      if (!icon) c.scale(1.5, 1.5);
      c.lineJoin = "round";
      c.lineCap = "round";
      c.strokeStyle = "#3a2410";
      c.lineWidth = 1.2;
      if (k === "dalle") {
        c.fillStyle = "#a8a296";
        c.beginPath();
        c.roundRect(-7, -5, 14, 10, 3);
        c.fill();
        c.stroke();
        c.fillStyle = "rgba(255,255,255,.2)";
        c.fillRect(-5, -3, 5, 3);
      } else if (k === "planche") {
        for (let i = 0; i < 3; i++) {
          c.fillStyle = i % 2 ? "#c8945a" : "#d8a870";
          c.beginPath();
          c.roundRect(-7, -5 + i * 3.4, 14, 3, 0.6);
          c.fill();
          c.stroke();
        }
      } else if (k === "cloture") {
        c.fillStyle = "#8a5a33";
        c.fillRect(-7, -2, 14, 2);
        c.fillRect(-7, -6, 14, 2);
        c.strokeRect(-7, -6, 14, 6);
        for (const x of [-6, 0, 6]) {
          c.beginPath();
          c.roundRect(x - 1.2, -9, 2.4, 12, 0.6);
          c.fill();
          c.stroke();
        }
      } else if (k === "dentRecif") {
        c.fillStyle = "#8b603d";
        c.fillRect(-8, -1, 16, 4);
        c.strokeRect(-8, -1, 16, 4);
        iconShape(
          c,
          [
            [-8, -12],
            [7, -14],
            [4, -9],
            [-3, 1],
            [-5, -2],
          ],
          "#f3e0ac",
          "#6c533a",
        );
      } else if (k === "lanterneNoyee") {
        c.fillStyle = "#493c37";
        c.fillRect(-1, -15, 2, 17);
        c.beginPath();
        c.roundRect(-4, -19, 8, 9, 2);
        c.fill();
        c.stroke();
        c.fillStyle = "#a1f4d3";
        c.fillRect(-2, -17, 4, 5);
      } else if (k === "lanterne") {
        c.fillStyle = "#4a3020";
        c.fillRect(-0.8, -14, 1.6, 14);
        c.fillStyle = "#2a2a2a";
        c.beginPath();
        c.roundRect(-3.5, -20, 7, 7, 1.5);
        c.fill();
        c.stroke();
        c.fillStyle = night || icon ? "#ffd06a" : "#e8d8a0";
        c.fillRect(-2, -18.5, 4, 4);
      } else if (k === "torche") {
        // torche en bambou : allumée la nuit (toujours allumée sur l'icône du menu), js/17d-soirees.js
        torcheBambou(c, 0, 0, icon ? 0 : gameTime, 1, icon || darkness() > 0.05, icon ? 0.34 : 0.55);
      } else if (k === "guirlande") {
        c.strokeStyle = "#5a3418";
        c.fillStyle = "#7a4a2a";
        c.fillRect(-9, -12, 1.6, 13);
        c.fillRect(7.4, -12, 1.6, 13);
        c.beginPath();
        c.moveTo(-8, -11);
        c.quadraticCurveTo(0, -5, 8, -11);
        c.stroke();
        ["#ff5a5a", "#ffd23f", "#5ad0ff", "#7aff8a"].forEach((col, i) => {
          c.fillStyle = col;
          c.beginPath();
          c.arc(-5 + i * 3.4, -8.6 + Math.sin(i * 1.1) * 0.8, 1.2, 0, 7);
          c.fill();
        });
      } else if (k === "massif") {
        c.fillStyle = "#5a8a3a";
        c.beginPath();
        c.ellipse(0, 0, 8, 5, 0, 0, 7);
        c.fill();
        c.stroke();
        [
          ["#ff6a9a", -4, -1],
          ["#ffd23f", 0, -3],
          ["#c07aff", 4, -1],
          ["#ff8a4a", -1, 2],
          ["#fff", 3, 2],
        ].forEach(([col, x, y]) => {
          c.fillStyle = col;
          c.beginPath();
          c.arc(x, y, 1.6, 0, 7);
          c.fill();
        });
      } else if (k === "pot") {
        c.fillStyle = "#b8603a";
        c.beginPath();
        c.moveTo(-4, -4);
        c.lineTo(4, -4);
        c.lineTo(3, 4);
        c.lineTo(-3, 4);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = "#5a8a3a";
        c.beginPath();
        c.arc(0, -6, 4, 0, 7);
        c.fill();
        c.fillStyle = "#ff6a9a";
        c.beginPath();
        c.arc(-1.5, -7, 1.3, 0, 7);
        c.arc(2, -6, 1.3, 0, 7);
        c.fill();
      } else if (k === "arbuste") {
        c.fillStyle = "#6a4426";
        c.fillRect(-1, -4, 2, 8);
        c.fillStyle = "#3a7a3a";
        c.beginPath();
        c.arc(0, -8, 6, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = "#5aa04a";
        c.beginPath();
        c.arc(-2, -10, 3, 0, 7);
        c.fill();
      } else if (k === "banc") {
        c.fillStyle = "#a8743f";
        c.beginPath();
        c.roundRect(-10, -6, 20, 3, 1);
        c.fill();
        c.stroke();
        c.beginPath();
        c.roundRect(-10, -1, 20, 4, 1);
        c.fill();
        c.stroke();
        c.fillStyle = "#5a3418";
        c.fillRect(-9, 3, 2, 4);
        c.fillRect(7, 3, 2, 4);
      } else if (k === "fontaine") {
        c.fillStyle = "#a8a296";
        c.beginPath();
        c.ellipse(0, 2, 13, 7, 0, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = "#5ab8e8";
        c.beginPath();
        c.ellipse(0, 1, 10, 5, 0, 0, 7);
        c.fill();
        c.fillStyle = "#a8a296";
        c.fillRect(-2, -10, 4, 11);
        c.strokeRect(-2, -10, 4, 11);
        c.fillStyle = "rgba(200,240,255,.9)";
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + (icon ? 0 : gameTime * 2);
          c.beginPath();
          c.arc(Math.cos(a) * 4, -10 + Math.abs(Math.sin(a + (icon ? 0 : gameTime * 3))) * 3, 1, 0, 7);
          c.fill();
        }
      } else if (k === "statue") {
        c.fillStyle = "#9a958c";
        c.beginPath();
        c.roundRect(-8, 0, 16, 6, 1);
        c.fill();
        c.stroke();
        c.fillStyle = "#b8b4aa";
        c.beginPath();
        c.moveTo(-6, 0);
        c.quadraticCurveTo(-8, -12, 0, -18);
        c.quadraticCurveTo(7, -14, 5, -8);
        c.quadraticCurveTo(2, -6, 4, 0);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = "#3a3a3a";
        c.beginPath();
        c.arc(1, -13, 1, 0, 7);
        c.fill();
      } else if (k === "poissonE") {
        c.fillStyle = "#8a5a33";
        c.beginPath();
        c.roundRect(-10, -8, 20, 12, 2);
        c.fill();
        c.stroke();
        c.fillStyle = "#4a8ab0";
        c.beginPath();
        c.ellipse(-1, -2, 6, 3, 0, 0, 7);
        c.fill();
        c.beginPath();
        c.moveTo(4, -2);
        c.lineTo(8, -5);
        c.lineTo(8, 1);
        c.closePath();
        c.fill();
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(-5, -2.6, 0.9, 0, 7);
        c.fill();
      } else if (k === "ancre") {
        c.strokeStyle = "#4a5560";
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(0, -12);
        c.lineTo(0, 5);
        c.moveTo(-6, -1);
        c.quadraticCurveTo(0, 8, 6, -1);
        c.moveTo(-4, -8);
        c.lineTo(4, -8);
        c.stroke();
        c.beginPath();
        c.arc(0, -13.5, 2, 0, 7);
        c.stroke();
      } else if (k === "filets") {
        c.fillStyle = "#6a4426";
        c.fillRect(-10, -14, 2, 16);
        c.fillRect(8, -14, 2, 16);
        c.strokeStyle = "rgba(220,200,150,.9)";
        c.lineWidth = 0.7;
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.moveTo(-8, -12 + i * 3);
          c.quadraticCurveTo(0, -10 + i * 3, 8, -12 + i * 3);
          c.stroke();
          c.beginPath();
          c.moveTo(-8 + i * 4, -12);
          c.lineTo(-8 + i * 4, 1);
          c.stroke();
        }
        c.fillStyle = "#e8d070";
        c.beginPath();
        c.arc(-3, -4, 1.4, 0, 7);
        c.arc(4, -7, 1.4, 0, 7);
        c.fill();
      }
      c.restore();
    }
    // Lumières qui protègent des créatures la nuit (voir REGLAGES.lumiere)
    function lumieresNuit(is) {
      if (!is || !isNight()) return [];
      const L = REGLAGES.lumiere,
        out = [];
      if (is.home) {
        if (FIRE.t > 0) out.push({ x: CAMP.x, y: CAMP.y, r: L.feuDeCamp, feu: true });
        if (harborProjects.phare) {
          const P = PLACE.phare || village.light;
          if (P) out.push({ x: P.x, y: P.y, r: L.phare });
        }
        for (const d of partie.decorations)
          if (DECO_DEF[d.k]?.light) out.push({ x: d.x, y: d.y, r: L.decoration });
      }
      if (foot.on && foot.is === is && partie.outfit.utility === "beltLamp")
        out.push({ x: foot.x, y: foot.y, r: L.lanterneCeinture, porte: true });
      return out;
    }
    // Halo chaud au sol qui montre les zones protégées la nuit
    function drawHalosLumiere(ox, oy) {
      if (!foot.on) return;
      const dk = darkness();
      if (dk < 0.3) return;
      for (const l of lumieresNuit(foot.is)) {
        const X = l.x + ox,
          Y = l.y + oy;
        if (X < -l.r || Y < -l.r || X > W + l.r || Y > H + l.r) continue;
        // dégradé ovale : son bord correspond exactement à la zone protégée
        ctx.save();
        ctx.translate(X, Y);
        ctx.scale(1, REGLAGES.lumiere.aplatissement);
        const g = ctx.createRadialGradient(0, 0, l.r * 0.2, 0, 0, l.r);
        const a = (0.16 + 0.03 * Math.sin(gameTime * 3 + l.x)) * Math.min(1, (dk - 0.3) * 2);
        g.addColorStop(0, "rgba(255,190,110," + a.toFixed(3) + ")");
        g.addColorStop(0.8, "rgba(255,170,90," + (a * 0.6).toFixed(3) + ")");
        g.addColorStop(1, "rgba(255,170,90,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, l.r, 0, 7);
        ctx.fill();
        ctx.restore();
      }
    }
    function drawDecos(ox, oy) {
      if (!partie.decorations.length && !decoMode) return;
      const night = darkness() > 0.45;
      for (const d of partie.decorations.slice().sort((a, b) => a.y - b.y)) {
        const X = d.x + ox,
          Y = d.y + oy;
        if (X < -30 || Y < -30 || X > W + 30 || Y > H + 30) continue;
        drawDecoItem(ctx, d.k, X, Y, false);
        if (night && DECO_DEF[d.k].light && d.k !== "torche") {
          // (la lueur des torches est dessinée après la nuit, js/17d-soirees.js)
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.45 + 0.08 * Math.sin(gameTime * 6 + d.x);
          ctx.drawImage(softDot("255,200,110"), X - 36, Y - 56, 72, 72);
          ctx.restore();
        }
      }
      if (decoMode) {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,.25)";
        ctx.setLineDash([2, 4]);
        for (const d of partie.decorations) {
          ctx.beginPath();
          ctx.arc(d.x + ox, d.y + oy, DECO_DEF[d.k].r, 0, 7);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // ===== ARME SECONDAIRE — feu grégeois et mouette dressée =====
    const secondaryWeapons = { own: {}, slots: ["baril"], cd: {}, fireT: 0, trailT: 0, fog: 0, dash: 0 };
    const SEC_INFO = {
      baril: {
        name: "Tonneau explosif",
        desc: "Largue un tonneau du sac derrière le bateau.",
        icon: "barrel",
      },
      brume: {
        name: "Rideau de brume",
        desc: "Interrompt les poursuites pendant 4 s. Recharge 24 s.",
        cost: { "r:brume": 2, "r:charbon": 2 },
        cd: 24,
        icon: "fog",
      },
      voile: {
        name: "Coup de voile",
        desc: "Une brève accélération dans le cap actuel. Recharge 16 s.",
        cost: { "r:bois": 6, "r:resine": 2 },
        cd: 16,
        icon: "sail",
      },
      feu: {
        name: "Feu grégeois",
        desc: "Un jet de flammes devant la proue pendant 2 secondes, qui laisse une traînée brûlante sur l’eau. Recharge 10 s.",
        cost: { g: 600, "r:charbon": 6, "r:poudre": 3 },
        cd: 10,
      },
      mouette: {
        name: "Mouette dressée",
        desc: "Elle fond sur le monstre ciblé (ou le plus proche) et le pique cinq fois. Recharge 12 s.",
        cost: { g: 400, "r:poissec": 6 },
        cd: 12,
      },
    };
    const FIREP = [];
    let GULLA = null;
    function restoreSeaAbilities(saved) {
      secondaryWeapons.own = {};
      secondaryWeapons.cd = {};
      secondaryWeapons.fireT = secondaryWeapons.trailT = secondaryWeapons.fog = secondaryWeapons.dash = 0;
      for (const [key, ability] of Object.entries(SEC_INFO))
        if (ability.cost && saved?.own?.[key] === true) secondaryWeapons.own[key] = true;
      const slots = Array.isArray(saved?.slots) ? saved.slots : ["baril", saved?.cur];
      secondaryWeapons.slots = [
        ...new Set(slots.filter((key) => key === "baril" || Object.hasOwn(secondaryWeapons.own, key))),
      ].slice(0, 2);
    }

    function secReady(k) {
      return (
        secondaryWeapons.slots.includes(k) &&
        secondaryWeapons.own[k] &&
        !(secondaryWeapons.cd[k] > 0) &&
        !foot.on &&
        !partie.sinking &&
        !mine.on &&
        !paused &&
        tune.hidden &&
        !docked() &&
        crew.st === "boat" &&
        fish.mode === "idle"
      );
    }
    function secUse(k) {
      if (!secReady(k)) return;
      if (k === "brume") {
        secondaryWeapons.fog = 4;
        secondaryWeapons.cd[k] = SEC_INFO[k].cd;
        for (const creature of serpents) {
          creature.aggro = 0;
          creature.chasing = false;
        }
        return;
      }
      if (k === "voile") {
        if (ANCHOR.on) {
          popText(boat.x, boat.y - 34, "Relève l’ancre", "220,235,245");
          return;
        }
        const launch = BOAT_PHYSICS.max * sailK() * 0.75,
          forward = boat.vx * Math.cos(boat.a) + boat.vy * Math.sin(boat.a);
        const impulse = Math.max(0, launch - forward);
        boat.vx += Math.cos(boat.a) * impulse;
        boat.vy += Math.sin(boat.a) * impulse;
        secondaryWeapons.dash = 1;
        secondaryWeapons.cd[k] = SEC_INFO[k].cd;
        return;
      }
      if (k === "feu") {
        secondaryWeapons.fireT = 2.2;
        secondaryWeapons.cd.feu = SEC_INFO.feu.cd;
        if (audioCtx) {
          noise(1.6, 0.12, 900);
          tone(90, 1.2, "sawtooth", 0.04, 0, -30);
        }
        shake = Math.max(shake, 0.15);
      } else {
        let tg =
          combat.target && serpents.includes(combat.target) && !combat.target.hidden ? combat.target : null;
        if (!tg) {
          let bd = 460;
          for (const s of serpents) {
            if (s.hidden) continue;
            const d = Math.hypot(s.segs[0].x - boat.x, s.segs[0].y - boat.y);
            if (d < bd) {
              bd = d;
              tg = s;
            }
          }
        }
        if (!tg) {
          popText(boat.x, boat.y - 34, "Aucun monstre à portée", "220,235,245");
          return;
        }
        GULLA = { x: boat.x, y: boat.y - 10, tg, st: "go", hits: 0, t: 0, a: 0 };
        secondaryWeapons.cd.mouette = SEC_INFO.mouette.cd;
        if (audioCtx) {
          tone(1500, 0.25, "sawtooth", 0.02, 0, -500);
          tone(1350, 0.2, "sawtooth", 0.015, 0.25, -400);
        }
      }
      armsUIk = "";
    }
    function secBurn(s, v, x, y) {
      s.burnAcc = (s.burnAcc || 0) + v;
      if (s.burnAcc >= 1) {
        const d = Math.floor(s.burnAcc);
        s.burnAcc -= d;
        const h = s.segs[0];
        let bx = x + (boat.x - h.x) * 0.2,
          by = y + (boat.y - h.y) * 0.2;
        if (Math.hypot(bx - h.x, by - h.y) < 2) {
          bx = h.x - 8;
          by = h.y - 3;
        }
        const dd = Math.hypot(h.x - boat.x, h.y - boat.y) || 1;
        dmgMonster(s, d, { x: bx, y: by, vx: ((h.x - boat.x) / dd) * 60, vy: ((h.y - boat.y) / dd) * 60 });
      }
    } // impact avec une direction (le recul en a besoin)
    function secTick(dt) {
      if (dt <= 0) return;
      for (const key of Object.keys(secondaryWeapons.cd))
        secondaryWeapons.cd[key] = Math.max(0, secondaryWeapons.cd[key] - dt);
      secondaryWeapons.fog = Math.max(0, secondaryWeapons.fog - dt);
      secondaryWeapons.dash = Math.max(0, secondaryWeapons.dash - dt);
      if (foot.on || partie.sinking) {
        secondaryWeapons.fog = 0;
        secondaryWeapons.dash = 0;
      }

      if (secondaryWeapons.fireT > 0 && !foot.on) {
        secondaryWeapons.fireT -= dt;
        const c = Math.cos(boat.a),
          s2 = Math.sin(boat.a),
          bx = boat.x + c * 28,
          by = boat.y + s2 * 28,
          dps = cDmg() * 3.5;
        for (let k = 0; k < 4; k++) {
          const sp = (Math.random() - 0.5) * 0.6,
            v = 180 + Math.random() * 120;
          effects.push({
            x: bx,
            y: by,
            vx: Math.cos(boat.a + sp) * v + boat.vx,
            vy: Math.sin(boat.a + sp) * v + boat.vy,
            life: 0.45,
            c: Math.random() < 0.5 ? "255,150,40" : "255,210,90",
            r: 3.4,
            grow: 1,
          });
        }
        for (const s of serpents.slice()) {
          if (s.hidden) continue;
          const h = s.segs[0],
            dx = h.x - boat.x,
            dy = h.y - boat.y,
            d = Math.hypot(dx, dy),
            da = Math.abs(
              Math.atan2(Math.sin(Math.atan2(dy, dx) - boat.a), Math.cos(Math.atan2(dy, dx) - boat.a)),
            );
          if (d < 170 && da < 0.45) secBurn(s, dps * dt, h.x, h.y);
        }
        secondaryWeapons.trailT -= dt;
        if (secondaryWeapons.trailT <= 0) {
          secondaryWeapons.trailT = 0.12;
          FIREP.push({
            x: boat.x + c * (60 + Math.random() * 60),
            y: boat.y + s2 * (60 + Math.random() * 60),
            life: 3,
            r: 16 + Math.random() * 8,
          });
        }
      }
      for (let i = FIREP.length - 1; i >= 0; i--) {
        const p = FIREP[i];
        p.life -= dt;
        if (p.life <= 0) {
          FIREP.splice(i, 1);
          continue;
        }
        for (const s of serpents.slice()) {
          if (s.hidden) continue;
          const h = s.segs[0];
          if (Math.hypot(h.x - p.x, h.y - p.y) < p.r + 10) secBurn(s, cDmg() * 1.2 * dt, h.x, h.y);
        }
      }
      if (GULLA) {
        const G = GULLA;
        G.t += dt;
        if (G.st !== "back" && !serpents.includes(G.tg)) G.st = "back";
        const tx = G.st === "back" ? boat.x : G.tg.segs[0].x,
          ty = G.st === "back" ? boat.y : G.tg.segs[0].y - 6,
          dx = tx - G.x,
          dy = ty - G.y,
          d = Math.hypot(dx, dy);
        G.a = Math.atan2(dy, dx);
        if (G.st === "go") {
          if (d < 16) {
            G.st = "peck";
            G.pT = 0;
          } else {
            G.x += (dx / d) * 300 * dt;
            G.y += (dy / d) * 300 * dt;
          }
        } else if (G.st === "peck") {
          G.x = tx + Math.sin(G.t * 9) * 10;
          G.y = ty + Math.cos(G.t * 7) * 6;
          G.pT -= dt;
          if (G.pT <= 0) {
            G.pT = 0.35;
            G.hits++;
            {
              const h = G.tg.segs[0];
              let bx = G.x,
                by = G.y - 6;
              if (Math.hypot(bx - h.x, by - h.y) < 2) {
                bx = h.x - 6;
                by = h.y - 6;
              }
              dmgMonster(G.tg, Math.max(1, Math.round(cDmg() * 0.9)), {
                x: bx,
                y: by,
                vx: Math.cos(G.a) * 40,
                vy: Math.sin(G.a) * 40,
              });
            }
            if (audioCtx) tone(1800, 0.04, "square", 0.02);
            if (G.hits >= 5) G.st = "back";
          }
        } else {
          if (d < 20) GULLA = null;
          else {
            G.x += (dx / d) * 320 * dt;
            G.y += (dy / d) * 320 * dt;
          }
        }
      }
    }
    function drawSecWorld(ox, oy) {
      if (secondaryWeapons.fog > 0 && !foot.on && !partie.sinking) {
        const mist = softDot("193,222,215");
        ctx.save();
        ctx.globalAlpha = Math.min(0.55, secondaryWeapons.fog * 0.3);
        for (let i = 0; i < 5; i++) {
          const a = i * 1.26 + gameTime * 0.4,
            x = boat.x + ox + Math.cos(a) * 26,
            y = boat.y + oy + Math.sin(a) * 22;
          ctx.drawImage(mist, x - 42, y - 42, 84, 84);
        }
        ctx.restore();
      }
      for (const p of FIREP) {
        const X = p.x + ox,
          Y = p.y + oy,
          a = Math.min(1, p.life / 1.2);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = a * (0.55 + 0.25 * Math.sin(gameTime * 20 + p.x));
        ctx.drawImage(softDot("255,130,30"), X - p.r * 1.6, Y - p.r * 1.6, p.r * 3.2, p.r * 3.2);
        ctx.globalAlpha = a * 0.6;
        ctx.drawImage(softDot("255,220,120"), X - p.r * 0.7, Y - p.r * 0.7, p.r * 1.4, p.r * 1.4);
        ctx.restore();
      }
      if (GULLA) {
        const G = GULLA,
          X = G.x + ox,
          Y = G.y + oy - 8,
          fl = Math.sin(gameTime * 22) * 0.8;
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(G.a);
        ctx.fillStyle = "rgba(0,0,0,.18)";
        ctx.beginPath();
        ctx.ellipse(-2, 14, 7, 2.6, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#5a6a78";
        ctx.lineWidth = 1;
        for (const sd of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(-1, 0);
          ctx.quadraticCurveTo(-4, sd * (10 + fl * 4), -10, sd * (14 + fl * 6));
          ctx.quadraticCurveTo(-5, sd * 5, 2, sd * 1.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = "#f4f4f0";
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 3.4, 0, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffb020";
        ctx.beginPath();
        ctx.moveTo(8, -1);
        ctx.lineTo(12, 0);
        ctx.lineTo(8, 1.2);
        ctx.fill();
        ctx.fillStyle = "#1a1a1a";
        ctx.beginPath();
        ctx.arc(5.5, -1, 0.8, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#c0392b";
        ctx.fillRect(1, -3.6, 2.2, 1.4);
        ctx.restore();
      }
    }
    const seaAbilityButtons = [document.getElementById("secBtn"), document.getElementById("secBtn2")];
    function abilityIcon(key) {
      return SEC_INFO[key].icon || (key === "feu" ? "fire" : "bird");
    }
    for (const button of seaAbilityButtons) {
      button.addEventListener("pointerdown", (e) => e.stopPropagation());
      button.addEventListener("click", () => {
        audio();
        secUse(button.dataset.ability);
      });
    }
    function secUI() {
      const show =
        !foot.on && !mine.on && !paused && tune.hidden && !docked() && crew.st === "boat" && !partie.sinking;
      const slots = secondaryWeapons.slots.filter((key) => key !== "baril");
      seaAbilityButtons.forEach((button, index) => {
        const key = slots[index];
        button.hidden = !show || !key;
        if (!show || !key) return;
        if (button.dataset.ability !== key) {
          button.dataset.ability = key;
          button.setAttribute("aria-label", SEC_INFO[key].name);
          button.innerHTML =
            '<svg class="boardIcon" viewBox="0 0 24 24" aria-hidden="true"><use href="#board-' +
            abilityIcon(key) +
            '"/></svg>';
        }
        const seconds = secondaryWeapons.cd[key] || 0;
        button.dataset.cooldown = seconds > 0 ? Math.ceil(seconds) + " s" : "";
        button.disabled = !secReady(key);
      });
    }
    // ===== ÎLE PRINCIPALE — bâtiments style « île » (chaume, planches, pilotis) et villageois en 3/4 =====
    const ICON_OUTLINE = "#4a3524",
      ICON_LINE_WIDTH = 2.6;
    let iShRec = null;
    // Bâtiments d'île déserte — refuge et chantier façon naufragé (coque retournée, voiles rapiécées), le reste façon Robinson (branches, feuilles de palmier, murs tressés, pierres). Contour fin.

    function drawIconPoly(c, pts, fill, lw) {
      c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      c.fillStyle = fill;
      c.fill();
      c.lineWidth = lw || ICON_LINE_WIDTH;
      c.strokeStyle = ICON_OUTLINE;
      c.stroke();
    }
    function drawIconRect(c, x, y, w, h, fill, r, lw) {
      c.beginPath();
      c.roundRect(x, y, w, h, r || 2);
      c.fillStyle = fill;
      c.fill();
      c.lineWidth = lw || ICON_LINE_WIDTH;
      c.strokeStyle = ICON_OUTLINE;
      c.stroke();
    }
    // l'ombre et la terre battue sont dessinées en direct sous le bâtiment (voir isleGround) : ici on note seulement l'emprise
    function setIconShadow(c, x, y, rx, ry) {
      iShRec = { x, y, rx, ry };
    }
    function iLeaf(c, x, y, L, W, a, col) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(L * 0.5, -W, L, 0);
      c.quadraticCurveTo(L * 0.5, W, 0, 0);
      c.fillStyle = col;
      c.fill();
      c.lineWidth = 1.3;
      c.strokeStyle = "rgba(18,58,26,.8)";
      c.stroke();
      c.restore();
    }
    const ILEAF = [
      ["#4a894b", "#5f9e55", "#3a7541", "#8da458"],
      ["#4a894b", "#5f9e55", "#9a9e5a", "#b4a261"],
      ["#54904f", "#72a358", "#a7a45e", "#bda865"],
    ];
    // toit de feuilles de palmier posées en couches (plus ou moins sèches selon le bâtiment), faîtage en branche ou ligature
    function iThatch(c, pts, base, seed) {
      const cols = ILEAF[(seed || 0) % 3];
      drawIconPoly(c, pts, "#487b44");
      c.save();
      c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      c.clip();
      const ys = pts.map((p) => p[1]),
        xs = pts.map((p) => p[0]),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys),
        x0 = Math.min(...xs),
        x1 = Math.max(...xs),
        R = mineRandom(seed || 7);
      for (let y = y1 + 10; y > y0 - 14; y -= 15)
        for (let x = x0 - 10; x < x1 + 14; x += 15)
          iLeaf(
            c,
            x + R() * 5,
            y - 18,
            36 + R() * 8,
            11,
            Math.PI / 2 + (R() - 0.5) * 0.35,
            cols[(R() * cols.length) | 0],
          );
      {
        const g = c.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, "rgba(235,255,190,.14)");
        g.addColorStop(0.45, "rgba(235,255,190,0)");
        g.addColorStop(0.55, "rgba(10,30,10,0)");
        g.addColorStop(1, "rgba(10,30,10,.34)");
        c.fillStyle = g;
        c.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      c.restore();
      drawIconPoly(c, pts, "rgba(0,0,0,0)");
      if (pts.length === 4) {
        const a = pts[1],
          b = pts[2];
        drawIconRect(c, a[0] - 8, a[1] - 4, b[0] - a[0] + 16, 8, "#8a765e", 4, 2);
        for (const x of [a[0] + 3, b[0] - 9]) drawIconRect(c, x, a[1] - 6, 6, 12, "#e2d4ac", 2, 1.6);
      } else if (pts.length === 3) {
        const a = pts[1];
        c.strokeStyle = ICON_OUTLINE;
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(a[0] - 7, a[1] + 3);
        c.lineTo(a[0] + 7, a[1] + 10);
        c.moveTo(a[0] + 7, a[1] + 3);
        c.lineTo(a[0] - 7, a[1] + 10);
        c.stroke();
        c.strokeStyle = "#e2d4ac";
        c.lineWidth = 4;
        c.stroke();
      }
    }
    function iFringe(c, x0, x1, y, seed) {
      const R = mineRandom(seed || 3),
        cols = ILEAF[(seed || 0) % 3];
      for (let x = x0 + 3; x < x1; x += 11)
        iLeaf(c, x, y - 5, 16 + R() * 8, 5, Math.PI / 2 + (R() - 0.5) * 0.4, cols[(R() * 3) | 0]);
    }
    // mur de branches tressées
    function iPlanks(c, x, y, w, h, col) {
      drawIconRect(c, x, y, w, h, col || "#aa8b61", 4);
      c.save();
      c.beginPath();
      c.roundRect(x, y, w, h, 4);
      c.clip();
      c.strokeStyle = "rgba(74,48,22,.40)";
      c.lineWidth = 1.6;
      for(let i=0;i<Math.min(28,Math.floor(w*h/160));i++){
        const xx=x+((i*37)%97)/97*w, yy=y+((i*53)%89)/89*h;
        c.strokeStyle=i%2?"rgba(255,235,195,.23)":"rgba(72,43,23,.18)";c.lineWidth=.8;
        c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+7,yy-1.2,xx+15,yy);c.stroke();
      }
      const wg=c.createLinearGradient(x,y,x+w,y+h);wg.addColorStop(0,'rgba(255,230,177,.19)');wg.addColorStop(.45,'rgba(255,230,177,0)');wg.addColorStop(1,'rgba(49,27,17,.22)');c.fillStyle=wg;c.fillRect(x,y,w,h);c.strokeStyle="rgba(74,48,22,.34)";c.lineWidth=1.6;
      let row = 0;
      for (let yy = y + 6; yy < y + h; yy += 13, row++) {
        c.beginPath();
        c.moveTo(x, yy);
        c.quadraticCurveTo(x + w * .55, yy + (row % 2 ? 2 : -2), x + w, yy);
        c.stroke();
      }
      {
        const g = c.createLinearGradient(0, y, 0, y + 18);
        g.addColorStop(0, "rgba(40,20,5,.38)");
        g.addColorStop(1, "rgba(40,20,5,0)");
        c.fillStyle = g;
        c.fillRect(x, y, w, 18);
      }
      {
        const g = c.createLinearGradient(x + w * 0.55, 0, x + w, 0);
        g.addColorStop(0, "rgba(40,20,5,0)");
        g.addColorStop(1, "rgba(40,20,5,.3)");
        c.fillStyle = g;
        c.fillRect(x, y, w, h);
      }
      c.restore();
      c.beginPath();
      c.roundRect(x, y, w, h, 4);
      c.lineWidth = ICON_LINE_WIDTH;
      c.strokeStyle = ICON_OUTLINE;
      c.stroke();
    }
    // mur en planches d'épave (refuge)
    function iPlanksW(c, x, y, w, h, col) {
      drawIconRect(c, x, y, w, h, col, 3);
      c.save();
      c.beginPath();
      c.roundRect(x, y, w, h, 3);
      c.clip();
      const R = mineRandom((Math.abs(x * 7 + y * 13 + w * 3) | 0) + 5);
      for (let xx = x; xx < x + w; xx += 11) {
        const v = R();
        c.fillStyle = v < 0.34 ? "rgba(255,242,214,.2)" : v < 0.67 ? "rgba(84,54,26,.14)" : "rgba(0,0,0,0)";
        c.fillRect(xx, y, 11, h);
        if (R() < 0.3) {
          c.fillStyle = "rgba(84,52,22,.5)";
          c.beginPath();
          c.ellipse(xx + 5.5, y + h * (0.3 + R() * 0.5), 1.7, 2.6, 0, 0, 7);
          c.fill();
        }
      }
      c.strokeStyle = "rgba(80,50,20,.5)";
      c.lineWidth = 1.5;
      for (let xx = x + 11; xx < x + w; xx += 11) {
        c.beginPath();
        c.moveTo(xx, y + 2);
        c.lineTo(xx, y + h - 2);
        c.stroke();
      }
      {
        const g = c.createLinearGradient(0, y, 0, y + 18);
        g.addColorStop(0, "rgba(50,25,5,.4)");
        g.addColorStop(1, "rgba(50,25,5,0)");
        c.fillStyle = g;
        c.fillRect(x, y, w, 18);
      }
      {
        const g = c.createLinearGradient(x + w * 0.6, 0, x + w, 0);
        g.addColorStop(0, "rgba(50,25,5,0)");
        g.addColorStop(1, "rgba(50,25,5,.26)");
        c.fillStyle = g;
        c.fillRect(x + w * 0.6, y, w * 0.4, h);
      }
      c.restore();
      c.strokeStyle = ICON_OUTLINE;
      c.lineWidth = ICON_LINE_WIDTH;
      c.beginPath();
      c.roundRect(x, y, w, h, 3);
      c.stroke();
    }
    // poteau en branche écorcée, ligaturé en haut
    function iBam(c, x, y, w, h, col) {
      drawIconRect(c, x, y, w, h, "#8a765e", 3);
      c.fillStyle = "rgba(255,235,200,.22)";
      c.fillRect(x + 1.4, y + 3, w * 0.26, h - 6);
      c.fillStyle = "rgba(40,25,8,.22)";
      c.fillRect(x + w * 0.66, y + 3, w * 0.26, h - 6);
      c.fillStyle = "rgba(60,38,16,.55)";
      for (let yy = y + 30; yy < y + h - 10; yy += 34) {
        c.beginPath();
        c.ellipse(x + w * 0.5, yy, 1.5, 2.4, 0, 0, 7);
        c.fill();
      }
      drawIconRect(c, x - 2, y + 8, w + 4, 8, "#e2d4ac", 2, 1.6);
    }
    // pilotis en bois flotté, ligaturés, posés sur des pierres
    function iStilts(c, x0, x1, y, h) {
      for (const x of [x0, (x0 + x1) / 2, x1]) {
        drawIconRect(c, x - 4, y, 8, h, "#97856e", 2);
        c.fillStyle = "rgba(50,30,10,.22)";
        c.fillRect(x + 0.6, y + 2, 2.6, h - 6);
        drawIconRect(c, x - 5.5, y + 7, 11, 6, "#e2d4ac", 2, 1.6);
        drawIconRect(c, x - 9, y + h - 4, 18, 8, "#a7a297", 4);
      }
    }
    function iHib(c, x, y, col) {
      c.fillStyle = col || "#e7566f";
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.ellipse(x + Math.cos(i * 1.256) * 4, y + Math.sin(i * 1.256) * 4, 4, 2.6, i * 1.256, 0, 7);
        c.fill();
      }
      c.fillStyle = "#f5d05a";
      c.beginPath();
      c.arc(x, y, 1.8, 0, 7);
      c.fill();
    }
    function iWin(c, x, y, sh) {
      drawIconRect(c, x-2,y-2,34,30,"#8a6544",4,1.6);drawIconRect(c, x, y, 30, 26, "#98ccd8", 3, 2.2);
      c.save();const glass=c.createLinearGradient(x,y,x+30,y+26);glass.addColorStop(0,"rgba(235,251,242,.72)");glass.addColorStop(1,"rgba(31,83,106,.35)");c.fillStyle=glass;c.fillRect(x+2,y+2,26,22);c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=1.5;c.beginPath();c.moveTo(x+4,y+12);c.lineTo(x+12,y+4);c.stroke();c.restore();
      drawIconRect(c, x - 12, y, 11, 26, sh, 2, 2.2);
      drawIconRect(c, x + 31, y, 11, 26, sh, 2, 2.2);
      c.strokeStyle = ICON_OUTLINE;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(x + 15, y);
      c.lineTo(x + 15, y + 26);
      c.stroke();
      drawIconRect(c, x - 4, y + 26, 38, 7, "#845d3b", 2, 2.2);
      iHib(c, x + 6, y + 24, "#e7566f");
      iHib(c, x + 16, y + 23, "#f1b13d");
      iHib(c, x + 26, y + 24, "#ee83ba");
    }
    function iStone(c, x, y, rx, ry, k) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, 7);
      c.fillStyle = k ? "#919a9d" : "#abb1b3";
      c.fill();
      c.lineWidth = 1.8;
      c.strokeStyle = ICON_OUTLINE;
      c.stroke();
      c.fillStyle = "rgba(255,255,255,.3)";
      c.beginPath();
      c.ellipse(x - rx * 0.25, y - ry * 0.3, rx * 0.45, ry * 0.3, 0, 0, 7);
      c.fill();
    }
    function iBarrel(c, x, y, s) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      drawIconRect(c, -12, -18, 24, 36, "#946d47", 7);
      c.strokeStyle = "#606467";
      c.lineWidth = 3;
      for (const yy of [-10, 10]) {
        c.beginPath();
        c.moveTo(-12, yy);
        c.lineTo(12, yy);
        c.stroke();
      }
      c.fillStyle = "rgba(255,255,255,.18)";
      c.fillRect(-8, -15, 4, 30);
      c.restore();
    }
    // voile rapiécée tendue (naufragé)
    function iSail(c, pts, seed) {
      drawIconPoly(c, pts, "#ece3cb");
      c.save();
      c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      c.clip();
      const R = mineRandom(seed || 5),
        xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]),
        x0 = Math.min(...xs),
        x1 = Math.max(...xs),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys);
      c.strokeStyle = "rgba(150,125,85,.45)";
      c.lineWidth = 1.4;
      for (let x = x0 + 16; x < x1 + 10; x += 22) {
        c.beginPath();
        c.moveTo(x, y0);
        c.lineTo(x - 6, y1);
        c.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const px = x0 + (x1 - x0) * (0.2 + R() * 0.6),
          py = y0 + (y1 - y0) * (0.35 + R() * 0.45);
        c.fillStyle = ["#d4c3a1", "#c5b091", "#b8c1c5"][i];
        c.fillRect(px - 8, py - 6, 16, 12);
        c.setLineDash([3, 3]);
        c.strokeStyle = "rgba(90,60,30,.8)";
        c.lineWidth = 1.2;
        c.strokeRect(px - 8, py - 6, 16, 12);
        c.setLineDash([]);
      }
      {
        const g = c.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0.5, "rgba(60,40,10,0)");
        g.addColorStop(1, "rgba(60,40,10,.28)");
        c.fillStyle = g;
        c.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      c.restore();
      drawIconPoly(c, pts, "rgba(0,0,0,0)");
    }
    // coque de barque retournée servant de toit (naufragé)
    function iHull(c, x0, x1, yT, yB, col) {
      const path = () => {
        c.beginPath();
        c.moveTo(x0, yB);
        c.quadraticCurveTo(x0 + 10, yT, (x0 + x1) / 2, yT - 6);
        c.quadraticCurveTo(x1 - 10, yT, x1, yB);
        c.closePath();
      };
      path();
      c.fillStyle = col || "#a07449";
      c.fill();
      c.save();
      c.clip();
      c.strokeStyle = "rgba(60,36,14,.5)";
      c.lineWidth = 1.6;
      for (let i = 1; i < 5; i++) {
        const y = yT + ((yB - yT) * i) / 5;
        c.beginPath();
        c.moveTo(x0 - 5, y + 6);
        c.quadraticCurveTo((x0 + x1) / 2, y - 10, x1 + 5, y + 6);
        c.stroke();
      }
      {
        const g = c.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, "rgba(255,240,200,.18)");
        g.addColorStop(0.5, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(40,20,5,.32)");
        c.fillStyle = g;
        c.fillRect(x0, yT - 10, x1 - x0, yB - yT + 10);
      }
      c.fillStyle = "rgba(91,138,90,.5)";
      c.beginPath();
      c.ellipse(x0 + (x1 - x0) * 0.16, yB - 4, (x1 - x0) * 0.1, 7, 0, 0, 7);
      c.fill();
      c.restore();
      path();
      c.lineWidth = ICON_LINE_WIDTH;
      c.strokeStyle = ICON_OUTLINE;
      c.stroke();
      c.strokeStyle = ICON_OUTLINE;
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(x0 + 16, yT + 8);
      c.quadraticCurveTo((x0 + x1) / 2, yT - 16, x1 - 16, yT + 8);
      c.stroke();
      c.strokeStyle = "#66472e";
      c.lineWidth = 4.4;
      c.stroke();
    }
    function iPort(c, x, y, r) {
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fillStyle = "#98ccd8";
      c.fill();
      c.lineWidth = 5.4;
      c.strokeStyle = ICON_OUTLINE;
      c.stroke();
      c.lineWidth = 3;
      c.strokeStyle = "#c2a25b";
      c.stroke();
      c.strokeStyle = "rgba(255,255,255,.6)";
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(x, y, r * 0.55, 3.6, 4.6);
      c.stroke();
    }
    // maison sur pilotis (variantes : couleur des volets, du bois, filet)
    // Opt-in native architecture candidate. Never used by the world sprite cache.
    function merHouseArchitecture(c,v,amount){
      const a=Math.max(0,Math.min(1,Number(amount)||0));if(!a)return;
      c.save();try{
        c.globalAlpha*=a;c.lineJoin="round";c.lineCap="round";
        // Model the depth of the existing palm-leaf roof without extending its outline.
        const top=v.gable?-70:-104,pts=v.gable?[[-119,-6],[-89,-68],[89,-68],[119,-6]]:[[-119,-6],[0,-101],[119,-6]];
        c.save();c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
        const roof=c.createLinearGradient(-100,top,100,-6);roof.addColorStop(0,"rgba(255,227,151,.24)");roof.addColorStop(.5,"rgba(227,204,120,.025)");roof.addColorStop(1,"rgba(34,48,29,.26)");c.fillStyle=roof;c.fillRect(-122,top,244,-6-top);
        for(let y=-13;y>top+7;y-=15){
          c.strokeStyle="rgba(39,53,28,.26)";c.lineWidth=2.6;c.beginPath();c.moveTo(-124,y);c.quadraticCurveTo(0,y+5,124,y);c.stroke();
          c.strokeStyle="rgba(236,227,164,.23)";c.lineWidth=1.1;c.beginPath();c.moveTo(-124,y-2);c.quadraticCurveTo(0,y+2,124,y-2);c.stroke();
        }
        c.restore();
        // Recessed eave; keep the lamp, shutters and door clear.
        const shade=c.createLinearGradient(0,-2,0,5);shade.addColorStop(0,"rgba(40,25,17,.42)");shade.addColorStop(1,"rgba(40,25,17,0)");c.fillStyle=shade;c.fillRect(-87,-2,153,7);c.fillRect(77,-2,10,7);
        // Load-bearing posts, end-grain pegs and highlights inside existing facade.
        for(const x of [-85,76]){
          const g=c.createLinearGradient(x,0,x+9,0);g.addColorStop(0,"#d1a878");g.addColorStop(.24,"#a77b51");g.addColorStop(.78,"#825a3c");g.addColorStop(1,"#593d2b");c.fillStyle=g;c.fillRect(x,1,9,44);
          c.strokeStyle="rgba(244,213,160,.48)";c.lineWidth=1;c.beginPath();c.moveTo(x+2,4);c.quadraticCurveTo(x+4,22,x+2,40);c.stroke();
          for(const y of [5,40]){c.fillStyle="#543c2b";c.beginPath();c.arc(x+5,y,1.8,0,Math.PI*2);c.fill();c.fillStyle="#c7a375";c.beginPath();c.arc(x+4.5,y-.5,.7,0,Math.PI*2);c.fill();}
        }
        // Window lintels and sills: preserve the existing flowers and glazing.
        for(const x of [-62,34]){
          c.fillStyle="#6a4934";c.fillRect(x-2,4,34,2);c.fillStyle="#d8b27e";c.fillRect(x-1,4,32,.8);
          c.strokeStyle="rgba(236,202,148,.65)";c.lineWidth=1.15;c.beginPath();c.moveTo(x-3,36);c.lineTo(x+32,36);c.stroke();
          c.strokeStyle="rgba(53,42,30,.55)";c.lineWidth=1;c.beginPath();c.moveTo(x+15,9);c.lineTo(x+15,29);c.stroke();
        }
        // Door casing, iron nailheads, and a brighter floor edge.
        c.strokeStyle="#d0a873";c.lineWidth=1.4;c.beginPath();c.moveTo(-19,46);c.lineTo(-19,3);c.lineTo(19,3);c.stroke();
        c.strokeStyle="rgba(52,30,18,.48)";c.lineWidth=1.6;c.beginPath();c.moveTo(20,5);c.lineTo(20,46);c.stroke();
        c.fillStyle="#765136";for(const x of [-94,-62,-30,30,62,94]){c.beginPath();c.arc(x,53,1.5,0,Math.PI*2);c.fill();}
        c.strokeStyle="rgba(231,195,139,.55)";c.lineWidth=1.1;c.beginPath();c.moveTo(-101,49);c.lineTo(101,49);c.stroke();
      }finally{c.restore();}
    }
    // Only the world-sprite builder opts in; studio reference sprites remain unchanged.
    let merLiveBuildingFinish=0;
    function isleHouse(c, v) {
      const sh = v.sh || "#4a9f9a",
        wall = v.wall || "#e2c89a";
      c.lineJoin = "round";
      c.lineCap = "round";
      setIconShadow(c, 0, 96, 130, 24);
      iStilts(c, -80, 80, 52, 40);
      drawIconRect(c, -104, 48, 208, 10, "#996d46", 3);
      c.save();c.strokeStyle="#60452f";c.lineWidth=1;for(let x=-96;x<100;x+=13){c.beginPath();c.moveTo(x,49);c.lineTo(x,56);c.stroke();}c.restore();
      iPlanks(c, -88, -12, 176, 62, wall);
      for(const x of [-85,79]){drawIconRect(c,x,-10,7,60,"#85603f",2,1.2);c.fillStyle="#c6a174";c.fillRect(x+1,-8,2,55);}
      c.save();c.fillStyle="rgba(47,30,18,.24)";c.fillRect(-87,-8,174,7);c.restore();
      iWin(c, -62, 6, sh);
      iWin(c, 34, 6, sh);
      drawIconRect(c,-21,0,42,50,"#a67a4d",9,2);drawIconRect(c, -16, 4, 32, 46, "#754e33", 14);
      c.save();c.strokeStyle="rgba(224,184,122,.35)";c.lineWidth=1;for(const x of [-9,0,9]){c.beginPath();c.moveTo(x,12);c.lineTo(x,46);c.stroke();}c.restore();
      c.fillStyle = "#e0c072";
      c.beginPath();
      c.arc(8, 30, 2.6, 0, 7);
      c.fill();
      for (let i = 0; i < 3; i++){drawIconRect(c, -18 + i * 2, 58 + i * 12, 36 - i * 4, 8, "#b08557", 2);c.fillStyle="#d6b17c";c.fillRect(-16+i*2,59+i*12,32-i*4,2);}
      if (v.gable)
        iThatch(
          c,
          [
            [-122, -4],
            [-90, -70],
            [90, -70],
            [122, -4],
          ],
          v.roof || "#cea960",
          v.seed,
        );
      else
        iThatch(
          c,
          [
            [-122, -4],
            [0, -104],
            [122, -4],
          ],
          v.roof || "#cea960",
          v.seed,
        );
      iFringe(c, -122, 122, -6, v.seed);
      if (!v.gable) {
        c.strokeStyle = "#76583b";
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(0, -104);
        c.lineTo(0, -120);
        c.stroke();
        c.fillStyle = "#f1e5d2";
        c.beginPath();
        c.ellipse(0, -122, 6, 4, 0, 0, 7);
        c.fill();
        c.lineWidth = 2;
        c.stroke();
      }
      c.fillStyle = "#3a2d1f";
      c.fillRect(70, -2, 3, 16);
      drawIconRect(c, 66, 12, 11, 14, "#f6cf7d", 4);
      if (v.net) {
        c.strokeStyle = "rgba(230,210,160,.95)";
        c.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.moveTo(-100, 56 + i * 7);
          c.quadraticCurveTo(-120, 62 + i * 7, -136, 56 + i * 7);
          c.stroke();
          c.beginPath();
          c.moveTo(-100 - i * 8, 54);
          c.lineTo(-104 - i * 8, 88);
          c.stroke();
        }
        c.fillStyle = "#dca261";
        c.beginPath();
        c.arc(-118, 72, 3, 0, 7);
        c.fill();
      }
      if (v.chim) {
        drawIconRect(c, 40, -96, 18, 34, "#a7a297", 3);
      }
      merVillageHouse(c,v);
      const artFinish=v.architectureFinish??merLiveBuildingFinish;if(artFinish)merHouseArchitecture(c,v,artFinish);
    }
    // refuge niveau 0 : abri de voile rapiécée tendue sur une perche
    function isleTent(c) {
      c.lineJoin = "round";
      c.lineCap = "round";
      setIconShadow(c, 0, 52, 96, 18);
      drawIconRect(c, -3, -66, 6, 20, "#8a765e", 2);
      c.fillStyle = "#c44e38";
      c.beginPath();
      c.moveTo(3, -66);
      c.lineTo(18, -61);
      c.lineTo(3, -56);
      c.fill();
      drawIconPoly(
        c,
        [
          [0, -50],
          [38, -56],
          [97, 31],
          [70, 46],
        ],
        "#b4a182",
      );
      iSail(
        c,
        [
          [-70, 46],
          [0, -50],
          [70, 46],
        ],
        17,
      );
      drawIconPoly(
        c,
        [
          [-16, 46],
          [0, 6],
          [16, 46],
        ],
        "#2f2318",
      );
      drawIconRect(c, -5, -52, 10, 8, "#e2d4ac", 2, 1.6);
      c.strokeStyle = "#c3a87b";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-70, 46);
      c.lineTo(-86, 58);
      c.moveTo(70, 46);
      c.lineTo(86, 58);
      c.stroke();
      for (const x of [-86, 86]) drawIconRect(c, x - 2.5, 54, 5, 9, "#8a765e", 2, 1.6);
    }
    // refuge niveau 1 : cabane de planches d'épave sous une barque retournée
    function isleCabin(c) {
      c.lineJoin = "round";
      c.lineCap = "round";
      setIconShadow(c, 0, 66, 96, 18);
      iStilts(c, -50, 50, 30, 32);
      drawIconRect(c, -66, 26, 132, 8, "#996d46", 3);
      iPlanksW(c, -58, -14, 116, 42, "#c3a17a");
      drawIconPoly(
        c,
        [
          [-12, 28],
          [-12, 0],
          [0, -6],
          [12, 0],
          [12, 28],
        ],
        "#ece3cb",
      );
      c.strokeStyle = "rgba(150,125,85,.6)";
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(-3, -4);
      c.lineTo(-5, 28);
      c.moveTo(5, -4);
      c.lineTo(6, 28);
      c.stroke();
      iPort(c, -31, 7, 9);
      for (let i = 0; i < 3; i++) drawIconRect(c, -14 + i * 2, 34 + i * 10, 28 - i * 4, 7, "#b08557", 2);
      iHull(c, -84, 84, -70, -8);
      c.strokeStyle = "#3a2d1f";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(34, -10);
      c.lineTo(34, 2);
      c.stroke();
      drawIconRect(c, 29, 2, 10, 12, "#f6cf7d", 4, 1.8);
    }
    // refuge niveau 2 : grande maison d'épave — longue coque retournée, hublots, tuyau de poêle, tonneau et filet
    function isleMaison(c) {
      c.lineJoin = "round";
      c.lineCap = "round";
      setIconShadow(c, 0, 96, 130, 24);
      iStilts(c, -80, 80, 52, 40);
      drawIconRect(c, -104, 48, 208, 10, "#996d46", 3);
      iPlanksW(c, -88, -12, 176, 62, "#c9a982");
      iPort(c, -47, 19, 12);
      iPort(c, 49, 19, 12);
      drawIconPoly(
        c,
        [
          [-16, 50],
          [-16, 10],
          [0, 2],
          [16, 10],
          [16, 50],
        ],
        "#ece3cb",
      );
      c.strokeStyle = "rgba(150,125,85,.6)";
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-4, 5);
      c.lineTo(-7, 50);
      c.moveTo(6, 5);
      c.lineTo(8, 50);
      c.stroke();
      for (let i = 0; i < 3; i++) drawIconRect(c, -18 + i * 2, 58 + i * 12, 36 - i * 4, 8, "#b08557", 2);
      drawIconRect(c, 44, -112, 14, 40, "#6f7578", 3);
      drawIconRect(c, 40, -116, 22, 8, "#606467", 3);
      iHull(c, -122, 122, -96, -4, "#996d44");
      c.strokeStyle = "#3a2d1f";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(78, -4);
      c.lineTo(78, 12);
      c.stroke();
      drawIconRect(c, 72, 12, 12, 14, "#f6cf7d", 4, 1.8);
      c.strokeStyle = "rgba(230,210,160,.95)";
      c.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.moveTo(-100, 56 + i * 7);
        c.quadraticCurveTo(-120, 62 + i * 7, -136, 56 + i * 7);
        c.stroke();
        c.beginPath();
        c.moveTo(-100 - i * 8, 54);
        c.lineTo(-104 - i * 8, 88);
        c.stroke();
      }
      c.fillStyle = "#dca261";
      c.beginPath();
      c.arc(-118, 72, 3, 0, 7);
      c.fill();
      iBarrel(c, 112, 74, 0.9);
    }
    function isleWell(c) {
      c.lineJoin = "round";
      setIconShadow(c, 0, 30, 46, 12);
      for (const x of [-30, 30]) iBam(c, x - 4, -56, 8, 70);
      iThatch(
        c,
        [
          [-46, -50],
          [0, -84],
          [46, -50],
        ],
        "#a9af66",
        21,
      );
      iFringe(c, -46, 46, -52, 21);
      c.strokeStyle = "#573820";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-30, -40);
      c.lineTo(30, -40);
      c.stroke();
      c.strokeStyle = "#c3a87b";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(6, -40);
      c.lineTo(6, -12);
      c.stroke();
      drawIconRect(c, 0, -14, 12, 10, "#845d3b", 2);
      c.fillStyle = "#9a958d";
      c.strokeStyle = ICON_OUTLINE;
      c.lineWidth = ICON_LINE_WIDTH;
      c.beginPath();
      c.ellipse(0, 10, 34, 14, 0, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = "#436982";
      c.beginPath();
      c.ellipse(0, 6, 24, 8, 0, 0, 7);
      c.fill();
      c.stroke();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI,
          x = Math.cos(a) * 30,
          y = 12 + Math.sin(a) * 12;
        c.fillStyle = i % 2 ? "#b7b0a2" : "#8a867d";
        c.beginPath();
        c.ellipse(x, y, 7, 5, 0, 0, 7);
        c.fill();
        c.lineWidth = 1.4;
        c.stroke();
      }
      merVillageWell(c);
    }
    function isleLight(c) {
      c.lineJoin = "round";
      setIconShadow(c, 0, 70, 52, 16);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI,
          x = Math.cos(a) * 36,
          y = 64 + Math.sin(a) * 10;
        c.fillStyle = i % 2 ? "#a7a297" : "#8a867d";
        c.beginPath();
        c.ellipse(x, y, 10, 7, 0, 0, 7);
        c.fill();
        c.lineWidth = 1.6;
        c.strokeStyle = ICON_OUTLINE;
        c.stroke();
      }
      drawIconPoly(
        c,
        [
          [-28, 64],
          [-18, -90],
          [18, -90],
          [28, 64],
        ],
        "#f2eee5",
      );
      c.save();
      c.beginPath();
      c.moveTo(-28, 64);
      c.lineTo(-18, -90);
      c.lineTo(18, -90);
      c.lineTo(28, 64);
      c.closePath();
      c.clip();
      c.fillStyle = "#c44e38";
      for (const y of [-60, -10, 40]) c.fillRect(-40, y, 80, 20);
      c.restore();
      drawIconPoly(
        c,
        [
          [-28, 64],
          [-18, -90],
          [18, -90],
          [28, 64],
        ],
        "rgba(0,0,0,0)",
      );
      drawIconRect(c, -8, 30, 16, 30, "#754e33", 8);
      drawIconRect(c, -26, -98, 52, 10, "#5c5b5f", 3);
      drawIconRect(c, -18, -128, 36, 30, "#f9e7ac", 4);
      c.strokeStyle = ICON_OUTLINE;
      c.lineWidth = 2;
      for (const x of [-6, 6]) {
        c.beginPath();
        c.moveTo(x, -128);
        c.lineTo(x, -98);
        c.stroke();
      }
      drawIconPoly(
        c,
        [
          [-30, -126],
          [0, -156],
          [30, -126],
        ],
        "#af4236",
      );
      c.fillStyle = "rgba(255,255,255,.22)";
      c.beginPath();
      c.moveTo(-22, -128);
      c.lineTo(-2, -150);
      c.lineTo(-8, -128);
      c.fill();
    }
    function isleCoop(c) {
      c.lineJoin = "round";
      setIconShadow(c, 10, 62, 110, 18);
      iStilts(c, -58, 22, 24, 30);
      iPlanks(c, -68, -10, 100, 36, "#d0a97b");
      drawIconRect(c, -32, 0, 24, 26, "#392716", 12);
      for (let i = 0; i < 4; i++) {
        c.strokeStyle = "#845d3b";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(-26 + i * 3, 26 + i * 8);
        c.lineTo(-10 + i * 3, 26 + i * 8);
        c.stroke();
      }
      iThatch(
        c,
        [
          [-84, -4],
          [-18, -60],
          [48, -4],
        ],
        "#d5b86d",
        41,
      );
      iFringe(c, -84, 48, -6, 41);
      c.strokeStyle = "#675038";
      c.lineWidth = 4;
      c.strokeRect(40, 14, 96, 44);
      c.strokeStyle = "#8a765e";
      c.lineWidth = 3;
      for (let x = 44; x < 136; x += 12) {
        c.beginPath();
        c.moveTo(x, 10);
        c.lineTo(x, 60);
        c.stroke();
      }
    }
    function isleHive(c) {
      c.lineJoin = "round";
      setIconShadow(c, 0, 44, 90, 14);
      for (const x of [-60, 60]) iBam(c, x - 4, -40, 8, 82);
      iThatch(
        c,
        [
          [-80, -34],
          [-50, -64],
          [50, -64],
          [80, -34],
        ],
        "#c19c56",
        51,
      );
      iFringe(c, -80, 80, -36, 51);
      drawIconRect(c, -58, 22, 116, 10, "#845d3b", 2);
      for (const x of [-30, 30]) {
        c.fillStyle = "#d7b25e";
        c.strokeStyle = "#66481e";
        c.lineWidth = ICON_LINE_WIDTH;
        c.beginPath();
        c.ellipse(x, 4, 24, 26, 0, Math.PI, 0);
        c.lineTo(x + 24, 22);
        c.lineTo(x - 24, 22);
        c.closePath();
        c.fill();
        c.stroke();
        c.strokeStyle = "rgba(120,80,20,.65)";
        c.lineWidth = 2;
        for (let r = 0; r < 4; r++) {
          const yy = -14 + r * 8,
            w = Math.sqrt(Math.max(0, 1 - Math.pow((yy - 4) / 26, 2))) * 24;
          c.beginPath();
          c.moveTo(x - w, yy);
          c.lineTo(x + w, yy);
          c.stroke();
        }
        c.fillStyle = "#392716";
        c.beginPath();
        c.arc(x, 22, 5, Math.PI, 0);
        c.fill();
      }
    }
    function isleDryer(c) {
      c.lineJoin = "round";
      setIconShadow(c, 0, 50, 96, 14);
      for (const x of [-62, 62]) iBam(c, x - 4, -40, 8, 86);
      iThatch(
        c,
        [
          [-80, -34],
          [-52, -60],
          [52, -60],
          [80, -34],
        ],
        "#a0ad5e",
        61,
      );
      iFringe(c, -80, 80, -36, 61);
      c.strokeStyle = "#675038";
      c.lineWidth = 4;
      for (const y of [-20, 8]) {
        c.beginPath();
        c.moveTo(-62, y);
        c.lineTo(62, y);
        c.stroke();
      }
      drawIconRect(c, -30, 36, 60, 10, "#684d32", 5);
    }
    function isleSaw(c) {
      c.lineJoin = "round";
      setIconShadow(c, 0, 56, 120, 18);
      for (const x of [-70, 70]) iBam(c, x - 5, -20, 10, 72);
      iThatch(
        c,
        [
          [-96, -12],
          [-70, -56],
          [70, -56],
          [96, -12],
        ],
        "#b28d59",
        71,
      );
      iFringe(c, -96, 96, -14, 71);
      drawIconRect(c, -50, 20, 70, 20, "#996d46", 8);
      c.fillStyle = "#d0a97b";
      c.beginPath();
      c.ellipse(20, 30, 7, 10, 0, 0, 7);
      c.fill();
      c.lineWidth = ICON_LINE_WIDTH;
      c.strokeStyle = ICON_OUTLINE;
      c.stroke();
    }
    function isleOven(c) {
      c.lineJoin = "round";
      setIconShadow(c, 0, 44, 70, 14);
      for (const x of [-54, 54]) iBam(c, x - 4, -44, 8, 84);
      iThatch(
        c,
        [
          [-70, -36],
          [-44, -64],
          [44, -64],
          [70, -36],
        ],
        "#a28357",
        81,
      );
      iFringe(c, -70, 70, -38, 81);
      drawIconPoly(
        c,
        [
          [-38, 26],
          [36, 26],
          [46, 18],
          [46, 34],
          [35, 44],
          [-38, 44],
        ],
        "#787065",
      );
      for (let i = 0; i < 9; i++) iStone(c, -48 + i * 12, 34 + (i % 2) * 3, 9, 6, i % 2);
      c.fillStyle = "#bc7548";
      c.strokeStyle = ICON_OUTLINE;
      c.lineWidth = ICON_LINE_WIDTH;
      c.beginPath();
      c.ellipse(0, 26, 40, 10, 0, 0, 7);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(0, 24, 36, Math.PI, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "rgba(255,255,255,.18)";
      c.beginPath();
      c.arc(-10, 10, 14, Math.PI * 1.1, Math.PI * 1.6);
      c.lineTo(-10, 10);
      c.fill();
      c.fillStyle = "#2a180f";
      c.beginPath();
      c.arc(0, 24, 14, Math.PI, 0);
      c.closePath();
      c.fill();
      c.stroke();
      for (let i = 0; i < 3; i++) drawIconRect(c, 40, 10 + i * 7, 26, 6, "#845d3b", 3, 1.6);
    }
    function isleChest(c) {
      c.lineJoin = "round";
      setIconShadow(c, 0, 22, 46, 10);
      drawIconRect(c, -34, -6, 68, 28, "#845d3b", 4);
      drawIconPoly(
        c,
        [
          [34, -6],
          [43, -11],
          [43, 14],
          [34, 22],
        ],
        "#63442b",
      );
      c.fillStyle = "#a1774b";
      c.beginPath();
      c.moveTo(-34, -6);
      c.quadraticCurveTo(0, -30, 34, -6);
      c.closePath();
      c.fill();
      c.lineWidth = ICON_LINE_WIDTH;
      c.strokeStyle = ICON_OUTLINE;
      c.stroke();
      c.fillStyle = "#5c5b5f";
      for (const x of [-22, 18]) c.fillRect(x, -16, 5, 38);
      c.fillStyle = "#e0c072";
      drawIconRect(c, -5, 0, 10, 10, "#e0c072", 2, 1.6);
      c.strokeStyle = "#c3a87b";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-34, 8);
      c.quadraticCurveTo(0, 14, 34, 8);
      c.stroke();
    }
    // Commercial architecture: isolated native preview details.
    function merWorkshopFinish(c,lvl,amount){
      const a=Math.max(0,Math.min(1,Number(amount)||0));if(!a)return;
      c.save();try{
        c.globalAlpha*=a;c.lineCap="round";
        c.save();c.beginPath();c.roundRect(-72,7,144,18,3);c.clip();
        const wood=c.createLinearGradient(0,7,0,25);wood.addColorStop(0,"rgba(255,221,158,.28)");wood.addColorStop(.4,"rgba(174,123,71,.10)");wood.addColorStop(1,"rgba(59,34,21,.29)");c.fillStyle=wood;c.fillRect(-72,7,144,18);
        for(let x=-58;x<60;x+=18){c.strokeStyle="rgba(75,46,26,.36)";c.lineWidth=.8;c.beginPath();c.moveTo(x,10);c.bezierCurveTo(x+7,11,x+7,8,x+13,10);c.stroke();}
        c.restore();
        for(const x of [-60,-18,30,65]){c.fillStyle="#674733";c.beginPath();c.arc(x,22,1.8,0,Math.PI*2);c.fill();c.fillStyle="#e1bd87";c.beginPath();c.arc(x-.5,21.5,.65,0,Math.PI*2);c.fill();}
        if(lvl>=2){
          c.save();c.beginPath();c.moveTo(-116,-61);c.lineTo(-95,-96);c.lineTo(95,-96);c.lineTo(116,-61);c.closePath();c.clip();
          const g=c.createLinearGradient(-110,-96,110,-60);g.addColorStop(0,"rgba(245,231,157,.24)");g.addColorStop(1,"rgba(39,54,24,.25)");c.fillStyle=g;c.fillRect(-120,-98,240,38);
          for(const y of [-84,-70]){c.strokeStyle="rgba(31,50,25,.32)";c.lineWidth=2;c.beginPath();c.moveTo(-120,y);c.quadraticCurveTo(0,y+3,120,y);c.stroke();}c.restore();
          for(const x of [-94,94])for(const y of [-48,-43]){c.strokeStyle="#d8bd8d";c.lineWidth=1.5;c.beginPath();c.moveTo(x-3,y);c.lineTo(x+3,y+1);c.stroke();}
          c.strokeStyle="rgba(234,236,219,.64)";c.lineWidth=1.4;c.beginPath();c.arc(98,30,14,3.8,5.5);c.stroke();
          c.strokeStyle="rgba(54,58,56,.48)";c.beginPath();c.arc(98,30,14,.2,2);c.stroke();
        }
        if(lvl>=3){
          c.strokeStyle="#c6c1ac";c.lineWidth=1.2;for(const [x,y] of [[-132,5],[-120,1],[-110,9],[-132,24]]){c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y-1);c.stroke();}
          c.strokeStyle="rgba(247,163,75,.7)";c.lineWidth=1.3;c.beginPath();c.arc(-118,22,9.5,Math.PI,0);c.stroke();
          c.strokeStyle="#c5c8c0";c.lineWidth=1.2;c.beginPath();c.moveTo(0,23);c.lineTo(35,23);c.stroke();
          c.strokeStyle="#353d42";c.beginPath();c.moveTo(12,33);c.lineTo(22,33);c.stroke();
        }
      }finally{c.restore();}
    }
    function merYardFinish(c,amount){
      const a=Math.max(0,Math.min(1,Number(amount)||0));if(!a)return;
      c.save();try{
        c.globalAlpha*=a;c.lineCap="round";
        for(let i=0;i<6;i++){const x=-110+i*6,y=70-i*10,w=220-i*12;
          c.strokeStyle="rgba(231,190,126,.64)";c.lineWidth=1.2;c.beginPath();c.moveTo(x+4,y+2);c.lineTo(x+w-4,y+2);c.stroke();
          c.fillStyle="#65482f";for(const xx of [x+7,x+w-7]){c.beginPath();c.arc(xx,y+5,1.15,0,Math.PI*2);c.fill();}}
        c.strokeStyle="#d5aa71";c.lineWidth=1.5;c.beginPath();c.moveTo(-66,11);c.quadraticCurveTo(0,48,66,11);c.stroke();
        for(let i=-4;i<=4;i++){c.strokeStyle="rgba(220,177,116,.64)";c.lineWidth=1.3;c.beginPath();c.moveTo(i*14-1,4+Math.abs(i)*.5);c.quadraticCurveTo(i*15-1,-30,i*12-1,-44+Math.abs(i)*4);c.stroke();}
        c.save();c.beginPath();c.moveTo(-131,-71);c.lineTo(-103,-103);c.lineTo(103,-103);c.lineTo(131,-71);c.closePath();c.clip();
        const sail=c.createLinearGradient(-100,-104,100,-70);sail.addColorStop(0,"rgba(255,246,215,.27)");sail.addColorStop(1,"rgba(110,91,67,.23)");c.fillStyle=sail;c.fillRect(-134,-104,268,34);
        c.strokeStyle="rgba(120,98,68,.4)";c.lineWidth=1.1;for(const x of [-68,-24,24,68]){c.beginPath();c.moveTo(x,-104);c.quadraticCurveTo(x+4,-87,x+9,-70);c.stroke();}c.restore();
        for(const x of [-110,110]){c.strokeStyle="#c5a57a";c.lineWidth=1.6;for(const y of [-70,-66]){c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y+1);c.stroke();}}
        c.strokeStyle="#e1c49b";c.lineWidth=.9;c.beginPath();c.moveTo(150,-58);c.lineTo(150,-23);c.stroke();
        c.fillStyle="#d1ac78";c.fillRect(145,-20,10,2);
      }finally{c.restore();}
    }
    function isleYard(c,finish=0) {
      c.lineJoin = "round";
      setIconShadow(c, 0, 70, 150, 26);
      for (let i = 0; i < 6; i++)
        drawIconRect(
          c,
          -110 + i * 6,
          30 - i * 10 + 40,
          220 - i * 12,
          10,
          i % 2 ? "#b08557" : "#996d46",
          2,
          1.6,
        );
      c.strokeStyle = ICON_OUTLINE;
      c.lineWidth = ICON_LINE_WIDTH;
      c.fillStyle = "#845d3b";
      c.beginPath();
      c.moveTo(-70, 10);
      c.quadraticCurveTo(0, 52, 70, 10);
      c.lineTo(60, 0);
      c.quadraticCurveTo(0, 36, -60, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = "#66472e";
      c.lineWidth = 5;
      for (let i = -4; i <= 4; i++) {
        c.beginPath();
        c.moveTo(i * 14, 4 + Math.abs(i) * 0.5);
        c.quadraticCurveTo(i * 15, -30, i * 12, -44 + Math.abs(i) * 4);
        c.stroke();
      }
      c.strokeStyle = "#845d3b";
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-64, -30);
      c.quadraticCurveTo(0, -56, 64, -30);
      c.stroke();
      for (const x of [-110, 110]) iBam(c, x - 5, -80, 10, 130);
      iSail(
        c,
        [
          [-134, -70],
          [-104, -104],
          [104, -104],
          [134, -70],
        ],
        91,
      );
      for (const x of [-110, 110]) drawIconRect(c, x - 7, -72, 14, 7, "#e2d4ac", 2, 1.6);
      iBam(c, 112, -40, 8, 90);
      c.strokeStyle = "#573820";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(116, -40);
      c.lineTo(150, -60);
      c.stroke();
      c.strokeStyle = "#c3a87b";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(150, -60);
      c.lineTo(150, -20);
      c.stroke();
      drawIconRect(c, 143, -22, 14, 12, "#845d3b", 2);
      if(finish||merLiveBuildingFinish)merYardFinish(c,finish||merLiveBuildingFinish);
    }
    const ISLE_S = {
      house: 0.3,
      tent: 0.32,
      cabin: 0.3,
      maison: 0.34,
      well: 0.36,
      light: 0.42,
      coop: 0.42,
      hive: 0.32,
      dryer: 0.32,
      saw: 0.36,
      oven: 0.34,
      chest: 0.34,
      yard: 0.34,
    };
    const isleShadowCache = {};
    // établi : parcelle à bâtir, puis table de rondins (bois), abri de palmes et meule (pierre), enclume et fourneau (fer)
    function drawEtabliWorld(ox, oy) {
      workbench.scr = null;
      if (!workbench.lvl || !PLACE.etabli) return;
      const X = PLACE.etabli.x + ox,
        Y = PLACE.etabli.y + oy;
      if (X < -90 || Y < -90 || X > W + 90 || Y > H + 90) return;
      drawAtDepth(PLACE.etabli.x, PLACE.etabli.y + 10, 62, () => {
        drawEtabli(X, Y);
        drawIcon("hammer", X, Y - 40, 9);
      });
      workbench.scr = { k: "atelier", x: X, y: Y - 6 };
    }
    function drawEtabli(X, Y) {
      if (!workbench.lvl) return;
      drawIsle("etabli:" + workbench.lvl, X, Y - 4, 84, 74, (c) => isleEtab(c, workbench.lvl));
      if (workbench.lvl >= 3) {
        const fl = 0.7 + 0.3 * Math.sin(gameTime * 8);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.45 * fl;
        ctx.drawImage(softDot("255,150,60"), X - 38, Y - 2, 24, 24);
        ctx.restore();
      }
    }
    function isleEtab(c, lvl,finish=0) {
      c.lineJoin = "round";
      c.lineCap = "round";
      setIconShadow(c, 0, 64, 112, 20);
      if (lvl >= 2) {
        iBam(c, -98, -70, 9, 132);
        iBam(c, 90, -70, 9, 132);
        iThatch(
          c,
          [
            [-120, -60],
            [-96, -98],
            [96, -98],
            [120, -60],
          ],
          "",
          61,
        );
        iFringe(c, -118, 118, -58, 61);
      }
      // billot et hache
      drawIconRect(c, -110, 30, 34, 32, "#967c5e", 6);
      c.fillStyle = "#d3b993";
      c.strokeStyle = ICON_OUTLINE;
      c.lineWidth = ICON_LINE_WIDTH;
      c.beginPath();
      c.ellipse(-93, 31, 17, 6, 0, 0, 7);
      c.fill();
      c.stroke();
      c.strokeStyle = "rgba(120,84,44,.7)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(-93, 31, 9, 3, 0, 0, 7);
      c.stroke();
      c.save();
      c.translate(-90, 26);
      c.rotate(-0.5);
      drawIconRect(c, -2.5, -40, 5, 42, "#896c4d", 2, 2);
      drawIconPoly(
        c,
        [
          [-3, -40],
          [-16, -44],
          [-18, -28],
          [-3, -30],
        ],
        "#acb2b5",
        2,
      );
      c.restore();
      // table de rondins
      for (const x of [-62, 52]) drawIconRect(c, x, 24, 11, 40, "#8a765e", 3);
      c.strokeStyle = ICON_OUTLINE;
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(-54, 52);
      c.lineTo(56, 36);
      c.stroke();
      c.strokeStyle = "#8a765e";
      c.lineWidth = 4.2;
      c.stroke();
      drawIconPoly(
        c,
        [
          [-74, 6],
          [-56, -12],
          [86, -12],
          [74, 6],
        ],
        "#c9a37a",
      );
      drawIconPoly(
        c,
        [
          [74, 6],
          [86, -12],
          [86, 7],
          [74, 26],
        ],
        "#7e5c3f",
      );
      drawIconRect(c, -74, 6, 148, 20, "#b1875d", 5);
      c.strokeStyle = "rgba(90,56,24,.5)";
      c.lineWidth = 1.4;
      for (const y of [12.5, 19.5]) {
        c.beginPath();
        c.moveTo(-70, y);
        c.lineTo(70, y);
        c.stroke();
      }
      c.fillStyle = "rgba(255,235,200,.25)";
      c.fillRect(-70, 8, 140, 3);
      for (const x of [-74, -25, 24, 62]) {
        c.fillStyle = "#d3b993";
        c.strokeStyle = ICON_OUTLINE;
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(x + 6, 16, 4.5, 8, 0, 0, 7);
        c.fill();
        c.stroke();
      }
      // planche en cours, scie, marteau
      drawIconRect(c, -58, -4, 62, 10, "#d3b485", 2, 2);
      c.save();
      c.translate(-22, -8);
      c.rotate(-0.18);
      drawIconPoly(
        c,
        [
          [-22, -2],
          [22, -8],
          [22, 4],
          [-22, 6],
        ],
        "#c5cbcd",
        2,
      );
      c.strokeStyle = "rgba(70,80,86,.9)";
      c.lineWidth = 1;
      for (let x = -20; x < 22; x += 5) {
        c.beginPath();
        c.moveTo(x, 6 - ((x + 22) / 44) * 2);
        c.lineTo(x + 2.5, 9 - ((x + 22) / 44) * 2);
        c.stroke();
      }
      drawIconRect(c, 20, -12, 14, 18, "#875d3b", 4, 2);
      c.restore();
      c.save();
      c.translate(38, -2);
      c.rotate(0.5);
      drawIconRect(c, -2.5, -24, 5, 28, "#896c4d", 2, 2);
      drawIconRect(c, -9, -30, 18, 10, "#6f7578", 2, 2);
      c.restore();
      if (lvl >= 2) {
        // meule de pierre et réserve de pierres
        drawIconRect(c, 82, 30, 6, 34, "#8a765e", 2, 2);
        drawIconRect(c, 108, 30, 6, 34, "#8a765e", 2, 2);
        c.beginPath();
        c.arc(98, 30, 17, 0, 7);
        c.fillStyle = "#abb1b3";
        c.fill();
        c.lineWidth = ICON_LINE_WIDTH;
        c.strokeStyle = ICON_OUTLINE;
        c.stroke();
        c.beginPath();
        c.arc(98, 30, 11, 0, 7);
        c.strokeStyle = "rgba(70,80,86,.5)";
        c.lineWidth = 1.2;
        c.stroke();
        c.beginPath();
        c.arc(98, 30, 3.4, 0, 7);
        c.fillStyle = "#66472e";
        c.fill();
        c.strokeStyle = ICON_OUTLINE;
        c.lineWidth = 1.6;
        c.stroke();
        iStone(c, -28, 62, 9, 6, 0);
        iStone(c, -14, 64, 8, 5, 1);
        iStone(c, -22, 56, 7, 5, 1);
      }
      if (lvl >= 3) {
        // fourneau de pierre rougeoyant et enclume
        drawIconRect(c, -136, -6, 36, 40, "#919a9d", 5);
        for (const [x, y] of [
          [-132, 2],
          [-118, -2],
          [-126, 14],
          [-112, 12],
          [-130, 24],
        ]) {
          c.strokeStyle = "rgba(60,68,74,.6)";
          c.lineWidth = 1.2;
          c.beginPath();
          c.arc(x, y, 5, 0, 3.14);
          c.stroke();
        }
        c.beginPath();
        c.arc(-118, 22, 9, Math.PI, 0);
        c.lineTo(-109, 32);
        c.lineTo(-127, 32);
        c.closePath();
        c.fillStyle = "#2a180f";
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = ICON_OUTLINE;
        c.stroke();
        c.fillStyle = "#ed8f43";
        c.beginPath();
        c.arc(-118, 28, 6, Math.PI, 0);
        c.fill();
        c.fillStyle = "#f6cf7d";
        c.beginPath();
        c.arc(-118, 29, 3, Math.PI, 0);
        c.fill();
        drawIconRect(c, -126, -22, 12, 18, "#7f868a", 3);
        drawIconRect(c, 6, 34, 22, 28, "#967c5e", 5);
        drawIconPoly(
          c,
          [
            [-4, 22],
            [38, 22],
            [32, 30],
            [24, 30],
            [24, 36],
            [10, 36],
            [10, 30],
            [2, 30],
          ],
          "#52575b",
        );
        c.fillStyle = "rgba(255,255,255,.3)";
        c.fillRect(0, 23, 34, 2);
      }
      merVillageBench(c,lvl);
      if(finish||merLiveBuildingFinish)merWorkshopFinish(c,lvl,finish||merLiveBuildingFinish);
    }
    // camp du naufragé : abri de voile, pierres de foyer, bûches
    function isleCastCamp(c) {
      c.lineJoin = "round";
      c.lineCap = "round";
      setIconShadow(c, 0, 50, 76, 16);
      drawIconRect(c, -52, -40, 6, 92, "#8a765e", 2);
      iSail(
        c,
        [
          [-56, -34],
          [30, 42],
          [-64, 46],
        ],
        23,
      );
      drawIconRect(c, -56, -42, 12, 8, "#e2d4ac", 2, 1.6);
      for (const [x, y, k] of [
        [44, 48, 0],
        [58, 44, 1],
        [70, 50, 0],
        [52, 56, 1],
        [66, 58, 0],
      ])
        iStone(c, x, y, 8, 5.5, k);
      c.save();
      c.translate(60, 48);
      c.rotate(0.4);
      drawIconRect(c, -13, -3, 26, 7, "#674d34", 3, 1.8);
      c.rotate(-0.9);
      drawIconRect(c, -13, -3, 26, 7, "#76593c", 3, 1.8);
      c.restore();
    }
    window.__merVillageBuildingSprite=(id,before,architectureFinish=0)=>{
      const map={house0:[86,88,.3,c=>isleHouse(c,{sh:"#578d87",seed:9,net:1,roof:"#cbad66",architectureFinish:before?0:architectureFinish})],house1:[86,88,.3,c=>isleHouse(c,{sh:"#af7858",wall:"#d9b98e",gable:1,seed:5,roof:"#bc965a",architectureFinish:before?0:architectureFinish})],well:[36,62,.36,isleWell],bench1:[84,74,.3,c=>isleEtab(c,1,before?0:architectureFinish)],bench2:[84,74,.3,c=>isleEtab(c,2,before?0:architectureFinish)],bench3:[84,74,.3,c=>isleEtab(c,3,before?0:architectureFinish)],yard:[118,96,.34,c=>isleYard(c,before?0:architectureFinish)]};
      const [w,h,s,fn]=map[id],cv=document.createElement("canvas"),K=3;const frame=merSpriteFrame(w,h,MER_BUILDING_PAD);cv.width=frame.w*K;cv.height=frame.h*K;
      const c=cv.getContext("2d"),old=merVillageBefore,shadow=iShRec;c.setTransform(K*s,0,0,K*s,cv.width/2,cv.height/2);
      try{merVillageBefore=before;iShRec=null;fn(c);}finally{merVillageBefore=old;iShRec=shadow;}uiIconOutline(cv,2.2);return cv;
    };
    function isleSprite(key, w, h, fn, s) {
      const frame=merSpriteFrame(w,h,MER_BUILDING_PAD);
      const art=window.__merLiveArtPreview&&/^(house|yard|etabli)(:|$)/.test(key);
      const c = spriteOf("isle_padded_" + key+(art?"_art32":""), frame.w, frame.h, () => {
        ctx.save();
        ctx.scale(s, s);
        iShRec = null;
        const previous=merLiveBuildingFinish;merLiveBuildingFinish=art ? .85 : 0;
        try{fn(ctx);}finally{merLiveBuildingFinish=previous;}
        if(art&&new URLSearchParams(location.search).get("test")==="1"){const seen=window.__merLiveArtBuildings||(window.__merLiveArtBuildings={});seen[key]=true;}
        if (iShRec)
          isleShadowCache[key] = {
            x: iShRec.x * s,
            y: iShRec.y * s,
            rx: iShRec.rx * s,
            ry: iShRec.ry * s,
            h: [...key].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7),
            art: !!art,
          };
        ctx.restore();
      });
      if (!c.outlined) {
        c.outlined = true;
        uiIconOutline(c, 2.2);
      } // Même contour brun que les arbres autour des constructions
      return c;
    }
    // Art32: one bounded world sprite per footprint, painted under actors.
    // Small footprints retain their native terrain treatment.
    function merLiveFoundation(G,x,y){
      if(!G.art||G.rx<15||G.rx>90)return false;
      const rx=G.rx,ry=Math.max(G.ry*1.5,rx*.3);
      if(ry>36)return false;
      const w=Math.ceil(rx*2.6+12),h=Math.ceil(ry*2.6+18);
      const key="isle-foundation-art32-"+G.h+"-"+w+"-"+h;
      const cv=spriteOf(key,w,h,()=>{
        const layout=window.__merPreviewLighting.foundation(rx,ry,G.h);
        window.__merPaintVillageFoundation(ctx,{x:0,y:0},layout);
      });
      ctx.drawImage(cv,x-w/2,y-h/2,w,h);
      if(new URLSearchParams(location.search).get("test")==="1"){
        const seen=window.__merLiveArtFoundations||(window.__merLiveArtFoundations={});
        seen[key]={rx,ry,w,h};
      }
      return true;
    }
    // Test-only isolated exercise of the actual world sprite and foundation paths.
    if(new URLSearchParams(location.search).get("test")==="1")window.__merAuditLiveArchitecture=()=>{
      if(!window.__merLiveArtPreview)throw Error("Live art preview required");
      const models=[
        ["house:audit0",86,88,.3,c=>isleHouse(c,{sh:"#578d87",seed:9,net:1,roof:"#cbad66"})],
        ["house:audit1",86,88,.3,c=>isleHouse(c,{sh:"#af7858",wall:"#d9b98e",gable:1,seed:5,roof:"#bc965a"})],
        ...[1,2,3].map(l=>["etabli:audit"+l,84,74,.3,c=>isleEtab(c,l)]),
        ["yard:audit",118,96,.34,c=>isleYard(c)]
      ];
      const cv=document.createElement("canvas");cv.width=720;cv.height=600;
      const old=ctx,shadow=iShRec,out=[];ctx=cv.getContext("2d");
      try{
        for(const [id,w,h,k,fn] of models){
          const sprite=isleSprite(id,w,h,fn,k),bounds=window.__merConceptBounds(sprite.getContext("2d"),sprite.width,sprite.height),G=isleShadowCache[id];
          ctx.clearRect(0,0,cv.width,cv.height);const foundation=G?merLiveFoundation(G,360,300):false;
          const groundBounds=foundation?window.__merConceptBounds(ctx,cv.width,cv.height):null;
          out.push({id,bounds,foundation,groundBounds,rx:G?.rx,ry:G?.ry});
        }
      }finally{ctx=old;iShRec=shadow;cv.width=cv.height=1;}
      return out;
    };
    // terre battue irrégulière + ombre portée qui tourne avec le soleil (comme celle des arbres)
    function isleGround(G, x, y) {
      const rx = G.rx,
        ry = Math.max(G.ry * 1.5, rx * 0.3),
        ph = G.h % 7;
      const path = (k) => {
        ctx.beginPath();
        for (let i = 0; i <= 22; i++) {
          const a = (i / 22) * 6.2832,
            w = 1 + 0.08 * Math.sin(a * 3 + ph) + 0.05 * Math.sin(a * 5 + ph * 2);
          ctx.lineTo(x + Math.cos(a) * rx * k * w, y + Math.sin(a) * ry * k * w);
        }
        ctx.closePath();
      };
      if(!merLiveFoundation(G,x,y)){
        ctx.fillStyle = "rgba(120,96,48,.2)";
        path(1.24);
        ctx.fill();
        ctx.fillStyle = "rgba(210,176,120,.66)";
        path(1.08);
        ctx.fill();
      }
      ctx.fillStyle = `rgba(0,30,10,${sun.a + 0.06})`;
      ctx.beginPath();
      ctx.ellipse(
        x + sun.x * rx * 0.2,
        y + sun.y * G.ry * 0.7,
        rx * 0.84,
        Math.max(G.ry * 0.9, rx * 0.17),
        0,
        0,
        7,
      );
      ctx.fill();
    }
    // touffes d'herbe qui repoussent au pied, de part et d'autre de l'entrée
    // touffes mises en cache une fois par bâtiment (aucun coût par image)
    function isleTufts(G, x, y) {
      const w = Math.ceil(G.rx * 2.2 + 22),
        h = Math.ceil(Math.max(G.ry * 1.5, G.rx * 0.3) * 2.1 + 22);
      ctx.drawImage(
        spriteOf("tufts_" + G.h + "_" + Math.round(G.rx), w, h, () => paintIsleTufts(G, 0, 0)),
        x - w / 2,
        y - h / 2,
        w,
        h,
      );
    }
    function paintIsleTufts(G, x, y) {
      const rx = G.rx,
        ry = Math.max(G.ry * 1.5, rx * 0.3),
        R = mineRandom(G.h || 5),
        n = rx < 16 ? 2 : 6;
      ctx.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const sd = i % 2 ? 1 : -1,
          a = Math.PI / 2 + sd * (0.62 + ((i / 2) | 0) * 0.36 + R() * 0.14),
          px = x + Math.cos(a) * rx * 1.06,
          py = y + Math.sin(a) * ry * 1.02 + 1,
          k = 0.8 + R() * 0.5;
        ctx.fillStyle = "rgba(30,100,40,.35)";
        ctx.beginPath();
        ctx.ellipse(px, py + 0.6, 3.4 * k, 1.3 * k, 0, 0, 7);
        ctx.fill();
        for (let b = -2; b <= 2; b++) {
          ctx.strokeStyle = b % 2 ? "#69b54c" : "#2f7c3a";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(px + b * 0.7, py);
          ctx.quadraticCurveTo(px + b * 1.5 * k, py - 3 * k, px + b * 2.3 * k, py - (5.5 - Math.abs(b)) * k);
          ctx.stroke();
        }
      }
    }
    const ISLE_AT = {};
    let isleFrame = 0;
    // passe « sol » : terre battue et ombres posées avant les habitants, pour ne jamais les recouvrir
    function drawIsleGrounds(ox, oy) {
      for (const k in ISLE_AT) {
        const A = ISLE_AT[k];
        if (A.f !== isleFrame) continue;
        const G = isleShadowCache[k];
        if (G) isleGround(G, A.x + ox + G.x, A.y + oy + G.y);
      }
      isleFrame++;
    }
    function drawIsle(key, X, Y, w, h, fn, dy) {
      const s = ISLE_S[key.split(":")[0]] || 0.3;
      const c = isleSprite(key, w, h, fn, s),
        G = isleShadowCache[key],
        gy = Y + (dy || 0);
      if (G) {
        if (key === "chest") isleGround(G, X + G.x, gy + G.y);
        else ISLE_AT[key] = { x: X - lastOX, y: gy - lastOY, f: isleFrame };
      }
      merDrawFramedSprite(ctx,c,X,gy,w,h,MER_BUILDING_PAD);
      if (G && !(G.art&&G.rx>=15&&G.rx<=90&&Math.max(G.ry*1.5,G.rx*.3)<=36)) isleTufts(G, X + G.x, gy + G.y);
    }
    function winGlow(X, Y, pts, s) {
      const dk = darkness();
      if (dk < 0.3) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.55 * dk * (0.9 + 0.1 * Math.sin(gameTime * 4 + X));
      for (const [x, y] of pts) ctx.drawImage(softDot("255,190,90"), X + x * s - 14, Y + y * s - 12, 28, 24);
      ctx.restore();
    }
    function smokeAt(x, y) {
      if (Math.random() < 0.05)
        effects.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 6,
          vy: -14,
          life: 2,
          c: "210,210,215",
          r: 3,
          grow: 1,
          a: 0.35,
        });
    }
    // ---------- villageois en 3/4
    