// Explicit approval flag is required; this script never commits, pushes or deploys.
const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto');
const args=process.argv.slice(2),version=args.find(x=>/^\d+\.\d+$/.test(x));
if(!version||!args.includes('--aprovada'))throw Error('Uso: node scripts/atualizar-versao.cjs <major.minor> --aprovada [--origem <raiz das versões>]');
const root=path.resolve(__dirname,'..'),i=args.indexOf('--origem'),sourceRoot=i>=0?path.resolve(args[i+1]):path.resolve(root,'../..');
const versions=fs.readdirSync(sourceRoot,{withFileTypes:true}).filter(x=>x.isDirectory()&&/^DEFENDER V\d+\.\d+$/.test(x.name)).map(x=>x.name.match(/V(\d+)\.(\d+)$/).slice(1).map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
if(versions.at(-1)?.join('.')!==version)throw Error('A versão aprovada não é a maior pasta numérica encontrada.');
const source=path.join(sourceRoot,'DEFENDER V'+version),pkg=JSON.parse(fs.readFileSync(path.join(source,'package.json')));
if(pkg.version!==version+'.0')throw Error('Versão de package.json divergente.');
cp.execFileSync(process.platform==='win32'?'cmd.exe':'npm',process.platform==='win32'?['/d','/s','/c','npm test']:['test'],{cwd:source,stdio:'inherit'});
// Synchronize runtime only; stale runtime paths are removed individually within jogo.
const target=path.join(root,'jogo');fs.mkdirSync(target,{recursive:true});const expected=new Set();
for(const file of fs.readdirSync(path.join(source,'jogo'),{recursive:true})){const p=path.join(source,'jogo',file);if(!fs.statSync(p).isFile())continue;if(!/\.(html|css|js|png|webp)$|^LICENSE$/.test(file))continue;expected.add(file);const d=path.join(target,file);fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(p,d);}
for(const file of fs.readdirSync(target,{recursive:true})){const p=path.resolve(target,file);if(!p.startsWith(target+path.sep))throw Error('Caminho fora do jogo');if(fs.statSync(p).isFile()&&!expected.has(file)&&!['_headers','robots.txt'].includes(file))fs.unlinkSync(p);}
const index=path.join(target,'index.html');let html=fs.readFileSync(index,'utf8');if(!html.includes('name="robots"'))html=html.replace('<meta charset="utf-8" />','<meta charset="utf-8" />\n    <meta name="robots" content="noindex, nofollow" />');fs.writeFileSync(index,html);
fs.writeFileSync(path.join(target,'_headers'),'/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');fs.writeFileSync(path.join(target,'robots.txt'),'User-agent: *\nDisallow: /\n');
const current=JSON.parse(fs.readFileSync(path.join(root,'package.json')));current.version=pkg.version;fs.writeFileSync(path.join(root,'package.json'),JSON.stringify(current,null,2)+'\n');
const manifest={game:'IMUnoDEF',version:pkg.version,sourceFolder:'DEFENDER V'+version,approved:true,files:{}};for(const file of fs.readdirSync(target,{recursive:true})){const p=path.join(target,file);if(fs.statSync(p).isFile())manifest.files[file.replaceAll('\\','/')]=crypto.createHash('sha256').update(/\.(png|webp)$/.test(p)?fs.readFileSync(p):fs.readFileSync(p,'utf8').replaceAll('\r\n','\n')).digest('hex');}fs.writeFileSync(path.join(root,'release.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('Versão '+version+' sincronizada após testes. Revise git diff; commit e push são intencionais e separados.');
