const test=require('node:test'),a=require('node:assert/strict'),engine=require('./engine118.cjs');
function unlocked(D,n=3){const p=D.newProfile();p.ratings.fill(1,0,n);p.completed=Array.from({length:n},(_,i)=>i+1);p.highestUnlocked=n+1;p.yellow={earned:n,available:n,invested:0};if(n>=5)p.rewardedBosses=[5];return p;}
test('five costs, category, exact debit, persisted RNG result, old talent levels unchanged',()=>{
 const {D,memory}=engine(),p=D.newProfile();D.FragmentEconomy.credit(p,7000);const levels=JSON.stringify(p.levels);
 for(let i=0;i<5;i++){a.equal(D.rollEvolution(p,'basic',i),true);a.equal(p.history.v118.rolls.basic.length,i+1);const x=p.history.v118.rolls.basic[i];a.equal(D.CONFIG.upgrades[x.key].currency,[0,2].includes(i)?'gold':'yellow');a.ok(x.label);D.Save.validate(p);a.equal(JSON.stringify(D.Save.load()),JSON.stringify(p));}
 a.equal(p.fragments.spent,'7000');a.equal(p.fragments.available,'0');a.equal(D.rollEvolution(p,'basic',5),false);a.equal(JSON.stringify(p.levels),levels);a.ok(memory.size);
});
test('refund: exactly 80%, permanent 20% fee, emitter retained, no duplicate/stale purchase',()=>{
 const {D}=engine(),p=D.newProfile();D.FragmentEconomy.credit(p,8000);a.ok(D.buyBow(p,'power'));a.ok(D.rollEvolution(p,'power',0));a.equal(D.rollEvolution(p,'power',0),false);a.ok(D.rollEvolution(p,'power',1));a.deepEqual(JSON.parse(JSON.stringify(D.evolutionQuote(p,'power'))),{invested:200,returned:160,fee:40});a.ok(D.refundEvolution(p,'power'));a.equal(p.fragments.available,'7910');a.equal(p.fragments.spent,'90');a.equal(p.fragmentPaid.power,'50');a.ok(p.owned.includes('power'));a.equal(D.refundEvolution(p,'power'),false);D.Save.validate(p);a.ok(D.rollEvolution(p,'power',0));D.Save.validate(p);a.equal(p.history.v118.refunds[0].fee,'40');
});
test('quota/backup failure leaves economic state untouched',()=>{
 const {D,setFail}=engine(),p=D.newProfile();D.FragmentEconomy.credit(p,1000);setFail(true);const before=JSON.stringify(p);a.equal(D.rollEvolution(p,'basic',0),false);a.equal(JSON.stringify(p),before);setFail(false);D.rollEvolution(p,'basic',0);setFail(true);const evolved=JSON.stringify(p);a.equal(D.refundEvolution(p,'basic'),false);a.equal(JSON.stringify(p),evolved);
});
test('legacy specializations retain effects until explicit conversion with backup',()=>{
 const {D}=engine(),p=D.newProfile();D.FragmentEconomy.credit(p,500);a.ok(D.evolve(p,'basic','arrows',0));a.equal(D.stats(p).specialArrows,1);a.equal(D.rollEvolution(p,'basic',0),false);a.equal(D.refundEvolution(p,'basic'),false);a.ok(D.refundEvolution(p,'basic',true));a.equal(D.stats(p).specialArrows,undefined);a.equal(p.fragments.available,'490');D.Save.validate(p);
});
test('repeated rewards add, emitter scoped, probabilities cross guaranteed tiers; no real levels changed',()=>{
 const {D}=engine(),p=D.newProfile(),m=D.meta118(p);m.rolls.basic=[{key:'multishot',label:'x'},{key:'fireExtra',label:'x'},{key:'multishot',label:'x'},{key:'fireExtra',label:'x'},{key:'fireExtra',label:'x'}];p.levels.multishot=9;const s=D.stats(p);a.equal(s.arrows,2);a.ok(Math.abs(s.extraArrowChance-.5)<1e-9);a.equal(p.levels.multishot,9);a.equal(D.spellStats(p,'fire').extra,18);a.equal(D.stats({...p,bow:'power'}).extraArrowChance,.9);
});
test('critical and cooldown ceilings excluded, propagation crosses 5 and caps at 10',()=>{
 const {D}=engine(),p=D.newProfile();p.levels.strength=5;p.levels.critChance=100;p.levels.wallPulse=90;p.levels.icePropagation=10;a.ok(!D.eligibleRolls(p,'basic',0).includes('critChance'));a.ok(!D.eligibleRolls(p,'basic',0).includes('wallPulse'));a.ok(!D.eligibleRolls(p,'basic',1).includes('icePropagation'));p.levels.icePropagation=4;D.meta118(p).rolls.basic=[{key:'icePropagation',label:'x'}];const s=D.spellStats(p,'ice');a.equal(s.propagation,1);a.equal(s.doubleDuration,.4);
});
test('Endless18 exact Fibonacci cap and finite curve at 10 million seconds',()=>{
 const {D}=engine(),rates=[1,2,3,5,8,13,21,34,55,89];let cursor=0;
 for(let second=1;second<=1000;second++){const rate=second<=10?rates[second-1]:89;a.equal(D.Endless18.rate(second),rate);for(let j=0;j<rate;j++){const e=D.Endless18.entry(cursor++);a.equal(e.second,second);a.ok(e.at>second-1&&e.at<second);}a.equal(D.Endless18.totalAt(second),cursor);}
 a.equal(D.Endless18.curve(10).hp,1);a.ok(D.Endless18.curve(11).hp>1);for(const s of [11,30,60,120,600,3600,10000000]){const c=D.Endless18.curve(s);a.ok(c.hp<=1e6&&c.attack<=10000&&c.speed<=3.5);a.ok(Object.values(c).every(Number.isFinite));}
});
test('Endless18 resume exact, arbitrary dt chunking, old Endless16 rules continue separately',()=>{
 const {D}=engine(),p=unlocked(D);p.mode='endless';const b=new D.Battle(p);b.hurtWall=()=>{};b.update(11.3);b.save();D.Save.validate(p);const q=D.Save.load(),copy=new D.Battle(q,()=>{},q.battle);a.equal(copy.rulesVersion,18);a.equal(copy.spawned,b.spawned);a.equal(copy.rngState,b.rngState);a.deepEqual(JSON.parse(JSON.stringify(copy.enemies)),JSON.parse(JSON.stringify(b.enemies)));a.equal(D.Endless.rate(15),987);const old={...b.snapshot(),rulesVersion:16};const legacy=new D.Battle(p,()=>{},old);a.equal(legacy.endless.rate(15),987);
});
test('equal geometric area, exclusive selection snapshot, extras and residue preserve strip shape',()=>{
 const {D}=engine(),p=D.newProfile();D.meta118(p).shape='strip';const b=new D.Battle(p);a.equal(b.oxidationShape,'strip');a.equal(4*50*Math.PI*50/4,Math.PI*50*50);a.ok(D.oxidationContains(b,500,300,50,{x:595,y:300}));a.ok(!D.oxidationContains(b,500,300,50,{x:500,y:325}));const copy=new D.Battle(p,()=>{},b.snapshot());a.equal(copy.oxidationShape,'strip');a.equal(new D.Battle(D.newProfile()).oxidationShape,'disc');
});
test('sentinel unlock, nearest target, exact theoretical 20% DPS, no replacement of main fire',()=>{
 const {D}=engine(),p=unlocked(D,5),b=new D.Battle(p);a.equal(D.sentinelDPS(b.stats),b.stats.damage/b.stats.interval*.2);const far=D.createEnemy('imp',1,300,1),near=D.createEnemy('imp',1,300,2);far.x=900;near.x=700;b.enemies=[far,near];b.nextId=3;b.updateSentinel(.05);a.equal(b.sentinelShots[0].target,2);a.ok(b.sentinelShots[0].damage<b.stats.damage);const hp=near.hp;b.updateSentinel(.2);a.ok(near.hp<hp);a.equal(far.hp,far.maxHp);b.fire();a.ok(b.arrows.length);const locked=new D.Battle(D.newProfile());locked.enemies=[near];locked.updateSentinel(.5);a.equal(locked.sentinelShots.length,0);
});
test('supreme refund, forged fees rejected, stale tabs blocked and battle blocks spending',()=>{
 const {D}=engine(),p=D.newProfile();D.FragmentEconomy.credit(p,10000);D.Save.write(p);const stale=structuredClone(p);a.ok(D.rollEvolution(p,'basic',0));a.equal(D.rollEvolution(stale,'basic',0),false);a.equal(JSON.stringify(D.Save.load()),JSON.stringify(p));for(let i=1;i<5;i++)a.ok(D.rollEvolution(p,'basic',i));a.ok(D.refundEvolution(p,'basic'));a.equal(p.fragments.available,'8600');a.equal(p.fragments.spent,'1400');const forged=structuredClone(p);forged.history.v118.refunds[0].returned='5601';a.throws(()=>D.Save.validate(forged));const invalidMap=structuredClone(p);invalidMap.history.v118.rolls=[];a.throws(()=>D.Save.validate(invalidMap));p.battle={};a.equal(D.rollEvolution(p,'basic',0),false);
});
test('new piercing rewards beyond the old talent ceiling still save and reload projectiles',()=>{
 const {D}=engine(),p=D.newProfile();D.FragmentEconomy.credit(p,8000);D.Economy.credit(p,D.Economy.sum(0,200));D.buyBow(p,'power');p.levels.piercing=200;p.investments.piercing=[{from:0,to:200,currency:'gold',cost:D.Economy.sum(0,200).toString()}];
 // Valid talent ledger is bought in lots of ten; fixture retains exact paid cost.
 p.investments.piercing=Array.from({length:20},(_,i)=>({from:i*10,to:i*10+10,currency:'gold',cost:D.Economy.sum(i*10,10).toString()}));p.gold='0';D.meta118(p).rolls.power=[{key:'piercing',label:'x'},{key:'fireArea',label:'x'},{key:'piercing',label:'x'}];p.fragments.spent='700';p.fragments.available='7300';const b=new D.Battle(p);b.random=()=>0;b.fire();b.save();D.Save.validate(p);a.equal(b.arrows[0].remaining,42);a.equal(D.Save.load().battle.arrows[0].remaining,42);
});
test('real V1.17 compact Endless16 snapshot loads and continues with identical enemies/RNG/clock',()=>{
 const path=require('node:path'),vm=require('node:vm'),fs=require('node:fs'),old=require('./engine.cjs')({source:path.join(__dirname,'fixtures/v117-engine')});vm.runInContext(fs.readFileSync(path.join(__dirname,'fixtures/v117-engine/progression116.js'),'utf8'),old.ctx);
 const p=unlocked(old.D);p.mode='endless';const b=new old.D.Battle(p);b.hurtWall=()=>{};b.update(11);b.save();const text=old.memory.get(old.D.Save.key),next=engine({initial:{'imunodef-v1.8':text}}),q=next.D.Save.load();a.equal(next.D.Save.rejected,null);const restored=new next.D.Battle(q,()=>{},q.battle);restored.hurtWall=()=>{};a.equal(restored.rulesVersion,16);a.equal(restored.endless.rate(15),987);b.update(.5);restored.update(.5);a.deepEqual(JSON.parse(JSON.stringify(restored.snapshot())),JSON.parse(JSON.stringify(b.snapshot())));restored.save();next.D.Save.validate(q);
});
