'use strict';
const fs=require('node:fs');
const {compile}=require('./build-core.cjs');
const base='2.9.47',version='2.9.48';
const html=fs.readFileSync('Prototype-'+base+'.html','utf8');
const audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8'));
const anchor='    function openWorkshopHub(){';
const entry='      entry("Inspecteur graphique","Objets, dimensions et transformations",()=>openGraphicInspector());';
const patches=[
 {id:'performance-module',before:anchor,after:fs.readFileSync('src/studio/performance-lab.js','utf8')+anchor},
 {id:'performance-menu',before:entry,after:entry+'\n      entry("Performances","FPS, temps CPU, résolution et mémoire estimée",()=>openPerformanceLab());'},
 {id:'performance-isolation',before:'#lightingLab,#graphicInspector',after:'#lightingLab,#graphicInspector,#performanceLab'},
 {id:'atlas-lru',before:'let hdBase=null,hdSheet=null;\nfunction survivorTextureHD(L){\n const base=survivorTextureRich(L); if(hdBase===base&&hdSheet)return hdSheet;',after:`let hdCache=null;
function survivorTextureHD(L){
 const cache=hdCache||(hdCache=window.__merBoundedCache(16*1024*1024,4));
 const key=JSON.stringify([null,L.skin,L.hair,L.band,L.band,L.baseShirt?null:L.shirt,L.basePants?null:L.pants,L.baseShoes?null:L.boots])+!!L.hat+L.hairStage+":1";
 const cached=cache.get(key);if(cached)return cached;
 const base=survivorTextureRich(L);`},
 {id:'atlas-cache-insertion',before:'ctx.putImageData(im,0,0);hdBase=base;hdSheet=out;return out;',after:`ctx.putImageData(im,0,0);return cache.put(key,out,out.width*out.height*4);`},
 {id:'atlas-diagnostic',before:'    function survivorPiece(c,sheet,name,x1,y1,x2,y2,breadth,mirror=1) {',after:`    window.__merAtlasStats=()=>hdCache?.stats()||{entries:0,estimatedBytes:0,hits:0,misses:0,evictions:0};
    if(new URLSearchParams(location.search).get("test")==="1")window.__merAtlasProbe=()=>{
      const L=rigLook(),A={...L,hair:"#594137"},B={...L,hair:"#804329"};
      const start=performance.now(),a=survivorTextureHD(A),b=survivorTextureHD(B),again=survivorTextureHD(A);
      return {sameCanvas:a===again,distinct:a!==b,elapsedMs:performance.now()-start,stats:window.__merAtlasStats()};
    };
    function survivorPiece(c,sheet,name,x1,y1,x2,y2,breadth,mirror=1) {`},
 {id:'skip-identical-canvas-reallocation',before:'    canvas.width = W * DPR;\n    canvas.height = H * DPR;',after:'    const pixelW=Math.max(1,Math.floor(W*DPR)),pixelH=Math.max(1,Math.floor(H*DPR));\n    if(canvas.width!==pixelW)canvas.width=pixelW;\n    if(canvas.height!==pixelH)canvas.height=pixelH;'},
 {id:'adaptive-recovery',before:'} else if (avg < 15 && curDPR < MAXDPR) {',after:'} else if (avg < 18.5 && curDPR < MAXDPR) {'},
 {id:'frame-profiler',before:'    let loopErrN = 0;\n    function loop(now) {',after:'    let loopErrN = 0, merPerfReportAt=0;\n    function loop(now) {'},
 {id:'workshop-profiler-mode',before:'if(window.__merWorkshopIsOpen?.()){last=now;requestAnimationFrame(loop);return;}',after:'if(window.__merWorkshopIsOpen?.()){window.__merPerf48.reset("atelier");last=now;requestAnimationFrame(loop);return;}'},
 {id:'frame-profiler-start',before:'      try {\n        runFrame(now);\n      } catch (e) {',after:`      const perfMode=document.hidden?"masqué":cov||paused||window.TITLE_ON||!tune.hidden?"menu":"jeu",perfStart=performance.now();
      let perfFailed=false;
      try {
        runFrame(now);
      } catch (e) {
        perfFailed=true;`},
 {id:'frame-profiler-end',before:'        requestAnimationFrame(loop);\n      }\n    }\n    function runFrame(now) {',after:`        requestAnimationFrame(loop);
      } finally {
        window.__merPerf48.record(now,performance.now()-perfStart,perfMode,perfFailed);
        if(perfMode==="jeu"&&now-merPerfReportAt>=1000){window.__merLastGameplayPerf=window.__merPerf48.snapshot();merPerfReportAt=now;}
      }
    }
    function runFrame(now) {`}
];
const result=compile(html,{base,version,expectedHash:audit.sha256,patches});
const outputs=[['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']];
for(const [file] of outputs)if(fs.existsSync(file))throw Error('Refusing to overwrite '+file);
for(const [file,data] of outputs)fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
