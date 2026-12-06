from pathlib import Path
import json,hashlib
root=Path(__file__).resolve().parents[1];base=root.parent/'DEFENDER V1.19'
d=json.loads((root/'auditoria/BASE-V120.json').read_text(encoding='utf-8'));result={}
for name in d:
    name=name.replace('\\','/')
    if not name.startswith(('jogo/src/','jogo/assets/','functions/','migrations/')):continue
    p=base/name;raw=p.read_bytes()
    if p.suffix in ['.js','.json','.css','.svg','.sql','.txt']:raw=raw.replace(b'\r\n',b'\n')
    result[name]=hashlib.sha256(raw).hexdigest()
(root/'validacao/baseline120.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print('Cross-platform baseline:',len(result),'files; raw original SHA evidence retained in auditoria/BASE-V120.json')
