// Pure motion helpers, independent of rendering and save state.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export function blendAngle(a,b,t){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*clamp(t);}
export function blendPose(a,b,t){return Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>[k,blendAngle(a[k]??b[k],b[k]??a[k],smooth(t))]));}
export function twoBone(root,target,upper,lower,bend=1){
 if(!(upper>0&&lower>0))throw Error('Invalid limb length');
 const dx=target.x-root.x,dy=target.y-root.y,angle=Math.atan2(dy,dx);
 const d=clamp(Math.hypot(dx,dy),Math.abs(upper-lower)+1e-6,upper+lower-1e-6);
 const offset=Math.acos(clamp((upper*upper+d*d-lower*lower)/(2*upper*d),-1,1));
 const joint={x:root.x+upper*Math.cos(angle+bend*offset),y:root.y+upper*Math.sin(angle+bend*offset)};
 return {joint,end:{x:root.x+d*Math.cos(angle),y:root.y+d*Math.sin(angle)}};
}
export function gait(phase,stride=12,lift=4,stance=.64){
 const p=((phase%1)+1)%1;
 if(p<stance)return {x:stride*(.5-p/stance),y:0,planted:true};
 const u=(p-stance)/(1-stance);
 return {x:stride*(smooth(u)-.5),y:-lift*Math.sin(Math.PI*u)**1.5,planted:false};
}
