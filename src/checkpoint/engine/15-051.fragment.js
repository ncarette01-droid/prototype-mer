
    let merInventoryGrid;
    function merGetInventoryGrid(){return merInventoryGrid||(merInventoryGrid=merCreateInventoryGrid({get SPECIES(){return SPECIES;},get spOf(){return spOf;},get LONGF(){return LONGF;},get RSHAPE(){return RSHAPE;},get gridWH(){return gridWH;},get partie(){return partie;},get INVENTORY_LIMITS(){return INVENTORY_LIMITS;}}));}
    function baseShape(...args){return merGetInventoryGrid().baseShape(...args); }
    function shapeOf(...args){return merGetInventoryGrid().shapeOf(...args); }
    function gFit(...args){return merGetInventoryGrid().gFit(...args); }
    function gMark(...args){return merGetInventoryGrid().gMark(...args); }
    function gSpot(...args){return merGetInventoryGrid().gSpot(...args); }
    function packInv(...args){return merGetInventoryGrid().packInv(...args); }
    function gOcc(...args){return merGetInventoryGrid().gOcc(...args); }
    function invRoom(...args){return merGetInventoryGrid().invRoom(...args); }
    function invStacksFit(...args){return merGetInventoryGrid().invStacksFit(...args); }
    function invPush(...args){return merGetInventoryGrid().invPush(...args); }
    function cellsUsed(...args){return merGetInventoryGrid().cellsUsed(...args); }
    function invRepack(...args){return merGetInventoryGrid().invRepack(...args); }
    function invMoveTo(...args){return merGetInventoryGrid().invMoveTo(...args); }
    function invRotate(...args){return merGetInventoryGrid().invRotate(...args); }

    const SELL_ORDER = [
      "r:coeur",
      "r:gfruit",
      "r:gfleur",
      "r:gherbe",
      "r:piece",
      "r:eclat",
      "r:spore",
      "r:cristal",
      "r:relique",
      "r:oeuf",
      "r:miel",
      "r:poissec",
      "r:planche",
      "r:confiture",
      "r:pierre",
      "r:bois",
      "r:fleur",
      "r:fruit",
      "r:pousse",
      "r:herbe",
      "r:champl",
      "r:champi",
      "r:ecaille",
      "r:poudre",
      "r:charbon",
      "r:fer",
      "r:lingot",
      "r:perle",
      "r:amethyste",
      "r:emeraude",
      "r:rubis",
      "r:nacre",
      "r:resine",
      "r:givre",
      "r:obsidienne",
      "r:corail",
      "r:fulgurite",
      "r:brume",
      "r:perlen",
    ];
    // buffs actifs (ragoût), constructions de l'île
    const FIRE = { t: 120, max: 600, per: 120 },
      COOKED_DISHES = {
        "r:poissonbraise": 1,
        "r:baiesgrillees": 1,
        "r:omelette": 1,
        "r:potfr": 1,
        "r:tarte": 1,
        "r:beignet": 1,
        "r:ragout": 1,
        "r:soupe": 1,
        "r:brochette": 1,
        "r:infusion": 1,
      };
    const buffs = { ragout: 0, speed: 0, fish: 0, rest: 0, cool: 0 },
      oven = { built: false },
      OVEN_COST = { p: 12, b: 6 },
      PIER = { strong: false },
      PIER_COST = { p: 20, b: 10 },
      RAGOUT = { need: { "r:champi": 3, "r:herbe": 1 }, dur: 180 };
