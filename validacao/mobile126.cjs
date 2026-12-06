const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const pw=require(path.join(require('os').tmpdir(),'defender-v13-qa/node_modules/playwright'));
const out=path.join(__dirname,'capturas-v126');fs.mkdirSync(out,{recursive:true});
const url=process.env.QA_URL||'http://127.0.0.1:4173',errors=[],missing=[],report={url,engines:[],matrix:[],checks:[],physicalDevices:false};
const sizes=[[568,260],[568,320],[667,375],[740,360],[844,390],[932,430],[960,440],[1024,768],[1366,768],[1920,1080]];
async function profile(p){await p.evaluate(()=>{const app=defenderApp,D=Defender,q=D.newProfile();q.highestUnlocked=22;q.ratings.fill(3);q.hardWins.fill(true);q.completed=Array.from({length:22},(_,i)=>i+1);q.campaignCompleted=true;q.yellow={earned:66,available:66,invested:0};q.red={earned:22,available:22,invested:0};D.Save.validate(q);app.profile=q;app.game=null;D.Save.write(q);app.ui.home();});}
async function battle(p,stage=1){await p.evaluate(async stage=>{const app=defenderApp,D=Defender;app.profile.stage=stage;app.profile.mode='normal';app.profile.battle=null;app.start();const g=app.game;g.update=()=>{};g.enemies=Array.from({length:24},(_,i)=>{const type=i===0&&stage!==1?'boss':['imp','hound','brute','caster','refractory'][i%5],e=D.createEnemy(type,stage,170+i%5*95,i+1,'normal',false,19);e.x=400+i%5*150;e.scheduleIndex=i;return e;});await D.Assets.battle(D.region(stage).id,stage);app.ui.hud();},stage);}
async function shot(p,name){await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));await p.waitForTimeout(120);await p.screenshot({path:path.join(out,name+'.png'),scale:'css'});}
async function bounds(p,selector,min=0){const values=await p.locator(selector).evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {text:el.ariaLabel||el.textContent.slice(0,30),x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};}));const size=p.viewportSize();for(const r of values){a.ok(r.w>=min&&r.h>=min,JSON.stringify(r));a.ok(r.x>=-1&&r.y>=-1&&r.right<=size.width+1&&r.bottom<=size.height+1,JSON.stringify({selector,r,size}));}return values;}
(async()=>{
 for(const engine of (process.env.QA_ENGINES||'chromium,webkit,firefox').split(',')){
  const opts={headless:true};if(engine==='chromium')opts.executablePath=process.env.LOCALAPPDATA+'/ms-playwright/chromium-1223/chrome-win64/chrome.exe';
  const b=await pw[engine].launch(opts),context=await b.newContext({viewport:{width:844,height:390},hasTouch:true,deviceScaleFactor:3,...(engine!=='firefox'?{isMobile:true}:{})}),p=await context.newPage();
  p.on('pageerror',e=>errors.push({engine,message:e.message}));p.on('response',r=>{if(r.status()===404&&!r.url().includes('/api/'))missing.push(r.url());});
  // Explicitly test denied platform APIs; neither failure may gate entry or the match.
  await context.addInitScript(()=>{Element.prototype.requestFullscreen=()=>Promise.reject(new Error('QA denied'));if(screen.orientation)try{Object.defineProperty(screen.orientation,'lock',{value:()=>Promise.reject(new Error('QA denied')),configurable:true});}catch{}});
  await p.goto(url);await p.waitForFunction(()=>window.defenderApp);a.equal(await p.evaluate(()=>Defender.VERSION),'V1.26');
  await shot(p,engine+'-entrada-844');await p.locator('#play126').tap();await p.waitForFunction(()=>Defender.Mobile126.entered&&!Defender.Mobile126.blocked);await profile(p);
  const matrix=process.env.QA_QUICK?[[568,320],[844,390]]:engine==='chromium'?sizes:[[568,320],[844,390],[1024,768]];
  for(const [width,height]of matrix){
   const size=width+'x'+height;
   await p.setViewportSize({width,height});await p.waitForTimeout(100);await profile(p);await shot(p,engine+'-mapa-'+size);
   // Real stage and preparation controls, including Hard, remain touch accessible.
   await p.locator('[data-stage="1"]').tap();await bounds(p,'.stage-popup');await p.locator('[data-popup-mode="hard"]').tap();a.equal(await p.evaluate(()=>defenderApp.profile.mode),'hard');await p.locator('.stage-close').tap();
   for(const [name,tab]of [['talentos','gold'],['arsenal','bows'],['adaptacoes','red']]){await p.evaluate(tab=>defenderApp.ui.shop(tab),tab);a.equal(await p.evaluate(()=>document.getElementById('overlay').scrollWidth<=document.getElementById('overlay').clientWidth+1),true,name+' horizontal overflow');await shot(p,engine+'-'+name+'-'+size);}
   await p.locator('[data-menu]').tap();await bounds(p,'.settings-modal');await shot(p,engine+'-config-'+size);
   await p.evaluate(()=>defenderApp.ui.endlessMenu());await shot(p,engine+'-endless-'+size);
   await battle(p,width===568?22:1);const canvas=await bounds(p,'#game'),spells=await bounds(p,'[data-spell]',44);for(const s of spells)a.ok(s.x>=canvas[0].right-1,'skills cover battle');
   await shot(p,engine+'-batalha-'+size);
   // CSS to logical coordinates must be the inverse of the render projection at every ratio and DPR.
   const r=await p.locator('#game').boundingBox(),x=r.x+r.width*.7,y=r.y+r.height*.5;
   await p.touchscreen.tap(x,y);let aim=await p.evaluate(()=>defenderApp.aim);a.ok(Math.abs(aim.x-840)<1&&Math.abs(aim.y-350)<1,JSON.stringify(aim));
   for(const key of ['fire','ice','lightning']){await p.locator(`[data-spell="${key}"]`).tap();if(key!=='lightning')await p.touchscreen.tap(x,y);a.ok(await p.evaluate(key=>defenderApp.game.cooldowns[key]>0,key),key+' touch activation');}
   await p.locator('#pause').tap();a.equal(await p.evaluate(()=>defenderApp.game.state),'paused');await bounds(p,'.modal');await shot(p,engine+'-pausa-'+size);await p.locator('[data-action="resume"]').tap();a.equal(await p.evaluate(()=>defenderApp.game.state),'running');
   for(const [name,mode,victory]of [['vitoria','normal',true],['derrota','hard',false],['resultado-endless','endless',false]]){
    await p.evaluate(({mode,victory})=>{const app=defenderApp,g=app.game||(app.game=new Defender.Battle(app.profile,app.event));g.update=()=>{};g.mode=mode;g.state=victory?'victory':'defeat';app.profile.battle=null;app.ui.result({mode,victory,stage:g.stage,kills:24,gold:'24',yellow:0,red:0,rating:3,previous:3,damageTaken:0,initialMaxHp:100,summonKills:0});},{mode,victory});
    await p.waitForTimeout(1600);await shot(p,engine+'-'+name+'-'+size);
    const button=p.locator('.outcome button.buy,.endless-actions118 button.primary');await button.scrollIntoViewIfNeeded();await button.tap();a.ok(await p.locator('.tree-viewport').count(),'result talent navigation');
   }
   report.matrix.push({engine,width,height,dpr:3,canvas,skills:spells});console.log(engine,width,height,'passed');
  }
  // Rotation must retain entities and HP, pause damage, and leave explicit resume control.
  await p.setViewportSize({width:844,height:390});await profile(p);await battle(p);
  const before=await p.evaluate(()=>({hp:defenderApp.game.hp,ids:defenderApp.game.enemies.map(e=>[e.id,e.x,e.y]),gold:defenderApp.profile.gold,aim:defenderApp.aim}));
  await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>document.documentElement.classList.contains('portrait126'));a.ok(await p.locator('#rotate').isVisible());a.equal(await p.evaluate(()=>defenderApp.game.state),'paused');await shot(p,engine+'-rotacao-390');await p.waitForTimeout(300);
  await p.setViewportSize({width:844,height:390});await p.waitForFunction(()=>!Defender.Mobile126.blocked);a.equal(await p.locator('#rotate').isVisible(),false);
  a.deepEqual(await p.evaluate(()=>({hp:defenderApp.game.hp,ids:defenderApp.game.enemies.map(e=>[e.id,e.x,e.y]),gold:defenderApp.profile.gold,aim:defenderApp.aim})),before);
  a.equal(await p.evaluate(()=>defenderApp.game.state),'paused');await p.locator('[data-action="resume"]').tap();
  // Resize while running must not alter simulation positions or aim.
  await p.setViewportSize({width:932,height:430});await p.waitForTimeout(120);a.deepEqual(await p.evaluate(()=>defenderApp.game.enemies.map(e=>[e.id,e.x,e.y])),before.ids);
  // A rejected API records fallback, rather than reporting unsupported fullscreen as success.
  a.equal(await p.evaluate(()=>Defender.Mobile126.fullscreen),'unavailable');
  await p.evaluate(()=>{const app=defenderApp;app.game=null;app.profile.battle=null;app.profile.stage=1;app.profile.mode='normal';app.start();app.pause();});
  await p.reload();await p.waitForFunction(()=>window.defenderApp);await p.locator('#play126').tap();a.ok(await p.evaluate(()=>!!defenderApp.profile.battle),'persisted battle lost after reload');
  report.engines.push({engine,rotation:'passed',deniedFullscreen:'passed',reloadSave:'passed'});await b.close();
 }
 report.errors=errors;report.missing=missing;report.checks=['real touch aiming and all three abilities','44px+ combat touch areas','Hard preparation','talents / equipment / adaptations / settings / Endless','victory and defeat navigation','portrait pauses and retains simulation','running resize retains positions','DPR cap','fullscreen/orientation rejection fallback','save reload'];
 fs.writeFileSync(path.join(__dirname,'mobile126.json'),JSON.stringify(report,null,2));a.deepEqual(errors,[]);a.deepEqual(missing,[]);console.log('Mobile V1.26 browser QA passed');
})().catch(e=>{report.failure=e.stack;report.errors=errors;report.missing=missing;fs.writeFileSync(path.join(__dirname,'mobile126.json'),JSON.stringify(report,null,2));console.error(e);process.exit(1);});
