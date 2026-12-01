
function inIsland(is, x, y, k){return merWorld_inIsland(is, x, y, k, radiusAt);}
    // obstacles de l'île principale : cabane, étals, feu de camp, mine, maisons
    function footObstacles(all) {
      const fk = (all ? 1 : 0) + "|" + partie.vStage + "|" + workbench.lvl;
      if (FOB && FOBk === fk) return FOB;
      const R = HOME.r,
        o = [
          [CAMP.x, CAMP.y, 25],
          [MINE.x, MINE.y, 16],
        ];
      for (const st of MARKET.stalls)
        if (st.k !== "atelier" || workbench.lvl)
          o.push([st.x, st.y, 17 * (st === SHOP_STALL ? SHOP_HULL_SCALE : 1)]);
      if (partie.vStage >= 3) o.push([village.well.x, village.well.y, 14]);
      if (partie.vStage >= 4) o.push([village.light.x, village.light.y, 13]);
      if (partie.vStage >= 5) o.push([village.yard.x, village.yard.y, 34]);
      FOBk = fk;
      FOB = o;
      return o;
    } // Seulement ce qui est réellement posé
    function blocked(x, y, m) {
      for (const d of partie.decorations)
        if (DECO_DEF[d.k].block && Math.hypot(x - d.x, y - d.y) < DECO_DEF[d.k].r * 0.8 + (m || 0))
          return true;
      if (PLACE.tente && Math.hypot(x - HUT_POS.x, y - HUT_POS.y) < (hutState.lvl === 2 ? 32 : 26) + (m || 0))
        return true;
      for (const k of bldActifs())
        if (buildings[k].built) {
          const P = bldPos(k);
          if (Math.hypot(x - P.x, y - P.y) < 26 + (m || 0)) return true;
        }
      if (STORE.built && Math.hypot(x - STORE_POS.x, y - STORE_POS.y) < 20 + (m || 0)) return true;
      // décor des biomes (palétuviers, troncs couchés, barque, flaques) : js/17b-decor-biomes.js
      if (decorBloque(x, y, m || 0)) return true;
      if (oven.built && Math.hypot(x - OVEN_POS.x, y - OVEN_POS.y) < 17 + (m || 0)) return true;
      return footObstacles().some(([ox2, oy2, r]) => Math.hypot(x - ox2, y - oy2) < r + (m || 0));
    }
    function walkable(is, x, y) {
      if (blocked(x, y, 3)) return false;
      if (inIsland(is, x, y, 0.92) || onPier(x, y)) return true;
      return (
        Number.isFinite(wadingProgress(is, x, y)) &&
        (mayWade() ||
          (foot.on &&
            foot.is === is &&
            !inIsland(is, foot.x, foot.y, 0.92) &&
            Number.isFinite(wadingProgress(is, foot.x, foot.y))))
      );
    }
    const ECART_BUISSON = 36; // distance mini entre un objet à ramasser et un buisson à baies
    function spawnGround(is) {
      const day = Math.floor(partie.dayT / DAY_LENGTH);
      if (is.groundDay === day) return;
      is.groundDay = day;
      is.ground = (is.ground || []).filter((g) => g.k === "wood");
      const s2 = season(),
        n = is.home ? 14 + ((Math.random() * 4) | 0) : 5 + ((Math.random() * 4) | 0);
      if (is.home)
        for (const [dx, dy, k] of [
          [-160, 70, "iron"],
          [-112, 78, "iron"],
          [-73, 86, "iron"],
          [35, 64, "branch"],
          [-12, 68, "branch"],
          [-170, 34, "branch"],
          [-83, 49, "stone"],
          [-150, 88, "stone"],
          [-110, 112, "stone"],
        ]) {
          let x = is.x + dx,
            y = is.y + dy;
          // 2.6.262 : écarté d'une touffe d'herbes hautes (elle cachait l'objet et sa pastille)
          const hb = herbeProche(x, y, 30);
          if (hb) {
            const a = hb.e ? Math.atan2(y - hb.y, x - hb.x) : 0;
            x = hb.x + Math.cos(a) * 30;
            y = hb.y + Math.sin(a) * 30;
          }
          // 2.6.251 : écarté d'un buisson à baies trop proche (sa pastille se collait au buisson)
          for (const b of WILD_BUSHES) {
            const d = Math.hypot(x - b.x, y - b.y);
            if (d < ECART_BUISSON) {
              const a = d ? Math.atan2(y - b.y, x - b.x) : 0;
              x = b.x + Math.cos(a) * ECART_BUISSON;
              y = b.y + Math.sin(a) * ECART_BUISSON;
            }
          }
          if (walkable(is, x, y))
            is.ground.push({
              x,
              y,
              k,
              n: k === "branch" ? 4 : k === "stone" ? 2 : 1,
              ph: 0,
              shiny: k === "stone" && pierreBrillante(),
            });
        }
      for (let k = 0; k < n * 3 && is.ground.length < n; k++) {
        const a = Math.random() * 7,
          r = Math.sqrt(Math.random()) * 0.86,
          R = radiusAt(is, a) * r,
          x = is.x + Math.cos(a) * R,
          y = is.y + Math.sin(a) * R;
        if (
          blocked(x, y, 6) ||
          (is.home && WILD_BUSHES.some((b) => Math.hypot(x - b.x, y - b.y) < ECART_BUISSON)) ||
          (is.home && herbeProche(x, y, 30)) ||
          (is.home &&
            (BLD_ORDER.some((k) => {
              const P = bldPos(k);
              return Math.hypot(x - P.x, y - P.y) < 40;
            }) ||
              Math.hypot(x - HUT_POS.x, y - HUT_POS.y) < 42))
        )
          continue;
        if (is.home && r < 0.78) {
          const kind = ["stone", "branch", "branch", "herb", "flower", "flower"][(Math.random() * 6) | 0];
          is.ground.push({
            x,
            y,
            k: kind,
            ph: Math.random() * 7,
            shiny: kind === "stone" && pierreBrillante(),
          });
          continue;
        } // Cailloux, branches, herbes et fleurs sur la plaine
        const opts = ["stone"];
        if (is.b === 0 || is.b === 1) {
          if (r > 0.6) opts.push("shell", "shell");
          if (s2 === 0) opts.push("flower", "flower");
          if (is.b === 1 || s2 === 2) opts.push("mush", "mush");
        }
        if (is.b === 2) opts.push("stone");
        if (is.b === 3) opts.push("stone", "stone");
        const kind = opts[(Math.random() * opts.length) | 0];
        is.ground.push({
          x,
          y,
          k: kind,
          ph: Math.random() * 7,
          shiny: kind === "stone" && pierreBrillante(),
        });
      }
    }
    function pierreBrillante() {
      return Math.random() * REGLAGES.recolte.pierreBrillanteUnSur < 1;
    }
    function disembark(is) {
      // sortie de l'eau : une onde, puis quelques secondes de pas mouillés (vie de l'eau)
      foot.mouille = REGLAGES.vieDeLEau.empreintesSecondes;
      setNavalTarget(null);
      shoreTarget = null;
      const atDock = is.home && docked();
      if (!is.home) tripDiscover(is);
      shoreMusket = null;
      if (is.home) {
        for (const k of Object.keys(homeHarvestSummary)) homeHarvestSummary[k] = 0;
        homeHarvestUntil = 0;
      }
      wantCard("etals");
      document.body.classList.add("onfoot");
      const a = Math.atan2(boat.y - is.y, boat.x - is.x),
        R = radiusAt(is, a) * 0.86;
      foot.on = true;
      foot.is = is;
      if (atDock) {
        foot.x = DOCK.x - 10;
        foot.y = HOME.y;
        foot.a = Math.PI;
      } else {
        foot.x = is.x + Math.cos(a) * R;
        foot.y = is.y + Math.sin(a) * R;
        foot.a = a + Math.PI;
      }
      footClearOfTrees();
      if (crew.playing > 0) {
        crew.playing = 0;
        stopShanty();
      }
      foot.land = { x: foot.x, y: foot.y, port: atDock };
      foot.goal = null;
      if (is === STARTER_WRECK && memoryAtLowTide()) {
        const P = wreckAccessPoint(),
          r = radiusAt(is, a) * 0.91;
        const x = is.x + Math.cos(a) * r,
          y = is.y + Math.sin(a) * r;
        if (Math.abs(angDiff(a, P.a)) < 0.25 && walkable(is, x, y))
          foot.land = { x: (foot.x = x), y: (foot.y = y), port: false };
      }
      if (!walkable(is, foot.x, foot.y)) {
        const dx = is.x - foot.x,
          dy = is.y - foot.y,
          L = Math.hypot(dx, dy) || 1;
        for (let k = 2; k < 200; k += 2) {
          const qx = foot.x + (dx / L) * k,
            qy = foot.y + (dy / L) * k;
          if (walkable(is, qx, qy)) {
            foot.x = qx;
            foot.y = qy;
            break;
          }
        }
        foot.land = { x: foot.x, y: foot.y, port: atDock };
      } // Toujours débarquer sur un sol praticable
      boat.vx = boat.vy = 0;
      burnT = poisonT = inkT = 0;
      crew.st = "foot";
      foot.approachCache = null;
      ensureTrees(is);
      if (!is.planted) is.planted = [];
      spawnGround(is);
      parrotBury(is);
      wantCard("iles");
      if (!is.home) ondeEau(foot.x, foot.y, 1.2);
      if (audioCtx) tone(520, 0.08, "sine", 0.05);
    }
    function embark() {
      if (originNeedsRaft()) return;
      if (partie.origin) partie.origin.boarded = true;
      setNavalTarget(null);
      shoreTarget = null;
      endTreePlanting();
      shoreMusket = null;
      if (decoMode) decoEnd();
      document.body.classList.remove("onfoot");
      foot.on = false;
      foot.axeStroke = null;
      foot.swing = 0;
      PRINTS.length = 0;
      foot.lpx = undefined;
      foot.goal = null;
      foot.approachCache = null;
      crew.st = "boat";
      crew.dock = -99;
      if (audioCtx) tone(620, 0.08, "sine", 0.05);
      saveGame();
    }
    // touffe d'herbes du feu encore fauchée (elle repousse après REGLAGES.decor.ilePrincipale.herbesRepousse jours)
    const herbeCoupeeIci = (n) => {
      const t = partie.herbesFauchees[n];
      return t != null && partie.dayT - t < DAY_LENGTH * REGLAGES.decor.ilePrincipale.herbesRepousse;
    };
    function footTargets() {
      const is = foot.is,
        out = [];
      const memory = memoryTarget(is);
      if (memory) out.push(memory);
      const bench = fieldBenches[islands.indexOf(is)];
      if (bench) out.push({ k: "bench", x: bench.x, y: bench.y });
      if (is.home) {
        for (const b of WILD_BUSHES) if (!b.uprooted) out.push({ k: "berry", o: b, x: b.x, y: b.y });
        out.push({ k: "fire", x: CAMP.x, y: CAMP.y });
        out.push({ k: "store", x: STORE_POS.x, y: STORE_POS.y });
        // herbes hautes à faucher autour du feu, dès qu'on a une faux (2.6.252)
        if (toolWear.faux >= 0)
          for (const q of is.decorB || [])
            if (q.fauche != null && !herbeCoupeeIci(q.fauche)) out.push({ k: "herbe", o: q, x: q.x, y: q.y });
      }
      if (oven.built) out.push({ k: "oven", ...ovenPosition() });
      if (harborProjects.chantier) out.push({ k: "yard", x: village.yard.x, y: village.yard.y });
      {
        const seeds = resCount("r:pousse") > 0;
        for (const tr of is.trees || []) {
          if (tr.uprooted) continue;
          if (treeAlive(tr)) out.push({ k: "tree", o: tr, x: tr.bx, y: tr.by });
          else if (seeds && !(tr.fall > 0)) out.push({ k: "stump", o: tr, x: tr.bx, y: tr.by });
        }
      }
      for (const pl of is.planted || []) out.push({ k: "plant", o: pl, x: pl.x, y: pl.y });
      for (const g of is.ground || []) out.push({ k: "ground", o: g, x: g.x, y: g.y });
      return out;
    }
    function footAct(tg) {
      const is = foot.is;
      if (tg.k === "originRaft") {
        openOriginRepair();
        return;
      }
      if (tg.k === "originSalvage") {
        takeOriginSalvage();
        return;
      }
      if (tg.k === "forge") {
        actForge();
        return;
      }
      if (tg.k === "shopEntrance") {
        enterShopInterior();
        return;
      }
      if (tg.k === "whaleRescue") {
        whaleRescueStep(tg);
        return;
      }
      if (tg.k === "relic") {
        collectWorldRelic(tg);
        return;
      }
      if (tg.k === "shoalCache") {
        collectShoalCache(tg);
        return;
      }
      if (tg.k === "raftMemory") {
        collectRaftMemory(tg);
        return;
      }
      if (tg.k === "barquePlan") {
        partie.barquePlan = true;
        saveGame();
        victory("PLAN DE BARQUE", "Présente-le au chantier naval");
        return;
      }
      if (tg.k === "parrotQuest") {
        openParrotQuestDialog();
        return;
      }
      if (uprootMode && ["tree", "stump", "berry", "plant"].includes(tg.k)) {
        uprootMode = false;
        if (!toolUsable("shovel")) {
          popText(foot.x, foot.y - 20, "Il faut une pelle en état", "255,220,180");
          return;
        }
        if (tg.k === "plant") {
          const i = is.planted.indexOf(tg.o);
          if (i < 0) return;
          is.planted.splice(i, 1);
        } else {
          tg.o.uprooted = true;
          tg.o.fall = 0;
        }
        popText(tg.x, tg.y - 22, "Déraciné", "255,220,180");
        wearTool("shovel");
        saveGame();
        return;
      }
      if (tg.k === "stump") return;
      if (tg.k === "herbe") {
        if (!toolUsable("faux")) {
          popText(foot.x, foot.y - 20, "Faux à réparer", "255,220,180");
          return;
        }
        if (herbeCoupeeIci(tg.o.fauche)) return;
        partie.herbesFauchees[tg.o.fauche] = partie.dayT || 0.001;
        lootRes(tg.x, tg.y - 18, "r:herbe", 2);
        if (audioCtx) tone(1250, 0.06, "triangle", 0.04);
        wearTool("faux");
        saveGame();
        return;
      }
      if (tg.k === "ground") {
        const g = tg.o,
          i = is.ground.indexOf(g);
        if (i < 0) return;
        if (false)
          popText(
            g.x,
            g.y - 17,
            g.k === "stone"
              ? "Pierre"
              : g.k === "mush"
                ? "Champignon"
                : g.k === "flower"
                  ? "Fleur"
                  : g.k === "wood" || g.k === "branch"
                    ? "Bois"
                    : g.k === "herb"
                      ? "Herbes"
                      : "Trouvaille",
            "235,225,160",
          );
        if (g.k === "shell" || g.k === "coin" || g.k === "rareshell") {
          const v =
            g.k === "rareshell"
              ? 10 + ((Math.random() * 7) | 0)
              : g.k === "coin"
                ? 4 + ((Math.random() * 5) | 0)
                : 3 + ((Math.random() * 4) | 0);
          partie.gold += v;
          showGold();
          popText(g.x, g.y - 8, "+" + v + " or", "255,215,94");
        } else {
          const id = {
              iron: "r:fer",
              stone: "r:pierre",
              mush: "r:champi",
              flower: "r:fleur",
              sprout: "r:pousse",
              wood: "r:bois",
              branch: "r:bois",
              herb: "r:herbe",
            }[g.k],
            n = g.shiny ? REGLAGES.recolte.pierresBrillante : g.n || 1;
          if (!spaceFor(id, n)) {
            if (fullMsgT <= 0) sayFull();
            return;
          }
          lootRes(g.x, g.y, id, n);
          homeHarvestNotice(id, n);
          if (g.shiny) {
            popText(g.x, g.y - 22, "Pierre brillante !", "220,200,255");
            if (Math.random() * REGLAGES.recolte.amethysteUnSur < 1 && spaceFor("r:amethyste", 1))
              lootRes(g.x, g.y - 30, "r:amethyste", 1);
          }
        }
        is.ground.splice(i, 1);
        if (audioCtx) tone(980, 0.06, "sine", 0.04);
        return;
      }
      if (tg.k === "hut") {
        enterIslandBuilding("hut");
        return;
      }
      if (tg.k === "house" || tg.k === "light") {
        enterIslandBuilding(tg.k);
        return;
      }
      if (tg.k === "mine2") {
        audio();
        openMine2Menu(tg.id);
        return;
      }
      if (tg.k === "proj") {
        audio();
        openCraft("build");
        return;
      }
      if (tg.k === "bld") {
        if (tg.b === "ruche") {
          audio();
          bldCollect(tg.b);
          openIsle();
        } else enterIslandBuilding(tg.b);
        return;
      }
      if (tg.k === "yard") {
        enterIslandBuilding("yard");
        return;
      }
      if (tg.k === "npc") {
        openVillageTalk(tg.who);
        return;
      }
      if (tg.k === "merch") {
        audio();
        if (merchPresent()) openDaily();
        else {
          toast.textContent = "Le marin revient au matin";
          toast.style.color = "#ffe9b0";
          biomeBannerT = 2;
        }
        return;
      }
      if (tg.k === "store") {
        storeTap();
        return;
      }
      if (tg.k === "oven") {
        ovenTap();
        return;
      }
      if (tg.k === "fire") {
        audio();
        openFire();
        return;
      }
      if (tg.k === "bench") {
        audio();
        openCraft();
        return;
      }
      if (tg.k === "berry") {
        const b = tg.o;
        if (b.ripeAt > partie.dayT) {
          popText(b.x, b.y - 24, "Les baies repoussent", "226,245,187");
          return;
        }
        if (!spaceFor("r:baie", 2)) {
          sayFull();
          return;
        }
        lootRes(b.x, b.y, "r:baie", 2);
        b.ripeAt = partie.dayT + fruitT();
        if (audioCtx) tone(760, 0.08, "sine", 0.05);
        saveGame();
        return;
      }
      if (tg.k === "plant") {
        const pl = tg.o;
        if (partie.dayT - pl.at < DAY_LENGTH) return;
        if (treeGrow(pl) >= 1) {
          if (!spaceFor("r:fruit", 2)) {
            sayFull();
            return;
          }
          lootRes(pl.x, pl.y, "r:fruit", 2);
          homeHarvestNotice("r:fruit", 2);
          pickTree(pl);
        }
        return;
      }
      const tr = tg.o;
      const stg = treeStage(tr),
        mxh = TREE_STG_HP[stg];
      if (tr.hp > mxh) tr.hp = mxh;
      if ((is.b === 0 || is.b === 1) && stg === 2 && treeGrow(tr) >= 1 && spaceFor("r:fruit", 2)) {
        lootRes(tr.x, tr.y, "r:fruit", 2);
        homeHarvestNotice("r:fruit", 2);
        pickTree(tr);
        tr.shk = 1;
        if (audioCtx) tone(760, 0.08, "sine", 0.05);
        return;
      }
      if (!treeAlive(tr)) return;
      foot.goal = tg;
      if (toolUsable("axe")) {
        foot.swing = AXE_SWING_TIME;
        foot.axeStroke = {
          target: tg,
          island: is,
          heading: Math.atan2(tr.by - foot.y, tr.bx - foot.x),
          hit: false,
        };
      } else {
        foot.swing = 1.15;
        hitTree(tg, false);
      }
    }
    const AXE_SWING_TIME = 0.6,
      AXE_IMPACT = 0.62;
    function updateAxeStroke() {
      const stroke = foot.axeStroke;
      if (!stroke) return;
      const target = stroke.target;
      if (
        stroke.island !== foot.is ||
        (!stroke.hit && (foot.goal !== target || !treeAlive(target.o) || !toolUsable("axe")))
      ) {
        foot.axeStroke = null;
        foot.swing = 0;
        return;
      }
      if (!stroke.hit && foot.swing <= AXE_SWING_TIME * (1 - AXE_IMPACT)) {
        stroke.hit = true;
        hitTree(target, true);
      }
      if (foot.swing <= 0) foot.axeStroke = null;
    }
    function hitTree(tg, withAxe) {
      const tr = tg.o,
        is = foot.is,
        stg = treeStage(tr),
        mxh = TREE_STG_HP[stg];
      tr.shk = 1;
      tr.hp -= withAxe ? 2 : 1;
      tr.hitT = gameTime;
      if (tr.hp > 0)
        popText(
          tr.x,
          tr.y - 20,
          (tr.ancient && stg === 2 ? "Arbre ancien" : TREE_STG_NAME[stg]) + " · " + (mxh - tr.hp) + "/" + mxh,
          "249,216,167",
        );
      if (audioCtx) noise(0.08, 0.1, withAxe ? 1050 : 1400);
      for (let k = 0; k < (withAxe ? 10 : 4); k++)
        effects.push({
          x: tr.bx + (Math.random() - 0.5) * 6,
          y: tr.by - 10 + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 94,
          vy: -15 - Math.random() * 55,
          life: 0.36 + Math.random() * 0.17,
          c: k % 2 ? "232,182,111" : "172,112,64",
          r: (k % 3) + 1,
        });
      if (tr.hp <= 0) {
        tr.cut = partie.dayT || 0.001;
        tr.fall = stg === 0 ? 0 : 1;
        tr.fallS = 0.25 + 0.75 * treeG(tr);
        const ancien = tr.ancient && stg === 2;
        // (plus de texte « Arbre abattu ! » : l'icône vole vers le sac et le bilan s'affiche en haut ;
        // l'arbre ancien garde son message, il est rare)
        if (ancien) popText(tr.x, tr.y - 28, "Arbre ancien abattu !", "248,220,162");
        const w = ancien ? REGLAGES.recolte.boisArbreAncien : TREE_STG_WOOD[stg];
        if (ancien && spaceFor("r:resine", REGLAGES.recolte.resineArbreAncien))
          lootRes(tr.x, tr.y - 30, "r:resine", REGLAGES.recolte.resineArbreAncien);
        if (stg === 2) surpriseRecolte(tr.x, tr.y);
        if (spaceFor("r:bois", w)) {
          lootRes(tr.x, tr.y, "r:bois", w);
          homeHarvestNotice("r:bois", w);
        } else {
          sayFull();
          (is.ground || (is.ground = [])).push({
            k: "wood",
            n: w,
            x: tr.x + (foot.x < tr.x ? -10 : 10),
            y: tr.y + 12,
            ph: Math.random() * 6,
          });
        }
        {
          const ns = stg === 2 ? (Math.random() < 0.5 ? 2 : 1) : stg === 1 ? 1 : 0;
          if (ns) {
            if (spaceFor("r:pousse", ns)) lootRes(tr.x, tr.y - 14, "r:pousse", ns);
            else
              (is.ground || (is.ground = [])).push({
                k: "sprout",
                n: ns,
                x: tr.x + 9,
                y: tr.y + 14,
                ph: Math.random() * 6,
              });
          }
        }
        if (audioCtx) noise(0.4, 0.12, 300);
      }
      if (tr.hp <= 0 && foot.goal === tg) foot.goal = null;
      if (withAxe) wearTool("axe");
      if (!foot.goal) saveGame();
    }

    const treePlantBar = document.createElement("div");
    treePlantBar.style.cssText =
      "display:none;position:fixed;left:10px;right:10px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:60;background:#12283c;color:#fff4d7;border-radius:16px;padding:12px;gap:8px;flex-wrap:wrap;box-shadow:0 6px 18px #0006";
    treePlantBar.innerHTML =
      '<div id="treePlantHint" role="status" style="flex:1 1 100%"></div><button type="button" class="sell" style="flex:1;min-height:44px">Planter ici</button><button type="button" class="sell alt" style="min-height:44px">Annuler</button>';
    document.body.appendChild(treePlantBar);
    const [treePlantOk, treePlantCancel] = treePlantBar.querySelectorAll("button");
    const treePlantHint = document.getElementById("treePlantHint");
    treePlantBar.addEventListener("pointerdown", (e) => e.stopPropagation());
    treePlantOk.addEventListener("click", confirmTreePlanting);
    treePlantCancel.addEventListener("click", endTreePlanting);
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && plantMode) endTreePlanting();
    });
    document.getElementById("invPlant").addEventListener("click", () => {
      if (partie.inventory[invSel]?.id !== "r:pousse" || !canPlantOnFoot() || !invOnly("r:pousse")) return;
      document.getElementById("invClose").click();
      foot.goal = null;
      uprootMode = false;
      plantMode = { is: foot.is, spot: null };
      treePlantBar.style.display = "flex";
      treePlantHint.textContent = "Touche le sol pour choisir où planter.";
      treePlantOk.disabled = true;
    });
    function canPlantOnFoot() {
      return foot.on && foot.is && !mine.on && !decoMode && !placing;
    }
    function endTreePlanting() {
      plantMode = null;
      treePlantBar.style.display = "none";
    }
    function treePlantSpot(is, x, y) {
      const stump = (is.trees || []).find(
        (tr) => tr.cut && !tr.uprooted && !(tr.fall > 0) && Math.hypot(tr.bx - x, tr.by - y) < 14,
      );
      if (stump) {
        x = stump.bx;
        y = stump.by;
      }
      const valid =
        inIsland(is, x, y, 0.8) &&
        !blocked(x, y, 10) &&
        !footTargets().some((o) => (!stump || o.o !== stump) && Math.hypot(o.x - x, o.y - y) < 20);
      return { x, y, stump, valid };
    }
    function selectPlantSpot(x, y) {
      const spot = treePlantSpot(plantMode.is, x, y);
      plantMode.spot = spot;
      treePlantOk.disabled = !spot.valid;
      treePlantHint.textContent = spot.valid
        ? "Emplacement choisi. Confirme pour planter."
        : "Choisis un espace libre à l’intérieur de l’île.";
    }
    function confirmTreePlanting() {
      if (!plantMode || !canPlantOnFoot() || foot.is !== plantMode.is || !invOnly("r:pousse")) {
        endTreePlanting();
        return;
      }
      if (!plantMode.spot) return;
      const { x, y } = plantMode.spot;
      selectPlantSpot(x, y);
      if (!plantMode.spot.valid) return;
      const { stump } = plantMode.spot;
      const is = foot.is;
      ensureTrees(is);
      removeRes("r:pousse", 1);
      endTreePlanting();
      if (stump) {
        treeReplant(stump);
        popText(x, y - 12, "Graine plantée sur la souche", "140,220,110");
        if (audioCtx) tone(660, 0.1, "triangle", 0.05);
        saveGame();
        return;
      }
      const h = is.size / 2,
        lx = x - is.x + h,
        ly = y - is.y + h,
        s = 0.85 + Math.random() * 0.3;
      const crown = [lx, ly, s, Math.random() * 6, Math.random() * 7, lx, ly];
      (is.xt || (is.xt = [])).push(crown);
      is.crowns.push(crown);
      const tr = {
        x,
        y,
        bx: x,
        by: y,
        s0: s,
        v: is.trees.length % 4,
        j: is.b === 1 ? 1 : 0,
        biome: is.b,
        home: !!is.home,
        hp: TREE_STG_HP[0],
        hitT: -1e9,
        cut: 0,
        pt: partie.dayT || 0.001,
        ripeAt: 0,
        growT: FRUIT_T,
        shk: 0,
        fall: 0,
      };
      is.trees.push(tr);
      treeSync(tr);
      popText(x, y - 10, "Graine plantée", "140,220,110");
      if (audioCtx) tone(660, 0.1, "triangle", 0.05);
      saveGame();
    }
    // Trouver un point d'approche marchable pour les bâtiments sur l'île principale.
    const SHIPYARD_REACH = 56;
    function shipyardApproach(goal) {
      const { is, x: startX, y: startY } = foot;
      let best = null,
        bestCost = Infinity;
      for (const radius of [SHIPYARD_REACH - 6, SHIPYARD_REACH - 12]) {
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12,
            x = goal.x + Math.cos(a) * radius,
            y = goal.y + Math.sin(a) * radius;
          if (!walkable(is, x, y)) continue;
          const distance = Math.hypot(x - startX, y - startY);
          const steps = Math.ceil(distance / 8);
          let clear = true;
          for (let step = 1; step < steps; step++) {
            const f = step / steps;
            if (!walkable(is, startX + (x - startX) * f, startY + (y - startY) * f)) {
              clear = false;
              break;
            }
          }
          const cost = distance + (clear ? 0 : 1000);
          if (cost < bestCost) {
            best = { x, y };
            bestCost = cost;
          }
        }
      }
      return best;
    }
    function homeApproach(goal) {
      if (goal.k === "shopEntrance" && onPier(foot.x, foot.y) && !inIsland(foot.is, foot.x, foot.y, 0.86)) {
        return { x: HOME.x + radiusAt(foot.is, 0) * 0.79, y: HOME.y };
      }
      if (
        !foot.is?.home ||
        ![
          "fire",
          "store",
          "oven",
          "npc",
          "stall",
          "mine",
          "bld",
          "hut",
          "house",
          "light",
          "proj",
          "shopEntrance",
        ].includes(goal.k)
      )
        return goal;
      const reach = ["bld", "hut", "house", "light", "proj"].includes(goal.k)
        ? 38
        : goal.k === "fire"
          ? 40
          : goal.k === "npc"
            ? 24
            : goal.k === "store"
              ? 24
              : goal.k === "oven"
                ? 28
                : 14; // Rayons plus grands que les obstacles agrandis
      if (Math.hypot(goal.x - foot.x, goal.y - foot.y) <= reach) return goal;
      const cx = Math.round(foot.x / 14),
        cy = Math.round(foot.y / 14),
        cache = foot.approachCache;
      if (
        cache &&
        cache.goal === goal &&
        cache.cx === cx &&
        cache.cy === cy &&
        Math.hypot(cache.x - foot.x, cache.y - foot.y) > 7
      )
        return cache;
      let best = null,
        score = Infinity;
      for (const radius of [reach * 0.72, reach * 0.92])
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8,
            x = goal.x + Math.cos(a) * radius,
            y = goal.y + Math.sin(a) * radius;
          if (!walkable(foot.is, x, y)) continue;
          const d = Math.hypot(x - foot.x, y - foot.y),
            mx = (x + foot.x) * 0.5,
            my = (y + foot.y) * 0.5;
          const cost = d + (walkable(foot.is, mx, my) ? 0 : 55);
          if (cost < score) {
            score = cost;
            best = { x, y };
          }
        }
      foot.approachCache = best ? { ...best, goal, cx, cy } : null;
      return best || goal;
    }
    // « toucher pour aller » calcule un vrai chemin autour des obstacles, comme dans la mine.
    function islandPath(is, x0, y0, x1, y1) {
      const C = 8,
        pad = 220,
        minX = Math.min(x0, x1) - pad,
        minY = Math.min(y0, y1) - pad,
        cols = Math.ceil((Math.max(x0, x1) + pad - minX) / C),
        rows = Math.ceil((Math.max(y0, y1) + pad - minY) / C);
      const cx = (i) => minX + (i % cols) * C + C / 2,
        cy = (i) => minY + Math.floor(i / cols) * C + C / 2,
        idx = (x, y) => Math.floor((y - minY) / C) * cols + Math.floor((x - minX) / C);
      const start = idx(x0, y0),
        walk = new Map(),
        isWalk = (i) => {
          let v = walk.get(i);
          if (v === undefined) {
            v = walkable(is, cx(i), cy(i));
            walk.set(i, v);
          }
          return v;
        };
      const gS = new Map([[start, 0]]),
        from = new Map(),
        open = [[Math.hypot(x1 - x0, y1 - y0), start]],
        closed = new Set();
      let best = start,
        bestH = Math.hypot(x1 - x0, y1 - y0),
        n = 0;
      const D = [
        [1, 0, 1],
        [-1, 0, 1],
        [0, 1, 1],
        [0, -1, 1],
        [1, 1, 1.414],
        [1, -1, 1.414],
        [-1, 1, 1.414],
        [-1, -1, 1.414],
      ];
      while (open.length && n < 14000) {
        let k = 0;
        for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i;
        const cur = open.splice(k, 1)[0][1];
        if (closed.has(cur)) continue;
        closed.add(cur);
        n++;
        const px = cx(cur),
          py = cy(cur),
          h = Math.hypot(x1 - px, y1 - py);
        if (h < bestH) {
          bestH = h;
          best = cur;
        }
        if (h < C * 1.2) break;
        const ci = cur % cols,
          cj = Math.floor(cur / cols);
        for (const [di, dj, w] of D) {
          const ni = ci + di,
            nj = cj + dj;
          if (ni < 0 || nj < 0 || ni >= cols || nj >= rows) continue;
          const nb = nj * cols + ni;
          if (closed.has(nb) || !isWalk(nb)) continue;
          if (di && dj && (!isWalk(cj * cols + ni) || !isWalk(nj * cols + ci))) continue;
          if (!canStep(is, px, py, cx(nb), cy(nb))) continue;
          const g2 = gS.get(cur) + w * C;
          if (g2 >= (gS.get(nb) ?? Infinity)) continue;
          gS.set(nb, g2);
          from.set(nb, cur);
          open.push([g2 + Math.hypot(x1 - cx(nb), y1 - cy(nb)), nb]);
        }
      }
      if (best === start) return null;
      const pts = [];
      for (let c = best; c !== undefined && c !== start; c = from.get(c)) pts.push({ x: cx(c), y: cy(c) });
      pts.reverse();
      // lissage : on saute les points intermédiaires quand la ligne droite reste praticable
      const clear = (a, b) => {
        const L = Math.hypot(b.x - a.x, b.y - a.y),
          N = Math.ceil(L / 4);
        let px = a.x,
          py = a.y;
        for (let i = 1; i <= N; i++) {
          const qx = a.x + ((b.x - a.x) * i) / N,
            qy = a.y + ((b.y - a.y) * i) / N;
          if (!walkable(is, qx, qy) || !canStep(is, px, py, qx, qy)) return false;
          px = qx;
          py = qy;
        }
        return true;
      };
      const out = [];
      let a = { x: x0, y: y0 },
        i = 0;
      while (i < pts.length) {
        let j = pts.length - 1;
        while (j > i && !clear(a, pts[j])) j--;
        out.push(pts[j]);
        a = pts[j];
        i = j + 1;
      }
      return out;
    }
    function islandWaypoint(is, g, target) {
      if (!g.path || !g.pathFor || Math.hypot(g.pathFor.x - target.x, g.pathFor.y - target.y) > 24) {
        g.pathFor = { x: target.x, y: target.y };
        g.path = islandPath(is, foot.x, foot.y, target.x, target.y);
      }
      if (!g.path) return routeTo(target); // pas de chemin trouvé : ancien comportement
      while (g.path.length && Math.hypot(g.path[0].x - foot.x, g.path[0].y - foot.y) < 5) g.path.shift();
      return g.path.length ? g.path[0] : target;
    }
    function footStep(dt) {
      const is = foot.is;
      foot.swing = Math.max(0, foot.swing - dt);
      // coincé dans un élément du décor (après un déplacement forcé) : on ressort par le côté libre le plus proche
      if (decorBloque(foot.x, foot.y, 0))
        for (let k = 4; k < 120; k += 4) {
          const a = [0, 1, 2, 3, 4, 5, 6, 7]
            .map((i) => (i * Math.PI) / 4)
            .find((a) => {
              const x = foot.x + Math.cos(a) * k,
                y = foot.y + Math.sin(a) * k;
              return walkable(is, x, y);
            });
          if (a !== undefined) {
            foot.x += Math.cos(a) * k;
            foot.y += Math.sin(a) * k;
            break;
          }
        }
      for (const tr of is.trees || []) {
        tr.shk = Math.max(0, tr.shk - dt * 3);
        tr.fall = Math.max(0, tr.fall - dt * 1.6);
      }
      let mx = 0,
        my = 0;
      if (touch) {
        const dx = touch.x - touch.ox,
          dy = touch.y - touch.oy,
          d = Math.hypot(dx, dy);
        if (d > 10) {
          mx = (dx / d) * Math.min(1, (d - 10) / 60);
          my = (dy / d) * Math.min(1, (d - 10) / 60);
          foot.goal = null;
          foot.manualT = gameTime;
        }
      }
      updateAxeStroke();
      if (foot.goal && foot.goal.k === "npc" && foot.goal.o) {
        foot.goal.x = foot.goal.o.x;
        foot.goal.y = foot.goal.o.y;
      }
      if (foot.goal && foot.goal.k === "merch") {
        foot.goal.x = MERCH.x;
        foot.goal.y = MERCH.y;
      }
      // Arbre au bord de l eau, on vise le point accessible le plus proche
      if (foot.goal && foot.goal.k === "tree" && foot.goal.ax === undefined) {
        const g = foot.goal;
        g.ax = g.x;
        g.ay = g.y;
        if (!walkable(is, g.x, g.y)) {
          const dx = is.x - g.x,
            dy = is.y - g.y,
            L = Math.hypot(dx, dy) || 1;
          for (let k = 2; k < 160; k += 2) {
            const qx = g.x + (dx / L) * k,
              qy = g.y + (dy / L) * k;
            if (walkable(is, qx, qy)) {
              g.ax = qx;
              g.ay = qy;
              break;
            }
          }
        }
      }
      if (foot.goal && foot.swing <= 0) {
        const g = foot.goal,
          d =
            g.k === "tree"
              ? Math.min(Math.hypot(g.x - foot.x, g.y - foot.y), Math.hypot(g.ax - foot.x, g.ay - foot.y) + 8)
              : Math.hypot(g.x - foot.x, g.y - foot.y),
          reach =
            g.k === "tree"
              ? 16
              : g.k === "relic" || g.k === "shoalCache" || g.k === "whaleRescue"
                ? 16
                : g.k === "parrotQuest"
                  ? 28
                  : g.k === "berry" || g.k === "raftMemory" || g.k === "herbe"
                    ? 24
                    : g.k === "stump"
                      ? 28
                      : g.k === "cast"
                        ? 24
                        : g.k === "mine2"
                          ? 26
                          : ["bld", "hut", "house", "light", "proj"].includes(g.k)
                            ? 38
                            : g.k === "stall" || g.k === "mine"
                              ? 14
                              : g.k === "store"
                                ? 24
                                : g.k === "oven"
                                  ? 28
                                  : g.k === "fire"
                                    ? 40
                                    : g.k === "yard"
                                      ? SHIPYARD_REACH
                                      : g.k === "npc" || g.k === "merch"
                                        ? 32
                                        : 10;
        if (d <= reach) {
          foot.goal = null;
          if (g.k === "stall") {
            enterIslandBuilding("atelier");
          } else if (g.k === "mine") {
            audio();
            openMineMenu();
          } else if (g.k === "cast") {
            audio();
            openCast();
          } else if (g.k !== "embark" && g.k !== "walk") footAct(g);
        } else {
          const target =
              g.k === "tree"
                ? { x: g.ax, y: g.ay }
                : g.k === "yard"
                  ? (g.approach ||= shipyardApproach(g)) || g
                  : is.home
                    ? homeApproach(g)
                    : g,
            rt = islandWaypoint(is, g, target),
            dd = Math.hypot(rt.x - foot.x, rt.y - foot.y) || 1;
          mx = (rt.x - foot.x) / dd;
          my = (rt.y - foot.y) / dd;
        }
      }
      if (!foot.on || wreckVisit.active) return;
      // Même maniabilité que dans la mine (vitesse 64, départ et arrêt nets, pas de glissade le long des obstacles)
      const sp = 64 * (accHas("bottes") ? 1.25 : 1) * outfitBonuses.walk,
        nx = foot.x + mx * sp * dt,
        ny = foot.y + my * sp * dt;
      const ok = (x, y) => walkable(is, x, y) && canStep(is, foot.x, foot.y, x, y);
      const px0 = foot.x,
        py0 = foot.y;
      if (ok(nx, ny)) {
        foot.x = nx;
        foot.y = ny;
      } else if (ok(nx, foot.y)) foot.x = nx;
      else if (ok(foot.x, ny)) foot.y = ny;
      if (mx || my) foot.a = Math.atan2(my, mx);
      advanceFootWalk(px0, py0, dt);
      if (foot.goal && (mx || my)) {
        if (Math.hypot(foot.x - px0, foot.y - py0) < sp * dt * 0.2) {
          foot.stuck = (foot.stuck || 0) + dt;
          if (foot.stuck > 1.1) {
            if (is.home) popText(foot.x, foot.y - 18, "Passage bloqué", "255,210,150");
            foot.goal = null;
            foot.approachCache = null;
            foot.stuck = 0;
          }
        } else foot.stuck = 0;
      }
      {
        const d = Math.hypot(foot.x - (foot.lpx ?? foot.x), foot.y - (foot.lpy ?? foot.y));
        if (foot.lpx === undefined || d > 7) {
          const onSand =
            !onPier(foot.x, foot.y) &&
            Math.hypot(foot.x - is.x, foot.y - is.y) >
              radiusAt(is, Math.atan2(foot.y - is.y, foot.x - is.x)) * 0.8;
          // pieds mouillés après le débarquement : traces plus sombres, aussi hors du sable
          const mouille =
            foot.mouille > 0 && !is.home ? foot.mouille / REGLAGES.vieDeLEau.empreintesSecondes : 0;
          if (foot.lpx !== undefined && (onSand || mouille)) {
            foot.step = -(foot.step || 1);
            const nx2 = -Math.sin(foot.a) * 2.2 * foot.step,
              ny2 = Math.cos(foot.a) * 2.2 * foot.step;
            PRINTS.push({ x: foot.x + nx2, y: foot.y + ny2, a: foot.a, t: 0, m: Math.max(0.3, mouille) });
            if (PRINTS.length > 60) PRINTS.shift();
          }
          foot.lpx = foot.x;
          foot.lpy = foot.y;
        }
      }
      if (foot.mouille > 0) foot.mouille -= dt;
      for (let i = PRINTS.length - 1; i >= 0; i--) {
        PRINTS[i].t += dt;
        if (PRINTS[i].t > 8) PRINTS.splice(i, 1);
      }
      // (les objets au sol ne se ramassent plus en passant dessus : on les touche, le personnage y va)
    }
    function tapVillager(e) {
      const z = zoomCur,
        wx2 = e.clientX / z - lastOX,
        wy2 = e.clientY / z - lastOY;
      const vs = talkers();
      let bv = null,
        bd = 24;
      for (const v of vs) {
        const d = Math.min(Math.hypot(wx2 - v.p.x, wy2 - v.p.y), Math.hypot(wx2 - v.p.x, wy2 - (v.p.y - 11)));
        if (d < bd) {
          bd = d;
          bv = v;
        }
      }
      if (MERCH.here) {
        const mp = { x: MERCH.x, y: MERCH.y },
          d = Math.min(Math.hypot(wx2 - mp.x, wy2 - mp.y), Math.hypot(wx2 - mp.x, wy2 - (mp.y - 11)));
        if (d < bd) {
          foot.goal = { k: "merch", x: MERCH.x, y: MERCH.y };
          return true;
        }
      } // Le marin des défis aussi
      if (!bv) return false;
      foot.goal = { k: "npc", who: bv.name, x: bv.p.x, y: bv.p.y, o: bv.p };
      return true;
    }
    function footTap(e) {
      const z = zoomCur,
        wx2 = e.clientX / z - lastOX,
        wy2 = e.clientY / z - lastOY;
      if (decoMode) {
        if (foot.is.home) decoTapWorld(wx2, wy2);
        return true;
      }
      if (originNeedsRaft() && foot.is.home) {
        const raft = originDockBroken()?originDockPoint():originRaftPoint(),
          salvage = originSalvagePoint();
        if (!partie.origin.salvage && Math.hypot(wx2 - salvage.x, wy2 - salvage.y) < 19) {
          foot.goal = { k: "originSalvage", ...salvage };
          return false;
        }
        if (Math.hypot(wx2 - raft.x, wy2 - raft.y) < 29) {
          foot.goal = { k: "originRaft", ...raft };
          return false;
        }
      }
      if (tapWhaleRescue(wx2, wy2) || tapForge(wx2, wy2)) return false;
      if (parrot.quest < 3 && foot.is.home) {
        const P = parrotQuestSpot();
        if (P && Math.hypot(wx2 - P.x, wy2 - (P.y - 10)) < 30) {
          foot.goal = { k: "parrotQuest", x: P.x, y: P.y };
          return false;
        }
      }
      {
        const mob = fish.mode === "idle" && icTap(wx2, wy2);
        if (mob) {
          if (shoreTarget === mob && cibleAutoRive === mob) cibleAutoRive = null;
          else shoreTarget = shoreTarget === mob ? null : mob;
          if (shoreTarget !== cibleAutoRive) cibleAutoRive = null;
          shoreMusket = null;
          foot.goal = null;
          const model = landCombatModel(); // Sélection d'une créature, l'arme attaque seule
          if (shoreTarget && !model)
            popText(foot.x, foot.y - 24, "Il te faut une arme ou un outil en état", "255,220,175");
          else if (shoreTarget && !weaponCanShoot(model))
            popText(foot.x, foot.y - 24, "Munition épuisée · ouvre le Sac", "255,220,175");
          return false;
        }
      }
      if (partie.islandEvent?.type === "camp" && partie.islandEvent.is === foot.is && fish.mode === "idle") {
        const pirate = campPir().find((q) => Math.hypot(wx2 - q.x, wy2 - q.y) < 21);
        if (pirate) {
          shoreTarget = shoreTarget === pirate ? null : pirate;
          shoreMusket = null;
          foot.goal = null;
          const model = landCombatModel();
          if (shoreTarget && !model)
            popText(foot.x, foot.y - 24, "Il te faut une arme ou un outil en état", "255,220,175");
          else if (shoreTarget && !weaponCanShoot(model))
            popText(foot.x, foot.y - 24, "Munition épuisée · ouvre le Sac", "255,220,175");
          return false;
        }
      }
      // Toucher le bateau ramène au point d’embarquement.
      if (Math.hypot(e.clientX - boatScr.x, e.clientY - boatScr.y) < 40 * z) {
        if (!availableBoarding()) foot.goal = { k: "embark", x: foot.land.x, y: foot.land.y };
        return true;
      }
      if (
        castaway.is &&
        foot.is === castaway.is &&
        Math.min(
          Math.hypot(wx2 - castaway.x, wy2 - castaway.y),
          Math.hypot(wx2 - castaway.x, wy2 - (castaway.y - 14)),
        ) < 32
      ) {
        foot.goal = { k: "cast", x: castaway.x + 12, y: castaway.y + 16 };
        return false;
      } // Le naufragé
      // Villageois d'abord (zone de toucher sur tout le corps, plus large), avant les bâtiments
      if (foot.is.home) {
        const vs = talkers();
        let bv = null,
          bd = 30;
        for (const v of vs) {
          const d = Math.min(
            Math.hypot(wx2 - v.p.x, wy2 - v.p.y),
            Math.hypot(wx2 - v.p.x, wy2 - (v.p.y - 11)),
          );
          if (d < bd) {
            bd = d;
            bv = v;
          }
        }
        if (bv) {
          foot.goal = { k: "npc", who: bv.name, x: bv.p.x, y: bv.p.y, o: bv.p };
          return false;
        }
      }
      for (const id of [...MINES2_ORDER, "crypte"]) {
        const M = MINES2[id];
        if (id === "crypte") mineIsland(id); // (entrée de la crypte, sur l'île maudite)
        if (M.is === foot.is && Math.hypot(wx2 - M.ex, wy2 - M.ey) < 34) {
          foot.goal = { k: "mine2", id, x: M.ex, y: M.ey + 14 };
          return false;
        }
      }
      // Zones d'interaction mobiles : priorité aux bâtiments sur les arbres voisins (2.4.1 : sur toutes les îles).
      {
        const points = [
          { k: "fire", x: CAMP.x, y: CAMP.y, on: foot.is.home, r: 38 },
          { k: "store", x: STORE_POS.x, y: STORE_POS.y, on: foot.is.home, r: 30 },
          { k: "oven", ...ovenPosition(), on: oven.built, r: 30 },
          { k: "yard", x: village.yard.x, y: village.yard.y, on: harborProjects.chantier, r: 43 },
          ...village.houses.map((P) => ({ k: "house", ...P, on: foot.is.home && partie.vStage >= 2, r: 29 })),
          { k: "light", ...village.light, on: foot.is.home && partie.vStage >= 4, r: 28 },
          ...bldActifs().map((k) => {
            const P = bldPos(k);
            return { k: "bld", b: k, x: P.x, y: P.y, on: buildings[k].built, r: 34 };
          }),
          { k: "hut", x: HUT_POS.x, y: HUT_POS.y, on: !!PLACE.tente, r: 34 },
        ];
        for (const p of points) {
          if (p.on && Math.hypot(wx2 - p.x, wy2 - p.y) < p.r) {
            foot.goal = { k: p.k, x: p.x, y: p.y, b: p.b };
            return false;
          }
        }
      }
      if (foot.is.home) {
        const villagers = talkers();
        for (const v of villagers)
          if (Math.hypot(wx2 - v.p.x, wy2 - v.p.y) < 19) {
            foot.goal = { k: "npc", who: v.name, x: v.p.x, y: v.p.y };
            return false;
          }
      }
      if (foot.is.home) {
        const bush = WILD_BUSHES.find(
          (b) => !b.uprooted && Math.hypot(wx2 - b.x, wy2 - (b.y - 10 * b.s)) < 20 * b.s,
        );
        if (bush) {
          foot.goal = { k: "berry", o: bush, x: bush.x, y: bush.y };
          return false;
        }
      }
      if (tapRelicSite(wx2, wy2)) return false;
      const memory = memoryTarget(foot.is);
      if (memory && Math.hypot(wx2 - memory.x, wy2 - memory.y + 7) < 32) {
        foot.goal = memory;
        return false;
      }
      let best = null,
        bk = 1;
      for (const o of footTargets()) {
        const d = Math.hypot(o.x - wx2, o.y - wy2);
        let k = d / (foot.is.home && o.k === "ground" ? 30 : 22);
        // toucher la pastille au-dessus d'un objet au sol revient à toucher l'objet
        if (o.k === "ground") k = Math.min(k, Math.hypot(o.x - wx2, o.y - 24 - wy2) / 14);
        if (o.k === "herbe") k = Math.min(k, Math.hypot(o.x - wx2, o.y - 14 - wy2) / 20);
        if (o.k === "tree") {
          const tr = o.o,
            s0 = tr.s0;
          k = d / Math.max(22, 32 * s0); // toute la palme
          const bx = tr.bx,
            by = tr.by,
            vx = tr.x - bx,
            vy = tr.y - by,
            L2 = vx * vx + vy * vy || 1;
          const q = Math.max(0, Math.min(1, ((wx2 - bx) * vx + (wy2 - by) * vy) / L2));
          const dt2 = Math.hypot(wx2 - bx - vx * q, wy2 - by - vy * q);
          k = Math.min(k, (dt2 / 12) * 0.95);
          if (dt2 < 7 || Math.hypot(wx2 - tr.x, wy2 - tr.y) < 24 * s0)
            k = Math.min(k, Math.max(0.05, 0.45 - (by - foot.is.y) * 0.001));
        }
        if (k < bk) {
          bk = k;
          best = o;
        }
      }
      if (best) {
        foot.goal = best;
        if (best.k === "tree") foot.ringT = 0.45;
        return false;
      }
      if (walkable(foot.is, wx2, wy2)) foot.goal = { k: "walk", x: wx2, y: wy2 };
      return false;
    }
    function drawWreckSandPath(ox, oy) {
      const B = wreckSandPath();
      if (!B) return;
      const { point: P } = B;
      if (P.x + ox < -90 || P.x + ox > W + 90 || P.y + oy < -90 || P.y + oy > H + 90) return;
      ctx.save();
      ctx.translate(P.x + ox, P.y + oy);
      ctx.rotate(P.a);
      const d = Math.hypot(B.x - P.x, B.y - P.y);
      ctx.fillStyle = memoryAtLowTide() ? "#ead29a" : "rgba(151,215,199,.28)";
      ctx.beginPath();
      ctx.ellipse(d * 0.44, 0, d * 0.64, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    function drawTidalWreck(ox, oy) {
      const P = wreckAccessPoint();
      if (!P) return;
      const X = P.x + ox,
        Y = P.y + oy;
      if (X < -90 || X > W + 90 || Y < -85 || Y > H + 85) return;
      drawAtDepth(P.x, P.y, 54, () => {
        const low = memoryAtLowTide(),
          flood = low ? 0 : 0.43 + Math.max(0, tideLevel()) * 0.57;
        wreck(ctx, X, Y, 1.1, P.a + Math.PI / 2, flood);
        const sailor = foot.on ? foot : boat;
        if (Math.hypot(sailor.x - P.x, sailor.y - P.y) < 210)
          speech(
            X,
            Y - 60,
            low ? "Brèche accessible" : tideLevel() >= 0.6 ? "Banc au large du mât" : "Brèche sous l’eau",
            1,
          );
      });
    }
    function drawTreePlantSpot(ox, oy) {
      if (!plantMode?.spot || plantMode.is !== foot.is) return;
      const { x, y, valid } = plantMode.spot;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x + ox, y + oy, 12, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = valid ? "#175c36bb" : "#7c2525bb";
      ctx.strokeStyle = valid ? "#c6ff9c" : "#ffae9f";
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
      if (!valid) {
        ctx.beginPath();
        ctx.moveTo(x + ox - 4, y + oy - 3);
        ctx.lineTo(x + ox + 4, y + oy + 3);
        ctx.moveTo(x + ox + 4, y + oy - 3);
        ctx.lineTo(x + ox - 4, y + oy + 3);
        ctx.stroke();
      }
      ctx.restore();
    }
    function drawFoot(ox, oy) {
      if (!foot.on) return;
      const is = foot.is;
      const memory = memoryTarget(is);
      if (memory?.id === "bell") {
        drawRaftMemory(ctx, "bell", memory.x + ox, memory.y + oy, 1.3);
        if (Math.hypot(foot.x - memory.x, foot.y - memory.y) < 125)
          speech(memory.x + ox, memory.y + oy - 16, "Ramasser la cloche", 1);
      }
      const bench = fieldBenches[islands.indexOf(is)];
      if (bench) drawEtabli(bench.x + ox, bench.y + oy);
      // Informations légères et uniquement à proximité, sans dessiner chaque compteur.
      if (false) {
        let visible = 0; // Moins d'étiquettes (les fruits se voient sur les arbres)
        for (const tr of is.trees || []) {
          if (
            visible >= 3 ||
            Math.abs(tr.x - foot.x) > 65 ||
            Math.abs(tr.y - foot.y) > 65 ||
            Math.hypot(tr.x - foot.x, tr.y - foot.y) > 65
          )
            continue;
          if (tr.cut) {
            const label = homeTreeRegrowth(tr);
            ctx.fillStyle = "rgba(12,45,49,.8)";
            ctx.font = "700 8px system-ui";
            ctx.textAlign = "center";
            ctx.fillText(label, tr.x + ox, tr.y + oy - 20);
            visible++;
          } else if (treeGrow(tr) >= 1 && visible < 2) {
            ctx.fillStyle = "#ffe49a";
            ctx.font = "700 9px system-ui";
            ctx.textAlign = "center";
            ctx.fillText("● fruits", tr.x + ox, tr.y + oy - 20);
            visible++;
          }
        }
      }
      for (const p of PRINTS) {
        ctx.save();
        ctx.translate(p.x + ox, p.y + oy);
        ctx.rotate(p.a);
        ctx.fillStyle = p.m
          ? `rgba(78,58,34,${(0.5 * (1 - p.t / 8) * (0.5 + 0.5 * p.m)).toFixed(3)})`
          : `rgba(150,115,70,${0.45 * (1 - p.t / 8)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 2.6, 1.4, 0, 0, 7);
        ctx.fill();
        if (p.m) {
          // orteils et petit reflet d'eau
          ctx.beginPath();
          ctx.ellipse(3.2, 0, 1.1, 1, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = `rgba(220,240,250,${(0.25 * p.m * (1 - p.t / 8)).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(-0.6, -0.4, 1.2, 0.5, 0, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      }
      for (const g of is.ground || []) {
        const X = g.x + ox,
          Y = g.y + oy;
        ctx.save();
        ctx.translate(X, Y);
        ctx.scale(1.5, 1.5);
        if (g.k === "shell") {
          drawResIcon(ctx, 0, 0, 0.34, "r:coquillage");
        } else if (g.k === "branch") {
          ctx.rotate(g.ph);
          ctx.strokeStyle = "#7a5230";
          ctx.lineWidth = 1.8;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-6, 1);
          ctx.quadraticCurveTo(0, -1, 6, 0);
          ctx.moveTo(1, -0.3);
          ctx.lineTo(3.5, -3.2);
          ctx.stroke();
          ctx.fillStyle = "#6fb34a";
          ctx.beginPath();
          ctx.ellipse(4, -3.6, 1.6, 0.9, 0.6, 0, 7);
          ctx.fill();
        } else if (g.k === "herb") {
          ctx.strokeStyle = "#5f9a3a";
          ctx.lineWidth = 1.3;
          ctx.lineCap = "round";
          ctx.beginPath();
          for (let j = -2; j <= 2; j++) {
            ctx.moveTo(0, 2);
            ctx.quadraticCurveTo(j * 1.2, -1, j * 2.4, -4 + Math.abs(j));
          }
          ctx.stroke();
          ctx.fillStyle = "#d8f0a0";
          ctx.beginPath();
          ctx.arc(0, -4, 1, 0, 7);
          ctx.fill();
        } else if (g.k === "iron") {
          drawResIcon(ctx, 0, 0, 0.43, "r:fer");
        } else if (g.k === "stone") {
          ctx.fillStyle = g.shiny ? "#9a92b0" : "#8a8f96";
          ctx.beginPath();
          ctx.ellipse(0, 0, 4, 3, g.ph, 0, 7);
          ctx.fill();
          ctx.fillStyle = g.shiny ? "#d8ccf4" : "#a8adb4";
          ctx.beginPath();
          ctx.ellipse(-1, -1, 2, 1.4, g.ph, 0, 7);
          ctx.fill();
          if (g.shiny) {
            const t = gameTime * 3 + g.x * 0.1;
            for (let k = 0; k < 2; k++) {
              const a = Math.max(0, Math.sin(t + k * 2.4));
              if (a < 0.2) continue;
              ctx.fillStyle = "rgba(255,250,220," + a.toFixed(2) + ")";
              const sx = k ? 3 : -2,
                sy = k ? -3 : -4,
                r = 1.6 * a;
              ctx.beginPath();
              ctx.moveTo(sx, sy - r * 1.8);
              ctx.lineTo(sx + r * 0.5, sy);
              ctx.lineTo(sx, sy + r * 1.8);
              ctx.lineTo(sx - r * 0.5, sy);
              ctx.closePath();
              ctx.fill();
            }
          }
        } else if (g.k === "coin") {
          ctx.fillStyle = "#e8b830";
          ctx.beginPath();
          ctx.arc(0, 0, 2.6, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#a87a10";
          ctx.lineWidth = 0.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, 1.5, 0, 7);
          ctx.stroke();
        } else if (g.k === "rareshell") {
          ctx.fillStyle = "#ffe0f0";
          ctx.beginPath();
          ctx.ellipse(0, 0, 3.2, 2.4, 0.4, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#d070a8";
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          for (let a = 0; a < 9; a += 0.3) {
            const r = a * 0.33;
            ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.75);
          }
          ctx.stroke();
        } else if (g.k === "wood") {
          ctx.rotate(0.3);
          for (const [dx, dy] of [
            [-1.6, 1],
            [1.6, 1],
            [0, -0.8],
          ]) {
            ctx.fillStyle = "#8a5a30";
            ctx.fillRect(dx - 3.4, dy - 1, 6.8, 2);
            ctx.fillStyle = "#d9a868";
            ctx.beginPath();
            ctx.arc(dx + 3.4, dy, 1, 0, 7);
            ctx.fill();
          }
        } else if (g.k === "sprout") {
          ctx.fillStyle = "#8a6a48";
          ctx.beginPath();
          ctx.ellipse(0, 1, 3, 1.5, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#6fb34a";
          ctx.beginPath();
          ctx.ellipse(-1.4, -0.5, 1.8, 0.9, -0.5, 0, 7);
          ctx.ellipse(1.4, -1, 1.8, 0.9, 0.5, 0, 7);
          ctx.fill();
        } else if (g.k === "mush") {
          ctx.fillStyle = "#f4efe0";
          ctx.fillRect(-1, 0, 2, 3);
          ctx.fillStyle = "#c8502a";
          ctx.beginPath();
          ctx.arc(0, 0, 3.4, Math.PI, 0);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(-1, -1.4, 0.6, 0, 7);
          ctx.fill();
        } else {
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * Math.PI * 2;
            ctx.fillStyle = "#ff9fc8";
            ctx.beginPath();
            ctx.ellipse(Math.cos(a) * 2.2, Math.sin(a) * 2.2, 1.8, 1.1, a, 0, 7);
            ctx.fill();
          }
          ctx.fillStyle = "#ffe066";
          ctx.beginPath();
          ctx.arc(0, 0, 1.2, 0, 7);
          ctx.fill();
        }
        {
          const k = Math.sin(gameTime * 3 + g.ph);
          if (k > 0.9) {
            const r = (k - 0.9) * 28;
            ctx.strokeStyle = `rgba(255,255,240,${(k - 0.9) * 9})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(-r, -2);
            ctx.lineTo(r, -2);
            ctx.moveTo(0, -2 - r);
            ctx.lineTo(0, -2 + r);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      if (is.home) for (const b of WILD_BUSHES) if (!b.uprooted) drawWildBush(b, ox, oy);
      for (const pl of is.planted || []) {
        const X = pl.x + ox,
          Y = pl.y + oy,
          age = Math.min(1, (partie.dayT - pl.at) / DAY_LENGTH);
        drawBerryBush(X, Y, 0.35 + 0.65 * age, age >= 1 && treeGrow(pl) >= 1, pl.x);
      } // La pousse plantée devient un buisson à baies
      // Objets à ramasser visibles à courte distance (on les touche pour les ramasser) : pastille qui montre ce que c'est
      if (!ecoMode) {
        // du plus proche au plus loin ; une pastille qui en chevaucherait une autre n'est pas dessinée
        // (elle apparaît quand on a ramassé la plus proche)
        const poses = [];
        const proches = (is.ground || [])
          .map((g) => [g, Math.hypot(g.x - foot.x, g.y - foot.y)])
          .filter(([, d]) => d <= 110)
          .sort((a, b) => a[1] - b[1]);
        for (const [g, dist] of proches) {
          if (poses.some(([px, py]) => Math.abs(px - g.x) < 18 && Math.abs(py - g.y) < 20)) continue;
          poses.push([g.x, g.y]);
          const sx = g.x + ox,
            sy = g.y + oy,
            pulse = 0.5 + 0.5 * Math.sin(gameTime * 3 + g.ph),
            al = Math.min(1, (1 - dist / 110) * 2.2);
          ctx.save();
          ctx.globalAlpha = al;
          {
            // pastille ronde au-dessus de l'objet, qui flotte doucement
            const by = sy - 22 - pulse * 3,
              R = 8.5;
            ctx.fillStyle = "rgba(0,0,0,.18)";
            ctx.beginPath();
            ctx.ellipse(sx, sy + 2, 6, 2.2, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#5a3b25";
            ctx.beginPath();
            ctx.moveTo(sx - 3, by + R - 1);
            ctx.lineTo(sx, by + R + 4);
            ctx.lineTo(sx + 3, by + R - 1);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(sx, by, R + 1.5, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#fbf3dc";
            ctx.save();
            // (2.6.294 : même langage qu'en mine — liseré crème lumineux)
            ctx.shadowColor = "rgba(255,236,190,.85)";
            ctx.shadowBlur = 6 * zoomCur;
            ctx.beginPath();
            ctx.arc(sx, by, R, 0, 7);
            ctx.fill();
            ctx.restore();
            // ce que c'est : icône de la ressource (pièce dorée pour l'or)
            const id =
              g.k === "shell" || g.k === "rareshell"
                ? "r:coquillage"
                : g.k === "coin"
                  ? null
                  : {
                      iron: "r:fer",
                      stone: "r:pierre",
                      mush: "r:champi",
                      flower: "r:fleur",
                      sprout: "r:pousse",
                      wood: "r:bois",
                      branch: "r:bois",
                      herb: "r:herbe",
                    }[g.k];
            if (id) drawResIcon(ctx, sx, by, 0.42, id);
            else {
              ctx.fillStyle = "#f2c94c";
              ctx.beginPath();
              ctx.arc(sx, by, 4.5, 0, 7);
              ctx.fill();
            }
            eclatCollecte(ctx, sx + 7, by - 7, g.ph * 31);
          }
          ctx.restore();
        }
      }
      if (foot.goal && foot.goal.k === "tree") {
        const s0 = foot.goal.o.s0 || 1,
          R = Math.max(16, 26 * s0),
          rt = foot.ringT || 0;
        foot.ringT = Math.max(0, rt - 1 / 60);
        ctx.strokeStyle = "rgba(20,30,40,.45)";
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(foot.goal.x + ox, foot.goal.y + oy, R + rt * 10, 0, 7);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255," + (0.8 + rt * 0.4) + ")";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(foot.goal.x + ox, foot.goal.y + oy, R + rt * 10, 0, 7);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      // le marin à pied (hache à la main)
      const X = foot.x + ox,
        Y = foot.y + oy,
        sw = Math.sin(foot.walk);
      {
        const pu = 1 + Math.sin(gameTime * 3) * 0.06;
        ctx.strokeStyle = "rgba(255,255,255,.6)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(X, Y + 1, 12 * pu, 9 * pu, 0, 0, 7);
        ctx.stroke();
        ctx.strokeStyle = "rgba(20,40,30,.25)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(X, Y + 2, 12.7 * pu, 9.7 * pu, 0, 0, 7);
        ctx.stroke();
      }
      const axe = foot.axeStroke,
        fishing = fish.mode !== "idle",
        P = fishing ? null : landMusketPose(shoreMusket);
      const combatTool = P && (shoreMusket.tool || landCombatModel()?.tool);
      const heading = P?.angle ?? (fishing ? rodAng() : (axe?.heading ?? foot.a));
      if (!P && !fishing && !axe) drawWalkingAdventurer(ctx, X, Y, footGait.angle ?? heading, foot.walk, footGait.weight > 0, ADVENTURER_SCALE, false, footGait.weight);
      else
        drawAdventurerProfile(
          ctx,
          X,
          Y,
          heading,
          foot.moving ? sw : 0,
          ADVENTURER_SCALE,
          P
            ? combatTool === "pick"
              ? "combatPick"
              : combatTool || "rifle"
            : fishing
              ? "rod"
              : axe
                ? "axe"
                : null,
          combatTool ? toolCombatSwing(P) : (P?.aim ?? (axe ? 1 - foot.swing / AXE_SWING_TIME : 0)),
          P?.recoil || 0,
          P?.flash || 0,
          P?.age ?? Infinity,
          false,
          true,
          false,
          foot.moving ? foot.walk : null,
        );
      // barres de coupe des arbres entamés
      for (const tr of is.trees || []) {
        const mxh = TREE_STG_HP[treeStage(tr)];
        if (tr.cut || tr.hp >= mxh) continue;
        const bx = tr.x + ox,
          by = tr.y + oy - 22,
          w = 26,
          k = tr.hp / mxh;
        ctx.fillStyle = "rgba(6,40,56,.85)";
        ctx.beginPath();
        ctx.roundRect(bx - w / 2 - 2, by - 4, w + 4, 8, 4);
        ctx.fill();
        ctx.fillStyle = k > 0.4 ? "#f2c230" : "#e8602a";
        ctx.beginPath();
        ctx.roundRect(bx - w / 2, by - 2, w * k, 4, 2);
        ctx.fill();
      }
      // repère de l'action visée
      {
        const g = foot.goal;
        if (g && g.k !== "embark" && g.k !== "walk") {
          let ic = "hand";
          if (g.k === "store") ic = STORE.built ? "hand" : "axe";
          else if (g.k === "oven" || g.k === "fire") ic = "hand";
          else if (g.k === "tree") ic = (is.b === 0 || is.b === 1) && treeGrow(g.o) >= 1 ? "hand" : "axe";
          const bx = g.x + ox,
            by = g.y + oy - (g.k === "tree" ? 36 : 18) + Math.sin(gameTime * 4) * 1.5;
          ctx.fillStyle = "rgba(255,255,255,.95)";
          ctx.beginPath();
          ctx.arc(bx, by, 8, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "rgba(60,40,20,.5)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(bx - 3, by + 7.5);
          ctx.lineTo(bx, by + 11);
          ctx.lineTo(bx + 3, by + 7.5);
          ctx.fillStyle = "rgba(255,255,255,.95)";
          ctx.fill();
          ctx.save();
          ctx.translate(bx, by);
          if (ic === "axe") {
            ctx.rotate(-0.6);
            ctx.fillStyle = "#8a5a2e";
            ctx.fillRect(-0.8, -5, 1.6, 10);
            ctx.fillStyle = "#6a737c";
            ctx.beginPath();
            ctx.moveTo(0.6, -5);
            ctx.lineTo(5, -6.5);
            ctx.lineTo(5, -0.5);
            ctx.lineTo(0.6, -2);
            ctx.fill();
          } else if (ic === "sprout") {
            ctx.fillStyle = "#8a6a48";
            ctx.fillRect(-4, 3, 8, 2);
            ctx.strokeStyle = "#4f9a3a";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(0, 3);
            ctx.lineTo(0, -2);
            ctx.stroke();
            ctx.fillStyle = "#6fb34a";
            ctx.beginPath();
            ctx.ellipse(-2.6, -3, 3, 1.6, -0.5, 0, 7);
            ctx.ellipse(2.6, -4, 3, 1.6, 0.5, 0, 7);
            ctx.fill();
          } else {
            ctx.fillStyle = "#e9bf95";
            ctx.beginPath();
            ctx.roundRect(-3.5, -1, 7, 6, 2);
            ctx.fill();
            for (let k = 0; k < 4; k++) {
              ctx.beginPath();
              ctx.roundRect(-3.4 + k * 1.8, -5.5 + (k === 0 || k === 3 ? 1 : 0), 1.5, 5, 0.7);
              ctx.fill();
            }
            ctx.strokeStyle = "rgba(120,70,40,.6)";
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.roundRect(-3.5, -1, 7, 6, 2);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }
    function islSave() {
      const o = Object.assign({}, ISL_SAVE);
      islands.forEach((is, i) => {
        if (!is.trees && !is.planted) return;
        const c = (is.trees || [])
          .map((tr, k) => [k, tr.cut, tr.ripeAt, tr.pt || 0, !!tr.uprooted])
          .filter((q) => q[1] || q[2] || q[3] || q[4]);
        const p = (is.planted || []).map((pl) => [Math.round(pl.x), Math.round(pl.y), pl.at, pl.ripeAt]);
        const x = (is.xt || []).map((q) => q.map((v) => Math.round(v * 100) / 100));
        if (c.length || p.length || x.length) {
          o[i] = { c, p };
          if (x.length) o[i].x = x;
        } else delete o[i];
      });
      return o;
    }

    // Pose de tir commune au pont, au rivage et à la mine.
    const MUSKET_AIM = 0.29,
      MUSKET_RECOVERY = 0.79;

    function musketEase(value) {
      const k = Math.max(0, Math.min(1, value));
      return k * k * (3 - 2 * k);
    }
    function musketShotPose(fired) {
      const age = gameTime - (fired ?? -Infinity);
      if (!Number.isFinite(age) || age < 0) return { age, recoil: 0, flash: 0, after: 0 };
      const recoil = age < 0.035 ? musketEase(age / 0.035) : 1 - musketEase((age - 0.035) / 0.29);
      const flash = age < 0.045 ? 1 : 1 - musketEase((age - 0.045) / 0.085);
      return { age, recoil, flash, after: 1 - musketEase((age - 0.23) / (MUSKET_RECOVERY - 0.23)) };
    }
    function beginLandMusket(target) {
      return {
        target,
        start: gameTime,
        angle: Math.atan2(target.y - foot.y, target.x - foot.x),
        fired: -Infinity,
      };
    }
    function toolCombatSwing(pose) {
      return Number.isFinite(pose.age)
        ? AXE_IMPACT + (1 - AXE_IMPACT) * Math.min(1, pose.age / 0.28)
        : pose.aim * AXE_IMPACT;
    }
    function landMusketPose(S) {
      if (!S) return null;
      const P = musketShotPose(S.fired);
      if (P.age > MUSKET_RECOVERY && !S.target) return null;
      return {
        ...P,
        angle: S.angle,
        aim: S.target ? musketEase((gameTime - S.start) / MUSKET_AIM) : P.after,
      };
    }
    function musketFeedback() {
      shake = Math.max(shake, 0.13);
      if (window.haptic) haptic("medium");
      if (audioCtx) {
        noise(0.16, 0.32, 1100);
        tone(85, 0.22, "sine", 0.14, 0, -45);
        noise(0.45, 0.07, 420, 0.03);
      }
    }
    function weaponFeedback(model) {
      if (model?.blade) {
        if (audioCtx) noise(0.09, 0.08, 1500);
        return;
      }
      if (!model?.bow) {
        musketFeedback();
        return;
      }
      if (audioCtx) tone(230, 0.16, "triangle", 0.07, 0, -135);
    }
    // ===== Ambiance des îles à pied : taches de soleil, pollen, feuilles, lucioles =====
    const ISLE_AMB = [
      { leaf: ["#4f8a3a", "#6fa548", "#9bbf5a"], pollen: "255,240,180", fly: "200,255,140" }, // mers tropicales
      { leaf: ["#6b6a32", "#86803e", "#5a6a30"], pollen: "230,240,170", fly: "170,255,130" }, // mangrove
      { snow: 1, pollen: "230,245,255" }, // mers glacées
      { ash: 1, pollen: "255,170,110" }, // mers volcaniques
      { leaf: ["#5f9a4a", "#7fb05a"], pollen: "255,230,240", fly: "190,240,255" }, // récif corallien
      { leaf: ["#6a7a52", "#8a8a60"], pollen: "220,220,210", windy: 1 }, // archipel des tempêtes
      { leaf: ["#56705a", "#6a8a6a"], pollen: "210,230,225", fly: "190,255,220", mist: 1 }, // mer des brumes
      { ash: 1, pollen: "180,160,220", fly: "200,170,255" }, // abysses
    ];
    const isleAmbience = { p: [], dap: [] };
    function isleAmb() {
      return ISLE_AMB[Math.min(ISLE_AMB.length - 1, biomeAt(foot.x, foot.y))];
    }
    function updateIsleAmb(dt) {
      if (!foot.on || mine.on) {
        isleAmbience.p.length = 0;
        return;
      }
      const A = isleAmb(),
        dn = darkness(),
        night = dn > 0.6,
        wind = weatherState?.cur === "storm" || weatherState?.cur === "orage" ? 2.2 : A.windy ? 1.8 : 1,
        VW = W,
        VH = H;
      const want = (A.snow ? 40 : A.ash ? 26 : 18) + (A.leaf ? 10 : 0) + (night && A.fly ? 22 : 0);
      while (isleAmbience.p.length < want) {
        const k = A.snow
          ? "snow"
          : A.ash
            ? "ash"
            : night && A.fly && Math.random() < 0.65
              ? "fly"
              : A.leaf && Math.random() < 0.4
                ? "leaf"
                : "pollen";
        isleAmbience.p.push({
          k,
          x: cam.x + (Math.random() - 0.5) * VW * 1.2,
          y: cam.y + (Math.random() - 0.5) * VH * 1.2,
          vx: (Math.random() - 0.3) * 10 * wind,
          vy:
            k === "snow"
              ? 18 + Math.random() * 16
              : k === "ash"
                ? 8 + Math.random() * 10
                : k === "leaf"
                  ? 10 + Math.random() * 10
                  : (Math.random() - 0.5) * 4,
          ph: Math.random() * 7,
          s:
            k === "leaf"
              ? 3.5 + Math.random() * 2
              : k === "snow"
                ? 1 + Math.random() * 1.5
                : 1.2 + Math.random() * 1.4,
          c: A.leaf ? A.leaf[Math.floor(Math.random() * A.leaf.length)] : null,
          rot: Math.random() * 7,
        });
      }
      for (let i = isleAmbience.p.length - 1; i >= 0; i--) {
        const q = isleAmbience.p[i];
        if (q.k === "fly" && !night) {
          isleAmbience.p.splice(i, 1);
          continue;
        }
        q.x +=
          (q.vx + Math.sin(gameTime * (q.k === "leaf" ? 1.6 : 0.8) + q.ph) * (q.k === "leaf" ? 14 : 6)) * dt;
        q.y += (q.vy + (q.k === "fly" ? Math.cos(gameTime * 1.2 + q.ph) * 8 : 0)) * dt;
        q.rot += dt * (q.k === "leaf" ? 2.5 : 0);
        if (Math.abs(q.x - cam.x) > VW * 0.65 || Math.abs(q.y - cam.y) > VH * 0.65) {
          q.x = cam.x + (Math.random() - 0.5) * VW;
          q.y =
            q.k === "snow" || q.k === "ash" || q.k === "leaf"
              ? cam.y - VH * 0.55
              : cam.y + (Math.random() - 0.5) * VH;
        }
      }
      // taches de soleil sous le feuillage (le jour)
      while (isleAmbience.dap.length < 7)
        isleAmbience.dap.push({
          x: cam.x + (Math.random() - 0.5) * VW,
          y: cam.y + (Math.random() - 0.5) * VH,
          r: 20 + Math.random() * 30,
          ph: Math.random() * 7,
        });
      for (const d of isleAmbience.dap) {
        d.x += Math.sin(gameTime * 0.3 + d.ph) * 3 * dt;
        if (Math.abs(d.x - cam.x) > VW * 0.7 || Math.abs(d.y - cam.y) > VH * 0.7) {
          d.x = cam.x + (Math.random() - 0.5) * VW;
          d.y = cam.y + (Math.random() - 0.5) * VH;
        }
      }
    }
    function drawIsleAmb(ox, oy) {
      if (!foot.on || mine.on) return;
      const A = isleAmb(),
        dn = darkness(),
        c = ctx;
      c.save();
      if (dn < 0.5 && !A.snow && !ecoMode) {
        c.globalCompositeOperation = "lighter";
        for (const d of isleAmbience.dap) {
          c.globalAlpha = (0.12 + 0.05 * Math.sin(gameTime * 0.7 + d.ph)) * (1 - dn * 2);
          c.drawImage(softDot("255,235,170"), d.x + ox - d.r, d.y + oy - d.r * 0.7, d.r * 2, d.r * 1.4);
        }
        c.globalCompositeOperation = "source-over";
      }
      for (const q of isleAmbience.p) {
        const x = q.x + ox,
          y = q.y + oy;
        if (q.k === "leaf") {
          c.save();
          c.translate(x, y);
          c.rotate(q.rot);
          c.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(q.rot)));
          c.globalAlpha = 0.85;
          c.fillStyle = q.c;
          c.beginPath();
          c.ellipse(0, 0, q.s, q.s * 0.45, 0, 0, 7);
          c.fill();
          c.strokeStyle = "rgba(0,0,0,.25)";
          c.lineWidth = 0.4;
          c.beginPath();
          c.moveTo(-q.s, 0);
          c.lineTo(q.s, 0);
          c.stroke();
          c.restore();
        } else if (q.k === "snow") {
          c.globalAlpha = 0.85;
          c.fillStyle = "#ffffff";
          c.beginPath();
          c.arc(x, y, q.s, 0, 7);
          c.fill();
        } else if (q.k === "ash") {
          c.globalAlpha = 0.6;
          c.fillStyle = Math.sin(q.ph * 9) > 0.6 ? "#ff9a50" : "#5a5050";
          c.fillRect(x - q.s / 2, y - q.s / 2, q.s, q.s);
        } else if (q.k === "fly") {
          const g = Math.max(0, Math.sin(gameTime * 1.8 + q.ph * 3));
          if (g < 0.05) continue;
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = 0.9 * g;
          c.drawImage(softDot(A.fly), x - 8, y - 8, 16, 16);
          c.fillStyle = "#fbffd0";
          c.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
          c.globalCompositeOperation = "source-over";
        } else {
          if (dn > 0.6) continue;
          c.globalAlpha = 0.75 * (0.5 + 0.5 * Math.sin(gameTime * 2 + q.ph)) * (1 - dn);
          c.fillStyle = `rgb(${A.pollen})`;
          c.beginPath();
          c.arc(x, y, q.s / 2, 0, 7);
          c.fill();
        }
      }
      c.restore();
    }

    const islandCreatures = { list: [], is: null, cache: {} };
    try {
      islandCreatures.cache = JSON.parse(lab08LocalStorage.getItem("mer-isle-cache") || "{}") || {};
    } catch (e) {
      islandCreatures.cache = {};
    }
    let footHp = 100,
      footHurtT = 0,
      footCalm = 0;
    function icLandPoint(is, fmin, fmax) {
      for (let k = 0; k < 30; k++) {
        const a = Math.random() * Math.PI * 2,
          f = fmin + Math.random() * (fmax - fmin),
          R = radiusAt(is, a) * f;
        const x = is.x + Math.cos(a) * R,
          y = is.y + Math.sin(a) * R;
        // jamais dans un élément de décor qui bloque (cache d'alpha inaccessible)
        if (!is.home && decorBloque(x, y, 16)) continue;
        if (!is.home || Math.hypot(x - foot.x, y - foot.y) > 120) return { x, y };
      }
      return { x: is.x, y: is.y };
    }
    function icMake(is, def, alpha, at) {
      const p = at || icLandPoint(is, 0.25, 0.72),
        mu = Math.max(1, distMult(is.x, is.y));
      const hp = Math.round(def.hp * mu * (alpha ? 3 : 1));
      return {
        ic: true,
        is,
        def,
        alpha,
        x: p.x,
        y: p.y,
        hx: p.x,
        hy: p.y,
        a: Math.random() * 7,
        hp,
        max: hp,
        dmg: Math.max(2, Math.round(def.dmg * 0.7 * Math.sqrt(mu) * (alpha ? 1.4 : 1))),
        aggro: false,
        cd: 1,
        flash: 0,
        st: "",
        stT: Math.random() * 2,
        ph: Math.random() * 9,
        wt: 0,
      };
    }
    function icCacheKey(is) {
      return String(islands.indexOf(is));
    }
    function icPopulate(is) {
      islandCreatures.list = [];
      islandCreatures.is = is;
      const def = is.kind === "maudite" ? IC_SQUELETTE : ICDEF[is.b] || ICDEF[0];
      if (is.kind === "maudite") {
        // île maudite : 4 à 6 squelettes qui errent (2.6.261)
        const n = 4 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) islandCreatures.list.push(icMake(is, def, false));
        is.icCache = null;
        return;
      }
      if (is.home) {
        if (!isNight()) return;
        const n = 1 + (Math.random() < 0.5 ? 1 : 0);
        for (let i = 0; i < n; i++) islandCreatures.list.push(icMake(is, def, false));
        return;
      }
      const n = 2 + (Math.random() < 0.5 ? 1 : 0);
      for (let i = 0; i < n; i++) islandCreatures.list.push(icMake(is, def, false));
      const ck = islandCreatures.cache[icCacheKey(is)];
      if (!ck || partie.dayT >= ck.back) {
        const spot =
          ck?.spot && !decorBloque(ck.spot.x, ck.spot.y, 16) ? ck.spot : icLandPoint(is, 0.15, 0.45);
        is.icCache = { x: spot.x, y: spot.y, open: false };
        const g = icMake(is, def, true, { x: spot.x + 18, y: spot.y + 6 });
        g.guard = is.icCache;
        islandCreatures.list.push(g);
      } else is.icCache = null;
    }
    function icHostileNow(m) {
      return m.aggro || isNight() || m.def.k === "squelette"; // (les squelettes de l'île maudite attaquent toujours)
    }
    // Points de vie à pied, lus ou modifiés depuis les autres parties (ex. : l'épave du corsaire)
    function piedPv(valeur) {
      if (valeur !== undefined) footHp = valeur;
      return footHp;
    }
    function icHurtFoot(dmg, from) {
      if (footHurtT > 0) return;
      footHp -= dmg;
      footHurtT = 0.7;
      footCalm = 0;
      shake = Math.max(shake, 0.18);
      popText(foot.x, foot.y - 30, "-" + dmg, "255,110,90");
      if (window.haptic) haptic("medium");
      if (audioCtx) tone(160, 0.12, "square", 0.05, 0, -60);
      if (footHp <= 0) {
        footHp = 50;
        islandCreatures.list = [];
        islandCreatures.is = null;
        shoreTarget = null;
        shoreMusket = null;
        embark();
        toast.textContent = "Tu t’es évanoui… Tu te réveilles à bord.";
        toast.style.color = "#ffd0c0";
        biomeBannerT = 3.4;
      }
    }
    // Depuis le bateau : on voit déjà les créatures de l'île proche (les mêmes qu'à pied, au même endroit).
    // Elles se promènent tranquillement ; elles ne deviennent dangereuses qu'une fois qu'on débarque.
    function icDepuisLaMer(dt) {
      let proche = null,
        best = Infinity;
      for (const is of islands) {
        if (is.home || !is.sprite || is.gen) continue;
        const d = Math.hypot(is.x - boat.x, is.y - boat.y) - is.r;
        if (d < REGLAGES.creaturesIles.vuesDepuisLaMer && d < best) {
          best = d;
          proche = is;
        }
      }
      if (!proche) {
        if (islandCreatures.is) {
          islandCreatures.list = [];
          islandCreatures.is = null;
          islandCreatures.shots = [];
        }
        return;
      }
      if (islandCreatures.is !== proche) icPopulate(proche);
      for (const m of islandCreatures.list) {
        if (m.hp <= 0) continue;
        m.flash = Math.max(0, m.flash - dt);
        m.ph += dt;
        m.aggro = false;
        if (Math.hypot(m.x - m.hx, m.y - m.hy) < 8 || m.wt > 4) {
          m.wt = 0;
          const p = icLandPoint(proche, 0.2, 0.7);
          m.hx = m.guard ? m.guard.x + (Math.random() - 0.5) * 50 : p.x;
          m.hy = m.guard ? m.guard.y + (Math.random() - 0.5) * 40 : p.y;
        } else m.wt += dt;
        const a = Math.atan2(m.hy - m.y, m.hx - m.x);
        m.a = m.a + angDiff(a, m.a) * Math.min(1, dt * 6);
        if (Math.hypot(m.hx - m.x, m.hy - m.y) > 2) {
          m.x += Math.cos(m.a) * m.def.sp * 0.35 * dt;
          m.y += Math.sin(m.a) * m.def.sp * 0.35 * dt;
        }
      }
    }
    function updateIsleCreatures(dt) {
      if (!foot.on || !foot.is || dt <= 0) {
        footHp = Math.min(100, footHp + dt * 2);
        if (!foot.on && dt > 0) icDepuisLaMer(dt);
        return;
      }
      if (islandCreatures.is !== foot.is) icPopulate(foot.is);
      if (foot.is.home && isNight() && !islandCreatures.list.length && Math.random() < dt * 0.02)
        icPopulate(foot.is);
      footHurtT = Math.max(0, footHurtT - dt);
      footCalm += dt;
      if (footCalm > 4) footHp = Math.min(100, footHp + dt * 5);
      const is = foot.is;
      const lumieres = lumieresNuit(is);
      for (const m of islandCreatures.list) {
        if (m.hp <= 0) continue;
        const D = m.def;
        m.flash = Math.max(0, m.flash - dt);
        m.cd = Math.max(0, m.cd - dt);
        m.stT -= dt;
        m.ph += dt;
        if (m.tas > 0) {
          // squelette à terre : il se relève après un moment (2.6.261)
          m.tas -= dt;
          if (m.tas <= 0) popText(m.x, m.y - 22, "Il se relève !", "255,210,150");
          continue;
        }
        const dx = foot.x - m.x,
          dy = foot.y - m.y,
          d = Math.hypot(dx, dy);
        if (!m.aggro && (d < (m.alpha ? 70 : 30) || (isNight() && d < 160))) m.aggro = true;
        if (m.aggro && !isNight() && d > 260 && !m.alpha) m.aggro = false;
        let tx = m.hx,
          ty = m.hy,
          sp = D.sp * 0.35;
        // La nuit, la lumière fait fuir les créatures : elles quittent la zone éclairée et n'y attaquent pas
        const aplat = REGLAGES.lumiere.aplatissement;
        const lumiere = lumieres.find((l) => Math.hypot(m.x - l.x, (m.y - l.y) / aplat) < l.r + D.r);
        m.fuitLumiere = !!lumiere;
        if (lumiere) {
          const fa = Math.atan2((m.y - lumiere.y) / aplat, m.x - lumiere.x);
          tx = lumiere.x + Math.cos(fa) * (lumiere.r + 60);
          ty = lumiere.y + Math.sin(fa) * (lumiere.r + 60) * aplat;
          sp = D.sp * 1.15;
        } else if (icHostileNow(m) && (m.aggro || d < 160)) {
          tx = foot.x;
          ty = foot.y;
          sp = D.sp;
          if (D.beh === "hitrun" && m.st === "flee") {
            tx = m.x - dx;
            ty = m.y - dy;
            if (m.stT <= 0) m.st = "";
          }
          if (D.beh === "spit") {
            if (d < 70) {
              tx = m.x - dx;
              ty = m.y - dy;
              sp = D.sp * 0.6;
            }
            if (m.st === "spitWind") sp = 0;
            if (m.cd <= 0 && d < 130 && m.st !== "spitWind") {
              // annonce façon Archero : trait rouge dans l'axe du crachat
              m.st = "spitWind";
              m.stT = REGLAGES.archero.annonce;
              m.ann = { kind: "trait", a: Math.atan2(dy, dx), len: 120, w: 22, dur: m.stT };
            }
            if (m.st === "spitWind" && m.stT <= 0) {
              m.st = "";
              m.cd = 2.2;
              const a = m.ann.a;
              for (let i = -1; i <= 1; i++)
                ((islandCreatures.shots = islandCreatures.shots || []),
                  islandCreatures.shots.push({
                    x: m.x,
                    y: m.y - 6,
                    vx: Math.cos(a + i * 0.18) * 150,
                    vy: Math.sin(a + i * 0.18) * 150,
                    life: 0.8,
                    dmg: Math.ceil(m.dmg * 0.6),
                  }));
            }
          }
          if (D.beh === "lunge") {
            if (m.st === "lunge") {
              sp = D.sp * 3.2;
              tx = m.x + Math.cos(m.ann.a) * 50;
              ty = m.y + Math.sin(m.ann.a) * 50;
            } else if (m.st === "lungeWind") {
              sp = 0;
              if (m.stT <= 0) {
                m.st = "lunge";
                m.a = m.ann.a;
                m.stT = 0.35;
              }
            } else if (m.stT <= 0 && d < 90) {
              // annonce façon Archero : trait rouge sur la ligne de la ruée
              m.st = "lungeWind";
              m.stT = REGLAGES.archero.annonce;
              m.ann = {
                kind: "trait",
                a: Math.atan2(dy, dx),
                len: D.sp * 3.2 * 0.35 + 20,
                w: D.r * 2 + 6,
                dur: m.stT,
              };
            }
            if (m.st === "lunge" && m.stT <= 0) {
              m.st = "";
              m.stT = 2.4;
            }
          }
          if (D.beh === "blink" && m.stT <= 0 && d > 40) {
            m.stT = 3.2;
            const a = Math.random() * 7;
            m.x = foot.x + Math.cos(a) * 55;
            m.y = foot.y + Math.sin(a) * 55;
            for (let p = 0; p < 10; p++)
              effects.push({
                x: m.x,
                y: m.y - 8,
                vx: (Math.random() - 0.5) * 60,
                vy: (Math.random() - 0.5) * 60,
                life: 0.5,
                c: "170,240,220",
                r: 2.5,
              });
          }
          if (D.beh === "dive") {
            m.alt =
              m.st === "dive" ? Math.max(0, (m.alt || 20) - dt * 60) : Math.min(26, (m.alt || 20) + dt * 30);
            if (m.st === "diveWind") {
              if (m.stT <= 0) {
                m.st = "dive";
                m.stT = 1;
              }
            } else if (m.stT <= 0 && m.st !== "dive" && d < 110) {
              // annonce façon Archero : cercle rouge là où la mouette va piquer
              m.st = "diveWind";
              m.stT = REGLAGES.archero.annonce;
              m.ann = { kind: "cercle", x: foot.x, y: foot.y, r: D.r + 14, dur: m.stT };
            }
            if (m.st === "dive" && m.stT <= 0) {
              m.st = "";
              m.stT = 2.5;
            }
            sp = m.st === "dive" ? D.sp * 1.4 : m.st === "diveWind" ? 0 : D.sp * 0.8;
            if (m.st === "dive") {
              tx = m.ann?.x ?? tx;
              ty = m.ann?.y ?? ty;
            }
          }
        } else if (Math.hypot(m.x - tx, m.y - ty) < 8 || m.wt > 4) {
          m.wt = 0;
          const p = icLandPoint(is, 0.2, 0.7);
          m.hx = m.guard ? m.guard.x + (Math.random() - 0.5) * 50 : p.x;
          m.hy = m.guard ? m.guard.y + (Math.random() - 0.5) * 40 : p.y;
        } else m.wt += dt;
        if (D.beh === "hide" && m.st === "hide") {
          sp = 0;
          if (m.stT <= 0) m.st = "";
        }
        const a = Math.atan2(ty - m.y, tx - m.x);
        m.a = m.a + angDiff(a, m.a) * Math.min(1, dt * 6);
        if (Math.hypot(tx - m.x, ty - m.y) > 2) {
          m.x += Math.cos(m.a) * sp * dt;
          m.y += Math.sin(m.a) * sp * dt;
        }
        // reste sur l'île
        if (!D.fly) {
          const ia = Math.atan2(m.y - is.y, m.x - is.x),
            R = radiusAt(is, ia) * 0.86,
            rr = Math.hypot(m.x - is.x, m.y - is.y);
          if (rr > R) {
            m.x = is.x + Math.cos(ia) * R;
            m.y = is.y + Math.sin(ia) * R;
          }
        }
        if (
          !m.fuitLumiere &&
          icHostileNow(m) &&
          d < D.r + 12 &&
          m.cd <= 0 &&
          (D.beh !== "dive" || m.st === "dive" || !D.fly) &&
          m.st !== "hide"
        ) {
          m.cd = 1.2;
          icHurtFoot(m.dmg, m);
          if (D.beh === "hitrun") {
            m.st = "flee";
            m.stT = 1.2;
          }
          if (D.beh === "dazzle") islandCreatures.dazzle = 1;
        }
      }
      islandCreatures.dazzle = Math.max(0, (islandCreatures.dazzle || 0) - dt * 1.4);
      if (islandCreatures.shots)
        for (let i = islandCreatures.shots.length - 1; i >= 0; i--) {
          const b = islandCreatures.shots[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.life -= dt;
          if (Math.hypot(b.x - foot.x, b.y - foot.y) < 10) {
            icHurtFoot(b.dmg);
            b.life = 0;
          }
          if (b.life <= 0) islandCreatures.shots.splice(i, 1);
        }
      if (shoreTarget?.ic && shoreTarget.hp <= 0) {
        shoreTarget = null;
        shoreMusket = null;
      }
      // au corps à corps, le personnage s'approche tout seul de la créature sélectionnée
      if (shoreTarget?.ic && shoreTarget.hp > 0) {
        const mdl = landCombatModel(),
          q = shoreTarget,
          dq = Math.hypot(q.x - foot.x, q.y - foot.y);
        if (
          mdl?.blade &&
          q !== cibleAutoRive &&
          dq > mdl.range * 0.8 &&
          (!foot.goal || foot.goal.ic) &&
          gameTime - (foot.manualT ?? -9) > 0.6
        )
          foot.goal = { k: "walk", x: q.x, y: q.y, ic: true };
        else if (foot.goal?.ic && (!mdl?.blade || dq <= mdl.range * 0.8)) foot.goal = null;
      } else if (foot.goal?.ic) foot.goal = null;
      // la cache gardée s'ouvre quand on s'en approche, une fois l'alpha vaincu
      const ck = is.icCache;
      if (
        ck &&
        !ck.open &&
        !islandCreatures.list.some((m) => m.alpha && m.hp > 0) &&
        Math.hypot(foot.x - ck.x, foot.y - ck.y) < 26
      ) {
        ck.open = true;
        const mu = Math.max(1, distMult(is.x, is.y)),
          g = Math.round(25 * mu);
        partie.gold += g;
        showGold();
        popText(ck.x, ck.y - 24, "+" + g + " or", "255,215,94");
        lootRes(ck.x, ck.y - 10, NODE_RES[is.b] || "r:pierre", 2 + Math.floor(mu));
        if (Math.random() < 0.25) lootRes(ck.x, ck.y - 36, "r:coeur", 1);
        islandCreatures.cache[icCacheKey(is)] = {
          back: partie.dayT + DAY_LENGTH * 3,
          spot: { x: ck.x, y: ck.y },
        };
        try {
          lab08LocalStorage.setItem("mer-isle-cache", JSON.stringify(islandCreatures.cache));
        } catch (e) {
          softErr(e);
        }
        saveGame();
      }
    }
    function icDamage(m, dmg, element) {
      if (m.hp <= 0) return;
      if (m.def.beh === "hide" && m.st === "hide") dmg /= 3;
      if (m.def.beh === "hide" && Math.random() < 0.5) {
        m.st = "hide";
        m.stT = 1.4;
      }
      m.hp -= dmg;
      m.flash = 0.15;
      m.aggro = true;
      popText(m.x, m.y - 22, "-" + Math.max(1, Math.round(dmg)), "255,235,200");
      if (m.hp <= 0 && m.def.k === "squelette" && !m.releve) {
        // squelette : il s'effondre une première fois, puis se relève avec la moitié de sa vie
        m.releve = true;
        m.tas = REGLAGES.mine.squeletteReleve;
        m.hp = Math.ceil(m.max / 2);
        popText(m.x, m.y - 20, "Il s'effondre…", "220,225,210");
        if (shoreTarget === m) {
          shoreTarget = null;
          shoreMusket = null;
        }
        return;
      }
      if (m.hp <= 0) {
        const is = m.is,
          mu = Math.max(1, distMult(is.x, is.y)),
          g = Math.round((m.alpha ? 20 : 3) * mu);
        partie.gold += g;
        showGold();
        popText(m.x, m.y - 36, "+" + g + " or", "255,215,94");
        // Épée du roi : chaque créature vaincue rend 3 PV
        if (element === "curse" && footHp < 100) {
          footHp = Math.min(100, footHp + 3);
          popText(foot.x, foot.y - 26, "+3", "150,230,140");
        }
        if (Math.random() < (m.alpha ? 1 : 0.45))
          lootRes(m.x, m.y - 12, NODE_RES[is.b] || "r:pierre", m.alpha ? 2 : 1);
        if (Math.random() < (m.alpha ? 0.1 : 0.01)) lootRes(m.x, m.y - 26, "r:coeur", 1);
        for (let p = 0; p < 12; p++)
          effects.push({
            x: m.x,
            y: m.y - 6,
            vx: (Math.random() - 0.5) * 90,
            vy: (Math.random() - 0.5) * 90,
            life: 0.6,
            c: "230,220,200",
            r: 3,
          });
        if (m.alpha) {
          toast.textContent = "Le gardien est vaincu · sa cache est à toi";
          toast.style.color = "#ffe29a";
          biomeBannerT = 3;
        }
        if (shoreTarget === m) {
          shoreTarget = null;
          shoreMusket = null;
        }
      }
    }
    function icHitAt(b) {
      const q = shoreTarget;
      let hit = false;
      for (const m of islandCreatures.list) {
        if (m.hp > 0 && Math.hypot(m.x - b.x, m.y - b.y) < m.def.r * (m.alpha ? 2.2 : 1.4) + 6) {
          // arc : une flèche sur une créature qui ne t'a pas repéré fait +50 %
          let dmg = b.dmg || 1;
          if (b.arrow && !m.aggro) {
            dmg *= 1.5;
            popText(m.x, m.y - 34, "Surprise !", "200,240,170");
          }
          icDamage(m, dmg, b.element);
          hit = true;
          break;
        }
      }
      return hit;
    }
    // Lames : trois coups enchaînés en moins de 1,8 s, le 3e fait double dégâts (pas les outils)
    const comboLame = { n: 0, t: -9 };
    function coupLame(model, x, y) {
      if (!model?.blade || model.tool) return 1;
      comboLame.n = gameTime - comboLame.t < 1.8 ? comboLame.n + 1 : 1;
      comboLame.t = gameTime;
      if (comboLame.n < 3) return 1;
      comboLame.n = 0;
      popText(x, y - 34, "Coup double !", "255,210,120");
      return 2;
    }
    // Carabine : la balle traverse et touche une 2e créature derrière ; fusil de corsaire : recul
    function effetsTir(model, q, angle, dmg) {
      if (model.perce) {
        const ux = Math.cos(angle),
          uy = Math.sin(angle);
        const derriere = islandCreatures.list.find((m) => {
          if (m === q || m.hp <= 0) return false;
          const dx = m.x - q.x,
            dy = m.y - q.y,
            av = dx * ux + dy * uy;
          return av > 0 && av < 110 && Math.abs(dx * uy - dy * ux) < 18 + m.def.r;
        });
        if (derriere) icDamage(derriere, dmg * 0.7, model.element);
      }
      if (model.recul && q.hp > 0) {
        const nx = q.x + Math.cos(angle) * 22,
          ny = q.y + Math.sin(angle) * 22;
        if (walkable(q.is || foot.is, nx, ny)) {
          q.x = nx;
          q.y = ny;
        }
      }
    }
    function icTap(wx, wy) {
      if (!foot.on) return null;
      let best = null,
        bd = 1e9;
      for (const m of islandCreatures.list) {
        if (m.hp <= 0) continue;
        const d = Math.hypot(wx - m.x, wy - (m.y - 8));
        if (d < m.def.r * (m.alpha ? 2.2 : 1.5) + 14 && d < bd) {
          bd = d;
          best = m;
        }
      }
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
