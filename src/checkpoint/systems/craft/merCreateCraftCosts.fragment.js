function merCreateCraftCosts(context){
function lockedLabel(label, need) {
      if (context.freePurchases()) return "🔒 " + label;
      const miss = Object.entries(need)
        .map(([id, n]) => {
          const have = id === "g" ? context.partie.gold : context.potHave(id);
          return have < n
            ? n -
                have +
                " " +
                (id === "g" ? "or" : id === "fish" ? "poisson" : context.RESOURCES[id].name.toLowerCase())
            : null;
        })
        .filter(Boolean);
      return miss.length
        ? "🔒 Il manque " + miss.slice(0, 2).join(", ") + (miss.length > 2 ? "…" : "")
        : "🔒 " + label;
    }
function craftCost(need) {
      if (context.freePurchases()) return "Gratuit en bêta";
      return Object.entries(need)
        .map(([id, n]) => {
          const have = id === "g" ? context.partie.gold : context.potHave(id),
            name = id === "g" ? "or" : id === "fish" ? "poisson commun" : context.RESOURCES[id].name.toLowerCase();
          // (ce qui manque est déjà écrit sur le bouton : ici seulement « possédé / nécessaire »)
          return n + " " + name + " (" + have + "/" + n + ")";
        })
        .join(" · ");
    }
function payCraft(need) {
      if (context.freePurchases()) return;
      for (const [id, n] of Object.entries(need)) context.removeRes(id, n);
    }
function costTxt(c) {
      return Object.entries(c)
        .map(([id, n]) => n + " " + (context.RESOURCES[id] ? context.RESOURCES[id].name.toLowerCase() : id))
        .join(" + ");
    }
function canPay(c) {
      return context.freePurchases() || Object.entries(c).every(([id, n]) => context.resCount(id) >= n);
    }
return {lockedLabel,craftCost,payCraft,costTxt,canPay};
}