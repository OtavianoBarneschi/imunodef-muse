(function (D) {
  // Intersection of a moving arrow segment with a circular hitbox. Returns the
  // earliest contact, so a rear target cannot absorb a shot through a front one.
  D.segmentHit = function (ax, ay, bx, by, cx, cy, r) {
    const dx = bx - ax,
      dy = by - ay,
      fx = ax - cx,
      fy = ay - cy,
      a = dx * dx + dy * dy,
      c = fx * fx + fy * fy - r * r;
    if (c <= 0) return 0;
    if (!a) return null;
    const b = 2 * (fx * dx + fy * dy),
      disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) / (2 * a);
    return t >= 0 && t <= 1 ? t : null;
  };
  class Battle {
    constructor(profile, emit = () => {}, snapshot = null) {
      this.profile = profile;
      this.emit = emit;
      this.legacyLevels=snapshot?.legacyLevels;
      this.rulesVersion=snapshot?(snapshot.rulesVersion??9):18;
      this.stats = D.stats(profile,this.rulesVersion===9,this.rulesVersion);
      this.stage=profile.stage;this.mode=profile.mode;
      if(this.mode==='hard'&&profile.ratings[this.stage-1]!==3)throw Error('Hard bloqueado.');
      this.initialMaxHp=this.stats.maxHp;this.hp=this.initialMaxHp;this.damageTaken=0;
      this.summonedTotal=0;this.summonKills=0;this.killedIndices=[];this.killedSummons=[];
      this.time = 0;
      this.wallPulseTimer = 0;
      this.bossReward = "0";
      this.waveVersion = snapshot ? (snapshot.waveVersion ?? 1) : D.WAVE_VERSION;
      this.endless=this.rulesVersion>=18?D.Endless18:D.Endless;
      this.oxidationShape=snapshot?.oxidationShape||(this.rulesVersion>=18?D.meta118(profile).shape:'disc');
      this.rankTicket=snapshot?.rankTicket;
      this.sentinelTimer=snapshot?.sentinelTimer??0;this.sentinelShots=structuredClone(snapshot?.sentinelShots||[]);
      this.schedule = this.mode==='endless'?this.endless.schedule:D.makeWave(this.stage, undefined, this.waveVersion);
      if(this.mode==='endless'&&!D.endlessUnlocked(profile))throw Error('Endless bloqueado.');
      this.fragmentEarned="0";
      this.spawned = 0;
      this.nextId = 1;
      this.enemies = [];
      this.arrows = [];
      this.enemyShots = [];
      this.effects = [];
      this.texts = [];
      this.cooldowns = { fire: 0, ice: 0, lightning: 0 };
      this.aim = { x: 850, y: 350 };
      this.shooting = false;
      this.shotTimer = 0;
      this.earned = "0";
      this.kills = 0;
      this.state = "running";
      this.shake = 0;
      this.saveTimer = 0;
      this.rngState = (this.stage * 739 + profile.kills * 31 + 17) >>> 0;
      this.pools=[];this.redTimers={fire:20,ice:20,lightning:30};
      this.autoFeverTimer=null;
      if(this.rulesVersion>=10&&this.stats.bow.thermal)this.autoFeverTimer=snapshot?.autoFeverTimer??this.nextThermalInterval();
      if (snapshot) {
        for (const key of [
          "hp",
          "mode", "initialMaxHp", "damageTaken", "summonedTotal", "summonKills", "killedIndices", "killedSummons",
          "time",
          "spawned",
          "nextId",
          "enemies",
          "arrows",
          "enemyShots",
          "cooldowns",
          "earned",
          "kills",
          "shotTimer",
          "rngState",
          "autoFeverTimer", "pools", "redTimers",
          "wallPulseTimer",
          "bossReward", "fragmentEarned",
        ])
          if (snapshot[key] !== undefined)
            this[key] = structuredClone(snapshot[key]);
        this.hp = D.clamp(this.hp, 1, this.stats.maxHp);
      }
    }
    snapshot() {
      const out = { stage: this.stage, waveVersion: this.waveVersion, rulesVersion:this.rulesVersion };
      if(this.rulesVersion>=18)Object.assign(out,{rankTicket:this.rankTicket,oxidationShape:this.oxidationShape,sentinelTimer:this.sentinelTimer,sentinelShots:structuredClone(this.sentinelShots)});
      if(this.legacyLevels)out.legacyLevels=this.legacyLevels;
      for (const key of [
        "hp",
        "mode", "initialMaxHp", "damageTaken", "summonedTotal", "summonKills", "killedIndices", "killedSummons",
        "time",
        "spawned",
        "nextId",
        "enemies",
        "arrows",
        "enemyShots",
        "cooldowns",
        "earned",
        "kills",
        "shotTimer",
        "rngState",
          "autoFeverTimer", "pools", "redTimers",
          "wallPulseTimer",
          "bossReward", "fragmentEarned",
      ])
        out[key] = structuredClone(this[key]);
      return out;
    }
    save() {
      if (this.state === "running" || this.state === "paused")
        this.profile.battle = this.snapshot();
      const saved=D.Save.write(this.profile);
      if(!saved&&this.mode==='endless'&&this.state==='running'){this.state='paused';this.shooting=false;this.emit('saveFailure');}
      return saved;
    }
    pause() {
      if (this.state !== "running") return;
      this.state = "paused";
      this.emit("pause");
      this.shooting = false;
      this.save();
    }
    resume() {
      if (this.state === "paused") this.state = "running";
    }
    effect(type, x, y, radius, color) {
      if (this.effects.length >= 160) {
        if (!["fire","ice","fever","summon","wallPulse","defensePulse"].includes(type)) return;
        // Keep visible spell feedback; capped particles never cap damage/progression.
        this.effects.shift();
      }
      this.effects.push({
        type,
        x,
        y,
        radius,
        color,
        life: type === "ice" ? 1.1 : type === "lightning" ? 0.55 : 0.6,
        maxLife: type === "ice" ? 1.1 : type === "lightning" ? 0.55 : 0.6,
      });
    }
    text(value, x, y, color = "#e8d6a7") {
      if (this.texts.length >= 55) return;
      this.texts.push({ value, x, y, color, life: 0.85 });
    }
    resistance(e,message){
      this.resistanceTimes ||= {};const key=e.type+message;
      if(this.time<(this.resistanceTimes[key]??-10)+3)return;this.resistanceTimes[key]=this.time;
      this.text(message,e.x,e.y-e.radius-15,"#a9cbd5");this.emit("resist");
    }
    hurtEnemy(e, damage, knock = 0, critical = false, magic = false, quiet = false, damageKind = magic ? D.Damage.ABILITY : D.Damage.ANTIBODY, source = "") {
      if (e.dead) return;
      if(!D.acceptsDamage(e,damageKind)){this.resistance(e,"Imune a habilidades");D.knockback(e,knock);return;}
      if(knock&&e.type==="anchor")this.resistance(e,"Imune a repulsão");
      else if(knock&&(D.isBossEnemy(e)||e.type==="brute"))this.resistance(e,"Resiste à repulsão");
      if(!Number.isFinite(damage)||damage<0)return;
      e.hp = Math.max(0,e.hp-damage);
      e.flash = 0.1;
      D.knockback(e,knock);
      if (!quiet) this.effect("hit", e.x, e.y, 14, critical ? "#fff5a0" : "#f8cb82");
      if (!quiet && (critical || magic || e.hp <= 0))
        this.text(
          Math.round(damage) + (critical ? "!" : ""),
          e.x,
          e.y - e.radius,
          critical ? "#fff0a5" : "#fff1dc",
        );
      if (!quiet) this.emit("hit", { critical });
      if (e.hp <= 0) {
        e.dead = true;
        if(this.rulesVersion>=12){if(e.freeze>0&&D.hasRed(this.profile,"cryoHeal"))this.heal(1);if(source==="fever"&&D.hasRed(this.profile,"thermoHeal"))this.heal(5);}
        if (this.effects.length < 160)
          this.effects.push({
            type: "fall",
            x: e.x,
            y: e.y,
            radius: e.radius,
            color: "#dfb79a",
            life: 0.4,
            maxLife: 0.4,
            enemy: { ...e, flash: 0, freeze: 0, stun: 0, hp: e.maxHp },
          });
        if(e.summoned){this.summonKills++;this.killedSummons.push(e.summonIndex);}
        else{this.kills++;this.killedIndices.push(e.scheduleIndex);}
        this.profile.kills++;
        if(this.profile.fragments&&this.random()<.10){D.FragmentEconomy.credit(this.profile,1);this.fragmentEarned=(D.Economy.amount(this.fragmentEarned)+1n).toString();this.text("+1 Fragmento",e.x,e.y-65,"#b9d6ac");}
        let reward=e.summoned?0:e.gold;
        const special=D.CONFIG.bossRewards[this.stage];
        if(!e.summoned&&this.mode==='normal'&&special&&D.isBossEnemy(e)&&!this.profile.rewardedBosses.includes(this.stage)){
          this.profile.rewardedBosses.push(this.stage);reward=special;this.bossReward=String(special);
        }
        D.Economy.credit(this.profile,reward);this.earned=(D.Economy.amount(this.earned)+BigInt(reward)).toString();
        this.effect(
          "death",
          e.x,
          e.y,
          e.radius * 1.4,
          e.type === "imp" ? "#ff8d65" : "#b3cc92",
        );
        if(reward)this.text("+"+reward,e.x,e.y-45,"#edc477");
        this.emit("kill", e);
        if (reward > 1) {
          // Persist flag, gold and the killed entity in ONE active-profile write.
          this.save();
          this.emit("bossReward", reward);
        }
      }
    }
    hurtWall(damage, y = 350) {
      if (this.state !== "running") return;
      if(!Number.isFinite(damage)||damage<=0)return;
      const received=Math.min(this.hp,damage);this.damageTaken+=received;this.hp-=received;
      this.effect("wallPulse", D.CONFIG.wallX, y, 65, "#f47765");
      this.text(
        "-" + Math.round(damage),
        D.CONFIG.wallX + 20,
        y - 20,
        "#ff9b86",
      );
      this.shake = 6;
      this.emit("wall", damage);
      if(this.hp>0&&this.hp/this.initialMaxHp<.3&&!this.criticalWarned){this.criticalWarned=true;this.text("Integridade crítica",230,330,"#ffa6ab");this.emit("criticalWall");}
      if (this.hp <= 0) this.finish(false);
    }
    fire() {
      const c = D.CONFIG.arrow,
        angle = Math.atan2(
          this.aim.y - D.CONFIG.origin.y,
          Math.max(30, this.aim.x - D.CONFIG.origin.x),
        );
      const count = (this.stats.arrows + (this.random() < this.stats.extraArrowChance ? 1 : 0))*(this.stats.arrowFactor||1)+(this.stats.specialArrows||0);
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * c.spread,
          a = angle + offset;
        this.arrows.push({
          x: D.CONFIG.origin.x + Math.cos(a) * 38,
          y: D.CONFIG.origin.y + Math.sin(a) * 38,
          vx: Math.cos(a) * c.speed,
          vy: Math.sin(a) * c.speed,
          life: 2,
          damage: this.stats.damage,
          remaining:
            this.resolvePiercing(),
          hitIds: [],
        });
      }
      this.emit("shoot");
    }
    resolvePiercing(){
      const rolled=this.stats.piercing+(this.random()<this.stats.pierceChance?1:0);
      return (this.stats.pierceFactor===2?Math.max(1,2*rolled):rolled)+(this.stats.specialPiercing||0);
    }
    nextThermalInterval(){const c=D.CONFIG.thermal;return c.min+this.random()*(c.max-c.min);}
    spellCooldown(key){return this.rulesVersion===9?D.CONFIG.legacyCooldowns[key]:D.CONFIG.spells[key].cooldown*(this.rulesVersion>=12&&D.hasRed(this.profile,{fire:"coolFire",ice:"coolIce",lightning:"coolFever"}[key])?.8:1);}
    random() {
      this.rngState = (Math.imul(this.rngState, 1664525) + 1013904223) >>> 0;
      return this.rngState / 4294967296;
    }
    cast(key,x,y,automatic=false){
      const s=D.battleSpellStats(this,key);
      if(!s||this.state!=="running"||(!automatic&&this.cooldowns[key]>0)||automatic&&!((key==="lightning"&&this.stats.bow.thermal&&this.rulesVersion>=10)||(this.rulesVersion>=12&&D.hasRed(this.profile,{fire:"autoFire",ice:"autoIce",lightning:"autoFever"}[key]))))return false;
      if(key!=="lightning"&&(!Number.isFinite(x)||!Number.isFinite(y)||x<D.CONFIG.wallX||x>1200||y<80||y>625))return false;
      if(!automatic)this.cooldowns[key]=this.spellCooldown(key);
      if(key==="ice"){
        const roll=chance=>chance>=1||(chance>0&&this.random()<chance);
        const propagate=roll(s.propagation),duration=s.freeze*(roll(s.doubleDuration)?2:1);
        this.effect("ice",x,y,s.radius,s.color);
        for(const e of this.enemies){if(e.dead)continue;const inside=Math.hypot(e.x-x,e.y-y)<=s.radius;
          if(inside||propagate)e.freeze=Math.max(e.freeze,inside?duration:duration/3);
        }
        if(propagate){this.effect("propagation",600,350,520,s.color);}
        if(propagate)this.emit("propagation",{duration});
      }else if(key==="lightning"){
        this.effect("fever",600,350,0,s.color);
        for(const e of this.enemies){if(e.dead)continue;const percent=(D.isBossEnemy(e)?s.bossPercent:s.commonPercent)*(this.mode==='hard'?.5:1);this.hurtEnemy(e,e.maxHp*percent,s.knockback||0,false,true,false,D.Damage.ABILITY,"fever");}
      }else{
        this.applySpell(key,x,y,s);
        const extras=D.rollProgression(s.extra,()=>this.random());
        for(let i=0;i<extras;i++)this.applySpell(key,D.CONFIG.wallX+this.random()*(1200-D.CONFIG.wallX),80+this.random()*545,s);
      }
      this.shake=key==="fire"?7:3;this.emit(automatic?(key==="lightning"?"autoFever":"autoSpell"):"spell",key);this.save();return true;
    }
    applySpell(key,x,y,s){
      this.effect(key,x,y,s.radius,s.color);
      if(this.rulesVersion>=12&&D.hasRed(this.profile,"residue"))this.pools.push({x,y,radius:s.radius,life:3});
      for(const e of this.enemies)if(!e.dead&&Math.hypot(e.x-x,e.y-y)<=s.radius)this.hurtEnemy(e,s.damage,s.knockback||0,false,true);
    }
    updateSummons(boss,dt,blocked=false){
      const c=D.CONFIG.finalBoss;
      if(boss.dead||this.summonedTotal>=c.maxTotal)return;
      const delay=this.summonedTotal===0?c.firstDelay:c.interval;
      boss.summonTimer=Math.min(delay,boss.summonTimer+dt);
      if(blocked||boss.freeze>0||boss.stun>0||boss.summonTimer+1e-9<delay)return;
      const alive=this.enemies.filter(e=>e.summoned&&!e.dead).length;
      if(alive+c.count>c.maxAlive||this.summonedTotal+c.count>c.maxTotal)return;
      boss.summonTimer=0;
      for(let i=0;i<c.count;i++){
        const index=this.summonedTotal++,type=c.types[index%c.types.length];
        const e=D.createEnemy(type,this.stage,D.clamp(boss.y+(i?50:-50),132,554),this.nextId++,this.mode,true,this.rulesVersion);
        e.x=Math.min(1235,boss.x+95);e.summonIndex=index;this.enemies.push(e);this.effect("summon",e.x,e.y,55,"#c6f9ad");
      }
      this.emit("summon",c.count);this.save();
    }
    objectivesComplete(){return this.spawned===this.schedule.length&&this.kills===this.schedule.length&&!this.enemies.some(e=>!e.dead);}
    finish(victory){
      if(this.state!=="running"||(victory&&(this.mode==='endless'||!this.objectivesComplete())))return false;
      this.state=victory?"victory":"defeat";this.shooting=false;
      const previous=this.profile.ratings[this.stage-1];let rating=0,yellow=0,red=0,hardUnlocked=false;
      if(victory){
        if(this.mode==='normal'){
          rating=this.damageTaken===0?3:this.damageTaken<=this.initialMaxHp*.4?2:1;
          yellow=Math.max(0,rating-previous);this.profile.ratings[this.stage-1]=Math.max(previous,rating);
          this.profile.yellow.earned+=yellow;this.profile.yellow.available+=yellow;hardUnlocked=previous<3&&rating===3;
          this.profile.completed=this.profile.ratings.flatMap((n,i)=>n?[i+1]:[]);
          this.profile.highestUnlocked=Math.max(this.profile.highestUnlocked,Math.min(22,this.stage+1));
          this.profile.campaignCompleted=this.profile.completed.includes(22);this.profile.stage=Math.min(22,this.stage+1);
        }else if(!this.profile.hardWins[this.stage-1]){
          this.profile.hardWins[this.stage-1]=true;red=1;this.profile.red.earned++;this.profile.red.available++;
        }
        this.profile.victories++;
      }
      D.recordEndless118(this);this.profile.battle=null;D.Save.write(this.profile);
      this.emit("finish",{victory,mode:this.mode,rating,previous,yellow,red,hardUnlocked,gold:this.earned,kills:this.kills,summonKills:this.summonKills,stage:this.stage,hp:this.hp,damageTaken:this.damageTaken,initialMaxHp:this.initialMaxHp,campaignCompleted:victory&&this.mode==='normal'&&this.stage===22});return true;
    }
    abandon() {
      this.state = "abandoned";
      this.shooting = false;
      this.profile.battle = null;
      D.Save.write(this.profile);
    }
    updateDefense(dt) {
      this.wallPulseTimer += dt;
      const pulse = this.wallPulseTimer + 1e-9 >= this.stats.wallPulseInterval;
      if (pulse) this.wallPulseTimer = Math.max(0,this.wallPulseTimer - this.stats.wallPulseInterval);
      let contact = false;
      for (const e of this.enemies) {
        if (e.dead || !D.wallContact(e)) continue;
        contact = true;
        if (this.stats.wallDamage) this.hurtEnemy(e, this.stats.wallDamage * dt, 0, false, false, true,D.Damage.BARRIER);
        if (pulse && !e.dead){
          if(e.type==='anchor')this.resistance(e,'Imune a repulsão');
          else if(D.isBossEnemy(e)||e.type==='brute')this.resistance(e,'Resiste à repulsão');
          D.knockback(e,10);
        }
      }
      if (pulse && contact) {
        this.effect("defensePulse",D.CONFIG.wallX,350,125,"#b2dbbd");
        this.emit("wallPulse");
      } else if (contact && this.stats.wallDamage && Math.floor(this.time*2) !== Math.floor((this.time-dt)*2)) {
        this.effect("defensePulse",D.CONFIG.wallX,350,45,"#9dbb94");
      }
    }
    update(dt) {
      if (this.state !== "running") return;
      if(!Number.isFinite(dt)||dt<=0)return;
      if(this.mode==='endless'&&dt>.05){for(let left=dt;left>1e-9&&this.state==='running';left-=.05)this.update(Math.min(left,.05));return;}
      dt = Math.min(dt, 0.05);
      this.time += dt;
      if(this.mode==='endless'&&!this.endless.numericSafe(Math.floor(this.time)+1)){this.time-=dt;this.pause();this.emit("numericLimit");return;}
      this.shake = Math.max(0, this.shake - dt * 25);
      for (const k in this.cooldowns){
        const before=this.cooldowns[k];this.cooldowns[k] = before-dt<1e-9?0:before-dt;
        if(before>0&&this.cooldowns[k]===0)this.emit("ready",k);
      }
      let autoFeverDue=false;
      if(this.autoFeverTimer!==null){
        this.autoFeverTimer-=dt;
        if(this.autoFeverTimer<=1e-9){this.autoFeverTimer=this.nextThermalInterval();autoFeverDue=true;}
      }
      while (
        this.spawned < this.schedule.length &&
        this.schedule[this.spawned].at <= this.time
      ) {
        const entry = this.schedule[this.spawned++],
          enemy = D.createEnemy(entry.type, this.stage, entry.y, this.nextId++,this.mode,false,this.rulesVersion);
        enemy.scheduleIndex=this.spawned-1;
        if(this.mode==='endless')this.endless.scale(enemy,entry.second);
        this.enemies.push(enemy);
        if (entry.type === "boss" || entry.type === "dragon")
          this.emit("boss", enemy);
      }
      if(autoFeverDue)this.cast("lightning",undefined,undefined,true);
      this.shotTimer -= dt;
      if (this.shooting) {
        // Keep cadence stable at 30/60/144 FPS, including upgraded weapons.
        let shots = 0;
        while (this.shotTimer <= 0 && shots++ < 12) {
          this.fire();
          this.shotTimer += this.stats.interval;
        }
      } else this.shotTimer = Math.max(0, this.shotTimer);
      this.updateRed(dt);
      this.updateDefense(dt);
      if(this.rulesVersion>=18)this.updateSentinel(dt);
      D.updateEnemies(this, dt);
      if (this.state !== "running") return;
      const grid = new Map(),
        cell = 128,
        margin = 64;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const key = Math.floor(e.x / cell) + "," + Math.floor(e.y / cell);
        if (!grid.has(key)) grid.set(key, []);
        grid.get(key).push(e);
      }
      for (const a of this.arrows) {
        const nx = a.x + a.vx * dt,
          ny = a.y + a.vy * dt;
        const candidates = [];
        for (
          let gx = Math.floor((Math.min(a.x, nx) - margin) / cell);
          gx <= Math.floor((Math.max(a.x, nx) + margin) / cell);
          gx++
        )
          for (
            let gy = Math.floor((Math.min(a.y, ny) - margin) / cell);
            gy <= Math.floor((Math.max(a.y, ny) + margin) / cell);
            gy++
          )
            candidates.push(...(grid.get(gx + "," + gy) || []));
        const hits = [];
        for (const e of candidates) {
          if (e.dead || a.hitIds.includes(e.id)) continue;
          const t = D.segmentHit(
            a.x,
            a.y,
            nx,
            ny,
            e.x,
            e.y,
            e.radius + D.CONFIG.arrow.radius,
          );
          if (t !== null) hits.push({ e, t });
        }
        hits.sort((a, b) => a.t - b.t);
        for (const { e: closest } of hits) {
          if (closest.dead) continue;
          const crit = this.random() < this.stats.critical;
          this.hurtEnemy(
            closest,
            a.damage * (crit ? this.stats.criticalMultiplier : 1),
            this.stats.knockback,
            crit,
          );
          a.hitIds.push(closest.id);
          if (a.remaining <= 0) {
            a.life = 0;
            break;
          }
          a.remaining--;
        }
        a.x = nx;
        a.y = ny;
        a.life -= dt;
      }
      this.arrows = this.arrows.filter(
        (a) => a.life > 0 && a.x < 1270 && a.y > -30 && a.y < 730,
      );
      for (const shot of this.enemyShots) {
        shot.x += shot.vx * dt;
        shot.life -= dt;
        if (shot.x <= D.CONFIG.wallX) {
          shot.life = 0;
          this.hurtWall(shot.damage, shot.y);
          this.effect("fire", D.CONFIG.wallX, shot.y, 32, "#a7e779");
          if (this.state !== "running") return;
        }
      }
      this.enemyShots = this.enemyShots.filter((s) => s.life > 0);
      this.enemies = this.enemies.filter((e) => !e.dead);
      for (const fx of this.effects) fx.life -= dt;
      this.effects = this.effects.filter((f) => f.life > 0);
      for (const t of this.texts) {
        t.life -= dt;
        t.y -= dt * 27;
      }
      this.texts = this.texts.filter((t) => t.life > 0);
      this.saveTimer += dt;
      if (this.saveTimer > 2) {
        this.saveTimer = 0;
        this.save();
      }
      if (this.spawned === this.schedule.length && !this.enemies.length)
        this.finish(true);
    }
  }
  D.Battle = Battle;
})(window.Defender);
