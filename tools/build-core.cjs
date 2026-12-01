// Shared, offline build core for Prototype Mer. Node >= 18, no dependencies.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const z = require('node:zlib');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const validVersion = v => typeof v === 'string' && /^\d+\.\d+\.\d+(?:\.\d+)?$/.test(v);
function decode(html) {
  const matches = [...html.matchAll(/<script\b[^>]*\bid=["']merCode["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (matches.length !== 1) throw Error('Expected exactly one merCode script; got '+matches.length);
  const m = matches[0], packed = m[1].trim();
  if (!packed || !/^[A-Za-z0-9+/]+={0,2}$/.test(packed) || packed.length % 4)
    throw Error('Invalid base64 payload');
  const bytes = z.gunzipSync(Buffer.from(packed,'base64'));
  const source = bytes.toString('utf8');
  if (!Buffer.from(source,'utf8').equals(bytes)) throw Error('Invalid UTF-8 source');
  return {source, packed, start:m.index+m[0].indexOf('>')+1, end:m.index+m[0].lastIndexOf('</script>')};
}
function replaceExact(source, before, after, count=1) {
  if(typeof before !== 'string' || !before || typeof after !== 'string' || !Number.isInteger(count) || count<1)
    throw Error('Invalid patch specification');
  const parts=source.split(before);
  if(parts.length-1 !== count) throw Error('Patch anchor mismatch: expected '+count+', got '+(parts.length-1));
  return parts.join(after);
}
function compile(html,{base,version,expectedHash,patches=[]}) {
  if(!validVersion(base)||!validVersion(version)||base===version) throw Error('Invalid version pair');
  const original=decode(html);
  if(typeof expectedHash!=='string'||!/^[a-f0-9]{64}$/.test(expectedHash)||sha(original.source)!==expectedHash)
    throw Error('Base engine hash mismatch or absent');
  new vm.Script(original.source,{filename:'engine-'+base+'.js'});
  let source=original.source;
  const applied=[];const patchIds=new Set();
  for(const p of patches){
    const id=p.id??p.before.slice(0,80);if(patchIds.has(id))throw Error('Duplicate patch id: '+id);patchIds.add(id);
    try{source=replaceExact(source,p.before,p.after,p.count??1);}catch(e){throw Error('Patch '+id+': '+e.message);}
    applied.push(id);
  }
  new vm.Script(source,{filename:'engine-'+version+'.js'});
  const packed=source===original.source?original.packed:z.gzipSync(Buffer.from(source,'utf8')).toString('base64');
  // Change version metadata only outside the compressed payload.
  const prefix=html.slice(0,original.start).replaceAll(base,version);
  const suffix=html.slice(original.end).replaceAll(base,version);
  const output=prefix+packed+suffix;
  if(decode(output).source!==source) throw Error('Roundtrip verification failed');
  return {html:output,source,report:{base,version,patches:applied,syntax:'pass',roundtrip:'pass',baseSha256:expectedHash,sha256:sha(source),engineUnchanged:source===original.source}};
}
function run(base,version,root=process.cwd()){
  if(!validVersion(base)||!validVersion(version)) throw Error('Usage: node tools/build-core.cjs BASE VERSION');
  const baseHtml=fs.readFileSync(path.join(root,'Prototype-'+base+'.html'),'utf8');
  const audit=JSON.parse(fs.readFileSync(path.join(root,'audit','build-'+base+'.json'),'utf8'));
  if(audit.version!==base) throw Error('Base audit version mismatch');
  const result=compile(baseHtml,{base,version,expectedHash:audit.sha256});
  const generated=path.join(root,'src','generated','engine-'+base+'.js');
  if(fs.existsSync(generated)&&sha(fs.readFileSync(generated))!==audit.sha256) throw Error('Generated base engine differs from audit');
  const outputs=[
    [path.join(root,'Prototype-'+version+'.html'),result.html],
    [path.join(root,'src','generated','engine-'+version+'.js'),result.source],
    [path.join(root,'audit','build-'+version+'.json'),JSON.stringify(result.report,null,2)+'\n']
  ];
  for(const [file] of outputs) if(fs.existsSync(file)) throw Error('Refusing to overwrite '+file);
  const written=[];
  try {
    for(const [file,data] of outputs){
      fs.mkdirSync(path.dirname(file),{recursive:true});
      const fd=fs.openSync(file,'wx');written.push(file);
      try{fs.writeFileSync(fd,data,'utf8');}finally{fs.closeSync(fd);}
    }
  } catch(e){for(const file of written)fs.rmSync(file,{force:true});throw e;}
  return result.report;
}
function selfTest(){
  const source='const version = 42;\n', packed=z.gzipSync(source).toString('base64');
  const html='<title>2.9.42</title><script id="merCode" type="text/plain">'+packed+'</script>';
  const opts={base:'2.9.42',version:'2.9.43',expectedHash:sha(source)};
  const result=compile(html,opts);
  assert.equal(result.source,source);
  assert.equal(decode(result.html).packed,packed);
  assert.ok(result.html.includes('<title>2.9.43</title>'));
  assert.ok(result.report.engineUnchanged);
  assert.equal(compile(html,{...opts,version:'2.9.42.1'}).report.version,'2.9.42.1');
  const patched=compile(html,{...opts,patches:[{before:'42;',after:'43;'}]});
  assert.equal(decode(patched.html).source,'const version = 43;\n');
  assert.equal(patched.report.engineUnchanged,false);
  assert.throws(()=>compile(html,{...opts,expectedHash:'0'.repeat(64)}),/hash mismatch/);
  assert.throws(()=>compile(html,{...opts,patches:[{before:'missing',after:''}]}),/anchor mismatch/);
  assert.throws(()=>replaceExact('aa','a','b'),/anchor mismatch/);
  assert.throws(()=>compile(html,{...opts,patches:[{before:'42;',after:';'}]}),SyntaxError);
  assert.throws(()=>decode(html+html),/exactly one/);
  assert.throws(()=>decode('<script id="merCode">!</script>'),/base64/);
  const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'mer-build-'));
  try{
    fs.mkdirSync(path.join(root,'audit'));
    fs.writeFileSync(path.join(root,'Prototype-2.9.42.html'),html);
    fs.writeFileSync(path.join(root,'audit','build-2.9.42.json'),JSON.stringify({version:'2.9.42',sha256:sha(source)}));
    assert.equal(run(opts.base,opts.version,root).engineUnchanged,true);
    assert.equal(fs.readFileSync(path.join(root,'src','generated','engine-2.9.43.js'),'utf8'),source);
    assert.throws(()=>run(opts.base,opts.version,root),/overwrite/);
    assert.equal(fs.readFileSync(path.join(root,'Prototype-2.9.42.html'),'utf8'),html);
  }finally{fs.rmSync(root,{recursive:true,force:true});}
  return 'Self-test passed (synthetic fixture only)';
}
module.exports={decode,replaceExact,compile,run,selfTest};
if(require.main===module){
  try{console.log(process.argv[2]==='--self-test'?selfTest():JSON.stringify(run(process.argv[2],process.argv[3]),null,2));}
  catch(e){console.error(e.message);process.exitCode=1;}
}
