const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {chromium, webkit} = require(process.env.QA_PLAYWRIGHT ||
  path.join(os.tmpdir(), 'imunodef-animation-qa/node_modules/playwright'));

const output = process.env.QA_OUTPUT || path.join(__dirname, '../auditoria/v159');
const online = process.env.QA_URL;
const biomes = [
  {stage:1, slug:'pele', name:'Pele', art:'pele_ferida'},
  {stage:6, slug:'intestino', name:'Intestino', art:'intestino'},
  {stage:11, slug:'pulmoes', name:'Pulmões', art:'pulmoes'},
  {stage:17, slug:'coracao', name:'Coração', art:'coracao'},
];
fs.mkdirSync(output, {recursive:true});

async function browserFixture(browser, mobile, target, updated) {
  const page = await browser.newPage({
    viewport: mobile ? {width:844,height:390} : {width:1280,height:800},
    hasTouch:mobile,
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if(response.status()>=400 && /\/(assets|src)\//.test(new URL(response.url()).pathname))
      errors.push(response.url()+' '+response.status());
  });
  await page.addInitScript(() => {
    localStorage.setItem('imunodef-intro-seen','1');
    localStorage.setItem('imunodef-music-v1','0');
  });
  await page.goto(target+'?qa='+Date.now());
  await page.waitForFunction(() => window.defenderApp);
  await page.addStyleTag({content:"#toast { visibility: hidden !important }"});
  assert((await page.title()).includes(updated ? 'V1.59' : 'V1.56'));
  if(mobile){
    await page.evaluate(() => {Defender.Mobile126.requestPresentation=()=>{};});
    await page.locator('#play126').click();
  }
  await page.evaluate(()=>{
    const {newProfile}=Defender;
    const p=newProfile();
    p.highestUnlocked=17;
    p.ratings.fill(3,0,16);
    p.completed=Array.from({length:16},(_,i)=>i+1);
    p.yellow.available=p.yellow.earned=48;
    defenderApp.profile=p;
    defenderApp.ui.home();
  });
  return {page,errors};
}

async function examine(browser,mobile,target,updated,record){
  const {page,errors}=await browserFixture(browser,mobile,target,updated);
  const results=[];
  try{
    for(const biome of biomes){
      await page.getByRole('navigation',{name:'Regiões'}).getByRole('button',{name:biome.name,exact:true}).click();
      assert(await page.getByRole('heading',{name:biome.name,exact:true}).isVisible());
      const image=await page.evaluate(async ({stage,updated})=>{
        const D=Defender;
        const img = await D.Assets.load(D.Assets.regions[D.region(stage).id]);
        const map=document.querySelector('.campaign-screen');
        const board=map.querySelector('.map-board');
        return {
          art:img?.currentSrc,
          carrier:(updated?getComputedStyle(map):getComputedStyle(board)).backgroundImage,
          header:getComputedStyle(map.querySelector('.campaign-header')).backgroundImage
        };
      }, {stage:biome.stage,updated});
      assert(image.carrier.includes('/'+biome.art+'.webp'));
      assert.equal(image.header==='none',updated);
      const stem=biome.slug+'-'+(mobile?'movel':'desktop')+'-'+(updated?'depois':'antes');
      if(record) await page.screenshot({path:path.join(output,'mapa-'+stem+'.png')});
      await page.locator('[data-stage="'+biome.stage+'"]').click();
      await page.locator('[data-popup-mode="normal"]').click();
      await page.locator('[data-popup-play]').click();
      await page.waitForFunction(stage=>defenderApp.game?.stage===stage&&defenderApp.game?.state==='running',biome.stage);
      const test=await page.evaluate(async ({stage,updated})=>{
        const D=Defender,app=defenderApp,b=app.game,tick=b.update.bind(b);
        b.update=()=>{};
        await D.Assets.battle(D.region(stage).id,stage);
        for(let i=0;i<12;i++)tick(1/60);
        document.getElementById('phase-intro142').hidden=true;
        const render=()=>app.renderer.draw(b,app.profile,app.aim,null,performance.now()/1000);
        const c=app.renderer.c;
        const sx=c.canvas.width/1200,sy=c.canvas.height/700;
        const strip=()=>c.getImageData(Math.round(12*sx),Math.round(118*sy),Math.round(128*sx),Math.round(45*sy)).data;
        render();
        const before=strip();
        for(let i=0;i<32;i++)tick(1/60);
        render();
        const moved=strip().some((n,i)=>n!==before[i]);
        let damage=false, response=false;
        if(updated){
          const initial=b.hp;
          const beforeImpact=strip();
          b.hurtWall(b.stats.maxHp*.20,150);
          b.shake=0;
          render();
          response=strip().some((n,i)=>n!==beforeImpact[i]);
          damage=initial>b.hp;
          b.hp=initial;b.damageTaken=0;b.effects.length=0;b.texts.length=0;b.shake=0;
          render();
        }
        return {stage,moved,damage,response,animation:!!D.LivingBarrier,bossAsset:D.Assets.registry['boss151-10'].file};
      },{stage:biome.stage,updated});
      assert.equal(test.animation,updated);
      assert.equal(test.bossAsset,'chefes151/10.webp');
      if(updated)assert(test.moved&&test.damage&&test.response,JSON.stringify(test));
      if(record) await page.screenshot({path:path.join(output,'barreira-'+stem+'.png')});
      await page.evaluate(()=>{
        defenderApp.game.abandon();
        defenderApp.game=null;
        defenderApp.ui.home();
      });
      results.push({biome:biome.slug, ...test});
    }
    assert.deepEqual(errors,[]);
    return results;
  }finally{
    await page.close();
  }
}

async function serve(root,port) {
  const host=spawn(process.execPath,['server.cjs'],{cwd:root,env:{...process.env,PORT:String(port)},windowsHide:true,stdio:'ignore'});
  const url='http://127.0.0.1:'+port+'/';
  for(let i=0;i<30;i++){
    if(await fetch(url).then(r=>r.ok).catch(()=>false))return {host,url};
    await new Promise(r=>setTimeout(r,150));
  }
  host.kill();
  throw Error('Servidor de QA indisponível.');
}
(async()=>{
  const servers=[];
  try{
    let target=online;
    if(!target){
      const next=await serve(path.join(__dirname,'..'),4371);
      servers.push(next.host); target=next.url;
      const base=await serve(path.join(__dirname,'../../DEFENDER V1.56'),4372);
      servers.push(base.host);
      const browser=await chromium.launch();
      try{await examine(browser,false,base.url,false,true);}finally{await browser.close();}
    }
    const plan=online?[[chromium,false]]:[[chromium,false],[chromium,true],[webkit,true]];
    const report=[];
    for(const [engine,mobile] of plan){
      const browser=await engine.launch();
      try{
        const results=await examine(browser,mobile,target,true,!online&&engine===chromium);
        report.push({engine:engine.name(),mobile,results});
      }finally{await browser.close();}
    }
    const evidence={target,report};
    fs.writeFileSync(path.join(output,online?'producao.json':'navegador.json'),JSON.stringify(evidence,null,2)+'\n');
    console.log(JSON.stringify(evidence));
  }finally{servers.forEach(server=>server.kill());}
})().catch(error=>{console.error(error);process.exitCode=1;});
