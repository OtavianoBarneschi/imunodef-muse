from pathlib import Path
import hashlib,json
r=Path(__file__).resolve().parents[1];old=r.parent/'DEFENDER V1.28'
text={'.js','.cjs','.json','.css','.svg','.sql','.txt','.html','.webmanifest'}
def digest(p):
 b=p.read_bytes()
 if p.suffix in text or p.name in {'_headers','LICENSE'}:b=b.replace(b'\r\n',b'\n')
 return hashlib.sha256(b).hexdigest()
before={};changes={}
for folder in ['jogo','functions','migrations']:
 for p in (old/folder).rglob('*'):
  if not p.is_file():continue
  n=p.relative_to(old).as_posix();before[n]=digest(p);after=digest(r/n)
  if before[n]!=after:
   changes[n]={'before':before[n],'after':after}
for folder in ['jogo','functions','migrations']:
 for p in (r/folder).rglob('*'):
  if p.is_file() and not (old/p.relative_to(r)).exists():changes[p.relative_to(r).as_posix()]={'before':None,'after':digest(p)}
(r/'preservacao129.json').write_text(json.dumps(before,indent=2)+'\n')
(r/'alteracoes129.json').write_text(json.dumps(changes,indent=2)+'\n')
j=json.loads((r/'release.json').read_text());j.update(version='1.29.0',sourceFolder='DEFENDER V1.29');j['files']={p.relative_to(r/'jogo').as_posix():digest(p) for p in (r/'jogo').rglob('*') if p.is_file()};(r/'release.json').write_text(json.dumps(j,indent=2)+'\n')
print(len(before),'preserved runtime files audited;',len(changes),'authorized modifications')
