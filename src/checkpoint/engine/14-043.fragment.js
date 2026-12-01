
    var merFishingSelection;
    function merGetFishingSelection(){return merFishingSelection||(merFishingSelection=merCreateFishingSelection({get SPECIES(){return SPECIES;},get RARITY(){return RARITY;},get isNight(){return isNight;},get fear(){return fear;},get auroreIci(){return auroreIci;},get isWet(){return isWet;},get weatherState(){return weatherState;}}));}
    function spW(...args){return merGetFishingSelection().spW(...args); }
    function spW0(...args){return merGetFishingSelection().spW0(...args); }
    function fishingPool(...args){return merGetFishingSelection().fishingPool(...args); }
    function fishingOdds(...args){return merGetFishingSelection().fishingOdds(...args); }
    function pickSpecies(...args){return merGetFishingSelection().pickSpecies(...args); }

    function fishPos(animated = true) {
      const k = Math.min(1, fish.prog) * 0.82;
      let x = fish.cx + (rodTip.x - fish.cx) * k,
        y = fish.cy + (rodTip.y - fish.cy) * k;
      if (
        animated &&
        fish.mode === "reel" &&
        SPECIES[fish.sp].fight.kind === "zigzag" &&
        fish.sv?.surge > 0
      ) {
        const a = Math.atan2(rodTip.y - y, rodTip.x - x) + Math.PI / 2,
          o = Math.sin(gameTime * 9) * 22;
        x += Math.cos(a) * o;
        y += Math.sin(a) * o;
      }
      return { x, y };
    }
    function updateFish(dt) {
      const sp = foot.on ? 0 : Math.hypot(boat.vx, boat.vy);
      canFish = foot.on
        ? shoreFishOK()
        : fish.mode === "idle" && !partie.sinking && (sp < 10 || (!touch && sp < 45)); // On peut pêcher même si le courant fait dériver le bateau
      if (fish.mode !== "idle" && !touch && !partie.sinking && !foot.on) {
        const k = Math.pow(0.15, dt);
        boat.vx *= k;
        boat.vy *= k;
      } // le bateau se stabilise pendant la pêche
      if ((fish.mode === "aim" || fish.mode === "fly") && (partie.sinking || sp > 25)) fish.mode = "idle";
      recastBtn.hidden =
        paused ||
        partie.sinking ||
        fish.mode !== "idle" ||
        !canFish ||
        gameTime >= recastUntil ||
        !tune.hidden;
      if (partie.sinking) {
        recastUntil = 0;
        cancelFish(false);
        return;
      }
      updateWater(dt);
      if (fish.nibA > 0) fish.nibA -= dt;
      if (fish.mode === "fly") {
        fish.ft += dt;
        if (fish.ft >= 0.45) landCast();
      }
      if (fish.mode === "wait") {
        fish.t -= dt;
        if (fish.t <= 0 && fish.nib > 0) {
          fish.nib--;
          fish.nibA = 0.35;
          fish.t = 0.6 + Math.random() * 0.7;
          if (audioCtx) tone(520, 0.07, "sine", 0.05);
          for (let p = 0; p < 4; p++) {
            const a = Math.random() * 7;
            effects.push({
              x: fish.bx,
              y: fish.by,
              vx: Math.cos(a) * 30,
              vy: Math.sin(a) * 30,
              life: 0.35,
              c: "255,255,255",
              r: 2,
            });
          }
        } else if (fish.t <= 0) {
          // Touche spectaculaire
          fish.mode = "bite";
          fish.t = fish.biteWindow = manualBiteTime();
          fish.junk = !fish.school && fish.lockSp == null && Math.random() < 0.12;
          fish.odd = fish.junk && Math.random() < 0.35;
          const luck =
            (fish.luck || 1) *
            (gasAt(fish.bx, fish.by) ? 2 : 1) *
            (accHas("chance") ? 1.15 : 1) *
            outfitBonuses.luck *
            (fish.precise ? 1.15 : 1);
          const water = fish.school || { x: fish.bx, y: fish.by },
            L = fish.lieu;
          if (L) fish.junk = false;
          fish.sp =
            fish.lockSp ??
            pickSpecies(L?.k === "trou" ? "P" : zoneAt(water.x, water.y), biomeAt(water.x, water.y), {
              school: !!fish.school,
              featured: fish.school?.sp ?? null,
              // remous : espèces rares plus fréquentes ; trou bleu : grands fonds
              luck:
                luck * (fish.school?.rare ? 1.2 : 1) * (L?.k === "remous" ? 2 : L?.k === "trou" ? 1.5 : 1),
            });
          if (L) lieuPecheUtilise(L);
          fish.lockSp = null;
          fish.r = SPECIES[fish.sp].rar;
          shake = Math.max(shake, 0.08);
          SFX.touche();
          if (partie.outfit.float === CORK_FLOAT && audioCtx) tone(1020, 0.1, "triangle", 0.065);
          if (window.haptic) haptic("light");
          for (let p = 0; p < 16; p++) {
            const a = Math.random() * 7,
              v = 60 + Math.random() * 90;
            effects.push({
              x: fish.bx,
              y: fish.by,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              life: 0.6,
              c: "255,255,255",
              r: 3.2,
            });
          }
        }
      } else if (fish.mode === "bite") {
        fish.t -= dt;
        if (fish.t <= 0) hookFish();
      } else if (fish.mode === "reel") {
        const r = fish.r,
          F = SPECIES[fish.sp].fight,
          S = fish.sv,
          kind = F.kind;
        S.t += dt;
        advanceFishFight(S, F, r, dt);
        // zone verte : monte quand on appuie, retombe quand on lâche
        if (fish.hold) {
          S.v += 2.25 * dt;
          S.holdT += dt * (S.surge > 0 ? (kind === "plongée" ? 2.5 : kind === "endurance" ? 1.75 : 1.25) : 1);
        } else {
          S.v -= 1.9 * dt;
          S.holdT = Math.max(0, S.holdT - dt * (S.surge > 0 && kind === "plongée" ? 2.2 : 3.8));
        } // Barre moins nerveuse, tension plus lente
        // vagues par à-coups (plus fortes par gros temps) et dérive de la marée
        {
          const wet = isWet() || weatherState.cur === "storm" || weatherState.cur === "orage";
          const st =
            (weatherState.cur === "storm" || weatherState.cur === "orage"
              ? 1 + weatherState.k * 1.2
              : wet
                ? 1 + weatherState.k * 0.4
                : 1) * (wet && partie.outfit.cape === FISH_CAPE ? 2 / 3 : 1);
          S.wave -= dt;
          if (S.wave <= 0) {
            S.wave = 1.4 + Math.random() * 1.8;
            S.v +=
              (Math.random() < 0.5 ? -1 : 1) *
              (0.12 + Math.random() * 0.22) *
              st *
              (S.easy ? 0.5 : 1) *
              (!foot.on && partie.outrigger ? 0.45 : 1);
            S.waveFx = 0.4;
          }
          const td = Math.sign(tideLevel() - tideLevelAt(partie.dayT - 1));
          S.v += td * 0.22 * dt;
        }
        S.waveFx = Math.max(0, (S.waveFx || 0) - dt);
        if (S.holdT > 7.5) {
          const pp = fishPos();
          fish.bx = pp.x;
          fish.by = pp.y;
          if (audioCtx) {
            tone(900, 0.08, "square", 0.05);
            noise(0.2, 0.08, 2000);
          }
          shake = Math.max(shake, 0.2);
          popText(rodTip.x, rodTip.y - 34, "La ligne a cassé !", "255,150,120");
          cancelFish(true);
          return;
        }
        S.v = Math.max(-1.25, Math.min(1.25, S.v));
        S.pos += S.v * dt;
        if (S.pos < 0) {
          S.pos = 0;
          if (S.v < 0) S.v = -S.v * 0.32;
        }
        if (S.pos > 1 - S.Z) {
          S.pos = 1 - S.Z;
          if (S.v > 0) S.v = 0;
        }
        const inZ = S.fy >= S.pos - 0.01 && S.fy <= S.pos + S.Z + 0.01;
        if (S.t > S.grace) {
          S.scored += dt;
          if (inZ && S.holdT < 4.5) S.control += dt;
          S.miss = inZ ? 0 : S.miss + dt;
          if (S.miss > 0.2 || S.holdT >= 4.5) S.perfect = false;
        }
        // tempérament : tenace = combat plus long, timide = plus court mais se décroche s'il est perdu
        const carK = S.car === "tenace" ? 0.75 : S.car === "timide" ? 1.4 : 1;
        if (inZ) S.c += ((0.26 * carK) / (kind === "endurance" ? 1.3 : 1)) * dt;
        if (S.car === "timide" && S.t > S.grace && S.miss > 1.3) {
          const pp = fishPos();
          fish.bx = pp.x;
          fish.by = pp.y;
          popText(rodTip.x, rodTip.y - 34, "Le poisson timide s’est décroché", "200,225,240");
          cancelFish(true);
          return;
        }
        // furieux : il saute hors de l'eau ; si la zone verte le suit pendant tout le saut, la prise sera plus belle
        if (S.car === "furieux") {
          if (S.saut > 0) {
            S.saut -= dt;
            if (!inZ) S.sautOk = false;
            if (S.saut <= 0) {
              if (S.sautOk) {
                S.control += 1;
                S.scored += 0.5;
                popText(rodTip.x, rodTip.y - 52, "Bien tenu !", "255,225,146");
              }
              S.sautT = 3.5 + Math.random() * 2.5;
            }
          } else if ((S.sautT -= dt) <= 0) {
            S.saut = 0.9;
            S.sautOk = true;
            S.ty = S.fy < 0.5 ? Math.min(0.95, S.fy + 0.35) : Math.max(0.05, S.fy - 0.35);
            S.k = 5;
            S.surge = 0.5;
            const pp = fishPos();
            splashAt(pp.x, pp.y, 16, 1.2);
            popText(pp.x, pp.y - 24, "Il saute !", "255,160,120");
          }
        }
        // prédateur : un aileron fonce vers la prise ; il faut la remonter avant qu'il l'atteigne
        if (S.pred) {
          const Pd = S.pred;
          if (Pd.dans > 0) {
            if ((Pd.dans -= dt) <= 0) {
              Pd.dur = Math.max(4, 2.5 + ((1 - S.c) / 0.26) * 1.7);
              popText(rodTip.x, rodTip.y - 60, "Un prédateur fonce sur ta prise !", "255,140,120");
              if (audioCtx) tone(180, 0.4, "sawtooth", 0.05, 0, -60);
              if (window.haptic) haptic("medium");
            }
          } else if ((Pd.t += dt) >= Pd.dur && S.c < 1) {
            const pp = fishPos();
            fish.bx = pp.x;
            fish.by = pp.y;
            splashAt(pp.x, pp.y, 24, 1.4);
            shake = Math.max(shake, 0.18);
            popText(rodTip.x, rodTip.y - 34, "Un prédateur a volé ta prise !", "255,150,120");
            cancelFish(true);
            return;
          }
        } else if (S.t > S.grace) S.c -= (S.easy ? 0.08 : 0.12 + r * 0.018) * dt;
        S.c = Math.min(1, S.c);
        fish.prog = S.c;
        fish.ten = Math.max(0, Math.min(1, (S.holdT - 3) / 4.5));
        if (!inZ && Math.random() < dt * 10) {
          const pp = fishPos();
          splashAt(pp.x + (Math.random() - 0.5) * 16, pp.y + (Math.random() - 0.5) * 16, 3, 0.7);
        }
        if (Math.random() < dt * 6) {
          const pp = fishPos();
          ripples.push({ x: pp.x, y: pp.y, r: 4, life: 0.8, max: 16 });
        }
        // coffre au trésor
        if (S.chestAt > 0 && S.t >= S.chestAt && !S.chest) {
          S.chest = { y: 0.1 + Math.random() * 0.8, p: 0, got: false };
          if (audioCtx) tone(880, 0.12, "triangle", 0.05);
        }
        if (S.chest && !S.chest.got) {
          const C = S.chest,
            inC = C.y >= S.pos && C.y <= S.pos + S.Z;
          C.p = Math.max(0, Math.min(1, C.p + (inC ? 0.55 : -0.15) * dt));
          if (C.p >= 1) {
            C.got = true;
            if (audioCtx) {
              [988, 1319].forEach((f, i) => tone(f, 0.15, "triangle", 0.06, i * 0.08));
            }
          }
        }
        if (S.c <= 0) {
          const pp = fishPos();
          fish.bx = pp.x;
          fish.by = pp.y;
          if (audioCtx) {
            tone(300, 0.2, "sine", 0.05, 0, -150);
          }
          popText(rodTip.x, rodTip.y - 34, "Le poisson s’est échappé", "200,225,240");
          cancelFish(true);
        } else if (S.c >= 1) {
          const pp = fishPos();
          fish.bx = pp.x;
          fish.by = pp.y;
          fish.perfect = S.perfect;
          fish.quality = catchQuality(S);
          if (fish.lieu?.k === "source") fish.quality = Math.min(2, fish.quality + 1); // sources chaudes
          if (!fish.junk && fish.quality === 2 && catchQuality(S, false) === 1) fish.pearlFlashAt = gameTime;
          if (S.chest && S.chest.got) {
            const g = Math.round((20 + Math.random() * 40) * (1 + r * 0.3));
            partie.gold += g;
            popText(rodTip.x, rodTip.y - 48, "Trésor : +" + g + " or", "255,215,94");
            if (Math.random() < 0.3) lootRes(rodTip.x, rodTip.y - 62, "r:perle", 1);
            else if (Math.random() < 0.45) lootRes(rodTip.x, rodTip.y - 62, "r:fer", 2);
          }
          if (S.perfect) {
            const g = 10 + 15 * r;
            partie.gold += g;
            popText(rodTip.x, rodTip.y - 76, "Prise parfaite : +" + g + " or", "255,215,94");
          }
          if (S.pred && S.pred.dans <= 0)
            popText(rodTip.x, rodTip.y - 90, "Prise sauvée du prédateur !", "189,242,211");
          fish.mode = "jump";
          fish.jt = 0;
          fish.hold = false;
          if (audioCtx) {
            noise(0.22, 0.095, 1050);
            tone(280, 0.18, "triangle", 0.065, 0, 460);
          }
          splashAt(fish.bx, fish.by, 22, 1.3);
          for (let p = 0; p < 14; p++) {
            const a = Math.random() * 7,
              v = 50 + Math.random() * 100;
            effects.push({
              x: fish.bx,
              y: fish.by,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              life: 0.6,
              c: "255,255,255",
              r: 3,
            });
          }
        }
      } else if (fish.mode === "jump") {
        const pj = fish.jt / 0.8;
        fish.jt += dt * (pj > 0.3 && pj < 0.62 ? 0.62 : 1);
        if (fish.jt >= 0.8) {
          if (fish.junk) {
            fish.junk = false;
            splashAt(rodTip.x, rodTip.y, 10, 1);
            if (fish.odd) {
              fish.odd = false;
              oddCatch();
            } else lootRes(rodTip.x, rodTip.y - 20, "r:bois", 1 + Math.floor(Math.random() * 3));
            SFX.plouf();
            fish.mode = "idle";
            return;
          }
          if (fish.r >= 3) parrotSay("rare", true);
          const R = RARITY[fish.r];
          shockT = 0.6;
          shockC = R.c;
          flashT = 0.35 + fish.r * 0.08;
          flashC = R.c;
          if (fish.r >= 3) shake = Math.max(shake, 0.15 + fish.r * 0.06);
          splashAt(rodTip.x, rodTip.y, 14, 1);
          for (let p = 0; p < 16 + fish.r * 6; p++) {
            const a = Math.random() * 7,
              v = 60 + Math.random() * 120;
            effects.push({
              x: rodTip.x,
              y: rodTip.y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              life: 0.8,
              c: R.c,
              r: 3,
            });
          }
          if (fish.perfect) {
            for (let p = 0; p < 36; p++) {
              const a = (p / 36) * Math.PI * 2;
              effects.push({
                x: rodTip.x,
                y: rodTip.y,
                vx: Math.cos(a) * 200,
                vy: Math.sin(a) * 200,
                life: 0.7,
                c: "255,215,94",
                r: 3.5,
              });
            }
            SFX.parfait();
          }
          if (!fish.junk) SFX.prise();
          {
            const school = fish.school;
            const c = showCatch(fish.sp, fish.perfect, fish.quality);
            fish.school = null;
            const stored = addFish(fish.sp, c.cm, c.kg, c.trophy, fish.quality);
            if (stored && fish.r === 4) grantLegendaryRod();
            if (school?.stock > 0 && (!school.wreck || stored)) {
              school.stock--;
              if (!school.stock && !school.wreck) school.life = Math.min(school.life, 1.5);
              if (school.wreck) saveGame();
            }
            noteCatch(rodTip.x, rodTip.y);
            recastUntil = gameTime + 5;
            if (stored && rumorCatch()) {
              const it = partie.inventory[partie.inventory.length - 1];
              if (it && it.id[0] === "f") {
                it.gold = true;
                victory("POISSON DORÉ", "Prix ×5");
              }
            }
          }
          gainFishXp(Math.round(FISH_XP.byRarity[fish.r] * (fish.perfect ? 1.5 : 1)));
          fish.mode = "idle";
        }
      }
    }
    // aileron du prédateur qui fonce vers la prise, à la surface
    function drawPredateur(ox, oy) {
      const S = fish.sv;
      if (fish.mode !== "reel" || !S?.pred || S.pred.dans > 0) return;
      const pp = fishPos(),
        u = Math.min(1, S.pred.t / S.pred.dur),
        d = 220 * (1 - u) + 10,
        a = S.pred.a,
        X = pp.x + Math.cos(a) * d + ox,
        Y = pp.y + Math.sin(a) * d * 0.6 + oy,
        dir = Math.cos(a) > 0 ? -1 : 1;
      ctx.save();
      ctx.strokeStyle = "rgba(240,250,255,.6)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(X - dir * 4, Y + 2);
      ctx.quadraticCurveTo(X - dir * 18, Y + 5, X - dir * 32, Y + 3);
      ctx.stroke();
      ctx.fillStyle = "#3c4e5a";
      ctx.beginPath();
      ctx.moveTo(X - dir * 9, Y + 2);
      ctx.quadraticCurveTo(X - dir * 4, Y - 14, X + dir * 8, Y - 17);
      ctx.quadraticCurveTo(X + dir * 4, Y - 6, X + dir * 7, Y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    function drawFishWorld(ox, oy) {
      drawPredateur(ox, oy);
      if (fish.mode === "idle") return;
      const rod = fishingRodPose(ox, oy);
      const tipX = rod.tx,
        tipY = rod.ty;
      if (fish.mode === "aim") {
        const X0 = tipX,
          Y0 = tipY,
          X = fish.ax + ox,
          Y = fish.ay + oy;
        ctx.save();
        ctx.globalAlpha = fish.aiming ? 0.95 : 0.55 + Math.sin(gameTime * 4) * 0.2;
        ctx.setLineDash([5, 7]);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(X0, Y0);
        ctx.quadraticCurveTo((X0 + X) / 2, (Y0 + Y) / 2 - 30, X, Y);
        ctx.stroke();
        ctx.setLineDash([]);
        const target = castWaterTarget(fish.ax, fish.ay);
        ctx.strokeStyle = target?.distance <= 26 ? "#b5ffd1" : target ? "#ffe7a2" : "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(X, Y, 12, 0, 7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(X, Y, 3, 0, 7);
        ctx.fillStyle = "#fff";
        ctx.fill();
        if (!fish.aiming) {
          ctx.globalAlpha = 1;
          ctx.font = "800 13px Nunito, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.lineWidth = 4;
          ctx.strokeStyle = "rgba(6,40,56,.9)";
          ctx.strokeText("Glisse pour viser, lâche pour lancer", X0, Y0 + 52);
          ctx.fillText("Glisse pour viser, lâche pour lancer", X0, Y0 + 52);
        }
        ctx.restore();
        return;
      }
      const X = fish.bx + ox,
        Y = fish.by + oy;
      if (fish.mode === "fly") {
        const p = Math.min(1, fish.ft / 0.45),
          x = fish.fx0 + (fish.bx - fish.fx0) * p + ox,
          y = fish.fy0 + (fish.by - fish.fy0) * p + oy,
          h = Math.sin(Math.PI * p) * 55;
        ctx.strokeStyle = "rgba(255,255,255,.75)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.quadraticCurveTo((tipX + x) / 2, (tipY + y - h) / 2 - 20, x, y - h);
        ctx.stroke();
        ctx.fillStyle = "rgba(0,40,60,.25)";
        ctx.beginPath();
        ctx.ellipse(x, y, 5, 3, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(x, y - h, 5.5, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#e04a3c";
        ctx.beginPath();
        ctx.arc(x, y - h, 5.5, Math.PI, 0);
        ctx.fill();
        return;
      }
      if (fish.mode === "jump") {
        const p = fish.jt / 0.8,
          fxp = fish.bx + (rodTip.x - fish.bx) * p + ox,
          fyp = fish.by + (rodTip.y - fish.by) * p + oy,
          h = Math.sin(Math.PI * p) * 70;
        ctx.fillStyle = "rgba(0,40,60,.25)";
        ctx.beginPath();
        ctx.ellipse(fxp, fyp, 14 * (1 - Math.sin(Math.PI * p) * 0.4), 6, 0, 0, 7);
        ctx.fill();
        if (Math.random() < 0.6)
          effects.push({
            x: fxp - ox,
            y: fyp - oy - h,
            vx: (Math.random() - 0.5) * 30,
            vy: (Math.random() - 0.5) * 30,
            life: 0.5,
            c: RARITY[fish.r].c,
            r: 2.5,
          });
        if (fish.junk && fish.odd) {
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(fxp, fyp - h, 7, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#7a5530";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = "#7a5530";
          ctx.font = "900 10px Nunito, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("?", fxp, fyp - h + 0.5);
        } else if (fish.junk) drawResIcon(ctx, fxp, fyp - h, 1.3, "r:bois");
        else {
          ctx.save();
          ctx.translate(fxp, fyp - h);
          ctx.scale(rodTip.x > fish.bx ? -1 : 1, 1);
          ctx.rotate((p - 0.5) * 0.65);
          drawSpecies(ctx, 0, 0, 1.2 + Math.sin(Math.PI * p) * 0.7, fish.sp, Math.sin(gameTime * 30));
          ctx.restore();
        }
        return;
      }
      const reel = fish.mode === "reel",
        bite = fish.mode === "bite";
      let PX = X,
        PY = Y;
      if (reel) {
        const pp = fishPos(),
          fight = fish.sv?.surge > 0;
        PX = pp.x + ox;
        PY = pp.y + oy;
        // Ombre du poisson : s'agite quand il se débat
        const sw = fight ? Math.sin(gameTime * 26) * 0.7 : Math.sin(gameTime * 6) * 0.25,
          dir = Math.atan2(PY - tipY, PX - tipX);
        ctx.save();
        ctx.translate(PX + Math.cos(dir) * 14, PY + Math.sin(dir) * 14);
        ctx.rotate(dir + sw);
        ctx.fillStyle = `rgba(5,35,60,${SPECIES[fish.sp].fight.kind === "plongée" && fight ? 0.15 : 0.45})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 7, 0, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(22, -7 + Math.sin(gameTime * 20) * 3);
        ctx.lineTo(22, 7 + Math.sin(gameTime * 20) * 3);
        ctx.fill();
        ctx.restore();
        if (fight) {
          ctx.strokeStyle = "rgba(255,255,255,.45)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(PX, PY, 12 + ((gameTime * 4) % 1) * 16, 0, 7);
          ctx.stroke();
        }
      }
      // Ligne : blanche, puis orange, puis rouge avec la tension
      const warning = reel && partie.outfit.rod === CURRENT_ROD ? fish.sv?.warn || 0 : 0;
      if (warning > 0) {
        const phase = 1 - warning / (fish.sv.warnWindow || 0.16);
        ctx.save();
        ctx.strokeStyle = "rgba(255,213,122," + (0.85 - phase * 0.5) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(PX, PY, 13 + phase * 22, 8 + phase * 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const ten = reel ? fish.ten : 0;
      const lc =
        warning > 0 ? "255,213,122" : ten < 0.5 ? "255,255,255" : ten < 0.75 ? "255,170,60" : "240,60,45";
      const trem = reel ? Math.sin(gameTime * 45) * (1 + ten * 3) : 0,
        sag = reel ? (1 - ten) * 14 : 10;
      ctx.strokeStyle = `rgba(${lc},${reel ? 0.95 : 0.7})`;
      ctx.lineWidth = reel ? 1.4 + ten * 1.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo((tipX + PX) / 2 + trem, (tipY + PY) / 2 + sag + trem, PX, PY);
      ctx.stroke();
      // Bouchon
      const elapsed = (fish.biteWindow || FISH_BITE_TIME) - fish.t,
        carved = partie.outfit.float === CORK_FLOAT;
      const dunk = bite
          ? Math.min(1, elapsed / (carved ? 0.075 : 0.16))
          : fish.nibA > 0
            ? Math.sin(((0.35 - fish.nibA) / 0.35) * Math.PI) * 0.45
            : 0,
        jit = reel ? Math.sin(gameTime * 25) * (1 + ten * 2) : 0;
      ctx.strokeStyle = "rgba(255,255,255,.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(PX, PY, 11 + ((gameTime * 1.5) % 1) * 14, 0, 7);
      ctx.stroke();
      ctx.globalAlpha = 1 - dunk * 0.7;
      const BR = 8.5 * (1 - dunk * 0.4);
      ctx.fillStyle = "rgba(0,30,50,.3)";
      ctx.beginPath();
      ctx.ellipse(PX + jit + 2, PY + 3, BR, BR * 0.6, 0, 0, 7);
      ctx.fill();
      if (carved) drawCarvedFloat(ctx, PX + jit, PY, BR, dunk);
      else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(PX + jit, PY, BR, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#e04a3c";
        ctx.beginPath();
        ctx.arc(PX + jit, PY, BR, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = "#5a1a10";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(PX + jit, PY, BR, 0, 7);
        ctx.stroke();
        ctx.fillStyle = "#3a2a1a";
        ctx.fillRect(PX + jit - 1, PY - BR - 4, 2, 4);
      }
      ctx.globalAlpha = 1;

      // Gros « ! »
      if (bite) {
        const k = 1 + Math.sin(elapsed * 20) * (carved ? 0.24 : 0.15);
        ctx.save();
        ctx.translate(X, Y - 34);
        ctx.scale(k, k);
        ctx.font = "900 38px Nunito, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 6;
        ctx.strokeStyle = "#0b3a5a";
        ctx.strokeText("!", 0, 0);
        ctx.fillStyle = "#ffd75e";
        ctx.fillText("!", 0, 0);
        ctx.restore();
      }
    }
    let tutoSeen = false;
    try {
      tutoSeen = lab08LocalStorage.getItem(progressKey("mer-tuto-peche")) === "1";
    } catch (e) {
      softErr(e);
    }
    let tutoNow = false;
    function drawHand(x, y) {
      // Doigt qui appuie, avec ondes, et flèche vers le haut
      const ph = (gameTime * 1.2) % 1,
        press = ph < 0.5;
      ctx.save();
      ctx.translate(x, y + (press ? 4 : 0));
      if (press) {
        ctx.strokeStyle = `rgba(255,255,255,${0.8 - ph * 1.4})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -34, 10 + ph * 40, 0, 7);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffe2c6";
      ctx.strokeStyle = "#8a5a3a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-11, -40, 22, 58, 11);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-30, 4, 60, 46, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.beginPath();
      ctx.roundRect(-6, -36, 12, 10, 5);
      ctx.fill();
      ctx.restore();
    }
    let dim = 0;
    function svZone() {
      return Math.min(
        0.66 + Math.min(0.06, outfitBonuses.zone),
        outfitBonuses.zone +
          (accHas("hamecon") ? 0.064 : 0) +
          0.25 +
          activeFishingRod().zone +
          Math.min(0.08, (partie.flevel - 1) * 0.008) +
          (buffs.fish > 0 ? 0.08 : 0),
      );
    }
    const CATCH_QUALITY = [
      { name: "Normale", price: 1 },
      { name: "Argent", price: 1.2 },
      { name: "Or", price: 1.45 },
    ];
    function catchQuality(S, pearl = partie.outfit.amulet === PEARL_AMULET) {
      const ratio = S.scored > 0 ? S.control / S.scored : 0;
      return ratio >= (pearl ? 0.82 : 0.89) ? 2 : ratio >= (pearl ? 0.6 : 0.68) ? 1 : 0;
    }
    function qualityOf(value) {
      return (Number.isInteger(value) && CATCH_QUALITY[value]) || CATCH_QUALITY[0];
    }
    function startSV() {
      const easy = partie.flevel <= 2 && fish.r === 0,
        fy = 0.34 + Math.random() * 0.32,
        Z = Math.min(0.72, svZone() + (easy ? 0.02 : 0));
      fish.sv = {
        easy,
        grace: easy ? 1.25 : 0.72,
        holdT: 0,
        wave: easy ? 2.4 : 1.2,
        waveFx: 0,
        fy,
        ty: fy,
        k: 2,
        next: easy ? 1.15 : 0.85,
        pos: Math.max(0, Math.min(1 - Z, fy - Z / 2)),
        v: 0,
        Z,
        c: easy ? 0.33 : 0.25,
        t: 0,
        perfect: true,
        scored: 0,
        control: 0,
        miss: 0,
        warn: 0,
        pending: null,
        surge: 0,
        chest: null,
        chestAt: Math.random() < 0.18 ? 1 + Math.random() * 2 : 0,
        // tempérament du poisson (affiché dès la touche) et prédateur qui peut venir voler la prise
        car: easy || fish.junk ? null : ["ruse", "furieux", "timide", "tenace"][(Math.random() * 4) | 0],
        sautT: 3 + Math.random() * 2,
        saut: 0,
        sautOk: true,
        pred:
          !easy && !fish.junk && Math.random() * REGLAGES.peche.predateurUnSur < 1
            ? { dans: 1.5 + Math.random() * 2, t: 0, dur: 0, a: Math.random() * 7 }
            : null,
      };
      fish.kgK = fish.sv.car === "tenace" ? 1.25 : 1;
      if (fish.lieu?.k === "epave") fish.kgK *= 1.3;
      if (fish.sv.car)
        popText(fish.bx, fish.by - 34, CARACTERES[fish.sv.car].nom, CARACTERES[fish.sv.car].col);
    }
    const CARACTERES = {
      ruse: { nom: "Rusé", col: "190,220,255", aide: "Il fait des feintes" },
      furieux: { nom: "Furieux", col: "255,160,120", aide: "Il saute : tiens bon pendant le saut" },
      timide: { nom: "Timide", col: "200,240,200", aide: "Il se décroche si tu le perds" },
      tenace: { nom: "Tenace", col: "255,215,140", aide: "Combat long · plus lourd" },
    };
    function advanceFishFight(S, F, rarity, dt) {
      if (dt <= 0) return;
      S.surge = Math.max(0, S.surge - dt);
      if (S.pending) {
        S.warn = Math.max(0, S.warn - dt);
        if (S.warn <= 0) {
          const P = S.pending;
          S.ty = P.y;
          S.k = P.speed;
          S.surge = P.duration;
          S.next = P.rest;
          S.pending = null;
          if (P.ring) S.ringFlashAt = S.t;
          const pp = fishPos();
          splashAt(pp.x, pp.y, 7, 0.8);
        }
      } else if ((S.next -= dt) <= 0) {
        const kind = F.kind,
          style = FISH_PROFILE[fish.sp][4],
          rhythm = SPECIES[fish.sp].rhythm;
        const strength = Math.min(1.32, 0.55 + rarity * 0.13 + (F.str || 1) * 0.17) * (S.easy ? 0.67 : 1);
        const lead = F.len || 0.8,
          pace = F.every || 1;
        let step = (0.14 + Math.random() * 0.18) * strength,
          speed = 2.5,
          duration = 0.42,
          rest = 0.75 + pace * 0.5;
        let sign = Math.random() < 0.5 ? -1 : 1;
        if (kind === "plongée") {
          sign = S.fy > 0.64 ? -1 : 1;
          step *= 1.55;
          speed = 4.7;
          duration = 0.62;
        } else if (kind === "zigzag") {
          sign = S.zz = -(S.zz || 1);
          step *= 1.2;
          speed = 4.1;
          rest = 0.5 + pace * 0.46;
          duration = 0.52;
        } else if (kind === "secousses") {
          step *= style === "silver" ? 0.72 : 1.04;
          speed = 5.8;
          rest = 0.36 + pace * 0.52;
          duration = 0.27;
        } else if (kind === "endurance" || style === "tuna") {
          step *= 1.55;
          speed = 3.5;
          rest = 0.72 + pace * 0.52;
          duration = Math.min(1.05, 0.65 + lead * 0.22);
        }
        if (rhythm === "bar") {
          S.beat = ((S.beat ?? -1) + 1) % 3;
          step = (S.beat === 2 ? 0.1 : 0.29) * strength;
          speed = 5;
          duration = 0.27;
          rest = S.beat === 2 ? 1.05 : 0.17;
        } else if (rhythm === "raie") {
          step = 0.44 * strength;
          speed = 4.5;
          duration = 0.68;
          rest = 1.35;
          sign = S.fy > 0.55 ? -1 : 1;
        } else if (rhythm === "thon") {
          step = 0.37 * strength;
          speed = 1.95;
          duration = 1.24;
          rest = 1.15;
        }
        if ((S.fy > 0.81 && sign > 0) || (S.fy < 0.19 && sign < 0)) sign = -sign;
        const ringSlows =
          equippedRelic(CAPTAIN_RING) &&
          (rarity === 4 || kind === "secousses" || kind === "zigzag" || kind === "plongée");
        const P = {
          y: Math.max(0.035, Math.min(0.965, S.fy + step * sign)),
          speed: speed * (S.easy ? 0.73 : 1) * (ringSlows ? 0.85 : 1),
          ring: ringSlows,
          duration,
          rest: duration + rest,
        };
        // rusé : une fois sur trois, il part d'abord du mauvais côté avant son vrai départ
        if (S.car === "ruse" && Math.random() < 0.35) {
          S.ty = Math.max(0.03, Math.min(0.97, S.fy - (P.y - S.fy) * 0.6));
          S.k = 7;
          S.surge = 0.2;
          S.pending = P;
          S.warn = 0.32;
          S.warnWindow = 0;
        } else if (step > 0.2 && !S.easy && partie.outfit.rod === CURRENT_ROD) {
          S.pending = P;
          S.warn = 0.25;
          S.warnWindow = S.warn;
          S.ty = S.fy;
          if (audioCtx) {
            noise(0.14, 0.035, kind === "plongée" ? 820 : kind === "endurance" ? 1600 : 2900);
            tone(420, 0.16, "triangle", 0.028, 0, 220);
          }
        } else {
          S.ty = P.y;
          S.k = P.speed;
          S.surge = P.duration;
          S.next = P.rest;
          if (P.ring) S.ringFlashAt = S.t;
        }
      }
      S.fy = Math.max(0, Math.min(1, S.fy + (S.ty - S.fy) * Math.min(1, dt * S.k)));
    }
    function drawFishBar(R0, CX, CY) {
      if (!fish.sv) return;
      const S = fish.sv;
      const innerEdge = Math.max(1, R0 - 11);
      const ang = (v) => Math.PI + v * Math.PI,
        P = (v, r) => [CX + Math.cos(ang(v)) * r, CY + Math.sin(ang(v)) * r];
      const inZ = S.fy >= S.pos - 0.01 && S.fy <= S.pos + S.Z + 0.01;
      ctx.save();
      // tempérament du poisson et course du prédateur, au-dessus de la jauge
      {
        ctx.textAlign = "center";
        ctx.font = "800 13px Nunito, system-ui, sans-serif";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(6,40,56,.9)";
        let ly = CY - R0 - 44;
        if (S.car) {
          const C = CARACTERES[S.car],
            txt = C.nom + " · " + C.aide;
          ctx.fillStyle = `rgb(${C.col})`;
          ctx.strokeText(txt, CX, ly);
          ctx.fillText(txt, CX, ly);
          ly -= 18;
        }
        if (S.pred && S.pred.dans <= 0) {
          const u = Math.min(1, S.pred.t / S.pred.dur),
            w = 120;
          ctx.fillStyle = "rgba(6,40,56,.75)";
          ctx.fillRect(CX - w / 2, ly - 6, w, 8);
          ctx.fillStyle = "#ff7a6a";
          ctx.fillRect(CX - w / 2, ly - 6, w * u, 8);
          // petit aileron qui avance sur la barre
          const fx = CX - w / 2 + w * u;
          ctx.fillStyle = "#3c4e5a";
          ctx.beginPath();
          ctx.moveTo(fx - 6, ly + 2);
          ctx.quadraticCurveTo(fx - 2, ly - 12, fx + 6, ly - 14);
          ctx.lineTo(fx + 4, ly + 2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#ffb4a8";
          ctx.strokeText("Prédateur !", CX, ly - 14);
          ctx.fillText("Prédateur !", CX, ly - 14);
        }
      }
      ctx.lineCap = "butt";
      // piste : bande d'eau sombre avec liseré d'écume
      ctx.strokeStyle = "rgba(4,24,36,.55)";
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.arc(CX, CY + 3, R0, Math.PI, 0);
      ctx.stroke();
      const g = ctx.createLinearGradient(CX - R0, 0, CX + R0, 0);
      g.addColorStop(0, "rgba(30,110,140,.9)");
      g.addColorStop(0.5, "rgba(50,150,175,.9)");
      g.addColorStop(1, "rgba(30,110,140,.9)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(CX, CY, R0, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = "rgba(235,250,255,.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(CX, CY, R0 + 11, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(CX, CY, innerEdge, Math.PI, 0);
      ctx.stroke();
      // petites vagues qui défilent dans la piste
      ctx.strokeStyle = `rgba(255,255,255,${0.25 + S.waveFx})`;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 7; i++) {
        const v = (i / 7 + gameTime * 0.12) % 1,
          [x, y] = P(v, R0 + Math.sin(gameTime * 3 + i) * 3);
        ctx.beginPath();
        ctx.arc(x, y, 3, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      // zone verte
      ctx.strokeStyle = inZ ? "rgba(120,230,120,.85)" : "rgba(120,210,120,.55)";
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.arc(CX, CY, R0, ang(S.pos), ang(S.pos + S.Z));
      ctx.stroke();
      ctx.strokeStyle = inZ ? "#e0ffd0" : "#9ad890";
      ctx.lineWidth = 2;
      for (const v of [S.pos, S.pos + S.Z]) {
        const [x1, y1] = P(v, innerEdge),
          [x2, y2] = P(v, R0 + 11);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      // coffre
      if (S.chest && !S.chest.got) {
        const [x, y] = P(S.chest.y, R0);
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = "#7a4a1a";
        rr(-7, -5, 14, 10, 2);
        ctx.fill();
        ctx.fillStyle = "#e8c040";
        ctx.fillRect(-7, -1, 14, 2);
        ctx.fillRect(-1.5, -2, 3, 4);
        ctx.restore();
        ctx.strokeStyle = "#ffd75e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * S.chest.p);
        ctx.stroke();
      }
      if (S.pending && partie.outfit.rod === CURRENT_ROD) {
        const [x, y] = P(S.pending.y, R0);
        ctx.strokeStyle = "#ffd685";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 7 + S.warn * 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      // poisson, orienté le long de l'arc
      {
        const [x, y] = P(S.fy, R0),
          c = RARITY[fish.r].c,
          wig = Math.sin(gameTime * 14) * 0.25;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang(S.fy) + Math.PI / 2 + wig);
        ctx.fillStyle = "rgba(0,0,0,.35)";
        ctx.beginPath();
        ctx.ellipse(1.5, 2, 9, 5, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = `rgb(${c})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 5, 0, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(-13, -5);
        ctx.lineTo(-13, 5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,.5)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 5, 0, 0, 7);
        ctx.stroke();
        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(5, -1.2, 1.3, 0, 7);
        ctx.fill();
        ctx.restore();
      }
      // anneau intérieur : la prise se remplit
      const c = S.c,
        col = c < 0.33 ? "#e85a3c" : c < 0.66 ? "#f0c040" : "#6ad86a",
        Ri = Math.max(1, R0 - 24);
      ctx.strokeStyle = "rgba(6,32,46,.7)";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(CX, CY, Ri, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(CX, CY, Ri, Math.PI, Math.PI + Math.PI * Math.max(0.001, c));
      ctx.stroke();
      // textes : parfait, tension
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(6,30,45,.85)";
      if (S.perfect && S.t > 1) {
        ctx.font = "900 12px Nunito, system-ui, sans-serif";
        ctx.strokeText("Parfait", CX, CY - R0 - 20);
        ctx.fillStyle = "#ffd75e";
        ctx.fillText("Parfait", CX, CY - R0 - 20);
      }
      if (S.holdT > 4.5) {
        const bl = Math.sin(gameTime * 22) > 0;
        ctx.font = "900 15px Nunito, system-ui, sans-serif";
        ctx.strokeText("LÂCHE, la ligne se tend !", CX, CY + 44);
        ctx.fillStyle = bl ? "#ffffff" : "#ff6a50";
        ctx.fillText("LÂCHE, la ligne se tend !", CX, CY + 44);
      } else if (S.pending && partie.outfit.rod === CURRENT_ROD) {
        const cue = S.pending.y > S.fy ? "Ruée →" : "← Ruée";
        ctx.font = "800 14px Nunito, system-ui, sans-serif";
        ctx.strokeText(cue, CX, CY + 44);
        ctx.fillStyle = "#ffd685";
        ctx.fillText(cue, CX, CY + 44);
      } else if (!inZ && S.t > 0.5) {
        const right = S.fy > S.pos + S.Z,
          bl = 0.75 + Math.sin(gameTime * 10) * 0.25;
        ctx.font = "900 16px Nunito, system-ui, sans-serif";
        const tx = right ? "Maintiens  ▶" : "◀  Lâche";
        ctx.strokeText(tx, CX, CY + 44);
        ctx.fillStyle = right ? `rgba(140,240,140,${bl})` : `rgba(255,215,94,${bl})`;
        ctx.fillText(tx, CX, CY + 44); // Aide visuelle
        const ed = right ? S.pos + S.Z : S.pos,
          [ax, ay] = P(ed, R0 + 18),
          aa = ang(ed) + (right ? Math.PI / 2 : -Math.PI / 2);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(aa);
        ctx.fillStyle = right ? "#8cf08c" : "#ffd75e";
        ctx.beginPath();
        ctx.moveTo(7, 0);
        ctx.lineTo(-4, -6);
        ctx.lineTo(-4, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.font = "800 12px Nunito, system-ui, sans-serif";
        const tx = "Maintiens pour mouliner · relâche pour donner du fil";
        ctx.strokeText(tx, CX, CY + 44);
        ctx.fillStyle = "#fff";
        ctx.fillText(tx, CX, CY + 44);
      }
      ctx.restore();
    }
    function rr(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function drawGauge() {
      if (fish.mode === "bite") {
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "900 18px Nunito, system-ui, sans-serif";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#153742";
        ctx.fillStyle = "#ffe3a1";
        ctx.strokeText("Touche pour ferrer", W / 2, H * 0.65);
        ctx.fillText("Touche pour ferrer", W / 2, H * 0.65);
        ctx.restore();
      }
      dim += ((fish.mode === "reel" ? 1 : 0) - dim) * 0.12;
      if (dim > 0.01) {
        ctx.fillStyle = `rgba(0,15,30,${0.25 * dim})`;
        ctx.fillRect(0, 0, W, H);
      }
      if (fish.mode !== "reel") {
        if (tutoNow) {
          tutoNow = false;
          tutoSeen = true;
          try {
            lab08LocalStorage.setItem(progressKey("mer-tuto-peche"), "1");
          } catch (e) {
            softErr(e);
          }
        }
        return;
      }
      if (!tutoSeen) tutoNow = true;
      // La jauge reste dans le repère de l'écran pendant la prise.
      const radius = Math.min(86, W * 0.2, H * 0.22),
        cx = W / 2,
        cy = H * 0.52;
      if (perfStreak > 0) {
        ctx.save();
        ctx.font = "900 15px Nunito, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(6,30,45,.85)";
        const ty = cy + 66;
        ctx.strokeText("Série ×" + perfStreak, cx, ty);
        ctx.fillStyle = "#ffd75e";
        ctx.fillText("Série ×" + perfStreak, cx, ty);
        ctx.restore();
      }
      drawFishBar(radius, cx, cy);
      if (tutoNow) drawHand(W * 0.38, H * 0.78);
    }

    // Ce que cette partie montre au reste du jeu
    return {
      fish,
      rodAng,
      rodTip,
      drawFootRod,
      drawBoatFishingGear,
      audio,
      tone,
      noise,
      ICON2,
      CARDS,
      glItems,
      seenCard,
      markCard,
      startAim,
      aimTarget,
      startCast,
      currentRodIndex,
      hasFishingSet,
      hookFish,
      drops,
      ripples,
      splashAt,
      drawWater,
      tryFish,
      cancelFish,
      fmtCm,
      fmtKg,
      drawStar,
      drawSpecies,
      FISH_XP,
      fxpEl,
      flvlEl,
      gainFishXp,
      zoneAt,
      habitat,
      pickSpecies,
      fishPos,
      updateFish,
      drawFishWorld,
      qualityOf,
      drawGauge,
    };
  })();
});