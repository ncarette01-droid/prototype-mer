'use strict';
// Preserve the native world geometry, including all invalid-contour fallback rules.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),acorn=require('acorn'),scope=require('eslint-scope'),{compile,decode}=require('./build-core.cjs');
const base='3.1.7',version='3.1.8',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const specs={radiusAt:{deps:[],builtins:['Array','Math','Number']},inIsland:{deps:['radiusAt'],builtins:['Math']},biomeAt:{deps:['HOME','BIOME_R'],builtins:['Math']},biomeF:{deps:['HOME','BIOME_R'],builtins:['Math']},dangerK:{deps:['HOME','FAR'],builtins:['Math']},distMult:{deps:['HOME','FAR'],builtins:['Math']}};
const names=Object.keys(specs),found=[];
function walk(n){if(!n||typeof n.type!=='string')return;if(n.type==='FunctionDeclaration'&&names.includes(n.id?.name))found.push(n);for(const v of Object.values(n)){if(Array.isArray(v)){for(const a of v)walk(a);}else if(v&&typeof v==='object')walk(v);}}
const parse=s=>acorn.parse(s,{ecmaVersion:'latest',ranges:true});
const free=s=>[...new Set(scope.analyze(parse('(function(){'+s+'})'),{ecmaVersion:2022,sourceType:'script'}).globalScope.through.map(r=>r.identifier.name))].sort();
walk(parse(source));assert.deepEqual(found.map(n=>n.id.name).sort(),[...names].sort(),'Native world boundary changed');
const patches=[],modules=[],native=[];
for(const n of found){
 const name=n.id.name,params=n.params.map(p=>p.name),{deps,builtins}=specs[name],newName='merWorld_'+name,body=source.slice(n.body.start,n.body.end),original=source.slice(n.start,n.end);
 assert.ok(params.every(x=>typeof x==='string'),'Only simple native parameters are supported');
 assert.deepEqual(free(original),[...builtins,...deps].sort(),'Native dependencies changed: '+name);
 const definition='function '+newName+'('+[...params,...deps].join(', ')+') '+body;
 assert.deepEqual(free(definition),builtins,'Unexpected dependency in '+newName);
 modules.push(definition);native.push(original);
 patches.push({id:'world-'+name,before:original,after:definition+'\nfunction '+name+'('+params.join(', ')+'){return '+newName+'('+[...params,...deps].join(', ')+');}'});
}
const moduleSource=modules.join('\n\n')+'\n';
let seed=112385,checks=0;const rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
const ctx={HOME:{x:120,y:-250},FAR:10000,BIOME_R:[800,1800,3000,5000,7500]};
const a=vm.runInNewContext(native.join('\n')+'\n({'+names.join(',')+'})',ctx);
const b=vm.runInNewContext(moduleSource+'\n({'+names.map(n=>'merWorld_'+n).join(',')+'})');
for(let i=0;i<1200;i++){
 const angle=[NaN,Infinity,-Math.PI,0,Math.PI,2*Math.PI,rand(30000)/1000-15][i%7],x=rand(20000)-10000,y=rand(20000)-10000;
 const is={x:rand(1000)-500,y:rand(1000)-500,r:[0,-4,NaN,Infinity,20+rand(400)][i%5],pts:i%6?Array.from({length:i%17},()=>[NaN,Infinity,0,25+rand(300)][rand(4)]):undefined};
 const compare=(name,...p)=>{const deps=specs[name].deps.map(k=>k==='radiusAt'?b.merWorld_radiusAt:ctx[k]);assert.equal(b['merWorld_'+name](...p,...deps),a[name](...p),name);checks++;};
 compare('radiusAt',i%11?is:null,angle);compare('inIsland',is,x,y,[undefined,0,.4,.9,1,1.2][i%6]);compare('biomeAt',x,y);compare('biomeF',x,y);compare('dangerK',x,y);compare('distMult',x,y);
 const r=ctx.BIOME_R[i%ctx.BIOME_R.length];compare('biomeAt',ctx.HOME.x+r+(i%3-1)*.0001,ctx.HOME.y);compare('biomeF',ctx.HOME.x+r+(i%3-1)*260,ctx.HOME.y);
}
patches.push({id:'studio-version',before:'Studio graphique · 3.1.7 · 13 outils',after:'Studio graphique · 3.1.8 · 13 outils'},{id:'diagnostic-version',before:'version:"3.1.7",jeu:',after:'version:"3.1.8",jeu:'});
const result=compile(html,{base,version,expectedHash:audit.sha256,patches});
fs.mkdirSync('src/systems',{recursive:true});fs.writeFileSync('src/systems/world-geometry.js',moduleSource,{flag:'wx'});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify({...result.report,worldDifferentialChecks:checks,dependencies:specs,nativeBodiesUnchanged:true},null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log('Native world geometry equivalence checks:',checks,'; dependency audit and compilation passed');
