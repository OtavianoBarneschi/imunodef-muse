from pathlib import Path
import urllib.request,urllib.parse,json,hashlib,concurrent.futures,subprocess
from PIL import Image,ImageOps,ImageEnhance,ImageDraw
root=Path(__file__).resolve().parents[1];cache=root.parent/'pesquisa/assets-v120';out=root/'jogo/assets/premium120';out.mkdir(exist_ok=True)
licenses=out/'licenses';licenses.mkdir(exist_ok=True)
def get(url):return urllib.request.urlopen(url,timeout=60).read()
records=[]
repos={key:json.loads(get('https://api.github.com/repos/GeorgeQLe/'+key+'/commits/HEAD'))['sha'] for key in ['assets-sfx-combat','assets-sfx-ui','assets-music']}
specs={
'shoot':('assets-sfx-ui','interface-sounds','Audio/switch_001.ogg'),
'hit':('assets-sfx-combat','impact-sounds','Audio/impactSoft_medium_000.ogg'),
'critical':('assets-sfx-combat','impact-sounds','Audio/impactPunch_medium_000.ogg'),
'death':('assets-sfx-combat','sci-fi-sounds','Audio/slime_000.ogg'),
'wall':('assets-sfx-combat','impact-sounds','Audio/impactSoft_heavy_000.ogg'),
'rupture':('assets-sfx-combat','sci-fi-sounds','Audio/explosionCrunch_000.ogg'),
'fire':('assets-sfx-combat','sci-fi-sounds','Audio/explosionCrunch_002.ogg'),
'ice':('assets-sfx-combat','sci-fi-sounds','Audio/forceField_001.ogg'),
'fever':('assets-sfx-combat','sci-fi-sounds','Audio/forceField_002.ogg'),
'select':('assets-sfx-ui','interface-sounds','Audio/click_003.ogg'),
'equip':('assets-sfx-ui','interface-sounds','Audio/confirmation_001.ogg'),
'buy':('assets-sfx-ui','interface-sounds','Audio/confirmation_002.ogg'),
'unavailable':('assets-sfx-ui','interface-sounds','Audio/error_004.ogg'),
'ready':('assets-sfx-ui','interface-sounds','Audio/select_004.ogg'),
'reward':('assets-music','music-jingles','Audio/Pizzicato jingles/jingles_PIZZI00.ogg'),
'victory':('assets-music','music-jingles','Audio/Pizzicato jingles/jingles_PIZZI03.ogg'),
'boss':('assets-music','music-jingles','Audio/Pizzicato jingles/jingles_PIZZI08.ogg'),
'defeat':('assets-music','music-jingles','Audio/Pizzicato jingles/jingles_PIZZI04.ogg'),
'supreme':('assets-music','music-jingles','Audio/Pizzicato jingles/jingles_PIZZI16.ogg')}
for repo,pack,_ in sorted(set(specs.values())):
    target=licenses/(pack+'.txt')
    if not target.exists():
        raw=get(f'https://raw.githubusercontent.com/GeorgeQLe/{repo}/{repos[repo]}/LICENSES/kenney-{pack}-license.txt')
        assert b'CC0' in raw or b'Creative Commons Zero' in raw
        target.write_bytes(raw)
def audio(item):
    name,(repo,pack,file)=item;url=f'https://raw.githubusercontent.com/GeorgeQLe/{repo}/{repos[repo]}/assets/kenney/{pack}/'+urllib.parse.quote(file)
    dest=out/(name+'.ogg')
    if not dest.exists():dest.write_bytes(get(url))
    # Real source recording, alternate MP3 for browsers without OGG decoder.
    alt=out/(name+'.mp3')
    if not alt.exists():subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(dest),'-c:a','libmp3lame','-q:a','5',str(alt)],check=True)
    return {'id':name,'kind':'audio','author':'Kenney','pack':pack,'source':'https://kenney.nl/assets/'+pack,'download':url,'original':file,'license':'CC0-1.0','local':dest.name,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'fallback':alt.name}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    for r in pool.map(audio,specs.items()):records.append(r);print(r['id'],flush=True)
sources={
'impact':('hit-animation-frame-by-frame-1.png',4,128,None),
'critical':('hit-animation-2-frame-by-frame-1.png',4,128,None),
'burst':('2d-explosion-animations-2-frame-by-frame/Free Explosion Animations 2/3.png',8,96,None),
'dissolve':('2d-explosion-animations-2-frame-by-frame/Free Explosion Animations 2/4.png',8,96,('#324d40','#93baa0')),
'containment':('hit-animation-frame-by-frame-1.png',4,128,('#284954','#a0d7d9')),
'heat':('2d-explosion-animations-2-frame-by-frame/Free Explosion Animations 2/2.png',8,96,('#704336','#e9a86b')),
'reward-flower':('hit-animation-2-frame-by-frame-1.png',4,192,('#806337','#f3df9c'))}
for name,(file,cols,size,palette) in sources.items():
    src=Image.open(cache/file).convert('RGBA');cell=src.width//cols;dst=Image.new('RGBA',(size*cols,size*cols))
    for i in range(cols*cols):
        tile=src.crop((i%cols*cell,i//cols*cell,(i%cols+1)*cell,(i//cols+1)*cell)).resize((size,size),Image.Resampling.LANCZOS)
        if palette:
            color=ImageOps.colorize(ImageOps.grayscale(tile),*palette).convert('RGBA');color.putalpha(tile.getchannel('A'));tile=color
        dst.paste(tile,(i%cols*size,i//cols*size))
    dest=out/(name+'.webp');dst.save(dest,lossless=True,method=6)
    slug='2d-explosion-animations-2-frame-by-frame' if 'explosion' in file else ('hit-animation-2-frame-by-frame' if '-2-' in file else 'hit-animation-frame-by-frame')
    evidence=root/'auditoria/fontes120'/ (slug+'.html');assert 'CC0' in evidence.read_text(encoding='utf-8')
    (licenses/(slug+'.txt')).write_text('Author: Sinestesia / Sinestesia Studio\nTitle: '+slug+'\nSource: https://opengameart.org/content/'+slug+'\nLicense selected: CC0 1.0\nhttps://creativecommons.org/publicdomain/zero/1.0/\nOriginal source HTML and download SHA256 retained in auditoria/fontes120. Resized / recolored by IMUnoDEF.\n',encoding='utf-8')
    records.append({'id':name,'kind':'atlas','author':'Sinestesia','source':'https://opengameart.org/content/'+slug,'original':file,'license':'CC0-1.0','local':dest.name,'cols':cols,'frames':cols*cols,'size':size,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'adaptation':'LANCZOS resize'+(' + biological palette' if palette else '')})
(out/'manifest.json').write_text(json.dumps(records,indent=2),encoding='utf-8')
(root/'auditoria/fontes120/mirrors.json').write_text(json.dumps(repos,indent=2),encoding='utf-8')
contact=Image.new('RGB',(7*240,240),(24,38,42));d=ImageDraw.Draw(contact)
for j,r in enumerate([r for r in records if r['kind']=='atlas']):
    im=Image.open(out/r['local']);s=r['size'];i=3 if r['cols']==4 else 15;tile=im.crop((i%r['cols']*s,i//r['cols']*s,(i%r['cols']+1)*s,(i//r['cols']+1)*s)).resize((210,210));contact.paste(tile,(240*j,0),tile);d.text((240*j,215),r['id'],fill='white')
contact.save(root/'auditoria/fontes120/selection.png')
print('Prepared',len(records),'assets',sum(p.stat().st_size for p in out.glob('*') if p.is_file()),'bytes',flush=True)
