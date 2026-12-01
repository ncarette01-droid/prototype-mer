'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),acorn=require('acorn'),{decode}=require('./build-core.cjs'),{auditModules,checkCompatibility}=require('./module-contracts.cjs');
const source=decode(fs.readFileSync('Prototype-3.1.8-reassembled.html','utf8')).source;
const inspect=s=>auditModules(s,acorn.parse(s,{ecmaVersion:'latest',locations:true,ranges:true}));
const original=inspect(source);assert.equal(Object.keys(original.entries).length,22);
checkCompatibility(original.entries,original.entries);
function mutate(range,body){return source.slice(0,range.start)+body+source.slice(range.end);}
const impact=original.ranges.filter(r=>r.name==='merImpactElement');
assert.equal(impact.length,2);
assert.throws(()=>inspect(mutate(impact[0],source.slice(impact[0].start,impact[0].end).replace('damage * 0.18','damage * 0.19'))),/Duplicate module implementation differs/);
const nav=original.ranges.find(r=>r.name==='merNav_angDiff');
assert.throws(()=>inspect(mutate(nav,source.slice(nav.start,nav.end).replace('{','{ unexpectedExternalState;'))),/Hidden module dependency/);
const altered=source.replace('return merNavalOpen(s);','return merNavalOpen(s, 1);');
assert.notEqual(altered,source);assert.throws(()=>inspect(altered),/Module call arity mismatch/);
const bad=structuredClone(original.entries);bad.merNav_angDiff.params.push('unexpected');assert.throws(()=>checkCompatibility(bad,original.entries),/parameter contract changed/);
console.log('Integrated module contracts: 4 negative checks passed');
