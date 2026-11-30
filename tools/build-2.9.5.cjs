const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.9.4.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function rep(a,b){if(t.split(a).length!==2)throw Error('Anchor '+a);t=t.replace(a,b);}
rep('      m.hp -= dm;\n      m.flash = 0.19;', '      m.hp -= dm * (D.boss || m.boss || m.guardian || m.elite ? 1 : 1.65);\n      m.flash = 0.19;');
rep('hitMineEnemy(m, 2 * model.damage * coupLame(model, m.x, m.y), model.element);',`hitMineEnemy(m, 2 * model.damage * coupLame(model, m.x, m.y), model.element);
            const sweep=mine.mons.filter(q=>q!==m&&!q.under&&!MINE_CREATURES[q.k].peaceful&&Math.hypot(q.x-foot.x,q.y-foot.y)<model.range&&Math.cos(Math.atan2(q.y-foot.y,q.x-foot.x)-S.angle)>.15&&mineLineOfSight(foot.x,foot.y,q.x,q.y)).slice(0,4);
            for(const q of sweep) hitMineEnemy(q,model.damage*1.5,model.element);`);
rep('if (Math.random() < 0.15)\n        gainMineLoot(', 'if (Math.random() < 0.24)\n        gainMineLoot(');
new vm.Script(t);
fs.writeFileSync('Prototype-2.9.5.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')).replaceAll('2.9.4','2.9.5'));
