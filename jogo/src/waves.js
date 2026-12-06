(function (D) {
  // Never change this generator: V1.3 snapshots store a cursor, not the schedule.
  D.makeWaveLegacy = (stage, random = D.seeded(stage * 739)) => {
    if (!Number.isInteger(stage) || stage < 1 || stage > 22)
      throw new RangeError("Campanha: fases 1 a 22.");
    const count = D.CONFIG.campaign.counts[stage - 1],
      schedule = [];
    const pack = Math.min(70, 3 + Math.floor((stage * stage) / 7));
    const gap = Math.max(0.22, 1.65 - stage * 0.065);
    const lanes = [148, 213, 278, 343, 408, 473, 538];
    for (let i = 0; i < count; i++) {
      const r = random();
      let type = "imp";
      if (stage >= 6 && r < Math.min(0.16, 0.05 + (stage - 6) * 0.008))
        type = "caster";
      else if (stage >= 3 && r < Math.min(0.34, 0.11 + stage * 0.009))
        type = "brute";
      else if (stage >= 2 && r < Math.min(0.66, 0.3 + stage * 0.015))
        type = "hound";
      schedule.push({
        at: 1.8 + Math.floor(i / pack) * gap + (i % pack) * 0.018,
        type,
        y:
          lanes[(Math.floor(i / 3) + Math.floor(i / pack)) % lanes.length] +
          (random() - 0.5) * 15,
      });
    }
    if (D.isBoss(stage))
      schedule.push({
        at: schedule[Math.floor(count * 0.62)].at,
        type: stage >= 16 ? "dragon" : "boss",
        y: stage >= 16 ? 245 : 350,
      });
    return schedule.sort((a, b) => a.at - b.at);
  };
  D.WAVE_VERSION = 2;
  D.makeWave = (stage, random = D.seeded(stage * 739), version = D.WAVE_VERSION) => {
    if (![1, 2].includes(version)) throw new RangeError("Versão de horda desconhecida.");
    const schedule = D.makeWaveLegacy(stage, random);
    if (version === 1) return schedule;
    // A bounded best-candidate distribution. No extra time, longitudinal offset,
    // steering or physics: every species keeps its original arrival and speed.
    // A separate seed preserves the legacy species mix and combat RNG stream.
    const spatial = D.seeded(stage * 3571 + 140), recent = [];
    for (let i = 0; i < schedule.length; i++) {
      const entry = schedule[i], c = D.CONFIG.enemies[entry.type];
      if (entry.type === "boss" || entry.type === "dragon") continue;
      const center = 343 + Math.sin(Math.floor(i / 13) * 1.7) * 55;
      const spread = 0.82 + 0.18 * (0.5 + 0.5 * Math.sin(i / 19));
      let bestY = entry.y, bestScore = -1;
      for (let candidate = 0; candidate < 8; candidate++) {
        const phase = ((i + candidate * 1.618) * 0.61803398875 + spatial() * 0.12) % 1;
        const y = D.clamp(center + (phase - 0.5) * 440 * spread, Math.max(132, D.CONFIG.field.top + c.radius), Math.min(554, D.CONFIG.field.bottom - c.radius));
        let score = 3000;
        for (const previous of recent) {
          const dx = c.speed * (entry.at - previous.at);
          const dy = y - previous.y;
          // Neighbours on the entry front matter most. Bounded to 32, O(n).
          const distance = dx * dx + dy * dy;
          if (distance < score) score = distance;
        }
        if (score > bestScore) { bestScore = score; bestY = y; }
      }
      entry.y = bestY;
      recent.push(entry);
      if (recent.length > 32) recent.shift();
    }
    return schedule;
  };
})(window.Defender);

(function(D){
 const original=D.makeWave;
 D.WAVE_VERSION=3;
 D.makeWave=(stage,random=D.seeded(stage*739),version=D.WAVE_VERSION)=>{
  if(version!==3)return original(stage,random,version);
  const wave=original(stage,random,2),c=D.CONFIG.specials;
  const indices=wave.flatMap((e,i)=>D.isBossEnemyType?.(e.type)||['boss','dragon'].includes(e.type)?[]:[i]);
  let used=new Set();
  function replace(type,count,offset){for(let j=0;j<count;j++){let n=Math.floor((j+1)*indices.length/(count+1))+offset;n%=indices.length;while(used.has(n))n=(n+1)%indices.length;used.add(n);wave[indices[n]].type=type;}}
  if(stage>=c.refractoryFrom)replace('refractory',stage<17?c.refractoryEarlyCap:c.refractoryLateCap,0);
  if(stage>=c.anchorFrom)replace('anchor',c.anchorCap,3);
  return wave;
 };
})(window.Defender);

(function(D){const previous=D.makeWave;D.WAVE_VERSION=4;
 D.makeWave=(stage,random=D.seeded(stage*739),version=D.WAVE_VERSION)=>{
  if(version!==4)return previous(stage,random,version);
  const wave=previous(stage,random,3),eligible=wave.flatMap((e,i)=>['imp','hound','brute','caster'].includes(e.type)?[i]:[]),used=new Set();
  function add(type,count,offset){for(let j=0;j<count&&used.size<eligible.length;j++){let k=(Math.floor((j+1)*eligible.length/(count+1))+offset)%eligible.length;while(used.has(k))k=(k+1)%eligible.length;used.add(k);wave[eligible[k]].type=type;}}
  if(stage>=4)add('bacillus',Math.min(6,2+Math.floor((stage-4)/5)),0);
  if(stage>=11)add('cyst',Math.min(4,2+Math.floor((stage-11)/6)),2);
  return wave;
 };
})(window.Defender);

// V1.30: exact largest-remainder quotas, interleaved across existing spawn slots.
(function(D){const previous=D.makeWave;D.WAVE_VERSION=5;D.COMPOSITION130=[[100,0,0,0,0],[60,40,0,0,0],[45,35,20,0,0],[0,60,30,10,0],[40,30,20,10,0],[0,100,0,0,0],[30,35,20,10,5],[25,30,20,10,15],[0,55,25,10,10],[30,35,20,10,5],[0,35,30,20,15],[5,40,25,15,15],[0,40,20,25,15],[0,0,70,30,0],[20,30,20,15,15],[30,30,20,15,5],[0,50,20,15,15],[10,60,15,5,10],[0,30,25,30,15],[20,20,20,25,15],[0,45,20,20,15],[25,30,20,15,10]];
D.makeWave=(stage,random=D.seeded(stage*739),version=D.WAVE_VERSION)=>{
 if(version!==5)return previous(stage,random,version);
 const wave=previous(stage,random,4),slots=wave.filter(e=>!['boss','dragon','anchor','cyst','bacillus'].includes(e.type)),types=['imp','hound','brute','caster','refractory'],weights=D.COMPOSITION130[stage-1];
 const exact=weights.map(w=>w*slots.length/100),quota=exact.map(Math.floor),order=types.map((_,i)=>i).sort((a,b)=>(exact[b]-quota[b])-(exact[a]-quota[a])||a-b);
 for(let i=0,left=slots.length-quota.reduce((a,b)=>a+b,0);i<left;i++)quota[order[i]]++;
 const used=types.map(()=>0);
 slots.forEach((entry,n)=>{let best=-1,score=-Infinity;for(let i=0;i<types.length;i++){if(used[i]>=quota[i])continue;const deficit=(n+1)*quota[i]/slots.length-used[i];if(deficit>score){score=deficit;best=i;}}entry.type=types[best];used[best]++;});return wave;
};})(window.Defender);
