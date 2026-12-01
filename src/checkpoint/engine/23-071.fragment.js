

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= MONDE VIVANT : navires, rencontres rares, îles éphémères =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  let wevT = 40,
    whaleBuff = 0,
    whaleFollow = 0;

  const {
    updateWev,
    wevHit,
    drawWev,
    updateRumor,
    renderReefBounty,
    wreckBountyKill,
    rumorKill,
    rumorCatch,
    huntCounts,
    fishDepletion,
    noteCatch,
    updateDepletion,
    dailyEvent,
    evtOn,
    updateEvt,
    drawEvtWorld,
    drawEvtSky,
    auroreIci,
    drawCatchBoard,
    folkBrag,
    music,
    updateMusic,
    fear,
    updateFear,
    drawFearWorld,
    drawFearSky,
    combat,
    hitGalionLantern,
    onMonsterHit,
    updateTargets,
    navalSelectedPoint,
    setNavalTarget,
    tapMonster,
    drawReticle,
    eclatCollecte,
    drawTarget,
    DYING,
    dmgNum,
    updateJuice,
    orbPing,
    drawJuice,
    makeElite,
    MARSH,
    updateMarsh,
    gasAt,
    drawMarsh,
  } = (() => {
    // une nouveauté environ toutes les 2 minutes, au large du bateau
    const seaEncounters = [],
      SEA_ENCOUNTER_KINDS = [
        "trader",
        "distress",
        "smuggler",
        "whale",
        "dolphins",
        "turtle",
        "flyfish",
        "islet",
        "wreck",
        "raft",
      ];

    const WEV_NAME = {
      trader: "Un marchand itinérant croise au large",
      distress: "Un pêcheur en détresse fait des signaux",
      smuggler: "Un contrebandier file à toute allure !",
      whale: "Une baleine fait surface…",
      dolphins: "Des dauphins t’accompagnent !",
      turtle: "Une tortue géante nage tout près",
      flyfish: "Des poissons volants !",
      islet: "Un îlot de sable est apparu",
      wreck: "Une épave s’est échouée sur un banc",
      raft: "Un radeau abandonné dérive",
    };
    function wevSay(k) {
      toast.textContent = WEV_NAME[k];
      toast.style.color = "#bfe9ff";
      biomeBannerT = 2.4;
    }
    function wevSpot(dmin, dmax, m) {
      for (let k = 0; k < 30; k++) {
        const a = Math.random() * 7,
          d = dmin + Math.random() * (dmax - dmin),
          x = boat.x + Math.cos(a) * d,
          y = boat.y + Math.sin(a) * d;
        if (openWater(x, y, m || 60) && Math.hypot(x - HOME.x, y - HOME.y) > HOME.r + 250) return { x, y, a };
      }
      return null;
    }
    function spawnWev(force) {
      if (foot.on || partie.sinking) return;
      const k = force || pickOne(SEA_ENCOUNTER_KINDS);
      if (seaEncounters.some((e) => e.k === k)) return;
      const near = k === "dolphins" || k === "flyfish",
        p = near ? wevSpot(120, 220, 30) : wevSpot(500, 780, k === "islet" || k === "wreck" ? 120 : 60);
      if (!p) return;
      const e = {
        k,
        x: p.x,
        y: p.y,
        a: Math.random() * 7,
        t: 0,
        life: {
          islet: 1200,
          wreck: 900,
          raft: 600,
          trader: 150,
          distress: 240,
          smuggler: 90,
          whale: 80,
          dolphins: 35,
          turtle: 90,
          flyfish: 7,
        }[k],
        done: false,
        hits: 0,
        ph: Math.random() * 7,
      };
      if (k === "dolphins") e.pod = [0, 1, 2, 3].map((i) => ({ o: i * 1.6, r: 40 + i * 8 }));
      if (k === "flyfish")
        e.fl = Array.from({ length: 12 }, (_, i) => ({
          x: p.x + (Math.random() - 0.5) * 80,
          y: p.y + (Math.random() - 0.5) * 80,
          a: Math.atan2(boat.y - p.y, boat.x - p.x) + (Math.random() - 0.5) * 0.8,
          t: -Math.random() * 1.5,
        }));
      seaEncounters.push(e);
      wevSay(k);
      if (audioCtx) tone(700, 0.1, "sine", 0.04);
    }

    function slowB() {
      return Math.hypot(boat.vx, boat.vy) < 25;
    }
    function updateWev(dt) {
      wevT -= dt;
      whaleBuff = Math.max(0, whaleBuff - dt);
      if (wevT <= 0 && !calmStart()) {
        wevT = 90 + Math.random() * 60;
        if (seaEncounters.length < 3) spawnWev();
      }
      for (let i = seaEncounters.length - 1; i >= 0; i--) {
        const e = seaEncounters[i];
        e.t += dt;
        e.ph += dt;
        const d = Math.hypot(e.x - boat.x, e.y - boat.y);
        if (e.t > e.life || d > 2200) {
          seaEncounters.splice(i, 1);
          continue;
        }
        switch (e.k) {
          case "trader":
            e.x += Math.cos(e.a) * 18 * dt;
            e.y += Math.sin(e.a) * 18 * dt;
            if (!openWater(e.x + Math.cos(e.a) * 40, e.y + Math.sin(e.a) * 40, 30)) e.a += 1.5 * dt * 4;
            if (d < 70 && slowB() && !e.open && !paused) {
              e.open = true;
              openTrader(e);
            }
            if (d > 110) e.open = false;
            break;
          case "distress":
            if (!e.done && d < 60 && slowB()) {
              if (resCount("r:bois") >= 3) {
                removeRes("r:bois", 3);
                e.done = true;
                e.life = e.t + 20;
                let got = false;
                if (!hasMap()) {
                  const m = makeTreasure();
                  if (m && addItem("m:carte")) {
                    partie.tmap = m;
                    got = true;
                    toast.textContent = "Merci ! Voici une carte au trésor.";
                    setTimeout(openTreasureMap, 600);
                  }
                }
                if (!got) {
                  const g = 40 + ((Math.random() * 41) | 0);
                  partie.gold += g;
                  showGold();
                  toast.textContent = "Merci ! Il te donne " + g + " or.";
                }
                toast.style.color = "#ffe9b0";
                biomeBannerT = 2.6;
                buyFx();
              } else if (!e.ask) {
                e.ask = 1;
                toast.textContent = "Le pêcheur a besoin de 3 bois pour réparer";
                toast.style.color = "#ffe9b0";
                biomeBannerT = 2.4;
              }
            }
            if (d > 120) e.ask = 0;
            break;
          case "smuggler": {
            const flee = d < 520 ? Math.atan2(e.y - boat.y, e.x - boat.x) : e.a;
            e.a += angDiff(flee, e.a) * Math.min(1, dt * 1.5);
            const nx = e.x + Math.cos(e.a) * 112 * dt,
              ny = e.y + Math.sin(e.a) * 112 * dt;
            if (openWater(nx, ny, 30)) {
              e.x = nx;
              e.y = ny;
            } else e.a += 2 * dt;
            break;
          }
          case "whale":
            e.x += Math.cos(e.a) * 16 * dt;
            e.y += Math.sin(e.a) * 16 * dt;
            e.a += Math.sin(e.t * 0.2) * 0.05 * dt;
            if (d < 170) {
              whaleFollow += dt;
              if (whaleFollow > 8 && !e.done) {
                e.done = true;
                whaleBuff = 120;
                toast.textContent = "La baleine te porte chance : poissons rares plus fréquents (2 min)";
                toast.style.color = "#bfe9ff";
                biomeBannerT = 3;
                parrotSay("rare", true);
              }
            }
            break;
          case "dolphins": {
            e.x += (boat.x - e.x) * Math.min(1, dt * 2);
            e.y += (boat.y - e.y) * Math.min(1, dt * 2);
            break;
          }
          case "turtle":
            e.x += Math.cos(e.a) * 9 * dt;
            e.y += Math.sin(e.a) * 9 * dt;
            if (!e.done && d < 38) {
              e.done = true;
              lootRes(e.x, e.y - 14, "r:perle", 1);
              toast.textContent = "La tortue te laisse une perle";
              toast.style.color = "#ffe9b0";
              biomeBannerT = 2.4;
            }
            break;
          case "flyfish":
            for (const f of e.fl) {
              f.t += dt;
              if (f.t > 0 && f.t < 1.4) {
                f.x += Math.cos(f.a) * 150 * dt;
                f.y += Math.sin(f.a) * 150 * dt;
                if (!e.done && Math.hypot(f.x - boat.x, f.y - boat.y) < 26) {
                  e.done = true;
                  const sp = pickSpecies("L", biomeAt(boat.x, boat.y));
                  const [mn, mx] = SPECIES[sp].size,
                    cm = Math.round(mn + (mx - mn) * 0.2),
                    kg = Math.round(((SPECIES[sp].dens * cm * cm * cm) / 1e5) * 100) / 100;
                  if (addFish(sp, cm, kg, false)) {
                    popText(boat.x, boat.y - 20, "Un poisson saute à bord !", "150,230,255");
                    parrotSay("rare", true);
                  }
                }
              }
            }
            break;
          case "raft":
            e.x += Math.cos(weatherState.windA) * 8 * dt;
            e.y += Math.sin(weatherState.windA) * 8 * dt;
          case "islet":
          case "wreck":
            if (!e.done && d < (e.k === "raft" ? 42 : 60) && slowB()) {
              e.done = true;
              if (e.k === "islet") {
                chests.push({ x: e.x + 10, y: e.y - 4, r: Math.random() < 0.25 ? 2 : 1, ph: 0, keep: true });
                lootRes(e.x, e.y - 10, "r:bois", 2);
                lootRes(e.x, e.y - 24, "r:fruit", 2);
              } else if (e.k === "wreck") {
                lootRes(e.x, e.y - 10, "r:bois", 4 + ((Math.random() * 3) | 0));
                lootRes(e.x, e.y - 24, "r:fer", 1 + ((Math.random() * 2) | 0));
                if (Math.random() < 0.25) lootRes(e.x, e.y - 38, "r:appat2", 1);
              } else {
                lootRes(e.x, e.y - 10, "r:bois", 2 + ((Math.random() * 2) | 0));
                lootRes(e.x, e.y - 24, "r:fruit", 2);
                bottles.push({ x: e.x + 18, y: e.y, ph: 0 });
              }
              if (audioCtx) {
                tone(660, 0.08, "triangle", 0.05);
                tone(880, 0.1, "triangle", 0.05, 0.08);
              }
            }
            break;
        }
      }
    }
    // tirs sur le contrebandier : 3 touches -> il lâche une caisse
    function wevHit(b) {
      for (const e of seaEncounters) {
        if (e.k !== "smuggler" || e.done) continue;
        if (Math.hypot(b.x - e.x, b.y - e.y) < 18) {
          e.hits++;
          e.flash = 0.2;
          for (let p = 0; p < 8; p++)
            effects.push({
              x: b.x,
              y: b.y,
              vx: (Math.random() - 0.5) * 160,
              vy: (Math.random() - 0.5) * 160,
              life: 0.4,
              c: "255,200,80",
              r: 2.5,
            });
          if (e.hits >= 3) {
            e.done = true;
            e.life = e.t + 6;
            chests.push({ x: e.x, y: e.y, r: Math.random() < 0.4 ? 3 : 2, ph: 0, keep: true });
            toast.textContent = "Le contrebandier lâche sa cargaison !";
            toast.style.color = "#ffd27a";
            biomeBannerT = 2.4;
            shake = Math.max(shake, 0.15);
          }
          return true;
        }
      }
      return false;
    }
    function wevTarget() {
      for (const e of seaEncounters) if (e.k === "smuggler" && !e.done) return e;
      return null;
    }
    // marchand itinérant : petite fenêtre
    let traderE = null;
    function openTrader(e) {
      traderE = e;
      const box = document.getElementById("trader"),
        body = document.getElementById("trBody");
      body.innerHTML = "";
      const fish = partie.inventory.filter((x) => x.id[0] === "f"),
        val = fish.reduce((a, x) => a + Math.round(fishPrice(x) * 1.25), 0);
      body.appendChild(
        shopRow(
          "Vendre tout le poisson",
          "25 % de mieux qu’au port.",
          shopBtn(fish.length ? "Vendre · " + val + " or" : "Aucun poisson", fish.length > 0, () => {
            for (let i = partie.inventory.length - 1; i >= 0; i--)
              if (partie.inventory[i].id[0] === "f") {
                partie.gold += Math.round(fishPrice(partie.inventory[i]) * 1.25);
                partie.inventory.splice(i, 1);
              }
            showGold();
            buyFx();
            openTrader(e);
          }),
        ),
      );
      box.hidden = false;
      paused = true;
      touch = null;
    }
    function drawWev(ox, oy) {
      for (const e of seaEncounters) {
        const X = e.x + ox,
          Y = e.y + oy;
        if (X < -120 || Y < -120 || X > W + 120 || Y > H + 120) continue;
        const fade = Math.min(1, e.t * 0.8, (e.life - e.t) * 0.5);
        ctx.save();
        ctx.globalAlpha = Math.max(0, fade);
        switch (e.k) {
          case "trader":
          case "distress":
          case "smuggler": {
            const col =
              e.k === "trader"
                ? ["#c0392b", "#f2c230"]
                : e.k === "distress"
                  ? ["#8a6a48", "#e8dcc0"]
                  : ["#2a2a2e", "#4a4a52"];
            ctx.translate(X, Y);
            ctx.rotate(e.a);
            ctx.scale(1.35, 1.35);
            if (e.flash > 0) {
              e.flash -= lastDt;
              ctx.globalAlpha *= 0.5 + Math.sin(gameTime * 60) * 0.5;
            }
            ctx.fillStyle = "rgba(0,40,60,.25)";
            ctx.beginPath();
            ctx.ellipse(3, 4, 22, 9, 0, 0, 7);
            ctx.fill();
            ctx.save();
            ctx.translate(Math.sin(e.a) * 5, Math.cos(e.a) * 5);
            ctx.fillStyle = "#44342c";
            ctx.fill(hullPath(22, -20, 9));
            ctx.restore();
            ctx.fillStyle = e.k === "smuggler" ? "#2e2a26" : "#7a4a24";
            ctx.beginPath();
            ctx.moveTo(22, 0);
            ctx.quadraticCurveTo(10, -10, -18, -8);
            ctx.lineTo(-18, 8);
            ctx.quadraticCurveTo(10, 10, 22, 0);
            ctx.fill();
            ctx.fillStyle = e.k === "smuggler" ? "#4a4038" : "#b07a46";
            ctx.beginPath();
            ctx.moveTo(18, 0);
            ctx.quadraticCurveTo(8, -7, -15, -6);
            ctx.lineTo(-15, 6);
            ctx.quadraticCurveTo(8, 7, 18, 0);
            ctx.fill();
            if (e.k !== "distress") {
              ctx.fillStyle = col[0];
              ctx.beginPath();
              ctx.moveTo(2, -1);
              ctx.quadraticCurveTo(-4, -14, -10, -16);
              ctx.lineTo(-10, 14);
              ctx.quadraticCurveTo(-4, 14, 2, 1);
              ctx.fill();
              ctx.fillStyle = col[1];
              ctx.fillRect(-9, -12, 3, 24);
            } else {
              ctx.strokeStyle = "#6b4423";
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(0, -14);
              ctx.stroke();
              ctx.fillStyle = Math.sin(gameTime * 6) > 0 ? "#e8503a" : "#fff";
              ctx.beginPath();
              ctx.moveTo(0, -14);
              ctx.lineTo(9, -12 + Math.sin(gameTime * 8) * 2);
              ctx.lineTo(0, -9);
              ctx.fill();
              ctx.fillStyle = "#e9bf95";
              ctx.beginPath();
              ctx.arc(-6, 0, 3, 0, 7);
              ctx.fill();
            }
            ctx.restore();
            ctx.save();
            if (e.k === "trader") {
              ctx.globalAlpha = fade;
              drawIcon("coin", X, Y - 30 + Math.sin(gameTime * 2) * 2, 8);
            }
            if (e.k === "distress" && !e.done) {
              ctx.globalAlpha = fade;
              ctx.fillStyle = "rgba(6,40,56,.88)";
              ctx.beginPath();
              ctx.roundRect(X - 26, Y - 38, 52, 14, 7);
              ctx.fill();
              ctx.fillStyle = "#fff";
              ctx.font = "800 8px Nunito, system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText("Au secours ! 3 bois", X, Y - 31);
            }
            if (e.k === "smuggler" && !e.done) {
              for (let k = 0; k < 3; k++) {
                ctx.fillStyle = k < e.hits ? "#e8503a" : "rgba(255,255,255,.6)";
                ctx.beginPath();
                ctx.arc(X - 8 + k * 8, Y - 22, 2.6, 0, 7);
                ctx.fill();
              }
            }
            break;
          }
          case "whale": {
            const surf = (Math.sin(e.t * 0.5) + 1) / 2;
            ctx.translate(X, Y);
            ctx.rotate(e.a);
            ctx.globalAlpha *= 0.35 + surf * 0.5;
            ctx.fillStyle = surf > 0.6 ? "#3e5a6e" : "rgba(20,40,60,.6)";
            ctx.beginPath();
            ctx.ellipse(0, 0, 56, 20, 0, 0, 7);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-50, 0);
            ctx.lineTo(-74, -14);
            ctx.lineTo(-68, 0);
            ctx.lineTo(-74, 14);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            ctx.save();
            if (surf > 0.85 && Math.random() < 0.3)
              effects.push({
                x: e.x + Math.cos(e.a) * 30,
                y: e.y + Math.sin(e.a) * 30,
                vx: (Math.random() - 0.5) * 20,
                vy: -30 - Math.random() * 30,
                life: 0.9,
                c: "235,250,255",
                r: 3,
                grow: 1,
              });
            break;
          }
          case "dolphins":
            for (const q of e.pod) {
              const a = e.t * 1.6 + q.o,
                j = (Math.sin(e.t * 3 + q.o * 2) + 1) / 2,
                x = X + Math.cos(a) * q.r,
                y = Y + Math.sin(a) * q.r;
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate(a + Math.PI / 2);
              ctx.globalAlpha = fade * (0.4 + j * 0.6);
              ctx.fillStyle = "#6f8fa8";
              ctx.beginPath();
              ctx.ellipse(0, 0, 9, 3.2, 0, 0, 7);
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(-8, 0);
              ctx.lineTo(-12, -3);
              ctx.lineTo(-12, 3);
              ctx.fill();
              ctx.fillStyle = "#4f6f88";
              ctx.beginPath();
              ctx.moveTo(0, -1);
              ctx.lineTo(-3, -5);
              ctx.lineTo(-4, -1);
              ctx.fill();
              ctx.restore();
              if (j > 0.95 && Math.random() < 0.2)
                splashAt(e.x + Math.cos(a) * q.r, e.y + Math.sin(a) * q.r, 5, 0.5);
            }
            break;
          case "turtle":
            ctx.translate(X, Y);
            ctx.rotate(e.a);
            for (const [fx2, fy2] of [
              [8, -9],
              [8, 9],
              [-8, -8],
              [-8, 8],
            ]) {
              ctx.fillStyle = "#7a9a5a";
              ctx.beginPath();
              ctx.ellipse(fx2, fy2 + Math.sin(e.t * 3 + fx2) * 1.5, 5, 2.5, fy2 > 0 ? 0.6 : -0.6, 0, 7);
              ctx.fill();
            }
            ctx.fillStyle = "#8aa86a";
            ctx.beginPath();
            ctx.arc(16, 0, 5, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#5e7a3e";
            ctx.beginPath();
            ctx.ellipse(0, 0, 14, 11, 0, 0, 7);
            ctx.fill();
            ctx.strokeStyle = "#4a6030";
            ctx.lineWidth = 1;
            for (const r of [5, 9]) (ctx.beginPath(), ctx.ellipse(0, 0, r * 1.3, r, 0, 0, 7), ctx.stroke());
            ctx.fillStyle = "#3f8a52";
            for (let k = 0; k < 4; k++) {
              ctx.beginPath();
              ctx.ellipse(-6 + k * 4, -3 + (k % 2) * 5, 2.5, 1, k, 0, 7);
              ctx.fill();
            }
            break;
          case "flyfish":
            for (const f of e.fl) {
              if (f.t < 0 || f.t > 1.4) continue;
              const h = Math.sin((f.t / 1.4) * Math.PI) * 14;
              ctx.save();
              ctx.translate(f.x + ox, f.y + oy - h);
              ctx.rotate(f.a);
              ctx.fillStyle = "#9ad0f0";
              ctx.beginPath();
              ctx.ellipse(0, 0, 5, 1.6, 0, 0, 7);
              ctx.fill();
              ctx.fillStyle = "rgba(220,240,255,.85)";
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(-3, -6);
              ctx.lineTo(-1, 0);
              ctx.lineTo(-3, 6);
              ctx.fill();
              ctx.restore();
            }
            break;
          case "islet":
          case "wreck":
            ctx.fillStyle = "rgba(240,225,170,.35)";
            ctx.beginPath();
            ctx.ellipse(X, Y, 62, 40, 0.2, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#ecd394";
            ctx.beginPath();
            ctx.ellipse(X, Y, 46, 28, 0.2, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#f6e3ad";
            ctx.beginPath();
            ctx.ellipse(X - 4, Y - 3, 34, 19, 0.2, 0, 7);
            ctx.fill();
            if (e.k === "islet") {
              ctx.save();
              ctx.translate(X - 10, Y + 4);
              ctx.scale(0.68, 0.68);
              ctx.drawImage(stTrunk(0, 0), -22, -58, 44, 64);
              ctx.drawImage(stCanopy(0, 0, season() === 2), stBend(0, 0) - 42, -74, 84, 68);
              ctx.restore();
            } else wreck(ctx, X + 4, Y, 0.63, 0.5);
            if (!e.done) {
              ctx.fillStyle = "#fff";
              ctx.globalAlpha *= 0.6 + 0.4 * Math.sin(gameTime * 3);
              ctx.beginPath();
              ctx.arc(X + 16, Y - 14, 3, 0, 7);
              ctx.fill();
            }
            break;
          case "raft":
            ctx.translate(X, Y);
            ctx.rotate(e.ph * 0.05);
            ctx.fillStyle = "rgba(0,40,60,.25)";
            ctx.fillRect(-13, -9, 28, 20);
            ctx.fillStyle = "#a8743e";
            for (let k = 0; k < 5; k++) ctx.fillRect(-14, -10 + k * 4, 28, 3.4);
            ctx.fillStyle = "#6b4423";
            ctx.fillRect(-10, -11, 2, 22);
            ctx.fillRect(8, -11, 2, 22);
            if (!e.done) {
              ctx.fillStyle = "#8a6a48";
              ctx.fillRect(-4, -4, 7, 6);
              ctx.fillStyle = "#9ad0c0";
              ctx.beginPath();
              ctx.ellipse(6, 4, 3, 1.4, 0.4, 0, 7);
              ctx.fill();
            }
            break;
        }
        ctx.restore();
      }
    }

    // ================= MONDE QUI SURPREND : rumeurs, migrations, épuisement, grands événements =================
    // --- rumeurs : une par jour, annoncée au port par un villageois ---
    const RUMOR_TXT = {
      gold: "Un poisson doré nage près d’ici, marqué « ? » sur ta carte !",
      wanted: "Un monstre terrorise les eaux marquées « ? ». Prime à la clé !",
      lost: "Un coffre a coulé à l’endroit marqué « ? » sur ta carte.",
    };
    function rumorDay() {
      return Math.floor(partie.dayT / DAY_LENGTH);
    }
    function makeRumor(kind = pickOne(["gold", "wanted", "lost"])) {
      for (let k = 0; k < 60; k++) {
        const a = Math.random() * 7,
          d = kind === "wanted" ? 2850 + Math.random() * 1200 : 900 + Math.random() * 1700;
        const x = HOME.x + Math.cos(a) * d,
          y = HOME.y + Math.sin(a) * d;
        if (x < 200 || y < 200 || x > WORLD - 200 || y > WORLD - 200 || !openWater(x, y, 120)) continue;
        if (kind === "wanted" && encounterTier(x, y) < 2) continue;
        return { k: kind, x, y, day: rumorDay(), told: false, done: false, spawned: false };
      }
      return null;
    }
    function updateRumor(dt) {
      if (calmStart()) return;
      if (!partie.RUMOR || partie.RUMOR.day !== rumorDay()) partie.RUMOR = makeRumor();
      if (!partie.RUMOR) return;
      if (
        partie.RUMOR.k === "wanted" &&
        !partie.RUMOR.done &&
        encounterTier(partie.RUMOR.x, partie.RUMOR.y) < 1
      ) {
        const moved = makeRumor("wanted");
        if (!moved) return;
        partie.RUMOR = { ...moved, told: partie.RUMOR.told };
      }
      if (!partie.RUMOR.told && (docked() || (foot.on && foot.is.home))) {
        partie.RUMOR.told = true;
        toast.textContent = "Rumeur : " + RUMOR_TXT[partie.RUMOR.k];
        toast.style.color = "#ffd27a";
        biomeBannerT = 4;
        const all = [...MARKET.folk, ...(partie.vStage >= 3 ? village.folk : [])];
        if (all.length) {
          villagerTalk.who = pickOne(all);
          villagerTalk.txt = "Psst… tu connais la rumeur ?";
          villagerTalk.t = 3.4;
          villagerTalk.next = 10;
        }
      }
      if (!partie.RUMOR.told || partie.RUMOR.done) return;
      const d = Math.hypot(boat.x - partie.RUMOR.x, boat.y - partie.RUMOR.y);
      if (partie.RUMOR.k === "lost" && !partie.RUMOR.spawned && d < 600) {
        partie.RUMOR.spawned = true;
        chests.push({
          x: partie.RUMOR.x,
          y: partie.RUMOR.y,
          r: Math.random() < 0.35 ? 4 : 3,
          ph: 0,
          keep: true,
          rumor: true,
        });
      }
      if (partie.RUMOR.k === "lost" && partie.RUMOR.spawned && !chests.some((c) => c.rumor)) {
        partie.RUMOR.done = true;
      }
      if (partie.RUMOR.k === "wanted" && !partie.RUMOR.spawned && !foot.on && !partie.sinking && d < 650) {
        const b = biomeAt(partie.RUMOR.x, partie.RUMOR.y);
        const tier = Math.min(encounterTier(boat.x, boat.y), encounterTier(partie.RUMOR.x, partie.RUMOR.y));
        const c = SEA_MONSTER_TYPES.map((M, i) => [M, i]).filter(
          ([M]) => M.b === b && M.tier >= 1 && M.tier <= Math.min(tier, 2) && !M.grp,
        );
        if (c.length) {
          const ty = pickOne(c)[1];
          for (let q = 0; q < 60 && !partie.RUMOR.spawned; q++) {
            const ty2 = q < 30 ? ty : pickOne(c)[1],
              a = Math.random() * 7,
              r = 80 + Math.random() * 320,
              x = partie.RUMOR.x + Math.cos(a) * r,
              y = partie.RUMOR.y + Math.sin(a) * r;
            if (!monsterCanGo(ty2, x, y)) continue;
            const m = makeMonster(ty2, x, y, a, distMult(x, y) * 1.2);
            m.wanted = true;
            m.aggro = 30;
            serpents.push(m);
            partie.RUMOR.spawned = true;
          }
        }
      }
    }
    function renderReefBounty(parent) {
      const state = partie.VOYAGE.bounty;
      const button =
        state === "ready"
          ? shopBtn("Encaisser", true, () => {
              if (partie.VOYAGE.bounty !== "ready") return;
              partie.VOYAGE.bounty = "done";
              partie.gold += 140;
              showGold();
              saveGame();
              renderShop();
            })
          : !state
            ? shopBtn("Accepter", true, () => {
                partie.VOYAGE.bounty = "active";
                saveGame();
                renderShop();
              })
            : null;
      parent.appendChild(
        shopRow(
          "Prime · Requin de l’épave",
          "Vaincs le requin des récifs de la première épave sans subir de dégâts pendant le combat.",
          button,
          state === "done"
            ? "Prime payée"
            : state === "ready"
              ? "Prime à encaisser · 140 or"
              : state === "active"
                ? "Prime active · 140 or"
                : "140 or",
        ),
      );
    }
    function wreckBountyKill(s) {
      if (!s.wreckPatrol || partie.VOYAGE.bounty !== "active") return;
      if (s.bountyDamaged || partie.boatHp < hpMax() - 0.01) {
        sea202Notice("Prime · recommence avec une coque intacte au prochain retour du requin.");
        return;
      }
      partie.VOYAGE.bounty = "ready";
      sea202Notice("Prime réussie · récupère 140 or au comptoir.");
    }
    function rumorKill(s) {
      if (!s.wanted || !partie.RUMOR) return;
      partie.RUMOR.done = true;
      const g = Math.round(200 * (s.mu || 1));
      partie.gold += g;
      showGold();
      lootRes(s.segs[0].x, s.segs[0].y - 30, "r:fer", 5);
      victory("PRIME !", "+" + g + " or");
    }
    function rumorCatch() {
      if (
        !partie.RUMOR ||
        partie.RUMOR.k !== "gold" ||
        partie.RUMOR.done ||
        !partie.RUMOR.told ||
        Math.hypot(boat.x - partie.RUMOR.x, boat.y - partie.RUMOR.y) > 220
      )
        return false;
      partie.RUMOR.done = true;
      return true;
    }
    // --- zones de pêche qui s'épuisent (cases de 600) et monstres qui se raréfient ---
    const fishingSpotDepletion = {},
      huntCounts = {};
    function depKey(x, y) {
      return ((x / 600) | 0) + "," + ((y / 600) | 0);
    }
    function fishDepletion(x, y) {
      return Math.min(1, (fishingSpotDepletion[depKey(x, y)] || 0) / 8);
    }
    function noteCatch(x, y) {
      const k = depKey(x, y);
      fishingSpotDepletion[k] = (fishingSpotDepletion[k] || 0) + 1;
      if (fishingSpotDepletion[k] === 6) {
        toast.textContent = "Les poissons se font rares ici… essaie ailleurs";
        toast.style.color = "#bfe9ff";
        biomeBannerT = 2.6;
      }
    }
    function updateDepletion(dt) {
      const r = (dt * 8) / DAY_LENGTH;
      for (const k in fishingSpotDepletion) {
        fishingSpotDepletion[k] -= r;
        if (fishingSpotDepletion[k] <= 0) delete fishingSpotDepletion[k];
      }
      for (const k in huntCounts) {
        huntCounts[k] *= Math.exp(-dt / (DAY_LENGTH * 1.5));
        if (huntCounts[k] < 0.05) delete huntCounts[k];
      }
    }
    // --- grands événements (un tous les 3 à 4 jours de jeu) ---
    const dailyEvent = { k: null, end: 0, next: DAY_EVT0(), freeSpin: 0, floats: [] };
    function DAY_EVT0() {
      return 600 * (3 + Math.random());
    }
    const EVT_TXT = {
      aurora: "Une aurore boréale illumine les mers glacées : les poissons lumineux y abondent !",
      eruption: "Le volcan entre en éruption dans les mers volcaniques ! Du fer flotte sur l’eau…",
      bigtide: "Marée exceptionnelle : la mer se retire très loin !",
      fireflies: "C’est la nuit des lucioles ! Un tour de roue t’attend au comptoir.",
    };
    function evtOn(k) {
      return dailyEvent.k === k && partie.dayT < dailyEvent.end;
    }
    function startEvt(k) {
      dailyEvent.k = k;
      dailyEvent.end = partie.dayT + (k === "bigtide" ? 240 : 300);
      if (k === "fireflies") dailyEvent.freeSpin = 1;
      toast.textContent = EVT_TXT[k];
      toast.style.color = "#ffd27a";
      biomeBannerT = 4;
      if (audioCtx) {
        tone(660, 0.2, "sine", 0.05);
        tone(990, 0.3, "sine", 0.05, 0.15);
      }
    }
    function updateEvt(dt) {
      if (dailyEvent.k && partie.dayT >= dailyEvent.end) {
        dailyEvent.k = null;
        dailyEvent.floats.length = 0;
      }
      if (!dailyEvent.k && partie.dayT >= dailyEvent.next) {
        dailyEvent.next = partie.dayT + DAY_LENGTH * (3 + Math.random());
        const night = isNight(),
          opts = ["eruption", "bigtide"];
        if (night) opts.push("aurora", "fireflies");
        startEvt(pickOne(opts));
      }
      if (evtOn("eruption") && biomeAt(boat.x, boat.y) === 3) {
        if (dailyEvent.floats.length < 5 && Math.random() < dt / 6) {
          const p = wevSpot(150, 420, 30);
          if (p) dailyEvent.floats.push({ x: p.x, y: p.y, ph: 0 });
        }
        if (Math.random() < dt * 14)
          effects.push({
            x: boat.x + (Math.random() - 0.5) * W,
            y: boat.y - H * 0.5 + Math.random() * H * 0.3,
            vx: (Math.random() - 0.5) * 20,
            vy: 60 + Math.random() * 50,
            life: 2.4,
            c: Math.random() < 0.5 ? "255,140,50" : "255,90,30",
            r: 1.6,
          });
      }
      for (let i = dailyEvent.floats.length - 1; i >= 0; i--) {
        const f = dailyEvent.floats[i];
        f.ph += dt;
        if (Math.hypot(f.x - boat.x, f.y - boat.y) < 30) {
          dailyEvent.floats.splice(i, 1);
          lootRes(f.x, f.y - 10, "r:fer", 1);
        }
      }
    }
    function drawEvtWorld(ox, oy) {
      for (const m of serpents) {
        if (!m.wanted || m.hidden) continue;
        const h = m.segs[0],
          X = h.x + ox,
          Y = h.y + oy - 28 + Math.sin(gameTime * 3) * 2;
        ctx.fillStyle = "#ffd23f";
        ctx.strokeStyle = "#6a3a10";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(X - 8, Y + 4);
        ctx.lineTo(X - 8, Y - 3);
        ctx.lineTo(X - 4, Y + 1);
        ctx.lineTo(X, Y - 6);
        ctx.lineTo(X + 4, Y + 1);
        ctx.lineTo(X + 8, Y - 3);
        ctx.lineTo(X + 8, Y + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (partie.RUMOR && partie.RUMOR.told && !partie.RUMOR.done && partie.RUMOR.k === "gold") {
        const X = partie.RUMOR.x + ox,
          Y = partie.RUMOR.y + oy;
        if (X > -100 && Y > -100 && X < W + 100 && Y < H + 100) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          for (let k = 0; k < 6; k++) {
            const a = gameTime * 0.8 + k,
              x = X + Math.cos(a) * 40 * Math.sin(gameTime * 0.5 + k),
              y = Y + Math.sin(a * 1.3) * 30;
            ctx.globalAlpha = 0.6;
            ctx.drawImage(softDot("255,215,80"), x - 8, y - 8, 16, 16);
          }
          ctx.restore();
        }
      }
      for (const f of dailyEvent.floats) {
        const X = f.x + ox,
          Y = f.y + oy + Math.sin(f.ph * 2) * 1.5;
        ctx.fillStyle = "rgba(0,0,0,.2)";
        ctx.beginPath();
        ctx.ellipse(X + 2, Y + 3, 7, 4, 0, 0, 7);
        ctx.fill();
        drawResIcon(ctx, X, Y, 0.9, "r:fer");
        if (Math.sin(gameTime * 4 + f.ph) > 0.8) {
          ctx.strokeStyle = "rgba(255,255,255,.8)";
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(X - 5, Y - 6);
          ctx.lineTo(X + 5, Y - 6);
          ctx.moveTo(X, Y - 11);
          ctx.lineTo(X, Y - 1);
          ctx.stroke();
        }
      }
      if (evtOn("fireflies") && darkness() > 0.3) {
        const n = 60;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < n; i++) {
          const a = hash(i, 3.1) * 7,
            r = HOME.r * (0.3 + hash(i, 5.7) * 0.7),
            x =
              HOME.x +
              Math.cos(a + gameTime * 0.05 * ((i % 3) + 1)) * r +
              Math.sin(gameTime * 0.7 + i) * 10 +
              ox,
            y =
              HOME.y +
              Math.sin(a + gameTime * 0.05 * ((i % 3) + 1)) * r +
              Math.cos(gameTime * 0.9 + i) * 8 +
              oy;
          ctx.globalAlpha = 0.6 + 0.4 * Math.sin(gameTime * 3 + i * 1.7);
          ctx.drawImage(softDot("210,255,120"), x - 9, y - 9, 18, 18);
          ctx.fillStyle = "#f4ffc0";
          ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        }
        ctx.restore();
      }
    }
    // l'aurore boréale ne se voit que dans les mers glacées (biome 2), pas sous les tropiques
    function auroreIci() {
      return evtOn("aurora") && biomeAt(foot.on ? foot.x : boat.x, foot.on ? foot.y : boat.y) === 2;
    }
    function drawEvtSky() {
      if (!auroreIci()) return;
      const dk = darkness();
      if (dk < 0.2) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < 3; k++) {
        const y0 = 150 + k * 55,
          g = ctx.createLinearGradient(0, y0 - 40, 0, y0 + 90);
        const c = ["80,255,170", "120,200,255", "190,120,255"][k];
        g.addColorStop(0, `rgba(${c},0)`);
        g.addColorStop(0.35, `rgba(${c},${0.24 * dk * (0.75 + 0.25 * Math.sin(gameTime * 0.7 + k))})`);
        g.addColorStop(1, `rgba(${c},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, y0 + 90);
        for (let x = 0; x <= W; x += 20)
          ctx.lineTo(
            x,
            y0 +
              Math.sin(x * 0.012 + gameTime * 0.4 + k * 2) * 26 +
              Math.sin(x * 0.031 - gameTime * 0.3) * 10,
          );
        ctx.lineTo(W, y0 + 90);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    // --- tableau des plus belles prises au marché (le village réagit) ---
    // Au bout du ponton : une potence où pend, au bout d'une corde, le plus gros poisson jamais pêché (record de poids).
    // Il se balance un peu ; deux mouettes tournent autour. (Remplace l'ancien panneau « Records ».)
    function drawCatchBoard(ox, oy) {
      let sp = -1,
        kg = 0;
      for (const [k, e] of Object.entries(partie.flog))
        if (e.bestKg > kg) {
          kg = e.bestKg;
          sp = +k;
        }
      if (sp < 0 || !SPECIES[sp]) return;
      const PX = DOCK.x - 38,
        PY = HOME.y - 12,
        X = PX + ox,
        Y = PY + oy;
      if (X < -80 || Y < -120 || X > W + 80 || Y > H + 60) return;
      drawAtDepth(PX, PY, 26, () => {
        const OL = "#3e3024",
          H0 = 52, // hauteur du poteau
          L = 20, // longueur du bras
          bx = X + L,
          by = Y - H0 + 4,
          swing = Math.sin(gameTime * 1.3) * 0.09 + Math.sin(gameTime * 0.37) * 0.04 - ventCommun().x * 0.12,
          corde = 14;
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        // ombre au sol
        ctx.fillStyle = "rgba(0,30,45,.25)";
        ctx.beginPath();
        ctx.ellipse(X + 3, Y + 2, 5, 2, 0, 0, 7);
        ctx.fill();
        // poteau, bras et jambe de force
        ctx.fillStyle = "#6d4c32";
        ctx.strokeStyle = OL;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.rect(X - 2.2, Y - H0, 4.4, H0);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.rect(X - 2, Y - H0, L + 4, 3.6);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#5a3e28";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(X + 1, Y - H0 + 14);
        ctx.lineTo(X + 11, Y - H0 + 3);
        ctx.stroke();
        // corde et poisson, pendu par la queue (tête en bas)
        ctx.translate(bx, by);
        ctx.rotate(swing);
        ctx.strokeStyle = "#c9a46a";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, corde);
        ctx.stroke();
        ctx.fillStyle = "#b08a50";
        ctx.beginPath();
        ctx.arc(0, corde, 1.6, 0, 7);
        ctx.fill();
        ctx.translate(0, corde + 13);
        ctx.rotate(-Math.PI / 2);
        drawSpecies(ctx, 0, 0, 0.95, sp, 0);
        ctx.restore();
        // mouettes attirées par le poisson
        for (let i = 0; i < 2; i++) {
          const a = gameTime * (0.7 + i * 0.25) + i * 3.1,
            gx = bx + Math.cos(a) * (26 + i * 8),
            gy = by + 8 + Math.sin(a) * (9 + i * 3) - 18,
            f = Math.sin(gameTime * 9 + i * 2);
          ctx.save();
          ctx.translate(gx, gy);
          ctx.scale(Math.cos(a) > 0 ? -1 : 1, 1);
          ctx.strokeStyle = "#f6f4ee";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-6, f * 2.4);
          ctx.quadraticCurveTo(-3, -2 - f, 0, 0);
          ctx.quadraticCurveTo(3, -2 - f, 6, f * 2.4);
          ctx.stroke();
          ctx.strokeStyle = "#7d8a92";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-6, f * 2.4);
          ctx.lineTo(-4.6, f * 1.6 - 0.6);
          ctx.moveTo(6, f * 2.4);
          ctx.lineTo(4.6, f * 1.6 - 0.6);
          ctx.stroke();
          ctx.fillStyle = "#f6f4ee";
          ctx.beginPath();
          ctx.ellipse(0, 0.6, 2.2, 1.2, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#e8a23a";
          ctx.fillRect(1.8, 0.2, 1.4, 0.7);
          ctx.restore();
        }
      });
    }
    function folkBrag() {
      const L = [];
      const killed = Object.keys(partie.bkill)
        .map(Number)
        .filter((k) => SEA_MONSTER_TYPES[k] && SEA_MONSTER_TYPES[k].tier >= 2);
      if (killed.length) {
        const k = pickOne(killed);
        L.push(
          "C’est toi qui as vaincu " +
            (/^[AEIOUÉH]/.test(SEA_MONSTER_TYPES[k].name) ? "l’" : "le ") +
            SEA_MONSTER_TYPES[k].name.toLowerCase() +
            " ?",
        );
      }
      const tot = Object.values(partie.flog).reduce((a, e) => a + e.n, 0);
      if (tot >= 20) L.push(tot + " poissons ? Tu vas vider la mer !");
      const best = Object.entries(partie.flog).sort((a, b) => b[1].bestKg - a[1].bestKg)[0];
      if (best && best[1].bestKg > 0)
        L.push(
          "Il paraît que tu as sorti un " +
            SPECIES[+best[0]].name.toLowerCase() +
            " de " +
            fmtKg(best[1].bestKg) +
            " !",
        );
      if (partie.ODD_SEEN.length) L.push("Tu collectionnes les vieilles bottes, maintenant ?");
      if (evtOn("fireflies")) L.push("Quelle belle fête ce soir !", "Danse avec nous, aventurier !");
      return L;
    }

    // ================= MUSIQUE ADAPTATIVE (générée en direct) =================
    // 4 ambiances : calme en mer, tendue au combat, festive au village, mystérieuse la nuit ; fondu enchaîné entre elles
    const music = { out: null, g: {}, mood: "calm", step: 0, nextT: 0, bar: 0, lastNote: 0 };
    const MOODS = {
      calm: {
        bpm: 72,
        root: 62,
        scale: [0, 2, 4, 7, 9],
        chords: [
          [0, 4, 7],
          [-3, 0, 4],
          [-7, -3, 0],
          [-5, -1, 2],
        ],
        lead: "triangle",
        dens: 0.45,
      },
      combat: {
        bpm: 132,
        root: 50,
        scale: [0, 3, 5, 7, 10],
        chords: [
          [0, 3, 7],
          [0, 3, 7],
          [-2, 2, 5],
          [-4, 0, 3],
        ],
        lead: "sawtooth",
        dens: 0.7,
      },
      village: {
        bpm: 112,
        root: 67,
        scale: [0, 2, 4, 5, 7, 9],
        chords: [
          [0, 4, 7],
          [5, 9, 12],
          [7, 11, 14],
          [0, 4, 7],
        ],
        lead: "square",
        dens: 0.6,
      },
      night: {
        bpm: 54,
        root: 57,
        scale: [0, 2, 3, 7, 8],
        chords: [
          [0, 3, 7],
          [-4, 0, 3],
          [-2, 2, 5],
          [-5, -2, 2],
        ],
        lead: "sine",
        dens: 0.25,
      },
    };
    function musInit() {
      const a = audioCtx;
      music.out = a.createGain();
      music.out.gain.value = volumes.mus * 0.5;
      music.out.connect(a.destination);
      for (const k in MOODS) {
        const g = a.createGain();
        g.gain.value = k === music.mood ? 1 : 0;
        g.connect(music.out);
        music.g[k] = g;
      }
      music.nextT = a.currentTime + 0.2;
    }
    const midiToFreq = (n) => 440 * Math.pow(2, (n - 69) / 12);
    function playMusicNote(bus, f, t0, dur, type, vol, att) {
      const a = audioCtx,
        o = a.createOscillator(),
        g = a.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + (att || 0.02));
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);
      o.connect(g).connect(bus);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    }
    function playMusicDrum(bus, t0, kind, vol) {
      const a = audioCtx;
      if (kind === "kick") {
        const o = a.createOscillator(),
          g = a.createGain();
        o.frequency.setValueAtTime(130, t0);
        o.frequency.exponentialRampToValueAtTime(40, t0 + 0.15);
        g.gain.setValueAtTime(vol, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
        o.connect(g).connect(bus);
        o.start(t0);
        o.stop(t0 + 0.25);
      } else {
        if (!FL_NOISE) {
          const n = (a.sampleRate * 0.3) | 0;
          FL_NOISE = a.createBuffer(1, n, a.sampleRate);
          const d = FL_NOISE.getChannelData(0);
          for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        }
        const ns = a.createBufferSource(),
          f = a.createBiquadFilter(),
          g = a.createGain();
        ns.buffer = FL_NOISE;
        f.type = "highpass";
        f.frequency.value = kind === "hat" ? 7000 : 1800;
        g.gain.setValueAtTime(vol, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + (kind === "hat" ? 0.05 : 0.12));
        ns.connect(f).connect(g).connect(bus);
        ns.start(t0);
        ns.stop(t0 + 0.2);
      }
    }
    function wantMood() {
      if (
        serpents.some(
          (m) => !m.hidden && Math.hypot(m.segs[0].x - boat.x, m.segs[0].y - boat.y) < 520 && !foot.on,
        )
      )
        return "combat";
      if (
        docked() ||
        (foot.on && foot.is && foot.is.home) ||
        Math.hypot(boat.x - HOME.x, boat.y - HOME.y) < HOME.r + 260
      )
        return isNight() && !evtOn("fireflies") ? "night" : "village";
      return isNight() ? "night" : "calm";
    }
    function updateMusic(dt) {
      if (!audioCtx || audioCtx.state !== "running") return;
      if (!music.out) musInit();
      const a = audioCtx,
        now = a.currentTime;
      const want = wantMood();
      if (want !== music.mood) {
        music.mood = want;
        for (const k in music.g)
          music.g[k].gain.setTargetAtTime(
            k === want ? 1 : 0,
            now,
            k === "combat" || want === "combat" ? 0.4 : 1.6,
          );
      }
      const duck = crew.playing > 0 || (paused && !document.getElementById("shop").hidden) ? 0.15 : 1;
      music.out.gain.setTargetAtTime(
        volumes.mus * 0.5 * duck * (1 - (typeof fear !== "undefined" ? fear.v * 0.3 : 0)),
        now,
        0.3,
      );
      const M = MOODS[music.mood],
        sp = 60 / M.bpm / 2,
        bus = music.g[music.mood];
      while (music.nextT < now + 0.3) {
        const tt = music.nextT,
          st = music.step % 16,
          ch = M.chords[(music.step >> 4) % 4],
          r = M.root;
        if (st === 0)
          for (const n of ch)
            playMusicNote(
              bus,
              midiToFreq(r - 12 + n),
              tt,
              sp * 15,
              music.mood === "night" ? "sine" : "triangle",
              music.mood === "combat" ? 0.05 : 0.06,
              music.mood === "night" ? 0.6 : 0.08,
            );
        if (music.mood === "combat") {
          if (st % 2 === 0)
            playMusicNote(bus, midiToFreq(r - 12 + (st % 8 < 4 ? 0 : ch[0])), tt, sp * 0.9, "sawtooth", 0.07);
          if (st % 4 === 0) playMusicDrum(bus, tt, "kick", 0.5);
          if (st % 4 === 2) playMusicDrum(bus, tt, "snare", 0.18);
          playMusicDrum(bus, tt, "hat", 0.05);
        }
        if (music.mood === "village") {
          if (st % 4 === 0) playMusicNote(bus, midiToFreq(r - 24 + ch[0]), tt, sp * 1.6, "triangle", 0.1);
          if (st % 4 === 2) playMusicNote(bus, midiToFreq(r - 12 + ch[1]), tt, sp * 1.2, "triangle", 0.06);
        }
        if (music.mood === "calm" && st % 8 === 4)
          playMusicNote(bus, midiToFreq(r - 24 + ch[0]), tt, sp * 6, "sine", 0.08, 0.1);
        if (Math.random() < M.dens && (music.mood !== "night" || st % 4 === 0)) {
          const sc = M.scale;
          music.lastNote = Math.max(-2, Math.min(9, music.lastNote + ((Math.random() * 5) | 0) - 2));
          const deg = ((music.lastNote % sc.length) + sc.length) % sc.length,
            oct = Math.floor(music.lastNote / sc.length);
          playMusicNote(
            bus,
            midiToFreq(r + sc[deg] + 12 * oct),
            tt,
            sp * (music.mood === "night" ? 6 : 1.8),
            M.lead,
            music.mood === "night" ? 0.05 : music.mood === "combat" ? 0.035 : 0.045,
            music.mood === "night" ? 0.15 : 0.01,
          );
        }
        music.nextT += sp;
        music.step++;
      }
    }
    // ================= NUITS ANGOISSANTES : jauge de peur =================
    const fear = { v: 0, shown: -1, ghosts: [], rocks: [], gT: 4, rT: 10, warn: 0 };
    function lightNear(x, y) {
      if (Math.hypot(x - HOME.x, y - HOME.y) < HOME.r + 500) return true;
      for (const is of islands) if (is.light && Math.hypot(is.x - x, is.y - y) < is.r + 420) return true;
      return false;
    }
    function updateFear(dt) {
      const dark = darkness(),
        atSea = !foot.on && !partie.sinking,
        lit = lightNear(boat.x, boat.y),
        far = Math.min(1, Math.max(0, (Math.hypot(boat.x - HOME.x, boat.y - HOME.y) - HOME.r - 500) / 2500));
      if (atSea && dark > 0.6 && !lit) fear.v += dt * (0.004 + 0.006 * far) * (1 + dangerK(boat.x, boat.y));
      else fear.v -= dt * (lit ? 0.06 : dark < 0.3 ? 0.04 : 0.01);
      fear.v = Math.max(0, Math.min(1, fear.v));
      const pc = Math.round(fear.v * 100);
      if (pc !== fear.shown) {
        fear.shown = pc;
        const r = document.getElementById("fearRow");
        r.hidden = pc < 2;
        document.getElementById("fear").style.width = pc + "%";
      }
      if (fear.v > 0.35 && fear.warn === 0) {
        fear.warn = 1;
        toast.textContent = "La nuit devient étrange… rapproche-toi d’une lumière";
        toast.style.color = "#c9b6ff";
        biomeBannerT = 3;
      }
      if (fear.v < 0.1) fear.warn = 0;
      // ombres étranges
      fear.gT -= dt;
      if (fear.v > 0.25 && fear.gT <= 0) {
        fear.gT = 6 - 4 * fear.v + Math.random() * 3;
        const a = Math.random() * 7,
          d = 150 + Math.random() * 180;
        fear.ghosts.push({
          x: boat.x + Math.cos(a) * d,
          y: boat.y + Math.sin(a) * d,
          k: pickOne(["eyes", "tent", "fig"]),
          t: 0,
          life: 3 + Math.random() * 2,
          a: Math.random() * 7,
        });
      }
      for (let i = fear.ghosts.length - 1; i >= 0; i--) {
        const g = fear.ghosts[i];
        g.t += dt;
        if (g.t > g.life || Math.hypot(g.x - boat.x, g.y - boat.y) < 70) fear.ghosts.splice(i, 1);
      }
      // faux rochers
      fear.rT -= dt;
      if (fear.v > 0.5 && fear.rT <= 0) {
        fear.rT = 14 + Math.random() * 10;
        const sp = Math.hypot(boat.vx, boat.vy),
          a = sp > 20 ? Math.atan2(boat.vy, boat.vx) + (Math.random() - 0.5) * 0.6 : Math.random() * 7,
          d = 200 + Math.random() * 80,
          x = boat.x + Math.cos(a) * d,
          y = boat.y + Math.sin(a) * d;
        if (openWater(x, y, 30))
          fear.rocks.push({ x, y, t: 0, life: 18, r: 12 + Math.random() * 6, s: Math.random() * 99 });
      }
      for (let i = fear.rocks.length - 1; i >= 0; i--) {
        const r = fear.rocks[i];
        r.t += dt;
        if (r.t > r.life || fear.v < 0.2) {
          fear.rocks.splice(i, 1);
          continue;
        }
        if (Math.hypot(r.x - boat.x, r.y - boat.y) < r.r + 10 && damageHull(8)) {
          fear.rocks.splice(i, 1);
          shake = Math.max(shake, 0.35);
          hurtT = 0.4;
          splashAt(r.x, r.y, 14, 1);
          toast.textContent = "C’était… un rocher ?";
          toast.style.color = "#c9b6ff";
          biomeBannerT = 2;
          cancelFish(true);
        }
      }
    }
    function drawFearWorld(ox, oy) {
      for (const g of fear.ghosts) {
        const X = g.x + ox,
          Y = g.y + oy,
          al = Math.sin((Math.PI * g.t) / g.life) * 0.7 * fear.v;
        ctx.save();
        ctx.globalAlpha = al;
        ctx.translate(X, Y);
        if (g.k === "eyes") {
          ctx.fillStyle = "#d8f0ff";
          ctx.beginPath();
          ctx.ellipse(-4, 0, 2.2, 1.2, 0, 0, 7);
          ctx.ellipse(4, 0, 2.2, 1.2, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#000";
          ctx.fillRect(-4.4, -0.8, 0.8, 1.6);
          ctx.fillRect(3.6, -0.8, 0.8, 1.6);
        } else if (g.k === "tent") {
          ctx.strokeStyle = "rgba(10,10,20,.9)";
          ctx.lineWidth = 4;
          ctx.lineCap = "round";
          ctx.rotate(g.a);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(10, -12 + Math.sin(gameTime * 3) * 5, 22, 8, 32, -4 + Math.sin(gameTime * 2) * 6);
          ctx.stroke();
        } else {
          ctx.fillStyle = "rgba(5,5,15,.85)";
          ctx.beginPath();
          ctx.ellipse(0, 0, 10, 24, g.a, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      }
      for (const r of fear.rocks) {
        const X = r.x + ox,
          Y = r.y + oy,
          al = Math.min(1, r.t, r.life - r.t);
        ctx.save();
        ctx.globalAlpha = al;
        ctx.fillStyle = "rgba(0,0,0,.25)";
        ctx.beginPath();
        ctx.ellipse(X + 3, Y + 4, r.r, r.r * 0.7, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#4a4e58";
        ctx.beginPath();
        for (let i = 0; i <= 9; i++) {
          const a = (i / 9) * 7,
            k = 0.8 + hash(r.s, i) * 0.3;
          ctx.lineTo(X + Math.cos(a) * r.r * k, Y + Math.sin(a) * r.r * 0.75 * k);
        }
        ctx.fill();
        ctx.fillStyle = "#6a707c";
        ctx.beginPath();
        ctx.ellipse(X - 3, Y - 3, r.r * 0.45, r.r * 0.3, 0.3, 0, 7);
        ctx.fill();
        ctx.restore();
      }
    }
    function drawFearSky() {
      if (fear.v < 0.02) return;
      const X = boatScr.x,
        Y = boatScr.y,
        z = zoomCur,
        v = fear.v;
      vignette(X, Y, (275 - 135 * v) * z, (455 - 145 * v) * z, "13,13,32", 0.4 * v);
    }

    // ================= COMBAT : cible choisie, combo, impacts, boss =================
    const combat = {
      target: null,
      otherTarget: null,
      combo: 0,
      comboT: 0,
      lastHp: null,
      hitStop: 0,
      boss: null,
      bossShown: null,
      flashMult: 0,
    };
    function galionLantern(s) {
      const h = s.segs[0],
        side = s.lanternSide || 1;
      return { x: h.x - Math.sin(s.h) * side * 17 * s.sk, y: h.y + Math.cos(s.h) * side * 17 * s.sk };
    }
    function hitGalionLantern(s, b) {
      if (!SEA_MONSTER_TYPES[s.type].ghostShip || s.lanternSilence > 0) return;
      const p = galionLantern(s);
      if (Math.hypot(b.x - p.x, b.y - p.y) > 12 * s.sk) return;
      s.lanternSilence = 5;
      s.lanternSide = -(s.lanternSide || 1);
      popText(p.x, p.y - 14, "Lanterne éteinte · tirs interrompus", "170,245,213");
    }
    function onMonsterHit(s, b, dm) {
      // impact : recul, écume, son, micro-pause sur les coups forts
      if (dm <= 0) return;
      const h = s.segs[0],
        a = Math.hypot(b.vx, b.vy) > 1 ? Math.atan2(b.vy, b.vx) : Math.atan2(h.y - boat.y, h.x - boat.x);
      const k = Math.min(17, 5 + dm * 4),
        x = h.x + Math.cos(a) * k,
        y = h.y + Math.sin(a) * k;
      if (openWater(x, y) && !nearHome(x, y, s.type)) {
        h.x = x;
        h.y = y;
      }
      splashAt(b.x, b.y, navalOpen(s) ? 12 : 8, 0.85);
      s.flinch = 0.18;
      effects.push({ x: b.x, y: b.y, vx: 0, vy: 0, life: 0.09, c: "255,250,235", r: 5 });
      for (let p = 0; p < 4; p++) {
        const a = Math.atan2(-b.vy, -b.vx) + (Math.random() - 0.5) * 1.6,
          v = 120 + Math.random() * 120;
        effects.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 0.22,
          c: "255,235,170",
          r: 1.6,
        });
      }
      if (audioCtx) {
        noise(0.08, 0.14, 220);
        tone(85, 0.12, "sine", 0.09, 0, -35);
      }
      if (dm >= 2 || s.hp <= 0) {
        if (!s.naval) combat.hitStop = Math.max(combat.hitStop, 0.06);
        shake = Math.max(shake, 0.08);
      }
      // boss : 2e phase à 50 %
      if (SEA_MONSTER_TYPES[s.type].tier >= 2 && !s.phase2 && s.hp > 0 && s.hp <= s.maxHp * 0.5) {
        s.phase2 = true;
        s.rage = Math.max(s.rage || 1, 1.3);
        s.aggro = 60;
        s.dashCd = Math.min(s.dashCd, 0.5);
        if (s.fireCd != null) s.fireCd = Math.min(s.fireCd, 0.6);
        toast.textContent = SEA_MONSTER_TYPES[s.type].name + " devient furieux !";
        toast.style.color = "#ff8a6a";
        biomeBannerT = 2.4;
        shake = Math.max(shake, 0.3);
        if (audioCtx) {
          tone(110, 0.5, "sawtooth", 0.06, 0, -40);
        }
        for (let p = 0; p < 24; p++) {
          const a = Math.random() * 7,
            v = 80 + Math.random() * 120;
          effects.push({
            x: h.x,
            y: h.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: 0.8,
            c: "255,90,60",
            r: 3.5,
          });
        }
      }
    }
    function updateTargets(dt) {
      if (
        combat.target &&
        (!serpents.includes(combat.target) ||
          combat.target.hidden ||
          Math.hypot(combat.target.segs[0].x - boat.x, combat.target.segs[0].y - boat.y) > 900)
      )
        combat.target = null;
      // boss affiché : monstre dangereux ou légende engagé le plus proche
      let bb = null,
        bd = 650;
      for (const m of serpents) {
        if (m.hidden || (SEA_MONSTER_TYPES[m.type].tier < 2 && !m.elite && !m.boss && m.boss !== 0)) continue;
        const d = Math.hypot(m.segs[0].x - boat.x, m.segs[0].y - boat.y);
        if (d < bd) {
          bd = d;
          bb = m;
        }
      }
      combat.boss = bb;
      const el = document.getElementById("bossBar");
      if (bb !== combat.bossShown) {
        combat.bossShown = bb;
        el.hidden = !bb;
        help.style.visibility = bb ? "hidden" : "";
        if (bb)
          document.getElementById("bossName").textContent =
            SEA_MONSTER_TYPES[bb.type].name +
            (bb.boss != null
              ? " · boss · " + BIOME_NAME[bb.boss]
              : bb.wanted
                ? " (recherché)"
                : bb.elite
                  ? " · élite " + ELITE[bb.elite].name.toLowerCase()
                  : "");
      }
      if (bb) {
        document.getElementById("bossHp").style.width = Math.max(0, (bb.hp / bb.maxHp) * 100) + "%";
        el.classList.toggle("rage", !!bb.phase2);
      }
    }
    function tapMirrorLure(e) {
      const z = zoomCur;
      for (const s of serpents) {
        const a = s.naval;
        if (s.type !== MIRROR_ANGLER || a?.phase !== "warn") continue;
        const d = Math.hypot(e.clientX - (a.x + lastOX) * z, e.clientY - (a.y + lastOY) * z);
        if (d <= 27) {
          const h = s.segs[0];
          if (monsterCanGo(s.type, a.x, a.y)) {
            h.x = a.x;
            h.y = a.y;
          }
          endNavalAttack(s, NAVAL_ATTACK[s.type]);
          setNavalTarget(s);
          seeMonster(s.type);
          splashAt(h.x, h.y, 18, 1.2);
          return true;
        }
        if (
          a.decoy &&
          Math.hypot(e.clientX - (a.decoy.x + lastOX) * z, e.clientY - (a.decoy.y + lastOY) * z) <= 27
        ) {
          splashAt(a.decoy.x, a.decoy.y, 5, 0.6);
          return true;
        }
      }
      return false;
    }
    function navalSelectedPoint(range) {
      const m = combat.target,
        other = combat.otherTarget;
      if (m && !m.hidden && serpents.includes(m)) {
        const points =
          SEA_MONSTER_TYPES[m.type].ghostShip && !(m.lanternSilence > 0)
            ? [galionLantern(m)]
            : m.heads
              ? m.heads.filter((h) => h.hp > 0)
              : m.segs;
        let best = null,
          distance = range;
        for (const q of points) {
          const d = Math.hypot(q.x - boat.x, q.y - boat.y);
          if (d < distance) {
            distance = d;
            best = q;
          }
        }
        return best ? { point: best } : null;
      }
      if (!other) return null;
      const point =
        other.kind === "guardian"
          ? other.object.alive
            ? { x: other.object.px, y: other.object.py }
            : null
          : other.kind === "pirate"
            ? campPir().find((q) => q === other.object)
            : wevTarget() === other.object
              ? other.object
              : null;
      if (!point || Math.hypot(point.x - boat.x, point.y - boat.y) > 900) {
        combat.otherTarget = null;
        return null;
      }
      return Math.hypot(point.x - boat.x, point.y - boat.y) <= range ? { point } : null;
    }
    function setNavalTarget(monster, other = null) {
      combat.target = monster;
      combat.otherTarget = other;
      combat.aim = null;
      BURST.n = 0;
      turretAimK = 0;
    }
    function tapMonster(e) {
      if (tapMirrorLure(e)) return true;
      const monster = monsterAt(e.clientX, e.clientY);
      if (monster) {
        setNavalTarget(combat.target === monster ? null : monster);
      } else {
        const x = e.clientX / zoomCur - lastOX,
          y = e.clientY / zoomCur - lastOY;
        const guardian = ROCKS.find((r) => r.alive && Math.hypot(r.px - x, r.py - y) < Math.min(35, r.R));
        const pirate = campPir().find((q) => Math.hypot(q.x - x, q.y - y) < 17);
        const smuggler = wevTarget();
        const other = guardian
          ? { kind: "guardian", object: guardian }
          : pirate
            ? { kind: "pirate", object: pirate }
            : smuggler && Math.hypot(smuggler.x - x, smuggler.y - y) < 27
              ? { kind: "smuggler", object: smuggler }
              : null;
        if (!other) return false;
        setNavalTarget(null, combat.otherTarget?.object === other.object ? null : other);
      }
      if (audioCtx) tone(900, 0.06, "square", 0.03);
      return true;
    }
    // 2.6.294 : grammaire des repères — orange = la créature que tu attaques (à pied, en mine, en mer)
    // éclat « à ramasser » : petite étoile blanche, environ toutes les 3 s, décalée pour chaque objet
    function eclatCollecte(c, x, y, seed) {
      const ph = (gameTime / 3.2 + (((seed * 0.6180339) % 1) + 1)) % 1;
      if (ph >= 0.14) return;
      const k = Math.sin((ph / 0.14) * Math.PI),
        L = 5 * k;
      c.save();
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = `rgba(255,250,225,${0.95 * k})`;
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(x - L, y);
      c.lineTo(x + L, y);
      c.moveTo(x, y - L);
      c.lineTo(x, y + L);
      c.stroke();
      c.restore();
    }
    function drawReticle(X, Y, R, col, ready, spin) {
      ctx.save();
      ctx.translate(X, Y);
      const r = R * (1 + 0.35 * (1 - ready));
      ctx.lineCap = "round";
      ctx.save();
      ctx.rotate(gameTime * spin);
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(6,30,40,.45)";
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, 7);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, 7);
      ctx.stroke();
      ctx.restore();
      for (let k = 0; k < 4; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI) / 2 + Math.PI / 4);
        const a = r + 4,
          b = 7;
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(6,30,40,.5)";
        ctx.beginPath();
        ctx.moveTo(a, -b);
        ctx.lineTo(a, 0);
        ctx.lineTo(a - b, 0);
        ctx.stroke();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.moveTo(a, -b);
        ctx.lineTo(a, 0);
        ctx.lineTo(a - b, 0);
        ctx.stroke();
        ctx.restore();
      }
      if (ready > 0.97) {
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(gameTime * 14);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(0, 0, 2.6, 0, 7);
        ctx.fill();
      }
      ctx.restore();
    }
    function drawTarget(ox, oy) {
      const ready = Math.max(0, Math.min(1, 1 - turretCd / Math.max(0.01, cReload())));
      const rad = (m) => SEA_MONSTER_TYPES[m.type].rad(0) * (m.sk || 1);
      // visée automatique (si ce n'est pas déjà la cible choisie)
      if (combat.aim && combat.aim.m !== combat.target && !combat.aim.m.hidden) {
        const g = combat.aim.g;
        drawReticle(
          g.x + ox,
          g.y + oy,
          Math.max(16, rad(combat.aim.m) * 0.9),
          "rgba(255,255,255,.95)",
          ready,
          1.4,
        );
      }
      const m = combat.target;
      if (!m) {
        const selected = navalSelectedPoint(900);
        if (selected && !foot.on)
          drawReticle(selected.point.x + ox, selected.point.y + oy, 16, COUL_CIBLE, ready, -1.8);
        return;
      }
      const g = combat.aim && combat.aim.m === m ? combat.aim.g : m.segs[0];
      drawReticle(
        g.x + ox,
        g.y + oy,
        Math.max(18, rad(m) * 0.95),
        COUL_CIBLE,
        combat.aim && combat.aim.m === m ? ready : 0,
        -1.8,
      );
      if (SEA_MONSTER_TYPES[m.type].ghostShip && !(m.lanternSilence > 0)) {
        const p = galionLantern(m);
        ctx.save();
        ctx.fillStyle = "#a7f5d1";
        ctx.strokeStyle = "#285449";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x + ox, p.y + oy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      const h = m.segs[0],
        X = h.x + ox,
        Y = h.y + oy - rad(m) - 38 + Math.sin(gameTime * 4) * 3;
      ctx.save();
      ctx.lineJoin = "round";
      ctx.fillStyle = "#ff4a3a";
      ctx.strokeStyle = "rgba(6,30,40,.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(X - 10, Y - 9);
      ctx.lineTo(X + 10, Y - 9);
      ctx.lineTo(X, Y + 4);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.beginPath();
      ctx.moveTo(X - 5, Y - 7);
      ctx.lineTo(X + 1, Y - 7);
      ctx.lineTo(X - 2, Y - 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // ================= SENSATIONS DE COMBAT : chiffres, ramassage, morts, élites =================
    const damageNumbers = [],
      DYING = [],
      SHOCK = [];
    let orbChain = 0,
      orbChainT = 0;
    function dmgNum(x, y, v, crit) {
      damageNumbers.push({
        x: x + (Math.random() - 0.5) * 10,
        y,
        vx: (Math.random() - 0.5) * 40,
        vy: -70 - Math.random() * 30,
        t: 0,
        v: Math.round(v * 10),
        crit,
      });
    }
    function updateJuice(dt) {
      for (let i = damageNumbers.length - 1; i >= 0; i--) {
        const d = damageNumbers[i];
        d.t += dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 160 * dt;
        if (d.t > 0.8) damageNumbers.splice(i, 1);
      }
      orbChainT -= dt;
      if (orbChainT <= 0) orbChain = 0;
      for (let i = DYING.length - 1; i >= 0; i--) {
        const d = DYING[i];
        d.t += dt;
        if (d.t >= 0.28) {
          DYING.splice(i, 1);
          deathBurst(d.s);
        }
      }
      for (let i = SHOCK.length - 1; i >= 0; i--) {
        const w = SHOCK[i];
        w.t += dt;
        if (w.t > 0.6) SHOCK.splice(i, 1);
      }
    }
    function orbPing() {
      orbChain = Math.min(14, orbChain + 1);
      orbChainT = 0.9;
      if (audioCtx) tone(660 * Math.pow(2, orbChain / 12), 0.07, "sine", 0.035);
    }
    function deathBurst(s) {
      const h = s.segs[0],
        big = SEA_MONSTER_TYPES[s.type].tier >= 1 || s.elite;
      for (const g of s.segs)
        for (let p = 0; p < (big ? 5 : 3); p++) {
          const a = Math.random() * 7,
            v = 60 + Math.random() * (big ? 160 : 90);
          effects.push({
            x: g.x,
            y: g.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: 0.7,
            c: "255,255,255",
            r: 3,
          });
        }
      if (big) {
        SHOCK.push({ x: h.x, y: h.y, t: 0, R: SEA_MONSTER_TYPES[s.type].tier >= 2 ? 140 : 90 });
        shake = Math.max(shake, 0.22);
        if (audioCtx) {
          noise(0.35, 0.14, 180);
          tone(90, 0.4, "sine", 0.07, 0, -40);
        }
      }
      if (s.elite === "boom") {
        SHOCK.push({ x: h.x, y: h.y, t: 0, R: 130, c: "255,120,40" });
        for (let p = 0; p < 30; p++) {
          const a = Math.random() * 7,
            v = 80 + Math.random() * 200;
          effects.push({
            x: h.x,
            y: h.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: 0.8,
            c: p % 2 ? "255,180,60" : "255,90,30",
            r: 4,
          });
        }
        if (Math.hypot(boat.x - h.x, boat.y - h.y) < 100 && damageHull(10 * (s.mu || 1))) {
          hurtT = 0.4;
          shake = Math.max(shake, 0.4);
        }
      }
    }
    function drawJuice(ox, oy) {
      for (const d of DYING) {
        ctx.save();
        const k = 1 + d.t * 0.8;
        const h = d.s.segs[0];
        ctx.translate(h.x + ox, h.y + oy);
        ctx.scale(k, k);
        ctx.translate(-(h.x + ox), -(h.y + oy));
        d.s.flash = Math.sin(d.t * 60) > 0 ? 1 : 0;
        ctx.globalAlpha = 1 - d.t / 0.4;
        drawMonster(d.s, ox, oy);
        ctx.restore();
      }
      for (const w of SHOCK) {
        const p = w.t / 0.6;
        ctx.strokeStyle = `rgba(${w.c || "255,255,255"},${0.7 * (1 - p)})`;
        ctx.lineWidth = 6 * (1 - p) + 1;
        ctx.beginPath();
        ctx.arc(w.x + ox, w.y + oy, w.R * p, 0, 7);
        ctx.stroke();
      }
      for (const d of damageNumbers) {
        const a = Math.min(1, (0.8 - d.t) * 4);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = `900 ${d.crit ? 16 : 11}px Nunito, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(20,10,5,.85)";
        const tx = (d.crit ? "CRIT " : "") + d.v.toLocaleString("fr-BE");
        const sc = d.crit ? 1 + Math.max(0, 0.3 - d.t) : 1;
        ctx.translate(d.x + ox, d.y + oy);
        ctx.scale(sc, sc);
        ctx.strokeText(tx, 0, 0);
        ctx.fillStyle = d.crit ? "#ffd23f" : "#ffffff";
        ctx.fillText(tx, 0, 0);
        ctx.restore();
      }
      // élites : halo et étiquette
      for (const m of serpents) {
        if (!m.elite || m.hidden) continue;
        const h = m.segs[0],
          X = h.x + ox,
          Y = h.y + oy,
          r = SEA_MONSTER_TYPES[m.type].rad(0) * (m.sk || 1) + 12,
          c = ELITE[m.elite].c;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.55 + 0.25 * Math.sin(gameTime * 5);
        ctx.drawImage(softDot(c), X - r * 1.6, Y - r * 1.6, r * 3.2, r * 3.2);
        ctx.restore();
        if (m.elite === "shield" && m.shield > 0) {
          ctx.strokeStyle = `rgba(140,200,255,${0.5 + 0.3 * Math.sin(gameTime * 6)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(X, Y, r, 0, 7);
          ctx.stroke();
        }
        ctx.font = "800 8px Nunito, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "rgba(6,20,30,.85)";
        const tx = "Élite · " + ELITE[m.elite].name;
        ctx.strokeText(tx, X, Y - r - 8);
        ctx.fillStyle = `rgb(${c})`;
        ctx.fillText(tx, X, Y - r - 8);
      }
    }
    const ELITE = {
      fast: { name: "Rapide", c: "255,220,90" },
      shield: { name: "Bouclier", c: "140,200,255" },
      boom: { name: "Explosif", c: "255,120,40" },
    };
    function makeElite(m) {
      if (SEA_MONSTER_TYPES[m.type].tier >= 3 || m.wanted || m.isle) return;
      const ch = 0.08 + 0.12 * zoneK();
      if (Math.random() > ch) return;
      m.elite = pickOne(["fast", "shield", "boom"]);
      m.maxHp = Math.round(m.maxHp * 1.6);
      m.hp = m.maxHp;
      m.mu = (m.mu || 1) * 1.8;
      if (m.elite === "fast") m.rage = 1.45;
      if (m.elite === "shield") m.shield = m.maxHp * 0.5;
    }

    // ================= MARÉCAGE (mangrove) : végétation, ambiance, plantes, sorcière, gaz, chenaux =================
    function inMarsh(x, y) {
      return biomeAt(x, y) === 1;
    }
    // végétation sur l'eau, générée par cases (pas de mémoire)
    const FLORA_OK = new Map();
    function drawMarshFlora(ox, oy) {
      if (!inMarsh(cam.x, cam.y) && !inMarsh(boat.x, boat.y)) return;
      const G = 150,
        x0 = Math.floor((cam.x - W / 2 / zoomCur - 200) / G),
        x1 = Math.floor((cam.x + W / 2 / zoomCur + 200) / G),
        y0 = Math.floor((cam.y - H / 2 / zoomCur - 200) / G),
        y1 = Math.floor((cam.y + H / 2 / zoomCur + 200) / G);
      for (let gx = x0; gx <= x1; gx++)
        for (let gy = y0; gy <= y1; gy++) {
          const h = hash(gx, gy);
          if (h > 0.55) continue;
          const ck = gx + "," + gy;
          let ok = FLORA_OK.get(ck);
          const x = gx * G + hash(gy, gx) * G,
            y = gy * G + hash(gx * 3, gy) * G;
          if (ok === undefined) {
            ok = inMarsh(x, y) && coastDist(x, y) >= 20;
            FLORA_OK.set(ck, ok);
          }
          if (!ok) continue;
          const X = x + ox,
            Y = y + oy,
            dB = Math.hypot(x - boat.x, y - boat.y);
          if (h < 0.22) {
            // nénuphars
            for (let k = 0; k < 4; k++) {
              const a = hash(gx + k, gy) * 7,
                r = hash(gy + k, gx) * 22,
                px = X + Math.cos(a) * r,
                py = Y + Math.sin(a) * r,
                s = 5 + hash(k, gx + gy) * 4;
              ctx.fillStyle = "#4f8a3a";
              ctx.beginPath();
              ctx.arc(px, py, s, a + 0.3, a + Math.PI * 2 - 0.1);
              ctx.lineTo(px, py);
              ctx.fill();
              ctx.strokeStyle = "rgba(30,60,25,.6)";
              ctx.lineWidth = 0.6;
              ctx.stroke();
              if (k === 1) {
                ctx.fillStyle = "#ffd0e4";
                for (let q = 0; q < 6; q++) {
                  const b = (q / 6) * 7;
                  ctx.beginPath();
                  ctx.ellipse(px + Math.cos(b) * 2, py + Math.sin(b) * 2, 2.2, 1.1, b, 0, 7);
                  ctx.fill();
                }
                ctx.fillStyle = "#ffe066";
                ctx.beginPath();
                ctx.arc(px, py, 1.2, 0, 7);
                ctx.fill();
              }
            }
          } else if (h < 0.34) {
            // îlot de roseaux
            ctx.fillStyle = "rgba(90,80,50,.5)";
            ctx.beginPath();
            ctx.ellipse(X, Y, 14, 9, h * 9, 0, 7);
            ctx.fill();
            ctx.strokeStyle = "#8a9a4a";
            ctx.lineWidth = 1.2;
            for (let k = 0; k < 9; k++) {
              const a = (k / 9) * 7,
                r = hash(k, gx) * 10,
                px = X + Math.cos(a) * r,
                py = Y + Math.sin(a) * r * 0.6,
                sw = Math.sin(gameTime * 1.5 + k) * 1.5;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + sw, py - 10);
              ctx.stroke();
              if (k % 3 === 0) {
                ctx.fillStyle = "#6a4a2a";
                ctx.fillRect(px + sw - 1, py - 14, 2, 5);
              }
            }
          } else if (h < 0.42) {
            // tronc mort
            ctx.save();
            ctx.translate(X, Y);
            ctx.rotate(h * 20);
            ctx.fillStyle = "rgba(0,0,0,.2)";
            ctx.fillRect(-16, -2, 34, 7);
            ctx.fillStyle = "#5a4228";
            ctx.beginPath();
            ctx.roundRect(-18, -4, 36, 8, 4);
            ctx.fill();
            ctx.strokeStyle = "#3a2a18";
            ctx.lineWidth = 0.6;
            for (let k = -12; k < 14; k += 6) {
              ctx.beginPath();
              ctx.moveTo(k, -3);
              ctx.lineTo(k + 3, 3);
              ctx.stroke();
            }
            ctx.strokeStyle = "#5a4228";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(8, -2);
            ctx.lineTo(14, -12);
            ctx.stroke();
            ctx.restore();
          } else {
            // lentilles d'eau qui s'écartent au passage
            const push = Math.max(0, 1 - dB / 60);
            for (let k = 0; k < 26; k++) {
              const a = hash(k, gx * 7 + gy) * 7,
                r = hash(gy * 5 + k, gx) * 30;
              let px = X + Math.cos(a) * r,
                py = Y + Math.sin(a) * r;
              if (push > 0) {
                const dx = px - (boat.x + ox),
                  dy = py - (boat.y + oy),
                  dd = Math.hypot(dx, dy) || 1;
                px += (dx / dd) * push * 30;
                py += (dy / dd) * push * 30;
              }
              ctx.fillStyle = k % 3 ? "#7aa84a" : "#8fbf5a";
              ctx.beginPath();
              ctx.arc(px, py, 1.6, 0, 7);
              ctx.fill();
            }
          }
        }
    }
    // ambiance : libellules le jour, lucioles la nuit, bulles, nappes de brume
    const MARSH = {
      fly: [],
      mist: [],
      bub: 0,
      plants: [],
      plantT: 0,
      gasHurt: 0,
      hut: null,
      pot: { speed: 0, luck: 0 },
      chT: 0,
    };
    function updateMarsh(dt) {
      const on = inMarsh(boat.x, boat.y);
      MARSH.pot.speed = Math.max(0, MARSH.pot.speed - dt);
      MARSH.pot.luck = Math.max(0, MARSH.pot.luck - dt);
      if (!on) {
        MARSH.fly.length = 0;
        MARSH.mist.length = 0;
      } else {
        while (MARSH.fly.length < 5)
          MARSH.fly.push({
            x: boat.x + (Math.random() - 0.5) * 400,
            y: boat.y + (Math.random() - 0.5) * 600,
            a: Math.random() * 7,
            ph: Math.random() * 7,
          });
        for (const f of MARSH.fly) {
          f.a += (Math.random() - 0.5) * dt * 4;
          f.x += Math.cos(f.a) * (isNight() ? 14 : 50) * dt;
          f.y += Math.sin(f.a) * (isNight() ? 14 : 50) * dt;
          if (Math.hypot(f.x - boat.x, f.y - boat.y) > 500) {
            f.x = boat.x + (Math.random() - 0.5) * 400;
            f.y = boat.y + (Math.random() - 0.5) * 500;
          }
        }
        while (MARSH.mist.length < (ecoMode ? 0 : 3))
          MARSH.mist.push({
            x: boat.x + (Math.random() - 0.5) * 700,
            y: boat.y + (Math.random() - 0.5) * 900,
            r: 120 + Math.random() * 120,
            ph: Math.random() * 7,
          });
        for (const m of MARSH.mist) {
          m.x += Math.cos(weatherState.windA) * 8 * dt;
          m.y += Math.sin(weatherState.windA) * 8 * dt;
          if (Math.hypot(m.x - boat.x, m.y - boat.y) > 800) {
            m.x = boat.x + (Math.random() - 0.5) * 600;
            m.y = boat.y + (Math.random() - 0.5) * 800;
          }
        }
        MARSH.bub -= dt;
        if (MARSH.bub <= 0) {
          MARSH.bub = 0.4 + Math.random() * 0.8;
          const a = Math.random() * 7,
            d = 60 + Math.random() * 250;
          ripples.push({ x: boat.x + Math.cos(a) * d, y: boat.y + Math.sin(a) * d, r: 1, life: 0.6, max: 6 });
        }
        // plantes à récolter
        MARSH.plantT -= dt;
        if (MARSH.plantT <= 0 && MARSH.plants.length < 6) {
          MARSH.plantT = 4;
          for (let k = 0; k < 12; k++) {
            const a = Math.random() * 7,
              d = 250 + Math.random() * 450,
              x = boat.x + Math.cos(a) * d,
              y = boat.y + Math.sin(a) * d,
              cd = coastDist(x, y);
            if (!inMarsh(x, y) || cd < 15 || cd > 260) continue;
            MARSH.plants.push({
              x,
              y,
              k: Math.random() < 0.45 ? "r:champl" : "r:herbe",
              ph: Math.random() * 7,
            });
            break;
          }
        }
      }
      for (let i = MARSH.plants.length - 1; i >= 0; i--) {
        const p = MARSH.plants[i],
          d = Math.hypot(p.x - boat.x, p.y - boat.y);
        if (d > 1100) {
          MARSH.plants.splice(i, 1);
          continue;
        }
        if (d < 24 && !partie.sinking && !foot.on) {
          if (spaceFor(p.k, 1)) {
            lootRes(p.x, p.y - 10, p.k, 1);
            MARSH.plants.splice(i, 1);
            if (audioCtx) tone(880, 0.07, "triangle", 0.04);
          } else if (fullMsgT <= 0) sayFull();
        }
      }
      // gaz toxique
      const g = gasAt(boat.x, boat.y);
      if (g && !foot.on && !partie.sinking) {
        damageHull(2 * dt);
        MARSH.gasHurt -= dt;
        if (MARSH.gasHurt <= 0) {
          MARSH.gasHurt = 6;
          toast.textContent = "Gaz toxique ! Ta coque s’abîme… mais les beaux poissons aiment cet endroit";
          toast.style.color = "#b8f08a";
          biomeBannerT = 2.6;
        }
        if (Math.random() < dt * 3)
          effects.push({
            x: boat.x + (Math.random() - 0.5) * 30,
            y: boat.y + (Math.random() - 0.5) * 30,
            vx: 0,
            vy: -12,
            life: 1,
            c: "150,230,90",
            r: 3,
            grow: 1,
            a: 0.4,
          });
      } else MARSH.gasHurt = 0;
      // chenaux : le bateau ralentit, un trésor au fond une fois par jour
      const ch = channelAt(boat.x, boat.y);
      if (ch && !foot.on) {
        boat.vx *= Math.pow(0.25, dt);
        boat.vy *= Math.pow(0.25, dt);
        if (MARSH.chT <= 0) {
          MARSH.chT = 8;
          toast.textContent = "Chenal entre les racines : le bateau ralentit";
          toast.style.color = "#d6e8b0";
          biomeBannerT = 2;
        }
      }
      MARSH.chT -= dt;
      for (const C of CHANNELS) {
        if (C.day === Math.floor(partie.dayT / DAY_LENGTH)) continue;
        const e = chEnd(C);
        if (Math.hypot(boat.x - e.x, boat.y - e.y) < 320) {
          C.day = Math.floor(partie.dayT / DAY_LENGTH);
          if (Math.random() < 0.5)
            chests.push({ x: e.x, y: e.y, r: Math.random() < 0.3 ? 3 : 2, ph: 0, keep: true });
          else {
            schools.push({ x: e.x, y: e.y, life: 90, ph: 0, stock: 5, max: 5, rare: true });
          }
        }
      }
      // cabane de la sorcière
      const HUT = hutPos();
      if (
        HUT &&
        !MARSH.hutOpen &&
        Math.hypot(boat.x - HUT.x, boat.y - HUT.y) < 90 &&
        Math.hypot(boat.vx, boat.vy) < 25 &&
        !paused
      ) {
        MARSH.hutOpen = true;
        openWitch();
      }
      if (HUT && Math.hypot(boat.x - HUT.x, boat.y - HUT.y) > 150) MARSH.hutOpen = false;
    }
    // nappes de gaz : fixes, quelques-unes dans la mangrove
    const GAS = (() => {
      let sd = 777;
      const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
        out = [];
      for (let k = 0; k < 2000 && out.length < 4; k++) {
        const a = rr() * Math.PI * 2,
          d = BIOME_R[0] + 150 + rr() * (BIOME_R[1] - BIOME_R[0] - 300),
          x = HOME.x + Math.cos(a) * d,
          y = HOME.y + Math.sin(a) * d;
        if (
          x < 300 ||
          y < 300 ||
          x > WORLD - 300 ||
          y > WORLD - 300 ||
          coastDist(x, y) < 180 ||
          out.some((g) => Math.hypot(g.x - x, g.y - y) < 1200)
        )
          continue;
        out.push({ x, y, r: 140 + rr() * 60, ph: rr() * 7 });
      }
      return out;
    })();
    function gasAt(x, y) {
      for (const g of GAS)
        if (Math.hypot(x - g.x, y - g.y) < g.r * (0.92 + 0.08 * Math.sin(gameTime * 0.6 + g.ph))) return g;
      return null;
    }
    // chenaux : arcs de racines autour d'une île sur deux de la mangrove
    const CHANNELS = (() => {
      const out = [];
      islands
        .filter((is) => is.b === 1 && !is.home)
        .forEach((is, i) => {
          if (i % 2) return;
          const a0 = hash(is.x, is.y) * Math.PI * 2;
          out.push({ is, a0, a1: a0 + 1.3, day: -1 });
        });
      return out;
    })();
    function chR(C, a) {
      return radiusAt(C.is, a) + 34;
    }
    function chEnd(C) {
      const R = chR(C, C.a1);
      return { x: C.is.x + Math.cos(C.a1) * R, y: C.is.y + Math.sin(C.a1) * R };
    }
    function channelAt(x, y) {
      for (const C of CHANNELS) {
        const dx = x - C.is.x,
          dy = y - C.is.y;
        if (Math.hypot(dx, dy) > C.is.r * 2) continue;
        let a = Math.atan2(dy, dx);
        let da = (((a - C.a0) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        if (da > C.a1 - C.a0) continue;
        const R = chR(C, a),
          d = Math.hypot(dx, dy);
        if (d > R - 22 && d < R + 22) return C;
      }
      return null;
    }
    function drawChannels(ox, oy) {
      for (const C of CHANNELS) {
        const is = C.is;
        if (Math.hypot(is.x - cam.x, is.y - cam.y) > 1400) continue;
        for (let k = 0; k <= 18; k++) {
          const a = C.a0 + ((C.a1 - C.a0) * k) / 18,
            R = chR(C, a);
          for (const sd of [-1, 1]) {
            const x = is.x + Math.cos(a) * (R + sd * 24) + ox,
              y = is.y + Math.sin(a) * (R + sd * 24) + oy;
            ctx.strokeStyle = "#4a3620";
            ctx.lineWidth = 2;
            ctx.lineCap = "round";
            for (let q = -1; q <= 1; q++) {
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.quadraticCurveTo(x + q * 6, y - 10, x + q * 12 + sd * 4, y + 2);
              ctx.stroke();
            }
            if (k % 3 === 0) {
              ctx.fillStyle = "#2f5a2b";
              ctx.beginPath();
              ctx.arc(x + sd * 6, y - 4, 8, 0, 7);
              ctx.fill();
            }
          }
        }
        const e = chEnd(C);
        if (C.day !== Math.floor(partie.dayT / DAY_LENGTH)) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.5 + 0.3 * Math.sin(gameTime * 3);
          ctx.drawImage(softDot("255,230,140"), e.x + ox - 14, e.y + oy - 14, 28, 28);
          ctx.restore();
        }
      }
    }
    function hutPos() {
      const C = islands
        .filter((is) => is.b === 1 && !is.home)
        .sort((a, b) => Math.hypot(a.x - HOME.x, a.y - HOME.y) - Math.hypot(b.x - HOME.x, b.y - HOME.y))[1];
      if (!C) return null;
      if (!MARSH.hut) {
        const a = Math.atan2(HOME.y - C.y, HOME.x - C.x);
        const R = radiusAt(C, a) + 30;
        MARSH.hut = { x: C.x + Math.cos(a) * R, y: C.y + Math.sin(a) * R, a };
      }
      return MARSH.hut;
    }
    function drawMarsh(ox, oy) {
      if (
        !inMarsh(cam.x, cam.y) &&
        !inMarsh(boat.x, boat.y) &&
        Math.hypot(cam.x - HOME.x, cam.y - HOME.y) < BIOME_R[0] - 1500
      )
        return;
      drawMarshFlora(ox, oy);
      drawChannels(ox, oy);
      for (const g of GAS) {
        const X = g.x + ox,
          Y = g.y + oy;
        if (X < -g.r * 2 || Y < -g.r * 2 || X > W + g.r * 2 || Y > H + g.r * 2) continue;
        ctx.save();
        for (let k = 0; k < 5; k++) {
          const a = gameTime * 0.15 + k * 1.3 + g.ph,
            r = g.r * (0.45 + 0.15 * Math.sin(gameTime * 0.4 + k)),
            x = X + Math.cos(a) * g.r * 0.35,
            y = Y + Math.sin(a) * g.r * 0.3;
          ctx.globalAlpha = 0.38;
          ctx.drawImage(softDot("120,200,70"), x - r, y - r, r * 2, r * 2);
        }
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = "#c8f090";
        for (let k = 0; k < 6; k++) {
          const a = gameTime * 0.5 + k,
            rr = g.r * 0.6 * ((gameTime * 0.2 + k * 0.17) % 1);
          ctx.beginPath();
          ctx.arc(X + Math.cos(a * 1.7) * rr, Y + Math.sin(a) * rr, 1.8, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      }
      for (const p of MARSH.plants) {
        const X = p.x + ox,
          Y = p.y + oy + Math.sin(gameTime * 1.5 + p.ph) * 1.2;
        ctx.fillStyle = "rgba(60,50,30,.6)";
        ctx.beginPath();
        ctx.ellipse(X, Y + 3, 9, 4, 0, 0, 7);
        ctx.fill();
        if (p.k === "r:champl") {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.5 + 0.3 * Math.sin(gameTime * 2 + p.ph);
          ctx.drawImage(softDot("120,240,220"), X - 12, Y - 14, 24, 24);
          ctx.restore();
          for (const [dx, s] of [
            [-3, 1],
            [3, 0.8],
          ]) {
            ctx.fillStyle = "#e8f4ec";
            ctx.fillRect(X + dx - 0.6, Y - 3, 1.2, 4);
            ctx.fillStyle = "#5ae0c8";
            ctx.beginPath();
            ctx.arc(X + dx, Y - 3, 3 * s, Math.PI, 0);
            ctx.fill();
          }
        } else {
          ctx.strokeStyle = "#9ac85a";
          ctx.lineWidth = 1.3;
          for (let k = -2; k <= 2; k++) {
            ctx.beginPath();
            ctx.moveTo(X, Y + 2);
            ctx.quadraticCurveTo(X + k * 2, Y - 4, X + k * 4, Y - 8 + Math.abs(k));
            ctx.stroke();
          }
          ctx.fillStyle = "#e0f0a0";
          ctx.beginPath();
          ctx.arc(X, Y - 7, 1.4, 0, 7);
          ctx.fill();
        }
      }
      const HUT = hutPos();
      if (HUT) {
        const X = HUT.x + ox,
          Y = HUT.y + oy;
        if (X > -80 && Y > -80 && X < W + 80 && Y < H + 80) {
          stiltHut(ctx, X, Y, 1.24, HUT.a);
          ctx.save();
          ctx.globalAlpha = 0.53 + 0.19 * Math.sin(gameTime * 2);
          ctx.drawImage(softDot("145,242,168"), X - 6, Y - 42, 27, 27);
          ctx.restore();
        }
      }
      // libellules / lucioles et brume
      for (const m of MARSH.mist) {
        const X = m.x + ox,
          Y = m.y + oy;
        ctx.save();
        ctx.globalAlpha = 0.085 + 0.025 * Math.sin(gameTime * 0.5 + m.ph);
        ctx.drawImage(softDot("225,235,215"), X - m.r, Y - m.r * 0.6, m.r * 2, m.r * 1.2);
        ctx.restore();
      }
      const night = isNight();
      for (const f of MARSH.fly) {
        const X = f.x + ox,
          Y = f.y + oy;
        if (night) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.5 + 0.5 * Math.sin(gameTime * 4 + f.ph);
          ctx.drawImage(softDot("210,255,120"), X - 8, Y - 8, 16, 16);
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(X, Y);
          ctx.rotate(f.a);
          ctx.fillStyle = "#2a8ac0";
          ctx.fillRect(-5, -0.7, 10, 1.4);
          ctx.fillStyle = `rgba(220,240,255,${0.5 + 0.3 * Math.sin(gameTime * 40 + f.ph)})`;
          ctx.beginPath();
          ctx.ellipse(1, -3, 3, 1.2, -0.3, 0, 7);
          ctx.ellipse(1, 3, 3, 1.2, 0.3, 0, 7);
          ctx.ellipse(-1.5, -2.6, 2.6, 1, 0.3, 0, 7);
          ctx.ellipse(-1.5, 2.6, 2.6, 1, -0.3, 0, 7);
          ctx.fill();
          ctx.restore();
        }
      }
    }
    function potionThumb(kind) {
      return (c) => {
        c.fillStyle = { speed: "#6bc8b0", luck: "#ad8cde", heal: "#df7d78" }[kind];
        c.strokeStyle = "#3d5663";
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(19, 14);
        c.lineTo(19, 20);
        c.bezierCurveTo(7, 27, 13, 36, 23, 36);
        c.bezierCurveTo(33, 36, 39, 27, 27, 20);
        c.lineTo(27, 14);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = "#9c754f";
        c.fillRect(18, 11, 10, 5);
        c.fillStyle = "rgba(255,255,255,.65)";
        c.beginPath();
        c.ellipse(18, 27, 2, 4, 0.3, 0, 7);
        c.fill();
      };
    }
    function openWitch() {
      const box = document.getElementById("witch"),
        body = document.getElementById("wiBody");
      body.innerHTML = "";
      for (const P of POTIONS) {
        const ok = canPay(P.need),
          need = Object.entries(P.need)
            .map(([id, n]) => n + " " + RESOURCES[id].name.toLowerCase())
            .join(" + ");
        body.appendChild(
          shopRow(
            P.name,
            P.eff + ". Il faut " + need + ".",
            shopBtn(ok ? "Préparer et boire" : "Manque des plantes", ok, () => {
              payCraft(P.need);
              if (P.k === "speed") MARSH.pot.speed = 120;
              else if (P.k === "luck") MARSH.pot.luck = 180;
              else {
                partie.boatHp = Math.min(hpMax(), partie.boatHp + hpMax() * 0.4);
                showHp();
              }
              buyFx();
              popText(boat.x, boat.y - 30, P.name, "150,240,170");
              openWitch();
            }),
            "",
            potionThumb(P.k),
            Object.keys(P.need),
          ),
        );
      }
      box.hidden = false;
      paused = true;
      touch = null;
    }

    // Ce que cette partie montre au reste du jeu
    return {
      updateWev,
      wevHit,
      drawWev,
      updateRumor,
      renderReefBounty,
      wreckBountyKill,
      rumorKill,
      rumorCatch,
      huntCounts,
      fishDepletion,
      noteCatch,
      updateDepletion,
      dailyEvent,
      evtOn,
      updateEvt,
      drawEvtWorld,
      drawEvtSky,
      auroreIci,
      drawCatchBoard,
      folkBrag,
      music,
      updateMusic,
      fear,
      updateFear,
      drawFearWorld,
      drawFearSky,
      combat,
      hitGalionLantern,
      onMonsterHit,
      updateTargets,
      navalSelectedPoint,
      setNavalTarget,
      tapMonster,
      eclatCollecte,
      drawReticle,
      drawTarget,
      DYING,
      dmgNum,
      updateJuice,
      orbPing,
      drawJuice,
      makeElite,
      MARSH,
      updateMarsh,
      gasAt,
      drawMarsh,
    };
  })();
});