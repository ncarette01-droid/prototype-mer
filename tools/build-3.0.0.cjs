'use strict';
const fs=require('node:fs'),{compile,decode,replaceExact}=require('./build-core.cjs');
const base='2.9.50',version='3.0.0',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
function section(start,end){const a=source.indexOf(start),b=source.indexOf(end,a+start.length);if(a<0||b<a)throw Error('Missing section '+start);return source.slice(a,b);}
const patches=[],add=(id,before,after)=>patches.push({id,before,after});
const anchor='let islandPreviewLegacy=false;';
add('surface-module',anchor,anchor+'\n'+fs.readFileSync('src/graphics/biome-surfaces.js','utf8'));
const biome=section('function* decorateBiome(','    function startIslandBuild(');
let next=biome;
for(const [id,anchor,extent] of [
 ['mangrove','blob(c, is, cx, cy, 0.92, [6, is.x, 6]);\n        c.fill();',.88],
 ['glacial','blob(c, is, cx, cy, 0.5, [4, is.y, 6]);\n        c.fill();',.89],
 ['reef','blob(c, is, cx, cy, 0.42, [4, is.y, 5]);\n        c.fill();',.9],
 ['storm','blob(c, is, cx, cy, 0.9, [5, is.x, 6]);\n        c.fill();',.86],
 ['mist','blob(c, is, cx, cy, 0.9, [5, is.x, 5]);\n        c.fill();\n        c.fillStyle = "rgba(110,130,105,.45)";\n        blob(c, is, cx, cy, 0.5, [4, is.y, 6]);\n        c.fill();',.87],
 ['abyss','blob(c, is, cx, cy, 0.92, [6, is.x, 5]);\n        c.fill();',.89],
 ['volcanic','blob(c, is, cx, cy, 0.95, [5, is.x, 5]);\n        c.fill();',.9]
]){
  // Each anchor is searched only inside its specific biome branch.
  const indexes={mangrove:1,glacial:2,reef:4,storm:5,mist:6,abyss:7};
  const marker=id==='volcanic'?'// Volcanique : roche noire':'if (is.b === '+indexes[id]+')';
  const i=next.indexOf(marker);if(i<0)throw Error('Missing '+id);
  const a=next.indexOf(anchor,i);if(a<0)throw Error('Missing surface '+id);
  const e=next.indexOf('} else if (is.b ===',i+marker.length);
  if(e>=0&&a>=e)throw Error('Surface crossed biome '+id);
  next=next.slice(0,a)+anchor+'\n        paintBiomeSurface(c,is,cx,cy,'+extent+');'+next.slice(a+anchor.length);
}
add('seven-biome-surfaces',biome,next);
add('cursed-surface','      // herbe morte\n','      paintBiomeSurface(c,is,cx,cy,.76);\n      // herbe morte\n');
add('tropical-rock-surface','blob(c, is, cx, cy, 0.55, [5, is.y, 8]);\n        c.fill();','blob(c, is, cx, cy, 0.55, [5, is.y, 8]);\n        c.fill();\n        paintBiomeSurface(c,is,cx,cy,.79);');
add('tropical-green-surface','        groundDetails(c, is, cx, cy, r2, kind, kind === "epave" ? 0.62 : 0.78);','        paintBiomeSurface(c,is,cx,cy,kind === "epave" ? .58 : .74);\n        groundDetails(c, is, cx, cy, r2, kind, kind === "epave" ? 0.62 : 0.78);');
const comp=section('function openIslandComparison(){','    function openAssetLibrary(){');
let v=comp;
v=replaceExact(v,'controls.append(zone);','controls.append(zone);\n      const baseline=document.createElement("select");baseline.setAttribute("aria-label","Version de référence");for(const [id,name] of [["previous","Avant : 2.9.50"],["legacy","Avant : 2.9.39"]]){const o=document.createElement("option");o.value=id;o.textContent=name;baseline.append(o);}controls.append(baseline);');
v=replaceExact(v,'["Avant · 2.9.39","Après · 2.9.41"]','["Avant · 2.9.50","Après · 3.0.0"]');
v=replaceExact(v,'const previous=BUILD_IS,old=islandPreviewLegacy,rand=Math.random;','const previous=BUILD_IS,old=islandPreviewLegacy,oldSurface=merSurfaceBefore,rand=Math.random;');
v=replaceExact(v,'islandPreviewLegacy=legacy;BUILD_IS=is;','islandPreviewLegacy=legacy&&baseline.value==="legacy";merSurfaceBefore=legacy;BUILD_IS=is;');
v=replaceExact(v,'if(!legacy)lastLandmark=is.previewLandmark||null;','if(!legacy)lastLandmark=is.previewLandmark||null;\n          return JSON.stringify([is.props,is.crowns,is.coastRocks,is.crys,is.fums,is.crater,is.previewLandmark]);');
v=replaceExact(v,'BUILD_IS=previous;islandPreviewLegacy=old;}','BUILD_IS=previous;islandPreviewLegacy=old;merSurfaceBefore=oldSurface;}');
v=replaceExact(v,'draw(is,true,canvases[0],res);draw(is,false,canvases[1],res);','const geometryBefore=draw(is,true,canvases[0],res),geometryAfter=draw(is,false,canvases[1],res);window.__merBiomeComparison={biome:is.b,geometryUnchanged:geometryBefore===geometryAfter,baseline:baseline.value};');
v=replaceExact(v,'function setZoom(z){','baseline.onchange=()=>{canvases[0].parentElement.querySelector("h3").textContent=baseline.value==="legacy"?"Avant · 2.9.39":"Avant · 2.9.50";schedule();};\n      function setZoom(z){');
v=replaceExact(v,'g.fillText("Avant · 2.9.39",35,65);g.fillText("Après · 2.9.41",1955,65);','g.fillText(baseline.value==="legacy"?"Avant · 2.9.39":"Avant · 2.9.50",35,65);g.fillText("Après · 3.0.0",1955,65);');
add('native-before-after-comparison',comp,v);
add('workshop-version','Studio graphique · 2.9.50 · 10 outils','Studio graphique · 3.0.0 · 10 outils');
add('performance-version','version:"2.9.50",jeu:','version:"3.0.0",jeu:');
const result=compile(html,{base,version,expectedHash:audit.sha256,patches});
const outputs=[['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']];
for(const [file] of outputs)if(fs.existsSync(file))throw Error('Refusing to overwrite '+file);
for(const [file,data] of outputs)fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
