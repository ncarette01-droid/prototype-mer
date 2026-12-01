'use strict';
const fs=require('node:fs');
const {compile}=require('./build-core.cjs');
const base='2.9.43',version='2.9.44';
const html=fs.readFileSync('Prototype-'+base+'.html','utf8');
const audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8'));
const moduleSource=fs.readFileSync('src/studio/material-lab.js','utf8');
const anchor='    function openWorkshopHub(){';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[
 {id:'material-renderer-and-panel',before:anchor,after:moduleSource+anchor},
 {id:'workshop-entry',before:'      entry("Diagnostic","Résolution, temps de rendu et état du moteur",()=>openWorkshopDiagnostics());',after:'      entry("Matériaux","Couleurs, textures et comparaison native",()=>openMaterialLab());\n      entry("Diagnostic","Résolution, temps de rendu et état du moteur",()=>openWorkshopDiagnostics());'},
 {id:'workshop-isolation',before:'#workshopDiagnostics,#bestiaryStudio',after:'#workshopDiagnostics,#bestiaryStudio,#materialLab'}
]});
for(const [file,data] of [
 ['Prototype-'+version+'.html',result.html],
 ['src/generated/engine-'+version+'.js',result.source],
 ['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']
]) if(fs.existsSync(file))throw Error('Refusing to overwrite '+file);
fs.writeFileSync('Prototype-'+version+'.html',result.html,{flag:'wx'});
fs.writeFileSync('src/generated/engine-'+version+'.js',result.source,{flag:'wx'});
fs.writeFileSync('audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n',{flag:'wx'});
console.log(result.report);
