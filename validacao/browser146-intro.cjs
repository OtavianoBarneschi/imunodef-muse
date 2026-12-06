const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium, webkit } = require(process.env.QA_PLAYWRIGHT ||
  path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));

const endpoint = process.env.QA_URL || 'http://127.0.0.1:4186/';
const output = process.env.QA_OUTPUT;
const seen = 'imunodef-intro-seen';
const profiles = {
  desktop: { viewport: { width: 1366, height: 768 } },
  landscape: { viewport: { width: 568, height: 320 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  portrait: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

async function screenshot(page, name) {
  if (output) await page.screenshot({ path: path.join(output, `${name}.png`) });
}

async function open(browser, profile, options = {}) {
  const page = await browser.newPage({ ...profiles[profile], ...options });
  const errors = [];
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && /\/(intro|assets\/)/.test(response.url())) errors.push(response.url());
  });
  await page.goto(endpoint);
  await page.waitForFunction(() => window.Defender?.VERSION === 'V1.47');
  assert.equal(await page.evaluate(() => !!Defender.PREVIEW141), false);
  return { page, errors, async done() { assert.deepEqual(errors, []); await page.close(); } };
}

async function enterGame(page, mobile = false) {
  await page.waitForFunction(() => window.defenderApp);
  if (mobile) {
    // Use the actual touch entry, with browser-managed fullscreen unavailable as on iOS.
    await page.evaluate(() => { Defender.Mobile126.requestPresentation = () => {}; });
    await page.locator('#play126').tap();
  }
}

async function stageDialog(page, mobile = false) {
  const method = mobile ? 'tap' : 'click';
  await page.locator('[data-stage="1"]')[method]();
  await page.locator('.stage-popup').waitFor();
  await page.locator('[data-popup-play]')[method]();
}

async function waitForBattle(page) {
  await page.waitForFunction(() => defenderApp.game?.state === 'running');
  assert.deepEqual(await page.evaluate(() => ({ mode: defenderApp.game.mode, stage: defenderApp.game.stage })),
    { mode: 'normal', stage: 1 });
}

async function sizeCheck(page) {
  const button = page.locator('.intro-skip');
  await button.waitFor({ state: 'visible' });
  const size = await page.evaluate(() => {
    const canvas = document.querySelector('.intro-film canvas');
    const { width, height } = canvas.getBoundingClientRect();
    const skip = document.querySelector('.intro-skip').getBoundingClientRect();
    return { width, height, viewport: [innerWidth, innerHeight], skip: [skip.right, skip.bottom, skip.height] };
  });
  assert.ok(Math.abs(size.width - size.viewport[0]) <= 1 && Math.abs(size.height - size.viewport[1]) <= 1, JSON.stringify(size));
  assert.ok(size.skip[0] <= size.width && size.skip[1] < size.height && size.skip[2] >= 44, JSON.stringify(size));
}

async function desktopFlow(browser) {
  const run = await open(browser, 'desktop');
  const { page } = run;
  await enterGame(page);
  await stageDialog(page);
  const opened = Date.now();
  await sizeCheck(page);
  await page.getByRole('dialog', { name: 'A primeira brecha' }).waitFor();
  assert.equal(await page.evaluate(() => defenderApp.game), null);
  await page.locator('.intro-film[data-beat="1"]').waitFor();
  assert.equal(await page.locator('.intro-caption p').textContent(), 'Dentro do corpo humano.');
  await page.waitForTimeout(1250);
  await screenshot(page, 'desktop-01-organismo');
  await page.locator('.intro-film[data-beat="2"]').waitFor();
  assert.equal(await page.locator('.intro-caption p').textContent(), 'Microrganismos invadiram.');
  await page.waitForTimeout(1300);
  await screenshot(page, 'desktop-02-invasao');
  assert.equal(await page.evaluate(() => defenderApp.profile.battle), null);
  await page.locator('.intro-film[data-beat="3"]').waitFor();
  assert.equal(await page.locator('.intro-caption p').textContent(), 'A defesa é sua.');
  await page.waitForTimeout(1540);
  await screenshot(page, 'desktop-03-resposta');
  await page.locator('.intro-film').waitFor({ state: 'detached' });
  const duration = Date.now() - opened;
  assert.ok(duration >= 8900 && duration <= 11500, `Duração observada ${duration} ms`);
  await waitForBattle(page);
  await page.locator('#pause').click();
  await page.locator('[data-action="restart"]').click();
  await waitForBattle(page);
  assert.equal(await page.locator('.intro-film').count(), 0);
  await page.locator('#pause').click();
  await page.locator('[data-action="home"]').click();
  const original = await page.evaluate(() => localStorage.getItem(Defender.Save.key));
  await page.getByRole('button', { name: 'Como jogar', exact: true }).last().click();
  await page.getByRole('button', { name: 'Rever introdução' }).click();
  await page.locator('.intro-film[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.intro-film').waitFor({ state: 'detached' });
  await page.getByRole('button', { name: 'Rever introdução' }).waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem(Defender.Save.key)), original);
  await run.done();
  return { duration, restart: true, replay: true };
}

async function quickStart(browser, mobile) {
  const run = await open(browser, mobile ? 'landscape' : 'desktop');
  const { page } = run;
  await enterGame(page, mobile);
  await stageDialog(page, mobile);
  await sizeCheck(page);
  await screenshot(page, `pulo-${mobile ? 'mobile' : 'desktop'}`);
  const skip = Date.now();
  if (mobile) await page.locator('.intro-skip').tap();
  else await page.keyboard.press('Escape');
  await waitForBattle(page);
  const latency = Date.now() - skip;
  assert.ok(latency < 1000, `Pulo levou ${latency} ms`);
  assert.equal(await page.evaluate(key => localStorage.getItem(key), seen), '1');
  await page.reload();
  await enterGame(page, mobile);
  await stageDialog(page, mobile);
  await waitForBattle(page);
  assert.equal(await page.locator('.intro-film').count(), 0);
  await run.done();
  return { latency, resumed: true };
}

async function legacy(browser) {
  const run = await open(browser, 'desktop');
  const { page } = run;
  await enterGame(page);
  const save = await page.evaluate(key => {
    localStorage.removeItem(key);
    const profile = Defender.newProfile();
    profile.gold = '100';
    profile.economy.earned = '100';
    Defender.Save.write(profile);
    return localStorage.getItem(Defender.Save.key);
  }, seen);
  await page.reload();
  await enterGame(page);
  assert.equal(await page.evaluate(() => localStorage.getItem(Defender.Save.key)), save);
  await stageDialog(page);
  await waitForBattle(page);
  assert.equal(await page.locator('.intro-film').count(), 0);
  assert.equal(await page.evaluate(() => defenderApp.profile.gold), '100');
  await run.done();
  return true;
}

async function portraitReplay(browser) {
  const run = await open(browser, 'landscape', { reducedMotion: 'reduce' });
  const { page } = run;
  await enterGame(page, true);
  await page.locator('.map-help141').tap();
  await page.setViewportSize(profiles.portrait.viewport);
  await page.waitForFunction(() => document.documentElement.classList.contains('portrait126'));
  await page.getByRole('button', { name: 'Rever introdução' }).tap();
  await sizeCheck(page);
  await page.locator('.intro-film[data-beat="2"]').waitFor();
  assert.equal(await page.locator('.intro-progress').evaluate(el => getComputedStyle(el).visibility), 'hidden');
  await screenshot(page, 'replay-retrato');
  await page.getByRole('button', { name: 'Fechar', exact: true }).tap();
  await page.getByRole('button', { name: 'Rever introdução' }).waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem(Defender.Save.key)), null);
  await run.done();
  return true;
}

(async () => {
  if (output) fs.mkdirSync(output, { recursive: true });
  const browser = await (process.env.QA_ENGINE === 'webkit' ? webkit : chromium).launch();
  try {
    // Keep interactive pages foregrounded while timing the canvas.
    const result = {
      desktop: await desktopFlow(browser),
      desktopSkip: await quickStart(browser, false),
      mobile: await quickStart(browser, true),
      legacy: await legacy(browser),
      portraitReplay: await portraitReplay(browser),
    };
    console.log(JSON.stringify({ engine: browser.browserType().name(), endpoint, ...result }, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
