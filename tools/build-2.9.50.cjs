'use strict';
const fs=require('node:fs'),{compile,decode}=require('./build-core.cjs');
const base='2.9.49',version='2.9.50',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
function section(start,end){const a=source.indexOf(start),b=source.indexOf(end,a+start.length);if(a<0||b<a)throw Error('Missing section '+start);return source.slice(a,b);}
function arrayIn(fn){const start=source.indexOf(fn);if(start<0)throw Error(fn);const a=source.indexOf('      const assets=[',start),b=source.indexOf('      ];',a);if(a<0||b<a||a-start>5000)throw Error('Missing asset array '+fn);return source.slice(a,b+8);}
const hub=section('    function openWorkshopHub(){','    window.openWorkshopHub=');
const oldGuard=source.match(/    window\.__merWorkshopIsOpen=function\(\)\{return !!document\.querySelector\("[^"]+"\);\};/);
if(!oldGuard)throw Error('Missing old workshop guard');
const library=arrayIn('    function openAssetLibrary(){'),inspector=arrayIn('    function openGraphicInspector(){');
const patches=[
 {id:'registry-and-menu',before:hub,after:fs.readFileSync('src/studio/workshop-core.js','utf8')},
 {id:'remove-duplicate-workshop-guard',before:oldGuard[0],after:''},
 {id:'shared-library-assets',before:library,after:'      const assets=merStudioAssets.map(([id,name,draw])=>[name,draw]);'},
 {id:'shared-inspector-assets',before:inspector,after:'      const assets=merStudioAssets;'},
 {id:'unified-material-wood',before:'wood:["Caisse",(g,r)=>crate(g,0,0,1,.2)]',after:'wood:["Caisse",(g,r)=>merStudioDraw("crate",g,r)]'},
 {id:'unified-material-stone',before:'stone:["Roche",(g,r)=>boulder(g,0,0,1,r)]',after:'stone:["Roche",(g,r)=>merStudioDraw("rock",g,r)]'},
 {id:'unified-material-water',before:'water:["Bassin",(g,r)=>pool(g,0,0,1)]',after:'water:["Bassin",(g,r)=>merStudioDraw("pool",g,r)]'},
 {id:'unified-material-foliage',before:'foliage:["Fougère",(g,r)=>fern(g,0,0,1,r)]',after:'foliage:["Fougère",(g,r)=>merStudioDraw("fern",g,r)]'},
 {id:'performance-version',before:'version:"2.9.49",jeu:',after:'version:"2.9.50",jeu:'}
];
const result=compile(html,{base,version,expectedHash:audit.sha256,patches});
const outputs=[['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']];
for(const [file] of outputs)if(fs.existsSync(file))throw Error('Refusing to overwrite '+file);
for(const [file,data] of outputs)fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
