const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const pw=require(process.env.QA_PLAYWRIGHT||path.join(require('node:os').tmpdir(),'imunodef-qa/node_modules/playwright'));
const url=process.env.QA_URL||'http://127.0.0.1:4173',out=process.env.QA_OUT||'auditoria/v135';
const rows=[];

(async()=>{
  fs.mkdirSync(path.join(out,'capturas'),{recursive:true});
  const browser=await pw.chromium.launch();
  try{
    for(const [width,height] of [[1366,768],[568,320]]){
      const mobile=width===568;
      for(const [mode,hp,after] of [['normal',150,135],['hard',750,712.5]]){
        const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
        try{
          const errors=[];
          page.on('pageerror',e=>errors.push(e.message));
          await page.goto(url);
          await page.waitForFunction(()=>window.defenderApp);
          a.equal(await page.evaluate(()=>Defender.VERSION),'V1.35');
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
          const target=await page.evaluate(()=>{
            const g=defenderApp.game;
            g.hurtWall=()=>{};g.shooting=false;g.arrows.length=0;
            const visibleCyst=()=>g.enemies.find(e=>e.type==='cyst'&&e.x<1100);
            for(let i=0;i<1000&&g.state==='running'&&!visibleCyst();i++)g.update(.05);
            const e=visibleCyst();
            if(!e)throw Error('Cisto ausente da arena');
            // Preserve the rendered frame while a real keyboard or touch event casts Fever.
            g.update=()=>{};
            return {id:e.id,hp:e.hp,mode:g.mode,rules:g.rulesVersion};
          });
          a.deepEqual({hp:target.hp,mode:target.mode,rules:target.rules},{hp,mode,rules:35});
          if(mobile)await page.locator('[data-spell="lightning"]').tap();
          else await page.keyboard.press('3');
          const remaining=await page.evaluate(id=>defenderApp.game.enemies.find(e=>e.id===id).hp,target.id);
          a.equal(remaining,after);
          a.deepEqual(errors,[]);
          const screenshot=`capturas/febre-cisto-${mode}-${width}x${height}.png`;
          await page.screenshot({path:path.join(out,screenshot)});
          rows.push({width,height,mode,hpBefore:hp,hpAfter:remaining,screenshot});
          console.log(`${width}×${height} ${mode}: ${hp} → ${remaining} HP`);
        }finally{await page.close();}
      }
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{
  fs.writeFileSync(path.join(out,'browser135.json'),JSON.stringify({url,engine:'Chromium',scenario:'Perfil sintético, fluxo real de seleção e combate com tempo acelerado, barreira protegida e quadro estabilizado para acionar a Febre por teclado ou toque.',rows},null,2));
});
