const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),engine=require('./engine119.cjs');
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-9,`${x} != ${y}`),plain=x=>JSON.parse(JSON.stringify(x));
test('Actual spell totals at every requested boundary, and next-level increments',()=>{
 const {D}=engine(),p=D.newProfile(),rows=[
  [1,5,5,.3],[5,25,25,1.5],[6,30,29,1.7],[10,50,45,2.5],[11,53,48,2.6],[15,65,60,3],[20,80,75,3.5]
 ];
 for(const [n,damage,radius,duration]of rows){Object.assign(p.levels,{fireDamage:n,fireArea:n,iceDuration:n,icePropagation:n});
  near(D.spellStats(p,'fire').damage,25+damage);near(D.spellStats(p,'fire').radius,50+radius);near(D.spellStats(p,'ice').freeze,3+duration);
  near(D.spellStats(p,'ice').propagation,Math.min(1,n/10));near(D.spellStats(p,'ice').doubleDuration,Math.max(0,(n-10)/10));
 }
 for(let n=0;n<20;n++){Object.assign(p.levels,{fireDamage:n,fireArea:n,iceDuration:n});near(D.starGain(p,'fireDamage'),n<10?5:3);near(D.starGain(p,'fireArea'),n<5?5:n<10?4:3);near(D.starGain(p,'iceDuration'),n<5?.3:n<10?.2:.1);}
 for(let n=0;n<=10;n++){p.levels.feverRepulsion=n;near(D.spellStats(p,'lightning').knockback,1+2*n);}
 a.equal(D.CONFIG.upgrades.feverRepulsion.max,10);a.equal(D.CONFIG.upgrades.fireExtra.max,10);
});
test('Propagation buys all 20 levels at one star each, persists, and refunds exactly paid costs',()=>{
 const {D}=engine(),p=D.Save.validate(require('./fixtures/v127-stars.json'));
 const original=plain(p);for(let n=p.levels.icePropagation;n<20;n++){const q=D.quote(p,'icePropagation');a.equal(q.cost,1n);a.ok(D.buyUpgrade(p,'icePropagation'));}
 a.equal(p.levels.icePropagation,20);a.equal(D.quote(p,'icePropagation').count,0);a.equal(D.buyUpgrade(p,'icePropagation'),false);
 const loaded=D.Save.load();a.equal(loaded.levels.icePropagation,20);a.equal(loaded.yellow.available,original.yellow.available-10);
 a.ok(D.refundStars(loaded));a.equal(loaded.yellow.available,66);a.equal(loaded.yellow.invested,0);
});
test('V1.27 fixture keeps every level, ledger, reward, resource and manual mute without a migration',()=>{
 const fixture=require('./fixtures/v127-stars.json'),{D,memory}=engine({initial:{'imunodef-v1.8':JSON.stringify(fixture)}}),before=JSON.stringify(fixture),p=D.Save.load();
 a.equal(JSON.stringify(p),before);a.equal(memory.get(D.Save.key),before);a.equal(D.Save.rejected,null);a.equal(p.sound,false);
 near(D.spellStats(p,'fire').damage,90);near(D.spellStats(p,'fire').radius,95);near(D.spellStats(p,'ice').freeze,5.5);near(D.spellStats(p,'lightning').knockback,21);
 a.ok(D.Save.write(p));a.deepEqual(plain(D.Save.load()),fixture);
});
test('Unmentioned effects and nominal equipment rewards retain their original values',()=>{
 const {D}=engine(),p=D.newProfile();Object.assign(p.levels,{fireExtra:10,iceArea:20,feverPower:20});
 a.equal(D.spellStats(p,'fire').extra,20);a.equal(D.spellStats(p,'ice').radius,240);near(D.spellStats(p,'lightning').commonPercent,.3);near(D.spellStats(p,'lightning').bossPercent,.09);
 const base={fire:D.spellStats(p,'fire'),ice:D.spellStats(p,'ice'),lightning:D.spellStats(p,'lightning')};
 D.meta118(p).rolls.basic=['fireDamage','fireArea','iceDuration','icePropagation','feverRepulsion'].map(key=>({key,label:'saved reward'}));
 near(D.spellStats(p,'fire').damage-base.fire.damage,15);near(D.spellStats(p,'fire').radius-base.fire.radius,15);near(D.spellStats(p,'ice').freeze-base.ice.freeze,.9);near(D.spellStats(p,'ice').propagation-base.ice.propagation,.6);near(D.spellStats(p,'lightning').knockback-base.lightning.knockback,3);
 p.specializations.basic=['fireArea'];near(D.spellStats(p,'fire').radius,base.fire.radius*Math.sqrt(1.1)+15);
});
test('Explicit old battle rules retain the pre-update curves',()=>{
 const {D}=engine(),p=D.newProfile();Object.assign(p.levels,{fireDamage:20,fireArea:20,iceDuration:20,icePropagation:10,feverRepulsion:10});
 const fire=D.spellStats(p,'fire',18),ice=D.spellStats(p,'ice',18),fever=D.spellStats(p,'lightning',18);
 near(fire.damage,125);near(fire.radius,150);near(ice.freeze,9);near(ice.propagation,1);near(ice.doubleDuration,1);near(fever.knockback,11);
});
test('A real paused V1.27 battle loads, resumes, casts and saves with the same ledger',()=>{
 const fixture=require('./fixtures/v127-battle.json'),{D}=engine({initial:{'imunodef-v1.8':JSON.stringify(fixture)}}),p=D.Save.load(),ledger=JSON.stringify(p.investments);
 a.equal(D.Save.rejected,null);const g=new D.Battle(p,()=>{},p.battle);g.resume();g.update(.05);a.ok(g.cast('ice',700,350));a.ok(g.save());a.equal(D.Save.load().battle.rulesVersion,19);a.equal(JSON.stringify(p.investments),ledger);
});
test('Audio default, explicit mute and volume survive load; autoplay waits for trusted input',()=>{
 const {D,ctx,memory}=engine();ctx.document={addEventListener(){}};vm.runInContext(fs.readFileSync(path.join(__dirname,'../jogo/src/audio120.js'),'utf8'),ctx);
 D.Audio.load();a.equal(D.Audio.enabled,true);a.equal(D.newProfile().sound,true);D.Audio.unlock();a.equal(D.Audio.context,null);
 D.Audio.load(false);a.equal(D.Audio.enabled,false);memory.set('imunodef-audio-v1',JSON.stringify({enabled:false,volume:.23}));D.Audio.load(true);a.equal(D.Audio.enabled,false);a.equal(D.Audio.volume,.23);
 D.Audio.set({enabled:true});D.Audio.load();a.equal(D.Audio.enabled,true);D.Audio.set({enabled:false});D.Audio.load();a.equal(D.Audio.enabled,false);
});
