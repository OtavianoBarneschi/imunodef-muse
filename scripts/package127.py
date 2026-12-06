from pathlib import Path
import json,hashlib,zipfile
v=Path(__file__).resolve().parent.parent
out=v.parent/'DEFENDER-V1.27-AUDITORIA.zip'
files=[]
for folder in ['jogo','functions','migrations']:
 files += [p for p in (v/folder).rglob('*') if p.is_file()]
files += [v/n for n in ['AGENTS.md','README.md','CHANGELOG.md','VERSAO.md','VERSIONAMENTO.md','RELATORIO-V1.27.md','PUBLICACAO-V1.27.md','PUBLICACAO.md','DECISOES.md','ASSETS-EXTERNOS.md','preservacao127.json','alteracoes127.json','release.json','package.json','package-lock.json','server.cjs','wrangler.jsonc','Abrir-IMUnoDEF.cmd']]
files += [p for p in (v/'validacao').glob('*') if p.is_file() and (p.name.startswith(('v119','v120','v125','v126','v127')) and p.name.endswith('.test.cjs') or p.name in ['engine.cjs','engine118.cjs','engine119.cjs','baseline120.json','mechanics125.json'] or '127' in p.name and p.suffix in ['.cjs','.json','.txt'])]
files += [p for p in (v/'validacao/fixtures').rglob('*.js')]
files += [p for p in (v/'auditoria').glob('*127*') if p.is_file()]
shots=json.loads((v/'auditoria/capturas-incluidas127.json').read_text());files += [v/p for p in shots]
files += [v/'scripts/check-static.cjs',v/'validacao/assets-v112.json']
files += [Path(__file__).resolve()]
files=sorted(set(files));assert all(p.is_file() for p in files)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in files:z.write(p,'DEFENDER V1.27/'+p.relative_to(v).as_posix())
with zipfile.ZipFile(out) as z:assert z.testzip() is None;assert not any(x in n for n in z.namelist() for x in ['node_modules/','.wrangler/','.git/','-save.json','.env'])
sha=hashlib.sha256(out.read_bytes()).hexdigest();out.with_suffix('.sha256').write_text(sha+'  '+out.name+'\n');print(str(out),len(files),out.stat().st_size,sha)
