const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {chromium, webkit} = require(process.env.QA_PLAYWRIGHT ||
  path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));
const url = process.env.QA_URL || 'http://127.0.0.1:4191/';
const output = process.env.QA_OUTPUT || path.join(__dirname, '../auditoria/v151');
const before = process.env.QA_BEFORE;
const stages = [5, 10, 16, 22];
const failures = [];
fs.mkdirSync(output, {recursive:true});

async function open(browser, target, {mobile = false, reduced = false} = {}) {
  const page = await browser.newPage({
    viewport: mobile ? {width:844,height:390} : {width:1280,height:800},
    hasTouch:mobile, deviceScaleFactor:mobile ? 2 : 1,
    reducedMotion:reduced ? 'reduce' : 'no-preference'
  });
  page.setDefaultTimeout(12000);
  await page.addInitScript(() => {
    localStorage.setItem('imunodef-intro-seen','1');
    localStorage.setItem('imunodef-music-v1','0');
  });
  page.on('pageerror', error => failures.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && response.url().includes('/assets/')) failures.push(response.url());
  });
  await page.route('**/api/endless/**', route => route.abort());
  await page.goto(target);
  await page.waitForFunction(() => window.defenderApp);
  if (mobile) {
    await page.evaluate(() => { Defender.Mobile126.requestPresentation=()=>{}; });
    await page.locator('#play126').click();
  } else {
    await page.mouse.click(1,1);
  }
  return page;
}

async function fixture(page, stage, {dense=false, hard=false, endless=false}={}) {
  return page.evaluate(async ({stage,dense,hard,endless}) => {
    const D=Defender, app=defenderApp;
    app.game=null;
    app.profile=D.newProfile();
    const profile=app.profile;
    profile.highestUnlocked=endless?22:stage;
    profile.stage=stage;
    profile.mode=endless?'endless':hard?'hard':'normal';
    for(let i=0;i<(endless?22:stage-Number(!hard));i++) profile.ratings[i]=3;
    profile.completed=profile.ratings.flatMap((n,i)=>n?[i+1]:[]);
    profile.yellow.earned=profile.yellow.available=profile.completed.length*3;
    profile.campaignCompleted=endless;
    app.start();
    const battle=app.game, tick=battle.update.bind(battle);
    battle.update=()=>{};
    battle.save=()=>true;
    if(dense) battle.hp=battle.initialMaxHp=battle.stats.maxHp=12000;
    await D.Assets.battle(D.region(stage).id,stage);
    await D.Assets.group(Object.keys(D.Assets.registry).filter(k=>k.startsWith('av120_')));
    const bossIndex=endless?battle.endless.positions[battle.endless.stages.indexOf(stage)]:
      battle.schedule.findIndex(D.isBossEnemy);
    const entry=battle.schedule[bossIndex];
    battle.spawned=Math.max(0,bossIndex-(dense?550:14));
    battle.time=entry.at-.012;
    tick(.02);
    const boss=battle.enemies.find(enemy=>D.isBossEnemy(enemy)&&(!endless||enemy.bossStage===stage));
    boss.x=710;boss.y=346;
    const others=battle.enemies.filter(e=>!D.isBossEnemy(e));
    others.forEach((enemy,i)=>{
      enemy.x=350+((i*107)%760);enemy.y=139+((i*131)%453);
      if (Math.abs(enemy.x-boss.x)<128&&Math.abs(enemy.y-boss.y)<115) enemy.x-=150;
    });
    app.aim=battle.aim={x:boss.x,y:boss.y};
    app.ui.hud();
    // Remove the spawn announcement before capturing a death in the middle of combat.
    document.getElementById('phase-intro142').hidden=true;
    if(D.BossDeath151) await D.Assets.load('boss151-'+stage);
    const kill=()=>battle.hurtEnemy(boss,boss.hp,0,true);
    window.fixture151={battle,app,boss,tick,kill};
    return {boss:boss.type,viewport:innerWidth,count:battle.enemies.length};
  },{stage,dense,hard,endless});
}

async function capture(page, stage, prefix) {
  const target = path.join(output,prefix+'-'+stage);
  fs.mkdirSync(target,{recursive:true});
  for(let i=0;i<(stage===5||stage===22?64:39);i++){
    const data=await page.evaluate(i=>{
      const {battle,app,tick,kill}=fixture151;
      if(i===7)kill();
      if(i>0)tick(1/30);
      app.renderer.draw(battle,app.profile,app.aim,null,performance.now()/1000);
      return document.getElementById('game').toDataURL('image/png').split(',')[1];
    },i);
    fs.writeFileSync(path.join(target,String(i).padStart(3,'0')+'.png'),Buffer.from(data,'base64'));
  }
}

async function live(page, stage, {dense=false, hard=false, endless=false}={}) {
  const initial=await fixture(page,stage,{dense,hard,endless});
  const observed=await page.evaluate(async () => {
    const {battle,app,boss,tick,kill}=fixture151, D=Defender;
    const firstTime=battle.time;
    const hadAudio=!!D.Audio.context;
    const file=D.BossDeath151.soundId(boss.bossStage||battle.stage);
    const buffer=hadAudio?await D.Audio.sample(file):null;
    const nativePlay=D.Audio.play.bind(D.Audio),events=[];
    const emit=battle.emit;
    let shots=0;
    battle.emit=(type,value)=>{if(type==='shoot')shots++;return emit(type,value);};
    // Make the first ordinary projectile occur inside the cosmetic hold.
    battle.shooting=true;
    battle.shotTimer=.005;
    D.Audio.play=(...args)=>{events.push(args[0]);return nativePlay(...args);};
    const nativePaint=D.BossDeath151.paint, costs=[], intervals=[];
    D.BossDeath151.paint=function(...args){
      if(!args[1])return nativePaint(...args);
      const start=performance.now();
      try {return nativePaint(...args);}
      finally {costs.push(performance.now()-start);}
    };
    const other=battle.enemies.find(e=>!D.isBossEnemy(e)),firstX=other.x,stateBefore=battle.state;
    const killsBefore=battle.kills;
    let afterImpact, afterSplit, earlyInput, paused, cooldown, resumedCue, duplicate, initialTime, previous=performance.now();
    let played=false;
    try {
      kill();initialTime=battle.time;
      kill();duplicate=battle.kills-killsBefore;
      afterImpact=D.BossDeath151.active(battle,performance.now()/1000);
      const initialCueCount=afterImpact.cues.length;
      const overlay=app.ui.overlay;
      earlyInput=!overlay.classList.contains('visible') && battle.cast('lightning',800,350,false);
      for(let i=0;i<30;i++){
        const now=await new Promise(requestAnimationFrame);
        intervals.push(now-previous);previous=now;
        if(buffer&&[...D.Audio.active].some(node=>node.buffer===buffer))played=true;
        tick(1/45);
        if(i===7){
          if(battle.biofilmSplit){
            const snapshot=battle.snapshot();
            const clone=new D.Battle(battle.profile,()=>{},snapshot);
            D.BossDeath151.prepare(clone);
            resumedCue=D.BossDeath151.active(clone,now/1000)?.cues.length || 0;
          }
          const oldState=battle.state;
          battle.state='paused';const t1=D.BossDeath151.active(battle,now/1000)?.time;
          const t2=D.BossDeath151.active(battle,(now+300)/1000)?.time;
          paused=t1===t2;battle.state=oldState;
        }
        if(i===24)afterSplit=battle.summonedTotal;
      }
      cooldown=battle.cooldowns.lightning;
      return {
        stateBefore, duplicate, elapsed:battle.time-firstTime, sameTick:initialTime===firstTime,
        earlyInput, cooldown, paused, resumedCue, afterSplit, initialCueCount, events, hadAudio, played,
        shotActivity:shots>0, moving:other.x!==firstX,
        costs, intervals, endingCues:D.BossDeath151.active(battle,performance.now()/1000)?.cues.length||0
      };
    }finally{
      D.BossDeath151.paint=nativePaint;D.Audio.play=nativePlay;battle.emit=emit;
    }
  });
  assert.equal(observed.stateBefore,'running');
  assert.equal(observed.duplicate,1);
  assert.equal(observed.sameTick,true);
  assert.equal(observed.earlyInput,true);
  assert.equal(observed.paused,true);
  assert.equal(observed.initialCueCount,1);
  assert.equal(observed.endingCues,1);
  assert(observed.cooldown>0&&observed.elapsed>.63);
  assert(observed.shotActivity&&observed.moving);
  assert(observed.events.includes('boss152-'+stage));
  if(observed.hadAudio)assert(observed.played,'A amostra do chefe precisa iniciar no mixer.');
  assert(!observed.events.includes('boss')&&!observed.events.includes('critical'));
  if(stage===5&&!endless){assert.equal(observed.afterSplit,15);assert.equal(observed.resumedCue,1);}
  if(endless)assert.equal(observed.afterSplit,0);
  const p95=values=>values.sort((a,b)=>a-b)[Math.floor(values.length*.95)];
  return {...initial,...observed,costs:undefined,intervals:undefined,
    paintP95Ms:p95(observed.costs),rafP95Ms:p95(observed.intervals)};
}

async function checkFinish(page, stage) {
  await fixture(page,stage);
  const promise=page.evaluate(async ()=>{
    const {battle,app,kill}=fixture151, D=Defender;
    kill();
    battle.state='victory';
    const t=performance.now()/1000;
    const delay=D.BossDeath151.finish(battle,t);
    const first=D.BossDeath151.active(battle,t).time;
    const later=D.BossDeath151.active(battle,t+.18).time;
    return {delay, continued:later>first, state:app.game.state};
  });
  const outcome=await promise;
  assert.equal(Math.round(outcome.delay),stage===22?1680:600);
  assert(outcome.continued);
  return outcome;
}

(async()=>{
  const report={};
  for(const engine of [chromium,webkit]){
    const browser=await engine.launch();
    try{
      const page=await open(browser,url);
      const desktop=[];
      for(const stage of stages){
        if(engine===chromium&&process.env.QA_RECORD==='1'){
          await fixture(page,stage);
          await capture(page,stage,'depois');
        }
        desktop.push(await live(page,stage));
      }
      const finish={cinema:await checkFinish(page,22),classic:await checkFinish(page,10)};
      await page.close();
      const compact=await open(browser,url,{mobile:true,reduced:engine===webkit});
      const mobile=await live(compact,22,{dense:true,hard:true});
      assert(mobile.count>=500);
      const endless=await live(compact,5,{endless:true});
      await compact.close();
      if(engine===chromium&&before&&process.env.QA_RECORD==='1'){
        const baseline=await open(browser,before);
        for(const stage of stages){await fixture(baseline,stage);await capture(baseline,stage,'antes');}
        await baseline.close();
      }
      report[engine.name()]={desktop,mobile,endless,finish};
    }finally{await browser.close();}
  }
  assert.deepEqual(failures,[]);
  fs.writeFileSync(path.join(output,'movimento.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
