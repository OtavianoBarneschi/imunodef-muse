// V1.16: exact resource ledgers and lazy, time-distributed Endless generations.
(function(D){
 'use strict';
 const E=D.Economy,check=(ok,msg)=>{if(!ok)throw Error(msg);};
 const costs=[50,150,450,1350,5000];
 D.EVOLUTION_COSTS=costs;
 D.endlessUnlocked=p=>p.ratings[2]>0;
 D.EVOLUTION_NAMES=['I','II','III','IV','Suprema'];
 D.SPECIALIZATIONS={
  arrows:{name:'Anticorpos',gain:'+1 por disparo',art:'talento_anticorpos_multiplos'},
  piercing:{name:'Perfuração',gain:'+1 perfuração',art:'talento_perfuracao_molecular'},
  rate:{name:'Cadência',gain:'+15% velocidade',art:'status_velocidade'},
  damage:{name:'Potência',gain:'+15 dano fixo',art:'status_dano'},
  fireArea:{name:'Oxidação',gain:'+10% área',art:'explosao_oxidativa_area'},
  iceArea:{name:'Neutrófilos',gain:'+10% área',art:'neutrofilos_area'},
  fever:{name:'Febre',gain:'+10 empurrão',art:'febre_repulsao'}
 };
 D.evolve=(p,id,choice,expectedLevel)=>D.transact(p,q=>{
  const choices=q.specializations[id];
  if(!q.owned.includes(id)||!choices||choices.length!==expectedLevel||choices.length>=5||!D.SPECIALIZATIONS[choice]||choices.includes(choice))return false;
  if(!D.FragmentEconomy.spend(q,costs[choices.length]))return false;
  choices.push(choice);
 });
 const stats=D.stats,spellStats=D.spellStats;
 D.stats=(p,legacy=false,rulesVersion=16)=>{
  const s=stats(p,legacy,rulesVersion),choices=rulesVersion>=16?p.specializations?.[p.bow]||[]:[];
  if(choices.includes('damage'))s.damage+=15;
  if(choices.includes('rate'))s.interval/=1.15;
  // Fixed increments follow the actual weapon/talent multipliers: IgM stays +1.
  if(choices.includes('arrows'))s.specialArrows=1;
  if(choices.includes('piercing'))s.specialPiercing=1;
  return s;
 };
 D.spellStats=(p,key,rulesVersion=16)=>{
  const s=spellStats(p,key,rulesVersion),choices=rulesVersion>=16?p.specializations?.[p.bow]||[]:[];
  // +10% geometric AREA, radius × sqrt(1.10); all other spell properties intact.
  if(key==='fire'&&choices.includes('fireArea')||key==='ice'&&choices.includes('iceArea'))s.radius*=Math.sqrt(1.10);
  if(key==='lightning'&&choices.includes('fever'))s.knockback+=10;
  return s;
 };
 D.validateFragments=p=>{
  const f=p.fragments,exactKeys=(object,keys)=>object&&Object.keys(object).length===keys.length&&keys.every(k=>Object.hasOwn(object,k));
  check(exactKeys(f,['available','earned','spent'])&&Object.values(f).every(E.validString),'Saldo de Antígenos inválido.');
  check(exactKeys(p.fragmentPaid,p.owned)&&exactKeys(p.specializations,p.owned),'Histórico de Emissores incompleto.');
  let spent=0n;
  for(const id of p.owned){
   const price=D.CONFIG.bows.find(b=>b.id===id).fragmentCost,paid=p.fragmentPaid[id],choices=p.specializations[id];
   check(E.validString(paid)&&[0,price].includes(Number(paid)),'Preço de Antígenos inválido.');
   check(id==='basic'||E.amount(p.equipmentPaid[id])>0n||Number(paid)===price,'Aquisição sem pagamento.');
   check(Array.isArray(choices)&&choices.length<=5&&new Set(choices).size===choices.length&&choices.every(x=>Object.hasOwn(D.SPECIALIZATIONS,x)),'Escolhas de evolução inválidas.');
   spent+=E.amount(paid)+BigInt(costs.slice(0,choices.length).reduce((a,b)=>a+b,0));
  }
  check(spent===E.amount(f.spent)&&E.amount(f.available)+spent===E.amount(f.earned),'Conservação de Antígenos violada.');
  check(p.mode!=='endless'||D.endlessUnlocked(p),'Endless bloqueado.');
 };
 D.FragmentEconomy={
  credit(p,value){const n=E.amount(value);p.fragments.available=(E.amount(p.fragments.available)+n).toString();p.fragments.earned=(E.amount(p.fragments.earned)+n).toString();},
  spend(p,value){const n=E.amount(value);if(E.amount(p.fragments.available)<n)return false;p.fragments.available=(E.amount(p.fragments.available)-n).toString();p.fragments.spent=(E.amount(p.fragments.spent)+n).toString();return true;}
 };
 const fib=[1,2];
 function fibonacci(index){while(fib.length<=index)fib.push(fib.at(-1)+fib.at(-2));return fib[index];}
 const rates=Array.from({length:15},(_,i)=>fibonacci(i));
 const totals=rates.map((_,i)=>rates.slice(0,i+1).reduce((a,b)=>a+b,0));
 function rate(second){return rates[Math.min(14,Math.max(0,second-1))];}
 function multiplier(second){return second<=15?1:1+fibonacci(second-16)/100;}
 function totalAt(time){const whole=Math.floor(time),count=whole<=15?(totals[whole-1]||0):totals[14]+(whole-15)*987;return count+Math.min(rate(whole+1),Math.floor((time-whole)*rate(whole+1)+.5+1e-8));}
 // Repeat the EXISTING phase-3 wave: existing types, composition, no new AI/bosses.
 const roster=D.makeWave(3,undefined,4),size=roster.length;
 function entry(index){
  let second=totals.findIndex(n=>index<n)+1;
  if(!second)second=16+Math.floor((index-totals[14])/987);
  const before=second<=15?(totals[second-2]||0):totals[14]+(second-16)*987;
  return {...roster[index%size],at:second-1+(index-before+.5)/rate(second),second};
 }
 const schedule=new Proxy({length:Infinity},{get(target,key){if(key==='length')return Infinity;if(typeof key==='string'&&/^\d+$/.test(key))return entry(Number(key));return target[key];}});
 function scale(e,second){const m=multiplier(second);e.generation=second;e.hp*=m;e.maxHp*=m;e.damage*=m;e.speed*=2*m;return e;}
 const maximumBase=Math.max(...roster.flatMap(e=>{const c=D.CONFIG.enemies[e.type];return [c.hp,c.damage,2*c.speed];}));
 const numericSafe=second=>Number.isFinite(maximumBase*multiplier(second));
 D.Endless={fibonacci,rate,multiplier,totalAt,entry,schedule,scale,numericSafe};
 // Lossless storage codec. Immutable attributes come from generation + origin;
 // repeated attack timer doubles use a dictionary, with no numeric rounding.
 D.SaveCodec={
  pack(p){
   if(p.battle?.mode!=='endless'||p.battle.rulesVersion>=18)return p;
   const numbers=[],lookup=new Map();
   const dictionary=n=>{if(!lookup.has(n)){lookup.set(n,numbers.length);numbers.push(n);}return lookup.get(n);};
   const entities=p.battle.enemies.map(e=>{
    const origin=entry(e.scheduleIndex),stop=D.CONFIG.wallX+e.radius*.65;
    const row=[e.scheduleIndex,e.x===stop?null:e.x,e.hp===e.maxHp?null:e.hp,dictionary(e.attack),e.freeze,e.stun,e.flash,e.y===origin.y?null:e.y];
    while(row.length>4&&(row.at(-1)===0||row.at(-1)===null))row.pop();return row;
   });
   return {codec:'imunodef-endless16',profile:{...p,battle:{...p.battle,enemies:{numbers,entities}}}};
  },
  unpack(value){
   if(value?.codec!=='imunodef-endless16')return value;
   check(Object.keys(value).length===2,'Envelope de save inválido.');
   const p=value.profile,b=p?.battle,packed=b?.enemies;
   check(p.release==='1.16'&&b.mode==='endless'&&Array.isArray(packed?.numbers)&&packed.numbers.every(Number.isFinite)&&Array.isArray(packed.entities),'Save compacto inválido.');
   b.enemies=packed.entities.map(row=>{
    check(Array.isArray(row)&&row.length>=4&&row.length<=8&&Number.isSafeInteger(row[0])&&row[0]>=0&&row[0]<b.spawned&&Number.isSafeInteger(row[3])&&row[3]>=0&&row[3]<packed.numbers.length,'Entidade compacta inválida.');
    const origin=entry(row[0]),e=scale(D.createEnemy(origin.type,p.stage,row[7]??origin.y,row[0]+1,'endless',false,16),origin.second);
    e.scheduleIndex=row[0];e.x=row[1]??(D.CONFIG.wallX+e.radius*.65);e.hp=row[2]??e.maxHp;e.attack=packed.numbers[row[3]];e.freeze=row[4]??0;e.stun=row[5]??0;e.flash=row[6]??0;e.dead=e.hp===0;return e;
   });return p;
  }
 };
 D.validateBattleFragments=(b,p)=>check(E.validString(b.fragmentEarned)&&E.amount(b.fragmentEarned)<=BigInt(b.kills+b.summonKills)&&E.amount(b.fragmentEarned)<=E.amount(p.fragments.earned),'Antígenos da batalha inconsistentes.');
 D.validateEndless=(b,p)=>{
  const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
  const finite=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
  const unique=a=>Array.isArray(a)&&new Set(a).size===a.length;
  const stats=D.stats(p,false,16);
  check(D.endlessUnlocked(p)&&b.rulesVersion===16&&b.stage===p.stage&&b.mode===p.mode&&b.waveVersion===3,'Endless incompatível.');
  check(finite(b.time,0,1e7)&&numericSafe(Math.floor(b.time)+1)&&b.spawned===totalAt(b.time),'Agenda Endless inválida.');
  check(b.nextId===b.spawned+1&&integer(b.kills,0,b.spawned)&&b.summonedTotal===0&&b.summonKills===0&&Array.isArray(b.killedSummons)&&!b.killedSummons.length,'Contadores Endless inválidos.');
  check(unique(b.killedIndices)&&b.killedIndices.length===b.kills&&b.killedIndices.every(i=>integer(i,0,b.spawned-1)),'Eliminações Endless inválidas.');
  check(b.initialMaxHp===stats.maxHp&&finite(b.hp,Number.MIN_VALUE,stats.maxHp)&&finite(b.damageTaken,0,1e308),'Barreira Endless inválida.');
  check(E.validString(b.earned)&&E.amount(b.earned)===BigInt(b.kills)&&b.bossReward==='0','Nutrientes Endless inválidos.');
  D.validateBattleFragments(b,p);
  check(integer(b.rngState,0,4294967295)&&finite(b.shotTimer,-1,1)&&finite(b.wallPulseTimer,0,stats.wallPulseInterval+1e-7),'Relógio Endless inválido.');
  const killed=new Set(b.killedIndices),indices=new Set();let living=0;
  check(Array.isArray(b.enemies)&&b.enemies.length<=b.spawned,'População Endless inválida.');
  for(const e of b.enemies){
   check(integer(e.scheduleIndex,0,b.spawned-1)&&!indices.has(e.scheduleIndex),'Origem Endless duplicada.');indices.add(e.scheduleIndex);
   const origin=entry(e.scheduleIndex),expected=scale(D.createEnemy(origin.type,p.stage,e.y,e.scheduleIndex+1,'endless',false,16),origin.second);
   for(const key of ['id','type','generation','speed','damage','radius','gold','maxHp','phase'])check(e[key]===expected[key],'Atributo Endless inválido: '+key);
   check(e.summoned===false&&typeof e.dead==='boolean'&&e.dead===(e.hp===0)&&e.dead===killed.has(e.scheduleIndex),'Morte Endless inconsistente.');
   check(['x','y','hp','attack','freeze','stun','flash','summonTimer'].every(k=>Number.isFinite(e[k]))&&finite(e.x,-100,1400)&&finite(e.y,80,625)&&finite(e.hp,0,e.maxHp)&&finite(e.freeze,0,60)&&finite(e.stun,0,60)&&finite(e.flash,0,1)&&finite(e.attack,-1000,D.CONFIG.enemies[e.type].attackInterval)&&e.summonTimer===0,'Estado Endless inválido.');if(!e.dead)living++;
  }
  check(living===b.spawned-b.kills,'População Endless inconsistente.');
  check(b.cooldowns&&Object.keys(b.cooldowns).length===3&&Object.keys(D.CONFIG.spells).every(k=>finite(b.cooldowns[k],0,D.CONFIG.spells[k].cooldown)),'Recargas Endless inválidas.');
  check(b.redTimers&&Object.keys(b.redTimers).length===3&&['fire','ice','lightning'].every(k=>finite(b.redTimers[k],0,k==='lightning'?30:20)),'Automações Endless inválidas.');
  check(p.bow==='thermal'?finite(b.autoFeverTimer,0,20):b.autoFeverTimer===null,'Relógio térmico inválido.');
  check(Array.isArray(b.pools)&&b.pools.every(x=>finite(x.x,D.CONFIG.wallX,1200)&&finite(x.y,80,625)&&finite(x.radius,50,300)&&finite(x.life,Number.MIN_VALUE,3)),'Resíduo Endless inválido.');
  check(Array.isArray(b.arrows)&&b.arrows.every(a=>['x','y','vx','vy','life','damage','remaining'].every(k=>Number.isFinite(a[k]))&&a.damage===stats.damage&&integer(a.remaining,0,100)&&unique(a.hitIds)&&a.hitIds.every(id=>integer(id,1,b.nextId-1))&&finite(a.life,-1,2)&&finite(a.x,-100,1400)&&finite(a.y,-100,800)&&Math.abs(a.vx)<=1120+1e-7&&Math.abs(a.vy)<=1120+1e-7),'Anticorpo Endless inválido.');
  // Phase 3 uses no ranged enemies; no invented projectiles are accepted.
  check(Array.isArray(b.enemyShots)&&b.enemyShots.length===0,'Projétil Endless incompatível.');
 };
})(window.Defender);
