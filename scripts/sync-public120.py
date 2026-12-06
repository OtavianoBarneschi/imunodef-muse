from pathlib import Path
import shutil,json,hashlib
root=Path(__file__).resolve().parents[1];dst=root.parent/'OLD/publicacao/imunodef'
assert (dst/'.git').exists()
# Only explicit source/test/doc scopes; no deletes, credentials, caches or prior screenshots.
for folder in ['jogo','functions','migrations','scripts']:
    for p in (root/folder).rglob('*'):
        if p.is_file() and '__pycache__' not in p.parts:
            target=dst/p.relative_to(root);target.parent.mkdir(parents=True,exist_ok=True)
            if not target.exists() or target.read_bytes().replace(b'\r\n',b'\n')!=p.read_bytes().replace(b'\r\n',b'\n'):shutil.copy2(p,target)
for p in (root/'validacao').rglob('*'):
    if not p.is_file() or '120' not in p.name or p.parent!=root/'validacao' or p.suffix not in ['.cjs','.js','.json']:continue
    if p.suffix=='.json' and p.parent==root/'validacao' and p.name not in ['baseline120.json','performance-v120.json','soak-v120.json','extra-v120.json','stress-v120.json','audio-metadata-v120.json']:continue
    target=dst/p.relative_to(root);target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,target)
for name in ['ASSETS-EXTERNOS.md','README.md','CHANGELOG.md','VERSAO.md','VERSIONAMENTO.md','PUBLICACAO.md','RELATORIO-ENTREGA-V1.20.md','package.json','package-lock.json','release.json']:
    shutil.copy2(root/name,dst/name)
print('Synced explicit scopes to existing publication repo')
