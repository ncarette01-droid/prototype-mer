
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
    function baseShape(id) {
      if (id[0] === "f") {
        const S = SPECIES[spOf(id)],
          mx = S.size[1];
        if (LONGF.test(S.name)) return mx > 300 ? [4, 1] : [3, 1];
        return mx <= 30 ? [1, 1] : mx <= 70 ? [2, 1] : mx <= 160 ? [2, 2] : mx <= 300 ? [3, 2] : [4, 2];
      }
      if (id[0] === "c") return [2, 2];
      if (id === "m:carte") return [1, 1];
      return RSHAPE[id] || [1, 1];
    }
    function shapeOf(it) {
      const s = baseShape(it.id);
      return it.rot ? [s[1], s[0]] : s;
    }
    function gFit(g, W, H, w, h, x, y) {
      if (x < 0 || y < 0 || x + w > W || y + h > H) return false;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (g[(y + j) * W + x + i] !== -1) return false;
      return true;
    }
    function gMark(g, W, w, h, x, y, v) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g[(y + j) * W + x + i] = v;
    }
    function gSpot(g, W, H, s) {
      for (const r of [0, 1]) {
        if (r && s[0] === s[1]) continue;
        const [w, h] = r ? [s[1], s[0]] : s;
        for (let y = 0; y < H; y++)
          for (let x = 0; x < W; x++) if (gFit(g, W, H, w, h, x, y)) return { x, y, r };
      }
      return null;
    }
    function packInv() {
      const [W, H] = gridWH(),
        g = new Array(W * H).fill(-1);
      INVENTORY_LIMITS.slots = W * H;
      partie.inventory.forEach((it, i) => {
        if (it.gx == null) return;
        const [w, h] = shapeOf(it);
        if (gFit(g, W, H, w, h, it.gx, it.gy)) gMark(g, W, w, h, it.gx, it.gy, i);
        else it.gx = null;
      });
      partie.inventory.forEach((it, i) => {
        if (it.gx != null) return;
        const sp = gSpot(g, W, H, baseShape(it.id));
        if (sp) {
          it.gx = sp.x;
          it.gy = sp.y;
          it.rot = sp.r;
          const [w, h] = shapeOf(it);
          gMark(g, W, w, h, sp.x, sp.y, i);
        } else {
          it.gx = null;
          it.gy = null;
        }
      });
      return g;
    }
    function gOcc(skip) {
      const [W, H] = gridWH(),
        g = new Array(W * H).fill(-1);
      partie.inventory.forEach((it, i) => {
        if (i === skip || it.gx == null) return;
        const [w, h] = shapeOf(it);
        if (gFit(g, W, H, w, h, it.gx, it.gy)) gMark(g, W, w, h, it.gx, it.gy, i);
      });
      return g;
    }
    function invRoom(shapes) {
      const [W, H] = gridWH(),
        g = packInv();
      for (const s of shapes) {
        const sp = gSpot(g, W, H, s);
        if (!sp) return false;
        const [w, h] = sp.r ? [s[1], s[0]] : s;
        gMark(g, W, w, h, sp.x, sp.y, 99);
      }
      return true;
    }
    function invStacksFit(id, max) {
      const [W, H] = gridWH(),
        g = packInv(),
        s = baseShape(id);
      let k = 0;
      while (k < max) {
        const sp = gSpot(g, W, H, s);
        if (!sp) break;
        const [w, h] = sp.r ? [s[1], s[0]] : s;
        gMark(g, W, w, h, sp.x, sp.y, 99);
        k++;
      }
      return k;
    }
    function invPush(it) {
      partie.inventory.push(it);
      packInv();
      return it.gx != null;
    }
    function cellsUsed() {
      let n = 0;
      for (const it of partie.inventory)
        if (it.gx != null) {
          const [w, h] = shapeOf(it);
          n += w * h;
        }
      return n;
    }
    function invRepack() {
      const [W, H] = gridWH();
      for (const it of partie.inventory) {
        it.gx = null;
        it.rot = 0;
      }
      const ord = partie.inventory
        .map((it, i) => i)
        .sort((a, b) => {
          const A = baseShape(partie.inventory[a].id),
            B = baseShape(partie.inventory[b].id);
          return B[0] * B[1] - A[0] * A[1] || Math.max(B[0], B[1]) - Math.max(A[0], A[1]);
        });
      const g = new Array(W * H).fill(-1);
      for (const i of ord) {
        const it = partie.inventory[i],
          sp = gSpot(g, W, H, baseShape(it.id));
        if (sp) {
          it.gx = sp.x;
          it.gy = sp.y;
          it.rot = sp.r;
          const [w, h] = shapeOf(it);
          gMark(g, W, w, h, sp.x, sp.y, i);
        }
      }
      packInv();
    }

    function invMoveTo(i, x, y) {
      const it = partie.inventory[i];
      if (!it) return false;
      const [W, H] = gridWH(),
        g = gOcc(i),
        [w, h] = shapeOf(it);
      if (!gFit(g, W, H, w, h, x, y)) return false;
      it.gx = x;
      it.gy = y;
      return true;
    }
    function invRotate(i) {
      const it = partie.inventory[i];
      if (!it) return;
      const s = baseShape(it.id);
      if (s[0] === s[1]) return;
      const [W, H] = gridWH(),
        g = gOcc(i),
        nr = it.rot ? 0 : 1,
        [w, h] = nr ? [s[1], s[0]] : s;
      if (it.gx != null && gFit(g, W, H, w, h, it.gx, it.gy)) {
        it.rot = nr;
        return true;
      }
      const sp = (() => {
        for (let y = 0; y < H; y++)
          for (let x = 0; x < W; x++) if (gFit(g, W, H, w, h, x, y)) return { x, y };
        return null;
      })();
      if (sp) {
        it.rot = nr;
        it.gx = sp.x;
        it.gy = sp.y;
        return true;
      }
      return false;
    }

    const SELL_ORDER = [
      "r:coeur",
      "r:gfruit",
      "r:gfleur",
      "r:gherbe",
      "r:piece",
      "r:eclat",
      "r:spore",
      "r:cristal",
      "r:relique",
      "r:oeuf",
      "r:miel",
      "r:poissec",
      "r:planche",
      "r:confiture",
      "r:pierre",
      "r:bois",
      "r:fleur",
      "r:fruit",
      "r:pousse",
      "r:herbe",
      "r:champl",
      "r:champi",
      "r:ecaille",
      "r:poudre",
      "r:charbon",
      "r:fer",
      "r:lingot",
      "r:perle",
      "r:amethyste",
      "r:emeraude",
      "r:rubis",
      "r:nacre",
      "r:resine",
      "r:givre",
      "r:obsidienne",
      "r:corail",
      "r:fulgurite",
      "r:brume",
      "r:perlen",
    ];
    // buffs actifs (ragoût), constructions de l'île
    const FIRE = { t: 120, max: 600, per: 120 },
      COOKED_DISHES = {
        "r:poissonbraise": 1,
        "r:baiesgrillees": 1,
        "r:omelette": 1,
        "r:potfr": 1,
        "r:tarte": 1,
        "r:beignet": 1,
        "r:ragout": 1,
        "r:soupe": 1,
        "r:brochette": 1,
        "r:infusion": 1,
      };
    const buffs = { ragout: 0, speed: 0, fish: 0, rest: 0, cool: 0 },
      oven = { built: false },
      OVEN_COST = { p: 12, b: 6 },
      PIER = { strong: false },
      PIER_COST = { p: 20, b: 10 },
      RAGOUT = { need: { "r:champi": 3, "r:herbe": 1 }, dur: 180 };
    function resCount(id) {
      let n = partie.inventory.filter((x) => x.id === id).reduce((a, x) => a + x.n, 0);
      if (STORE.built && homeBase()) n += STORE.items.filter((x) => x.id === id).reduce((a, x) => a + x.n, 0);
      return n;
    } // Coffre relié sur l'île
    function addRes(id, n) {
      let left = n;
      for (const x of partie.inventory) {
        if (x.id === id && x.n < RES_STACK) {
          const k = Math.min(left, RES_STACK - x.n);
          x.n += k;
          left -= k;
          if (!left) break;
        }
      }
      while (left > 0 && invRoom([baseShape(id)])) {
        const k = Math.min(left, RES_STACK);
        invPush({ id, n: k });
        left -= k;
      }
      if (left > 0) sayFull();
      return n - left;
    }
    function spaceFor(id, n) {
      let room = 0;
      for (const x of partie.inventory) if (x.id === id) room += RES_STACK - x.n;
      if (room >= n) return true;
      room += invStacksFit(id, Math.ceil((n - room) / RES_STACK)) * RES_STACK;
      return room >= n;
    }
    function removeRes(id, n) {
      for (let i = partie.inventory.length - 1; i >= 0 && n > 0; i--) {
        const x = partie.inventory[i];
        if (x.id !== id) continue;
        const k = Math.min(n, x.n);
        x.n -= k;
        n -= k;
        if (!x.n) partie.inventory.splice(i, 1);
      }
      if (n > 0 && STORE.built && homeBase())
        for (let i = STORE.items.length - 1; i >= 0 && n > 0; i--) {
          const x = STORE.items[i];
          if (x.id !== id) continue;
          const k = Math.min(n, x.n);
          x.n -= k;
          n -= k;
          if (!x.n) STORE.items.splice(i, 1);
        }
    }
    const floatTxt = [];
    function popText(x, y, txt, c) {
      // 2.6.279 : une étiquette ne se pose plus sur une autre encore visible au même endroit, elle monte d'un cran
      for (let k = 0; k < 6; k++) {
        const gene = floatTxt.some((f) => f.life > 0.5 && Math.abs(f.x - x) < 46 && Math.abs(f.y - y) < 20);
        if (!gene) break;
        y -= 22;
      }
      floatTxt.push({ x, y, txt, c: c || "255,255,255", life: 1.6 });
    }
    const LOOTFLY = [];
    function lootRes(x, y, id, n) {
      if (n <= 0) return;
      const got = addRes(id, n);
      if (got) {
        // à pied, pas de texte « +1 bois » : l'icône qui vole vers le sac suffit (et le bilan en haut sur l'île principale)
        if (!foot.on) popText(x, y, "+" + got + " " + RESOURCES[id].name.toLowerCase(), RESOURCES[id].c);
        flyLoot(x, y, id, got);
        firstGot(id, x, y);
        if (window.haptic) haptic("light");
      }
    }
    // Petites récompenses — l'objet saute vers le personnage, le sac rebondit ; une étoile la première fois
    function flyLoot(x, y, id, n) {
      for (let k = 0; k < Math.min(3, n || 1) && LOOTFLY.length < 12; k++)
        LOOTFLY.push({ x: x + (k - 1) * 6, y, id, t: -k * 0.08 });
      for (let k = 0; k < 6; k++)
        effects.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 60,
          vy: -20 - Math.random() * 40,
          life: 0.45,
          c: "255,236,160",
          r: 1.8,
        });
    }
    let bagBumpT = 0;
    function bagBump() {
      const b = document.getElementById("invBtn");
      if (!b || bagBumpT > gameTime) return;
      bagBumpT = gameTime + 0.12;
      b.classList.remove("bump");
      void b.offsetWidth;
      b.classList.add("bump");
      if (audioCtx) tone(1250 + Math.random() * 120, 0.05, "sine", 0.025);
    }
    const firstFindStars = [];
    function firstGot(id, x, y) {
      if (!RESOURCES[id] || partie.FIRSTS[id]) return;
      partie.FIRSTS[id] = 1;
      firstFindStars.push({ x, y, t: 0, id });
      // (2.6.284 : plus de bandeau « Première fois », l'étoile et le petit air restent)
      if (audioCtx) {
        [
          [1047, 0],
          [1319, 0.08],
          [1568, 0.16],
          [2093, 0.26],
        ].forEach(([f, d]) => tone(f, 0.22, "sine", 0.04, d));
      }
      if (window.haptic) haptic("success");
    }
    function drawFirstStars(ox, oy, dt) {
      for (let i = firstFindStars.length - 1; i >= 0; i--) {
        const S = firstFindStars[i];
        S.t += dt;
        if (S.t > 1.8) {
          firstFindStars.splice(i, 1);
          continue;
        }
        const k = S.t,
          a = k < 1.3 ? 1 : (1.8 - k) / 0.5,
          sc = Math.min(1, k / 0.25) * (1 + Math.sin(Math.min(1, k / 0.25) * Math.PI) * 0.3),
          X = S.x + ox,
          Y = S.y + oy - 26 - k * 22;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(softDot("255,215,94"), X - 28 * sc, Y - 28 * sc, 56 * sc, 56 * sc);
        ctx.globalCompositeOperation = "source-over";
        ctx.translate(X, Y);
        ctx.rotate(k * 2.2);
        ctx.scale(sc, sc);
        ctx.fillStyle = "#ffd75e";
        ctx.strokeStyle = "#a8741a";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let q = 0; q < 10; q++) {
          const r = q % 2 ? 5 : 12,
            aa = (q * Math.PI) / 5 - Math.PI / 2;
          ctx.lineTo(Math.cos(aa) * r, Math.sin(aa) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.7)";
        ctx.beginPath();
        ctx.arc(-3, -4, 2.2, 0, 7);
        ctx.fill();
        ctx.restore();
      }
    }
    function iconShape(c, points, fill, edge) {
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fillStyle = fill;
      c.fill();
      if (edge) {
        c.strokeStyle = edge;
        c.lineWidth = 0.85;
        c.lineJoin = "round";
        c.stroke();
      }
    }
    function iconOval(c, x, y, rx, ry, fill, angle = 0, edge) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      c.fillStyle = fill;
      c.fill();
      if (edge) {
        c.strokeStyle = edge;
        c.lineWidth = 0.8;
        c.stroke();
      }
    }
    function iconGradient(c, x, y, r, light, dark) {
      const g = c.createRadialGradient(x, y, 0.15, 0, 0, r);
      g.addColorStop(0, light);
      g.addColorStop(1, dark);
      return g;
    }
    function iconCrystal(c, x, y, w, h, tilt, colors) {
      c.save();
      c.translate(x, y);
      c.rotate(tilt);
      iconShape(
        c,
        [
          [-w, 0],
          [-w, -h * 0.72],
          [0, -h],
          [w, -h * 0.7],
          [w, 0],
          [0, 2],
        ],
        colors[1],
        colors[2],
      );
      iconShape(
        c,
        [
          [0, 2],
          [w, 0],
          [w, -h * 0.7],
          [0, -h * 0.53],
        ],
        colors[2],
      );
      iconShape(
        c,
        [
          [-w, -h * 0.72],
          [0, -h],
          [w, -h * 0.7],
          [0, -h * 0.53],
        ],
        colors[0],
      );
      c.restore();
    }
    function iconGem(c, points, pivot, colors) {
      iconShape(c, points, colors[2], colors[2]);
      points.forEach((p, i) =>
        iconShape(c, [pivot, p, points[(i + 1) % points.length]], colors[[0, 1, 2, 1, 2, 1, 0, 1][i % 8]]),
      );
      iconOval(c, pivot[0] - 2, pivot[1] - 1, 2.5, 0.8, "rgba(255,255,255,.68)", -0.5);
    }
    function iconMushrooms(c, glow) {
      for (const [x, y, s] of [
        [6, 4, 0.63],
        [-3, 0, 1],
      ]) {
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        iconShape(
          c,
          [
            [-2, -1],
            [2, -1],
            [3, 8],
            [0, 10],
            [-3, 8],
          ],
          glow ? "#b4e0cf" : "#d9bd98",
          "#725d4d",
        );
        c.beginPath();
        c.moveTo(-9, 1);
        c.bezierCurveTo(-9, -6, -5, -11, 0, -11);
        c.bezierCurveTo(5, -11, 10, -5, 9, 1);
        c.quadraticCurveTo(0, 5, -9, 1);
        c.fillStyle = iconGradient(c, -3, -7, 12, glow ? "#a2ffe7" : "#f6a45e", glow ? "#137d77" : "#8c2c27");
        c.fill();
        c.strokeStyle = glow ? "#246258" : "#763327";
        c.lineWidth = 0.9;
        c.stroke();
        iconOval(c, 0, 1.5, 8, 1.25, glow ? "#6cdec9" : "#e4a16d");
        for (const [dx, dy, r] of [
          [-4, -4, 1.1],
          [0.5, -7, 1.3],
          [4.5, -3, 0.95],
        ])
          iconOval(c, dx, dy, r, r, glow ? "#d9fff3" : "#ffe4c3");
        c.restore();
      }
    }
    function iconBaitHook(c) {
      c.strokeStyle = "#435461";
      c.lineWidth = 2.2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(7, -9);
      c.lineTo(7, 3);
      c.bezierCurveTo(7, 13, -7, 13, -7, 5);
      c.lineTo(-7, 1);
      c.stroke();
      c.strokeStyle = "#b6c8cb";
      c.lineWidth = 0.9;
      c.stroke();
      iconOval(c, 7, -10, 2, 2, "#9daeb6", 0, "#435461");
    }
    const COLLECT_ICONS = {
      "r:rasoir": (c) => {
        c.rotate(-0.55);
        iconShape(
          c,
          [
            [-13, 1],
            [-11, -2],
            [2, -2],
            [4, 2],
            [1, 5],
            [-12, 5],
          ],
          "#865c3a",
          "#533a2a",
        );
        iconShape(
          c,
          [
            [0, -1],
            [3, -6],
            [13, -6],
            [14, -1],
            [11, 2],
            [2, 2],
          ],
          "#aabcc1",
          "#53656c",
        );
        iconShape(
          c,
          [
            [2, 1],
            [12, -1],
            [11, 2],
            [2, 3],
          ],
          "#e5ece9",
        );
        iconOval(c, -9, 2, 1, 1, "#d7ba7e");
        iconOval(c, 0.7, 1.8, 1, 1, "#d7ba7e");
      },
      "r:fleche": (c) => {
        c.save();
        c.rotate(-0.65);
        c.scale(1.05, 1.05);
        drawArrowSprite(c, 9, -2, 0);
        drawArrowSprite(c, 5, 4, 0);
        c.restore();
      },
      "r:appat1": (c) => {
        iconBaitHook(c);
        iconShape(
          c,
          [
            [-11, -4],
            [-3, -9],
            [4, -5],
            [3, 4],
            [-4, 8],
            [-11, 4],
          ],
          "#a94c37",
          "#743e32",
        );
        iconShape(
          c,
          [
            [-10, -4],
            [-3, -8],
            [3, -5],
            [1, 2],
            [-5, 5],
            [-10, 2],
          ],
          "#ffc979",
        );
        iconShape(
          c,
          [
            [-9, -4],
            [-3, -7],
            [1, -5],
            [-4, -3],
          ],
          "#ffe9a7",
        );
        iconOval(c, -4, -1, 0.9, 1.5, "#965635", 0.55);
      },
      "r:appat2": (c) => {
        iconBaitHook(c);
        iconOval(c, -3, 0, 9, 6, "#416846", -0.55, "#2d5238");
        iconShape(
          c,
          [
            [-11, 5],
            [-5, -6],
            [5, -5],
            [1, 2],
            [-6, 7],
          ],
          "#86ab57",
        );
        c.strokeStyle = "#d1d18a";
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(-10, 5);
        c.lineTo(3, -4);
        c.stroke();
        iconOval(c, -2, -5, 2.8, 5, "#e991ae", -0.7, "#a85376");
        iconOval(c, 1, -6, 2.2, 4.4, "#f5bdd0", 0.55);
      },
      "r:appat3": (c) => {
        iconBaitHook(c);
        const sheen = c.createLinearGradient(-10, -7, 6, 6);
        sheen.addColorStop(0, "#fff4d4");
        sheen.addColorStop(0.45, "#a8e5d3");
        sheen.addColorStop(0.75, "#bcb4e6");
        sheen.addColorStop(1, "#6686a4");
        iconShape(
          c,
          [
            [-12, 0],
            [-7, -6],
            [1, -7],
            [8, -3],
            [4, 4],
            [-3, 7],
            [-9, 4],
          ],
          sheen,
          "#60758e",
        );
        iconOval(c, 0, -2, 4.3, 2.8, "#b4dbdc", -0.37, "#7997a7");
        iconOval(c, -5, -2.5, 1.1, 1.1, "#314c68");
      },
      "r:bois": (c) => {
        c.rotate(-0.34);
        iconShape(
          c,
          [
            [-14, -2],
            [-10, -5],
            [-3, -4],
            [-6, -9],
            [-3, -10],
            [2, -4],
            [12, -4],
            [14, 0],
            [12, 4],
            [4, 5],
            [-4, 4],
            [-11, 5],
            [-14, 2],
          ],
          "#8e674d",
          "#533e36",
        );
        iconShape(
          c,
          [
            [-14, -2],
            [-10, -4],
            [-2, -2],
            [1, -3],
            [10, -3],
            [12, -1],
            [6, 0],
            [-1, 0],
            [-8, 2],
            [-13, 1],
          ],
          "#c7a582",
        );
        iconOval(c, 12, 0, 2.4, 3.8, "#d5b494", 0, "#73533f");
        iconOval(c, 12, 0, 1.05, 2, "#9b7359");
        c.strokeStyle = "#614a3b";
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(-10, 3);
        c.quadraticCurveTo(-2, -0.5, 7, 2);
        c.stroke();
      },
      "r:planche": (c) => {
        c.rotate(-0.23);
        for (const [x, y, shade] of [
          [2, 6, "#bc854d"],
          [-2, 0, "#d6a15f"],
          [0, -6, "#ecc086"],
        ]) {
          iconShape(
            c,
            [
              [x - 11, y],
              [x + 9, y],
              [x + 11, y + 2],
              [x + 9, y + 4],
              [x - 11, y + 4],
            ],
            "#8c5c3b",
            "#68482e",
          );
          iconShape(
            c,
            [
              [x - 11, y],
              [x - 8, y - 3],
              [x + 11, y - 3],
              [x + 9, y],
            ],
            shade,
          );
          c.strokeStyle = "#a87749";
          c.lineWidth = 0.65;
          c.beginPath();
          c.moveTo(x - 6, y - 1.5);
          c.quadraticCurveTo(x, y - 3, x + 7, y - 1.5);
          c.stroke();
        }
      },
      "r:pierre": (c) => {
        c.beginPath();
        c.moveTo(-13, 3);
        c.bezierCurveTo(-14, -2, -8, -8, -2, -9);
        c.bezierCurveTo(7, -10, 13, -4, 13, 3);
        c.bezierCurveTo(12, 10, -9, 11, -13, 3);
        c.fillStyle = iconGradient(c, -6, -6, 15, "#d4d3ca", "#697278");
        c.fill();
        c.strokeStyle = "#515b62";
        c.lineWidth = 0.9;
        c.stroke();
        iconOval(c, -5, -3, 3, 1.2, "#ebebe0", -0.4);
        iconOval(c, 5, 4, 1.6, 0.8, "#a7aca9", 0.3);
      },
      "r:fer": (c) => {
        iconShape(
          c,
          [
            [-13, 3],
            [-9, -7],
            [0, -11],
            [9, -8],
            [13, 1],
            [9, 9],
            [-2, 11],
            [-11, 8],
          ],
          "#4e555b",
          "#34373a",
        );
        iconShape(
          c,
          [
            [-9, -7],
            [0, -11],
            [9, -8],
            [5, -2],
            [-3, 2],
            [-10, 0],
          ],
          "#858787",
        );
        iconShape(
          c,
          [
            [-10, -3],
            [-6, -5],
            [-1, -2],
            [3, -6],
            [7, -6],
            [4, -2],
            [0, 3],
            [-4, 2],
            [-8, 4],
          ],
          "#c7754e",
        );
        iconShape(
          c,
          [
            [0, 6],
            [4, 3],
            [10, 2],
            [7, 6],
            [4, 8],
          ],
          "#ae5e42",
        );
        iconOval(c, -6, -3, 1.6, 0.65, "#f3b275", -0.2);
      },
      "r:charbon": (c) => {
        iconShape(
          c,
          [
            [-13, 3],
            [-8, -5],
            [-2, -5],
            [2, -11],
            [10, -9],
            [14, -3],
            [10, 8],
            [2, 10],
            [-8, 8],
          ],
          "#242631",
          "#181921",
        );
        iconShape(
          c,
          [
            [2, -11],
            [10, -9],
            [14, -3],
            [6, -2],
            [-2, -5],
          ],
          "#555b6b",
        );
        iconShape(
          c,
          [
            [-13, 3],
            [-8, -5],
            [-2, -5],
            [2, 2],
            [-4, 6],
          ],
          "#424655",
        );
        iconShape(
          c,
          [
            [2, 2],
            [6, -2],
            [12, -1],
            [9, 6],
            [2, 10],
          ],
          "#30333f",
        );
        iconShape(
          c,
          [
            [2, -9],
            [8, -8],
            [5, -7],
          ],
          "#9196a3",
        );
      },
      "r:baie": (c) => {
        c.strokeStyle = "#507a36";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, 3);
        c.quadraticCurveTo(2, -5, 5, -11);
        c.stroke();
        iconOval(c, -3, -8, 5, 2.5, "#6fa945", 0.35, "#446932");
        for (const [x, y, r] of [
          [-5, -1, 4.8],
          [5, -2, 4.8],
          [0, 6, 5.2],
        ]) {
          iconOval(c, x, y, r, r, iconGradient(c, x - 1.4, y - 2, 13, "#ff8a80", "#8b2147"), 0, "#7d2744");
          iconOval(c, x - 1.4, y - 1.6, 1.25, 0.85, "#ffd7bd", -0.4);
        }
      },
      "r:fruit": (c) => {
        iconOval(c, -5, 2, 7.1, 8.3, iconGradient(c, -7, -2, 14, "#ffcc66", "#aa4e30"), -0.28, "#8f4b2e");
        c.strokeStyle = "#5b6631";
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-5, -5);
        c.lineTo(-3, -10);
        c.stroke();
        iconOval(c, -7, -8, 4.2, 2.3, "#679541", 0.55, "#446431");
        c.beginPath();
        c.moveTo(2, -8);
        c.bezierCurveTo(11, -8, 15, 0, 12, 8);
        c.lineTo(9, 10);
        c.bezierCurveTo(10, 2, 6, -2, 1, -4);
        c.closePath();
        c.fillStyle = "#edbc46";
        c.fill();
        c.strokeStyle = "#a57531";
        c.lineWidth = 0.9;
        c.stroke();
        iconOval(c, -7, -1, 1.5, 2.4, "#ffe0a5", 0.3);
      },
      "r:herbe": (c) => {
        c.strokeStyle = "#5c7c43";
        c.lineWidth = 1.35;
        c.lineCap = "round";
        for (const [x, y] of [
          [-10, -5],
          [-5, -10],
          [2, -11],
          [10, -7],
        ]) {
          c.beginPath();
          c.moveTo(-1, 10);
          c.quadraticCurveTo(x * 0.3, 0, x, y);
          c.stroke();
          iconOval(c, x, y, 4, 2.25, x < 0 ? "#77a44e" : "#a3c568", x < 0 ? 0.65 : -0.85, "#4e7741");
          iconOval(c, x * 0.65, y * 0.35, 3.6, 1.8, "#659548", x < 0 ? 0.55 : -0.7);
        }
        c.strokeStyle = "#c79764";
        c.lineWidth = 1.7;
        c.beginPath();
        c.moveTo(-4, 6);
        c.lineTo(3, 7);
        c.stroke();
      },
      "r:nacre": (c) => {
        const g = c.createLinearGradient(-11, -9, 9, 10);
        g.addColorStop(0, "#fff2dc");
        g.addColorStop(0.45, "#d3f1e9");
        g.addColorStop(0.72, "#c7b7e3");
        g.addColorStop(1, "#efc1cf");
        iconShape(
          c,
          [
            [-13, 2],
            [-9, -7],
            [-1, -10],
            [4, -7],
            [9, -9],
            [12, -2],
            [7, 7],
            [-2, 11],
            [-7, 7],
          ],
          g,
          "#8b789a",
        );
        c.strokeStyle = "#fff8ef";
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(-9, 2);
        c.quadraticCurveTo(-2, -5, 7, -4);
        c.moveTo(-6, 6);
        c.quadraticCurveTo(1, 0, 9, -1);
        c.stroke();
      },
      "r:coquillage": (c) => {
        c.beginPath();
        c.moveTo(0, 10);
        c.bezierCurveTo(-8, 8, -15, 0, -12, -5);
        c.quadraticCurveTo(-11, -9, -7, -8);
        c.quadraticCurveTo(-4, -13, 0, -10);
        c.quadraticCurveTo(4, -13, 7, -8);
        c.quadraticCurveTo(11, -9, 12, -5);
        c.bezierCurveTo(15, 0, 8, 8, 0, 10);
        c.fillStyle = iconGradient(c, -4, -7, 16, "#ffe6cc", "#c87c79");
        c.fill();
        c.strokeStyle = "#9b5b60";
        c.lineWidth = 0.9;
        c.stroke();
        c.strokeStyle = "#b27671";
        c.beginPath();
        for (const x of [-9, -4, 0, 4, 9]) {
          c.moveTo(0, 8);
          c.quadraticCurveTo(x * 0.55, 0, x, -6);
        }
        c.stroke();
      },
      "r:perle": (c) => {
        iconOval(c, 0, 1, 9.5, 9.5, iconGradient(c, -3, -4, 12, "#fffdf2", "#9e94bd"), 0, "#8f83a6");
        iconOval(c, -2.8, -3.1, 2.6, 1.45, "#fffef6", -0.55);
        iconOval(c, 3.4, 6, 2.3, 0.9, "#d7cbea", -0.4);
      },
      "r:perlen": (c) => {
        iconOval(c, 0, 0, 9.5, 9.5, iconGradient(c, -3, -4, 12, "#a0b1bd", "#25263e"), 0, "#29283a");
        iconOval(c, -3, -3, 2.5, 1.3, "#c3d6d5", -0.4);
        iconOval(c, 4, 5, 2, 0.75, "#7170a2", -0.55);
      },
      "r:champi": (c) => iconMushrooms(c, false),
      "r:champl": (c) => iconMushrooms(c, true),
      "r:cristal": (c) => {
        const colors = ["#c0fff6", "#55cdb9", "#2d807e"];
        iconCrystal(c, -6, 8, 3, 11, -0.43, colors);
        iconCrystal(c, 6, 8, 3.5, 12, 0.49, colors);
        iconCrystal(c, 0, 8, 4.6, 21, 0.08, colors);
      },
      "r:givre": (c) => {
        const colors = ["#f0fbff", "#99caee", "#5179aa"];
        iconCrystal(c, -6, 8, 3.2, 14, -0.57, colors);
        iconCrystal(c, 6, 8, 3.2, 13, 0.55, colors);
        iconCrystal(c, 0, 8, 3.5, 22, -0.04, colors);
      },
      "r:amethyste": (c) =>
        iconGem(
          c,
          [
            [-9, -5],
            [-2, -12],
            [7, -8],
            [11, 0],
            [6, 10],
            [-4, 11],
            [-11, 3],
          ],
          [0, -1],
          ["#dcadf4", "#a169cc", "#603b91"],
        ),
      "r:emeraude": (c) =>
        iconGem(
          c,
          [
            [-8, -6],
            [-4, -11],
            [4, -11],
            [8, -6],
            [8, 7],
            [4, 11],
            [-4, 11],
            [-8, 7],
          ],
          [0, 0],
          ["#a1e9ad", "#48ab72", "#216c50"],
        ),
      "r:rubis": (c) =>
        iconGem(
          c,
          [
            [-11, -3],
            [-7, -9],
            [6, -9],
            [11, -3],
            [7, 4],
            [0, 12],
            [-7, 4],
          ],
          [0, -2],
          ["#ffae99", "#db4f5d", "#962946"],
        ),
    };
    function drawResIcon(c, x, y, s, id) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      if (MAGIC_GEAR[id]) {
        drawGearIcon(c, MAGIC_GEAR[id]);
        c.restore();
        return;
      }
      const icon = COLLECT_ICONS[id] || RICON2[id];
      if (icon) {
        icon(c);
        c.restore();
        return;
      }
      if (id === "r:gfruit" || id === "r:gfleur" || id === "r:gherbe") {
        const col = { "r:gfruit": "#e8892a", "r:gfleur": "#ff8fc0", "r:gherbe": "#9ad05a" }[id];
        c.fillStyle = "#e8d8b0";
        c.beginPath();
        c.roundRect(-8, -10, 16, 20, 2);
        c.fill();
        c.fillStyle = col;
        c.beginPath();
        c.roundRect(-8, -3, 16, 9, 1);
        c.fill();
        c.strokeStyle = "#8a6a40";
        c.lineWidth = 1;
        c.beginPath();
        c.roundRect(-8, -10, 16, 20, 2);
        c.stroke();
        c.fillStyle = "#6a4a28";
        for (const [dx, dy] of [
          [-3, -6.5],
          [0, -7.5],
          [3, -6],
        ]) {
          c.beginPath();
          c.ellipse(dx, dy, 1.2, 1.8, 0.3, 0, 7);
          c.fill();
        }
        c.restore();
        return;
      }
      if (id === "r:ecaille") {
        for (let i = 0; i < 3; i++) {
          c.fillStyle = ["#3aa891", "#4fc2a8", "#2e8e7a"][i];
          c.beginPath();
          c.ellipse(-5 + i * 5, (i % 2) * 3 - 1, 6, 8, 0, 0, 7);
          c.fill();
        }
        c.fillStyle = "rgba(255,255,255,.4)";
        c.beginPath();
        c.ellipse(-2, -3, 2, 3, 0, 0, 7);
        c.fill();
      } else if (id === "r:pousse") {
        c.fillStyle = "#7a5434";
        c.fillRect(-1.5, 0, 3, 9);
        c.fillStyle = "#6fb34a";
        c.beginPath();
        c.ellipse(-5, -2, 6, 3, -0.5, 0, 7);
        c.ellipse(5, -4, 6, 3, 0.5, 0, 7);
        c.fill();
        c.fillStyle = "#8a6a48";
        c.beginPath();
        c.ellipse(0, 9, 7, 3, 0, 0, 7);
        c.fill();
      } else if (ARROWS[id]) {
        c.save();
        c.rotate(-0.55);
        c.scale(1.25, 1.25);
        drawArrowSprite(c, 7, 0, 0, id);
        c.restore();
      } else if (id === "r:poudre") {
        c.fillStyle = "#8a6a20";
        c.beginPath();
        c.ellipse(0, 5, 11, 4, 0, 0, 7);
        c.fill();
        for (const [dx, h, a] of [
          [-5, 11, -0.35],
          [0, 15, 0],
          [5, 10, 0.4],
        ]) {
          c.save();
          c.translate(dx, 5);
          c.rotate(a);
          c.fillStyle = "#e0bc2c";
          c.beginPath();
          c.moveTo(-2.4, 0);
          c.lineTo(-2, -h * 0.75);
          c.lineTo(0, -h);
          c.lineTo(2, -h * 0.75);
          c.lineTo(2.4, 0);
          c.fill();
          c.fillStyle = "rgba(255,250,200,.6)";
          c.beginPath();
          c.moveTo(-1.6, -1);
          c.lineTo(-1.2, -h * 0.7);
          c.lineTo(0, -h * 0.92);
          c.lineTo(0, -1);
          c.fill();
          c.restore();
        }
      } else if (id === "r:baril") {
        c.fillStyle = "#6a4024";
        c.beginPath();
        c.moveTo(-8, -11);
        c.quadraticCurveTo(-11, 0, -8, 11);
        c.lineTo(8, 11);
        c.quadraticCurveTo(11, 0, 8, -11);
        c.closePath();
        c.fill();
        c.fillStyle = "#2a2520";
        c.fillRect(-10, -6.5, 20, 2.2);
        c.fillRect(-10, 4.3, 20, 2.2);
        c.strokeStyle = "rgba(30,18,10,.6)";
        c.lineWidth = 0.8;
        for (const x of [-4, 0, 4]) {
          c.beginPath();
          c.moveTo(x, -11);
          c.lineTo(x, 11);
          c.stroke();
        }
        c.fillStyle = "#c83a22";
        c.beginPath();
        c.arc(0, -0.5, 3.4, 0, 7);
        c.fill();
        c.fillStyle = "#ffe0c0";
        c.font = "bold 5px sans-serif";
        c.textAlign = "center";
        c.fillText("!", 0, 1.4);
      } else if (id === "r:lingot") {
        for (const [dy, k] of [
          [4, 0],
          [-3, 1],
        ]) {
          c.fillStyle = "rgba(0,0,0,.25)";
          c.beginPath();
          c.moveTo(-10, dy + 3);
          c.lineTo(10, dy + 3);
          c.lineTo(8, dy + 6);
          c.lineTo(-8, dy + 6);
          c.fill();
          const g = c.createLinearGradient(0, dy - 4, 0, dy + 4);
          g.addColorStop(0, "#e8ecf0");
          g.addColorStop(1, "#8a9098");
          c.fillStyle = g;
          c.beginPath();
          c.moveTo(-7, dy - 4);
          c.lineTo(7, dy - 4);
          c.lineTo(10, dy + 3);
          c.lineTo(-10, dy + 3);
          c.closePath();
          c.fill();
          c.strokeStyle = "#5a6068";
          c.lineWidth = 0.7;
          c.stroke();
        }
      } else if (id === "r:soupe" || id === "r:infusion") {
        const inf = id === "r:infusion";
        c.fillStyle = "rgba(0,0,0,.25)";
        c.beginPath();
        c.ellipse(1, 4, 12, 5, 0, 0, 7);
        c.fill();
        c.fillStyle = inf ? "#d8e8f0" : "#6a5a4a";
        c.beginPath();
        c.ellipse(0, 2, 12, 6.5, 0, 0, Math.PI);
        c.lineTo(-12, 1);
        c.fill();
        c.fillStyle = inf ? "#eef6fa" : "#8a7660";
        c.beginPath();
        c.ellipse(0, 1, 12, 4.6, 0, 0, 7);
        c.fill();
        c.fillStyle = inf ? "#f0a8c0" : "#e8c890";
        c.beginPath();
        c.ellipse(0, 1, 9.5, 3.4, 0, 0, 7);
        c.fill();
        if (inf) {
          for (const [x, y] of [
            [-4, 0],
            [3, 1.4],
            [1, -1],
          ]) {
            c.fillStyle = "#ff7aa8";
            c.beginPath();
            c.arc(x, y, 1.4, 0, 7);
            c.fill();
            c.fillStyle = "#ffe070";
            c.beginPath();
            c.arc(x, y, 0.5, 0, 7);
            c.fill();
          }
        } else {
          c.fillStyle = "#f4f0e0";
          c.beginPath();
          c.ellipse(-3, 1, 3, 1.2, 0.3, 0, 7);
          c.fill();
          c.fillStyle = "#6aa84a";
          c.beginPath();
          c.arc(4, 0, 1, 0, 7);
          c.arc(2, 2, 0.8, 0, 7);
          c.fill();
        }
        if (inf) {
          c.strokeStyle = "#d8e8f0";
          c.lineWidth = 1.4;
          c.beginPath();
          c.arc(13, 2, 3, -1.4, 1.4);
          c.stroke();
        }
        c.strokeStyle = "rgba(255,255,255,.55)";
        c.lineWidth = 1;
        c.lineCap = "round";
        for (const dx of [-4, 1, 6]) {
          c.beginPath();
          c.moveTo(dx, -5);
          c.quadraticCurveTo(dx + 2, -8, dx, -11);
          c.stroke();
        }
      } else if (id === "r:poissonbraise") {
        c.fillStyle = "#ddbd88";
        c.beginPath();
        c.ellipse(0, 3, 13, 9, 0, 0, 7);
        c.fill();
        c.fillStyle = "#a75b37";
        c.beginPath();
        c.ellipse(-2, 1, 8, 4, -0.35, 0, 7);
        c.fill();
        c.beginPath();
        c.moveTo(5, 0);
        c.lineTo(12, -6);
        c.lineTo(13, 1);
        c.closePath();
        c.fill();
      } else if (id === "r:outilaxe" || id === "r:outilshovel" || id === "r:outilfaux") {
        drawToolGlyph(c, id.slice(7));
      } else if (id === "r:baiesgrillees") {
        const grilled = id === "r:baiesgrillees";
        c.strokeStyle = grilled ? "#bf9266" : "#81a64d";
        c.lineWidth = 2;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(grilled ? -12 : -1, grilled ? 8 : -1);
        c.lineTo(grilled ? 12 : 4, grilled ? -8 : -9);
        c.stroke();
        for (const [x, y] of grilled
          ? [
              [-5, 3],
              [4, -3],
            ]
          : [
              [-5, 0],
              [5, 0],
              [0, 6],
            ]) {
          c.fillStyle = grilled ? "#9b3846" : "#c43658";
          c.beginPath();
          c.arc(x, y, 4.5, 0, 7);
          c.fill();
          c.fillStyle = grilled ? "#e38a78" : "#ff9aa3";
          c.beginPath();
          c.arc(x - 1.5, y - 1.7, 1.2, 0, 7);
          c.fill();
        }
      } else if (id === "r:brochette") {
        c.strokeStyle = "#c8a070";
        c.lineWidth = 1.4;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-13, 8);
        c.lineTo(13, -8);
        c.stroke();
        for (const [x, y] of [
          [-7, 4.4],
          [0, 0],
          [7, -4.4],
        ]) {
          c.save();
          c.translate(x, y);
          c.rotate(-0.55);
          c.fillStyle = "#b8703a";
          c.beginPath();
          c.ellipse(0, 0, 4.4, 3.4, 0, 0, 7);
          c.fill();
          c.fillStyle = "#7a4420";
          for (let k = -1; k <= 1; k++) c.fillRect(k * 1.6 - 0.4, -3, 0.8, 6);
          c.fillStyle = "rgba(255,220,170,.4)";
          c.beginPath();
          c.ellipse(-1, -1.2, 2, 1, 0, 0, 7);
          c.fill();
          c.restore();
        }
      } else if (id === "r:ragout") {
        c.fillStyle = "rgba(0,0,0,.25)";
        c.beginPath();
        c.ellipse(1, 4, 13, 6, 0, 0, 7);
        c.fill();
        c.fillStyle = "#7a4a24";
        c.beginPath();
        c.ellipse(0, 2, 13, 7, 0, 0, Math.PI);
        c.lineTo(-13, 1);
        c.fill();
        c.fillStyle = "#9a6234";
        c.beginPath();
        c.ellipse(0, 1, 13, 5, 0, 0, 7);
        c.fill();
        c.fillStyle = "#b8743a";
        c.beginPath();
        c.ellipse(0, 1, 10.5, 3.8, 0, 0, 7);
        c.fill();
        for (const [x, y, col] of [
          [-5, 0, "#e8d0a8"],
          [3, 1.5, "#d8b080"],
          [1, -1.2, "#5a8a3a"],
          [6, -0.5, "#e8d0a8"],
          [-2, 2, "#7aa84a"],
        ]) {
          c.fillStyle = col;
          c.beginPath();
          c.ellipse(x, y, 2.2, 1.3, 0.3, 0, 7);
          c.fill();
        }
        c.strokeStyle = "rgba(255,255,255,.55)";
        c.lineWidth = 1;
        c.lineCap = "round";
        for (const dx of [-4, 1, 6]) {
          c.beginPath();
          c.moveTo(dx, -5);
          c.quadraticCurveTo(dx + 2, -8, dx, -11);
          c.stroke();
        }
      } else if (id === "r:fleur") {
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          c.fillStyle = "#ff9fc8";
          c.beginPath();
          c.ellipse(Math.cos(a) * 5, Math.sin(a) * 5, 4, 2.4, a, 0, 7);
          c.fill();
        }
        c.fillStyle = "#ffe066";
        c.beginPath();
        c.arc(0, 0, 3, 0, 7);
        c.fill();
      } else if (id === "r:resine") {
        const g = c.createRadialGradient(-3, -3, 1, 0, 0, 10);
        g.addColorStop(0, "#ffe08a");
        g.addColorStop(1, "#c07a1a");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(0, -10);
        c.quadraticCurveTo(9, 2, 6, 7);
        c.quadraticCurveTo(0, 11, -6, 7);
        c.quadraticCurveTo(-9, 2, 0, -10);
        c.fill();
        c.fillStyle = "rgba(255,255,255,.5)";
        c.beginPath();
        c.ellipse(-2, 0, 1.6, 3, 0.3, 0, 7);
        c.fill();
      } else if (id === "r:obsidienne") {
        c.fillStyle = "#2a2438";
        c.beginPath();
        c.moveTo(-10, 4);
        c.lineTo(-4, -9);
        c.lineTo(7, -7);
        c.lineTo(11, 3);
        c.lineTo(2, 9);
        c.closePath();
        c.fill();
        c.fillStyle = "rgba(170,150,230,.55)";
        c.beginPath();
        c.moveTo(-4, -9);
        c.lineTo(7, -7);
        c.lineTo(1, -1);
        c.fill();
      } else if (id === "r:corail") {
        c.strokeStyle = "#ff7f99";
        c.lineWidth = 3;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(0, 10);
        c.lineTo(0, -2);
        c.lineTo(-6, -9);
        c.moveTo(0, -2);
        c.lineTo(6, -8);
        c.moveTo(0, 3);
        c.lineTo(-7, -1);
        c.moveTo(0, 4);
        c.lineTo(7, 1);
        c.stroke();
        c.fillStyle = "#ffc2cf";
        for (const [x, y] of [
          [-6, -9],
          [6, -8],
          [-7, -1],
          [7, 1],
        ]) {
          c.beginPath();
          c.arc(x, y, 1.8, 0, 7);
          c.fill();
        }
      } else if (id === "r:fulgurite") {
        c.strokeStyle = "#d8e2ff";
        c.lineWidth = 3.2;
        c.lineCap = "round";
        c.lineJoin = "round";
        c.beginPath();
        c.moveTo(-3, -11);
        c.lineTo(3, -3);
        c.lineTo(-2, 0);
        c.lineTo(4, 10);
        c.stroke();
        c.strokeStyle = "#7a8ac0";
        c.lineWidth = 1;
        c.stroke();
        c.fillStyle = "rgba(200,220,255,.5)";
        c.beginPath();
        c.arc(0, 0, 9, 0, 7);
        c.fill();
      } else if (id === "r:brume") {
        c.fillStyle = "rgba(220,230,235,.9)";
        c.beginPath();
        c.ellipse(0, 3, 7, 8, 0, 0, 7);
        c.fill();
        c.fillStyle = "#8a6a48";
        c.fillRect(-2.5, -10, 5, 5);
        c.fillStyle = "rgba(160,175,185,.9)";
        c.beginPath();
        c.ellipse(-2, 4, 3, 4, 0, 0, 7);
        c.ellipse(2, 1, 3, 3, 0, 0, 7);
        c.fill();
        c.strokeStyle = "#5a6a74";
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(0, 3, 7, 8, 0, 0, 7);
        c.stroke();
      } else {
        const g = c.createRadialGradient(-2, -2, 1, 0, 0, 8);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(1, "#cfc6e0");
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, 7, 0, 7);
        c.fill();
      }
      c.restore();
    }
    // Contenu des coffres selon la rareté
    const CHEST_LOOT = { gold: [20, 45, 100, 220, 500], fer: [1, 2, 3, 5, 8], perle: [0, 0, 1, 2, 3] };

    function sayFull() {
      fullMsgT = 1.4;
    }
    function drawChestIcon(c, x, y, s, r, noGlow) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      const R = RARITY[r];
      if (!noGlow) {
        const g = c.createRadialGradient(0, 0, 2, 0, 0, 20);
        g.addColorStop(0, `rgba(${R.c},.8)`);
        g.addColorStop(1, `rgba(${R.c},0)`);
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, 20, 0, 7);
        c.fill();
      }
      c.fillStyle = "#8a5a2e";
      c.fillRect(-11, -7, 22, 14);
      c.fillStyle = "#a8713d";
      c.fillRect(-11, -9, 22, 6);
      c.fillStyle = "#4a3020";
      c.fillRect(-11, -3, 22, 1.6);
      c.fillRect(-4, -9, 1.6, 16);
      c.fillRect(2.4, -9, 1.6, 16);
      c.fillStyle = "#e8c260";
      c.fillRect(-1.6, -4, 3.2, 4);
      c.restore();
    }
    // Texte commun au sac, aux recettes et aux fiches d’équipement.
    const TOOL_USE = {
      axe: "Coupe les arbres plus vite.",
      shovel: "Déracine les arbres et les arbustes.",
      pick: "Permet d’extraire les minerais dans les mines.",
      faux: "Fauche les herbes hautes autour du feu : 2 herbes par touffe, elle repousse en un jour.",
    };
    const PLAYER_ITEM_EFFECTS = {
      "r:anneau-capitaine": [
        "Ralentit les ruées des poissons agressifs et légendaires.",
        "Les ruées ralentissent de 15 %.",
      ],
      "r:canne-courants": [
        "Lance plus loin, élargit la zone verte et annonce la direction des grandes ruées.",
        "Portée +90 % et zone verte +16 points avant les autres bonus. La flèche apparaît ¼ de seconde avant une grande ruée.",
      ],
      "r:flotteur-grave": ["Le flotteur plonge davantage et émet un son distinct quand le poisson mord."],
      "r:bottes-peche": [
        "Augmente tes chances de ferrer une prise rare, très rare ou légendaire.",
        "Chances de rareté ×1,15. Le total des bonus de rareté est plafonné à ×2.",
      ],
      "r:chapeau-pecheur": [
        "Te laisse plus de temps pour ferrer et prendre de l’avance au début du combat.",
        "La fenêtre de ferrage manuel dure ¼ de seconde de plus.",
      ],
      "r:cape-quart": [
        "La zone verte bouge moins quand les vagues secouent la ligne.",
        "Les à-coups diminuent d’un tiers par mauvais temps.",
      ],
      "r:amulette-nacre": [
        "Te permet d’obtenir plus facilement des prises de qualité argent ou or.",
        "Argent dès 60 % de contrôle et or dès 82 %, au lieu de 68 % et 89 %.",
      ],
      "r:bottes-paletuvier": ["Permet de traverser les chenaux de la mangrove à marée basse."],
      "r:broche-veilleur": [
        "Montre les bancs spéciaux à proximité et leur période sur la carte.",
        "Portée de détection de 1 800 m.",
      ],
      "r:amulette-maree": [
        "Élargit la zone verte pendant le combat de pêche.",
        "Zone verte +4 points avant les autres bonus.",
      ],
      "r:anneau-ecume": [
        "Augmente tes chances de ferrer une prise rare.",
        "Chances de rareté ×1,12. Le total est plafonné à ×2.",
      ],
      "r:bandana-sel": [
        "Augmente légèrement tes chances de ferrer une prise rare.",
        "Chances de rareté ×1,06. Le total est plafonné à ×2.",
      ],
      "r:chemise-recit": [
        "Élargit légèrement la zone verte pendant le combat de pêche.",
        "Zone verte +2 points avant les autres bonus.",
      ],
      "r:pantalon-courant": ["Te fait marcher un peu plus vite.", "Vitesse à pied +5 %."],
      "r:anneau-lune": [
        "Augmente légèrement tes chances de ferrer une prise rare.",
        "Chances de rareté ×1,08. Le total est plafonné à ×2.",
      ],
      "r:bottes-rivage": ["Te font marcher plus vite.", "Vitesse à pied +8 %."],
      "r:chapeau-marin": [
        "Élargit la zone verte pendant le combat de pêche.",
        "Zone verte +3 points avant les autres bonus.",
      ],
      "r:appat1": ["Permet de lancer ta ligne.", "", "Utilisé à chaque lancer"],
      "r:appat2": [
        "Augmente tes chances de ferrer une prise rare.",
        "Chances de rareté ×1,5. Le total est plafonné à ×2.",
        "Utilisé à chaque lancer",
      ],
      "r:appat3": [
        "Augmente fortement tes chances de ferrer une prise rare.",
        "Avec les autres bonus, les chances de rareté peuvent au maximum doubler.",
        "Utilisé à chaque lancer",
      ],
      "r:poissonbraise": ["Élargit la zone verte en pêche.", "", "Pendant 2 min"],
      "r:baiesgrillees": ["Élargit la zone verte en pêche.", "", "Pendant 3 min"],
      "r:infusion": ["Élargit la zone verte en pêche.", "", "Pendant 3 min"],
      "r:tarte": [
        "Accélère le bateau et élargit la zone verte en pêche.",
        "Vitesse du bateau +15 %.",
        "Pendant 3 min",
      ],
      "r:brochette": ["Accélère le bateau.", "Vitesse du bateau +15 %.", "Pendant 3 min"],
      "r:ragout": ["Augmente tes dégâts.", "Dégâts +25 %.", "Pendant 3 min"],
      "r:potfr": ["Protège de la chaleur dans les galeries de lave.", "", "Pendant 3 min"],
      "r:omelette": [
        "Répare une partie de la coque.",
        "Rend jusqu’à 20 % de l’état maximal de la coque.",
        "Effet immédiat",
      ],
      "r:soupe": [
        "Répare une partie de la coque.",
        "Rend jusqu’à 30 % de l’état maximal de la coque.",
        "Effet immédiat",
      ],
      "r:beignet": [
        "Répare une partie de la coque.",
        "Rend jusqu’à 35 % de l’état maximal de la coque.",
        "Effet immédiat",
      ],
      "r:confiture": ["Se vend au comptoir."],
      "r:rasoir": ["Permet de tailler ou de raser la barbe et les cheveux."],
      "r:pousse": [
        "Permet de planter un arbre. Équipe-toi de la graine dans le sac et choisis un emplacement à pied.",
      ],
      "r:baril": [
        "Tu peux le larguer derrière le bateau avec la capacité Tonneau explosif.",
        "",
        "Un tonneau par utilisation",
      ],
      "r:fleche": ["Sert de munition à l’arc.", "", "Une flèche par tir"],
      "r:bois": [
        "Sert à construire et à fabriquer des outils.",
        "Tu peux le débiter en planches à la scierie.",
      ],
      "r:planche": ["Sert à construire et à améliorer ton bateau.", "Fabriquée à la scierie avec du bois."],
      "r:pierre": ["Sert à fabriquer des outils, des bâtiments et des chemins."],
      "r:fer": [
        "Sert à fabriquer des outils et des équipements.",
        "Le four en pierre le transforme en lingot.",
      ],
      "r:lingot": [
        "Sert à fabriquer des pièces et des outils solides.",
        "Obtenu en faisant fondre le fer dans le four en pierre.",
      ],
      "r:ecaille": ["Sert à fabriquer des appâts nacrés ou à réparer la coque au port."],
      "r:perle": ["Sert à fabriquer l’appât nacré et certains équipements."],
      "r:fruit": ["Sert à cuisiner au feu et à fabriquer des appâts."],
      "r:baie": ["Sert à préparer des brochettes de baies grillées au feu."],
      "r:fleur": ["Sert à préparer une infusion ou à fabriquer un appât parfumé."],
      "r:champi": ["Sert à préparer un ragoût de champignons au feu."],
      "r:herbe": ["Sert à cuisiner et à fabriquer des flèches."],
      "r:oeuf": ["Sert à cuisiner des plats au feu."],
      "r:miel": ["Sert à cuisiner au feu ou à gagner de l’or au comptoir."],
      "r:poissec": ["Sert à débloquer la Mouette dressée au chantier naval."],
      "r:charbon": ["Entre dans les recettes de plusieurs capacités du bateau."],
      "r:poudre": ["Sert à fabriquer des tonneaux explosifs et à débloquer le feu grégeois."],
      "r:givre": ["Sert à préparer une potion fraîche ou à améliorer ton équipement."],
      "r:obsidienne": ["Sert à fabriquer des équipements solides et à améliorer le bateau."],
      "r:resine": ["Sert à fabriquer la sacoche d’appâts et à améliorer le bateau."],
      "r:nacre": ["Sert à fabriquer la lanterne du bateau."],
      "r:brume": ["Sert à débloquer le Rideau de brume et à améliorer la lanterne du bateau."],
      "r:spore": ["Sert à fabriquer des gants de mineur."],
      "r:cristal": ["Sert à fabriquer la longue-vue et l’amulette de givre."],
      "r:fulgurite": ["Sert à améliorer l’équipement du bateau."],
      "r:perlen": ["Sert à améliorer la lanterne du bateau."],
      "r:corail": ["Sert à améliorer la figure de proue."],
      "r:piece": ["Peut être vendue au comptoir."],
      "r:eclat": ["Entre dans la fabrication de l’amulette étoilée."],
      "r:relique": ["Peut être vendue au comptoir."],
      "r:amethyste": ["Peut être vendue au comptoir ou servir à améliorer l’équipement."],
      "r:emeraude": ["Peut être vendue au comptoir ou servir à améliorer l’équipement."],
      "r:rubis": ["Peut être vendu au comptoir ou servir à améliorer l’équipement."],
      "r:champl": ["Sert à préparer une potion de chance dans la mangrove."],
      "r:gfruit": ["Graine de fruit, revendable au comptoir."],
      "r:gfleur": ["Graine de fleur, revendable au comptoir."],
      "r:gherbe": ["Graine d’herbe, revendable au comptoir."],
    };
    function playerEffect(text, details = "", context = "") {
      return { text, details, context };
    }
    function itemEffect(id, fallback = "") {
      const notes = PLAYER_ITEM_EFFECTS[id];
      return notes ? playerEffect(...notes) : playerEffect(fallback);
    }
    function renderEffect(node, effect) {
      node.replaceChildren();
      if (effect.text) {
        const p = document.createElement("p");
        p.className = "effect-summary";
        p.textContent = effect.text;
        node.append(p);
      }
      if (effect.context) {
        const line = document.createElement("small");
        line.className = "effect-context";
        line.textContent = effect.context;
        node.append(line);
      }
      if (effect.details) {
        const more = document.createElement("details");
        more.className = "effect-info";
        const label = document.createElement("summary");
        label.textContent = "Détails du bonus";
        const content = document.createElement("p");
        content.textContent = effect.details;
        more.append(label, content);
        node.append(more);
      }
    }
    function bagItemEffect(it, info) {
      const bait = BAITS[it.id];
      if (bait && it.id === partie.baitSel) {
        const copy = itemEffect(it.id);
        copy.context = "Appât sélectionné · " + copy.context.toLowerCase();
        return copy;
      }
      if (info.kind === "f")
        return playerEffect("Se vend au comptoir. Les poissons communs servent aussi à cuisiner.");
      if (info.kind === "c") return playerEffect("Ouvre le coffre dans le sac pour récupérer son contenu.");
      if (info.kind === "m") return playerEffect("Montre où chercher un trésor en mer.");
      return itemEffect(it.id, SELLP[it.id] ? "Peut être vendu au comptoir." : "");
    }
    const FIELD_EFFECTS = {
      bow: playerEffect("Tire des flèches à courte portée.", "", "Une flèche par tir"),
      drifter: playerEffect("Un fusil polyvalent pour les combats à pied et en mer."),
      cutter: playerEffect(
        "Recharge plus vite entre deux tirs.",
        "Rechargement 25 % plus court que le fusil de naufragé.",
      ),
      corsair: playerEffect(
        "Frappe plus fort et demande plus de temps entre deux tirs.",
        "Dégâts +55 % et rechargement 25 % plus long que le fusil de naufragé.",
      ),
      beltLamp: playerEffect("Éclaire une plus grande zone autour de toi dans les mines."),
      baitPouch: playerEffect(
        "Économise parfois ton appât au lancer.",
        "25 % de chances de garder ton appât.",
      ),
      spyglass: playerEffect(
        "Signale le banc garni ou l’épave repérable la plus proche.",
        "Portée maximale de 1 100 m.",
      ),
    };
    function gearEffect(item, id) {
      if (id === "deckBlade") return playerEffect(item.bonus, deckBladeStatus());
      if (FIELD_EFFECTS[id]) {
        const effect = FIELD_EFFECTS[id];
        return item.bow
          ? {
              ...effect,
              context:
                effect.context +
                " · " +
                ARROWS[partie.selectedArrow].name +
                " · " +
                arrowCount() +
                " dans le sac",
            }
          : effect;
      }
      return itemEffect(id, item.bonus || "Tenue de base.");
    }

    const invEl = document.getElementById("inv"),
      invGrid = document.getElementById("invGrid"),
      invCount = document.getElementById("invCount");
    const invDetail = document.getElementById("invDetail"),
      invAsk = document.getElementById("invAsk");

    function darker(c) {
      return (
        "rgb(" +
        c
          .split(",")
          .map((v) => Math.round(v * 0.6))
          .join(",") +
        ")"
      );
    }
    // Icône d'emplacement dans le style du héros, colorée par l'objet porté (pâle si vide).
    function gearSlotIcon(slot, item) {
      const NS = "http://www.w3.org/2000/svg",
        svg = document.createElementNS(NS, "svg"),
        use = document.createElementNS(NS, "use");
      const type = slot.startsWith("ring") ? "ring" : slot;
      svg.setAttribute("viewBox", "0 0 48 48");
      svg.setAttribute("class", "slotIcon");
      svg.setAttribute("aria-hidden", "true");
      use.setAttribute("href", "#slot-" + type);
      svg.append(use);
      let col = item?.color;
      if (item && partie.outfit[slot] === "base:" + slot) {
        col =
          {
            shirt: RIG_BASE.shirt,
            pants: RIG_BASE.pants,
            shoes: RIG_BASE.boots,
            head: originAppearance()?.bandana || item.color,
          }[slot] || col;
      }
      if (type === "weapon" && item) col = item.metal || col;
      if (col) svg.style.setProperty("--c", col);
      if (type === "ring") {
        const dot = document.createElementNS(NS, "circle"),
          txt = document.createElementNS(NS, "text");
        dot.setAttribute("cx", "39");
        dot.setAttribute("cy", "40");
        dot.setAttribute("r", "7");
        dot.setAttribute("fill", "#2f5d58");
        dot.setAttribute("stroke", "#33241b");
        dot.setAttribute("stroke-width", "2");
        txt.setAttribute("x", "39");
        txt.setAttribute("y", "44");
        txt.setAttribute("text-anchor", "middle");
        txt.setAttribute("font-size", "10");
        txt.setAttribute("font-weight", "800");
        txt.setAttribute("fill", "#fff4dc");
        txt.setAttribute("font-family", "sans-serif");
        txt.textContent = slot === "ring1" ? "G" : "D";
        svg.append(dot, txt);
      }
      return svg;
    }
    // Outils (hache, pelle, pioche) dans le même style : centrés, environ ±16 unités.
    function drawToolGlyph(c, kind, metal = "#9aa6ad") {
      c.save();
      c.scale(0.68, 0.68);
      c.translate(-24, -24);
      c.lineJoin = "round";
      c.lineCap = "round";
      const st = (d, w, col) => {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke(new Path2D(d));
      };
      const fl = (d, fill) => {
        const q = new Path2D(d);
        c.fillStyle = fill;
        c.fill(q);
        c.strokeStyle = "#33241b";
        c.lineWidth = 3;
        c.stroke(q);
      };
      if (kind === "axe") {
        st("M12 42L32 10", 6.5, "#33241b");
        st("M12 42L32 10", 3.2, "#b07a45");
        fl("M26 8c6-3 12-2 15 3-4 6-9 9-15 9z", metal);
        st("M35 9c2 3 2 6 0 9", 2, "#e9f0ee");
      } else if (kind === "shovel") {
        st("M14 40L34 14", 6.5, "#33241b");
        st("M14 40L34 14", 3.2, "#b07a45");
        fl("M30 12l6-6c4-1 7 2 6 6l-6 6z", metal);
        st("M10 38l8 6", 5, "#33241b");
      } else if (kind === "faux") {
        // faux : long manche courbe, poignée, lame en croissant tournée vers la gauche
        st("M16 44C20 30 26 18 34 6", 6.5, "#33241b");
        st("M16 44C20 30 26 18 34 6", 3.2, "#b07a45");
        st("M20 30l7 2", 5, "#33241b");
        st("M20 30l7 2", 2.4, "#b07a45");
        fl("M34 6C24 2 12 5 5 13c8-4 17-5 27-1z", metal);
        st("M9 11c7-4 14-5 21-3", 1.6, "#e9f0ee");
      } else {
        st("M14 42L32 12", 6.5, "#33241b");
        st("M14 42L32 12", 3.2, "#b07a45");
        fl("M14 12c8-6 22-6 30 4-9-3-18-3-30-4z", metal);
      }
      c.restore();
    }
    function drawBagTool(g, kind) {
      g.save();
      g.translate(23, 23);
      g.scale(1.3, 1.3);
      drawToolGlyph(
        g,
        kind,
        kind === "pick" ? ["#8a8f96", "#b8bcc2", "#dfe4ea"][mine.pick] || "#8a8f96" : "#9aa6ad",
      );
      g.restore();
    }
    // ===== Sac : le calcul et le dessin sont séparés =====
    // sacEtat() calcule tout ce que le Sac doit montrer, sans toucher à l'écran.
    // renderInv() construit l'écran à partir de ce résultat. Pour changer une règle (prix, vente,
    // protection, boutons disponibles), c'est sacEtat() ; pour changer l'apparence, c'est renderInv().
    function sacEtat() {
      packInv();
      const [GW, GH] = gridWH();
      const sh = sellHere();
      const etat = {
        fleches: Object.entries(ARROWS).map(([id, A]) => ({
          id,
          texte: A.name + " · " + (freePurchases() ? "∞" : invOnly(id)),
        })),
        flecheChoisie: partie.selectedArrow,
        flecheAide: ARROWS[partie.selectedArrow].effect,
        compagnon:
          parrot.quest >= 3
            ? "Compagnon · " + parrot.name + " (perroquet)"
            : parrot.quest === 2
              ? "Le perroquet du naufrage · éloigne-toi de la baie"
              : parrot.quest === 1
                ? "Le perroquet du naufrage · cherche sur la plage"
                : "Compagnon · parle au pêcheur du port",
        outils: Object.keys(TOOLS)
          .filter((kind) => toolWear[kind] >= 0)
          .map((kind) => ({
            kind,
            nom: toolDisplayName(kind),
            usage: TOOL_USE[kind],
            reste: toolUsesText(toolWear[kind]),
            max: toolCapacity(kind),
            usure: toolWear[kind],
          })),
        trophees: Object.keys(TROPH)
          .filter((k) => TROPH[k] > 0)
          .sort(
            (a, b) =>
              (a.startsWith("boss") ? -1 : 0) - (b.startsWith("boss") ? -1 : 0) ||
              +a.replace("boss", "") - +b.replace("boss", ""),
          )
          .map((k) => ({ boss: k.startsWith("boss"), nom: trophyName(k), nombre: TROPH[k] })),
        largeur: GW,
        hauteur: GH,
        casesUtilisees: cellsUsed(),
        deplacement: invMove && invSel >= 0,
        objets: partie.inventory.map((it, i) => {
          const info = itemInfo(it.id),
            [w, h] = it.gx != null ? shapeOf(it) : [1, 1];
          return {
            i,
            it,
            info,
            w,
            h,
            place: it.gx != null,
            choisi: i === invSel,
            etiquette:
              info.name + (info.kind === "f" ? ", qualité " + qualityOf(it.quality).name : ", " + it.n),
            qualite:
              info.kind === "f" && (it.quality === 1 || it.quality === 2) ? qualityOf(it.quality).name : "",
            nombre: info.kind !== "f" ? it.n : null,
          };
        }),
        detail: null,
        venteRapide: null,
        note: null,
      };
      const it = partie.inventory[invSel];
      if (it && invAsk.hidden) {
        const info = itemInfo(it.id),
          R = RARITY[info.r],
          gear = MAGIC_GEAR[it.id],
          canR = info.kind === "r" && SELLP[it.id],
          s0 = baseShape(it.id);
        const d = {
          it,
          info,
          nom: info.kind === "f" ? info.name : info.name + (it.n > 1 ? " × " + it.n : ""),
          effet: bagItemEffect(it, info),
          equiper: !!gear,
          jeter: !gear?.relic,
          rasoir: it.id === "r:rasoir",
          valeur:
            info.kind === "f"
              ? (it.trophy ? "★ Trophée · " : "") +
                fmtKg(it.kg) +
                " · " +
                qualityOf(it.quality).name +
                " · " +
                fishPrice(it) +
                " or"
              : null,
          vente:
            sh && (info.kind === "f" || canR)
              ? "Vendre · " + (info.kind === "f" ? fishPrice(it) : Math.floor(it.n * priceOf(it.id))) + " or"
              : null,
          protegeable: !!(canR || info.kind === "f"),
          proteger: partie.LOCKS[info.kind === "f" ? "fish" : it.id] ? "Protégé ✓" : "Protéger",
          rarete: gear?.relic
            ? "Relique unique"
            : gear
              ? "Équipement magique"
              : BAITS[it.id]
                ? "Appât"
                : COOKED_DISHES[it.id]
                  ? "À consommer"
                  : info.kind === "r"
                    ? "Ressource"
                    : R.name,
          rareteCouleur: info.kind === "r" ? "#5d7d8b" : darker(R.c),
          tourner: !(s0[0] === s0[1] || it.gx == null),
          deplacable: it.gx != null,
          deplacer: invMove ? "Annuler" : "Déplacer",
          ouvrir: info.kind === "c",
          carte: info.kind === "m",
          appat: !!BAITS[it.id],
          manger: !!COOKED_DISHES[it.id],
          planter: it.id === "r:pousse" && canPlantOnFoot(),
        };
        if (canR && demandIds().includes(it.id))
          d.valeur = "★ Demandé aujourd’hui · " + priceOf(it.id).toLocaleString("fr-BE") + " or pièce";
        if (info.kind === "m") {
          d.rarete = "Indice";
          d.rareteCouleur = "#8a5a2e";
        }
        etat.detail = d;
      }
      const qv = sh ? quickValue() : 0;
      if (sh && qv > 0) etat.venteRapide = "Vente rapide · " + qv + " or (sauf objets protégés)";
      const fishes = partie.inventory.filter((x) => x.id[0] === "f");
      if (!sh && (fishes.length || partie.inventory.some((x) => SELLP[x.id])))
        etat.note = "Approche-toi du comptoir (à pied ou à quai) pour vendre.";
      return etat;
    }
    function renderInv() {
      const E = sacEtat();
      // Munitions
      let quiver = document.getElementById("bagQuiver");
      if (!quiver) {
        quiver = document.createElement("section");
        quiver.id = "bagQuiver";
        quiver.className = "toolPocket";
        document.getElementById("toolSummary").before(quiver);
      }
      // choix de la munition : boutons au style du jeu (avant : liste déroulante du système)
      const label = document.createElement("strong"),
        select = document.createElement("div");
      label.textContent = "Munition active";
      select.className = "munitions";
      select.setAttribute("role", "radiogroup");
      select.setAttribute("aria-label", "Munition active");
      for (const f of E.fleches) {
        const bt = document.createElement("button");
        bt.type = "button";
        bt.textContent = f.texte;
        bt.setAttribute("role", "radio");
        bt.setAttribute("aria-checked", f.id === E.flecheChoisie ? "true" : "false");
        if (f.id === E.flecheChoisie) bt.className = "on";
        bt.addEventListener("click", () => {
          partie.selectedArrow = f.id;
          saveGame();
          renderInv();
        });
        select.append(bt);
      }
      const hint = document.createElement("span");
      hint.textContent = E.flecheAide;
      quiver.replaceChildren(label, select, hint);
      document.getElementById("companionSummary").textContent = E.compagnon;
      // Outils
      const pockets = document.getElementById("toolSummary");
      pockets.replaceChildren();
      for (const o of E.outils) {
        const pocket = document.createElement("div"),
          label = document.createElement("strong");
        const use = document.createElement("span"),
          remaining = document.createElement("span"),
          bar = document.createElement("progress");
        use.className = "tool-use";
        use.textContent = o.usage;
        pocket.className = "toolPocket";
        label.textContent = o.nom;
        remaining.textContent = o.reste;
        bar.max = o.max;
        bar.value = o.usure;
        bar.setAttribute("aria-label", "Durabilité · " + o.nom);
        pocket.append(
          thumbEl((g) => drawBagTool(g, o.kind)),
          label,
          use,
          remaining,
          bar,
        );
        pockets.append(pocket);
      }
      // Trophées
      let box = document.getElementById("trophBox");
      if (!box) {
        box = document.createElement("div");
        box.id = "trophBox";
        box.className = "trophbox";
        document.getElementById("invGrid").after(box);
      }
      box.innerHTML =
        "<h3>Trophées<span>" +
        E.trophees.length +
        "</span></h3>" +
        (E.trophees.length
          ? '<div class="trophs">' +
            E.trophees
              .map(
                (t) =>
                  '<span class="tr' +
                  (t.boss ? " boss" : "") +
                  '">' +
                  t.nom +
                  (t.boss ? "" : " <b>×" + t.nombre + "</b>") +
                  "</span>",
              )
              .join("") +
            "</div>"
          : '<div class="trophnone">Bats des monstres pour gagner leurs trophées. Ils ne prennent pas de place dans la cale.</div>');
      // Grille du sac
      invGrid.innerHTML = "";
      invGrid.style.gridTemplateColumns = "repeat(" + E.largeur + ",minmax(0,1fr))";
      invGrid.classList.add("puzzle");
      invGrid.classList.toggle("moving", E.deplacement);
      const capacity = document.getElementById("bagCapacity");
      capacity.max = E.largeur * E.hauteur;
      capacity.value = E.casesUtilisees;
      invCount.textContent = capacity.value + " / " + capacity.max + " cases utilisées";
      for (let y = 0; y < E.hauteur; y++)
        for (let x = 0; x < E.largeur; x++) {
          const c = document.createElement("div");
          c.className = "gcell";
          c.style.gridColumn = x + 1;
          c.style.gridRow = y + 1;
          c.addEventListener("click", () => {
            if (invMove && invSel >= 0) {
              if (invMoveTo(invSel, x, y)) {
                invMove = false;
                if (audioCtx) tone(620, 0.05, "triangle", 0.03);
                saveGame();
              } else {
                document.getElementById("invCount").textContent = "Pas assez de place à cet endroit";
              }
              renderInv();
            }
          });
          invGrid.appendChild(c);
        }
      const over = [];
      for (const o of E.objets) {
        const { it, info, w, h, i } = o;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "slot";
        b.setAttribute("aria-label", o.etiquette);
        b.dataset.kind = info.kind;
        const cw = 96 * w,
          ch = 96 * h;
        const cvs = document.createElement("canvas");
        cvs.width = cw;
        cvs.height = ch;
        const c = cvs.getContext("2d");
        const sc = Math.min(w, h);
        if (info.kind === "f") {
          c.save();
          c.translate(cw / 2, ch / 2);
          if (h > w) c.rotate(Math.PI / 2);
          drawSpecies(c, 0, 0, 2.4 * Math.max(1, Math.min(Math.max(w, h) * 0.62, sc * 1.15)), info.sp, 0);
          c.restore();
        } else if (info.kind === "m") drawMapIcon(c, cw / 2, ch / 2, 2.2 * sc);
        else if (info.kind === "r") drawResIcon(c, cw / 2, ch / 2, 2.2 * sc * (w !== h ? 1.25 : 1), it.id);
        else drawChestIcon(c, cw / 2, ch / 2 + 2, 2.2 * sc, info.r);
        uiIconOutline(cvs, 3.4 * sc, it.id);
        b.appendChild(cvs);
        if (o.qualite) {
          const mark = document.createElement("span");
          mark.className = "invQuality";
          mark.dataset.quality = it.quality;
          mark.textContent = o.qualite;
          mark.setAttribute("aria-hidden", "true");
          b.appendChild(mark);
        }
        if (it.trophy) {
          const st = document.createElement("i");
          st.className = "trophy";
          st.textContent = "★";
          b.appendChild(st);
        }
        if (o.nombre !== null) {
          const n = document.createElement("b");
          n.textContent = o.nombre;
          b.appendChild(n);
        }
        if (o.choisi) b.classList.add("sel");
        b.addEventListener("click", () => {
          if (invMove && invSel >= 0 && i !== invSel) {
            invMove = false;
          }
          invSel = i;
          invAsk.hidden = true;
          renderInv();
        });
        if (o.place) {
          b.style.gridColumn = it.gx + 1 + " / span " + w;
          b.style.gridRow = it.gy + 1 + " / span " + h;
          b.style.aspectRatio = "auto";
          invGrid.appendChild(b);
        } else over.push(b);
      }
      let ob = document.getElementById("invOver");
      if (!ob) {
        ob = document.createElement("div");
        ob.id = "invOver";
        invGrid.after(ob);
      }
      ob.innerHTML = "";
      if (over.length) {
        const t2 = document.createElement("div");
        t2.className = "overT";
        t2.textContent = "Hors de la cale (plus de place) : vends, range ou jette ces objets";
        ob.appendChild(t2);
        const g2 = document.createElement("div");
        g2.className = "invgrid";
        g2.style.gridTemplateColumns = "repeat(5,minmax(0,1fr))";
        for (const b of over) g2.appendChild(b);
        ob.appendChild(g2);
      }
      // Fiche de l'objet choisi
      const D = E.detail;
      if (D) {
        const { it, info } = D;
        invDetail.hidden = false;
        document.getElementById("invName").textContent = D.nom;
        document
          .getElementById("invItemThumb")
          .replaceChildren(
            thumbEl(info.kind === "f" ? (g) => drawSpecies(g, 23, 23, 0.8, info.sp, 0) : itemThumb(it.id)),
          );
        renderEffect(document.getElementById("invEffect"), D.effet);
        document.getElementById("invEquipGear").hidden = !D.equiper;
        document.getElementById("invDrop").hidden = !D.jeter;
        renderRazorActions(D.rasoir);
        const iv = document.getElementById("invVal");
        iv.hidden = D.valeur === null;
        if (D.valeur !== null) iv.textContent = D.valeur;
        const sb = document.getElementById("invSell");
        sb.hidden = D.vente === null;
        if (D.vente !== null) sb.textContent = D.vente;
        const lk = document.getElementById("invLock");
        lk.hidden = !D.protegeable;
        lk.textContent = D.proteger;
        const ir = document.getElementById("invRar");
        ir.textContent = D.rarete;
        ir.style.color = D.rareteCouleur;
        document.getElementById("invRotB").hidden = !D.tourner;
        const mb = document.getElementById("invMoveB");
        mb.hidden = !D.deplacable;
        mb.textContent = D.deplacer;
        document.getElementById("invOpen").hidden = !D.ouvrir;
        document.getElementById("invMap").hidden = !D.carte;
        document.getElementById("invBait").hidden = !D.appat;
        document.getElementById("invEat").hidden = !D.manger;
        document.getElementById("invPlant").hidden = !D.planter;
      } else invDetail.hidden = true;
      // Vente
      const sellAll = document.getElementById("invSellAll"),
        note = document.getElementById("invNote");
      sellAll.hidden = E.venteRapide === null;
      if (E.venteRapide !== null) sellAll.textContent = E.venteRapide;
      note.hidden = E.note === null;
      if (E.note !== null) note.textContent = E.note;
    }
    document.getElementById("invBtn").addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (paused || partie.sinking) return;
      audio();
      boatMenu = false;
      touch = null;
      openInv();
    });
    const characterBtn = document.getElementById("characterBtn"),
      characterPanel = document.getElementById("characterPanel");
    const gearStatus = document.getElementById("gearStatus"),
      gearFilterClear = document.getElementById("gearFilterClear");
    let selectedGearSlot = null,
      characterFromBag = false;
    const gearAvatar = document.getElementById("gearAvatar"),
      gearViewName = document.getElementById("gearViewName");
    const portraitViews = ["De face", "Profil droit", "De dos", "Profil gauche"];
    let portraitDirection = 0,
      portraitSwipe = null,
      portraitShineFrame = 0,
      portraitShineLast = 0;
    function rotatePortrait(step) {
      portraitDirection = (portraitDirection + step + portraitViews.length) % portraitViews.length;
      renderGearPortrait();
    }
    function portraitHasAnimatedGear() {
      return partie.outfit.amulet === PEARL_AMULET || !!weaponModel()?.element;
    }
    function animatePortraitShine(now) {
      portraitShineFrame = 0;
      if (characterPanel.hidden || !portraitHasAnimatedGear()) return;
      if (now - portraitShineLast >= 84) {
        portraitShineLast = now;
        renderGearPortrait();
      } else portraitShineFrame = requestAnimationFrame(animatePortraitShine);
    }
    function renderGearPortrait() {
      if (!portraitShineFrame && !characterPanel.hidden && portraitHasAnimatedGear())
        portraitShineFrame = requestAnimationFrame(animatePortraitShine);
      const g = gearAvatar.getContext("2d"),
        label = portraitViews[portraitDirection];
      gearAvatar.setAttribute("aria-label", "Aperçu de ton aventurier · " + label);
      if (gearViewName.textContent !== label) gearViewName.textContent = label;
      g.clearRect(0, 0, gearAvatar.width, gearAvatar.height);
      if (portraitDirection === 0 || portraitDirection === 2) {
        drawWalkingAdventurer(
          g,
          122,
          301,
          portraitDirection === 2 ? -Math.PI / 2 : Math.PI / 2,
          0,
          false,
          8.6,
          true,
        );
        return;
      }
      const mirror = portraitDirection === 3;
      const rodPreview = selectedGearSlot === "rod" && partie.outfit.rod === CURRENT_ROD;
      const x = rodPreview ? (mirror ? 146 : 98) : 122;
      if (rodPreview)
        drawAdventurerProfile(
          g,
          x,
          301,
          mirror ? Math.PI : 0,
          0,
          8.6,
          "rod",
          0,
          0,
          0,
          Infinity,
          false,
          true,
          true,
        );
      else drawWalkingAdventurer(g, x, 301, mirror ? Math.PI : 0, 0, false, 8.6, true);
      if (rodPreview) {
        const facing = mirror ? -1 : 1;
        drawRodShaft(g, x + 35 * facing, 215, x + 57 * facing, 154, x + 104 * facing, 137, true);
      }
    }
    document.getElementById("gearRotateLeft").addEventListener("click", () => rotatePortrait(-1));
    document.getElementById("gearRotateRight").addEventListener("click", () => rotatePortrait(1));
    gearAvatar.addEventListener("pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      portraitSwipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
      gearAvatar.setPointerCapture(e.pointerId);
    });
    gearAvatar.addEventListener("pointerup", (e) => {
      if (e.pointerId !== portraitSwipe?.id) return;
      const dx = e.clientX - portraitSwipe.x,
        dy = e.clientY - portraitSwipe.y;
      portraitSwipe = null;
      if (Math.abs(dx) >= 18 && Math.abs(dx) > Math.abs(dy) * 1.25) rotatePortrait(dx < 0 ? 1 : -1);
    });
    const cancelPortraitSwipe = (e) => {
      if (e.pointerId === portraitSwipe?.id) portraitSwipe = null;
    };
    gearAvatar.addEventListener("pointercancel", cancelPortraitSwipe);
    gearAvatar.addEventListener("lostpointercapture", cancelPortraitSwipe);
    document.getElementById("invDetailClose").addEventListener("click", () => {
      invSel = -1;
      invMove = false;
      renderInv();
    });
    function openCharacter(slot = null, fromBag = false) {
      endTreePlanting();
      boatMenu = false;
      touch = null;
      selectedGearSlot = slot;
      characterFromBag = fromBag;
      portraitDirection = 0;
      portraitSwipe = null;
      invEl.hidden = true;
      characterPanel.hidden = false;
      paused = true;
      gearStatus.textContent = "";
      originCustomize.hidden = partie.originCustomUsed;
      document.getElementById("characterTitle").textContent = partie.originLook?.name || "Personnage";
      characterPanel.querySelector(".characterContents").scrollTop = 0;
      renderCharacter();
      document.getElementById("characterClose").focus();
    }
    function closeCharacter() {
      characterPanel.hidden = true;
      if (characterFromBag) {
        openInv();
        document.getElementById("invClose").focus();
      } else {
        paused = false;
        characterBtn.focus();
      }
      characterFromBag = false;
    }
    characterBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    characterBtn.addEventListener("click", () => {
      if (!paused && !partie.sinking) {
        audio();
        openCharacter();
      }
    });
    characterPanel.addEventListener("pointerdown", (e) => e.stopPropagation());
    characterPanel.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeCharacter();
      }
    });
    document.getElementById("characterClose").addEventListener("click", closeCharacter);
    gearFilterClear.addEventListener("click", () => {
      selectedGearSlot = null;
      gearStatus.textContent = "";
      renderCharacter();
    });
    document.getElementById("invEquipGear").addEventListener("click", () => {
      const gear = MAGIC_GEAR[partie.inventory[invSel]?.id];
      if (!gear) return;
      const slot =
        gear.slot === "ring" ? (partie.outfit.ring1 && !partie.outfit.ring2 ? "ring2" : "ring1") : gear.slot;
      openCharacter(slot, true);
    });
    function renderRazorActions(show) {
      const box = document.getElementById("invGroom");
      box.hidden = !show;
      box.replaceChildren();
      if (!show) return;
      const after = (fn) => () => {
        if (fn()) renderInv();
      };
      box.append(
        shopBtn(
          "Tailler la barbe",
          beardStage() > 2,
          after(() => groomBeard(true)),
        ),
        shopBtn(
          "Raser la barbe",
          beardStage() > 0,
          after(() => groomBeard(false)),
        ),
        shopBtn(
          "Couper les cheveux",
          hairStage() > 1,
          after(() => groomHair(false)),
        ),
        shopBtn(
          "Raser les cheveux",
          hairStage() > 0,
          after(() => groomHair(true)),
        ),
      );
    }
    function changeGear(slot, id) {
      if (!GEAR_SLOTS.some(([k]) => k === slot) || partie.outfit[slot] === id) return false;
      if (slot === "weapon" || slot === "utility") {
        if (id && (!fieldGearAvailable(id) || FIELD_GEAR[id]?.slot !== slot)) return false;
        partie.outfit[slot] = id;
        if (slot === "weapon") {
          shoreMusket = null;
          mine.musket = null;
          turretAimK = 0;
          rifleShotAt = -Infinity;
          BURST.n = 0;
        }
        saveGame();
        return true;
      }
      const base = id === "base:" + slot && !!BASE_GEAR[slot],
        old = partie.outfit[slot];
      if (id && !base) {
        const type = slot.startsWith("ring") ? "ring" : slot;
        if (FIELD_GEAR[id]?.bossGear) {
          if (FIELD_GEAR[id].slot !== type || !fieldGearAvailable(id)) return false;
        } else if (MAGIC_GEAR[id]?.slot !== type || Object.values(partie.outfit).includes(id)) return false;
        else if (partie.inventory.some((it) => it.id === id && it.n > 0)) removeRes(id, 1);
        else if (betaGearAvailable()) betaLoanedGear.add(id);
        else return false;
      }
      if (MAGIC_GEAR[old] && !betaLoanedGear.delete(old)) {
        if (spaceFor(old, 1)) addRes(old, 1);
        else invPush({ id: old, n: 1 }); // Le sac affiche déjà les objets hors grille.
      }
      setOutfit({ ...partie.outfit, [slot]: id });
      saveGame();
      return true;
    }
    function renderCharacter() {
      const left = document.getElementById("gearLeft"),
        right = document.getElementById("gearRight"),
        body = document.getElementById("gearDetails"),
        status = document.getElementById("gearStatus");
      left.replaceChildren();
      right.replaceChildren();
      body.replaceChildren();
      const testing = betaGearAvailable();
      document.getElementById("betaGearHint").hidden = !testing;
      renderGearPortrait();
      const columns = [
        [
          left,
          [
            ["head", "Coiffe"],
            ["amulet", "Amulette"],
            ["ring1", "Anneau gauche"],
            ["pants", "Pantalon"],
            ["weapon", "Arme"],
            ["rod", "Canne"],
          ],
        ],
        [
          right,
          [
            ["shirt", "Chemise"],
            ["ring2", "Anneau droit"],
            ["shoes", "Chaussures"],
            ["utility", "Accessoire"],
            ["cape", "Cape"],
            ["float", "Flotteur"],
          ],
        ],
      ];
      for (const [column, slots] of columns) {
        for (const [slot, shortLabel] of slots) {
          const label = GEAR_SLOTS.find(([key]) => key === slot)[1];
          const item = equippedItem(slot),
            button = document.createElement("button");
          button.type = "button";
          button.className = "gearSlot";
          button.dataset.slot = slot;
          button.dataset.empty = String(!item && slot !== "rod");
          button.setAttribute(
            "aria-label",
            label + " · " + (item?.name || (slot === "rod" ? FISHING_RODS[currentRodIndex()].name : "Vide")),
          );
          button.setAttribute("aria-pressed", String(selectedGearSlot === slot));
          const name = document.createElement("span");
          name.textContent = shortLabel;
          button.append(gearSlotIcon(slot, item), name);
          button.addEventListener("click", () => {
            selectedGearSlot = slot;
            status.textContent = "";
            renderCharacter();
            column.querySelector('[data-slot="' + slot + '"]').focus({ preventScroll: true });
          });
          column.append(button);
        }
      }
      const slot = selectedGearSlot;
      const heading = document.getElementById("gearFilterTitle");
      heading.textContent = slot ? GEAR_SLOTS.find(([key]) => key === slot)[1] : "Équipement";
      gearFilterClear.hidden = !slot;
      const type = slot?.startsWith("ring") ? "ring" : slot;
      const apply = (target, next) => {
        if (!changeGear(target, next)) return;
        renderCharacter();
        status.textContent = next ? equippedItem(target).name + " équipé." : "Objet retiré.";
      };
      if (!slot) {
        const names = FISHING_SET.filter(equippedRelic).map((id) => MAGIC_GEAR[id].name);
        if (names.length) {
          const set = document.createElement("p");
          set.className = "invcount";
          set.textContent = "Tenue de pêche · " + names.length + " / " + FISHING_SET.length;
          if (hasFishingSet()) set.textContent += " · Un lancer précis donne plus d’avance au ferrage.";
          body.append(set);
        }
      }
      const equipped = slot ? [slot] : GEAR_SLOTS.map(([key]) => key);
      for (const key of equipped) {
        const item = equippedItem(key);
        if (!item) continue;
        body.append(
          shopRow(
            item.name,
            gearEffect(item, partie.outfit[key]),
            shopBtn("Retirer", true, () => apply(key, null), "soft dark"),
            "Équipé",
            gearThumb(item),
          ),
        );
      }
      for (const [key, item] of Object.entries(BASE_GEAR)) {
        if (partie.outfit[key] === "base:" + key || (slot && key !== slot)) continue;
        body.append(
          shopRow(
            item.name,
            "Tenue de base",
            shopBtn("Équiper", true, () => apply(key, "base:" + key)),
            "Disponible",
            gearThumb(item),
          ),
        );
      }
      for (const id of testing ? Object.keys(FIELD_GEAR) : partie.fieldGearOwned) {
        const item = FIELD_GEAR[id];
        if ((slot && slot !== item.slot) || partie.outfit[item.slot] === id) continue;
        body.append(
          shopRow(
            item.name,
            gearEffect(item, id),
            shopBtn("Équiper", true, () => apply(item.slot, id)),
            partie.fieldGearOwned.has(id) ? "Disponible" : "Essai bêta",
            gearThumb(item),
          ),
        );
      }
      if (!testing && (slot === "weapon" || slot === "utility")) {
        body.append(
          shopRow("À l’établi", "Fabrique les autres modèles et accessoires dans Mon île → Fabriquer."),
        );
        return;
      }
      if (slot === "rod" && testing) {
        FISHING_RODS.forEach((rod, index) => {
          const active = !partie.outfit.rod && currentRodIndex() === index;
          const action = active
            ? null
            : shopBtn("Équiper", true, () => {
                partie.betaRodChoice = index;
                if (partie.outfit.rod) changeGear("rod", null);
                else saveGame();
                renderCharacter();
                status.textContent = rod.name + " équipée.";
              });
          body.append(
            shopRow(rod.name, rodEffect(index), action, active ? "Active" : "Essai bêta", rodThumb(index)),
          );
        });
      } else if (slot === "rod" && !partie.outfit.rod) {
        const index = currentRodIndex();
        body.append(shopRow(FISHING_RODS[index].name, rodEffect(index), null, "Active", rodThumb(index)));
      }
      const inventoryGear = new Set(
        partie.inventory.filter((it) => it.n > 0 && MAGIC_GEAR[it.id]).map((it) => it.id),
      );
      const choices = (testing ? Object.keys(MAGIC_GEAR) : [...inventoryGear]).filter(
        (id) => (!type || MAGIC_GEAR[id].slot === type) && !Object.values(partie.outfit).includes(id),
      );
      for (const id of choices) {
        const item = MAGIC_GEAR[id];
        let action;
        if (item.slot === "ring" && !slot) {
          action = document.createElement("span");
          action.className = "ringActions";
          for (const [side, key] of [
            ["Gauche", "ring1"],
            ["Droite", "ring2"],
          ]) {
            const btn = shopBtn(side, true, () => apply(key, id));
            btn.setAttribute("aria-label", "Équiper " + item.name + " · anneau " + side.toLowerCase());
            action.append(btn);
          }
        } else action = shopBtn("Équiper", true, () => apply(slot || item.slot, id));
        body.append(
          shopRow(
            item.name,
            gearEffect(item, id),
            action,
            inventoryGear.has(id) ? "Dans le sac" : "Essai bêta",
            gearThumb(item),
          ),
        );
      }
      if (!body.children.length || (!testing && slot && !choices.length && !BASE_GEAR[slot])) {
        const p = document.createElement("p");
        p.textContent = "Aucun autre objet compatible dans ton sac.";
        body.append(p);
      }
    }

    function openInv() {
      endTreePlanting();
      invMove = false;
      invSel = -1;
      invAsk.hidden = true;
      invEl.hidden = false;
      renderInv();
      paused = true;
      touch = null;
    }
    document.getElementById("invClose").addEventListener("click", () => {
      invEl.hidden = true;
      paused = false;
    });
    // Les carnets s'ouvrent depuis le sac
    for (const id of ["seaJournalBtn", "logBtn", "bestBtn", "letBtn"])
      document.getElementById(id).addEventListener(
        "click",
        () => {
          if (!invEl.hidden) {
            invEl.hidden = true;
            paused = false;
          }
        },
        true,
      );
    document.getElementById("invDrop").addEventListener("click", () => {
      const it = partie.inventory[invSel];
      if (!it || MAGIC_GEAR[it.id]?.relic) return;
      const info = itemInfo(it.id);
      document.getElementById("invAskTxt").textContent =
        it.n > 1 ? `Jeter les ${it.n} « ${info.name} » ?` : `Jeter « ${info.name} » ?`;
      invDetail.hidden = true;
      invAsk.hidden = false;
    });
    document.getElementById("invOpen").addEventListener("click", () => {
      const it = partie.inventory[invSel];
      if (!it || it.id[0] !== "c") return;
      const r = +it.id[1];
      if (!partie.ownedAccessories.chance && Math.random() < 0.15 + r * 0.08)
        setTimeout(() => grantAcc("chance"), 900);
      const g = Math.round(CHEST_LOOT.gold[r] * (0.8 + Math.random() * 0.4)),
        fe = CHEST_LOOT.fer[r],
        pe = CHEST_LOOT.perle[r];
      it.n--;
      const keep = it.n > 0;
      if (!keep) partie.inventory.splice(invSel, 1);
      if (!spaceFor("r:fer", fe) || (pe && !spaceFor("r:perle", pe))) {
        if (keep) it.n++;
        else partie.inventory.splice(invSel, 0, it);
        it.n = Math.max(it.n, 1);
        sayFull();
        renderInv();
        return;
      }
      partie.gold += g;
      showGold();
      addRes("r:fer", fe);
      if (pe) addRes("r:perle", pe);
      sellCoins();
      dailyProg("chest", 1);
      const gear = findMagicGear();
      saveGame();
      document.getElementById("invCount").textContent =
        "Coffre ouvert : " +
        g +
        " or, " +
        fe +
        " fer" +
        (pe ? ", " + pe + " perle" + (pe > 1 ? "s" : "") : "") +
        (gear ? " · " + gear : "");
      invSel = -1;
      setTimeout(renderInv, 1600);
    });
    document.getElementById("invSell").addEventListener("click", () => {
      if (!sellHere()) return;
      const it = partie.inventory[invSel];
      if (!it) return;
      if (it.id[0] === "f") sellAt(invSel);
      else if (SELLP[it.id]) {
        const g = Math.floor(it.n * priceOf(it.id));
        partie.inventory.splice(invSel, 1);
        partie.gold += g;
      }
      invSel = -1;
      sellCoins();
      showGold();
      saveGame();
      renderInv();
    });
    document.getElementById("invSellAll").addEventListener("click", () => {
      quickSell();
      invSel = -1;
      renderInv();
    });
    document.getElementById("invLock").addEventListener("click", () => {
      const it = partie.inventory[invSel];
      if (!it) return;
      toggleLock(it.id[0] === "f" ? "fish" : it.id);
      renderInv();
    });
    document.getElementById("invNo").addEventListener("click", () => {
      invAsk.hidden = true;
      renderInv();
    });
    document.getElementById("invYes").addEventListener("click", () => {
      if (partie.inventory[invSel]) {
        if (partie.inventory[invSel].id === "m:carte") partie.tmap = null;
        partie.inventory.splice(invSel, 1);
      }
      invSel = -1;
      invAsk.hidden = true;
      renderInv();
    });
    invEl.addEventListener("pointerdown", (e) => e.stopPropagation());

    // Ce que cette partie montre au reste du jeu
    return {
      INVENTORY_LIMITS,
      spOf,
      itemInfo,
      addFish,
      fishPrice,
      showGold,
      playShanty,
      stopShanty,
      crew,
      updateCrew,
      crewHold,
      drawCrew,
      DOCK_ZONE,
      drawDockZone,
      docked,
      sellCoins,
      addItem,
      holdFull,

      addArrowLight,
      combatTint,
      syncFieldAttack,
      arcStrike,
      drawArcStrikes,
      impactElement,
      drawElementStatus,
      elementalMobility,
      burnDamage,
      MINE_BLADE_REWARDS,
      restoreBladeRewards,
      grantBlade,
      MINE_GEAR_REWARDS,
      restoreMineGear,
      grantMineGear,

      wearDeckBlade,
      deckBladeStatus,
      restoreFieldGear,
      weaponModel,
      landCombatModel,
      weaponCanShoot,
      spendWeaponAmmo,
      fieldGearThumb,
      drawFieldAccessory,
      equippedItem,
      CAPTAIN_RING,
      MANGROVE_BOOTS,
      WATCH_BROOCH,
      CURRENT_ROD,
      CORK_FLOAT,
      FISH_BOOTS,
      FISH_HAT,
      FISH_CAPE,
      PEARL_AMULET,
      FISHING_SET,
      MAGIC_GEAR,
      foundRelics,
      equippedRelic,
      discoverRelic,
      grantLegendaryRod,
      restoreRelics,
      setOutfit,
      RES_STACK,
      cargoSlots,
      baseShape,
      packInv,
      invRoom,
      invStacksFit,
      invPush,
      cellsUsed,
      invRepack,
      invRotate,

      SELL_ORDER,
      FIRE,
      COOKED_DISHES,
      buffs,
      oven,
      OVEN_COST,
      PIER,
      PIER_COST,
      RAGOUT,
      resCount,
      addRes,
      spaceFor,
      removeRes,
      floatTxt,
      popText,
      LOOTFLY,
      lootRes,
      flyLoot,
      bagBump,
      firstGot,
      drawFirstStars,
      iconShape,
      iconOval,
      drawResIcon,
      sayFull,
      drawChestIcon,
      playerEffect,
      itemEffect,
      renderEffect,
      gearEffect,
      invEl,
      darker,
      drawToolGlyph,
      renderInv,
      sacEtat,
      characterPanel,
      openCharacter,
      renderCharacter,
      openInv,
    };
  })();
});