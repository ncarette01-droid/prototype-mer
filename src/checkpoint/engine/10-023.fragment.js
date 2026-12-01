
    function merStudioDraw(id,g,r){const a=merStudioAssets.find(a=>a[0]===id);if(!a)throw Error("Objet inconnu : "+id);return a[2](g,r);}
    