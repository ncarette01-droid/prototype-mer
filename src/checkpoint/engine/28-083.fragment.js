

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= SOIRÉES SUR L'ÎLE : étincelles du feu, torches, lucioles dorées, étoiles et lune sur l'eau =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // torcheBambou dessine la décoration « Torche » (drawDecoItem, js/14-batiments.js) ;
  // soireesLumieres est appelé pendant les lueurs de nuit de drawSky (js/17-rendu-monde.js), en mode « lighter ».
  // Réglages : REGLAGES.soirees.

  const { torcheBambou, soireesLumieres } = (() => {
    const OL = "#5a3b25"; // contour bois, comme les accessoires du camp

    // Torche en bambou (décoration « Torche » à poser soi-même, voir drawDecoItem dans js/14-batiments.js) :
    // tête de chiffon noircie le jour, flamme aux couleurs du feu de camp la nuit. Dessinée au pied (X, Y), échelle s.
    function torcheBambou(c, X, Y, t, sd, allumee, s = 1) {
      c.save();
      c.translate(X, Y);
      c.scale(s, s);
      X = 0;
      Y = 0;
      const ctx = c;
      ctx.fillStyle = "rgba(40,30,15,.28)";
      ctx.beginPath();
      ctx.ellipse(X + 2, Y + 1, 5, 2, 0, 0, 7);
      ctx.fill();
      const h = 34;
      // perche en bambou
      ctx.fillStyle = OL;
      ctx.beginPath();
      ctx.roundRect(X - 3, Y - h, 6, h + 1, 2.5);
      ctx.fill();
      ctx.fillStyle = "#d8b765";
      ctx.beginPath();
      ctx.roundRect(X - 1.8, Y - h + 1, 3.6, h - 1, 1.6);
      ctx.fill();
      ctx.fillStyle = OL;
      for (const k of [10, 21]) ctx.fillRect(X - 2.6, Y - h + k, 5.2, 1.4);
      // coupe en bois et cordage
      ctx.fillStyle = OL;
      ctx.beginPath();
      ctx.roundRect(X - 6, Y - h - 5, 12, 7, 3);
      ctx.fill();
      ctx.fillStyle = "#9f6a3a";
      ctx.beginPath();
      ctx.roundRect(X - 4.8, Y - h - 4, 9.6, 5, 2.4);
      ctx.fill();
      ctx.fillStyle = "#e6cf98";
      ctx.fillRect(X - 4.6, Y - h - 2, 9.2, 1.2);
      // tête de torche : chiffon enroulé, noirci par le feu
      ctx.fillStyle = OL;
      ctx.beginPath();
      ctx.ellipse(X, Y - h - 6.5, 5.2, 4.2, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = allumee ? "#7a4a2a" : "#4a3a30";
      ctx.beginPath();
      ctx.ellipse(X, Y - h - 6.5, 4.1, 3.1, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = allumee ? "#a8683a" : "#6e5a4a";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(X - 3.6, Y - h - 7.5);
      ctx.lineTo(X + 3.6, Y - h - 6);
      ctx.moveTo(X - 3.2, Y - h - 5);
      ctx.lineTo(X + 3.2, Y - h - 4);
      ctx.stroke();
      if (!allumee) return void c.restore();
      // flamme aux couleurs du feu de camp
      const f = 1 + Math.sin(t * 9 + sd) * 0.12,
        w = Math.sin(t * 6 + sd) * 1.6,
        b = Y - h - 8;
      const flamme = (col, larg, haut, pen) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(X - larg, b);
        ctx.bezierCurveTo(X - larg * 1.4, b - haut * 0.45, X - larg * 0.3, b - haut * 0.7, X + pen, b - haut);
        ctx.bezierCurveTo(X + larg * 0.4, b - haut * 0.65, X + larg * 1.4, b - haut * 0.35, X + larg, b);
        ctx.quadraticCurveTo(X, b + 2, X - larg, b);
        ctx.fill();
      };
      flamme("#d94725", 5.5, 15 * f, w);
      flamme("#ff9a36", 3.8, 11 * f, w * 0.7);
      flamme("#ffe49b", 2, 6.5 * f, w * 0.4);
      c.restore();
    }

    // ---------- lueurs de nuit (appelé dans drawSky, ctx en mode « lighter ») ----------
    const hash = (a, b) => {
      const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    function essaims() {
      // essaims de lucioles : la plaine du flamboyant, les herbes hautes, et deux coins d'ombre
      const L = [
        [ARBRE_CENTRE.x - 30, ARBRE_CENTRE.y + 10],
        [ARBRE_CENTRE.x + 34, ARBRE_CENTRE.y + 18],
      ];
      const herbes = (islands[0]?.decorB || []).filter((q) => q.k === "herbes");
      for (let i = 0; i < herbes.length && L.length < 4; i += 5) L.push([herbes[i].x, herbes[i].y - 10]);
      L.push([HOME.x - 120, HOME.y + 60], [HOME.x + 40, HOME.y + 150]);
      return L;
    }
    function soireesLumieres(glow, ox, oy, z, dk) {
      const R = REGLAGES.soirees,
        t = ecoMode ? 0 : gameTime;
      // --- étoiles et lune qui se reflètent dans la mer
      if (dk > 0.15) {
        const a0 = (dk - 0.15) / 0.85,
          G = 64,
          x0 = Math.floor(-ox / G) - 1,
          y0 = Math.floor(-oy / G) - 1,
          x1 = Math.ceil((W / z - ox) / G) + 1,
          y1 = Math.ceil((H / z - oy) / G) + 1;
        for (let gx = x0; gx < x1; gx++)
          for (let gy = y0; gy < y1; gy++) {
            if (hash(gx, gy) > R.etoilesDensite) continue;
            const x = (gx + hash(gy, gx)) * G,
              y = (gy + hash(gx + 7, gy - 3)) * G;
            if (coastDistQ(x, y) < 10) continue;
            const tw = 0.45 + 0.55 * Math.sin(t * (1.5 + hash(gx, 9) * 2) + gx * 3 + gy);
            if (tw < 0.05) continue;
            const X = (x + ox) * z,
              Y = (y + oy) * z,
              grande = hash(gy, 13) < 0.18;
            ctx.globalAlpha = a0 * tw * (grande ? 0.95 : 0.7);
            ctx.fillStyle = "#fff6d6";
            if (grande) {
              // petite étoile ronde à quatre branches, comme les étoiles du jeu
              const r = 3.2 * z;
              ctx.beginPath();
              ctx.moveTo(X, Y - r);
              ctx.quadraticCurveTo(X, Y, X + r, Y);
              ctx.quadraticCurveTo(X, Y, X, Y + r);
              ctx.quadraticCurveTo(X, Y, X - r, Y);
              ctx.quadraticCurveTo(X, Y, X, Y - r);
              ctx.fill();
            } else {
              ctx.beginPath();
              ctx.arc(X, Y, 1.1 * z, 0, 7);
              ctx.fill();
            }
          }
        // colonne de lumière de la lune : quelques galets clairs, irréguliers, qui scintillent (seulement sur l'eau)
        const mx = W * R.luneX;
        for (let i = 0; i < 22; i++) {
          const v = hash(i, 41),
            Y = v * H,
            k = Math.sin(v * Math.PI),
            sc = Math.max(0, Math.sin(t * (1.1 + hash(i, 5)) + i * 2.7)),
            larg = (3 + k * 11 * hash(i, 6)) * z,
            X = mx + (hash(i, 7) - 0.5) * (10 + k * 26) * z + Math.sin(t * 0.7 + i) * 3 * z;
          if (sc < 0.15 || coastDistQ(X / z - ox, Y / z - oy) < 12) continue;
          ctx.globalAlpha = a0 * sc * (0.12 + 0.3 * k);
          ctx.fillStyle = "#fff3c4";
          ctx.beginPath();
          ctx.roundRect(X - larg, Y - 1.3 * z, larg * 2, 2.6 * z, 1.3 * z);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      // --- île principale : feu, torches, étincelles, lucioles
      const is = islands[0];
      if (!is || Math.abs((HOME.x + ox) * z - W / 2) > W + HOME.r * z) return;
      // torches posées par le joueur : lueur orangée
      for (const d of partie.decorations)
        if (d.k === "torche") {
          const fl = 0.85 + 0.15 * Math.sin(t * 9 + d.x);
          glow(d.x, d.y - 36, 56, "255,150,60", 0.3 * fl);
          glow(d.x, d.y - 36, 16, "255,210,120", 0.45 * fl);
        }
      if (FIRE.t > 0) {
        // étincelles qui montent du feu
        for (let i = 0; i < R.etincelles; i++) {
          const ph = (t * 0.55 + hash(i, 2)) % 1,
            x = CAMP.x + (hash(i, 5) - 0.5) * 16 + Math.sin(ph * 6 + i) * 6,
            y = CAMP.y - 18 - ph * 64;
          glow(x, y, 3.5 * (1 - ph * 0.4), "255,150,50", 0.9 * (1 - ph));
        }
      }
      if (dk > 0.3) {
        // lucioles dorées en essaims
        const a = Math.min(1, (dk - 0.3) * 2);
        essaims().forEach(([cx, cy], e) => {
          for (let i = 0; i < R.luciolesParEssaim; i++) {
            const s = e * 31 + i,
              x = cx + Math.sin(t * (0.35 + hash(s, 1) * 0.3) + s) * 26 + Math.sin(t * 1.3 + s * 2) * 4,
              y = cy + Math.cos(t * (0.3 + hash(s, 3) * 0.3) + s * 1.4) * 16;
            const bl = Math.max(0, Math.sin(t * (1.4 + hash(s, 4)) + s * 3.3));
            if (bl < 0.05) continue;
            glow(x, y, 5, "255,214,90", 0.55 * a * bl);
            glow(x, y, 1.6, "255,250,210", 0.9 * a * bl);
          }
        });
      }
    }
    return { torcheBambou, soireesLumieres };
  })();
});