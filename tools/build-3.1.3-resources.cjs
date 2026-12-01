'use strict';
// Preserve resource accounting and inventory-first withdrawal semantics.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),acorn=require('acorn'),scope=require('eslint-scope'),{compile,decode}=require('./build-core.cjs');
const base='3.1.2',version='3.1.3',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const start='    function resCount(id) {',end='    const floatTxt = [];';
assert.equal(source.split(start).length,2);assert.equal(source.split(end).length,2);
const native=source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const names=['resCount','addRes','spaceFor','removeRes'];
const deps=['partie','STORE','homeBase','RES_STACK','invRoom','baseShape','invPush','sayFull','invStacksFit'];
const wrap='function merCreateResources(context){\n'+native+'\nreturn {'+names.join(',')+'};\n}\n';
const ast=acorn.parse(wrap,{ecmaVersion:'latest',ranges:true});
assert.deepEqual(ast.body[0].body.body.filter(n=>n.type==='FunctionDeclaration').map(n=>n.id.name),names,'Resource boundary changed');
const refs=scope.analyze(ast,{ecmaVersion:2022,sourceType:'script'}).globalScope.through;
assert.deepEqual([...new Set(refs.map(r=>r.identifier.name))].sort(),['Math',...deps].sort(),'Native resource dependencies changed');
let moduleSource=wrap;
for(const r of refs.filter(r=>deps.includes(r.identifier.name)).sort((a,b)=>b.identifier.start-a.identifier.start)){const n=r.identifier;moduleSource=moduleSource.slice(0,n.start)+'context.'+n.name+moduleSource.slice(n.end);}
const moduleAst=acorn.parse(moduleSource,{ecmaVersion:'latest',ranges:true});
assert.deepEqual([...new Set(scope.analyze(moduleAst,{ecmaVersion:2022,sourceType:'script'}).globalScope.through.map(r=>r.identifier.name))].sort(),['Math'],'Unexpected module dependency');
const copy=x=>JSON.parse(JSON.stringify(x));
function fixture(items,stored,home,built,limit,stack){const c={partie:{inventory:copy(items)},STORE:{built,items:copy(stored)},atHome:home,full:0,RES_STACK:stack,limit};c.homeBase=()=>c.atHome;c.invRoom=()=>c.partie.inventory.length<c.limit;c.baseShape=()=>[1,1];c.invPush=x=>c.partie.inventory.push(copy(x));c.sayFull=()=>c.full++;c.invStacksFit=(id,n)=>Math.max(0,Math.min(n,c.limit-c.partie.inventory.length));return c;}
const oldFactory=vm.runInNewContext('(function(context){const {'+deps.join(',')+'}=context;'+native+'return {'+names.join(',')+'};})'),nextFactory=vm.runInNewContext(moduleSource+'\nmerCreateResources');
const ids=['r:bois','r:pierre','r:fer','r:planche','r:herbe'];let seed=932012,checks=0;const rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
const state=c=>copy({inventory:c.partie.inventory,store:c.STORE.items,full:c.full});
for(let i=0;i<600;i++){
 const stack=5+rand(20),items=Array.from({length:rand(8)},()=>({id:ids[rand(ids.length)],n:1+rand(stack)})),stored=Array.from({length:rand(7)},()=>({id:ids[rand(ids.length)],n:1+rand(stack)}));
 const args=[items,stored,i%2===0,i%3!==0,items.length+rand(6),stack],c1=fixture(...args),c2=fixture(...args),a=oldFactory(c1),b=nextFactory(c2),id=ids[rand(ids.length)],n=rand(50);
 const compare=(name,...p)=>{const x=a[name](...p),y=b[name](...p);assert.equal(y,x,name);assert.deepEqual(state(c2),state(c1),name+' state');checks++;};
 compare('resCount',id);compare('spaceFor',id,n);compare('addRes',id,n);compare('resCount',id);compare('removeRes',id,n+rand(50));compare('resCount',id);
 c1.atHome=c2.atHome=!c1.atHome;compare('resCount',id);compare('removeRes',id,rand(50));compare('resCount',id);compare('spaceFor',id,rand(50));
}
const adapter='    let merResources;\n    function merGetResources(){return merResources||(merResources=merCreateResources({'+deps.map(k=>'get '+k+'(){return '+k+';}').join(',')+'}));}\n'+names.map(n=>'    function '+n+'(...args){return merGetResources().'+n+'(...args); }\n').join('')+'\n';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[{id:'native-resource-module',before:native,after:moduleSource+adapter},{id:'studio-version',before:'Studio graphique · 3.1.2 · 13 outils',after:'Studio graphique · 3.1.3 · 13 outils'},{id:'diagnostic-version',before:'version:"3.1.2",jeu:',after:'version:"3.1.3",jeu:'}]});
fs.mkdirSync('src/systems',{recursive:true});fs.writeFileSync('src/systems/resources.js',moduleSource,{flag:'wx'});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify({...result.report,resourceDifferentialChecks:checks,dependencies:deps,functions:names},null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log('Resource native equivalence checks:',checks,'; dependency audit and compilation passed');
