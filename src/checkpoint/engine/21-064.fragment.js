

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ===== Nouvel aventurier — un seul squelette articulé pour toutes les vues =====
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  let parrotBeachCue = false;

  const {
    RIG_BASE,
    rigAdaptPose,
    drawRigPose,
    drawWalkingAdventurer,
    drawAdventurerProfile,
    drawSlungMusket,
    drawBow,
    drawBlade,
    drawArrowSprite,
    drawCorsairMusket,
    advTorso,
    advHead,
    parrot,
    parrotQuestObjective,
    drawParrotQuestMarker,
    parrotQuestSpot,
    openParrotQuestDialog,
    parrotTreasure,
    squawk,
    parrotFly,
    updateParrot,
    drawParrot,
    pickOne,
    speech,
    speechReset,
    parrotSpeech,
    peaceClock,
    calmStart,
    parrotSay,
    updateParrotTalk,
    oddCatch,
    villagerTalk,
    updateFolkTalk,
    drawTalk,
  } = (() => {
    // Unités du squelette : environ 63 de haut (tête de 17). RIG_K les ramène à la taille de l'ancien dessin.
    const RIG_K = 0.43,
      RIG_OL = "#33241b",
      RIG_OUTER = 1.7,
      RIG_INNER = 0.55; // Contour affiné (mi-chemin avec le décor)
    const RIG_BASE = {
      shirt: "#ead6ab",
      shirtShade: "#cdb287",
      pants: "#77765a",
      boots: "#5b3d2b",
      belt: "#a45442",
    };
    const RIG_P = {
      hipY: 22.2,
      thigh: 10.2,
      shin: 9.6,
      ankle: 2.4,
      shY: 42,
      shX: 7.8,
      upper: 8.6,
      fore: 7.8,
      headY: 52.6,
      R: 8.5,
    };
    const RIG_TORSO = [
      [20.3, 7, 5],
      [23.5, 6.8, 5],
      [25, 6.7, 5],
      [26.5, 6.7, 5],
      [31, 7.2, 5.5],
      [36, 7.8, 5.8],
      [40.2, 8, 5.4],
      [43, 6.4, 4.4],
      [44.6, 3.8, 3.1],
    ];
    function rigShade(hex, amount) {
      if (typeof hex !== "string" || hex[0] !== "#" || hex.length < 7) return hex;
      return (
        "rgb(" +
        [1, 3, 5]
          .map((i) =>
            Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - amount)))),
          )
          .join(",") +
        ")"
      );
    }
    // Couleurs et coiffure du héros, d'après l'apparence choisie et l'équipement porté.
    function rigLook() {
      const shirt = equippedItem("shirt"),
        pants = equippedItem("pants"),
        shoes = equippedItem("shoes"),
        head = equippedItem("head");
      const skin = originTone("#dda98b");
      const baseShirt = partie.outfit.shirt === "base:shirt",
        basePants = partie.outfit.pants === "base:pants",
        baseShoes = partie.outfit.shoes === "base:shoes";
      const shirtColor = shirt ? (baseShirt ? RIG_BASE.shirt : shirt.color) : null;
      let band = null;
      if (head) {
        band = partie.outfit.head === "base:head" ? originAppearance()?.bandana || head.color : head.color;
      }
      const L = {
        skin,
        baseShirt,
        basePants,
        baseShoes,
        ear: originTone("#d39c80"),
        nose: originTone("#cf947a"),
        width: originWidth(),
        shirt: shirtColor,
        shirtShade: shirt ? (baseShirt ? RIG_BASE.shirtShade : rigShade(shirt.color, 0.14)) : null,
        pants: pants ? (basePants ? RIG_BASE.pants : pants.color) : null,
        boots: shoes ? (baseShoes ? RIG_BASE.boots : shoes.color) : null,
        belt: RIG_BASE.belt,
        hair: originAppearance()?.hairColor || "#594137",
        hairStage: hairStage(),
        beard: beardStage(),
        band,
        hat: head === MAGIC_GEAR[FISH_HAT] ? "mariner" : head?.hat ? "hat" : null,
        bootKind:
          shoes === MAGIC_GEAR[FISH_BOOTS]
            ? "fish"
            : shoes === MAGIC_GEAR[MANGROVE_BOOTS]
              ? "mangrove"
              : null,
        cape: partie.outfit.cape === FISH_CAPE,
        amulet: equippedItem("amulet"),
        rings: [equippedItem("ring1"), equippedItem("ring2")],
        utility: partie.outfit.utility || null,
      };
      if (L.bootKind) L.boots = L.bootKind === "fish" ? "#795339" : "#626d4c";
      return L;
    }
    function rigPoly(g, pts) {
      g.beginPath();
      pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
    }
    function rigLimb(g, mode, pts, width, color) {
      rigPoly(g, pts);
      if (mode === "sil") {
        g.strokeStyle = RIG_OL;
        g.lineWidth = width + RIG_OUTER;
        g.stroke();
        return;
      }
      g.strokeStyle = RIG_OL;
      g.lineWidth = width + RIG_INNER * 2;
      g.stroke();
      rigPoly(g, pts);
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    }
    function rigPaint(g, mode, fill, path) {
      path();
      if (mode === "sil") {
        g.fillStyle = RIG_OL;
        g.strokeStyle = RIG_OL;
        g.lineWidth = RIG_OUTER;
        g.fill();
        g.stroke();
        return;
      }
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = RIG_OL;
      g.lineWidth = RIG_INNER;
      g.stroke();
    }
    function rigCapsule(g, a, b, r1, r2) {
      const dx = b.x - a.x,
        dy = b.y - a.y,
        L = Math.hypot(dx, dy);
      g.beginPath();
      if (L < 0.01) {
        g.arc(a.x, a.y, Math.max(r1, r2), 0, Math.PI * 2);
        return;
      }
      const ang = Math.atan2(dy, dx);
      g.arc(a.x, a.y, r1, ang + Math.PI / 2, ang + Math.PI * 1.5);
      g.arc(b.x, b.y, r2, ang - Math.PI / 2, ang + Math.PI / 2);
      g.closePath();
    }
    function rigLerp(a, b, t) {
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        d: (a.d || 0) + ((b.d || 0) - (a.d || 0)) * t,
      };
    }
    function rigView(theta) {
      const c = Math.cos(theta),
        s = Math.sin(theta);
      return { c, s, pt: (q) => ({ x: q.x * c + q.z * s, y: -q.y, d: -q.x * s + q.z * c }) };
    }
    // Marche : hanches, genoux, chevilles, épaules, coudes et mains en 3D.
    function rigWalk(phase, moving, width) {
      const P = RIG_P,
        legs = [],
        arms = [],
        wide = 1 + (width - 1) * 0.7;
      let lowest = Infinity;
      for (const s of [-1, 1]) {
        const p = phase + (s > 0 ? 0 : Math.PI);
        const a = moving ? 0.5 * Math.sin(p) : s * 0.17;
        const k = moving ? 0.08 + 1.05 * Math.pow(Math.max(0, Math.cos(p)), 1.3) : 0.05;
        const hip = { x: s * 4.1 * wide, y: P.hipY, z: 0 };
        const knee = { x: s * 4.3 * wide, y: hip.y - P.thigh * Math.cos(a), z: P.thigh * Math.sin(a) };
        const ankle = {
          x: s * 4.9 * wide,
          y: knee.y - P.shin * Math.cos(a - k),
          z: knee.z + P.shin * Math.sin(a - k),
        };
        const toe = {
          x: s * 7.1 * wide,
          y: ankle.y - 1.4 + (moving ? Math.max(0, Math.cos(p)) * 1.2 : 0),
          z: ankle.z + 3.8,
        };
        legs.push({ hip, knee, ankle, toe, stance: !moving || Math.cos(p) <= 0 });
      }
      for (const l of legs) if (l.stance) lowest = Math.min(lowest, l.ankle.y);
      const lift = P.ankle - lowest;
      for (const l of legs) for (const j of ["hip", "knee", "ankle", "toe"]) l[j].y += lift;
      for (const s of [-1, 1]) {
        const p = phase + (s > 0 ? 0 : Math.PI);
        const b = moving ? -0.5 * Math.sin(p) : -s * 0.17;
        const e = 0.32 + (moving ? 0.55 * Math.max(0, b / 0.5) : 0);
        const sh = { x: s * P.shX * wide, y: P.shY + lift - (s+1)*0.7, z: 0 };
        const el = { x: sh.x + s * (s>0?3.5:1.8), y: sh.y - P.upper * Math.cos(b), z: P.upper * Math.sin(b) };
        const ha = {
          x: el.x + (s>0?-4.2:s*1.1),
          y: el.y - P.fore * Math.cos(b + e),
          z: el.z + (s>0?4:0) + P.fore * Math.sin(b + e),
        };
        arms.push({ sh, el, ha });
      }
      return { legs, arms, lift };
    }
    function rigPanel(g, mode, color, points) {
      rigPaint(g, mode, color, () => {
        rigPoly(g, points);
        g.closePath();
      });
    }
    function rigLegItem(g, L, leg) {
      return (mode) => {
        const bootTop = rigLerp(leg.knee, leg.ankle, L.bootKind ? 0.26 : L.baseShoes ? 0.35 : 0.55);
        if (L.basePants) {
          const { hip, knee } = leg;
          const point = (p, dx, dy) => ({ x: p.x + dx, y: p.y + dy });
          rigPanel(g, mode, L.pants, [
            point(hip, -3.8, -2), point(hip, 3.8, -2), point(knee, 3.3, -1),
            point(bootTop, 2.6, 2), point(bootTop, -2.6, 2), point(knee, -3.1, 0),
          ]);
          if (mode === "fill" && leg.patch) {
            rigPanel(g, mode, "#a89067", [
              point(knee, -2.4, -2.8), point(knee, 1.2, -2.3),
              point(knee, 0.8, 0.5), point(knee, -2.6, 0),
            ]);
          }
        } else {
          rigLimb(g, mode, [leg.hip, leg.knee, bootTop], 7.6, L.pants || L.skin);
        }
        if (L.baseShoes) {
          const { ankle, toe } = leg;
          const heel = ankle.x - 3.0;
          const tip = toe.x + 3.0;
          rigPanel(g, mode, L.boots, [
            { x: bootTop.x - 3.1, y: bootTop.y - 1 }, { x: bootTop.x + 3, y: bootTop.y - 1 },
            { x: ankle.x + 3, y: ankle.y - 1 }, { x: tip, y: toe.y },
            { x: tip, y: toe.y + 1.4 }, { x: heel, y: ankle.y + 2.5 },
          ]);
          rigPanel(g, mode, "#aa7955", [
            { x: bootTop.x - 3.6, y: bootTop.y - 1.6 }, { x: bootTop.x + 3.6, y: bootTop.y - 1.9 },
            { x: bootTop.x + 3.5, y: bootTop.y + 0.6 }, { x: bootTop.x - 3.6, y: bootTop.y + 1 },
          ]);
        } else {
          rigLimb(g, mode, [bootTop, leg.ankle], L.bootKind ? 7.4 : 6.6, L.boots || L.pants || L.skin);
          rigPaint(g, mode, L.boots || L.skin, () => rigCapsule(g, leg.ankle, leg.toe, 2.8, 2.6));
        }
        if(mode==="fill" && L.boots && leg.ankle.d<0){g.strokeStyle="#412e24";g.lineWidth=1;g.beginPath();g.moveTo(leg.ankle.x+2,leg.ankle.y+.7);g.lineTo(leg.toe.x+1.6,leg.toe.y+1.7);g.stroke();}
 if (L.bootKind && mode !== "sil") {
          // revers des bottes de pêche / des palétuviers
          const cuff = rigLerp(leg.knee, leg.ankle, 0.36);
          g.save();
          g.lineCap = "butt";
          rigLimb(g, mode, [bootTop, cuff], 7.9, L.bootKind === "fish" ? "#b88859" : "#abb078");
          g.restore();
        }
      };
    }
    function rigArmItem(g, L, arm, ring = null) {
      return (mode) => {
        const { sh, el, ha } = arm;
        const side = Math.sign(el.x - sh.x) || 1;
        const length = Math.hypot(ha.x - el.x, ha.y - el.y);
        g.save();
        g.translate(ha.x, ha.y);
        g.rotate(Math.atan2(ha.y - el.y, ha.x - el.x) - Math.PI / 2);
        rigPaint(g, mode, L.skin, () => {
          g.beginPath();
          g.moveTo(-2.1, -length - 1);
          g.quadraticCurveTo(-2.3, -length * 0.7, -1.45, -2);
          g.quadraticCurveTo(-2.6, 0.2, -1.65, 2.5);
          g.quadraticCurveTo(-0.1, 4.8, 1.5, 2.5);
          g.quadraticCurveTo(2.4, 1.4, 1.45, -2);
          g.quadraticCurveTo(2.6, -length * 0.7, 2.1, -length - 1);
          g.closePath();
        });
        g.restore();
        rigPaint(g, mode, L.shirt ? (arm.sh.x>0.1 || arm.sh.d < -1 ? (L.shirt === RIG_BASE.shirt ? "#bfa27b" : rigShade(L.shirt, 0.18)) : L.shirt) : L.skin, () => {
          g.beginPath();
          g.moveTo(sh.x - side * 3.2, sh.y - 1.3);
          g.quadraticCurveTo(sh.x + side * 1.6, sh.y - 3.2, sh.x + side * 2.9, sh.y + 0.5);
          g.lineTo(el.x + side * 2.7, el.y + 0.3);
          g.quadraticCurveTo(el.x, el.y + 1.7, el.x - side * 2.5, el.y + 0.5);
          g.closePath();
        });
        if (mode !== "sil" && L.shirt) {
          g.strokeStyle = L.shirtShade;
          g.lineWidth = 1.15;
          g.beginPath();
          g.moveTo(el.x - side * 1.6, el.y - 0.9);
          g.lineTo(el.x + side * 1.9, el.y - 1.3);
          g.stroke();
        }
        if(mode==="fill" && L.shirt){
 g.strokeStyle=arm.sh.x>0.1||arm.sh.d < -1?(L.shirt === RIG_BASE.shirt ? "#bfa27b" : rigShade(L.shirt, 0.18)):L.shirt;g.lineWidth=.95;
 g.beginPath();g.moveTo(sh.x-side*2.4,sh.y-.8);g.lineTo(el.x-side*1.75,el.y-1.8);g.stroke();
 g.strokeStyle="#563c2b";g.lineWidth=.9;g.beginPath();g.moveTo(el.x+side*2.2,el.y+.2);g.lineTo(el.x+side*.7,el.y+1);g.stroke();}
 if (ring && mode !== "sil") {
          g.save();
          g.translate(arm.ha.x, arm.ha.y + 0.6);
          g.scale((1 / RIG_K) * 0.75, (1 / RIG_K) * 0.75);
          drawWornRing(g, ring, 0, 0);
          g.restore();
        }
      };
    }
    // Torse : rangées (hauteur, demi-largeur, demi-profondeur) projetées selon l'angle, puis inclinées.
    function rigTorsoPath(g, V, width, y0, y1, place, widen = 0) {
      const rows = RIG_TORSO.filter((r) => r[0] >= y0 - 0.01 && r[0] <= y1 + 0.01);
      const half = (r) => Math.sqrt(((r[1] + widen) * width * V.c) ** 2 + ((r[2] + widen) * V.s) ** 2);
      return () => {
        g.beginPath();
        rows.forEach((r, i) => {
          const q = place(half(r), r[0]);
          i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y);
        });
        for (let i = rows.length - 1; i >= 0; i--) {
          const r = rows[i],
            q = place(-half(r), r[0]);
          g.lineTo(q.x, q.y);
        }
        g.closePath();
      };
    }
    function rigBodyItem(g, L, V, place, lift) {
      const width = L.width;
      return (mode) => {
        if (L.pants) rigPaint(g, mode, L.pants, rigTorsoPath(g, V, width, 20.3, 26.5, place, 0.2));
        else rigPaint(g, mode, "#647080", rigTorsoPath(g, V, width, 20.3, 26.5, place, 0.2));
        rigPaint(g, mode, L.shirt || L.skin, rigTorsoPath(g, V, width, 25, 44.6, place));
        if (mode === "sil") return;
        if (L.shirt) {
          g.save();
          rigTorsoPath(g, V, width, 25, 44.6, place)();
          g.clip();
          const edge=place(0,0).y;
          g.translate(0,edge);
          let linen=g.createLinearGradient(-8,-40,7,-28);
          linen.addColorStop(0,L.shirt === RIG_BASE.shirt ? "#f0dfb9" : rigShade(L.shirt, -0.04)); linen.addColorStop(.62,L.shirt === RIG_BASE.shirt ? "#dcc59e" : rigShade(L.shirt, 0.06)); linen.addColorStop(1,L.shirt === RIG_BASE.shirt ? "#b29470" : rigShade(L.shirt, 0.23));
          g.fillStyle=linen;g.fillRect(-14,-46,28,25);
          g.fillStyle=L.shirt === RIG_BASE.shirt ? "#b49a77" : rigShade(L.shirt, 0.21);g.beginPath();g.moveTo(7,-43);g.quadraticCurveTo(3,-36,4,-32);g.lineTo(-4,-26);g.lineTo(12,-25);g.lineTo(12,-43);g.fill();
          g.restore();
        }
        if (L.baseShirt) {
          const cloth = (x, y, z = 0) => place(x * width * V.c + z * V.s, y);
          if (Math.abs(V.c) < 0.35) {
            rigPaint(g, mode, "#707653", rigTorsoPath(g, V, width, 23.5, 43, place));
          } else if (V.c > 0) {
            for (const side of [-1, 1]) {
              rigPanel(g, mode, side < 0 ? "#7a805a" : "#626a48", [
                cloth(side * 4, 44, 2), cloth(side * 8, 41, 1), cloth(side * 7, 32, 1),
                cloth(side * 8, 23.5, 2), cloth(side * 2, 25, 4), cloth(side * 4.7, 34, 4),
              ]);
            }
          } else {
            rigPaint(g, mode, "#707653", rigTorsoPath(g, V, width, 23.5, 43, place));
          }
        }
        if (L.pants) {
          const bw = Math.sqrt((7.2 * width * V.c) ** 2 + (5.1 * V.s) ** 2);
          const a = place(-bw, 27.1),
            b = place(bw, 27.1),
            c = place(bw, 24.5),
            d = place(-bw, 24.5);
          g.fillStyle = L.belt;
          g.strokeStyle = RIG_OL;
          g.lineWidth = 0.9;
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.lineTo(c.x, c.y);
          g.lineTo(d.x, d.y);
          g.closePath();
          g.fill();
          g.stroke();
          if (V.c > 0.25) {
            const m = place(V.s * bw * 0.25, 25.8);
            g.fillStyle = "#d5a85a";
            g.beginPath();
            g.rect(m.x - 1.5, m.y - 1.6, 3, 3.2);
            g.fill();
            g.stroke();
          }
        }
        if (L.baseShirt) {
          const front = V.c >= 0 ? 1 : -1;
          const anchor = (x, y, z) => place(x * width * V.c + z * V.s, y);
          const start = anchor(-5.2, 43.4, front * 3);
          const end = anchor(6.4, 26.2, front * 3.1);
          rigLimb(g, mode, [start, end], 2.1, "#89694b");
          // La besace se porte à la hanche droite ; elle passe derrière le corps vu de gauche.
          if (V.s < 0.95 || V.c > -0.2) {
            const bag = anchor(9.2, 24.8, -4);
            const width = 3.9 + 0.65 * Math.abs(V.c);
            const corner = (x, y) => ({ x: bag.x + x * width, y: bag.y + y });
            rigPanel(g, mode, "#ab895c", [corner(-1, -3.1), corner(0.9, -3.4),
              corner(1.1, 2.7), corner(0.6, 3.8), corner(-0.9, 3.6)]);
            rigPanel(g, mode, "#c3a075", [corner(-1, -3.1), corner(0.92, -3.4),
              corner(0.9, -0.9), corner(0.25, 0), corner(-0.9, -0.6)]);
          }
        }
        if (L.shirt && V.c > 0.2) {
          const o = V.s * 1.4,
            p1 = place(o - 2.3 * V.c, 44.5),
            p2 = place(o, 40.8),
            p3 = place(o + 2.3 * V.c, 44.5);
          g.fillStyle = L.skin;
          g.beginPath();
          g.moveTo(p1.x, p1.y);
          g.lineTo(p2.x, p2.y);
          g.lineTo(p3.x, p3.y);
          g.fill();
          g.strokeStyle = RIG_OL;
          g.lineWidth = 0.8;
          g.stroke();
        }
      };
    }
    function rigHeadPath(g, cx, cy, R, V) {
      // Le relief du nez suit la rotation du visage et disparaît de dos.
      const relief = Math.abs(V.s) ** 5 * Math.max(0, Math.min(1, (V.c + 0.25) * 4));
      g.save();
      g.translate(cx, cy);
      g.scale(V.s < 0 ? -1 : 1, 1);
      g.beginPath();
      g.moveTo(-R, 0);
      g.bezierCurveTo(-R, -R * 1.38, R, -R * 1.38, R, 0);
      g.bezierCurveTo(R, R * 0.12, R * (1 + 0.17 * relief), R * 0.28, R * (0.97 + 0.16 * relief), R * 0.32);
      g.quadraticCurveTo(R * (0.94 + 0.13 * relief), R * 0.4, R * 0.91, R * 0.41);
      g.bezierCurveTo(R * 0.84, R * 0.73, R * 0.55, R * 1.04, 0, R * 1.04);
      g.bezierCurveTo(-R * 0.62, R * 1.02, -R * 1.02, R * 0.62, -R, 0);
      g.closePath();
      g.restore();
    }
    // Tête : crâne, oreilles, visage, cheveux (selon la pousse), barbe, bandana.
    function rigHead(g, mode, V, cx, cy, neck, L, sway = 0) {
      const R = RIG_P.R;
      const facePt = (x, y, z) => ({ x: cx + x * V.c + z * V.s, y: cy - y, d: -x * V.s + z * V.c });
      rigPaint(g, mode, L.skin, () => rigCapsule(g, { x: cx, y: cy + R * 0.6 }, neck, 2.9, 3.1));
      const hs = L.hairStage,
        long = hs >= 3 ? (hs === 3 ? 7 : 13) : 0;
      // cheveux longs derrière la nuque
      const longHair = () => {
        if (!long) return;
        const top = facePt(0, -R * 0.1, -R * 0.75);
        rigPaint(g, mode, L.hair, () => {
          g.beginPath();
          const w = R * (0.85 * Math.abs(V.c) + 0.55 * Math.abs(V.s));
          g.moveTo(top.x - w, top.y - R * 0.4);
          g.lineTo(top.x + w, top.y - R * 0.4);
          g.quadraticCurveTo(
            top.x + w * 1.05,
            top.y + long * 0.6,
            top.x + w * 0.7 - V.s * 2 + sway,
            top.y + long,
          );
          g.lineTo(top.x - w * 0.7 - V.s * 2 + sway, top.y + long);
          g.quadraticCurveTo(top.x - w * 1.05, top.y + long * 0.6, top.x - w, top.y - R * 0.4);
          g.closePath();
        });
      };
      if (V.c > -0.2) longHair();
      const knot = facePt(0, R * 0.38, -R * 0.98);
      const tails = () => {
        if (!L.band || L.hat) return;
        rigPaint(g, mode, L.band, () => {
          g.beginPath();
          g.moveTo(knot.x, knot.y - 1);
          g.lineTo(knot.x - V.s * 4.2 - 2.4 * (1 - Math.abs(V.s)) - 1 + sway, knot.y + 4.8);
          g.lineTo(knot.x - V.s * 2.6 + 2.4 * (1 - Math.abs(V.s)) + 0.8 + sway, knot.y + 5.4);
          g.lineTo(knot.x + 0.5, knot.y + 1.2);
          g.closePath();
        });
      };
      if (V.c > 0.35) tails();
      const ears = [facePt(-R * 0.97, -R * 0.14, -R * 0.28), facePt(R * 0.97, -R * 0.14, -R * 0.28)];
      for (const e of ears)
        if (e.d < -0.5)
          rigPaint(g, mode, L.skin, () => {
            g.beginPath();
            g.ellipse(e.x, e.y, 2, 2.6, 0, 0, Math.PI * 2);
          });
      rigPaint(g, mode, L.skin, () => rigHeadPath(g, cx, cy, R, V));
      if (mode === "sil") {
        if (V.c <= 0.35) tails();
        if (V.c <= -0.2) longHair();
        if (L.hat) rigHat(g, mode, cx, cy, R, L, V);
        return;
      }
      g.save();
      rigHeadPath(g, cx, cy, R, V);
      g.clip();
      // barbe : naissante (ombre légère) puis de plus en plus longue
      if (L.beard > 0 && V.c > -0.35) {
        const ch = facePt(0, -R * 0.72, R * 0.55);
        g.fillStyle = L.hair;
        g.globalAlpha = L.beard === 1 ? 0.16 : 1;
        g.beginPath();
        g.ellipse(
          ch.x,
          ch.y + 1,
          R * 0.8 * (0.5 + 0.5 * Math.abs(V.c)),
          R * (L.beard >= 2 ? 0.55 : 0.45),
          0,
          0,
          Math.PI * 2,
        );
        g.fill();
        g.globalAlpha = 1;
      }
      if (hs > 0) {
        g.fillStyle = L.hair;
        g.beginPath();
        g.ellipse(
          cx - V.s * R * 0.45,
          cy - R * (0.5 + 0.36 * V.c) - (hs >= 2 ? 0.6 : 0),
          R * (1.15 + (hs >= 2 ? 0.06 : 0)),
          R * (0.74 + (hs >= 2 ? 0.06 : 0)),
          0,
          0,
          Math.PI * 2,
        );
        g.fill();
        if (V.c > 0.15) {
          for (const k of [-0.45, 0.05, 0.5]) {
            const f = facePt(R * k, R * 0.42, R * 0.85);
            g.beginPath();
            g.ellipse(f.x, f.y, R * 0.26, R * 0.17, -0.45, 0, Math.PI * 2);
            g.fill();
          }
        }
      } else {
        g.fillStyle = L.hair;
        g.globalAlpha = 0.18;
        g.beginPath();
        g.ellipse(cx - V.s * R * 0.45, cy - R * (0.5 + 0.36 * V.c), R * 1.12, R * 0.7, 0, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
      }
      g.restore();
      g.strokeStyle = RIG_OL;
      g.lineWidth = RIG_INNER;
      rigHeadPath(g, cx, cy, R, V);
      g.stroke();
      // barbe fournie / très longue : dépasse sous le menton
      if (L.beard >= 3 && V.c > -0.35) {
        const ch = facePt(0, -R * 0.95, R * 0.45),
          len = L.beard === 3 ? 4.5 : 10,
          w = R * 0.62 * (0.55 + 0.45 * Math.abs(V.c));
        rigPaint(g, mode, L.hair, () => {
          g.beginPath();
          g.moveTo(ch.x - w, ch.y - 2.5);
          g.quadraticCurveTo(ch.x - w, ch.y + len * 0.7, ch.x + sway, ch.y + len);
          g.quadraticCurveTo(ch.x + w, ch.y + len * 0.7, ch.x + w, ch.y - 2.5);
          g.closePath();
        });
      }
      if (hs > 0 && !L.hat) {
        g.save();
        g.translate(cx, cy);
        g.scale(R, R);
        g.beginPath();
        g.moveTo(-0.98, -0.42);
        g.quadraticCurveTo(-1.09, -0.83, -0.71, -0.91);
        g.quadraticCurveTo(-0.49, -1.24, -0.12, -1.14);
        g.quadraticCurveTo(0.17, -1.33, 0.48, -1.12);
        g.quadraticCurveTo(0.98, -1.09, 1.0, -0.52);
        g.quadraticCurveTo(0.14, -0.75, -0.98, -0.42);
        g.fillStyle = L.hair;
        g.fill();
        g.lineWidth = 0.085;
        g.strokeStyle = RIG_OL;
        g.stroke();
        g.restore();
      }
      if (L.band && !L.hat) {
        g.save();
        rigHeadPath(g, cx, cy, R + 0.35, V);
        g.clip();
        g.fillStyle = L.band;
        g.beginPath();
        g.moveTo(cx - R - 1, cy - R * 0.6);
        g.quadraticCurveTo(cx, cy - R * (0.72 - 0.12 * V.c), cx + R + 1, cy - R * 0.6);
        g.lineTo(cx + R + 1, cy - R * 0.3);
        g.quadraticCurveTo(cx, cy - R * (0.42 - 0.14 * V.c), cx - R - 1, cy - R * 0.3);
        g.closePath();
        g.fill();
        g.strokeStyle = RIG_OL;
        g.lineWidth = 0.8;
        g.stroke();
        g.restore();
        if (V.c <= 0.35) {
          tails();
          rigPaint(g, mode, L.band, () => {
            g.beginPath();
            g.arc(knot.x, knot.y, 1.2, 0, Math.PI * 2);
          });
        }
      }
      if (V.c <= -0.2) longHair();
      for (const e of ears)
        if (e.d >= -0.5) {
          g.fillStyle = L.ear;
          g.strokeStyle = "#a86e57";
          g.lineWidth = 0.5;
          g.beginPath();
          g.ellipse(e.x, e.y, 1.15, 1.7, 0, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
      if (V.c > -0.15) {
        for (const sx of [-1, 1]) {
          const e = facePt(sx * R * 0.36, -R * 0.1, R * 0.68);
          if (e.d < R * 0.15) continue;
          const w = Math.max(0.4, Math.min(1, e.d / R));
          g.fillStyle = "#2a1d17";
          g.beginPath();
          g.ellipse(e.x, e.y, 1.05 * w, 1.5, 0, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = "#fff";
          g.beginPath();
          g.arc(e.x + 0.35 * w, e.y - 0.55, 0.38, 0, Math.PI * 2);
          g.fill();
          const br = facePt(sx * R * 0.36, R * 0.14, R * 0.92);
          g.strokeStyle = L.hairStage ? L.hair : "#5a4034";
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(br.x - 1.5 * w, br.y + 0.3);
          g.lineTo(br.x + 1.5 * w, br.y - 0.2 * sx);
          g.stroke();
        }
        const n = facePt(0, -R * 0.31, R * 0.87);
        g.fillStyle = L.nose;
        g.beginPath();
        g.ellipse(n.x, n.y, 0.95, 0.45, 0, 0, Math.PI * 2);
        g.fill();
        const m = facePt(0, -R * 0.6, R * 0.84);
        if (m.d > R * 0.2 && L.beard < 3) {
          g.strokeStyle = "#7a3f33";
          g.lineWidth = 0.8;
          g.beginPath();
          g.moveTo(m.x - 1.8 * Math.abs(V.c) - 0.4, m.y - 0.2);
          g.quadraticCurveTo(m.x, m.y + 1, m.x + 1.8 * Math.abs(V.c) + 0.4, m.y - 0.4);
          g.stroke();
        }
      }
      if (L.hat) rigHat(g, mode, cx, cy, R, L, V);
    }
    // Chapeau simple (en attendant l'étape 3, qui redessinera chaque coiffe).
    function rigHat(g, mode, cx, cy, R, L, V) {
      if (L.hat === "mariner") {
        g.save();
        const scale = R / 4.7;
        g.translate(cx, cy - 0.6 * R);
        g.scale(scale, scale);
        g.translate(0, 26);
        drawMarinerHat(g, V.c < -0.2, V.s);
        g.restore();
        return;
      }
      const col = L.band || "#7b5a3c";
      const band = rigShade(col, 0.25);
      rigPaint(g, mode, col, () => {
        g.beginPath();
        g.ellipse(
          cx + V.s * R * 0.15,
          cy - R * 0.6,
          R * 1.5,
          R * (0.32 + 0.06 * Math.abs(V.c)),
          0,
          0,
          Math.PI * 2,
        );
      });
      rigPaint(g, mode, col, () => {
        g.beginPath();
        g.moveTo(cx - R * 0.84, cy - R * 0.62);
        g.quadraticCurveTo(cx - R * 0.86, cy - R * 1.6, cx, cy - R * 1.62);
        g.quadraticCurveTo(cx + R * 0.86, cy - R * 1.6, cx + R * 0.84, cy - R * 0.62);
        g.closePath();
      });
      if (mode === "sil") return;
      g.fillStyle = band;
      g.beginPath();
      g.moveTo(cx - R * 0.84, cy - R * 0.62);
      g.quadraticCurveTo(cx, cy - R * 0.5, cx + R * 0.84, cy - R * 0.62);
      g.lineTo(cx + R * 0.84, cy - R * 0.86);
      g.quadraticCurveTo(cx, cy - R * 0.74, cx - R * 0.84, cy - R * 0.86);
      g.closePath();
      g.fill();

    }
    // Fourreau d'épée (plus petit qu'avant) ou arme longue en bandoulière.
    function rigAttachment(V, lift, name, width=1) {
      const slots={
        sheath:[7,25.5,1.4], sheathTip:[7.8,11,-5.6],
        back:[0,33,-6.5], neck:[0,37.5,6],
        belt:[-7.6,23.5,1.5], strapLeft:[-7,43.5,3], strapRight:[6.8,26.5,4.5],
        capeLeft:[-8,43.5,-3.5],capeRight:[8,43.5,-3.5]
      };
      const p=slots[name];if(!p)throw Error("Unknown rig attachment "+name);
      return V.pt({x:p[0]*width,y:p[1]+lift,z:p[2]*width});
    }
    function rigWeaponItem(g, V, lift, width=1) {
      const model = weaponModel();
      if (!model) return null;
      if (model.blade) {
        const top = rigAttachment(V,lift,"sheath",width),
          end = rigAttachment(V,lift,"sheathTip",width);
        const depth = (top.d + end.d) / 2;
        return {
          d: depth + (depth < 0 ? -6 : 1),
          draw: (mode) => {
            rigLimb(g, mode, [top, end], 2.6, "#6a4630");
            rigPaint(g, mode, "#c9cfd1", () => {
              g.beginPath();
              g.arc(end.x, end.y, 1.4, 0, Math.PI * 2);
            });
            const gx = top.x,
              gy = top.y - 0.8;
            rigLimb(
              g,
              mode,
              [
                { x: gx - 2.8, y: gy + 0.3 },
                { x: gx + 2.8, y: gy - 0.3 },
              ],
              1.8,
              "#c8a04e",
            );
            rigLimb(
              g,
              mode,
              [
                { x: gx, y: gy },
                { x: gx - 0.4, y: gy - 3.4 },
              ],
              2.2,
              "#5b3c2a",
            );
            rigPaint(g, mode, "#c8a04e", () => {
              g.beginPath();
              g.arc(gx - 0.5, gy - 4.1, 1.25, 0, Math.PI * 2);
            });
          },
        };
      }
      // fusil ou arc porté dans le dos, sangle en travers du torse
      const back = rigAttachment(V,lift,"back",width),
        turn = V.c < -0.2 ? -1 : 1;
      return {
        d: -6 * V.c - 1,
        draw: (mode) => {
          if (mode === "sil") return;
          g.save();
          g.translate(back.x, back.y);
          g.scale(1 / RIG_K, 1 / RIG_K);
          g.rotate(model.bow ? -0.25 : -1.15 * turn);
          if (model.bow) {
            g.scale(0.8, 0.8);
            drawBow(g, 0);
          } else {
            g.scale(0.3, 0.3);
            g.translate(-model.length * 0.42, 0);
            drawCorsairMusket(g, model);
          }
          g.restore();
        },
      };
    }
    // Équipements portés : cape de quart, amulette, accessoire de ceinture.
    function rigGearItems(g, L, V, lift, phase = 0, moving = false) {
      const items = [];
      if (L.cape) {
        const wind = mine.on || wreckVisit.active ? 0 : wxWindStrength(),
          flow =
            (moving ? Math.sin(phase - 0.68) * 0.9 : 0) + Math.sin(gameTime * 4) * Math.min(1, wind * 1.6);
        const pt = (x, y, z) => V.pt({ x, y: y + lift, z });
        const back = -8 - 4.5 * Math.abs(V.s) - flow * 2.5;
        const near = V.s > 0 ? -1 : 1;
        const top = [rigAttachment(V,lift,"capeLeft",L.width),rigAttachment(V,lift,"capeRight",L.width)],
          hem = [
            pt(14, 16.5, near === 1 ? back + 7 : back),
            pt(3, 15.5, back - 1),
            pt(0, 18, back - 1),
            pt(-3, 15.5, back - 1),
            pt(-14, 16.5, near === -1 ? back + 7 : back),
          ];
        items.push({
          d: -6 * V.c - 0.5,
          draw: (mode) => {
            rigPaint(g, mode, "#416b72", () => {
              g.beginPath();
              g.moveTo(top[0].x, top[0].y);
              g.lineTo(top[1].x, top[1].y);
              for (const q of hem) g.lineTo(q.x, q.y);
              g.closePath();
            });
            if (mode === "sil") return;
            g.strokeStyle = "#b49153";
            g.lineWidth = 1.3;
            g.beginPath();
            hem.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
            g.stroke();
            if (V.c < -0.3) {
              const m = pt(0, 32, -6.5);
              g.strokeStyle = "#aeb38c";
              g.lineWidth = 0.9;
              g.beginPath();
              g.moveTo(m.x, m.y - 3.2);
              g.lineTo(m.x + 3, m.y);
              g.lineTo(m.x, m.y + 3.2);
              g.lineTo(m.x - 3, m.y);
              g.closePath();
              g.stroke();
            }
          },
        });
        // col de la cape, visible de face
        if (V.c > 0.2)
          items.push({
            d: 4,
            draw: (mode) => {
              const a = V.pt({ x: -7.4, y: 43.4 + lift, z: 2 }),
                b = V.pt({ x: 0, y: 41.8 + lift, z: 5 }),
                cc = V.pt({ x: 7.4, y: 43.4 + lift, z: 2 });
              rigLimb(g, mode, [a, b, cc], 2.6, "#416b72");
              if (mode !== "sil")
                rigPaint(g, mode, "#d3a167", () => {
                  g.beginPath();
                  g.arc(b.x, b.y, 1.3, 0, Math.PI * 2);
                });
            },
          });
      }
      if (L.amulet && V.c > 0.15) {
        const p = rigAttachment(V,lift,"neck",L.width);
        items.push({
          d: 4.5,
          draw: (mode) => {
            if (mode === "sil") return;
            g.save();
            g.translate(p.x, p.y);
            g.scale((1 / RIG_K) * 0.8, (1 / RIG_K) * 0.8);
            drawWornAmulet(g, L.amulet, 0, 0, Math.abs(V.s) > 0.6, false);
            g.restore();
          },
        });
      }
      {
        const m = weaponModel();
        if (m && !m.blade && V.c > 0.2) {
          const s1 = rigAttachment(V,lift,"strapLeft",L.width),
            s2 = rigAttachment(V,lift,"strapRight",L.width);
          items.push({
            d: 4.2,
            draw: (mode) => {
              if (mode !== "sil") rigLimb(g, mode, [s1, s2], 1.6, "#8a5f3e");
            },
          });
        }
      }
      if (L.utility) {
        const p = rigAttachment(V,lift,"belt",L.width);
        items.push({
          d: p.d + 0.5,
          draw: (mode) => {
            if (mode === "sil") return;
            g.save();
            g.translate(p.x, p.y);
            g.scale((1 / RIG_K) * 0.62, (1 / RIG_K) * 0.62);
            drawFieldAccessory(g, L.utility);
            g.restore();
          },
        });
      }
      return items;
    }
    // Héros qui marche ou se tient debout, vu sous n'importe quel angle.
    // Formes définies à l'échelle d'affichage sur l'île (environ 32 pixels).
    const survivorArt = {"w":512,"h":96,"p":[254,231,196,249,188,143,243,183,139,239,182,140,239,180,137,240,177,137,240,176,129,237,179,136,237,174,130,235,174,131,216,179,145,230,166,121,223,155,99,209,150,78,191,152,109,213,140,84,190,140,88,180,118,80,130,128,117,130,112,96,123,96,74,96,95,92,89,90,91,88,88,89,86,89,90,102,86,80,87,87,89,87,87,88,87,87,87,87,86,87,86,87,89,86,87,88,86,87,87,86,86,89,86,86,88,86,86,87,86,86,86,86,85,87,85,86,89,85,87,87,85,86,87,84,86,87,85,85,87,84,85,87,85,86,86,85,85,86,84,85,86,85,85,80,93,84,79,84,84,86,84,84,85,84,84,84,84,83,84,83,83,85,83,83,84,81,82,83,100,69,50,82,72,65,82,54,35,80,53,34,82,52,34,79,51,33,76,71,67,77,55,39,78,51,33,77,51,33,76,50,33,77,50,32,75,50,32,76,49,31,75,49,31,74,48,31,74,47,30,70,62,55,63,60,50,64,49,37,70,45,28,59,43,30,62,38,22,53,37,24,53,32,17,46,32,19,45,28,14,46,26,11,42,25,11,40,25,12,39,23,10,38,22,8,37,19,6,34,19,7,30,18,6,28,13,3,13,6,2,87,0,2,0,0,8,0,0,0],"parts":{"face":[0,0,52,67,25.3,59.95,25.3,1.1],"side":[54,0,57,70,22.55,59.95,22.55,-0.55],"back":[113,0,52,63,25.85,59.4,25.85,0.55],"vest":[167,0,68,96,33.55,7.15,30.8,86.9],"rear":[237,0,68,95,33.55,7.15,36.85,86.35],"forearm":[307,0,34,58,24.2,4.95,11.0,52.25]},"r":"FQAAAXQDAa4DAaoJARAKAhMKARIKAqoJAZoDAWsAKgAAAWEAAXMDAZEGAZEJAgwKAQAKAZoJAawDAXQDBAAAAW8AAXUDAbADAa4DAXUDAXMAKQAAAXMDAa4DAXoJApoJAXoJAZoGAXoDLgAAATwIAToIFQAAAT0CAUACLAAAAesBAfQHAS4LATwLASMLAeIKBOMKA+UKAugKAeUKA+cKAeIKARkLAT0LATYLARELAfMEAeEBKQAAAbUGAbIDzAAAAXMDAQ4HARIKARoKAR0KARwKAxsKAhwKARYKAQ4KAXoDAWEAJwAAAXQDAQoKARAKAhsKARgKAhcKARkKAhIKARAHAnMDAQoKARIKARAKAhYKARAKARIKAfoJAXUDJQAAAZoDAQ4KARAKARMKBBwKARoKAhIKAXoGKgAAATsFAToLAjYLAT0IFAAAATYLATcLATcFATwFKAAAAfMEARoIASALATELAjQLAS0LAfQKAfUKAxkLARsLByALAhkLAS4LATwLATsLATwLATILASoLAfQHAe8BJgAAAWsAAbAJAbEJAbQJAbgDyQAAAZEDAQwKAhoKARgKARMKAhEKARAKAREKARMKARgKAhwKARYKAZoJAWsAJQAAAbIDARYKARwKARsKARcKARMKAxEKARMKARgKARoKARsKAQwKAQ4KAR0KAhwKARgKARUKAxgKARMKAXQGIgAAAXMDAQAKARIKARcKARkKARgKAxcKARgKARoKARsKARoKARkKAQ4KAXQDJQAAATwCATEFAjELATILATsLAToLARsLAfUEEgAAATkIATwLATQLAjELATMIATQFAT0CIgAAAeEBAfQEARELASwLATMLATQLATELAjQLATULCTwLBz0LAjwLAjoLATwLATYLASwLARoIAfMBJAAAAXQDAa4JAbgJArEJAbwJAbgGAa8AwAAAAW8AAbYAAnMGAaAAAZEDARAKARsKARUKAQ8KAQcKAfwJAf4JAQIKAwgKAQ0KARAKARUKARsKARoKAQoKAXoGARAHAhMHAQwHAXQGAW8AGQAAAWsAAXUAAXQAAWEAAXoDARYKARoKARcKARMKAQ8KAQgKAvwJAQEKAQgKAQ4KARMKARsKAh0KARoKAREKAQ4KAQgKAgcKAQ0KAREKARgKAQ0KAXUDAgAAAmsAAWEAFgAAAWEAAXQAAZoAAXMAAQAAAWsDAQsKARgKAhQKAg8KBA0KAQ8KAREKARQKARUKARgKAQwKAXMDAXMAArIAAbMAAXMAHgAAAS8CAjELAjMLATULARkLAe8KAucKAewBEAAAARkIAe8KAfUKAS8LATQLAzELATQLATkIATwCHgAAAe8BAfYHARoLATMLATgLATcLATILAjQLATALAS4LASwLAiALAyoLCCsLBSwLATALATgLATQLATMLAjQLASwLARELAfUEAeEBIQAAAbwDAbMJAbwJAZkJAXAJAZkJAbcJAb0JAbwGAbIAvAAAAXoDAfoJAQwKARoKAhYKAhIKARoKARQKAQ0KAvsJAfwJAf4JAQQKAwgKAQcKAQEKAQcKAREKARkKARUKAREKAhMKAhQKARMKAQwKAdoGAWEAFAAAAWsAAXoGAQwKAQoKAg4KAfoJAQwKARgKARMKAQ8KA/sJAfwJAQIKAQMKAgUKAQgKARAKARcKAREKAQ0KAQUKAQIKAQEKBPsJAQ8KARgKAQwKAfoGAQoKAvoJAQoKAfoGAW8DEgAAAXQAAQoHAQoKAQ4KARIKAQ4KAQsKAfoJARsKARMKAREKAQQKA/sJAvwJBPsJAQ8KARQKARgKAgwKAhMKARYKAQwKAfoJAXoDGgAAATECATMIAjQLATALAR8LAS4LATwLAe8KAeIKAewKAecKAecHDwAAAegBAegKAuIKAfIKATwLAjELATgLATcLATMLATYLATsIAT0FAUACGQAAAfQBARoIAS4LAToLATwLAToLATsLAToLATYLAS4LAR8LAfcKBvYKBPcKBPkKAQcLAf8KAfkKAvcKAvYKARoLASwLATMLATQLATELATQLATULATMLASoLAfUHAe8BHwAAAawJAbgJAbsJAXIJAWwJAW0JAXIJAZkJAbEJAb0JAb0GAbIAuAAAAZEAAawJARMKARsKARwKBRsKARgKAQ0KAfsJAfwJAv0JAf4JAgEKAQQKAQEKAQQKAQEKAv4JAREKARkKARcKARQKAhMKARQKARgKARsKARMKAaoJAXQAEgAAAZEDAQwKARYKARgKARsKARcKARUKARkKAhQKAQ0KBPsJAf4JAgIKAQUKAwgKAQ0KAQUKAggKAQUKAQEKAfwJBPsJAREKARQKAREKARUKAhoKARsKARMKARAKAbADDwAAAXMAAasGARIKARcKBhwKARYKAREKBfsJA/wJBPsJAQ8KARQKARkKARoKARgKAhoKARwKARsKARMKAaoJAXUAFgAAATYCATgIATkLATULAS4LAR8LAQULAfYKASsLAT0LARkLAeUKAuwKAeMKAewHDQAAAeoBAuIKAeoKAeMKAfUKATwLASsLARgLASwLATELATwLAT0LAToLATYLATsLATwIAT0CFQAAAfMEARELATILATcLAjsLATwLATsLASYLASALAR8LAfcKAfYKBPcKAvgKAfwKAQALAQcLAQwLAg8LAxILAg8LAQwLAQsLAQQLAfwKAfcKAvYKARULASsLATILAzULATwLATcLATILAfoKAfMEHQAAAbAJAbMJAbEJAW0JAWcJAWwJAm0JAXAJAXUJAa8JAbwJAbsGAbEDtQAAAW8DAQwKARoKARcKARYKARMKAREKAxAKAREKAQ0KAQIKAQQKAf4JBQEKAwQKAQEKAQQKAQEKAQgKAQ8KAQ0KAQgKAgQKAQkKAQ8KARMKAhsKAaoJAWsAEAAAAbADARYKARwKARsKARgKAREKAw8KAhEKBfsJAfwJAf4JAQEKAQIKAQMKAQQKAQUKAQIKAQUKAQQKAQMKAQIKAf4JBfsJAQkKARQKARUKAREKARAKAREKARMKAhsKARgKAaADDQAAAasAAQ4KARIKARoKARgKARMKAxEKARUKARgKARMKAQIKBfsJAvwJBvsJAREKARUKAxEKARMKARcKAhoKARcKARIKAbUAEwAAATYCATkIAToLATILASsLARgLAvcKAQ0LAfwKAR8LATYLATgLAe8KAecKAewKAekKAecKAewBDAAAAeoHAeIKAeoKAegKAewKAS0LATwLAR8LARgLARELAe4KAfIKAR0LAToLAT0LATsLAjYLAToLATwFEQAAAfUEARoLATALATkLATYLATsLATwLATgLARkLAfIKAe4KAfIKARgLAgULBPgKAfkKAvgKAfsKAfwKAf4KAQMLBAkLAQMLAQALAfsKAvwKAfgKBPcKAfYKAQULASoLATILBDsLATwLATILASoLAfoEAesEGQAAAXoDAbIJAbMJAZ0JAWcJAmUJAWgJAWwJAW0JAWwJAW0JAXIJAaYJAbkJAbwJAbcDsgAAAW8AAQAKARQKAhEKAQgKA/wJAQIKAwMKAQgKAQYKAQQKAwEKAgIKAwQKAQYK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CgAAAfEGARIKARgKAQ8KB/sJB/wJAf4JBfwJA/4JAwEKAf4JBf0JAfwJAfsJARMKARsKARIKAdoGCgAAATwFATILASsLARgLAfcKAQcLAhgLARcLARYLARULAhcLARYLBhgLATALATwLARsLAewKAuIKBOgKA+kKAecKAuIKAekKAewKAekKAeMKAe8KAS8LAT0LAS4LAxgLAfUKAfEKCu4KAfUKAS8LAToLATMLATcLAS4LAgAAARoFATALATsLATYLAToLATsLATELARkLDO4KAfIKAfUKARELARgLARcLARYLAhILAQwLAQsLAgMLAQELAQALAv4KAvwKAfgKAvwKAvgKAfsKAf4KAQMLAf4KAQQLAQELAQQLAQULAg4LAQ8LARQLARgLARYLAQMLAQ4LAR8LASwLATYLATkLAzULARoLAesBEQAAAbYAAbYJAbsJAa8JAWoJAWYJAWkJAWYJAmgJAWUJAWYJAWgJAmcJAWkJAWMJAWUJAWwAsAAAAXoGARIKARsKAQ0KBfsJAf0JAvwJBv4JAgEKAQQKAgYKBQcKAwgKAgcKBAgKAQQKAQUKARMKARgKAdQGDQAAARIKARUKAQ8KA/sJAfwJAf4JBQEKAQMKAQIKAQMKBQEKA/4JAfwJAf4JAgEKAQQKAQIKAwEKBf4JAvwJAv0JAvsJAf4JARUKARgKARcHCgAAARMHARcKARsKAQ8KAfsJAfwJCvsJBPwJAv4JAwEKAv4JAfwJAv4JBPwJAv4JAQQKAf0JAQ0KARsKARMKARIECAAAATMFATULASoLAf4KAfYKAfcKAQ0LAQ8LAg4LARMLARQLARULARMLARYLARcLBRgLAQwLARgLATALATsLATMLAfUKAewKAuIKAeUKAeoKBukKAuIKAe8KAfUKATgLATwLASsLARcLARALARgLAfUKDu4KAfUKATgLATcLATwIAgAAASwLATQLATILATsLAS8LAfUKDu4KAfQKARgLAQULARcLAhMLARILAQ8LAQwLAQsLAQMLAQkLAQgLAgALAQQLAf4KAfwKAQALAf8KAvgKAfsKAfwKAfsKAgALAv4KAQQLAQkLAQ4LAhMLARULARYLAhgLARYLAfkKAfcKAf4KASoLATALATQLATELATgLARELEQAAAbsAAboJAbwJAZkJAWMJAmYJB2UJAWYJAWUJAWIJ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BQcKAwYKAQcKAQUKAgQKAgYKCQcKAQQKAQUKAQMKAQcKAggKAwkKAQ0KAQkKAQ0KARsKAdUJAWIJAfkJARwKAQwKAWsABwAAAQcCAf0KAfgKASoLAS4LARcLAhYLAhMLBA4LAhILAhMLAg4LBBMLAQ4LAhMLAQYLARQLATALATkLASwLAfkKARgLARILAQ8LAQoLAQ0LAQYLAgQLAgMLAgsLAQ8LARMLARYLARILAhYLARgLARYLARgLATALASoLAfkKAQ0LAfgKAQcCCgAAAQsLAfgKAf8KASsLASoLAQcLARQLAxMLARILAQsLAQQLAQALAQELAQALAfwKAQQLAQsLAQkLAQQLAQ0LAQ4LAQQLAQkLAgMLAgkLAg4LAgkLAQcLAQkLAwsLAQMLAfwKAQQLAgALAQQLAQkLAQYLAQQLAQELAf0KAgQLAfsKAQULAS4LAR8LAfcKAQ4LAQQLAfcKAf0BDgAAAboAAbMJAbsJAa8JAW8JAWIJA2kJAmgJAWUJA2QJAWIJAZsJAbgJAbEDsQAAAXQGAQwKARwKAXUJAWIJAWwJAnIJAXAJAWIJAdUJAhwKAdQJAWIJAmoJAWkJAWwJAWcJAW8JARsKARYKAR0KAdQJAWIJAWoJAmgJAWQJAWwJAXIJAXEJAWIJAWwJAQ8KARMKARwKAfkJAWIJAWoJAWYJAWoJAQ0KAR0KAZkJAW0JAWwJAW0JARMKARIKAa4DAwAAAa4DARAKARkKAREKAfsJAQEKAQIKAQQKAQYKAgcKAQgKAQcKAgYKAf4JAQ0KARcKAXIJAWIJAWgJAmMJAXAJAXIJAXAJAWwJAWkJAfkJAQ8KAdUJAW8JAWcJA2oJAWgJAWUJA2QJAWIJAW8JARYKARwKAdIJAWIJAWgJAWoJAWIJAXEJARwKARsKAZoJBAAAAaoDARAKARkKAXEJAWIJAW0JAQ0KAREKAv4JAQEKAgQKAwYKDwcKAQgKAwcKBAgKAQkKAggKAQkKAQcKAQ8KARUKAdIJAWIJAXEJARwKAQ4KAXQGCAAAAQ4LAfcKASoLATALARgLAQoLARYLAxMLARILAQ4LARMLAQ4LAQ0LBAsLAQkLBg4LARMLAfgKAS4LATkLASoLAQcLARgLAhILAQ0LAQsLAQYLBAQLAQ4LARILAg8LAhYLARgLARYLARgLAQwLAR8LATILAR8LAf8KAfcKAQUICwAAARQFAfcKAfkKASoLASsLAfkKAQULAgQLAQkLAgMLAvwKAf0KAgQLAQkLAQQLAgMLAQQLAQkLAQULAQ4LAwYLAQkLAQULAQQLAQYLAQ0LAg4LAgQLAf0KAfwKAQQLAQALAf0KAfwKAf4KAQELAQALAgkLAgMLAQQLAfgKARgLATALAR8LAfkKAQ4LAfgKAQMLARgCDQAAAbwAAbMJAbYJAa8JAWwJAWMJAWwJBGkJAWcJAmgJAWoJAWIJAW8JAbUJAbcJsgAAAaoDAREKARsKAXIJAWIJAWwJAXAJAnIJAmwJAXIJAXEJAWwJA2kJAmwJAWkJAWoJAfsJAR0KAREKAWwJAWMJAWgJA2QJAWUJAnIJAWoJAWIJAZkJAR0KARsKAXEJAWYJAWwJAWkJAWwJAQ0KARsKAXUJAXIJAmwJAQ8KARoKAaAGAwAAAW8DAQ4KARsKARcKAQ0KAQEKAQgKAQcKAgkKBQ0KAQYKAQ8KARgKAXIJAWIJAWgJAWQJAWMJAXAJAXIJAXAJAWwJAmkJAWwJAWMJAWcJAWkJAmoJAmgJAWUJAWQJAWUJAWQJAWUJAWIJAXEJAXIJAWgJAWYJAWoJAWkJAWwJAWMJAZkJAR0KARgKAXQDAwAAAXoJARsKAREKAWwJAWIJAXIJAQ0KAREKBP4JAQQKAwYKBQcKAggKCQcKBggKAQcKAggKAQkKAQcKAQgKAhEKAXIJAWcJAW8JARQKAREKAaADCAAAARQFAfYKAR8LATQLAR8LAfgKARcLARILARMLAQ4LAhILARMLAg4LAQQLAQkLAgQLAg4LARMLARILAxMLARULAfcKASoLATMLARgLAQwLARYLAhILAQ4LAQwLAQkLAgQLAgMLAQkLAQQLAgsLARILARYLARcLAhgLAQoLASoLATcLAR8LAQcLAfwKAQ4FCwAAARUFAfcKAfkKASoLASwLAfcKAvgKAfwKAQELAQ0LAwQLAQELBAQLAgELAQQLAQkLAQULAgQLAQULAQsLAQQLAgkLAg4LBgQLAf0KAgALAggLAQELAf0KAf4KAgQLAQYLARILAfgKAR8LATILAR8LAfkKAQ4LAfYKAQUIDQAAAXQAAbIJAbMJAbQJAW8JAWIJAWoJAWgJAWkJAWcJAWYJAWgJA2cJAWkJAWIJAXEJAbwJAboJsgAAAaoDARIKARwKAXIJAWIJAWoJAWMJAXAJAXUJAXAJAmMJAmcJBWkJAWoJAWYJAWwJAXIJAW8JAWIJBmQJAXEJAXIJAW0JAWIJAWoJAXIJAXEJAWcJAmwJAWkJAWwJAQ0KARMKAnIJAmwJARAKARwKAZoGBAAAAZoGARoKARsKARgKAQ8KAQUKAQgKCA0KAQ8KARsKAdUJAWMJAWoJAWgJAWMJAXAJAXIJAWwJAmoJAmkJAWwJAmoJCWgJAWoJAWMJAWIJAWcJAWkJA2oJAWcJAWwJAQ8KARwKAfoJAWEAAgAAAZEJARwKAQ8KAWwJAWMJAW0JAZkJARQKAQ0KAv4JAQQKAwYKAQcKAwgKAgkKAggKAgcKBQgKAQcKBAgKAgcKAQYKAQkKAwYKAQcKAQ0KARYKAQQKAXAJAWcJAWwJARMKARIKAa4DCAAAARgFAfYKAR8LATkLASoLAfkKARcLAhMLAQ4LBAULAQQLAQ0LAQULAgQLAw4LAxMLARYLARILAQoLARgLASoLAf4KAQoLAQ8LARILAQ8LAgkLAQYLAwsLAQQLAQkLAgsLAg4LAQ8LAhYLARcLAf8KASsLATkLAR8LAQcLARgLDQAAARcLAfcKASsLATILARQLAfcKAvwKAQELAQQLAQULAQ4LAQQLAQELAgQLAg4LAQQLAfwKAQELAgQLAQALAf4KAQULAQ0LAQkLBgQLAQALAQQLAQYLAQQLAfwKAQELAQkLAwELAQALBAQLAQ4LAfgKASoLATULAR8LAfkKARYLAfYKAQsIDQAAAZEJAbYJAbwJAXUJAWIJAWoJAmUJA2YJAWgJAmcJAmkJAWMJAXIJAbwJAbcDsgAAAXoGARAKAR0KAXUJAWMJAWwJAWkJAW0JAnIJAWkJAmwJBGkJBGoJAWUJAmIJBmQJAWIJAW0JAnIJAWkJAWcJAWMJAWcJA2wJAWkJAWwJAQ4KAQ8KAXIJAXAJAWYJAW8JARUKARYKAbwDBAAAAXMAARAKARwKARsKARoKARAKAQ8KARAKARMKAQ8KBQ0KARAKARsKAQ0KAWwJAmkJAWcJAW0JAXIJAW0JAmoJAWkJA2oJBmgJBWkJA2oJAWkJAmgJAWQJAWgJAWIJAXIJARwKAQ4KAXQDAgAAAZEJARwKAREKAW8JAWMJAWwJAXIJAREKARQKAQ8KAg0KAgkKAQcKAggKBAkKBwgKAgcKAQgKAwcKAQYKAQcKAwYKAv4JAQ0KAQ8KARMKAREKAXIJAW0JAWMJAW8JARoKARIKAaoDCQAAAQALAR8LATkLASsLAfkKARULAhMLAQ4LAQYLAQULAw4LAwkLAQMLAQYLAQQLAg4LAQ8LARILAhYLARILAQwLAQALAQ8LAQwLAQ8LAQ4LAQ8LAgkLAgsLARILAwsLAQ4LAQsLAgYLAQsLAQ4LAQ0LARMLAfkKASwLATkLAR8LAfcKARgIDQAAAQ4LAfcKASwLATMLARgLAfcKAfsKAvwKAgQLAQYLAQsLAQcLAQMLAQQLAf4KAgQLAQMLAQkLAQcLAgMLAf0KAgQLAQ0LAQQLAQELAvwKBwQLAQsLAgYLAQQLAgALAQkLAQsLAQULAQQLAQsLAfcKASsLATgLASoLAfcKARILAfgKARIFDAAAAXUAAbMJAbwJAa8JAWoJAWcJAmgJBGUJAWgJAmcJAmkJAWMJAXIJAbwJAbYDsgAAAXMDARIKAR0KAfsJAWMJAWoJAWYJAWwJAXIJAXAJAWMJAWkJAWYJAWoJAmkJAWoJAWwJBWoJAmgJAWUJBWQJAWoJAnIJAWwJAWkJBWwJAWkJAW0JARAKAQ8KAXIJAW0JAWIJAXIJARwKARIKAZoGBgAAAaoJARIKARsKARwKARgKARUKARQKAQ8KAQcKAQkKAw0KAQ8KARYKARwKAXIJAWMJAmwJAWkJAW0JAXAJAWkJAmoJB2gJAWoJAmkJAmwJBmkJAWgJAWUJAWgJAmUJAWgJAfsJARsKAZoGAgAAAZoJARcKARgKAXEJAWIJAWkJAXAJAdUJAQ8KAxEKAQ8KAwkKAQgKBAkKAwgKAgkKAQgKAgkKAQcKAQgKAQcKAQYKAQQKAgYKAgQKAQYKAv4JAhEKAQ8KAXIJAXAJAW0JAWIJAXUJARwKAQ4KAXMDCQAAAfgKAR8LATwLAS4LAfkKARYLARILARMLAQ4LAQULAwQLAQULAQQLAQALAQMLAQkLAgsLAgkLAQsLAQ4LARMLARYLAhILARYLARILAQ8LAQwLAg4LAQoLAQsLBAkLAQsLAQQLAQkLAQQLAQMLAQcLAQgLAQQLAQELAQ0LAfgKAS4LATgLAR8LAfcKARgFDQAAAQsFAfYKASwLATcLAR8LAfcKAQALAvwKAgQLAQYLAQsLAgYLAgMLAwcLAQkLAQQLAf4KAQQLAvwKAQALAfwKAQQLAQELBAQLAQULAgQLAQYLBQsLAQ4LAQULAQQLAQsLAQQLAQYLAQ4LAfcKASwLATgLAR8LAfkKAQkLAQ4LDQAAAXYGAbIJAbwJAXQJAWIJAWoJAWYJAWgJBmUJAmcJAWkJAWIJAXIJAb0JAbMAswAAAQ4KARsKARgKAW8JAWIJAWgJAWQJAnIJAWYJAWQJAWgJAmUJAWgJAWwJAmkJAWwJAmkJA2gJAWUJBWQJAWIJAXAJAXIJAXAJAWUJAWkJBGwJAWcJAW8JARYKAQ8KAXIJAWwJAWIJAfkJARwKAQwKAW8DBwAAAdQGAQ4KAQwKARcKARUKARQKAQ0KAQEKAgYKAQkKAg0KAREKARsKARQKAW8JAWcJAmwJA2kJCWgJAWoJAWkJA2wJAWkJBmoJAWkJAWUJAmkJAWMJAfkJAR0KAXQJAgAAAZoDAQ4KARkKAXUJAWIJAWkJAW0JAXIJAXEJAQ8KARUKAREKAQ8KAQ0KAwkKAggKAQkKAggKAQkKAgcKBAgKAgcKBgYKAv4JAgQKAQ8KARoKAXUJAnAJAWwJAWgJAQIKARoKAQ4KCgAAAfYEAR8LATwLATALAQ0LARQLAhMLAQ4LAQQLAQULAQYLAQQLAQELAvwKAQMLAQQLAQwLAQoLAQ4LAQ8LAQ4LAQsLAhILAgsLAhILAQ8LAQwLAQ4LAQkLAQ0LAQ4LAQYLAQQLAQcLAQMLAQkLAQALAQILAgALAgkLAgQLAQALAQULATALATYLAR8LAQoLDgAAAQUFAfYKASsLATgLASoLAfcKAQkLAQQLAf0KAf4KAQQLAQ4LAQkLAQQLAQMLAQQLAQELAgMLAQALAgELAfwKAgALAQMLAf4KA/wKBAQLAgULAQYLAQ4LAQQLAQULAwkLAQ4LAQ0LAQQLAQcLAQMLAgYLAfgKAS4LATkLAR8LAfcKAQQLAfgKAfgBCgAAAXoAAXMGAZEJAboJAbEJAWwJAWIJAWUJAmQJCGUJAWoJAWIJAXIJAb0JtAAAAZoGARMKARwKAfkJAWIJAmQJAWoJAXEJAWwJAmIJAmQJAWgJAWoJAWkJA2wJAWkJBGgJAWUJAmQJAWgJAWQJAWgJAXAJAXIJAW0JAWIJAWgJAWkJA2wJAWcJAXIJAR0KAQ8KAW0JAWIJAW8JARMKARYKAaoJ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ATwLATcLAR8LAQoLARULAQ4LBwQLAQMLAQQLAgsLARILAQ8LAR8LASwLAS4LATALATILATYLATgLAjkLAjgLAjULAjQLATULATgLATkLAToLAjwLATsLAToLATcLATMLATILAzMLASwIFgAAAjgLAToLBDsLAToLATcLAjULATQLATMLAjELAzALAi4LASwLAisLASoLAx8LAhgLAhcLARgLARcLARULARMLAw4LAQULAQQLAQkLAQ4LARQLAQ0LAR8LAToLATgLATELATEC/wAAKAAAAdYAAQwKARkKAfkJAXUJAR0EWQAAAfQHATcLAToLATMLARgLAQwLAQQLBPwKAf4KAQQLAf0KAfwKAf4KAQELAQMLAQQLAQsLARILARYLARcLARgLAh8LAioLBCsLCCwLAisLASoLAx8LARQLASoLATMLATgLASoLAesBFQAAAToLATsLBDwLATsLATkLATcLATULBjQLAjULATgLAzkLATcLATYLATILATALASwLASoLBBgLARcLARILARMLAw4LAQQLAvwKAfgKAf4KAQELARgLATMLATgLATULAfQH/wAAKgAAARUHARkKAQkKAQ0BWQAAAfoKAToLATsLATALAfgKAQQLA/gKAvwKAgQLAf4KAfwKAQMLAQALAQkLAQQLAQsLBQwLAQoLAQkLAQALAfkKAfgKCfcKAfkKAQcLAgwLARYLAhgLARcLARgLATILATcLATALASACFAAAATcFATsLATMLBysLCiwLAisLASoLAh8LARgLAQ0LAfwKAQQLARILARULARMLAhILBQ4LAQQLAfwKA/gKAf0KAfcKAS4LAToLATYLARoI/wAAKwAAARMBARoHWgAAATMLATgLAToLASsLAfcKAfsKA/gKAfwKAf0KAf4KAQELAgQLAQsLAQYLBgsLARMLAhULARcLARQLARMLAw4LAhMLAg8LAg4LARMLARQLARYLAxcLBBgLATILAToLATcLARoFFAAAATYIATkLASsLAfYKAfsKBPcKCPYKCPcKAfgKAfwKAQALAgkLAQ4LARILARYLARMLAg4LAQ8LAg4LAQQLA/wKAf0KAQULAfcKASsLAjoLASALAeEB/wAAhQAAAesEASwLATkLATgLAR8LAfcKAfwKAvgKAfwKAf0KAQQLAQULBA4LAQYLAQsLAg4LAQkLAQULAw4LAQ8LAQ4LAQ8LAQ4LBRMLAhYLAhMLAQ4LAQQLAQALAQkLAQsLAQ4LARYLAxgLAS4LAjsLARELFAAAATMFATULAR8LAfcKAQQLAfsKAQALAfsKAf4KAvwKAf0KA/wKAf0KAQQLAQULAQ0LAwULAgELAwQLAQMLAgQLAg4LAQsLAQ8LARILBBMLBA4LARMLARULAfkKAR8LATkLATwLASoLAesE/wAAhQAAAfQEASwLATkLATMLARgLAfgKAf0KBAQLAw4LARILAQ8LARILAg4LAQYLAQ0LAg4LAQQLBA0LAQ8LAxMLBBYLARILAhMLAQ4LAQQLAfwKAvgKAfwKAQULAfsKAQwLAQ8LASsLATsLAToLATYIFAAAATMIATQLARALAfcKA/gKAvsKAgMLAwQLAfwKBPgKAvwKAvgKAfwKAQALBQQLAQYLAgQLBQ4LAQ8LARILAhULAhYLARcLAQYLARgLATcLATgLATELATAC/wAAhQAAASoFATILATULATALAf0KAQ0LBQ4LARILAgsLAhILAg4LAQsLAQYLAf4KAwQLAQkLAQQLAg0LAQ4LAxMLBBYLAxMLAQ0LAQELAfwKA/gKAfYKARgLASwLAS4LATALATYLATsLAS4LAesBEgAAATICAjULARgLAQcLARILAgwLAwsLAwMLAQQLAfwKAfgKA/wKAf0KBPwKAgQLAgsLAQ4LAg0LAQsLAgkLAgQLAQYLAgsLARILBBYLARcLARMLARULATILAjgLAfUH/wAAhQAAAfYKAjULASwLAfkKARcLARULARQLARMLAQwLAQsLAQ8LAQwLAxILAg4LAgQLAvwKAQELAQULAg4LAQULAg0LAQ4LAhMLAhcLARMLAhYLAhMLAQ4LAf0KAvgKAfcKAfYKAR8LATILATULATQLATELATILATwLASALAesEEwAAAToLATcLAR8LAhgLAQcLAhYLAQcLAQILAgMLAf8KAQALBPwKAQELAf4KAgMLAgALAgkLAQ8LAQ4LAQwLAQkLAg0LAQsLAQ0LAgkLAQYLAw4LAgsLBA4LAfkKATALAjgLARoL/wAAhQAAASwLATULATgLASoLAfkKARgLAhcLARMLAw4LAhILAQ4LAgsLAQ4LBAQLAQELAQULAg4LAQ8LAQ4LCBMLARYLARULARMLARILAQ4LARQLAvgKASsLATULATMLATQLATULAjMLATkLARoLAesBEgAAATgFATsLATYLAS4LAjILASsLAfsKAfkKAfwKAfkKBPsKBPwKAf4KAgQLBQkLAg4LAQ0LAQsLAgULAQYLAQsLAQ0LAQkLAg4LARMLBA4LAgULAQ4LAfcKASwLATkLATULATML/wAAhAAAAesBATALAjgLAR8LAQcLAxYLARMLAg4LARILAgsLAgULAQsLAQULAg4LAgQLAfwKAQQLAg4LAhMLAhILBA4LAQ8LAhMLAhYLARcLARgLAQMLAR8LATALAToLATULATYLATILATALATYLATULATMLAfQHEwAAAToIATgLATsLAjwLAjkLASwLAvcKAfgKAfcKA/gKAfwKAQQLAQkLAQsLAw4LAg8LAQ4LAgsLAgULAgYLAQkLAgQLCA4LAwQLAf4KAQ4LAfcKASoLATULATgLASwLAe8E/wAAgwAAAfQEAS4LATsLATMLARgLAQoLAQ8LAQwLAQ4LAQwLAhILARMLAg4LAQ0LAgYLAQ4LAQQLAQYLAQkLBA4LAQkLAQQLAQULAg4LAQ0LAQ4LAwULAQYLAQ4LARMLARcLARMLAfgKASoLATYLAjoLATcLATALASwLASALATILATcLATUIFAAAATkCAToFATsLATMLATALATULATQLATULATALARALAfYKA/cKAfgKAgQLAQsLAQ4LARILARMLAg8LAgkLAQULAQYLBAQLAQ4LAQULAQQLAQ0LAgYLAQ4LAQ0LAQ8LAQ4LAQkLAgULAf0KAvwKAfcKAR8LATQLATcLAS4LAfoE/wAAgwAAASwFATcLAToLATALAfkKARILAgsLBA4LAw8LAQ4LAQ0LAw4LAQYLAgkLAQ4LARMLAg4LAQ0LAQ4LARMLAQ4LAgULAQ4LAgYLAQ0LAQULARQLAfgKAQQLASwLAzoLATYLAS4LAiwLASALATALATsCFwAAATsCASwFASoLASALATULAjQLATILAR8LAfYKAfcKAvsKAQMLAgsLAQ4LARMLAhILAhMLAg4LAQ8LAg4LAQsLAQQLAQ0LAQkLAQsLAw0LAgYLAQsLAQ4LAQkLAQULAQQLAf0KAfwKAfgKAfcKARULATMLATcLATULASsF/wAAgwAAAfoKATwLATcLASsLAfcKAQsLAQALAQkLAQULAg4LAw8LARMLAw8LARILAg4LAwQLAQsLCA4LAQQLAQYLAQ0LAQULARQLAfcKARgLATALATkLATYLATgLATILAiwLAiALASAIHAAAASoFASwLATELATQLATMLATQLASsLAvcKARILAQwLAQ8LAQ4LAhILAQ4LAhILAg4LAQYLBQ4LAgQLAQYLAQ4LARMLAg4LAQYLAgQLAQYLAgQLAQMLA/wKAfcKATALATcLATsLAfoK/wAAgwAAASwLATcLATgLASoLAfcKAQ4LAQALAgkLAgsLAQ4LAxMLAQ4LAgsLAw4LAwkLAQsLBQ4LAg8LAQ4LAgkLARMLAQQLAfgKASoLATYLATgLATULATcLAS4LAyALASAIASACHwAAASwIATILAjMLATcLATALAR8LAfkKARYLARcLAhILAgsLAQ4LAgsLAQkLAgQLBA4LAQYLAQQLAQULAQ4LARMLAQ4LAQ0LAgULAQQLAw4LAQULAQQLAv4KAfcKASwLATkLATgLAS4L/wAAgwAAAjYLATULARgLAfcKAQULAQ0LAQ4LAQ8LAgsLAg4LAhMLAQ4LAgsLAQ8LAg4LAQ0LBA4LAQYLAg4LBBILARYLARcLAQALARgLAS4LATkLATULATcLATMLASwLAioLASALASAFIgAAAS0CATMIATULATMLATcLATgLASsLAQ4LAQoLARgLAQ8LAQsLAQ4LAwULAwkLBA4LARILBQ4LAQQLAQULAg0LAQYLAQQLAQkLAQQLAQYLAQkLAQ4LAfcKASsLATkLATgLATALAesB/wAAgQAAAfMEATILAToLATILAQULAfsKAQMLAQQLAQkLAQsLAQ4LAQ8LARILARMLAQ4LARMLAQ8LAQ4LAg8LAg4LBAQLAQYLAQULAQ4LAQsLARMLAQ4LAQ8LARcLAQ8LAfkKAR8LATILATkLATULATcLATILASALASoLASALASAIASACJQAAATkCATgFATcLATYLAToLATALAR8LAfcKAQsLARILAQ0LAQQLAQsLAwkLAQQLAQ0LAQ4LAhMLAQ8LAxILBg4LAgkLAQQLAQMLAQcLAQsLAQ4LAfcKAR8LATgLATsLAS4LAfMH/wAAgQAAARoIATILAToLATALAfcKAQcLAgMLAQsLAQkLAQ8LAQ4LARMLARILAQ4LARMLAhILAQsLAQ4LAgULAgQLBAELAf4KAQsLARILAQ8LARcLAQcLARULASwLAjgLAjcLATALASALASoLASALASACKQAAATsCATYFATYLATgLATYLASsLARQLAfcKAgYLAQQLAf4KAQALAgQLAQsLAQ4LAQ8LAQ4LARMLAg4LARILBRMLBA8LAgsLAQMLAQQLAfgKARgLATMLAToLATILARoF/wAAgQAAAS4IATYLAToLASwLAfcKAQkLAgMLAQQLAQYLAQ4LAQwLBA8LBBMLAg4LAwQLAf0KAfwKAf0KAQELAQQLAg4LAfkKAR8LATILAToLATYLATcLATYLAS4LASoLASALASAFLgAAATQFAjcLATILASoLAfgKAfcKAg0LAQkLAgQLAgkLAgsLAQ4LAhILARMLARILBBYLBBILAQsLAQwLAQcLAf8KAfkKAfcKATALATkLATQLASwI/wAAgAAAAeEBARoLATsLATcLASoLAfcKAQkLAQALAQMLAQQLAQsLAgkLAQ4LAQsLAhILARYLAxMLAg4LAwQLAf0KAfgKAf0KAQELAQ0LAfcKARMLASwLAjgLATYLATgLATILAiALASAIASAFMQAAATMFAjgLATALAR8LAfkKAQALARQLARMLAgYLAg4LAQsLAQ4LARILAhYLAxILAxYLARILBAwLAQkLAQALAf8KAfcKASwLATQLATkLAfoK/wAAgAAAAfQBAS4LAjgLAR8LAfcKARILAwsLAQcLAQQLAQsLAQ4LAxILARYLARULARILAQ8LAQkLAQ0LAgQLAQELAv0KAf4KAfgKAfcKAR8LATILATkLATYLATcLATULAS4LASoLASALASAFNAAAATECATYIATkLATcLAS4LAR8LAQALAQcLAhMLAg8LAQsLAhILAhYLARILBBYLAhILAQwLAQ8LAhILAQ8LAQ4LAQsLAfcKASsLATQLATcLASoLAesB/wAAfwAAATgCATcLATgLATkLAR8LARILARgLARYLBxILBBYLARILAQ8LAQ4LAQsLAQQLAQkLAQQLAQULAQYLAfcKARULASwLAjgLATULATgLATILASALARoLASAIASwCNwAAATICATcFATkLATYLAS4LAR8LAQ8LAQoLAhgLARcLAhYLARILARULBRILBAsLARILAhMLAhILAfcKAR8LATgLATQLATAL/wAAgQAAATsLAToLATcLARgLAfkKARYLAxgLBRYLAhILAhMLARILAQ4LAgsLAQkLAQsLARMLAQQLAfgKASoLATMLATkLAjcLATULAS4LAioLASAFOwAAATECATUFATkLATgLATALASoLARcLAQcLARYLAhgLARMLAg4LAQQLAgkLAQYLAwMLAgsLAQwLAxILAfkKAR8LATULATgLATALAfME/wAAfwAAASsFAjoLATsLATALASsLAR8LARcLAQwLARILBBgLARYLARILARMLAg4LAQkLAgQLAQULAQ8LAQwLAfcKARgLAS4LAToLATgLATcLATgLATILASALASoLASAIPwAAATACATUFATkLATcLATILASsLAR8LAQsLAf8KAQcLAQsLAQ4LAQQLAQMLAf4KAvsKAfwKBAMLAQcLAQMLAQcLAf8KARcLATMLATkLATILAfoH/wAAfwAAAfMHATALATwLAzoLATcLATALASwLASoLAhgLAhYLAhgLARcLARMLAQ4LAQULAQQLAg4LAfgKAQ4LASsLATYLAToLATcLATgLATMLASwLAiALASwCQwAAATYFAjgLATMLAS4LASoLARgLA/cKAfgKAQALAQQLAQYLAQULAf4KAvwKAvgKAfcKAfgKAvwKATALATsLATcLATAI/wAAgAAAAfoHATMLATULATMLAjULAzgLATMLATALASsLAR8LARgLARMLAfwKAQALAQ0LARQLARULAfwKAfgKAR8LATILATkLAjgLATYLAS4LAiALASAFRwAAATYIATcLATgLATcLATILASwLASoLARoLARULBfcKBvgKAQYLAfkKAS4LAjsLASwL/wAAgQAAAS4FAjMLATALAS8LATELATMLATULATkLAToLAjsLATYLATALASwLASoLARgLARMLAfgKAR8LAS4LAjgLAjULATALAiALASAIAS4CSQAAATMCATECATICATgFATgIATkIATcIATILAS4LASsLASoLAR8LARULAfgKAfcKBPYKAfcKAfYKASoLAToLATwLASoLAesB/wAAgQAAAjECASACASoFASAIAS8IATALATILATYLATgLAToLATsLAjwLATsLATcLATALASwLATYLATkLAjQLATELASwLARkLASALASAFUgAAAToCAjwCATkIATULATMLATALAS4LASwLASsLASoLAx8LASsLAjgLAS4LAfQB/wAAhwAAARoCASwFATMFATILAjoLATcLATgLATcLAzkLATcLATULATMLASwLASoLASALASAFWgAAATkCATkFATwFATkIATkLAjoLATkLATgLAjULATALASAC/wAAjAAAATECATUFATsFAToFATkLATcLATULATQLAS8LASALARkLASAIASACYQAAAToCATcFAToFATcIAToLASALAe8B/wAAkgAAATsCATEFASAFAiAI/wAAPQAA"};
    let survivorSheet = null, survivorColors = "";
    function survivorTexture(L) {
      const colors = [null,L.skin,L.hair,L.band,L.band,L.baseShirt?null:L.shirt,L.basePants?null:L.pants,L.baseShoes?null:L.boots];
      const key = JSON.stringify(colors)+!!L.hat+L.hairStage;
      if (survivorSheet && survivorColors === key) return survivorSheet;
      const defaults = [null,"#dda98b","#594137","#a54f45","#a54f45","#56565a","#564337","#614530"];
      function rgb(value) {
        return value[0]==="#" ? [1,3,5].map(i=>parseInt(value.slice(i,i+2),16)) : value.match(/\d+/g).map(Number);
      }
      const delta = colors.map((color,k)=>{
        if(!color || color===defaults[k]) return [0,0,0];
        const ref=rgb(defaults[k]);return rgb(color).map((n,j)=>n-ref[j]);
      });
      const sheet=document.createElement("canvas"); sheet.width=survivorArt.w;sheet.height=survivorArt.h;
      const ctx=sheet.getContext("2d"),data=ctx.createImageData(sheet.width,sheet.height);
      const runs=atob(survivorArt.r), pixels=data.data;
      let pos=0;
      for(let i=0;i<runs.length;i+=3){
        const count=runs.charCodeAt(i), code=runs.charCodeAt(i+1)+256*runs.charCodeAt(i+2)-1;
        if(code<0){pos+=4*count;continue;}
        const p=(code%96)*3,mat=Math.floor(code/96)%8;
        let alpha=[48,110,174,255][Math.floor(code/(96*8))];
        let col=survivorArt.p.slice(p,p+3).map((n,j)=>n+delta[mat][j]);
        if(mat===2 && L.hairStage===0)col=rgb("#cfa18a").map(n=>n*(.70+survivorArt.p[p]/300));
        for(let k=0;k<count;k++){pixels[pos++]=col[0];pixels[pos++]=col[1];pixels[pos++]=col[2];pixels[pos++]=alpha;}
      }
      ctx.putImageData(data,0,0);survivorColors=key;survivorSheet=sheet;return sheet;
    }
let richSheet=null, richColors="";
    function survivorTextureRich(L) {
      const colors = [null,L.skin,L.hair,L.band,L.band,L.baseShirt?null:L.shirt,L.basePants?null:L.pants,L.baseShoes?null:L.boots];
      const strength=1; const key = JSON.stringify(colors)+!!L.hat+L.hairStage+":"+strength;
      if (richSheet && richColors === key) return richSheet;
      const defaults = [null,"#dda98b","#594137","#a54f45","#a54f45","#56565a","#564337","#614530"];
      function rgb(value) {
        return value[0]==="#" ? [1,3,5].map(i=>parseInt(value.slice(i,i+2),16)) : value.match(/\d+/g).map(Number);
      }
      const delta = colors.map((color,k)=>{
        if(!color || color===defaults[k]) return [0,0,0];
        const ref=rgb(defaults[k]);return rgb(color).map((n,j)=>n-ref[j]);
      });
      const sheet=document.createElement("canvas"); sheet.width=survivorArt.w;sheet.height=survivorArt.h;
      const ctx=sheet.getContext("2d"),data=ctx.createImageData(sheet.width,sheet.height);
      const runs=atob(survivorArt.r), pixels=data.data;
      let pos=0;
      for(let i=0;i<runs.length;i+=3){
        const count=runs.charCodeAt(i), code=runs.charCodeAt(i+1)+256*runs.charCodeAt(i+2)-1;
        if(code<0){pos+=4*count;continue;}
        const p=(code%96)*3,mat=Math.floor(code/96)%8;
        let alpha=[48,110,174,255][Math.floor(code/(96*8))];
        let col=survivorArt.p.slice(p,p+3).map((n,j)=>n+delta[mat][j]);
        if(mat===2 && L.hairStage===0)col=rgb("#cfa18a").map(n=>n*(.70+survivorArt.p[p]/300));
        for(let k=0;k<count;k++){
          const x=(pos/4)%sheet.width,y=Math.floor(pos/4/sheet.width);
          const lum=.2126*col[0]+.7152*col[1]+.0722*col[2];
          const part=Object.entries(survivorArt.parts).find(([name,r])=>x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3]);
          let tone=0, warmth=0;
          const hash=((Math.imul(x+17,374761393)^Math.imul(y+31,668265263))>>>0)%101/100-.5;
          const gauss=(u,v,cx,cy,rx,ry)=>Math.exp(-(((u-cx)/rx)**2+((v-cy)/ry)**2));
          if(part){const [name,r]=part,u=(x-r[0])/r[2],v=(y-r[1])/r[3];
            if(mat===1){
              if(name==='face'||name==='side'){
                tone+=5*gauss(u,v,.43,.48,.22,.19)-4*gauss(u,v,.55,.78,.28,.13);
                warmth+=4*gauss(u,v,.45,.60,.25,.12);
              }else if(name==='forearm')tone+=6*gauss(u,v,.40,.48,.20,.32)-4*gauss(u,v,.76,.55,.16,.36);
              tone+=hash*1.5;
            }else if(mat===2){tone+=(Math.sin(u*83+v*19)*1.8+hash*2)*(lum>65?1:.4);}
            else if(mat===3||mat===4){tone+=Math.sin(v*70+u*5)*1.6+hash*2; warmth+=2;}
            else if(mat===5||mat===6||mat===7){
              const folds=Math.sin(u*18+v*8+Math.sin(v*9))*2.2;
              tone+=folds+hash*3+(lum-110)*.07; if(mat===5){tone+=Math.sin(x*2.7)*1.5+Math.sin(y*2.9)*1.3; warmth+=3; if(name==='vest'||name==='rear')tone+=7*gauss(u,v,.35,.42,.18,.38)-6*gauss(u,v,.78,.62,.14,.32);}
              if(name==='vest'||name==='rear')tone+=5*gauss(u,v,.42,.25,.3,.2)-5*gauss(u,v,.55,.84,.32,.14);
              warmth+=mat===7?3:1;
            }
          }
          for(let j=0;j<3;j++)pixels[pos++]=col[j]+strength*(tone+warmth*[1,.25,-.6][j]);
          pixels[pos++]=alpha;
        }
      }
      ctx.putImageData(data,0,0);richColors=key;richSheet=sheet;return sheet;
    }

let hdCache=null;
function survivorTextureHD(L){
 const cache=hdCache||(hdCache=window.__merBoundedCache(16*1024*1024,4));
 const key=JSON.stringify([null,L.skin,L.hair,L.band,L.band,L.baseShirt?null:L.shirt,L.basePants?null:L.pants,L.baseShoes?null:L.boots])+!!L.hat+L.hairStage+":1";
 const cached=cache.get(key);if(cached)return cached;
 const base=survivorTextureRich(L);
 const scale=4, out=document.createElement('canvas');out.width=base.width*scale;out.height=base.height*scale;
 const ctx=out.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 // Resample each region independently to prevent bleeding between atlas pieces.
 for(const [name,r] of Object.entries(survivorArt.parts)){
  const [x,y,w,h]=r;ctx.drawImage(base,x,y,w,h,x*scale,y*scale,w*scale,h*scale);
 }
 const im=ctx.getImageData(0,0,out.width,out.height),d=im.data,W=out.width;
 const strength=1;
 for(const [name,r] of Object.entries(survivorArt.parts)){
  const [x,y,w,h]=r.map(n=>n*scale);const cloth=name==='vest'||name==='rear';
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
   const k=((y+j)*W+x+i)*4;if(d[k+3]<230)continue;
   const R=d[k],G=d[k+1],B=d[k+2],lum=.2126*R+.7152*G+.0722*B;
   const u=i/w,v=j/h;const hash=((Math.imul(i+11,374761393)^Math.imul(j+13,668265263))>>>0)%997/997-.5;
   const skin=R>G*1.12&&G>B*1.08&&R>125;
   const fabric=cloth&&!skin;
   const weave=fabric?1.8*Math.sin(i*1.7)+1.4*Math.sin(j*2.1):0;
   const folds=fabric?3.5*Math.sin(u*19+v*7+Math.sin(v*9)) * Math.sin(Math.PI*v):0;
   const light=2.8*Math.exp(-((u-.35)**2/.08+(v-.35)**2/.12))-2.5*Math.exp(-((u-.82)**2/.04+(v-.72)**2/.2));
   const tone=strength*(weave+folds+light+hash*(skin?1.1:2.5));
   d[k]=R+tone;d[k+1]=G+tone*.94;d[k+2]=B+tone*.88;
  }
 }
 // Edge-limited luminance refinement, on cached face and hand pixels only.
 // Never change alpha, silhouette, geometry, hue or transparent edges.
 const src=new Uint8ClampedArray(d);
 for(const name of ['face','side','back','forearm']){
  const [x,y,w,h]=survivorArt.parts[name].slice(0,4).map(n=>n*scale);
  const stride=W*4, radius=2;
  const lum=k=>.2126*src[k]+.7152*src[k+1]+.0722*src[k+2];
  for(let j=radius;j<h-radius;j++)for(let i=radius;i<w-radius;i++){
   const k=((y+j)*W+x+i)*4;
   if(src[k+3]<250)continue;
   const neighbors=[k-8,k+8,k-2*stride,k+2*stride];
   if(neighbors.some(p=>src[p+3]<250))continue;
   const l=lum(k),avg=neighbors.reduce((sum,p)=>sum+lum(p),0)/4;
   // Small correction without bright halos or heavy dark outlines.
   const delta=Math.max(-7,Math.min(7,(l-avg)*.32));
   if(Math.abs(l-avg)<2.2||l<30||l>235)continue;
   for(let q=0;q<3;q++)d[k+q]=src[k+q]+delta;
  }
 }
 for(let k=3;k<d.length;k+=4)if(d[k]!==src[k])throw Error('Texture alpha altered');
 ctx.putImageData(im,0,0);return cache.put(key,out,out.width*out.height*4);
}

    // Place la pièce entre ses deux attaches. La largeur reste stable à la flexion.
    window.__merAtlasStats=()=>hdCache?.stats()||{entries:0,estimatedBytes:0,hits:0,misses:0,evictions:0};
    if(new URLSearchParams(location.search).get("test")==="1")window.__merAtlasProbe=()=>{
      const L=rigLook(),A={...L,hair:"#594137"},B={...L,hair:"#804329"};
      const start=performance.now(),a=survivorTextureHD(A),b=survivorTextureHD(B),again=survivorTextureHD(A);
      return {sameCanvas:a===again,distinct:a!==b,elapsedMs:performance.now()-start,stats:window.__merAtlasStats()};
    };
    function survivorPiece(c,sheet,name,x1,y1,x2,y2,breadth,mirror=1) {
      const [sx,sy,w,h,ax,ay,bx,by]=survivorArt.parts[name];
      const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),out=Math.hypot(x2-x1,y2-y1);
      if(out<.001)return;
      c.save();c.translate(x1,y1);c.rotate(Math.atan2(y2-y1,x2-x1));
      c.scale(out/len,breadth*mirror);c.rotate(-Math.atan2(dy,dx));
      const ratio=sheet.width/survivorArt.w; c.drawImage(sheet,sx*ratio,sy*ratio,w*ratio,h*ratio,-ax,-ay,w,h);c.restore();
    }
const trackerKeys=[
 [0,0,-.26,-.42], [.70,.15,-.20,-.45],[-.18,.42,-.06,-.18],[-.64,.30,.13,.05],
 [.02,0,.29,.26],[.66,-.18,.24,.32],[-.20,-.38,.08,.24],[-.60,-.28,-.13,-.08]
];
function trackerPose(p,j){const n=trackerKeys.length,v=((p%1)+1)%1*n,i=Math.floor(v),u=v-i;
 const at=d=>trackerKeys[(i+d+n)%n][j],A=at(-1),B=at(0),C=at(1),D=at(2);
 return B+.5*u*((C-A)+u*((2*A-5*B+4*C-D)+u*(3*B-3*C+D-A)));}
    // Trace actual resolved limb joints only during isolated inspection.
    let merMotionTrace=null;
    function merMotionSegment(ctx,part,x0,y0,x1,y1){
      if(!merMotionTrace || ![x0,y0,x1,y1].every(Number.isFinite))return;
      const m=ctx.getTransform(),point=(x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f];
      merMotionTrace.push({part,a:point(x0,y0),b:point(x1,y1)});
    }
    function openMotionLab(){
      if(document.getElementById("motionLab"))return;
      const root=document.createElement("section");root.id="motionLab";
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#142b36;color:#fff4df;overflow:auto;padding:16px;padding-bottom:max(24px,env(safe-area-inset-bottom));box-sizing:border-box;font:15px system-ui";
      const add=(tag,txt,parent=root)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;parent.append(e);return e;};
      add("h2","Atelier d’animation");
      add("p","Personnage natif · inspection de la marche et des segments réellement dessinés · aucun changement dans la partie.");
      const row=add("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center";
      const button=(name,action)=>{const b=add("button",name,row);b.type="button";b.style.minHeight="44px";b.onclick=action;return b;};
      const select=(name,opts)=>{const s=add("select","",row);s.setAttribute("aria-label",name);s.style.minHeight="44px";for(const [v,label] of opts){const o=add("option",label,s);o.value=v;}return s;};
      const facing=select("Orientation",[["0","Face"],[String(Math.PI/2),"Profil droit"],[String(Math.PI),"Dos"],[String(3*Math.PI/2),"Profil gauche"]]);facing.value=String(Math.PI/2);
      const mode=select("Mouvement",[["walk","Marche"],["idle","Repos"]]);
      const speed=select("Vitesse",[["0.25","×0,25"],["0.5","×0,5"],["1","×1"],["1.5","×1,5"]]);speed.value="0.5";
      const controls=add("div");controls.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0";
      function slider(name,min,max,value,step){const l=add("label",name,controls),s=add("input","",l);s.type="range";s.min=min;s.max=max;s.step=step;s.value=value;s.setAttribute("aria-label",name);s.style.cssText="display:block;width:100%";return s;}
      const frame=slider("Image du cycle",0,59,0,1),zoom=slider("Zoom",3,12,7,.5),weight=slider("Amplitude",0,100,100,5);
      const grid=add("div");grid.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:950px;margin:auto";
      const cvs=[];
      for(const name of ["Rendu natif","Segments du modèle"]){const box=add("div","",grid);add("strong",name,box);const cv=add("canvas","",box);cv.width=480;cv.height=520;cv.style.cssText="width:100%;display:block;background:#d9cdb6;border-radius:8px";cvs.push(cv);}
      const status=add("p");status.setAttribute("aria-live","polite");
      const note=add("p","Les points indiquent les articulations calculées des bras et des jambes, sans squelette complet du tronc. L’amplitude est expérimentale et ne modifie pas la marche en jeu.");
      let raf=0,playing=false,previous=0,position=0,showWeapon=true;
      const base=rigLook(),look={...base,rings:[...(base.rings||[])]};
      function render(){
        if(!root.isConnected)return;delete status.dataset.ready;
        const a=cvs[0].getContext("2d"),b=cvs[1].getContext("2d"),walking=mode.value==="walk",phase=merCycle(Number(frame.value),60),k=Number(zoom.value)/RIG_K;
        for(const c of [a,b]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,480,520);}
        const old=merMotionTrace,oldTime=gameTime,segments=[];merMotionTrace=segments;gameTime=phase/6;
        try{
          a.save();try{drawRigHero(a,240,470,Number(facing.value),walking?phase:0,walking,k,look,{noWeapon:!showWeapon},walking?Number(weight.value)/100:0);}finally{a.restore();}
          b.drawImage(cvs[0],0,0);b.fillStyle="rgba(20,43,54,.40)";b.fillRect(0,0,480,520);b.lineWidth=2.5;b.lineCap="round";
          for(const s of segments){b.strokeStyle="#ffe28b";b.beginPath();b.moveTo(...s.a);b.lineTo(...s.b);b.stroke();for(const p of [s.a,s.b]){b.beginPath();b.arc(p[0],p[1],3.2,0,Math.PI*2);b.fillStyle="#46e7d5";b.fill();}}
          status.textContent="Image "+(Number(frame.value)+1)+"/60 · "+segments.length+" segments natifs";status.dataset.ready="1";status.dataset.segments=String(segments.length);
        }catch(e){status.textContent="Erreur de rendu : "+e.message;console.error("Motion lab:",e);stop();}
        finally{merMotionTrace=old;gameTime=oldTime;}
      }
      function tick(now){if(!playing||!root.isConnected)return;if(previous)position=(position+Math.min(100,now-previous)*.06*Number(speed.value))%60;previous=now;frame.value=Math.floor(position);render();if(playing)raf=requestAnimationFrame(tick);}
      function stop(){playing=false;cancelAnimationFrame(raf);raf=0;previous=0;if(play)play.textContent="Lire";}
      const play=button("Lire",()=>{if(playing){stop();return;}playing=true;position=Number(frame.value);previous=0;play.textContent="Pause";raf=requestAnimationFrame(tick);});
      const step=n=>{stop();frame.value=(Number(frame.value)+n+60)%60;render();};
      button("Image −1",()=>step(-1));button("Image +1",()=>step(1));
      button("Arme",()=>{showWeapon=!showWeapon;render();});
      button("Fermer",()=>{stop();root.remove();});
      frame.oninput=()=>{stop();render();};zoom.oninput=weight.oninput=facing.onchange=mode.onchange=render;
      document.body.append(root);render();
    }

window.openMotionLab=openMotionLab;
function openEquipmentStudio(){
      if(document.getElementById("equipmentStudio"))return;
      const root=document.createElement("div");root.id="equipmentStudio";
      root.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#18242b;color:#f5eee0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;overflow:auto;font:14px system-ui";
      const title=document.createElement("h2");title.textContent="Atelier du personnage";root.append(title);
      const canvas=document.createElement("canvas");canvas.width=1280;canvas.height=1200;canvas.style.cssText="width:min(100%,560px);height:auto;background:#d9cdb6;border-radius:12px";root.append(canvas);
      const g=canvas.getContext("2d");let angle=Math.PI/2,walk=false,raf=0;const look={...rigLook(),rings:[...rigLook().rings]};
      function row(){const el=document.createElement("div");el.style.cssText="display:flex;flex-wrap:wrap;justify-content:center;gap:6px";root.append(el);return el;}
      function button(parent,label,fn){const b=document.createElement("button");b.textContent=label;b.style.cssText="padding:10px 12px;border:1px solid #8b9696;border-radius:8px;background:#344850;color:white;min-height:44px";b.onclick=fn;parent.append(b);return b;}
      const views=row();["Face","Profil droit","Dos","Profil gauche"].forEach((label,i)=>button(views,label,()=>angle=[Math.PI/2,0,-Math.PI/2,Math.PI][i]));
      const modes=row();button(modes,"Repos",()=>walk=false);button(modes,"Marche",()=>walk=true);
      const hairRow=row();
      const hairButton=button(hairRow,"Cheveux : "+look.hairStage,()=>{look.hairStage=(look.hairStage+1)%5;hairButton.textContent="Cheveux : "+look.hairStage;});
      const beardButton=button(hairRow,"Barbe : "+look.beard,()=>{look.beard=(look.beard+1)%5;beardButton.textContent="Barbe : "+look.beard;});
      const hairColors=["#594137","#332820","#a97a40","#8e4b30","#9b9792"];
      let hairColorIndex=0;
      button(hairRow,"Couleur suivante",()=>{hairColorIndex=(hairColorIndex+1)%hairColors.length;look.hair=hairColors[hairColorIndex];});
      const gear=row();button(gear,"Cape",()=>look.cape=!look.cape);button(gear,"Bandana",()=>{look.hat=null;look.band=look.band?null:"#80343f";});button(gear,"Chapeau",()=>look.hat=look.hat?null:"mariner");
      button(gear,"Tenue de départ",()=>{look.baseShirt=look.basePants=look.baseShoes=true;look.shirt="#77776c";look.pants="#71604b";look.boots="#795238";});
      button(gear,"Tenue sombre",()=>{look.baseShirt=look.basePants=look.baseShoes=false;look.shirt="#384650";look.shirtShade="#26323b";look.pants="#41464b";look.boots="#392d26";});
      let weapon=true;button(gear,"Arme équipée : afficher/masquer",()=>weapon=!weapon);
      const close=()=>{cancelAnimationFrame(raf);root.remove();};button(row(),"Fermer",close);
      const note=document.createElement("p");note.textContent="Aperçu isolé • aucun changement à la sauvegarde • arme actuellement équipée";root.append(note);
      document.body.append(root);
      function frame(now){if(!root.isConnected)return;g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.clearRect(0,0,640,600);try{const scale=7/RIG_K;drawRigHero(g,320,520,angle,walk?now*.006:0,walk,scale,look,{noWeapon:!weapon},walk?1:0);}catch(e){g.fillStyle="#852e2e";g.font="18px sans-serif";g.fillText(String(e).slice(0,65),12,40);return;}raf=requestAnimationFrame(frame);}
      raf=requestAnimationFrame(frame);
    }
    window.openEquipmentStudio=openEquipmentStudio;
    window.__merArtHeroReference=(c,look,angle=0,phase=0,walking=false,garment=null)=>drawRigHero(c,512,840,angle,phase,walking,7/RIG_K,look,{noWeapon:true,previewGarment:garment},walking?1:0);
    // Canonical visual choices from the existing equipment registry; copies only.
    window.__merArtEquipmentChoices=()=>Object.entries(MAGIC_GEAR).filter(([,v])=>["amulet","ring"].includes(v.slot)).map(([id,v])=>({id,name:v.name,slot:v.slot,color:v.color}));
    function installEquipmentStudio(){
      if(!new URLSearchParams(location.search).has("studio"))return;
      const b=document.createElement("button");b.textContent="Atelier";b.style.cssText="position:fixed;right:10px;bottom:110px;z-index:99999;padding:12px;background:#344850;color:white;border:1px solid #bca77d;border-radius:8px";b.onclick=openEquipmentStudio;document.body.append(b);
    }
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",installEquipmentStudio,{once:true});else installEquipmentStudio();
    function drawAtlasGroom(c,sheet,view,L){
  const [sx,sy,w,h,ax,ay,bx,by]=survivorArt.parts[view];
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),out=Math.hypot(.15,-9);
  c.save();c.translate(0,-23);c.rotate(Math.atan2(-9,.15));c.scale(out/len,.132);c.rotate(-Math.atan2(dy,dx));c.translate(-ax,-ay);
  const hs=Math.max(0,Math.min(4,Number(L.hairStage)||0)),bs=Math.max(0,Math.min(4,Number(L.beard)||0));
  const hair=L.hair||'#594137';
  function tone(f){const a=/^#[0-9a-f]{6}$/i.test(hair)?hair:'#594137';return 'rgb('+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round((parseInt(a.slice(i,i+2),16)-({1:13,3:16,5:20}[i]))*f)))).join(',')+')';}
  const grad=c.createLinearGradient(0,12,w,64);grad.addColorStop(0,tone(1.15));grad.addColorStop(.52,tone(1));grad.addColorStop(1,tone(.79));
  function form(d,fill=grad,edge=tone(.55),lw=.9){const p=new Path2D(d);c.fillStyle=fill;c.fill(p);if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke(p);}return p;}
  function line(d,col,lw=1){c.strokeStyle=col;c.lineWidth=lw;c.stroke(new Path2D(d));}
  c.lineJoin=c.lineCap='round';
  const r=sheet.width/survivorArt.w;
  function original(){c.drawImage(sheet,sx*r,sy*r,w*r,h*r,0,0,w,h);}
  if(hs<3)original();else{
    const e=hs===4?8:0;
    const paths={
      face:'M 1 32 C -2 23 0 15 6 13 Q 5 5 14 5 Q 19 -2 27 2 Q 35 -2 40 6 Q 48 4 49 14 C 54 18 53 27 51 32 C 52 42 48 48 55 '+(55+e)+' Q 49 '+(62+e)+' 43 '+(55+e)+' Q 42 '+(65+e)+' 34 '+(61+e)+' Q 26 '+(64+e)+' 18 '+(61+e)+' Q 9 '+(65+e)+' 9 '+(55+e)+' Q 3 '+(62+e)+' -3 '+(55+e)+' C 3 48 0 42 1 32 Z',
      side:'M 4 35 C -1 28 1 17 6 14 Q 7 6 16 6 Q 19 -1 29 2 Q 39 -2 43 5 Q 52 4 53 14 Q 54 19 47 21 L 34 29 C 25 36 25 47 24 '+(57+e)+' Q 18 '+(64+e)+' 15 '+(56+e)+' Q 10 '+(63+e)+' 3 '+(57+e)+' Q -1 '+(57+e)+' -3 '+(55+e)+' C 5 47 3 42 4 35 Z',
      back:'M 1 32 C -2 23 0 15 6 13 Q 5 5 14 5 Q 19 -2 27 2 Q 35 -2 40 6 Q 48 4 49 14 C 54 18 53 27 51 32 C 52 42 48 48 55 '+(55+e)+' Q 49 '+(62+e)+' 43 '+(55+e)+' Q 42 '+(65+e)+' 34 '+(61+e)+' Q 29 '+(68+e)+' 26 '+(64+e)+' Q 19 '+(68+e)+' 18 '+(61+e)+' Q 9 '+(65+e)+' 9 '+(55+e)+' Q 3 '+(62+e)+' -3 '+(55+e)+' C 3 48 0 42 1 32 Z'};
    if(view==='back')original();
    const hairPath=form(paths[view]);
    c.save();c.clip(hairPath);
    // Individual S-curved locks with staggered tips, softer edges and varying flow.
    const n=view==='side'?5:7;
    for(let k=0;k<n;k++){
      const x=3+k*(view==='side'?5.0:7.7),v=(k%3)-1,dir=k%2?1:-1;
      const end=54+e+v*2.7,mid=x+dir*3,start=x+4+v*1.6;
      const d='M '+start+' 3 C '+(x-7)+' 12 '+(x-4)+' 23 '+(mid+1)+' 30 C '+(mid+7)+' 39 '+(x-5)+' 47 '+(x-2)+' '+(end-6)+' Q '+(x-4)+' '+(end-1)+' '+(x-7)+' '+(end-2)+' Q '+(x-4)+' '+(end+3)+' '+(x+2)+' '+(end+1)+' C '+(x+11)+' '+(end-8)+' '+(mid+1)+' 47 '+(mid+7)+' 36 C '+(mid+12)+' 24 '+(x+3)+' 16 '+start+' 3 Z';
      const lg=c.createLinearGradient(x-5,24,x+9,27);
      lg.addColorStop(0,tone(.73));lg.addColorStop(.29,tone(1.02));lg.addColorStop(.48,tone(1.21));lg.addColorStop(.75,tone(.99));lg.addColorStop(1,tone(.79));
      form(d,lg,tone(.82),.34);
      line('M '+(start-1)+' 8 C '+(x-5)+' 16 '+(x+1)+' 25 '+(mid+3)+' 32',tone(1.25),.57);
      line('M '+(mid+3)+' 34 Q '+(mid+6)+' 40 '+(x+2)+' 46 Q '+(x-1)+' '+(end-4)+' '+(x+1)+' '+(end-2),tone(1.12),.47);
    }
    c.restore();
    if(view!=='back'){
      c.save();
      const clip=view==='face'?'M 12 17 Q 18 14 22 17 Q 26 19 30 16 Q 35 14 40 17 L 42 28 Q 47 27 50 32 Q 53 42 43 43 L 42 48 Q 38 55 35 56 L 35 67 L 13 67 L 13 56 Q 9 50 8 44 Q 0 44 0 35 Q 0 29 8 29 L 11 23 Z':'M 28 17 Q 34 14 40 17 Q 45 14 48 19 L 50 28 L 57 40 L 55 44 L 51 45 L 51 58 L 32 59 L 30 70 L 8 58 L 15 46 L 19 42 Q 15 38 18 32 Q 20 29 25 31 L 28 25 Z';
      c.clip(new Path2D(clip));original();c.restore();
    }
  }
  // Crown locks follow the actual hairline of the original atlas, in all growth stages.
  const crown=view==='side'?[
    ['M 7 28 Q 0 17 12 11 Q 8 19 14 29 Q 11 34 8 34 Z','M 8 26 Q 4 18 11 13',8,14],
    ['M 12 23 C 7 12 16 4 24 5 Q 16 12 19 22 Q 16 26 12 23 Z','M 13 19 Q 12 10 21 7',15,8],
    ['M 20 17 C 17 7 25 0 33 4 Q 26 10 29 18 Q 24 21 20 17 Z','M 22 15 Q 21 7 30 5',24,5],
    ['M 29 15 C 27 5 38 1 43 7 Q 35 9 38 17 Q 34 19 29 15 Z','M 31 13 Q 31 6 39 7',34,5],
    ['M 38 16 Q 41 5 48 9 Q 55 14 49 19 Q 43 15 38 16 Z','M 43 13 Q 48 10 50 15',45,10]
  ]:[
    ['M 3 28 Q 0 16 10 13 Q 7 20 13 29 Q 8 32 3 28 Z','M 6 25 Q 3 19 9 15',7,16],
    ['M 9 21 C 4 12 13 5 20 6 Q 13 11 17 20 Q 13 24 9 21 Z','M 11 19 Q 9 11 17 8',13,8],
    ['M 17 17 C 13 8 22 0 28 4 Q 22 10 25 18 Q 20 21 17 17 Z','M 19 15 Q 18 7 25 5',22,4],
    ['M 25 17 C 23 5 31 0 37 6 Q 35 12 32 18 Q 29 20 25 17 Z','M 28 15 Q 27 6 33 5',30,5],
    ['M 33 18 C 35 7 43 5 46 12 Q 42 17 40 22 Q 36 23 33 18 Z','M 36 17 Q 40 10 44 12',40,9],
    ['M 41 25 Q 45 14 49 17 Q 53 24 48 31 Q 43 29 41 25 Z','M 46 27 Q 50 22 48 19',47,17]
  ];
  if(view==='back'&&hs>0&&hs<3){
    const nape=[['M 7 28 Q 3 39 13 48 Q 20 48 18 42 Q 10 34 15 26 Z',10,35],['M 15 22 C 10 35 17 42 17 49 Q 21 55 25 49 Q 28 44 24 37 Q 20 29 24 21 Z',20,35],['M 25 21 Q 20 31 26 40 Q 31 47 26 53 Q 36 53 36 43 Q 30 34 34 21 Z',29,35],['M 35 24 Q 31 34 38 41 Q 41 47 36 49 Q 45 49 46 40 Q 40 33 45 26 Z',39,35]];
    for(const [d,x,y] of nape){const ng=c.createRadialGradient(x-1,y-4,1,x,y,13);ng.addColorStop(0,tone(1.19));ng.addColorStop(1,tone(.79));form(d,ng,tone(.73),.45);}
  }
  if(hs>0){
    c.save();
    // Do not cover the face, ear, or the neck. For the back the crown is entirely hair.
    const cap=view==='side'?'M 2 32 Q -1 16 7 10 Q 9 4 19 4 Q 25 -2 32 3 Q 42 -1 48 7 Q 57 9 53 19 Q 47 23 39 20 L 30 22 L 28 28 L 21 31 L 15 28 L 11 37 Z':'M 1 31 Q -2 19 5 13 Q 5 4 15 5 Q 21 -3 27 2 Q 35 -2 41 5 Q 50 4 50 14 Q 55 20 51 31 L 44 30 L 40 18 Q 34 16 29 18 Q 24 20 20 17 L 12 19 L 9 31 Z';
    c.clip(new Path2D(cap));
    for(const [d,hi,x,y] of crown){
      const cg=c.createRadialGradient(x-1,y+2,1,x+1,y+6,10);cg.addColorStop(0,tone(1.34));cg.addColorStop(.42,tone(1.12));cg.addColorStop(1,tone(.83));
      form(d,cg,tone(.75),.48);line(hi,tone(1.39),.72);
    }
    c.restore();
  }
  if(bs>=1&&view!=='back'){
    const b=[0,0,0,3.8,8.5][bs], st=bs===1, f=view==='face';
    const contour=f?'M 12 39 Q 14 43 18 45 Q 22 47 26 47 Q 31 47 35 45 Q 39 43 40 39 Q 42 46 36 '+(53+b*.60)+' Q 33 '+(56+b)+' 29 '+(55.8+b)+' Q 26 '+(59+b)+' 23 '+(56+b)+' Q 18 '+(57+b)+' 14 49 Q 11 43 12 39 Z':'M 25 39 Q 28 44 35 46 Q 42 48 49 43 Q 52 50 47 '+(54+b)+' Q 45 '+(57+b)+' 42 '+(56+b)+' Q 38 '+(58+b)+' 35 '+(53+b*.7)+' Q 27 48 25 39 Z';
    const p=new Path2D(contour);
    if(st){
      c.save();c.clip(p);c.fillStyle=tone(.60);c.globalAlpha=.35;
      for(let y=37;y<61;y+=1.35)for(let x=10;x<54;x+=1.6){const n=Math.sin(x*17+y*41);c.beginPath();c.ellipse(x+n*.38,y+n*.22,.35,.55,-.25,0,Math.PI*2);c.fill();}c.restore();
    }else{
      const bg=c.createLinearGradient(13,40,37,59+b);bg.addColorStop(0,tone(.93));bg.addColorStop(.4,tone(1.13));bg.addColorStop(1,tone(.67));form(contour,bg,tone(.60),.85);
      c.save();c.clip(p);
      // Overlapping, irregular curls follow the direction of growth instead of full-height parallel grooves.
      const rows=f?[
        [15,43,18,50,5,7],[20,46,22,53,5,7],[30,46,30,53,6,7],[36,43,34,50,5,7],
        [17,49,21,56+b*.42,5,6+b*.30],[24,49,25,57+b*.60,6,8+b*.30],[31,49,29,56+b*.48,5,7+b*.30],
        [22,54,24,58+b*.82,5,5+b*.32],[29,54,28,58+b*.82,5,5+b*.32]
      ]:[
        [29,43,33,49,5,7],[35,46,37,53,5,7],[42,46,43,53,6,7],[48,44,47,51,4,7],
        [33,49,36,55+b*.48,5,7+b*.28],[40,50,40,56+b*.68,6,7+b*.32],[46,50,44,56+b*.5,5,7+b*.27],
        [37,54,40,57+b*.85,5,5+b*.35],[43,54,43,57+b*.83,4,5+b*.35]
      ];
      for(let k=0;k<rows.length;k++){
        if(bs===2&&k>=7)continue;
        const [x,y,ex,ey,w,h]=rows[k],r=w*.53;
        const d='M '+(x-r)+' '+y+' C '+(x-w*.76)+' '+(y+h*.42)+' '+(ex-r)+' '+(ey-1.6)+' '+(ex-.3)+' '+ey+' Q '+(ex+r*.85)+' '+(ey-.8)+' '+(ex+r*.64)+' '+(ey-h*.42)+' C '+(ex+r*.9)+' '+(y+h*.16)+' '+(x+r)+' '+(y-.9)+' '+(x-r)+' '+y+' Z';
        const lg=c.createRadialGradient(x-.6,y+1,.4,ex,ey-h*.35,Math.max(3,h*.82));
        lg.addColorStop(0,tone(k%3===0?1.26:1.15));lg.addColorStop(.52,tone(.98));lg.addColorStop(1,tone(.69));
        form(d,lg,null);
        line('M '+(x-.55)+' '+(y+1.1)+' Q '+(x-1.4)+' '+(y+h*.42)+' '+(ex-.55)+' '+(ey-2.1),tone(1.15),.40);
      }
      c.restore();
      c.save();c.clip(new Path2D(f?'M 20 44 Q 26 42 32 44 L 30 47 Q 26 49 22 47 Z':'M 42 44 Q 48 43 51 44 L 49 48 L 43 48 Z'));original();c.restore();
      if(f){form('M 26 43 Q 22 40 18 44 Q 19 46.5 22 45 Q 24 44 26 44.8 Q 28 44 30 45 Q 33 46.5 34 44 Q 30 40 26 43 Z',grad,tone(.64),.65);line('M 20 43.8 Q 23 42.6 25 43.5',tone(1.35),.5);line('M 27 43.5 Q 30 42.6 32 43.8',tone(1.35),.5);}
      else{form('M 41 44 Q 46 40.7 51 43.5 L 50 45.3 Q 46 44.6 44 46 Q 42 46 41 44 Z',grad,tone(.64),.65);line('M 43 43.6 Q 46 42.4 49 43.5',tone(1.35),.5);}
    }
  }
  c.restore();
}
function drawRigHero(c, x, y, theta, phase, moving, scale, L = rigLook(), opts = null, gaitWeight = null) {
      const V = rigView(theta), side = V.s, front = Math.abs(V.c), back = V.c < 0;
      const width = (.78 + .22 * front) * L.width;
      const sheet = survivorTextureHD(L);
      const walking = moving && !opts?.arms;
      const upright = !moving && !opts?.cinematic && !opts?.arms;
      const swing = moving ? (walking ? Math.cos(phase) : Math.sin(phase)) : 0;
      const weight = walking ? (gaitWeight ?? 1) : 0;
      const cycleTime=phase/(2*Math.PI);
      const shift = weight * (.72 * Math.sin(phase) * front + .79 * trackerPose(cycleTime,1) * side);
      const idleLift = .09 * Math.sin(gameTime * 3.2);
      const lift = walking ? idleLift * (1 - weight) + weight * .32 * trackerPose(cycleTime,0)
        : moving ? -.46 * Math.abs(swing) : .17 * Math.sin(gameTime * 3.2);
      const cinematicInk = opts?.cinematic ? .66 : 1;
      const ink = opts?.cinematic ? "#59483c" : "#483b32", skin = L.skin === "#dda98b" ? "#e2a974" : L.skin;
      const shirt = L.baseShirt ? "#56565a" : L.shirt;
      function path(points) {
        c.beginPath();
        points.forEach(([px,py],i) => i ? c.lineTo(px,py) : c.moveTo(px,py));
      }
      function shape(points,color,border=.62) {
        if(points.length>=3){
          c.beginPath();
          for(let i=0;i<points.length;i++){
            const prev=points[(i+points.length-1)%points.length],q=points[i],next=points[(i+1)%points.length];
            const rounding=opts?.cinematic?.18:.12;
            const x0=q[0]+(prev[0]-q[0])*rounding,y0=q[1]+(prev[1]-q[1])*rounding;
            const x1=q[0]+(next[0]-q[0])*rounding,y1=q[1]+(next[1]-q[1])*rounding;
            if(i===0)c.moveTo(x0,y0);else c.lineTo(x0,y0);
            c.quadraticCurveTo(q[0],q[1],x1,y1);
          }
        }else path(points);
        c.closePath(); c.fillStyle=color; c.fill();
        if (border) { c.lineWidth=border*.69*cinematicInk; c.strokeStyle=ink; c.stroke(); }
      }
      function line(points,color,weight) {
        path(points); c.lineWidth=weight; c.strokeStyle=color; c.stroke();
      }
      function oval(px,py,rx,ry,color) {
        c.beginPath(); c.ellipse(px,py,rx,ry,0,0,Math.PI*2); c.fillStyle=color; c.fill();
      }
      const detail=1;
      function fabric(base,light,dark,x0,x1){const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,dark);g.addColorStop(.28,base);g.addColorStop(.48,light);g.addColorStop(.72,base);g.addColorStop(1,dark);return g;}
      function stitch(points){c.save();c.globalAlpha=detail*.8;c.setLineDash([.18,.24]);line(points,'#b4a084',.12);c.restore();}
