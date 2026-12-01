'use strict';
// A source contract, not a second implementation. Names come from the extracted native modules.
const assert=require('node:assert/strict'),acorn=require('acorn'),scope=require('eslint-scope'),crypto=require('node:crypto');
const groups={
 save:['merCreateSaveCodec'],
 inventory:['merCreateInventoryGrid'],
 resources:['merCreateResources'],
 craft:['merCreateCraftCosts'],
 fishing:['merCreateFishingSelection'],
 combat:['merImpactElement','merElementalMobility','merBurnDamage','merNavalOpen','merNavalDamageFactor'],
 navigation:['angDiff','wreckCurrentAt','sea202WeatherFactor','wxWindStrength','wxShelterFactor','wxWindName'].map(n=>'merNav_'+n),
 world:['radiusAt','inIsland','biomeAt','biomeF','dangerK','distMult'].map(n=>'merWorld_'+n)
};
const names=new Map(Object.entries(groups).flatMap(([group,ns])=>ns.map(n=>[n,group])));
const globals=new Set(['Array','Boolean','JSON','Math','Number','Object','undefined']);
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function auditModules(source,ast){
 const entries={},ranges=[],calls={};
 function walk(n,owner='(loader)'){
  if(!n||typeof n.type!=='string')return;
  if(n.type==='FunctionDeclaration'&&names.has(n.id?.name)){
   const name=n.id.name,body=source.slice(n.start,n.end),group=names.get(name);
   const p=acorn.parse('(function(){'+body+'})',{ecmaVersion:'latest',ranges:true});
   const free=[...new Set(scope.analyze(p,{ecmaVersion:2022,sourceType:'script'}).globalScope.through.map(r=>r.identifier.name))].sort();
   assert.deepEqual(free.filter(x=>!globals.has(x)),[],'Hidden module dependency: '+name);
   const params=n.params.map(p=>{assert.equal(p.type,'Identifier','Nonexplicit parameter: '+name);return p.name;});
   const hash=sha(body),file='systems/'+group+'/'+name+'.fragment.js';
   if(entries[name]){assert.equal(entries[name].sha256,hash,'Duplicate module implementation differs: '+name);entries[name].copies++;}
   else entries[name]={group,file,params,globals:free,sha256:hash,copies:1,lines:[]};
   entries[name].lines.push(n.loc.start.line);ranges.push({start:n.start,end:n.end,name,file});
  }
  if(n.type==='CallExpression'&&n.callee.type==='Identifier'&&names.has(n.callee.name)){
   const name=n.callee.name;(calls[name]??=[]).push({caller:owner,line:n.loc.start.line,arity:n.arguments.length,spread:n.arguments.some(a=>a.type==='SpreadElement')});
  }
  const next=n.type==='FunctionDeclaration'&&n.id?.name?n.id.name:owner;
  for(const [k,v] of Object.entries(n)){if(k==='loc'||k==='range')continue;if(Array.isArray(v)){for(const a of v)walk(a,next);}else if(v&&typeof v==='object')walk(v,next);}
 }
 walk(ast);
 // Old 3.0.11 checkpoint does not contain these modules. Once any is present, all 22 must be present.
 if(!Object.keys(entries).length)return {entries,ranges};
 assert.deepEqual(Object.keys(entries).sort(),[...names.keys()].sort(),'Missing or unexpected extracted module entry');
 for(const [name,e] of Object.entries(entries)){
  e.calls=calls[name]||[];
  // The combat build deliberately embeds the same five pure functions in both
  // lexical owners. Only the original owning wrapper calls each function.
  // Verify that exact structure instead of demanding a call for unused copies.
  if(e.group==='combat'){
   assert.equal(e.copies,2,'Combat definition count changed: '+name);
   assert.equal(e.calls.length,1,'Combat adapter count changed: '+name);
   const caller=name.slice(3);assert.equal(e.calls[0].caller,caller[0].toLowerCase()+caller.slice(1),'Combat adapter identity changed: '+name);
  }else assert.ok(e.calls.length>=e.copies,'Missing native adapter for '+name);
  assert.ok(e.calls.every(c=>!c.spread&&c.arity===e.params.length),'Module call arity mismatch: '+name);
 }
 return {entries,ranges:ranges.sort((a,b)=>a.start-b.start)};
}
function checkCompatibility(current,baseline){
 assert.deepEqual(Object.keys(current).sort(),Object.keys(baseline).sort(),'Extracted module entry removed/added without contract update');
 for(const [name,old] of Object.entries(baseline)){
  const next=current[name];assert.deepEqual(next.params,old.params,'Module parameter contract changed: '+name);
  assert.equal(next.copies,old.copies,'Module declaration count changed: '+name);
  assert.deepEqual(next.calls.map(c=>[c.caller,c.arity,c.spread]).sort(),old.calls.map(c=>[c.caller,c.arity,c.spread]).sort(),'Native adapter contract changed: '+name);
  assert.deepEqual(next.globals.filter(x=>!old.globals.includes(x)),[],'Module builtin dependency changed: '+name);
 }
}
module.exports={auditModules,checkCompatibility,groups};
