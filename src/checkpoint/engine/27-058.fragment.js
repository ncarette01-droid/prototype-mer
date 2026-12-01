

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= VIE DE L'EAU : éclats de poissons, ondes, lieux de pêche spéciaux =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // (L'ombre de la coque qui se rapproche du fond près des côtes est dans drawBoat, js/03-mer-equipements.js ;
  // les empreintes mouillées après le débarquement sont avec les traces de pas, dans js/12-a-pied.js.)
  // Réglages : REGLAGES.vieDeLEau.

  const { updateVieEau, drawVieEau, ondeEau, vieEauEtat, lieuPecheAt, lieuPecheUtilise, lieuxPeche } =
    (() => {
      const ondes = [], // anneaux qui s'élargissent à la surface
        eclats = [], // reflets argentés (ou ride cuivrée au large) au-dessus des bancs
        eclatsMax = 50;
      let amarre = false,
        ondeT = 0;

      function onde(x, y, taille = 1) {
        ondes.push({ x, y, t: 0, k: taille });
        if (ondes.length > 40) ondes.shift();
      }

      // ----- Lieux de pêche spéciaux -----
      // remous (dérive, espèces rares plus fréquentes), sous les petites épaves (plus gros poissons),
      // sources chaudes près des îles volcaniques (qualité supérieure), trous bleus au large (grands fonds).
      const lieuxPeche = { remous: [], sources: null, trous: null };
      let remousT = 20;
      function graine(n) {
        let v = n % 2147483647 || 1;
        return () => (v = (v * 16807) % 2147483647) / 2147483647;
      }
      function lieuxFixes() {
        if (!lieuxPeche.sources) {
          lieuxPeche.sources = [];
          for (const is of islands) {
            if (is.b !== 3 || is.home) continue;
            const r = graine(islands.indexOf(is) * 131 + 7);
            for (let k = 0; k < 2; k++) {
              const a = r() * Math.PI * 2,
                R = radiusAt(is, a) + 48;
              lieuxPeche.sources.push({
                k: "source",
                nom: "Source chaude",
                x: is.x + Math.cos(a) * R,
                y: is.y + Math.sin(a) * R,
              });
            }
          }
        }
        if (!lieuxPeche.trous && islands.length > 3) {
          lieuxPeche.trous = [];
          let x0 = Infinity,
            x1 = -Infinity,
            y0 = Infinity,
            y1 = -Infinity;
          for (const is of islands) {
            x0 = Math.min(x0, is.x);
            x1 = Math.max(x1, is.x);
            y0 = Math.min(y0, is.y);
            y1 = Math.max(y1, is.y);
          }
          const r = graine(4243);
          for (let k = 0; k < 400 && lieuxPeche.trous.length < 8; k++) {
            const x = x0 + r() * (x1 - x0),
              y = y0 + r() * (y1 - y0);
            if (coastDist(x, y) < 450) continue;
            if (lieuxPeche.trous.some((q) => Math.hypot(q.x - x, q.y - y) < 1500)) continue;
            lieuxPeche.trous.push({ k: "trou", nom: "Trou bleu", x, y });
          }
        }
      }
      function updateLieux(dt) {
        const R = REGLAGES.peche;
        for (let i = lieuxPeche.remous.length - 1; i >= 0; i--) {
          const q = lieuxPeche.remous[i];
          q.x += Math.cos(q.a) * 6 * dt;
          q.y += Math.sin(q.a) * 6 * dt;
          q.a += Math.sin(gameTime * 0.1 + i) * 0.1 * dt;
          q.vie -= dt;
          if (q.vie <= 0 || q.reste <= 0 || Math.hypot(q.x - boat.x, q.y - boat.y) > 2200)
            lieuxPeche.remous.splice(i, 1);
        }
        if (foot.on || mine.on) return;
        if (lieuxPeche.remous.length < R.remousMax && (remousT -= dt) <= 0) {
          remousT = 40 + Math.random() * 40;
          for (let k = 0; k < 12; k++) {
            const a = Math.random() * 7,
              d = 450 + Math.random() * 500,
              x = boat.x + Math.cos(a) * d,
              y = boat.y + Math.sin(a) * d;
            if (coastDistQ(x, y) < 140) continue;
            lieuxPeche.remous.push({
              k: "remous",
              nom: "Remous",
              x,
              y,
              a: Math.random() * 7,
              vie: 150,
              reste: R.remousPrises,
            });
            break;
          }
        }
      }
      function lieuPecheAt(x, y) {
        lieuxFixes();
        let best = null,
          bd = Infinity;
        const voir = (q, r) => {
          const d = Math.hypot(q.x - x, q.y - y);
          if (d < r && d < bd) {
            bd = d;
            best = q;
          }
        };
        for (const q of lieuxPeche.remous) voir(q, 46);
        for (const q of lieuxPeche.sources || []) voir(q, 42);
        for (const q of lieuxPeche.trous || []) voir(q, 72);
        for (const e of epaves) voir({ k: "epave", nom: "Sous l’épave", x: e.x, y: e.y }, 60);
        return best && Object.assign(Object.create(best), { d: bd, ref: best });
      }
      function lieuPecheUtilise(L) {
        const q = L.ref || L;
        if (q.k === "remous") q.reste--;
      }
      function drawLieux(ox, oy) {
        lieuxFixes();
        const vis = (q, m) => q.x + ox > -m && q.x + ox < W + m && q.y + oy > -m && q.y + oy < H + m;
        ctx.save();
        // trous bleus : cercle d'eau très profonde, bord adouci
        for (const q of lieuxPeche.trous || []) {
          if (!vis(q, 120)) continue;
          const X = q.x + ox,
            Y = q.y + oy;
          ctx.save();
          ctx.translate(X, Y);
          ctx.scale(1, 0.62);
          const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 90);
          g.addColorStop(0, "rgba(4,18,58,.75)");
          g.addColorStop(0.6, "rgba(8,34,90,.45)");
          g.addColorStop(1, "rgba(10,50,110,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, 90, 0, 7);
          ctx.fill();
          ctx.strokeStyle = `rgba(160,210,255,${(0.18 + 0.08 * Math.sin(gameTime * 1.5)).toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, 60 + Math.sin(gameTime) * 3, 0, 7);
          ctx.stroke();
          ctx.restore();
        }
        // remous : spirale d'écume qui tourne
        for (const q of lieuxPeche.remous) {
          if (!vis(q, 80)) continue;
          const X = q.x + ox,
            Y = q.y + oy,
            fade = Math.min(1, q.vie / 4, (150 - q.vie) / 3);
          ctx.strokeStyle = `rgba(235,250,255,${(0.55 * fade).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          for (let b = 0; b < 3; b++) {
            ctx.beginPath();
            for (let u = 0; u < 1; u += 0.04) {
              const a = -gameTime * 2.2 + b * 2.09 + u * 5,
                r = 6 + u * 34;
              const px = X + Math.cos(a) * r,
                py = Y + Math.sin(a) * r * 0.5;
              if (u === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
          ctx.fillStyle = `rgba(10,60,90,${(0.35 * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(X, Y, 8, 4, 0, 0, 7);
          ctx.fill();
        }
        // sources chaudes : bulles qui montent et léger voile tiède
        for (const q of lieuxPeche.sources || []) {
          if (!vis(q, 60)) continue;
          const X = q.x + ox,
            Y = q.y + oy;
          const g = ctx.createRadialGradient(X, Y, 2, X, Y, 34);
          g.addColorStop(0, "rgba(255,190,120,.28)");
          g.addColorStop(1, "rgba(255,190,120,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(X, Y, 34, 18, 0, 0, 7);
          ctx.fill();
          for (let i = 0; i < 6; i++) {
            const u = (gameTime * 0.8 + i / 6) % 1,
              bx = X + Math.sin(i * 2.3 + gameTime) * 12,
              by = Y + Math.cos(i * 1.7) * 6 - u * 6;
            ctx.strokeStyle = `rgba(250,250,255,${(0.7 * (1 - u)).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(bx, by, 1.5 + u * 2.5, 0, 7);
            ctx.stroke();
          }
        }
        // sous les épaves : ombres de poissons qui tournent dessous
        for (const e of epaves) {
          if (!vis(e, 80)) continue;
          for (let i = 0; i < 3; i++) {
            const a = gameTime * (0.6 + i * 0.15) + i * 2.1,
              fx = e.x + ox + Math.cos(a) * (34 + i * 6),
              fy = e.y + oy + Math.sin(a) * (16 + i * 3);
            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(a + Math.PI / 2);
            ctx.fillStyle = "rgba(10,40,60,.32)";
            ctx.beginPath();
            ctx.ellipse(0, 0, 8, 3, 0, 0, 7);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-7, 0);
            ctx.lineTo(-12, -3);
            ctx.lineTo(-12, 3);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
        ctx.restore();
      }

      function updateVieEau(dt) {
        if (dt <= 0) return;
        updateLieux(dt);
        const R = REGLAGES.vieDeLEau;
        // remous quand le bateau s'amarre
        const d = docked();
        if (d && !amarre) for (let i = 0; i < 3; i++) setTimeout(() => onde(boat.x, boat.y, 1.6), i * 260);
        amarre = d;
        // ondes douces autour de la coque quand le bateau avance lentement ou dérive
        const sp = Math.hypot(boat.vx, boat.vy);
        if (!foot.on && sp > 2 && sp < 20) {
          ondeT -= dt;
          if (ondeT <= 0) {
            ondeT = 1.1;
            onde(boat.x - Math.cos(boat.a) * 12, boat.y - Math.sin(boat.a) * 12, 1);
          }
        }
        for (let i = ondes.length - 1; i >= 0; i--) if ((ondes[i].t += dt) > 2.2) ondes.splice(i, 1);
        // éclats de poissons au-dessus des bancs visibles (argentés près des côtes, ride cuivrée au large)
        if (!foot.on || Math.hypot(foot.x - boat.x, foot.y - boat.y) < 700)
          for (const b of schools) {
            if (Math.abs(b.x - cam.x) > W || Math.abs(b.y - cam.y) > H) continue;
            if (Math.random() < dt * 1.4 * R.eclatsPoissons) {
              const large = coastDistQ(b.x, b.y) > 320;
              eclats.push({
                x: b.x + (Math.random() - 0.5) * 50,
                y: b.y + (Math.random() - 0.5) * 30,
                t: 0,
                a: (Math.random() - 0.5) * 1.2,
                large,
              });
            }
          }
        for (let i = eclats.length - 1; i >= 0; i--) if ((eclats[i].t += dt) > 0.9) eclats.splice(i, 1);
        if (eclats.length > eclatsMax) eclats.splice(0, eclats.length - eclatsMax);
      }

      function drawVieEau(ox, oy) {
        if (mine.on) return;
        drawLieux(ox, oy);
        ctx.save();
        // ondes : anneaux aplatis qui s'élargissent et s'effacent
        ctx.lineWidth = 1.3;
        for (const o of ondes) {
          const u = o.t / 2.2,
            r = (6 + u * 34) * o.k;
          ctx.strokeStyle = `rgba(235,250,255,${(0.45 * (1 - u) ** 1.5).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(o.x + ox, o.y + oy, r, r * 0.45, 0, 0, 7);
          ctx.stroke();
        }
        // éclats : un poisson qui retourne son flanc au soleil (ou une longue ride cuivrée au large)
        for (const e of eclats) {
          const u = e.t / 0.9,
            k = Math.sin(u * Math.PI);
          const X = e.x + ox,
            Y = e.y + oy;
          if (e.large) {
            ctx.strokeStyle = `rgba(232,170,96,${(0.55 * k).toFixed(3)})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(X - 14, Y);
            ctx.quadraticCurveTo(X, Y - 2 * k, X + 14, Y);
            ctx.stroke();
          } else {
            ctx.fillStyle = `rgba(245,250,255,${(0.9 * k).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(X, Y, 3.2, 1.1, e.a, 0, 7);
            ctx.fill();
            ctx.fillStyle = `rgba(255,255,255,${(0.5 * k).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(X + 4, Y - 2 * k, 0.9, 0, 7);
            ctx.arc(X - 3, Y - 1.5 * k, 0.7, 0, 7);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // pour les tests : combien d'ondes, d'éclats et d'empreintes en ce moment
      const vieEauEtat = () => ({ ondes: ondes.length, eclats: eclats.length });
      return {
        updateVieEau,
        drawVieEau,
        ondeEau: onde,
        vieEauEtat,
        lieuPecheAt,
        lieuPecheUtilise,
        lieuxPeche,
      };
    })();
});