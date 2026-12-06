const test=require('node:test'),a=require('node:assert/strict'),engine=require('./engine.cjs'),path=require('node:path');
test('Fibonacci exato: geração distribuída e bônus por geração, sem acumular',()=>{
 const {D}=engine(),rates=[1,2,3,5,8,13,21,34,55,89,144,233,377,610,987];
 let cursor=0;
 for(let second=1;second<=30;second++){
  const count=second<=15?rates[second-1]:987;a.equal(D.Endless.rate(second),count);
  for(let j=0;j<count;j++){const e=D.Endless.entry(cursor++);a.equal(e.second,second);a.ok(e.at>second-1&&e.at<second);}
  a.equal(D.Endless.totalAt(second),cursor);
 }
 const bonuses=[1,2,3,5,8,13,21,34,55,89,144,233,377,610,987];
 for(let i=0;i<bonuses.length;i++)a.equal(D.Endless.multiplier(16+i),1+bonuses[i]/100);
 for(const type of Object.keys(D.CONFIG.enemies)){
  const e=D.createEnemy(type,3,300,1,'endless'),old=D.Endless.scale(structuredClone(e),15),scaled=D.Endless.scale(structuredClone(e),19);
  a.equal(old.speed,e.speed*2);a.equal(old.hp,e.hp);a.equal(scaled.hp,e.hp*1.05);a.equal(scaled.damage,e.damage*1.05);a.equal(scaled.speed,e.speed*2*1.05);
 }
});
test('Tabela real: compra somente com Fragmentos, sem alterar Nutrientes; saldo e falha de gravação',()=>{
 const {D,setFail}=engine(),p=D.newProfile();D.Economy.credit(p,100000);
 a.deepEqual(Array.from(D.CONFIG.bows,b=>b.fragmentCost),[0,50,75,100,125]);
 a.equal(D.buyBow(p,'power'),false);a.equal(p.gold,'100000');
 D.FragmentEconomy.credit(p,350);
 for(const b of D.CONFIG.bows){a.equal(D.buyBow(p,b.id),true);a.equal(D.buyBow(p,b.id),true);}
 a.equal(p.fragments.spent,'350');a.equal(p.fragments.available,'0');a.equal(p.gold,'100000');D.Save.validate(p);
 const q=D.newProfile();D.FragmentEconomy.credit(q,50);const before=JSON.stringify(q);setFail(true);a.equal(D.buyBow(q,'power'),false);a.equal(JSON.stringify(q),before);
});
test('100.000 mortes reais: amostra ~10%, no máximo um drop por morte, eventos duplicados ignorados',()=>{
 const {D}=engine(),p=D.newProfile(),b=new D.Battle(p);b.effect=()=>{};b.text=()=>{};b.emit=()=>{};
 const total=100000;for(let i=0;i<total;i++){const e=D.createEnemy('imp',1,300,i+1);e.scheduleIndex=i;b.hurtEnemy(e,1e6,0,false,false,true);const count=p.fragments.earned;b.hurtEnemy(e,1e6);a.equal(p.fragments.earned,count);}
 const count=Number(p.fragments.earned);a.ok(count>9700&&count<10300,`${count}/${total}`);a.equal(p.gold,String(total));a.equal(p.kills,total);console.log(JSON.stringify({sample:total,drops:count,percentage:count/total*100}));
});
test('Save V1.15: pagamentos e saldos intactos; migração idempotente com backup; sem espaço preserva bytes',()=>{
 const original=engine({source:path.join(__dirname,'fixtures/v115-engine')}),p=original.D.newProfile();original.D.Economy.credit(p,5000);original.D.buyBow(p,'thermal');
 const text=JSON.stringify(p),{D,memory}=engine({initial:{'imunodef-v1.8':text}}),q=D.Save.load();
 a.equal(q.release,'1.16');a.equal(q.gold,p.gold);a.equal(q.equipmentPaid.thermal,'1250');a.equal(q.fragmentPaid.thermal,'0');a.deepEqual(q.owned,p.owned);a.equal(q.fragments.available,'0');
 a.equal(JSON.stringify(D.Save.validate(q)),JSON.stringify(q));a.ok([...memory.keys()].some(k=>k.includes('before-v1.16')));
 const failure=engine({initial:{'imunodef-v1.8':text},fail:true});failure.D.Save.load();a.equal(failure.memory.get('imunodef-v1.8'),text);a.equal(failure.D.Save.rejected,text);
});
test('Snapshot campanha: RNG, Fragmentos, mortes e economia restaurados juntos, sem reroll',()=>{
 const {D,memory}=engine(),p=D.newProfile(),b=new D.Battle(p);b.time=b.schedule.at(-1).at;b.spawned=b.schedule.length;b.enemies=b.schedule.map((entry,i)=>{const e=D.createEnemy(entry.type,1,entry.y,b.nextId++);e.scheduleIndex=i;return e;});b.save();
 const restored=D.Save.load(),copy=new D.Battle(restored,()=>{},restored.battle);
 for(const g of [b,copy])for(const e of g.enemies)g.hurtEnemy(e,1e6);
 a.ok(Number(p.fragments.earned)>0);a.equal(p.fragments.earned,restored.fragments.earned);a.equal(b.rngState,copy.rngState);a.equal(p.gold,restored.gold);
 b.save();const again=D.Save.load(),g=new D.Battle(again,()=>{},again.battle);for(const e of g.enemies)g.hurtEnemy(e,1e6);a.equal(again.fragments.earned,p.fragments.earned);D.Save.validate(again);
});
test('Normal e Hard: atributos, agendas e talentos permanecem iguais à V1.15',()=>{
 const current=engine().D,old=engine({source:path.join(__dirname,'fixtures/v115-engine')}).D;
 for(const mode of ['normal','hard'])for(let stage=1;stage<=22;stage++){
  a.equal(JSON.stringify(current.makeWave(stage)),JSON.stringify(old.makeWave(stage)));
  for(const type of Object.keys(current.CONFIG.enemies))a.equal(JSON.stringify(current.createEnemy(type,stage,300,1,mode,false,16)),JSON.stringify(old.createEnemy(type,stage,300,1,mode,false,14)));
 }
 const stats=current.stats(current.newProfile(),false,16);delete stats.bow.fragmentCost;
 a.equal(JSON.stringify(stats),JSON.stringify(old.stats(old.newProfile(),false,14)));
});
