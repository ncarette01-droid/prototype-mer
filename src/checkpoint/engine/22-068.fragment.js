
    function markCraftStation(key) {
      craftStation = Object.values(CRAFT_SOURCES).find((source) => source.key === key) || {
        name: "Feu de camp",
        point: () => CAMP,
      };
      shopEl.hidden = true;
      document.getElementById("fireEl").hidden = true;
      paused = false;
      touch = null;
    }
    function drawCraftStation(ox, oy) {
      const point = craftStation?.point();
      if (!point || placing) return;
      const x = point.x + ox,
        y = point.y + oy - 43;
      const px = Math.max(64, Math.min(W - 64, x)),
        py = Math.max(97, Math.min(H - 94, y));
      speech(px, py, craftStation.name, 1);
      ctx.save();
      ctx.fillStyle = "#ffe3a2";
      ctx.strokeStyle = "#654520";
      ctx.lineWidth = 1.5;
      const a = Math.atan2(y - py, x - px);
      ctx.translate(px, py + 17);
      ctx.rotate(x === px && y === py ? Math.PI / 2 : a);
      ctx.beginPath();
      ctx.moveTo(-5, -5);
      ctx.lineTo(-5, 5);
      ctx.lineTo(4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    function addCraftSources(row, need) {
      const host = row.querySelector(".iname")?.parentElement;
      if (!host) return;
      const strip = document.createElement("div");
      strip.className = "craftSources";
      if (!freePurchases())
        for (const [id, count] of Object.entries(need)) {
          const source = CRAFT_SOURCES[id];
          if (!source || potHave(id) >= count) continue;
          const material = RESOURCES[id].name;
          if (source.point()) {
            const btn = shopBtn(material + " → " + source.name, true, () => markCraftStation(source.key), "");
            btn.setAttribute(
              "aria-label",
              "Repérer " + source.name + " pour obtenir " + material.toLowerCase(),
            );
            strip.append(btn);
          } else {
            strip.append(
              shopBtn(
                material + " → " + source.name + " à construire",
                true,
                () => openCraft("build", source.recipe),
                "",
              ),
            );
          }
        }
      if (strip.children.length) host.append(strip);
    }
    function openCraft(category = "gear", recipe) {
      craftCategory = Object.hasOwn(CRAFT_CATEGORIES, category) ? category : "gear";
      invEl.hidden = true;
      isleEl.hidden = true;
      document.getElementById("fireEl").hidden = true;
      document.getElementById("accEl").hidden = true;
      const hut = document.getElementById("hutEl");
      const wasHut = !hut.hidden;
      document.getElementById("store").hidden = true;
      try { openShop("craft"); hut.hidden = true; } catch (err) { shopEl.hidden = true; hut.hidden = true; paused = false; touch = null; console.error("Craft menu failed",err); if(wasHut) alert("Impossible d’ouvrir les plans : "+err.message); return; }
      if (recipe)
        shopBody.querySelector('[data-build-recipe="' + recipe + '"]')?.scrollIntoView({ block: "center" });
    }
    const craftButton = document.getElementById("craftBtn");
    craftButton.addEventListener("pointerdown", (e) => e.stopPropagation());
    craftButton.addEventListener("click", () => {
      if (!paused && !partie.sinking) {
        audio();
        openCraft();
      }
    });
    function catalogRecipe(title, description, need, ready, action, art, label = "Fabriquer") {
      const row = shopRow(
        title,
        description,
        shopBtn(ready ? label : lockedLabel(label, need), ready, action),
        craftCost(need),
        art,
        Object.keys(need).filter((id) => id !== "g"),
      );
      row.classList.add("catalogRecipe");
      addCraftSources(row, need);
      return row;
    }
    function catalogPicture(key) {
      return (g) => g.drawImage(isleRecipeArt(key), 0, 5, 46, 36);
    }
    function renderCraft() {
      const free = freePurchases(),
        bench = free || activeBench(),
        hand = foot.on && !mine.on;
      const landHint = hand ? "À la main" : "Débarque pour fabriquer à la main";
      const benchHint = bench ? "Établi" : "Approche-toi de l’établi";
      document.getElementById("shopTitle").textContent = free ? "Fabriquer · bêta" : "Fabriquer";
      document.getElementById("shopGold").parentElement.style.display = "none";
      shopBody.replaceChildren();
      const tabs = document.createElement("nav");
      tabs.className = "maptabs";
      tabs.setAttribute("aria-label", "Catégories de fabrication");
      for (const [key, name] of Object.entries(CRAFT_CATEGORIES)) {
        const button = shopBtn(
          name,
          true,
          () => {
            craftCategory = key;
            renderCraft();
            shopEl.querySelector(".card").scrollTop = 0;
            shopBody.querySelector(".maptabs .on").focus();
          },
          key === craftCategory ? "on" : "",
        );
        button.setAttribute("aria-pressed", String(key === craftCategory));
        tabs.append(button);
      }
      shopBody.append(tabs);
      const section = (title) => {
        const h = document.createElement("h3");
        h.textContent = title;
        shopBody.append(h);
      };
      const row = (...args) => shopBody.append(catalogRecipe(...args));
      const refresh = () => {
        saveGame();
        renderCraft();
      };
      if (craftCategory === "gear" && originNeedsRaft() && !partie.origin.paddle) {
        section("Le matin du naufrage");
        const ready = () =>
          originNeedsRaft() && !partie.origin.paddle && activeBench() && canPay(ORIGIN_PADDLE);
        row(
          "Pagaie du radeau",
          "Taille le manche et la pale à l’établi.",
          ORIGIN_PADDLE,
          ready(),
          () => {
            if (!ready()) return;
            payCraft(ORIGIN_PADDLE);
            partie.origin.paddle = true;
            refresh();
          },
          drawOriginPaddle,
          "Tailler",
        );
      }
      if (craftCategory === "build") {
        section("Constructions");
        for (const k of PL_ORDER) {
          if (plDone(k) && !STOCK[k]) continue;
          const D = PL_DEF[k],
            cost = D.cost(),
            why = plWhy(k);
          const card = isleRecipeRow(
            k,
            D.name,
            D.desc,
            STOCK[k]
              ? shopBtn("Poser", canPlaceFromCatalog(), () => plStart(k))
              : shopBtn("Fabriquer", !why && projCanPay(cost), () => plCraft(k)),
            STOCK[k] ? {} : cost,
            STOCK[k] ? (canPlaceFromCatalog() ? "Prêt à poser" : "Approche-toi d’une île pour poser") : why,
          );
          card.dataset.buildRecipe = k;
          if (!STOCK[k]) addCraftSources(card, cost);
          shopBody.append(card);
        }
        const L = workbench.lvl;
        if (L > 0 && L < 3)
          row(
            WORKBENCH_NAMES[L + 1],
            benchHint + " · " + (workbench.plans < L && !free ? "Plan du naufragé requis" : ETAB_GAIN[L]),
            WORKBENCH_COSTS[L],
            bench && (free || workbench.plans >= L) && canPay(WORKBENCH_COSTS[L]),
            etabBuild,
            catalogPicture("etabli"),
            "Améliorer",
          );
        if (
          L > 0 &&
          PLACE.etabli &&
          hand &&
          !fieldBenches[islands.indexOf(foot.is)] &&
          !nearCraftPoint(PLACE.etabli)
        )
          row(
            "Établi de terrain",
            "À installer sur cette île.",
            WORKBENCH_COSTS[0],
            canPay(WORKBENCH_COSTS[0]),
            buildFieldBench,
            catalogPicture("etabli"),
          );
        if (!STORE.built)
          row(
            "Coffre du camp",
            "À construire près du camp sur ton île.",
            { "r:bois": STORE_COST },
            (free || nearCraftPoint(STORE_POS)) && canPay({ "r:bois": STORE_COST }),
            () => {
              buildCampStore();
              refresh();
            },
            campStoreThumb,
          );
        const storeLevel = STORE_UP[STORE.lvl];
        if (STORE.built && storeLevel) {
          const [wood, iron, stone] = storeLevel,
            need = { "r:bois": wood, "r:fer": iron, "r:pierre": stone };
          row(
            "Coffre agrandi",
            "6 places de plus · près du coffre du camp.",
            need,
            (free || nearCraftPoint(STORE_POS)) && canPay(need),
            () => {
              storeUpgrade();
              renderCraft();
            },
            campStoreThumb,
            "Agrandir",
          );
        }
        const hut = HUT_LV[hutState.lvl + 1];
        if (hut)
          row(
            hut.name,
            "Améliore ton refuge · " + (!PLACE.tente ? "Tente requise" : "Approche-toi du refuge"),
            hut.cost,
            (free || (!!PLACE.tente && nearCraftPoint(HUT_POS))) && canPay(hut.cost),
            () => hutUpgrade(renderCraft),
            catalogPicture(hutState.lvl === 0 ? "cabane" : "maison"),
            "Améliorer",
          );
        const camp = CAMP_UP[partie.campLevel];
        if (camp) {
          const need = { "r:bois": camp.wood, "r:pierre": camp.stone };
          row(
            camp.name,
            "Améliore le repos · près du feu de camp.",
            need,
            (free || nearCraftPoint(CAMP)) && canPay(need),
            () => campUpgrade(renderCraft),
            campUpgradeThumb,
            "Construire",
          );
        }
        const pier = { "r:pierre": PIER_COST.p, "r:bois": PIER_COST.b };
        if (!PIER.strong)
          row(
            "Ponton renforcé",
            "Répare la coque pendant l’amarrage · près du port.",
            pier,
            (free || homeBase()) && canPay(pier),
            () => {
              payCraft(pier);
              PIER.strong = true;
              refresh();
            },
            pierThumb,
            "Construire",
          );
        return;
      }
      if (craftCategory === "fish") {
        section("Appâts");
        for (const [id, B] of Object.entries(BAITS)) {
          const simple = id === "r:appat1",
            ready = (free || (simple ? hand : bench)) && canCraft(id) && spaceFor(id, B.make);
          row(
            B.name + " ×" + B.make,
            { ...itemEffect(id), context: simple ? landHint : benchHint },
            B.need,
            ready,
            () => {
              craftBait(id);
              refresh();
            },
            id,
          );
        }
        section("Cannes à pêche");
        for (let i = 0; i < FISHING_RODS.length; i++) {
          const R = FISHING_RODS[i];
          if (R.rare && i !== partie.rodIdx) continue;
          if (i <= partie.rodIdx) {
            shopBody.append(
              shopRow(
                R.name,
                rodEffect(i),
                null,
                i === partie.rodIdx ? (partie.outfit.rod ? "Canne habituelle" : "Équipée") : "Remplacée",
                rodThumb(i),
              ),
            );
            continue;
          }
          row(
            R.name,
            {
              ...rodEffect(i),
              context:
                WORKBENCH_NAMES[R.et] +
                " · Pêche niveau " +
                R.lvl +
                (i > partie.rodIdx + 1 ? " · Canne précédente requise" : ""),
            },
            R.cost,
            free ||
              (bench &&
                i === partie.rodIdx + 1 &&
                partie.flevel >= R.lvl &&
                workbench.lvl >= R.et &&
                canPay(R.cost)),
            () => {
              payCraft(R.cost);
              partie.rodIdx = i;
              refresh();
            },
            rodThumb(i),
          );
        }
        return;
      }
      section("Outils de collecte");
      for (const [k, D] of Object.entries(TOOLS)) {
        const wear = toolWear[k],
          cap = toolCapacity(k),
          name = toolDisplayName(k);
        const icon = k === "pick" ? pickThumb(mine.pick) : "r:outil" + k;
        if (wear < 0) {
          row(
            name,
            benchHint,
            D.need,
            bench && canPay(D.need),
            () => {
              payCraft(D.need);
              toolWear[k] = cap;
              refresh();
            },
            icon,
          );
          continue;
        }
        const repair = Object.fromEntries(
          Object.entries(k === "pick" && mine.pick ? { "r:pierre": 2, "r:lingot": mine.pick } : D.need).map(
            ([id, n]) => [id, Math.ceil(n / 2)],
          ),
        );
        row(
          name,
          toolUsesText(wear) + " · " + benchHint,
          repair,
          bench && wear < cap && canPay(repair),
          () => {
            payCraft(repair);
            toolWear[k] = cap;
            refresh();
          },
          icon,
          "Réparer",
        );
      }
      if (toolUsable("shovel"))
        shopBody.append(
          shopRow(
            "Déracinement",
            "Active l’action puis touche un arbre ou un arbuste.",
            shopBtn(uprootMode ? "Désactiver" : "Activer", hand, () => {
              uprootMode = !uprootMode;
              shopEl.hidden = true;
              paused = false;
            }),
            "",
            "r:outilshovel",
          ),
        );
      for (let i = 1; i < PICKS.length; i++) {
        if (i <= mine.pick) continue;
        const P = PICKS[i],
          pr = P.price,
          need = { "r:pierre": pr.pi, "r:lingot": pr.li, ...(pr.ru ? { "r:rubis": pr.ru } : {}) };
        row(
          P.name,
          WORKBENCH_NAMES[i + 1] + " requis" + (mine.pick !== i - 1 ? " · pioche précédente requise" : ""),
          need,
          free ||
            (bench && workbench.lvl >= i + 1 && mine.pick === i - 1 && toolWear.pick >= 0 && canPay(need)),
          () => {
            payCraft(need);
            mine.pick = i;
            toolWear.pick = toolCapacity("pick");
            refresh();
          },
          pickThumb(i),
        );
      }
      section("Armes et munitions");
      if (partie.fieldGearOwned.has("deckBlade")) {
        const blade = FIELD_GEAR.deckBlade,
          repair = { "r:fer": 1, "r:bois": 1 };
        const ready = () =>
          partie.deckBladeWear < DECK_BLADE_CAPACITY &&
          (freePurchases() || (activeBench() && canPay(repair)));
        row(
          blade.name,
          deckBladeStatus() + " · " + benchHint,
          repair,
          ready(),
          () => {
            if (!ready()) return;
            payCraft(repair);
            partie.deckBladeWear = DECK_BLADE_CAPACITY;
            refresh();
          },
          fieldGearThumb(blade, "deckBlade"),
          "Réparer",
        );
      }
      for (const [id, A] of Object.entries(ARROWS)) {
        const ready = () =>
          (free || (id === "r:fleche" ? hand : bench)) && canPay(A.need) && spaceFor(id, A.batch);
        row(
          A.name + " ×" + A.batch,
          A.effect + " · " + (id === "r:fleche" ? landHint : benchHint),
          A.need,
          ready(),
          () => {
            if (!ready()) return;
            payCraft(A.need);
            addRes(id, A.batch);
            refresh();
          },
          id,
        );
      }
      const barrel = { "r:bois": 3, "r:poudre": 2 };
      row(
        "Baril explosif",
        "À larguer en mer · " + benchHint,
        barrel,
        bench && canPay(barrel) && spaceFor("r:baril", 1),
        () => {
          craftBarrel();
          refresh();
        },
        "r:baril",
      );
      for (const [id, item] of Object.entries(FIELD_GEAR)) {
        if (!item.cost || partie.fieldGearOwned.has(id)) continue;
        const ready = () =>
          free || (canPay(item.cost) && (item.bench ? bench && workbench.lvl >= item.bench : hand));
        row(
          item.name,
          {
            ...gearEffect(item, id),
            context: [
              gearEffect(item, id).context,
              item.bench ? WORKBENCH_NAMES[item.bench] + " requis" : landHint,
            ]
              .filter(Boolean)
              .join(" · "),
          },
          item.cost,
          ready(),
          () => {
            if (partie.fieldGearOwned.has(id) || !ready()) return;
            payCraft(item.cost);
            partie.fieldGearOwned.add(id);
            if (id === "deckBlade") partie.deckBladeWear = DECK_BLADE_CAPACITY;
            refresh();
          },
          fieldGearThumb(item, id),
        );
      }
      section("Accessoires");
      if (!resCount("r:rasoir"))
        row(
          "Lame de rasage",
          "Entretiens la barbe et les cheveux · " + benchHint,
          RAZOR_COST,
          bench && canPay(RAZOR_COST) && spaceFor("r:rasoir", 1),
          () => {
            if (craftRazor()) renderCraft();
          },
          "r:rasoir",
        );
      for (const id of ACC_ORDER) {
        const A = ACCESSORIES[id];
        if (!A.craft || partie.ownedAccessories[id] || id === "bouclier") continue;
        row(
          A.name,
          A.eff + " · " + (A.at === "forge" ? "Établi en pierre requis" : benchHint),
          A.craft,
          accCanCraft(id),
          () => accCraft(id, renderCraft),
          accThumb(id),
        );
      }
    }
    const workbench = { lvl: 0, plans: 0 },
      WORKBENCH_NAMES = ["Établi", "Établi en bois", "Établi en pierre", "Établi en fer"],
      WORKBENCH_COSTS = [
        { "r:bois": 10, "r:pierre": 5 },
        { "r:bois": 30, "r:pierre": 20, "r:fer": 4 },
        { "r:planche": 20, "r:pierre": 30, "r:fer": 10 },
      ],
      ETAB_GAIN = [
        "Appâts, armes, outils et bâtiments de l’île.",
        "Pioche de fer, canne en carbone, accessoires et puits.",
        "Pioche d’acier, équipement de niveau 3, phare et chantier naval.",
      ];
    function etabBuild() {
      const L = workbench.lvl;
      if (
        L < 1 ||
        L >= 3 ||
        !canPay(WORKBENCH_COSTS[L]) ||
        (!freePurchases() && (!activeBench() || workbench.plans < L))
      )
        return;
      payCraft(WORKBENCH_COSTS[L]);
      workbench.lvl++;
      const st = MARKET.stalls.find((q) => q.k === "atelier");
      victory(L ? "ÉTABLI AMÉLIORÉ" : "ÉTABLI FABRIQUÉ", WORKBENCH_NAMES[workbench.lvl]);
      buyFx();
      for (let i = 0; i < 18; i++)
        effects.push({
          x: st.x + (Math.random() - 0.5) * 30,
          y: st.y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 40,
          vy: -Math.random() * 40,
          life: 0.7,
          c: "200,170,120",
          r: 2.4,
        });
      saveGame();
    }
    // ===== Rien n'est posé d'avance (sauf coffre, feu, mine, comptoir). On fabrique, puis on pose où l'on veut, sur n'importe quelle île, et on peut déplacer. =====
    const PLACE = {},
      STOCK = {};
    const PL_ORDER = [
      "etabli",
      "tente",
      "four",
      "poule",
      "ruche",
      "sechoir",
      "scierie",
      "puits",
      "phare",
      "chantier",
    ];
    const PL_DEF = {
      etabli: {
        name: "Établi",
        et: 0,
        r: 34,
        cost: () => WORKBENCH_COSTS[0],
        desc: "Le cœur de ton camp : tout le reste se fabrique grâce à lui.",
      },
      tente: {
        name: "Tente",
        et: 0,
        r: 28,
        cost: () => ({ "r:bois": 8 }),
        desc: "Ton abri pour dormir la nuit. Elle s’agrandit ensuite en cabane.",
      },
      four: {
        name: "Four en pierre",
        et: 1,
        r: 26,
        cost: () => ({ "r:pierre": OVEN_COST.p, "r:bois": OVEN_COST.b }),
        desc: "Fonds les minerais pour fabriquer des lingots.",
      },
    };
    for (const k of bldActifs())
      PL_DEF[k] = {
        name: BLD_DEF[k].name,
        et: 1,
        r: 30,
        cost: () => BLD_DEF[k].cost,
        desc: BLD_DEF[k].desc,
        out: BLD_DEF[k].out,
      };
    function plInit() {
      for (const P of PROJ_DEF)
        PL_DEF[P.k] = {
          name: P.name,
          et: P.et,
          r: P.k === "chantier" ? 44 : P.k === "phare" ? 24 : 28,
          cost: () => P.cost,
          desc: P.desc,
          proj: P,
        };
    }
    function plDone(k) {
      return k === "etabli"
        ? workbench.lvl > 0
        : k === "tente"
          ? !!PLACE[k]
          : k === "four"
            ? oven.built
            : buildings[k]
              ? buildings[k].built
              : !!harborProjects[k];
    }
    function plWhy(k) {
      if (freePurchases()) return "";
      const D = PL_DEF[k];
      if (workbench.lvl < D.et) return WORKBENCH_NAMES[D.et] + " requis";
      if (D.proj && projNext() !== D.proj) return (projNext()?.name || "Projet précédent") + " requis";
      if (D.et && !activeBench()) return "Approche-toi de l’établi";
      if (!D.et && !foot.on) return "Débarque pour fabriquer à la main";
      return "";
    }
    function canPlaceFromCatalog() {
      return (
        !mine.on && (foot.on || islands.some((is) => Math.hypot(boat.x - is.x, boat.y - is.y) < is.r + 140))
      );
    }
    function plCraft(k) {
      const D = PL_DEF[k],
        cost = D.cost();
      if (plDone(k) || STOCK[k] || plWhy(k) || !projCanPay(cost)) return;
      payPurchase(cost);
      showGold();
      STOCK[k] = 1;
      saveGame();
      renderCraft();
    }

    function plStart(k) {
      if (wreckVisit.active && wreckVisit.scene !== WRECK_SCENE) leaveWreck();
      endTreePlanting();
      document.querySelectorAll(".overlay").forEach((e) => (e.hidden = true));
      shopEl.hidden = true;
      paused = false;
      touch = null;
      foot.goal = null;
      activePointers.clear();
      // la vue se cale sur l'île où l'on se trouve (l'île principale si l'on est à quai), puis se déplace à deux doigts ou en approchant le doigt d'un bord
      const is = foot.on ? foot.is : islands.find((q) => Math.hypot(boat.x - q.x, boat.y - q.y) < q.r + 140),
        c0 = is ? { x: is.x, y: is.y } : { x: boat.x, y: boat.y };
      placing = { k, x: 0, y: 0, why: "", cam: { x: c0.x, y: c0.y }, c0, held: false, sx: 0, sy: 0 };
      document.body.classList.add("placing");
      const Q = PLACE[k];
      if (Q && Math.hypot(Q.x - c0.x, Q.y - c0.y) < 400) plSet(Q.x, Q.y);
      else if (foot.on) plSet(foot.x, foot.y + 34);
      else plSet(c0.x, c0.y + 40);
      if (placing.why) {
        let best = null;
        for (let i = 0; i < 260 && !best; i++) {
          const a = i * 2.4,
            d = 14 + i * 1.1,
            x = placing.x + Math.cos(a) * d,
            y = placing.y + Math.sin(a) * d;
          if (!plValid(k, x, y)) best = [x, y];
        }
        if (best) plSet(best[0], best[1]);
      }
      plBarEl.style.display = "flex";
    }
    const activePointers = new Map();
    function plClampCam() {
      const C = placing.cam,
        c0 = placing.c0,
        d = Math.hypot(C.x - c0.x, C.y - c0.y);
      if (d > 520) {
        C.x = c0.x + ((C.x - c0.x) / d) * 520;
        C.y = c0.y + ((C.y - c0.y) / d) * 520;
      }
    }
    function plDown(e) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 1) {
        placing.sx = e.clientX;
        placing.sy = e.clientY;
        placing.held = true;
        plPoint(e);
      } else placing.held = false;
    }
    function plMove(e) {
      const q = activePointers.get(e.pointerId);
      if (!q) return;
      if (activePointers.size >= 2) {
        const z = zoomCur;
        placing.cam.x -= (e.clientX - q.x) / z / activePointers.size;
        placing.cam.y -= (e.clientY - q.y) / z / activePointers.size;
        plClampCam();
      } else {
        placing.sx = e.clientX;
        placing.sy = e.clientY;
        plPoint(e);
      }
      q.x = e.clientX;
      q.y = e.clientY;
    }
    function plUp(e) {
      activePointers.delete(e.pointerId);
      if (!activePointers.size && placing) placing.held = false;
    }
    function plEnd() {
      placing = null;
      activePointers.clear();
      plBarEl.style.display = "none";
      document.body.classList.remove("placing");
    }
    function plSet(x, y) {
      placing.x = Math.round(x / 4) * 4;
      placing.y = Math.round(y / 4) * 4;
      placing.why = plValid(placing.k, placing.x, placing.y);
      const D = PL_DEF[placing.k];
      document.getElementById("plTxt").textContent =
        D.name +
        " · " +
        (placing.why ||
          "Touche ou glisse pour choisir l’endroit. Deux doigts, ou le doigt près d’un bord, pour déplacer la vue.");
      document.getElementById("plOk").disabled = !!placing.why;
      document.getElementById("plOk").style.opacity = placing.why ? 0.45 : 1;
    }
    function plValid(k, x, y) {
      const D = PL_DEF[k],
        is = islands.find((q) => Math.hypot(x - q.x, y - q.y) < q.r * 1.3 && inIsland(q, x, y, 0.8));
      if (!is) return "Trop près de l’eau : choisis la terre ferme";
      if (is.home) {
        if (Math.hypot(x - CAMP.x, y - CAMP.y) < 52 + D.r * 0.5) return "Trop près du feu";
        if (Math.hypot(x - MINE.x, y - MINE.y) < 40 + D.r * 0.6) return "Trop près de la mine";
        if (Math.hypot(x - STORE_POS.x, y - STORE_POS.y) < 24 + D.r * 0.6) return "Trop près du coffre";
        const st = MARKET.stalls[0];
        if (Math.hypot(x - st.x, y - st.y) < 36 + D.r * 0.6) return "Trop près du comptoir";
      }
      for (const o in PLACE)
        if (o !== k && Math.hypot(x - PLACE[o].x, y - PLACE[o].y) < (D.r + PL_DEF[o].r) * 0.72)
          return "Trop près : " + PL_DEF[o].name.toLowerCase();
      if (is.trees)
        for (const tr of is.trees)
          if (!tr.cut && Math.hypot(x - tr.bx, y - tr.by) < D.r * 0.62 + 6)
            return "Des arbres gênent : défriche d’abord à la hache";
      if (is.crowns && !is.trees) {
        const h = is.size / 2;
        for (const c of is.crowns)
          if (
            Math.hypot(
              x - (is.x - h + (c[5] === undefined ? c[0] : c[5])),
              y - (is.y - h + (c[6] === undefined ? c[1] : c[6])),
            ) <
            D.r * 0.62 + 6
          )
            return "Des arbres gênent : défriche d’abord à la hache";
      }
      return "";
    }
    function plConfirm() {
      if (!placing || placing.why) return;
      const k = placing.k,
        first = !PLACE[k];
      PLACE[k] = { x: placing.x, y: placing.y };
      delete STOCK[k];
      plEnd();
      plApply(k, first);
      const Q = PLACE[k];
      popText(Q.x, Q.y - 26, PL_DEF[k].name + (first ? " posé !" : " déplacé"), "255,230,150");
      for (let i = 0; i < 16; i++)
        effects.push({
          x: Q.x + (Math.random() - 0.5) * 30,
          y: Q.y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 40,
          vy: -Math.random() * 40,
          life: 0.7,
          c: "200,170,120",
          r: 2.4,
        });
      if (audioCtx) {
        noise(0.25, 0.08, 500);
        tone(520, 0.12, "triangle", 0.05);
      }
      saveGame();
    }
    function plCancel() {
      if (!placing) return;
      const k = placing.k;
      plEnd();
      if (STOCK[k]) {
        toast.textContent = PL_DEF[k].name + " gardé de côté : retrouve le bouton Poser dans Fabriquer";
        toast.style.color = "#ffe9b0";
        biomeBannerT = 2.6;
      }
    }
    // applique la position (et, à la première pose, met la construction en service)
    function plApply(k, first) {
      const Q = PLACE[k];
      if (!Q) return;
      FOBk = "";
      if (k === "etabli") {
        const st = MARKET.stalls.find((q) => q.k === "atelier");
        st.x = Q.x;
        st.y = Q.y;
        if (first && !workbench.lvl) {
          workbench.lvl = 1;
          victory("ÉTABLI POSÉ", "Tout se fabrique maintenant de tes mains");
        }
      } else if (k === "four") {
        if (first) oven.built = true;
      } else if (buildings[k]) {
        if (first && !buildings[k].built) {
          buildings[k].built = true;
          buildings[k].acc = 0;
          if (k === "poule")
            victory("NOUVELLES RECETTES", "Tarte aux fruits et beignets de poisson, au feu de camp");
          if (k === "ruche") victory("RUCHE", "Le comptoir achète ton miel à bon prix");
        }
      } else if (PL_DEF[k].proj) {
        const o = PL_DEF[k].proj.pos();
        o.x = Q.x;
        o.y = Q.y;
        if (first && !harborProjects[k]) {
          harborProjects[k] = true;
          applyYard();
          updateVillage();
        }
      } else if (k === "tente" && first) victory("CAMP MONTÉ", "Tu peux dormir sous ta tente");
    }
    function placeSync() {
      for (const k in PLACE)
        if (PL_DEF[k]) plApply(k, false);
        else if (!REGLAGES.batiments.desactives.includes(k)) delete PLACE[k]; // un bâtiment retiré garde sa place
    }
    // ===== Arbres vus de côté sur toutes les îles (tronc + feuillage), pour donner du relief =====
    function stBend(v, j) {
      const q = Math.sin((3.1 + v * 1.7 + (j ? 9 : 0)) * 12.9898 + 78.233) * 43758.5453;
      return (q - Math.floor(q) - 0.5) * 20;
    }
    function stRnd(v, j, n) {
      const q = Math.sin((3.1 + v * 1.7 + (j ? 9 : 0)) * 12.9898 + n * 78.233) * 43758.5453;
      return q - Math.floor(q);
    }
    const ST_SPR=merCreateSpriteStore(24*1024*1024,256,(b,n)=>window.__merBoundedCache(b,n));
    window.__merTreeSpriteStats=()=>ST_SPR.stats();
    function stSpr(key, w, h, fn) {
      let c = ST_SPR.get(key);
      if (!c) {
        const K = Math.max(1.5, Math.min(displayDesktop()?2.5:2, devicePixelRatio || 1));
        c = document.createElement("canvas");
        c.width = Math.ceil(w * K);
        c.height = Math.ceil(h * K);
        const g = c.getContext("2d");
        g.setTransform(K, 0, 0, K, (w * K) / 2, (h * K) / 2);
        const o = ctx;
        ctx = g;
        try {
          fn();
        } finally {
          ctx = o;
        }
        c = spriteOutline(c, key.startsWith("stC") ? "#163a22" : "#3a2a1e", 1.1 * K);
        ST_SPR.put(key,c);
      }
      return c;
    }
    // Contour extérieur plus marqué autour des arbres (silhouette décalée tout autour, puis le dessin par-dessus).
    // Contour brun des icônes d'objets, comme les arbres. Seules les parties pleines sont entourées
    // (ni les ombres ni les halos) ; les objets lumineux gardent leur lueur sans contour.
    const GLOW_ICONS = new Set([
      "r:flechelue",
      "r:flechefeu",
      "r:flecheglace",
      "r:eclat",
      "r:spore",
      "r:fulgurite",
    ]);
    function uiIconOutline(cvs, r, id) {
      if (id && GLOW_ICONS.has(id)) return cvs;
      try {
        const w = cvs.width,
          h = cvs.height,
          g = cvs.getContext("2d"),
          src = g.getImageData(0, 0, w, h),
          m = document.createElement("canvas");
        m.width = w;
        m.height = h;
        const mg = m.getContext("2d"),
          mask = mg.createImageData(w, h),
          a = src.data,
          d = mask.data;
        for (let i = 0; i < a.length; i += 4)
          if (a[i + 3] > 150) {
            d[i] = 0x3a;
            d[i + 1] = 0x2a;
            d[i + 2] = 0x1e;
            d[i + 3] = 255;
          }
        mg.putImageData(mask, 0, 0);
        const keep = document.createElement("canvas");
        keep.width = w;
        keep.height = h;
        keep.getContext("2d").putImageData(src, 0, 0);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, w, h);
        for (let i = 0; i < 12; i++) {
          const t = (i / 12) * Math.PI * 2;
          g.drawImage(m, Math.cos(t) * r, Math.sin(t) * r);
        }
        g.drawImage(keep, 0, 0);
        g.restore();
      } catch (e) {
        softErr(e);
      }
      return cvs;
    }
    function spriteOutline(src, color, r) {
      const c = document.createElement("canvas");
      c.width = src.width;
      c.height = src.height;
      const g = c.getContext("2d");
      const m = document.createElement("canvas");
      m.width = src.width;
      m.height = src.height;
      const mg = m.getContext("2d");
      mg.drawImage(src, 0, 0);
      mg.globalCompositeOperation = "source-in";
      mg.fillStyle = color;
      mg.fillRect(0, 0, m.width, m.height);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        g.drawImage(m, Math.cos(a) * r, Math.sin(a) * r);
      }
      g.drawImage(src, 0, 0);
      return c;
    }
    function stTrunk(v, j) {
      return stSpr("stT|" + v + "|" + j, 44, 64, () => {
        const g = ctx,
          OL = "#76583b",
          H = j ? 50 : 40,
          bx = stBend(v, j);
        g.translate(0, 26);
        g.lineJoin = "round";
        g.lineCap = "round";
        const tp = () => {
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(bx * 0.08, -H * 0.55, bx, -H);
        };
        tp();
        g.strokeStyle = OL;
        g.lineWidth = 6.6;
        g.stroke();
        tp();
        const bark=g.createLinearGradient(-4,0,4,0);bark.addColorStop(0,"#d1a16c");bark.addColorStop(.45,j?"#92704a":"#b58a57");bark.addColorStop(1,"#60432e");g.strokeStyle=bark;
        g.lineWidth = 5.4;
        g.stroke();
        g.strokeStyle = "rgba(255,235,200,.28)";
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(-1.4, -2);
        g.quadraticCurveTo(bx * 0.08 - 1.4, -H * 0.55, bx - 1.4, -H + 2);
        g.stroke();
        for (let k = 1; k < 8; k++) {
          const u = k / 8,
            px = 2 * u * (1 - u) * bx * 0.08 + u * u * bx,
            py = -H * u;
          g.strokeStyle = "rgba(60,36,14,.5)";
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(px - 2.6, py + 0.4);
          g.lineTo(px + 2.6, py - 0.6);
          g.stroke();
        }
        g.fillStyle = j ? "#7a5a3a" : "#a47848";
        g.strokeStyle = OL;
        g.lineWidth = 1.1;
        g.beginPath();
        g.ellipse(0, 0, 5, 2.2, 0, 0, 7);
        g.fill();
        g.stroke();
      });
    }
    // Tronc des arbres anciens : écorce plus sombre et noueuse, mousse et liane enroulée (mis en cache)
    function stTrunkAncien(v, j) {
      return stSpr("stTA|" + v + "|" + j, 44, 64, () => {
        const g = ctx,
          H = j ? 50 : 40,
          bx = stBend(v, j);
        g.drawImage(stTrunk(v, j), -22, -32, 44, 64);
        // écorce assombrie (seulement sur le tronc déjà dessiné)
        g.save();
        g.globalCompositeOperation = "source-atop";
        g.fillStyle = "rgba(40,24,14,.38)";
        g.fillRect(-22, -32, 44, 64);
        g.restore();
        g.translate(0, 26);
        const P = (u) => [2 * u * (1 - u) * bx * 0.08 + u * u * bx, -H * u];
        // nœuds
        for (const u of [0.28, 0.6]) {
          const [x, y] = P(u);
          g.fillStyle = "#3a2618";
          g.beginPath();
          g.ellipse(x + 0.6, y, 1.6, 2.4, 0, 0, 7);
          g.fill();
          g.strokeStyle = "rgba(190,150,110,.5)";
          g.lineWidth = 0.6;
          g.beginPath();
          g.ellipse(x + 0.4, y - 0.3, 2.3, 3.1, 0, Math.PI * 0.9, Math.PI * 1.9);
          g.stroke();
        }
        // mousse au pied et sur le côté
        g.fillStyle = "#5f8f3a";
        for (const [u, dx, rx] of [
          [0.04, -1.5, 4.2],
          [0.14, -2.2, 2.4],
          [0.45, -2.4, 1.8],
        ]) {
          const [x, y] = P(u);
          g.beginPath();
          g.ellipse(x + dx, y, rx, 1.6, 0, 0, 7);
          g.fill();
        }
        // liane enroulée autour du tronc, avec quelques feuilles
        g.strokeStyle = "#3f6e2c";
        g.lineWidth = 1;
        g.beginPath();
        for (let k = 0; k <= 24; k++) {
          const u = k / 24,
            [x, y] = P(u * 0.85),
            dx = Math.sin(u * Math.PI * 5) * 3.2;
          if (!k) g.moveTo(x + dx, y);
          else g.lineTo(x + dx, y);
        }
        g.stroke();
        g.fillStyle = "#5a9a3e";
        for (const u of [0.18, 0.38, 0.58, 0.76]) {
          const [x, y] = P(u * 0.85),
            dx = Math.sin(u * Math.PI * 5) * 3.2;
          g.beginPath();
          g.ellipse(x + dx + 1.4, y - 0.6, 1.6, 0.8, -0.5, 0, 7);
          g.fill();
        }
      });
    }
    // Feuillage des arbres anciens : le feuillage normal, assombri en vert profond (mis en cache) ;
    // 2.6.247 : vert sombre au lieu du cuivre, qui tranchait trop
    const ST_GOLD = {};
    function stCanopyGold(v, j, autumn) {
      const key = v + "|" + j + "|" + Number(autumn);
      let c = ST_GOLD[key];
      if (!c) {
        const src = stCanopy(v, j, autumn);
        c = document.createElement("canvas");
        c.width = src.width;
        c.height = src.height;
        const g = c.getContext("2d");
        g.drawImage(src, 0, 0);
        g.globalCompositeOperation = "source-atop";
        g.fillStyle = "rgba(18,62,36,0.42)";
        g.fillRect(0, 0, c.width, c.height);
        ST_GOLD[key] = c;
      }
      return c;
    }
    function stCanopy(v,j,autumn){return stSpr("stC33|"+v+"|"+j+"|"+Number(autumn),84,68,()=>{const g=ctx;const species=Math.floor(stRnd(v,j,301)*3);const branches=species===0?5:species===1?8:11;for(let i=0;i<branches;i++){const a=-Math.PI+(i/(branches-1))*Math.PI+(stRnd(v,j,i+81)-.5)*.24;const form=stRnd(v,j,201);const L=(j?34:29)*(.73+form*.32+stRnd(v,j,i+9)*.18)*(species===0?.78:.91);g.save();g.rotate(a);const tip=L;const bend=5+stRnd(v,j,i+92)*10;const grad=g.createLinearGradient(0,-8,0,9);grad.addColorStop(0,autumn?"#d5a35b":"#a5cf69");grad.addColorStop(.45,autumn?"#a77b42":form<.33?"#397c50":form<.66?"#478f49":"#658f3d");grad.addColorStop(1,autumn?"#68502d":"#205735");g.fillStyle=grad;if(species===0){g.beginPath();g.moveTo(0,0);g.bezierCurveTo(L*.22,-8,L*.78,-9,L,bend);g.bezierCurveTo(L*.78,10,L*.63,8,L*.57,6);g.lineTo(L*.54,3);g.lineTo(L*.49,7);g.bezierCurveTo(L*.25,9,L*.12,5,0,0);g.fill();g.strokeStyle="#a9c577";g.lineWidth=.65;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.55,-2,L,bend);g.stroke();g.restore();continue;}const leaflets=species===0?3:species===1?7:10;for(let k=1;k<=leaflets;k++){const u=k/(leaflets+1),x=L*u,y=bend*u*u,w=(species===0?12:species===1?7:4)*Math.sin(Math.PI*u)+1;for(const side of [-1,1]){g.beginPath();g.moveTo(x-3,y);g.quadraticCurveTo(x-1,y+side*w,x+L*.19,y+side*w*.65);g.quadraticCurveTo(x+2,y+side*2,x+1,y);g.fill();}}g.strokeStyle=autumn?"#e1ba76":"#9ebd67";g.lineWidth=.85;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.55,0,tip,bend);g.stroke();g.restore();}if(Math.floor(stRnd(v,j,301)*3)===0){g.save();g.translate(3,8);for(let q=0;q<6;q++){g.strokeStyle=q%2?"#e6c650":"#b9b74a";g.lineWidth=3;g.lineCap="round";g.beginPath();g.moveTo((q%3)*3-3,Math.floor(q/3)*4);g.quadraticCurveTo((q%3)*3-1,8+Math.floor(q/3)*3,(q%3)*3+3,5+Math.floor(q/3)*3);g.stroke();}g.restore();}g.fillStyle=autumn?"#b89451":"#709e49";g.beginPath();g.ellipse(0,0,5,4,0,0,Math.PI*2);g.fill();});}
    // ===== Autres espèces de l'île principale (2.6.248), dans le style des cocotiers =====
    // Dessinées en coordonnées locales (pied en 0,0, échelle du cocotier) : mêmes feuilles, même tronc, mêmes couleurs.
    const ESP_OLT = "#4a3524",
      ESP_OLV = "rgba(10,44,22,.52)",
      ESP_C = ["#2c8a3e", "#41a44a", "#237236"];
    function espFeuille(g, a, L, col, kk = 0.45, dy = 0.34) {
      const cx = Math.cos(a),
        sy = Math.sin(a),
        tx = cx * L,
        ty = sy * L * kk + L * dy;
      const leafLight=g.createLinearGradient(0,0,tx,ty);leafLight.addColorStop(0,"#245333");leafLight.addColorStop(.55,col);leafLight.addColorStop(1,"#a4bf73");g.fillStyle=leafLight;
      g.strokeStyle = "rgba(10,44,22,.35)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(cx * L * 0.55, sy * L * 0.8 - 7, tx, ty);
      g.quadraticCurveTo(cx * L * 0.5, sy * L * 0.45 + 5, 0, 0);
      g.fill();
      g.stroke();
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(cx * L * 0.52, sy * L * 0.62 - 2, tx * 0.94, ty * 0.94);
      g.stroke();
    }
    function espTronc(g, path, w, col) {
      g.lineCap = "round";
      g.lineJoin = "round";
      path();
      g.strokeStyle = ESP_OLT;
      g.lineWidth = w + 2;
      g.stroke();
      path();
      g.strokeStyle = col;
      g.lineWidth = w;
      g.stroke();
    }
    function espFleurs(g, ph) {
      if (season() !== 0) return;
      const fc = ["#ff9fc8", "#ffffff", "#ffe066"];
      for (let q = 0; q < 4; q++) {
        const a = ph * 3 + q * 1.7;
        g.fillStyle = fc[q % 3];
        g.beginPath();
        g.arc(Math.cos(a) * 14, Math.sin(a) * 7 - 3, 1.7, 0, 7);
        g.fill();
      }
    }
    // dessine le tronc puis place l'origine à la cime ; renvoie la fonction qui dessine la couronne
    function dessinerEspece(g, tr, sw, fade, ph) {
      if (tr.esp === "penche") {
        const H = 36,
          bx = 30;
        g.scale(tr.dir || 1, 1);
        espTronc(
          g,
          () => {
            g.beginPath();
            g.moveTo(0, 0);
            g.bezierCurveTo(4, -10, 14, -26, bx, -H);
          },
          5.4,
          "#a47848",
        );
        g.strokeStyle = "rgba(60,36,14,.5)";
        g.lineWidth = 1;
        for (let q = 1; q < 8; q++) {
          const u = q / 8,
            px = 3 * u * (1 - u) ** 2 * 4 + 3 * u * u * (1 - u) * 14 + u ** 3 * bx,
            py = 3 * u * (1 - u) ** 2 * -10 + 3 * u * u * (1 - u) * -26 + u ** 3 * -H;
          g.beginPath();
          g.moveTo(px - 2.2, py - 1.4);
          g.lineTo(px + 2.2, py + 1.4);
          g.stroke();
        }
        g.translate(bx, -H);
        g.rotate(0.12 + sw);
        g.globalAlpha *= fade;
        for (let i = 0; i < 8; i++)
          espFeuille(
            g,
            -Math.PI * 1.14 + (i / 7) * Math.PI * 1.28,
            27 * (0.85 + (i % 3) * 0.1),
            ESP_C[i % 3],
          );
        g.fillStyle = ESP_C[1];
        g.strokeStyle = ESP_OLV;
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(0, -3, 6.5, 5, 0, 0, 7);
        g.fill();
        g.stroke();
        g.lineWidth = 0.8;
        g.strokeStyle = ESP_OLT;
        [
          [-3.2, 3, "#7a4a24"],
          [3, 3.6, "#f2c230"],
          [0, 6.2, "#7a4a24"],
        ].forEach(([x, y, c]) => {
          g.fillStyle = c;
          g.beginPath();
          g.arc(x, y, 2.9, 0, 7);
          g.fill();
          g.stroke();
        });
        espFleurs(g, ph);
        return;
      }
      if (tr.esp === "eventail") {
        const H = 34;
        espTronc(
          g,
          () => {
            g.beginPath();
            g.moveTo(0, 0);
            g.quadraticCurveTo(1, -H * 0.55, 2, -H);
          },
          6.2,
          "#9a8058",
        );
        g.strokeStyle = "rgba(60,36,14,.5)";
        g.lineWidth = 1;
        for (let q = 1; q < 8; q++) {
          const py = (-H * q) / 8;
          g.beginPath();
          g.moveTo(-3, py + 1);
          g.lineTo(3, py - 1);
          g.stroke();
        }
        g.translate(2, -H);
        g.rotate(sw);
        g.globalAlpha *= fade;
        for (let i = 0; i < 13; i++)
          espFeuille(
            g,
            -Math.PI - 0.15 + (i / 12) * (Math.PI + 0.3),
            19 + (i % 2) * 2,
            ESP_C[i % 3],
            0.85,
            0.05,
          );
        g.fillStyle = ESP_C[1];
        g.strokeStyle = ESP_OLV;
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(0, -2, 5, 4, 0, 0, 7);
        g.fill();
        g.stroke();
        espFleurs(g, ph);
        return;
      }
      // bananier : pseudo-tronc vert-brun, larges feuilles déchirées, régime de bananes
      g.fillStyle = "#6f7a3a";
      g.strokeStyle = ESP_OLT;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-4.5, 0);
      g.lineTo(-3.2, -32);
      g.lineTo(3.2, -32);
      g.lineTo(4.5, 0);
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = "rgba(40,50,20,.5)";
      g.lineWidth = 0.8;
      for (const d of [-1.5, 1.5]) {
        g.beginPath();
        g.moveTo(d, -2);
        g.lineTo(d * 0.8, -30);
        g.stroke();
      }
      g.translate(0, -32);
      g.rotate(sw);
      g.globalAlpha *= fade;
      for (const [a, L] of [
        [-2.6, 30],
        [-2.0, 34],
        [-1.2, 30],
        [-0.5, 32],
        [-1.6, 26],
      ]) {
        g.save();
        g.rotate(a);
        g.fillStyle = "#4fa848";
        g.strokeStyle = ESP_OLV;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(L * 0.5, -8, L, -2);
        g.quadraticCurveTo(L * 0.55, 7, 0, 0);
        g.fill();
        g.stroke();
        g.strokeStyle = "#2f7a34";
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(L * 0.5, -1.5, L, -2);
        g.stroke();
        g.strokeStyle = "rgba(10,44,22,.6)";
        g.lineWidth = 0.6;
        for (let k = 1; k < 6; k++) {
          const u = k / 6;
          g.beginPath();
          g.moveTo(L * u, -1 - u * 1.2);
          g.lineTo(L * u + 3, -6 + u * 2);
          g.stroke();
        }
        g.restore();
      }
      if (treeGrow(tr) > 0.35) {
        g.fillStyle = treeGrow(tr) >= 1 ? "#e3c24a" : "#9cbf4a";
        g.strokeStyle = ESP_OLT;
        g.lineWidth = 0.8;
        for (let i = 0; i < 6; i++) {
          g.beginPath();
          g.ellipse(5 + (i % 2) * 3, 8 + i * 2.2, 3.2, 1.4, 0.5, 0, 7);
          g.fill();
          g.stroke();
        }
        g.fillStyle = "#7a2a3a";
        g.beginPath();
        g.ellipse(7, 22, 2.2, 3.4, 0, 0, 7);
        g.fill();
        g.stroke();
      }
    }
    // A4.2: native side-view tree details; the same footprint and existing growth/harvest state.
    function merA4TreeTrunk(v,j,ancient,home){
      const base=ancient?stTrunkAncien(v,j):stTrunk(v,j);
      if(!home)return base;
      return stSpr("stTA4|"+v+"|"+j+"|"+Number(ancient),44,64,()=>{
        const g=ctx,H=j?50:40,bx=stBend(v,j);g.save();try{
          g.translate(0,26);g.lineJoin=g.lineCap="round";
          // Root silhouettes hug the existing foot and never create a new obstacle.
          for(const side of [-1,1]){
            const bark=g.createLinearGradient(0,-7,side*8,2);bark.addColorStop(0,ancient?"#6e5639":"#a77b4d");bark.addColorStop(1,"#63472f");
            g.fillStyle=bark;g.beginPath();g.moveTo(side*1.5,-8);g.quadraticCurveTo(side*3,-1,side*9,2);g.quadraticCurveTo(side*6,3,side*2,1);g.closePath();g.fill();
          }
          g.drawImage(base,-22,-58,44,64);
          g.strokeStyle="rgba(235,208,161,.45)";g.lineWidth=.6;
          for(let k=1;k<7;k++){const u=k/7,px=2*u*(1-u)*bx*.08+u*u*bx,py=-H*u;g.beginPath();g.moveTo(px-1.6,py+1);g.quadraticCurveTo(px-.9,py+2.6,px+1.9,py+.5);g.stroke();}
        }finally{g.restore();}
      });
    }
    function merA4TreeCanopy(v,j,autumn,ancient,home){
      const base=ancient?stCanopyGold(v,j,autumn):stCanopy(v,j,autumn);
      if(!home)return base;
      return stSpr("stCA4|"+v+"|"+j+"|"+Number(autumn)+"|"+Number(ancient),84,68,()=>{
        const g=ctx;g.drawImage(base,-42,-34,84,68);
        const species=Math.floor(stRnd(v,j,301)*3),count=species===0?5:species===1?8:11;
        for(let i=0;i<count;i++){
          const a=-Math.PI+i/(count-1)*Math.PI+(stRnd(v,j,i+81)-.5)*.24;
          const L=(j?34:29)*(.73+stRnd(v,j,201)*.32+stRnd(v,j,i+9)*.18)*(species===0?.78:.91);
          const bend=5+stRnd(v,j,i+92)*10;g.save();try{
            g.rotate(a);
            // Broad curved fronds and finely tapered leaflet accents, baked once.
            const tint=g.createLinearGradient(0,-7,0,9);
            tint.addColorStop(0,autumn?"#dcb578":ancient?"#789c54":"#bad982");
            tint.addColorStop(.55,autumn?"#ad854e":ancient?"#477944":"#579d59");
            tint.addColorStop(1,autumn?"#776039":"#2d6542");
            g.fillStyle=tint;
            if(species===0){
              g.beginPath();g.moveTo(1,0);g.bezierCurveTo(L*.24,-7,L*.72,-8,L,bend);g.bezierCurveTo(L*.74,5,L*.37,7,1,0);g.fill();
              g.strokeStyle=autumn?"#ead2a1":"#bfd591";g.lineWidth=.5;
              for(let k=2;k<6;k++){const u=k/7,x=L*u,y=bend*u*u;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2,y-2,x+4,y-4);g.stroke();}
            }else{
              for(let k=1;k<=7;k++){const u=k/8,x=L*u,y=bend*u*u,w=(species===1?6.6:4.7)*Math.sin(Math.PI*u)+.7;
                for(const side of [-1,1]){g.beginPath();g.moveTo(x-1,y);g.quadraticCurveTo(x+2,y+side*w*.7,x+L*.14,y+side*w);g.quadraticCurveTo(x+2,y+side*1.4,x-1,y);g.fill();}
              }
            }
            g.strokeStyle=autumn?"#dec18b":ancient?"#91b369":"#b3d185";g.lineWidth=.65;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.55,-.4,L,bend);g.stroke();
          }finally{g.restore();}
        }
      });
    }
    function merA4TreeWind(sw,ph,home){
      return home&&!ecoMode?sw+Math.sin(gameTime*.83+ph*.6)*.012:sw;
    }
    // Same cached parts as the production renderer, without changing tree state.
    window.__merHomeTreePreview=(v,j,ancient,enhanced,home=true)=>{
      const cv=document.createElement("canvas");cv.width=480;cv.height=440;const g=cv.getContext("2d");
      const k=3.5,H=j?50:40,bx=stBend(v,j);
      g.translate(240,360);g.scale(k,k);
      g.drawImage(merA4TreeTrunk(v,j,ancient,home&&enhanced),-22,-58,44,64);
      g.translate(bx,-H);g.drawImage(merA4TreeCanopy(v,j,false,ancient,home&&enhanced),-42,-34,84,68);
      return cv;
    };
    // A4.2b: transparent padding and a single, depth-sorted crown; world coordinates unchanged.
    function merA4bSprite(key,w,h,draw,outline){
      const cached=ST_SPR.get(key);if(cached)return cached;
      const K=Math.max(1.5,Math.min(displayDesktop()?2.5:2,devicePixelRatio||1)),{cv,g}=merCreateSurface(w,h,K);
      g.setTransform(K,0,0,K,cv.width/2,cv.height/2);draw(g);
      return ST_SPR.put(key,outline?spriteOutline(cv,outline,.65*K):cv);
    }
    function merA4bTrunk(v,j,ancient){
      return merA4bSprite("homeTreeTrunkA4b|"+v+"|"+j+"|"+Number(ancient),60,80,g=>{
        const base=ancient?stTrunkAncien(v,j):stTrunk(v,j),H=j?50:40,bx=stBend(v,j);
        g.translate(0,26);g.lineJoin=g.lineCap="round";
        for(const side of [-1,1]){
          const bark=g.createLinearGradient(0,-7,side*10,3);bark.addColorStop(0,ancient?"#746044":"#ad8456");bark.addColorStop(1,"#68503a");
          g.fillStyle=bark;g.strokeStyle="#604731";g.lineWidth=.55;
          g.beginPath();g.moveTo(side*1.5,-8);g.quadraticCurveTo(side*3,-1,side*10,3);g.quadraticCurveTo(side*6,4,side*1,1);g.closePath();g.fill();g.stroke();
        }
        // Already outlined native trunk: never outline the composite again.
        g.drawImage(base,-22,-58,44,64);
        g.strokeStyle="rgba(235,208,161,.36)";g.lineWidth=.5;
        for(let k=1;k<7;k++){const u=k/7,px=2*u*(1-u)*bx*.08+u*u*bx,py=-H*u;g.beginPath();g.moveTo(px-1.6,py+1);g.quadraticCurveTo(px-.9,py+2.6,px+1.9,py+.5);g.stroke();}
      });
    }
    // Folded, tapered frond geometry; identical anchor and outer extent budget.
    // Preview only, independent of the live tree cache keys.
    function merFoldedFrond(g,L,bend,wide,species,mid,dark,light,strength){
      const curve=u=>bend*u*u-(3.5*strength)*Math.sin(Math.PI*u);
      const width=u=>wide*Math.pow(Math.sin(Math.PI*u),.8);
      const edge=(u,side)=>[L*u,curve(u)+side*width(u)];
      function ribbon(side){
        g.beginPath();g.moveTo(0,0);
        for(let i=1;i<=16;i++)g.lineTo(...edge(i/16,side));
        for(let i=16;i>=0;i--)g.lineTo(L*i/16,curve(i/16));g.closePath();
        g.fillStyle=merConceptCore.gradient(g,0,-wide,L*.5,wide,side<0?light:mid,1.08,.48,.68);g.fill();
      }
      if(species===0){
        ribbon(-1);ribbon(1);
        for(let i=1;i<8;i++){const u=i/9,x=L*u,y=curve(u),tip=Math.min(.98,u+.11);for(const side of [-1,1]){
          const [tx,ty]=edge(tip,side);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(tx-x)*.6,y+(ty-y)*.35,tx,ty);g.strokeStyle=side<0?"rgba(232,239,178,.32)":"rgba(32,77,43,.38)";g.lineWidth=.35;g.stroke();
        }}
      }else{
        for(let k=1;k<=10;k++){const u=k/11,x=L*u,y=curve(u),tip=Math.min(1,u+.17),tx=L*tip,w=width(u);
          for(const side of [-1,1]){
            const ty=curve(tip)+side*w*(side<0?.85:.78);
            g.fillStyle=merConceptCore.gradient(g,x,y,tx,ty,side<0?light:mid,.78,.45,1.06);
            g.beginPath();g.moveTo(x-.6,y);g.quadraticCurveTo(x+2.6,y+side*w*.7,tx,ty);g.quadraticCurveTo(x+2,y+side*1.1,x-.6,y);g.fill();
          }
        }
        g.fillStyle=mid;g.beginPath();g.moveTo(L*.81,curve(.81));g.quadraticCurveTo(L*.93,curve(.91)-1.4,L,bend);g.quadraticCurveTo(L*.94,curve(.94)+1.2,L*.81,curve(.81));g.fill();
      }
      g.strokeStyle=dark;g.lineWidth=.95;g.lineCap="round";g.beginPath();g.moveTo(0,0);for(let i=1;i<=20;i++)g.lineTo(L*i/20,curve(i/20));g.stroke();
      g.strokeStyle=light;g.lineWidth=.43;g.stroke();
    }
    function merA4bCanopy(v,j,autumn,ancient,previewFinish=0){
      return merA4bSprite("homeTreeCanopyA4b|"+v+"|"+j+"|"+Number(autumn)+"|"+Number(ancient)+(previewFinish?"|folded":"") ,112,104,g=>{
        const species=Math.floor(stRnd(v,j,301)*3),count=species===0?6:species===1?8:9;
        // The three depth bands are painted back to front, not layered over an older crown.
        const palette=autumn?[["#ad864d","#785a3b","#d3ae72"],["#c69c61","#876340","#ead19a"],["#d2ad71","#a17a4b","#efd8a4"]]:ancient?[["#467647","#254d34","#719757"],["#53894d","#315b37","#94b566"],["#77a65d","#437342","#b7cf87"]]:[["#51814a","#2b5b39","#82a960"],["#64994f","#397b46","#adcb77"],["#8fb86b","#518c4d","#c8dc94"]];
        for(let depth=0;depth<3;depth++){
          const n=depth===0?count:depth===1?4:3;
          for(let i=0;i<n;i++){
            const t=n===1?.5:i/(n-1),a=depth===0?-Math.PI+t*Math.PI:depth===1?(-2.87+t*2.85):(-.48+t*3.82);
            const L=(j?34:29)*(.84+stRnd(v,j,201)*.23+stRnd(v,j,i+depth*23+9)*.13)*(depth===0?1:depth===1?.91:.68)*(species===0?.85:1);
            const bend=4+stRnd(v,j,i+depth*31+92)*7,wide=species===0?6.7:species===1?5.7:4.7;
            const [mid,dark,light]=palette[depth];
            g.save();g.rotate(a+(stRnd(v,j,i+depth*17+81)-.5)*.19);
            const grad=g.createLinearGradient(0,-wide,0,wide+6);grad.addColorStop(0,light);grad.addColorStop(.52,mid);grad.addColorStop(1,dark);g.fillStyle=grad;
            if(previewFinish){merFoldedFrond(g,L,bend,wide,species,mid,dark,light,1);g.restore();continue;}
            if(species===0){
              g.beginPath();g.moveTo(0,0);g.bezierCurveTo(L*.22,-wide,L*.68,-wide,L,bend);g.bezierCurveTo(L*.75,bend*.56+wide,L*.3,wide,0,0);g.fill();
            }else{
              // Leaflets follow one central arc and shrink continuously towards its pointed tip.
              for(let k=1;k<=8;k++){
                const u=k/9,x=L*u,y=bend*u*u,w=wide*Math.pow(Math.sin(Math.PI*u),.85),tip=Math.min(L,L*(u+.19));
                for(const side of [-1,1]){
                  g.beginPath();g.moveTo(x-1,y);g.quadraticCurveTo(x+2,y+side*w*.8,tip,bend*(tip/L)**2+side*w*.74);g.quadraticCurveTo(x+2,y+side*1.4,x-1,y);g.fill();
                }
              }
              g.beginPath();g.moveTo(L*.77,bend*.59);g.quadraticCurveTo(L*.9,bend*.67,L,bend);g.quadraticCurveTo(L*.9,bend*1.02,L*.77,bend*.59);g.fill();
            }
            g.strokeStyle=light;g.lineWidth=.48;g.lineCap="round";g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.52,0,L*.97,bend*.96);g.stroke();
            g.restore();
          }
        }
        const heart=g.createRadialGradient(-1,-1,.3,0,0,6);heart.addColorStop(0,palette[2][2]);heart.addColorStop(1,palette[1][1]);g.fillStyle=heart;
        g.beginPath();g.ellipse(0,0,5.5,4.2,0,0,Math.PI*2);g.fill();
      },autumn?"#65523b":"#294b35");
    }
    function merA4bDrawTrunk(g,v,j,ancient,home){
      if(home)g.drawImage(merA4bTrunk(v,j,ancient),-30,-66,60,80);
      else g.drawImage(merA4TreeTrunk(v,j,ancient,false),-22,-58,44,64);
    }
    function merA4bDrawCanopy(g,v,j,autumn,ancient,home){
      if(home)g.drawImage(merA4bCanopy(v,j,autumn,ancient),-56,-52,112,104);
      else g.drawImage(merA4TreeCanopy(v,j,autumn,ancient,false),-42,-34,84,68);
    }
    window.__merHomeTreePreviewA4b=(v,j,ancient,enhanced,home=true,previewFinish=0)=>{
      if(!enhanced||!home)return window.__merHomeTreePreview(v,j,ancient,true,home);
      const cv=document.createElement("canvas");cv.width=480;cv.height=440;const g=cv.getContext("2d");
      // Same scale and anchor as 3.0.5; only the internal sprite surface changes.
      g.translate(240,360);g.scale(3.5,3.5);merA4bDrawTrunk(g,v,j,ancient,true);
      g.translate(stBend(v,j),-(j?50:40));if(previewFinish)g.drawImage(merA4bCanopy(v,j,false,ancient,1),-56,-52,112,104);else merA4bDrawCanopy(g,v,j,false,ancient,true);return cv;
    };
    if(new URLSearchParams(location.search).get("test")==="1")window.__merA4bTreeBounds=()=>{
      function inspect(cv){const {width:w,height:h}=cv,a=cv.getContext("2d").getImageData(0,0,w,h).data;let minX=w,minY=h,maxX=-1,maxY=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(a[(y*w+x)*4+3]>0){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}}return {w,h,minX,minY,maxX,maxY,margin:Math.min(minX,minY,w-1-maxX,h-1-maxY),nonempty:maxX>=0};}
      const out=[];
      for(let v=0;v<4;v++)for(let j=0;j<2;j++)for(const ancient of [false,true])for(const autumn of [false,true]){
        out.push({v,j,ancient,autumn,trunk:inspect(merA4bTrunk(v,j,ancient)),canopy:inspect(merA4bCanopy(v,j,autumn,ancient))});
      }return out;
    };
    if(new URLSearchParams(location.search).get("test")==="1")window.__merFoldedTreeBounds=()=>{const out=[];for(let v=0;v<4;v++)for(let j=0;j<2;j++)for(const ancient of [false,true])for(const autumn of [false,true]){const cv=merA4bCanopy(v,j,autumn,ancient,1),b=merConceptCore.bounds(cv.getContext("2d"),cv.width,cv.height);out.push({v,j,ancient,autumn,b});}return out;};
    function drawSideTree(tr, X, Y, fade = 1) {
      if (tr.uprooted) return;
      const j = tr.j ? 1 : 0,
        v = tr.v || 0,
        s = tr.s0 * (j ? 1.1 : 1);
      if (!treeAlive(tr)) {
        // souche, et arbre qui bascule juste après la coupe
        ctx.save();
        ctx.translate(X, Y);
        ctx.scale(s, s);
        ctx.fillStyle = "rgba(8,44,26,.25)";
        ctx.beginPath();
        ctx.ellipse(2, 1.5, 8, 3, 0, 0, 7);
        ctx.fill();
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = "#4a3524";
        ctx.fillStyle = j ? "#7a5a3a" : "#a47848";
        ctx.beginPath();
        ctx.roundRect(-5, -7, 10, 8, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#d8b98a";
        ctx.beginPath();
        ctx.ellipse(0, -7, 5, 2, 0, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        if (tr.fall > 0) {
          const k = s * (tr.fallS || 1);
          ctx.save();
          ctx.globalAlpha = tr.fall;
          ctx.translate(X, Y);
          ctx.rotate((1 - tr.fall) * 1.4 * (v % 2 ? 1 : -1));
          ctx.scale(k, k);
          merA4bDrawTrunk(ctx,v,j,false,tr.home);
          ctx.translate(stBend(v, j), -(j ? 50 : 40));
          merA4bDrawCanopy(ctx,v,j,season()===2,false,tr.home);
          ctx.restore();
        }
        return;
      }
      const gT = treeG(tr);
      if (gT < 1) treeSync(tr);
      if (gT < 0.4) {
        drawSapling(X, Y, tr.s0 * (0.55 + gT));
        return;
      }
      const k = s * (gT < 1 ? 0.45 + 0.55 * gT : 1),
        H = j ? 50 : 40,
        bx = stBend(v, j),
        ph = tr.bx * 0.37 + tr.by * 0.11,
        sw =
          (ecoMode
            ? 0
            : (Math.sin(gameTime * 1.3 + ph) * 0.05 + Math.sin(gameTime * 2.9 + ph * 2) * 0.02) *
                (0.7 + ventCommun().f) +
              ventCommun().x * 0.05) + (tr.shk > 0 ? Math.sin(gameTime * 40) * tr.shk * 0.2 : 0);
      if (sun.a > 0.01) {
        ctx.save();ctx.translate(X+(5+sun.x*9)*k,Y+2+sun.y*3*k);ctx.scale(18*k,6.5*k);const sg=ctx.createRadialGradient(0,0,0,0,0,1);sg.addColorStop(0,'rgba(8,44,26,'+Math.min(.4,sun.a*1.6)+')');sg.addColorStop(.55,'rgba(8,44,26,'+Math.min(.22,sun.a)+')');sg.addColorStop(1,'rgba(8,44,26,0)');ctx.fillStyle=sg;ctx.beginPath();ctx.arc(0,0,1,0,7);ctx.fill();ctx.restore();
      }
      ctx.save();
      ctx.translate(X, Y);
      ctx.scale(k, k);
      if (tr.esp) {
        // autre espèce (éventail, penché, bananier)
        dessinerEspece(ctx, tr, merA4TreeWind(sw,ph,tr.home), fade, ph);
        ctx.restore();
        return;
      }
      const ancien = tr.ancient && gT >= 1;
      merA4bDrawTrunk(ctx,v,j,ancien,tr.home);
      if (ancien) {
        // gouttes de résine ambrée qui scintillent sur le tronc
        for (const [u, dx, d] of [
          [0.22, 2.4, 0],
          [0.47, -2.6, 1.9],
          [0.7, 2.2, 3.7],
        ]) {
          const px = 2 * u * (1 - u) * bx * 0.08 + u * u * bx + dx,
            py = -H * u,
            a = Math.max(0, Math.sin(gameTime * 2.4 + d + ph));
          ctx.fillStyle = "#d9861e";
          ctx.beginPath();
          ctx.ellipse(px, py, 1.5, 2.3, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = "rgba(255,226,150,.9)";
          ctx.beginPath();
          ctx.arc(px - 0.4, py - 0.8, 0.6, 0, 7);
          ctx.fill();
          if (a > 0.55) {
            const r = 1.5 + 4 * (a - 0.55);
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.fillStyle = `rgba(255,190,80,${((a - 0.55) * 1.8).toFixed(2)})`;
            ctx.beginPath();
            ctx.moveTo(px, py - r * 1.8);
            ctx.lineTo(px + r * 0.3, py - r * 0.3);
            ctx.lineTo(px + r * 1.8, py);
            ctx.lineTo(px + r * 0.3, py + r * 0.3);
            ctx.lineTo(px, py + r * 1.8);
            ctx.lineTo(px - r * 0.3, py + r * 0.3);
            ctx.lineTo(px - r * 1.8, py);
            ctx.lineTo(px - r * 0.3, py - r * 0.3);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      }
      ctx.translate(bx, -H);
      ctx.rotate(merA4TreeWind(sw,ph,tr.home));
      ctx.globalAlpha *= fade;
      merA4bDrawCanopy(ctx,v,j,season()===2,!!ancien,tr.home);
      // (plus de halo cuivré autour des arbres anciens : seules les gouttes de résine les signalent)
      if (gT >= 1) {
        const g = treeGrow(tr);
        if ((tr.biome === 0 || tr.biome === 1) && g > 0.35) {
          const ripe = g >= 1,
            r = ripe ? 2.9 : 2;
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = "#4a3524";
          [
            [-3.2, 3],
            [3, 3.6],
            [0, 6.2],
          ].forEach(([x, y], q) => {
            ctx.fillStyle = ripe ? (tr.biome === 1 ? "#d94a3a" : q === 1 ? "#f2c230" : "#7a4a24") : "#7aa84a";
            ctx.beginPath();
            ctx.arc(x, y, r, 0, 7);
            ctx.fill();
            ctx.stroke();
          });
        }
        if (season() === 0) {
          const fc = ["#ff9fc8", "#ffffff", "#ffe066"];
          for (let q = 0; q < 4; q++) {
            const a = ph * 3 + q * 1.7;
            ctx.fillStyle = fc[q % 3];
            ctx.beginPath();
            ctx.arc(Math.cos(a) * 14, Math.sin(a) * 7 - 3, 1.7, 0, 7);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }
    const treeLayers = [[], [], []];
    function treeCoversAdventurer(tr) {
      const j = tr.j ? 1 : 0,
        s = tr.s0 * (j ? 1.1 : 1),
        g = treeG(tr),
        scale = s * Math.min(1, 0.45 + 0.55 * g);
      if (g < 0.4 || !treeAlive(tr)) return false;
      const cx = tr.bx + stBend(tr.v || 0, j) * scale,
        cy = tr.by - (j ? 50 : 40) * scale;
      const dx = (foot.x - cx) / (28 * scale + 5),
        dy = (foot.y - 14 - cy) / (23 * scale + 8);
      const trunkDx = Math.abs(foot.x - tr.bx), trunkDy = tr.by - foot.y;
      return dx * dx + dy * dy < 1.35 || (trunkDx < 9 * scale + 4 && trunkDy > 0 && trunkDy < 43 * scale);
    }
    // Bâtiments réellement posés sur l'île principale : [x, y du pied, demi-largeur, hauteur dessinée]
    function batimentsConstruits() {
      const L = [];
      for (const k of bldActifs())
        if (buildings[k].built) {
          const P = bldPos(k);
          L.push([P.x, P.y, 32, 60]);
        }
      for (const key in PLACE) {
        const q = PLACE[key],
          def = PL_DEF[key];
        if (q && def) L.push([q.x, q.y, def.r + 6, 60]);
      }
      if (STORE.built) L.push([STORE_POS.x, STORE_POS.y, 26, 40]);
      if (oven.built) L.push([OVEN_POS.x, OVEN_POS.y, 22, 45]);
      if (partie.vStage >= 2) for (const hq of village.houses) L.push([hq.x, hq.y, 34, 60]);
      if (partie.vStage >= 3) L.push([village.well.x, village.well.y, 18, 40]);
      if (partie.vStage >= 4) L.push([village.light.x, village.light.y, 16, 80]);
      if (partie.vStage >= 5) L.push([village.yard.x, village.yard.y, 40, 50]);
      return L;
    }
    // Pied d'arbre juste devant un bâtiment construit : le tronc et la couronne passeraient devant lui
    const devantBat = (x, y, bat) =>
      bat.some(([bx, by, w]) => Math.abs(x - bx) < w + 22 && y > by - 26 && y < by + 75);
    function deplacerDevantBat(tr, bat) {
      if (!devantBat(tr.bx, tr.by, bat)) return;
      const is = islands.find((i) => i.home),
        autres = is.trees.filter((t) => t !== tr && !t.uprooted),
        cote = tr.bx >= (bat.find(([bx, by, w]) => Math.abs(tr.bx - bx) < w + 22)?.[0] ?? tr.bx) ? 1 : -1;
      // essais : vers son côté, puis l'autre côté, puis un peu plus bas
      for (const [ex, ey] of [
        [70, 0],
        [100, 0],
        [-70, 0],
        [-100, 0],
        [70, 40],
        [-70, 40],
        [0, 90],
        [130, 20],
        [-130, 20],
      ]) {
        const x = tr.bx + ex * cote,
          y = tr.by + ey,
          a = Math.atan2(y - is.y, x - is.x);
        if (Math.hypot(x - is.x, y - is.y) > radiusAt(is, a) * 0.72) continue; // reste sur l'herbe, pas dans l'eau
        if (
          devantBat(x, y, bat) ||
          bat.some(([bx, by, w]) => Math.abs(x - bx) < w + 10 && y > by - 70 && y <= by)
        )
          continue;
        if (autres.some((t) => Math.hypot(t.bx - x, t.by - y) < 30)) continue;
        if (Math.hypot(x - CAMP.x, y - CAMP.y) < 92 || Math.hypot(x - MINE.x, y - MINE.y) < 80) continue;
        if (MARKET.stalls.some((st) => Math.abs(x - st.x) < 75 && y > st.y - 30 && y < st.y + 125)) continue;
        tr.bx = x;
        tr.by = y;
        treeSync(tr);
        return;
      }
      // aucune place libre : il disparaît, comme sur un emplacement de bâtiment
      tr.uprooted = true;
      treeSync(tr);
    }
    function sideTreesPass(ox, oy, pass) {
      if (pass === 0) {
        for (const layer of treeLayers) layer.length = 0;
        const obstacles = [
          [STORE_POS.x, STORE_POS.y + 10, 28, 44],
          [MINE.x, MINE.y + 14, 48, 70],
        ];
        for (const st of MARKET.stalls)
          if (st.k === "shop")
            obstacles.push([st.x, st.y + 10 * SHOP_HULL_SCALE, 46 * SHOP_HULL_SCALE, 60 * SHOP_HULL_SCALE]);
        for (const key in PLACE) {
          const q = PLACE[key],
            def = PL_DEF[key];
          if (def) obstacles.push([q.x, q.y + 10, def.r + 10, 62]);
        }
        // bâtiments construits à leur place d'origine : un palmier juste derrière passe sous eux
        for (const [x, y, w] of batimentsConstruits()) obstacles.push([x, y + 10, w + 10, 62]);
        for (const is of islands) {
          const r = is.size / 2 + 110;
          if (
            !is.sprite ||
            is.gen ||
            !is.crowns ||
            is.x + ox < -r ||
            is.x + ox > W + r ||
            is.y + oy < -r ||
            is.y + oy > H + r
          )
            continue;
          ensureTrees(is);
          const onIsland = foot.on && foot.is === is;
          for (const tr of is.trees) {
            if (is === rescueShore?.is && (partie.whaleRescueStage < 3 || gameTime - whaleReleaseAt < 6)) {
              const x = (tr.bx - rescueShore.x) * whaleSide,
                y = tr.by - rescueShore.y;
              const scale = tr.s0 * (tr.j ? 1.1 : 1);
              const canopyY = y - (tr.j ? 50 : 40) * scale;
              if (x > -150 - 32 * scale && x < 12 + 32 * scale && y > -62 && canopyY < 19 + 25 * scale)
                continue;
            }
            const X = tr.bx + ox,
              Y = tr.by + oy;
            if (X < -70 || X > W + 70 || Y < -30 || Y > H + 110) continue;
            const behind =
              is.home &&
              obstacles.some(
                ([x, y, width, depth]) => Math.abs(tr.bx - x) < width && tr.by < y && tr.by > y - depth,
              );
            const layer = behind ? 0 : onIsland && tr.by > foot.y + 2 ? 2 : 1;
            treeLayers[layer].push({ tr, X, Y, onIsland });
          }
        }
        for (const layer of treeLayers) layer.sort((a, b) => a.tr.by - b.tr.by);
        // île principale : une couronne qui retombe sur un bâtiment construit devient transparente
        const bat = batimentsConstruits();
        // un palmier poussé sur l'emplacement d'un bâtiment disparaît quand le bâtiment est construit
        for (const layer of treeLayers)
          for (const q of layer)
            if (
              q.tr.home &&
              !q.tr.uprooted &&
              bat.some(([x, y, w]) => Math.abs(q.tr.bx - x) < w - 4 && q.tr.by > y - 26 && q.tr.by < y + 10)
            ) {
              q.tr.uprooted = true;
              treeSync(q.tr);
            }
        // 2.6.251 : un palmier planté juste devant un bâtiment construit (son tronc et sa couronne le
        // traverseraient) est déplacé un peu plus loin, sur la terre ferme et à l'écart des autres arbres
        // (même chose pour le coin de plage où l'on rencontre Coco, sinon caché sous les palmes)
        const cocoP = parrotQuestSpot(),
          degager = cocoP ? [...bat, [cocoP.x, cocoP.y, 34, 0]] : bat;
        for (const layer of treeLayers)
          for (const q of layer) if (q.tr.home && !q.tr.uprooted) deplacerDevantBat(q.tr, degager);
        for (const layer of treeLayers)
          for (const q of layer)
            q.surBat =
              q.tr.home &&
              bat.some(
                ([x, y, w, h]) =>
                  q.tr.by > y &&
                  Math.abs(q.tr.x - x) < w + 40 * q.tr.s0 &&
                  q.tr.y + 18 * q.tr.s0 > y - h &&
                  q.tr.y < y + 6,
              );
      }
      for (const { tr, X, Y, onIsland, surBat } of treeLayers[pass]) {
        const cover = pass === 2 && onIsland && treeCoversAdventurer(tr);
        const fade = cover ? 0.18 : surBat ? 0.5 : 1;
        if (pass === 2) portForeground.push({ y: tr.by, draw: () => drawSideTree(tr, X, Y, fade) });
        else drawSideTree(tr, X, Y, fade);
      }
    }
    function drawPlacing(ox, oy) {
      if (!placing) return;
      if (placing.held && activePointers.size === 1) {
        const m = 44,
          v = 4.2 / zoomCur,
          sx = placing.sx,
          sy = placing.sy;
        let mx = 0,
          my = 0;
        if (sx < m) mx = -v;
        else if (sx > innerWidth - m) mx = v;
        if (sy < m + 70) my = -v;
        else if (sy > innerHeight - 190) my = v;
        if (mx || my) {
          placing.cam.x += mx;
          placing.cam.y += my;
          plClampCam();
          plSet(sx / zoomCur - lastOX, sy / zoomCur - lastOY);
        }
      }
      const D = PL_DEF[placing.k],
        X = placing.x + ox,
        Y = placing.y + oy,
        ok = !placing.why,
        pu = 0.5 + 0.5 * Math.sin(gameTime * 5);
      ctx.save();
      ctx.fillStyle = ok ? "rgba(120,230,120,.28)" : "rgba(240,90,70,.28)";
      ctx.strokeStyle = ok ? "rgba(200,255,190,.95)" : "rgba(255,170,150,.95)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -gameTime * 14;
      ctx.beginPath();
      ctx.ellipse(X, Y, D.r + pu * 2, D.r * 0.62 + pu * 1.4, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "800 11px Nunito, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(6,30,45,.85)";
      ctx.strokeText(D.name, X, Y + 4);
      ctx.fillStyle = "#fff4d7";
      ctx.fillText(D.name, X, Y + 4);
      ctx.restore();
    }
    const plBarEl = document.createElement("div");
    plBarEl.id = "plBar";
    plBarEl.style.cssText =
      "display:none;position:fixed;left:10px;right:10px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:60;background:rgba(18,40,60,.95);color:#fff4d7;border-radius:16px;padding:12px;font:800 14px Nunito,system-ui,sans-serif;gap:8px;align-items:center;flex-wrap:wrap;box-shadow:0 6px 18px rgba(0,0,0,.35)";
    plBarEl.innerHTML =
      '<span id="plTxt" style="flex:1 1 100%;line-height:1.3"></span><button id="plOk" type="button" class="sell" style="flex:1">Poser ici</button><button id="plNo" type="button" class="sell alt" style="flex:0 0 auto">Plus tard</button>';
    document.body.appendChild(plBarEl);
    plBarEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    document.getElementById("plOk").addEventListener("click", (e) => {
      e.stopPropagation();
      plConfirm();
    });
    document.getElementById("plNo").addEventListener("click", (e) => {
      e.stopPropagation();
      plCancel();
    });
    function plPoint(e) {
      const z = zoomCur;
      plSet(e.clientX / z - lastOX, e.clientY / z - lastOY);
    }
    // Naufragé croisé de temps en temps sur une autre île : il rachète le Sac et confie les plans de l'établi
    const castaway = {
      day: -1,
      is: null,
      x: 0,
      y: 0,
      gave: -1,
      f: { x: 0, y: 0, wait: 1, ph: 1.7, dir: 1, gest: 0, arrived: true },
    };
    function castPlace() {
      castaway.day = dayNo();
      castaway.is = null;
      if (hash(castaway.day, 3.7) < 0.3) return;
      const L = islands
        .filter((q) => !q.home && q.b === 0 && q.r > 70)
        .sort((a, b) => Math.hypot(a.x - HOME.x, a.y - HOME.y) - Math.hypot(b.x - HOME.x, b.y - HOME.y))
        .slice(0, 5);
      if (!L.length) return;
      const is = L[Math.floor(hash(castaway.day, 9.1) * L.length)],
        a = hash(castaway.day, 5.3) * 6.2832,
        d = radiusAt(is, a) * 0.58;
      castaway.is = is;
      castaway.x = is.x + Math.cos(a) * d;
      castaway.y = is.y + Math.sin(a) * d;
      castaway.f.x = castaway.x;
      castaway.f.y = castaway.y;
    }

    function drawCastaway(ox, oy) {
      if (castaway.day !== dayNo()) castPlace();
      if (!castaway.is || mine.on) return;
      const X = castaway.x + ox,
        Y = castaway.y + oy;
      if (X < -80 || Y < -80 || X > W + 80 || Y > H + 80) return;
      drawIsle("castcamp", X - 26, Y - 6, 54, 46, isleCastCamp);
      {
        const fl = 0.75 + 0.25 * Math.sin(gameTime * 9);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.5 * fl;
        ctx.drawImage(softDot("255,170,70"), X + 6, Y - 4, 26, 26);
        ctx.restore();
        ctx.fillStyle = "#ff9a3c";
        ctx.beginPath();
        ctx.moveTo(X + 15, Y + 12);
        ctx.quadraticCurveTo(X + 13 + Math.sin(gameTime * 11) * 1.5, Y + 4, X + 19, Y - 1 - fl * 3);
        ctx.quadraticCurveTo(X + 24, Y + 5, X + 23, Y + 12);
        ctx.fill();
        ctx.fillStyle = "#ffe08a";
        ctx.beginPath();
        ctx.ellipse(X + 19, Y + 9, 2.4, 3.4 * fl, 0, 0, 7);
        ctx.fill();
      }
      castaway.f.gest =
        foot.on && foot.is === castaway.is && Math.hypot(foot.x - castaway.x, foot.y - castaway.y) < 60
          ? 0.7 + 0.5 * Math.sin(gameTime * 3)
          : 0;
      drawFolk2(castaway.f, X - 2, Y + 8, "Naufragé");
      drawIcon(
        workbench.plans < 2 && castaway.gave !== dayNo() ? "hammer" : "coin",
        X - 2,
        Y - 30 + Math.sin(gameTime * 2) * 2,
        9,
      );
    }
    function openCast() {
      const b = document.getElementById("trocBody");
      b.innerHTML = "";
      document.getElementById("trocTitle").textContent = "Le naufragé";
      document.getElementById("trocNote").textContent =
        "« Un visage ! Assieds-toi près du feu. J’échange ce que la mer me laisse, et j’ai gardé quelques plans de mon ancien navire. »";
      if (workbench.plans < 2) {
        const today = castaway.gave === dayNo(),
          nm = WORKBENCH_NAMES[workbench.plans + 2];
        b.appendChild(
          shopRow(
            "Plan : " + nm,
            today
              ? "Il t’a déjà confié un plan aujourd’hui. Retrouve-le un autre jour pour le suivant."
              : "Un plan roulé dans une bouteille : il permet d’améliorer ton établi.",
            today
              ? null
              : shopBtn("Prendre le plan", true, () => {
                  workbench.plans++;
                  castaway.gave = dayNo();
                  victory("PLAN TROUVÉ", nm);
                  buyFx();
                  saveGame();
                  openCast();
                }),
            today ? "À suivre" : "",
          ),
        );
      } else {
        const today = castaway.gave === dayNo();
        b.appendChild(
          shopRow(
            "Trouvailles de la plage",
            today
              ? "Il n’a plus rien à partager aujourd’hui."
              : "Il partage ce que la marée a déposé : 4 bois et 2 fers.",
            today
              ? null
              : shopBtn("Accepter", spaceFor("r:bois", 4) && spaceFor("r:fer", 2), () => {
                  addRes("r:bois", 4);
                  addRes("r:fer", 2);
                  castaway.gave = dayNo();
                  buyFx();
                  saveGame();
                  openCast();
                }),
            "",
          ),
        );
      }
      {
        const qv = Math.floor(quickValue() * 1.2);
        b.appendChild(
          shopRow(
            "Vendre ton Sac",
            "Il rachète tout, sauf les objets protégés et les trophées, 20 % plus cher qu’au comptoir.",
            shopBtn("Tout vendre · " + qv + " or", qv > 0, () => {
              const g0 = partie.gold;
              castaway.selling = true;
              quickSell();
              castaway.selling = false;
              partie.gold += Math.floor((partie.gold - g0) * 0.2);
              showGold();
              buyFx();
              saveGame();
              openCast();
            }),
            "",
          ),
        );
      }
      document.getElementById("trocEl").hidden = false;
      paused = true;
      touch = null;
    }
    const buildings = {};
    for (const k of BLD_ORDER) buildings[k] = { built: false, stock: 0, acc: 0, q: [] };
    function bldPos(k) {
      const Q = PLACE[k];
      if (Q) return { x: Q.x, y: Q.y };
      const D = BLD_DEF[k];
      return { x: HOME.x + D.dx, y: HOME.y + D.dy };
    }
    function bldTick(dt) {
      for (const k of BLD_ORDER) {
        const B = buildings[k],
          D = BLD_DEF[k];
        if (!B.built) continue;
        if (D.per) {
          B.acc += (dt / DAY_LENGTH) * D.per;
          while (B.acc >= 1) {
            B.acc -= 1;
            if (B.stock < D.max) B.stock++;
          }
          if (B.stock >= D.max) B.acc = 0;
        } else if (B.q.length) {
          B.q[0] -= dt / DAY_LENGTH;
          if (B.q[0] <= 0) {
            if (B.stock < D.max) {
              B.q.shift();
              B.stock++;
            } else B.q[0] = 0;
          }
        }
      }
    }
    function homeBase() {
      return (foot.on && foot.is && foot.is.home) || (!foot.on && docked());
    }
    function costTxt(...args){return merGetCraftCosts().costTxt(...args);}
    function canPay(...args){return merGetCraftCosts().canPay(...args);}

    function bldCollect(k, silent) {
      const B = buildings[k],
        D = BLD_DEF[k];
      if (!B.stock) return 0;
      const n = Math.min(
        B.stock,
        (() => {
          let room = 0;
          for (const x of partie.inventory) if (x.id === D.out) room += RES_STACK - x.n;
          return room + invStacksFit(D.out, 3) * RES_STACK;
        })(),
      );
      if (!n) {
        if (!silent) sayFull();
        return 0;
      }
      const P = bldPos(k);
      B.stock -= n;
      lootRes(P.x, P.y - 10, D.out, n);
      homeHarvestNotice(D.out, n);
      saveGame();
      return n;
    }
    function bldDeposit(k, n) {
      const B = buildings[k],
        D = BLD_DEF[k];
      if (!B.built) return;
      if (k === "sechoir") {
        let left = Math.min(n, D.slots - B.q.length);
        for (let i = partie.inventory.length - 1; i >= 0 && left > 0; i--) {
          const x = partie.inventory[i];
          if (x.id[0] === "f" && SPECIES[spOf(x.id)].rar === 0) {
            partie.inventory.splice(i, 1);
            B.q.push(D.dur);
            left--;
          }
        }
      } else if (k === "scierie") {
        const can = Math.min(n, D.slots - B.q.length, Math.floor(resCount("r:bois") / 2));
        if (can > 0) {
          removeRes("r:bois", can * 2);
          for (let i = 0; i < can; i++) B.q.push(D.dur);
        }
      }
      if (audioCtx) tone(620, 0.08, "triangle", 0.04);
      saveGame();
    }
    function openProduction(key) {
      const B = buildings[key],
        D = BLD_DEF[key],
        P = bldPos(key);
      if (!B.built || !nearCraftPoint(P)) return;
      craftStation = null;
      openShop("production", key);
    }
    function renderProduction(key) {
      const B = buildings[key],
        D = BLD_DEF[key],
        saw = key === "scierie";
      document.getElementById("shopTitle").textContent = D.name;
      document.getElementById("shopGold").parentElement.style.display = "none";
      const available = saw ? Math.floor(resCount("r:bois") / 2) : commonFish().length;
      const count = Math.min(available, D.slots - B.q.length);
      const recipe = saw ? { "r:bois": 2 } : { fish: 1 };
      shopBody.replaceChildren(
        catalogRecipe(
          RESOURCES[D.out].name,
          saw ? "2 bois donnent 1 planche." : "1 poisson commun donne 1 poisson séché.",
          recipe,
          count > 0,
          () => {
            if (!nearCraftPoint(bldPos(key))) return;
            bldDeposit(key, count);
            renderProduction(key);
          },
          D.out,
          saw ? "Scier ×" + Math.max(1, count) : "Déposer ×" + Math.max(1, count),
        ),
        shopRow(
          "Production",
          bldStatus(key),
          shopBtn("Récolter", B.stock > 0, () => {
            if (nearCraftPoint(bldPos(key))) bldCollect(key);
            renderProduction(key);
          }),
          "",
          D.out,
        ),
      );
    }
    function outLabel(k, n) {
      const W2 = {
        poule: ["œuf", "œufs"],
        ruche: ["pot de miel", "pots de miel"],
        sechoir: ["poisson séché", "poissons séchés"],
        scierie: ["planche", "planches"],
      }[k];
      return n + " " + W2[n > 1 ? 1 : 0];
    }
    function bldStatus(k) {
      const B = buildings[k],
        D = BLD_DEF[k];
      if (!B.built) return "Pas encore construit";
      const ready = B.stock ? outLabel(k, B.stock) + " à récolter" : "Rien à récolter";
      if (D.per)
        return (
          ready +
          " · " +
          (B.stock >= D.max
            ? "stock plein, récolte pour relancer"
            : "prochain dans " + Math.ceil(((1 - B.acc) * DAY_LENGTH) / D.per / 60) + " min")
        );
      return (
        ready +
        " · " +
        (B.q.length
          ? B.q.length +
            " en cours (prochain dans " +
            Math.max(1, Math.ceil((B.q[0] * DAY_LENGTH) / 60)) +
            " min)"
          : "vide, dépose de quoi travailler")
      );
    }
    // Vue « Mon île » : tous les bâtiments, ce qui est prêt, ce qui manque
    const isleEl = document.getElementById("isleEl");
    const ISLE_RECIPE_ART = {
      etabli: { draw: (c) => isleEtab(c, 1), x: 0, y: 10, w: 226, h: 152 },
      tente: { draw: isleTent, x: 4, y: 0, w: 208, h: 151 },
      cabane: { draw: isleCabin, x: 0, y: 0, w: 132, h: 121 },
      maison: { draw: (c) => isleMaison(c, 2), x: 0, y: 0, w: 221, h: 199 },
      four: { draw: isleOven, x: 0, y: -5, w: 162, h: 127 },
      poule: { draw: isleCoop, x: 25, y: 4, w: 242, h: 144 },
      ruche: { draw: isleHive, x: 0, y: -7, w: 176, h: 126 },
      sechoir: {
        draw: (c) => {
          isleDryer(c);
          for (const [x, y] of [
            [-34, -5],
            [0, 0],
            [34, -6],
          ]) {
            c.strokeStyle = "#755132";
            c.lineWidth = 1.8;
            c.beginPath();
            c.moveTo(x, -19);
            c.lineTo(x, y);
            c.stroke();
            c.save();
            c.translate(x, y + 9);
            c.rotate(-Math.PI / 2);
            drawSpecies(c, 0, 0, 0.54, 0, 0);
            c.restore();
          }
        },
        x: 0,
        y: -6,
        w: 176,
        h: 128,
      },
      scierie: { draw: isleSaw, x: 0, y: 0, w: 211, h: 130 },
      puits: { draw: isleWell, x: 0, y: -25, w: 104, h: 124 },
      phare: { draw: isleLight, x: 0, y: -44, w: 112, h: 245 },
      chantier: { draw: isleYard, x: 10, y: -12, w: 304, h: 200 },
    };
    const isleArtCache = new Map();
    function isleRecipeArt(key) {
      let art = isleArtCache.get(key);
      if (!art) {
        art = document.createElement("canvas");
        art.width = 240;
        art.height = 192;
        const c = art.getContext("2d"),
          asset = ISLE_RECIPE_ART[key];
        if (asset) {
          const scale = Math.min(211 / asset.w, 164 / asset.h),
            groundY = 96 + asset.h * scale * 0.39;
          c.fillStyle = "#9c83554f";
          c.beginPath();
          c.ellipse(120, groundY, Math.min(93, asset.w * scale * 0.38), 12, 0, 0, Math.PI * 2);
          c.fill();
          c.translate(120 - asset.x * scale, 96 - asset.y * scale);
          c.scale(scale, scale);
          const shadow = iShRec;
          try {
            asset.draw(c);
          } finally {
            iShRec = shadow;
          }
        } else {
          c.fillStyle = "#a5895d40";
          c.beginPath();
          c.ellipse(120, 147, 77, 13, 0, 0, Math.PI * 2);
          c.fill();
          drawResIcon(c, 120, 97, 5.9, key);
        }
        isleArtCache.set(key, art);
      }
      const copy = document.createElement("canvas");
      copy.width = art.width;
      copy.height = art.height;
      copy.className = "isleRecipeArt";
      copy.setAttribute("aria-hidden", "true");
      copy.dataset.recipe = key;
      copy.getContext("2d").drawImage(art, 0, 0);
      return copy;
    }
    function isleRecipeRow(key, title, description, action, cost = {}, requirement = "") {
      const row = document.createElement("div"),
        text = document.createElement("div");
      row.className = "shoprow isleRecipe";
      const name = document.createElement("div");
      name.className = "iname";
      name.textContent = title;
      const detail = document.createElement("p");
      detail.textContent = description;
      text.append(name, detail);
      if (Object.keys(cost).length) {
        const materials = document.createElement("div");
        materials.className = "sstate";
        materials.textContent = craftCost(cost);
        text.append(materials);
        appendResourceThumbs(
          text,
          Object.keys(cost).filter((id) => RESOURCES[id]),
        );
      }
      if (requirement) {
        const need = document.createElement("div");
        need.className = "sstate isleRequirement";
        need.textContent = requirement;
        text.append(need);
      }
      row.append(isleRecipeArt(key), text);
      if (action) row.append(action);
      return row;
    }
    function renderIsle() {
      if (!isleEl || isleEl.hidden) return;
      const b = document.getElementById("isleBody");
      b.innerHTML = "";
      if (foot.on && foot.is?.home)
        b.appendChild(
          shopRow(
            "Décorer l’île",
            "Pose chemins, clôtures, lumières, jardin et trophées où tu veux. " +
              partie.decorations.length +
              " décoration" +
              (partie.decorations.length > 1 ? "s" : "") +
              " posée" +
              (partie.decorations.length > 1 ? "s" : "") +
              ".",
            shopBtn("Décorer", true, decoStart),
            "",
          ),
        );
      const ready = bldActifs().filter((k) => buildings[k].built && buildings[k].stock > 0);
      if (ready.length) {
        b.appendChild(
          shopRow(
            "Tout récolter",
            ready.map((k) => outLabel(k, buildings[k].stock)).join(" · "),
            shopBtn("Récolter", true, () => {
              for (const k of ready) bldCollect(k, true);
              renderIsle();
            }),
          ),
        );
      }
      const h = (t2) => {
        const e = document.createElement("h3");
        e.textContent = t2;
        b.appendChild(e);
      };
      // Fabriquer, poser, déplacer
      const pending = PL_ORDER.filter((k) => STOCK[k]);
      if (pending.length) {
        h("À poser");
        for (const k of pending)
          b.append(
            isleRecipeRow(
              k,
              PL_DEF[k].name,
              "Choisis l’emplacement de la construction.",
              shopBtn("Poser", true, () => plStart(k)),
            ),
          );
      }
      const built = bldActifs().filter((k) => buildings[k].built);
      if (built.length) h("Bâtiments");
      for (const k of built) {
        const B = buildings[k],
          D = BLD_DEF[k];
        b.append(
          isleRecipeRow(
            k,
            D.name,
            bldStatus(k),
            B.stock
              ? shopBtn("Récolter", true, () => {
                  bldCollect(k);
                  renderIsle();
                })
              : null,
          ),
        );
      }
      const movable = PL_ORDER.filter((k) => PLACE[k]);
      if (movable.length) h("Déplacer");
      for (const k of movable)
        b.append(
          isleRecipeRow(
            k,
            PL_DEF[k].name,
            "Repose-le ailleurs.",
            shopBtn("Déplacer", true, () => plStart(k)),
          ),
        );
    }
    function renderIsleLive() {
      if (isleEl && !isleEl.hidden && !isleEl.contains(document.activeElement)) renderIsle();
    }
    function openIsle() {
      isleEl.hidden = false;
      renderIsle();
      paused = true;
      touch = null;
    }
    document.getElementById("isleClose").addEventListener("click", () => {
      isleEl.hidden = true;
      paused = false;
    });
    document.getElementById("decoDone").addEventListener("click", (e) => {
      e.stopPropagation();
      decoEnd();
    });
    document.getElementById("decoBar").addEventListener("pointerdown", (e) => e.stopPropagation());
    isleEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    document.getElementById("isleBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      audio();
      openIsle();
    });
    document.getElementById("isleBtn").addEventListener("pointerdown", (e) => e.stopPropagation());
    function isleBtnSync() {
      const b = document.getElementById("isleBtn");
      const on = (homeBase() || foot.on) && !mine.on && !placing;
      if (b.hidden === on) b.hidden = !on;
      const r = bldActifs().some((k) => buildings[k].built && buildings[k].stock > 0);
      b.classList.toggle("ready", r);
    }
    // --- dessin des bâtiments, dans le style du comptoir (contours, facettes, ombres)
    function drawBuildings(ox, oy) {
      for (const k of bldActifs()) {
        const P = bldPos(k),
          X = P.x + ox,
          Y = P.y + oy;
        if (X < -80 || Y < -80 || X > W + 80 || Y > H + 80) continue;
        const B = buildings[k];
        if (!B.built) continue;
        drawAtDepth(P.x, P.y + 16, 74, () => {
          ctx.save();
          if (k === "poule") {
            drawIsle("coop", X, Y, 120, 60, isleCoop);
            for (let i = 0; i < 3; i++) {
              const hx = X + 26 + i * 9 + Math.sin(gameTime * 0.7 + i * 2) * 3,
                hy = Y + 11 + (i % 2) * 5,
                pk = Math.max(0, Math.sin(gameTime * 3 + i * 1.7)) * 1.2;
              ctx.fillStyle = "#fffaf0";
              ctx.strokeStyle = ICON_OUTLINE;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.ellipse(hx, hy, 3.4, 2.6, 0, 0, 7);
              ctx.fill();
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(hx + 2.8, hy - 2 + pk, 1.7, 0, 7);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = "#d8452a";
              ctx.fillRect(hx + 2.4, hy - 4.2 + pk, 1.1, 1.1);
            }
            for (let i = 0; i < Math.min(B.stock, 4); i++) {
              ctx.fillStyle = "#fffaf0";
              ctx.strokeStyle = "#b8a888";
              ctx.lineWidth = 0.6;
              ctx.beginPath();
              ctx.ellipse(X - 20 + i * 3.6, Y + 20, 1.5, 2, 0, 0, 7);
              ctx.fill();
              ctx.stroke();
            }
          } else if (k === "ruche") {
            drawIsle("hive", X, Y, 58, 44, isleHive);
            for (let i = 0; i < 6; i++) {
              const a = gameTime * (1.6 + i * 0.2) + i * 1.1,
                bx = X + Math.cos(a) * (16 + (i % 3) * 4),
                by = Y - 4 + Math.sin(a * 1.3) * 8;
              ctx.fillStyle = "#2a2010";
              ctx.beginPath();
              ctx.arc(bx, by, 1.1, 0, 7);
              ctx.fill();
              ctx.fillStyle = "#ffd23f";
              ctx.fillRect(bx - 0.5, by - 0.3, 1, 0.6);
            }
          } else if (k === "sechoir") {
            drawIsle("dryer", X, Y, 62, 40, isleDryer);
            const nF = B.q.length + Math.min(B.stock, 4);
            for (let i = 0; i < Math.min(8, nF); i++) {
              const fx2 = X - 15 + (i % 4) * 10,
                fy = i < 4 ? Y - 6 : Y + 3,
                sw = Math.sin(gameTime * 1.5 + i) * 0.12,
                dry = i >= B.q.length;
              ctx.save();
              ctx.translate(fx2, fy);
              ctx.rotate(sw);
              ctx.fillStyle = dry ? "#b8864a" : "#8fb4c4";
              ctx.strokeStyle = dry ? "#6a4520" : "#40606e";
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.ellipse(0, 4, 2.2, 3.8, 0, 0, 7);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          } else if (k === "scierie") {
            drawIsle("saw", X, Y, 86, 44, isleSaw);
            const spin = B.q.length ? gameTime * 12 : 0;
            ctx.save();
            ctx.translate(X - 5, Y + 5);
            ctx.scale(1.2, 1.2);
            ctx.rotate(spin);
            ctx.fillStyle = "#c8d0d6";
            ctx.strokeStyle = "#4a5560";
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 0; i < 16; i++) {
              const a = (i / 16) * Math.PI * 2,
                r = i % 2 ? 4 : 5.2;
              ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
            for (let i = 0; i < Math.min(B.stock, 6); i++) {
              ctx.fillStyle = i % 2 ? "#d8a870" : "#c8945a";
              ctx.strokeStyle = "#6a4520";
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.roundRect(X + 15, Y + 11 - i * 2.6, 17, 2.8, 0.6);
              ctx.fill();
              ctx.stroke();
            }
          }
          ctx.restore();
          if (B.stock > 0) {
            const by = Y - 48 + Math.sin(gameTime * 2.4 + P.x) * 2.2;
            ctx.save();
            ctx.fillStyle = "rgba(255,247,220,.95)";
            ctx.strokeStyle = "#8a6a40";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(X, by, 9, 0, 7);
            ctx.fill();
            ctx.stroke();
            try {
              drawResIcon(ctx, X, by, 0.42, BLD_DEF[k].out);
            } catch (_) {}
            ctx.font = "800 9px Nunito, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.lineWidth = 3;
            ctx.strokeStyle = "rgba(6,30,45,.85)";
            ctx.strokeText(B.stock, X + 9, by + 10);
            ctx.fillStyle = "#fff";
            ctx.fillText(B.stock, X + 9, by + 10);
            ctx.restore();
          }
        });
      }
    }

    // ===== REFUGE — tente → cabane → maison, sommeil, veillée, retour au port =====
    const hutState = { lvl: 0 },
      HUT_POS = {
        get x() {
          return PLACE.tente ? PLACE.tente.x : HOME.x - 168;
        },
        get y() {
          return PLACE.tente ? PLACE.tente.y : HOME.y - 96;
        },
      };
    const HUT_LV = [
      { name: "Tente", sleep: "répare 40 % de la coque" },
      {
        name: "Cabane",
        sleep: "répare toute la coque",
        cost: { "r:bois": 30, "r:pierre": 10, "r:planche": 6 },
      },
      {
        name: "Maison",
        sleep: "répare toute la coque et tu repars « bien reposé » (+10 % vitesse et dégâts pendant 5 min)",
        cost: { "r:planche": 20, "r:pierre": 20, "r:fer": 4 },
      },
    ];
    function dayP() {
      return (partie.dayT % DAY_LENGTH) / DAY_LENGTH;
    }
    function canSleep() {
      const p = dayP();
      return p >= 0.64 || p < 0.03;
    }
    function hutUpgrade(refresh = openHut) {
      const N = HUT_LV[hutState.lvl + 1];
      if (!N || !canPay(N.cost) || (!freePurchases() && (!PLACE.tente || !nearCraftPoint(HUT_POS)))) return;
      payCraft(N.cost);
      hutState.lvl++;
      if (wreckVisit.active && wreckVisit.building === "hut" && wreckVisit.scene === TENT_SCENE) {
        wreckVisit.scene = BUILDING_SCENE;
        wreckVisit.target = null;
      }
      popText(HUT_POS.x, HUT_POS.y - 30, N.name + " construite !", "255,230,150");
      buyFx();
      for (let i = 0; i < 18; i++)
        effects.push({
          x: HUT_POS.x + (Math.random() - 0.5) * 34,
          y: HUT_POS.y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 40,
          vy: -Math.random() * 40,
          life: 0.7,
          c: "200,170,120",
          r: 2.4,
        });
      saveGame();
      refresh();
    }
    function openHut() {
      const b = document.getElementById("hutBody");
      b.innerHTML = "";
      const L = HUT_LV[hutState.lvl];
      document.getElementById("hutTitle").textContent = "Ma " + L.name.toLowerCase();
      b.appendChild(
        shopRow(
          "Dormir jusqu’au matin",
          canSleep()
            ? "Le sommeil " + L.sleep + ". Ta production continue pendant la nuit."
            : "Tu pourras dormir le soir venu. Dormir " + L.sleep + ".",
          shopBtn("Dormir", canSleep(), sleepNow),
          canSleep() ? "" : "Reviens à la tombée du jour",
        ),
      );
      if (HUT_LV[hutState.lvl + 1])
        b.append(
          shopRow(
            "Agrandir le refuge",
            "Retrouve les plans de la cabane et de la maison dans Fabriquer.",
            shopBtn("Voir les plans", true, () => openCraft("build")),
          ),
        );
      else
        b.appendChild(
          shopRow(
            "Ta maison est terminée",
            "C’est ton refuge : un vrai toit au bout de chaque voyage.",
            null,
            "",
          ),
        );
      document.getElementById("hutEl").hidden = false;
      paused = true;
      touch = null;
    }
    document.getElementById("hutClose").addEventListener("click", () => {
      document.getElementById("hutEl").hidden = true;
      paused = false;
    });
    document.getElementById("hutEl").addEventListener("pointerdown", (e) => e.stopPropagation());
    function ensureHutFooting() {
      const is = foot.is;
      if (!foot.on || !is) return;
      const directions = Array.from({ length: 16 }, (_, i) => [
        Math.cos((i * Math.PI) / 8),
        Math.sin((i * Math.PI) / 8),
      ]);
      const clear = (x, y) =>
        walkable(is, x, y) &&
        directions.some(([dx, dy]) => {
          const mx = x + dx * 4,
            my = y + dy * 4,
            nx = x + dx * 8,
            ny = y + dy * 8;
          return (
            walkable(is, mx, my) &&
            walkable(is, nx, ny) &&
            canStep(is, x, y, mx, my) &&
            canStep(is, mx, my, nx, ny)
          );
        });
      const moveTo = (x, y) => {
        foot.x = x;
        foot.y = y;
        foot.goal = null;
        foot.approachCache = null;
        foot.moving = false;
        foot.stuck = 0;
        foot.lpx = x;
        foot.lpy = y;
      };
      for (const origin of [foot, foot.land, is]) {
        if (clear(origin.x, origin.y)) {
          moveTo(origin.x, origin.y);
          return;
        }
        for (const radius of [4, 8, 12, 18, 26, 38, 56, 80, 112, 156]) {
          for (const [dx, dy] of directions) {
            const x = origin.x + dx * radius,
              y = origin.y + dy * radius;
            if (clear(x, y)) {
              moveTo(x, y);
              return;
            }
          }
        }
      }
    }
    let sleeping = false;
    function sleepNow() {
      if (!canSleep() || sleeping) return;
      document.getElementById("hutEl").hidden = true;
      sleeping = true;
      paused = true;
      const F = document.getElementById("sleepFade");
      F.hidden = false;
      void F.offsetWidth;
      F.classList.add("on");
      if (audioCtx) {
        [
          [392, 0],
          [330, 0.5],
          [262, 1],
        ].forEach(([f, d]) => tone(f, 0.6, "sine", 0.03, d));
      }
      setTimeout(() => {
        const p = dayP(),
          skip = ((p >= 0.5 ? 1 : 0) + 0.03 - p) * DAY_LENGTH;
        partie.dayT += skip;
        bldTick(skip);
        FIRE.t = Math.max(0, FIRE.t - skip);
        const rep = hutState.lvl >= 1 ? 1 : 0.4;
        partie.boatHp = Math.min(hpMax(), partie.boatHp + hpMax() * rep);
        showHp();
        if (hutState.lvl >= 2) buffs.rest = 300;
        foot.goal = null;
        if (!wreckVisit.active || wreckVisit.building !== "hut") ensureHutFooting();
        try {
          updateSeason();
        } catch (_) {}
        saveGame();
        F.classList.remove("on");
        setTimeout(() => {
          F.hidden = true;
          sleeping = false;
          paused = false;
        }, 900);
        toast.textContent =
          "Bonjour ! " +
          (hutState.lvl >= 1 ? "Coque réparée" : "Coque en partie réparée") +
          (hutState.lvl >= 2 ? " · bien reposé" : "");
        toast.style.color = "#ffe9b0";
        biomeBannerT = 3;
        if (audioCtx) {
          [
            [523.25, 0],
            [659.25, 0.15],
            [783.99, 0.3],
          ].forEach(([f, d]) => tone(f, 0.35, "triangle", 0.04, d));
        }
      }, 1700);
    }
    function drawHut(ox, oy) {
      if (!PLACE.tente) return;
      const X = HUT_POS.x + ox,
        Y = HUT_POS.y + oy;
      if (X < -80 || Y < -80 || X > W + 80 || Y > H + 80) return;
      drawAtDepth(HUT_POS.x, HUT_POS.y + 12, 64, () => {
        if (hutState.lvl === 0) drawIsle("tent", X, Y, 56, 44, isleTent);
        else if (hutState.lvl === 1) {
          drawIsle("cabin", X, Y - 4, 54, 50, isleCabin);
          winGlow(X, Y - 4, [[-31, 7]], 0.3);
        } else {
          drawIsle("maison:2", X, Y - 8, 96, 86, isleMaison);
          winGlow(
            X,
            Y - 8,
            [
              [-47, 19],
              [49, 19],
            ],
            0.34,
          );
          smokeAt(HUT_POS.x + 16, HUT_POS.y - 8 - 38);
        }
        if (canSleep() && foot.on) {
          const by = Y - 48 + Math.sin(gameTime * 2) * 2;
          ctx.save();
          ctx.font = "800 13px Nunito, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.lineWidth = 3;
          ctx.strokeStyle = "rgba(6,30,45,.85)";
          ctx.strokeText("z z", X + 10, by);
          ctx.fillStyle = "#e8f0ff";
          ctx.fillText("z z", X + 10, by);
          ctx.restore();
        }
      });
    }
    // Veillée du soir : rester près du feu allumé le soir donne un bonus pour la prochaine sortie
    const campfireEvening = { k: 0, day: -1, mus: false };
    function veilleeTick(dt) {
      const ok =
        foot.on &&
        foot.is &&
        foot.is.home &&
        npcPhase() === "soir" &&
        Math.hypot(foot.x - CAMP.x, foot.y - CAMP.y) < 80 &&
        campfireEvening.day !== Math.floor(partie.dayT / DAY_LENGTH);
      if (!ok) {
        campfireEvening.k = Math.max(0, campfireEvening.k - dt * 0.5);
        return;
      }
      if (!campfireEvening.mus && campfireEvening.k < 0.05) {
        campfireEvening.mus = true;
        try {
          if (audioCtx && !(crew.playing > 0)) playShanty();
        } catch (_) {}
      }
      campfireEvening.k += dt / 20;
      if (campfireEvening.k >= 1) {
        campfireEvening.k = 0;
        campfireEvening.mus = false;
        campfireEvening.day = Math.floor(partie.dayT / DAY_LENGTH);
        buffs.rest = Math.max(buffs.rest || 0, 240);
        popText(CAMP.x, CAMP.y - 40, "Belle veillée ! Bien reposé", "255,215,140");
        for (const f of [...MARKET.folk, ...village.folk]) f.gest = 1.4;
        if (audioCtx) {
          [
            [523.25, 0],
            [659.25, 0.12],
            [783.99, 0.24],
            [1046.5, 0.38],
          ].forEach(([f, d]) => tone(f, 0.3, "triangle", 0.04, d));
        }
        saveGame();
      }
    }
    function drawVeillee(ox, oy) {
      if (campfireEvening.k <= 0.01) return;
      const X = CAMP.x + ox,
        Y = CAMP.y + oy - 50;
      ctx.save();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(6,30,45,.6)";
      ctx.beginPath();
      ctx.arc(X, Y, 10, 0, 7);
      ctx.stroke();
      ctx.strokeStyle = "#ffd06a";
      ctx.beginPath();
      ctx.arc(X, Y, 10, -Math.PI / 2, -Math.PI / 2 + campfireEvening.k * Math.PI * 2);
      ctx.stroke();
      ctx.font = "800 11px Nunito, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.fillText("♪", X, Y + 4);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(6,30,45,.85)";
      ctx.strokeText("Veillée", X, Y - 15);
      ctx.fillText("Veillée", X, Y - 15);
      ctx.restore();
      if (Math.random() < 0.02)
        popText(
          CAMP.x + (Math.random() - 0.5) * 50,
          CAMP.y - 20,
          Math.random() < 0.5 ? "♪" : "♫",
          "255,230,170",
        );
    }
    // Journal de bord : compare le carnet de pêche au départ et à l'arrivée.

    const tripCard = document.getElementById("tripCard"),
      tripJournal = document.getElementById("tripJournal");
    function tripFishSnapshot() {
      return SPECIES.map((_, i) => ({ n: partie.flog[i]?.n || 0, kg: partie.flog[i]?.bestKg || 0 }));
    }
    function tripNearPort() {
      return (
        !partie.sinking &&
        !mine.on &&
        (foot.on ? foot.is?.home && Math.hypot(foot.x - DOCK.x, foot.y - DOCK.y) < 260 : docked())
      );
    }
    function tripDiscover(island) {
      if (!partie.currentTrip || !island || island.home) return;
      const id = islands.indexOf(island);
      if (id < 0 || partie.visitedTripPlaces.has(id)) return;
      partie.visitedTripPlaces.add(id);
      partie.currentTrip.places.push(id);
    }
    function tripPlaceName(id) {
      const island = islands[id];
      const name =
        island === STARTER_WRECK
          ? "Première épave"
          : {
              coco: "Île aux cocotiers",
              ruines: "Île aux ruines",
              epave: "Île à l’épave",
              roche: "Île rocheuse",
            }[island.kind] || "Île";
      const dx = island.x - HOME.x,
        dy = island.y - HOME.y;
      const compass = ["E", "SE", "S", "SO", "O", "NO", "N", "NE"][
        (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8
      ];
      return name + " · " + BIOME_NAME[island.b] + " · " + compass;
    }
    function makeTripReport(start, current) {
      const report = { caught: 0, species: [], records: [], places: start.places.slice() };
      current.forEach(({ n, kg }, i) => {
        const before = start.fish[i] || { n: 0, kg: 0 };
        if (n <= before.n) return;
        report.caught += n - before.n;
        if (before.n === 0) report.species.push(i);
        if (before.n > 0 && kg > before.kg) report.records.push({ id: i, kg });
      });
      return report;
    }
    function tripTick() {
      const atPort = tripNearPort();
      // (2.6.292 : la pastille ne s'affiche plus en permanence au port, seulement au retour d'une sortie en mer ;
      // le journal reste dans Sac › Carnets)
      tripCard.hidden = !atPort || !!window.TITLE_ON || !tripCard.dataset.retour;
      if (window.TITLE_ON || paused || partie.sinking || mine.on) return;
      if (atPort && partie.currentTrip) {
        const report = makeTripReport(partie.currentTrip, tripFishSnapshot()),
          travelled = partie.currentTrip.travelled;
        partie.currentTrip = null;
        if (travelled || report.caught || report.places.length) {
          partie.lastTrip = report;
          tripCard.hidden = false;
          tripCard.dataset.retour = "1";
          tripCard.textContent = "Retour au port · Journal";
          for (const f of [...MARKET.folk, ...(partie.vStage >= 3 ? village.folk : [])]) f.gest = 1.4;
          saveGame();
        }
        return;
      }
      if (foot.on || atPort) return;
      if (!partie.currentTrip)
        partie.currentTrip = { fish: tripFishSnapshot(), places: [], travelled: false };
      if (Math.hypot(boat.x - HOME.x, boat.y - HOME.y) > HOME.r + 320) partie.currentTrip.travelled = true;
      for (const island of islands) {
        if (island.home) continue;
        const dx = boat.x - island.x,
          dy = boat.y - island.y;
        if (
          Math.hypot(dx, dy) < island.r + 250 &&
          Math.hypot(dx, dy) < radiusAt(island, Math.atan2(dy, dx)) + 145
        )
          tripDiscover(island);
      }
    }
    function renderTripJournal() {
      const { caught, species, records, places } = partie.lastTrip || {
        caught: 0,
        species: [],
        records: [],
        places: [],
      };
      document.getElementById("tripTotals").textContent = !partie.lastTrip
        ? "Préparer la prochaine sortie"
        : caught > 0
          ? caught + (caught === 1 ? " prise pendant la sortie" : " prises pendant la sortie")
          : "Aucune prise pendant la sortie";
      const entries = document.getElementById("tripEntries");
      entries.replaceChildren();
      const hints = document.createElement("section"),
        heading = document.createElement("h3");
      hints.className = "tripSection";
      heading.textContent = "Prochaine sortie";
      hints.append(heading);
      const notes = [];
      if (partie.VOYAGE.order) {
        const o = FISH_ORDERS[partie.VOYAGE.order.id];
        notes.push(fishOrderIndex() >= 0 ? "Commande prête à livrer au comptoir." : o.fish + " · " + o.hint);
      } else notes.push("Le comptoir propose des commandes de pêche ciblées.");
      if (partie.VOYAGE.mission) notes.push(seaMissionHint(partie.VOYAGE.mission));
      if (partie.VOYAGE.bounty === "ready") notes.push("Prime réussie · encaisse ta récompense au comptoir.");
      if (partie.VOYAGE.bounty === "active")
        notes.push(
          "Prime · Vaincs le requin de la première épave sans subir de dégâts, avec une coque à 100 %.",
        );
      if (parrot.quest >= 3)
        notes.push(
          parrot.name +
            " · Les bancs du récif se rassemblent dans les passes à marée descendante. Dans les abysses, scrute les éclats entre deux vagues.",
        );
      for (const place of places.slice(-2)) notes.push("À revisiter · " + tripPlaceName(place));
      for (const note of notes) {
        const row = document.createElement("p");
        row.className = "tripEntry";
        row.textContent = note;
        hints.append(row);
      }
      entries.append(hints);
      if (!partie.lastTrip) return;

      for (const [title, rows] of [
        ["Nouvelles espèces", species.map((id) => ({ id, name: SPECIES[id].name }))],
        ["Records battus", records.map(({ id, kg }) => ({ id, name: SPECIES[id].name, detail: fmtKg(kg) }))],
        ["Lieux découverts", places.map((id) => ({ name: tripPlaceName(id) }))],
      ]) {
        const section = document.createElement("section"),
          heading = document.createElement("h3");
        section.className = "tripSection";
        heading.textContent = title;
        section.append(heading);
        if (!rows.length) {
          const empty = document.createElement("small");
          empty.textContent = "Aucun pour cette sortie";
          section.append(empty);
        }
        for (const { id, name, detail } of rows) {
          const row = document.createElement("div"),
            label = document.createElement("div");
          row.className = "tripEntry";
          label.textContent = name;
          if (id !== undefined) row.append(thumbEl((g) => drawSpecies(g, 23, 23, 0.8, id, 0)));
          if (detail) {
            const stat = document.createElement("small");
            stat.textContent = detail;
            label.append(stat);
          }
          row.append(label);
          section.append(row);
        }
        entries.append(section);
      }
    }
    tripCard.addEventListener("pointerdown", (e) => e.stopPropagation());
    function openTripJournal() {
      if (paused || partie.sinking || mine.on) return;
      tune.hidden = true;
      renderTripJournal();
      tripJournal.hidden = false;
      paused = true;
      touch = null;
      tripCard.textContent = "Journal de bord";
      document.getElementById("tripWorkshop").hidden = !tripNearPort();
      document.getElementById("tripClose").focus();
    }
    tripCard.addEventListener("click", openTripJournal);
    document.getElementById("seaJournalBtn").addEventListener("click", openTripJournal);
    function closeTripJournal() {
      tripJournal.hidden = true;
      paused = false;
    }
    document.getElementById("tripClose").addEventListener("click", () => {
      closeTripJournal();
      tripCard.focus();
    });
    document.getElementById("tripBag").addEventListener("click", () => {
      closeTripJournal();
      openInv();
    });
    document.getElementById("tripWorkshop").addEventListener("click", () => {
      closeTripJournal();
      openCraft();
    });
    tripJournal.addEventListener("pointerdown", (e) => e.stopPropagation());
    tripJournal.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeTripJournal();
        tripCard.focus();
      }
    });
    function restoreTripJournal(data) {
      const places = (ids) =>
        Array.isArray(ids)
          ? [
              ...new Set(
                ids
                  .slice(0, islands.length)
                  .filter((id) => Number.isInteger(id) && islands[id] && !islands[id].home),
              ),
            ]
          : [];
      const species = (ids) =>
        Array.isArray(ids)
          ? [...new Set(ids.slice(0, SPECIES.length).filter((id) => Number.isInteger(id) && SPECIES[id]))]
          : [];
      const number = (n) => (Number.isFinite(n) && n >= 0 ? n : 0);
      partie.visitedTripPlaces = new Set(places(data?.visited));
      if (!data && fogOfWar.some(Boolean)) {
        islands.forEach((is, id) => {
          if (!is.home && fogOfWar[Math.floor(is.y / FOG_C) * FOG_N + Math.floor(is.x / FOG_C)])
            partie.visitedTripPlaces.add(id);
        });
      }
      const saved = data?.last;
      partie.lastTrip = saved
        ? {
            caught: number(saved.caught),
            places: places(saved.places),
            species: species(saved.species),
            records: Array.isArray(saved.records)
              ? saved.records
                  .slice(0, SPECIES.length)
                  .filter((r) => r && Number.isInteger(r.id) && SPECIES[r.id] && number(r.kg) > 0)
              : [],
          }
        : null;
      const active = data?.active;
      partie.currentTrip =
        active && Array.isArray(active.fish) && active.fish.length > 0 && active.fish.length <= SPECIES.length
          ? {
              fish: SPECIES.map((_, i) => ({ n: number(active.fish[i]?.n), kg: number(active.fish[i]?.kg) })),
              places: places(active.places),
              travelled: active.travelled === true,
            }
          : null;
      tripCard.textContent = "Journal de bord";
      delete tripCard.dataset.retour; // (lu : la pastille disparaît jusqu'au prochain retour)
    }

    // ===== VENDRE — vente rapide, objets protégés, prix du jour, troc =====

    function invOnly(id) {
      return partie.inventory.filter((x) => x.id === id).reduce((a, x) => a + x.n, 0);
    }
    function invTake(id, n) {
      for (let i = partie.inventory.length - 1; i >= 0 && n > 0; i--) {
        const x = partie.inventory[i];
        if (x.id !== id) continue;
        const k = Math.min(n, x.n);
        x.n -= k;
        n -= k;
        if (!x.n) partie.inventory.splice(i, 1);
      }
    }
    function dayNo() {
      return Math.floor(partie.dayT / DAY_LENGTH);
    }
    function demandIds() {
      const d = dayNo(),
        L = SELL_ORDER.filter(
          (id) =>
            SELLP[id] <= 12 &&
            !["r:brume", "r:fulgurite", "r:corail", "r:obsidienne", "r:givre"].includes(id),
        ),
        a = L[Math.floor(hash(d * 7 + 1, 31) * L.length)];
      let b = L[Math.floor(hash(d * 13 + 5, 7) * L.length)];
      if (b === a) b = L[(L.indexOf(a) + 5) % L.length];
      return [a, b];
    }
    function priceOf(id) {
      return (SELLP[id] || 0) * (demandIds().includes(id) ? 1.6 : 1) * (accHas("etoile") ? 1.1 : 1);
    }
    function demandTxt() {
      return demandIds()
        .map((id) => RESOURCES[id].name.toLowerCase())
        .join(" et ");
    }
    function sellHere() {
      return (
        castaway.selling ||
        docked() ||
        (foot.on && foot.is && foot.is.home && Math.hypot(foot.x - MARKET.x, foot.y - MARKET.y) < 150)
      );
    }
    function quickList() {
      const fish = [],
        res = [];
      partie.inventory.forEach((x, i) => {
        if (x.id[0] === "f" && !x.trophy && !partie.LOCKS["fish"]) fish.push(i);
        else if (SELLP[x.id] && !partie.LOCKS[x.id]) res.push(x.id);
      });
      return { fish, res: [...new Set(res)] };
    }
    function quickValue() {
      const Q = quickList();
      let v = 0;
      for (const i of Q.fish) v += fishPrice(partie.inventory[i]);
      for (const id of Q.res) v += Math.floor(invOnly(id) * priceOf(id));
      return v;
    }
    function quickSell() {
      if (!sellHere()) return 0;
      const Q = quickList();
      let v = 0;
      for (const id of Q.res) {
        const n = invOnly(id),
          g = Math.floor(n * priceOf(id));
        invTake(id, n);
        v += g;
      }
      for (let i = partie.inventory.length - 1; i >= 0; i--) {
        const x = partie.inventory[i];
        if (x.id[0] === "f" && !x.trophy && !partie.LOCKS["fish"]) {
          v += fishPrice(x);
          dailyProg("sell", fishPrice(x));
          partie.inventory.splice(i, 1);
        }
      }
      partie.gold += v;
      showGold();
      if (v > 0) {
        sellCoins();
        popText(foot.on ? foot.x : boat.x, (foot.on ? foot.y : boat.y) - 30, "+" + v + " or", "255,215,94");
      }
      saveGame();
      return v;
    }
    function toggleLock(id) {
      if (partie.LOCKS[id]) delete partie.LOCKS[id];
      else partie.LOCKS[id] = 1;
      if (audioCtx) tone(partie.LOCKS[id] ? 520 : 420, 0.06, "square", 0.02);
      saveGame();
    }

    function trocToday() {
      const d = dayNo(),
        idx = [];
      let k = 0;
      while (idx.length < 3 && k < 40) {
        const i = Math.floor(hash(d * 3 + k, 91) * TROC_POOL.length);
        if (!idx.includes(i)) idx.push(i);
        k++;
      }
      return idx;
    }
    function trocDo(i) {
      const O = TROC_POOL[i];
      if (partie.barter.day !== dayNo()) {
        partie.barter.day = dayNo();
        partie.barter.done = [];
      }
      if (partie.barter.done.includes(i) || !canPay(O.give)) return;
      const [gid, gn] = Object.entries(O.get)[0];
      if (!spaceFor(gid, gn)) {
        sayFull();
        return;
      }
      payCraft(O.give);
      addRes(gid, gn);
      firstGot(gid, MARKET.x, MARKET.y);
      partie.barter.done.push(i);
      buyFx();
      saveGame();
      openTroc();
    }
    function openTroc() {
      const b = document.getElementById("trocBody");
      b.innerHTML = "";
      document.getElementById("trocTitle").textContent = "Troc du jour";
      if (partie.barter.day !== dayNo()) {
        partie.barter.day = dayNo();
        partie.barter.done = [];
      }
      document.getElementById("trocNote").textContent =
        "Demandés aujourd’hui au comptoir : " +
        demandTxt() +
        " (prix ×1,6). Les offres changent chaque matin.";
      for (const i of trocToday()) {
        const O = TROC_POOL[i],
          [gid, gn] = Object.entries(O.get)[0],
          done = partie.barter.done.includes(i);
        b.appendChild(
          shopRow(
            RESOURCES[gid].name + " × " + gn,
            "Contre " +
              costTxt(O.give) +
              " · tu as " +
              Object.keys(O.give)
                .map((id) => resCount(id) + " " + RESOURCES[id].name.toLowerCase())
                .join(", "),
            shopBtn(done ? "Fait" : "Échanger", !done && canPay(O.give), () => trocDo(i)),
            done ? "Reviens demain pour une nouvelle offre" : "",
            gid,
          ),
        );
      }
      document.getElementById("trocEl").hidden = false;
      paused = true;
      touch = null;
    }
    document.getElementById("trocClose").addEventListener("click", () => {
      document.getElementById("trocEl").hidden = true;
      paused = false;
    });
    document.getElementById("trocEl").addEventListener("pointerdown", (e) => e.stopPropagation());

    // ===== VILLAGE — projets financés (puits → phare → chantier) et nouveaux habitants =====
    const harborProjects = { puits: false, phare: false, chantier: false };
    const PROJ_DEF = [
      {
        k: "puits",
        name: "Puits",
        et: 2,
