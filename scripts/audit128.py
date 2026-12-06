from pathlib import Path
import hashlib,json
r=Path(__file__).resolve().parents[1];old=r.parent/'DEFENDER V1.27'
text={'.js','.cjs','.json','.css','.svg','.sql','.txt','.html','.webmanifest'}
def digest(p):
 b=p.read_bytes()
 if p.suffix in text or p.name in {'_headers','LICENSE'}:b=b.replace(b'\r\n',b'\n')
 return hashlib.sha256(b).hexdigest()
allowed={'jogo/src/campaign.js','jogo/src/progression118.js','jogo/src/progression119.js','jogo/src/red-stars.js','jogo/src/redesign.js','jogo/src/talents-ui.js','jogo/src/interface118.js','jogo/src/save.js','jogo/src/audio120.js','jogo/src/main.js','jogo/src/ui.js','jogo/src/mobile127.js','jogo/index.html','jogo/v128.css'}
before={};changes={}
for folder in ['jogo','functions','migrations']:
 for p in (old/folder).rglob('*'):
  if not p.is_file():continue
  n=p.relative_to(old).as_posix();before[n]=digest(p);after=digest(r/n)
  if before[n]!=after:
   assert n in allowed,n
   changes[n]={'before':before[n],'after':after}
for n in allowed:
 if not (old/n).exists():changes[n]={'before':None,'after':digest(r/n)}
(r/'preservacao128.json').write_text(json.dumps(before,indent=2)+'\n')
(r/'alteracoes128.json').write_text(json.dumps(changes,indent=2)+'\n')
j=json.loads((r/'release.json').read_text());j.update(version='1.28.0',sourceFolder='DEFENDER V1.28');j['files']={p.relative_to(r/'jogo').as_posix():digest(p) for p in (r/'jogo').rglob('*') if p.is_file()};(r/'release.json').write_text(json.dumps(j,indent=2)+'\n')
print(len(before),'preserved runtime files audited;',len(changes),'authorized modifications')
