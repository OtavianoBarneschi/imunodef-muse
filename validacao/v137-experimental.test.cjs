const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../jogo/src');
const load=initial=>{
  const e=require('./engine133.cjs')({initial});
  for(const name of ['rules134','rules135','balance137-data','rules137'])
    vm.runInContext(fs.readFileSync(path.join(root,name+'.js'),'utf8'),e.ctx,{filename:name});
  return e;
};
test('A, B e C geram as 22 ondas com contagens e última entrada configuradas',()=>{
  const {D}=load();
  for(const preset of ['A','B','C']){
    D.Balance137.current=D.Balance137.preset(preset);
    for(let stage=1;stage<=22;stage++){
      const row=D.Balance137.current.stages[stage-1],wave=D.makeWave(stage),common=wave.filter(e=>!D.isBossEnemy(e));
      assert.equal(common.length,row.count);
      assert.equal(wave.length,row.count+Number(D.isBoss(stage)));
      assert.ok(Math.abs(wave.at(-1).at-row.lastAt)<1e-7,`${preset} fase ${stage}`);
      assert.deepEqual(common.reduce((all,e)=>(all[e.type]=(all[e.type]||0)+1,all),{}),
        Object.fromEntries(D.DATA133.types.map((type,i)=>[type,common.filter(e=>e.type===type).length]).filter(([,n])=>n)));
    }
  }
  assert.equal(D.Balance137.presets.A[2].count,65);
  assert.equal(D.Balance137.presets.B[2].count,55);
  assert.equal(D.Balance137.presets.C[8].count,250);
  D.Balance137.current=D.Balance137.preset('A');
  for(let stage=1;stage<=22;stage++)
    assert.deepEqual(JSON.parse(JSON.stringify(D.makeWave(stage))),JSON.parse(JSON.stringify(D.makeWave(stage,undefined,7))));
});
test('painel edita o combate novo, preserva a agenda V1.36 e isola atributos de chefe',()=>{
  const {D}=load();
  const config=D.Balance137.preset('C');
  config.preset='custom';config.stages[4].count=37;config.stages[4].lastAt=80;config.stages[4].nutrients=7;
  config.stages[9].bossHp=4300;config.stages[9].bossAtk=19;
  D.Balance137.current=D.Balance137.validate(config);
  const wave=D.makeWave(5),legacy=D.makeWave(5,undefined,7);
  assert.equal(wave.length,38);assert.equal(wave.at(-1).at,80);
  assert.equal(legacy.length,121);
  assert.equal(D.createEnemy('imp',5,300,1,'normal',false,36).gold,7);
  assert.equal(D.createEnemy('imp',5,300,1,'hard',false,36).gold,35);
  assert.equal(D.createEnemy('imp',5,300,1,'normal',true,36).gold,0);
  assert.equal(D.createEnemy('boss',10,300,1,'normal',false,36).damage,19);
  assert.equal(D.createEnemy('boss',10,300,1,'normal',false,36).maxHp,4300);
  assert.equal(D.createEnemy('boss',5,300,1,'normal',false,36).damage,30);
  assert.equal(D.createEnemy('boss',10,300,1,'normal',false,35).damage,30);
});
test('JSON inválido é recusado; save experimental retoma batalha e preserva original',()=>{
  const e=load(),D=e.D,p=D.newProfile();
  assert.throws(()=>D.Balance137.validate({schema:1,preset:'custom',stages:[]}));
  const bad=D.Balance137.preset('C');bad.stages[9].bossAtk=0;
  assert.throws(()=>D.Balance137.validate(bad));
  p.stage=1;const g=new D.Battle(p);g.update(.05);g.pause();
  assert.equal(g.rulesVersion,36);assert.equal(g.waveVersion,8);
  D.Save.validate(p);assert.ok(D.Save.write(p));
  const restored=D.Save.load();assert.equal(restored.battle.waveVersion,8);
  assert.equal(new D.Battle(restored,()=>{},restored.battle).schedule.length,D.Balance137.current.stages[0].count);
  const source=e.memory.get(D.Save.key);e.memory.delete(D.Save.key);e.memory.set('imunodef-v1.8',source);
  const copied=D.Save.load();assert.deepEqual(copied.battle,restored.battle);
  assert.equal(e.memory.get('imunodef-v1.8'),source);
  assert.equal(e.memory.get(D.Save.key),source);
});
test('recompensa configurada conserva Nutrientes e prêmio único do chefe',()=>{
  const {D}=load(),p=D.newProfile();
  p.stage=5;p.highestUnlocked=5;p.ratings[0]=1;p.ratings[1]=1;p.ratings[2]=1;p.ratings[3]=1;
  p.completed=[1,2,3,4];p.yellow={earned:4,available:4,invested:0};
  const g=new D.Battle(p);g.save=()=>true;
  const entry=g.schedule.find(e=>e.type==='imp');
  const enemy=D.createEnemy(entry.type,5,entry.y,1,'normal',false,36);enemy.scheduleIndex=g.schedule.indexOf(entry);g.enemies.push(enemy);g.spawned=enemy.scheduleIndex+1;g.nextId=2;
  g.hurtEnemy(enemy,enemy.hp+1);
  assert.equal(p.gold,'2');assert.equal(g.earned,'2');
  const bossEntry=g.schedule.find(e=>D.isBossEnemy(e));const boss=D.createEnemy(bossEntry.type,5,bossEntry.y,2,'normal',false,36);
  boss.scheduleIndex=g.schedule.indexOf(bossEntry);g.enemies.push(boss);g.spawned=boss.scheduleIndex+1;g.nextId=3;
  g.hurtEnemy(boss,boss.hp+1);
  assert.equal(g.bossReward,'500');assert.equal(p.gold,'502');
  assert.equal(p.rewardedBosses.includes(5),true);
});
test('checkpoint com Nutrientes personalizados restaura saldo e mortes sem duplicação',()=>{
  const {D}=load(),settings=D.Balance137.preset('C');
  settings.preset='custom';settings.stages[0].nutrients=4;D.Balance137.current=settings;
  const p=D.newProfile(),g=new D.Battle(p);
  for(let i=0;i<60&&!g.enemies.length;i++)g.update(.05);
  const enemy=g.enemies[0];assert.ok(enemy);
  g.hurtEnemy(enemy,enemy.hp+1);assert.equal(p.gold,'4');
  g.pause();D.Save.validate(p);assert.ok(D.Save.write(p));
  const restored=D.Save.load();assert.equal(restored.gold,'4');
  const resumed=new D.Battle(restored,()=>{},restored.battle);
  assert.equal(resumed.kills,1);assert.equal(resumed.earned,'4');
});
test('batalha V1.36 ativa é copiada e retomada com suas regras originais',()=>{
  const e=require('./engine133.cjs')();
  for(const name of ['rules134','rules135'])vm.runInContext(fs.readFileSync(path.join(root,name+'.js'),'utf8'),e.ctx);
  const p=e.D.newProfile(),g=new e.D.Battle(p);g.update(.05);g.pause();
  assert.equal(p.battle.rulesVersion,35);assert.equal(p.battle.waveVersion,7);
  const source=JSON.stringify(e.D.SaveCodec.pack(p));e.memory.delete(e.D.Save.key);e.memory.set('imunodef-v1.8',source);
  for(const name of ['balance137-data','rules137'])vm.runInContext(fs.readFileSync(path.join(root,name+'.js'),'utf8'),e.ctx);
  const copied=e.D.Save.load();assert.equal(copied.battle.rulesVersion,35);
  assert.equal(copied.battle.waveVersion,7);
  assert.equal(new e.D.Battle(copied,()=>{},copied.battle).schedule.length,22);
  assert.equal(e.memory.get('imunodef-v1.8'),source);
});
