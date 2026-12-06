const test=require('node:test'),a=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const changes=require('../alteracoes133.json'),release=require('../release.json');
const root=path.resolve(__dirname,'..');
const hash=file=>{
  const data=fs.readFileSync(path.join(root,file));
  return crypto.createHash('sha256').update(/\.(png|webp|mp3|ogg|wav)$/.test(file)?data:data.toString('utf8').replaceAll('\r\n','\n')).digest('hex');
};
test('V1.33 verifica manifesto completo, mudanças autorizadas e preservação de artes',()=>{
  const files=fs.readdirSync(path.join(root,'jogo'),{recursive:true})
    .map(f=>f.replaceAll('\\','/')).filter(f=>fs.statSync(path.join(root,'jogo',f)).isFile()).sort();
  a.equal(release.version,require('../package.json').version);
  a.deepEqual(files,Object.keys(release.files).sort());
  for(const f of files)a.equal(hash('jogo/'+f),release.files[f],f);
  for(const [f,entry] of Object.entries(changes)){
    a.match(f,/^jogo\/(?:index\.html|v133\.css|src\/[\w-]+\.js)$/);
    a.equal(hash(f),require('../alteracoes136.json')[f]?.after||require('../alteracoes135.json')[f]?.after||require('../alteracoes134.json')[f]?.after||entry.after,f);
  }
});
