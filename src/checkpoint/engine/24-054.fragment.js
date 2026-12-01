      roomContact(c, counter + 14, 3, 32);
      if (prop === "home" || prop === "bed") {
        iconShape(
          c,
          [
            [69, 0],
            [118, 0],
            [126, 13],
            [62, 13],
          ],
          "#836b52",
          "#68503d",
        );
        for (const x of [74, 85, 96, 107])
          adventurerLine(c, "#ba9972", 1, () => {
            c.moveTo(x, 2);
            c.lineTo(x + 3, 10);
          });
      } else
        for (let i = 0; i < 23; i++) {
          const x = 12 + i * 8.9,
            y = 3 + hash(274, i) * 14;
          const straw = prop === "coop" || prop === "saw";
          iconOval(c, x, y, straw ? 2.8 : 1.7, 0.65, i % 2 ? "#72684d" : "#dac080", straw ? -0.4 : 0);
        }
      if (!open || prop === "yard") {
        iconShape(
          c,
          [
            [exit - 13, 1],
            [exit - 13, -41],
            [exit - 7, -48],
            [exit + 8, -48],
            [exit + 13, -41],
            [exit + 13, 1],
          ],
          "#634937",
          shadow,
        );
        iconShape(
          c,
          [
            [exit - 9, 0],
            [exit - 9, -39],
            [exit - 5, -44],
            [exit + 6, -44],
            [exit + 9, -39],
            [exit + 9, 0],
          ],
          "#9bb49b",
          "#574937",
        );
        iconShape(
          c,
          [
            [exit - 9, -12],
            [exit + 9, -16],
            [exit + 9, 0],
            [exit - 9, 0],
          ],
          "#b6aa7e",
        );
        adventurerLine(c, "#e4c497", 0.8, () => {
          c.moveTo(exit - 8, 2);
          c.lineTo(exit + 9, 2);
        });
      } else {
        roomContact(c, exit, 1, 10);
        adventurerLine(c, "#dbc59a", 1.2, () => {
          c.moveTo(exit - 8, 1);
          c.lineTo(exit + 8, 1);
        });
      }
      if (prop === "home" || prop === "bed") {
        if (prop === "home") {
          c.drawImage(softDot("255,220,146"), 115, -75, 100, 94);
          adventurerLine(c, "#81664c", 3, () => {
            c.moveTo(145, -5);
            c.lineTo(145, -49);
            c.quadraticCurveTo(145, -64, 174, -67);
            c.quadraticCurveTo(201, -64, 202, -49);
            c.lineTo(202, -5);
          });
          roomHanging(c, 58, -68, 10, "#876454");
        } else {
          drawIconRect(c, 78, -18, 18, 20, "#595653", 3, 1.1);
          drawIconRect(c, 87, -58, 4, 40, "#777068", 1, 1);
          iconOval(c, 87, -8, 4, 2.4, "#ce8c59");
        }
        if (S.building === "hut") {
          iPort(c, 109, -43, 10);
        } else {
          drawIconRect(c, 89, -55, 32, 24, "#9cb39c", 2, 1.5);
          adventurerLine(c, "#72533c", 1.7, () => {
            c.moveTo(105, -54);
            c.lineTo(105, -32);
            c.moveTo(90, -44);
            c.lineTo(120, -44);
          });
        }
        if (prop === "home" && S.building === "house") {
          drawIconRect(c, 130, -16, 19, 18, "#a17a55", 2, 1.2);
          drawIconRect(c, 127, -18, 25, 4, "#c09b69", 1, 1.2);
          drawIconRect(c, 140, -25, 6, 7, "#9b664d", 2, 1);
        }
        if (prop === "home") {
          drawIconRect(c, 77, -19, 23, 21, "#64635d", 3, 1.4);
          drawIconRect(c, 89, -65, 5, 46, "#77756b", 1, 1);
          iconOval(c, 89, -9, 5, 3, "#e4a36b", 0, "#563d30");
        }
      }
      if (prop === "saw") {
        for (let row = 0; row < 3; row++) {
          const y = 1 - row * 4.5;
          drawIconRect(c, 47 + 2 * row, y - 3, 40 - 2 * row, 3, "#bd945c", 1, 0.8);
        }
        for (const [x, y] of [
          [106, -1],
          [118, 4],
          [126, 1],
          [120, 8],
          [108, 8],
        ])
          iconOval(c, x, y, 1.7, 0.8, "#dbc286", -0.35);
      }
      if (prop === "dry") {
        for (const [x, y] of [
          [62, -1],
          [77, 0],
        ])
          iconOval(c, x, y, 7, 3.1, "#bd985f", 0, "#775f43");
        adventurerLine(c, "#9a8056", 1, () => {
          c.moveTo(52, 1);
          c.quadraticCurveTo(70, 7, 86, 1);
        });
      }
      if (prop === "yard") {
        roomHanging(c, 67, roofY + 24, 10, "#927650");
        for (let i = 0; i < 4; i++)
          iconOval(c, 54 + i * 2.3, 1 + i * 0.3, 8 - i, 2 + i * 0.45, "#a48a5f", 0, "#796449");
      } else if (prop === "workbench" || prop === "saw") {
        drawIconRect(c, 81, -47, 39, 3, "#a97f57", 1, 0.85);
        for (const [x, y] of [
          [88, -51],
          [101, -54],
          [112, -50],
        ]) {
          adventurerLine(c, "#825737", 1, () => {
            c.moveTo(x, y);
            c.lineTo(x + 3, y + 6);
          });
          adventurerLine(c, "#a7ada3", 1.25, () => {
            c.moveTo(x - 2, y);
            c.lineTo(x + 2, y - 2);
          });
        }
      } else if (prop === "dry") {
        for (const y of [-51, -47, -43])
          adventurerLine(c, "#b8a47a", 0.8, () => {
            c.moveTo(48, y);
            c.quadraticCurveTo(65, y + 5, 89, y);
          });
      } else if (prop === "coop") {
        roomHanging(c, 61, -53, 9, "#aa8452");
      }
      drawBuildingFurnishing(c, prop, counter + 16);
      drawRoomPlayer(c, S);
      c.restore();
    }
    function drawBuildingFurnishing(c, prop, x) {
      c.save();
      c.translate(x, -5);
      if (prop === "bed" || prop === "home") {
        wreckTimber(c, -32, -14, 57, 15, 0, "#9f704c");
        iconShape(
          c,
          [
            [-28, -15],
            [-28, -22],
            [-3, -23],
            [0, -16],
          ],
          "#e2cc9a",
          "#614632",
        );
        iconShape(
          c,
          [
            [-4, -21],
            [24, -21],
            [24, -11],
            [-7, -11],
          ],
          "#6b9d89",
          "#46675a",
        );
      } else if (prop === "coop") {
        drawIconRect(c, -36, -14, 62, 15, "#92653c", 2, 1);
        for (let i = 0; i < 3; i++) {
          const dx = i * 15 - 22;
          iconOval(c, dx, -5, 7, 4, "#c89654", 0, "#815735");
          iconOval(c, dx - 1, -9, 2.7, 4, "#fff0cc", 0.2, "#ac7d59");
          iconOval(c, dx + 3, -8, 2.6, 3.5, "#f3d1a5", 0.32, "#ac7d59");
        }
        adventurerLine(c, "#755737", 2.5, () => {
          c.moveTo(0, -16);
          c.lineTo(34, -16);
        });
        adventurerLine(c, "#be7845", 1, () => {
          c.moveTo(13, -23);
          c.lineTo(12, -17);
          c.moveTo(18, -23);
          c.lineTo(17, -17);
        });
        iconOval(c, 14, -26, 9, 5, "#eed3a7", 0, "#967a54");
        iconOval(c, 20, -29, 4, 4, "#faf0d2", 0, "#967a54");
        iconShape(
          c,
          [
            [22, -31],
            [28, -29],
            [23, -27],
          ],
          "#d98740",
          "#9d592f",
        );
        iconOval(c, 19.5, -33, 1.9, 1.4, "#b85c45");
        iconOval(c, 21.5, -30, 0.7, 0.7, "#433325");
      } else if (prop === "dry") {
        for (const dx of [-27, 24]) wreckTimber(c, dx, -44, 4, 44, 0, "#9a6b48");
        adventurerLine(c, "#c89c67", 1.9, () => {
          c.moveTo(-27, -40);
          c.quadraticCurveTo(0, -31, 24, -40);
        });
        for (let i = 0; i < 4; i++) {
          const x = -19 + i * 12,
            d = Math.sin(gameTime * 1.4 + i) * 0.08;
          adventurerLine(c, "#b4a377", 0.8, () => {
            c.moveTo(x, -36);
            c.lineTo(x, -28);
          });
          c.save();
          c.translate(x, -25);
          c.rotate(Math.PI / 2 + d);
          drawSpecies(c, 3, 0, 0.68, 0, 0);
          c.restore();
        }
      } else if (prop === "light") {
        wreckTimber(c, -19, -6, 37, 10, 0, "#837665");
        c.drawImage(softDot("255,206,110"), -41, -75, 82, 82);
        iconShape(
          c,
          [
            [-10, -15],
            [-11, -46],
            [11, -46],
            [10, -15],
          ],
          "#ffc775",
          "#735946",
        );
        wreckTimber(c, -15, -49, 30, 5, 0, "#9d835e");
        adventurerLine(c, "#a37a4e", 1.8, () => {
          c.moveTo(0, -44);
          c.lineTo(0, -16);
        });
      } else if (prop === "yard") {
        for (const dx of [-23, 10])
          iconShape(
            c,
            [
              [dx, -14],
              [dx - 8, 0],
              [dx + 11, 0],
            ],
            "#785b43",
            "#564531",
          );
        adventurerForm(
          c,
          "#a9744d",
          () => {
            c.moveTo(-39, -29);
            c.lineTo(32, -35);
            c.quadraticCurveTo(22, -19, 6, -16);
            c.lineTo(-22, -16);
            c.quadraticCurveTo(-35, -20, -39, -29);
          },
          "#574334",
        );
        adventurerLine(c, "#d7a16c", 1.45, () => {
          c.moveTo(-34, -28);
          c.quadraticCurveTo(-3, -23, 27, -31);
        });
        for (const x of [-22, -8, 6, 19])
          adventurerLine(c, "#6b4a35", 1.5, () => {
            c.moveTo(x, -25);
            c.lineTo(x + 3, -40);
          });
        adventurerLine(c, "#857053", 1.2, () => {
          c.moveTo(-6, -75);
          c.lineTo(-6, -42);
        });
        iconOval(c, -6, -44, 3, 3.8, "#bd9d6b", 0, "#58473b");
      } else {
        wreckTimber(c, -28, -17, 54, 18, 0, "#906445");
        wreckTimber(c, -30, -22, 59, 7, 0, "#c69364");
        if (prop === "saw") {
          c.save();
          c.translate(2, -26);
          c.rotate(buildings.scierie.q.length ? gameTime * 5 : 0);
          const teeth = Array.from({ length: 24 }, (_, i) => [
            (i % 2 ? 10 : 13) * Math.cos((i * Math.PI) / 12),
            (i % 2 ? 10 : 13) * Math.sin((i * Math.PI) / 12),
          ]);
          iconShape(c, teeth, "#b2c1bf", "#546467");
          iconOval(c, 0, 0, 2, 2, "#58605c");
          c.restore();
        } else {
          drawIconRect(c, -25, -29, 24, 7, "#dab785", 2, 1);
          adventurerLine(c, "#9a704c", 1.7, () => {
            c.moveTo(-17, -27);
            c.lineTo(-7, -41);
          });
          drawIconRect(c, -10, -44, 10, 5, "#778688", 1, 1);
          if (workbench.lvl >= 3) {
            iconShape(
              c,
              [
                [2, -35],
                [27, -35],
                [20, -29],
                [17, -28],
                [18, -22],
                [6, -22],
                [8, -28],
              ],
              "#727d7d",
              "#475353",
            );
          } else if (workbench.lvl === 2) {
            iconOval(c, 17, -28, 10, 9, "#888d84", 0, "#565c57");
            iconOval(c, 17, -28, 3, 3, "#b5b5a7");
          } else {
            iconShape(
              c,
              [
                [3, -32],
                [23, -31],
                [19, -25],
                [2, -26],
              ],
              "#b4bbb5",
              "#596363",
            );
            drawIconRect(c, 20, -33, 8, 8, "#976543", 1, 1);
          }
        }
      }
      c.restore();
    }
    function drawWreckCollector(c) {
      const x = WRECK_SCENE.collector,
        live = partie.collectorStage < 2 && (memoryAtLowTide() || partie.collectorStage === 1);
      if (!live && partie.collectorStage !== 2 && partie.collectorStage !== 3) return;
      c.save();
      c.translate(x, -3);
      iconShape(
        c,
        [
          [-32, -5],
          [-33, -23],
          [-22, -45],
          [-9, -39],
          [5, -26],
          [3, -7],
        ],
        "#202b31",
        "#5c5749",
      );
      if (live) {
        const wave = Math.sin(gameTime * 2.5),
          reach = partie.collectorStage === 1 ? 17 : 11 + wave * 5;
        iconOval(c, -17, -21, 13, 12, "#96708f", -0.3, "#4f3c59");
        iconOval(c, -10, -18, 2, 2.7, "#fff3b9", 0, "#533a5e");
        iconOval(c, -9.4, -18, 0.55, 1.4, "#352b43");
        for (let i = 0; i < 4; i++) {
          const arm = () => {
            c.moveTo(-22 + i * 4, -13);
            c.quadraticCurveTo(-21 + i * 11, -3, reach - i * 7, -4 + Math.sin(gameTime * 3 + i) * 3);
          };
          adventurerLine(c, "#52374e", 4, arm);
          adventurerLine(c, "#b5849c", 2.6, arm);
        }
        if (partie.collectorStage === 1 || invOnly("r:coquillage"))
          drawResIcon(c, 20, -7, 0.38, "r:coquillage");
      } else {
        drawMapIcon(c, 8, -6, 0.54);
        iconOval(c, 8, -1, 8, 2, "#ae8a5b55");
      }
      c.restore();
    }
    function drawForgeEncounter(ox, oy) {
      if (!foot.on || foot.is?.b !== 3) return;
      const P = forgeLocation();
      if (!P || P.is !== foot.is) return;
      const X = P.x + ox,
        Y = P.y + oy,
        C = forgeCrab;
      drawAtDepth(P.x, P.y, 24, () => {
        iconOval(ctx, X, Y + 2, 24, 7, "#30242577");
        iconShape(
          ctx,
          [
            [X - 23, Y + 3],
            [X - 23, Y - 14],
            [X - 14, Y - 29],
            [X + 9, Y - 32],
            [X + 22, Y - 21],
            [X + 24, Y + 3],
          ],
          "#5c4841",
          "#33282a",
        );
        iconShape(
          ctx,
          [
            [X - 11, Y - 22],
            [X + 2, Y - 30],
            [X + 14, Y - 22],
            [X + 8, Y - 17],
          ],
          "#886959",
        );
        if (partie.forgeOpened) {
          iconShape(
            ctx,
            [
              [X - 13, Y + 2],
              [X - 12, Y - 14],
              [X - 4, Y - 23],
              [X + 8, Y - 21],
              [X + 14, Y - 9],
              [X + 13, Y + 2],
            ],
            "#241c23",
            "#ae7960",
          );
          iconOval(ctx, X + 1, Y - 4, 8, 2, "#754342");
        } else {
          adventurerLine(ctx, "#2b2228", 2, () => {
            ctx.moveTo(X - 1, Y - 27);
            ctx.lineTo(X - 5, Y - 17);
            ctx.lineTo(X + 3, Y - 12);
            ctx.lineTo(X - 1, Y + 2);
            ctx.moveTo(X + 3, Y - 12);
            ctx.lineTo(X + 14, Y - 17);
          });
        }
      });
      if (partie.forgeOpened) {
        if (Math.hypot(P.x - foot.x, P.y - foot.y) < 65) speech(X, Y - 38, "Entrer dans la grotte", 1);
        return;
      }
      const wind = C.mode === "wind",
        charge = C.mode === "charge";
      const cx = C.x + ox,
        cy = C.y + oy;
      drawAtDepth(C.x, C.y + 4, 20, () => {
        ctx.save();
        ctx.translate(cx, cy);
        iconOval(ctx, 0, 2, 19, 5, "#35242c77");
        if (wind || charge) {
          ctx.drawImage(softDot("255,99,51"), -28, -31, 56, 48);
        }
        for (const side of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            const x = (7 + i * 2.5) * side,
              bob = charge ? Math.sin(gameTime * 22 + i) * 2 : Math.sin(gameTime * 4 + i) * 0.5;
            adventurerLine(ctx, "#693536", 2.4, () => {
              ctx.moveTo(x, -4);
              ctx.lineTo(x + side * 5, -2 + bob);
              ctx.lineTo(x + side * 7, 3);
            });
          }
          const snap = wind ? Math.sin(C.elapsed * 28) * 1.7 : 0;
          iconShape(
            ctx,
            [
              [side * 12, -6],
              [side * 17, -14 + snap],
              [side * 23, -13],
              [side * 19, -9],
              [side * 24, -7],
              [side * 18, -3],
              [side * 13, -4],
            ],
            wind ? "#f37352" : "#a94f41",
            "#4a3035",
          );
        }
        iconShape(
          ctx,
          [
            [-14, -3],
            [-12, -12],
            [-5, -18],
            [6, -18],
            [13, -12],
            [15, -3],
            [8, 1],
            [-8, 1],
          ],
          wind ? "#e75d3e" : "#944c41",
          "#422a31",
        );
        iconShape(
          ctx,
          [
            [-10, -12],
            [-4, -17],
            [6, -17],
            [10, -12],
            [2, -9],
          ],
          wind ? "#ffad65" : "#cc7956",
        );
        for (const x of [-4, 5]) {
          iconOval(ctx, x, -6, 1.5, 2, "#392431");
          iconOval(ctx, x + 0.35, -6.6, 0.55, 0.65, "#ffe2a2");
        }
        ctx.restore();
      });
      if (wind) speech(cx, cy - 31, "Il va charger !", 1);
    }
    function drawForgeCave() {
      const { scale, left, floor } = wreckFrame(),
        S = wreckVisit,
        c = ctx;
      c.fillStyle = "#251d25";
      c.fillRect(0, 0, W, H);
      c.save();
      c.translate(-left * scale, floor);
      c.scale(scale, scale);
      const rock = c.createLinearGradient(0, -102, 0, 15);
      rock.addColorStop(0, "#4c3539");
      rock.addColorStop(0.6, "#6b4942");
      rock.addColorStop(1, "#4d3538");
      iconShape(
        c,
        [
          [3, 18],
          [6, -48],
          [31, -91],
          [61, -103],
          [140, -89],
          [165, -66],
          [178, 17],
        ],
        rock,
        "#8d6358",
      );
      for (const [x, y] of [
        [38, -68],
        [56, -40],
        [95, -71],
        [120, -48],
        [148, -65],
      ]) {
        iconShape(
          c,
          [
            [x - 15, y + 4],
            [x - 3, y - 5],
            [x + 12, y - 3],
            [x + 6, y + 7],
          ],
          "#573c42",
        );
        adventurerLine(c, "#936559", 0.85, () => {
          c.moveTo(x - 13, y + 3);
          c.lineTo(x - 3, y - 5);
          c.lineTo(x + 10, y - 4);
        });
      }
      iconShape(
        c,
        [
          [4, 1],
          [173, 1],
          [179, 22],
          [2, 22],
        ],
        "#64464a",
        "#422f37",
      );
      iconShape(
        c,
        [
          [12, 3],
          [12, -31],
          [20, -43],
          [37, -43],
          [45, -25],
          [45, 3],
        ],
        "#261c25",
        "#a57261",
      );
      for (const x of [52, 74, 96, 119, 144, 161]) iconOval(c, x, 9, 2.5, 1.2, "#c78d6b66");
      if (!partie.forgeMined) {
        const x = FORGE_CAVE.ore;
        c.drawImage(softDot("213,102,195"), x - 32, -52, 64, 62);
        for (const [dx, h, w] of [
          [-13, 17, 6],
          [1, 30, 8],
          [12, 20, 7],
        ]) {
          iconShape(
            c,
            [
              [x + dx - w, 1],
              [x + dx - w, -h * 0.6],
              [x + dx, -h],
              [x + dx + w, -h * 0.48],
              [x + dx + w, 1],
            ],
            "#3b2c51",
            "#ae739f",
          );
          iconShape(
            c,
            [
              [x + dx, -h],
              [x + dx + w, -h * 0.48],
              [x + dx + w, 1],
              [x + dx + 1, -4],
            ],
            "#735375",
          );
        }
      }
      drawRoomPlayer(c, S);
      c.restore();
    }
    function drawWreckVisit() {
      const c = ctx,
        S = wreckVisit,
        { scale, left, floor } = wreckFrame(),
        right = left + W / scale;
      const { exit, crate, journal, length } = WRECK_SCENE;
      const visible = (x, m = 38) => x > left - m && x < right + m;
      const sea = c.createLinearGradient(0, 0, 0, H);
      sea.addColorStop(0, "#305a59");
      sea.addColorStop(0.55, "#305154");
      sea.addColorStop(1, "#1a2d31");
      c.fillStyle = sea;
      c.fillRect(0, 0, W, H);
      c.save();
      c.translate(-left * scale, floor);
      c.scale(scale, scale);
      c.save();
      c.clip(WRECK_HULL);

      const wall = c.createLinearGradient(0, -138, 0, 18);
      wall.addColorStop(0, "#46352f");
      wall.addColorStop(0.28, "#80634b");
      wall.addColorStop(0.68, "#755646");
      wall.addColorStop(1, "#3e352e");
      c.fillStyle = wall;
      c.fillRect(0, -142, length, 172);
      for (let row = 0; row < 10; row++) {
        const y = -136 + row * 13;
        adventurerLine(c, "#47362c", 1.65, () => {
          c.moveTo(0, y);
          c.lineTo(length, y);
        });
        adventurerLine(c, "rgba(212,158,106,.4)", 0.75, () => {
          c.moveTo(0, y + 2);
          c.lineTo(length, y + 2);
        });
        for (let x = 25 + (row % 3) * 29; x < length; x += 76) {
          if (!visible(x, 55)) continue;
          adventurerLine(c, "#574338", 0.9, () => {
            c.moveTo(x, y + 1);
            c.lineTo(x + 2, y + 12);
            c.moveTo(x + 5, y + 6);
            c.quadraticCurveTo(x + 25, y + 3, x + 48, y + 8);
          });
          iconOval(c, x + 5, y + 3, 1, 1, "#372c29");
        }
      }
      // Les ouvertures éclairent l’intérieur, et le niveau d’eau reste visible derrière la brèche.
      c.save();
      c.beginPath();
      c.moveTo(2, -96);
      c.lineTo(42, -112);
      c.lineTo(77, -106);
      c.lineTo(63, -86);
      c.lineTo(76, -63);
      c.lineTo(63, -54);
      c.lineTo(68, -27);
      c.lineTo(3, -16);
      c.closePath();
      c.fillStyle = "#352e28";
      c.lineWidth = 6;
      c.strokeStyle = "#b78b67";
      c.stroke();
      c.clip();
      const tide = tideLevel(),
        line = -41 - tide * 26;
      c.fillStyle = "#97c2ba";
      c.fillRect(0, -115, 82, 96);
      c.fillStyle = "#518b8a";
      c.fillRect(0, line, 82, 105);
      adventurerLine(c, "#ceefd8", 1.7, () => {
        c.moveTo(0, line);
        c.quadraticCurveTo(38, line + Math.sin(gameTime * 2) * 3, 86, line);
      });
      for (let i = 0; i < 5; i++) {
        const x = (gameTime * (7 + i) + i * 19) % 92;
        adventurerLine(c, "rgba(224,253,222,.44)", 1, () => {
          c.moveTo(x, line + 7 + i * 10);
          c.lineTo(x + 13, line + 6 + i * 10);
        });
      }
      c.restore();
      if (visible(455, 84)) {
        for (const x of [381, 489]) {
          iconOval(c, x, -92, 15, 16, "#37302c", 0, "#bb976c");
          iconOval(c, x, -92, 10.4, 11.3, "#88b1ab", 0, "#51483d");
          adventurerLine(c, "#658e8b", 1.3, () => {
            c.moveTo(x - 7, -90);
            c.quadraticCurveTo(x, -96, x + 8, -94);
          });
          for (let i = 0; i < 4; i++)
            iconOval(c, x + Math.cos(i * 1.57) * 13, -92 + Math.sin(i * 1.57) * 14, 0.9, 1, "#cba77d");
        }
      }

      for (const x of [105, 151, 315, 331, 510]) {
        if (!visible(x)) continue;
        adventurerLine(c, "#392c26", 15, () => {
          c.moveTo(x - 9, -140);
          c.quadraticCurveTo(x + 2, -84, x, -5);
        });
        adventurerLine(c, "#a07656", 7, () => {
          c.moveTo(x - 10, -140);
          c.quadraticCurveTo(x - 1, -84, x - 2, -6);
        });
        adventurerLine(c, "#be9a6f", 0.85, () => {
          c.moveTo(x - 12, -136);
          c.quadraticCurveTo(x - 3, -76, x - 4, -8);
        });
      }
      const deck = c.createLinearGradient(0, -9, 0, 29);
      deck.addColorStop(0, "#a17d5c");
      deck.addColorStop(0.43, "#75553e");
      deck.addColorStop(1, "#463830");
      c.fillStyle = deck;
      c.fillRect(0, -8, length, 40);
      for (const y of [-7, 0, 8, 17, 26]) {
        adventurerLine(c, "#4b372e", 1.55, () => {
          c.moveTo(0, y);
          c.lineTo(length, y);
        });
        for (let x = 18 + (((y + 7) * 5) % 39); x < length; x += 43) {
          if (!visible(x)) continue;
          adventurerLine(c, "rgba(52,36,30,.8)", 0.7, () => {
            c.moveTo(x, y);
            c.lineTo(x - 4, y + 7);
          });
          adventurerLine(c, "rgba(227,173,110,.39)", 0.7, () => {
            c.moveTo(x + 4, y + 2);
            c.lineTo(x + 22, y + 2.7);
          });
        }
      }
      for (const [x, y, w] of [
        [81, 4, 27],
        [173, 9, 20],
        [285, 1, 27],
        [350, 15, 24],
        [499, 4, 29],
      ]) {
        if (!visible(x)) continue;
        iconOval(c, x, y, w, 3.1, "rgba(70,132,123,.54)", -0.02);
        adventurerLine(c, "rgba(208,232,182,.47)", 0.6, () => {
          c.moveTo(x - w * 0.7, y);
          c.quadraticCurveTo(x, y - 2 + Math.sin(gameTime * 2 + x) * 0.8, x + w * 0.8, y);
        });
      }

      for (const [x, y, r, shade] of [
        [40, -77, 100, "153,236,210"],
        [381, -92, 94, "163,217,198"],
        [489, -92, 87, "163,217,198"],
        [459, -45, 52, "255,192,102"],
      ]) {
        if (!visible(x, r)) continue;
        const light = c.createRadialGradient(x, y, 3, x, y, r);
        light.addColorStop(0, "rgba(" + shade + ",.27)");
        light.addColorStop(1, "rgba(" + shade + ",0)");
        c.fillStyle = light;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      if (arrowLight?.scene === WRECK_SCENE && arrowLight.until > gameTime) {
        c.save();
        c.globalCompositeOperation = "screen";
        c.globalAlpha = Math.min(0.8, (arrowLight.until - gameTime) * 0.5);
        c.drawImage(softDot("255,212,105"), arrowLight.x - 64, arrowLight.y - 64, 128, 128);
        c.restore();
      }
      if (visible(exit)) {
        for (const x of [exit - 8, exit + 8]) wreckTimber(c, x, -2, 106, 4, -Math.PI / 2, "#83654c");
        for (let y = -96; y < -3; y += 10) wreckTimber(c, exit - 10, y, 20, 3, 0.025, "#b9986f");
      }
      for (const [x, y, w, h, a] of [
        [80, 2, 34, 7, -0.17],
        [114, 4, 24, 6, 0.28],
        [265, 5, 35, 6, 0.22],
        [277, 11, 39, 5, -0.17],
        [370, 10, 40, 6, -0.14],
        [485, -5, 27, 5, 0.22],
      ]) {
        if (visible(x)) wreckTimber(c, x, y, w, h, a, "#7c5c44");
      }
      if (visible(WRECK_SCENE.collector, 50)) drawWreckCollector(c);
      if (visible(crate, 65)) {
        iconOval(c, crate, 1, 27, 4.4, "rgba(37,26,22,.5)");
        wreckTimber(c, crate - 43, -19, 25, 19, -0.02, "#755946");
        wreckTimber(c, crate + 6, -17, 23, 17, 0.06, "#775b47");
        iconShape(
          c,
          [
            [crate - 23, -23],
            [crate + 20, -23],
            [crate + 16, -5],
            [crate - 20, -5],
          ],
          "#7b634d",
          "#392b25",
        );
        for (const y of [-22, -16, -10]) wreckTimber(c, crate - 21, y, 40, 6, 0, "#9c7a5a");
        wreckTimber(c, crate - 17, -6, 22, 4, -Math.PI / 2, "#664b39");
        wreckTimber(c, crate + 12, -6, 22, 4, -Math.PI / 2, "#664b39");
        if (S.bait) wreckTimber(c, crate - 23, -29, 44, 5, -0.12, "#a17a5a");
        else wreckTimber(c, crate - 23, -27, 46, 6, 0.03, "#c09d71");
        iconOval(c, crate, -19, 1.5, 1.5, "#bca380", 0, "#584837");
      }
      for (let i = 0; i < 8; i++) {
        const x = WRECK_SCENE.tracks + i * 8 - 12,
          y = 7 + (i % 2) * 5;
        if (!visible(x)) continue;
        iconOval(c, x - 2, y, 2.8, 1.3, "#483931", -0.52);
        iconOval(c, x + 2, y, 2.8, 1.3, "#483931", 0.45);
      }
      if (visible(journal, 64)) {
        for (const x of [journal - 23, journal + 19]) wreckTimber(c, x, -32, 33, 5, 1.59, "#664b38");
        wreckTimber(c, journal - 30, -34, 58, 7, -0.02, "#b08c64");
        iconOval(c, journal + 19, -41, 11, 10, "rgba(246,194,102,.17)");
        iconShape(
          c,
          [
            [journal + 14, -38],
            [journal + 14, -49],
            [journal + 22, -49],
            [journal + 24, -38],
          ],
          "#f7d492",
          "#4c3e34",
        );
        wreckTimber(c, journal + 13, -51, 11, 3, 0, "#634332");
        drawMapIcon(c, journal - 7, -38, 0.72);
      }
      for (const [x, y, s, down] of [
        [15, -28, 0.85, false],
        [68, -78, 0.72, true],
        [110, 3, 0.77, false],
        [150, -118, 0.82, true],
        [174, 4, 0.56, false],
        [255, 5, 0.81, false],
        [301, -126, 1.05, true],
        [321, -113, 0.85, true],
        [340, 7, 0.74, false],
        [492, -77, 0.55, true],
        [518, 5, 1.05, false],
      ]) {
        if (visible(x)) wreckKelp(c, x, y, s, down);
      }
      for (const [x, y, r, s, p] of [
        [98, 6, 22, 0.78, 0],
        [207, 8, 45, 0.92, 2],
        [292, 1, 19, 0.71, 4],
        [451, 9, 32, 0.87, 7],
        [502, 0, 15, 0.64, 9],
      ]) {
        const cx = x + Math.sin(gameTime * 0.82 + p) * r;
        if (visible(cx, 17)) wreckCrab(c, cx, y, s, p);
      }
      for (const [x, y] of [
        [88, -26],
        [145, -82],
        [189, -125],
        [318, -50],
        [421, -127],
        [485, -29],
      ]) {
        if (visible(x))
          for (let i = 0; i < 5; i++)
            iconOval(c, x + i * 2.7, y + (i % 3) * 2, 1.25, 1.6, "#a39b7f", i * 0.4, "#5d5748");
      }
      drawWalkingAdventurer(c, S.x, 1, S.face, S.walk, S.moving, ADVENTURER_SCALE);
      for (const [x, y, s] of [
        [59, 20, 0.68],
        [142, 23, 0.9],
        [283, 22, 0.82],
        [353, 23, 0.93],
        [521, 16, 0.88],
      ]) {
        if (visible(x)) wreckKelp(c, x, y, s);
      }
      for (const x of [74, 164, 275, 363, 477]) {
        if (!visible(x)) continue;
        const drip = (gameTime * 37 + x * 0.66) % 108;
        c.fillStyle = "rgba(188,231,209,.53)";
        c.fillRect(x, -115 + drip, 1, 4);
      }
      c.restore();
      c.lineWidth = 4;
      c.strokeStyle = "#332c26";
      c.stroke(WRECK_HULL);
      c.restore();
      if (S.messageUntil > gameTime) {
        c.save();
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = "700 13px Nunito, system-ui, sans-serif";
        c.fillStyle = "#1e3535";
        c.beginPath();
        c.roundRect(10, H * 0.76, W - 20, 35, 9);
        c.fill();
        c.fillStyle = "#fbefd6";
        c.fillText(S.message, W * 0.5, H * 0.76 + 17.5, W - 34);
        c.restore();
      }
    }

    // ===== Épave du corsaire (Mer des brumes) et Scaphandrier enchaîné =====
    // Une épave à moitié coulée près d'une île de la Mer des brumes. On y entre depuis le bateau.
    // Intérieur vu de profil, en trois pièces : Pont inférieur, Cloison fragile, Cale au trésor.
    const CORSAIR_SCENE = { length: 600, exit: 30, tresor: 540 };
    const CORSAIR_CLOISON = 400;
    const CORSAIR_ROOMS = ["Pont inférieur", "Cloison fragile", "Cale au trésor"];
    const corsaireMer = { site: null, cherche: false };
    function corsaireSite() {
      if (corsaireMer.cherche) return corsaireMer.site;
      corsaireMer.cherche = true;
      // loin des repaires de boss, près d'une île de la Mer des brumes
      const loinDesBoss = (x, y) => !(BOSS?.lairs || []).some((l) => Math.hypot(l.x - x, l.y - y) < 900);
      for (const is of islands.filter((i) => i.b === 6 && !i.home))
        for (let k = 0; k < 24; k++) {
          const a = 0.8 + k * 0.26,
            r = radiusAt(is, a) + 170;
          const x = is.x + Math.cos(a) * r,
            y = is.y + Math.sin(a) * r;
          if (openWater(x, y, 70) && loinDesBoss(x, y)) {
            corsaireMer.site = { x, y, a: a + 1.2 };
            return corsaireMer.site;
          }
        }
      return null;
    }
    const corsaireBtn = document.createElement("button");
    corsaireBtn.type = "button";
    corsaireBtn.hidden = true;
    corsaireBtn.textContent = "Entrer dans l’épave";
    corsaireBtn.style.cssText =
      "position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 196px);z-index:6;min-height:46px;max-width:56vw;padding:8px 14px;color:#fcf0d3;background:#3d4a55;border:1px solid #9fb3be;border-radius:14px;font:700 14px system-ui";
    document.body.append(corsaireBtn);
    corsaireBtn.addEventListener("pointerdown", (event) => event.stopPropagation());
    function corsaireProche() {
      const P = corsaireSite();
      if (!P || foot.on || wreckVisit.active || partie.sinking || paused || fish.mode !== "idle")
        return false;
      return Math.hypot(boat.x - P.x, boat.y - P.y) < 95 && Math.hypot(boat.vx, boat.vy) < 14;
    }
    function entrerCorsaire() {
      if (!corsaireProche()) return;
      corsaireBtn.hidden = true;
      boat.vx = boat.vy = 0;
      scaphReset();
      toast.textContent = "";
      biomeBannerT = 0;
      beginHullVisit(CORSAIR_SCENE);
      wreckVisit.message = partie.corsaire.vaincu
        ? "L’épave est silencieuse."
        : "Une chaîne racle le plancher, quelque part dans le noir…";
      wreckVisit.messageUntil = gameTime + 4;
    }
    corsaireBtn.addEventListener("click", entrerCorsaire);
    function updateCorsaireMer() {
      corsaireBtn.hidden = !corsaireProche();
    }
    function drawCorsaireMer(ox, oy) {
      const P = corsaireSite();
      if (!P) return;
      const X = P.x + ox,
        Y = P.y + oy;
      if (X < -160 || Y < -160 || X > W + 160 || Y > H + 160) return;
      const c = ctx;
      c.save();
      c.translate(X, Y);
      c.rotate(P.a);
      // remous autour de la coque
      c.strokeStyle = "rgba(220,236,240,.45)";
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(0, 0, 74 + Math.sin(gameTime * 1.3) * 2, 30, 0, 0, 7);
      c.stroke();
      // coque inclinée, à moitié sous l'eau
      c.fillStyle = "rgba(20,40,48,.45)";
      c.beginPath();
      c.ellipse(4, 4, 66, 24, 0, 0, 7);
      c.fill();
      c.fillStyle = "#5b4030";
      c.strokeStyle = "#2b1c12";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-62, 0);
      c.quadraticCurveTo(-40, -22, 30, -20);
      c.quadraticCurveTo(66, -14, 68, 0);
      c.quadraticCurveTo(60, 14, 20, 16);
      c.lineTo(-50, 14);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = "rgba(220,170,120,.35)";
      c.lineWidth = 1;
      for (const y of [-12, -5, 2, 9]) {
        c.beginPath();
        c.moveTo(-52, y);
        c.lineTo(58, y * 0.8);
        c.stroke();
      }
      // pont éventré
      c.fillStyle = "#1c2328";
      c.beginPath();
      c.ellipse(-8, -2, 18, 8, 0.2, 0, 7);
      c.fill();
      // mât brisé et voile déchirée rouge
      c.strokeStyle = "#3a2618";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(14, -6);
      c.lineTo(44, -46);
      c.stroke();
      c.fillStyle = "#a8342c";
      c.strokeStyle = "#5a1a16";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(30, -26);
      c.lineTo(52, -42);
      c.lineTo(58, -24 + Math.sin(gameTime * 2) * 2);
      c.lineTo(48, -20);
      c.lineTo(44, -12);
      c.closePath();
      c.fill();
      c.stroke();
      // bouée de verre verte à la proue
      const glow = 0.5 + 0.3 * Math.sin(gameTime * 2.5);
      c.fillStyle = "rgba(120,240,190," + (0.25 * glow).toFixed(2) + ")";
      c.beginPath();
      c.arc(66, -4, 16, 0, 7);
      c.fill();
      c.fillStyle = "#59c79c";
      c.strokeStyle = "#1f4a3a";
      c.beginPath();
      c.arc(66, -4, 5, 0, 7);
      c.fill();
      c.stroke();
      c.restore();
    }
    // Scaphandrier enchaîné, vu de profil. (x, y) = point au sol entre les pieds. s = échelle. f = 1 regarde à droite, -1 à gauche.
    // lift : 0 ancre au sol, 1 ancre levée au-dessus de la tête. t : temps (balancement). hurt : 0..1 éclair blanc.
    function drawScaphandrier(c, x, y, s, f, lift, t, hurt) {
      const O = "#2b1c12";
      c.save();
      if (hurt > 0) c.filter = "brightness(" + (1 + 1.2 * hurt).toFixed(2) + ")";
      c.translate(x, y);
      c.scale(s * f, s);
      c.lineJoin = "round";
      c.lineCap = "round";
      const bob = Math.sin(t * 2) * 0.6;
      // ombre
      c.fillStyle = "rgba(0,0,0,.28)";
      c.beginPath();
      c.ellipse(4, 0, 22, 4, 0, 0, 7);
      c.fill();
      const P = (fill, w, fn) => {
        c.beginPath();
        fn();
        c.fillStyle = fill;
        c.fill();
        c.strokeStyle = O;
        c.lineWidth = w;
        c.stroke();
      };
      // jambes et bottes
      for (const [lx, d] of [
        [-5, 0],
        [4, 1],
      ]) {
        const sw = Math.sin(t * 2 + d * 3) * 0.8;
        P(d ? "#3b5446" : "#33493d", 1.6, () => c.roundRect(lx - 3.5 + sw, -20, 7, 14, 2));
        P("#4a3324", 1.6, () => c.roundRect(lx - 4.5 + sw, -8, 11, 8, [3, 4, 1, 1]));
        c.fillStyle = "#6b4a33";
        c.fillRect(lx - 3 + sw, -7, 7, 1.6);
      }
      c.translate(0, bob);
      // coquillage rose dans le dos (point faible)
      c.save();
      c.translate(-12, -32);
      c.rotate(-0.25);
      P("#f2a7b8", 1.6, () => {
        c.moveTo(0, 9);
        c.quadraticCurveTo(-10, 4, -8, -6);
        c.quadraticCurveTo(0, -12, 8, -6);
        c.quadraticCurveTo(10, 4, 0, 9);
      });
      c.strokeStyle = "#d4778f";
      c.lineWidth = 1.1;
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
        c.beginPath();
        c.moveTo(0, 8);
        c.lineTo(Math.sin(a) * 9, 8 - Math.cos(a) * 15);
        c.stroke();
      }
      c.restore();
      // corps (combinaison usée, algues, bernacles)
      P("#7a7550", 1.8, () => c.roundRect(-11, -42, 22, 25, 7));
      c.fillStyle = "#5c8a4e";
      for (const [ax, ay, aw] of [
        [-9, -24, 7],
        [2, -21, 6],
        [-4, -38, 5],
      ]) {
        c.beginPath();
        c.ellipse(ax, ay, aw / 2, 2.2, 0.3, 0, 7);
        c.fill();
      }
      c.fillStyle = "#d9d2bd";
      for (const [bx, by] of [
        [6, -34],
        [8, -30],
        [-7, -30],
      ]) {
        c.beginPath();
        c.arc(bx, by, 1.3, 0, 7);
        c.fill();
      }
      // ceinture de plomb
      P("#4f5660", 1.4, () => c.roundRect(-11.5, -22, 23, 4.5, 1.5));
      // ancre et chaîne : bras avant
      const ang = 0.5 + lift * 2.3; // angle du bras depuis la verticale basse
      const sx = 7,
        sy = -36;
      const hx = sx + Math.sin(ang) * 14,
        hy = sy + Math.cos(ang) * 14;
      // chaîne (de la ceinture à l'ancre)
      c.strokeStyle = "#9aa3ad";
      c.lineWidth = 1.4;
      for (let k = 0; k <= 6; k++) {
        const u = k / 6,
          cx2 = -2 + (hx - -2) * u,
          cy2 = -20 + (hy + 6 - -20) * u + Math.sin(u * Math.PI) * 5 * (1 - lift);
        c.beginPath();
        c.ellipse(cx2, cy2, 1.6, 1.1, u * 3, 0, 7);
        c.stroke();
      }
      // ancre
      const dessinerAncre = () => {
        c.save();
        c.translate(hx, hy);
        c.rotate(lift * Math.PI);
        P("#5b6470", 1.6, () => {
          c.roundRect(-1.8, -2, 3.6, 22, 1);
        });
        P("#5b6470", 1.6, () => c.roundRect(-6, 1, 12, 3, 1));
        P("#5b6470", 1.6, () => {
          c.moveTo(-11, 15);
          c.quadraticCurveTo(-9, 24, 0, 24);
          c.quadraticCurveTo(9, 24, 11, 15);
          c.lineTo(8, 15);
          c.quadraticCurveTo(6, 20, 0, 20.5);
          c.quadraticCurveTo(-6, 20, -8, 15);
          c.closePath();
        });
        c.fillStyle = "#5b6470";
        c.strokeStyle = O;
        c.lineWidth = 1.4;
        for (const sxx of [-11, 11]) {
          c.beginPath();
          c.moveTo(sxx, 15);
          c.lineTo(sxx + (sxx < 0 ? -2 : 2), 10);
          c.lineTo(sxx + (sxx < 0 ? 3 : -3), 14);
          c.closePath();
          c.fill();
          c.stroke();
        }
        c.beginPath();
        c.arc(0, -3.5, 2.6, 0, 7);
        c.stroke();
        c.restore();
        // bras et gant
        c.strokeStyle = O;
        c.lineWidth = 6.4;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(hx, hy);
        c.stroke();
        c.strokeStyle = "#7a7550";
        c.lineWidth = 4;
        c.stroke();
        P("#4a3324", 1.4, () => c.arc(hx, hy, 3.2, 0, 7));
      };
      if (lift < 0.4) dessinerAncre();
      // casque de cuivre
      const hy0 = -52;
      P("#b8733a", 2, () => c.arc(1, hy0, 13, 0, 7));
      c.fillStyle = "#7a4520";
      c.beginPath();
      c.arc(1, hy0, 13, 0.2, Math.PI - 0.2);
      c.fill();
      c.fillStyle = "rgba(255,214,150,.75)";
      c.beginPath();
      c.ellipse(-4, hy0 - 6, 4, 2.4, -0.6, 0, 7);
      c.fill();
      // collerette et rivets
      P("#9a6030", 1.6, () => c.roundRect(-11, hy0 + 9, 24, 5, 2));
      c.fillStyle = "#e2b46a";
      for (const rx of [-8, -3, 2, 7, 11]) {
        c.beginPath();
        c.arc(rx, hy0 + 11.5, 0.9, 0, 7);
        c.fill();
      }
      // hublot avant vide
      P("#d4a94a", 1.8, () => c.arc(8, hy0 + 1, 7, 0, 7));
      c.fillStyle = "#11171d";
      c.beginPath();
      c.arc(8, hy0 + 1, 4.8, 0, 7);
      c.fill();
      c.fillStyle = "rgba(120,220,210," + (0.25 + 0.2 * Math.sin(t * 3)).toFixed(2) + ")";
      c.beginPath();
      c.arc(9.5, hy0 - 0.5, 1.4, 0, 7);
      c.fill();
      // petit hublot latéral
      P("#d4a94a", 1.2, () => c.arc(-4, hy0 + 2, 3.2, 0, 7));
      c.fillStyle = "#11171d";
      c.beginPath();
      c.arc(-4, hy0 + 2, 1.9, 0, 7);
      c.fill();
      if (lift >= 0.4) dessinerAncre();
      c.restore();
    }

    // ----- Combat contre le Scaphandrier enchaîné (réglages : REGLAGES.scaphandrier) -----
    // Il avance en traînant son ancre, la lève (armement), puis l'abat devant lui : il faut s'écarter.
    // Si l'ancre tombe sur la cloison fragile, elle la brise. Son coquillage rose, dans le dos, est son point faible.
    const scaph = { x: 300, face: -1, lift: 0, hurt: 0, hp: 0, etat: "attend", t: 0, coupCd: 0 };
    function scaphReset() {
      Object.assign(scaph, {
        x: 300,
        face: -1,
        lift: 0,
        hurt: 0,
        hp: REGLAGES.scaphandrier.pv,
        etat: "attend",
        t: 0,
      });
    }
    function scaphMessage(texte, duree = 3.2) {
      wreckVisit.message = texte;
      wreckVisit.messageUntil = gameTime + duree;
    }
    function scaphEnPortee() {
      return !partie.corsaire.vaincu && Math.abs(wreckVisit.x - scaph.x) < 34;
    }
    function frapperScaph() {
      if (!scaphEnPortee() || scaph.coupCd > 0 || paused) return;
      const R = REGLAGES.scaphandrier;
      scaph.coupCd = 0.5;
      const dos = Math.sign(wreckVisit.x - scaph.x) === -scaph.face;
      const d = R.coup * (dos ? R.dosMultiplicateur : 1);
      scaph.hp -= d;
      scaph.hurt = 1;
      wreckVisit.face = wreckVisit.x < scaph.x ? 0 : Math.PI;
      if (audioCtx) tone(dos ? 720 : 260, 0.08, dos ? "triangle" : "square", 0.05);
      if (dos) scaphMessage("Dans le coquillage ! Coup triple.", 1.4);
      if (scaph.hp <= 0) {
        partie.corsaire.vaincu = true;
        gainXp(R.xp);
        scaphMessage(
          partie.corsaire.cloison
            ? "Le Scaphandrier s’effondre. La cale est à toi."
            : "Le Scaphandrier s’effondre… mais la cloison tient toujours.",
          5,
        );
        if (audioCtx) tone(180, 0.5, "sawtooth", 0.06, 0, -120);
        saveGame();
      }
    }
    function updateScaph(dt) {
      const S = wreckVisit,
        R = REGLAGES.scaphandrier;
      scaph.hurt = Math.max(0, scaph.hurt - dt * 4);
      scaph.coupCd = Math.max(0, scaph.coupCd - dt);
      if (partie.corsaire.vaincu) return;
      const dx = S.x - scaph.x,
        d = Math.abs(dx);
      scaph.t += dt;
      if (scaph.etat === "attend") {
        if (d < 170) {
          scaph.etat = "marche";
          scaphMessage("Le Scaphandrier se met en marche… Vise le coquillage dans son dos !");
        }
      } else if (scaph.etat === "marche") {
        scaph.face = dx > 0 ? 1 : -1;
        scaph.lift = Math.max(0, scaph.lift - dt * 3);
        if (d > 40) scaph.x += scaph.face * 18 * dt;
        else {
          scaph.etat = "leve";
          scaph.t = 0;
        }
      } else if (scaph.etat === "leve") {
        scaph.lift = Math.min(1, scaph.t / R.armement);
        if (scaph.t >= R.armement) {
          scaph.etat = "frappe";
          scaph.t = 0;
          // coup d'ancre devant lui
          const devant = (x) => (x - scaph.x) * scaph.face;
          const p = devant(S.x);
          if (p > -4 && p < R.portee) {
            piedPv(piedPv() - R.ancre);
            shake = Math.max(shake, 0.3);
            if (window.haptic) haptic("heavy");
            scaphMessage("L’ancre te frappe ! (−" + R.ancre + ")", 1.6);
          }
          const c = devant(CORSAIR_CLOISON);
          if (!partie.corsaire.cloison && c > 0 && c < R.portee + 8) {
            partie.corsaire.cloison = true;
            scaphMessage("L’ancre fracasse la cloison ! Le passage est ouvert.", 4);
            if (audioCtx) noise(0.5, 0.12, 300);
            saveGame();
          }
          if (audioCtx) noise(0.25, 0.1, 160);
          if (piedPv() <= 0) {
            piedPv(50);
            scaphReset();
            leaveWreck();
            toast.textContent = "Assommé par l’ancre… Tu te réveilles à bord.";
            toast.style.color = "#ffd0c0";
            biomeBannerT = 3.4;
          }
        }
      } else if (scaph.etat === "frappe") {
        scaph.lift = Math.max(0, 1 - scaph.t * 5);
        if (scaph.t > 0.9) scaph.etat = "marche";
      }
    }
    function ouvrirTresorCorsaire() {
      if (!partie.corsaire.cloison || partie.corsaire.tresor) return;
      const R = REGLAGES.scaphandrier,
        tx = CORSAIR_SCENE.tresor;
      const besoin = [
        ["r:casque-scaphandrier", 1],
        ["r:perlen", R.perlesNoires],
        ["r:lingot", R.lingots],
      ];
      if (!besoin.every(([id, n]) => spaceFor(id, n))) {
        scaphMessage("Ton sac est trop plein pour le trésor.");
        return;
      }
      const or = R.or[0] + ((Math.random() * (R.or[1] - R.or[0] + 1)) | 0);
      partie.gold += or;
      showGold();
      for (const [id, n] of besoin) addRes(id, n);
      partie.corsaire.tresor = true;
      scaphMessage(
        "Trésor du corsaire : " + or + " or, perles noires, lingots et un casque de scaphandrier !",
        5,
      );
      if (audioCtx) tone(660, 0.3, "triangle", 0.06, 0, 220);
      saveGame();
      void tx;
    }
    function drawCorsaire() {
      const c = ctx,
        S = wreckVisit,
        { scale, left, floor } = wreckFrame(),
        L = CORSAIR_SCENE.length,
        brisee = partie.corsaire.cloison;
      const bg = c.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#1b2d33");
      bg.addColorStop(0.6, "#22383d");
      bg.addColorStop(1, "#0f1d22");
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);
      c.save();
      c.translate(-left * scale, floor);
      c.scale(scale, scale);
      // paroi de bordages
      const wall = c.createLinearGradient(0, -140, 0, 20);
      wall.addColorStop(0, "#2e2621");
      wall.addColorStop(0.45, "#5e4636");
      wall.addColorStop(1, "#2a2420");
      c.fillStyle = wall;
      c.fillRect(0, -140, L, 160);
      c.strokeStyle = "#2b1f19";
      c.lineWidth = 1.4;
      for (let y = -132; y < 0; y += 12) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(L, y);
        c.stroke();
      }
      // haut de la cale : pont supérieur, poutres, cordages et filets qui pendent
      c.fillStyle = "#1f1813";
      c.fillRect(0, -300, L, 160);
      for (let x = 0; x < L; x += 26) {
        c.fillStyle = (x / 26) % 2 ? "#2c221b" : "#33271f";
        c.fillRect(x, -300, 24, 150);
        // jours entre les planches du pont : fins rais de lumière brumeuse
        const a = 0.1 + 0.06 * Math.sin(gameTime * 0.8 + x);
        c.fillStyle = "rgba(200,225,230," + a.toFixed(3) + ")";
        c.fillRect(x + 24, -300, 2, 158);
      }
      for (const x of [40, 230, 430]) {
        const g2 = c.createLinearGradient(x, -150, x + 40, 0);
        g2.addColorStop(0, "rgba(210,232,236,.10)");
        g2.addColorStop(1, "rgba(210,232,236,0)");
        c.fillStyle = g2;
        c.beginPath();
        c.moveTo(x, -150);
        c.lineTo(x + 10, -150);
        c.lineTo(x + 70, 0);
        c.lineTo(x + 40, 0);
        c.closePath();
        c.fill();
      }
      c.strokeStyle = "#140e0a";
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(0, -146);
      c.lineTo(L, -146);
      c.stroke();
      c.strokeStyle = "#6b4c35";
      c.lineWidth = 5;
      c.stroke();
      for (const x of [20, 130, 300, 360, 510]) {
        c.fillStyle = "#4b3526";
        c.strokeStyle = "#140e0a";
        c.lineWidth = 1.5;
        c.beginPath();
        c.roundRect(x - 6, -158, 12, 18, 2);
        c.fill();
        c.stroke();
      }
      // cordages qui pendent (balancement léger)
      for (const [x, len, ph] of [
        [95, 70, 0],
        [150, 46, 1.4],
        [330, 84, 2.2],
        [455, 58, 3.1],
        [575, 66, 4],
      ]) {
        const sw = Math.sin(gameTime * 1.1 + ph) * 4;
        c.strokeStyle = "#8a7656";
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(x, -146);
        c.quadraticCurveTo(x + sw * 0.5, -146 + len * 0.5, x + sw, -146 + len);
        c.stroke();
        c.fillStyle = "#6e5c42";
        c.beginPath();
        c.arc(x + sw, -146 + len, 2.6, 0, 7);
        c.fill();
      }
      // filet de pêche suspendu avec ses flotteurs
      {
        const fx = 500,
          sw = Math.sin(gameTime * 0.9) * 3;
        c.strokeStyle = "rgba(170,150,115,.75)";
        c.lineWidth = 0.9;
        for (let i = 0; i <= 6; i++) {
          c.beginPath();
          c.moveTo(fx - 30 + i * 10, -146);
          c.quadraticCurveTo(fx - 26 + i * 9 + sw, -120, fx - 14 + i * 5 + sw, -96);
          c.stroke();
        }
        for (let j = 1; j <= 4; j++) {
          c.beginPath();
          c.moveTo(fx - 30 + j * 2 + sw * (j / 4), -146 + j * 12);
          c.quadraticCurveTo(fx + sw * (j / 4), -140 + j * 13, fx + 30 - j * 4 + sw * (j / 4), -146 + j * 12);
          c.stroke();
        }
        for (const [bx, by] of [
          [fx - 12, -100],
          [fx + 8, -104],
        ]) {
          c.fillStyle = "#c8a24a";
          c.strokeStyle = "#5a4520";
          c.beginPath();
          c.arc(bx + sw, by, 3.4, 0, 7);
          c.fill();
          c.stroke();
        }
      }
      // membrures (grandes côtes du navire)
      for (const x of [70, 170, 260, 470, 560]) {
        c.strokeStyle = "#241a14";
        c.lineWidth = 12;
        c.beginPath();
        c.moveTo(x - 8, -146);
        c.quadraticCurveTo(x + 4, -70, x, 0);
        c.stroke();
        c.strokeStyle = "#7a5638";
        c.lineWidth = 6;
        c.stroke();
      }
      // brume qui traîne
      for (let i = 0; i < 4; i++) {
        const x = ((gameTime * (6 + i * 2) + i * 170) % (L + 120)) - 60;
        c.fillStyle = "rgba(190,215,220,.07)";
        c.beginPath();
        c.ellipse(x, -30 - i * 20, 70, 14, 0, 0, 7);
        c.fill();
      }
      // treuil à chaîne (Pont inférieur)
      c.fillStyle = "#4a3324";
      c.strokeStyle = "#20150e";
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(190, -38, 46, 38, 4);
      c.fill();
      c.stroke();
      c.fillStyle = "#6b6f75";
      c.beginPath();
      c.ellipse(213, -26, 18, 12, 0, 0, 7);
      c.fill();
      c.stroke();
      c.strokeStyle = "#9aa3ad";
      c.lineWidth = 1.3;
      for (let k = 0; k < 9; k++) {
        c.beginPath();
        c.ellipse(200 + k * 3.2, -26 + Math.sin(k) * 1.5, 1.8, 3.2, 0.4, 0, 7);
        c.stroke();
      }
      // lanterne de cale suspendue (lueur verte)
      const lx = 250,
        ly = -112;
      c.strokeStyle = "#20150e";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(lx, -140);
      c.lineTo(lx, ly - 10);
      c.stroke();
      const g = c.createRadialGradient(lx, ly, 2, lx, ly, 70);
      g.addColorStop(0, "rgba(130,240,190,.35)");
      g.addColorStop(1, "rgba(130,240,190,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(lx, ly, 70, 0, 7);
      c.fill();
      c.fillStyle = "#5fd1a4";
      c.strokeStyle = "#1f4a3a";
      c.beginPath();
      c.roundRect(lx - 6, ly - 9, 12, 16, 3);
      c.fill();
      c.stroke();
      c.fillStyle = "#3a2a1e";
      c.fillRect(lx - 7, ly - 11, 14, 3);
      // cloison fragile (intacte ou brisée)
      const cx = CORSAIR_CLOISON;
      if (!brisee) {
        for (let k = 0; k < 6; k++) {
          c.fillStyle = k % 2 ? "#6b4a33" : "#5f412d";
          c.strokeStyle = "#20150e";
          c.lineWidth = 1.5;
          c.beginPath();
          c.roundRect(cx - 9, -136 + k * 23, 18, 22, 2);
          c.fill();
          c.stroke();
        }
        c.strokeStyle = "rgba(240,210,160,.55)";
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(cx - 4, -70);
        c.lineTo(cx + 3, -58);
        c.lineTo(cx - 2, -44);
        c.lineTo(cx + 4, -30);
        c.stroke();
      } else {
        c.fillStyle = "#5f412d";
        c.strokeStyle = "#20150e";
        c.lineWidth = 1.5;
        for (const [x, y, a] of [
          [cx - 14, -6, -0.4],
          [cx + 10, -4, 0.5],
          [cx - 2, -3, 0.1],
        ]) {
          c.save();
          c.translate(x, y);
          c.rotate(a);
          c.beginPath();
          c.roundRect(-12, -3, 24, 6, 2);
          c.fill();
          c.stroke();
          c.restore();
        }
        c.beginPath();
        c.roundRect(cx - 9, -136, 18, 40, 2);
        c.fill();
        c.stroke();
      }
      // coffre du corsaire (Cale au trésor)
      const tx = CORSAIR_SCENE.tresor;
      c.fillStyle = partie.corsaire.tresor ? "#4a3324" : "#7a4a28";
      c.strokeStyle = "#20150e";
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(tx - 18, -22, 36, 22, 3);
      c.fill();
      c.stroke();
      c.fillStyle = partie.corsaire.tresor ? "#3a2a1e" : "#8a5530";
      c.beginPath();
      c.roundRect(tx - 18, partie.corsaire.tresor ? -30 : -30, 36, 10, [6, 6, 1, 1]);
      c.fill();
      c.stroke();
      c.fillStyle = "#e0b04a";
      c.fillRect(tx - 3, -24, 6, 7);
      if (!partie.corsaire.tresor) {
        const sh = 0.5 + 0.5 * Math.sin(gameTime * 3);
        c.fillStyle = "rgba(255,220,120," + (0.35 * sh).toFixed(2) + ")";
        c.beginPath();
        c.arc(tx, -26, 22, 0, 7);
        c.fill();
      }
      // le Scaphandrier
      corsaireBtn.hidden = true;
      if (partie.corsaire.vaincu) {
        // le casque vide du Scaphandrier, renversé sur le plancher
        c.save();
        c.translate(scaph.x, -5);
        c.rotate(0.5);
        c.fillStyle = "#8a5a2e";
        c.strokeStyle = "#2b1c12";
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(0, 0, 7, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = "#11171d";
        c.beginPath();
        c.arc(3, 0, 2.6, 0, 7);
        c.fill();
        c.restore();
      }
      if (!partie.corsaire.vaincu)
        drawScaphandrier(c, scaph.x, 0, 0.55, scaph.face, scaph.lift, gameTime, scaph.hurt);
      drawWalkingAdventurer(c, S.x, 1, S.face, S.walk, S.moving, ADVENTURER_SCALE);
      if (!partie.corsaire.vaincu && scaph.etat !== "attend") {
        const pv = Math.max(0, scaph.hp) / REGLAGES.scaphandrier.pv;
        c.fillStyle = "rgba(10,14,18,.8)";
        c.beginPath();
        c.roundRect(scaph.x - 22, -52, 44, 6, 3);
        c.fill();
        c.fillStyle = "#e0624f";
        c.beginPath();
        c.roundRect(scaph.x - 21, -51, 42 * pv, 4, 2);
        c.fill();
      }
      // eau au fond de la cale
      c.fillStyle = "rgba(60,110,115,.45)";
      c.fillRect(0, -4 + Math.sin(gameTime * 1.5) * 1, L, 24);
      c.restore();
      // tes points de vie pendant le combat
      if (!partie.corsaire.vaincu && scaph.etat !== "attend") {
        const pv = Math.max(0, piedPv()) / 100;
        c.save();
        c.fillStyle = "rgba(10,14,18,.75)";
        c.beginPath();
        c.roundRect(W / 2 - 70, H * 0.17, 140, 16, 8);
        c.fill();
        c.fillStyle = pv > 0.35 ? "#6fcf8b" : "#e0624f";
        c.beginPath();
        c.roundRect(W / 2 - 68, H * 0.17 + 2, 136 * pv, 12, 6);
        c.fill();
        c.font = "700 10px Nunito, system-ui, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = "#fff";
        c.fillText("Toi · " + Math.max(0, Math.round(piedPv())) + " / 100", W / 2, H * 0.17 + 8);
        c.restore();
      }
      if (S.messageUntil > gameTime) {
        c.save();
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = "700 13px Nunito, system-ui, sans-serif";
        c.fillStyle = "#173436";
        c.beginPath();
        c.roundRect(10, H * 0.76, W - 20, 35, 9);
        c.fill();
        c.fillStyle = "#fff1d2";
        c.fillText(S.message, W * 0.5, H * 0.76 + 17.5, W - 34);
        c.restore();
      }
    }

    // Reliques du monde et hauts-fonds accessibles avec les bottes.
    function shoreRelicPoint(is, a, ratio) {
      const r = radiusAt(is, a) * ratio;
      return { is, a, x: is.x + Math.cos(a) * r, y: is.y + Math.sin(a) * r };
    }
    const whaleIsland = islands
      .filter((is) => is.b === 0 && !is.home && is.kind !== "epave")
      .sort((a, b) => homeCoastDistance(a.x, a.y) - homeCoastDistance(b.x, b.y))[0];
    const rescueShore = whaleIsland
      ? shoreRelicPoint(whaleIsland, Math.atan2(HOME.y - whaleIsland.y, HOME.x - whaleIsland.x) - 0.7, 0.87)
      : null;
    const rescuePost = rescueShore ? shoreRelicPoint(rescueShore.is, rescueShore.a + 0.23, 0.76) : null;
    const whaleSide = rescueShore && Math.cos(rescueShore.a) > 0 ? -1 : 1;
    const whaleRescueBtn = document.getElementById("whaleRescueBtn");
    function rescueAction() {
      if (
        !rescueShore ||
        !foot.on ||
        foot.is !== rescueShore.is ||
        fish.mode !== "idle" ||
        !canUseShoreAction()
      )
        return null;
      if (partie.whaleRescueStage === 3 && foundRelics.has(CAPTAIN_RING)) return null;
      const post = partie.whaleRescueStage === 1 || partie.whaleRescueStage === 3;
      const point = post ? rescuePost : rescueShore;
      return Math.hypot(foot.x - point.x, foot.y - point.y) < 70
        ? { point, part: post ? "post" : "mouth" }
        : null;
    }
    function syncWhaleRescue() {
      const action = rescueAction();
      whaleRescueBtn.hidden = !action || !wreckEnterBtn.hidden;
      if (action) {
        const label = [
          "Examiner la baleine",
          "Détacher le cordage",
          "Entrer dans la bouche",
          "Récupérer l’anneau",
        ][partie.whaleRescueStage];
        if (whaleRescueBtn.textContent !== label) whaleRescueBtn.textContent = label;
      }
    }
    whaleRescueBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    whaleRescueBtn.addEventListener("click", () => {
      const action = rescueAction();
      if (!action) return;
      touch = null;
      foot.goal = { ...action.point, part: action.part, k: "whaleRescue" };
    });
    function whaleRescueStep(P) {
      if (!foot.on || foot.is !== rescueShore?.is) return;
      if (partie.whaleRescueStage === 0 && P.part === "mouth") {
        partie.whaleRescueStage = 1;
        shoreRescueMessage(
          "Elle recrache des coquillages. Un vieux bouchon est coincé entre ses dents. Détache d’abord le cordage du piquet sur la plage.",
        );
      } else if (partie.whaleRescueStage === 1 && P.part === "post") {
        partie.whaleRescueStage = 2;
        shoreRescueMessage("La baleine entrouvre la bouche. Touche-la pour aller chercher le bouchon.");
      } else if (partie.whaleRescueStage === 2 && P.part === "mouth") {
        biomeBannerT = toastT = 0;
        toast.style.opacity = 0;
        beginHullVisit(WHALE_SCENE);
      } else if (partie.whaleRescueStage === 3 && P.part === "post") takeRescueRing();
      else if (partie.whaleRescueStage === 1)
        shoreRescueMessage("Le cordage est trop tendu. Il faut d’abord détacher le piquet.");
      saveGame();
    }
    function removeWhaleCork() {
      if (partie.whaleRescueStage !== 2 || partie.whaleCorkRemoved) return;
      partie.whaleCorkRemoved = true;
      saveGame();
      if (audioCtx) {
        noise(0.16, 0.1, 450);
        tone(630, 0.16, "triangle", 0.055);
      }
      wreckAction.hidden = true;
      wreckExitBtn.textContent = "Retour sur la plage";
    }
    function finishWhaleRescue() {
      if (partie.whaleRescueStage !== 2 || !partie.whaleCorkRemoved) return;
      partie.whaleRescueStage = 3;
      partie.whaleCorkRemoved = false;
      whaleReleaseAt = gameTime;
      splashAt(rescueShore.x, rescueShore.y, 17, 0.9);
      shoreRescueMessage("La baleine regagne le large. Un anneau glisse du nœud.");
      takeRescueRing();
      saveGame();
    }
    function shoreRescueMessage(message) {
      toast.textContent = message;
      toast.style.color = "#fff1ce";
      biomeBannerT = 4;
    }
    function takeRescueRing() {
      if (foundRelics.has(CAPTAIN_RING)) return;
      if (discoverRelic(CAPTAIN_RING)) victory("ANNEAU DU CAPITAINE", "À équiper dans Personnage");
      else shoreRescueMessage("Ton sac est plein. L’anneau reste près du piquet.");
    }
    function tapWhaleRescue(x, y) {
      const P = rescueShore,
        Q = rescuePost;
      if (!P || foot.is !== P.is) return false;
      const nearPost = Math.hypot(x - Q.x, y - (Q.y - 10)) < 24;
      const nearMouth = Math.hypot(x - P.x, y - (P.y - 13)) < 30;
      const nearBody = Math.hypot(x - (P.x - whaleSide * 49), y - (P.y - 25)) < 60;
      const post =
        (partie.whaleRescueStage === 1 && nearPost) ||
        (partie.whaleRescueStage === 3 && !foundRelics.has(CAPTAIN_RING) && nearPost);
      if (post) {
        foot.goal = { ...Q, k: "whaleRescue", part: "post" };
        return true;
      }
      if (partie.whaleRescueStage < 3 && (nearMouth || nearBody)) {
        foot.goal = { ...P, k: "whaleRescue", part: "mouth" };
        return true;
      }
      return false;
    }
    function drawWhaleMouth() {
      const c = ctx,
        S = wreckVisit,
        { scale, left, floor } = wreckFrame(),
        { exit, cork, length } = S.scene;
      const backdrop = c.createLinearGradient(0, 0, 0, H);
      backdrop.addColorStop(0, "#232f3b");
      backdrop.addColorStop(0.56, "#414854");
      backdrop.addColorStop(1, "#232d35");
      c.fillStyle = backdrop;
      c.fillRect(0, 0, W, H);
      c.save();
      c.translate(-left * scale, floor);
      c.scale(scale, scale);
      const jaw = new Path2D();
      jaw.moveTo(2, -44);
      jaw.quadraticCurveTo(4, -71, 36, -82);
      jaw.quadraticCurveTo(79, -99, 128, -77);
      jaw.quadraticCurveTo(161, -64, 157, -23);
      jaw.quadraticCurveTo(153, 17, 125, 21);
      jaw.quadraticCurveTo(61, 29, 22, 18);
      jaw.quadraticCurveTo(2, 12, 2, -44);
      jaw.closePath();
      c.save();
      c.clip(jaw);
      const wall = c.createRadialGradient(27, -40, 3, 53, -37, 116);
      wall.addColorStop(0, "#b4817c");
      wall.addColorStop(0.55, "#785063");
      wall.addColorStop(1, "#423443");
      c.fillStyle = wall;
      c.fillRect(0, -98, length, 130);
      adventurerForm(
        c,
        "#875163",
        () => {
          c.moveTo(3, -53);
          c.quadraticCurveTo(39, -91, 92, -86);
          c.quadraticCurveTo(127, -81, 154, -59);
          c.quadraticCurveTo(89, -79, 42, -62);
          c.quadraticCurveTo(22, -57, 3, -44);
        },
        "#654654",
      );
      adventurerForm(
        c,
        "#ad737b",
        () => {
          c.moveTo(0, 1);
          c.quadraticCurveTo(42, 9, 81, 0);
          c.quadraticCurveTo(114, -11, 156, -2);
          c.lineTo(157, 25);
          c.lineTo(0, 28);
        },
        "#674a57",
      );
      adventurerLine(c, "#ce9190", 1.35, () => {
        c.moveTo(0, 10);
        c.quadraticCurveTo(55, 14, 87, 6);
        c.quadraticCurveTo(120, 0, 151, 4);
      });
      adventurerForm(
        c,
        "#a7c7ad",
        () => {
          c.moveTo(8, 5);
          c.lineTo(9, -43);
          c.quadraticCurveTo(16, -61, 31, -59);
          c.quadraticCurveTo(47, -54, 44, -26);
          c.lineTo(39, 2);
          c.quadraticCurveTo(25, 8, 8, 5);
        },
        "#8a6569",
      );
      adventurerForm(
        c,
        "#e1ca96",
        () => {
          c.moveTo(9, -10);
          c.quadraticCurveTo(22, -16, 43, -11);
          c.lineTo(40, 4);
          c.lineTo(8, 5);
        },
        null,
      );
      c.drawImage(softDot("255,224,157"), 2, -55, 64, 64);
      for (const [x, y, w, h] of [
        [47, -61, 7, 11],
        [62, -66, 8, 13],
        [79, -68, 9, 13],
        [97, -64, 9, 21],
        [116, -61, 9, 22],
        [134, -53, 7, 12],
      ]) {
        adventurerForm(
          c,
          "#e4d9b9",
          () => {
            c.moveTo(x, y);
            c.quadraticCurveTo(x + 1, y + h, x + w * 0.45, y + h);
            c.quadraticCurveTo(x + w * 0.85, y + h, x + w, y);
          },
          "#805c5d",
        );
        adventurerLine(c, "#fff1d2", 0.9, () => {
          c.moveTo(x + 2, y + 3);
          c.lineTo(x + w * 0.4, y + h - 3);
        });
      }
      if (!partie.whaleCorkRemoved) {
        c.drawImage(softDot("247,197,96"), cork - 17, -57, 35, 35);
        iconOval(c, cork + 1, -42, 6.5, 4, "#ae7a4e", -0.24, "#563c37");
        iconOval(c, cork + 5, -43, 2.5, 3.2, "#d5a474", -0.25, "#65463b");
        adventurerLine(c, "#b78d63", 1.7, () => {
          c.moveTo(cork - 6, -41);
          c.quadraticCurveTo(cork - 10, -33, cork - 1, -32);
          c.quadraticCurveTo(cork + 2, -33, cork - 1, -36);
        });
        iconOval(c, cork - 1, -35, 2.9, 2.1, "#eed394", -0.35, "#7b5a42");
      }
      const shadows = [
        [36, 14],
        [68, 15],
        [121, 13],
        [144, 9],
      ];
      for (const [x, y] of shadows) iconOval(c, x, y, 5, 1.2, "rgba(236,196,181,.19)", -0.13);
      drawRoomPlayer(c, S);
      c.restore();
      c.strokeStyle = "#513d4a";
      c.lineWidth = 3;
      c.stroke(jaw);
      c.restore();
    }
    function drawRescueWhale(ox, oy) {
      const P = rescueShore,
        Q = rescuePost;
      if (!P || Math.abs(P.x + ox - W * 0.5) > W * 0.5 + 245 || Math.abs(P.y + oy - H * 0.5) > H * 0.5 + 185)
        return;
      const elapsed = gameTime - whaleReleaseAt;
      const x = P.x + ox,
        y = P.y + oy;
      if (partie.whaleRescueStage < 3 || elapsed < 6) {
        const facing = whaleSide,
          travel = partie.whaleRescueStage === 3 ? elapsed : 0,
          rock = Math.sin(gameTime * 2.1);
        const xx = x + Math.cos(P.a) * travel * 23,
          yy = y + Math.sin(P.a) * travel * 23;
        ctx.save();
        ctx.translate(xx, yy);
        ctx.scale(facing, 1);
        ctx.globalAlpha = 1 - Math.max(0, travel - 4) * 0.5;
        iconOval(ctx, -54, 4, 68, 11, "rgba(27,54,62,.34)", -0.06);
        const skin = ctx.createLinearGradient(0, -62, 0, 8);
        skin.addColorStop(0, "#446879");
        skin.addColorStop(0.52, "#597f8d");
        skin.addColorStop(1, "#9badac");
        // La silhouette reste de profil, même quand la baleine s’éloigne.
        adventurerForm(
          ctx,
          skin,
          () => {
            ctx.moveTo(8, -23);
            ctx.bezierCurveTo(7, -54, -22, -65, -59, -57);
            ctx.bezierCurveTo(-86, -55, -106, -45, -120, -40);
            ctx.bezierCurveTo(-133, -42, -145, -48 - rock * 2, -150, -40 - rock * 2);
            ctx.quadraticCurveTo(-141, -28, -125, -29);
            ctx.quadraticCurveTo(-144, -24, -143, -12);
            ctx.quadraticCurveTo(-126, -11, -115, -25);
            ctx.bezierCurveTo(-93, -19, -70, 3, -37, 4);
            ctx.bezierCurveTo(-19, 4, 8, -7, 8, -23);
          },
          "#29434e",
        );
        adventurerForm(
          ctx,
          "#b2b9ad",
          () => {
            ctx.moveTo(7, -14);
            ctx.quadraticCurveTo(-21, -17, -54, -12);
            ctx.quadraticCurveTo(-85, -13, -110, -25);
            ctx.bezierCurveTo(-88, -11, -68, 3, -37, 3);
            ctx.quadraticCurveTo(-13, 2, 7, -14);
          },
          null,
        );
        adventurerForm(
          ctx,
          "#507580",
          () => {
            ctx.moveTo(-43, -24);
            ctx.quadraticCurveTo(-70, -23, -82, -2);
            ctx.quadraticCurveTo(-73, 10, -44, -4);
            ctx.quadraticCurveTo(-34, -13, -34, -22);
          },
          "#354f55",
        );
        adventurerLine(ctx, "#91a8a6", 1.1, () => {
          ctx.moveTo(-41, -22);
          ctx.quadraticCurveTo(-63, -18, -75, -3);
        });
        adventurerLine(ctx, "#a3b2ad", 2.25, () => {
          ctx.moveTo(-7, -42);
          ctx.bezierCurveTo(-31, -62, -78, -54, -105, -40);
        });
        adventurerLine(ctx, "#365763", 1.9, () => {
          ctx.moveTo(6, -18);
          ctx.quadraticCurveTo(-9, -12, -31, -19);
        });
        for (let i = 0; i < 4; i++)
          adventurerLine(ctx, "#849591", 0.9, () => {
            ctx.moveTo(2 - i * 5, -13);
            ctx.quadraticCurveTo(-4 - i * 5, -9, -20 - i * 5, -6);
          });
        iconOval(ctx, -16, -28, 3.1, 2.35, "#273a42", -0.17, "#b7c5b6");
        iconOval(ctx, -15, -28.6, 0.72, 0.65, "#fff2c7");
        iconOval(ctx, -43, -57, 4, 1.5, "#365360", -0.07);
        for (const [px, py] of [
          [-53, -36],
          [-59, -31],
          [-72, -42],
          [-83, -34],
          [-95, -36],
          [-5, -34],
        ])
          iconOval(ctx, px, py, 1.2, 0.85, "#9ab1af");
        if (partie.whaleRescueStage === 2) {
          adventurerForm(
            ctx,
            "#5c3c46",
            () => {
              ctx.moveTo(7, -19);
              ctx.quadraticCurveTo(-8, -18, -26, -17);
              ctx.quadraticCurveTo(-16, -9, 4, -7);
              ctx.quadraticCurveTo(9, -9, 7, -19);
            },
            "#35434b",
          );
          adventurerLine(ctx, "#d4c5ad", 1.65, () => {
            ctx.moveTo(-17, -15);
            ctx.quadraticCurveTo(-5, -16, 5, -17);
          });
        }
        if (partie.whaleRescueStage < 3 && !partie.whaleCorkRemoved) {
          adventurerLine(ctx, "#936447", 3.5, () => {
            ctx.moveTo(-1, -17);
            ctx.quadraticCurveTo(6, -18, 1, -10);
            ctx.quadraticCurveTo(-8, -11, -5, -17);
          });
          adventurerLine(ctx, "#dbc48d", 1.15, () => {
            ctx.moveTo(-1, -17);
            ctx.quadraticCurveTo(5, -16, 1, -12);
          });
          iconOval(ctx, 3, -15, 5.5, 3.2, "#b88457", 0.35, "#593e33");
          iconOval(ctx, 5, -14, 2.6, 2.8, "#ddae71", 0.35, "#76523c");
          if (partie.whaleRescueStage === 0) {
            const spit = (gameTime * 0.38) % 1;
            if (spit < 0.62) {
              const p = spit / 0.62;
              iconOval(
                ctx,
                9 + p * 27,
                -15 - Math.sin(p * Math.PI) * 16 + p * 20,
                3.1,
                2.2,
                "#e9bd9c",
                p * 4,
                "#9d624d",
              );
            }
          }
        }
        const plume = (gameTime % 4.4) / 4.4;
        if (plume < 0.36) {
          const growth = plume / 0.36;
          ctx.save();
          ctx.globalAlpha *= Math.sin(growth * Math.PI) * 0.85;
          for (const k of [-2, -1, 0, 1, 2]) {
            const dx = k * (5 + growth * 8),
              dy = 24 + growth * 41 - Math.abs(k) * 5;
            adventurerLine(ctx, "#defff8", 1.4, () => {
              ctx.moveTo(-43, -58);
              ctx.quadraticCurveTo(-43 + dx * 0.36, -58 - dy, -43 + dx, -56 - dy * 0.65);
            });
            iconOval(ctx, -43 + dx, -56 - dy * 0.65, 2, 2, "#e7fff9");
          }
          ctx.restore();
        }
        for (const [px, py, length] of [
          [-121, 0, 22],
          [-86, 7, 19],
          [-49, 11, 25],
          [-1, 3, 16],
        ]) {
          adventurerLine(ctx, "rgba(226,247,233,.78)", 1.6, () => {
            ctx.moveTo(px, py);
            ctx.quadraticCurveTo(px + length * 0.45, py - 1.8 + rock * 0.75, px + length, py);
          });
        }
        ctx.restore();
        if (partie.whaleRescueStage < 2) {
          adventurerLine(ctx, "#78523b", 2.6, () => {
            ctx.moveTo(x, y - 13);
            ctx.quadraticCurveTo(
              (P.x + Q.x) * 0.5 + ox,
              (P.y + Q.y) * 0.5 + oy + 12,
              Q.x + ox,
              Q.y + oy - 12,
            );
          });
          adventurerLine(ctx, "#d9b980", 1.15, () => {
            ctx.moveTo(x, y - 13);
            ctx.quadraticCurveTo(
              (P.x + Q.x) * 0.5 + ox,
              (P.y + Q.y) * 0.5 + oy + 12,
              Q.x + ox,
              Q.y + oy - 12,
            );
          });
        }
      }
      if (partie.whaleRescueStage < 3 || !foundRelics.has(CAPTAIN_RING)) {
        wreckTimber(ctx, Q.x + ox, Q.y + oy + 2, 20, 4, -Math.PI / 2, "#8d6a49");
        if (partie.whaleRescueStage === 3)
          iconOval(ctx, Q.x + ox + 6, Q.y + oy, 3.2, 2.2, "#ccb475", -0.2, "#654b2f");
      }
      if (foot.on && foot.is === P.is && Math.hypot(foot.x - P.x, foot.y - P.y) < 165) {
        if (partie.whaleRescueStage === 1) speech(Q.x + ox, Q.y + oy - 28, "Détacher le cordage", 1);
        else if (partie.whaleRescueStage === 3 && !foundRelics.has(CAPTAIN_RING))
          speech(Q.x + ox, Q.y + oy - 28, "Récupérer l’anneau", 1);
        else if (partie.whaleRescueStage < 3)
          speech(
            x - whaleSide * 18,
            y - 73,
            partie.whaleRescueStage === 2 ? "Entrer dans la bouche" : "Baleine échouée",
            1,
          );
      } else if (!foot.on && partie.whaleRescueStage < 3 && Math.hypot(boat.x - P.x, boat.y - P.y) < 280) {
        speech(x - whaleSide * 18, y - 73, "Baleine échouée", 1);
      }
    }

    const polarWatch = pickCoastalSite(
      islands
        .filter((I) => I.b === 2)
        .sort((A, B) => homeCoastDistance(A.x, A.y) - homeCoastDistance(B.x, B.y)),
      115,
      (P) => biomeAt(P.x, P.y) === 2,
    );
    const watchCache = polarWatch
      ? { ...shoreRelicPoint(polarWatch.is, polarWatch.a, 0.74), id: WATCH_BROOCH }
      : null;
    const bootsCache = mangrovePass
      ? { ...shoreRelicPoint(mangrovePass.is, mangrovePass.a + 1.32, 0.79), id: MANGROVE_BOOTS }
      : null;
    const mangroveChannels = mangrovePass
      ? [0, -0.58].flatMap((offset) => {
          const P = shoreRelicPoint(mangrovePass.is, mangrovePass.a + offset, 0.8);
          const E = offset
            ? coastalSite(P.is, P.a - Math.atan2(P.is.y - HOME.y, P.is.x - HOME.x), 63)
            : mangrovePass;
          if (!freeWater(E.x, E.y)) return [];
          const dx = E.x - P.x,
            dy = E.y - P.y,
            length = Math.hypot(dx, dy);
          return [{ ...P, end: E, dx: dx / length, dy: dy / length, length }];
        })
      : [];
    const shoalCache = mangroveChannels[0]?.end;
    // Chaque pièce se trouve en explorant un endroit identifiable de l’archipel.
    const FISHING_PLACES = [
      mangroveChannels[0] && {
        ...mangroveChannels[0].end,
        id: FISH_BOOTS,
        label: "Caisse du banc de vase",
        wet: true,
        art: "crate",
      },
      mangroveChannels[1] && {
        ...mangroveChannels[1].end,
        id: CORK_FLOAT,
        label: "Nasse échouée",
        wet: true,
        art: "trap",
      },
      polarWatch && {
        ...shoreRelicPoint(polarWatch.is, polarWatch.a + 0.72, 0.77),
        id: FISH_HAT,
        label: "Balise polaire renversée",
        art: "beacon",
      },
      mistWreck && {
        ...shoreRelicPoint(mistWreck.is, mistWreck.a + 0.22, 0.78),
        id: FISH_CAPE,
        label: "Cabine échouée des brumes",
        art: "cabin",
      },
      reefCove && {
        ...shoreRelicPoint(reefCove.is, reefCove.a + 0.54, 0.87),
        id: PEARL_AMULET,
        label: "Grotte de nacre",
        low: true,
        art: "grotto",
      },
    ].filter(Boolean);
    function drawFishingRelicSite(P, ox, oy) {
      const x = P.x + ox,
        y = P.y + oy,
        found = foundRelics.has(P.id),
        low = memoryAtLowTide();
      if (x < -65 || x > W + 65 || y < -75 || y > H + 65 || (P.wet && !low)) return;
      drawAtDepth(P.x, P.y, 31, () => {
        ctx.save();
        ctx.translate(x, y);
        if (P.art === "crate") {
          iconOval(ctx, 0, 1, 15, 4, "rgba(44,45,30,.28)");
          for (const yy of [-12, -7, -2]) wreckTimber(ctx, -11, yy, 22, 4, 0, "#ad8b53");
          for (const xx of [-8, 6]) wreckTimber(ctx, xx, 2, 15, 3, -Math.PI / 2, "#76563d");
          wreckTimber(ctx, -12, -15, 25, 3, found ? -0.22 : 0, "#ccb181");
        } else if (P.art === "trap") {
          iconOval(ctx, 0, -4, 13, 8, "#8b7b54", -0.12, "#564b35");
          for (const xx of [-9, -4, 1, 6, 10])
            adventurerLine(ctx, "#d4ba82", 1.05, () => {
              ctx.moveTo(xx, -10);
              ctx.quadraticCurveTo(xx + 3, -3, xx - 1, 3);
            });
          for (const yy of [-8, -4, 0])
            adventurerLine(ctx, "#51462f", 0.9, () => {
              ctx.moveTo(-11, yy);
              ctx.quadraticCurveTo(0, yy + 2, 12, yy);
            });
          if (!found) iconOval(ctx, 2, -6, 3, 4, "#d59563", 0.48, "#644e3d");
        } else if (P.art === "beacon") {
          iconShape(
            ctx,
            [
              [-16, 2],
              [-11, -7],
              [13, -6],
              [18, 2],
            ],
            "#849d9e",
            "#546f77",
          );
          wreckTimber(ctx, -10, -4, 29, 5, -0.72, "#9c7756");
          iconShape(
            ctx,
            [
              [7, -13],
              [12, -24],
              [17, -19],
              [14, -12],
            ],
            "#be945b",
            "#5b5043",
          );
          iconOval(ctx, 10, -17, 2.8, 4, found ? "#69706b" : "#eed390", 0.4);
        } else if (P.art === "cabin") {
          iconShape(
            ctx,
            [
              [-18, 2],
              [-21, -11],
              [-11, -26],
              [6, -24],
              [19, -14],
              [21, 1],
            ],
            "#775a46",
            "#45392f",
          );
          iconShape(
            ctx,
            [
              [-24, -9],
              [-13, -28],
              [8, -27],
              [22, -13],
              [20, -10],
              [7, -21],
              [-11, -22],
              [-20, -9],
            ],
            "#a88457",
            "#584636",
          );
          iconShape(
            ctx,
            [
              [-5, 1],
              [-6, -14],
              [7, -14],
              [8, 1],
            ],
            "#3b3e39",
            "#bd966c",
          );
          for (const y of [-13, -8, -3]) wreckTimber(ctx, -20, y, 12, 3, 0.08, "#886448");
        } else {
          iconShape(
            ctx,
            [
              [-27, 0],
              [-23, -16],
              [-12, -30],
              [3, -32],
              [21, -20],
              [27, 1],
            ],
            "#939c84",
            "#66705d",
          );
          iconShape(
            ctx,
            [
              [-14, 1],
              [-12, -13],
              [-4, -21],
              [6, -22],
              [14, -13],
              [17, 1],
            ],
            low ? "#344f50" : "#66a09c",
            "#555d51",
          );
          for (const [xx, yy] of [
            [-23, 0],
            [13, -6],
            [23, 0],
          ])
            iconOval(ctx, xx, yy, 3.2, 5.2, "#d48d84", -0.4, "#946b65");
          if (!low)
            adventurerLine(ctx, "#b3d8be", 1, () => {
              ctx.moveTo(-12, -6);
              ctx.quadraticCurveTo(0, -8, 15, -5);
            });
        }
        if (!found && Math.sin(gameTime * 2.2) > 0.28) iconOval(ctx, 1, -18, 1.1, 1.3, "#fff1bf");
        ctx.restore();
        if (!found && foot.on && foot.is === P.is && Math.hypot(P.x - foot.x, P.y - foot.y) < 100)
          speech(x, y - 48, P.low && !low ? "Grotte submergée" : P.label, 1);
      });
    }

    function mayWade() {
      return memoryAtLowTide() && partie.outfit.shoes === MANGROVE_BOOTS;
    }
    function wadingProgress(is, x, y) {
      if (is !== mangrovePass?.is) return Infinity;
      for (const P of mangroveChannels) {
        const dx = x - P.x,
          dy = y - P.y,
          along = dx * P.dx + dy * P.dy;
        if (along >= 0 && along <= P.length + 13 && Math.abs(dx * P.dy - dy * P.dx) < 15) return along;
      }
      return Infinity;
    }
    function collectWorldRelic(P) {
      if (foundRelics.has(P.id)) return;
      if ((P.id === MANGROVE_BOOTS || P.low || P.wet) && !memoryAtLowTide()) {
        popText(P.x, P.y - 22, "Reviens fouiller à marée basse", "214,240,255");
        return;
      }
      if (P.wet && !mayWade()) return;
      if (discoverRelic(P.id)) victory(MAGIC_GEAR[P.id].name.toUpperCase(), "À équiper dans Personnage");
      else popText(P.x, P.y - 22, "Ton sac est plein", "255,212,157");
    }
    function collectShoalCache(P) {
      if (!mayWade() || partie.shoalDay === dayNo()) return;
      if (!spaceFor("r:appat2", 3)) {
        popText(P.x, P.y - 22, "Ton sac est plein", "255,212,157");
        return;
      }
      lootRes(P.x, P.y - 12, "r:appat2", 3);
      partie.shoalDay = dayNo();
      saveGame();
    }
    function tapRelicSite(x, y) {
      const is = foot.is;
      for (const P of [bootsCache, watchCache, ...FISHING_PLACES]) {
        if (
          P &&
          P.is === is &&
          !foundRelics.has(P.id) &&
          Math.hypot(P.x - x, P.y - 8 - y) < (P.wet ? 20 : 30)
        ) {
          if (P.wet && !mayWade()) {
            popText(
              foot.x,
              foot.y - 23,
              memoryAtLowTide() ? "Équipe les bottes des palétuviers" : "Passage praticable à marée basse",
              "226,239,203",
            );
          } else if (P !== bootsCache && P.low && !memoryAtLowTide()) {
            popText(foot.x, foot.y - 23, "La grotte se découvre à marée basse", "214,240,255");
          } else foot.goal = { ...P, k: "relic" };
          return true;
        }
      }
      if (
        shoalCache?.is === is &&
        partie.shoalDay !== dayNo() &&
        mayWade() &&
        Math.hypot(shoalCache.x - x, shoalCache.y - y) < 25
      ) {
        foot.goal = { ...shoalCache, k: "shoalCache" };
        return true;
      }
      if (
        !mayWade() &&
        Number.isFinite(wadingProgress(is, x, y)) &&
        !inIsland(is, x, y, 0.92) &&
        inIsland(is, foot.x, foot.y, 0.92)
      ) {
        popText(
          foot.x,
          foot.y - 23,
          memoryAtLowTide() ? "Équipe les bottes des palétuviers" : "Passage praticable à marée basse",
          "226,239,203",
        );
        return true;
      }
      return false;
    }
    function drawRelicSites(ox, oy) {
      const near = (x, y) => x + ox > -120 && x + ox < W + 120 && y + oy > -120 && y + oy < H + 120;
      const low = memoryAtLowTide();
      for (const P of mangroveChannels) {
        const { end, length } = P;
        if (!near((P.x + end.x) * 0.5, (P.y + end.y) * 0.5)) continue;
        ctx.save();
        ctx.translate(P.x + ox, P.y + oy);
        ctx.rotate(P.a);
        iconOval(ctx, length * 0.54, 0, length * 0.55, 16, low ? "#a59668" : "#76a39755");
        iconOval(ctx, length * 0.9, 0, 24, 18, low ? "#bead78" : "#83a99755");
        for (let d = 27; d < length + 2; d += 20) {
          const y = d % 3 ? -12 : 12;
          wreckTimber(ctx, d, y, 12, 3.4, -Math.PI / 2, low ? "#86664b" : "#729081");
          if (low) iconOval(ctx, d + 6, -y * 0.5, 2.3, 1.1, "#c9bd90");
        }
        ctx.restore();
      }
      if (shoalCache && low && partie.shoalDay !== dayNo() && near(shoalCache.x, shoalCache.y)) {
        const x = shoalCache.x + ox,
          y = shoalCache.y + oy;
        iconShape(
          ctx,
          [
            [x - 5, y + 1],
            [x - 7, y - 7],
            [x + 5, y - 7],
            [x + 8, y + 1],
          ],
          "#b68e51",
          "#614a33",
        );
        adventurerLine(ctx, "#ecdcab", 1.1, () => {
          ctx.moveTo(x - 6, y - 4);
          ctx.lineTo(x + 6, y - 4);
        });
      }
      if (bootsCache && near(bootsCache.x, bootsCache.y)) {
        const x = bootsCache.x + ox,
          y = bootsCache.y + oy;
        drawAtDepth(bootsCache.x, bootsCache.y, 24, () => {
          for (let i = 0; i < 5; i++)
            wreckTimber(ctx, x - 32 + i * 12, y - 7 + Math.sin(i) * 3, 14, 5, -Math.PI / 2, "#907351");
          wreckTimber(ctx, x - 20, y - 2, 18, 5, 0.23, "#73573e");
          wreckKelp(ctx, x + 10, y + 2, 0.62);
          if (!foundRelics.has(MANGROVE_BOOTS)) {
            iconShape(
              ctx,
              [
                [x - 8, y - 1],
                [x - 8, y - 10],
                [x + 7, y - 12],
                [x + 9, y - 1],
              ],
              low ? "#b98b54" : "#6b7960",
              "#5a4936",
            );
            if (
              foot.on &&
              foot.is === bootsCache.is &&
              Math.hypot(foot.x - bootsCache.x, foot.y - bootsCache.y) < 100
            )
              speech(x, y - 34, low ? "Cache des palétuviers" : "Cache submergée", 1);
          }
        });
      }
      if (watchCache && near(watchCache.x, watchCache.y)) {
        const x = watchCache.x + ox,
          y = watchCache.y + oy;
        drawAtDepth(watchCache.x, watchCache.y, 39, () => {
          iconOval(ctx, x + 4, y + 3, 29, 7, "rgba(32,47,52,.3)");
          iconShape(
            ctx,
            [
              [x - 22, y - 1],
              [x - 19, y - 30],
              [x + 17, y - 30],
              [x + 21, y],
            ],
            "#7b8d8f",
            "#414b4c",
          );
          for (const yy of [-27, -20, -13, -6])
            adventurerLine(ctx, "#52696b", 1.2, () => {
              ctx.moveTo(x - 20, y + yy);
              ctx.lineTo(x + 21, y + yy);
            });
          iconShape(
            ctx,
            [
              [x - 28, y - 27],
              [x - 2, y - 48],
              [x + 26, y - 28],
              [x + 22, y - 25],
              [x - 2, y - 40],
              [x - 23, y - 24],
            ],
            "#d2e9e8",
            "#647e83",
          );
          iconShape(
            ctx,
            [
              [x - 4, y],
              [x - 4, y - 16],
              [x + 8, y - 16],
              [x + 8, y],
            ],
            "#415255",
            "#51483d",
          );
          iconShape(
            ctx,
            [
              [x - 16, y - 19],
              [x - 9, y - 19],
              [x - 9, y - 12],
              [x - 16, y - 12],
            ],
            "#acdcda",
            "#435b5c",
          );
          wreckTimber(ctx, x + 19, y, 32, 3, -Math.PI / 2, "#8a6c55");
          if (
            !foundRelics.has(WATCH_BROOCH) &&
            foot.on &&
            foot.is === watchCache.is &&
            Math.hypot(foot.x - watchCache.x, foot.y - watchCache.y) < 128
          )
            speech(x, y - 59, "Poste du veilleur", 1);
        });
      }
      for (const P of FISHING_PLACES) drawFishingRelicSite(P, ox, oy);
    }

    // Ce que cette partie montre au reste du jeu
    return {
      BUBBLE,
      bubOff,
      bubblePos,
      logEl,
      logList,
      setObservationTab,
      openObservations,
      renderLog,
      renderBest,

      rodEffect,
      TRAVEL_EFFECTS,
      shipPartUpgradeCosts,
      RESOURCE_KEYS,
      bossTrophies,
      syncDockRepair,
      shopEl,
      shopBody,
      LOOK_HULL,
      LOOK_SAIL,
      LOOK_FLAG,
      checkCollections,
      previewBoat,
      syncHullReserve,
      drawFigurehead,
      shopBtn,
      itemThumb,
      appendResourceThumbs,
      thumbEl,
      pickThumb,
      rodThumb,
      shopRow,
      buyFx,
      renderShop,
      openShop,
      WRECK_SCENE,
      CORSAIR_SCENE,
      scaph,
      drawCorsaire,
      drawCorsaireMer,
      updateCorsaireMer,
      corsaireSite,
      FORGE_CAVE,
      resetForgeCrab,
      updateForgeCrab,
      tapForge,
      actForge,
      BUILDING_SCENE,
      TENT_SCENE,
      WHALE_SCENE,
      shopEnter,
      shopEntryNearby,
      enterShopInterior,
      enterIslandBuilding,
      wreckVisit,
      wreckEnterBtn,
      availableWreckEntry,
      leaveWreck,
      openWreckNote,
      wreckTap,
      updateWreckVisit,
      drawIslandInterior,
      drawForgeEncounter,
      drawForgeCave,
      drawWreckVisit,
      whaleIsland,
      rescueShore,
      whaleSide,
      syncWhaleRescue,
      whaleRescueStep,
      tapWhaleRescue,
      drawWhaleMouth,
      drawRescueWhale,
      polarWatch,
      mayWade,
      wadingProgress,
      collectWorldRelic,
      collectShoalCache,
      tapRelicSite,
      drawRelicSites,
    };
  })();
});