const A=require('node:assert/strict'),path=require('node:path'),os=require('node:os'),fs=require('node:fs');
const {chromium}=require(process.env.QA_PLAYWRIGHT||path.join(os.tmpdir(),'imunodef-qa/node_modules/playwright'));
const out=process.env.QA_OUTPUT;
if(out)fs.mkdirSync(out,{recursive:true});
function clear(a,b){return a.x+a.width<=b.x+1||b.x+b.width<=a.x+1||a.y+a.height<=b.y+1||b.y+b.height<=a.y+1;}
(async()=>{const browser=await chromium.launch();try{
for(const [width,height,touch,reduced] of [[568,320,true,false],[844,390,true,true],[1366,768,false,false]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:reduced?'reduce':'no-preference'});
 p.setDefaultTimeout(6000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/api/endless/**',r=>r.abort());
 await p.addInitScript(() => localStorage.setItem('imunodef-intro-seen', '1'));
 await p.goto(process.env.QA_URL||'http://127.0.0.1:4185/');
 await p.waitForFunction(()=>window.defenderApp);
 if(touch){await p.evaluate(()=>{Defender.Mobile126.requestPresentation=()=>{}});await p.locator('#play126').tap();}
 const shot=async name=>{if(out){await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode().catch(()=>{}))));await p.screenshot({path:path.join(out,name+'.png')});}};
 const regions=p.locator('.regions121 button');
 A.deepEqual(await p.locator('.region-label143').allTextContents(),['Pele','Intestino','Pulmões','Coração']);
 A.deepEqual(await p.locator('.region-nutrients143').allTextContents(),['2×','3×','5×']);
 A.equal(await regions.nth(0).locator('.region-nutrients143').count(),0);
 A.equal(await regions.nth(1).isDisabled(),true);
 for(const button of (await regions.all()).slice(1)){
   const reward=button.locator('.region-nutrients143');
   const [a,b]=await Promise.all([reward.boundingBox(),button.locator('.region-label143').boundingBox()]);
   A.ok(clear(a,b),'O selo encobriu o nome da região.');
   const icon=reward.locator('img');
   A.equal(await icon.count(),1);
   A.ok(await icon.evaluate(async image=>{await image.decode();return image.naturalWidth>0&&image.src.endsWith(Defender.Assets.url('nutrientes'));}));
   A.equal(await reward.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
 }
 if(width===568){
   await p.evaluate(()=>{defenderApp.profile.highestUnlocked=22;defenderApp.ui.home();});
   await p.getByRole('button',{name:'Intestino',exact:true}).click();
   A.equal(await p.getByRole('button',{name:'Intestino',exact:true}).getAttribute('aria-pressed'),'true');
   await shot('mapa-multiplicadores');
   await p.evaluate(()=>{defenderApp.profile=Defender.newProfile();defenderApp.ui.home();});
 }
 await p.locator('.map-help141').click();
 A.equal(await p.locator('.lesson141').count(),3);
 A.equal(await p.locator('.help-preview141 details').count(),0);
 const visible=await p.locator('.lesson141 p').allInnerTexts();
 A.ok(visible.every(text=>text.trim().split(/\s+/).length<=15));
 if(width===568){await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>document.documentElement.classList.contains('portrait126'));await shot('como-jogar-retrato');await p.setViewportSize({width,height});}
 await p.locator('.help-close141').click();
 await p.locator('[data-stage="1"]').click();
 A.equal(await p.locator('[data-popup-mode="hard"]').getAttribute('aria-disabled'),'true');
 await p.locator('.stage-close').click();
 await p.evaluate(()=>{const g=defenderApp.profile;g.ratings[0]=3;g.highestUnlocked=2;defenderApp.ui.home()});
 await p.locator('[data-stage="1"]').click();
 const start=p.locator('[data-popup-play]');
 A.equal(await start.textContent(),'Infecção Severa');
 await p.locator('[data-popup-mode="normal"]').click();
 A.equal(await start.textContent(),'Iniciar ▸');
 await p.locator('[data-popup-mode="hard"]').click();
 A.equal(await start.textContent(),'Infecção Severa');
 A.equal(await start.evaluate(e=>getComputedStyle(e,'::before').animationName),reduced?'none':'heat-breathe143');
 if(width===568)await shot('iniciar-infeccao-severa');
 await start.click();
 const badge=p.locator('#severe-hud143'),entry=p.locator('#phase-intro142');
 await badge.waitFor();await entry.waitFor();
 A.equal(await p.evaluate(()=>defenderApp.game.mode),'hard');
 for(const selector of ['#hp-text','#phase-intro142','#pause','.spell.fire']){
   const [a,b]=await Promise.all([badge.boundingBox(),p.locator(selector).boundingBox()]);
   if(b)A.ok(clear(a,b),selector);
 }
 if(width===568)await shot('hud-infeccao-severa');
 await p.waitForFunction(()=>defenderApp.renderer.membrane143?.length===4);
 const ambient=await p.evaluate(()=>{
   const {renderer,game}=defenderApp;
   const canvas=document.createElement('canvas');
   canvas.width=1200;canvas.height=700;
   const c=canvas.getContext('2d',{willReadFrequently:true});
   const originalTime=game.time;
   const originalMs=Defender.Visual120.ms;
   const areas=[[185,210,120,260],[1010,205,155,250],[395,44,400,140],[395,549,400,143],[420,210,535,285]];
   const sample=(t,ms)=>{
     Defender.Visual120.ms=ms;
     game.time=t;
     c.drawImage(renderer.background,0,0);
     Defender.BattleVisual141.paintAmbient(c,game,renderer);
     return areas.map(area=>c.getImageData(...area).data);
   };
   const positions = (a,b) => a.map((left,i)=>left.reduce((sum,v,j)=>sum+Number(j%4===0&&
     Math.abs(v-b[i][j])+Math.abs(left[j+1]-b[i][j+1])+Math.abs(left[j+2]-b[i][j+2])>=11),0));
   const normal=positions(sample(1.4,16),sample(4,16));
   const limited=positions(sample(1.4,42),sample(4,42));
   game.time=originalTime;Defender.Visual120.ms=originalMs;
   return {normal,limited};
 });
 if(reduced) A.deepEqual(ambient,{normal:[0,0,0,0,0],limited:[0,0,0,0,0]});
 else {
   A.ok(ambient.normal.slice(0,4).every(count=>count>400),JSON.stringify(ambient));
   A.ok(ambient.limited.slice(0,2).every(count=>count>400),JSON.stringify(ambient));
   A.equal(ambient.normal[4],0);
   A.deepEqual(ambient.limited.slice(2),[0,0,0]);
 }
 if(out&&width===568){
   const frames=path.join(out,'membrana-frames');fs.mkdirSync(frames,{recursive:true});
   await p.evaluate(()=>{defenderApp.game.update=()=>{};document.getElementById('phase-intro142').hidden=true;});
   for(let i=0;i<18;i++){
     await p.evaluate(t=>{defenderApp.game.time=t;Defender.Visual120.ms=16;},i*.32);
     await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
     await p.screenshot({path:path.join(frames,String(i).padStart(2,'0')+'.png')});
   }
 }
 console.log('Diferença de pixels nas bordas e no centro',JSON.stringify(ambient));
 A.deepEqual(errors,[]);
 console.log(width+'×'+height+' · trava, Normal/Severa, aviso, HUD, guia e camada ambiente verificados.');
 await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
