        );
        bYeux(
          c,
          v === "profil"
            ? [[1.8, -23]]
            : [
                [-1.4, -23],
                [1.4, -23],
              ],
          "120,230,255",
          0.75,
        );
      }
      algues(-6, -19, 8);
      algues(5, -18, 6);
      algues(-2, -27, 5);
    }
    // ===== 2.6.296 : créatures des îles redessinées dans le style du bestiaire des mines =====
    // Contour fin sombre, formes anguleuses et anatomiques, ombres et textures, couleurs plus sourdes.
    const LW = 0.85;
    const jambe = (c, F, col, pts, w = 1.1) => {
      bTrait(c, OL2, w + 0.9, () => pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))));
      bTrait(c, F(col), w, () => pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))));
    };
    // --- Crabe de cocotier : carapace anguleuse brun-rouille, pattes articulées, pinces lourdes
    function iCrabe(c, v, t, F) {
      const pas = Math.sin(t * 9);
      for (const sg of [-1, 1])
        for (let k = 0; k < 3; k++) {
          const x0 = sg * (3.5 + k * 1.6),
            ph = Math.sin(t * 9 + k * 1.3 + (sg > 0 ? Math.PI : 0)) * 0.7;
          jambe(
            c,
            F,
            "#6e3a26",
            [
              [x0, -4],
              [x0 + sg * 3.6, -7.5 + ph],
              [x0 + sg * 6.2, -2.5 + ph * 0.4],
              [x0 + sg * 6.8, 0],
            ],
            0.9,
          );
        }
      bf(
        c,
        F,
        bGrad(c, F, -12, -2, "#8a4a30", "#3e1e14"),
        () => {
          c.moveTo(-8.5, -4);
          c.lineTo(-9.5, -8.5);
          c.lineTo(-6, -12);
          c.lineTo(-2, -12.8);
          c.lineTo(2, -12.8);
          c.lineTo(6, -12);
          c.lineTo(9.5, -8.5);
          c.lineTo(8.5, -4);
          c.lineTo(3, -2.4);
          c.lineTo(-3, -2.4);
          c.closePath();
        },
        LW,
      );
      // sillons et granulations de la carapace
      bTrait(c, F("rgba(20,8,4,.55)"), 0.5, () => {
        c.moveTo(-5.5, -11);
        c.lineTo(-2.4, -7.5);
        c.lineTo(2.4, -7.5);
        c.lineTo(5.5, -11);
        c.moveTo(0, -12.6);
        c.lineTo(0, -7.5);
      });
      c.fillStyle = F("rgba(210,150,110,.45)");
      for (const [x, y] of [
        [-6, -9],
        [-4, -10.6],
        [4, -10.6],
        [6, -9],
        [-1.5, -11.2],
        [1.5, -11.2],
      ])
        c.fillRect(x, y, 0.7, 0.7);
      if (v === "dos") return;
      for (const sg of [-1, 1]) {
        jambe(
          c,
          F,
          "#5a2e1e",
          [
            [sg * 1.6, -11.8],
            [sg * 2.2, -14.2],
          ],
          0.6,
        );
        bf(c, F, "#0e0806", () => c.ellipse(sg * 2.2, -14.6, 0.8, 0.9, 0, 0, 7), 0.4);
        c.fillStyle = F("rgba(255,240,220,.9)");
        c.fillRect(sg * 2.2 - 0.1, -15, 0.4, 0.4);
      }
      // pinces lourdes, anguleuses, articulées
      for (const [sg, k] of [
        [-1, 1],
        [1, 1.3],
      ]) {
        const o = Math.max(0, pas) * 0.12 * k;
        jambe(
          c,
          F,
          "#6e3a26",
          [
            [sg * 6.5, -6],
            [sg * 9, -9],
            [sg * 10.5, -10],
          ],
          1.2,
        );
        bf(
          c,
          F,
          bGrad(c, F, -14, -6, "#9a5236", "#4a2216"),
          () => {
            c.save();
            c.translate(sg * 10.5, -10);
            c.rotate(sg * (-0.5 - o));
            c.moveTo(0, 1.4);
            c.lineTo(sg * 2.5 * k, -1.8 * k);
            c.lineTo(sg * 6.5 * k, -1.6 * k);
            c.lineTo(sg * 7.2 * k, 0);
            c.lineTo(sg * 3.6 * k, -0.2);
            c.lineTo(sg * 6.4 * k, 1.4 * k);
            c.lineTo(sg * 2.6 * k, 2.4 * k);
            c.closePath();
            c.restore();
          },
          LW,
        );
      }
    }
    // --- Varan de mangrove : lézard long et bas, olive sombre à bandes, écailles, pattes griffues, tête étroite
    function iVaran(c, v, t, F) {
      const ond = Math.sin(t * 6),
        peau = bGrad(c, F, -8, 0, "#5a6040", "#262a1a");
      if (v === "profil") {
        for (const [x, ph] of [
          [-5, 0],
          [-3, Math.PI],
          [4, Math.PI],
          [6, 0],
        ])
          jambe(
            c,
            F,
            "#3a3e26",
            [
              [x, -3.2],
              [x - 1 + Math.sin(t * 8 + ph) * 1.4, -1.2],
              [x + 0.6 + Math.sin(t * 8 + ph) * 1.4, 0],
            ],
            1,
          );
        bf(
          c,
          F,
          peau,
          () => {
            c.moveTo(-7, -4.6);
            c.lineTo(-13, -3.6 + ond);
            c.lineTo(-21, -1.4 + ond * 1.6);
            c.lineTo(-13, -1.8);
            c.lineTo(-7, -2);
            c.lineTo(6, -2.4);
            c.lineTo(9.5, -3.4);
            c.lineTo(15.5, -3.6);
            c.lineTo(15, -5.2);
            c.lineTo(10, -6.6);
            c.lineTo(6, -6);
            c.lineTo(0, -6.4);
            c.closePath();
          },
          LW,
        );
        // bandes et écailles
        bTrait(c, F("rgba(16,18,8,.55)"), 0.6, () => {
          for (const x of [-10, -5, 0, 4]) {
            c.moveTo(x, -5.8 + (x < -6 ? 1.6 : 0));
            c.lineTo(x + 1, -2.6);
          }
        });
        c.fillStyle = F("rgba(200,190,120,.5)");
        for (let x = -14; x < 8; x += 1.8)
          c.fillRect(x, -4.6 + Math.abs(x) * 0.03 + (x < -7 ? 1.4 : 0), 0.6, 0.6);
        bTrait(c, F("#14160c"), 0.5, () => {
          c.moveTo(15.4, -4.4);
          c.lineTo(11, -4.2);
        });
        if (Math.sin(t * 3) > 0.55)
          bTrait(c, F("#8a2a34"), 0.45, () => {
            c.moveTo(15.4, -4.3);
            c.lineTo(17.6, -4.2);
            c.lineTo(18.6, -5);
            c.moveTo(17.6, -4.2);
            c.lineTo(18.6, -3.5);
          });
        bf(c, F, "#0e0e06", () => c.ellipse(11.8, -5.4, 0.7, 0.55, 0, 0, 7), 0.3);
        c.fillStyle = F("rgba(230,220,160,.9)");
        c.fillRect(11.9, -5.7, 0.35, 0.35);
        return;
      }
      for (const [x, y, sg] of [
        [-3, -2.5, -1],
        [3, -2.5, 1],
        [-3, -8, -1],
        [3, -8, 1],
      ])
        jambe(
          c,
          F,
          "#3a3e26",
          [
            [x, y],
            [x + sg * 2.6, y - 0.6],
            [x + sg * 3.2, y + 1.2],
          ],
          1,
        );
      bf(
        c,
        F,
        peau,
        () => {
          c.moveTo(0, -12.5);
          c.lineTo(2.6, -9.5);
          c.lineTo(3.2, -4);
          c.lineTo(1.6, 0);
          c.lineTo(-1.6, 0);
          c.lineTo(-3.2, -4);
          c.lineTo(-2.6, -9.5);
          c.closePath();
        },
        LW,
      );
      bTrait(c, F("#262a1a"), 1.4, () => {
        c.moveTo(0, 0);
        c.lineTo(ond * 2, 4);
        c.lineTo(ond * 1, 8);
      });
      bTrait(c, F("rgba(16,18,8,.55)"), 0.6, () => {
        for (const y of [-8, -5, -2]) {
          c.moveTo(-2.6, y);
          c.lineTo(2.6, y);
        }
      });
      if (v === "face")
        for (const sg of [-1, 1]) {
          bf(c, F, "#0e0e06", () => c.ellipse(sg * 1.4, -10.6, 0.6, 0.5, 0, 0, 7), 0.3);
        }
    }
    // --- Renard des glaces : renard élancé gris-bleu, poitrail blanc, pattes fines et longues, museau pointu
    function iRenard(c, v, t, F) {
      const pas = Math.sin(t * 10),
        robe = bGrad(c, F, -11, -3, "#a8b4bc", "#5a6670");
      if (v === "profil") {
        for (const [x, ph] of [
          [-5.5, 0],
          [-3.5, Math.PI],
          [3.5, Math.PI],
          [5.5, 0],
        ])
          jambe(
            c,
            F,
            "#4a545c",
            [
              [x, -5.5],
              [x + Math.sin(t * 10 + ph) * 1.6, -2.6],
              [x - 0.6 + Math.sin(t * 10 + ph) * 2, 0],
            ],
            0.9,
          );
        // queue en panache
        bf(
          c,
          F,
          robe,
          () => {
            c.moveTo(-6.5, -7.4);
            c.lineTo(-11, -9 + pas);
            c.lineTo(-15.5, -6.6 + pas);
            c.lineTo(-13, -5 + pas * 0.5);
            c.lineTo(-7, -5.6);
            c.closePath();
          },
          LW,
        );
        bf(
          c,
          F,
          "#e8eef0",
          () => {
            c.moveTo(-15.5, -6.6 + pas);
            c.lineTo(-13.4, -7.2 + pas);
            c.lineTo(-13, -5 + pas * 0.5);
            c.closePath();
          },
          0.5,
        );
        bf(
          c,
          F,
          robe,
          () => {
            c.moveTo(-7, -5.4);
            c.lineTo(-6.5, -8.4);
            c.lineTo(0, -9.2);
            c.lineTo(5.5, -8.8);
            c.lineTo(6.5, -5.8);
            c.lineTo(0, -5);
            c.closePath();
          },
          LW,
        );
        bf(
          c,
          F,
          "#dce4e8",
          () => {
            c.moveTo(4.5, -8.6);
            c.lineTo(6.6, -5.8);
            c.lineTo(4, -5.4);
            c.closePath();
          },
          0.5,
        );
        // tête pointue
        bf(
          c,
          F,
          robe,
          () => {
            c.moveTo(5, -9);
            c.lineTo(6.4, -13.4);
            c.lineTo(7.8, -10.4);
            c.lineTo(8.8, -10.2);
            c.lineTo(13.6, -8.6);
            c.lineTo(9.4, -7.2);
            c.lineTo(6, -7.4);
            c.closePath();
          },
          LW,
        );
        c.fillStyle = F("#101418");
        c.fillRect(13.1, -8.9, 0.7, 0.6);
        bf(c, F, "#0e1012", () => c.ellipse(9.2, -9.6, 0.65, 0.45, -0.2, 0, 7), 0.3);
        c.fillStyle = F("rgba(240,200,120,.95)");
        c.fillRect(9.2, -9.8, 0.35, 0.3);
        return;
      }
      for (const [x, ph] of [
        [-2.4, 0],
        [2.4, Math.PI],
        [-1.2, Math.PI],
        [1.2, 0],
      ])
        jambe(
          c,
          F,
          "#4a545c",
          [
            [x, -4.5],
            [x * 1.1, -0.2 + Math.sin(t * 10 + ph) * 0.4],
          ],
          0.9,
        );
      bf(
        c,
        F,
        robe,
        () => {
          c.moveTo(-3.4, -4);
          c.lineTo(-3.8, -8.6);
          c.lineTo(0, -10);
          c.lineTo(3.8, -8.6);
          c.lineTo(3.4, -4);
          c.lineTo(0, -3.2);
          c.closePath();
        },
        LW,
      );
      if (v === "dos") {
        bf(
          c,
          F,
          robe,
          () => {
            c.moveTo(-3, -9.6);
            c.lineTo(-4, -14.4);
            c.lineTo(-1.2, -11.8);
            c.lineTo(1.2, -11.8);
            c.lineTo(4, -14.4);
            c.lineTo(3, -9.6);
            c.closePath();
          },
          LW,
        );
        bf(
          c,
          F,
          robe,
          () => {
            c.moveTo(-1.4, -4);
            c.lineTo(pas * 1.6 - 2.6, -0.6);
            c.lineTo(pas * 2.4 - 1.4, 3.4);
            c.lineTo(pas * 2.4 + 1.4, 3.4);
            c.lineTo(pas * 1.6 + 2.6, -0.6);
            c.lineTo(1.4, -4);
            c.closePath();
          },
          LW,
        );
        bf(
          c,
          F,
          "#e8eef0",
          () => {
            c.moveTo(pas * 2.4 - 1.4, 3.4);
            c.lineTo(pas * 2.4, 4.6);
            c.lineTo(pas * 2.4 + 1.4, 3.4);
            c.lineTo(pas * 2.4, 2.2);
            c.closePath();
          },
          0.5,
        );
        return;
      }
      bf(
        c,
        F,
        "#dce4e8",
        () => {
          c.moveTo(-1.8, -8.4);
          c.lineTo(0, -4);
          c.lineTo(1.8, -8.4);
          c.closePath();
        },
        0.5,
      );
      bf(
        c,
        F,
        robe,
        () => {
          c.moveTo(-3, -10.4);
          c.lineTo(-4.2, -15);
          c.lineTo(-1.4, -12.4);
          c.lineTo(1.4, -12.4);
          c.lineTo(4.2, -15);
          c.lineTo(3, -10.4);
          c.lineTo(0, -7.4);
          c.closePath();
        },
        LW,
      );
      c.fillStyle = F("#101418");
      c.fillRect(-0.4, -7.9, 0.8, 0.6);
      for (const sg of [-1, 1]) {
        bf(c, F, "#0e1012", () => c.ellipse(sg * 1.4, -10.6, 0.55, 0.4, sg * 0.3, 0, 7), 0.3);
      }
    }
    // --- Lézard de braise : lézard trapu anthracite, écailles fendues de braise, épines dorsales ; il crache
    function iLezard(c, v, t, F) {
      const pul = 0.5 + 0.5 * Math.sin(t * 4),
        peau = bGrad(c, F, -8, 0, "#4a3430", "#1e1412"),
        braiseC = F(`rgba(255,${110 + 70 * pul},40,.9)`);
      if (v === "profil") {
        for (const [x, ph] of [
          [-4, 0],
          [-2, Math.PI],
          [3, Math.PI],
          [5, 0],
        ])
          jambe(
            c,
            F,
            "#2a1c18",
            [
              [x, -3],
              [x - 1 + Math.sin(t * 8 + ph) * 1.2, -1.2],
              [x + 0.6 + Math.sin(t * 8 + ph) * 1.2, 0],
            ],
            1,
          );
        bf(
          c,
          F,
          peau,
          () => {
            c.moveTo(-6, -4.6);
            c.lineTo(-11, -3.4);
            c.lineTo(-16, -1.2);
            c.lineTo(-10, -1.8);
            c.lineTo(-6, -2);
            c.lineTo(4, -2.2);
            c.lineTo(7.5, -2.8);
            c.lineTo(11.5, -3.6);
            c.lineTo(11, -5.6);
            c.lineTo(7, -7);
            c.lineTo(2, -6.8);
            c.closePath();
          },
          LW,
        );
        bTrait(c, braiseC, 0.6, () => {
          for (const x of [-8, -4, 0, 4]) {
            c.moveTo(x, -5.6 + (x < -6 ? 1.2 : 0));
            c.lineTo(x + 0.8, -3.6);
            c.lineTo(x + 0.2, -2.6);
          }
        });
        bf(
          c,
          F,
          "#140c0a",
          () => {
            for (const x of [-5, -2.5, 0, 2.5, 5]) {
              c.moveTo(x - 0.7, -6.4 + (x > 3 ? -0.3 : 0));
              c.lineTo(x + 0.3, -9.2);
              c.lineTo(x + 0.8, -6.5 + (x > 3 ? -0.3 : 0));
            }
          },
          0.4,
        );
        bTrait(c, braiseC, 0.55, () => {
          c.moveTo(11.4, -4.2);
          c.lineTo(8, -3.8);
        });
        bf(c, F, "#0a0606", () => c.ellipse(8.4, -5.6, 0.7, 0.5, 0, 0, 7), 0.3);
        c.fillStyle = braiseC;
        c.fillRect(8.4, -5.9, 0.35, 0.35);
        return;
      }
      for (const [x, y, sg] of [
        [-3, -2.2, -1],
        [3, -2.2, 1],
        [-3, -7, -1],
        [3, -7, 1],
      ])
        jambe(
          c,
          F,
          "#2a1c18",
          [
            [x, y],
            [x + sg * 2.4, y - 0.6],
            [x + sg * 3, y + 1.2],
          ],
          1,
        );
      bf(
        c,
        F,
        peau,
        () => {
          c.moveTo(0, -11.5);
          c.lineTo(2.8, -9);
          c.lineTo(3.4, -4);
          c.lineTo(1.8, -0.4);
          c.lineTo(-1.8, -0.4);
          c.lineTo(-3.4, -4);
          c.lineTo(-2.8, -9);
          c.closePath();
        },
        LW,
      );
      bf(
        c,
        F,
        "#140c0a",
        () => {
          for (const y of [-8, -5.5, -3]) {
            c.moveTo(-0.7, y + 1);
            c.lineTo(0, y - 2);
            c.lineTo(0.7, y + 1);
          }
        },
        0.4,
      );
      bTrait(c, braiseC, 0.6, () => {
        c.moveTo(-2.6, -6);
        c.lineTo(-1.4, -4.6);
        c.moveTo(2.6, -6);
        c.lineTo(1.4, -4.6);
      });
      if (v === "face") {
        bTrait(c, braiseC, 0.6, () => {
          c.moveTo(-1.6, -10);
          c.lineTo(1.6, -10);
        });
        for (const sg of [-1, 1])
          bf(c, F, "#0a0606", () => c.ellipse(sg * 1.5, -10.6, 0.6, 0.45, 0, 0, 7), 0.3);
      }
    }
    // --- Bernard-l'ermite corail : coquille conique anguleuse rose-corail sourd, pince unique, se cache
    function iBernard(c, v, t, F, m) {
      const cache = m && m.st === "hide",
        coq = bGrad(c, F, -14, 0, "#b07468", "#5a2e2c");
      if (!cache && v !== "dos") {
        for (let i = 0; i < 3; i++) {
          const ph = Math.sin(t * 10 + i * 1.4) * 0.8;
          jambe(
            c,
            F,
            "#7a3a24",
            [
              [3 + i * 1.6, -2.5],
              [6 + i * 1.8, -4 + ph],
              [7.5 + i * 1.8, 0],
            ],
            0.85,
          );
        }
        bf(
          c,
          F,
          bGrad(c, F, -6, -1, "#a85a3a", "#4e2416"),
          () => {
            c.moveTo(3, -5.5);
            c.lineTo(8, -6.5);
            c.lineTo(10, -4.5);
            c.lineTo(8.5, -2.4);
            c.lineTo(3.5, -2);
            c.closePath();
          },
          LW,
        );
        jambe(
          c,
          F,
          "#5a2a1a",
          [
            [8.4, -6.2],
            [9.6, -9.6],
          ],
          0.55,
        );
        bf(c, F, "#0a0606", () => c.ellipse(9.8, -10, 0.75, 0.8, 0, 0, 7), 0.35);
        c.fillStyle = F("rgba(255,230,200,.9)");
        c.fillRect(9.8, -10.4, 0.35, 0.35);
        // grosse pince
        bf(
          c,
          F,
          bGrad(c, F, -10, -2, "#b4643e", "#4e2416"),
          () => {
            c.moveTo(8.5, -4.5);
            c.lineTo(12, -7.4);
            c.lineTo(15.4, -6.6);
            c.lineTo(13, -5.2);
            c.lineTo(15.6, -3.8);
            c.lineTo(11.6, -2.4);
            c.closePath();
          },
          LW,
        );
      }
      // coquille spiralée, facettée
      bf(
        c,
        F,
        coq,
        () => {
          c.moveTo(4.5, -1.6);
          c.lineTo(4, -8);
          c.lineTo(0.5, -12.6);
          c.lineTo(-4, -14);
          c.lineTo(-8.5, -12);
          c.lineTo(-11, -7.5);
          c.lineTo(-10.5, -3);
          c.lineTo(-6, -0.8);
          c.closePath();
        },
        LW,
      );
      bTrait(c, F("rgba(40,14,14,.6)"), 0.55, () => {
        c.moveTo(4, -8);
        c.lineTo(-2, -8.6);
        c.lineTo(-6.4, -6.4);
        c.lineTo(-6.6, -3);
        c.moveTo(0.5, -12.6);
        c.lineTo(-1.8, -9.6);
        c.lineTo(-5.6, -9.2);
        c.lineTo(-8.5, -12);
        c.moveTo(-10.5, -3);
        c.lineTo(-6.6, -3);
      });
      // polypes de corail sur la coquille
      for (const [x, y] of [
        [-6, -13.4],
        [-2, -13.8],
        [-9.6, -10],
      ])
        bf(
          c,
          F,
          "#8a3a48",
          () => {
            c.moveTo(x - 0.9, y + 0.6);
            c.lineTo(x, y - 1.8);
            c.lineTo(x + 0.9, y + 0.6);
            c.closePath();
          },
          0.4,
        );
    }
    // --- Mouette-tempête : oiseau marin sombre gris-ardoise, ailes anguleuses, bec crochu ; vole (altitude m.alt)
    function iMouette(c, v, t, F, m) {
      const alt = (m && m.alt) || 20,
        pique = m && m.st === "dive",
        fl = Math.sin(t * 14) * (pique ? 0.2 : 1);
      c.fillStyle = "rgba(10,20,30,.22)";
      c.beginPath();
      c.ellipse(0, 4, 7, 2.2, 0, 0, 7);
      c.fill();
      c.save();
      c.translate(0, -alt);
      const aile = (sg, col) =>
        bf(
          c,
          F,
          col,
          () => {
            c.moveTo(-1, -0.6);
            c.lineTo(-4, -4 - fl * 4.5 * sg);
            c.lineTo(-13, -5 - fl * 6 * sg);
            c.lineTo(-9, -2.4 - fl * 3 * sg);
            c.lineTo(-4, 0.8);
            c.closePath();
          },
          LW,
        );
      aile(1, bGrad(c, F, -10, 0, "#5a6470", "#262c34"));
      bf(
        c,
        F,
        bGrad(c, F, -3, 3, "#b8bec4", "#5a6068"),
        () => {
          c.moveTo(-8, 0.4);
          c.lineTo(-4, -2.2);
          c.lineTo(3, -2.6);
          c.lineTo(6, -3.4);
          c.lineTo(8.4, -2.2);
          c.lineTo(6.4, 0.2);
          c.lineTo(1, 1.6);
          c.lineTo(-5, 1.4);
          c.closePath();
        },
        LW,
      );
      // calotte sombre et bec crochu
      bf(
        c,
        F,
        "#2a3038",
        () => {
          c.moveTo(4.4, -3.2);
          c.lineTo(6, -3.6);
          c.lineTo(8.4, -2.2);
          c.lineTo(6, -1.8);
          c.closePath();
        },
        0.4,
      );
      bf(
        c,
        F,
        "#b08a3a",
        () => {
          c.moveTo(8.2, -2.6);
          c.lineTo(11.4, -1.8);
          c.lineTo(10.6, -0.6);
          c.lineTo(8, -1.4);
          c.closePath();
        },
        0.5,
      );
      c.fillStyle = F("#d8c060");
      c.fillRect(6.4, -2.9, 0.5, 0.5);
      aile(-1, bGrad(c, F, -10, 0, "#7a848e", "#3a424c"));
      if (m && m.aggro && Math.sin(t * 6) > 0.6)
        bTrait(c, "rgba(200,235,255,.9)", 0.8, () => {
          c.moveTo(-2, -8);
          c.lineTo(0, -11);
          c.lineTo(-2, -13);
        });
      c.restore();
    }
    // --- Feu follet des îles : flamme spectrale vert pâle, orbites creuses, traîne ; flotte
    function iFeuIle(c, v, t, F) {
      const y = -14 + Math.sin(t * 3) * 3,
        pul = 0.6 + 0.3 * Math.sin(t * 5);
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = pul;
      c.drawImage(softDot("120,230,190"), -12, y - 12, 24, 24);
      c.restore();
      for (let i = 0; i < 3; i++) {
        const q = (t * 1.5 + i / 3) % 1;
        c.fillStyle = `rgba(140,230,190,${0.5 * (1 - q)})`;
        c.fillRect(-q * 9 - 1, y + q * 6, 2 - q * 1.4, 2 - q * 1.4);
      }
      const fl = Math.sin(t * 9) * 1.2;
      bf(
        c,
        F,
        bGrad(c, F, y - 8, y + 4, "#d8fff0", "#3a8a70"),
        () => {
          c.moveTo(0, y + 4);
          c.lineTo(-3.8, y + 1);
          c.lineTo(-3.4, y - 3);
          c.lineTo(-1.6, y - 5);
          c.lineTo(-0.4 + fl, y - 9.5);
          c.lineTo(1.4, y - 4.6);
          c.lineTo(3.4, y - 2.6);
          c.lineTo(3.8, y + 1);
          c.closePath();
        },
        LW,
      );
      for (const sg of [-1, 1])
        bf(
          c,
          F,
          "#0e2a22",
          () => {
            c.moveTo(sg * 0.4, y - 1.4);
            c.lineTo(sg * 2, y - 2);
            c.lineTo(sg * 1.6, y - 0.2);
            c.closePath();
          },
          0.3,
        );
      bTrait(c, F("#0e2a22"), 0.5, () => {
        c.moveTo(-1, y + 1.6);
        c.lineTo(0, y + 1.1);
        c.lineTo(1, y + 1.6);
      });
    }
    // --- Crabe-lanterne : crabe abyssal violet-noir, carapace à piquants, leurre lumineux qui éblouit
    function iLanterne(c, v, t, F, m) {
      for (const sg of [-1, 1])
        for (let k = 0; k < 3; k++) {
          const x0 = sg * (3.5 + k * 1.8),
            ph = Math.sin(t * 12 + k * 1.2 + (sg > 0 ? Math.PI : 0)) * 0.7;
          jambe(
            c,
            F,
            "#2e2834",
            [
              [x0, -3],
              [x0 + sg * 3.4, -6.5 + ph],
              [x0 + sg * 6, -1.6 + ph * 0.4],
              [x0 + sg * 6.6, 0.6],
            ],
            0.9,
          );
        }
      for (const sg of [-1, 1]) {
        jambe(
          c,
          F,
          "#3a3244",
          [
            [sg * 7, -5],
            [sg * 10, -7],
          ],
          1.1,
        );
        bf(
          c,
          F,
          bGrad(c, F, -10, -4, "#5a4e68", "#241e2c"),
          () => {
            c.moveTo(sg * 10, -5.8);
            c.lineTo(sg * 12.6, -9);
            c.lineTo(sg * 13.4, -6.6);
            c.lineTo(sg * 12, -6.4);
            c.lineTo(sg * 13.2, -4.4);
            c.closePath();
          },
          LW,
        );
      }
      bf(
        c,
        F,
        bGrad(c, F, -11, -1, "#4a4058", "#1a1520"),
        () => {
          c.moveTo(-8.6, -2.6);
          c.lineTo(-9.4, -6.6);
          c.lineTo(-6, -9.6);
          c.lineTo(6, -9.6);
          c.lineTo(9.4, -6.6);
          c.lineTo(8.6, -2.6);
          c.lineTo(0, -1.4);
          c.closePath();
        },
        LW,
      );
      bf(
        c,
        F,
        "#1a1520",
        () => {
          for (const x of [-6, -2, 2, 6]) {
            c.moveTo(x - 0.8, -9.4);
            c.lineTo(x, -11.6);
            c.lineTo(x + 0.8, -9.4);
          }
        },
        0.4,
      );
      // tige du leurre
      bTrait(c, OL2, 1.6, () => {
        c.moveTo(0, -9.6);
        c.lineTo(2.6, -14.4);
        c.lineTo(6.6, -15.4);
      });
      bTrait(c, F("#5a5068"), 0.9, () => {
        c.moveTo(0, -9.6);
        c.lineTo(2.6, -14.4);
        c.lineTo(6.6, -15.4);
      });
      const lg = 0.55 + 0.45 * Math.sin(t * 4) + ((m && m.dazzle) || 0);
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = Math.min(1, lg);
      c.drawImage(softDot("255,240,150"), -3.4, -25.4, 20, 20);
      c.restore();
      bf(c, F, "#fff2b0", () => c.ellipse(6.6, -15.4, 1.6, 1.8, 0, 0, 7), 0.5);
      if (v !== "dos")
        for (const sg of [-1, 1]) {
          bf(c, F, "#0a0608", () => c.ellipse(sg * 2.2, -6.2, 0.8, 0.7, 0, 0, 7), 0.3);
          c.fillStyle = F("#ff9a6a");
          c.fillRect(sg * 2.2 - 0.2, -6.5, 0.45, 0.45);
        }
    }
    const DESSINS_ILE = {
      crab: iCrabe,
      monitor: iVaran,
      fox: iRenard,
      lizard: iLezard,
      hermit: iBernard,
      gull: iMouette,
      wisp: iFeuIle,
      lantern: iLanterne,
    };
    const BESTIAIRE = {
      mineur: bMineur,
      rampant: bRampant,
      craqueleur: (c, v, t, F) => bCraqueleur(c, v, t, F, false),
      noye: bNoye,
      crabeOs: bCrabeOs,
      anguilleSp: bAnguilleSp,
      tisseuse: bTisseuse,
      craqMagma: (c, v, t, F) => bCraqueleur(c, v, t, F, true),
      forgeron: bForgeron,
      charognard: bCharognard,
      squelette: bSquelette,
      rongeur: bRongeur,
      carapace: bCarapace,
      phalene: bPhalene,
      eclat: bEclat,
      mante: bMante,
      geode: (c, v, t, F) => bGeode(c, v, t, F, false),
      loupObsidienne: bLoup,
      follet: bFollet,
      golemScories: (c, v, t, F) => bGolemScories(c, v, t, F, false),
      pretre: bPretre,
      chienMer: bChienMer,
      soldatCorail: bSoldatCorail,
    };
    // (planches : dessin direct d'un monstre depuis l'accroche de test)
    if (/test=1/.test(location.search)) {
      window.__mf = (c, k, v, t) =>
        DESSINS_ILE[k]
          ? DESSINS_ILE[k](c, v, t, (x) => x)
          : k === "roiSpores"
            ? bRoiSpores(c, v, t, (x) => x)
            : k === "colosse"
              ? bGeode(c, v, t, (x) => x, true)
              : k === "coeurVolcan"
                ? bCoeurVolcan(c, v, t, (x) => x)
                : k === "statue"
                  ? bStatue(c, v, t, (x) => x, false)
                  : BESTIAIRE[k](c, v, t, (x) => x);
      window.__mfm = (c, k, v, t, m) => BESTIAIRE[k](c, v, t, (x) => x, m);
      window.__mb = (x, y, r) => isMineBlocked(x, y, r);
    }
    // vue selon la direction du monstre (m.a) : vers le bas = face, vers le haut = dos, sinon profil
    function mfVue(a) {
      const sn = Math.sin(a);
      return sn > 0.6 ? "face" : sn < -0.6 ? "dos" : "profil";
    }
    window.__merMineStudio=()=>Object.entries(MINE_CREATURES).map(([k,D])=>({id:"mine:"+k,name:D.name,category:"Mines",scale:Math.min(14,150/Math.max(10,D.r*(D.big||1))),draw(c,a,time){const old=gameTime,off=mineOffscreenDraw;try{gameTime=time;mineOffscreenDraw=true;paintMineCreature(c,{k,x:0,y:0,a,ph:0,flash:0,armorBroken:false,st:0,hp:D.hp,max:D.hp,studioDungeon:["lanternMoth","coalMaw","micaDrowned","quartzWeaver","deepRam"].includes(k),guardian:k==="deepRam"});}finally{gameTime=old;mineOffscreenDraw=off;}}}));
    function paintMineCreature(c, m) {
      if (drawDungeonCreature(c, m)) return;
      const D = MINE_CREATURES[m.k],
        fl = m.flash > 0;
      c.save();
      c.translate(m.x, m.y);
      if (!mineOffscreenDraw && !mineSkipShadow) {
        c.fillStyle = "rgba(0,0,0,.35)";
        c.beginPath();
        c.ellipse(0, D.fly ? 10 : 4, D.r * 0.9, D.r * 0.45, 0, 0, 7);
        c.fill();
      }
      if (D.fly) c.translate(0, -5 + Math.sin(gameTime * 8 + m.ph) * 2);
      const F = (col) => (fl ? "#fff" : col),
        K = D.as || m.k;
      if (m.k === "stoneguard") {
        // 2.6.290 : le Gardien de pierre — guerrier de pierre antique, fissuré, couvert d'algues
        const vue = mfVue(m.a);
        if (vue === "profil" && Math.cos(m.a) < 0) c.scale(-1, 1);
        c.scale(1.7, 1.7);
        bStatue(c, vue, gameTime + (m.ph || 0), F, m.armorBroken);
        c.restore();
        if (!mineOffscreenDraw) drawMineCreatureHp(c, m, D);
        return;
      }
      if (m.k === "magmaw") {
        // 2.6.289 : le Cœur du volcan — colosse de roche, cœur de lave qui bat dans la poitrine
        const vue = mfVue(m.a);
        if (vue === "profil" && Math.cos(m.a) < 0) c.scale(-1, 1);
        c.scale(1.9, 1.9);
        bCoeurVolcan(c, vue, gameTime + (m.ph || 0), F);
        c.restore();
        if (!mineOffscreenDraw) drawMineCreatureHp(c, m, D);
        return;
      }
      if (m.k === "cgolem") {
        // 2.6.288 : le Colosse de cristal — géode géante, forêt de cristaux sur le dos
        const vue = mfVue(m.a);
        if (vue === "profil" && Math.cos(m.a) < 0) c.scale(-1, 1);
        c.scale(2, 2);
        bGeode(c, vue, gameTime + (m.ph || 0), F, true);
        c.restore();
        if (!mineOffscreenDraw) drawMineCreatureHp(c, m, D);
        return;
      }
      if (m.k === "sporeking") {
        // 2.6.287 : le Roi des spores — colosse fongique au chapeau-couronne
        const vue = mfVue(m.a);
        if (vue === "profil" && Math.cos(m.a) < 0) c.scale(-1, 1);
        c.scale(1.6, 1.6);
        bRoiSpores(c, vue, gameTime + (m.ph || 0), F);
        c.restore();
        if (!mineOffscreenDraw) drawMineCreatureHp(c, m, D);
        return;
      }
      if (m.k === "roiSquelette") {
        // 2.6.266 : le Roi squelette — grand squelette couronné, cape en lambeaux, épée longue
        const vue = mfVue(m.a);
        if (vue === "profil" && Math.cos(m.a) < 0) c.scale(-1, 1);
        c.scale(1.9, 1.9);
        roiSquelette(c, vue, gameTime + (m.ph || 0), F, m);
        c.restore();
        if (!mineOffscreenDraw) drawMineCreatureHp(c, m, D);
        return;
      }
      const FA = !D.boss && BESTIAIRE[m.k];
      if (FA) {
        // 2.6.258 : bestiaire sombre, avec face, dos et profil
        const vue = mfVue(m.a);
        if (vue === "profil" && Math.cos(m.a) < 0) c.scale(-1, 1);
        c.scale(1.15, 1.15);
        FA(c, vue, gameTime + (m.ph || 0), F, m);
        c.restore();
        if (!mineOffscreenDraw) drawMineCreatureHp(c, m, D);
        return;
      }
      if (D.big) c.scale(D.big, D.big);
      const side = ["snail", "salam", "worm", "spider", "eel", "beetle"].includes(K);
      c.translate(0, -3);
      if (side) c.scale(Math.cos(m.a) < 0 ? -1 : 1, 1.18);
      if (K === "golem") {
        c.fillStyle = F(D.col?.[0] || "#6a9ac8");
        c.strokeStyle = "#222938";
        c.lineWidth = 1;
        for (const x of [-6, 2]) {
          c.beginPath();
          c.roundRect(x, 3, 5, 6, 1);
          c.fill();
          c.stroke();
        }
      }
      if (K === "crab") {
        c.fillStyle = F("#414e5d");
        c.beginPath();
        c.ellipse(0, 2, 8, 5, 0, 0, 7);
        c.fill();
      }
      if (K === "shroom") {
        const hop = m.st === "leap" ? 1 : 0,
          sq = 1 + Math.sin(gameTime * 6 + m.ph) * 0.06;
        c.scale(1 / sq, sq);
        c.fillStyle = F("#efe4cc");
        c.fillRect(-2.6, -3, 5.2, 7);
        c.fillStyle = F(D.boss ? "#8a3ab0" : "#c0503c");
        c.beginPath();
        c.ellipse(0, -3 - hop * 2, 8, 5.6, 0, Math.PI, 0);
        c.lineTo(8, -3);
        c.fill();
        c.fillStyle = "#fff";
        for (const [x, y] of [
          [-4, -6],
          [1, -7.5],
          [4.5, -5],
        ]) {
          c.beginPath();
          c.arc(x, y - hop * 2, 1.1, 0, 7);
          c.fill();
        }
        c.fillStyle = "#2a1a10";
        c.beginPath();
        c.arc(-1.3, 0, 0.8, 0, 7);
        c.arc(1.3, 0, 0.8, 0, 7);
        c.fill();
        if (D.boss) {
          c.fillStyle = "#ffd23f";
          c.beginPath();
          c.moveTo(-4, -9);
          c.lineTo(-2, -12);
          c.lineTo(0, -9.5);
          c.lineTo(2, -12);
          c.lineTo(4, -9);
          c.closePath();
          c.fill();
        }
      } else if (K === "snail") {
        c.fillStyle = F("#8a9a7a");
        c.beginPath();
        c.ellipse(1, 1, 9, 3.2, 0, 0, 7);
        c.fill();
        const shell = c.createLinearGradient(0, -10, 0, 5);
        shell.addColorStop(0, F("#c4935d"));
        shell.addColorStop(1, F("#6b482d"));
        c.fillStyle = shell;
        c.beginPath();
        c.ellipse(-1, -2.7, 6.2, 7, 0, 0, 7);
        c.fill();
        c.strokeStyle = "#5a3418";
        c.lineWidth = 1;
        c.beginPath();
        for (let a = 0; a < 12; a += 0.4) c.lineTo(-1 + Math.cos(a) * a * 0.42, -1 + Math.sin(a) * a * 0.42);
        c.stroke();
        c.strokeStyle = F("#8a9a7a");
        c.beginPath();
        c.moveTo(8, 0);
        c.lineTo(11, -3);
        c.moveTo(8, 1);
        c.lineTo(11, -1);
        c.stroke();
      } else if (K === "cbat") {
        const w = Math.sin(gameTime * 22 + m.ph) * 0.6;
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.3;
        c.drawImage(softDot("120,220,255"), -14, -14, 28, 28);
        c.restore();
        [-1, 1].forEach((sd) => {
          c.fillStyle = F("#6ab8e8");
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(sd * 12, -4 + w * 6);
          c.lineTo(sd * 9, 1);
          c.lineTo(sd * 13, 3 + w * 4);
          c.lineTo(sd * 3, 4);
          c.closePath();
          c.fill();
        });
        c.fillStyle = F("#bfe8ff");
        c.beginPath();
        c.ellipse(0, 1, 3.6, 4.6, 0, 0, 7);
        c.fill();
        c.fillStyle = "#1a3a5a";
        c.beginPath();
        c.arc(-1.3, -0.6, 0.8, 0, 7);
        c.arc(1.3, -0.6, 0.8, 0, 7);
        c.fill();
      } else if (K === "golem") {
        const col = D.col || ["#6a9ac8", "#bfe8ff"],
          st = m.st === "charge" ? 1 : 0;
        c.fillStyle = F(col[0]);
        c.strokeStyle = "#1a2030";
        c.lineWidth = 1;
        c.beginPath();
        c.roundRect(-7, -6, 14, 12, 2);
        c.fill();
        c.stroke();
        c.fillStyle = F(col[1]);
        c.beginPath();
        c.moveTo(-6, -6);
        c.lineTo(-3, -12);
        c.lineTo(0, -6);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(1, -6);
        c.lineTo(4, -11);
        c.lineTo(6, -6);
        c.closePath();
        c.fill();
        c.fillStyle = F(col[0]);
        for (const sd of [-1, 1]) {
          c.beginPath();
          c.roundRect(sd * 9 - 2.5, -3 + Math.sin(gameTime * 5 + sd) * 1.5, 5, 8, 1.5);
          c.fill();
          c.stroke();
        }
        c.fillStyle = st ? "#ff5a3a" : "#ffe08a";
        c.beginPath();
        c.arc(-2.6, -1, 1.2, 0, 7);
        c.arc(2.6, -1, 1.2, 0, 7);
        c.fill();
      } else if (K === "salam") {
        for (let i = 5; i >= 0; i--) {
          const x = -i * 3.4 - 2,
            y = Math.sin(gameTime * 8 - i * 0.7 + m.ph) * 2 * (i / 5);
          c.fillStyle = F(i % 2 ? "#c84a1a" : "#e86a2a");
          c.beginPath();
          c.arc(x, y, 3.4 - i * 0.35, 0, 7);
          c.fill();
        }
        c.fillStyle = F("#e8602a");
        c.beginPath();
        c.ellipse(3, 0, 5, 3.4, 0, 0, 7);
        c.fill();
        c.fillStyle = `rgba(255,${200 + Math.sin(gameTime * 5) * 40},80,.9)`;
        for (const [x, y] of [
          [0, -1.5],
          [-4, 1],
          [-8, -1],
        ]) {
          c.beginPath();
          c.arc(x, y, 0.9, 0, 7);
          c.fill();
        }
        c.strokeStyle = F("#8a2a10");
        c.lineWidth = 1.2;
        for (const sd of [-1, 1]) {
          c.beginPath();
          c.moveTo(1, sd * 2.5);
          c.lineTo(3, sd * 6);
          c.moveTo(-5, sd * 2.5);
          c.lineTo(-7, sd * 6);
          c.stroke();
        }
        c.fillStyle = "#ffe08a";
        c.beginPath();
        c.arc(6, -1.4, 0.8, 0, 7);
        c.arc(6, 1.4, 0.8, 0, 7);
        c.fill();
      } else if (K === "ghost") {
        c.globalAlpha = 0.75;
        c.fillStyle = F("#c8e8d8");
        c.beginPath();
        c.arc(0, -2, 6, Math.PI, 0);
        for (let i = 0; i <= 6; i++)
          c.lineTo(6 - i * 2, 4 + (i % 2 ? 2 : 0) + Math.sin(gameTime * 6 + i) * 1);
        c.closePath();
        c.fill();
        c.globalAlpha = 1;
        c.fillStyle = "#1a3a30";
        c.beginPath();
        c.ellipse(-2, -2, 1.2, 1.8, 0, 0, 7);
        c.ellipse(2, -2, 1.2, 1.8, 0, 0, 7);
        c.fill();
      } else if (m.k === "bat" || m.k === "firebat") {
        const w = Math.sin(gameTime * 22 + m.ph) * 0.6,
          col = m.k === "bat" ? ["#3a2a34", "#1e141a"] : ["#5a2018", "#ff7a2a"];
        [-1, 1].forEach((sd) => {
          c.fillStyle = F(col[0]);
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(sd * 12, -4 + w * 6);
          c.lineTo(sd * 9, 1);
          c.lineTo(sd * 13, 3 + w * 4);
          c.lineTo(sd * 4, 4);
          c.closePath();
          c.fill();
        });
        c.fillStyle = F(col[1]);
        c.beginPath();
        c.ellipse(0, 1, 3.6, 4.6, 0, 0, 7);
        c.fill();
        c.fillStyle = m.k === "bat" ? "#ff4a3a" : "#ffe08a";
        c.beginPath();
        c.arc(-1.3, -0.6, 0.8, 0, 7);
        c.arc(1.3, -0.6, 0.8, 0, 7);
        c.fill();
        if (m.k === "firebat") {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 0.35;
          c.drawImage(softDot("255,120,40"), -14, -14, 28, 28);
          c.restore();
        }
      } else if (m.k === "worm") {
        for (let i = 4; i >= 0; i--) {
          const x = -i * 4,
            y = Math.sin(gameTime * 6 + i + m.ph) * 1.6;
          c.fillStyle = F(i % 2 ? "#8a5a4a" : "#a06a58");
          c.beginPath();
          c.arc(x, y, 4.4 - i * 0.4, 0, 7);
          c.fill();
          c.strokeStyle = "rgba(40,20,15,.5)";
          c.lineWidth = 0.5;
          c.stroke();
        }
        c.fillStyle = "#2a1410";
        c.beginPath();
        c.arc(3, 0, 1.8, 0, 7);
        c.fill();
      } else if (m.k === "crab") {
        const st = Math.sin(gameTime * 14 + m.ph);
        c.strokeStyle = F("#4a5664");
        c.lineWidth = 1.6;
        for (let i = -1; i <= 1; i++)
          for (const sd of [-1, 1]) {
            c.beginPath();
            c.moveTo(sd * 6, i * 3);
            c.lineTo(sd * 11, i * 4 + st * sd);
            c.stroke();
          }
        c.fillStyle = F("#6a7888");
        c.beginPath();
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2,
            r = 8 * (i % 2 ? 0.85 : 1);
          c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.85);
        }
        c.closePath();
        c.fill();
        c.fillStyle = F("#8a98a8");
        c.beginPath();
        c.ellipse(-2, -2, 4, 2.5, 0, 0, 7);
        c.fill();
        c.fillStyle = F("#4a5664");
        for (const sd of [-1, 1]) {
          c.beginPath();
          c.ellipse(sd * 6, -8, 3, 2.4, sd * 0.4, 0, 7);
          c.fill();
        }
        c.fillStyle = "#111";
        c.beginPath();
        c.arc(-2, -6, 0.9, 0, 7);
        c.arc(2, -6, 0.9, 0, 7);
        c.fill();
      } else if (m.k === "spider") {
        const st = Math.sin(gameTime * 16 + m.ph);
        c.strokeStyle = F("#3a6a8a");
        c.lineWidth = 1.1;
        for (let i = 0; i < 4; i++)
          for (const sd of [-1, 1]) {
            const a0 = -1.2 + i * 0.8,
              ph = st * (i % 2 ? 1 : -1) * 0.25;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(Math.cos(a0 + ph) * 7, sd * (4 + Math.sin(a0) * 2));
            c.lineTo(Math.cos(a0 + ph) * 11 - 1, sd * (9 + i * 0.5));
            c.stroke();
          }
        c.fillStyle = F("#5aa8d8");
        c.beginPath();
        c.ellipse(-3, 0, 5, 4, 0, 0, 7);
        c.fill();
        c.fillStyle = F("#8ad8ff");
        c.beginPath();
        c.moveTo(-6, -1);
        c.lineTo(-3, -3.5);
        c.lineTo(0, -1);
        c.closePath();
        c.fill();
        c.fillStyle = F("#3a7aa8");
        c.beginPath();
        c.arc(3, 0, 2.6, 0, 7);
        c.fill();
        c.fillStyle = "#ff4a6a";
        c.beginPath();
        c.arc(4.6, -0.8, 0.6, 0, 7);
        c.arc(4.6, 0.8, 0.6, 0, 7);
        c.fill();
      } else if (m.k === "eel") {
        for (let i = 7; i >= 0; i--) {
          const x = -i * 3.2,
            y = Math.sin(gameTime * 9 - i * 0.8 + m.ph) * 2.6 * (i / 7);
          c.fillStyle = F(i % 2 ? "#4a5a3a" : "#5a6a46");
          c.beginPath();
          c.arc(x, y, 3.6 - i * 0.3, 0, 7);
          c.fill();
        }
        c.fillStyle = F("#6a7a52");
        c.beginPath();
        c.ellipse(2, 0, 4.6, 3.2, 0, 0, 7);
        c.fill();
        c.fillStyle = "rgba(20,18,8,.6)";
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.arc(-3 - i * 4, Math.sin(gameTime * 9 - i) * 1.5, 0.7, 0, 7);
          c.fill();
        }
        c.fillStyle = "#e8e070";
        c.beginPath();
        c.arc(3.5, -1.4, 0.7, 0, 7);
        c.arc(3.5, 1.4, 0.7, 0, 7);
        c.fill();
      } else if (m.k === "beetle") {
        c.strokeStyle = F("#1e100c");
        c.lineWidth = 1.4;
        for (let i = -1; i <= 1; i++)
          for (const sd of [-1, 1]) {
            c.beginPath();
            c.moveTo(i * 3, sd * 4);
            c.lineTo(i * 3 + Math.sin(gameTime * 12 + i) * 1.5, sd * 10);
            c.stroke();
          }
        const shell = c.createLinearGradient(0, -8, 0, 6);
        shell.addColorStop(0, F("#79524b"));
        shell.addColorStop(1, F("#2a1410"));
        c.fillStyle = shell;
        c.beginPath();
        c.ellipse(-1, -2, 8, 7, 0, 0, 7);
        c.fill();
        c.strokeStyle = `rgba(255,${120 + Math.sin(gameTime * 4 + m.ph) * 50},40,.9)`;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-8, 0);
        c.lineTo(6, 0);
        c.moveTo(-4, -4);
        c.lineTo(-1, 0);
        c.lineTo(-4, 4);
        c.stroke();
        c.fillStyle = F("#3a1e16");
        c.beginPath();
        c.arc(7, 0, 3, 0, 7);
        c.fill();
        c.strokeStyle = F("#1e100c");
        c.beginPath();
        c.moveTo(9, -1);
        c.lineTo(12, -3);
        c.moveTo(9, 1);
        c.lineTo(12, 3);
        c.stroke();
      }
      if (D.boss) drawMineBossDecor(c, m, D, K, F);
      c.restore();
      if (!mineOffscreenDraw) drawMineCreatureHp(c, m, D);
    }
    function drawMineCreatureHp(c, m, D) {
      if (m.hp < m.max && m.awake && !D.boss) {
        const w = 20;
        c.fillStyle = "rgba(6,20,30,.8)";
        c.fillRect(m.x - w / 2 - 1, m.y - D.r - 12, w + 2, 5);
        c.fillStyle = "#e8502a";
        c.fillRect(m.x - w / 2, m.y - D.r - 11, w * Math.max(0, m.hp / m.max), 3);
      }
    }
    function drawMiner(c) {
      const P = landMusketPose(mine.musket);
      const combatTool = P && (mine.musket.tool || landCombatModel()?.tool);
      const swing = foot.swing > 0.05 ? Math.sin((1 - foot.swing / 0.35) * Math.PI) * 1.6 : 0;
      // Comme sur l'île, 8 directions en marchant (face, dos, diagonales) ; profil seulement pour frapper ou se battre.
      const g = foot.goal,
        mining = foot.swing > 0 || (g && g.k === "rock" && Math.hypot(g.x - foot.x, g.y - foot.y) <= 20); // pas de clignotement entre deux coups
      if (!P && !mining) {
        drawWalkingAdventurer(
          c,
          foot.x,
          foot.y,
          footGait.angle ?? foot.a,
          foot.walk,
          footGait.weight > 0,
          (ADVENTURER_SCALE * 1.25 * REGLAGES.mine.tailleHeros) / MINE_ZOOM,
          false,
          footGait.weight,
        );
        return;
      }
      drawAdventurerProfile(
        c,
        foot.x,
        foot.y,
        P?.angle ?? foot.a,
        foot.moving ? Math.sin(foot.walk) : 0,
        (ADVENTURER_SCALE * 1.25 * REGLAGES.mine.tailleHeros) / MINE_ZOOM,
        P
          ? combatTool === "pick"
            ? "combatPick"
            : combatTool || "rifle"
          : toolUsable("pick")
            ? "pick"
            : null,
        combatTool ? toolCombatSwing(P) : (P?.aim ?? swing),
        P?.recoil || 0,
        P?.flash || 0,
        P?.age ?? Infinity,
        false,
        true,
        false,
        foot.moving ? foot.walk : null,
      );
    }
    // ---------- scène ----------
    function mineEnter(floor) {
      mine.save = { x: foot.x, y: foot.y, a: foot.a };
      mine.on = true;
      mine.iris = gameTime; // (2.6.295 : descente — la lanterne s'allume dans le noir)
      mine.trip = {};
      mine.php = 100;
      mine.air = 100;
      mine.flood = 0;
      mine.seedRun = (mine.seedRun || 1) + 1;
      document.body.classList.add("inmine");
      mineLoad(floor);
      if (audioCtx) {
        noise(0.4, 0.05, 300);
        tone(220, 0.3, "sine", 0.04, 0, -80);
      }
    }
    const MINE_OBJECTIVES = {
      valve: {
        mine: "home",
        floor: 2,
        label: "Ouvrir la vanne",
        hint: "Trouve la vanne en suivant le couloir. Elle évacue l’eau de cet étage.",
        reward: "r:fer",
        count: 2,
      },
      vein: {
        mine: "cristal",
        floor: 3,
        label: "Examiner le filon",
        hint: "Suis les reflets bleus pour trouver un filon de cristal.",
        reward: "r:cristal",
        count: 2,
      },
      shortcut: {
        mine: "home",
        floor: 4,
        label: "Fixer le raccourci",
        hint: "Trouve le support de l’échelle pour pouvoir revenir directement ici.",
      },
    };
    function setupMineObjective() {
      mine.objective = null;
      const entry = Object.entries(MINE_OBJECTIVES).find(
        ([key, q]) =>
          q.mine === mine.cur && q.floor === mine.floor && (!partie.VOYAGE.mineGoals[key] || key === "valve"),
      );
      if (!entry) return;
      const [key, q] = entry,
        path = mine.map.path;
      for (let i = Math.floor(path.length * 0.57); i < path.length; i++) {
        const [gx, gy] = path[i],
          x = (gx + 0.5) * MT_TILE,
          y = (gy + 0.5) * MT_TILE;
        if (
          (!merRoomMode()||mine.map.rooms.some(r=>merRoomContains(r,x,y,8))) &&
          !isMineBlocked(x, y, 8) &&
          !mine.rocks.some((r) => r.lad && Math.hypot(r.x - x, r.y - y) < 36) &&
          findMinePath(foot.x, foot.y, x, y)
        ) {
          mine.objective = { key, x, y };
          break;
        }
      }
      if (!mine.objective) return;
      toast.textContent = q.hint;
      toast.style.color = "#c4edff";
      biomeBannerT = 4;
    }
    function finishMineObjective(o) {
      if (mine.objective !== o) return;
      const q = MINE_OBJECTIVES[o.key],
        done = partie.VOYAGE.mineGoals[o.key];
      if (q.reward && !done && !spaceFor(q.reward, q.count)) {
        sayFull();
        return;
      }
      if (q.reward && !done) gainMineLoot(q.reward, q.count, o.x, o.y);
      if (o.key === "valve") {
        mine.flood = 0;
        mine.drained = true;
      }
      partie.VOYAGE.mineGoals[o.key] = true;
      mine.objective = null;
      popText(
        o.x,
        o.y - 22,
        o.key === "valve" ? "Galerie asséchée" : o.key === "vein" ? "Filon découvert" : "Raccourci ouvert",
        "190,235,255",
      );
      saveGame();
    }
    function drawMineObjective() {
      const o = mine.objective;
      if (!o) return;
      ctx.save();
      ctx.fillStyle = o.key === "vein" ? "#99e8fc" : "#e7ba75";
      ctx.strokeStyle = "#363135";
      ctx.lineWidth = 2;
      if (o.key === "vein") {
        iconShape(
          ctx,
          [
            [o.x - 8, o.y + 4],
            [o.x, o.y - 10],
            [o.x + 7, o.y - 3],
            [o.x + 4, o.y + 6],
          ],
          "#99e8fc",
          "#415378",
        );
        for (let i = 0; i < 3; i++) {
          const [x, y] = mine.map.path[Math.max(0, Math.floor(mine.map.path.length * 0.57) - 3 - i * 3)];
          ctx.globalAlpha = 0.5 + 0.35 * Math.sin(gameTime * 4 + i);
          ctx.fillRect((x + 0.5) * MT_TILE, (y + 0.5) * MT_TILE, 3, 3);
        }
        ctx.globalAlpha = 1;
      } else {
        ctx.beginPath();
        ctx.roundRect(o.x - 9, o.y - 10, 18, 18, 4);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(o.x - 5, o.y - 2);
        ctx.lineTo(o.x + 5, o.y - 2);
        ctx.moveTo(o.x, o.y - 7);
        ctx.lineTo(o.x, o.y + 3);
        ctx.stroke();
      }
      if (Math.hypot(o.x - foot.x, o.y - foot.y) < 100)
        speech(o.x, o.y - 18, MINE_OBJECTIVES[o.key].label, 1);
      ctx.restore();
    }
    // Relief de la mine (décor seulement, aucune collision) — lit rocheux, corniches, crevasses, gros blocs et piliers
    function mineReliefColors() {
      if (isMainMine()) {
        const S = mineScenePalette();
        return { rock: [S.face, S.rim, S.dark], floor: [S.floor, S.lightFloor], dark: S.dark };
      }
      const Z = MINE_ZONES[mine.map.z] || MINE_ZONES[0];
      return { rock: [Z.rock[0], Z.rock[1], Z.rock[2]], floor: Z.floor, dark: Z.wall[0] };
    }
    function paintMineRelief(c, g, R) {
      const T = MT_TILE,
        C = mine.cols,
        H = mine.rows,
        ent = mine.map.ent,
        used = new Set(mine.secretUsed || []),
        RC = mineReliefColors();
      const open = (x, y) => x >= 0 && y >= 0 && x < C && y < H && g[y][x] === 0 && !eauDonjonT(x, y);
      const busy = (x, y) =>
        used.has(y * C + x) ||
        Math.hypot(x - ent.x, y - ent.y) < 3 ||
        mine.rocks.some(
          (r) => Math.abs(r.x - (x + 0.5) * T) < T * 0.8 && Math.abs(r.y - (y + 0.5) * T) < T * 0.8,
        ) ||
        (mine.map.pockets || []).some((p) => Math.hypot(p.x - (x + 0.5) * T, p.y - (y + 0.5) * T) < T);
      const cells = [];
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < C - 1; x++) if (open(x, y) && !sortieProche(x, y)) cells.push([x, y]);
      if (cells.length < 20) {
        mine.relief = { blocks: [] };
        mine.reliefUsed = used;
        return;
      }
      const pick = () => cells[Math.floor(R() * cells.length)];
      // --- lit rocheux : ancien ruisseau à sec qui serpente entre deux points éloignés
      for (let tr = 0; tr < 25; tr++) {
        const a = pick(),
          b = pick();
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 13) continue;
        const prev = new Int32Array(C * H).fill(-1),
          Q = [a[1] * C + a[0]];
        prev[Q[0]] = Q[0];
        let ok = false;
        while (Q.length) {
          const k = Q.shift(),
            i = k % C,
            j = (k / C) | 0;
          if (i === b[0] && j === b[1]) {
            ok = true;
            break;
          }
          for (const [di, dj] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const ni = i + di,
              nj = j + dj,
              nk = nj * C + ni;
            if (!open(ni, nj) || prev[nk] >= 0) continue;
            prev[nk] = k;
            Q.push(nk);
          }
        }
        if (!ok) continue;
        const pts = [];
        let k = b[1] * C + b[0];
        while (true) {
          const i = k % C,
            j = (k / C) | 0;
          pts.push([(i + 0.5) * T + (R() - 0.5) * 7, (j + 0.5) * T + (R() - 0.5) * 7]);
          used.add(k);
          if (k === prev[k]) break;
          k = prev[k];
        }
        if (pts.length < 8) continue;
        {
          const sm = [];
          for (let i = 0; i < pts.length; i += 2) sm.push(pts[i]);
          if (sm.at(-1) !== pts.at(-1)) sm.push(pts.at(-1));
          pts.length = 0;
          const ph = R() * 7;
          sm.forEach(([x, y], i) => {
            const a = sm[Math.max(0, i - 1)],
              b = sm[Math.min(sm.length - 1, i + 1)],
              dx = b[0] - a[0],
              dy = b[1] - a[1],
              l = Math.hypot(dx, dy) || 1,
              o = Math.sin(i * 1.3 + ph) * 7;
            pts.push([x - (dy / l) * o, y + (dx / l) * o]);
          });
        }
        const curve = (w) => {
          c.lineWidth = w;
          c.lineCap = "round";
          c.lineJoin = "round";
          c.beginPath();
          c.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i][0] + pts[i + 1][0]) / 2,
              my = (pts[i][1] + pts[i + 1][1]) / 2;
            c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
          }
          c.lineTo(pts.at(-1)[0], pts.at(-1)[1]);
          c.stroke();
        };
        c.strokeStyle = "rgba(0,0,0,.22)";
        curve(17);
        c.strokeStyle = RC.floor[0];
        curve(13);
        c.strokeStyle = RC.dark;
        c.globalAlpha = 0.35;
        curve(9);
        c.globalAlpha = 1;
        c.strokeStyle = "rgba(0,0,0,.16)";
        curve(6);
        for (let i = 0; i + 1 < pts.length; i++) {
          const [x0, y0] = pts[i],
            [x1, y1] = pts[i + 1];
          for (let q = 0; q < 1; q += 0.2) {
            const x = x0 + (x1 - x0) * q + (R() - 0.5) * 9,
              y = y0 + (y1 - y0) * q + (R() - 0.5) * 7,
              r = 1.2 + R() * 2.4,
              col = RC.rock[Math.floor(R() * 3)];
            iconOval(c, x + 0.5, y + 0.8, r, r * 0.7, "rgba(0,0,0,.3)");
            iconOval(c, x, y, r, r * 0.72, col);
            c.fillStyle = "rgba(255,255,255,.22)";
            c.beginPath();
            c.ellipse(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.25, 0, 0, 7);
            c.fill();
          }
        }
        break;
      }
      // --- corniches : un sol surélevé avec rebord et marches taillées
      let ledges = 0;
      // (pas de corniche dans les pièces à thème : leurs grands blocs plats cassaient l'ambiance, 2.6.256)
      const maxLedges = mine.map.rooms?.some((r) => r.theme) ? 0 : 2;
      for (let tr = 0; tr < 200 && ledges < maxLedges; tr++) {
        const [x, y] = pick();
        let fits = true;
        for (let j = 0; j < 2 && fits; j++)
          for (let i = 0; i < 3; i++)
            if (!open(x + i, y + j) || busy(x + i, y + j)) {
              fits = false;
              break;
            }
        if (!fits) continue;
        let front = 0;
        for (let i = 0; i < 3; i++) if (open(x + i, y + 2)) front++;
        if (front < 3) continue;
        for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) used.add((y + j) * C + x + i);
        const X = x * T + 3,
          Y = y * T + 2,
          w = 3 * T - 6,
          h = 2 * T - 6,
          lip = 10,
          jag = [];
        for (let q = 0; q <= 12; q++) jag.push([X + (w * q) / 12, Y + (R() - 0.5) * 3]);
        for (let q = 1; q <= 5; q++) jag.push([X + w + (R() - 0.5) * 3, Y + (h * q) / 6]);
        for (let q = 12; q >= 0; q--) jag.push([X + (w * q) / 12, Y + h + (R() - 0.5) * 2.5]);
        for (let q = 5; q >= 1; q--) jag.push([X + (R() - 0.5) * 3, Y + (h * q) / 6]);
        c.fillStyle = "rgba(0,0,0,.3)";
        c.beginPath();
        c.ellipse(X + w / 2 + 2, Y + h + lip + 1, w * 0.55, 5, 0, 0, 7);
        c.fill();
        const bottom = jag.slice(13 + 5, 13 + 5 + 13);
        const fc = c.createLinearGradient(0, Y + h, 0, Y + h + lip);
        fc.addColorStop(0, RC.rock[0]);
        fc.addColorStop(1, RC.dark);
        c.fillStyle = fc;
        c.beginPath();
        bottom.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
        for (let i = bottom.length - 1; i >= 0; i--)
          c.lineTo(bottom[i][0], bottom[i][1] + lip + (i % 2 ? 1.5 : -0.5));
        c.closePath();
        c.fill();
        for (let i = 1; i < bottom.length - 1; i += 2)
          adventurerLine(c, "rgba(0,0,0,.35)", 0.8, () => {
            c.moveTo(bottom[i][0], bottom[i][1] + 2);
            c.lineTo(bottom[i][0] + 1, bottom[i][1] + lip - 1);
          });
        iconShape(c, jag, RC.floor[1]);
        c.fillStyle = "rgba(255,240,210,.06)";
        c.beginPath();
        c.ellipse(X + w * 0.45, Y + h * 0.35, w * 0.38, h * 0.25, 0, 0, 7);
        c.fill();
        c.strokeStyle = RC.rock[1];
        c.globalAlpha = 0.7;
        c.lineWidth = 1.1;
        c.beginPath();
        bottom.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
        c.stroke();
        c.globalAlpha = 1;
        for (let k = 0; k < 5; k++) {
          const a = X + 6 + R() * (w - 12),
            b = Y + 4 + R() * (h - 10);
          adventurerLine(c, "rgba(0,0,0,.25)", 0.8, () => {
            c.moveTo(a - 4, b);
            c.lineTo(a, b + 1.5);
            c.lineTo(a + 4, b - 0.5);
          });
        }
        const sx = X + w * (0.3 + R() * 0.4);
        for (let k = 0; k < 3; k++) {
          const yy = Y + h - 1 + k * (lip / 3),
            ww = 13;
          c.fillStyle = k % 2 ? RC.rock[0] : RC.rock[1];
          c.fillRect(sx - ww / 2, yy, ww, lip / 3 - 0.8);
          c.fillStyle = "rgba(0,0,0,.4)";
          c.fillRect(sx - ww / 2, yy + lip / 3 - 0.8, ww, 0.8);
        }
        ledges++;
      }
      // --- crevasses : fissure profonde avec petit pont de planches
      let cracks = 0;
      for (let tr = 0; tr < 200 && cracks < 2; tr++) {
        const [x, y] = pick();
        let fits = true;
        for (let i = -1; i <= 1; i++) if (!open(x + i, y) || busy(x + i, y)) fits = false;
        if (!fits || !open(x, y - 1) || !open(x, y + 1)) continue;
        for (let i = -1; i <= 1; i++) used.add(y * C + x + i);
        const cx = (x + 0.5) * T,
          cy = (y + 0.5) * T,
          L = T * 1.35,
          ang = (R() - 0.5) * 0.5,
          ca = Math.cos(ang),
          sa = Math.sin(ang),
          top = [],
          bot = [];
        for (let q = 0; q <= 12; q++) {
          const u = -L + (2 * L * q) / 12,
            wd = (1 - Math.abs(u / L) ** 1.6) * (3.2 + R() * 1.6);
          top.push([cx + u * ca - -wd * sa, cy + u * sa + -wd * ca]);
          bot.push([cx + u * ca - (wd + 1.5) * sa, cy + u * sa + (wd + 1.5) * ca]);
        }
        iconShape(c, [...top, ...bot.reverse()], "#0e0b09");
        c.strokeStyle = RC.rock[1];
        c.globalAlpha = 0.55;
        c.lineWidth = 0.9;
        c.beginPath();
        top.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
        c.stroke();
        c.globalAlpha = 1;
        c.fillStyle = "rgba(60,40,30,.35)";
        c.beginPath();
        top.slice(2, 11).forEach(([a, b], i) => (i ? c.lineTo(a, b + 2) : c.moveTo(a, b + 2)));
        c.lineTo(cx, cy);
        c.closePath();
        c.fill();
        c.save();
        c.translate(cx + (R() - 0.5) * 8, cy);
        c.rotate(ang);
        c.fillStyle = "rgba(0,0,0,.35)";
        c.fillRect(-6, -8, 13, 17);
        for (let k = 0; k < 4; k++) {
          c.fillStyle = k % 2 ? "#76573c" : "#896749";
          c.fillRect(-6.5, -8 + k * 4.2, 13, 3.4);
          c.fillStyle = "rgba(0,0,0,.3)";
          c.fillRect(-6.5, -8 + k * 4.2 + 3.4, 13, 0.7);
        }
        c.strokeStyle = "#c2a575";
        c.lineWidth = 0.8;
        for (const sd of [-7, 7]) {
          c.beginPath();
          c.moveTo(sd, -10);
          c.lineTo(sd, 10);
          c.stroke();
        }
        c.restore();
        cracks++;
      }
      // --- gros blocs et piliers (dessinés en direct : ils passent devant le mineur, comme les arbres)
      const blocks = [];
      const want = 3 + Math.floor(R() * 3),
        pillars = 1 + Math.floor(R() * 2);
      for (let tr = 0; tr < 300 && blocks.length < want + pillars; tr++) {
        const [x, y] = pick();
        if (
          busy(x, y) ||
          busy(x, y - 2) ||
          busy(x - 1, y - 1) ||
          busy(x + 1, y - 1) ||
          !open(x - 1, y) ||
          !open(x + 1, y) ||
          !open(x, y - 1) ||
          !open(x, y + 1) ||
          busy(x, y - 1)
        )
          continue;
        const pil = blocks.filter((b) => b.pil).length < pillars;
        if (!pil && blocks.length - blocks.filter((b) => b.pil).length >= want) continue;
        if (blocks.some((b) => Math.hypot(b.x - (x + 0.5) * T, b.y - (y + 0.8) * T) < T * 3)) continue;
        used.add(y * C + x);
        blocks.push({
          x: (x + 0.5) * T + (R() - 0.5) * 6,
          y: (y + 0.82) * T,
          w: pil ? 15 + R() * 4 : 26 + R() * 10,
          h: pil ? 50 + R() * 12 : 19 + R() * 9,
          pil,
          seed: R() * 1000,
          fade: 0,
        });
      }
      mine.relief = { blocks };
      mine.reliefUsed = used;
    }
    // Décor de la mine — mine abandonnée, formations, cristaux lumineux, restes d'aventuriers
    function hexToRgb(h) {
      h = h.replace("#", "");
      if (h.length === 3)
        h = h
          .split("")
          .map((v) => v + v)
          .join("");
      const n = parseInt(h.slice(0, 6), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(",");
    }
    function paintMineProps(c, g, R) {
      const T = MT_TILE,
        C = mine.cols,
        H = mine.rows,
        ent = mine.map.ent,
        used = mine.reliefUsed || new Set(),
        RC = mineReliefColors(),
        Z = MINE_ZONES[mine.map.z] || MINE_ZONES[0],
        z = mine.map.z;
      const open = (x, y) => x >= 0 && y >= 0 && x < C && y < H && g[y][x] === 0 && !eauDonjonT(x, y);
      const wall = (x, y) => !(x >= 0 && y >= 0 && x < C && y < H) || g[y][x] === 1;
      const free = (x, y) =>
        open(x, y) &&
        !used.has(y * C + x) &&
        Math.hypot(x - ent.x, y - ent.y) >= 3 &&
        !mine.rocks.some(
          (r) => Math.abs(r.x - (x + 0.5) * T) < T * 0.75 && Math.abs(r.y - (y + 0.5) * T) < T * 0.75,
        ) &&
        !(mine.map.pockets || []).some((p) => Math.hypot(p.x - (x + 0.5) * T, p.y - (y + 0.5) * T) < T);
      const take = (x, y) => used.add(y * C + x);
      const cells = [],
        faces = [],
        corners = [];
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < C - 1; x++) {
          if (sortieProche(x, y)) continue;
          if (open(x, y)) {
            cells.push([x, y]);
            const n =
              (wall(x - 1, y) ? 1 : 0) +
              (wall(x + 1, y) ? 1 : 0) +
              (wall(x, y - 1) ? 1 : 0) +
              (wall(x, y + 1) ? 1 : 0);
            if (wall(x, y - 1) && (wall(x - 1, y) || wall(x + 1, y))) corners.push([x, y, n]);
          } else if (open(x, y + 1)) faces.push([x, y]);
        }
      const pickFrom = (L, ok) => {
        for (let k = 0; k < 60 && L.length; k++) {
          const q = L[Math.floor(R() * L.length)];
          if (!ok || ok(q)) return q;
        }
        return null;
      };
      const shade = (x, y, rx, ry) => iconOval(c, x, y, rx, ry, "rgba(0,0,0,.3)");
      // --- formations : stalactites sous les parois, stalagmites au pied des murs
      for (const [x, y] of faces) {
        if (R() > 0.3) continue;
        const X = x * T,
          edge = y * T + T;
        const n = 1 + Math.floor(R() * 3);
        for (let k = 0; k < n; k++) {
          const px = X + 3 + R() * (T - 6),
            L = 6 + R() * 10,
            w = 2 + R() * 2;
          iconShape(
            c,
            [
              [px - w, edge - 1],
              [px + w, edge - 1],
              [px + 0.3, edge + L],
            ],
            RC.rock[1],
            "rgba(0,0,0,.4)",
          );
          iconShape(
            c,
            [
              [px + 0.3, edge - 1],
              [px + w, edge - 1],
              [px + 0.3, edge + L],
            ],
            RC.rock[0],
          );
          adventurerLine(c, "rgba(255,255,255,.18)", 0.6, () => {
            c.moveTo(px - w * 0.4, edge);
            c.lineTo(px, edge + L * 0.8);
          });
        }
      }
      let sgm = 0;
      for (let k = 0; k < 400 && sgm < 6; k++) {
        const q = pickFrom(cells, ([x, y]) => free(x, y) && wall(x, y - 1));
        if (!q) break;
        const [x, y] = q;
        take(x, y);
        sgm++;
        const bx = (x + 0.5) * T,
          by = y * T + 9;
        const n = 2 + Math.floor(R() * 3);
        for (let i = 0; i < n; i++) {
          const px = bx + (i - (n - 1) / 2) * 5 + (R() - 0.5) * 3,
            h = 6 + R() * 9 * (i === Math.floor(n / 2) ? 1.4 : 1),
            w = 2.4 + R() * 1.6;
          shade(px + 1, by + 1, w + 1, 1.6);
          iconShape(
            c,
            [
              [px - w, by],
              [px - w * 0.5, by - h * 0.5],
              [px, by - h],
              [px + w * 0.6, by - h * 0.45],
              [px + w, by],
            ],
            RC.rock[1],
            "rgba(0,0,0,.35)",
          );
          iconShape(
            c,
            [
              [px, by - h],
              [px + w * 0.6, by - h * 0.45],
              [px + w, by],
              [px + w * 0.15, by],
            ],
            RC.rock[0],
          );
        }
      }
      // racines (galeries proches de la surface) et toiles (dans les coins)
      if (isMainMine() ? mine.floor <= 12 : z === 0 || z === 3)
        for (const [x, y] of faces) {
          if (R() > 0.08) continue;
          const X = x * T,
            edge = y * T + T;
          for (let k = 0; k < 4; k++) {
            const px = X + 3 + R() * (T - 6),
              L = 12 + R() * 14,
              sw = (R() - 0.5) * 8;
            adventurerLine(c, "#3b2d22", 2 - k * 0.35, () => {
              c.moveTo(px, edge - 3);
              c.bezierCurveTo(px + sw, edge + L * 0.3, px - sw, edge + L * 0.6, px + sw * 0.5, edge + L);
            });
            adventurerLine(c, "#69533d", 0.5, () => {
              c.moveTo(px + 0.4, edge - 2);
              c.bezierCurveTo(
                px + sw + 0.4,
                edge + L * 0.3,
                px - sw + 0.4,
                edge + L * 0.5,
                px + sw * 0.5,
                edge + L * 0.8,
              );
            });
          }
        }
      let webs = 0;
      for (const [x, y] of corners) {
        if (webs >= 4 || R() > 0.25 || used.has(y * C + x)) continue;
        webs++;
        const left = wall(x - 1, y),
          cx = left ? x * T : x * T + T,
          cy = y * T + 2,
          d = left ? 1 : -1,
          r = 11 + R() * 6;
        c.strokeStyle = "rgba(225,230,235,.38)";
        c.lineWidth = 0.55;
        for (let a = 0; a <= 4; a++) {
          const an = ((a / 4) * Math.PI) / 2;
          c.beginPath();
          c.moveTo(cx, cy);
          c.lineTo(cx + d * Math.cos(an) * r, cy + Math.sin(an) * r);
          c.stroke();
        }
        for (let ring = 1; ring <= 3; ring++) {
          const rr = (r * ring) / 3.3;
          c.beginPath();
          for (let a = 0; a <= 4; a++) {
            const an = ((a / 4) * Math.PI) / 2,
              px = cx + d * Math.cos(an) * rr,
              py = cy + Math.sin(an) * rr;
            a
              ? c.quadraticCurveTo(
                  cx + d * Math.cos(an - 0.2) * rr * 0.86,
                  cy + Math.sin(an - 0.2) * rr * 0.86,
                  px,
                  py,
                )
              : c.moveTo(px, py);
          }
          c.stroke();
        }
      }
      // --- mine abandonnée : étais, wagonnets, pioches cassées
      for (const [x, y] of faces) {
        if (R() > 0.1) continue;
        const X = x * T,
          Y = y * T,
          broken = R() < 0.35;
        c.fillStyle = "rgba(0,0,0,.35)";
        c.fillRect(X + 4, Y + T + 3, 4, 2);
        const timber=c.createLinearGradient(X+3,0,X+6.4,0);
timber.addColorStop(0,"#493426");timber.addColorStop(.45,"#a17a51");timber.addColorStop(1,"#63452f");
c.fillStyle=timber;
        c.fillRect(X + 3, Y + T * 0.4, 3.4, T * 0.6 + 4);
        if (!broken) c.fillRect(X + T - 6.4, Y + T * 0.4, 3.4, T * 0.6 + 4);
        c.save();
        c.translate(X + T / 2, Y + T * 0.42);
        c.rotate(broken ? 0.35 : 0);
        c.fillStyle = "#a1774f";
        c.fillRect(-T*.42,-1.6,T*.84,3.2);
c.fillStyle="#c29a68";c.fillRect(-T*.40,-1.5,T*.80,.55);
c.fillStyle="#40342a";for(const x of [-T*.34,T*.34]){c.beginPath();c.arc(x,0,.7,0,Math.PI*2);c.fill();}
        c.fillStyle = "rgba(0,0,0,.3)";
        c.fillRect(-T / 2, 1.2, T, 0.8);
        c.restore();
        if (broken) {
          c.save();
          c.translate(X + T - 6, Y + T + 2);
          c.rotate(1.25);
          c.fillStyle = "#573d27";
          c.fillRect(-1.5, -9, 3, 10);
          c.restore();
        }
      }
      const P = mine.map.path || [];
      let carts = 0;
      for (let k = 0; k < 40 && carts < (mine.floor >= 3 ? 2 : 1); k++) {
        if (P.length < 6) break;
        const [x, y] = P[2 + Math.floor(R() * (P.length - 4))];
        const q = [
          [x + 1, y],
          [x - 1, y],
        ].find(([a, b]) => free(a, b));
        if (!q) continue;
        const [qx, qy] = q;
        take(qx, qy);
        carts++;
        const cx = (qx + 0.5) * T,
          cy = (qy + 0.5) * T + 3,
          tip = R() < 0.5;
        mine.solides.push({ x: cx, y: cy, r: 9 }); // (wagonnet solide, 2.6.278)
        if(window.__merLiveArtPreview&&isMainMine()){if(tip)R();merPaintMineCart(c,cx,cy,tip,!tip);if(tip)for(let i=0;i<4;i++){R();R();R();R();}continue;}
        c.save();
        c.translate(cx, cy);
        if (tip) c.rotate(0.28 * (R() < 0.5 ? -1 : 1));
        shade(1, 6, 12, 3);
        for (const dx of [-7, 7]) {
          iconOval(c, dx, 5, 3.2, 3.2, "#2e2c2d", "0", "#8a837a");
        }
        iconShape(
          c,
          [
            [-11, -7],
            [11, -7],
            [8, 4],
            [-8, 4],
          ],
          "#5c4c3f",
          "#2b211a",
        );
        iconShape(
          c,
          [
            [-12, -8.5],
            [12, -8.5],
            [11, -5.5],
            [-11, -5.5],
          ],
          "#887665",
        );
        const metal=c.createLinearGradient(0,-6,0,4);
metal.addColorStop(0,"#8d8273");metal.addColorStop(.35,"#655b50");metal.addColorStop(1,"#332f2c");
c.fillStyle=metal;c.fillRect(-7,-5,14,8);
c.fillStyle="#3d3c3e";
        c.fillRect(-7, -6, 1.2, 10);
        c.fillRect(6, -6, 1.2, 10);
        if (!tip) {
          for (let i = 0; i < 4; i++)
            iconOval(c, -6 + i * 4, -8.5 + (i % 2) * -1.2, 2.4, 1.8, RC.rock[i % 2 ? 1 : 0]);
        }
        c.restore();
        if (tip)
          for (let i = 0; i < 4; i++)
            iconOval(c, cx + 12 + R() * 8, cy + 4 + R() * 5, 1.6 + R(), 1.2 + R() * 0.6, RC.rock[1]);
      }
      for (let k = 0, n = 0; k < 80 && n < 2; k++) {
        const q = pickFrom(cells, ([x, y]) => free(x, y));
        if (!q) break;
        const [x, y] = q;
        take(x, y);
        n++;
        const px = (x + 0.5) * T + (R() - 0.5) * 8,
          py = (y + 0.5) * T + (R() - 0.5) * 6,
          a = R() * 6.28;
        c.save();
        c.translate(px, py);
        c.rotate(a);
        shade(0, 2, 8, 2);
        c.fillStyle = "#76573b";
        c.fillRect(-8, -1, 9, 2.2);
        c.fillStyle = "#573d27";
        c.fillRect(2.5, -1.2, 4, 2.2);
        iconShape(
          c,
          [
            [1, -4],
            [4, -6],
            [8, -5],
            [3, -2.5],
          ],
          "#8d9094",
          "#3d3e40",
        );
        c.restore();
      }
      // --- restes d'aventuriers : squelette, sac, lanterne éteinte (dans un coin tranquille)
      const rem = [],
        remains = mine.floor >= 2 || !isMainMine() ? 1 + (R() < 0.4 ? 1 : 0) : 0;
      for (let k = 0, n = 0; k < 200 && n < remains; k++) {
        const q = pickFrom(corners, ([x, y]) => free(x, y) && Math.hypot(x - ent.x, y - ent.y) > 6);
        if (!q) break;
        const [x, y] = q;
        take(x, y);
        n++;
        const bx = (x + 0.5) * T,
          by = (y + 0.5) * T + 2,
          bone = "#d7cebb",
          bd = "#8e8675";
        rem.push({ x: bx, y: by });
        shade(bx, by + 3, 13, 3.5);
        iconOval(c, bx - 8, by - 2, 3.6, 3.1, bone, 0, bd);
        iconOval(c, bx - 9.2, by - 2.3, 0.9, 0.9, "#3b352e");
        iconOval(c, bx - 7, by - 2.3, 0.9, 0.9, "#3b352e");
        c.fillStyle = bd;
        c.fillRect(bx - 9, by, 3.5, 0.8);
        adventurerLine(c, bone, 1.4, () => {
          c.moveTo(bx - 4.5, by - 1);
          c.lineTo(bx + 4, by);
        });
        for (let i = 0; i < 3; i++)
          adventurerLine(c, bone, 0.9, () => {
            c.moveTo(bx - 2.5 + i * 2.4, by - 0.8);
            c.quadraticCurveTo(bx - 1.5 + i * 2.4, by - 3.5, bx - 0.5 + i * 2.4, by - 3.6);
            c.moveTo(bx - 2.5 + i * 2.4, by - 0.2);
            c.quadraticCurveTo(bx - 1.5 + i * 2.4, by + 2.6, bx - 0.5 + i * 2.4, by + 2.8);
          });
        adventurerLine(c, bone, 1.1, () => {
          c.moveTo(bx + 4, by);
          c.lineTo(bx + 9, by + 3);
          c.moveTo(bx + 4, by);
          c.lineTo(bx + 10, by - 1.5);
          c.moveTo(bx - 3, by - 1);
          c.lineTo(bx - 1, by + 4);
        });
        const sx = bx + (wall(x + 1, y) ? -13 : 12),
          sy = by - 6;
        shade(sx, sy + 5, 5, 1.6);
        iconShape(
          c,
          [
            [sx - 4.5, sy + 5],
            [sx - 5, sy - 1],
            [sx - 2, sy - 4],
            [sx + 2, sy - 4],
            [sx + 5, sy - 1],
            [sx + 4.5, sy + 5],
          ],
          "#866c4d",
          "#3d2f21",
        );
        c.strokeStyle = "#493826";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(sx - 2.2, sy - 3.6);
        c.lineTo(sx + 2.2, sy - 3.6);
        c.stroke();
        iconOval(c, sx, sy + 1, 2, 1.6, "#6b543b");
        const lx = bx + (wall(x + 1, y) ? -6 : 5),
          ly = by + 7;
        c.save();
        c.translate(lx, ly);
        c.rotate(1.35);
        shade(0, 1, 4, 1.4);
        c.fillStyle = "#302c28";
        c.fillRect(-3, -4, 6, 7);
        c.fillStyle = "#504c43";
        c.fillRect(-2, -3, 4, 4.5);
        c.strokeStyle = "#5e5952";
        c.lineWidth = 0.8;
        c.beginPath();
        c.arc(0, -5, 2.2, Math.PI, 0);
        c.stroke();
        c.restore();
      }
      // --- cristaux lumineux : couleur de la zone, ils éclairent la galerie
      const gc = Z.gemC || ["#ab80d0", "#dcc2f4"],
        glow = [],
        want = 4 + Math.floor(R() * 3);
      for (let k = 0; k < 300 && glow.length < want; k++) {
        const q = pickFrom(faces);
        if (!q) break;
        const [x, y] = q;
        if (
          mine.secret &&
          x >= mine.secret.x - 3 &&
          x <= mine.secret.x + 3 &&
          y >= mine.secret.y - 5 &&
          y <= mine.secret.y
        )
          continue;
        const px = x * T + 6 + R() * (T - 12),
          py = y * T + T + 1;
        if (glow.some((o) => Math.hypot(o.x - px, o.y - py) < T * 4.5)) continue;
        if (mine.rocks.some((r) => Math.hypot(r.x - px, r.y - py) < T)) continue;
        drawMineCrystal(c, px, py, 0.62 + R() * 0.35, gc);
        glow.push({ x: px, y: py - 5, ph: R() * 7, rgb: hexToRgb(gc[1]) });
      }
      mine.props = { glow, rem };
    }
    function drawMineReliefBlock(c, b) {
      const RC0 = mineReliefColors(),
        RC = { rock: [RC0.rock[1], "#d6d1c5", RC0.rock[0]] },
        r = mineRandom(Math.floor(b.seed) + 1),
        w = b.w,
        h = b.h;
      c.save();
      c.translate(b.x, b.y);
      c.globalAlpha = 1 - b.fade * 0.55;
      iconOval(c, 2, 1, w * 0.62, 4.5, "rgba(0,0,0,.35)");
      if (b.pil) {
        const prof = [1.35, 1.05, 0.8, 0.62, 0.56, 0.6, 0.74, 0.95, 1.2],
          n = prof.length - 1,
          R2 = [],
          L2 = [];
        for (let q = 0; q <= n; q++) {
          const yy = (-h * q) / n,
            ww = w * 0.5 * prof[q] * (1 + (r() - 0.5) * 0.12);
          R2.push([ww, yy]);
          L2.push([-ww * (1 + (r() - 0.5) * 0.1), yy]);
        }
        iconShape(c, [...R2, ...L2.reverse()], RC.rock[0], "#2c241f");
        iconShape(c, [...R2, ...R2.map(([ww, yy]) => [ww * 0.2, yy]).reverse()], RC.rock[2]);
        iconShape(
          c,
          [
            ...L2.slice(0)
              .reverse()
              .map(([ww, yy]) => [ww * 0.75, yy]),
            ...L2.reverse()
              .map(([ww, yy]) => [ww * 0.35, yy])
              .reverse(),
          ].slice(0),
          "rgba(255,255,255,.12)",
        );
        for (let k = 0; k < 4; k++) {
          const yy = -h * (0.2 + r() * 0.6),
            xx = (r() - 0.5) * w * 0.4;
          adventurerLine(c, "rgba(0,0,0,.35)", 0.8, () => {
            c.moveTo(xx, yy);
            c.lineTo(xx + (r() - 0.5) * 3, yy + 5);
            c.lineTo(xx + (r() - 0.5) * 2, yy + 9);
          });
        }
        for (let k = 0; k < 3; k++) {
          const xx = (r() - 0.5) * w * 0.9;
          iconShape(
            c,
            [
              [xx - 2.2, -h + 1],
              [xx + 2.2, -h + 1],
              [xx, -h + 5 + r() * 5],
            ],
            RC.rock[0],
          );
        }
        iconOval(c, 0, -h, w * 0.6, 2.4, RC.rock[2]);
      } else {
        const n = 9,
          pts = [];
        for (let q = 0; q < n; q++) {
          const a = Math.PI + (q / (n - 1)) * Math.PI,
            rr = 0.82 + r() * 0.28;
          pts.push([Math.cos(a) * w * 0.5 * rr, Math.sin(a) * h * rr * (q === 0 || q === n - 1 ? 0.1 : 1)]);
        }
        iconShape(c, [[-w * 0.5, 2], ...pts, [w * 0.5, 2]], RC.rock[0], "#2c241f");
        iconShape(c, [[0, 2], ...pts.slice(Math.floor(n / 2)), [w * 0.5, 2]], RC.rock[2]);
        iconShape(
          c,
          [pts[2], pts[3], pts[4], [pts[4][0] * 0.6, pts[4][1] * 0.55], [pts[2][0] * 0.7, pts[2][1] * 0.5]],
          RC.rock[1],
        );
        for (let k = 0; k < 3; k++) {
          const a = (r() - 0.5) * w * 0.6,
            bb = -h * (0.25 + r() * 0.5);
          adventurerLine(c, "rgba(0,0,0,.35)", 0.8, () => {
            c.moveTo(a, bb);
            c.lineTo(a + 3, bb + 4);
            c.lineTo(a + 1, bb + 8);
          });
        }
        if (mine.map.z === 0 && r() < 0.6)
          iconOval(c, -w * 0.15, -h * 0.85, w * 0.22, 2.2, "rgba(110,140,90,.55)");
      }
      c.restore();
    }
    function drawMineRelief(c, front) {
      const B = mine.relief?.blocks;
      if (!B) return;
      for (const b of B) {
        if (Math.abs(b.x - cam.x) > W * 0.6 + 30 || Math.abs(b.y - cam.y) > H * 0.65 + 70) continue;
        const isFront = b.y >= foot.y;
        if (isFront !== front) continue;
        const hidden = front && Math.abs(foot.x - b.x) < b.w * 0.5 + 8 && foot.y > b.y - b.h - 6;
        b.fade += ((hidden ? 1 : 0) - b.fade) * 0.2;
        drawMineReliefBlock(c, b);
      }
    }
    // Découvertes — caisses et jarres, salle secrète (1 étage sur 3), mineur égaré
    function placeMineDiscoveries(floor) {
      const T = MT_TILE,
        C = mine.cols,
        H = mine.rows,
        g = mine.map.g,
        ent = mine.map.ent;
      mine.secret = null;
      mine.lost = null;
      mine.trail = [];
      mine.secretUsed = new Set();
      const inRoom=(x,y)=>!merRoomMode()||mine.map.rooms.some(r=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1);
      const openT = (x, y) => x >= 0 && y >= 0 && x < C && y < H && g[y][x] === 0;
      // salle secrète derrière un mur fissuré (pas dans les donjons)
      if (!mine.map.dungeon && floor % REGLAGES.salleSecrete.tousLes === 2) {
        const cand = [];
        for (let y = 4; y < H - 2; y++)
          for (let x = 3; x < C - 3; x++) {
            if (g[y][x] !== 1 || !openT(x, y + 1) || g[y][x - 1] !== 1 || g[y][x + 1] !== 1) continue;
            let ok = true;
            for (let j = y - 3; j <= y - 1 && ok; j++)
              for (let i = x - 2; i <= x + 2; i++)
                if (g[j][i] !== 1) {
                  ok = false;
                  break;
                }
            if (ok && inRoom(x,y+1) && Math.hypot(x - ent.x, y - ent.y) > 6 && !sortieProche(x,y,2)) cand.push([x, y]);
          }
        if (cand.length) {
          const [x, y] = cand[Math.floor(Math.random() * cand.length)];
          for (let j = y - 2; j <= y - 1; j++)
            for (let i = x - 1; i <= x + 1; i++) mine.secretUsed.add(j * C + i);
          g[y][x] = 0;
          mine.secretUsed.add(y * C + x);
          const crack = {
            x: (x + 0.5) * T,
            y: (y + 0.5) * T,
            k: "crack",
            hp: 3,
            max: 3,
            seed: Math.floor(Math.random() * 1e6),
            shk: 0,
            crab: false,
          };
          // la case devant le mur fissuré reste libre
          for (let i = mine.rocks.length - 1; i >= 0; i--) {
            const r = mine.rocks[i];
            if (!r.lad && Math.hypot(r.x - (x + 0.5) * T, r.y - (y + 1.5) * T) < T * 1.3)
              mine.rocks.splice(i, 1);
          }
          mine.rocks.push(crack);
          mine.secret = {
            x,
            y,
            crack,
            open: false,
            chest: { x: (x + 0.5) * T, y: (y - 1.45) * T, done: false },
          };
        }
      }
      // caisses et jarres
      const cells = [];
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < C - 1; x++) {
          if (!openT(x, y) || !inRoom(x,y) || mine.secretUsed.has(y * C + x) || Math.hypot(x - ent.x, y - ent.y) < 4)
            continue;
          const px = (x + 0.5) * T,
            py = (y + 0.5) * T;
          if (mine.rocks.some((r) => Math.hypot(r.x - px, r.y - py) < 30)) continue;
          if (mine.secret && Math.hypot(x - mine.secret.x, y - mine.secret.y) < 3) continue;
          if (eauDonjonT(x, y) || sortieProche(x, y)) continue;
          // (2.6.278 : pas sur un gros objet du décor, ni sur les rails)
          if (
            (mine.solides || []).some(
              (o) => Math.hypot(o.x - px, o.y - py) < o.r + 12 || Math.hypot(o.x - px, o.y - 22 - py) < 20,
            )
          )
            continue;
          if (surRails(x, y)) continue;
          const wallN = (g[y - 1][x] ? 1 : 0) + (g[y][x - 1] ? 1 : 0) + (g[y][x + 1] ? 1 : 0);
          cells.push([x, y, wallN]);
        }
      const CS = REGLAGES.caisses,
        n = CS.nombreMin + Math.floor(Math.random() * (CS.nombreMax - CS.nombreMin + 1)),
        nearWall = cells.filter((q) => q[2] >= 1);
      for (let i = 0; i < n; i++) {
        const L = nearWall.length ? nearWall : cells;
        if (!L.length) break;
        const chosen=L.splice(Math.floor(Math.random()*L.length),1)[0], [x,y]=chosen;
        if(L!==cells){const k=cells.indexOf(chosen);if(k>=0)cells.splice(k,1);}
        const k = mine.cur === "crypte" || Math.random() >= 0.5 ? "jar" : "crate", // (crypte : des urnes, pas de caisses)
          hp = k === "crate" ? 2 : 1;
        mine.rocks.push({
          x: (x + 0.5) * T + (Math.random() - 0.5) * 6,
          y: (y + 0.5) * T + (Math.random() - 0.5) * 4,
          k,
          hp,
          max: hp,
          seed: Math.floor(Math.random() * 1e6),
          shk: 0,
          crab: false,
        });
      }
      // mineur égaré (1 étage sur 4 environ, à partir de l'étage 3, loin de l'entrée)
      if (
        !mine.map.dungeon &&
        floor >= REGLAGES.mineurEgare.etageMin &&
        Math.random() < REGLAGES.mineurEgare.chance
      ) {
        const far = cells.filter(([x, y]) => Math.hypot(x - ent.x, y - ent.y) > 12);
        if (far.length) {
          const [x, y] = far[Math.floor(Math.random() * far.length)];
          mine.lost = {
            x: (x + 0.5) * T,
            y: (y + 0.5) * T,
            a: Math.PI / 2,
            state: "wait",
            t: 0,
            said: 0,
            col: ["#6f8aa6", "#8a6f4e", "#7c6a92"][Math.floor(Math.random() * 3)],
          };
        }
      }
    }
    function giveCrateLoot(rk) {
      const r = Math.random(),
        CS = REGLAGES.caisses;
      if (r < CS.chanceCharbon) gainMineLoot("r:charbon", 1 + (Math.random() < 0.4 ? 1 : 0), rk.x, rk.y);
      else if (r < CS.chanceCharbon + CS.chanceOr) {
        const n = CS.orMin + Math.floor(Math.random() * (CS.orMax - CS.orMin + 1));
        partie.gold += n;
        showGold();
        popText(rk.x, rk.y - 10, "+" + n + " or", "255,215,110");
      } else if (r < CS.chanceCharbon + CS.chanceOr + CS.chanceFer) gainMineLoot("r:fer", 1, rk.x, rk.y);
      else if (mine.php < 100) {
        const h = Math.min(CS.soin, 100 - mine.php);
        mine.php += h;
        popText(rk.x, rk.y - 10, "+" + h + " PV", "120,230,140");
      } else {
        const n = 6;
        partie.gold += n;
        showGold();
        popText(rk.x, rk.y - 10, "+" + n + " or", "255,215,110");
      }
    }
    // Shared secret alcove painter: a compact room, not an obstruction or extra loot.
    function merPaintSecretAlcove(c,X,Y,W,H,kind,finish=true){
      c.save();try{
        c.translate(X,Y);c.scale(W/120,H/100);c.lineJoin=c.lineCap="round";
        const shape=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d));};
        const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d));};
        const p=kind==="crystal"?["#a6c8c8","#527e89","#283e50"]:kind==="root"?["#a8b782","#647750","#354b3c"]:["#c1ac89","#82745c","#49413b"];
        const g=c.createLinearGradient(0,0,0,100);g.addColorStop(0,p[2]);g.addColorStop(.4,p[1]);g.addColorStop(1,p[2]);
        shape("M0 0 H120 V100 H0Z",g);
        const floor=c.createRadialGradient(60,55,2,60,55,56);floor.addColorStop(0,p[0]);floor.addColorStop(1,p[1]);
        shape("M8 28 Q20 10 60 13 Q100 10 112 28 L112 70 Q92 83 76 82 L76 100 H44 V82 Q22 83 8 70Z",floor);
        if(!finish)return;
        shape("M0 0 H120 V17 Q97 22 89 15 Q65 4 42 13 Q20 25 0 17Z",p[2]);
        for(const x of [13,107]){
          shape("M"+(x-10)+" 10 l3 47 17 2 2 -49Z",p[1]);line("M"+(x-6)+" 12 l2 40",p[0],1.2);
          for(let y=21;y<53;y+=10)line("M"+(x-7)+" "+y+" h15",p[2],.8);
        }
        shape("M29 36 Q31 4 60 3 Q89 4 91 36 L79 36 Q75 15 60 15 Q45 15 41 36Z",p[2]);
        line("M34 30 Q38 8 60 8 Q82 8 86 30",p[0],1.5);
        if(kind==="crystal"){for(const x of [20,30,90,100]){const h=12+(x%3)*7;shape("M"+(x-5)+" 62 l-2 -"+h+" l7 -8 7 8 -2 "+h+"Z",p[0]);line("M"+x+" "+(54-h)+" v"+h,p[1],1);}}
        else if(kind==="root"){for(const x of [22,98]){line("M"+x+" 1 q-15 17 1 31 t-1 27","#67553f",4);for(let y=29;y<60;y+=9)shape("M"+x+" "+y+" q-10 -7 -12 2 q8 4 12 -2Z",p[0]);}}
        else{for(const x of [22,98]){shape("M"+(x-5)+" 65 l-2 -11 14 0 -2 11Z","#7f6748");line("M"+(x-7)+" 54 h14",p[0],1.6);}}
        // Decorative inlay below chest. No fake ladder or walkable opening.
        c.globalAlpha=.55;c.strokeStyle=p[2];c.lineWidth=1.2;c.beginPath();c.ellipse(60,60,25,11,0,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(60,60,19,7,0,0,Math.PI*2);c.stroke();
        line("M47 78 L47 98 M73 78 L73 98",p[2],1.1);
      }finally{c.restore();}
    }
    function merSecretKind(floor,x){return ["relic","crystal","root"][(floor+x)%3];}
    window.__merSecretAlcovePreview=merPaintSecretAlcove;
    function openSecretRoom() {
      const S = mine.secret;
      if (!S || S.open) return;
      S.open = true;
      // on creuse la salle, on redessine le décor à part et on ne recopie que la zone de la salle
      {
        const g = mine.map.g,
          T = MT_TILE;
        for (let j = S.y - 2; j <= S.y - 1; j++) for (let i = S.x - 1; i <= S.x + 1; i++) g[j][i] = 0;
        const keep = {
          cache: mine.cache,
          scenery: mine.scenery,
          relief: mine.relief,
          props: mine.props,
          used: mine.reliefUsed,
          zg: mine.zoneGlow,
          fx: mine.themeFx,
        };
        try {
          buildMineCache();
          const nc = mine.cache,
            k = nc.width / (mine.cols * T),
            sx = (S.x - 2) * T * k,
            sy = (S.y - 3) * T * k,
            sw = 5 * T * k,
            sh = 4 * T * k;
          const kc = keep.cache.getContext("2d");
          kc.save();
          kc.setTransform(1, 0, 0, 1, 0, 0);
          kc.drawImage(nc, sx, sy, sw, sh, sx, sy, sw, sh);
          if(merRoomMode()){kc.scale(k,k);kc.beginPath();for(let j=S.y-2;j<=S.y;j++)for(let i=S.x-1;i<=S.x+1;i++)if(g[j]?.[i]===0)kc.rect(i*T,j*T,T,T);kc.clip();merPaintSecretAlcove(kc,(S.x-1)*T,(S.y-2)*T,3*T,3*T,merSecretKind(mine.floor,S.x));}
          kc.restore();
        } catch (e) {
          console.log("secret err", e.message);
        }
        mine.cache = keep.cache;
        mine.scenery = keep.scenery;
        mine.relief = keep.relief;
        mine.props = keep.props;
        mine.reliefUsed = keep.used;
        mine.zoneGlow = keep.zg;
        mine.themeFx = keep.fx;
      }
      popText(S.crack.x, S.crack.y - 18, "Salle secrète !", "255,230,160");
      shake = Math.max(shake, 0.35);
      for (let p = 0; p < 18; p++) {
        const a = Math.random() * 7,
          v = 30 + Math.random() * 90;
        mine.parts.push({
          x: S.crack.x,
          y: S.crack.y - 6,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 30,
          life: 0.7,
          smoke: p % 2 === 0,
          c: "150,140,130",
        });
      }
      if (audioCtx) {
        noise(0.5, 0.18, 300);
        tone(520, 0.2, "triangle", 0.05, 0.15);
        tone(780, 0.25, "triangle", 0.05, 0.3);
      }
    }
    function openSecretChest() {
      const S = mine.secret;
      if (!S || !S.open || S.chest.done) return;
      S.chest.done = true;
      const { x, y } = S.chest,
        z = mine.map.z;
      const SS = REGLAGES.salleSecrete;
      gainMineLoot(
        MINE_ZONES[z].gem,
        SS.gemmesMin + Math.floor(Math.random() * (SS.gemmesMax - SS.gemmesMin + 1)),
        x,
        y,
      );
      setTimeout(() => gainMineLoot("r:fer", SS.fer, x, y - 14), 250);
      const n = SS.orBase + mine.floor * SS.orParEtage;
      partie.gold += n;
      showGold();
      setTimeout(() => popText(x, y - 34, "+" + n + " or", "255,215,110"), 500);
      if (Math.random() < SS.chanceFossile) setTimeout(() => findFossil(x, y), 800);
      victory("COFFRE SECRET", "Le trésor d’un ancien mineur");
    }
    function updateLostMiner(dt) {
      const L = mine.lost;
      if (!L || L.state === "gone") return;
      L.t += dt;
      const last = mine.trail.at(-1);
      if (!last || Math.hypot(last[0] - foot.x, last[1] - foot.y) > 7) {
        mine.trail.push([foot.x, foot.y]);
        if (mine.trail.length > 400) mine.trail.shift();
      }
      const d = Math.hypot(foot.x - L.x, foot.y - L.y);
      if (L.state === "wait") {
        if (d < 34) {
          L.state = "follow";
          mine.trail = [[foot.x, foot.y]];
          popText(L.x, L.y - 26, "Merci ! Ramène-moi à l’échelle", "255,235,190");
          if (audioCtx) tone(660, 0.12, "triangle", 0.05);
        }
        return;
      }
      if (L.state === "saved") {
        L.fade = (L.fade || 0) + dt;
        L.y -= dt * 14;
        if (L.fade > 1.2) L.state = "gone";
        return;
      }
      // il suit les traces du mineur, quelques pas derrière
      const keep = 4;
      if (mine.trail.length > keep && d > 20) {
        const tg = mine.trail[0],
          dx = tg[0] - L.x,
          dy = tg[1] - L.y,
          dd = Math.hypot(dx, dy),
          sp = Math.min(130, 60 + d * 0.8);
        if (dd < 4) mine.trail.shift();
        else {
          L.x += (dx / dd) * Math.min(dd, sp * dt);
          L.y += (dy / dd) * Math.min(dd, sp * dt);
          L.a = Math.atan2(dy, dx);
          L.walk = (L.walk || 0) + dt * 9;
        }
      } else if (d <= 20) mine.trail.length = Math.min(mine.trail.length, 1);
      if (
        Math.hypot(L.x - mine.up.x, L.y - mine.up.y) < 60 ||
        (Math.hypot(foot.x - mine.up.x, foot.y - mine.up.y) < 44 && d < 110)
      ) {
        L.state = "saved";
        const n = REGLAGES.mineurEgare.orBase + mine.floor * REGLAGES.mineurEgare.orParEtage;
        partie.gold += n;
        showGold();
        gainMineLoot("r:lingot", 1, L.x, L.y - 6);
        popText(L.x, L.y - 34, "+" + n + " or", "255,215,110");
        victory("MINEUR SAUVÉ", "Il te remercie : " + n + " or et un lingot");
        if (audioCtx) {
          tone(660, 0.15, "triangle", 0.06);
          tone(990, 0.2, "triangle", 0.05, 0.12);
        }
        saveGame();
      }
    }
    function drawLostMiner(c) {
      const L = mine.lost;
      if (!L || L.state === "gone") return;
      c.save();
      if (L.state === "saved") c.globalAlpha = Math.max(0, 1 - L.fade / 1.2);
      const bob = L.state === "follow" && L.walk ? Math.abs(Math.sin(L.walk)) * 1.2 : 0;
      c.save();
      c.translate(L.x, L.y - bob);
      c.scale(1.45, 1.45);
      drawPerson(0, 0, L.a, L.col, "#c9a24a");
      c.fillStyle = "#2e2a26";
      c.fillRect(-1.5, -19, 3, 2);
      c.restore();
      c.restore();
      if (L.state === "wait" && Math.hypot(foot.x - L.x, foot.y - L.y) < 170) {
        const k = 0.6 + 0.4 * Math.sin(gameTime * 4);
        c.save();
        c.globalAlpha = k;
        c.fillStyle = "#ffe2a0";
        c.font = "bold 13px system-ui";
        c.textAlign = "center";
        c.fillText("?", L.x, L.y - 34);
        c.restore();
        if (Math.hypot(foot.x - L.x, foot.y - L.y) < 90)
          speech(L.x, L.y - 36, "À l’aide, je suis perdu !", 1);
      }
    }

    function drawMineProp(c, rk) {
      const sh = rk.shk > 0 ? (Math.random() - 0.5) * 2.4 : 0,
        R = mineRandom(rk.seed);
      c.save();
      c.translate(rk.x + sh, rk.y);
      if (rk.k === "crate") {
        iconOval(c, 1, 6, 10, 3.5, "rgba(0,0,0,.35)");
        iconShape(
          c,
          [
            [-9, -9],
            [9, -9],
            [9, 6],
            [-9, 6],
          ],
          "#8a6038",
          "#3a2414",
        );
        c.fillStyle = "#a47447";
        c.fillRect(-9, -9, 18, 3);
        c.fillStyle = "#6e4a2a";
        for (const y of [-3.5, 1.5]) c.fillRect(-8.5, y, 17, 0.8);
        adventurerLine(c, "#5a3a20", 2, () => {
          c.moveTo(-8, 5);
          c.lineTo(8, -8);
        });
        c.fillStyle = "#3a3a3e";
        for (const [x, y] of [
          [-7.5, -7.5],
          [7.5, -7.5],
          [-7.5, 4.5],
          [7.5, 4.5],
        ])
          c.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        if (rk.hp < rk.max)
          adventurerLine(c, "#2a1a0e", 0.9, () => {
            c.moveTo(-3, -9);
            c.lineTo(-1, -3);
            c.lineTo(-4, 1);
          });
      } else if (rk.k === "jar") {
        iconOval(c, 1, 6, 8, 3, "rgba(0,0,0,.35)");
        c.fillStyle = "#a8603e";
        c.beginPath();
        c.moveTo(-3.2, -10);
        c.lineTo(3.2, -10);
        c.quadraticCurveTo(3, -7, 6.5, -3);
        c.quadraticCurveTo(9, 3, 4, 6);
        c.lineTo(-4, 6);
        c.quadraticCurveTo(-9, 3, -6.5, -3);
        c.quadraticCurveTo(-3, -7, -3.2, -10);
        c.closePath();
        c.fill();
        c.strokeStyle = "#4a2a1a";
        c.lineWidth = 0.8;
        c.stroke();
        iconOval(c, 0, -10, 3.8, 1.4, "#7a4228", "#4a2a1a");
        iconOval(c, 0, -10, 2.4, 0.8, "#2a160e");
        adventurerLine(c, "#d9a070", 1, () => {
          c.moveTo(-6, -1);
          c.quadraticCurveTo(0, 1.5, 6, -1);
        });
        c.fillStyle = "rgba(255,230,200,.25)";
        c.beginPath();
        c.ellipse(-3, -3, 1.5, 3, 0.3, 0, 7);
        c.fill();
      } else if (rk.k === "crack") {
        const T = MT_TILE,
          RC = mineReliefColors();
        c.fillStyle = RC.dark;
        c.fillRect(-T / 2, -T / 2, T, T);
        const fg = c.createLinearGradient(0, -T * 0.1, 0, T / 2);
        fg.addColorStop(0, RC.rock[1]);
        fg.addColorStop(0.25, RC.rock[0]);
        fg.addColorStop(1, RC.dark);
        c.fillStyle = fg;
        c.fillRect(-T / 2, -T * 0.1, T, T * 0.6);
        const k = 1 - rk.hp / rk.max,
          top = -T * 0.1;
        c.strokeStyle = RC.rock[1];
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-T / 2, top);
        c.lineTo(T / 2, top);
        c.stroke();
        const bot = T / 2 - 1,
          cp = [
            [0, top],
            [2.5, top + 3.5],
            [-1.5, top + 7],
            [2, top + 10.5],
            [-1, top + 14],
            [1, bot],
          ],
          wd = (i) => (i === 0 ? 0.4 : 1) * (2.2 + k * 1.8) * (1 - i * 0.08);
        c.fillStyle = "#050404";
        c.beginPath();
        cp.forEach(([x, y], i) => (i ? c.lineTo(x + wd(i), y) : c.moveTo(x + wd(i), y)));
        for (let i = cp.length - 1; i >= 0; i--) c.lineTo(cp[i][0] - wd(i), cp[i][1]);
        c.closePath();
        c.fill();
        adventurerLine(c, "rgba(255,236,200,.5)", 0.8, () => {
          cp.forEach(([x, y], i) => (i ? c.lineTo(x + wd(i) + 0.7, y) : c.moveTo(x + wd(i) + 0.7, y)));
        });
        adventurerLine(c, "rgba(0,0,0,.55)", 0.7, () => {
          c.moveTo(cp[1][0] + 2, cp[1][1]);
          c.lineTo(cp[1][0] + 7, cp[1][1] - 2);
          c.moveTo(cp[3][0] + 2, cp[3][1]);
          c.lineTo(cp[3][0] + 7, cp[3][1] + 2);
          c.moveTo(cp[2][0] - 2, cp[2][1]);
          c.lineTo(cp[2][0] - 7, cp[2][1] + 1.5);
          c.moveTo(cp[4][0] - 2, cp[4][1]);
          c.lineTo(cp[4][0] - 6, cp[4][1] + 3);
        });
        for (const [x, y, r] of [
          [-7, T / 2 + 1, 2.2],
          [5, T / 2 + 2, 1.8],
          [-2, T / 2 + 3, 1.4],
          [8, T / 2, 1.2],
        ])
          iconOval(c, x, y, r, r * 0.7, RC.rock[1], 0, "rgba(0,0,0,.4)");
        if (Math.hypot(foot.x - rk.x, foot.y - rk.y) < 170 && Math.random() < 0.05)
          mine.parts.push({
            x: rk.x + (Math.random() - 0.5) * 8,
            y: rk.y - 2,
            vx: (Math.random() - 0.5) * 6,
            vy: 16 + Math.random() * 10,
            life: 0.8,
            c: "190,180,165",
          });
      }
      c.restore();
    }
    // Surprises — créature d'élite, éboulement, nid à vider
    function placeMineSurprises(floor) {
      const T = MT_TILE,
        C = mine.cols,
        H = mine.rows,
        g = mine.map.g,
        ent = mine.map.ent;
      mine.nest = null;
      mine.quakes = [];
      mine.quakeT =
        REGLAGES.eboulement.intervalleMin +
        Math.random() * (REGLAGES.eboulement.intervalleMax - REGLAGES.eboulement.intervalleMin);
      if (mine.map.dungeon) return;
      // nid à vider (étages 7, 10, 13…)
      if (
        floor >= REGLAGES.nid.etageMin &&
        floor % REGLAGES.nid.tousLes === REGLAGES.nid.etageMin % REGLAGES.nid.tousLes
      ) {
        let best = null;
        for (let tr = 0; tr < 300; tr++) {
          const x = 2 + Math.floor(Math.random() * (C - 4)),
            y = 2 + Math.floor(Math.random() * (H - 4));
          if (g[y][x] || Math.hypot(x - ent.x, y - ent.y) < 11) continue;
          if (mine.secretUsed?.has(y * C + x)) continue;
          let n = 0;
          for (let j = -3; j <= 3; j++)
            for (let i = -3; i <= 3; i++) {
              if (Math.hypot(i, j) <= 3 && g[y + j]?.[x + i] === 0) n++;
            }
          const px = (x + 0.5) * T,
            py = (y + 0.5) * T;
          if (mine.rocks.some((r) => Math.hypot(r.x - px, r.y - py) < 24)) continue;
          if (n >= 20 && (!best || n > best.n)) best = { x, y, n, px, py };
        }
        if (best) {
          const ML = mineCreatureKindsForFloor(floor),
            k = ML[Math.floor(Math.random() * ML.length)],
            nm =
              REGLAGES.nid.creaturesMin +
              Math.floor(Math.random() * (REGLAGES.nid.creaturesMax - REGLAGES.nid.creaturesMin + 1)),
            z = mine.map.z,
            sc =
              mine.cur && mine.cur !== "home"
                ? 1 + (floor - 1) * 0.05
                : 1 + (floor - 1 - z * 10) * 0.06 + z * 0.3;
          const spots = [];
          for (let j = -3; j <= 3; j++)
            for (let i = -3; i <= 3; i++) {
              const d = Math.hypot(i, j);
              if (d < 1.2 || d > 2.9 || g[best.y + j]?.[best.x + i] !== 0) continue;
              spots.push([(best.x + i + 0.5) * T, (best.y + j + 0.5) * T]);
            }
          for (let q = 0; q < nm && spots.length; q++) {
            const [x, y] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0],
              kk = Math.random() < 0.75 ? k : ML[Math.floor(Math.random() * ML.length)],
              D = MINE_CREATURES[kk];
            if (D.hide) continue;
            mine.mons.push({
              k: kk,
              x,
              y,
              hp: Math.round(D.hp * sc),
              max: Math.round(D.hp * sc),
              dmg: Math.round(D.dmg * sc),
              a: Math.random() * 7,
              t: Math.random() * 5,
              flash: 0,
              cd: 0.5,
              awake: false,
              ph: Math.random() * 7,
              nest: true,
            });
          }
          mine.nest = { x: best.px, y: best.py, open: false, done: false };
        }
      }
      // créature d'élite (une par étage dès le 6)
      if (floor >= REGLAGES.elite.etageMin) {
        const pool = mine.mons.filter(
          (m) => !MINE_CREATURES[m.k].boss && !MINE_CREATURES[m.k].peaceful && !m.nest,
        );
        if (pool.length) {
          const m = pool[Math.floor(Math.random() * pool.length)];
          m.elite = true;
          m.hp = m.max = Math.round(m.max * REGLAGES.elite.pv);
          m.dmg = Math.round(m.dmg * REGLAGES.elite.degats);
        }
      }
    }
    function beginEliteDraw(c, m) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.35 + 0.15 * Math.sin(gameTime * 4 + m.ph);
      c.drawImage(softDot("255,200,90"), m.x - 34, m.y - 40, 68, 68);
      c.restore();
      c.save();
      c.translate(m.x, m.y);
      c.scale(1.3, 1.3);
      c.translate(-m.x, -m.y);
    }
    function updateMineSurprises(dt) {
      // nid
      const N = mine.nest;
      if (N && !N.open && !mine.mons.some((m) => m.nest)) {
        N.open = true;
        popText(N.x, N.y - 24, "Nid vidé ! Le coffre s’ouvre", "255,230,160");
        if (audioCtx) {
          tone(520, 0.15, "triangle", 0.05);
          tone(780, 0.2, "triangle", 0.05, 0.12);
        }
      }
      // éboulement (dès l'étage 4, environ toutes les 45 s)
      if (mine.floor >= REGLAGES.eboulement.etageMin && !mine.map.dungeon) {
        mine.quakeT -= dt;
        if (mine.quakeT <= 0) {
          mine.quakeT =
            REGLAGES.eboulement.intervalleMin +
            Math.random() * (REGLAGES.eboulement.intervalleMax - REGLAGES.eboulement.intervalleMin);
          for (let tr = 0; tr < 20; tr++) {
            const a = Math.random() * 7,
              r = Math.random() * 40,
              x = foot.x + Math.cos(a) * r,
              y = foot.y + Math.sin(a) * r;
            if (isMineWall(x, y)) continue;
            mine.quakes.push({ x, y, r: REGLAGES.eboulement.rayon, t: 0, dur: REGLAGES.eboulement.alerte });
            shake = Math.max(shake, 0.5);
            popText(foot.x, foot.y - 34, "Ça tremble !", "255,200,140");
            if (audioCtx) noise(1.2, 0.12, 120);
            break;
          }
        }
      }
      for (let i = mine.quakes.length - 1; i >= 0; i--) {
        const q = mine.quakes[i];
        q.t += dt;
        shake = Math.max(shake, 0.12);
        if (Math.random() < dt * 30)
          mine.parts.push({
            x: q.x + (Math.random() - 0.5) * q.r * 2,
            y: q.y - 60 - Math.random() * 40,
            vx: (Math.random() - 0.5) * 10,
            vy: 120 + Math.random() * 80,
            life: 0.45,
            c: "170,160,150",
          });
        if (q.t >= q.dur) {
          mine.quakes.splice(i, 1);
          shake = Math.max(shake, 0.45);
          if (audioCtx) noise(0.4, 0.2, 200);
          for (let p = 0; p < 20; p++) {
            const a = Math.random() * 7,
              v = 30 + Math.random() * 90;
            mine.parts.push({
              x: q.x,
              y: q.y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v * 0.5,
              life: 0.6,
              smoke: p % 3 === 0,
              c: p % 2 ? "150,140,130" : "110,100,92",
            });
          }
          if (Math.hypot(foot.x - q.x, foot.y - q.y) < q.r) {
            const dq = REGLAGES.eboulement.degats;
            mine.php -= dq;
            mine.hurtT = 0.8;
            popText(foot.x, foot.y - 26, "-" + dq, "255,110,90");
            if (mine.php <= 0) {
              mineExit(true);
              return;
            }
          }
          for (let j = mine.mons.length - 1; j >= 0; j--) {
            const m = mine.mons[j];
            if (Math.hypot(m.x - q.x, m.y - q.y) < q.r && !MINE_CREATURES[m.k].boss && !m.under) {
              m.hp -= 6;
              m.flash = 0.15;
              if (m.hp <= 0) defeatMineEnemy(m, j);
            }
          }
          for (let k = 0; k < 2 + Math.floor(Math.random() * 2); k++) {
            const a = Math.random() * 7,
              r = 8 + Math.random() * q.r * 0.6,
              x = q.x + Math.cos(a) * r,
              y = q.y + Math.sin(a) * r;
            if (
              isMineWall(x, y) || !merRoomAllows(x,y) ||
              mine.rocks.some((o) => Math.hypot(o.x - x, o.y - y) < 18) ||
              Math.hypot(foot.x - x, foot.y - y) < 16
            )
              continue;
            mine.rocks.push({
              x,
              y,
              k: "stone",
              hp: 1,
              max: 1,
              yield: 1,
              seed: Math.floor(Math.random() * 1e6),
              shk: 0.3,
              crab: false,
              small: true,
            });
          }
        }
      }
    }
    function drawMineSurprises(c) {
      for (const q of mine.quakes || []) {
        const k = q.t / q.dur;
        c.save();
        c.fillStyle = `rgba(220,60,40,${0.12 + 0.18 * k})`;
        c.beginPath();
        c.ellipse(q.x, q.y, q.r, q.r * 0.6, 0, 0, 7);
        c.fill();
        c.strokeStyle = `rgba(255,90,60,${0.5 + 0.4 * Math.sin(gameTime * 16)})`;
        c.lineWidth = 1.6;
        c.setLineDash([5, 4]);
        c.beginPath();
        c.ellipse(q.x, q.y, q.r, q.r * 0.6, 0, 0, 7);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = `rgba(255,120,80,${0.25 + 0.3 * k})`;
        c.beginPath();
        c.ellipse(q.x, q.y, q.r * k, q.r * 0.6 * k, 0, 0, 7);
        c.fill();
        c.restore();
      }
      const N = mine.nest;
      if (N && !N.done) {
        c.save();
        c.globalAlpha = 0.55;
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * 6.28,
            r = 17;
          adventurerLine(c, "#6b5a3a", 1.4, () => {
            c.moveTo(N.x + Math.cos(a) * r, N.y + Math.sin(a) * r * 0.6 + 6);
            c.lineTo(N.x + Math.cos(a + 0.5) * (r + 5), N.y + Math.sin(a + 0.5) * (r + 5) * 0.6 + 6);
          });
        }
        c.restore();
        if (N.open) {
          c.save();
          c.translate(N.x, N.y);
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 0.45 + 0.15 * Math.sin(gameTime * 3);
          c.drawImage(softDot("255,220,120"), -28, -28, 56, 56);
          c.restore();
        }
        drawChestIcon(c, N.x, N.y, 1.05, 4);
        if (!N.open) {
          c.strokeStyle = "#8a8f96";
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(N.x - 11, N.y - 9);
          c.lineTo(N.x + 11, N.y + 5);
          c.moveTo(N.x + 11, N.y - 9);
          c.lineTo(N.x - 11, N.y + 5);
          c.stroke();
          iconShape(
            c,
            [
              [N.x - 3, N.y - 3],
              [N.x + 3, N.y - 3],
              [N.x + 3, N.y + 3],
              [N.x - 3, N.y + 3],
            ],
            "#c9a24a",
            "#5a4320",
          );
          if (Math.hypot(foot.x - N.x, foot.y - N.y) < 120)
            speech(N.x, N.y - 22, "Vide le nid pour ouvrir le coffre", 0.9);
        }
      }
    }
    function openNestChest() {
      const N = mine.nest;
      if (!N || !N.open || N.done) return;
      N.done = true;
      const NR = REGLAGES.nid,
        n = NR.orBase + mine.floor * NR.orParEtage;
      partie.gold += n;
      showGold();
      popText(N.x, N.y - 30, "+" + n + " or", "255,215,110");
      gainMineLoot("r:fer", NR.fer, N.x, N.y - 10);
      setTimeout(() => gainMineLoot("r:potfr", NR.potions, N.x, N.y - 20), 300);
      victory("NID VIDÉ", "Le coffre du nid est à toi");
    }
    // Profondeur — base des parois qui passe devant le mineur, premier plan flou en parallaxe
    function drawMineWallLips(c) {
      const T = MT_TILE,
        g = mine.map.g,
        x0 = Math.max(0, Math.floor((cam.x - W / 2) / T) - 1),
        x1 = Math.min(mine.cols - 1, Math.ceil((cam.x + W / 2) / T) + 1),
        y0 = Math.max(0, Math.floor((cam.y - H * 0.55) / T) - 1),
        y1 = Math.min(mine.rows - 2, Math.ceil((cam.y + H * 0.45) / T) + 1);
      const RC = mineReliefColors();
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          if (g[y][x] !== 1 || g[y + 1][x] !== 0) continue;
          const X = x * T,
            E = (y + 1) * T,
            near = Math.abs(foot.x - (X + T / 2)) < T * 0.9 && foot.y > E - 2 && foot.y < E + T * 0.9;
          c.globalAlpha = near ? 0.55 : 1;
          const lg = c.createLinearGradient(0, E - T * 0.35, 0, E + 5);
          lg.addColorStop(0, "rgba(0,0,0,0)");
          lg.addColorStop(0.6, RC.dark + "aa");
          lg.addColorStop(1, RC.dark + "00");
          c.fillStyle = lg;
          c.beginPath();
          c.moveTo(X, E - T * 0.35);
          c.lineTo(X + T, E - T * 0.35);
          for (let k = 4; k >= 0; k--) {
            const xx = X + (T * k) / 4,
              j = hash(x * 5 + k, y) * 3;
            c.quadraticCurveTo(xx+T/8,E+1+j*.6,xx,E+2+j);
          }
          c.closePath();
          c.fill();
        }
      c.globalAlpha = 1;
    }
    function buildMineForeground() {
      const R = mineRandom(mine.floor * 977 + (mine.cur ? mine.cur.length * 31 : 5)),
        RC = mineReliefColors(),
        lo = 0.65;
      const mk = (w, h) => {
        const cv = document.createElement("canvas");
        cv.width = Math.ceil(w * lo);
        cv.height = Math.ceil(h * lo);
        const c = cv.getContext("2d");
        c.scale(lo, lo);
        return [cv, c];
      };
      const wild=!!window.__merLiveArtPreview&&isMainMine(),col=wild?"#233530":"#0b0807";
      // bande du haut : stalactites
      const [top, ct] = mk(420, 110);
      ct.fillStyle = col;
      ct.fillRect(0, 0, 420, 8);
      for (let x = -10; x < 430; x += 8 + R() * 16) {
        const w = 6 + R() * 12,
          h = 8 + R() * (R() < 0.22 ? 62 : 22);
        ct.beginPath();
        ct.moveTo(x - w, 0);
        ct.bezierCurveTo(x-w*.75,h*.25,x-w*.18,h*.98,x,h);
        ct.bezierCurveTo(x+w*.22,h*.96,x+w*.35,h*.23,x+w,0);
        ct.closePath();
        ct.fill();
      }
      // côtés : roche
      const [side, cs] = mk(26, 420);
      cs.fillStyle = col;
      cs.beginPath();
      cs.moveTo(0, 0);
      for (let y = 0; y <= 420; y += 14) {
        cs.lineTo(4 + R() * 10 + (R() < 0.15 ? 8 : 0), y);
      }
      cs.lineTo(0, 420);
      cs.closePath();
      cs.fill();
      // coins bas : blocs
      const [bot, cb] = mk(420, 40);
      cb.fillStyle = col;
      for (let x = 0; x < 420; x += 40 + R() * 70) {
        const w = 16 + R() * 22,
          h = 10 + R() * 18;
        cb.beginPath();
        cb.ellipse(x, 40, w, h, 0, Math.PI, 0);
        cb.fill();
      }
      if(wild){
        // Decorative roots in the existing bounded foreground atlas; no new per-frame canvases.
        ct.lineCap="round";
        for(let x=22;x<420;x+=59){const len=16+9*Math.sin(x*.31);ct.beginPath();ct.moveTo(x,1);ct.bezierCurveTo(x-3,9,x+5,len*.7,x+2,len);ct.strokeStyle="#47523b";ct.lineWidth=2;ct.stroke();ct.strokeStyle="#70815a";ct.lineWidth=.55;ct.stroke();}
      }
      mine.fg = { top, side, bot };
    }
    function drawMineForeground(c) {
      if (!mine.fg) buildMineForeground();
      const F = mine.fg,
        par = 1.45;
      c.save();
      c.imageSmoothingEnabled = true;
      const framed=merRoomMode(),fx=foot.x+(mine.ox||0),fy=foot.y+(mine.oy||0),fade=(d,limit)=>Math.max(.22,Math.min(1,d/limit));
      c.globalAlpha = framed?.58*fade(fy,105):window.__merLiveArtPreview&&isMainMine() ? .58 : .92;
      const tw = 420,
        ox = -(((cam.x * par) % tw) + tw) % tw;
      for (let x = ox; x < W; x += tw) c.drawImage(F.top, x, -4 + Math.sin(cam.y * 0.004) * 3, tw, 110);
      const sh = 420,
        oy = -(((cam.y * par) % sh) + sh) % sh;
      for (let y = oy; y < H; y += sh) {
        if(framed)c.globalAlpha=.58*fade(fx,45);
        c.drawImage(F.side, -3, y, 26, sh);
        if(framed)c.globalAlpha=.58*fade(W-fx,45);
        c.save();
        c.translate(W + 3, 0);
        c.scale(-1, 1);
        c.drawImage(F.side, 0, y + 137, 26, sh);
        c.drawImage(F.side, 0, y + 137 - sh, 26, sh);
        c.restore();
      }
      const bx = -(((cam.x * par * 1.1) % tw) + tw) % tw;
      c.globalAlpha = framed?.54*fade(H-fy,45):window.__merLiveArtPreview&&isMainMine() ? .54 : .85;
      for (let x = bx; x < W; x += tw) c.drawImage(F.bot, x, H - 30, tw, 40);
      c.restore();
    }
    // Lumière vivante (flamme qui vacille, ombres portées, bords sombres) et particules (poussière, gouttes, brume)
    function lanternFlicker() {
      return (
        1 +
        0.028 * Math.sin(gameTime * 7.3) +
        0.018 * Math.sin(gameTime * 13.1 + 1.7) +
        0.012 * Math.sin(gameTime * 2.1)
      );
    }
    function drawMineCastShadows(c) {
 if(isMainMine() && mine.floor===1)return;
      const fx = foot.x,
        fy = foot.y - 6,
        RANGE = 170;
      const cast = (x, y, r, h) => {
        const dx = x - fx,
          dy = y - fy,
          d = Math.hypot(dx, dy);
        if (d < 8 || d > RANGE) return;
        const ux = dx / d,
          uy = dy / d,
          nx = -uy,
          ny = ux,
          L = (h || 14) * (2.4 + d / 28),
          a = 0.75 * Math.min(1, 1.4 * (1 - d / RANGE));
        const g = c.createLinearGradient(x + ux * r * 0.6, y + uy * r * 0.6, x + ux * L, y + uy * L);
        g.addColorStop(0, `rgba(0,0,0,${a})`);
        g.addColorStop(0.5, `rgba(0,0,0,${a * 0.55})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x + nx * r, y + ny * r * 0.7);
        c.lineTo(x + nx * r * 1.5 + ux * L, y + ny * r * 1.05 + uy * L);
        c.lineTo(x - nx * r * 1.5 + ux * L, y - ny * r * 1.05 + uy * L);
        c.lineTo(x - nx * r, y - ny * r * 0.7);
        c.closePath();
        c.fill();
      };
      for (const rk of mine.rocks) {
        if (rk.k === "crack") continue;
        cast(rk.x, rk.y + 3, rk.k === "crate" ? 9 : 8, rk.k === "jar" ? 12 : 10);
      }
      for (const b of mine.relief?.blocks || []) cast(b.x, b.y - 2, b.w * 0.45, b.h * 0.7);
      for (const m of mine.mons)
        if ((m.awake || m.nest) && !m.under && !MINE_CREATURES[m.k].fly)
          cast(m.x, m.y + 3, MINE_CREATURES[m.k].r * 0.7, 10);
    }
    function updateMineAir(dt) {
      const A = mine.air2 || (mine.air2 = { motes: [], drops: [], splash: [], mist: [], dropT: 0 });
      // poussière dans le halo de la lanterne
      while (A.motes.length < 40) {
        const a = Math.random() * 7,
          r = Math.sqrt(Math.random()) * 120;
        A.motes.push({
          x: foot.x + Math.cos(a) * r,
          y: foot.y + Math.sin(a) * r,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 4,
          ph: Math.random() * 7,
          s: 0.9 + Math.random() * 1.3,
        });
      }
      for (const m of A.motes) {
        m.x += (m.vx + Math.sin(gameTime * 0.7 + m.ph) * 3) * dt;
        m.y += (m.vy + Math.cos(gameTime * 0.5 + m.ph) * 2) * dt;
        if (Math.hypot(m.x - foot.x, m.y - foot.y) > 140) {
          const a = Math.random() * 7,
            r = 40 + Math.random() * 90;
          m.x = foot.x + Math.cos(a) * r;
          m.y = foot.y + Math.sin(a) * r;
        }
      }
      // gouttes qui tombent du plafond (pas dans les zones de lave)
      const dz = mineZoneAmbience().drops;
      A.dropT -= dt;
      if (dz > 0 && A.dropT <= 0) {
        A.dropT = (0.35 + Math.random() * 0.6) / dz;
        const pools = [...(mine.scenery?.pools || []), ...(mine.map.pools || [])].filter(
          (p) => Math.abs(p.x - cam.x) < W * 0.55 && Math.abs(p.y - cam.y) < H * 0.5,
        );
        let x,
          y,
          pool = null;
        if (pools.length && Math.random() < 0.6) {
          pool = pools[Math.floor(Math.random() * pools.length)];
          x = pool.x + (Math.random() - 0.5) * (pool.r || 10) * 0.8;
          y = pool.y + (Math.random() - 0.5) * 3;
        } else {
          x = cam.x + (Math.random() - 0.5) * W;
          y = cam.y + (Math.random() - 0.5) * H * 0.9;
        }
        if (!isMineWall(x, y)) A.drops.push({ x, y, h: 70 + Math.random() * 40, v: 0, pool: !!pool });
      }
      for (let i = A.drops.length - 1; i >= 0; i--) {
        const d = A.drops[i];
        d.v += 520 * dt;
        d.h -= d.v * dt;
        if (d.h <= 0) {
          A.drops.splice(i, 1);
          A.splash.push({ x: d.x, y: d.y, t: 0, pool: d.pool });
          const dd = Math.hypot(d.x - foot.x, d.y - foot.y);
          if (ambience && audioCtx && dd < 150 && Math.random() < 0.6) {
            const f = (d.pool ? 1700 : 2300) + Math.random() * 500,
              v = 0.02 * (1 - dd / 150);
            ambTone(f, 0.06, "sine", v, 0, -800);
            ambTone(f, 0.06, "sine", v * 0.35, 0.25, -800);
          }
        }
      }
      for (let i = A.splash.length - 1; i >= 0; i--) {
        const q = A.splash[i];
        q.t += dt;
        if (q.t > (q.pool ? 0.9 : 0.35)) A.splash.splice(i, 1);
      }
      // brume au sol
      while (A.mist.length < 9) {
        A.mist.push({
          x: cam.x + (Math.random() - 0.5) * W * 1.3,
          y: cam.y + (Math.random() - 0.5) * H * 1.2,
          r: 40 + Math.random() * 50,
          vx: (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 5),
          ph: Math.random() * 7,
        });
      }
      for (const m of A.mist) {
        m.x += m.vx * dt;
        if (Math.abs(m.x - cam.x) > W * 0.8 || Math.abs(m.y - cam.y) > H * 0.8) {
          m.x = cam.x + (m.vx > 0 ? -1 : 1) * W * 0.7;
          m.y = cam.y + (Math.random() - 0.5) * H;
        }
      }
    }
    function drawMineMist(c) {
      const A = mine.air2;
      if (!A) return;
      const Z = mineZoneAmbience(),
        col = Z.mist;
      c.save();
      for (const m of A.mist) {
        c.globalAlpha = (0.055 + 0.025 * Math.sin(gameTime * 0.4 + m.ph)) * Z.mk * (window.__merLiveArtPreview&&isMainMine() ? .30 : 1);
        c.drawImage(softDot(col), m.x - m.r, m.y - m.r * 0.45, m.r * 2, m.r * 0.9);
      }
      c.restore();
    }
    function drawMineDrops(c) {
      const A = mine.air2;
      if (!A) return;
      const S = mineScenePalette?.() || { shine: "#bacac0" };
      c.save();
      for (const d of A.drops) {
        c.strokeStyle = "rgba(215,235,248,.85)";
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(d.x, d.y - d.h);
        c.lineTo(d.x, d.y - d.h - 7);
        c.stroke();
      }
      for (const q of A.splash) {
        if (q.pool) {
          const k = q.t / 0.9;
          c.strokeStyle = `rgba(210,235,245,${0.6 * (1 - k)})`;
          c.lineWidth = 0.7;
          c.beginPath();
          c.ellipse(q.x, q.y, 1 + k * 9, 0.5 + k * 3.4, 0, 0, 7);
          c.stroke();
        } else {
          const k = q.t / 0.35;
          c.fillStyle = `rgba(210,230,240,${0.7 * (1 - k)})`;
          for (const sd of [-1, 1]) {
            c.fillRect(q.x + sd * (1 + k * 4), q.y - k * 4 + k * k * 5, 1, 1);
          }
        }
      }
      c.restore();
    }
    function drawMineDustMotes(c) {
      const A = mine.air2;
      if (!A) return;
      c.save();
      c.globalCompositeOperation = "lighter";
      for (const m of A.motes) {
        const d = Math.hypot(m.x - foot.x, m.y - foot.y),
          a = Math.max(0, 1 - d / 130) * (0.5 + 0.5 * Math.sin(gameTime * 2 + m.ph));
        if (a <= 0.02) continue;
        c.globalAlpha = a;
        c.fillStyle = window.__merLiveArtPreview&&isMainMine()&&mine.floor<=4?"#dce7aa":"#ffe6b8";
        c.beginPath();
        c.arc(m.x, m.y, m.s / 2, 0, 7);
        c.fill();
      }
      c.restore();
    }
    function drawMineVignette(c) {
 if(isMainMine() && mine.floor===1)return;
      const r = Math.max(W, H);
      const g = c.createRadialGradient(W / 2, H * 0.55, r * 0.32, W / 2, H * 0.55, r * 0.78);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.6, "rgba(0,0,0,.18)");
      g.addColorStop(1, "rgba(0,0,0,.48)");
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
    // Ambiance par zone — couleur de l'air, brume et particules propres à chaque zone
    const MINE_ZONE_AMBIENCE = {
      0: { air: "40,95,120", a: 0.1, mist: "170,200,215", mk: 1.25, drops: 1 }, // galeries ruisselantes : air humide bleuté, brume dense
      1: { air: "160,85,95", a: 0.08, mist: "225,180,185", mk: 0.8, drops: 0.7, spark: "255,200,210" }, // corail fossile : air rosé, poussière nacrée
      2: { air: "190,70,25", a: 0.13, mist: "120,70,55", mk: 0.9, drops: 0, ember: 1 }, // abysses volcaniques : air orangé, fumée, braises
      3: { air: "70,150,80", a: 0.09, mist: "150,210,150", mk: 1.1, drops: 0.6, spore: 1 }, // champignonnière : spores qui flottent
      4: { air: "90,160,215", a: 0.09, mist: "190,225,245", mk: 0.7, drops: 0.5, spark: "200,240,255" }, // grotte de cristal : éclats bleutés
      5: { air: "200,70,20", a: 0.14, mist: "110,60,45", mk: 0.9, drops: 0, ember: 1 }, // galeries de lave
      6: { air: "60,110,110", a: 0.09, mist: "160,200,190", mk: 1.15, drops: 1 }, // ruines englouties
    };
    function mineZoneAmbience() {
      return MINE_ZONE_AMBIENCE[mine.map?.z] || MINE_ZONE_AMBIENCE[0];
    }
    function drawMineAirTint(c) {
      const A = mineZoneAmbience();
      c.save();
      c.globalCompositeOperation = "soft-light";
      const clear=merRoomMode()?.35:1;
      c.fillStyle = `rgba(${A.air},${A.a * 3 * clear})`;
      c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = "source-over";
      c.fillStyle = `rgba(${A.air},${A.a * clear * (0.8 + 0.2 * Math.sin(gameTime * 0.6))})`;
      c.fillRect(0, 0, W, H);
      c.restore();
    }
    function updateMineZoneParticles(dt) {
      const A = mineZoneAmbience(),
        P = mine.air2;
      if (!P) return;
      P.zp = P.zp || [];
      const want = A.ember ? 18 : A.spore ? 16 : A.spark ? 14 : 0;
      while (P.zp.length < want) {
        P.zp.push({
          x: cam.x + (Math.random() - 0.5) * W * 1.1,
          y: cam.y + (Math.random() - 0.5) * H * 1.1,
          vx: (Math.random() - 0.5) * 8,
          vy: A.ember
            ? -(12 + Math.random() * 22)
            : A.spore
              ? -(2 + Math.random() * 5)
              : (Math.random() - 0.5) * 3,
          ph: Math.random() * 7,
          s: A.ember ? 1 + Math.random() * 1.4 : A.spore ? 1.2 + Math.random() * 1.6 : 0.8 + Math.random(),
        });
      }
      for (const q of P.zp) {
        q.x += (q.vx + Math.sin(gameTime * 0.8 + q.ph) * (A.ember ? 6 : 4)) * dt;
        q.y += q.vy * dt;
        if (Math.abs(q.x - cam.x) > W * 0.6 || Math.abs(q.y - cam.y) > H * 0.6) {
          q.x = cam.x + (Math.random() - 0.5) * W;
          q.y = A.ember || A.spore ? cam.y + H * 0.5 : cam.y + (Math.random() - 0.5) * H;
        }
      }
    }
    function drawMineZoneParticles(c) {
      const A = mineZoneAmbience(),
        P = mine.air2;
      if (!P?.zp) return;
      c.save();
      c.globalCompositeOperation = "lighter";
      const col = A.ember ? "255,140,50" : A.spore ? "190,255,170" : A.spark || "255,255,255";
      for (const q of P.zp) {
        const k = A.spark
          ? Math.max(0, Math.sin(gameTime * 2.5 + q.ph * 3))
          : 0.55 + 0.45 * Math.sin(gameTime * 3 + q.ph);
        if (k < 0.05) continue;
        c.globalAlpha = (A.ember ? 0.8 : 0.55) * k;
        c.fillStyle = `rgb(${col})`;
        c.beginPath();
        c.arc(q.x, q.y, q.s / 2, 0, 7);
        c.fill();
        if ((A.ember || A.spore) && q.s > 1.6) {
          c.globalAlpha *= 0.35;
          c.drawImage(softDot(col), q.x - q.s * 3, q.y - q.s * 3, q.s * 6, q.s * 6);
        }
      }
      c.restore();
    }
    // Décor propre à chaque zone de mine
    function paintMineZoneDecor(c, g, R) {
      const T = MT_TILE,
        C = mine.cols,
        H = mine.rows,
        z = mine.map.z,
