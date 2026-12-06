const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../jogo/src');
const load=()=>{
  const engine=require('./engine133.cjs')();
  for(const name of ['rules134','rules135','balance137-data','rules137','rules138'])
    vm.runInContext(fs.readFileSync(path.join(root,name+'.js'),'utf8'),engine.ctx,{filename:name});
  return engine;
};
const times=[15,22,30,35,40,40,40,40,40,45,45,45,45,45,45,50,45,45,45,45,45,50];
test('22 últimas entradas comuns, composição e chefes preservados',()=>{
  const {D}=load(),original=D.Balance137.preset('C');
  for(let stage=1;stage<=22;stage++){
    const before=D.makeWave(stage,undefined,8),after=D.makeWave(stage);
    const oldCommon=before.filter(x=>!D.isBossEnemy(x)),common=after.filter(x=>!D.isBossEnemy(x));
    assert.equal(common.length,original.stages[stage-1].count,`fase ${stage}`);
    assert.equal(after.length,before.length,`fase ${stage}`);
    assert.ok(Math.abs(common.at(-1).at-times[stage-1])<1e-7,`fase ${stage}`);
    assert.deepEqual(common.map(x=>[x.type,x.y]),oldCommon.map(x=>[x.type,x.y]),`composição ${stage}`);
    const boss=after.find(D.isBossEnemy),oldBoss=before.find(D.isBossEnemy);
    assert.equal(boss?.at,oldBoss?.at,`chefe ${stage}`);
    assert.equal(D.Balance137.presets.C[stage-1].lastAt,original.stages[stage-1].lastAt,`preset ${stage}`);
  }
  D.Balance137.current=D.Balance137.preset('A');
  assert.equal(D.makeWave(22).filter(x=>!D.isBossEnemy(x)).at(-1).at,50);
  assert.equal(JSON.stringify(D.Balance137.current.stages),JSON.stringify(D.Balance137.presets.A));
});
test('atributos, economia e checkpoint V1.37 continuam compatíveis',()=>{
  const {D}=load(),profile=D.newProfile();
  for(const stage of [3,9,10,14,16,18,19,20,21,22]){
    for(const type of D.DATA133.types){
      const old=D.createEnemy(type,stage,300,1,'normal',false,36),now=D.createEnemy(type,stage,300,1,'normal',false,37);
      assert.deepEqual([now.maxHp,now.damage,now.speed,now.gold],[old.maxHp,old.damage,old.speed,old.gold]);
    }
  }
  for(const stage of [5,10,16,22]){
    const type=stage>=16?'dragon':'boss';
    const old=D.createEnemy(type,stage,300,1,'normal',false,36),now=D.createEnemy(type,stage,300,1,'normal',false,37);
    assert.deepEqual([now.maxHp,now.damage,now.speed,now.gold],[old.maxHp,old.damage,old.speed,old.gold]);
  }
  const battle=new D.Battle(profile);battle.update(.05);battle.pause();
  assert.deepEqual([battle.rulesVersion,battle.waveVersion],[37,9]);
  D.Save.validate(profile);assert.ok(D.Save.write(profile));
  const restored=D.Save.load();
  assert.equal(new D.Battle(restored,()=>{},restored.battle).schedule.length,22);
  const oldProfile=D.newProfile();
  const oldBattle=new D.Battle(oldProfile);oldBattle.pause();
  oldProfile.battle.rulesVersion=36;oldProfile.battle.waveVersion=8;
  D.Save.validate(oldProfile);
});
test('motor gera todas as entradas, inclusive após último comum',()=>{
  const {D}=load();
  for(const stage of [3,9,10,14,16,18,19,20,21,22]){
    const profile=D.newProfile();profile.stage=stage;
    const battle=new D.Battle(profile),last=battle.schedule.at(-1).at;
    battle.time=last-0.05;
    battle.hp=1e9;
    battle.update(0.05);
    assert.equal(battle.spawned,battle.schedule.length,`fase ${stage}`);
    assert.equal(battle.schedule.filter(e=>!D.isBossEnemy(e)).length,D.Balance138.stages[stage-1].count);
  }
});
