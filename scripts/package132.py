from pathlib import Path
import zipfile,hashlib,subprocess,json
root=Path(__file__).resolve().parents[1];audit=root/'auditoria/v132';dest=root.parent/'DEFENDER-V1.32-AUDITORIA.zip'
report=json.loads((audit/'browser132.json').read_text());assert len(report['rows'])==12 and not report['errors'] and not report['missingAssets']
(audit/'alteracoes.diff').write_bytes(subprocess.check_output(['git','diff','0f48be9','--','jogo','package.json','package-lock.json','release.json'],cwd=root))
files=['RELATORIO-V1.32.md','BALANCEAMENTO-V1.32.md','CHANGELOG.md','VERSIONAMENTO.md','VERSAO.md','alteracoes132.json','preservacao132.json','release.json','validacao/tests132-release.txt','validacao/browser132-release.txt','validacao/check132.txt','validacao/results132-pass.txt','validacao/buttons132-final.txt','validacao/performance132.txt','validacao/browser132.cjs','validacao/buttons132.cjs','validacao/results132.cjs','validacao/performance132.cjs','validacao/v132-preservation.test.cjs','scripts/balance132.cjs','scripts/manifest132.py','scripts/report-balance132.py','scripts/package132.py']
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for name in files:
  p=root/name
  if p.exists():z.write(p,name)
 for p in audit.rglob('*'):
  if p.is_file() and p.suffix in ['.png','.json','.csv','.xlsx','.txt','.md','.diff']:z.write(p,p.relative_to(root))
with zipfile.ZipFile(dest) as z:
 assert z.testzip() is None
 assert not any(any(part in n.lower() for part in ['node_modules/','.env','.wrangler/','old/']) for n in z.namelist())
sha=hashlib.sha256(dest.read_bytes()).hexdigest();dest.with_suffix('.zip.sha256').write_text(sha+'  '+dest.name+'\n');print(json.dumps({'path':str(dest),'bytes':dest.stat().st_size,'sha256':sha}))
