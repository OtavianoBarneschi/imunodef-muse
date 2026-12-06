// Recorded CC0 samples. Same public API and storage key as V1.19.
(function(D){
'use strict';const key='imunodef-audio-v1',combat=new Set(['shoot','hit','kill','wall','spell','autoSpell','autoFever','wallPulse','resist','ready','criticalWall']);
const A=D.Audio={enabled:true,volume:.5,context:null,last:{},active:new Set(),buffers:new Map(),pending:new Map(),manifest:{},gestured:false,epoch:0,played:0,peak:0,failed:new Set(),
 load(legacy=true){this.enabled=legacy;try{const p=JSON.parse(localStorage.getItem(key));if(p&&typeof p.enabled==='boolean'&&Number.isFinite(p.volume)&&p.volume>=0&&p.volume<=1){this.enabled=p.enabled;this.volume=p.volume;}}catch{}},
 set(p){if(typeof p.enabled==='boolean')this.enabled=p.enabled;if(Number.isFinite(p.volume))this.volume=D.clamp(p.volume,0,1);if(!this.enabled||!this.volume)this.silence();else this.unlock();try{localStorage.setItem(key,JSON.stringify({enabled:this.enabled,volume:this.volume}));}catch{}},
 silence(){this.epoch++;for(const s of this.active)try{s.stop();}catch{}this.active.clear();},
 unlock(){if(!this.gestured)return;try{if(!this.context){const c=this.context=new(window.AudioContext||window.webkitAudioContext)();this.master=c.createGain();this.limiter=c.createDynamicsCompressor();this.limiter.threshold.value=-12;this.limiter.knee.value=12;this.limiter.ratio.value=6;this.master.connect(this.limiter);this.limiter.connect(c.destination);this.preload();}if(this.context.state==='suspended')this.context.resume().catch(()=>{});}catch{}},
 async sample(id){if(this.buffers.has(id))return this.buffers.get(id);if(this.failed.has(id)||!this.context)return null;if(this.pending.has(id))return this.pending.get(id);const spec=this.manifest[id];if(!spec)return null;
  const work=(async()=>{for(const file of [spec.local,spec.fallback]){try{const r=await fetch('assets/premium120/'+file);if(!r.ok)throw Error('media '+r.status);const b=await this.context.decodeAudioData(await r.arrayBuffer());this.buffers.set(id,b);return b;}catch{}}this.failed.add(id);return null;})();this.pending.set(id,work);try{return await work;}finally{this.pending.delete(id);}
 },
 preload(){return Promise.all(Object.keys(this.manifest).map(id=>this.sample(id)));},
 async play(id,{gain=.2,priority=1,rate=1,maxDelay=180}={}){if(!this.enabled||!this.volume)return;this.unlock();if(!this.context||this.context.state!=='running')return;const epoch=this.epoch,requested=performance.now(),buffer=await this.sample(id);
  if(!buffer||epoch!==this.epoch||!this.enabled||!this.volume||performance.now()-requested>maxDelay||this.context.state!=='running')return;
  if(this.active.size>=10){const victim=[...this.active].find(s=>s.priority<priority);if(!victim)return;this.active.delete(victim);try{victim.stop();}catch{}}
  const c=this.context,s=c.createBufferSource(),g=c.createGain();s.buffer=buffer;s.priority=priority;s.playbackRate.value=rate;g.gain.value=gain*this.volume;s.connect(g);g.connect(this.master);this.active.add(s);this.peak=Math.max(this.peak,this.active.size);s.onended=()=>{this.active.delete(s);s.disconnect();g.disconnect();};s.start();if(id==='shoot'){g.gain.setValueAtTime(gain*this.volume,c.currentTime+.075);g.gain.linearRampToValueAtTime(0,c.currentTime+.12);s.stop(c.currentTime+.125);}this.played++;
 },
 tone(){},
 event(type,value){if(combat.has(type)&&window.defenderApp&&window.defenderApp.game?.state!=='running')return;
  const now=performance.now(),delay=({shoot:120,hit:100,kill:180,wall:450,criticalWall:3000,resist:1800,ready:500,spell:140,autoSpell:180,autoFever:450,bossReward:800,reward:350})[type]||90;
  const bucket=type==='hit'&&value?.critical?'criticalHit':type;if(now-(this.last[bucket]??-Infinity)<delay)return;this.last[bucket]=now;
  const map={select:'select',buy:'buy',equip:'equip',unavailable:'unavailable',shoot:'shoot',wall:'wall',criticalWall:'rupture',wallPulse:'ice',resist:'ice',ready:'ready',autoFever:'fever',bossReward:'reward',unlock:'reward',reward:'reward',evolve:'reward',supreme:'supreme',personalBest:'supreme'};
  let id=map[type];if(type==='hit')id=value?.critical?'critical':'hit';if(type==='kill')id=D.isBossEnemy(value)?null:'death';if(type==='bossDefeat130')id='boss';if(type==='spell'||type==='autoSpell')id=value==='ice'?'ice':value==='lightning'?'fever':'fire';if(type==='finish')id=value?.victory?'victory':'defeat';
  if(['buy','reward'].includes(type)&&document.querySelector('.evolution-reveal118.revealed'))id=document.querySelector('.supreme118')?'supreme':'reward';if(type==='reward'&&document.querySelector('.new-record118'))id='supreme';
  if(id)this.play(id,{gain:({shoot:.07,hit:.11,death:.12,critical:.22,wall:.28,fire:.22,ice:.17,fever:.2,rupture:.28,select:.16})[id]||.32,priority:['victory','defeat','supreme','boss'].includes(id)?4:['fire','ice','fever','rupture','reward','buy'].includes(id)?3:id==='critical'?2:1,maxDelay:combat.has(type)?160:1200});
 }
};
for(const event of ['pointerdown','keydown'])document.addEventListener(event,e=>{if(e.isTrusted){A.gestured=true;A.unlock();}},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)A.silence();});
})(window.Defender);
