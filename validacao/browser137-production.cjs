const assert = require('node:assert/strict');
const path = require('node:path');
const os = require('node:os');
const playwright = require(process.env.QA_PLAYWRIGHT || path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));
const base = process.env.QA_URL || 'http://127.0.0.1:4174';

(async () => {
  const browser = await playwright.chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.waitForFunction(() => window.defenderApp);
    assert.equal(await page.title(), 'IMUnoDEF — V1.37');
    assert.deepEqual(await page.evaluate(() => ({
      version: Defender.VERSION,
      preset: Defender.Balance137.current.preset,
      stage3: Defender.Balance137.current.stages[2].count,
      boss10Atk: Defender.Balance137.current.stages[9].bossAtk,
      finalHp: Defender.Balance137.current.stages[21].bossHp,
    })), {version:'V1.37',preset:'C',stage3:55,boss10Atk:25,finalHp:13000});
    assert.equal(await page.locator('a[href="balanceamento.html"]').count(), 0);
    assert.equal((await page.request.get(base + '/balanceamento.html')).status(), 404);
    assert.deepEqual(errors, []);
    console.log('V1.37 produção: curva C, versão, ausência do painel e carregamento OK.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
