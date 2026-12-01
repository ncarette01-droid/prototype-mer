
    for (const [id, g] of Object.entries(MAGIC_GEAR)) RESOURCES[id] = { name: g.name, c: "151,213,211" };
    const foundRelics = new Set();

    function equippedRelic(id) {
      return Object.values(partie.outfit).includes(id);
    }
    function discoverRelic(id) {
      if (foundRelics.has(id)) return false;
      if (!betaLoanedGear.delete(id)) {
        if (!spaceFor(id, 1)) return false;
        addRes(id, 1);
      }
      foundRelics.add(id);
      saveGame();
      if (window.haptic) haptic("success");
      return true;
    }
    function grantLegendaryRod() {
      if (foundRelics.has(CURRENT_ROD)) return false;
      if (!discoverRelic(CURRENT_ROD)) {
        invPush({ id: CURRENT_ROD, n: 1 });
        foundRelics.add(CURRENT_ROD);
        saveGame();
      }
      victory(
        "CANNE DES COURANTS",
        "Le poisson légendaire traînait une vieille ligne et sa canne · Personnage",
      );
      return true;
    }
    function restoreRelics(saved) {
      foundRelics.clear();
      if (Array.isArray(saved?.found))
        for (const id of saved.found) if (MAGIC_GEAR[id]?.relic) foundRelics.add(id);
      partie.whaleRescueStage = Number.isInteger(saved?.whaleStage)
        ? Math.max(0, Math.min(3, saved.whaleStage))
        : 0;
      partie.whaleCorkRemoved = partie.whaleRescueStage === 2 && saved?.whaleCorkRemoved === true;
      whaleReleaseAt = -Infinity;
    }

    function setOutfit(saved, defaultWeapon = partie.fieldGearOwned.has("drifter") ? "drifter" : "bow") {
      partie.outfit = {};
      outfitBonuses = { zone: 0, luck: 1, walk: 1 };
      for (const [slot] of GEAR_SLOTS) {
        const id = saved?.[slot],
          g = MAGIC_GEAR[id];
        if (FIELD_GEAR[id]?.bossGear && FIELD_GEAR[id].slot === slot && fieldGearAvailable(id)) {
          partie.outfit[slot] = id;
          continue;
        }
        if (slot === "weapon" || slot === "utility") {
          partie.outfit[slot] =
            id === null
              ? null
              : fieldGearAvailable(id) && FIELD_GEAR[id]?.slot === slot
                ? id
                : slot === "weapon" && partie.fieldGearOwned.has(defaultWeapon)
                  ? defaultWeapon
                  : null;
          continue;
        }
        // Les versions précédentes laissaient les vêtements de base implicites.
        if (id === null) {
          partie.outfit[slot] = null;
          continue;
        }
        const type = slot.startsWith("ring") ? "ring" : slot;
        if (!g || g.slot !== type || Object.values(partie.outfit).includes(id)) {
          partie.outfit[slot] = BASE_GEAR[slot] ? "base:" + slot : null;
          continue;
        }
        partie.outfit[slot] = id;
        if (slot !== "rod") outfitBonuses.zone += g.zone || 0;
        outfitBonuses.luck *= g.luck || 1;
        outfitBonuses.walk *= g.walk || 1;
      }
    }
    setOutfit(null);
    function findMagicGear() {
      const id = Object.keys(MAGIC_GEAR).find(
        (id) =>
          !MAGIC_GEAR[id].relic &&
          !Object.values(partie.outfit).includes(id) &&
          !partie.inventory.some((it) => it.id === id) &&
          !STORE.items?.some((it) => it.id === id),
      );
      if (!id || !spaceFor(id, 1)) return "";
      addRes(id, 1);
      return RESOURCES[id].name;
    }
    function drawGearIcon(c, g) {
      c.fillStyle = g.color;
      c.strokeStyle = "#384448";
      c.lineWidth = 1.3;
      c.lineJoin = "round";
      if (g === MAGIC_GEAR[FISH_HAT]) {
        c.save();
        c.scale(1.12, 1.12);
        c.translate(0, 27);
        drawMarinerHat(c);
        c.restore();
        return;
      }
      if (g.slot === "cape") {
        iconShape(
          c,
          [
            [0, -10],
            [-6, -8],
            [-10, 8],
            [-4, 10],
            [0, 8],
            [4, 10],
            [10, 8],
            [6, -8],
          ],
          g.color,
          "#374746",
        );
        adventurerLine(c, "#bdac7a", 1.1, () => {
          c.moveTo(-5, -8);
          c.quadraticCurveTo(0, -3, 5, -8);
        });
        return;
      }
      if (g === MAGIC_GEAR[CURRENT_ROD]) {
        drawRodShaft(c, -8, 8, -5, -4, 9, -9, true);
        return;
      }
      if (g.slot === "rod") {
        adventurerLine(c, g.color, 2.3, () => {
          c.moveTo(-8, 9);
          c.quadraticCurveTo(0, -3, 9, -10);
        });
        adventurerLine(c, "#e6d9bd", 0.8, () => {
          c.moveTo(9, -10);
          c.lineTo(9, 3);
        });
        iconOval(c, -5, 6, 3, 2.1, "#d6a877", 0, "#483e30");
        return;
      }
      if (g === MAGIC_GEAR[CORK_FLOAT]) {
        drawCarvedFloat(c, 0, 1, 7, 0);
        return;
      }
      if (g.slot === "float") {
        iconOval(c, 0, 1, 5, 7, g.color, 0, "#594938");
        adventurerLine(c, "#f2c788", 1.1, () => {
          c.moveTo(-4, 0);
          c.lineTo(4, 0);
          c.moveTo(0, -6);
          c.lineTo(0, -10);
        });
        return;
      }
      if (g === MAGIC_GEAR[PEARL_AMULET]) {
        adventurerLine(c, "#b28952", 1.6, () => {
          c.moveTo(-8, -8);
          c.quadraticCurveTo(0, 4, 8, -8);
        });
        drawPearlShell(c, 0, 4, 3.2, 0.27);
        return;
      }
      if (g === MAGIC_GEAR[WATCH_BROOCH]) {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          iconShape(
            c,
            [
              [Math.cos(a - 0.22) * 5, Math.sin(a - 0.22) * 5],
              [Math.cos(a) * 11, Math.sin(a) * 11],
              [Math.cos(a + 0.22) * 5, Math.sin(a + 0.22) * 5],
            ],
            "#d8bd79",
            "#5e604d",
          );
        }
        iconOval(c, 0, 0, 6.4, 6.4, "#3c6573", 0, "#d6b877");
        iconShape(
          c,
          [
            [0, -5],
            [4, 0],
            [0, 5],
            [-4, 0],
          ],
          "#a6e1e8",
          "#2a525d",
        );
        return;
      }
      if (g === MAGIC_GEAR[FISH_BOOTS] || g === MAGIC_GEAR[MANGROVE_BOOTS]) {
        c.save();
        c.translate(-2, 7);
        c.scale(2.7, 2.7);
        drawFishingBoot(c, 0, 0, g === MAGIC_GEAR[MANGROVE_BOOTS], true);
        c.restore();
        return;
      }
      if (g === MAGIC_GEAR[CAPTAIN_RING]) {
        iconOval(c, 0, 3, 6.8, 6.8, "#a4743c", 0, "#513b2b");
        iconOval(c, 0, 3, 4.6, 4.5, "#f2dfb5", 0, "#d5aa61");
        iconShape(
          c,
          [
            [-4, -8],
            [3, -8],
            [5, -4],
            [3, -0.7],
            [-3, -0.7],
            [-5, -4],
          ],
          "#4c91a0",
          "#4a513f",
        );
        adventurerLine(c, "#d8edde", 0.85, () => {
          c.moveTo(-2.8, -4.9);
          c.quadraticCurveTo(-1, -6, 2.2, -5);
        });
        return;
      }
      if (g.slot === "ring" || g.slot === "amulet") {
        c.strokeStyle = "#be994b";
        c.lineWidth = g.slot === "ring" ? 3 : 1.6;
        c.beginPath();
        c.ellipse(0, g.slot === "ring" ? 3 : -3, 7, 7, 0, 0, 7);
        c.stroke();
        c.strokeStyle = "#5d6472";
        c.lineWidth = 1;
        c.beginPath();
        const y = g.slot === "ring" ? -5 : 6;
        c.moveTo(0, y - 4);
        c.lineTo(4, y);
        c.lineTo(0, y + 5);
        c.lineTo(-4, y);
        c.closePath();
        c.fill();
        c.stroke();
        return;
      }
      c.beginPath();
      const points =
        g.slot === "shirt"
          ? [
              [-5, -10],
              [-11, -5],
              [-8, 1],
              [-5, -1],
              [-5, 10],
              [5, 10],
              [5, -1],
              [8, 1],
              [11, -5],
              [5, -10],
            ]
          : g.slot === "pants"
            ? [
                [-7, -10],
                [7, -10],
                [8, 10],
                [1, 10],
                [0, -2],
                [-1, 10],
                [-8, 10],
              ]
            : g.slot === "shoes"
              ? [
                  [-8, -8],
                  [0, -8],
                  [1, 2],
                  [10, 4],
                  [10, 8],
                  [-8, 8],
                ]
              : g.hat
                ? [
                    [-10, 4],
                    [-6, 2],
                    [-5, -8],
                    [5, -8],
                    [7, 2],
                    [11, 4],
                    [7, 7],
                    [-8, 7],
                  ]
                : [
                    [-10, -3],
                    [-7, -8],
                    [5, -8],
                    [9, -3],
                    [6, 3],
                    [-5, 3],
                    [-7, 9],
                    [-10, 7],
                    [-7, 2],
                  ];
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
      c.stroke();
    }
    const RICON2 = {
      "r:coeur": (c) => {
        const g = c.createRadialGradient(-2, -3, 1, 0, 0, 10);
        g.addColorStop(0, "#ff9db0");
        g.addColorStop(0.5, "#d8344f");
        g.addColorStop(1, "#7a1428");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(0, 8);
        c.bezierCurveTo(-11, 0, -9, -10, -3, -9);
        c.quadraticCurveTo(0, -8, 0, -5);
        c.quadraticCurveTo(0, -8, 3, -9);
        c.bezierCurveTo(9, -10, 11, 0, 0, 8);
        c.fill();
        c.strokeStyle = "#5a0e1c";
        c.lineWidth = 1;
        c.stroke();
        c.strokeStyle = "rgba(255,220,230,.7)";
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-5, -5);
        c.quadraticCurveTo(-6, -1, -3, 2);
        c.stroke();
        c.strokeStyle = "#8a5aff";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-2, -2);
        c.lineTo(1, 0);
        c.lineTo(-1, 2);
        c.lineTo(2, 4);
        c.stroke();
      },
      "r:piece": (c) => {
        for (const [x, y] of [
          [-4, 3],
          [4, 2],
          [0, -3],
        ]) {
          c.fillStyle = "#e0b850";
          c.strokeStyle = "#6a4a10";
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(x, y, 6, 6, 0, 0, 7);
          c.fill();
          c.stroke();
          c.fillStyle = "#3a2a10";
          c.beginPath();
          c.arc(x - 1.5, y - 1, 1, 0, 7);
          c.arc(x + 1.5, y - 1, 1, 0, 7);
          c.fill();
          c.fillRect(x - 2, y + 1.5, 4, 1);
        }
      },
      "r:eclat": (c) => {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.drawImage(softDot("200,220,255"), -14, -14, 28, 28);
        c.restore();
        c.fillStyle = "#fffbe0";
        c.strokeStyle = "#8a9ac0";
        c.lineWidth = 1;
        c.beginPath();
        for (let q = 0; q < 10; q++) {
          const r = q % 2 ? 3.5 : 9,
            a = (q * Math.PI) / 5 - Math.PI / 2;
          c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        c.closePath();
        c.fill();
        c.stroke();
      },
      "r:spore": (c) => {
        c.save();
        c.globalCompositeOperation = "lighter";
        for (const [x, y, r] of [
          [-4, 2, 5],
          [4, -1, 4],
          [0, -5, 3.5],
          [2, 5, 3],
        ]) {
          c.drawImage(softDot("120,240,184"), x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
        }
        c.restore();
        c.fillStyle = "#d0fff0";
        for (const [x, y] of [
          [-4, 2],
          [4, -1],
          [0, -5],
          [2, 5],
        ]) {
          c.beginPath();
          c.arc(x, y, 1.4, 0, 7);
          c.fill();
        }
      },
      "r:relique": (c) => {
        c.fillStyle = "#d8b84a";
        c.strokeStyle = "#6a5010";
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(0, 0, 8, 0, 7);
        c.fill();
        c.stroke();
        c.strokeStyle = "#8a6a18";
        c.beginPath();
        c.arc(0, 0, 5, 0, 7);
        c.stroke();
        c.fillStyle = "#6a5010";
        c.beginPath();
        c.moveTo(0, -3);
        c.lineTo(2.6, 2);
        c.lineTo(-2.6, 2);
        c.closePath();
        c.fill();
      },
      "r:potfr": (c) => {
        c.fillStyle = "#bfe8ff";
        c.strokeStyle = "#2a5a8a";
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-3, -9);
        c.lineTo(3, -9);
        c.lineTo(3, -4);
        c.quadraticCurveTo(8, 0, 6, 6);
        c.quadraticCurveTo(0, 10, -6, 6);
        c.quadraticCurveTo(-8, 0, -3, -4);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = "#4ab8f0";
        c.beginPath();
        c.moveTo(-6.5, 2);
        c.quadraticCurveTo(0, 0, 6.5, 2);
        c.quadraticCurveTo(5, 8, 0, 8.5);
        c.quadraticCurveTo(-5, 8, -6.5, 2);
        c.fill();
        c.fillStyle = "#8a5a30";
        c.fillRect(-3, -11, 6, 2.5);
      },
      "r:tarte": (c) => {
        c.fillStyle = "#d9a25a";
        c.strokeStyle = "#6a4520";
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(0, 2, 11, 6, 0, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = "#c0392b";
        c.beginPath();
        c.ellipse(0, 0, 8, 4, 0, 0, 7);
        c.fill();
        c.strokeStyle = "#e8c890";
        c.lineWidth = 1.4;
        for (let i = -2; i <= 2; i++) {
          c.beginPath();
          c.moveTo(i * 3, -3.5);
          c.lineTo(i * 3 + 1, 3.5);
          c.stroke();
        }
      },
      "r:beignet": (c) => {
        for (const [x, y] of [
          [-4, 1],
          [4, 0],
          [0, -3],
        ]) {
          c.fillStyle = "#e0a850";
          c.strokeStyle = "#7a4a1a";
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(x, y, 5, 3.6, 0, 0, 7);
          c.fill();
          c.stroke();
          c.fillStyle = "rgba(255,240,200,.6)";
          c.beginPath();
          c.arc(x - 1.5, y - 1, 1, 0, 7);
          c.fill();
        }
      },

      "r:oeuf": (c) => {
        for (const [x, y, r] of [
          [-4, 2, 0],
          [4, 1, 0.3],
        ]) {
          c.save();
          c.translate(x, y);
          c.rotate(r);
          c.fillStyle = "#fffaf0";
          c.strokeStyle = "#a89878";
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(0, 0, 5, 6.5, 0, 0, 7);
          c.fill();
          c.stroke();
          c.fillStyle = "rgba(255,255,255,.8)";
          c.beginPath();
          c.ellipse(-1.5, -2.5, 1.2, 2, 0, 0, 7);
          c.fill();
          c.restore();
        }
      },
      "r:miel": (c) => {
        c.fillStyle = "#e8a520";
        c.strokeStyle = "#6a4512";
        c.lineWidth = 1.2;
        c.beginPath();
        c.roundRect(-7, -5, 14, 13, 3);
        c.fill();
        c.stroke();
        c.fillStyle = "#f4e3bb";
        c.beginPath();
        c.roundRect(-8, -9, 16, 5, 1.5);
        c.fill();
        c.stroke();
        c.fillStyle = "#ffd870";
        c.beginPath();
        c.ellipse(-2.5, 0, 1.6, 3, 0, 0, 7);
        c.fill();
      },
      "r:poissec": (c) => {
        c.fillStyle = "#b8864a";
        c.strokeStyle = "#5a3a18";
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(-1, 0, 8, 3.6, 0, 0, 7);
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(6, 0);
        c.lineTo(11, -4);
        c.lineTo(11, 4);
        c.closePath();
        c.fill();
        c.stroke();
        c.strokeStyle = "rgba(90,58,24,.6)";
        c.lineWidth = 0.8;
        for (let i = -4; i <= 2; i += 3) {
          c.beginPath();
          c.moveTo(i, -2.5);
          c.lineTo(i + 1, 2.5);
          c.stroke();
        }
        c.fillStyle = "#3a2410";
        c.beginPath();
        c.arc(-6, -0.8, 0.9, 0, 7);
        c.fill();
      },
      "r:confiture": (c) => {
        c.fillStyle = "#c0392b";
        c.strokeStyle = "#5a1a14";
        c.lineWidth = 1.2;
        c.beginPath();
        c.roundRect(-7, -4, 14, 12, 3);
        c.fill();
        c.stroke();
        c.fillStyle = "#f4e3bb";
        c.beginPath();
        c.moveTo(-8, -4);
        c.lineTo(8, -4);
        c.lineTo(6, -9);
        c.lineTo(-6, -9);
        c.closePath();
        c.fill();
        c.stroke();
        c.strokeStyle = "#c0392b";
        c.beginPath();
        c.moveTo(-7, -5.5);
        c.lineTo(7, -5.5);
        c.stroke();
        c.fillStyle = "rgba(255,255,255,.35)";
        c.fillRect(-5, -2, 2, 7);
      },
      "r:omelette": (c) => {
        c.fillStyle = "#e8e2d4";
        c.strokeStyle = "#8a8070";
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(0, 1, 11, 5, 0, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = "#ffd23f";
        c.strokeStyle = "#c89a20";
        c.beginPath();
        c.ellipse(0, 0, 7.5, 3.5, 0, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = "#6a9a3a";
        c.beginPath();
        c.arc(-2, -0.5, 0.9, 0, 7);
        c.arc(2, 0.5, 0.9, 0, 7);
        c.fill();
      },
    };
    const RES_STACK = 50;
    // ===== CALE FAÇON PUZZLE — chaque objet a une forme dans la grille =====
    const CALE_G = [
      [4, 3],
      [5, 3],
      [5, 4],
      [6, 4],
      [6, 5],
    ];
    function cargoGrid(hull, hold) {
      const [w, h] = CALE_G[hold - 1];
      // grande soute : une rangée de plus
      return [w, h + [0, 0, 1, 1, 2][hull - 1] + (VOIES.cale[partie.voies?.cale]?.rangee || 0)];
    }
    function gridWH() {
      return cargoGrid(boatParts.coque, boatParts.cale);
    }
    function cargoSlots(hull, hold) {
      const [w, h] = cargoGrid(hull, hold);
      return w * h;
    }
    const RSHAPE = {
      "r:bois": [2, 1],
      "r:planche": [2, 1],
      "r:baril": [2, 2],
      "r:tarte": [2, 1],
      "r:confiture": [1, 1],
    };
    const LONGF = /Anguille|Murène|Espadon|Narval/;
