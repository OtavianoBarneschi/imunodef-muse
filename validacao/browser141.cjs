
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { chromium } = require(process.env.QA_PLAYWRIGHT ||
  path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));
const before = process.env.QA_BEFORE || 'http://127.0.0.1:4182/';
const preview = process.env.QA_URL || 'http://127.0.0.1:4185/';
const folder = process.env.QA_OUTPUT || path.join(os.tmpdir(), 'imunodef-v141-qa');
fs.mkdirSync(folder, { recursive: true });

const report = {};
const perf = {};
const failures = [];

async function capture(page, name) {
  await page.evaluate(() => Promise.all(
    Array.from(document.images, image => image.decode().catch(() => {}))
  ));
  await page.screenshot({ path: path.join(folder, name + '.png'), scale: 'css' });
}
async function open(browser, url, size, touch = false) {
  const page = await browser.newPage({ viewport: size, isMobile: touch, hasTouch: touch });
  page.setDefaultTimeout(9000);
  await page.addInitScript(() => localStorage.setItem('imunodef-intro-seen', '1'));
  page.on('pageerror', error => failures.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && response.url().includes('/assets/')) failures.push(response.url());
  });
  // Baseline localhost can normally use the production ranking. Keep QA entirely local.
  await page.route('**/*', route => {
    const target = new URL(route.request().url());
    if (target.origin === new URL(url).origin && !target.pathname.startsWith('/api/endless/')) {
      return route.continue();
    }
    failures.push('Unexpected request: ' + target.href);
    return route.abort();
  });
  await page.goto(url);
  await page.waitForFunction(() => window.defenderApp);
  return page;
}

async function scene(page, stage) {
  await page.evaluate(stage => {
    const D = Defender;
    const app = defenderApp;
    app.game = null;
    app.profile = D.newProfile();
    app.profile.stage = stage;
    app.profile.highestUnlocked = stage;
    app.ui.home();
  }, stage);
  await page.locator('[data-stage="' + stage + '"]').click();
  await page.locator('[data-popup-play]').click();
  return page.evaluate(async stage => {
    const D = Defender;
    const app = defenderApp;
    app.game.update = () => {};
    await D.Assets.battle(D.region(stage).id, stage);
    await D.Assets.group(Object.keys(D.Assets.registry).filter(key => key.startsWith('av120_')));
    app.profile.battle = null;
    let lastShot = -Infinity;
    const game = app.game = new D.Battle(app.profile, (type, value) => {
      if (type === 'shoot') lastShot = game.time;
      app.event(type, value);
    });
    const update = game.update.bind(game);
    game.update = () => {};
    game.aim = app.aim = { x: 800, y: 350 };
    // A shared deterministic display fixture. HP holds the phase 5 scene long enough for comparison.
    game.rngState = 141392;
    game.shooting = true;
    if (stage === 5) game.hp = game.initialMaxHp = game.stats.maxHp = 1000;
    game.time = 0;
    for (let i = 0; i < 1600; i++) {
      if (stage === 1 && game.time > 5) {
        const first = game.enemies.find(enemy => !enemy.dead);
        if (first) game.aim = app.aim = { x: first.x, y: first.y };
      }
      update(.02);
      if (stage === 5 && game.enemies.some(enemy => D.isBossEnemy(enemy) && enemy.x < 930)) {
        const boss = game.enemies.find(D.isBossEnemy);
        app.aim = game.aim = { x: boss.x, y: boss.y };
        break;
      }
      if (stage === 1 && game.time >= 8 && game.time - lastShot < .1 && game.arrows.length &&
        game.effects.some(effect => effect.type === 'hit')) break;
    }
    app.ui.hud();
    return { stage, state: game.state, time: game.time, arrows: game.arrows.length,
      hit: game.effects.some(effect => effect.type === 'hit'), enemies: game.enemies.length,
      bosses: game.enemies.filter(D.isBossEnemy).length, failedAssets: D.Assets.status().failed };
  }, stage);
}

async function measure(page) {
  return page.evaluate(async () => {
    const renderer = defenderApp.renderer;
    const draw = renderer.draw;
    const cpu = [];
    renderer.draw = function (...args) {
      const start = performance.now();
      try { return draw.apply(this, args); }
      finally { cpu.push(performance.now() - start); }
    };
    const intervals = [];
    let previous;
    try {
      await new Promise(resolve => {
        function sample(time) {
          if (previous !== undefined) intervals.push(time - previous);
          previous = time;
          if (intervals.length < 75) requestAnimationFrame(sample);
          else resolve();
        }
        requestAnimationFrame(sample);
      });
    } finally { delete renderer.draw; }
    const quantile = (list, q) => Number(list.sort((a, b) => a - b)
      [Math.min(list.length - 1, Math.floor(list.length * q))].toFixed(2));
    return { frames: intervals.length, frameMedianMs: quantile(intervals, .5),
      frameP95Ms: quantile(intervals, .95), drawMedianMs: quantile(cpu.slice(5), .5), drawP95Ms: quantile(cpu.slice(5), .95) };
  });
}

async function compareBattles(browser, touch = false) {
  let reference;
  for (const [name, url] of [['v140', before], ['v141', preview]]) {
    const page = await open(browser, url,
      touch ? { width: 844, height: 390 } : { width: 1920, height: 1080 }, touch);
    const label = touch ? name + '-mobile' : name;
    if (touch) {
      await page.evaluate(() => { Defender.Mobile126.requestPresentation = () => {}; });
      await page.locator('#play126').tap();
    }
    const first = await scene(page, 1);
    assert.equal(first.state, 'running');
    assert.ok(first.arrows > 0 && first.hit, JSON.stringify(first));
    assert.deepEqual(first.failedAssets, []);
    await capture(page, label + '-fase1');
    const boss = await scene(page, 5);
    assert.equal(boss.state, 'running');
    assert.ok(boss.bosses === 1 && boss.enemies >= 45, JSON.stringify(boss));
    if (touch) await page.locator('[data-spell="lightning"]').tap();
    else await page.keyboard.press('3');
    assert.ok(await page.evaluate(() => defenderApp.game.cooldowns.lightning > 0));
    if (name === 'v141') {
      assert.equal(await page.locator('#boss-hud141 strong').textContent(), 'Biofilme-Mãe');
      assert.ok(await page.locator('#boss-hud141').isVisible());
      assert.ok(await page.evaluate(() => {
        const app = defenderApp;
        return Defender.BattleVisual141.combatText(app.game, app.renderer).length < app.game.texts.length;
      }));
    }
    await capture(page, label + '-fase5-febre');
    const snapshot = await page.evaluate(() => {
      const g = defenderApp.game;
      return { rng: g.rngState, hp: g.hp, kills: g.kills, cooldowns: { ...g.cooldowns },
        enemies: g.enemies.map(enemy => [enemy.type, enemy.hp, enemy.x, enemy.y, enemy.dead]) };
    });
    if (reference) assert.deepEqual(snapshot, reference);
    else reference = snapshot;
    perf[label] = await measure(page);
    report[label] = { first, boss };
    await page.close();
  }
}

async function desktop(browser) {
  const page = await open(browser, preview, { width: 1366, height: 768 });
  const version = await page.evaluate(() => Defender.VERSION);
  assert.equal(await page.title(), 'IMUnoDEF — ' + version);
  const map = page.locator('.map-board');
  assert.equal(await map.locator('.next-defense141').count(), 1);
  assert.ok(await page.locator('.map-path .blocked').count() > 0);
  await capture(page, 'v141-campanha');
  await page.getByRole('button', { name: 'Como jogar' }).click();
  assert.equal(await page.locator('.lesson141').count(), 3);
  assert.ok(await page.locator('.lesson141 .keys141').first().isVisible());
  await capture(page, 'v141-como-jogar');
  assert.ok(await page.locator('.lesson-art141 img').evaluateAll(images =>
    images.every(image => image.complete && image.naturalWidth > 0)));
  await page.locator('.help-close141').click();

  const old = await page.evaluate(() => {
    const D = Defender;
    const profile = defenderApp.profile;
    D.Economy.credit(profile, 1000);
    if (!D.Save.write(profile)) throw Error('Falha ao gravar save da validação.');
    return { level: profile.levels.strength, gold: profile.gold };
  });
  await page.getByRole('button', { name: 'Talentos', exact: true }).click();
  await page.locator('[data-buy]').click();
  assert.match(await page.locator('.talent-progress141').textContent(), /Nível 1/);
  await capture(page, 'v141-talentos');
  const purchased = await page.evaluate(() => ({
    level: defenderApp.profile.levels.strength, gold: defenderApp.profile.gold,
  }));
  assert.equal(purchased.level, old.level + 1);
  assert.notEqual(purchased.gold, old.gold);
  await page.reload();
  await page.waitForFunction(() => window.defenderApp);
  assert.deepEqual(await page.evaluate(() => ({
    level: defenderApp.profile.levels.strength, gold: defenderApp.profile.gold,
  })), purchased);

  await page.getByRole('button', { name: 'Talentos', exact: true }).click();
  await page.locator('.evolution-nav').getByRole('button', { name: 'Arsenal' }).click();
  await page.locator('[data-emitter="power"]').click();
  assert.equal(await page.locator('.shot-demo141').count(), 1);
  assert.equal(await page.locator('.forge-compare141 p').count(), 4);
  await capture(page, 'v141-arsenal');

  for (const victory of [true, false]) {
    await page.evaluate(victory => {
      const a = defenderApp;
      const D = Defender;
      a.profile = D.newProfile();
      const g = a.game = new D.Battle(a.profile, a.event);
      g.update = () => {};
      if (victory) {
        g.enemies = [];
        g.spawned = g.kills = g.schedule.length;
        if (!g.finish(true)) throw Error('Vitória de validação recusada.');
      } else {
        g.kills = 6;
        g.hurtWall(g.hp);
      }
    }, victory);
    await page.locator('.outcome-skip').click();
    assert.ok(await page.locator('.round-summary141').isVisible());
    if (victory) assert.equal(await page.locator('.earned-stars img').count(), 3);
    else assert.match(await page.locator('.outcome-rewards').textContent(), /Nutrientes retidos/);
    await capture(page, victory ? 'v141-vitoria' : 'v141-derrota');
  }

  await page.evaluate(() => {
    const a = defenderApp;
    a.game = null;
    a.profile.ratings[2] = 3;
    a.ui.home();
  });
  await page.locator('.endless-portal119').click();
  assert.ok(await page.locator('.endless-personal141').isVisible());
  assert.equal(await page.locator('[data-ranking]').count(), 1);
  await capture(page, 'v142-endless');
  report.desktop1366 = true;
  await page.close();
}

async function mobile(browser) {
  const page = await open(browser, preview, { width: 844, height: 390 }, true);
  // The desktop browser emulation exercises the supported fullscreen fallback.
  await page.evaluate(() => { Defender.Mobile126.requestPresentation = () => {}; });
  await page.locator('#play126').tap();
  await page.locator('.campaign-header').getByRole('button', { name: 'Como jogar' }).tap();
  assert.ok(await page.locator('.lesson141 .touch141').first().isVisible());
  await capture(page, 'v141-mobile-ajuda');
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.locator('.help-preview141').isVisible());
  assert.equal(await page.locator('#overlay').evaluate(el => el.inert), false);
  await page.locator('.help-close141').tap();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.getByRole('button', { name: 'Talentos', exact: true }).tap();
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator('#overlay').evaluate(el => el.inert), false);
  await capture(page, 'v141-talentos-retrato');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator('.topbar .back').tap();
  await page.locator('[data-stage="1"]').tap();
  await page.locator('[data-popup-play]').tap();
  const field = await page.locator('#game').boundingBox();
  assert.ok(field.width >= 782);
  await page.touchscreen.tap(field.x + field.width * .64, field.y + field.height * .55);
  await page.waitForFunction(() => defenderApp.game.enemies.some(enemy => enemy.x < 1180));
  await page.locator('[data-spell="fire"]').tap();
  assert.ok(await page.evaluate(() => defenderApp.game.cooldowns.fire > 0));
  assert.ok((await page.locator('[data-spell="fire"]').boundingBox()).height >= 44);
  await capture(page, 'v141-mobile-batalha');
  report.mobile = { landscape: [844, 390], portrait: [390, 844], battlefield: [field.width, field.height] };
  await page.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await compareBattles(browser);
    await compareBattles(browser, true);
    await desktop(browser);
    await mobile(browser);
    assert.deepEqual(failures, []);
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(folder, 'validacao.json'), JSON.stringify({ report, perf, failures }, null, 2) + '\n');
    console.log(JSON.stringify({ report, perf, failures }));
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
