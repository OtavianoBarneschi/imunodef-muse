const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm');
const engine=require('./engine133.cjs');
const plain=x=>JSON.parse(JSON.stringify(x));
const near=(a1,b)=>a.ok(Math.abs(a1-b)<1e-8,`${a1} != ${b}`);
const rich=(D,stage=1,mode='normal')=>{
  const p=D.newProfile();
  p.stage=stage;p.mode=mode;p.ratings.fill(3);
  p.completed=p.ratings.map((_,i)=>i+1);
  p.highestUnlocked=22;p.campaignCompleted=true;
  p.yellow={earned:66,available:66,invested:0};
  return p;
};
const step=(g,seconds)=>{for(let i=0;i<Math.ceil(seconds/.05);i++)g.update(.05);};
const kill=(g,e,kind)=>g.hurtEnemy(e,1e9,0,false,false,true,kind);
function forceAgenda(D,g){
  const count=g.schedule.length;
  g.time=g.schedule[count-1].at;
  while(g.spawned<count){
    const entry=g.schedule[g.spawned];
    const e=D.createEnemy(entry.type,g.stage,entry.y,g.nextId++,g.mode,false,g.rulesVersion);
    e.scheduleIndex=g.spawned++;e.x=820;
    g.enemies.push(e);
  }
}
function clock(e){
  let time=1_800_000_000_000;
  e.ctx.now133=()=>time;
  vm.runInContext('Date.now=now133',e.ctx);
  return {now:()=>time,advance:ms=>time+=ms};
}

test('22 fases: maiores restos exatos, 100%, slots originais, quatro entradas de chefes',()=>{
  const {D}=engine();
  const types=[...D.DATA133.types],bosses=[];
  for(let stage=1;stage<=22;stage++){
    const [total,pct,boss]=D.DATA133.stages[stage-1];
    const old=D.makeWave(stage,undefined,6),wave=D.makeWave(stage);
    const common=wave.filter(e=>!D.isBossEnemy(e)),previous=old.filter(e=>!D.isBossEnemy(e));
    a.equal(pct.reduce((x,y)=>x+y,0),100);
    a.equal(common.length,total);a.equal(D.stageTotal(stage),wave.length);
    a.deepEqual(plain(wave.filter(D.isBossEnemy)),plain(old.filter(D.isBossEnemy)));
    if(boss)bosses.push([stage,boss]);
    const available=new Set(previous.map(e=>`${e.at}:${e.y}`));
    a.ok(common.every(e=>available.has(`${e.at}:${e.y}`)));
    const exact=pct.map(p=>total*p/100),counts=exact.map(Math.floor);
    const order=exact.map((q,i)=>({i,remainder:q-counts[i]})).sort((x,y)=>y.remainder-x.remainder||x.i-y.i);
    for(const {i} of order.slice(0,total-counts.reduce((x,y)=>x+y,0)))counts[i]++;
    types.forEach((type,i)=>{
      const indices=common.flatMap((e,index)=>e.type===type?[index]:[]);
      a.equal(indices.length,counts[i],`fase ${stage} ${type}`);
      if(counts[i]>=5){a.ok(indices[0]<total/3);a.ok(indices.at(-1)>=2*total/3-1);}
    });
  }
  a.deepEqual(bosses,[[5,'boss'],[10,'boss'],[16,'dragon'],[22,'dragon']]);
  a.deepEqual([1,2,5,10,16].map(s=>D.DATA133.stages[s-1][0]),[22,38,120,450,1700]);
});

test('HPs dos 8 comuns e 4 chefes, em ambos os modos, preservam demais atributos',()=>{
  const {D}=engine();
  const rows=[...Object.entries({imp:[35,175],hound:[75,375],brute:[225,1125],caster:[75,375],bacillus:[35,175],refractory:[115,575],cyst:[150,750],anchor:[200,1000]}).map(([type,hp])=>[type,1,hp]),
    ['boss',5,[2500,12500]],['boss',10,[4500,22500]],['dragon',16,[6500,32500]],['dragon',22,[13000,65000]]];
  for(const [type,stage,hp] of rows)for(const [i,mode] of ['normal','hard'].entries()){
    const old=D.createEnemy(type,stage,350,1,mode,false,31),now=D.createEnemy(type,stage,350,1,mode,false,33);
    a.equal(now.hp,hp[i]);a.equal(now.maxHp,hp[i]);
    a.deepEqual(plain(now),plain({...old,hp:hp[i],maxHp:hp[i]}));
  }
  a.equal(new D.Battle(rich(D,22,'endless')).rulesVersion,31);
});

test('Severa: abates de 8 comuns, 4 chefes e invocados da Colônia sempre rendem 1 Antígeno',()=>{
  const {D}=engine();
  for(const stage of [5,10,16,22]){
    const p=rich(D,stage,'hard'),g=new D.Battle(p);
    g.random=()=>.99;
    for(const type of [...D.DATA133.types,D.DATA133.stages[stage-1][2]]){
      const e=D.createEnemy(type,stage,350,g.nextId++,'hard',false,33);
      e.scheduleIndex=g.spawned++;
      g.enemies.push(e);
      kill(g,e,D.Damage.BARRIER);kill(g,e);
    }
    a.equal(g.fragmentEarned,'9');a.equal(p.kills,9);
    if(stage===22){
      const boss=D.createEnemy('dragon',22,350,999,'hard',false,33);
      g.updateSummons(boss,12);
      for(const e of g.enemies.filter(e=>e.summoned)){kill(g,e);kill(g,e);}
      a.equal(g.summonKills,2);a.equal(g.fragmentEarned,'11');a.equal(g.earned,'45');
    }
  }
  const p=rich(D),g=new D.Battle(p);step(g,2);
  g.random=()=>.10;kill(g,g.enemies[0]);a.equal(g.fragmentEarned,'0');
  g.random=()=>.099;kill(g,g.enemies[1]);a.equal(g.fragmentEarned,'1');
});

test('Biofilme: fragmentação persistente, 15 imp independentes, sem vitória prematura, ambos os modos',()=>{
  for(const mode of ['normal','hard']){
    const {D}=engine();
    let p=rich(D,5,mode),g=new D.Battle(p);forceAgenda(D,g);
    g.random=()=>.99;
    const boss=g.enemies.find(D.isBossEnemy);
    boss.x=205;boss.y=132;
    for(const e of g.enemies.filter(e=>e!==boss))kill(g,e);
    kill(g,boss);kill(g,boss);
    a.equal(g.summonedTotal,0);a.ok(g.biofilmSplit);
    a.equal(g.finish(true),false);
    D.Save.validate(p);
    p=D.Save.load();a.equal(D.Save.rejected,null);
    g=new D.Battle(p,()=>{},p.battle);g.random=()=>.99;
    step(g,D.BIOFILM_DELAY);
    const bacilli=g.enemies.filter(e=>e.summoned);
    a.equal(bacilli.length,15);a.equal(g.summonedTotal,15);
    a.equal(g.finish(true),false);
    const {wallX,field,width}=D.CONFIG;
    for(const e of bacilli){
      a.equal(e.type,'imp');a.equal(e.hp,mode==='hard'?175:35);
      a.ok(e.x-e.radius>=wallX-1e-7&&e.x+e.radius<=width+1e-7);
      a.ok(e.y-e.radius>=field.top&&e.y+e.radius<=field.bottom);
    }
    a.equal(new Set(bacilli.map(e=>e.id)).size,15);
    for(const e of bacilli)for(const other of bacilli)if(e!==other)a.ok(Math.hypot(e.x-other.x,e.y-other.y)>=2*e.radius);
    g.pause();D.Save.validate(p);
    p=D.Save.load();a.equal(D.Save.rejected,null);g=new D.Battle(p,()=>{},p.battle);
    const before=BigInt(g.fragmentEarned),gold=g.earned;
    p.history.recovery={losses:0,expiresAt:Date.now()+180000};
    for(const [i,e] of g.enemies.filter(e=>e.summoned).entries()){
      g.random=()=>i===0?0:.99;
      kill(g,e);kill(g,e);
    }
    a.equal(g.earned,gold);a.equal(BigInt(g.fragmentEarned)-before,mode==='hard'?15n:1n);
    a.equal(g.summonKills,15);a.equal(g.summonedTotal,15);
    a.equal(g.finish(true),true);
    a.deepEqual(plain(p.rewardedBosses),mode==='normal'?[5]:[]);
    a.equal(gold,mode==='normal'?'620':'605');
  }
});

test('Recuperação: vitória zera, abandono ignora, terceira derrota ativa e janela não renova',()=>{
  const e=engine(),{D}=e,wallClock=clock(e);
  const p=rich(D);
  const lose=()=>{const g=new D.Battle(p);a.equal(g.finish(false),true);a.equal(g.finish(false),false);};
  lose();a.equal(p.history.recovery.losses,1);
  lose();a.equal(p.history.recovery.losses,2);
  new D.Battle(p).abandon();a.equal(p.history.recovery.losses,2);
  const win=new D.Battle(p);forceAgenda(D,win);
  for(const e of win.enemies)kill(win,e);
  a.equal(win.finish(true),true);a.equal(p.history.recovery.losses,0);
  lose();lose();
  const third=new D.Battle(p);step(third,2);kill(third,third.enemies[0]);
  a.equal(third.earned,'1');third.hurtWall(1e6);a.equal(third.earned,'1');
  const expiresAt=wallClock.now()+180000;
  a.deepEqual(plain(p.history.recovery),{losses:0,expiresAt});
  lose();lose();lose();a.deepEqual(plain(p.history.recovery),{losses:0,expiresAt});
  wallClock.advance(180000);a.equal(D.Recovery133.remaining(p),0);
  lose();lose();a.equal(p.history.recovery.losses,2);lose();
  a.equal(p.history.recovery.expiresAt,wallClock.now()+180000);
});

test('Persistência absoluta e fronteira no mesmo combate, com Severa ×5, prêmios únicos e outros recursos',()=>{
  const first=engine(),time=clock(first),{D}=first;
  let p=rich(D,1,'hard');
  for(let i=0;i<3;i++)new D.Battle(p).finish(false);
  const expiry=p.history.recovery.expiresAt;
  time.advance(61000);
  const reloaded=engine({initial:{[D.Save.key]:first.memory.get(D.Save.key)}});
  const secondClock=clock(reloaded);secondClock.advance(61000);
  const G=reloaded.D;p=G.Save.load();
  a.equal(G.Save.rejected,null);a.equal(p.history.recovery.expiresAt,expiry);a.equal(G.Recovery133.remaining(p),119000);
  G.Economy.credit(p,7);a.equal(p.gold,'7');
  let g=new G.Battle(p);forceAgenda(G,g);
  g.random=()=>.99;kill(g,g.enemies[0]);a.equal(g.earned,'10');
  g.pause();G.Save.validate(p);
  p=G.Save.load();g=new G.Battle(p,()=>{},p.battle);g.random=()=>.99;
  secondClock.advance(119000);
  a.equal(G.Recovery133.remaining(p),0);
  for(const e of g.enemies.filter(e=>!e.dead))kill(g,e);
  a.equal(g.earned,'115');a.equal(g.recoveryEarned,'5');a.equal(g.fragmentEarned,'22');
  a.equal(g.finish(true),true);a.equal(p.red.earned,1);a.equal(p.yellow.earned,66);
  a.equal(p.gold,'122');G.Save.validate(p);

  p=rich(G,10);p.history.recovery={losses:0,expiresAt:secondClock.now()+180000};
  g=new G.Battle(p);forceAgenda(G,g);
  kill(g,g.enemies.find(G.isBossEnemy));a.equal(g.earned,'2000');a.equal(g.bossReward,'1000');
  g.pause();G.Save.validate(p);p=G.Save.load();
  a.deepEqual(plain(p.rewardedBosses),[10]);g=new G.Battle(p,()=>{},p.battle);g.abandon();
  g=new G.Battle(p);forceAgenda(G,g);kill(g,g.enemies.find(G.isBossEnemy));
  a.equal(g.earned,'2');a.equal(g.bossReward,'0');
});

test('Potência da Febre recalcula compras antigas e mantém progressão, custos e demais efeitos',()=>{
  const {D}=engine(),old=require('./engine131.cjs')().D,p=rich(old);
  const max=D.CONFIG.upgrades.feverPower.max;
  for(const [level,common,boss] of [[0,10,3],[1,12,3.6],[5,20,6],[6,21,6.3],[max,15+max,4.5+.3*max]]){
    while(p.levels.feverPower<level)a.ok(old.buyUpgrade(p,'feverPower'));
    const q=D.Save.validate(p),s=D.spellStats(q,'lightning');
    near(s.commonPercent*100,common);near(s.bossPercent*100,boss);
    a.deepEqual(plain(q.investments.feverPower),plain(p.investments.feverPower));
    a.equal(s.knockback,old.spellStats(p,'lightning').knockback);
  }
});

test('Saves em combate V1.32 restauram agenda, saldos, estrelas, upgrades e estado; próximos combates usam V1.33',()=>{
  const previous=require('./engine131.cjs')(),O=previous.D,p=rich(O,5,'hard');
  O.Economy.credit(p,1000);O.FragmentEconomy.credit(p,222);
  O.buyUpgrade(p,'strength');O.buyUpgrade(p,'feverPower');
  const g=new O.Battle(p);step(g,2);kill(g,g.enemies[0]);g.pause();
  const {D}=engine({initial:{[O.Save.key]:previous.memory.get(O.Save.key)}});
  const q=D.Save.load();a.equal(D.Save.rejected,null);a.deepEqual(plain(q),plain(p));
  const restored=new D.Battle(q,()=>{},q.battle);
  a.deepEqual(plain(restored.snapshot()),plain(g.snapshot()));
  restored.abandon();const fresh=new D.Battle(q);a.equal(fresh.rulesVersion,33);a.equal(fresh.waveVersion,7);
});

test('Resgates isolam os três saldos e preservam bloqueio por batalha ativa',()=>{
  const {D}=engine(),p=rich(D);
  p.hardWins[0]=true;p.red={earned:1,available:1,invested:0};
  D.Economy.credit(p,1000);a.ok(D.buyUpgrade(p,'strength'));a.ok(D.buyUpgrade(p,'feverPower'));a.ok(D.buyRed(p,'thermoHeal'));
  const g=new D.Battle(p);g.pause();
  for(const refund of [D.refundNutrients,D.refundImmunities,D.refundRed])a.equal(refund(p),false);
  g.abandon();a.ok(D.refundImmunities(p));
  a.equal(p.yellow.available,66);a.equal(p.red.invested,1);a.equal(p.levels.strength,1);
  a.ok(D.refundRed(p));a.equal(p.red.available,1);a.equal(p.levels.strength,1);
  a.ok(D.refundNutrients(p));a.equal(p.gold,'1000');D.Save.validate(p);
});
