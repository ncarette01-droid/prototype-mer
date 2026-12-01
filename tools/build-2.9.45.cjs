'use strict';
const fs=require('node:fs');
const {compile,decode}=require('./build-core.cjs');
const base='2.9.44',version='2.9.45';
const html=fs.readFileSync('Prototype-'+base+'.html','utf8');
const audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8'));
const source=decode(html).source;
const start=source.indexOf('function drawRigHero('),end=source.indexOf('function drawRigPose(',start);
if(start<0||end<=start)throw Error('Native rig boundaries not found');
const rig=source.slice(start,end);
const leg='        const dx=ankleX-knee,dy=ankleY-kneeY,n=Math.max(.01,Math.hypot(dx,dy));';
const arm='        const handed=sign>0?1:-1;\n        survivorPiece(c,sheet,"forearm",elbow[0],elbow[1]-.38,hand[0],hand[1]+.60,.101,handed);';
for(const a of [leg,arm])if(rig.split(a).length!==2)throw Error('Missing unique native joint anchor: '+a.slice(0,80));
const traced=rig.replace(leg,'        if(merMotionTrace){merMotionSegment(c,"thigh",hip,-12.76+lift,knee,kneeY);merMotionSegment(c,"shin",knee,kneeY,ankleX,ankleY);}\n'+leg).replace(arm,'        if(merMotionTrace){merMotionSegment(c,"upper arm",shoulder[0],shoulder[1],elbow[0],elbow[1]);merMotionSegment(c,"forearm",elbow[0],elbow[1],hand[0],hand[1]);}\n'+arm);
const anchor='    function openWorkshopHub(){';
const entry='      entry("Matériaux","Couleurs, textures et comparaison native",()=>openMaterialLab());';
const result=compile(html,{base,version,expectedHash:audit.sha256,patches:[
 {id:'native-rig-trace',before:rig,after:traced},
 {id:'motion-studio',before:'function openEquipmentStudio(){',after:fs.readFileSync('src/studio/motion-lab.js','utf8')+'\nwindow.openMotionLab=openMotionLab;\nfunction openEquipmentStudio(){'},
 {id:'workshop-entry',before:entry,after:entry+'\n      entry("Animations","Marche, ralenti et segments natifs",()=>window.openMotionLab());'},
 {id:'workshop-isolation',before:'#bestiaryStudio,#materialLab',after:'#bestiaryStudio,#materialLab,#motionLab'}
]});
result.report.nativeJointTraceSites=2;
const outputs=[['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']];
for(const [file] of outputs)if(fs.existsSync(file))throw Error('Refusing to overwrite '+file);
for(const [file,data] of outputs)fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
