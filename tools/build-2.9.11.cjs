const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.10.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
const a=t.indexOf('        if(originDockBroken()){\n          const stage=partie.origin.dockStage;'),b=t.indexOf('        }else{',a);
if(a<0||b<a)throw Error('Dock anchors');
t=t.slice(0,a)+`        if(originDockBroken()){
          const stage=partie.origin.dockStage;
          for(let x=x0+6;x<x1;x+=22){
            for(const side of [-1,1]){
              c.save();c.translate(x,cy+side*11);c.rotate(stage?0:.26*Math.sin(x+side));
              const h=stage?15:5+4*Math.abs(Math.sin(x));
              c.fillStyle="#67442e";c.beginPath();c.moveTo(-3,4);c.lineTo(-3,-h);c.lineTo(-1,-h-3);c.lineTo(1,-h+1);c.lineTo(3,-h-1);c.lineTo(3,4);c.closePath();c.fill();
              c.strokeStyle="#b68b5c";c.lineWidth=1;c.beginPath();c.moveTo(-1,2);c.lineTo(-1,-h+2);c.stroke();c.restore();
            }
          }
          for(let x=x0;x<x1;x+=7){
            if(x>x0+22 && (!stage || Math.sin(x*2)>.15))continue;
            c.save();c.translate(x,cy);c.rotate(stage?0:.18*Math.sin(x));
            c.fillStyle="#b48655";c.beginPath();c.moveTo(0,-10);c.lineTo(6,-9);c.lineTo(5,7);c.lineTo(2,5);c.lineTo(0,8);c.closePath();c.fill();
            c.strokeStyle="#735137";c.lineWidth=.6;c.stroke();c.restore();
          }
          if(!stage){
            for(let j=0;j<7;j++){
              const x=x0+18+(x1-x0-18)*(j+1)/8,y=cy+(j%2?1:-1)*(17+5*Math.sin(j*3));
              c.save();c.translate(x,y);c.rotate(.7*Math.sin(j*4));
              c.fillStyle="rgba(40,70,65,.2)";c.fillRect(-7,1,16,5);
              c.fillStyle="#946c45";c.beginPath();c.moveTo(-8,-3);c.lineTo(6,-3);c.lineTo(9,-1);c.lineTo(5,0);c.lineTo(8,3);c.lineTo(-7,3);c.closePath();c.fill();
              c.strokeStyle="#c6a171";c.lineWidth=.8;c.beginPath();c.moveTo(-6,-1);c.lineTo(5,-1);c.stroke();c.restore();
            }
            c.strokeStyle="#a58a60";c.lineWidth=1.3;c.beginPath();c.moveTo(x0+9,cy-10);c.quadraticCurveTo(x0+25,cy-25,x0+34,cy-15);c.stroke();
          }
`+t.slice(b);
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.11.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.10','2.9.11'));
