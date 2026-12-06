const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {chromium, webkit} = require(process.env.QA_PLAYWRIGHT ||
  path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));

const url = process.env.QA_URL || 'http://127.0.0.1:4195/';
const report = [];
const map = 'biologic-love';
const normal = 'microscopic-combat';
const boss = 'immune-response';
const severe = 'infeccao-severa';
const shadow = 'shadow-protocol';

async function playhead(page, track) {
  await page.waitForFunction(track => {
    const player = window.testMusic?.player;
    return Defender.Soundtrack142.track === track && player?.currentSrc.includes('/' + track + '.mp3') &&
      !player.paused && !player.seeking && player.readyState >= 3 && player.currentTime > 0.05;
  }, track).catch(async error => {
    const details = await page.evaluate(() => {
      const p = window.testMusic?.player;
      return {track:Defender.Soundtrack142.track, view:defenderApp.ui.lastView,
        state:defenderApp.game?.state, src:p?.currentSrc, time:p?.currentTime, ready:p?.readyState,
        paused:p?.paused, mediaError:p?.error?.message};
    });
    throw new Error(JSON.stringify(details), {cause:error});
  });
  return page.evaluate(() => window.testMusic.player.currentTime);
}

async function measure(page, track) {
  const start = await playhead(page, track);
  await page.waitForFunction(start => {
    const {player, analyser, samples} = window.testMusic;
    if (analyser) analyser.getFloatTimeDomainData(samples);
    return player.currentTime >= start + .35 && (!analyser || samples.some(sample => Math.abs(sample) > .0005));
  }, start);
  return page.evaluate(() => window.testMusic.player.currentTime);
}

async function stage(page, number, mode = 'normal') {
  const node = page.locator('[data-stage="' + number + '"]');
  if (!await node.isVisible()) {
    const region = await page.evaluate(number => Defender.region(number).name, number);
    await page.getByRole('navigation',{name:'Regiões'}).getByRole('button',{name:region,exact:true}).click();
  }
  await node.click();
  const play = page.locator('[data-popup-play]');
  await play.waitFor();
  await page.locator('[data-popup-mode="' + mode + '"]').click();
  if (mode === 'hard') await playhead(page, number % 2 === 0 ? shadow : severe);
  await play.click();
}

async function defeat(page) {
  const position = await page.evaluate(() => {
    const game = defenderApp.game;
    game.hp = 0;
    const position = window.testMusic.player.currentTime;
    if (!game.finish(false)) throw Error('A derrota de teste não foi registrada.');
    return position;
  });
  await page.waitForFunction(() => window.testMusic.player.paused);
  await page.locator('.outcome[data-step="3"]').waitFor();
  // A tela libera os botões 350 ms depois de mostrar as ações.
  await page.waitForTimeout(400);
  return position;
}

async function resumeNear(page, track, position) {
  const resumed = await playhead(page, track);
  assert.ok(resumed >= position - .12 && resumed <= position + .85, JSON.stringify({track, position, resumed}));
  return resumed;
}

(async () => {
  const cases = process.env.QA_CHROMIUM_ONLY ? [[chromium,false]] : [[chromium,false],[webkit,true]];
  for (const [engine, mobile] of cases) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({viewport: mobile ? {width:844,height:390} : {width:1450,height:800},hasTouch:mobile});
      const errors = [];
      page.setDefaultTimeout(25000);
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => {
        localStorage.setItem('imunodef-intro-seen','1');
        const probes = new WeakMap();
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function () {
          window.testMusic = probes.get(this) || {player:this};
          return play.call(this);
        };
        const context = window.AudioContext || window.webkitAudioContext;
        if (context) {
          const createSource = context.prototype.createMediaElementSource;
          context.prototype.createMediaElementSource = function (player) {
            const source = createSource.call(this, player);
            const analyser = this.createAnalyser();
            source.connect(analyser);
            probes.set(player, {player, analyser, samples:new Float32Array(analyser.fftSize)});
            return source;
          };
        }
      });
      await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
      await page.waitForFunction(() => window.defenderApp);
      assert.equal(await page.evaluate(() => Defender.VERSION), 'V1.56');
      if (mobile) {
        await page.evaluate(() => { Defender.Mobile126.requestPresentation = () => {}; });
        await page.locator('#play126').tap();
      } else {
        await page.mouse.click(1,1);
      }
      const mapPosition = await measure(page,map);
      await page.evaluate(() => defenderApp.openShop());
      await page.locator('.heroic-talents121').waitFor();
      assert.ok(await playhead(page,map) >= mapPosition);
      await page.evaluate(() => defenderApp.home());
      assert.equal(await page.evaluate(() => defenderApp.profile.highestUnlocked), 1);
      await stage(page,1);
      await playhead(page,normal);
      await page.evaluate(() => { window.testMusic.player.currentTime = 12; });
      await measure(page,normal);
      const normalFirst = await defeat(page);
      assert.ok(normalFirst >= 12);
      await page.locator('[data-result-action="retry"]').click();
      const normalRetry = await resumeNear(page,normal,normalFirst);
      await measure(page,normal);
      const normalLast = await defeat(page);
      await page.locator('[data-result-action="home"]').click();
      await playhead(page,map);

      await page.evaluate(() => {
        const p = defenderApp.profile;
        p.highestUnlocked = 11;
        p.ratings.splice(0,10,3,3,1,1,3,1,1,1,1,3);
        p.completed = Array.from({length:10}, (_,index) => index+1);
        defenderApp.home();
      });

      await stage(page,5);
      const bossStart = await playhead(page,boss);
      assert.ok(bossStart < .85);
      await page.evaluate(() => { window.testMusic.player.currentTime = 21; });
      await measure(page,boss);
      const bossFirst = await defeat(page);
      assert.ok(bossFirst >= 21);
      await page.locator('[data-result-action="retry"]').click();
      const bossRetry = await resumeNear(page,boss,bossFirst);
      await measure(page,boss);
      const bossLast = await defeat(page);
      await page.locator('[data-result-action="home"]').click();

      await stage(page,1);
      const normalReturn = await resumeNear(page,normal,normalLast);
      await defeat(page);
      await page.locator('[data-result-action="home"]').click();
      await stage(page,5);
      const bossReturn = await resumeNear(page,boss,bossLast);
      await defeat(page);
      await page.locator('[data-result-action="home"]').click();

      const rotation = [];
      for (const [number, track] of [[2,'organic-defense'], [3,'pulse-of-the-frontier'],
        [4,'microscopic-discovery'], [6,'pulse-of-the-frontier-alt'], [7,'microscopic-defenders'], [8,normal]]) {
        await stage(page,number);
        await measure(page,track);
        rotation.push({number,track});
        await defeat(page);
        await page.locator('[data-result-action="home"]').click();
      }

      await stage(page,1,'hard');
      assert.equal(await page.evaluate(() => defenderApp.game.mode), 'hard');
      await playhead(page,severe);
      await page.evaluate(() => { window.testMusic.player.currentTime = 18; });
      await measure(page,severe);
      const severeFirst = await defeat(page);
      assert.ok(severeFirst >= 18);
      await page.locator('[data-result-action="home"]').click();
      await stage(page,5,'hard');
      const severeBoss = await resumeNear(page,severe,severeFirst);
      await defeat(page);
      await page.locator('[data-result-action="home"]').click();

      await stage(page,2,'hard');
      assert.equal(await page.evaluate(() => defenderApp.game.mode), 'hard');
      await playhead(page,shadow);
      await page.evaluate(() => { window.testMusic.player.currentTime = 15; });
      await measure(page,shadow);
      const shadowFirst = await defeat(page);
      assert.ok(shadowFirst >= 15);
      await page.locator('[data-result-action="home"]').click();
      const bossNode = page.locator('[data-stage="10"]');
      const region = await page.evaluate(() => Defender.region(10).name);
      await page.getByRole('navigation',{name:'Regiões'}).getByRole('button',{name:region,exact:true}).click();
      await bossNode.click();
      await playhead(page,shadow);
      await page.keyboard.press('Escape');
      await page.locator('.stage-popup').waitFor({state:'detached'});
      await playhead(page,map);
      await stage(page,10,'hard');
      assert.deepEqual(await page.evaluate(() => [defenderApp.game.stage, defenderApp.game.mode]), [10,'hard']);
      const shadowBoss = await resumeNear(page,shadow,shadowFirst);
      assert.deepEqual(errors,[]);
      const mixer = await page.evaluate(() => window.testMusic.analyser ? 'web-audio' : 'native');
      const row = {engine:engine.name(), mobile, mixer, mapPosition, normalFirst, normalRetry, normalLast, normalReturn,
        bossStart, bossFirst, bossRetry, bossLast, bossReturn, rotation, severeFirst, severeBoss, shadowFirst, shadowBoss};
      report.push(row);
      console.log(row);
    } finally { await browser.close(); }
  }
  if (process.env.QA_OUTPUT) fs.writeFileSync(process.env.QA_OUTPUT, JSON.stringify({url,report},null,2));
})().catch(error => { console.error(error); process.exitCode = 1; });
