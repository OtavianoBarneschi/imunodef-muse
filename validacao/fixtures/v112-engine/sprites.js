// Cache the original, hand-drawn creatures. Four animation poses, bounded variants.
// Combat still simulates every enemy and projectile; this only avoids redrawing paths.
(function (D) {
  const paint = D.Renderer.prototype.enemy;
  D.Renderer.prototype.visibleEnemies = function (enemies) {
    this.crowdMarkers = [];
    if (enemies.length <= 600) return [...enemies];
    const buckets = new Map(),
      visible = [];
    for (const e of [...enemies].sort((a, b) => a.x - b.x)) {
      if (e.dead) continue;
      if (e.type === "boss" || e.type === "dragon") {
        visible.push(e);
        continue;
      }
      const key = Math.floor(e.x / 80) + "," + Math.floor(e.y / 65);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(e);
    }
    // Bounded neighbouring cells choose separated REAL sprites. Hidden counts
    // remain exact; this never moves, merges or removes simulation entities.
    const selectedCells = new Map();
    for (const group of buckets.values()) {
      const chosen = [];
      for (const e of group) {
        if (chosen.length >= 5) break;
        const cx = Math.floor(e.x / 80), cy = Math.floor(e.y / 65);
        let clear = true;
        for (let dx = -1; dx <= 1 && clear; dx++)
          for (let dy = -1; dy <= 1 && clear; dy++)
            for (const other of selectedCells.get((cx + dx) + "," + (cy + dy)) || []) {
              const minimum = (e.radius + other.radius) * 0.95;
              if ((e.x - other.x) ** 2 + (e.y - other.y) ** 2 < minimum * minimum) {
                clear = false;
                break;
              }
            }
        if (!clear) continue;
        chosen.push(e);
        const key = cx + "," + cy;
        if (!selectedCells.has(key)) selectedCells.set(key, []);
        selectedCells.get(key).push(e);
      }
      visible.push(...chosen);
      if (group.length > chosen.length)
        this.crowdMarkers.push({
          x: group[0].x + 18,
          y: group[0].y,
          count: group.length - chosen.length,
        });
    }
    return visible;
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
    const key = [e.type, frame, +frozen, +stun, +flash, +attack].join(":");
    let sprite = this.spriteCache.get(key);
    if (!sprite) {
      sprite = document.createElement("canvas");
      sprite.width = Math.ceil(e.radius * 4.4 + 8);
      sprite.height = Math.ceil(e.radius * 4 + 16);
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
      this.spriteCache.set(key, sprite);
    }
    const boss = e.type === "boss" || e.type === "dragon";
    if (boss) { c.save(); c.shadowColor = "#f3c384"; c.shadowBlur = 4; }
    c.drawImage(sprite, e.x - sprite.width / 2, e.y - sprite.height * 0.58);
    if (boss) c.restore();
    if (e.hp < e.maxHp || e.type === "boss" || e.type === "dragon") {
      const width = e.radius * 1.8,
        x = e.x - width / 2,
        y = e.y - e.radius - 22;
      c.fillStyle = "#0a1420";
      c.fillRect(x - 1, y - 1, width + 2, 5);
      c.fillStyle =
        e.type === "boss" || e.type === "dragon" ? "#df9672" : "#9dad71";
      c.fillRect(x, y, width * Math.max(0, e.hp / e.maxHp), 3);
      if (boss) {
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
})(window.Defender);
