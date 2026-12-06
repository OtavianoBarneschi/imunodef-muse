(function (Cinema) {
  'use strict';

  const seenKey = 'imunodef-intro-seen';
  let active = false;

  function firstExperience(saveKey) {
    try {
      const status = localStorage.getItem(seenKey);
      if (status !== null) return status === 'pending';
      if (localStorage.getItem(saveKey) !== null) return false;
      localStorage.setItem(seenKey, 'pending');
      return true;
    } catch {
      return true;
    }
  }

  function claim() {
    try {
      if (localStorage.getItem(seenKey) === '1') return false;
      localStorage.setItem(seenKey, '1');
    } catch { /* Storage can be disabled. The current session still plays only once. */ }
    return true;
  }

  function play(host, { replay = false, finish = () => {} } = {}) {
    if (active) return false;
    const film = Cinema.film;
    const dialog = document.createElement('dialog');
    dialog.className = 'intro-film';
    dialog.setAttribute('aria-label', film.title);
    dialog.innerHTML = '<canvas aria-hidden="true"></canvas>' +
      '<div class="intro-shade" aria-hidden="true"></div>' +
      '<button class="intro-skip" type="button" autofocus>' + (replay ? 'Fechar' : 'Pular intro') +
      '<span aria-hidden="true">' + (replay ? '×' : '››') + '</span></button>' +
      '<div class="intro-caption"><img src="assets/update129/logo.png" alt="IMUnoDEF" hidden>' +
      '<p aria-live="polite" aria-atomic="true"></p></div><div class="intro-progress" aria-hidden="true"></div>';
    const canvas = dialog.querySelector('canvas');
    const context = canvas.getContext('2d', { alpha: false });
    if (!context || !dialog.showModal) return false;

    host.append(dialog);
    try { dialog.showModal(); } catch { dialog.remove(); return false; }
    active = true;
    const button = dialog.querySelector('button');
    button.focus({ preventScroll: true });
    const caption = dialog.querySelector('p');
    const logo = dialog.querySelector('img');
    const progress = dialog.querySelector('.intro-progress');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const audio = window.Defender?.Audio;
    const readyBy = performance.now() + 850;
    let ready = false;
    let firstFrame, animation, lastBeat, nextCue = 0;
    let width = 0, height = 0, resolution = 1;

    function measure() {
      width = dialog.clientWidth;
      height = dialog.clientHeight;
      resolution = Math.min(devicePixelRatio || 1, 1.5, 1650 / Math.max(width, height, 1));
      canvas.width = Math.max(1, Math.round(width * resolution));
      canvas.height = Math.max(1, Math.round(height * resolution));
      context.setTransform(resolution, 0, 0, resolution, 0, 0);
    }

    function close() {
      if (!dialog.open) return;
      cancelAnimationFrame(animation);
      observer.disconnect();
      dialog.close();
      dialog.remove();
      active = false;
      audio?.silence();
      finish();
    }

    function frame(now) {
      if (ready || now >= readyBy) firstFrame ??= now;
      const time = firstFrame === undefined ? 0 : (now - firstFrame) / 1000;
      if (time >= film.duration) return close();
      const beat = Cinema.render(context, width, height, time, reduced.matches);
      if (lastBeat !== beat) {
        caption.textContent = film.lines[beat];
        dialog.dataset.beat = beat + 1;
        lastBeat = beat;
      }
      logo.hidden = time < film.duration - 2.35;
      progress.style.transform = `scaleX(${time / film.duration})`;
      while (film.cues[nextCue]?.[0] <= time) {
        const [at, sample, gain, rate] = film.cues[nextCue++];
        if (time - at < .2) audio?.play(sample, { gain, rate });
      }
      animation = requestAnimationFrame(frame);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(dialog);
    button.onclick = close;
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    measure();
    Cinema.preload().then(() => { ready = true; });
    animation = requestAnimationFrame(frame);
    return true;
  }

  window.IMUnoDEFIntro = { firstExperience, claim, play, get active() { return active; } };
})(window.IMUnoDEFCinema);
