(function (D) {
  D.VERSION = "V1.16";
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
        name: "Pele",
        from: 1,
        to: 5,
        color: "#e78f9e",
        position: "0% 100%",
      },
      {
        id: "snow",
        name: "Intestino",
        from: 6,
        to: 10,
        color: "#b5a8e6",
        position: "0% 0%",
      },
      {
        id: "desert",
        name: "Pulmões",
        from: 11,
        to: 16,
        color: "#e9b194",
        position: "100% 100%",
      },
      {
        id: "volcano",
        name: "Coração",
        from: 17,
        to: 22,
        color: "#e96e7d",
        position: "100% 0%",
      },
    ],
    points: [[9,83],[19,79],[30,83],[40,77],[44,61],[33,49],[20,55],[10,36],[23,22],[40,28],[56,59],[58,80],[70,83],[83,77],[91,60],[77,50],[61,35],[56,18],[68,12],[79,23],[90,13],[91,36]],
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
  add("strength","Dano","Dano +5%",300);
  add("agility","Velocidade","+5%",40);
  add("critChance","Chance crítica","+1%",950,["strength",5]);
  add("critDamage","Dano crítico","+10%",100,["strength",5]);
  add("multishot","Anticorpos extras","+10 %",200,["strength",3]);
  add("piercing","Perfuração","+10 %",200,["multishot",3]);
  add("power","Repulsão","+1 px",20,["piercing",1]);
  add("wall","Integridade","+10 HP",100);
  add("wallDamage","Barreira · Dano","+1 dano/s",100);
  add("wallPulse","Barreira · Recarga","−0,1 s",90);
  for(const [key,name,spell,gain] of [
    ["fireDamage","Oxidação · Dano","fire","+5 dano"],
    ["fireArea","Oxidação · Área","fire","+5 px"],
    ["fireExtra","Oxidação · Extras","fire","+20 %"],
    ["iceArea","Neutrófilos · Área","ice","+8 px"],
    ["iceDuration","Neutrófilos · Duração","ice","+0,3 s"],
    ["icePropagation","Neutrófilos · Propagação","ice","Propagação; depois duração dupla"],
    ["feverRepulsion","Febre · Repulsão","lightning","+2 px"],
    ["feverPower","Febre · Potência","lightning","+1% comuns / +0,3% chefes"]
  ])add(key,name,gain,20,null,{currency:"yellow",spell});
  for(const key of ["fireExtra","feverRepulsion"])c.upgrades[key].max=10;
  // Acquired star levels only. Equipment bonuses remain separate and additive.
  D.starBonus=(key,n)=>({
    fireDamage:5*Math.min(n,10)+3*Math.max(0,n-10),
    fireArea:5*Math.min(n,5)+4*Math.min(5,Math.max(0,n-5))+3*Math.max(0,n-10),
    iceDuration:(3*Math.min(n,5)+2*Math.min(5,Math.max(0,n-5))+Math.max(0,n-10))/10,
    feverRepulsion:2*Math.min(n,10)+Math.max(0,n-10)
  })[key];
  D.starGain=(p,key,n=1)=>D.starBonus(key,p.levels[key]+n)-D.starBonus(key,p.levels[key]);
  D.spellStats=(p,key,rulesVersion=14)=>{
    const s=c.spells[key];if(!s)return null;const l=p.levels,out={...s};
    if(key==="fire"){out.damage=25+(rulesVersion>=19?D.starBonus('fireDamage',l.fireDamage):5*l.fireDamage);out.radius=50+(rulesVersion>=19?D.starBonus('fireArea',l.fireArea):5*l.fireArea);out.extra=l.fireExtra*(rulesVersion>=14?2:1);}
    if(key==="ice"){out.radius=rulesVersion>=14?80+8*l.iceArea:50+5*l.iceArea;out.freeze=3+(rulesVersion>=19?D.starBonus('iceDuration',l.iceDuration):.3*l.iceDuration);out.propagation=Math.min(1,l.icePropagation/(rulesVersion>=14?5:10));out.doubleDuration=Math.max(0,(l.icePropagation-(rulesVersion>=14?5:10))/(rulesVersion>=14?5:10));}
    if(key==="lightning"){out.knockback=1+(rulesVersion>=19?D.starBonus('feverRepulsion',l.feverRepulsion):(rulesVersion>=14?1:.5)*l.feverRepulsion);out.commonPercent=.10+.01*l.feverPower;out.bossPercent=.03+.003*l.feverPower;}
    return out;
  };
  // Lote Muse: desbloqueio progressivo das skills — 1 por fase (1/2/3).
  // Save antigo: a fase alcançada (highestUnlocked / completed) libera as
  // skills correspondentes; nada se perde.
  D.spellUnlockStage = (key) => (c.spells[key] && c.spells[key].unlockStage) || 1;
  D.spellUnlocked = (profile, key) => {
    const stage = Math.max(1, profile ? (profile.highestUnlocked || 1) : 1);
    return stage >= D.spellUnlockStage(key);
  };
  D.spellMicro = (key) => (D.I18N ? D.I18N.t((c.spells[key] && c.spells[key].microKey) || '') : '');
  D.spellAvailability=(g,key)=>!g||g.state!=="running"?"Batalha em pausa":g.cooldowns[key]>0?`Recarga: ${D.format(g.cooldowns[key])} s`:"";
  D.selectSpell=(app,key)=>{
    if(!app.game || app.game.state!=="running" || app.game.cooldowns[key]>0)return false;
    // Lote Muse: skill bloqueada não dispara — nem por tecla, nem por clique.
    if(app.game.stage < D.spellUnlockStage(key)){ D.Audio.event('unavailable'); return false; }
    if(key==="lightning"){app.cast(key,app.aim);return false;}
    app.selected=key;return true;
  };
})(window.Defender);
