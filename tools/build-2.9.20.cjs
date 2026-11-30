const fs=require('fs'),z=require('zlib'),vm=require('vm');
const html=fs.readFileSync('Prototype-2.9.19.html','utf8'),m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function rigWeaponItem('),b=t.indexOf('function rigGearItems(',a);
if(a<0||b<a)throw Error('weapon');
const helper=`function rigAttachment(V, lift, name, width=1) {
      const slots={
        sheath:[7,25.5,1.4], sheathTip:[7.8,11,-5.6],
        back:[0,33,-6.5], neck:[0,37.5,6],
        belt:[-7.6,23.5,1.5], strapLeft:[-7,43.5,3], strapRight:[6.8,26.5,4.5],
        capeLeft:[-8,43.5,-3.5],capeRight:[8,43.5,-3.5]
      };
      const p=slots[name];if(!p)throw Error("Unknown rig attachment "+name);
      return V.pt({x:p[0]*width,y:p[1]+lift,z:p[2]*width});
    }
    `;
t=t.slice(0,a)+helper+t.slice(a);
function rep(x,y){if(t.split(x).length!==2)throw Error(x);t=t.replace(x,y);}
rep('function rigWeaponItem(g, V, lift) {','function rigWeaponItem(g, V, lift, width=1) {');
rep('V.pt({ x: 7, y: 25.5 + lift, z: 1.4 })','rigAttachment(V,lift,"sheath",width)');
rep('V.pt({ x: 7.8, y: 11 + lift, z: -5.6 })','rigAttachment(V,lift,"sheathTip",width)');
rep('V.pt({ x: 0, y: 33 + lift, z: -6.5 })','rigAttachment(V,lift,"back",width)');
rep('V.pt({ x: 0, y: 37.5 + lift, z: 6 })','rigAttachment(V,lift,"neck",L.width)');
rep('V.pt({ x: -7.6, y: 23.5 + lift, z: 1.5 })','rigAttachment(V,lift,"belt",L.width)');
rep('V.pt({ x: -7, y: 43.5 + lift, z: 3 })','rigAttachment(V,lift,"strapLeft",L.width)');
rep('V.pt({ x: 6.8, y: 26.5 + lift, z: 4.5 })','rigAttachment(V,lift,"strapRight",L.width)');
rep('const top = [pt(-8, 43.5, -3.5), pt(8, 43.5, -3.5)]','const top = [rigAttachment(V,lift,"capeLeft",L.width),rigAttachment(V,lift,"capeRight",L.width)]');
rep('rigWeaponItem(c,V,-2*lift)','rigWeaponItem(c,V,-2*lift,L.width)');
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.20.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.19','2.9.20'));
