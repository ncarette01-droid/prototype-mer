
var merCraftCosts;
function merGetCraftCosts(){return merCraftCosts||(merCraftCosts=merCreateCraftCosts({get freePurchases(){return freePurchases;},get partie(){return partie;},get potHave(){return potHave;},get RESOURCES(){return RESOURCES;},get removeRes(){return removeRes;},get resCount(){return resCount;}}));}
function lockedLabel(...args){return merGetCraftCosts().lockedLabel(...args);}
    function craftCost(...args){return merGetCraftCosts().craftCost(...args);}
    function payCraft(...args){return merGetCraftCosts().payCraft(...args);}
    function buildFieldBench() {
      if (!foot.on || mine.on || (!STOCK.etabli && !canPay(WORKBENCH_COSTS[0]))) return;
      const is = foot.is,
        index = islands.indexOf(is);
      if (!PLACE.etabli) {
        if (!STOCK.etabli) {
          payCraft(WORKBENCH_COSTS[0]);
          STOCK.etabli = true;
          saveGame();
        }
        plStart("etabli");
        return;
      }
      if (fieldBenches[index]) return;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6,
          x = Math.round(foot.x + Math.cos(a) * 36),
          y = Math.round(foot.y + Math.sin(a) * 36);
        if (
          !walkable(is, x, y) ||
          plValid("etabli", x, y) ||
          Math.hypot(x - PLACE.etabli.x, y - PLACE.etabli.y) < 70
        )
          continue;
        payCraft(WORKBENCH_COSTS[0]);
        fieldBenches[index] = { x, y };
        saveGame();
        renderCraft();
        return;
      }
      document.getElementById("shopTitle").textContent = "Établi · choisis un endroit dégagé";
    }
    const CRAFT_CATEGORIES = { gear: "Outils et armes", fish: "Pêche", build: "Constructions" };

    