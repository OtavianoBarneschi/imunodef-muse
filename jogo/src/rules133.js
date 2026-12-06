(function(D){
  "use strict";
  const data=D.DATA133;
  const previousWave=D.makeWave;
  D.ENDLESS_RULES=D.CURRENT_RULES;
  D.CURRENT_RULES=33;
  D.WAVE_VERSION=7;
  D.stageTotal=stage=>data.stages[stage-1][0]+Number(!!data.stages[stage-1][2]);

  D.makeWave=(stage,random=D.seeded(stage*739),version=D.WAVE_VERSION)=>{
    if(version!==7)return previousWave(stage,random,version);
    const previous=previousWave(stage,random,6);
    const [count,weights,bossType]=data.stages[stage-1];
    const oldSlots=previous.filter(e=>!D.isBossEnemy(e));
    // Preserve the opening, closing and density profile of the existing slots.
    const slots=Array.from({length:count},(_,i)=>oldSlots[Math.round(i*(oldSlots.length-1)/(count-1))]);
    const shares=weights.map(w=>w*count);
    const quota=shares.map(n=>Math.floor(n/100));
    const order=quota.map((_,i)=>i).sort((a,b)=>shares[b]%100-shares[a]%100||a-b);
    const remaining=count-quota.reduce((sum,n)=>sum+n,0);
    for(const i of order.slice(0,remaining))quota[i]++;

    const used=quota.map(()=>0);
    slots.forEach((entry,n)=>{
      let best=-1,largestDeficit=-Infinity;
      for(let i=0;i<quota.length;i++){
        if(used[i]===quota[i])continue;
        const deficit=(n+1)*quota[i]-used[i]*count;
        if(deficit>largestDeficit){best=i;largestDeficit=deficit;}
      }
      entry.type=data.types[best];
      used[best]++;
    });
    if(bossType){
      const boss=previous.find(D.isBossEnemy);
      slots.push({...boss,type:bossType});
    }
    return slots.sort((a,b)=>a.at-b.at);
  };

  const createEnemy=D.createEnemy;
  D.createEnemy=(type,stage,y,id,mode="normal",summoned=false,rules=14)=>{
    const e=createEnemy(type,stage,y,id,mode,summoned,rules);
    if(rules>=33&&mode!=="endless"){
      const hp=D.isBossEnemy(e)?data.bossHp[stage]:data.enemyHp[type];
      e.hp=e.maxHp=hp[mode==="hard"?1:0];
    }
    return e;
  };

  const spellStats=D.spellStats;
  D.feverPotencyUnits=level=>level+Math.min(level,5);
  D.CONFIG.upgrades.feverPower.gain=D.CONFIG.upgrades.feverPower.desc=
    "Primeiros 5 níveis: +2% comuns / +0,6% chefes. Depois: +1% / +0,3%.";
  D.spellStats=(p,key,rules=D.CURRENT_RULES)=>{
    const spell=spellStats(p,key,rules);
    if(key==="lightning"){
      const bonus=Math.min(p.levels.feverPower,5);
      spell.commonPercent=Math.min(1,spell.commonPercent+.01*bonus);
      spell.bossPercent=Math.min(1,spell.bossPercent+.003*bonus);
    }
    return spell;
  };

  const duration=180_000;
  D.Recovery133={
    remaining(p,now=Date.now()){
      return Math.max(0,(p.history.recovery?.expiresAt||0)-now);
    },
    finish(p,victory,now=Date.now()){
      const recovery=p.history.recovery ||= {losses:0,expiresAt:0};
      if(this.remaining(p,now)>0){recovery.losses=0;return false;}
      recovery.expiresAt=0;
      recovery.losses=victory?0:recovery.losses+1;
      if(recovery.losses<3)return false;
      recovery.losses=0;
      recovery.expiresAt=now+duration;
      return true;
    }
  };

  D.BIOFILM_DELAY=.48;
  D.BIOFILM_BACILLI=15;
  const battle=D.Battle.prototype;
  battle.showBiofilmSplit=function(){
    const {x,y,at}=this.biofilmSplit;
    this.effect("biofilmSplit",x,y,D.CONFIG.enemies.boss.radius,"#c6d69d");
    const fx=this.effects.at(-1);
    fx.maxLife=D.BIOFILM_DELAY;
    fx.life=Math.min(fx.maxLife,at-this.time);
  };
  battle.spawnBiofilmBacilli=function(){
    const {x,y}=this.biofilmSplit;
    const {field,width,wallX}=D.CONFIG;
    const radius=D.CONFIG.enemies.imp.radius;
    const spacing=2.3*radius,columns=5;
    const horizontalMargin=radius*1.18+2*spacing;
    const centerX=D.clamp(x,wallX+horizontalMargin,width-horizontalMargin);
    const centerY=D.clamp(y,field.top+radius+spacing,field.bottom-radius-spacing);
    for(let i=0;i<D.BIOFILM_BACILLI;i++){
      const row=Math.floor(i/columns),col=i%columns;
      const e=D.createEnemy("imp",this.stage,centerY+(row-1)*spacing,this.nextId++,this.mode,true,this.rulesVersion);
      e.x=centerX+(col-2)*spacing+(row===1?0:radius*.18*(row-1));
      e.summonIndex=this.summonedTotal++;
      this.enemies.push(e);
    }
    this.biofilmSplit=null;
    this.effect("summon",centerX,centerY,80,"#c6d69d");
    this.emit("biofilmBacilli",D.BIOFILM_BACILLI);
    // Persist the completed split and its independent entities together.
    this.save();
  };
})(window.Defender);
