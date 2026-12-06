const test=require('node:test'),a=require('node:assert/strict'),engine=require('./engine.cjs');
function unlock(D,p){p.ratings[0]=p.ratings[1]=p.ratings[2]=1;p.completed=[1,2,3];p.highestUnlocked=4;p.yellow={earned:3,available:3,invested:0};}
test('Cinco escolhas distintas, custos sequenciais, sem sexta evolução/repetição e sem reembolso',()=>{
 const {D}=engine(),p=D.newProfile();D.FragmentEconomy.credit(p,8000);const order=['arrows','piercing','rate','damage','fever'];
 let spent=0;for(let i=0;i<5;i++){a.equal(D.evolve(p,'basic',order[i],i),true);spent+=D.EVOLUTION_COSTS[i];a.equal(p.fragments.spent,String(spent));a.equal(D.evolve(p,'basic',order[i],i),false);a.equal(D.evolve(p,'basic',order[i],i+1),false);}
 a.equal(spent,7000);a.equal(D.evolve(p,'basic','fireArea',5),false);a.equal(D.refundAll(p),false);a.equal(p.fragments.spent,'7000');D.Save.validate(p);
 const bad=structuredClone(p);bad.specializations.basic[1]='arrows';a.throws(()=>D.Save.validate(bad));
});
test('Efeitos reais nos cinco Emissores: +1 depois de IgM/Perfurante, dano fixo, cadência e troca',()=>{
 const {D}=engine(),p=D.newProfile();D.FragmentEconomy.credit(p,50000);
 p.levels.multishot=20;p.levels.piercing=20;p.levels.strength=10;p.levels.agility=10;
 // Attribute-only fixture has levels without purchase ledger; transactions use a separate valid profile.
 for(const bow of D.CONFIG.bows){
  p.bow=bow.id;const before=D.stats(p),base=new D.Battle(p);base.random=()=>1;const oldPierce=base.resolvePiercing();
  p.specializations[bow.id]=['arrows','piercing','damage','rate','fever'];
  const after=D.stats(p),b=new D.Battle(p);b.random=()=>1;b.fire();
  a.equal(after.damage,before.damage+15);a.equal(after.interval,before.interval/1.15);a.equal(b.resolvePiercing(),oldPierce+1);a.equal(b.arrows.length,before.arrows*before.arrowFactor+1);
  a.equal(D.spellStats(p,'lightning').knockback,1+p.levels.feverRepulsion+10);a.equal(D.spellStats(p,'lightning').commonPercent,.10);
  p.specializations[bow.id]=[];
 }
 const q=D.newProfile();D.FragmentEconomy.credit(q,1000);D.evolve(q,'basic','damage',0);D.buyBow(q,'hurricane');a.equal(D.stats(q).damage,5);D.buyBow(q,'basic');a.equal(D.stats(q).damage,25);D.Save.validate(q);
});
test('Área geométrica +10%, Febre global +10 empurrão; cooldown/dano/duração intactos; resistências existentes',()=>{
 const {D}=engine(),p=D.newProfile();p.levels.fireArea=10;p.levels.iceArea=10;p.levels.feverRepulsion=5;
 const before=['fire','ice','lightning'].map(k=>D.spellStats(p,k));p.specializations.basic=['fireArea','iceArea','fever'];
 for(let i=0;i<2;i++){const after=D.spellStats(p,['fire','ice'][i]);a.ok(Math.abs(after.radius**2/before[i].radius**2-1.10)<1e-12);for(const k of Object.keys(after))if(k!=='radius')a.equal(after[k],before[i][k]);}
 const after=D.spellStats(p,'lightning');a.equal(after.knockback,before[2].knockback+10);a.equal(after.radius,undefined);a.equal(after.commonPercent,before[2].commonPercent);a.equal(after.cooldown,before[2].cooldown);
 const b=new D.Battle(p),enemy=D.createEnemy('imp',1,300,1);enemy.x=500;const anchor=D.createEnemy('anchor',1,400,2);anchor.x=500;b.enemies.push(enemy,anchor);b.cast('lightning');a.equal(enemy.x,516);a.equal(anchor.x,500);
});
test('Endless desbloqueia apenas após vitória na fase 3, persiste e não depende de tentativas',()=>{
 const {D}=engine(),p=D.newProfile();a.equal(D.endlessUnlocked(p),false);for(let i=0;i<3;i++)new D.Battle(p).abandon();a.equal(D.endlessUnlocked(p),false);
 for(let stage=1;stage<=3;stage++){const b=new D.Battle(p);b.spawned=b.schedule.length;b.kills=b.spawned;b.enemies=[];b.finish(true);a.equal(D.endlessUnlocked(p),stage===3);}
 a.equal(D.endlessUnlocked(D.Save.load()),true);p.mode='endless';const b=new D.Battle(p);a.equal(b.objectivesComplete(),false);a.equal(b.finish(true),false);b.hurtWall(1e6);a.equal(b.state,'defeat');a.deepEqual(Array.from(p.completed),[1,2,3]);a.equal(p.yellow.earned,9);D.Save.validate(p);
});
test('Endless: delta integral, sem buff retroativo, codec lossless, resume e perfil persistido',()=>{
 const {D}=engine(),p=D.newProfile();unlock(D,p);p.mode='endless';const b=new D.Battle(p);b.update(1);a.equal(b.spawned,1);const first=b.enemies[0],speed=first.speed;
 b.hurtWall=()=>{};b.update(19);a.equal(b.spawned,D.Endless.totalAt(20));a.equal(first.speed,speed);
 b.save();D.Save.validate(p);const packed=D.SaveCodec.pack(p);a.ok(JSON.stringify(packed).length<JSON.stringify(p).length*.4);
 const restored=D.Save.load();a.deepEqual(JSON.parse(JSON.stringify(restored)),JSON.parse(JSON.stringify(p)));D.Save.validate(restored);
 const next=new D.Battle(restored,()=>{},restored.battle);next.hurtWall=()=>{};for(let i=0;i<5;i++){b.update(.01);next.update(.01);}a.deepEqual(JSON.parse(JSON.stringify(b.snapshot())),JSON.parse(JSON.stringify(next.snapshot())));
 const forged=structuredClone(packed);forged.profile.battle.enemies.entities[0][0]=-1;a.throws(()=>D.Save.validate(forged));
});
test('Estrelas/talentos/equipamentos e evolução são transações bloqueadas em batalha; erros sem perda',()=>{
 const {D,setFail}=engine(),p=D.newProfile();D.FragmentEconomy.credit(p,10000);const before=JSON.stringify(p);setFail(true);a.equal(D.evolve(p,'basic','damage',0),false);a.equal(JSON.stringify(p),before);setFail(false);
 const b=new D.Battle(p);b.save();a.equal(D.evolve(p,'basic','damage',0),false);a.equal(D.buyBow(p,'thermal'),false);a.equal(p.fragments.available,'10000');
});
test('Perfuração máxima do Transporte + especialização salva os 41 alvos adicionais',()=>{
 const {D}=engine(),p=D.newProfile();D.Economy.credit(p,10n**80n);D.FragmentEconomy.credit(p,100);
 D.buyUpgrade(p,'strength',10);D.buyUpgrade(p,'multishot',10);for(let i=0;i<20;i++)a.equal(D.buyUpgrade(p,'piercing',10),true);
 D.buyBow(p,'power');D.evolve(p,'power','piercing',0);const b=new D.Battle(p);b.fire();a.equal(b.arrows[0].remaining,41);b.save();D.Save.validate(p);a.equal(D.Save.load().battle.arrows[0].remaining,41);
});
test('Todos os tipos, chefes e invocados recebem uma tentativa de Fragmento nos três modos; nutrientes originais',()=>{
 for(const mode of ['normal','hard','endless']){
  const {D}=engine(),p=D.newProfile();unlock(D,p);p.mode=mode;if(mode==='hard'){p.ratings[0]=3;p.yellow.earned=p.yellow.available=5;}
  const b=new D.Battle(p);b.random=()=>0;let count=0,gold=0;
  for(const type of Object.keys(D.CONFIG.enemies))for(const summoned of [false,true]){
   const e=D.createEnemy(type,1,300,++count,mode,summoned,16);if(summoned)e.summonIndex=count;else e.scheduleIndex=count;
   gold+=e.gold;b.hurtEnemy(e,1e8);b.hurtEnemy(e,1e8);a.equal(p.fragments.earned,String(count));
  }
  a.equal(p.gold,String(gold));
 }
});
test('Falha de armazenamento pausa Endless sem sobrescrever checkpoint; limites numéricos são detectados',()=>{
 const {D,setFail,memory}=engine(),p=D.newProfile();unlock(D,p);p.mode='endless';const events=[],b=new D.Battle(p,type=>events.push(type));a.equal(b.save(),true);const stored=memory.get(D.Save.key);setFail(true);a.equal(b.save(),false);a.equal(b.state,'paused');a.ok(events.includes('saveFailure'));a.equal(memory.get(D.Save.key),stored);D.Save.validate(p);
 let second=16;while(D.Endless.numericSafe(second))second++;a.ok(second>120);a.equal(D.Endless.numericSafe(second-1),true);a.equal(D.Endless.numericSafe(second),false);console.log(JSON.stringify({firstNonFiniteAttributeSecond:second}));
});
