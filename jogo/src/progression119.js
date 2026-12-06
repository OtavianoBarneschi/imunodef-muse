// V1.19 changes emitter rules only for new battles; interrupted rules remain versioned.
(function(D){
'use strict';
const check=(ok,message)=>{if(!ok)throw Error(message);};
D.RANKING_BALANCE='endless19-1';
D.balanceForRules=rules=>rules>=19?'endless19-1':'endless18-1';
D.meta119=p=>p.history.v119||(p.history.v119={best:null,pending:null});
D.rankingMeta=(p,balance=D.RANKING_BALANCE)=>balance==='endless18-1'?D.meta118(p):D.meta119(p);
D.POWER_PROPAGATION_GUARANTEED=true;
// Menus and battle calls share the current curve; explicit legacy rules stay frozen.
const spellStats=D.spellStats;
D.spellStats=(p,key,rulesVersion=19)=>spellStats(p,key,rulesVersion);
const stats=D.stats;
D.stats=(p,legacy=false,rulesVersion=19)=>{
 const s=stats(p,legacy,rulesVersion);
 if(rulesVersion>=19&&p.bow==='thermal'){
  // Preserve the established order: weapon penalty on base + talents; fixed
  // evolution HP is added afterwards, so existing +30 HP rolls stay +30 HP.
  const base=D.CONFIG.wall.base+D.CONFIG.wall.perLevel*p.levels.wall;
  s.maxHp=s.maxHp-base*.5+base*.7;
  s.critical=Math.min(1,s.critical+.10);
 }
 return s;
};
const descriptions={
 basic:'Emissor equilibrado. Sem bônus ou penalidades.',
 power:'Perfuração ×2, com um alvo adicional mínimo. Dano: 50%. Febre: 20% de ativar Neutrófilos com propagação.',
 hurricane:'Disparos ×2. Dano: 50%. Oxidação automática a cada 10 s, sem consumir a recarga manual.',
 phantom:'Anticorpos ×2 após os talentos. Frequência de disparo: 50%. Neutrófilos automáticos a cada 10 s.',
 thermal:'Crítico +10%. Febre automática a cada 15 s. Integridade-base e talentos: −30%.'
};
for(const bow of D.CONFIG.bows)bow.desc=descriptions[bow.id];
D.migrate119=p=>{
 let changed=false;
 if(p.history.v118?.shape==='strip'){p.history.v118.shape='disc';changed=true;}
 if(p.battle?.oxidationShape==='strip'){p.battle.oxidationShape='disc';changed=true;}
 for(const pool of p.battle?.pools||[])if(pool.shape==='strip'){delete pool.shape;changed=true;}
 return changed;
};
const validateFragments=D.validateFragments;
D.validateFragments=p=>{
 validateFragments(p);const m=p.history.v119;if(m===undefined)return;
 check(m&&Object.keys(m).sort().join(',')==='best,pending','Histórico V1.19 inválido.');
 for(const record of [m.best,m.pending])if(record!==null)check(record&&record.balance==='endless19-1'&&Number.isSafeInteger(record.kills)&&record.kills>=0&&Number.isFinite(record.time)&&record.time>=0&&record.time<=1e7&&typeof record.id==='string'&&record.id.length<=100&&typeof record.online==='boolean','Recorde V1.19 inválido.');
};
const record=D.recordEndless118;
D.recordEndless118=g=>{
 if(g.rulesVersion<19)return record(g);
 if(g.mode!=='endless')return;
 const m=D.meta119(g.profile);g.newPersonalBest=!m.best||g.kills>m.best.kills;
 const candidate={id:g.rankTicket?.id||(g.rankLocalId125??=crypto.randomUUID()),kills:g.kills,time:g.time,balance:D.balanceForRules(g.rulesVersion),online:!!g.rankTicket};
 if(g.newPersonalBest)m.best=candidate;
 // The local best may be offline; keep a separate, publishable online candidate.
 if(candidate.online?(!m.pending?.online||candidate.kills>m.pending.kills):(g.newPersonalBest&&!m.pending?.online))m.pending=candidate;
};
const B=D.Battle.prototype,thermalInterval=B.nextThermalInterval;
B.nextThermalInterval=function(){return this.rulesVersion>=19?15:thermalInterval.call(this);};
B.emitterTarget=function(key){
 const spell=D.battleSpellStats(this,key),radius=spell.radius;
 const clampPoint=e=>({x:D.clamp(e.x,D.CONFIG.wallX,1200),y:D.clamp(e.y,80,625)});
 const targets=this.enemies.filter(e=>!e.dead&&e.hp>0&&(key!=='fire'||D.acceptsDamage(e,D.Damage.ABILITY))&&Math.hypot(e.x-clampPoint(e).x,e.y-clampPoint(e).y)<=radius);
 if(!targets.length)return null;
 if(key==='ice'){let closest=targets[0];for(const e of targets)if(e.x<closest.x||e.x===closest.x&&e.id<closest.id)closest=e;return clampPoint(closest);}
 // Count actual circular hits near each candidate using a spatial grid. Large
 // crowds use at most 128 candidate centers; no extra combat RNG or entities.
 const grid=new Map();
 for(const e of targets){const k=Math.floor(e.x/radius)+','+Math.floor(e.y/radius);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(e);}
 let candidates;
 if(targets.length<=128)candidates=targets.map(clampPoint);
 else candidates=[...grid.values()].sort((a,b)=>b.length-a.length||a[0].id-b[0].id).slice(0,64).flatMap(group=>{const centroid=group.reduce((s,e)=>({x:s.x+e.x/group.length,y:s.y+e.y/group.length}),{x:0,y:0});return [clampPoint(centroid),clampPoint(group[0])];});
 let best=null,bestCount=-1;
 for(const point of candidates){let count=0;const cx=Math.floor(point.x/radius),cy=Math.floor(point.y/radius);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const e of grid.get((cx+dx)+','+(cy+dy))||[])if(Math.hypot(e.x-point.x,e.y-point.y)<=radius)count++;
  if(count>bestCount||count===bestCount&&(point.x<best.x||point.x===best.x&&point.y<best.y)){best=point;bestCount=count;}
 }
 return best;
};
B.updateEmitter=function(dt){
 if(this.state!=='running'||this.emitterTimer===null)return;
 this.emitterTimer-=dt;if(this.emitterTimer>1e-9)return;
 this.emitterTimer=10; // A missed pulse is discarded, never queued.
 const key=this.profile.bow==='hurricane'?'fire':'ice',point=this.emitterTarget(key);
 if(point)this.cast(key,point.x,point.y,true,'emitter');
};
D.validateEmitter119=(b,p)=>{
 check(['hurricane','phantom'].includes(p.bow)?Number.isFinite(b.emitterTimer)&&b.emitterTimer>=0&&b.emitterTimer<=10:b.emitterTimer===null,'Temporizador do Emissor inválido.');
 check(p.bow==='thermal'?Number.isFinite(b.autoFeverTimer)&&b.autoFeverTimer>=0&&b.autoFeverTimer<=15:b.autoFeverTimer===null,'Temporizador termogênico inválido.');
};
})(window.Defender);
