(function (D) {
  D.VERSION = "V1.9";
  const c = D.CONFIG;
  c.difficultyOffset = 0;
  D.difficultyStage = (s) => s;
  Object.assign(c.waves, { hpGrowth: 0, speedGrowth: 0, damageGrowth: 0 });
  c.campaign = {
    counts: [
      26, 42, 65, 95, 140, 190, 250, 325, 420, 540, 680, 850, 1050, 1300, 1600,
      1950, 2350, 2800, 3300, 3900, 4600, 5400,
    ],
    bosses: [5, 10, 16, 22],
    regions: [
      {
        id: "forest",
        name: "Intestino",
        from: 1,
        to: 5,
        color: "#e78f9e",
        position: "0% 100%",
      },
      {
        id: "snow",
        name: "Pulmões",
        from: 6,
        to: 10,
        color: "#b5a8e6",
        position: "0% 0%",
      },
      {
        id: "desert",
        name: "Pele",
        from: 11,
        to: 16,
        color: "#e9b194",
        position: "100% 100%",
      },
      {
        id: "volcano",
        name: "Sangue",
        from: 17,
        to: 22,
        color: "#e96e7d",
        position: "100% 0%",
      },
    ],
    points: [
      [8, 90],
      [18, 86],
      [25, 80],
      [34, 83],
      [47, 80],
      [15, 46],
      [10, 39],
      [18, 34],
      [23, 28],
      [42, 27],
      [61, 70],
      [68, 66],
      [75, 62],
      [81, 58],
      [86, 56],
      [87, 52],
      [54, 32],
      [60, 28],
      [67, 24],
      [73, 21],
      [81, 20],
      [89, 22],
    ],
  };
  D.region = (stage) =>
    c.campaign.regions.find((r) => stage >= r.from && stage <= r.to) ||
    c.campaign.regions[0];
  // Display names only: the four existing boss instances keep their original types.
  D.bossName = (stage) => ({5: "Biofilme-Mãe", 10: "Colosso Fúngico", 16: "Célula-Fábrica", 22: "Colônia Alfa"})[stage] || "Chefe";
  D.isBoss = (stage) => c.campaign.bosses.includes(stage);
  D.stageTotal = (stage) =>
    c.campaign.counts[stage - 1] + (D.isBoss(stage) ? 1 : 0);
  c.bossRewards = {5: 500, 10: 1000, 16: 2000, 22: 5000};
  c.upgrades = {};
  const add=(key,name,gain,max,requires=null,extra={})=>{c.upgrades[key]={name,desc:gain,gain,max,requires,currency:"gold",...extra};};
  add("strength","Dano dos anticorpos","+5%",300);
  add("agility","Cadência","+5%",40);
  add("critChance","Crítico","+0,1 ponto percentual",950,["strength",5]);
  add("critDamage","Dano crítico","+10%",100,["strength",5]);
  add("multishot","Anticorpos extras","+10 pontos percentuais",200,["strength",3]);
  add("piercing","Perfuração","+10 pontos percentuais",200,["multishot",3]);
  add("power","Repulsão","+1 px",20,["piercing",1]);
  add("wall","Integridade","+10 HP",100);
  add("wallDamage","Barreira · Dano","+1 dano/s",100);
  add("wallPulse","Barreira · Recarga","−0,1 s",90);
  for(const [key,name,spell,gain] of [
    ["fireDamage","Oxidação · Dano","fire","+2 dano"],
    ["fireArea","Oxidação · Área","fire","+2 px"],
    ["fireExtra","Oxidação · Extras","fire","+10 pontos percentuais"],
    ["iceArea","Neutrófilos · Área","ice","+10 px"],
    ["iceDuration","Neutrófilos · Duração","ice","+0,1 s"],
    ["icePropagation","Neutrófilos · Propagação","ice","Propagação; depois duração dupla"],
    ["feverPower","Febre · Potência","lightning","+1% comuns / +0,3% chefes"]
  ])add(key,name,gain,20,null,{currency:"yellow",spell});
  D.spellStats=(p,key)=>{
    const s=c.spells[key];if(!s)return null;const l=p.levels,out={...s};
    if(key==="fire"){out.damage=50+2*l.fireDamage;out.radius=77+2*l.fireArea;out.extra=l.fireExtra;}
    if(key==="ice"){out.radius=77+10*l.iceArea;out.freeze=1+.1*l.iceDuration;out.propagation=Math.min(1,l.icePropagation/10);out.doubleDuration=Math.max(0,(l.icePropagation-10)/10);}
    if(key==="lightning"){out.commonPercent=.10+.01*l.feverPower;out.bossPercent=.03+.003*l.feverPower;}
    return out;
  };
  D.spellAvailability=(g,key)=>!g||g.state!=="running"?"Batalha em pausa":g.cooldowns[key]>0?`Recarga: ${D.format(g.cooldowns[key])} s`:"";
  D.selectSpell=(app,key)=>{
    const reason=D.spellAvailability(app.game,key);if(reason){app.ui.toast(reason);return false;}
    if(key==="lightning"){app.cast(key,app.aim);return false;}
    app.selected=key;app.game.shooting=false;return true;
  };
})(window.Defender);
