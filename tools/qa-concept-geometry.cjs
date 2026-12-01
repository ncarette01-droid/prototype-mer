'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root='src/checkpoint/engine/',read=n=>fs.readFileSync(root+n+'.fragment.js','utf8');
const ctx=vm.createContext({});vm.runInContext(['concept-core','anatomy-lab','botany-lab','architecture-lab'].map(read).join('\n'),ctx);
const arch=vm.runInContext('merArchitecture',ctx),botany=vm.runInContext('merBotany',ctx),rig=vm.runInContext('merCreatureRig',ctx);let a=0,b=0,c=0;
for(const family of Object.keys(arch.defs))for(const width of [.8,1,1.2])for(const height of [.8,1,1.2])for(const roofHeight of [.75,1.25])for(const roof of ['gable','hip','broken','tiered'])for(const base of ['stone','stilts','steps']){
 const q=arch.geometry({family,width,height,roofHeight,roof,base}),w=q.wall;assert.equal(JSON.stringify(q),JSON.stringify(arch.geometry(q.config)));
 for(const o of [q.door,...q.windows]){assert.ok(o.x>=w.x-1e-8&&o.x+o.w<=w.x+w.w+1e-8&&o.y>=w.y-1e-8&&o.y+o.h<=w.y+w.h+1e-8,JSON.stringify({family,width,height,roof,base,o,w}));}
 for(const pt of q.roof)assert.ok(pt.every(Number.isFinite)&&Math.abs(pt[0])<100&&pt[1]>-160);assert.equal(q.anchor[1],0);a++;
}
for(const family of Object.keys(botany.defs))for(const seed of [1,127,9999])for(const height of [.75,1,1.25])for(const spread of [.75,1.25])for(const density of [.6,1.4])for(const lean of [-1,0,1])for(const phase of [0,Math.PI/2,Math.PI*1.5]){
 const p={family,seed,height,spread,density,lean,wind:1},q=botany.geometry(p,phase);assert.equal(JSON.stringify(q),JSON.stringify(botany.geometry(p,phase)));assert.ok(q.branches.length<=12&&q.leaves.length===q.branches.length);for(const pt of [...q.trunk,...q.roots.flat(),...q.branches.flatMap(b=>b.points)])assert.ok(pt.every(Number.isFinite)&&Math.abs(pt[0])<130&&Math.abs(pt[1])<170);b++;
}
for(const family of Object.keys(rig.families))for(const mode of ['idle','walk','attack'])for(const limbs of [.8,1,1.2])for(let t=0;t<64;t++){const q=rig.pose({family,limbs},t*Math.PI/32,mode);assert.equal(q.legs.length,rig.families[family].pairs*2);for(const l of q.legs){const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);assert.ok(Math.abs(dist(l.hip,l.joint)-l.length)<1e-8);assert.ok(Math.abs(dist(l.joint,l.foot)-l.length)<1e-8);}c++;}
console.log(JSON.stringify({architecture:a,botany:b,anatomy:c,total:a+b+c}));
