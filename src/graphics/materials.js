// Opt-in graphics primitives. No global palette or game state mutation.
export const materials = Object.freeze({
 wood: Object.freeze(['#d1a16c','#987656','#60432e']),
 stone: Object.freeze(['#b9b6a1','#858779','#515a55']),
 foliage: Object.freeze(['#a5cf69','#478f49','#205735']),
 iron: Object.freeze(['#eef3ef','#b0b9ba','#554c48']),
});
export function materialGradient(ctx, palette, x0,y0,x1,y1) {
 const g=ctx.createLinearGradient(x0,y0,x1,y1);
 palette.forEach((color,i)=>g.addColorStop(i/Math.max(1,palette.length-1),color));
 return g;
}
export function withCanvasState(ctx, draw) {
 ctx.save();try{return draw(ctx);}finally{ctx.restore();}
}
export function seededRandom(seed) {
 let n=seed>>>0;
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
}
export function createSpriteCache(limit=128) {
 const entries=new Map();
 return {get(key,build){if(entries.has(key)){const v=entries.get(key);entries.delete(key);entries.set(key,v);return v;}const v=build();entries.set(key,v);if(entries.size>limit)entries.delete(entries.keys().next().value);return v;},clear(){entries.clear();},get size(){return entries.size;}};
}
