(function(D){
 const rows=[
 ['coolFire','Resfriamento Oxidativo','Recarga da Oxidação −20%.',1,'01_resfriamento_oxidativo'],
 ['coolIce','Resfriamento de Neutrófilos','Recarga dos Neutrófilos −20%.',1,'02_resfriamento_neutrofilos'],
 ['coolFever','Resfriamento Febril','Recarga da Febre −20%.',1,'03_resfriamento_febril'],
 ['acid','Secreção Ácida','15 px diante da barreira · 10 dano/s.',3,'04_poca_acida'],
 ['cryoHeal','Crioregeneração','Abater um inimigo congelado cura 1 HP.',2,'05_crioregeneracao'],
 ['thermoHeal','Termorregeneração','Cada abate pela Febre cura 5 HP.',2,'06_termorregeneracao'],
 ['residue','Resíduo Oxidante','Oxidação deixa uma poça por 3 s · 5 dano/s.',2,'07_residuo_oxidante'],
 ['autoFire','Oxidação Automática','Oxidação em um ponto aleatório a cada 20 s.',2,'08_oxidacao_automatica'],
 ['autoIce','Neutrófilos Automáticos','Neutrófilos em um ponto aleatório a cada 20 s.',2,'09_neutrofilos_automaticos'],
 ['autoFever','Febre Automática','Febre global a cada 30 s.',3,'10_febre_automatica']
 ];
 D.CONFIG.redUpgrades=Object.fromEntries(rows.map(([id,name,desc,cost,art])=>[id,{id,name,desc,cost:1,art}]));
 D.legacyRedCosts={coolFire:1,coolIce:1,coolFever:1,acid:3,cryoHeal:2,thermoHeal:2,residue:2,autoFire:2,autoIce:2,autoFever:3};
 D.redUnlocked=p=>p.hardWins.some(Boolean);
 D.hasRed=(p,id)=>!!p.redUpgrades?.includes(id);
 D.buyRed=(p,id)=>D.transact(p,q=>{
  const u=D.CONFIG.redUpgrades[id];
  if(!u||!D.redUnlocked(q)||D.hasRed(q,id)||q.red.available<u.cost)return false;
  q.red.available-=u.cost;q.red.invested+=u.cost;q.redUpgrades.push(id);q.redPaid[id]=u.cost;
 });
 D.talentDescription={
  fireExtra:'Cada nível dá 20% de chance de outra Oxidação em um ponto aleatório. A cada 5 níveis, uma explosão extra é garantida.',
  icePropagation:'Níveis 1–10: +10% de propagação por nível, com um terço da duração fora da área. Níveis 11–20: +10% de duração dupla por nível.',
  multishot:'Cada nível dá 10% de chance de disparar um anticorpo extra. A cada 10 níveis, um extra é garantido. IgM dobra o total.',
  wall:'Aumenta a integridade máxima da barreira em 10 HP por nível.',
  wallDamage:'Inimigos encostados na barreira recebem 1 de dano por segundo a mais por nível.',
  wallPulse:'A barreira empurra os inimigos em contato a cada 10 s. Cada nível reduz esse intervalo em 0,1 s, até 1 s.',
  feverRepulsion:'Febre empurra os inimigos em 1 px, mais 2 px por nível. Âncoras são imunes; chefes e bactérias resistem.',
  feverPower:'Febre atinge todos os inimigos. No Infecção Severa, causa metade do dano percentual.'
 };
 // Compatibility formulas are intentionally frozen for interrupted V1.8–V1.11 battles.
 D.legacySpellStats=(p,key)=>{
  const s={...D.CONFIG.spells[key]},l=p.levels;
  if(key==='fire')Object.assign(s,{damage:50+2*l.fireDamage,radius:77+2*l.fireArea,extra:l.fireExtra});
  if(key==='ice')Object.assign(s,{radius:77+10*l.iceArea,freeze:1+.1*l.iceDuration,propagation:Math.min(1,l.icePropagation/10),doubleDuration:Math.max(0,(l.icePropagation-10)/10)});
  if(key==='lightning')Object.assign(s,{commonPercent:.10+.01*l.feverPower,bossPercent:.03+.003*l.feverPower});
  return s;
 };
D.battleSpellStats=(g,key)=>{
  const p=g.legacyLevels?{...g.profile,levels:{...g.profile.levels,...g.legacyLevels}}:g.profile;
  return g.rulesVersion<12?D.legacySpellStats(p,key):D.spellStats(p,key,g.rulesVersion);
 };
})(window.Defender);
