const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { chromium } = require(process.env.QA_PLAYWRIGHT ||
  path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));
const url = process.env.QA_URL || 'http://127.0.0.1:4185/';
const output = process.env.QA_OUTPUT;

async function layout(page, selector) {
  const boxes = await page.locator(selector).evaluateAll(items => items
    .filter(e => e.checkVisibility())
    .map(e => e.getBoundingClientRect().toJSON()));
  for (const box of boxes) {
    assert.ok(box.left >= -1 && box.top >= -1 &&
      box.right <= page.viewportSize().width + 1 && box.bottom <= page.viewportSize().height + 1,
      JSON.stringify(box));
  }
  for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) {
    assert.ok(a.right <= b.left + 1 || a.left + 1 >= b.right ||
      a.bottom <= b.top + 1 || a.top + 1 >= b.bottom, 'Controles sobrepostos');
  }
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [width,height] of [[568,320],[844,390]]) {
      const page = await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
      page.setDefaultTimeout(9000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/api/endless/**', request => request.abort());
      await page.addInitScript(() => localStorage.setItem('imunodef-intro-seen', '1'));
      await page.goto(url);
      await page.waitForFunction(() => window.defenderApp);
      await page.evaluate(() => { Defender.Mobile126.requestPresentation = () => {}; });
      await page.locator('#play126').tap();
      await page.waitForFunction(() => Defender.Soundtrack142.track === 'biologic-love');
      await page.locator('.campaign-header [aria-label="Menu"]').tap();
      const controls = '.settings-modal .audio-controls :is(button,input)';
      await layout(page, controls);
      await page.setViewportSize({width:390,height:844});
      await page.waitForFunction(() => document.documentElement.classList.contains('portrait126'));
      await layout(page, controls);
      const settings = page.locator('.settings-modal');
      await settings.locator('[data-music-volume142]').fill('47');
      await settings.locator('[data-volume]').fill('28');
      await settings.locator('[data-audio-toggle]').tap();
      assert.deepEqual(await page.evaluate(() => ({
        effects:Defender.Audio.volume, enabled:Defender.Audio.enabled, music:localStorage.getItem('imunodef-music-v1')
      })),{effects:.28,enabled:false,music:'0.47'});
      assert.equal(await page.evaluate(() => Defender.Soundtrack142.track),'biologic-love');
      await settings.locator('[data-audio-toggle]').tap();
      if (output) {
        fs.mkdirSync(output,{recursive:true});
        await page.screenshot({path:path.join(output,'audio-retrato-'+width+'.png')});
      }
      await page.setViewportSize({width,height});
      await page.locator('[data-close-settings]').tap();
      await page.locator('[data-stage="1"]').tap();
      await page.locator('[data-popup-play]').tap();
      assert.match(await page.locator('#phase-intro142').innerText(),/Fase 01 · Pele/);
      await page.waitForFunction(() => Defender.Soundtrack142.track === 'microscopic-combat');
      await layout(page,'#hud :is(.spell,#pause,[data-mobile-fullscreen],[data-mobile-help],#phase-intro142)');
      if (output) await page.screenshot({path:path.join(output,'aviso-fase-'+width+'.png')});
      await page.locator('#pause').tap();
      await layout(page,'.pause129 .audio-controls :is(button,input)');
      if (width === 568) {
        for (const rating of [1,2,3]) {
          const pulses = await page.evaluate(rating => {
            const D = Defender;
            const context = D.Audio.context;
            const original = context.createOscillator;
            const stamps = [];
            context.createOscillator = function () {
              const osc = original.call(this);
              const start = osc.start;
              osc.start = function (when) { stamps.push(when);return start.call(osc,when); };
              return osc;
            };
            try {
              D.Soundtrack142.victory({mode:'normal',rating,stage:4,previous:1});
              return new Set(stamps).size - 3;
            } finally {
              context.createOscillator = original;
              D.Soundtrack142.stopCelebration();
            }
          },rating);
          assert.equal(pulses,rating);
        }
      }
      await page.evaluate(() => {
        const app = defenderApp;
        const g = app.game;
        g.resume();
        g.enemies = [];
        g.kills = g.spawned = g.schedule.length;
        if (!g.finish(true)) throw Error('O resultado de teste não foi gerado.');
      });
      await page.locator('.outcome[data-step="3"]').waitFor();
      assert.equal(await page.locator('.earned-stars img').count(),3);
      await layout(page,'.result-controls117 button');
      if(output) await page.screenshot({path:path.join(output,'vitoria-'+width+'.png')});
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+' e 390×844: controles sem sobreposição, volumes independentes e início de fase');
      await page.close();
    }
    console.log('1, 2 e 3 pulsos de vitória confirmados.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error);process.exitCode=1; });
