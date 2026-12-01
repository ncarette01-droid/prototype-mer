'use strict';
const fs=require('node:fs'),{compile,decode,replaceExact}=require('./build-core.cjs');
const base='3.0.1',version='3.0.2',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const a=source.indexOf('function openIslandComparison(){'),b=source.indexOf('    function openAssetLibrary(){',a);
if(a<0||b<a)throw Error('Missing native island comparator');
const original=source.slice(a,b);let comp=original;
const patch=(before,after)=>{comp=replaceExact(comp,before,after);};
patch('[["previous","Avant : 3.0.0"],["surface","Avant : 2.9.50"],["legacy","Avant : 2.9.39"]]','[["previous","Avant : 3.0.1"],["relief","Avant : 3.0.0"],["surface","Avant : 2.9.50"],["legacy","Avant : 2.9.39"]]');
patch('["Avant · 3.0.0","Après · 3.0.1"]','["Avant · 3.0.1","Après · 3.0.2"]');
patch('controls.append(baseline);','controls.append(baseline);\n      const portState=document.createElement("select");portState.setAttribute("aria-label","État du port");for(const [id,name] of [["actual","Port : état actuel"],["0","Port : endommagé"],["1","Port : en réparation"],["2","Port : réparé"]]){const o=document.createElement("option");o.value=id;o.textContent=name;portState.append(o);}controls.append(portState);');
patch('oldHome=merHomeReliefBefore,rand=Math.random;','oldHome=merHomeReliefBefore,oldPort=merPortBefore,oldStage=merPortPreviewStage,rand=Math.random;');
patch('merSurfaceBefore=legacy&&baseline.value!=="previous";merHomeReliefBefore=legacy;BUILD_IS=is;','merSurfaceBefore=legacy&&["surface","legacy"].includes(baseline.value);merHomeReliefBefore=legacy&&baseline.value!=="previous";merPortBefore=legacy;merPortPreviewStage=is.home&&portState.value!=="actual"?Number(portState.value):null;BUILD_IS=is;');
patch('merHomeReliefBefore=oldHome;}','merHomeReliefBefore=oldHome;merPortBefore=oldPort;merPortPreviewStage=oldStage;}');
patch('baseline.value==="legacy"?"Avant · 2.9.39":baseline.value==="surface"?"Avant · 2.9.50":"Avant · 3.0.0";schedule();','baseline.value==="legacy"?"Avant · 2.9.39":baseline.value==="surface"?"Avant · 2.9.50":baseline.value==="relief"?"Avant · 3.0.0":"Avant · 3.0.1";schedule();');
patch('function setZoom(z){','portState.onchange=()=>{schedule();};\n      function setZoom(z){');
patch('g.fillText(baseline.value==="legacy"?"Avant · 2.9.39":baseline.value==="surface"?"Avant · 2.9.50":"Avant · 3.0.0",35,65);g.fillText("Après · 3.0.1",1955,65);','g.fillText(baseline.value==="legacy"?"Avant · 2.9.39":baseline.value==="surface"?"Avant · 2.9.50":baseline.value==="relief"?"Avant · 3.0.0":"Avant · 3.0.1",35,65);g.fillText("Après · 3.0.2",1955,65);');

 // Render each side independently, using one identical offscreen raster surface.
 // This keeps the original game renderer and avoids per-canvas backend differences.
 patch('function draw(original,legacy,cv,res){','const comparisonSurface=document.createElement("canvas");\n      comparisonSurface.getContext("2d",{willReadFrequently:true});\n      function draw(original,legacy,cv,res){\n        const output=cv;cv=comparisonSurface;');
 patch('if(!legacy)lastLandmark=is.previewLandmark||null;','output.width=output.height=res;output.getContext("2d",{willReadFrequently:true}).putImageData(g.getImageData(0,0,res,res),0,0);\n          if(!legacy)lastLandmark=is.previewLandmark||null;');
 // Use exactly the same flags for both passes when the port cannot exist.
 patch('merPortBefore=legacy;merPortPreviewStage=','merPortBefore=legacy&&!!is.home;merPortPreviewStage=');
const dockStart='        if(originDockBroken()){\n          const stage=partie.origin.dockStage;';
const dockEnd='        // Ancienne cabane retirée (elle restait visible en transparence sous le sol du village).';
const anchor='let islandPreviewLegacy=false;';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[
 {id:'port-module',before:anchor,after:anchor+'\n'+fs.readFileSync('src/graphics/home-port-a2.js','utf8')},
 {id:'port-repair-aware-underlay',before:dockStart,after:'        const broken=merPortPreviewStage===null?originDockBroken():merPortPreviewStage<2;\n        const stage=merPortPreviewStage===null?(partie.origin?.dockStage||0):merPortPreviewStage;\n        paintHomePortWater(c,is,cx,cy,x0,x1,broken,stage);\n        if(broken){'},
 {id:'port-detail-overlay',before:dockEnd,after:'        paintHomePortDetails(c,is,cx,cy,x0,x1,broken,stage);\n'+dockEnd},
 {id:'port-comparison',before:original,after:comp},
 {id:'studio-version',before:'Studio graphique · 3.0.1 · 10 outils',after:'Studio graphique · 3.0.2 · 10 outils'},
 {id:'diagnostic-version',before:'version:"3.0.1",jeu:',after:'version:"3.0.2",jeu:'}
]});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
