const assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const pw=require(process.env.QA_PLAYWRIGHT||path.join(os.tmpdir(),'imunodef-qa/node_modules/playwright'));
const base=process.env.QA_URL||'http://127.0.0.1:4174';
(async()=>{
  const browser=await pw.chromium.launch();
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base);await page.waitForFunction(()=>window.defenderApp);
    assert.equal(await page.title(),'IMUnoDEF — V1.38');
    assert.deepEqual(await page.evaluate(()=>({version:Defender.VERSION,rules:Defender.CURRENT_RULES,wave:Defender.WAVE_VERSION,
      times:Array.from({length:22},(_,i)=>Defender.makeWave(i+1).filter(e=>!Defender.isBossEnemy(e)).at(-1).at)})),
      {version:'V1.38',rules:37,wave:9,times:[15,22,30,35,40,40,40,40,40,45,45,45,45,45,45,50,45,45,45,45,45,50]});
    assert.equal(await page.locator('.stage-node').count(),22);
    assert.equal(await page.locator('a[href="balanceamento.html"]').count(),0);
    await page.locator('[data-stage="1"]').click();
    assert.equal(await page.locator('.stage-popup').isVisible(),true);
    await page.locator('[data-popup-play]').click();
    await page.waitForFunction(()=>defenderApp.game?.spawned>=1);
    assert.deepEqual(await page.evaluate(()=>[defenderApp.game.rulesVersion,defenderApp.game.waveVersion,defenderApp.game.schedule.length]),[37,9,22]);
    assert.deepEqual(errors,[]);
    console.log('V1.38 navegador: 22 tempos, versão, mapa e início de batalha OK.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
