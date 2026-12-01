

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ===== Dessins des 8 nouveaux monstres (vue de dessus, même style que les autres) =====
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  const { drawMonster, drawFloatTxt, softDot, drawShots } = (() => {
    function drawNewMonster(c, s, HX, HY, sk, F, fl, q, pv) {
      const ty = s.type,
        M = SEA_MONSTER_TYPES[ty],
        w = s.wob || 0;
      const shadow = (fn, dx, dy) => {
        c.save();
        c.translate(dx || 3, dy || 5);
        c.fillStyle = "rgba(0,18,28,.3)";
        fn();
        c.fill();
        c.restore();
      };
      if (ty === 18) {
        // Poulpe à encre : manteau rouge-violet tacheté, 8 bras ondulants, yeux en fente
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        for (let i = 0; i < 8; i++) {
          const a = Math.PI + (i - 3.5) * 0.32,
            wv = Math.sin(w * 3 + i) * 0.35;
          c.strokeStyle = F(i % 2 ? "#7a2a5a" : "#8e3868");
          c.lineWidth = 4.2 - (i % 2);
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
          c.quadraticCurveTo(
            Math.cos(a + wv) * 20,
            Math.sin(a + wv) * 20,
            Math.cos(a - wv * 0.6) * 30,
            Math.sin(a - wv * 0.6) * 30,
          );
          c.stroke();
          if (!fl) {
            c.fillStyle = "rgba(255,210,220,.55)";
            for (let k = 1; k < 4; k++) {
              c.beginPath();
              c.arc(Math.cos(a + wv * 0.5) * (10 + k * 5), Math.sin(a + wv * 0.5) * (10 + k * 5), 0.9, 0, 7);
              c.fill();
            }
          }
        }
        const body = () => {
          c.beginPath();
          c.ellipse(4, 0, 15, 11, 0, 0, 7);
        };
        shadow(body);
        const g = c.createRadialGradient(8, -3, 2, 4, 0, 16);
        g.addColorStop(0, F("#c45a8a"));
        g.addColorStop(1, F("#6e2148"));
        c.fillStyle = g;
        body();
        c.fill();
        if (!fl) {
          c.fillStyle = "rgba(60,10,35,.45)";
          for (let i = 0; i < 9; i++) {
            c.beginPath();
            c.arc(-4 + q(i) * 16, (q(i + 9) - 0.5) * 16, 1.2 + q(i + 20) * 1.6, 0, 7);
            c.fill();
          }
        }
        [-1, 1].forEach((sd) => drawMonsterSlit(c, 8, sd * 5, 2.4, "#ffd34a", false, 0));
      } else if (ty === 19) {
        // Sangsue géante : corps annelé brun-vert, bande claire, ventouse dentée
        const P = s.segs.map((g) => ({ x: g.x - s.segs[0].x, y: g.y - s.segs[0].y }));
        c.translate(HX, HY);
        c.scale(sk, sk);
        c.lineCap = "round";
        c.lineJoin = "round";
        const path = () => {
          c.beginPath();
          P.forEach((p, i) => (i ? c.lineTo(p.x / sk, p.y / sk) : c.moveTo(p.x / sk, p.y / sk)));
        };
        c.save();
        c.translate(3, 5);
        c.strokeStyle = "rgba(0,18,28,.3)";
        c.lineWidth = 17;
        path();
        c.stroke();
        c.restore();
        c.strokeStyle = F("#3d3a22");
        c.lineWidth = 17;
        path();
        c.stroke();
        c.strokeStyle = F("#5a5630");
        c.lineWidth = 12;
        path();
        c.stroke();
        if (!fl) {
          c.strokeStyle = "rgba(200,170,90,.55)";
          c.lineWidth = 3;
          path();
          c.stroke();
          c.strokeStyle = "rgba(20,18,8,.45)";
          c.lineWidth = 1;
          for (let i = 1; i < P.length; i++) {
            const a = Math.atan2(P[i].y - P[i - 1].y, P[i].x - P[i - 1].x) + Math.PI / 2,
              x = P[i].x / sk,
              y = P[i].y / sk;
            c.beginPath();
            c.moveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7);
            c.lineTo(x - Math.cos(a) * 7, y - Math.sin(a) * 7);
            c.stroke();
          }
        }
        c.rotate(s.h);
        c.fillStyle = F("#2a2614");
        c.beginPath();
        c.arc(4, 0, 9, 0, 7);
        c.fill();
        c.fillStyle = F("#7a2028");
        c.beginPath();
        c.arc(5, 0, 5.5, 0, 7);
        c.fill();
        if (!fl) {
          c.fillStyle = "#f0e6d0";
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            c.beginPath();
            c.moveTo(5 + Math.cos(a) * 5.5, Math.sin(a) * 5.5);
            c.lineTo(5 + Math.cos(a + 0.15) * 3.4, Math.sin(a + 0.15) * 3.4);
            c.lineTo(5 + Math.cos(a - 0.15) * 3.4, Math.sin(a - 0.15) * 3.4);
            c.fill();
          }
        }
      } else if (ty === 20) {
        // Orque spectrale : silhouette d'orque bleu-blanc translucide, presque invisible quand elle rôde
        const ghost = s.mode === "fin" && !pv;
        c.globalAlpha *= ghost ? 0.28 + 0.08 * Math.sin(gameTime * 3) : 0.85;
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        const tl = Math.sin(w * 3) * 0.3;
        const body = () => {
          c.beginPath();
          c.moveTo(20, 0);
          c.quadraticCurveTo(16, -11, 0, -11);
          c.quadraticCurveTo(-18, -9, -28, -2);
          c.lineTo(-28, 2);
          c.quadraticCurveTo(-18, 9, 0, 11);
          c.quadraticCurveTo(16, 11, 20, 0);
          c.closePath();
        };
        shadow(body);
        c.save();
        c.translate(-28, 0);
        c.rotate(tl);
        c.fillStyle = F("#1c2a40");
        c.beginPath();
        c.moveTo(2, 0);
        c.lineTo(-10, -10);
        c.lineTo(-6, 0);
        c.lineTo(-10, 10);
        c.closePath();
        c.fill();
        c.restore();
        [-1, 1].forEach((sd) => {
          c.fillStyle = F("#22324a");
          c.beginPath();
          c.moveTo(6, sd * 9);
          c.lineTo(-2, sd * 20);
          c.lineTo(-6, sd * 16);
          c.lineTo(-2, sd * 9);
          c.fill();
        });
        c.fillStyle = F("#1c2a40");
        body();
        c.fill();
        if (!fl) {
          c.save();
          body();
          c.clip();
          c.fillStyle = "rgba(200,235,255,.85)";
          c.beginPath();
          c.ellipse(9, -6, 5, 2.4, -0.2, 0, 7);
          c.ellipse(9, 6, 5, 2.4, 0.2, 0, 7);
          c.fill();
          c.beginPath();
          c.ellipse(-12, 0, 8, 4, 0, 0, 7);
          c.fill();
          c.restore();
          c.save();
          c.globalCompositeOperation = "lighter";
          c.drawImage(softDot("150,220,255"), -30, -22, 60, 44);
          c.restore();
        }
        c.fillStyle = F("#0e1624");
        c.beginPath();
        c.moveTo(-2, -1.5);
        c.lineTo(-10, -1);
        c.lineTo(-10, 1);
        c.lineTo(-2, 1.5);
        c.fill();
        [-1, 1].forEach((sd) => drawMonsterSlit(c, 14, sd * 4.5, 1.6, "#bfefff", "191,239,255", 0));
      } else if (ty === 21) {
        // Serpent de cendres : écailles charbon, fissures incandescentes ; plongé → anneau de braises
        if (s.hidden && !pv) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 0.6 + 0.3 * Math.sin(gameTime * 10);
          c.drawImage(softDot("255,120,40"), HX - 26, HY - 26, 52, 52);
          c.restore();
          return;
        }
        const P = s.segs;
        c.lineCap = "round";
        c.lineJoin = "round";
        const path = (dx, dy) => {
          c.beginPath();
          P.forEach((p, i) => {
            const x = p.x - P[0].x + HX + (dx || 0),
              y = p.y - P[0].y + HY + (dy || 0);
            i ? c.lineTo(x, y) : c.moveTo(x, y);
          });
        };
        c.strokeStyle = "rgba(0,18,28,.3)";
        c.lineWidth = 20 * sk;
        path(3, 5);
        c.stroke();
        c.strokeStyle = F("#2a2422");
        c.lineWidth = 19 * sk;
        path();
        c.stroke();
        c.strokeStyle = F("#3d3330");
        c.lineWidth = 13 * sk;
        path();
        c.stroke();
        if (!fl) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.strokeStyle = `rgba(255,${(110 + Math.sin(gameTime * 6) * 30) | 0},40,.75)`;
          c.lineWidth = 2 * sk;
          c.setLineDash([4 * sk, 7 * sk]);
          c.lineDashOffset = -gameTime * 20;
          path();
          c.stroke();
          c.setLineDash([]);
          c.restore();
        }
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        drawMonsterHead(c, 16, 12, F("#2e2624"), F("#1a1412"), s.jaw || 0, fl, 5);
        [-1, 1].forEach((sd) => drawMonsterSlit(c, 8, sd * 4, 1.8, "#ff8a2a", "255,138,42", 0));
        if (!pv && Math.random() < 0.3)
          effects.push({
            x: s.segs[3].x,
            y: s.segs[3].y,
            vx: (Math.random() - 0.5) * 20,
            vy: -20,
            life: 0.8,
            c: "255,140,50",
            r: 2.5,
          });
      } else if (ty === 22) {
        // Poissons-lions : rayures rouges et blanches, éventail d'épines venimeuses
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        const fan = Math.sin(w * 5) * 0.15;
        for (let i = 0; i < 7; i++)
          [-1, 1].forEach((sd) => {
            const a = sd * (0.9 + i * 0.22 + fan);
            c.strokeStyle = F(i % 2 ? "rgba(255,230,220,.9)" : "rgba(200,60,50,.9)");
            c.lineWidth = 1.1;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(Math.cos(a) * -14, Math.sin(a) * 14);
            c.stroke();
          });
        const body = () => {
          c.beginPath();
          c.ellipse(0, 0, 10, 5, 0, 0, 7);
        };
        shadow(body, 2, 3);
        c.fillStyle = F("#e9d8c8");
        body();
        c.fill();
        if (!fl) {
          c.save();
          body();
          c.clip();
          c.fillStyle = "#b8352a";
          for (let i = -9; i < 10; i += 3.2) {
            c.fillRect(i, -6, 1.6, 12);
          }
          c.restore();
        }
        c.fillStyle = F("#b8352a");
        c.beginPath();
        c.moveTo(-9, 0);
        c.lineTo(-15, -4);
        c.lineTo(-15, 4);
        c.fill();
        drawMonsterSlit(c, 6, -2, 1, "#ffe060", false, 0);
        drawMonsterSlit(c, 6, 2, 1, "#ffe060", false, 0);
      } else if (ty === 23) {
        // Albatros d'orage : grand oiseau gris, bouts d'ailes noirs, étincelles ; en piqué → ombre seulement
        const up = s.hidden && !pv,
          flap = Math.sin(gameTime * (up ? 4 : 7) + w) * 0.35;
        c.save();
        c.translate(HX + (up ? 28 : 10), HY + (up ? 40 : 16));
        c.rotate(s.h);
        c.scale(sk * (up ? 0.7 : 1), sk * (up ? 0.7 : 1));
        c.fillStyle = "rgba(0,18,28,.28)";
        c.beginPath();
        c.ellipse(0, 0, 10, 5, 0, 0, 7);
        c.moveTo(0, 0);
        c.ellipse(0, 0, 4, 30 * (1 - Math.abs(flap) * 0.5), 0, 0, 7);
        c.fill();
        c.restore();
        if (up) return;
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        [-1, 1].forEach((sd) => {
          const span = 34 * (1 - Math.abs(flap) * 0.45);
          c.fillStyle = F("#d7dde2");
          c.beginPath();
          c.moveTo(4, sd * 3);
          c.quadraticCurveTo(0, sd * span * 0.6, -6, sd * span);
          c.lineTo(-12, sd * (span - 3));
          c.quadraticCurveTo(-8, sd * span * 0.5, -6, sd * 3);
          c.fill();
          c.fillStyle = F("#2a2e34");
          c.beginPath();
          c.moveTo(-6, sd * span);
          c.lineTo(-12, sd * (span - 3));
          c.lineTo(-9, sd * (span - 10));
          c.fill();
        });
        c.fillStyle = F("#f2f4f6");
        c.beginPath();
        c.ellipse(0, 0, 11, 4.5, 0, 0, 7);
        c.fill();
        c.fillStyle = F("#9aa4ac");
        c.beginPath();
        c.moveTo(-10, 0);
        c.lineTo(-16, -3);
        c.lineTo(-16, 3);
        c.fill();
        c.fillStyle = F("#e8c060");
        c.beginPath();
        c.moveTo(11, -1);
        c.lineTo(17, 0);
        c.lineTo(11, 1);
        c.fill();
        drawMonsterSlit(c, 8, -1.6, 0.9, "#bfe8ff", "191,232,255", 0);
        drawMonsterSlit(c, 8, 1.6, 0.9, "#bfe8ff", "191,232,255", 0);
        if (!fl && !pv && Math.random() < 0.25) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.strokeStyle = "rgba(190,220,255,.9)";
          c.lineWidth = 1;
          c.beginPath();
          let x = -4 + Math.random() * 8,
            y = (Math.random() - 0.5) * 30;
          c.moveTo(x, y);
          for (let k = 0; k < 3; k++) {
            x += (Math.random() - 0.5) * 8;
            y += (Math.random() - 0.5) * 8;
            c.lineTo(x, y);
          }
          c.stroke();
          c.restore();
        }
      } else if (ty === 24) {
        // Galion noyé : coque pourrie vert-de-gris, voiles en lambeaux, hublots verts, à demi transparent
        c.globalAlpha *= 0.82 + 0.12 * Math.sin(gameTime * 1.3);
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        const hull = () => {
          c.beginPath();
          c.moveTo(30, 0);
          c.quadraticCurveTo(22, -13, -6, -13);
          c.lineTo(-28, -11);
          c.lineTo(-30, 0);
          c.lineTo(-28, 11);
          c.lineTo(-6, 13);
          c.quadraticCurveTo(22, 13, 30, 0);
          c.closePath();
        };
        shadow(hull, 4, 6);
        c.fillStyle = F("#3a4a3c");
        hull();
        c.fill();
        c.strokeStyle = F("#1e2a20");
        c.lineWidth = 2;
        hull();
        c.stroke();
        if (!fl) {
          c.save();
          hull();
          c.clip();
          c.strokeStyle = "rgba(20,30,22,.6)";
          c.lineWidth = 0.8;
          for (let y = -12; y < 13; y += 3.5) {
            c.beginPath();
            c.moveTo(-30, y);
            c.lineTo(30, y);
            c.stroke();
          }
          c.fillStyle = "rgba(90,140,110,.35)";
          for (let i = 0; i < 8; i++) {
            c.beginPath();
            c.arc(-24 + q(i) * 48, (q(i + 5) - 0.5) * 20, 2 + q(i + 9) * 3, 0, 7);
            c.fill();
          }
          c.restore();
          c.save();
          c.globalCompositeOperation = "lighter";
          for (const [x, y] of [
            [14, -9],
            [2, -10],
            [-10, -10],
            [14, 9],
            [2, 10],
            [-10, 10],
          ]) {
            c.globalAlpha = 0.6 + 0.3 * Math.sin(gameTime * 4 + x);
            c.drawImage(softDot("110,255,170"), x - 5, y - 5, 10, 10);
          }
          c.restore();
        }
        for (const [mx, L] of [
          [12, 16],
          [-8, 20],
        ]) {
          c.strokeStyle = F("#2a2016");
          c.lineWidth = 2.4;
          c.beginPath();
          c.moveTo(mx, -L);
          c.lineTo(mx, L);
          c.stroke();
          c.fillStyle = F("rgba(200,210,190,.55)");
          c.beginPath();
          c.moveTo(mx - 1, -L + 2);
          c.quadraticCurveTo(mx - 7 + Math.sin(gameTime * 2 + mx) * 1.5, -4, mx - 2, -2);
          c.lineTo(mx - 5, 4);
          c.quadraticCurveTo(mx - 8, 10, mx - 1, L - 3);
          c.lineTo(mx + 1, L - 3);
          c.lineTo(mx + 1, -L + 2);
          c.fill();
        }
        if (!pv && Math.random() < 0.3)
          effects.push({
            x: s.segs[0].x + (Math.random() - 0.5) * 40,
            y: s.segs[0].y + (Math.random() - 0.5) * 20,
            vx: 0,
            vy: -8,
            life: 1.2,
            c: "170,255,210",
            r: 4,
            grow: 1,
          });
      } else if (ty === 25) {
        // Baudroie géante : corps sombre et rond, gueule hérissée, leurre lumineux (seul visible quand elle se cache)
        const lurk = s.mode === "lurk" && !pv;
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        const lx = 34 + Math.sin(gameTime * 1.7) * 3,
          ly = Math.sin(gameTime * 1.1) * 4;
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.75 + 0.25 * Math.sin(gameTime * 3);
        c.drawImage(softDot("120,255,230"), lx - 18, ly - 18, 36, 36);
        c.restore();
        c.fillStyle = "#e6fff8";
        c.beginPath();
        c.arc(lx, ly, 2.6, 0, 7);
        c.fill();
        if (lurk) {
          c.globalAlpha *= 0.18;
        }
        c.strokeStyle = F("#3a3450");
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(14, 0);
        c.quadraticCurveTo(26, -10, lx, ly);
        c.stroke();
        const body = () => {
          c.beginPath();
          c.ellipse(-2, 0, 22, 19, 0, 0, 7);
        };
        shadow(body);
        const g = c.createRadialGradient(4, -6, 3, -2, 0, 24);
        g.addColorStop(0, F("#4a4466"));
        g.addColorStop(1, F("#1c1a2c"));
        c.fillStyle = g;
        body();
        c.fill();
        c.fillStyle = F("#0c0a14");
        c.beginPath();
        c.moveTo(19, -12);
        c.quadraticCurveTo(25 + (s.jaw || 0) * 4, 0, 19, 12);
        c.quadraticCurveTo(12, 0, 19, -12);
        c.fill();
        c.fillStyle = "#e8e2d8";
        for (let i = 0; i < 7; i++) {
          const y = -10 + i * 3.4;
          c.beginPath();
          c.moveTo(18, y);
          c.lineTo(23, y + 1.2);
          c.lineTo(18, y + 2.2);
          c.fill();
        }
        [-1, 1].forEach((sd) => {
          c.fillStyle = F("#2a2640");
          c.beginPath();
          c.moveTo(-8, sd * 17);
          c.lineTo(-18, sd * 28);
          c.lineTo(-22, sd * 20);
          c.fill();
        });
        [-1, 1].forEach((sd) => drawMonsterSlit(c, 10, sd * 9, 1.6, "#d8f6ff", "216,246,255", 0));
      }
    }
    // Éléments dressés au-dessus de la surface, avec un pied qui suit le cap.
    function drawMonsterCrest(c, x, y, heading, scale, flash, colors, shape) {
      c.save();
      c.translate(x, y);
      c.scale(Math.cos(heading) < 0 ? -scale : scale, scale);
      c.strokeStyle = "rgba(17,23,31,.75)";
      c.lineWidth = 1;
      c.lineJoin = "round";
      const g = c.createLinearGradient(0, -28, 0, 4);
      g.addColorStop(0, flash ? "#fff" : colors[0]);
      g.addColorStop(1, flash ? "#fff" : colors[1]);
      c.fillStyle = g;
      c.beginPath();
      if (shape === "shell") {
        c.moveTo(-25, 1);
        c.bezierCurveTo(-21, -14, -17, -24, -4, -24);
        c.bezierCurveTo(9, -25, 22, -15, 24, 0);
        c.quadraticCurveTo(0, 8, -25, 1);
      } else if (shape === "sail") {
        c.moveTo(-12, 0);
        c.lineTo(-10, -29);
        c.quadraticCurveTo(5, -27, 13, -11);
        c.lineTo(7, -12);
        c.lineTo(9, -5);
        c.lineTo(0, -8);
        c.lineTo(-5, -2);
      } else if (shape === "spines") {
        c.moveTo(-25, 0);
        c.lineTo(-22, -9);
        c.lineTo(-18, -5);
        c.lineTo(-12, -20);
        c.lineTo(-8, -9);
        c.lineTo(0, -24);
        c.lineTo(1, -8);
        c.lineTo(10, -18);
        c.lineTo(12, -3);
        c.lineTo(17, 0);
      } else {
        c.moveTo(-19, 1);
        c.bezierCurveTo(-11, -4, -5, -12, 1, -23);
        c.quadraticCurveTo(1, -11, 10, 0);
        c.quadraticCurveTo(1, 5, -19, 1);
      }
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = flash ? "#fff" : "rgba(245,237,212,.35)";
      c.lineWidth = 1.2;
      c.beginPath();
      if (shape === "shell") {
        c.moveTo(-20, -4);
        c.quadraticCurveTo(-9, -23, 7, -19);
        c.moveTo(-11, -2);
        c.quadraticCurveTo(-9, -15, -4, -21);
        c.moveTo(6, 1);
        c.quadraticCurveTo(10, -11, 6, -20);
        c.moveTo(-23, -1);
        c.quadraticCurveTo(0, 6, 23, -1);
      } else if (shape === "sail") {
        c.moveTo(-10, -28);
        c.lineTo(-11, 5);
        c.moveTo(-8, -25);
        c.quadraticCurveTo(-1, -19, 4, -11);
      } else if (shape === "spines") {
        c.moveTo(-16, -2);
        c.lineTo(-12, -14);
        c.moveTo(-5, -1);
        c.lineTo(-0.5, -18);
        c.moveTo(7, -2);
        c.lineTo(10, -12);
      } else {
        c.moveTo(-15, 0);
        c.quadraticCurveTo(-4, -6, -0.5, -18);
      }
      c.stroke();
      c.restore();
    }
    const MONSTER_RELIEF = [
      null,
      [0, 1.05, "shell", "#848355", "#343727"],
      [-19, 0.96, "shell", "#9f9a91", "#51525b"],
      [-18, 1, "spines", "#ff9a48", "#55282b"],
      [-6, 0.46, "fin", "#8aa8af", "#385565"],
      [-10, 1.1, "fin", "#7b929f", "#2b414d"],
      [-5, 0.72, "fin", "#adbbc2", "#436573"],
      [-14, 0.9, "spines", "#839468", "#314735"],
      [-10, 0.57, "shell", "#a8a7a1", "#505b65"],
      [-11, 0.77, "fin", "#9bb7cb", "#455a70"],
      [-8, 0.48, "spines", "#f4774b", "#622c22"],
      [-4, 1, "shell", "#987364", "#46373b"],
      [0, 1.2, "sail", "#a3b9a3", "#365951"],
      [-16, 1, "spines", "#c2e6f2", "#58748a"],
      null,
      [-6, 0.77, "fin", "#8ca5cc", "#424a69"],
      [0, 0.55, "shell", "#cb8a59", "#7c4e37"],
      [-11, 0.46, "spines", "#82977d", "#385951"],
      [2, 0.74, "shell", "#c45a8a", "#6e2148"],
      [-13, 0.44, "spines", "#ab7d71", "#623f3b"],
      [-12, 0.95, "fin", "#9ebcc9", "#314653"],
      [-15, 0.84, "spines", "#db8054", "#4b3032"],
      [-4, 0.59, "spines", "#eeb29c", "#98453c"],
      [-4, 0.66, "fin", "#e1edf0", "#586b80"],
      [0, 0.92, "sail", "#b4c3ae", "#3b554b"],
      [-12, 0.67, "fin", "#747794", "#38354e"],
    ];
    window.__merMarineStudio=()=>SEA_MONSTER_TYPES.flatMap((D,i)=>D.profile?[{id:"sea:"+i,name:D.name,category:"Mer",scale:5,draw(c,a,time){const old=gameTime;try{gameTime=time;drawSideMonster(c,{type:i,h:a,wob:0,naval:null},0,0,1,false,D.profile);}finally{gameTime=old;}}}]:[]);
    function drawSideMonster(c, s, x, y, scale, flash, profile = SEA_MONSTER_TYPES[s.type].profile) {
      const phase = s.naval?.phase,
        warn = phase === "warn",
        open = phase === "open";
      const facing = Math.cos(s.h) >= 0 ? 1 : -1,
        swim = Math.sin(gameTime * 5 + (s.wob || 0));
      c.save();
      c.translate(x, y);
      c.scale(scale * facing, scale);
      c.lineCap = "round";
      c.lineJoin = "round";
      c.lineWidth = 1.8;
      const ink = "#302d36",
        shape = (points, fill) => iconShape(c, points, flash ? "#f5eee2" : fill, ink);
      const oval = (x, y, rx, ry, fill) => {
        c.fillStyle = flash ? "#f5eee2" : fill;
        c.strokeStyle = ink;
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      };
      c.fillStyle = "rgba(8,27,44,.28)";
      c.beginPath();
      c.ellipse(0, 11, 34, 8, 0, 0, Math.PI * 2);
      c.fill();
      if (profile === "crab") {
        for (let i = 0; i < 4; i++) {
          const x = -22 + i * 12,
            step = Math.sin(gameTime * 8 + i * 1.6) * 3;
          shape(
            [
              [x, -2],
              [x - 11, 8],
              [x - 15, 20 + step],
              [x - 9, 17 + step],
              [x - 4, 9],
              [x + 6, 4],
            ],
            i % 2 ? "#78564c" : "#574c50",
          );
        }
        oval(-4, 0, 29, 13, open ? "#e4a55d" : "#a37150");
        shape(
          [
            [-32, 0],
            [-28, -13],
            [-20, -17],
            [-14, -24],
            [-3, -20],
            [6, -23],
            [14, -15],
            [25, -12],
            [29, -1],
            [11, 4],
            [-9, -1],
            [-20, 4],
          ],
          "#705c5d",
        );
        shape(
          [
            [-27, -10],
            [-16, -20],
            [-6, -18],
            [-11, -7],
            [-21, -3],
          ],
          "#bc715b",
        );
        shape(
          [
            [-9, -7],
            [0, -19],
            [13, -15],
            [19, -8],
            [5, -3],
          ],
          "#9e6757",
        );
        oval(20, -9, 3, 4, "#ffe2aa");
        for (const side of [-1, 1]) {
          const elapsed = warn ? s.naval.total - s.naval.time : 0;
          const snap = warn
            ? Math.max(0, 1 - Math.abs(elapsed - 0.07) * 10, 1 - Math.abs(elapsed - 0.43) * 10)
            : 0;
          c.save();
          c.translate(side === 1 ? 18 : 1, -2);
          c.rotate(warn ? -0.98 + snap * 0.68 : open ? 0.3 : -0.18);
          if (snap > 0.3) {
            adventurerLine(c, "#ffe3ac", 1.5, () => {
              c.moveTo(38, -15);
              c.lineTo(44, -20);
              c.moveTo(42, -11);
              c.lineTo(49, -12);
            });
          }
          c.scale(side === 1 ? 1 : 0.76, side === 1 ? 1 : 0.76);
          shape(
            [
              [0, 0],
              [13, -8],
              [22, -7],
              [22, 4],
              [9, 6],
            ],
            "#976454",
          );
          shape(
            [
              [15, -4],
              [19, -14],
              [33, -19],
              [40, -14],
              [29, -11],
              [24, -5],
              [34, -5],
              [41, -9],
              [39, -2],
              [31, 3],
              [21, 4],
            ],
            "#d3896c",
          );
          c.restore();
        }
      } else if (profile === "jelly") {
        c.translate(0, swim * 2);
        for (let i = 0; i < 7; i++) {
          const x = (i - 3) * 6,
            drift = swim * 4 - i * 1.4;
          c.strokeStyle = warn ? (i % 2 ? "#ffcf91" : "#ffe8ba") : "rgba(213,186,237,.72)";
          c.lineWidth = i % 2 ? 1.6 : 2.5;
          c.beginPath();
          c.moveTo(x, -2);
          c.bezierCurveTo(x + drift, 10, x + 10 - drift, 20, x + drift - 7, 29 + (i % 3) * 4);
          c.stroke();
        }
        const g = c.createLinearGradient(0, -33, 0, 5);
        g.addColorStop(0, "#e6d8ee");
        g.addColorStop(0.56, open ? "#9a91b3" : "#b8a5d0");
        g.addColorStop(1, warn ? "#ffc68c" : "#776f99");
        c.fillStyle = flash ? "#fff" : g;
        c.strokeStyle = "#50475e";
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(-30, -1);
        c.bezierCurveTo(-29, -20, -15, -34, 1, -33);
        c.bezierCurveTo(17, -33, 30, -18, 30, -2);
        c.quadraticCurveTo(21, 8, 12, 2);
        c.quadraticCurveTo(1, 9, -8, 2);
        c.quadraticCurveTo(-20, 8, -30, -1);
        c.closePath();
        c.fill();
        c.stroke();
        c.strokeStyle = "#f5e7f1";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-23, -13);
        c.quadraticCurveTo(-13, -29, 6, -28);
        c.stroke();
      } else {
        shape(
          [
            [-25, 1],
            [-49, -13 + swim * 3],
            [-44, 5],
            [-50, 17 + swim * 3],
            [-24, 10],
          ],
          "#48647b",
        );
        shape(
          [
            [-28, -8],
            [-29, -24],
            [-15, -27],
            [-7, -22],
            [5, -21],
            [14, -10],
          ],
          "#536787",
        );
        oval(-5, -1, 29, 20, "#344762");
        shape(
          [
            [0, 2],
            [15, -12],
            [34, -7],
            [28, 1],
            [36, 8],
            [20, 20],
            [5, 15],
          ],
          "#526580",
        );
        shape(
          [
            [13, 2],
            [30, -3],
            [25, 6],
            [31, 9],
            [17, 13],
          ],
          "#191b30",
        );
        for (let i = 0; i < 4; i++) {
          const x = 16 + i * 3;
          shape(
            [
              [x, -1],
              [x + 3, -2],
              [x + 1, 4],
            ],
            "#e4d7b0",
          );
        }
        oval(12, -10, 4, 4, "#ddc181");
        c.strokeStyle = "#83938a";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(4, -19);
        c.quadraticCurveTo(18, -42, 33, -25 + swim * 2);
        c.stroke();
        c.shadowColor = "#98f9be";
        c.shadowBlur = 8;
        oval(33, -25 + swim * 2, 4.5, 4.5, "#b8ffd0");
        c.shadowBlur = 0;
      }
      c.strokeStyle = "rgba(209,250,241,.65)";
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-34, 3);
      c.quadraticCurveTo(-18, 6, -9, 3);
      c.moveTo(13, 4);
      c.quadraticCurveTo(24, 2, 37, 4);
      c.stroke();
      c.restore();
    }
    function drawMantaProfile(c, s, x, y, k, flash) {
      const warn = s.naval?.phase === "warn",
        lift = warn ? 20 : 5 + Math.sin((s.wob || 0) * 2) * 5;
      const side = Math.cos(s.h) >= 0 ? 1 : -1;
      const tint = (color) => (flash ? "#fff3db" : color);
      c.save();
      c.translate(x, y);
      c.scale(k * side, k);
      iconOval(c, -7, 6, 41, 9, "rgba(12,27,49,.32)");
      adventurerForm(
        c,
        tint("#69769b"),
        () => {
          c.moveTo(21, -5);
          c.quadraticCurveTo(-1, -12, -14, -27 - lift);
          c.quadraticCurveTo(-16, -23, -27, -7);
          c.quadraticCurveTo(-20, 1, 5, 0);
        },
        "#303953",
      );
      adventurerLine(c, "#333c5c", 2.2, () => {
        c.moveTo(-21, -6);
        c.bezierCurveTo(-35, -6, -43, Math.sin(gameTime * 3) * 5 - 12, -61, -4);
      });
      adventurerForm(
        c,
        tint("#4c567e"),
        () => {
          c.moveTo(-31, -6);
          c.bezierCurveTo(-17, -8, -6, -16, 8, -15);
          c.quadraticCurveTo(26, -15, 33, -6);
          c.quadraticCurveTo(35, -1, 26, 1);
          c.quadraticCurveTo(7, 10, -14, 1);
          c.quadraticCurveTo(-22, -1, -31, -6);
        },
        "#292f45",
      );
      adventurerForm(
        c,
        tint("#7f91b3"),
        () => {
          c.moveTo(21, -6);
          c.quadraticCurveTo(1, -3, -15, 10 + lift * 0.3);
          c.quadraticCurveTo(-17, 13, -21, 8);
          c.quadraticCurveTo(-16, -1, -29, -4);
          c.quadraticCurveTo(-6, -13, 21, -6);
        },
        "#343e60",
      );
      adventurerLine(c, warn ? "#e5faff" : "#9ccef1", warn ? 2.3 : 1.2, () => {
        c.moveTo(-14, -24 - lift);
        c.lineTo(-9, -18 - lift * 0.65);
        c.lineTo(-11, -14 - lift * 0.45);
        c.lineTo(1, -8);
        c.moveTo(18, -7);
        c.lineTo(8, -4);
        c.lineTo(2, -5);
        c.lineTo(-8, 4);
      });
      iconOval(c, 26, -7, 2.8, 1.7, "#bbdef8", 0.12, "#28334b");
      c.restore();
    }
    function drawSideSpectralShip(c, x, y, k, heading, ghost) {
      c.save();
      c.translate(x, y);
      c.scale(Math.cos(heading) < 0 ? -k : k, k);
      for (const [px, h] of [
        [-17, 48],
        [9, 61],
        [25, 41],
      ]) {
        adventurerLine(c, "#617b75", 2, () => {
          c.moveTo(px, -9);
          c.lineTo(px, -h);
        });
        iconShape(
          c,
          [
            [px - 12, -h + 6],
            [px + 10, -h + 6],
            [px + 6, -h + 25],
            [px + 1, -h + 19],
            [px - 4, -h + 29],
            [px - 11, -h + 25],
          ],
          ghost ? "#6c9a8c" : "#557770",
          "#314e4e",
        );
      }
      adventurerForm(
        c,
        "#304c4b",
        () => {
          c.moveTo(-42, -23);
          c.quadraticCurveTo(-8, -11, 28, -19);
          c.lineTo(46, -27);
          c.quadraticCurveTo(34, 1, 16, 3);
          c.lineTo(-29, 3);
          c.quadraticCurveTo(-39, -4, -42, -23);
        },
        "#202f39",
      );
      for (const y of [-12, -5])
        adventurerLine(c, "#85ae9a", 0.85, () => {
          c.moveTo(-37, y - 3);
          c.quadraticCurveTo(2, y + 5, 38, y - 5);
        });
      for (const x of [-26, -12, 2, 16]) iconOval(c, x, -8, 2.1, 1.8, "#a4edbc", 0, "#345954");
      c.restore();
    }
    function drawSideHydra(c, s, ox, oy, k) {
      const p = s.segs[0],
        x = p.x + ox,
        y = p.y + oy;
      iconOval(c, x, y + 4, 31 * k, 9 * k, "#203b5355");
      for (const [i, h] of (s.heads || []).entries()) {
        if (h.hp <= 0) continue;
        const hx = h.x + ox,
          hy = h.y + oy,
          side = Math.cos(s.h + h.o) < 0 ? -1 : 1;
        const neck = () => {
          c.moveTo(x + (i - 1) * 10 * k, y + 4);
          c.bezierCurveTo(hx - side * 17 * k, y - 9 * k, hx - side * 22 * k, hy - 30 * k, hx, hy - 9 * k);
        };
        adventurerLine(c, "#273d4e", 13 * k, neck);
        adventurerLine(c, ["#668395", "#77999c", "#587891"][i % 3], 9 * k, neck);
        c.save();
        c.translate(hx, hy - 9 * k);
        c.scale(side * k, k);
        iconShape(
          c,
          [
            [-11, 0],
            [-8, -9],
            [-15, -15],
            [-5, -12],
            [3, -8],
            [13, -2],
            [11, 4],
            [0, 5],
          ],
          h.flash > 0 ? "#fff" : "#89a5a8",
          "#343e48",
        );
        iconShape(
          c,
          [
            [2, 1],
            [11, 0],
            [7, 4],
          ],
          "#493844",
        );
        iconOval(c, 3, -4, 1.8, 1.4, "#f8cd82", 0, "#534544");
        c.restore();
        if (!s.preview && h.hp < h.max) hpBar(hx, hy - 30 * k, 24, h.hp / h.max);
      }
    }
    // ===== Silhouettes de monstres marins fidèles à leur nom, avec une touche fantastique =====
    function mpForm(c, fill, edge, lw, path) {
      c.beginPath();
      path();
      c.closePath();
      c.fillStyle = fill;
      c.fill();
      if (edge) {
        c.strokeStyle = edge;
        c.lineWidth = lw || 1;
        c.lineJoin = "round";
        c.stroke();
      }
    }
    function mpGlowDot(c, x, y, r, rgb, a = 1) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},${0.95 * a})`);
      g.addColorStop(0.4, `rgba(${rgb},${0.4 * a})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }
    function mpEye(c, x, y, r, iris, glow) {
      if (glow) mpGlowDot(c, x, y, r * 3.2, glow, 0.8);
      iconOval(c, x, y, r, r * 0.8, iris, 0, "#1d1a20");
      iconOval(c, x + 0.2, y, r * 0.32, r * 0.7, "#140f12");
    }
    const FANTASY_PROFILE = new Set([7, 1, 2, 20, 5, 8, 21, 19, 10, 3, 4, 17, 6]);
    FANTASY_PROFILE.add(COAST_SHARK);
    function drawFantasyProfile(c, id, s, flash) {
      const W = (v) => (flash ? "#fff" : v),
        sw = Math.sin(gameTime * 4.5 + (s.seed || 0)),
        edge = "#1f2a33";
      if (id === 7) {
        // Crocodile des abysses : long museau denté, écailles dorsales, taches lumineuses
        mpForm(c, W("#3d5a45"), edge, 1, () => {
          c.moveTo(-14, 2);
          c.quadraticCurveTo(-30, 0 + sw * 2, -46, -2 + sw * 4);
          c.lineTo(-44, 1 + sw * 4);
          c.quadraticCurveTo(-30, 5, -14, 6);
        });
        for (let i = 0; i < 6; i++) {
          const x = -42 + i * 5,
            y = -2 + sw * 4 * (1 - i / 6) - i * 0.2;
          iconShape(
            c,
            [
              [x, y],
              [x + 1.5, y - 3.5],
              [x + 3, y],
            ],
            W("#2c4434"),
            edge,
          );
        }
        for (const [x, a] of [
          [-9, 0.3],
          [8, -0.2],
        ])
          mpForm(c, W("#35503d"), edge, 0.8, () => {
            c.moveTo(x, 4);
            c.lineTo(x - 2 + a * 4, 9 + sw * a * 3);
            c.lineTo(x + 3 + a * 4, 9.5 + sw * a * 3);
            c.lineTo(x + 4, 4);
          });
        mpForm(c, W("#4c6e52"), edge, 1, () => {
          c.moveTo(-16, 5);
          c.bezierCurveTo(-16, -5, 2, -7, 14, -4.5);
          c.lineTo(30, -3);
          c.quadraticCurveTo(35, -2.5, 36, 0);
          c.lineTo(36, 1.6);
          c.lineTo(14, 3.2);
          c.quadraticCurveTo(0, 8, -16, 5);
        });
        mpForm(c, W("#c9c39a"), null, 0, () => {
          c.moveTo(-12, 4.5);
          c.quadraticCurveTo(0, 7.2, 14, 3.2);
          c.lineTo(14, 4.6);
          c.quadraticCurveTo(0, 8.8, -12, 6);
        });
        c.fillStyle = W("#f4ecd3");
        for (let x = 17; x < 35; x += 2.6) {
          c.beginPath();
          c.moveTo(x, 1.6);
          c.lineTo(x + 0.8, 4);
          c.lineTo(x + 1.6, 1.6);
          c.fill();
        }
        adventurerLine(c, "#1a2620", 0.8, () => {
          c.moveTo(14, 1.6);
          c.lineTo(36, 1.2);
        });
        for (let i = 0; i < 8; i++) {
          const x = -13 + i * 3.4;
          iconShape(
            c,
            [
              [x, -4.2 + Math.abs(i - 3) * 0.15],
              [x + 1.4, -7.2],
              [x + 2.8, -4.4],
            ],
            W("#2c4434"),
            edge,
          );
        }
        if (!flash)
          for (const [x, y] of [
            [-10, 0],
            [-4, 1.5],
            [2, 0],
            [8, 1],
          ])
            mpGlowDot(c, x, y, 2.2, "120,255,220", 0.7 + 0.3 * Math.sin(gameTime * 3 + x));
        iconOval(c, 15, -5.2, 2.6, 1.8, W("#4c6e52"), 0, edge);
        mpEye(c, 15.3, -5.4, 1.3, "#d9ff7a", "170,255,120");
        return;
      }
      if (id === 1) {
        // Tortue-serpent : carapace bombée à carènes, cou de serpent, bec crochu, fissures runiques
        for (const [x, a] of [
          [-12, -0.4],
          [10, 0.4],
        ])
          mpForm(c, W("#4a5838"), edge, 0.8, () => {
            c.moveTo(x - 3, 3);
            c.lineTo(x - 7 + a * 6, 10 + sw * a * 3);
            c.lineTo(x + 1 + a * 6, 11 + sw * a * 3);
            c.lineTo(x + 4, 3);
          });
        adventurerLine(c, W("#56653f"), 6, () => {
          c.moveTo(12, -2);
          c.bezierCurveTo(20, -4, 18, -16 + sw * 2, 28, -17 + sw * 2);
        });
        adventurerLine(c, "rgba(20,24,14,.55)", 0.7, () => {
          for (let i = 0; i < 5; i++) {
            const u = i / 5,
              x = 12 + u * 16,
              y = -2 - u * 14;
            c.moveTo(x - 2.5, y);
            c.lineTo(x + 2.5, y - 1);
          }
        });
        mpForm(c, W("#5e6d45"), edge, 1, () => {
          c.moveTo(24, -17 + sw * 2);
          c.quadraticCurveTo(28, -22 + sw * 2, 35, -19 + sw * 2);
          c.lineTo(38, -16 + sw * 2);
          c.quadraticCurveTo(34, -15 + sw * 2, 33, -13 + sw * 2);
          c.quadraticCurveTo(28, -12 + sw * 2, 24, -14 + sw * 2);
        });
        mpEye(c, 30.5, -18 + sw * 2, 1.2, "#ffd96a", "255,200,90");
        mpForm(c, W("#4c5a37"), edge, 1.1, () => {
          c.moveTo(-22, 4);
          c.bezierCurveTo(-22, -16, 18, -18, 20, 4);
          c.quadraticCurveTo(0, 7, -22, 4);
        });
        mpForm(c, W("#c8bd8a"), edge, 0.8, () => {
          c.moveTo(-21, 4);
          c.quadraticCurveTo(0, 7.5, 19, 4);
          c.lineTo(17, 6.5);
          c.quadraticCurveTo(0, 9.5, -19, 6.5);
        });
        c.strokeStyle = "rgba(20,24,14,.6)";
        c.lineWidth = 0.9;
        for (const u of [-0.55, 0, 0.55]) {
          c.beginPath();
          c.moveTo(u * 20, 2.5);
          c.quadraticCurveTo(u * 14, -8, u * 6, -13.5);
          c.stroke();
        }
        for (let i = 0; i < 5; i++) {
          const u = (i - 2) / 2.3,
            x = u * 16,
            y = -12.5 + Math.abs(u) * 6;
          iconShape(
            c,
            [
              [x - 2.2, y + 1],
              [x, y - 2.6],
              [x + 2.2, y + 1],
            ],
            W("#39452b"),
            edge,
          );
        }
        if (!flash) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.strokeStyle = `rgba(120,255,200,${0.45 + 0.25 * Math.sin(gameTime * 2.2)})`;
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(-14, -2);
          c.lineTo(-10, -6);
          c.lineTo(-6, -4);
          c.lineTo(-3, -9);
          c.moveTo(4, -3);
          c.lineTo(8, -8);
          c.lineTo(12, -5);
          c.stroke();
          c.restore();
          c.fillStyle = "rgba(70,110,40,.5)";
          for (const [x, y] of [
            [-15, -5],
            [-8, -11],
            [6, -12],
            [13, -6],
          ]) {
            c.beginPath();
            c.ellipse(x, y, 2.6, 1.2, 0.4, 0, 7);
            c.fill();
          }
        }
        return;
      }
      if (id === 2) {
        // Morse titan : masse énorme, défenses, moustaches, givre sur le dos
        mpForm(c, W("#5e4538"), edge, 0.9, () => {
          c.moveTo(-24, 2);
          c.lineTo(-34, -4 + sw * 2);
          c.lineTo(-31, 2);
          c.lineTo(-35, 7 + sw * 2);
          c.lineTo(-23, 5);
        });
        mpForm(c, W("#7a5c4b"), edge, 1.1, () => {
          c.moveTo(-26, 4);
          c.bezierCurveTo(-28, -14, -4, -20, 12, -14);
          c.quadraticCurveTo(22, -10, 23, -2);
          c.quadraticCurveTo(23, 5, 16, 6);
          c.quadraticCurveTo(-4, 9, -26, 4);
        });
        c.strokeStyle = "rgba(40,24,16,.45)";
        c.lineWidth = 0.8;
        for (const x of [-16, -9, -2, 5]) {
          c.beginPath();
          c.moveTo(x, -14 + Math.abs(x) * 0.05);
          c.quadraticCurveTo(x + 2, -4, x, 4);
          c.stroke();
        }
        mpForm(c, W("#6a4f40"), edge, 0.9, () => {
          c.moveTo(6, 4);
          c.lineTo(2, 11 + sw);
          c.lineTo(10, 12 + sw);
          c.lineTo(13, 5);
        });
        mpForm(c, W("#8a6a55"), edge, 0.9, () => {
          c.moveTo(14, -8);
          c.quadraticCurveTo(25, -9, 27, -3);
          c.quadraticCurveTo(28, 3, 21, 4);
          c.quadraticCurveTo(15, 4, 14, 0);
        });
        for (const dx of [0, 2.4])
          mpForm(c, W("#efe5c8"), "#8b7a5c", 0.7, () => {
            c.moveTo(21 + dx, 2);
            c.quadraticCurveTo(22 + dx, 12, 19 + dx, 20);
            c.lineTo(20.6 + dx, 20);
            c.quadraticCurveTo(24 + dx, 11, 23.4 + dx, 2);
          });
        c.strokeStyle = "rgba(235,225,200,.8)";
        c.lineWidth = 0.45;
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.moveTo(25, -1 + i * 0.8);
          c.lineTo(30, -2 + i * 1.6);
          c.stroke();
        }
        mpEye(c, 19, -5.5, 1.1, "#bfeaff", "170,230,255");
        if (!flash)
          for (const [x, y, r] of [
            [-14, -14, 2.4],
            [-6, -17, 3],
            [2, -16.5, 2.6],
            [9, -14, 2],
          ])
            iconShape(
              c,
              [
                [x - r * 0.6, y + 1],
                [x, y - r * 1.6],
                [x + r * 0.6, y + 1],
              ],
              "rgba(205,240,255,.9)",
              "#6d9db4",
            );
        return;
      }
      if (id === 20) {
        // Orque spectrale : noire et blanche, translucide, volutes de brume
        if (!flash) {
          c.save();
          c.globalAlpha *= 0.5;
          for (let i = 0; i < 3; i++) {
            const x = -30 - i * 7,
              y = -2 + Math.sin(gameTime * 3 + i) * 2;
            mpGlowDot(c, x, y, 6 - i, "170,240,255", 0.6);
          }
          c.restore();
        }
        c.save();
        c.globalAlpha *= flash ? 1 : 0.86;
        mpForm(c, W("#1d2633"), "#9fe6ff", 0.8, () => {
          c.moveTo(-22, 0);
          c.lineTo(-30, -6 + sw * 2);
          c.lineTo(-34, -7 + sw * 2);
          c.lineTo(-30, 0);
          c.lineTo(-34, 6 + sw * 2);
          c.lineTo(-30, 6 + sw * 2);
          c.lineTo(-22, 2);
        });
        mpForm(c, W("#1d2633"), "#9fe6ff", 0.8, () => {
          c.moveTo(-6, -9);
          c.lineTo(-3, -26);
          c.quadraticCurveTo(0, -20, 4, -9);
        });
        mpForm(c, W("#1f2a38"), "#9fe6ff", 1, () => {
          c.moveTo(-24, 1);
          c.bezierCurveTo(-20, -10, 4, -12, 18, -7);
          c.quadraticCurveTo(26, -4, 26, 0);
          c.quadraticCurveTo(24, 5, 14, 6);
          c.quadraticCurveTo(-6, 8, -24, 1);
        });
        mpForm(c, W("#e8f6fb"), null, 0, () => {
          c.moveTo(-14, 4);
          c.quadraticCurveTo(4, 9, 22, 3);
          c.quadraticCurveTo(14, 4, 4, 3.5);
          c.quadraticCurveTo(-6, 3, -14, 4);
        });
        mpForm(c, W("#e8f6fb"), null, 0, () => {
          c.moveTo(10, -5.5);
          c.quadraticCurveTo(15, -7.5, 18, -5);
          c.quadraticCurveTo(15, -3.6, 10, -5.5);
        });
        mpForm(c, W("#1d2633"), "#9fe6ff", 0.7, () => {
          c.moveTo(6, 3);
          c.lineTo(2, 10 + sw);
          c.lineTo(9, 8 + sw);
          c.lineTo(11, 3);
        });
        c.restore();
        if (!flash) mpGlowDot(c, 15, -3, 4, "150,240,255", 0.9);
        iconOval(c, 15, -3, 1, 1, "#eaffff");
        return;
      }
      if (id === 5) {
        // Requin-marteau géant : tête en marteau, grande dorsale, rayures d'orage
        mpForm(c, W("#4c6c7a"), edge, 0.9, () => {
          c.moveTo(-22, -1);
          c.lineTo(-33, -14 + sw * 2);
          c.lineTo(-30, -1);
          c.lineTo(-31, 6 + sw * 2);
          c.lineTo(-22, 2);
        });
        mpForm(c, W("#4c6c7a"), edge, 0.9, () => {
          c.moveTo(-6, -6);
          c.lineTo(-2, -22);
          c.quadraticCurveTo(2, -12, 7, -6);
        });
        mpForm(c, W("#4c6c7a"), edge, 0.8, () => {
          c.moveTo(-16, -4);
          c.lineTo(-14, -9);
          c.lineTo(-11, -4);
        });
        mpForm(c, W("#7c9eab"), edge, 1, () => {
          c.moveTo(-24, 1);
          c.bezierCurveTo(-18, -8, 4, -8, 16, -4);
          c.lineTo(20, -3);
          c.lineTo(20, 3);
          c.quadraticCurveTo(2, 8, -24, 1);
        });
        mpForm(c, W("#5d7f8d"), edge, 1, () => {
          c.moveTo(17, -4.5);
          c.lineTo(22, -9);
          c.lineTo(28, -9);
          c.lineTo(30, -6.5);
          c.lineTo(28, -4);
          c.lineTo(27, 1);
          c.lineTo(29, 4);
          c.lineTo(27, 6.5);
          c.lineTo(22, 6);
          c.lineTo(17, 3.5);
        });
        mpForm(c, W("#dce6e4"), null, 0, () => {
          c.moveTo(-18, 2.6);
          c.quadraticCurveTo(2, 7.4, 18, 3);
          c.lineTo(17, 4.6);
          c.quadraticCurveTo(0, 8.6, -16, 4);
        });
        mpForm(c, W("#4c6c7a"), edge, 0.8, () => {
          c.moveTo(4, 3);
          c.lineTo(-2, 11 + sw);
          c.lineTo(8, 6);
        });
        adventurerLine(c, "rgba(20,35,45,.6)", 0.7, () => {
          for (const x of [11, 13, 15]) {
            c.moveTo(x, -3);
            c.lineTo(x - 0.6, 2);
          }
        });
        if (!flash) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.strokeStyle = `rgba(190,235,255,${0.5 + 0.3 * Math.sin(gameTime * 7)})`;
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(-14, -3);
          c.lineTo(-9, -1);
          c.lineTo(-11, 1);
          c.lineTo(-4, 0);
          c.moveTo(0, -4);
          c.lineTo(4, -2);
          c.lineTo(2, 0);
          c.lineTo(8, -1);
          c.stroke();
          c.restore();
        }
        mpEye(c, 28.6, -8, 1.2, "#e7f6ff", "190,235,255");
        return;
      }
      if (id === 8) {
        // Phoque-loup : corps de phoque, tête de loup, crocs, yeux jaunes
        mpForm(c, W("#5f6f7a"), edge, 0.9, () => {
          c.moveTo(-18, 1);
          c.lineTo(-27, -5 + sw * 2);
          c.lineTo(-24, 1);
          c.lineTo(-28, 6 + sw * 2);
          c.lineTo(-17, 4);
        });
        mpForm(c, W("#8a9aa4"), edge, 1, () => {
          c.moveTo(-20, 3);
          c.bezierCurveTo(-20, -9, 0, -12, 10, -8);
          c.quadraticCurveTo(14, -6, 14, -1);
          c.quadraticCurveTo(10, 6, -20, 3);
        });
        c.fillStyle = W("#6c7c87");
        for (let i = 0; i < 7; i++) {
          const x = -14 + i * 3.4;
          c.beginPath();
          c.moveTo(x, -9 + Math.abs(i - 3) * 0.4);
          c.lineTo(x + 1.4, -12.5 + Math.abs(i - 3) * 0.5);
          c.lineTo(x + 2.8, -9 + Math.abs(i - 3) * 0.4);
          c.fill();
        }
        mpForm(c, W("#6c7c87"), edge, 0.8, () => {
          c.moveTo(0, 3);
          c.lineTo(-3, 9 + sw);
          c.lineTo(5, 8 + sw);
          c.lineTo(6, 3);
        });
        mpForm(c, W("#9aaab3"), edge, 1, () => {
          c.moveTo(8, -6);
          c.quadraticCurveTo(12, -12, 17, -11);
          c.lineTo(26, -6);
          c.lineTo(27, -3.5);
          c.lineTo(19, -1.5);
          c.lineTo(21, 1.5);
          c.quadraticCurveTo(14, 3, 10, 1);
        });
        for (const dx of [0, 3.2])
          iconShape(
            c,
            [
              [11 + dx, -10.5],
              [12.5 + dx, -16],
              [14.5 + dx, -10.2],
            ],
            W("#6c7c87"),
            edge,
          );
        c.fillStyle = W("#f2eedf");
        for (const x of [20, 22.5, 24.6])
          iconShape(
            c,
            [
              [x, -3.4],
              [x + 0.7, -1],
              [x + 1.3, -3.2],
            ],
            "#f2eedf",
          );
        iconOval(c, 26.5, -5, 1, 0.8, "#1b1c22");
        adventurerLine(c, "rgba(40,40,50,.5)", 0.6, () => {
          c.moveTo(-6, -6);
          c.lineTo(-2, -2);
          c.moveTo(-3, -7);
          c.lineTo(1, -3);
        });
        mpEye(c, 16.5, -8, 1.15, "#ffd34a", "255,210,80");
        return;
      }
      if (id === 21) {
        // Serpent de cendres : anneaux qui émergent, cornes, braises dans les fissures
        for (let i = 3; i >= 0; i--) {
          const x = -34 + i * 11,
            hh = 8 - i * 0.6,
            y = 1 + Math.sin(gameTime * 3 + i * 1.2) * 1.2;
          mpForm(c, W("#6a5f5c"), edge, 0.9, () => {
            c.moveTo(x - 5, 4);
            c.bezierCurveTo(x - 5, y - hh, x + 5, y - hh, x + 5, 4);
            c.lineTo(x + 3, 4);
            c.bezierCurveTo(x + 3, y - hh + 3, x - 3, y - hh + 3, x - 3, 4);
          });
          if (!flash) {
            c.save();
            c.globalCompositeOperation = "lighter";
            c.strokeStyle = `rgba(255,140,60,${0.5 + 0.3 * Math.sin(gameTime * 4 + i)})`;
            c.lineWidth = 0.7;
            c.beginPath();
            c.moveTo(x - 4, 1);
            c.lineTo(x - 2, y - hh + 2);
            c.lineTo(x + 1, y - hh + 3);
            c.stroke();
            c.restore();
          }
        }
        adventurerLine(c, W("#6a5f5c"), 5.5, () => {
          c.moveTo(8, 4);
          c.quadraticCurveTo(10, -8, 16, -12);
        });
        mpForm(c, W("#7d716d"), edge, 1, () => {
          c.moveTo(13, -13);
          c.quadraticCurveTo(18, -18, 25, -15);
          c.lineTo(30, -12);
          c.lineTo(25, -9.5);
          c.quadraticCurveTo(18, -8, 14, -9);
        });
        for (const [x, a] of [
          [16, -1],
          [19, -1.3],
        ])
          adventurerLine(c, W("#d9cfc0"), 1.2, () => {
            c.moveTo(x, -16.5);
            c.quadraticCurveTo(x - 2, -21, x - 5 + a, -22);
          });
        if (!flash)
          for (let i = 0; i < 3; i++) {
            const k = (gameTime * 0.6 + i / 3) % 1;
            mpGlowDot(c, 24 - k * 6, -18 - k * 14, 2 + k * 4, "150,140,135", 0.5 * (1 - k));
          }
        mpEye(c, 22.5, -13.6, 1.1, "#ff8a3a", "255,140,60");
        return;
      }
      if (id === 19) {
        // Sangsue géante : corps annelé, ventouse dentée, gouttes toxiques
        const pts = [];
        for (let i = 0; i <= 12; i++) {
          const x = -26 + i * 4.2,
            y = Math.sin(gameTime * 3 + i * 0.7) * 1.8;
          pts.push([x, y]);
        }
        mpForm(c, W("#9c6a86"), edge, 1, () => {
          pts.forEach(([x, y], i) => {
            const w = 4.5 + Math.sin((i / 12) * Math.PI) * 3.5;
            i ? c.lineTo(x, y - w) : c.moveTo(x, y - w);
          });
          for (let i = pts.length - 1; i >= 0; i--) {
            const [x, y] = pts[i],
              w = 3 + Math.sin((i / 12) * Math.PI) * 2.5;
            c.lineTo(x, y + w);
          }
        });
        c.strokeStyle = "rgba(60,30,50,.5)";
        c.lineWidth = 0.8;
        for (let i = 1; i < 12; i++) {
          const [x, y] = pts[i],
            w = 4.5 + Math.sin((i / 12) * Math.PI) * 3.5;
          c.beginPath();
          c.moveTo(x, y - w);
          c.quadraticCurveTo(x + 1, y, x, y + 3 + Math.sin((i / 12) * Math.PI) * 2.5);
          c.stroke();
        }
        c.fillStyle = "rgba(255,220,240,.25)";
        c.beginPath();
        c.ellipse(-2, -6, 14, 1.6, 0, 0, 7);
        c.fill();
        const [hx, hy] = pts[12];
        iconOval(c, hx + 2, hy - 0.5, 3, 5.5, W("#7a4a66"), 0, edge);
        iconOval(c, hx + 2.6, hy - 0.5, 1.8, 3.8, "#2a1220");
        c.fillStyle = "#f3e6d6";
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2;
          c.beginPath();
          c.arc(hx + 2.6 + Math.cos(a) * 1.2, hy - 0.5 + Math.sin(a) * 2.6, 0.4, 0, 7);
          c.fill();
        }
        if (!flash)
          for (let i = 0; i < 3; i++) {
            const k = (gameTime * 0.8 + i / 3) % 1;
            iconOval(c, -14 + i * 12, 4 + k * 6, 1, 1.4, `rgba(150,255,110,${0.8 * (1 - k)})`);
          }
        return;
      }
      if (id === 10) {
        // Salamandre de braise : lézard à pattes, collerette, flammèches sur le dos
        adventurerLine(c, W("#c4573a"), 3, () => {
          c.moveTo(-10, 0);
          c.quadraticCurveTo(-22, 2 + sw * 3, -30, -3 + sw * 4);
        });
        for (const [x, a] of [
          [-7, -0.5],
          [8, 0.5],
        ])
          for (const d of [0, 1])
            mpForm(c, W(d ? "#a8462f" : "#c4573a"), edge, 0.7, () => {
              c.moveTo(x - 1 + d * 2, 2);
              c.lineTo(x - 4 + a * 5 + d * 2, 8 + sw * a * 2);
              c.lineTo(x + a * 5 + d * 2, 8.5 + sw * a * 2);
              c.lineTo(x + 2 + d * 2, 2);
            });
        mpForm(c, W("#d9693f"), edge, 1, () => {
          c.moveTo(-12, 2);
          c.bezierCurveTo(-12, -6, 8, -7, 14, -4);
          c.quadraticCurveTo(17, -2, 15, 2);
          c.quadraticCurveTo(0, 5, -12, 2);
        });
        mpForm(c, W("#e27a49"), edge, 1, () => {
          c.moveTo(13, -4);
          c.quadraticCurveTo(19, -7, 24, -4);
          c.quadraticCurveTo(25, -1, 22, 0);
          c.lineTo(14, 1);
        });
        mpForm(c, W("#f2b04e"), edge, 0.7, () => {
          c.moveTo(13, -5);
          c.lineTo(11, -10);
          c.lineTo(14, -7);
          c.lineTo(15, -11);
          c.lineTo(16, -6);
        });
        c.fillStyle = W("#3b1c1c");
        for (const [x, y] of [
          [-8, -3],
          [-3, -4.5],
          [3, -3.5],
          [8, -4],
        ]) {
          c.beginPath();
          c.arc(x, y, 1.1, 0, 7);
          c.fill();
        }
        if (!flash)
          for (let i = 0; i < 4; i++) {
            const x = -8 + i * 5,
              fl = Math.sin(gameTime * 9 + i * 2) * 1.2;
            mpForm(c, "rgba(255,190,70,.85)", null, 0, () => {
              c.moveTo(x - 1.5, -5);
              c.quadraticCurveTo(x - 1, -9 - fl, x + 0.3, -11 - fl);
              c.quadraticCurveTo(x + 1.2, -8, x + 1.5, -5);
            });
            mpGlowDot(c, x, -7, 4, "255,140,40", 0.5);
          }
        mpEye(c, 20, -3.8, 1, "#ffe36a", "255,200,80");
        return;
      }
      if (id === 3) {
        // Dragon de magma : long cou cornu, ailerons-ailes, fissures de lave, fumée
        for (let i = 2; i >= 0; i--) {
          const x = -36 + i * 9,
            y = 1 + Math.sin(gameTime * 3 + i) * 1.2;
          mpForm(c, W("#4a2b2e"), edge, 0.9, () => {
            c.moveTo(x - 4.5, 4);
            c.bezierCurveTo(x - 4.5, y - 7, x + 4.5, y - 7, x + 4.5, 4);
          });
          iconShape(
            c,
            [
              [x - 1.5, y - 5],
              [x, y - 9],
              [x + 1.5, y - 5],
            ],
            W("#2c1a1c"),
            edge,
          );
        }
        mpForm(c, W("#4a2b2e"), edge, 1, () => {
          c.moveTo(-14, 4);
          c.bezierCurveTo(-14, -9, 6, -11, 12, -6);
          c.quadraticCurveTo(14, 0, 10, 4);
        });
        mpForm(c, W("#6b3a33"), edge, 0.9, () => {
          c.moveTo(-8, -6);
          c.lineTo(-16, -22 + sw * 2);
          c.lineTo(-12, -16 + sw);
          c.lineTo(-6, -24 + sw * 2);
          c.lineTo(-4, -15);
          c.lineTo(2, -21 + sw * 2);
          c.lineTo(2, -8);
        });
        adventurerLine(c, "rgba(30,15,15,.6)", 0.7, () => {
          c.moveTo(-8, -6);
          c.lineTo(-15, -20);
          c.moveTo(-4, -8);
          c.lineTo(-6, -22);
          c.moveTo(0, -8);
          c.lineTo(1, -19);
        });
        adventurerLine(c, W("#4a2b2e"), 6, () => {
          c.moveTo(8, -3);
          c.quadraticCurveTo(14, -14, 22, -17);
        });
        for (let i = 0; i < 4; i++) {
          const u = i / 4,
            x = 9 + u * 12,
            y = -6 - u * 10;
          iconShape(
            c,
            [
              [x - 1.2, y - 2.5],
              [x + 0.3, y - 5.5],
              [x + 1.6, y - 3],
            ],
            W("#2c1a1c"),
            edge,
          );
        }
        mpForm(c, W("#5c3434"), edge, 1, () => {
          c.moveTo(19, -19);
          c.quadraticCurveTo(24, -23, 30, -20);
          c.lineTo(36, -16);
          c.lineTo(33, -14);
          c.lineTo(36, -12);
          c.lineTo(28, -12);
          c.quadraticCurveTo(22, -12, 19, -15);
        });
        for (const [x, a] of [
          [22, -1],
          [25, -1.4],
        ])
          adventurerLine(c, W("#d9c3a0"), 1.3, () => {
            c.moveTo(x, -21);
            c.quadraticCurveTo(x - 3, -26, x - 7 + a, -27);
          });
        if (!flash) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.strokeStyle = `rgba(255,120,40,${0.6 + 0.3 * Math.sin(gameTime * 3)})`;
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(-10, 0);
          c.lineTo(-6, -4);
          c.lineTo(-2, -1);
          c.lineTo(2, -5);
          c.lineTo(6, -2);
          c.moveTo(-30, 0);
          c.lineTo(-27, -3);
          c.moveTo(-21, 0);
          c.lineTo(-18, -3);
          c.moveTo(12, -6);
          c.lineTo(16, -11);
          c.stroke();
          c.restore();
          mpGlowDot(c, 36, -13, 4 + Math.sin(gameTime * 6), "255,150,60", 0.7);
          for (let i = 0; i < 3; i++) {
            const k = (gameTime * 0.5 + i / 3) % 1;
            mpGlowDot(c, 26 - k * 4, -24 - k * 14, 2 + k * 5, "120,100,100", 0.45 * (1 - k));
          }
        }
        mpEye(c, 28.5, -18.2, 1.2, "#ffcf4a", "255,170,60");
        return;
      }
      if (id === 4) {
        // Barracuda : corps de brochet, mâchoire prognathe à crocs, nageoires-lames
        mpForm(c, W("#5f7f88"), edge, 0.9, () => {
          c.moveTo(-22, 0);
          c.lineTo(-30, -6 + sw * 2);
          c.lineTo(-27, 0);
          c.lineTo(-30, 6 + sw * 2);
          c.lineTo(-22, 2);
        });
        for (const [x0, x1, h] of [
          [-6, -1, 6],
          [-17, -13, 4],
        ])
          mpForm(c, W("#4c6b74"), edge, 0.8, () => {
            c.moveTo(x0, -3.5);
            c.lineTo(x0 + 1, -3.5 - h);
            c.lineTo(x1, -3.5);
          });
        mpForm(c, W("#4c6b74"), edge, 0.8, () => {
          c.moveTo(-15, 2.5);
          c.lineTo(-14, 6 + sw);
          c.lineTo(-11, 2.5);
        });
        mpForm(c, W("#a9c1c4"), edge, 1, () => {
          c.moveTo(-23, 1);
          c.bezierCurveTo(-18, -5, 8, -5, 18, -2.5);
          c.lineTo(25, -1.5);
          c.lineTo(26, 1.5);
          c.lineTo(18, 3);
          c.quadraticCurveTo(0, 4.5, -23, 1);
        });
        mpForm(c, W("#97b0b4"), edge, 0.8, () => {
          c.moveTo(16, 1.5);
          c.lineTo(27, 1.2);
          c.lineTo(28, 3);
          c.lineTo(17, 3.4);
        });
        c.fillStyle = "#f4f1e6";
        for (const x of [19, 21.5, 24])
          iconShape(
            c,
            [
              [x, 1.3],
              [x + 0.6, -0.6],
              [x + 1.2, 1.3],
            ],
            "#f4f1e6",
          );
        c.strokeStyle = "rgba(40,60,70,.55)";
        c.lineWidth = 1.1;
        for (const x of [-14, -8, -2, 4, 10]) {
          c.beginPath();
          c.moveTo(x, -3.5);
          c.lineTo(x - 1, 0);
          c.stroke();
        }
        adventurerLine(c, "rgba(240,250,255,.7)", 0.6, () => {
          c.moveTo(-18, 0.6);
          c.lineTo(14, 0.3);
        });
        if (!flash) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.fillStyle = `rgba(220,245,255,${0.5 + 0.5 * Math.sin(gameTime * 5 + (s.seed || 0))})`;
          c.beginPath();
          c.arc(-4, -8, 0.9, 0, 7);
          c.fill();
          c.restore();
        }
        mpEye(c, 16, -1.6, 1.1, "#f6e7a0", "255,240,160");
        return;
      }
      if (id === 17) {
        // Anguille des rochers : ondule, plaques rocheuses et mousse luisante, gueule ouverte
        const P = [];
        for (let i = 0; i <= 14; i++) {
          const x = -32 + i * 4,
            y = Math.sin(gameTime * 4 - i * 0.6) * 2.4;
          P.push([x, y]);
        }
        mpForm(c, W("#6f7b6c"), edge, 1, () => {
          P.forEach(([x, y], i) => {
            const w = 1.6 + Math.min(i, 10) * 0.28;
            i ? c.lineTo(x, y - w) : c.moveTo(x, y - w);
          });
          for (let i = P.length - 1; i >= 0; i--) {
            const [x, y] = P[i],
              w = 1.4 + Math.min(i, 10) * 0.25;
            c.lineTo(x, y + w);
          }
        });
        adventurerLine(c, W("#5c675a"), 1, () => {
          P.forEach(([x, y], i) => {
            const w = 1.6 + Math.min(i, 10) * 0.28;
            i ? c.lineTo(x, y - w - 1) : c.moveTo(x, y - w - 1);
          });
        });
        for (let i = 2; i < 13; i += 2) {
          const [x, y] = P[i],
            w = 1.6 + Math.min(i, 10) * 0.28;
          iconShape(
            c,
            [
              [x - 1.8, y - w + 0.4],
              [x - 0.6, y - w - 2.2],
              [x + 1.6, y - w - 1.6],
              [x + 2, y - w + 0.4],
            ],
            W("#8a8a7c"),
            edge,
          );
        }
        if (!flash)
          for (const i of [4, 8, 11]) {
            const [x, y] = P[i];
            mpGlowDot(c, x, y - 2, 2.4, "140,255,170", 0.6 + 0.3 * Math.sin(gameTime * 2 + i));
          }
        const [hx, hy] = P[14];
        mpForm(c, W("#7b8778"), edge, 1, () => {
          c.moveTo(hx - 2, hy - 5);
          c.quadraticCurveTo(hx + 5, hy - 6, hx + 8, hy - 2.5);
          c.lineTo(hx + 3, hy - 0.8);
          c.lineTo(hx + 7, hy + 2);
          c.quadraticCurveTo(hx + 2, hy + 4, hx - 2, hy + 3.5);
        });
        c.fillStyle = "#efe9d6";
        for (const x of [hx + 4, hx + 5.6])
          iconShape(
            c,
            [
              [x, hy - 1.5],
              [x + 0.5, hy + 0.2],
              [x + 1, hy - 1.3],
            ],
            "#efe9d6",
          );
        mpEye(c, hx + 2.5, hy - 3.4, 0.95, "#c9ff8a", "170,255,140");
        return;
      }
      if (id === COAST_SHARK) {
        // Requin des récifs : pointes noires, ouïes, coraux accrochés
        mpForm(c, W("#5b6f78"), edge, 0.9, () => {
          c.moveTo(-20, -1);
          c.lineTo(-29, -11 + sw * 2);
          c.lineTo(-26, -1);
          c.lineTo(-28, 5 + sw * 2);
          c.lineTo(-20, 2);
        });
        mpForm(c, W("#5b6f78"), edge, 0.9, () => {
          c.moveTo(-6, -5);
          c.lineTo(-2, -16);
          c.quadraticCurveTo(1, -9, 5, -5);
        });
        iconShape(
          c,
          [
            [-3.6, -11.5],
            [-2, -16],
            [-1, -11.8],
          ],
          W("#1d2329"),
        );
        iconShape(
          c,
          [
            [-29, -11 + sw * 2],
            [-27.4, -6 + sw * 2],
            [-26.4, -7 + sw * 2],
          ],
          W("#1d2329"),
        );
        mpForm(c, W("#9ab0b8"), edge, 1, () => {
          c.moveTo(-22, 1);
          c.bezierCurveTo(-16, -6, 6, -7, 16, -3.5);
          c.quadraticCurveTo(22, -2, 23, 0);
          c.quadraticCurveTo(20, 4, 10, 4.5);
          c.quadraticCurveTo(-6, 6, -22, 1);
        });
        mpForm(c, W("#e3eae8"), null, 0, () => {
          c.moveTo(-16, 2.4);
          c.quadraticCurveTo(2, 6.4, 20, 1.6);
          c.quadraticCurveTo(14, 4.6, 2, 4.8);
          c.quadraticCurveTo(-8, 5, -16, 2.4);
        });
        mpForm(c, W("#5b6f78"), edge, 0.8, () => {
          c.moveTo(4, 3);
          c.lineTo(-1, 10 + sw);
          c.lineTo(8, 5);
        });
        iconShape(
          c,
          [
            [-0.2, 8.6],
            [-1, 10 + sw],
            [1.4, 9],
          ],
          W("#1d2329"),
        );
        adventurerLine(c, "rgba(20,35,45,.6)", 0.7, () => {
          for (const x of [9, 10.8, 12.6]) {
            c.moveTo(x, -2.8);
            c.lineTo(x - 0.5, 2.2);
          }
        });
        if (!flash)
          for (const [x, y, col] of [
            [-12, -4.6, "#f08aa0"],
            [-9.5, -5.2, "#f5b06b"],
            [2, -6, "#f08aa0"],
          ]) {
            adventurerLine(c, col, 0.9, () => {
              c.moveTo(x, y);
              c.lineTo(x - 0.8, y - 2.6);
              c.moveTo(x, y - 1);
              c.lineTo(x + 1.2, y - 2.8);
            });
          }
        adventurerLine(c, "#30393f", 0.8, () => {
          c.moveTo(16, 2.4);
          c.quadraticCurveTo(19, 3, 22, 1.6);
        });
        mpEye(c, 17, -2, 1.05, "#e8e2c9");
        return;
      }
      if (id === 6) {
        // Poisson-archer géant : dos plat, bouche relevée, bandes noires, jet d'eau
        mpForm(c, W("#8e9a63"), edge, 0.9, () => {
          c.moveTo(-14, 0);
          c.lineTo(-23, -8 + sw * 1.5);
          c.lineTo(-22, 0);
          c.lineTo(-23, 8 + sw * 1.5);
          c.lineTo(-14, 2);
        });
        mpForm(c, W("#8e9a63"), edge, 0.9, () => {
          c.moveTo(-12, -9);
          c.lineTo(-10, -15);
          c.lineTo(-4, -10.5);
        });
        mpForm(c, W("#8e9a63"), edge, 0.9, () => {
          c.moveTo(-12, 8);
          c.lineTo(-9, 14 + sw);
          c.lineTo(-2, 8.5);
        });
        mpForm(c, W("#cfd3a4"), edge, 1, () => {
          c.moveTo(-15, 1);
          c.lineTo(-13, -9.5);
          c.lineTo(10, -8.5);
          c.lineTo(16, -6);
          c.lineTo(17, -5);
          c.quadraticCurveTo(14, 4, 4, 9);
          c.quadraticCurveTo(-8, 11, -15, 1);
        });
        c.save();
        c.beginPath();
        c.moveTo(-15, 1);
        c.lineTo(-13, -9.5);
        c.lineTo(10, -8.5);
        c.lineTo(16, -6);
        c.lineTo(17, -5);
        c.quadraticCurveTo(14, 4, 4, 9);
        c.quadraticCurveTo(-8, 11, -15, 1);
        c.clip();
        c.fillStyle = W("#2a2c22");
        for (const x of [-9, -2, 5, 11]) {
          c.beginPath();
          c.moveTo(x - 1.4, -10);
          c.lineTo(x + 1.4, -10);
          c.lineTo(x + 0.6, 0);
          c.lineTo(x - 2, 0);
          c.fill();
        }
        c.restore();
        adventurerLine(c, "#3a3a2a", 0.9, () => {
          c.moveTo(17, -5);
          c.lineTo(13.5, -3.6);
        });
        if (!flash) {
          const k = (gameTime * 1.3 + (s.seed || 0)) % 1;
          for (let i = 0; i < 4; i++) {
            const u = k + i * 0.06;
            iconOval(
              c,
              18 + u * 16,
              -6 - u * 26 + u * u * 12,
              1.2 - i * 0.18,
              1.2 - i * 0.18,
              `rgba(190,235,255,${0.85 - i * 0.18})`,
            );
          }
        }
        mpEye(c, 11.5, -5, 1.7, "#f2e59a");
        return;
      }
      return false;
    }
    // ===== Monstre articulé en pseudo-3D (test : Crocodile des abysses) =====
    // Le corps est une colonne d'ellipsoïdes projetés en vue de trois-quarts : profil quand il nage de côté,
    // face quand il descend, dos quand il monte. La queue ondule par segments, les pattes pagaient, la gueule s'ouvre.
    function rigEllipsoid(c, cx, cy, ru, rv, rw, ch, sh, K) {
      const A = ru * ru * ch * ch + rv * rv * sh * sh,
        B = ru * ru * ch * sh * K - rv * rv * sh * ch * K,
        C = ru * ru * sh * sh * K * K + rv * rv * ch * ch * K * K + rw * rw;
      const th = 0.5 * Math.atan2(2 * B, A - C),
        m = (A + C) / 2,
        d = Math.sqrt(((A - C) / 2) ** 2 + B * B);
      return [cx, cy, Math.sqrt(m + d), Math.sqrt(Math.max(0.01, m - d)), th];
    }
    function drawCrocRig(c, s, X, Y, k, flash) {
      const h = s.h || 0,
        ch = Math.cos(h),
        sh = Math.sin(h),
        K = 0.62,
        ph = gameTime * 6 + (s.seed || 0),
        jaw = Math.min(1, s.jaw || 0);
      const P = (u, v, w) => [X + (u * ch - v * sh) * k, Y + ((u * sh + v * ch) * K - w) * k];
      const depth = (u, v) => u * sh + v * ch;
      const sway = (u) => Math.max(0, (6 - u) / 54) * 5.5 * Math.sin(ph - u * 0.13);
      const W = (v) => (flash ? "#fff" : v),
        edge = "#18241d";
      // ombre sur l'eau
      c.fillStyle = "rgba(10,30,40,.25)";
      {
        const [x, y] = P(-6, 0, -3);
        c.beginPath();
        c.ellipse(
          x,
          y,
          46 * k * Math.max(0.35, Math.abs(ch)) + 14 * k,
          12 * k * K + 6 * k * Math.abs(sh),
          Math.atan2(sh * K, ch) * (Math.abs(ch) > 0.2 ? 1 : 0),
          0,
          7,
        );
        c.fill();
      }
      const nodes = [
        [-48, 0.7, 0.6],
        [-43, 1.2, 1],
        [-38, 1.8, 1.5],
        [-32, 2.5, 2.1],
        [-26, 3.3, 2.7],
        [-20, 4.3, 3.3],
        [-13, 5.3, 4],
        [-6, 5.9, 4.4],
        [1, 6, 4.5],
        [7, 5.6, 4.2],
        [12, 4.6, 3.5],
        [16, 4.3, 3.2],
        [20, 3.5, 2.5],
        [24, 2.8, 1.9],
        [28, 2.4, 1.6],
        [32, 2.1, 1.4],
        [35.5, 1.7, 1.2],
      ];
      const items = [];
      // corps (et mâchoire supérieure)
      for (const [u, rv, rw] of nodes) {
        const v = sway(u),
          wc = u > 15 ? 0.6 : 0;
        items.push({ d: depth(u, v), kind: "n", u, v, w: wc, rv, rw: rw * 1.25 });
      }
      // mâchoire inférieure qui s'ouvre
      const ja = jaw * 0.55 + Math.max(0, Math.sin(ph * 0.35)) * 0.05;
      for (const [u, rv, rw] of nodes.filter((n) => n[0] >= 16)) {
        const du = u - 15,
          w = -1.5 - du * Math.sin(ja),
          uu = 15 + du * Math.cos(ja);
        items.push({ d: depth(uu, 0) - 0.05, kind: "j", u: uu, v: 0, w, rv: rv * 0.88, rw: rw * 0.5 });
      }
      // pattes
      for (const [hu, ofs] of [
        [-11, 0],
        [8, Math.PI],
      ])
        for (const sd of [-1, 1]) {
          const sw = Math.sin(ph * 0.8 + ofs + (sd > 0 ? Math.PI : 0)),
            v0 = sd * 5,
            u0 = hu + sway(hu) * 0;
          items.push({
            d: depth(hu, sd * 7),
            kind: "leg",
            hip: [u0, v0 + sway(hu), 0],
            knee: [u0 + sw * 3, sd * 9 + sway(hu), -1.5],
            foot: [u0 + sw * 4.6, sd * 10.5 + sway(hu), -4.2],
          });
        }
      // yeux
      for (const sd of [-1, 1])
        items.push({ d: depth(17.5, sd * 2.4) + 0.3, kind: "eye", u: 17.5, v: sd * 2.4, w: 3.4 });
      items.sort((a, b) => a.d - b.d);
      const el = (it) =>
        rigEllipsoid(
          c,
          ...P(it.u, it.v, it.w),
          (it.kind === "j" ? 3.6 : 4.4) * k,
          it.rv * k,
          it.rw * k,
          ch,
          sh,
          K,
        );
      // passe 1 : contour extérieur
      c.fillStyle = edge;
      for (const it of items)
        if (it.kind === "n" || it.kind === "j") {
          const [x, y, a, b, th] = el(it);
          c.beginPath();
          c.ellipse(x, y, a + 0.9, b + 0.9, th, 0, 7);
          c.fill();
        }
      // passe 2 : remplissage dans l'ordre de profondeur
      for (const it of items) {
        if (it.kind === "n" || it.kind === "j") {
          const [x, y, a, b, th] = el(it);
          const g = c.createLinearGradient(x, y - b, x, y + b);
          g.addColorStop(0, W(it.kind === "j" ? "#9d9b72" : "#3f5e48"));
          g.addColorStop(0.55, W(it.kind === "j" ? "#b9b48c" : "#557a5b"));
          g.addColorStop(1, W("#c9c39a"));
          c.fillStyle = g;
          c.beginPath();
          c.ellipse(x, y, a, b, th, 0, 7);
          c.fill();
          if (it.kind === "n" && it.u > -40 && it.u < 12) {
            const [bx, by] = P(it.u - 1.3, it.v, it.w + it.rw),
              [ex, ey] = P(it.u + 1.3, it.v, it.w + it.rw),
              [tx, ty] = P(it.u, it.v, it.w + it.rw + 2.6);
            c.fillStyle = W("#2a4232");
            c.strokeStyle = edge;
            c.lineWidth = 0.7;
            c.beginPath();
            c.moveTo(bx, by);
            c.lineTo(tx, ty);
            c.lineTo(ex, ey);
            c.closePath();
            c.fill();
            c.stroke();
          }
          if (it.kind === "n" && it.u >= 18 && it.u < 34) {
            for (const sd of [-1, 1]) {
              const [x1, y1] = P(it.u, it.v + sd * it.rv * 0.85, it.w - it.rw * 0.55),
                [x2, y2] = P(it.u, it.v + sd * it.rv * 0.85, it.w - it.rw * 0.55 - 1.6 - jaw * 1.2);
              c.strokeStyle = W("#f4ecd3");
              c.lineWidth = 1.1 * k;
              c.beginPath();
              c.moveTo(x1, y1);
              c.lineTo(x2, y2);
              c.stroke();
            }
          }
          if (it.kind === "n" && !flash && it.u > -14 && it.u < 10 && Math.abs(it.u % 7) < 1) {
            for (const sd of [-1, 1]) {
              if (depth(it.u, sd) < depth(it.u, 0) && Math.abs(ch) < 0.95) continue;
              const [x, y] = P(it.u, it.v + sd * it.rv * 0.9, it.w);
              mpGlowDot(c, x, y, 2.6 * k, "120,255,220", 0.6 + 0.3 * Math.sin(gameTime * 3 + it.u));
            }
          }
        } else if (it.kind === "leg") {
          const p = it.hip,
            q = it.knee,
            f = it.foot,
            [x0, y0] = P(...p),
            [x1, y1] = P(...q),
            [x2, y2] = P(...f);
          c.lineCap = "round";
          c.lineJoin = "round";
          c.strokeStyle = edge;
          c.lineWidth = 3.6 * k;
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
          c.lineTo(x2, y2);
          c.stroke();
          c.strokeStyle = W("#4a6d51");
          c.lineWidth = 2.2 * k;
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
          c.lineTo(x2, y2);
          c.stroke();
          c.fillStyle = W("#2f4a37");
          for (const a of [-0.5, 0, 0.5]) {
            c.beginPath();
            c.arc(x2 + Math.cos(a + h) * 1.6 * k, y2 + Math.sin(a + h) * 1.6 * k * K, 0.8 * k, 0, 7);
            c.fill();
          }
        } else if (it.kind === "eye") {
          const [x, y] = P(it.u, it.v, it.w);
          if (rigBlink(s) && !s.preview) {
            c.strokeStyle = "#141a10";
            c.lineWidth = 1 * k;
            c.beginPath();
            c.moveTo(x - 1.8 * k, y);
            c.quadraticCurveTo(x, y + 0.8 * k, x + 1.8 * k, y);
            c.stroke();
            continue;
          }
          iconOval(c, x, y, 1.9 * k, 1.4 * k, W("#4c6e52"), 0, edge);
          if (!flash) mpGlowDot(c, x, y - 0.3 * k, 4.2 * k, "170,255,120", 0.75);
          iconOval(c, x, y - 0.3 * k, 1.1 * k, 0.8 * k, "#d9ff7a");
          iconOval(c, x, y - 0.3 * k, 0.3 * k, 0.7 * k, "#141a10");
        }
      }
    }
    // ===== Moteur commun des monstres articulés (même principe que le Crocodile) =====
    function drawRigMonster(c, s, X, Y, k, flash, S) {
      const h = s.h || 0,
        ch = Math.cos(h),
        sh = Math.sin(h),
        K = 0.62,
        ph = gameTime * (S.speed || 5) + (s.seed || 0),
        jaw = Math.min(1, s.jaw || 0);
      const W = (v) => (flash ? "#fff" : v),
        edge = S.edge || "#18241d";
      const swayV = (u) => {
        const a = S.sway || [0, 0, 1, 0.13];
        const A = a[0] * Math.min(1, Math.max(0, (a[1] - u) / a[2]));
        return A * Math.sin(ph - u * a[3]);
      };
      const humpW = (u) => (S.hump && u < S.hump[1] ? S.hump[0] * Math.sin(ph * 0.8 - u * S.hump[2]) : 0);
      const P = (u, v, w) => [X + (u * ch - v * sh) * k, Y + ((u * sh + v * ch) * K - w) * k];
      const D = (u, v) => u * sh + v * ch;
      const lift = S.lift ? S.lift(ph, s) : 0;
      const at = (u) => ({ v: swayV(u), w: humpW(u) + lift });
      const items = [];
      const add = (d, draw) => items.push({ d, draw });
      // ombre
      {
        const [x, y] = P((S.len[0] + S.len[1]) / 2, 0, -3),
          L = (S.len[1] - S.len[0]) / 2;
        c.fillStyle = "rgba(10,30,40,.24)";
        c.beginPath();
        c.ellipse(
          x,
          y,
          (L * Math.abs(ch) + S.wid * Math.abs(sh)) * k,
          (L * Math.abs(sh) * K + S.wid * Math.abs(ch) * K) * k + 3 * k,
          0,
          0,
          7,
        );
        c.fill();
      }
      // nœuds du corps
      // Remous à la ligne d'eau autour du corps (pas pour ce qui vole)
      if (!S.flying && !flash) {
        for (let i = 0; i < 2; i++) {
          const q = (gameTime * 0.7 + i * 0.5 + (s.seed || 0) * 0.01) % 1,
            [x, y] = P((S.len[0] + S.len[1]) / 2, 0, -0.5),
            L = ((S.len[1] - S.len[0]) / 2) * (1 + q * 0.35),
            Wd = S.wid * (1 + q * 0.6);
          c.strokeStyle = `rgba(225,245,250,${0.35 * (1 - q)})`;
          c.lineWidth = 1.1;
          c.beginPath();
          c.ellipse(
            x,
            y,
            (L * Math.abs(ch) + Wd * 0.5 * Math.abs(sh)) * k,
            (L * Math.abs(sh) * K + Wd * 0.5 * Math.abs(ch) * K) * k,
            0,
            0,
            7,
          );
          c.stroke();
        }
      }
      // colonne lissée : les nœuds sont interpolés tous les 1,6 unités pour éviter l'effet « perles »
      if (!S.dense) {
        S.dense = [];
        for (let i = 0; i < S.nodes.length; i++) {
          const A = S.nodes[i],
            B = S.nodes[i + 1];
          const [u, rv, rw, w0 = 0, ci = 0] = A;
          S.dense.push([u, rv, rw, w0, ci]);
          if (!B) break;
          const n = Math.max(1, Math.round((B[0] - u) / 1.6));
          for (let j = 1; j < n; j++) {
            const f = j / n;
            S.dense.push([
              u + (B[0] - u) * f,
              rv + (B[1] - rv) * f,
              rw + (B[2] - rw) * f,
              w0 + ((B[3] || 0) - w0) * f,
              f < 0.5 ? ci : B[4] || 0,
            ]);
          }
        }
      }
      const nodes = S.dense.map(([u, rv, rw, w0, ci]) => {
        const a = at(u);
        return { u, v: a.v, w: w0 + a.w, rv, rw, ci };
      });
      for (const n of nodes)
        n.el = rigEllipsoid(c, ...P(n.u, n.v, n.w), (S.ru || 4.4) * 0.62 * k, n.rv * k, n.rw * k, ch, sh, K);
      const colors = S.colors;
      for (const n of nodes)
        add(D(n.u, n.v), () => {
          const [x, y, a, b, th] = n.el,
            col = colors[n.ci] || colors[0];
          const g = c.createLinearGradient(x, y - b, x, y + b);
          g.addColorStop(0, W(col[0]));
          g.addColorStop(0.5, W(col[1]));
          g.addColorStop(0.78, W(col[1]));
          g.addColorStop(1, W(col[2]));
          c.fillStyle = g;
          c.beginPath();
          c.ellipse(x, y, a, b, th, 0, 7);
          c.fill();
        });
      // nageoires dans le plan vertical (dorsales, caudale verticale)
      const vfin = (pts, col, dd = 0) => {
        const u0 = pts.reduce((m, p) => m + p[0], 0) / pts.length;
        add(D(u0, at(u0).v) + dd, () => {
          c.beginPath();
          pts.forEach(([u, w], i) => {
            const a = at(u),
              [x, y] = P(u, a.v, w + a.w);
            i ? c.lineTo(x, y) : c.moveTo(x, y);
          });
          c.closePath();
          c.fillStyle = W(col);
          c.fill();
          c.strokeStyle = edge;
          c.lineWidth = 0.8;
          c.lineJoin = "round";
          c.stroke();
          if (Math.abs(sh) > 0.6) {
            c.strokeStyle = W(col);
            c.lineWidth = (Math.abs(sh) - 0.6) * 4 * k;
            c.stroke();
            c.strokeStyle = edge;
            c.lineWidth = 0.6;
            c.stroke();
          }
        });
      }; // de face, la nageoire garde un peu d'épaisseur
      // nageoires plates dans le plan horizontal (pectorales, nageoires de morse, caudale horizontale) ; flap = battement
      const hfin = (u0, v0, w0, pts, col, flap = 0, sd = 1) => {
        add(D(u0, v0 * sd) + (S.finDepth || 0), () => {
          const a = at(u0);
          c.beginPath();
          pts.forEach(([du, dv], i) => {
            const ang = flap,
              vv = v0 * sd + dv * sd * Math.cos(ang),
              ww = w0 - Math.abs(dv) * Math.sin(ang);
            const [x, y] = P(u0 + du, a.v + vv, ww + a.w);
            i ? c.lineTo(x, y) : c.moveTo(x, y);
          });
          c.closePath();
          c.fillStyle = W(col);
          c.fill();
          c.strokeStyle = edge;
          c.lineWidth = 0.8;
          c.lineJoin = "round";
          c.stroke();
        });
      };
      // patte articulée (hanche, genou, pied) qui pagaie
      const leg = (hu, sd, ofs, col, len = 1) => {
        const a = at(hu),
          sw = Math.sin(ph * 0.8 + ofs + (sd > 0 ? Math.PI : 0)),
          v0 = sd * S.wid * 0.42;
        add(D(hu, sd * S.wid * 0.7), () => {
          const p0 = P(hu, a.v + v0, a.w),
            p1 = P(hu + sw * 3 * len, a.v + sd * (S.wid * 0.42 + 4 * len), a.w - 1.5 * len),
            p2 = P(hu + sw * 4.6 * len, a.v + sd * (S.wid * 0.42 + 5.5 * len), a.w - 4 * len);
          c.lineCap = "round";
          c.lineJoin = "round";
          for (const [lw, cl] of [
            [3.4, edge],
            [2.1, W(col)],
          ]) {
            c.strokeStyle = cl;
            c.lineWidth = lw * k * len;
            c.beginPath();
            c.moveTo(...p0);
            c.lineTo(...p1);
            c.lineTo(...p2);
            c.stroke();
          }
        });
      };
      const api = { c, P, D, at, add, vfin, hfin, leg, W, edge, k, ph, jaw, flash, ch, sh, K, s, nodes };
      S.parts(api);
      // gueule qui s'ouvre à l'attaque (coin noir + dents), pour les monstres qui ont S.mouth=[u début, u bout, hauteur]
      if (S.mouth && jaw > 0.05) {
        const [m0, m1, mw] = S.mouth;
        for (const sd of [-1, 1])
          add(D(m1, sd * 1.5) + 0.9, () => {
            const a0 = at(m0),
              a1 = at(m1),
              open = jaw * (m1 - m0) * 0.32;
            const [x0, y0] = P(m0, a0.v + sd * 0.8, mw + a0.w),
              [x1, y1] = P(m1 + 0.8, a1.v + sd * 0.8, mw + open * 0.35 + a1.w),
              [x2, y2] = P(m1, a1.v + sd * 0.8, mw - open + a1.w);
            c.fillStyle = "#3a1418";
            c.strokeStyle = edge;
            c.lineWidth = 0.7;
            c.beginPath();
            c.moveTo(x0, y0);
            c.lineTo(x1, y1);
            c.lineTo(x2, y2);
            c.closePath();
            c.fill();
            c.stroke();
            c.fillStyle = "#f4efe0";
            for (let i = 1; i < 4; i++) {
              const f = i / 4,
                [tx, ty] = P(m0 + (m1 - m0) * f, a0.v + sd * 0.8, mw + open * 0.35 * f + a0.w);
              c.beginPath();
              c.moveTo(tx - 0.7 * k, ty);
              c.lineTo(tx, ty + 1.4 * k);
              c.lineTo(tx + 0.7 * k, ty);
              c.fill();
            }
          });
      }
      items.sort((a, b) => a.d - b.d);
      c.save();
      if (S.alpha && !flash) c.globalAlpha *= S.alpha;
      c.fillStyle = edge;
      for (const n of nodes) {
        const [x, y, a, b, th] = n.el;
        c.beginPath();
        c.ellipse(x, y, a + 0.9, b + 0.9, th, 0, 7);
        c.fill();
      }
      for (const it of items) it.draw();
      c.restore();
      if (S.after) S.after(api);
    }
    function rigBlink(s) {
      const q = (gameTime * 0.35 + (s.seed || 0) * 0.137) % 1;
      return q < 0.045;
    } // Clignement d'yeux
    function rigEye(api, u, v, w, r, iris, glow) {
      const { c, P, D, add, k, W, edge, flash } = api;
      add(D(u, v) + 0.4, () => {
        const [x, y] = P(u, api.at(u).v + v, w + api.at(u).w);
        if (rigBlink(api.s) && !api.s.preview) {
          c.strokeStyle = "#141418";
          c.lineWidth = Math.max(0.8, r * 0.5 * k);
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(x - r * k, y);
          c.quadraticCurveTo(x, y + r * 0.5 * k, x + r * k, y);
          c.stroke();
          return;
        }
        if (glow && !flash) mpGlowDot(c, x, y, r * 3.2 * k, glow, 0.75);
        iconOval(c, x, y, r * k, r * 0.8 * k, W(iris), 0, "#141418");
        iconOval(c, x + 0.15 * k, y, r * 0.35 * k, r * 0.7 * k, "#120f12");
      });
    }
    // Crabes articulés (8 pattes qui marchent, pinces qui s'ouvrent, yeux pédonculés) et hydre à trois cous
    function crabSpec(o) {
      const z = o.size;
      return {
        len: [-12 * z, 22 * z],
        wid: 22 * z,
        speed: 7,
        ru: 9 * z,
        sway: [0, 0, 1, 0.1],
        mouth: null,
        colors: [o.body],
        nodes: [
          [-8 * z, 9 * z, 4.5 * z, 2 * z],
          [-2 * z, 12 * z, 6 * z, 2.6 * z],
          [4 * z, 11 * z, 5.6 * z, 2.6 * z],
          [9 * z, 7 * z, 4 * z, 2.2 * z],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, flash, jaw, edge } = a;
          for (const [i, u] of [-7, -2.5, 2, 6].map((u, i) => [i, u * z]))
            for (const sd of [-1, 1]) {
              const sw = Math.sin(ph * 1.1 + i * 1.3 + (sd > 0 ? 0 : Math.PI));
              add(D(u, sd * 14 * z), () => {
                const p0 = P(u, sd * 9 * z, 2 * z),
                  p1 = P(u + sw * 2.4 * z, sd * 15 * z, 4.5 * z),
                  p2 = P(u + sw * 3.6 * z, sd * 20 * z, -2 * z);
                c.lineCap = "round";
                c.lineJoin = "round";
                for (const [lw, cl] of [
                  [3.2, edge],
                  [2, W(o.leg)],
                ]) {
                  c.strokeStyle = cl;
                  c.lineWidth = lw * k * z;
                  c.beginPath();
                  c.moveTo(...p0);
                  c.lineTo(...p1);
                  c.lineTo(...p2);
                  c.stroke();
                }
              });
            }
          for (const sd of [-1, 1]) {
            const op = 0.25 + jaw * 0.55 + 0.08 * Math.sin(ph * 0.7 + (sd > 0 ? 0 : 1));
            add(D(16 * z, sd * 9 * z) + 0.3, () => {
              const s0 = P(7 * z, sd * 8 * z, 3 * z),
                e0 = P(12 * z, sd * 13 * z, 4 * z),
                h0 = P(17 * z, sd * 10 * z, 3.5 * z);
              c.lineCap = "round";
              for (const [lw, cl] of [
                [4.4, edge],
                [3, W(o.claw)],
              ]) {
                c.strokeStyle = cl;
                c.lineWidth = lw * k * z;
                c.beginPath();
                c.moveTo(...s0);
                c.lineTo(...e0);
                c.lineTo(...h0);
                c.stroke();
              }
              const fing = (sgn, len) => {
                const pts = [
                  [17 * z, sd * 10 * z, 3.5 * z],
                  [
                    17 * z + len * Math.cos(sgn * op) * z,
                    sd * (10 + len * Math.sin(sgn * op) * sd) * z,
                    3.5 * z,
                  ],
                  [
                    17 * z + len * 0.9 * Math.cos(sgn * op) * z,
                    sd * (10 + len * 0.9 * Math.sin(sgn * op) * sd) * z + sgn * sd * 1.6 * z,
                    3.5 * z,
                  ],
                ];
                c.beginPath();
                pts.forEach((p, i) => {
                  const [x, y] = P(...p);
                  i ? c.lineTo(x, y) : c.moveTo(x, y);
                });
                c.closePath();
                c.fillStyle = W(o.claw);
                c.fill();
                c.strokeStyle = edge;
                c.lineWidth = 0.8;
                c.stroke();
              };
              const [hx, hy, ra, rb, th] = rigEllipsoid(
                c,
                ...h0,
                4.2 * k * z,
                3.2 * k * z,
                2.6 * k * z,
                a.ch,
                a.sh,
                a.K,
              );
              c.fillStyle = edge;
              c.beginPath();
              c.ellipse(hx, hy, ra + 0.8, rb + 0.8, th, 0, 7);
              c.fill();
              c.fillStyle = W(o.claw);
              c.beginPath();
              c.ellipse(hx, hy, ra, rb, th, 0, 7);
              c.fill();
              fing(-1, 7);
              fing(1, 6);
            });
          }
          for (const sd of [-1, 1])
            add(D(10 * z, sd * 3 * z) + 0.5, () => {
              const b = P(9 * z, sd * 3 * z, 6 * z),
                t2 = P(11 * z, sd * 3.6 * z, 10 * z);
              c.strokeStyle = edge;
              c.lineWidth = 1.6 * k * z;
              c.beginPath();
              c.moveTo(...b);
              c.lineTo(...t2);
              c.stroke();
              c.strokeStyle = W(o.leg);
              c.lineWidth = 0.9 * k * z;
              c.stroke();
              iconOval(c, t2[0], t2[1], 1.6 * k * z, 1.6 * k * z, "#1b1416", 0, edge);
              iconOval(c, t2[0] - 0.4 * k * z, t2[1] - 0.5 * k * z, 0.5 * k * z, 0.5 * k * z, "#fff");
            });
          if (o.armor)
            for (const [u, v] of [
              [-6, -6],
              [-6, 6],
              [0, -8],
              [0, 8],
              [4, -5],
              [4, 5],
              [-2, 0],
            ])
              add(D(u * z, v * z) + 0.2, () => {
                const [x, y] = P(u * z, v * z, 8.4 * z),
                  [x1, y1] = P(u * z, v * z, 11.4 * z);
                c.fillStyle = W("#3a2f35");
                c.strokeStyle = edge;
                c.lineWidth = 0.6;
                c.beginPath();
                c.moveTo(x - 1.4 * k * z, y);
                c.lineTo(x1, y1);
                c.lineTo(x + 1.4 * k * z, y);
                c.closePath();
                c.fill();
                c.stroke();
              });
          if (o.volcano)
            add(D(-2 * z, 0) + 0.6, () => {
              const [bx, by] = P(-2 * z, 0, 8 * z),
                [tx, ty] = P(-2 * z, 0, 15 * z);
              c.fillStyle = W("#5a2a22");
              c.strokeStyle = edge;
              c.lineWidth = 0.8;
              c.beginPath();
              c.moveTo(bx - 6 * k * z, by);
              c.lineTo(tx - 2 * k * z, ty);
              c.lineTo(tx + 2 * k * z, ty);
              c.lineTo(bx + 6 * k * z, by);
              c.closePath();
              c.fill();
              c.stroke();
              if (!flash) {
                mpGlowDot(c, tx, ty, 6 * k * z, "255,140,50", 0.8);
                c.save();
                c.globalCompositeOperation = "lighter";
                c.strokeStyle = `rgba(255,120,40,${0.6 + 0.3 * Math.sin(gameTime * 3)})`;
                c.lineWidth = 0.9 * k * z;
                c.beginPath();
                for (const [u, v] of [
                  [-6, -5],
                  [2, -7],
                  [-5, 6],
                  [3, 6],
                ]) {
                  const [x, y] = P(u * z, v * z, 7 * z);
                  c.moveTo(tx, ty + 2 * k);
                  c.lineTo(x, y);
                }
                c.stroke();
                c.restore();
                for (let i = 0; i < 3; i++) {
                  const q = (gameTime * 0.6 + i / 3) % 1;
                  mpGlowDot(
                    c,
                    tx - q * 3 * k,
                    ty - q * 16 * k * z,
                    (2 + q * 5) * k * z,
                    "110,95,90",
                    0.5 * (1 - q),
                  );
                }
              }
            });
        },
      };
    }
    function hydraSpec() {
      return {
        len: [-20, 20],
        wid: 26,
        speed: 3,
        ru: 8,
        sway: [0, 0, 1, 0.1],
        colors: [["#587891", "#668395", "#9ab3bf"]],
        nodes: [
          [-18, 4, 3, 1],
          [-12, 9, 6, 2],
          [-4, 13, 8.5, 3],
          [4, 13.5, 9, 3],
          [11, 10, 7, 2.5],
          [16, 5, 3.5, 1.4],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, flash, edge, s, ch, sh, K } = a;
          const X = P(0, 0, 0);
          for (let u = -10; u <= 10; u += 5)
            a.vfin(
              [
                [u - 2, 9.4],
                [u, 13],
                [u + 2, 9.6],
              ],
              "#3c566a",
            );
          (s.heads || []).forEach((hd, i) => {
            if (hd.hp <= 0) return;
            const hw = 26 + Math.sin(ph * 0.8 + i) * 2.5 - (i === 1 ? 0 : 3);
            let su, sv;
            if (hd.x != null && !s.preview) {
              const dx = (hd.x - s.segs[0].x) / k,
                dy = (hd.y - s.segs[0].y) / k,
                dep = (dy + hw * 0.35) / K;
              su = dx * ch + dep * sh;
              sv = -dx * sh + dep * ch;
            } else {
              su = 12 + Math.cos(hd.o) * 10;
              sv = Math.sin(hd.o) * 16;
            }
            const bu = 8,
              bv = (i - 1) * 6,
              N = 12,
              col = ["#668395", "#77999c", "#587891"][i % 3];
            for (let j = 0; j <= N; j++) {
              const f = j / N,
                u = bu + (su - bu) * f,
                v = bv + (sv - bv) * f,
                w =
                  5 + (hw - 5) * Math.sin((f * Math.PI) / 2) + Math.sin(ph * 1.3 + i + f * 3) * 1.6 * (1 - f),
                r = 4.4 - f * 1.6;
              add(D(u, v) + 0.01 * j, () => {
                const [x, y, ra, rb, th] = rigEllipsoid(
                  c,
                  ...P(u, v, w),
                  r * 1.4 * k,
                  r * k,
                  r * k,
                  ch,
                  sh,
                  K,
                );
                c.fillStyle = edge;
                c.beginPath();
                c.ellipse(x, y, ra + 0.8, rb + 0.8, th, 0, 7);
                c.fill();
                c.fillStyle = W(col);
                c.beginPath();
                c.ellipse(x, y, ra, rb, th, 0, 7);
                c.fill();
              });
            }
            const dirU = su - bu,
              dirV = sv - bv,
              L = Math.hypot(dirU, dirV) || 1,
              fu = dirU / L,
              fv = dirV / L,
              strike = Math.min(1, hd.strike || 0);
            add(D(su, sv) + 0.5, () => {
              const hx = su + fu * 2,
                hv = sv + fv * 2;
              const [x, y, ra, rb, th] = rigEllipsoid(
                c,
                ...P(hx, hv, hw),
                5 * k,
                3.6 * k,
                3.2 * k,
                ch,
                sh,
                K,
              );
              c.fillStyle = edge;
              c.beginPath();
              c.ellipse(x, y, ra + 0.9, rb + 0.9, th, 0, 7);
              c.fill();
              c.fillStyle = hd.flash > 0 ? "#fff" : W("#89a5a8");
              c.beginPath();
              c.ellipse(x, y, ra, rb, th, 0, 7);
              c.fill();
              const tip = P(hx + fu * 7, hv + fv * 7, hw - 1),
                up = P(hx + fu * 5, hv + fv * 5, hw + 1.2 + strike * 2),
                dn = P(hx + fu * 5, hv + fv * 5, hw - 2.4 - strike * 3);
              c.fillStyle = W("#7d9a9e");
              c.strokeStyle = edge;
              c.lineWidth = 0.8;
              c.beginPath();
              c.moveTo(x, y - 1.5 * k);
              c.lineTo(...up);
              c.lineTo(...tip);
              c.closePath();
              c.fill();
              c.stroke();
              c.fillStyle = "#3a1418";
              c.beginPath();
              c.moveTo(x, y);
              c.lineTo(...tip);
              c.lineTo(...dn);
              c.closePath();
              c.fill();
              c.stroke();
              for (const sd of [-1, 1]) {
                const [ex, ey] = P(hx - fu * 0.5 - fv * sd * 2.2, hv - fv * 0.5 + fu * sd * 2.2, hw + 2.2);
                if (!flash) mpGlowDot(c, ex, ey, 3 * k, "255,210,120", 0.7);
                iconOval(c, ex, ey, 1 * k, 0.8 * k, "#f8cd82", 0, "#534544");
              }
              for (const sd of [-1, 1]) {
                const [x1, y1] = P(hx - fu * 2 - fv * sd * 1.6, hv - fv * 2 + fu * sd * 1.6, hw + 2.6),
                  [x2, y2] = P(hx - fu * 6 - fv * sd * 2.4, hv - fv * 6 + fu * sd * 2.4, hw + 6);
                c.strokeStyle = W("#3c566a");
                c.lineWidth = 1.3 * k;
                c.beginPath();
                c.moveTo(x1, y1);
                c.lineTo(x2, y2);
                c.stroke();
              }
              if (!s.preview && hd.hp < hd.max) {
                const [bx, by] = P(hx, hv, hw + 9);
                hpBar(bx, by, 24, hd.hp / hd.max);
              }
            });
          });
        },
      };
    }
    const RIG_SPECS = {
      11: crabSpec({
        body: ["#7a3a2c", "#9c4a35", "#d98a5a"],
        leg: "#8a4030",
        claw: "#b0503a",
        size: 1.25,
        volcano: true,
      }), // Crabe-volcan
      16: crabSpec({ body: ["#b8885a", "#d4a36e", "#ecd2a6"], leg: "#a87a4e", claw: "#c99560", size: 0.6 }), // Crabe de rivage
      27: crabSpec({
        body: ["#5a4a52", "#7a6670", "#b6a3ab"],
        leg: "#4f4148",
        claw: "#8a7480",
        size: 1.15,
        armor: true,
      }), // Crabe cuirassé
      15: {
        // Raie-tonnerre : grandes ailes qui ondulent, queue-fouet, éclairs sur le dos
        len: [-40, 18],
        wid: 30,
        speed: 3.4,
        ru: 5,
        sway: [1.2, -6, 30, 0.1],
        colors: [["#4b5a86", "#5a6a99", "#c9d2e6"]],
        nodes: [
          [-8, 2.2, 2],
          [-3, 4.4, 2.8],
          [3, 5.4, 3.2],
          [9, 5, 3],
          [13, 4, 2.4],
          [16, 2.6, 1.6],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, hfin, flash, at } = a;
          for (const sd of [-1, 1])
            hfin(
              2,
              4,
              0.5,
              [
                [10, 0],
                [4, 8],
                [-2, 18],
                [-6, 24],
                [-9, 20],
                [-10, 8],
                [-9, 0],
              ],
              "#5a6a99",
              0.32 * Math.sin(ph * 0.9) - 0.05,
              sd,
            );
          for (const sd of [-1, 1])
            hfin(
              15,
              2,
              0.5,
              [
                [0, 0],
                [5, 1.5],
                [4, 3],
                [0, 2.5],
              ],
              "#4b5a86",
              0,
              sd,
            );
          add(D(-20, 0) - 0.2, () => {
            c.strokeStyle = W("#3a4670");
            c.lineWidth = 1.4 * k;
            c.lineCap = "round";
            c.beginPath();
            for (let j = 0; j <= 12; j++) {
              const u = -8 - j * 2.6,
                vv = Math.sin(ph - j * 0.5) * j * 0.35,
                [x, y] = P(u, at(u).v + vv, 0.5);
              j ? c.lineTo(x, y) : c.moveTo(x, y);
            }
            c.stroke();
          });
          if (!flash)
            add(D(3, 0) + 0.5, () => {
              c.save();
              c.globalCompositeOperation = "lighter";
              c.strokeStyle = `rgba(190,235,255,${0.55 + 0.35 * Math.sin(gameTime * 6)})`;
              c.lineWidth = 1.1 * k;
              c.beginPath();
              for (const sd of [-1, 1]) {
                [
                  [0, 1],
                  [4, 6],
                  [1, 10],
                  [5, 16],
                ].forEach(([du, dv], i) => {
                  const [x, y] = P(-2 + du, sd * dv, 3.4);
                  i ? c.lineTo(x, y) : c.moveTo(x, y);
                });
              }
              c.stroke();
              c.restore();
            });
          rigEye(a, 14, 3.2, 2, 0.9, "#e6f2ff", "190,235,255");
          rigEye(a, 14, -3.2, 2, 0.9, "#e6f2ff", "190,235,255");
        },
      },
      23: {
        // Albatros d'orage : vole au-dessus de l'eau, grandes ailes qui battent, bec crochu
        flying: true,
        len: [-14, 16],
        wid: 36,
        speed: 5,
        ru: 4,
        sway: [0, 0, 1, 0.1],
        colors: [
          ["#e8e6e3", "#d4d0cb", "#a9a39c"],
          ["#4d5b79", "#5d6b89", "#8a96ad"],
        ],
        nodes: [
          [-12, 1.6, 1.2, 22, 1],
          [-7, 3.2, 2.8, 22],
          [-1, 4, 3.4, 22],
          [5, 3.4, 3, 22.4],
          [9, 2.4, 2.4, 23],
          [12, 2.2, 2.2, 23.6],
          [14.5, 1.2, 1, 23],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, hfin, flash } = a;
          const flap = 0.16 + 0.3 * Math.sin(ph * 1.2);
          for (const sd of [-1, 1])
            hfin(
              1,
              3,
              22,
              [
                [5, 0],
                [2, 10],
                [0, 22],
                [-3, 34],
                [-7, 30],
                [-6, 16],
                [-4, 0],
              ],
              "#4d5b79",
              -flap,
              sd,
            );
          for (const sd of [-1, 1])
            hfin(
              1,
              3,
              22.2,
              [
                [4, 0],
                [1.5, 9],
                [-0.5, 20],
                [-3, 0],
              ],
              "#d4d0cb",
              -flap,
              sd,
            );
          add(D(-13, 0), () => {
            const [x0, y0] = P(-12, -2.5, 22),
              [x1, y1] = P(-17, 0, 21.6),
              [x2, y2] = P(-12, 2.5, 22);
            c.fillStyle = W("#5d6b89");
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
          add(D(16, 0) + 0.5, () => {
            const [x0, y0] = P(14, 0.0, 23.4),
              [x1, y1] = P(18.5, 0, 22.6),
              [x2, y2] = P(17.5, 0, 21.4);
            c.fillStyle = W("#e8c36a");
            c.strokeStyle = "#7a5a20";
            c.lineWidth = 0.6;
            c.beginPath();
            c.moveTo(x0, y0);
            c.lineTo(x1, y1);
            c.lineTo(x2, y2);
            c.closePath();
            c.fill();
            c.stroke();
          });
          rigEye(a, 12.5, 1.6, 24.2, 0.7, "#20232c");
          rigEye(a, 12.5, -1.6, 24.2, 0.7, "#20232c");
          if (!flash && Math.sin(gameTime * 5) > 0.7)
            add(D(0, 0) + 2, () => {
              const [x, y] = P(-2, 0, 30);
              c.strokeStyle = "rgba(200,235,255,.85)";
              c.lineWidth = 1 * k;
              c.beginPath();
              c.moveTo(x, y);
              c.lineTo(x + 2 * k, y - 3 * k);
              c.lineTo(x - 1 * k, y - 5 * k);
              c.lineTo(x + 1.5 * k, y - 9 * k);
              c.stroke();
            });
        },
      },
      18: {
        // Poulpe à encre : tête-manteau, huit bras qui ondulent derrière, nuage d'encre
        len: [-28, 12],
        wid: 16,
        speed: 4,
        ru: 6,
        sway: [0, 0, 1, 0.1],
        colors: [["#9d76a0", "#8d6389", "#6a4a70"]],
        nodes: [
          [-6, 6, 6.6, 4],
          [-1, 7, 7, 4.5],
          [4, 6, 5.6, 3.6],
          [8, 4.4, 4, 2.6],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, flash } = a;
          for (let i = 0; i < 8; i++) {
            const an = (i / 7 - 0.5) * 2.6,
              v0 = Math.sin(an) * 4.5;
            add(D(4, v0 * 1.4) - 0.3 + (Math.abs(an) > 1 ? 0.4 : 0), () => {
              const pts = [];
              for (let j = 0; j <= 10; j++) {
                const u = 6 - j * 3.2 + Math.cos(an) * 0,
                  vv = v0 * (1 + j * 0.22) + Math.sin(ph * 1.2 - j * 0.7 + i) * j * 0.45,
                  ww = 1 - j * 0.15 + Math.sin(ph - j * 0.5 + i) * 0.8;
                pts.push(P(u, vv, ww));
              }
              c.lineCap = "round";
              for (const [lw, col] of [
                [3.6 - 0, "#4a2f4f"],
                [2.4, W("#8d6389")],
              ]) {
                c.strokeStyle = col;
                c.lineWidth = lw * k;
                c.beginPath();
                pts.forEach(([x, y], j) => {
                  if (j) c.lineTo(x, y);
                  else c.moveTo(x, y);
                });
                c.stroke();
              }
              c.fillStyle = W("#e8c9df");
              for (let j = 2; j < 9; j += 2) {
                const [x, y] = pts[j];
                c.beginPath();
                c.arc(x, y + 0.6 * k, 0.55 * k, 0, 7);
                c.fill();
              }
            });
          }
          rigEye(a, 6, 3.6, 6.4, 1.4, "#f3e08a");
          rigEye(a, 6, -3.6, 6.4, 1.4, "#f3e08a");
        },
        after(a) {
          if (a.flash || a.jaw < 0.3) return;
          const { c, P, k } = a;
          for (let i = 0; i < 4; i++) {
            const q = (gameTime * 0.9 + i / 4) % 1,
              [x, y] = P(-14 - q * 12, (i - 1.5) * 3, 2);
            c.fillStyle = `rgba(25,15,30,${0.5 * (1 - q)})`;
            c.beginPath();
            c.arc(x, y, (3 + q * 5) * k, 0, 7);
            c.fill();
          }
        },
      },
      29: {
        // Baudroie miroir : écailles-miroirs, gueule énorme, lanterne turquoise
        len: [-24, 24],
        wid: 16,
        speed: 4,
        ru: 4.6,
        sway: [2.4, 0, 24, 0.15],
        mouth: [9, 24, -1],
        colors: [["#2e3b5a", "#3a4a6e", "#7d8db0"]],
        nodes: [
          [-23, 1, 1.4],
          [-18, 2.2, 2.8],
          [-12, 4, 4.6],
          [-6, 6.4, 6.6],
          [0, 9.4, 9.4],
          [6, 11, 11],
          [12, 11.4, 11],
          [17, 10, 9],
          [21, 7, 6],
          [23.5, 3.6, 3],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, hfin, flash } = a;
          a.vfin(
            [
              [-23, 0],
              [-30, 7],
              [-28, 0],
              [-30, -6],
              [-23, -1],
            ],
            "#2e3b5a",
          );
          a.vfin(
            [
              [-6, 6.4],
              [-3, 11],
              [2, 9],
            ],
            "#2e3b5a",
          );
          for (const sd of [-1, 1])
            hfin(
              4,
              8,
              -3,
              [
                [-2, 0],
                [-4, 5],
                [0, 8],
                [3, 5],
                [2, 0],
              ],
              "#2e3b5a",
              0.4 * Math.sin(ph * 1.5 + (sd > 0 ? 0 : Math.PI)),
              sd,
            );
          if (!flash)
            for (const [u, v, w] of [
              [-4, 4, 5],
              [3, 6, 6],
              [8, -5, 7],
              [-1, -6, 4],
              [11, 4, 8],
            ])
              add(D(u, v) + 0.1, () => {
                const at = a.at(u),
                  [x, y] = P(u, at.v + v, w);
                const sh = 0.4 + 0.4 * Math.sin(gameTime * 2.4 + u + v);
                c.fillStyle = `rgba(225,240,255,${sh})`;
                c.beginPath();
                c.moveTo(x - 1.6 * k, y);
                c.lineTo(x, y - 1.2 * k);
                c.lineTo(x + 1.6 * k, y);
                c.lineTo(x, y + 1.2 * k);
                c.closePath();
                c.fill();
              });
          for (const sd of [-1, 1])
            add(D(20, sd * 5) + 0.7, () => {
              const at = a.at(20);
              c.fillStyle = "#f4efe0";
              for (let i = 0; i < 6; i++) {
                const u = 11 + i * 2.2,
                  [x, y] = P(u, at.v + sd * 7.4, -0.8);
                c.beginPath();
                c.moveTo(x - 0.7 * k, y);
                c.lineTo(x, y + 1.8 * k);
                c.lineTo(x + 0.7 * k, y);
                c.fill();
              }
            });
          add(D(24, 0) + 1, () => {
            const at = a.at(14),
              sw = Math.sin(ph * 0.7),
              [x0, y0] = P(13, at.v, 11),
              [x1, y1] = P(20 + sw, at.v, 25),
              [x2, y2] = P(30 + sw * 2, at.v, 19);
            c.strokeStyle = W("#b5c3d6");
            c.lineWidth = 1.2 * k;
            c.lineCap = "round";
            c.beginPath();
            c.moveTo(x0, y0);
            c.quadraticCurveTo(x1, y1, x2, y2);
            c.stroke();
            if (!flash) mpGlowDot(c, x2, y2, 9 * k, "150,255,230", 0.85 + 0.15 * Math.sin(gameTime * 4));
            iconOval(c, x2, y2, 2.2 * k, 2.2 * k, "#c8fff0", "#3a8a7a");
          });
          rigEye(a, 12, 6, 8.6, 1.5, "#f2d46a", "255,220,120");
          rigEye(a, 12, -6, 8.6, 1.5, "#f2d46a", "255,220,120");
        },
      },
      9: {
        // Narval titan
        len: [-34, 46],
        wid: 11,
        speed: 3.8,
        ru: 4.6,
        sway: [2.4, 0, 32, 0.1],
        mouth: [20, 27, -1.4],
        colors: [["#6c8a9c", "#9abaca", "#e6eef2"]],
        nodes: [
          [-32, 1.4, 1.3],
          [-27, 2.6, 2.4],
          [-20, 4.4, 4.2],
          [-12, 6, 5.8],
          [-3, 7, 6.8],
          [6, 7, 6.8],
          [13, 6, 6],
          [19, 4.8, 4.8],
          [24, 3.4, 3.4],
          [27, 2, 2],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, hfin, flash } = a;
          for (const sd of [-1, 1])
            hfin(
              -32,
              0,
              0,
              [
                [0, 0],
                [-4, 5],
                [-9, 10],
                [-7, 3],
                [-1, 0],
              ],
              "#5b7a8c",
              0.3 * Math.sin(ph),
              sd,
            );
          for (const sd of [-1, 1])
            hfin(
              14,
              5.5,
              -3,
              [
                [-2, 0],
                [2, 4],
                [4, 7],
                [0, 3],
                [2, 0],
              ],
              "#5b7a8c",
              0.35 * Math.sin(ph + (sd > 0 ? 0 : Math.PI)),
              sd,
            );
          a.vfin(
            [
              [-6, 6.6],
              [-3, 8.6],
              [2, 6.8],
            ],
            "#5b7a8c",
          );
          for (const [u, v, r] of [
            [-14, 3, 1.4],
            [-6, -4, 1.8],
            [2, 3.5, 1.2],
            [8, -2, 1.5],
            [-20, -1, 1.1],
            [12, 4, 1],
          ])
            add(D(u, v) + 0.1, () => {
              const at = a.at(u),
                [x, y] = P(u, at.v + v, 5.4);
              c.fillStyle = "rgba(40,60,80,.35)";
              c.beginPath();
              c.ellipse(x, y, r * k, r * 0.7 * k, 0, 0, 7);
              c.fill();
            });
          add(D(30, 0) + 0.8, () => {
            const at = a.at(27),
              [x0, y0] = P(26, at.v, 0.8),
              [x1, y1] = P(46, at.v, 2.2);
            c.lineCap = "round";
            c.strokeStyle = "#5d5442";
            c.lineWidth = 2.6 * k;
            c.beginPath();
            c.moveTo(x0, y0);
            c.lineTo(x1, y1);
            c.stroke();
            c.strokeStyle = W("#f3ecd6");
            c.lineWidth = 1.7 * k;
            c.beginPath();
            c.moveTo(x0, y0);
            c.lineTo(x1, y1);
            c.stroke();
            c.strokeStyle = "rgba(120,100,70,.6)";
            c.lineWidth = 0.5 * k;
            for (let i = 1; i < 9; i++) {
              const f = i / 9,
                x = x0 + (x1 - x0) * f,
                y = y0 + (y1 - y0) * f;
              c.beginPath();
              c.moveTo(x - 0.8 * k, y - 0.9 * k);
              c.lineTo(x + 0.8 * k, y + 0.9 * k);
              c.stroke();
            }
            if (!flash) mpGlowDot(c, x1, y1, 4 * k, "200,240,255", 0.5 + 0.3 * Math.sin(gameTime * 3));
          });
          rigEye(a, 21, 4.2, 1, 0.95, "#cfeaff", "190,230,255");
          rigEye(a, 21, -4.2, 1, 0.95, "#cfeaff", "190,230,255");
        },
      },
      13: {
        // Léviathan lunaire
        len: [-60, 34],
        wid: 14,
        speed: 2.6,
        ru: 5,
        sway: [3, 10, 50, 0.08],
        hump: [5, 6, 0.12],
        mouth: [22, 34, 1],
        colors: [
          ["#7d97b0", "#adced5", "#e8f2f4"],
          ["#8aa6bd", "#b9d7dd", "#eef6f7"],
        ],
        nodes: [
          [-60, 1.4, 1.4],
          [-52, 3, 3],
          [-42, 5, 5],
          [-30, 7, 7],
          [-18, 8.5, 8.5],
          [-6, 9, 9],
          [6, 9, 9],
          [16, 8, 8, 0, 1],
          [24, 6.6, 6.2, 0, 1],
          [30, 4.6, 4.2, 0, 1],
          [34, 2.6, 2.4, 0, 1],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, hfin, flash } = a;
          for (let u = -50; u <= 12; u += 6) {
            const at = a.at(u);
            a.vfin(
              [
                [u - 2, 8.6 - Math.abs(u + 20) * 0.06],
                [u, 13.5 - Math.abs(u + 20) * 0.08],
                [u + 2.5, 8.6 - Math.abs(u + 20) * 0.06],
              ],
              "#5b7a92",
            );
          }
          for (const sd of [-1, 1])
            hfin(
              10,
              8,
              -3,
              [
                [-3, 0],
                [2, 6],
                [5, 11],
                [0, 4],
                [3, 0],
              ],
              "#5b7a92",
              0.35 * Math.sin(ph + (sd > 0 ? 0 : Math.PI)),
              sd,
            );
          for (const sd of [-1, 1])
            hfin(
              -60,
              0,
              0,
              [
                [0, 0],
                [-5, 6],
                [-11, 12],
                [-8, 4],
                [-1, 0],
              ],
              "#5b7a92",
              0.25 * Math.sin(ph * 0.8),
              sd,
            );
          if (!flash)
            for (const u of [-40, -26, -12, 2])
              add(D(u, a.at(u).v) + 0.2, () => {
                const at = a.at(u),
                  [x, y] = P(u, at.v, at.w + 7);
                c.save();
                c.globalCompositeOperation = "lighter";
                c.strokeStyle = `rgba(220,240,255,${0.55 + 0.3 * Math.sin(gameTime * 1.5 + u)})`;
                c.lineWidth = 1.2 * k;
                c.beginPath();
                c.arc(x, y, 3.2 * k, -0.3, Math.PI + 0.3);
                c.stroke();
                c.restore();
              });
          rigEye(a, 25, 4.4, 3.4, 1.3, "#eaf6ff", "200,235,255");
          rigEye(a, 25, -4.4, 3.4, 1.3, "#eaf6ff", "200,235,255");
        },
      },
      25: {
        // Baudroie géante
        len: [-24, 24],
        wid: 16,
        speed: 4,
        ru: 4.6,
        sway: [2.4, 0, 24, 0.15],
        mouth: [9, 24, -1],
        colors: [["#6e5f72", "#9a889b", "#c9bfc6"]],
        nodes: [
          [-23, 1, 1.4],
          [-18, 2.2, 2.8],
          [-12, 4, 4.6],
          [-6, 6.4, 6.6],
          [0, 9.4, 9.4],
          [6, 11, 11],
          [12, 11.4, 11],
          [17, 10, 9],
          [21, 7, 6],
          [23.5, 3.6, 3],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, hfin, flash } = a;
          a.vfin(
            [
              [-23, 0],
              [-30, 7],
              [-28, 0],
              [-30, -6],
              [-23, -1],
            ],
            "#6e5f72",
          );
          for (const sd of [-1, 1])
            hfin(
              4,
              8,
              -3,
              [
                [-2, 0],
                [-4, 5],
                [0, 8],
                [3, 5],
                [2, 0],
              ],
              "#6e5f72",
              0.4 * Math.sin(ph * 1.5 + (sd > 0 ? 0 : Math.PI)),
              sd,
            );
          for (const sd of [-1, 1])
            add(D(20, sd * 5) + 0.7, () => {
              const at = a.at(20);
              c.fillStyle = "#f4efe0";
              for (let i = 0; i < 6; i++) {
                const u = 11 + i * 2.2,
                  [x, y] = P(u, at.v + sd * 7.4, -0.8);
                c.beginPath();
                c.moveTo(x - 0.7 * k, y);
                c.lineTo(x, y + 1.8 * k);
                c.lineTo(x + 0.7 * k, y);
                c.fill();
              }
            });
          add(D(24, 0) + 1, () => {
            const at = a.at(14),
              sw = Math.sin(ph * 0.7),
              [x0, y0] = P(13, at.v, 11),
              [x1, y1] = P(20 + sw, at.v, 25),
              [x2, y2] = P(30 + sw * 2, at.v, 19);
            c.strokeStyle = W("#d4c9b0");
            c.lineWidth = 1.2 * k;
            c.lineCap = "round";
            c.beginPath();
            c.moveTo(x0, y0);
            c.quadraticCurveTo(x1, y1, x2, y2);
            c.stroke();
            if (!flash) mpGlowDot(c, x2, y2, 9 * k, "210,255,190", 0.8 + 0.2 * Math.sin(gameTime * 4));
            iconOval(c, x2, y2, 2.2 * k, 2.2 * k, "#e3ffd3", "#7aa36a");
          });
          rigEye(a, 12, 6, 8.6, 1.5, "#e7d88a");
          rigEye(a, 12, -6, 8.6, 1.5, "#e7d88a");
        },
      },
      22: {
        // Poissons-lions
        len: [-16, 16],
        wid: 6,
        speed: 4,
        ru: 3.8,
        sway: [1.8, 4, 20, 0.2],
        mouth: [12, 16, 0],
        colors: [
          ["#c96a4c", "#e2a57d", "#f3dcc6"],
          ["#f3e8dc", "#f6ede2", "#f3dcc6"],
        ],
        nodes: [
          [-15, 0.9, 1.2],
          [-12, 1.5, 2.4, 0, 1],
          [-9, 2.1, 3.4],
          [-6, 2.6, 4.2, 0, 1],
          [-3, 3, 4.6],
          [0, 3.2, 4.8, 0, 1],
          [3, 3.2, 4.7],
          [6, 3, 4.4, 0, 1],
          [9, 2.6, 3.8],
          [12, 2, 3, 0, 1],
          [15, 1.3, 1.8],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, flash } = a;
          a.vfin(
            [
              [-15, 0],
              [-20, 5],
              [-19, 0],
              [-20, -4.5],
              [-15, -0.6],
            ],
            "#d98a68",
          );
          for (let u = -8; u <= 9; u += 2.2) {
            const hgt = 9 - Math.abs(u - 1) * 0.35;
            add(D(u, a.at(u).v) + 0.05, () => {
              const at = a.at(u),
                [x0, y0] = P(u, at.v, 4.4),
                [x1, y1] = P(u - 1.6, at.v, 4.4 + hgt);
              c.strokeStyle = "#5a2b20";
              c.lineWidth = 1 * k;
              c.beginPath();
              c.moveTo(x0, y0);
              c.lineTo(x1, y1);
              c.stroke();
              c.strokeStyle = W("#f3dcc6");
              c.lineWidth = 0.5 * k;
              c.stroke();
            });
          }
          for (const sd of [-1, 1])
            add(D(6, sd * 5) + 0.3, () => {
              const at = a.at(6),
                fl = 0.4 * Math.sin(ph * 1.2 + (sd > 0 ? 0 : 1));
              for (let i = 0; i < 6; i++) {
                const ang = (i / 5 - 0.5) * 1.4,
                  dv = Math.cos(ang) * 9,
                  du = -Math.sin(ang) * 9 - 3,
                  [x0, y0] = P(6, at.v + sd * 2.6, 0),
                  [x1, y1] = P(
                    6 + du,
                    at.v + sd * (2.6 + dv * Math.cos(fl)),
                    -Math.abs(dv) * Math.sin(fl) - 1,
                  );
                c.strokeStyle = "#5a2b20";
                c.lineWidth = 1.1 * k;
                c.beginPath();
                c.moveTo(x0, y0);
                c.lineTo(x1, y1);
                c.stroke();
                c.strokeStyle = W(i % 2 ? "#e2a57d" : "#f6ede2");
                c.lineWidth = 0.6 * k;
                c.stroke();
              }
            });
          rigEye(a, 12.5, 1.6, 1.6, 0.9, "#f6d96a", "255,200,90");
          rigEye(a, 12.5, -1.6, 1.6, 0.9, "#f6d96a", "255,200,90");
        },
      },
      0: {
        // Méduse colossale : cloche qui pulse, filaments qui traînent derrière
        len: [-10, 10],
        wid: 20,
        speed: 3,
        ru: 19,
        sway: [0, 0, 1, 0.1],
        alpha: 0.9,
        edge: "#8a78a8",
        colors: [["#e4f6fc", "#c7b6e0", "#8f7ab8"]],
        nodes: [
          [-2, 13, 7, 10],
          [2, 14, 8, 10.5],
          [5, 11, 6.5, 10],
        ],
        parts(a) {
          const { c, P, D, add, W, k, ph, flash } = a;
          const pulse = 1 + Math.sin(ph * 0.6) * 0.08;
          for (let i = 0; i < 9; i++) {
            const v0 = (i - 4) * 3.2;
            add(D(-2, v0) - 0.5, () => {
              c.strokeStyle = flash ? "#fff" : `rgba(${190 + i * 4},${190 + i * 3},230,.55)`;
              c.lineWidth = (i % 3 ? 1 : 1.7) * k;
              c.lineCap = "round";
              c.beginPath();
              for (let j = 0; j <= 10; j++) {
