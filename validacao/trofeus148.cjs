const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const { chromium, webkit } = require(process.env.QA_PLAYWRIGHT || path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));
const base = process.env.QA_URL || 'http://127.0.0.1:4198/';
const version = 'V' + require('../package.json').version.split('.').slice(0, 2).join('.');

async function launchPage(browser, width, height, mobile = false) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  page.setDefaultTimeout(6500);
  await page.addInitScript(() => localStorage.setItem('imunodef-intro-seen', '1'));
  if (!process.env.QA_ONLINE) await page.route('**/api/**', route => route.fulfill({ json: {} }));
  return page;
}

async function inspect(browser, width, height, mobile) {
  const page = await launchPage(browser, width, height, mobile);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 25000 });
  await page.waitForFunction(expected => window.defenderApp && Defender.VERSION === expected, version);
  if (mobile) {
    await page.evaluate(() => { Defender.Mobile126.requestPresentation = () => {}; });
    await page.locator('#play126').tap();
  }
  const mapButton = page.locator('.trophy-map-open');
  await mapButton.click();
  const dialog = page.getByRole('dialog', { name: 'Câmara de Troféus' });
  assert.equal(await dialog.locator('.trophy-socket').count(), 28);
  const bossSprites = {
    biofilm: 'boss_biofilme_mae',
    fungal_control: 'boss_colosso_fungico',
    production_end: 'boss_celula_fabrica',
    colony_fall: 'boss_colonia_alfa'
  };
  for (const [id, sprite] of Object.entries(bossSprites)) {
    const socket = dialog.locator('[data-trophy="' + id + '"]');
    const src = 'assets/personagens/' + sprite + '.webp';
    assert.equal(await socket.locator('img').getAttribute('src'), src);
    await socket.click();
    assert.equal(await dialog.locator('.trophy-pedestal img').getAttribute('src'), src);
  }
  assert.deepEqual(await dialog.locator('[data-trophy-filter]').allTextContents(),
    ['Todas', 'Conquistadas', 'Em Andamento']);
  assert.equal(await dialog.locator('.trophy-socket.sealed').count(), 11);
  await dialog.locator('[data-trophy="sealed-15"]').click();
  assert.equal(await dialog.locator('.trophy-pedestal').innerText(), '');
  assert.equal(await dialog.locator('.trophy-pedestal img').getAttribute('src'), 'assets/conquistas/cadeado.webp');
  assert.doesNotMatch(await dialog.innerHTML(), /Extinção em Massa|Eliminar 100\.000 inimigos/);
  assert.ok(await dialog.locator('[data-trophy="extreme_fever"]').isVisible());
  assert.ok(await dialog.locator('.trophy-total').textContent().then(text => text.includes('0 / 28')));
  assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  assert.deepEqual(await dialog.locator('img').evaluateAll(images =>
    Promise.all(images.map(async image => { try { await image.decode(); return null; } catch { return image.src; } })).then(results => results.filter(Boolean))), []);
  await dialog.locator('[data-trophy="nutrient_reserve"]').click();
  assert.equal(await dialog.locator('h3').textContent(), 'Reserva Nutritiva');
  if (mobile) {
    await page.setViewportSize({ width: 320, height: 568 });
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await page.setViewportSize({ width, height });
  }
  await dialog.locator('[data-trophy-filter="progress"]').click();
  assert.equal(await dialog.locator('.trophy-socket.sealed').count(), 0);
  await dialog.locator('[data-trophy-filter="unlocked"]').click();
  await dialog.getByText('Nenhuma conquista neste estado.').waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  assert.equal(await mapButton.evaluate(node => document.activeElement === node), true);
  assert.deepEqual(errors, []);
  await page.close();
}

async function progress(browser) {
  const page = await launchPage(browser, 1366, 768);
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 25000 });
  await page.waitForFunction(() => window.defenderApp);
  await page.evaluate(() => {
    const D = Defender;
    const old = D.newProfile();
    old.ratings[0] = 3;
    old.highestUnlocked = 2;
    old.completed = [1];
    old.yellow.earned = old.yellow.available = 3;
    old.kills = 999;
    D.Economy.credit(old, 50000);
    localStorage.setItem(D.Save.key, JSON.stringify(D.SaveCodec.pack(old)));
  });
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 25000 });
  await page.locator('.trophy-map-open').click();
  const dialog = page.getByRole('dialog');
  assert.equal(await dialog.locator('[data-trophy="first_defense"].unlocked').count(), 1);
  assert.equal(await dialog.locator('[data-trophy="nutrient_reserve"].unlocked').count(), 1);
  assert.equal(await dialog.locator('[data-trophy="pathogen_hunter"].progress').count(), 1);
  assert.equal(await dialog.locator('[data-trophy="exterminator"]').count(), 0);
  assert.equal(await dialog.locator('[data-trophy="sealed-14"].sealed').count(), 1);
  assert.doesNotMatch(await dialog.innerHTML(), /Eliminar 10\.000 inimigos|Exterminador/);
  assert.equal(await dialog.locator('[data-trophy="extreme_fever"].locked').count(), 1);
  if (process.env.QA_TROPHY_SCREENSHOT) {
    await page.screenshot({ path: path.join(process.env.QA_TROPHY_SCREENSHOT, browser.browserType().name() + '-camara.png') });
  }
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    const app = defenderApp;
    app.profile.kills++;
    Defender.Save.write(app.profile);
    app.ui.result({ victory: true, mode: 'normal', stage: 1, rating: 3, previous: 3,
      yellow: 0, red: 0, gold: '0', kills: 22, summonKills: 0, hp: 100,
      initialMaxHp: 100, damageTaken: 0 });
  });
  const award = page.locator('.trophy-award-inline button');
  assert.match(await award.textContent(), /Caçador de Patógenos/);
  await page.locator('.outcome[data-step="3"]').waitFor();
  for (const control of [award, page.locator('.result-controls117 button').first()]) {
    const bounds = await control.boundingBox();
    assert.ok(bounds && bounds.y >= 0 && bounds.y + bounds.height <= 768, JSON.stringify(bounds));
  }
  if (process.env.QA_TROPHY_SCREENSHOT) {
    await page.screenshot({ path: path.join(process.env.QA_TROPHY_SCREENSHOT, browser.browserType().name() + '-resultado.png') });
  }
  await award.click();
  assert.equal(await dialog.locator('h3').textContent(), 'Caçador de Patógenos');
  await dialog.locator('[data-trophy="exterminator"]').click();
  assert.match(await dialog.locator('.trophy-pedestal').textContent(), /Eliminar 10\.000 inimigos/);
  assert.equal(await dialog.locator('[data-trophy="sealed-15"].sealed').count(), 1);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 25000 });
  const result = await page.evaluate(() => {
    const D = Defender;
    const p = defenderApp.profile;
    const won = id => D.Trophies.entries(p).find(trophy => trophy.id === id).state === 'unlocked';
    const retained = won('pathogen_hunter');
    const bought = D.buyUpgrade(p, 'strength', 1);
    const refunded = D.refundNutrients(p);
    const afterRefund = won('natural_evolution');
    const old = D.newProfile();
    const imported = D.Save.importText(JSON.stringify(D.SaveCodec.pack(old)));
    const stillUnlocked = D.Trophies.entries(imported).find(trophy => trophy.id === 'natural_evolution').state === 'unlocked';
    return { retained, bought, refunded, afterRefund, stillUnlocked };
  });
  assert.deepEqual(result, { retained: true, bought: true, refunded: true, afterRefund: true, stillUnlocked: true });

  const combat = await page.evaluate(() => {
    const D = Defender, profile = D.newProfile();
    const game = new D.Battle(profile);
    game.save = () => (D.Trophies.sync(profile), true);
    const enemy = (type, id) => Object.assign(D.createEnemy(type, 1, 350, id), { x: 600 });
    game.enemies = [enemy('refractory', 1), ...Array.from({ length: 20 }, (_, i) => {
      return Object.assign(enemy('imp', i + 2), { hp: 1 });
    })];
    const illegal = game.cast('fire', -100, 350);
    game.cast('fire', 600, 350);
    game.time = 1;
    game.enemies = [enemy('cyst', 1), ...Array.from({ length: 100 }, (_, i) => enemy('imp', i + 2))];
    game.cast('ice', 600, 350);
    const checkpoint = game.snapshot();
    const resumed = new D.Battle(profile, undefined, checkpoint);
    resumed.save = game.save;
    resumed.time = 3;
    resumed.enemies = [enemy('refractory', 1), ...Array.from({ length: 150 }, (_, i) => enemy('imp', i + 2))];
    resumed.cast('lightning');

    const unrelated = new D.Battle(D.newProfile());
    unrelated.save = () => true;
    unrelated.cast('fire', 600, 350);
    unrelated.time = 1;
    unrelated.cast('ice', 600, 350);
    unrelated.time = 3.01;
    unrelated.cast('lightning');
    const late = unrelated.profile.history.trophies.records.combo;
    return { illegal, valid: D.Trophies.validateCasts(checkpoint), late, ...profile.history.trophies.records };
  });
  assert.deepEqual(combat, { illegal: false, valid: true, late: 2, oxidation: 20, network: 100, fever: 150, combo: 3 });
  const assets = await page.evaluate(async () => {
    const D = Defender;
    const p = D.newProfile();
    p.ratings.fill(3);
    p.yellow.earned = 66;
    p.hardWins.fill(true);
    p.completed = Array.from({length:22}, (_, i) => i + 1);
    p.owned = D.CONFIG.bows.map(bow => bow.id);
    p.kills = 100000;
    p.economy.earned = '500000';
    p.levels.strength = 200;
    D.Trophies.sync(p);
    const entries = D.Trophies.entries(p);
    const ui = defenderApp.ui;
    const current = ui.app.profile;
    ui.app.profile = p;
    try {
      ui.openTrophies(document.querySelector('.trophy-map-open'));
    } finally {
      ui.app.profile = current;
    }
    const chamber = document.querySelector('.trophy-dialog[open]');
    const images = await Promise.all([...chamber.querySelectorAll('.trophy-socket img')].map(async image => {
      await image.decode();
      return image.src;
    }));
    chamber.close();
    return {unique: new Set(images).size, sealed: entries.filter(trophy => trophy.state === 'sealed').length,
      unlocked: entries.filter(trophy => trophy.state === 'unlocked').length};
  });
  assert.deepEqual(assets, {unique: 28, sealed: 0, unlocked: 24});
  await page.close();
}

(async () => {
  for (const engine of process.env.QA_ONLINE ? [chromium] : [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      await inspect(browser, 1366, 768, false);
      if (!process.env.QA_ONLINE) {
        await inspect(browser, 568, 320, true);
        await progress(browser);
      }
      console.log(engine.name() + ' · Câmara, filtros, arte, foco e progresso OK');
    } finally {
      await browser.close();
    }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
