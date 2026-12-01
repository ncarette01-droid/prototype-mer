
    const NOM_BIOME = {
      home: "ilePrincipale",
      1: "mangrove",
      2: "glacee",
      3: "volcanique",
      4: "recif",
      5: "tempetes",
      6: "brumes",
      7: "abysses",
    };
    // pluie et orage pour les flaques et le paratonnerre
    const pluieK = () => (isWet() ? weatherState.k : 0),
      orageK = () => (weatherState.cur === "orage" || weatherState.cur === "storm" ? weatherState.k : 0);

    // ----- Placement : toujours le même pour une île donnée (graine = numéro de l'île) -----
    function decorIle(is) {
      if (is.decorB !== undefined) return is.decorB;
      const cle = is.home ? "home" : is.b;
      if (!BIOMES[cle] || !is.pts || is.kind === "maudite") return (is.decorB = null); // (l'île maudite a son propre décor)
      // les places dépendent de ce qui est déjà peint sur l'île : on attend qu'elle soit entièrement construite
      if (!is.sprite || is.gen || !is.crowns) return null;
      ensureTrees(is);
      is.decorB = null;
      const R = REGLAGES.decor[NOM_BIOME[cle]],
        k = Math.max(0.5, Math.min(2.5, (is.r / 220) ** 2)),
        r = rnd(islands.indexOf(is) * 7919 + 17),
        h = is.size / 2,
        out = [];
      // à éviter : arbres, objets peints sur l'île (rochers, cabanes, colonnes, cristaux, cheminées), établi posé
      // (île principale : plus d'écart autour des palmiers, un rocher ne colle pas à un tronc)
      const evite = (is.trees || []).map((tr) => [tr.bx, tr.by, is.home ? 22 : 10]);
      for (const [lx, ly, rr] of is.props || []) evite.push([is.x - h + lx, is.y - h + ly, rr]);
      for (const [lx, ly, s0] of is.crys || []) evite.push([is.x - h + lx, is.y - h + ly, 12 * (s0 || 1)]);
      for (const [lx, ly] of is.fums || []) evite.push([is.x - h + lx, is.y - h + ly, 16]);
      const banc = fieldBenches[islands.indexOf(is)];
      if (banc) evite.push([banc.x, banc.y, 30]);
      // rochers de la côte
      for (const [lx, ly, sc] of is.coastRocks || [])
        evite.push([is.x - h + lx, is.y - h + ly, 18 * (sc || 1)]);
      // île principale : tout le village, le marché, le port et le radeau échoué sont hors limites
      if (is.home) {
        const V = village,
          pts = [
            [MARKET.x, MARKET.y, 150],
            [CAMP.x, CAMP.y, 100],
            [MINE.x, MINE.y, 80],
            [V.well.x, V.well.y, 60],
            [V.light.x, V.light.y, 60],
            [V.yard.x, V.yard.y, 110],
            [V.nets.x, V.nets.y, 60],
            [V.forestPost.x, V.forestPost.y, 60],
            [DOCK.x, DOCK.y, 140],
            [HOME.x + HOME.r * 0.75, HOME.y, 90],
          ];
        for (const q of [...V.houses, ...V.flags]) pts.push([q.x, q.y, 70]);
        for (const b of WILD_BUSHES) pts.push([b.x, b.y, 30]); // buissons à baies
        try {
          const R = originRaftPoint();
          if (R) pts.push([R.x, R.y, 110]);
          if (R?.salvage) pts.push([R.salvage.x, R.salvage.y, 80]);
        } catch (e) {
          softErr(e);
        }
        for (const p of pts) evite.push(p);
        // le flamboyant, fixe au centre, et sa plaine d'herbes hautes (tenues à l'écart des bâtiments)
        if (REGLAGES.decor.ilePrincipale.arbreCentral)
          out.push({ k: "flamboyant", x: ARBRE_CENTRE.x, y: ARBRE_CENTRE.y + 6, s: 0.75, sd: 3, place: 30 });
        const rp = rnd(911);
        for (
          let k = 0;
          k < 200 &&
          out.filter((q) => q.k === "herbes").length <
            (REGLAGES.decor.ilePrincipale.arbreCentral ? R.herbesPlaine : R.herbesClairiere);
          k++
        ) {
          const a = rp() * Math.PI * 2,
            u = 0.3 + Math.sqrt(rp()) * 0.6,
            x = ARBRE_CENTRE.x + Math.cos(a) * ARBRE_CENTRE.rx * u,
            y = ARBRE_CENTRE.y + Math.sin(a) * ARBRE_CENTRE.ry * u;
          // pied de l'arbre et dessous de la couronne dégagés : le héros n'y disparaît pas
          if (Math.abs(x - ARBRE_CENTRE.x) < 28 && y < ARBRE_CENTRE.y + 18 && y > ARBRE_CENTRE.y - 34)
            continue;
          if (Math.abs(x - ARBRE_CENTRE.x) < 58 && y < ARBRE_CENTRE.y - 4) continue;
          if (out.some((q) => q.k === "herbes" && Math.hypot(q.x - x, q.y - y) < 18)) continue;
          if (blocked(x, y, 30)) continue; // loin des clôtures et des bâtiments
          if ((is.trees || []).some((tr) => Math.hypot(tr.bx - x, tr.by - y) < 34)) continue; // ni au pied d'un arbre (2.6.262)
          if (surEchoppe(x, y)) continue; // ni devant une échoppe (2.6.263 : elle recouvrait le bateau)
          if ([0, -10, -20].some((o) => nearPath(x - HOME.x, y - HOME.y + o))) continue; // ni sur le chemin
          out.push({ k: "herbes", x, y, s: 1 + rp() * 0.3, sd: 1 + ((rp() * 9999) | 0), place: 10 });
        }
        evite.push([ARBRE_CENTRE.x, ARBRE_CENTRE.y, ARBRE_CENTRE.rx]);
        // 2.6.252 : couronne d'herbes hautes autour du feu (hors du cercle de terre, du coffre et du chemin),
        // qu'on peut faucher ; chaque touffe a un numéro fixe (fauche) pour retenir quand elle a été coupée
        const rf = rnd(4421);
        let nf = 0;
        for (let k = 0; k < 400 && nf < R.herbesFeu; k++) {
          const a = rf() * Math.PI * 2,
            // (2.6.262 : sous le feu, la touffe monte devant le cercle de terre : on l'éloigne davantage)
            d = 64 + rf() * 22 + Math.max(0, Math.sin(a)) * 26,
            x = CAMP.x + Math.cos(a) * d,
            y = CAMP.y + Math.sin(a) * d * 0.82;
          if (Math.hypot(x - STORE_POS.x, y - STORE_POS.y) < 46) continue; // pas collée au coffre
          if ([0, -10, -20, -30].some((o) => nearPath(x - HOME.x, y - HOME.y + o))) continue; // ni sur le chemin
          if (out.some((q) => q.k === "herbes" && Math.hypot(q.x - x, q.y - y) < 24)) continue;
          if ((is.trees || []).some((tr) => Math.hypot(tr.bx - x, tr.by - y) < 34)) continue;
          if (surEchoppe(x, y)) continue;
          if (blocked(x, y, 22) || nearPath(x - HOME.x, y - HOME.y) || nearPath(x - HOME.x, y - HOME.y - 12))
            continue;
          if (Math.hypot(x - HUT_POS.x, y - HUT_POS.y) < 50) continue;
          if (WILD_BUSHES.some((b) => Math.hypot(b.x - x, b.y - y) < 34)) continue;
          out.push({ k: "herbes", x, y, s: 1 + rf() * 0.25, sd: 500 + nf, place: 10, fauche: nf });
          nf++;
        }
      }
      // boîtes visibles (ce que le dessin occupe à l'écran, au-dessus de son pied) des grands éléments déjà là
      const boites = (is.trees || []).map((tr) => [tr.bx, tr.by, 30 * tr.s0, 80 * tr.s0]);
      const nArbres = boites.length;
      for (const [ex, ey, er] of evite.slice((is.trees || []).length)) boites.push([ex, ey, er, er * 1.5]);
      const nZones = boites.length;
      const chevauche = (x, y, w, hh, petit) =>
        // vraie superposition seulement : plus de la moitié des deux dessins se recouvrent
        // (une petite plante ne regarde que les arbres et le décor déjà posé, pas les grandes zones du village,
        // déjà tenues à distance par « evite »)
        boites.some(
          ([bx, by, bw, bh], i) =>
            !(petit === true && i >= nArbres && i < nZones) &&
            !(petit === "sousBois" && i < nZones) &&
            Math.abs(bx - x) < (bw + w) * (petit === "large" ? 0.95 : 0.65) &&
            y - hh * 0.75 < by &&
            by - bh * 0.75 < y,
        );
      // empreinte d'une étendue d'eau ou de lave (flaque, bassin, coulée : « eau » dans ELEMENTS), en ovale :
      // aucun arbre ni objet n'y pousse
      const dansSol = (q, x, y, m) => {
        const V = ELEMENTS[q.k].vue;
        if (!ELEMENTS[q.k].eau || !V) return false;
        const rx = V[0] * q.s + m,
          ry = V[1] * q.s * 0.9 + m * 0.6;
        return ((x - q.x) / rx) ** 2 + ((y - q.y) / ry) ** 2 < 1;
      };
      const libre = (x, y, d, kind, sc) => {
        if (!out.every((q) => Math.hypot(q.x - x, q.y - y) > d + q.place)) return false;
        // (un élément de sous-bois, comme le palmier nain, peut pousser au pied des arbres)
        const nT = ELEMENTS[kind].sousBois ? (is.trees || []).length : 0;
        if (!evite.every(([ex, ey, er], i) => i < nT || Math.hypot(ex - x, ey - y) > d * 0.7 + er))
          return false;
        // ni palmier ni objet dans une flaque ou un bassin, ni flaque sous un objet déjà posé
        if (out.some((q) => dansSol(q, x, y, 6))) return false;
        if (ELEMENTS[kind].eau) {
          const moi = { k: kind, x, y, s: sc };
          if (evite.some(([ex, ey, er]) => dansSol(moi, ex, ey, er + 4))) return false;
          if (out.some((q) => !ELEMENTS[q.k].sol && dansSol(moi, q.x, q.y, 6))) return false;
        }
        // les grands éléments ne se superposent pas à l'écran (un pin devant un igloo, un champignon sur des cristaux…)
        const V = ELEMENTS[kind].vue;
        // (les arbres géants, comme le flamboyant, peuvent dominer les palmiers derrière eux)
        return (
          !V ||
          ELEMENTS[kind].bas ||
          ELEMENTS[kind].seul ||
          !chevauche(
            x,
            y,
            V[0] * sc,
            V[1] * sc,
            ELEMENTS[kind].large ? "large" : ELEMENTS[kind].sousBois ? "sousBois" : ELEMENTS[kind].petit,
          )
        );
      };
      for (const [kind, nb, place, fMin, fMax, sMin, sMax] of BIOMES[cle](R)) {
        const n =
          is.home ||
          kind === "barque" ||
          kind.startsWith("arche") ||
          kind === "membrures" ||
          kind === "paratonnerre"
            ? nb
            : Math.round(nb * k);
        for (let i = 0, essais = 0; i < n && essais < Math.max(n * 250, 1500); essais++) {
          const a = r() * Math.PI * 2,
            f = fMin + r() * (fMax - fMin),
            d = radiusAt(is, a) * f,
            x = is.x + Math.cos(a) * d,
            y = is.y + Math.sin(a) * d;
          // si la place manque (île chargée), la seconde moitié des essais tente une version un peu plus petite
          const reduit = essais > Math.max(n * 125, 750) ? 0.78 : 1,
            sc = (sMin + r() * (sMax - sMin)) * reduit;
          if (!ELEMENTS[kind].brume && !libre(x, y, place * reduit, kind, sc)) continue;
          // île principale : jamais sur le village, le marché, le ponton, les bâtiments ou la déco posés
          if (
            is.home &&
            (blocked(x, y, place * 0.6) || (Math.abs(y - HOME.y) < 40 && x > HOME.x + HOME.r * 0.55))
          )
            continue;
          out.push({ k: kind, x, y, s: sc, sd: 1 + ((r() * 9999) | 0), place: place * reduit });
          const V = ELEMENTS[kind].vue;
          if (V && !ELEMENTS[kind].bas) boites.push([x, y, V[0] * sc, V[1] * sc]);
          i++;
        }
        // roseaux au bord des flaques (seulement s'il y a la place)
        if (kind === "flaque")
          for (const fl of out.filter((q) => q.k === "flaque"))
            for (const cote of [-1, 1]) {
              const x = fl.x + cote * 44 * fl.s * 0.8,
                y = fl.y + 4;
              if (out.some((q) => q !== fl && Math.hypot(q.x - x, q.y - y) < 8 + q.place)) continue;
              if (!evite.every(([ex, ey, er]) => Math.hypot(ex - x, ey - y) > 6 + er)) continue;
              out.push({ k: "roseaux", x, y, s: 1.2, sd: fl.sd + cote + 3, place: 8 });
            }
      }
      out.sort((a, b) => a.y - b.y);
      is.decorB = out.length ? out : null;
      // (2.6.264) les objets à ramasser déjà posés s'écartent des herbes hautes : la place des herbes reste
      // toujours la même, et la touffe ne cache plus l'objet ni sa pastille
      if (is.home)
        for (const g of is.ground || [])
          for (const q of out) {
            if (q.k !== "herbes") continue;
            const e = Math.hypot(g.x - q.x, g.y - q.y);
            if (e >= 30) continue;
            const a = e ? Math.atan2(g.y - q.y, g.x - q.x) : 0;
            g.x = q.x + Math.cos(a) * 30;
            g.y = q.y + Math.sin(a) * 30;
          }
      return is.decorB;
    }

    // ----- Obstacles (vue inclinée : formes aplaties) -----
    function decorBloque(x, y, m = 0) {
      if (Math.abs(x - HOME.x) < HOME.r * 1.5 && Math.abs(y - HOME.y) < HOME.r * 1.5 && portBloque(x, y, m))
        return true;
      for (const is of islands) {
        if (
          !BIOMES[is.home ? "home" : is.b] ||
          Math.abs(x - is.x) > is.r * 1.3 ||
          Math.abs(y - is.y) > is.r * 1.3
        )
          continue;
        const L = decorIle(is);
        if (!L) continue;
        for (const q of L) {
          const s = q.s,
            B = ELEMENTS[q.k].bloque;
          if (!B || Math.abs(x - q.x) > 70 * s || Math.abs(y - q.y) > 30 * s) continue;
          if (B === "tronc") {
            // segment le long du tronc couché
            const a = ((q.sd % 7) - 3) * 0.08,
              ux = Math.cos(a),
              uy = Math.sin(a),
              dx = x - q.x,
              dy = y - (q.y - 2 * s),
              t = Math.max(-31 * s, Math.min(31 * s, dx * ux + dy * uy));
            if (Math.hypot(dx - ux * t, dy - uy * t) < 7 * s + m) return true;
            continue;
          }
          for (const [dx, dy, rx, ry] of B)
            if (((x - q.x - dx * s) / (rx * s + m)) ** 2 + ((y - q.y - dy * s) / (ry * s + m)) ** 2 < 1)
              return true;
        }
      }
      return false;
    }

    // ----- Dessin, en 3 passes comme les arbres : 0 = au sol, 1 = derrière le héros, 2 = devant / au-dessus -----
    function dessusCouvre(q) {
      const D = ELEMENTS[q.k].dessus,
        dx = (foot.x - q.x) / (D.rx * q.s),
        dy = (foot.y - 14 - (q.y - D.haut * q.s)) / (D.ry * q.s);
      return dx * dx + dy * dy < 1;
    }
    function dessinerSol(q, X, Y, t, n) {
      if (q.k === "flaque") flaque(ctx, X, Y, q.s, q.sd, t);
      else if (q.k === "traces") tracesNeige(ctx, X, Y, q.s, q.sd);
      else if (q.k === "bassin") bassinMaree(ctx, X, Y, q.s, q.sd, t);
      else if (q.k === "lichen") lichen(ctx, X, Y, q.s, q.sd, t, n);
      else if (q.k === "coulee") couleeRefroidie(ctx, X, Y, q.s, q.sd, t, n);
      else if (q.k === "flaquePluie") flaquePluie(ctx, X, Y, q.s, q.sd, t, pluieK());
      else if (q.k === "paletuvier") ombreCanopee(ctx, X, Y, q.s);
      else if (q.k === "flamboyant") flamboyant(ctx, X, Y, q.s, q.sd, t, "sol");
    }
    function dessinerDebout(q, X, Y, t, n, ici, dedans) {
      const s = q.s,
        sd = q.sd;
      switch (q.k) {
        case "paletuvier": {
          // le héros juste derrière le tronc : le tronc devient transparent pour le laisser voir
          const cache = ici && Math.abs(foot.x - q.x) < 16 * s && q.y - foot.y > 0 && q.y - foot.y < 50 * s;
          ctx.save();
          if (cache) ctx.globalAlpha = 0.45;
          paletuvierPied(ctx, X, Y, s, sd);
          ctx.restore();
          break;
        }
        case "tronc":
          return troncCreux(ctx, X, Y, s, sd, ((sd % 7) - 3) * 0.08);
        case "barque":
          return barqueRacines(ctx, X, Y, s, sd, t);
        case "roseaux":
          return roseaux(ctx, X, Y, s, sd, t);
        case "herbes":
          if (q.fauche != null && herbeFauchee(q.fauche)) return herbeCoupee(ctx, X, Y, s, sd);
          return herbesHautes(
            ctx,
            X,
            Y,
            s,
            sd,
            t,
            dedans ? 0.6 : 0,
            Math.hypot(q.x - HOME.x, q.y - HOME.y) < HOME.r * 1.3,
            q.fauche != null,
          );
        case "pin":
          return pinCouche(ctx, X, Y, s, sd, t);
        case "archeGlace":
          return archeGlace(ctx, X, Y, s, sd, "pieds");
        case "congere":
          return congere(ctx, X, Y, s, sd);
        case "eventail":
          return eventail(ctx, X, Y, s, sd, t);
        case "conque":
          return conque(ctx, X, Y, s, sd);
        case "archeCorail":
          return archeCorail(ctx, X, Y, s, sd, "pieds");
        case "mat":
          return matVoile(ctx, X, Y, s, sd, t);
        case "membrures":
          return membrures(ctx, X, Y, s, sd);
        case "bouee":
          return boueeLanterne(ctx, X, Y, s, sd, t, n);
        case "arbreMort":
          return arbreMort(ctx, X, Y, s, sd);
        case "champi":
          return champiParasol(ctx, X, Y, s, sd, t, "pied");
        case "flamboyant": {
          // tronc opaque, sauf quand le héros est vraiment caché derrière le fût ou la fourche des branches
          const dx = Math.abs(foot.x - q.x),
            dy = q.y - foot.y,
            cache =
              ici && ((dx < 10 * s && dy > 4 && dy < 60 * s) || (dx < 45 * s && dy >= 45 * s && dy < 95 * s));
          ctx.save();
          if (cache) ctx.globalAlpha = 0.45;
          flamboyant(ctx, X, Y, s, sd, t, "pied");
          ctx.restore();
          break;
        }
        case "rocherMousse":
          return rocherMousseProfil(ctx, X, Y, s, sd);
        case "taro":
          return taro(ctx, X, Y, s, sd, t);
        case "nain":
          return palmierNain(ctx, X, Y, s, sd, t);
        case "heliconia":
          return heliconia(ctx, X, Y, s, sd, t);
        case "dragonnier":
          return dragonnier(ctx, X, Y, s, sd, t);
        case "event":
          return eventFumant(ctx, X, Y, s, sd, t, n);
        case "orgues":
          return orgues(ctx, X, Y, s, sd);
        case "boisFlotte":
          return boisFlotte(ctx, X, Y, s, sd);
        case "rocherBattu":
          return rocherBattu(ctx, X, Y, s, sd, t);
        case "paratonnerre":
          return paratonnerre(ctx, X, Y, s, sd, t, orageK());
        case "borne":
          return borneMycelium(ctx, X, Y, s, sd, t);
        case "cristaux":
          return cristaux(ctx, X, Y, s, sd, t);
      }
    }
    function dessinerDessus(q, X, Y, t, fade) {
      if (q.k === "paletuvier") paletuvierCanopee(ctx, X, Y, q.s, q.sd, t, fade);
      else if (q.k === "champi") champiParasol(ctx, X, Y, q.s, q.sd, t, "chapeau", fade);
      else if (q.k === "flamboyant") flamboyant(ctx, X, Y, q.s, q.sd, t, "couronne", fade);
      else {
        ctx.save();
        ctx.globalAlpha = fade;
        if (q.k === "archeGlace") archeGlace(ctx, X, Y, q.s, q.sd, "voute");
        else archeCorail(ctx, X, Y, q.s, q.sd, "voute");
        ctx.restore();
      }
    }
    // 2.6.261 : île maudite — brume basse autour d'elle, lueur verdâtre visible de loin, feux follets
    function ileMauditeFx(ox, oy) {
      for (const is of islands) {
        if (is.kind !== "maudite") continue;
        const X = is.x + ox,
          Y = is.y + oy,
          R0 = is.r * 1.6;
        if (X < -R0 || X > W + R0 || Y < -R0 || Y > H + R0) continue;
        const t = gameTime;
        const surPlace = foot.on && foot.is === is;
        // (lueur seulement vue de la mer : à pied, elle délavait toute l'image)
        if (!surPlace) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.07 + 0.03 * Math.sin(t * 0.8);
          ctx.drawImage(softDot("120,255,150"), X - is.r * 1.2, Y - is.r * 1.0, is.r * 2.4, is.r * 2);
          ctx.restore();
        }
        // brume qui tourne autour de l'île
        ctx.save();
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2 + t * 0.05,
            d = is.r * (1.02 + 0.1 * Math.sin(t * 0.4 + k)),
            x = X + Math.cos(a) * d,
            y = Y + Math.sin(a) * d * 0.9;
          ctx.globalAlpha = surPlace ? 0.18 : 0.32;
          ctx.drawImage(softDot("170,180,176"), x - 60, y - 26, 120, 52);
        }
        ctx.restore();
        // feux follets
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let k = 0; k < 6; k++) {
          const a = k * 1.7 + t * 0.3,
            d = is.r * (0.3 + 0.25 * Math.sin(t * 0.5 + k * 2)),
            x = X + Math.cos(a) * d,
            y = Y + Math.sin(a) * d * 0.8 - 10 + Math.sin(t * 2 + k) * 4;
          ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 3 + k);
          ctx.drawImage(softDot("140,255,170"), x - 6, y - 6, 12, 12);
        }
        ctx.restore();
      }
    }
    function decorBiomesPass(ox, oy, pass) {
      if (pass === 2) ileMauditeFx(ox, oy);
      if (pass === 0) VENT = ventCommun();
      for (const is of islands) {
        const R0 = is.r * 1.3 + 120;
        if (
          !BIOMES[is.home ? "home" : is.b] ||
          is.x + ox < -R0 ||
          is.x + ox > W + R0 ||
          is.y + oy < -R0 ||
          is.y + oy > H + R0
        )
          continue;
        const L = decorIle(is);
        if (!L) continue;
        const ici = foot.on && foot.is === is,
          t = ecoMode ? 0 : gameTime,
          n = nuit();
        for (const q of L) {
          const X = q.x + ox,
            Y = q.y + oy,
            m = 90 * q.s,
            E = ELEMENTS[q.k];
          if (X < -m || X > W + m || Y < -20 || Y > H + m * 1.4) continue;
          if (pass === 0) {
            if (E.sol || E.dessus) dessinerSol(q, X, Y, t, n);
            continue;
          }
          if (E.sol) continue;
          if (E.brume) {
            // la brume basse passe devant tout ce qui est sur l'île, héros compris
            if (pass === 2)
              portForeground.push({ y: q.y + 2000, draw: () => brumeSol(ctx, X, Y, q.s, q.sd, t) });
            continue;
          }
          // herbes : devant le héros dès qu'il est dedans (elles cachent ses pieds et s'écartent)
          const dedans =
            ici && q.k === "herbes" && Math.abs(foot.x - q.x) < 20 * q.s && Math.abs(foot.y - q.y) < 9 * q.s;
          const devant = ici && (dedans || q.y > foot.y);
          // grand élément juste devant le héros : il devient transparent pour le laisser voir
          const V = E.vue,
            masque =
              ici &&
              V &&
              V[1] * q.s > 25 && // (taille réelle : un éventail agrandi cache aussi le héros)
              !E.bas &&
              q.k !== "paletuvier" &&
              q.k !== "flamboyant" && // tronc du flamboyant toujours opaque ; sa couronne s'efface d'elle-même
              Math.abs(foot.x - q.x) < V[0] * q.s * 0.8 &&
              q.y - foot.y > 0 &&
              q.y - foot.y < V[1] * q.s * 0.9;
          // touffe d'herbes hautes juste devant le héros : à demi transparente pour qu'il ne disparaisse pas
          const voile =
            ici &&
            q.k === "herbes" &&
            !dedans &&
            Math.abs(foot.x - q.x) < 22 * q.s &&
            q.y - foot.y > 0 &&
            q.y - foot.y < 40 * q.s;
          const dessiner = () => {
            if (!masque && !voile) return dessinerDebout(q, X, Y, t, n, ici, dedans);
            ctx.save();
            ctx.globalAlpha = voile ? 0.3 : 0.45;
            dessinerDebout(q, X, Y, t, n, ici, dedans);
            ctx.restore();
          };
          if (pass === 1 && !devant) dessiner();
          if (pass === 2) {
            if (devant) portForeground.push({ y: q.y, draw: dessiner });
            if (E.dessus) {
              // canopée, chapeau ou voûte : toujours au-dessus du héros, transparent quand il est dessous
              // (la large couronne du flamboyant s'efface davantage pour ne pas noyer le héros)
              const fade = ici && dessusCouvre(q) ? (q.k === "flamboyant" ? 0.15 : 0.3) : 1;
              portForeground.push({ y: q.y + 1000, draw: () => dessinerDessus(q, X, Y, t, fade) });
            }
          }
        }
      }
    }

    const OLP = "#3e3024";
    function poutre(c, x, y, w, h, col = "#6d4c32") {
      c.fillStyle = col;
      c.strokeStyle = OLP;
      c.lineWidth = 1.2;
      c.beginPath();
      c.rect(x, y, w, h);
      c.fill();
      c.stroke();
    }
    function chantier(c, x, y, etape) {
      c.fillStyle = "rgba(60,45,30,.25)";
      c.beginPath();
      c.ellipse(x, y + 4, 52, 8, 0, 0, 7);
      c.fill();
      // copeaux au sol
      c.fillStyle = "#e2c08a";
      for (let i = 0; i < 12; i++) {
        c.beginPath();
        c.ellipse(x - 40 + ((i * 37) % 80), y + 2 + ((i * 13) % 7), 2, 0.8, i, 0, 7);
        c.fill();
      }
      const berceau = (bx) => {
        poutre(c, bx - 8, y - 6, 16, 6, "#5a3e28");
        c.fillStyle = "#6d4c32";
        c.strokeStyle = OLP;
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(bx - 9, y - 6);
        c.lineTo(bx - 6, y - 16);
        c.lineTo(bx - 3, y - 6);
        c.closePath();
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(bx + 9, y - 6);
        c.lineTo(bx + 6, y - 16);
        c.lineTo(bx + 3, y - 6);
        c.closePath();
        c.fill();
        c.stroke();
      };
      berceau(x - 22);
      berceau(x + 22);
      // quille
      if (etape >= 0) poutre(c, x - 44, y - 12, 88, 4, "#5a3e28");
      // étrave et étambot
      if (etape >= 0) {
        c.strokeStyle = "#5a3e28";
        c.lineWidth = 3.4;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x + 43, y - 10);
        c.quadraticCurveTo(x + 54, y - 22, x + 50, y - 38);
        c.moveTo(x - 43, y - 10);
        c.lineTo(x - 46, y - 32);
        c.stroke();
      }
      // membrures
      if (etape >= 1) {
        c.strokeStyle = "#7a5a3a";
        c.lineWidth = 2.4;
        for (let i = 0; i < 7; i++) {
          const px = x - 33 + i * 11,
            hh = 24 - Math.abs(i - 3) * 2;
          c.beginPath();
          c.moveTo(px, y - 11);
          c.quadraticCurveTo(px - 5, y - 11 - hh * 0.6, px - 2, y - 11 - hh);
          c.stroke();
        }
      }
      // bordé (planches)
      if (etape >= 2) {
        c.fillStyle = "#a8743a";
        c.strokeStyle = OLP;
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(x - 46, y - 32);
        c.quadraticCurveTo(x - 44, y - 10, x - 30, y - 9);
        c.lineTo(x + 36, y - 9);
        c.quadraticCurveTo(x + 50, y - 14, x + 50, y - 36);
        c.quadraticCurveTo(x, y - 30, x - 46, y - 32);
        c.fill();
        c.stroke();
        c.strokeStyle = "rgba(80,45,20,.5)";
        c.lineWidth = 0.8;
        for (let k = 1; k <= 3; k++) {
          c.beginPath();
          c.moveTo(x - 45, y - 32 + k * 5.5);
          c.quadraticCurveTo(x, y - 30 + k * 5.5, x + 49, y - 35 + k * 6);
          c.stroke();
        }
      }
      // pont et plat-bord peint
      if (etape >= 3) {
        c.fillStyle = "#c8893a";
        c.beginPath();
        c.moveTo(x - 46, y - 32);
        c.quadraticCurveTo(x, y - 38, x + 50, y - 36);
        c.quadraticCurveTo(x, y - 30, x - 46, y - 32);
        c.fill();
        c.strokeStyle = "#2f6f8a";
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(x - 45, y - 30);
        c.quadraticCurveTo(x, y - 27, x + 49, y - 33);
        c.stroke();
      }
      // mât et voile roulée
      if (etape >= 4) {
        poutre(c, x - 2, y - 86, 3.4, 52, "#7a5434");
        poutre(c, x - 22, y - 74, 44, 2.6, "#7a5434");
        c.fillStyle = "#efe4c8";
        c.strokeStyle = OLP;
        c.lineWidth = 0.8;
        c.beginPath();
        c.roundRect(x - 21, y - 72, 42, 4, 2);
        c.fill();
        c.stroke();
        c.fillStyle = "#d0362c";
        c.beginPath();
        c.moveTo(x + 1.4, y - 86);
        c.lineTo(x + 12, y - 83);
        c.lineTo(x + 1.4, y - 80);
        c.fill();
      }
      // échafaudage + échelle tant que ce n'est pas fini
      if (etape < 4) {
        c.strokeStyle = "#8a6a46";
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(x - 30, y + 2);
        c.lineTo(x - 26, y - 40);
        c.moveTo(x - 22, y + 2);
        c.lineTo(x - 18, y - 40);
        for (let k = 0; k < 6; k++) {
          c.moveTo(x - 29 + k * 0.6, y - 4 - k * 6.5);
          c.lineTo(x - 21 + k * 0.6, y - 4 - k * 6.5);
        }
        c.stroke();
      }
    }

    // ================= PORT VIVANT (île principale) =================
    // Portique à cloche et fanion à l'entrée du ponton (la cloche sonne quand le bateau accoste),
    // coque en construction à côté du chantier naval :
    // elle avance avec les constructions du port (puits, phare, chantier, poulailler, ruche, séchoir, scierie).
    let amarre = false,
      cloche = 0,
      coquePlace = null;
    function constructionsPort() {
      let n = 0;
      for (const k of ["puits", "phare", "chantier"]) if (harborProjects[k]) n++;
      for (const k of bldActifs()) if (buildings[k]?.built) n++;
      return n;
    }
    function etapeCoque() {
      return [0, 0, 1, 1, 2, 3, 3, 4][Math.min(7, constructionsPort())];
    }
    // un rectangle (demi-largeur w, de y - h à y + 10) ne recouvre ni arbre (pied ou feuillage), ni rocher de la côte
    function zoneLibre(home, x, y, w, h) {
      const H2 = home.size / 2;
      const dedans = (px, py, r = 0) => Math.abs(px - x) < w + r && py > y - h - r && py < y + 10 + r;
      if ((home.trees || []).some((tr) => dedans(tr.bx, tr.by, 6) || dedans(tr.x, tr.y, 26))) return false;
      if ((home.coastRocks || []).some(([lx, ly, sc]) => dedans(home.x - H2 + lx, home.y - H2 + ly, 14 * sc)))
        return false;
      return true;
    }
    // place de la coque : sur l'eau, sur une cale en bois, le plus près possible du chantier existant
    // (l'île est couverte de palmiers : sur l'eau, aucun feuillage ne la recouvre)
    function placeCoque() {
      if (coquePlace !== null) return coquePlace || null;
      const home = islands.find((i) => i.home);
      if (!home || !home.trees || !home.sprite) return null;
      const y0 = village.yard,
        a0 = Math.atan2(y0.y - home.y, y0.x - home.x);
      let best = null,
        bd = Infinity;
      for (let k = -40; k <= 40; k++) {
        const a = a0 + k * 0.025;
        for (const f of [1.08, 1.14, 1.2, 1.28, 1.36]) {
          const R = radiusAt(home, a) * f,
            x = home.x + Math.cos(a) * R,
            y = home.y + Math.sin(a) * R,
            d = Math.hypot(x - y0.x, y - y0.y);
          if (d >= bd) continue;
          // toute la cale sur l'eau, sans rocher ni feuillage dessus, loin du ponton et de l'amarrage
          if (
            inIsland(home, x, y + 8, 1) ||
            inIsland(home, x - 60, y + 8, 1) ||
            inIsland(home, x + 60, y + 8, 1)
          )
            continue;
          if (!zoneLibre(home, x, y, 66, 95)) continue;
          if (Math.abs(y - HOME.y) < 90 && x > HOME.x) continue;
          best = { x, y };
          bd = d;
        }
      }
      coquePlace = best || false;
      return best;
    }
    function portBloque(x, y, m = 0) {
      const P = coquePlace || null;
      // berceaux et coque (seulement une fois que le chantier a commencé)
      if (P && constructionsPort() > 0 && ((x - P.x) / (50 + m)) ** 2 + ((y - P.y + 4) / (8 + m)) ** 2 < 1)
        return true;
      return false;
    }
    // cale en bois sur pilotis, au ras de l'eau, qui porte les berceaux
    function caleBois(c, x, y) {
      c.fillStyle = "rgba(0,30,45,.28)";
      c.beginPath();
      c.ellipse(x + 4, y + 10, 66, 12, 0, 0, 7);
      c.fill();
      c.fillStyle = "#5a3e28";
      for (const px of [-58, -20, 20, 58])
        for (const py of [-6, 10]) {
          c.beginPath();
          c.arc(x + px, y + py, 3.2, 0, 7);
          c.fill();
        }
      c.fillStyle = "#9a7048";
      c.strokeStyle = OLP;
      c.lineWidth = 1.2;
      c.beginPath();
      c.rect(x - 64, y - 8, 128, 16);
      c.fill();
      c.stroke();
      c.strokeStyle = "rgba(60,40,20,.45)";
      c.lineWidth = 0.8;
      c.beginPath();
      for (let px = -56; px < 64; px += 9) {
        c.moveTo(x + px, y - 8);
        c.lineTo(x + px, y + 8);
      }
      c.stroke();
    }
    function drawPortVivant(ox, oy) {
      VENT = ventCommun();
      const t = ecoMode ? 0 : gameTime;
      // la cloche sonne quand le bateau vient s'amarrer
      const d = docked();
      if (d && !amarre) {
        cloche = 2.5;
        if (audioCtx) {
          tone(880, 0.9, "sine", 0.06);
          tone(1320, 0.6, "sine", 0.03, 0.05);
        }
      }
      amarre = d;
      cloche = Math.max(0, cloche - (lastDt || 0));
      // portique : deux poteaux de part et d'autre du ponton, poutre et cloche au-dessus du passage
      const GX = HOME.x + HOME.r * 0.75 + PORTIQUE_DX,
        GY = HOME.y;
      if (GX + ox > -60 && GX + ox < W + 60 && GY + oy > -90 && GY + oy < H + 40) {
        const X = GX + ox,
          Y = GY + oy;
        const poteau = (dy) => () => {
          ctx.fillStyle = "rgba(0,30,45,.22)";
          ctx.beginPath();
          ctx.ellipse(X + 2, Y + dy + 2, 5, 2, 0, 0, 7);
          ctx.fill();
          poutre(ctx, X - 2, Y + dy - 46, 4, 46);
        };
        drawAtDepth(GX, GY - 14, 20, () => {
          poteau(-14)();
          // mât à fanion rouge sur le poteau du fond
          poutre(ctx, X - 1.2, Y - 14 - 72, 2.4, 28, "#7a5434");
          // le fanion flotte du côté où souffle le vent commun
          const f = Math.sin(t * 3) * 2 * (0.6 + VENT.f),
            cote = VENT.x < 0 ? -1 : 1,
            lg = Math.max(0.35, Math.abs(Math.cos(weatherState.windA))) * (0.8 + 0.3 * Math.min(1, VENT.f));
          ctx.save();
          ctx.translate(X + 1.2, 0);
          ctx.scale(cote * lg, 1);
          ctx.translate(-(X + 1.2), 0);
          ctx.fillStyle = "#d0362c";
          ctx.strokeStyle = "#7a1a14";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(X + 1.2, Y - 86);
          ctx.quadraticCurveTo(X + 9, Y - 84 + f, X + 17, Y - 82 + f * 1.4);
          ctx.lineTo(X + 1.2, Y - 76);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
        drawAtDepth(GX, GY + 14, 20, poteau(14));
        const haut = () => {
          ctx.fillStyle = "#7a5434";
          ctx.strokeStyle = OLP;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(X - 3, Y - 14 - 48);
          ctx.lineTo(X + 3, Y - 14 - 48);
          ctx.lineTo(X + 3, Y + 14 - 44);
          ctx.lineTo(X - 3, Y + 14 - 44);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          const sonne = Math.min(1, cloche);
          ctx.save();
          ctx.translate(X, Y - 46);
          ctx.rotate(Math.sin(t * 9) * 0.5 * sonne);
          ctx.strokeStyle = "#c9a46a";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, 4);
          ctx.stroke();
          ctx.fillStyle = "#d9a430";
          ctx.strokeStyle = "#7a5410";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-5, 14);
          ctx.quadraticCurveTo(-5, 4, 0, 4);
          ctx.quadraticCurveTo(5, 4, 5, 14);
          ctx.lineTo(6.5, 16);
          ctx.lineTo(-6.5, 16);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "rgba(255,240,180,.6)";
          ctx.fillRect(-3, 6, 1.4, 7);
          ctx.fillStyle = "#5a3e10";
          ctx.beginPath();
          ctx.arc(Math.sin(t * 9 + 1) * 2 * sonne, 16.5, 1.4, 0, 7);
          ctx.fill();
          ctx.restore();
        };
        if (foot.on) portForeground.push({ y: GY + 1000, draw: haut });
        else haut();
      }
      // coque en construction à côté du chantier naval
      const n = constructionsPort(),
        P = placeCoque();
      if (n > 0 && P && P.x + ox > -120 && P.x + ox < W + 120 && P.y + oy > -120 && P.y + oy < H + 40)
        drawAtDepth(P.x, P.y, 60, () => {
          caleBois(ctx, P.x + ox, P.y + oy);
          chantier(ctx, P.x + ox, P.y + oy, etapeCoque());
        });
    }

    // touffe d'herbes hautes la plus proche de (x, y) à moins de d, sur l'île principale (2.6.262)
    // pied d'une herbe haute qui monterait devant une échoppe du port (le bateau-boutique…)
    function surEchoppe(x, y) {
      return MARKET.stalls.some((st) => Math.abs(x - st.x) < 90 && y > st.y - 70 && y < st.y + 70);
    }
    function herbeProche(x, y, d) {
      let b = null;
      for (const q of decorIle(HOME) || []) {
        if (q.k !== "herbes") continue;
        const e = Math.hypot(q.x - x, q.y - y);
        if (e < d && (!b || e < b.e)) b = { x: q.x, y: q.y, e };
      }
      return b;
    }
    return { decorBiomesPass, decorBloque, drawPortVivant, placeCoque, herbeProche };
  })();
});