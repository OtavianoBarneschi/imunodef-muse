const test=require('node:test'),a=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const engine=require('./engine133.cjs');
const rulesFile=path.join(__dirname,'../jogo/src/rules134.js');
const loadNew=e=>{vm.runInContext(fs.readFileSync(rulesFile,'utf8'),e.ctx,{filename:rulesFile});return e.D;};
const profile=(D,mode)=>{
  const p=D.newProfile();
  p.stage=11;p.mode=mode;
  p.ratings.fill(3);p.completed=p.ratings.map((_,i)=>i+1);
  p.highestUnlocked=22;p.campaignCompleted=true;
  p.yellow={earned:66,available:66,invested:0};
  D.Economy.credit(p,100);D.FragmentEconomy.credit(p,7);
  D.buyUpgrade(p,'strength');
  return p;
};
const plain=x=>JSON.parse(JSON.stringify(x));
function spawnCyst(g){
  for(let i=0;i<800&&!g.enemies.some(e=>e.type==='cyst');i++)g.update(.05);
  const e=g.enemies.find(e=>e.type==='cyst');
  a.ok(e,'A agenda real da fase 11 deve gerar Cisto');
  return e;
}

test('Cisto usa dano e velocidade explícitos, aplica movimento e ataque de contato nos dois modos',()=>{
  const D=loadNew(engine());
  for(const [mode,damage,speed,hp] of [['normal',5,30,150],['hard',50,60,750]]){
    const p=profile(D,mode),g=new D.Battle(p);
    a.equal(g.rulesVersion,34);a.equal(g.waveVersion,7);
    const e=spawnCyst(g);
    a.deepEqual([e.damage,e.speed,e.hp],[damage,speed,hp]);
    const x=e.x;
    D.updateEnemies(g,.05);
    a.ok(Math.abs(x-e.x-speed*.05)<1e-8);
    e.x=D.CONFIG.wallX+e.radius*.65;e.attack=0;
    const before=g.hp;
    D.updateEnemies(g,.05);
    a.equal(before-g.hp,damage);
    a.equal(e.attack,1.6);
    a.equal(g.applyFreeze(e,2),false);
    g.hurtEnemy(e,hp,0,false,true);
    a.equal(e.hp,hp);
  }
});

test('Save V1.33 restaura os atributos antigos; tentativa V1.34 valida e recarrega os novos',()=>{
  for(const [mode,oldDamage,oldSpeed,newDamage,newSpeed] of [['normal',11,45,5,30],['hard',110,90,50,60]]){
    const prev=engine(),p=profile(prev.D,mode),g=new prev.D.Battle(p);
    const e=spawnCyst(g);
    a.deepEqual([e.damage,e.speed],[oldDamage,oldSpeed]);
    g.pause();prev.D.Save.validate(p);
    const D=loadNew(engine({initial:{[prev.D.Save.key]:prev.memory.get(prev.D.Save.key)}}));
    const q=D.Save.load();
    a.equal(D.Save.rejected,null);a.deepEqual(plain(q),plain(p));
    const restored=new D.Battle(q,()=>{},q.battle);
    a.equal(restored.rulesVersion,33);
    a.deepEqual(plain(restored.snapshot()),plain(g.snapshot()));
    a.deepEqual(plain(restored.schedule),plain(g.schedule));
    restored.abandon();
    const fresh=new D.Battle(q),cyst=spawnCyst(fresh);
    a.deepEqual([cyst.damage,cyst.speed],[newDamage,newSpeed]);
    fresh.pause();D.Save.validate(q);
    const reloaded=D.Save.load();
    a.equal(D.Save.rejected,null);
    a.deepEqual(plain(reloaded.battle),plain(fresh.snapshot()));
  }
});

test('Outros inimigos, chefes, agendas e ficha do Cisto no Endless preservados',()=>{
  const prev=engine().D,D=loadNew(engine());
  for(let stage=1;stage<=22;stage++){
    a.deepEqual(plain(D.makeWave(stage)),plain(prev.makeWave(stage)));
    for(const type of [...D.DATA133.types.filter(t=>t!=='cyst'),...D.makeWave(stage).filter(D.isBossEnemy).map(e=>e.type)]){
      for(const mode of ['normal','hard'])a.deepEqual(plain(D.createEnemy(type,stage,340,1,mode,false,34)),plain(prev.createEnemy(type,stage,340,1,mode,false,33)));
    }
  }
  a.equal(new D.Battle(profile(D,'endless')).rulesVersion,31);
  a.deepEqual(plain(D.createEnemy('cyst',11,340,1,'endless',false,31)),plain(prev.createEnemy('cyst',11,340,1,'endless',false,31)));
});
