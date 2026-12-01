'use strict';
const fs=require('node:fs'),{compile,decode,replaceExact}=require('./build-core.cjs');
const base='3.0.2',version='3.0.3',html=fs.readFileSync('Prototype-'+base+'.html','utf8'),audit=JSON.parse(fs.readFileSync('audit/build-'+base+'.json','utf8')),source=decode(html).source;
const patches=[],add=(id,before,after)=>patches.push({id,before,after});
const anchor='  const canvas = document.getElementById("c");';
add('village-module',anchor,anchor+'\n'+fs.readFileSync('src/graphics/home-village-a3.js','utf8')+'\n'+fs.readFileSync('src/studio/village-review.js','utf8'));
function tail(fn,statement){
 const start=source.indexOf(fn),end=source.indexOf('\n    function ',start+fn.length);
 if(start<0||end<0)throw Error('Missing function '+fn);
 const part=source.slice(start,end),i=part.lastIndexOf('\n    }');
 if(i<0)throw Error('Missing closing '+fn);
 add(fn,part,part.slice(0,i)+'\n      '+statement+part.slice(i));
}
tail('function isleHouse(c, v) {','merVillageHouse(c,v);');
tail('function isleWell(c) {','merVillageWell(c);');
tail('function isleEtab(c, lvl) {','merVillageBench(c,lvl);');
tail('function paintShoreWreck(X, Y) {','merVillageShop(ctx,X,Y);');
add('native-building-preview','    function isleSprite(key, w, h, fn, s) {',`    window.__merVillageBuildingSprite=(id,before)=>{
      const map={house0:[86,88,.3,c=>isleHouse(c,{sh:"#578d87",seed:9,net:1,roof:"#cbad66"})],house1:[86,88,.3,c=>isleHouse(c,{sh:"#af7858",wall:"#d9b98e",gable:1,seed:5,roof:"#bc965a"})],well:[36,62,.36,isleWell],bench1:[84,74,.3,c=>isleEtab(c,1)],bench2:[84,74,.3,c=>isleEtab(c,2)],bench3:[84,74,.3,c=>isleEtab(c,3)]};
      const [w,h,s,fn]=map[id],cv=document.createElement("canvas"),K=3;cv.width=w*K;cv.height=h*K;
      const c=cv.getContext("2d"),old=merVillageBefore,shadow=iShRec;c.setTransform(K*s,0,0,K*s,w*K/2,h*K/2);
      try{merVillageBefore=before;iShRec=null;fn(c);}finally{merVillageBefore=old;iShRec=shadow;}uiIconOutline(cv,2.2);return cv;
    };
    function isleSprite(key, w, h, fn, s) {`);
add('native-shop-preview','    function drawStall(st, X, Y) {',`    window.__merVillageShopSprite=(before)=>{
      const cv=document.createElement("canvas"),K=3;cv.width=150*K;cv.height=120*K;
      const old=ctx,flag=merVillageBefore;ctx=cv.getContext("2d");ctx.setTransform(K,0,0,K,75*K,60*K);
      try{merVillageBefore=before;paintShoreWreckRelief(0,0);}finally{ctx=old;merVillageBefore=flag;}uiIconOutline(cv,4.2);return cv;
    };
    function drawStall(st, X, Y) {`);
const entry='["Décors","Inspecteur graphique","Dimensions et transformations","graphicInspector",()=>openGraphicInspector()],';
add('village-menu',entry,entry+'\n      ["Décors","Village","Comparaison native des bâtiments","villageReview",()=>openVillageReview()],');
add('studio-version','Studio graphique · 3.0.2 · 10 outils','Studio graphique · 3.0.3 · 11 outils');
add('diagnostic-version','version:"3.0.2",jeu:','version:"3.0.3",jeu:');
// The profiler must count slow foreground frames instead of hiding them.
add('profiler-foreground-long-frames','if(dt>0&&dt<250){work[pos]=elapsed;intervals[pos]=dt;', 'if(Number.isFinite(dt)&&dt>0){work[pos]=elapsed;intervals[pos]=dt;');
const result=compile(html,{base,version,expectedHash:audit.sha256,patches});
for(const [file,data] of [['Prototype-'+version+'.html',result.html],['src/generated/engine-'+version+'.js',result.source],['audit/build-'+version+'.json',JSON.stringify(result.report,null,2)+'\n']])fs.writeFileSync(file,data,{flag:'wx'});
console.log(result.report);
