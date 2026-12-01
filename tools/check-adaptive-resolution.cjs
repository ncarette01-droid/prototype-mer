'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const make=vm.runInNewContext(fs.readFileSync('src/graphics/adaptive-resolution.js','utf8')+'\nmerCreateResolutionController');
const p=make();let d=2;
function feed(dt,n,active=true,cap=2){for(let i=0;i<n;i++)d=p.sample(dt,active,d,cap);return d;}
assert.equal(feed(.033,50),1.75);
assert.equal(feed(.033,46),1.5);
assert.equal(feed(.5,100,false),1.5);assert.equal(p.stats().calm,0);
assert.equal(feed(.016,280),1.5,'no premature recovery');
assert.equal(feed(.016,100),1.75);
assert.equal(feed(.016,400),2);
assert.equal(feed(.35,7),1.75,'severe stalls are counted');
assert.equal(feed(.035,400),1);
assert.ok(p.stats().down>0&&p.stats().up>0);
p.reset();d=.75;assert.equal(feed(.05,100,true,.75),.75);
assert.equal(p.sample(NaN,true,d,.75),.75);
console.log('Adaptive resolution: slow frames, suspension, recovery, bounds and invalid samples passed');
