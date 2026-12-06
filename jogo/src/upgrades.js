(function(D){
 const E=D.Economy;
 D.format=(n,d=1)=>n.toLocaleString('pt-BR',{maximumFractionDigits:d});
 D.unlocked=(p,key)=>{const u=D.CONFIG.upgrades[key],r=u?.requires;return !!u&&(!r||p.levels[r[0]]>=r[1]||p.levels[key]>0);};
 D.progression=n=>({guaranteed:Math.floor(n/10),chance:n%10/10});
 D.rollProgression=(n,random=Math.random)=>Math.floor(n/10)+(n%10>0&&random()<n%10/10?1:0);
 D.stats=(p,legacy=false,rulesVersion=12)=>{
  const c=D.CONFIG,l=p.levels,current=c.bows.find(b=>b.id===p.bow)||c.bows[0],b=legacy?{...current,...({power:{damage:1.45,rate:1,arrows:1},hurricane:{damage:1,rate:1.3,arrows:1},phantom:{damage:1.15,rate:1.15,arrows:2}}[p.bow]||{})}:rulesVersion===10?{...current,...({phantom:{damage:.5,rate:1}}[p.bow]||{})}:current;
  return {maxHp:(c.wall.base+c.wall.perLevel*l.wall)*(!legacy&&b.thermal?.5:1),wallDamage:l.wallDamage,wallPulseInterval:Math.max(1,10-.1*l.wallPulse),
   damage:c.arrow.damage*Math.pow(1.05,l.strength)*b.damage,interval:(rulesVersion<12?.32:c.arrow.interval)*Math.pow(1.05,-l.agility)/b.rate,
   arrows:(!legacy?1:b.arrows)+Math.floor(l.multishot/10),arrowFactor:!legacy&&b.id==='phantom'?2:1,pierceFactor:!legacy&&b.id==='power'?2:1,extraArrowChance:l.multishot%10/10,piercing:Math.floor(l.piercing/10),pierceChance:l.piercing%10/10,
   critical:D.unlocked(p,'critChance')?Math.min(1,.05+(rulesVersion<12?.001:.01)*l.critChance):0,criticalMultiplier:rulesVersion<12?2*Math.pow(1.1,l.critDamage):2+.1*l.critDamage,bow:b,knockback:l.power*c.arrow.knockback};
 };
 D.talentCost=E.cost;
 D.quote=(p,key,batch=1)=>{
  const u=D.CONFIG.upgrades[key];if(!u||![1,10].includes(batch))return null;
  const from=p.levels[key],count=Math.min(u.currency==='yellow'?1:batch,u.max-from),to=from+count;
  const cost=u.currency==='yellow'?BigInt(count):E.sum(from,count);
  return {key,from,to,count,currency:u.currency,cost,affordable:u.currency==='yellow'?p.yellow.available>=count:E.amount(p.gold)>=cost};
 };
 D.upgradeCost=(p,key)=>D.quote(p,key)?.cost??null;
 D.buyUpgrade=(p,key,batch=1)=>D.transact(p,q=>{
  const plan=D.quote(q,key,batch);if(!plan||!plan.count||!plan.affordable||!D.unlocked(q,key))return false;
  if(plan.currency==='gold'){if(!E.spend(q,plan.cost))return false;}else{q.yellow.available-=plan.count;q.yellow.invested+=plan.count;}
  q.levels[key]=plan.to;q.investments[key].push({from:plan.from,to:plan.to,cost:plan.cost.toString(),currency:plan.currency});
 });
 D.buyBow=(p,id)=>D.transact(p,q=>{
  const b=D.CONFIG.bows.find(b=>b.id===id);if(!b)return false;
  if(!q.owned.includes(id)){if(!D.FragmentEconomy.spend(q,b.fragmentCost))return false;q.owned.push(id);q.equipmentPaid[id]='0';q.fragmentPaid[id]=String(b.fragmentCost);q.specializations[id]=[];}
  q.bow=id;
 });
 D.refundQuote=p=>({gold:E.investments(p,'gold'),yellow:Number(E.investments(p,'yellow')),red:p.red.invested,levels:Object.values(p.levels).reduce((a,b)=>a+b,0)+p.redUpgrades.length});
 D.refundAll=p=>D.transact(p,q=>{
  const refund=D.refundQuote(q);if(!refund.levels)return false;
  if(!D.Save.backup(q,"refund"))return false;
  q.gold=(E.amount(q.gold)+refund.gold).toString();q.yellow.available+=refund.yellow;q.yellow.invested-=refund.yellow;
  for(const key of Object.keys(q.levels)){q.levels[key]=0;q.investments[key]=[];}
  q.red.available+=refund.red;q.red.invested=0;q.redUpgrades=[];q.redPaid={};
  q.history.refunds++;
 });
 D.refundResources=(p,kind)=>{
  if(!['nutrients','stars','immunities'].includes(kind))return false;
  return D.transact(p,q=>{
   const gold=kind==='nutrients',combined=kind==='stars',keys=Object.keys(q.levels).filter(k=>(D.CONFIG.upgrades[k].currency==='gold')===gold);
   const amount=keys.reduce((n,k)=>n+q.investments[k].reduce((a,x)=>a+E.amount(x.cost),0n),0n);
   if(!amount&&(!combined||!q.red.invested))return false;
   if(!D.Save.backup(q,'refund-'+kind))return false;
   if(gold)q.gold=(E.amount(q.gold)+amount).toString();
   else{q.yellow.available+=Number(amount);q.yellow.invested-=Number(amount);}
   if(combined){q.red.available+=q.red.invested;q.red.invested=0;q.redUpgrades=[];q.redPaid={};}
   for(const k of keys){q.levels[k]=0;q.investments[k]=[];}
   q.history.refunds++;D.Save.validate(q);
  });
 };
 D.refundNutrients=p=>D.refundResources(p,'nutrients');
 D.refundImmunities=p=>D.refundResources(p,'immunities');
 D.refundStars=p=>D.refundResources(p,'stars');
 D.refundRed=p=>D.transact(p,q=>{
  if(!q.red.invested)return false;
  D.Save.validate(q);if(!D.Save.backup(q,'refund-red'))return false;
  q.red.available+=q.red.invested;q.red.invested=0;q.redUpgrades=[];q.redPaid={};q.history.refunds++;
  D.Save.validate(q);
 });
 D.upgradeEffect=(p,key,delta=0)=>{
  const q={...p,levels:{...p.levels,[key]:Math.min(D.CONFIG.upgrades[key].max,p.levels[key]+delta)}},n=q.levels[key],s=D.stats(q),f=D.format;
  const plain={strength:()=>`Dano: ${f(s.damage)}`,agility:()=>`Velocidade: ${f(1/s.interval,2)}/s`,critChance:()=>`Chance crítica: ${f(s.critical*100)}%`,critDamage:()=>`Dano crítico: ${f(s.criticalMultiplier*100,2)}%`,wall:()=>`Integridade: ${f(s.maxHp)} HP`,wallDamage:()=>`Contato: ${f(s.wallDamage)} dano/s`,wallPulse:()=>`Defesa periódica: ${f(s.wallPulseInterval)} s`,power:()=>`Empurrão: ${f(s.knockback)} px`};
  if(plain[key])return plain[key]();
  if(key==='multishot')return `${s.arrows*s.arrowFactor} garantido(s) · ${n%10*10}% de +${s.arrowFactor}`;
  if(key==='piercing'){const factor=s.pierceFactor,base=factor===2?Math.max(1,2*s.piercing):s.piercing,extra=factor===2?Math.max(1,2*(s.piercing+1))-base:1;return `${base} alvo(s) adicional(is) · ${n%10*10}% de +${extra}`;}
  if(key==='fireExtra')return `${Math.floor(n/5)} garantida(s) · ${n%5*20}% de outra`;
  const spell=D.spellStats(q,D.CONFIG.upgrades[key].spell);
  if(key==='feverPower')return `Global: ${D.format(spell.commonPercent*100,1)}% comuns · ${D.format(spell.bossPercent*100,1)}% chefes (metade na Infecção Severa)`;
  if(key==='icePropagation')return `Propagação: ${f(spell.propagation*100)}% · duração dupla: ${f(spell.doubleDuration*100)}%`;
  if(key==='feverRepulsion')return `Repulsão: ${f(spell.knockback)} px`;
  if(key==='iceDuration')return `Congelamento: ${f(spell.freeze)} s`;
  return key==='fireDamage'?`Dano: ${f(spell.damage)}`:`Raio: ${f(spell.radius)} px`;
 };
})(window.Defender);
