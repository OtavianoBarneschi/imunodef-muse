// Read production and exercise isolated browser-only campaign fixtures. No global score submissions.
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require(path.join(require('os').tmpdir(),'defender-v13-qa/node_modules/playwright'));
const out=path.join(__dirname,'capturas-producao-v118');fs.mkdirSync(out,{recursive:true});const base='https://imunodef.pages.dev',report={url:base,method:'Real production, clean isolated browser profile; advanced campaign fixture only in browser, no test scores submitted to production',errors:[],captures:[],files:[]};
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:path.join(process.env.LOCALAPPDATA,'ms-playwright/chromium-1223/chrome-win64/chrome.exe')});try{
 const context=await browser.newContext({viewport:{width:1366,height:768}}),p=await context.newPage();p.on('pageerror',e=>report.errors.push(e.message));
 await p.goto(base+'/?release=118');await p.waitForFunction(()=>window.defenderApp);report.version=await p.evaluate(()=>Defender.VERSION);a.equal(report.version,'V1.18');a.match(await p.title(),/V1\.18/);
 await p.locator('[data-stage="1"]').click();await p.locator('.stage-popup').waitFor();await p.screenshot({path:path.join(out,'mapa-popup.png')});report.captures.push('mapa-popup');
 for(const [width,height]of [[1366,768],[1920,1080],[844,390],[390,844]]){
  await p.setViewportSize({width,height});await p.evaluate(()=>defenderApp.ui.ranking118());await p.waitForFunction(()=>document.querySelector('.my-rank118'));await p.screenshot({path:path.join(out,`ranking-${width}x${height}.png`)});report.captures.push(`ranking-${width}x${height}`);
 }
 await p.setViewportSize({width:1366,height:768});
 await p.evaluate(()=>{const D=Defender,q=D.newProfile();q.ratings.fill(1,0,5);q.completed=[1,2,3,4,5];q.highestUnlocked=6;q.yellow={earned:5,available:5,invested:0};q.rewardedBosses=[5];D.meta118(q).shape='strip';defenderApp.profile=q;defenderApp.game=null;D.Save.write(q);defenderApp.start();});
 await p.waitForFunction(()=>defenderApp.game.sentinelShots.some(s=>s.life>.1));await p.evaluate(()=>{const g=defenderApp.game;g.update=()=>{};defenderApp.aim={x:650,y:350};g.aim=defenderApp.aim;defenderApp.selected='fire';});await p.waitForFunction(()=>Defender.Assets.status().pending.length===0);await p.screenshot({path:path.join(out,'combate-sentinela-faixa.png')});report.captures.push('combate-sentinela-faixa');
 report.mechanics=await p.evaluate(()=>({rules:defenderApp.game.rulesVersion,shape:defenderApp.game.oxidationShape,sentinelShots:defenderApp.game.sentinelShots.length,visible:defenderApp.renderer.visibleEnemies(defenderApp.game.enemies).length,living:defenderApp.game.enemies.filter(e=>!e.dead).length}));a.equal(report.mechanics.rules,18);a.equal(report.mechanics.shape,'strip');a.equal(report.mechanics.sentinelShots,1);a.equal(report.mechanics.visible,report.mechanics.living);await context.close();
 for(const file of ['index.html','src/progression118.js','src/interface118.js','src/save.js','src/sprites.js','v118.css']){const response=await fetch(base+'/'+file+'?release=118');a.equal(response.status,200);const remote=(await response.text()).replace(/\r\n/g,'\n'),local=fs.readFileSync(path.join(__dirname,'../jogo',file),'utf8').replace(/\r\n/g,'\n');a.equal(remote,local,file);report.files.push({file,normalizedSha256:crypto.createHash('sha256').update(remote).digest('hex')});}
 const ranking=await fetch(base+'/api/endless/ranking');a.equal(ranking.status,200);const data=await ranking.json();a.equal(data.balance,'endless18-1');report.ranking={status:ranking.status,balance:data.balance,records:data.top.length};a.deepEqual(report.errors,[]);report.passed=true;
}finally{await browser.close();fs.writeFileSync(path.join(__dirname,'production-v118.json'),JSON.stringify(report,null,2));}console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
