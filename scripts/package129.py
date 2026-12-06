from pathlib import Path
import json,hashlib,zipfile,html
r=Path(__file__).resolve().parents[1];out=r.parent/'DEFENDER-V1.29-AUDITORIA.zip'
shots=sorted(set(p.relative_to(r).as_posix() for folder in ['validacao/capturas-v129','validacao/capturas-v129'] for p in (r/folder).glob('*.png')))
(r/'auditoria/capturas-incluidas129.json').write_text(json.dumps(shots,indent=2)+'\n')
gallery='<!doctype html><meta charset="utf-8"><title>IMUnoDEF V1.29 — evidências reais</title><style>body{background:#062332;color:#eee;font:16px system-ui;max-width:1400px;margin:auto}figure{margin:30px 0}img{max-width:100%;height:auto}figcaption{padding:10px}</style><h1>V1.29 — QA</h1><p>Capturas reais de navegador. Fixtures de progresso são sintéticas; imagens online129 usam partida real e perfil isolado. Portrait mostra a regra de rotação existente. Comparações v127/v128 mantêm o mesmo viewport.</p>'
gallery+=''.join('<figure><figcaption>'+html.escape(n)+'</figcaption><img loading="lazy" src="../'+n+'"></figure>' for n in shots)
(r/'auditoria/galeria-v129.html').write_text(gallery,encoding='utf-8')
files=[]
for folder in ['jogo','functions','migrations']:
 files.extend(p for p in (r/folder).rglob('*') if p.is_file())
names=['AGENTS.md','README.md','CHANGELOG.md','VERSAO.md','VERSIONAMENTO.md','RELATORIO-V1.29.md','PUBLICACAO-V1.29.md','PUBLICACAO.md','DECISOES.md','ASSETS-EXTERNOS.md','preservacao128.json','alteracoes128.json','preservacao129.json','alteracoes129.json','artes129.json','release.json','package.json','package-lock.json','server.cjs','wrangler.jsonc','Abrir-IMUnoDEF.cmd']
files.extend(r/n for n in names)
for p in (r/'validacao').glob('*'):
 if p.is_file() and (p.name.startswith(('v119','v120','v125','v126','v127','v128','v129')) and p.name.endswith('.test.cjs') or p.name in ['engine.cjs','engine118.cjs','engine119.cjs','baseline120.json','mechanics125.json','assets-v112.json'] or '129' in p.name and p.suffix in ['.cjs','.json','.txt'] and 'failure' not in p.name):files.append(p)
files.extend(p for p in (r/'validacao/fixtures').rglob('*') if p.is_file())
files.extend(p for p in (r/'auditoria').glob('*129*') if p.is_file())
files.extend(r/n for n in shots)
files.extend(p for p in (r/'scripts').glob('*129*') if p.is_file());files.append(r/'scripts/check-static.cjs')
files=sorted(set(files));assert all(p.is_file() for p in files)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in files:z.write(p,'DEFENDER V1.29/'+p.relative_to(r).as_posix())
with zipfile.ZipFile(out) as z:
 assert z.testzip() is None
 assert not any(x in n for n in z.namelist() for x in ['node_modules/','.wrangler/','.git/','.env','__pycache__'])
sha=hashlib.sha256(out.read_bytes()).hexdigest();out.with_suffix('.sha256').write_text(sha+'  '+out.name+'\n')
print(out.name,len(files),'files',out.stat().st_size,'bytes',sha)
