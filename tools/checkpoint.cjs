'use strict';
// A byte-preserving source checkpoint. Fragments retain original scope/order; not independent ES modules.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),z=require('node:zlib'),vm=require('node:vm'),assert=require('node:assert/strict');
const acorn=require('acorn'),scope=require('eslint-scope'),{decode}=require('./build-core.cjs');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const dir='src/checkpoint',manifestFile=dir+'/manifest.json',token='__MER_CHECKPOINT_PAYLOAD__';
const catalog=new Set(['REGLAGES','SPECIES','FISHING_RODS','MINE_CREATURES','BIOMES','OUTFIT','merStudioAssets','merStudioEntries','CRAFT_SOURCES','RESOURCES','FIELD_GEAR','ARROWS','BAITS','TOOLS','BLD_DEF','COOKING_RECIPES','POTIONS','HULLS','MAGIC_GEAR']);
const landmarks=new Set(['openWorkshopHub','disembark','paintMineCreature','rigLook','drawRigHero','drawFolk2','saveGame','getSavedGame','loadGame','adaptRes','runFrame']);
function walk(n,fn){if(!n||typeof n.type!=='string')return;fn(n);for(const [k,v] of Object.entries(n)){if(k==='loc'||k==='range')continue;if(Array.isArray(v)){for(const a of v)walk(a,fn);}else if(v&&typeof v==='object')walk(v,fn);}}
function inspect(source){
 const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'script',locations:true,ranges:true,allowHashBang:true});
 const symbols=[],ranges=[],registries={},duplicateKeys=[],references=[],domains=ast.body.map((n,i)=>({index:i+1,start:n.start,end:n.end,line:n.loc.start.line,label:source.slice(n.start,Math.min(n.end,n.start+1500)).match(/\/\/\s*=+\s*(.*?)\s*=+/)?.[1]||'Bloc '+(i+1)}));
 function key(p){return p.computed?null:p.key?.type==='Identifier'?p.key.name:p.key?.type==='Literal'?String(p.key.value):null;}
 walk(ast,n=>{
  if(n.type==='FunctionDeclaration'&&landmarks.has(n.id?.name))symbols.push({name:n.id.name,line:n.loc.start.line});
  if(n.type!=='VariableDeclaration')return;
  for(const d of n.declarations){const name=d.id?.name;if(!catalog.has(name))continue;
    if(Object.hasOwn(registries,name))throw Error('Ambiguous registry '+name);
    let obj=d.init;if(obj?.type==='CallExpression'&&obj.callee?.type==='MemberExpression'&&obj.callee.property?.name==='freeze')obj=obj.arguments[0];
    if(obj?.type==='CallExpression'&&obj.callee?.type==='MemberExpression'&&obj.callee.property?.name==='map'&&obj.callee.object?.type==='ArrayExpression')obj=obj.callee.object;
    const keys=obj?.type==='ObjectExpression'?obj.properties.map(key).filter(x=>x!==null):['merStudioAssets','merStudioEntries'].includes(name)&&obj?.type==='ArrayExpression'?obj.elements.map(e=>e?.elements?.[name==='merStudioAssets'?0:3]?.value).filter(x=>typeof x==='string'):null;
    if(['BLD_DEF','CRAFT_SOURCES','BAITS','ARROWS','FISHING_RODS'].includes(name))walk(d.init,p=>{if(p.type==='Property'){const k=key(p);if(k?.startsWith('r:'))references.push({registry:name,id:k});if(p.key?.name==='out'&&typeof p.value?.value==='string'&&p.value.value.startsWith('r:'))references.push({registry:name,id:p.value.value});}});
    if(keys){const seen=new Set();for(const k of keys){if(seen.has(k))duplicateKeys.push(name+':'+k);seen.add(k);}}
    const info={line:n.loc.start.line,kind:obj?.type||'unknown',entries:keys?.length??obj?.elements?.length??null,keys};
    registries[name]=info;symbols.push({name,line:n.loc.start.line});
    if(n.declarations.length===1)ranges.push({start:n.start,end:n.end,name});
  }
 });
 const analysis=scope.analyze(ast,{ecmaVersion:2022,sourceType:'script',optimistic:true,ignoreEval:true});
 const unresolved=[...new Set(analysis.globalScope.through.map(r=>r.identifier.name))].sort();
 const res=new Set(registries.RESOURCES?.keys||[]),missingReferences=[...new Set(references.filter(r=>!res.has(r.id)).map(r=>r.registry+':'+r.id))].sort();
 return {symbols:symbols.sort((a,b)=>a.line-b.line),registries,duplicateKeys:duplicateKeys.sort(),missingReferences,domains,unresolved,ranges:ranges.sort((a,b)=>a.start-b.start)};
}
function init(file){
 if(fs.existsSync(manifestFile))throw Error('Checkpoint already exists; preserve the reference');
 const html=fs.readFileSync(file,'utf8'),d=decode(html),source=d.source,info=inspect(source);
 assert.equal(Object.keys(info.registries).length,catalog.size,'Missing named registry');
 fs.mkdirSync(dir+'/data',{recursive:true});fs.mkdirSync(dir+'/engine',{recursive:true});
 const segments=[];let pos=0,serial=0;
 function write(rel,content){fs.writeFileSync(dir+'/'+rel,content,{flag:'wx'});segments.push({file:rel,sha256:hash(content),bytes:Buffer.byteLength(content)});}
 function engine(end){while(pos<end){const domain=info.domains.find(d=>d.end>pos);let at=Math.min(end,pos+120000,domain?.end??end);if(at<end&&at!==domain?.end){const newline=source.lastIndexOf('\n',at);if(newline>pos)at=newline+1;}write('engine/'+String(domain?.index??0).padStart(2,'0')+'-'+String(++serial).padStart(3,'0')+'.fragment.js',source.slice(pos,at));pos=at;}}
 for(const r of info.ranges){if(r.start<pos)throw Error('Overlapping registry ranges');engine(r.start);write('data/'+r.name+'.fragment.js',source.slice(r.start,r.end));pos=r.end;}
 engine(source.length);
 const template=html.slice(0,d.start)+token+html.slice(d.end);
 fs.writeFileSync(dir+'/template.html',template,{flag:'wx'});
 const m={version:'3.0.11',sourceSha256:hash(source),templateSha256:hash(template),segments,baseline:{unresolved:info.unresolved,duplicateKeys:info.duplicateKeys,missingReferences:info.missingReferences,registries:info.registries,symbols:info.symbols,domains:info.domains}};
 fs.writeFileSync(manifestFile,JSON.stringify(m,null,2)+'\n',{flag:'wx'});
 fs.writeFileSync('docs/code-map.json',JSON.stringify({version:m.version,symbols:info.symbols,registries:info.registries,legacyUnresolved:info.unresolved,legacyDuplicateKeys:info.duplicateKeys,legacyMissingReferences:info.missingReferences,domains:info.domains},null,2)+'\n');
 console.log('Checkpoint segments',segments.length,'source bytes',Buffer.byteLength(source),'registry count',Object.keys(info.registries).length);
}
function build(output,strict=true){
 const m=JSON.parse(fs.readFileSync(manifestFile,'utf8')),seen=new Set();
 const source=m.segments.map(s=>{if(!/^(engine|data)\/[A-Za-z0-9_-]+\.fragment\.js$/.test(s.file)||seen.has(s.file))throw Error('Invalid fragment path '+s.file);seen.add(s.file);const x=fs.readFileSync(path.join(dir,s.file),'utf8');if(strict)assert.equal(hash(x),s.sha256,s.file);return x;}).join('');
 new vm.Script(source);const info=inspect(source);
 assert.deepEqual(Object.keys(info.registries).sort(),[...catalog].sort(),'Missing or unexpected registry');
 const old=new Set(m.baseline.unresolved),dups=new Set(m.baseline.duplicateKeys);
 assert.deepEqual(info.unresolved.filter(x=>!old.has(x)),[],'New unresolved identifiers');
 assert.deepEqual(info.duplicateKeys.filter(x=>!dups.has(x)),[],'New duplicate data keys');
 const missing=new Set(m.baseline.missingReferences||[]);assert.deepEqual(info.missingReferences.filter(x=>!missing.has(x)),[],'New unknown resource references');
 for(const name of ['RESOURCES','FIELD_GEAR','ARROWS','BAITS','TOOLS','BLD_DEF','MAGIC_GEAR','MINE_CREATURES']){const now=new Set(info.registries[name].keys||[]);assert.deepEqual((m.baseline.registries[name].keys||[]).filter(k=>!now.has(k)),[],'Removed saved or gameplay key: '+name);}
 if(strict)assert.equal(hash(source),m.sourceSha256);
 const template=fs.readFileSync(dir+'/template.html','utf8');assert.equal(hash(template),m.templateSha256);assert.equal(template.split(token).length,2);
 const html=template.replace(token,()=>z.gzipSync(Buffer.from(source)).toString('base64'));assert.equal(decode(html).source,source);
 if(output)fs.writeFileSync(output,html,{flag:'wx'});
 console.log(JSON.stringify({checkpoint:m.version,strict,sourceSha256:hash(source),fragments:seen.size,registries:Object.keys(info.registries),unresolvedBaseline:old.size,legacyDuplicateKeys:info.duplicateKeys},null,2));
}
if(require.main===module){const [cmd,file]=process.argv.slice(2);if(cmd==='init')init(file);else if(cmd==='build')build(file,true);else if(cmd==='check-edits')build(file,false);else throw Error('Use init BASE.html | build OUTPUT.html | check-edits [OUTPUT.html]');}
module.exports={inspect,init,build};
