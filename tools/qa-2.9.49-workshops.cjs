'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process');
const root=process.cwd(),target=path.resolve(process.env.MER_TEST_HTML||'Prototype-2.9.49.html');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mer-regression-'));
const results=[];
fs.mkdirSync('audit',{recursive:true});fs.mkdirSync('previews',{recursive:true});
try{
 for(const v of ['2.9.44','2.9.45','2.9.46','2.9.47','2.9.48']){
  const dir=path.join(tmp,v);fs.mkdirSync(dir);fs.mkdirSync(path.join(dir,'audit'));fs.mkdirSync(path.join(dir,'previews'));
  fs.symlinkSync(target,path.join(dir,'Prototype-'+v+'.html'));
  const r=spawnSync(process.execPath,[path.join(root,'tools','qa-'+v+'.cjs')],{cwd:dir,env:{...process.env,MER_EXPECTED_VERSION:process.env.MER_EXPECTED_VERSION||'2.9.49'},stdio:'inherit',timeout:150000});
  results.push({suite:v,status:r.status,passed:r.status===0,error:r.error?.message});
  for(const name of fs.readdirSync(path.join(dir,'audit')))fs.copyFileSync(path.join(dir,'audit',name),path.join(root,'audit','regression-'+name));
  for(const name of fs.readdirSync(path.join(dir,'previews')))fs.copyFileSync(path.join(dir,'previews',name),path.join(root,'previews','regression-'+name));
 }
}finally{fs.rmSync(tmp,{recursive:true,force:true});fs.writeFileSync('audit/qa-2.9.49-workshops.json',JSON.stringify(results,null,2));}
console.log(results);if(results.some(x=>!x.passed))process.exitCode=1;
