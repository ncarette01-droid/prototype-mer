'use strict';
const fs=require('node:fs');
const {compile}=require('./build-core.cjs');
const base='2.9.46',version='2.9.47';
const html=fs.readFileSync('Prototype-'+base+'.html','utf8');
const audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8'));
const anchor='    function openWorkshopHub(){';
const entry='      entry("Éclairage","Ambiances, ombres et effets visuels",()=>openLightingLab());';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[
 {id:'inspector-module',before:anchor,after:fs.readFileSync('src/studio/graphic-inspector.js','utf8')+anchor},
 {id:'inspector-menu',before:entry,after:entry+'\n      entry("Inspecteur graphique","Objets, dimensions et transformations",()=>openGraphicInspector());'},
 {id:'inspector-isolation',before:'#motionLab,#lightingLab',after:'#motionLab,#lightingLab,#graphicInspector'}
]});
const outputs=[['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']];
for(const [file] of outputs)if(fs.existsSync(file))throw Error('Refusing to overwrite '+file);
for(const [file,data] of outputs)fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
