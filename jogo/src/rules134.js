(function(D){
  "use strict";
  D.CURRENT_RULES=34;

  // Explicit campaign values from editor_data. Earlier snapshots and Endless
  // still reconstruct their entities through the original rule set.
  const cystStats={
    normal:{damage:5,speed:30},
    hard:{damage:50,speed:60}
  };
  const createEnemy=D.createEnemy;
  D.createEnemy=(type,stage,y,id,mode="normal",summoned=false,rules=14)=>{
    const enemy=createEnemy(type,stage,y,id,mode,summoned,rules);
    if(rules>=34&&type==="cyst"&&cystStats[mode])Object.assign(enemy,cystStats[mode]);
    return enemy;
  };
})(window.Defender);
