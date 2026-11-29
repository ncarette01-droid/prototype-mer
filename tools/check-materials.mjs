import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../src/graphics/materials.js',import.meta.url),'utf8');
const {materials,seededRandom,createSpriteCache,withCanvasState,materialGradient}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const a=seededRandom(42),b=seededRandom(42);
for(let i=0;i<1000;i++){const x=a();assert.equal(x,b());assert(x>=0&&x<1);}
const cache=createSpriteCache(2);let calls=0;const build=()=>++calls;
assert.equal(cache.get('a',build),1);assert.equal(cache.get('a',build),1);cache.get('b',build);cache.get('c',build);assert.equal(cache.size,2);assert.equal(cache.get('a',build),4);cache.clear();assert.equal(cache.size,0);
let depth=0;const ctx={save(){depth++},restore(){depth--}};
assert.throws(()=>withCanvasState(ctx,()=>{throw Error('test')}));assert.equal(depth,0);
const stops=[];materialGradient({createLinearGradient(){return {addColorStop(...v){stops.push(v)}}}},materials.wood,0,0,1,1);assert.deepEqual(stops.map(x=>x[0]),[0,.5,1]);assert(Object.isFrozen(materials.wood));
console.log('Graphics checks passed');
