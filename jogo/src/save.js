(function(D){
 const KEY='imunodef-v137-experimental',SOURCE_KEY='imunodef-v1.8',SCHEMA=6,E=D.Economy;
 const integer=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const demand=(ok,message)=>{if(!ok)throw Error(message);};
 const unique=xs=>Array.isArray(xs)&&new Set(xs).size===xs.length;
 D.newProfile=()=>({version:SCHEMA,release:'1.16',fragments:{available:'0',earned:'0',spent:'0'},fragmentPaid:{basic:'0'},specializations:{basic:[]},redPaid:{},equipmentPaid:{basic:'0'},redUpgrades:[],gold:'0',economy:{earned:'0'},yellow:{earned:0,available:0,invested:0},red:{earned:0,available:0,invested:0},
  stage:1,mode:'normal',highestUnlocked:1,ratings:Array(22).fill(0),hardWins:Array(22).fill(false),completed:[],campaignCompleted:false,rewardedBosses:[],
  levels:Object.fromEntries(Object.keys(D.CONFIG.upgrades).map(k=>[k,0])),investments:Object.fromEntries(Object.keys(D.CONFIG.upgrades).map(k=>[k,[]])),
  owned:['basic'],bow:'basic',kills:0,victories:0,sound:true,history:{refunds:0},battle:null});
 function validateBattle(b,p){
  if (b.recoveryEarned !== undefined) {
   demand(E.validString(b.earned)&&E.validString(b.recoveryEarned),'Recuperação da batalha inválida.');
   const earned=E.amount(b.earned),bonus=E.amount(b.recoveryEarned);
   demand(bonus<=earned-bonus&&earned<=E.amount(p.economy.earned),'Nutrientes de recuperação inconsistentes.');
   b={...b,earned:(earned-bonus).toString()};
  }
  if(b.rulesVersion>=31)return D.validateBattle131(b,p);
  if(b.rulesVersion>=19)D.validateEmitter119(b,p);
  if(b.rulesVersion>=18)D.validateTactics118(b,p);
  if(b.mode==='endless')return b.rulesVersion>=18?D.validateEndless18(b,p):D.validateEndless(b,p);
  if(p.fragments)D.validateBattleFragments(b,p);
  if(b.legacyLevels)demand((b.rulesVersion??9)<14&&Object.keys(b.legacyLevels).length===3&&['fireExtra','icePropagation','feverRepulsion'].every(k=>integer(b.legacyLevels[k],0,20)),'Níveis legados inválidos.');
  const legacy=(b.rulesVersion??9)===9,stats=D.stats(p,legacy,b.rulesVersion??9),schedule=D.makeWave(p.stage,undefined,b.waveVersion);
  demand([9,10,12,14,16,18,19].includes(b.rulesVersion??9),'Regras da batalha incompatíveis.');
  demand(!legacy||p.bow!=='thermal','Emissor térmico não existe em batalhas antigas.');
  if(!legacy)demand(p.bow==='thermal'?Number.isFinite(b.autoFeverTimer)&&b.autoFeverTimer>=0&&b.autoFeverTimer<=D.CONFIG.thermal.max:b.autoFeverTimer===null,'Temporizador térmico inválido.');
  if(b.rulesVersion>=12){
   demand(b.redTimers&&Object.keys(b.redTimers).length===3&&['fire','ice','lightning'].every(k=>Number.isFinite(b.redTimers[k])&&b.redTimers[k]>=0&&b.redTimers[k]<=(k==='lightning'?30:20)),'Temporizador automático inválido.');
   demand(Array.isArray(b.pools)&&b.pools.length<=10000&&b.pools.every(x=>Number.isFinite(x.x)&&x.x>=D.CONFIG.wallX&&x.x<=1200&&Number.isFinite(x.y)&&x.y>=80&&x.y<=625&&Number.isFinite(x.radius)&&x.radius>=50&&x.radius<=300&&Number.isFinite(x.life)&&x.life>0&&x.life<=3),'Poça inválida.');
  }
  demand(b&&b.stage===p.stage&&b.mode===p.mode&&[2,3,4,5].includes(b.waveVersion),'Batalha incompatível.');
  demand(b.initialMaxHp===stats.maxHp&&Number.isFinite(b.hp)&&b.hp>0&&b.hp<=stats.maxHp,'Integridade inválida.');
  demand(Number.isFinite(b.damageTaken)&&b.damageTaken>=0&&b.damageTaken<=1e12,'Dano acumulado inválido.');
  demand(Number.isFinite(b.time)&&b.time>=0&&b.time<=1e7&&integer(b.spawned,0,schedule.length),'Agenda inválida.');
  demand((!b.spawned||schedule[b.spawned-1].at<=b.time+1e-7)&&(b.spawned===schedule.length||schedule[b.spawned].at>=b.time-1e-7),'Cursor da horda inválido.');
  demand(integer(b.summonedTotal,0,D.CONFIG.finalBoss.maxTotal)&&b.summonedTotal%D.CONFIG.finalBoss.count===0&&(p.stage===22||b.summonedTotal===0),'Invocações inválidas.');
  demand(integer(b.kills,0,b.spawned)&&integer(b.summonKills,0,b.summonedTotal),'Eliminações inválidas.');
  demand(unique(b.killedIndices)&&b.killedIndices.length===b.kills&&b.killedIndices.every(i=>integer(i,0,b.spawned-1)),'Histórico de invasores inválido.');
  demand(unique(b.killedSummons)&&b.killedSummons.length===b.summonKills&&b.killedSummons.every(i=>integer(i,0,b.summonedTotal-1)),'Histórico de reforços inválido.');
  demand(b.nextId===b.spawned+b.summonedTotal+1&&integer(b.nextId,1,schedule.length+D.CONFIG.finalBoss.maxTotal+1),'IDs inválidos.');
  demand(E.validString(b.bossReward)&&[0,D.CONFIG.bossRewards[p.stage]||0].includes(Number(b.bossReward)),'Prêmio de chefe inválido.');
  if(b.bossReward!=='0')demand(p.mode==='normal'&&p.rewardedBosses.includes(p.stage)&&b.killedIndices.some(i=>['boss','dragon'].includes(schedule[i].type)),'Prêmio sem chefe eliminado.');
  demand(E.validString(b.earned)&&E.amount(b.earned)===BigInt(b.kills)*BigInt(b.rulesVersion>=14&&p.mode==='hard'?5:1)+(b.bossReward==='0'?0n:E.amount(b.bossReward)-1n)&&E.amount(b.earned)<=E.amount(p.economy.earned),'Nutrientes da batalha inválidos.');
  demand(integer(b.rngState,0,4294967295)&&Number.isFinite(b.shotTimer)&&b.shotTimer>=-1&&b.shotTimer<=1,'RNG/temporizador inválido.');
  demand(Number.isFinite(b.wallPulseTimer)&&b.wallPulseTimer>=0&&b.wallPulseTimer<=stats.wallPulseInterval+1e-7,'Defesa periódica inválida.');
  demand(b.cooldowns&&Object.keys(b.cooldowns).length===3&&Object.keys(D.CONFIG.spells).every(k=>Number.isFinite(b.cooldowns[k])&&b.cooldowns[k]>=0&&b.cooldowns[k]<=(legacy?D.CONFIG.legacyCooldowns[k]:D.CONFIG.spells[k].cooldown)),'Cooldown inválido.');
  demand(Array.isArray(b.enemies)&&b.enemies.length<=schedule.length+24,'Invasores inválidos.');
  const ids=new Set(),indices=new Set(),summons=new Set();let living=0,livingSummons=0;
  for(const e of b.enemies){
   demand(integer(e.id,1,b.nextId-1)&&!ids.has(e.id)&&D.CONFIG.enemies[e.type]&&typeof e.summoned==='boolean','ID/tipo repetido ou inválido.');ids.add(e.id);
   const expected=D.createEnemy(e.type,p.stage,e.y,e.id,p.mode,e.summoned,b.rulesVersion??9);
   for(const k of ['speed','damage','radius','gold','maxHp','phase'])demand(e[k]===expected[k],'Atributo de invasor alterado: '+k);
   demand(['x','y','hp','attack','freeze','stun','flash','summonTimer'].every(k=>Number.isFinite(e[k]))&&e.x>=-100&&e.x<=1400&&e.y>=80&&e.y<=625&&e.hp<=e.maxHp&&e.hp>=0&&e.freeze>=0&&e.freeze<=60&&e.stun>=0&&e.stun<=60&&e.flash>=0&&e.flash<=1&&e.attack>=-1000&&e.attack<=D.CONFIG.enemies[e.type].attackInterval&&e.summonTimer>=0&&e.summonTimer<=12+1e-6,'Estado do invasor inválido.');
   demand(typeof e.dead==='boolean'&&e.dead===(e.hp===0),'Morte inválida.');
   if(e.summoned){
    demand(p.stage===22&&integer(e.summonIndex,0,b.summonedTotal-1)&&!summons.has(e.summonIndex)&&D.CONFIG.finalBoss.types.includes(e.type),'Reforço inválido.');summons.add(e.summonIndex);
    demand(e.dead===b.killedSummons.includes(e.summonIndex),'Reforço eliminado inconsistente.');if(!e.dead)livingSummons++;
   }else{
    demand(integer(e.scheduleIndex,0,b.spawned-1)&&schedule[e.scheduleIndex].type===e.type&&!indices.has(e.scheduleIndex),'Origem agendada inválida.');indices.add(e.scheduleIndex);
    demand(e.dead===b.killedIndices.includes(e.scheduleIndex),'Invasor eliminado inconsistente.');if(!e.dead)living++;
   }
  }
  demand(living===b.spawned-b.kills&&livingSummons===b.summonedTotal-b.summonKills&&livingSummons<=D.CONFIG.finalBoss.maxAlive,'População inconsistente.');
  demand(Array.isArray(b.arrows)&&b.arrows.length<=20000,'Anticorpos inválidos.');
  for(const x of b.arrows)demand(['x','y','vx','vy','life','damage','remaining'].every(k=>Number.isFinite(x[k]))&&x.damage===stats.damage&&integer(x.remaining,0,b.rulesVersion>=18?(stats.pierceFactor===2?Math.max(1,2*(stats.piercing+(stats.pierceChance>0?1:0))):stats.piercing+(stats.pierceChance>0?1:0))+(stats.specialPiercing||0):b.rulesVersion>=16?41:40)&&unique(x.hitIds)&&x.hitIds.every(id=>integer(id,1,b.nextId-1))&&x.life>=-1&&x.life<=2&&x.x>=-100&&x.x<=1400&&x.y>=-100&&x.y<=800&&Math.abs(x.vx)<=D.CONFIG.arrow.speed+1e-7&&Math.abs(x.vy)<=D.CONFIG.arrow.speed+1e-7,'Anticorpo inválido.');
  demand(Array.isArray(b.enemyShots)&&b.enemyShots.length<=20000,'Disparos inválidos.');
  for(const x of b.enemyShots){const e=D.createEnemy(x.type,p.stage,100,1,p.mode,false,b.rulesVersion??9);demand(['caster','dragon'].includes(x.type)&&['x','y','vx','damage','life'].every(k=>Number.isFinite(x[k]))&&x.damage===e.damage&&x.vx===-D.CONFIG.enemies[x.type].projectileSpeed&&x.life>=-1&&x.life<=8&&x.x>=-100&&x.x<=1400&&x.y>=80&&x.y<=625,'Disparo inválido.');}
 }
 function migrate(raw){
  if(!raw||raw.version!==5||raw.release!=='1.8')return raw;
  const p=structuredClone(raw),oldCosts={basic:0,power:100,hurricane:90,phantom:400,thermal:250};
  demand(p.levels&&!('feverRepulsion' in p.levels)&&p.investments&&!('feverRepulsion' in p.investments)&&!('equipmentPaid' in p)&&!('redUpgrades' in p),'Campos legados incompatíveis.');
  p.version=SCHEMA;p.release='1.12';p.levels.feverRepulsion=0;p.investments.feverRepulsion=[];
  demand(Array.isArray(p.owned),'Equipamento legado inválido.');
  p.equipmentPaid=Object.fromEntries(p.owned.map(id=>[id,String(oldCosts[id])]));p.redUpgrades=[];
  return p;
 }
 function valid(raw,legacy=false,pre116=false){
  raw=D.SaveCodec?.unpack(raw)??raw;
  raw=migrate(raw);
  if(!pre116&&raw?.release==='1.15'){
   const p=valid(raw,false,true);p.release='1.16';
   p.fragments={available:'0',earned:'0',spent:'0'};
   p.fragmentPaid=Object.fromEntries(p.owned.map(id=>[id,'0']));
   p.specializations=Object.fromEntries(p.owned.map(id=>[id,[]]));
   if(p.battle)p.battle.fragmentEarned='0';
   return valid(p);
  }
  if(raw?.release==='1.14'&&!('redPaid' in raw)){
   const p=structuredClone(raw);demand(Array.isArray(p.redUpgrades),'Compras vermelhas inválidas.');
   p.redPaid=Object.fromEntries(p.redUpgrades.map(id=>[id,D.legacyRedCosts[id]]));p.release='1.15';return valid(p);
  }
  if(!legacy&&raw?.release==='1.12'){
   const p=valid(raw,true);
   if(p.battle)p.battle.legacyLevels=Object.fromEntries(['fireExtra','icePropagation','feverRepulsion'].map(k=>[k,p.levels[k]]));
   for(const k of ['fireExtra','icePropagation','feverRepulsion']){
    const limit=D.CONFIG.upgrades[k].max,excess=p.investments[k].filter(x=>x.from>=limit),refund=excess.reduce((n,x)=>n+Number(x.cost),0);
    p.levels[k]=Math.min(limit,p.levels[k]);p.investments[k]=p.investments[k].filter(x=>x.from<limit);p.yellow.available+=refund;p.yellow.invested-=refund;
   }
   p.release='1.14';return valid(p);
  }
  demand(raw&&raw.version===SCHEMA&&raw.release===(legacy?'1.12':pre116?'1.15':'1.16'),'Este formato pertence a uma versão anterior ou incompatível. Não foi migrado; abra-o na versão de origem.');
  const allowed=Object.keys(D.newProfile()).filter(k=>(!legacy||k!=='redPaid')&&(!(legacy||pre116)||!['fragments','fragmentPaid','specializations'].includes(k)));demand(Object.keys(raw).length===allowed.length&&Object.keys(raw).every(k=>allowed.includes(k)),"Campos de perfil incompatíveis.");
  const p=structuredClone(raw),keys=Object.keys(D.CONFIG.upgrades);
  demand(E.validString(p.gold)&&p.economy&&E.validString(p.economy.earned),'Saldo decimal inválido.');
  demand(integer(p.stage,1,22)&&integer(p.highestUnlocked,1,22)&&['normal','hard',...(!legacy&&!pre116?['endless']:[])].includes(p.mode),'Campanha inválida.');
  demand(Array.isArray(p.ratings)&&p.ratings.length===22&&p.ratings.every(n=>integer(n,0,3))&&Array.isArray(p.hardWins)&&p.hardWins.length===22&&p.hardWins.every(n=>typeof n==='boolean'),'Classificações inválidas.');
  demand(p.hardWins.every((n,i)=>!n||p.ratings[i]===3),'Infecção Severa sem três Imunidades.');
  const completed=p.ratings.flatMap((n,i)=>n?[i+1]:[]),highest=Math.min(22,(completed.at(-1)||0)+1);
  demand(completed.every((s,i)=>s===i+1)&&JSON.stringify(p.completed)===JSON.stringify(completed)&&p.highestUnlocked===highest&&p.stage<=highest&&p.campaignCompleted===p.completed.includes(22),'Progressão inconsistente.');
  demand(p.mode!=='hard'||p.ratings[p.stage-1]===3,'Infecção Severa bloqueada.');
  demand(p.levels&&p.investments&&Object.keys(p.levels).length===keys.length&&Object.keys(p.investments).length===keys.length,'Atributos incompatíveis.');
  let investedGold=0n,investedYellow=0;
  for(const key of keys){const u={...D.CONFIG.upgrades[key]};if(legacy&&['fireExtra','icePropagation','feverRepulsion'].includes(key))u.max=20;const n=p.levels[key],ledger=p.investments[key];
   demand(integer(n,0,u.max)&&Array.isArray(ledger)&&ledger.length<=u.max,'Nível/investimento inválido.');
   let cursor=0;
   for(const item of ledger){demand(item&&item.from===cursor&&integer(item.to,cursor+1,Math.min(u.max,cursor+(u.currency==='gold'?10:1)))&&item.currency===u.currency&&E.validString(item.cost),'Lote inválido.');
    const expected=u.currency==='gold'?E.sum(cursor,item.to-cursor):BigInt(item.to-cursor);demand(E.amount(item.cost)===expected,'Custo pago inconsistente.');cursor=item.to;
    if(u.currency==='gold')investedGold+=expected;else investedYellow+=Number(expected);
   }
   demand(cursor===n,'Registro de compras incompleto.');
  }
  const bowIds=D.CONFIG.bows.map(b=>b.id);
  demand(unique(p.owned)&&p.owned.includes('basic')&&p.owned.every(id=>bowIds.includes(id))&&p.owned.includes(p.bow),'Equipamento inválido.');
  demand(p.equipmentPaid&&Object.keys(p.equipmentPaid).length===p.owned.length&&Object.keys(p.equipmentPaid).every(id=>p.owned.includes(id)),'Compras de equipamentos inválidas.');
  const oldCosts={basic:0,power:100,hurricane:90,phantom:400,thermal:250};
  for(const id of p.owned)demand(E.validString(p.equipmentPaid[id])&&[oldCosts[id],D.CONFIG.bows.find(b=>b.id===id).cost,...(!legacy&&!pre116?[0]:[])].includes(Number(p.equipmentPaid[id])),'Valor pago inválido.');
  if(!legacy&&!pre116)D.validateFragments(p);
  const equipment=Object.values(p.equipmentPaid).reduce((n,v)=>n+E.amount(v),0n);
  demand(unique(p.redUpgrades)&&p.redUpgrades.every(id=>D.CONFIG.redUpgrades[id])&&(!p.redUpgrades.length||D.redUnlocked(p)),'Adaptações inválidas.');
  if(!legacy)demand(p.redPaid&&Object.keys(p.redPaid).length===p.redUpgrades.length&&Object.keys(p.redPaid).every(id=>p.redUpgrades.includes(id))&&p.redUpgrades.every(id=>[1,D.legacyRedCosts[id]].includes(p.redPaid[id])),'Histórico de custos vermelhos inválido.');
  const investedRed=p.redUpgrades.reduce((sum,id)=>sum+(legacy?D.legacyRedCosts[id]:p.redPaid[id]),0);
  demand(E.amount(p.gold)+investedGold+equipment===E.amount(p.economy.earned),'Conservação dos nutrientes violada.');
  for(const [key,earned,spent,max] of [['yellow',p.ratings.reduce((a,b)=>a+b,0),investedYellow,66],['red',p.hardWins.filter(Boolean).length,investedRed,22]]){
   const v=p[key];demand(v&&integer(v.earned,0,max)&&integer(v.available,0,max)&&integer(v.invested,0,max)&&v.earned===earned&&v.invested===spent&&v.available+v.invested===v.earned,'Conservação de Imunidades ou Adaptações violada.');
  }
  demand(unique(p.rewardedBosses)&&p.rewardedBosses.every(s=>D.isBoss(s)&&s<=p.highestUnlocked),'Prêmios inválidos.');
  demand(integer(p.kills)&&integer(p.victories)&&typeof p.sound==='boolean'&&p.history&&integer(p.history.refunds),'Histórico inválido.');
  if (p.history.recovery !== undefined) {
   const recovery=p.history.recovery;
   demand(recovery&&integer(recovery.losses,0,2)&&integer(recovery.expiresAt)&&(!recovery.expiresAt||recovery.losses===0),'Histórico de recuperação inválido.');
  }
  if(p.history.v130){const m=p.history.v130;demand(typeof m.purchased==='boolean'&&integer(m.losses,0,3),'Histórico de evolução inválido.');}
  demand(!('mana' in p)&&!('crystals' in p),'Recursos antigos incompatíveis.');
  if (D.Trophies) {
   demand(D.Trophies.validate(p.history.trophies), "Histórico de conquistas inválido.");
   if (p.battle !== null) demand(D.Trophies.validateCasts(p.battle), "Histórico de ativações inválido.");
  }
  if(p.battle!==null)validateBattle(p.battle,p);
  return p;
 }
 function backup(prefix,text){let id=KEY+'-'+prefix+'-'+Date.now(),i=0;while(localStorage.getItem(id)!==null)id+='-'+(++i);localStorage.setItem(id,text);return id;}
 D.Save={key:KEY,schema:SCHEMA,available:true,message:'',rejected:null,corrupt:false,
  load(){let text=null;try{text=localStorage.getItem(KEY);if(!text){const source=localStorage.getItem(SOURCE_KEY);if(source){text=source;localStorage.setItem(KEY,source);this.message='Cópia experimental do save criada; o original foi preservado.';}else return D.newProfile();}const raw=D.SaveCodec.unpack(JSON.parse(text)),p=valid(raw);if(raw.version===5||raw.release==='1.12'||raw.release==='1.14'||raw.release==='1.15'){backup('before-v1.16',text);localStorage.setItem(KEY,JSON.stringify(D.SaveCodec.pack(p)));this.message='Save migrado para V1.16. Original preservado em backup.';}if(D.migrate119?.(p)){backup('before-v1.19',text);valid(p);localStorage.setItem(KEY,JSON.stringify(D.SaveCodec.pack(p)));this.message='Save migrado: Oxidação circular restaurada. Progresso e original preservados.';}D.Trophies?.sync(p);return p;}catch(error){this.available=false;this.rejected=text;this.corrupt=!!text;this.message=text?'Perfil rejeitado preservado. Exporte o backup antes de continuar.':'Armazenamento indisponível. Baixe um backup.';return D.newProfile();}},
  write(p){if(this.rejected)return false;try{D.Trophies?.sync(p);if(localStorage.getItem(KEY+'-before-v1.10')===null)localStorage.setItem(KEY+'-before-v1.10',localStorage.getItem(KEY)||'null');localStorage.setItem(KEY,JSON.stringify(D.SaveCodec.pack(p)));this.available=true;this.message='';return true;}catch{this.available=false;this.message='Falha ao salvar. Baixe um backup.';return false;}},
  importText(text){const p=valid(D.SaveCodec.unpack(JSON.parse(text)));D.migrate119?.(p);const current=localStorage.getItem(KEY);
   // Keep first-clear histories monotonic across an explicit rollback of the build.
   if(current){try{const old=valid(D.SaveCodec.unpack(JSON.parse(current)));
    const previousYellow=p.yellow.earned,previousRed=p.red.earned;
    p.ratings=p.ratings.map((n,i)=>Math.max(n,old.ratings[i]));p.hardWins=p.hardWins.map((n,i)=>n||old.hardWins[i]);
    p.yellow.earned=p.ratings.reduce((a,b)=>a+b,0);p.yellow.available+=p.yellow.earned-previousYellow;
    p.red.earned=p.hardWins.filter(Boolean).length;p.red.available+=p.red.earned-previousRed;
    D.Trophies?.sync(old);D.Trophies?.merge(p,old);
    p.rewardedBosses=[...new Set([...p.rewardedBosses,...old.rewardedBosses])].sort((a,b)=>a-b);
    p.completed=p.ratings.flatMap((n,i)=>n?[i+1]:[]);p.highestUnlocked=Math.min(22,(p.completed.at(-1)||0)+1);p.campaignCompleted=p.completed.includes(22);
   }catch{/* Invalid current bytes are still backed up before replacement. */}}
   D.Trophies?.sync(p);valid(p);if(current!==null)backup('import-previous',current);backup('import-source',text);localStorage.setItem(KEY,JSON.stringify(D.SaveCodec.pack(p)));this.rejected=null;this.available=true;this.corrupt=false;this.message='';return p;
  },
  reset(p){try{const current=localStorage.getItem(KEY);if(current!==null)backup('reset',current);else backup('reset',JSON.stringify(p));const next=D.newProfile();if(!this.write(next))return null;return next;}catch{this.available=false;this.message='Backup não gravado. Operação cancelada.';return null;}},
  backup(p,label){try{backup(label,JSON.stringify(p));return true;}catch{this.available=false;this.message="Backup não gravado. Operação cancelada.";return false;}},
  validate:valid,validateBattle
 };
})(window.Defender);
