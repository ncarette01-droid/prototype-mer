      return best;
    }
    // --- dessins (vue de côté, contour sombre, comme les créatures de la mine)
    function icDrawBody(c, m) {
      const D = m.def,
        F = (v) => (m.flash > 0 ? "#fff" : v),
        E = "#1d1612",
        w = Math.sin(m.ph * 10) * (m.aggro ? 1.4 : 0.8),
        k = D.k;
      const leg = (x, y, dx, dy, col, lw = 1.6) => {
        c.strokeStyle = E;
        c.lineWidth = lw + 1;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + dx, y + dy);
        c.stroke();
        c.strokeStyle = F(col);
        c.lineWidth = lw;
        c.stroke();
      };
      const blob = (x, y, rx, ry, col, rot = 0) => {
        c.fillStyle = E;
        c.beginPath();
        c.ellipse(x, y, rx + 1, ry + 1, rot, 0, 7);
        c.fill();
        c.fillStyle = F(col);
        c.beginPath();
        c.ellipse(x, y, rx, ry, rot, 0, 7);
        c.fill();
      };
      const eye = (x, y, col = "#1a1214", r = 0.9) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      };
      if (k === "crab") {
        for (let i = 0; i < 3; i++)
          for (const sd of [-1, 1])
            leg(
              sd * (3 + i * 2),
              2,
              sd * (4 + i),
              4 + Math.sin(m.ph * 12 + i) * 1.2 * (i % 2 ? 1 : -1),
              "#2e5a94",
            );
        blob(0, -1, 8, 5, "#3a6aa8");
        c.fillStyle = "rgba(255,255,255,.25)";
        c.beginPath();
        c.ellipse(-2, -3, 4, 1.6, 0, 0, 7);
        c.fill();
        for (const sd of [-1, 1]) {
          leg(sd * 6, -2, sd * 4, -4, "#2e5a94", 2);
          blob(sd * 11, -7 + w * 0.4, 3.4, 2.4, "#4f7fc0", sd * 0.4);
        }
        eye(-2, -6, "#111");
        eye(2, -6, "#111");
        leg(-2, -4, 0, -2, "#2e5a94", 0.8);
        leg(2, -4, 0, -2, "#2e5a94", 0.8);
      } else if (k === "monitor") {
        c.strokeStyle = E;
        c.lineWidth = 4;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-6, 0);
        c.quadraticCurveTo(-14, 1 + w * 2, -22, -1 + w * 3);
        c.stroke();
        c.strokeStyle = F("#6a7a4a");
        c.lineWidth = 2.6;
        c.stroke();
        for (const [x, o] of [
          [-4, 0],
          [5, Math.PI],
        ])
          leg(x, 2, Math.sin(m.ph * 10 + o) * 2, 5, "#5a6a3a", 1.8);
        blob(0, -1, 8, 3.6, "#6a7a4a");
        blob(9, -2.6, 4.4, 2.6, "#76865a", 0.15);
        c.fillStyle = "rgba(30,40,20,.5)";
        for (const x of [-5, -1, 3]) c.fillRect(x, -3.5, 1.6, 1);
        eye(10.5, -3.4, "#f0d060", 0.8);
        if (m.aggro) {
          c.strokeStyle = "#d04a50";
          c.lineWidth = 0.6;
          c.beginPath();
          c.moveTo(13, -2);
          c.lineTo(16, -1.4 + w);
          c.stroke();
        }
      } else if (k === "fox") {
        c.strokeStyle = E;
        c.lineWidth = 5;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-6, -3);
        c.quadraticCurveTo(-13, -4 + w, -15, -9 + w);
        c.stroke();
        c.strokeStyle = F("#f4f6f8");
        c.lineWidth = 3.8;
        c.stroke();
        for (const [x, o] of [
          [-4, 0],
          [4, Math.PI],
        ])
          leg(x, 1, Math.sin(m.ph * 14 + o) * 2.4, 5, "#e2e6ea", 1.6);
        blob(0, -3, 7, 3.6, "#eef2f5");
        blob(7.5, -6, 3.6, 3, "#f4f6f8");
        for (const dx of [6, 8.6])
          iconShape(
            c,
            [
              [dx - 1.2, -8.4],
              [dx, -12],
              [dx + 1.2, -8.2],
            ],
            F("#e2e6ea"),
            E,
          );
        c.fillStyle = "#2a2a30";
        c.beginPath();
        c.arc(11, -5.6, 0.8, 0, 7);
        c.fill();
        eye(8.6, -6.6, "#3a6ab8", 0.8);
      } else if (k === "lizard") {
        c.strokeStyle = E;
        c.lineWidth = 3.6;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-5, 0);
        c.quadraticCurveTo(-12, 1 + w * 2, -17, -2 + w * 3);
        c.stroke();
        c.strokeStyle = F("#c4573a");
        c.lineWidth = 2.4;
        c.stroke();
        for (const [x, o] of [
          [-3, 0],
          [4, Math.PI],
        ])
          leg(x, 2, Math.sin(m.ph * 11 + o) * 2, 4.4, "#a8462f", 1.6);
        blob(0, -1, 7, 3.4, "#d9693f");
        blob(7.5, -2.4, 3.6, 2.4, "#e27a49");
        c.fillStyle = "rgba(255,200,80,.85)";
        for (let i = 0; i < 3; i++) {
          const x = -4 + i * 3.5,
            fl = Math.sin(gameTime * 9 + i * 2 + m.ph);
          c.beginPath();
          c.moveTo(x - 1, -4);
          c.quadraticCurveTo(x, -7 - fl, x + 0.4, -8.4 - fl);
          c.quadraticCurveTo(x + 1, -6, x + 1, -4);
          c.fill();
        }
        eye(8.6, -3.2, "#ffe36a", 0.75);
      } else if (k === "hermit") {
        const hid = m.st === "hide";
        if (!hid) {
          for (let i = 0; i < 2; i++)
            leg(4 + i * 2, 2, 2 + i, 4 + Math.sin(m.ph * 10 + i) * 1.2, "#d0603a", 1.5);
          blob(7, -1, 3, 2.2, "#d86a44");
          leg(8, -3, 1.4, -4, "#d86a44", 0.7);
          eye(9.4, -7.4, "#111", 0.7);
          leg(6, 0, 5, -3, "#e07a50", 2.2);
        }
        blob(-1, -4, 8, 7, "#f2b0a0", -0.3);
        c.strokeStyle = "rgba(120,50,50,.55)";
        c.lineWidth = 0.8;
        c.beginPath();
        for (let a = 0; a < 11; a += 0.4) c.lineTo(-1 + Math.cos(a) * a * 0.62, -4 + Math.sin(a) * a * 0.55);
        c.stroke();
        c.fillStyle = F("#ff8a9c");
        for (const [x, y] of [
          [-6, -8],
          [2, -10],
          [-3, -1],
        ]) {
          c.beginPath();
          c.arc(x, y, 1.4, 0, 7);
          c.fill();
        }
      } else if (k === "gull") {
        const alt = m.alt || 20,
          fl = Math.sin(m.ph * 14) * (m.st === "dive" ? 0.2 : 1);
        c.fillStyle = "rgba(10,20,30,.22)";
        c.beginPath();
        c.ellipse(0, 4 + alt * 0.0, 7, 2.2, 0, 0, 7);
        c.fill();
        c.translate(0, -alt);
        for (const sd of [-1, 1]) {
          c.fillStyle = E;
          c.beginPath();
          c.moveTo(-2, 0);
          c.quadraticCurveTo(-4, sd * 0 - 6 - fl * 5, -12, -4 - fl * 6);
          c.lineTo(-3, 1);
          c.fill();
          c.fillStyle = F(sd > 0 ? "#d8dde4" : "#5d6b89");
          c.beginPath();
          c.moveTo(-2, 0);
          c.quadraticCurveTo(-4, -5 - fl * 5, -11, -4 - fl * 6);
          c.lineTo(-3, 0.6);
          c.fill();
        }
        blob(0, 0, 6, 2.6, "#e8ecf0");
        blob(6, -1.4, 2.4, 2, "#e8ecf0");
        iconShape(
          c,
          [
            [8, -1.6],
            [11, -0.8],
            [8, -0.2],
          ],
          F("#e8c36a"),
          E,
        );
        eye(6.6, -2, "#111", 0.6);
        if (m.aggro && Math.sin(gameTime * 6) > 0.6) {
          c.strokeStyle = "rgba(200,235,255,.9)";
          c.lineWidth = 0.8;
          c.beginPath();
          c.moveTo(-2, -8);
          c.lineTo(0, -11);
          c.lineTo(-2, -13);
          c.stroke();
        }
      } else if (k === "wisp") {
        const y = -14 + Math.sin(m.ph * 3) * 3;
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.6 + 0.3 * Math.sin(m.ph * 5);
        c.drawImage(softDot("150,255,220"), -12, y - 12, 24, 24);
        c.restore();
        c.fillStyle = F("rgba(220,255,240,.95)");
        c.beginPath();
        c.arc(0, y, 3.4, 0, 7);
        c.fill();
        for (let i = 0; i < 3; i++) {
          const q = (gameTime * 1.5 + i / 3) % 1;
          c.fillStyle = `rgba(170,255,220,${0.6 * (1 - q)})`;
          c.beginPath();
          c.arc(-Math.cos(m.a) * q * 10, y + q * 6, 2 - q, 0, 7);
          c.fill();
        }
        c.fillStyle = "#1a3a30";
        c.beginPath();
        c.arc(-1, y - 0.4, 0.6, 0, 7);
        c.arc(1.2, y - 0.4, 0.6, 0, 7);
        c.fill();
      } else if (k === "lantern") {
        for (let i = 0; i < 3; i++)
          for (const sd of [-1, 1])
            leg(
              sd * (3 + i * 2),
              2,
              sd * (4 + i),
              4 + Math.sin(m.ph * 12 + i) * 1.2 * (i % 2 ? 1 : -1),
              "#2a2430",
            );
        blob(0, -1, 8.4, 5.2, "#3a3244");
        c.strokeStyle = F("#5a5068");
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(0, -5);
        c.quadraticCurveTo(3, -12, 7, -13);
        c.stroke();
        const lg = 0.55 + 0.45 * Math.sin(gameTime * 4 + m.ph) + (islandCreatures.dazzle || 0);
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = Math.min(1, lg);
        c.drawImage(softDot("255,240,150"), -3, -22, 20, 20);
        c.restore();
        c.fillStyle = "#fff6c0";
        c.beginPath();
        c.arc(7, -13, 1.8, 0, 7);
        c.fill();
        for (const sd of [-1, 1]) blob(sd * 11, -6, 3, 2.2, "#4a4058", sd * 0.4);
        eye(-2, -5, "#ff9a6a");
        eye(2, -5, "#ff9a6a");
      }
    }
    function icDrawAlphaDeco(c, m) {
      c.fillStyle = "#ffd23f";
      c.strokeStyle = "#6a4a10";
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(-3.6, -11);
      c.lineTo(-2, -14.4);
      c.lineTo(0, -11.8);
      c.lineTo(2, -14.4);
      c.lineTo(3.6, -11);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = "rgba(60,20,20,.7)";
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(-4, -3);
      c.lineTo(-1, 0);
      c.moveTo(2, -4);
      c.lineTo(4, -1);
      c.stroke();
    }
    function drawIsleCreatures(ox, oy) {
      drawHalosLumiere(ox, oy);
      if (!islandCreatures.is || !islandCreatures.list.length) return;
      const ck = islandCreatures.is.icCache;
      if (ck) {
        const X = ck.x + ox,
          Y = ck.y + oy;
        drawAtDepth(ck.x, ck.y, 30, () => {
          ctx.save();
          ctx.translate(X, Y);
          for (const [x, h] of [
            [-14, 16],
            [12, 12],
            [-4, 9],
          ]) {
            ctx.fillStyle = "#8f8a7a";
            ctx.strokeStyle = "#3a362c";
            ctx.lineWidth = 0.8;
            ctx.fillRect(x - 3, -h, 6, h);
            ctx.strokeRect(x - 3, -h, 6, h);
          }
          ctx.fillStyle = ck.open ? "#5a3a20" : "#8a5a30";
          ctx.strokeStyle = "#2a1a10";
          ctx.lineWidth = 0.9;
          ctx.fillRect(-7, -6, 14, 9);
          ctx.strokeRect(-7, -6, 14, 9);
          ctx.fillStyle = "#e0b850";
          ctx.fillRect(-1.2, -4, 2.4, 3);
          if (!ck.open && !islandCreatures.list.some((m) => m.alpha && m.hp > 0)) {
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = 0.5 + 0.3 * Math.sin(gameTime * 4);
            ctx.drawImage(softDot("255,220,120"), -14, -16, 28, 28);
            ctx.restore();
          }
          ctx.restore();
        });
      }
      for (const m of islandCreatures.list) {
        if (m.hp <= 0) continue;
        const X = m.x + ox,
          Y = m.y + oy,
          s = (m.alpha ? 1.6 : 1) * 1.4;
        // depuis la mer, elles se rangent avec le décor de l'île (devant les troncs qui sont derrière elles)
        const placer = foot.on
          ? (f) => drawAtDepth(m.x, m.y, 24, f)
          : (f) => portForeground.push({ y: m.y, draw: f });
        placer(() => {
          ctx.save();
          ctx.translate(X, Y);
          if (!m.def.fly) {
            ctx.fillStyle = "rgba(0,0,0,.22)";
            ctx.beginPath();
            ctx.ellipse(0, 3, m.def.r * s * 0.9, m.def.r * s * 0.35, 0, 0, 7);
            ctx.fill();
          }
          ctx.scale(Math.cos(m.a) < 0 ? -s : s, s);
          if (m.def.k === "squelette") {
            ctx.scale(0.85, 0.85);
            dessinerSquelette(
              ctx,
              Math.sin(m.a) > 0.6 ? "face" : Math.sin(m.a) < -0.6 ? "dos" : "profil",
              m.ph,
              (v) => (m.flash > 0 ? "#fff" : v),
              m,
            );
          } else {
            // 2.6.296 : dessins dans le style du bestiaire des mines, avec vues face / profil / dos
            m.dazzle = islandCreatures.dazzle || 0;
            const vue = Math.sin(m.a) > 0.6 ? "face" : Math.sin(m.a) < -0.6 ? "dos" : "profil";
            if (!dessinerIle(ctx, m.def.k, vue, m.ph, (v) => (m.flash > 0 ? "#fff" : v), m))
              icDrawBody(ctx, m);
          }
          if (m.alpha) icDrawAlphaDeco(ctx, m);
          ctx.restore();
          if (m.hp < m.max) hpBar(X, Y - m.def.r * s - 18, m.alpha ? 30 : 20, m.hp / m.max);
          if (shoreTarget === m) drawReticle(X, Y - 6, 12 * s, COUL_CIBLE, 0, -1.3);
        });
      }
      // attaques annoncées façon Archero (2.6.267) : dessinées par-dessus le décor de l'île
      for (const m of islandCreatures.list)
        if (m.hp > 0 && m.ann && /Wind$/.test(m.st || "")) {
          const A = m.ann,
            prog = Math.min(1, 1 - m.stT / A.dur),
            f = () => {
              ctx.save();
              ctx.translate(ox, oy);
              drawAnnonce(ctx, A, m.x, m.y, prog);
              ctx.restore();
            };
          if (foot.on) portForeground.push({ y: 1e9, draw: f });
          else f();
        }
      if (islandCreatures.shots)
        for (const b of islandCreatures.shots) {
          ctx.fillStyle = "rgba(255,180,60,.9)";
          ctx.beginPath();
          ctx.arc(b.x + ox, b.y + oy, 2.2, 0, 7);
          ctx.fill();
        }
      if ((islandCreatures.dazzle || 0) > 0) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = `rgba(255,250,215,${Math.min(0.55, islandCreatures.dazzle * 0.5)})`;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.restore();
      }
    }
    // Barre de PV à terre (comme dans la mine), visible seulement quand on est blessé
    const isleHpEl = document.createElement("div");
    isleHpEl.id = "isleHp";
    isleHpEl.hidden = true;
    isleHpEl.innerHTML = "<span>PV</span><i><b></b></i>";
    document.body.append(isleHpEl);
    function syncIsleHp() {
      const show = foot.on && footHp < 100;
      if (isleHpEl.hidden === show) isleHpEl.hidden = !show;
      if (show) isleHpEl.querySelector("b").style.width = Math.max(0, footHp) + "%";
    }

    function updateShoreMusket(dt) {
      // 2.6.267 — tir à l'arrêt façon Archero : immobile, le héros vise seul la créature hostile la plus proche
      // (toucher une créature change toujours la cible) ; il n'attaque pas pendant qu'on le déplace
      const bouge = foot.moving && !foot.goal?.ic;
      if (dt > 0 && !shoreTarget && !bouge && foot.on && fish.mode === "idle") {
        const mdl = landCombatModel();
        if (mdl && weaponCanShoot(mdl)) {
          let bd = mdl.blade ? mdl.range : mdl.bow ? 125 : 145,
            best = null;
          for (const m of islandCreatures.list) {
            if (m.hp <= 0 || m.tas > 0 || m.is !== foot.is || !icHostileNow(m)) continue;
            const dm = Math.hypot(m.x - foot.x, m.y - foot.y);
            if (dm < bd) {
              bd = dm;
              best = m;
            }
          }
          if (best) shoreTarget = cibleAutoRive = best;
        }
      }
      if (shoreTarget && shoreTarget === cibleAutoRive) {
        const mdl = landCombatModel(),
          pr = mdl?.blade ? mdl.range : mdl?.bow ? 125 : 145;
        if (Math.hypot(shoreTarget.x - foot.x, shoreTarget.y - foot.y) > pr * 1.15) {
          shoreTarget = cibleAutoRive = null;
          shoreMusket = null;
        }
      }
      if (dt <= 0 || !shoreTarget) return;
      const q = shoreTarget,
        model = landCombatModel();
      if (q.ic ? q.is !== foot.is || q.hp <= 0 : partie.islandEvent?.is !== foot.is || q.hp <= 0) {
        shoreTarget = null;
        shoreMusket = null;
        return;
      }
      if (
        !model ||
        fish.mode !== "idle" ||
        Math.hypot(q.x - foot.x, q.y - foot.y) > (model.blade ? model.range : model.bow ? 125 : 145)
      ) {
        shoreMusket = null;
        return;
      }
      if (
        !shoreMusket?.target &&
        !bouge &&
        weaponCanShoot(model) &&
        gameTime - (shoreMusket?.fired ?? -Infinity) >= 0.85 * model.reload
      ) {
        shoreMusket = beginLandMusket(q);
      }
      const S = shoreMusket;
      if (!S?.target) return;
      S.angle = Math.atan2(q.y - foot.y, q.x - foot.x);
      if (gameTime - S.start >= MUSKET_AIM) {
        S.target = null;
        if (!spendWeaponAmmo(model)) {
          shoreMusket = null;
          return;
        }
        S.fired = gameTime;
        if (model.tool) S.tool = model.tool;
        weaponFeedback(model);
        const dmg = (1 + 0.12 * (partie.level - 1)) * model.damage * coupLame(model, q.x, q.y);
        if (model.bow) {
          const vx = Math.cos(S.angle) * 370,
            vy = Math.sin(S.angle) * 370;
          balls.push({
            x: foot.x + vx * 0.022,
            y: foot.y + vy * 0.022,
            vx,
            vy,
            life: 0.38,
            dmg,
            arrow: partie.selectedArrow,
            element: ARROWS[partie.selectedArrow].element,
            shoreArrow: true,
            camp: q.ic ? null : partie.islandEvent,
            icArrow: !!q.ic,
          });
        } else {
          const touche = q.ic
            ? icHitAt({ x: q.x, y: q.y, dmg, element: model.element })
            : hitCamp({ x: q.x, y: q.y, dmg, element: model.element });
          if (touche && q.ic) effetsTir(model, q, S.angle, dmg);
          if (touche && model === FIELD_GEAR.deckBlade) wearDeckBlade();
        }
      }
    }
    const ADVENTURER_SCALE = 1.2;
    const BEARD_NAMES = [
      "Visage rasé",
      "Barbe naissante",
      "Barbe courte",
      "Barbe fournie",
      "Très longue barbe",
    ];
    const HAIR_NAMES = [
      "Crâne rasé",
      "Cheveux courts",
      "Cheveux fournis",
      "Cheveux à la nuque",
      "Cheveux aux épaules",
    ];
    function hairStage() {
      const days =
        (originDraft ? 0 : partie.dayT - partie.hairSince) / DAY_LENGTH +
        (originDraft ? ORIGIN_HAIR_DAYS[originDraft.hair] : 0);
      return days >= 10
        ? 4
        : days >= 5
          ? 3
          : days >= 2
            ? 2
            : (originDraft ? originDraft.hair === 0 : partie.hairShaved) && days < 1
              ? 0
              : 1;
    }
    function groomHair(shave) {
      if (!invOnly("r:rasoir") || hairStage() <= (shave ? 0 : 1)) return false;
      partie.hairSince = partie.dayT;
      partie.hairShaved = shave;
      saveGame();
      return true;
    }
    function drawAdventurerHair(c, stage, stride) {
      if (!stage) return;
      const tip = [0, -22, -20, -16, -12.5][stage],
        bend = stage >= 3 ? Math.sin(gameTime * 4.1) * 0.86 + stride * 0.65 : 0;
      const crown = -28.7 - stage * 0.35;
      c.save();
      c.fillStyle = originAppearance()?.hairColor || "#594137";
      c.strokeStyle = "#42312a";
      c.lineWidth = 0.55;
      c.beginPath();
      c.moveTo(-4.3, -23.7);
      c.bezierCurveTo(-6, crown + 2, -1, crown - 1, 2.8, crown + 1);
      c.quadraticCurveTo(4.3, crown + 2, 4.5, -25.7);
      c.quadraticCurveTo(1.5, -27.2, -0.5, -25.1);
      c.quadraticCurveTo(-2.2, -24.4, -2.75, tip - 0.9);
      c.quadraticCurveTo(-3.2 + bend, tip + 0.8, -5.2 + bend, tip);
      c.quadraticCurveTo(-4.4, -22, -4.3, -23.7);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = "#9c7154";
      c.lineWidth = 0.55;
      c.beginPath();
      c.moveTo(-3.7, -26);
      c.quadraticCurveTo(-1.7, crown + 0.35, 2.6, crown + 1.9);
      c.stroke();
      if (stage >= 3) {
        c.beginPath();
        c.moveTo(-4.2, -24);
        c.quadraticCurveTo(-5.5, -20, -4 + bend, tip - 0.8);
        c.stroke();
      }
      c.restore();
    }
    const RAZOR_COST = { "r:fer": 1, "r:bois": 1 };
    function beardStage() {
      const days = originDraft
        ? ORIGIN_BEARD_DAYS[originDraft.beard]
        : (partie.dayT - partie.beardSince) / DAY_LENGTH;
      return days >= 10 ? 4 : days >= 5 ? 3 : days >= 2 ? 2 : days >= 1 ? 1 : 0;
    }
    function groomBeard(trim) {
      const stage = beardStage();
      if (!invOnly("r:rasoir") || (trim ? stage <= 2 : stage === 0)) return false;
      partie.beardSince = partie.dayT - (trim ? DAY_LENGTH * 2 : 0);
      saveGame();
      return true;
    }
    function craftRazor() {
      if ((!freePurchases() && !activeBench()) || resCount("r:rasoir") || !canPay(RAZOR_COST)) return false;
      if (!spaceFor("r:rasoir", 1)) {
        sayFull();
        return false;
      }
      payCraft(RAZOR_COST);
      addRes("r:rasoir", 1);
      saveGame();
      return true;
    }
    function drawAdventurerBeard(c, stage, stride) {
      if (!stage) return;
      c.save();
      if (stage === 1) {
        for (const [x, y] of [
          [-2, -20.6],
          [-1.2, -19.9],
          [-0.4, -19.3],
          [0.5, -19],
          [1.35, -18.7],
          [2.3, -18.8],
          [3, -19.2],
        ])
          iconOval(c, x, y, 0.35, 0.29, "rgba(86,56,45,.5)");
        c.restore();
        return;
      }
      const length = [0, 0, 2.5, 7.5, 15][stage],
        bend = stage === 4 ? Math.sin(gameTime * 3.4) * 1.15 + stride * 0.7 : 0;
      const g = c.createLinearGradient(-2, -21, 3, -18 + length);
      g.addColorStop(0, originAppearance()?.hairColor || "#604537");
      g.addColorStop(0.52, originAppearance()?.hairColor || "#725343");
      g.addColorStop(1, "#47372f");
      c.beginPath();
      c.moveTo(-2.7, -21.3);
      c.quadraticCurveTo(-0.2, -19, 2.4, -20.1);
      c.lineTo(4.4, -19.9);
      c.quadraticCurveTo(4.3, -17.1, 3.5 + bend * 0.35, -18 + length * 0.56);
      c.quadraticCurveTo(3.1 + bend, -18 + length * 0.88, 1 + bend, -18 + length);
      c.quadraticCurveTo(-2 + bend * 0.65, -18 + length * 0.8, -2.2, -19);
      c.closePath();
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = "#49352d";
      c.lineWidth = 0.55;
      c.stroke();
      c.strokeStyle = "#a47a5c";
      c.lineWidth = 0.48;
      c.beginPath();
      c.moveTo(-1.25, -19.7);
      c.quadraticCurveTo(0.6, -17.3, 0.2 + bend * 0.75, -18 + length * 0.72);
      c.moveTo(2.1, -18.6);
      c.quadraticCurveTo(2.75 + bend * 0.2, -18 + length * 0.39, 1.7 + bend * 0.65, -18 + length * 0.7);
      c.stroke();
      c.restore();
    }
    function adventurerLine(c, color, width, path) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      path();
      c.stroke();
    }
    function adventurerForm(c, color, path, edge = "#4a352d") {
      c.fillStyle = color;
      c.beginPath();
      path();
      c.closePath();
      c.fill();
      if (edge) {
        c.strokeStyle = edge;
        c.lineWidth = 0.52;
        c.stroke();
      }
    }
    function prestigeGlint(c, x, y, r, rgb, strength) {
      if (strength <= 0) return;
      const alpha = Math.min(1, strength);
      c.save();
      c.globalAlpha *= alpha;
      const halo = c.createRadialGradient(x, y, 0, x, y, r);
      halo.addColorStop(0, "rgba(" + rgb + ",.72)");
      halo.addColorStop(1, "rgba(" + rgb + ",0)");
      iconOval(c, x, y, r, r, halo);
      iconShape(
        c,
        [
          [x - r * 0.53, y],
          [x - r * 0.1, y - r * 0.12],
          [x, y - r * 0.65],
          [x + r * 0.1, y - r * 0.12],
          [x + r * 0.53, y],
          [x + r * 0.1, y + r * 0.12],
          [x, y + r * 0.65],
          [x - r * 0.1, y + r * 0.12],
        ],
        "rgba(255,246,206,.90)",
      );
      c.restore();
    }
    function drawMarinerHat(c, back = false, side = 0) {
      c.save();
      c.translate(0, -26);
      c.scale(1 - 0.18 * Math.abs(side), 1);
      c.lineJoin = "round";
      c.fillStyle = "#315465";
      c.strokeStyle = "#312b29";
      c.lineWidth = 0.65;
      c.beginPath();
      c.moveTo(-9.4, -2.3);
      c.bezierCurveTo(-8.8, 1.9, -5.3, -1.4, -2.1, -4.5);
      c.quadraticCurveTo(0, -6.3, 2.4, -4.4);
      c.bezierCurveTo(5.4, -1.1, 8.8, 1.6, 9.4, -2.3);
      c.bezierCurveTo(11.5, 0.1, 8.7, 3.7, 5.4, 2.4);
      c.quadraticCurveTo(0, 0.2, -5.4, 2.4);
      c.bezierCurveTo(-8.8, 3.6, -11.1, 0.3, -9.4, -2.3);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#d9c8a2";
      c.beginPath();
      c.moveTo(-9, 0.9);
      c.quadraticCurveTo(-6, 2.1, -2.4, 0.3);
      c.quadraticCurveTo(0, -0.8, 2.4, 0.3);
      c.quadraticCurveTo(6, 2.1, 9, 0.9);
      c.quadraticCurveTo(8, 3, 5.5, 2.1);
      c.quadraticCurveTo(0, -0.1, -5.5, 2.1);
      c.quadraticCurveTo(-8, 3, -9, 0.9);
      c.fill();
      c.fillStyle = "#65909a";
      c.beginPath();
      c.moveTo(-5.2, -1.2);
      c.quadraticCurveTo(-1.8, -4.6, -0.3, -4.8);
      c.quadraticCurveTo(-0.8, -2.6, -5.2, -1.2);
      c.fill();
      if (!back) {
        c.fillStyle = "#d8aa52";
        c.beginPath();
        c.ellipse(2.4 * side, -0.95, 0.95, 0.66, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
      c.restore();
    }

    function drawFishingBoot(c, x, y, mangrove, side) {
      c.save();
      c.translate(x, y);
      const top = mangrove ? -6.2 : -4.9,
        toe = side ? 3.78 : 2.27;
      const leather = mangrove ? "#626d4c" : "#795339",
        ink = mangrove ? "#3d4a3a" : "#493429";
      adventurerForm(
        c,
        leather,
        () => {
          c.moveTo(-1.68, top);
          c.quadraticCurveTo(0, top - 0.5, 1.51, top);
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