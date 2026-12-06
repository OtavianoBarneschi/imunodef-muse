const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
function loader(){
 const requests=[];
 class Image { constructor(){requests.push(this);} set src(value){this.url=value;} removeAttribute(){this.url=null;} }
 const D={},ctx=vm.createContext({window:{Defender:D},Image,document:{querySelector:()=>null}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../jogo/src/assets.js'),'utf8'),ctx);
 return {A:D.Assets,requests};
}
test('Assets: exatamente 45 WebPs e 21 PNGs oficiais, bytes originais e nenhum recurso redundante no runtime',()=>{
 const {A}=loader(),root=path.join(__dirname,'../jogo/assets');
 const actual=fs.readdirSync(root,{recursive:true}).filter(n=>fs.statSync(path.join(root,n)).isFile()).map(x=>x.replaceAll('\\','/')).sort();
 a.equal(Object.keys(A.registry).length,66);a.deepEqual(actual,[...Object.values(A.registry).map(x=>x.file),'interface/fragmentos.svg'].sort());
 for(const [id,m] of Object.entries(A.registry))a.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,m.file))).digest('hex'),m.sha256,id);
});
test('Assets: trocas rápidas cancelam bioma/chefe antigos e não readmitem resposta atrasada',async()=>{
 const {A,requests}=loader();A.battle('forest',5);const old=requests.find(i=>i.url.endsWith('/intestino.webp')),late=old.onload;
 A.battle('snow',10);a.equal(old.url,null);late();
 const s=A.status();a.equal(s.activeRegion,'pulmoes');a.equal(s.activeBoss,'boss_colosso_fungico');
 a.equal(s.pending.includes('intestino'),false);a.equal(s.loaded.includes('intestino'),false);a.equal(s.pending.includes('boss_biofilme_mae'),false);
 const current=requests.find(i=>i.url?.endsWith('/pulmoes.webp'));current.onload();a.ok(A.getImage('pulmoes'));
 A.battle('desert',16);a.equal(!!A.getImage('pulmoes'),false);
});
test('Assets: falha resolve sem rejeição, evita tempestade de retries e mantém fallback disponível',async()=>{
 const {A,requests}=loader(),p=A.load('barreira_alerta');requests[0].onerror();a.equal(await p,null);
 a.equal(await A.load('barreira_alerta'),null);a.equal(requests.length,1);a.equal(A.draw({},'barreira_alerta',0,0,1,1),false);
 a.ok(A.status().failed.includes('barreira_alerta'));a.equal(await A.load('unknown'),null);
});
