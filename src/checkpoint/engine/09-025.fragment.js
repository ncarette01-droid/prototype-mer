
function radiusAt(is, a){return merWorld_radiusAt(is, a);}

  // --- Rendu des îles une seule fois (sprites) ---
  function blob(c, is, cx, cy, k, jit) {
    c.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2,
        r = radiusAt(is, a) * k + (jit ? Math.sin(a * jit[0] + jit[1]) * jit[2] : 0);
      c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    c.closePath();
  }

  function bush(c, x, y, s) {
    c.fillStyle = "rgba(0,40,20,.22)";
    c.beginPath();
    c.arc(x + 3 * s, y + 4 * s, 10 * s, 0, 7);
    c.fill();
    [
      [0, 0, 9],
      [-6, 2, 6],
      [6, 3, 6],
      [1, -5, 6],
    ].forEach(([dx, dy, r], i) => {
      c.fillStyle = i ? "#4f9e45" : "#3f8a3b";
      c.beginPath();
      c.arc(x + dx * s, y + dy * s, r * s, 0, 7);
      c.fill();
    });
    c.fillStyle = "rgba(255,255,255,.18)";
    c.beginPath();
    c.arc(x - 2 * s, y - 4 * s, 3 * s, 0, 7);
    c.fill();
  }
  function addCoastRock(is, x, y, s) {
    is.coastRocks.push([x, y, s * (is.home ? 1.25 : 1)]);
  }
  function rock(c,x,y,s,biome){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='rgba(20,35,39,.18)';c.beginPath();c.ellipse(2,5,12,5,0,0,7);c.fill();const k=Math.sin(s*12.7+biome*3.1),g=c.createLinearGradient(-7,-12,8,8);g.addColorStop(0,biome===4?'#d2e0e5':biome===3||biome===7?'#a4939d':'#b9b6a1');g.addColorStop(.55,biome===4?'#91aebc':'#858779');g.addColorStop(1,'#515a55');c.fillStyle=g;c.beginPath();c.moveTo(-10,3);c.bezierCurveTo(-13,-3,-7,-12,1+k,-12);c.bezierCurveTo(8,-13,13,-2,10,4);c.bezierCurveTo(7,9,-7,9,-10,3);c.fill();c.strokeStyle='rgba(255,255,225,.24)';c.lineWidth=.8;c.beginPath();c.moveTo(-8,-2);c.quadraticCurveTo(-5,-10,2,-10);c.stroke();c.strokeStyle='rgba(48,55,49,.24)';c.beginPath();c.moveTo(5,-7);c.quadraticCurveTo(2,-2,7,2);c.stroke();for(let q=0;q<7;q++){const px=Math.sin(s*3+biome+q*7)*6,py=-3+Math.cos(s*2+q*4)*4;c.fillStyle=q%2?"rgba(230,225,190,.18)":"rgba(40,55,43,.15)";c.beginPath();c.ellipse(px,py,.7+q%3*.35,.55,0,0,7);c.fill();}if(biome!==4&&biome!==3&&biome!==7){c.fillStyle="rgba(104,135,65,.48)";c.beginPath();c.moveTo(-8,1);c.quadraticCurveTo(-5,-4,-1,1);c.quadraticCurveTo(3,-2,5,4);c.quadraticCurveTo(-3,6,-8,1);c.fill();}c.restore();}
  
});