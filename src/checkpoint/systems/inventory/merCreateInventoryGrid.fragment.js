function merCreateInventoryGrid(context){
    function baseShape(id) {
      if (id[0] === "f") {
        const S = context.SPECIES[context.spOf(id)],
          mx = S.size[1];
        if (context.LONGF.test(S.name)) return mx > 300 ? [4, 1] : [3, 1];
        return mx <= 30 ? [1, 1] : mx <= 70 ? [2, 1] : mx <= 160 ? [2, 2] : mx <= 300 ? [3, 2] : [4, 2];
      }
      if (id[0] === "c") return [2, 2];
      if (id === "m:carte") return [1, 1];
      return context.RSHAPE[id] || [1, 1];
    }
    function shapeOf(it) {
      const s = baseShape(it.id);
      return it.rot ? [s[1], s[0]] : s;
    }
    function gFit(g, W, H, w, h, x, y) {
      if (x < 0 || y < 0 || x + w > W || y + h > H) return false;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (g[(y + j) * W + x + i] !== -1) return false;
      return true;
    }
    function gMark(g, W, w, h, x, y, v) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g[(y + j) * W + x + i] = v;
    }
    function gSpot(g, W, H, s) {
      for (const r of [0, 1]) {
        if (r && s[0] === s[1]) continue;
        const [w, h] = r ? [s[1], s[0]] : s;
        for (let y = 0; y < H; y++)
          for (let x = 0; x < W; x++) if (gFit(g, W, H, w, h, x, y)) return { x, y, r };
      }
      return null;
    }
    function packInv() {
      const [W, H] = context.gridWH(),
        g = new Array(W * H).fill(-1);
      context.INVENTORY_LIMITS.slots = W * H;
      context.partie.inventory.forEach((it, i) => {
        if (it.gx == null) return;
        const [w, h] = shapeOf(it);
        if (gFit(g, W, H, w, h, it.gx, it.gy)) gMark(g, W, w, h, it.gx, it.gy, i);
        else it.gx = null;
      });
      context.partie.inventory.forEach((it, i) => {
        if (it.gx != null) return;
        const sp = gSpot(g, W, H, baseShape(it.id));
        if (sp) {
          it.gx = sp.x;
          it.gy = sp.y;
          it.rot = sp.r;
          const [w, h] = shapeOf(it);
          gMark(g, W, w, h, sp.x, sp.y, i);
        } else {
          it.gx = null;
          it.gy = null;
        }
      });
      return g;
    }
    function gOcc(skip) {
      const [W, H] = context.gridWH(),
        g = new Array(W * H).fill(-1);
      context.partie.inventory.forEach((it, i) => {
        if (i === skip || it.gx == null) return;
        const [w, h] = shapeOf(it);
        if (gFit(g, W, H, w, h, it.gx, it.gy)) gMark(g, W, w, h, it.gx, it.gy, i);
      });
      return g;
    }
    function invRoom(shapes) {
      const [W, H] = context.gridWH(),
        g = packInv();
      for (const s of shapes) {
        const sp = gSpot(g, W, H, s);
        if (!sp) return false;
        const [w, h] = sp.r ? [s[1], s[0]] : s;
        gMark(g, W, w, h, sp.x, sp.y, 99);
      }
      return true;
    }
    function invStacksFit(id, max) {
      const [W, H] = context.gridWH(),
        g = packInv(),
        s = baseShape(id);
      let k = 0;
      while (k < max) {
        const sp = gSpot(g, W, H, s);
        if (!sp) break;
        const [w, h] = sp.r ? [s[1], s[0]] : s;
        gMark(g, W, w, h, sp.x, sp.y, 99);
        k++;
      }
      return k;
    }
    function invPush(it) {
      context.partie.inventory.push(it);
      packInv();
      return it.gx != null;
    }
    function cellsUsed() {
      let n = 0;
      for (const it of context.partie.inventory)
        if (it.gx != null) {
          const [w, h] = shapeOf(it);
          n += w * h;
        }
      return n;
    }
    function invRepack() {
      const [W, H] = context.gridWH();
      for (const it of context.partie.inventory) {
        it.gx = null;
        it.rot = 0;
      }
      const ord = context.partie.inventory
        .map((it, i) => i)
        .sort((a, b) => {
          const A = baseShape(context.partie.inventory[a].id),
            B = baseShape(context.partie.inventory[b].id);
          return B[0] * B[1] - A[0] * A[1] || Math.max(B[0], B[1]) - Math.max(A[0], A[1]);
        });
      const g = new Array(W * H).fill(-1);
      for (const i of ord) {
        const it = context.partie.inventory[i],
          sp = gSpot(g, W, H, baseShape(it.id));
        if (sp) {
          it.gx = sp.x;
          it.gy = sp.y;
          it.rot = sp.r;
          const [w, h] = shapeOf(it);
          gMark(g, W, w, h, sp.x, sp.y, i);
        }
      }
      packInv();
    }

    function invMoveTo(i, x, y) {
      const it = context.partie.inventory[i];
      if (!it) return false;
      const [W, H] = context.gridWH(),
        g = gOcc(i),
        [w, h] = shapeOf(it);
      if (!gFit(g, W, H, w, h, x, y)) return false;
      it.gx = x;
      it.gy = y;
      return true;
    }
    function invRotate(i) {
      const it = context.partie.inventory[i];
      if (!it) return;
      const s = baseShape(it.id);
      if (s[0] === s[1]) return;
      const [W, H] = context.gridWH(),
        g = gOcc(i),
        nr = it.rot ? 0 : 1,
        [w, h] = nr ? [s[1], s[0]] : s;
      if (it.gx != null && gFit(g, W, H, w, h, it.gx, it.gy)) {
        it.rot = nr;
        return true;
      }
      const sp = (() => {
        for (let y = 0; y < H; y++)
          for (let x = 0; x < W; x++) if (gFit(g, W, H, w, h, x, y)) return { x, y };
        return null;
      })();
      if (sp) {
        it.rot = nr;
        it.gx = sp.x;
        it.gy = sp.y;
        return true;
      }
      return false;
    }


return {baseShape,shapeOf,gFit,gMark,gSpot,packInv,gOcc,invRoom,invStacksFit,invPush,cellsUsed,invRepack,invMoveTo,invRotate};
}