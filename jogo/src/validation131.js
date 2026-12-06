(function(D){'use strict';
const E=D.Economy,check=(x,m)=>{if(!x)throw Error(m);},int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max,fin=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max,unique=x=>Array.isArray(x)&&new Set(x).size===x.length;
D.validateBattle131=(b,p)=>{
 const rules=b.rulesVersion,endless=b.mode==='endless',modern=[33,34,35,36,37].includes(rules)&&!endless;
 const waveVersion=rules===37&&!endless?(b.waveVersion===10?10:9):rules===36&&!endless?8:modern?7:6,stats=D.stats(p,false,rules);
 const schedule=endless?D.Endless31.schedule:D.makeWave(p.stage,undefined,waveVersion);
 const total=endless?D.Endless31.totalAt(b.time):schedule.length;
 check((rules===31||modern)&&b.waveVersion===waveVersion&&b.stage===p.stage&&b.mode===p.mode,'Regras da batalha incompatíveis.');
 check(!endless||D.endlessUnlocked(p),'Endless bloqueado.');
 check(fin(b.time,0,1e7)&&int(b.spawned,0,total)&&(!endless||b.spawned===total),'Agenda V1.31 inválida.');
 check((!b.spawned||schedule[b.spawned-1].at<=b.time+1e-7)&&(b.spawned===schedule.length||schedule[b.spawned].at>=b.time-1e-7),'Cursor V1.31 inválido.');
 check(b.initialMaxHp===stats.maxHp&&fin(b.hp,Number.MIN_VALUE,stats.maxHp)&&fin(b.damageTaken,0,1e308),'Barreira V1.31 inválida.');
 const alpha=endless?b.time>=70-1e-9:p.stage===22;
 const biofilm=modern&&p.stage===5;
 check(int(b.summonedTotal,0,24)&&int(b.summonKills,0,b.summonedTotal),'Invocações inválidas.');
 check(int(b.kills,0,b.spawned)&&unique(b.killedIndices)&&b.killedIndices.length===b.kills&&b.killedIndices.every(n=>int(n,0,b.spawned-1)),'Mortes V1.31 inválidas.');
 check(unique(b.killedSummons)&&b.killedSummons.length===b.summonKills&&b.killedSummons.every(n=>int(n,0,b.summonedTotal-1)),'Mortes de reforços inválidas.');
 if (biofilm) {
  const bossKilled=b.killedIndices.some(i=>schedule[i].type==='boss');
  const pending=b.biofilmSplit;
  if (pending) check(bossKilled&&b.summonedTotal===0&&fin(pending.x,0,1400)&&fin(pending.y,80,625)&&fin(pending.at,b.time-1e-8,b.time+D.BIOFILM_DELAY+1e-8),'Fragmentação pendente inválida.');
  else check(b.summonedTotal===(bossKilled?D.BIOFILM_BACILLI:0),'Fragmentação incompleta.');
 } else check(!b.biofilmSplit&&(alpha?b.summonedTotal%2===0:b.summonedTotal===0),'Origem de invocação inválida.');
 check(b.nextId===b.spawned+b.summonedTotal+1,'IDs V1.31 inválidos.');
 check(E.validString(b.bossReward)&&[0,D.CONFIG.bossRewards[p.stage]||0].includes(Number(b.bossReward)),'Prêmio inválido.');
 if(b.bossReward!=='0')check(!endless&&p.mode==='normal'&&p.rewardedBosses.includes(p.stage)&&b.killedIndices.some(i=>D.isBossEnemy(schedule[i])),'Prêmio sem chefe.');
 check(!endless||b.bossReward==='0','Prêmio de campanha no Endless.');
 const baseReward=rules>=36&&!endless
   ? b.killedIndices.reduce((sum,index)=>{const origin=schedule[index];return sum+BigInt(D.createEnemy(origin.type,p.stage,origin.y,index+1,p.mode,false,rules).gold);},0n)
   : BigInt(b.kills)*BigInt(p.mode==='hard'?5:1);
 check(E.validString(b.earned)&&E.amount(b.earned)===baseReward+(b.bossReward==='0'?0n:E.amount(b.bossReward)-1n)&&E.amount(b.earned)<=E.amount(p.economy.earned),'Nutrientes V1.31 inconsistentes.');
 D.validateBattleFragments(b,p);D.validateTactics118(b,p);
 check(int(b.rngState,0,4294967295)&&fin(b.shotTimer,-1,1)&&fin(b.wallPulseTimer,0,stats.wallPulseInterval+1e-7),'Relógios V1.31 inválidos.');
 check(b.emitterTimer===null&&(p.bow==='thermal'?fin(b.autoFeverTimer,0,10):b.autoFeverTimer===null),'Emissor V1.31 inválido.');
 check(b.cooldowns&&Object.keys(b.cooldowns).sort().join(',')==='fire,ice,lightning'&&Object.keys(b.cooldowns).every(k=>fin(b.cooldowns[k],0,D.CONFIG.spells[k].cooldown)),'Recargas V1.31 inválidas.');
 check(b.redTimers&&Object.keys(b.redTimers).sort().join(',')==='fire,ice,lightning'&&Object.keys(b.redTimers).every(k=>fin(b.redTimers[k],0,k==='lightning'?30:20)),'Automações V1.31 inválidas.');
 check(Array.isArray(b.pools)&&b.pools.length<=10000&&b.pools.every(x=>fin(x.x,D.CONFIG.wallX,1200)&&fin(x.y,80,625)&&fin(x.radius,50,300)&&fin(x.life,Number.MIN_VALUE,3)),'Resíduo V1.31 inválido.');
 const aux=b.state131?.aux;check(b.state131&&Object.keys(b.state131).join(',')==='aux'&&Array.isArray(aux)&&aux.length===(p.bow==='phantom'?2:0),'Auxiliares inválidos.');
 aux.forEach((a,i)=>check(a.id===(i?'igm_auxiliar_b':'igm_auxiliar_a')&&a.x===136&&a.y===(i?460:240)&&fin(a.timer,0,stats.interval),'Estado auxiliar inválido.'));
 const ids=new Set(),indices=new Set(),summons=new Set(),killed=new Set(b.killedIndices),deadSummons=new Set(b.killedSummons);let living=0,livingSummons=0;
 check(Array.isArray(b.enemies)&&b.enemies.length<=b.spawned+b.summonedTotal,'População inválida.');
 for(const e of b.enemies){
 check(int(e.id,1,b.nextId-1)&&!ids.has(e.id)&&typeof e.summoned==='boolean','ID de entidade inválido.');ids.add(e.id);
 let origin,expected;
 if(e.summoned){check((alpha||biofilm)&&int(e.summonIndex,0,b.summonedTotal-1)&&!summons.has(e.summonIndex)&&e.type===(biofilm?'imp':D.CONFIG.finalBoss.types[e.summonIndex%2]),'Origem de reforço inválida.');summons.add(e.summonIndex);check(e.dead===deadSummons.has(e.summonIndex),'Reforço inconsistente.');expected=D.createEnemy(e.type,biofilm?5:22,e.y,e.id,p.mode,true,rules);if(endless){check(int(e.generation,70,Math.floor(b.time)+1),'Geração de reforço inválida.');D.Endless31.scale(expected,e.generation);}if(!e.dead)livingSummons++;
 }else{check(int(e.scheduleIndex,0,b.spawned-1)&&!indices.has(e.scheduleIndex),'Origem V1.31 duplicada.');indices.add(e.scheduleIndex);origin=schedule[e.scheduleIndex];expected=D.createEnemy(origin.type,origin.bossStage||p.stage,e.y,e.id,p.mode,false,rules);if(endless)D.Endless31.scale(expected,origin.second);check(e.dead===killed.has(e.scheduleIndex),'Morte inconsistente.');if(!e.dead)living++;}
 for(const k of ['type','generation','bossStage','speed','damage','radius','gold','maxHp','phase'])check(e[k]===expected[k],'Atributo V1.31 alterado: '+k);
 check(typeof e.dead==='boolean'&&e.dead===(e.hp===0)&&fin(e.x,-100,1400)&&fin(e.y,80,625)&&fin(e.hp,0,e.maxHp)&&fin(e.attack,-1000,D.CONFIG.enemies[e.type].attackInterval)&&fin(e.freeze,0,60)&&fin(e.stun,0,60)&&fin(e.flash,0,1)&&fin(e.summonTimer,0,12+1e-6),'Estado V1.31 inválido.');
 check(int(e.freezeApplications,0,4)&&(e.type!=='cyst'||e.freezeApplications===0&&e.freeze===0)&&fin(e.feverRemaining,0,3),'Status V1.31 inválido.');
 }
 check(living===b.spawned-b.kills&&livingSummons===b.summonedTotal-b.summonKills&&livingSummons<=(biofilm?D.BIOFILM_BACILLI:8),'Conservação da população violada.');
 const maxPierce=stats.piercing+(stats.pierceChance>0?1:0)+(stats.specialPiercing||0);
 check(Array.isArray(b.arrows)&&b.arrows.length<=20000&&b.arrows.every(a=>a.damage===stats.damage&&int(a.remaining,0,maxPierce)&&unique(a.hitIds)&&a.hitIds.every(id=>int(id,1,b.nextId-1))&&fin(a.life,-1,2)&&fin(a.x,-100,1400)&&fin(a.y,-100,800)&&fin(a.vx,-1120-1e-7,1120+1e-7)&&fin(a.vy,-1120-1e-7,1120+1e-7)),'Anticorpo V1.31 inválido.');
 check(Array.isArray(b.enemyShots)&&b.enemyShots.length<=20000,'Projéteis V1.31 inválidos.');
 for(const s of b.enemyShots){check(['caster','dragon'].includes(s.type)&&fin(s.x,-100,1400)&&fin(s.y,80,625)&&fin(s.life,-1,8)&&s.vx===-D.CONFIG.enemies[s.type].projectileSpeed,'Projétil V1.31 inválido.');const stage=s.bossStage||p.stage;if(s.type==='dragon')check([16,22].includes(s.bossStage)&&(!endless?stage===p.stage:b.time>=D.Endless31.marks[D.Endless31.stages.indexOf(stage)]),'Chefe do projétil inválido.');const e=D.createEnemy(s.type,stage,100,1,p.mode,false,rules);if(endless){check(int(s.generation,1,Math.floor(b.time)+1),'Geração do projétil inválida.');D.Endless31.scale(e,s.generation);}else check(s.generation===null,'Geração indevida.');check(s.damage===e.damage,'Dano do projétil inválido.');}
};
// Lossless v31 codec: immutable attributes reconstructed, all control/DoT counters retained.
const legacy=D.SaveCodec;
D.SaveCodec={pack(p){if(p.battle?.mode!=='endless'||p.battle.rulesVersion!==31)return legacy.pack(p);const b=p.battle,numbers=[],map=new Map(),dictionary=n=>{if(!map.has(n)){map.set(n,numbers.length);numbers.push(n);}return map.get(n);};
 const entities=b.enemies.map(e=>[e.id,e.summoned?e.summonIndex:e.scheduleIndex,+e.summoned,e.generation,e.x,e.y,e.hp===e.maxHp?null:e.hp,dictionary(e.attack),e.freeze,e.stun,e.flash,e.summonTimer,e.freezeApplications,e.feverRemaining]);
 return {codec:'imunodef-endless31',profile:{...p,battle:{...b,enemies:{numbers,entities}}}};},
 unpack(value){if(value?.codec!=='imunodef-endless31')return legacy.unpack(value);check(Object.keys(value).length===2,'Envelope V1.31 inválido.');const p=structuredClone(value.profile),b=p?.battle,packed=b?.enemies;
 check(b?.rulesVersion===31&&b.mode==='endless'&&Array.isArray(packed?.numbers)&&packed.numbers.every(Number.isFinite)&&Array.isArray(packed.entities),'Codec V1.31 inválido.');
 b.enemies=packed.entities.map(row=>{check(Array.isArray(row)&&row.length===14&&int(row[0],1,b.nextId-1)&&int(row[1])&&[0,1].includes(row[2])&&int(row[7],0,packed.numbers.length-1),'Entidade compacta V1.31 inválida.');const summon=!!row[2],origin=summon?{type:D.CONFIG.finalBoss.types[row[1]%2]}:D.Endless31.entry(row[1]);check(row[1]<(summon?b.summonedTotal:b.spawned),'Origem compacta inválida.');const e=D.Endless31.scale(D.createEnemy(origin.type,origin.bossStage||p.stage,row[5],row[0],p.mode,summon,31),row[3]);if(summon)e.summonIndex=row[1];else e.scheduleIndex=row[1];Object.assign(e,{x:row[4],hp:row[6]??e.maxHp,attack:packed.numbers[row[7]],freeze:row[8],stun:row[9],flash:row[10],summonTimer:row[11],freezeApplications:row[12],feverRemaining:row[13]});e.dead=e.hp===0;return e;});return p;
 }};
})(window.Defender);
