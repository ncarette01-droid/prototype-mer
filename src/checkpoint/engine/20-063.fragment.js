          c.lineTo(1.57, -2.05);
          c.quadraticCurveTo(toe, -1.65, toe, 0.03);
          c.quadraticCurveTo(toe - 0.3, 0.64, 1, 0.65);
          c.lineTo(-1.9, 0.47);
          c.lineTo(-1.69, -2.3);
        },
        ink,
      );
      adventurerLine(c, mangrove ? "#abb078" : "#b88859", 0.95, () => {
        c.moveTo(-1.6, top + 0.55);
        c.quadraticCurveTo(0, top + 0.97, 1.5, top + 0.42);
      });
      adventurerLine(c, "#50392d", 0.72, () => {
        c.moveTo(-1.72, 0.29);
        c.quadraticCurveTo(0.5, 0.6, toe - 0.24, 0.26);
      });
      adventurerLine(c, mangrove ? "#a7af83" : "#bb956b", 0.34, () => {
        c.moveTo(-1.23, top + 1.15);
        c.lineTo(-1.26, -1.12);
        c.quadraticCurveTo(0.2, -0.91, toe - 0.28, -0.68);
      });
      if (mangrove)
        adventurerLine(c, "#9ba26c", 0.53, () => {
          c.moveTo(-1.12, -5);
          c.lineTo(1.15, -3.65);
          c.moveTo(1, -4.95);
          c.lineTo(-1.1, -3.7);
        });
      iconShape(
        c,
        [
          [0.1, -3.12],
          [1.13, -3.12],
          [1.18, -2.22],
          [0.1, -2.22],
        ],
        "#c2a16d",
        ink,
      );
      c.restore();
    }
    function drawPearlShell(c, x, y, size, shine = 0) {
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      const pearl = c.createLinearGradient(-0.9, -0.8, 1.15, 1.75);
      pearl.addColorStop(0, "#fff0d8");
      pearl.addColorStop(0.52, "#e5c4c4");
      pearl.addColorStop(1, "#b38da4");
      adventurerForm(
        c,
        pearl,
        () => {
          c.moveTo(-0.3, 1.28);
          c.quadraticCurveTo(-2, 0, -1.38, -0.85);
          c.quadraticCurveTo(-1.12, -1.5, -0.45, -1.12);
          c.quadraticCurveTo(0, -1.8, 0.48, -1.13);
          c.quadraticCurveTo(1.18, -1.52, 1.47, -0.8);
          c.quadraticCurveTo(2, 0, 0.34, 1.3);
        },
        "#74596a",
      );
      for (const edge of [-1, 0, 1])
        adventurerLine(c, "#f7dfd2", 0.3, () => {
          c.moveTo(0, 0.93);
          c.quadraticCurveTo(edge * 0.4, -0.04, edge * 1.04, -0.85);
        });
      if (shine > 0) {
        const sweep = (performance.now() % 2450) / 2450;
        prestigeGlint(c, -0.83 + sweep * 1.67, -0.55 + sweep * 0.48, 2.6, "255,211,119", shine);
      }
      c.restore();
    }
    function drawWornRing(c, ring, x, y, tilt = 0) {
      c.save();
      c.translate(x, y);
      c.rotate(tilt);
      iconOval(c, 0, 0, 0.93, 0.51, "#cead67", 0, "#725239");
      adventurerLine(c, "#f7d890", 0.21, () => {
        c.moveTo(-0.56, 0.12);
        c.quadraticCurveTo(0, 0.47, 0.59, 0.09);
      });
      if (ring === MAGIC_GEAR[CAPTAIN_RING]) {
        iconShape(
          c,
          [
            [-0.65, -0.63],
            [0.51, -0.7],
            [0.76, -0.18],
            [0.42, 0.17],
            [-0.55, 0.13],
          ],
          "#50a39e",
          "#4d6659",
        );
        const age = fish.mode === "reel" ? (fish.sv?.t ?? 0) - (fish.sv?.ringFlashAt ?? -Infinity) : Infinity;
        prestigeGlint(c, 0.18, -0.43, 3, "131,246,197", Math.max(0, 1 - age / 0.46));
      } else iconOval(c, 0, -0.2, 0.5, 0.27, ring.color);
      c.restore();
    }
    function drawWornAmulet(c, amulet, x, y, side, portrait) {
      adventurerLine(c, "#af8751", 0.72, () => {
        c.moveTo(x - (side ? 2 : 2.4), y - 4.1);
        c.quadraticCurveTo(x - 1.4, y - 1.9, x, y - 1.25);
        c.quadraticCurveTo(x + (side ? 2.1 : 1.8), y - 1.65, x + (side ? 1.75 : 2.4), y - 4);
      });
      if (amulet === MAGIC_GEAR[PEARL_AMULET]) {
        const age = gameTime - (fish.pearlFlashAt ?? -Infinity);
        drawPearlShell(c, x, y, side ? 0.78 : 1, portrait ? 0.29 : Math.max(0, 1 - age / 1.25));
      } else if (amulet === MAGIC_GEAR[WATCH_BROOCH]) {
        iconShape(
          c,
          [
            [x, y - 1.35],
            [x + 1.2, y],
            [x, y + 1.5],
            [x - 1.2, y],
          ],
          "#73a9b7",
          "#a7834e",
        );
        iconOval(c, x, y, 0.37, 0.45, "#e2dbc0");
      } else iconOval(c, x, y, 0.94, 1.12, amulet.color, 0, "#745537");
    }
    function drawCarvedFloat(c, x, y, r, dunk) {
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(gameTime * 4) * 0.12 + dunk * 0.3);
      c.scale(r / 6, r / 6);
      adventurerForm(
        c,
        "#b7804c",
        () => {
          c.moveTo(-3, -5.35);
          c.quadraticCurveTo(0, -6.45, 3.1, -5.15);
          c.bezierCurveTo(5.6, -3.5, 5.3, 4, 1.7, 5.7);
          c.quadraticCurveTo(0, 6.4, -1.6, 5.6);
          c.bezierCurveTo(-5.1, 4.15, -5.8, -3.25, -3, -5.35);
        },
        "#614334",
      );
      adventurerForm(
        c,
        "#d6a36b",
        () => {
          c.moveTo(-2.8, -4.4);
          c.quadraticCurveTo(-0.45, -5.72, 0.9, -4.65);
          c.quadraticCurveTo(-1.2, -2.8, -2.05, 1.2);
          c.quadraticCurveTo(-4.2, -0.8, -2.8, -4.4);
        },
        null,
      );
      adventurerLine(c, "#3d817b", 1.5, () => {
        c.moveTo(-4.8, 0.38);
        c.quadraticCurveTo(0, 2.15, 4.7, 0.42);
      });
      adventurerLine(c, "#5c4837", 1, () => {
        c.moveTo(0, -5.55);
        c.lineTo(0.5, -8.25);
        c.moveTo(-1.4, -2.93);
        c.lineTo(0.14, -1.48);
        c.lineTo(1.65, -2.96);
      });
      c.restore();
    }
    function drawRodShaft(c, x, y, cx, cy, tx, ty, rare, charge = 0) {
      c.save();
      c.lineCap = "round";
      const path = () => {
        c.moveTo(x, y);
        c.quadraticCurveTo(cx, cy, tx, ty);
      };
      adventurerLine(c, "#392d26", rare ? 3.35 : 2.55, path);
      adventurerLine(c, rare ? "#9d714c" : "#c9a86a", rare ? 1.8 : 1.25, path);
      if (rare) {
        const pos = (p) => ({
          x: (1 - p) ** 2 * x + 2 * (1 - p) * p * cx + p * p * tx,
          y: (1 - p) ** 2 * y + 2 * (1 - p) * p * cy + p * p * ty,
        });
        for (const p of [0.31, 0.6, 0.83]) {
          const a = pos(p),
            b = pos(p + 0.035);
          adventurerLine(c, "#65b7aa", 2.0, () => {
            c.moveTo(a.x, a.y);
            c.lineTo(b.x, b.y);
          });
        }
        const reel = pos(0.18);
        iconOval(c, reel.x, reel.y + 2.6, 3.6, 2.9, "#9b6a42", -0.23, "#4b3e31");
        iconOval(c, reel.x - 0.65, reel.y + 2.25, 1.75, 1.36, "#dbb477", -0.23, "#705339");
        if (charge > 0) {
          const pulse = pos(0.12 + 0.88 * Math.min(1, charge));
          prestigeGlint(c, pulse.x, pulse.y, 8, "117,247,211", 0.85);
          if (charge > 0.65) prestigeGlint(c, tx, ty, 9.5, "117,247,211", charge * 0.86);
        }
      }
      c.restore();
    }
    function rodCharge() {
      const S = fish.sv;
      return partie.outfit.rod === CURRENT_ROD && fish.mode === "reel" && S?.warn > 0
        ? 1 - S.warn / S.warnWindow
        : 0;
    }

    function drawAdventurerHead(c, head, stride, view, clothSway = stride, gaze = 0) {
      c.save();
      c.lineJoin = "round";
      c.lineCap = "round";
      const profile = view === "side",
        back = view === "back";
      const hair = hairStage(),
        beard = beardStage(),
        sway = Math.sin(gameTime * 3) * 0.35 + stride * 0.65;
      const ink = "#44302c",
        skin = originTone("#dfac88");
      const customBandana = originAppearance()?.bandana;
      if (head && partie.outfit.head === "base:head" && customBandana && customBandana !== head.color)
        head = { ...head, color: customBandana };
      // Recentre les traits sur une tête plus petite, au-dessus du col.
      c.translate(0, -19.85);
      c.scale(0.72, 0.73);
      c.translate(0, 19);
      if (profile) {
        const face = () => {
          c.moveTo(-4.8, -23.8);
          c.bezierCurveTo(-5.3, -27.2, -2.7, -28.9, 0.4, -28.7);
          c.quadraticCurveTo(3.7, -28.6, 4.1, -25.3);
          c.lineTo(4.2, -23.8);
          c.lineTo(5.55, -22.2);
          c.quadraticCurveTo(5.7, -21.7, 4.15, -21.5);
          c.lineTo(4.05, -20.1);
          c.lineTo(2.95, -18.65);
          c.quadraticCurveTo(-0.9, -17.6, -3.6, -20.4);
        };
        adventurerForm(c, skin, face);
        adventurerForm(
          c,
          originTone("#bf8a70"),
          () => {
            c.moveTo(-4.45, -24.3);
            c.lineTo(-1.9, -24.2);
            c.quadraticCurveTo(-1.9, -21, 3.95, -20);
            c.lineTo(2.8, -18.9);
            c.quadraticCurveTo(-1, -18.2, -3.65, -20.5);
          },
          null,
        );
        iconOval(c, -3.12, -22.89, 1.1, 1.42, originTone("#cf9476"), -0.2, ink);
        adventurerLine(c, "#9f6655", 0.38, () => {
          c.moveTo(-3.75, -23.1);
          c.quadraticCurveTo(-2.8, -24.03, -2.79, -22.7);
        });
        adventurerLine(c, ink, 0.52, () => {
          c.moveTo(1.7, -24.7);
          c.quadraticCurveTo(2.8, -25.3, 3.8, -24.85);
        });
        adventurerForm(
          c,
          "#f8e1bb",
          () => {
            c.moveTo(2.05, -24);
            c.quadraticCurveTo(3.02, -24.72, 3.92, -24.05);
            c.quadraticCurveTo(3.15, -23.42, 2.05, -24);
          },
          null,
        );
        iconOval(c, 3.24 + gaze * 0.42, -24.04 - gaze * 0.24, 0.36, 0.43, "#3d4d47");
        iconOval(c, 3.34 + gaze * 0.42, -24.17 - gaze * 0.24, 0.13, 0.12, "#fff1cb");
        adventurerLine(c, "#edbe94", 0.33, () => {
          c.moveTo(2.3, -22.71);
          c.lineTo(3.28, -22.89);
        });
        adventurerLine(c, "#845748", 0.44, () => {
          c.moveTo(2.2, -20.45);
          c.quadraticCurveTo(2.92, -20.19, 3.78, -20.52);
        });
        drawAdventurerBeard(c, beard, stride);
        drawAdventurerHair(c, hair, stride);
      } else {
        adventurerForm(c, back && hair ? originAppearance()?.hairColor || "#594137" : skin, () => {
          c.moveTo(-4.5, -25.4);
          c.bezierCurveTo(-4.1, -30, 4.1, -30, 4.5, -25.4);
          c.lineTo(3.85, -21.15);
          c.lineTo(2.05, -18.65);
          c.lineTo(-2.05, -18.65);
          c.lineTo(-3.85, -21.15);
        });
        for (const side of [-1, 1])
          iconOval(c, side * 4.14, -23.1, 0.75, 1.16, originTone("#c98c70"), 0, ink);
        if (hair) {
          const tip = back ? [0, -20, -19, -16, -12.6][hair] : -24.8;
          adventurerForm(c, originAppearance()?.hairColor || "#594137", () => {
            c.moveTo(-4.7, -25.3);
            c.bezierCurveTo(-4.6, -30.7, 4, -30.5, 4.6, -25.4);
            c.quadraticCurveTo(4.3, tip - 0.9, 2.1 + sway, tip);
            c.lineTo(-2.7 + sway, tip + 0.15);
          });
          adventurerLine(c, "#9c7154", 0.45, () => {
            c.moveTo(-3.6, -27);
            c.quadraticCurveTo(-1, -30, 2.95, -27.5);
          });
        }
        if (!back) {
          for (const side of [-1, 1]) {
            adventurerLine(c, ink, 0.5, () => {
              c.moveTo(side * 0.83, -24.75);
              c.lineTo(side * 2.75, -24.92);
            });
            adventurerForm(
              c,
              "#f6dbb6",
              () => {
                c.moveTo(side * 0.91, -23.95);
                c.quadraticCurveTo(side * 1.83, -24.57, side * 2.63, -23.95);
                c.quadraticCurveTo(side * 1.82, -23.45, side * 0.91, -23.95);
              },
              null,
            );
            iconOval(c, side * 1.76, -23.99, 0.35, 0.43, "#3d4d47");
            iconOval(c, side * 1.76 + 0.09, -24.12, 0.13, 0.12, "#fff1cb");
          }
          adventurerLine(c, "#945f4d", 0.46, () => {
            c.moveTo(0.15, -23.5);
            c.lineTo(0.75, -22.15);
            c.lineTo(0.12, -21.9);
            c.moveTo(-0.92, -20.77);
            c.quadraticCurveTo(0.18, -20.5, 1.2, -20.85);
          });
          if (beard > 1) {
            const tip = [0, 0, -16, -12, -5][beard];
            adventurerForm(c, originAppearance()?.hairColor || "#604537", () => {
              c.moveTo(-3.7, -21.4);
              c.quadraticCurveTo(0, -18.8, 3.7, -21.4);
              c.bezierCurveTo(4, -17, 3.3, tip - 2.8, 2.1, tip - 1.3);
              c.lineTo(2.05, tip - 3.3);
              c.quadraticCurveTo(1.25, tip - 0.5, sway, tip);
              c.lineTo(-0.65, tip - 2);
              c.lineTo(-1.65, tip - 1.1);
              c.quadraticCurveTo(-3.9, tip - 4, -3.7, -21.4);
            });
            adventurerLine(c, "rgba(228,199,154,.28)", 0.34, () => {
              c.moveTo(-2.3, -19.6);
              c.quadraticCurveTo(-2.6, -16, -1.45, tip - 3.1);
              c.moveTo(2.3, -19.4);
              c.quadraticCurveTo(2, -16, 1.2, tip - 2.9);
            });
          } else if (beard === 1)
            for (const x of [-2, -1, 0, 1, 2]) iconOval(c, x, -19.6, 0.24, 0.22, "#926854");
        }
      }
      if (head === MAGIC_GEAR[FISH_HAT]) drawMarinerHat(c, back);
      else if (head?.hat) {
        adventurerForm(c, head.color, () => {
          c.moveTo(-6, -25.2);
          c.lineTo(-3.85, -26.6);
          c.lineTo(-3.2, -30.2);
          c.quadraticCurveTo(0.3, -31.7, 3.4, -30.2);
          c.lineTo(4.2, -26.7);
          c.lineTo(6.2, -25.25);
          c.quadraticCurveTo(0.35, -23.85, -6, -25.2);
        });
        adventurerLine(c, "#b29268", 0.67, () => {
          c.moveTo(-3.7, -26.5);
          c.quadraticCurveTo(0.3, -25.74, 4.15, -26.5);
        });
      } else if (head) {
        adventurerForm(c, head.color, () => {
          c.moveTo(-4.55, -26.12);
          c.quadraticCurveTo(0, -26.75, 4.5, -26);
          c.lineTo(4.5, -24.86);
          c.quadraticCurveTo(0, -25.4, -4.58, -24.94);
        });
        adventurerLine(c, "rgba(255,207,171,.44)", 0.35, () => {
          c.moveTo(-4.1, -26.03);
          c.quadraticCurveTo(0.1, -26.52, 4, -25.89);
        });
        for (const x of [-2.5, -1.8, -1.1])
          adventurerLine(c, "#eb9a77", 0.22, () => {
            c.moveTo(x, -25.84);
            c.lineTo(x + 0.31, -25.56);
          });
        const knot = back ? 0 : -4.15,
          // les pans du bandana partent du côté où souffle le vent commun (repère retourné si le héros regarde à gauche)
          miroir = Math.sign(c.getTransform().a) || 1,
          tail =
            Math.sin(gameTime * 3) * 0.3 * (0.6 + ventCommun().f) +
            clothSway * 0.88 +
            ventCommun().x * miroir * 1.4;
        adventurerLine(c, "rgba(104,53,43,.5)", 0.35, () => {
          c.moveTo(knot + 0.5, -25.18);
          c.quadraticCurveTo(0, -25.62, 4.13, -25.12);
        });
        adventurerForm(c, head.color, () => {
          c.moveTo(knot, -25.65);
          c.quadraticCurveTo(knot - 1.9, -25.8, knot - 4.1 + tail, -23.6);
          c.lineTo(knot - 1.45, -24.15);
          c.lineTo(knot - 2.9 + tail, -21.95);
          c.quadraticCurveTo(knot, -23.15, knot + 0.55, -25);
        });
      }
      c.restore();
    }
    function adventurerWalkView(angle) {
      const x = Math.cos(angle),
        y = Math.sin(angle);
      return { side: Math.abs(y) < 0.37, back: y < 0, turn: Math.abs(x) < 0.37 ? 0 : Math.sign(x) };
    }
    function drawQuarterCape(c, side, back, sway) {
      if (partie.outfit.cape !== FISH_CAPE) return;
      const wind = mine.on || wreckVisit.active ? 0 : wxWindStrength();
      const lift = sway + Math.sin(gameTime * 4) * Math.min(1, wind * 1.6);
      const main = "#416b72",
        ink = "#354b4b",
        hem = "#b49153";
      if (side) {
        const outline = () => {
          c.moveTo(-1.4, -18);
          c.quadraticCurveTo(-6.5, -18.8, -7.05, -12);
          c.lineTo(-10.8 - lift, -5.55);
          c.lineTo(-6.55 - lift, -6.1);
          c.lineTo(-4.85 - lift * 0.4, -4.95);
          c.quadraticCurveTo(-2.9, -8.7, 0.55, -15.8);
        };
        adventurerForm(c, main, outline, ink);
        adventurerLine(c, "#648b87", 0.73, () => {
          c.moveTo(-4.6, -16.9);
          c.quadraticCurveTo(-6.8, -11.3, -9 - lift, -6.42);
        });
        adventurerLine(c, hem, 0.62, () => {
          c.moveTo(-10.35 - lift, -5.55);
          c.lineTo(-6.55 - lift, -6.1);
          c.lineTo(-4.9 - lift * 0.4, -5.22);
        });
      } else if (back) {
        adventurerForm(
          c,
          main,
          () => {
            c.moveTo(-4, -18);
            c.quadraticCurveTo(0, -19, 4, -18);
            c.lineTo(7.7 + lift, -6);
            c.lineTo(1.6 + lift * 0.4, -5.15);
            c.lineTo(0.1, -7.38);
            c.lineTo(-1.45, -5.2);
            c.lineTo(-7.4 + lift, -6);
          },
          ink,
        );
        adventurerLine(c, "#6e9288", 0.67, () => {
          c.moveTo(-2.8, -16.9);
          c.quadraticCurveTo(-2.8, -10, -4.65 + lift, -6.4);
          c.moveTo(1.85, -17);
          c.quadraticCurveTo(2.3, -11, 4.65 + lift, -6.45);
        });
        const markX = lift * 0.32;
        adventurerLine(c, "#aeb38c", 0.46, () => {
          c.moveTo(markX, -14.1);
          c.lineTo(markX + 1.65, -12.25);
          c.lineTo(markX, -10.32);
          c.lineTo(markX - 1.65, -12.25);
          c.closePath();
        });
        iconOval(c, markX, -12.25, 0.42, 0.48, "#d7b980");
        adventurerLine(c, hem, 0.62, () => {
          c.moveTo(-7 + lift, -6);
          c.lineTo(-1.55, -5.45);
          c.moveTo(1.78 + lift * 0.4, -5.42);
          c.lineTo(7.35 + lift, -6);
        });
      } else {
        adventurerLine(c, main, 2.15, () => {
          c.moveTo(-4.6, -17.1);
          c.quadraticCurveTo(-2.9, -15.05, 0, -15.65);
          c.quadraticCurveTo(3, -15.4, 4.65, -17.2);
        });
        iconOval(c, 0.3, -15.75, 0.74, 0.67, "#d3a167", -0.35, ink);
      }
    }

    // Ce que cette partie montre au reste du jeu
    return {
      homePath,
      nearPath,
      homeFree,
      grassR,
      canStep,
      homeRelief,
      sun,
      updateSun,
      homeShadows,
      foot,
      ISL_SAVE,
      ensureTrees,
      treeG,
      treeSync,
      treeReplant,
      treeAlive,
      homeHarvestNotice,
      homeHarvestLine,
      treeGrow,
      surpriseRecolte,
      pickTree,
      WILD_BUSHES,
      drawSapling,
      homeIsland,
      landBtn,
      embarkBtn,
      originAction,
      canUseShoreAction,
      availableBoarding,
      availableLanding,
      onPier,
      inIsland,
      blocked,
      walkable,
      spawnGround,
      disembark,
      embark,
      footAct,
      AXE_IMPACT,
      canPlantOnFoot,
      endTreePlanting,
      selectPlantSpot,
      footStep,
      tapVillager,
      footTap,
      drawWreckSandPath,
      drawTidalWreck,
      drawTreePlantSpot,
      drawFoot,
      islSave,
      MUSKET_AIM,
      MUSKET_RECOVERY,
      musketEase,
      musketShotPose,
      beginLandMusket,
      toolCombatSwing,
      landMusketPose,
      weaponFeedback,
      updateIsleAmb,
      drawIsleAmb,
      updateIsleCreatures,
      piedPv,
      islandCreatures,
      icHitAt,
      coupLame,
      drawIsleCreatures,
      syncIsleHp,
      updateShoreMusket,
      ADVENTURER_SCALE,
      hairStage,
      groomHair,
      RAZOR_COST,
      beardStage,
      groomBeard,
      craftRazor,
      adventurerLine,
      adventurerForm,
      prestigeGlint,
      drawMarinerHat,
      drawFishingBoot,
      drawPearlShell,
      drawWornRing,
      drawWornAmulet,
      drawCarvedFloat,
      drawRodShaft,
      rodCharge,
      drawAdventurerHead,
      adventurerWalkView,
      drawQuarterCape,
    };
  })();
});