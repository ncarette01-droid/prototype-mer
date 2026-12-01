'use strict';
// Preserve all native inventory algorithms and replace only their closure boundary.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),acorn=require('acorn'),scope=require('eslint-scope'),{compile,decode}=require('./build-core.cjs');
const base='3.1.1',version='3.1.2',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const start='    function baseShape(id) {',end='    const SELL_ORDER = [';
assert.equal(source.split(start).length,2);assert.equal(source.split(end).length,2);
const native=source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const names=['baseShape','shapeOf','gFit','gMark','gSpot','packInv','gOcc','invRoom','invStacksFit','invPush','cellsUsed','invRepack','invMoveTo','invRotate'];
const deps=['SPECIES','spOf','LONGF','RSHAPE','gridWH','partie','INVENTORY_LIMITS'];
const prefix='function merCreateInventoryGrid(context){\n',suffix='\nreturn {'+names.join(',')+'};\n}\n';
const wrap=prefix+native+suffix;
const ast=acorn.parse(wrap,{ecmaVersion:'latest',ranges:true});
assert.deepEqual(ast.body[0].body.body.filter(n=>n.type==='FunctionDeclaration').map(n=>n.id.name),names,'Inventory boundary changed');
const refs=scope.analyze(ast,{ecmaVersion:2022,sourceType:'script'}).globalScope.through;
assert.deepEqual([...new Set(refs.map(r=>r.identifier.name))].sort(),['Array','Math',...deps].sort(),'Native inventory dependencies changed');
let moduleSource=wrap;
for(const r of refs.filter(r=>deps.includes(r.identifier.name)).sort((a,b)=>b.identifier.start-a.identifier.start)){const n=r.identifier;moduleSource=moduleSource.slice(0,n.start)+'context.'+n.name+moduleSource.slice(n.end);}
const moduleAst=acorn.parse(moduleSource,{ecmaVersion:'latest',ranges:true});
assert.deepEqual([...new Set(scope.analyze(moduleAst,{ecmaVersion:2022,sourceType:'script'}).globalScope.through.map(r=>r.identifier.name))].sort(),['Array','Math'],'Unexpected module dependency');
function fixture(items,w,h){return {SPECIES:[{name:'Gardon',size:[10,30]},{name:'Anguille',size:[50,310]},{name:'Bar',size:[10,100]}],spOf:id=>Number(id.slice(2)),LONGF:/Anguille|Murène|Espadon|Narval/,RSHAPE:{'r:bois':[2,1],'r:planche':[2,1],'r:baril':[2,2],'r:tarte':[2,1]},gridWH:()=>[w,h],partie:{inventory:JSON.parse(JSON.stringify(items))},INVENTORY_LIMITS:{slots:0}};}
const oldFactory=vm.runInNewContext('(function(context){const {'+deps.join(',')+'}=context;'+native+'return {'+names.join(',')+'};})');
const newFactory=vm.runInNewContext(moduleSource+'\nmerCreateInventoryGrid');
let seed=12345678,checks=0;const rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
const ids=['r:bois','r:pierre','r:baril','r:tarte','r:planche','f:0','f:1','f:2','c:1','m:carte'];
function plain(x){return JSON.parse(JSON.stringify({value:x}));}
for(let trial=0;trial<400;trial++){
 const w=4+rand(3),h=3+rand(4),items=Array.from({length:rand(20)},()=>({id:ids[rand(ids.length)],n:1+rand(50),gx:rand(3)===0?null:rand(w+2)-1,gy:rand(h+2)-1,rot:rand(2)}));
 const c1=fixture(items,w,h),c2=fixture(items,w,h),a=oldFactory(c1),b=newFactory(c2);
 const compare=(name,...args)=>{const copy=x=>JSON.parse(JSON.stringify(x));const x=a[name](...copy(args)),y=b[name](...copy(args));assert.deepEqual(plain(y),plain(x),name);assert.deepEqual(plain(c2.partie.inventory),plain(c1.partie.inventory),name+' state');assert.equal(c2.INVENTORY_LIMITS.slots,c1.INVENTORY_LIMITS.slots);checks++;};
 compare('packInv');compare('cellsUsed');compare('invRoom',[[1,1],[2,1]]);compare('invStacksFit',ids[rand(ids.length)],10);compare('invMoveTo',rand(items.length+1),rand(w),rand(h));compare('invRotate',rand(items.length+1));compare('invPush',{id:ids[rand(ids.length)],n:1});compare('invRepack');compare('gOcc',rand(items.length+1));compare('cellsUsed');
}
const adapter='    let merInventoryGrid;\n    function merGetInventoryGrid(){return merInventoryGrid||(merInventoryGrid=merCreateInventoryGrid({'+deps.map(k=>'get '+k+'(){return '+k+';}').join(',')+'}));}\n'+names.map(n=>'    function '+n+'(...args){return merGetInventoryGrid().'+n+'(...args); }\n').join('')+'\n';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[{id:'native-inventory-grid-module',before:native,after:moduleSource+adapter},{id:'studio-version',before:'Studio graphique · 3.1.1 · 13 outils',after:'Studio graphique · 3.1.2 · 13 outils'},{id:'diagnostic-version',before:'version:"3.1.1",jeu:',after:'version:"3.1.2",jeu:'}]});
fs.mkdirSync('src/systems',{recursive:true});fs.writeFileSync('src/systems/inventory-grid.js',moduleSource,{flag:'wx'});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify({...result.report,inventoryDifferentialChecks:checks,dependencies:deps,functions:names},null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log('Inventory native equivalence checks:',checks,'; exact dependency audit and compilation passed');
