function merCreateResources(context){
    function resCount(id) {
      let n = context.partie.inventory.filter((x) => x.id === id).reduce((a, x) => a + x.n, 0);
      if (context.STORE.built && context.homeBase()) n += context.STORE.items.filter((x) => x.id === id).reduce((a, x) => a + x.n, 0);
      return n;
    } // Coffre relié sur l'île
    function addRes(id, n) {
      let left = n;
      for (const x of context.partie.inventory) {
        if (x.id === id && x.n < context.RES_STACK) {
          const k = Math.min(left, context.RES_STACK - x.n);
          x.n += k;
          left -= k;
          if (!left) break;
        }
      }
      while (left > 0 && context.invRoom([context.baseShape(id)])) {
        const k = Math.min(left, context.RES_STACK);
        context.invPush({ id, n: k });
        left -= k;
      }
      if (left > 0) context.sayFull();
      return n - left;
    }
    function spaceFor(id, n) {
      let room = 0;
      for (const x of context.partie.inventory) if (x.id === id) room += context.RES_STACK - x.n;
      if (room >= n) return true;
      room += context.invStacksFit(id, Math.ceil((n - room) / context.RES_STACK)) * context.RES_STACK;
      return room >= n;
    }
    function removeRes(id, n) {
      for (let i = context.partie.inventory.length - 1; i >= 0 && n > 0; i--) {
        const x = context.partie.inventory[i];
        if (x.id !== id) continue;
        const k = Math.min(n, x.n);
        x.n -= k;
        n -= k;
        if (!x.n) context.partie.inventory.splice(i, 1);
      }
      if (n > 0 && context.STORE.built && context.homeBase())
        for (let i = context.STORE.items.length - 1; i >= 0 && n > 0; i--) {
          const x = context.STORE.items[i];
          if (x.id !== id) continue;
          const k = Math.min(n, x.n);
          x.n -= k;
          n -= k;
          if (!x.n) context.STORE.items.splice(i, 1);
        }
    }

return {resCount,addRes,spaceFor,removeRes};
}