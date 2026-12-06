(function (D) {
  const TAU = Math.PI * 2;
  function poly(c, points, fill, stroke = null, width = 1) {
    c.beginPath();
    points.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function ellipse(c, x, y, rx, ry, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
    c.fill();
  }
  function line(c, points, color, width = 2) {
    c.beginPath();
    points.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.stroke();
  }
  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.c = canvas.getContext("2d");
      this.background = document.createElement("canvas");
      this.background.width = 1200;
      this.background.height = 700;
      this.buildFloor(this.background.getContext("2d"));
    }
    buildFloor(c, region = D.region(1)) {
      const rand = D.seeded(87291);
      const palette = {
        forest: ["#261b30", "#563345", "#e78f9e"],
        snow: ["#1c2035", "#393758", "#b5a8e6"],
        desert: ["#30212a", "#664840", "#e9b194"],
        volcano: ["#2c1226", "#622b3a", "#e96e7d"],
      }[region.id];
      const gradient = c.createLinearGradient(0, 0, 1200, 700);
      gradient.addColorStop(0, palette[0]);
      gradient.addColorStop(1, palette[1]);
      c.fillStyle = gradient;
      c.fillRect(0, 0, 1200, 700);
      // Deterministic tissue cells, painted only when the region changes.
      for (let i = 0; i < 105; i++) {
        const x = 180 + rand() * 1060, y = rand() * 700;
        const r = 16 + rand() * 45;
        c.globalAlpha = .1 + rand() * .1;
        ellipse(c, x, y, r * 1.4, r, palette[2]);
        ellipse(c, x - r * .2, y, r * .25, r * .3, palette[0]);
      }
      c.globalAlpha = 1;
      const image = D.Assets.getImage(D.Assets.regions[region.id]);
      if (image) { const s=Math.max(1200/image.naturalWidth,700/image.naturalHeight); c.drawImage(image,(1200-image.naturalWidth*s)/2,(700-image.naturalHeight*s)/2,image.naturalWidth*s,image.naturalHeight*s); }
      const vignette = c.createRadialGradient(640, 340, 210, 630, 350, 750);
      vignette.addColorStop(0, "transparent");
      vignette.addColorStop(1, "rgba(2,10,22,.6)");
      c.fillStyle = vignette;
      c.fillRect(0, 0, 1200, 700);
      D.BattleVisual141.gradeTissue(c);
      D.BattleVisual141.prepareMembrane(this, image);
    }
    tower(c, x, y) {
      c.save(); c.translate(x, y);
      ellipse(c, 0, 0, 40, 44, "#245566");
      ellipse(c, 0, 0, 31, 34, "#3c8790");
      ellipse(c, -5, -4, 16, 19, "#9be1df");
      c.restore();
    }
    bow(c, aim, stats, time) {
      const x = D.CONFIG.origin.x, y = D.CONFIG.origin.y;
      const id = stats?.bow.id || "basic";
      const shot = D.BattleVisual141.projectShot(
        Math.max(30, aim.x - x), aim.y - y, this.mobileRatio126 || 1
      );
      if (D.BattleVisual141.paintEmitter(c, id, x, y, shot, this)) return;
      c.save(); c.translate(x, y);
      ellipse(c, -21, 0, 34, 37, "#17424e");
      c.rotate(shot.angle);
      const color = stats?.bow.color || "#72dfe5";
      ellipse(c, -14, 0, 29, 31, "#2f6d79");
      ellipse(c, -14, 0, 20, 22, color);
      line(c, [[-1,0],[44,0]], "#234c60", 18);
      line(c, [[0,0],[44,0]], color, 8);
      for (const side of [-1,1]) {
        line(c, [[-20,side*15],[3,side*37],[22,side*52]], color, 7);
        ellipse(c, 22, side*52, 7, 7, "#c7f9f0");
      }
      ellipse(c, -16, 0, 9, 11, "#d8ffff");
      c.restore();
    }
    enemy(c, e, time) {
      c.save(); c.translate(e.x, e.y);
      const moving = e.x > (D.CONFIG.enemies[e.type].range || D.CONFIG.wallX + e.radius);
      const walk = e.freeze || e.stun ? 0 : Math.sin(time * (moving ? 12 : 7) + e.phase);
      const art = D.Assets.enemies[e.type] || D.Assets.bosses[e.bossStage||this.stage];
      if (art && D.Assets.getImage(art)) {
        c.fillStyle = "rgba(30,17,34,.36)";
        c.beginPath();
        c.ellipse(0, e.radius * .67, e.radius * .88, e.radius * .31, 0, 0, TAU);
        c.fill();
        c.translate(0,walk*1.4);
        const box=D.enemyArtBox(e,this.stage); D.Assets.draw(c,art,0,e.radius,box.width,box.height,0,.5,1);
        if (e.freeze>0) { c.globalAlpha=.8; D.Assets.draw(c,"estilhacos_congelamento",0,0,e.radius*2.7,e.radius*2.7); c.globalAlpha=1; c.strokeStyle="#9ce5ff"; c.lineWidth=3; c.beginPath(); c.ellipse(0,0,e.radius*1.15,e.radius*1.15,0,0,TAU); c.stroke(); }
        if (e.flash>0) { c.globalAlpha=.3; ellipse(c,0,0,e.radius,e.radius,"#fff0b5"); c.globalAlpha=1; }
        if (e.stun>0) { c.strokeStyle="#ffb0bd"; c.lineWidth=2; c.beginPath(); c.ellipse(0,-e.radius-7,18,5,0,0,TAU); c.stroke(); }
        c.restore(); return;
      }
      c.scale(e.radius / 23, e.radius / 23);
      c.translate(0, walk * 1.4);
      const color = {imp:"#97bf77",hound:"#c783c5",brute:"#63b8a4",caster:"#b7a1da",boss:"#c38d99",dragon:"#dd7f9e"}[e.type];
      const rx = e.type === "imp" || e.type === "brute" ? 26 : 22;
      // Surface receptors and flagella give each original class a distinct silhouette.
      for (let i = 0; i < 10; i++) {
        const a = i * TAU / 10, inner = 19, outer = e.type === "caster" ? 34 : 29;
        line(c, [[Math.cos(a)*inner,Math.sin(a)*inner], [Math.cos(a)*outer,Math.sin(a)*outer + walk]], color, e.type === "hound" ? 3 : 2);
        if (e.type === "hound") ellipse(c,Math.cos(a)*outer,Math.sin(a)*outer,4,4,color);
      }
      ellipse(c, 0, 0, rx, 21, "#182c3a");
      ellipse(c, 0, -1, rx-2, 19, color);
      ellipse(c, -6, -3, 9, 11, "#544373");
      ellipse(c, -8, -6, 3, 4, "#e7caee");
      for (const [x,y] of [[11,6],[-12,9],[10,-10]]) ellipse(c,x,y,3,3,"#d6e3b0");
      if (e.type === "boss" || e.type === "dragon") {
        for (const [x,y] of [[14,-12],[16,12],[-15,14]]) {
          ellipse(c,x,y,9,9,color); ellipse(c,x,y,4,4,"#733c68");
        }
      }
      if (e.freeze > 0) {
        // Lote Muse: rede visível — inimigo preso não se move nem ataca.
        c.strokeStyle = "#9ce5ff"; c.lineWidth = 3;
        c.beginPath(); c.ellipse(0,0,e.radius*1.15,e.radius*1.15,0,0,TAU); c.stroke();
        c.lineWidth = 1.6;
        for (let i=0;i<5;i++) {
          const y=-20+i*10;
          line(c,[[-29,y],[0,y+8],[29,y]],"#9ce5ff",1.6);
        }
      }
      if (e.stun > 0) {
        c.strokeStyle = "#ffb0bd"; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0,-29,19,5,0,0,TAU); c.stroke();
      }
      if (e.flash > 0) ellipse(c,0,0,rx,21,"rgba(255,235,183,.3)");
      c.restore();
    }
    fx(c, fx) {
      const t = 1 - fx.life / fx.maxLife,
        r = fx.radius;
      c.save();
      c.translate(fx.x, fx.y);
      c.globalAlpha = Math.min(1, fx.life * 4);
      if(fx.type==="acid"||fx.type==="residue"){c.fillStyle=fx.type==="acid"?"#a1ff75":"#ffb65c";c.globalAlpha=.4;c.beginPath();c.ellipse(0,0,fx.radius,fx.type==="acid"?245:fx.radius*.7,0,0,TAU);c.fill();c.restore();return;}
      if(fx.type==="propagation"){D.Assets.draw(c,"propagacao_rede",0,0,1000,550);c.restore();return;}
      if(fx.type==="fever"){
        c.globalAlpha=.35*fx.life/fx.maxLife;D.Assets.draw(c,"febre_global",0,0,1080,630);
        c.restore();c.save();c.globalAlpha=Math.max(0,fx.life/fx.maxLife)*.09;c.fillStyle="#ff5977";c.fillRect(D.CONFIG.wallX,0,1200-D.CONFIG.wallX,700);c.restore();return;
      }
      if(fx.type==="summon")c.globalAlpha*=.55;
      if(fx.type==="summon" && D.Assets.draw(c,"invocacao_colonia_alfa",0,0,fx.radius*2,fx.radius*2,t*.1)){c.restore();return;}
      if(fx.type==="summon"){
        c.strokeStyle="#b5f9b7";c.lineWidth=4;c.beginPath();c.arc(0,0,25+t*55,0,TAU);c.stroke();c.font="bold 15px Segoe UI";c.textAlign="center";c.fillStyle="#d7ffd9";c.fillText("INVASORES ADICIONAIS",0,-25);c.restore();return;
      }
      if (["fire", "ice"].includes(fx.type)) {
        c.strokeStyle = fx.color;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(0, 0, r, 0, TAU);
        c.stroke();
        c.beginPath();
        c.arc(0, 0, r, 0, TAU);
        c.clip();
      }
      const art = fx.type==="fire" ? "explosao_oxidativa_area" : fx.type==="ice" ? "redes_neutrofilos_area" : fx.type==="hit" && fx.color==="#fff5a0" ? "impacto_critico" : null;
      if (art && D.Assets.draw(c,art,0,0,r*2,r*2,t*.15)) { c.restore(); return; }
      if (fx.type === "defensePulse") {
        c.strokeStyle = fx.color;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(0,0,8 + t * fx.radius,220,0,-Math.PI/2,Math.PI/2);
        c.stroke();
        c.globalAlpha *= .2;
        c.fillStyle = fx.color;
        c.fillRect(-4,-235,8,470);
      } else if (fx.type === "wallPulse") {
        c.fillStyle = "rgba(255,55,45,.25)";
        c.fillRect(-18, -100, 40, 200);
      } else if (fx.type === "fall") {
        c.globalAlpha = 1 - t;
        c.rotate(-t * 0.8);
        c.scale(1, 1 - t * 0.4);
        this.enemy(c, { ...fx.enemy, x: 0, y: -t * 8 }, 0);
      } else if (fx.type === "arc") {
        line(
          c,
          [
            [-10, -35],
            [8, -17],
            [-8, -5],
            [10, 15],
          ],
          "#e8d9ff",
          3,
        );
      } else if (fx.type === "ice") {
        c.rotate(t * 0.15);
        for (let i = 0; i < 8; i++) {
          const a = (i * TAU) / 8,
            d = r * (0.4 + t * 0.4);
          ellipse(c, Math.cos(a)*d, Math.sin(a)*d, 12, 10, "#9ce5ff");
          ellipse(c, Math.cos(a)*d-3, Math.sin(a)*d, 5, 6, "#4579a1");
        }
        c.strokeStyle = "#a1e8fa";
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(0, 0, r * (0.4 + t * 0.6), r * (0.4 + t * 0.6), 0, 0, TAU);
        c.stroke();
      } else if (fx.type === "fire") {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r * (0.3 + 0.7 * t));
        g.addColorStop(0, "rgba(255,237,165,.85)");
        g.addColorStop(0.3, "rgba(255,150,66,.7)");
        g.addColorStop(0.7, "rgba(230,73,57,.45)");
        g.addColorStop(1, "transparent");
        c.fillStyle = g;
        ellipse(c, 0, 0, r * (0.3 + 0.7 * t), r * (0.3 + 0.7 * t), g);
        for (let i = 0; i < 10; i++) {
          const a = i * 2.4;
          ellipse(
            c,
            Math.cos(a) * r * t,
            Math.sin(a) * r * t,
            5 * (1 - t) + 1,
            9 * (1 - t) + 1,
            "#ffe5a2",
          );
        }
      } else if (fx.type === "hit" || fx.type === "death") {
        for (let i = 0; i < 7; i++) {
          const a = i * 2.4;
          line(
            c,
            [
              [Math.cos(a) * r * t, Math.sin(a) * r * t],
              [Math.cos(a) * r * (t + 0.3), Math.sin(a) * r * (t + 0.3)],
            ],
            fx.color,
            fx.type === "death" ? 3 : 2,
          );
        }
      } else if (fx.type === "claw") {
        for (let i = 0; i < 3; i++)
          line(
            c,
            [
              [i * 8 - 7, -18],
              [i * 8 - 18, 15],
            ],
            fx.color,
            3,
          );
      }
      c.restore();
    }
    paintBarrierFallback(c) {
      for (let y = -20; y < 730; y += 34) {
        ellipse(c, 133, y, 18, 22, "#397f8b");
        ellipse(c, 133, y, 10, 14, "#73cbd0");
        line(c, [[124,y],[105,y+6],[91,y]], "#397f8b", 3);
      }
      for (const y of [137, 557]) this.tower(c, 87, y);
    }
    draw(game, profile, aim, selected, time) {
      const c = this.c;
      const bossDefeats = D.BossDeath151?.active(game, time);
      c.clearRect(0, 0, 1200, 700);
      c.save();
      if (game?.shake && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        c.translate(
          Math.sin(time * 141) * game.shake,
          Math.cos(time * 119) * game.shake * 0.5,
        );
      D.BossDeath151?.camera(c, bossDefeats, this.mobileRatio126);
      const region = D.region(game?.stage || profile.stage);
      this.stage = game?.stage || profile.stage;
      const requestKey = game ? region.id+":"+this.stage : null;
      if (requestKey && this.assetRequestKey !== requestKey) {
        this.assetRequestKey=requestKey; D.Assets.battle(region.id,this.stage);
      }
      if (this.regionId !== region.id || this.floorRevision !== D.Assets.revision) {
        this.floorRevision = D.Assets.revision;
        this.buildFloor(this.background.getContext("2d"), region);
        this.regionId = region.id;
      }
      const emitterForm = D.EmitterForms.get(game?.profile || profile, game?.stats?.bow.id || profile.bow);
      if (this.emitterForm !== emitterForm) {
        this.emitterForm = emitterForm;
        D.Assets.load(emitterForm.asset);
        if (emitterForm.aura) D.Assets.load(emitterForm.aura);
      }
      this.visualGame141 = game;
      c.drawImage(this.background, 0, 0);
      if (game) D.BattleVisual141.paintAmbient(c, game, this);
      const livingBarrier = game && D.LivingBarrier.paint(c, game, this.mobileRatio126);
      if (!livingBarrier) this.paintBarrierFallback(c);
      c.fillStyle = "rgba(12,25,38,.16)";
      c.fillRect(0, 0, 1200, 700);
      if (game) D.BattleVisual141.paintDepth(c, game, this);
      if (game) {
        const visible = this.visibleEnemies(game.enemies);
        for (const marker of this.crowdMarkers) {
          c.fillStyle = "rgba(100,50,53,.35)";
          c.fillRect(marker.x - 32, marker.y - 22, 64, 44);
        }
        D.BossDeath151?.paint(c, bossDefeats, this.mobileRatio126, true);
        this.paintEnemyLayer118(c,game,visible);
        for (const marker of this.crowdMarkers) {
          c.font = "bold 12px Segoe UI";
          c.textAlign = "center";
          c.fillStyle = "#f8dfb6";
          c.strokeStyle = "#102031";
          c.lineWidth = 3;
          c.strokeText("+" + marker.count, marker.x, marker.y - 30);
          c.fillText("+" + marker.count, marker.x, marker.y - 30);
        }
        // Bosses remain identifiable above both crowds and their count labels.
        for (const e of visible)
          if (e.type === "boss" || e.type === "dragon") this.enemy(c, e, game.time);
        D.BossDeath151?.paint(c, bossDefeats, this.mobileRatio126);
        for (const a of game.arrows) {
          const angle = Math.atan2(a.vy, a.vx*(this.mobileRatio126||1));
          c.save();
          c.translate(a.x, a.y);
          if (this.mobileRatio126) c.scale(1/this.mobileRatio126,1);
          c.rotate(angle);
          const id = profile.bow;
          D.BattleVisual141.paintTrail(c, id, this);
          const rotation = id==="power" ? Math.PI/2 : id==="hurricane" ? Math.PI/4 : 0;
          if (!D.Assets.draw(c,D.Assets.arrows[id],-8,0,42,30,rotation)) {
            line(c, [[-28,0],[-8,0],[5,-9]], "#adf1ed", 3);
            line(c, [[-8,0],[5,9]], "#adf1ed", 3);
          }
          c.restore();
        }
        for (const s of game.enemyShots) {
          if(D.drawEnemyShot131?.(c,s))continue;
          const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, 22);
          g.addColorStop(0, "#fff2a5");
          g.addColorStop(0.25, s.type === "dragon" ? "#fc9d54" : "#aed77a");
          g.addColorStop(1, "transparent");
          ellipse(c, s.x, s.y, 22, 22, g);
          line(
            c,
            [
              [s.x, s.y],
              [s.x + 28, s.y],
            ],
            s.type === "dragon" ? "#d87452" : "#7ba86e",
            3,
          );
        }
        for (const fx of game.effects) {
          if (livingBarrier && fx.type === 'wallPulse') continue;
          if (fx.type === 'biofilmSplit' && bossDefeats?.cues.some(cue => cue.stage === 5)) continue;
          this.fx(c, fx);
        }
      }
      if (game) {
        D.draw131?.(c, game, this);
        D.BattleVisual141.paintSentinel(c, game, this);
      }
      this.bow(c, aim, game?.stats||D.stats(profile), time);
      if (game && game.state === "running") {
        const x = aim.x,
          y = aim.y;
        if (selected) {
          const spell = D.battleSpellStats(game,selected),
            r = spell.radius;
          for (const e of this.visibleEnemies(game.enemies)) {
            if (e.dead || e.hp <= 0 || !(selected==='fire'?D.oxidationContains(game,x,y,r,e):Math.hypot(e.x-x,e.y-y)<=r))
              continue;
            c.strokeStyle = spell.color;
            c.lineWidth = 2;
            c.beginPath();
            c.arc(e.x, e.y, e.radius + 5, 0, TAU);
            c.stroke();
          }
          c.fillStyle = spell.color + "1a";
          c.strokeStyle = spell.color + "bb";
          c.lineWidth = 2;
          c.setLineDash([6, 8]);
          c.beginPath();
          c.arc(x, y, r, 0, TAU);
          c.fill();
          c.stroke();
          c.setLineDash([]);
        } else {
          c.strokeStyle = "rgba(225,213,166,.6)";
          c.lineWidth = 1.2;
          c.beginPath();
          c.arc(x, y, 12, 0, TAU);
          c.stroke();
          for (let i = 0; i < 4; i++) {
            const a = (i * TAU) / 4;
            line(
              c,
              [
                [x + Math.cos(a) * 8, y + Math.sin(a) * 8],
                [x + Math.cos(a) * 18, y + Math.sin(a) * 18],
              ],
              "#e4d1a0",
              1.4,
            );
          }
          ellipse(c, x, y, 2, 2, "#e4d1a0");
        }
        const feedback = D.BattleVisual141.combatText(game, this);
        for (const t of feedback) {
          if(D.drawCombatText131?.(c,t))continue;
          c.save();
          c.globalAlpha = Math.min(1, t.life * 2);
          c.font = "bold 17px Georgia";
          c.textAlign = "center";
          c.strokeStyle = "#142130";
          c.lineWidth = 3;
          c.strokeText(t.value, t.x, t.y);
          c.fillStyle = t.color;
          c.fillText(t.value, t.x, t.y);
          c.restore();
        }
      }
      c.restore();
    }
  }
  D.Renderer = Renderer;
})(window.Defender);
