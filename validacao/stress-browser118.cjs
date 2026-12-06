const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||path.join(require('os').tmpdir(),'defender-v13-qa/node_modules/playwright'));
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||path.join(process.env.LOCALAPPDATA,'ms-playwright/chromium-1223/chrome-win64/chrome.exe'),args:['--enable-precise-memory-info']});
 const report={method:'Chromium real headless 1366x768. Cargas sintéticas de 10/60/120 s construídas com todas as gerações corretas. Barreira invulnerável apenas no harness; projéteis, colisões, renderização e armazenamento reais. Todos os sprites vivos desenhados; nenhuma amostragem. 15 segundos reais por carga. FPS medido por requestAnimationFrame, sem emulação de velocidade de CPU.',rows:[]};
 try{
 for(const second of [10,60,120]){
  const context=await browser.newContext({viewport:{width:1366,height:768}}),p=await context.newPage();await p.goto('http://127.0.0.1:4188/');await p.waitForFunction(()=>window.defenderApp);
  await p.evaluate(second=>{
   const D=Defender,q=D.newProfile();q.ratings[0]=q.ratings[1]=q.ratings[2]=1;q.completed=[1,2,3];q.highestUnlocked=4;q.yellow={earned:3,available:3,invested:0};q.mode='endless';
   const g=new D.Battle(q);g.hurtWall=()=>{};g.time=second;g.spawned=D.Endless18.totalAt(second);g.nextId=g.spawned+1;
   for(let i=0;i<g.spawned;i++){const origin=D.Endless18.entry(i),e=D.Endless18.scale(D.createEnemy(origin.type,1,origin.y,i+1,'endless',false,18),origin.second);e.scheduleIndex=i;e.x=D.CONFIG.wallX+e.radius*.65;g.enemies.push(e);}
   window.qa={second,initial:g.spawned,updates:[],renders:[],frames:[],last:performance.now()};let depth=0;const update=g.update.bind(g);g.update=dt=>{const start=performance.now();depth++;update(dt);depth--;if(depth===0)qa.updates.push(performance.now()-start);};
   const draw=defenderApp.renderer.draw.bind(defenderApp.renderer);defenderApp.renderer.draw=(...args)=>{const start=performance.now();draw(...args);qa.renders.push(performance.now()-start);qa.frames.push(start-qa.last);qa.last=start;};
   defenderApp.profile=q;defenderApp.game=g;defenderApp.resumedAt=performance.now();defenderApp.ui.hide();g.save();
  },second);
  await p.waitForTimeout(15000);
  const row=await p.evaluate(()=>{
   const g=defenderApp.game,start=performance.now(),saved=g.save(),saveMs=performance.now()-start,text=localStorage.getItem(Defender.Save.key),restored=Defender.Save.load();Defender.Save.validate(restored);
   const percentile=(values,p)=>values.toSorted((a,b)=>a-b)[Math.floor((values.length-1)*p)];
   return {loadSecond:qa.second,initial:qa.initial,expectedInitial:Defender.Endless18.totalAt(qa.second),elapsedSimulated:g.time-qa.second,spawned:g.spawned,expectedSpawned:Defender.Endless18.totalAt(g.time),alive:g.enemies.length,visible:defenderApp.renderer.visibleEnemies(g.enemies).length,killed:g.kills,fps:1000/(qa.frames.slice(5).reduce((a,b)=>a+b,0)/qa.frames.slice(5).length),updateMedianMs:percentile(qa.updates,.5),updateP95Ms:percentile(qa.updates,.95),renderP95Ms:percentile(qa.renders,.95),heapUsedMB:performance.memory?.usedJSHeapSize/1048576,saveMs,saveBytes:new TextEncoder().encode(text).length,saveSuccess:saved,restored:restored.battle?.spawned===g.spawned};
  });
  a.equal(row.visible,row.alive);a.equal(row.initial,row.expectedInitial);a.equal(row.spawned,row.expectedSpawned);a.equal(row.saveSuccess,true);a.equal(row.restored,true);report.rows.push(row);console.log(JSON.stringify(row));await context.close();
 }
 }finally{await browser.close();fs.writeFileSync(path.join(__dirname,'stress-browser-v118.json'),JSON.stringify(report,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1});
