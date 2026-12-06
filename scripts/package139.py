from pathlib import Path
import zipfile,hashlib,json
root=Path(__file__).resolve().parents[1]
dest=root.parent/'DEFENDER-V1.39-AUDITORIA.zip'
audit=root/'auditoria/v139'
assert len(json.loads((audit/'browser139.json').read_text())['rows'])==15
assert '# fail 0' in (audit/'tests.txt').read_text(encoding='utf-8-sig')
files=set()
for folder in ['jogo','functions','migrations','auditoria/v139']:
 files.update(p for p in (root/folder).rglob('*') if p.is_file())
files.update((root/'validacao').glob('*.cjs'))
for name in ['AGENTS.md','README.md','VERSAO.md','VERSIONAMENTO.md','CHANGELOG.md','RELATORIO-V1.39.md','PUBLICACAO-V1.39.json','release.json','package.json','package-lock.json','server.cjs','wrangler.jsonc','scripts/test139.cjs','scripts/check-static.cjs','scripts/package139.py']:
 if (root/name).exists():files.add(root/name)
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(files):z.write(p,'DEFENDER V1.39/'+p.relative_to(root).as_posix())
with zipfile.ZipFile(dest) as z:
 assert z.testzip() is None
 assert not any(any(x in n.lower() for x in ['node_modules/','.wrangler/','.env','/old/','/saves/']) for n in z.namelist())
sha=hashlib.sha256(dest.read_bytes()).hexdigest();dest.with_suffix('.zip.sha256').write_text(sha+'  '+dest.name+'\n')
print(json.dumps({'path':str(dest),'files':len(files),'bytes':dest.stat().st_size,'sha256':sha}))
