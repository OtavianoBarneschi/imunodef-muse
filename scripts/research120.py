"""Download original free packs and retain source/license evidence (not shipped archives)."""
from pathlib import Path
import urllib.request, urllib.parse, re, json, hashlib, zipfile, concurrent.futures
root=Path(__file__).resolve().parents[1]
out=root/'auditoria/fontes120'; out.mkdir(exist_ok=True)
cache=root.parent/'pesquisa/assets-v120';cache.mkdir(parents=True,exist_ok=True)
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
def task(slug,kenney=True):
    url=('https://kenney.nl/assets/' if kenney else 'https://opengameart.org/content/')+slug
    raw=get(url); text=raw.decode(); (out/(slug+'.html')).write_bytes(raw)
    if kenney:
        ident=re.search(r"data-download-id=['\"]([^'\"]+)",text)[1]
        link=json.loads(get('https://kenney.nl/download-link/'+ident))['url']
        files=[link]
    else:
        files=list(dict.fromkeys(re.findall(r'href="(https://opengameart.org/sites/default/files/[^"?]+\.(?:png|zip))"',text)))
    records=[]
    for i,link in enumerate(files):
        name=slug+('-'+str(i) if not kenney else '')+Path(urllib.parse.unquote(urllib.parse.urlparse(link).path)).suffix
        dest=cache/name
        if not dest.exists():dest.write_bytes(get(link))
        records.append({'source':url,'download':link.split('?')[0],'file':name,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'bytes':dest.stat().st_size})
        if dest.suffix=='.zip':
            with zipfile.ZipFile(dest) as z:
                z.extractall(cache/slug)
                for item in z.namelist():
                    if 'license' in item.lower() and not item.endswith('/'):
                        (out/(slug+'-'+Path(item).name)).write_bytes(z.read(item))
    (out/(slug+'.json')).write_text(json.dumps(records,indent=2),encoding='utf-8')
    return slug,[(r['file'],r['bytes']) for r in records]
jobs=[('impact-sounds',True),('interface-sounds',True),('music-jingles',True),('particle-pack',True),('ui-pack',True),('hit-animation-frame-by-frame',False),('hit-animation-2-frame-by-frame',False),('2d-explosion-animations-2-frame-by-frame',False)]
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    fs=[pool.submit(task,*j) for j in jobs]
    for f in concurrent.futures.as_completed(fs):
        try: print(f.result(),flush=True)
        except Exception as e:print(type(e).__name__,str(e),flush=True)
