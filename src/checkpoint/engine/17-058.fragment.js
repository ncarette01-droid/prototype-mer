        used = mine.reliefUsed || new Set(),
        RC = mineReliefColors(),
        ent = mine.map.ent;
      const open = (x, y) => x >= 0 && y >= 0 && x < C && y < H && g[y][x] === 0;
      const freeT = (x, y) =>
        open(x, y) &&
        !used.has(y * C + x) &&
        Math.hypot(x - ent.x, y - ent.y) >= 3 &&
        !mine.rocks.some(
          (r) => Math.abs(r.x - (x + 0.5) * T) < T * 0.7 && Math.abs(r.y - (y + 0.5) * T) < T * 0.7,
        );
      const cells = [],
        faces = [];
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < C - 1; x++) {
          if (sortieProche(x, y)) continue;
          if (open(x, y)) cells.push([x, y]);
          else if (open(x, y + 1)) faces.push([x, y]);
        }
      const pick = (L, ok) => {
        for (let k = 0; k < 50; k++) {
          const q = L[Math.floor(R() * L.length)];
          if (q && (!ok || ok(q))) return q;
        }
        return null;
      };
      const glow = [];
      // Stable room-specific accents on wall faces; no new obstacles.
      const rooms=mine.map.rooms||[];
      for(const [x,y] of faces){
        const ri=rooms.findIndex(q=>x>=q.x0&&x<=q.x1&&y>=q.y0-1&&y<=q.y1);
        if(ri<0||R()>.26)continue;
        const X=(x+.5)*T,Y=(y+.8)*T,kind=(ri+mine.floor)%3;
        c.save();c.translate(X,Y);
        if(kind===0){
          for(let j=0;j<3;j++){c.strokeStyle="rgba(90,116,69,.65)";c.lineWidth=1.5;c.beginPath();c.moveTo(j*4-4,-T*.35);c.quadraticCurveTo(j*4-8,-2,j*4-2,T*.22);c.stroke();}
        }else if(kind===1){
          for(let j=0;j<3;j++){const h=4+R()*7;c.fillStyle=j%2?"#648d99":"#9cc5cb";c.beginPath();c.moveTo(j*4-7,0);c.lineTo(j*4-5,-h);c.lineTo(j*4-2,-h*.6);c.lineTo(j*4-2,0);c.fill();}
        }else{
          c.fillStyle="#594333";c.fillRect(-T*.3,-T*.22,T*.6,3);c.fillStyle="#987653";c.fillRect(-T*.3,-T*.22,T*.6,1);
        }
        c.restore();
      }
      if (z === 0 || z === 6) {
        // ruissellements sur les parois, mousse au pied des murs
        for (const [x, y] of faces) {
          if (R() > 0.22) continue;
          const X = x * T + 4 + R() * (T - 8),
            Y = y * T + T * 0.25;
          const L = T * 0.7 + R() * 6;
          c.strokeStyle = "rgba(150,205,225,.35)";
          c.lineWidth = 1.1;
          c.beginPath();
          c.moveTo(X, Y);
          c.bezierCurveTo(X + 1.5, Y + L * 0.3, X - 1.5, Y + L * 0.6, X + 0.5, Y + L);
          c.stroke();
          c.fillStyle = "rgba(190,230,245,.45)";
          c.beginPath();
          c.ellipse(X + 0.5, Y + L + 1.5, 2.5, 1, 0, 0, 7);
          c.fill();
        }
        for (let k = 0; k < 14; k++) {
          const q = pick(cells, ([x, y]) => freeT(x, y) && !open(x, y - 1));
          if (!q) break;
          const [x, y] = q;
          const X = x * T + T / 2,
            Y = y * T + 7;
          for (let i = 0; i < 6; i++) {
            c.fillStyle = i % 2 ? "rgba(90,140,80,.55)" : "rgba(120,170,95,.5)";
            c.beginPath();
            c.ellipse(X + (R() - 0.5) * 16, Y + R() * 5, 2.5 + R() * 3, 1.4 + R() * 1.6, 0, 0, 7);
            c.fill();
          }
        }
        if (z === 6)
          for (let k = 0; k < 5; k++) {
            const q = pick(cells, ([x, y]) => freeT(x, y));
            if (!q) break;
            const [x, y] = q;
            used.add(y * C + x);
            const X = x * T + T / 2,
              Y = y * T + T / 2;
            c.fillStyle = "rgba(0,0,0,.3)";
            c.beginPath();
            c.ellipse(X + 2, Y + 5, 10, 3.5, 0, 0, 7);
            c.fill();
            c.fillStyle = "#919990";
            c.fillRect(X - 8, Y - 3, 16, 7);
            c.fillStyle = "#b4bcb2";
            c.fillRect(X - 8, Y - 5, 16, 3);
            c.strokeStyle = "rgba(0,0,0,.3)";
            c.lineWidth = 0.7;
            for (let i = -6; i <= 6; i += 4) {
              c.beginPath();
              c.moveTo(X + i, Y - 4);
              c.lineTo(X + i, Y + 3);
              c.stroke();
            }
          }
      }
      if (z === 1) {
        // fossiles et coraux
        for (let k = 0; k < 12; k++) {
          const q = pick(cells, ([x, y]) => freeT(x, y));
          if (!q) break;
          const [x, y] = q;
          const X = x * T + 4 + R() * (T - 8),
            Y = y * T + 4 + R() * (T - 8),
            r = 3 + R() * 3;
          c.strokeStyle = "rgba(235,215,200,.55)";
          c.lineWidth = 1;
          c.beginPath();
          for (let a = 0; a < 12; a += 0.3) {
            const rr = r * (1 - a / 14);
            const px = X + Math.cos(a) * rr,
              py = Y + Math.sin(a) * rr * 0.75;
            a ? c.lineTo(px, py) : c.moveTo(px, py);
          }
          c.stroke();
        }
        for (let k = 0; k < 10; k++) {
          const q = pick(cells, ([x, y]) => freeT(x, y) && !open(x, y - 1));
          if (!q) break;
          const [x, y] = q;
          used.add(y * C + x);
          const X = x * T + T / 2 + (R() - 0.5) * 8,
            Y = y * T + 9,
            col = R() < 0.5 ? "#d48f91" : "#e6b295";
          c.fillStyle = "rgba(0,0,0,.3)";
          c.beginPath();
          c.ellipse(X + 1, Y + 1, 7, 2, 0, 0, 7);
          c.fill();
          c.strokeStyle = col;
          c.lineCap = "round";
          const br = (x0, y0, a, l, w, d) => {
            if (d > 3) return;
            const x1 = x0 + Math.cos(a) * l,
              y1 = y0 + Math.sin(a) * l;
            c.lineWidth = w;
            c.beginPath();
            c.moveTo(x0, y0);
            c.lineTo(x1, y1);
            c.stroke();
            br(x1, y1, a - 0.5, l * 0.7, w * 0.7, d + 1);
            br(x1, y1, a + 0.5, l * 0.7, w * 0.7, d + 1);
          };
          br(X, Y, -Math.PI / 2, 5 + R() * 2, 2.2, 0);
        }
      }
      if (z === 2 || z === 5) {
        // fissures de lave (lueur animée), éclats d'obsidienne
        for (let k = 0; k < (z === 5 ? 5 : 4); k++) {
          const q = pick(cells, ([x, y]) => freeT(x, y) && freeT(x + 1, y));
          if (!q) break;
          const [x, y] = q;
          used.add(y * C + x);
          const X = x * T + 4,
            Y = y * T + T / 2,
            pts = [[X, Y]];
          for (let i = 1; i < 6; i++) pts.push([X + i * 7, Y + (R() - 0.5) * 7]);
          c.strokeStyle = "#1b100b";
          c.lineWidth = 4;
          c.lineJoin = "round";
          c.beginPath();
          pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
          c.stroke();
          c.strokeStyle = "#eb803f";
          c.lineWidth = 1.6;
          c.stroke();
          c.strokeStyle = "#f6d28a";
          c.lineWidth = 0.6;
          c.stroke();
          glow.push({ x: X + 17, y: Y, ph: R() * 7, rgb: "255,120,40", r: 30, noHole: 1 });
        }
        for (let k = 0; k < 10; k++) {
          const q = pick(cells, ([x, y]) => freeT(x, y));
          if (!q) break;
          const [x, y] = q;
          const X = x * T + 4 + R() * (T - 8),
            Y = y * T + 4 + R() * (T - 8);
          iconShape(
            c,
            [
              [X - 3, Y + 2],
              [X - 1, Y - 4],
              [X + 3, Y - 2],
              [X + 2, Y + 3],
            ],
            "#1f1d22",
            "#000",
          );
          adventurerLine(c, "rgba(170,160,220,.6)", 0.5, () => {
            c.moveTo(X - 1, Y - 3);
            c.lineTo(X + 1.5, Y + 1);
          });
        }
      }
      if (z === 3) {
        // champignons lumineux
        for (let k = 0; k < 8; k++) {
          const q = pick(cells, ([x, y]) => freeT(x, y) && !open(x, y - 1));
          if (!q) break;
          const [x, y] = q;
          used.add(y * C + x);
          const X = x * T + T / 2,
            Y = y * T + 10,
            n = 2 + Math.floor(R() * 3);
          for (let i = 0; i < n; i++) {
            const px = X + (i - (n - 1) / 2) * 5,
              h = 4 + R() * 5;
            c.fillStyle = "#e6dfca";
            c.fillRect(px - 0.7, Y - h, 1.4, h);
            c.fillStyle = i % 2 ? "#8bd8b1" : "#a7d4f3";
            c.beginPath();
            c.ellipse(px, Y - h, 3, 1.8, 0, Math.PI, 0);
            c.fill();
          }
          glow.push({ x: X, y: Y - 6, ph: R() * 7, rgb: "130,240,190", r: 26 });
        }
      }
      if (z === 4) {
        // colonnes de cristal
        for (let k = 0; k < 7; k++) {
          const q = pick(cells, ([x, y]) => freeT(x, y) && !open(x, y - 1));
          if (!q) break;
          const [x, y] = q;
          used.add(y * C + x);
          const X = x * T + T / 2,
            Y = y * T + 12;
          const gc = MINE_ZONES[4].gemC || ["#a7d4f3", "#e2f3f9"];
          for (const [dx, h, a] of [
            [-5, 14, -0.25],
            [0, 22, 0],
            [5, 12, 0.3],
          ]) {
            c.save();
            c.translate(X + dx, Y);
            c.rotate(a);
            iconShape(
              c,
              [
                [-3, 0],
                [-3, -h * 0.8],
                [0, -h],
                [3, -h * 0.8],
                [3, 0],
              ],
              gc[0],
              "rgba(20,40,70,.5)",
            );
            iconShape(
              c,
              [
                [0, 0],
                [0, -h],
                [3, -h * 0.8],
                [3, 0],
              ],
              gc[1],
            );
            c.restore();
          }
          glow.push({ x: X, y: Y - 10, ph: R() * 7, rgb: "150,210,255", r: 34 });
        }
      }
      mine.zoneGlow = glow;
    }

    // Faune paisible (rats, lucioles, poissons des flaques) — aucun combat, aucune cible
    function spawnMineFauna() {
      const R = mineRandom(mine.floor * 53 + (mine.cur && mine.cur !== "home" ? mine.cur.length * 977 : 11)),
        F = (mine.fauna = []),
        T = MT_TILE,
        g = mine.map.g,
        ent = mine.map.ent,
        z = mine.map.z;
      const open = [];
      for (let y = 1; y < mine.rows - 1; y++)
        for (let x = 1; x < mine.cols - 1; x++)
          if (
            !g[y][x] &&
            Math.hypot(x - ent.x, y - ent.y) > 3 &&
            !eauDonjonT(x, y) &&
            !mine.secretUsed?.has(y * mine.cols + x)
          )
            open.push([x, y]);
      const spot = () => {
        for (let k = 0; k < 30; k++) {
          const [x, y] = open[Math.floor(R() * open.length)],
            px = (x + 0.5) * T,
            py = (y + 0.5) * T;
          if (!isMineBlocked(px, py, 6)) return { x: px, y: py };
        }
        return null;
      };
      if (!open.length) return;
      const rats = mine.cur === "crypte" ? 0 : z === 2 ? 1 + Math.floor(R() * 2) : 2 + Math.floor(R() * 3);
      for (let i = 0; i < rats; i++) {
        const p = spot();
        if (p) F.push({ k: "rat", ...p, a: R() * 7, sp: 0, t: R() * 3, ph: R() * 7, flee: 0 });
      }
      const swarms = z === 2 ? 1 : 2 + Math.floor(R() * 2);
      for (let i = 0; i < swarms; i++) {
        const p = spot();
        if (!p) continue;
        const n = 3 + Math.floor(R() * 3);
        for (let j = 0; j < n; j++)
          F.push({
            k: "fly",
            hx: p.x,
            hy: p.y,
            x: p.x,
            y: p.y,
            ph: R() * 7,
            r: 10 + R() * 22,
            sp: 0.5 + R() * 0.6,
            glow: 0,
          });
      }
      const pools = [
        ...(mine.scenery?.pools || [])
          .filter((p) => p.r >= 14)
          .map((p) => ({ x: p.x, y: p.y, r: p.r * 0.55 })),
        ...(mine.map.water
          ? [0.2, 0.5, 0.8].map((u) => ({
              x: (mine.map.water.x0 + (mine.map.water.x1 - mine.map.water.x0 + 1) * u) * T,
              y: ((mine.map.water.y0 + mine.map.water.y1 + 1) / 2) * T,
              r: 22,
            }))
          : []),
      ];
      if (z === 2) pools.length = 0;
      for (const P of pools) {
        if (R() < 0.35 || F.filter((f) => f.k === "fish").length >= 8) continue;
        const n = 1 + (R() < 0.4 ? 1 : 0);
        for (let j = 0; j < n; j++)
          F.push({
            k: "fish",
            px: P.x,
            py: P.y,
            pr: Math.max(5, P.r),
            x: P.x,
            y: P.y,
            a: R() * 7,
            ph: R() * 7,
            sp: (R() < 0.5 ? -1 : 1) * (0.8 + R() * 0.6),
            dart: 0,
          });
      }
    }
    function updateMineFauna(dt) {
      const F = mine.fauna;
      if (!F) return;
      for (const f of F) {
        if (f.k === "rat") {
          f.t -= dt;
          const dx = f.x - foot.x,
            dy = f.y - foot.y,
            d = Math.hypot(dx, dy);
          f.coince = Math.max(0, (f.coince || 0) - dt);
          if (d < 75 && !f.coince) {
            // 2.6.272 : la direction de fuite n'est choisie qu'au départ (avant, elle était recalculée
            // à chaque image : coincée contre un mur, la souris tremblait sur place)
            if (f.flee <= 0) f.a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.6;
            f.flee = 0.9;
          }
          let sp;
          if (f.flee > 0) {
            f.flee -= dt;
            sp = 105;
          } else {
            if (f.t <= 0) {
              f.t = 0.6 + Math.random() * 2.2;
              f.moving = Math.random() < 0.55;
              f.a += (Math.random() - 0.5) * 2.4;
            }
            sp = f.moving ? 34 : 0;
          }
          if (sp) {
            const nx = f.x + Math.cos(f.a) * sp * dt,
              ny = f.y + Math.sin(f.a) * sp * dt;
            if (isMineBlocked(nx, ny, 5)) {
              // bloquée : elle longe le mur (en s'éloignant du héros si elle fuit) ; coincée, elle se tapit
              const loin = Math.atan2(dy, dx);
              let libre = null;
              for (const o of [0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5, Math.PI]) {
                const b = f.a + o;
                if (isMineBlocked(f.x + Math.cos(b) * 8, f.y + Math.sin(b) * 8, 5)) continue;
                if (f.flee > 0 && Math.cos(b - loin) < -0.2) continue;
                libre = b;
                break;
              }
              if (libre === null) {
                f.flee = 0;
                f.moving = false;
                f.coince = 1.2;
                f.t = 1 + Math.random();
              } else {
                f.a = libre;
                f.t = Math.min(f.t, 0.3);
              }
            } else {
              f.x = nx;
              f.y = ny;
            }
          }
          f.run = sp ? (f.run || 0) + dt * sp * 0.45 : 0;
        } else if (f.k === "fly") {
          const q = gameTime * f.sp * REGLAGES.mine.vitesseLucioles + f.ph;
          f.x = f.hx + Math.cos(q) * f.r + Math.sin(q * 2.3) * 5;
          f.y = f.hy + Math.sin(q * 1.4) * f.r * 0.6 + Math.cos(q * 1.7) * 4;
          f.glow = Math.max(0, Math.sin(gameTime * 1.6 + f.ph * 3));
          if (Math.hypot(f.x - foot.x, f.y - foot.y) < 40) {
            f.hx += (f.hx - foot.x) * dt * 0.8 * REGLAGES.mine.vitesseLucioles;
            f.hy += (f.hy - foot.y) * dt * 0.8 * REGLAGES.mine.vitesseLucioles;
          }
          if (isMineWall(f.hx, f.hy)) {
            f.hx += (Math.random() - 0.5) * 20;
            f.hy += (Math.random() - 0.5) * 20;
          }
        } else {
          const near = Math.hypot(f.px - foot.x, f.py - foot.y) < 45;
          if (near && f.dart <= 0) f.dart = 0.6;
          f.dart = Math.max(0, f.dart - dt);
          f.a += f.sp * dt * (f.dart > 0 ? 3.2 : 1);
          const r = f.pr * (0.55 + 0.3 * Math.sin(gameTime * 0.7 + f.ph));
          f.x = f.px + Math.cos(f.a) * r;
          f.y = f.py + Math.sin(f.a) * r * 0.38;
        }
      }
    }
    function drawMineFauna(c, kind) {
      const F = mine.fauna;
      if (!F) return;
      for (const f of F) {
        if (f.k !== kind) continue;
        if (Math.abs(f.x - cam.x) > W * 0.6 + 20 || Math.abs(f.y - cam.y) > H * 0.65 + 20) continue;
        if (kind === "rat") {
          const side = Math.cos(f.a) < 0 ? -1 : 1,
            b = f.run ? Math.sin(f.run) * 1.2 : 0;
          c.save();
          c.translate(f.x, f.y);
          c.scale(side, 1);
          c.fillStyle = "rgba(0,0,0,.28)";
          c.beginPath();
          c.ellipse(0, 3, 6, 2, 0, 0, 7);
          c.fill();
          c.strokeStyle = "#b9897a";
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(-5, 1);
          c.quadraticCurveTo(-10, -1 + b, -13, 2 - b);
          c.stroke();
          c.fillStyle = "#5e5049";
          c.beginPath();
          c.ellipse(-0.5, -1 + b * 0.3, 5.6, 3.4, 0, 0, 7);
          c.fill();
          c.fillStyle = "#776860";
          c.beginPath();
          c.ellipse(4, -1.6 + b * 0.3, 2.8, 2.2, -0.25, 0, 7);
          c.fill();
          c.fillStyle = "#c79a8c";
          c.beginPath();
          c.arc(3, -3.8, 1.3, 0, 7);
          c.fill();
          c.beginPath();
          c.arc(6.6, -1.2, 0.7, 0, 7);
          c.fill();
          c.fillStyle = "#0c0a0a";
          c.beginPath();
          c.arc(5, -2.2, 0.6, 0, 7);
          c.fill();
          c.strokeStyle = "#4a3f3a";
          c.lineWidth = 0.8;
          for (const s of [-1, 1]) {
            c.beginPath();
            c.moveTo(-2 + s * 2, 1.8);
            c.lineTo(-2 + s * 2 + (f.run ? Math.sin(f.run + s) * 1.4 : 0), 3.2);
            c.stroke();
          }
          c.restore();
        } else if (kind === "fly") {
          const a = 0.35 + 0.65 * f.glow;
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = a * 0.7;
          c.drawImage(softDot("215,255,140"), f.x - 9, f.y - 9, 18, 18);
          c.globalAlpha = a;
          c.fillStyle = "#f4ffc0";
          c.fillRect(f.x - 0.9, f.y - 0.9, 1.8, 1.8);
          c.restore();
        } else {
          const dir = f.a + (f.sp > 0 ? Math.PI / 2 : -Math.PI / 2),
            w = Math.sin(gameTime * 9 + f.ph) * 0.35;
          c.save();
          c.translate(f.x, f.y);
          c.rotate(Math.atan2(Math.sin(dir) * 0.38, Math.cos(dir)));
          c.scale(0.7, 0.7);
          c.globalAlpha = 0.62;
          c.fillStyle = "#c8955a";
          c.beginPath();
          c.ellipse(0, 0, 3.6, 1.5, 0, 0, 7);
          c.fill();
          c.beginPath();
          c.moveTo(-3, 0);
          c.lineTo(-6, -1.8 + w);
          c.lineTo(-6, 1.8 + w);
          c.closePath();
          c.fill();
          c.fillStyle = "#fff3d0";
          c.globalAlpha = 0.55;
          c.fillRect(1, -0.9, 1.6, 0.6);
          c.restore();
        }
      }
    }
    // Art32: explicit room travel on the same generated floor; state is retained by reference.
    function merRoomMode(){return !!window.__merLiveArtPreview&&isMainMine()&&(mine.map?.rooms?.length||0)>1;}
    function merRoomContains(r,x,y,margin=0){
      const T=MT_TILE;return !!r&&x>=r.x0*T+margin&&x< (r.x1+1)*T-margin&&y>=r.y0*T+margin&&y<(r.y1+1)*T-margin;
    }
    function merRoomAllows(x,y){
      if(!merRoomMode()||!mine.room)return true;
      if(merRoomContains(mine.room,x,y,3))return true;
      const s=mine.secret,T=MT_TILE;
      return !!(s&&merRoomContains(mine.room,(s.x+.5)*T,(s.y+1.5)*T)&&Math.abs(x-(s.x+.5)*T)<(s.open?1.5:.5)*T&&y>=(s.open?s.y-2:s.y)*T&&y<(s.y+1)*T);
    }
    function merRoomDoor(e){const T=MT_TILE;return{x:(e.i+.5-e.dx*.75)*T,y:(e.j+.5-e.dy*.75)*T};}
    function merWallDoor(e,r,T=MT_TILE){
      const x=e.dx<0?r.x0*T:e.dx>0?(r.x1+1)*T:(e.i+.5)*T;
      const y=e.dy<0?r.y0*T:e.dy>0?(r.y1+1)*T:(e.j+.5)*T;
      return {x:x+e.dx*T*.15,y:y+(e.dy>0?T*1.35:e.dy<0?T*.10:T*.40),w:T*1.68,h:T*2.175,wallX:x,wallY:y};
    }
    function merWallDoorStyle(e){
      const rooms=mine.map.rooms,from=rooms[e.from],to=rooms[e.to];
      const types=[from,to].map(r=>r.artType||merRoomArtType(r.theme,mine.floor,r.slot||0));
      if(types.includes("relic"))return "ancient";
      if(types.includes("forgotten"))return "timber";
      return "natural";
    }
    // Keep painting, camera framing and touch targets consistent with the tallest arch.
    function merRoomFrame(r,T=MT_TILE){
      return {x0:(r.x0-1.50)*T,x1:(r.x1+2.50)*T,y0:(r.y0-3.05)*T,y1:(r.y1+2.50)*T};
    }
    function merWallDoorHit(e,x,y){
      const d=merWallDoor(e,mine.map.rooms[e.from]),p=merRoomDoor(e),T=MT_TILE;
      return (Math.abs(x-d.x)<d.w*.75&&y>d.y-d.h*1.27-T*.10&&y<d.y+T*.18)||Math.hypot(x-p.x,y-p.y)<T*.62;
    }
    function merPickWallDoor(exits,x,y){
      let best=null,score=Infinity;
      for(const e of exits){
        if(mine.map.rooms[e.from]!==mine.room||!merWallDoorHit(e,x,y))continue;
        const d=merWallDoor(e,mine.room),p=merRoomDoor(e);
        const q=Math.min(Math.hypot((x-d.x)/d.w,(y-d.y+d.h*.55)/d.h),Math.hypot(x-p.x,y-p.y)/MT_TILE);
        if(q<score){best=e;score=q;}
      }
      return best;
    }
    // Search reachable tile centres inside the current room, never through an old corridor.
    function merRoomDoorRoute(e){
      const T=MT_TILE,r=mine.room,door=merRoomDoor(e),nodes=[],seen=new Set();
      const valid=(x,y)=>merRoomContains(r,x,y,6)&&!isMineBlocked(x,y,6);
      const segment=(a,b)=>{
        const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/3));
        for(let i=1;i<=n;i++){const f=i/n;if(!valid(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f))return false;}return true;
      };
      const start={x:foot.x,y:foot.y,parent:null,steps:0};
      let best=null,score=Infinity;
      const add=(i,j,parent)=>{
        const k=i+","+j;if(seen.has(k)||i<r.x0||i>r.x1||j<r.y0||j>r.y1)return;
        const p={i,j,x:(i+.5)*T,y:(j+.5)*T,parent,steps:parent.steps+1};
        if(!valid(p.x,p.y)||!segment(parent,p))return;
        seen.add(k);nodes.push(p);
      };
      const si=Math.floor(foot.x/T),sj=Math.floor(foot.y/T);
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)add(si+i,sj+j,start);
      for(let k=0;k<nodes.length;k++){
        const p=nodes[k],d=Math.hypot(p.x-door.x,p.y-door.y);
        if(d<=T*2.15){
          const q=d+p.steps*.08;
          if(q<score){score=q;best=p;}
        }
        for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]])add(p.i+di,p.j+dj,p);
      }
      if(!best)return null;
      const path=[];for(let p=best;p.parent;p=p.parent)path.push([p.x,p.y]);path.reverse();
      return {x:best.x,y:best.y,path};
    }
    function merStartRoomDoor(e){
      if(sortieFermee(e)){popText(foot.x,foot.y-24,"Élimine les créatures pour ouvrir le passage","255,220,180");return false;}
      const p=merRoomDoorRoute(e);
      if(!p){popText(foot.x,foot.y-24,"Approche de la porte : passage encombré","255,220,180");return false;}
      mine.target=null;mine.cibleAuto=null;mine.musket=null;
      foot.goal={k:"room",e,x:p.x,y:p.y,path:p.path,doorRoute:true};return true;
    }
    function merDoorArrival(e){
      const T=MT_TILE,r=mine.map.rooms[e.to],reverse=(mine.map.exits||[]).find(q=>q.from===e.to&&q.to===e.from);
      const ix=reverse?reverse.i+ .5-e.dx*(-1):e.ai+.5;
      const iy=reverse?reverse.j+ .5-e.dy*(-1):e.aj+.5;
      const target={x:ix*T,y:iy*T},points=[];
      for(let j=r.y0;j<=r.y1;j++)for(let i=r.x0;i<=r.x1;i++){
        const p={x:(i+.5)*T,y:(j+.5)*T};
        if(!merRoomContains(r,p.x,p.y,6)||isMineBlocked(p.x,p.y,6))continue;
        const forward=(p.x-target.x)*e.dx+(p.y-target.y)*e.dy;
        const cross=Math.abs((p.x-target.x)*e.dy-(p.y-target.y)*e.dx);
        p.score=Math.hypot(p.x-target.x,p.y-target.y)+cross*.5+Math.max(0,-forward)*.3;
        points.push(p);
      }
      points.sort((a,b)=>a.score-b.score);
      return points[0]||null;
    }
    function merRoomTravel(e){
      if(!merRoomMode()||mine.map.rooms[e.from]!==mine.room||sortieFermee(e))return false;
      const door=merRoomDoor(e);if(Math.hypot(foot.x-door.x,foot.y-door.y)>MT_TILE*2.15+8)return false;
      const r=mine.map.rooms[e.to],dest=merDoorArrival(e);
      if(!dest){popText(foot.x,foot.y-24,"Passage encombré","255,220,180");return false;}
      mine.room=r;foot.x=dest.x;foot.y=dest.y;foot.a=Math.atan2(e.dy,e.dx);foot.goal=null;mine.target=null;mine.cibleAuto=null;mine.musket=null;mine.shots.length=0;mine.parts.length=0;mine.hazards.length=0;
      cam.x=foot.x;cam.y=foot.y;mine.roomCameraReset=true;mine.slide=null;mine.roomFade=gameTime;mine.roomArrival=gameTime;
      toast.textContent="Salle "+(e.to+1)+" / "+mine.map.rooms.length+" · "+(MINE_THEMES[r.theme]?.nom||"Grotte sauvage");toast.style.color="#ffe2b8";biomeBannerT=2.2;
      return true;
    }
    if(new URLSearchParams(location.search).get("test")==="1")window.__merRoomTest={mode:merRoomMode,contains:merRoomContains,allows:merRoomAllows,door:merRoomDoor,travel:merRoomTravel,wall:merWallDoor,hit:merWallDoorHit,frame:merRoomFrame,pick:merPickWallDoor,route:merRoomDoorRoute,start:merStartRoomDoor,arrival:merDoorArrival,tap:mineTap};
    function mineLoad(floor) {
      mine.doorOpening=null;
      mine.roomCameraReset=true;
      mine.target = null;
      mine.musket = null;
      mine.fireT = 0;
      mine.floor = floor;
      mine.map = generateMineFloor(floor);
      // (l'échelle d'étage et les fissures restent ; les autres rochers quittent les sorties de pièce)
      mine.map.rocks = mine.map.rocks.filter(
        (r) =>
          r.lad ||
          r.sealed ||
          r.k === "crack" ||
          mine.map.dungeon ||
          !sortieProche(r.x / MT_TILE - 0.5, r.y / MT_TILE - 0.5, 1.3),
      );
      mine.rocks = mine.map.rocks;
      // mines des îles : un rocher posé sur les rails est déplacé juste à côté (2.6.279)
      if (!isMainMine() && mine.cur !== "crypte") {
        const T = MT_TILE,
          g = mine.map.g;
        for (const r of mine.rocks) {
          if (r.lad || r.sealed || r.k === "crack") continue;
          const x = Math.floor(r.x / T),
            y = Math.floor(r.y / T);
          if (!surRails(x, y)) continue;
          let ok = null;
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
            [2, 0],
            [-2, 0],
            [1, 1],
            [-1, 1],
            [1, -1],
            [-1, -1],
          ]) {
            const a = x + dx,
              b = y + dy;
            if (g[b]?.[a] !== 0 || surRails(a, b) || sortieProche(a, b, 1.3)) continue;
            const px = (a + 0.5) * T,
              py = (b + 0.5) * T;
            if (mine.rocks.some((o) => o !== r && Math.hypot(o.x - px, o.y - py) < 20)) continue;
            ok = [px, py];
            break;
          }
          if (ok) [r.x, r.y] = ok;
        }
      }
      mine.mons = mine.map.mons;
      mine.shots = [];
      mine.parts = [];
      mine.hazards = [];
      mine.sporeSlow = 0;
      mine.ladder = null;
      if(isMainMine() && !mine.map.dungeon && floor < mineMaxFloor()){
        const r=mine.rocks.find(q=>q.lad);
        if(r){mine.ladder={x:r.x,y:r.y};mine.rocks.splice(mine.rocks.indexOf(r),1);}
      }
      mine.hudSince=gameTime;
      mine.broke = 0;
      mine.cache = null;
      mine.fg = null;
      mine.air2 = null;
      mine.room = null;
      mine.slide = null;mine.roomFade=null;mine.roomArrival=-10;
      placeMineDiscoveries(floor);
      placeMineSurprises(floor);
      placeMineMushrooms();
      buildMineCache();
      spawnMineFauna();
      if (mine.map.dungeon && !mine.map.dungeon.rubble && !mine.map.dungeon.guardian)
        mine.ladder = { ...mine.map.end };
      foot.x = (mine.map.ent.x + 0.5) * MT_TILE;
      foot.y = (mine.map.ent.y + 0.5) * MT_TILE;
      foot.a = -Math.PI / 2;
      foot.goal = null;
      mine.up = { x: foot.x, y: foot.y + (merRoomMode()?10:18) };
      foot.y -= 6;
      cam.x = foot.x;
      cam.y = foot.y;
      if(merRoomMode())mine.room=mine.map.rooms[0];
      mine.flood = 0;
      mine.floodSaid = false;
      mine.drained = false;
      if (mine.cur && mine.cur !== "home") {
        if (floor > (partie.MDEEP2[mine.cur] || 0)) {
          partie.MDEEP2[mine.cur] = floor;
          if (floor === 5) popText(foot.x, foot.y - 30, "Échelle de corde posée : étage 5", "255,230,160");
        }
      } else if (floor > mine.deep) {
        const old = mine.deep;
        mine.deep = floor;
        const cp = Math.min(25, Math.floor(floor / 5) * 5);
        if (cp >= 5 && cp > old) {
          popText(foot.x, foot.y - 30, "Échelle de corde posée : étage " + cp, "255,230,160");
        }
      }
      if (floor === 30 && mineMaxFloor() === 30 && !mine.map.chestDone) {
        mine.map.chest = { x: foot.x, y: foot.y - 120 };
      }
      toast.textContent =
        mine.map.dungeon?.hint || "Mine · étage " + floor + " · " + MINE_ZONES[mineZoneForFloor(floor)].name;
      toast.style.color = "#ffe2b8";
      biomeBannerT = 2.2;
      setupMineObjective();
      spawnMineBoss();
      saveGame();
    }
    function mineExit(defeat, why) {
      mine.target = null;
      mine.musket = null;
      mine.on = false;
      document.body.classList.remove("inmine");
      if (mine.save) {
        foot.x = mine.save.x;
        foot.y = mine.save.y;
        foot.a = mine.save.a;
        footClearOfTrees();
      }
      cam.x = foot.x;
      cam.y = foot.y;
      foot.goal = null;
      mine.cache = null;
      if (defeat) {
        const lost = [];
        for (const [id, n] of Object.entries(mine.trip)) {
          const k = Math.min(resCount(id), Math.floor(n / 2));
          if (k > 0) {
            removeRes(id, k);
            lost.push(k + " " + RESOURCES[id].name.toLowerCase());
          }
        }
        victory(
          why === "air"
            ? "À BOUT DE SOUFFLE"
            : why === "heat"
              ? "ACCABLÉ PAR LA CHALEUR"
              : "ÉVANOUI DANS LA MINE",
          lost.length ? "Perdu : " + lost.join(", ") : "Tu remontes sans rien perdre",
        );
      }
      mine.trip = {};
      mine.php = 100;
      saveGame();
    }
    function gainMineLoot(id, n, x, y) {
      const got = addRes(id, n);
      if (got) {
        mine.trip[id] = (mine.trip[id] || 0) + got;
        // comme sur l'île : pas d'étiquette « +1 pierre », l'icône vole vers le sac (2.6.273)
        flyLoot(x, y - 10, id, got);
        if (!partie.FIRSTS[id] && RESOURCES[id]) {
          partie.FIRSTS[id] = 1;
          // (2.6.284 : plus de bandeau « Première fois », le petit air reste)
          if (audioCtx) {
            [
              [1047, 0],
              [1319, 0.08],
              [1568, 0.16],
              [2093, 0.26],
            ].forEach(([f, d]) => tone(f, 0.22, "sine", 0.04, d));
          }
        }
      } else sayFull();
    }
    function breakMineRock(rk) {
      const i = mine.rocks.indexOf(rk);
      if (i < 0) return;
      mine.rocks.splice(i, 1);
      const Z = mine.map.z;
      if (rk.k === "crate" || rk.k === "jar") {
        for (let p = 0; p < 10; p++) {
          const a = Math.random() * 7,
            v = 40 + Math.random() * 80;
          mine.parts.push({
            x: rk.x,
            y: rk.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: 0.5,
            c: rk.k === "crate" ? (p % 2 ? "#8a6038" : "#5a3a20") : p % 2 ? "#a8603e" : "#7a4228",
            shard: true,
          });
        }
        if (audioCtx) {
          noise(0.12, 0.1, rk.k === "jar" ? 1400 : 500);
          tone(rk.k === "jar" ? 700 : 200, 0.06, "square", 0.03);
        }
        giveCrateLoot(rk);
        return;
      }
      if (rk.k === "crack") {
        openSecretRoom();
        return;
      }
      mine.broke++;
      for (let p = 0; p < 10; p++) {
        const a = Math.random() * 7,
          v = 40 + Math.random() * 80;
        mine.parts.push({
          x: rk.x,
          y: rk.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 0.5,
          c: MINE_ZONES[Z].rock[Math.floor(Math.random() * 3)],
        });
      }
      if (audioCtx) {
        noise(0.12, 0.12, 600);
        tone(160, 0.08, "square", 0.03);
      }
      if (rk.k === "stone") {
        gainMineLoot("r:pierre", rk.yield ?? 1, rk.x, rk.y);
        if (Math.random() < 0.012 + mine.floor * 0.0006) findFossil(rk.x, rk.y);
        surpriseRecolte(rk.x, rk.y, gainMineLoot);
      } else if (rk.k === "iron")
        gainMineLoot("r:fer", rk.yield ?? 1 + (Math.random() < 0.3 + Z * 0.2 ? 1 : 0), rk.x, rk.y);
      else if (rk.k === "coal")
        gainMineLoot("r:charbon", rk.yield ?? 1 + (Math.random() < 0.35 ? 1 : 0), rk.x, rk.y);
      else if (rk.k === "gem") gainMineLoot(MINE_ZONES[Z].gem, rk.yield ?? 1, rk.x, rk.y);
      if (rk.crab) {
        const kc = typeof rk.crab === "string" ? rk.crab : "crab",
          D = MINE_CREATURES[kc],
          sc = 1.3;
        mine.mons.push({
          k: kc,
          x: rk.x,
          y: rk.y,
          hp: Math.round(D.hp * sc),
          max: Math.round(D.hp * sc),
          dmg: Math.round(D.dmg * sc),
          a: 0,
          t: 0,
          flash: 0,
          cd: 0.6,
          awake: true,
          ph: 0,
        });
      }
      if (!mine.ladder && mine.floor < mineMaxFloor() && rk.lad) {
        mine.ladder = { x: rk.x, y: rk.y };
        popText(rk.x, rk.y - 14, "L’échelle !", "255,230,160");
        if (audioCtx) {
          tone(660, 0.15, "triangle", 0.06);
          tone(880, 0.2, "triangle", 0.05, 0.12);
        }
      }
    }
    function findFossil(x, y) {
      const left = FOSSILS.filter((f) => !mine.fos[f[0]]);
      if (!left.length) return;
      const f = left[Math.floor(Math.random() * left.length)];
      mine.fos[f[0]] = 1;
      victory("FOSSILE TROUVÉ", f[1] + " · " + Object.keys(mine.fos).length + "/6");
      if (Object.keys(mine.fos).length === 6 && !mine.fosTitle) {
        mine.fosTitle = true;
        partie.gold += 500;
        showGold();
        setTimeout(() => victory("PALÉONTOLOGUE", "Collection complète · +500 or"), 400);
      }
    }
    function mineTap(e) {
      if (mine.slide) return;
      const z = mine.z || MINE_ZOOM,
        wx = e.clientX / z - mine.ox,
        wy = e.clientY / z - mine.oy;
      if(merRoomMode()){
        const e=merPickWallDoor(mine.map.exits||[],wx,wy);
        if(e){merStartRoomDoor(e);return;}
        if(!merRoomAllows(wx,wy))return;
      }
      if (Math.hypot(wx - mine.up.x, wy - mine.up.y) < 22) {
        foot.goal = { k: "up", x: mine.up.x, y: mine.up.y - 6 };
        return;
      }
      if (mine.ladder && Math.hypot(wx - mine.ladder.x, wy - mine.ladder.y) < 20) {
        foot.goal = { k: "down", x: mine.ladder.x, y: mine.ladder.y };
        return;
      }
      if (mine.objective && Math.hypot(wx - mine.objective.x, wy - mine.objective.y) < 20) {
        foot.goal = { k: "objective", o: mine.objective, x: mine.objective.x, y: mine.objective.y };
        return;
      }
      if (mine.map.chest && Math.hypot(wx - mine.map.chest.x, wy - mine.map.chest.y) < 20) {
        foot.goal = { k: "chest", x: mine.map.chest.x, y: mine.map.chest.y };
        return;
      }
      if (mine.nest?.open && !mine.nest.done && Math.hypot(wx - mine.nest.x, wy - mine.nest.y) < 22) {
        foot.goal = { k: "nchest", x: mine.nest.x, y: mine.nest.y + 8 };
        return;
      }
      if (
        mine.secret?.open &&
        !mine.secret.chest.done &&
        Math.hypot(wx - mine.secret.chest.x, wy - mine.secret.chest.y) < 22
      ) {
        foot.goal = { k: "schest", x: mine.secret.chest.x, y: mine.secret.chest.y + 8 };
        return;
      }
      let selected = null,
        nearest = 24;
      for (const m of mine.mons) {
        if (m.under || MINE_CREATURES[m.k].peaceful) continue;
        const d = Math.min(Math.hypot(m.x - wx, m.y - wy), Math.hypot(m.x - wx, m.y - 8 - wy));
        if (d < Math.max(nearest, MINE_CREATURES[m.k].r) && (!selected || d < nearest)) {
          nearest = d;
          selected = m;
        }
      }
      if (selected) {
        // (toucher la cible choisie toute seule la garde : on va alors vers elle)
        if (mine.target === selected && mine.cibleAuto === selected) mine.cibleAuto = null;
        else mine.target = mine.target === selected ? null : selected;
        if (mine.target !== mine.cibleAuto) mine.cibleAuto = null;
        mine.musket = null;
        foot.goal = null;
        if (mine.target) selected.awake = true;
        return;
      }
      if (
        weaponModel()?.bow &&
        partie.selectedArrow === "r:flechelue" &&
        !isMineWall(wx, wy) &&
        mineLineOfSight(foot.x, foot.y, wx, wy) &&
        Math.hypot(wx - foot.x, wy - foot.y) < 170 &&
        Math.hypot(wx - foot.x, wy - foot.y) > 28 &&
        !mine.rocks.some((r) => Math.hypot(wx - r.x, wy - r.y) < 28) &&
        !mine.map.mushrooms.some((p) => !p.picked && Math.hypot(wx - p.x, wy - p.y) < 13) &&
        spendWeaponAmmo(weaponModel())
      ) {
        const a = Math.atan2(wy - foot.y, wx - foot.x);
        mine.shots.push({
          x: foot.x,
          y: foot.y,
          vx: Math.cos(a) * 395,
          vy: Math.sin(a) * 395,
          life: Math.hypot(wx - foot.x, wy - foot.y) / 395,
          k: 0,
          flare: true,
          arrow: "r:flechelue",
        });
        return;
      }
      const mushroom = mine.map.mushrooms.find((p) => !p.picked && Math.hypot(wx - p.x, wy - p.y) < 13);
      if (mushroom) {
        foot.goal = { k: "mushroom", x: mushroom.x, y: mushroom.y, o: mushroom };
        return;
      }
      let best = null,
        bd = 28;
      for (const rk of mine.rocks) {
        const d = Math.hypot(rk.x - wx, rk.y - wy);
        if (d < bd) {
          bd = d;
          best = rk;
        }
      }
      if (best) {
        foot.goal = { k: "rock", o: best, x: best.x, y: best.y };
        return;
      }
    }
    function minePickRequirement(rock) {
      if (rock.k !== "gem") return 0;
      return mine.map.z === 1 || mine.map.z === 6 ? 2 : 1;
    }
    function mineStep(dt) {
      if(mine.doorOpening){
        const d=mine.doorOpening;
        d.t+=dt;
        if(d.t>=.30){mine.doorOpening=null;if(!merRoomTravel(d.e))popText(foot.x,foot.y-24,"Passage indisponible","255,220,180");}
        return;
      }
      if (mine.slide) return; // pendant le glissement d'une pièce à l'autre, on attend
      const pk = PICKS[mine.pick];
      foot.swing = Math.max(0, foot.swing - dt);
      mine.hurtT = Math.max(0, mine.hurtT - dt);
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
      const g = foot.goal;
      if (g) {
        const d = Math.hypot(g.x - foot.x, g.y - foot.y),
          reach = g.k === "rock" ? 20 : g.k === "room" && g.doorRoute ? 5 : 12;
        if (d <= reach) {
          if (g.k === "rock") {
            if (!mine.rocks.includes(g.o)) foot.goal = null;
            else {
              foot.a = Math.atan2(g.y - foot.y, g.x - foot.x);
              if (foot.swing <= 0) {
                if (g.o.sealed) {
                  popText(g.o.x, g.o.y - 16, "Filon gardé par le Bélier", "255,220,180");
                  foot.goal = null;
                } else if (!toolUsable("pick")) {
                  popText(foot.x, foot.y - 20, "Il faut une pioche en état", "255,220,180");
                  foot.goal = null;
                } else if (mine.pick < minePickRequirement(g.o)) {
                  g.o.seen = true;
                  g.o.shk = 0.15;
                  foot.swing = 0.35;
                  popText(
                    g.o.x,
                    g.o.y - 16,
                    "Filon trop dur : " + PICKS[minePickRequirement(g.o)].name,
                    "255,220,180",
                  );
                  if (audioCtx) tone(1400, 0.05, "square", 0.03);
                  foot.goal = null;
                } else {
                  foot.swing = 0.35;
                  g.o.hp -= pk.hit * (accHas("gants") ? 1.5 : 1);
                  g.o.seen = true;
                  g.o.shk = 0.15;
                  if (audioCtx) tone(900 + Math.random() * 200, 0.04, "square", 0.03);
                  const chip =
                    {
                      iron: "#d98c61",
                      coal: "#7f8792",
                      gem: MINE_ZONES[mine.map.z].gemC[1],
                      crate: "#8a6038",
                      jar: "#a8603e",
                    }[g.o.k] || "#ded0b9";
                  for (let p = 0; p < 6; p++)
                    mine.parts.push({
                      x: g.o.x,
                      y: g.o.y,
                      vx: (Math.random() - 0.5) * 110,
                      vy: -18 - Math.random() * 56,
                      life: 0.32,
                      c: p % 3 ? chip : "#eed9a9",
                      shard: isMainMine(),
                    });
                  if (g.o.hp <= 0) {
                    breakMineRock(g.o);
                    foot.goal = null;
                  }
                  wearTool("pick");
                }
              }
            }
          } else {
            foot.goal = null;
            if (g.k === "room") {if(!sortieFermee(g.e)){mine.doorOpening={e:g.e,t:0};foot.a=Math.atan2(g.e.dy,g.e.dx);}else popText(foot.x,foot.y-24,"Passage verrouillé","255,220,180");}
            else if (g.k === "up") mineExit(false);
            else if (g.k === "objective") finishMineObjective(g.o);
            else if (g.k === "mushroom" && !g.o.picked) {
              if (spaceFor("r:champi", 1)) {
                g.o.picked = true;
                gainMineLoot("r:champi", 1, g.x, g.y);
                saveGame();
              } else sayFull();
            } else if (g.k === "down") {
              const n = 1;
              if (audioCtx) {
                noise(0.6, 0.1, 500);
                tone(300, 0.5, "sine", 0.05, 0, -200);
              }
              mineLoad(Math.min(mineMaxFloor(), mine.floor + n));
            } else if (g.k === "schest") openSecretChest();
            else if (g.k === "nchest") openNestChest();
            else if (g.k === "chest") {
              mine.map.chestDone = true;
              mine.map.chest = null;
              if (addItem("c4")) victory("COFFRE LÉGENDAIRE", "Le trésor du fond de la mine !");
              else sayFull();
            }
          }
          return;
        } else {
          if (!g.path) {
            g.path = findMinePath(foot.x, foot.y, g.x, g.y);
            if (!g.path) {
              popText(foot.x, foot.y - 24, "Pas de passage", "255,220,180");
              foot.goal = null;
              return;
            }
          }
          while (g.path.length && Math.hypot(g.path[0][0] - foot.x, g.path[0][1] - foot.y) < 5)
            g.path.shift();
          const tg = g.path.length ? g.path[0] : [g.x, g.y],
            a = Math.atan2(tg[1] - foot.y, tg[0] - foot.x);
          mx = Math.cos(a);
          my = Math.sin(a);
        }
      }
      const sp =
          64 *
          (isMainMine() ? 1 : REGLAGES.mine.vitesseMarche) *
          (isMineWater(foot.y) ? 0.75 : 1) *
          (mine.sporeSlow > gameTime ? 0.68 : 1) *
          (accHas("bottes") ? 1.25 : 1) *
          outfitBonuses.walk,
        nx = foot.x + mx * sp * dt,
        ny = foot.y + my * sp * dt;
      const startX = foot.x, startY = foot.y;
      if (mx || my) foot.a = Math.atan2(my, mx);
      // (si le héros se retrouve dans un objet solide, il peut toujours en sortir)
      const coince = isMineBlocked(foot.x, foot.y, 6) && !isMineWall(nx, ny);
      if (merRoomAllows(nx,ny)&&(coince || !isMineBlocked(nx, ny, 6))) {
        foot.x = nx;
        foot.y = ny;
      } else if (merRoomAllows(nx,foot.y)&&!isMineBlocked(nx, foot.y, 6)) foot.x = nx;
      else if (merRoomAllows(foot.x,ny)&&!isMineBlocked(foot.x, ny, 6)) foot.y = ny;
      else if (g) {
        foot.goal = null;
        if(g.k==="room")popText(foot.x,foot.y-24,"Passage encombré : touche la porte à nouveau","255,220,180");
      }
      advanceFootWalk(startX, startY, dt);
      majPiecesFermees();
      mineSortiePiece();
    }
    // position de la lanterne d'une sortie : juste au-dessus de l'ouverture, côté pièce
    // 2.6.267 — Pièce fermée façon Archero : les sorties restent closes (lanterne éteinte)
    // tant qu'il reste une créature dans la pièce ; l'échelle, elle, reste toujours ouverte.
    function pieceDe(x, y) {
      const T = MT_TILE,
        i = Math.floor(x / T),
        j = Math.floor(y / T);
      return (mine.map.rooms || []).findIndex((r) => i >= r.x0 && i <= r.x1 && j >= r.y0 && j <= r.y1);
    }
    function pieceOccupee(ri) {
      if (ri < 0) return false;
      return mine.mons.some((m) => {
        const D = MINE_CREATURES[m.k];
        return D && !D.peaceful && m.k !== "lanternMoth" && m.hp > 0 && pieceDe(m.x, m.y) === ri;
      });
    }
    function sortieFermee(e) {
      if (!mine.map.rooms) return false;
      const r = mine.map.rooms[e.from];
      return !!r && !r.videe;
    }
    // quand la pièce se vide, ses lanternes s'allument d'un coup
    function majPiecesFermees() {
      const RM = mine.map.rooms;
      if (!RM) return;
      RM.forEach((r, ri) => {
        const vide = !pieceOccupee(ri);
        if (!vide) r.occupee = true;
        if (vide && !r.videe) {
          r.videe = true;
          // (une pièce déjà vide à l'arrivée s'ouvre sans bruit)
          if (r !== mine.room || !r.occupee) return;
          for (const e of mine.map.exits || [])
            if (e.from === ri) {
              const L = lanterneSortie(e);
              for (let p = 0; p < 16; p++) {
                const q = Math.random() * 7,
                  v = 30 + Math.random() * 70;
                mine.parts.push({
                  x: L.x,
                  y: L.y,
                  vx: Math.cos(q) * v,
                  vy: Math.sin(q) * v,
                  life: 0.7,
                  c: "255,215,130",
                });
              }
              e.allumeT = gameTime;
            }
          popText(foot.x, foot.y - 34, "Sortie ouverte", "255,215,130");
          if (audioCtx) {
            tone(660, 0.12, "triangle", 0.05);
            tone(990, 0.18, "triangle", 0.04, 0.1);
          }
        } else if (!vide && r.videe) r.videe = false;
      });
    }
    // Attaques annoncées façon Archero : trait rouge (charge, piqué) ou cercle rouge (saut)
    function drawAnnonce(c, A, x, y, prog) {
      const k = 0.5 + 0.5 * Math.sin(gameTime * 14);
      c.save();
      if (A.kind === "trait") {
        c.translate(x, y);
        c.rotate(A.a);
        c.fillStyle = "rgba(220,40,30,0.18)";
        c.fillRect(0, -A.w / 2, A.len, A.w);
        c.fillStyle = "rgba(240,60,40," + (0.28 + 0.12 * k) + ")";
        c.fillRect(0, -A.w / 2, A.len * prog, A.w);
        c.strokeStyle = "rgba(255,90,70,0.85)";
        c.lineWidth = 1.2;
        c.strokeRect(0, -A.w / 2, A.len, A.w);
      } else {
        c.fillStyle = "rgba(220,40,30,0.16)";
        c.beginPath();
        c.arc(A.x, A.y, A.r, 0, 7);
        c.fill();
        c.fillStyle = "rgba(240,60,40," + (0.28 + 0.12 * k) + ")";
        c.beginPath();
        c.arc(A.x, A.y, A.r * prog, 0, 7);
        c.fill();
        c.strokeStyle = "rgba(255,90,70,0.85)";
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(A.x, A.y, A.r, 0, 7);
        c.stroke();
      }
      c.restore();
    }
    function drawAnnonces(c) {
      for (const m of mine.mons) {
        if (m.ann && (m.st === "wind" || m.st === "leapWind" || m.st === "swoopWind"))
          drawAnnonce(c, m.ann, m.x, m.y, Math.min(1, 1 - m.stT / m.ann.dur));
        // invocation de serviteurs par un boss
        if (m.invoc)
          for (const A of m.invoc)
            drawAnnonce(
              c,
              A,
              A.x,
              A.y,
              Math.min(1, 1 - Math.max(0, m.sumT) / REGLAGES.archero.annonceInvocation),
            );
      }
      // spores du Roi des spores, onde du Colosse de cristal : le cercle rouge montre toute la zone touchée
      for (const h of mine.hazards) {
        const age = gameTime - h.start;
        if (age >= 0) continue;
        const A = { kind: "cercle", x: h.x, y: h.y, r: h.kind === "spore" ? 53 : 90 };
        drawAnnonce(c, A, h.x, h.y, Math.min(1, 1 + age / 0.65));
      }
    }
    function lanterneSortie(e) {
      const T = MT_TILE;
      return { x: (e.i + 0.5) * T - e.dx * T * 0.35, y: (e.j + 0.5) * T - e.dy * T * 0.35 - T * 0.95 };
    }
    // 2.6.274 : rien de posé ni de peint sur la case d'une sortie, ni juste devant (caisses, rails, étais, rochers…)
    // cases où des rails sont peints (mine principale, mêmes règles que le dessin des rails)
    function merRailInsideRoom(a,b){return !!mine.map.rooms?.some(r=>[a,b].every(([x,y])=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1));}
    function surRails(x, y) {
      if (mine.cur === "crypte") return false;
      const P = mine.map.path || [];
      const principale = isMainMine();
      for (let i = 0; i + 1 < P.length; i++) {
        if (principale && mine.floor > 4 && (i % 8 > 3 || mine.floor > 10)) continue;
        if (Math.abs(P[i][0] - P[i + 1][0]) > 1 || Math.abs(P[i][1] - P[i + 1][1]) > 1) continue;
        if (sortieProche(P[i][0], P[i][1], 1.2) || sortieProche(P[i + 1][0], P[i + 1][1], 1.2)) continue;
        if(principale&&window.__merLiveArtPreview&&!merRailInsideRoom(P[i],P[i+1]))continue;
        if ((P[i][0] === x && P[i][1] === y) || (P[i + 1][0] === x && P[i + 1][1] === y)) return true;
      }
      return false;
    }
    function sortieProche(x, y, r = 1.6) {
      for (const e of mine.map?.exits || []) {
        if (Math.hypot(x - e.i, y - e.j) < r) return true;
        if (Math.hypot(x - (e.i - e.dx), y - (e.j - e.dy)) < r) return true;
      }
      return false;
    }
    // 2.6.275 : flèche jaune qui bat devant chaque sortie ouverte de la pièce, comme celle du radeau au début du jeu
    function flecheSortie(c, e) {
      const T = MT_TILE,
        k = (1.45 * REGLAGES.camera.zoomAPied) / 1.12 / MINE_ZOOM, // (taille de l'île)
        a = Math.atan2(e.dy, e.dx),
        pulse = 0.5 + 0.5 * Math.sin(gameTime * 5),
        recul = T * 1.25 + 5 * pulse,
        x = (e.i + 0.5) * T - e.dx * recul,
        y = (e.j + 0.5) * T - e.dy * recul;
      c.save();
      c.globalAlpha = 0.55 + 0.45 * (Math.sin(gameTime * 6) > -0.3 ? 1 : 0.3);
      c.translate(x, y);
      c.rotate(a + Math.PI / 2); // (dessin d'origine : pointe vers le bas)
      c.rotate(Math.PI);
      c.scale(k, k);
      c.lineJoin = "round";
      c.fillStyle = "#f0bf45";
      c.strokeStyle = "#33241b";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, 9);
      c.lineTo(-8, -2);
      c.lineTo(-3, -2);
      c.lineTo(-3, -9);
      c.lineTo(3, -9);
      c.lineTo(3, -2);
      c.lineTo(8, -2);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }
    function lanterneDeSortie(c, e) {
      // lanterne de mineur accrochée au-dessus de l'ouverture (2.6.260 : on repère la sortie de loin)
      const L = lanterneSortie(e),
        eteinte = sortieFermee(e),
        fl = 0.85 + 0.15 * Math.sin(gameTime * 9 + e.i * 3);
      if (!eteinte) {
        c.save();
        c.globalCompositeOperation = "lighter";
        // à l'allumage : grand éclat qui retombe en une seconde
        const eclat = e.allumeT ? Math.max(0, 1 - (gameTime - e.allumeT)) : 0,
          hr = 30 + 40 * eclat;
        c.globalAlpha = Math.min(1, 0.7 * fl + 0.5 * eclat);
        c.drawImage(softDot("255,200,120"), L.x - hr, L.y - hr + 2, hr * 2, hr * 2);
        c.restore();
      }
      c.strokeStyle = "#1a120c";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(L.x, L.y - 9);
      c.lineTo(L.x, L.y - 5);
      c.stroke();
      c.fillStyle = "#2a1e16";
      c.beginPath();
      c.roundRect(L.x - 3.6, L.y - 5, 7.2, 9.5, 1.8);
      c.fill();
      if (eteinte) {
        // lanterne éteinte : verre sombre, mèche froide
        c.fillStyle = "#3b3a34";
        c.fillRect(L.x - 2.2, L.y - 3.4, 4.4, 6);
        c.fillStyle = "#16120e";
        c.fillRect(L.x - 0.5, L.y - 0.6, 1, 2.2);
      } else {
        c.fillStyle = `rgba(255,${190 + 30 * fl},110,1)`;
        c.fillRect(L.x - 2.2, L.y - 3.4, 4.4, 6);
        c.fillStyle = "#fff2c0";
        c.fillRect(L.x - 0.7, L.y - 2.4, 1.4, 3.6);
      }
      c.fillStyle = "#2a1e16";
      c.fillRect(L.x - 4, L.y - 5.6, 8, 1.4);
      c.fillRect(L.x - 4, L.y + 4, 8, 1.2);
      c.save();
      c.restore();
    }
    // 2.6.274 : sortie de pièce en échelle de bois dressée contre la paroi (la lanterne reste au-dessus)
    function echelleSortie(c, e, cx, cy) {
      const T = MT_TILE;
      c.save();
      c.translate(cx - e.dx * T * 0.15, cy - e.dy * T * 0.15);
      // trou sombre en haut de l'échelle, dans la paroi
      const gr = c.createRadialGradient(0, -T * 0.55, 1, 0, -T * 0.55, T * 0.6);
      gr.addColorStop(0, "rgba(4,3,6,.95)");
      gr.addColorStop(1, "rgba(4,3,6,0)");
      c.fillStyle = gr;
      c.beginPath();
      c.ellipse(0, -T * 0.5, T * 0.55, T * 0.45, 0, 0, 7);
      c.fill();
      // ombre au sol
      c.fillStyle = "rgba(0,0,0,.3)";
      c.beginPath();
      c.ellipse(0, T * 0.5, T * 0.42, T * 0.12, 0, 0, 7);
      c.fill();
      const h = T * 1.15,
        y0 = T * 0.48,
        hw = T * 0.27;
      // montants
      for (const sx of [-1, 1]) {
        c.strokeStyle = "#2a1a10";
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(sx * hw, y0);
        c.lineTo(sx * hw * 0.82, y0 - h);
        c.stroke();
        c.strokeStyle = "#9a6a3e";
        c.lineWidth = 2.2;
        c.stroke();
      }
      // barreaux
      for (let k = 0; k < 5; k++) {
        const t = (k + 0.5) / 5,
          y = y0 - h * t,
          w = hw * (1 - 0.18 * t);
        c.strokeStyle = "#2a1a10";
        c.lineWidth = 3.2;
        c.beginPath();
        c.moveTo(-w, y);
        c.lineTo(w, y);
        c.stroke();
        c.strokeStyle = "#c08a55";
        c.lineWidth = 1.6;
        c.stroke();
      }
      // le haut se perd dans le noir
      const fade = c.createLinearGradient(0, y0 - h, 0, y0 - h * 0.55);
      fade.addColorStop(0, "rgba(6,4,8,.9)");
      fade.addColorStop(1, "rgba(6,4,8,0)");
      c.fillStyle = fade;
      c.fillRect(-hw - 3, y0 - h - 2, hw * 2 + 6, h * 0.48);
      c.restore();
    }
    // Ouverture sombre dans le mur d'une pièce (2.6.255) : un trou de galerie qui s'enfonce dans le noir
    function merPaintMinePassage(c,cx,cy,T,dx,dy,locked){
 c.save();try{
 c.translate(cx,cy);c.rotate(Math.atan2(dy,dx));c.scale(T/24,T/24);c.lineJoin=c.lineCap="round";
 const shape=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d));};
 const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d));};
 const stone=c.createLinearGradient(-14,-16,10,16);stone.addColorStop(0,"#a5a08b");stone.addColorStop(.4,"#687366");stone.addColorStop(1,"#34443d");
 const recess=c.createLinearGradient(-14,0,12,0);recess.addColorStop(0,"#596457");recess.addColorStop(.4,"#273c36");recess.addColorStop(1,"#182a27");
 shape("M-17 -12 Q-8 -19 5 -16 Q14 -12 15 0 Q13 14 4 17 Q-9 19 -17 12 L-12 8 Q0 12 6 5 Q9 0 6 -5 Q0 -12 -12 -8Z",stone);
 shape("M-13 -8 Q0 -13 7 -8 Q14 0 7 8 Q0 13 -13 8Z",recess);
 line("M-16 -12 Q-5 -17 5 -14 M-16 12 Q-5 17 5 14","#c2b89a",.9);
 for(const a of [-9,-3,3]){line("M"+a+" -7 L"+(a+3)+" -8 M"+a+" 7 L"+(a+3)+" 8","#8e826b",.8);}
 if(locked){for(let j=-2;j<=2;j++){line("M-2 "+(j*3.2)+" L8 "+(j*3.2),"#534434",2);line("M-2 "+(j*3.2-.5)+" L8 "+(j*3.2-.5),"#a1855d",.6);}}
 else{for(const y of [-12,12]){const glow=c.createRadialGradient(-9,y,0,-9,y,8);glow.addColorStop(0,"rgba(247,193,113,.38)");glow.addColorStop(1,"rgba(247,193,113,0)");c.fillStyle=glow;c.fillRect(-17,y-8,16,16);shape("M-11 "+(y-2)+" h4 v4 h-4Z","#d9a968");}}
 }finally{c.restore();}
}
window.__merMinePassagePreview=merPaintMinePassage;
function merPaintWallDoor(c,d,kind,locked,opening=0){
  c.save();try{
    c.translate(d.x,d.y);c.scale(d.w/32,d.h/42);c.lineJoin=c.lineCap="round";
    const fill=(p,col)=>{c.fillStyle=col;c.fill(new Path2D(p));};
    const line=(p,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(p));};
    const stone=c.createLinearGradient(-18,-35,16,0);stone.addColorStop(0,"#a4a48a");stone.addColorStop(.38,"#748271");stone.addColorStop(1,"#394a42");
    const dark=c.createLinearGradient(0,-39,0,1);dark.addColorStop(0,"#101b1a");dark.addColorStop(.75,"#1b2c29");dark.addColorStop(1,"#536052");
    fill("M-18 0 L-19 -16 Q-22 -31 -10 -40 Q1 -47 12 -37 Q21 -30 20 -15 L18 0Z",stone);
    fill("M-12 0 L-13 -18 Q-14 -30 -5 -35 Q5 -40 11 -29 Q14 -24 13 -15 L12 0Z",dark);
    fill("M-12 0 L-13 -18 Q-14 -30 -5 -35 L-7 -26 -7 -3Z","#3f5046");
    fill("M12 0 L13 -18 Q14 -30 5 -35 L8 -26 8 -3Z","#263d35");
    if(kind==="timber"){
      for(const x of [-15,15]){fill("M"+(x-3)+" 0 l1 -33 5 -2 1 35Z","#66503a");line("M"+(x-1)+" -32 l1 31","#bc9870",1.3);}
      fill("M-19 -35 L0 -42 19 -35 18 -29 0 -35 -18 -29Z","#806345");line("M-18 -35 L0 -40 18 -35","#c7a77b",1.2);
      for(const x of [-14,14]){c.beginPath();c.arc(x,-32,1,0,Math.PI*2);c.fillStyle="#333b35";c.fill();}
    }else if(kind==="ancient"){
      for(const x of [-15,15]){for(let y=-30;y<0;y+=8){fill("M"+(x-4)+" "+y+" h8 v7 h-8Z","#9f987c");line("M"+(x-4)+" "+(y+7)+" h8","#514e42",1);}}
      fill("M-17 -31 Q0 -53 17 -31 L12 -25 Q0 -42 -12 -25Z","#a7a184");
      fill("M-4 -41 L4 -41 6 -33 0 -29 -6 -33Z","#c0b595");line("M0 -39 l-3 5 3 3 3 -3Z","#5d6758",1);
      for(const x of [-15,15])line("M"+x+" -26 v7 l-2 2 4 3","#d0c3a0",.7);
    }else{
      line("M-18 -12 Q-20 -26 -10 -37 Q-2 -44 8 -39 M16 -9 Q22 -24 13 -35","#b7b79a",1.2);
      line("M-17 -21 l5 -2 M14 -24 l5 -4 M-16 -9 l4 -3","#48584b",1);
      for(const x of [-16,16])fill("M"+x+" -8 q-6 -7 0 -12 q7 5 0 12Z","#6e8b55");
    }
    // A solid door leaf is visible even when traversal is available.
    // The following room is never visible through the doorway.
    const leaf=new Path2D("M-10 -1 L-10 -20 Q-10 -30 0 -33 Q10 -30 10 -20 L10 -1Z");
    c.save();try{
      c.clip(leaf);
      if(opening>0&&!locked){
        // Solid leaf swings inward; the dark recess is visible only during traversal.
        c.fillStyle="#171e1a";c.fillRect(-11,-34,22,34);
        c.translate(-10,0);c.scale(Math.max(.04,Math.cos(Math.min(1,opening)*Math.PI*.48)),1);c.translate(10,0);
      }
      const wood=c.createLinearGradient(-10,-31,10,0);
      if(kind==="ancient"){wood.addColorStop(0,"#a0977e");wood.addColorStop(.52,"#736e5c");wood.addColorStop(1,"#484b40");}
      else{wood.addColorStop(0,"#a48659");wood.addColorStop(.55,"#735439");wood.addColorStop(1,"#47362a");}
      c.fillStyle=wood;c.fillRect(-11,-34,22,34);
      if(kind==="ancient"){
        line("M-10 -22 H10 M-10 -12 H10 M0 -22 V-1","#45483e",1.3);
        line("M-9 -21 H9 M-9 -11 H9","#b2a488",.7);
        line("M0 -27 l-5 5 5 5 5 -5Z","#c1ad79",1);
      }else{
        for(const x of [-6,-2,2,6]){
          line("M"+x+" -34 V0","#47362b",.85);
          line("M"+(x+.8)+" -32 V0","#bb9661",.5);
        }
        for(const y of [-23,-8]){
          line("M-11 "+y+" H11","#393b32",2.5);
          line("M-11 "+(y-.6)+" H11","#7f7d68",.65);
        }
      }
      if(locked){
        line("M-10 -15 H10","#373a34",3.3);
        fill("M-3 -18 H3 V-11 H-3Z","#ae915e");
        line("M0 -18 v-3 q-3 -4 -4 0 v3","#383b33",1.2);
      }else{
        c.beginPath();c.arc(5,-13,2.4,0,Math.PI*2);c.strokeStyle="#dcc18a";c.lineWidth=1.2;c.stroke();
      }
    }finally{c.restore();}
    if(!locked){
      for(const x of [-18,18]){c.fillStyle="#483e31";c.fillRect(x-2,-17,4,7);c.fillStyle="#e0b679";c.fillRect(x-1,-16,2,4);}
    }
    line("M-13 0 Q0 1 13 0","#9a9981",1.3);
  }finally{c.restore();}
}
window.__merWallDoorPreview=merPaintWallDoor;
function drawMineSorties(c) {
 const T=MT_TILE;
 for(const e of mine.map.exits||[]){
 if(merRoomMode()&&mine.map.rooms[e.from]!==mine.room)continue;
 const cx=(e.i+.5)*T,cy=(e.j+.5)*T;
 if(merRoomMode()){merPaintWallDoor(c,merWallDoor(e,mine.room,T),merWallDoorStyle(e),sortieFermee(e),mine.doorOpening?.e===e?Math.min(1,mine.doorOpening.t/.30):0);continue;}
 c.save();c.translate(cx,cy);c.rotate(Math.atan2(e.dy,e.dx));
 const g=c.createLinearGradient(-T*.85,0,T*.9,0);
 g.addColorStop(0,"rgba(35,29,24,0)");g.addColorStop(.45,"rgba(58,49,39,.32)");g.addColorStop(1,"rgba(28,30,29,.48)");
 c.fillStyle=g;c.beginPath();c.moveTo(-T*.85,-T*.35);
 c.bezierCurveTo(-T*.4,-T*.46,T*.05,-T*.65,T*.9,-T*.54);
 c.lineTo(T*.9,T*.54);c.bezierCurveTo(T*.1,T*.67,-T*.4,T*.45,-T*.85,T*.35);c.closePath();c.fill();
 for(let j=0;j<12;j++){
 const u=Math.sin((e.i*73+e.j*31+j*19)*12.9898)*43758.5453;
 const f=u-Math.floor(u),x=(-.7+j*.14)*T,y=(f-.5)*T*.65;
 c.fillStyle=j%3===0?"rgba(163,143,109,.26)":"rgba(32,29,25,.28)";
 c.beginPath();c.ellipse(x,y,T*(.025+f*.045),T*.022,f*3,0,Math.PI*2);c.fill();
 }
 for(const side of [-1,1]){
 for(let j=0;j<5;j++){
 const x=(-.48+j*.32)*T,y=side*T*(.63+.06*Math.sin(j*2+e.i));
 const rg=c.createRadialGradient(x-T*.04,y-T*.04,0,x,y,T*.23);
 rg.addColorStop(0,"#77786c");rg.addColorStop(.55,"#50554f");rg.addColorStop(1,"#303631");
 c.fillStyle=rg;c.beginPath();c.moveTo(x-T*.18,y);
 c.bezierCurveTo(x-T*.22,y-T*.13,x+T*.08,y-T*.22,x+T*.18,y-T*.08);
 c.bezierCurveTo(x+T*.25,y+T*.12,x-T*.08,y+T*.18,x-T*.18,y);c.fill();
 }
 c.beginPath();c.moveTo(-T*.42,side*T*.48);
 c.quadraticCurveTo(-T*.08,side*T*.73,T*.24,side*T*.62);
 c.quadraticCurveTo(T*.66,side*T*.76,T*.94,side*T*.55);
 c.strokeStyle="rgba(41,42,40,.65)";c.lineWidth=T*.09;c.lineCap="round";c.stroke();
 c.strokeStyle="#777064";c.lineWidth=T*.045;c.stroke();
 }
 if(sortieFermee(e)){c.strokeStyle="#6a5140";c.lineWidth=T*.09;for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(T*.25,j*T*.19);c.lineTo(T*.65,j*T*.19);c.stroke();}}
 if(!sortieFermee(e)){
 for(const side of [-1,1]){
 const lx=-T*.28,ly=side*T*.56;
 const glow=c.createRadialGradient(lx,ly,0,lx,ly,T*.58);
 glow.addColorStop(0,"rgba(255,195,105,.24)");
 glow.addColorStop(1,"rgba(255,195,105,0)");
 c.fillStyle=glow;c.fillRect(lx-T*.58,ly-T*.58,T*1.16,T*1.16);
 c.fillStyle="#44382c";c.fillRect(lx-T*.075,ly-T*.12,T*.15,T*.24);
 c.fillStyle="#e9b86d";c.fillRect(lx-T*.035,ly-T*.075,T*.07,T*.15);
 }
 }
 c.restore();
 }
}
function mineSortiePiece() {
      const T=MT_TILE, rooms=mine.map.rooms;
      if(!rooms)return;
      const r=rooms.find(q=>foot.x/T>=q.x0&&foot.x/T<q.x1+1&&foot.y/T>=q.y0&&foot.y/T<q.y1+1);
      if(r&&!merRoomMode())mine.room=r;
    }
function wormSurface(m, a, r) {
      for (const distance of [36, 24, 48]) {
        for (const offset of [0, 0.58, -0.58, 1.16, -1.16, 1.9, -1.9, Math.PI]) {
          const x = m.x + Math.cos(a + offset) * distance,
            y = m.y + Math.sin(a + offset) * distance;
          if (Math.hypot(x - foot.x, y - foot.y) < 17 || isMineBlocked(x, y, r + 1)) continue;
          if (mineLineOfSight(m.x, m.y, x, y)) return { x, y };
        }
      }
      return null;
    }
    const MINE_DETOUR_ANGLES = [0.55, 1.05, 1.57, 2.15, 2.62, Math.PI];
    function mineMobCanStand(m, D, x, y) {
      if (D.ghost)
        return x > MT_TILE && y > MT_TILE && x < (mine.cols - 1) * MT_TILE && y < (mine.rows - 1) * MT_TILE;
      return D.fly || m.under ? !isMineWall(x, y) : !isMineBlocked(x, y, D.r * 0.6);
    }
    function recoverMineMob(m, D) {
      if (mineMobCanStand(m, D, m.x, m.y)) return true;
      const startX = m.x,
        startY = m.y;
      for (const radius of [3, 6, 10, 16, 24, 34, 46]) {
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8,
            x = startX + Math.cos(a) * radius,
            y = startY + Math.sin(a) * radius;
          if (mineMobCanStand(m, D, x, y)) {
            m.x = x;
            m.y = y;
            m.detour = null;
            return true;
          }
        }
      }
      return false;
    }
    function stepMineMob(m, D, heading, speed, dt) {
      if (dt <= 0 || speed <= 0) return true;
      const distance = speed * dt;
      const tryStep = (angle, look = distance) => {
        const dx = Math.cos(angle),
          dy = Math.sin(angle);
        const x = m.x + dx * distance,
          y = m.y + dy * distance;
        if (
          !mineMobCanStand(m, D, m.x + dx * distance * 0.5, m.y + dy * distance * 0.5) ||
          !mineMobCanStand(m, D, x, y) ||
          (look > distance && !mineMobCanStand(m, D, m.x + dx * look, m.y + dy * look))
        )
          return false;
        m.x = x;
        m.y = y;
        m.a = angle;
        return true;
      };
      if (m.detour) {
        m.detour.left -= dt;
        if (m.detour.left > 0 && tryStep(m.detour.angle)) return true;
        m.detour = null;
      }
      if (tryStep(heading)) return true;
      const side = m.detourSide || 1;
      for (const offset of MINE_DETOUR_ANGLES) {
        for (const sign of [side, -side]) {
          const angle = heading + offset * sign;
          if (!tryStep(angle, distance + 3)) continue;
          m.detourSide = sign;
          m.detour = { angle, left: offset >= 1.57 ? 0.48 : 0.3 };
          return false;
        }
      }
      // Dans un recoin étroit, reculer vers le dernier pas encore praticable.
      if (tryStep(heading + Math.PI)) {
        m.detour = { angle: heading + Math.PI, left: 0.4 };
      }
      m.detourSide = -side;
      return false;
    }
    function stepWorm(m, D, a, d, dt, dust) {
      if (dt <= 0) return;
      const r = D.r * 0.6;
      if (m.tunnel) {
        const U = m.tunnel;
        U.left = Math.max(0, U.left - dt);
        const q = 1 - U.left / U.time;
        m.x = U.x0 + (U.x - U.x0) * q;
        m.y = U.y0 + (U.y - U.y0) * q;
        if (Math.random() < dt * 18) dust(2);
        if (!U.left) {
          m.tunnel = null;
          m.under = 0;
          m.cd = Math.max(m.cd, 0.42);
          dust(13);
        }
        return;
      }
      const startBurrow = () => {
        const exit = wormSurface(m, a, r);
        if (!exit) return false;
        const time = Math.max(0.62, Math.hypot(exit.x - m.x, exit.y - m.y) / (D.sp * 1.8));
        m.tunnel = { ...exit, x0: m.x, y0: m.y, time, left: time };
        m.under = 1;
        m.blockedT = 0;
        m.stT = 5 + Math.random() * 2;
        dust(8);
        return true;
      };
      if (d < 170 && m.stT <= 0 && startBurrow()) return;
      if (stepMineMob(m, D, a, D.sp, dt)) {
        m.blockedT = Math.max(0, (m.blockedT || 0) - dt * 0.6);
      } else {
        m.blockedT = (m.blockedT || 0) + dt;
        if (m.blockedT > 0.48) startBurrow();
      }
    }
    function mineUpdate(dt) {
      gameTime += dt;
      partie.dayT += dt;
      tickToast(dt);
      shake = Math.max(0, shake - dt * 2);
      mineStep(dt);
      if (!mine.on) return;
      updateMineFauna(dt);
      updateMineAir(dt);
      updateMineZoneParticles(dt);
      updateLostMiner(dt);
      updateMineSurprises(dt);
      if (!mine.on) return;
      for (const rk of mine.rocks) rk.shk = Math.max(0, rk.shk - dt);
      // créatures
      for (let i = mine.mons.length - 1; i >= 0; i--) {
        const m = mine.mons[i],
          D = MINE_CREATURES[m.k];
        const burn = burnDamage(m, dt);
        if (burn > 0) {
          m.hp -= burn;
          if (m.hp <= 0) {
            defeatMineEnemy(m, i);
            continue;
          }
        }
        m.flash = Math.max(0, m.flash - dt);
        m.cd = Math.max(0, m.cd - dt);
        m.t += dt;
        if (m.tas > 0) {
          // squelette à terre : il se relève après un moment
          m.tas -= dt;
          m.awake = false;
          if (m.tas <= 0) {
            m.awake = true;
            popText(m.x, m.y - 22, "Il se relève !", "255,210,150");
          }
          continue;
        }
        const dx = foot.x - m.x,
          dy = foot.y - m.y,
          d = Math.hypot(dx, dy);
        if (d < (D.boss ? 230 : 160) && (d < 40 || D.ghost || mineLineOfSight(foot.x, foot.y, m.x, m.y)))
          m.awake = true;
        if (D.boss && m.awake) {
          m.sumT -= dt;
          // annonce façon Archero (2.6.286) : 0,6 s avant, deux cercles rouges là où les serviteurs vont surgir
          if (m.sumT <= REGLAGES.archero.annonceInvocation && !m.invoc && mine.mons.length < 14)
            // (de part et d'autre du boss, hors de son corps, pour que les cercles se voient)
            m.invoc = [-1, 1].map((sg) => {
              let x = m.x + sg * (D.r + 20),
                y = m.y + 10;
              if (isMineBlocked(x, y, 6))
                [x, y] = [m.x + (Math.random() - 0.5) * 30, m.y + (Math.random() - 0.5) * 30];
              return { kind: "cercle", x, y, r: 14 };
            });
          if (m.sumT <= 0 && mine.mons.length < 14) {
            m.sumT = 7;
            const lieux = m.invoc || [];
            m.invoc = null;
            for (let q = 0; q < 2; q++) {
              const k2 = D.minion,
                D2 = MINE_CREATURES[k2];
              mine.mons.push({
                k: k2,
                x: lieux[q]?.x ?? m.x + (Math.random() - 0.5) * 30,
                y: lieux[q]?.y ?? m.y + (Math.random() - 0.5) * 30,
                hp: D2.hp * 2,
                max: D2.hp * 2,
                dmg: D2.dmg,
                a: 0,
                t: 0,
                flash: 0,
                cd: 1,
                awake: true,
                ph: Math.random() * 7,
              });
            }
            if (audioCtx) tone(110, 0.4, "sawtooth", 0.04, 0, -40);
          }
        }
        if (!m.awake || (!m.tunnel && !recoverMineMob(m, D))) continue;
        if (m.k === "lanternMoth") {
          // la phalène vole un peu devant toi, vers la sortie suivante de la pièce (ou l'échelle)
          const T = MT_TILE,
            RM = mine.map.rooms,
            ri = RM ? RM.indexOf(mine.room || RM[0]) : -1,
            ex = (mine.map.exits || []).find((e) => e.from === ri && e.to > ri),
            but = ex ? { x: (ex.i + 0.5) * T, y: (ex.j + 0.5) * T } : mine.map.end,
            d = Math.hypot(but.x - foot.x, but.y - foot.y) || 1,
            k = Math.min(1, 52 / d),
            tx = foot.x + (but.x - foot.x) * k,
            ty = foot.y + (but.y - foot.y) * k - 14;
          m.x += (tx - m.x) * Math.min(1, dt * 2) + Math.sin(gameTime * 0.85) * 0.3;
          m.y += (ty - m.y) * Math.min(1, dt * 2) + Math.sin(gameTime * 1.2) * 0.2;
          continue;
        }
        if (m.k === "micaDrowned" && mine.map.water) {
          const E = mine.map.water,
            cx = (E.x0 + E.x1 + 1) / 2,
            cy = (E.y0 + E.y1 + 1) / 2;
          m.x = (cx + (E.x1 - E.x0) * 0.4 * Math.sin(m.t * 0.72)) * MT_TILE;
          m.y = (cy + 0.45 * Math.cos(m.t * 1.2)) * MT_TILE;
        }
        let a = Math.atan2(dy, dx);
        if (D.fly) a += Math.sin(m.t * 3 + m.ph) * 0.9;
        // Comportements propres à chaque créature
        let spd = D.sp,
          turn = 5;
        m.stT = (m.stT || 0) - dt;
        const dust = (n) => {
          for (let p = 0; p < n; p++) {
            const q = Math.random() * 7;
            mine.parts.push({
              x: m.x,
              y: m.y,
              vx: Math.cos(q) * 50,
              vy: Math.sin(q) * 50,
              life: 0.4,
              c: MINE_ZONES[mine.map.z].floor[1],
            });
          }
        };
        if (m.k === "worm" || D.burrow)
          stepWorm(
            m,
            D,
            a,
            d,
            dt * REGLAGES.mine.vitesseMarche * REGLAGES.mine.marcheMonstres * elementalMobility(m),
            dust,
          );
        else if (m.k === "spider" || m.k === "eel" || D.beh === "leap") {
          const sp2 = D.lsp || (m.k === "spider" ? 260 : 230),
            dur = D.ldur || (m.k === "spider" ? 0.28 : 0.45),
            cd = D.lcd || (m.k === "spider" ? 1.6 : 2.6),
            rg = D.lrg || (m.k === "spider" ? 120 : 150);
          if (m.st === "leap") {
            spd = sp2;
            turn = 0;
            if (m.stT <= 0) {
              m.st = "";
              m.stT = cd + Math.random();
              m.recoveryUntil=gameTime+.38;
            }
          } else if (m.st === "leapWind") {
            // annonce façon Archero : un cercle rouge marque l'arrivée du saut
            spd = 0;
            turn = 0;
            if (m.stT <= 0) {
              m.st = "leap";
              m.stT = dur;
            }
          } else if (m.stT <= 0 && d < rg && d > 28) {
            m.st = "leapWind";
            m.a = Math.atan2(dy, dx);
            m.stT = REGLAGES.archero.annonce;
            const L = Math.min(d, sp2 * dur * REGLAGES.mine.vitesseMarche);
            m.ann = {
              kind: "cercle",
              x: m.x + Math.cos(m.a) * L,
              y: m.y + Math.sin(m.a) * L,
              r: D.r + 14,
              dur: m.stT,
            };
          }
        } else if (m.k === "beetle" || D.beh === "charge") {
          if (m.st === "wind") {
            spd = 0;
            if (Math.sin(gameTime * 30) > 0) m.flash = Math.max(m.flash, 0.04);
            if (m.stT <= 0) {
              m.st = "charge";
              m.stT = 0.9;
            }
          } else if (m.st === "charge") {
            spd = 200;
            turn = 0;
          } else if (m.stT <= 0 && d < 150 && mineLineOfSight(foot.x, foot.y, m.x, m.y)) {
            m.st = "wind";
            m.stT = REGLAGES.archero.annonceCharge;
            m.a = Math.atan2(dy, dx);
            // annonce façon Archero : trait rouge sur la ligne de la charge
            m.ann = {
              kind: "trait",
              a: m.a,
              len: 180 * REGLAGES.mine.vitesseMarche,
              w: D.r * 2 + 6,
              dur: m.stT,
            };
          }
          if (m.st === "charge" && m.stT <= 0) {
            m.st = "";
            m.stT = 2.4;
            m.recoveryUntil=gameTime+.55;
          }
        } else if (m.k === "firebat" || D.beh === "swoop") {
          if (m.st === "swoop") {
            spd = 185;
            turn = 8;
            if (m.stT <= 0) {
              m.st = "";
              m.stT = 2.2 + Math.random();
              m.recoveryUntil=gameTime+.42;
            }
          } else if (m.st === "swoopWind") {
            // annonce façon Archero : la créature se fige, un trait rouge vise le héros
            spd = 0;
            if(m.stT > .22) m.ann.a = Math.atan2(dy, dx);
            if (m.stT <= 0) {
              m.st = "swoop";
              m.a = m.ann.a;
              m.stT = 0.6;
            }
          } else {
            a = Math.atan2(dy, dx) + (d < 80 ? Math.PI / 2 : 0.5);
            if (m.stT <= 0 && d < 140) {
              m.st = "swoopWind";
              m.stT = REGLAGES.archero.annonce;
              m.ann = {
                kind: "trait",
                a: Math.atan2(dy, dx),
                len: Math.min(150, d + 30),
                w: D.r * 2 + 6,
                dur: m.stT,
              };
            }
          }
        }
        if (m.k !== "worm" && m.k !== "micaDrowned" && !D.burrow && !D.peaceful) {
          if((m.recoveryUntil||0)>gameTime) spd*=.25;
          const heading = turn ? m.a + angDiff(a, m.a) * Math.min(1, dt * turn) : m.a;
          const rushing = m.st === "charge" || m.st === "leap";
          if (rushing) m.detour = null;
          if (
            !stepMineMob(
              m,
              D,
              heading,
              spd *
                REGLAGES.mine.vitesseMarche *
                // (2.6.277 : la marche est plus lente ; ruées, sauts et piqués gardent leur vitesse)
                (m.st === "charge" || m.st === "leap" || m.st === "swoop"
                  ? 1
                  : REGLAGES.mine.marcheMonstres * (D.boss ? 1 : (m.flash>0 ? .72 : 1.16))) *
                (m.stunUntil > gameTime ? 0 : elementalMobility(m)),
              dt,
            ) &&
            rushing
          ) {
            m.st = "";
            m.stT = 1.2;
            if (m.guardian && mine.map.pillars.some((p) => Math.hypot(p.x - m.x, p.y - m.y) < 28)) {
              m.armorBroken = true;
              m.stunUntil = gameTime + 2.2;
              m.stT = 2.6;
              popText(m.x, m.y - 25, "Cuirasse fissurée !", "255,210,133");
              shake = Math.max(shake, 0.14);
              dust(9);
            }
            if (m.k === "beetle" || m.k === "golemScories") {
              shake = Math.max(shake, 0.12);
              dust(10);
            }
          }
        }
        if ((m.k === "sporeking" || m.k === "cgolem") && d < 130 && gameTime >= (m.nextHazard ?? 0)) {
          m.nextHazard = gameTime + 5;
          mine.hazards.push({
            kind: m.k === "sporeking" ? "spore" : "shock",
            x: m.x,
            y: m.y,
            start: gameTime + 0.65,
            hit: false,
          });
        }
        if (
          !m.under &&
          Math.hypot(foot.x - m.x, foot.y - m.y) < D.r + 8 &&
          m.cd <= 0 &&
          !(m.recoveryUntil>gameTime) &&
          !["wind","leapWind","swoopWind"].includes(m.st) &&
          mine.hurtT <= 0 &&
          elementalMobility(m) > 0 &&
          !D.peaceful &&
          !(m.stunUntil > gameTime)
        ) {
          const dmg =
            (m.st === "charge" || m.st === "leap") && partie.outfit.shirt === "timberPlate"
              ? Math.ceil(m.dmg * 0.7)
              : m.dmg;
          mine.php -= dmg;
          mine.hurtT = 0.8;
          m.cd = 1;
          shake = Math.max(shake, 0.2);
          popText(foot.x, foot.y - 26, "-" + dmg, "255,110,90");
          if (audioCtx) tone(180, 0.12, "sawtooth", 0.05, 0, -60);
          mineRecoil(m.x, m.y, 6);
          if (mine.php <= 0) {
            mineExit(true);
            return;
          }
        }
      }
      // Épauler avant de tirer. Une cible passée derrière la roche annule le tir.
      const model = landCombatModel();
      mine.fireT = Math.max(0, mine.fireT - dt);
      if (model && dt > 0 && mine.musket?.target && gameTime - mine.musket.start >= MUSKET_AIM) {
        const S = mine.musket,
          m = S.target;
        S.target = null;
        if (
          m === mine.target &&
          mine.mons.includes(m) &&
          m.awake &&
          !m.under &&
          mineLineOfSight(foot.x, foot.y, m.x, m.y) &&
          Math.hypot(m.x - foot.x, m.y - foot.y) < (model.blade ? model.range : 175) &&
          spendWeaponAmmo(model)
        ) {
          S.angle = Math.atan2(m.y - foot.y, m.x - foot.x);
          S.fired = gameTime;
          mine.fireT = (1.2 + MUSKET_AIM) * model.reload - MUSKET_AIM;
          weaponFeedback(model);
          if (model.blade) {
            if (model.tool) S.tool = model.tool;
            if (model === FIELD_GEAR.deckBlade) wearDeckBlade();
            hitMineEnemy(m, 2 * model.damage * coupLame(model, m.x, m.y), model.element);
            const sweep=mine.mons.filter(q=>q!==m&&!q.under&&!MINE_CREATURES[q.k].peaceful&&Math.hypot(q.x-foot.x,q.y-foot.y)<model.range&&Math.cos(Math.atan2(q.y-foot.y,q.x-foot.x)-S.angle)>.15&&mineLineOfSight(foot.x,foot.y,q.x,q.y)).slice(0,4);
            for(const q of sweep) hitMineEnemy(q,model.damage*1.5,model.element);
            if (model.element === "storm") {
              const second = mine.mons.find(
                (q) =>
                  q !== m &&
                  !q.under &&
                  !MINE_CREATURES[q.k].peaceful &&
                  Math.hypot(q.x - m.x, q.y - m.y) < 60 &&
                  mineLineOfSight(m.x, m.y, q.x, q.y),
              );
              if (second) {
                arcStrike(m, second);
                hitMineEnemy(second, model.damage, "storm");
              }
            }
          } else {
            const a = S.angle,
              reach = Math.min(26, Math.hypot(m.x - foot.x, m.y - foot.y) * 0.65);
            let x = foot.x + Math.cos(a) * reach,
              y = foot.y + Math.sin(a) * reach;
            if (isMineWall(x, y) || !mineLineOfSight(foot.x, foot.y, x, y)) {
              x = foot.x + Math.cos(a) * 7;
              y = foot.y + Math.sin(a) * 7;
            }
            const speed = model.bow ? 395 : 620;
            mine.shots.push({
              x,
              y,
              vx: Math.cos(a) * speed,
              vy: Math.sin(a) * speed,
              life: model.bow ? 0.55 : 0.45,
              k: 2 * model.damage,
              perce: model.perce ? 1 : 0,
              recul: !!model.recul,
              arrow: model.bow ? partie.selectedArrow : null,
              element: model.bow ? ARROWS[partie.selectedArrow].element : null,
            });
          }
        } else {
          mine.musket = null;
          mine.fireT = 0.22;
        }
      }
      // 2.6.267 — tir à l'arrêt façon Archero : immobile, le héros vise seul la créature la plus proche
      // (toucher une créature change toujours la cible) ; il n'attaque pas pendant qu'on le déplace
      const bouge = foot.moving && !foot.goal?.chase,
        portee = model?.blade ? model.range : model?.bow ? 145 : 170;
      if (!mine.target && !bouge && model && weaponCanShoot(model)) {
        let best = null,
          bd = portee; // au corps à corps : seulement ce qui est à portée de lame, sans marcher
        for (const m of mine.mons) {
          const D = MINE_CREATURES[m.k];
          if (!m.awake || m.under || m.tas > 0 || !D || D.peaceful || m.k === "lanternMoth") continue;
          const dm = Math.hypot(m.x - foot.x, m.y - foot.y);
          if (dm < bd && mineLineOfSight(foot.x, foot.y, m.x, m.y)) {
            bd = dm;
            best = m;
          }
        }
        if (best) mine.target = mine.cibleAuto = best;
      }
      // une cible choisie toute seule qui s'éloigne hors de portée est lâchée (on ne la poursuit pas)
      if (
        mine.target &&
        mine.target === mine.cibleAuto &&
        Math.hypot(mine.target.x - foot.x, mine.target.y - foot.y) > portee * 1.15
      )
        mine.target = mine.cibleAuto = null;
      const selected = mine.target,
        range = portee;
      // Au corps à corps, le personnage s'approche tout seul de la créature sélectionnée (comme sur les îles)
      if (
        selected &&
        selected !== mine.cibleAuto &&
        model?.blade &&
        !selected.under &&
        mine.mons.includes(selected)
      ) {
        const dq = Math.hypot(selected.x - foot.x, selected.y - foot.y);
        if (dq > model.range * 0.8) {
          if (
            gameTime - (foot.manualT ?? -9) > 0.6 &&
            (!foot.goal ||
              (foot.goal.chase && Math.hypot(foot.goal.x - selected.x, foot.goal.y - selected.y) > 18))
          )
            foot.goal = { k: "chase", chase: true, x: selected.x, y: selected.y };
        } else if (foot.goal?.chase) foot.goal = null;
      } else if (foot.goal?.chase) foot.goal = null;
      if (
        selected &&
        !bouge &&
        weaponCanShoot(model) &&
        dt > 0 &&
        mine.fireT <= 0 &&
        !mine.musket?.target &&
        !selected.under &&
        Math.hypot(selected.x - foot.x, selected.y - foot.y) < range &&
        mineLineOfSight(foot.x, foot.y, selected.x, selected.y)
      ) {
        mine.musket = beginLandMusket(selected);
      }
      for (let i = mine.shots.length - 1; i >= 0; i--) {
        const s = mine.shots[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        let hit = isMineWall(s.x, s.y);
        if (!hit && !s.flare)
          for (let j = mine.mons.length - 1; j >= 0; j--) {
            const m = mine.mons[j];
            if (
              m.under ||
              MINE_CREATURES[m.k].peaceful ||
              Math.hypot(m.x - s.x, m.y - s.y) >= MINE_CREATURES[m.k].r + 3
            )
              continue;
            if (s.touches?.has(m)) continue;
            hit = true;
            hitMineEnemy(m, s.k, s.element, s.arrow === "r:flechefer");
            // fusil de corsaire : la créature est repoussée ; carabine : la balle continue vers une 2e créature
            if (s.recul && mine.mons.includes(m)) {
              const L = Math.hypot(s.vx, s.vy) || 1,
                nx = m.x + (s.vx / L) * 18,
                ny = m.y + (s.vy / L) * 18;
              if (!isMineWall(nx, ny)) {
                m.x = nx;
                m.y = ny;
              }
            }
            if (s.perce > 0) {
              s.perce--;
              (s.touches = s.touches || new Set()).add(m);
              s.k *= 0.7;
              hit = false;
            }
            break;
          }
        if (hit || s.life <= 0) {
          if (s.element === "light" || s.flare) addArrowLight(s.x, s.y, mine.map);
          mine.shots.splice(i, 1);
        }
      }
      for (let i = mine.parts.length - 1; i >= 0; i--) {
        const p = mine.parts[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.9;
        p.vy *= 0.9;
        p.life -= dt;
        if (p.life <= 0) mine.parts.splice(i, 1);
      }
      mineHazards(dt);
      if (mine.on) updateMineOxygen(dt);
      if (mine.on) updateMineHeat(dt);
    }
    function mineRecoil(x, y, dist) {
      const dx = foot.x - x,
        dy = foot.y - y,
        d = Math.hypot(dx, dy);
      if (!d) return;
      const px = foot.x + (dx / d) * dist,
        py = foot.y + (dy / d) * dist;
      if (!isMineBlocked(px, py, 6)) {
        foot.x = px;
        foot.y = py;
      }
    }
    function mineHazards(dt) {
      if (dt <= 0) return;
      for (let i = mine.hazards.length - 1; i >= 0; i--) {
        const h = mine.hazards[i],
          age = gameTime - h.start,
          spore = h.kind === "spore";
        if (age > (spore ? 2.1 : 0.9)) {
          mine.hazards.splice(i, 1);
          continue;
        }
        if (age < 0 || h.hit) continue;
        const d = Math.hypot(foot.x - h.x, foot.y - h.y),
          radius = age * 100;
        if (spore ? d > 53 : Math.abs(d - radius) > 12) continue;
        h.hit = true;
        const protectedGear = spore
          ? partie.outfit.head === "sporeMask"
          : partie.outfit.pants === "geodeGreaves";
        const damage = spore ? (protectedGear ? 4 : 8) : protectedGear ? 6 : 10;
        if (spore) mine.sporeSlow = gameTime + (protectedGear ? 0.8 : 1.6);
        else mineRecoil(h.x, h.y, protectedGear ? 8 : 16);
        mine.php -= damage;
        popText(foot.x, foot.y - 25, (spore ? "Spores" : "Onde") + " −" + damage, "255,175,130");
        if (mine.php <= 0) {
          mineExit(true);
          return;
        }
      }
    }
    function drawMineHazards(c) {
      for (const h of mine.hazards) {
        const age = gameTime - h.start,
          spore = h.kind === "spore";
        if (age < 0) continue; // (2.6.286 : pendant l'élan, c'est le cercle rouge des annonces)
        const radius = spore ? 53 : Math.max(2, age * 100);
        c.save();
        c.globalAlpha = age < 0 ? 0.52 : 0.38;
        c.strokeStyle = spore ? "#e1c269" : "#a7e6ff";
        c.lineWidth = age < 0 ? 1.5 : 3;
        if (age < 0) c.setLineDash([4, 5]);
        if (spore && age >= 0) {
          c.fillStyle = "#bd96545c";
          c.beginPath();
          c.arc(h.x, h.y, radius, 0, 7);
          c.fill();
        }
        c.beginPath();
        c.arc(h.x, h.y, radius, 0, 7);
        c.stroke();
        c.restore();
      }
    }
    function hitMineEnemy(m, base, element, piercing = false) {
      const index = mine.mons.indexOf(m);
      if (index < 0 || MINE_CREATURES[m.k].peaceful) return;
      const D = MINE_CREATURES[m.k],
        armored =
          m.k === "crab" ||
          m.k === "beetle" ||
          m.k === "golem" ||
          m.k === "geode" ||
          m.k === "golemScories" ||
          m.k === "soldatCorail" ||
          m.k === "cgolem" ||
          m.k === "stoneguard";
      const dm =
        (1 + 0.12 * (partie.level - 1)) *
        (buffs.ragout > 0 ? 1.25 : 1) *
        (buffs.rest > 0 ? 1.1 : 1) *
        base *
        (m.guardian && !m.armorBroken ? (piercing ? 0.65 : 0.4) : armored && !piercing ? 0.72 : 1);
      m.hp -= dm * (D.boss || m.boss || m.guardian || m.elite ? 1 : 1.65);
      m.flash = 0.19;
      if(!D.boss && !m.guardian && !m.under && D.r<16){
        const dx=m.x-foot.x,dy=m.y-foot.y,L=Math.hypot(dx,dy)||1;
        const nx=m.x+dx/L*6,ny=m.y+dy/L*6;
        if(mineMobCanStand(m,D,nx,ny)){m.x=nx;m.y=ny;}
      }
      shake=Math.max(shake,0.065);
      m.awake = true;
      impactElement(m, element, dm, !D.boss && D.r < 12);
      popText(m.x, m.y - 12, String(Math.round(dm * 10)), combatTint(element));
      if (m.hp <= 0) defeatMineEnemy(m, index);
    }
    function defeatMineEnemy(m, index) {
      // le squelette s'effondre une première fois, puis se relève avec la moitié de sa vie
      if (m.k === "squelette" && !m.releve) {
        m.releve = true;
        m.tas = REGLAGES.mine.squeletteReleve;
        m.hp = Math.ceil(m.max / 2);
        m.awake = false;
        if (mine.target === m) mine.target = null;
        popText(m.x, m.y - 20, "Il s'effondre…", "220,225,210");
        if (audioCtx)
          for (let k = 0; k < 4; k++) tone(700 + Math.random() * 500, 0.04, "triangle", 0.03, k * 0.06);
        return;
      }
      // Épée du roi : chaque créature vaincue rend 3 PV
      if (landCombatModel() === FIELD_GEAR.roiBlade && mine.php < 100) {
        mine.php = Math.min(100, mine.php + 3);
        popText(foot.x, foot.y - 26, "+3", "150,230,140");
      }
      if (m.elite) {
        gainMineLoot(MINE_ZONES[mine.map.z].gem, 1, m.x, m.y);
        const n = REGLAGES.elite.orBase + mine.floor;
        partie.gold += n;
        showGold();
        popText(m.x, m.y - 30, "Élite vaincue · +" + n + " or", "255,215,110");
      }
      if (mine.target === m) mine.target = null;
      mine.mons.splice(index, 1);
      if (m.boss) onMineBossDefeated(m);
      if (m.guardian) {
        mine.ladder = { ...mine.map.end };
        for (const rock of mine.rocks) rock.sealed = false;
        victory("BÉLIER VAINCU", "Filon riche et échelle accessibles");
        grantMineGear("timberPlate");
      }
      gainXp(2 + Math.min(6, mine.map.z) * 2);
      for (let p = 0; p < 12; p++) {
        const a = Math.random() * 7,
          v = 40 + Math.random() * 90;
        mine.parts.push({
          x: m.x,
          y: m.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 0.5,
          c: "200,60,50",
        });
      }
      if (Math.random() < 0.24)
        gainMineLoot(
          mine.floor >= 3 && Math.random() < 0.1 ? MINE_ZONES[mine.map.z].gem : "r:charbon",
          1,
          m.x,
          m.y,
        );
      if (audioCtx) noise(0.15, 0.1, 400);
    }
    function updateMineHeat(dt) {
      buffs.cool = Math.max(0, (buffs.cool || 0) - dt);
      if (!mine.on || mine.map.z !== 5) return;
      if (buffs.cool > 0 || (typeof accHas === "function" && accHas("givre"))) return;
      mine.heatT = (mine.heatT || 0) + dt;
      if (mine.heatT >= 1) {
        mine.heatT = 0;
        const dmg = partie.outfit.shoes === "basaltBoots" ? 1 : 2;
        mine.php -= dmg;
        if (Math.random() < 0.4) popText(foot.x, foot.y - 24, "Chaleur −" + dmg, "255,140,80");
        if (mine.php <= 0) mineExit(true, "heat");
      }
    }
    function isMineWater(y) {
      if (eauDonjonT(Math.floor(foot.x / MT_TILE), Math.floor(y / MT_TILE))) {
        return !mine.map.bridges.includes(Math.floor(foot.x / MT_TILE));
      }
      return mine.flood > 0 && y > mine.rows * MT_TILE - mine.flood;
    }
    const MINE_POCKET_SECONDS = 6;
    function mineAirRecovery(pocket, seconds, missing) {
      const left = pocket.airLeft ?? MINE_POCKET_SECONDS;
      if (left <= 0 || seconds <= 0 || missing <= 0) return 0;
      const used = Math.min(left, seconds);
      const rate = (12 * (left - used * 0.5)) / MINE_POCKET_SECONDS;
      pocket.airLeft = Math.max(0, left - Math.min(used, missing / rate));
      return Math.min(missing, rate * used);
    }
    function updateMineOxygen(dt) {
      const w = isMineWater(foot.y);
      mine.air -= dt * (w ? (partie.outfit.amulet === "lastBreath" ? 1.3 : 2) : 0.5);
      const pocket = mine.map.pockets?.find(
        (p) => Math.hypot(p.x - foot.x, p.y - foot.y) < 22 && (p.airLeft ?? MINE_POCKET_SECONDS) > 0,
      );
      if (pocket) {
        mine.air += mineAirRecovery(pocket, dt, 100 - mine.air);
        if (pocket.airLeft === 0) popText(pocket.x, pocket.y - 14, "Poche d’air épuisée", "190,230,255");
      }
      // marée haute : l'eau monte depuis le bas de l'étage
      const mh = mine.rows * MT_TILE;
      if (!mine.drained && (!isMainMine() || mine.floor > 1) && tideLevel() > 0.4 && mine.map.z !== 5 && !mine.map.dungeon?.water) {
        if (mine.flood <= 0 && !mine.floodSaid) {
          mine.floodSaid = true;
          toast.textContent = "La marée monte : l’eau envahit la mine !";
          toast.style.color = "#bfe9ff";
          biomeBannerT = 2.6;
        }
        mine.flood = Math.min(mh * 0.6, mine.flood + 3 * dt);
      } else mine.flood = Math.max(0, mine.flood - 10 * dt);
      if (mine.air <= 0) {
        mine.air = 0;
        mineExit(true, "air");
      }
    }
    const MINE_ZOOM = 1.45 * 1.12 * REGLAGES.camera.zoomMine;
    function mineDraw(frameDt = 1 / 60) {
      updateCameraZoom();
      const rr=merRoomMode()?mine.room:null,rf=rr?merRoomFrame(rr):null;
      const z = rf?Math.min(MINE_ZOOM*1.16,W/((rr.x1-rr.x0+3.6)*MT_TILE),H/((rr.y1-rr.y0+4.6)*MT_TILE))*1.38:MINE_ZOOM,
        oW = W,
        oH = H;
      mine.z = z;
      W = oW / z;
      H = oH / z;
      const mw = mine.cols * MT_TILE,
        mh = mine.rows * MT_TILE;
      let tx = foot.x,
        ty = foot.y;
      tx = Math.max(W / 2, Math.min(mw - W / 2, tx));
      ty = Math.max(H * 0.55, Math.min(mh - H * 0.45, ty));
      {
        const RM = mine.map.rooms;
        if (RM) {
          const T = MT_TILE,
            fx = foot.x / T,
            fy = foot.y / T,
            cur = RM.find(
              (r) => fx >= r.x0 - 0.2 && fx <= r.x1 + 1.2 && fy >= r.y0 - 0.2 && fy <= r.y1 + 1.2,
            );
          if (cur&&!merRoomMode()) mine.room = cur;
          // dans un passage entre deux pièces, la caméra suit le personnage : elle glisse d'une pièce à l'autre
          const r = merRoomMode()?mine.room:null;
          if (!r) {
            /* tx, ty : suivi libre, déjà bornés à l'étage */
          } else {
            const f=merRoomFrame(r);
            // The renderer places the camera at 55% of screen height, not at 50%.
            // Fit and centre the same rectangle as the render clip, including the arch crown.
            const clamp=(v,lo,hi)=>lo>hi?(lo+hi)/2:Math.max(lo,Math.min(hi,v));
            tx=clamp(foot.x,f.x0+W*.5,f.x1-W*.5);
            ty=clamp(foot.y,f.y0+H*.55,f.y1-H*.45);
          }
        }
      }
      if(merRoomMode()){
        if(mine.roomCameraReset||mine.roomArrival===gameTime){cam.x=tx;cam.y=ty;mine.roomCameraReset=false;}
        else{const follow=1-Math.exp(-9*Math.max(0,Math.min(.1,frameDt)));cam.x+=(tx-cam.x)*follow;cam.y+=(ty-cam.y)*follow;}
      }
      else if (mine.slide) {
        // glissement façon Zelda : la caméra va d'une pièce à l'autre à vitesse régulière
        const S = mine.slide;
        S.t += frameDt;
        const u = Math.min(1, S.t / S.dur),
          k = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
        cam.x = S.from.x + (tx - S.from.x) * k;
        cam.y = S.from.y + (ty - S.from.y) * k;
        if (u >= 1) mine.slide = null;
      } else {
        const follow = 1 - Math.exp(-10 * frameDt);
        cam.x += (tx - cam.x) * follow;
        cam.y += (ty - cam.y) * follow;
      }
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, oW, oH);
      ctx.save();
      ctx.scale(z, z);
      const px = z * DPR,
        sh = shake * 4,
        ox = Math.round((W / 2 - cam.x + Math.sin(gameTime * 78) * sh) * px) / px,
        oy = Math.round((H * 0.55 - cam.y + Math.sin(gameTime * 61) * sh) * px) / px;
      mine.ox = ox;
      mine.oy = oy;
      lastOX = ox;
      lastOY = oy;
      ctx.save();
      ctx.translate(ox, oy);
      if(merRoomMode()&&mine.room){const r=mine.room,T=MT_TILE;ctx.beginPath();const f=merRoomFrame(r,T);ctx.rect(f.x0,f.y0,f.x1-f.x0,f.y1-f.y0);const s=mine.secret;if(s?.open&&merRoomContains(r,s.crack.x,s.crack.y,-T))ctx.rect((s.x-2)*T,(s.y-3)*T,5*T,5*T);ctx.clip();}
      ctx.drawImage(mine.cache, 0, 0, mw, mh);
      if(merRoomMode()&&mine.room){
        const r=mine.room,T=MT_TILE,f=merRoomFrame(r,T),g=mine.map.g;
        // Seal only exterior open corridor tiles. Keep the actual wall art around the room.
        const secret=mine.secret;
        for(let j=Math.max(0,Math.floor(f.y0/T));j<Math.min(g.length,Math.ceil(f.y1/T));j++){
          for(let i=Math.max(0,Math.floor(f.x0/T));i<Math.min(g[j].length,Math.ceil(f.x1/T));i++){
            if(g[j][i]!==0||(i>=r.x0&&i<=r.x1&&j>=r.y0&&j<=r.y1))continue;
            if(secret?.open&&merRoomContains(r,secret.crack.x,secret.crack.y,-T)&&Math.abs(i-secret.x)<=2&&j>=secret.y-3&&j<=secret.y+1)continue;
            ctx.fillStyle="#293831";ctx.fillRect(i*T,j*T,T,T);
            ctx.fillStyle="#3a4940";ctx.fillRect(i*T,j*T,T,Math.max(1,T*.13));
          }
        }
      }
      drawMineSorties(ctx);
      drawMinePools(ctx);
      merRoomAtmosphere(ctx);
      drawDungeonFloor(ctx);
      drawMineFauna(ctx, "fish");
      drawMineMist(ctx);
      drawMineCastShadows(ctx);
      drawMineSurprises(ctx);
      if (mine.secret?.open && !mine.secret.chest.done) {
        const C = mine.secret.chest;
        ctx.save();
        ctx.translate(C.x, C.y);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.45 + 0.15 * Math.sin(gameTime * 3);
        ctx.drawImage(softDot("255,220,120"), -28, -28, 56, 56);
        ctx.restore();
        drawChestIcon(ctx, C.x, C.y, 1.1, 4);
      }
      drawMineHazards(ctx);
      for (const p of mine.map.mushrooms)
        if (!p.picked)
          dessinerCollectable(ctx, p.x, p.y, p.ph * 97, (cc) => drawMineMushrooms(cc, p), p, "champi");
      {
        const U = mine.up;
        ctx.fillStyle = "rgba(0,0,0,.35)";
        ctx.fillRect(U.x - 15, U.y - 2, 30, 16);
        ctx.fillStyle = "#7a5230";
        ctx.fillRect(U.x - 14, U.y - 4, 28, 14);
        ctx.strokeStyle = "#5a3a20";
        ctx.lineWidth = 0.8;
        for (let k = 1; k < 4; k++) {
          ctx.beginPath();
          ctx.moveTo(U.x - 14, U.y - 4 + k * 3.5);
          ctx.lineTo(U.x + 14, U.y - 4 + k * 3.5);
          ctx.stroke();
        }
        ctx.fillStyle = "#3a2416";
        for (const [dx, dy] of [
          [-12, -2],
          [12, -2],
          [-12, 8],
          [12, 8],
        ]) {
          ctx.beginPath();
          ctx.arc(U.x + dx, U.y + dy, 0.9, 0, 7);
          ctx.fill();
        }
        ctx.strokeStyle = "#c8a46a";
        ctx.lineWidth = 1;
        for (const sd of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(U.x + sd * 8, U.y - 34);
          ctx.quadraticCurveTo(
            U.x + sd * 10 + Math.sin(gameTime * 1.3 + sd) * 1.5,
            U.y - 16,
            U.x + sd * 12,
            U.y + 2,
          );
          ctx.stroke();
        }
      }
      drawMineLadder(ctx, mine.up.x, mine.up.y, true);
      {
        const U = mine.up;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const g = ctx.createLinearGradient(0, U.y - 70, 0, U.y + 16);
        g.addColorStop(0, isMainMine() && mine.floor===1 ? "rgba(255,245,215,0)" : "rgba(255,245,215,.32)");
        g.addColorStop(1, "rgba(255,245,215,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(U.x - 9, U.y - 70);
        ctx.lineTo(U.x + 9, U.y - 70);
        ctx.lineTo(U.x + 22, U.y + 16);
        ctx.lineTo(U.x - 22, U.y + 16);
        ctx.closePath();
        ctx.fill();
        for (let k = 0; k < 5; k++) {
          const q = (gameTime * 0.12 + k / 5) % 1,
            px = U.x + Math.sin(k * 2.1 + gameTime * 0.5) * 10 * q,
            py = U.y - 60 + q * 70;
          ctx.fillStyle = `rgba(255,250,230,${0.5 * (1 - q)})`;
          ctx.fillRect(px, py, 1.2, 1.2);
        }
        ctx.restore();
      }
      if (mine.ladder) drawMineLadder(ctx, mine.ladder.x, mine.ladder.y, false);
      drawMineObjective();
      if (mine.map.chest) {
        const C = mine.map.chest;
        ctx.save();
        ctx.translate(C.x, C.y);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.5;
        ctx.drawImage(softDot("255,220,120"), -30, -30, 60, 60);
        ctx.restore();
        drawChestIcon(ctx, C.x, C.y, 1.3, 4);
      }
      for (const pk of mine.map.pockets || []) {
        ctx.fillStyle = "rgba(10,30,40,.45)";
        ctx.beginPath();
        ctx.ellipse(pk.x, pk.y + 2, 13, 8, 0, 0, 7);
        ctx.fill();
        const remaining = (pk.airLeft ?? MINE_POCKET_SECONDS) / MINE_POCKET_SECONDS;
        if (remaining <= 0) continue;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = (0.4 + 0.2 * Math.sin(gameTime * 4)) * remaining;
        ctx.drawImage(softDot("150,210,255"), pk.x - 22, pk.y - 22, 44, 44);
        ctx.restore();
        for (let i = 0; i < Math.ceil(5 * remaining); i++) {
          const k = (gameTime * 0.8 + i / 5) % 1,
            x = pk.x + Math.sin(i * 2.3 + gameTime * 2) * 6 * (1 - k),
            y = pk.y - k * 22;
          ctx.strokeStyle = `rgba(220,245,255,${0.8 * (1 - k)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, 1.5 + k * 2.5, 0, 7);
          ctx.stroke();
        }
      }
      // On ne dessine que ce qui est à l'écran
      const mOff = (x, y, m) => Math.abs(x - cam.x) > W * 0.5 + m || Math.abs(y - cam.y) > H * 0.55 + m + 20;
      for (const rk of mine.rocks) {
        if (mOff(rk.x, rk.y, 30)) continue;
        if (rk.k === "crack"||(merRoomMode()&&!rk.lad&&!rk.crab&&!rk.sealed&&["stone","coal","iron","gem"].includes(rk.k))) drawMineRock(ctx, rk);
        else
          dessinerCollectable(
            ctx,
            rk.x,
            rk.y,
            rk.seed || rk.x,
            (cc) => drawMineRock(cc, rk),
            rk,
            rk.shk > 0 || rk.k === "gem" ? null : rk.k + "|" + rk.hp, // (les filons de gemmes scintillent : dessinés en direct)
          );
        if (rk.lad && !mine.ladder && Math.hypot(rk.x - foot.x, rk.y - foot.y) < 120 && Math.random() < 0.08)
          mine.parts.push({
            x: rk.x + (Math.random() - 0.5) * 10,
            y: rk.y - 4,
            vx: (Math.random() - 0.5) * 8,
            vy: -18 - Math.random() * 12,
            life: 0.9,
            c: "210,215,220",
          });
      }
      drawMineFauna(ctx, "rat");
      drawMineRelief(ctx, false);
      drawLostMiner(ctx);
      for (const m of mine.mons)
        if (
          (m.awake || m.nest || m.tas > 0) &&
          !mOff(m.x, m.y, 60 * (MINE_CREATURES[m.k]?.big || 1) + (MINE_CREATURES[m.k]?.boss ? 120 : 0))
        ) {
          if (!m.awake) {
            drawMineCreature(ctx, m);
            if (!(m.tas > 0) && Math.sin(gameTime * 2 + m.ph) > 0.3) {
              ctx.fillStyle = "rgba(220,230,255,.7)";
              ctx.font = "bold 8px system-ui";
              ctx.fillText("z", m.x + 6, m.y - 12 - ((gameTime + m.ph) % 1) * 5);
            }
            continue;
          }
          if (m.under) {
            const U = m.tunnel;
            if (U) {
              const q = 1 - U.left / U.time;
              ctx.strokeStyle =
                "rgba(" + (m.k === "coalMaw" ? "255,140,72" : "208,187,153") + "," + (0.24 + 0.46 * q) + ")";
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.ellipse(U.x, U.y, 4 + q * 6, 2 + q * 3, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            const Z = MINE_ZONES[mine.map.z];
            ctx.fillStyle = "rgba(0,0,0,.3)";
            ctx.beginPath();
            ctx.ellipse(m.x + 1, m.y + 2, 8, 4, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = Z.floor[1];
            ctx.beginPath();
            ctx.ellipse(m.x, m.y, 7, 4.5, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = "rgba(0,0,0,.25)";
            ctx.beginPath();
            ctx.ellipse(m.x - 1.5, m.y - 1, 2, 1.2, 0, 0, 7);
            ctx.ellipse(m.x + 2, m.y + 0.5, 1.5, 1, 0, 0, 7);
            ctx.fill();
          } else {
            if (m.elite) beginEliteDraw(ctx, m);
            drawMineCreature(ctx, m);
            if (m.elite) ctx.restore();
            drawElementStatus(ctx, m, m.x, m.y, MINE_CREATURES[m.k].r);
          }
        }
      if (foot.goal && foot.goal.k === "rock") {
        ctx.strokeStyle = "rgba(255,255,255,.6)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(foot.goal.x, foot.goal.y, 13, 0, 7);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (mine.hurtT > 0 && Math.sin(gameTime * 40) > 0) ctx.globalAlpha = 0.5;
      drawMiner(ctx);
      ctx.globalAlpha = 1;
      drawMineRelief(ctx, true);
      drawMineWallLips(ctx);
      drawMineOverhangs(ctx);
      drawAnnonces(ctx); // par-dessus le décor (2.6.267)
      for (const s of mine.shots) {
        if (s.arrow) {
          drawArrowSprite(ctx, s.x, s.y, Math.atan2(s.vy, s.vx), s.arrow);
          continue;
        }
        const v = Math.hypot(s.vx, s.vy);
        ctx.strokeStyle = "rgba(255,240,190,.95)";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - (s.vx / v) * 14, s.y - (s.vy / v) * 14);
        ctx.stroke();
      }
      for (const p of mine.parts) {
        ctx.globalAlpha = Math.min(1, p.life * 2) * (p.smoke ? 0.5 : 1);
        ctx.fillStyle = p.c[0] === "#" ? p.c : `rgb(${p.c})`;
        if (p.smoke) {
          const r = 2 + (0.6 - p.life) * 9;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, 7);
          ctx.fill();
        } else if (p.shard) {
          const d = p.life * 5;
          ctx.beginPath();
          ctx.moveTo(p.x - d, p.y);
          ctx.lineTo(p.x + d * 0.3, p.y - d);
          ctx.lineTo(p.x + d, p.y + d * 0.7);
          ctx.closePath();
          ctx.fill();
        } else ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      }
      ctx.globalAlpha = 1;
      if (mine.flood > 0) {
        const mh = mine.rows * MT_TILE,
          mw = mine.cols * MT_TILE,
          wy = mh - mine.flood;
        ctx.fillStyle = "rgba(30,90,120,.45)";
        ctx.beginPath();
        ctx.moveTo(0, mh);
        for (let x = 0; x <= mw; x += 12) ctx.lineTo(x, wy + Math.sin(x * 0.05 + gameTime * 2) * 3);
        ctx.lineTo(mw, mh);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(200,235,255,.6)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x <= mw; x += 12) {
          const y = wy + Math.sin(x * 0.05 + gameTime * 2) * 3;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
        if (isMineWater(foot.y) && Math.random() < 0.3)
          mine.parts.push({
            x: foot.x + (Math.random() - 0.5) * 10,
            y: foot.y,
            vx: 0,
            vy: -20,
            life: 0.4,
            c: "220,240,255",
          });
      }
      drawMineDrops(ctx);
      drawMineDustMotes(ctx);
      drawMineZoneParticles(ctx);
      drawMineThemeFx(ctx);
      if (mine.map.z === 0 && Math.random() < 0.25) {
        const x = cam.x + (Math.random() - 0.5) * W,
          y = cam.y + (Math.random() - 0.5) * H;
        if (!isMineWall(x, y)) mine.parts.push({ x, y, vx: 0, vy: 60, life: 0.35, c: "170,210,230" });
      }
      ctx.restore();
      // obscurité et lumière de la lanterne
      // Obscurité plus forte ; ta lampe et les lampes accrochées éclairent autour d'elles
      const ambient=merRoomAmbient(),L = ambient?.rgb||MINE_ZONES[mine.map.z].light,
        X = foot.x + ox,
        Y = foot.y + oy;
      {
        const lw = Math.ceil(oW * 0.5),
          lh = Math.ceil(oH * 0.5),
          kx = lw / W,
          ky = lh / H;
        let M = mine.mask;
        if (!M || M.width !== lw || M.height !== lh) {
          M = mine.mask = document.createElement("canvas");
          M.width = lw;
          M.height = lh;
        }
        const m = M.getContext("2d");
        m.setTransform(kx, 0, 0, ky, 0, 0);
        m.globalCompositeOperation = "source-over";
        m.clearRect(0, 0, W, H);
        // 2.6.295 : l'obscurité grandit avec la profondeur (premiers étages plus clairs)
        const Rm = REGLAGES.mine,
          prof = Math.min(1, Math.max(0, (mine.floor - 1) / 9)),
          ob = mine.scenery
            ? Rm.obscuriteDebut + (Rm.obscuriteFond - Rm.obscuriteDebut) * prof
            : 0.91 - 0.1 * (1 - prof);
        m.fillStyle = mine.scenery ? `rgba(6,8,14,${ambient?Math.max(.15,ob-.10):ob})` : `rgba(2,1,0,${ob})`;
        m.fillRect(0, 0, W, H);
        m.globalCompositeOperation = "destination-out";
        const hole = (x, y, r0, r1, a) => {
          const gg = m.createRadialGradient(x, y, r0, x, y, r1);
          gg.addColorStop(0, `rgba(0,0,0,${a})`);
          gg.addColorStop(1, "rgba(0,0,0,0)");
          m.fillStyle = gg;
          m.beginPath();
          m.arc(x, y, r1, 0, 7);
          m.fill();
        };
        const fl = lanternFlicker();
        const lamp =
          (partie.outfit.utility === "beltLamp" ? 1.36 : 1) *
          (partie.outfit.head === "r:casque-scaphandrier" ? 1.3 : 1);
        hole(X, Y, (mine.scenery ? 44 : 30) * lamp, (mine.scenery ? 168 : 150) * fl * lamp, 1);
        hole(mine.up.x + ox, mine.up.y + oy - 8, 10, 80, 0.9);
        for (const lp of mine.map.lamps || []) {
          const lx = lp.x + ox,
            ly = lp.y + oy;
          if (lx < -90 || ly < -90 || lx > W + 90 || ly > H + 90) continue;
          hole(lx, ly + 6, 8, 78 * (1 + 0.018 * Math.sin(gameTime * 3 + lp.ph)), 0.85);
        }
        for (const m of mine.mons) {
          if (!m.elite) continue;
          const x = m.x + ox,
            y = m.y + oy;
          if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
          hole(x, y - 6, 4, 34, 0.5);
        }
        for (const p of mine.props?.glow || []) {
          const x = p.x + ox,
            y = p.y + oy;
          if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue;
          hole(x, y, 6, 58 * (1 + 0.05 * Math.sin(gameTime * 1.3 + p.ph)), 0.62);
        }
        for (const p of mine.zoneGlow || []) {
          if (p.noHole) continue;
          const x = p.x + ox,
            y = p.y + oy;
          if (x < -50 || y < -50 || x > W + 50 || y > H + 50) continue;
          hole(x, y, 4, p.r * 1.4 * (1 + 0.08 * Math.sin(gameTime * 2 + p.ph)), 0.5);
        }
        for (const f of mine.fauna || []) {
          if (f.k !== "fly") continue;
          const x = f.x + ox,
            y = f.y + oy;
          if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue;
          hole(x, y, 2, 20 + 6 * f.glow, 0.3 + 0.25 * f.glow);
        }
        if (arrowLight?.scene === mine.map && arrowLight.until > gameTime)
          hole(arrowLight.x + ox, arrowLight.y + oy, 23, 104, 0.95);
        if (mine.map.dungeon?.creature === "lanternMoth") {
          const moth = mine.mons.find((q) => q.k === "lanternMoth");
          if (moth) hole(moth.x + ox, moth.y + oy, 10, 66, 0.88);
        }
        if (mine.scenery) {
          if (mine.ladder) hole(mine.ladder.x + ox, mine.ladder.y + oy, 10, 62, 0.91);
          for (const p of mine.scenery.crystals) {
            const x = p.x + ox,
              y = p.y + oy;
            if (x < -48 || x > W + 48 || y < -48 || y > H + 48) continue;
            hole(x, y, 5, 40, 0.68);
          }
        }
        // les ouvertures de la pièce restent visibles dans le noir (2.6.260)
        if (mine.room && mine.map.exits) {
          const ri = mine.map.rooms.indexOf(mine.room);
          for (const e of mine.map.exits)
            if (e.from === ri) {
              const L = lanterneSortie(e);
              if (!sortieFermee(e)) hole(L.x + ox, L.y + oy + 6, 8, 62, 0.88);
            }
        }
        // lueurs du thème de la pièce (champignons, filons des colonnes)
        if (mine.room && mine.themeFx)
          for (const q of mine.themeFx) {
            if (q.k === "cierge" || q.k === "vitrail") {
              const x = q.x + ox,
                y = q.y + oy;
              if (x > -60 && x < W + 60 && y > -60 && y < H + 60)
                hole(x, y + (q.k === "vitrail" ? 4 : 0), 4, q.k === "vitrail" ? 50 : 22, 0.5);
              continue;
            }
            if (q.k !== "lueur" && q.k !== "filon") continue;
            const x = q.x + ox,
              y = q.y + oy;
            if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
            if (q.k === "lueur") hole(x, y, 6, q.r * 1.7, 0.6);
            else hole(x, y, 4, 34, 0.42);
          }
        ctx.drawImage(M, 0, 0, W, H);
        // couleur de la lumière du thème, sur toute la pièce
        const TH = mine.room && MINE_THEMES[mine.room.theme];
        if (TH) {
          ctx.save();
          ctx.globalCompositeOperation = "soft-light";
          ctx.fillStyle = `rgba(${TH.lumiere},${ambient?.rgb?.length?.valueOf()? .12:.35})`;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
      }
      if(ambient){ctx.save();ctx.globalCompositeOperation="screen";ctx.globalAlpha=ambient.strength*.60;const r=Math.min(W*.38,H*.20),ax=(mine.room.cx+.5)*MT_TILE+ox,ay=(mine.room.y0+1.5)*MT_TILE+oy;ctx.drawImage(softDot(ambient.rgb),ax-r,ay-r,r*2,r*2);ctx.restore();}
      drawMineAirTint(ctx);
      drawMineVignette(ctx);
      drawMineForeground(ctx);
      {
        ctx.save();
        ctx.translate(ox, oy);
        drawMineFauna(ctx, "fly");
        ctx.globalCompositeOperation = "lighter";
        for (const p of mine.zoneGlow || []) {
          if (Math.abs(p.x - cam.x) > W * 0.6 + 40 || Math.abs(p.y - cam.y) > H * 0.65 + 40) continue;
          ctx.globalAlpha = 0.28 + 0.14 * Math.sin(gameTime * 2 + p.ph);
          ctx.drawImage(softDot(p.rgb), p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
        for (const m of mine.mons) {
          if (!m.elite || m.under || !(m.awake || m.nest)) continue;
          ctx.globalAlpha = 0.32 + 0.12 * Math.sin(gameTime * 4 + m.ph);
          ctx.drawImage(softDot("255,190,80"), m.x - 30, m.y - 38, 60, 60);
        }
        for (const p of mine.props?.glow || []) {
          if (Math.abs(p.x - cam.x) > W * 0.6 + 40 || Math.abs(p.y - cam.y) > H * 0.65 + 40) continue;
          ctx.globalAlpha = 0.22 + 0.06 * Math.sin(gameTime * 1.3 + p.ph);
          ctx.drawImage(softDot(p.rgb), p.x - 30, p.y - 30, 60, 60);
        }
        ctx.restore();
      }
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.16 + 0.6 * (lanternFlicker() - 1) + 0.02;
      ctx.drawImage(softDot(L), X - 110, Y - 110, 220, 220);
      ctx.globalAlpha = window.__merLiveArtPreview&&isMainMine() ? .18 : .22;
      for (const lp of mine.map.lamps || []) {
        const lx = lp.x + ox,
          ly = lp.y + oy;
        if (lx < -60 || ly < -60 || lx > W + 60 || ly > H + 60) continue;
        ctx.drawImage(softDot("255,200,110"), lx - 40, ly - 34, 80, 80);
      }
      ctx.restore();
      if (mine.scenery) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (const p of mine.scenery.crystals) {
          const x = p.x + ox,
            y = p.y + oy;
          if (x < -48 || x > W + 48 || y < -48 || y > H + 48) continue;
          ctx.globalAlpha = (window.__merLiveArtPreview&&isMainMine() ? .19 : .27) + .05 * Math.sin(gameTime * 1.4 + p.ph);
          ctx.drawImage(softDot(L), x - 34, y - 38, 68, 68);
        }
        ctx.restore();
      }
      drawArcStrikes(ctx, ox, oy);
      drawMineGlints(ctx, ox, oy);
      if (mine.target && !mine.target.under)
        drawReticle(
          mine.target.x + ox,
          mine.target.y + oy,
          Math.max(10, MINE_CREATURES[mine.target.k].r),
          COUL_CIBLE,
          0,
          -1.3,
        );
      // flèches des sorties ouvertes : par-dessus l'obscurité, bien visibles comme celle du radeau
      if (mine.room && mine.map.rooms && !mine.slide) {
        const ri = mine.map.rooms.indexOf(mine.room);
        ctx.save();
        ctx.translate(ox, oy);
        // No navigation arrows.
        ctx.restore();
      }
      // étiquettes à la taille de l'île (caméra à pied ×1,29 contre ×1,87 ici)
      drawFloatTxt(ox, oy, lastDt, (1.45 * REGLAGES.camera.zoomAPied) / 1.12 / MINE_ZOOM);
      ctx.restore();
      const zEcran = oW / W; // (zoom de la mine, pour placer le héros à l'écran)
      W = oW;
      H = oH;
      // 2.6.295 : descente — tout est noir, puis la lumière de la lanterne s'ouvre autour du héros
      if (mine.iris != null) {
        const k = (gameTime - mine.iris) / 1.3;
        if (k >= 1 || k < 0) mine.iris = null;
        else {
          const e = k * k * (3 - 2 * k),
            hx = (foot.x + ox) * zEcran,
            hy = (foot.y + oy) * zEcran,
            R = 12 + e * Math.max(W, H) * 1.2,
            g = ctx.createRadialGradient(hx, hy, R * 0.5, hx, hy, R);
          g.addColorStop(0, "rgba(4,3,6,0)");
          g.addColorStop(1, "rgba(4,3,6,1)");
          ctx.fillStyle = g;
          ctx.fillRect(-10, -10, W + 20, H + 20);
        }
      }
      if(merRoomMode()&&mine.roomFade!=null){const u=(gameTime-mine.roomFade)/.36;if(u>=1)mine.roomFade=null;else{ctx.save();ctx.globalAlpha=Math.max(0,1-u);ctx.fillStyle="#14211e";ctx.fillRect(0,0,W,H);ctx.restore();}}
      mineHud();
    }
    function drawMineGlints(c, ox, oy) {
      const nearby = (p) => Math.hypot(p.x - foot.x, p.y - foot.y) < 105;
      c.save();
      let shown=0;
      for (const p of mine.scenery?.life || []) {
        if (!nearby(p) || mine.floor > 4) continue;
        if(window.__merLiveArtPreview&&shown>=8)break;
        const pulse = Math.max(0, Math.sin(gameTime * 0.77 + p.ph));
        if (pulse < 0.78) continue;
        const x = p.x + ox + Math.sin(gameTime * 0.65 + p.ph) * 11,
          y = p.y + oy - 9 + Math.cos(gameTime * 1.1 + p.ph) * 6;
        shown++;
        c.globalAlpha = (pulse - 0.78) * (window.__merLiveArtPreview?2.2:2.8);
        c.drawImage(softDot("230,241,152"), x - 6, y - 6, 12, 12);
        c.fillStyle = "#f7f1bb";
        c.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
      }
      for (const p of mine.rocks) {
        if (p.k === "stone" || !nearby(p)) continue;
        const pulse = Math.max(0, Math.sin(gameTime * 1.25 + p.seed));
        if (pulse < 0.94) continue;
        c.globalAlpha = (pulse - 0.94) * 11;
        c.fillStyle = p.k === "gem" ? "#def4ff" : "#e9d0ab";
        const x = p.x + ox + 3,
          y = p.y + oy - 6;
        c.fillRect(x - 2, y - 0.4, 4, 0.8);
        c.fillRect(x - 0.4, y - 2, 0.8, 4);
      }
      c.restore();
    }
    function mineHud() {
      const c = ctx,
        x0 = 16,
        y0 = 64;
      c.save();
      c.font = "800 13px Nunito, system-ui, sans-serif";
      const tx = "Étage " + mine.floor + " · " + (mine.map.dungeon?.name || MINE_ZONES[mine.map.z].name);
      const w = 132;
      c.fillStyle = "rgba(6,20,30,.82)";
      c.beginPath();
      c.roundRect(x0, y0, w, mine.air<99?44:32, 8);
      c.fill();
      c.fillStyle = "#ffe2b8";
      c.textAlign = "left";
      c.textBaseline = "middle";
      c.fillText("Étage "+mine.floor, x0 + 8, y0 + 9);
      const bar = (y, v, col, lab) => {
        c.fillStyle = "rgba(255,255,255,.15)";
        c.beginPath();
        c.roundRect(x0 + 12, y, w - 60, 8, 4);
        c.fill();
        c.fillStyle = col;
        c.beginPath();
        c.roundRect(x0 + 12, y, (w - 60) * Math.max(0, v / 100), 8, 4);
        c.fill();
        c.fillStyle = "#fff";
        c.font = "700 11px Nunito, system-ui, sans-serif";
        c.fillText(lab + " " + Math.ceil(v), x0 + w - 44, y + 4);
      };
      bar(y0 + 19, mine.php, "#e8503a", "PV");
      if(mine.air<99) bar(y0 + 32, mine.air, mine.air < 25 && Math.sin(gameTime * 10) > 0 ? "#ffffff" : "#5ab8f0", "Air");
      {
        const B = mine.mons.find((m) => m.boss && m.awake);
        if (B) {
          const bw = Math.min(W - 40, 300),
            bx = (W - bw) / 2,
            by = H - 110;
          c.fillStyle = "rgba(6,20,30,.85)";
          c.beginPath();
          c.roundRect(bx - 8, by - 20, bw + 16, 36, 10);
          c.fill();
          c.fillStyle = "#ffd0c0";
          c.font = "800 12px Nunito, system-ui, sans-serif";
          c.textAlign = "center";
          c.fillText(MINE_CREATURES[B.k].name, W / 2, by - 8);
          c.fillStyle = "rgba(255,255,255,.15)";
          c.fillRect(bx, by, bw, 8);
          c.fillStyle = "#e8402a";
          c.fillRect(bx, by, bw * Math.max(0, B.hp / B.max), 8);
          c.textAlign = "left";
        }
      }
      if (mine.map.z === 5) {
        const prot = buffs.cool > 0 || (typeof accHas === "function" && accHas("givre")),
          ht = prot
            ? "Protégé de la chaleur" +
              (buffs.cool > 0
                ? " · " +
                  Math.floor(buffs.cool / 60) +
                  ":" +
                  String(Math.floor(buffs.cool % 60)).padStart(2, "0")
                : "")
            : partie.outfit.shoes === "basaltBoots"
              ? "Chaleur · −1 PV/s"
              : "Chaleur · −2 PV/s";
        c.font = "800 12px Nunito, system-ui, sans-serif";
        const hw = c.measureText(ht).width + 20;
        c.fillStyle = prot ? "rgba(40,90,130,.9)" : "rgba(150,50,20,.9)";
        c.beginPath();
        c.roundRect(x0, y0 + 94, hw, 22, 11);
        c.fill();
        c.fillStyle = "#fff";
        c.fillText(ht, x0 + 10, y0 + 105);
      }
      if (mine.floor >= mineMaxFloor() && mine.cur && mine.cur !== "home" && !partie.MBOSS[mine.cur]) {
        const ob = "Objectif : vaincre " + MINE_CREATURES[MINES2[mine.cur].boss].name;
        c.font = "800 12px Nunito, system-ui, sans-serif";
        const ow = c.measureText(ob).width + 20;
        c.fillStyle = "rgba(120,30,20,.9)";
        c.beginPath();
        c.roundRect(x0, y0 + 68, ow, 22, 11);
        c.fill();
        c.fillStyle = "#ffe2b8";
        c.fillText(ob, x0 + 10, y0 + 79);
      }
      if (mine.floor < mineMaxFloor() && gameTime-(mine.hudSince??gameTime)<5) {
        const ob =
          mine.map.dungeon && !mine.ladder
            ? mine.map.dungeon.guardian
              ? "Vaincs le Bélier pour ouvrir le filon"
              : "Dégage l’éboulement des rails"
            : mine.ladder
              ? "Échelle accessible"
              : "Explore les galeries";
        c.font = "800 12px Nunito, system-ui, sans-serif";
        const ow = c.measureText(ob).width + 20;
        c.fillStyle = mine.ladder ? "rgba(52,112,45,.9)" : "rgba(6,20,30,.82)";
        c.beginPath();
        c.roundRect(x0, y0 + 68, ow, 22, 11);
        c.fill();
        c.fillStyle = "#ffe2b8";
        c.fillText(ob, x0 + 10, y0 + 79);
      }
      c.restore();
    }
    // menu d'entrée : étage 1 ou échelles de corde
    function openMineMenu() { foot.goal=null; mine.cur="home"; paused=false; mineEnter(1); }
function openMineLegacyMenu() {
      const b = document.getElementById("mnBody");
      b.innerHTML = "";
      b.appendChild(
        shopRow(
          "Étage 1",
          "Galeries ruisselantes · air plein à chaque descente",
          shopBtn("Descendre", true, () => {
            document.getElementById("mineEl").hidden = true;
            paused = false;
            mine.cur = "home";
            mineEnter(1);
          }),
        ),
      );
      if (partie.VOYAGE.mineGoals.shortcut)
        b.appendChild(
          shopRow(
            "Raccourci · étage 4",
            "Échelle fixée dans les galeries ruisselantes.",
            shopBtn("Descendre", true, () => {
              document.getElementById("mineEl").hidden = true;
              paused = false;
              mine.cur = "home";
              mineEnter(4);
            }),
          ),
        );
      for (let f = 5; f < 30; f += 5) {
        const ok = mine.deep >= f;
        b.appendChild(
          shopRow(
            "Échelle de corde · étage " + f,
            MINE_ZONES[mineZoneForFloor(f)].name,
            ok
              ? shopBtn("Descendre", true, () => {
                  document.getElementById("mineEl").hidden = true;
                  paused = false;
                  mine.cur = "home";
                  mineEnter(f);
                })
              : null,
            ok ? "" : "Atteins l’étage " + f + " pour la poser",
          ),
        );
      }
      {
        const h = document.createElement("h3");
        h.textContent = "Autres mines du monde";
        b.appendChild(h);
        for (const id of MINES2_ORDER) {
          const M = MINES2[id];
          b.appendChild(
            shopRow(
              M.name,
              BIOME_NAME[M.b] +
                " · " +
                (partie.MBOSS[id]
                  ? "gardien vaincu"
                  : mineOpen(id)
                    ? "ouverte · plus profond : étage " + (partie.MDEEP2[id] || 0)
                    : "fermée, il faut sa clé"),
              null,
              partie.MBOSS[id] ? "✓" : "",
            ),
          );
        }
      }
      const fo = Object.keys(mine.fos).length;
      document.getElementById("mnNote").textContent =
        (toolUsable("pick")
          ? "Pioche : " + PICKS[mine.pick].name
          : "Une pioche en état est nécessaire pour miner") +
        " · Plus profond : étage " +
        mine.deep +
        " · Fossiles " +
        fo +
        "/6";
      document.getElementById("mineEl").hidden = false;
      paused = true;
      touch = null;
    }

    // Ce que la mine montre au reste du jeu
    return {
      mine,
      FOSSILS,
      PICKS,
      MT_TILE,
      mineRandom,
      MINES2,
      MINES2_ORDER,
      mineIsland,
      drawMineEntrances,
      openMine2Menu,
      mineLineOfSight,
      fillMineShape,
      mineEnter,
      MINE_OBJECTIVES,
      mineLoad,
      mineExit,
      breakMineRock,
      mineTap,
      mineUpdate,
      defeatMineEnemy,
      mineDraw,
      openMineMenu,
      dessinerSquelette: (c, v, t, F, m) => bSquelette(c, v, t, F, m),
      drawAnnonce,
      // 2.6.296 : créatures des îles redessinées (null si l'ancien dessin reste)
      dessinerIle: (c, k, v, t, F, m) => (DESSINS_ILE[k] ? (DESSINS_ILE[k](c, v, t, F, m), true) : false),
    };
  })();
});