(function (D) {
  'use strict';
  const balance=D.Balance137;
  const oldWave=D.makeWave,oldEnemy=D.createEnemy;
  D.VERSION='V1.37';
  D.CURRENT_RULES=36;
  D.WAVE_VERSION=8;
  D.stageTotal=stage=>balance.current.stages[stage-1].count+Number(D.isBoss(stage));
  D.makeWave=(stage,random=D.seeded(stage*739),version=D.WAVE_VERSION,selected=balance.current)=>{
    if(version!==8)return oldWave(stage,random,version);
    if(selected.preset==='A')return oldWave(stage,random,7);
    const source=oldWave(stage,random,7),settings=selected.stages[stage-1];
    const original=source.filter(e=>!D.isBossEnemy(e)),count=settings.count;
    const slots=Array.from({length:count},(_,i)=>({...original[Math.round(i*(original.length-1)/(count-1))]}));
    const weights=D.DATA133.stages[stage-1][1],shares=weights.map(w=>w*count);
    const quota=shares.map(n=>Math.floor(n/100));
    const order=quota.map((_,i)=>i).sort((a,b)=>shares[b]%100-shares[a]%100||a-b);
    for(const i of order.slice(0,count-quota.reduce((a,b)=>a+b,0)))quota[i]++;
    const used=quota.map(()=>0);
    slots.forEach((entry,n)=>{
      let best=-1,deficit=-Infinity;
      for(let i=0;i<quota.length;i++)if(used[i]<quota[i]){
        const next=(n+1)*quota[i]-used[i]*count;
        if(next>deficit){best=i;deficit=next;}
      }
      entry.type=D.DATA133.types[best];used[best]++;
    });
    const boss=source.find(D.isBossEnemy);
    if(boss)slots.push({...boss});
    slots.sort((a,b)=>a.at-b.at);
    const first=slots[0].at,last=slots.at(-1).at;
    for(const entry of slots)entry.at=first+(entry.at-first)*(settings.lastAt-first)/(last-first);
    return slots;
  };
  D.createEnemy=(type,stage,y,id,mode='normal',summoned=false,rules=14)=>{
    const enemy=oldEnemy(type,stage,y,id,mode,summoned,rules);
    if((rules===36||rules===37)&&mode!=='endless'){
      const settings=(rules===37?D.Balance138:balance.current).stages[stage-1];
      if(D.isBossEnemy(enemy)){
        enemy.hp=enemy.maxHp=settings.bossHp*(mode==='hard'?D.CONFIG.hard.hp:1);
        enemy.damage=settings.bossAtk*(mode==='hard'?D.CONFIG.hard.damage:1);
      }else if(!summoned)enemy.gold*=settings.nutrients;
    }
    return enemy;
  };
})(window.Defender);
