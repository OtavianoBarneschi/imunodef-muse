const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const pw=require(process.env.QA_PLAYWRIGHT||path.join(require('node:os').tmpdir(),'imunodef-qa/node_modules/playwright'));
const url=process.env.QA_URL||'http://127.0.0.1:4173';
const out=process.env.QA_OUT||'auditoria/v133';
const dimensions=[[1366,768],[844,390],[568,320]];
const fixture=require('./fixtures/v127-stars.json');
const rows=[];
fs.mkdirSync(path.join(out,'capturas'),{recursive:true});
const fixed='2026-11-07T16:00:00Z';

async function ready(page,mobile){
  await page.goto(url,{waitUntil:'load'});
  await page.waitForFunction(()=>window.defenderApp);
  a.equal(await page.evaluate(()=>Defender.VERSION),'V'+require('../package.json').version.split('.').slice(0,2).join('.'));
  if(mobile){
    const entry=page.locator('#entry126 button');
    if(await entry.isVisible())await entry.click();
  }
  await page.waitForFunction(()=>!Defender.Mobile126.blocked);
}
async function geometry(page,locator,width,height){
  const rect=await page.locator(locator).boundingBox();
  a.ok(rect&&rect.x>=-1&&rect.y>=-1&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1,`${locator} fora de ${width}x${height}: ${JSON.stringify(rect)}`);
  return rect;
}
async function testCase(browser,engine,width,height){
  const mobile=width<1000,tag=`${engine}-${width}x${height}`;
  const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,...(engine!=='firefox'?{isMobile:mobile}:{}),locale:'pt-BR'});
  // Firefox headless on Windows uses the desktop display size on native fullscreen.
  if(engine==='firefox'&&mobile)await context.addInitScript(()=>{
    Element.prototype.requestFullscreen=()=>Promise.reject(new Error('Fullscreen indisponível em QA'));
  });
  let page=await context.newPage();
  const failures=[];
  const watch=p=>{
    p.on('pageerror',e=>failures.push(e.message));
    p.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/'))failures.push(r.url());});
  };
  watch(page);
  context.setDefaultTimeout(10000);
  const shots=[];
  const shot=async name=>{
    if(engine!=='chromium')return;
    const file=`capturas/${tag}-${name}.png`;
    await page.screenshot({path:path.join(out,file)});
    shots.push(file);
  };
  try{
    await page.clock.setFixedTime(new Date(fixed));
    await ready(page,mobile);
    await page.evaluate(raw=>{
      const D=Defender,p=D.Save.validate(raw);
      p.stage=1;p.mode='normal';
      D.Economy.credit(p,1000);
      D.buyUpgrade(p,'strength');
      D.buyUpgrade(p,'feverPower');
      p.hardWins[4]=true;p.red={earned:1,available:1,invested:0};
      D.buyRed(p,'thermoHeal');
      defenderApp.profile=D.Save.validate(p);D.Save.write(p);defenderApp.ui.home();
    },fixture);

    await page.locator('[data-stage="1"]').click();
    const hard=page.locator('[data-popup-mode="hard"]'),normal=page.locator('[data-popup-mode="normal"]');
    const play=page.locator('[data-popup-play]');
    const aura=()=>play.evaluate(el=>{const s=getComputedStyle(el,'::after');return {name:s.animationName,opacity:Number(s.opacity)};});
    a.match(await hard.locator('img').getAttribute('src'),/estrela_vermelha/);
    a.match(await play.textContent(),/Iniciar/);
    a.equal(await hard.getAttribute('aria-pressed'),'true');
    a.equal((await aura()).name,'severe-aura133');
    a.equal(await page.locator('[data-popup-play]').textContent(),'Infecção Severa');
    await geometry(page,'.stage-popup',width,height);
    await shot('severa-aura');
    await normal.click();
    await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('[data-popup-play]'),'::after').opacity)===0);
    a.equal((await aura()).name,'none');
    await shot('normal-sem-aura');
    await hard.click();
    await page.emulateMedia({reducedMotion:'reduce'});
    a.equal((await aura()).name,'none');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await play.click();
    await page.evaluate(()=>{
      const g=defenderApp.game;
      g.shooting=false;g.hurtWall=()=>{};
      for(let i=0;g.spawned<g.schedule.length&&g.state==='running'&&i<2500;i++)g.update(.05);
      if(g.spawned!==g.schedule.length)throw Error('Agenda de vitória incompleta: '+g.state+' '+g.time+' '+g.spawned);
      for(const e of g.enemies)g.hurtEnemy(e,1e9,0,false,false,true);
      if(!g.finish(true))throw Error('Vitória não registrada');
    });
    const values=page.locator('[data-count133]');
    await page.waitForFunction(()=>{
      const nodes=[...document.querySelectorAll('.reward-counting133 [data-count133]')];
      return nodes.length===2&&nodes.every(n=>{const v=Number(n.textContent.replace(/[^0-9]/g,''));return v>Number(n.dataset.count133)*.4&&v<Number(n.dataset.count133);});
    });
    await shot('recompensas-durante');
    await page.waitForFunction(()=>document.querySelector('.reward-complete133'));
    a.deepEqual(await values.allTextContents(),['+110','+22']);
    await shot('recompensas-final');
    const total=await page.evaluate(()=>[defenderApp.profile.gold,defenderApp.profile.fragments.earned,defenderApp.profile.red.earned]);
    await page.locator('[data-result-action="home"]').last().click();
    a.deepEqual(await page.evaluate(()=>[defenderApp.profile.gold,defenderApp.profile.fragments.earned,defenderApp.profile.red.earned]),total);

    await page.getByRole('button',{name:'Talentos',exact:true}).click();
    const refunds=page.locator('.refund-actions133 button');
    a.deepEqual(await refunds.allTextContents(),['Resgatar nutrientes','Resgatar imunidades','Resgatar Adaptações']);
    for(const i of [0,1,2]){
      const box=await geometry(page,`.refund-actions133 button:nth-child(${i+1})`,width,height);
      a.ok(box.height>=44);
      a.equal(await refunds.nth(i).locator('img').evaluate(img=>img.complete&&img.naturalWidth>0),true);
    }
    await shot('talentos-resgates');
    await refunds.nth(1).click();
    a.match(await page.locator('#refund-title').textContent(),/Imunidades\?$/);
    await page.locator('[data-action="confirm-refund"]').click();
    a.deepEqual(await page.evaluate(()=>[defenderApp.profile.levels.feverPower,defenderApp.profile.red.invested,defenderApp.profile.levels.strength]),[0,1,1]);

    await page.evaluate(()=>{
      const D=Defender,app=defenderApp,p=app.profile;
      p.mode='normal';p.stage=1;
      for(let i=0;i<3;i++){
        app.game=new D.Battle(p,app.event);
        app.game.hurtWall(1e6);
      }
    });
    await page.locator('.recovery-notice133').waitFor();
    a.match(await page.locator('.recovery-notice133').innerText(),/Nutrientes ×2/);
    a.equal(await page.locator('.recovery-badge133 time').textContent(),'03:00');
    await page.waitForTimeout(380);
    await shot('recuperacao-ativacao');
    await page.waitForFunction(()=>document.querySelector('.outcome')?.dataset.step==='3');
    await page.waitForTimeout(430);
    const map=page.locator('[data-result-action="home"]').last();
    await map.focus();
    await map.press('Enter');
    await geometry(page,'.campaign-header .recovery-badge133',width,height);
    await shot('recuperacao-mapa');
    await page.clock.setFixedTime(new Date(Date.parse(fixed)+45000));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    a.equal(await page.locator('.recovery-badge133 time').textContent(),'02:15');
    await page.reload();
    await page.waitForFunction(()=>window.defenderApp);
    a.equal(await page.locator('.recovery-badge133 time').textContent(),'02:15');
    await page.close();
    page=await context.newPage();
    watch(page);
    await page.clock.setFixedTime(new Date(Date.parse(fixed)+71000));
    await ready(page,mobile);
    a.equal(await page.locator('.recovery-badge133 time').textContent(),'01:49');
    a.equal(await page.evaluate(()=>defenderApp.profile.history.recovery.expiresAt),Date.parse(fixed)+180000);
    await page.locator('[data-stage="5"]').click();
    await page.locator('[data-popup-play]').click();
    await geometry(page,'.hud-top .recovery-badge133',width,height);
    await shot('recuperacao-hud');

    await page.evaluate(()=>{
      const g=defenderApp.game;
      g.shooting=false;g.hurtWall=()=>{};
      for(let i=0;!g.enemies.some(Defender.isBossEnemy)&&g.state==='running'&&i<2500;i++)g.update(.05);
      const boss=g.enemies.find(Defender.isBossEnemy);
      if(!boss)throw Error('Biofilme ausente: '+g.state+' '+g.stage+' '+g.time);
      boss.x=745;boss.y=337;
      g.hurtEnemy(boss,1e9,0,false,false,true);
      for(let i=0;i<3;i++)g.update(.05);
      g.pause();
    });
    a.equal(await page.evaluate(()=>defenderApp.game.effects.some(e=>e.type==='biofilmSplit')),true);
    await shot('biofilme-fragmentacao');
    await page.evaluate(()=>{
      const g=defenderApp.game;g.resume();
      for(let i=0;g.biofilmSplit&&g.state==='running'&&i<20;i++)g.update(.05);
      if(g.biofilmSplit)throw Error('Fragmentação pendente: '+g.state+' '+g.time);
      g.pause();
    });
    a.equal(await page.evaluate(()=>defenderApp.game.enemies.filter(e=>e.summoned).length),15);
    await shot('biofilme-15-bacilos');
    await page.clock.setFixedTime(new Date(Date.parse(fixed)+180000));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.locator('.recovery-badge133').waitFor({state:'detached'});
    const credited=await page.evaluate(()=>{
      const g=defenderApp.game;g.resume();g.finish(false);
      return [defenderApp.profile.gold,defenderApp.profile.fragments.earned];
    });
    await page.locator('.outcome-skip').click();
    a.deepEqual(await page.locator('[data-count133]').allTextContents(),['+10','+1']);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(()=>defenderApp.ui.result(defenderApp.ui.resultData));
    await page.locator('.outcome-skip').waitFor({state:'hidden'});
    a.deepEqual(await page.locator('[data-count133]').allTextContents(),['+10','+1']);
    a.deepEqual(await page.evaluate(()=>[defenderApp.profile.gold,defenderApp.profile.fragments.earned]),credited);
    a.deepEqual(failures,[]);
    rows.push({engine,width,height,result:'PASS',screenshots:shots});
    console.log(tag,'PASS');
  } finally {await context.close();}
}

(async()=>{
  for(const engine of (process.env.QA_ENGINES||'chromium,webkit,firefox').split(',')){
    const browser=await pw[engine].launch();
    try{for(const [width,height] of dimensions)await testCase(browser,engine,width,height);}
    finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{
  fs.writeFileSync(path.join(out,'browser133.json'),JSON.stringify({
    realBrowserScreenshots:true,physicalDevices:false,clock:'Date injetada em navegador real',
    scenarios:'Perfil sintético; navegação e render reais; mortes, tempo de combate e relógio instrumentados. Firefox móvel exercita o fallback de tela cheia.',
    rows
  },null,2));
});
