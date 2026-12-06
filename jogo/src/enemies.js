(function(D){
 D.createEnemy=function(type,stage,y,id,mode='normal',summoned=false,rulesVersion=14){
  const old={"imp": [38.35, 43.89, 6.125], "hound": [72.275, 55.385, 8.575], "brute": [156.35, 27.17, 14.7], "caster": [98.91, 34.782, 10.16], "boss": [2213.5, 24.772, 29.34], "dragon": [5904, 29.184, 45.76]},base=D.CONFIG.enemies[type],v=rulesVersion<12&&old[type];const c=v?{...base,hp:v[0],speed:v[1],damage:v[2]}:base;if(!c)throw Error('Invasor desconhecido.');
  const hard=mode==='hard',m=D.CONFIG.hard,hp=c.hp*(hard?(rulesVersion>=14?m.hp:10):1),final=stage===22&&type==='dragon';
  return {id,type,x:1235+c.radius,y,hp,maxHp:hp,speed:(final?(rulesVersion<12?c.speed*D.CONFIG.finalBoss.speedMultiplier:52):c.speed)*(hard?m.speed:1),damage:c.damage*(hard?m.damage:1),radius:c.radius,gold:summoned?0:c.gold*(hard&&rulesVersion>=14?5:1),
   attack:0,freeze:0,stun:0,flash:0,phase:id*1.7,dead:false,summoned,summonTimer:0};
 };
 D.Damage={ANTIBODY:'antibody',ABILITY:'ability',BARRIER:'barrier'};
 D.acceptsDamage=(e,kind)=>{if(!Object.values(D.Damage).includes(kind))throw Error('Classe de dano desconhecida');return !(e.type==='refractory'&&kind===D.Damage.ABILITY);};
 D.isBossEnemy=e=>e.type==='boss'||e.type==='dragon';
 D.knockback=(e,amount)=>{if(e.type==='anchor'||!Number.isFinite(amount)||amount<=0||e.dead)return 0;const distance=amount/(D.isBossEnemy(e)?40:e.type==='brute'?5:1);const before=e.x;e.x=Math.min(1260,e.x+distance);return e.x-before;};
 D.wallContact=e=>e.x<=D.CONFIG.wallX+e.radius*.65+1e-7;
 D.updateEnemies=function(game,dt){
  const count=game.enemies.length;
  for(let index=0;index<count;index++){
   const e=game.enemies[index];
   if(e.dead)continue;
   const controlled=e.freeze>0||e.stun>0;
   e.flash=Math.max(0,e.flash-dt);e.freeze=Math.max(0,e.freeze-dt);e.stun=Math.max(0,e.stun-dt);
   if((e.bossStage||game.stage)===22&&e.type==='dragon')game.updateSummons(e,dt,controlled);
   if(controlled)continue;
   const c=D.CONFIG.enemies[e.type],stop=c.range||D.CONFIG.wallX+e.radius*.65;
   e.attack-=dt;
   if(e.x>stop)e.x=Math.max(stop,e.x-e.speed*dt);
   else if(e.attack<=0){e.attack=c.attackInterval;if(c.range){game.enemyShots.push({x:e.x-20,y:e.y,vx:-c.projectileSpeed,damage:e.damage,life:8,type:e.type,...(game.rulesVersion>=31?{bossStage:e.bossStage||null,generation:e.generation||null}:{})});game.emit('enemyShot',e);}else{game.hurtWall(e.damage,e.y);game.effect('claw',D.CONFIG.wallX,e.y,30,'#ff775b');}}
  }
 };
})(window.Defender);
