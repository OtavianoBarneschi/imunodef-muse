const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),engine=require('./engine.cjs');
const {D}=engine();
// Isolated load harness: gate bypass and invulnerable barrier ONLY in this test.
// The product retains normal defeat and has no population cap.
D.endlessUnlocked=()=>true;
const p=D.newProfile();p.mode='endless';const g=new D.Battle(p);g.hurtWall=()=>{};g.emit=()=>{};
const saves=[];g.save=()=>{const start=performance.now(),snapshot=g.snapshot(),copied=performance.now();const text=JSON.stringify({...p,battle:snapshot});saves.push({second:g.time,entities:g.enemies.length,cloneMs:copied-start,serializeMs:performance.now()-copied,bytes:Buffer.byteLength(text)});return true;};
let frames=[];const rows=[];
for(let second=1;second<=120;second++){
 for(let frame=0;frame<30;frame++){const start=performance.now();g.update(1/30);frames.push(performance.now()-start);}
 if([15,30,60,120].includes(second)){
  a.equal(g.spawned,D.Endless.totalAt(second));a.equal(g.enemies.length,g.spawned);frames.sort((a,b)=>a-b);
  rows.push({second,spawned:g.spawned,alive:g.enemies.length,expected:D.Endless.totalAt(second),updateMedianMs:frames[Math.floor(frames.length*.5)],updateP95Ms:frames[Math.floor(frames.length*.95)],updateMaxMs:frames.at(-1),heapUsedMB:process.memoryUsage().heapUsed/1048576});frames=[];
 }
}
const result={method:'Node VM real combat loop at 30 simulation steps/s; no renderer. Synthetic barrier invulnerable; no kills/shooting, worst accumulating live population; real save clone/JSON measured in memory, no personal storage.',rows,saves};
fs.writeFileSync(path.join(__dirname,'stress-v116.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({rows,saveWorstMs:Math.max(...saves.map(s=>s.cloneMs+s.serializeMs)),maxSaveBytes:Math.max(...saves.map(s=>s.bytes))},null,2));
