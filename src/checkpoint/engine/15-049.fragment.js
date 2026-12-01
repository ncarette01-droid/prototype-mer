

function impactElement(target, element, damage, small){return merImpactElement(target, element, damage, small, gameTime);}
    function drawElementStatus(c, target, x, y, radius) {
      const ice = target.chillUntil - gameTime,
        fire = target.burnUntil - gameTime,
        spark = target.sparkUntil - gameTime;
      if (!(ice > 0 || fire > 0 || spark > 0)) return;
      const size = Math.max(5, Math.min(28, radius));
      c.save();
      c.translate(x, y);
      c.scale(size / 10, size / 10);
      if (ice > 0) {
        c.globalAlpha = Math.min(0.84, ice * 3.5);
        c.fillStyle = "#9bddf138";
        c.beginPath();
        c.ellipse(0, -2, 10, 6, -0.15, 0, Math.PI * 2);
        c.fill();
        for (const [dx, dy, angle] of [
          [-7, 1, -0.42],
          [1, -6, 0.15],
          [7, -1, 0.48],
        ]) {
          c.save();
          c.translate(dx, dy);
          c.rotate(angle);
          iconShape(
            c,
            [
              [-2.4, 2],
              [-3, -1.4],
              [0, -5.5],
              [2.7, -2],
              [2.5, 1.8],
              [0, 3],
            ],
            "#79c9ec",
            "#365e89",
          );
          iconShape(
            c,
            [
              [0, -5.5],
              [2.7, -2],
              [2.5, 1.8],
              [-0.2, 1.2],
            ],
            "#d9f8ff",
          );
          if (ice < 0.4)
            adventurerLine(c, "#effcff", 0.65, () => {
              c.moveTo(0, -4.5);
              c.lineTo(-1.1, -1.4);
              c.lineTo(0.8, 0.4);
              c.lineTo(-0.4, 2.7);
            });
          c.restore();
        }
      }
      if (fire > 0) {
        c.globalAlpha = Math.min(0.9, fire * 3.8);
        for (const [dx, dy, phase] of [
          [-7, 2, 0],
          [2, -3, 2.3],
          [8, 2, 4.5],
        ]) {
          const rise = 5.5 + Math.sin(gameTime * 14 + phase) * 1.5;
          c.save();
          c.translate(dx, dy);
          c.fillStyle = "#f2693b";
          c.beginPath();
          c.moveTo(-2.8, 0);
          c.quadraticCurveTo(-3.8, -2.6, -0.2, -rise);
          c.quadraticCurveTo(-0.5, -rise * 0.56, 2.1, -rise * 0.63);
          c.quadraticCurveTo(4.1, 0.5, 0, 1);
          c.closePath();
          c.fill();
          c.fillStyle = "#ffd383";
          c.beginPath();
          c.ellipse(0.25, -1.2, 1.25, 2, 0.18, 0, Math.PI * 2);
          c.fill();
          const lift = (gameTime * 3 + phase) % 1;
          c.fillStyle = "#ffb873";
          c.fillRect(-1 + lift * 3, -rise - lift * 4, 0.85, 0.85);
          c.restore();
        }
      }
      if (spark > 0) {
        c.globalAlpha = Math.min(1, spark * 6);
        adventurerLine(c, "#e8d9ff", 1.3, () => {
          c.moveTo(-11, 0);
          c.lineTo(-7, -4);
          c.lineTo(-8, -0.5);
          c.lineTo(-4, -2);
          c.moveTo(4, -7);
          c.lineTo(8, -4);
          c.lineTo(7, -7);
          c.lineTo(11, -4);
        });
      }
      c.restore();
    }
    function elementalMobility(target){return merElementalMobility(target, gameTime);}
    function burnDamage(target, dt){return merBurnDamage(target, dt, gameTime);}
    const MINE_BLADE_REWARDS = { cristal: "frostBlade", lave: "emberBlade", crypte: "roiBlade" };
    function restoreBladeRewards(mineVictories, seaVictories) {
      for (const [mine, blade] of Object.entries(MINE_BLADE_REWARDS)) {
        if (mineVictories?.[mine] === true) partie.fieldGearOwned.add(blade);
      }
      if (SEA_MONSTER_TYPES.some((monster, id) => monster.ghostShip && Number(seaVictories?.[id]) > 0))
        partie.fieldGearOwned.add("stormBlade");
    }
    function grantBlade(id) {
      if (partie.fieldGearOwned.has(id)) return false;
      partie.fieldGearOwned.add(id);
      victory(FIELD_GEAR[id].name.toUpperCase(), "Nouvelle arme · onglet Personnage");
      saveGame();
      return true;
    }
    const MINE_GEAR_REWARDS = {
      champi: "sporeMask",
      cristal: "geodeGreaves",
      lave: "basaltBoots",
      ruines: "lastBreath",
    };
    function restoreMineGear(victories) {
      for (const [mine, id] of Object.entries(MINE_GEAR_REWARDS)) {
        if (victories?.[mine] === true) partie.fieldGearOwned.add(id);
      }
    }
    function grantMineGear(id) {
      if (!id || partie.fieldGearOwned.has(id)) return;
      partie.fieldGearOwned.add(id);
      victory(FIELD_GEAR[id].name.toUpperCase(), "Nouvel équipement · onglet Personnage");
      saveGame();
    }

    function wearDeckBlade() {
      if (partie.deckBladeWear <= 0) return;
      partie.deckBladeWear--;
      if (partie.deckBladeWear === 0) {
        const actor = foot.on ? foot : boat;
        popText(actor.x, actor.y - 24, "Lame de matelot à réparer", "255,191,137");
      }
    }
    function deckBladeStatus() {
      return partie.deckBladeWear > 0
        ? partie.deckBladeWear + " / " + DECK_BLADE_CAPACITY + " coups restants"
        : "À réparer à l’établi";
    }
    function fieldGearAvailable(id) {
      return partie.fieldGearOwned.has(id) || (betaGearAvailable() && Object.hasOwn(FIELD_GEAR, id));
    }
    function restoreFieldGear(saved, legacy = false) {
      partie.fieldGearOwned = new Set(legacy ? ["drifter"] : []);
      if (Array.isArray(saved))
        for (const id of Object.keys(FIELD_GEAR)) if (saved.includes(id)) partie.fieldGearOwned.add(id);
    }
    function weaponModel() {
      return FIELD_GEAR[partie.outfit.weapon] || null;
    }
    const TOOL_COMBAT = {
      axe: { tool: "axe", blade: true, range: 29, damage: 0.48, reload: 1.3 },
      pick: { tool: "pick", blade: true, range: 27, damage: 0.34, reload: 1.45 },
      shovel: { tool: "shovel", blade: true, range: 26, damage: 0.25, reload: 1.55 },
    };
    function landCombatModel() {
      const model = weaponModel();
      if (model && !(model === FIELD_GEAR.deckBlade && partie.deckBladeWear === 0)) return model;
      return Object.values(TOOL_COMBAT).find((tool) => toolUsable(tool.tool)) || null;
    }
    function weaponCanShoot(model) {
      return (
        !!model &&
        (model.tool
          ? toolUsable(model.tool)
          : model === FIELD_GEAR.deckBlade
            ? partie.deckBladeWear > 0
            : !model.bow || freePurchases() || arrowCount() > 0)
      );
    }
    function spendWeaponAmmo(model) {
      if (!weaponCanShoot(model)) return false;
      if (model.tool) {
        wearTool(model.tool);
        return true;
      }
      // arc : une flèche sur deux se récupère
      if (model.bow && !freePurchases() && Math.random() >= 0.5) invTake(partie.selectedArrow, 1);
      return true;
    }
    function fieldGearThumb(item, id) {
      return (c) => {
        c.save();
        c.translate(22, 24);
        if (item.slot === "weapon") {
          const size = item.length > 45 ? 0.64 : 0.73;
          if (item.blade) {
            c.rotate(-0.65);
            c.scale(0.9, 0.9);
            c.translate(-12, 0);
            drawBlade(c, item);
          } else if (item.bow) {
            c.rotate(0.37);
            c.scale(2.25, 2.25);
            drawBow(c);
          } else {
            c.rotate(-0.53);
            c.scale(size, size);
            c.translate(-(item.length - 10) / 2, 0);
            drawCorsairMusket(c, item);
          }
        } else if (item.bossGear) {
          const shapes = {
            shirt: [
              [-14, -11],
              [-7, -15],
              [7, -15],
              [14, -11],
              [10, 3],
              [9, 13],
              [-9, 13],
              [-10, 3],
            ],
            head: [
              [-13, -7],
              [-5, -13],
              [6, -13],
              [13, -7],
              [8, 7],
              [0, 13],
              [-8, 7],
            ],
            pants: [
              [-10, -13],
              [10, -13],
              [13, 13],
              [2, 13],
              [0, -1],
              [-2, 13],
              [-13, 13],
            ],
            shoes: [
              [-12, -13],
              [3, -13],
              [4, 3],
              [14, 6],
              [14, 13],
              [-12, 13],
            ],
            amulet: [
              [0, -14],
              [10, -5],
              [7, 7],
              [0, 14],
              [-7, 7],
              [-10, -5],
            ],
          };
          iconShape(c, shapes[item.slot], item.color, "#423944");
          iconShape(
            c,
            [
              [-5, -4],
              [0, -9],
              [6, -4],
              [2, 5],
              [-3, 4],
            ],
            "#e4cf9c",
            "#665463",
          );
        } else {
          c.scale(3.5, 3.5);
          drawFieldAccessory(c, id);
        }
        c.restore();
      };
    }
    function drawFieldAccessory(c, id) {
      c.save();
      if (id === "beltLamp") {
        iconShape(
          c,
          [
            [-2.9, -2],
            [2.5, -2],
            [3, 3],
            [-2.9, 3],
          ],
          "#f3ca76",
          "#664b36",
        );
        c.strokeStyle = "#705238";
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(-2.7, -2);
        c.lineTo(0, -4);
        c.lineTo(2.6, -2);
        c.moveTo(0, -1.5);
        c.lineTo(0, 3);
        c.stroke();
      } else if (id === "baitPouch") {
        iconShape(
          c,
          [
            [-2.8, -2.3],
            [2.9, -2.3],
            [3, 2.8],
            [1.2, 4],
            [-2.1, 3.6],
          ],
          "#a66d45",
          "#594134",
        );
        iconShape(
          c,
          [
            [-2.8, -2.6],
            [2.9, -2.6],
            [1.7, 0.1],
            [-1.8, 0.1],
          ],
          "#cf9560",
          "#684b36",
        );
        iconOval(c, 0, 0.2, 0.47, 0.47, "#e2bc72");
      } else if (id === "spyglass") {
        c.rotate(-0.56);
        iconShape(
          c,
          [
            [-4, -1.3],
            [1, -1.3],
            [1, -1.8],
            [4, -1.8],
            [4, 1.8],
            [1, 1.8],
            [1, 1.3],
            [-4, 1.3],
          ],
          "#b28b54",
          "#5b4738",
        );
        c.fillStyle = "#91c3cb";
        c.fillRect(3, -1.35, 1, 2.7);
        c.fillStyle = "#665042";
        c.fillRect(-3.4, -0.95, 3.6, 1.9);
      }
      c.restore();
    }
    function equippedItem(slot) {
      const id = partie.outfit[slot];
      return id === "base:" + slot ? BASE_GEAR[slot] : FIELD_GEAR[id] || MAGIC_GEAR[id];
    }
    function gearThumb(item) {
      const id = Object.keys(FIELD_GEAR).find((key) => FIELD_GEAR[key] === item);
      if (id) return fieldGearThumb(item, id);
      if (item.slot === "weapon") return fieldGearThumb(FIELD_GEAR.drifter, "drifter");
      if (item.slot === "utility") return fieldGearThumb(FIELD_GEAR.beltLamp, "beltLamp");
      return (c) => {
        c.save();
        c.translate(23, 23);
        c.scale(1.35, 1.35);
        drawGearIcon(c, item);
        c.restore();
      };
    }
    const CAPTAIN_RING = "r:anneau-capitaine",
      MANGROVE_BOOTS = "r:bottes-paletuvier",
      WATCH_BROOCH = "r:broche-veilleur";
    const CURRENT_ROD = "r:canne-courants",
      CORK_FLOAT = "r:flotteur-grave",
      FISH_BOOTS = "r:bottes-peche";
    const FISH_HAT = "r:chapeau-pecheur",
      FISH_CAPE = "r:cape-quart",
      PEARL_AMULET = "r:amulette-nacre";
    const FISHING_SET = [
      CAPTAIN_RING,
      CURRENT_ROD,
      CORK_FLOAT,
      FISH_BOOTS,
      FISH_HAT,
      FISH_CAPE,
      PEARL_AMULET,
    ];
    