const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const pw = require(process.env.QA_PLAYWRIGHT || path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));
const endpoint = process.env.QA_URL || 'http://127.0.0.1:49761/';
const evidence = process.env.QA_OUTPUT || __dirname;
const families = ['basic','power','hurricane','phantom','thermal'];

async function ready(page, selector) {
  await page.waitForFunction(s => { const img = document.querySelector(s); return img?.complete && img.naturalWidth > 0; }, selector);
}

(async () => {
  const rows = [];
  for (const [engine,width,height] of [['chromium',568,320],['chromium',844,390],['webkit',844,390],['chromium',390,844],['webkit',390,844]]) {
    const browser = await pw[engine].launch();
    try {
      const page = await browser.newPage({ viewport:{width,height}, screen:{width,height}, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(() => localStorage.setItem('imunodef-intro-seen','1'));
      const response = await page.goto(endpoint);
      assert.ok(response.ok());
      await page.waitForFunction(() => window.defenderApp);
      await page.evaluate(() => { Defender.Mobile126.requestPresentation = () => {}; });
      await page.locator('#play126').tap();
      await page.evaluate(async () => {
        const {profile, ui} = defenderApp;
        const D = Defender;
        D.FragmentEconomy.credit(profile, 40000);
        for (const {id} of D.CONFIG.bows) {
          if (!D.buyBow(profile,id)) throw Error('Aquisição falhou');
          for (let level = 0; level < 4; level++) if (!D.rollEvolution(profile,id,level)) throw Error('Evolução falhou');
        }
        ui.emitters();
        D.Mobile126.refresh();
      });
      const prefix = engine+'-'+width+'x'+height;
      for (const id of families) {
        await page.locator('[data-emitter="'+id+'"]').tap();
        await ready(page,'.forge-emitter-art img');
        assert.equal(await page.locator('.forge-emitter-art img').getAttribute('data-asset'),id+'-4');
        await page.locator('[data-roll]').tap();
        await page.locator('[data-keep]:enabled').tap();
        await ready(page,'.forge-emitter-art img');
        await ready(page,'.emitter-aura160');
        assert.equal(await page.locator('.forge-emitter-art img').getAttribute('data-asset'),id+'-5');
        assert.equal(await page.locator('.emitter-aura160').evaluate(img=>getComputedStyle(img).pointerEvents),'none');
        assert.equal(await page.locator('.emitter-aura160').evaluate(img=>img.getAnimations().length),1);
      }
      await page.locator('.forge-hero').scrollIntoViewIfNeeded();
      if (process.env.QA_OUTPUT) await page.screenshot({path:path.join(evidence,prefix+'-arsenal.png'),scale:'css'});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      let battle = false;
      if (width > height) {
        await page.evaluate(() => defenderApp.ui.home());
        await page.locator('[data-stage="1"]').tap();
        await page.locator('[data-popup-play]').tap();
        await page.waitForFunction(()=>defenderApp.game?.state==='running');
        await page.evaluate(async () => {
          const a = defenderApp, D = Defender;
          await D.Assets.load('thermal-5');
          await D.Assets.load('thermal-aura');
          const oldDraw = D.Assets.draw;
          window.evoCheck = { shots:0, aura:0, body:0 };
          D.Assets.draw = function(c,id,...rest) {
            if(id==='thermal-5') window.evoCheck.body++;
            if(id==='thermal-aura') window.evoCheck.aura++;
            return oldDraw.call(this,c,id,...rest);
          };
          const oldEvent = a.game.emit;
          a.game.emit = (event,value) => { if(event==='shoot') window.evoCheck.shots++; return oldEvent(event,value); };
        });
        const box = await page.locator('#game').boundingBox();
        await page.touchscreen.tap(box.x+box.width*.64,box.y+box.height*.50);
        await page.waitForFunction(()=>evoCheck.shots>0&&evoCheck.body>0&&evoCheck.aura>0);
        if (process.env.QA_OUTPUT) await page.screenshot({path:path.join(evidence,prefix+'-combate.png'),scale:'css'});
        battle=true;
      } else {
        assert.equal(await page.evaluate(()=>Defender.Mobile126.blocked),false);
      }
      assert.deepEqual(errors,[]);
      rows.push({engine,width,height,comprasPorToque:5,battle});
      console.log(engine,width,height,'arsenal OK, cinco Supremas',battle?'e disparo por toque':'em retrato');
    } finally { await browser.close(); }
  }
  if(process.env.QA_OUTPUT) fs.writeFileSync(path.join(evidence,'mobile.json'),JSON.stringify(rows,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
