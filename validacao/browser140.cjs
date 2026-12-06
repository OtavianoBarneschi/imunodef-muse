const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {chromium} = require(process.env.QA_PLAYWRIGHT || path.resolve(__dirname,'../../output/qa140/node_modules/playwright'));
const out = path.join(__dirname,'../auditoria/v140');
const base = process.env.QA_URL || 'http://127.0.0.1:44140';
const server = process.env.QA_URL ? null : spawn(process.execPath, ['server.cjs'], {
  cwd: path.join(__dirname,'..'), env: {...process.env, PORT:'44140'}, stdio:'pipe'
});
const rows=[];
async function scenario(browser, width, height, mobile, retry) {
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  const errors=[], posts=[];
  let attempt=0;
  page.on('pageerror', error=>errors.push(error.message));
  await page.route('**/api/endless/*', async route=>{
    const request=route.request(), action=new URL(request.url()).pathname.split('/').at(-1);
    const body=request.method()==='POST'?request.postDataJSON():null;
    const respond=(json,status=200)=>route.fulfill({json,status,headers:{'Access-Control-Allow-Origin':'*'}});
    if (action==='identity') return respond({id:'browser-qa',token:'synthetic-token'});
    if (action==='start') return respond({id:'qa-run-'+ ++attempt,balance:'endless31-1'});
    if (action==='submit') {
      posts.push(body);
      if (retry && posts.length===1) return respond({error:'Rede indisponível'},503);
      return respond({position:7,kills:100,time:25,runPosition:13});
    }
    assert.equal(action,'ranking');
    assert.equal(new URL(request.url()).search,'');
    return respond({top:[{position:1,name:'Fixture',kills:200,time:30}],me:{position:7,name:'Defensor',kills:100,time:25}});
  });
  try {
    await page.goto(base);
    await page.waitForFunction(()=>window.defenderApp);
    if (mobile) {
      await page.evaluate(()=>{Defender.Mobile126.requestPresentation=async()=>{};});
      await page.locator('#play126').tap();
    }
    await page.evaluate(()=>{
      const p=defenderApp.profile;
      p.ratings.splice(0,3,3,3,3);p.completed=[1,2,3];p.yellow.earned=p.yellow.available=9;p.highestUnlocked=4;
      defenderApp.ui.home();
    });
    await page.locator('[data-endless]').click();
    await page.locator('[data-endless-play]').click();
    await page.waitForFunction(()=>defenderApp.game?.rankTicket);
    await page.evaluate(()=>{
      const g=defenderApp.game;
      g.time=8;g.kills=4;g.earned='4';g.finish(false);
    });
    if (retry) {
      await page.getByText('Envio pendente.',{exact:false}).waitFor();
      assert.equal(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('imunodef-ranking-pending:')).length),1);
      await page.evaluate(()=>dispatchEvent(new Event('online')));
    }
    await page.locator('[data-rank-status] strong').getByText('#13',{exact:true}).waitFor();
    assert.match(await page.locator('[data-rank-status]').innerText(), /#7/);
    assert.equal(await page.locator('#game').evaluate(el=>getComputedStyle(el).visibility),'hidden');
    assert.equal(await page.locator('#hud').evaluate(el=>getComputedStyle(el).visibility),'hidden');
    assert.equal(await page.locator('.record-form118').count(),0);
    assert.equal(posts.length,retry?2:1);
    assert.equal(posts[0].name,'Defensor');
    assert.equal(posts[0].kills,4);
    assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('imunodef-ranking-pending:'))),false);
    for (const button of await page.locator('.endless-actions118 > button').all()) {
      const box=await button.boundingBox();
      assert.ok(box&&box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1, JSON.stringify(box));
    }
    await page.screenshot({path:path.join(out,`resultado-${width}x${height}.png`)});
    await page.locator('.endless-actions118 [data-ranking]').click();
    await page.getByText('Minha posição: #7').waitFor();
    assert.equal(await page.locator('[data-season]').count(),0);
    await page.screenshot({path:path.join(out,`ranking-${width}x${height}.png`)});
    await page.locator('[data-ranking-back]').click();
    await page.locator('[data-rank-status] strong').waitFor();
    assert.equal(posts.length,retry?2:1);
    await page.locator('.endless-actions118 [data-action="retry"]').click();
    assert.equal(await page.locator('#game').evaluate(el=>getComputedStyle(el).visibility),'visible');
    assert.deepEqual(errors,[]);
    rows.push({width,height,mobile,retry,autoSubmitted:true,runPosition:13,bestPosition:7,battleHidden:true});
  } finally { await page.close(); }
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  if (server) await new Promise((resolve,reject)=>{
    server.once('error',reject); server.stdout.once('data',resolve); server.once('exit',()=>reject(Error('Servidor local encerrou.')));
  });
  const browser=await chromium.launch({channel:process.env.QA_BROWSER_CHANNEL||'chrome'});
  try {
    for (const args of [[1440,900,false,false],[844,390,true,true],[568,320,true,false]]) await scenario(browser,...args);
  } finally {await browser.close();}
  fs.writeFileSync(path.join(out,'browser140.json'),JSON.stringify(rows,null,2));
  console.log('PASS: 3 layouts, automatic submission, reconnect, ranking, and clean battle transition.');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server?.kill());
