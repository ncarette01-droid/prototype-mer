'use strict';
// Preserve the native workshop's cost rules, including special display-only gold/fish handling.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),acorn=require('acorn'),scope=require('eslint-scope'),{compile,decode}=require('./build-core.cjs');
const base='3.1.3',version='3.1.4',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const names=['lockedLabel','craftCost','payCraft','costTxt','canPay'],deps=['freePurchases','partie','potHave','RESOURCES','removeRes','resCount'];
const ast=acorn.parse(source,{ecmaVersion:'latest',ranges:true}),found=[];
function walk(n,owner){if(!n||typeof n.type!=='string')return;if(n.type==='FunctionDeclaration'&&names.includes(n.id?.name))found.push({node:n,owner});const inner=/Function(Declaration|Expression)$/.test(n.type)||n.type==='ArrowFunctionExpression'?n:owner;for(const v of Object.values(n)){if(Array.isArray(v)){for(const a of v)walk(a,inner);}else if(v&&typeof v==='object')walk(v,inner);}}
walk(ast,null);found.sort((a,b)=>a.node.start-b.node.start);
assert.deepEqual(found.map(f=>f.node.id.name),names,'Unexpected workshop function boundaries');
assert.ok(found.every(f=>f.owner===found[0].owner),'Workshop declarations must share a lexical owner');
const native=found.map(f=>source.slice(f.node.start,f.node.end)).join('\n');
let moduleSource='function merCreateCraftCosts(context){\n'+native+'\nreturn {'+names.join(',')+'};\n}\n';
const parse=s=>acorn.parse(s,{ecmaVersion:'latest',ranges:true});
const refs=s=>scope.analyze(parse(s),{ecmaVersion:2022,sourceType:'script'}).globalScope.through;
const dependencies=rs=>[...new Set(rs.map(r=>r.identifier.name))].sort();
assert.deepEqual(dependencies(refs(moduleSource)),['Boolean','Object',...deps].sort(),'Native crafting dependencies changed');
for(const r of refs(moduleSource).filter(r=>deps.includes(r.identifier.name)).sort((a,b)=>b.identifier.start-a.identifier.start)){const n=r.identifier;moduleSource=moduleSource.slice(0,n.start)+'context.'+n.name+moduleSource.slice(n.end);}
assert.deepEqual(dependencies(refs(moduleSource)),['Boolean','Object'],'Unexpected module dependency');
const copy=x=>JSON.parse(JSON.stringify(x));
function fixture(items,gold,fish,free){const c={items:copy(items),partie:{gold},fish,free,removed:[],RESOURCES:{'r:bois':{name:'Bois'},'r:pierre':{name:'Pierre'},'r:planche':{name:'Planche'}}};c.freePurchases=()=>c.free;c.resCount=id=>c.items[id]||0;c.potHave=id=>id==='fish'?c.fish:c.resCount(id);c.removeRes=(id,n)=>{c.removed.push([id,n]);c.items[id]=Math.max(0,c.resCount(id)-n);};return c;}
const oldFactory=vm.runInNewContext('(function(context){const {'+deps.join(',')+'}=context;'+native+'return {'+names.join(',')+'};})'),nextFactory=vm.runInNewContext(moduleSource+'\nmerCreateCraftCosts');
let seed=517123,checks=0;const rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
const ids=['r:bois','r:pierre','r:planche','g','fish','r:inconnu'];
function outcome(fn,args){try{return {value:fn(...args)};}catch(e){return {error:e.name};}}
function state(c){return copy({items:c.items,gold:c.partie.gold,fish:c.fish,removed:c.removed});}
for(let i=0;i<500;i++){
 const items={'r:bois':rand(25),'r:pierre':rand(25),'r:planche':rand(25)},need={};for(let k=0;k<rand(7);k++)need[ids[rand(ids.length)]]=rand(35);
 const args=[items,rand(300),rand(10),i%3===0],c1=fixture(...args),c2=fixture(...args),a=oldFactory(c1),b=nextFactory(c2);
 const compare=(name,...p)=>{assert.deepEqual(outcome(a[name],p),outcome(b[name],p),name);assert.deepEqual(state(c1),state(c2),name+' state');checks++;};
 compare('lockedLabel','Fabriquer',need);compare('craftCost',need);compare('costTxt',need);compare('canPay',need);compare('payCraft',need);compare('canPay',need);
 c1.free=c2.free=!c1.free;compare('lockedLabel','Fabriquer',need);compare('craftCost',need);compare('canPay',need);compare('payCraft',need);
}
const adapter='var merCraftCosts;\nfunction merGetCraftCosts(){return merCraftCosts||(merCraftCosts=merCreateCraftCosts({'+deps.map(k=>'get '+k+'(){return '+k+';}').join(',')+'}));}\n';
const patches=found.map((f,i)=>{const n=f.node,name=n.id.name;return {id:'craft-cost-'+name,before:source.slice(n.start,n.end),after:(i===0?moduleSource+adapter:'')+'function '+name+'(...args){return merGetCraftCosts().'+name+'(...args);}'};});
patches.push({id:'studio-version',before:'Studio graphique · 3.1.3 · 13 outils',after:'Studio graphique · 3.1.4 · 13 outils'},{id:'diagnostic-version',before:'version:"3.1.3",jeu:',after:'version:"3.1.4",jeu:'});
const result=compile(html,{base,version,expectedHash:audit.sha256,patches});
fs.mkdirSync('src/systems',{recursive:true});fs.writeFileSync('src/systems/craft-costs.js',moduleSource,{flag:'wx'});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify({...result.report,craftDifferentialChecks:checks,dependencies:deps,functions:names},null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log('Native crafting cost equivalence checks:',checks,'; dependency audit and compilation passed');
