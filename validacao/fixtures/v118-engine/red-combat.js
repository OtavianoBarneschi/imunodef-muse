(function(D){
 D.Battle.prototype.heal=function(amount){
  const healed=Math.min(amount,this.stats.maxHp-this.hp);
  if(healed>0){this.hp+=healed;this.text('+'+D.format(healed)+' HP',185,350,'#afffc7');}
 };
 D.Battle.prototype.updateRed=function(dt){
  if(this.rulesVersion<12)return;
  for(const [key,id,interval] of [['fire','autoFire',20],['ice','autoIce',20],['lightning','autoFever',30]]){
   if(!D.hasRed(this.profile,id))continue;
   this.redTimers[key]-=dt;
   if(this.redTimers[key]<=1e-9){
    this.redTimers[key]+=interval;
    this.cast(key,D.CONFIG.wallX+this.random()*(1200-D.CONFIG.wallX),105+this.random()*489,true);
   }
  }
  if(D.hasRed(this.profile,'acid')){
   for(const e of this.enemies)if(!e.dead&&e.x-e.radius<=D.CONFIG.wallX+15)
    this.hurtEnemy(e,10*dt,0,false,true,true);
   if(!this.effects.some(f=>f.type==='acid'))this.effects.push({type:'acid',x:D.CONFIG.wallX+7.5,y:350,radius:7.5,life:.12,maxLife:.12});
  }
  for(const pool of this.pools){
   const tick=Math.min(dt,pool.life);
   for(const e of this.enemies)if(!e.dead&&(pool.shape==='strip'?D.oxidationContains(this,pool.x,pool.y,pool.radius,e):Math.hypot(e.x-pool.x,e.y-pool.y)<=pool.radius))
    this.hurtEnemy(e,5*tick,0,false,true,true);
   pool.life-=tick;
   if(!this.effects.some(f=>f.pool===pool))this.effects.push({type:'residue',x:pool.x,y:pool.y,radius:pool.radius,life:.12,maxLife:.12,pool});
  }
  this.pools=this.pools.filter(p=>p.life>1e-9);
 };
})(window.Defender);
