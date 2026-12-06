const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {DatabaseSync}=require('node:sqlite');
const {chromium}=require(path.join(require('os').tmpdir(),'defender-v13-qa/node_modules/playwright'));
function database(){const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(path.join(__dirname,'../migrations/0001.sql'),'utf8'));return {db,prepare(sql){return {sql,params:[],bind(...p){this.params=p;return this;},async first(){return db.prepare(sql).get(...this.params)||null;},async all(){return {results:db.prepare(sql).all(...this.params)};},async run(){return db.prepare(sql).run(...this.params);}};},async batch(statements){db.exec('BEGIN');try{const result=statements.map(x=>db.prepare(x.sql).run(...x.params));db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}};}
(async()=>{
 const {onRequest}=await import('../functions/api/endless/[[path]].js'),db=database(),calls=[],errors=[];
 const b=await chromium.launch({headless:true,executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1223/chrome-win64/chrome.exe'});
 const context=await b.newContext(),p=await context.newPage();let offline=false,late=false;
 p.on('pageerror',e=>errors.push(e.message));
 await context.route('https://imunodef.pages.dev/api/endless/**',async route=>{
  const r=route.request(),pathname=new URL(r.url()).pathname.split('/').pop();calls.push({path:pathname,method:r.method(),origin:r.headers().origin});
  if(offline)return route.abort('internetdisconnected');
  if(late&&pathname==='start')await new Promise(resolve=>setTimeout(resolve,400));
  const headers={...r.headers(),'CF-Connecting-IP':'127.0.0.1'};
  const response=await onRequest({request:new Request(r.url(),{method:r.method(),headers,body:r.postData()||undefined}),env:{DB:db},params:{path:[pathname]}});
  await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()});
 });
 const out=path.join(__dirname,'capturas-regressao-v127');fs.mkdirSync(out,{recursive:true});
 await p.goto(process.env.QA_URL||'http://127.0.0.1:4177');await p.waitForFunction(()=>window.defenderApp);a.equal(await p.evaluate(()=>Defender.VERSION),'V1.27');
 async function profile(){await p.evaluate(()=>{const D=Defender,app=defenderApp,q=D.newProfile();q.ratings.fill(3);q.hardWins.fill(true);q.completed=Array.from({length:22},(_,i)=>i+1);q.highestUnlocked=22;q.campaignCompleted=true;q.yellow={earned:66,available:66,invested:0};q.red={earned:22,available:22,invested:0};app.profile=q;app.game=null;D.Save.write(q);});}
 await profile();
 // Browser clicks verify the emphasized action opens the real talent tree in every result mode.
 for(const [width,height]of [[1920,1080],[1366,768]]){
  await p.setViewportSize({width,height});
  for(const [mode,victory]of [['normal',true],['normal',false],['hard',true],['hard',false],['endless',false]]){
   await p.evaluate(({mode,victory})=>{const app=defenderApp,D=Defender;app.ui.tab='red';app.profile.mode=mode;app.profile.stage=4;app.profile.battle=null;const g=app.game=new D.Battle(app.profile,app.event);g.update=()=>{};g.state=victory?'victory':'defeat';g.time=10;g.kills=10;app.ui.result({mode,victory,stage:4,kills:10,gold:'50',red:mode==='hard'&&victory?1:0,yellow:0,rating:3,previous:3,damageTaken:0,initialMaxHp:100,summonKills:0});}, {mode,victory});
   const skip=p.locator('.outcome-skip');if(await skip.count())await skip.click();await p.waitForTimeout(victory?1400:370);
   const primary=p.locator('.outcome button.buy,.endless-actions118 button.primary');a.equal(await primary.count(),1);a.match(await primary.innerText(),/Melhorar talentos/);
   const rect=await primary.boundingBox();a.ok(rect&&rect.width>0&&rect.x>=0&&rect.x+rect.width<=width+1);
   await primary.scrollIntoViewIfNeeded();if(mode==='hard'&&victory||mode==='endless')await p.screenshot({path:path.join(out,`${mode}-${width}.png`)});
   await primary.click();a.equal(await p.locator('.tree-viewport').count(),1,JSON.stringify({width,mode,victory,state:await p.evaluate(()=>({view:defenderApp.ui.lastView,tab:defenderApp.ui.tab,battle:!!defenderApp.profile.battle,text:document.querySelector('#toast').textContent,overlay:document.querySelector('#overlay').textContent.slice(-300)}))}));
  }
 }
 await p.setViewportSize({width:1366,height:768});await profile();
 // Normal Hard kill produces no announcement; legitimate transient banners are actually cleared.
 await p.evaluate(()=>{const app=defenderApp,D=Defender;app.profile.mode='hard';app.start();app.game.update=()=>{};const e=D.createEnemy('imp',1,300,1,'hard',false,19);e.scheduleIndex=0;app.game.hurtEnemy(e,e.maxHp);});
 a.doesNotMatch(await p.locator('#announcement').innerText(),/CHEFE/);await p.waitForTimeout(2600);a.equal(await p.locator('#announcement').innerText(),'');
 await profile();await p.evaluate(()=>{defenderApp.ui.endlessMenu();});await p.locator('[data-endless-play]').click();
 await p.evaluate(async()=>{await defenderApp.game.rankRequest;defenderApp.game.update=()=>{};});a.ok(await p.evaluate(()=>defenderApp.game.rankTicket?.id));
 async function defeat(kills){db.db.exec('UPDATE runs SET started=started-20000');await p.evaluate(kills=>{const app=defenderApp,g=app.game;g.kills=kills;g.time=10;g.state='defeat';g.profile.battle=null;Defender.recordEndless118(g);app.ui.result({mode:'endless',kills,gold:String(kills)});},kills);}
 await defeat(10);await p.locator('.record-details121 summary').click();await p.locator('.record-form118 button').click();await p.waitForFunction(()=>document.querySelector('.rank-confirm118')?.textContent.includes('POSIÇÃO GLOBAL #1'));
 const first=await p.evaluate(()=>defenderApp.game.rankTicket.id);await p.locator('[data-action="retry"]').click();await p.evaluate(async()=>{await defenderApp.game.rankRequest;defenderApp.game.update=()=>{};});a.notEqual(await p.evaluate(()=>defenderApp.game.rankTicket.id),first);
 await defeat(11);await p.locator('.record-details121 summary').click();await p.locator('.record-form118 button').click();await p.waitForFunction(()=>document.querySelector('.rank-confirm118')?.textContent.includes('POSIÇÃO GLOBAL #1'));a.equal(db.db.prepare('SELECT kills FROM records').get().kills,11);
 // A stale identity is renewed, rather than silently leaving every new run offline.
 await p.evaluate(()=>localStorage.setItem('imunodef-ranking18',JSON.stringify({token:'stale'})));await p.locator('[data-action="retry"]').click();await p.evaluate(async()=>{await defenderApp.game.rankRequest;defenderApp.game.update=()=>{};});a.ok(await p.evaluate(()=>defenderApp.game.rankTicket?.id));
 // Delay start until after defeat: the ticket updates pending record, never restores a finished battle.
 late=true;await defeat(12);await p.locator('[data-action="retry"]').click();await p.evaluate(()=>{const g=defenderApp.game;g.update=()=>{};g.kills=20;g.time=10;g.state='defeat';g.profile.battle=null;Defender.recordEndless118(g);});await p.evaluate(async()=>await defenderApp.game.rankRequest);a.equal(await p.evaluate(()=>defenderApp.profile.battle),null);a.equal(await p.evaluate(()=>Defender.meta119(defenderApp.profile).pending.online),true);late=false;
 // Browser offline failure uses a readable error and preserves the profile's personal best.
 offline=true;await p.evaluate(()=>defenderApp.ui.ranking118());await p.waitForFunction(()=>document.querySelector('.rank-error118'));a.match(await p.locator('.rank-error118').innerText(),/Sem conexão/);a.ok(await p.evaluate(()=>Defender.meta119(defenderApp.profile).best));offline=false;
 // File launcher uses the same online endpoint and keeps the file origin's save storage.
 const file=await context.newPage();await file.goto(pathToFileURL(path.join(__dirname,'../jogo/index.html')).href);await file.waitForFunction(()=>window.defenderApp);await file.evaluate(()=>defenderApp.ui.ranking118());await file.waitForFunction(()=>document.querySelector('.rank-list118'));a.equal(await file.locator('.rank-error118').count(),0);a.ok(calls.some(x=>x.origin==='null'));
 await file.close();await b.close();a.deepEqual(errors,[]);
 fs.writeFileSync(path.join(__dirname,'regressao127.json'),JSON.stringify({errors,viewports:2,resultModes:5,checks:['talent navigation','Hard kill/no boss banner','announcement expiry','start/submit/retry with real SQLite handler','stale identity renewal','late ticket','offline error','file origin ranking'],calls},null,2));console.log('V1.27 desktop/ranking regression passed');
})().catch(e=>{console.error(e);process.exit(1)});
