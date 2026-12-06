(function(D){
  'use strict';
  const previous=D.makeWave;
  D.VERSION='V1.39';
  D.WAVE_VERSION=10;
  D.makeWave=(stage,random=D.seeded(stage*739),version=D.WAVE_VERSION)=>{
    if(version!==10)return previous(stage,random,version);
    const wave=previous(stage,random,9);
    const last=wave.filter(entry=>!D.isBossEnemy(entry)).at(-1).at;
    for(const entry of wave)if(D.isBossEnemy(entry))entry.at=last*.5;
    return wave.sort((a,b)=>a.at-b.at);
  };
})(window.Defender);
