const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const load=()=>{const e=require('./engine133.cjs')();for(const n of ['rules134','rules135','balance137-data','rules137','rules138','rules139'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../jogo/src',n+'.js'),'utf8'),e.ctx);return e.D;};
const plain=x=>JSON.parse(JSON.stringify(x));
test('V1.39: only boss entry changes; all 22 stages and normal/hard attributes preserved',()=>{
 const D=load();for(let s=1;s<=22;s++){
 const old=D.makeWave(s,undefined,9),now=D.makeWave(s);
 a.deepEqual(plain(now.filter(e=>!D.isBossEnemy(e))),plain(old.filter(e=>!D.isBossEnemy(e))));
 a.equal(now.length,old.length);
 const boss=now.filter(D.isBossEnemy);a.equal(boss.length,D.isBoss(s)?1:0);
 if(boss.length){const last=now.filter(e=>!D.isBossEnemy(e)).at(-1).at;a.equal(boss[0].at/last,.5);a.ok(now.some(e=>!D.isBossEnemy(e)&&e.at>boss[0].at));a.deepEqual(plain({...boss[0],at:0}),plain({...old.find(D.isBossEnemy),at:0}));}
 }
});
test('V1.39: real spawn loop, coexistence, checkpoint and victory for all bosses in both modes',()=>{
 const D=load(),report=[];for(const mode of ['normal','hard'])for(const stage of [5,10,16,22]){
 const p=D.newProfile();p.stage=stage;p.mode=mode;p.ratings.fill(3);p.completed=p.ratings.map((_,i)=>i+1);p.highestUnlocked=22;p.campaignCompleted=true;p.yellow={earned:66,available:66,invested:0};
 const events=[];let g=new D.Battle(p,(name)=>events.push(name));g.shooting=false;
 const bossAt=g.schedule.find(D.isBossEnemy).at,last=g.schedule.at(-1).at;
 g.time=bossAt-.05;g.update(.05);
 a.equal(events.filter(e=>e==='boss').length,1);a.ok(g.enemies.some(D.isBossEnemy));a.ok(g.enemies.some(e=>!D.isBossEnemy(e)));a.equal(g.finish(true),false);
 const count=g.spawned;g.pause();D.Save.validate(p);const snap=p.battle;g=new D.Battle(p,name=>events.push(name),snap);g.resume();
 g.time=last-.05;g.update(.05);a.ok(g.spawned>count);a.equal(g.spawned,g.schedule.length);a.equal(events.filter(e=>e==='boss').length,1);a.equal(g.finish(true),false);
 for(const e of [...g.enemies])g.hurtEnemy(e,1e12,0,false,false,true);
 if(stage===5){a.ok(g.biofilmSplit);a.equal(g.finish(true),false);g.time=g.biofilmSplit.at;g.update(.05);a.ok(g.enemies.some(e=>!e.dead&&e.summoned));a.equal(g.finish(true),false);for(const e of g.enemies.filter(e=>!e.dead))g.hurtEnemy(e,1e12,0,false,false,true);}
 a.equal(g.objectivesComplete(),true);a.equal(g.finish(true),true);a.equal(g.finish(true),false);
 report.push({stage,mode,bossAt,lastCommonAt:last,percent:100*bossAt/last,commonSpawnsAfterBoss:g.schedule.filter(e=>!D.isBossEnemy(e)&&e.at>bossAt).length,uniqueBoss:true,victory:true});
 }
 fs.mkdirSync(path.join(__dirname,'../auditoria/v139'),{recursive:true});fs.writeFileSync(path.join(__dirname,'../auditoria/v139/bosses.json'),JSON.stringify(report,null,2));
});
test('V1.38 in-progress saves retain wave 9, V1.39 accepts wave 10; unknown wave rejected',()=>{
 const D=load();for(const waveVersion of [9,10]){const p=D.newProfile(),g=new D.Battle(p);g.waveVersion=waveVersion;g.schedule=D.makeWave(1,undefined,waveVersion);g.update(.05);g.pause();D.Save.validate(p);const resumed=new D.Battle(p,()=>{},p.battle);a.equal(resumed.waveVersion,waveVersion);a.deepEqual(plain(resumed.schedule),plain(g.schedule));p.battle.waveVersion=11;a.throws(()=>D.Save.validate(p));}
});
