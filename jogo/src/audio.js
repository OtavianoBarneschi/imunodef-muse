(function(D){
 const key='imunodef-audio-v1';
 D.Audio={enabled:false,volume:.5,context:null,last:{},active:new Set(),
  load(legacy=false){this.enabled=legacy;try{const p=JSON.parse(localStorage.getItem(key));if(p&&typeof p.enabled==='boolean'&&Number.isFinite(p.volume)&&p.volume>=0&&p.volume<=1){this.enabled=p.enabled;this.volume=p.volume;}}catch{}},
  set(p){if(typeof p.enabled==='boolean')this.enabled=p.enabled;if(Number.isFinite(p.volume))this.volume=D.clamp(p.volume,0,1);if(!this.enabled||!this.volume)this.silence();try{localStorage.setItem(key,JSON.stringify({enabled:this.enabled,volume:this.volume}));}catch{}},
  silence(){for(const o of this.active){try{o.stop();}catch{}}this.active.clear();},
  unlock(){if(!this.enabled)return;try{this.context ||=new(window.AudioContext||window.webkitAudioContext)();if(this.context.state==='suspended')this.context.resume().catch(()=>{});}catch{}},
  tone(freq,duration=.1,type='sine',volume=.04,end=0){if(!this.enabled||!this.context||this.context.state!=='running'||!this.volume)return;
   const c=this.context,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,c.currentTime);if(end)o.frequency.exponentialRampToValueAtTime(end,c.currentTime+duration);
   g.gain.setValueAtTime(Math.max(.0001,volume*this.volume),c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);o.connect(g);g.connect(c.destination);this.active.add(o);o.onended=()=>{this.active.delete(o);o.disconnect();g.disconnect();};o.start();o.stop(c.currentTime+duration);
  },
  event(type,value){
   const combat=['shoot','hit','wall','spell','autoFever','wallPulse','resist','ready','criticalWall'];
   if(combat.includes(type)&&window.defenderApp&&window.defenderApp.game?.state!=='running')return;
   const now=Date.now(),delay=({shoot:110,hit:100,wall:500,resist:2200,ready:400,spell:150,autoFever:400})[type]||90;
   if(now-(this.last[type]??-Infinity)<delay)return;this.last[type]=now;this.unlock();
   const sounds={select:[460,.07,'sine',.025,560],buy:[760,.16,'sine',.04,1050],equip:[400,.22,'triangle',.04,800],unavailable:[160,.09,'sine',.025,130],shoot:[330,.04,'triangle',.015,180],wall:[90,.17,'triangle',.035,45],criticalWall:[200,.28,'sine',.04,100],wallPulse:[180,.16,'sine',.025,100],resist:[260,.07,'sine',.015,230],ready:[640,.14,'sine',.025,900],autoFever:[300,.28,'sine',.04,700],bossReward:[700,.4,'triangle',.045,1200],unlock:[500,.3,'sine',.035,1000],reward:[650,.32,'triangle',.035,1150]};
   if(type==='hit')this.tone(value?.critical?950:520,.05,'triangle',value?.critical?.03:.015,230);
   else if(type==='spell')this.tone(value==='ice'?850:value==='lightning'?300:220,.24,'triangle',.035,value==='ice'?450:110);
   else if(type==='finish')this.tone(value.victory?600:150,.5,'triangle',.05,value.victory?1100:60);
   else if(sounds[type])this.tone(...sounds[type]);
  }
 };
})(window.Defender);
