const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const pw=require(process.env.QA_PLAYWRIGHT||path.join(require('node:os').tmpdir(),'imunodef-qa/node_modules/playwright'));
const url=process.env.QA_URL||'http://127.0.0.1:4173',out=process.env.QA_OUT||'auditoria/v134';
const rows=[];

(async()=>{
  fs.mkdirSync(path.join(out,'capturas'),{recursive:true});
  const browser=await pw.chromium.launch();
  try{
    for(const [width,height] of [[1366,768],[568,320]]){
      const mobile=width===568;
      for(const [mode,damage,speed,hp] of [['normal',5,30,150],['hard',50,60,750]]){
        const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
        try{
          const errors=[];
          page.on('pageerror',e=>errors.push(e.message));
          await page.goto(url);
          await page.waitForFunction(()=>window.defenderApp);
          a.equal(await page.evaluate(()=>Defender.VERSION),'V1.34');
          if(mobile)await page.locator('#entry126 button').click();
          await page.waitForFunction(()=>!Defender.Mobile126.blocked);
          await page.evaluate(()=>{
            const D=Defender,app=defenderApp,p=D.newProfile();
            p.stage=11;p.ratings.fill(3,0,11);
            p.completed=Array.from({length:11},(_,i)=>i+1);
            p.highestUnlocked=12;p.yellow={earned:33,available:33,invested:0};
            app.profile=D.Save.validate(p);app.ui.home();
          });
          await page.locator('[data-stage="11"]').click();
          await page.locator(`[data-popup-mode="${mode}"]`).click();
          await page.locator('[data-popup-play]').click();
          const stats=await page.evaluate(()=>{
            const g=defenderApp.game;
            g.hurtWall=()=>{};
            const visibleCyst=()=>g.enemies.find(e=>e.type==='cyst'&&e.x<1100);
            for(let i=0;i<1000&&g.state==='running'&&!visibleCyst();i++)g.update(.05);
            const e=visibleCyst();
            if(!e)throw Error('Cisto ausente da arena');
            g.pause();
            return {mode:g.mode,rules:g.rulesVersion,wave:g.waveVersion,hp:e.maxHp,damage:e.damage,speed:e.speed};
          });
          a.deepEqual(stats,{mode,rules:34,wave:7,hp,damage,speed});
          a.deepEqual(errors,[]);
          const screenshot=`capturas/cisto-${mode}-${width}x${height}.png`;
          await page.screenshot({path:path.join(out,screenshot)});
          rows.push({width,height,...stats,screenshot});
          console.log(`${width}×${height} ${mode}: ${damage} dano, ${speed} px/s, ${hp} HP`);
        }finally{await page.close();}
      }
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{
  fs.writeFileSync(path.join(out,'browser134.json'),JSON.stringify({url,engine:'Chromium',scenario:'Perfil sintético, fluxo real de seleção e combate com tempo acelerado, barreira protegida e pausa para captura.',rows},null,2));
});
