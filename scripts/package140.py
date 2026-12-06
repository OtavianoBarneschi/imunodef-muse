from pathlib import Path
import hashlib,json,zipfile
root=Path(__file__).resolve().parents[1]
audit=root/'auditoria/v140'
assert len(json.loads((audit/'browser140.json').read_text(encoding='utf-8')))==3
assert '# fail 0' in (audit/'tests.txt').read_text(encoding='utf-8-sig')
files=set()
for folder in ['jogo','functions','migrations','auditoria/v140']:
 files.update(f for f in (root/folder).rglob('*') if f.is_file())
files.update((root/'validacao').glob('*.cjs'))
for name in ['AGENTS.md','README.md','VERSAO.md','VERSIONAMENTO.md','CHANGELOG.md','RELATORIO-V1.40.md','PUBLICACAO-V1.40.json','release.json','package.json','package-lock.json','server.cjs','wrangler.jsonc','scripts/test140.cjs','scripts/check-static.cjs','scripts/package140.py']:
 if (root/name).is_file():files.add(root/name)
dest=root.parent/'DEFENDER-V1.40-AUDITORIA.zip'
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as archive:
 for file in sorted(files):archive.write(file,'DEFENDER V1.40/'+file.relative_to(root).as_posix())
with zipfile.ZipFile(dest) as archive:
 assert archive.testzip() is None
 assert not any(any(part in name.lower() for part in ['node_modules/','.wrangler/','.env','/old/','/v139/','/saves/']) for name in archive.namelist())
checksum=hashlib.sha256(dest.read_bytes()).hexdigest()
dest.with_suffix('.zip.sha256').write_text(checksum+'  '+dest.name+'\n')
print(json.dumps({'files':len(files),'bytes':dest.stat().st_size,'sha256':checksum}))
