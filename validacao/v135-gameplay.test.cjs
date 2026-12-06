const test=require('node:test'),a=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const engine=require('./engine133.cjs');
function load(options,latest=true){
  const e=engine(options);
  for(const name of latest?['rules134','rules135']:['rules134']){
    const file=path.join(__dirname,'../jogo/src',name+'.js');
    vm.runInContext(fs.readFileSync(file,'utf8'),e.ctx,{filename:file});
  }
  return e;
}
function profile(D,mode){
  const p=D.newProfile();
  p.stage=11;p.mode=mode;p.ratings.fill(3);
  p.completed=p.ratings.map((_,i)=>i+1);
  p.highestUnlocked=22;p.campaignCompleted=true;
  p.yellow={earned:66,available:66,invested:0};
  p.hardWins[0]=true;p.red={earned:1,available:1,invested:0};
  return p;
}
function findCyst(g){
  for(let i=0;i<1000&&!g.enemies.some(e=>e.type==='cyst'&&e.x<1100);i++)g.update(.05);
  const e=g.enemies.find(e=>e.type==='cyst'&&e.x<1100);
  a.ok(e);
  return e;
}
const near=(actual,expected)=>a.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);

test('Febre reduz HP do Cisto no Normal, na Severa e no Endless com a fórmula existente',()=>{
  const {D}=load();
  for(const mode of ['normal','hard','endless']){
    const g=new D.Battle(profile(D,mode));
    const c=findCyst(g),hp=c.hp,x=c.x;
    a.equal(g.cast('lightning'),true);
    near(hp-c.hp,c.maxHp*(mode==='hard'?.05:.10));
    a.equal(c.x,x);
    a.equal(c.feverRemaining,0);
  }
});

test('Cisto ainda resiste à Oxidação e ao congelamento, e Febre não muda a imunidade do Refratário',()=>{
  const {D}=load(),g=new D.Battle(profile(D,'normal'));
  const c=findCyst(g),hp=c.hp,x=c.x;
  a.equal(g.cast('fire',c.x,c.y),true);
  a.equal(c.hp,hp);a.equal(c.x,x);
  a.equal(g.cast('ice',c.x,c.y),true);
  a.equal(c.freeze,0);
  const refractory=D.createEnemy('refractory',11,c.y,g.nextId,'normal',false,35);
  g.hurtEnemy(refractory,30,0,false,true,true,D.Damage.ABILITY,'fever');
  a.equal(refractory.hp,refractory.maxHp);
});

test('Checkpoint V1.34 carrega; Febre Persistente aplica 15 de dano e continua após recarregar',()=>{
  const old=load(undefined,false),p=profile(old.D,'hard');
  a.equal(old.D.buyRed(p,'red_febre_persistente'),true);
  const g=new old.D.Battle(p),c=findCyst(g);
  g.pause();
  const {D}=load({initial:{[old.D.Save.key]:old.memory.get(old.D.Save.key)}});
  const restored=D.Save.load();
  a.equal(D.Save.rejected,null);
  const h=new D.Battle(restored,()=>{},restored.battle);
  a.equal(h.rulesVersion,34);
  const target=h.enemies.find(e=>e.id===c.id);
  a.equal(target.hp,750);a.equal(target.damage,50);a.equal(target.speed,60);
  a.equal(h.cast('lightning'),true);
  near(target.hp,712.5);a.equal(target.feverRemaining,3);
  for(let i=0;i<20;i++)h.updateRed(.05);
  near(target.hp,707.5);
  h.pause();D.Save.validate(restored);
  const q=D.Save.load();
  a.equal(D.Save.rejected,null);
  const resume=new D.Battle(q,()=>{},q.battle),saved=resume.enemies.find(e=>e.id===c.id);
  for(let i=0;i<41;i++)resume.updateRed(.05);
  near(saved.hp,697.5);near(saved.feverRemaining,0);
  resume.abandon();
  const fresh=new D.Battle(q);
  a.equal(fresh.rulesVersion,35);
  findCyst(fresh);fresh.cast('lightning');fresh.pause();D.Save.validate(q);
  a.equal(D.Save.load().battle.rulesVersion,35);
});
