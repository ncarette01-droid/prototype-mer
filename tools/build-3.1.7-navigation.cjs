'use strict';
// Preserve native navigation calculations and original lexical call sites.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),acorn=require('acorn'),scope=require('eslint-scope'),{compile,decode}=require('./build-core.cjs');
const base='3.1.6',version='3.1.7',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const specs={angDiff:[],wreckCurrentAt:['wreckSchool','WRECK_STREAM'],sea202WeatherFactor:['boat','weatherState','weatherShelter','HULL_HANDLING','boatParts'],wxWindStrength:['weatherState'],wxShelterFactor:['DOCK','weatherState','islands','radiusAt'],wxWindName:['weatherState']};
const names=Object.keys(specs),found=[];
function walk(n){if(!n||typeof n.type!=='string')return;if(n.type==='FunctionDeclaration'&&names.includes(n.id?.name))found.push(n);for(const v of Object.values(n)){if(Array.isArray(v)){for(const a of v)walk(a);}else if(v&&typeof v==='object')walk(v);}}
const parse=s=>acorn.parse(s,{ecmaVersion:'latest',ranges:true});
walk(parse(source));assert.deepEqual(found.map(n=>n.id.name).sort(),[...names].sort(),'Native navigation boundary changed');
const patches=[],modules=[],native=[];
for(const n of found){
 const name=n.id.name,params=n.params.map(p=>p.name),deps=specs[name],builtins=name==='wxWindStrength'?[]:['Math'],newName='merNav_'+name,body=source.slice(n.body.start,n.body.end),original=source.slice(n.start,n.end);
 assert.ok(params.every(x=>typeof x==='string'),'Only simple native parameters are supported');
 const refs=scope.analyze(parse('(function(){'+original+'})'),{ecmaVersion:2022,sourceType:'script'}).globalScope.through;
 assert.deepEqual([...new Set(refs.map(r=>r.identifier.name))].sort(),[...builtins,...deps].sort(),'Native dependencies changed: '+name);
 const definition='function '+newName+'('+[...params,...deps].join(', ')+') '+body;
 const nextRefs=scope.analyze(parse('(function(){'+definition+'})'),{ecmaVersion:2022,sourceType:'script'}).globalScope.through;
 assert.deepEqual([...new Set(nextRefs.map(r=>r.identifier.name))].sort(),builtins);
 modules.push(definition);native.push(original);
 patches.push({id:'navigation-'+name,before:original,after:definition+'\nfunction '+name+'('+params.join(', ')+'){return '+newName+'('+[...params,...deps].join(', ')+');}'});
}
const moduleSource=modules.join('\n\n')+'\n';
let seed=17327,checks=0;const rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
const ctx={radiusAt:(is,a)=>is.r*(1+0.12*Math.cos(a*3))};
const a=vm.runInNewContext(native.join('\n')+'\n({'+names.join(',')+'})',ctx);
const b=vm.runInNewContext(moduleSource+'\n({'+names.map(n=>'merNav_'+n).join(',')+'})');
for(let i=0;i<1000;i++){
 const angle=rand(10000)/100-50,other=rand(10000)/100-50,x=rand(2000)-1000,y=rand(2000)-1000,windA=rand(10000)/100-50;
 Object.assign(ctx,{boat:{a:angle},weatherState:{cur:['clear','rain','storm','orage','fog'][i%5],k:(i%11)/10,windA},weatherShelter:rand(100)/100,HULL_HANDLING:[{wind:.6},{wind:1},{wind:1.2}],boatParts:{coque:i%3+1},DOCK:{x:0,y:0},islands:Array.from({length:i%7},()=>({x:rand(2000)-1000,y:rand(2000)-1000,r:30+rand(200)})),wreckSchool:i%3?{x:rand(200)-100,y:rand(200)-100,ux:Math.cos(windA),uy:Math.sin(windA)}:null,WRECK_STREAM:220});
 const compare=(name,...p)=>{assert.equal(b['merNav_'+name](...p,...specs[name].map(k=>ctx[k])),a[name](...p),name);checks++;};
 compare('angDiff',angle,other);compare('wreckCurrentAt',x,y);compare('sea202WeatherFactor');compare('wxWindStrength');compare('wxShelterFactor',x,y);compare('wxWindName');
}
patches.push({id:'studio-version',before:'Studio graphique · 3.1.6 · 13 outils',after:'Studio graphique · 3.1.7 · 13 outils'},{id:'diagnostic-version',before:'version:"3.1.6",jeu:',after:'version:"3.1.7",jeu:'});
const result=compile(html,{base,version,expectedHash:audit.sha256,patches});
fs.mkdirSync('src/systems',{recursive:true});fs.writeFileSync('src/systems/navigation-rules.js',moduleSource,{flag:'wx'});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify({...result.report,navigationDifferentialChecks:checks,dependencies:specs,nativeBodiesUnchanged:true},null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log('Native navigation equivalence checks:',checks,'; dependency audit and compilation passed');
