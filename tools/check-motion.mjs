import assert from 'node:assert/strict';
import {twoBone,gait,blendAngle,blendPose} from '../src/graphics/motion.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
for(let i=0;i<360;i++){const root={x:2,y:3},target={x:2+Math.cos(i)*8,y:3+Math.sin(i)*8};const {joint,end}=twoBone(root,target,5,5);assert(Math.abs(dist(root,joint)-5)<1e-8);assert(Math.abs(dist(joint,end)-5)<1e-8);assert(dist(end,target)<1e-8);}
for(let i=0;i<1000;i++){const p=gait(i/1000);assert(Number.isFinite(p.x)&&Number.isFinite(p.y));if(p.planted)assert.equal(p.y,0);}
assert(Math.abs(gait(.64-1e-8).x-gait(.64+1e-8).x)<1e-5);
assert(Math.abs(blendAngle(3.1,-3.1,.5)-Math.PI)<1e-8);
assert.equal(blendPose({k:0},{k:1},0).k,0);
console.log('Motion checks passed');