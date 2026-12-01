        c.fillStyle = F("#24100b");
        c.beginPath();
        c.moveTo(-2, -4.4);
        c.lineTo(5, -5.4);
        c.lineTo(10, -3);
        c.lineTo(13, -0.8);
        c.lineTo(13, 0.8);
        c.lineTo(10, 3);
        c.lineTo(5, 5.4);
        c.lineTo(-2, 4.4);
        c.closePath();
        c.fill();
        if (!fl) {
          c.strokeStyle = "rgba(255,140,40,.6)";
          c.lineWidth = 0.5;
          c.beginPath();
          c.moveTo(12, 0);
          c.quadraticCurveTo(8, -3.2, 2, -3.6);
          c.moveTo(12, 0);
          c.quadraticCurveTo(8, 3.2, 2, 3.6);
          c.stroke();
        }
        drawMonsterEye(c, 6.5, -3.1, 0.95, "#ffd27a", "slit", "255,200,120");
        drawMonsterEye(c, 6.5, 3.1, 0.95, "#ffd27a", "slit", "255,200,120");
        if (!pv && Math.random() < 0.35)
          effects.push({
            x: h.x,
            y: h.y,
            vx: (Math.random() - 0.5) * 20,
            vy: -20,
            life: 0.5,
            c: "255,160,50",
            r: 1.8,
          });
      } else if (ty === 11) {
        // ===== Crabe-volcan =====
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        const wl = Math.sin(s.wob * 5);
        c.fillStyle = "rgba(0,0,0,.28)";
        c.beginPath();
        c.ellipse(-2, 5, 30, 24, 0, 0, 7);
        c.fill();
        c.strokeStyle = F("#2b2523");
        c.lineWidth = 3.2;
        c.lineCap = "round";
        for (const sd of [-1, 1])
          for (let i = 0; i < 4; i++) {
            const x = -14 + i * 7.5,
              ph = wl * (i % 2 ? 1 : -1) * 3,
              kx = x - 1 + ph,
              ky = sd * (29 + i * 0.5),
              tx = x - 8 + ph,
              ty2 = sd * (36 + i * 0.3);
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(x, sd * 16);
            c.lineTo(kx, ky);
            c.stroke();
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(kx, ky);
            c.lineTo(tx, ty2);
            c.stroke();
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(tx, ty2);
            c.lineTo(tx - 3.5, ty2 + sd * 2.2);
            c.stroke();
            if (!fl) {
              c.fillStyle = "#1a1514";
              c.beginPath();
              c.moveTo(kx - 2, ky);
              c.lineTo(kx, ky - sd * 1.6);
              c.lineTo(kx + 2, ky);
              c.lineTo(kx, ky + sd * 1.6);
              c.fill();
            }
          }
        // pinces
        const raise = s.charge > 0 ? 1 - s.charge / 0.8 : 0;
        [
          [-1, 7, 1],
          [1, 10, 1.25],
        ].forEach(([sd, len, big]) => {
          c.save();
          c.translate(18, sd * 13);
          c.rotate(sd * (0.35 - raise * 0.6 * (sd > 0 ? 1 : 0)));
          c.strokeStyle = F("#3a3230");
          c.lineWidth = 4 * big;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(len, sd * 4);
          c.stroke();
          c.translate(len, sd * 4);
          c.fillStyle = F("#3d3532");
          c.beginPath();
          c.moveTo(-1, -4 * big);
          c.lineTo(6 * big, -6.5 * big);
          c.lineTo(12 * big, -4 * big);
          c.lineTo(13 * big, 1 * big);
          c.lineTo(9 * big, 5.5 * big);
          c.lineTo(1 * big, 5 * big);
          c.lineTo(-2 * big, 1);
          c.closePath();
          c.fill();
          if (!fl) {
            c.fillStyle = "rgba(15,12,10,.5)";
            for (let k = 0; k < 4; k++) {
              c.beginPath();
              c.moveTo(3 * big + k * 2.4 * big, -4.6 * big);
              c.lineTo(4 * big + k * 2.4 * big, -6 * big);
              c.lineTo(5 * big + k * 2.4 * big, -4.6 * big);
              c.fill();
            }
          }
          const op = 0.25 + jaw * 0.35;
          c.fillStyle = F("#2b2523");
          c.save();
          c.rotate(-op);
          c.beginPath();
          c.moveTo(10 * big, -2);
          c.lineTo(20 * big, -3);
          c.lineTo(11 * big, 1);
          c.fill();
          c.restore();
          c.save();
          c.rotate(op);
          c.beginPath();
          c.moveTo(10 * big, 2);
          c.lineTo(19 * big, 3);
          c.lineTo(11 * big, -1);
          c.fill();
          c.restore();
          c.strokeStyle = "rgba(255,120,40,.8)";
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(2, 0);
          c.lineTo(8 * big, -2);
          c.stroke();
          if (sd > 0 && raise > 0) {
            c.fillStyle = "#4a403a";
            c.beginPath();
            c.arc(14, 0, 6, 0, 7);
            c.fill();
            c.fillStyle = `rgba(255,140,40,${raise})`;
            c.beginPath();
            c.arc(14, 0, 3, 0, 7);
            c.fill();
          }
          c.restore();
        });
        // carapace de roche
        c.fillStyle = F("#2b2624");
        c.beginPath();
        for (let i = 0; i <= 16; i++) {
          const a = (i / 16) * Math.PI * 2,
            r = 1 + (i % 2 ? 0.08 : -0.06) + (q(i % 16) - 0.5) * 0.12;
          c.lineTo(Math.cos(a) * 28 * r, Math.sin(a) * 21 * r);
        }
        c.fill();
        c.fillStyle = F("#3d3632");
        for (let i = 0; i < 6; i++) {
          const a = q(i + 30) * 7,
            rr = q(i + 40) * 13,
            X = Math.cos(a) * rr,
            Y = Math.sin(a) * rr,
            w = 5 + q(i) * 4,
            hh = 3.5 + q(i + 2) * 3;
          c.beginPath();
          c.moveTo(X - w, Y);
          c.lineTo(X - w * 0.3, Y - hh);
          c.lineTo(X + w * 0.8, Y - hh * 0.6);
          c.lineTo(X + w, Y + hh * 0.3);
          c.lineTo(X + w * 0.1, Y + hh);
          c.closePath();
          c.fill();
        }
        c.strokeStyle = `rgba(255,${130 + Math.sin(gameTime * 3 + s.seed) * 50},40,.9)`;
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(-18, -6);
        c.lineTo(-6, -2);
        c.lineTo(2, -9);
        c.lineTo(12, -4);
        c.moveTo(-6, -2);
        c.lineTo(-4, 8);
        c.lineTo(8, 12);
        c.moveTo(-20, 8);
        c.lineTo(-10, 10);
        c.stroke();
        // plaque frontale blindée
        c.strokeStyle = s.tink > 0 ? "#ffffff" : F("#5b524b");
        c.lineWidth = s.tink > 0 ? 5 : 4;
        c.beginPath();
        c.ellipse(0, 0, 27, 20, 0, -1.05, 1.05);
        c.stroke();
        c.fillStyle = F("#5b524b");
        for (let i = -2; i <= 2; i++) {
          const a = i * 0.35;
          c.beginPath();
          c.moveTo(Math.cos(a - 0.08) * 27, Math.sin(a - 0.08) * 20);
          c.lineTo(Math.cos(a) * 33, Math.sin(a) * 24);
          c.lineTo(Math.cos(a + 0.08) * 27, Math.sin(a + 0.08) * 20);
          c.fill();
        }
        // yeux pédonculés
        c.strokeStyle = F("#2b2523");
        c.lineWidth = 1.6;
        [-1, 1].forEach((sd) => {
          c.beginPath();
          c.moveTo(22, sd * 4);
          c.lineTo(30, sd * (6 + Math.sin(gameTime * 2 + sd) * 1));
          c.stroke();
          drawMonsterEye(c, 30.5, sd * (6 + Math.sin(gameTime * 2 + sd) * 1), 1.5, "#1a1410", "round");
        });
      } else if (ty === 16) {
        // ===== Crabe de rivage : carapace trapézoïdale à épines latérales, pattes fines articulées, pinces inégales =====
        c.translate(HX, HY);
        c.rotate(s.h + Math.PI / 2);
        c.scale(sk, sk);
        const st = Math.sin(gameTime * 14 + s.wob);
        c.lineCap = "round";
        c.lineJoin = "round";
        const cara = () => {
          c.beginPath();
          c.moveTo(-3, -8.6);
          c.lineTo(-1.2, -7.4);
          c.lineTo(1.2, -7.4);
          c.lineTo(3, -8.6);
          c.lineTo(6, -7.6);
          c.lineTo(8.6, -7.8);
          c.lineTo(9.4, -5.6);
          c.lineTo(11.4, -5.2);
          c.lineTo(10.6, -3);
          c.lineTo(12, -2.2);
          c.lineTo(10.2, 0.2);
          c.lineTo(8.4, 4.6);
          c.lineTo(4.4, 7.6);
          c.lineTo(-4.4, 7.6);
          c.lineTo(-8.4, 4.6);
          c.lineTo(-10.2, 0.2);
          c.lineTo(-12, -2.2);
          c.lineTo(-10.6, -3);
          c.lineTo(-11.4, -5.2);
          c.lineTo(-9.4, -5.6);
          c.lineTo(-8.6, -7.8);
          c.lineTo(-6, -7.6);
          c.closePath();
        };
        c.save();
        c.translate(1.5, 3);
        c.fillStyle = "rgba(0,18,28,.3)";
        cara();
        c.fill();
        c.restore();
        for (let i = 0; i < 4; i++)
          for (const sd of [-1, 1]) {
            const y = -1.5 + i * 2.6,
              ph = st * sd * (i % 2 ? 1 : -1) * 0.8,
              kx = sd * (14.5 + i * 0.3),
              ky = y - 2.4 + i * 0.6 + ph,
              tx = sd * (19 + i * 0.4),
              ty2 = y + 3 + i * 1.2 + ph;
            c.strokeStyle = F("#4a1e0e");
            c.lineWidth = 1.7;
            c.beginPath();
            c.moveTo(sd * 8.5, y);
            c.lineTo(kx, ky);
            c.stroke();
            c.lineWidth = 1.2;
            c.beginPath();
            c.moveTo(kx, ky);
            c.lineTo(tx, ty2);
            c.stroke();
            c.strokeStyle = F("#1c0a04");
            c.lineWidth = 0.7;
            c.beginPath();
            c.moveTo(tx, ty2);
            c.lineTo(tx + sd * 0.6, ty2 + 2.2);
            c.stroke();
            if (!fl) {
              c.strokeStyle = "rgba(190,110,70,.4)";
              c.lineWidth = 0.4;
              c.beginPath();
              c.moveTo(sd * 9, y - 0.4);
              c.lineTo(kx, ky - 0.4);
              c.stroke();
            }
          }
        const j = s.jaw || 0,
          big = q(5) < 0.5 ? -1 : 1;
        for (const sd of [-1, 1]) {
          const B = sd === big ? 1.3 : 0.9;
          c.strokeStyle = F("#5a2410");
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(sd * 5.5, -6.5);
          c.lineTo(sd * 9.5, -9.5);
          c.lineTo(sd * 8.5, -12);
          c.stroke();
          c.save();
          c.translate(sd * 8.2, -13.2 - j * 2);
          c.rotate(sd * 0.3);
          c.scale(B, B);
          c.fillStyle = F("#6e2a12");
          c.beginPath();
          c.moveTo(-2.6, 2);
          c.lineTo(-3.2, -1.5);
          c.lineTo(-1.8, -4);
          c.lineTo(2.2, -4);
          c.lineTo(3.2, -1);
          c.lineTo(2.6, 2.2);
          c.closePath();
          c.fill();
          if (!fl) {
            c.fillStyle = "rgba(200,120,80,.3)";
            c.beginPath();
            c.moveTo(-2, -1);
            c.lineTo(-1, -3.4);
            c.lineTo(0.4, -3.2);
            c.lineTo(-0.6, -0.6);
            c.fill();
            c.fillStyle = "rgba(25,8,3,.55)";
            for (let k = 0; k < 4; k++) {
              c.beginPath();
              c.arc(-1.8 + k * 1.2, 0.6, 0.3, 0, 7);
              c.fill();
            }
          }
          const op = 0.18 + j * 0.4;
          c.fillStyle = F("#1c0a04");
          c.save();
          c.translate(-1.2, -3.8);
          c.rotate(-op);
          c.beginPath();
          c.moveTo(-0.9, 0);
          c.lineTo(-0.5, -4.6);
          c.lineTo(0.2, -5.4);
          c.lineTo(0.8, 0);
          c.fill();
          c.restore();
          c.save();
          c.translate(1.4, -3.8);
          c.rotate(op);
          c.beginPath();
          c.moveTo(-0.8, 0);
          c.lineTo(0.1, -4.2);
          c.lineTo(0.9, -3.4);
          c.lineTo(1, 0);
          c.fill();
          c.restore();
          c.restore();
        }
        const g = c.createLinearGradient(-6, -8, 6, 8);
        g.addColorStop(0, F("#8e4424"));
        g.addColorStop(0.6, F("#6a2c14"));
        g.addColorStop(1, F("#3e170a"));
        c.fillStyle = g;
        cara();
        c.fill();
        if (!fl) {
          c.save();
          cara();
          c.clip();
          c.strokeStyle = "rgba(30,10,4,.55)";
          c.lineWidth = 0.6;
          c.beginPath();
          c.moveTo(-1.5, -6);
          c.lineTo(-3.5, -1);
          c.lineTo(-1.5, 4);
          c.moveTo(1.5, -6);
          c.lineTo(3.5, -1);
          c.lineTo(1.5, 4);
          c.moveTo(-3.5, -1);
          c.lineTo(-8, 1);
          c.moveTo(3.5, -1);
          c.lineTo(8, 1);
          c.moveTo(-1.5, 4);
          c.lineTo(1.5, 4);
          c.stroke();
          for (let i = 0; i < 16; i++) {
            c.fillStyle = i % 3 ? "rgba(40,14,5,.45)" : "rgba(205,140,95,.3)";
            const x = (q(i) - 0.5) * 18,
              y = (q(i + 7) - 0.5) * 13;
            c.beginPath();
            c.moveTo(x - 0.8, y);
            c.lineTo(x, y - 0.6);
            c.lineTo(x + 0.9, y + 0.1);
            c.lineTo(x, y + 0.6);
            c.fill();
          }
          c.fillStyle = "rgba(225,160,110,.18)";
          c.beginPath();
          c.moveTo(-8, -6);
          c.lineTo(-2, -6.5);
          c.lineTo(-5, -2);
          c.fill();
          c.restore();
          c.strokeStyle = "rgba(20,6,2,.6)";
          c.lineWidth = 0.5;
          cara();
          c.stroke();
        }
        [-1, 1].forEach((sd) => {
          c.fillStyle = "#160804";
          c.beginPath();
          c.moveTo(sd * 2.2, -7.4);
          c.lineTo(sd * 3.6, -9.4);
          c.lineTo(sd * 4.4, -8.8);
          c.lineTo(sd * 3.4, -7.2);
          c.fill();
          drawMonsterSlit(c, sd * 3.7, -9.2, 0.6, "rgba(80,50,30,.9)", null, sd * 0.6);
        });
      } else if (ty === 17) {
        // ===== Anguille des rochers (murène) : corps musclé, crête dorsale déchirée, tête anguleuse, gueule armée =====
        const P = drawMonsterBody(
          c,
          s,
          ox,
          oy,
          (k) => (3.8 - 2.8 * (k / Math.max(1, N - 1))) * sk,
          2,
          3 * sk,
          2 * sk,
          0.18,
        );
        shadeMonsterShape(c, P, "#47461f", "rgba(14,14,6,.95)", "#a8a060", fl);
        if (!fl) {
          c.save();
          c.clip(P.path);
          textureMonsterShape(c, P, s, "rgba(20,18,8,.75)", Math.max(16, N * 4), 1.3);
          textureMonsterShape(c, P, { seed: (s.seed || 1) + 3 }, "rgba(190,175,100,.45)", N * 3, 0.9);
          c.restore();
          // crête dorsale effrangée
          c.fillStyle = "rgba(28,26,10,.85)";
          for (let k = 1; k < P.length; k++) {
            const p = P[k],
              r = P[k - 1],
              nk = q(k + 40);
            c.beginPath();
            c.moveTo(r.x, r.y);
            c.lineTo(
              (p.x + r.x) / 2 + Math.sin(p.a) * (1 + nk * 1.4) * sk,
              (p.y + r.y) / 2 - Math.cos(p.a) * (1 + nk * 1.4) * sk,
            );
            c.lineTo(p.x, p.y);
            c.fill();
          }
        }
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        const jw = s.jaw || 0;
        if (!fl) {
          c.fillStyle = "#2a0a0a";
          c.beginPath();
          c.moveTo(1, 0);
          c.lineTo(9, -1.4 - jw * 1.6);
          c.lineTo(9, 1.4 + jw * 1.6);
          c.fill();
        }
        [-1, 1].forEach((sd) => {
          c.fillStyle = F(sd < 0 ? "#52502a" : "#45431d");
          c.beginPath();
          c.moveTo(-4, 0);
          c.lineTo(-3, sd * 4.3);
          c.lineTo(2, sd * 4.2);
          c.lineTo(7, sd * (2.2 + jw * 1.2));
          c.lineTo(9.2, sd * (1 + jw * 1.6));
          c.lineTo(8.6, 0);
          c.closePath();
          c.fill();
        });
        if (!fl) {
          drawMonsterTeeth(c, 2.5, 8.5, -1.2 - jw * 0.8, 5, 1 + jw * 1.2, 1, "#d8ceb0");
          drawMonsterTeeth(c, 2.5, 8.5, 1.2 + jw * 0.8, 5, 1 + jw * 1.2, -1, "#d8ceb0");
          c.fillStyle = "rgba(15,14,6,.6)";
          for (let i = 0; i < 5; i++) {
            c.beginPath();
            c.arc(-1.5 + i * 1.6, (i % 2 ? -1 : 1) * 2, 0.4, 0, 7);
            c.fill();
          }
        }
        drawMonsterSlit(c, 3.2, -2.7, 0.8, "rgba(200,180,80,.9)", null, -0.2);
        drawMonsterSlit(c, 3.2, 2.7, 0.8, "rgba(200,180,80,.9)", null, 0.2);
      } else if (ty === LEVIATHAN) {
        // ===== Léviathan lunaire : argenté, translucide =====
        c.save();
        c.globalAlpha *= 0.82;
        if (!pv) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha *= 0.12;
          for (let k = 0; k < N; k += 3) {
            const g = s.segs[k];
            c.drawImage(softDot("190,210,255"), g.x + ox - 34, g.y + oy - 34, 68, 68);
          }
          c.restore();
        }
        // nageoires dorsales en voile
        for (let k = 2; k < N - 2; k += 3) {
          const g = s.segs[k],
            a = ang(k),
            r = M.rad(k) * sk,
            X = g.x + ox,
            Y = g.y + oy;
          [-1, 1].forEach((sd) => {
            c.fillStyle = F("rgba(140,150,170,.5)");
            c.beginPath();
            c.moveTo(X, Y);
            c.lineTo(
              X - Math.sin(a) * sd * r * 2.1 - Math.cos(a) * r * 1.2,
              Y + Math.cos(a) * sd * r * 2.1 - Math.sin(a) * r * 1.2 + Math.sin(gameTime * 3 + k) * 2,
            );
            c.lineTo(X - Math.cos(a) * r * 1.6, Y - Math.sin(a) * r * 1.6);
            c.fill();
          });
        }
        {
          const P = drawMonsterBody(c, s, ox, oy, (k) => M.rad(k) * sk, 5, 4 * sk, 14 * sk, 0.14);
          shadeMonsterShape(c, P, "#5e6676", "rgba(12,15,24,.9)", "#c4ccd8", fl);
          if (!fl) {
            c.save();
            c.clip(P.path);
            for (let k = 0; k < P.length; k++) {
              const p = P[k],
                nx = -Math.sin(p.a),
                ny = Math.cos(p.a);
              for (let j = -2; j <= 2; j++) {
                const bx = p.x + nx * j * p.w * 0.38,
                  by = p.y + ny * j * p.w * 0.38;
                c.strokeStyle = j ? "rgba(20,24,34,.45)" : "rgba(205,212,225,.35)";
                c.lineWidth = 0.8;
                c.beginPath();
                c.arc(
                  bx - Math.cos(p.a) * p.w * 0.25,
                  by - Math.sin(p.a) * p.w * 0.25,
                  p.w * 0.3,
                  p.a - 1.1,
                  p.a + 1.1,
                );
                c.stroke();
              }
            }
            textureMonsterShape(c, P, s, "rgba(20,24,34,.35)", 30, 2.2);
            drawMonsterScars(c, P, s);
            c.strokeStyle = "rgba(200,215,235,.4)";
            c.lineWidth = 1;
            [-1, 1].forEach((sd) => {
              c.beginPath();
              P.forEach((p, i) => {
                const x = p.x - Math.sin(p.a) * sd * p.w * 0.7,
                  y = p.y + Math.cos(p.a) * sd * p.w * 0.7;
                i ? c.lineTo(x, y) : c.moveTo(x, y);
              });
              c.stroke();
            });
            c.restore();
          }
        }
        c.restore();
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        if (s.charge > 0) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 1 - s.charge / 0.9;
          c.drawImage(softDot("230,240,255"), -30, -30, 60, 60);
          c.restore();
        }
        drawMonsterHead(c, 30, 13, "#8d95a6", "#6c7486", jaw, fl, 9);
        c.fillStyle = F("#6e7686");
        c.beginPath();
        c.ellipse(2, 0, 15, 13, 0, 0, 7);
        c.fill();
        c.fillStyle = F("#6c7486");
        [-1, 1].forEach((sd) => {
          c.beginPath();
          c.moveTo(-6, sd * 8);
          c.quadraticCurveTo(-18, sd * 20, -30, sd * 16);
          c.lineTo(-10, sd * 11);
          c.fill();
        });
        {
          const gl = isNight() && !pv ? "200,220,255" : null;
          drawMonsterEye(c, 9, -7, 1.9, "#c8d4e0", "round", gl);
          drawMonsterEye(c, 9, 7, 1.9, "#c8d4e0", "round", gl);
        }
      } else if (ty === HYDRA) {
        // ===== Hydre des tempêtes : dos écailleux gris-bleu, cous effilés en S, têtes de serpent-dragon toutes différentes =====
        const R0 = 30 * sk,
          BC = "#3a4652",
          BD = "#1f2830",
          BL = "#6a7a88";
        if (!pv) {
          c.strokeStyle = `rgba(255,255,255,${0.3 + Math.sin(gameTime * 3) * 0.1})`;
          c.lineWidth = 1.5;
          c.beginPath();
          c.ellipse(HX, HY, R0 * 1.4 + Math.sin(gameTime * 2) * 3, R0 * 1.1, s.h, 0, 7);
          c.stroke();
        }
        // dos massif émergé, contour irrégulier
        const back = () => {
          c.beginPath();
          for (let i = 0; i <= 24; i++) {
            const a = (i / 24) * Math.PI * 2,
              rr = 1 + (i % 2 ? 0.06 : -0.05) + (q((i % 24) + 60) - 0.5) * 0.16;
            c.lineTo(
              HX + Math.cos(a + s.h) * R0 * 1.15 * rr - Math.cos(s.h) * 6 * sk,
              HY + Math.sin(a + s.h) * R0 * 0.85 * rr - Math.sin(s.h) * 6 * sk,
            );
          }
          c.closePath();
        };
        c.save();
        c.translate(4, 6);
        c.fillStyle = "rgba(0,14,22,.3)";
        back();
        c.fill();
        c.restore();
        {
          const g = c.createRadialGradient(HX - R0 * 0.3, HY - R0 * 0.3, 2, HX, HY, R0 * 1.2);
          g.addColorStop(0, F("#56636f"));
          g.addColorStop(1, F(BD));
          c.fillStyle = g;
          back();
          c.fill();
          if (!fl) {
            c.save();
            back();
            c.clip();
            for (let i = 0; i < 46; i++) {
              const a = q(i + 200) * 7,
                r = Math.sqrt(q(i + 260)) * R0 * 1.1,
                x = HX + Math.cos(a) * r,
                y = HY + Math.sin(a) * r * 0.8,
                z = 1.6 + q(i + 300) * 1.6;
              c.fillStyle = "rgba(15,20,26,.5)";
              c.beginPath();
              c.moveTo(x - z, y + 0.5);
              c.lineTo(x, y - z * 0.8 + 0.5);
              c.lineTo(x + z, y + 0.5);
              c.lineTo(x, y + z * 0.8 + 0.5);
              c.fill();
              c.fillStyle = i % 4 ? "rgba(110,125,138,.35)" : "rgba(150,165,175,.3)";
              c.beginPath();
              c.moveTo(x - z * 0.8, y);
              c.lineTo(x, y - z * 0.6);
              c.lineTo(x + z * 0.8, y);
              c.lineTo(x, y + z * 0.5);
              c.fill();
            }
            c.strokeStyle = "rgba(200,210,220,.2)";
            c.lineWidth = 0.8;
            c.beginPath();
            c.moveTo(HX - R0 * 0.5, HY - R0 * 0.1);
            c.lineTo(HX - R0 * 0.1, HY + R0 * 0.2);
            c.lineTo(HX + R0 * 0.2, HY + R0 * 0.1);
            c.stroke();
            c.restore();
          }
          // crête dorsale d'épines vers l'arrière
          for (let i = 0; i < 6; i++) {
            const f = i / 5,
              x = HX - Math.cos(s.h) * (f * R0 * 1.1 - 4 * sk),
              y = HY - Math.sin(s.h) * (f * R0 * 1.1 - 4 * sk),
              L = (8 - f * 4) * sk;
            c.fillStyle = F("#141a20");
            c.beginPath();
            c.moveTo(x + Math.cos(s.h) * L * 0.5, y + Math.sin(s.h) * L * 0.5);
            c.lineTo(
              x - Math.cos(s.h) * L * 1.1 + Math.sin(s.h) * 1.5,
              y - Math.sin(s.h) * L * 1.1 - Math.cos(s.h) * 1.5,
            );
            c.lineTo(x - Math.sin(s.h) * L * 0.3, y + Math.cos(s.h) * L * 0.3);
            c.fill();
          }
          // queue
          {
            const tx = HX - Math.cos(s.h) * R0 * 1.25,
              ty2 = HY - Math.sin(s.h) * R0 * 1.25,
              sw = Math.sin(gameTime * 2) * 0.4;
            c.fillStyle = F(BC);
            c.beginPath();
            c.moveTo(tx + Math.sin(s.h) * 7 * sk, ty2 - Math.cos(s.h) * 7 * sk);
            c.lineTo(tx - Math.cos(s.h + sw) * 34 * sk, ty2 - Math.sin(s.h + sw) * 34 * sk);
            c.lineTo(tx - Math.sin(s.h) * 7 * sk, ty2 + Math.cos(s.h) * 7 * sk);
            c.fill();
          }
        }
        (s.heads || []).forEach((H2, hi) => {
          const ba = s.h + H2.o,
            bx = HX + Math.cos(ba) * 22 * sk,
            by = HY + Math.sin(ba) * 22 * sk,
            ha = pv ? ba : H2.a,
            L = (pv ? 62 : H2.L) * sk,
            hx = bx + Math.cos(ha) * L,
            hy = by + Math.sin(ha) * L,
            var_ = [1, 0.88, 1.1][hi % 3];
          const fh = H2.flash > 0,
            ph = Math.sin(gameTime * 3 + H2.o * 4) * 10;
          if (H2.hp <= 0) {
            const ex = bx + Math.cos(ba) * 14 * sk,
              ey = by + Math.sin(ba) * 14 * sk,
              nx = -Math.sin(ba),
              ny = Math.cos(ba);
            c.fillStyle = BD;
            c.beginPath();
            c.moveTo(bx + nx * 7 * sk, by + ny * 7 * sk);
            c.lineTo(ex + nx * 5 * sk, ey + ny * 5 * sk);
            c.lineTo(ex + Math.cos(ba) * 3 * sk, ey + Math.sin(ba) * 3 * sk);
            c.lineTo(ex, ey);
            c.lineTo(ex + Math.cos(ba) * 2 * sk - nx * 2 * sk, ey + Math.sin(ba) * 2 * sk - ny * 2 * sk);
            c.lineTo(ex - nx * 5 * sk, ey - ny * 5 * sk);
            c.lineTo(bx - nx * 7 * sk, by - ny * 7 * sk);
            c.fill();
            c.fillStyle = "#4a1a1a";
            c.beginPath();
            c.arc(ex, ey, 2.4 * sk, 0, 7);
            c.fill();
            return;
          }
          // cou en S : épais à la base, fin vers la tête
          const dx = hx - bx,
            dy = hy - by,
            nx = -dy / (L || 1),
            ny = dx / (L || 1),
            c1x = bx + dx * 0.33 + nx * ph,
            c1y = by + dy * 0.33 + ny * ph,
            c2x = bx + dx * 0.66 - nx * ph,
            c2y = by + dy * 0.66 - ny * ph;
          const pts = [];
          for (let i = 0; i <= 14; i++) {
            const u = i / 14,
              v = 1 - u,
              x = v * v * v * bx + 3 * v * v * u * c1x + 3 * v * u * u * c2x + u * u * u * hx,
              y = v * v * v * by + 3 * v * v * u * c1y + 3 * v * u * u * c2y + u * u * u * hy,
              tx = 3 * v * v * (c1x - bx) + 6 * v * u * (c2x - c1x) + 3 * u * u * (hx - c2x),
              ty2 = 3 * v * v * (c1y - by) + 6 * v * u * (c2y - c1y) + 3 * u * u * (hy - c2y),
              tl = Math.hypot(tx, ty2) || 1;
            pts.push({
              x,
              y,
              a: Math.atan2(ty2, tx),
              w: (7.5 - 4.2 * u) * sk * var_,
              nx: -ty2 / tl,
              ny: tx / tl,
            });
          }
          const neck = () => {
            c.beginPath();
            pts.forEach((p, i) =>
              i ? c.lineTo(p.x + p.nx * p.w, p.y + p.ny * p.w) : c.moveTo(p.x + p.nx * p.w, p.y + p.ny * p.w),
            );
            for (let i = pts.length - 1; i >= 0; i--) {
              const p = pts[i];
              c.lineTo(p.x - p.nx * p.w, p.y - p.ny * p.w);
            }
            c.closePath();
          };
          c.save();
          c.translate(4, 6);
          c.fillStyle = "rgba(0,14,22,.28)";
          neck();
          c.fill();
          c.restore();
          c.fillStyle = fh ? "#fff" : BC;
          neck();
          c.fill();
          if (!fh) {
            c.save();
            neck();
            c.clip();
            c.strokeStyle = "rgba(12,16,20,.6)";
            c.lineWidth = 1.6 * sk;
            c.beginPath();
            pts.forEach((p, i) =>
              i
                ? c.lineTo(p.x + p.nx * p.w * 0.35 + 1, p.y + p.ny * p.w * 0.35 + 1.4)
                : c.moveTo(p.x + p.nx * p.w * 0.35 + 1, p.y + p.ny * p.w * 0.35 + 1.4),
            );
            c.stroke();
            c.strokeStyle = "rgba(150,165,178,.35)";
            c.lineWidth = 1 * sk;
            c.beginPath();
            pts.forEach((p, i) =>
              i
                ? c.lineTo(p.x - p.nx * p.w * 0.45 - 0.8, p.y - p.ny * p.w * 0.45 - 1)
                : c.moveTo(p.x - p.nx * p.w * 0.45 - 0.8, p.y - p.ny * p.w * 0.45 - 1),
            );
            c.stroke();
            c.strokeStyle = "rgba(15,20,26,.5)";
            c.lineWidth = 0.6;
            for (let i = 1; i < pts.length; i++) {
              const p = pts[i];
              c.beginPath();
              c.moveTo(p.x + p.nx * p.w, p.y + p.ny * p.w);
              c.lineTo(p.x - Math.cos(p.a) * p.w * 0.5, p.y - Math.sin(p.a) * p.w * 0.5);
              c.lineTo(p.x - p.nx * p.w, p.y - p.ny * p.w);
              c.stroke();
            }
            c.restore();
            // épines dorsales du cou
            c.fillStyle = "#141a20";
            for (let i = 1; i < pts.length - 1; i += 2) {
              const p = pts[i],
                l = p.w * 0.9;
              c.beginPath();
              c.moveTo(p.x + Math.cos(p.a) * l * 0.4, p.y + Math.sin(p.a) * l * 0.4);
              c.lineTo(p.x - Math.cos(p.a) * l * 0.9, p.y - Math.sin(p.a) * l * 0.9);
              c.lineTo(p.x - p.nx * 1.2, p.y - p.ny * 1.2);
              c.fill();
            }
          }
          // tête de serpent-dragon
          c.save();
          c.translate(hx, hy);
          c.rotate(ha);
          c.scale(sk * 1.25 * var_, sk * 1.25 * var_);
          drawMonsterHead(
            c,
            25,
            8.5,
            fh ? "#fff" : "#3e4a56",
            fh ? "#fff" : "#2a333c",
            H2.strike > 0 ? 1 : jaw * 0.4,
            fh,
            5,
          );
          c.fillStyle = fh ? "#fff" : "#46525e";
          c.beginPath();
          c.moveTo(-7, 0);
          c.lineTo(-5, -6.5);
          c.lineTo(3, -8);
          c.lineTo(10, -6);
          c.lineTo(15, -3);
          c.lineTo(15, 3);
          c.lineTo(10, 6);
          c.lineTo(3, 8);
          c.lineTo(-5, 6.5);
          c.closePath();
          c.fill();
          if (!fh) {
            c.fillStyle = "rgba(15,20,26,.35)";
            c.beginPath();
            c.moveTo(3, -8);
            c.lineTo(6, 0);
            c.lineTo(3, 8);
            c.lineTo(-5, 6.5);
            c.lineTo(-7, 0);
            c.lineTo(-5, -6.5);
            c.fill();
            c.strokeStyle = "rgba(12,16,20,.55)";
            c.lineWidth = 0.5;
            c.beginPath();
            c.moveTo(14, -2);
            c.lineTo(6, -4);
            c.lineTo(-3, -3);
            c.moveTo(14, 2);
            c.lineTo(6, 4);
            c.lineTo(-3, 3);
            c.stroke();
            if (hi === 2) {
              c.strokeStyle = "rgba(215,205,190,.4)";
              c.lineWidth = 0.6;
              c.beginPath();
              c.moveTo(1, -7);
              c.lineTo(7, -1);
              c.lineTo(5, 3);
              c.stroke();
            }
          }
          c.save();
          c.rotate(-ha);
          drawMonsterCrest(c, -3, -5, ha, 1, fh, ["#a9ac9b", "#3a494b"], "spines");
          c.restore();
          // cornes recourbées (une cassée sur la 2e tête)
          [-1, 1].forEach((sd) => {
            const broken = hi === 1 && sd < 0,
              Lh = broken ? 8 : 15;
            const g = c.createLinearGradient(-4, 0, -4 - Lh, 0);
            g.addColorStop(0, "#2a2f34");
            g.addColorStop(1, "#c4bba4");
            c.fillStyle = fh ? "#fff" : g;
            c.beginPath();
            c.moveTo(-3, sd * 4.5);
            c.lineTo(-4 - Lh * 0.55, sd * (8 + Lh * 0.15));
            c.lineTo(-4 - Lh, sd * (7 + Lh * 0.12));
            c.lineTo(-4 - Lh * 0.5, sd * (6.2 + Lh * 0.08));
            c.lineTo(-5, sd * 2.6);
            c.closePath();
            c.fill();
            if (broken && !fh) {
              c.fillStyle = "#d8d0bc";
              c.beginPath();
              c.moveTo(-12, sd * 9.2);
              c.lineTo(-11, sd * 7.6);
              c.lineTo(-12.5, sd * 8);
              c.fill();
            }
            c.fillStyle = fh ? "#fff" : "#1a2026";
            c.beginPath();
            c.moveTo(-6, sd * 6);
            c.lineTo(-9, sd * 9.5);
            c.lineTo(-8, sd * 6);
            c.fill();
          });
          {
            const gl = isNight() && !pv ? "150,200,255" : null;
            drawMonsterSlit(c, 5.5, -4.6, 1.25, "rgba(215,225,150,.95)", gl, -0.2);
            drawMonsterSlit(c, 5.5, 4.6, 1.25, "rgba(215,225,150,.95)", gl, 0.2);
          }
          c.restore();
          if (!pv && H2.hp < H2.max) hpBar(hx, hy - 18, 26, H2.hp / H2.max);
        });
      } else if (ty === MANTA) {
        if (pv || !s.hidden) drawMantaProfile(c, s, HX, HY, sk, fl);
      } else if (M.profile) {
        if (pv || !s.hidden) drawSideMonster(c, s, HX, HY, sk, fl);
      } else if (ty >= 18) {
        drawNewMonster(c, s, HX, HY, sk, F, fl, q, pv);
      } else {
        // ===== Pirate fantôme =====
        c.translate(HX, HY);
        c.rotate(s.h);
        c.scale(sk, sk);
        if (!pv) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha *= 0.18;
          c.drawImage(softDot("90,200,150"), -80, -60, 160, 120);
          c.restore();
        }
        c.strokeStyle = "rgba(170,255,210,.5)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(48, 0);
        c.lineTo(66, 0);
        c.stroke();
        c.fillStyle = F("rgba(48,70,62,.8)");
        c.beginPath();
        c.moveTo(50, 0);
        c.quadraticCurveTo(32, -17, -38, -15);
        c.lineTo(-46, -11);
        c.lineTo(-46, 11);
        c.lineTo(-38, 15);
        c.quadraticCurveTo(32, 17, 50, 0);
        c.fill();
        c.strokeStyle = "rgba(150,200,175,.55)";
        c.lineWidth = 1.2;
        c.stroke();
        c.fillStyle = "rgba(26,38,34,.88)";
        c.beginPath();
        c.moveTo(42, 0);
        c.quadraticCurveTo(28, -12, -36, -11);
        c.lineTo(-41, -8);
        c.lineTo(-41, 8);
        c.lineTo(-36, 11);
        c.quadraticCurveTo(28, 12, 42, 0);
        c.fill();
        c.strokeStyle = "rgba(120,200,160,.25)";
        c.lineWidth = 0.8;
        for (let y = -8; y <= 8; y += 4) {
          c.beginPath();
          c.moveTo(-38, y);
          c.lineTo(34, y * 0.6);
          c.stroke();
        }
        c.fillStyle = "#1a2a24";
        for (const sd of [-1, 1])
          for (let i = 0; i < 4; i++) {
            c.fillRect(-26 + i * 16, sd * 14 - 1.5, 5, 3);
          }
        // squelettes
        for (const [x, y] of [
          [-30, 5],
          [-12, -7],
          [10, 7],
          [30, -3],
        ]) {
          c.fillStyle = "#c9c2ae";
          c.beginPath();
          c.arc(x, y, 3, 0, 7);
          c.fill();
          c.fillStyle = "#1a1a14";
          c.beginPath();
          c.arc(x + 1, y - 1.1, 0.8, 0, 7);
          c.arc(x + 1, y + 1.1, 0.8, 0, 7);
          c.fill();
          c.fillStyle = "rgba(120,255,170,.7)";
          c.beginPath();
          c.arc(x + 1.1, y - 1.1, 0.35, 0, 7);
          c.arc(x + 1.1, y + 1.1, 0.35, 0, 7);
          c.fill();
        }
        // mâts et voiles déchirées
        for (const mx of [24, 0, -22]) {
          const bul = 7 + Math.sin(gameTime * 1.5 + mx) * 1.5;
          c.fillStyle = "rgba(185,205,195,.32)";
          c.beginPath();
          c.moveTo(mx, -20);
          c.quadraticCurveTo(mx + bul * 2, 0, mx, 20);
          for (let k = 0; k <= 6; k++) {
            const yy = 20 - (k * 40) / 6;
            c.lineTo(mx - 2 - (k % 2 ? 3 : 0) - q(mx + k) * 3, yy);
          }
          c.closePath();
          c.fill();
          c.fillStyle = "rgba(20,45,38,.75)";
          c.beginPath();
          c.arc(mx + 3, -6 + q(mx) * 10, 2 + q(mx + 3) * 2, 0, 7);
          c.arc(mx + 2, 9 - q(mx + 1) * 6, 1.5, 0, 7);
          c.fill();
          c.strokeStyle = "rgba(60,90,80,.9)";
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(mx, -21);
          c.lineTo(mx, 21);
          c.stroke();
          c.fillStyle = "#2a3a34";
          c.beginPath();
          c.arc(mx, 0, 2.4, 0, 7);
          c.fill();
        }
        // lanternes vertes
        for (const [x, y] of [
          [46, 0],
          [-44, -8],
          [-44, 8],
        ]) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha *= 0.6;
          c.drawImage(softDot("110,230,160"), x - 8, y - 8, 16, 16);
          c.restore();
          c.fillStyle = "#cfe8d8";
          c.beginPath();
          c.arc(x, y, 1.6, 0, 7);
          c.fill();
        }
        if (!pv && Math.random() < 0.4)
          effects.push({
            x: h.x - Math.cos(s.h) * 40 + (Math.random() - 0.5) * 20,
            y: h.y - Math.sin(s.h) * 40 + (Math.random() - 0.5) * 20,
            vx: 0,
            vy: 0,
            life: 1.2,
            c: "170,255,210",
            r: 5,
            grow: 1,
          });
      }
      c.restore();
      if (!pv && !s.hidden && ty !== HYDRA && !(ty === 7 && s.mode === "lurk")) {
        const mh = s.maxHp || M.hp;
        if (s.hp < mh) hpBar(HX, HY - (ty === PIRATE ? 48 : 38) * sk, 46, s.hp / mh);
      }
    }
    // k : échelle des étiquettes et icônes (dans la mine, la caméra plus proche les grossissait ; 2.6.273)
    function drawFloatTxt(ox, oy, dt, k = 1) {
      // L'objet ramassé saute en arc vers le personnage (ou le bateau) et rapetisse
      drawFirstStars(ox, oy, dt);
      for (let i = LOOTFLY.length - 1; i >= 0; i--) {
        const L = LOOTFLY[i];
        L.t += dt / 0.55;
        if (L.t < 0) continue;
        if (L.t >= 1) {
          LOOTFLY.splice(i, 1);
          bagBump();
          continue;
        }
        const dansMine = typeof mine !== "undefined" && mine.on,
          tx = foot.on || dansMine ? foot.x : boat.x,
          ty = foot.on || dansMine ? foot.y : boat.y,
          kt = L.t,
          e = kt * kt * (3 - 2 * kt),
          x = L.x + (tx - L.x) * e,
          y = L.y + (ty - L.y) * e - Math.sin(kt * Math.PI) * 34 * k;
        ctx.save();
        ctx.globalAlpha = kt < 0.8 ? 1 : (1 - kt) / 0.2;
        try {
          drawResIcon(ctx, x + ox, y + oy, 0.55 * (1 - kt * 0.55) * k, L.id);
        } catch (_) {}
        ctx.restore();
      }
      for (let i = floatTxt.length - 1; i >= 0; i--) {
        const f = floatTxt[i];
        f.life -= dt;
        f.y -= 22 * dt;
        if (f.life <= 0) {
          floatTxt.splice(i, 1);
          continue;
        }
        // Étiquette sur pastille claire, lisible sur n'importe quel fond (point de couleur = type d'info)
        ctx.save();
        ctx.globalAlpha = Math.min(1, f.life * 1.5);
        ctx.font = "800 13px Nunito, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        {
          ctx.translate(f.x + ox, f.y + oy - 4);
          ctx.scale(k, k);
          const X = 0,
            Y = 0,
            w = ctx.measureText(f.txt).width + 28,
            h = 22;
          ctx.fillStyle = "rgba(51,36,27,.28)";
          ctx.beginPath();
          ctx.roundRect(X - w / 2, Y - h / 2 + 2.5, w, h, 11);
          ctx.fill();
          ctx.fillStyle = "#fffaf0";
          ctx.strokeStyle = "#33241b";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(X - w / 2, Y - h / 2, w, h, 11);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = `rgb(${f.c})`;
          ctx.beginPath();
          ctx.arc(X - w / 2 + 10, Y, 4, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#33241b";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = "#33241b";
          ctx.fillText(f.txt, X + 5, Y + 0.5);
        }
        ctx.restore();
      }
    }
    // Disque flou réutilisable pour la fumée et l'écume
    const SOFT = {};
    function softDot(c) {
      let g = SOFT[c];
      if (!g) {
        g = document.createElement("canvas");
        g.width = g.height = 48;
        const x = g.getContext("2d"),
          gr = x.createRadialGradient(24, 24, 0, 24, 24, 24);
        gr.addColorStop(0, `rgba(${c},1)`);
        gr.addColorStop(0.45, `rgba(${c},.7)`);
        gr.addColorStop(1, `rgba(${c},0)`);
        x.fillStyle = gr;
        x.fillRect(0, 0, 48, 48);
        SOFT[c] = g;
      }
      return g;
    }
    function drawShots(ox, oy) {
      drawMuzzle(ox, oy);
      drawArms(ox, oy);
      for (const e of eshots) {
        if (e.delay > 0) continue;
        const X = e.x + ox,
          Y = e.y + oy;
        if (e.k === "wave") {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = `rgba(210,225,255,${Math.max(0, 0.75 - e.r / 400)})`;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(X, Y, e.r, 0, 7);
          ctx.stroke();
          ctx.strokeStyle = "rgba(255,255,255,.6)";
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
          continue;
        }
        if (e.k === "bolt") {
          const p = 1 - e.t / e.T;
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = `rgba(150,215,255,${0.08 + p * 0.3})`;
          ctx.beginPath();
          ctx.arc(X, Y, e.R, 0, 7);
          ctx.fill();
          ctx.strokeStyle = `rgba(200,235,255,${0.35 + p * 0.6 * (p > 0.7 ? Math.sin(gameTime * 40) * 0.5 + 0.5 : 1)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(X, Y, e.R * (1.3 - p * 0.3), 0, 7);
          ctx.stroke();
          ctx.restore();
          continue;
        }
        if (e.k === "boltfx") {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = Math.min(1, e.life * 5);
          let x = X + 40,
            y = Y - 520;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          for (const [lw, col] of [
            [9, "rgba(130,200,255,.35)"],
            [3, "#f4fbff"],
          ]) {
            ctx.strokeStyle = col;
            ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.moveTo(x, y);
            for (let q = 1; q <= 10; q++) {
              const f = q / 10;
              ctx.lineTo(
                X + 40 * (1 - f) + (q < 10 ? Math.sin(e.seed + q * 7.3) * 22 : 0),
                Y - 520 * (1 - f),
              );
            }
            ctx.stroke();
          }
          ctx.drawImage(softDot("200,235,255"), X - 40, Y - 40, 80, 80);
          ctx.restore();
          continue;
        }
        if (e.k === "rock") {
          const tX = e.tx + ox,
            tY = e.ty + oy,
            p = Math.min(1, e.tt / e.T);
          ctx.strokeStyle = `rgba(255,120,40,${0.3 + p * 0.5})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(tX, tY, 26, 0, 7);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = `rgba(0,0,0,${0.15 + p * 0.25})`;
          ctx.beginPath();
          ctx.ellipse(X, Y, 7 + p * 3, 5 + p * 2, 0, 0, 7);
          ctx.fill();
          const ry = Y - e.z;
          ctx.fillStyle = "#4a403a";
          ctx.beginPath();
          ctx.arc(X, ry, 8, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#ff8a2a";
          ctx.beginPath();
          ctx.arc(X + 2, ry - 1, 2.6, 0, 7);
          ctx.arc(X - 3, ry + 2, 1.8, 0, 7);
          ctx.fill();
          continue;
        }
        if (e.k === "poison") {
          const v = Math.hypot(e.vx, e.vy) || 1,
            ux = e.vx / v,
            uy = e.vy / v,
            L = 30;
          ctx.save();
          ctx.lineCap = "round";
          ctx.strokeStyle = "rgba(0,18,28,.22)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(X + 3, Y + 4);
          ctx.lineTo(X + 3 - ux * L, Y + 4 - uy * L);
          ctx.stroke();
          const g = ctx.createLinearGradient(X, Y, X - ux * L, Y - uy * L);
          g.addColorStop(0, "rgba(215,240,170,.95)");
          g.addColorStop(0.4, "rgba(150,205,90,.75)");
          g.addColorStop(1, "rgba(120,180,70,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(X, Y);
          ctx.lineTo(X - ux * L, Y - uy * L);
          ctx.stroke();
          ctx.strokeStyle = "rgba(240,255,220,.8)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(X, Y);
          ctx.lineTo(X - ux * L * 0.5, Y - uy * L * 0.5);
          ctx.stroke();
          ctx.fillStyle = "rgba(170,220,110,.7)";
          for (let i = 1; i < 4; i++) {
            const f = i * 8 + Math.sin(gameTime * 20 + i * 3) * 2,
              o = Math.sin(gameTime * 13 + i * 5) * 2.4;
            ctx.beginPath();
            ctx.arc(X - ux * f - uy * o, Y - uy * f + ux * o, 0.9, 0, 7);
            ctx.fill();
          }
          ctx.restore();
          continue;
        }
        if (e.k === "shot") {
          ctx.fillStyle = "rgba(0,0,0,.25)";
          ctx.beginPath();
          ctx.arc(X + 3, Y + 4, 3.5, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#2b2b2b";
          ctx.beginPath();
          ctx.arc(X, Y, 4, 0, 7);
          ctx.fill();
          continue;
        }
        const cc =
          e.k === "poison"
            ? ["#f4ffc0", "#9ae040", "rgba(110,200,40,0)"]
            : e.k === "ghost"
              ? ["#eafff2", "#6dffa8", "rgba(60,255,150,0)"]
              : ["#fff2b0", "#ff8a2a", "rgba(255,60,20,0)"];
        const g = ctx.createRadialGradient(X, Y, 1, X, Y, 14);
        g.addColorStop(0, cc[0]);
        g.addColorStop(0.4, cc[1]);
        g.addColorStop(1, cc[2]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(X, Y, 14, 0, 7);
        ctx.fill();
      }
      drawMortar(ox, oy);
      for (const b of balls) {
        if (b.delay > 0) continue;
        if (b.harpoon) {
          const X = b.x + ox,
            Y = b.y + oy,
            a = Math.atan2(b.vy, b.vx);
          ctx.save();
          ctx.translate(X, Y);
          ctx.rotate(a);
          ctx.strokeStyle = "#5a3a1e";
          ctx.lineWidth = 2.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-22, 0);
          ctx.lineTo(4, 0);
          ctx.stroke();
          ctx.fillStyle = "#c9ced4";
          ctx.beginPath();
          ctx.moveTo(10, 0);
          ctx.lineTo(2, -4);
          ctx.lineTo(4, 0);
          ctx.lineTo(2, 4);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "rgba(230,230,220,.6)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-22, 0);
          ctx.quadraticCurveTo(-34, 6, -46, 2);
          ctx.stroke();
          ctx.restore();
          continue;
        }
        if (b.blade) continue;
        if (b.arrow) {
          drawArrowSprite(ctx, b.x + ox, b.y + oy, Math.atan2(b.vy, b.vx), b.arrow);
          continue;
        }
        if (b.bullet) {
          const X = b.x + ox,
            Y = b.y + oy,
            v = Math.hypot(b.vx, b.vy),
            ux = b.vx / v,
            uy = b.vy / v,
            g = ctx.createLinearGradient(X, Y, X - ux * 26, Y - uy * 26);
          g.addColorStop(0, "rgba(255,245,200,1)");
          g.addColorStop(1, "rgba(255,180,80,0)");
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = g;
          ctx.lineWidth = 2.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(X, Y);
          ctx.lineTo(X - ux * 26, Y - uy * 26);
          ctx.stroke();
          ctx.drawImage(softDot("255,210,120"), X - 5, Y - 5, 10, 10);
          ctx.restore();
          continue;
        }
        ctx.fillStyle = "rgba(0,0,0,.25)";
        ctx.beginPath();
        ctx.arc(b.x + ox + 3, b.y + oy + 4, 4, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#2b2b2b";
        ctx.beginPath();
        ctx.arc(b.x + ox, b.y + oy, 4.5, 0, 7);
        ctx.fill();
      }
      for (const p of effects) {
        const al = Math.min(1, p.life * 1.6) * (p.a || 1);
        if (p.grow || p.r > 3.4) {
          const sq = p.sq || (p.sq = 0.75 + Math.random() * 0.5),
            rr = p.r * 1.6;
          ctx.globalAlpha = al;
          ctx.drawImage(softDot(p.c), p.x + ox - rr * sq, p.y + oy - rr / sq, rr * 2 * sq, (rr * 2) / sq);
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = `rgba(${p.c},${al})`;
          ctx.beginPath();
          ctx.arc(p.x + ox, p.y + oy, p.r, 0, 7);
          ctx.fill();
        }
      }
    }

    // Ce que cette partie montre au reste du jeu
    return { drawMonster, drawFloatTxt, softDot, drawShots };
  })();
});