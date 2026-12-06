(function (D) {
  'use strict';
  // A/B/C remain historical V1.37 presets. New battles use C with only its entry times changed.
  const times=[15,22,30,35,40,40,40,40,40,45,45,45,45,45,45,50,45,45,45,45,45,50];
  const source=D.Balance137.preset('C');
  const stages=source.stages.map((row,i)=>({...row,lastAt:times[i]}));
  D.Balance138={stages,times};
  const oldWave=D.makeWave;
  D.VERSION='V1.38';
  D.CURRENT_RULES=37;
  D.WAVE_VERSION=9;
  D.stageTotal=stage=>stages[stage-1].count+Number(D.isBoss(stage));
  D.makeWave=(stage,random=D.seeded(stage*739),version=D.WAVE_VERSION)=>{
    if(version!==9)return oldWave(stage,random,version);
    const wave=oldWave(stage,random,8,source);
    const commons=wave.filter(entry=>!D.isBossEnemy(entry));
    const first=commons[0].at,last=commons.at(-1).at,target=times[stage-1];
    for(const entry of commons)entry.at=first+(entry.at-first)*(target-first)/(last-first);
    return wave.sort((a,b)=>a.at-b.at);
  };
})(window.Defender);
