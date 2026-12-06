// Cache the original, hand-drawn creatures. Four animation poses, bounded variants.
// Combat still simulates every enemy and projectile; this only avoids redrawing paths.
(function (D) {
  const paint = D.Renderer.prototype.enemy;
  D.Renderer.prototype.visibleEnemies = function(enemies) {
    // V1.18: retain every real living sprite; the wall composition cache lives
    // in interface118.js and never samples or discards creatures.
    this.crowdMarkers=[];
    return enemies.filter(e=>!e.dead);
  };
  D.Renderer.prototype.enemy = function (c, e, time) {
    this.spriteCache ||= new Map();
    if (this.spriteRevision !== D.Assets.revision || this.spriteStage !== this.stage) {
      this.spriteCache.clear(); this.spriteRevision=D.Assets.revision; this.spriteStage=this.stage;
    }
    const frame = Math.floor((time * 2 + e.phase) % 4),
      frozen = e.freeze > 0,
      stun = e.stun > 0,
      flash = e.flash > 0;
    const attack = e.attack > D.CONFIG.enemies[e.type].attackInterval - 0.2;
    const key = [e.type, e.bossStage||this.stage, frame, +frozen, +stun, +flash, +attack].join(":");
    let sprite = this.spriteCache.get(key);
    if (!sprite) {
      sprite = document.createElement("canvas");
      sprite.width = Math.ceil(Math.max(e.radius * 4.8 + 24,D.enemyArtBox(e,this.stage).width+20));
      sprite.height = Math.ceil(Math.max(e.radius * 4.6 + 24,D.enemyArtBox(e,this.stage).height*1.8+24));
      paint.call(
        this,
        sprite.getContext("2d"),
        {
          ...e,
          x: sprite.width / 2,
          y: sprite.height * 0.58,
          phase: (frame * Math.PI) / 2,
          hp: e.maxHp,
          spriteOnly: true,
        },
        (frame * Math.PI) / 24,
      );
      sprite=D.trimSprite131?.(sprite)||sprite;
      this.spriteCache.set(key, sprite);
    }
    const boss = e.type === "boss" || e.type === "dragon";
    const spriteX=e.x+(sprite.offsetX131??-sprite.width/2),spriteY=e.y+(sprite.offsetY131??-sprite.height*.58);
    if(!boss||!D.drawBossSprite131?.(c,sprite,spriteX,spriteY)){
      if (boss) { c.save(); c.shadowColor = "#f3c384"; c.shadowBlur = 4; }
      c.drawImage(sprite,spriteX,spriteY);
      if (boss) c.restore();
    }
    const game = this.visualGame141;
    const crowd = game && game.enemies.length >= 45;
    const nearAim = crowd && Math.abs(e.x - game.aim.x) < 53 && Math.abs(e.y - game.aim.y) < 44;
    // In dense waves keep local health cues on the target, the frontline and weak enemies.
    if (boss || (e.hp < e.maxHp && (!crowd || nearAim ||
      e.x < D.CONFIG.wallX + 135 || e.hp < e.maxHp * .5))) {
      const width = e.radius * 1.8,
        x = e.x - width / 2,
        y = e.y + e.radius - D.enemyArtBox(e,this.stage).height - 14;
      c.fillStyle = "#0a1420";
      c.fillRect(x - 1, y - 1, width + 2, 5);
      c.fillStyle =
        e.type === "boss" || e.type === "dragon" ? "#df9672" : "#9dad71";
      c.fillRect(x, y, width * Math.max(0, e.hp / e.maxHp), 3);
      if (boss&&!D.drawBossLabel131?.(c,e.x,y-6)) {
        c.font = "bold 11px Segoe UI";
        c.textAlign = "center";
        c.fillStyle = "#ffe0a1";
        c.strokeStyle = "#102031";
        c.lineWidth = 3;
        c.strokeText("CHEFE", e.x, y - 6);
        c.fillText("CHEFE", e.x, y - 6);
      }
    }
  };
  D.cachedEnemy131=D.Renderer.prototype.enemy;
})(window.Defender);
