// New rules are opt-in per battle. Legacy generators, stats and seasons stay callable.
(function(D){
'use strict';
D.CURRENT_RULES=31;
const data=D.DATA131,types=data.types,previousWave=D.makeWave;
D.WAVE_VERSION=6;
D.makeWave=(stage,random=D.seeded(stage*739),version=D.WAVE_VERSION)=>{
 if(version!==6)return previousWave(stage,random,version);
 const wave=previousWave(stage,random,5),slots=wave.filter(e=>!D.isBossEnemy(e)),weights=types.map(t=>data.composition[stage-1][t]);
 const exact=weights.map(w=>w*slots.length/100),quota=exact.map(Math.floor),order=types.map((_,i)=>i).sort((a,b)=>(exact[b]-quota[b])-(exact[a]-quota[a])||a-b);
 for(let i=0,left=slots.length-quota.reduce((a,b)=>a+b,0);i<left;i++)quota[order[i]]++;
 const used=types.map(()=>0);
 slots.forEach((e,n)=>{let best=-1,score=-Infinity;for(let i=0;i<8;i++){if(used[i]>=quota[i])continue;const d=(n+1)*quota[i]/slots.length-used[i];if(d>score){score=d;best=i;}}e.type=types[best];used[best]++;});
 return wave;
};
const create=D.createEnemy;
D.createEnemy=(type,stage,y,id,mode='normal',summoned=false,rules=14)=>{
 const e=create(type,stage,y,id,mode,summoned,rules);if(rules<31)return e;
 const c=D.isBossEnemy(e)?data.bosses[stage]:data.enemies[type];if(!c)throw Error('Identidade de chefe ausente.');
 const h=mode==='hard',m=D.CONFIG.hard;e.hp=e.maxHp=c.hp*(h?m.hp:1);e.damage=c.damage*(h?m.damage:1);e.speed=c.speed*(h?m.speed:1);e.freezeApplications=0;e.feverRemaining=0;
 if(D.isBossEnemy(e))e.bossStage=stage;
 return e;
};
const stats=D.stats,spells=D.spellStats;
D.stats=(p,legacy=false,rules=31)=>{
 const s=stats(p,legacy,rules);if(rules<31)return s;
 if(p.bow==='power'){const rolls=(p.history.v118?.rolls?.power||[]).filter(r=>r.key==='strength').length;s.damage+=D.CONFIG.arrow.damage*Math.pow(1.05,p.levels.strength)*.1*(1+.15*rolls);s.pierceFactor=1;}
 if(p.bow==='phantom')s.interval*=.5/.6;
 if(p.bow==='thermal'){const base=D.CONFIG.wall.base+D.CONFIG.wall.perLevel*p.levels.wall;s.maxHp=(s.maxHp+base*.3)*.6;}
 return s;
};
D.spellStats=(p,key,rules=31)=>spells(p,key,rules);
const redRows=[
 ['red_reacao_em_cadeia','Reação em Cadeia','Abates: 10% de chance de explosão de 20 de dano.'],
 ['red_anticorpos_ricocheteantes','Anticorpos Ricocheteantes','Anticorpos: 15% de chance de saltar para outro alvo.'],
 ['red_choque_molecular','Choque Molecular','Críticos: 20 px adicionais de repulsão.'],
 ['red_imunidade_emergencia','Imunidade de Emergência','A cada 60 s, invulnerabilidade por 2 s.'],
 ['red_febre_persistente','Febre Persistente','Febre: mais 5 de dano/s durante 3 s.'],
 ['red_congelamento_profundo','Congelamento Profundo','Congelados recebem +25% de dano dos anticorpos.'],
 ['red_oxidacao_contagiosa','Oxidação Contagiosa','Abates por Oxidação: 20% de chance de pequena explosão.'],
 ['red_defesa_reativa','Defesa Reativa','A cada 10% de integridade perdida, onda de repulsão.']
];
for(const [id,name,desc]of redRows)D.CONFIG.redUpgrades[id]={id,name,desc,cost:1,art:id};
D.PARAMS131={explosionRadius:D.CONFIG.spells.fire.radius,oxidationDamage:D.CONFIG.spells.fire.damage,ricochetRange:D.CONFIG.spells.fire.radius,reactiveRange:125,reactiveKnock:10,auxLife:2}; // Engineering hypotheses; see REGRAS-V1.31.md.
const common=D.Endless18,marks=[10,30,50,70],stages=[5,10,16,22],positions=marks.map((t,i)=>common.totalAt(t)+i);
const entry=index=>{
 const boss=positions.indexOf(index);if(boss>=0){const stage=stages[boss];return {at:marks[boss],second:Math.floor(marks[boss])+1,type:data.bosses[stage].type,bossStage:stage,y:stage>=16?245:350};}
 const i=index-positions.filter(n=>n<index).length,origin=common.entry(i),cycle=Math.floor(i/8),offset=(i%8+cycle*3)%8;
 return {...origin,type:types[offset],commonIndex:i};
};
D.Endless31={...common,entry,marks,stages,positions,totalAt:t=>common.totalAt(t)+marks.filter(n=>n<=t+1e-9).length};
D.Endless31.schedule=new Proxy({length:Infinity},{get:(o,k)=>typeof k==='string'&&/^\d+$/.test(k)?entry(Number(k)):o[k]});
D.RANKING_BALANCE='endless31-1';const balance=D.balanceForRules,meta=D.rankingMeta;
D.balanceForRules=r=>r>=31?'endless31-1':balance(r);
D.meta131=p=>p.history.v131||(p.history.v131={best:null,pending:null});
D.rankingMeta=(p,b=D.RANKING_BALANCE)=>b==='endless31-1'?D.meta131(p):meta(p,b);
const validateFragments=D.validateFragments;
D.validateFragments=p=>{validateFragments(p);const m=p.history.v131;if(m===undefined)return;
 if(!m||Object.keys(m).sort().join(',')!=='best,pending')throw Error('Histórico V1.31 inválido.');
 for(const r of [m.best,m.pending])if(r!==null&&(!r||r.balance!=='endless31-1'||!Number.isSafeInteger(r.kills)||r.kills<0||!Number.isFinite(r.time)||r.time<0||r.time>1e7||typeof r.id!=='string'||r.id.length>100||typeof r.online!=='boolean'))throw Error('Recorde V1.31 inválido.');
};
const record=D.recordEndless118;
D.recordEndless118=g=>{if(g.rulesVersion<31)return record(g);if(g.mode!=='endless')return;const m=D.meta131(g.profile);g.newPersonalBest=!m.best||g.kills>m.best.kills;const r={id:g.rankTicket?.id||(g.rankLocalId125??=crypto.randomUUID()),kills:g.kills,time:g.time,balance:'endless31-1',online:!!g.rankTicket};if(g.newPersonalBest)m.best=r;if(r.online?(!m.pending?.online||r.kills>m.pending.kills):(g.newPersonalBest&&!m.pending?.online))m.pending=r;};
const B=D.Battle.prototype;
B.init131=function(snapshot){this.emitterTimer=null;this.state131=structuredClone(snapshot?.state131||{aux:this.profile.bow==='phantom'?[{id:'igm_auxiliar_a',x:136,y:240,timer:0},{id:'igm_auxiliar_b',x:136,y:460,timer:0}]:[]});};
B.buff131=function(period,duration){const cycle=Math.floor((this.time+1e-9)/period);return cycle>0&&this.time-cycle*period<duration-1e-9;};
B.applyFreeze=function(e,duration){
 if(e.dead||e.type==='cyst'||!Number.isFinite(duration)||duration<=0)return false;
 if(this.rulesVersion>=31){if(e.freezeApplications>=4){this.resistance(e,'Imune ao congelamento');this.vfx131('fx_imunidade_congelamento',e.x,e.y,60);return false;}e.freezeApplications++;}
 e.freeze=Math.max(e.freeze,duration/(D.isBossEnemy(e)?2:1));
 if(this.rulesVersion>=31&&D.hasRed(this.profile,'red_congelamento_profundo'))this.vfx131('fx_congelamento_profundo',e.x,e.y,e.radius*2);
 return true;
};
B.vfx131=function(id,x,y,radius){this.vfxTimes131||={};if(this.time<(this.vfxTimes131[id]??-10)+.1)return;this.vfxTimes131[id]=this.time;this.effect(id,x,y,radius,'#fff');};
const thermal=B.nextThermalInterval,emitter=B.updateEmitter,red=B.updateRed,hurt=B.hurtEnemy,wall=B.hurtWall;
B.nextThermalInterval=function(){return this.rulesVersion>=31?10:thermal.call(this);};
B.thermal131=function(){const key=['fire','ice','lightning'][Math.floor(this.random()*3)],point=key==='lightning'?null:this.emitterTarget(key);if(key==='lightning'||point)this.cast(key,point?.x,point?.y,true,'thermal131');};
B.updateEmitter=function(dt){if(this.rulesVersion<31)return emitter.call(this,dt);
 for(const aux of this.state131.aux){aux.timer=Math.max(0,aux.timer-dt);if(aux.timer>1e-9)continue;
 let target=null,distance=Infinity;for(const e of this.enemies){if(e.dead)continue;const d=Math.hypot(e.x-aux.x,e.y-aux.y);if(d<=D.CONFIG.arrow.speed*D.PARAMS131.auxLife&&(d<distance||d===distance&&e.id<target.id)){target=e;distance=d;}}
 if(!target)continue;aux.timer=this.stats.interval;const angle=Math.atan2(target.y-aux.y,target.x-aux.x),c=D.CONFIG.arrow;
 this.arrows.push({x:aux.x+Math.cos(angle)*38,y:aux.y+Math.sin(angle)*38,vx:Math.cos(angle)*c.speed,vy:Math.sin(angle)*c.speed,life:2,damage:this.stats.damage,remaining:this.resolvePiercing(),hitIds:[]});
 this.emit('auxShot144', { id: aux.id, angle });
 }
};
B.hurtEnemy=function(e,damage,knock=0,critical=false,magic=false,quiet=false,kind=magic?D.Damage.ABILITY:D.Damage.ANTIBODY,source=''){
 if(this.rulesVersion<31)return hurt.call(this,e,damage,knock,critical,magic,quiet,kind,source);
 if(e.dead)return;
 const antibody=kind===D.Damage.ANTIBODY,baseDamage=damage,valid=D.acceptsDamage(e,kind)&&!D.cystBlocksAbility(e,kind,source);
 if(antibody&&e.freeze>0&&D.hasRed(this.profile,'red_congelamento_profundo'))damage*=1.25;
 if(antibody&&critical&&D.hasRed(this.profile,'red_choque_molecular')){knock+=20;this.vfx131('fx_impacto_choque_molecular',e.x,e.y,65);}
 hurt.call(this,e,damage,knock,critical,magic,quiet,kind,source);
 if(valid&&!e.dead&&source==='fever'&&D.hasRed(this.profile,'red_febre_persistente')){e.feverRemaining=3;this.vfx131('fx_febre_persistente',e.x,e.y,60);}
 // One hop, no recursive ricochets. Snapshot-safe: all damage is resolved synchronously.
 if(antibody&&source!=='ricochet131'&&D.hasRed(this.profile,'red_anticorpos_ricocheteantes')&&this.random()<.15){let target=null,dist=Infinity;
 for(const other of this.enemies){if(other===e||other.dead)continue;const d=Math.hypot(other.x-e.x,other.y-e.y);if(d<=D.PARAMS131.ricochetRange&&(d<dist||d===dist&&other.id<target.id)){dist=d;target=other;}}
 if(target){this.vfx131('fx_ricochete_anticorpos',(e.x+target.x)/2,(e.y+target.y)/2,dist/2+25);this.hurtEnemy(target,baseDamage,0,false,false,true,D.Damage.ANTIBODY,'ricochet131');}}
 if(e.dead&&source!=='proc131'){
 const queue=[];if(D.hasRed(this.profile,'red_reacao_em_cadeia')&&this.random()<.1)queue.push(['fx_explosao_reacao_cadeia',20]);
 if(antibody&&this.profile.bow==='hurricane'&&this.random()<.05)queue.push(['fx_explosao_secrecao_acelerada',25]);
 if(source==='oxidation'&&D.hasRed(this.profile,'red_oxidacao_contagiosa')&&this.random()<.2)queue.push(['fx_oxidacao_contagiosa',D.PARAMS131.oxidationDamage]);
 for(const [id,amount]of queue){const r=D.PARAMS131.explosionRadius;this.vfx131(id,e.x,e.y,r);for(const other of this.enemies)if(!other.dead&&Math.hypot(other.x-e.x,other.y-e.y)<=r)this.hurtEnemy(other,amount,0,false,true,true,D.Damage.ABILITY,'proc131');}
 }
};
B.hurtWall=function(damage,y=350){if(this.rulesVersion<31)return wall.call(this,damage,y);
 if(D.hasRed(this.profile,'red_imunidade_emergencia')&&this.buff131(60,2)){this.vfx131('fx_barreira_imunidade_emergencia',D.CONFIG.wallX,350,160);return;}
 const before=this.damageTaken;wall.call(this,damage,y);
 if(D.hasRed(this.profile,'red_defesa_reativa')){const unit=this.initialMaxHp*.1,count=Math.floor((this.damageTaken+1e-9)/unit)-Math.floor((before+1e-9)/unit);if(count>0){this.vfx131('fx_onda_defesa_reativa',D.CONFIG.wallX,350,D.PARAMS131.reactiveRange);for(const e of this.enemies)if(!e.dead&&e.x-e.radius<=D.CONFIG.wallX+D.PARAMS131.reactiveRange)D.knockback(e,D.PARAMS131.reactiveKnock*count);}}
};
B.updateRed=function(dt){red.call(this,dt);if(this.rulesVersion<31)return;
 for(const e of this.enemies)if(!e.dead&&e.feverRemaining>0){const tick=Math.min(dt,e.feverRemaining);e.feverRemaining=Math.max(0,e.feverRemaining-tick);this.hurtEnemy(e,5*tick,0,false,true,true,D.Damage.ABILITY,'feverDot131');}
 if(D.hasRed(this.profile,'red_imunidade_emergencia')&&this.buff131(60,2))this.vfx131('fx_barreira_imunidade_emergencia',D.CONFIG.wallX,350,160);
};
})(window.Defender);
// Preserve the exact pre-update bytes once; new battle/star fields need not be readable by older software.
(function(D){const write=D.Save.write;D.Save.write=function(p){if(this.rejected)return false;try{const backup=this.key+'-before-v1.31';if(localStorage.getItem(backup)===null)localStorage.setItem(backup,localStorage.getItem(this.key)||'null');}catch{this.available=false;this.message='Backup anterior à V1.31 não gravado. Exporte seu progresso.';return false;}return write.call(this,p);};})(window.Defender);
