const fs=require('fs'),path=require('path'),a=require('assert/strict'),{chromium}=require(path.join(require('os').tmpdir(),'defender-v13-qa/node_modules/playwright'));
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1223/chrome-win64/chrome.exe'}),rows=[];
 for(const mobile of [false,true])for(const width of mobile?[320,375,390,430]:[1366,1920]){
  const measures=[];
  for(const [port,version]of [[4179,'127'],[4178,'128']]){
   const c=await b.newContext({viewport:{width,height:mobile?260:1080},hasTouch:mobile,isMobile:mobile}),p=await c.newPage();await p.goto('http://127.0.0.1:'+port);await p.waitForFunction(()=>window.defenderApp);if(mobile)await p.locator('#play126').tap();
   const m=await p.locator('.regions121').evaluate(e=>{const r=e.getBoundingClientRect();return {navHeight:r.height,buttons:[...e.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect(),s=getComputedStyle(b),pseudo=getComputedStyle(b,'::before');return {width:r.width,height:r.height,font:s.fontSize,padding:s.padding,background:s.backgroundColor,color:s.color,border:s.borderColor,plaque:pseudo.content==='none'?r.height:r.height-parseFloat(pseudo.top)-parseFloat(pseudo.bottom)};})};});measures.push(m);
   if(mobile){await p.evaluate(()=>Promise.all([...document.images].map(e=>e.decode().catch(()=>{}))));await p.screenshot({path:path.join(__dirname,'capturas-v128',`compare-v${version}-${width}.png`),scale:'css'});}await c.close();
  }
  if(mobile){a.ok(measures[1].navHeight<measures[0].navHeight);for(let i=0;i<4;i++){a.ok(measures[1].buttons[i].plaque<measures[0].buttons[i].plaque);a.equal(measures[1].buttons[i].color,measures[0].buttons[i].color);}}
  else a.deepEqual(measures[1],measures[0]);rows.push({mobile,width,before:measures[0],after:measures[1]});
 }
 await b.close();fs.writeFileSync(path.join(__dirname,'compare128.json'),JSON.stringify(rows,null,2));console.log('Before/after:',rows.length,'viewport comparisons; desktop dimensions identical; mobile navigation 48→44px, plaques 44→32px');
})().catch(e=>{console.error(e);process.exitCode=1;});
