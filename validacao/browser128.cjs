const fs=require('fs'),path=require('path'),a=require('assert/strict'),pw=require(path.join(require('os').tmpdir(),'defender-v13-qa/node_modules/playwright'));
const url=process.env.QA_URL||'http://127.0.0.1:4178',out=path.join(__dirname,'capturas-v128');fs.mkdirSync(out,{recursive:true});
const fixture=require('./fixtures/v127-stars.json'),report={url,errors:[],rows:[],physicalDevices:false};
const rect=async loc=>{const b=await loc.boundingBox();return Object.fromEntries(Object.entries(b).map(([k,v])=>[k,Math.round(v*100)/100]));};
async function ready(p){await p.goto(url);await p.waitForFunction(()=>window.defenderApp);a.equal(await p.evaluate(()=>Defender.VERSION),'V1.28');}
async function profile(p){await p.evaluate(q=>{const app=defenderApp;app.game=null;app.profile=structuredClone(q);app.profile.rewardedBosses=[5];Defender.Save.validate(app.profile);Defender.Save.write(app.profile);app.ui.home();},fixture);}
async function capture(p,name){await p.evaluate(()=>Promise.all([...document.images].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.decode().catch(()=>{}))));await p.screenshot({path:path.join(out,name+'.png'),scale:'css'});}
async function desktop(b,name){
 const c=await b.newContext({viewport:{width:1366,height:768}}),p=await c.newPage();p.on('pageerror',e=>report.errors.push(e.message));await ready(p);
 a.equal(await p.evaluate(()=>Defender.Audio.enabled),true);a.equal(await p.evaluate(()=>Defender.Audio.context),null);
 const nodes=p.locator('[data-stage]:visible');let tested=0;
 for(const node of await nodes.all()){
  await p.mouse.move(0,0);const before=await rect(node);await node.hover();await p.waitForTimeout(220);a.deepEqual(await rect(node),before,'hover stays anchored');await p.mouse.down();await p.waitForTimeout(100);a.deepEqual(await rect(node),before,'active stays anchored');await p.mouse.move(0,0);await p.mouse.up();await node.focus();a.deepEqual(await rect(node),before,'focus stays anchored');tested++;
 }
 await capture(p,name+'-map');await p.locator('[data-stage="1"]').click();
 const tip=p.locator('#hard-requirement128'),hard=p.locator('[data-popup-mode="hard"]');a.ok(await tip.isHidden());const panel=await rect(p.locator('.stage-popup'));
 await hard.hover();a.ok(await tip.isVisible());a.deepEqual(await rect(p.locator('.stage-popup')),panel);a.equal(await p.evaluate(()=>defenderApp.profile.mode),'normal');await capture(p,name+'-locked-tooltip');await p.mouse.move(0,0);a.ok(await tip.isHidden());
 await hard.focus();a.ok(await tip.isVisible());await p.keyboard.press('Escape');a.ok(await tip.isHidden());a.ok(await p.locator('.stage-popup').isVisible());await p.keyboard.press('Escape');a.equal(await p.locator('.stage-popup').count(),0);
 const audioSupported=await p.evaluate(()=>!!(window.AudioContext||window.webkitAudioContext));
 if(audioSupported){await p.waitForFunction(()=>Defender.Audio.context?.state==='running');await p.waitForFunction(()=>Defender.Audio.played>0);}
 else{a.equal(await p.evaluate(()=>Defender.Audio.enabled),true);a.equal(await p.evaluate(()=>Defender.Audio.gestured),true);}
 await profile(p);await p.locator('[data-stage="1"]').click();a.equal(await p.locator('[data-popup-mode="hard"]').getAttribute('aria-pressed'),'true');a.equal(await tip.count(),0);a.equal(await p.locator('.sentinel-ready118').count(),0);a.ok(!(await p.locator('.stage-popup').innerText()).includes('Sentinela pronto'));a.equal(await p.evaluate(()=>defenderApp.game),null);
 await p.locator('[data-popup-mode="normal"]').click();a.equal(await p.evaluate(()=>defenderApp.profile.mode),'normal');await p.waitForTimeout(200);a.equal(await p.locator('[data-popup-mode="normal"]').getAttribute('aria-pressed'),'true');await capture(p,name+'-manual-normal');await p.locator('.stage-close').click();
 await p.evaluate(()=>{const app=defenderApp;app.profile.hardWins[1]=true;app.profile.red={earned:1,available:1,invested:0};Defender.Save.write(app.profile);app.selectStage(2);app.ui.stagePopup();});a.equal(await p.locator('[data-popup-mode="hard"]').getAttribute('aria-pressed'),'true');await capture(p,name+'-completed-hard');await p.locator('.stage-close').click();
 await p.evaluate(()=>{defenderApp.ui.shop('yellow');defenderApp.ui.talentSelection='fireDamage';defenderApp.ui.shop();});a.match(await p.locator('.gain').innerText(),/\+3/);await capture(p,name+'-damage-gain');
 await p.evaluate(()=>{defenderApp.ui.talentSelection='fireArea';defenderApp.ui.shop();});a.match(await p.locator('.gain').innerText(),/\+3/);
 await p.evaluate(()=>{defenderApp.ui.talentSelection='iceDuration';defenderApp.ui.shop();});a.match(await p.locator('.gain').innerText(),/0,1/);
 await p.evaluate(()=>{defenderApp.ui.talentSelection='icePropagation';defenderApp.ui.shop();});a.match(await p.locator('.gain').innerText(),/\+10%/);await capture(p,name+'-propagation-gain');
 for(let n=11;n<=20;n++){await p.waitForFunction(()=>performance.now()>=(defenderApp.ui.purchaseUntil||0));await p.locator('[data-buy]').click();a.equal(await p.evaluate(()=>defenderApp.profile.levels.icePropagation),n);}
 a.equal(await p.evaluate(()=>Defender.spellStats(defenderApp.profile,'ice').doubleDuration),1);await capture(p,name+'-propagation-level20');
 await p.evaluate(()=>{defenderApp.ui.home();defenderApp.ui.menu();});
 // Fixture is manually muted; restoring true preference via the real button then muting tests persistence.
 if(!await p.evaluate(()=>Defender.Audio.enabled))await p.locator('[data-audio-toggle]').click();
 await p.locator('[data-audio-toggle]').click();a.equal(await p.evaluate(()=>Defender.Audio.enabled),false);await p.reload();await p.waitForFunction(()=>window.defenderApp);a.equal(await p.evaluate(()=>Defender.Audio.enabled),false);a.equal(await p.evaluate(()=>defenderApp.profile.sound),false);
 report.rows.push({engine:name,desktop:true,stageButtons:tested,hoverFocusActiveStable:true,hardTooltip:true,autoHard:true,completedHard:true,manualNormal:true,sentinelTextAbsent:true,actualGainLabels:true,newSound:true,trustedAudioStarted:audioSupported,audioLimitation:audioSupported?null:'This Windows WebKit build exposes no Web Audio API; preference and gesture verified, playback unavailable',muteReload:true});await c.close();
}
async function mobile(b,name){
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,...(name==='firefox'?{}:{isMobile:true})}),p=await c.newPage();p.on('pageerror',e=>report.errors.push(e.message));await ready(p);await p.locator('#play126').tap();
 for(const width of [320,375,390,430]){
  await p.setViewportSize({width,height:260});await p.waitForTimeout(130);await p.evaluate(()=>{const app=defenderApp;app.profile=Defender.newProfile();app.game=null;app.ui.home();});
  const nav=p.locator('.regions121'),bounds=await nav.locator('button').evaluateAll(els=>els.map(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e,'::before');return {x:b.x,y:b.y,right:b.right,bottom:b.bottom,w:b.width,h:b.height,font:getComputedStyle(e).fontSize,plaqueHeight:b.height-parseFloat(s.top)-parseFloat(s.bottom)};}));
  for(const b of bounds){a.ok(b.x>=0&&b.right<=width+.1&&b.w>=44&&b.h>=44,JSON.stringify(b));a.equal(b.font,'10px');a.equal(b.plaqueHeight,32);}
  await capture(p,`${name}-regions-${width}`);await p.locator('[data-stage="1"]').tap();
  const hard=p.locator('[data-popup-mode="hard"]'),tip=p.locator('#hard-requirement128'),before=await rect(p.locator('.stage-popup'));a.ok(await tip.isHidden());
  const h=await hard.boundingBox();await p.touchscreen.tap(h.x+h.width/2,h.y+h.height/2);a.ok(await tip.isVisible());a.equal(await p.evaluate(()=>defenderApp.profile.mode),'normal');a.equal(await p.evaluate(()=>defenderApp.game),null);a.deepEqual(await rect(p.locator('.stage-popup')),before);await capture(p,`${name}-touch-tooltip-${width}`);
  const tb=await tip.boundingBox();a.ok(tb.x>=0&&tb.x+tb.width<=width+.1);await p.locator('.stage-close').tap();
  await profile(p);await p.locator('[data-stage="1"]').tap();a.equal(await p.locator('[data-popup-mode="hard"]').getAttribute('aria-pressed'),'true');await p.locator('[data-popup-mode="normal"]').tap();a.equal(await p.evaluate(()=>defenderApp.profile.mode),'normal');await p.locator('.stage-close').tap();
  report.rows.push({engine:name,width,height:260,regionButtons:bounds,tooltipTouch:true,layoutStable:true,autoHard:true,manualNormal:true});
  await p.setViewportSize({width,height:740});await p.waitForFunction(()=>Defender.Mobile126.blocked);a.ok(await p.locator('#rotate').isVisible());await capture(p,`${name}-portrait-${width}`);
 }
 await c.close();
}
(async()=>{
 for(const name of (process.env.QA_ENGINE?[process.env.QA_ENGINE]:['chromium','webkit','firefox'])){
  const b=await pw[name].launch({headless:true,...(name==='chromium'?{executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1223/chrome-win64/chrome.exe'}:{})});
  try{await desktop(b,name);await mobile(b,name);}finally{await b.close();}
 }
 a.deepEqual(report.errors,[]);fs.writeFileSync(path.join(__dirname,'browser128.json'),JSON.stringify(report,null,2));console.log('V1.28 desktop and mobile browser acceptance passed:',report.rows.length,'rows');
})().catch(e=>{fs.writeFileSync(path.join(__dirname,'browser128-failure.json'),JSON.stringify({...report,failure:e.stack},null,2));console.error(e);process.exitCode=1;});
