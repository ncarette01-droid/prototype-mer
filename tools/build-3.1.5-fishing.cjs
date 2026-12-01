'use strict';
// Preserve all native species selection, weights, rare-tier odds and random draw order.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),acorn=require('acorn'),scope=require('eslint-scope'),{compile,decode}=require('./build-core.cjs');
const base='3.1.4',version='3.1.5',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const start='    function spW(i) {',end='    function fishPos(animated = true) {';
assert.equal(source.split(start).length,2);assert.equal(source.split(end).length,2);
const native=source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const names=['spW','spW0','fishingPool','fishingOdds','pickSpecies'],deps=['SPECIES','RARITY','isNight','fear','auroreIci','isWet','weatherState'];
let moduleSource='function merCreateFishingSelection(context){\n'+native+'\nreturn {'+names.join(',')+'};\n}\n';
const parse=s=>acorn.parse(s,{ecmaVersion:'latest',ranges:true});
const ast=parse(moduleSource);assert.deepEqual(ast.body[0].body.body.filter(n=>n.type==='FunctionDeclaration').map(n=>n.id.name),names);
const refs=s=>scope.analyze(parse(s),{ecmaVersion:2022,sourceType:'script'}).globalScope.through;
const dependencies=rs=>[...new Set(rs.map(r=>r.identifier.name))].sort();
assert.deepEqual(dependencies(refs(moduleSource)),['Math','Number',...deps].sort(),'Native fishing dependencies changed');
for(const r of refs(moduleSource).filter(r=>deps.includes(r.identifier.name)).sort((a,b)=>b.identifier.start-a.identifier.start)){const n=r.identifier;moduleSource=moduleSource.slice(0,n.start)+'context.'+n.name+moduleSource.slice(n.end);}
assert.deepEqual(dependencies(refs(moduleSource)),['Math','Number'],'Unexpected module dependency');
const copy=x=>JSON.parse(JSON.stringify(x));
function rng(seed){let calls=0;const math=Object.create(Math);math.random=()=>{calls++;return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;};return {math,calls:()=>calls};}
const fishData=Array.from({length:60},(_,i)=>({rar:i%5,b:Math.floor(i/5)%4,zone:['H','L','P','*'][Math.floor(i/3)%4],moon:i%17===0,nightOnly:i%11===0,night:i%3===0,glow:i%7===0,anyB:i%13===0,bs:i%8===0?[1,2]:undefined,wxs:i%9===0?'orage':i%7===0?'rain':undefined}));
function fixture(i){const c={SPECIES:fishData,RARITY:[{w:60},{w:25},{w:10},{w:4},{w:1}],fear:{v:(i%11)/10},night:i%2===0,aurora:i%3===0,wet:i%4!==0,weatherState:{cur:i%5===0?'orage':'rain',k:(i%10)/9}};c.isNight=()=>c.night;c.auroreIci=()=>c.aurora;c.isWet=()=>c.wet;return c;}
let checks=0;
for(let i=0;i<500;i++){
 const aRng=rng(12345+i*17),bRng=rng(12345+i*17);
 const oldFactory=vm.runInNewContext('(function(context){const {'+deps.join(',')+'}=context;'+native+'return {'+names.join(',')+'};})',{Math:aRng.math});
 const newFactory=vm.runInNewContext(moduleSource+'\nmerCreateFishingSelection',{Math:bRng.math});
 const a=oldFactory(fixture(i)),b=newFactory(fixture(i));
 const zone=['H','L','P'][i%3],biome=i%4,featured=i%5?null:i%60,luck=[.5,1,1.3,2,3,NaN,Infinity][i%7],opts={school:i%2===0,featured,luck,regular:i%6===0};
 function compare(name,...p){assert.deepEqual(copy({v:a[name](...p)}),copy({v:b[name](...p)}),name);assert.equal(aRng.calls(),bRng.calls(),'Random draw order changed');checks++;}
 compare('spW',i%60);compare('spW0',i%60);compare('fishingPool',zone,biome,featured);compare('fishingOdds',a.fishingPool(zone,biome,featured),opts.school,luck);
 for(let j=0;j<20;j++)compare('pickSpecies',zone,biome,opts);
}
const adapter='    var merFishingSelection;\n    function merGetFishingSelection(){return merFishingSelection||(merFishingSelection=merCreateFishingSelection({'+deps.map(k=>'get '+k+'(){return '+k+';}').join(',')+'}));}\n'+names.map(n=>'    function '+n+'(...args){return merGetFishingSelection().'+n+'(...args); }\n').join('')+'\n';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[{id:'native-fishing-selection-module',before:native,after:moduleSource+adapter},{id:'studio-version',before:'Studio graphique · 3.1.4 · 13 outils',after:'Studio graphique · 3.1.5 · 13 outils'},{id:'diagnostic-version',before:'version:"3.1.4",jeu:',after:'version:"3.1.5",jeu:'}]});
fs.mkdirSync('src/systems',{recursive:true});fs.writeFileSync('src/systems/fishing-selection.js',moduleSource,{flag:'wx'});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify({...result.report,fishingDifferentialChecks:checks,dependencies:deps,functions:names},null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log('Native fishing selection equivalence checks:',checks,'; dependency audit and compilation passed');
