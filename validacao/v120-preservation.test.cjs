const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),base=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline120.json'))),hash=p=>{let bytes=fs.readFileSync(p);if(/\.(js|json|css|svg|sql|txt)$/i.test(p))bytes=Buffer.from(bytes.toString('utf8').replaceAll('\r\n','\n'));return crypto.createHash('sha256').update(bytes).digest('hex');};
test('V1.29 approved files match baseline; remaining mechanics and assets preserved',()=>{
 for(const [name,sum] of Object.entries(base))if(/^(jogo\/src\/|jogo\/assets\/|functions\/|migrations\/)/.test(name.replaceAll('\\','/')))a.equal(hash(path.join(root,name)),require('../alteracoes136.json')[name]?.after||require('../alteracoes135.json')[name]?.after||require('../alteracoes134.json')[name]?.after||require('../alteracoes133.json')[name]?.after||require('../alteracoes132.json')[name]?.after||require('../alteracoes131.json')[name]?.after||require('../alteracoes130.json')[name]?.after||require('../alteracoes129.json')[name]?.after||require('../alteracoes128.json')[name]?.after||sum,name);
});
test('local licensed manifest has real files, decoded frame geometry, hashes and MP3 alternatives',()=>{
 const dir=path.join(root,'jogo/assets/premium120'),m=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));a.equal(m.length,26);a.equal(m.filter(r=>r.kind==='atlas').length,7);
 for(const r of m){a.equal(r.license,'CC0-1.0');a.equal(hash(path.join(dir,r.local)),r.sha256);a.match(r.source,/^https:\/\/(kenney.nl|opengameart.org)\//);if(r.kind==='audio'){a.ok(fs.statSync(path.join(dir,r.fallback)).size>500);a.ok(fs.readFileSync(path.join(dir,'licenses',r.pack+'.txt'),'utf8').includes('CC0'));}else{a.equal(r.frames,r.cols*r.cols);a.ok(r.size<=192);}}
});
test('runtime uses sampled audio and V1.20 visual adapters, no external presentation dependency',()=>{
 const html=fs.readFileSync(path.join(root,'jogo/index.html'),'utf8');a.match(html,/src\/audio120.js/);a.doesNotMatch(html,/src\/audio.js/);a.ok(html.includes('V'+require('../package.json').version.split('.').slice(0,2).join('.')));
 for(const file of ['av120.js','interface120.js','audio120.js']){const s=fs.readFileSync(path.join(root,'jogo/src',file),'utf8');a.doesNotMatch(s,/createOscillator|Math\.random|FragmentEconomy\.|Economy\.credit|\.hp\s*=|\.kills\s*=|Save\.write|localStorage\.clear/);}
});
