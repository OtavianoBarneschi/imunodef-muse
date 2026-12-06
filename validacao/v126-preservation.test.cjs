const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
test('V1.29 authorized changes only; other simulation, economy, ranking and art stay identical',()=>{
 for(const [name,sha]of Object.entries(require('./mechanics125.json')))a.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'..',name),'utf8').replaceAll('\r\n','\n')).digest('hex'),require('../alteracoes136.json')[name]?.after||require('../alteracoes135.json')[name]?.after||require('../alteracoes134.json')[name]?.after||require('../alteracoes133.json')[name]?.after||require('../alteracoes132.json')[name]?.after||require('../alteracoes131.json')[name]?.after||require('../alteracoes130.json')[name]?.after||require('../alteracoes129.json')[name]?.after||require('../alteracoes128.json')[name]?.after||sha,name);
});
test('PWA references existing original-identity icons and has no service-worker cache',()=>{
 const root=path.join(__dirname,'../jogo'),m=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest')));a.equal(m.orientation,'landscape');a.equal(m.name,'IMUnoDEF');
 for(const icon of m.icons)a.ok(fs.existsSync(path.join(root,icon.src)));
 a.doesNotMatch(fs.readFileSync(path.join(root,'src/mobile126.js'),'utf8'),/serviceWorker\.register|localStorage\.|\.hp\s*=|\.gold\s*=/);
});
