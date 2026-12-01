

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= DÉCOR DES BIOMES : arbres, flaques, herbes… posés sur les îles régionales =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Îles de mangrove (2.6.218), glacées, du récif, des brumes et des abysses (2.6.220). Décor seulement, sans action ;
  // les gros éléments font obstacle (decorBloque, appelé par blocked() dans js/12-a-pied.js).
  // Chaque dessin se fait autour de (x, y) = point de contact au sol ; s = échelle, t = temps, sd = graine.
  // Réglages : REGLAGES.decor.

  const { decorBiomesPass, decorBloque, drawPortVivant, placeCoque, herbeProche } = (() => {
    function rnd(sd) {
      let v = sd % 2147483647 || 1;
      return () => (v = (v * 16807) % 2147483647) / 2147483647;
    }
    function ombre(c, x, y, rx, ry, a = 0.28) {
      c.fillStyle = `rgba(14,30,16,${a})`;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, 7);
      c.fill();
    }
    // --- Palétuvier : pied (racines en arches + tronc) et canopée séparés, pour que le héros passe derrière ---
    function paletuvierPied(c, x, y, s, sd) {
      const r = rnd(sd);
      ombre(c, x + 4 * s, y + 2 * s, 30 * s, 12 * s, 0.22);
      // vase humide autour des racines
      c.fillStyle = "rgba(70,58,34,.55)";
      c.beginPath();
      c.ellipse(x, y, 26 * s, 10 * s, 0, 0, 7);
      c.fill();
      // racines en arches, de l'arrière vers l'avant
      const n = 7;
      const arcs = [];
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (0.05 + (0.9 * i) / (n - 1)) + (r() - 0.5) * 0.2;
        arcs.push({ a, L: (18 + r() * 9) * s, h: (9 + r() * 6) * s, back: Math.sin(a) < 0.5 });
      }
      for (const pass of [true, false])
        for (const q of arcs) {
          if (q.back !== pass) continue;
          const ex = x + Math.cos(Math.PI - q.a) * q.L,
            ey = y + Math.sin(q.a) * q.L * 0.38 - 0 * s;
          const top = y - 12 * s;
          c.strokeStyle = pass ? "#493929" : "#685038";
          c.lineWidth = 3.2 * s;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(x + (ex - x) * 0.12, top);
          c.bezierCurveTo(x + (ex - x) * 0.45, top - q.h * 0.6, ex, ey - q.h, ex, ey);
          c.stroke();
          if (!pass) {
            c.strokeStyle = "rgba(255,230,180,.22)";
            c.lineWidth = 1 * s;
            c.beginPath();
            c.moveTo(x + (ex - x) * 0.14, top - 1 * s);
            c.bezierCurveTo(
              x + (ex - x) * 0.45,
              top - q.h * 0.6 - 1 * s,
              ex - 1 * s,
              ey - q.h,
              ex - 1 * s,
              ey - 1 * s,
            );
            c.stroke();
          }
        }
      // tronc
      const g = c.createLinearGradient(x - 5 * s, 0, x + 5 * s, 0);
      g.addColorStop(0, "#584430");
      g.addColorStop(0.5, "#775c42");
      g.addColorStop(1, "#493726");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - 5 * s, y - 10 * s);
      c.lineTo(x - 4 * s, y - 40 * s);
      c.lineTo(x + 4 * s, y - 40 * s);
      c.lineTo(x + 5.5 * s, y - 10 * s);
      c.closePath();
      c.fill();
    }
    function paletuvierCanopee(c, x, y, s, sd, t = 0, masque = 1) {
      const r = rnd(sd + 7);
      const cy = y - 48 * s,
        sway = (Math.sin(t * 0.9 + sd) * 1.2 * (0.6 + VENT.f) + VENT.x * 2.5) * s;
      const blobs = [];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + r() * 0.5,
          d = (12 + r() * 12) * s;
        blobs.push([x + Math.cos(a) * d * 1.25 + sway, cy + Math.sin(a) * d * 0.7, (13 + r() * 7) * s]);
      }
      blobs.push([x + sway, cy - 4 * s, 18 * s]);
      // chaque couche est un seul tracé (moins d'appels de dessin)
      const couche = (dx, dy, k, filtre) => {
        c.beginPath();
        blobs.forEach(([bx, by, br], i) => {
          if (filtre && !filtre(i)) return;
          c.moveTo(bx + dx(br) + br * k, by + dy(br));
          c.arc(bx + dx(br), by + dy(br), br * k, 0, 7);
        });
        c.fill();
      };
      c.save();
      if (masque < 1) {
        // le héros est dessous : seulement une silhouette claire et transparente, avec son contour
        c.globalAlpha = masque;
        c.fillStyle = "#345831";
        couche(
          () => 0,
          () => 0,
          1,
        );
        c.restore();
        return;
      }
      c.fillStyle = "#253f25";
      couche(
        () => 2 * s,
        () => 4 * s,
        1,
      );
      const cols = ["#345831", "#3d6738", "#31502c"];
      for (let k = 0; k < 3; k++) {
        c.fillStyle = cols[k];
        couche(
          () => 0,
          () => 0,
          1,
          (i) => i % 3 === k,
        );
      }
      c.fillStyle = "rgba(170,220,120,.16)";
      couche(
        (br) => -br * 0.3,
        (br) => -br * 0.35,
        0.5,
      );
      // petites feuilles claires
      c.fillStyle = "#66954e";
      c.beginPath();
      for (let i = 0; i < 14; i++) {
        const a = r() * 7,
          d = r() * 30 * s,
          lx = x + Math.cos(a) * d * 1.2 + sway,
          ly = cy + Math.sin(a) * d * 0.6 - 4 * s;
        c.moveTo(lx + Math.cos(a) * 2.6 * s, ly + Math.sin(a) * 2.6 * s);
        c.ellipse(lx, ly, 2.6 * s, 1.2 * s, a, 0, 7);
      }
      c.fill();
      c.restore();
    }
    function ombreCanopee(c, x, y, s) {
      ombre(c, x + 12 * s, y + 4 * s, 40 * s, 15 * s, 0.18);
    }
    // --- Flaque d'eau verte + nénuphars + éclats de poissons ---
    function flaque(c, x, y, s, sd, t = 0) {
      const r = rnd(sd);
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        pts.push([Math.cos(a) * (24 + r() * 8) * s, Math.sin(a) * (11 + r() * 4) * s]);
      }
      const path = (k) => {
        c.beginPath();
        pts.forEach(([px, py], i) => {
          const [nx, ny] = pts[(i + 1) % pts.length];
          const mx = (px + nx) / 2,
            my = (py + ny) / 2;
          if (!i)
            c.moveTo(
              x + ((pts[pts.length - 1][0] + px) / 2) * k,
              y + ((pts[pts.length - 1][1] + py) / 2) * k,
            );
          c.quadraticCurveTo(x + px * k, y + py * k, x + mx * k, y + my * k);
        });
        c.closePath();
      };
      c.fillStyle = "#6c6043";
      path(1.12);
      c.fill();
      const g = c.createRadialGradient(x, y, 2, x, y, 30 * s);
      g.addColorStop(0, "#375a4b");
      g.addColorStop(1, "#547756");
      c.fillStyle = g;
      path(1);
      c.fill();
      // reflet du ciel
      c.fillStyle = "rgba(220,240,220,.18)";
      c.beginPath();
      c.ellipse(x - 6 * s, y - 3 * s, 10 * s, 2.5 * s, -0.1, 0, 7);
      c.fill();
      // nénuphars
      for (let i = 0; i < 3; i++) {
        const px = x + (r() - 0.5) * 30 * s,
          py = y + (r() - 0.5) * 12 * s,
          a = r() * 7;
        c.fillStyle = "#639549";
        c.beginPath();
        c.moveTo(px, py);
        c.arc(px, py, 3.6 * s, a, a + Math.PI * 1.75);
        c.closePath();
        c.fill();
        if (i === 0) {
          c.fillStyle = "#edc8d5";
          c.beginPath();
          c.arc(px + 1 * s, py - 1 * s, 1.4 * s, 0, 7);
          c.fill();
        }
      }
      // éclats argentés (un petit poisson qui tourne)
      for (let i = 0; i < 2; i++) {
        const ph = t * 1.3 + i * 3.1 + sd,
          k = Math.max(0, Math.sin(ph * 2.1));
        if (k < 0.35) continue;
        const fx = x + Math.cos(ph) * 12 * s,
          fy = y + Math.sin(ph) * 4 * s;
        c.fillStyle = `rgba(235,245,255,${(k * 0.9).toFixed(2)})`;
        c.beginPath();
        c.ellipse(fx, fy, 2.4 * s, 0.8 * s, ph + Math.PI / 2, 0, 7);
        c.fill();
      }
    }
    function roseaux(c, x, y, s, sd, t = 0) {
      const r = rnd(sd);
      ombre(c, x + 2 * s, y + 1 * s, 9 * s, 3.5 * s, 0.2);
      const n = 7 + ((r() * 4) | 0);
      for (let i = 0; i < n; i++) {
        const bx = x + (r() - 0.5) * 12 * s,
          h = (14 + r() * 12) * s,
          lean = (r() - 0.5) * 6 * s + (Math.sin(t * 1.4 + i + sd) * 1.2 * (0.6 + VENT.f) + VENT.x * 5) * s;
        c.strokeStyle = i % 3 ? "#72964a" : "#8cab59";
        c.lineWidth = 1.3 * s;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(bx, y);
        c.quadraticCurveTo(bx + lean * 0.3, y - h * 0.6, bx + lean, y - h);
        c.stroke();
        if (i % 3 === 0) {
          c.fillStyle = "#76593c";
          c.beginPath();
          c.ellipse(bx + lean * 0.85, y - h * 0.85, 1.4 * s, 3.4 * s, lean * 0.04, 0, 7);
          c.fill();
        }
      }
    }
    // --- Tronc creux couché, mousse et champignons ---
    function troncCreux(c, x, y, s, sd, rot = -0.15) {
      const r = rnd(sd);
      ombre(c, x + 3 * s, y + 4 * s, 34 * s, 8 * s, 0.25);
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      const L = 30 * s,
        R = 8 * s;
      const g = c.createLinearGradient(0, -R, 0, R);
      g.addColorStop(0, "#866c4e");
      g.addColorStop(0.5, "#6a533b");
      g.addColorStop(1, "#493828");
      c.fillStyle = g;
      c.beginPath();
      c.roundRect(-L, -R - 2 * s, L * 2, R * 2, R);
      c.fill();
      // écorce
      c.strokeStyle = "rgba(40,26,14,.45)";
      c.lineWidth = 0.9 * s;
      for (let i = 0; i < 6; i++) {
        const px = -L + 8 * s + i * 9 * s;
        c.beginPath();
        c.moveTo(px, -R);
        c.quadraticCurveTo(px + 3 * s, -2 * s, px - 1 * s, R - 3 * s);
        c.stroke();
      }
      // bout creux (côté gauche)
      c.fillStyle = "#967c5b";
      c.beginPath();
      c.ellipse(-L + 2 * s, -2 * s, 4 * s, R, 0, 0, 7);
      c.fill();
      c.fillStyle = "#251b12";
      c.beginPath();
      c.ellipse(-L + 2.6 * s, -2 * s, 2.6 * s, R * 0.72, 0, 0, 7);
      c.fill();
      // bout coupé (côté droit) : cernes
      c.fillStyle = "#b39673";
      c.beginPath();
      c.ellipse(L - 2 * s, -2 * s, 3.4 * s, R * 0.95, 0, 0, 7);
      c.fill();
      c.strokeStyle = "rgba(110,80,50,.6)";
      c.lineWidth = 0.6 * s;
      c.beginPath();
      c.ellipse(L - 2 * s, -2 * s, 1.8 * s, R * 0.5, 0, 0, 7);
      c.stroke();
      // mousse sur le dessus
      for (let i = 0; i < 7; i++) {
        const px = -L * 0.7 + r() * L * 1.4,
          pr = (3 + r() * 3.5) * s;
        c.fillStyle = i % 2 ? "#749948" : "#62863d";
        c.beginPath();
        c.ellipse(px, -R + 0.5 * s, pr * 1.4, pr * 0.7, 0, 0, 7);
        c.fill();
        c.fillStyle = "rgba(200,240,140,.25)";
        c.beginPath();
        c.ellipse(px - pr * 0.3, -R, pr * 0.6, pr * 0.3, 0, 0, 7);
        c.fill();
      }
      c.restore();
      // champignons au pied
      for (let i = 0; i < 3; i++) {
        const px = x + (6 + i * 5) * s,
          py = y + (5 + (i % 2) * 2) * s,
          cs = (2.2 + r() * 1.6) * s;
        c.fillStyle = "#ece1c8";
        c.fillRect(px - 0.6 * s, py - cs, 1.2 * s, cs);
        c.fillStyle = i === 1 ? "#cb7c40" : "#dda45d";
        c.beginPath();
        c.ellipse(px, py - cs, cs, cs * 0.6, 0, Math.PI, 0);
        c.fill();
        c.fillStyle = "rgba(255,245,220,.8)";
        c.beginPath();
        c.arc(px - cs * 0.3, py - cs * 1.25, 0.6 * s, 0, 7);
        c.fill();
      }
    }
    // --- Barque coincée dans les racines, corde rouge ---
    function racine(c, x0, y0, x1, y1, h, w, col) {
      // racine effilée : épaisse au sol, fine en haut de l'arche
      const n = 10;
      for (let k = 0; k < n; k++) {
        const t0 = k / n,
          t1 = (k + 1) / n;
        const P = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * h];
        const [ax, ay] = P(t0),
          [bx, by] = P(t1);
        c.strokeStyle = col;
        c.lineWidth = w * (0.45 + 0.55 * Math.abs(1 - 2 * t0));
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(ax, ay);
        c.lineTo(bx, by);
        c.stroke();
      }
    }
    function barqueRacines(c, x, y, s, sd, t = 0) {
      ombre(c, x + 6 * s, y + 4 * s, 44 * s, 11 * s, 0.26);
      c.fillStyle = "rgba(70,58,34,.5)";
      c.beginPath();
      c.ellipse(x, y, 40 * s, 10 * s, 0, 0, 7);
      c.fill();
      // racines de l'arrière
      racine(c, x - 40 * s, y - 2 * s, x - 6 * s, y - 4 * s, 30 * s, 4.5 * s, "#493929");
      racine(c, x + 2 * s, y - 4 * s, x + 40 * s, y - 2 * s, 28 * s, 4.5 * s, "#493929");
      // coque vue de trois quarts, perchée et un peu penchée
      const sw = Math.sin(t * 0.8 + sd) * 0.02;
      c.save();
      c.translate(x, y - 30 * s);
      c.rotate(-0.12 + sw);
      const L = 34 * s;
      // extérieur de la coque
      c.fillStyle = "#a67135";
      c.beginPath();
      c.moveTo(-L, -2 * s);
      c.quadraticCurveTo(-L * 0.6, 12 * s, 0, 13 * s);
      c.quadraticCurveTo(L * 0.6, 12 * s, L, -4 * s);
      c.quadraticCurveTo(0, 2 * s, -L, -2 * s);
      c.fill();
      c.strokeStyle = "rgba(90,50,18,.6)";
      c.lineWidth = 1 * s;
      for (let k = 1; k <= 2; k++) {
        c.beginPath();
        c.moveTo(-L + 3 * s, -1 * s + k * 3.2 * s);
        c.quadraticCurveTo(0, 2 * s + k * 3.6 * s, L - 3 * s, -3 * s + k * 3 * s);
        c.stroke();
      }
      // plat-bord (bord supérieur) en ellipse ouverte, intérieur sombre
      c.fillStyle = "#d6a761";
      c.beginPath();
      c.ellipse(0, -3 * s, L, 9 * s, -0.03, 0, 7);
      c.fill();
      c.fillStyle = "#482f1b";
      c.beginPath();
      c.ellipse(0, -3 * s, L - 4 * s, 6.4 * s, -0.03, 0, 7);
      c.fill();
      c.fillStyle = "#5b3d24";
      c.beginPath();
      c.ellipse(0, -1.5 * s, L - 8 * s, 4 * s, -0.03, 0, 7);
      c.fill();
      // bancs
      c.fillStyle = "#be8b4b";
      c.fillRect(-12 * s, -8.5 * s, 4 * s, 11 * s);
      c.fillRect(9 * s, -8.5 * s, 4 * s, 11 * s);
      // rame posée
      c.strokeStyle = "#d2b385";
      c.lineWidth = 1.6 * s;
      c.beginPath();
      c.moveTo(-22 * s, -1 * s);
      c.lineTo(20 * s, -6 * s);
      c.stroke();
      c.restore();
      // racines devant, plus claires, avec pousses vertes
      racine(c, x - 46 * s, y + 3 * s, x - 2 * s, y + 4 * s, 34 * s, 5.5 * s, "#685038");
      racine(c, x + 6 * s, y + 4 * s, x + 46 * s, y + 2 * s, 30 * s, 5.5 * s, "#685038");
      c.fillStyle = "#66954e";
      for (const [lx, ly, a] of [
        [-26, -30, -0.6],
        [-22, -33, 0.4],
        [24, -27, 0.5],
        [28, -24, -0.3],
        [-34, -18, 0.9],
      ]) {
        c.beginPath();
        c.ellipse(x + lx * s, y + ly * s, 4 * s, 1.8 * s, a, 0, 7);
        c.fill();
      }
      // corde rouge qui pend jusqu'au sable, avec piquet
      const px = x + 26 * s,
        py = y - 34 * s,
        gx = x + 50 * s + Math.sin(t * 1.1 + sd) * 1.5 * s,
        gy = y + 14 * s;
      c.strokeStyle = "#bc4037";
      c.lineWidth = 2 * s;
      c.beginPath();
      c.moveTo(px, py);
      c.quadraticCurveTo(px + 8 * s, (py + gy) / 2 + 8 * s, gx, gy);
      c.stroke();
      c.fillStyle = "#76593c";
      c.fillRect(gx - 1.6 * s, gy - 5 * s, 3.2 * s, 8 * s);
      c.fillStyle = "#bc4037";
      c.beginPath();
      c.arc(gx, gy - 4 * s, 1.8 * s, 0, 7);
      c.fill();
    }
    // --- Herbes hautes : touffe dense de longues tiges, qui ondule au vent ---
    // ile = true : herbes de l'île principale (vert proche de l'herbe de l'île, sans épis dorés), 2.6.247
    function herbesHautes(c, x, y, s, sd, t = 0, plie = 0, ile = false, pointe = false) {
      const r = rnd(sd);
      ombre(c, x + 2 * s, y + 1 * s, 16 * s, 5 * s, 0.2);
      const n = 10 + ((r() * 5) | 0);
      const tiges = [];
      for (let i = 0; i < n; i++)
        tiges.push({
          bx: x + (r() - 0.5) * 26 * s,
          by: y + (r() - 0.5) * 6 * s,
          h: (20 + r() * 16) * s,
          l: (r() - 0.5) * 10 * s,
          k: r(),
        });
      tiges.sort((a, b) => a.by - b.by);
      for (const q of tiges) {
        const vent =
          (Math.sin(t * 1.6 + q.bx * 0.08 + sd) * 2.5 * (0.6 + VENT.f) + VENT.x * 6) * s +
          plie * 10 * s * Math.sign(q.bx - x || 1);
        const tx = q.bx + q.l + vent,
          ty = q.by - q.h;
        c.fillStyle = ile
          ? q.k < 0.33
            ? "#487b3f"
            : q.k < 0.7
              ? "#588f4b"
              : "#6ba258"
          : q.k < 0.33
            ? "#62863d"
            : q.k < 0.7
              ? "#7ca34d"
              : "#9fbf66";
        c.beginPath();
        c.moveTo(q.bx - 2.25 * s, q.by);
        c.quadraticCurveTo(q.bx + (tx - q.bx) * 0.3, q.by - q.h * 0.55, tx, ty);
        c.quadraticCurveTo(q.bx + (tx - q.bx) * 0.3 + 1 * s, q.by - q.h * 0.5, q.bx + 2.25 * s, q.by);
        c.closePath();
        c.fill();
        // touffe à faucher (2.6.252) : pointe jaune sur les tiges, pour la repérer sur l'herbe verte
        if (pointe && q.k > 0.25) {
          const u = 0.62;
          c.fillStyle = q.k < 0.6 ? "#d3be62" : "#e6d37c";
          c.beginPath();
          c.moveTo(q.bx + (tx - q.bx) * u - 1 * s, q.by - q.h * u);
          c.quadraticCurveTo(q.bx + (tx - q.bx) * 0.8, q.by - q.h * 0.85, tx, ty);
          c.quadraticCurveTo(
            q.bx + (tx - q.bx) * 0.82 + 1 * s,
            q.by - q.h * 0.82,
            q.bx + (tx - q.bx) * u + 1 * s,
            q.by - q.h * u,
          );
          c.closePath();
          c.fill();
        }
        if (q.k > 0.86 && !ile) {
          c.fillStyle = "#d4c894";
          c.beginPath();
          c.ellipse(tx, ty + 2 * s, 1.3 * s, 3.2 * s, (tx - q.bx) * 0.02, 0, 7);
          c.fill();
        }
      }
    }

    // Touffe fauchée (2.6.252) : chaume ras, quelques brins couchés ; elle repousse en un jour
    const herbeFauchee = (n) => {
      const t = partie.herbesFauchees[n];
      return t != null && partie.dayT - t < DAY_LENGTH * REGLAGES.decor.ilePrincipale.herbesRepousse;
    };
    function herbeCoupee(c, x, y, s, sd) {
      const r = rnd(sd);
      ombre(c, x + 2 * s, y + 1 * s, 14 * s, 4 * s, 0.14);
      for (let i = 0; i < 14; i++) {
        const bx = x + (r() - 0.5) * 24 * s,
          by = y + (r() - 0.5) * 5 * s,
          h = (3 + r() * 3) * s;
        c.fillStyle = r() < 0.5 ? "#487b3f" : "#588f4b";
        c.beginPath();
        c.moveTo(bx - 1.4 * s, by);
        c.lineTo(bx + (r() - 0.5) * 2 * s, by - h);
        c.lineTo(bx + 1.4 * s, by);
        c.closePath();
        c.fill();
      }
      // brins coupés, couchés et un peu plus clairs
      for (let i = 0; i < 4; i++) {
        const bx = x + (r() - 0.5) * 20 * s,
          by = y + 2 * s + r() * 2 * s,
          l = (9 + r() * 6) * s,
          a = (r() - 0.5) * 0.5;
        c.strokeStyle = "#84a961";
        c.lineWidth = 1.6 * s;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(bx - Math.cos(a) * l * 0.5, by - Math.sin(a) * l * 0.5);
        c.quadraticCurveTo(bx, by - 2 * s, bx + Math.cos(a) * l * 0.5, by + Math.sin(a) * l * 0.5);
        c.stroke();
      }
    }

    // ===== GLACÉE =====
    function pinCouche(c, x, y, s, sd, t = 0) {
      const r = rnd(sd);
      ombre(c, x + 14 * s, y + 2 * s, 26 * s, 8 * s, 0.2);
      const lean = 0.35 + r() * 0.2,
        sway = Math.sin(t * 1.2 + sd) * 0.02 * (0.6 + VENT.f) + VENT.x * 0.04;
      c.save();
      c.translate(x, y);
      c.rotate(lean + sway);
      c.fillStyle = "#584130";
      c.fillRect(-2.5 * s, -46 * s, 5 * s, 46 * s);
      for (let i = 0; i < 4; i++) {
        const ty = -16 * s - i * 10 * s,
          w = (20 - i * 4) * s;
        c.fillStyle = i % 2 ? "#37594b" : "#2f4f40";
        c.beginPath();
        c.moveTo(-w * 0.6, ty + 4 * s);
        c.lineTo(w * 1.25, ty + 6 * s);
        c.lineTo(w * 0.2, ty - 10 * s);
        c.closePath();
        c.fill();
        c.fillStyle = "#f3f7f8";
        c.beginPath();
        c.moveTo(-w * 0.5, ty + 1 * s);
        c.quadraticCurveTo(w * 0.3, ty - 9 * s, w * 1.1, ty + 4 * s);
        c.quadraticCurveTo(w * 0.3, ty - 2 * s, -w * 0.5, ty + 1 * s);
        c.fill();
      }
      c.restore();
    }
    function archeGlace(c, x, y, s, sd, part = "tout") {
      const pied = (dx) => {
        const g = c.createLinearGradient(x + dx - 9 * s, 0, x + dx + 9 * s, 0);
        g.addColorStop(0, "#a7d4e3");
        g.addColorStop(0.5, "#dbf0f5");
        g.addColorStop(1, "#87bed2");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x + dx - 10 * s, y);
        c.lineTo(x + dx - 7 * s, y - 40 * s);
        c.lineTo(x + dx + 7 * s, y - 42 * s);
        c.lineTo(x + dx + 10 * s, y);
        c.closePath();
        c.fill();
        c.fillStyle = "rgba(255,255,255,.5)";
        c.fillRect(x + dx - 4 * s, y - 36 * s, 2 * s, 30 * s);
      };
      if (part !== "voute") {
        ombre(c, x, y + 2 * s, 46 * s, 8 * s, 0.18);
        pied(-34 * s);
        pied(34 * s);
      }
      if (part !== "pieds") {
        c.fillStyle = "#bee2ed";
        c.strokeStyle = "#87bed2";
        c.lineWidth = 2 * s;
        c.beginPath();
        c.moveTo(x - 42 * s, y - 36 * s);
        c.quadraticCurveTo(x, y - 86 * s, x + 42 * s, y - 38 * s);
        c.lineTo(x + 28 * s, y - 40 * s);
        c.quadraticCurveTo(x, y - 66 * s, x - 28 * s, y - 38 * s);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = "#f6fafb";
        c.beginPath();
        c.moveTo(x - 40 * s, y - 40 * s);
        c.quadraticCurveTo(x, y - 90 * s, x + 40 * s, y - 42 * s);
        c.quadraticCurveTo(x, y - 80 * s, x - 40 * s, y - 40 * s);
        c.fill();
        c.fillStyle = "#e9f5fa";
        for (let i = -2; i <= 2; i++) {
          c.beginPath();
          c.moveTo(x + i * 10 * s - 2 * s, y - 52 * s + Math.abs(i) * 5 * s);
          c.lineTo(x + i * 10 * s, y - 44 * s + Math.abs(i) * 5 * s);
          c.lineTo(x + i * 10 * s + 2 * s, y - 52 * s + Math.abs(i) * 5 * s);
          c.fill();
        }
      }
    }
    function congere(c, x, y, s, sd) {
      const r = rnd(sd);
      ombre(c, x + 3 * s, y + 2 * s, 24 * s, 6 * s, 0.14);
      c.fillStyle = "#d1e2e9";
      c.beginPath();
      c.ellipse(x, y - 2 * s, 24 * s, 10 * s, 0, Math.PI, 0);
      c.lineTo(x + 24 * s, y);
      c.ellipse(x, y, 24 * s, 4 * s, 0, 0, Math.PI);
      c.fill();
      c.fillStyle = "#f6f9fa";
      c.beginPath();
      c.ellipse(x - 4 * s, y - 5 * s, 17 * s, 7 * s, -0.1, Math.PI, 0);
      c.fill();
      // rocher enneigé à côté
      const rx = x + 20 * s,
        ry = y + 2 * s;
      c.fillStyle = "#71787f";
      c.beginPath();
      c.moveTo(rx - 9 * s, ry);
      c.lineTo(rx - 7 * s, ry - 10 * s);
      c.lineTo(rx + 2 * s, ry - 14 * s);
      c.lineTo(rx + 10 * s, ry - 6 * s);
      c.lineTo(rx + 9 * s, ry);
      c.closePath();
      c.fill();
      c.fillStyle = "#596168";
      c.beginPath();
      c.moveTo(rx + 2 * s, ry - 14 * s);
      c.lineTo(rx + 10 * s, ry - 6 * s);
      c.lineTo(rx + 9 * s, ry);
      c.lineTo(rx + 3 * s, ry);
      c.closePath();
      c.fill();
      c.fillStyle = "#f6f9fa";
      c.beginPath();
      c.moveTo(rx - 7.5 * s, ry - 9 * s);
      c.lineTo(rx + 2 * s, ry - 14.5 * s);
      c.lineTo(rx + 8 * s, ry - 8 * s);
      c.quadraticCurveTo(rx, ry - 9 * s, rx - 7.5 * s, ry - 9 * s);
      c.fill();
    }
    function tracesNeige(c, x, y, s, sd) {
      const r = rnd(sd);
      c.fillStyle = "rgba(120,160,190,.35)";
      for (let i = 0; i < 7; i++) {
        const px = x - 30 * s + i * 10 * s,
          py = y + Math.sin(i * 0.9 + sd) * 4 * s + (i % 2 ? 3 : -3) * s;
        c.beginPath();
        c.ellipse(px, py, 2 * s, 1.3 * s, 0, 0, 7);
        c.fill();
        for (let k = -1; k <= 1; k++) {
          c.beginPath();
          c.arc(px + 2.4 * s, py + k * 1.4 * s, 0.6 * s, 0, 7);
          c.fill();
        }
      }
      // petite crevasse bleue
      c.strokeStyle = "#66a4c0";
      c.lineWidth = 1.4 * s;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(x - 12 * s, y + 14 * s);
      c.lineTo(x - 4 * s, y + 12 * s);
      c.lineTo(x + 2 * s, y + 15 * s);
      c.lineTo(x + 12 * s, y + 13 * s);
      c.stroke();
      c.strokeStyle = "rgba(220,245,255,.8)";
      c.lineWidth = 0.6 * s;
      c.beginPath();
      c.moveTo(x - 12 * s, y + 13 * s);
      c.lineTo(x - 4 * s, y + 11 * s);
      c.stroke();
    }
    // ===== RÉCIF =====
    function eventail(c, x, y, s, sd, t = 0) {
      const r = rnd(sd),
        sw = Math.sin(t * 0.8 + sd) * 0.04 * (0.6 + VENT.f) + VENT.x * 0.08;
      ombre(c, x + 3 * s, y + 1 * s, 16 * s, 5 * s, 0.2);
      c.fillStyle = "#897b6d";
      c.beginPath();
      c.ellipse(x, y - 1 * s, 8 * s, 4 * s, 0, 0, 7);
      c.fill();
      c.save();
      c.translate(x, y - 3 * s);
      c.rotate(sw);
      c.fillStyle = "rgba(160,70,170,.35)";
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 30 * s, -Math.PI * 0.92, -Math.PI * 0.08);
      c.closePath();
      c.fill();
      c.strokeStyle = "#9c57a8";
      c.lineWidth = 1.6 * s;
      c.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * (0.9 - i * 0.1);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(Math.cos(a) * 30 * s, Math.sin(a) * 30 * s);
        c.stroke();
      }
      c.strokeStyle = "#cd90d4";
      c.lineWidth = 0.8 * s;
      for (let k = 1; k <= 3; k++) {
        c.beginPath();
        c.arc(0, 0, k * 9 * s, -Math.PI * 0.9, -Math.PI * 0.1);
        c.stroke();
      }
      c.restore();
    }
    function conque(c, x, y, s, sd) {
      ombre(c, x + 4 * s, y + 2 * s, 30 * s, 8 * s, 0.22);
      c.save();
      c.translate(x, y - 16 * s);
      const g = c.createLinearGradient(-28 * s, -16 * s, 28 * s, 16 * s);
      g.addColorStop(0, "#f8efde");
      g.addColorStop(1, "#d5c4a6");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-30 * s, 6 * s);
      c.quadraticCurveTo(-26 * s, -20 * s, 4 * s, -20 * s);
      c.quadraticCurveTo(30 * s, -18 * s, 30 * s, 4 * s);
      c.quadraticCurveTo(10 * s, 18 * s, -30 * s, 6 * s);
      c.fill();
      // spirale
      c.strokeStyle = "#bfa382";
      c.lineWidth = 1.4 * s;
      c.beginPath();
      for (let a = 0; a < Math.PI * 5; a += 0.2) {
        const rr = (14 - a * 0.85) * s;
        c.lineTo(14 * s + Math.cos(a) * rr, -6 * s + Math.sin(a) * rr * 0.7);
      }
      c.stroke();
      // pointes
      c.fillStyle = "#e5d7bd";
      for (let i = 0; i < 5; i++) {
        const px = -18 * s + i * 9 * s;
        c.beginPath();
        c.moveTo(px - 3 * s, -17 * s + i * 0.5 * s);
        c.lineTo(px, -25 * s + i * s);
        c.lineTo(px + 3 * s, -17 * s);
        c.fill();
      }
      // ouverture rose
      c.fillStyle = "#dd9fa9";
      c.beginPath();
      c.ellipse(-16 * s, 4 * s, 12 * s, 6 * s, -0.2, 0, 7);
      c.fill();
      c.fillStyle = "#73404a";
      c.beginPath();
      c.ellipse(-16 * s, 5 * s, 7 * s, 3 * s, -0.2, 0, 7);
      c.fill();
      c.restore();
    }
    function bassinMaree(c, x, y, s, sd, t = 0) {
      const r = rnd(sd);
      c.fillStyle = "#988b7a";
      c.beginPath();
      c.ellipse(x, y, 30 * s, 13 * s, 0, 0, 7);
      c.fill();
      const g = c.createRadialGradient(x, y, 2, x, y, 28 * s);
      g.addColorStop(0, "#8ddcd9");
      g.addColorStop(1, "#50aeb9");
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, y, 26 * s, 10.5 * s, 0, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.25)";
      c.beginPath();
      c.ellipse(x - 8 * s, y - 3 * s, 9 * s, 2 * s, 0, 0, 7);
      c.fill();
      // étoile de mer
      const sx = x + 8 * s,
        sy = y + 2 * s;
      c.fillStyle = "#e08e4d";
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + sd,
          rr = (i % 2 ? 1.6 : 4.4) * s;
        c.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr * 0.7);
      }
      c.closePath();
      c.fill();
      // oursins
      c.strokeStyle = "#3b2e4d";
      c.lineWidth = 0.7 * s;
      for (const [ux, uy] of [
        [-10, 3],
        [-4, 5],
      ]) {
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          c.moveTo(x + ux * s, y + uy * s);
          c.lineTo(x + ux * s + Math.cos(a) * 3 * s, y + uy * s + Math.sin(a) * 2 * s);
        }
        c.stroke();
      }
      // rochers du bord
      c.fillStyle = "#796d60";
      for (let i = 0; i < 5; i++) {
        const a = r() * 7;
        c.beginPath();
        c.ellipse(x + Math.cos(a) * 28 * s, y + Math.sin(a) * 12 * s, 4 * s, 2.6 * s, 0, 0, 7);
        c.fill();
      }
    }
    function archeCorail(c, x, y, s, sd, part = "tout") {
      const r = rnd(sd);
      const nodules = (cx, cy, w, h) => {
        c.fillStyle = "#de776a";
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          c.arc(cx + (r() - 0.5) * w * 0.6, cy + (r() - 0.5) * h * 0.9, 1.8 * s, 0, 7);
          c.fill();
        }
      };
      const pied = (dx) => {
        c.fillStyle = "#b54239";
        c.beginPath();
        c.moveTo(x + dx - 11 * s, y);
        c.quadraticCurveTo(x + dx - 8 * s, y - 22 * s, x + dx - 6 * s, y - 40 * s);
        c.lineTo(x + dx + 8 * s, y - 40 * s);
        c.quadraticCurveTo(x + dx + 9 * s, y - 20 * s, x + dx + 11 * s, y);
        c.fill();
        nodules(x + dx, y - 20 * s, 14 * s, 36 * s);
      };
      if (part !== "voute") {
        ombre(c, x, y + 2 * s, 46 * s, 8 * s, 0.2);
        pied(-34 * s);
        pied(34 * s);
      }
      if (part !== "pieds") {
        c.fillStyle = "#c54f43";
        c.beginPath();
        c.moveTo(x - 42 * s, y - 34 * s);
        c.quadraticCurveTo(x, y - 90 * s, x + 42 * s, y - 34 * s);
        c.lineTo(x + 27 * s, y - 38 * s);
        c.quadraticCurveTo(x, y - 66 * s, x - 27 * s, y - 38 * s);
        c.fill();
        c.fillStyle = "#de776a";
        for (let i = 0; i < 12; i++) {
          const u = -0.9 + i * 0.165,
            px = x + u * 34 * s,
            py = y - 36 * s - (1 - u * u) * 24 * s - 2 * s;
          c.beginPath();
          c.arc(px, py, 1.8 * s, 0, 7);
          c.fill();
        }
      }
    }
    // ===== BRUMES =====
    function matVoile(c, x, y, s, sd, t = 0) {
      const r = rnd(sd),
        lean = (r() - 0.5) * 0.4;
      ombre(c, x + 10 * s, y + 2 * s, 20 * s, 5 * s, 0.2);
      c.save();
      c.translate(x, y);
      c.rotate(lean);
      c.fillStyle = "#5a4c40";
      c.fillRect(-2.5 * s, -78 * s, 5 * s, 80 * s);
      c.fillStyle = "#4a3e34";
      c.fillRect(-20 * s, -66 * s, 40 * s, 3 * s);
      // voile déchirée qui flotte
      const f = (Math.sin(t * 2 + sd) * 3 * (0.6 + VENT.f) + VENT.x * 5) * s;
      c.fillStyle = "rgba(200,192,170,.88)";
      c.beginPath();
      c.moveTo(-18 * s, -63 * s);
      c.lineTo(18 * s, -63 * s);
      c.quadraticCurveTo(22 * s + f, -45 * s, 16 * s + f, -28 * s);
      c.lineTo(8 * s + f, -36 * s);
      c.lineTo(2 * s + f, -24 * s);
      c.lineTo(-6 * s + f, -34 * s);
      c.lineTo(-14 * s + f, -26 * s);
      c.quadraticCurveTo(-20 * s + f * 0.5, -45 * s, -18 * s, -63 * s);
      c.fill();
      c.fillStyle = "rgba(60,70,80,.55)";
      c.beginPath();
      c.ellipse(4 * s + f * 0.5, -50 * s, 3 * s, 4 * s, 0, 0, 7);
      c.fill();
      c.beginPath();
      c.ellipse(-9 * s + f * 0.5, -44 * s, 2 * s, 3 * s, 0, 0, 7);
      c.fill();
      c.strokeStyle = "rgba(60,50,40,.7)";
      c.lineWidth = 0.7 * s;
      c.beginPath();
      c.moveTo(0, -78 * s);
      c.lineTo(26 * s, 0);
      c.moveTo(0, -78 * s);
      c.lineTo(-24 * s, 0);
      c.stroke();
      c.restore();
    }
    function membrures(c, x, y, s, sd) {
      ombre(c, x, y + 2 * s, 50 * s, 10 * s, 0.2);
      // quille couchée dans le sable
      c.fillStyle = "#4e4238";
      c.beginPath();
      c.roundRect(x - 44 * s, y - 3 * s, 88 * s, 5 * s, 2 * s);
      c.fill();
      // côtes : de chaque côté de la quille, comme le squelette d'une coque vue de biais
      for (let i = 0; i < 7; i++) {
        const px = x - 33 * s + i * 11 * s,
          h = (36 - Math.abs(i - 3) * 5) * s,
          w = (16 - Math.abs(i - 3) * 2) * s,
          casse = (i * 7 + sd) % 4 === 0;
        for (const side of [-1, 1]) {
          c.strokeStyle = side < 0 ? "#4e4034" : "#6d5c4b";
          c.lineWidth = 3.4 * s;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(px, y - 1 * s);
          c.bezierCurveTo(
            px + side * w * 0.2,
            y - 2 * s + side * 4 * s,
            px + side * w,
            y - h * 0.35 + side * 3 * s,
            px + side * w * 0.8,
            y - h * (casse && side > 0 ? 0.55 : 1) + side * 6 * s,
          );
          c.stroke();
        }
      }
      // étrave (proue) haute et courbe
      c.strokeStyle = "#5b4c3f";
      c.lineWidth = 4.5 * s;
      c.beginPath();
      c.moveTo(x + 44 * s, y - 1 * s);
      c.quadraticCurveTo(x + 58 * s, y - 20 * s, x + 54 * s, y - 46 * s);
      c.stroke();
      // reste de lisse (planche du haut) cassée
      c.strokeStyle = "#786855";
      c.lineWidth = 2.4 * s;
      c.beginPath();
      c.moveTo(x - 20 * s, y - 34 * s);
      c.quadraticCurveTo(x + 10 * s, y - 40 * s, x + 30 * s, y - 31 * s);
      c.stroke();
      c.fillStyle = "#6f8860";
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.ellipse(x - 30 * s + i * 12 * s, y + 1 * s, 4 * s, 1.6 * s, 0, 0, 7);
        c.fill();
      }
    }
    function boueeLanterne(c, x, y, s, sd, t = 0, nuit = 0) {
      ombre(c, x + 2 * s, y + 2 * s, 18 * s, 5 * s, 0.2);
      // bouée verte dans son filet
      const bx = x - 8 * s,
        by = y - 7 * s;
      c.fillStyle = "#3c845d";
      c.beginPath();
      c.arc(bx, by, 7 * s, 0, 7);
      c.fill();
      c.fillStyle = "rgba(200,255,220,.5)";
      c.beginPath();
      c.arc(bx - 2.5 * s, by - 2.5 * s, 2.4 * s, 0, 7);
      c.fill();
      c.strokeStyle = "rgba(120,100,70,.8)";
      c.lineWidth = 0.7 * s;
      c.beginPath();
      for (let k = -1; k <= 1; k++) {
        c.moveTo(bx + k * 4 * s, by - 7 * s);
        c.lineTo(bx + k * 4 * s, by + 7 * s);
        c.moveTo(bx - 7 * s, by + k * 4 * s);
        c.lineTo(bx + 7 * s, by + k * 4 * s);
      }
      c.stroke();
      // lanterne sur un poteau
      const lx = x + 10 * s;
      c.fillStyle = "#4a3e34";
      c.fillRect(lx - 1.5 * s, y - 34 * s, 3 * s, 34 * s);
      c.fillRect(lx - 1.5 * s, y - 34 * s, 9 * s, 2 * s);
      const ly = y - 26 * s,
        lxx = lx + 7 * s;
      c.strokeStyle = "#2c2722";
      c.lineWidth = 0.8 * s;
      c.beginPath();
      c.moveTo(lxx, y - 32 * s);
      c.lineTo(lxx, ly - 5 * s);
      c.stroke();
      const glow = 0.35 + nuit * 0.65 * (0.85 + 0.15 * Math.sin(t * 4 + sd));
      c.fillStyle = `rgba(255,205,120,${glow.toFixed(2)})`;
      c.fillRect(lxx - 3 * s, ly - 5 * s, 6 * s, 8 * s);
      c.strokeStyle = "#2c2722";
      c.strokeRect(lxx - 3 * s, ly - 5 * s, 6 * s, 8 * s);
      if (nuit > 0.2) {
        c.save();
        c.globalCompositeOperation = "lighter";
        const g = c.createRadialGradient(lxx, ly, 1, lxx, ly, 26 * s);
        g.addColorStop(0, `rgba(255,190,110,${(0.4 * nuit).toFixed(2)})`);
        g.addColorStop(1, "rgba(255,190,110,0)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(lxx, ly, 26 * s, 0, 7);
        c.fill();
        c.restore();
      }
    }
    function arbreMort(c, x, y, s, sd) {
      const r = rnd(sd);
      ombre(c, x + 6 * s, y + 2 * s, 14 * s, 4 * s, 0.2);
      c.strokeStyle = "#6f6b65";
      c.lineCap = "round";
      const branche = (bx, by, a, L, w, d) => {
        const ex = bx + Math.cos(a) * L,
          ey = by + Math.sin(a) * L;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo((bx + ex) / 2 + (r() - 0.5) * 6 * s, (by + ey) / 2, ex, ey);
        c.stroke();
        if (d > 0) {
          branche(ex, ey, a - 0.5 - r() * 0.3, L * 0.65, w * 0.6, d - 1);
          branche(ex, ey, a + 0.4 + r() * 0.3, L * 0.6, w * 0.6, d - 1);
        }
      };
      branche(x, y, -Math.PI / 2 + (r() - 0.5) * 0.3, 24 * s, 5 * s, 3);
    }
    function brumeSol(c, x, y, s, sd, t = 0) {
      for (let i = 0; i < 3; i++) {
        const dx = (Math.sin(t * 0.15 + sd + i * 2) * 20 + VENT.x * 18) * s,
          a = 0.13 + 0.05 * Math.sin(t * 0.4 + i + sd);
        const g = c.createRadialGradient(x + dx + i * 14 * s, y, 2, x + dx + i * 14 * s, y, 40 * s);
        g.addColorStop(0, `rgba(225,232,236,${a.toFixed(3)})`);
        g.addColorStop(1, "rgba(225,232,236,0)");
        c.fillStyle = g;
        c.save();
        c.translate(x + dx + i * 14 * s, y);
        c.scale(1, 0.35);
        c.beginPath();
        c.arc(0, 0, 40 * s, 0, 7);
        c.restore();
        c.fill();
      }
    }
    // ===== ABYSSES =====
    function champiParasol(c, x, y, s, sd, t = 0, part = "tout", masque = 1) {
      if (part !== "chapeau") {
        ombre(c, x + 8 * s, y + 3 * s, 34 * s, 10 * s, 0.22);
        const g = c.createLinearGradient(x - 5 * s, 0, x + 5 * s, 0);
        g.addColorStop(0, "#9eafc1");
        g.addColorStop(1, "#e0e6ed");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x - 6 * s, y);
        c.quadraticCurveTo(x - 3 * s, y - 25 * s, x - 4 * s, y - 50 * s);
        c.lineTo(x + 4 * s, y - 50 * s);
        c.quadraticCurveTo(x + 4 * s, y - 25 * s, x + 7 * s, y);
        c.fill();
        c.strokeStyle = "rgba(120,150,190,.6)";
        c.lineWidth = 1 * s;
        c.beginPath();
        c.ellipse(x, y - 38 * s, 7 * s, 2.5 * s, 0, 0, Math.PI);
        c.stroke();
      }
      if (part !== "pied") {
        c.save();
        c.globalAlpha = masque;
        const cy = y - 52 * s;
        c.fillStyle = "#334d8b";
        c.beginPath();
        c.ellipse(x, cy + 2 * s, 34 * s, 10 * s, 0, 0, 7);
        c.fill();
        const g = c.createLinearGradient(0, cy - 22 * s, 0, cy + 4 * s);
        g.addColorStop(0, "#79a6eb");
        g.addColorStop(1, "#4465b4");
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(x, cy, 34 * s, 22 * s, 0, Math.PI, 0);
        c.quadraticCurveTo(x, cy + 8 * s, x - 34 * s, cy);
        c.fill();
        if (masque === 1) {
          c.save();
          c.globalCompositeOperation = "lighter";
          for (let i = 0; i < 7; i++) {
            const a = Math.PI * (1.1 + i * 0.12),
              pr = (2 + (i % 3)) * s,
              k = 0.6 + 0.4 * Math.sin(t * 2 + i + sd);
            c.fillStyle = `rgba(160,240,255,${(0.8 * k).toFixed(2)})`;
            c.beginPath();
            c.arc(x + Math.cos(a) * 22 * s, cy + Math.sin(a) * 13 * s, pr, 0, 7);
            c.fill();
          }
          c.restore();
        }
        c.restore();
      }
    }
    function borneMycelium(c, x, y, s, sd, t = 0) {
      ombre(c, x + 2 * s, y + 1 * s, 8 * s, 3 * s, 0.25);
      c.fillStyle = "#3f3d4f";
      c.beginPath();
      c.roundRect(x - 5 * s, y - 26 * s, 10 * s, 27 * s, 4 * s);
      c.fill();
      c.fillStyle = "#504e64";
      c.beginPath();
      c.ellipse(x, y - 26 * s, 5 * s, 2 * s, 0, 0, 7);
      c.fill();
      const k = 0.5 + 0.5 * Math.sin(t * 1.6 + sd);
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 3; i++) {
        const yy = y - 6 * s - i * 7 * s,
          kk = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.6 + sd - i * 0.7));
        c.fillStyle = `rgba(90,240,220,${kk.toFixed(2)})`;
        c.fillRect(x - 5 * s, yy, 10 * s, 1.6 * s);
      }
      const g = c.createRadialGradient(x, y - 14 * s, 1, x, y - 14 * s, 20 * s);
      g.addColorStop(0, `rgba(90,240,220,${(0.2 * k).toFixed(2)})`);
      g.addColorStop(1, "rgba(90,240,220,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y - 14 * s, 20 * s, 0, 7);
      c.fill();
      c.restore();
    }
    function cristaux(c, x, y, s, sd, t = 0) {
      const r = rnd(sd);
      ombre(c, x + 3 * s, y + 1 * s, 18 * s, 5 * s, 0.25);
      const L = [];
      for (let i = 0; i < 6; i++)
        L.push({
          dx: (r() - 0.5) * 22 * s,
          h: (12 + r() * 20) * s,
          w: (3 + r() * 3) * s,
          a: (r() - 0.5) * 0.7,
          col: r() < 0.5,
        });
      L.sort((a, b) => a.h - b.h);
      for (const q of L) {
        c.save();
        c.translate(x + q.dx, y);
        c.rotate(q.a);
        c.fillStyle = q.col ? "#8760c4" : "#5685cc";
        c.beginPath();
        c.moveTo(-q.w, 0);
        c.lineTo(-q.w, -q.h);
        c.lineTo(0, -q.h - q.w * 1.6);
        c.lineTo(q.w, -q.h);
        c.lineTo(q.w, 0);
        c.closePath();
        c.fill();
        c.fillStyle = q.col ? "#c5abf0" : "#afd1f3";
        c.beginPath();
        c.moveTo(-q.w, -q.h);
        c.lineTo(0, -q.h - q.w * 1.6);
        c.lineTo(0, 0);
        c.lineTo(-q.w, 0);
        c.closePath();
        c.fill();
        c.restore();
      }
      const k = Math.max(0, Math.sin(t * 2.4 + sd));
      if (k > 0.7) {
        c.fillStyle = `rgba(255,255,255,${((k - 0.7) * 3).toFixed(2)})`;
        c.beginPath();
        c.arc(x + L[5].dx, y - L[5].h - 2 * s, 1.6 * s, 0, 7);
        c.fill();
      }
    }
    function lichen(c, x, y, s, sd, t = 0, nuit = 0) {
      const r = rnd(sd);
      for (let i = 0; i < 9; i++) {
        const px = x + (r() - 0.5) * 34 * s,
          py = y + (r() - 0.5) * 12 * s,
          pr = (2 + r() * 3.5) * s,
          col = r() < 0.5;
        c.fillStyle = col ? "#488678" : "#5f6b9c";
        c.beginPath();
        c.ellipse(px, py, pr * 1.3, pr * 0.6, 0, 0, 7);
        c.fill();
        if (nuit > 0.2) {
          c.save();
          c.globalCompositeOperation = "lighter";
          const k = nuit * (0.6 + 0.4 * Math.sin(t * 1.5 + i + sd));
          c.fillStyle = col
            ? `rgba(80,255,200,${(0.55 * k).toFixed(2)})`
            : `rgba(130,160,255,${(0.55 * k).toFixed(2)})`;
          c.beginPath();
          c.ellipse(px, py, pr * 1.6, pr * 0.8, 0, 0, 7);
          c.fill();
          c.restore();
        }
      }
    }

    // ===== VOLCANIQUE =====
    function dragonnier(c, x, y, s, sd, t = 0) {
      const r = rnd(sd);
      ombre(c, x + 8 * s, y + 3 * s, 30 * s, 9 * s, 0.22);
      // tronc qui se divise en branches
      c.strokeStyle = "#695c50";
      c.lineCap = "round";
      c.lineWidth = 6 * s;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y - 26 * s);
      c.stroke();
      const tips = [];
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.5 + (r() - 0.5) * 0.15,
          L = (24 + r() * 8) * s;
        const ex = x + Math.cos(a) * L,
          ey = y - 26 * s + Math.sin(a) * L * 0.8;
        tips.push([ex, ey]);
        c.lineWidth = 3.2 * s;
        c.beginPath();
        c.moveTo(x, y - 26 * s);
        c.quadraticCurveTo(x + (ex - x) * 0.3, ey + 6 * s, ex, ey);
        c.stroke();
      }
      // gouttes de sève rouge sur le tronc
      c.fillStyle = "#9f3032";
      c.beginPath();
      c.ellipse(x + 2 * s, y - 14 * s, 1.4 * s, 2.6 * s, 0, 0, 7);
      c.fill();
      // parasol de feuilles en épis
      // touffes de feuilles en épis au bout de chaque branche (on voit les branches dessous)
      for (const [tx, ty] of tips) {
        c.fillStyle = "#37583e";
        c.beginPath();
        c.ellipse(tx, ty - 3 * s, 11 * s, 5 * s, 0, 0, 7);
        c.fill();
        c.strokeStyle = "#618b59";
        c.lineWidth = 1.3 * s;
        for (let k = -4; k <= 4; k++) {
          c.beginPath();
          c.moveTo(tx, ty - 2 * s);
          c.lineTo(tx + k * 3 * s, ty - 10 * s + Math.abs(k) * 1.2 * s);
          c.stroke();
        }
      }
    }
    function eventFumant(c, x, y, s, sd, t = 0, nuit = 0) {
      ombre(c, x + 3 * s, y + 1 * s, 13 * s, 4 * s, 0.25);
      c.fillStyle = "#3c3537";
      c.beginPath();
      c.moveTo(x - 12 * s, y);
      c.lineTo(x - 6 * s, y - 16 * s);
      c.lineTo(x + 6 * s, y - 16 * s);
      c.lineTo(x + 12 * s, y);
      c.closePath();
      c.fill();
      c.fillStyle = "#4f474a";
      c.beginPath();
      c.moveTo(x - 6 * s, y - 16 * s);
      c.lineTo(x + 1 * s, y - 16 * s);
      c.lineTo(x - 3 * s, y);
      c.lineTo(x - 12 * s, y);
      c.closePath();
      c.fill();
      const g = 0.45 + 0.55 * nuit;
      c.fillStyle = `rgba(255,120,40,${(0.6 + 0.4 * Math.sin(t * 3 + sd)) * g})`;
      c.beginPath();
      c.ellipse(x, y - 16 * s, 5 * s, 1.8 * s, 0, 0, 7);
      c.fill();
      if (nuit > 0.2) {
        c.save();
        c.globalCompositeOperation = "lighter";
        const gr = c.createRadialGradient(x, y - 16 * s, 1, x, y - 16 * s, 22 * s);
        gr.addColorStop(0, `rgba(255,110,40,${0.35 * nuit})`);
        gr.addColorStop(1, "rgba(255,110,40,0)");
        c.fillStyle = gr;
        c.beginPath();
        c.arc(x, y - 16 * s, 22 * s, 0, 7);
        c.fill();
        c.restore();
      }
      // fumée
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.35 + i / 4 + sd * 0.1) % 1,
          px = x + Math.sin(u * 6 + i) * 4 * s + u * 10 * s,
          py = y - 18 * s - u * 40 * s,
          rr = (4 + u * 10) * s;
        c.fillStyle = `rgba(150,145,150,${(0.35 * (1 - u)).toFixed(3)})`;
        c.beginPath();
        c.arc(px, py, rr, 0, 7);
        c.fill();
      }
    }
    function orgues(c, x, y, s, sd) {
      const r = rnd(sd);
      ombre(c, x + 6 * s, y + 2 * s, 26 * s, 7 * s, 0.25);
      const cols = [];
      for (let i = 0; i < 7; i++)
        cols.push({ dx: (i - 3) * 7 * s + (r() - 0.5) * 2 * s, h: (18 + r() * 26) * s, dy: (i % 2) * 3 * s });
      cols.sort((a, b) => a.dy - b.dy);
      for (const q of cols) {
        const px = x + q.dx,
          py = y + q.dy,
          w = 3.6 * s;
        c.fillStyle = "#302d30";
        c.beginPath();
        c.moveTo(px - w, py);
        c.lineTo(px - w, py - q.h);
        c.lineTo(px, py - q.h - 2 * s);
        c.lineTo(px + w, py - q.h);
        c.lineTo(px + w, py);
        c.closePath();
        c.fill();
        c.fillStyle = "#474249";
        c.fillRect(px - w, py - q.h, w, q.h);
        c.fillStyle = "#5b575f";
        c.beginPath();
        c.moveTo(px - w, py - q.h);
        c.lineTo(px, py - q.h - 2 * s);
        c.lineTo(px + w, py - q.h);
        c.lineTo(px, py - q.h + 2 * s);
        c.closePath();
        c.fill();
      }
    }
    function couleeRefroidie(c, x, y, s, sd, t = 0, nuit = 0) {
      const r = rnd(sd);
      c.fillStyle = "#29252a";
      c.beginPath();
      c.moveTo(x - 34 * s, y - 4 * s);
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        c.lineTo(x - 34 * s + u * 68 * s, y - 8 * s - Math.sin(u * Math.PI) * 6 * s + (r() - 0.5) * 3 * s);
      }
      for (let i = 8; i >= 0; i--) {
        const u = i / 8;
        c.lineTo(x - 34 * s + u * 68 * s, y + 6 * s + Math.sin(u * Math.PI) * 4 * s + (r() - 0.5) * 3 * s);
      }
      c.closePath();
      c.fill();
      c.fillStyle = "#3c373c";
      c.beginPath();
      c.ellipse(x - 6 * s, y - 3 * s, 20 * s, 3 * s, 0, 0, 7);
      c.fill();
      // fissures orange
      const g = 0.55 + 0.45 * nuit,
        k = 0.75 + 0.25 * Math.sin(t * 2 + sd);
      c.strokeStyle = `rgba(255,${(120 + 40 * nuit) | 0},40,${(g * k).toFixed(2)})`;
      c.lineWidth = 1.3 * s;
      c.lineJoin = "round";
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        let px = x - 26 * s + j * 18 * s,
          py = y + (r() - 0.5) * 4 * s;
        c.moveTo(px, py);
        for (let k2 = 0; k2 < 4; k2++) {
          px += (4 + r() * 4) * s;
          py += (r() - 0.5) * 5 * s;
          c.lineTo(px, py);
        }
        c.stroke();
      }
    }
    // ===== TEMPÊTES =====
    function boisFlotte(c, x, y, s, sd) {
      const r = rnd(sd);
      ombre(c, x + 3 * s, y + 3 * s, 32 * s, 6 * s, 0.2);
      c.save();
      c.translate(x, y);
      c.rotate((r() - 0.5) * 0.4);
      c.fillStyle = "#c7beb0";
      c.beginPath();
      c.roundRect(-30 * s, -5 * s, 60 * s, 8 * s, 4 * s);
      c.fill();
      c.strokeStyle = "rgba(120,110,95,.6)";
      c.lineWidth = 0.8 * s;
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.moveTo(-26 * s + i * 12 * s, -4 * s);
        c.quadraticCurveTo(-22 * s + i * 12 * s, -1 * s, -26 * s + i * 12 * s + 8 * s, 2 * s);
        c.stroke();
      }
      c.strokeStyle = "#b6ad9d";
      c.lineWidth = 2.4 * s;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(18 * s, -3 * s);
      c.lineTo(28 * s, -14 * s);
      c.stroke();
      c.restore();
      // filet emmêlé
      c.strokeStyle = "rgba(70,95,90,.8)";
      c.lineWidth = 0.8 * s;
      const fx = x - 12 * s,
        fy = y + 4 * s;
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.moveTo(fx - 16 * s + i * 7 * s, fy - 6 * s);
        c.quadraticCurveTo(fx - 12 * s + i * 7 * s, fy, fx - 16 * s + i * 7 * s + 3 * s, fy + 6 * s);
        c.stroke();
      }
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(fx - 18 * s, fy - 4 * s + i * 4 * s);
        c.quadraticCurveTo(fx, fy - 6 * s + i * 4 * s, fx + 18 * s, fy - 3 * s + i * 4 * s);
        c.stroke();
      }
      c.fillStyle = "#d7b055";
      c.beginPath();
      c.arc(fx + 16 * s, fy - 2 * s, 2.2 * s, 0, 7);
      c.fill();
    }
    function rocherBattu(c, x, y, s, sd, t = 0) {
      const r = rnd(sd);
      ombre(c, x + 4 * s, y + 3 * s, 26 * s, 7 * s, 0.25);
      c.fillStyle = "#424b51";
      c.beginPath();
      c.moveTo(x - 24 * s, y);
      c.lineTo(x - 18 * s, y - 20 * s);
      c.lineTo(x - 2 * s, y - 30 * s);
      c.lineTo(x + 16 * s, y - 22 * s);
      c.lineTo(x + 24 * s, y);
      c.closePath();
      c.fill();
      c.fillStyle = "#5a656c";
      c.beginPath();
      c.moveTo(x - 18 * s, y - 20 * s);
      c.lineTo(x - 2 * s, y - 30 * s);
      c.lineTo(x + 2 * s, y - 12 * s);
      c.lineTo(x - 12 * s, y - 4 * s);
      c.closePath();
      c.fill();
      // reflet mouillé
      c.strokeStyle = "rgba(220,240,255,.5)";
      c.lineWidth = 1.4 * s;
      c.beginPath();
      c.moveTo(x - 14 * s, y - 20 * s);
      c.lineTo(x - 3 * s, y - 27 * s);
      c.stroke();
      // écume au pied
      for (let i = 0; i < 6; i++) {
        const k = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.3 + sd);
        c.fillStyle = `rgba(245,250,255,${(0.7 * k).toFixed(2)})`;
        c.beginPath();
        c.ellipse(x - 22 * s + i * 9 * s, y + 1 * s, 4 * s, 1.6 * s, 0, 0, 7);
        c.fill();
      }
    }
    function paratonnerre(c, x, y, s, sd, t = 0, orage = 0) {
      ombre(c, x + 4 * s, y + 2 * s, 10 * s, 3 * s, 0.25);
      c.fillStyle = "#4b4642";
      c.beginPath();
      c.ellipse(x, y - 1 * s, 8 * s, 3.5 * s, 0, 0, 7);
      c.fill();
      c.strokeStyle = "#717a81";
      c.lineWidth = 3 * s;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(x, y - 2 * s);
      c.lineTo(x, y - 80 * s);
      c.stroke();
      c.strokeStyle = "#aab3b8";
      c.lineWidth = 1 * s;
      c.beginPath();
      c.moveTo(x - 1 * s, y - 4 * s);
      c.lineTo(x - 1 * s, y - 78 * s);
      c.stroke();
      // haubans
      c.strokeStyle = "rgba(60,60,60,.6)";
      c.lineWidth = 0.7 * s;
      c.beginPath();
      c.moveTo(x, y - 60 * s);
      c.lineTo(x - 18 * s, y + 2 * s);
      c.moveTo(x, y - 60 * s);
      c.lineTo(x + 18 * s, y + 2 * s);
      c.stroke();
      // pointe en cuivre
      c.fillStyle = "#bd7e49";
      c.beginPath();
      c.moveTo(x - 3 * s, y - 80 * s);
      c.lineTo(x, y - 92 * s);
      c.lineTo(x + 3 * s, y - 80 * s);
      c.closePath();
      c.fill();
      c.fillStyle = "#bd7e49";
      c.beginPath();
      c.arc(x, y - 80 * s, 3 * s, 0, 7);
      c.fill();
      // étincelles pendant l'orage
      if (orage > 0.1) {
        const k = Math.max(0, Math.sin(t * 13 + sd)) * orage;
        if (k > 0.3) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.strokeStyle = `rgba(200,220,255,${k.toFixed(2)})`;
          c.lineWidth = 1.4 * s;
          for (let i = 0; i < 3; i++) {
            const a = t * 7 + i * 2.1;
            c.beginPath();
            c.moveTo(x, y - 92 * s);
            c.lineTo(x + Math.cos(a) * 6 * s, y - 92 * s + Math.sin(a) * 6 * s);
            c.lineTo(x + Math.cos(a + 0.4) * 11 * s, y - 92 * s + Math.sin(a + 0.4) * 11 * s);
            c.stroke();
          }
          const g = c.createRadialGradient(x, y - 92 * s, 1, x, y - 92 * s, 16 * s);
          g.addColorStop(0, `rgba(190,210,255,${0.6 * k})`);
          g.addColorStop(1, "rgba(190,210,255,0)");
          c.fillStyle = g;
          c.beginPath();
          c.arc(x, y - 92 * s, 16 * s, 0, 7);
          c.fill();
          c.restore();
        }
      }
    }
    function flaquePluie(c, x, y, s, sd, t = 0, pluie = 0) {
      const r = rnd(sd);
      c.fillStyle = "#5e676e";
      c.beginPath();
      c.ellipse(x, y, 22 * s, 8 * s, 0, 0, 7);
      c.fill();
      c.fillStyle = "#8499a3";
      c.beginPath();
      c.ellipse(x, y, 19 * s, 6.5 * s, 0, 0, 7);
      c.fill();
      c.fillStyle = "rgba(230,240,250,.3)";
      c.beginPath();
      c.ellipse(x - 6 * s, y - 2 * s, 7 * s, 1.5 * s, 0, 0, 7);
      c.fill();
      // ronds de pluie
      if (pluie > 0.05) {
        c.strokeStyle = "rgba(235,245,255,.7)";
        c.lineWidth = 0.7 * s;
        for (let i = 0; i < 4; i++) {
          const u = (t * 1.3 + i * 0.27 + sd * 0.07) % 1,
            px = x + Math.sin(i * 7.1 + Math.floor(t * 1.3 + i * 0.27) * 3.3) * 13 * s,
            py = y + Math.cos(i * 5.3 + Math.floor(t * 1.3 + i * 0.27) * 2.1) * 3.5 * s;
          c.globalAlpha = (1 - u) * pluie;
          c.beginPath();
          c.ellipse(px, py, (1 + u * 5) * s, (0.5 + u * 2) * s, 0, 0, 7);
          c.stroke();
        }
        c.globalAlpha = 1;
      }
    }
    // ===== ÎLE PRINCIPALE (vue de côté) =====
    function rocProfil(c, x, y, w, h, col, colOmbre, sd) {
      const r = rnd(sd);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x - w, y);
      c.quadraticCurveTo(x - w * 1.02, y - h * 0.7, x - w * 0.45, y - h * (0.95 + r() * 0.05));
      c.quadraticCurveTo(x + w * 0.2, y - h * 1.08, x + w * 0.75, y - h * 0.7);
      c.quadraticCurveTo(x + w * 1.05, y - h * 0.35, x + w, y);
      c.closePath();
      c.fill();
      c.strokeStyle = colOmbre;
      c.lineWidth = Math.max(.6, w * .04);
      c.stroke();
      c.fillStyle = colOmbre;
      c.beginPath();
      c.moveTo(x + w * 0.15, y - h * 0.98);
      c.quadraticCurveTo(x + w * 0.7, y - h * 0.75, x + w, y);
      c.lineTo(x + w * 0.25, y);
      c.quadraticCurveTo(x + w * 0.35, y - h * 0.5, x + w * 0.15, y - h * 0.98);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.22)";
      c.beginPath();
      c.ellipse(x - w * 0.35, y - h * 0.78, w * 0.28, h * 0.1, -0.3, 0, 7);
      c.fill();
    }
    function rocherMousseProfil(c, x, y, s, sd) {
      ombre(c, x + 4 * s, y + 2 * s, 24 * s, 5 * s, 0.25);
      rocProfil(c, x, y, 22 * s, 26 * s, "#75766d", "#5c5d56", sd);
      // mousse qui coule du sommet
      c.fillStyle = "#749948";
      c.beginPath();
      c.moveTo(x - 18 * s, y - 16 * s);
      c.quadraticCurveTo(x - 14 * s, y - 27 * s, x - 2 * s, y - 27 * s);
      c.quadraticCurveTo(x + 12 * s, y - 27 * s, x + 16 * s, y - 17 * s);
      for (let i = 0; i <= 6; i++) {
        const u = i / 6;
        c.lineTo(x + 16 * s - u * 34 * s, y - 17 * s + (i % 2 ? 4 : 0) * s + Math.sin(u * 3) * 1 * s);
      }
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(200,240,140,.32)";
      c.beginPath();
      c.ellipse(x - 6 * s, y - 24 * s, 8 * s, 2 * s, -0.1, 0, 7);
      c.fill();
    }
    // Palmier nain (décor de sous-bois, 2.6.248) : feuilles de cocotier posées au ras du sol
    function palmierNain(c, x, y, s, sd, t = 0) {
      const r = rnd(sd),
        OLV = "rgba(10,44,22,.9)",
        C = ["#398446", "#4e9d54", "#2f6d3c"];
      ombre(c, x + 2 * s, y + 1 * s, 15 * s, 5 * s, 0.22);
      c.save();
      c.translate(x, y - 4 * s);
      c.scale(s, s);
      c.rotate(Math.sin(t * 1.1 + sd) * 0.03 + VENT.x * 0.03);
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * 1.08 + (i / 8) * Math.PI * 1.16 + (r() - 0.5) * 0.1,
          L = 18 + (i % 3) * 2,
          cx = Math.cos(a),
          sy = Math.sin(a),
          tx = cx * L,
          ty = sy * L * 0.75 + L * 0.12;
        c.fillStyle = C[i % 3];
        c.strokeStyle = OLV;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(cx * L * 0.55, sy * L * 0.8 - 7, tx, ty);
        c.quadraticCurveTo(cx * L * 0.5, sy * L * 0.45 + 5, 0, 0);
        c.fill();
        c.stroke();
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(cx * L * 0.52, sy * L * 0.62 - 2, tx * 0.94, ty * 0.94);
        c.stroke();
      }
      c.fillStyle = C[2];
      c.strokeStyle = OLV;
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(0, 0, 5, 3, 0, 0, 7);
      c.fill();
      c.stroke();
      c.restore();
    }
    // Sous-bois de l'île principale (vue de côté, contour vert sombre) : taro à feuilles en cœur et héliconia en fleurs
    const OLP2 = "#27492b";
    function taro(c, x, y, s, sd, t = 0) {
      const r = rnd(sd);
      ombre(c, x + 2 * s, y + 1 * s, 20 * s, 5 * s, 0.22);
      const F = [
        [-0.9, 26],
        [0.8, 28],
        [-0.3, 36],
        [0.25, 32],
        [0, 24],
      ];
      for (const [k, h] of F) {
        const sw = Math.sin(t * 1.1 + k * 4 + sd) * 1 * s;
        const lx = x + k * 16 * s + sw,
          ly = y - h * s;
        c.strokeStyle = OLP2;
        c.lineWidth = 2.6 * s;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + k * 4 * s, y - h * 0.6 * s, lx, ly);
        c.stroke();
        c.strokeStyle = "#72a35a";
        c.lineWidth = 1.2 * s;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + k * 4 * s, y - h * 0.6 * s, lx, ly);
        c.stroke();
        // feuille en cœur penchée vers l'avant
        const W = (10 + r() * 3) * s,
          H = W * 1.25,
          rot = k * 0.5;
        c.save();
        c.translate(lx, ly);
        c.rotate(rot);
        const coeur = () => {
          c.beginPath();
          c.moveTo(0, -2 * s);
          c.bezierCurveTo(-W * 0.4, -H * 0.5, -W, -H * 0.1, -W * 0.7, H * 0.4);
          c.quadraticCurveTo(-W * 0.3, H * 0.8, 0, H);
          c.quadraticCurveTo(W * 0.3, H * 0.8, W * 0.7, H * 0.4);
          c.bezierCurveTo(W, -H * 0.1, W * 0.4, -H * 0.5, 0, -2 * s);
        };
        coeur();
        c.fillStyle = k < 0 ? "#3a7842" : "#478a4c";
        c.fill();
        c.strokeStyle = OLP2;
        c.lineWidth = 1.4 * s;
        c.stroke();
        c.strokeStyle = "rgba(190,235,160,.55)";
        c.lineWidth = 0.8 * s;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, H * 0.9);
        for (const d of [-1, 1])
          for (const v of [0.3, 0.55]) {
            c.moveTo(0, H * v);
            c.lineTo(d * W * 0.55, H * (v + 0.15));
          }
        c.stroke();
        c.restore();
      }
    }
    function heliconia(c, x, y, s, sd, t = 0) {
      const r = rnd(sd);
      ombre(c, x + 2 * s, y + 1 * s, 18 * s, 5 * s, 0.22);
      for (const k of [-0.9, 0.7, -0.4, 0.3]) {
        const sw = Math.sin(t * 1.1 + k * 4 + sd) * 1 * s,
          L = (30 + r() * 6) * s;
        const ex = x + k * 18 * s + sw,
          ey = y - L;
        const lame = () => {
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + k * 2 * s - 5 * s, y - L * 0.6, ex, ey);
          c.quadraticCurveTo(x + k * 2 * s + 5 * s, y - L * 0.5, x + 2 * s, y);
          c.closePath();
        };
        lame();
        c.fillStyle = k < 0 ? "#3a7842" : "#478a4c";
        c.fill();
        c.strokeStyle = OLP2;
        c.lineWidth = 1.3 * s;
        c.stroke();
        c.strokeStyle = "rgba(190,235,160,.5)";
        c.lineWidth = 0.7 * s;
        c.beginPath();
        c.moveTo(x + 1 * s, y);
        c.quadraticCurveTo(x + k * 2 * s, y - L * 0.55, ex, ey);
        c.stroke();
      }
      // tige florale et bractées en zigzag
      const tx = x + 3 * s,
        top = y - 34 * s;
      c.strokeStyle = OLP2;
      c.lineWidth = 2.2 * s;
      c.beginPath();
      c.moveTo(tx, y);
      c.lineTo(tx, top);
      c.stroke();
      c.strokeStyle = "#628645";
      c.lineWidth = 1 * s;
      c.beginPath();
      c.moveTo(tx, y);
      c.lineTo(tx, top);
      c.stroke();
      for (let i = 0; i < 5; i++) {
        const d = i % 2 ? 1 : -1,
          by = top + i * 5 * s,
          bx = tx + d * 1 * s;
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo(bx + d * 9 * s, by + 1 * s, bx + d * 8 * s, by + 5 * s);
        c.quadraticCurveTo(bx + d * 3 * s, by + 3 * s, bx, by + 4 * s);
        c.closePath();
        c.fillStyle = "#ca4438";
        c.fill();
        c.strokeStyle = "#6f241c";
        c.lineWidth = 1 * s;
        c.stroke();
        c.fillStyle = "#ecc254";
        c.beginPath();
        c.ellipse(bx + d * 7 * s, by + 4 * s, 1.6 * s, 1 * s, 0, 0, 7);
        c.fill();
      }
    }
    // Flamboyant : tronc gris noueux, quatre branches maîtresses, couronne en parasol couverte de fleurs rouges.
    // part : "sol" (ombre et pétales tombés), "pied" (tronc et branches), "couronne" (feuillage et fleurs)
    function flamboyant(c, x, y, s, sd, t = 0, part = "pied", fade = 1) {
      const r = rnd(sd),
        OL = "#3e2d21";
      c.lineJoin = "round";
      c.lineCap = "round";
      if (part === "sol") {
        c.fillStyle = "rgba(20,50,20,.25)";
        c.beginPath();
        c.ellipse(x + 10 * s, y + 3 * s, 70 * s, 14 * s, 0, 0, 7);
        c.fill();
        c.fillStyle = "#d14b3a";
        for (let i = 0; i < 14; i++) {
          c.beginPath();
          c.ellipse(x + (r() - 0.5) * 120 * s, y + (r() - 0.3) * 18 * s, 1.6 * s, 1 * s, r() * 3, 0, 7);
          c.fill();
        }
        return;
      }
      // la couronne bouge un peu avec le vent ; les branches suivent
      const sw = (Math.sin(t * 0.7 + sd) * 1.2 * (0.6 + VENT.f) + VENT.x * 3) * s;
      if (part === "pied") {
        const br = [
          [-58, -80, -26, -60],
          [-28, -92, -10, -66],
          [20, -94, 8, -66],
          [56, -80, 26, -60],
        ];
        for (const ol of [1, 0]) {
          c.strokeStyle = ol ? OL : "#a19385";
          c.lineWidth = (ol ? 13 : 9.5) * s;
          c.beginPath();
          c.moveTo(x, y);
          c.bezierCurveTo(x - 6 * s, y - 20 * s, x + 4 * s, y - 36 * s, x, y - 50 * s);
          c.stroke();
          c.lineWidth = (ol ? 8 : 5) * s;
          for (const [dx, dy, mx, my] of br) {
            c.beginPath();
            c.moveTo(x, y - 48 * s);
            c.quadraticCurveTo(x + mx * s, y + my * s, x + dx * s + sw, y + dy * s);
            c.stroke();
          }
        }
        // racines visibles au pied
        for (const [lw, col] of [
          [4, OL],
          [2, "#a19385"],
        ]) {
          c.strokeStyle = col;
          c.lineWidth = lw * s;
          for (const d of [-1, 1]) {
            c.beginPath();
            c.moveTo(x, y - 6 * s);
            c.quadraticCurveTo(x + d * 8 * s, y - 1 * s, x + d * 16 * s, y + 1 * s);
            c.stroke();
          }
        }
        // reflet et nœuds d'écorce
        c.strokeStyle = "rgba(255,255,255,.22)";
        c.lineWidth = 2 * s;
        c.beginPath();
        c.moveTo(x - 3 * s, y - 6 * s);
        c.bezierCurveTo(x - 7 * s, y - 20 * s, x, y - 36 * s, x - 3 * s, y - 46 * s);
        c.stroke();
        c.fillStyle = "rgba(62,42,28,.45)";
        for (const k of [14, 30]) {
          c.beginPath();
          c.ellipse(x - 1 * s, y - k * s, 1.6 * s, 2.4 * s, 0, 0, 7);
          c.fill();
        }
        return;
      }
      // couronne en parasol
      const masses = [
        [-52, -86, 30],
        [-22, -98, 32],
        [14, -100, 32],
        [48, -88, 30],
        [0, -84, 34],
        [-34, -80, 24],
        [34, -80, 24],
      ];
      c.save();
      c.globalAlpha = fade;
      c.translate(sw, 0);
      const tache = (col, k, ox, oy, kx, ky) => {
        c.fillStyle = col;
        for (const [dx, dy, rr] of masses) {
          c.beginPath();
          c.ellipse(x + (dx + ox) * s, y + (dy + oy) * s, (rr * kx + k) * s, (rr * ky + k) * s, 0, 0, 7);
          c.fill();
        }
      };
      tache(OL, 2.5, 0, 0, 1, 0.55);
      tache("#498547", 0, 0, 0, 1, 0.55);
      tache("#62a257", 0, -4, -5, 0.6, 0.28);
      for (let i = 0; i < 60; i++) {
        const [dx, dy, rr] = masses[(r() * masses.length) | 0],
          a = r() * 7,
          d = r() * rr * 0.85;
        c.fillStyle = i % 4 ? "#d14b3a" : "#e9a550";
        c.beginPath();
        c.arc(
          x + (dx + Math.cos(a) * d) * s,
          y + (dy + Math.sin(a) * d * 0.5 - 4) * s,
          (2 + r() * 1.6) * s,
          0,
          7,
        );
        c.fill();
      }
      c.restore();
    }
    // vent commun, relu à chaque image (voir ventCommun dans js/17-rendu-monde.js)
    let VENT = { f: 0.25, x: 0, y: 0 };
    // ----- Fiches des éléments -----
    // sol : dessiné sous tout le reste ; bloque : formes [dx, dy, rx, ry] (en multiples de s) qui arrêtent le héros ;
    // vue : demi-largeur et hauteur du dessin (en multiples de s) ; bas : petit élément au ras du sol, qui peut passer sous un feuillage ;
    // dessus : partie qui passe au-dessus du héros (canopée, voûte) et devient transparente quand il est dessous.
    const nuit = () => Math.max(0, Math.min(1, (darkness() - 0.3) * 1.6));
    const ELEMENTS = {
      // mangrove
      paletuvier: { vue: [45, 75], bloque: [[0, -3, 13, 6]], dessus: { haut: 48, rx: 42, ry: 30 } },
      flaque: { vue: [30, 14], bas: true, sol: true, eau: true, bloque: [[-2, 0, 27, 11]] },
      tronc: { vue: [34, 16], bloque: "tronc" },
      barque: { vue: [50, 50], bloque: [[0, 0, 40, 9]] },
      roseaux: { vue: [8, 26], bas: true },
      herbes: { vue: [14, 34], bas: true },
      // glacée
      pin: { vue: [30, 70], bloque: [[0, 0, 6, 4]] },
      archeGlace: {
        vue: [45, 90],
        bloque: [
          [-34, 0, 10, 5],
          [34, 0, 10, 5],
        ],
        dessus: { haut: 60, rx: 40, ry: 26 },
      },
      congere: { vue: [32, 16], bloque: [[6, -1, 32, 7]] },
      traces: { vue: [32, 18], bas: true, sol: true },
      // récif
      eventail: { vue: [30, 32], large: true, bloque: [[0, -1, 9, 4]] }, // large : les éventails ne s'empilent pas
      conque: { vue: [32, 42], bloque: [[0, -4, 28, 7]] },
      bassin: { vue: [32, 14], bas: true, sol: true, eau: true, bloque: [[0, 0, 30, 13]] },
      archeCorail: {
        vue: [45, 90],
        bloque: [
          [-34, 0, 11, 5],
          [34, 0, 11, 5],
        ],
        dessus: { haut: 60, rx: 40, ry: 26 },
      },
      // brumes
      // (2.6.279 : mâts et bouées-lanternes ne se recouvrent plus, même en partie : « large »)
      mat: { vue: [26, 80], large: true, bloque: [[0, 0, 4, 3]] },
      membrures: { vue: [56, 50], bloque: [[0, 0, 46, 7]] },
      bouee: { vue: [20, 36], large: true, bloque: [[0, -2, 16, 5]] },
      arbreMort: { vue: [24, 60], bloque: [[0, 0, 4, 3]] },
      brume: { brume: true },
      // volcanique
      dragonnier: { vue: [36, 72], bloque: [[0, 0, 6, 4]] },
      event: { vue: [14, 20], bloque: [[0, 0, 12, 5]] },
      orgues: { vue: [28, 50], bloque: [[0, 0, 26, 6]] },
      coulee: { vue: [36, 14], bas: true, sol: true, eau: true },
      // tempêtes
      boisFlotte: { vue: [34, 18], bloque: [[0, 0, 30, 6]] },
      rocherBattu: { vue: [26, 32], bloque: [[0, 0, 24, 7]] },
      paratonnerre: { vue: [20, 95], bloque: [[0, 0, 8, 4]] },
      flaquePluie: { vue: [22, 9], bas: true, sol: true, eau: true },
      // île principale
      flamboyant: {
        vue: [130, 95],
        seul: true,
        bloque: [[0, 0, 10, 5]],
        dessus: { haut: 82, rx: 82, ry: 38 },
      },
      rocherMousse: { vue: [24, 28], bloque: [[0, 0, 20, 6]] },
      taro: { vue: [26, 40], petit: true },
      nain: { vue: [34, 26], petit: true, sousBois: true },
      heliconia: { vue: [24, 40], petit: true },
      // abysses
      champi: { vue: [36, 75], bloque: [[0, 0, 7, 4]], dessus: { haut: 56, rx: 36, ry: 22 } },
      borne: { vue: [8, 30], bloque: [[0, 0, 6, 3]] },
      cristaux: { vue: [16, 36], bloque: [[0, 0, 14, 5]] },
      lichen: { vue: [20, 8], bas: true, sol: true },
    };
    // Ce qu'on pose sur chaque biome : [élément, nombre pour une île moyenne, place, distance au centre min-max, échelle min-max]
    // (les nombres se règlent dans REGLAGES.decor)
    