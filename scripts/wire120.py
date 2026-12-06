from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
m=json.loads((root/'jogo/assets/premium120/manifest.json').read_text())
s='// Generated from the licensed, local manifest.\n(function(D){\nD.Premium120='+json.dumps(m,separators=(',',':'))+';\nfor(const r of D.Premium120){if(r.kind==="atlas")D.Assets.registry["av120_"+r.id]={file:"premium120/"+r.local};else D.Audio.manifest[r.id]=r;}\nD.PremiumReady120=D.Assets.group(D.Premium120.filter(r=>r.kind==="atlas").map(r=>"av120_"+r.id));\n})(window.Defender);\n'
(root/'jogo/src/av120-assets.js').write_text(s,encoding='utf-8')
p=root/'jogo/index.html';s=p.read_text(encoding='utf-8').replace('V1.19','V1.20').replace('src/audio.js','src/audio120.js')
if 'href="v120.css"' not in s:s=s.replace('href="v119.css">','href="v119.css"><link rel="stylesheet" href="v120.css">')
if 'src/av120-assets.js' not in s:s=s.replace('<script src="src/assets.js"></script>','<script src="src/assets.js"></script><script src="src/av120-assets.js"></script>')
if 'src/interface120.js' not in s:s=s.replace('<script src="src/main.js">','<script src="src/av120.js"></script><script src="src/interface120.js"></script><script src="src/main.js">')
p.write_text(s,encoding='utf-8')
for name in ['package.json','package-lock.json']:
 p=root/name;d=json.loads(p.read_text());d['version']='1.20.0'
 if name=='package.json':d['scripts']['test']='node --test validacao/v119*.test.cjs validacao/v120*.test.cjs';d['scripts']['test:browser']='node validacao/browser120.cjs';d['scripts']['test:stress']='node validacao/stress120.cjs';d['scripts']['test:soak']='node validacao/soak120.cjs'
 else:d['packages']['']['version']='1.20.0'
 p.write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
