

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= FEU DE CAMP ET MINE (île de départ) =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  const MINE = { x: HOME.x - HOME.r * 0.08, y: HOME.y - HOME.r * 0.6, scr: { x: -999, y: -999 } };
  let campFlick = 1;
  function tapMine(e) {
    const z = zoomCur;
    if (
      MINE.scr.x < -900 ||
      Math.hypot(e.clientX - MINE.scr.x * z, e.clientY - MINE.scr.y * z) > Math.max(43, 34 * z)
    )
      return false;
    if (foot.on && Math.hypot(foot.x - MINE.x, foot.y - MINE.y) > 45) {
      foot.goal = { k: "mine", x: MINE.x + 12, y: MINE.y + 24 };
      return false;
    }
    audio();
    openMineMenu();
    return true;
  }

  const homePoint = (dx, dy) => ({ x: HOME.x + dx * HOME_K, y: HOME.y + dy * HOME_K });
  const village = {
    houses: [
      { ...homePoint(-101.3, 5.3), a: 0, roof: ["#b5533c", "#8e3e2c"] },
      { ...homePoint(-80, 58.7), a: 0, roof: ["#4f7aa8", "#38597d"] },
    ],
    forestPost: homePoint(-42.7, -74.7),
    well: homePoint(-56, 24),
    nets: homePoint(42, 104),
    light: homePoint(-128, -18),
    yard: homePoint(-53.3, 114.7),
    flags: [homePoint(-98, 58), homePoint(70, -92), homePoint(-100, -70)],
    folk: [],
  };
  function canUseShipyard() {
    return freePurchases() || (harborProjects.chantier && nearCraftPoint(village.yard));
  }
  const TIDE_T = 300;
  function tideLevel() {
    return Math.cos(((partie.dayT % TIDE_T) / TIDE_T) * Math.PI * 2);
  }
  function tideLevelAt(d) {
    return Math.cos(((d % TIDE_T) / TIDE_T) * Math.PI * 2);
  }
  function tideLabel() {
    const ph = (partie.dayT % TIDE_T) / TIDE_T,
      l = tideLevel();
    return l > 0.6 ? "Marée haute" : l < -0.6 ? "Marée basse" : ph < 0.5 ? "Marée ↓" : "Marée ↑";
  }
  let ievT = 150;
  function campPir() {
    if (!partie.islandEvent || partie.islandEvent.type !== "camp") return [];
    return partie.islandEvent.pir
      .filter((q) => q.hp > 0)
      .map((q) => {
        const a = partie.islandEvent.a + q.o,
          R = radiusAt(partie.islandEvent.is, a) * 0.9;
        q.x = partie.islandEvent.is.x + Math.cos(a) * R;
        q.y = partie.islandEvent.is.y + Math.sin(a) * R;
        return q;
      });
  }
  function hitCamp(b) {
    for (const q of campPir()) {
      if (Math.hypot(q.x - b.x, q.y - b.y) > 12) continue;
      damageCampEnemy(q, b.dmg || 1, b.element);
      if (b.element === "storm") {
        const second = campPir().find((m) => m !== q && Math.hypot(m.x - q.x, m.y - q.y) < 60);
        if (second) {
          arcStrike(q, second);
          damageCampEnemy(second, b.dmg * 0.52, "storm");
        }
      }
      return true;
    }
    return false;
  }
  function damageCampEnemy(q, damage, element) {
    q.hp -= damage;
    q.flash = 0.15;
    impactElement(q, element, damage, true);
    for (let p = 0; p < 8; p++)
      effects.push({
        x: q.x,
        y: q.y,
        vx: (Math.random() - 0.5) * 160,
        vy: (Math.random() - 0.5) * 160,
        life: 0.4,
        c: "255,200,80",
        r: 2.5,
      });
    if (q.hp <= 0) {
      for (let p = 0; p < 14; p++)
        effects.push({
          x: q.x,
          y: q.y,
          vx: (Math.random() - 0.5) * 100,
          vy: (Math.random() - 0.5) * 100,
          life: 0.7,
          c: "200,180,150",
          r: 3,
        });
      dropOrbs(q.x, q.y, Math.round(8 * partie.islandEvent.mu));
    }
  }
  function drawPerson(X, Y, a, col, hat) {
    const c = ctx;
    c.save();
    c.translate(X, Y);
    c.scale(Math.cos(a) < 0 ? -1 : 1, 1);
    iconOval(c, 0, 1, 5, 2, "#24262a55");
    for (const x of [-2, 2])
      adventurerLine(c, "#443330", 2.7, () => {
        c.moveTo(x, -6);
        c.lineTo(x + 0.5, 0);
      });
    iconShape(
      c,
      [
        [-3, -11],
        [2, -12],
        [4, -9],
        [4, -5],
        [-3, -5],
      ],
      col,
      "#503b36",
    );
    iconOval(c, 1, -14, 3.2, 3.7, "#d3a181", 0, "#62483d");
    iconOval(c, 2.6, -14, 0.45, 0.55, "#382d2b");
    if (hat)
      iconShape(
        c,
        [
          [-4, -15],
          [-2, -18],
          [3, -18],
          [4, -16],
          [5, -15],
        ],
        hat,
        "#46332d",
      );
    c.restore();
  }
  const cardQ = [];
  function wantCard(id) {
    if (!seenCard(id) && !cardQ.includes(id)) cardQ.push(id);
  }
  const TIPS = { on: true, last: -999, id: null };
  function showTip(id) {
    if (!TIPS.on || !CARDS[id]) return;
    markCard(id);
    TIPS.id = id;
    TIPS.last = gameTime;
    const el = document.getElementById("tipBub");
    el.querySelector("b").textContent = CARDS[id].title;
    el.hidden = false;
    el.classList.remove("in");
    void el.offsetWidth;
    el.classList.add("in");
  }
  function mineHintVisible() {
    if (!foot.on || !foot.is?.home || mine.on || Math.hypot(foot.x - MINE.x, foot.y - MINE.y) > 115)
      return false;
    const x = MINE.scr.x * zoomCur,
      y = MINE.scr.y * zoomCur;
    return x > 46 && x < W - 46 && y > 140 && y < H - 105;
  }
  function tickTip(dt) {
    const el = document.getElementById("tipBub");
    if (el.hidden) return;
    // l'ampoule reste jusqu'à ce qu'on la touche ou qu'une autre astuce arrive (sauf dans la mine,
    // et l'astuce de la mine s'efface quand on s'en éloigne)
    if (mine.on || (TIPS.id === "mine" && !mineHintVisible())) el.hidden = true;
  }

  function fishBaitReady() {
    if (partie.baitSel && resCount(partie.baitSel)) return true;
    const have = Object.keys(BAITS).filter((id) => resCount(id) > 0);
    if (have.length === 1) {
      partie.baitSel = have[0];
      return true;
    }
    return false;
  }
  const baitEl = document.getElementById("baitPick");
  function openBaitPick() {
    const b = document.getElementById("bpList");
    b.innerHTML = "";
    const have = Object.keys(BAITS).filter((id) => resCount(id) > 0);
    if (!have.length) {
      b.appendChild(
        shopRow(
          "Aucun appât",
          "Fabrique des appâts au Comptoir avec des fruits (récoltés au bord des îles tropicales et de la mangrove).",
          null,
          "",
        ),
      );
    }
    for (const id of have) {
      const B = BAITS[id],
        d = document.createElement("div");
      d.className = "shoprow look";
      const cv = document.createElement("canvas");
      cv.width = cv.height = 68;
      cv.style.cssText = "width:34px;height:34px;flex:0 0 34px";
      drawResIcon(cv.getContext("2d"), 34, 34, 1.6, id);
      uiIconOutline(cv, 2.5, id);
      const t2 = document.createElement("div");
      t2.innerHTML = '<div class="iname"></div><p></p>';
      t2.querySelector(".iname").textContent = B.name + " × " + resCount(id);
      const effect = document.createElement("div");
      renderEffect(effect, itemEffect(id));
      t2.querySelector("p").replaceWith(effect);
      d.append(
        cv,
        t2,
        shopBtn("Choisir", true, () => {
          partie.baitSel = id;
          baitEl.hidden = true;
          paused = false;
          if (!seenCard("peche")) showTip("peche");
          startAim();
        }),
      );
      b.appendChild(d);
    }
    baitEl.hidden = false;
    paused = true;
    touch = null;
    wantCard("appats");
  }
  const {
    CAMP,
    drawCampGround,
    drawCampProps,
    drawCampfire,
    drawMine,
    updateVillage,
    drawHomeGround,
    drawHomeAlive,
    updateVillageLife,
    openVillageTalk,
    openShipyard,
    drawVillage,
    initBars,
    updateTide,
    tideBeach,
    drawTide,
    FRUIT_T,
    FLOE_GONE,
    fruitT,
    updateNature,
    updateFauna,
    drawFauna,
    drawCloudShadows,
    drawGulls,
    drawFlocks,
    updateIEV,
    drawIEV,
    swLabel,
    updateCards,
    portLights,
    craftBarrel,
    canCraft,
    craftBait,
    updateMoonFish,
  } = (() => {
    const CAMP = { x: HOME.x, y: HOME.y + 30 }; // La place du village

    function drawCampGround(ox, oy) {
      const X = CAMP.x + ox,
        Y = CAMP.y + oy;
      if (X < -70 || X > W + 70 || Y < -70 || Y > H + 70) return;
      ctx.fillStyle = "rgba(88,56,22,.50)";
      ctx.beginPath();
      ctx.ellipse(X + 1, Y + 2, 45, 31, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#d0b78c";
      ctx.beginPath();
      ctx.ellipse(X, Y + 2, 41, 27, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "#866441";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(X, Y + 2, 41, 27, 0, 0, 7);
      ctx.stroke();
    }
    function drawCampProps(ox, oy) {
      const X = CAMP.x + ox,
        Y = CAMP.y + oy;
      if (X < -70 || X > W + 70 || Y < -70 || Y > H + 70) return;
      // (2.6.263 : la petite caisse à droite du feu est retirée, à la demande de Nicolas)
    }
    function drawCampfire(ox, oy) {
      const X = CAMP.x + ox,
        Y = CAMP.y + oy;
      if (X < -70 || X > W + 70 || Y < -70 || Y > H + 70) return;
      const lit = FIRE.t > 0,
        k = lit ? Math.min(1.25, 0.65 + FIRE.t / FIRE.max) : 0;
      campFlick += (0.8 + Math.random() * 0.4 - campFlick) * 0.25;
      const stones = (front) => {
        for (let i = 0; i < 10; i++) {
          const a = (i * Math.PI) / 5,
            near = Math.sin(a) >= 0;
          if (near !== front) continue;
          const x = X + Math.cos(a) * 17,
            y = Y + Math.sin(a) * 8 + 4;
          ctx.fillStyle = "#565a60";
          ctx.strokeStyle = "#424147";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.roundRect(x - 4.5, y - 4, 9, 7, 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = i % 3 ? "#999b9e" : "#b0aaa0";
          ctx.beginPath();
          ctx.ellipse(x - 0.4, y - 3.7, 4.2, 2.4, -0.14, 0, 7);
          ctx.fill();
        }
      };
      ctx.fillStyle = lit ? "#3a2520" : "#554a42";
      ctx.beginPath();
      ctx.ellipse(X, Y + 4, 16, 8, 0, 0, 7);
      ctx.fill();
      stones(false);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(X, Y + 4);
        ctx.rotate(side * 0.23);
        ctx.fillStyle = lit ? "#70492f" : "#42362d";
        ctx.strokeStyle = "#372923";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.roundRect(-12, -2, 23, 5, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = lit ? "#d8a16a" : "#817264";
        ctx.beginPath();
        ctx.ellipse(10.5, 0.5, 2.3, 2.4, 0, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (lit) {
        const f = (17 + Math.sin(gameTime * 9) * 2) * campFlick * k,
          w = Math.sin(gameTime * 6) * 3,
          base = Y + 3;
        const flame = (color, width, height, lean) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(X - width, base);
          ctx.bezierCurveTo(
            X - width * 1.5,
            base - height * 0.4,
            X - width * 0.36,
            base - height * 0.35,
            X - width * 0.4,
            base - height * 0.65,
          );
          ctx.quadraticCurveTo(X + lean * 0.3, base - height * 0.52, X + lean, base - height);
          ctx.bezierCurveTo(
            X + width * 0.95,
            base - height * 0.68,
            X + width * 1.4,
            base - height * 0.24,
            X + width,
            base,
          );
          ctx.quadraticCurveTo(X, base + 3, X - width, base);
          ctx.fill();
        };
        flame("#d94725", 12 * k, f * 1.45, w);
        flame("#ff9a36", 8 * k, f * 1.15, w * 0.75);
        flame("#ffe49b", 4.2 * k, f * 0.75, w * 0.45);
      }
      stones(true);
      // Petit abri en bois, seulement sur l'ile de départ, sans obstacle supplémentaire.
      if (partie.campLevel > 0) {
        const hx = X - 27,
          hy = Y - 27;
        ctx.fillStyle = "rgba(55,30,12,.6)";
        ctx.fillRect(hx - 10, hy - 9, 23, 3);
        ctx.fillStyle = partie.campLevel > 1 ? "#bb8d56" : "#9f764a";
        ctx.beginPath();
        ctx.moveTo(hx - 14, hy - 7);
        ctx.lineTo(hx, hy - 21);
        ctx.lineTo(hx + 16, hy - 7);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#634326";
        ctx.lineWidth = 2;
        for (const dx of [-10, 12]) {
          ctx.beginPath();
          ctx.moveTo(hx + dx, hy - 6);
          ctx.lineTo(hx + dx, hy + 7);
          ctx.stroke();
        }
        if (partie.campLevel > 1) {
          ctx.fillStyle = "#f8d783";
          ctx.fillRect(hx + 3, hy, 4, 5);
        }
      }
      // Trépied vu de face, casserole suspendue au-dessus des flammes.
      const top = Y - 28,
        potY = Y - 16;
      ctx.strokeStyle = "#433128";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      for (const [dx, dy] of [
        [-21, 9],
        [21, 9],
        [12, -6],
      ]) {
        ctx.beginPath();
        ctx.moveTo(X, top);
        ctx.lineTo(X + dx, Y + dy);
        ctx.stroke();
      }
      ctx.strokeStyle = "#b1a08d";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(X, top + 2);
      ctx.lineTo(X, potY - 4);
      ctx.stroke();
      ctx.fillStyle = "#2c3035";
      ctx.strokeStyle = "#252228";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X - 8, potY);
      ctx.quadraticCurveTo(X - 7, potY + 9, X, potY + 9);
      ctx.quadraticCurveTo(X + 7, potY + 9, X + 8, potY);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = lit ? "#a37044" : "#58545a";
      ctx.beginPath();
      ctx.ellipse(X, potY, 8, 2.7, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,214,162,.45)";
      ctx.beginPath();
      ctx.moveTo(X - 5, potY + 4);
      ctx.quadraticCurveTo(X - 2, potY + 6, X + 1, potY + 5);
      ctx.stroke();
      if (lit) {
        if (Math.random() < 0.4)
          effects.push({
            x: CAMP.x + (Math.random() - 0.5) * 10,
            y: CAMP.y - 13,
            vx: (Math.random() - 0.5) * 14,
            vy: -28 - Math.random() * 20,
            life: 0.9,
            c: "255,170,60",
            r: 1.4,
          });
        if (Math.random() < 0.08)
          effects.push({
            x: CAMP.x + (Math.random() - 0.5) * 4,
            y: CAMP.y - 25,
            vx: 3,
            vy: -12,
            life: 2,
            c: "235,235,235",
            r: 3,
            grow: 1,
            a: 0.3,
          });
      } else {
        if (Math.random() < 0.03)
          effects.push({
            x: CAMP.x,
            y: CAMP.y - 4,
            vx: 2,
            vy: -8,
            life: 2.4,
            c: "150,145,140",
            r: 2.5,
            grow: 1,
            a: 0.25,
          });
        if (foot.on) {
          ctx.save();
          ctx.font = "800 8px Nunito, system-ui, sans-serif";
          const tx = "Feu éteint · touche pour ajouter du bois",
            w = ctx.measureText(tx).width + 10;
          ctx.fillStyle = "rgba(6,40,56,.85)";
          ctx.beginPath();
          ctx.roundRect(X - w / 2, Y - 34, w, 12, 6);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tx, X, Y - 27.5);
          ctx.restore();
        }
      }
    }
    // Surface and vegetation details at the real cave mouth. Keep the centre of the passage clear.
    function merWildMineEntrance(c){
      c.save();try{
        c.lineCap=c.lineJoin="round";
        // Layers of weathered stone; confined to the existing silhouette.
        c.save();try{
          c.clip(new Path2D("M-37 11 L-39 2 -33 -14 -25 -23 -16 -34 -1 -33 9 -29 18 -24 23 -14 33 -7 35 6 25 11 26 0 21 -11 13 -19 3 -20 -6 -13 -13 -2 -15 12 -19 15Z"));
          const g=c.createLinearGradient(-24,-32,23,14);
          g.addColorStop(0,"rgba(223,211,167,.44)");g.addColorStop(.42,"rgba(114,136,104,.14)");g.addColorStop(1,"rgba(29,55,43,.43)");
          c.fillStyle=g;c.fillRect(-42,-39,84,59);
          for(const [x,y,w] of [[-30,-6,9],[-27,-18,8],[-14,-28,9],[-3,-30,10],[14,-22,6],[28,-5,7],[-25,8,7]]){
            c.strokeStyle="rgba(38,53,43,.62)";c.lineWidth=1.1;c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x,y-2,x+w/2,y+.8);c.stroke();
            c.strokeStyle="rgba(206,211,168,.53)";c.lineWidth=.55;c.beginPath();c.moveTo(x-w/2,y-.8);c.quadraticCurveTo(x,y-2.8,x+w/2,y);c.stroke();
          }
        }finally{c.restore();}
        // Moss follows the ridge, roots cling to the sides rather than crossing the door.
        for(const [x,y,k] of [[-31,-12,1],[-22,-25,.9],[-10,-32,.8],[5,-29,.8],[18,-22,.75],[30,4,.85],[-29,9,1]]){
          const m=c.createRadialGradient(x-1,y-1,.2,x,y,6*k);m.addColorStop(0,"rgba(130,163,86,.88)");m.addColorStop(.55,"rgba(75,117,60,.75)");m.addColorStop(1,"rgba(45,76,45,0)");
          c.fillStyle=m;c.fillRect(x-6*k,y-6*k,12*k,12*k);
          for(let j=0;j<4;j++){c.fillStyle=j%2?"#9bb76a":"#557f48";c.beginPath();c.ellipse(x+(j-1.5)*1.6*k,y+Math.sin(j*2.7)*1.2*k,1.35*k,.65*k,-.3,0,Math.PI*2);c.fill();}
        }
        for(const [x,y,len,bend] of [[-26,-25,17,-4],[-19,-31,15,-5],[18,-22,10,5],[29,-9,11,3]]){
          c.strokeStyle="#604a32";c.lineWidth=2.15;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+bend*.2,y+len*.35,x+bend,y+len*.65,x+bend*.5,y+len);c.stroke();
          c.strokeStyle="#a18b5c";c.lineWidth=.55;c.beginPath();c.moveTo(x-.6,y);c.bezierCurveTo(x+bend*.2-.6,y+len*.35,x+bend-.6,y+len*.65,x+bend*.5-.6,y+len);c.stroke();
          for(let j=1;j<=3;j++){const px=x+bend*Math.sin(j*.6)*.6,py=y+j*len/4;c.fillStyle=j%2?"#739b59":"#9dbe72";c.beginPath();c.ellipse(px+2,py,2.4,1.1,-.65,0,Math.PI*2);c.fill();}
        }
        // Ferns and leaf litter flank the existing rails and never cover their centre.
        for(const [x,y,k] of [[-36,12,.85],[-24,16,.72],[34,10,.75],[-33,-5,.55]]){
          c.save();c.translate(x,y);c.scale(k,k);
          for(let j=-2;j<=2;j++){
            c.save();c.rotate(j*.45);const h=9+Math.abs(j);
            const leaf=c.createLinearGradient(0,0,0,-h);leaf.addColorStop(0,"#365c3b");leaf.addColorStop(1,"#a4c47a");
            c.fillStyle=leaf;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-3,-h*.6,0,-h);c.quadraticCurveTo(3,-h*.5,0,0);c.fill();
            c.strokeStyle="#c6d393";c.lineWidth=.45;c.beginPath();c.moveTo(0,-1);c.lineTo(0,-h+1);c.stroke();c.restore();
          }c.restore();
        }
        for(const [x,y,k] of [[-21,23,1],[-17,27,.7],[27,24,.8],[32,17,.9],[-30,18,.75]]){
          c.fillStyle="#766d55";c.beginPath();c.ellipse(x,y,2.4*k,1.4*k,-.25,0,Math.PI*2);c.fill();
          c.strokeStyle="#bcb08b";c.lineWidth=.55;c.beginPath();c.moveTo(x-1.4*k,y-.6);c.lineTo(x+.8*k,y-1);c.stroke();
        }
        // Existing timber supports: chipped highlights and darker grain.
        for(const x of [-9,21]){c.strokeStyle="rgba(43,35,25,.75)";c.lineWidth=.55;c.beginPath();c.moveTo(x,-7);c.quadraticCurveTo(x+1,-1,x,8);c.stroke();}
      }finally{c.restore();}
    }
    function paintHomeMineEntrance(c,X,Y,wild=false,phase=gameTime){
        c.save();
        c.translate(X, Y);
        c.scale(1.26, 1.26);
        const shape = (pts, fill) => fillMineShape(c, pts, fill);
        c.fillStyle = "#3b45373b";
        c.beginPath();
        c.ellipse(-3, 10, 38, 16, -0.12, 0, Math.PI * 2);
        c.fill();
        shape(
          [
            [-37, 12],
            [-40, 2],
            [-34, -15],
            [-26, -24],
            [-16, -35],
            [-1, -34],
            [9, -30],
            [18, -25],
            [24, -14],
            [34, -7],
            [36, 6],
            [26, 12],
            [6, 13],
            [-19, 16],
          ],
          "#5e635b",
        );
        shape(
          [
            [-40, 2],
            [-34, -15],
            [-26, -24],
            [-16, -35],
            [-1, -34],
            [-9, -24],
            [-24, -15],
            [-29, 5],
          ],
          "#8f8c78",
        );
        shape(
          [
            [-29, 5],
            [-24, -15],
            [-9, -24],
            [9, -30],
            [18, -25],
            [24, -14],
            [11, -10],
            [-5, 4],
          ],
          "#77796e",
        );
        shape(
          [
            [-37, 12],
            [-29, 5],
            [-5, 4],
            [5, 10],
            [-1, 15],
            [-19, 16],
          ],
          "#51584e",
        );
        shape(
          [
            [19, -25],
            [24, -14],
            [34, -7],
            [36, 6],
            [26, 12],
            [18, 8],
            [21, -6],
          ],
          "#4c544f",
        );
        shape(
          [
            [-31, -14],
            [-26, -24],
            [-17, -29],
            [-18, -24],
          ],
          "#a6a18a",
        );
        shape(
          [
            [-24, -15],
            [-9, -24],
            [6, -27],
            [11, -24],
            [-4, -20],
            [-17, -13],
          ],
          "#9c9885",
        );
        shape(
          [
            [-37, 5],
            [-26, -6],
            [-19, -9],
            [-6, -13],
            [-8, -9],
            [-22, -4],
            [-30, 7],
          ],
          "#676a59",
        );
        c.strokeStyle = "#494e42";
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(-28, -21);
        c.lineTo(-24, -15);
        c.lineTo(-28, -8);
        c.moveTo(-12, -34);
        c.lineTo(-7, -27);
        c.lineTo(4, -26);
        c.moveTo(24, -14);
        c.lineTo(29, -10);
        c.lineTo(26, -5);
        c.stroke();
        // L'ouverture suit un axe vertical. La roche conserve ses arêtes irrégulières.
        const axis = 7;
        shape(
          [
            [-14, 12],
            [-12, -1],
            [-6, -12],
            [3, -19],
            [13, -18],
            [21, -11],
            [27, 0],
            [26, 12],
          ],
          "#a19983",
        );
        const cave = c.createLinearGradient(0, -16, 0, 14);
        cave.addColorStop(0, "#12191b");
        cave.addColorStop(0.68, "#20201d");
        cave.addColorStop(1, "#4e412d");
        shape(
          [
            [-11, 11],
            [-10, -1],
            [-4, -11],
            [3, -16],
            [12, -15],
            [20, -9],
            [24, 0],
            [24, 11],
          ],
          cave,
        );
        shape(
          [
            [1, 10],
            [2, -2],
            [7, -10],
            [13, -9],
            [17, -2],
            [17, 10],
          ],
          "#121819",
        );
        shape(
          [
            [-12, 11],
            [26, 11],
            [30, 22],
            [25, 29],
            [12, 32],
            [-6, 29],
            [-15, 22],
          ],
          "#8b795b",
        );
        c.lineCap = "round";
        for (const [y, w] of [
          [6, 3],
          [11, 4],
          [17, 5],
          [23, 6],
          [29, 7],
        ]) {
          c.strokeStyle = y < 11 ? "#55432e" : "#6b5136";
          c.lineWidth = 1.8;
          c.beginPath();
          c.moveTo(axis - w, y);
          c.lineTo(axis + w, y);
          c.stroke();
        }
        c.lineWidth = 1.5;
        for (const sd of [-1, 1]) {
          const rail = c.createLinearGradient(0, -2, 0, 30);
          rail.addColorStop(0, "#3b3830");
          rail.addColorStop(1, "#88806a");
          c.strokeStyle = rail;
          c.beginPath();
          c.moveTo(axis + sd * 1.8, -2);
          c.lineTo(axis + sd * 5.5, 30);
          c.stroke();
        }
        c.fillStyle = "#593c28";
        c.fillRect(-10, -11, 4, 23);
        c.fillRect(20, -11, 4, 23);
        c.fillStyle = "#866140";
        c.fillRect(-12, -13, 38, 5);
        c.fillStyle = "#c39b65";
        c.fillRect(-11, -13, 36, 1.3);
        c.fillRect(-9, -8, 1, 18);
        c.fillRect(21, -8, 1, 18);
        c.strokeStyle = "#755039";
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-7, -8);
        c.lineTo(-7, 7);
        c.moveTo(23, -8);
        c.lineTo(23, 8);
        c.stroke();
        const glow = c.createRadialGradient(22, -1, 1, 22, -1, 21);
        glow.addColorStop(0, "#ffd17f8f");
        glow.addColorStop(1, "#ffd17f00");
        c.fillStyle = glow;
        c.fillRect(2, -22, 42, 44);
        c.fillStyle = "#32281e";
        c.fillRect(21.5, -8, 1, 5);
        c.fillRect(19, -4, 6, 7);
        c.fillStyle = "#ffd58a";
        c.fillRect(20.5, -2.8, 3, 4.4);
        c.fillStyle = "#fff0bc";
        c.fillRect(21.7, -2.4, 1, 3.7);
        for (const [x, y, k] of [
          [-33, 10, 1],
          [-23, 13, 0.85],
          [29, 9, 0.82],
          [-28, -14, 0.65],
          [-12, -34, 0.55],
        ]) {
          shape(
            [
              [x - 4 * k, y],
              [x - 3 * k, y - 6 * k],
              [x - k, y - 2 * k],
              [x + 1 * k, y - 7 * k],
              [x + 2 * k, y - 3 * k],
              [x + 5 * k, y - 5 * k],
              [x + 3 * k, y],
            ],
            "#657143",
          );
        }
        if(wild)merWildMineEntrance(c);
        // 2.6.295 : pont vers la mine — l'entrée devient plus inquiétante (souffle froid, yeux dans le noir, ossements)
        if (REGLAGES.mine.entreeSombre) {
          // le fond de l'ouverture s'enfonce dans le noir
          const fond = c.createRadialGradient(9, -2, 1, 9, -2, 16);
          fond.addColorStop(0, "rgba(2,3,5,.95)");
          fond.addColorStop(1, "rgba(2,3,5,0)");
          c.fillStyle = fond;
          c.beginPath();
          c.ellipse(9, -1, 12, 12, 0, 0, 7);
          c.fill();
          // deux yeux qui s'allument parfois au fond
          const cy = (phase % 7.3) / 7.3;
          if (cy > 0.82 && cy < 0.95) {
            const k = Math.sin(((cy - 0.82) / 0.13) * Math.PI),
              cligne = Math.abs(Math.sin(phase * 9)) > 0.15 ? 1 : 0.1;
            c.save();
            c.globalAlpha = k * cligne;
            c.fillStyle = "#ff5a3a";
            c.beginPath();
            c.ellipse(6.6, -4, 1, 0.6, 0, 0, 7);
            c.ellipse(11, -4, 1, 0.6, 0, 0, 7);
            c.fill();
            c.globalCompositeOperation = "lighter";
            c.globalAlpha = 0.35 * k * cligne;
            c.drawImage(softDot("255,90,58"), 3, -8, 12, 8);
            c.restore();
          }
          // souffle froid qui sort de la mine
          for (let n = 0; n < 3; n++) {
            const k = (phase * 0.16 + n / 3) % 1;
            c.fillStyle = `rgba(200,220,230,${0.22 * Math.sin(k * Math.PI)})`;
            c.beginPath();
            c.ellipse(
              9 + Math.sin(phase * 0.7 + n * 2) * 4 + k * 6,
              8 + k * 16,
              5 + k * 9,
              2 + k * 3,
              0,
              0,
              7,
            );
            c.fill();
          }
          // toile d'araignée dans le coin du cadre
          c.strokeStyle = "rgba(230,230,225,.55)";
          c.lineWidth = 0.4;
          c.beginPath();
          for (const a of [0, 0.5, 1, 1.5]) {
            c.moveTo(-10, -8);
            c.lineTo(-10 + Math.cos(a) * 7, -8 + Math.sin(a) * 7);
          }
          for (const r of [3, 5.5]) c.arc(-10, -8, r, 0, Math.PI / 2);
          c.stroke();
          // crâne et ossements au pied de l'entrée
          c.fillStyle = "#e6dcc4";
          c.strokeStyle = "#5a4a3a";
          c.lineWidth = 0.7;
          c.beginPath();
          c.ellipse(-16, 18, 3.2, 2.7, 0, 0, 7);
          c.fill();
          c.stroke();
          c.fillStyle = "#3a2a20";
          c.fillRect(-17.6, 17.4, 1.1, 1.1);
          c.fillRect(-15.4, 17.4, 1.1, 1.1);
          c.strokeStyle = "#e6dcc4";
          c.lineWidth = 1.2;
          c.beginPath();
          c.moveTo(-21, 22);
          c.lineTo(-13, 23.5);
          c.moveTo(-20, 24.5);
          c.lineTo(-14, 20.5);
          c.stroke();
        }
        c.restore();
    }
    function drawMine(ox, oy) {
      const X = MINE.x + ox,
        Y = MINE.y + oy;
      if (X < -105 || X > W + 105 || Y < -105 || Y > H + 105) {
        MINE.scr = { x: -999, y: -999 };
        return;
      }
      MINE.scr = { x: X + 9, y: Y + 12 };
      drawAtDepth(MINE.x, MINE.y + 15, 50, () => {
        paintHomeMineEntrance(ctx,X,Y,!!window.__merLiveArtPreview,gameTime);
      });
    }

    if(new URLSearchParams(location.search).get("test")==="1")window.__merMineEntrancePreview=(wild=false,phase=0)=>{
      const cv=document.createElement("canvas");cv.width=420;cv.height=380;const g=cv.getContext("2d");g.setTransform(3,0,0,3,210,175);paintHomeMineEntrance(g,0,0,wild,phase);return cv;
    };

    // ================= VILLAGE QUI GRANDIT (île de départ) =================

    const VILLAGE_MILESTONES = {
      3: ["PUITS", "Un point d’eau douce pour le port"],
      4: ["UN PHARE !", "Il éclaire le port la nuit"],
      5: ["CHANTIER NAVAL", "Ton île est devenue un vrai port"],
    };
    function updateVillage(silent) {
      const stage = harborProjects.chantier ? 5 : harborProjects.phare ? 4 : harborProjects.puits ? 3 : 1;
      if (stage === partie.vStage) return;
      const from = partie.vStage;
      partie.vStage = stage;
      if (!silent)
        for (let k = from + 1; k <= stage; k++) if (VILLAGE_MILESTONES[k]) victory(...VILLAGE_MILESTONES[k]);
    }

    const V_WP = [
      homePoint(-40, -10),
      homePoint(-70, 20),
      homePoint(-20, 40),
      homePoint(-50, -70),
      homePoint(0, -20),
      homePoint(-90, 30),
    ].map((v) => [v.x, v.y]);
    // Décors précalculés de l'île principale. Aucune collision, aucune donnée sauvegardée.
    let HOME_DECOR_SPRITE = null;
    function homeDecorSprite() {
      if (HOME_DECOR_SPRITE) return HOME_DECOR_SPRITE;
      const size = 340,
        mid = size / 2,
        cv = document.createElement("canvas");
      cv.width = cv.height = size;
      const g = cv.getContext("2d");
      let seed = 217;
      const rnd = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const protectedSpots = [
        CAMP,
        MINE,
        STORE_POS,
        OVEN_POS,
        village.forestPost,
        village.well,
        village.yard,
        ...village.houses,
        MARKET,
        ...MARKET.stalls,
      ];
      for (let i = 0; i < 160; i++) {
        const angle = rnd() * Math.PI * 2,
          r = 27 + Math.sqrt(rnd()) * 95,
          x = Math.cos(angle) * r,
          y = Math.sin(angle) * r;
        const wx = HOME.x + x,
          wy = HOME.y + y;
        if (protectedSpots.some((p) => Math.hypot(p.x - wx, p.y - wy) < 22)) continue;
        if (Math.abs(y) < 13 && x > 75) continue;
        const px = mid + x,
          py = mid + y,
          kind = rnd();
        if (kind < 0.55) {
          g.strokeStyle = rnd() > 0.5 ? "rgba(35,109,58,.50)" : "rgba(133,174,78,.64)";
          g.lineWidth = 0.8;
          g.beginPath();
          g.moveTo(px, py + 2);
          g.lineTo(px - 2, py - 2 - rnd() * 3);
          g.moveTo(px, py + 2);
          g.lineTo(px + 2, py - 3 - rnd() * 2);
          g.stroke();
        } else if (kind < 0.78) {
          g.fillStyle = rnd() > 0.5 ? "#dfe4c0" : "#b8beb2";
          g.beginPath();
          g.ellipse(px, py, 1.7 + rnd() * 2, 1.1 + rnd(), rnd(), 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = "rgba(68,82,65,.35)";
          g.lineWidth = 0.5;
          g.stroke();
        } else {
          const col = ["#f9d16a", "#f4b4cf", "#fff5d2", "#a8d5f0"][(rnd() * 4) | 0];
          g.fillStyle = col;
          for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            g.beginPath();
            g.arc(px + Math.cos(a) * 2, py + Math.sin(a) * 2, 1.2, 0, Math.PI * 2);
            g.fill();
          }
          g.fillStyle = "#e5a94b";
          g.fillRect(px - 0.65, py - 0.65, 1.3, 1.3);
        }
      }
      HOME_DECOR_SPRITE = cv;
      return cv;
    }
    function drawHomeDecor(ox, oy) {
      return; // Plus de chemins ni de décor de village tracés d'avance
    }
    // Refonte forte 2.1.8 : sol peint une seule fois sur canvas, limité au cœur de l'île.
    let HOME_GROUND_SPRITE = null;
    function homeGroundSprite() {
      if (HOME_GROUND_SPRITE) return HOME_GROUND_SPRITE;
      // Sol précalculé en haute définition (net, sans scintillement en marchant).
      const S = 560,
        C = S / 2,
        K = Math.min(devicePixelRatio || 1, 2),
        cv = document.createElement("canvas");
      cv.width = cv.height = Math.ceil(S * K);
      const g = cv.getContext("2d");
      g.setTransform(K, 0, 0, K, C * K, C * K);
      const ellipse = (x, y, rx, ry, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
      };
      // Grand socle végétal : trois nuances assez contrastées pour être vues même sur téléphone.
      // Un seul socle vert fondu + un cercle de terre net sous le feu de camp.
      {
        const gg = g.createRadialGradient(-14, 10, 40, -14, 10, 140);
        gg.addColorStop(0, "rgba(30,122,66,.34)");
        gg.addColorStop(0.8, "rgba(30,122,66,.24)");
        gg.addColorStop(1, "rgba(30,122,66,0)");
        g.fillStyle = gg;
        g.beginPath();
        g.ellipse(-14, 10, 140, 134, 0, 0, Math.PI * 2);
        g.fill();
      }
      const CGX = CAMP.x - HOME.x,
        CGY = CAMP.y - HOME.y,
        CGR = 54;
      {
        const gd = g.createRadialGradient(CGX, CGY, 8, CGX, CGY, CGR + 4);
        gd.addColorStop(0, "rgba(184,144,96,.96)");
        gd.addColorStop(0.86, "rgba(172,133,88,.94)");
        gd.addColorStop(1, "rgba(150,114,74,0)");
        g.fillStyle = gd;
        g.beginPath();
        g.ellipse(CGX, CGY, CGR + 4, (CGR + 4) * 0.84, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "rgba(118,88,54,.38)";
        g.lineWidth = 1.3;
        g.setLineDash([2, 5]);
        g.beginPath();
        g.ellipse(CGX, CGY, CGR - 4, (CGR - 4) * 0.84, 0, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);
      }
      // Lab10: soft ground texture, cached once.
      for(let i=0;i<110;i++){
        const a=i*2.399963,r=130*Math.sqrt((i+.5)/110),x=Math.cos(a)*r-14,y=Math.sin(a)*r;
        if(Math.hypot(x-CGX,(y-CGY)/.84)<CGR+7)continue;
        ellipse(x,y,2+(i%5),.7+(i%3)*.4,i%2?"rgba(224,233,152,.15)":"rgba(34,82,42,.14)");
      }
      // Anneaux de pierre grossiers et touffes : tous précalculés.
      let seed = 218;
      const rand = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < 70; i++) {
        // Quelques touffes discrètes, plus de fleurs
        const a = rand() * 6.283185,
          r = Math.sqrt(rand()) * 131,
          x = Math.cos(a) * r - 14,
          y = Math.sin(a) * r;
        if (Math.hypot((x - CGX) / 1, (y - CGY) / 0.84) < CGR + 6) continue;
        if (rand() < 0.25) continue;
        g.strokeStyle = rand() < 0.5 ? "rgba(26,92,49,.67)" : "rgba(203,231,111,.72)";
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x, y + 3);
        g.lineTo(x - 3, y - 3 - rand() * 4);
        g.moveTo(x, y + 3);
        g.lineTo(x + 3, y - 3 - rand() * 4);
        g.stroke();
      }
      for (let i = 0; i < 0; i++) {
        const a = i * 2.3999,
          r = 101 + rand() * 25,
          x = Math.cos(a) * r - 9,
          y = Math.sin(a) * r;
        const col = ["#f5d28e", "#f7a2b9", "#e9e7c2", "#b3d7e9"][i % 4];
        for (let k = 0; k < 5; k++) {
          const v = (k * Math.PI * 2) / 5;
          ellipse(x + Math.cos(v) * 2.7, y + Math.sin(v) * 2.7, 1.9, 1.9, col);
        }
        ellipse(x, y, 1.35, 1.35, "#e4a63e");
      }

      g.setTransform(1, 0, 0, 1, 0, 0);
      HOME_GROUND_SPRITE = cv;
      return cv;
    }
    function drawHomeGround(ox, oy) {
      const x = HOME.x + ox - 280,
        y = HOME.y + oy - 280;
      if (x > W + 5 || y > H + 5 || x + 560 < -5 || y + 560 < -5) return;
      ctx.drawImage(homeGroundSprite(), x, y, 560, 560);
    }
    function drawHomePaths(ox, oy) {
      return; // Plus de sentiers tracés d'avance, tu poses tes chemins en décoration
    }
    // Trois plates-bandes existantes du village, sans ressource ni monde supplémentaire.
    // Touffes d'herbe qui ondulent au vent et lucioles la nuit sur l'île principale
    let GRASS = null;
    function homeGrass() {
      if (GRASS) return GRASS;
      GRASS = [];
      for (let i = 0; i < 300 && GRASS.length < 110; i++) {
        const a = hash(i, 3.1) * Math.PI * 2,
          r = HOME.r * (0.18 + hash(i, 7.7) * 0.52),
          x = HOME.x + Math.cos(a) * r,
          y = HOME.y + Math.sin(a) * r;
        if (blocked(x, y, 14) || !inIsland(islands[0], x, y, 0.72)) continue;
        GRASS.push({ x, y, s: 0.8 + hash(i, 1.3) * 0.5, ph: hash(i, 9.9) * 7 });
      }
      return GRASS;
    }
    function drawHomeAlive(ox, oy) {
      if (ecoMode) return;
      const is = islands[0];
      if (!is || Math.abs(HOME.x + ox - W / 2) > W + HOME.r || Math.abs(HOME.y + oy - H / 2) > H + HOME.r)
        return;
      const wv = 0.3 + wxWindStrength(),
        wa = weatherState.windA,
        bx = Math.cos(wa);
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineWidth = 1.3;
      for (const g of homeGrass()) {
        const X = g.x + ox,
          Y = g.y + oy;
        if (X < -20 || Y < -20 || X > W + 20 || Y > H + 20) continue;
        const b = (Math.sin(gameTime * 1.6 + g.x * 0.03 + g.y * 0.02) * 0.6 + 0.4) * wv * bx * 3 * g.s;
        const winter=season()===3;
        ctx.fillStyle='rgba(36,65,26,.14)';ctx.beginPath();ctx.ellipse(X,Y,4.6*g.s,1.5*g.s,0,0,Math.PI*2);ctx.fill();
        for(let i=0;i<5;i++){
          const dx=(i-2)*1.45*g.s,h=(5.4+3.1*(1-Math.abs(i-2)/2))*g.s, lean=b+(i-2)*1.3*g.s;
          ctx.fillStyle=winter?['#a8b8a0','#d3dec6','#b7c9ae'][i%3]:['#376a35','#6b9b45','#94b65b'][i%3];
          ctx.beginPath();ctx.moveTo(X+dx-.65*g.s,Y);ctx.quadraticCurveTo(X+dx+lean*.35,Y-h*.62,X+dx+lean,Y-h);ctx.quadraticCurveTo(X+dx+lean*.22+.8*g.s,Y-h*.40,X+dx+.65*g.s,Y);ctx.closePath();ctx.fill();
        }
      }
      ctx.restore();
      // (les lucioles de la nuit sont dorées et en essaims : js/17d-soirees.js)
    }

    function villagePost(i) {
      return i === 0
        ? [village.forestPost.x + 4, village.forestPost.y + 20, village.forestPost.x]
        : [village.well.x + 14, village.well.y + 6, village.well.x];
    }
    function updateVillageLife(dt) {
      updateNewFolk(dt);
      for (const [i, f] of village.folk.entries()) {
        if (i === 0 && gardenerJob(f, dt)) continue;
        npcRoutine(f, villagePost(i), [village.houses[i].x + 18, village.houses[i].y + 18], 12, dt);
      }
    }
    // La Garde forestière va replanter elle-même les souches de l'île principale, le jour
    function gardenerJob(f, dt) {
      const is = islands[0];
      if (!is || !is.trees) return false;
      if (!f.job) {
        f.jobCd = (f.jobCd || 0) - dt;
        if (f.jobCd > 0 || npcPhase() !== "jour") return false;
        f.jobCd = 2;
        let best = null,
          bd = 1e9;
        for (const tr of is.trees) {
          if (!tr.cut || partie.dayT - tr.cut < 20 || tr.bx == null) continue;
          const d = Math.hypot(tr.bx - f.x, tr.by - f.y);
          if (d < bd) {
            bd = d;
            best = tr;
          }
        }
        if (!best) return false;
        const [sx, sy] = npcSafePoint(best.bx, best.by);
        f.job = { tr: best, x: sx, y: sy, t: 0, stuck: 0 };
        f.arrived = false;
        f.phase = null;
      }
      const J = f.job;
      if (!J.tr.cut || npcPhase() !== "jour") {
        f.job = null;
        f.phase = null;
        return false;
      }
      f.ph += dt;
      const dx = J.x - f.x,
        dy = J.y - f.y,
        d = Math.hypot(dx, dy);
      if (d > 3) {
        const px = f.x,
          py = f.y;
        f.wait = 0;
        npcSafeStep(f, dx / d, dy / d, 16, dt);
        f.a = Math.atan2(dy, dx);
        f.dir = dx > 0 ? 1 : -1;
        f.social = 0;
        if (Math.hypot(f.x - px, f.y - py) < 0.05) {
          J.stuck += dt;
          if (J.stuck > 4) {
            f.job = null;
            f.phase = null;
            f.jobCd = 30;
          }
        }
        return true;
      }
      J.t += dt;
      f.gest = 1;
      f.wait = 99;
      if (J.t > 1.6) {
        treeReplant(J.tr);
        popText(J.tr.x, J.tr.y - 12, "Pousse replantée", "140,220,110");
        f.job = null;
        f.phase = null;
        f.gest = 0;
      }
      return true;
    }
    const villageTalkEl = document.getElementById("villageTalk");
    let villageTalkFrom = "Marchande";
    // Portrait du villageois à côté de sa bulle (mêmes couleurs que sur l'île)
    const VILLAGER_LOOKS = {
      Marchande: { shirt: "#c0392b", hair: "#49372b", long: 1, jewel: "#d5ae55" },
      Charpentier: { shirt: "#91623d", hair: "#5a3a22", beard: 1, apron: "#c7a47d" },
      Pêcheur: { shirt: "#357b9d", hair: "#3a2a20", hat: "#365b78", beard: 1 },
      "Garde forestière": { shirt: "#568348", hair: "#7a4a24", long: 1, hat: "#d7b36d" },
      Cuisinière: { shirt: "#e8d9c0", hair: "#6a3a1a", long: 1, hat: "#ffffff" },
      Apicultrice: { shirt: "#e0a020", hair: "#c08040", long: 1, jewel: "#f4d060" },
      "Gardien du phare": { shirt: "#2c3e66", hair: "#9a9a9a", beard: 1, hat: "#1f2c48" },
      Forgeron: { shirt: "#4a5058", hair: "#2b211b", beard: 1, apron: "#6a4a2a" },
      "Habitant du port": { shirt: "#8a4a8a", hair: "#2b211b" },
    };
    function drawFace(cv, who) {
      const F = VILLAGER_LOOKS[who] || { shirt: "#aa6442", hair: "#49372b" },
        c = cv.getContext("2d");
      c.clearRect(0, 0, 128, 128);
      c.save();
      c.beginPath();
      c.arc(64, 64, 64, 0, 7);
      c.clip();
      const bg = c.createLinearGradient(0, 0, 0, 128);
      bg.addColorStop(0, "#f4e3bb");
      bg.addColorStop(1, "#d9b98a");
      c.fillStyle = bg;
      c.fillRect(0, 0, 128, 128);
      c.lineJoin = "round";
      c.strokeStyle = "#3a2410";
      c.lineWidth = 3;
      if (F.long) {
        c.fillStyle = F.hair;
        c.beginPath();
        c.ellipse(64, 66, 32, 38, 0, 0, 7);
        c.fill();
      }
      c.fillStyle = F.shirt;
      c.beginPath();
      c.moveTo(14, 130);
      c.quadraticCurveTo(18, 92, 64, 90);
      c.quadraticCurveTo(110, 92, 114, 130);
      c.closePath();
      c.fill();
      c.stroke();
      if (F.apron) {
        c.fillStyle = F.apron;
        c.beginPath();
        c.roundRect(44, 98, 40, 34, 6);
        c.fill();
        c.stroke();
        c.strokeStyle = F.apron;
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(48, 100);
        c.lineTo(40, 90);
        c.moveTo(80, 100);
        c.lineTo(88, 90);
        c.stroke();
        c.strokeStyle = "#3a2410";
        c.lineWidth = 3;
      }
      c.fillStyle = "#e7b88c";
      c.fillRect(56, 78, 16, 16);
      c.beginPath();
      c.ellipse(64, 60, 25, 28, 0, 0, 7);
      c.fill();
      c.stroke();
      c.beginPath();
      c.ellipse(39, 62, 4, 7, 0, 0, 7);
      c.ellipse(89, 62, 4, 7, 0, 0, 7);
      c.fill();
      if (F.beard) {
        c.fillStyle = F.hair;
        c.beginPath();
        c.moveTo(42, 66);
        c.quadraticCurveTo(44, 92, 64, 94);
        c.quadraticCurveTo(84, 92, 86, 66);
        c.quadraticCurveTo(76, 78, 64, 78);
        c.quadraticCurveTo(52, 78, 42, 66);
        c.fill();
      }
      c.fillStyle = F.hair;
      c.beginPath();
      c.ellipse(64, 42, 27, 15, 0, Math.PI, 0);
      c.quadraticCurveTo(80, 44, 64, 40);
      c.quadraticCurveTo(50, 46, 37, 44);
      c.fill();
      if (F.hat) {
        c.fillStyle = F.hat;
        c.beginPath();
        c.ellipse(64, 38, 40, 9, 0, 0, 7);
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(42, 38);
        c.quadraticCurveTo(44, 14, 64, 14);
        c.quadraticCurveTo(84, 14, 86, 38);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = "rgba(0,0,0,.18)";
        c.fillRect(43, 30, 42, 5);
      }
      const bl = (gameTime * 1.3) % 4 < 0.12;
      c.fillStyle = "#2b211b";
      if (bl) {
        c.fillRect(49, 60, 9, 2.5);
        c.fillRect(70, 60, 9, 2.5);
      } else {
        c.beginPath();
        c.ellipse(53.5, 60, 3.6, 4.4, 0, 0, 7);
        c.ellipse(74.5, 60, 3.6, 4.4, 0, 0, 7);
        c.fill();
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(55, 58.5, 1.3, 0, 7);
        c.arc(76, 58.5, 1.3, 0, 7);
        c.fill();
      }
      c.strokeStyle = "#5a3418";
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(48, 52);
      c.lineTo(58, 51);
      c.moveTo(70, 51);
      c.lineTo(80, 52);
      c.stroke();
      c.fillStyle = "rgba(230,120,110,.45)";
      c.beginPath();
      c.ellipse(46, 69, 5, 3, 0, 0, 7);
      c.ellipse(82, 69, 5, 3, 0, 0, 7);
      c.fill();
      c.strokeStyle = "#7a3a22";
      c.lineWidth = 2.6;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(56, 74);
      c.quadraticCurveTo(64, 80, 72, 74);
      c.stroke();
      if (F.jewel) {
        c.fillStyle = F.jewel;
        c.beginPath();
        c.arc(39, 72, 3, 0, 7);
        c.arc(89, 72, 3, 0, 7);
        c.fill();
        c.beginPath();
        c.arc(64, 98, 4, 0, 7);
        c.fill();
      }
      c.restore();
    }
    function openVillageTalk(who) {
      villageTalkFrom = who || "Habitant";
      document.getElementById("villageTalkTitle").textContent = villageTalkFrom;
      try {
        drawFace(document.getElementById("villageTalkFace"), villageTalkFrom);
      } catch (_) {}
      const lines = {
        Marchande:
          "Les commandes du port changent chaque jour. Regarde quels poissons sont recherchés avant de vendre tes prises.",
        Charpentier:
          "Rassemble du bois et du fer. Les améliorations du navire t’aideront lors de tes prochaines expéditions.",
        Pêcheur:
          "Les bancs changent selon l’endroit et l’heure. Varie les appâts et regarde les commandes du port avant de prendre la mer.",
        "Garde forestière":
          "Quand je vois une souche sur l’île, je replante un arbre. Le port a besoin de bois pour entretenir les bateaux.",
        "Habitant du port":
          "Le village s’anime au lever du jour et se repose à la nuit. Le chantier naval ouvre quand le port grandit.",
      };
      {
        const nl = NEWF_LINE[villageTalkFrom];
        document.getElementById("villageTalkText").textContent = nl
          ? typeof nl === "function"
            ? nl()
            : nl
          : lines[villageTalkFrom] || "Bienvenue au port !";
      }
      const action = document.getElementById("villageTalkAction");
      action.textContent = NEWF_ACT[villageTalkFrom]
        ? NEWF_ACT[villageTalkFrom]
        : villageTalkFrom === "Charpentier"
          ? "Voir les plans du bateau"
          : villageTalkFrom === "Marchande"
            ? "Troc du jour"
            : "Voir les commandes";
      if (villageTalkFrom === "Pêcheur" && parrot.quest < 3) {
        if (parrot.quest === 0) {
          parrot.quest = 1;
          saveGame();
        }
        document.getElementById("villageTalkText").textContent =
          parrot.quest === 2
            ? "Tu lui as laissé une baie ? Recule de quelques pas. Il descendra quand il se sentira en sécurité."
            : "J’ai entendu un cri sur la plage au nord-est du ponton. Un perroquet se cache sur un morceau d’épave. Approche doucement et laisse-lui une baie sauvage.";
      }
      if (villageTalkFrom === "Pêcheur" && parrot.quest >= 3) {
        const unknown = SPECIES.find((S, i) => !partie.flog[i]?.n && !S.moon && !S.wxs);
        document.getElementById("villageTalkText").textContent = unknown
          ? "Tu as déjà sorti un " +
            unknown.name +
            " ? Cherche du côté de " +
            habitat(unknown).toLowerCase() +
            (unknown.night ? " à la nuit tombée." : ". Les remous te donneront sa position.")
          : "Tu connais bien ces eaux. Certains poissons se montrent quand la pluie bat la surface ou sous la pleine lune.";
      }
      if (villageTalkFrom === "Marchande")
        document.getElementById("villageTalkText").textContent =
          "J’ai trois échanges à te proposer aujourd’hui. Au comptoir, on cherche surtout : " +
          demandTxt() +
          ". Ils se vendent bien plus cher !";
      villageTalkEl.hidden = false;
      paused = true;
      touch = null;
    }
    document.getElementById("villageTalkClose").addEventListener("click", () => {
      villageTalkEl.hidden = true;
      paused = false;
    });
    document.getElementById("villageTalkAction").addEventListener("click", () => {
      villageTalkEl.hidden = true;
      paused = false;
      if (villageTalkFrom === "Charpentier") openShipyard(true);
      else if (villageTalkFrom === "Marchande") openTroc();
      else if (villageTalkFrom === "Cuisinière") markCraftStation("fire");
      else if (villageTalkFrom === "Apicultrice") openBuyer();
      else if (villageTalkFrom === "Gardien du phare") {
        renderLetters();
        logEl.hidden = false;
        paused = true;
      } else if (villageTalkFrom === "Forgeron") openCraft("gear");
      else {
        shopSub = "vendre";
        openShop("shop");
      }
    });
    villageTalkEl.addEventListener("pointerdown", (e) => e.stopPropagation());

    function openShipyard(readOnly = false) {
      if (!readOnly && !canUseShipyard()) return;
      openShop("yard", "amel", readOnly);
    }
    function drawVillage(ox, oy) {
      if (partie.vStage < 2) return;
      const X0 = HOME.x + ox,
        Y0 = HOME.y + oy;
      const P = (v) => [v.x + ox, v.y + oy];
      drawHomePaths(ox, oy);
      drawHomeDecor(ox, oy);
      // Étendard visible du port, uniquement visuel : on repère directement la nouvelle direction artistique.
      if (false) {
        const px = MARKET.x + ox + 6,
          py = MARKET.y + oy - 104;
        ctx.save();
        ctx.fillStyle = "#634629";
        ctx.fillRect(px - 67, py - 16, 134, 29);
        ctx.fillStyle = "#ecd3a4";
        ctx.fillRect(px - 64, py - 13, 128, 23);
        ctx.strokeStyle = "#875d3b";
        ctx.lineWidth = 2;
        ctx.strokeRect(px - 64, py - 13, 128, 23);
        ctx.fillStyle = "#4f3824";
        ctx.textAlign = "center";
        ctx.font = "900 11px Nunito,system-ui";
        ctx.fillText("PORT DES ALIZÉS", px, py + 1);
        ctx.font = "800 7px Nunito,system-ui";
        ctx.fillText("VILLAGE TROPICAL", px, py + 8);
        ctx.restore();
      }
      village.houses.forEach((h, i) => {
        const [x, y] = P(h);
        if (x < -65 || x > W + 65 || y < -65 || y > H + 65) return;
        const design = i
          ? { sh: "#af7858", wall: "#d9b98e", gable: 1, seed: 5, roof: "#bc965a" }
          : { sh: "#578d87", seed: 9, net: 1, roof: "#cbad66" };
        drawAtDepth(h.x, h.y, 38, () => {
          drawIsle("house:" + i, x, y - 17, 86, 88, (c) => isleHouse(c, design));
        });
      });
      // étape 3 : puits, filets, villageois
      if (partie.vStage >= 3) {
        {
          const [x, y] = P(village.well);
          drawAtDepth(village.well.x, village.well.y + 6, 30, () =>
            drawIsle("well", x, y - 6, 36, 62, isleWell),
          );
        }
        if (false) {
          const [x, y] = P(village.nets);
          ctx.strokeStyle = "#67472c";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x - 16, y - 6);
          ctx.lineTo(x - 16, y + 6);
          ctx.moveTo(x + 16, y - 6);
          ctx.lineTo(x + 16, y + 6);
          ctx.stroke();
          ctx.strokeStyle = "rgba(120,100,70,.8)";
          ctx.lineWidth = 0.7;
          const sw = Math.sin(gameTime * 2) * 1.5;
          for (let i = 0; i <= 8; i++) {
            ctx.beginPath();
            ctx.moveTo(x - 16 + i * 4, y - 5);
            ctx.quadraticCurveTo(x - 16 + i * 4 + sw, y, x - 16 + i * 4, y + 5);
            ctx.stroke();
          }
          for (let j = -1; j <= 1; j++) {
            ctx.beginPath();
            ctx.moveTo(x - 16, y + j * 4);
            ctx.quadraticCurveTo(x, y + j * 4 + 3 + sw, x + 16, y + j * 4);
            ctx.stroke();
          }
        }
      }
      // Habitants visibles dès le début, indépendamment des bâtiments à débloquer.
      drawPortVillagers(ox, oy);
      // étape 4 : phare
      if (partie.vStage >= 4) {
        const [x, y] = P(village.light);
        drawAtDepth(village.light.x, village.light.y + 12, 34, () =>
          drawIsle("light", x, y - 18, 44, 132, isleLight),
        );
        {
          const dk = darkness();
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.3 + 0.6 * dk;
          ctx.drawImage(softDot("255,230,150"), x - 22, y - 18 - 47 - 22, 44, 44);
          ctx.restore();
        }
      }
      // Étape 5 : une épave reconvertie en chantier naval, sans changer son emplacement.
      if (partie.vStage >= 5) {
        const [x, y] = P(village.yard);
        drawAtDepth(village.yard.x, village.yard.y + 18, 62, () =>
          drawIsle("yard", x, y - 6, 110, 72, isleYard),
        );
        if (false) {
          ctx.fillStyle = "rgba(6,40,56,.91)";
          ctx.beginPath();
          ctx.roundRect(x - 43, y - 54, 86, 15, 5);
          ctx.fill();
          ctx.fillStyle = "#fcf2da";
          ctx.font = "800 9px Nunito,system-ui";
          ctx.textAlign = "center";
          ctx.fillText("CHANTIER NAVAL", x, y - 44);
        }
        const cols = ["#cc5347", "#f6d674", "#376da0"];
        village.flags.forEach((f, i) => {
          const [fx2, fy2] = P(f);
          ctx.fillStyle = "#573d27";
          ctx.beginPath();
          ctx.arc(fx2, fy2, 2.2, 0, 7);
          ctx.fill();
          ctx.fillStyle = cols[i % 3];
          ctx.beginPath();
          ctx.moveTo(fx2, fy2 - 1.5);
          for (let k = 0; k <= 5; k++)
            ctx.lineTo(fx2 + k * 2.4, fy2 - 1.5 + Math.sin(gameTime * 8 - k) * 1.2);
          for (let k = 5; k >= 0; k--)
            ctx.lineTo(fx2 + k * 2.4, fy2 + 2.5 + Math.sin(gameTime * 8 - k) * 1.2);
          ctx.fill();
        });
      }
    }

    let SHIPWRECK_WORKSHOP_SPRITE = null;

    // ================= MARÉES =================
    // Deux cycles haute/basse par journée de jeu. À marée basse : plages plus larges, bancs de sable avec coquillages
    let lowK = 0;
    const BARS = []; // TIDE_T : une demi-journée de jeu

    // 1 = haute, -1 = basse

    function initBars() {
      let sd = 4242;
      const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (const is of islands) {
        const n = 1 + (rr() < 0.5 ? 1 : 0);
        for (let k = 0; k < n; k++) {
          for (let q = 0; q < 8; q++) {
            const a = rr() * Math.PI * 2,
              d = radiusAt(is, a) * 1.55 + 28,
              x = is.x + Math.cos(a) * d,
              y = is.y + Math.sin(a) * d;
            if (
              coastDist(x, y) < 22 ||
              Math.hypot(x - DOCK.x, y - DOCK.y) < 140 ||
              BARS.some((b) => Math.hypot(b.x - x, b.y - y) < 90)
            )
              continue;
            BARS.push({
              x,
              y,
              a: a + Math.PI / 2 + (rr() - 0.5) * 0.6,
              L: 26 + rr() * 20,
              Wd: 9 + rr() * 5,
              cyc: -1,
              shells: [],
              seed: rr() * 99,
            });
            break;
          }
        }
      }
    }
    function updateTide(dt) {
      const lv = tideLevel();
      if (lowK > 0.6 && BARS.some((b) => Math.hypot(b.x - boat.x, b.y - boat.y) < 500)) wantCard("marees");
      lowK +=
        ((evtOn("bigtide") ? 1 : lv < -0.15 ? Math.min(1, (-lv - 0.15) * 1.8) : 0) - lowK) *
        Math.min(1, dt * 1.5);
      const cyc = Math.floor(partie.dayT / TIDE_T) + (evtOn("bigtide") ? 1e4 : 0);
      for (const b of BARS) {
        const d = Math.hypot(boat.x - b.x, boat.y - b.y);
        if (d > 1400) continue;
        if (lowK > 0.45 && b.cyc !== cyc) {
          b.cyc = cyc;
          b.shells = [];
          const n = 2 + ((Math.random() * 2) | 0) + (season() === 1 ? 1 : 0) + (evtOn("bigtide") ? 3 : 0);
          for (let k = 0; k < n; k++) {
            const u = (Math.random() - 0.5) * 1.4 * b.L,
              v = (Math.random() - 0.5) * 0.9 * b.Wd;
            b.shells.push({
              x: b.x + Math.cos(b.a) * u - Math.sin(b.a) * v,
              y: b.y + Math.sin(b.a) * u + Math.cos(b.a) * v,
              k: (Math.random() * 3) | 0,
            });
          }
          if (Math.random() < (evtOn("bigtide") ? 0.35 : season() === 1 ? 0.08 : 0.03))
            chests.push({
              x: b.x,
              y: b.y,
              r: Math.min(4, rollRarity() + 1),
              ph: Math.random() * 7,
              keep: false,
            });
        }
        if (lowK > 0.45 && !partie.sinking)
          for (let k = b.shells.length - 1; k >= 0; k--) {
            const sh = b.shells[k];
            if (Math.hypot(boat.x - sh.x, boat.y - sh.y) < 24) {
              b.shells.splice(k, 1);
              const g = 3 + ((Math.random() * 4) | 0);
              partie.gold += g;
              showGold();
              popText(sh.x, sh.y - 8, "+" + g + " or", "255,215,94");
              if (audioCtx) tone(1200 + Math.random() * 300, 0.08, "sine", 0.04);
            }
          }
      }
    }
    // plage élargie à marée basse : dessinée sous les arbres de l'île
    function tideBeach(is, X, Y) {
      if (lowK < 0.02) return;
      ctx.save();
      if (is.home) {
        const x0 = X + HOME.r * 0.66,
          x1 = X + (DOCK.x - HOME.x) + 12;
        ctx.beginPath();
        ctx.rect(X - 2000, Y - 2000, 4000, 4000);
        ctx.rect(x0, Y - 14, x1 - x0, 28);
        ctx.clip("evenodd");
      } // Pas de sable de marée sur le ponton
      ctx.globalAlpha = lowK * 0.8;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2,
          r = radiusAt(is, a) + 2 + (season() === 1 ? 16 : 11) * lowK;
        ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
      }
      for (let i = 48; i >= 0; i--) {
        const a = (i / 48) * Math.PI * 2,
          r = radiusAt(is, a) * 0.98;
        ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = is.b === 2 ? "#d8e2e6" : is.b === 3 ? "#6a5a52" : "#d8c08a";
      ctx.fill();
      ctx.globalAlpha = lowK * 0.45;
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2,
          r = radiusAt(is, a) + 2 + (season() === 1 ? 16 : 11) * lowK + Math.sin(gameTime * 2 + i) * 1;
        ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
      }
      ctx.stroke();
      ctx.restore();
    }
    function drawTide(ox, oy) {
      if (lowK < 0.02) return;
      // bancs de sable
      const k = Math.max(0, Math.min(1, (lowK - 0.25) / 0.5));
      if (k <= 0) return;
      for (const b of BARS) {
        const X = b.x + ox,
          Y = b.y + oy;
        if (X < -60 || X > W + 60 || Y < -60 || Y > H + 60) continue;
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(b.a);
        ctx.globalAlpha = k;
        ctx.fillStyle = "rgba(120,180,170,.35)";
        ctx.beginPath();
        ctx.ellipse(0, 0, b.L + 8, b.Wd + 6, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#d6be88";
        ctx.beginPath();
        for (let i = 0; i <= 20; i++) {
          const a = (i / 20) * Math.PI * 2,
            r = 1 + Math.sin(a * 3 + b.seed) * 0.08;
          ctx.lineTo(Math.cos(a) * b.L * r, Math.sin(a) * b.Wd * r);
        }
        ctx.fill();
        ctx.fillStyle = "#e8d4a0";
        ctx.beginPath();
        ctx.ellipse(-b.L * 0.15, -b.Wd * 0.2, b.L * 0.6, b.Wd * 0.45, 0, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "rgba(160,130,80,.35)";
        ctx.lineWidth = 0.8;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(-b.L * 0.6, i * 3);
          ctx.quadraticCurveTo(0, i * 3 + 2, b.L * 0.6, i * 3);
          ctx.stroke();
        }
        ctx.restore();
        for (const sh of b.shells) {
          const sx = sh.x + ox,
            sy = sh.y + oy;
          ctx.save();
          ctx.globalAlpha = k;
          ctx.translate(sx, sy);
          if (sh.k === 0) {
            ctx.fillStyle = "#ffd0c0";
            ctx.beginPath();
            ctx.arc(0, 0, 3.2, Math.PI, 0);
            ctx.lineTo(0, 2.4);
            ctx.fill();
            ctx.strokeStyle = "#e8907a";
            ctx.lineWidth = 0.6;
            for (let j = -2; j <= 2; j++) {
              ctx.beginPath();
              ctx.moveTo(0, 2);
              ctx.lineTo(j * 1.4, -2.4);
              ctx.stroke();
            }
          } else if (sh.k === 1) {
            ctx.fillStyle = "#f4efe0";
            ctx.beginPath();
            ctx.ellipse(0, 0, 3.6, 2, 0.6, 0, 7);
            ctx.fill();
            ctx.strokeStyle = "#c8b48c";
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.arc(0, 0, 1.4, 0, 5);
            ctx.stroke();
          } else {
            ctx.fillStyle = "#ff9f80";
            for (let j = 0; j < 5; j++) {
              const a = (j / 5) * Math.PI * 2;
              ctx.beginPath();
              ctx.ellipse(Math.cos(a) * 2, Math.sin(a) * 2, 1.6, 0.8, a, 0, 7);
              ctx.fill();
            }
          }
          if (Math.sin(gameTime * 3 + sh.x) > 0.92) {
            ctx.globalCompositeOperation = "lighter";
            ctx.drawImage(softDot("255,255,230"), -7, -7, 14, 14);
          }
          ctx.restore();
        }
      }
    }

    // ================= NATURE VIVANTE =================
    // Fruits qui repoussent, petites éruptions volcaniques, glace qui fond le jour et se reforme la nuit
    const FRUIT_T = 300;
    let eruptT = 40,
      meltK = 0;
    const FLOE_GONE = [];
    function fruitT() {
      const s2 = season();
      return s2 === 0 ? FRUIT_T / 2 : s2 === 3 ? FRUIT_T * 2 : FRUIT_T;
    }

    function updateNature(dt) {
      // récolte : bateau presque arrêté au bord d'une île fruitière
      const sp = Math.hypot(boat.vx, boat.vy);
      if (sp < 30 && !partie.sinking)
        for (const is of islands) {
          if (is.home || (is.b !== 0 && is.b !== 1) || !is.crowns || !is.crowns.length) continue;
          const d = Math.hypot(boat.x - is.x, boat.y - is.y);
          if (d > is.r * 2.3) continue;
          ensureTrees(is);
          const ripe = is.trees.filter((tr) => treeAlive(tr) && treeGrow(tr) >= 1).slice(0, 3);
          if (coastDist(boat.x, boat.y) < 48 && ripe.length) {
            const n = ripe.length * 2;
            if (!spaceFor("r:fruit", n)) {
              if (fullMsgT <= 0) sayFull();
              break;
            }
            addRes("r:fruit", n);
            {
              const dd = Math.hypot(is.x - boat.x, is.y - boat.y) || 1;
              flyLoot(
                boat.x + ((is.x - boat.x) / dd) * 60,
                boat.y + ((is.y - boat.y) / dd) * 60,
                "r:fruit",
                n,
              );
            }
            firstGot("r:fruit", boat.x, boat.y);
            for (const tr of ripe) pickTree(tr);
            wantCard("fruits");
            popText(boat.x, boat.y - 24, "+" + n + " fruits", "235,150,60");
            if (audioCtx) {
              tone(700, 0.08, "sine", 0.05);
              tone(940, 0.1, "sine", 0.04, 0.08);
            }
            for (const [lx, ly] of is.crowns.slice(0, 6)) {
              const h = is.size / 2;
              for (let k = 0; k < 3; k++)
                effects.push({
                  x: is.x - h + lx,
                  y: is.y - h + ly,
                  vx: (boat.x - is.x) * 0.3 + (Math.random() - 0.5) * 30,
                  vy: (boat.y - is.y) * 0.3 + (Math.random() - 0.5) * 30,
                  life: 0.7,
                  c: "235,170,70",
                  r: 2.4,
                });
            }
          }
          break;
        }
      // éruptions
      eruptT -= dt;
      if (eruptT <= 0) {
        eruptT = 50 + Math.random() * 70;
        const v = islands.filter((is) => is.crater && Math.hypot(is.x - boat.x, is.y - boat.y) < 1400);
        if (v.length) {
          const is = v[(Math.random() * v.length) | 0];
          is.erupt = 7;
        }
      }
      for (const is of islands) {
        if (!(is.erupt > 0) || !is.crater) continue;
        is.erupt -= dt;
        const [cx, cy, cr] = is.crater,
          h = is.size / 2,
          X = is.x - h + cx,
          Y = is.y - h + cy,
          d = Math.hypot(boat.x - X, boat.y - Y);
        if (d < 600) shake = Math.max(shake, 0.05 * (1 - d / 600));
        if (Math.random() < dt * 14)
          effects.push({
            x: X + (Math.random() - 0.5) * cr,
            y: Y,
            vx: (Math.random() - 0.5) * 14,
            vy: -30 - Math.random() * 25,
            life: 2.4,
            c: "110,100,98",
            r: 6,
            grow: 1,
            a: 0.4,
          });
        if (Math.random() < dt * 20) {
          const a = Math.random() * 7,
            v = 40 + Math.random() * 90;
          effects.push({
            x: X,
            y: Y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v - 30,
            life: 0.9,
            c: Math.random() < 0.5 ? "255,150,40" : "255,90,30",
            r: 2.6,
          });
        }
        if (Math.random() < dt * 1.4) {
          const a = Math.random() * 7,
            dd = is.r * (1.2 + Math.random() * 0.5);
          splashAt(is.x + Math.cos(a) * dd, is.y + Math.sin(a) * dd, 10, 1);
          if (audioCtx && d < 700) noise(0.25, 0.06, 300);
        }
        if (audioCtx && Math.random() < dt * 0.6 && d < 900) noise(0.8, 0.05, 140);
      }
      // glace : fond le jour, se reforme la nuit
      const want = season() === 3 ? -0.25 : 1 - Math.min(1, darkness() * 1.4);
      meltK += (want - meltK) * Math.min(1, dt * 0.3);
      for (const o of FLOES) {
        if (o.r0 == null) o.r0 = o.r;
        o.r = o.r0 * (1 - 0.4 * meltK);
      }
      if (darkness() > 0.6 && FLOE_GONE.length && Math.random() < dt * 0.3) {
        const o = FLOE_GONE.shift();
        if (Math.hypot(o.x - boat.x, o.y - boat.y) > 300) FLOES.push(o);
        else FLOE_GONE.push(o);
      }
    }

    // ================= FAUNE QUI BOUGE (décor) =================
    // Tortues qui pondent la nuit sur les plages tropicales, phoques sur la banquise, oiseaux migrateurs et fous de Bassan
    const FLOCKS = [],
      GANNETS = [];
    let flockT = 5;
    function dayPh() {
      return (partie.dayT % DAY_LENGTH) / DAY_LENGTH;
    }
    function updateFauna(dt) {
      const ph = dayPh(),
        night = isNight(),
        ni = nightIdx();
      for (const is of islands) {
        if (is.b !== 0 || is.home || Math.hypot(is.x - boat.x, is.y - boat.y) > 1300) continue;
        if (night && (!is.tt || is.tt.n !== ni)) {
          is.tt = {
            n: ni,
            list: [0, 1].map((k) => ({
              a: Math.random() * Math.PI * 2,
              t: -(Math.random() * 25 + k * 8),
              done: false,
            })),
            nests: [],
            babies: [],
          };
        }
        if (!is.tt) continue;
        for (const tu of is.tt.list) {
          if (tu.done) continue;
          tu.t += dt;
          if (tu.t >= 11 && !tu.nest) {
            tu.nest = 1;
            is.tt.nests.push(tu.a);
          }
          if (tu.t > 24) tu.done = true;
        }
        if ((ph > 0.96 || ph < 0.08) && is.tt.nests.length && !is.tt.hatched) {
          is.tt.hatched = 1;
          for (const a of is.tt.nests)
            for (let k = 0; k < 5; k++)
              is.tt.babies.push({
                a: a + (Math.random() - 0.5) * 0.25,
                d: 0,
                v: 0.12 + Math.random() * 0.08,
                w: Math.random() * 7,
              });
        }
        for (const b of is.tt.babies) b.d = Math.min(1.2, b.d + b.v * dt);
      }
      // phoques : plongent quand le bateau approche
      for (const o of FLOES) {
        if (o.seal === undefined) o.seal = Math.random() < 0.35 ? { gone: 0, ph: Math.random() * 7 } : null;
        if (!o.seal) continue;
        const S = o.seal;
        if (S.gone > 0) {
          S.gone -= dt;
          continue;
        }
        if (Math.hypot(o.x - boat.x, o.y - boat.y) < 95) {
          S.gone = 25;
          splashAt(o.x, o.y, 10, 0.9);
        }
      }
      // vols d'oiseaux en V (matin et soir)
      if ((ph < 0.12 || (ph > 0.57 && ph < 0.67) || (season() === 2 && ph < 0.6)) && !partie.sinking) {
        flockT -= dt;
        if (flockT <= 0) {
          flockT = (10 + Math.random() * 12) * (season() === 2 ? 0.5 : 1);
          const a = Math.random() * Math.PI * 2;
          FLOCKS.push({
            x: boat.x - Math.cos(a) * 600,
            y: boat.y - Math.sin(a) * 600,
            a,
            n: 5 + ((Math.random() * 4) | 0),
            life: 22,
            ph: Math.random() * 7,
          });
        }
      }
      for (let i = FLOCKS.length - 1; i >= 0; i--) {
        const f = FLOCKS[i];
        f.life -= dt;
        f.x += Math.cos(f.a) * 60 * dt;
        f.y += Math.sin(f.a) * 60 * dt;
        f.ph += dt * 7;
        if (f.life <= 0) FLOCKS.splice(i, 1);
      }
      // fous de Bassan au-dessus des bancs de poissons
      for (const sc of schools) {
        if (Math.hypot(sc.x - boat.x, sc.y - boat.y) > 700) continue;
        sc.gT = (sc.gT ?? Math.random() * 3) - dt;
        if (sc.gT <= 0) {
          sc.gT = 3 + Math.random() * 4;
          GANNETS.push({ sx: sc.x, sy: sc.y, a: Math.random() * 7, t: 0 });
        }
      }
      for (let i = GANNETS.length - 1; i >= 0; i--) {
        const g = GANNETS[i];
        g.t += dt;
        if (g.t > 2.4 && !g.sp) {
          g.sp = 1;
          splashAt(g.sx + Math.cos(g.a) * 10, g.sy + Math.sin(g.a) * 10, 8, 0.8);
        }
        if (g.t > 3.2) GANNETS.splice(i, 1);
      }
    }
    function drawTurtle(X, Y, a, s, lay) {
      ctx.save();
      ctx.translate(X, Y);
      ctx.rotate(a);
      ctx.scale(s, s);
      const fl = Math.sin(gameTime * 6) * 0.5;
      ctx.fillStyle = "#5a7a3a";
      [-1, 1].forEach((sd) => {
        ctx.save();
        ctx.translate(3, sd * 4);
        ctx.rotate(sd * (0.6 + fl));
        ctx.beginPath();
        ctx.ellipse(3, 0, 4, 1.6, 0, 0, 7);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.translate(-4, sd * 3.4);
        ctx.rotate(sd * (2.4 - fl));
        ctx.beginPath();
        ctx.ellipse(2, 0, 2.4, 1.2, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      });
      ctx.fillStyle = "#6a8a46";
      ctx.beginPath();
      ctx.arc(7, 0, 1.8, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#4a5a2a";
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.6, 4.6, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "rgba(200,190,120,.6)";
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(3, 0);
      ctx.moveTo(0, -3.5);
      ctx.lineTo(0, 3.5);
      ctx.stroke();
      if (lay) {
        ctx.fillStyle = "rgba(180,150,100,.5)";
        ctx.beginPath();
        ctx.arc(-6, 0, 2.4 + Math.sin(gameTime * 8), 0, 7);
        ctx.fill();
      }
      ctx.restore();
    }
    function drawFauna(ox, oy) {
      for (const is of islands) {
        if (!is.tt) continue;
        const X = is.x + ox,
          Y = is.y + oy;
        if (X < -is.r * 2 || X > W + is.r * 2 || Y < -is.r * 2 || Y > H + is.r * 2) continue;
        for (const a of is.tt.nests) {
          const r = radiusAt(is, a) * 0.9;
          ctx.fillStyle = "rgba(150,115,70,.55)";
          ctx.beginPath();
          ctx.ellipse(X + Math.cos(a) * r, Y + Math.sin(a) * r, 4, 3, a, 0, 7);
          ctx.fill();
        }
        for (const tu of is.tt.list) {
          if (tu.done || tu.t < 0) continue;
          const R = radiusAt(is, tu.a);
          let d, dir;
          if (tu.t < 8) {
            d = R * 1.3 - R * 0.4 * (tu.t / 8);
            dir = tu.a + Math.PI;
          } else if (tu.t < 14) {
            d = R * 0.9;
            dir = tu.a + Math.PI;
          } else {
            d = R * 0.9 + R * 0.4 * ((tu.t - 14) / 10);
            dir = tu.a;
          }
          drawTurtle(X + Math.cos(tu.a) * d, Y + Math.sin(tu.a) * d, dir, 1.3, tu.t >= 8 && tu.t < 14);
        }
        for (const b of is.tt.babies) {
          if (b.d >= 1.2) continue;
          const R = radiusAt(is, b.a),
            d = R * (0.9 + b.d * 0.4),
            wg = Math.sin(gameTime * 12 + b.w) * 0.08;
          drawTurtle(X + Math.cos(b.a + wg) * d, Y + Math.sin(b.a + wg) * d, b.a, 0.55, false);
        }
      }
      for (const o of FLOES) {
        if (!o.seal || o.seal.gone > 0) continue;
        const X = o.x + ox,
          Y = o.y + oy;
        if (X < -60 || X > W + 60 || Y < -60 || Y > H + 60) continue;
        const S = o.seal,
          hb = Math.sin(gameTime * 0.8 + S.ph) * 0.3;
        ctx.save();
        ctx.translate(X + o.r * 0.15, Y);
        ctx.rotate(o.rot);
        ctx.fillStyle = "rgba(0,0,0,.15)";
        ctx.beginPath();
        ctx.ellipse(1.5, 2, 11, 5, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#6f7a82";
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 4.8, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#5a646c";
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(-15, -3);
        ctx.lineTo(-15, 3);
        ctx.fill();
        ctx.fillStyle = "rgba(40,46,52,.45)";
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.arc(-6 + k * 3, (k % 2 ? 1 : -1) * 1.5, 0.8, 0, 7);
          ctx.fill();
        }
        ctx.save();
        ctx.translate(10, 0);
        ctx.rotate(hb);
        ctx.fillStyle = "#7a858d";
        ctx.beginPath();
        ctx.arc(2, 0, 3.6, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(3.4, -1.4, 0.7, 0, 7);
        ctx.arc(3.4, 1.4, 0.7, 0, 7);
        ctx.fill();
        ctx.restore();
        ctx.restore();
      }
      for (const g of GANNETS) {
        const p = g.t / 2.4,
          X = g.sx + ox,
          Y = g.sy + oy;
        if (X < -80 || X > W + 80 || Y < -80 || Y > H + 80) continue;
        if (p < 1) {
          const ang = g.a + g.t * 1.8,
            rr = 50 * (1 - p * 0.85),
            bx = X + Math.cos(ang) * rr,
            by = Y + Math.sin(ang) * rr - 20 * (1 - p),
            sc = 1.2 - p * 0.6,
            fl = p < 0.7 ? Math.sin(gameTime * 9) * 0.5 : -0.6;
          ctx.fillStyle = "rgba(0,0,0,.15)";
          ctx.beginPath();
          ctx.ellipse(bx + 14 * (1 - p), by + 20 * (1 - p), 4 * sc, 2 * sc, 0, 0, 7);
          ctx.fill();
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(ang + Math.PI / 2);
          ctx.scale(sc, sc);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(0, 0, 1.8, 5, 0, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-8, 2 - fl * 4);
          ctx.moveTo(0, 0);
          ctx.lineTo(8, 2 - fl * 4);
          ctx.stroke();
          ctx.fillStyle = "#222";
          ctx.fillRect(-9, 1.6 - fl * 4, 2, 1.4);
          ctx.fillRect(7, 1.6 - fl * 4, 2, 1.4);
          ctx.fillStyle = "#f2c230";
          ctx.fillRect(-0.5, -6.5, 1, 1.6);
          ctx.restore();
        }
      }
    }
    // Ombres de nuages qui glissent avec le vent, et mouettes de passage
    let CLOUD_SPR = null;
    function cloudSpr() {
      if (CLOUD_SPR) return CLOUD_SPR;
      const c = document.createElement("canvas");
      c.width = 170;
      c.height = 110;
      const g = c.getContext("2d"),
        dot = softDot("0,28,40");
      for (let k = 0; k < 4; k++) {
        const a = k * 1.7 + 0.6;
        g.drawImage(dot, 85 + Math.cos(a) * 28 - 55, 55 + Math.sin(a) * 17 - 35, 110, 70);
      }
      return (CLOUD_SPR = c);
    }
    function drawCloudShadows(ox, oy) {
      if (ecoMode) return;
      const dk = darkness(),
        wet = isWet() ? weatherState.k : 0,
        A = 0.11 * (1 - dk) * (1 - wet * 0.85) * (weatherState.cur === "fog" ? 1 - weatherState.k : 1);
      if (A < 0.01) return;
      const C = 760,
        sp = 10 + wxWindStrength() * 25,
        Dx = Math.cos(weatherState.windA) * gameTime * sp,
        Dy = Math.sin(weatherState.windA) * gameTime * sp,
        cx = cam.x - Dx,
        cy = cam.y - Dy,
        rx = W * 0.6 + C,
        ry = H * 0.6 + C;
      ctx.save();
      ctx.globalAlpha = A;
      const spr = cloudSpr();
      for (let i = Math.floor((cx - rx) / C); i <= Math.floor((cx + rx) / C); i++)
        for (let j = Math.floor((cy - ry) / C); j <= Math.floor((cy + ry) / C); j++) {
          const h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1;
          if (h < 0.45) continue;
          const h2 = Math.abs(Math.sin(i * 269.5 + j * 183.3) * 15731.7) % 1,
            x = (i + 0.2 + h * 0.6) * C + Dx + ox,
            y = (j + 0.2 + h2 * 0.6) * C + Dy + oy,
            sz = 180 + h2 * 220;
          if (x < -sz || y < -sz || x > W + sz || y > H + sz) continue;
          ctx.drawImage(spr, x - sz * 0.85, y - sz * 0.55, sz * 1.7, sz * 1.1);
        }
      ctx.restore();
    }
    const GULLS = [];
    let gullT = 4;
    function drawGulls(ox, oy) {
      const dt = lastDt || 0.016,
        dk = darkness();
      gullT -= dt;
      if (gullT <= 0 && dk < 0.4 && !mine.on) {
        gullT = 7 + Math.random() * 9;
        const n = Math.random() < 0.4 ? 2 : 1,
          a = Math.random() * Math.PI * 2,
          O = foot.on ? foot : boat;
        for (let k = 0; k < n; k++)
          GULLS.push({
            x: O.x - Math.cos(a) * (W * 0.8) + k * 26,
            y: O.y - Math.sin(a) * (H * 0.7) + k * 18,
            a: a + (Math.random() - 0.5) * 0.4,
            v: 70 + Math.random() * 25,
            h: 60 + Math.random() * 30,
            ph: Math.random() * 7,
            life: 16,
          });
      }
      for (let i = GULLS.length - 1; i >= 0; i--) {
        const g = GULLS[i];
        g.life -= dt;
        if (g.life <= 0) {
          GULLS.splice(i, 1);
          continue;
        }
        g.ph += dt;
        g.a += Math.sin(g.ph * 0.5) * 0.002;
        g.x += Math.cos(g.a) * g.v * dt;
        g.y += Math.sin(g.a) * g.v * dt;
        const X = g.x + ox,
          Y = g.y + oy;
        if (X < -80 || Y < -80 || X > W + 80 || Y > H + 80) continue;
        const flap = Math.sin(g.ph * 9) > -0.2 && g.ph % 5 < 2.2 ? Math.sin(g.ph * 9) * 3 : 0,
          al = Math.min(1, g.life / 2);
        ctx.save();
        ctx.globalAlpha = 0.16 * al * (1 - dk);
        ctx.fillStyle = "#002030";
        ctx.translate(X + g.h * 0.5, Y + g.h * 0.7);
        ctx.rotate(g.a + Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-9, 1 + flap * 0.5);
        ctx.quadraticCurveTo(-4, -2, 0, 0);
        ctx.quadraticCurveTo(4, -2, 9, 1 + flap * 0.5);
        ctx.lineTo(0, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = al;
        ctx.translate(X, Y);
        ctx.rotate(g.a + Math.PI / 2);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#3a4450";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-10, 2 + flap);
        ctx.quadraticCurveTo(-5, -2, 0, 0);
        ctx.quadraticCurveTo(5, -2, 10, 2 + flap);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(0, 0, 1.6, 3.4, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#e8a030";
        ctx.beginPath();
        ctx.moveTo(-0.6, -3.2);
        ctx.lineTo(0, -5);
        ctx.lineTo(0.6, -3.2);
        ctx.fill();
        ctx.restore();
      }
    }
    function drawFlocks(ox, oy) {
      for (const f of FLOCKS) {
        const fx2 = Math.cos(f.a),
          fy2 = Math.sin(f.a),
          nx = -fy2,
          ny = fx2;
        for (let k = 0; k < f.n; k++) {
          const row = Math.ceil(k / 2),
            sd = k === 0 ? 0 : k % 2 ? 1 : -1,
            bx = f.x - fx2 * row * 14 + nx * sd * row * 12,
            by = f.y - fy2 * row * 14 + ny * sd * row * 12,
            X = bx + ox,
            Y = by + oy,
            fl = Math.sin(f.ph + k) * 3;
          if (X < -40 || X > W + 40 || Y < -40 || Y > H + 40) continue;
          ctx.fillStyle = "rgba(0,30,50,.12)";
          ctx.beginPath();
          ctx.arc(X + 30, Y + 45, 2.2, 0, 7);
          ctx.fill();
          ctx.save();
          ctx.translate(X, Y);
          ctx.rotate(f.a + Math.PI / 2);
          ctx.strokeStyle = "rgba(40,40,50,.85)";
          ctx.lineWidth = 1.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-6, 2 + fl);
          ctx.quadraticCurveTo(-3, -1, 0, 0);
          ctx.quadraticCurveTo(3, -1, 6, 2 + fl);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // ================= ÉVÉNEMENTS D'ÎLES =================
    // Naufragés à secourir, campement de pirates, marchand rare, épave échouée. Une étoile les signale sur la carte.

    const IEV_NAME = {
      naufrages: "Des naufragés appellent à l’aide !",
      camp: "Des pirates ont établi un campement !",
      marchand: "Un marchand rare a jeté l’ancre !",
      epave: "Une épave s’est échouée !",
    };
    function spawnIEV() {
      const cand = islands.filter(
        (is) =>
          !is.home &&
          (() => {
            const d = Math.hypot(is.x - boat.x, is.y - boat.y);
            return d > 900 && d < 2600 && Math.hypot(is.x - KRAKEN.x, is.y - KRAKEN.y) > KRAKEN.R + 400;
          })(),
      );
      if (!cand.length) return;
      const is = cand[(Math.random() * cand.length) | 0],
        types = ["naufrages", "camp", "marchand", "epave"],
        type = types[(Math.random() * 4) | 0];
      for (let k = 0; k < 20; k++) {
        const a = Math.random() * Math.PI * 2,
          R = radiusAt(is, a),
          bx = is.x + Math.cos(a) * R * 0.86,
          by = is.y + Math.sin(a) * R * 0.86,
          wx2 = is.x + Math.cos(a) * (R + 55),
          wy2 = is.y + Math.sin(a) * (R + 55);
        if (!openWater(wx2, wy2, 30)) continue;
        const mu = distMult(bx, by);
        partie.islandEvent = {
          type,
          is,
          a,
          bx,
          by,
          wx: wx2,
          wy: wy2,
          T: 240,
          mu,
          dig: 0,
          opened: false,
          pir:
            type === "camp"
              ? [-1, 0, 1].map((k2) => ({
                  o: k2 * 0.12,
                  hp: Math.max(1, Math.round(2 * mu)),
                  max: Math.max(1, Math.round(2 * mu)),
                  cd: 1 + k2 + 1,
                  flash: 0,
                }))
              : null,
          offer: null,
        };
        wantCard("evenements");
        toast.textContent = IEV_NAME[type] + " ★ sur la carte";
        toast.style.color = "#ffe9b0";
        biomeBannerT = 2.8;
        if (audioCtx) {
          tone(660, 0.15, "triangle", 0.05);
          tone(990, 0.2, "triangle", 0.05, 0.15);
        }
        return;
      }
    }

    function endIEV() {
      partie.islandEvent = null;
      ievT = 300 + Math.random() * 180;
    }
    function updateIEV(dt) {
      if (!partie.islandEvent) {
        ievT -= dt;
        if (ievT <= 0 && !partie.sinking && !calmStart()) {
          ievT = 60;
          spawnIEV();
        }
      }
      // naufragés à bord : on les ramène au port
      if (partie.carry && docked()) {
        const g = Math.round(150 * partie.carry);
        partie.gold += g;
        showGold();
        sellCoins();
        victory("NAUFRAGÉS SAUVÉS", "+" + g + " or de récompense");
        partie.carry = 0;
      }
      if (partie.sinking) partie.carry = 0;
      if (!partie.islandEvent) return;
      const E = partie.islandEvent,
        sp = Math.hypot(boat.vx, boat.vy),
        dW = Math.hypot(boat.x - E.wx, boat.y - E.wy);
      E.T -= dt;
      if (E.T <= 0) {
        if (Math.hypot(boat.x - E.bx, boat.y - E.by) < 900) {
          toast.textContent =
            E.type === "marchand"
              ? "Le marchand rare a levé l’ancre"
              : E.type === "naufrages"
                ? "Un autre navire a recueilli les naufragés"
                : "L’île est redevenue calme";
          toast.style.color = "#ffe9b0";
          biomeBannerT = 2;
        }
        endIEV();
        return;
      }
      if (E.type === "naufrages" && dW < 75 && sp < 30) {
        partie.carry = E.mu;
        toast.textContent = "Les naufragés sont à bord : ramène-les au port !";
        toast.style.color = "#9fe8a8";
        biomeBannerT = 2.6;
        if (audioCtx) tone(880, 0.2, "triangle", 0.05);
        endIEV();
        return;
      }
      if (E.type === "epave") {
        if (dW < 60 && sp < 18) {
          E.dig += dt;
          if (Math.random() < dt * 15)
            effects.push({
              x: E.wx + (Math.random() - 0.5) * 20,
              y: E.wy + (Math.random() - 0.5) * 20,
              vx: 0,
              vy: -12,
              life: 0.6,
              c: "200,170,120",
              r: 2.5,
            });
          if (E.dig >= 3) {
            const b2 = 4 + ((Math.random() * 5) | 0),
              f2 = 2 + ((Math.random() * 3) | 0);
            lootRes(E.wx, E.wy, "r:bois", b2);
            lootRes(E.wx, E.wy - 16, "r:fer", f2);
            if (Math.random() < 0.3)
              chests.push({ x: E.wx, y: E.wy, r: Math.min(4, rollRarity() + 1), ph: 0, keep: true });
            splashAt(E.wx, E.wy, 16, 1);
            endIEV();
            return;
          }
        } else E.dig = Math.max(0, E.dig - dt * 2);
      }
      if (E.type === "marchand") {
        if (dW < 80 && sp < 30) {
          if (!E.opened) {
            E.opened = true;
            openRare();
          }
        } else if (dW > 160) E.opened = false;
      }
      if (E.type === "camp") {
        const P2 = campPir();
        if (!P2.length) {
          chests.push({ x: E.wx, y: E.wy, r: Math.min(4, 2 + ((Math.random() * 2) | 0)), ph: 0, keep: true });
          victory("CAMPEMENT DÉTRUIT", "Un coffre t’attend sur la plage");
          endIEV();
          return;
        }
        for (const q of P2) {
          const burn = burnDamage(q, dt);
          if (burn > 0) {
            damageCampEnemy(q, burn);
            if (q.hp <= 0) continue;
          }
          q.flash -= dt;
          q.cd -= dt * elementalMobility(q);
          const d = Math.hypot(boat.x - q.x, boat.y - q.y);
          if (q.cd <= 0 && d < 330 && !partie.sinking && elementalMobility(q) > 0) {
            q.cd = 2.6 + Math.random() * 1.2;
            const a =
              Math.atan2(boat.y + boat.vy * 0.4 - q.y, boat.x + boat.vx * 0.4 - q.x) +
              (Math.random() - 0.5) * 0.12;
            eshots.push({
              k: "shot",
              x: q.x,
              y: q.y,
              vx: Math.cos(a) * 240,
              vy: Math.sin(a) * 240,
              life: 1.6,
              dmg: 6 * E.mu,
            });
            effects.push({
              x: q.x,
              y: q.y,
              vx: Math.cos(a) * 40,
              vy: Math.sin(a) * 40,
              life: 0.5,
              c: "230,230,225",
              r: 3,
              grow: 1,
            });
            if (audioCtx) noise(0.12, 0.06, 2000);
          }
        }
      }
    }

    function drawIEV(ox, oy) {
      drawArcStrikes(ctx, ox, oy);
      if (partie.carry && !partie.sinking) {
        const c = Math.cos(boat.a),
          s2 = Math.sin(boat.a);
        for (const [u, v] of [
          [-4, -5],
          [-4, 5],
        ])
          drawPerson(
            boat.x + ox + c * u - s2 * v,
            boat.y + oy + s2 * u + c * v,
            boat.a,
            "#c9b27a",
            "#8a6a48",
          );
      }
      if (!partie.islandEvent) return;
      const E = partie.islandEvent,
        BX = E.bx + ox,
        BY = E.by + oy,
        WX = E.wx + ox,
        WY = E.wy + oy;
      if (Math.abs(BX - W / 2) > W + 200 || Math.abs(BY - H / 2) > H + 200) return;
      if (E.type === "naufrages") {
        drawPerson(BX - 6, BY - 7, E.a, "#d8c8a0", "#6a4a2a");
        drawPerson(BX + 6, BY - 7, E.a, "#b8a080");
        drawUtilityHull(ctx, BX, BY, 0.64, "raft", E.a);
        adventurerLine(ctx, "#78553b", 1.5, () => {
          ctx.moveTo(BX + 11, BY - 6);
          ctx.lineTo(BX + 11, BY - 23);
        });
        iconShape(
          ctx,
          [
            [BX + 11, BY - 23],
            [BX + 24, BY - 20 + Math.sin(gameTime * 6) * 2],
            [BX + 11, BY - 16],
          ],
          "#eee3bc",
          "#8a7455",
        );
      } else if (E.type === "camp") {
        for (const x of [-22, 19]) {
          iconShape(
            ctx,
            [
              [BX + x - 13, BY + 3],
              [BX + x + 1, BY - 21],
              [BX + x + 14, BY + 3],
            ],
            "#976f50",
            "#4d382d",
          );
          iconShape(
            ctx,
            [
              [BX + x - 4, BY + 3],
              [BX + x + 1, BY - 10],
              [BX + x + 6, BY + 3],
            ],
            "#463332",
          );
        }
        iconOval(ctx, BX, BY + 9, 9, 3.1, "#575153");
        iconShape(
          ctx,
          [
            [BX - 5, BY + 8],
            [BX - 2, BY - 1],
            [BX + 1, BY + 2],
            [BX + 5, BY - 4 + Math.sin(gameTime * 8) * 2],
            [BX + 6, BY + 7],
          ],
          "#ffa84e",
          "#914b38",
        );
        for (const q of campPir()) {
          drawPerson(
            q.x + ox,
            q.y + oy,
            Math.atan2(boat.y - q.y, boat.x - q.x),
            q.flash > 0 ? "#ffffff" : "#7a2a24",
            "#1d1d22",
          );
          drawElementStatus(ctx, q, q.x + ox, q.y + oy, 6);
          if (q.hp < q.max) hpBar(q.x + ox, q.y + oy - 12, 22, q.hp / q.max);
          if (foot.on && shoreTarget === q) drawReticle(q.x + ox, q.y + oy, 12, COUL_CIBLE, 0, -1.3);
        }
      } else if (E.type === "marchand") {
        drawPerson(WX + 5, WY - 9, E.a, "#5b3f6e", "#3a2a46");
        drawUtilityHull(ctx, WX, WY, 0.72, "merchant", E.a);
      } else {
        wreck(ctx, BX, BY, 0.67, E.a, 0.44);
        if (E.dig > 0) {
          ctx.strokeStyle = "#ffd75e";
          ctx.lineWidth = 4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(WX, WY, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, E.dig / 3));
          ctx.stroke();
        }
        ctx.strokeStyle = `rgba(255,255,255,${0.3 + 0.2 * Math.sin(gameTime * 3)})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.arc(WX, WY, 30, 0, 7);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    // Marchand rare : une pièce à vendre
    const rareEl = document.getElementById("rare");
    function rareOffers() {
      const o = [];
      if (partie.rodIdx !== 3)
        o.push({
          n: "Canne nacrée",
          d: FISHING_RODS[3].desc,
          p: 800,
          buy: () => {
            partie.rodIdx = 3;
          },
        });
      if (!partie.unlocks.rare_sail)
        o.push({
          n: "Voile étoilée",
          d: "Une voile bleu nuit unique, à équiper à l’établi.",
          p: 600,
          buy: () => {
            partie.unlocks.rare_sail = 1;
            look.sail = LOOK_SAIL.findIndex((x) => x.lock === "rare_sail");
          },
        });
      if (!partie.unlocks.rare_flag)
        o.push({
          n: "Pavillon du marchand",
          d: "Un pavillon violet et or unique, à équiper à l’établi.",
          p: 400,
          buy: () => {
            partie.unlocks.rare_flag = 1;
            look.flag = LOOK_FLAG.findIndex((x) => x.lock === "rare_flag");
          },
        });
      if (!o.length)
        o.push({
          n: "Coffre légendaire",
          d: "Scellé, venu de très loin.",
          p: 900,
          buy: () => {
            if (!addItem("c4")) partie.gold += 900;
          },
        });
      return o;
    }
    function openRare() {
      if (!partie.islandEvent) return;
      if (!partie.islandEvent.offer) {
        const o = rareOffers();
        partie.islandEvent.offer = o[(Math.random() * o.length) | 0];
      }
      const O = partie.islandEvent.offer,
        b = document.getElementById("rBody");
      b.innerHTML = "";
      if (partie.islandEvent.sold) {
        b.appendChild(shopRow(O.n, "Déjà vendu. Le marchand compte ses pièces.", null, "Vendu"));
      } else
        b.appendChild(
          shopRow(
            O.n,
            O.d,
            shopBtn("Acheter · " + purchasePrice(O.p) + " or", partie.gold >= purchasePrice(O.p), () => {
              partie.gold -= purchasePrice(O.p);
              O.buy();
              partie.islandEvent.sold = true;
              showGold();
              sellCoins();
              saveGame();
              victory("OBJET RARE !", O.n);
              rareEl.hidden = true;
              paused = false;
            }),
            partie.gold >= purchasePrice(O.p) ? "" : "Il te manque " + (O.p - partie.gold) + " or",
          ),
        );
      rareEl.hidden = false;
      paused = true;
      touch = null;
    }
    document.getElementById("rClose").addEventListener("click", () => {
      rareEl.hidden = true;
      paused = false;
    });
    rareEl.addEventListener("pointerdown", (e) => e.stopPropagation());

    // Cartes du guide pour les nouveautés : la première fois, puis consultables dans « Guide du jeu »
    Object.assign(CARDS, {
      port: {
        title: "Le port",
        steps: [
          [
            ICON2.port,
            "Glisse le doigt n’importe où pour naviguer. Pour rentrer, lâche le doigt dans le <b>cercle du ponton</b> : le bateau s’amarre. Touche <b>Débarquer</b> pour rejoindre le ponton.",
          ],
        ],
      },
      etals: {
        title: "Les étals du port",
        steps: [
          [
            ICON2.stall,
            "Le <b>Comptoir</b> (ancre) compte en or : répare, vends tes prises, achète des matériaux. Rien n’est construit d’avance : ouvre <b>Mon île</b>, fabrique ton <b>Établi</b> (10 bois, 5 pierres) et pose-le où tu veux, puis fais de même pour la tente et les autres constructions. Défriche la jungle à la hache pour faire de la place : chaque arbre laisse une ou deux <b>graines</b>, et une souche ne repousse que si tu en replantes une. Pour le faire évoluer, retrouve le <b>naufragé</b> sur une autre île : il garde les plans.",
          ],
          [
            ICON2.wheel,
            "Le <b>marin</b> (roue) propose 3 <b>défis du jour</b>. Chaque défi réussi = un tour de roue.",
          ],
        ],
      },
      marees: {
        title: "Les marées",
        steps: [
          [
            ICON2.tide,
            "La mer monte et descend deux fois par journée. L’état de la marée est affiché sous l’heure, en haut.",
          ],
          [
            ICON2.shell,
            "À <b>marée basse</b>, des <b>bancs de sable</b> apparaissent : passe dessus pour ramasser les coquillages (de l’or), parfois un coffre.",
          ],
        ],
      },
      fruits: {
        title: "Les fruits",
        steps: [
          [
            ICON2.fruit,
            "Les palmiers des îles tropicales et de la mangrove portent des fruits. <b>Arrête-toi au bord</b> d’une île pour les récolter.",
          ],
          [
            ICON2.stall,
            "Ils repoussent en 5 minutes. Ils servent à fabriquer des <b>appâts</b> à l’établi, et le <b>Comptoir</b> les rachète.",
          ],
        ],
      },
      evenements: {
        title: "Les événements",
        steps: [
          [
            ICON2.star,
            "Une <b>étoile</b> sur la carte signale un événement pendant 4 minutes : naufragés, pirates, marchand rare ou épave.",
          ],
          [
            ICON2.port,
            "<b>Naufragés</b> : arrête-toi devant eux puis ramène-les au port. <b>Épave</b> : arrête-toi 3 s dans le cercle pour la fouiller.",
          ],
        ],
      },
      appats: {
        title: "Les appâts",
        steps: [
          [
            ICON2.fruit,
            "Pour pêcher il faut un <b>appât</b>. Fabrique-les au <b>Comptoir</b> (onglet Fabriquer) avec des fruits, des fleurs, des écailles et des perles. Le dernier appât utilisé est gardé.",
          ],
          [
            ICON2.star,
            "Un meilleur appât et une meilleure canne attirent plus souvent les <b>poissons rares</b>. Rien n’est jamais garanti !",
          ],
        ],
      },
      iles: {
        title: "À pied sur ton île",
        steps: [
          [ICON2.port, "Touche le <b>sac</b> en bas à gauche pour ouvrir ton inventaire, partout."],
          [
            ICON2.port,
            "Ton <b>perroquet</b> t’accompagne : il crie quand un monstre approche hors de l’écran, déterre parfois des trésors et ramasse ce qui traîne près de toi.",
          ],
          [
            ICON2.port,
            "Au ponton, glisse le doigt quand l’aventurier est sur le quai : il part à pied. Arrêté près d’une plage de ton île, touche le bateau puis <b>Débarquer</b>.",
          ],
          [
            ICON2.fruit,
            "Touche un <b>arbre</b> pour le couper (bois, parfois une <b>pousse</b>) ou cueillir ses fruits. Touche le sol pour <b>planter</b> une pousse.",
          ],
          [
            ICON2.shell,
            "Près du feu de camp, construis un <b>coffre</b> (15 bois) pour ranger ce que tu ne veux pas garder dans la cale. Ramasse coquillages, pierres, champignons et fleurs en marchant dessus. Reviens au point d’arrivée et touche <b>Embarquer</b>.",
          ],
        ],
      },
      combat: {
        title: "Le combat en mer",
        steps: [
          [
            ICON2.star,
            "L’aventurier <b>tire tout seul</b>, par rafales, sur le monstre le plus proche. Touche un monstre pour en faire ta <b>cible</b>.",
          ],
          [
            ICON2.star,
            "<b>Touche un monstre</b> pour le choisir (viseur rouge), puis touche l’icône du <b>harpon</b> à droite : gros dégâts, et il le tire vers toi. Le rond montre la recharge (6 s). L’appui long sur un monstre marche aussi.",
          ],
          [
            ICON2.stall,
            "Le bouton <b>Baril</b> largue un baril explosif derrière le bateau. Fabrique-les au Comptoir avec 3 bois et 2 <b>poudres de soufre</b> (cristaux jaunes au bord des îles volcaniques).",
          ],
        ],
      },
      mine: {
        title: "La mine",
        steps: [
          [
            ICON2.port,
            "Touche l’<b>entrée de la mine</b> sur ton île. Touche un rocher : l’aventurier le casse à la pioche (pierre, fer, charbon, gemmes, parfois un fossile).",
          ],
          [
            ICON2.tide,
            "Surveille ta jauge d’<b>air</b> et recharge-la aux <b>poches d’air</b> bouillonnantes. À marée haute, l’eau monte et ralentit l’aventurier.",
          ],
          [
            ICON2.star,
            "À chaque étage, une <b>échelle</b> est cachée sous un rocher : un léger courant d’air la trahit. Les <b>gemmes</b> dorment dans des filons qui scintillent parfois, et il faut une pioche de fer. L’échelle de ton arrivée te ramène à la surface. Les <b>échelles de corde</b> (étages 5, 10…) servent de raccourcis.",
          ],
        ],
      },
      // 2.6.294 : grammaire des repères, la même partout
      reperes: {
        title: "Les couleurs du jeu",
        steps: [
          [
            ICON2.star,
            "<b>Jaune</b> : par ici (objectif, flèche, sortie ouverte). <b>Blanc qui scintille</b> : à ramasser ou à casser.",
          ],
          [
            ICON2.port,
            "<b>Rouge</b> : danger, un coup arrive à cet endroit, écarte-toi. <b>Orange</b> : la créature que tu attaques.",
          ],
        ],
      },
      four: {
        title: "Four et ressources",
        steps: [
          [
            ICON2.stall,
            "Près du feu de camp, construis un <b>four</b> (12 pierres + 6 bois) : <b>ragoût</b> (+25 % de dégâts pendant 3 min) et <b>lingots</b> de fer.",
          ],
          [
            ICON2.shell,
            "Le <b>Comptoir</b> rachète toutes tes ressources et répare aussi la coque contre des <b>écailles</b>.",
          ],
          [
            ICON2.port,
            "Avec des pierres, renforce le <b>ponton</b> : ton bateau amarré s’y répare tout seul.",
          ],
        ],
      },
      carnet: {
        title: "Le carnet d’explorateur",
        steps: [
          [
            ICON2.book,
            "Ouvre la carte : l’onglet <b>Carnet</b> liste les 16 <b>lieux remarquables</b>, le pourcentage exploré de chaque mer et tes fossiles.",
          ],
          [
            ICON2.star,
            "Chaque lieu découvert rapporte de l’or et de l’XP. Écoute les rumeurs du port et Coco pour les trouver. Une mer explorée à 100 % offre un coffre légendaire et un titre.",
          ],
        ],
      },
      bestiaire: {
        title: "Le bestiaire",
        steps: [
          [
            ICON2.book,
            "Chaque monstre rencontré s’inscrit au <b>Bestiaire</b> (dans Réglages) avec sa façon d’attaquer.",
          ],
          [
            ICON2.star,
            "Complète les monstres ou les poissons d’un biome pour débloquer un <b>pavillon</b> ou une <b>voile</b> à l’Atelier.",
          ],
        ],
      },
    });
    glItems.innerHTML = Object.entries(CARDS)
      .map(([id, c]) => `<button type="button" data-card="${id}">${c.title}</button>`)
      .join("");
    // file d'attente : une carte ne s'ouvre qu'au calme (pas de monstre proche, pas de pêche, aucune fenêtre ouverte)

    try {
      TIPS.on = lab08LocalStorage.getItem("mer-tips") !== "0";
    } catch (e) {
      softErr(e);
    }
    {
      const v = document.getElementById("verInfo");
      if (v) v.textContent = "Version " + document.title.replace(/^Prototype\s*/, "");
    }
    for (const r of document.querySelectorAll("#tune input[type=range]")) {
      const f = () => r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
      f();
      r.addEventListener("input", f);
      setTimeout(f, 0);
      setTimeout(f, 800);
    }
    function swLabel(btn, name, on) {
      btn.innerHTML =
        '<span class="swName">' +
        name +
        '</span><span class="sw' +
        (on ? " on" : "") +
        '" aria-hidden="true"></span>';
      btn.setAttribute("role", "switch");
      btn.setAttribute("aria-checked", on ? "true" : "false");
    }
    {
      const tbn = document.getElementById("tipsBtn"),
        upd = () => swLabel(tbn, "Astuces", TIPS.on);
      upd();
      tbn.addEventListener("click", () => {
        TIPS.on = !TIPS.on;
        try {
          lab08LocalStorage.setItem("mer-tips", TIPS.on ? "1" : "0");
        } catch (e) {
          softErr(e);
        }
        if (!TIPS.on) document.getElementById("tipBub").hidden = true;
        upd();
      });
    }

    function updateCards() {
      if (mineHintVisible()) wantCard("mine");
      if (foot.on && !foot.is?.home && (foot.is?.ground || []).length) wantCard("reperes");
      if (
        !TIPS.on ||
        !cardQ.length ||
        paused ||
        partie.sinking ||
        fish.mode !== "idle" ||
        mine.on ||
        document.querySelector(".overlay:not([hidden])")
      )
        return;
      if (gameTime - TIPS.last < 180) return;
      if (
        serpents.some((m) => !m.hidden && Math.hypot(m.segs[0].x - boat.x, m.segs[0].y - boat.y) < 600) ||
        (partie.islandEvent &&
          partie.islandEvent.type === "camp" &&
          campPir().some((q) => Math.hypot(q.x - boat.x, q.y - boat.y) < 400))
      )
        return;
      const next = cardQ.findIndex((id) => id !== "mine" || mineHintVisible());
      if (next >= 0) {
        const [id] = cardQ.splice(next, 1);
        if (!seenCard(id)) showTip(id);
      }
    }

    // Lumières de nuit du port, dessinées une fois dans une image (moins de calcul à chaque image)
    let PORTL = null;
    function portLights() {
      if (PORTL) return PORTL;
      const size = 820,
        k = 0.5,
        x0 = HOME.x + 40 - size / 2,
        y0 = HOME.y - size / 2,
        cv = document.createElement("canvas");
      cv.width = cv.height = Math.round(size * k);
      const c = cv.getContext("2d");
      c.globalCompositeOperation = "lighter";
      const g = (x, y, r, col, a) => {
        c.globalAlpha = a;
        c.drawImage(glowSprite(col), (x - r - x0) * k, (y - r - y0) * k, r * 2 * k, r * 2 * k);
      };
      g(MARKET.x + 4, MARKET.y, 100, "255,190,120", 0.08);
      g(MINE.x + 20, MINE.y + 4, 30, "255,200,110", 0.35);
      for (const st of MARKET.stalls) if (st.k !== "atelier") g(st.x + 22, st.y - 20, 26, "255,200,110", 0.4);
      g(MERCH.x + 12, MERCH.y - 12, 34, "255,200,110", 0.3);
      return (PORTL = { cv, x0, y0, size });
    }

    // ================= APPÂTS =================
    // Obligatoires pour pêcher, fabriqués au Comptoir. On en choisit un, il est utilisé à chaque lancer jusqu'à épuisement.

    function craftBarrel() {
      const need = { "r:bois": 3, "r:poudre": 2 };
      if (!canPay(need)) return;
      payCraft(need);
      if (!spaceFor("r:baril", 1)) {
        if (!freePurchases()) for (const [id, n] of Object.entries(need)) addRes(id, n);
        sayFull();
        return;
      }
      addRes("r:baril", 1);
      if (audioCtx) tone(520, 0.12, "triangle", 0.05);
    }
    function canCraft(id) {
      return canPay(BAITS[id].need);
    }
    function craftBait(id) {
      if (!canCraft(id)) return;
      const B = BAITS[id];
      payCraft(B.need);
      if (!spaceFor(id, B.make)) {
        if (!freePurchases()) for (const [r, n] of Object.entries(B.need)) addRes(r, n);
        sayFull();
        return;
      }
      addRes(id, B.make);
      if (audioCtx) tone(760, 0.1, "triangle", 0.05);
    }

    document.getElementById("bpClose").addEventListener("click", () => {
      baitEl.hidden = true;
      paused = false;
    });
    baitEl.addEventListener("pointerdown", (e) => e.stopPropagation());

    // ================= SAUMON DE LUNE (légendaire des pleines lunes) =================
    const MOON_SP = SPECIES.findIndex((S) => S.moon);
    let moonFishN = -1;
    function updateMoonFish() {
      const mf = shadowsF.find((f) => f.moon);
      if (mf && !(isNight() && fullMoon())) {
        shadowsF.splice(shadowsF.indexOf(mf), 1);
        return;
      }
      if (!isNight() || !fullMoon() || moonFishN === nightIdx() || partie.sinking) return;
      for (let k = 0; k < 20; k++) {
        const a = Math.random() * 7,
          d = 650 + Math.random() * 350,
          x = boat.x + Math.cos(a) * d,
          y = boat.y + Math.sin(a) * d;
        if (!freeWater(x, y) || coastDist(x, y) < 120) continue;
        moonFishN = nightIdx();
        shadowsF.push({
          x,
          y,
          z: zoneAt(x, y),
          bb: biomeAt(x, y),
          sp: MOON_SP,
          h: Math.random() * 7,
          v: 10,
          ph: 0,
          moon: true,
        });
        toast.textContent = "Un éclat argenté traverse les vagues…";
        toast.style.color = "#e4f2ff";
        biomeBannerT = 2.8;
        if (audioCtx) {
          tone(1320, 0.6, "sine", 0.04);
          tone(1760, 0.8, "sine", 0.03, 0.2);
        }
        return;
      }
    }

    // Ce que cette partie montre au reste du jeu
    return {
      CAMP,
      drawCampGround,
      drawCampProps,
      drawCampfire,
      drawMine,
      updateVillage,
      drawHomeGround,
      drawHomeAlive,
      updateVillageLife,
      openVillageTalk,
      openShipyard,
      drawVillage,
      initBars,
      updateTide,
      tideBeach,
      drawTide,
      FRUIT_T,
      FLOE_GONE,
      fruitT,
      updateNature,
      updateFauna,
      drawFauna,
      drawCloudShadows,
      drawGulls,
      drawFlocks,
      updateIEV,
      drawIEV,
      swLabel,
      updateCards,
      portLights,
      craftBarrel,
      canCraft,
      craftBait,
      updateMoonFish,
    };
  })();
});