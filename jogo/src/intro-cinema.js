(function () {
  'use strict';

  const art = {
    tissue: 'cenarios/pele_ferida.webp',
    bacillus: 'personagens/bacilo_invasor.webp', capsule: 'personagens/bacteria_encapsulada.webp',
    virus: 'personagens/virus_espinhoso.webp', wall: 'barreira/barreira_integra.webp',
    emitter: 'emissores/emissor_igg.webp',
    antibody: 'projeteis/anticorpo_igg.webp',
  };
  const images = new Map();
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const cycle = t => t - Math.floor(t);
  const palette = { ember: '255,145,95', gold: '255,200,120', teal: '114,255,222', venom: '183,234,112' };
  const color = (rgb, a) => `rgba(${rgb},${clamp(a)})`;
  const swarm = [
    ['bacillus', .59, .43, 350, -.22], ['capsule', .80, .32, 180, .33],
    ['virus', .90, .56, 185, -.35], ['bacillus', .98, .20, 140, -.45],
    ['capsule', .72, .65, 126, .16], ['virus', 1.07, .41, 130, .4],
    ['bacillus', .72, .21, 106, -.36], ['capsule', 1.12, .65, 238, -.1],
  ].reverse();
  const particles = Array.from({ length: 54 }, (_, i) => ({
    x: cycle(.618034 * i + .1), y: cycle(.414214 * i + .2),
    depth: .18 + cycle(.73205 * i), phase: i * 1.93,
  }));

  function preload() {
    return Promise.all(Object.keys(art).map(key => {
      if (!images.has(key)) {
        const image = new Image();
        const ready = new Promise(resolve => {
          image.onload = resolve;
          image.onerror = resolve;
        });
        images.set(key, { image, ready });
        image.src = 'assets/' + art[key];
      }
      return images.get(key).ready;
    }));
  }

  class Shot {
    constructor(context, w, h) {
      this.c = context;
      this.w = w;
      this.h = h;
      this.unit = Math.min(w * 1.16, h * 1.82) / 1000;
    }

    backdrop(key, zoom, pan, tint, darkness) {
      const { c, w, h } = this;
      c.fillStyle = '#110c19';
      c.fillRect(0, 0, w, h);
      const img = images.get(key)?.image;
      if (img?.naturalWidth) {
        const scale = Math.max(w / img.width, h / img.height) * zoom;
        const width = img.width * scale, height = img.height * scale;
        c.drawImage(img, (w - width) * pan, (h - height) * .46, width, height);
      }
      c.fillStyle = color(tint, darkness);
      c.fillRect(0, 0, w, h);
    }

    sprite(key, x, y, size, rotation = 0, alpha = 1, height) {
      const img = images.get(key)?.image;
      if (!img?.naturalWidth || alpha <= 0) return;
      const { c, w, h, unit } = this;
      const width = size * unit;
      const drawHeight = height ?? width * img.height / img.width;
      c.save();
      c.globalAlpha = clamp(alpha);
      c.translate(x * w, y * h);
      c.rotate(rotation);
      c.drawImage(img, -width / 2, -drawHeight / 2, width, drawHeight);
      c.restore();
    }

    glow(x, y, radius, tint, alpha) {
      const { c, w, h, unit } = this;
      x *= w;
      y *= h;
      radius *= unit;
      const light = c.createRadialGradient(x, y, 0, x, y, radius);
      light.addColorStop(0, color(tint, alpha));
      light.addColorStop(.41, color(tint, alpha * .38));
      light.addColorStop(1, color(tint, 0));
      c.fillStyle = light;
      c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    drift(t, speed, tint, strength, start, end = particles.length) {
      const { c, w, h, unit } = this;
      c.lineCap = 'round';
      for (let i = start; i < end; i++) {
        const p = particles[i];
        const x = cycle(p.x + t * speed * p.depth) * w;
        const y = cycle(p.y + .017 * Math.sin(t * 1.7 + p.phase)) * h;
        c.strokeStyle = color(tint, strength * p.depth);
        c.lineWidth = Math.max(.6, 2.8 * p.depth * unit);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.max(1, Math.abs(speed) * 105 * p.depth * unit), y - .45);
        c.stroke();
      }
    }

    invaders(t, offset, scale, alpha = 1) {
      for (const [key, x, y, size, tilt] of swarm) {
        const phase = x * 16;
        this.sprite(key, x + offset + Math.cos(phase + t * 2) * .012,
          y + Math.sin(phase + t * 3) * .027, size * scale,
          tilt + Math.sin(t * 2 + phase) * .15, alpha * (size > 250 ? 1 : .84));
      }
    }

    ripple(x, y, t, tint, strength = 1) {
      if (t < 0 || t > 1) return;
      const { c, w, h, unit } = this;
      const radius = (20 + t * 348) * unit;
      const decay = (1 - t) ** 2 * strength;
      this.glow(x, y, 165 + t * 185, tint, decay * .35);
      c.save();
      c.globalCompositeOperation = 'screen';
      for (let i = 0; i < 2; i++) {
        c.strokeStyle = color(tint, decay * (.8 - i * .39));
        c.lineWidth = Math.max(.6, (3.5 - i) * unit);
        c.beginPath();
        c.ellipse(x * w, y * h, radius * (1 + i * .26), radius * (.64 + i * .18), -.2, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
    }

    sparks(x, y, t, tint) {
      if (t < 0 || t > 1) return;
      const { c, w, h, unit } = this;
      c.lineCap = 'round';
      for (let i = 0; i < 25; i++) {
        const angle = i * 2.39996;
        const distance = (20 + 250 * ease(t)) * unit * (.28 + cycle(i * .712));
        const dx = Math.cos(angle) * distance, dy = Math.sin(angle) * distance;
        c.lineWidth = Math.max(.7, 2.2 * unit * (1 - t));
        c.strokeStyle = color(tint, (1 - t) ** 1.8);
        c.beginPath();
        c.moveTo(x * w + dx, y * h + dy);
        c.lineTo(x * w + dx * .73, y * h + dy * .73);
        c.stroke();
      }
    }

    streak(x, y, tail, tint) {
      const { c, w, h, unit } = this;
      const gradient = c.createLinearGradient((x - tail) * w, y * h, x * w, y * h);
      gradient.addColorStop(0, color(tint, 0));
      gradient.addColorStop(.8, color(tint, .47));
      gradient.addColorStop(1, color(tint, .96));
      c.lineCap = 'round';
      c.strokeStyle = gradient;
      c.lineWidth = 5 * unit;
      c.beginPath();
      c.moveTo((x - tail) * w, y * h + tail * h * .13);
      c.lineTo(x * w, y * h);
      c.stroke();
    }
  }

  function defense(s, t, p) {
    const tint = palette.teal;
    const strike = 1.25;
    const impact = t - strike;
    const lead = .73 + .10 * ease(clamp(impact * 1.7));
    const shield = mix(.29, .36, ease(p));
    s.backdrop('tissue', 1.32 - .22 * ease(p), .48 - .18 * p, '9,19,28', .40);
    s.glow(.33, .41, 450, tint, .31);
    s.drift(t, -.043, tint, .38, 0, 32);
    s.invaders(t, lead - .59, .76 - .13 * p);
    s.sprite('wall', shield, .44, 156, -.055, .94, s.h * .94);
    s.sprite('emitter', shield - .14, .43, 264 + 15 * Math.sin(t * 4), -.12, 1);
    const charge = clamp(t / strike);
    s.glow(shield + .015, .42, 145 + charge * 45, tint, .13 + charge * .29);
    for (let i = 0; i < 3; i++) {
      const flight = (t - strike + .53 - i * .16) / .53;
      if (flight >= 0 && flight < 1) {
        const x = mix(shield, lead, flight);
        const y = .415 + i * .07 - flight * .027;
        s.glow(x - .022, y, 107, tint, .53);
        s.streak(x, y, Math.min(x - shield + .006, .15), tint);
        s.sprite('antibody', x, y, 98 - i * 9, -.06 + i * .12);
      }
    }
    s.ripple(lead, .416, impact * .92, tint, .82);
    s.sparks(lead, .416, impact * .93, tint);
    s.drift(t, .10, palette.gold, .46, 32);
  }

  function breach(s, t, p, beat) {
    if (beat === 2) return defense(s, t, p);
    const push = ease(p);
    s.backdrop('tissue', beat ? 1.42 + .18 * push : 1.22 + .18 * push,
      beat ? .92 - .49 * p : .25 + .65 * p, '46,10,29', beat ? .52 : .29);
    s.glow(.82 - .21 * p, .29, 450, beat ? palette.venom : palette.ember, .31);
    s.drift(t, -.09, palette.ember, .58, 0, 31);
    if (beat === 0) {
      s.sprite('wall', .20 - .21 * push, .48, 113, -.15, .72 - .22 * p, s.h * .91);
      s.sprite('bacillus', 1.08 - .31 * push, .38, 142 + p * 12, -.25, .74);
      s.sprite('capsule', 1.20 - .35 * push, .57, 122, .28, .53);
      s.ripple(.78, .33, (t - 1.12) / 1.4, palette.ember, .43);
    } else {
      s.invaders(t, .31 - .47 * push, .94 + p * .46);
      s.sprite('virus', 1.34 - p * .39, .68, 372, -.4 * p, .69);
      s.drift(t, -.32, palette.venom, .72, 31);
    }
  }

  const film = {
    title: 'A primeira brecha', duration: 9.6, cuts: [2.65, 5.75],
    lines: ['Dentro do corpo humano.', 'Microrganismos invadiram.', 'A defesa é sua.'],
    cues: [[1.14, 'wall', .25, .65], [2.65, 'rupture', .31, .85], [7, 'ice', .3, 1.14]],
  };

  function render(context, w, h, time, reducedMotion) {
    const [first, second] = film.cuts;
    const beat = time < first ? 0 : time < second ? 1 : 2;
    const start = [0, first, second][beat];
    const length = [first, second - first, film.duration - second][beat];
    const local = time - start;
    const shot = new Shot(context, w, h);
    const actingTime = reducedMotion ? length * .57 : local;
    breach(shot, actingTime, clamp(actingTime / length), beat);
    if (!reducedMotion) {
      const cut = Math.max(0, 1 - local / .22);
      const tail = clamp((time - (film.duration - .34)) / .34);
      context.fillStyle = color('7,11,20', Math.max(cut * .71, tail * .93));
      context.fillRect(0, 0, w, h);
    }
    return beat;
  }

  window.IMUnoDEFCinema = { film, preload, render };
})();
