'use strict';
const fs=require('node:fs');
const {compile,decode}=require('./build-core.cjs');
const base='2.9.44',version='2.9.45';
const html=fs.readFileSync('Prototype-'+base+'.html','utf8');
const audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8'));
const source=decode(html).source;
const start=source.indexOf('function drawRigHero('),end=source.indexOf('function drawRigPose(',start);
if(start<0||end<=start)throw Error('Native rig boundaries not found');
const rig=source.slice(start,end),calls=[...rig.matchAll(/\bsurvivorPiece\(/g)].length;
if(calls<2)throw Error('Missing native atlas segments');
const anchor='    function openWorkshopHub(){';
const entry='      entry("Matériaux","Couleurs, textures et comparaison native",()=>openMaterialLab());';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[
 {id:'native-rig-trace',before:rig,after:rig.replace(/\bsurvivorPiece\(/g,'(merMotionTrace?merMotionPiece:survivorPiece)(')},
 {id:'motion-studio',before:anchor,after:fs.readFileSync('src/studio/motion-lab.js','utf8')+anchor},
 {id:'workshop-entry',before:entry,after:entry+'\n      entry("Animations","Marche, ralenti et segments natifs",()=>openMotionLab());'},
 {id:'workshop-isolation',before:'#bestiaryStudio,#materialLab',after:'#bestiaryStudio,#materialLab,#motionLab'}
]});
result.report.nativeAtlasCallSites=calls;
const outputs=[['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']];
for(const [file] of outputs)if(fs.existsSync(file))throw Error('Refusing to overwrite '+file);
for(const [file,data] of outputs)fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
