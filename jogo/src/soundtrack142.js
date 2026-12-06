(function (D) {
  'use strict';

  const A = D.Audio;
  const key = 'imunodef-music-v1';
  const ui = D.UI.prototype;
  const tracks = {
    'biologic-love': 'assets/trilha154/biologic-love.mp3',
    'microscopic-discovery': 'assets/trilha154/microscopic-discovery.mp3',
    'immune-response': 'assets/trilha154/immune-response.mp3',
    'microscopic-combat': 'assets/trilha154/microscopic-combat.mp3',
    'organic-defense': 'assets/trilha154/organic-defense.mp3',
    'pulse-of-the-frontier': 'assets/trilha154/pulse-of-the-frontier.mp3',
    'pulse-of-the-frontier-alt': 'assets/trilha154/pulse-of-the-frontier-alt.mp3',
    'infeccao-severa': 'assets/trilha154/infeccao-severa.mp3',
    'microscopic-defenders': 'assets/trilha154/microscopic-defenders.mp3',
    'shadow-protocol': 'assets/trilha154/shadow-protocol.mp3',
    infinito: 'assets/trilha142/infinito.mp3?arranjo=143'
  };
  const normalPlaylist = [
    'microscopic-combat',
    'organic-defense',
    'pulse-of-the-frontier',
    'microscopic-discovery',
    'pulse-of-the-frontier-alt',
    'microscopic-defenders'
  ];
  const players = new Map();
  let volume = .32;
  let player, musicGain, requested;
  let celebration = [];
  let introTimer;
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null && Number.isFinite(Number(saved))) volume = D.clamp(Number(saved), 0, 1);
  } catch {}

  function stopMusic() {
    if (!requested) return;
    player.pause();
    requested = null;
  }

  function severeTrack(stage) {
    return stage % 2 === 0 ? 'shadow-protocol' : 'infeccao-severa';
  }

  function select(app) {
    if (document.hidden || !app || D.Mobile126.blocked && D.Mobile126.entered) return null;
    if (D.Mobile126.active && !D.Mobile126.entered) return 'biologic-love';
    const { game, ui } = app;
    const overlayVisible = ui.overlay.classList.contains('visible');
    const view = ui.settingsContext?.lastView ?? ui.lastView;
    if (overlayVisible && (view === 'result' || view === 'ranking')) return null;
    if (view === 'home' && ui.overlay.querySelector('.stage-popup [data-popup-mode="hard"][aria-pressed="true"]:not([aria-disabled="true"])')) {
      return severeTrack(app.profile.stage);
    }
    if (game?.state === 'running' || (game?.state === 'paused' && view !== 'home')) {
      if (game.mode === 'endless') return 'infinito';
      if (game.mode === 'hard') return severeTrack(game.stage);
      if (D.isBoss(game.stage)) return 'immune-response';
      const earlierBosses = D.CONFIG.campaign.bosses.filter(stage => stage < game.stage).length;
      const normalIndex = game.stage - 1 - earlierBosses;
      return normalPlaylist[normalIndex % normalPlaylist.length];
    }
    // A fase pode ter terminado enquanto a animação de morte do chefe ainda está em cena.
    if (!overlayVisible && (game?.state === 'victory' || game?.state === 'defeat')) return requested;
    return view === 'endless' ? 'infinito' : 'biologic-love';
  }

  function sync(app = window.defenderApp) {
    const track = volume > 0 && A.gestured ? select(app) : null;
    if (app?.ui.lastView !== 'result' || !app.ui.overlay.classList.contains('visible') || document.hidden) stopCelebration();
    if (!track) {
      stopMusic();
      return;
    }
    if (track === requested && !player.paused) return;
    A.unlock();
    const context = A.context;
    if (track !== requested) {
      stopMusic();
      player = players.get(track);
      if (!player) {
        player = new Audio();
        player.preload = 'none';
        player.loop = true;
        player.src = tracks[track];
        // Pausar preserva a posição e o buffer da faixa, inclusive no WebKit.
        players.set(track, player);
        if (context) {
          if (!musicGain) {
            musicGain = context.createGain();
            musicGain.connect(context.destination);
          }
          context.createMediaElementSource(player).connect(musicGain);
        }
      }
      requested = track;
      applyVolume(true);
    }
    // A próxima interação permite tentar de novo se o navegador bloquear a reprodução.
    player.play().catch(() => {});
  }

  function applyVolume(fadeIn = false) {
    if (!player) return;
    if (!musicGain) {
      player.volume = Math.min(1, volume * 1.45);
      return;
    }
    const time = A.context.currentTime;
    const gain = musicGain.gain;
    gain.cancelScheduledValues(time);
    if (fadeIn) gain.setValueAtTime(0, time);
    gain.setTargetAtTime(volume * 1.45, time, fadeIn ? .12 : .055);
  }

  function setVolume(value, app) {
    volume = D.clamp(value, 0, 1);
    try { localStorage.setItem(key, String(volume)); } catch {}
    applyVolume();
    sync(app);
  }

  function duck() {
    if (!musicGain || !requested || player.paused) return;
    const now = A.context.currentTime;
    const gain = musicGain.gain;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(volume * 1.02, now, .025);
    gain.setTargetAtTime(volume * 1.45, now + .49, .15);
  }

  function stopCelebration() {
    const nodes = celebration;
    celebration = [];
    for (const node of nodes) {
      try { node.stop(); } catch {}
    }
  }

  function strike(pitch, start, span, intensity) {
    const context = A.context;
    const frequency = 440 * 2 ** ((pitch - 69) / 12);
    for (const [multiple, ratio] of [[1, 1], [2.01, .21], [3, .09]]) {
      const node = context.createOscillator();
      const gain = context.createGain();
      node.frequency.value = frequency * multiple;
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(intensity * ratio * A.volume, start + .014);
      gain.gain.exponentialRampToValueAtTime(.0001, start + span);
      node.connect(gain).connect(A.master);
      node.onended = () => {
        node.disconnect();
        gain.disconnect();
        celebration = celebration.filter(active => active !== node);
      };
      celebration.push(node);
      node.start(start);
      node.stop(start + span);
    }
  }

  function victory(round) {
    stopMusic();
    stopCelebration();
    if (!A.enabled || !A.volume || !A.gestured || document.hidden) return;
    A.unlock();
    const context = A.context;
    if (!context || context.state !== 'running') return;
    const at = context.currentTime + .045;
    [60, 67, 72].forEach((pitch, i) => strike(pitch, at + i * .105, .29, .19));
    const stars = round.mode === 'normal' ? Math.min(3, Math.max(0, round.rating)) : 0;
    for (let i = 0; i < stars; i++) strike([72, 76, 79][i], at + .69 + i * .28, .23, .34);
    const milestones = Number(!!round.red) + Number(!!round.hardUnlocked) +
      Number(round.mode === 'normal' && (round.previous === 0 && round.stage < 22 || !!round.campaignCompleted));
    for (let i = 0; i < milestones; i++) {
      const cue = at + .77 + stars * .28 + i * .34;
      strike(76, cue, .14, .22);
      strike(84, cue + .11, .19, .23);
    }
  }

  const controls = ui.audioControls;
  ui.audioControls = function () {
    return controls.call(this).replace('</div>', '<label>Música <input data-music-volume142 type="range" min="0" max="100" value="' +
      Math.round(volume * 100) + '" aria-label="Volume da música"></label></div>');
  };
  const bind = ui.bindAudioControls;
  ui.bindAudioControls = function () {
    bind.call(this);
    const music = this.overlay.querySelector('[data-music-volume142]');
    if (music) music.oninput = () => setVolume(Number(music.value) / 100, this.app);
  };

  for (const method of ['show', 'hide']) {
    const original = ui[method];
    ui[method] = function (...args) {
      const result = original.apply(this, args);
      queueMicrotask(() => sync(this.app));
      return result;
    };
  }

  function phase(game) {
    const banner = document.getElementById('phase-intro142');
    const endless = game.mode === 'endless';
    banner.querySelector('strong').textContent = endless ? 'Endless' :
      'Fase ' + String(game.stage).padStart(2, '0') + ' · ' + D.region(game.stage).name;
    banner.querySelector('small').textContent = game.mode === 'hard' ? 'Infecção Severa' :
      endless ? 'Sobrevivência' : D.isBoss(game.stage) ? 'Chefe · Normal' : 'Normal';
    clearTimeout(introTimer);
    banner.hidden = false;
    introTimer = setTimeout(() => { banner.hidden = true; }, 2400);
  }

  function syncFromGesture(event) {
    if (event.isTrusted) sync();
  }

  for (const type of ['pointerdown', 'keydown']) {
    document.addEventListener(type, syncFromGesture, { capture: true, passive: true });
  }
  // Depois da ação do botão, a reprodução ainda pode usar o gesto do jogador.
  document.addEventListener('click', syncFromGesture, { passive: true });
  document.addEventListener('visibilitychange', () => sync());
  D.Soundtrack142 = { sync, phase, duck, victory, stopCelebration, get track() { return requested; } };
})(window.Defender);
