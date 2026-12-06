
(function (D) {
  'use strict';

  const tau = Math.PI * 2;
  const bossHud = document.getElementById('boss-hud141');
  const bossPortrait = bossHud.querySelector('img');
  const bossName = bossHud.querySelector('strong');
  const bossTrack = bossHud.querySelector('[role="progressbar"]');
  const bossFill = bossTrack.querySelector('i');
  const bossCount = bossHud.querySelector('.boss-count141');
  const visual = D.Visual120;
  const trailColors = {
    basic: '#a9e7d9', power: '#f8b984', hurricane: '#ace9bf',
    phantom: '#d9b8f5', thermal: '#ffc28e',
  };

  // Normalized positions of the visible socket in each existing illustration.
  const mouths = {
    basic: [.785, .64], power: [.84, .53], hurricane: [.795, .50],
    phantom: [.845, .465], thermal: [.87, .375], sentinel: [.86, .305],
  };

  function cue(renderer, game, type, value) {
    if (!game || game.state !== 'running') return;
    if (type === 'shoot') renderer.shot141 = { game, time: game.time };
    if (type === 'auxShot144') {
      if (renderer.auxShot144?.game !== game) renderer.auxShot144 = { game, shots: new Map() };
      renderer.auxShot144.shots.set(value.id, { angle: value.angle, time: game.time });
    }
    if (type === 'boss') renderer.bossEntry141 = { game, enemy: value, time: game.time };
    if (['spell', 'autoSpell', 'autoFever'].includes(type) && value === 'lightning') {
      renderer.fever141 = { game, time: game.time };
    }
  }

  // Applied once per art/region revision, inside the existing cached background.
  function gradeTissue(c) {
    c.save();
    const z = c.createLinearGradient(0, 0, 0, 700);
    z.addColorStop(0, '#091a2ecc');
    z.addColorStop(.21, '#28182e46');
    z.addColorStop(.56, '#25273822');
    z.addColorStop(.82, '#291b362c');
    z.addColorStop(1, '#101d30c4');
    c.fillStyle = z;
    c.fillRect(0, 0, 1200, 700);

    const rim = c.createLinearGradient(0, 0, 398, 0);
    rim.addColorStop(0, '#0b273bc4');
    rim.addColorStop(.32, '#0b273b9e');
    rim.addColorStop(.56, '#224a5652');
    rim.addColorStop(1, '#224a5600');
    c.fillStyle = rim;
    c.fillRect(0, 0, 398, 700);
    c.restore();
  }

  const tissueColors = { forest: '#ffd0aa', snow: '#b9ebd0', desert: '#b4ddf3', volcano: '#f4a6b0' };
  const vesicles = new Map();
  // Side panels come first, so their movement survives the reduced draw budget.
  const membraneAreas = [
    { x: 160, y: 151, width: 184, height: 364, dx: 12, dy: 3, phase: 0 },
    { x: 982, y: 139, width: 218, height: 386, dx: -14, dy: 4, phase: 1.6 },
    { x: 343, y: 18, width: 513, height: 165, dx: 4, dy: 11, phase: .65 },
    { x: 352, y: 524, width: 492, height: 176, dx: 3, dy: -12, phase: 2.3 },
  ];
  const currents = [
    [189, 241, 87, 0], [1032, 307, 104, 1.8],
    [585, 98, 94, 3.1], [554, 582, 98, 4.7],
  ];

  function prepareMembrane(renderer, image) {
    if (renderer.membraneImage143 === image) return;
    renderer.membraneImage143 = image;
    renderer.membrane143 = image ? membraneAreas.map(area => {
      const { x, y, width, height } = area;
      const surface = document.createElement('canvas');
      surface.width = width;
      surface.height = height;
      const layer = surface.getContext('2d');
      layer.drawImage(renderer.background, x, y, width, height, 0, 0, width, height);
      layer.globalCompositeOperation = 'destination-in';

      // Feather both axes once, so the moving art blends back into the painted tissue.
      for (const [endX, endY] of [[width, 0], [0, height]]) {
        const mask = layer.createLinearGradient(0, 0, endX, endY);
        mask.addColorStop(0, 'transparent');
        mask.addColorStop(.26, '#fff');
        mask.addColorStop(.74, '#fff');
        mask.addColorStop(1, 'transparent');
        layer.fillStyle = mask;
        layer.fillRect(0, 0, width, height);
      }
      return { ...area, surface };
    }) : null;
  }

  function vesicle(region) {
    if (vesicles.has(region)) return vesicles.get(region);
    const sprite = document.createElement('canvas');
    sprite.width = 96;
    sprite.height = 54;
    const c = sprite.getContext('2d');
    c.translate(48, 27);
    c.scale(1, .56);
    const tint = tissueColors[region] || tissueColors.forest;
    const light = c.createRadialGradient(-12, -7, 2, 0, 0, 47);
    light.addColorStop(0, tint + 'b0');
    light.addColorStop(.48, tint + '35');
    light.addColorStop(.72, tint + '69');
    light.addColorStop(1, tint + '00');
    c.fillStyle = light;
    c.fillRect(-48, -48, 96, 96);
    vesicles.set(region, sprite);
    return sprite;
  }

  function paintAmbient(c, game, renderer) {
    const panels = renderer.membrane143;
    if (game.state !== 'running' || visual.reduced || !panels) return;
    const lowBudget = visual.ms > 34;
    c.save();
    const alpha = c.globalAlpha;
    const time = game.time;
    const count = lowBudget ? 2 : panels.length;
    for (let i = 0; i < count; i++) {
      const { x, y, dx, dy, phase, surface } = panels[i];
      const pulse = Math.sin(time * 1.12 + phase);
      c.globalAlpha = alpha * (.82 + .1 * pulse);
      c.drawImage(surface, x + dx * pulse, y + dy * pulse);
    }
    if (!lowBudget) {
      const sprite = vesicle(renderer.regionId);
      for (const [x, y, size, phase] of currents) {
        const flow = time * .65 + phase;
        const sizeNow = size * (1 + .13 * Math.sin(flow + 1.2));
        c.globalAlpha = alpha * (.24 + .06 * Math.sin(flow + .65));
        c.drawImage(sprite, x + Math.sin(flow) * 22, y + Math.cos(flow * .82) * 12,
          sizeNow, sizeNow * .56);
      }
    }
    c.restore();
  }

  function paintDepth(c, game, renderer) {
    renderer.trails141 = 0;
    const entry = renderer.bossEntry141;
    if (entry?.game !== game || visual.reduced || entry.enemy?.dead) return;
    const age = game.time - entry.time;
    if (age < 0 || age > .9) return;
    const y = entry.enemy?.y ?? 350;
    c.save();
    c.globalAlpha = (1 - age / .9) * .54;
    c.strokeStyle = '#ffd59c';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(1200, y, 14 + age * 142, 47 + age * 147, 0, 0, tau);
    c.stroke();
    c.restore();
  }

  // Convert a world direction to the isotropic sprite space used on landscape mobile.
  function projectShot(dx, dy, ratio, length = 38) {
    return {
      angle: Math.atan2(dy, dx * ratio),
      reach: length * Math.hypot(dx * ratio, dy) / (Math.hypot(dx, dy) || 1),
    };
  }

  function shotPulse(age) {
    return visual.reduced ? 0 : Math.max(0, 1 - age / .115);
  }

  function muzzlePulse(c, position, pulse, color, size = 1) {
    if (!pulse) return;
    c.save();
    c.globalAlpha *= pulse * .82;
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(position, 0, (5 + 8 * pulse) * size, (2 + 3 * pulse) * size, 0, 0, tau);
    c.fill();
    c.fillStyle = '#fff5da';
    c.fillRect(position - 3 * size, -size, 7 * size, 2 * size);
    c.restore();
  }

  function paintEmitter(c, id, x, y, shot, renderer) {
    const form = renderer.emitterForm;
    const evolved = form?.anchor && D.Assets.getImage(form.asset);
    const asset = evolved ? form.asset : D.Assets.bows[id];
    if (!D.Assets.getImage(asset)) return false;
    const game = renderer.visualGame141;
    const fire = renderer.shot141;
    const age = game && fire?.game === game ? game.time - fire.time : Infinity;
    const pulse = shotPulse(age);
    const [ax, ay] = evolved ? form.anchor : (mouths[id] || mouths.basic);

    c.fillStyle = '#071d2da8';
    c.beginPath();
    c.ellipse(x - 25, y + 16, 53, 28, 0, 0, tau);
    c.fill();
    D.Assets.draw(c, 'nucleo_secretor', x - 35, y, 99, 99);

    c.save();
    c.translate(x, y);
    c.rotate(shot.angle);
    const mouth = shot.reach - pulse * 5;
    if (evolved && form.aura) {
      // Place the painted ring around the body in sprite space, behind the original recoil.
      const scale = 111 / Math.max(evolved.naturalWidth, evolved.naturalHeight);
      const cx = mouth + (.5 - ax) * evolved.naturalWidth * scale;
      const cy = (.5 - ay) * evolved.naturalHeight * scale;
      const breath = visual.reduced ? 0 : Math.sin((game?.time || 0) * 3);
      c.save();
      c.globalAlpha *= .54 + .12 * breath;
      const size = 122 + 5 * breath;
      D.Assets.draw(c, form.aura, cx, cy, size, size);
      c.restore();
    }
    D.Assets.draw(c, asset, mouth, 0, 111, 111, 0, ax, ay);
    muzzlePulse(c, mouth, pulse, trailColors[id] || trailColors.basic);
    c.restore();
    return true;
  }

  function paintAuxiliary(c, game, aux, renderer) {
    const group = renderer.auxShot144;
    const fire = group?.game === game ? group.shots.get(aux.id) : null;
    const ratio = renderer.mobileRatio126 || 1;
    const worldAngle = fire?.angle ?? 0;
    const shot = projectShot(Math.cos(worldAngle), Math.sin(worldAngle), ratio);
    const pulse = shotPulse(fire ? game.time - fire.time : Infinity);
    const recoil = 4 * pulse;
    c.save();
    c.translate(aux.x, aux.y);
    c.scale(1 / ratio, 1);
    c.rotate(shot.angle);
    D.Assets.draw(c, aux.id, -recoil, 0, 72, 72, 0, .5, .51);
    if (pulse) {
      c.strokeStyle = '#b4ebdb';
      c.globalAlpha = pulse * .35;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(shot.reach, 0);
      c.stroke();
      c.globalAlpha = 1;
      muzzlePulse(c, -recoil, pulse, '#bcf5df', .75);
    }
    c.restore();
  }

  function paintSentinel(c, game, renderer) {
    if (game.rulesVersion < 18 || !game.profile.rewardedBosses.includes(5)) return;
    const asset = 'sentinela129';
    if (!D.Assets.getImage(asset)) D.Assets.load(asset);
    const x = 105;
    // Keep the sentinel visually separate from the lower IgM auxiliary.
    const y = game.state131?.aux.length ? 551 : 463;
    const bolt = game.sentinelShots[0];
    if (bolt) renderer.sentinel144 = { game, x: bolt.x, y: bolt.y };
    const aim = renderer.sentinel144?.game === game ? renderer.sentinel144 : { x: x + 1, y };
    const dx = aim.x - x;
    const dy = aim.y - y;
    const length = Math.hypot(dx, dy) || 1;
    const radius = Math.min(31, length);
    const ratio = renderer.mobileRatio126 || 1;
    const shot = projectShot(dx, dy, ratio, radius);
    const flight = bolt ? D.clamp(1 - bolt.life / .18, 0, 1) : 0;
    const pulse = shotPulse(flight * .18) * Number(!!bolt);
    c.save();
    c.translate(x, y);
    c.scale(1 / ratio, 1);
    c.rotate(shot.angle);
    const mouth = shot.reach - pulse * 4;
    const [ax, ay] = mouths.sentinel;
    D.Assets.draw(c, asset, mouth, 0, 92, 92, 0, ax, ay);
    muzzlePulse(c, mouth, pulse, '#f7dda0', .8);
    if (bolt) {
      const distance = length * (shot.reach / (radius || 1));
      const tip = shot.reach + (distance - shot.reach) * flight;
      c.beginPath();
      c.moveTo(tip - 12, 0);
      c.lineTo(tip, 0);
      c.lineTo(tip + 7, -6);
      c.moveTo(tip, 0);
      c.lineTo(tip + 7, 6);
      c.lineWidth = 3;
      c.strokeStyle = '#e4d8aa';
      c.stroke();
    }
    c.restore();
  }

  function paintTrail(c, id, renderer) {
    if (visual.reduced || visual.ms > 27 || renderer.trails141++ >= 34) return;
    const length = id === 'power' ? 34 : id === 'hurricane' ? 22 : 27;
    c.fillStyle = trailColors[id] || trailColors.basic;
    c.globalAlpha = .36;
    c.beginPath();
    c.moveTo(-11, -2.4);
    c.lineTo(-11 - length, 0);
    c.lineTo(-11, 2.4);
    c.fill();
    c.globalAlpha = 1;
  }

  // Prefer threats and critical feedback. Keep the underlying text events intact.
  function combatText(game, renderer) {
    const fever = renderer.fever141;
    const areaBurst = fever?.game === game && game.time - fever.time < .85;
    const tight = areaBurst || game.enemies.length >= 45;
    const budget = tight ? 4 : 10;
    const spacing = tight ? 110 : 64;
    const notable = [];
    const common = [];

    for (let i = game.texts.length - 1; i >= 0; i--) {
      const entry = game.texts[i];
      const text = String(entry.value);
      const important = entry.color !== '#fff1dc' || text.endsWith('!');
      const list = important ? notable : common;
      if (list.length >= (important ? 7 : budget)) continue;
      const exclusion = important ? 38 : spacing;
      if (list.some(other => (
        Math.abs(other.x - entry.x) < exclusion && Math.abs(other.y - entry.y) < 42
      ))) continue;
      list.push(entry);
    }
    return [...common.reverse(), ...notable.reverse()];
  }

  function syncBoss(game) {
    if (!game || game.state !== 'running') {
      bossHud.hidden = true;
      return;
    }
    let boss = null;
    let count = 0;
    for (const enemy of game.enemies) {
      if (enemy.dead || !D.isBossEnemy(enemy)) continue;
      if (!boss || enemy.x < boss.x) boss = enemy;
      count++;
    }
    if (!boss) {
      bossHud.hidden = true;
      return;
    }

    const stage = boss.bossStage || game.stage;
    const name = D.bossName(stage);
    if (bossName.textContent !== name) {
      bossName.textContent = name;
      const portrait = D.Assets.url(D.Assets.bosses[stage]);
      if (portrait) bossPortrait.src = portrait;
      else bossPortrait.removeAttribute('src');
    }
    const health = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
    const percent = String(Math.ceil(health * 100));
    if (bossTrack.getAttribute('aria-valuenow') !== percent) {
      bossFill.style.transform = 'scaleX(' + health + ')';
      bossTrack.setAttribute('aria-valuenow', percent);
    }
    bossCount.hidden = count < 2;
    if (count > 1 && bossCount.textContent !== '×' + count) bossCount.textContent = '×' + count;
    bossHud.hidden = false;
  }

  const oldEffect = D.Renderer.prototype.fx;
  D.Renderer.prototype.fx = function (c, fx) {
    if (fx.type === 'hit') {
      const critical = fx.color === '#fff5a0';
      const age = fx.maxLife - fx.life;
      const duration = critical ? .27 : .16;
      if (age >= duration || !visual.allow(critical)) return;
      const motion = age / duration;
      const size = critical ? 76 : 46;
      const drawn = visual.atlas(c, critical ? 'critical' : 'impact',
        visual.reduced ? .34 : motion, fx.x, fx.y, size, size,
        (1 - motion) * (critical ? .95 : .83), .4);
      if (!drawn || (critical && !visual.reduced && motion < .45)) {
        c.save();
        c.globalAlpha = (1 - motion) * .78;
        c.strokeStyle = critical ? '#ffe3a1' : '#fff0d5';
        c.lineWidth = critical ? 2.5 : 1.5;
        c.beginPath();
        c.arc(fx.x, fx.y, (critical ? 16 : 8) + motion * 17, 0, tau);
        c.stroke();
        c.restore();
      }
      return;
    }
    if (!['fire', 'ice', 'fever', 'biofilmSplit'].includes(fx.type)) {
      return oldEffect.call(this, c, fx);
    }
    if (!visual.allow(true)) return;

    const phase = 1 - fx.life / fx.maxLife;
    if (fx.type === 'fever') {
      const opacity = (1 - phase) * (visual.reduced ? .11 : .21);
      if (!visual.atlas(c, 'heat', visual.reduced ? .35 : phase, 610, 350, 1080, 540, opacity)) {
        c.save();
        c.globalAlpha = opacity;
        D.Assets.draw(c, 'febre_global', 610, 350, 1080, 540);
        c.restore();
      }
      return;
    }
    const fire = fx.type === 'fire';
    const split = fx.type === 'biofilmSplit';
    const radius = fx.radius;
    const art = split ? 'dissolve' : fire ? 'burst' : 'containment';
    const ink = split ? '#f3dcaa' : fire ? '#ffb378' : '#a9e1ed';
    const motion = visual.reduced ? .35 : phase;

    c.save();
    c.globalAlpha = (1 - phase) * (visual.reduced ? .42 : .8);
    c.strokeStyle = ink;
    c.lineWidth = split ? 3.5 : 2.5;
    c.beginPath();
    c.arc(fx.x, fx.y, radius * (fire || split ? .26 + .74 * motion : .99), 0, tau);
    c.stroke();
    c.restore();
    if (!fire && !split) {
      c.save();
      c.globalAlpha = (1 - phase) * .37;
      D.Assets.draw(c, 'redes_neutrofilos_area', fx.x, fx.y, radius * 1.95, radius * 1.95);
      c.restore();
    }
    visual.atlas(c, art, Math.min(.99, motion), fx.x, fx.y, radius * 2, radius * 2,
      (1 - phase) * (visual.reduced ? .22 : fire || split ? .59 : .26));
  };

  D.BattleVisual141 = { event: cue, gradeTissue, prepareMembrane, paintAmbient, paintDepth, projectShot, paintEmitter, paintAuxiliary, paintSentinel, paintTrail, combatText, syncBoss };
})(window.Defender);
