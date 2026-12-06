const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require(process.env.QA_PLAYWRIGHT ||
  path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));

const endpoint = process.env.QA_URL || 'http://127.0.0.1:4185/';
const output = process.env.QA_OUTPUT;
if (output) fs.mkdirSync(output, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [width, height, touch] of [[1366, 768, false], [568, 320, true], [844, 390, true]]) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
      page.setDefaultTimeout(8500);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/api/endless/**', route => route.abort());
      await page.addInitScript(() => localStorage.setItem('imunodef-intro-seen', '1'));
      await page.goto(endpoint);
      await page.waitForFunction(() => window.defenderApp);
      if (touch) {
        await page.evaluate(() => { Defender.Mobile126.requestPresentation = () => {}; });
        await page.locator('#play126').tap();
      }
      await page.locator('[data-stage="1"]').click();
      await page.locator('[data-popup-play]').click();
      const result = await page.evaluate(async () => {
        const D = Defender;
        const app = defenderApp;
        const renderer = app.renderer;
        const canvas = renderer.canvas;
        app.game.update = () => {};
        const load = [...Object.values(D.Assets.bows), 'igm_auxiliar_a', 'igm_auxiliar_b', 'sentinela129'];
        await D.Assets.group(load);
        const original = D.Assets.draw;
        let draws = {};
        D.Assets.draw = function (ctx, id, x, y, width, height, rotation, ax, ay) {
          if (load.includes(id)) {
            const matrix = ctx.getTransform();
            const point = matrix.transformPoint(new DOMPoint(x, y));
            draws[id] = { x: point.x, y: point.y, angle: Math.atan2(matrix.b, matrix.a), localX: x, ax, ay };
          }
          return original.apply(this, arguments);
        };
        const fixture = (bow, support) => {
          const profile = D.newProfile();
          if (bow !== 'basic') profile.owned.push(bow);
          profile.bow = bow;
          if (support) profile.rewardedBosses.push(5);
          app.profile = profile;
          const game = app.game = new D.Battle(profile, app.event);
          game.update = () => {};
          return game;
        };
        const draw = game => {
          draws = {};
          renderer.draw(game, game.profile, game.aim, null, performance.now() / 1000);
          return draws;
        };

        try {
          const primary = [];
          for (const [id, asset] of Object.entries(D.Assets.bows)) {
            const game = fixture(id, false);
            for (const aim of [{ x: 580, y: 235 }, { x: 190, y: 473 }]) {
              game.aim = app.aim = aim;
              game.arrows = [];
              game.fire();
              // Render the muzzle after the recoil, while retaining the original launch positions.
              game.time += .16;
              const body = draw(game)[asset];
              const center = game.arrows.reduce((p, a) => [p[0] + a.x, p[1] + a.y], [0, 0])
                .map(n => n / game.arrows.length);
              primary.push({ id, error: Math.hypot(body.x - center[0] * canvas.width / 1200,
                body.y - center[1] * canvas.height / 700), anchor: [body.ax, body.ay] });
            }
          }

          const game = fixture('phantom', true);
          game.aim = app.aim = { x: 780, y: 340 };
          const target = D.createEnemy('imp', 1, 160, 1, 'normal', false, game.rulesVersion);
          target.x = 676;
          game.enemies.push(target);
          game.fire();
          game.updateEmitter(.01);
          game.updateSentinel(.01);
          const first = draw(game);
          const ratio = renderer.mobileRatio126 || 1;
          const expected = game.state131.aux.map(aux =>
            Math.atan2(target.y - aux.y, (target.x - aux.x) * ratio));
          const support = ['igm_auxiliar_a', 'igm_auxiliar_b', 'sentinela129'];
          const recoil = support.slice(0, 2).map(id => first[id].localX);
          const angles = support.map(id => first[id].angle);
          const sentinelOrigin = [game.sentinelShots[0].x, game.sentinelShots[0].y];
          game.time += .21;
          game.sentinelTimer = 0;
          game.sentinelShots = [];
          game.state131.aux.forEach(aux => { aux.timer = 0; });
          target.y = 558;
          game.updateEmitter(.01);
          game.updateSentinel(.01);
          const second = draw(game);
          return { primary, angles, expected, recoil, sentinelOrigin,
            secondAngles: support.map(id => second[id].angle), ratio };
        } finally {
          D.Assets.draw = original;
        }
      });

      assert.equal(result.primary.length, 10);
      assert.ok(result.primary.every(weapon => weapon.error < 1.35), JSON.stringify(result.primary));
      assert.deepEqual(result.primary.find(weapon => weapon.id === 'basic').anchor, [.785, .64]);
      result.expected.forEach((angle, i) => assert.ok(Math.abs(result.angles[i] - angle) < .001));
      assert.ok(result.recoil.every(value => value < -3));
      assert.ok(result.angles.every((angle, i) => result.secondAngles[i] - angle > .2));
      assert.deepEqual(result.sentinelOrigin, [676, 160]);
      assert.deepEqual(errors, []);
      if (output && width === 844) await page.screenshot({ path: path.join(output, 'armas-automaticas.png') });
      console.log(width + '×' + height + ' · cinco bocais alinhados, auxiliares e Sentinela reagem ao alvo');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
