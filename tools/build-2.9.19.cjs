const fs=require('fs'),z=require('zlib'),vm=require('vm');
const html=fs.readFileSync('Prototype-2.9.18.html','utf8'),m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawRigHero('),b=t.indexOf('function drawRigPose(',a);
if(a<0||b<a)throw Error('rig');
let s=t.slice(a,b);
function rep(x,y){if(s.split(x).length!==2)throw Error(x);s=s.replace(x,y);}
rep('const width = (.72 + .28 * front) * L.width;','const width = (.78 + .22 * front) * L.width;');
rep('c.translate(side*(upright ? -.12 : .38),lift);','c.translate(side*(-.62 + (walking ? .22*weight : 0)),lift);');
rep('[[-3,-22.7],[-1.2,-24.4],[.5,-24.8],[2.6,-23.5],[3.85,-21.3],[3.5,-18.8],[2.8,-15.2],[2.7,-13.0],[-3.5,-11.7],[-3.82,-12.0],[-3.08,-18.2]]','[[-2.75,-22.7],[-1.2,-24.1],[.3,-24.3],[2.1,-23.2],[3.35,-21.3],[3.45,-18.8],[2.9,-15.2],[2.8,-12.8],[-2.85,-12.3],[-3.05,-13.2],[-2.95,-18.2]]');
rep('[[-1.53,-23.82+lift],[1.48,-23.83+lift],[1.65,-22.36+lift],[side*.38,-21.22+lift],[-1.43,-22.25+lift]]','[[-1.53-side*.42,-24.25+lift],[1.48-side*.42,-24.25+lift],[1.45-side*.22,-22.6+lift],[side*.12,-21.9+lift],[-1.43,-22.55+lift]]');
rep('c.moveTo(hip-1.85,-13.65+lift);','c.moveTo(hip-1.58,-13.35+lift);');
rep('c.quadraticCurveTo(knee-1.8,kneeY,cuffX-1.46*normalX,cuffY-1.46*normalY);','c.quadraticCurveTo(knee-1.58,kneeY,cuffX-1.40*normalX,cuffY-1.40*normalY);');
rep('c.quadraticCurveTo(knee+1.86,kneeY,hip+1.92,-13.65+lift);','c.quadraticCurveTo(knee+1.62,kneeY,hip+1.62,-13.35+lift);');
rep('shape([[-1.34,-2.38],[.94,-2.33],[1.15,-1.32],[2.81,-1.08],[3.34,-.62],[3.03,-.08],[1.42,.02],[-1.55,0],[-1.6,-.84]]','shape([[-1.34,-2.38],[.94,-2.33],[1.15,-1.32],[2.48,-1.12],[3.04,-.78],[3.12,-.36],[2.88,-.08],[1.42,.02],[-1.4,0],[-1.5,-.84]]');
t=t.slice(0,a)+s+t.slice(b);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.19.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.18','2.9.19'));
