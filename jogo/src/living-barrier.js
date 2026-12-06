(function (D) {
  'use strict';

  const height = 700;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const cells = [.105, .240, .369, .499, .628, .761, .891];
  const ids = ['barreira_integra', 'barreira_alerta', 'barreira_critica'];
  const vessels = ['#66ffd2', '#ffc483', '#ff7d5f'];
  const impactLifetime = .48;
  const integrityBlendTime = .095;
  const states = new WeakMap();
  const glows = new Map();
  let blend;
  let backdrop;

  function ease(from, to, value) {
    const t = D.clamp((value - from) / (to - from), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function glow(color) {
    if (glows.has(color)) return glows.get(color);
    const image = document.createElement('canvas');
    image.width = image.height = 64;
    const c = image.getContext('2d');
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, color);
    g.addColorStop(.34, color + '93');
    g.addColorStop(.70, color + '22');
    g.addColorStop(1, color + '00');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    glows.set(color, image);
    return image;
  }

  function update(game) {
    const target = D.clamp(game.hp / game.stats.maxHp, 0, 1);
    let state = states.get(game);
    if (!state) {
      state = {integrity:target, time:game.time, impacts:[]};
      states.set(game, state);
    }
    const dt = Math.max(0, game.time - state.time);
    state.time = game.time;
    state.integrity += (target - state.integrity) * (1 - Math.exp(-dt / integrityBlendTime));
    if (Math.abs(state.integrity - target) < .001 || game.state === 'defeat') state.integrity = target;
    state.impacts.length = 0;
    for (let i = game.effects.length - 1; i >= 0 && state.impacts.length < 3; i--) {
      const fx = game.effects[i];
      if (fx.type === 'wallPulse' && fx.maxLife - fx.life < impactLifetime) state.impacts.push(fx);
    }
    return state;
  }

  function tissue(integrity) {
    const first = ease(.60, .72, integrity);
    const last = 1 - ease(.27, .39, integrity);
    const weights = [first, 1 - first - last, last];
    const primary = weights.indexOf(Math.max(...weights));
    const ready = ids.map(id => D.Assets.getImage(id));
    const images = ready.filter(Boolean);
    if (!images.length) return null;
    if (weights[primary] === 1 || !ready[primary]) return ready[primary] || images[0];
    if (!blend) blend = document.createElement('canvas');
    const {naturalWidth:width, naturalHeight:h} = ready[primary];
    if (blend.width !== width || blend.height !== h) {
      blend.width = width;
      blend.height = h;
    }
    const c = blend.getContext('2d');
    c.clearRect(0, 0, width, h);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < weights.length; i++) {
      if (weights[i] <= 0) continue;
      c.globalAlpha = weights[i];
      c.drawImage(ready[i] || ready[primary], 0, 0, width, h);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    return blend;
  }

  function flow(state, y, reduced) {
    if (reduced) return 0;
    const {time, integrity, impacts} = state;
    const charge = 1 - integrity;
    let offset = Math.sin(time * 1.62 - y * .014) * (2.1 - charge * .61) +
      Math.sin(time * (2.9 + charge) + y * .035) * (.65 + charge * .36);
    for (const fx of impacts) {
      const age = fx.maxLife - fx.life;
      const distance = Math.abs(y - fx.y);
      const front = distance - age * 435;
      const envelope = Math.max(0, 1 - Math.abs(front) / 82) ** 2;
      offset -= envelope * (1 - age / impactLifetime) ** 2 *
        (2.2 + 5.6 * Math.cos(front / 23));
    }
    return offset;
  }

  function membrane(c, image, width, state, aspect, reduced) {
    const right = D.CONFIG.wallX;
    const sw = image.naturalWidth || image.width;
    const sh = image.naturalHeight || image.height;
    if (reduced) {
      c.drawImage(image, right - width, 0, width, height);
      return;
    }

    // Skew neighboring strips through the same shared endpoints for a smooth
    // membrane silhouette and never expose gaps between cells.
    const strips = aspect !== 1 ? 18 : 24;
    const breath = 1 + Math.sin(state.time * 1.76) * .018;
    const sourceScale = sh / height;
    const w = width * breath;
    let y = 0;
    let start = flow(state, y, false);
    for (let i = 1; i <= strips; i++) {
      const endY = Math.round(height * i / strips);
      const end = flow(state, endY, false);
      const h = endY - y;
      c.save();
      c.transform(1, 0, (end - start) / h / aspect, 1, (start - y * (end - start) / h) / aspect, 0);
      c.drawImage(image, 0, y * sourceScale, sw, h * sourceScale, right - w, y, w, h);
      c.restore();
      y = endY;
      start = end;
    }
  }

  function barrierBackdrop() {
    if (backdrop) return backdrop;
    backdrop = document.createElement('canvas');
    backdrop.width = 250;
    backdrop.height = height;
    const c = backdrop.getContext('2d');
    const edge = y => D.CONFIG.wallX - 18 + 9 * Math.sin(y * .016) + 6 * Math.sin(y * .042 + 1.9);

    // Paint the feathered mask once. A horizontal gradient per strip also works
    // in browsers that lack CanvasRenderingContext2D filters.
    for (let y = 0; y < height; y += 2) {
      const center = edge(y + 1);
      const gradient = c.createLinearGradient(center - 24, 0, center + 30, 0);
      gradient.addColorStop(0, '#102f36');
      gradient.addColorStop(.45, '#102f3690');
      gradient.addColorStop(1, '#102f3600');
      c.fillStyle = gradient;
      c.fillRect(0, y, center + 30, 2);
    }

    for (let j = 0; j < 40; j++) {
      const y = (j * 149 + 33) % height;
      const x = edge(y) - 14 + Math.sin(j * 13.4) * 26;
      const g = c.createRadialGradient(x, y, 0, x, y, 20);
      g.addColorStop(0, '#357a7654');
      g.addColorStop(1, '#357a7600');
      c.fillStyle = g;
      c.fillRect(x - 21, y - 21, 42, 42);
    }
    return backdrop;
  }

  function paint(c, game, mobile) {
    const state = update(game);
    const image = tissue(state.integrity);
    if (!image) return false;

    const reduced = motion.matches;
    const aspect = mobile || 1;
    const width = height * (image.naturalWidth || image.width) / (image.naturalHeight || image.height) / aspect;
    const right = D.CONFIG.wallX;
    c.save();
    const backing = barrierBackdrop();
    // Keep the shadow at the edge of the cells on desktop and mobile.
    c.globalAlpha = .72;
    c.drawImage(backing, right - right / aspect, 0, backing.width / aspect, height);
    c.globalAlpha = 1;
    c.beginPath();
    c.rect(0, 0, right, height);
    c.clip();
    membrane(c, image, width, state, aspect, reduced);

    const integrity = state.integrity;
    const tone = integrity > .66 ? 0 : integrity > .33 ? 1 : 2;
    const light = glow(vessels[tone]);
    for (let i = 0; i < cells.length; i++) {
      const y = cells[i] * height;
      const shift = flow(state, y, reduced) / aspect;
      const phase = state.time * (1.55 + (1 - integrity) * .82) - i * .86;
      const nucleus = reduced ? .3 : (.5 + .5 * Math.sin(phase)) ** 2;
      c.globalAlpha = (.045 + .15 * nucleus) * (.77 + .23 * integrity);
      const x = right - width * .51 + shift;
      const travel = reduced ? 0 : Math.cos(phase - .55) * 2.5;
      c.drawImage(light, x - 21 / aspect, y - 12 + travel, 35 / aspect, 24);
      if (!reduced) {
        c.globalAlpha = .16 * nucleus;
        c.drawImage(light, right - width * .29 + shift, y - 19 - travel, 29 / aspect, 36);
      }
    }
    for (const fx of state.impacts) {
      const age = fx.maxLife - fx.life;
      const energy = (1 - age / impactLifetime) ** 2;
      const span = reduced ? 29 : 30 + age * 150;
      c.globalAlpha = energy * (reduced ? .19 : .65);
      c.drawImage(glow('#ff8e6e'), right - width * .51, fx.y - span, width * .56, span * 2);
      if (!reduced) {
        c.globalAlpha = energy * .36;
        c.drawImage(glow('#ffd298'), right - width * .27, fx.y - span * .54, width * .36, span * 1.08);
      }
    }
    c.restore();
    return true;
  }

  D.LivingBarrier = {paint};
})(window.Defender);
