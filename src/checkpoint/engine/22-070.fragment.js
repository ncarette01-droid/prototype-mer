
    window.__merDepthFolkPreview=(g,x,y)=>{const name="Habitant du port";g.translate(x,y-16*1.35);g.scale(1.35,1.35);folkBody(g,OUTFIT[name],name,0,0);};
    function drawFolk2(f, X, Y, name) {
      const o = OUTFIT[name] || OUTFIT["Habitant du port"];
      const walking = f.wait <= 0 && !f.arrived,
        st0 = walking ? Math.sin(f.ph * 10) : 0;
      if (walking && Math.abs(Math.cos(f.a || 0)) > 0.2) f.dir = Math.cos(f.a) < 0 ? -1 : 1;
      const dir = f.dir || 1,
        br = walking ? 0 : Math.sin(gameTime * 2.2 + (f.ph || 0)) * 0.025,
        bob = walking ? Math.abs(st0) * 1.2 : 0;
      // Le corps est mis en cache (pas de marche et geste arrondis), seul le clignement est dessiné en direct
      const st = Math.round(st0 * 2) / 2,
        wave = f.gest > 0 ? Math.round(Math.sin(((1.4 - f.gest) / 1.4) * Math.PI) * 3) / 3 : 0,
        blink = ((gameTime + (f.ph || 0)) * 0.7) % 4 < 0.1;
      const spr = spriteOf("folk|" + name + "|" + st + "|" + wave, 50, 66, () =>
        folkBody(ctx, o, name, st, wave),
      );
      ctx.save();
      ctx.translate(X, Y - bob);
      ctx.scale(0.85 * dir, 0.85 * (1 + br));
      ctx.drawImage(spr, -25, -33, 50, 66);
      if (blink) {
        ctx.fillStyle = "#e7b88c";
        ctx.beginPath();
        ctx.ellipse(-3.36, -12.76, 2.1, 2.35, 0, 0, 7);
        ctx.ellipse(3.36, -12.76, 2.1, 2.35, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#2b211b";
        ctx.fillRect(-4.7, -13, 2.7, 1);
        ctx.fillRect(2, -13, 2.7, 1);
      }
      ctx.restore();
    }
    function folkBody(c, o, name, st, wave) {
      c.lineJoin = "round";
      c.lineCap = "round";
      c.lineWidth = 1.2;
      c.strokeStyle = ICON_OUTLINE;
      c.fillStyle = "rgba(20,40,10,.28)";
      c.beginPath();
      c.ellipse(0, 16, 12, 3.8, 0, 0, 7);
      c.fill();
      c.save();
      c.translate(0, 16);
      c.scale(1.1, 0.86);
      c.translate(0, -16); // Corps plus court et plus large
      c.fillStyle = o.pants;
      for (const [x, k] of [
        [-4.5, 1],
        [1.5, -1],
      ]) {
        c.beginPath();
        c.roundRect(x, 6 + st * k * 0.8, 3.2, 9, 1.2);
        c.fill();
        c.stroke();
      }
      c.fillStyle = "#4a2c14";
      for (const [x, k] of [
        [-5, 1],
        [1, -1],
      ]) {
        c.beginPath();
        c.roundRect(x, 13 + st * k * 0.8, 4.4, 3, 1.2);
        c.fill();
        c.stroke();
      }
      c.fillStyle = o.shirt;
      c.beginPath();
      c.moveTo(-8, 8);
      c.quadraticCurveTo(-9, -6, 0, -7);
      c.quadraticCurveTo(9, -6, 8, 8);
      c.closePath();
      c.fill();
      c.stroke();
      if (o.apron) {
        c.fillStyle = o.apron;
        c.beginPath();
        c.roundRect(-5, -3, 10, 12, 2);
        c.fill();
        c.stroke();
      }
      if (o.belt) {
        c.fillStyle = "#4a2c14";
        c.fillRect(-8, 3, 16, 2.2);
        c.fillStyle = "#e8c060";
        c.fillRect(-1.2, 2.8, 2.4, 2.6);
      }
      c.fillStyle = o.shirt;
      c.beginPath();
      c.roundRect(-11, -4 - st, 4, 10, 2);
      c.fill();
      c.stroke();
      c.save();
      c.translate(9, -2);
      c.rotate(-wave * 2.2);
      c.beginPath();
      c.roundRect(-2, -2, 4, 10, 2);
      c.fill();
      c.stroke();
      c.fillStyle = "#e7b88c";
      c.beginPath();
      c.arc(0, 9, 2, 0, 7);
      c.fill();
      c.stroke();
      c.restore();
      c.fillStyle = "#e7b88c";
      c.beginPath();
      c.arc(-9, 7 - st, 2, 0, 7);
      c.fill();
      c.stroke();
      // outil (main gauche)
      c.save();
      c.translate(-9, 6 - st);
      const T = o.tool;
      if (T === "basket") {
        c.fillStyle = "#b8834a";
        c.beginPath();
        c.roundRect(-8, -1, 9, 7, 2);
        c.fill();
        c.stroke();
        [
          ["#e8892a", -6],
          ["#c0392b", -3.5],
          ["#7ac04a", -1],
        ].forEach(([q, x]) => {
          c.fillStyle = q;
          c.beginPath();
          c.arc(x, -1, 1.6, 0, 7);
          c.fill();
        });
      } else if (T === "hammer") {
        c.rotate(0.5);
        c.fillStyle = "#7a4a2a";
        c.fillRect(-0.8, -1, 1.8, 10);
        c.fillStyle = "#8a9098";
        c.fillRect(-3.4, 8, 6.8, 3.4);
        c.strokeRect(-3.4, 8, 6.8, 3.4);
      } else if (T === "rod") {
        c.strokeStyle = "#8a5a30";
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(-8, -28);
        c.stroke();
        c.strokeStyle = "rgba(60,60,60,.7)";
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(-8, -28);
        c.quadraticCurveTo(-12, -14, -10, -2);
        c.stroke();
      } else if (T === "can") {
        c.fillStyle = "#6f8f9a";
        c.beginPath();
        c.roundRect(-8, -1, 8, 7, 2);
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(-8, 1);
        c.lineTo(-12, -3);
        c.stroke();
      } else if (T === "spoon") {
        c.fillStyle = "#b8834a";
        c.fillRect(-0.8, -10, 1.6, 12);
        c.beginPath();
        c.ellipse(0, -11, 2, 3, 0, 0, 7);
        c.fill();
        c.stroke();
      } else if (T === "honey") {
        drawIconRect(c, -6, -2, 7, 8, "#e8a520", 2, 1.1);
      } else if (T === "lantern") {
        c.fillStyle = "#3a2a1a";
        c.fillRect(-1, -2, 1.6, 4);
        drawIconRect(c, -3.5, 2, 7, 8, "#ffd06a", 2, 1.1);
      } else if (T === "tongs") {
        c.rotate(0.3);
        c.fillStyle = "#5a5a60";
        c.fillRect(-0.8, -10, 1.6, 12);
        c.strokeRect(-0.8, -10, 1.6, 12);
        c.fillRect(-2.5, -12, 5, 3);
      }
      c.restore();
      c.restore();
      c.save();
      c.translate(0, -3.8);
      c.scale(1.12, 1.12);
      c.translate(0, 7); // Tête un peu plus grosse
      if (o.longHair) {
        c.fillStyle = o.hair;
        c.beginPath();
        c.ellipse(0, -14, 9.5, 10.5, 0, 0, 7);
        c.fill();
        c.stroke();
      }
      c.fillStyle = "#e7b88c";
      c.beginPath();
      c.arc(0, -15, 8.2, 0, 7);
      c.fill();
      c.stroke();
      if (o.beard) {
        c.fillStyle = o.hair;
        c.beginPath();
        c.moveTo(-6.5, -14);
        c.quadraticCurveTo(-6, -5, 0, -4.5);
        c.quadraticCurveTo(6, -5, 6.5, -14);
        c.quadraticCurveTo(3, -10, 0, -10);
        c.quadraticCurveTo(-3, -10, -6.5, -14);
        c.fill();
        c.stroke();
      }
      c.fillStyle = o.hair;
      c.beginPath();
      c.arc(0, -17, 8.4, Math.PI * 1.05, Math.PI * 1.95);
      c.quadraticCurveTo(4, -19, 0, -19.5);
      c.quadraticCurveTo(-5, -19, -8, -17.5);
      c.fill();
      c.stroke();
      c.fillStyle = "#2b211b";
      {
        c.beginPath();
        c.ellipse(-3, -15, 1.2, 1.6, 0, 0, 7);
        c.ellipse(3, -15, 1.2, 1.6, 0, 0, 7);
        c.fill();
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(-2.6, -15.6, 0.5, 0, 7);
        c.arc(3.4, -15.6, 0.5, 0, 7);
        c.fill();
      }
      c.fillStyle = "rgba(230,120,110,.5)";
      c.beginPath();
      c.ellipse(-5.2, -12.5, 1.7, 1, 0, 0, 7);
      c.ellipse(5.2, -12.5, 1.7, 1, 0, 0, 7);
      c.fill();
      if (!o.beard) {
        c.strokeStyle = "#7a3a22";
        c.lineWidth = 1;
        c.beginPath();
        c.arc(0, -12.4, 1.8, 0.2, Math.PI - 0.2);
        c.stroke();
        c.strokeStyle = ICON_OUTLINE;
        c.lineWidth = 1.2;
      }
      const H = o.hat;
      if (H === "flower") {
        c.fillStyle = "#ffd23f";
        c.beginPath();
        c.ellipse(-6, -21, 2.6, 1.6, -0.5, 0, 7);
        c.fill();
        c.stroke();
      } else if (H === "cap") {
        c.fillStyle = "#c8a050";
        c.beginPath();
        c.ellipse(0, -20, 8.6, 3, 0, Math.PI, 0);
        c.fill();
        c.stroke();
      } else if (H === "bucket") {
        c.fillStyle = "#e8c040";
        c.beginPath();
        c.ellipse(0, -20.5, 11, 3.4, 0, 0, 7);
        c.fill();
        c.stroke();
        c.beginPath();
        c.ellipse(0, -23, 7, 4.4, 0, Math.PI, 0);
        c.fill();
        c.stroke();
      } else if (H === "straw") {
        c.fillStyle = "#e8c870";
        c.beginPath();
        c.ellipse(0, -20, 12, 3.6, 0, 0, 7);
        c.fill();
        c.stroke();
        c.beginPath();
        c.ellipse(0, -22, 7, 4, 0, Math.PI, 0);
        c.fill();
        c.stroke();
        c.fillStyle = "#ff6a9a";
        c.beginPath();
        c.arc(5, -23, 1.8, 0, 7);
        c.fill();
      } else if (H === "bandana") {
        c.fillStyle = name === "Forgeron" ? "#c0392b" : "#e8c040";
        c.beginPath();
        c.ellipse(0, -20, 8.6, 3.4, 0, Math.PI, 0);
        c.fill();
        c.stroke();
        c.fillRect(6, -20, 4, 1.6);
      } else if (H === "toque") {
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.roundRect(-6, -30, 12, 9, 4);
        c.fill();
        c.stroke();
        c.beginPath();
        c.ellipse(0, -21, 7, 2.4, 0, 0, 7);
        c.fill();
        c.stroke();
      } else if (H === "veil") {
        c.fillStyle = "#f4e6c0";
        c.beginPath();
        c.ellipse(0, -21, 11, 3.4, 0, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = "rgba(255,255,255,.35)";
        c.beginPath();
        c.moveTo(-10, -21);
        c.lineTo(-9, -8);
        c.lineTo(9, -8);
        c.lineTo(10, -21);
        c.closePath();
        c.fill();
      } else if (H === "captain") {
        c.fillStyle = "#1f2c48";
        c.beginPath();
        c.ellipse(0, -21, 8.8, 3.4, 0, Math.PI, 0);
        c.fill();
        c.stroke();
        c.fillStyle = "#e8c060";
        c.fillRect(-2, -22, 4, 1.6);
      }
      c.restore();
    }

    // ================= COFFRE DE RANGEMENT (à côté du feu de camp) =================
    const STORE = { built: true, lvl: 0, items: [] },
      STORE_COST = 15,
      STORE_UP = [
        [20, 1, 10],
        [30, 2, 15],
        [40, 4, 20],
      ];
    const STORE_POS = {
      get x() {
        return HOME.x - 68;
      },
      get y() {
        return HOME.y + 42;
      },
    }; // Coffre agrandi, un peu plus à gauche // 2.3.4 : écartés du feu agrandi
    const OVEN_POS = {
      get x() {
        return PLACE.four ? PLACE.four.x : HOME.x + 32;
      },
      get y() {
        return PLACE.four ? PLACE.four.y : HOME.y + 132;
      },
    };
    function storeSlots() {
      return 12 + 6 * STORE.lvl;
    }
    function slotIcon(it) {
      const cvs = document.createElement("canvas");
      cvs.width = 96;
      cvs.height = 96;
      const c = cvs.getContext("2d"),
        info = itemInfo(it.id);
      if (info.kind === "m") drawMapIcon(c, 48, 48, 2.2);
      else if (info.kind === "r") drawResIcon(c, 48, 48, 2.2, it.id);
      else if (info.kind === "f") drawSpecies(c, 46, 48, 2.4, info.sp, 0);
      else drawChestIcon(c, 48, 50, 2.2, info.r);
      return uiIconOutline(cvs, 3.4, it.id);
    }
    function fillGrid(el, list, slots, onTap) {
      el.innerHTML = "";
      for (let i = 0; i < slots; i++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "slot";
        const it = list[i];
        if (!it) {
          b.classList.add("empty");
          b.disabled = true;
          b.setAttribute("aria-label", "Emplacement vide");
        } else {
          const info = itemInfo(it.id);
          b.setAttribute("aria-label", info.name + ", " + it.n);
          b.appendChild(slotIcon(it));
          if (it.trophy) {
            const st = document.createElement("i");
            st.className = "trophy";
            st.textContent = "★";
            b.appendChild(st);
          }
          if (info.kind !== "f") {
            const n = document.createElement("b");
            n.textContent = it.n;
            b.appendChild(n);
          }
          b.addEventListener("click", () => onTap(i));
        }
        el.appendChild(b);
      }
    }
    // ajoute un tas dans une liste (fusionne les ressources identiques) ; renvoie ce qui reste
    function putIn(list, slots, it) {
      if (it.id[0] !== "f") {
        let left = it.n;
        for (const x of list)
          if (x.id === it.id && x.n < RES_STACK) {
            const k = Math.min(left, RES_STACK - x.n);
            x.n += k;
            left -= k;
            if (!left) return 0;
          }
        while (left > 0 && (list === partie.inventory ? invRoom([baseShape(it.id)]) : list.length < slots)) {
          const k = Math.min(left, RES_STACK);
          if (list === partie.inventory) invPush({ id: it.id, n: k });
          else list.push({ id: it.id, n: k });
          left -= k;
        }
        return left;
      }
      if (list === partie.inventory) {
        if (invRoom([baseShape(it.id)])) {
          delete it.gx;
          delete it.gy;
          delete it.rot;
          invPush(it);
          return 0;
        }
        return it.n || 1;
      }
      if (list.length < slots) {
        delete it.gx;
        delete it.gy;
        delete it.rot;
        list.push(it);
        return 0;
      }
      return it.n || 1;
    }
    function storeDeposit(i) {
      const it = partie.inventory[i];
      if (!it) return;
      const left = putIn(STORE.items, storeSlots(), Object.assign({}, it));
      if (left === 0) partie.inventory.splice(i, 1);
      else if (it.id[0] !== "f") it.n = left;
      else {
        storeMsg("Le coffre est plein");
        return;
      }
      if (audioCtx) tone(520, 0.06, "triangle", 0.04);
      renderStore();
      saveGame();
    }
    function storeTake(i) {
      const it = STORE.items[i];
      if (!it) return;
      const left = putIn(partie.inventory, INVENTORY_LIMITS.slots, Object.assign({}, it));
      if (left === 0) STORE.items.splice(i, 1);
      else if (it.id[0] !== "f") it.n = left;
      else {
        storeMsg("Ta cale est pleine");
        return;
      }
      if (audioCtx) tone(660, 0.06, "triangle", 0.04);
      renderStore();
      saveGame();
    }
    function storeResources() {
      let moved = 0;
      for (let i = partie.inventory.length - 1; i >= 0; i--) {
        const it = partie.inventory[i];
        if (!it.id.startsWith("r:") || BAITS[it.id] || COOKED_DISHES[it.id]) continue;
        const left = putIn(STORE.items, storeSlots(), Object.assign({}, it));
        if (left === 0) {
          partie.inventory.splice(i, 1);
          moved++;
        } else if (left < it.n) {
          it.n = left;
          moved++;
        }
      }
      if (!moved) storeMsg("Aucune ressource à ranger ou coffre plein");
      else storeMsg("Ressources rangées · appâts et repas conservés dans la cale");
      renderStore();
      saveGame();
    }
    function storeAll() {
      let moved = 0;
      for (let i = partie.inventory.length - 1; i >= 0; i--) {
        const it = partie.inventory[i];
        if (BAITS[it.id]) continue;
        const left = putIn(STORE.items, storeSlots(), Object.assign({}, it));
        if (left === 0) {
          partie.inventory.splice(i, 1);
          moved++;
        } else if (it.id[0] !== "f" && left < it.n) {
          it.n = left;
          moved++;
        }
      }
      if (!moved)
        storeMsg(
          partie.inventory.some((x) => !BAITS[x.id])
            ? "Le coffre est plein"
            : "Rien à déposer (les appâts restent dans la cale)",
        );
      else if (audioCtx) {
        tone(520, 0.08, "triangle", 0.05);
        tone(780, 0.1, "triangle", 0.05, 0.08);
      }
      renderStore();
      saveGame();
    }
    function storeUpgrade() {
      const c = STORE_UP[STORE.lvl];
      if (!STORE.built || !c || (!freePurchases() && !nearCraftPoint(STORE_POS))) return;
      if (!canPay({ "r:bois": c[0], "r:fer": c[1], "r:pierre": c[2] })) {
        storeMsg("Il faut " + c[0] + " bois, " + c[2] + " pierres et " + c[1] + " fer");
        return;
      }
      payCraft({ "r:bois": c[0], "r:fer": c[1], "r:pierre": c[2] });
      STORE.lvl++;
      buyFx();
      storeMsg("Coffre agrandi : " + storeSlots() + " places");
      renderStore();
      saveGame();
    }
    function storeMsg(t) {
      document.getElementById("stNote").textContent = t;
    }
    function renderStore() {
      packInv();
      fillGrid(
        document.getElementById("stHold"),
        partie.inventory,
        Math.max(partie.inventory.length, 1),
        storeDeposit,
      );
      fillGrid(document.getElementById("stBox"), STORE.items, storeSlots(), storeTake);
      document.getElementById("stHoldN").textContent =
        "Cale · " + cellsUsed() + " / " + INVENTORY_LIMITS.slots + " cases";
      document.getElementById("stBoxN").textContent = "Coffre · " + STORE.items.length + " / " + storeSlots();
      const u = document.getElementById("stUp");
      u.hidden = !STORE_UP[STORE.lvl];
      u.textContent = "Voir le plan d’agrandissement";
    }
    function openStore() {
      storeMsg("Touche un objet pour le déposer dans le coffre ou le reprendre.");
      renderStore();
      document.getElementById("store").hidden = false;
      paused = true;
      touch = null;
    }
    document.getElementById("wiClose").addEventListener("click", () => {
      document.getElementById("witch").hidden = true;
      paused = false;
      saveGame();
    });
    document.getElementById("trClose").addEventListener("click", () => {
      document.getElementById("trader").hidden = true;
      paused = false;
      saveGame();
    });
    document.getElementById("stClose").addEventListener("click", () => {
      document.getElementById("store").hidden = true;
      paused = false;
      saveGame();
    });
    document.getElementById("mnClose").addEventListener("click", () => {
      document.getElementById("mineEl").hidden = true;
      paused = false;
    });
    document.getElementById("mineEl").addEventListener("pointerdown", (e) => e.stopPropagation());
    document.getElementById("fiClose").addEventListener("click", () => {
      document.getElementById("fireEl").hidden = true;
      paused = false;
      saveGame();
    });
    document.getElementById("fireEl").addEventListener("pointerdown", (e) => e.stopPropagation());
    document.getElementById("ovClose").addEventListener("click", () => {
      document.getElementById("oven").hidden = true;
      paused = false;
      saveGame();
    });
    document.getElementById("oven").addEventListener("pointerdown", (e) => e.stopPropagation());
    document.getElementById("stAll").addEventListener("click", storeAll);
    document.getElementById("stResources").addEventListener("click", storeResources);
    document.getElementById("stUp").addEventListener("click", () => openCraft("build"));
    function storeTap() {
      if (STORE.built) {
        audio();
        openStore();
      } else openCraft("build");
    }
    function buildCampStore() {
      if (
        STORE.built ||
        (!freePurchases() && !nearCraftPoint(STORE_POS)) ||
        !canPay({ "r:bois": STORE_COST })
      )
        return;
      payCraft({ "r:bois": STORE_COST });
      STORE.built = true;
      buyFx();
      popText(STORE_POS.x, STORE_POS.y - 14, "Coffre construit !", "255,230,150");
      parrotSay("coin", true);
      saveGame();
    }
    function commonFish() {
      return partie.inventory.filter((x) => x.id[0] === "f" && SPECIES[spOf(x.id)].rar === 0);
    }
    function potHave(k) {
      return k === "fish" ? commonFish().length : resCount(k);
    }
    function potCook(P) {
      if (
        !nearCraftPoint(CAMP) ||
        FIRE.t <= 0 ||
        (!freePurchases() &&
          ((P.cuis && !buildings.poule.built) || !Object.entries(P.need).every(([k, n]) => potHave(k) >= n)))
      )
        return;
      if (!spaceFor(P.id, 1)) {
        sayFull();
        return;
      }
      if (!freePurchases())
        for (const [k, n] of Object.entries(P.need)) {
          if (k === "fish") {
            let left = n;
            for (let i = partie.inventory.length - 1; i >= 0 && left > 0; i--) {
              const x = partie.inventory[i];
              if (x.id[0] === "f" && SPECIES[spOf(x.id)].rar === 0) {
                partie.inventory.splice(i, 1);
                left--;
              }
            }
          } else removeRes(k, n);
        }
      addRes(P.id, 1);
      saveGame();
      if (audioCtx) {
        noise(0.4, 0.05, 700);
        tone(520, 0.15, "triangle", 0.05);
      }
      popText(CAMP.x, CAMP.y - 24, P.name + " prêt !", "255,220,160");
      openFire();
    }

    const CAMP_UP = [
      { wood: 12, stone: 6, name: "Abri de repos" },
      { wood: 20, stone: 12, name: "Camp confortable" },
    ];
    function campUpgrade(refresh = openFire) {
      if (partie.campLevel >= CAMP_UP.length || (!freePurchases() && !nearCraftPoint(CAMP))) return;
      const c = CAMP_UP[partie.campLevel];
      const need = { "r:bois": c.wood, "r:pierre": c.stone };
      if (!canPay(need)) return;
      payCraft(need);
      partie.campLevel++;
      if (audioCtx) tone(640, 0.22, "triangle", 0.055);
      popText(CAMP.x, CAMP.y - 28, c.name + " construit !", "255,222,148");
      saveGame();
      refresh();
    }
    function campRest() {
      if (FIRE.t <= 45 || partie.dayT - partie.lastCampRest < 120) return;
      partie.lastCampRest = partie.dayT;
      partie.dayT += 45;
      FIRE.t = Math.max(0, FIRE.t - 45);
      const gained = Math.min(hpMax() - partie.boatHp, hpMax() * (0.06 + partie.campLevel * 0.025));
      partie.boatHp = Math.min(hpMax(), partie.boatHp + gained);
      showHp();
      saveGame();
      popText(CAMP.x, CAMP.y - 30, "Repos · +" + Math.round(gained) + " coque", "255,224,160");
      if (audioCtx) tone(440, 0.2, "triangle", 0.05);
      openFire();
    }
    function openFire() {
      if (!nearCraftPoint(CAMP)) {
        markCraftStation("fire");
        return;
      }
      craftStation = null;
      const b = document.getElementById("fiBody");
      b.innerHTML = "";
      const lit = FIRE.t > 0,
        f = (s2) => Math.floor(s2 / 60) + " min " + String(Math.floor(s2 % 60)).padStart(2, "0");
      document.getElementById("fiNote").textContent = lit
        ? "Le feu brûle encore " + f(FIRE.t) + "."
        : "Le feu est éteint. Ajoute une bûche pour l’allumer.";
      const room = FIRE.t + FIRE.per <= FIRE.max + 1;
      b.appendChild(
        shopRow(
          "Ajouter une bûche",
          "1 bois = 2 minutes de feu (10 minutes au plus). Tu as " + resCount("r:bois") + " bois.",
          shopBtn(lit ? "Ajouter" : "Allumer", canPay({ "r:bois": 1 }) && room, () => {
            payCraft({ "r:bois": 1 });
            FIRE.t = Math.min(FIRE.max, FIRE.t + FIRE.per);
            if (audioCtx) {
              noise(0.3, 0.08, 600);
              tone(300, 0.1, "triangle", 0.04);
            }
            for (let p = 0; p < 14; p++)
              effects.push({
                x: CAMP.x + (Math.random() - 0.5) * 12,
                y: CAMP.y - 4,
                vx: (Math.random() - 0.5) * 30,
                vy: -30 - Math.random() * 40,
                life: 0.8,
                c: "255,170,60",
                r: 1.6,
              });
            openFire();
          }),
          room ? "" : "Le feu est au maximum",
        ),
      );
      if (partie.campLevel < CAMP_UP.length)
        b.append(
          shopRow(
            "Améliorer le campement",
            "Le plan est dans la catégorie Constructions.",
            shopBtn("Voir le plan", true, () => openCraft("build")),
          ),
        );
      const restReady = lit && FIRE.t > 45 && partie.dayT - partie.lastCampRest >= 120;
      b.appendChild(
        shopRow(
          "Se reposer près du feu",
          "45 secondes de jeu · récupération de " +
            Math.round((0.06 + partie.campLevel * 0.025) * 1000) / 10 +
            " % de coque · utilisable toutes les 2 minutes.",
          shopBtn("Se reposer", restReady, campRest),
          !lit
            ? "Allume le feu"
            : FIRE.t <= 45
              ? "Feu insuffisant"
              : !restReady
                ? "Encore " +
                  Math.ceil((120 - partie.dayT + partie.lastCampRest) / 60) +
                  " min avant un nouveau repos"
                : "",
        ),
      );
      const brief = document.createElement("h3");
      brief.textContent = "Avant de prendre la mer";
      b.appendChild(brief);
      b.appendChild(
        shopRow(
          "État du bateau",
          "Coque " +
            Math.round((partie.boatHp / hpMax()) * 100) +
            " % · " +
            (partie.boatHp < hpMax() * 0.7 ? "réparation recommandée" : "prêt à naviguer"),
          null,
          "",
        ),
      );
      b.appendChild(
        shopRow(
          "Provisions embarquées",
          "Ragoûts " +
            resCount("r:ragout") +
            " · Soupes " +
            resCount("r:soupe") +
            " · Brochettes " +
            resCount("r:brochette") +
            " · Infusions " +
            resCount("r:infusion"),
          null,
          "",
        ),
      );
      b.appendChild(
        shopRow(
          "Préparer le navire",
          "Réparations, équipements et commandes du port",
          shopBtn("Voir le comptoir", true, () => {
            document.getElementById("fireEl").hidden = true;
            paused = false;
            shopSub = "vendre";
            openShop("shop");
          }),
        ),
      );
      const h = document.createElement("h3");
      h.textContent = "Cuisine";
      b.append(h);
      for (const P of COOKING_RECIPES) {
        const allowed = freePurchases() || !P.cuis || buildings.poule.built;
        const effect = itemEffect(P.id, P.eff);
        effect.context = [effect.context, !allowed ? "Poulailler requis" : !lit ? "Allume le feu" : ""]
          .filter(Boolean)
          .join(" · ");
        b.append(
          catalogRecipe(
            P.name,
            effect,
            P.need,
            lit &&
              allowed &&
              (freePurchases() || Object.entries(P.need).every(([id, n]) => potHave(id) >= n)) &&
              spaceFor(P.id, 1),
            () => potCook(P),
            P.id,
            "Cuisiner",
          ),
        );
      }
      document.getElementById("fireEl").hidden = false;
      paused = true;
      touch = null;
    }
    function ovenPosition() {
      return PLACE.four || OVEN_POS;
    }
    function ovenTap() {
      if (oven.built && nearCraftPoint(ovenPosition())) {
        audio();
        openOven();
      }
    }
    function openOven() {
      if (!oven.built || !nearCraftPoint(ovenPosition())) return;
      craftStation = null;
      const body = document.getElementById("ovBody"),
        ore = { "r:fer": 3, "r:charbon": 1 };
      body.replaceChildren(
        catalogRecipe(
          "Lingot de fer",
          "Pour les outils et les pièces du bateau.",
          ore,
          canPay(ore) && spaceFor("r:lingot", 1),
          () => {
            const P = ovenPosition();
            if (!nearCraftPoint(P) || !canPay(ore) || !spaceFor("r:lingot", 1)) return;
            payCraft(ore);
            addRes("r:lingot", 1);
            firstGot("r:lingot", P.x, P.y);
            saveGame();
            openOven();
          },
          "r:lingot",
          "Fondre",
        ),
      );
      document.getElementById("oven").hidden = false;
      paused = true;
      touch = null;
    }
    function eatDish(id) {
      if (id === "r:ragout") {
        eatRagout();
        return;
      }
      if (resCount(id) < 1) return;
      removeRes(id, 1);
      if (id === "r:soupe") {
        partie.boatHp = Math.min(hpMax(), partie.boatHp + hpMax() * 0.3);
        showHp();
        popText(boat.x, boat.y - 30, "Soupe : coque réparée", "230,210,160");
      } else if (id === "r:potfr") {
        buffs.cool = 180;
        popText(
          foot.on ? foot.x : boat.x,
          (foot.on ? foot.y : boat.y) - 30,
          "Potion fraîche : protégé de la chaleur",
          "150,220,255",
        );
      } else if (id === "r:tarte") {
        buffs.speed = 180;
        buffs.fish = 180;
        popText(boat.x, boat.y - 30, "Tarte : vitesse et pêche facile", "255,200,140");
      } else if (id === "r:beignet") {
        partie.boatHp = Math.min(hpMax(), partie.boatHp + hpMax() * 0.35);
        showHp();
        popText(boat.x, boat.y - 30, "Beignets : coque réparée", "255,220,140");
      } else if (id === "r:omelette") {
        partie.boatHp = Math.min(hpMax(), partie.boatHp + hpMax() * 0.2);
        showHp();
        popText(boat.x, boat.y - 30, "Omelette : coque réparée", "255,220,140");
      } else if (id === "r:brochette") {
        buffs.speed = 180;
        popText(boat.x, boat.y - 30, "Brochettes : +15 % de vitesse", "255,200,140");
      } else if (id === "r:poissonbraise") {
        buffs.fish = Math.max(buffs.fish, 120);
        popText(
          foot.on ? foot.x : boat.x,
          (foot.on ? foot.y : boat.y) - 30,
          "Poisson braisé : pêche plus facile",
          "255,210,155",
        );
        saveGame();
      } else if (id === "r:baiesgrillees") {
        buffs.fish = 180;
        popText(
          foot.on ? foot.x : boat.x,
          (foot.on ? foot.y : boat.y) - 30,
          "Baies grillées : pêche plus facile",
          "255,190,220",
        );
        saveGame();
      } else if (id === "r:infusion") {
        buffs.fish = 180;
        popText(boat.x, boat.y - 30, "Infusion : pêche plus facile", "255,190,220");
      }
      if (audioCtx) {
        tone(440, 0.12, "triangle", 0.05);
        tone(660, 0.15, "triangle", 0.05, 0.1);
      }
    }
    function eatRagout() {
      if (resCount("r:ragout") < 1) return;
      removeRes("r:ragout", 1);
      buffs.ragout = RAGOUT.dur;
      popText(boat.x, boat.y - 30, "Ragoût : +25 % de dégâts", "255,200,140");
      if (audioCtx) {
        tone(440, 0.12, "triangle", 0.05);
        tone(660, 0.15, "triangle", 0.05, 0.1);
      }
    }

    // Emplacement à construire bien visible (socle clair, marteau, prix)
    function buildSpot(X, Y, w, h, label, above) {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,.18)";
      ctx.beginPath();
      ctx.roundRect(X - w / 2 + 2, Y - h / 2 + 3, w, h, 6);
      ctx.fill();
      ctx.fillStyle = "rgba(255,244,214,.82)";
      ctx.beginPath();
      ctx.roundRect(X - w / 2, Y - h / 2, w, h, 6);
      ctx.fill();
      ctx.strokeStyle = "#7a4a24";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      const pul = 1 + Math.sin(gameTime * 3) * 0.06;
      ctx.translate(X, Y);
      ctx.scale(pul, pul);
      ctx.rotate(-0.6);
      ctx.fillStyle = "#7a4e2a";
      ctx.fillRect(-1.3, -2, 2.6, 11);
      ctx.fillStyle = "#5b636b";
      ctx.beginPath();
      ctx.roundRect(-5.5, -6, 11, 4.6, 1.2);
      ctx.fill();
      ctx.restore();
      if (!(foot.on && Math.hypot(X - (foot.x + lastOX), Y - (foot.y + lastOY)) < 95)) return; // Le coût ne s'affiche que de près
      ctx.save();
      ctx.font = "800 9px Nunito, system-ui, sans-serif";
      const tw = ctx.measureText(label).width + 12,
        ty = above ? Y - h / 2 - 14 : Y + h / 2 + 3;
      ctx.fillStyle = "rgba(6,40,56,.9)";
      ctx.beginPath();
      ctx.roundRect(X - tw / 2, ty, tw, 13, 6.5);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, X, ty + 6.8);
      ctx.restore();
    }
    function drawOven(ox, oy) {
      const P = ovenPosition(),
        X = P.x + ox,
        Y = P.y + oy;
      if (X < -60 || Y < -60 || X > W + 60 || Y > H + 60) return;
      if (!oven.built) return;
      drawAtDepth(P.x, P.y + 8, 35, () => {
        drawIsle("oven", X, Y - 6, 48, 44, isleOven);
        {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.4 + 0.3 * darkness() + 0.1 * Math.sin(gameTime * 5);
          ctx.drawImage(softDot("255,140,50"), X - 9, Y - 6 + 2, 18, 12);
          ctx.restore();
        }
        smokeAt(P.x, P.y - 16);
      });
      return;
    }
    function drawPierStone(ox, oy) {
      if (!PIER.strong) return;
      const x0 = HOME.x + HOME.r * 0.75,
        x1 = DOCK.x,
        cy = HOME.y;
      if (x1 + ox < -40 || x0 + ox > W + 40 || cy + oy < -40 || cy + oy > H + 40) return;
      for (let x = x0 + 6; x < x1; x += 22)
        for (const sd of [-1, 1]) {
          const X = x + ox,
            Y = cy + oy + sd * 13;
          ctx.fillStyle = "rgba(0,30,45,.3)";
          ctx.fillRect(X - 4 + 2, Y - 4 + 3, 9, 9);
          ctx.fillStyle = "#8a8680";
          ctx.fillRect(X - 4.5, Y - 4.5, 9, 9);
          ctx.fillStyle = "#a8a49c";
          ctx.fillRect(X - 4.5, Y - 4.5, 9, 3);
          ctx.strokeStyle = "rgba(40,38,34,.6)";
          ctx.lineWidth = 0.6;
          ctx.strokeRect(X - 4.5, Y - 4.5, 9, 9);
        }
      ctx.fillStyle = "#5f605d";
      ctx.fillRect(x1 - 4 + ox, cy + 8 + oy, 6, 13);
      ctx.fillStyle = "rgba(120,116,108,.9)";
      ctx.fillRect(x1 - 4 + ox, cy - 12 + oy, 6, 24);
    }
    function drawStore(ox, oy) {
      const X = STORE_POS.x + ox,
        Y = STORE_POS.y + oy;
      if (X < -60 || Y < -60 || X > W + 60 || Y > H + 60) return;
      if (!STORE.built) {
        if (!foot.on) return;
        buildSpot(X, Y, 32, 22, "Coffre · " + STORE_COST + " bois", true);
        return;
      }
      drawAtDepth(STORE_POS.x, STORE_POS.y + 8, 34, () => {
        const k = 1.5 * (1 + STORE.lvl * 0.1);
        ctx.save();
        ctx.translate(X, Y);
        ctx.scale(k, k);
        drawIsle("chest", 0, -2, 32, 22, isleChest);
        ctx.restore();
      });
      return;
    }

    // Ce que cette partie montre au reste du jeu
    return {
      BLD_ORDER,
      bldActifs,

      toolWear,
      fieldBenches,
      grantStarterTools,
      toolDisplayName,
      toolUsesText,
      toolCapacity,
      toolUsable,
      wearTool,
      nearCraftPoint,
      activeBench,
      lockedLabel,
      payCraft,
      markCraftStation,
      drawCraftStation,
      addCraftSources,
      openCraft,
      catalogRecipe,
      renderCraft,
      workbench,
      WORKBENCH_NAMES,
      PLACE,
      STOCK,
      PL_ORDER,
      PL_DEF,
      plDown,
      plMove,
      plUp,
      placeSync,
      stBend,
      uiIconOutline,
      stTrunk,
      stCanopy,
      drawSideTree,
      sideTreesPass,
      drawPlacing,
      castaway,
      drawCastaway,
      openCast,
      buildings,
      bldPos,
      bldTick,
      homeBase,
      canPay,
      bldCollect,
      openProduction,
      renderProduction,
      renderIsleLive,
      openIsle,
      isleBtnSync,
      drawBuildings,
      hutState,
      HUT_POS,
      HUT_LV,
      canSleep,
      openHut,
      ensureHutFooting,
      drawHut,
      campfireEvening,
      veilleeTick,
      drawVeillee,
      tripDiscover,
      tripTick,
      restoreTripJournal,
      invOnly,
      invTake,
      dayNo,
      demandIds,
      priceOf,
      demandTxt,
      sellHere,
      quickValue,
      quickSell,
      toggleLock,
      openTroc,
      harborProjects,
      PROJ_DEF,
      projCostTxt,
      projCanPay,
      applyYard,
      drawProjPlot,
      drawSpyglassHint,
      drawHomeArrow,
      updateNewFolk,
      drawNewFolk,
      talkers,
      NEWF_LINE,
      NEWF_ACT,
      openBuyer,

      accAvailable,
      accHas,
      grantAcc,
      accCanCraft,
      accCraft,
      accThumb,
      drawCompass,
      accShield,
      specialEvent,
      evt2Tick,
      goldCatchBonus,
      drawEvt2World,
      drawEvt2Screen,
      parrotBury,
      parrotBuriedTreasure,
      restoreParrot,
      DECO_DEF,
      decoTapWorld,
      decoEnd,
      drawDecos,
      lumieresNuit,
      drawHalosLumiere,
      secondaryWeapons,
      SEC_INFO,
      restoreSeaAbilities,
      secTick,
      drawSecWorld,
      abilityIcon,
      secUI,
      drawIconRect,
      iPort,
      isleHouse,
      isleWell,
      isleLight,
      isleYard,
      drawEtabliWorld,
      drawEtabli,
      drawIsleGrounds,
      drawIsle,
      drawFolk2,
      STORE,
      STORE_POS,
      OVEN_POS,
      storeSlots,
      storeTap,
      openFire,
      ovenPosition,
      ovenTap,
      eatDish,
      drawOven,
      drawPierStone,
      drawStore,
    };
  })();
});