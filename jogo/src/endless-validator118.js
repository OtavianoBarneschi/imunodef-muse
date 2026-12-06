(function(D){const E=D.Economy,check=(ok,msg)=>{if(!ok)throw Error(msg);};
 D.validateEndless18=(b,p)=>{
  const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
  const finite=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
  const unique=a=>Array.isArray(a)&&new Set(a).size===a.length;
  const stats=D.stats(p,false,b.rulesVersion);
  check(D.endlessUnlocked(p)&&[18,19].includes(b.rulesVersion)&&b.stage===p.stage&&b.mode===p.mode&&b.waveVersion===3,'Endless incompatÃ­vel.');
  check(finite(b.time,0,1e7)&&D.Endless18.numericSafe(Math.floor(b.time)+1)&&b.spawned===D.Endless18.totalAt(b.time),'Agenda Endless invÃ¡lida.');
  check(b.nextId===b.spawned+1&&integer(b.kills,0,b.spawned)&&b.summonedTotal===0&&b.summonKills===0&&Array.isArray(b.killedSummons)&&!b.killedSummons.length,'Contadores Endless invÃ¡lidos.');
  check(unique(b.killedIndices)&&b.killedIndices.length===b.kills&&b.killedIndices.every(i=>integer(i,0,b.spawned-1)),'EliminaÃ§Ãµes Endless invÃ¡lidas.');
  check(b.initialMaxHp===stats.maxHp&&finite(b.hp,Number.MIN_VALUE,stats.maxHp)&&finite(b.damageTaken,0,1e308),'Barreira Endless invÃ¡lida.');
  check(E.validString(b.earned)&&E.amount(b.earned)===BigInt(b.kills)&&b.bossReward==='0','Nutrientes Endless invÃ¡lidos.');
  D.validateBattleFragments(b,p);
  check(integer(b.rngState,0,4294967295)&&finite(b.shotTimer,-1,1)&&finite(b.wallPulseTimer,0,stats.wallPulseInterval+1e-7),'RelÃ³gio Endless invÃ¡lido.');
  const killed=new Set(b.killedIndices),indices=new Set();let living=0;
  check(Array.isArray(b.enemies)&&b.enemies.length<=b.spawned,'PopulaÃ§Ã£o Endless invÃ¡lida.');
  for(const e of b.enemies){
   check(integer(e.scheduleIndex,0,b.spawned-1)&&!indices.has(e.scheduleIndex),'Origem Endless duplicada.');indices.add(e.scheduleIndex);
   const origin=D.Endless18.entry(e.scheduleIndex),expected=D.Endless18.scale(D.createEnemy(origin.type,p.stage,e.y,e.scheduleIndex+1,'endless',false,b.rulesVersion),origin.second);
   for(const key of ['id','type','generation','speed','damage','radius','gold','maxHp','phase'])check(e[key]===expected[key],'Atributo Endless invÃ¡lido: '+key);
   check(e.summoned===false&&typeof e.dead==='boolean'&&e.dead===(e.hp===0)&&e.dead===killed.has(e.scheduleIndex),'Morte Endless inconsistente.');
   check(['x','y','hp','attack','freeze','stun','flash','summonTimer'].every(k=>Number.isFinite(e[k]))&&finite(e.x,-100,1400)&&finite(e.y,80,625)&&finite(e.hp,0,e.maxHp)&&finite(e.freeze,0,60)&&finite(e.stun,0,60)&&finite(e.flash,0,1)&&finite(e.attack,-1000,D.CONFIG.enemies[e.type].attackInterval)&&e.summonTimer===0,'Estado Endless invÃ¡lido.');if(!e.dead)living++;
  }
  check(living===b.spawned-b.kills,'PopulaÃ§Ã£o Endless inconsistente.');
  check(b.cooldowns&&Object.keys(b.cooldowns).length===3&&Object.keys(D.CONFIG.spells).every(k=>finite(b.cooldowns[k],0,D.CONFIG.spells[k].cooldown)),'Recargas Endless invÃ¡lidas.');
  check(b.redTimers&&Object.keys(b.redTimers).length===3&&['fire','ice','lightning'].every(k=>finite(b.redTimers[k],0,k==='lightning'?30:20)),'AutomaÃ§Ãµes Endless invÃ¡lidas.');
  check(p.bow==='thermal'?finite(b.autoFeverTimer,0,20):b.autoFeverTimer===null,'RelÃ³gio tÃ©rmico invÃ¡lido.');
  check(Array.isArray(b.pools)&&b.pools.every(x=>finite(x.x,D.CONFIG.wallX,1200)&&finite(x.y,80,625)&&finite(x.radius,50,300)&&finite(x.life,Number.MIN_VALUE,3)),'ResÃ­duo Endless invÃ¡lido.');
  check(Array.isArray(b.arrows)&&b.arrows.every(a=>['x','y','vx','vy','life','damage','remaining'].every(k=>Number.isFinite(a[k]))&&a.damage===stats.damage&&integer(a.remaining,0,100)&&unique(a.hitIds)&&a.hitIds.every(id=>integer(id,1,b.nextId-1))&&finite(a.life,-1,2)&&finite(a.x,-100,1400)&&finite(a.y,-100,800)&&Math.abs(a.vx)<=1120+1e-7&&Math.abs(a.vy)<=1120+1e-7),'Anticorpo Endless invÃ¡lido.');
  // Phase 3 uses no ranged enemies; no invented projectiles are accepted.
  check(Array.isArray(b.enemyShots)&&b.enemyShots.length===0,'ProjÃ©til Endless incompatÃ­vel.');
 };
})(window.Defender);
