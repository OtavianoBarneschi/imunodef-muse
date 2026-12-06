(function (D) {
  'use strict';

  const A = D.Assets;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const battles = new WeakMap();
  const classic = {size:256, columns:6, frames:24, area:610, duration:.69, result:.60};
  const cinema = {size:288, columns:8, frames:48, area:670, duration:1.80, result:1.68};
  const styles = {
    5: {color:'#8ad4ae', weight:2.3, cinema:true},
    10:{color:'#f0ae79', weight:2.8},
    16:{color:'#c4b1ee', weight:2.5},
    22:{color:'#ffc999', weight:3.4, cinema:true}
  };
  const authoredArtSize = 348, hold = .038;
  let activeStage;

  const id = stage => 'boss151-' + stage;
  const soundId = stage => 'boss152-' + stage;
  const scene = stage => styles[stage].cinema ? cinema : classic;
  const supports = stage => Object.hasOwn(styles, stage);
  const identity = (game, enemy) => enemy.bossStage || game.stage;
  const easeOut = t => 1 - (1 - t) ** 3;
  for (const stage of Object.keys(styles)) {
    A.registry[id(stage)] = {file:(styles[stage].cinema ? 'chefes152/' : 'chefes151/') + stage + '.webp'};
    D.Audio.manifest[soundId(stage)] = {local:soundId(stage) + '.ogg', fallback:soundId(stage) + '.mp3'};
  }

  function preload(stage) {
    if (!supports(stage)) return;
    if (activeStage !== stage) {
      if (activeStage !== undefined) A.release(id(activeStage));
      activeStage = stage;
    }
    A.load(id(stage));
  }

  function state(game) {
    let entry = battles.get(game);
    if (!entry) {
      entry = {cues:[], finished:null};
      battles.set(game, entry);
    }
    return entry;
  }

  function start(game, enemy, restoredAge = 0) {
    const stage = identity(game, enemy);
    if (!supports(stage)) return false;
    preload(stage);
    const info = state(game);
    const {x,y,radius} = enemy;
    const box = D.enemyArtBox(enemy, stage);
    const art = Math.min(box.width, box.height);
    if (info.cues.length >= 4) info.cues.shift();
    info.cues.push({
      stage, x, y:y + radius - art / 2, art, time:game.time - restoredAge,
      image:A.getImage(id(stage))
    });
    return true;
  }

  function prepare(game) {
    if (game.mode !== 'endless') preload(game.stage);
    const pending = game.biofilmSplit;
    if (pending && !battles.has(game)) {
      const age = D.clamp(D.BIOFILM_DELAY - (pending.at - game.time), 0, D.BIOFILM_DELAY);
      start(game, {type:'boss', bossStage:5, x:pending.x, y:pending.y, radius:D.CONFIG.enemies.boss.radius}, age);
    }
  }

  function timeOf(game, info, now) {
    return game.time + (info.finished === null ? 0 : Math.max(0, now - info.finished));
  }

  function active(game, now) {
    const info = game && battles.get(game);
    if (!info || game.state === 'abandoned' || game.state === 'defeat') return null;
    const time = timeOf(game, info, now);
    const cues = info.cues;
    for (let i = cues.length - 1; i >= 0; i--) {
      if (time - cues[i].time >= scene(cues[i].stage).duration) cues.splice(i, 1);
    }
    return cues.length ? {cues, time, paused:game.state === 'paused'} : null;
  }

  function finish(game, now) {
    const info = battles.get(game);
    if (!info || !info.cues.length) return 0;
    info.finished ??= now;
    const latest = info.cues.at(-1);
    const age = timeOf(game, info, now) - latest.time;
    const holdResult = scene(latest.stage).result;
    const reducedHold = styles[latest.stage].cinema ? .58 : .28;
    return Math.max(0, (motion.matches ? reducedHold : holdResult) - age) * 1000;
  }

  function camera(c, activeFrame, mobile) {
    if (!activeFrame || activeFrame.paused || motion.matches) return;
    const cue = activeFrame.cues.at(-1);
    const age = activeFrame.time - cue.time;
    const trauma = Math.max(0, 1 - age / .155);
    const strength = styles[cue.stage].weight * trauma ** 2 * (mobile ? .62 : 1);
    c.translate(Math.sin(age * 104) * strength, Math.sin(age * 79) * strength * .40);
  }

  function fallback(c, cue, age) {
    if (age >= .37) return;
    const p = easeOut(age / .37);
    c.save();
    c.globalAlpha *= 1 - p;
    A.draw(c, A.bosses[cue.stage], 0, p * 7, cue.art * (1 + .1 * p), cue.art * (1 - .27 * p));
    c.restore();
  }

  function paintOne(c, cue, age, mobile) {
    const reduced = motion.matches;
    const image = cue.image ||= A.getImage(id(cue.stage));
    const {size, columns, frames, area, duration} = scene(cue.stage);
    const isCinema = styles[cue.stage].cinema;
    const center = cue.art * area / authoredArtSize;
    const frameTime = isCinema ? age : reduced ? .19 + age * .72 : Math.max(0, age - hold);
    const frame = Math.min(frames - 1, Math.floor(frameTime / (duration - (isCinema ? 0 : hold)) * frames));
    const squash = reduced || isCinema ? 0 : Math.sin(Math.PI * D.clamp(age / .11, 0, 1)) * .081;
    c.save();
    c.translate(cue.x, cue.y);
    c.scale(mobile ? 1.15 / mobile : 1, mobile ? 1.15 : 1);
    c.scale(1 + squash, 1 - squash * .83);
    if (image) {
      if (reduced) c.globalAlpha *= .78;
      c.drawImage(image, frame % columns * size, Math.floor(frame / columns) * size,
        size, size, -center / 2, -center / 2, center, center);
    } else {
      fallback(c, cue, age);
    }
    // One local contact accent. Wide areas and aim indicators remain readable.
    if (!isCinema && age < .13) {
      const t = age / .13;
      c.globalAlpha = (1 - t) ** 2 * (reduced ? .19 : .51);
      c.strokeStyle = styles[cue.stage].color;
      c.lineWidth = 2.3 - t;
      c.beginPath();
      c.ellipse(-cue.art * .32, cue.art * .07, 5 + 23 * t, 4 + 12 * t, -.20, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  function paint(c, activeFrame, mobile, behind = false) {
    if (!activeFrame) return;
    for (const cue of activeFrame.cues) {
      // The real bacilli must remain in front of the membrane during its longer tail.
      if ((cue.stage === 5) === behind) paintOne(c, cue, Math.max(0, activeFrame.time - cue.time), mobile);
    }
  }

  D.BossDeath151 = {supports, preload, prepare, start, finish, active, camera, paint, soundId};
})(window.Defender);
