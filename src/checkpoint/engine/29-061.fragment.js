        }
        up();
        haptic("medium");
      });
    })();
    // Sons des menus : ouverture / fermeture des fenêtres et petit clic des boutons (volume « Effets »)
    window.menuSound = function (k) {
      if (!audioCtx) return;
      try {
        if (k === "open") {
          tone(620, 0.09, "sine", 0.035);
          tone(930, 0.1, "sine", 0.025, 0.05);
        } else if (k === "close") {
          tone(700, 0.08, "sine", 0.03, 0, -220);
        } else {
          tone(1100, 0.03, "triangle", 0.022);
        }
      } catch (e) {
        softErr(e);
      }
    };
    document.addEventListener(
      "pointerdown",
      (e) => {
        const b = e.target.closest && e.target.closest("button");
        if (b && b.closest(".overlay,#tune,#titleEl,#weatherPanel,#errLogEl")) {
          menuSound("tick");
          haptic("light");
        }
      },
      true,
    );
    // Pièces qui volent vers le compteur d'or, vibration quand on gagne de l'or, prend un coup ou pêche
    (function () {
      let lastGold = partie.gold,
        lastHp = partie.boatHp,
        lastFish = null;
      const chip = document.querySelector(".goldchip");
      function coinsFly(n) {
        if (!chip) return;
        const r = chip.getBoundingClientRect(),
          tx = r.left + 16,
          ty = r.top + r.height / 2,
          sx = innerWidth / 2,
          sy = innerHeight * 0.55;
        for (let i = 0; i < n; i++) {
          const c = document.createElement("i");
          c.className = "coin";
          c.style.cssText =
            "position:fixed;left:0;top:0;z-index:70;pointer-events:none;width:14px;height:14px";
          document.body.appendChild(c);
          const ox = (Math.random() - 0.5) * 60,
            oy = (Math.random() - 0.5) * 30;
          const an = c.animate(
            [
              { transform: `translate(${sx + ox}px,${sy + oy}px) scale(.6)`, opacity: 0 },
              {
                transform: `translate(${sx + ox}px,${sy + oy - 26}px) scale(1.15)`,
                opacity: 1,
                offset: 0.25,
              },
              { transform: `translate(${tx}px,${ty}px) scale(.8)`, opacity: 1 },
            ],
            { duration: 650 + i * 60, easing: "cubic-bezier(.5,0,.6,1)", delay: i * 45 },
          );
          an.onfinish = () => {
            c.remove();
            if (i === n - 1) {
              chip.animate(
                [{ transform: "scale(1)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }],
                { duration: 220 },
              );
            }
          };
        }
      }
      window.__fxWatch = function () {
        if (partie.gold > lastGold && !window.TITLE_ON) {
          const d = partie.gold - lastGold;
          coinsFly(Math.min(6, 1 + Math.floor(Math.log2(1 + d / 5))));
          haptic("light");
        }
        if (partie.boatHp < lastHp - 0.5) haptic(partie.boatHp < lastHp - 8 ? "heavy" : "medium");
        let fc = 0;
        try {
          fc = Object.values(partie.flog || {}).reduce((a, v) => a + ((v && v.n) || 0), 0);
        } catch (e) {
          softErr(e);
        }
        if (lastFish !== null && fc > lastFish) haptic("success");
        lastFish = fc;
        lastGold = partie.gold;
        lastHp = partie.boatHp;
      };
    })();
    // Sons d'ouverture / fermeture : branchés sur l'affichage des fenêtres
    (function () {
      const desc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "hidden");
      Object.defineProperty(HTMLElement.prototype, "hidden", {
        configurable: true,
        enumerable: desc.enumerable,
        get() {
          return desc.get.call(this);
        },
        set(v) {
          const was = desc.get.call(this);
          desc.set.call(this, v);
          if (
            this.classList &&
            (this.classList.contains("overlay") || this.id === "tune") &&
            was !== !!v &&
            !window.TITLE_ON
          )
            menuSound(v ? "close" : "open");
        },
      });
    })();
    // Une erreur pendant une image ne fige plus le jeu : elle est notée dans le journal et l'image suivante repart.
    // Batterie. Quand le jeu est en pause derrière un menu qui couvre l'écran, l'île n'est redessinée
    // qu'environ 10 fois par seconde (on ne la voit pas). Retour immédiat à la normale à la fermeture.
    let coverChk = 0,
      coverOn = false,
      coverWas = false,
      coverLast = 0,
      skipAdapt = false;
    function menuCoversScreen(now) {
      if (now - coverChk < 200) return coverOn;
      coverChk = now;
      coverOn = false;
      if (!paused && tune.hidden) return false;
      const A = innerWidth * innerHeight * 0.8;
      for (const el of document.querySelectorAll(".overlay:not([hidden])>.card,#tune:not([hidden])")) {
        const r = el.getBoundingClientRect();
        if (r.width * r.height >= A) {
          coverOn = true;
          break;
        }
      }
      return coverOn;
    }
    let loopErrN = 0, merPerfReportAt=0;
    function loop(now) {
      if(window.__merWorkshopIsOpen?.()){merResolutionController.reset();window.__merPerf48.reset("atelier");last=now;requestAnimationFrame(loop);return;}
      const cov = !document.hidden && menuCoversScreen(now);
      if (cov && now - coverLast < 95) {
        requestAnimationFrame(loop);
        return;
      }
      coverLast = now;
      skipAdapt = cov || coverWas;
      coverWas = cov;
      const perfMode=document.hidden?"masqué":cov||paused||window.TITLE_ON||!tune.hidden?"menu":"jeu",perfStart=performance.now();
      let perfFailed=false;
      try {
        runFrame(now);
      } catch (e) {
        perfFailed=true;
        W = Math.max(1, innerWidth);
        H = Math.max(1, innerHeight);
        loopErrN++;
        if (loopErrN <= 20 && window.__merReport)
          window.__merReport(
            ((e && e.message) || String(e)) +
              " · " +
              (((e && e.stack) || "").split("\n")[1] || "").trim().slice(0, 120),
          );
        try {
          if (ctx.reset) ctx.reset();
          else for (let k = 0; k < 12; k++) ctx.restore();
          ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        } catch (_) {}
        requestAnimationFrame(loop);
      } finally {
        window.__merPerf48.record(now,performance.now()-perfStart,perfMode,perfFailed);
        if(perfMode==="jeu"&&now-merPerfReportAt>=1000){window.__merLastGameplayPerf=window.__merPerf48.snapshot();merPerfReportAt=now;}
      }
    }
    function runFrame(now) {
      speechReset(); // bulles de texte : on repart d'un écran vide à chaque image
      syncOriginAction();
      syncDockRepair();
      syncFieldAttack();
      const wreckEntry = availableWreckEntry();
      wreckEnterBtn.hidden = !wreckEntry;
      landBtn.hidden = !availableLanding();
      embarkBtn.hidden = !availableBoarding();
      syncWhaleRescue();
      shopEnter.hidden = !shopEntryNearby();
      window.__merStarted = true;
      if (window.__fxWatch) __fxWatch();
      if (window.TITLE_ON && last) gameTime += Math.min(0.05, Math.max(0, now - last) / 1000);
      if (last) {
        const ms = Math.max(0, now - last);
        fpsTick(now, ms);
        MER_PERF.frames++;
        MER_PERF.totalMs += ms;
        MER_PERF.maxMs = Math.max(MER_PERF.maxMs, ms);
        if (MER_PERF.frames >= 300) {
          MER_PERF.avgFrameMs = MER_PERF.totalMs / MER_PERF.frames;
          MER_PERF.frames = 0;
          MER_PERF.totalMs = 0;
          MER_PERF.maxMs = 0;
        }
      }
      if ((paused || document.hidden) && crew.playing > 0) {
        crew.playing = 0;
        crew.nextTune = 4;
        stopShanty();
      }
      adaptRes((now - last) / 1000);
      const rdt = Math.min(0.05, (now - last) / 1000);
      if (slowT > 0 && !paused && !document.hidden) slowT -= rdt;
      if (combat.hitStop > 0 && !document.hidden) combat.hitStop -= rdt;
      const dt =
        paused || !tune.hidden || document.hidden
          ? 0
          : combat.hitStop > 0
            ? rdt * 0.08
            : rdt * (slowT > 0 ? 0.25 : 1);
      lastDt = dt;
      realDt = paused || !tune.hidden || document.hidden ? 0 : rdt;
      last = now;
      // Une touche maintenue produit un vecteur de déplacement, sans simuler de clic.
      if (!paused && tune.hidden && !document.hidden && !touch && heldKeys.size) {
        let dx = 0,
          dy = 0;
        for (const k of heldKeys) {
          if (k === "ArrowLeft" || k.toLowerCase() === "a") dx--;
          if (k === "ArrowRight" || k.toLowerCase() === "d") dx++;
          if (k === "ArrowUp" || k.toLowerCase() === "w") dy--;
          if (k === "ArrowDown" || k.toLowerCase() === "s") dy++;
        }
        const n = Math.hypot(dx, dy);
        if (n) {
          dx /= n;
          dy /= n;
          touch = {
            ox: W / 2,
            oy: H * 0.58,
            x: W / 2 + dx * 110,
            y: H * 0.58 + dy * 110,
            moved: true,
            keyboard: true,
          };
        }
      }
      if (touch && touch.keyboard && (!heldKeys.size || paused || document.hidden)) touch = null;
      if (wreckVisit.active) {
        if (dt > 0) updateWreckVisit(dt);
        if (wreckVisit.active) {
          if (wreckVisit.scene === WRECK_SCENE) drawWreckVisit();
          else if (wreckVisit.scene === CORSAIR_SCENE) drawCorsaire();
          else if (wreckVisit.scene === WHALE_SCENE) drawWhaleMouth();
          else if (wreckVisit.scene === FORGE_CAVE) drawForgeCave();
          else drawIslandInterior();
          requestAnimationFrame(loop);
          return;
        }
      }
      if (mine.on) {
        mineUpdate(dt);
        updateAmbient(realDt);
        bldTick(dt);
        if (mine.on) {
          mineDraw(rdt);
          drawVictory(realDt);
          requestAnimationFrame(loop);
          return;
        }
      }
      const st = step(dt);
      updateCombat(dt);
      updateChests(dt);
      updateTreasure(dt);
      updateDrift(dt);
      updateCorsaireMer(dt);
      updateSea202(dt);
      updateDaily(dt);
      updateMerchant(dt);
      updateMarket(dt);
      updateVillageLife(dt);
      updateTide(dt);
      updateNature(dt);
      updateFauna(dt);
      updateIEV(dt);
      if (gameTime % 1 < dt) updateSeason();
      if (gameTime % 1 < dt) updateMoonFish();
      updateAmbient(realDt);
      if (gameTime % 0.5 < dt) {
        updateCards();
        isleBtnSync();
        renderIsleLive();
        tripTick();
        dangerHud();
        if (!tune.hidden) syncHullReserve();
      }
      bldTick(dt);
      veilleeTick(dt);
      evt2Tick(dt);
      secTick(dt);
      secUI();
      if (gameTime % 1 < dt) updateVillage();
      updateGuardians(dt);
      updateOrbs(dt);
      updateFish(dt);
      updateLife(dt);
      updateSky(dt);
      updateKraken(dt);
      updateCrew(dt);
      updateMap(dt);
      manageIslands();
      updateZoneHint(dt);
      accShield();
      draw(st);
      drawMerFoam();
      drawSea202();
      requestAnimationFrame(loop);
    }

    // Ce que cette partie montre au reste du jeu
    return { ORIGIN_HAIR_DAYS, ORIGIN_BEARD_DAYS, originCustomize, loop };
  })();
  // Accès réservé aux tests automatiques (seulement avec ?test=1 dans l'adresse)
  if (/[?&]test=1/.test(location.search))
    window.__test = {
      mineEnter,
      drawToolGlyph,
      footAct,
      toolWear,
      mineLoad,
      mineExit,
      foot,
      cam,
      get MX() {
        return mine;
      },
      fish,
      tryFish,
      startCast,
      crew,
      get boat() {
        return boat;
      },
      get inventory() {
        return partie.inventory;
      },
      get fishXp() {
        return partie.fxpVal;
      },
      get fishLevel() {
        return partie.flevel;
      },
      SPECIES,
      schools,
      serpents,
      makeMonster,
      setNavalTarget,
      damageHull,
      hpMax,
      get xp() {
        return partie.xp;
      },
      get boatHp() {
        return partie.boatHp;
      },
      get sinking() {
        return partie.sinking;
      },
      combat,
      boatParts,
      get turretCd() {
        return turretCd;
      },
      get WEAPON() {
        return partie.WEAPON;
      },
      MINE,
      get fieldGearOwned() {
        return partie.fieldGearOwned;
      },
      STOCK,
      PLACE,
      PL_DEF,
      addRes,
      buildings,
      bldTick,
      bldCollect,
      get DAY_LENGTH() {
        return DAY_LENGTH;
      },
      get placing() {
        return placing;
      },
      saveGame,
      sacEtat,
      corsaireSite,
      scaph,
      wreckVisit,
      piedPv,
      islandCreatures,
      FIRE,
      CAMP,
      lumieresNuit,
      epaves,
      creerEpave,
      islands,
      disembark,
      embark,
      decorBloque,
      placeCoque,
      lieuPecheAt,
      lieuxPeche,
      sailK,
      cRange,
      cargoSlots,
      coupLame,
      vieEauEtat,
      partie,
      get weatherState() {
        return weatherState;
      },
      get gold() {
        return partie.gold;
      },
      get level() {
        return partie.level;
      },
      get paused() {
        return paused;
      },
      defeatMineEnemy,
      mBreak: breakMineRock,
      REGLAGES,
    };
  requestAnimationFrame(loop);
});