'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),acorn=require('acorn'),scope=require('eslint-scope'),{compile,decode}=require('./build-core.cjs');
const base='3.1.5',version='3.1.6',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source,moduleSource=fs.readFileSync('src/systems/combat-rules.js','utf8');
const specs={impactElement:['merImpactElement','gameTime'],elementalMobility:['merElementalMobility','gameTime'],burnDamage:['merBurnDamage','gameTime'],navalOpen:['merNavalOpen'],navalDamageFactor:['merNavalDamageFactor','REEF_CRAB','angDiff']};
const names=Object.keys(specs),found=[];
function walk(n,owner){if(!n||typeof n.type!=='string')return;if(n.type==='FunctionDeclaration'&&names.includes(n.id?.name))found.push({node:n,owner});const inner=/Function(Declaration|Expression)$/.test(n.type)||n.type==='ArrowFunctionExpression'?n:owner;for(const v of Object.values(n)){if(Array.isArray(v)){for(const a of v)walk(a,inner);}else if(v&&typeof v==='object')walk(v,inner);}}
const parse=s=>acorn.parse(s,{ecmaVersion:'latest',ranges:true});
walk(parse(source),null);found.sort((a,b)=>a.node.start-b.node.start);
assert.deepEqual(found.map(f=>f.node.id.name).sort(),names.sort(),'Unexpected native combat declarations');
// Elemental and naval functions have different lexical owners; insert the pure module into each original owner separately.
const owners=new Set();
const moduleAst=parse(moduleSource);assert.deepEqual(moduleAst.body.map(n=>n.id.name).sort(),Object.values(specs).map(s=>s[0]).sort());
const refs=scope.analyze(moduleAst,{ecmaVersion:2022,sourceType:'script'}).globalScope.through;
assert.deepEqual([...new Set(refs.map(r=>r.identifier.name))].sort(),['Math'],'Unexpected module free dependency');
const patches=[];
for(const [i,f] of found.entries()){
 const n=f.node,name=n.id.name,[newName,...deps]=specs[name],m=moduleAst.body.find(x=>x.id.name===newName);
 const params=n.params.map(p=>p.name);
 assert.deepEqual(m.params.map(p=>p.name),[...params,...deps]);
 assert.equal(moduleSource.slice(m.body.start,m.body.end),source.slice(n.body.start,n.body.end),'Native body changed: '+name);
 patches.push({id:'combat-rule-'+name,before:source.slice(n.start,n.end),after:(!owners.has(f.owner)?(owners.add(f.owner),moduleSource+'\n'):'')+'function '+name+'('+params.join(', ')+'){return '+newName+'('+[...params,...deps].join(', ')+');}'});
}
const native=found.map(f=>source.slice(f.node.start,f.node.end)).join('\n');
const oldCtx={gameTime:0,REEF_CRAB:17,angDiff:(a,b)=>((a-b+Math.PI*3)%(Math.PI*2))-Math.PI};
const old=vm.runInNewContext(native+'\n({'+names.join(',')+'})',oldCtx),next=vm.runInNewContext(moduleSource+'\n({'+Object.values(specs).map(s=>s[0]).join(',')+'})');
let seed=182756,checks=0;
const rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
const elements=['fire','ice','bind','storm','physical',null],states=['open','warn','closed',undefined];
for(let i=0;i<800;i++){
 const time=rand(500)/10,initial={};for(const k of ['burnUntil','chillUntil','boundUntil','sparkUntil'])if(rand(2))initial[k]=time+(rand(80)-40)/10;
 if(rand(2))initial.burnRate=rand(40)/10;
 const a={...initial},b={...initial};oldCtx.gameTime=time;
 const compare=(name,...args)=>{const [key,...deps]=specs[name];const aa=args.map(x=>x===a?a:x),bb=args.map(x=>x===a?b:x);assert.equal(old[name](...aa),next[key](...bb,...deps.map(k=>oldCtx[k])),name);assert.deepEqual(b,a,name+' state');checks++;};
 for(let j=0;j<3;j++){const el=elements[rand(elements.length)],damage=rand(500)/10,small=rand(2)===0;compare('impactElement',a,el,damage,small);compare('elementalMobility',a);compare('burnDamage',a,rand(10)/10);oldCtx.gameTime+=rand(35)/10;}
 const s={type:i%2?17:5,segs:[{x:rand(20),y:rand(20)}],h:(rand(600)-300)/100};
 if(i%4)s.naval={phase:states[i%4],a:(rand(600)-300)/100};
 compare('navalOpen',s);compare('navalDamageFactor',s,rand(40),rand(40));
}
patches.push({id:'studio-version',before:'Studio graphique · 3.1.5 · 13 outils',after:'Studio graphique · 3.1.6 · 13 outils'},{id:'diagnostic-version',before:'version:"3.1.5",jeu:',after:'version:"3.1.6",jeu:'});
const result=compile(html,{base,version,expectedHash:audit.sha256,patches});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify({...result.report,combatDifferentialChecks:checks,functions:names,nativeBodiesUnchanged:true},null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log('Native combat rules equivalence checks:',checks,'; exact native bodies and compilation passed');
