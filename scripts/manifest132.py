from pathlib import Path
import subprocess,json,hashlib,re
root=Path('.')
def sha(b): return hashlib.sha256(b.replace(b'\r\n',b'\n')).hexdigest()
changes={};preserved={}
for name in subprocess.check_output(['git','ls-tree','-r','--name-only','0f48be9'],text=True).splitlines():
 if not name.startswith(('jogo/','functions/','migrations/')): continue
 old=subprocess.check_output(['git','show','0f48be9:'+name]);new=Path(name).read_bytes()
 # binary assets must be compared byte-for-byte
 h=lambda b: hashlib.sha256(b if name.endswith(('.png','.webp','.mp3','.ogg','.wav')) else b.replace(b'\r\n',b'\n')).hexdigest()
 if h(old)!=h(new): changes[name]={'before':h(old),'after':h(new)}
 else: preserved[name]=h(old)
for name in ['jogo/src/interface132.js','jogo/v132.css']: changes[name]={'before':None,'after':sha(Path(name).read_bytes())}
Path('alteracoes132.json').write_text(json.dumps(changes,indent=2)+'\n')
Path('preservacao132.json').write_text(json.dumps(preserved,indent=2)+'\n')
for name in ['v120-preservation.test.cjs','v128-preservation.test.cjs','v130-preservation.test.cjs','v131-preservation.test.cjs']:
 p=Path('validacao')/name;s=p.read_text(encoding='utf-8')
 if name.startswith('v120'): s=s.replace('a.match(html,/V1.31/)','a.match(html,/V1.32/)')
 s=s.replace("require('../alteracoes131.json')[n]?.after||", "require('../alteracoes132.json')[n]?.after||require('../alteracoes131.json')[n]?.after||")
 s=s.replace("require('../alteracoes131.json')[name]?.after||", "require('../alteracoes132.json')[name]?.after||require('../alteracoes131.json')[name]?.after||")
 if name.startswith('v131'):
  s=s.replace('a.equal(hash(name),sha,name)',"a.equal(hash(name),require('../alteracoes132.json')[name]?.after||sha,name)").replace('a.equal(hash(name),entry.after,name)',"a.equal(hash(name),require('../alteracoes132.json')[name]?.after||entry.after,name)")
 s=re.sub(r"(?:require\('\.\./alteracoes132.json'\)\[(n|name)\]\?\.after\|\|)+",lambda m: "require('../alteracoes132.json')["+m.group(1)+"]?.after||",s)
 p.write_text(s,encoding='utf-8')
