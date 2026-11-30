const fs=require('fs'),z=require('zlib'),vm=require('vm');
const h=fs.readFileSync('Prototype-2.9.30.html','utf8'),m=h.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('function drawRigHero('),b=t.indexOf('function drawRigPose(',a);if(a<0||b<a)throw Error('rig');
let s=t.slice(a,b);
function rep(a,b){if(s.split(a).length!==2)throw Error(a);s=s.replace(a,b);}
rep('} else survivorPiece(c,sheet,back?"rear":"vest",0,-23.1,0,-12.20,.149);',`} else {
            // Shared cloth silhouette replaces the old low-resolution torso atlas.
            const cloth=fabric("#62645d","#8c8d7f","#41433e",-4,4);
            shape([[-1.42,-23.5],[-3.1,-22.9],[-4.0,-21.95],[-3.8,-19.2],[-3.25,-15.0],[-3.48,-12.45],[-1.7,-11.88],[0,-12.15],[1.7,-11.88],[3.48,-12.45],[3.25,-15.0],[3.8,-19.2],[4.0,-21.95],[3.1,-22.9],[1.42,-23.5]],cloth,.48);
            if(!back){
              shape([[-1.45,-23.52],[-.92,-22.77],[0,-20.95],[.92,-22.77],[1.45,-23.52],[.87,-23.53],[0,-22.0],[-.87,-23.53]],"#393b36",.16);
              shape([[-.87,-23.5],[.87,-23.5],[0,-22.0]],skin,0);
              line([[-3.25,-21.65],[-2.8,-19.2],[-2.55,-16.2]],"#a6a392",.16);
              line([[3.2,-21.6],[2.78,-19.4],[2.55,-16.4]],"#494b43",.17);
            }else{
              line([[-2.9,-22.5],[0,-21.9],[2.9,-22.5]],"#42453e",.22);
              line([[0,-21.9],[.16,-17],[0,-13.6]],"#4b4d45",.16);
            }
            c.save();c.globalAlpha=.35;
            for(let j=0;j<3;j++){const y=-15.3+j*.58;line([[-2.3,y],[-.5,y+.2],[1.8,y-.12]],"#41443d",.12);}
            c.restore();
            stitch([[-3.05,-22.1],[-2.75,-19],[-2.6,-14.5]]);
            stitch([[3.05,-22.1],[2.75,-19],[2.6,-14.5]]);
          }`);
rep('const shoulder=[sh-(upright?side*.18:0),-20.65+lift+.22*reach];','const shoulder=[sh-(upright?side*.18:0),-20.95+lift+.22*reach];');
rep('shape([[-1.30,-1.05],[-.78,-1.72],[.05,-1.85],[.85,-1.52],[1.42,-.8],[1.61,.12],[1.38,len],[-1.48,len],[-1.62,len*.53]],L.baseShirt?fabric("#77776c","#b3ad98","#45453e",-1.8,1.7):shirt,.55);','shape([[-1.35,-1.0],[-.85,-1.48],[.05,-1.65],[.85,-1.38],[1.42,-.7],[1.59,.12],[1.38,len],[-1.48,len],[-1.62,len*.53]],L.baseShirt?fabric("#62645d","#929184","#41433e",-1.8,1.7):shirt,.44);');
rep('shape([[-1.55,len-1.05],[1.44,len-1.02],[1.40,len+.28],[-1.55,len+.32]],L.baseShirt?"#777372":L.shirtShade,.44);','shape([[-1.55,len-1.05],[1.44,len-1.02],[1.40,len+.28],[-1.55,len+.32]],L.baseShirt?fabric("#696964","#86877b","#44463e",-1.6,1.6):L.shirtShade,.32);');
t=t.slice(0,a)+s+t.slice(b);new vm.Script(t);
const packed=z.gzipSync(Buffer.from(t));if(z.gunzipSync(packed).toString()!==t)throw Error('roundtrip');
fs.writeFileSync('Prototype-2.9.31.html',h.replace(m[1],packed.toString('base64')).replaceAll('2.9.30','2.9.31'));
