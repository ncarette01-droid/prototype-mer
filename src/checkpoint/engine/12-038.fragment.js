

function navalOpen(s){return merNavalOpen(s);}
    function navalDamageFactor(s, x, y){return merNavalDamageFactor(s, x, y, REEF_CRAB, angDiff);}
    function updateCombat(dt) {
      if (dt <= 0) return;
      for (let i = serpents.length - 1; i >= 0; i--) {
        const s = serpents[i];
        if (s.heads) {
          for (const head of s.heads) if (head.hp > 0) head.hp -= burnDamage(head, dt);
          s.hp = s.heads.reduce((sum, h) => sum + Math.max(0, h.hp), 0);
        } else s.hp -= burnDamage(s, dt);
        if (s.hp <= 0) killMonster(s, i);
      }
      // Apparitions (un banc compte pour un seul monstre)
      updateDanger(dt);
      const DV = DANGER.v;
      const coast = homeCoastDistance(boat.x, boat.y),
        tier = encounterTier(boat.x, boat.y, coast),
        harborSafe = tier < 0,
        dk = dangerK(boat.x, boat.y);
      if (harborSafe) {
        spawnT = 0;
        burnT = 0;
        poisonT = 0;
        inkT = 0;
      } else if (!foot.on && !partie.sinking) {
        spawnT -= dt;
        if (spawnT <= 0) {
          const offshore = tier >= 1,
            night = isNight(),
            bloodMoon = specialEvent.cur === "sang",
            isle = offshore && nearIsle();
          spawnT =
            (seaEncounterDelay(coast) + Math.random() * 6) *
            0.8 *
            (offshore && night ? 0.72 : 1) *
            (offshore && bloodMoon ? 0.5 : 1) *
            (1 - 0.55 * DV) *
            (isle ? 0.8 : 1);
          const load = serpents.reduce(
            (a, s) => a + (SEA_MONSTER_TYPES[s.type].tier === 3 ? 0 : 1 / (s.gs || 1)),
            0,
          );
          const cap = offshore
            ? C.maxSerp + 1 + Math.floor(dk * 3) + (night ? 1 : 0) + Math.floor(DV * 3) + (isle ? 1 : 0)
            : 1;
          if (load < cap - 0.01) {
            const n0 = serpents.length,
              reps = Math.min(Math.ceil(cap - load), 1 + Math.floor(DV * 2.2));
            for (let k = 0; k < reps; k++) spawnSerpent();
            for (let i = n0; i < serpents.length; i++) {
              const s = serpents[i];
              s.rage = offshore ? Math.max(1 + 0.4 * DV, 1 + 0.35 * dk, bloodMoon ? 1.3 : 1) : 1;
              if (offshore && (DV > 0.3 || bloodMoon)) s.aggro = 60;
            }
          }
        }
      }
      updatePirate(dt);
      updateEvents(dt);
      updateHordeBoss(dt);
      updateMortar(dt);
      updateRam(dt);
      if (inkT > 0) inkT -= dt;
      const boatSafe = harborSafe || (biomeAt(boat.x, boat.y) === 0 && inShallow(boat.x, boat.y, -10));
      if (burnT > 0 && !partie.sinking) {
        burnT -= dt;
        damageHull(2 * dt);
        if (Math.random() < dt * 12)
          effects.push({
            x: boat.x + (Math.random() - 0.5) * 30,
            y: boat.y + (Math.random() - 0.5) * 16,
            vx: 0,
            vy: -30,
            life: 0.6,
            c: "255,140,40",
            r: 3,
          });
      }
      if (poisonT > 0 && !partie.sinking) {
        poisonT -= dt;
        damageHull(1.6 * dt);
        if (Math.random() < dt * 10)
          effects.push({
            x: boat.x + (Math.random() - 0.5) * 30,
            y: boat.y + (Math.random() - 0.5) * 16,
            vx: 0,
            vy: -18,
            life: 0.8,
            c: "150,230,80",
            r: 3,
          });
      }
      for (let i = serpents.length - 1; i >= 0; i--) {
        const s = serpents[i],
          head = s.segs[0],
          ty = s.type || 0,
          M = SEA_MONSTER_TYPES[ty],
          mu = s.mu || 1;
        const dx = boat.x - head.x,
          dy = boat.y - head.y,
          d = Math.hypot(dx, dy),
          toB = Math.atan2(dy, dx);
        if (d > 1500) {
          serpents.splice(i, 1);
          continue;
        }
        const retreat = harborSafe || tier < M.tier,
          plan = NAVAL_ATTACK[ty];
        const patrolNear =
          !s.wreckPatrol ||
          (Math.hypot(boat.x - s.hx, boat.y - s.hy) < WRECK_PATROL_RADIUS && wreckShelterAt(boat.x, boat.y));
        const chasing = navalPursuit(s, M, d, !retreat && patrolNear && !partie.sinking && !foot.on, dt);
        if (plan && !chasing && s.naval) {
          s.naval = null;
          s.hidden = false;
          s.mode = "";
          s.dashCd = 2;
        }
        const refuge = M.tier > 0 && wreckShelterAt(boat.x, boat.y) ? STARTER_WRECK : HOME;
        if (retreat) {
          s.latch = null;
          s.aggro = 0;
          s.dash = 0;
          s.charge = 0;
          if (s.mode === "dart") s.mode = "";
          if (s.heads) for (const h of s.heads) h.strike = 0;
        }
        if (s.heads && foot.on) for (const h of s.heads) h.strike = 0;
        if (ty === PIRATE || M.ev) {
          if (ty === PIRATE ? !isNight() && !s.inv : !evActive(M.ev)) {
            s.fade -= dt * 0.4;
            s.hidden = true;
            if (s.fade <= 0) {
              serpents.splice(i, 1);
              continue;
            }
          } else {
            s.fade = Math.min(1, s.fade + dt * 0.5);
            if (M.ev && s.fade < 1) s.hidden = s.fade < 0.6;
            else if (M.ev) s.hidden = false;
          }
        }
        const nightK =
            (isNight() ? 1.15 : 1) *
            (s.noct ? 1.25 : 1) *
            (s.slowT > 0 ? 0.5 : elementalMobility(s)) *
            (1 + 0.15 * (mu - 1)) *
            (s.rage || 1),
          spK = (1 + 0.15 * (mu - 1)) * (s.rage || 1);
        s.aggro -= dt;
        s.dashCd -= dt;
        s.st -= dt;
        s.tink -= dt;
        if (s.slowT > 0) s.slowT -= dt;
        if (s.latch) {
          const L = s.latch;
          L.t -= dt;
          s.bite = 1;
          const ba = boat.a + L.a;
          head.x = boat.x + Math.cos(ba) * 18;
          head.y = boat.y + Math.sin(ba) * 18;
          s.h = ba + Math.PI;
          s.hidden = false;
          for (let k = 1; k < s.segs.length; k++) {
            const a2 = s.segs[k - 1],
              b2 = s.segs[k];
            const ddx = b2.x - a2.x,
              ddy = b2.y - a2.y,
              dd = Math.hypot(ddx, ddy) || 1;
            b2.x = a2.x + (ddx / dd) * M.gap;
            b2.y = a2.y + (ddy / dd) * M.gap;
          }
          if (damageHull(3 * mu * dt)) {
            hurtT = Math.max(hurtT, 0.08);
            if (Math.random() < dt * 6)
              effects.push({
                x: head.x,
                y: head.y,
                vx: (Math.random() - 0.5) * 30,
                vy: (Math.random() - 0.5) * 30,
                life: 0.5,
                c: "150,30,40",
                r: 2.5,
              });
          }
          if (L.t <= 0 || s.hp < L.hp0 * 0.65 || foot.on || docked()) {
            s.latch = null;
            s.dash = 0;
            s.dashCd = 3;
            s.h = boat.a + L.a;
            head.x += Math.cos(s.h) * 30;
            head.y += Math.sin(s.h) * 30;
            popText(head.x, head.y - 14, "Décrochée !", "220,200,160");
          }
          s.flash -= dt;
          if (s.flinch > 0) s.flinch -= dt;
          continue;
        }
        const LEG = M.tier === 3;
        const approaching = chasing && !s.rodeur;
        if (
          M.tier === 0 &&
          !s.warned &&
          approaching &&
          d < Math.max(165, (Math.min(W, H) / zoomCur) * 0.42)
        ) {
          s.warned = true;
          s.ripple = 1.25;
        }
        s.ripple = Math.max(0, (s.ripple || 0) - dt);
        const engaged = approaching && (M.tier !== 0 || (s.warned && s.ripple <= 0));
        if (engaged && !s.hidden && d < 460) seeMonster(ty);
        let target = s.wander,
          speed = M.wander,
          turn = 1.9;
        if (!engaged) s.wander += (Math.random() - 0.5) * dt * 2;
        if (!engaged && s.isle) {
          if (!s.wreckPatrol) s.orbA += dt * 0.12;
          target = s.wander = guardOrbit(s, head);
        }
        if (plan && engaged) ({ target, speed, turn } = navalMotion(s, M, plan, d, toB, dt, spK, boatSafe));
        else if (s.dash > 0) {
          s.dash -= dt;
          target = s.h;
          speed = (M.dash || M.speed * 2) * spK;
          turn = 0;
        } else if (engaged)
          switch (M.ai) {
            case "circle": {
              // barracudas : tournent autour puis foncent
              if (s.mode === "dart") {
                target = toB;
                speed = M.speed * 1.9 * nightK;
                turn = 4;
                if (s.st <= 0) s.mode = "";
              } else {
                s.orb += dt * 1.1;
                const tx = boat.x + Math.cos(s.orb) * 95,
                  ty2 = boat.y + Math.sin(s.orb) * 95;
                target = Math.atan2(ty2 - head.y, tx - head.x);
                speed = M.speed * nightK;
                turn = 4;
                if (s.dashCd <= 0 && d < 170) {
                  s.mode = "dart";
                  s.st = 0.8;
                  s.dashCd = 2.5 + Math.random() * 2.5;
                }
              }
              break;
            }
            case "pack": {
              // phoques-loups : chacun arrive par un côté différent
              const off = d > 110 ? 75 : 0,
                tx = boat.x + Math.cos(s.orb) * off,
                ty2 = boat.y + Math.sin(s.orb) * off;
              target = Math.atan2(ty2 - head.y, tx - head.x);
              speed = M.speed * nightK;
              turn = 3.2;
              break;
            }
            case "boom":
              target = toB;
              speed = M.speed * nightK;
              turn = 3.5;
              break;
            case "stalk": {
              // requin : aileron qui tourne, puis charge
              if (s.mode === "fin") {
                if (s.st > 0) {
                  const ta = Math.atan2(head.y - boat.y, head.x - boat.x) + 0.55,
                    tx = boat.x + Math.cos(ta) * 240,
                    ty2 = boat.y + Math.sin(ta) * 240;
                  target = Math.atan2(ty2 - head.y, tx - head.x);
                  speed = M.speed * nightK;
                } else {
                  target = toB;
                  speed = M.speed * 0.6;
                  turn = 2.6;
                  if (Math.abs(angDiff(toB, s.h)) < 0.3 && d < 380) {
                    s.mode = "hunt";
                    s.dash = 1.4;
                    s.h = Math.atan2(boat.y + boat.vy * 0.6 - head.y, boat.x + boat.vx * 0.6 - head.x);
                    s.st = 2.2;
                    splashAt(head.x, head.y, 12, 1.2);
                  }
                }
              } else {
                target = toB;
                speed = M.speed * nightK;
                if (s.st <= 0) {
                  s.mode = "fin";
                  s.st = 3.5 + Math.random() * 2;
                }
              }
              break;
            }
            case "spit":
            case "lob": {
              // poisson-archer, crabe : gardent leurs distances
              const lo = M.ai === "spit" ? 150 : 170,
                hi = M.ai === "spit" ? 250 : 270;
              if (M.ai === "lob" && d < M.rad(0) * s.sk + 60) {
                target = toB;
                speed = M.speed;
              } else {
                target = d < lo ? toB + Math.PI : d > hi ? toB : toB + Math.PI / 2;
                speed = d > lo && d < hi ? M.speed * 0.5 : M.speed * nightK;
              }
              if (M.ai === "lob") {
                turn = 0.6;
                if (d > lo && d < hi + 60) {
                  target = toB;
                  speed = 0;
                }
              }
              break;
            }
            case "ambush": {
              // crocodile
              if (s.mode === "lurk") {
                speed = 4;
                target = s.h;
                turn = 0;
                s.hidden = true;
                if (d < 170 && !partie.sinking) {
                  s.mode = "strike";
                  s.hidden = false;
                  s.h = toB;
                  s.dash = 0.75;
                  s.jaw = 1;
                  s.st = 5;
                  splashAt(head.x, head.y, 18, 1.5);
                  shake = Math.max(shake, 0.2);
                  seeMonster(ty);
                }
              } else {
                target = toB;
                speed = M.speed * nightK;
                if (s.st <= 0 && d > 280 && s.aggro <= 0) {
                  s.mode = "lurk";
                  s.hidden = true;
                  splashAt(head.x, head.y, 10, 0.8);
                }
              }
              break;
            }
            case "dive": {
              // narval
              if (s.mode === "dive") {
                s.hidden = true;
                target = toB;
                speed = M.speed * 1.4;
                turn = 2.5;
                if (Math.random() < dt * 14) ripples.push({ x: head.x, y: head.y, r: 2, life: 0.7, max: 12 });
                if (s.st <= 0 || d < 110) {
                  s.mode = "";
                  s.hidden = false;
                  s.h = toB;
                  s.dash = 0.9;
                  splashAt(head.x, head.y, 20, 1.5);
                  shake = Math.max(shake, 0.15);
                  if (M.embers) {
                    for (let p = 0; p < 30; p++) {
                      const a = Math.random() * 7,
                        v = 60 + Math.random() * 160;
                      effects.push({
                        x: head.x,
                        y: head.y,
                        vx: Math.cos(a) * v,
                        vy: Math.sin(a) * v,
                        life: 0.9,
                        c: p % 2 ? "255,170,60" : "255,90,30",
                        r: 3.5,
                      });
                    }
                    if (d < 95 && !partie.sinking) {
                      damageHull(6 * mu);
                      burnT = 3;
                      hurtT = 0.3;
                    }
                  }
                }
              } else {
                target = toB;
                speed = M.speed * nightK;
                if (d < 380 && d > 150 && s.dashCd <= 0) {
                  s.mode = "dive";
                  s.st = 2.2;
                  s.dashCd = 7;
                  if (!M.storm) splashAt(head.x, head.y, 14, 1.1);
                  if (M.storm && !foot.on) {
                    STRIKES.n = (STRIKES.n || 0) + 1;
                    STRIKES.push({
                      x: boat.x + boat.vx * 1.2,
                      y: boat.y + boat.vy * 1.2,
                      t: 1.4,
                      T: 1.4,
                      r: 50,
                    });
                  }
                }
              }
              break;
            }
            case "pirate": {
              // garde le bateau par le travers
              const pa = Math.atan2(head.y - boat.y, head.x - boat.x) + 0.3 * s.side,
                tx = boat.x + Math.cos(pa) * 200,
                ty2 = boat.y + Math.sin(pa) * 200;
              target = Math.atan2(ty2 - head.y, tx - head.x);
              speed = M.speed * (d > 280 ? 1.3 : 1);
              turn = 1.1;
              s.phT -= dt;
              if (!s.hidden && s.phT <= 0) {
                s.hidden = true;
                s.phT = 2.5;
              } else if (s.hidden && s.phT <= 0) {
                s.hidden = false;
                s.phT = 6 + Math.random() * 2;
              }
              break;
            }
            case "lev": {
              target = toB;
              speed = M.speed * (d > 300 ? 1.3 : 1);
              turn = 1.6;
              break;
            }
            case "hydra": {
              target = toB;
              speed = d > 120 ? M.speed : 0;
              turn = 0.8;
              break;
            }
            case "manta": {
              s.orb += dt * 0.7;
              const tx = boat.x + Math.cos(s.orb) * 160,
                ty2 = boat.y + Math.sin(s.orb) * 160;
              target = Math.atan2(ty2 - head.y, tx - head.x);
              speed = M.speed;
              turn = 2.2;
              break;
            }
            default: {
              target = toB;
              speed = M.speed * nightK;
              if (M.dash && d < 320 && s.dashCd <= 0 && Math.abs(angDiff(target, s.h)) < 0.35) {
                s.dash = 1.1;
                s.dashCd = 3.8;
                splashAt(head.x, head.y, 8, 1);
              }
            }
          }
        else if (M.ai === "ambush" && s.mode === "lurk") {
          speed = 4;
          turn = 0;
          target = s.h;
        }
        if (retreat) {
          target = Math.atan2(head.y - refuge.y, head.x - refuge.x);
          speed = M.wander;
          turn = 3;
        } else if (s.breakAway > 0) {
          target = Math.atan2(s.hy - head.y, s.hx - head.x);
          speed = M.speed * 0.8;
          turn = 2.7;
        }
        // Hors de sa zone (après une poursuite) : rentre chez lui, sauf s'il est encore sous le feu
        const inHab = monsterCanGo(ty, head.x, head.y);
        if (!retreat && !inHab && s.aggro <= 0 && !LEG && s.dash <= 0 && !s.naval) {
          target = Math.atan2(s.hy - head.y, s.hx - head.x);
          speed = M.speed;
          turn = 2.5;
        }
        if (turn > 0) s.h += Math.max(-turn * dt, Math.min(turn * dt, angDiff(target, s.h)));
        let nx = head.x + Math.cos(s.h) * speed * dt,
          ny = head.y + Math.sin(s.h) * speed * dt;
        const free = ty === MANTA || openWater(nx, ny, LEG ? 40 : 25);
        const homeBlock = nearHome(nx, ny, ty);
        const patrolBlock =
          s.wreckPatrol &&
          (!wreckShelterAt(nx, ny) || Math.hypot(nx - s.hx, ny - s.hy) > WRECK_PATROL_RADIUS + 120);
        const ok =
          !homeBlock &&
          !patrolBlock &&
          (s.aggro > 0 || LEG || !inHab || s.naval?.phase === "run" ? free : monsterCanGo(ty, nx, ny));
        if (!ok) {
          s.dash = 0;
          if (patrolBlock) {
            const away = Math.atan2(s.hy - head.y, s.hx - head.x);
            s.h += angDiff(away, s.h) * Math.min(1, dt * 5);
          } else if (homeBlock) {
            const center = M.tier > 0 && wreckShelterAt(nx, ny) ? STARTER_WRECK : HOME;
            const away = Math.atan2(head.y - center.y, head.x - center.x);
            s.h += angDiff(away, s.h) * Math.min(1, dt * 4);
            if (nearHome(head.x, head.y, ty)) {
              nx = head.x + Math.cos(away) * M.speed * dt;
              ny = head.y + Math.sin(away) * M.speed * dt;
              head.x = nx;
              head.y = ny;
            }
          } else if (!free) {
            let near = islands[0],
              nd = 1e9;
            for (const is of islands) {
              const dd = Math.hypot(head.x - is.x, head.y - is.y) - is.r;
              if (dd < nd) {
                nd = dd;
                near = is;
              }
            }
            const away = Math.atan2(head.y - near.y, head.x - near.x);
            s.h += angDiff(away, s.h) * Math.min(1, dt * 4);
          } else {
            const home = Math.atan2(s.hy - head.y, s.hx - head.x);
            s.h += angDiff(home, s.h) * Math.min(1, dt * 4);
          }
          s.wander = s.h;
          nx = head.x;
          ny = head.y;
        }
        if (
          engaged &&
          !boatSafe &&
          s.naval?.phase === "run" &&
          !s.naval.hit &&
          distSeg(boat.x, boat.y, head.x, head.y, nx, ny) < M.rad(0) * s.sk + 12
        ) {
          s.naval.hit = true;
          navalHullImpact(head.x, head.y, M.bite * mu);
          if (M.burn) burnT = 2;
        }
        if (!ok && s.naval?.phase === "run") endNavalAttack(s, plan);
        head.x = nx;
        head.y = ny;
        s.wob += dt * (Math.max(speed, 10) / 30);
        for (let k = 1; k < s.segs.length; k++) {
          const a = s.segs[k - 1],
            b = s.segs[k];
          const ddx = b.x - a.x,
            ddy = b.y - a.y,
            dd = Math.hypot(ddx, ddy) || 1;
          b.x = a.x + (ddx / dd) * M.gap;
          b.y = a.y + (ddy / dd) * M.gap;
        }
        s.bite -= dt;
        s.flash -= dt;
        if (s.flinch > 0) s.flinch -= dt;
        s.jaw +=
          ((d < (M.jawD || 85) && !partie.sinking && !s.hidden ? 1 : 0) - (s.jaw || 0)) *
          Math.min(1, dt * (ty === 1 ? 5 : 8));
        // Contact
        const skk = s.sk || 1;
        let contact = false;
        if (!plan && !s.hidden && ty !== PIRATE && ty !== HYDRA && ty !== MANTA) {
          if (ty === 0)
            contact = s.segs.some((g, k) => Math.hypot(boat.x - g.x, boat.y - g.y) < M.rad(k) * skk + 16);
          else if (ty === 1) contact = s.jaw > 0.6 && d < (22 + 44 * s.jaw) * skk + 10;
          else if (ty === 9)
            contact =
              d < M.rad(0) * skk + 14 ||
              distSeg(
                boat.x,
                boat.y,
                head.x,
                head.y,
                head.x + Math.cos(s.h) * 70 * skk,
                head.y + Math.sin(s.h) * 70 * skk,
              ) < 16;
          else if (ty === 5) contact = d < (M.rad(0) + 10) * skk + 14;
          else contact = d < M.rad(0) * skk + 14;
        }
        if (s.rodeur) contact = false; // un rôdeur n'abîme jamais le bateau amarré
        // Morse : sa charge fend les plaques de glace
        if (ty === 2 && s.dash > 0)
          for (let fi = FLOES.length - 1; fi >= 0; fi--) {
            const o = FLOES[fi];
            if (Math.hypot(o.x - head.x, o.y - head.y) < o.r + 20 * skk) {
              FLOE_GONE.push(FLOES.splice(fi, 1)[0]);
              shake = Math.max(shake, 0.15);
              for (let p = 0; p < 22; p++) {
                const a = Math.random() * 7,
                  v = 60 + Math.random() * 120;
                effects.push({
                  x: o.x,
                  y: o.y,
                  vx: Math.cos(a) * v,
                  vy: Math.sin(a) * v,
                  life: 0.8,
                  c: "225,240,250",
                  r: 3.5,
                });
              }
            }
          }
        // Tirs à distance
        if (!partie.sinking && engaged && !s.hidden) {
          if (M.fire) {
            s.fireCd -= dt;
            if (s.charge > 0) {
              s.charge -= dt;
              if (s.charge <= 0) {
                const lead = 0.5,
                  tx = boat.x + boat.vx * lead,
                  ty2 = boat.y + boat.vy * lead,
                  a = Math.atan2(ty2 - head.y, tx - head.x);
                eshots.push({
                  tier: M.tier,
                  x: head.x + Math.cos(s.h) * 16,
                  y: head.y + Math.sin(s.h) * 16,
                  vx: Math.cos(a) * 230,
                  vy: Math.sin(a) * 230,
                  life: 1.8,
                  dmg: 10 * mu,
                });
                if (audioCtx) noise(0.3, 0.1, 900);
              }
            } else if (s.fireCd <= 0 && d > 110 && d < 330) {
              s.charge = 0.6;
              s.fireCd = 3 + Math.random() * 1.5;
            }
          }
          if (M.ai === "spit") {
            s.fireCd -= dt;
            if (s.charge > 0) {
              s.charge -= dt;
              if (s.charge <= 0) {
                const tx = boat.x + boat.vx * 0.4,
                  ty2 = boat.y + boat.vy * 0.4,
                  a = Math.atan2(ty2 - head.y, tx - head.x);
                if (M.ink)
                  eshots.push({
                    tier: M.tier,
                    k: "ink",
                    x: head.x + Math.cos(s.h) * 12,
                    y: head.y + Math.sin(s.h) * 12,
                    vx: Math.cos(a) * 170,
                    vy: Math.sin(a) * 170,
                    life: 2,
                    dmg: 4 * mu,
                    ink: 3,
                  });
                else
                  eshots.push({
                    tier: M.tier,
                    k: "poison",
                    x: head.x + Math.cos(s.h) * 12,
                    y: head.y + Math.sin(s.h) * 12,
                    vx: Math.cos(a) * 175,
                    vy: Math.sin(a) * 175,
                    life: 2,
                    dmg: 3 * mu,
                    poison: 4,
                  });
                if (audioCtx) noise(0.15, 0.08, 2200);
              }
            } else if (s.fireCd <= 0 && d < 300) {
              s.charge = 0.7;
              s.fireCd = 2.6 + Math.random();
            }
          }
          if (M.ghostShip && s.lanternSilence > 0) {
            s.lanternSilence = Math.max(0, s.lanternSilence - dt);
            s.charge = 0;
          } else if (M.ai === "lob") {
            s.fireCd -= dt;
            if (s.charge > 0) {
              s.charge -= dt;
              if (s.charge <= 0) {
                const T = 1.3;
                eshots.push({
                  tier: M.tier,
                  k: "rock",
                  x0: head.x,
                  y0: head.y,
                  x: head.x,
                  y: head.y,
                  tx: boat.x + boat.vx * T * 0.8,
                  ty: boat.y + boat.vy * T * 0.8,
                  tt: 0,
                  T,
                  z: 0,
                  dmg: 16 * mu,
                });
                if (audioCtx) noise(0.2, 0.1, 300);
              }
            } else if (s.fireCd <= 0 && d < 340) {
              s.charge = 0.8;
              s.fireCd = 3.2 + Math.random();
            }
          }
          if (ty === LEVIATHAN) {
            s.fireCd -= dt;
            if (s.charge > 0) {
              s.charge -= dt;
              if (s.charge <= 0) {
                eshots.push({
                  tier: M.tier,
                  k: "wave",
                  x: head.x,
                  y: head.y,
                  r: 10,
                  hit: false,
                  dmg: 10 * mu,
                });
                if (audioCtx) {
                  tone(220, 1.2, "sine", 0.06, 0, 220);
                  tone(330, 1.2, "sine", 0.04, 0, 330);
                }
              }
            } else if (s.fireCd <= 0 && d < 420) {
              s.charge = 0.9;
              s.fireCd = 5 + Math.random() * 1.5;
            }
          }
          if (ty === PIRATE) {
            s.fireCd -= dt;
            const side = angDiff(toB, s.h) > 0 ? 1 : -1;
            if (s.fireCd <= 0 && d < 330 && Math.abs(Math.abs(angDiff(toB, s.h)) - Math.PI / 2) < 0.6) {
              s.fireCd = 4.5;
              for (let j = -1; j <= 1; j++) {
                const px = head.x + Math.cos(s.h) * j * 22 + Math.cos(s.h + (side * Math.PI) / 2) * 14,
                  py = head.y + Math.sin(s.h) * j * 22 + Math.sin(s.h + (side * Math.PI) / 2) * 14,
                  a = Math.atan2(boat.y - py, boat.x - px) + (Math.random() - 0.5) * 0.18;
                eshots.push({
                  tier: M.tier,
                  k: "ghost",
                  x: px,
                  y: py,
                  vx: Math.cos(a) * 300,
                  vy: Math.sin(a) * 300,
                  life: 1.4,
                  dmg: 9 * mu,
                  delay: (j + 1) * 0.12,
                });
              }
              if (audioCtx) {
                noise(0.3, 0.12, 500);
                setTimeout(() => noise(0.3, 0.1, 450), 120);
              }
            }
          }
        }
        if (s.heads) {
          const hs = s.heads;
          for (let k = 0; k < 3; k++) {
            const H2 = hs[k];
            H2.flash -= dt;
            if (H2.hp <= 0) continue;
            const ba = s.h + H2.o,
              bx = head.x + Math.cos(ba) * 24 * s.sk,
              by = head.y + Math.sin(ba) * 24 * s.sk;
            H2.cd -= dt;
            const da = Math.atan2(boat.y - by, boat.x - bx),
              dd = Math.hypot(boat.x - bx, boat.y - by);
            if (H2.strike > 0) {
              H2.strike -= dt;
              const p = 1 - H2.strike / 0.55;
              H2.L = 55 + Math.sin(p * Math.PI) * Math.min(95, dd - 10);
              if (
                p > 0.35 &&
                p < 0.7 &&
                !H2.bit &&
                Math.hypot(H2.x - boat.x, H2.y - boat.y) < 24 &&
                !partie.sinking &&
                !s.hidden
              ) {
                H2.bit = true;
                damageHull(M.bite * mu);
                cancelFish(true);
                shake = 0.35;
                hurtT = 0.4;
                boat.vx += Math.cos(da) * 120;
                boat.vy += Math.sin(da) * 120;
              }
            } else {
              H2.L += (55 + Math.sin(gameTime * 2 + k * 2) * 6 - H2.L) * Math.min(1, dt * 4);
              if (H2.cd <= 0 && dd < 160 && !s.hidden && engaged) {
                H2.strike = 0.55;
                H2.bit = false;
                H2.cd = 2.2 + Math.random() * 1.2;
              }
            }
            H2.a +=
              angDiff(H2.strike > 0 ? da : ba + Math.sin(gameTime * 1.5 + k) * 0.3, H2.a) *
              Math.min(1, dt * 6);
            H2.x = bx + Math.cos(H2.a) * H2.L * s.sk;
            H2.y = by + Math.sin(H2.a) * H2.L * s.sk;
          }
        }
        if (engaged && !partie.sinking && contact && s.bite <= 0 && !boatSafe && !M.profile) {
          if (M.ai === "boom") {
            damageHull(M.bite * mu);
            burnT = 3;
            shake = 0.35;
            hurtT = 0.4;
            cancelFish(true);
            for (let p = 0; p < 26; p++) {
              const a = Math.random() * 7,
                v = 50 + Math.random() * 150;
              effects.push({
                x: head.x,
                y: head.y,
                vx: Math.cos(a) * v,
                vy: Math.sin(a) * v,
                life: 0.7,
                c: p % 2 ? "255,200,80" : "255,90,30",
                r: 3.5,
              });
            }
            if (audioCtx) noise(0.35, 0.14, 700);
            serpents.splice(i, 1);
            continue;
          }
          if (ty === 0) {
            for (let p = 0; p < 14; p++)
              effects.push({
                x: boat.x,
                y: boat.y,
                vx: (Math.random() - 0.5) * 220,
                vy: (Math.random() - 0.5) * 220,
                life: 0.4,
                c: "190,240,255",
                r: 2.5,
              });
            if (audioCtx) noise(0.3, 0.12, 4000);
          }
          if (M.leech && !s.latch) {
            s.latch = { t: 6, a: Math.atan2(head.y - boat.y, head.x - boat.x) - boat.a, hp0: s.hp };
            popText(boat.x, boat.y - 26, "Sangsue accrochée !", "220,120,120");
          }
          s.bite = M.grp ? REGLAGES.combat.pauseMorsureGroupe : REGLAGES.combat.pauseMorsure;
          damageHull(M.bite * mu);
          if (M.burn) burnT = 3;
          if (M.poison) poisonT = Math.max(poisonT, M.poison);
          s.dash = 0;
          if (s.mode === "dart") s.mode = "";
          cancelFish(true);
          shake = 0.35;
          hurtT = 0.4;
          const nx2 = dx / (d || 1),
            ny2 = dy / (d || 1);
          boat.vx += nx2 * 46;
          boat.vy += ny2 * 46;
          for (let p = 0; p < 10; p++)
            effects.push({
              x: boat.x,
              y: boat.y,
              vx: (Math.random() - 0.5) * 160,
              vy: (Math.random() - 0.5) * 160,
              life: 0.6,
              c: "255,255,255",
              r: 3,
            });
        }
      }
      // Tirs ennemis
      for (let i = eshots.length - 1; i >= 0; i--) {
        const e = eshots[i];
        if (e.k !== "boltfx" && (harborSafe || e.tier > tier)) {
          eshots.splice(i, 1);
          continue;
        }
        if (e.delay > 0) {
          e.delay -= dt;
          continue;
        }
        if (e.k === "wave") {
          e.r += 170 * dt;
          const dd = Math.hypot(boat.x - e.x, boat.y - e.y);
          if (!e.hit && !foot.on && !partie.sinking && Math.abs(dd - e.r) < 16) {
            e.hit = true;
            damageHull(e.dmg);
            shake = Math.max(shake, 0.25);
            hurtT = 0.4;
            cancelFish(true);
            for (let q = 0; q < 12; q++)
              effects.push({
                x: boat.x,
                y: boat.y,
                vx: (Math.random() - 0.5) * 160,
                vy: (Math.random() - 0.5) * 160,
                life: 0.5,
                c: "220,235,255",
                r: 3,
              });
          }
          if (e.r > 300) eshots.splice(i, 1);
          continue;
        }
        if (e.k === "bolt") {
          e.t -= dt;
          if (e.t <= 0) {
            const hitB = !foot.on && !partie.sinking && Math.hypot(boat.x - e.x, boat.y - e.y) < e.R;
            if (hitB) {
              damageHull(e.dmg);
              shake = Math.max(shake, 0.5);
              hurtT = 0.5;
              cancelFish(true);
            }
            weatherState.flashT = Math.max(weatherState.flashT, 0.35);
            splashAt(e.x, e.y, 20, 1.4);
            for (let q = 0; q < 18; q++) {
              const a = Math.random() * 7,
                v = 60 + Math.random() * 140;
              effects.push({
                x: e.x,
                y: e.y,
                vx: Math.cos(a) * v,
                vy: Math.sin(a) * v,
                life: 0.5,
                c: q % 2 ? "255,255,220" : "140,210,255",
                r: 3,
              });
            }
            if (audioCtx) {
              noise(0.25, 0.2, 3000);
              setTimeout(() => noise(1.2, 0.2, 300), 150);
            }
            eshots[i] = { k: "boltfx", x: e.x, y: e.y, life: 0.28, seed: Math.random() * 99 };
          }
          continue;
        }
        if (e.k === "boltfx") {
          e.life -= dt;
          if (e.life <= 0) eshots.splice(i, 1);
          continue;
        }
        if (e.k === "rock") {
          e.tt += dt;
          const p = Math.min(1, e.tt / e.T);
          e.x = e.x0 + (e.tx - e.x0) * p;
          e.y = e.y0 + (e.ty - e.y0) * p;
          e.z = Math.sin(p * Math.PI) * 90;
          if (p >= 1) {
            const hitB = !foot.on && !partie.sinking && Math.hypot(e.tx - boat.x, e.ty - boat.y) < 30;
            if (hitB) {
              damageHull(e.dmg);
              shake = Math.max(shake, 0.4);
              hurtT = 0.4;
              cancelFish(true);
            }
            splashAt(e.tx, e.ty, 14, 1.3);
            for (let q = 0; q < 14; q++) {
              const a = Math.random() * 7,
                v = 40 + Math.random() * 110;
              effects.push({
                x: e.tx,
                y: e.ty,
                vx: Math.cos(a) * v,
                vy: Math.sin(a) * v,
                life: 0.6,
                c: q % 2 ? "90,80,75" : "255,120,40",
                r: 3.5,
              });
            }
            if (audioCtx) noise(0.3, 0.14, 250);
            eshots.splice(i, 1);
          }
          continue;
        }
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.life -= dt;
        const tc =
          e.k === "ink"
            ? "30,20,40"
            : e.k === "poison"
              ? "150,230,80"
              : e.k === "ghost"
                ? "140,255,190"
                : e.k === "shot"
                  ? "200,200,195"
                  : "255,140,40";
        if (Math.random() < 0.7)
          effects.push({
            x: e.x,
            y: e.y,
            vx: (Math.random() - 0.5) * 20,
            vy: (Math.random() - 0.5) * 20,
            life: 0.4,
            c: tc,
            r: 3,
          });
        const hitB = !foot.on && !partie.sinking && Math.hypot(e.x - boat.x, e.y - boat.y) < 20;
        if (hitB || e.life <= 0 || (e.k !== "shot" && coastDist(e.x, e.y) < 0)) {
          if (hitB) {
            damageHull(e.dmg);
            if (e.ink && !accHas("cape")) inkT = Math.max(inkT, e.ink);
            if (e.k === "poison") poisonT = Math.max(poisonT, e.poison);
            else if (!e.k) burnT = 2;
            shake = Math.max(shake, 0.3);
            hurtT = 0.4;
            cancelFish(true);
          }
          for (let p = 0; p < 16; p++) {
            const a = Math.random() * 7,
              v = 40 + Math.random() * 120;
            effects.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              life: 0.6,
              c: e.k ? tc : p % 2 ? "255,180,60" : "255,90,30",
              r: 3.5,
            });
          }
          splashAt(e.x, e.y, 8, 0.8);
          eshots.splice(i, 1);
        }
      }
      // Canon pivotant sur le pont : vise la cible la plus proche, dans toutes les directions (rafales de 2)
      turretCd -= dt;
      if (!partie.sinking) {
        let best = null,
          bd = 1e9,
          bestM = null;
        const model = boatParts.canon === 1 && partie.WEAPON === "canon" ? weaponModel() : null;
        const ready = weaponCanShoot(model);
        const range = model?.range ?? cRange();
        const selected = navalSelectedPoint(range);
        if (selected) {
          best = selected.point;
          bestM = combat.target;
        }
        turretAimK = Math.max(
          0,
          Math.min(
            1,
            turretAimK + dt * (best && (!model?.bow || ready) ? 1 / MUSKET_AIM : -1 / MUSKET_RECOVERY),
          ),
        );
        combat.aim =
          best &&
          bestM &&
          (SEA_MONSTER_TYPES[bestM.type].ghostShip ||
            (bestM.heads ? bestM.heads.includes(best) : bestM.segs.includes(best)))
            ? { m: bestM, g: best }
            : null;
        const want = best ? Math.atan2(best.y - boat.y, best.x - boat.x) : boat.a;
        turretA += Math.max(-5 * dt, Math.min(5 * dt, angDiff(want, turretA)));
        const rifleReady =
          boatParts.canon !== 1 || partie.WEAPON !== "canon" || (ready && turretAimK >= 1 - 1e-6);
        if (
          best &&
          !foot.on &&
          rifleReady &&
          crew.st === "boat" &&
          turretCd <= 0 &&
          BURST.n <= 0 &&
          Math.abs(angDiff(want, turretA)) < 0.15
        ) {
          if (partie.WEAPON === "harpon") {
            turretCd = cReload() * 2.2;
            fireHeavy(best);
          } else if (partie.WEAPON === "mortier") {
            turretCd = cReload() * 1.9;
            fireMortar(best);
          } else {
            turretCd = cReload() * (model?.reload ?? 1);
            const rf = boatParts.canon === 1;
            BURST.n = rf ? 1 : boatParts.coque === 4 ? 3 : 2;
            BURST.k = rf ? 1 : boatParts.coque === 4 ? 0.42 : 0.5;
            BURST.t = 0;
          }
        }
        if (BURST.n > 0) {
          BURST.t -= dt;
          if (BURST.t <= 0) {
            if (best && !foot.on && crew.st === "boat") {
              BURST.n--;
              BURST.t = 0.09;
              fireShot(best, BURST.k || 1 / 2);
            } else BURST.n = 0;
          }
        }
      }
      turretKick = Math.max(0, turretKick - dt * 5);
      // Boulets
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (b.delay > 0) {
          b.delay -= dt;
          continue;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
        if (b.shoreArrow && b.icArrow) {
          if (!foot.on || icHitAt(b) || b.life <= 0) balls.splice(i, 1);
          continue;
        }
        if (b.shoreArrow) {
          const campActive = partie.islandEvent === b.camp && foot.is === b.camp.is;
          if (!campActive || hitCamp(b) || b.life <= 0) balls.splice(i, 1);
          continue;
        }
        let hit = wevHit(b),
          primary = null;
        for (let si = serpents.length - 1; si >= 0 && !hit; si--) {
          const s = serpents[si];
          if (s.hidden) continue;
          const SM = SEA_MONSTER_TYPES[s.type || 0];
          if (s.heads) {
            for (const H2 of s.heads) {
              if (H2.hp <= 0 || Math.hypot(H2.x - b.x, H2.y - b.y) > 14 * s.sk) continue;
              hit = true;
              primary = s;
              H2.hp -= b.dmg || 1;
              H2.flash = 0.15;
              s.aggro = 4;
              impactElement(H2, b.element, b.dmg || 1, false);
              if (b.element === "ice") impactElement(s, "ice", 0, false);
              for (let p = 0; p < 8; p++)
                effects.push({
                  x: b.x,
                  y: b.y,
                  vx: (Math.random() - 0.5) * 200,
                  vy: (Math.random() - 0.5) * 200,
                  life: 0.4,
                  c: "255,200,80",
                  r: 2.5,
                });
              if (H2.hp <= 0) {
                splashAt(H2.x, H2.y, 16, 1.2);
                for (let p = 0; p < 16; p++)
                  effects.push({
                    x: H2.x,
                    y: H2.y,
                    vx: (Math.random() - 0.5) * 140,
                    vy: (Math.random() - 0.5) * 140,
                    life: 0.8,
                    c: "80,150,140",
                    r: 4,
                  });
                if (audioCtx) noise(0.4, 0.14, 600);
              }
              s.hp = s.heads.reduce((a, q) => a + Math.max(0, q.hp), 0);
              dmgNum(b.x, b.y, b.dmg || 1, b.crit);
              onMonsterHit(s, b, b.dmg || 1);
              if (s.hp <= 0) killMonster(s, si);
              break;
            }
            continue;
          }
          if (b.hitSet && b.hitSet.has(s)) continue;
          for (let k = 0; k < s.segs.length; k++) {
            const g = s.segs[k];
            if (Math.hypot(g.x - b.x, g.y - b.y) < SM.rad(k) * (s.sk || 1) + 4) {
              hit = true;
              primary = s;
              let dm =
                (b.dmg || 1) * (navalOpen(s) ? 1.25 : 1) * navalDamageFactor(s, g.x - b.vx, g.y - b.vy);
              if (b.harpoon) {
                b.hitSet.add(s);
                s.slowT = 2.2;
                if (--b.pierce > 0) hit = false;
              }
              if (
                SM.armor &&
                b.arrow !== "r:flechefer" &&
                Math.abs(angDiff(Math.atan2(-b.vy, -b.vx), s.h)) < 1.1
              ) {
                dm *= 0.15;
                s.tink = 0.25;
                for (let p = 0; p < 8; p++)
                  effects.push({
                    x: b.x,
                    y: b.y,
                    vx: (Math.random() - 0.5) * 200,
                    vy: (Math.random() - 0.5) * 200,
                    life: 0.35,
                    c: "200,200,200",
                    r: 2,
                  });
                if (audioCtx) tone(1800, 0.06, "square", 0.03, 0, -400);
              }
              if (s.shield > 0) {
                const ab = Math.min(s.shield, dm);
                s.shield -= ab;
                dm -= ab;
                s.tink = 0.2;
                if (audioCtx) tone(1500, 0.05, "sine", 0.03);
                if (s.shield <= 0) {
                  splashAt(b.x, b.y, 10, 1);
                  popText(b.x, b.y - 14, "Bouclier brisé", "140,200,255");
                }
              }
              dmgNum(b.x, b.y, dm, b.crit);
              s.hp -= dm;
              s.flash = 0.15;
              s.aggro = 4;
              if (s.grp) for (const o of serpents) if (o.grp === s.grp) o.aggro = 4;
              hitGalionLantern(s, b);
              onMonsterHit(s, b, dm);
              impactElement(s, b.element, dm, SM.tier === 0 && !s.boss);
              for (let p = 0; p < 8; p++)
                effects.push({
                  x: b.x,
                  y: b.y,
                  vx: (Math.random() - 0.5) * 200,
                  vy: (Math.random() - 0.5) * 200,
                  life: 0.4,
                  c: "255,200,80",
                  r: 2.5,
                });
              if (s.hp <= 0) killMonster(s, si);
              break;
            }
          }
        }
        if (hit && b.wearDeckBlade) wearDeckBlade();
        if (primary && b.element === "storm") {
          const target = serpents
            .flatMap((m) =>
              m === primary || m.hidden ? [] : (m.heads || [m.segs[0]]).map((head) => ({ m, head })),
            )
            .find(
              ({ head }) =>
                (head.hp === undefined || head.hp > 0) &&
                Math.hypot(head.x - b.x, head.y - b.y) > 20 &&
                Math.hypot(head.x - b.x, head.y - b.y) < 66,
            );
          if (target) {
            arcStrike(b, target.head);
            impactElement(target.m.heads ? target.head : target.m, "storm", 0, false);
            dmgMonster(target.m, b.dmg * 0.52, target.head, target.m.heads ? target.head : null);
          }
        }
        if (!hit && partie.islandEvent && partie.islandEvent.type === "camp") hit = hitCamp(b);
        if (!hit)
          for (const rk of ROCKS) {
            if (
              !rk.alive ||
              Math.hypot(rk.px - b.x, rk.py - b.y) > (rk.mode === "rock" ? rk.R + 6 : (22 * rk.R) / 34)
            )
              continue;
            hit = true;
            rk.hp -= b.dmg || 1;
            rk.flash = 0.15;
            impactElement(rk, b.element, b.dmg || 1, false);
            if (rk.mode !== "chase") {
              rk.mode = "chase";
              rk.atk = null;
              rk.cd = 1;
            }
            for (let p = 0; p < 8; p++)
              effects.push({
                x: b.x,
                y: b.y,
                vx: (Math.random() - 0.5) * 200,
                vy: (Math.random() - 0.5) * 200,
                life: 0.4,
                c: "255,200,80",
                r: 2.5,
              });
            if (rk.hp <= 0) killGuardian(rk);
            break;
          }
        if (hit) {
          balls.splice(i, 1);
          continue;
        }
        if (b.life <= 0) {
          for (let p = 0; p < 7; p++)
            effects.push({
              x: b.x,
              y: b.y,
              vx: (Math.random() - 0.5) * 90,
              vy: (Math.random() - 0.5) * 90,
              life: 0.5,
              c: "255,255,255",
              r: 3,
            });
          balls.splice(i, 1);
        }
      }
      if (ecoMode && effects.length > 50) effects.splice(0, effects.length - 50);
      for (let i = effects.length - 1; i >= 0; i--) {
        const p = effects[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.92;
        p.vy *= 0.92;
        p.life -= dt;
        if (p.grow) p.r += dt * 10;
        if (p.life <= 0) effects.splice(i, 1);
      }
      // Vie / naufrage
      shake = Math.max(0, shake - dt);
      hurtT = Math.max(0, hurtT - dt);
      hurt.style.opacity = hurtT > 0 ? 1 : 0;
      if (partie.boatHp <= 0 && !partie.sinking) {
        partie.currentTrip = null;
        burnT = 0;
        partie.sinking = 2.2;
        msg.textContent = KRAKEN.eat
          ? "Le kraken te remercie pour le repas… et pour toute ta cale."
          : pickOne([
              "Ton bateau a coulé… Le perroquet, lui, sait voler.",
              "Glou glou… Ton bateau fait une petite pause sous l’eau.",
              "Ton bateau a coulé. Les poissons te remercient de ta visite.",
              "Naufrage ! Bonne nouvelle : l’eau était bonne.",
            ]);
        if (KRAKEN.eat) {
          partie.inventory = [];
          KRAKEN.eat = false;
        }
        msg.hidden = false;
        boat.vx *= 0.3;
        boat.vy *= 0.3;
      }
      if (partie.sinking) {
        partie.sinking -= dt;
        if (partie.sinking <= 0) {
          partie.sinking = 0;
          partie.boatHp = hpMax();
          burnT = 0;
          poisonT = 0;
          eshots.length = 0;
          msg.hidden = true;
          boat.x = MOORING_X;
          boat.y = DOCK.y;
          boat.vx = boat.vy = 0;
          boat.a = 0;
          cam.x = boat.x;
          cam.y = boat.y;
          serpents.length = 0;
          balls.length = 0;
        }
      }
      showHp();
    }
    let arcVis = 0;

    // ================= PIEUVRES GARDIENNES =================
    const GUARD = {
      range: 150,
      telegraph: 0.9,
      dmg: 14,
      hitR: 36,
      cool: [0, 2.6, 2.2, 1.8],
      swim: [0, 60, 70, 80],
      leash: 520,
      meleeRange: 95,
    };
    // Rareté du coffre selon la force du gardien
    function guardianChestRarity(tier) {
      const opts = [
        null,
        [
          [1, 0.6],
          [2, 0.4],
        ],
        [
          [2, 0.6],
          [3, 0.4],
        ],
        [
          [3, 0.65],
          [4, 0.35],
        ],
      ][tier];
      let x = Math.random();
      for (const [r, w] of opts) {
        x -= w;
        if (x <= 0) return r;
      }
      return opts[0][0];
    }
    function killGuardian(rk) {
      rk.alive = false;
      lootRes(rk.px, rk.py, "r:ecaille", 5 * rk.tier);
      lootRes(rk.px, rk.py - 16, "r:fer", 3 * rk.tier);
      for (let p = 0; p < 40; p++) {
        const a = Math.random() * 7,
          v = 40 + Math.random() * 140;
        effects.push({
          x: rk.x,
          y: rk.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 1,
          c: p % 2 ? "140,140,150" : "180,80,120",
          r: 4,
        });
      }
      splashAt(rk.x, rk.y, 30, 1.4);
      shake = Math.max(shake, 0.35);
      if (audioCtx) {
        noise(0.6, 0.18, 500);
        tone(90, 0.5, "sine", 0.08, 0, -40);
      }
      chests.push({ x: rk.x, y: rk.y, r: guardianChestRarity(rk.tier), ph: Math.random() * 7, keep: true });
      const n = rk.tier + 1;
      for (let i = 0; i < n; i++)
        orbs.push({
          x: rk.px,
          y: rk.py,
          vx: Math.cos((i / n) * 7) * 120,
          vy: Math.sin((i / n) * 7) * 120,
          v: Math.round(20 * rk.tier * rk.mu) / n,
          ph: Math.random() * 7,
          pull: false,
        });
    }
    function updateGuardians(dt) {
      const wreckShelter = wreckShelterAt(boat.x, boat.y);
      for (const rk of ROCKS) {
        if (!rk.alive) continue;
        rk.flash -= dt;
        rk.hp -= burnDamage(rk, dt);
        if (rk.hp <= 0) {
          killGuardian(rk);
          continue;
        }
        if (wreckShelter || foot.on) {
          rk.atk = null;
          if (rk.mode === "chase") rk.mode = "return";
        }
        const d = Math.hypot(boat.x - rk.px, boat.y - rk.py),
          fromRock = Math.hypot(boat.x - rk.x, boat.y - rk.y);
        // Déplacements : poursuite, puis retour au rocher si on s'éloigne trop
        if (rk.mode === "chase" && (fromRock > GUARD.leash || partie.sinking)) {
          rk.mode = "return";
          rk.atk = null;
        }
        if (rk.mode === "chase" || rk.mode === "return") {
          const tx = rk.mode === "chase" ? boat.x : rk.x,
            ty = rk.mode === "chase" ? boat.y : rk.y,
            dd = Math.hypot(tx - rk.px, ty - rk.py);
          const stopAt = rk.mode === "chase" ? 45 : 2;
          if (dd > stopAt && !rk.atk) {
            const sp =
                GUARD.swim[rk.tier] *
                elementalMobility(rk) *
                (rk.mode === "return" ? 1.3 : 1) *
                (1 + 0.15 * (rk.mu - 1)),
              nx = rk.px + ((tx - rk.px) / dd) * sp * dt,
              ny = rk.py + ((ty - rk.py) / dd) * sp * dt;
            if (coastDist(nx, ny) > 15) {
              rk.px = nx;
              rk.py = ny;
            }
            rk.face = Math.atan2(ty - rk.py, tx - rk.px);
            if (Math.random() < dt * 5) ripples.push({ x: rk.px, y: rk.py, r: 6, life: 0.7, max: 20 });
          }
          if (rk.mode === "return" && dd <= 6) {
            rk.mode = "rock";
            rk.px = rk.x;
            rk.py = rk.y;
          }
        }
        const reach = rk.mode === "rock" ? GUARD.range + rk.R : GUARD.meleeRange;
        if (rk.atk) {
          rk.atk.t -= dt;
          if (rk.atk.t <= 0) {
            // le tentacule frappe
            splashAt(rk.atk.x, rk.atk.y, 16, 1.2);
            if (audioCtx) {
              noise(0.25, 0.14, 700);
            }
            if (!partie.sinking && Math.hypot(boat.x - rk.atk.x, boat.y - rk.atk.y) < GUARD.hitR) {
              damageHull(GUARD.dmg * rk.mu);
              shake = 0.35;
              hurtT = 0.4;
              cancelFish(true);
              const dx = boat.x - rk.px,
                dy = boat.y - rk.py,
                dd = Math.hypot(dx, dy) || 1;
              boat.vx += (dx / dd) * 130;
              boat.vy += (dy / dd) * 130;
            }
            rk.atk = null;
            rk.cd = GUARD.cool[rk.tier];
          }
        } else if (!wreckShelter && !foot.on && !partie.sinking && rk.mode !== "return" && d < reach) {
          rk.cd -= dt;
          if (rk.cd <= 0)
            rk.atk = { x: boat.x + boat.vx * 0.35, y: boat.y + boat.vy * 0.35, t: GUARD.telegraph };
        } else rk.cd = Math.max(rk.cd, 0.8);
      }
    }
    const PCOL = [null, ["#7a1f33", "#4e1220"], ["#5a1f6e", "#36104a"], ["#24183f", "#120a24"]];
    function drawGuardians(ox, oy) {
      for (const rk of ROCKS) {
        if (!rk.alive) continue;
        const X = rk.x + ox,
          Y = rk.y + oy;
        if (
          (X < -200 || X > W + 200 || Y < -200 || Y > H + 200) &&
          (rk.px + ox < -200 || rk.px + ox > W + 200 || rk.py + oy < -200 || rk.py + oy > H + 200)
        )
          continue;
        const sc = rk.R / 34,
          [pc, pd] = PCOL[rk.tier];
        // Remous et rocher
        ctx.strokeStyle = `rgba(255,255,255,${0.4 + Math.sin(gameTime * 1.6 + rk.x) * 0.15})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(X, Y, rk.R + 8 + Math.sin(gameTime * 1.6) * 1.5, 0, 7);
        ctx.stroke();
        ctx.fillStyle = "rgba(0,30,50,.3)";
        ctx.beginPath();
        ctx.ellipse(X + 5, Y + 7, rk.R + 4, rk.R, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#7d8790";
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) {
          const a = (i / 10) * Math.PI * 2,
            r = rk.R * rk.pts[i % 10];
          ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r);
        }
        ctx.fill();
        ctx.fillStyle = "#9ba6ae";
        ctx.beginPath();
        ctx.ellipse(X - rk.R * 0.25, Y - rk.R * 0.3, rk.R * 0.45, rk.R * 0.3, 0.4, 0, 7);
        ctx.fill();
        // Algues
        ctx.strokeStyle = "#3f8a4a";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        for (const [a, l] of rk.algae) {
          const bx = X + Math.cos(a) * rk.R * 0.9,
            by = Y + Math.sin(a) * rk.R * 0.9,
            len = rk.R * 0.7 * l;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(
            bx + Math.cos(a) * len * 0.5 + Math.sin(gameTime * 2 + a) * 5,
            by + Math.sin(a) * len * 0.5,
            bx + Math.cos(a) * len + Math.sin(gameTime * 2.5 + a) * 7,
            by + Math.sin(a) * len,
          );
          ctx.stroke();
        }
        // Pieuvre : sur le rocher ou à la nage
        const PX = rk.px + ox,
          PY = rk.py + oy,
          onRock = rk.mode === "rock";
        drawLateralOctopus(ctx, PX, PY, sc, pc, pd, rk.flash > 0);
        drawElementStatus(ctx, rk, PX, PY - 9, 12 * sc);
        // Attaque : zone rouge puis tentacule
        if (rk.atk) {
          const k = 1 - rk.atk.t / GUARD.telegraph,
            AX = rk.atk.x + ox,
            AY = rk.atk.y + oy,
            X = PX,
            Y = PY;
          ctx.fillStyle = `rgba(230,50,40,${0.15 + k * 0.25})`;
          ctx.beginPath();
          ctx.arc(AX, AY, GUARD.hitR, 0, 7);
          ctx.fill();
          ctx.strokeStyle = `rgba(255,80,60,${0.5 + k * 0.5})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(AX, AY, GUARD.hitR * (1 - k * 0.25), 0, 7);
          ctx.stroke();
          const mx = (X + AX) / 2,
            my = (Y + AY) / 2 - 60 * (1 - k);
          ctx.strokeStyle = pc;
          ctx.lineWidth = 9 * sc;
          ctx.beginPath();
          ctx.moveTo(X, Y);
          ctx.quadraticCurveTo(mx, my, X + (AX - X) * (0.4 + k * 0.6), Y + (AY - Y) * (0.4 + k * 0.6));
          ctx.stroke();
          ctx.fillStyle = "#e8d8c0";
          for (let j = 1; j < 6; j++) {
            const q = (j / 6) * (0.4 + k * 0.6);
            ctx.beginPath();
            ctx.arc(X + (AX - X) * q, Y + (AY - Y) * q - Math.sin(q * Math.PI) * 30 * (1 - k), 2 * sc, 0, 7);
            ctx.fill();
          }
        }
        if (rk.hp < rk.max) hpBar(PX, PY - (onRock ? rk.R : 22) - 15, 56, rk.hp / rk.max);
      }
    }

    // ================= KRAKEN (invincible) =================
    const KRAKEN_TIMING = { warn: 4, rise: 2.6, hitR: 115, every: [50, 70] };
    function updateKraken(dt) {
      const K = KRAKEN,
        inZone = Math.hypot(boat.x - K.x, boat.y - K.y) < K.R;
      if (K.state === "idle") {
        if (inZone && !foot.on && !partie.sinking) {
          K.cd -= dt;
          if (K.cd <= 0) {
            K.state = "bubbles";
            K.t = KRAKEN_TIMING.warn;
            K.bx = boat.x;
            K.by = boat.y;
            if (audioCtx) {
              tone(55, 3.5, "sine", 0.09, 0, -15);
              noise(3.5, 0.06, 200);
            }
          }
        }
      } else if (K.state === "bubbles") {
        K.t -= dt;
        for (let n = 0; n < Math.ceil(dt * 60 * (1 + (KRAKEN_TIMING.warn - K.t))); n++) {
          const a = Math.random() * 7,
            r = Math.sqrt(Math.random()) * KRAKEN_TIMING.hitR;
          ripples.push({
            x: K.bx + Math.cos(a) * r,
            y: K.by + Math.sin(a) * r,
            r: 2,
            life: 0.5,
            max: 6 + Math.random() * 10,
          });
        }
        if (K.t <= 0) {
          K.state = "rise";
          K.t = KRAKEN_TIMING.rise;
          shake = Math.max(shake, 0.6);
          splashAt(K.bx, K.by, 60, 2.2);
          if (audioCtx) {
            noise(1.2, 0.25, 250);
            tone(70, 1.4, "sawtooth", 0.06, 0, -30);
          }
          if (Math.hypot(boat.x - K.bx, boat.y - K.by) < KRAKEN_TIMING.hitR && damageHull(partie.boatHp)) {
            K.eat = true;
            cancelFish(false);
          }
        }
      } else {
        K.t -= dt;
        if (K.t <= 0) {
          K.state = "idle";
          K.cd = KRAKEN_TIMING.every[0] + Math.random() * (KRAKEN_TIMING.every[1] - KRAKEN_TIMING.every[0]);
        }
      }
    }
    function drawKrakenZone(ox, oy) {
      const K = KRAKEN,
        X = K.x + ox,
        Y = K.y + oy;
      if (X < -K.R - 50 || X > W + K.R + 50 || Y < -K.R - 50 || Y > H + K.R + 50) return;
      const g = ctx.createRadialGradient(X, Y, K.R * 0.2, X, Y, K.R);
      g.addColorStop(0, "rgba(5,8,20,.55)");
      g.addColorStop(0.7, "rgba(5,8,20,.3)");
      g.addColorStop(1, "rgba(5,8,20,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(X, Y, K.R, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "rgba(160,180,210,.12)";
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        for (let a = 0; a < 6; a += 0.2) {
          const r = K.R * (0.15 + a / 8) + i * 25,
            aa = a + gameTime * 0.08 + i * 1.25;
          ctx.lineTo(X + Math.cos(aa) * r, Y + Math.sin(aa) * r);
        }
        ctx.stroke();
      }
    }
    function drawKrakenRise(ox, oy) {
      const K = KRAKEN;
      if (K.state !== "rise") return;
      const x = K.bx + ox,
        y = K.by + oy,
        p = 1 - K.t / KRAKEN_TIMING.rise,
        up = Math.sin(Math.min(1, p * 1.2) * Math.PI);
      const c = ctx;
      c.save();
      c.translate(x, y);
      iconOval(c, 0, 6, 94, 12, "#1c283b66");
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const reach = side * (45 + i * 18),
            raise = (19 + i * 9) * up,
            wave = Math.sin(gameTime * 3 + i) * 7;
          const arm = () => {
            c.moveTo(side * 13, -6 * up);
            c.bezierCurveTo(reach * 0.7, -raise, reach, -raise * 1.7 + wave, reach, 3);
          };
          adventurerLine(c, "#271d37", 10 - i, arm);
          adventurerLine(c, i % 2 ? "#775475" : "#996482", 5 - i * 0.6, arm);
        }
      drawLateralOctopus(c, 0, 1, 0.8 + up * 2.5, "#745271", "#31213c", false);
      c.restore();
    }
    function drawLateralOctopus(c, x, y, k, light, dark, flash) {
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      iconOval(c, 0, 3, 27, 5, "#1b253b55");
      for (const side of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const reach = side * (18 + i * 6),
            curl = Math.sin(gameTime * 3 + i) * 2;
          const arm = () => {
            c.moveTo(side * 7, -2);
            c.bezierCurveTo(side * 13, 5, reach - 3 * side, 5, reach, -5 + curl);
          };
          adventurerLine(c, dark, 3.8, arm);
          adventurerLine(c, light, 1.85, arm);
        }
      adventurerForm(
        c,
        flash ? "#fff" : light,
        () => {
          c.moveTo(-14, -4);
          c.bezierCurveTo(-21, -13, -13, -29, 0, -29);
          c.bezierCurveTo(15, -29, 21, -13, 14, -4);
          c.quadraticCurveTo(0, 7, -14, -4);
        },
        dark,
      );
      for (const z of [-6, 6]) {
        iconOval(c, z, -11, 2.3, 2, "#e4bd88", 0, dark);
        iconOval(c, z + 0.4, -11, 0.8, 1.15, dark);
      }
      c.restore();
    }

    // ================= TRÉSORS =================
    const RARITY = [
      { name: "Commun", w: 50, c: "200,205,210" },
      { name: "Peu commun", w: 25, c: "110,220,120" },
      { name: "Rare", w: 15, c: "90,170,255" },
      { name: "Épique", w: 8, c: "190,110,255" },
      { name: "Légendaire", w: 2, c: "255,200,60" },
    ];
    const T = { pick: 30 };
    const chests = [];
    const toast = document.getElementById("toast");
    function rollRarity() {
      let r = Math.random() * 100;
      for (let i = 0; i < RARITY.length; i++) {
        r -= RARITY[i].w;
        if (r <= 0) return i;
      }
      return 0;
    }
    function updateChests(dt) {
      if (partie.sinking) return;
      for (let i = chests.length - 1; i >= 0; i--) {
        const ch = chests[i];
        if (!ch.keep && Math.hypot(ch.x - boat.x, ch.y - boat.y) > 1600) {
          chests.splice(i, 1);
          continue;
        }
        if (Math.hypot(ch.x - boat.x, ch.y - boat.y) < T.pick) {
          if (!addItem("c" + ch.r)) {
            if (fullMsgT <= 0) sayFull();
            continue;
          }
          const R = RARITY[ch.r];
          if (ch.r === 4) victory("COFFRE LÉGENDAIRE", "Ouvre-le depuis la cale");
          for (let p = 0; p < 14 + ch.r * 6; p++) {
            const a = Math.random() * 7,
              v = 60 + Math.random() * 120;
            effects.push({
              x: ch.x,
              y: ch.y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              life: 0.8,
              c: R.c,
              r: 3,
            });
          }
          chests.splice(i, 1);
        }
      }
      toastT -= dt;
      if (biomeBannerT <= 0) toast.style.opacity = toastT > 0 ? 1 : 0;
    }
    function drawChests(ox, oy) {
      for (const ch of chests) {
        const X = ch.x + ox,
          Y = ch.y + oy;
        if (X < -80 || X > W + 80 || Y < -80 || Y > H + 80) continue;
        const R = RARITY[ch.r],
          pulse = 0.75 + Math.sin(gameTime * 3 + ch.ph) * 0.25,
          rad = 30 + ch.r * 6;
        const g = ctx.createRadialGradient(X, Y, 4, X, Y, rad * pulse + 10);
        g.addColorStop(0, `rgba(${R.c},${0.55 + ch.r * 0.08})`);
        g.addColorStop(1, `rgba(${R.c},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(X, Y, rad * pulse + 10, 0, 7);
        ctx.fill();
        const bob = Math.sin(gameTime * 2 + ch.ph) * 2;
        ctx.save();
        ctx.translate(X, Y + bob);
        ctx.rotate(Math.sin(gameTime * 1.5 + ch.ph) * 0.12);
        ctx.fillStyle = "rgba(0,40,60,.25)";
        ctx.beginPath();
        ctx.ellipse(2, 5, 14, 8, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#8a5a2e";
        ctx.fillRect(-11, -7, 22, 14);
        ctx.fillStyle = "#a8713d";
        ctx.fillRect(-11, -9, 22, 6);
        ctx.fillStyle = "#4a3020";
        ctx.fillRect(-11, -3, 22, 1.6);
        ctx.fillRect(-4, -9, 1.6, 16);
        ctx.fillRect(2.4, -9, 1.6, 16);
        ctx.fillStyle = "#e8c260";
        ctx.fillRect(-1.6, -4, 3.2, 4);
        ctx.restore();
        if (ch.r >= 3) {
          for (let k = 0; k < ch.r - 1; k++) {
            const a = gameTime * 1.4 + k * 2.1 + ch.ph,
              d = 18 + Math.sin(gameTime * 2 + k) * 4;
            ctx.fillStyle = `rgba(255,255,255,${0.5 + Math.sin(gameTime * 5 + k) * 0.4})`;
            ctx.beginPath();
            ctx.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, 1.8, 0, 7);
            ctx.fill();
          }
        }
      }
    }
    function hpBar(cx, cy, w, f) {
      f = Math.max(0, Math.min(1, f));
      const x = cx - w / 2,
        h = 7;
      ctx.fillStyle = "rgba(20,10,10,.75)";
      ctx.beginPath();
      ctx.roundRect(x - 1.5, cy - 1.5, w + 3, h + 3, 5);
      ctx.fill();
      const g = ctx.createLinearGradient(0, cy, 0, cy + h);
      g.addColorStop(0, f > 0.5 ? "#ff8a6a" : "#ffb04a");
      g.addColorStop(1, f > 0.5 ? "#c8302a" : "#c86a1a");
      ctx.fillStyle = g;
      if (f > 0) {
        ctx.beginPath();
        ctx.roundRect(x, cy, Math.max(h, w * f), h, 3.5);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.fillRect(x + 2, cy + 1, Math.max(0, w * f - 4), 1.5);
      ctx.strokeStyle = "rgba(255,220,200,.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x - 1.5, cy - 1.5, w + 3, h + 3, 5);
      ctx.stroke();
    }
    // Contexte de dessin des monstres (le jeu, ou une vignette du bestiaire)

    // Yeux rouges lumineux (réservés au kraken)

    // Œil propre à chaque monstre : iris, pupille (slit fente, hbar horizontale, round ronde, none), lueur éventuelle

    // Tête à mâchoires (coordonnées locales, museau vers +x) : jaw de 0 (fermée) à 1 (grande ouverte)

    function drawSerpents(ox, oy) {
      for (const s of serpents) {
        if (s.noct && !s.hidden) {
          const h = s.segs[0],
            R = (SEA_MONSTER_TYPES[s.type].rad(0) + 16) * (s.sk || 1);
          ctx.save();
          ctx.globalAlpha = 0.55;
          ctx.drawImage(softDot("40,0,70"), h.x + ox - R * 1.6, h.y + oy - R * 1.6, R * 3.2, R * 3.2);
          ctx.restore();
        }
        drawMonster(s, ox, oy);
        if (!s.hidden) {
          const radius = SEA_MONSTER_TYPES[s.type].rad(0) * (s.sk || 1);
          if (s.heads) {
            for (const head of s.heads)
              if (head.hp > 0) drawElementStatus(ctx, head, head.x + ox, head.y + oy, radius * 0.65);
          } else {
            const head = s.segs[0],
              body = s.segs[Math.min(2, s.segs.length - 1)];
            drawElementStatus(ctx, s, head.x + ox, head.y + oy, radius);
            if (body !== head && radius > 13 && Math.hypot(body.x - head.x, body.y - head.y) > radius * 0.8)
              drawElementStatus(ctx, s, body.x + ox, body.y + oy, radius * 0.68);
          }
        }
        if (s.ripple > 0) {
          const head = s.segs[0],
            p = 1 - s.ripple / 1.25;
          ctx.save();
          ctx.strokeStyle = "rgba(225,252,246," + (0.85 - 0.55 * p) + ")";
          ctx.lineWidth = 1.7;
          for (const offset of [0, 8]) {
            const r = 9 + p * 21 + offset;
            ctx.beginPath();
            ctx.ellipse(head.x + ox, head.y + oy, r, r * 0.48, s.h, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (s.noct && !s.hidden) {
          const h = s.segs[0],
            e = SEA_MONSTER_TYPES[s.type].rad(0) * 0.6 * (s.sk || 1);
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          for (const sd of [-1, 1]) {
            const ex = h.x + ox + Math.cos(s.h) * e + Math.cos(s.h + Math.PI / 2) * sd * e * 0.45,
              ey = h.y + oy + Math.sin(s.h) * e + Math.sin(s.h + Math.PI / 2) * sd * e * 0.45;
            ctx.globalAlpha = 0.75 + 0.25 * Math.sin(gameTime * 6);
            ctx.drawImage(softDot("255,60,200"), ex - 7, ey - 7, 14, 14);
            ctx.fillStyle = "#ffd0f0";
            ctx.beginPath();
            ctx.arc(ex, ey, 1.5, 0, 7);
            ctx.fill();
          }
          ctx.restore();
        }
      }
    }
    function sharkBody(c) {
      c.beginPath();
      c.moveTo(16, 0);
      c.bezierCurveTo(14, -11, -10, -11, -40, -2);
      c.lineTo(-40, 2);
      c.bezierCurveTo(-10, 11, 14, 11, 16, 0);
      c.fill();
    }
    // ---- outils de dessin réaliste des monstres (vue de dessus, lumière en haut à gauche) ----
    function monsterAngle(s, k) {
      const a = s.segs[Math.max(0, k - 1)],
        b = s.segs[k];
      return k === 0 ? s.h : Math.atan2(a.y - b.y, a.x - b.x);
    }
    // contour effilé le long de la colonne : wf(k) = demi-largeur ; renvoie le centre des segments
    function drawMonsterBody(c, s, ox, oy, wf, wobA, headExt, tailExt, jag) {
      const N = s.segs.length,
        P = [],
        J = jag || 0,
        qn = (i) => {
          const v = Math.sin((s.seed || 1) * 2.3 + i * 9.71) * 43758.5453;
          return v - Math.floor(v);
        };
      for (let k = 0; k < N; k++) {
        const g = s.segs[k],
          a = monsterAngle(s, k),
          sw = wobA ? Math.sin((s.wob || 0) * 3 - k * 0.8) * wobA * (k / Math.max(1, N - 1)) : 0;
        P.push({ x: g.x + ox - Math.sin(a) * sw, y: g.y + oy + Math.cos(a) * sw, a, w: wf(k) });
      }
      const hd = P[0],
        tl = P[N - 1],
        pa = new Path2D();
      c = pa;
      c.moveTo(hd.x + Math.cos(hd.a) * headExt, hd.y + Math.sin(hd.a) * headExt);
      const side = (sd, k0, k1, st) => {
        for (let k = k0; k !== k1 + st; k += st) {
          const p = P[k];
          c.lineTo(p.x - Math.sin(p.a) * sd * p.w, p.y + Math.cos(p.a) * sd * p.w);
          if (J && k !== k1) {
            const r = P[k + st];
            for (const f of [0.33, 0.66]) {
              const mx = p.x + (r.x - p.x) * f,
                my = p.y + (r.y - p.y) * f,
                ma = p.a + (r.a - p.a) * f,
                mw = (p.w + (r.w - p.w) * f) * (1 + J * (qn(k * 7 + f * 10 + sd * 3) - 0.35));
              c.lineTo(mx - Math.sin(ma) * sd * mw, my + Math.cos(ma) * sd * mw);
            }
          }
        }
      };
      side(1, 0, N - 1, 1);
      c.lineTo(tl.x - Math.cos(tl.a) * tailExt, tl.y - Math.sin(tl.a) * tailExt);
      side(-1, N - 1, 0, -1);
      c.closePath();
      P.path = pa;
      return P;
    }
    // œil discret : arcade sourcilière sombre + fine fente colorée
    function drawMonsterSlit(c, x, y, r, col, glow, rot) {
      c.save();
      c.translate(x, y);
      c.rotate(rot || 0);
      if (glow) {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha *= 0.45;
        c.drawImage(softDot(glow), -r * 3, -r * 3, r * 6, r * 6);
        c.restore();
      }
      c.fillStyle = "rgba(8,6,4,.85)";
      c.beginPath();
      c.moveTo(-r * 1.3, 0);
      c.quadraticCurveTo(0, -r * 0.9, r * 1.3, 0);
      c.quadraticCurveTo(0, r * 0.7, -r * 1.3, 0);
      c.fill();
      c.fillStyle=col;c.beginPath();c.ellipse(0,0,r*.36,r*.43,0,0,7);c.fill();c.fillStyle='rgba(255,250,224,.8)';c.beginPath();c.arc(-r*.12,-r*.15,r*.12,0,7);c.fill();c.strokeStyle = col;
      c.lineWidth = Math.max(0.4, r * 0.32);
      c.beginPath();
      c.moveTo(-r * 0.8, 0);
      c.quadraticCurveTo(0, -r * 0.25, r * 0.8, 0);
      c.stroke();
      c.restore();
    }
    // ombre portée + remplissage + modelé (dos sombre, reflet décalé vers la lumière)
    function shadeMonsterShape(c, P, base, dark, light, fl) {
      c.save();
      c.translate(4, 6);
      c.fillStyle = "rgba(0,18,28,.28)";
      c.fill(P.path);
      c.restore();
      c.fillStyle = fl ? "#fff" : base;
      c.fill(P.path);
      if (fl) return;
      c.save();
      c.clip(P.path);
      c.lineCap = "round";
      c.lineJoin = "round";
      c.strokeStyle = dark;
      c.beginPath();
      P.forEach((p, i) => (i ? c.lineTo(p.x + 1.2, p.y + 1.6) : c.moveTo(p.x + 1.2, p.y + 1.6)));
      c.lineWidth = Math.max(2, P[Math.floor(P.length / 3)].w * 1.1);
      c.globalAlpha = 0.55;
      c.stroke();
      c.strokeStyle = light;
      c.globalAlpha = 0.32;
      c.lineWidth = Math.max(1.2, P[Math.floor(P.length / 3)].w * 0.45);
      c.beginPath();
      P.forEach((p, i) =>
        i
          ? c.lineTo(p.x - Math.sin(p.a) * p.w * 0.45 - 1, p.y + Math.cos(p.a) * p.w * 0.45 - 1.5)
          : c.moveTo(p.x - Math.sin(p.a) * p.w * 0.45 - 1, p.y + Math.cos(p.a) * p.w * 0.45 - 1.5),
      );
      c.stroke();
      c.restore();
    }
    // texture : écailles, taches, cicatrices (déterministes par monstre)
    function textureMonsterShape(c, P, s, col, n, size) {
      const q = (i) => {
        const v = Math.sin((s.seed || 1) * 1.7 + i * 12.9898) * 43758.5453;
        return v - Math.floor(v);
      };
      c.fillStyle = col;
      for (let i = 0; i < n; i++) {
        const p = P[Math.floor(q(i) * P.length)],
          o = (q(i + 50) - 0.5) * 1.6 * p.w,
          al = (q(i + 90) - 0.5) * 6;
        c.beginPath();
        c.ellipse(
          p.x - Math.sin(p.a) * o + Math.cos(p.a) * al,
          p.y + Math.cos(p.a) * o + Math.sin(p.a) * al,
          size * (0.6 + q(i + 20) * 0.8),
          size * (0.4 + q(i + 30) * 0.5),
          p.a,
          0,
          7,
        );
        c.fill();
      }
    }
    function drawMonsterScars(c, P, s) {
      const q = (i) => {
        const v = Math.sin((s.seed || 1) * 3.1 + i * 7.13) * 43758.5453;
        return v - Math.floor(v);
      };
      c.strokeStyle = "rgba(200,190,175,.22)";
      c.lineWidth = 0.7;
      for (let i = 0; i < 2; i++) {
        const p = P[1 + Math.floor(q(i) * (P.length - 1))] || P[0],
          a = p.a + (q(i + 5) - 0.5) * 2;
        c.beginPath();
        c.moveTo(p.x - Math.cos(a) * p.w * 0.6, p.y - Math.sin(a) * p.w * 0.6);
        c.lineTo(p.x + Math.cos(a) * p.w * 0.6, p.y + Math.sin(a) * p.w * 0.6);
        c.stroke();
      }
    }
    // œil réaliste : petit, sans reflet de dessin animé
    function drawMonsterEye(c, x, y, r, iris, pup, glow) {
      drawMonsterSlit(c, x, y, r * 1.15, iris, glow, 0);
    }
    function drawMonsterTeeth(c, x0, x1, y, n, len, dir, col) {
      c.fillStyle = col || "#ddd3b8";
      for (let i = 0; i < n; i++) {
        const x = x0 + (x1 - x0) * (i / (n - 1 || 1)),
          l = len * (0.6 + ((i * 37) % 10) / 25);
        c.beginPath();
        c.moveTo(x - 0.7, y);
        c.lineTo(x, y + dir * l);
        c.lineTo(x + 0.7, y);
        c.fill();
      }
    }

    // tête réaliste à mâchoires (museau vers +x), dents irrégulières ivoire, narines
    function drawMonsterHead(c, len, wid, col, dark, jaw, fl, nT) {
      const o = jaw * 0.5;
      if (o > 0.04) {
        c.fillStyle = fl ? "#fff" : "#2e0a0b";
        c.beginPath();
        c.moveTo(len * 0.08, 0);
        c.lineTo(len * 1.02, -wid * o * 1.1);
        c.lineTo(len * 1.02, wid * o * 1.1);
        c.fill();
        c.fillStyle = "rgba(150,60,60,.5)";
        c.beginPath();
        c.ellipse(len * 0.45, 0, len * 0.25, wid * o * 0.35, 0, 0, 7);
        c.fill();
      }
      [-1, 1].forEach((sd) => {
        c.save();
        c.rotate(sd * o * 0.55);
        c.fillStyle = fl ? "#fff" : sd < 0 ? col : dark;
        c.beginPath();
        c.moveTo(-wid * 0.45, 0);
        c.lineTo(-wid * 0.35, sd * wid * 0.95);
        c.lineTo(len * 0.08, sd * wid * 1.05);
        c.lineTo(len * 0.35, sd * wid * 0.85);
        c.lineTo(len * 0.86, sd * wid * 0.4);
        c.lineTo(len * 0.95, sd * wid * 0.45);
        c.lineTo(len * 1.02, sd * wid * 0.18);
        c.lineTo(len * 1.03, 0);
        c.closePath();
        c.fill();
        if (!fl) {
          c.strokeStyle = "rgba(10,8,6,.5)";
          c.lineWidth = 0.6;
          c.stroke();
          for (let i = 0; i < nT; i++) {
            const f = 0.18 + (0.75 * i) / Math.max(1, nT - 1),
              x = len * f,
              ey =
                sd *
                wid *
                (f < 0.35 ? 1.05 - (f - 0.08) * 0.74 : f < 0.86 ? 0.85 - (f - 0.35) * 0.88 : 0.42) *
                0.97,
              l = (1.1 + ((i * 53) % 7) / 5) * (1 + o);
            c.fillStyle = "#d9ceb0";
            c.beginPath();
            c.moveTo(x - 0.8, ey - sd * 0.6);
            c.lineTo(x + 0.2, ey + sd * l * 0.55);
            c.lineTo(x + 0.9, ey - sd * 0.6);
            c.fill();
            if (o > 0.1) {
              c.beginPath();
              c.moveTo(x - 0.7, ey * 0.6);
              c.lineTo(x, ey * 0.6 - sd * l);
              c.lineTo(x + 0.7, ey * 0.6);
              c.fill();
            }
          }
        }
        c.restore();
      });
      if (!fl) {
        c.fillStyle = "rgba(10,8,6,.75)";
        [-1, 1].forEach((sd) => {
          c.save();
          c.rotate(-o * 0.55);
          c.beginPath();
          c.ellipse(len * 0.9, sd * wid * 0.12 - (sd < 0 ? 0 : wid * 0.0), len * 0.025 + 0.5, 0.6, 0, 0, 7);
          c.fill();
          c.restore();
        });
      }
    }

    // Ce que cette partie montre au reste du jeu
    return {
      boatParts,
      OUTRIGGER_COST,
      shipPartStats,
      hpMax,
      cRange,
      dmgK,
      sailK,
      cDmg,
      cReload,
      showHp,
      damageHull,
      serpents,
      balls,
      effects,
      particles,
      xpEl,
      lvlEl,
      xpNeed,
      tickToast,
      levelParty,
      drawFireworks,
      victory,
      SEA_TITLE,
      drawVictory,
      gainXp,
      orbs,
      dropOrbs,
      updateOrbs,
      drawOrbs,
      inShallow,
      angDiff,
      zoneK,
      SEA_MONSTER_TYPES,
      PIRATE,
      COAST_SHARK,
      MIRROR_ANGLER,
      GIANT_CLAM,
      FLYING_FISH,
      GHOST_SQUID,
      GIANT_ISOPOD,
      NAVAL_ATTACK,
      TIER_NAME,
      LEVIATHAN,
      HYDRA,
      MANTA,
      eshots,
      openWater,
      monsterCanGo,
      BIOME_POOL,
      makeMonster,
      nightIdx,
      fullMoon,
      nearHome,
      updateCoastal,
      seeMonster,
      distSeg,
      BURST,
      fireShot,
      drawMortar,
      drawMuzzle,
      monsterAt,
      dmgMonster,
      updateArms,
      drawArms,
      endNavalAttack,
      navalOpen,
      updateCombat,
      updateGuardians,
      drawGuardians,
      updateKraken,
      drawKrakenZone,
      drawKrakenRise,
      drawLateralOctopus,
      RARITY,
      T,
      chests,
      toast,
      rollRarity,
      updateChests,
      drawChests,
      hpBar,
      drawSerpents,
      sharkBody,
      drawMonsterBody,
      drawMonsterSlit,
      shadeMonsterShape,
      textureMonsterShape,
      drawMonsterScars,
      drawMonsterEye,
      drawMonsterTeeth,
      drawMonsterHead,
    };
  })();
});