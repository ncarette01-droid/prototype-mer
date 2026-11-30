const fs=require('fs'),z=require('zlib'),vm=require('vm');
const h=fs.readFileSync('Prototype-2.9.34.html','utf8'),m=h.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function survivorTextureHD(L){'),b=t.indexOf('function survivorPiece(',a);
if(a<0||b<a)throw Error('texture anchors');
let s=t.slice(a,b);
const old=' ctx.putImageData(im,0,0);hdBase=base;hdSheet=out;return out;';
if(s.split(old).length!==2)throw Error('texture output');
s=s.replace(old,` // Edge-limited luminance refinement, on cached face and hand pixels only.
 // Never change alpha, silhouette, geometry, hue or transparent edges.
 const src=new Uint8ClampedArray(d);
 for(const name of ['face','side','back','forearm']){
  const [x,y,w,h]=survivorArt.parts[name].slice(0,4).map(n=>n*scale);
  const stride=W*4, radius=2;
  const lum=k=>.2126*src[k]+.7152*src[k+1]+.0722*src[k+2];
  for(let j=radius;j<h-radius;j++)for(let i=radius;i<w-radius;i++){
   const k=((y+j)*W+x+i)*4;
   if(src[k+3]<250)continue;
   const neighbors=[k-8,k+8,k-2*stride,k+2*stride];
   if(neighbors.some(p=>src[p+3]<250))continue;
   const l=lum(k),avg=neighbors.reduce((sum,p)=>sum+lum(p),0)/4;
   // Small correction without bright halos or heavy dark outlines.
   const delta=Math.max(-7,Math.min(7,(l-avg)*.32));
   if(Math.abs(l-avg)<2.2||l<30||l>235)continue;
   for(let q=0;q<3;q++)d[k+q]=src[k+q]+delta;
  }
 }
 for(let k=3;k<d.length;k+=4)if(d[k]!==src[k])throw Error('Texture alpha altered');
 ctx.putImageData(im,0,0);hdBase=base;hdSheet=out;return out;`);
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
const packed=z.gzipSync(Buffer.from(t));if(z.gunzipSync(packed).toString()!==t)throw Error('roundtrip');
fs.writeFileSync('Prototype-2.9.35.html',h.replace(m[1],packed.toString('base64')).replaceAll('2.9.34','2.9.35'));
