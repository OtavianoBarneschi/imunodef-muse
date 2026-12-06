from pathlib import Path
import shutil,json,subprocess
r=Path(__file__).resolve().parents[1];dst=r.parent/'OLD/publicacao/imunodef'
assert (dst/'.git').exists()
assert subprocess.check_output(['git','status','--porcelain'],cwd=dst,text=True).strip()==''
assert subprocess.check_output(['git','branch','--show-current'],cwd=dst,text=True).strip()=='main'
assert subprocess.check_output(['git','remote','get-url','origin'],cwd=dst,text=True).strip()=='https://github.com/OtavianoBarneschi/imunodef.git'
names=set(json.loads((r/'alteracoes129.json').read_text()).keys())
names.update(['artes129.json','validacao/v128-preservation.test.cjs','README.md','CHANGELOG.md','VERSAO.md','VERSIONAMENTO.md','RELATORIO-V1.29.md','PUBLICACAO-V1.29.md','package.json','package-lock.json','release.json','preservacao129.json','alteracoes129.json','validacao/v120-preservation.test.cjs','validacao/v126-preservation.test.cjs','validacao/v119-campaign.test.cjs','validacao/v119-evolution.test.cjs','validacao/v119-regressao.test.cjs','validacao/v119-emitters.test.cjs','validacao/fixtures/v127-stars.json','validacao/fixtures/v127-battle.json'])
names.update(p.relative_to(r).as_posix() for p in (r/'validacao').glob('*129*') if p.suffix in ['.cjs','.json','.txt'] and 'failure' not in p.name)
names.update(p.relative_to(r).as_posix() for p in (r/'scripts').glob('*129*') if p.is_file())
for n in sorted(names):
 p=r/n;assert p.is_file(),n;target=dst/n;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,target)
print('Synced',len(names),'explicit source, doc and test files; no caches, credentials, screenshots or audit ZIP')
