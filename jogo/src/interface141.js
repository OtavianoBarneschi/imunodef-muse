
(function (D) {
  'use strict';

  D.VERSION = 'V1.61';
  const ui = D.UI.prototype;
  const art = (id, className = '') => '<img class="' + className +
    '" src="' + D.Assets.url(id) + '" alt="" draggable="false">';

  function lesson(title, scene, caption) {
    return '<article class="lesson141"><div class="lesson-art141 ' + scene[0] +
      '" aria-hidden="true">' + scene[1] + '</div><h3>' + title + '</h3><p>' + caption + '</p></article>';
  }

  ui.help = function () {
    this.lastView = 'help';
    const shots = art('barreira_integra', 'lesson-wall141') + art('emissor_igg', 'lesson-emitter141') +
      art('anticorpo_igg', 'lesson-shot141') + art('virus_espinhoso', 'lesson-target141') +
      '<span class="lesson-aim141"></span>';
    const skills = art('cisto129', 'lesson-invader141') + art('bacilo129', 'lesson-bacillus141') +
      '<span class="lesson-area141"></span><div class="lesson-skills141">' +
      ['explosao_oxidativa_area', 'neutrofilos_congelamento', 'febre_icone'].map(id => art(id)).join('') + '</div>' +
      '<div class="lesson-micros141">' + ['fire', 'ice', 'lightning'].map(k =>
        '<span><b>' + D.CONFIG.spells[k].name + '</b> ' + D.spellMicro(k) + '</span>').join('') + '</div>';
    const upgrade = '<div class="lesson-gain141">' + art('nutrientes') + '<span aria-hidden="true">→</span>' +
      art('talento_strength') + '<span aria-hidden="true">↗</span></div>';
    const lessons = [
      lesson('Mire', ['lesson-combat141', shots],
        (D.I18N ? D.I18N.t('howto.aim') : 'Tiro automático. Mova o mouse para mirar.')),
      lesson('Use poderes', ['lesson-combat141 lesson-cast141', skills],
        '<span class="keys141"><kbd>1</kbd> ou <kbd>2</kbd> ' + (D.I18N ? D.I18N.t('howto.cast').replace(/^Pressione 1 ou 2 /, '').replace(/^Press 1 or 2, /, '') : 'e clique no alvo. <kbd>3</kbd> age na hora.') + '</span><span class="touch141">Toque para usar. Arraste para mirar.</span>'),
      lesson('Fique mais forte', ['lesson-upgrade141', upgrade], D.I18N ? D.I18N.t('howto.grow') : 'Use seus ganhos para melhorar a defesa.'),
    ];
    this.show(
      '<section class="help-preview141" role="dialog" aria-modal="true" aria-labelledby="help-title141">' +
      '<header><h2 id="help-title141">Como jogar</h2><button class="quiet help-close141" data-action="close-help" aria-label="Fechar ajuda">×</button></header>' +
      '<div class="lessons141">' + lessons.join('') + '</div>' +
      '<footer><button class="quiet intro-replay" type="button">Rever introdução</button>' +
      '<button class="primary" data-action="close-help">Entendi</button></footer></section>',
      'help-screen141'
    );
    const close = this.overlay.querySelector('.help-close141');
    this.overlay.querySelector('.intro-replay').onclick = this.app.replayIntro;
    this.overlay.querySelector('.help-preview141').addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close.click();
    });
    close.focus({ preventScroll: true });
  };

  const home = ui.home;
  ui.home = function (...args) {
    const result = home.apply(this, args);
    const screen = this.overlay.querySelector('.campaign-screen');
    const header = screen?.querySelector('.campaign-header');
    if (!header) return result;

    const help = document.createElement('button');
    help.type = 'button';
    help.className = 'quiet game-button132 map-help141';
    help.setAttribute('aria-label', 'Como jogar');
    help.innerHTML = '<span aria-hidden="true">?</span> <span class="map-help-label141">Como jogar</span>';
    header.querySelector('.release-tag')?.before(help);
    help.onclick = () => this.help();

    const next = screen.querySelector('.stage-node.next-stage:not([hidden])');
    if (next) {
      const label = document.createElement('span');
      label.className = 'next-defense141';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = this.app.profile.battle ? 'Retomar' : 'Próxima';
      next.append(label);
    }
    return result;
  };

  const stagePopup = ui.stagePopup;
  ui.stagePopup = function (...args) {
    const result = stagePopup.apply(this, args);
    const popup = this.overlay.querySelector('.stage-popup');
    if (popup?.querySelector('.popup-boss')) popup.classList.add('boss-brief141');
    return result;
  };

  const shop = ui.shop;
  ui.shop = function (...args) {
    const result = shop.apply(this, args);
    const screen = this.overlay.querySelector('.heroic-talents121');
    if (!screen) return result;
    const nodes = [...screen.querySelectorAll('.family-nodes121 [data-node]')];
    for (const node of nodes) {
      const key = node.dataset.node;
      const level = this.app.profile.levels[key];
      const upgrade = D.CONFIG.upgrades[key];
      node.classList.toggle('invested141', level > 0);
      node.querySelector('.state-mark').textContent = 'Nv. ' + D.format(level) +
        (upgrade.currency === 'gold' ? '' : '/' + upgrade.max);
    }
    const key = this.talentSelection || 'strength';
    const chosen = D.CONFIG.upgrades[key];
    const level = this.app.profile.levels[key];
    const progress = document.createElement('div');
    progress.className = 'talent-progress141';
    progress.textContent = 'Nível ' + D.format(level);
    if (chosen.currency !== 'gold' && Number.isFinite(chosen.max)) {
      const meter = document.createElement('progress');
      meter.max = chosen.max;
      meter.value = level;
      meter.setAttribute('aria-label', 'Progresso do talento');
      progress.append(' / ' + chosen.max, meter);
    }
    screen.querySelector('.inspector h2')?.after(progress);
    return result;
  };

  const emitters = ui.emitters;
  ui.emitters = function (...args) {
    const result = emitters.apply(this, args);
    const root = this.overlay.querySelector('.emitter119');
    if (!root) return result;

    const profile = this.app.profile;
    const selected = root.dataset.emitterId;
    const current = D.stats(profile);
    const sample = D.stats({ ...profile, bow: selected });
    const count = stats => stats.arrows * stats.arrowFactor + (stats.specialArrows || 0);
    const visible = Math.min(3, count(sample));
    const target = root.querySelector('.forge-art');
    const demo = document.createElement('div');
    demo.className = 'shot-demo141';
    demo.style.setProperty('--shot-period', Math.min(1.6, Math.max(.45, sample.interval)) + 's');
    demo.innerHTML = '<div class="shot-flight141" aria-hidden="true">' +
      Array.from({ length: visible }, (_, i) => art(D.Assets.arrows[selected], 'shot-projectile141')
        .replace(' draggable', ' style="--lane:' + (i - (visible - 1) / 2) + '" draggable')).join('') +
      '</div><span>' + D.format(count(sample)) + (count(sample) === 1 ? ' anticorpo garantido' : ' anticorpos garantidos') + ' por disparo</span>';
    target?.after(demo);

    if (selected !== profile.bow) {
      const equippedName = D.CONFIG.bows.find(bow => bow.id === profile.bow).name;
      const stats = [
        ['Dano', current.damage, sample.damage],
        ['Disparos/s', 1 / current.interval, 1 / sample.interval],
        ['Por disparo', count(current), count(sample)],
        ['Integridade', current.maxHp, sample.maxHp],
      ];
      const compare = document.createElement('section');
      compare.className = 'forge-compare141';
      compare.setAttribute('aria-label', 'Comparação com ' + equippedName);
      compare.innerHTML = '<h3>Equipado → selecionado</h3><div>' + stats.map(([label, from, to]) =>
        '<p><small>' + label + '</small><span>' + D.format(from, 2) + ' → <b>' + D.format(to, 2) + '</b></span></p>'
      ).join('') + '</div>';
      root.querySelector('.forge-attributes')?.before(compare);
    }
    const hero = root.querySelector('.forge-hero');
    const equip = hero.querySelector('[data-equip]');
    const overview = document.createElement('div');
    overview.className = 'forge-overview';
    overview.append(...[...hero.children].filter(child => child !== equip));
    hero.prepend(overview);
    return result;
  };

  const result = ui.result;
  ui.result = function (round) {
    const shown = result.call(this, round);
    const scene = this.overlay.querySelector('.outcome');
    if (!scene) return shown;
    const summary = document.createElement('p');
    summary.className = 'round-summary141 reveal rewards';
    const total = round.total ?? D.stageTotal(round.stage);
    summary.innerHTML = '<b>' + D.format(round.kills) + ' / ' + D.format(total) +
      '</b> invasores · <b>' + D.format(Math.max(0, round.hp ?? round.initialMaxHp - round.damageTaken)) +
      ' HP</b> de integridade';
    scene.querySelector('.outcome-rewards').before(summary);
    if (!round.victory) {
      const nutrients = scene.querySelector('.outcome-rewards > div small');
      if (nutrients) nutrients.textContent = 'Nutrientes retidos';
    }
    return shown;
  };

  const endless = ui.endlessMenu;
  ui.endlessMenu = function (...args) {
    const result = endless.apply(this, args);
    const screen = this.overlay.querySelector('.endless-modal');
    if (!screen) return result;
    this.overlay.classList.add('endless-entry141');
    screen.querySelector('.endless-sigil').replaceChildren(
      Object.assign(document.createElement('img'), { src: D.Assets.url('portal_endless'), alt: '' })
    );
    const history = this.app.profile.history;
    const best = Math.max(0, ...['v118', 'v119', 'v131'].map(key => history[key]?.best?.kills || 0));
    const personal = document.createElement('p');
    personal.className = 'endless-personal141';
    personal.textContent = best ? 'Recorde pessoal · ' + D.format(best) + ' invasores' : 'Defenda a barreira pelo máximo de tempo';
    screen.querySelector('.stack').before(personal);
    return result;
  };

  const hud = ui.hud;
  const spells = [...document.querySelectorAll('[data-spell]')];
  const severe = document.getElementById('severe-hud143');
  ui.hud = function (...args) {
    const result = hud.apply(this, args);
    if (this.app.game) {
      for (const button of spells) {
        const key = button.dataset.spell;
        const cooldown = this.app.game.cooldowns[key];
        const recovery = Math.max(0, Math.min(1, 1 - cooldown / this.app.game.spellCooldown(key)));
        button.style.setProperty('--spell-charge141', (recovery * 360).toFixed(1) + 'deg');
      }
    }
    severe.hidden = this.app.game?.mode !== 'hard' || this.app.game.state !== 'running';
    D.BattleVisual141.syncBoss(this.app.game);
    return result;
  };
})(window.Defender);
