                const u = -j * 1.6 * pulse,
                  vv = v0 * (1 + j * 0.03) + Math.sin(ph * 0.9 - j * 0.6 + i) * 2.2 * (j / 10),
                  ww = 6 - j * 2.6;
                const [x, y] = P(u, vv, ww);
                j ? c.lineTo(x, y) : c.moveTo(x, y);
              }
              c.stroke();
            });
          }
          for (const sd of [-1, 1])
            add(D(0, sd * 3) + 0.1, () => {
              c.strokeStyle = "rgba(215,180,165,.5)";
              c.lineWidth = 2.2 * k;
              c.beginPath();
              for (let j = 0; j <= 6; j++) {
                const [x, y] = P(-j * 1.2, sd * (2 + Math.sin(ph + j) * 2), 6 - j * 2);
                j ? c.lineTo(x, y) : c.moveTo(x, y);
              }
              c.stroke();
            });
          add(D(6, 0) + 0.5, () => {
            if (flash) return;
            const [x, y] = P(2, 0, 13);
            c.save();
            c.globalCompositeOperation = "lighter";
            mpGlowDot(c, x, y, 9 * k, "170,230,255", 0.45);
            c.restore();
            c.strokeStyle = "rgba(223,242,251,.6)";
            c.lineWidth = 0.8 * k;
            for (const f of [-0.7, -0.35, 0, 0.35, 0.7]) {
              const [x0, y0] = P(1.5, f * 11, 17),
                [x1, y1] = P(1.5, f * 14, 9);
              c.beginPath();
              c.moveTo(x0, y0);
              c.lineTo(x1, y1);
              c.stroke();
            }
          });
        },
      },
      4: {
        // Banc de barracudas
        len: [-26, 28],
        wid: 5,
        speed: 7,
        ru: 4,
        sway: [2.6, 10, 36, 0.15],
        mouth: [19, 28, -0.4],
        colors: [
          ["#6f8e96", "#a9c1c4", "#e8efee"],
          ["#4c6b74", "#6f8e96", "#cfdcdc"],
        ],
        nodes: [
          [-24, 0.8, 1.4],
          [-19, 1.4, 2.2],
          [-12, 2, 3],
          [-4, 2.4, 3.4],
          [4, 2.5, 3.5],
          [11, 2.3, 3.2],
          [17, 2, 2.8, 0, 1],
          [22, 1.6, 2.1, 0, 1],
          [26, 1.1, 1.4, -0.2, 1],
          [28, 0.7, 0.9, -0.3, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, hfin } = a;
          a.vfin(
            [
              [-26, 0],
              [-32, 8],
              [-29.5, 0.5],
              [-32, -7],
              [-26, -0.8],
            ],
            "#5f7f88",
          );
          a.vfin(
            [
              [-4, 3.3],
              [-3, 8],
              [1, 3.4],
            ],
            "#4c6b74",
          );
          a.vfin(
            [
              [-15, 2.8],
              [-14, 6],
              [-11, 2.8],
            ],
            "#4c6b74",
          );
          a.vfin(
            [
              [-14, -2.6],
              [-13, -5.5],
              [-10, -2.6],
            ],
            "#4c6b74",
          );
          for (const sd of [-1, 1])
            hfin(
              12,
              2,
              -1,
              [
                [-1, 0],
                [-4, 3],
                [-6, 5],
                [1, 1.5],
                [1, 0],
              ],
              "#4c6b74",
              0.3 * Math.sin(ph),
              sd,
            );
          for (const sd of [-1, 1])
            add(D(0, sd * 2.4) + 0.1, () => {
              c.strokeStyle = "rgba(40,60,70,.5)";
              c.lineWidth = 1 * k;
              for (const u of [-14, -8, -2, 4, 10]) {
                const at = a.at(u),
                  [x0, y0] = P(u, at.v + sd * 2.2, 2.6),
                  [x1, y1] = P(u - 1, at.v + sd * 2.4, -0.4);
                c.beginPath();
                c.moveTo(x0, y0);
                c.lineTo(x1, y1);
                c.stroke();
              }
            });
          rigEye(a, 21.5, 1.5, 1, 0.9, "#f6e7a0", "255,240,160");
          rigEye(a, 21.5, -1.5, 1, 0.9, "#f6e7a0", "255,240,160");
        },
      },
      17: {
        // Anguille des rochers
        len: [-34, 26],
        wid: 5,
        speed: 5,
        ru: 3.8,
        sway: [4.5, 24, 40, 0.18],
        mouth: [20, 26, 0],
        colors: [
          ["#5c675a", "#6f7b6c", "#a6ab92"],
          ["#6b776a", "#7b8778", "#b0b49c"],
        ],
        nodes: [
          [-34, 0.6, 0.8],
          [-28, 1.2, 1.6],
          [-20, 1.9, 2.4],
          [-10, 2.4, 2.9],
          [0, 2.7, 3.1],
          [10, 2.8, 3.2],
          [16, 2.9, 3.2, 0, 1],
          [21, 2.6, 2.8, 0.2, 1],
          [24.5, 2, 2, 0.1, 1],
          [26.5, 1.2, 1.2, 0, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, k, flash } = a;
          a.vfin(
            [
              [-32, 0.8],
              [-20, 3.6],
              [-8, 4.2],
              [4, 4.4],
              [14, 4],
              [14, 2.9],
              [-32, 0.4],
            ],
            "#5c675a",
          );
          for (let u = -22; u <= 12; u += 5.5)
            add(D(u, a.at(u).v) + 0.2, () => {
              const at = a.at(u),
                [x0, y0] = P(u - 1.6, at.v, at.w + 3),
                [x1, y1] = P(u - 0.4, at.v + 0.6, at.w + 5.4),
                [x2, y2] = P(u + 1.6, at.v - 0.4, at.w + 4.6),
                [x3, y3] = P(u + 2, at.v, at.w + 3);
              c.fillStyle = W("#8a8a7c");
              c.strokeStyle = a.edge;
              c.lineWidth = 0.7;
              c.beginPath();
              c.moveTo(x0, y0);
              c.lineTo(x1, y1);
              c.lineTo(x2, y2);
              c.lineTo(x3, y3);
              c.closePath();
              c.fill();
              c.stroke();
            });
          if (!flash)
            for (const u of [-14, -2, 9])
              add(D(u, a.at(u).v) + 0.3, () => {
                const at = a.at(u),
                  [x, y] = P(u, at.v, at.w + 3.4);
                mpGlowDot(c, x, y, 2.6 * k, "140,255,170", 0.6 + 0.3 * Math.sin(gameTime * 2 + u));
              });
          rigEye(a, 22, 1.8, 2, 0.9, "#c9ff8a", "170,255,140");
          rigEye(a, 22, -1.8, 2, 0.9, "#c9ff8a", "170,255,140");
        },
      },
      [COAST_SHARK]: {
        // Requin des récifs
        len: [-28, 24],
        wid: 9,
        speed: 5.5,
        ru: 4.2,
        sway: [3, 6, 32, 0.13],
        mouth: [16, 24, -1],
        colors: [
          ["#6d838c", "#9ab0b8", "#e3eae8"],
          ["#5b6f78", "#8aa1aa", "#dfe6e4"],
        ],
        nodes: [
          [-27, 1, 1.2],
          [-22, 1.8, 2],
          [-16, 2.9, 3.2],
          [-9, 4, 4.4],
          [-1, 4.6, 5],
          [7, 4.4, 4.6],
          [13, 3.6, 3.8],
          [18, 2.8, 2.8, 0, 1],
          [22, 1.8, 1.8, -0.2, 1],
          [24.5, 1, 1, -0.4, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, hfin } = a;
          a.vfin(
            [
              [-26, 0],
              [-33, 11],
              [-30, 0.5],
              [-31, -6],
              [-26, -0.8],
            ],
            "#5b6f78",
          );
          a.vfin(
            [
              [-4, 4.8],
              [-1, 15],
              [1.5, 13],
              [4, 4.8],
            ],
            "#5b6f78",
          );
          a.vfin(
            [
              [-1.2, 13.6],
              [-1, 15],
              [0, 14.4],
            ],
            "#1d2329",
            0.01,
          );
          a.vfin(
            [
              [-31.6, 9],
              [-33, 11],
              [-32.2, 8.6],
            ],
            "#1d2329",
            0.01,
          );
          for (const sd of [-1, 1])
            hfin(
              8,
              4,
              -2,
              [
                [-1, 0],
                [-5, 7],
                [-8, 10],
                [1, 3],
                [3, 0],
              ],
              "#5b6f78",
              0.25 * Math.sin(ph * 0.7),
              sd,
            );
          for (const sd of [-1, 1])
            add(D(14, sd * 3.2) + 0.2, () => {
              c.strokeStyle = "rgba(20,35,45,.6)";
              c.lineWidth = 0.7 * k;
              for (const u of [11.5, 13, 14.5]) {
                const at = a.at(u),
                  [x0, y0] = P(u, at.v + sd * 3.3, 2.6),
                  [x1, y1] = P(u - 0.4, at.v + sd * 3.4, -1.6);
                c.beginPath();
                c.moveTo(x0, y0);
                c.lineTo(x1, y1);
                c.stroke();
              }
            });
          if (!a.flash)
            for (const [u, v, col] of [
              [-12, 1, "#f08aa0"],
              [-9, -1, "#f5b06b"],
              [4, 0.5, "#f08aa0"],
            ])
              add(D(u, v) + 0.3, () => {
                const at = a.at(u),
                  [x, y] = P(u, at.v + v, 4.4);
                c.strokeStyle = col;
                c.lineWidth = 1 * k;
                c.beginPath();
                c.moveTo(x, y);
                c.lineTo(x - 0.8 * k, y - 2.8 * k);
                c.moveTo(x, y - 1 * k);
                c.lineTo(x + 1.2 * k, y - 3 * k);
                c.stroke();
              });
          rigEye(a, 19, 2.4, 1.2, 0.95, "#e8e2c9");
          rigEye(a, 19, -2.4, 1.2, 0.95, "#e8e2c9");
        },
      },
      6: {
        // Poisson-archer géant
        len: [-20, 20],
        wid: 6,
        speed: 5,
        ru: 4,
        sway: [2.2, 4, 24, 0.15],
        mouth: [15, 20, 4.5],
        colors: [
          ["#9aa56c", "#cfd3a4", "#efeed6"],
          ["#2a2c22", "#3a3c30", "#5a5c48"],
        ],
        nodes: [
          [-19, 1, 2],
          [-15, 1.6, 3.6],
          [-10, 2.4, 6.4, 1, 1],
          [-6, 2.8, 8, 1.4],
          [-2, 3, 8.6, 1.6, 1],
          [2, 3, 8.4, 1.6],
          [6, 2.8, 7.6, 1.8, 1],
          [10, 2.6, 6.4, 2.2],
          [14, 2.2, 4.8, 3, 1],
          [17, 1.6, 3.4, 3.6],
          [19.5, 1, 2, 4],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, flash } = a;
          a.vfin(
            [
              [-19, 1],
              [-25, 8],
              [-23.5, 1],
              [-25, -7],
              [-19, -1],
            ],
            "#8e9a63",
          );
          a.vfin(
            [
              [-12, 8],
              [-9, 14],
              [-4, 9.6],
            ],
            "#8e9a63",
          );
          a.vfin(
            [
              [-12, -5],
              [-9, -10.5],
              [-3, -6.4],
            ],
            "#8e9a63",
          );
          for (const sd of [-1, 1])
            a.hfin(
              10,
              2.4,
              0,
              [
                [-1, 0],
                [-3, 3],
                [-5, 4.4],
                [0, 1.4],
                [1, 0],
              ],
              "#8e9a63",
              0.3 * Math.sin(ph * 1.4),
              sd,
            );
          rigEye(a, 15, 2, 6, 1.4, "#f2e59a");
          rigEye(a, 15, -2, 6, 1.4, "#f2e59a");
        },
        after(a) {
          if (a.flash) return;
          const { c, P, k, ch, sh } = a,
            q = (gameTime * 1.3 + (a.s.seed || 0)) % 1;
          for (let i = 0; i < 4; i++) {
            const u = q + i * 0.06,
              [x, y] = P(21 + u * 14, a.at(20).v, 6 + u * 20 - u * u * 10);
            iconOval(
              c,
              x,
              y,
              (1.2 - i * 0.18) * k,
              (1.2 - i * 0.18) * k,
              `rgba(190,235,255,${0.85 - i * 0.18})`,
            );
          }
        },
      },
      8: {
        // Meute de phoques-loups
        len: [-26, 26],
        wid: 10,
        speed: 6,
        ru: 4.2,
        sway: [2.2, 4, 28, 0.14],
        mouth: [19, 26, 1.8],
        colors: [
          ["#5d6b75", "#7c8c97", "#d9dfe2"],
          ["#55636d", "#6f7f8a", "#e3e7e9"],
        ],
        nodes: [
          [-25, 1.8, 1.6],
          [-20, 4, 3.6],
          [-13, 6.2, 5.6],
          [-5, 7.2, 6.4],
          [3, 7, 6.2],
          [9, 5.8, 5.6, 1],
          [13, 5, 5, 3, 1],
          [16.5, 5.2, 4.8, 3.6, 1],
          [20, 3.2, 3, 3, 1],
          [23, 2.2, 2, 2.4, 1],
          [25.5, 1.5, 1.4, 2, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, hfin, vfin } = a;
          for (let u = -10; u <= 4; u += 4.5)
            vfin(
              [
                [u - 1, 6.2],
                [u + 0.3, 8.4],
                [u + 1.4, 6.2],
              ],
              "#4d5a63",
            );
          for (const u of [8, 10, 12])
            vfin(
              [
                [u - 1.2, 6.4],
                [u - 0.6, 11],
                [u + 0.4, 7.2],
                [u + 1, 10.4],
                [u + 1.6, 6.6],
              ],
              "#4d5a63",
            );
          for (const sd of [-1, 1])
            add(D(14.5, sd * 2) + 0.4, () => {
              const at = a.at(15),
                [x0, y0] = P(13.6, at.v + sd * 2.6, at.w + 7.6),
                [x1, y1] = P(14.6, at.v + sd * 3.4, at.w + 14),
                [x2, y2] = P(17, at.v + sd * 2.6, at.w + 7.8);
              c.fillStyle = W("#6c7c87");
              c.strokeStyle = a.edge;
              c.lineWidth = 0.7;
              c.beginPath();
              c.moveTo(x0, y0);
              c.lineTo(x1, y1);
              c.lineTo(x2, y2);
              c.closePath();
              c.fill();
              c.stroke();
            });
          for (const sd of [-1, 1])
            hfin(
              6,
              5,
              -2.5,
              [
                [-2, 0],
                [2, 5],
                [5, 7],
                [1, 2],
                [2, 0],
              ],
              "#6c7c87",
              0.45 * Math.sin(ph + (sd > 0 ? 0 : Math.PI)),
              sd,
            );
          for (const sd of [-1, 1])
            hfin(
              -25,
              1,
              0,
              [
                [0, 0],
                [-5, 4],
                [-8, 6],
                [-6, 2],
                [0, 0],
              ],
              "#5f6f7a",
              0.3 * Math.sin(ph * 1.3),
              sd,
            );
          add(D(26, 0) + 0.5, () => {
            const at = a.at(25.5),
              [x, y] = P(26.4, at.v, at.w + 2.6);
            iconOval(c, x, y, 1.1 * k, 0.9 * k, "#1b1c22");
          });
          rigEye(a, 18.6, 2.4, 6.6, 1.15, "#ffd34a", "255,210,80");
          rigEye(a, 18.6, -2.4, 6.6, 1.15, "#ffd34a", "255,210,80");
        },
      },
      21: {
        // Serpent de cendres
        len: [-50, 26],
        wid: 6,
        speed: 3.6,
        ru: 4,
        sway: [2, 10, 40, 0.1],
        hump: [6, 12, 0.19],
        mouth: [20, 26, 1],
        colors: [
          ["#7d716d", "#6a5f5c", "#4e4542"],
          ["#8a7d78", "#7d716d", "#5a504d"],
        ],
        nodes: [
          [-50, 1, 1],
          [-44, 2, 2],
          [-36, 3, 3],
          [-26, 3.8, 3.8],
          [-16, 4.2, 4.2],
          [-6, 4.3, 4.3],
          [4, 4.2, 4.2],
          [11, 3.8, 3.8, 1.5],
          [16, 3.4, 3.2, 3.5, 1],
          [20, 3.2, 2.8, 4.5, 1],
          [23.5, 2.4, 2, 4.5, 1],
          [26, 1.6, 1.4, 4.2, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, flash } = a;
          for (const sd of [-1, 1])
            add(D(18, sd * 2) + 0.5, () => {
              const at = a.at(18),
                [x0, y0] = P(17.5, at.v + sd * 2, at.w + 6.8),
                [x1, y1] = P(15, at.v + sd * 3.2, at.w + 10),
                [x2, y2] = P(12, at.v + sd * 3.6, at.w + 10.5);
              c.lineCap = "round";
              c.strokeStyle = "#4a423e";
              c.lineWidth = 2 * k;
              c.beginPath();
              c.moveTo(x0, y0);
              c.quadraticCurveTo(x1, y1, x2, y2);
              c.stroke();
              c.strokeStyle = W("#d9cfc0");
              c.lineWidth = 1.2 * k;
              c.beginPath();
              c.moveTo(x0, y0);
              c.quadraticCurveTo(x1, y1, x2, y2);
              c.stroke();
            });
          if (!flash)
            for (let u = -40; u <= 10; u += 5)
              add(D(u, a.at(u).v) + 0.2, () => {
                const at = a.at(u),
                  [x, y] = P(u, at.v, at.w + 3.2);
                c.save();
                c.globalCompositeOperation = "lighter";
                c.strokeStyle = `rgba(255,140,60,${0.45 + 0.3 * Math.sin(gameTime * 4 + u)})`;
                c.lineWidth = 0.9 * k;
                c.beginPath();
                c.moveTo(x - 1.4 * k, y + 0.6 * k);
                c.lineTo(x, y - 0.4 * k);
                c.lineTo(x + 1.2 * k, y + 0.4 * k);
                c.stroke();
                c.restore();
              });
          rigEye(a, 21.5, 1.9, 6.6, 1, "#ff8a3a", "255,140,60");
          rigEye(a, 21.5, -1.9, 6.6, 1, "#ff8a3a", "255,140,60");
        },
        after(a) {
          if (a.flash) return;
          const { c, P, k } = a,
            at = a.at(22);
          for (let i = 0; i < 3; i++) {
            const q = (gameTime * 0.6 + i / 3) % 1,
              [x, y] = P(22, at.v, at.w + 8 + q * 16);
            mpGlowDot(c, x - q * 4 * k, y, (2 + q * 4) * k, "150,140,135", 0.5 * (1 - q));
          }
        },
      },
      19: {
        // Sangsue géante
        len: [-28, 26],
        wid: 8,
        speed: 3,
        ru: 4,
        sway: [1.6, 20, 40, 0.12],
        hump: [2.2, 30, 0.24],
        colors: [["#b07a98", "#9c6a86", "#7a4a66"]],
        nodes: [
          [-28, 2.4, 1.8],
          [-22, 4, 3],
          [-14, 5.4, 4],
          [-5, 6.4, 4.6],
          [4, 6.6, 4.8],
          [12, 6, 4.4],
          [18, 5, 3.8],
          [23, 4.2, 3.4],
          [26, 3.8, 3.2],
        ],
        parts(a) {
          const { c, P, D, add, W, k, flash } = a;
          for (let u = -22; u <= 22; u += 3.6)
            add(D(u, a.at(u).v) + 0.05, () => {
              const at = a.at(u),
                rv = 5.6,
                rw = 4.2,
                pts = [];
              for (let i = 0; i <= 8; i++) {
                const an = (i / 8) * Math.PI;
                pts.push(P(u, at.v - Math.cos(an) * rv * 0.95, at.w + Math.sin(an) * rw * 0.95));
              }
              c.strokeStyle = "rgba(60,30,50,.45)";
              c.lineWidth = 0.8 * k;
              c.beginPath();
              pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
              c.stroke();
            });
          add(D(27, 0) + 0.6, () => {
            const at = a.at(26.5),
              [x, y, ra, rb, th] = rigEllipsoid(
                c,
                ...P(27, at.v, at.w),
                1.2 * k,
                3.4 * k,
                3 * k,
                a.ch,
                a.sh,
                a.K,
              );
            c.fillStyle = "#2a1220";
            c.strokeStyle = a.edge;
            c.lineWidth = 0.8;
            c.beginPath();
            c.ellipse(x, y, ra, rb, th, 0, 7);
            c.fill();
            c.stroke();
            c.fillStyle = "#f3e6d6";
            for (let i = 0; i < 8; i++) {
              const an = (i / 8) * Math.PI * 2,
                [tx, ty] = P(27.2, at.v + Math.cos(an) * 2.2, at.w + Math.sin(an) * 2);
              c.beginPath();
              c.arc(tx, ty, 0.45 * k, 0, 7);
              c.fill();
            }
          });
        },
        after(a) {
          if (a.flash) return;
          const { c, P, k } = a;
          for (let i = 0; i < 3; i++) {
            const q = (gameTime * 0.8 + i / 3) % 1,
              u = -14 + i * 12,
              at = a.at(u),
              [x, y] = P(u, at.v, at.w - 2 - q * 6);
            iconOval(c, x, y, 1 * k, 1.4 * k, `rgba(150,255,110,${0.8 * (1 - q)})`);
          }
        },
      },
      10: {
        // Salamandres de braise
        len: [-30, 24],
        wid: 8,
        speed: 7,
        ru: 4,
        sway: [3.5, 4, 30, 0.16],
        mouth: [18, 24.5, 0.5],
        colors: [
          ["#c4573a", "#d9693f", "#f2b46a"],
          ["#e27a49", "#e27a49", "#f2b46a"],
        ],
        nodes: [
          [-30, 0.6, 0.6],
          [-25, 1.1, 1],
          [-19, 1.8, 1.6],
          [-12, 2.8, 2.4],
          [-5, 4, 3],
          [2, 4.4, 3.2],
          [9, 4, 3],
          [13, 3.2, 2.6, 0.3, 1],
          [17, 3.4, 2.6, 0.6, 1],
          [21, 2.6, 2, 0.6, 1],
          [24, 1.6, 1.3, 0.4, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, flash, leg } = a;
          for (const [hu, o] of [
            [-6, 0],
            [8, Math.PI],
          ])
            for (const sd of [-1, 1]) leg(hu, sd, o, "#c4573a", 0.8);
          for (const [u, w] of [
            [-8, 3.6],
            [-3, 3.9],
            [3, 3.9],
            [8, 3.6],
          ])
            add(D(u, a.at(u).v) + 0.1, () => {
              const at = a.at(u),
                [x, y] = P(u, at.v, at.w + w - 0.6);
              iconOval(c, x, y, 1.1 * k, 0.8 * k, W("#3b1c1c"));
            });
          vfin(
            [
              [14, 2.8],
              [13, 6.5],
              [15, 4.5],
              [16, 7],
              [17, 3.2],
            ],
            "#f2b04e",
          );
          rigEye(a, 19.5, 2.2, 2.2, 0.95, "#ffe36a", "255,200,80");
          rigEye(a, 19.5, -2.2, 2.2, 0.95, "#ffe36a", "255,200,80");
          function vfin(p, col) {
            a.vfin(p, col);
          }
        },
        after(a) {
          if (a.flash) return;
          const { c, P, k } = a;
          for (let i = 0; i < 4; i++) {
            const u = -8 + i * 5,
              at = a.at(u),
              fl = Math.sin(gameTime * 9 + i * 2),
              [x, y] = P(u, at.v, at.w + 3.8);
            c.fillStyle = "rgba(255,190,70,.85)";
            c.beginPath();
            c.moveTo(x - 1.4 * k, y);
            c.quadraticCurveTo(x - 1 * k, y - (4 + fl) * k, x + 0.2 * k, y - (6 + fl) * k);
            c.quadraticCurveTo(x + 1.2 * k, y - 3 * k, x + 1.4 * k, y);
            c.fill();
            mpGlowDot(c, x, y - 2 * k, 4 * k, "255,140,40", 0.5);
          }
        },
      },
      3: {
        // Dragon de magma
        len: [-46, 34],
        wid: 10,
        speed: 3.4,
        ru: 4.4,
        sway: [2, 10, 40, 0.1],
        hump: [3.5, 4, 0.17],
        mouth: [28, 35, 8],
        colors: [
          ["#5c3434", "#4a2b2e", "#2e1a1c"],
          ["#6b3a33", "#5c3434", "#3a2224"],
        ],
        nodes: [
          [-46, 0.8, 0.8],
          [-40, 1.8, 1.8],
          [-32, 3, 3],
          [-22, 4.4, 4.2],
          [-12, 5.6, 5.2],
          [-2, 6, 5.6],
          [7, 5.2, 5],
          [13, 3.6, 3.6, 2.5],
          [18, 3.2, 3.2, 5.5],
          [23, 3, 3, 7.5],
          [27, 3.6, 3.2, 8.5, 1],
          [31, 2.8, 2.4, 8.3, 1],
          [34.5, 1.8, 1.6, 8, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, hfin, flash } = a;
          for (let u = -38; u <= 22; u += 4.2) {
            const w0 = u > 12 ? 3.6 : u > -20 ? 5.4 : 3.4;
            a.vfin(
              [
                [u - 1.4, w0],
                [u, w0 + 3.8],
                [u + 1.6, w0],
              ],
              "#2c1a1c",
            );
          }
          for (const sd of [-1, 1])
            hfin(
              -2,
              5.5,
              5,
              [
                [-8, 0],
                [-14, 10],
                [-10, 9],
                [-8, 16],
                [-3, 11],
                [0, 18],
                [3, 8],
                [6, 0],
              ],
              "#6b3a33",
              -(0.7 + 0.45 * Math.sin(ph * 1.1)),
              sd,
            );
          for (const sd of [-1, 1])
            add(D(28, sd * 2) + 0.5, () => {
              const at = a.at(28),
                [x0, y0] = P(28, at.v + sd * 2, at.w + 11),
                [x1, y1] = P(25, at.v + sd * 3, at.w + 15),
                [x2, y2] = P(21, at.v + sd * 3.4, at.w + 15.5);
              c.lineCap = "round";
              c.strokeStyle = "#3a2a20";
              c.lineWidth = 2.2 * k;
              c.beginPath();
              c.moveTo(x0, y0);
              c.quadraticCurveTo(x1, y1, x2, y2);
              c.stroke();
              c.strokeStyle = W("#d9c3a0");
              c.lineWidth = 1.3 * k;
              c.beginPath();
              c.moveTo(x0, y0);
              c.quadraticCurveTo(x1, y1, x2, y2);
              c.stroke();
            });
          if (!flash)
            for (let u = -30; u <= 6; u += 6)
              add(D(u, a.at(u).v) + 0.15, () => {
                const at = a.at(u),
                  [x, y] = P(u, at.v + 2, at.w + 2);
                c.save();
                c.globalCompositeOperation = "lighter";
                c.strokeStyle = `rgba(255,120,40,${0.6 + 0.3 * Math.sin(gameTime * 3 + u)})`;
                c.lineWidth = 1 * k;
                c.beginPath();
                c.moveTo(x - 2 * k, y);
                c.lineTo(x - 0.5 * k, y - 1.5 * k);
                c.lineTo(x + 0.8 * k, y - 0.2 * k);
                c.lineTo(x + 2 * k, y - 1.4 * k);
                c.stroke();
                c.restore();
              });
          rigEye(a, 30, 2.2, 10.6, 1.1, "#ffcf4a", "255,170,60");
          rigEye(a, 30, -2.2, 10.6, 1.1, "#ffcf4a", "255,170,60");
        },
        after(a) {
          if (a.flash) return;
          const { c, P, k } = a,
            at = a.at(34);
          const [mx, my] = P(35.5, at.v, at.w + 7.8);
          mpGlowDot(c, mx, my, (4 + Math.sin(gameTime * 6)) * k, "255,150,60", 0.7);
          for (let i = 0; i < 3; i++) {
            const q = (gameTime * 0.5 + i / 3) % 1,
              [x, y] = P(30, at.v, at.w + 12 + q * 16);
            mpGlowDot(c, x - q * 4 * k, y, (2 + q * 5) * k, "120,100,100", 0.45 * (1 - q));
          }
        },
      },
      1: {
        // Tortue-serpent
        len: [-24, 34],
        wid: 16,
        speed: 3,
        ru: 5,
        mouth: [30, 34.5, 10.6],
        sway: [1.5, -14, 10, 0.2],
        colors: [
          ["#5a6b42", "#4a5838", "#39452b"],
          ["#6a7a4c", "#56653f", "#c8bd8a"],
          ["#c8bd8a", "#bdb27e", "#a59a68"],
        ],
        nodes: [
          [-24, 1.2, 1.2, 0, 1],
          [-19, 2.2, 2, 0, 1],
          [-12, 13, 8, 1],
          [-5, 15.5, 10, 1.5],
          [2, 15.5, 10, 1.5],
          [9, 13, 8, 1],
          [14, 3, 3, 2, 1],
          [18, 2.8, 2.8, 5, 1],
          [22, 2.7, 2.7, 8, 1],
          [26, 2.8, 2.8, 10.5, 1],
          [29.5, 3.4, 3, 11.5, 1],
          [33, 2.4, 2, 11, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, edge, k, ph, hfin } = a;
          for (const [u, dir] of [
            [-9, -1],
            [8, 1],
          ])
            for (const sd of [-1, 1])
              hfin(
                u,
                12,
                0,
                [
                  [-3, 0],
                  [dir * 6, 7],
                  [dir * 9, 11],
                  [dir * 2, 5],
                  [3, 0],
                ],
                "#4a5838",
                0.35 * Math.sin(ph * 0.9 + (sd > 0 ? 0 : Math.PI) + (dir > 0 ? 0 : 1.6)),
                sd,
              );
          // carènes et écailles de carapace, runes
          add(D(0, 0) + 0.5, () => {
            for (const u of [-8, -2, 4]) {
              const [x, y] = P(u, 0, 11.8 + 1.5);
              c.fillStyle = W("#39452b");
              c.strokeStyle = edge;
              c.lineWidth = 0.7;
              const [x1, y1] = P(u - 2, 0, 11.6),
                [x2, y2] = P(u + 2, 0, 11.6);
              c.beginPath();
              c.moveTo(x1, y1);
              c.lineTo(x, y - 2.5 * k);
              c.lineTo(x2, y2);
              c.closePath();
              c.fill();
              c.stroke();
            }
            if (!a.flash) {
              c.save();
              c.globalCompositeOperation = "lighter";
              c.strokeStyle = `rgba(120,255,200,${0.45 + 0.25 * Math.sin(gameTime * 2.2)})`;
              c.lineWidth = 1 * k;
              c.beginPath();
              for (const seg of [
                [
                  [-9, -5],
                  [-6, -2],
                  [-3, -6],
                  [0, -3],
                ],
                [
                  [2, 3],
                  [5, 6],
                  [8, 2],
                ],
                [
                  [-6, 4],
                  [-3, 8],
                ],
              ]) {
                seg.forEach(([u, v], i) => {
                  const [x, y] = P(u, v, 10.5);
                  i ? c.lineTo(x, y) : c.moveTo(x, y);
                });
              }
              c.stroke();
              c.restore();
            }
          });
          rigEye(a, 31, 1.9, 12.4, 1.1, "#ffd96a", "255,200,90");
          rigEye(a, 31, -1.9, 12.4, 1.1, "#ffd96a", "255,200,90");
          add(D(34, 0) + 0.6, () => {
            const [x0, y0] = P(33, 0, 11.3),
              [x1, y1] = P(36, 0, 10);
            c.strokeStyle = W("#1c2014");
            c.lineWidth = 1.6 * k;
            c.lineCap = "round";
            c.beginPath();
            c.moveTo(x0, y0);
            c.lineTo(x1, y1);
            c.stroke();
          });
        },
      },
      2: {
        // Morse titan
        len: [-30, 26],
        wid: 14,
        speed: 3.2,
        ru: 5,
        mouth: [19, 25, 0],
        sway: [2, -4, 24, 0.12],
        colors: [
          ["#8a6a55", "#7a5c4b", "#5e4538"],
          ["#9a7a64", "#8a6a55", "#6e5240"],
        ],
        nodes: [
          [-28, 3, 2.5],
          [-22, 7, 5.5],
          [-15, 10.5, 8],
          [-7, 12.5, 9.5],
          [1, 12.5, 9.5],
          [8, 11, 8.5],
          [14, 8.5, 7, 1],
          [19, 7, 6, 1.5, 1],
          [23, 5.5, 5, 1.5, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, edge, k, ph, hfin, vfin } = a;
          for (const sd of [-1, 1])
            hfin(
              10,
              10,
              -3,
              [
                [-3, 0],
                [4, 6],
                [8, 9],
                [2, 3],
                [3, 0],
              ],
              "#6a4f40",
              0.4 * Math.sin(ph + (sd > 0 ? 0 : Math.PI)),
              sd,
            );
          for (const sd of [-1, 1])
            hfin(
              -29,
              2,
              0,
              [
                [0, 0],
                [-6, 6],
                [-10, 9],
                [-8, 3],
                [0, 0],
              ],
              "#5e4538",
              0.25 * Math.sin(ph * 1.2),
              sd,
            );
          // défenses
          for (const sd of [-1, 1])
            add(D(24, sd * 2.4) + 0.8, () => {
              const [x0, y0] = P(24, sd * 2.4, -0.5),
                [x1, y1] = P(26.5, sd * 2.6, -9),
                [x2, y2] = P(25, sd * 2.2, -16);
              c.lineCap = "round";
              c.strokeStyle = "#8b7a5c";
              c.lineWidth = 2.6 * k;
              c.beginPath();
              c.moveTo(x0, y0);
              c.quadraticCurveTo(x1, y1, x2, y2);
              c.stroke();
              c.strokeStyle = W("#efe5c8");
              c.lineWidth = 1.6 * k;
              c.beginPath();
              c.moveTo(x0, y0);
              c.quadraticCurveTo(x1, y1, x2, y2);
              c.stroke();
            });
          for (const sd of [-1, 1])
            add(D(25, sd * 3) + 0.7, () => {
              c.strokeStyle = "rgba(235,225,200,.85)";
              c.lineWidth = 0.5 * k;
              for (let i = 0; i < 4; i++) {
                const [x0, y0] = P(26, sd * (1.5 + i * 0.8), 1.5),
                  [x1, y1] = P(29, sd * (3 + i * 1.6), 0.5);
                c.beginPath();
                c.moveTo(x0, y0);
                c.lineTo(x1, y1);
                c.stroke();
              }
            });
          rigEye(a, 21, 3.6, 4.8, 1.05, "#bfeaff", "170,230,255");
          rigEye(a, 21, -3.6, 4.8, 1.05, "#bfeaff", "170,230,255");
          if (!a.flash)
            for (const [u, v] of [
              [-14, -3],
              [-6, 2],
              [2, -2],
              [8, 3],
            ])
              add(D(u, v) + 0.2, () => {
                const [x, y] = P(u, v, 9.8),
                  [x1, y1] = P(u - 1.2, v, 9),
                  [x2, y2] = P(u + 1.2, v, 9);
                c.fillStyle = "rgba(205,240,255,.92)";
                c.strokeStyle = "#6d9db4";
                c.lineWidth = 0.6;
                c.beginPath();
                c.moveTo(x1, y1);
                c.lineTo(x, y - 3.5 * k);
                c.lineTo(x2, y2);
                c.closePath();
                c.fill();
                c.stroke();
              });
        },
      },
      20: {
        // Orque spectrale
        len: [-32, 26],
        wid: 10,
        speed: 4.5,
        ru: 4.6,
        mouth: [17, 26, -0.6],
        sway: [2.5, 0, 30, 0.1],
        alpha: 0.88,
        edge: "#3a7f95",
        colors: [
          ["#1f2a38", "#1f2a38", "#e8f6fb"],
          ["#1f2a38", "#24303f", "#e8f6fb"],
        ],
        nodes: [
          [-30, 1.4, 1.4],
          [-25, 2.5, 2.4],
          [-19, 4, 3.8],
          [-12, 5.6, 5.2],
          [-4, 6.6, 6.2],
          [4, 6.6, 6.2],
          [11, 5.8, 5.4],
          [17, 4.6, 4.4, 0, 1],
          [22, 3.4, 3.3, -0.3, 1],
          [25.5, 2, 2, -0.6, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, edge, k, ph, hfin, vfin, at } = a;
          vfin(
            [
              [-6, 5.8],
              [-3, 22],
              [0, 20],
              [4, 5.8],
            ],
            "#1d2633",
          );
          for (const sd of [-1, 1])
            hfin(
              -30,
              0,
              0,
              [
                [0, 0],
                [-4, 5],
                [-8, 9],
                [-6, 3],
                [-1, 0],
              ],
              "#1d2633",
              0.3 * Math.sin(ph),
              sd,
            );
          for (const sd of [-1, 1])
            hfin(
              8,
              5.5,
              -3,
              [
                [-2, 0],
                [3, 4],
                [6, 8],
                [1, 3],
                [3, 0],
              ],
              "#1d2633",
              0.35 * Math.sin(ph + (sd > 0 ? 0 : Math.PI)),
              sd,
            );
          for (const sd of [-1, 1])
            add(D(17, sd * 4) + 0.5, () => {
              const [x, y] = P(17, at(17).v + sd * 3.6, 1.2);
              c.fillStyle = W("#e8f6fb");
              c.beginPath();
              c.ellipse(x, y, 2.6 * k, 1.3 * k, Math.atan2(a.sh * a.K, a.ch), 0, 7);
              c.fill();
            });
          rigEye(a, 19.5, 3.4, 0.3, 0.9, "#eaffff", "150,240,255");
          rigEye(a, 19.5, -3.4, 0.3, 0.9, "#eaffff", "150,240,255");
        },
        after(a) {
          if (a.flash) return;
          const { c, P, k, s } = a;
          c.save();
          c.globalAlpha *= 0.5;
          for (let i = 0; i < 3; i++) {
            const [x, y] = P(-34 - i * 7, 0, Math.sin(gameTime * 3 + i) * 2);
            mpGlowDot(c, x, y, (6 - i) * k, "170,240,255", 0.6);
          }
          c.restore();
        },
      },
      5: {
        // Requin-marteau géant
        len: [-32, 22],
        wid: 12,
        speed: 5,
        ru: 4.2,
        mouth: [15, 22, -1.2],
        sway: [3.2, 6, 36, 0.13],
        colors: [
          ["#5d7f8d", "#7c9eab", "#dce6e4"],
          ["#4c6c7a", "#5d7f8d", "#c7d4d4"],
        ],
        nodes: [
          [-30, 1.2, 1.4],
          [-25, 2, 2.2],
          [-19, 3.2, 3.4],
          [-12, 4.4, 4.8],
          [-4, 5.2, 5.6],
          [4, 5.2, 5.4],
          [11, 4.4, 4.6],
          [16, 3.4, 3.6],
          [20, 2.6, 2.4, 0, 1],
          [22.5, 9.5, 1.7, 0.3, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, edge, k, ph, hfin, vfin } = a;
          vfin(
            [
              [-6, 5.2],
              [-2, 20],
              [1, 17],
              [5, 5.2],
            ],
            "#4c6c7a",
          );
          vfin(
            [
              [-17, 3.6],
              [-15, 8],
              [-13, 3.6],
            ],
            "#4c6c7a",
          );
          vfin(
            [
              [-29, 0],
              [-37, 13],
              [-33, 1],
              [-35, -6],
              [-29, -1],
            ],
            "#4c6c7a",
          );
          for (const sd of [-1, 1])
            hfin(
              9,
              4.4,
              -2,
              [
                [-2, 0],
                [-6, 7],
                [-9, 11],
                [1, 3],
                [3, 0],
              ],
              "#4c6c7a",
              0.25 * Math.sin(ph * 0.7),
              sd,
            );
          rigEye(a, 22.8, 9, 0.6, 1.05, "#e7f6ff", "190,235,255");
          rigEye(a, 22.8, -9, 0.6, 1.05, "#e7f6ff", "190,235,255");
          if (!a.flash)
            add(D(0, 0) + 0.3, () => {
              c.save();
              c.globalCompositeOperation = "lighter";
              c.strokeStyle = `rgba(190,235,255,${0.5 + 0.3 * Math.sin(gameTime * 7)})`;
              c.lineWidth = 0.9 * k;
              c.beginPath();
              for (const [u0, w0] of [
                [-14, 3],
                [0, 4.5],
              ]) {
                [
                  [0, 0],
                  [4, 1.5],
                  [2, 2.5],
                  [7, 2],
                ].forEach(([du, dw], i) => {
                  const [x, y] = P(u0 + du, a.at(u0 + du).v, w0 - dw);
                  i ? c.lineTo(x, y) : c.moveTo(x, y);
                });
              }
              c.stroke();
              c.restore();
            });
        },
      },
    };
    RIG_SPECS[HYDRA] = hydraSpec();
    // Dessins articulés des nouvelles espèces
    RIG_SPECS[GIANT_CLAM] = {
      len: [-16, 16],
      wid: 30,
      speed: 2,
      ru: 22,
      sway: [0, 0, 1, 0.1],
      colors: [["#d9ded2", "#b3bcae", "#7d877f"]],
      nodes: [[0, 15, 2.6, 0]],
      parts(a) {
        const { c, P, D, add, W, k, ph, jaw, flash, edge } = a;
        const open = Math.min(1, Math.max(0.12 + 0.08 * Math.sin(ph * 0.5), jaw));
        const rim = (z, lift) => {
          const pts = [];
          for (let i = 0; i <= 28; i++) {
            const th = (i / 28) * Math.PI * 2,
              x = Math.cos(th) * 14,
              y = Math.sin(th) * 16,
              zig = (i % 2 ? 1.1 : -1.1) * (Math.cos(th) > -0.6 ? 1 : 0);
            if (lift) {
              const ang = open * 1.15,
                u = -14 + (x + 14) * Math.cos(ang),
                w = z + (x + 14) * Math.sin(ang);
              pts.push(P(u, y, w + zig * 0.5));
            } else pts.push(P(x, y, z + zig * 0.6));
          }
          return pts;
        };
        const fillPts = (pts, g) => {
          c.beginPath();
          pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.closePath();
          c.fillStyle = g;
          c.fill();
          c.strokeStyle = edge;
          c.lineWidth = 0.9;
          c.stroke();
        };
        // manteau bleu et perle, visibles quand il s'ouvre
        add(D(0, 0) + 0.1, () => {
          fillPts(rim(3.2, false), W("#2f9c98"));
          if (open > 0.2) {
            const [x, y] = P(2, 0, 4);
            c.fillStyle = "rgba(170,255,240,.75)";
            for (let i = 0; i < 9; i++) {
              const an = i * 0.7 + ph * 0.05;
              c.beginPath();
              c.arc(x + Math.cos(an) * 9 * k, y + Math.sin(an) * 4 * k, 0.9 * k, 0, 7);
              c.fill();
            }
            if (!flash && open > 0.4) mpGlowDot(c, x, y, 8 * k, "255,250,230", 0.8);
            iconOval(c, x, y, 2.6 * k, 2.2 * k, "#f6f0e4", "#a89e88");
          }
        });
        // coquille supérieure qui pivote sur la charnière
        add(D(0, 0) + 0.3, () => {
          const pts = rim(3.4, true);
          let cx = 0,
            cy = 0;
          pts.forEach(([x, y]) => {
            cx += x;
            cy += y;
          });
          cx /= pts.length;
          cy /= pts.length;
          const g = c.createLinearGradient(cx, cy - 14 * k, cx, cy + 10 * k);
          g.addColorStop(0, W("#eef1e8"));
          g.addColorStop(1, W("#a3ae9f"));
          fillPts(pts, g);
          const hg = P(-14, 0, 3.4);
          c.strokeStyle = "rgba(70,80,70,.5)";
          c.lineWidth = 0.8 * k;
          for (let i = 3; i < 26; i += 3) {
            const [x, y] = pts[i];
            c.beginPath();
            c.moveTo(...hg);
            c.lineTo(x, y);
            c.stroke();
          }
          c.fillStyle = "rgba(240,140,170,.55)";
          for (const i of [5, 11, 18]) {
            const [x, y] = pts[i];
            c.beginPath();
            c.arc((x + hg[0] * 1.4) / 2.4, (y + hg[1] * 1.4) / 2.4, 1.5 * k, 0, 7);
            c.fill();
          }
        });
      },
    };
    RIG_SPECS[FLYING_FISH] = {
      len: [-10, 10],
      wid: 4,
      speed: 8,
      ru: 3.6,
      sway: [1.4, 4, 14, 0.25],
      colors: [["#3d6aa0", "#7aa6d6", "#e6f0f8"]],
      nodes: [
        [-9, 0.6, 0.8],
        [-6, 1.2, 1.6],
        [-2, 1.6, 2.1],
        [2, 1.7, 2.2],
        [6, 1.4, 1.8],
        [9, 0.8, 1],
      ],
      lift(ph, s) {
        return Math.max(0, Math.sin(ph * 0.35 + (s.seed || 0))) * 14;
      },
      parts(a) {
        const { c, P, D, add, W, k, ph, hfin, s } = a;
        const air = Math.max(0, Math.sin(ph * 0.35 + (s.seed || 0)));
        a.vfin(
          [
            [-9, 0],
            [-14, 5],
            [-12.5, 0],
            [-14, -4],
            [-9, -0.4],
          ],
          "#2d5688",
        );
        for (const sd of [-1, 1])
          hfin(
            3,
            1.4,
            0.6,
            [
              [1, 0],
              [-2, 6 + air * 4],
              [-7, 9 + air * 5],
              [-6, 3],
              [-1, 0],
            ],
            "#9cc8ee",
            -(air * 0.25 + 0.15 * Math.sin(ph * 2)),
            sd,
          );
      },
    };
    RIG_SPECS[GHOST_SQUID] = {
      len: [-30, 18],
      wid: 10,
      speed: 4,
      ru: 4.4,
      sway: [1.4, 0, 30, 0.15],
      alpha: 0.7,
      edge: "#5aa0b8",
      colors: [["#cfe8f2", "#a8d0e0", "#e6f6fb"]],
      nodes: [
        [-6, 0.8, 0.8, 1],
        [-3, 2.6, 2.4, 1.2],
        [2, 3.8, 3.6, 1.4],
        [8, 4.4, 4.2, 1.4],
        [13, 4, 3.8, 1.2],
        [17, 2.6, 2.6, 1],
        [19.5, 1, 1, 0.8],
      ],
      parts(a) {
        const { c, P, D, add, W, k, ph, flash } = a;
        for (const sd of [-1, 1])
          a.hfin(
            17,
            1.6,
            1.2,
            [
              [1, 0],
              [-2, 4],
              [-5, 5],
              [-3, 1.5],
              [0, 0],
            ],
            "#b6dcea",
            0.3 * Math.sin(ph * 1.4),
            sd,
          );
        for (let i = 0; i < 10; i++) {
          const v0 = (i - 4.5) * 0.9,
            long = i === 2 || i === 7;
          add(D(-6, v0) - 0.2, () => {
            c.lineCap = "round";
            const L = long ? 15 : 9;
            c.strokeStyle = flash ? "#fff" : "rgba(190,225,238,.75)";
            c.lineWidth = (long ? 1 : 1.6) * k;
            c.beginPath();
            for (let j = 0; j <= L; j++) {
              const u = -6 - j * 2,
                vv = v0 * (1 + j * 0.12) + Math.sin(ph * 1.3 - j * 0.5 + i) * j * 0.25,
                [x, y] = P(u, vv, 1 + Math.sin(ph - j * 0.4 + i) * 0.6);
              j ? c.lineTo(x, y) : c.moveTo(x, y);
            }
            c.stroke();
          });
        }
        if (!flash)
          for (const [u, v] of [
            [2, 2],
            [6, -2.5],
            [10, 2],
            [13, -1.5],
            [4, -0.5],
          ])
            add(D(u, v) + 0.3, () => {
              const at = a.at(u),
                [x, y] = P(u, at.v + v, 5);
              mpGlowDot(c, x, y, 3 * k, "130,240,255", 0.45 + 0.45 * Math.max(0, Math.sin(gameTime * 2 + u)));
            });
        rigEye(a, 0, 3, 2.2, 1.3, "#e8ffff", "140,240,255");
        rigEye(a, 0, -3, 2.2, 1.3, "#e8ffff", "140,240,255");
      },
    };
    RIG_SPECS[GIANT_ISOPOD] = {
      len: [-20, 20],
      wid: 16,
      speed: 5,
      ru: 4.2,
      sway: [0.6, 0, 20, 0.2],
      mouth: null,
      colors: [
        ["#b7a8c4", "#9a8aaa", "#d8cfe0"],
        ["#8a7a9c", "#76668a", "#c6bbd2"],
      ],
      nodes: [
        [-19, 4, 2, 1, 1],
        [-15, 7, 3.4, 1.4],
        [-11, 9, 4.4, 1.6, 1],
        [-7, 10, 5, 1.8],
        [-3, 10.6, 5.4, 2, 1],
        [1, 10.8, 5.6, 2],
        [5, 10.6, 5.4, 2, 1],
        [9, 10, 5, 1.8],
        [13, 9, 4.4, 1.6, 1],
        [16.5, 7, 3.6, 1.4],
        [19, 4.6, 2.4, 1.2, 1],
      ],
      parts(a) {
        const { c, P, D, add, W, k, ph, flash, edge } = a;
        for (let i = 0; i < 7; i++) {
          const u = -12 + i * 4;
          for (const sd of [-1, 1]) {
            const sw = Math.sin(ph * 1.6 - i * 0.8 + (sd > 0 ? 0 : Math.PI));
            add(D(u, sd * 12), () => {
              const at = a.at(u),
                p0 = P(u, at.v + sd * 8, 0),
                p1 = P(u + sw * 1.6, at.v + sd * 12.5, -1),
                p2 = P(u + sw * 2.4, at.v + sd * 14, -3.5);
              c.lineCap = "round";
              for (const [lw, cl] of [
                [2.4, edge],
                [1.4, W("#7a6a8c")],
              ]) {
                c.strokeStyle = cl;
                c.lineWidth = lw * k;
                c.beginPath();
                c.moveTo(...p0);
                c.lineTo(...p1);
                c.lineTo(...p2);
                c.stroke();
              }
            });
          }
        }
        for (const sd of [-1, 1])
          add(D(20, sd * 3) + 0.5, () => {
            const at = a.at(19),
              p0 = P(19.5, at.v + sd * 2.5, 2.5),
              p1 = P(25, at.v + sd * 7, 4 + Math.sin(ph + sd) * 1.5),
              p2 = P(29, at.v + sd * 12, 2);
            c.strokeStyle = W("#6a5a7c");
            c.lineWidth = 1 * k;
            c.beginPath();
            c.moveTo(...p0);
            c.quadraticCurveTo(...p1, ...p2);
            c.stroke();
          });
        for (const sd of [-1, 1])
          a.hfin(
            -19,
            2.5,
            1,
            [
              [0, 0],
              [-4, 2],
              [-6, 4],
              [-3, 4.4],
              [0, 2],
            ],
            "#76668a",
            0,
            sd,
          );
        rigEye(a, 17.5, 4.6, 4, 1, "#ff9a6a", "255,140,90");
        rigEye(a, 17.5, -4.6, 4, 1, "#ff9a6a", "255,140,90");
      },
    };

    RIG_SPECS[28] = Object.assign({}, RIG_SPECS[0], {
      dense: null,
      alpha: 0.8,
      edge: "#8aa0b8",
      colors: [["#f1f6fa", "#d6dff0", "#a9b6d6"]],
      after(a) {
        if (a.flash) return;
        const { c, P, k } = a;
        for (let i = 0; i < 4; i++) {
          const q = (gameTime * 0.35 + i / 4) % 1,
            [x, y] = P(-6 - q * 10, (i - 1.5) * 6, 8 + q * 6);
          mpGlowDot(c, x, y, (6 + q * 8) * k, "225,235,245", 0.35 * (1 - q));
        }
      },
    }); // Méduse des brumes
    function drawLegacyMarineProfile(c, s, x, y, k, flash) {
      const id = s.type,
        side = Math.cos(s.h) < 0 ? -1 : 1;
      if (id === 7) {
        drawCrocRig(c, s, x, y, k, flash);
        return true;
      }
      if (RIG_SPECS[id]) {
        drawRigMonster(c, s, x, y, k, flash, RIG_SPECS[id]);
        return true;
      }
      const colors = {
        0: ["#ad8ec2", "#765e99"],
        1: ["#80936e", "#43594c"],
        2: ["#9b8581", "#654f59"],
        3: ["#b9694f", "#542d3a"],
        4: ["#b1c6bc", "#557c84"],
        5: ["#8cabb6", "#385e70"],
        6: ["#a9b88e", "#55796b"],
        7: ["#7d9871", "#425d56"],
        8: ["#b0bbc1", "#697f8f"],
        9: ["#9abaca", "#4f728c"],
        10: ["#d2835f", "#67434a"],
        [LEVIATHAN]: ["#adced5", "#506d89"],
        17: ["#88a19a", "#485f62"],
        [COAST_SHARK]: ["#a0b4b9", "#4e6976"],
        19: ["#b7839c", "#64455d"],
        20: ["#b4cad6", "#467c94"],
        21: ["#c6876b", "#623f54"],
        22: ["#e2a57d", "#946773"],
        23: ["#939dad", "#4d5b79"],
        25: ["#9a889b", "#4b425a"],
      };
      if (id === PIRATE || SEA_MONSTER_TYPES[id].ghostShip) {
        drawSideSpectralShip(c, x, y, k, s.h, id !== PIRATE);
        return true;
      }
      if (id === 18) {
        drawLateralOctopus(c, x, y, k * 0.8, "#8d6389", "#513c63", flash);
        return true;
      }
      const palette = colors[id];
      if (!palette) return false;
      const [light, dark] = palette;
      c.save();
      c.translate(x, y);
      c.scale(side * k, k);
      const shadow = () => iconOval(c, -10, 4, 22, 4, "#23374755");
      shadow();
      if (FANTASY_PROFILE.has(id)) {
        drawFantasyProfile(c, id, s, flash);
      } else if (id === 0) {
        for (let i = -3; i <= 3; i++)
          adventurerLine(c, "#b09bc9aa", 1.3, () => {
            c.moveTo(i * 4, 1);
            c.quadraticCurveTo(i * 5 + Math.sin(gameTime * 4 + i) * 5, 14, i * 5, 24);
          });
        adventurerForm(
          c,
          flash ? "#fff" : light,
          () => {
            c.moveTo(-19, 0);
            c.bezierCurveTo(-18, -31, 18, -32, 19, 0);
            c.quadraticCurveTo(0, 10, -19, 0);
          },
          dark,
        );
      } else if (id === 23) {
        for (const sign of [-1, 1])
          iconShape(
            c,
            [
              [0, -5],
              [sign * 26, -20],
              [sign * 16, -5],
              [sign * 11, 3],
              [0, 4],
            ],
            light,
            dark,
          );
        iconShape(
          c,
          [
            [-9, -8],
            [6, -11],
            [12, -7],
            [24, -6],
            [12, -2],
            [2, 5],
            [-10, 2],
          ],
          flash ? "#fff" : "#c6c1bc",
          dark,
        );
      } else {
        const long = [3, 7, 17, 19, 21, LEVIATHAN].includes(id),
          stocky = [1, 2, 8, 25].includes(id),
          L = long ? 34 : stocky ? 24 : 22,
          H = stocky ? 12 : 8;
        const tail = Math.sin(gameTime * 5 + (s.seed || 0)) * (long ? 4 : 2);
        if (!stocky || id === 8)
          iconShape(
            c,
            [
              [-L, -2],
              [-L - 13, -10 + tail],
              [-L - 8, 0],
              [-L - 13, 8 + tail],
              [-L, 3],
            ],
            dark,
            "#344654",
          );
        adventurerForm(
          c,
          flash ? "#fff" : light,
          () => {
            c.moveTo(-L, 1);
            c.bezierCurveTo(-L + 6, -H, 1, -H - 7, 13, -H);
            c.quadraticCurveTo(22, -H * 0.8, 23, -2);
            c.bezierCurveTo(19, 7, -5, 10, -L, 1);
          },
          dark,
        );
        if (id === 1) iconOval(c, -10, -7, 14, 9, dark, -0.12, "#394d46");
        if ([3, 5, 20, 21, 22, LEVIATHAN, COAST_SHARK].includes(id))
          iconShape(
            c,
            [
              [-15, -6],
              [-10, id === 20 ? -22 : -17],
              [1, -9],
              [4, -7],
            ],
            dark,
            "#395060",
          );
        if ([2, 9].includes(id))
          for (const dy of [0, 3])
            iconShape(
              c,
              [
                [17, -2 + dy],
                [id === 9 ? 42 : 26, id === 9 ? -7 : 9 + dy],
                [20, 2 + dy],
              ],
              "#ead7af",
              "#77665a",
            );
        if ([3, 10, 21].includes(id))
          for (const q of [-18, -9, 0])
            adventurerLine(c, "#ffc183", 1.1, () => {
              c.moveTo(q, -7);
              c.lineTo(q + 4, -3);
              c.lineTo(q + 1, 1);
            });
        if (id === 25)
          adventurerLine(c, "#cde8b8", 1.45, () => {
            c.moveTo(2, -10);
            c.quadraticCurveTo(7, -29, 22, -24);
          });
        if (id === 25) iconOval(c, 22, -24, 2.2, 2.2, "#e3ffd3");
        iconOval(c, 15, -4, 1.65, 1.45, id === 20 ? "#dedcda" : "#e6b777", 0, "#45404b");
        adventurerLine(c, dark, 1, () => {
          c.moveTo(16, 2);
          c.lineTo(22, 0);
        });
      }
      c.restore();
      return true;
    }
    function drawMonster(s, ox, oy) {
      const c = monsterCtx,
        ty = s.type || 0,
        M = SEA_MONSTER_TYPES[ty],
        N = s.segs.length,
        fl = s.flash > 0,
        sk = s.sk || 1,
        jaw = s.jaw || 0,
        pv = !!s.preview;
      const F = (col) => (fl ? "#fff" : col);
      const q = (i) => {
        const v = Math.sin((s.seed || 1) + i * 12.9898) * 43758.5453;
        return v - Math.floor(v);
      };
      const ang = (k) => {
        const a = s.segs[Math.max(0, k - 1)],
          b = s.segs[k];
        return k === 0 ? s.h : Math.atan2(a.y - b.y, a.x - b.x);
      };
      const h = s.segs[0],
        HX = h.x + ox,
        HY = h.y + oy;
      if (!pv) {
        const far = Math.max(M.n * M.gap + 120, ty === HYDRA || ty === MANTA ? 280 : 0) * sk;
        if (HX < -far || HX > W + far || HY < -far || HY > H + far) return;
      }
      c.save();
      if (s.flinch > 0 && !pv) c.translate((Math.random() - 0.5) * 3.2, (Math.random() - 0.5) * 3.2);
      if (ty === PIRATE || M.ev)
        c.globalAlpha =
          (pv ? 1 : (s.fade ?? 1)) *
          (ty === PIRATE && s.hidden && !pv && s.fade >= 1 ? 0.22 + Math.sin(gameTime * 18) * 0.06 : 1);
      const showProfile = pv || !(s.hidden || s.mode === "fin" || s.mode === "lurk" || s.mode === "dive");
      if (!pv) {
        if (s._vis !== undefined && s._vis !== showProfile && ty !== 23) {
          for (let p = 0; p < 14; p++) {
            const a = Math.random() * 7,
              v = 40 + Math.random() * 90;
            effects.push({
              x: h.x + Math.cos(a) * 10 * sk,
              y: h.y + Math.sin(a) * 6 * sk,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v * 0.6 - 40,
              life: 0.7,
              c: "235,248,252",
              r: 2.5 + Math.random() * 2.5,
            });
          }
        }
        s._vis = showProfile;
      } // Gerbe d'eau
      if (showProfile) {
        let drawn = false;
        if (ty === HYDRA && (s.heads?.length || 0) > 0 && !RIG_SPECS[HYDRA]) {
          drawSideHydra(c, s, ox, oy, sk);
          drawn = true;
        } else if ((ty === 11 || ty === 16) && !RIG_SPECS[ty]) {
          drawSideMonster(c, s, HX, HY, sk * (ty === 16 ? 0.46 : 0.86), fl, "crab");
          drawn = true;
        } else drawn = drawLegacyMarineProfile(c, s, HX, HY, sk, fl);
        if (drawn) {
          c.restore();
          if (!pv && ty !== HYDRA && s.hp < s.maxHp && !s.hidden)
            hpBar(HX, HY - 32 * sk, Math.max(20, 34 * sk), s.hp / s.maxHp);
          return;
        }
      }
      const relief = MONSTER_RELIEF[ty],
        submerged = s.hidden || s.mode === "fin" || s.mode === "lurk" || s.mode === "dive";
      if (relief && (pv || !submerged)) {
        const [offset, size, shape, light, dark] = relief;
        const x = HX + Math.cos(s.h) * offset * sk,
          y = HY + Math.sin(s.h) * offset * sk;
        drawMonsterCrest(
          c,
          x,
          y - (shape === "shell" ? 7 : shape === "sail" ? 7 : 4) * sk,
          s.h,
          size * sk,
          fl,
          [light, dark],
          shape,
        );
      }
      if (ty === 0) {
        // ===== Méduse colossale : cloche translucide, canaux radiaires, bras oraux et longs filaments =====
        const pulse = 1 + Math.sin(gameTime * 3 + s.wob) * 0.07,
          R0 = 20 * sk * pulse;
        c.save();
        c.lineCap = "round";
        for (let i = 0; i < 9; i++) {
          const off = (i - 4) * 2.6 * sk + (q(i + 30) - 0.5) * 2 * sk,
            cut = Math.max(3, Math.round(N * (0.45 + q(i + 50) * 0.55)));
          c.strokeStyle = fl
            ? "rgba(255,255,255,.9)"
            : `rgba(${180 + i * 4},${200 + i * 3},${215},${0.22 + (i % 3) * 0.06})`;
          c.lineWidth = (i % 3 ? 0.9 : 1.6) * sk;
          c.beginPath();
          for (let k = 0; k < Math.min(N, cut); k++) {
            const g = s.segs[k],
              a = ang(k),
              w = Math.sin(gameTime * 2.4 + k * 0.7 + i) * 5 * sk * (k / N),
              qq = off * (1 + k * 0.1);
            c.lineTo(g.x + ox - Math.sin(a) * (qq + w), g.y + oy + Math.cos(a) * (qq + w));
          }
          c.stroke();
        }
        // bras oraux frisés
        for (const sd of [-1, 1]) {
          c.strokeStyle = fl ? "#fff" : "rgba(215,180,165,.38)";
          c.lineWidth = 2 * sk;
          c.beginPath();
          for (let k = 0; k < Math.min(N, 5); k++) {
            const g = s.segs[k],
              a = ang(k),
              w = sd * (2 + Math.sin(gameTime * 3 + k * 1.7) * 3) * sk;
            c.lineTo(g.x + ox - Math.sin(a) * w, g.y + oy + Math.cos(a) * w);
          }
          c.stroke();
          c.strokeStyle = "rgba(150,100,95,.35)";
          c.lineWidth = 0.7;
          c.stroke();
        }
        // cnidocytes
        for (let k = 2; k < N * 0.45; k += 2) {
          const g = s.segs[k],
            a = ang(k);
          for (const sd of [-1, 1]) {
            c.fillStyle = "rgba(200,230,170,.35)";
            c.beginPath();
            c.arc(g.x + ox - Math.sin(a) * sd * 6 * sk, g.y + oy + Math.cos(a) * sd * 6 * sk, 1.3 * sk, 0, 7);
            c.fill();
          }
        }
        if (!pv && Math.random() < 0.22) {
          const k = (1 + Math.random() * (N - 1)) | 0,
            g = s.segs[k];
          c.strokeStyle = "rgba(220,250,255,.85)";
          c.lineWidth = 1.2;
          c.beginPath();
          let x = g.x + ox,
            y = g.y + oy;
          c.moveTo(x, y);
          for (let j = 0; j < 4; j++) {
            x += (Math.random() - 0.5) * 16;
            y += (Math.random() - 0.5) * 16;
            c.lineTo(x, y);
          }
          c.stroke();
        }
        c.restore();
        c.fillStyle = "rgba(0,18,28,.22)";
        c.beginPath();
        c.ellipse(HX + 4, HY + 6, R0, R0 * 0.95, 0, 0, 7);
        c.fill();
        const rim = HY - 3 * sk,
          top = HY - R0 * 1.22;
        const bg = c.createLinearGradient(0, top, 0, rim);
        bg.addColorStop(0, fl ? "#fff" : "rgba(228,246,252,.85)");
        bg.addColorStop(0.48, "rgba(166,202,219,.75)");
        bg.addColorStop(1, "rgba(85,113,150,.72)");
        c.fillStyle = bg;
        c.strokeStyle = "rgba(201,228,243,.83)";
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(HX - R0, rim);
        c.bezierCurveTo(HX - R0 * 0.92, top, HX + R0 * 0.92, top, HX + R0, rim);
        c.quadraticCurveTo(HX, rim + R0 * 0.52, HX - R0, rim);
        c.fill();
        c.stroke();
        c.strokeStyle = "rgba(223,242,251,.52)";
        c.lineWidth = 0.85;
        for (const f of [-0.8, -0.45, 0, 0.45, 0.8]) {
          c.beginPath();
          c.moveTo(HX + f * R0 * 0.42, top + R0 * 0.29);
          c.quadraticCurveTo(HX + f * R0 * 0.9, rim - R0 * 0.6, HX + f * R0, rim + R0 * 0.12);
          c.stroke();
        }
        c.fillStyle = "rgba(150,174,213,.5)";
        c.beginPath();
        c.ellipse(HX, rim, R0 * 0.97, R0 * 0.25, 0, 0, 7);
        c.fill();
        c.stroke();
        c.strokeStyle = "rgba(191,219,238,.5)";
        for (let i = 0; i < 7; i++) {
          const x = HX + (i - 3) * R0 * 0.24,
            dy = 8 + Math.sin(gameTime * 4 + i) * 3;
          c.beginPath();
          c.moveTo(x, rim + R0 * 0.15);
          c.quadraticCurveTo(x + 4, rim + dy, x - 2, rim + dy * 2.1);
          c.stroke();
        }
        {
          const pr = R0 * (0.22 + Math.sin(gameTime * 4 + s.wob) * 0.04);
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha *= 0.5;
          c.drawImage(softDot("170,230,255"), HX - pr * 2.4, HY - pr * 2.4, pr * 4.8, pr * 4.8);
          c.restore();
        }
        if (jaw > 0.3 && !pv) {
          c.strokeStyle = `rgba(200,245,255,${jaw})`;
          c.lineWidth = 1.4;
          for (let j = 0; j < 3; j++) {
            const a = Math.random() * 7;
            let x = HX + Math.cos(a) * R0,
              y = HY + Math.sin(a) * R0;
            c.beginPath();
            c.moveTo(x, y);
            for (let qq = 0; qq < 3; qq++) {
              x += Math.cos(a) * 8 + (Math.random() - 0.5) * 10;
              y += Math.sin(a) * 8 + (Math.random() - 0.5) * 10;
              c.lineTo(x, y);
            }
            c.stroke();
          }
        }
      } else if (ty === 1) {
        // ===== Tortue-serpent : carapace à trois carènes, cou épais, bec crochu =====
        const a = s.h,
          R0 = 22 * sk,
          pad = Math.sin(s.wob * 2) * 0.5;
        c.save();
        c.translate(HX + 4, HY + 6);
        c.rotate(a);
        c.fillStyle = "rgba(0,18,28,.28)";
        c.beginPath();
        c.ellipse(0, 0, R0 * 1.1, R0 * 0.95, 0, 0, 7);
        c.fill();
        c.restore();
        c.translate(HX, HY);
        c.rotate(a);
        // pattes griffues
        [-1, 1].forEach((sd) => {
          for (const [px, rot, L] of [
            [R0 * 0.45, 0.6 + pad, 12],
            [-R0 * 0.55, 2.4 - pad, 9],
          ]) {
            c.save();
            c.translate(px, sd * R0 * 0.78);
            c.rotate(sd * rot);
            c.fillStyle = F("#2f3424");
            c.beginPath();
            c.moveTo(0, -3.2 * sk);
            c.lineTo(L * 0.6 * sk, -4.4 * sk);
            c.lineTo(L * 1.25 * sk, -2 * sk);
            c.lineTo(L * 1.3 * sk, 1.6 * sk);
            c.lineTo(L * 0.55 * sk, 3.8 * sk);
            c.lineTo(0, 3 * sk);
            c.closePath();
            c.fill();
            c.strokeStyle = "rgba(15,15,10,.6)";
            c.lineWidth = 0.6;
            for (let i = 1; i < 4; i++) {
              c.beginPath();
              c.moveTo(i * L * 0.25 * sk, -2.5 * sk);
              c.lineTo(i * L * 0.25 * sk + 1, 2.5 * sk);
              c.stroke();
            }
            c.fillStyle = "#1a1a14";
            for (let j = -1; j <= 1; j++) {
              c.beginPath();
              c.moveTo(L * 1.2 * sk, j * 1.6 * sk);
              c.lineTo(L * 1.45 * sk, j * 2.2 * sk);
              c.lineTo(L * 1.2 * sk, j * 1.6 * sk + 0.8);
              c.fill();
            }
            c.restore();
          }
        });
        c.fillStyle = F("#2b3020");
        c.beginPath();
        c.moveTo(-R0 * 0.9, 0);
        c.lineTo(-R0 * 1.6, 3 * sk);
        c.lineTo(-R0 * 0.95, 5 * sk);
        c.fill();
        // cou et tête
        const L = (14 + 34 * jaw) * sk;
        c.strokeStyle = F("#3a3f2c");
        c.lineWidth = 10 * sk;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(R0 * 0.6, 0);
        c.quadraticCurveTo(R0 * 0.6 + L * 0.5, Math.sin(gameTime * 4) * 6 * sk * (1 - jaw), R0 * 0.6 + L, 0);
        c.stroke();
        c.strokeStyle = "rgba(20,22,14,.5)";
        c.lineWidth = 1;
        for (let i = 1; i < 5; i++) {
          const x = R0 * 0.6 + (L * i) / 5;
          c.beginPath();
          c.moveTo(x, -4 * sk);
          c.lineTo(x + 2, 4 * sk);
          c.stroke();
        }
        c.save();
        c.translate(R0 * 0.6 + L, 0);
        c.scale(sk, sk);
        c.fillStyle = F("#363b28");
        c.beginPath();
        c.moveTo(-4, -6.5);
        c.lineTo(3, -9);
        c.lineTo(9, -8);
        c.lineTo(15, -4);
        c.lineTo(20, 0);
        c.lineTo(15, 4);
        c.lineTo(9, 8);
        c.lineTo(3, 9);
        c.lineTo(-4, 6.5);
        c.closePath();
        c.fill();
        if (!fl) {
          c.fillStyle = "rgba(15,16,10,.35)";
          c.beginPath();
          c.moveTo(3, -9);
          c.lineTo(6, 0);
          c.lineTo(3, 9);
          c.lineTo(-4, 6.5);
          c.lineTo(-4, -6.5);
          c.fill();
        }
        c.fillStyle = F("#1c2014");
        c.beginPath();
        c.moveTo(14, -3.6);
        c.lineTo(20.5, -1.2);
        c.lineTo(23, 1.8);
        c.lineTo(19.5, 0.6);
        c.lineTo(15.5, 3.4);
        c.closePath();
        c.fill();
        if (jaw > 0.3) {
          c.fillStyle = "#4a1414";
          c.beginPath();
          c.moveTo(6, 0);
          c.lineTo(17, -2.5 * jaw);
          c.lineTo(17, 2.5 * jaw);
          c.fill();
        }
        c.fillStyle = "rgba(120,130,90,.35)";
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          c.arc(2 + i * 2, (i % 2 ? -1 : 1) * 4, 1, 0, 7);
          c.fill();
        }
        drawMonsterEye(c, 6, -4.6, 1.5, "#9a8a3a", "slit");
        drawMonsterEye(c, 6, 4.6, 1.5, "#9a8a3a", "slit");
        c.restore();
        // carapace
        const sg = c.createRadialGradient(-R0 * 0.3, -R0 * 0.3, R0 * 0.1, 0, 0, R0 * 1.05);
        sg.addColorStop(0, F("#4a4a32"));
        sg.addColorStop(1, F("#23251a"));
        c.fillStyle = sg;
        c.beginPath();
        for (let i = 0; i <= 32; i++) {
          const aa = (i / 32) * Math.PI * 2,
            back = Math.cos(aa) < -0.2,
            r = 1 + (i % 2 ? (back ? 0.12 : 0.04) : -0.02) - (Math.abs(i - 21) < 1 ? 0.1 : 0);
          c.lineTo(Math.cos(aa) * R0 * 1.05 * r, Math.sin(aa) * R0 * 0.9 * r);
        }
        c.fill();
        c.strokeStyle = "rgba(10,12,6,.7)";
        c.lineWidth = 1.2;
        for (const yy of [-0.42, 0, 0.42]) {
          c.beginPath();
          c.moveTo(-R0 * 0.8, yy * R0);
          c.quadraticCurveTo(0, yy * R0 * 1.1, R0 * 0.8, yy * R0 * 0.9);
          c.stroke();
        }
        for (const yy of [-0.42, 0, 0.42])
          for (let i = -2; i <= 2; i++) {
            const x = i * R0 * 0.32,
              y = yy * R0;
            c.fillStyle = F("#1c1e14");
            c.beginPath();
            c.moveTo(x - 3 * sk, y);
            c.lineTo(x + 1 * sk, y - 2.4 * sk);
            c.lineTo(x + 4 * sk, y);
            c.lineTo(x + 1 * sk, y + 1.4 * sk);
            c.fill();
            c.fillStyle = "rgba(150,150,110,.25)";
            c.beginPath();
            c.moveTo(x - 2 * sk, y - 0.4);
            c.lineTo(x + 1 * sk, y - 2 * sk);
            c.lineTo(x + 2 * sk, y - 0.6);
            c.fill();
          }
        c.strokeStyle = "rgba(15,15,8,.5)";
        c.lineWidth = 0.8;
        for (let i = 0; i < 14; i++) {
          const aa = (i / 14) * Math.PI * 2;
          c.beginPath();
          c.moveTo(Math.cos(aa) * R0 * 0.85, Math.sin(aa) * R0 * 0.73);
          c.lineTo(Math.cos(aa) * R0 * 1.05, Math.sin(aa) * R0 * 0.9);
          c.stroke();
        }
        // algues et vase
        for (let i = 0; i < 10; i++) {
          const aa = q(i) * 7,
            rr = R0 * (0.15 + q(i + 9) * 0.7);
          c.fillStyle = i % 2 ? "rgba(70,95,40,.55)" : "rgba(95,85,50,.45)";
          c.beginPath();
          c.ellipse(
            Math.cos(aa) * rr,
            Math.sin(aa) * rr * 0.85,
            R0 * (0.08 + q(i + 3) * 0.1),
            R0 * (0.05 + q(i + 5) * 0.06),
            aa,
            0,
            7,
          );
          c.fill();
        }
        c.strokeStyle = "rgba(70,95,45,.45)";
        c.lineWidth = 0.8;
        for (let i = 0; i < 5; i++) {
          const aa = i * 1.3 + 0.5,
            x = Math.cos(aa) * R0 * 0.55,
            y = Math.sin(aa) * R0 * 0.45;
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x - 7, y + Math.sin(gameTime * 2 + i) * 4, x - 16, y + 3);
          c.stroke();
        }
      } else if (ty === 2) {
        // ===== Morse titan : masse lourde et plissée, mufle carré, défenses longues et inégales, yeux enfoncés =====
        const fp = Math.sin(s.wob * 2.2);
        const P = drawMonsterBody(
          c,
          s,
          ox,
          oy,
          (k) => M.rad(k) * sk * [0.82, 1.04, 0.9, 0.55][Math.min(k, 3)],
          5,
          9 * sk,
          6 * sk,
          0.06,
        );
        // nageoires antérieures anguleuses, asymétriques
        {
          const p1 = P[1];
          [-1, 1].forEach((sd) => {
            c.save();
            c.translate(p1.x, p1.y);
            c.rotate(p1.a + sd * (1.75 + fp * (sd > 0 ? 0.18 : 0.1)));
            c.scale(sk, sk);
            const W = p1.w / sk;
            c.fillStyle = F("#3c2a20");
            c.beginPath();
            c.moveTo(W - 4, -5);
            c.quadraticCurveTo(W + 8, -6.5, W + 18, -3.5);
            c.lineTo(W + 22, -0.5);
            c.lineTo(W + 19, 1.5);
            c.lineTo(W + 21, 3.5);
            c.quadraticCurveTo(W + 8, 5, W - 4, 4);
            c.closePath();
            c.fill();
            if (!fl) {
              c.strokeStyle = "rgba(15,8,5,.6)";
              c.lineWidth = 0.6;
              for (let i = -1; i <= 2; i++) {
                c.beginPath();
                c.moveTo(W + 3, i * 1.8);
                c.lineTo(W + 17, i * 1.2);
                c.stroke();
              }
            }
            c.restore();
          });
        }
        // nageoires postérieures en éventail, ébréchées
        {
          const tl = P[P.length - 1];
          c.save();
          c.translate(tl.x, tl.y);
          c.rotate(tl.a);
          c.scale(sk, sk);
          c.fillStyle = F("#33241b");
          [-1, 1].forEach((sd) => {
            const sp = sd * (9 + fp * sd * 2);
            c.beginPath();
            c.moveTo(-4, sd * 2);
            c.lineTo(-12, sp * 0.8);
            c.lineTo(-21, sp * 1.15);
            c.lineTo(-19, sp * 0.85);
            c.lineTo(-22, sp * 0.6);
            c.lineTo(-17, sd * 2.5);
            c.closePath();
            c.fill();
          });
          c.restore();
        }
        shadeMonsterShape(c, P, "#5a4032", "rgba(25,14,9,.92)", "#a88268", fl);
        if (!fl) {
          c.save();
          c.clip(P.path);
          // plis de graisse anguleux
          c.lineWidth = 0.8;
          for (let i = 0; i < P.length - 1; i++) {
            const p = P[i],
              r = P[i + 1];
            for (let j = 0; j < 3; j++) {
              const f = (j + 0.5) / 3,
                x = p.x + (r.x - p.x) * f,
                y = p.y + (r.y - p.y) * f,
                a = p.a,
                w = (p.w + (r.w - p.w) * f) * 1.05,
                bk = (q(i * 5 + j) - 0.5) * 0.5;
              c.strokeStyle = `rgba(30,18,12,${0.25 + q(i * 3 + j) * 0.25})`;
              c.beginPath();
              c.arc(
                x - Math.cos(a) * w * 0.9,
                y - Math.sin(a) * w * 0.9,
                w * 1.02,
                a - 0.95 + bk,
                a + 0.95 + bk,
              );
              c.stroke();
            }
          }
          textureMonsterShape(c, P, s, "rgba(150,90,75,.32)", 26, 2.2);
          textureMonsterShape(c, P, { seed: (s.seed || 1) + 11 }, "rgba(30,18,12,.35)", 18, 1.6);
          drawMonsterScars(c, P, { seed: (s.seed || 1) + 2 });
          drawMonsterScars(c, P, s);
          c.fillStyle = "rgba(215,232,240,.14)";
          for (let k = 1; k < P.length; k++) {
            const p = P[k];
            c.beginPath();
            c.ellipse(
              p.x + Math.sin(p.a) * p.w * 0.3,
              p.y - Math.cos(p.a) * p.w * 0.3,
              p.w * 0.35,
              p.w * 0.15,
              p.a + 0.4,
              0,
              7,
            );
            c.fill();
          }
          c.restore();
        }
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        // tête lourde et mufle carré
        c.fillStyle = F("#5e4434");
        c.beginPath();
        c.moveTo(-2, -11);
        c.lineTo(9, -12.5);
        c.lineTo(17, -10.5);
        c.lineTo(23, -8);
        c.lineTo(25, -3);
        c.lineTo(25, 3);
        c.lineTo(23, 8);
        c.lineTo(17, 10.5);
        c.lineTo(9, 12.5);
        c.lineTo(-2, 11);
        c.closePath();
        c.fill();
        if (!fl) {
          c.fillStyle = "rgba(30,18,12,.35)";
          c.beginPath();
          c.moveTo(9, -12.5);
          c.lineTo(12, 0);
          c.lineTo(9, 12.5);
          c.lineTo(-2, 11);
          c.lineTo(-2, -11);
          c.fill();
          c.fillStyle = "#6e5240";
          c.beginPath();
          c.moveTo(16, -9.5);
          c.lineTo(23, -7.5);
          c.lineTo(25, 0);
          c.lineTo(23, 7.5);
          c.lineTo(16, 9.5);
          c.lineTo(18, 0);
          c.closePath();
          c.fill();
          c.fillStyle = "rgba(35,22,15,.65)";
          for (let i = 0; i < 24; i++) {
            c.beginPath();
            c.arc(18.5 + (i % 4) * 1.5, (Math.floor(i / 4) - 2.5) * 2.9 + (i % 2) * 0.6, 0.4, 0, 7);
            c.fill();
          }
          c.strokeStyle = "rgba(205,190,165,.45)";
          c.lineWidth = 0.45;
          [-1, 1].forEach((sd) => {
            for (let i = 0; i < 7; i++) {
              c.beginPath();
              c.moveTo(22, sd * (1.5 + i * 1.1));
              c.lineTo(27, sd * (2.5 + i * 1.7));
              c.stroke();
            }
          });
        }
        // défenses longues, légèrement convergentes, l'une ébréchée
        const chip = q(77) < 0.5 ? -1 : 1;
        [-1, 1].forEach((sd) => {
          const L = sd === chip ? 44 : 52,
            tg = c.createLinearGradient(20, 0, L, 0);
          tg.addColorStop(0, "#b9a77c");
          tg.addColorStop(1, "#e8dcbc");
          c.fillStyle = fl ? "#fff" : tg;
          c.beginPath();
          c.moveTo(20, sd * 5.4);
          c.lineTo(32, sd * (6 - jaw * 2.5));
          c.lineTo(L, sd * (3.2 - jaw * 1.5));
          c.lineTo(L - (sd === chip ? 0 : 3), sd * (2.2 - jaw * 1.2));
          c.lineTo(32, sd * (3.6 - jaw * 1.8));
          c.lineTo(20, sd * 2.6);
          c.closePath();
          c.fill();
          if (!fl) {
            c.strokeStyle = "rgba(110,90,60,.55)";
            c.lineWidth = 0.4;
            for (let x = 24; x < L - 3; x += 3.5) {
              c.beginPath();
              c.moveTo(x, sd * (5 - (x - 20) * 0.07));
              c.lineTo(x + 1.5, sd * (3.2 - (x - 20) * 0.04));
              c.stroke();
            }
          }
        });
        drawMonsterSlit(c, 6, -9.2, 1, "rgba(90,60,30,.9)", null, -0.3);
        drawMonsterSlit(c, 6, 9.2, 1, "rgba(90,60,30,.9)", null, 0.3);
        if (s.dash > 0 && !pv) {
          c.restore();
          c.save();
          c.strokeStyle = "rgba(225,240,250,.6)";
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(HX, HY);
          c.lineTo(HX - Math.cos(s.h) * 60, HY - Math.sin(s.h) * 60);
          c.stroke();
          if (Math.random() < 0.5)
            effects.push({
              x: h.x,
              y: h.y,
              vx: (Math.random() - 0.5) * 80,
              vy: (Math.random() - 0.5) * 80,
              life: 0.5,
              c: "225,240,250",
              r: 3,
            });
        }
      } else if (ty === 3) {
        // ===== Dragon de magma : corps de basalte, failles de lave, ailes membraneuses, crâne reptilien =====
        for (let k = N - 1; k >= 0; k--) {
          if (k !== 2) continue;
          const g = s.segs[k],
            a = ang(k),
            X = g.x + ox,
            Y = g.y + oy,
            fl2 = Math.sin(gameTime * 6 + s.wob) * 0.35;
          [-1, 1].forEach((sd) => {
            c.save();
            c.translate(X + 4, Y + 6);
            c.rotate(a + sd * (1.3 + fl2));
            c.fillStyle = "rgba(0,10,15,.25)";
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(46 * sk, -14 * sk * sd);
            c.lineTo(28 * sk, 16 * sk * sd);
            c.fill();
            c.restore();
            c.save();
            c.translate(X, Y);
            c.rotate(a + sd * (1.3 + fl2));
            const pts = [
              [46, -14],
              [38, -1],
              [46, 9],
              [28, 16],
            ];
            c.fillStyle = fl ? "#fff" : "rgba(48,16,14,.93)";
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(46 * sk, -14 * sk * sd);
            c.lineTo(41 * sk, -6 * sk * sd);
            c.lineTo(42 * sk, -3 * sk * sd);
            c.lineTo(38 * sk, -1 * sk * sd);
            c.lineTo(41 * sk, 3 * sk * sd);
            c.lineTo(46 * sk, 9 * sk * sd);
            c.lineTo(39 * sk, 9 * sk * sd);
            c.lineTo(36 * sk, 12 * sk * sd);
            c.lineTo(33 * sk, 11 * sk * sd);
            c.lineTo(28 * sk, 16 * sk * sd);
            c.lineTo(21 * sk, 12 * sk * sd);
            c.lineTo(17 * sk, 13 * sk * sd);
            c.lineTo(12 * sk, 10 * sk * sd);
            c.lineTo(6 * sk, 10 * sk * sd);
            c.closePath();
            c.fill();
            if (!fl) {
              c.fillStyle = "rgba(255,90,30,.12)";
              c.fill();
              c.strokeStyle = "#1a0806";
              c.lineWidth = 1.8 * sk;
              for (const [px, py] of pts) {
                c.beginPath();
                c.moveTo(0, 0);
                c.lineTo(px * sk, py * sk * sd);
                c.stroke();
              }
              c.strokeStyle = "rgba(255,120,50,.35)";
              c.lineWidth = 0.6;
              for (const [px, py] of pts) {
                c.beginPath();
                c.moveTo(4, 0);
                c.lineTo(px * sk * 0.9, py * sk * sd * 0.9);
                c.stroke();
              }
              c.fillStyle = "#120604";
              c.beginPath();
              c.moveTo(46 * sk, -14 * sk * sd);
              c.lineTo(50 * sk, -16 * sk * sd);
              c.lineTo(45 * sk, -12 * sk * sd);
              c.fill();
            }
            c.restore();
          });
        }
        // pattes arrière griffues
        {
          const g = s.segs[Math.min(N - 1, 4)],
            a = ang(Math.min(N - 1, 4)),
            r = M.rad(Math.min(N - 1, 4)) * sk;
          [-1, 1].forEach((sd) => {
            c.save();
            c.translate(g.x + ox, g.y + oy);
            c.rotate(a + sd * (2 + Math.sin(s.wob * 3) * 0.2));
            c.fillStyle = F("#2a0e0c");
            c.beginPath();
            c.ellipse(r + 3 * sk, 0, 7 * sk, 2.8 * sk, 0, 0, 7);
            c.fill();
            c.fillStyle = "#0e0605";
            for (let j = -1; j <= 1; j++) {
              c.beginPath();
              c.moveTo(r + 9 * sk, j * 1.6 * sk);
              c.lineTo(r + 13 * sk, j * 2.4 * sk);
              c.lineTo(r + 9 * sk, j * 1.6 * sk + 1);
              c.fill();
            }
            c.restore();
          });
        }
        const P = drawMonsterBody(c, s, ox, oy, (k) => M.rad(k) * sk, 4, 6 * sk, 16 * sk, 0.22);
        {
          const gl = softDot("255,100,30");
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha *= 0.25;
          for (let k = 0; k < P.length; k += 2) {
            const p = P[k];
            c.drawImage(gl, p.x - p.w * 2, p.y - p.w * 2, p.w * 4, p.w * 4);
          }
          c.restore();
        }
        shadeMonsterShape(c, P, "#2a0f0d", "rgba(8,2,2,.95)", "#7a3a2a", fl);
        if (!fl) {
          c.save();
          c.clip(P.path);
          // plaques de basalte et failles incandescentes
          for (let k = 0; k < P.length; k++) {
            const p = P[k],
              nx = -Math.sin(p.a),
              ny = Math.cos(p.a);
            for (const sd of [-1, 1]) {
              c.fillStyle = k % 2 ? "#3a1612" : "#331310";
              c.beginPath();
              c.ellipse(
                p.x + nx * sd * p.w * 0.45,
                p.y + ny * sd * p.w * 0.45,
                p.w * 0.42,
                p.w * 0.3,
                p.a,
                0,
                7,
              );
              c.fill();
            }
            const hot = 150 + Math.sin(gameTime * 6 + k) * 60;
            c.strokeStyle = `rgba(255,${hot},40,.9)`;
            c.lineWidth = 1.1;
            c.beginPath();
            c.moveTo(p.x + nx * p.w * 0.9, p.y + ny * p.w * 0.9);
            c.lineTo(p.x + nx * p.w * 0.2 + Math.cos(p.a) * 2, p.y + ny * p.w * 0.2 + Math.sin(p.a) * 2);
            c.lineTo(p.x - nx * p.w * 0.3, p.y - ny * p.w * 0.3);
            c.lineTo(p.x - nx * p.w * 0.9 - Math.cos(p.a) * 2, p.y - ny * p.w * 0.9 - Math.sin(p.a) * 2);
            c.stroke();
          }
          c.restore();
          // crête dorsale d'épines d'obsidienne
          for (let k = 1; k < P.length; k++) {
            const p = P[k],
              l = p.w * 0.9;
            c.fillStyle = "#120605";
            c.beginPath();
            c.moveTo(p.x - Math.cos(p.a) * l * 0.5, p.y - Math.sin(p.a) * l * 0.5);
            c.lineTo(p.x + Math.cos(p.a) * l * 0.7, p.y + Math.sin(p.a) * l * 0.7);
            c.lineTo(p.x + Math.sin(p.a) * 1.5, p.y - Math.cos(p.a) * 1.5);
            c.fill();
            c.fillStyle = "rgba(255,120,60,.35)";
            c.beginPath();
            c.arc(p.x, p.y, 0.8, 0, 7);
            c.fill();
          }
        }
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        if (s.charge > 0) {
          const g = c.createRadialGradient(28, 0, 1, 28, 0, 22);
          g.addColorStop(0, "rgba(255,220,120,.95)");
          g.addColorStop(1, "rgba(255,90,30,0)");
          c.fillStyle = g;
          c.beginPath();
          c.arc(28, 0, 22, 0, 7);
          c.fill();
        }
        drawMonsterHead(c, 27, 11, "#3a1412", "#260c0a", Math.max(jaw, s.charge > 0 ? 1 : 0), fl, 6);
        c.fillStyle = F("#2e100e");
        c.beginPath();
        c.moveTo(-8, 0);
        c.bezierCurveTo(-6, -12, 10, -12, 14, -6);
        c.lineTo(14, 6);
        c.bezierCurveTo(10, 12, -6, 12, -8, 0);
        c.fill();
        if (!fl) {
          c.strokeStyle = "rgba(255,130,50,.55)";
          c.lineWidth = 0.7;
          c.beginPath();
          c.moveTo(14, -4);
          c.lineTo(4, -2);
          c.lineTo(-4, -5);
          c.moveTo(14, 4);
          c.lineTo(4, 2);
          c.lineTo(-4, 5);
          c.stroke();
          c.fillStyle = "#1a0806";
          c.beginPath();
          c.moveTo(12, -6);
          c.lineTo(5, -9.5);
          c.lineTo(14, -7.6);
          c.fill();
          c.beginPath();
          c.moveTo(12, 6);
          c.lineTo(5, 9.5);
          c.lineTo(14, 7.6);
          c.fill();
        }
        // cornes recourbées
        [-1, 1].forEach((sd) => {
          const g = c.createLinearGradient(-2, 0, -26, 0);
          g.addColorStop(0, "#3a2e28");
          g.addColorStop(1, "#cbbfa6");
          c.fillStyle = fl ? "#fff" : g;
          c.beginPath();
          c.moveTo(-2, sd * 5);
          c.quadraticCurveTo(-14, sd * 15, -27, sd * 13);
          c.quadraticCurveTo(-14, sd * 10, -5, sd * 8.5);
          c.fill();
          if (!fl) {
            c.strokeStyle = "rgba(40,30,25,.6)";
            c.lineWidth = 0.5;
            for (let i = 1; i < 5; i++) {
              const x = -4 - i * 4.5;
              c.beginPath();
              c.moveTo(x, sd * (6 + i * 1.6));
              c.lineTo(x - 1, sd * (9 + i * 1.2));
              c.stroke();
            }
          }
        });
        drawMonsterEye(c, 9, -6.2, 2, "#ffae22", "slit", "255,140,30");
        drawMonsterEye(c, 9, 6.2, 2, "#ffae22", "slit", "255,140,30");
        if (!pv && Math.random() < 0.3) {
          const g = s.segs[(Math.random() * N) | 0];
          effects.push({
            x: g.x,
            y: g.y,
            vx: (Math.random() - 0.5) * 20,
            vy: -25,
            life: 0.6,
            c: "255,150,50",
            r: 2,
          });
        }
      } else if (ty === 4) {
        // ===== Barracuda : corps argenté effilé, barres sombres, mâchoire inférieure en avant, crocs =====
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        const wg = Math.sin(s.wob * 5) * 0.35;
        c.fillStyle = "rgba(0,18,28,.28)";
        c.beginPath();
        c.ellipse(0, 5, 20, 3.6, 0, 0, 7);
        c.fill();
        if (s.mode === "dart" && !pv) {
          c.strokeStyle = "rgba(255,255,255,.45)";
          c.lineWidth = 1;
          for (const y of [-3, 3]) {
            c.beginPath();
            c.moveTo(-22, y);
            c.lineTo(-40, y * 1.6);
            c.stroke();
          }
        }
        c.save();
        c.translate(-20, 0);
        c.rotate(wg);
        c.fillStyle = F("#2a3640");
        c.beginPath();
        c.moveTo(2, -0.8);
        c.lineTo(-5, -3.6);
        c.lineTo(-11, -7.5);
        c.lineTo(-9, -4.5);
        c.lineTo(-10, -3.6);
        c.lineTo(-6, 0);
        c.lineTo(-11, 7.5);
        c.lineTo(-5, 3.6);
        c.lineTo(2, 0.8);
        c.closePath();
        c.fill();
        c.restore();
        c.fillStyle = F("#3a4954");
        [-1, 1].forEach((sd) => {
          c.beginPath();
          c.moveTo(6, sd * 2.6);
          c.lineTo(1, sd * 6 + wg * 2);
          c.lineTo(3, sd * 2.6);
          c.fill();
        });
        const g = c.createLinearGradient(0, -4.2, 0, 4.2);
        g.addColorStop(0, F("#7f929e"));
        g.addColorStop(0.35, F("#3c4c58"));
        g.addColorStop(0.6, F("#6f838f"));
        g.addColorStop(1, F("#b8c4cb"));
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(16, 0.4);
        c.quadraticCurveTo(10, -4.3, -4, -3.6);
        c.quadraticCurveTo(-16, -2.6, -21, -1);
        c.lineTo(-21, 1);
        c.quadraticCurveTo(-16, 2.6, -4, 3.6);
        c.quadraticCurveTo(10, 4.3, 16, 0.4);
        c.fill();
        if (!fl) {
          c.strokeStyle = "rgba(15,22,28,.5)";
          c.lineWidth = 1.3;
          for (let i = 0; i < 7; i++) {
            const x = 5 - i * 3.6;
            c.beginPath();
            c.moveTo(x + 1, -3.4);
            c.lineTo(x - 1.2, -0.4);
            c.stroke();
          }
          c.fillStyle = "rgba(10,14,18,.7)";
          for (let i = 0; i < 5; i++) {
            c.beginPath();
            c.arc(-4 - i * 3.5, 2 + ((i * 7) % 3) * 0.4, 0.55, 0, 7);
            c.fill();
          }
          c.strokeStyle = "rgba(220,230,235,.35)";
          c.lineWidth = 0.5;
          c.beginPath();
          c.moveTo(10, -1.5);
          c.quadraticCurveTo(-4, -0.8, -18, -0.3);
          c.stroke();
          c.strokeStyle = "rgba(225,215,200,.3)";
          c.beginPath();
          c.moveTo(-2, -3);
          c.lineTo(1, -0.5);
          c.lineTo(0, 1.5);
          c.stroke();
        }
        c.fillStyle = F("#1e2830");
        c.beginPath();
        c.moveTo(-4, 0);
        c.lineTo(-12, -1);
        c.lineTo(-12, 1);
        c.fill();
        // mâchoire inférieure prognathe et crocs
        c.fillStyle = F("#5b6c77");
        c.beginPath();
        c.moveTo(9, -1.8);
        c.lineTo(18 + jaw * 2.5, -0.3);
        c.lineTo(18 + jaw * 2.5, 0.3);
        c.lineTo(9, 1.8);
        c.fill();
        c.fillStyle = F("#46555f");
        c.beginPath();
        c.moveTo(9, -2.3);
        c.lineTo(16, -0.6 - jaw * 1.2);
        c.lineTo(16, 0.6 + jaw * 1.2);
        c.lineTo(9, 2.3);
        c.fill();
        if (!fl)
          (drawMonsterTeeth(c, 11, 17, 0, 4, 1.6 + jaw * 1.4, -1, "#e2dccb"),
            drawMonsterTeeth(c, 11, 17, 0, 4, 1.4 + jaw * 1.4, 1, "#e2dccb"));
        drawMonsterEye(c, 9, -2.5, 1.1, "#c9c27a", "round");
        drawMonsterEye(c, 9, 2.5, 1.1, "#c9c27a", "round");
      } else if (ty === 5 || ty === COAST_SHARK) {
        // ===== Requin-marteau géant : contre-ombrage, céphalofoil réaliste, fentes branchiales =====
        c.translate(HX, HY);
        c.rotate(s.h);
        const sharkScale = sk * (ty === COAST_SHARK ? 0.76 : 1);
        c.scale(sharkScale, sharkScale);
        const hammer = () => {
          c.beginPath();
          if (ty === COAST_SHARK) {
            c.ellipse(14, 0, 13, 6, 0, 0, Math.PI * 2);
            return;
          }
          c.moveTo(12, -5);
          c.quadraticCurveTo(14, -17, 20, -22);
          c.quadraticCurveTo(24, -23, 25, -19);
          c.quadraticCurveTo(24, -8, 25.5, 0);
          c.quadraticCurveTo(24, 8, 25, 19);
          c.quadraticCurveTo(24, 23, 20, 22);
          c.quadraticCurveTo(14, 17, 12, 5);
          c.closePath();
        };
        if (s.mode === "fin" && !pv) {
          c.save();
          c.globalAlpha *= 0.16;
          c.fillStyle = "#06202e";
          sharkBody(c);
          hammer();
          c.fill();
          c.restore();
          c.strokeStyle = "rgba(255,255,255,.5)";
          c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(-30, -12);
          c.lineTo(-4, 0);
          c.lineTo(-30, 12);
          c.stroke();
          c.fillStyle = F("#2b3740");
          c.beginPath();
          c.moveTo(4, 0);
          c.quadraticCurveTo(-6, -3.5, -16, -1);
          c.lineTo(-14, 0);
          c.lineTo(-16, 1);
          c.quadraticCurveTo(-6, 3.5, 4, 0);
          c.fill();
          c.fillStyle = "rgba(255,255,255,.22)";
          c.beginPath();
          c.moveTo(3, -0.5);
          c.quadraticCurveTo(-5, -2.6, -12, -1);
          c.lineTo(-5, -1.1);
          c.fill();
        } else {
          const wg = Math.sin(s.wob * 3) * 0.25;
          c.fillStyle = "rgba(0,18,28,.28)";
          c.beginPath();
          c.ellipse(-8, 7, 32, 9, 0, 0, 7);
          c.fill();
          if (s.dash > 0 && !pv) {
            c.strokeStyle = "rgba(255,255,255,.5)";
            c.lineWidth = 2;
            for (const y of [-9, 9]) {
              c.beginPath();
              c.moveTo(-40, y);
              c.lineTo(-80, y * 2);
              c.stroke();
            }
          }
          c.save();
          c.translate(-38, 0);
          c.rotate(wg);
          c.fillStyle = F("#3c4a54");
          c.beginPath();
          c.moveTo(4, -1);
          c.lineTo(-6, -7);
          c.lineTo(-16, -17);
          c.lineTo(-13, -10);
          c.lineTo(-15, -8);
          c.lineTo(-10, -4);
          c.lineTo(-9, 0);
          c.lineTo(-10, 9);
          c.lineTo(-4, 4);
          c.lineTo(4, 1);
          c.closePath();
          c.fill();
          c.restore();
          [-1, 1].forEach((sd) => {
            c.fillStyle = F("#3a4852");
            c.beginPath();
            c.moveTo(3, sd * 6.5);
            c.quadraticCurveTo(-6, sd * 15, -17, sd * (24 + Math.sin(s.wob * 2) * 2));
            c.quadraticCurveTo(-11, sd * 13, -9, sd * 7);
            c.fill();
            c.fillStyle = F("#46555f");
            c.beginPath();
            c.moveTo(-26, sd * 3);
            c.lineTo(-33, sd * 8);
            c.lineTo(-30, sd * 2.5);
            c.fill();
          });
          const g = c.createLinearGradient(0, -10, 0, 10);
          g.addColorStop(0, F("#55656f"));
          g.addColorStop(0.5, F("#3d4b55"));
          g.addColorStop(1, F("#55656f"));
          c.fillStyle = g;
          sharkBody(c);
          if (!fl) {
            c.save();
            sharkBody(c);
            c.clip();
            c.fillStyle = "rgba(150,165,172,.25)";
            c.beginPath();
            c.ellipse(-8, -6.5, 24, 2.6, -0.05, 0, 7);
            c.fill();
            c.beginPath();
            c.ellipse(-8, 6.5, 24, 2.6, 0.05, 0, 7);
            c.fill();
            c.restore();
            c.strokeStyle = "rgba(15,22,28,.6)";
            c.lineWidth = 0.8;
            for (let i = 0; i < 5; i++) {
              [-1, 1].forEach((sd) => {
                c.beginPath();
                c.moveTo(6 - i * 2, sd * 6.2);
                c.quadraticCurveTo(5 - i * 2, sd * 8, 6.5 - i * 2, sd * 9.2);
                c.stroke();
              });
            }
            c.strokeStyle = "rgba(220,225,228,.28)";
            c.lineWidth = 0.7;
            c.beginPath();
            c.moveTo(-6, -5);
            c.lineTo(-13, -2);
            c.moveTo(-5, -6.4);
            c.lineTo(-12, -3.4);
            c.moveTo(-22, 4);
            c.lineTo(-28, 5.2);
            c.moveTo(-14, 6);
            c.lineTo(-16, 3);
            c.lineTo(-19, 5);
            c.stroke();
          }
          // dorsale haute vue de dessus
          c.fillStyle = F("#26323a");
          c.beginPath();
          c.moveTo(-2, 0);
          c.quadraticCurveTo(-11, -2.6, -22, -0.6);
          c.lineTo(-22, 0.6);
          c.quadraticCurveTo(-11, 2.6, -2, 0);
          c.fill();
          if (!fl) {
            c.fillStyle = "rgba(200,210,215,.25)";
            c.beginPath();
            c.moveTo(-3, -0.3);
            c.quadraticCurveTo(-11, -2, -19, -0.4);
            c.lineTo(-11, -0.6);
            c.fill();
          }
          c.fillStyle = F("#46555f");
          hammer();
          c.fill();
          if (!fl) {
            c.strokeStyle = "rgba(15,20,25,.55)";
            c.lineWidth = 0.7;
            c.stroke();
            c.fillStyle = "rgba(180,190,195,.18)";
            c.beginPath();
            c.ellipse(19, -11, 2.5, 7, 0, 0, 7);
            c.ellipse(19, 11, 2.5, 7, 0, 0, 7);
            c.fill();
            c.fillStyle = "rgba(10,12,14,.6)";
            for (let i = -4; i <= 4; i++) {
              if (!i) continue;
              c.beginPath();
              c.arc(24.6, i * 4.2, 0.35, 0, 7);
              c.fill();
            }
          }
          if (jaw > 0.2) {
            c.fillStyle = "#2e0a0b";
            c.beginPath();
            c.ellipse(20, 0, 2.5 * jaw + 1, 7, 0, 0, 7);
            c.fill();
            if (!fl)
              for (let i = -3; i <= 3; i++) {
                c.fillStyle = "#d9ceb0";
                c.beginPath();
                c.moveTo(20 + 2.5 * jaw, i * 2 - 0.6);
                c.lineTo(22 + 2.5 * jaw, i * 2);
                c.lineTo(20 + 2.5 * jaw, i * 2 + 0.6);
                c.fill();
              }
          }
          const eyeY = ty === COAST_SHARK ? 5 : 20.5;
          drawMonsterEye(c, 22, -eyeY, 1.3, "#3a3220", "round");
          drawMonsterEye(c, 22, eyeY, 1.3, "#3a3220", "round");
        }
      } else if (ty === 6) {
        // ===== Poisson-archer géant : corps comprimé argenté, barres noires, dos sombre, gros yeux de visée, bouche pointue =====
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        const wg = Math.sin(s.wob * 4) * 0.3,
          fin = Math.sin(s.wob * 6) * 0.25;
        const body = () => {
          c.beginPath();
          c.moveTo(17, 0);
          c.lineTo(14, -3.2);
          c.quadraticCurveTo(7, -8.4, -4, -8);
          c.quadraticCurveTo(-13, -6.6, -17, -2.6);
          c.lineTo(-17, 2.6);
          c.quadraticCurveTo(-13, 6.6, -4, 8);
          c.quadraticCurveTo(7, 8.4, 14, 3.2);
          c.closePath();
        };
        c.save();
        c.translate(3, 5);
        c.fillStyle = "rgba(0,18,28,.3)";
        body();
        c.fill();
        c.restore();
        // nageoire caudale en éventail tronqué
        c.save();
        c.translate(-16, 0);
        c.rotate(wg);
        c.fillStyle = F("#3a3a30");
        c.beginPath();
        c.moveTo(1, -2.4);
        c.lineTo(-8, -7.5);
        c.lineTo(-10, -5);
        c.lineTo(-9, -1.5);
        c.lineTo(-10.5, 0);
        c.lineTo(-9, 1.5);
        c.lineTo(-10, 5);
        c.lineTo(-8, 7.5);
        c.lineTo(1, 2.4);
        c.closePath();
        c.fill();
        if (!fl) {
          c.strokeStyle = "rgba(15,15,10,.6)";
          c.lineWidth = 0.4;
          for (let j = -3; j <= 3; j++) {
            c.beginPath();
            c.moveTo(0, j * 0.7);
            c.lineTo(-9, j * 2.2);
            c.stroke();
          }
        }
        c.restore();
        // pectorales
        [-1, 1].forEach((sd) => {
          c.fillStyle = F("rgba(150,150,120,.7)");
          c.beginPath();
          c.moveTo(7, sd * 6.6);
          c.lineTo(1, sd * (11 + fin * sd * 2));
          c.lineTo(-1, sd * (9.5 + fin * sd * 2));
          c.lineTo(3.5, sd * 6.8);
          c.fill();
        });
        const g = c.createLinearGradient(0, -8, 0, 8);
        g.addColorStop(0, F("#b9bca8"));
        g.addColorStop(0.32, F("#5d5f4e"));
        g.addColorStop(0.5, F("#3f4134"));
        g.addColorStop(0.68, F("#5d5f4e"));
        g.addColorStop(1, F("#b9bca8"));
        c.fillStyle = g;
        body();
        c.fill();
        if (!fl) {
          c.save();
          body();
          c.clip();
          // barres noires en coins, irrégulières
          const bars = [
            [8, 3.4],
            [1, 4.4],
            [-6, 4],
            [-12, 3.2],
          ];
          bars.forEach(([x, w], i) => {
            [-1, 1].forEach((sd) => {
              c.fillStyle = "rgba(14,14,10,.85)";
              c.beginPath();
              c.moveTo(x - w * 0.35, 0);
              c.lineTo(x - w * 0.6 + (q(i + sd) - 0.5), sd * 9);
              c.lineTo(x + w * 0.45 + (q(i * 3 + sd) - 0.5), sd * 9);
              c.lineTo(x + w * 0.25, 0);
              c.fill();
            });
          });
          c.fillStyle = "rgba(20,20,14,.35)";
          for (let i = 0; i < 34; i++) {
            const x = -15 + (i % 9) * 3.6 + (Math.floor(i / 9) % 2) * 1.8,
              y = (Math.floor(i / 9) - 1.5) * 3.8;
            c.beginPath();
            c.moveTo(x - 1, y);
            c.lineTo(x, y - 0.8);
            c.lineTo(x + 1, y);
            c.lineTo(x, y + 0.8);
            c.fill();
          }
          c.fillStyle = "rgba(230,235,220,.25)";
          c.beginPath();
          c.moveTo(12, -4);
          c.quadraticCurveTo(0, -6.8, -12, -4.6);
          c.lineTo(-12, -3.8);
          c.quadraticCurveTo(0, -5.8, 12, -3.2);
          c.fill();
          c.restore();
          drawMonsterScars(
            c,
            [
              { x: -2, y: 0, a: 0, w: 6 },
              { x: -8, y: 0, a: 0, w: 5 },
            ],
            s,
          );
        }
        // nageoire dorsale épineuse reculée, sombre
        c.fillStyle = F("#1e1e18");
        c.beginPath();
        c.moveTo(-3, 0);
        c.lineTo(-7, -1.6);
        c.lineTo(-15, -1);
        c.lineTo(-15, 1);
        c.lineTo(-7, 1.6);
        c.closePath();
        c.fill();
        if (!fl) {
          c.strokeStyle = "rgba(180,180,150,.35)";
          c.lineWidth = 0.35;
          for (let i = 0; i < 5; i++) {
            c.beginPath();
            c.moveTo(-4 - i * 2.2, 0);
            c.lineTo(-6 - i * 2.2, (i % 2 ? -1 : 1) * 1.3);
            c.stroke();
          }
        }
        // tête pointue, bouche relevée
        c.fillStyle = F("#4a4c3e");
        c.beginPath();
        c.moveTo(18.5, 0);
        c.lineTo(14, -2.6);
        c.lineTo(9, -3.6);
        c.lineTo(9, 3.6);
        c.lineTo(14, 2.6);
        c.closePath();
        c.fill();
        if (!fl) {
          c.strokeStyle = "rgba(12,12,8,.7)";
          c.lineWidth = 0.5;
          c.beginPath();
          c.moveTo(18.5, 0);
          c.lineTo(13, 0.8);
          c.stroke();
          c.strokeStyle = "rgba(12,12,8,.4)";
          c.beginPath();
          c.moveTo(9, -5.5);
          c.quadraticCurveTo(7, 0, 9, 5.5);
          c.stroke();
        }
        if (s.charge > 0) {
          const k = 1 - s.charge / 0.7;
          c.fillStyle = `rgba(170,215,90,${0.5 + k * 0.4})`;
          c.beginPath();
          c.ellipse(19.5 + k * 2, 0, 1.2 + k * 2.2, 1 + k * 1.6, 0, 0, 7);
          c.fill();
        }
        // gros yeux de visée, placés haut
        [-1, 1].forEach((sd) => {
          c.fillStyle = "#14120c";
          c.beginPath();
          c.ellipse(12, sd * 3.4, 1.9, 1.5, 0, 0, 7);
          c.fill();
          c.strokeStyle = "rgba(170,150,70,.75)";
          c.lineWidth = 0.45;
          c.beginPath();
          c.ellipse(12, sd * 3.4, 1.6, 1.2, 0, 0, 7);
          c.stroke();
          c.fillStyle = "rgba(255,255,255,.15)";
          c.beginPath();
          c.arc(11.5, sd * 3.4 - 0.5, 0.3, 0, 7);
          c.fill();
        });
      } else if (ty === 7) {
        // ===== Crocodile des abysses : silhouette en coin, pattes longues griffues, queue dentelée, yeux en fente =====
        const lurk = s.mode === "lurk" && !pv,
          sw2 = Math.sin(s.wob * 3);
        c.save();
        if (lurk) c.globalAlpha *= 0.2;
        // pattes : cuisse vers l'arrière, avant-bras vers l'avant, doigts longs et griffes
        for (const [k, back] of [
          [1, 0],
          [3, 1],
        ]) {
          if (k >= N) continue;
          const g = s.segs[k],
            a = ang(k),
            r = M.rad(k) * sk * 0.85;
          [-1, 1].forEach((sd) => {
            const ph = sw2 * sd * (back ? -1 : 1) * 0.35;
            c.save();
            c.translate(g.x + ox, g.y + oy);
            c.rotate(a);
            c.scale(sk, sk);
            const R = r / sk;
            const kx = (back ? -7 : 3) + ph * 6,
              ky = sd * (R + 8),
              fx2 = (back ? -2 : 9) + ph * 8,
              fy = sd * (R + 14);
            c.strokeStyle = F("#20261a");
            c.lineCap = "round";
            c.lineWidth = 4.2;
            c.beginPath();
            c.moveTo(back ? -2 : 2, sd * (R - 2));
            c.lineTo(kx, ky);
            c.stroke();
            c.lineWidth = 2.8;
            c.beginPath();
            c.moveTo(kx, ky);
            c.lineTo(fx2, fy);
            c.stroke();
            c.strokeStyle = F("#1a1f14");
            c.lineWidth = 1;
            for (let j = -2; j <= 1; j++) {
              const da = (back ? -0.2 : 0.25) + j * 0.38,
                L = back ? 7 : 6;
              c.beginPath();
              c.moveTo(fx2, fy);
              c.lineTo(fx2 + Math.cos(da) * L, fy + sd * Math.abs(Math.sin(da)) * L * 0.5 + j * 1.6);
              c.stroke();
              c.fillStyle = "#0c0e08";
              c.beginPath();
              c.arc(
                fx2 + Math.cos(da) * (L + 1),
                fy + sd * Math.abs(Math.sin(da)) * L * 0.5 + j * 1.6,
                0.6,
                0,
                7,
              );
              c.fill();
            }
            c.restore();
          });
        }
        const P = drawMonsterBody(
          c,
          s,
          ox,
          oy,
          (k) => M.rad(k) * sk * [0.62, 0.92, 1, 0.78, 0.5][Math.min(k, 4)],
          4,
          2 * sk,
          34 * sk,
          0.35,
        );
        shadeMonsterShape(c, P, "#30392a", "rgba(8,10,5,.95)", "#6f7a52", fl);
        if (!fl) {
          c.save();
          c.clip(P.path);
          for (let k = 0; k < P.length; k++) {
            const p = P[k],
              nx = -Math.sin(p.a),
              ny = Math.cos(p.a);
            for (const sd of [-1, 1])
              for (const j of [0.18, 0.48, 0.78]) {
                if (j > 0.7 && k > P.length - 3) continue;
                const bx = p.x + nx * sd * p.w * j + Math.cos(p.a) * (j * 3),
                  by = p.y + ny * sd * p.w * j + Math.sin(p.a) * (j * 3),
                  sz = (1.7 - j) * sk * 1.3;
                c.save();
                c.translate(bx, by);
                c.rotate(p.a + (q(k * 9 + j * 10 + sd) - 0.5) * 0.3);
                c.fillStyle = "#161b10";
                c.beginPath();
                c.moveTo(-sz * 1.4 + 0.5, 0.7);
                c.lineTo(0.5, -sz + 0.7);
                c.lineTo(sz * 1.4 + 0.5, 0.7);
                c.lineTo(0.5, sz + 0.7);
                c.fill();
                c.fillStyle = q(k * 5 + j * 20 + sd) < 0.2 ? "#3a3e2c" : "#434d33";
                c.beginPath();
                c.moveTo(-sz * 1.3, 0);
                c.lineTo(0, -sz * 0.85);
                c.lineTo(sz * 1.3, 0);
                c.lineTo(0, sz * 0.85);
                c.fill();
                c.restore();
              }
          }
          textureMonsterShape(c, P, s, "rgba(100,92,55,.28)", 16, 1.4);
          drawMonsterScars(c, P, s);
          c.strokeStyle = "rgba(205,195,170,.18)";
          c.lineWidth = 0.6;
          {
            const p = P[2];
            c.beginPath();
            c.moveTo(p.x - 6, p.y - 3);
            c.lineTo(p.x + 2, p.y + 1);
            c.lineTo(p.x + 7, p.y - 1);
            c.stroke();
          }
          c.restore();
          const tl = P[P.length - 1];
          for (let i = 0; i < 9; i++) {
            const f = i / 8,
              x = tl.x - Math.cos(tl.a) * f * 32 * sk,
              y = tl.y - Math.sin(tl.a) * f * 32 * sk,
              w = tl.w * (1 - f) * 0.55;
            for (const sd of i > 4 ? [0] : [-1, 1]) {
              const bx = x - Math.sin(tl.a) * sd * w,
                by = y + Math.cos(tl.a) * sd * w,
                L = (2.6 - f * 1.4) * sk;
              c.fillStyle = "#10140b";
              c.beginPath();
              c.moveTo(bx - Math.cos(tl.a) * L, by - Math.sin(tl.a) * L);
              c.lineTo(
                bx + Math.cos(tl.a) * L * 0.6 + Math.sin(tl.a) * L * 0.8,
                by + Math.sin(tl.a) * L * 0.6 - Math.cos(tl.a) * L * 0.8,
              );
              c.lineTo(bx + Math.cos(tl.a) * L, by + Math.sin(tl.a) * L);
              c.fill();
            }
          }
        }
        c.restore();
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        const eyes = (al) => {
          [-1, 1].forEach((sd) => {
            c.fillStyle = `rgba(40,48,32,${al})`;
            c.beginPath();
            c.moveTo(0, sd * 4);
            c.lineTo(3, sd * 6.6);
            c.lineTo(7, sd * 6.2);
            c.lineTo(8, sd * 4.2);
            c.closePath();
            c.fill();
            drawMonsterSlit(
              c,
              4.6,
              sd * 5.4,
              1.25,
              "rgba(190,170,70,.9)",
              isNight() && !pv ? "170,190,80" : null,
              sd * 0.15,
            );
          });
        };
        if (lurk) {
          c.strokeStyle = `rgba(255,255,255,${0.22 + Math.sin(gameTime * 2 + s.seed) * 0.1})`;
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(6, 0, 16 + Math.sin(gameTime * 2) * 2, 11, 0, 0, 7);
          c.stroke();
          eyes(1);
          c.fillStyle = "#30392a";
          c.beginPath();
          c.moveTo(34, -3);
          c.lineTo(38, -2);
          c.lineTo(38, 2);
          c.lineTo(34, 3);
          c.fill();
          c.fillStyle = "#0c0e08";
          [-1, 1].forEach((sd) => {
            c.beginPath();
            c.ellipse(36.4, sd * 1.2, 0.8, 0.45, 0, 0, 7);
            c.fill();
          });
        } else {
          const o = jaw * 0.5;
          if (o > 0.04) {
            c.fillStyle = "#2a0a0a";
            c.beginPath();
            c.moveTo(6, 0);
            c.lineTo(40, -9 * o);
            c.lineTo(40, 9 * o);
            c.fill();
            c.fillStyle = "rgba(140,70,60,.5)";
            c.beginPath();
            c.moveTo(10, 0);
            c.lineTo(28, -4 * o);
            c.lineTo(28, 4 * o);
            c.fill();
          }
          [-1, 1].forEach((sd) => {
            c.save();
            c.rotate(sd * o * 0.5);
            c.fillStyle = F(sd < 0 ? "#363f2c" : "#2b3322");
            c.beginPath();
            c.moveTo(-8, 0);
            c.lineTo(-7, sd * 8.5);
            c.lineTo(2, sd * 9.4);
            c.lineTo(9, sd * 7.6);
            c.lineTo(22, sd * 4.6);
            c.lineTo(33, sd * 3.4);
            c.lineTo(38, sd * 3.8);
            c.lineTo(41, sd * 1.6);
            c.lineTo(41.5, 0);
            c.closePath();
            c.fill();
            if (!fl) {
              c.strokeStyle = "rgba(8,10,5,.55)";
              c.lineWidth = 0.6;
              c.stroke();
              for (let i = 0; i < 11; i++) {
                const x = 9 + i * 3,
                  ey =
                    sd *
                    (x < 22 ? 7.6 - (x - 9) * 0.23 : x < 33 ? 4.6 - (x - 22) * 0.11 : 3.4 + (x - 33) * 0.08),
                  l = (1.2 + ((i * 53) % 7) / 4) * (i === 3 || i === 9 ? 1.7 : 1);
                c.fillStyle = "#cfc4a2";
                c.beginPath();
                c.moveTo(x - 0.7, ey - sd * 0.5);
                c.lineTo(x + 0.15, ey + sd * l);
                c.lineTo(x + 0.8, ey - sd * 0.5);
                c.fill();
              }
              c.fillStyle = "rgba(12,14,8,.4)";
              for (let i = 0; i < 8; i++) {
                c.beginPath();
                c.moveTo(12 + i * 3.2, sd * (2 + ((i * 31) % 5) * 0.4));
                c.lineTo(13.5 + i * 3.2, sd * (1.4 + ((i * 31) % 5) * 0.4));
                c.lineTo(13 + i * 3.2, sd * (2.8 + ((i * 31) % 5) * 0.4));
                c.fill();
              }
            }
            c.restore();
          });
          if (!fl) {
            c.fillStyle = "#262d1c";
            for (const [x, y] of [
              [-5, -3],
              [-5, 3],
              [-9, 0],
              [-2, 0],
            ]) {
              c.beginPath();
              c.moveTo(x - 2, y);
              c.lineTo(x, y - 1.4);
              c.lineTo(x + 2, y);
              c.lineTo(x, y + 1.4);
              c.fill();
            }
            c.fillStyle = "#0c0e08";
            [-1, 1].forEach((sd) => {
              c.beginPath();
              c.ellipse(39.4, sd * 1.1, 0.8, 0.45, 0, 0, 7);
              c.fill();
            });
          }
          eyes(1);
        }
      } else if (ty === 8) {
        // ===== Phoque-loup (léopard de mer) : corps fuselé tacheté, grande tête reptilienne =====
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        const fp = Math.sin(s.wob * 4) * 0.4,
          bend = Math.sin(s.wob * 2) * 0.08;
        c.fillStyle = "rgba(0,18,28,.28)";
        c.beginPath();
        c.ellipse(-6, 5, 22, 8, 0, 0, 7);
        c.fill();
        c.fillStyle = F("#3c444b");
        c.save();
        c.translate(-25, 0);
        c.rotate(fp * 0.5);
        [-1, 1].forEach((sd) => {
          c.beginPath();
          c.moveTo(0, sd * 1.5);
          c.quadraticCurveTo(-6, sd * 7, -12, sd * 6.5);
          c.quadraticCurveTo(-9, sd * 3, -4, sd * 0.5);
          c.fill();
        });
        c.restore();
        // longues nageoires antérieures
        [-1, 1].forEach((sd) => {
          c.save();
          c.translate(-2, sd * 7);
          c.rotate(sd * (1.15 + fp));
          c.fillStyle = F("#3a4249");
          c.beginPath();
          c.moveTo(0, -2.6);
          c.lineTo(8, -3.2);
          c.lineTo(15, -1.4);
          c.lineTo(16, 0);
          c.lineTo(14, 1.2);
          c.lineTo(15.5, 2);
          c.lineTo(8, 3);
          c.lineTo(0, 2.6);
          c.closePath();
          c.fill();
          if (!fl) {
            c.strokeStyle = "rgba(15,18,20,.5)";
            c.lineWidth = 0.4;
            for (let i = 0; i < 4; i++) {
              c.beginPath();
              c.moveTo(4 + i * 2.5, -1.6);
              c.lineTo(5 + i * 2.5, 1.6);
              c.stroke();
            }
          }
          c.restore();
        });
        c.save();
        c.rotate(bend);
        const g = c.createLinearGradient(0, -9, 0, 9);
        g.addColorStop(0, F("#8a9298"));
        g.addColorStop(0.3, F("#4a535a"));
        g.addColorStop(0.7, F("#4a535a"));
        g.addColorStop(1, F("#8a9298"));
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(4, -6.5);
        c.bezierCurveTo(-6, -10, -18, -8, -26, -2);
        c.lineTo(-26, 2);
        c.bezierCurveTo(-18, 8, -6, 10, 4, 6.5);
        c.closePath();
        c.fill();
        if (!fl) {
          c.save();
          c.clip();
          for (let i = 0; i < 26; i++) {
            const x = -24 + q(i) * 28,
              y = (q(i + 11) - 0.5) * 15,
              r = 0.6 + q(i + 5) * 1.3;
            c.fillStyle = Math.abs(y) > 4 ? "rgba(30,34,38,.75)" : "rgba(170,178,182,.35)";
            c.beginPath();
            c.ellipse(x, y, r * 1.3, r, q(i + 3) * 3, 0, 7);
            c.fill();
          }
          c.restore();
        }
        c.restore();
        // tête massive et allongée, reptilienne
        c.fillStyle = F("#4d565d");
        c.beginPath();
        c.moveTo(-1, -7);
        c.lineTo(6, -8.6);
        c.lineTo(12, -6.8);
        c.lineTo(19, -3);
        c.lineTo(22.5, -1);
        c.lineTo(22.5, 1);
        c.lineTo(19, 3);
        c.lineTo(12, 6.8);
        c.lineTo(6, 8.6);
        c.lineTo(-1, 7);
        c.closePath();
        c.fill();
        if (!fl) {
          c.fillStyle = "rgba(20,24,28,.3)";
          c.beginPath();
          c.moveTo(6, -8.6);
          c.lineTo(9, 0);
          c.lineTo(6, 8.6);
          c.lineTo(-1, 7);
          c.lineTo(-1, -7);
          c.fill();
        }
        if (!fl) {
          c.fillStyle = "rgba(160,168,172,.3)";
          c.beginPath();
          c.ellipse(13, 0, 7, 2.2, 0, 0, 7);
          c.fill();
          c.strokeStyle = "rgba(15,18,20,.6)";
          c.lineWidth = 0.7;
          [-1, 1].forEach((sd) => {
            c.beginPath();
            c.moveTo(21, sd * 1.6);
            c.quadraticCurveTo(14, sd * (5 + jaw * 1.5), 5, sd * 6.4);
            c.stroke();
          });
          if (jaw > 0.2) {
            c.fillStyle = "#2e0a0b";
            c.beginPath();
            c.moveTo(21, 0);
            c.lineTo(8, -4 * jaw);
            c.lineTo(8, 4 * jaw);
            c.fill();
            drawMonsterTeeth(c, 10, 19, -3 * jaw, 5, 1.5, 1, "#ddd4bc");
            drawMonsterTeeth(c, 10, 19, 3 * jaw, 5, 1.5, -1, "#ddd4bc");
          }
          c.fillStyle = "#111";
          [-1, 1].forEach((sd) => {
            c.beginPath();
            c.ellipse(21.5, sd * 0.9, 0.7, 0.45, 0, 0, 7);
            c.fill();
          });
        }
        drawMonsterEye(c, 9, -4.6, 1.4, "#18120c", "round");
        drawMonsterEye(c, 9, 4.6, 1.4, "#18120c", "round");
      } else if (ty === 9) {
        // ===== Narval titan : dos gris marbré, défense spiralée, nageoire caudale =====
        const dive = s.mode === "dive" && !pv;
        c.save();
        if (dive) c.globalAlpha *= 0.13;
        const P = drawMonsterBody(c, s, ox, oy, (k) => M.rad(k) * sk, 2, 8 * sk, 4 * sk);
        const tl = P[P.length - 1];
        c.save();
        c.translate(tl.x, tl.y);
        c.rotate(tl.a);
        c.scale(sk, sk);
        c.fillStyle = F(dive ? "#06202e" : "#4a5258");
        {
          const fw = Math.sin(s.wob * 2) * 3;
          c.beginPath();
          c.moveTo(-2, -1.5);
          c.lineTo(-10, -7);
          c.lineTo(-18, -16 + fw);
          c.lineTo(-17, -11 + fw);
          c.lineTo(-19, -9 + fw);
          c.lineTo(-16, -3);
          c.lineTo(-20, 0);
          c.lineTo(-16, 3);
          c.lineTo(-18, 16 + fw);
          c.lineTo(-10, 7);
          c.lineTo(-2, 1.5);
          c.closePath();
          c.fill();
        }
        c.restore();
        if (!dive) {
          const p = P[1];
          [-1, 1].forEach((sd) => {
            c.save();
            c.translate(p.x, p.y);
            c.rotate(p.a + sd * 2);
            c.fillStyle = F("#3e464c");
            c.beginPath();
            c.ellipse(p.w + 4 * sk, 0, 8 * sk, 2.8 * sk, 0, 0, 7);
            c.fill();
            c.restore();
          });
        }
        if (dive) {
          c.fillStyle = "#06202e";
          c.fill(P.path);
        } else {
          shadeMonsterShape(c, P, "#626b71", "rgba(20,26,30,.9)", "#c6cdd0", fl);
          if (!fl) {
            c.save();
            c.clip(P.path);
            textureMonsterShape(c, P, s, "rgba(30,36,40,.55)", 38, 2.6);
            textureMonsterShape(c, P, { seed: (s.seed || 1) + 5 }, "rgba(200,206,208,.4)", 18, 1.8);
            drawMonsterScars(c, P, s);
            c.restore();
          }
        }
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        if (!dive) {
          c.fillStyle = F("#6a7378");
          c.beginPath();
          c.moveTo(-2, -10);
          c.lineTo(7, -10.2);
          c.lineTo(14, -8);
          c.lineTo(18.5, -3.6);
          c.lineTo(19.5, 0);
          c.lineTo(18.5, 3.6);
          c.lineTo(14, 8);
          c.lineTo(7, 10.2);
          c.lineTo(-2, 10);
          c.closePath();
          c.fill();
          if (!fl) {
            c.fillStyle = "rgba(30,36,40,.45)";
            for (let i = 0; i < 8; i++) {
              c.beginPath();
              c.arc(4 + q(i + 80) * 10, (q(i + 90) - 0.5) * 14, 0.8 + q(i + 95) * 1.3, 0, 7);
              c.fill();
            }
            c.fillStyle = "#1a1e20";
            c.beginPath();
            c.ellipse(2, 0, 1.4, 0.7, 0, 0, 7);
            c.fill();
          }
          const tg = c.createLinearGradient(0, -2, 0, 2);
          tg.addColorStop(0, "#f2ead2");
          tg.addColorStop(1, "#bfb391");
          c.fillStyle = fl ? "#fff" : tg;
          c.beginPath();
          c.moveTo(17, -2);
          c.lineTo(74, -0.3);
          c.lineTo(74, 0.3);
          c.lineTo(17, 2);
          c.fill();
          if (!fl) {
            c.strokeStyle = "rgba(110,95,60,.75)";
            c.lineWidth = 0.8;
            for (let x = 19; x < 72; x += 3.6) {
              const w = 2 * (1 - (x - 17) / 57);
              c.beginPath();
              c.moveTo(x, -w);
              c.quadraticCurveTo(x + 1.2, 0, x + 2.4, w);
              c.stroke();
            }
          }
          drawMonsterEye(c, 9, -7.8, 1, "#1a1612", "round");
          drawMonsterEye(c, 9, 7.8, 1, "#1a1612", "round");
        }
        c.restore();
        if (dive && Math.random() < 0.5)
          effects.push({
            x: h.x + (Math.random() - 0.5) * 10,
            y: h.y + (Math.random() - 0.5) * 10,
            vx: 0,
            vy: 0,
            life: 0.6,
            c: "230,245,255",
            r: 2,
          });
      } else if (ty === 10) {
        // ===== Salamandre de braise : peau de charbon craquelée, braises sous la peau =====
        if (!pv) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha *= 0.4;
          c.drawImage(softDot("255,110,30"), HX - 24, HY - 24, 48, 48);
          c.restore();
        }
        for (const k of [0, Math.min(N - 1, 2)]) {
          const g = s.segs[k],
            a = ang(k),
            r = M.rad(k) * sk,
            sw = Math.sin(s.wob * 6 + k * 2) * 0.6;
          [-1, 1].forEach((sd) => {
            c.save();
            c.translate(g.x + ox, g.y + oy);
            c.rotate(a + sd * (1.5 + sw * sd));
            c.strokeStyle = F("#1c0c08");
            c.lineCap = "round";
            c.lineWidth = 1.8 * sk;
            c.beginPath();
            c.moveTo(r - 1, 0);
            c.lineTo(r + 4 * sk, -1.5 * sk * (k ? -1 : 1));
            c.lineTo(r + 7.5 * sk, 0.5 * sk);
            c.stroke();
            c.lineWidth = 0.6 * sk;
            for (let j = -1; j <= 2; j++) {
              c.beginPath();
              c.moveTo(r + 7.5 * sk, 0.5 * sk);
              c.lineTo(r + 10.5 * sk, (0.5 + j * 1.5) * sk);
              c.stroke();
            }
            c.restore();
          });
        }
        const P = drawMonsterBody(
          c,
          s,
          ox,
          oy,
          (k) => M.rad(k) * sk * (k === 0 ? 1 : 0.9),
          3,
          5 * sk,
          14 * sk,
          0.25,
        );
        shadeMonsterShape(c, P, "#1e0d09", "rgba(5,2,1,.95)", "#5a3a2c", fl);
        if (!fl) {
          c.save();
          c.clip(P.path);
          for (let k = 0; k < P.length; k++) {
            const p = P[k],
              nx = -Math.sin(p.a),
              ny = Math.cos(p.a),
              hot = 150 + Math.sin(gameTime * 8 + k * 2 + s.seed) * 70;
            c.strokeStyle = `rgba(255,${hot},40,.9)`;
            c.lineWidth = 0.9;
            c.beginPath();
            c.moveTo(p.x + nx * p.w * 0.8, p.y + ny * p.w * 0.8);
            c.lineTo(p.x + nx * p.w * 0.1 + Math.cos(p.a) * 1.5, p.y + ny * p.w * 0.1 + Math.sin(p.a) * 1.5);
            c.lineTo(p.x - nx * p.w * 0.6, p.y - ny * p.w * 0.6);
            c.stroke();
            c.fillStyle = `rgba(255,${hot + 30},80,.8)`;
            c.beginPath();
            c.arc(p.x + nx * p.w * 0.45, p.y + ny * p.w * 0.45, 0.7, 0, 7);
            c.arc(p.x - nx * p.w * 0.4, p.y - ny * p.w * 0.4, 0.6, 0, 7);
            c.fill();
          }
          c.restore();
        }
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
