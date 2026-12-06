const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const engines = require(process.env.QA_PLAYWRIGHT || path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));
const endpoint = process.env.QA_URL || 'http://127.0.0.1:4197/';
const output = process.env.QA_OUTPUT;
const expectedVersion = 'V' + require('../package.json').version.split('.').slice(0, 2).join('.');
const viewports = process.env.QA_ONLINE ? [[1366, 768]] : [[1366, 768], [844, 390], [568, 320], [390, 844], [320, 568]];
if (output) fs.mkdirSync(output, { recursive: true });

async function fit(page, selector, container) {
  const result = await page.locator(selector).evaluateAll((items, hostSelector) => {
    const host = document.querySelector(hostSelector).getBoundingClientRect();
    return items.map(item => {
      const box = item.getBoundingClientRect();
      return { text: item.textContent.trim(), width: box.width, height: box.height,
        inside: box.left >= host.left - 1 && box.top >= host.top - 1 &&
          box.right <= host.right + 1 && box.bottom <= host.bottom + 1 };
    });
  }, container);
  assert.ok(result.length && result.every(item => item.inside && item.width && item.height), JSON.stringify(result));
  return result;
}

async function screenshot(page, name) {
  if (!output) return;
  await page.evaluate(() => Promise.all([...document.images].map(img => img.decode().catch(() => {}))));
  await page.screenshot({ path: path.join(output, [page.viewportSize().width, name].join('-') + '.png') });
}

async function visibleWithin(page, locator) {
  const result = await locator.evaluate(el => {
    const box = el.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el);
    const text = range.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && box.left >= 0 && box.top >= 0 &&
      box.right <= innerWidth && box.bottom <= innerHeight && text.left >= box.left &&
      text.right <= box.right && text.top >= box.top && text.bottom <= box.bottom;
  });
  assert.ok(result, await locator.textContent());
}

async function visit(browser, [width, height]) {
  const touch = width < 1000;
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce' });
  page.setDefaultTimeout(6500);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && /\/(?:assets\/|src\/|interface147\.css)/.test(response.url())) errors.push(response.url());
  });
  await page.addInitScript(() => localStorage.setItem('imunodef-intro-seen', '1'));
  if (touch && height > width) await page.setViewportSize({ width: 568, height: 320 });
  await page.goto(endpoint, { waitUntil: 'domcontentloaded', timeout: 25000 });
  await page.waitForFunction(version => window.defenderApp && Defender.VERSION === version, expectedVersion);
  if (touch) {
    await page.evaluate(() => { Defender.Mobile126.requestPresentation = () => {}; });
    await page.locator('#play126').tap();
  }
  const map = page.locator('.campaign-header');
  await map.waitFor();
  if (width >= 568) {
    await screenshot(page, 'mapa');
    await map.locator('[data-menu]').click();
    await screenshot(page, 'configuracoes');
    await page.locator('.settings-actions .credits120').click();
    await page.locator('[data-credits-back]').click();
    await page.locator('.settings-close').focus();
    await page.keyboard.press('Shift+Tab');
    assert.ok(await page.locator('.credits120').evaluate(el => el === document.activeElement));
    await page.keyboard.press('Escape');
    assert.ok(await map.locator('[data-menu]').evaluate(el => el === document.activeElement));
    await page.locator('[data-stage="1"]').click();
    assert.equal(await page.locator('[data-popup-mode="hard"]').getAttribute('aria-disabled'), 'true');
    await page.locator('[data-popup-mode="hard"]').focus();
    await page.getByRole('tooltip').waitFor();
    await page.locator('.stage-close').click();
  }

  const baseline = process.env.QA_BASELINE ? await browser.newPage() : page;
  if (baseline !== page) {
    await baseline.goto(process.env.QA_BASELINE);
    await baseline.waitForFunction(() => window.defenderApp && Defender.VERSION === 'V1.46');
  }
  const oldData = await baseline.evaluate(() => {
    const p = Defender.newProfile();
    p.ratings.fill(3, 0, 8);
    p.hardWins[0] = true;
    p.yellow.earned = p.yellow.available = 24;
    p.red.earned = p.red.available = 1;
    p.completed = [1, 2, 3, 4, 5, 6, 7, 8];
    p.rewardedBosses = [5];
    p.stage = 8;
    p.highestUnlocked = 9;
    p.gold = p.economy.earned = '7200';
    p.fragments.earned = p.fragments.available = '180';
    Defender.buyUpgrade(p, 'strength', 1);
    Defender.buyBow(p, 'power');
    Defender.buyRed(p, Object.keys(Defender.CONFIG.redUpgrades)[0]);
    const packed = localStorage.getItem(Defender.Save.key);
    const backupKey = Defender.Save.key + '-backup-qa147';
    localStorage.setItem(backupKey, packed);
    return { packed, backupKey };
  });
  if (baseline !== page) {
    await baseline.close();
    await page.evaluate(({ packed, backupKey }) => {
      localStorage.setItem(Defender.Save.key, packed);
      localStorage.setItem(backupKey, packed);
    }, oldData);
  }
  await page.reload();
  await page.waitForFunction(() => window.defenderApp?.profile.stage === 8);
  assert.equal(await page.evaluate(() => localStorage.getItem(Defender.Save.key)), oldData.packed);
  if (touch) {
    await page.evaluate(() => { Defender.Mobile126.requestPresentation = () => {}; });
    await page.locator('#play126').tap();
  }
  if (width >= 568) {
    await page.locator('[data-stage="8"]').click();
    const start = page.locator('[data-popup-play]');
    assert.equal(await start.textContent(), 'Infecção Severa');
    assert.equal(await start.getAttribute('aria-label'), 'Iniciar batalha em Infecção Severa');
    assert.doesNotMatch(await page.locator('.stage-popup').innerText(), /Primeira vitória|por abate/);
    await screenshot(page, 'infeccao-severa');
    await visibleWithin(page, start);
    await page.locator('[data-popup-mode="normal"]').click();
    assert.equal(await start.textContent(), 'Iniciar ▸');
    await page.locator('[data-popup-mode="hard"]').click();
    await start.click();
    await page.waitForFunction(() => defenderApp.game?.mode === 'hard');
    await screenshot(page, 'hud');
    await page.locator('#pause').click();
    await screenshot(page, 'pausa');
    await page.locator('.pause129 [data-action="leave-shop"]').click();
  } else {
    await map.getByRole('button', { name: 'Talentos', exact: true }).click();
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => document.documentElement.classList.contains('portrait126'));
  }
  const families = page.locator('.families121 button');
  assert.equal(await families.count(), 6);
  const boxes = await fit(page, '.families121 button', '.tree-viewport');
  if (touch) assert.ok(boxes.every(box => box.width >= 44 && box.height >= 44));
  await screenshot(page, 'talentos');
  const tree = await page.locator('.tree-viewport').evaluate(el => ({ viewport: [el.clientWidth, el.clientHeight], content: [el.scrollWidth, el.scrollHeight] }));
  assert.ok(tree.content.every((size, axis) => size <= tree.viewport[axis] + 1), JSON.stringify(tree));
  if (touch) await fit(page, '.family-nodes121 .node, .family-nodes121 .node-caption', '.tree-viewport');
  await fit(page, '.inspector [data-buy]', '.inspector');
  for (const family of await families.all()) {
    await family.click();
    assert.equal(await family.getAttribute('aria-pressed'), 'true');
    await fit(page, '.families121 button', '.tree-viewport');
  }
  await families.first().click();
  const bought = await page.evaluate(() => defenderApp.profile.levels.strength);
  await page.locator('.inspector [data-buy]').click();
  assert.equal(await page.evaluate(() => Defender.Save.load().levels.strength), bought + 1);
  assert.equal(await page.evaluate(key => localStorage.getItem(key), oldData.backupKey), oldData.packed);
  assert.ok(await page.locator('.inspector [data-buy]').evaluate(el => el === document.activeElement));
  await page.locator('.evolution-nav').getByRole('button', { name: 'Arsenal' }).click();
  await fit(page, '.forge-list [data-emitter]', '.forge-list');
  await screenshot(page, 'arsenal');
  await page.locator('[data-emitter="basic"]').click();
  await page.locator('[data-equip]').click();
  assert.equal(await page.evaluate(() => Defender.Save.load().bow), 'basic');
  await page.locator('.evolution-nav').getByRole('button', { name: 'Adaptações' }).click();
  await screenshot(page, 'adaptacoes');
  assert.equal(await page.locator('.evolution-nav [aria-current="page"]').textContent(), 'Adaptações');
  await page.locator('.topbar [data-menu]').click();
  assert.equal(await page.locator('.settings-modal input[type="range"]').count(), 2);
  assert.equal(await page.locator('[data-action="export-save"],[data-action="import-save"]').count(), 0);
  await screenshot(page, 'configuracoes');
  const effects = page.locator('.settings-modal [data-audio-toggle]');
  const oldSound = await page.evaluate(() => defenderApp.profile.sound);
  await effects.click();
  assert.equal(await page.evaluate(() => Defender.Save.load().sound), !oldSound);
  await page.locator('.settings-close').click();
  await page.locator('.evolution-nav [aria-current="page"]').waitFor();
  if (width >= 568) {
    await page.evaluate(() => {
      const { ui, profile } = defenderApp;
      ui.result({ stage: 8, mode: 'normal', victory: true, previous: 2, rating: 3, yellow: 1,
        red: 0, gold: '410', fragmentEarned: '2', summonKills: 0, kills: 18, damageTaken: 0, hp: 100, initialMaxHp: 100 });
    });
    await screenshot(page, 'vitoria');
    await page.evaluate(() => {
      defenderApp.ui.result({ stage: 8, mode: 'hard', victory: false, previous: 3, rating: 0,
        yellow: 0, red: 0, gold: '22', fragmentEarned: '2', summonKills: 0, kills: 8, damageTaken: 100, hp: 0, initialMaxHp: 100 });
    });
    await screenshot(page, 'derrota');
  }
  assert.deepEqual(errors, []);
  console.log(width + ' × ' + height + ' | ' + (width >= 568 ? 'mapa, fase, HUD, pausa, vitória e derrota | ' : '') +
    'talentos, compras, salvamento, arsenal, adaptações e configurações');
  await page.close();
}

(async () => {
  const browser = await engines[process.env.QA_BROWSER || 'chromium'].launch();
  try {
    for (const viewport of viewports) await visit(browser, viewport);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
