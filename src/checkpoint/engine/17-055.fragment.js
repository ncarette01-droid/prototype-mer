
    const FOSSILS = [
      ["fos1", "Ammonite"],
      ["fos2", "Trilobite"],
      ["fos3", "Dent de mégalodon"],
      ["fos4", "Œuf de dragon"],
      ["fos5", "Crâne de serpent de mer"],
      ["fos6", "Nautile doré"],
    ];
    const PICKS = [
      { name: "Pioche de base", hit: 1, cost: 1 },
      { name: "Pioche de fer", hit: 1.5, cost: 1, price: { pi: 10, li: 2 } },
      { name: "Pioche d’acier", hit: 2, cost: 1, price: { pi: 25, li: 5, ru: 1 } },
    ];
    const mine = {
      on: false,
      floor: 0,
      deep: 0,
      php: 100,
      trip: {},
      fos: {},
      fosTitle: false,
      pick: 0,
      map: null,
      rocks: [],
      mons: [],
      shots: [],
      parts: [],
      ladder: null,
      up: null,
      T: 24,
      cols: 26,
      rows: 38,
      cache: null,
      hurtT: 0,
      fireT: 0,
      save: null,
      regenT: 0,
      msgT: 0,
      broke: 0,
    };
    const MT_TILE = 24;
    function mineZoneForFloor(f) {
      if (mine.cur && mine.cur !== "home") return MINES2[mine.cur].zone;
      return f <= 10 ? 0 : f <= 20 ? 1 : 2;
    }
    function mineRandom(seed) {
      let s = seed >>> 0 || 1;
      return () => {
        s ^= s << 13;
        s >>>= 0;
        s ^= s >>> 17;
        s ^= s << 5;
        s >>>= 0;
        return s / 4294967296;
      };
    }
    const FIRST_DUNGEONS = [
      {
        name: "Galerie de la lanterne",
        hint: "Suis les marques des mineurs.",
        creature: "lanternMoth",
        hall: 12,
        branch: 17,
        ore: [
          [15, 32, "stone", 1],
          [17, 24, "coal", 1],
          [9, 17, "iron", 1],
          [16, 29, "iron", 1],
          [11, 20, "coal", 1],
        ],
      },
      {
        name: "Rails de braise",
        hint: "Repère la braise au sol et dégage l’éboulement des rails.",
        creature: "coalMaw",
        hall: 11,
        branch: 17,
        rubble: true,
        ore: [
          [9, 30, "stone", 1],
          [17, 24, "coal", 2],
          [18, 23, "iron", 1],
          [15, 29, "iron", 1],
          [10, 16, "coal", 1],
        ],
      },
      {
        name: "Passerelles de mica",
        hint: "Traverse par une passerelle. Observe les rides dans l’eau.",
        creature: "micaDrowned",
        hall: 13,
        branch: 18,
        water: true,
        ore: [
          [9, 30, "coal", 1],
          [16, 21, "iron", 2],
          [19, 21, "gem", 1],
          [10, 26, "iron", 1],
          [16, 16, "coal", 2],
        ],
      },
      {
        name: "Poste de la Fileuse",
        hint: "Les fils vibrent avant le bond. La galerie latérale permet de passer.",
        creature: "quartzWeaver",
        hall: 14,
        branch: 8,
        ore: [
          [16, 30, "stone", 1],
          [8, 23, "iron", 2],
          [7, 24, "coal", 2],
          [10, 15, "gem", 1],
          [16, 23, "iron", 2],
          [15, 14, "coal", 1],
        ],
      },
      {
        name: "Salle du Bélier",
        hint: "Écarte-toi de sa charge et laisse-le heurter un pilier.",
        creature: "deepRam",
        hall: 13,
        branch: 18,
        guardian: true,
        ore: [
          [10, 28, "coal", 2],
          [18, 23, "iron", 3],
          [16, 11, "iron", 4],
          [17, 10, "gem", 2],
          [9, 24, "iron", 1],
          [12, 10, "coal", 2],
        ],
      },
    ];
    Object.assign(MINE_CREATURES, {
      lanternMoth: { name: "Phalène-lanterne", hp: 1, dmg: 0, sp: 0, fly: 1, r: 8, peaceful: true },
      coalMaw: { name: "Gueule de charbon", hp: 9, dmg: 7, sp: 29, r: 9, burrow: true },
      micaDrowned: { name: "Noyée de mica", hp: 11, dmg: 6, sp: 36, r: 9, ghost: 1 },
      quartzWeaver: {
        name: "Fileuse de quartz",
        hp: 12,
        dmg: 7,
        sp: 37,
        r: 9,
        beh: "leap",
        lsp: 115,
        ldur: 0.45,
        lcd: 3,
        lrg: 100,
      },
      deepRam: { name: "Bélier des profondeurs", hp: 24, dmg: 10, sp: 30, r: 13, beh: "charge" },
    });
    function firstDungeon(floor) {
      const D = FIRST_DUNGEONS[floor - 1],
        C = mine.cols,
        H = mine.rows;
      const g = Array.from({ length: H }, () => Array(C).fill(1)),
        path = [],
        rocks = [];
      const rect = (x1, y1, x2, y2) => {
        for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) g[y][x] = 0;
      };
      const point = (x, y) => ({ x: (x + 0.5) * MT_TILE, y: (y + 0.5) * MT_TILE });
      const ent = { x: 13, y: 35 },
        end = point(D.hall, 9);
      rect(10, 33, 16, 36);
      rect(D.hall - 1, 9, D.hall + 1, 34);
      rect(10, 31, 15, 34);
      rect(8, 26, 17, 31);
      rect(7, 19, 19, 25);
      rect(8, 13, 17, 18);
      rect(9, 8, 17, 12);
      for (let y = 35; y >= 9; y--) path.push([y >= 34 ? 13 : D.hall, y]);
      rect(Math.min(D.hall, D.branch), 22, Math.max(D.hall, D.branch), 24);
      const rock = (x, y, k, n, lad = false, sealed = false) => {
        g[y][x] = 0;
        const hp = { stone: 3, coal: 4, iron: 4, gem: 7 }[k];
        rocks.push({
          ...point(x, y),
          k,
          hp,
          max: hp,
          yield: n,
          seed: floor * 97 + x * 13 + y,
          shk: 0,
          lad,
          sealed,
        });
      };
      for (const [x, y, k, n] of D.ore) rock(x, y, k, n, false, !!D.guardian && y < 13);
      if (D.rubble) rock(D.hall, 9, "stone", 1, true);
      const pools = [],
        bridges = [];
      if (D.water) {
        for (let y = 20; y <= 24; y++) for (let x = 7; x <= 19; x++) g[y][x] = 0;
        for (const x of [10, 16]) bridges.push(x);
        for (const x of [8, 13, 18]) pools.push({ ...point(x, 22), ph: x });
      }
      const pillars = [];
      if (D.guardian) {
        for (const [x, y] of [
          [10, 22],
          [16, 22],
          [10, 17],
          [16, 17],
        ]) {
          g[y][x] = 1;
          pillars.push(point(x, y));
        }
      }
      const P = point(D.creature === "quartzWeaver" ? 12 : D.hall, D.creature === "lanternMoth" ? 30 : 22),
        M = MINE_CREATURES[D.creature];
      const monster = {
        ...P,
        k: D.creature,
        hp: M.hp,
        max: M.hp,
        dmg: M.dmg,
        a: 0,
        t: 0,
        flash: 0,
        cd: 0.5,
        awake: true,
        ph: 0,
        guardian: !!D.guardian,
        armorBroken: false,
      };
      const lamps = [
        [10, 31],
        [D.branch, 24],
        [10, 14],
        [14, 10],
      ].map(([x, y], i) => ({ ...point(x, y), ph: i }));
      const pockets = [D.water ? point(10, 25) : point(D.hall, 25)];
      // 2 à 3 créatures en plus de la créature du donjon (toujours après elle dans la liste)
      const mons = [monster],
        R = mineRandom(floor * 7919 + 3),
        ML = mineCreatureKindsForFloor(floor),
        extra = REGLAGES.mine.donjonCreaturesEnPlus[floor - 1] ?? 3,
        spots = [];
      for (let y = 8; y < H - 1; y++)
        for (let x = 1; x < C - 1; x++) {
          if (g[y][x]) continue;
          const p = point(x, y);
          if (
            Math.hypot(x - ent.x, y - ent.y) < 9 ||
            Math.hypot(p.x - monster.x, p.y - monster.y) < 4 * MT_TILE
          )
            continue;
          if (D.water && y >= 20 && y <= 24) continue;
          if (
            rocks.some((r) => Math.hypot(r.x - p.x, r.y - p.y) < 20) ||
            pillars.some((r) => Math.hypot(r.x - p.x, r.y - p.y) < 24)
          )
            continue;
          spots.push(p);
        }
      for (let i = 0; i < extra && spots.length; i++) {
        const P2 = spots.splice(Math.floor(R() * spots.length), 1)[0],
          k = ML[Math.floor(R() * ML.length)],
          M2 = MINE_CREATURES[k],
          sc = 1 + (floor - 1) * 0.06;
        mons.push({
          k,
          x: P2.x,
          y: P2.y,
          hp: Math.round(M2.hp * sc),
          max: Math.round(M2.hp * sc),
          dmg: Math.round(M2.dmg * sc),
          a: R() * 7,
          t: R() * 5,
          flash: 0,
          cd: 0.5,
          awake: true,
          ph: R() * 7,
        });
        for (let j = spots.length - 1; j >= 0; j--)
          if (Math.hypot(spots[j].x - P2.x, spots[j].y - P2.y) < 5 * MT_TILE) spots.splice(j, 1);
      }
      return {
        g,
        ent,
        rocks,
        mons,
        z: 0,
        pockets,
        path,
        lamps,
        mushrooms: [],
        dungeon: D,
        end,
        pools,
        bridges,
        pillars,
      };
    }
    // Donjons des étages 1 à 5 en pièces : 3 pièces avec biomes, et les éléments du donjon répartis dedans
    // (phalène qui guide, éboulement sur l'échelle, eau et passerelles, Fileuse, Bélier et ses piliers)
    function roomDungeon(floor) {
      const D = FIRST_DUNGEONS[floor - 1],
        base = generateMineFloor(floor, { pieces: 3 }),
        T = MT_TILE,
        C = mine.cols,
        { g, rooms, exits, ent } = base,
        R = mineRandom(floor * 7919 + 3),
        point = (x, y) => ({ x: (x + 0.5) * T, y: (y + 0.5) * T }),
        first = rooms[0],
        mid = rooms[1],
        last = rooms[rooms.length - 1];
      const reserve = new Set();
      for (const e of exits) {
        reserve.add(e.j * C + e.i);
        reserve.add(e.aj * C + e.ai);
      }
      reserve.add(ent.y * C + ent.x);
      const libres = (r, ok = () => true) => {
        const L = [];
        for (let y = r.y0; y <= r.y1; y++)
          for (let x = r.x0; x <= r.x1; x++)
            if (!g[y][x] && !reserve.has(y * C + x) && Math.hypot(x - ent.x, y - ent.y) > 2.5 && ok(x, y))
              L.push([x, y]);
        return L;
      };
      const proche = (r) => {
        let b = null;
        for (const [x, y] of libres(r)) {
          const d = Math.hypot(x - r.cx, y - r.cy);
          if (!b || d < b[2]) b = [x, y, d];
        }
        return b ? [b[0], b[1]] : [r.cx, r.cy];
      };
      // fin de l'étage (échelle) au milieu de la dernière pièce
      const fin = proche(last);
      reserve.add(fin[1] * C + fin[0]);
      const end = point(fin[0], fin[1]);
      // l'échelle visible remplace l'échelle cachée, sauf avec l'éboulement des rails (elle reste sous la pierre)
      let rocks = base.rocks.filter((r) => !(r.lad && !D.rubble));
      if (D.rubble && !rocks.some((r) => r.lad))
        rocks.push({ ...end, k: "stone", hp: 3, max: 3, seed: floor * 7, shk: 0, crab: false, lad: true });
      // eau et passerelles : une bande d'eau qui traverse la pièce du milieu
      let water = null;
      const bridges = [],
        pools = [];
      if (D.water) {
        water = { x0: mid.x0, x1: mid.x1, y0: mid.cy - 1, y1: mid.cy + 1 };
        for (let y = water.y0; y <= water.y1; y++) for (let x = water.x0; x <= water.x1; x++) g[y][x] = 0;
        bridges.push(mid.x0 + 2, mid.x1 - 2);
        rocks = rocks.filter((r) => {
          const x = Math.floor(r.x / T),
            y = Math.floor(r.y / T);
          return !(x >= water.x0 && x <= water.x1 && y >= water.y0 - 1 && y <= water.y1 + 1);
        });
        for (const u of [0.2, 0.5, 0.8])
          pools.push({ ...point(Math.round(water.x0 + (water.x1 - water.x0) * u), mid.cy), ph: u * 9 });
        const autre = rooms.find((r) => r !== mid && r.theme === "inondee");
        if (autre) autre.theme = mid.theme;
        mid.theme = "inondee";
      }
      // piliers du Bélier dans la dernière pièce
      const pillars = [];
      if (D.guardian)
        for (const [dx, dy] of [
          [-2, -2],
          [2, -2],
          [-2, 2],
          [2, 2],
        ]) {
          const x = last.cx + dx,
            y = last.cy + dy;
          if (reserve.has(y * C + x) || (x === fin[0] && y === fin[1])) continue;
          g[y][x] = 1;
          rocks = rocks.filter((r) => Math.floor(r.x / T) !== x || Math.floor(r.y / T) !== y);
          pillars.push(point(x, y));
        }
      // minerais du donjon (mêmes sortes et quantités) ; ceux du fond vont dans la dernière pièce
      const pris = new Set(rocks.map((r) => Math.floor(r.y / T) * C + Math.floor(r.x / T)));
      for (const [ox, oy, k, n] of D.ore) {
        const fond = oy < 13,
          L = libres(
            fond ? last : rooms[1 + Math.floor(R() * (rooms.length - 1))],
            (x, y) => !pris.has(y * C + x) && !eauT(x, y),
          );
        if (!L.length) continue;
        const [x, y] = L[Math.floor(R() * L.length)];
        pris.add(y * C + x);
        const hp = { stone: 3, coal: 4, iron: 4, gem: 7 }[k];
        rocks.push({
          ...point(x, y),
          k,
          hp,
          max: hp,
          yield: n,
          seed: floor * 97 + ox * 13 + oy,
          shk: 0,
          crab: false,
          sealed: !!D.guardian && fond,
        });
      }
      function eauT(x, y) {
        return !!water && x >= water.x0 && x <= water.x1 && y >= water.y0 && y <= water.y1;
      }
      // créature du donjon
      const M = MINE_CREATURES[D.creature],
        home =
          D.creature === "lanternMoth"
            ? point(ent.x, ent.y - 2)
            : D.water
              ? point(mid.cx, mid.cy)
              : point(last.cx, last.cy + (D.guardian ? 0 : 1));
      const monster = {
        ...home,
        k: D.creature,
        hp: M.hp,
        max: M.hp,
        dmg: M.dmg,
        a: 0,
        t: 0,
        flash: 0,
        cd: 0.5,
        awake: true,
        ph: 0,
        guardian: !!D.guardian,
        armorBroken: false,
      };
      // 2 à 3 créatures en plus (celles de l'étage, loin de l'entrée)
      // (2.6.258 : plus de phalène-lanterne qui éclaire et suit)
      const extra = REGLAGES.mine.donjonCreaturesEnPlus[floor - 1] ?? 3,
        mons = [
          ...(D.creature === "lanternMoth" ? [] : [monster]),
          ...base.mons
            .filter(
              (m) =>
                Math.hypot(m.x / T - ent.x, m.y / T - ent.y) > 6 &&
                !eauT(Math.floor(m.x / T), Math.floor(m.y / T)),
            )
            .slice(0, extra),
        ];
      return {
        ...base,
        g,
        rocks,
        mons,
        dungeon: D,
        end,
        pools,
        bridges,
        pillars,
        water,
        weaverHome: D.creature === "quartzWeaver" ? { x: last.cx + 0.5, y: last.cy + 0.5 } : null,
      };
    }
    // Five room silhouettes with a broad, uninterrupted central route.
    // Width and offset curves define the actual walkable space, independently of paint.
    function merRoomShape(type,u,v){
      const a=Math.abs(v),t=Math.max(0,1-a*a);
      let half,mid=0;
      switch(type){
        case "wild":half=.67+.30*t+.08*Math.sin(v*4.8);mid=.12*Math.sin(v*3.1);break;
        case "crystal":half=.52+.44*(1-a)+.10*Math.cos(v*5.7);mid=-.08*v;break;
        case "forgotten":half=.79+.08*Math.cos(v*3.1);mid=.04;break;
        case "water":half=.60+.27*t+.12*Math.sin(v*3.3);mid=.18*Math.sin(v*2.7);break;
        case "relic":half=.61+.28*Math.pow(Math.sin((v+1)*Math.PI*.5),.7)+.09*Math.cos(v*6.28);mid=0;break;
        default:half=.78;
      }
      return Math.abs(u-mid)<=Math.max(.43,half)&&Math.abs(v)<=.99;
    }
    function merApplyRoomShape(g,r,type){
      const cx=(r.x0+r.x1)/2,cy=(r.y0+r.y1)/2,hx=(r.x1-r.x0+1)/2,hy=(r.y1-r.y0+1)/2;
      for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++)g[y][x]=merRoomShape(type,(x-cx)/hx,(y-cy)/hy)?0:1;
      r.cx=Math.round(cx);r.cy=Math.round(cy);r.artType=type;
      for(let y=r.y0+1;y<r.y1;y++)for(let x=r.cx-1;x<=r.cx+1;x++)g[y][x]=0;
    }
    if(new URLSearchParams(location.search).get("test")==="1")window.__merRoomShapeSignatures=()=>["wild","crystal","forgotten","water","relic"].map(type=>{const r={x0:1,x1:8,y0:1,y1:12},g=Array.from({length:14},()=>Array(10).fill(1));merApplyRoomShape(g,r,type);return g.map(row=>row.join("")).join("/");});
    function merSealRoomExterior(g,rooms){
      for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;x++){
        if(!rooms.some(r=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1))g[y][x]=1;
      }
    }
    function generateMineFloor(floor, opts = {}) {
 if(isMainMine() && floor===1) opts={...opts,pieces:3};
      // 2.6.257 : les donjons des étages 1 à 5 sont eux aussi faits de pièces (avec leurs éléments propres)
      if (isMainMine() && FIRST_DUNGEONS[floor - 1] && !opts.pieces) return roomDungeon(floor);
      const F0 = floor;
      floor = mineDifficultyFloor(floor);
      const R = mineRandom(floor * 7919 + (mine.seedRun || 1) * 104729),
        C = mine.cols,
        Rw = mine.rows,
        g = [];
      for (let y = 0; y < Rw; y++) {
        g.push([]);
        for (let x = 0; x < C; x++) g[y].push(1);
      }
      // L'étage est fait de 2 à 4 pièces fermées (grille 2×2), reliées par des passages.
      // 2.6.253 : pièces de 8 × 12 cases, qui tiennent entières à l'écran (la caméra reste calée sur la pièce) ;
      // les pièces voisines sont assez loin pour rester hors de l'écran
      const SLOT = [
        { x0: 1, y0: 23, x1: 8, y1: 34 },
        { x0: 12, y0: 23, x1: 19, y1: 34 },
        { x0: 1, y0: 5, x1: 8, y1: 16 },
        { x0: 12, y0: 5, x1: 19, y1: 16 },
      ];
      const nR = (() => {
          const G = REGLAGES.mine,
            mx = F0 % REGLAGES.salleSecrete.tousLes === 2 ? Math.min(3, G.piecesMax) : G.piecesMax;
          if (mine.cur === "crypte") return 3; // (crypte : tombeaux, ossuaire, chapelle)
          return opts.pieces || G.piecesMin + Math.floor(R() * (mx - G.piecesMin + 1));
        })(),
        start = R() < 0.5 ? 0 : 1;
      // ordre des pièces : voisines dans la grille (bas → côté → haut …)
      const nb = { 0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2] },
        order = [start];
      while (order.length < nR) {
        const last = order[order.length - 1],
          cand = nb[last].filter((q) => !order.includes(q));
        const nx = cand.length
          ? cand[Math.floor(R() * cand.length)]
          : [0, 1, 2, 3].find((q) => !order.includes(q) && order.some((o) => nb[o].includes(q)));
        order.push(nx);
      }
      const rooms = order.map((i) => ({ ...SLOT[i], slot: i }));
      const composed=!!window.__merLiveArtPreview&&isMainMine();
      if(composed&&F0!==1)mineThemesEtage(rooms,floor);
      for (const r of rooms) {
        // Pièce irrégulière façon grotte — bords grignotés, coins arrondis, puis lissage
        const ins = [(R() * 2) | 0, (R() * 2) | 0, (R() * 2) | 0, (R() * 2) | 0],
          X0 = r.x0 + ins[0],
          X1 = r.x1 - ins[1],
          Y0 = r.y0 + ins[2],
          Y1 = r.y1 - ins[3],
          cx = (X0 + X1) / 2,
          cy = (Y0 + Y1) / 2,
          hx = (X1 - X0) / 2 + 0.5,
          hy = (Y1 - Y0) / 2 + 0.5;
        for (let y = r.y0; y <= r.y1; y++)
          for (let x = r.x0; x <= r.x1; x++) {
            const ex = Math.abs(x - cx) / hx,
              ey = Math.abs(y - cy) / hy,
              d = Math.pow(Math.pow(ex, 4) + Math.pow(ey, 4), 0.25);
            g[y][x] = d > 1.02 ? 1 : d > 0.82 ? (R() < (d - 0.82) * 2.6 ? 1 : 0) : R() < 0.03 ? 1 : 0;
          }
        for (let it = 0; it < 2; it++) {
          const n = g.map((q) => q.slice());
          for (let y = r.y0; y <= r.y1; y++)
            for (let x = r.x0; x <= r.x1; x++) {
              let k = 0;
              for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) k += g[y + j][x + i];
              n[y][x] = k >= 5 ? 1 : k <= 2 ? 0 : g[y][x];
            }
          for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) g[y][x] = n[y][x];
        }
        r.cx = Math.round(cx);
        r.cy = Math.round(cy);
        // quelques piliers de roche à l'intérieur
        for (let k = 0; k < 2 + Math.floor(R() * 3); k++) {
          const px = r.x0 + 3 + Math.floor(R() * (r.x1 - r.x0 - 5)),
            py = r.y0 + 3 + Math.floor(R() * (r.y1 - r.y0 - 5));
          g[py][px] = 1;
          if (R() < 0.6) g[py][px + (R() < 0.5 ? 1 : -1)] = 1;
          if (R() < 0.4) g[py + 1][px] = 1;
        }
      }
      if(composed)rooms.forEach((r,i)=>merApplyRoomShape(g,r,F0===1?["forgotten","relic","wild","water"][i]:merRoomArtType(r.theme,floor,r.slot)));
      const carve = (cx, cy, r) => {
        for (let j = -r; j <= r; j++)
          for (let i = -r; i <= r; i++) {
            const X = cx + i,
              Y = cy + j;
            if (X > 0 && Y > 0 && X < C - 1 && Y < Rw - 1) g[Y][X] = 0;
          }
      };
      // 2.6.255 : pas de couloir entre les pièces. Chaque pièce a des ouvertures sombres dans son mur ; en y
      // entrant, l'écran glisse vers la pièce voisine (façon Zelda). « exits » : ouverture (i, j) dans la pièce a,
      // arrivée (ai, aj) juste à l'intérieur de la pièce b, sens du glissement (dx, dy)
      const link = (ax, ay, bx, by) => {
        let x = Math.round(ax),
          y = Math.round(ay);
        let n = 0;
        while ((x !== bx || y !== by) && n++ < 200) {
          if (Math.abs(bx - x) > Math.abs(by - y) || (R() < 0.3 && x !== bx)) x += Math.sign(bx - x);
          else y += Math.sign(by - y);
          g[y][x] = 0;
          if (R() < 0.5) g[y][Math.min(C - 2, x + 1)] = 0;
        }
      };
      const doors = [],
        exits = [];
      for (let i = 1; i < rooms.length; i++) {
        const A = rooms[i - 1],
          B = rooms[i];
        let oa, ob, dx, dy;
        if (A.y0 === B.y0) {
          // voisines à gauche / à droite : ouvertures dans les murs qui se font face, à la même hauteur
          const y = A.y0 + 3 + Math.floor(R() * (A.y1 - A.y0 - 6)),
            ad = B.x0 > A.x0 ? 1 : -1;
          oa = [ad > 0 ? A.x1 : A.x0, y];
          ob = [ad > 0 ? B.x0 : B.x1, y];
          dx = ad;
          dy = 0;
        } else {
          // voisines en haut / en bas
          const x = A.x0 + 3 + Math.floor(R() * (A.x1 - A.x0 - 6)),
            ad = B.y0 > A.y0 ? 1 : -1;
          oa = [x, ad > 0 ? A.y1 : A.y0];
          ob = [x, ad > 0 ? B.y0 : B.y1];
          dx = 0;
          dy = ad;
        }
        for (const [o, r] of [
          [oa, A],
          [ob, B],
        ]) {
          g[o[1]][o[0]] = 0;
          link(o[0], o[1], r.cx, r.cy);
          if(composed){let x=o[0],y=o[1];while(x!==r.cx||y!==r.cy){for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const a=x+k,b=y+j;if(a>=r.x0&&a<=r.x1&&b>=r.y0&&b<=r.y1)g[b][a]=0;}if(x!==r.cx)x+=Math.sign(r.cx-x);else y+=Math.sign(r.cy-y);}}
        }
        // The live main mine is a graph of independent rooms, not a tunnel network.
        // Old mines keep their legacy corridors; main-mine exits link only by metadata.
        if(!composed)for(let x=oa[0],y=oa[1],n=0;n<200;n++){
          carve(x,y,1);
          if(x===ob[0]&&y===ob[1])break;
          x+=Math.sign(ob[0]-x);y+=Math.sign(ob[1]-y);
        }
        exits.push(
          { i: oa[0], j: oa[1], ai: ob[0] + dx, aj: ob[1] + dy, from: i - 1, to: i, dx, dy },
          { i: ob[0], j: ob[1], ai: oa[0] - dx, aj: oa[1] - dy, from: i, to: i - 1, dx: -dx, dy: -dy },
        );
        // les cases d'arrivée, juste à l'intérieur de chaque pièce, restent libres
        g[ob[1] + dy][ob[0] + dx] = 0;
        g[oa[1] - dy][oa[0] - dx] = 0;
        if(!composed)doors.push({ x: (oa[0] + ob[0]) / 2 + 0.5, y: (oa[1] + ob[1]) / 2 + 0.5 });
      }
      const r0 = rooms[0];
      let ent = { x: r0.cx, y: r0.y1 - 2 };
      for (let yy = r0.y1 - 1; yy > r0.cy; yy--) {
        if (g[yy][r0.cx] === 0 || yy === r0.cy + 1) {
          ent = { x: r0.cx, y: Math.min(yy, r0.y1 - 2) };
          break;
        }
      }
      if(composed){
        ent={x:r0.cx,y:r0.y1-1};
        for(let y=r0.cy;y<=ent.y;y++)for(let x=ent.x-1;x<=ent.x+1;x++)g[y][x]=0;
      }
      carve(ent.x, ent.y, 1);
      link(ent.x, ent.y, r0.cx, r0.cy);
      // Seal stray cells from link/carve; no floor exists outside any room.
      if(composed)merSealRoomExterior(g,rooms);
      // composante connexe depuis l'entrée
      {
        const seen = g.map((r) => r.map(() => 0)),
          Q = [[ent.x, ent.y]];
        seen[ent.y][ent.x] = 1;
        // (chaque pièce est une zone à part, reliée aux autres par ses ouvertures)
        for (const e of exits)
          if (!g[e.j][e.i] && !seen[e.j][e.i]) {
            seen[e.j][e.i] = 1;
            Q.push([e.i, e.j]);
          }
        while (Q.length) {
          const [a, b] = Q.pop();
          for (const [i, j] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const X = a + i,
              Y = b + j;
            if (!g[Y][X] && !seen[Y][X]) {
              seen[Y][X] = 1;
              Q.push([X, Y]);
            }
          }
        }
        for (let yy = 0; yy < Rw; yy++)
          for (let xx = 0; xx < C; xx++) if (!g[yy][xx] && !seen[yy][xx]) g[yy][xx] = 1;
      }
      // chemin principal : de l'entrée au centre de la dernière pièce (sert aux rails et repères)
      const rl = rooms[rooms.length - 1],
        goal = [Math.floor((rl.x0 + rl.x1) / 2), Math.floor((rl.y0 + rl.y1) / 2)];
      let gx = goal[0],
        gy = goal[1];
      {
        let best = null;
        for (let yy = rl.y0; yy <= rl.y1; yy++)
          for (let xx = rl.x0; xx <= rl.x1; xx++)
            if (!g[yy][xx]) {
              const d = Math.hypot(xx - goal[0], yy - goal[1]);
              if (!best || d < best[2]) best = [xx, yy, d];
            }
        if (best) {
          gx = best[0];
          gy = best[1];
        }
      }
      const path = [];
      {
        const prev = new Int32Array(C * Rw).fill(-1),
          s0 = ent.y * C + ent.x,
          Q = [s0];
        prev[s0] = s0;
        while (Q.length) {
          const k = Q.shift(),
            i = k % C,
            j = (k / C) | 0;
          if (i === gx && j === gy) break;
          for (const [di, dj] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const ni = i + di,
              nj = j + dj,
              nk = nj * C + ni;
            if (g[nj]?.[ni] !== 0 || prev[nk] >= 0) continue;
            prev[nk] = k;
            Q.push(nk);
          }
          for (const e of exits)
            if (e.i === i && e.j === j) {
              const nk = e.aj * C + e.ai;
              if (prev[nk] < 0) {
                prev[nk] = k;
                Q.push(nk);
              }
            }
        }
        let k = gy * C + gx;
        if (prev[k] >= 0) {
          while (k !== s0) {
            path.push([k % C, (k / C) | 0]);
            k = prev[k];
          }
          path.push([ent.x, ent.y]);
          path.reverse();
        } else path.push([ent.x, ent.y]);
      }
      const roomScale = 0.5 + (0.5 * rooms.length) / 4;
      const z = mineZoneForFloor(floor),
        open = [];
      for (let yy = 1; yy < Rw - 1; yy++)
        for (let xx = 1; xx < C - 1; xx++)
          if (!g[yy][xx] && Math.hypot(xx - ent.x, yy - ent.y) > 3 && (!composed||rooms.some(r=>xx>=r.x0&&xx<=r.x1&&yy>=r.y0&&yy<=r.y1))) open.push([xx, yy]);
      // Minerais plus rares, plus durs, et selon l'étage (gemmes à partir de l'étage 3, cachées dans des filons)
      const pG = floor >= 3 ? 0.006 + floor * 0.0012 : 0,
        pI = floor >= 2 ? 0.052 + floor * 0.003 : 0,
        pC = 0.087,
        RHP = { stone: 3, coal: 4, iron: 6, gem: 9 };
      const rocks = [];
      const libreSortie = new Set();
      for (const e of exits) {
        libreSortie.add(e.j * C + e.i);
        libreSortie.add(e.aj * C + e.ai);
      }
      for (const [xx, yy] of open) {
        if (R() > (isMainMine() ? 0.19 : 0.26)) continue;
        if (libreSortie.has(yy * C + xx)) continue; // ouvertures et arrivées toujours dégagées
        const r = R(),
          k = r < pG ? "gem" : r < pG + pI ? "iron" : r < pG + pI + pC ? "coal" : "stone";
        rocks.push({
          x: (xx + 0.5) * MT_TILE + (R() - 0.5) * 6,
          y: (yy + 0.5) * MT_TILE + (R() - 0.5) * 6,
          k,
          hp: RHP[k],
          max: RHP[k],
          seed: Math.floor(R() * 1e6),
          shk: 0,
          crab: false,
        });
      }
      if (F0 < mineMaxFloor()) {
        const inLast = (q) =>
          q.x / MT_TILE >= rl.x0 &&
          q.x / MT_TILE <= rl.x1 + 1 &&
          q.y / MT_TILE >= rl.y0 &&
          q.y / MT_TILE <= rl.y1 + 1;
        const far = rocks.filter((q) => q.k === "stone" && inLast(q)).length
          ? rocks.filter((q) => q.k === "stone" && inLast(q))
          : rocks.filter(
              (q) => q.k === "stone" && Math.hypot(q.x / MT_TILE - ent.x, q.y / MT_TILE - ent.y) > 10,
            );
        const pool = far.length ? far : rocks.filter((q) => q.k === "stone");
        if (pool.length) pool[Math.floor(R() * pool.length)].lad = true;
      }
      const lamps = [];
      for (let tries = 0; tries < 400 && lamps.length < 9; tries++) {
        const xx = 1 + Math.floor(R() * (C - 2)),
          yy = 1 + Math.floor(R() * (Rw - 3));
        if (!g[yy][xx] || g[yy + 1][xx]) continue;
        const lx = (xx + 0.5) * MT_TILE,
          ly = (yy + 1) * MT_TILE - 5;
        if (lamps.some((q) => Math.hypot(q.x - lx, q.y - ly) < MT_TILE * 5)) continue;
        lamps.push({ x: lx, y: ly, ph: R() * 7 });
      }
      // Deux fois plus de créatures, regroupées en nids (une espèce dominante par nid)
      const mons = [],
        nm = Math.round(
          REGLAGES.mine.creaturesMultiplicateur *
            (REGLAGES.mine.creaturesBase + Math.floor(floor / REGLAGES.mine.creaturesTousLes)) *
            roomScale,
        ),
        Z = MINE_ZONES[z],
        ML = mineCreatureKindsForFloor(floor),
        nests = [],
        far = open.filter(([x, y]) => Math.hypot(x - ent.x, y - ent.y) >= 10.5);
      for (let q = 0; q < Math.ceil(nm / 3) && far.length; q++)
        for (let tr = 0; tr < 30; tr++) {
          const c = far[Math.floor(R() * far.length)];
          if (nests.every((n) => Math.hypot(n.x - c[0], n.y - c[1]) > 7)) {
            nests.push({
              x: c[0],
              y: c[1],
              k: ML[Math.floor(R() * ML.length)],
              tiles: open.filter(([x, y]) => Math.hypot(x - c[0], y - c[1]) < 2.6),
            });
            break;
          }
        }
      for (let i = 0; i < nm && open.length; i++) {
        const N = nests[i % Math.max(1, nests.length)],
          src = N && N.tiles.length ? N.tiles : open,
          [xx, yy] = src[Math.floor(R() * src.length)];
        if (Math.hypot(xx - ent.x, yy - ent.y) < 8) continue;
        const k = N && R() < 0.7 ? N.k : ML[Math.floor(R() * ML.length)],
          D = MINE_CREATURES[k],
          sc =
            mine.cur && mine.cur !== "home"
              ? 1 + (floor - 1) * 0.05
              : 1 + (floor - 1 - z * 10) * 0.06 + z * 0.3;
        if (D.hide) {
          const rk = rocks.find(
            (q) => Math.hypot(q.x - (xx + 0.5) * MT_TILE, q.y - (yy + 0.5) * MT_TILE) < 30,
          );
          if (rk) {
            rk.crab = k; // (la sorte de créature cachée dans le rocher)
            continue;
          }
        }
        mons.push({
          k,
          x: (xx + 0.5) * MT_TILE,
          y: (yy + 0.5) * MT_TILE,
          hp: Math.round(D.hp * sc),
          max: Math.round(D.hp * sc),
          dmg: Math.round(D.dmg * sc),
          a: R() * 7,
          t: R() * 5,
          flash: 0,
          cd: 0,
          awake: !D.hide,
          ph: R() * 7,
        });
      }
      const pickAir = ([x, y]) => ({ x: (x + 0.5) * MT_TILE, y: (y + 0.5) * MT_TILE });
      const pocket = path
        .slice(Math.floor(path.length * 0.25), Math.floor(path.length * 0.68))
        .map(pickAir)
        .find((p) => !rocks.some((r) => Math.hypot(r.x - p.x, r.y - p.y) < 27)) || {
        x: (ent.x - 1.5) * MT_TILE,
        y: (ent.y - 0.5) * MT_TILE,
      };
      const pockets = [pocket];
      if ((isMainMine() && F0!==1) || mine.cur === "crypte") mineThemesEtage(rooms, floor);
      return { g, ent, rocks, mons, z, pockets, path, lamps, mushrooms: [], rooms, doors, exits };
    }
    function placeMineMushrooms() {
      const { g, ent, mushrooms, z } = mine.map;
      if (![0, 1, 3, 6].includes(z)) return;
      const candidates = [];
      for (let y = 1; y < mine.rows - 1; y++)
        for (let x = 1; x < mine.cols - 1; x++) {
          if (g[y][x] || !(g[y - 1][x] || g[y][x - 1] || g[y][x + 1])) continue;
          const distance = Math.hypot(x - ent.x, y - ent.y),
            px = (x + 0.5) * MT_TILE,
            py = (y + 0.5) * MT_TILE;
          if (distance < 1.8 || distance > 9 || isMineBlocked(px, py, 7)) continue;
          candidates.push({ x: px, y: py, distance, ph: hash(x, y) * 7 });
        }
      candidates.sort((a, b) => a.distance - b.distance);
      for (const p of candidates) {
        if (mushrooms.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 45)) continue;
        mushrooms.push(p);
        if (mushrooms.length === (z === 3 ? 8 : 3)) break;
      }
    }
    function drawMineMushrooms(c, p, wild=!!window.__merLiveArtPreview&&isMainMine()) {
      for (const [dx, dy, size] of [
        [-5, 1, 1],
        [2, 0, 1.4],
        [6, 3, 0.75],
      ]) {
        const x = p.x + dx,
          y = p.y + dy;
        iconOval(c, x, y, 3.5 * size, 1.4 * size, "#2b2926");
        if(wild){
          c.save();try{
            c.translate(x,y);c.scale(size,size);
            const stem=c.createLinearGradient(-.8,0,.8,0);stem.addColorStop(0,"#a69b80");stem.addColorStop(.55,"#e1d7b3");stem.addColorStop(1,"#8c8d75");
            c.fillStyle=stem;c.beginPath();c.moveTo(-.7,0);c.quadraticCurveTo(-.4,-2,-.6,-4);c.lineTo(.65,-4);c.quadraticCurveTo(.4,-2,.75,0);c.fill();
            const cap=c.createLinearGradient(-1,-6,1,-3.6);cap.addColorStop(0,"#d1d6ac");cap.addColorStop(.55,"#8ca88c");cap.addColorStop(1,"#4f7568");
            c.fillStyle=cap;c.beginPath();c.moveTo(-3.5,-4);c.bezierCurveTo(-3.3,-6.8,2.4,-7.3,3.5,-4);c.quadraticCurveTo(0,-3.35,-3.5,-4);c.fill();
            c.fillStyle="rgba(241,234,198,.72)";for(const [a,b,k] of [[-1.6,-5.3,.45],[.8,-5.9,.4],[2.1,-4.8,.26]]){c.beginPath();c.ellipse(a,b,k,k*.62,-.3,0,Math.PI*2);c.fill();}
            c.strokeStyle="#c7c7a6";c.lineWidth=.35;for(const dx of [-2,-1,1,2]){c.beginPath();c.moveTo(0,-3.7);c.lineTo(dx,-4);c.stroke();}
          }finally{c.restore();}
          continue;
        }
        c.fillStyle = "#d9c8a2";
        c.fillRect(x - 0.6 * size, y - 4 * size, 1.2 * size, 4 * size);
        c.fillStyle = "#b9c6a2";
        c.beginPath();
        c.ellipse(x, y - 4 * size, 3.5 * size, 2.1 * size, 0, Math.PI, 0);
        c.fill();
        c.fillStyle = "#f1e8c6";
        c.fillRect(x - size, y - 5.3 * size, size, size * 0.7);
      }
    }
    function mineCreatureKindsForFloor(f) {
      if (mine.cur && mine.cur !== "home") return MINE_ZONES[MINES2[mine.cur].zone].mons;
      // (2.6.258 : bestiaire sombre)
      return f <= 3
        ? ["mineur", "rampant"]
        : f <= 7
          ? ["mineur", "rampant", "craqueleur", "squelette"]
          : f <= 10
            ? ["rampant", "craqueleur", "craqueleur", "mineur", "squelette"]
            : f <= 20
              ? ["crabeOs", "anguilleSp", "tisseuse", "noye", "squelette"]
              : ["craqMagma", "charognard", "forgeron"];
    }
    // ===== AUTRES MINES — une par mer, 10 étages et un gardien au fond =====
    MINE_ZONES.push(
      {
        name: "Champignonnière",
        floor: ["#3a3428", "#4a4232"],
        wall: ["#1e1a22", "#3a2e40", "#6a5a7a"],
        rock: ["#7a6a5a", "#9a8a7a", "#5a4a3e"],
        gem: "r:spore",
        gemC: ["#7af0b8", "#e0fff0"],
        light: "200,255,220",
        mons: ["rongeur", "carapace", "phalene"], // (2.6.287 ; avant : shroom, snail, bat)
      },
      {
        name: "Grotte de cristal",
        floor: ["#2a3446", "#34405a"],
        wall: ["#141c2c", "#26324a", "#5a7aa8"],
        rock: ["#8a9ab0", "#aabace", "#6a7a90"],
        gem: "r:cristal",
        gemC: ["#8ae0ff", "#e0f8ff"],
        light: "170,220,255",
        mons: ["eclat", "mante", "geode"], // (2.6.288 ; avant : cbat, spider, golem)
      },
      {
        name: "Galeries de lave",
        floor: ["#3a1a12", "#4a2016"],
        wall: ["#140806", "#2e100a", "#6a2a14"],
        rock: ["#4a3a36", "#6a5a54", "#2e2422"],
        gem: "r:rubis",
        gemC: ["#e03a4a", "#ffb0b8"],
        light: "255,120,60",
        mons: ["loupObsidienne", "follet", "golemScories"], // (2.6.289 ; avant : salam, firebat, beetle)
      },
      {
        name: "Ruines englouties",
        floor: ["#3a4440", "#46524c"],
        wall: ["#1a2220", "#2e3a36", "#7a8a80"],
        rock: ["#8a8a7a", "#aaa898", "#6a6a5c"],
        gem: "r:relique",
        gemC: ["#e8c860", "#fff0b0"],
        light: "200,240,220",
        mons: ["pretre", "chienMer", "soldatCorail"], // (2.6.290 ; avant : ghost, eel, crab)
      },
      {
        name: "Crypte maudite",
        floor: ["#34363e", "#40424a"],
        wall: ["#121318", "#24262e", "#6a6c78"],
        rock: ["#7c7e88", "#9a9ca6", "#5a5c66"],
        gem: "r:relique",
        gemC: ["#b8c8e8", "#f0f4ff"],
        light: "170,220,200",
        mons: ["squelette", "squelette", "rampant"],
      },
    );
    Object.assign(MINE_CREATURES, {
      shroom: {
        name: "Champignon sauteur",
        hp: 6,
        dmg: 8,
        sp: 34,
        r: 8,
        beh: "leap",
        lsp: 150,
        ldur: 0.35,
        lcd: 1.8,
        lrg: 110,
      },
      snail: { name: "Limace géante", hp: 12, dmg: 10, sp: 16, r: 9 },
      // 2.6.287 : bestiaire sombre de la Champignonnière (mêmes forces et comportements que les anciens)
      rongeur: {
        name: "Rongeur de spores",
        hp: 6,
        dmg: 8,
        sp: 34,
        r: 8,
        beh: "leap",
        lsp: 150,
        ldur: 0.35,
        lcd: 1.8,
        lrg: 110,
      },
      carapace: { name: "Carapace moussue", hp: 12, dmg: 10, sp: 16, r: 9 },
      phalene: { name: "Phalène des spores", hp: 3, dmg: 6, sp: 70, fly: 1, r: 7 },
      // 2.6.288 : bestiaire sombre de la Grotte de cristal (mêmes forces et comportements que les anciens)
      eclat: { name: "Éclat volant", hp: 7, dmg: 9, sp: 85, fly: 1, r: 7, beh: "swoop" },
      mante: {
        name: "Mante de quartz",
        hp: 6,
        dmg: 8,
        sp: 80,
        r: 8,
        beh: "leap",
        lsp: 260,
        ldur: 0.28,
        lcd: 1.6,
        lrg: 120,
      },
      geode: { name: "Gardien géode", hp: 16, dmg: 12, sp: 22, r: 10, beh: "charge" },
      // 2.6.289 : bestiaire sombre des Galeries de lave (mêmes forces et comportements que les anciens)
      loupObsidienne: { name: "Loup d'obsidienne", hp: 12, dmg: 13, sp: 40, r: 9, beh: "charge" },
      follet: { name: "Feu follet de cendre", hp: 6, dmg: 10, sp: 90, fly: 1, r: 7, beh: "swoop" },
      golemScories: { name: "Golem de scories", hp: 12, dmg: 12, sp: 30, r: 10, beh: "charge" },
      // 2.6.290 : bestiaire sombre des Ruines englouties (mêmes forces et comportements que les anciens)
      pretre: { name: "Prêtre englouti", hp: 10, dmg: 12, sp: 55, fly: 1, r: 8, beh: "swoop", ghost: 1 },
      chienMer: {
        name: "Chien de mer noyé",
        hp: 6,
        dmg: 8,
        sp: 85,
        r: 8,
        beh: "leap",
        lsp: 230,
        ldur: 0.45,
        lcd: 2.6,
        lrg: 150,
      },
      soldatCorail: { name: "Soldat corallien", hp: 8, dmg: 10, sp: 40, r: 9, hide: 1 },
      cbat: { name: "Chauve-souris de cristal", hp: 7, dmg: 9, sp: 85, fly: 1, r: 7, beh: "swoop" },
      golem: {
        name: "Petit golem de cristal",
        hp: 16,
        dmg: 12,
        sp: 22,
        r: 10,
        beh: "charge",
        col: ["#6a9ac8", "#bfe8ff"],
      },
      salam: { name: "Salamandre de lave", hp: 12, dmg: 13, sp: 40, r: 9, beh: "charge" },
      ghost: { name: "Spectre noyé", hp: 10, dmg: 12, sp: 55, fly: 1, r: 8, beh: "swoop", ghost: 1 },
      sporeking: {
        name: "Roi des spores",
        hp: 140,
        dmg: 16,
        sp: 30,
        r: 20,
        beh: "leap",
        lsp: 190,
        ldur: 0.45,
        lcd: 2.4,
        lrg: 200,
        as: "shroom",
        big: 2.6,
        boss: 1,
        minion: "rongeur",
      },
      cgolem: {
        name: "Colosse de cristal",
        hp: 200,
        dmg: 20,
        sp: 26,
        r: 22,
        beh: "charge",
        as: "golem",
        big: 2.3,
        boss: 1,
        minion: "eclat",
        col: ["#6a9ac8", "#bfe8ff"],
      },
      magmaw: {
        name: "Cœur du volcan",
        hp: 260,
        dmg: 24,
        sp: 34,
        r: 22,
        beh: "charge",
        as: "salam",
        big: 2.6,
        boss: 1,
        minion: "follet",
      },
      roiSquelette: {
        name: "Roi squelette",
        hp: 220,
        dmg: 18,
        sp: 30,
        r: 16,
        beh: "charge",
        boss: 1,
        minion: "squelette",
      },
      stoneguard: {
        name: "Gardien de pierre",
        hp: 360,
        dmg: 28,
        sp: 24,
        r: 24,
        beh: "charge",
        as: "golem",
        big: 2.8,
        boss: 1,
        minion: "pretre",
        col: ["#7a7a6a", "#c8c4a8"],
      },
    });
    const MINES2 = {
      champi: { name: "Champignonnière", b: 1, zone: 3, base: 5, boss: "sporeking", give: "cristal" },
      cristal: {
        name: "Grotte de cristal",
        b: 2,
        zone: 4,
        base: 11,
        boss: "cgolem",
        give: "lave",
        key: "cristal",
      },
      lave: {
        name: "Galeries de lave",
        b: 3,
        zone: 5,
        base: 17,
        boss: "magmaw",
        give: "ruines",
        key: "lave",
      },
      ruines: { name: "Ruines englouties", b: 6, zone: 6, base: 23, boss: "stoneguard", key: "ruines" },
      // 2.6.266 : la crypte de l'île maudite (un seul étage de 3 pièces, le Roi squelette au fond)
      crypte: { name: "Crypte maudite", b: 1, zone: 7, base: 9, boss: "roiSquelette", crypte: true },
    };
    const MINES2_ORDER = ["champi", "cristal", "lave", "ruines"];

    function mineMaxFloor() {
      if (mine.cur === "crypte") return 1;
      return mine.cur && mine.cur !== "home" ? 10 : 30;
    }
    function mineDifficultyFloor(f) {
      return mine.cur && mine.cur !== "home" ? MINES2[mine.cur].base + f : f;
    }
    function mineIsland(id) {
      const M = MINES2[id];
      if (M.is && islands.includes(M.is)) return M.is;
      if (M.crypte) {
        // l'entrée est la porte du mausolée peint au centre de l'île maudite
        const is = islands.find((q) => q.kind === "maudite");
        if (is) {
          M.is = is;
          M.ex = is.x;
          M.ey = is.y - is.r * 0.05 + 2;
        }
        return is || null;
      }
      let best = null,
        bd = 1e9;
      for (const is of islands) {
        if (is.home || is.b !== M.b || is.r < 55 || is.gen || is.kind === "maudite") continue;
        const d = Math.hypot(is.x - HOME.x, is.y - HOME.y);
        if (d < bd) {
          bd = d;
          best = is;
        }
      }
      if (best) {
        let ex = best.x,
          ey = best.y - best.r * 0.25;
        for (let k = 0; k < 30 && !walkable(best, ex, ey); k++) {
          ex = best.x + (Math.random() - 0.5) * best.r;
          ey = best.y + (Math.random() - 0.5) * best.r;
        }
        M.is = best;
        M.ex = ex;
        M.ey = ey;
      }
      return best;
    }
    function mineOpen(id) {
      const M = MINES2[id];
      return !M.key || partie.MKEYS[M.key];
    }
    function drawSwampMushroom(c, x, y, scale, hue = 0, entrance = false) {
      const [dark, cap, light] = [
        ["#433548", "#9b5167", "#d7808c"],
        ["#364751", "#528c8b", "#92cbbb"],
        ["#563c45", "#ac785f", "#e4af7b"],
      ][hue];
      c.save();
      c.translate(x, y);
      c.scale(scale, scale);
      iconOval(c, 2, 2, 10.5, 3.6, "#231d27a0");
      adventurerForm(
        c,
        "#d4b792",
        () => {
          c.moveTo(-5, 2);
          c.quadraticCurveTo(-3, -3, -3.8, -14);
          c.lineTo(3.8, -14);
          c.quadraticCurveTo(2.5, -3, 6, 2);
          c.quadraticCurveTo(0, 4, -5, 2);
        },
        dark,
      );
      adventurerLine(c, "#a48577", 0.75, () => {
        c.moveTo(-2, -12);
        c.quadraticCurveTo(-1.4, -7, -2.7, 0.5);
        c.moveTo(2, -10);
        c.quadraticCurveTo(2, -3, 3.5, 1.5);
      });
      adventurerForm(
        c,
        dark,
        () => {
          c.moveTo(-12, -13);
          c.quadraticCurveTo(-8, -17, -1, -17);
          c.quadraticCurveTo(8, -17, 13, -14);
          c.quadraticCurveTo(9, -9, 0, -10);
          c.quadraticCurveTo(-8, -9, -12, -13);
        },
        dark,
      );
      for (const x of [-7, -4, 1, 5, 9])
        adventurerLine(c, "#d5a998", 0.7, () => {
          c.moveTo(x * 0.45, -13.2);
          c.lineTo(x, -10.75 - Math.abs(x) * 0.15);
        });
      adventurerForm(
        c,
        cap,
        () => {
          c.moveTo(-13, -13.2);
          c.bezierCurveTo(-14, -17, -8, -24, -2, -25);
          c.bezierCurveTo(5, -26, 12, -21, 14, -15);
          c.quadraticCurveTo(7, -13, -1, -13.5);
          c.quadraticCurveTo(-8, -12, -13, -13.2);
        },
        dark,
      );
      adventurerLine(c, light, 1.25, () => {
        c.moveTo(-9, -18);
        c.quadraticCurveTo(-3, -25, 4, -22.8);
      });
      for (const [sx, sy, r] of [
        [-7, -18, 0.9],
        [-2, -20, 1.4],
        [4, -19, 1.1],
        [8, -16, 1.25],
      ])
        iconOval(c, sx, sy, r, r * 0.65, light, -0.3);
      if (entrance) {
        adventurerForm(
          c,
          "#241d2b",
          () => {
            c.moveTo(-3.4, 2);
            c.lineTo(-3.4, -5);
            c.quadraticCurveTo(-3.4, -9, 0, -9);
            c.quadraticCurveTo(3.5, -8.5, 3.5, -5);
            c.lineTo(3.5, 2);
          },
          "#7c5b57",
        );
        iconOval(c, 0.4, 0.75, 2.9, 0.95, "#b48967");
      }
      c.restore();
    }
    function drawMineEntrances(ox, oy) {
      for (const id of MINES2_ORDER) {
        const M = MINES2[id],
          is = mineIsland(id);
        if (!is) continue;
        const X = M.ex + ox,
          Y = M.ey + oy;
        if (X < -80 || Y < -80 || X > W + 80 || Y > H + 100) continue;
        if (id === "champi") {
          drawAtDepth(M.ex, M.ey + 9, 41, () => {
            drawSwampMushroom(ctx, X - 27, Y + 3, 0.84, 1);
            drawSwampMushroom(ctx, X + 28, Y + 2, 1.12, 2);
            drawSwampMushroom(ctx, X, Y + 6, 2.75, 0, true);
            drawSwampMushroom(ctx, X - 18, Y + 13, 0.48, 2);
            drawSwampMushroom(ctx, X + 22, Y + 12, 0.56, 1);
          });
          continue;
        }
        drawAtDepth(M.ex, M.ey + 12, 38, () => {
          ctx.save();
          ctx.translate(X, Y);
          ctx.scale(1.3, 1.48);
          ctx.lineJoin = "round";
          const Z = MINE_ZONES[M.zone];
          ctx.fillStyle = "rgba(0,0,0,.28)";
          ctx.beginPath();
          ctx.ellipse(2, 8, 24, 9, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = Z.rock[0];
          ctx.strokeStyle = "#2a2018";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-24, 8);
          ctx.quadraticCurveTo(-26, -16, -6, -22);
          ctx.quadraticCurveTo(14, -26, 24, -8);
          ctx.quadraticCurveTo(28, 4, 22, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = Z.rock[1];
          ctx.beginPath();
          ctx.moveTo(-18, -6);
          ctx.quadraticCurveTo(-10, -20, 4, -20);
          ctx.lineTo(0, -12);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = Z.rock[2] || "#64554b";
          ctx.beginPath();
          ctx.moveTo(14, -15);
          ctx.lineTo(24, -8);
          ctx.lineTo(25, 4);
          ctx.lineTo(17, 8);
          ctx.lineTo(13, 1);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#0c0806";
          ctx.beginPath();
          ctx.moveTo(-9, 8);
          ctx.lineTo(-9, -6);
          ctx.quadraticCurveTo(0, -13, 9, -6);
          ctx.lineTo(9, 8);
          ctx.closePath();
          ctx.fill();
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.35 + 0.15 * Math.sin(gameTime * 2 + X);
          ctx.drawImage(softDot(Z.light), -12, -10, 24, 20);
          ctx.restore();
          ctx.strokeStyle = "#7a4a2a";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-10, 8);
          ctx.lineTo(-10, -7);
          ctx.quadraticCurveTo(0, -15, 10, -7);
          ctx.lineTo(10, 8);
          ctx.stroke();
          if (id === "cristal")
            for (const [mx, my, a] of [
              [-19, -2, -0.3],
              [17, 0, 0.3],
              [6, -20, 0.1],
            ]) {
              ctx.save();
              ctx.translate(mx, my);
              ctx.rotate(a);
              ctx.fillStyle = "#9ae0ff";
              ctx.strokeStyle = "#3a6a9a";
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(0, -9);
              ctx.lineTo(3.5, -2);
              ctx.lineTo(2.5, 5);
              ctx.lineTo(-2.5, 5);
              ctx.lineTo(-3.5, -2);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          if (id === "lave") {
            ctx.strokeStyle = `rgba(255,${110 + Math.sin(gameTime * 3) * 40},30,.9)`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(-20, 4);
            ctx.lineTo(-14, -4);
            ctx.lineTo(-17, -10);
            ctx.moveTo(16, 6);
            ctx.lineTo(20, -4);
            ctx.stroke();
            if (Math.random() < 0.05)
              effects.push({
                x: M.ex,
                y: M.ey - 20,
                vx: (Math.random() - 0.5) * 6,
                vy: -14,
                life: 2,
                c: "120,110,100",
                r: 3,
                grow: 1,
                a: 0.35,
              });
          }
          if (id === "ruines") {
            ctx.fillStyle = "#b8b49c";
            ctx.strokeStyle = "#4a4a3a";
            ctx.lineWidth = 1.2;
            for (const sx of [-18, 14]) {
              ctx.beginPath();
              ctx.roundRect(sx, -14, 5, 22, 1);
              ctx.fill();
              ctx.stroke();
              ctx.fillRect(sx - 1.5, -16, 8, 3);
            }
            ctx.fillStyle = "#4a8a6a";
            ctx.beginPath();
            ctx.ellipse(-16, 8, 6, 2, 0, 0, 7);
            ctx.fill();
          }
          ctx.fillStyle = "#e9d3a0";
          ctx.strokeStyle = "#5a3418";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.roundRect(-22, 12, 44, 10, 2);
          ctx.fill();
          ctx.stroke();
          ctx.font = "800 6px Nunito, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "#5a3418";
          ctx.fillText(M.name.toUpperCase(), 0, 19);
          if (!mineOpen(id)) {
            ctx.fillStyle = "#3a2a1a";
            ctx.beginPath();
            ctx.roundRect(-5, -4, 10, 9, 2);
            ctx.fill();
            ctx.strokeStyle = "#3a2a1a";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, -4, 3.4, Math.PI, 0);
            ctx.stroke();
            ctx.fillStyle = "#ffd06a";
            ctx.fillRect(-1, -1, 2, 3);
          }
          ctx.restore();
        });
      }
    }
    function openMine2Menu(id) {
      const M = MINES2[id],
        b = document.getElementById("mnBody");
      b.innerHTML = "";
      const prev = MINES2_ORDER[MINES2_ORDER.indexOf(id) - 1];
      if (M.crypte) {
        // crypte : une seule descente, le Roi squelette au fond
        b.appendChild(
          shopRow(
            "Descendre dans la crypte",
            "Tombeaux, ossuaire, chapelle en ruine… Les morts n'y dorment pas.",
            shopBtn("Descendre", true, () => {
              document.getElementById("mineEl").hidden = true;
              paused = false;
              mine.cur = id;
              mineEnter(1);
            }),
          ),
        );
        b.appendChild(
          shopRow(
            MINE_CREATURES[M.boss].name,
            partie.MBOSS[id]
              ? "Vaincu ! Le coffre maudit est à toi."
              : "Il garde le coffre maudit, au fond de la chapelle.",
            null,
            partie.MBOSS[id] ? "Vaincu" : "",
          ),
        );
        document.getElementById("mnNote").textContent = "Pioche : " + PICKS[mine.pick].name;
        document.getElementById("mineEl").hidden = false;
        paused = true;
        touch = null;
        return;
      }
      if (!mineOpen(id)) {
        b.appendChild(
          shopRow(
            M.name + " · fermée",
            "Une lourde grille bloque l’entrée. Il faut la clé gardée au fond de la " +
              MINES2[prev].name +
              ".",
            null,
            "Clé manquante",
          ),
        );
      } else {
        const go = (f) =>
          shopBtn("Descendre", true, () => {
            document.getElementById("mineEl").hidden = true;
            paused = false;
            mine.cur = id;
            mineEnter(f);
          });
        b.appendChild(
          shopRow(
            "Étage 1",
            M.name + (id === "lave" ? " · chaleur : prévois une potion fraîche" : ""),
            go(1),
          ),
        );
        const ok = (partie.MDEEP2[id] || 0) >= 5;
        b.appendChild(
          shopRow(
            "Échelle de corde · étage 5",
            M.name,
            ok ? go(5) : null,
            ok ? "" : "Atteins l’étage 5 pour la poser",
          ),
        );
        b.appendChild(
          shopRow(
            "Étage 10 · " + MINE_CREATURES[M.boss].name,
            partie.MBOSS[id]
              ? "Vaincu ! " +
                  (M.give ? "Tu as la clé de la " + MINES2[M.give].name + "." : "Tu as le trésor des Ruines.")
              : "Le gardien de cette mine. " +
                  (M.give
                    ? "Il garde la clé de la " + MINES2[M.give].name + "."
                    : "Il garde le trésor des Ruines."),
            null,
            partie.MBOSS[id] ? "Vaincu" : "",
          ),
        );
      }
      document.getElementById("mnNote").textContent =
        "Pioche : " + PICKS[mine.pick].name + " · Plus profond : étage " + (partie.MDEEP2[id] || 0) + " / 10";
      document.getElementById("mineEl").hidden = false;
      paused = true;
      touch = null;
    }
    // 2.6.266 : Roi squelette vaincu — le coffre maudit (récompense à valider)
    function onRoiSqueletteVaincu(m) {
      partie.MBOSS.crypte = true;
      shake = 0.6;
      for (let p = 0; p < 40; p++) {
        const a = Math.random() * 7,
          v = 60 + Math.random() * 140;
        mine.parts.push({
          x: m.x,
          y: m.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 0.9,
          c: "190,230,255",
        });
      }
      const R = REGLAGES.crypte;
      for (const [r, n] of R.coffre) gainMineLoot(r, n, m.x, m.y);
      partie.gold += R.or;
      showGold();
      gainXp(R.xp);
      victory("ROI SQUELETTE VAINCU", "Le coffre maudit s'ouvre !");
      grantBlade("roiBlade");
      saveGame();
    }
    function spawnMineBoss() {
      const id = mine.cur,
        M = MINES2[id];
      if (!M || mine.floor !== mineMaxFloor() || partie.MBOSS[id]) return;
      const P = mine.map.path || [],
        RL = mine.map.rooms?.[mine.map.rooms.length - 1],
        e = M.crypte && RL ? [RL.cx, RL.cy] : P[P.length - 1] || [mine.cols / 2, 4],
        D = MINE_CREATURES[M.boss];
      mine.mons.push({
        k: M.boss,
        x: (e[0] + 0.5) * MT_TILE,
        y: (e[1] + 0.5) * MT_TILE,
        hp: D.hp,
        max: D.hp,
        dmg: D.dmg,
        a: Math.PI / 2,
        t: 0,
        flash: 0,
        cd: 1,
        awake: false,
        ph: 0,
        boss: 1,
        sumT: 6,
      });
      toast.textContent = (M.crypte ? "Crypte · " : "Étage 10 · ") + D.name + " rôde dans le noir…";
      toast.style.color = "#ffb0a0";
      biomeBannerT = 2.6;
    }
    function onMineBossDefeated(m) {
      const id = mine.cur,
        M = MINES2[id];
      if (M?.crypte) return onRoiSqueletteVaincu(m);
      partie.MBOSS[id] = true;
      if (M.give) partie.MKEYS[M.give] = true;
      shake = 0.6;
      for (let p = 0; p < 40; p++) {
        const a = Math.random() * 7,
          v = 60 + Math.random() * 140;
        mine.parts.push({
          x: m.x,
          y: m.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 0.9,
          c: "255,220,120",
        });
      }
      if (
        !partie.ownedAccessories[
          { champi: "gants", cristal: "givre", lave: "bouclier", ruines: "hamecon" }[id]
        ]
      )
        setTimeout(
          () => grantAcc({ champi: "gants", cristal: "givre", lave: "bouclier", ruines: "hamecon" }[id]),
          600,
        );
      const loot = {
        champi: [
          ["r:spore", 4],
          ["r:champi", 6],
        ],
        cristal: [
          ["r:cristal", 5],
          ["r:amethyste", 2],
        ],
        lave: [
          ["r:rubis", 3],
          ["r:obsidienne", 4],
        ],
        ruines: [
          ["r:relique", 5],
          ["r:emeraude", 3],
        ],
      }[id];
      for (const [r, n] of loot) gainMineLoot(r, n, m.x, m.y);
      partie.gold += [300, 500, 800, 1500][MINES2_ORDER.indexOf(id)];
      showGold();
      if (id === "ruines") addItem("c4");
      gainXp(40);
      victory(
        MINE_CREATURES[m.k].name.toUpperCase() + " VAINCU",
        M.give
          ? "Clé de la " + MINES2[M.give].name + " obtenue !"
          : "Trésor des Ruines : coffre légendaire !",
      );
      if (MINE_BLADE_REWARDS[id]) grantBlade(MINE_BLADE_REWARDS[id]);
      grantMineGear(MINE_GEAR_REWARDS[id]);
      saveGame();
    }
    // chemin sur la grille (contourne parois et rochers) ; la case d'arrivée peut contenir le rocher visé
    function findMinePath(x0, y0, x1, y1) {
      const T = MT_TILE,
        C = mine.cols,
        Rw = mine.rows,
        g = mine.map.g,
        si = Math.floor(x0 / T),
        sj = Math.floor(y0 / T),
        ti = Math.floor(x1 / T),
        tj = Math.floor(y1 / T);
      const rk = new Set();
      for (const r of mine.rocks) rk.add(Math.floor(r.y / T) * C + Math.floor(r.x / T));
      const free = (i, j) =>
        i >= 0 &&
        j >= 0 &&
        i < C &&
        j < Rw &&
        !g[j][i] &&
        (!rk.has(j * C + i) || (i === ti && j === tj) || (i === si && j === sj));
      const prev = new Int32Array(C * Rw).fill(-1),
        Q = [sj * C + si];
      prev[sj * C + si] = sj * C + si;
      let found = false;
      while (Q.length) {
        const k = Q.shift(),
          i = k % C,
          j = (k / C) | 0;
        if (i === ti && j === tj) {
          found = true;
          break;
        }
        for (const [di, dj] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ]) {
          const ni = i + di,
            nj = j + dj,
            nk = nj * C + ni;
          if (!free(ni, nj) || prev[nk] >= 0) continue;
          if (di && dj && (!free(i + di, j) || !free(i, j + dj))) continue;
          prev[nk] = k;
          Q.push(nk);
        }
        // une ouverture mène à la pièce voisine (2.6.255)
        for (const e of mine.map.exits || [])
          if (e.i === i && e.j === j) {
            const nk = e.aj * C + e.ai;
            if (prev[nk] < 0) {
              prev[nk] = k;
              Q.push(nk);
            }
          }
      }
      if (!found) return null;
      const out = [];
      let k = tj * C + ti;
      while (k !== sj * C + si) {
        out.push([((k % C) + 0.5) * T, (((k / C) | 0) + 0.5) * T]);
        k = prev[k];
      }
      out.reverse();
      out.pop();
      return out;
    }
    function mineLineOfSight(x0, y0, x1, y1) {
      const d = Math.hypot(x1 - x0, y1 - y0),
        n = Math.ceil(d / 8);
      for (let i = 1; i < n; i++) {
        const f = i / n;
        if (isMineWall(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f)) return false;
      }
      return true;
    }
    function isMineWall(x, y) {
      const C = mine.cols,
        Rw = mine.rows,
        i = Math.floor(x / MT_TILE),
        j = Math.floor(y / MT_TILE);
      if (i < 0 || j < 0 || i >= C || j >= Rw) return true;
      return mine.map.g[j][i] === 1;
    }
    function isMineBlocked(x, y, r) {
      for (const [dx, dy] of [
        [r, 0],
        [-r, 0],
        [0, r],
        [0, -r],
        [r * 0.7, r * 0.7],
        [-r * 0.7, r * 0.7],
        [r * 0.7, -r * 0.7],
        [-r * 0.7, -r * 0.7],
      ])
        if (isMineWall(x + dx, y + dy)) return true;
      for(const e of mine.map.exits||[]){
        if(!sortieFermee(e))continue;
        const dx=x-(e.i+.5)*MT_TILE,dy=y-(e.j+.5)*MT_TILE;
        if(Math.abs(dx*e.dx+dy*e.dy)<r+MT_TILE*.5 && Math.abs(dx*e.dy-dy*e.dx)<r+MT_TILE*1.5)return true;
      }
      for (const rk of mine.rocks) if (Math.hypot(rk.x - x, rk.y - y) < r + 8) return true;
      // gros objets peints dans le décor (2.6.278) : colonnes, grands champignons, wagonnets
      for (const o of mine.solides || []) if (Math.hypot(o.x - x, o.y - y) < r + o.r) return true;
      return false;
    }
    // ---------- dessin du décor (mis en cache) ----------
    const MINE_SCENES = [
      {
        floor: "#554334",
        lightFloor: "#725943",
        dark: "#241c19",
        face: "#4b3a31",
        rim: "#94775a",
        water: "#576e70",
        shine: "#bacac0",
      },
      {
        floor: "#374747",
        lightFloor: "#526363",
        dark: "#172327",
        face: "#304448",
        rim: "#678583",
        water: "#345e6c",
        shine: "#a7d1d1",
      },
      {
        floor: "#353546",
        lightFloor: "#55536b",
        dark: "#181824",
        face: "#33334a",
        rim: "#77748d",
        water: "#394a67",
        shine: "#abb9dd",
      },
      {
        floor: "#3e3236",
        lightFloor: "#67494a",
        dark: "#21181e",
        face: "#4c353e",
        rim: "#89616a",
        water: "#4d3f54",
        shine: "#e2abaf",
      },
    ];
    // case (en tuiles) dans l'eau du donjon des passerelles
    function eauDonjonT(x, y) {
      const E = mine.map?.water;
      return !!E && x >= E.x0 && x <= E.x1 && y >= E.y0 && y <= E.y1;
    }
    function isMainMine() {
      return !mine.cur || mine.cur === "home";
    }
    function mineScenePalette() {
      return MINE_SCENES[mine.floor <= 4 ? 0 : mine.floor <= 10 ? 1 : mine.floor <= 20 ? 2 : 3];
    }
    function fillMineShape(c, points, fill) {
      c.fillStyle = fill;
      c.beginPath();
      for (const [i, [x, y]] of points.entries()) i ? c.lineTo(x, y) : c.moveTo(x, y);
      c.closePath();
      c.fill();
    }
    function drawMineCrystal(c, x, y, k, colors, wild=!!window.__merLiveArtPreview&&isMainMine()) {
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      const halo=c.createRadialGradient(0,-5,0,0,-5,19);halo.addColorStop(0,colors[0]);halo.addColorStop(1,'transparent');c.save();c.globalAlpha=.22;c.fillStyle=halo;c.fillRect(-19,-24,38,38);c.restore();
      for (const [dx, dy, h, a] of [
        [-4, 1, 9, -0.34],
        [3, 1, 8, 0.36],
        [0, -1, 13, -0.08],
      ]) {
        c.save();
        c.translate(dx, dy);
        c.rotate(a);
        c.scale(.51,h / 25);
        paintDecor(c, "M-5 1 Q-6 -6 -5 -15 L0 -25 Q1 -26 2 -24 L6 -17 L6 -1 L2 2Z", colors[0], colors[1], 1.1);
        paintDecor(c, "M2 -14L5 -17L5 -1L2 1Z", colors[1]);
        paintDecor(c, "M-4 -15L0 -23L1 -15L0 0L-4 -1Z", "rgba(255,250,226,.34)");
        if(wild){
          c.save();try{
            c.clip(new Path2D("M-4.5 .4 Q-5.3 -6 -4.5 -14.8 L0 -24.3 Q1 -25 1.6 -23.8 L5.3 -16.7 L5.3 -1.3 L2 1.3Z"));
            const shade=c.createLinearGradient(-3,-22,4,0);shade.addColorStop(0,"rgba(255,250,224,.43)");shade.addColorStop(.36,"rgba(255,255,255,.07)");shade.addColorStop(1,"rgba(34,58,66,.31)");c.fillStyle=shade;c.fillRect(-6,-26,13,29);
            c.strokeStyle="rgba(236,250,239,.67)";c.lineWidth=.65;c.beginPath();c.moveTo(0,-22);c.lineTo(-2,-14);c.lineTo(-1,-5);c.stroke();
            c.strokeStyle="rgba(42,72,76,.38)";c.lineWidth=.45;c.beginPath();c.moveTo(2,-11);c.lineTo(3,-9);c.lineTo(2,-5);c.stroke();
          }finally{c.restore();}
        }
        c.restore();
      }
      c.restore();
    }
    if(new URLSearchParams(location.search).get("test")==="1")window.__merMineMaterialPreview=(id,wild=false)=>{
      const cv=document.createElement("canvas");cv.width=cv.height=260;const c=cv.getContext("2d");c.setTransform(6,0,0,6,130,148);
      if(id==="mushroom")drawMineMushrooms(c,{x:0,y:0},wild);
      else if(id==="crystal")drawMineCrystal(c,0,0,.85,["#70b7b1","#c5eee0"],wild);
      else throw Error("Unknown mine material");
      return cv;
    };
    // Native rail and cart material painters shared with the cave workshop.
    function merPaintMineRail(c,ax,ay,bx,by){
      const len=Math.hypot(bx-ax,by-ay);if(len<.1)return;
      c.save();try{
        c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax));c.lineCap="round";
        const line=(x,y,x2,y2,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();};
        line(0,0,len,0,"rgba(51,45,33,.18)",17);
        for(const q of [.17,.5,.83]){
          const x=len*q,a=Math.sin((ax+ay+x)*.43)*.7;
          line(x-.4,-7,x+.7,7,"#413a30",2.8);
          line(x-.7,-6.5,x+.4,6.5,"#8d7659",1.3);
          line(x+a,-4,x+a,4,"#655542",.55);
        }
        for(const d of [-4,4]){
          line(0,d+.65,len,d+.65,"#343b37",2.6);
          line(0,d,len,d,"#797a6c",1.6);
          line(0,d-.45,len,d-.45,"#b8b2a0",.55);
          for(const q of [.22,.72]){c.fillStyle="#3a413a";c.beginPath();c.arc(len*q,d,.65,0,Math.PI*2);c.fill();}
        }
      }finally{c.restore();}
    }
    function merPaintMineCart(c,x,y,tip=false,loaded=true){
      c.save();try{
        c.translate(x,y);
        const shade=c.createRadialGradient(1,6,0,1,6,15);shade.addColorStop(0,"rgba(25,27,23,.55)");shade.addColorStop(1,"rgba(25,27,23,0)");c.fillStyle=shade;c.beginPath();c.ellipse(1,6,15,5,0,0,Math.PI*2);c.fill();
        if(tip)c.rotate(.24);
        c.lineJoin=c.lineCap="round";
        const shape=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d));};
        const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d));};
        for(const a of [-8,8]){
          const g=c.createRadialGradient(a-1,4,0,a,5,4);g.addColorStop(0,"#928878");g.addColorStop(.4,"#63645b");g.addColorStop(1,"#303833");
          c.fillStyle=g;c.beginPath();c.arc(a,5,3.8,0,Math.PI*2);c.fill();c.fillStyle="#303833";c.beginPath();c.arc(a,5,1.2,0,Math.PI*2);c.fill();
          line("M"+(a-2)+" 3 l4 4 M"+(a+2)+" 3 l-4 4","#b5a992",.55);
        }
        shape("M-13 -10 L-9 3 8 4 14 -9 8 -13 -8 -13Z","#423e34");
        shape("M-11 -10 L-7 -13 8 -13 12 -10 8 -7 -8 -7Z","#242e2b");
        if(loaded){for(const [a,b] of [[-7,-11],[-2,-13],[3,-12],[7,-10]])shape("M"+(a-3)+" "+b+" l1 -3 4 -1 3 3 -2 2Z","#929487");}
        const body=c.createLinearGradient(-8,-9,7,5);body.addColorStop(0,"#a08a6d");body.addColorStop(.45,"#726754");body.addColorStop(1,"#45473d");
        shape("M-13 -10 L9 -9 7 3 -9 3Z",body);shape("M9 -9 L14 -9 8 4 7 3Z","#515348");
        line("M-13 -10 L9 -9 14 -9","#c2ad8b",1.3);
        for(const a of [-8,0,7]){line("M"+a+" -8 l1 10","#4a4b41",1.7);line("M"+(a-.3)+" -8 l1 10","#968b76",.65);}
        for(const a of [-8,7])for(const b of [-6,0]){c.fillStyle="#c1b19b";c.beginPath();c.arc(a,b,.65,0,Math.PI*2);c.fill();}
        line("M-10 4 H8","#343c34",1.3);
      }finally{c.restore();}
    }
    window.__merMineRailPreview=merPaintMineRail;window.__merMineCartPreview=merPaintMineCart;
    function buildMainMineScenery(c, width, height, g, R) {
      const S = mineScenePalette(),
        T = MT_TILE,
        Z = MINE_ZONES[mine.map.z],
        C = mine.cols,
        H = mine.rows;
      const decor = { overhangs: [], pools: [], crystals: [], life: [] };
      const floor = (x, y) => g[y]?.[x] === 0;
      c.fillStyle = S.floor;
      c.fillRect(0, 0, width, height);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < C; x++) {
          if (!floor(x, y)) continue;
          const X = x * T,
            Y = y * T;
          const ground=c.createRadialGradient(X+T*.5,Y+T*.5,0,X+T*.5,Y+T*.5,T*.7);ground.addColorStop(0,S.lightFloor);ground.addColorStop(1,'transparent');c.fillStyle=ground;
          c.globalAlpha = 0.16 + R() * 0.18;
          c.beginPath();
          c.ellipse(X + R() * T, Y + R() * T, 8 + R() * 13, 3 + R() * 4, -0.23, 0, Math.PI * 2);
          c.fill();
          c.globalAlpha = 1;
          for (let i = 0; i < 4; i++) {
            const a = X + R() * T,
              b = Y + R() * T,
              h = 1 + R() * 2,
              w = 1.25 + hash(x + i, y) * 1.55;
            c.globalAlpha = i % 2 ? 0.83 : 0.56;
            fillMineShape(
              c,
              [
                [a - w, b + 0.4],
                [a - 0.3, b - h],
                [a + w, b - 0.4],
                [a + 0.8, b + 1.25],
              ],
              S.dark,
            );
            fillMineShape(
              c,
              [
                [a - w, b + 0.1],
                [a - 0.3, b - h],
                [a + w, b - 0.4],
                [a + 0.25, b + 0.45],
              ],
              i % 2 ? S.rim : S.lightFloor,
            );
          }
          c.globalAlpha = 1;
          if (hash(x, y) > 0.65) {
            const a = X + 8 + hash(y, x) * 9,
              b = Y + 6 + hash(x + 1, y) * 10;
            adventurerLine(c, S.dark + "b5", 0.78, () => {
              c.moveTo(a - 5, b + 2);
              c.lineTo(a - 1, b);
              c.lineTo(a + 1, b + 0.6);
              c.lineTo(a + 5, b - 2);
            });
            adventurerLine(c, S.rim + "6b", 0.58, () => {
              c.moveTo(a - 4, b + 2.5);
              c.lineTo(a - 1, b + 0.8);
              c.lineTo(a + 1, b + 1.2);
            });
          }
          if (mine.floor > 4 && floor(x + 1, y) && floor(x, y + 1) && floor(x + 1, y + 1) && R() < 0.09) {
            const px = X + T,
              py = Y + T,
              r = 11 + R() * 10;
            c.fillStyle = S.dark;
            c.beginPath();
            c.ellipse(px, py + 1, r + 3, r * 0.39 + 2, -0.12, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = S.water;
            c.beginPath();
            c.ellipse(px, py, r, r * 0.37, -0.12, 0, Math.PI * 2);
            c.fill();
            c.strokeStyle = S.shine + "66";
            c.lineWidth = 0.7;
            c.beginPath();
            c.ellipse(px, py - 1, r * 0.82, r * 0.26, -0.12, 3.4, 5.9);
            c.stroke();
            if (decor.pools.length < 26) decor.pools.push({ x: px, y: py, r, ph: R() * 7 });
          }
          if (!floor(x, y - 1)) {
            const shade = c.createLinearGradient(0, Y, 0, Y + T * 1.05);
            shade.addColorStop(0, "#080a0bd8");
            shade.addColorStop(0.45, "#080a0b70");
            shade.addColorStop(1, "#080a0b00");
            c.fillStyle = shade;
            if(window.__merLiveArtPreview&&isMainMine()){const soft=c.createRadialGradient(X+T*.5,Y,0,X+T*.5,Y,T*1.1);soft.addColorStop(0,"#080a0b88");soft.addColorStop(1,"#080a0b00");c.fillStyle=soft;c.beginPath();c.ellipse(X+T*.5,Y,T*1.1,T*.85,0,0,Math.PI*2);c.fill();}else c.fillRect(X,Y,T,T*1.05);
          }
        }
      for (let y = 0; y < H; y++)
        for (let x = 0; x < C; x++) {
          if (floor(x, y)) continue;
          const X = x * T,
            Y = y * T,
            openBelow = floor(x, y + 1);
          const stone=c.createLinearGradient(X,Y,X+T,Y+T);stone.addColorStop(0,S.face);stone.addColorStop(.4,S.dark);stone.addColorStop(1,S.dark);c.fillStyle=stone;c.fillRect(X,Y,T,T);c.save();c.globalAlpha=.25;c.strokeStyle=S.rim;c.lineWidth=.55;for(let j=0;j<3;j++){const yy=Y+4+j*6;c.beginPath();c.moveTo(X,yy);c.quadraticCurveTo(X+T*.45,yy-3+hash(x+j,y)*5,X+T,yy+1);c.stroke();}c.restore();
          if (floor(x - 1, y) || floor(x + 1, y) || floor(x, y - 1)) {
            const left = floor(x - 1, y),
              side = left ? 0 : T,
              inner = left ? 6 : T - 6;
            fillMineShape(
              c,
              [
                [X + side, Y],
                [X + inner, Y + 4],
                [X + inner, Y + 18],
                [X + side, Y + T],
              ],
              S.face,
            );
          }
          if (!openBelow) continue;
          const split = 2 + R() * 4,
            edge = Y + T,
            mid = X + 7 + R() * 11;
          const face = c.createLinearGradient(0, Y + split, 0, edge);
          face.addColorStop(0, S.rim);
          face.addColorStop(0.12,S.rim);face.addColorStop(0.38, S.face);
          face.addColorStop(1, S.dark);
          fillMineShape(
            c,
            [
              [X, Y + 4],
              [mid, Y + split],
              [X + T, Y + 4],
              [X + T, edge],
              [X, edge],
            ],
            face,
          );
          c.strokeStyle = S.rim + "bb";
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(X, Y + 4);
          c.lineTo(mid, Y + split);
          c.lineTo(X + T, Y + 4);
          c.stroke();
          c.strokeStyle = "rgba(0,0,0,.28)";
          c.lineWidth = 0.8;
          c.beginPath();
          c.moveTo(X, Y + T * 0.55);
          c.lineTo(X + T * 0.4, Y + T * 0.5);
          c.lineTo(X + T, Y + T * 0.58);
          c.stroke();
          c.strokeStyle = S.rim + "bb";
          c.lineWidth = 1;
          c.strokeStyle = S.dark + "b0";
          c.beginPath();
          c.moveTo(mid - 2, Y + split + 1);
          c.lineTo(mid + 1, edge - 7);
          c.lineTo(mid - 4, edge - 2);
          c.moveTo(X + 2, edge - 5);
          c.lineTo(mid + 5, edge - 7);
          c.lineTo(X + T, edge - 5);
          c.stroke();
          const roll = R();
          if (roll > 0.48 && roll < 0.63) {
            const px = X + T * 0.53;
            fillMineShape(
              c,
              [
                [px - 6, edge - 3],
                [px - 2, edge - 10],
                [px + 2, edge - 8],
                [px + 2, edge - 2],
                [px + 6, edge],
              ],
              "#717864",
            );
            if (mine.floor <= 10) {
              for (let j = -2; j <= 2; j++) {
                const bx = px + j * 1.6,
                  by = edge - 3 - Math.abs(j);
                fillMineShape(
                  c,
                  [
                    [px, edge],
                    [bx + j * 0.8, by - 6],
                    [bx, by - 3],
                  ],
                  j % 2 ? "#8e9a6c" : "#5d7055",
                );
              }
              if (decor.life.length < 20) decor.life.push({ x: px, y: edge, ph: roll * 17 + x + y });
            }
          }
          if (roll > 0.68 && roll < 0.82) {
            const px = X + T * 0.67;
            fillMineShape(
              c,
              [
                [px - 5, edge + 3],
                [px - 2, edge - 3],
                [px + 1, edge - 10],
                [px + 5, edge + 3],
              ],
              S.face,
            );
            fillMineShape(
              c,
              [
                [px - 5, edge + 3],
                [px + 1, edge - 10],
                [px, edge + 2],
              ],
              S.rim,
            );
          }
          if (roll > 0.25 && roll < 0.36) {
            const ore = roll > 0.3 ? "#b48a72" : "#2b2b2e";
            fillMineShape(
              c,
              [
                [X + 3, edge - 2],
                [X + 8, edge - 8],
                [X + 19, edge - 10],
                [X + 15, edge - 5],
              ],
              ore,
            );
            c.strokeStyle = S.rim;
            c.lineWidth = 0.6;
            c.beginPath();
            c.moveTo(X + 5, edge - 5);
            c.lineTo(X + 9, edge - 9);
            c.moveTo(X + 13, edge - 3);
            c.lineTo(X + 18, edge - 7);
            c.stroke();
          }
          if (mine.floor <= 4 && roll < 0.25) {
            c.fillStyle = "#35261c";
            c.fillRect(X + 2, Y + 9, 4, 17);
            c.fillRect(X + T - 6, Y + 9, 4, 17);
            c.fillRect(X, Y + 7, T, 5);
            c.fillStyle = "#9c7850";
            c.fillRect(X + 1, Y + 7, T - 2, 2);
            c.fillRect(X + 3, Y + 12, 1, 12);
            c.fillRect(X + T - 5, Y + 12, 1, 12);
          } else if (roll < 0.29) {
            const px = X + 4 + R() * 16,
              h = 7 + R() * 10;
            decor.overhangs.push({ x: px, y: edge - 4, h, w: 3 + R() * 5 });
          } else if (mine.floor > 8 && roll > 0.87 && decor.crystals.length < 32) {
            const px = X + 8 + R() * 8,
              py = edge + 1;
            drawMineCrystal(c, px, py, 0.76, Z.gemC);
            decor.crystals.push({ x: px, y: py, ph: R() * 7 });
          }
        }
      paintMineRelief(c, g, R);
      paintMineProps(c, g, R);
      paintMineZoneDecor(c, g, R);
      const path = mine.map.path || [];
      for (let i = 0; i + 1 < path.length; i++) {
        if (mine.floor > 4 && (i % 8 > 3 || mine.floor > 10)) continue;
        if (Math.abs(path[i][0] - path[i + 1][0]) > 1 || Math.abs(path[i][1] - path[i + 1][1]) > 1) continue; // (passage d'une pièce à l'autre)
        if (sortieProche(path[i][0], path[i][1], 1.2) || sortieProche(path[i + 1][0], path[i + 1][1], 1.2))
          continue; // (pas de rails sous l'échelle de sortie)
        const [ax, ay] = path[i].map((v) => (v + 0.5) * T),
          [bx, by] = path[i + 1].map((v) => (v + 0.5) * T);
        if(window.__merLiveArtPreview&&isMainMine()){if(merRailInsideRoom(path[i],path[i+1]))merPaintMineRail(c,ax,ay,bx,by);continue;}
        const len = Math.hypot(bx - ax, by - ay) || 1,
          nx = -(by - ay) / len,
          ny = (bx - ax) / len;
        c.strokeStyle = "#3a2d26";
        c.lineWidth = 2.5;
        for (const q of [0.18, 0.49, 0.8]) {
          const x = ax + (bx - ax) * q,
            y = ay + (by - ay) * q;
          adventurerLine(c, "#3a2e26", 2.6, () => {
            c.moveTo(x - nx * 7, y - ny * 7);
            c.lineTo(x + nx * 7, y + ny * 7);
          });
          adventurerLine(c, "#90785c", 0.57, () => {
            c.moveTo(x - nx * 6 + 0.3, y - ny * 6 - 0.35);
            c.lineTo(x + nx * 6 + 0.3, y + ny * 6 - 0.35);
          });
        }
        for (const d of [-4, 4]) {
          const rail = () => {
            c.moveTo(ax + nx * d, ay + ny * d);
            c.lineTo(bx + nx * d, by + ny * d);
          };
          adventurerLine(c, "#47423b", 2.1, rail);
          adventurerLine(c, "#ab9d89", 0.87, rail);
        }
      }
      if (mine.floor <= 4) {
        const { x, y } = mine.map.ent,
          px = (x + 1.45) * T,
          py = (y - 0.65) * T;
        if(window.__merLiveArtPreview&&isMainMine()){const a=Math.floor(px/T),b=Math.floor(py/T);if(g[b]?.[a]===0&&mine.map.rooms?.some(r=>a>=r.x0&&a<=r.x1&&b>=r.y0&&b<=r.y1)&&!sortieProche(a,b))merPaintMineCart(c,px,py,false,true);}
        else{
        iconOval(c, px, py + 5, 13, 4, "#2b251f");
        for (const dx of [-7, 7]) iconOval(c, px + dx, py + 3, 3.4, 3.4, "#292a2d", 0, "#777168");
        fillMineShape(
          c,
          [
            [px - 13, py - 12],
            [px + 13, py - 12],
            [px + 8, py + 1],
            [px - 8, py + 1],
          ],
          "#675547",
        );
        fillMineShape(
          c,
          [
            [px - 14, py - 13],
            [px + 14, py - 13],
            [px + 11, py - 9],
            [px - 12, py - 9],
          ],
          "#9b8a77",
        );
        c.fillStyle = "#3a3839";
        c.fillRect(px - 7, py - 8, 1, 8);
        c.fillRect(px + 6, py - 8, 1, 8);
        }
      }
      for (const L of mine.map.lamps || []) {
        c.fillStyle = "#251e19";
        c.fillRect(L.x - 0.8, L.y - 9, 1.6, 8);
        c.fillStyle = "#33281f";
        c.beginPath();
        c.roundRect(L.x - 4, L.y - 4, 8, 10, 2);
        c.fill();
        c.fillStyle = "#d09a60";
        c.fillRect(L.x - 2.6, L.y - 2.5, 5.2, 5.5);
        c.fillStyle = "#fbefbd";
        c.fillRect(L.x - 0.8, L.y - 1.7, 1.6, 4);
      }
      return decor;
    }
    function drawMinePools(c) {
      const pools = mine.scenery?.pools;
      if (!pools) return;
      const S = mineScenePalette();
      for (const p of pools) {
        if (Math.abs(p.x - cam.x) > W * 0.6 + 20 || Math.abs(p.y - cam.y) > H * 0.65 + 20) continue;
        const q = (gameTime * 0.74 + p.ph) % 1;
        c.strokeStyle = S.shine;
        c.globalAlpha = 0.5 * (1 - q);
        c.lineWidth = 0.8;
        c.beginPath();
        c.ellipse(p.x, p.y, 1 + q * p.r * 0.72, 0.6 + q * p.r * 0.26, -0.12, 0, Math.PI * 2);
        c.stroke();
        c.globalAlpha = 1;
        if (q > 0.74) {
          c.fillStyle = "#b7dfecad";
          c.fillRect(p.x, p.y - (1 - q) * 32, 1, 2);
        }
      }
    }
    function drawMineOverhangs(c) {
      if (!mine.scenery) return;
      const S = mineScenePalette();
      for (const o of mine.scenery.overhangs) {
        if (Math.abs(o.x - cam.x) > W * 0.6 + 18 || Math.abs(o.y - cam.y) > H * 0.65 + 20) continue;
        const { x, y, h, w } = o;
        c.globalAlpha = window.__merLiveArtPreview&&isMainMine()?merCaveFrontAlpha(o,foot.x,foot.y):(Math.abs(foot.x - x) < w + 9 && foot.y > y - 2 && foot.y < y + h + 5 ? 0.23 : 1);
        fillMineShape(
          c,
          [
            [x - w, y],
            [x + w, y - 2],
            [x + w * 0.65, y + h * 0.37],
            [x + 1, y + h],
            [x - w * 0.46, y + h * 0.41],
          ],
          S.dark,
        );
        fillMineShape(
          c,
          [
            [x - w * 0.76, y],
            [x, y - 2],
            [x + 1, y + h],
            [x - w * 0.42, y + h * 0.38],
          ],
          S.rim + "b0",
        );
        c.globalAlpha = 1;
      }
    }
    // ===== 2.6.256 : un biome par pièce (étages à pièces de la mine principale) =====
    // Chaque zone a 4 thèmes ; chaque pièce d'un étage en reçoit un différent. Le dessin de base de la mine est
    // repeint par pièce (teinte du thème), puis chaque thème pose son décor, ses colonnes de pierre à filons
    // le long des murs, sa lumière et ses particules.
    const MINE_THEMES = {
      inondee: {
        nom: "Grotte inondée",
        teinte: "#3d8aa6",
        force: 0.5,
        lumiere: "140,205,235",
        filon: ["#7fc7dc", "#d8f4ff"],
      },
      champignons: {
        nom: "Champignonnière",
        teinte: "#6d4f96",
        force: 0.5,
        lumiere: "140,235,210",
        filon: ["#62e0c0", "#d4fff2"],
      },
      abandonnee: {
        nom: "Mine abandonnée",
        teinte: "#9a6a3e",
        force: 0.45,
        lumiere: "255,192,120",
        filon: ["#c98a5a", "#f3c79a"],
      },
      mousse: {
        nom: "Salle de mousse",
        teinte: "#4f8a3a",
        force: 0.5,
        lumiere: "190,235,140",
        filon: ["#b8d86a", "#f0ffc0"],
      },
      recif: {
        nom: "Récif pétrifié",
        teinte: "#b2706a",
        force: 0.45,
        lumiere: "255,190,180",
        filon: ["#f29a8a", "#ffe0d8"],
      },
      cristaux: {
        nom: "Salle de cristaux",
        teinte: "#6a52b8",
        force: 0.5,
        lumiere: "190,160,255",
        filon: ["#b58cff", "#efe0ff"],
      },
      ossuaire: {
        nom: "Ossuaire marin",
        teinte: "#9c8f74",
        force: 0.45,
        lumiere: "235,225,190",
        filon: ["#e8dcc0", "#fffaf0"],
      },
      lagune: {
        nom: "Lagune souterraine",
        teinte: "#2a9c98",
        force: 0.5,
        lumiere: "120,230,220",
        filon: ["#5fe0d0", "#d8fff8"],
      },
      lave: {
        nom: "Coulée de lave",
        teinte: "#b4482a",
        force: 0.5,
        lumiere: "255,130,60",
        filon: ["#ff8a3a", "#ffe0a0"],
      },
      forge: {
        nom: "Forge naine en ruine",
        teinte: "#7a5a48",
        force: 0.45,
        lumiere: "255,170,100",
        filon: ["#c98a5a", "#f3c79a"],
      },
      obsidienne: {
        nom: "Salle d'obsidienne",
        teinte: "#3e3060",
        force: 0.55,
        lumiere: "180,140,255",
        filon: ["#9a6aff", "#e8d8ff"],
      },
      soufre: {
        nom: "Geysers de soufre",
        teinte: "#a8982e",
        force: 0.5,
        lumiere: "240,230,120",
        filon: ["#e8d23a", "#fff6b0"],
      },
    };
    Object.assign(MINE_THEMES, {
      tombeaux: {
        nom: "Salle des tombeaux",
        teinte: "#5a6070",
        force: 0.5,
        lumiere: "200,190,150",
        filon: ["#9aa0b0", "#e8ecf4"],
      },
      ossuaireCrypte: {
        nom: "Ossuaire",
        teinte: "#7a7060",
        force: 0.45,
        lumiere: "220,210,170",
        filon: ["#d8cdb0", "#fffaf0"],
      },
      chapelle: {
        nom: "Chapelle en ruine",
        teinte: "#4a4a68",
        force: 0.5,
        lumiere: "190,170,255",
        filon: ["#a890e0", "#f0e8ff"],
      },
    });
    const MINE_ZONE_THEMES = [
      ["inondee", "champignons", "abandonnee", "mousse"],
      ["recif", "cristaux", "ossuaire", "lagune"],
      ["lave", "forge", "obsidienne", "soufre"],
    ];
    function mineThemesEtage(rooms, floor) {
      if (mine.cur === "crypte") {
        // crypte : les tombeaux à l'entrée, l'ossuaire, puis la chapelle en ruine où attend le Roi squelette
        const L = ["tombeaux", "ossuaireCrypte", "chapelle", "tombeaux"];
        rooms.forEach((r, i) => (r.theme = i === rooms.length - 1 ? "chapelle" : L[i]));
        return;
      }
      const L = MINE_ZONE_THEMES[Math.min(MINE_ZONE_THEMES.length - 1, mineZoneForFloor(floor))];
      if (!L) return;
      const R = mineRandom(floor * 613 + (mine.seedRun || 1) * 37),
        ordre = L.slice();
      for (let i = ordre.length - 1; i > 0; i--) {
        const j = Math.floor(R() * (i + 1));
        [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
      }
      rooms.forEach((r, i) => (r.theme = ordre[i % ordre.length]));
    }
    // Repeint chaque pièce aux couleurs de son thème, puis pose décor et colonnes
    function paintMineThemes(c) {
      const RM = mine.map.rooms;
      if (!RM || !RM.some((r) => r.theme)) return;
      const T = MT_TILE,
        g = mine.map.g,
        C = mine.cols,
        H = mine.rows;
      const open = (x, y) => x >= 0 && y >= 0 && x < C && y < H && g[y][x] === 0;
      const pris = new Set();
      for (const e of mine.map.exits || []) {
        pris.add(e.j * C + e.i);
        pris.add(e.aj * C + e.ai);
      }
      pris.add(mine.map.ent.y * C + mine.map.ent.x);
      for (const r of mine.rocks) pris.add(Math.floor(r.y / T) * C + Math.floor(r.x / T));
      mine.themeFx = [];
      for (const room of RM) {
        const TH = MINE_THEMES[room.theme];
        if (!TH) continue;
        const R = mineRandom(mine.floor * 97 + room.slot * 13 + 5),
          X0 = (room.x0 - 1) * T,
          Y0 = (room.y0 - 1) * T,
          X1 = (room.x1 + 2) * T,
          Y1 = (room.y1 + 2) * T;
        c.save();
        c.beginPath();
        c.rect(X0, Y0, X1 - X0, Y1 - Y0);
        c.clip();
        // teinte du thème (garde les formes et la lumière du dessin de base)
        c.globalCompositeOperation = "color";
        c.globalAlpha = TH.force;
        c.fillStyle = TH.teinte;
        c.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = 1;
        const cells = [],
          faces = [];
        for (let y = room.y0; y <= room.y1; y++)
          for (let x = room.x0; x <= room.x1; x++) {
            if (sortieProche(x, y)) continue;
            if (open(x, y)) {
              if (!pris.has(y * C + x)) cells.push([x, y]);
            } else if (open(x, y + 1)) faces.push([x, y]);
          }
        // colonnes de pierre à filons le long des murs (façon Dofus), une face sur trois environ
        faces.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
        let der = -9;
        const piedsCol = [];
        for (const [x, y] of faces) {
          if (x - der < 3 || R() > 0.6) continue;
          der = x;
          colonneFilon(c, (x + 0.5) * T, (y + 1) * T, TH, R);
          // (2.6.278 : la colonne est solide, et le décor du thème ne se pose pas à son pied)
          mine.solides.push({ x: (x + 0.5) * T, y: (y + 1) * T + 3, r: 9 });
          piedsCol.push([x, y + 1]);
        }
        const libres = cells.filter(
          ([x, y]) => !piedsCol.some(([a, b]) => Math.abs(a - x) <= 1 && Math.abs(b - y) <= 1),
        );
        DECOR_THEME[room.theme]?.(c, libres, faces, R, room);
        c.restore();
      }
    }
    function colonneFilon(c, x, bas, TH, R) {
      // colonne massive, adossée au mur (elle monte dans la paroi)
      const h = 38 + R() * 10,
        w = 17 + R() * 4;
      c.save();
      c.translate(x, bas);
      // ombre au pied
      c.fillStyle = "rgba(0,0,0,.28)";
      c.beginPath();
      c.ellipse(1, 1, w * 0.9, 2.6, 0, 0, 7);
      c.fill();
      // fût : face claire à gauche, sombre à droite, contour
      c.lineJoin = "round";
      c.strokeStyle = "rgba(10,8,8,.75)";
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-w * 0.5, 0);
      c.lineTo(-w * 0.56, -h * 0.55);
      c.lineTo(-w * 0.45, -h);
      c.lineTo(w * 0.5, -h);
      c.lineTo(w * 0.58, -h * 0.5);
      c.lineTo(w * 0.5, 0);
      c.closePath();
      const gr = c.createLinearGradient(-w * 0.6, 0, w * 0.6, 0);
      gr.addColorStop(0, "#8c8880");
      gr.addColorStop(0.45, "#6a6660");
      gr.addColorStop(1, "#3c3a38");
      c.fillStyle = gr;
      c.fill();
      c.stroke();
      // chapiteau et socle
      c.fillStyle = "#9a958c";
      c.fillRect(-w * 0.62, -h - 2.5, w * 1.24, 3.2);
      c.fillStyle = "#57534e";
      c.fillRect(-w * 0.6, -2.5, w * 1.2, 2.8);
      // fissures
      c.strokeStyle = "rgba(20,16,14,.55)";
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(-w * 0.2, -h * 0.85);
      c.lineTo(w * 0.05, -h * 0.6);
      c.lineTo(-w * 0.1, -h * 0.4);
      c.stroke();
      // filons : traînées colorées qui brillent, en biais dans la pierre
      for (let k = 0; k < 3 + ((R() * 2) | 0); k++) {
        const y0 = -h * (0.15 + R() * 0.68),
          a = (R() - 0.5) * 0.8;
        c.save();
        c.translate((R() - 0.5) * w * 0.25, y0);
        c.rotate(a);
        c.fillStyle = "rgba(10,8,8,.6)";
        c.beginPath();
        c.moveTo(-w * 0.47, 1.6);
        c.quadraticCurveTo(0, -3.4, w * 0.47, 0.4);
        c.quadraticCurveTo(0, 3.2, -w * 0.47, 1.6);
        c.fill();
        c.fillStyle = TH.filon[0];
        c.beginPath();
        c.moveTo(-w * 0.44, 1);
        c.quadraticCurveTo(0, -2.8, w * 0.44, 0);
        c.quadraticCurveTo(0, 2.4, -w * 0.44, 1);
        c.fill();
        c.fillStyle = TH.filon[1];
        c.beginPath();
        c.ellipse(-w * 0.06, -0.5, w * 0.2, 0.9, 0, 0, 7);
        c.fill();
        // petit éclat de minerai qui dépasse
        if (R() < 0.5) {
          const ex = (R() < 0.5 ? -1 : 1) * w * 0.42;
          c.fillStyle = TH.filon[0];
          c.strokeStyle = "rgba(10,8,8,.7)";
          c.lineWidth = 0.8;
          c.beginPath();
          c.moveTo(ex - 2.5, 1);
          c.lineTo(ex, -4.5);
          c.lineTo(ex + 2.5, 1);
          c.closePath();
          c.fill();
          c.stroke();
        }
        c.restore();
      }
      c.restore();
      mine.themeFx.push({ k: "filon", x, y: bas - h * 0.5, c: TH.filon[0] });
    }
    // 2.6.278 : cases où un grand élément (champignon géant, corail, cristal) tient sans toucher
    // mur, colonne, rocher ni caisse : les cases voisines et les deux du dessus sont libres
    const casesDegagees = (cells) => {
      const has = new Set(cells.map(([x, y]) => x + "," + y));
      return cells.filter(([x, y]) => {
        for (let j = -2; j <= 0; j++)
          for (let i = -1; i <= 1; i++) if (!has.has(x + i + "," + (y + j))) return false;
        return true;
      });
    };
    const pickCell = (cells, R, used, m = 1.4) => {
      for (let k = 0; k < 40; k++) {
        const q = cells[Math.floor(R() * cells.length)];
        if (q && !used.some(([a, b]) => Math.hypot(a - q[0], b - q[1]) < m)) {
          used.push(q);
          return q;
        }
      }
      return null;
    };
    const DECOR_THEME = {
      // ===== 2.6.266 : crypte de l'île maudite =====
      // Tombeaux : sarcophages de pierre, cierges, dalles gravées
      tombeaux(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        for (let n = 0; n < 4; n++) {
          const q = pickCell(cells, R, used, 2.4);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.6) * T,
            ouvert = R() < 0.35;
          c.fillStyle = "rgba(0,0,0,.35)";
          c.fillRect(x - 11, y + 2, 24, 4);
          c.fillStyle = "#6a6c74";
          c.strokeStyle = "#16171c";
          c.lineWidth = 1.2;
          c.beginPath();
          c.roundRect(x - 12, y - 8, 24, 11, 1.5);
          c.fill();
          c.stroke();
          c.fillStyle = ouvert ? "#121216" : "#8a8c96";
          c.beginPath();
          c.roundRect(x - 11, y - 12, 22, 5, 2);
          c.fill();
          c.stroke();
          if (ouvert) {
            c.save();
            c.translate(x + 8, y - 13);
            c.rotate(0.5);
            c.fillStyle = "#8a8c96";
            c.fillRect(-11, -2.5, 22, 5);
            c.strokeRect(-11, -2.5, 22, 5);
            c.restore();
          } else {
            c.strokeStyle = "rgba(20,20,24,.6)";
            c.beginPath();
            c.moveTo(x, y - 11.5);
            c.lineTo(x, y - 8);
            c.moveTo(x - 3, y - 10);
            c.lineTo(x + 3, y - 10);
            c.stroke();
          }
        }
        for (let n = 0; n < 6; n++) {
          const q = pickCell(cells, R, used, 1.2);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.7) * T;
          for (let k = 0; k < 3; k++) {
            const cx = x + (k - 1) * 4,
              h = 5 + R() * 5;
            c.fillStyle = "#e8e0c8";
            c.fillRect(cx - 1, y - h, 2, h);
            c.fillStyle = "rgba(230,220,190,.6)";
            c.fillRect(cx - 1.6, y - 1, 3.2, 1.4);
            mine.themeFx.push({ k: "cierge", x: cx, y: y - h - 1.5, ph: R() * 7 });
          }
        }
      },
      // Ossuaire : murs de crânes et d'os, niches, tas d'ossements
      ossuaireCrypte(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        for (const [x, y] of faces) {
          if (R() > 0.7) continue;
          for (let k = 0; k < 3; k++) {
            const px = (x + 0.2 + k * 0.3) * T,
              py = (y + 1) * T - 5 - (k % 2) * 4;
            c.fillStyle = "#d8cdb0";
            c.strokeStyle = "#16120e";
            c.lineWidth = 0.8;
            c.beginPath();
            c.ellipse(px, py, 3, 2.6, 0, 0, 7);
            c.fill();
            c.stroke();
            c.fillStyle = "#16120e";
            c.beginPath();
            c.arc(px - 1, py - 0.2, 0.7, 0, 7);
            c.arc(px + 1, py - 0.2, 0.7, 0, 7);
            c.fill();
          }
        }
        for (let n = 0; n < 5; n++) {
          const q = pickCell(cells, R, used, 1.8);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.6) * T;
          for (let k = 0; k < 8; k++) {
            c.save();
            c.translate(x + (R() - 0.5) * 14, y + (R() - 0.5) * 6);
            c.rotate(R() * 3);
            c.fillStyle = k % 3 ? "#d8cdb0" : "#c2b694";
            c.strokeStyle = "#2a2218";
            c.lineWidth = 0.7;
            c.beginPath();
            c.roundRect(-4, -0.8, 8, 1.6, 0.8);
            c.fill();
            c.stroke();
            c.restore();
          }
          c.fillStyle = "#e0d6bc";
          c.beginPath();
          c.ellipse(x, y - 3, 3.4, 3, 0, 0, 7);
          c.fill();
          c.stroke();
        }
      },
      // Chapelle en ruine : bancs brisés, autel, vitrail qui laisse passer une lumière colorée
      chapelle(c, cells, faces, R, room) {
        const T = MT_TILE,
          used = [];
        // autel au fond (en haut de la pièce)
        const ax = (room.cx + 0.5) * T,
          ay = (room.y0 + 2) * T;
        c.fillStyle = "rgba(0,0,0,.35)";
        c.fillRect(ax - 16, ay + 6, 32, 4);
        c.fillStyle = "#7a7c86";
        c.strokeStyle = "#16171c";
        c.lineWidth = 1.2;
        c.beginPath();
        c.roundRect(ax - 15, ay - 6, 30, 12, 1.5);
        c.fill();
        c.stroke();
        c.fillStyle = "#8a2a2a";
        c.fillRect(ax - 13, ay - 6, 26, 3);
        mine.themeFx.push({ k: "vitrail", x: ax, y: ay - 8 });
        for (const dx of [-11, 11]) mine.themeFx.push({ k: "cierge", x: ax + dx, y: ay - 12, ph: R() * 7 });
        c.fillStyle = "#e8e0c8";
        c.fillRect(ax - 12, ay - 11, 2, 5);
        c.fillRect(ax + 10, ay - 11, 2, 5);
        // bancs brisés
        for (let n = 0; n < 4; n++) {
          const q = pickCell(cells, R, used, 2);
          if (!q || q[1] < room.y0 + 4) continue;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.5) * T,
            casse = R() < 0.5;
          c.save();
          c.translate(x, y);
          c.rotate(casse ? (R() - 0.5) * 0.5 : 0);
          c.fillStyle = "#4a3428";
          c.strokeStyle = "#140e0a";
          c.lineWidth = 1;
          c.fillRect(-12, -3, casse ? 14 : 24, 5);
          c.strokeRect(-12, -3, casse ? 14 : 24, 5);
          c.fillRect(-11, 2, 2, 4);
          if (!casse) c.fillRect(9, 2, 2, 4);
          c.restore();
        }
      },
      // Grotte inondée : grandes flaques claires, stalactites qui gouttent
      inondee(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        for (let n = 0; n < 4; n++) {
          const q = pickCell(cells, R, used, 2.6);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.5) * T,
            rx = 16 + R() * 14,
            ry = rx * 0.42;
          c.fillStyle = "rgba(6,18,24,.55)";
          c.beginPath();
          c.ellipse(x, y + 1.5, rx + 3, ry + 2, 0, 0, 7);
          c.fill();
          const gw = c.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 1, x, y, rx);
          gw.addColorStop(0, "#5fa7bd");
          gw.addColorStop(1, "#24566a");
          c.fillStyle = gw;
          c.beginPath();
          c.ellipse(x, y, rx, ry, 0, 0, 7);
          c.fill();
          c.strokeStyle = "rgba(220,246,255,.5)";
          c.lineWidth = 0.9;
          c.beginPath();
          c.ellipse(x - 2, y - 1, rx * 0.7, ry * 0.5, 0, 3.5, 5.8);
          c.stroke();
          mine.themeFx.push({ k: "ride", x, y, rx, ry, ph: R() * 7 });
        }
        for (const [x, y] of faces) {
          if (R() > 0.4) continue;
          const px = (x + 0.2 + R() * 0.6) * T,
            py = (y + 1) * T - 2,
            l = 6 + R() * 8;
          c.fillStyle = "#8fb6c0";
          c.beginPath();
          c.moveTo(px - 2.2, py);
          c.lineTo(px, py + l);
          c.lineTo(px + 2.2, py);
          c.fill();
          c.fillStyle = "rgba(230,250,255,.6)";
          c.fillRect(px - 0.6, py, 0.9, l * 0.6);
          mine.themeFx.push({ k: "goutte", x: px, y: py + l, ph: R() * 5 });
        }
      },
      // Champignonnière : champignons géants lumineux, petites touffes
      champignons(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        const grands = casesDegagees(cells);
        for (let n = 0; n < 5; n++) {
          const q = pickCell(grands, R, used, 2.6);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.8) * T,
            s = 0.8 + R() * 0.5,
            cap = R() < 0.5 ? ["#3fb7a0", "#9af0dc"] : ["#8a5cc8", "#e0c4ff"];
          champiGeant(c, x, y, s, cap, R);
          mine.solides.push({ x, y: y - 2, r: 6 * s }); // (pied solide, 2.6.278)
          mine.themeFx.push({ k: "lueur", x, y: y - 22 * s, r: 30 * s, c: cap[1] });
        }
        for (let n = 0; n < 7; n++) {
          const q = pickCell(cells, R, used, 1.2);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.7) * T;
          for (let k = 0; k < 3; k++)
            champiGeant(c, x + (k - 1) * 5, y + (k % 2) * 2, 0.28 + R() * 0.1, ["#4fa594", "#bff5e6"], R);
        }
      },
      // Mine abandonnée : étais en bois, caisses, rails cassés, wagonnet renversé
      abandonnee(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        for (const [x, y] of faces) {
          if (R() > 0.35) continue;
          const X = x * T,
            Y = y * T;
          c.fillStyle = "#352318";
          c.fillRect(X + 2, Y + 9, 4, 17);
          c.fillRect(X + T - 6, Y + 9, 4, 17);
          c.fillRect(X, Y + 7, T, 5);
          c.fillStyle = "#a27645";
          c.fillRect(X + 1, Y + 7, T - 2, 2);
          c.fillRect(X + 3, Y + 12, 1, 12);
          c.fillRect(X + T - 5, Y + 12, 1, 12);
        }
        for (let n = 0; n < 3; n++) {
          const q = pickCell(cells, R, used, 2);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.6) * T;
          c.fillStyle = "rgba(0,0,0,.3)";
          c.fillRect(x - 8, y + 3, 17, 3);
          c.fillStyle = "#6a4a2c";
          c.fillRect(x - 8, y - 9, 16, 12);
          c.strokeStyle = "#2c1c12";
          c.lineWidth = 1.2;
          c.strokeRect(x - 8, y - 9, 16, 12);
          c.beginPath();
          c.moveTo(x - 8, y - 9);
          c.lineTo(x + 8, y + 3);
          c.stroke();
          c.fillStyle = "#a27645";
          c.fillRect(x - 7, y - 8, 14, 1.5);
        }
        {
          const q = pickCell(cells, R, used, 2);
          if (q) {
            // tronçon de rails abandonné, de travers
            const x = (q[0] + 0.5) * T,
              y = (q[1] + 0.5) * T,
              a = (R() - 0.5) * 0.6;
            c.save();
            c.translate(x, y);
            c.rotate(a);
            for (let k = -2; k <= 2; k++) {
              c.fillStyle = "#3a2a22";
              c.fillRect(k * 7 - 1.5, -7, 3, 14);
            }
            c.fillStyle = "#6f6a60";
            c.fillRect(-18, -4.5, 30, 1.6);
            c.fillRect(-16, 3, 32, 1.6);
            c.restore();
          }
        }
      },
      // Salle de mousse : tapis de mousse, racines qui pendent, petites fougères
      mousse(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        for (let n = 0; n < 9; n++) {
          const q = pickCell(cells, R, used, 1.6);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.5) * T;
          for (let k = 0; k < 6; k++) {
            c.fillStyle = k % 2 ? "rgba(96,150,62,.75)" : "rgba(70,120,48,.8)";
            c.beginPath();
            c.ellipse(x + (R() - 0.5) * 18, y + (R() - 0.5) * 8, 5 + R() * 6, 2.5 + R() * 3, 0, 0, 7);
            c.fill();
          }
          c.fillStyle = "rgba(190,230,130,.5)";
          for (let k = 0; k < 5; k++) c.fillRect(x + (R() - 0.5) * 16, y + (R() - 0.5) * 6, 1.4, 1.4);
        }
        for (const [x, y] of faces) {
          if (R() > 0.55) continue;
          const px = (x + 0.2 + R() * 0.6) * T,
            py = (y + 1) * T - 3,
            l = 10 + R() * 16;
          c.strokeStyle = "#3d5a2a";
          c.lineWidth = 1.3;
          c.beginPath();
          c.moveTo(px, py);
          c.bezierCurveTo(px + 3, py + l * 0.3, px - 3, py + l * 0.7, px + 1, py + l);
          c.stroke();
          for (let k = 1; k < 4; k++) {
            c.fillStyle = k % 2 ? "#6f9e48" : "#4f7f36";
            c.beginPath();
            c.ellipse(px + (k % 2 ? 2.5 : -2.5), py + (l * k) / 4, 2.4, 1.2, k % 2 ? 0.5 : -0.5, 0, 7);
            c.fill();
          }
        }
        for (let n = 0; n < 5; n++) {
          const q = pickCell(cells, R, used, 1.4);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.8) * T;
          for (let k = 0; k < 5; k++) {
            const a = -Math.PI / 2 + (k - 2) * 0.45;
            c.strokeStyle = k % 2 ? "#5f8f3e" : "#78a84c";
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(x, y);
            c.quadraticCurveTo(
              x + Math.cos(a) * 6,
              y + Math.sin(a) * 9,
              x + Math.cos(a) * 9,
              y + Math.sin(a) * 10 + 3,
            );
            c.stroke();
          }
        }
        for (let n = 0; n < 6; n++) mine.themeFx.push({ k: "luciole", x: 0, y: 0, ph: R() * 50, room: true });
      },
      // ===== zone 2 : grottes de corail fossile =====
      // Récif pétrifié : branches de corail de pierre roses et blanches, coquillages fossiles
      recif(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        const grands = casesDegagees(cells);
        for (let n = 0; n < 6; n++) {
          const q = pickCell(grands, R, used, 1.8);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.8) * T,
            col = R() < 0.5 ? ["#e89a90", "#ffd6cc"] : ["#efe4d6", "#ffffff"];
          coraux(c, x, y, 0.8 + R() * 0.5, col, R);
        }
        for (let n = 0; n < 6; n++) {
          const q = pickCell(cells, R, used, 1.2);
          if (!q) break;
          spirale(c, (q[0] + 0.5) * T, (q[1] + 0.6) * T, 3.5 + R() * 2.5);
        }
      },
      // Salle de cristaux : grappes de cristaux violets qui brillent
      cristaux(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        const grands = casesDegagees(cells);
        for (let n = 0; n < 6; n++) {
          const q = pickCell(grands, R, used, 1.8);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.8) * T,
            k = 1.2 + R() * 0.9;
          drawMineCrystal(c, x, y, k, ["#8a6ad8", "#d8c8ff"]);
          mine.themeFx.push({ k: "lueur", x, y: y - 8 * k, r: 18 * k, c: "#d8c8ff" });
        }
        for (const [x, y] of faces) {
          if (R() > 0.4) continue;
          drawMineCrystal(c, (x + 0.2 + R() * 0.6) * T, (y + 1) * T + 1, 0.7, ["#7a5ac8", "#e0d4ff"]);
        }
      },
      // Ossuaire marin : squelettes de grands poissons pris dans la roche
      ossuaire(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        // (2.6.278 : le squelette entier tient sur le sol de la pièce, sans toucher mur ni colonne)
        const has = new Set(cells.map(([x, y]) => x + "," + y)),
          large = cells.filter(([x, y]) => [-2, -1, 1, 2].every((d) => has.has(x + d + "," + y)));
        for (let n = 0; n < 2; n++) {
          const q = pickCell(large, R, used, 4);
          if (!q) break;
          squelette(c, (q[0] + 0.5) * T, (q[1] + 0.5) * T, 0.7 + R() * 0.25, R() < 0.5 ? 1 : -1);
        }
        for (let n = 0; n < 6; n++) {
          const q = pickCell(cells, R, used, 1.2);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.6) * T,
            a = R() * 3;
          c.save();
          c.translate(x, y);
          c.rotate(a);
          c.fillStyle = "#e9dfc8";
          c.strokeStyle = "rgba(30,24,18,.7)";
          c.lineWidth = 0.9;
          c.beginPath();
          c.roundRect(-6, -1.2, 12, 2.4, 1.2);
          c.fill();
          c.stroke();
          for (const sx of [-6, 6]) {
            c.beginPath();
            c.arc(sx, -1.2, 1.6, 0, 7);
            c.arc(sx, 1.2, 1.6, 0, 7);
            c.fill();
          }
          c.restore();
        }
      },
      // Lagune souterraine : eau turquoise, algues fossiles, bulles
      lagune(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        for (let n = 0; n < 2; n++) {
          const q = pickCell(cells, R, used, 3.5);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.5) * T,
            rx = 28 + R() * 14,
            ry = rx * 0.45;
          c.fillStyle = "rgba(4,20,22,.55)";
          c.beginPath();
          c.ellipse(x, y + 2, rx + 4, ry + 3, 0, 0, 7);
          c.fill();
          const gw = c.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 2, x, y, rx);
          gw.addColorStop(0, "#5ee0d0");
          gw.addColorStop(0.6, "#2aa6a0");
          gw.addColorStop(1, "#14646a");
          c.fillStyle = gw;
          c.beginPath();
          c.ellipse(x, y, rx, ry, 0, 0, 7);
          c.fill();
          c.strokeStyle = "rgba(220,255,250,.55)";
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(x - 3, y - 2, rx * 0.65, ry * 0.45, 0, 3.4, 5.9);
          c.stroke();
          mine.themeFx.push(
            { k: "ride", x, y, rx, ry, ph: R() * 7 },
            { k: "bulles", x, y, rx, ry, ph: R() * 7 },
          );
          mine.themeFx.push({ k: "lueur", x, y, r: rx * 0.9, c: "#5ee0d0" });
        }
        for (let n = 0; n < 6; n++) {
          const q = pickCell(cells, R, used, 1.4);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.8) * T;
          for (let k = 0; k < 3; k++) {
            const bx = x + (k - 1) * 4,
              h = 10 + R() * 8;
            c.strokeStyle = k % 2 ? "#3c8a7a" : "#5aa88e";
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(bx, y);
            c.bezierCurveTo(bx + 4, y - h * 0.3, bx - 4, y - h * 0.6, bx + 1, y - h);
            c.stroke();
          }
        }
      },
      // ===== zone 3 : abysses volcaniques =====
      // Coulée de lave : rigoles de lave qui luisent, croûte noire
      lave(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        for (let n = 0; n < 3; n++) {
          const q = pickCell(cells, R, used, 3);
          if (!q) break;
          let x = (q[0] + 0.5) * T,
            y = (q[1] + 0.5) * T;
          const pts = [[x, y]];
          for (let k = 0; k < 5; k++) {
            x += (R() - 0.3) * 16;
            y += (R() - 0.5) * 12;
            pts.push([x, y]);
          }
          for (const [w, col] of [
            [9, "#1c0c08"],
            [6, "#c8401c"],
            [3.2, "#ff9a3a"],
            [1.2, "#ffe6a0"],
          ]) {
            c.strokeStyle = col;
            c.lineWidth = w;
            c.lineCap = "round";
            c.lineJoin = "round";
            c.beginPath();
            pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
            c.stroke();
          }
          for (const [a, b] of pts) mine.themeFx.push({ k: "lueur", x: a, y: b, r: 16, c: "#ff9a3a" });
        }
        for (let n = 0; n < 8; n++) {
          const q = pickCell(cells, R, used, 1.2);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.5) * T;
          c.strokeStyle = "rgba(255,120,40,.7)";
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(x - 6, y);
          c.lineTo(x - 1, y - 2);
          c.lineTo(x + 2, y + 1);
          c.lineTo(x + 7, y - 1);
          c.stroke();
        }
        mine.themeFx.push({ k: "braises", x: 0, y: 0, room: true });
      },
      // Forge naine en ruine : enclumes, chaînes, foyers éteints
      forge(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        for (let n = 0; n < 2; n++) {
          const q = pickCell(cells, R, used, 3);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.7) * T;
          // enclume
          c.fillStyle = "rgba(0,0,0,.3)";
          c.beginPath();
          c.ellipse(x, y + 2, 13, 3, 0, 0, 7);
          c.fill();
          c.fillStyle = "#4a4550";
          c.strokeStyle = "#141218";
          c.lineWidth = 1.2;
          c.beginPath();
          c.moveTo(-14 + x, -10 + y);
          c.lineTo(10 + x, -10 + y);
          c.quadraticCurveTo(16 + x, -9 + y, 18 + x, -6 + y);
          c.lineTo(6 + x, -5 + y);
          c.lineTo(5 + x, -1 + y);
          c.lineTo(9 + x, 1 + y);
          c.lineTo(-9 + x, 1 + y);
          c.lineTo(-5 + x, -1 + y);
          c.lineTo(-6 + x, -5 + y);
          c.lineTo(-14 + x, -6 + y);
          c.closePath();
          c.fill();
          c.stroke();
          c.fillStyle = "#8a8590";
          c.fillRect(x - 13, y - 10, 22, 1.5);
        }
        {
          const q = pickCell(cells, R, used, 3);
          if (q) {
            // foyer éteint : cercle de pierres, cendres, une braise qui rougeoie
            const x = (q[0] + 0.5) * T,
              y = (q[1] + 0.5) * T;
            c.fillStyle = "#2a2422";
            c.beginPath();
            c.ellipse(x, y, 14, 7, 0, 0, 7);
            c.fill();
            c.fillStyle = "#5a524c";
            for (let k = 0; k < 9; k++) {
              const a = (k / 9) * Math.PI * 2;
              c.beginPath();
              c.ellipse(x + Math.cos(a) * 14, y + Math.sin(a) * 7, 3.4, 2.4, 0, 0, 7);
              c.fill();
            }
            c.fillStyle = "#ff7a2a";
            c.beginPath();
            c.arc(x + 2, y, 1.6, 0, 7);
            c.fill();
            mine.themeFx.push({ k: "lueur", x, y, r: 14, c: "#ff7a2a" });
          }
        }
        for (const [x, y] of faces) {
          if (R() > 0.3) continue;
          // chaîne qui pend du mur
          const px = (x + 0.5) * T,
            py = (y + 1) * T - 4,
            n = 4 + ((R() * 4) | 0);
          c.strokeStyle = "#6a6470";
          c.lineWidth = 1.2;
          for (let k = 0; k < n; k++) {
            c.beginPath();
            c.ellipse(px, py + k * 3.6, k % 2 ? 1 : 1.8, 2, 0, 0, 7);
            c.stroke();
          }
        }
      },
      // Salle d'obsidienne : roche noire vitreuse, reflets violets
      obsidienne(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        for (let n = 0; n < 7; n++) {
          const q = pickCell(cells, R, used, 1.8);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.8) * T,
            s = 0.8 + R() * 0.7;
          c.save();
          c.translate(x, y);
          c.scale(s, s);
          c.fillStyle = "rgba(0,0,0,.35)";
          c.beginPath();
          c.ellipse(0, 1, 10, 3, 0, 0, 7);
          c.fill();
          c.fillStyle = "#16121e";
          c.strokeStyle = "#05040a";
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(-8, 0);
          c.lineTo(-5, -14);
          c.lineTo(0, -20);
          c.lineTo(4, -12);
          c.lineTo(8, 0);
          c.closePath();
          c.fill();
          c.stroke();
          c.fillStyle = "rgba(170,130,255,.55)";
          c.beginPath();
          c.moveTo(-4, -13);
          c.lineTo(0, -19);
          c.lineTo(-1, -6);
          c.closePath();
          c.fill();
          c.restore();
          mine.themeFx.push({ k: "eclat", x: x - 1, y: y - 16 * s, ph: R() * 7 });
        }
      },
      // Geysers de soufre : croûtes jaunes, bouches fumantes
      soufre(c, cells, faces, R) {
        const T = MT_TILE,
          used = [];
        for (let n = 0; n < 8; n++) {
          const q = pickCell(cells, R, used, 1.4);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.5) * T;
          for (let k = 0; k < 5; k++) {
            c.fillStyle = k % 2 ? "rgba(232,210,58,.75)" : "rgba(200,180,40,.7)";
            c.beginPath();
            c.ellipse(x + (R() - 0.5) * 16, y + (R() - 0.5) * 7, 3 + R() * 5, 2 + R() * 2.5, 0, 0, 7);
            c.fill();
          }
        }
        for (let n = 0; n < 3; n++) {
          const q = pickCell(cells, R, used, 3);
          if (!q) break;
          const x = (q[0] + 0.5) * T,
            y = (q[1] + 0.5) * T;
          c.fillStyle = "#c8b42e";
          c.beginPath();
          c.ellipse(x, y, 10, 5, 0, 0, 7);
          c.fill();
          c.fillStyle = "#1a160a";
          c.beginPath();
          c.ellipse(x, y - 0.5, 5, 2.4, 0, 0, 7);
          c.fill();
          mine.themeFx.push({ k: "vapeur", x, y, ph: R() * 7 });
        }
      },
    };
    function coraux(c, x, y, s, col, R) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.fillStyle = "rgba(0,0,0,.3)";
      c.beginPath();
      c.ellipse(0, 1, 10, 2.6, 0, 0, 7);
      c.fill();
      const branche = (x0, y0, a, l, d) => {
        const x1 = x0 + Math.cos(a) * l,
          y1 = y0 + Math.sin(a) * l;
        c.lineCap = "round";
        c.strokeStyle = "rgba(30,16,16,.75)";
        c.lineWidth = 4.6 - d;
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
        c.strokeStyle = col[0];
        c.lineWidth = 3 - d * 0.8;
        c.stroke();
        if (d < 2) {
          branche(x1, y1, a - 0.45 - R() * 0.2, l * 0.7, d + 1);
          branche(x1, y1, a + 0.45 + R() * 0.2, l * 0.7, d + 1);
        } else {
          c.fillStyle = col[1];
          c.beginPath();
          c.arc(x1, y1, 1.5, 0, 7);
          c.fill();
        }
      };
      branche(0, 0, -Math.PI / 2 + (R() - 0.5) * 0.3, 9, 0);
      c.restore();
    }
    function spirale(c, x, y, r) {
      c.fillStyle = "#cdbfa8";
      c.strokeStyle = "rgba(40,30,24,.8)";
      c.lineWidth = 0.9;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.stroke();
      c.beginPath();
      for (let a = 0; a < 9; a += 0.3) {
        const rr = (r * (9 - a)) / 9,
          px = x + Math.cos(a) * rr,
          py = y + Math.sin(a) * rr;
        a ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.stroke();
    }
    function squelette(c, x, y, s, dir) {
      c.save();
      c.translate(x, y);
      c.scale(s * dir, s);
      c.lineCap = "round";
      c.strokeStyle = "rgba(25,20,14,.7)";
      c.lineWidth = 3.4;
      c.beginPath();
      c.moveTo(-22, 0);
      c.quadraticCurveTo(0, -3, 18, 0);
      c.stroke();
      c.strokeStyle = "#e9dfc8";
      c.lineWidth = 2;
      c.stroke();
      for (let k = -16; k <= 12; k += 4) {
        const h = 8 - Math.abs(k + 2) * 0.25;
        for (const sg of [-1, 1]) {
          c.strokeStyle = "rgba(25,20,14,.6)";
          c.lineWidth = 2.2;
          c.beginPath();
          c.moveTo(k, -1);
          c.quadraticCurveTo(k + 2, sg * h * 0.6 - 1, k - 1, sg * h - 1);
          c.stroke();
          c.strokeStyle = "#e9dfc8";
          c.lineWidth = 1.1;
          c.stroke();
        }
      }
      c.fillStyle = "#efe6d2";
      c.strokeStyle = "rgba(25,20,14,.75)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(18, -6);
      c.quadraticCurveTo(30, -5, 32, 0);
      c.quadraticCurveTo(30, 5, 18, 6);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#2a2018";
      c.beginPath();
      c.arc(24, -1.5, 1.8, 0, 7);
      c.fill();
      c.fillStyle = "#e9dfc8";
      c.beginPath();
      c.moveTo(-22, 0);
      c.lineTo(-30, -7);
      c.lineTo(-27, 0);
      c.lineTo(-30, 7);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }
    function champiGeant(c, x, y, s, cap, R) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.fillStyle = "rgba(0,0,0,.3)";
      c.beginPath();
      c.ellipse(0, 1, 12, 3, 0, 0, 7);
      c.fill();
      c.fillStyle = "#e6dccb";
      c.strokeStyle = "#2a2230";
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(-3.5, 0);
      c.quadraticCurveTo(-4.5, -12, -2.5, -22);
      c.lineTo(2.5, -22);
      c.quadraticCurveTo(4.5, -12, 3.5, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = cap[0];
      c.beginPath();
      c.moveTo(-17, -20);
      c.quadraticCurveTo(-14, -36, 0, -37);
      c.quadraticCurveTo(14, -36, 17, -20);
      c.quadraticCurveTo(0, -16, -17, -20);
      c.fill();
      c.stroke();
      c.fillStyle = cap[1];
      for (const [a, b, r] of [
        [-8, -27, 2.6],
        [3, -31, 2.2],
        [9, -24, 1.8],
        [-2, -22, 1.4],
      ]) {
        c.beginPath();
        c.arc(a, b, r, 0, 7);
        c.fill();
      }
      c.restore();
    }
    // Lumière et particules du thème de la pièce où l'on est (dessin dans le repère du monde)
    function drawMineThemeFx(c) {
      const room = mine.room,
        TH = room && MINE_THEMES[room.theme];
      if (!TH || !mine.themeFx) return;
      const T = MT_TILE,
        t = gameTime,
        dans = (q) =>
          q.x >= (room.x0 - 1) * T &&
          q.x <= (room.x1 + 2) * T &&
          q.y >= (room.y0 - 1) * T &&
          q.y <= (room.y1 + 2) * T;
      c.save();
      c.globalCompositeOperation = "lighter";
      for (const q of mine.themeFx) {
        if (q.k === "luciole") {
          if (room.theme !== "mousse") continue;
          const u = t * 0.35 * REGLAGES.mine.vitesseLucioles + q.ph,
            x = (room.x0 + 1 + (room.x1 - room.x0 - 1) * (0.5 + 0.45 * Math.sin(u * 1.3 + q.ph))) * T,
            y = (room.y0 + 1 + (room.y1 - room.y0 - 1) * (0.5 + 0.45 * Math.sin(u * 0.9 + q.ph * 2))) * T,
            a = 0.5 + 0.5 * Math.sin(t * 3 + q.ph);
          c.globalAlpha = 0.35 + 0.5 * a;
          c.drawImage(softDot("210,255,140"), x - 6, y - 6, 12, 12);
          continue;
        }
        if (!dans(q)) continue;
        if (q.k === "filon") {
          c.globalAlpha = 0.28 + 0.14 * Math.sin(t * 2 + q.x);
          c.drawImage(softDot(TH.lumiere), q.x - 16, q.y - 18, 32, 36);
        } else if (q.k === "lueur") {
          c.globalAlpha = 0.3 + 0.12 * Math.sin(t * 1.5 + q.x);
          c.drawImage(softDot(TH.lumiere), q.x - q.r, q.y - q.r * 0.8, q.r * 2, q.r * 1.6);
        } else if (q.k === "ride") {
          const u = (t * 0.5 + q.ph) % 1;
          c.globalAlpha = 0.35 * (1 - u);
          c.strokeStyle = "rgb(200,240,255)";
          c.lineWidth = 0.8;
          c.beginPath();
          c.ellipse(q.x, q.y, q.rx * 0.3 * (0.3 + u), q.ry * 0.3 * (0.3 + u), 0, 0, 7);
          c.stroke();
        } else if (q.k === "bulles") {
          for (let k = 0; k < 4; k++) {
            const u = (t * 0.4 + q.ph + k * 0.25) % 1;
            c.globalAlpha = 0.6 * (1 - u);
            c.strokeStyle = "rgb(220,255,250)";
            c.lineWidth = 0.8;
            c.beginPath();
            c.arc(q.x + Math.sin(k * 2.1 + q.ph) * q.rx * 0.5, q.y - u * 10, 1.4 + k * 0.3, 0, 7);
            c.stroke();
          }
        } else if (q.k === "eclat") {
          const a = Math.max(0, Math.sin(t * 1.3 + q.ph));
          c.globalAlpha = a * a * 0.9;
          c.drawImage(softDot("210,180,255"), q.x - 5, q.y - 5, 10, 10);
        } else if (q.k === "vapeur") {
          for (let k = 0; k < 4; k++) {
            const u = (t * 0.25 + q.ph + k * 0.25) % 1,
              r = 16 + u * 12;
            c.globalAlpha = 0.28 * (1 - u);
            c.drawImage(softDot("240,232,140"), q.x - r / 2 + Math.sin(k + t) * 3, q.y - 10 - u * 40, r, r);
          }
        } else if (q.k === "cierge") {
          const f = 0.8 + 0.2 * Math.sin(t * 11 + q.ph);
          c.globalAlpha = 0.9;
          c.fillStyle = "rgb(255,210,120)";
          c.beginPath();
          c.ellipse(q.x, q.y, 1.1, 2.2 * f, 0, 0, 7);
          c.fill();
          c.globalAlpha = 0.35 * f;
          c.drawImage(softDot("255,200,110"), q.x - 9, q.y - 9, 18, 18);
        } else if (q.k === "vitrail") {
          // rais de lumière colorée qui tombent d'un vitrail invisible, sur l'autel
          for (const [dx, col] of [
            [-10, "190,150,255"],
            [0, "255,200,140"],
            [10, "140,200,255"],
          ]) {
            c.globalAlpha = 0.16 + 0.05 * Math.sin(t * 0.7 + dx);
            const gr = c.createLinearGradient(0, q.y - 60, 0, q.y + 10);
            gr.addColorStop(0, `rgba(${col},0)`);
            gr.addColorStop(1, `rgba(${col},1)`);
            c.fillStyle = gr;
            c.beginPath();
            c.moveTo(q.x + dx - 3 - 8, q.y - 60);
            c.lineTo(q.x + dx + 3 - 8, q.y - 60);
            c.lineTo(q.x + dx + 6, q.y + 10);
            c.lineTo(q.x + dx - 6, q.y + 10);
            c.closePath();
            c.fill();
          }
        } else if (q.k === "goutte") {
          const u = ((t * 0.6 + q.ph) % 2.2) / 2.2;
          if (u < 0.5) {
            c.globalAlpha = 0.7;
            c.fillStyle = "rgb(200,240,255)";
            c.fillRect(q.x - 0.7, q.y + u * 2 * 22, 1.4, 3);
          }
        }
      }
      // braises qui montent (coulée de lave, forge)
      if (room.theme === "lave" || room.theme === "forge") {
        for (let k = 0; k < (room.theme === "lave" ? 16 : 6); k++) {
          const x =
              (room.x0 + 0.5 + (room.x1 - room.x0) * (Math.sin(k * 7.31) * 0.5 + 0.5)) * T +
              Math.sin(t * 2 + k) * 4,
            u = (t * 0.12 + k * 0.173) % 1,
            y = (room.y1 + 1 - (room.y1 - room.y0 + 1) * u) * T;
          c.globalAlpha = 0.8 * (1 - u);
          c.drawImage(softDot("255,150,60"), x - 2.5, y - 2.5, 5, 5);
        }
      }
      // spores (champignons, cristaux), poussière (mine abandonnée, ossuaire, récif)
      if (["champignons", "abandonnee", "ossuaire", "recif", "cristaux"].includes(room.theme)) {
        for (let k = 0; k < 14; k++) {
          const s = k * 12.9898,
            x =
              (room.x0 + 0.5 + (room.x1 - room.x0) * ((Math.sin(s) * 0.5 + 0.5 + t * 0.01 * (k % 3)) % 1)) *
              T,
            y =
              (room.y1 +
                1 -
                (room.y1 - room.y0 + 1) *
                  ((t * (room.theme === "champignons" ? 0.06 : 0.015) + k * 0.137) % 1)) *
              T;
          const vif = room.theme === "champignons" || room.theme === "cristaux";
          c.globalAlpha = vif ? 0.55 : 0.25;
          c.drawImage(softDot(vif ? TH.lumiere : "255,220,180"), x - 2.5, y - 2.5, 5, 5);
        }
      }
      c.restore();
    }
    // aucun objet solide sur l'arrivée, les sorties de pièce ou l'échelle d'étage
    function degagerSolides() {
      const T = MT_TILE,
        M = mine.map,
        pts = [[M.ent.x, M.ent.y]];
      for (const e of M.exits || []) pts.push([e.i, e.j], [e.ai, e.aj]);
      if (M.end) pts.push([M.end.x / T - 0.5, M.end.y / T - 0.5]);
      for (const r of mine.rocks) if (r.lad) pts.push([r.x / T - 0.5, r.y / T - 0.5]);
      mine.solides = (mine.solides || []).filter(
        (o) => !pts.some(([x, y]) => Math.hypot((x + 0.5) * T - o.x, (y + 0.5) * T - o.y) < o.r + 18),
      );
    }
    // Art32: material pass on native cells, no generated obstacles or resources.
    // The local hash is independent of the map and combat random streams.
    // Art32 cave motifs: one painter shared between the visual lab and the actual wall cache.
    const merCaveMotifs=Object.freeze(["strata","roots","seep","crystal","ruin","fungi"]);
    function merCaveMotif(c,id,x,y,size,finish=1){
      c.save();try{
        c.translate(x,y);c.scale(size/24,size/24);c.beginPath();c.rect(-12,-12,24,24);c.clip();c.lineJoin=c.lineCap="round";
        const rock=(pts,col)=>fillMineShape(c,pts,col);
        const stroke=(color,w,fn)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();fn();c.stroke();};
        const ellipse=(a,b,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(a,b,rx,ry,0,0,Math.PI*2);c.fill();};
        const grad=c.createLinearGradient(-7,-12,7,12);grad.addColorStop(0,"#a3a08a");grad.addColorStop(.55,"#657467");grad.addColorStop(1,"#354943");
        c.globalAlpha*=finish;
        rock([[-11,8],[-11,-3],[-7,-9],[-1,-11],[5,-9],[10,-5],[11,8],[6,10],[-5,10]],grad);
        rock([[-10,-2],[-7,-9],[-1,-11],[4,-8],[-2,-5],[-5,1]],"#939783");
        rock([[5,-9],[10,-5],[11,8],[6,10],[3,4]],"#45594f");
        stroke("#414c44",.75,()=>{c.moveTo(-8,-2);c.quadraticCurveTo(-3,-4,1,-1);c.lineTo(7,-2);c.moveTo(-7,4);c.quadraticCurveTo(-2,1,2,5);c.lineTo(8,3);});
        if(id==="roots"){
          for(let j=0;j<3;j++){const a=-6+j*5;stroke("#69503a",1.65,()=>{c.moveTo(a,-10);c.bezierCurveTo(a+4,-5,a-3,1,a+2,9);});stroke("#b59a68",.4,()=>{c.moveTo(a-.6,-10);c.bezierCurveTo(a+3.4,-5,a-3.6,1,a+1.4,9);});}
          for(let j=0;j<6;j++)ellipse(-7+j*2.7,-8+Math.sin(j)*1.5,2,.8,j%2?"#6f995d":"#a1b979");
        }else if(id==="seep"){
          const water=c.createLinearGradient(-4,0,4,0);water.addColorStop(0,"rgba(92,167,155,.12)");water.addColorStop(.5,"rgba(178,224,209,.85)");water.addColorStop(1,"rgba(70,128,124,.12)");
          rock([[-5,-8],[0,-9],[2,-3],[1,1],[5,7],[-2,9],[-3,1]],water);
          ellipse(0,8,7,1.8,"rgba(100,182,174,.55)");stroke("#b7ded1",.5,()=>{c.moveTo(-4,8);c.quadraticCurveTo(0,7,4,8);});
        }else if(id==="crystal"){
          for(const [a,b,k] of [[-5,6,.65],[1,7,1],[6,8,.52]]){c.save();c.translate(a,b);c.scale(k,k);rock([[-3,0],[-4,-6],[0,-13],[4,-7],[3,0]],"#78b5bb");rock([[0,-13],[4,-7],[3,0],[0,-1]],"#bce7dd");stroke("#e4f2dc",.5,()=>{c.moveTo(0,-11);c.lineTo(-1,-6);c.lineTo(0,-1);});c.restore();}
        }else if(id==="ruin"){
          for(const a of [-7,6]){c.fillStyle="#766d55";c.fillRect(a-2,-5,4,13);c.fillStyle="#b9ac8a";c.fillRect(a-1.6,-5,1,13);c.fillStyle="#a49b7b";c.fillRect(a-3,-7,6,2.4);}
          rock([[-10,-7],[-7,-10],[0,-8],[3,-10],[9,-7],[8,-5],[-9,-5]],"#a79c7c");
        }else if(id==="fungi"){
          for(const [a,b,k] of [[-5,7,.8],[0,9,.65],[5,4,1]]){c.save();c.translate(a,b);c.scale(k,k);c.fillStyle="#d5c7a6";c.fillRect(-.65,-4,1.3,4);const cap=c.createLinearGradient(0,-7,0,-3);cap.addColorStop(0,"#cee0aa");cap.addColorStop(1,"#648b71");c.fillStyle=cap;c.beginPath();c.moveTo(-4,-4);c.bezierCurveTo(-3,-8,3,-8,4,-4);c.quadraticCurveTo(0,-3,-4,-4);c.fill();c.restore();}
        }
      }finally{c.restore();}
    }
    function merCaveMotifForTheme(theme,floor,x,y){
      if(theme==="inondee")return "seep";
      if(theme==="cristaux"||theme==="recif")return "crystal";
      if(theme==="abandonnee")return "ruin";
      if(theme==="champignons")return "fungi";
      if(theme==="mousse")return "roots";
      return floor<=4?["strata","roots","seep","fungi"][(x+y*3)%4]:["strata","crystal","ruin"][(x+y*3)%3];
    }
    window.__merCaveMotif=merCaveMotif;
    // Wide rock ledges unify contiguous wall cells. Each run is entirely solid,
    // with an open floor beneath it; the silhouette is painted, never registered.
    function merCaveLedges(c,g,T,floor,ent){
      const rows=g.length,cols=g[0].length,placed=[];
      const valid=(x,y)=>g[y]?.[x]!==0&&g[y+1]?.[x]===0&&Math.hypot(x-ent.x,y-ent.y)>3&&!sortieProche(x,y,1.5);
      for(let y=1;y<rows-1;y++)for(let x=1;x<cols-3;x++){
        if(placed.length>=24)break;
        if(![0,1,2].every(j=>valid(x+j,y))||(x*17+y*23+floor*7)%7>2)continue;
        if(placed.some(p=>p.y===y&&Math.abs(p.x-x)<4))continue;
        const X=x*T,Y=y*T,w=T*3,h=T,room=(mine.map.rooms||[]).find(r=>x+1>=r.x0-1&&x+1<=r.x1+1&&y>=r.y0-1&&y<=r.y1+1),id=merCaveMotifForTheme(room?.theme,floor,x,y);
        c.save();try{
          c.beginPath();c.rect(X+.6,Y+.6,w-1.2,h-1.2);c.clip();c.translate(X,Y);
          const shade=c.createLinearGradient(0,0,w*.35,h);shade.addColorStop(0,"rgba(170,170,143,.62)");shade.addColorStop(.52,"rgba(91,115,98,.68)");shade.addColorStop(1,"rgba(34,52,47,.68)");
          c.beginPath();c.moveTo(0,h*.72);c.bezierCurveTo(w*.08,h*.38,w*.16,h*.26,w*.27,h*.32);c.bezierCurveTo(w*.39,h*.03,w*.48,h*.08,w*.59,h*.28);c.bezierCurveTo(w*.76,h*.16,w*.88,h*.35,w,h*.65);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fillStyle=shade;c.fill();
          for(let j=0;j<3;j++){
            const v=h*(.43+j*.15);
            c.beginPath();c.moveTo(0,v+2);c.bezierCurveTo(w*.22,v-3,w*.42,v-5,w*.61,v-1);c.quadraticCurveTo(w*.83,v+3,w,v+2);c.strokeStyle=j===0?"rgba(213,215,179,.37)":"rgba(32,46,41,.37)";c.lineWidth=j===0?1.1:.7;c.stroke();
          }
          if(id==="roots"||id==="fungi"){for(let j=0;j<5;j++){const a=w*(.12+j*.18);c.beginPath();c.moveTo(a,h*.3);c.bezierCurveTo(a-4,h*.52,a+3,h*.75,a+1,h*.95);c.strokeStyle=j%2?"#7d6a47":"#53654b";c.lineWidth=1.5;c.stroke();}}
          if(id==="seep"){const a=w*.58;const wet=c.createLinearGradient(a-4,0,a+4,0);wet.addColorStop(0,"rgba(112,180,167,0)");wet.addColorStop(.5,"rgba(173,222,210,.56)");wet.addColorStop(1,"rgba(112,180,167,0)");c.fillStyle=wet;c.fillRect(a-4,h*.25,8,h*.74);}
        }finally{c.restore();}
        placed.push({x,y,id});
      }
      return {count:placed.length,solid:placed.every(p=>[0,1,2].every(j=>valid(p.x+j,p.y))),types:placed.map(p=>p.id)};
    }
    // Art32: original hand-painted-style scenic recesses, confined to existing solid rock.
    function merCaveLandmark(c,id,x,y,w,h){
      c.save();try{
        c.translate(x,y);c.scale(w/100,h/64);c.beginPath();c.rect(-50,-32,100,64);c.clip();c.lineJoin=c.lineCap="round";
        const shape=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d));};
        const line=(d,col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.stroke(new Path2D(d));};
        const stone=c.createLinearGradient(-24,-30,20,30);stone.addColorStop(0,"#a3a18a");stone.addColorStop(.45,"#607568");stone.addColorStop(1,"#303f39");
        shape("M-48 24 Q-48 -4 -36 -18 Q-24 -30 -5 -29 Q16 -34 37 -17 Q49 -4 48 24 L36 29 -36 29Z",stone);
        shape("M-33 23 Q-39 4 -26 -12 Q-9 -27 12 -22 Q32 -17 34 3 L33 23Z","#283f39");
        shape("M-46 12 Q-39 -8 -29 -14 L-25 -5 -33 12 -42 19Z","#858b75");
        shape("M-31 -16 Q-18 -29 -4 -27 L3 -20 -10 -16 -22 -8Z","#a7a48a");
        shape("M15 -24 Q35 -20 43 -2 L34 4 25 -11 11 -16Z","#748475");
        line("M-44 10 Q-34 -21 -7 -27 M15 -26 Q37 -21 44 2","rgba(210,210,172,.6)",1.4);
        line("M-47 21 Q-24 13 -15 20 M22 17 Q36 10 46 16","#52675b",1.3);
        if(id==="cascade"){
          const water=c.createLinearGradient(-8,0,9,0);water.addColorStop(0,"#4e8c89");water.addColorStop(.45,"#b5dfcd");water.addColorStop(1,"#467c78");
          shape("M-11 -22 Q-7 -10 -10 -1 Q-13 9 -20 17 L15 19 Q9 4 9 -8 L13 -22Z",water);
          for(let j=0;j<4;j++)line("M"+(-8+j*4)+" -20 Q"+(-7+j*4)+" -2 "+(-12+j*5)+" 12","rgba(223,247,228,.55)",.9);
          const pool=c.createRadialGradient(-5,17,1,0,20,31);pool.addColorStop(0,"#9bc7a9");pool.addColorStop(.42,"#508e85");pool.addColorStop(1,"#294e49");
          c.fillStyle=pool;c.beginPath();c.ellipse(0,20,32,8,0,0,Math.PI*2);c.fill();
          for(let j=0;j<3;j++){c.beginPath();c.ellipse(0,19,8+j*8,2+j*1.6,0,0,Math.PI*2);c.strokeStyle="rgba(200,239,220,.53)";c.lineWidth=.65;c.stroke();}
        }else if(id==="rootHall"){
          for(let j=0;j<5;j++){const a=-28+j*14;line("M"+a+" -26 C"+(a+10)+" -13 "+(a-8)+" -1 "+(a+4)+" 23","#80684a",4.4-j*.4);line("M"+(a-1)+" -25 Q"+(a+6)+" -9 "+(a+3)+" 18","#b2a170",.85);}
          for(let j=0;j<12;j++){const a=-31+j*5.5,b=19+Math.sin(j*3)*3;shape("M"+a+" "+b+" q-7 -10 1 -13 q6 5 -1 13Z",j%2?"#719451":"#91a968");}
        }else if(id==="geode"){
          for(const [a,b,k] of [[-21,23,.64],[-10,25,.82],[4,24,1.3],[19,24,.92],[27,25,.53]]){c.save();c.translate(a,b);c.scale(k,k);shape("M-8 0 L-10 -20 0 -35 10 -21 8 0Z","#689fa6");shape("M0 -35 L10 -21 8 0 1 -2Z","#b6e0d1");line("M0 -31 L-4 -18 -2 -5","#d9efdf",1);c.restore();}
        }else if(id==="vestige"){
          for(const a of [-24,21]){shape("M"+(a-6)+" 23 l2 -34 10 -2 2 36Z","#8d8268");line("M"+(a-3)+" -9 l0 28","#c0af87",1.2);for(let y=-4;y<20;y+=8)line("M"+(a-4)+" "+y+" h9","#655f4e",.8);}
          shape("M-36 -12 L-29 -22 -12 -25 -3 -20 9 -25 28 -21 36 -11 29 -7 -29 -7Z","#a39a7c");
          line("M-26 -18 L-11 -20 -6 -15 M6 -18 L15 -20 25 -15","#d1c29b",1.1);
          for(let j=0;j<6;j++)shape("M"+(-30+j*11)+" 25 l-3 -5 5 -2 6 6Z","#746b55");
        }
      }finally{c.restore();}
    }
    function merCaveLandmarks(c,g,T,floor,ent){
      const R=g.length,C=g[0].length,placed=[];
      const kinds=["cascade","rootHall","geode","vestige"];
      const valid=(x,y)=>x>0&&x<C-1&&y>0&&y<R-1&&g[y][x]!==0&&Math.hypot(x-ent.x,y-ent.y)>3&&!sortieProche(x,y,1.5);
      const safe=(x,y)=>[0,1,2].every(j=>[0,1].every(k=>valid(x+j,y+k)))&&[0,1,2].some(j=>g[y+2]?.[x+j]===0);
      const candidates=[];
      for(let y=1;y<R-3;y++)for(let x=1;x<C-3;x++)if(safe(x,y))candidates.push({x,y,key:(x*31+y*47+floor*19)%113});
      candidates.sort((a,b)=>a.key-b.key||a.y-b.y||a.x-b.x);
      for(const p of candidates){
        if(placed.length>=Math.min(4,Math.max(1,Math.floor(R*C/300))))break;
        if(placed.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<7))continue;
        const room=(mine.map.rooms||[]).find(r=>p.x+1>=r.x0-2&&p.x+1<=r.x1+2&&p.y+1>=r.y0-2&&p.y+1<=r.y1+2);
        const themed={inondee:"cascade",lagune:"cascade",mousse:"rootHall",champignons:"rootHall",cristaux:"geode",recif:"geode",abandonnee:"vestige",forge:"vestige"}[room?.theme];
        const id=themed||kinds[(placed.length+(floor<=4?0:2))%4];
        merCaveLandmark(c,id,(p.x+1.5)*T,(p.y+1)*T,T*3,T*2);
        placed.push({x:p.x,y:p.y,id});
      }
      return {count:placed.length,solid:placed.every(p=>safe(p.x,p.y)),types:placed.map(p=>p.id)};
    }
    window.__merCaveLandmark=merCaveLandmark;
    // Room art is composed in normalized coordinates, not one sprite per tile.
    // The production adapter clips each layer against the existing map.
    const merRoomArtPalettes=Object.freeze({
      wild:{rock:["#b5b79a","#74866b","#344b40","#20352e"],floor:["#9b9571","#525b43"],accent:"#a1bb70",focus:"rootHall"},
      crystal:{rock:["#b2c3c4","#63878e","#364f63","#212f48"],floor:["#8b9b9f","#3d505c"],accent:"#b0e8e4",focus:"geode"},
      forgotten:{rock:["#b4a089","#82725d","#55463b","#302d2a"],floor:["#ad9570","#625340"],accent:"#dab47b",focus:"mine"},
      water:{rock:["#a5c1a8","#5a9290","#305d60","#203c45"],floor:["#9eac90","#436863"],accent:"#a5e0d3",focus:"cascade"},
      relic:{rock:["#b8aa8d","#89816d","#514f47","#292d2b"],floor:["#a8997d","#514d43"],accent:"#d8bb82",focus:"vestige"}
    });
    function merRoomArtType(theme,floor,slot){
      return ({mousse:"wild",champignons:"wild",inondee:"water",lagune:"water",cristaux:"crystal",recif:"crystal",obsidienne:"crystal",abandonnee:"forgotten",forge:"forgotten",ossuaire:"relic"})[theme]||["wild","forgotten","water","crystal","relic"][(floor+slot)%5];
    }
    const merRareRooms=Object.freeze({sanctuary:"Sanctuaire des racines",vault:"Cathédrale de cristal",shrine:"Observatoire englouti"});
    function merRareRoomKind(floor,slot,index,count){
      if(floor<6||floor%4!==2||index!==count-1)return null;
      return ["sanctuary","vault","shrine"][(Math.floor(floor/4)+slot)%3];
    }
    function merPaintRareRoom(c,kind,X,Y,W,H){
      if(!merRareRooms[kind])return;
      c.save();try{
        c.translate(X,Y);c.scale(W/300,H/450);c.lineJoin=c.lineCap="round";
        const shape=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d));};
        const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d));};
        const col=kind==="sanctuary"?["#a5b579","#617e55","#2d4639"]:kind==="vault"?["#c1e7df","#6d9fac","#34475f"]:["#d2bd9a","#8a8982","#394f58"];
        const grad=c.createLinearGradient(0,0,0,140);grad.addColorStop(0,col[0]);grad.addColorStop(.4,col[1]);grad.addColorStop(1,col[2]);
        shape("M28 140 Q22 48 78 19 Q150 -20 222 19 Q278 48 272 140 L237 132 Q235 51 150 36 Q65 51 63 132Z",grad);
        line("M39 121 Q37 51 88 28 Q150 -4 212 28 Q263 51 261 121",col[0],2);
        if(kind==="sanctuary"){
          for(const s of [-1,1]){c.save();c.translate(150,0);c.scale(s,1);line("M4 0 C12 24 74 9 77 48 S39 75 54 125","#564e38",14);line("M6 2 C14 24 68 13 73 47 S35 75 52 122","#a6a071",2);for(let j=0;j<7;j++){const x=28+j*10,y=30+Math.sin(j)*8;shape("M"+x+" "+y+" q-10 5 -12 14 q15 -2 12 -14Z","#90ad64");}c.restore();}
          merCaveLandmark(c,"rootHall",150,73,120,88);
        }else if(kind==="vault"){
          for(let j=0;j<9;j++){const x=55+j*23,y=108+Math.sin(j*2)*9,h=30+45*Math.abs(Math.sin(j*1.7));shape("M"+(x-9)+" "+y+" l-4 -"+(h*.64)+" l13 -"+(h*.36)+" l12 "+(h*.39)+" l-4 "+(h*.61)+"Z",j%2?col[1]:col[0]);line("M"+x+" "+(y-h+4)+" L"+(x+2)+" "+(y-5),"#d8f6e8",1.3);}
        }else{
          for(const x of [68,232]){shape("M"+(x-13)+" 125 l3 -78 20 -4 4 82Z",grad);line("M"+(x-6)+" 48 v73",col[0],2);}
          c.beginPath();c.arc(150,62,34,0,Math.PI*2);c.strokeStyle=col[0];c.lineWidth=4;c.stroke();
          c.beginPath();c.arc(150,62,23,0,Math.PI*2);c.strokeStyle=col[1];c.lineWidth=2;c.stroke();
          for(let j=0;j<8;j++){const a=j*Math.PI/4;line("M"+(150+Math.cos(a)*25)+" "+(62+Math.sin(a)*25)+" L"+(150+Math.cos(a)*32)+" "+(62+Math.sin(a)*32),col[0],2);}
          merCaveLandmark(c,"cascade",150,105,110,60);
        }
      }finally{c.restore();}
    }
    // Architectural traces are paint only: this pass shares the existing static wall mask.
    // Seeded grain keeps workshop/live art stable without adding per-frame work.
    function merPaintAbandonedHistory(c,type,rnd){
      const shape=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d));};
      const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d));};
      const timber=type==="forgotten"||type==="wild"||type==="water",stone=type==="relic"||type==="crystal";
      if(!timber&&!stone)return;
      for(const side of [-1,1]){
        c.save();try{
          if(side===1){c.translate(300,0);c.scale(-1,1);}
          if(timber){
            const full=type==="forgotten";
            for(const y of full?[108,236,346]:[228]){
              const w=full?10:7,h=full?74:49,x=19+rnd()*6;
              c.save();try{
                c.translate(x,y);
                shape("M-5 5 L-7 "+(-h)+" L"+(w+4)+" "+(-h-5)+" L"+(w+6)+" 6Z","rgba(20,21,18,.48)");
                shape("M-4 0 L-5 "+(-h)+" L"+(w-1)+" "+(-h-3)+" L"+(w+2)+" 0Z","#69503b");
                shape("M-4 0 L-5 "+(-h)+" L0 "+(-h-2)+" L2 0Z","#a4865c");
                line("M4 -4 L3 "+(-h+5),"#4c3b2d",1.3);
                for(let j=0;j<4;j++){const q=-9-j*h/5;line("M"+(1+rnd()*4)+" "+q+" q-2 -6 0 -12","#95734c",.7);}
                shape("M-7 "+(-h)+" L"+(w+13)+" "+(-h-9)+" L"+(w+16)+" "+(-h-2)+" L-6 "+(-h+8)+"Z","#876747");
                line("M-6 "+(-h+1)+" L"+(w+13)+" "+(-h-7),"#bc9b6b",1.2);
                for(const q of [-h+4,-13]){c.beginPath();c.arc(2,q,1.5,0,Math.PI*2);c.fillStyle="#34352c";c.fill();}
              }finally{c.restore();}
            }
          }
          if(stone||type==="forgotten"){
            const y=stone?173:298, n=stone?5:3;
            for(let j=0;j<n;j++){
              const yy=y+j*13,xx=8+(j%2)*5,w=16+rnd()*7;
              shape("M"+xx+" "+yy+" l"+w+" -2 2 11 -"+(w+2)+" 2Z",j%2?"#777462":"#8b826c");
              line("M"+xx+" "+(yy+1)+" l"+w+" -2","#b2a488",.8);
              line("M"+xx+" "+(yy+12)+" l"+w+" -2","#44473d",1.2);
            }
            if(stone){
              shape("M12 146 L13 117 Q31 93 47 117 L47 146 L40 146 L40 119 Q30 104 20 119 L20 146Z","#8b816d");
              shape("M20 146 V119 Q30 104 40 119 V146Z","#303530");
              line("M13 117 Q31 93 47 117","#b5a68a",1.1);
              for(const yy of [123,134,144])line("M13 "+yy+" h7 M40 "+yy+" h7","#4b4c42",.8);
            }
          }
          if(type==="forgotten"||type==="relic"){
            const x=34,y=83;
            const glow=c.createRadialGradient(x,y,0,x,y,27);glow.addColorStop(0,"rgba(255,190,103,.30)");glow.addColorStop(1,"rgba(255,190,103,0)");
            c.fillStyle=glow;c.fillRect(x-27,y-27,54,54);
            line("M"+x+" "+(y-15)+" v9","#4b4132",1.4);
            shape("M30 78 L38 78 39 89 29 89Z","#514333");
            shape("M32 80 H36 V87 H32Z","#e8ba72");
            line("M29 89 H39 M30 78 H38","#aa8e62",1);
          }
        }finally{c.restore();}
      }
    }
    // Broad structural silhouettes: painted only on solid wall tiles by the caller.
    // Do not add door-shaped openings here; actual exits are rendered by drawMineSorties.
    function merPaintRoomStructure(c,type,seed){
      if(type!=="forgotten"&&type!=="relic")return;
      const stone=type==="relic",variant=(seed>>>0)%3;
      c.save();try{
        const shape=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d));};
        const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d));};
        const grad=(x,y,x2,y2,colors)=>{const a=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a;};
        if(stone){
          // A shallow vaulted ceiling, not a second, non-interactive exit.
          shape("M0 0 H300 V34 Q225 12 150 20 Q75 12 0 34Z",grad(0,0,0,39,["#3a3b32","#696655","#a49a80"]));
          for(let j=0;j<9;j++){
            const x=j*34-2,y=15+11*Math.pow((x-150)/150,2);
            shape("M"+x+" "+y+" l30 -3 3 19 -31 4Z",grad(x,y,x+12,y+22,["#a49a80","#817b66","#514e42"]));
            line("M"+x+" "+y+" l30 -3","#c1b292",1);
          }
          for(const side of [0,1]){
            c.save();try{
              if(side){c.translate(300,0);c.scale(-1,1);}
              const ys=variant===1?[92,260]:[72,214,357];
              for(const y of ys){
                shape("M0 "+(y-24)+" L31 "+(y-18)+" L37 "+(y+70)+" L0 "+(y+78)+"Z","rgba(20,25,22,.55)");
                shape("M0 "+(y-20)+" L19 "+(y-16)+" L21 "+(y+67)+" L0 "+(y+70)+"Z",grad(0,y,22,y,["#a69b83","#8a816b","#514f45"]));
                shape("M19 "+(y-16)+" l12 6 2 72 -12 5Z","#4d4d40");
                for(let j=0;j<6;j++){const q=y-9+j*13;line("M0 "+q+" L20 "+(q+2)+" l12 -4","#49493f",1.3);}
                shape("M0 "+(y-24)+" L27 "+(y-21)+" L31 "+(y-12)+" L0 "+(y-15)+"Z","#a99e84");
                shape("M0 "+(y+61)+" L28 "+(y+60)+" L34 "+(y+70)+" L0 "+(y+74)+"Z","#77725f");
                line("M8 "+(y+8)+" l5 8 -4 9 5 7","#514e43",1.1);
              }
            }finally{c.restore();}
          }
        }else{
          // Worn ceiling truss and deep buttress shadows follow the rock silhouette.
          shape("M0 12 L150 2 300 12 300 34 150 23 0 34Z","rgba(20,19,16,.55)");
          shape("M0 5 L150 0 300 5 300 21 150 15 0 21Z",grad(0,0,0,23,["#a48a61","#836548","#493d30"]));
          line("M0 8 L150 3 300 8","#c2a376",1.5);
          line("M10 15 L120 10 M175 10 L290 15","#624c36",1.2);
          for(const side of [0,1]){
            c.save();try{
              if(side){c.translate(300,0);c.scale(-1,1);}
              const ys=variant===2?[52,196,330]:[42,178,310];
              for(const y of ys){
                shape("M0 "+y+" L27 "+(y+8)+" L31 "+(y+86)+" L0 "+(y+80)+"Z","rgba(20,19,16,.45)");
                shape("M0 "+y+" L13 "+(y+4)+" L15 "+(y+76)+" L0 "+(y+80)+"Z",grad(0,y,16,y,["#ac8a5e","#816345","#4d3e2d"]));
                shape("M0 "+(y+12)+" L37 "+(y-14)+" L41 "+(y-8)+" L8 "+(y+32)+"Z",grad(0,y+20,36,y-14,["#6d5339","#a08255","#554333"]));
                line("M2 "+(y+14)+" L36 "+(y-11),"#bc9b70",1.1);
                line("M5 "+(y+35)+" l2 35","#513f2e",1);
                if(variant===1&&y===ys[1])line("M0 "+(y+51)+" l9 -6 -4 13 9 4","#302b23",1.7);
                for(const q of [y+20,y+65]){c.beginPath();c.arc(7,q,1.8,0,Math.PI*2);c.fillStyle="#3d3b31";c.fill();}
              }
            }finally{c.restore();}
          }
        }
      }finally{c.restore();}
    }
    function merPaintRoomArt(c,type,X,Y,W,H,seed,layer){
      const p=merRoomArtPalettes[type]||merRoomArtPalettes.wild;let v=seed>>>0;
      const rnd=()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296);
      c.save();try{
        c.translate(X,Y);c.scale(W/300,H/450);c.lineJoin=c.lineCap="round";
        const shape=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d));};
        const line=(d,col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.stroke(new Path2D(d));};
        const grad=(x,y,x2,y2,colors)=>{const a=c.createLinearGradient(x,y,x2,y2);colors.forEach((col,i)=>a.addColorStop(i/(colors.length-1),col));return a;};
        if(layer==="floor"){
          // Subtle broad colour fields, never physical features on walkable floor.
          c.globalAlpha*=.55;
          const ground=c.createRadialGradient(150,238,12,150,238,215);ground.addColorStop(0,p.floor[0]);ground.addColorStop(1,p.floor[1]);c.fillStyle=ground;c.fillRect(0,0,300,450);
          for(let i=0;i<18;i++){const a=rnd()*Math.PI*2,x=150+Math.cos(a)*(92+rnd()*60),y=230+Math.sin(a)*(128+rnd()*80),w=12+rnd()*24;c.beginPath();c.ellipse(x,y,w,3+rnd()*7,a*.4,0,Math.PI*2);const wash=c.createRadialGradient(x,y,0,x,y,w);wash.addColorStop(0,(i%2?p.floor[1]:p.floor[0])+"a0");wash.addColorStop(1,(i%2?p.floor[1]:p.floor[0])+"00");c.fillStyle=wash;c.fill();}
          // Broad irregular earth washes and fine gravel, all baked into the cache.
          for(let j=0;j<42;j++){
            const x=22+rnd()*256,y=40+rnd()*380,w=6+rnd()*22,h=2+rnd()*7;
            const wash=c.createRadialGradient(x,y,0,x,y,w);wash.addColorStop(0,(j%2?p.floor[0]:p.floor[1])+"70");wash.addColorStop(1,(j%2?p.floor[0]:p.floor[1])+"00");
            c.fillStyle=wash;c.beginPath();c.ellipse(x,y,w,h,rnd()-.5,0,Math.PI*2);c.fill();
          }
          if(type==="forgotten"||type==="relic"){
            // Faint dust and masonry fragments at the margins, not fake walkable objects.
            for(let i=0;i<12;i++){
              const x=i%2?54+rnd()*22:224+rnd()*22,y=103+rnd()*290,w=3+rnd()*9;
              line("M"+x+" "+y+" l"+w+" -1",p.rock[0],.85);
            }
          }
          c.globalAlpha*=.65;
          for(let i=0;i<9;i++){const side=i%2?1:-1,x=150+side*(85+rnd()*44),y=55+rnd()*340;line("M"+x+" "+y+" q"+(-side*13)+" -8 "+(-side*22)+" -3 l"+(-side*10)+" 9",p.rock[2],.9);}
          return;
        }
        // Cohesive broad silhouettes with rounded bevels and asymmetrical faces.
        // One continuous rock mass, with broad pigment bands rather than per-tile seams.
        c.fillStyle=grad(0,0,300,450,[p.rock[2],p.rock[3],p.rock[2]]);c.fillRect(0,0,300,450);
        for(let j=0;j<14;j++){
          const y=j*33+12+rnd()*13,x=20+rnd()*240;
          const wash=c.createRadialGradient(x,y,0,x,y,60+rnd()*40);
          wash.addColorStop(0,p.rock[1]+"55");wash.addColorStop(1,p.rock[1]+"00");
          c.fillStyle=wash;c.fillRect(0,y-90,300,180);
          line("M0 "+y+" Q70 "+(y-14)+" 145 "+(y+5)+" T300 "+(y-7),p.rock[3]+"70",2);
        }
        shape("M0 0 H300 V105 Q260 84 235 96 Q197 59 164 83 Q116 56 77 91 Q42 80 0 111Z",grad(0,0,0,125,[p.rock[1],p.rock[2],p.rock[3]]));
        shape("M0 0 H118 Q109 32 72 49 Q66 76 41 92 Q49 142 30 180 Q48 233 21 267 Q40 320 0 348Z",grad(0,75,70,130,[p.rock[0],p.rock[1],p.rock[2]]));
        shape("M300 0 H198 Q200 27 233 47 Q250 69 255 105 Q239 157 270 186 Q250 230 281 274 Q260 331 300 368Z",grad(230,40,300,150,[p.rock[1],p.rock[2],p.rock[3]]));
        // Oversized slabs along both sides, with irregular curved ridges rather than square tiles.
        for(const side of [-1,1]){
          c.save();try{if(side===1){c.translate(300,0);c.scale(-1,1);}
            for(let j=0;j<7;j++){
              const y=30+j*59+(rnd()-.5)*17,w=33+rnd()*29,h=53+rnd()*17;
              const d="M-9 "+(y-h*.34)+" Q"+(w*.25)+" "+(y-h*.56)+" "+(w*.76)+" "+(y-h*.3)+" Q"+w+" "+y+" "+(w*.7)+" "+(y+h*.35)+" Q"+(w*.35)+" "+(y+h*.53)+" -9 "+(y+h*.38)+"Z";
              shape(d,grad(0,y-h*.4,w,y+h*.45,[p.rock[0],p.rock[1],p.rock[2]]));line("M2 "+(y-h*.28)+" Q"+(w*.43)+" "+(y-h*.49)+" "+(w*.73)+" "+(y-h*.2),p.rock[0],1.3);
              line("M"+(w*.7)+" "+(y+h*.35)+" Q"+(w*.23)+" "+(y+h*.48)+" 0 "+(y+h*.29),p.rock[3],2);
              if(type==="wild"||type==="water"){for(let n=0;n<3;n++){const q=8+rnd()*w*.45;shape("M"+q+" "+(y-12)+" q-7 -10 1 -13 q8 5 -1 13Z",p.accent);}}
            }
          }finally{c.restore();}
        }
        // One unmistakable focal point at the upper end of each scene.
        if(p.focus==="mine"){
          shape("M60 99 Q61 22 150 10 Q240 24 240 99Z",grad(60,12,240,100,[p.rock[0],p.rock[2],p.rock[3]]));
          // A boarded-off extraction face, never a fake open exit.
          shape("M94 105 V46 L150 25 207 47 V105Z",grad(94,35,207,105,["#77674e","#554936","#342e26"]));
          for(let x=98;x<206;x+=12){const y=46-Math.max(0,22-Math.abs(x-150)*.42);line("M"+x+" "+y+" V105","#342c23",1.3);}
          line("M97 70 H204 M97 92 H204","#3d352a",4);
          for(const x of [88,204]){shape("M"+(x-8)+" 105 L"+(x-5)+" 43 "+(x+10)+" 37 "+(x+10)+" 105Z","#846346");line("M"+(x-3)+" 48 v52","#c0a077",2);}
          shape("M77 36 L150 17 220 36 218 48 150 30 80 48Z","#a98a60");
          line("M105 102 L123 58 M197 102 L178 58","#89847b",3);
          for(let j=0;j<5;j++){const y=65+j*8;line("M"+(122-j*3)+" "+y+" H"+(178+j*3),"#80694f",3);}
          shape("M130 75 L172 75 180 94 122 94Z","#8b7458");line("M124 92 H179","#c7a677",2);
          for(const x of [133,169]){c.beginPath();c.arc(x,96,5,0,Math.PI*2);c.fillStyle="#423c31";c.fill();}
          for(const x of [78,222]){const glow=c.createRadialGradient(x,67,0,x,67,18);glow.addColorStop(0,"rgba(255,209,127,.65)");glow.addColorStop(1,"rgba(255,209,127,0)");c.fillStyle=glow;c.fillRect(x-18,49,36,36);c.fillStyle="#f1ca8a";c.fillRect(x-2,63,4,8);}
        }else merCaveLandmark(c,p.focus,150,54,204,108);
        merPaintRoomStructure(c,type,seed);
        merPaintAbandonedHistory(c,type,rnd);
        // Long, fine contours bind the top and side masses.
        line("M0 107 Q36 85 55 56 Q83 22 116 25 M300 101 Q265 78 245 51 Q220 21 188 23",p.rock[0],1.8);
        if(type==="wild"){for(let j=0;j<4;j++){const x=28+j*80;line("M"+x+" 0 q-13 25 8 42 t-4 44","#706047",3.2);line("M"+(x-1)+" 0 q-13 25 8 42","#ac986b",.8);}}
      }finally{c.restore();}
    }
    function merRoomArtMask(c,g,r,T,layer,reserved){
      const xa=Math.max(1,r.x0-1),xb=Math.min(g[0].length-2,r.x1+1),ya=Math.max(1,r.y0-2),yb=Math.min(g.length-2,r.y1+1);
      let n=0;c.beginPath();
      for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){
        const open=g[y][x]===0;
        if(reserved(x,y))continue;
        if(layer==="floor"?(!open||x<r.x0||x>r.x1||y<r.y0||y>r.y1):open)continue;
        c.rect(x*T,y*T,T,T);n++;
      }
      c.clip();return n;
    }
    const merRoomAir=Object.freeze({
      wild:{rgb:"184,219,140",strength:.28},crystal:{rgb:"148,219,239",strength:.34},forgotten:{rgb:"255,195,112",strength:.29},water:{rgb:"142,223,213",strength:.31},relic:{rgb:"238,202,145",strength:.30}
    });
    function merPaintRoomMotion(c,type,X,Y,W,H,phase){
      c.save();try{
        c.translate(X,Y);c.scale(W/300,H/450);c.lineCap="round";
        // Animated material accents correspond to the same focal painter geometry.
        if(type==="water"){
          c.beginPath();c.rect(111,13,78,87);c.clip();
          for(let j=0;j<7;j++){const x=130+j*6,y=19+((phase*27+j*11)%65+65)%65;c.strokeStyle="rgba(226,250,231,.42)";c.lineWidth=1.1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-1,y+5,x-3,y+11);c.stroke();}
          for(let j=0;j<3;j++){const q=((phase*.62+j/3)%1+1)%1;c.globalAlpha=(1-q)*.58;c.strokeStyle="#c7ebe1";c.lineWidth=1;c.beginPath();c.ellipse(150,88,9+q*45,2+q*7,0,0,Math.PI*2);c.stroke();}
        }else if(type==="wild"){
          for(let j=0;j<4;j++){const x=67+j*52,len=28+j*4,dx=Math.sin(phase*.75+j)*3;c.beginPath();c.moveTo(x,4);c.bezierCurveTo(x-6,15,x+dx+7,len*.66,x+dx,len);c.strokeStyle="#5c6242";c.lineWidth=2.6;c.stroke();c.strokeStyle="#9aa373";c.lineWidth=.65;c.stroke();
            c.fillStyle="#899e60";c.beginPath();c.moveTo(x+dx,len);c.quadraticCurveTo(x+dx-12,len-3,x+dx-8,len-11);c.quadraticCurveTo(x+dx+2,len-7,x+dx,len);c.fill();}
          for(let j=0;j<5;j++){const x=75+j*36+Math.sin(phase*.6+j)*7,y=37+Math.cos(phase*.8+j*2)*9;c.globalAlpha=.35+.26*Math.sin(phase*1.6+j);c.fillStyle="#e1eead";c.beginPath();c.arc(x,y,1.3,0,Math.PI*2);c.fill();}
        }else if(type==="crystal"){
          for(let j=0;j<4;j++){const x=104+j*29,y=47+Math.sin(j*2.7)*16,p=Math.max(0,Math.sin(phase*1.3+j*2.1));if(p<.7)continue;c.globalAlpha=(p-.7)*2;c.strokeStyle="#e5fff3";c.lineWidth=.8;c.beginPath();c.moveTo(x-3,y);c.lineTo(x+3,y);c.moveTo(x,y-3);c.lineTo(x,y+3);c.stroke();}
        }else{
          for(let j=0;j<5;j++){const x=72+j*37+Math.sin(phase*.44+j)*6,y=18+((phase*(2+j*.2)+j*13)%70+70)%70;c.globalAlpha=.2+.12*Math.sin(phase+j);c.fillStyle=type==="forgotten"?"#f2d5a5":"#e7d3e9";c.fillRect(x,y,1,1.4);}
        }
      }finally{c.restore();}
    }
    function merRoomAtmosphere(c){
      if(!window.__merLiveArtPreview||!isMainMine()||!mine.room)return;
      const r=mine.room,T=MT_TILE,type=r.theme?merRoomArtType(r.theme,mine.floor,r.slot||0):(r.artType||merRoomArtType(r.theme,mine.floor,r.slot||0)),X=(r.x0-1)*T,Y=(r.y0-2)*T,W=(r.x1-r.x0+3)*T,H=(r.y1-r.y0+4)*T;
      // Use the same wall mask as the cached painter; dynamic accents cannot obscure combat.
      c.save();try{
        merRoomArtMask(c,mine.map.g,r,T,"wall",(x,y)=>sortieProche(x,y,1.6)||Math.hypot(x-mine.map.ent.x,y-mine.map.ent.y)<1.9||eauDonjonT(x,y));
        merPaintRoomMotion(c,type,X,Y,W,H,gameTime);
      }finally{c.restore();}
    }
    function merRoomAmbient(){if(!window.__merLiveArtPreview||!isMainMine()||!mine.room)return null;const r=mine.room,type=r.theme?merRoomArtType(r.theme,mine.floor,r.slot||0):(r.artType||merRoomArtType(r.theme,mine.floor,r.slot||0));return merRoomAir[type];}
    window.__merRoomMotionPreview=(c,type,phase)=>{c.save();try{merPaintRoomMotion(c,type,24,24,240,360,phase);}finally{c.restore();}};
    // Trace actual wall/floor interfaces, joining contiguous edges into organic rock ribbons.
    // Corners are rounded only in the painter: the grid and collision footprint are untouched.
    function merRoomEdgeRuns(g,r,reserved){
      const edges=[],key=(x,y)=>x+","+y,open=(x,y)=>g[y]?.[x]===0;
      for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++){
        if(!open(x,y)||reserved(x,y))continue;
        for(const [dx,dy,a,b] of [[0,-1,[x,y],[x+1,y]],[1,0,[x+1,y],[x+1,y+1]],[0,1,[x+1,y+1],[x,y+1]],[-1,0,[x,y+1],[x,y]]]){
          if(g[y+dy]?.[x+dx]!==1||reserved(x+dx,y+dy))continue;
          edges.push({a,b,used:false});
        }
      }
      const next=new Map(),incoming=new Set();
      for(const e of edges){const k=key(...e.a);if(!next.has(k))next.set(k,[]);next.get(k).push(e);incoming.add(key(...e.b));}
      const runs=[];
      for(const first of [...edges.filter(e=>!incoming.has(key(...e.a))),...edges]){
        if(first.used)continue;
        const pts=[first.a];let e=first;
        while(e&&!e.used){e.used=true;pts.push(e.b);e=(next.get(key(...e.b))||[]).find(q=>!q.used);}
        if(pts.length>1)runs.push(pts);
      }
      return runs;
    }
    function merPaintRoomEdges(c,g,r,T,type,seed,reserved,finish=true){
      const p=merRoomArtPalettes[type]||merRoomArtPalettes.wild,runs=merRoomEdgeRuns(g,r,reserved);
      let count=0,maxRun=0;
      c.save();try{
        c.lineCap=c.lineJoin="round";
        for(const pts of runs){
          count+=pts.length-1;maxRun=Math.max(maxRun,pts.length-1);
          const path=new Path2D(),jitter=(x,y)=>Math.sin(x*17.3+y*29.1+seed*.013)*T*.055;
          const P=pts.map(([x,y])=>[x*T+jitter(x,y),y*T+jitter(y,x)]);
          path.moveTo(...P[0]);
          if(finish){for(let j=1;j<P.length-1;j++){const a=P[j-1],b=P[j],d=P[j+1];path.lineTo(b[0]+(a[0]-b[0])*.25,b[1]+(a[1]-b[1])*.25);path.quadraticCurveTo(b[0],b[1],b[0]+(d[0]-b[0])*.25,b[1]+(d[1]-b[1])*.25);}}else for(let j=1;j<P.length-1;j++)path.lineTo(...P[j]);
          path.lineTo(...P[P.length-1]);
          // Soft contact band straddles the collision edge, not the playable centre.
          for(const [w,col] of [[.85,"rgba(20,25,22,.12)"],[.55,"rgba(25,31,26,.17)"],[.32,"rgba(30,37,30,.20)"],[.16,p.rock[2]+"a0"],[.035,p.rock[0]+"45"]]){
            c.lineWidth=T*w;c.strokeStyle=col;c.stroke(path);
          }
          if(!finish)continue;
          // Uneven cross-cell striations with tapered shadow and a narrow highlight.
          for(let j=1;j<P.length-1;j+=2){
            const a=P[j-1],b=P[j],d=P[j+1],dx=d[0]-a[0],dy=d[1]-a[1],len=Math.hypot(dx,dy)||1;
            const nx=-dy/len,ny=dx/len,tx=dx/len,ty=dy/len,k=.22+.12*Math.abs(Math.sin(seed+j*3.1));
            const x=b[0]-nx*T*.06,y=b[1]-ny*T*.06;
            c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-nx*T*.16+tx*T*.08,y-ny*T*.16+ty*T*.08,x-nx*T*k,y-ny*T*k);c.strokeStyle=p.rock[3]+"b0";c.lineWidth=T*.055;c.stroke();
            c.strokeStyle=p.rock[0]+"65";c.lineWidth=T*.022;c.stroke();
            if((type==="wild"||type==="water")&&j%4===1){const u=x+nx*T*.12,v=y+ny*T*.12;const moss=c.createRadialGradient(u,v,0,u,v,T*.30);moss.addColorStop(0,p.accent+"72");moss.addColorStop(1,p.accent+"00");c.fillStyle=moss;c.beginPath();c.ellipse(u,v,T*.30,T*.16,Math.atan2(ty,tx),0,Math.PI*2);c.fill();}
          }
        }
      }finally{c.restore();}
      return {runs:runs.length,edges:count,maxRun};
    }
    window.__merRoomEdgesPreview=(c,type,finish)=>{const T=24,r={x0:2,x1:9,y0:3,y1:14},g=Array.from({length:17},()=>Array(12).fill(1));merApplyRoomShape(g,r,type);const p=merRoomArtPalettes[type];c.save();try{c.fillStyle=p.rock[2];c.fillRect(0,0,288,408);c.save();merRoomArtMask(c,g,r,T,"floor",()=>false);c.fillStyle=p.floor[1];c.fillRect(0,0,288,408);merPaintRoomArt(c,type,24,24,240,360,127,"floor");c.restore();merPaintRoomEdges(c,g,r,T,type,127,()=>false,finish);}finally{c.restore();}};
    function merComposeMineRooms(c,g,T,floor,ent){
      const info=[];
      const rooms=mine.map.rooms||[];
      for(const [index,r] of rooms.entries()){
        const rare=merRareRoomKind(floor,r.slot||0,index,rooms.length);
        const type=r.theme?merRoomArtType(r.theme,floor,r.slot||0):(r.artType||merRoomArtType(r.theme,floor,r.slot||0)),X=(r.x0-1)*T,Y=(r.y0-2)*T,W=(r.x1-r.x0+3)*T,H=(r.y1-r.y0+4)*T;
        const seed=floor*7919+(r.slot||0)*103;
        const reserved=(x,y)=>sortieProche(x,y,1.6)||Math.hypot(x-ent.x,y-ent.y)<1.9||eauDonjonT(x,y);
        const entry={type,slot:r.slot,rare,wall:0,floor:0,continuous:true};
        for(const layer of ["wall","floor"]){c.save();try{
          // Pigment is not an obstacle: no square holes under rocks, ladders or columns.
          entry[layer]=merRoomArtMask(c,g,r,T,layer,layer==="floor"?(x,y)=>eauDonjonT(x,y):reserved);
          merPaintRoomArt(c,type,X,Y,W,H,seed,layer);
          if(rare&&layer==="wall")merPaintRareRoom(c,rare,X,Y,W,H);
        }finally{c.restore();}}
        entry.boundary=merPaintRoomEdges(c,g,r,T,type,seed,reserved);
        info.push(entry);
      }
      return info;
    }
    window.__merRoomArtPreview=(c,type,finish,rare=null)=>{
      // Representative room template, explicitly not a screenshot of a generated floor.
      const T=24,r={x0:2,x1:9,y0:3,y1:14},g=Array.from({length:17},(_,y)=>Array.from({length:12},(_,x)=>x>=2&&x<=9&&y>=3&&y<=14&&!(Math.abs(x-5.5)>2.6&&(y<5||y>12))?0:1));
      const p=merRoomArtPalettes[type]||merRoomArtPalettes.wild;
      if(finish)merApplyRoomShape(g,r,type);
      c.save();try{
        c.fillStyle=p.rock[3];c.fillRect(0,0,288,408);
        c.save();merRoomArtMask(c,g,r,T,"floor",()=>false);c.fillStyle=p.floor[1];c.fillRect(0,0,288,408);if(finish)merPaintRoomArt(c,type,24,24,240,360,127,"floor");c.restore();
        c.save();merRoomArtMask(c,g,r,T,"wall",()=>false);c.fillStyle=p.rock[2];c.fillRect(0,0,288,408);
        if(finish){merPaintRoomArt(c,type,24,24,240,360,127,"wall");if(rare)merPaintRareRoom(c,rare,24,24,240,360);}
        else for(let y=1;y<16;y++)for(let x=1;x<11;x++)if(g[y][x])window.__merCaveMotif(c,"strata",(x+.5)*T,(y+.5)*T,T,.8);
        c.restore();
        if(finish)merPaintRoomEdges(c,g,r,T,type,127,()=>false);
      }finally{c.restore();}
    };
    if(new URLSearchParams(location.search).get("test")==="1")window.__merRareRoomPlan=merRareRoomKind;
    function merCaveFrontAlpha(o,x,y){
      const d=Math.max(Math.abs(x-o.x)/(o.w+12),Math.abs(y-(o.y+o.h*.45))/(o.h*.55+12));
      const t=Math.max(0,Math.min(1,(d-.65)/.55));return .22+.78*t*t*(3-2*t);
    }
    if(new URLSearchParams(location.search).get("test")==="1")window.__merCaveFrontAlpha=merCaveFrontAlpha;
    function merWildMineSurface(c,g,T,floor,ent){
      const rows=g.length,cols=g[0].length,shallow=floor<=4,counts={walls:0,roots:0,wet:0,motifs:0,themes:{}};
      const h=(x,y,n=0)=>{const a=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return a-Math.floor(a);};
      counts.floorDetail=0;
      c.save();try{
        c.lineCap=c.lineJoin="round";
        for(let y=1;y<rows-1;y++)for(let x=1;x<cols-1;x++){
          const X=x*T,Y=y*T,open=g[y][x]===0;
          if(open){
            // Fine damp pigment on floor edges only, away from entry and exits.
            if(Math.hypot(x-ent.x,y-ent.y)<3||sortieProche(x,y,1.3)||eauDonjonT(x,y))continue;
            // Low-contrast, non-interactive strata painted at the edge, never at the center of the corridor.
            if(h(x,y,44)<.19){const edge=[[0,-1],[-1,0],[1,0],[0,1]].find(([dx,dy])=>g[y+dy][x+dx]!==0);if(edge){const a=X+T*(.5+edge[0]*.37),b=Y+T*(.5+edge[1]*.37);c.save();try{c.beginPath();c.rect(X+1,Y+1,T-2,T-2);c.clip();c.translate(a,b);c.rotate(Math.atan2(edge[1],edge[0])+Math.PI/2);for(let n=0;n<3;n++){const q=(n-1)*T*.14,k=T*(.05+.035*h(x,y,n+50));fillMineShape(c,[[q-k,1],[q-k*.5,-k],[q+k*.5,-k*.8],[q+k,0],[q+k*.2,k*.5]],"rgba(55,63,53,.28)");c.strokeStyle="rgba(190,178,142,.27)";c.lineWidth=.5;c.beginPath();c.moveTo(q-k*.5,-k);c.lineTo(q+k*.5,-k*.8);c.stroke();}}finally{c.restore();}counts.floorDetail++;}}
            if(h(x,y,9)>.24)continue;
            const side=[[0,-1],[-1,0],[1,0],[0,1]].find(([dx,dy])=>g[y+dy][x+dx]!==0);
            if(!side)continue;
            const px=X+T*(.5+side[0]*.32),py=Y+T*(.5+side[1]*.32),r=T*.25;
            c.save();c.beginPath();c.rect(X+1,Y+1,T-2,T-2);c.clip();
            const wet=c.createRadialGradient(px,py,.3,px,py,r);wet.addColorStop(0,shallow?"rgba(96,148,121,.30)":"rgba(115,155,158,.23)");wet.addColorStop(1,"rgba(81,123,111,0)");c.fillStyle=wet;c.fillRect(px-r,py-r,2*r,2*r);
            c.strokeStyle="rgba(179,207,181,.25)";c.lineWidth=.55;c.beginPath();c.moveTo(px-r*.55,py);c.quadraticCurveTo(px,py-r*.3,px+r*.38,py+.5);c.stroke();c.restore();counts.wet++;continue;
          }
          if(![g[y-1][x],g[y+1][x],g[y][x-1],g[y][x+1]].includes(0))continue;
          c.save();try{
            // Clip each material layer to the wall cell. Never extend into the walkable passage.
            c.beginPath();c.rect(X+.25,Y+.25,T-.5,T-.5);c.clip();
            const shade=c.createLinearGradient(X,Y,X+T,Y+T);shade.addColorStop(0,"rgba(213,205,172,.17)");shade.addColorStop(.52,"rgba(98,132,110,.06)");shade.addColorStop(1,"rgba(23,39,35,.27)");
            c.fillStyle=shade;c.fillRect(X,Y,T,T);counts.walls++;
            if(g[y+1][x]===0&&h(x,y,31)<.22&&!sortieProche(x,y,1.5)){const room=(mine.map.rooms||[]).find(r=>x>=r.x0-1&&x<=r.x1+1&&y>=r.y0-1&&y<=r.y1+1);const id=merCaveMotifForTheme(room?.theme,floor,x,y);merCaveMotif(c,id,X+T*.5,Y+T*.5,T*.96,.78);counts.motifs++;counts.themes[id]=(counts.themes[id]||0)+1;}
            for(let j=0;j<2;j++){
              const px=X+T*(.18+.32*h(x,y,j+1)),py=Y+T*(.22+j*.38+.12*h(x,y,j+3)),w=T*(.32+.24*h(x,y,j+5));
              c.strokeStyle="rgba(24,36,32,.34)";c.lineWidth=1;c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+w*.45,py-2,px+w,py+1);c.stroke();
              c.strokeStyle="rgba(219,219,182,.24)";c.lineWidth=.5;c.beginPath();c.moveTo(px,py-1);c.quadraticCurveTo(px+w*.45,py-3,px+w,py);c.stroke();
            }
            if(shallow&&g[y+1][x]===0&&h(x,y,13)<.27){
              const px=X+T*(.28+.44*h(x,y,14)),py=Y+T*.13;
              const moss=c.createRadialGradient(px,py,0,px,py,T*.46);moss.addColorStop(0,"rgba(116,155,80,.48)");moss.addColorStop(1,"rgba(65,102,58,0)");c.fillStyle=moss;c.fillRect(X,Y,T,T);
              for(let j=0;j<3;j++){
                const k=px+(j-1)*T*.12,len=T*(.52+.22*h(x,y,j+20)),b=(j-1)*T*.10;
                c.strokeStyle="#6a5942";c.lineWidth=1.5;c.beginPath();c.moveTo(k,py);c.bezierCurveTo(k+b,py+len*.28,k-b,py+len*.68,k+b,py+len);c.stroke();
                c.strokeStyle="rgba(183,165,112,.65)";c.lineWidth=.45;c.beginPath();c.moveTo(k-.6,py);c.bezierCurveTo(k+b-.6,py+len*.28,k-b-.6,py+len*.68,k+b-.6,py+len);c.stroke();
              }
              counts.roots++;
            }
          }finally{c.restore();}
        }
      }finally{c.restore();}
      return counts;
    }
    function buildMineCache() {
      const C = mine.cols,
        Rw = mine.rows,
        T = MT_TILE,
        Z = MINE_ZONES[mine.map.z],
        width = C * T,
        height = Rw * T;
      const density = DPR > 1.5 ? 2.5 : 2;
      const cv = document.createElement("canvas");
      cv.width = width * density;
      cv.height = height * density;
      const c = cv.getContext("2d"),
        g = mine.map.g,
        R = mineRandom(mine.floor * 31 + 7);
      c.scale(density, density);
      mine.scenery = null;
      mine.solides = [];
      if (isMainMine()) {
        mine.scenery = buildMainMineScenery(c, width, height, g, R);
{c.save();const rows=g.length,cols=g[0].length,tw=width/cols,th=height/rows;for(let yy=1;yy<rows-1;yy++)for(let xx=1;xx<cols-1;xx++){if(!g[yy][xx]||g[yy][xx-1]&&g[yy][xx+1]&&g[yy-1][xx]&&g[yy+1][xx])continue;const seed=(Math.sin(xx*127.1+yy*311.7)*43758.5453)%1;if(Math.abs(seed)>.22)continue;const px=(xx+.5)*tw,py=(yy+.7)*th,k=Math.min(tw,th)*.45;const deep=mine.floor>=7;for(let j=0;j<7;j++){const ang=(j-3)*.36,dx=Math.sin(ang)*k,dy=-Math.cos(ang)*k;const gr=c.createLinearGradient(px,py,px+dx,py+dy);gr.addColorStop(0,deep?"#284b59":"#304b2c");gr.addColorStop(1,deep?"#83c9bb":"#8ca85b");c.fillStyle=gr;c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+dx*.2-k*.16,py+dy*.65,px+dx,py+dy);c.quadraticCurveTo(px+dx*.7+k*.12,py+dy*.5,px,py);c.fill();}}c.restore();}

