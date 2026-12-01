'use strict';
const fs=require('node:fs'),{compile,decode,replaceExact}=require('./build-core.cjs');
const base='3.0.0',version='3.0.1',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const a=source.indexOf('function openIslandComparison(){'),b=source.indexOf('    function openAssetLibrary(){',a);
if(a<0||b<a)throw Error('Missing native island comparator');
const original=source.slice(a,b);let comp=original;
const patch=(before,after)=>{comp=replaceExact(comp,before,after);};
patch('[["previous","Avant : 2.9.50"],["legacy","Avant : 2.9.39"]]','[["previous","Avant : 3.0.0"],["surface","Avant : 2.9.50"],["legacy","Avant : 2.9.39"]]');
patch('["Avant · 2.9.50","Après · 3.0.0"]','["Avant · 3.0.0","Après · 3.0.1"]');
patch('oldSurface=merSurfaceBefore,rand=Math.random;','oldSurface=merSurfaceBefore,oldHome=merHomeReliefBefore,rand=Math.random;');
patch('merSurfaceBefore=legacy;BUILD_IS=is;','merSurfaceBefore=legacy&&baseline.value!=="previous";merHomeReliefBefore=legacy;BUILD_IS=is;');
patch('merSurfaceBefore=oldSurface;}','merSurfaceBefore=oldSurface;merHomeReliefBefore=oldHome;}');
patch('baseline.value==="legacy"?"Avant · 2.9.39":"Avant · 2.9.50";schedule();','baseline.value==="legacy"?"Avant · 2.9.39":baseline.value==="surface"?"Avant · 2.9.50":"Avant · 3.0.0";schedule();');
patch('g.fillText(baseline.value==="legacy"?"Avant · 2.9.39":"Avant · 2.9.50",35,65);g.fillText("Après · 3.0.0",1955,65);','g.fillText(baseline.value==="legacy"?"Avant · 2.9.39":baseline.value==="surface"?"Avant · 2.9.50":"Avant · 3.0.0",35,65);g.fillText("Après · 3.0.1",1955,65);');
const anchor='let islandPreviewLegacy=false;';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[
 {id:'home-relief-module',before:anchor,after:anchor+'\n'+fs.readFileSync('src/graphics/home-relief-a1.js','utf8')},
 {id:'coastal-relief',before:'      paintBeachMicroRelief(c,is,cx,cy,kind);',after:'      paintHomeCoastalVolume(c,is,cx,cy);\n      paintBeachMicroRelief(c,is,cx,cy,kind);'},
 {id:'terrain-relief',before:'        groundDetails(c, is, cx, cy, r2, kind, kind === "epave" ? 0.62 : 0.78);',after:'        paintHomeTerrainVolume(c,is,cx,cy);\n        groundDetails(c, is, cx, cy, r2, kind, kind === "epave" ? 0.62 : 0.78);'},
 {id:'current-baseline',before:original,after:comp},
 {id:'studio-version',before:'Studio graphique · 3.0.0 · 10 outils',after:'Studio graphique · 3.0.1 · 10 outils'},
 {id:'diagnostic-version',before:'version:"3.0.0",jeu:',after:'version:"3.0.1",jeu:'}
]});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
