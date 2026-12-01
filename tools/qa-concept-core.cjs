'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root='src/checkpoint/engine/',read=n=>fs.readFileSync(root+n+'.fragment.js','utf8');
const storage=new Map(),ctx=vm.createContext({window:{localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}}});
vm.runInContext(read('concept-core')+'\n'+read('content-scene-suite'),ctx);
const core=vm.runInContext('merConceptCore',ctx),lib=vm.runInContext('merConceptLibrary',ctx);
assert.equal(core.components.length,13);assert.equal(core.shade('#abcdef',1),'#abcdef');assert.equal(core.rng(123)(),core.rng(123)());
assert.equal(core.order([{id:3,plane:1,y:5},{id:2,plane:0,y:8},{id:1,plane:1,y:5}]).map(x=>x.id).join(','),'2,1,3');
const clock=core.clock();clock.step(0,true);const t=clock.step(100,true);assert.ok(t.weight>0&&t.weight<1&&t.phase>0);
const d={schema:'mer-botany-concept-1',biomeId:'0',botany:{family:'palm'},approval:'candidate'},r=lib.create([],d,'Palmier');lib.save([r]);assert.equal(lib.load()[0].name,'Palmier');assert.equal(storage.size,1);assert.throws(()=>lib.clean({schema:'bad',biomeId:'0'}));assert.throws(()=>lib.clean({...d,biomeId:'99'}));assert.throws(()=>lib.validate([r,r]));
const disposed=[],cache=core.ownedCache(2,v=>disposed.push(v));assert.equal(cache.get('a',()=>1),1);cache.get('b',()=>2);assert.equal(cache.get('a',()=>99),1);cache.get('c',()=>3);assert.deepEqual(disposed,[2]);assert.equal(cache.stats().entries,2);assert.equal(cache.stats().hits,1);cache.clear();assert.deepEqual(disposed,[2,1,3]);assert.equal(cache.stats().entries,0);
const gate=core.frameGate(15);assert.equal(gate.allow(0,true),true);assert.equal(gate.allow(16,true),false);assert.equal(gate.allow(70,true),true);for(let i=0;i<20;i++)gate.record(60);assert.ok(gate.stats().targetFps<15);gate.reset();assert.equal(gate.allow(71,true),true);assert.equal(gate.allow(72,false),true);
assert.equal(core.targetHeight('creature',90),72);assert.ok(Math.abs(core.targetHeight('architecture',90)-198)<1e-9);assert.equal(core.silhouetteScale('botany',{h:378,clipped:false}),1);assert.throws(()=>core.silhouetteScale('botany',{h:12,clipped:true}));
for(const [id,rgb] of [['palm',[81,125,61]],['rock',[130,125,112]],['house',[165,111,75]]]){
 const src=new Uint8ClampedArray(16*16*4);for(let i=0;i<src.length;i+=4){src.set([...rgb,255],i);}src[3]=0;src[7]=120;
 const image={data:new Uint8ClampedArray(src),width:16,height:16};const result=core.surfaceFinish(image,id,1);assert.ok(result.changed>0);for(let i=3;i<src.length;i+=4)assert.equal(image.data[i],src[i]);const repeat={data:new Uint8ClampedArray(src),width:16,height:16};core.surfaceFinish(repeat,id,1);assert.deepEqual(image.data,repeat.data);const zero={data:new Uint8ClampedArray(src),width:16,height:16};core.surfaceFinish(zero,id,0);assert.deepEqual(zero.data,src);
}
console.log('Concept core, proportions, surface alpha, owned cache, animation gate and content library: checks passed');

// Shared lighting: no geometry, alpha or antialiased-edge changes.
for(const profile of Object.keys(core.lightProfiles)){
 const src=new Uint8ClampedArray(16*16*4);for(let i=0;i<src.length;i+=4)src.set([145,119,84,255],i);src[4*(8*16+8)+3]=120;
 const make=()=>({data:new Uint8ClampedArray(src),width:16,height:16});
 const im=make(),same=make(),zero=make();assert.ok(core.harmonize(im,profile,1)>0);core.harmonize(same,profile,1);assert.deepEqual(im.data,same.data);assert.equal(core.harmonize(zero,profile,0),0);assert.deepEqual(zero.data,src);
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=4*(y*16+x);assert.equal(im.data[i+3],src[i+3]);if(x===0||x===15||y===0||y===15||Math.abs(x-8)+Math.abs(y-8)<=1)assert.deepEqual(im.data.slice(i,i+4),src.slice(i,i+4));}
}
assert.throws(()=>core.harmonize({data:[],width:0,height:0},'invalid',1));

// Foundation geometry: bounded, deterministic and no decoration in front access lane.
for(const rx of [8,15,30,50,90])for(const ry of [4,12,36])for(let seed=0;seed<20;seed++){
 const a=core.foundationLayout(rx,ry,seed),b=core.foundationLayout(rx,ry,seed);assert.deepEqual(a,b);assert.equal(a.outline.length,28);assert.equal(a.details.length,18);
 for(const d of a.details){assert.ok(Math.abs(d.x)-d.size>=a.lane);assert.ok(Number.isFinite(d.y));}
}

// Weather-driven ambient bend is deterministic, bounded, and disabled in reduced mode.
for(const wind of [0,.5,1,2,20])for(const a of [-3,0,3])for(let i=0;i<60;i++){
 const t=i/7,v=core.ambientBend(t,wind,a,.7);
 assert.ok(Number.isFinite(v)&&Math.abs(v)<=2.8);assert.equal(v,core.ambientBend(t,wind,a,.7));assert.equal(core.ambientBend(t,wind,a,.7,true),0);if(!wind)assert.equal(v===0,true);
}
