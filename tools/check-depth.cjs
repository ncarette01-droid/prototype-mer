'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const make=vm.runInNewContext(fs.readFileSync('src/graphics/depth-queue.js','utf8')+'\nmerCreateDepthQueue');
const q=make(),seen=[];let balance=0;
const g={save(){balance++},restore(){balance--}};
const add=(id,pass,y,p=0)=>q.add(id,pass,y,()=>seen.push(id),p);
add('overlay','overlay',-10);add('near','world',12);add('far','world',2);add('shadow','shadow',100);add('ground','ground',200);add('tie-b','world',2);add('tie-a','world',2);add('priority','world',2,-1);
assert.deepEqual(Array.from(q.flush(g)),['ground','shadow','priority','far','tie-a','tie-b','near','overlay']);
assert.deepEqual(seen,['ground','shadow','priority','far','tie-a','tie-b','near','overlay']);assert.equal(q.size,0);assert.equal(balance,0);
add('near','world',-5);add('far','world',5);assert.deepEqual(Array.from(q.flush(g)),['near','far']);
assert.throws(()=>q.add('bad','world',NaN,()=>{}));assert.throws(()=>q.add('bad','constructor',0,()=>{}));
add('dup','world',0);assert.throws(()=>add('dup','world',0));q.flush(g);
q.add('broken','world',0,()=>{throw Error('draw')});assert.throws(()=>q.flush(g),/draw/);assert.equal(q.size,0);assert.equal(balance,0);
console.log('Depth queue: pass ordering, movement, ties, priorities, invalid inputs, frame reset and context cleanup passed');

add('discard','world',0);q.clear();assert.equal(q.size,0);add('discard','world',1);assert.deepEqual(Array.from(q.flush(g,false)),[]);assert.equal(seen.at(-1),'discard');assert.equal(q.size,0);assert.equal(balance,0);
