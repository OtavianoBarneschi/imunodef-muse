const assert = require('node:assert/strict');
const path = require('node:path');
const os = require('node:os');
const { chromium } = require(process.env.QA_PLAYWRIGHT || path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768}, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => localStorage.setItem('imunodef-intro-seen','1'));
    await page.goto(process.env.QA_URL || 'http://127.0.0.1:49760/');
    await page.waitForFunction(() => window.defenderApp);
    await page.evaluate(() => {
      const p = defenderApp.profile;
      Defender.FragmentEconomy.credit(p, 40000);
      Defender.Save.write(p);
      defenderApp.ui.emitters();
    });
    for (const id of ['basic','power','hurricane','phantom','thermal']) {
      await page.locator('[data-emitter="'+id+'"]').click();
      if(id !== 'basic') await page.locator('[data-equip]').click();
      for (let level=1;level<=5;level++) {
        await page.locator('[data-roll]').click();
        await page.locator('[data-keep]').click();
        const result = await page.evaluate(({id}) => {
          const root=document.querySelector('.forge-art');
          const icon=document.querySelector('[data-emitter="'+id+'"] img');
          const img=root.querySelector('.forge-emitter-art img');
          const saved=Defender.Save.load();
          return {selected:img.dataset.asset,thumb:icon.dataset.asset,level:saved.history.v118.rolls[id].length,aura:!!root.querySelector('.emitter-aura160')};
        },{id});
        assert.deepEqual(result,{selected:id+'-'+level,thumb:id+'-'+level,level,aura:level===5});
      }
    }
    await page.reload();await page.waitForFunction(()=>window.defenderApp);
    const checks=await page.evaluate(()=>{
      const D=Defender,p=defenderApp.profile,forms={};
      for(const {id} of D.CONFIG.bows)forms[id]=D.EmitterForms.get(p,id).asset;
      if(!D.refundEvolution(p,'basic'))throw Error('Refund failed');
      const base=D.EmitterForms.get(p,'basic').asset;
      const testLegacy={specializations:{power:['arrows','rate']},history:{}};
      return {base,forms,legacy:D.EmitterForms.get(testLegacy,'power').asset};
    });
    assert.equal(checks.base,'emissor_igg');assert.equal(checks.legacy,'power-2');
    assert.deepEqual(Object.values(checks.forms),['basic-5','power-5','hurricane-5','phantom-5','thermal-5']);
    assert.deepEqual(errors,[]);console.log('25 compras reais pela interface, arte e miniaturas, 5 auras, recarga do save, resgate e leitura legada OK.');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
