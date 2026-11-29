const fs=require('fs'),z=require('zlib'),vm=require('vm');
let html=fs.readFileSync('Prototype-2.8.html','utf8');
const m=html.match(/<script[^>]*id="merCode"[^>]*>([\s\S]*?)<\/script>/);
if(!m)throw Error('Missing payload');
let t=z.gunzipSync(Buffer.from(m[1],'base64')).toString();
function replace(a,b){if(t.split(a).length!==2)throw Error('Missing or ambiguous anchor: '+a);t=t.replace(a,b);}
replace('function openMineMenu() {','function openMineMenu() { foot.goal=null; mine.cur="home"; paused=false; mineEnter(1); }\nfunction openMineLegacyMenu() {');
replace('64 *\n          REGLAGES.mine.vitesseMarche *','64 *\n          (isMainMine() ? 1 : REGLAGES.mine.vitesseMarche) *');
replace('(isMineWater(foot.y) ? 0.55 : 1)','(isMineWater(foot.y) ? 0.75 : 1)');
replace('!mine.drained && tideLevel() > 0.4','!mine.drained && (!isMainMine() || mine.floor > 1) && tideLevel() > 0.4');
replace('mine.flood + 7 * dt','mine.flood + 3 * dt');
new vm.Script(t);
fs.writeFileSync('Prototype-2.8.1.html',html.replace(m[1],z.gzipSync(Buffer.from(t)).toString('base64')));
