'use strict';
// Extract the actual native codec into a dependency-injected module, retaining the old call site.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),acorn=require('acorn'),scope=require('eslint-scope'),{compile,decode}=require('./build-core.cjs');
const base='3.0.11',version='3.1.1',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'script',ranges:true});
const found={validSave:[],readSave:[]};
function walk(n){if(!n||typeof n.type!=='string')return;if(n.type==='FunctionDeclaration'&&Object.hasOwn(found,n.id?.name))found[n.id.name].push(n);for(const v of Object.values(n)){if(Array.isArray(v)){for(const a of v)walk(a);}else if(v&&typeof v==='object')walk(v);}}
walk(ast);for(const [k,v] of Object.entries(found))assert.equal(v.length,1,'Ambiguous '+k);
const a=found.validSave[0],b=found.readSave[0];assert.ok(a.end<b.start);assert.equal(source.slice(a.end,b.start).trim(),'');
const native=source.slice(a.start,b.end),deps=['SAVE_FIELDS','TOOLS','islands','WILD_BUSHES','MAGIC_GEAR'];
const parsed=acorn.parse(native,{ecmaVersion:'latest',ranges:true});
const unresolved=scope.analyze(parsed,{ecmaVersion:2022,sourceType:'script'}).globalScope.through;
const expectedGlobals=['Array','JSON','Math','Number','Object','undefined','validSave',...deps].sort();
assert.deepEqual([...new Set(unresolved.map(r=>r.identifier.name))].sort(),expectedGlobals,'Native save codec dependencies changed; inspect first');
let rewritten=native;
for(const r of unresolved.filter(r=>deps.includes(r.identifier.name)).sort((x,y)=>y.identifier.start-x.identifier.start)){
const n=r.identifier;rewritten=rewritten.slice(0,n.start)+'context.'+n.name+rewritten.slice(n.end);
}
const codecSource='// Native save codec: validation and parsing only. No storage, DOM or gameplay mutation.\nfunction merCreateSaveCodec(context){\n'+rewritten+'\nreturn {validSave,readSave};\n}\n';
const moduleAst=acorn.parse(codecSource,{ecmaVersion:'latest',ranges:true});
assert.deepEqual([...new Set(scope.analyze(moduleAst,{ecmaVersion:2022,sourceType:'script'}).globalScope.through.map(r=>r.identifier.name))].sort(),['Array','JSON','Math','Number','Object','undefined'],'Unexpected module dependency');
const context={SAVE_FIELDS:['gold','level','xp'],TOOLS:{axe:{},faux:{}},islands:[{}],WILD_BUSHES:[{},{}],MAGIC_GEAR:{ring:{relic:true},plain:{relic:false}}};
const old=vm.runInNewContext(native+'\n({validSave,readSave})',context),next=vm.runInNewContext(codecSource+'\nmerCreateSaveCodec(context)',{context});
const cases=[null,[],{}, {v:1},{v:2},{v:3},{v:2,gold:100,inv:[{id:'r:bois',n:2}]},{v:2,gold:Infinity},{v:2,gold:'100'},{v:2,boat:{x:1,y:2,a:0}},{v:2,boat:{x:1e8,y:2,a:0}},{v:2,inv:[{id:'x',n:-1}]},{v:2,toolWear:{axe:5}},{v:2,toolWear:{axe:999}},{v:2,uprootedBushes:[true,false]},{v:2,uprootedBushes:[true]},{v:2,relics:{found:['ring'],shoalDay:0}},{v:2,relics:{found:['plain'],shoalDay:0}},{v:2,store:{items:[{id:'r:bois',n:1}]}}];
for(let i=0;i<1000;i++){const keys=['gold','level','xp','garden','gardenTypes','gardenWater','homeOrders','homeReputation','fieldBenches','wildBerries','fog','rocks','chests','orbs','campLevel','toolWear','relics','store'];const vals=[null,undefined,-1,0,1,1e11,'bad',[],{},[0,1,2],true];cases.push({v:i%2+1,[keys[i%keys.length]]:vals[Math.floor(i/keys.length)%vals.length]});}
function outcome(fn,arg){try{return {value:JSON.stringify(fn(arg))};}catch(e){return {error:e.name};}}
for(const d of cases){assert.deepEqual(outcome(next.validSave,d),outcome(old.validSave,d));assert.deepEqual(outcome(next.readSave,JSON.stringify(d)),outcome(old.readSave,JSON.stringify(d)));}
for(const raw of ['','{broken','null','[]',undefined,'{"v":2,"gold":1e999}'])assert.deepEqual(outcome(next.readSave,raw),outcome(old.readSave,raw));
const adapter='let merSaveCodec;\n  function readSave(raw){\n    if(!merSaveCodec)merSaveCodec=merCreateSaveCodec({'+deps.map(k=>'get '+k+'(){return '+k+';}').join(',')+'});\n    return merSaveCodec.readSave(raw);\n  }';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[{id:'native-save-codec-extraction',before:native,after:codecSource+adapter},{id:'studio-version',before:'Studio graphique · 3.0.11 · 13 outils',after:'Studio graphique · 3.1.1 · 13 outils'},{id:'diagnostic-version',before:'version:"3.0.11",jeu:',after:'version:"3.1.1",jeu:'}]});
fs.mkdirSync('src/systems',{recursive:true});fs.writeFileSync('src/systems/save-codec.js',codecSource,{flag:'wx'});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify({...result.report,codecDifferentialCases:cases.length,dependencies:deps},null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log('Native codec differential cases:',cases.length,'; dependency check and compilation passed');
