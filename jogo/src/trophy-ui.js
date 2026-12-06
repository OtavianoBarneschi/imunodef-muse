(function (D) {
  'use strict';
  const ui = D.UI.prototype;
  const filters = { all: 'Todas', unlocked: 'Conquistadas', progress: 'Em Andamento' };
  const states = { unlocked: 'Conquistada', progress: 'Em andamento', locked: 'Bloqueada' };
  const symbols = { unlocked: '✓', progress: '◒', locked: '<i class="trophy-lock"></i>' };
  const progressLabels = {
    phases: 'Fases vencidas', bestRating: 'Melhor avaliação', stars: 'Estrelas de campanha',
    hard: 'Fases na Infecção Severa', kills: 'Inimigos eliminados', oxidation: 'Eliminações por ativação',
    network: 'Pico de inimigos imobilizados', fever: 'Alvos afetados por ativação',
    combo: 'Habilidades manuais em até 3 s', talents: 'Recorde de níveis investidos',
    emitters: 'Emissores desbloqueados', nutrients: 'Nutrientes recebidos'
  };
  const art = (key, cls = '') => '<img src="' + D.Assets.url(key) + '" class="' + cls + '" alt="" draggable="false">';
  const bossArt = {
    biofilm: 'boss_biofilme_mae',
    fungal_control: 'boss_colosso_fungico',
    production_end: 'boss_celula_fabrica',
    colony_fall: 'boss_colonia_alfa'
  };
  const trophyArt = (trophy, label = '') => {
    const image = trophy.state === 'sealed' ? 'cadeado' : trophy.id;
    const src = bossArt[image] ? D.Assets.url(bossArt[image]) : 'assets/conquistas/' + image + '.webp';
    return '<img src="' + src + '" alt="' + label + '" draggable="false">';
  };
  const symbol = state => '<span class="trophy-symbol ' + state + '" aria-hidden="true">' + symbols[state] + '</span>';
  const stateLabel = state => '<span class="trophy-state ' + state + '">' + symbol(state) + states[state] + '</span>';

  function details(trophy) {
    if (!trophy) return '<p class="trophy-empty">Escolha outro filtro para procurar uma conquista.</p>';
    if (trophy.state === 'sealed') {
      return '<div class="trophy-glass sealed">' + trophyArt(trophy, 'Conquista selada') + '</div>';
    }
    const label = progressLabels[trophy.metric];
    const meter = label
      ? `<div class="trophy-meter"><label for="trophy-progress">${label} <b>${D.format(trophy.value)} / ${D.format(trophy.goal)}</b></label><progress id="trophy-progress" value="${trophy.value}" max="${trophy.goal}"></progress></div>`
      : trophy.state === 'progress' ? '<p class="trophy-context">Confronto disponível</p>' : '';
    return `<div class="trophy-glass ${trophy.state}">${trophyArt(trophy)}</div><div class="trophy-copy">${stateLabel(trophy.state)}
      <h3 id="trophy-item-title">${trophy.name}</h3><p>${trophy.requirement}</p>${meter}</div>`;
  }

  ui.openTrophies = function (opener, firstId) {
    const dialog = document.createElement('dialog');
    dialog.className = 'trophy-dialog';
    dialog.setAttribute('aria-labelledby', 'trophy-title');
    dialog.innerHTML = `<header class="trophy-header">
      <div><p class="trophy-overline">Conquistas</p><h2 id="trophy-title">Câmara de Troféus</h2></div>
      <span class="trophy-total"></span><button type="button" class="trophy-close" aria-label="Fechar Câmara de Troféus" autofocus>×</button>
      </header><div class="trophy-body">
      <section class="trophy-cabinet" aria-label="Vitrine">
      <div class="trophy-filters" role="group" aria-label="Filtrar conquistas"></div><div class="trophy-sockets"></div></section>
      <section class="trophy-pedestal" aria-live="polite"></section></div>`;
    let filter = 'all';
    const entries = D.Trophies.entries(this.app.profile);
    let selectedId = firstId || this.trophySelection || entries.find(entry => entry.state === 'progress')?.id || entries[0].id;
    const grid = dialog.querySelector('.trophy-sockets');
    const filterGroup = dialog.querySelector('.trophy-filters');
    const pedestal = dialog.querySelector('.trophy-pedestal');
    dialog.querySelector('.trophy-total').innerHTML = '<b>' + entries.filter(entry => entry.state === 'unlocked').length +
      ' / ' + entries.length + '</b> conquistadas';

    function render() {
      const items = entries.filter(trophy => filter === 'all' || trophy.state === filter);
      const current = items.find(trophy => trophy.id === selectedId || 'sealed-' + trophy.slot === selectedId) || items[0];
      selectedId = current?.id;
      filterGroup.innerHTML = Object.entries(filters).map(([key, name]) =>
        `<button type="button" data-trophy-filter="${key}" aria-pressed="${filter === key}">${name}</button>`).join('');
      grid.innerHTML = items.length ? items.map(trophy => {
        const sealed = trophy.state === 'sealed';
        const label = sealed ? 'Conquista selada' : trophy.name + ' · ' + states[trophy.state];
        return `<button type="button" class="trophy-socket ${trophy.state}" data-trophy="${trophy.id}"
          aria-pressed="${selectedId === trophy.id}" title="${label}" aria-label="${label}">${trophyArt(trophy)}${sealed ? '' : symbol(trophy.state)}</button>`;
      }).join('')
        : '<p class="trophy-empty">Nenhuma conquista neste estado.</p>';
      pedestal.innerHTML = details(current);
    }

    dialog.addEventListener('click', event => {
      const filterButton = event.target.closest('[data-trophy-filter]');
      const socket = event.target.closest('[data-trophy]');
      if (filterButton) {
        filter = filterButton.dataset.trophyFilter;
        render();
        filterGroup.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
      } else if (socket) {
        selectedId = socket.dataset.trophy;
        this.trophySelection = selectedId;
        render();
        grid.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
        const bounds = pedestal.getBoundingClientRect();
        const scroll = dialog.getBoundingClientRect();
        if (bounds.bottom > scroll.bottom || bounds.top < scroll.top) pedestal.scrollIntoView({ block: 'nearest' });
      } else if (event.target.closest('.trophy-close')) dialog.close();
    });
    dialog.addEventListener('keydown', event => event.stopPropagation());
    dialog.addEventListener('close', () => {
      dialog.remove();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    });
    render();
    document.getElementById('arena').append(dialog);
    dialog.showModal();
  };

  function button(view, cls) {
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'quiet game-button132 trophy-open ' + cls;
    open.setAttribute('aria-label', 'Câmara de Troféus');
    open.title = 'Câmara de Troféus';
    open.innerHTML = art('emblema_supremo') + '<span>Câmara de Troféus</span>';
    open.onclick = () => view.openTrophies(open);
    return open;
  }

  function newEntries(view) {
    const profile = view.app.profile;
    if (view.trophyProfile !== profile) {
      view.trophyProfile = profile;
      view.knownTrophies = new Set(profile.history.trophies?.unlocked);
      return [];
    }
    if (!D.Save.available || D.Save.rejected) return [];
    const entries = D.Trophies.entries(profile).filter(trophy =>
      trophy.state === 'unlocked' && !view.knownTrophies.has(trophy.id));
    for (const trophy of entries) view.knownTrophies.add(trophy.id);
    return entries;
  }

  function celebrate(view, host, result = false) {
    if (!host) return;
    const earned = newEntries(view);
    if (!earned.length) return;
    if (result) host.closest('.outcome')?.classList.add('trophy-result-earned');
    const plaque = document.createElement('div');
    plaque.className = 'trophy-award' + (result ? ' trophy-award-inline' : '');
    const heading = earned.length === 1 ? 'Nova conquista' : earned.length + ' novas conquistas';
    const title = earned[0].name + (earned.length > 1 ? ' e mais ' + (earned.length - 1) : '');
    plaque.innerHTML = `<button type="button">${trophyArt(earned[0])}<span><small>${heading}</small><b>${title}</b></span></button><span class="trophy-announce" role="status"></span>`;
    const open = plaque.querySelector('button');
    open.onclick = () => view.openTrophies(open, earned[0].id);
    const next = result && host.querySelector('.outcome-unlock, .result-actions, .endless-actions118, .stack');
    if (next) next.before(plaque);
    else host.append(plaque);
    requestAnimationFrame(() => {
      if (plaque.isConnected) plaque.querySelector('[role="status"]').textContent = heading + '. ' + earned.map(trophy => trophy.name).join('. ');
    });
  }

  const home = ui.home;
  ui.home = function (...args) {
    const shown = home.apply(this, args);
    const panel = this.overlay.querySelector('.campaign-header');
    const menu = panel?.querySelector('[data-menu]');
    if (menu) menu.before(button(this, 'trophy-map-open'));
    if (this.app.game?.state !== 'running' && !this.app.profile.battle) {
      celebrate(this, this.overlay.querySelector('.campaign-screen'));
    }
    return shown;
  };

  const menu = ui.menu;
  ui.menu = function (...args) {
    const shown = menu.apply(this, args);
    const stack = this.overlay.querySelector('.settings-modal .stack');
    if (stack) stack.insertBefore(button(this, 'trophy-menu-open'), stack.querySelector('.credits120'));
    return shown;
  };

  for (const view of ['shop', 'emitters']) {
    const original = ui[view];
    ui[view] = function (...args) {
      const shown = original.apply(this, args);
      celebrate(this, this.overlay.querySelector('.live-screen'));
      return shown;
    };
  }

  const result = ui.result;
  ui.result = function (...args) {
    const shown = result.apply(this, args);
    celebrate(this, this.overlay.querySelector('.outcome-content, .result-modal, .endless-modal'), true);
    return shown;
  };
})(window.Defender);
