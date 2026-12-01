'use strict';
const fs=require('node:fs'),{compile,decode}=require('./build-core.cjs');
const base='3.0.9',version='3.0.10',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const patches=[],add=(id,before,after)=>patches.push({id,before,after});
const anchor='  const canvas = document.getElementById("c");';
add('resolution-controller',anchor,anchor+'\n'+fs.readFileSync('src/graphics/adaptive-resolution.js','utf8'));
const start=source.indexOf('    let perfAcc = 0,'),stop=source.indexOf('    const MER_PERF =',start);
if(start<0||stop<start)throw Error('Missing adaptive state');
add('adaptive-state',source.slice(start,stop),'    const merResolutionController=merCreateResolutionController();\n    window.__merAdaptiveStats=()=>merResolutionController.stats();\n    document.addEventListener("visibilitychange",()=>merResolutionController.reset());\n');
const a=source.indexOf('    function adaptRes(rawDt) {'),b=source.indexOf('    // Discrète écume dynamique',a);
if(a<0||b<a)throw Error('Missing adaptive function');
add('active-resolution-policy',source.slice(a,b),`    function adaptRes(rawDt) {
      const active=!document.hidden&&!skipAdapt&&!paused&&!window.TITLE_ON&&tune.hidden;
      const next=merResolutionController.sample(rawDt,active,curDPR,MAXDPR);
      if(next!==curDPR){curDPR=next;resize();}
    }
`);
add('workshop-reset','if(window.__merWorkshopIsOpen?.()){window.__merPerf48.reset("atelier");last=now;requestAnimationFrame(loop);return;}','if(window.__merWorkshopIsOpen?.()){merResolutionController.reset();window.__merPerf48.reset("atelier");last=now;requestAnimationFrame(loop);return;}');
add('adaptive-diagnostics','spritesMonde:window.__merWorldSpriteStats?.()||null,comparateur:','spritesMonde:window.__merWorldSpriteStats?.()||null,adaptation:window.__merAdaptiveStats?.()||null,comparateur:');
add('studio-version','Studio graphique · 3.0.9 · 13 outils','Studio graphique · 3.0.10 · 13 outils');
add('diagnostic-version','version:"3.0.9",jeu:','version:"3.0.10",jeu:');
const result=compile(html,{base,version,expectedHash:audit.sha256,patches});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
