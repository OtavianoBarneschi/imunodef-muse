// V1.18 additive nominal rewards. Legacy choices and rule-16 runs remain intact.
(function(D){
'use strict';
const E=D.Economy,check=(ok,msg)=>{if(!ok)throw Error(msg);};
D.meta118=p=>p.history.v118||(p.history.v118={rolls:{},refunds:[],shape:'disc',best:null,pending:null});
D.recordEndless118=g=>{if(g.mode!=='endless'||g.rulesVersion<18)return;const m=D.meta118(g.profile);g.newPersonalBest=!m.best||g.kills>m.best.kills;if(g.newPersonalBest){const record={id:g.rankTicket?.id||crypto.randomUUID(),kills:g.kills,time:g.time,balance:'endless18-1',online:!!g.rankTicket};m.best=record;m.pending=record;}};
const records=p=>p.history.v118?.rolls?.[p.bow]||[];
const count=(p,k)=>records(p).filter(x=>x.key===k).length;
const stats=D.stats,spells=D.spellStats;
D.stats=(p,legacy=false,version=18)=>{
 const s=stats(p,legacy,version);if(version<18)return s;
 s.damage*=1+.15*count(p,'strength');s.interval/=1+.15*count(p,'agility');
 s.critical=Math.min(1,s.critical+.03*count(p,'critChance'));s.criticalMultiplier+=.3*count(p,'critDamage');
 const arrows=Math.round((s.arrows+s.extraArrowChance+.3*count(p,'multishot'))*10);s.arrows=Math.floor(arrows/10);s.extraArrowChance=(arrows%10)/10;
 const pierce=Math.round((s.piercing+s.pierceChance+.3*count(p,'piercing'))*10);s.piercing=Math.floor(pierce/10);s.pierceChance=(pierce%10)/10;
 s.knockback+=3*count(p,'power');s.maxHp+=30*count(p,'wall');s.wallDamage+=3*count(p,'wallDamage');s.wallPulseInterval=Math.max(1,s.wallPulseInterval-.3*count(p,'wallPulse'));return s;
};
D.spellStats=(p,key,version=18)=>{
 const s=spells(p,key,version);if(!s||version<18)return s;
 if(key==='fire'){s.damage+=15*count(p,'fireDamage');s.radius+=15*count(p,'fireArea');s.extra+=6*count(p,'fireExtra');}
 if(key==='ice'){s.radius+=24*count(p,'iceArea');s.freeze+=.9*count(p,'iceDuration');const n=p.levels.icePropagation+3*count(p,'icePropagation');s.propagation=Math.min(1,n/5);s.doubleDuration=Math.min(1,Math.max(0,(n-5)/5));}
 if(key==='lightning'){s.knockback+=3*count(p,'feverRepulsion');s.commonPercent=Math.min(1,s.commonPercent+.03*count(p,'feverPower'));s.bossPercent=Math.min(1,s.bossPercent+.009*count(p,'feverPower'));}return s;
};
D.rollCategory=level=>[0,2].includes(level)?'gold':'yellow';
D.rollLabel=(before,after,k)=>{
 const f=n=>D.format(n,2),a=D.stats(before),b=D.stats(after),u=D.CONFIG.upgrades[k];
 const expectedPierce=s=>{const base=n=>s.pierceFactor===2?Math.max(1,2*n):n;return base(s.piercing)*(1-s.pierceChance)+base(s.piercing+1)*s.pierceChance;};
 const simple={strength:()=>`+${f((b.damage/a.damage-1)*100)}% DANO`,agility:()=>`+${f((a.interval/b.interval-1)*100)}% VELOCIDADE`,critChance:()=>`+${f((b.critical-a.critical)*100)}% CHANCE CRÍTICA`,critDamage:()=>'+30% DANO CRÍTICO',multishot:()=>`+${30*a.arrowFactor}% ANTICORPOS EXTRAS`,piercing:()=>`+${f((expectedPierce(b)-expectedPierce(a))*100)}% PERFURAÇÃO`,power:()=>'+3 px REPULSÃO',wall:()=>'+30 HP INTEGRIDADE',wallDamage:()=>'+3 DANO DA BARREIRA',wallPulse:()=>`−${f(a.wallPulseInterval-b.wallPulseInterval)} s RECARGA DA BARREIRA`};
 if(simple[k])return simple[k]();const x=D.spellStats(before,u.spell),y=D.spellStats(after,u.spell);
 if(k==='icePropagation')return `+${f((y.propagation-x.propagation)*100)}% PROPAGAÇÃO · +${f((y.doubleDuration-x.doubleDuration)*100)}% DURAÇÃO DUPLA`;
 if(k==='feverPower')return `+${f((y.commonPercent-x.commonPercent)*100)}% COMUNS · +${f((y.bossPercent-x.bossPercent)*100)}% CHEFES`;
 return ({fireDamage:'+15 DANO',fireArea:'+15 px ÁREA',fireExtra:'+60% EXTRAS',iceArea:'+24 px ÁREA',iceDuration:'+0,9 s DURAÇÃO',feverRepulsion:'+3 px REPULSÃO'})[k];
};
D.eligibleRolls=(p,id,level)=>Object.keys(D.CONFIG.upgrades).filter(k=>D.CONFIG.upgrades[k].currency===D.rollCategory(level)).filter(k=>{
 const q={...p,bow:id},s=D.stats(q),ice=D.spellStats(q,'ice'),fever=D.spellStats(q,'lightning');
 return !(k==='critChance'&&s.critical>=1||k==='wallPulse'&&s.wallPulseInterval<=1||k==='icePropagation'&&ice.doubleDuration>=1||k==='feverPower'&&fever.commonPercent>=1&&fever.bossPercent>=1);
});
const secureIndex=n=>{const limit=Math.floor(4294967296/n)*n;let x;do{x=crypto.getRandomValues(new Uint32Array(1))[0];}while(x>=limit);return x%n;};
const fresh=p=>{try{const raw=localStorage.getItem(D.Save.key);if(!raw)return true;const normalize=value=>{const copy=structuredClone(value);D.meta118(copy);const stable=x=>Array.isArray(x)?x.map(stable):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])])):x;return JSON.stringify(stable(copy));};return normalize(D.SaveCodec.unpack(JSON.parse(raw)))===normalize(p);}catch{return false;}};
D.withEvolutionLock=operation=>typeof navigator!=='undefined'&&navigator.locks?navigator.locks.request('imunodef-evolution18',operation):Promise.resolve(false);
D.rollEvolution=(p,id,expected)=>fresh(p)&&D.transact(p,q=>{
 const m=D.meta118(q),rolls=m.rolls[id]||[],old=q.specializations[id];
 if(!q.owned.includes(id)||old.length||rolls.length!==expected||expected>=5)return false;
 const options=D.eligibleRolls(q,id,expected);if(!options.length||!D.FragmentEconomy.spend(q,D.EVOLUTION_COSTS[expected]))return false;
 const before=structuredClone(q),key=options[secureIndex(options.length)];m.rolls[id]=rolls;rolls.push({key,label:''});rolls.at(-1).label=D.rollLabel({...before,bow:id},{...q,bow:id},key);
});
D.evolutionQuote=(p,id)=>{const n=p.history.v118?.rolls[id]?.length||p.specializations[id]?.length||0,invested=D.EVOLUTION_COSTS.slice(0,n).reduce((a,b)=>a+b,0);return {invested,returned:invested*4/5,fee:invested/5};};
D.refundEvolution=(p,id,convertLegacy=false)=>fresh(p)&&D.transact(p,q=>{
 const m=D.meta118(q),old=q.specializations[id]||[],quote=D.evolutionQuote(q,id);
 if(!q.owned.includes(id)||!quote.invested||old.length&&!convertLegacy)return false;
 if(!D.Save.backup(q,'evolution-refund118'))return false;
 m.refunds.push({id,invested:String(quote.invested),returned:String(quote.returned),fee:String(quote.fee)});
 q.fragments.available=(E.amount(q.fragments.available)+BigInt(quote.returned)).toString();q.fragments.spent=(E.amount(q.fragments.spent)-BigInt(quote.returned)).toString();
 m.rolls[id]=[];q.specializations[id]=[];
});
const validateFragments=D.validateFragments;
D.validateFragments=p=>{
 const m=p.history.v118;if(!m)return validateFragments(p);
 check(m&&Object.keys(m).sort().join(',')==='best,pending,refunds,rolls,shape'&&['disc','strip'].includes(m.shape)&&Array.isArray(m.refunds)&&m.rolls&&typeof m.rolls==='object'&&!Array.isArray(m.rolls),'Metadados V1.18 inválidos.');
 const copy=structuredClone(p);let fees=0n,active=0n;
 for(const [id,list]of Object.entries(m.rolls)){
  check(p.owned.includes(id)&&Array.isArray(list)&&list.length<=5&&(!list.length||p.specializations[id].length===0),'Evoluções conflitantes.');
  list.forEach((x,i)=>check(x&&Object.keys(x).sort().join(',')==='key,label'&&D.CONFIG.upgrades[x.key]?.currency===D.rollCategory(i)&&typeof x.label==='string'&&x.label.length<200,'Resultado inválido.'));
  active+=BigInt(D.EVOLUTION_COSTS.slice(0,list.length).reduce((a,b)=>a+b,0));
 }
 for(const x of m.refunds){check(p.owned.includes(x.id)&&['invested','returned','fee'].every(k=>E.validString(x[k])),'Resgate inválido.');const i=E.amount(x.invested);check([50,200,650,2000,7000].includes(Number(i))&&E.amount(x.returned)*5n===i*4n&&E.amount(x.fee)*5n===i,'Taxa inválida.');fees+=E.amount(x.fee);}
 for(const r of [m.best,m.pending])if(r!==null)check(r&&r.balance==='endless18-1'&&Number.isSafeInteger(r.kills)&&r.kills>=0&&Number.isFinite(r.time)&&r.time>=0&&r.time<=1e7&&typeof r.id==='string'&&r.id.length<=100&&typeof r.online==='boolean','Recorde inválido.');
 copy.fragments.spent=(E.amount(p.fragments.spent)-fees-active).toString();copy.fragments.available=(E.amount(p.fragments.available)+fees+active).toString();validateFragments(copy);
};
const rates=[1,2,3,5,8,13,21,34,55,89],totals=rates.map((_,i)=>rates.slice(0,i+1).reduce((a,b)=>a+b,0)),roster=D.makeWave(3);
const rate=s=>rates[Math.min(9,Math.max(0,s-1))];
const curve=s=>{const t=Math.max(0,s-10);return {hp:Math.min(1000000,1+.08*t+.0008*t*t),attack:Math.min(10000,1+.06*t),speed:2*(1+.75*t/(t+90))};};
const entry=i=>{let second=totals.findIndex(n=>i<n)+1;if(!second)second=11+Math.floor((i-totals[9])/89);const before=second<=10?(totals[second-2]||0):totals[9]+(second-11)*89;return {...roster[i%roster.length],second,at:second-1+(i-before+.5)/rate(second)};};
D.Endless18={rate,curve,entry,totalAt:t=>{const w=Math.floor(t);return (w<=10?(totals[w-1]||0):totals[9]+(w-10)*89)+Math.min(rate(w+1),Math.floor((t-w)*rate(w+1)+.5+1e-8));},scale(e,s){const m=curve(s);e.generation=s;e.hp*=m.hp;e.maxHp*=m.hp;e.damage*=m.attack;e.speed*=m.speed;return e;},numericSafe:s=>Number.isSafeInteger(s)&&s<=1e7};
D.Endless18.schedule=new Proxy({length:Infinity},{get:(o,k)=>typeof k==='string'&&/^\d+$/.test(k)?entry(Number(k)):o[k]});
D.oxidationContains=(g,x,y,r,e)=>g.rulesVersion>=18&&g.oxidationShape==='strip'?Math.abs(e.x-x)<=2*r&&Math.abs(e.y-y)<=Math.PI*r/8:Math.hypot(e.x-x,e.y-y)<=r;
const B=D.Battle.prototype,apply=B.applySpell;
B.applySpell=function(key,x,y,s){if(key!=='fire'||this.rulesVersion<18||this.oxidationShape!=='strip')return apply.call(this,key,x,y,s);
 this.effects.push({type:'oxidationStrip',x,y,radius:s.radius,life:.5,maxLife:.5});
 if(D.hasRed(this.profile,'residue'))this.pools.push({x,y,radius:s.radius,life:3,shape:'strip'});
 for(const e of this.enemies)if(!e.dead&&D.oxidationContains(this,x,y,s.radius,e))this.hurtEnemy(e,s.damage,s.knockback||0,false,true);
};
D.sentinelDPS=s=>.2*s.damage*((s.arrows+s.extraArrowChance)*(s.arrowFactor||1)+(s.specialArrows||0))*(1+s.critical*(s.criticalMultiplier-1))/s.interval;
B.updateSentinel=function(dt){
 if(!this.profile.rewardedBosses.includes(5))return;
 this.sentinelTimer=Math.max(0,this.sentinelTimer-dt);
 for(const shot of this.sentinelShots){shot.life-=dt;if(shot.life<=0){const target=this.enemies.find(e=>e.id===shot.target&&!e.dead);if(target)this.hurtEnemy(target,shot.damage,0,false,true,true,D.Damage.ABILITY,'sentinel');}}
 this.sentinelShots=this.sentinelShots.filter(s=>s.life>0);
 if(this.sentinelTimer>0)return;let target=null;
 for(const e of this.enemies)if(!e.dead&&(!target||e.x<target.x||e.x===target.x&&e.id<target.id))target=e;
 if(!target)return;const interval=Math.max(.5,this.stats.interval);
 this.sentinelTimer=interval;this.sentinelShots.push({target:target.id,x:target.x,y:target.y,life:.18,damage:D.sentinelDPS(this.stats)*interval});
};
D.validateTactics118=(b,p)=>{
 check(['disc','strip'].includes(b.oxidationShape)&&Number.isFinite(b.sentinelTimer)&&b.sentinelTimer>=0&&b.sentinelTimer<=Math.max(.5,D.stats(p).interval),'Sentinela/geometria inválida.');
 check(Array.isArray(b.sentinelShots)&&b.sentinelShots.length<=1&&b.sentinelShots.every(s=>Number.isSafeInteger(s.target)&&s.target>0&&s.target<b.nextId&&['x','y','life','damage'].every(k=>Number.isFinite(s[k]))&&s.life>0&&s.life<=.18&&s.damage===D.sentinelDPS(D.stats(p))*Math.max(.5,D.stats(p).interval)),'Disparo da sentinela inválido.');
};
})(window.Defender);
