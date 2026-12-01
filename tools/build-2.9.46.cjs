'use strict';
const fs=require('node:fs');
const {compile}=require('./build-core.cjs');
const base='2.9.45',version='2.9.46';
const html=fs.readFileSync('Prototype-'+base+'.html','utf8');
const audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8'));
const anchor='    function openWorkshopHub(){';
const entry='      entry("Animations","Marche, ralenti et segments natifs",()=>window.openMotionLab());';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[
 {id:'lighting-module',before:anchor,after:fs.readFileSync('src/studio/lighting-lab.js','utf8')+anchor},
 {id:'workshop-entry',before:entry,after:entry+'\n      entry("Éclairage","Ambiances, ombres et effets visuels",()=>openLightingLab());'},
 {id:'workshop-isolation',before:'#materialLab,#motionLab',after:'#materialLab,#motionLab,#lightingLab'},
 {id:'scrollable-workshop-menu',before:'display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto;font:16px system-ui',after:'display:flex;align-items:flex-start;justify-content:center;padding:20px;overflow:auto;box-sizing:border-box;font:16px system-ui'}
]});
const outputs=[['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']];
for(const [file] of outputs)if(fs.existsSync(file))throw Error('Refusing to overwrite '+file);
for(const [file,data] of outputs)fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
