// ImunoDef — i18n mínimo (PT/EN), ícone primeiro.
// Só cobre as strings tocadas pelo lote Muse (skills, desbloqueio,
// reembolso, tooltips, "Como jogar", seletor). O resto do jogo segue em PT
// até ser migrado; nada aqui muda balanceamento nem progressão.
(function (D) {
  'use strict';
  var KEY = 'imunodef-lang';
  var STRINGS = {
    'spell.fire.micro': { pt: 'Dano em 1 alvo', en: 'Damage to 1 target' },
    'spell.ice.micro': { pt: 'Rede que prende', en: 'Net that holds' },
    'spell.lightning.micro': { pt: 'Dano em todos', en: 'Damage to all' },
    'spell.fire.name': { pt: 'Oxidação', en: 'Oxidation' },
    'spell.ice.name': { pt: 'Neutrófilos', en: 'Neutrophils' },
    'spell.lightning.name': { pt: 'Febre', en: 'Fever' },
    'spell.locked': { pt: 'Fase', en: 'Stage' },
    'spell.ready': { pt: 'Pronta', en: 'Ready' },
    'spell.chooseTarget': { pt: 'Escolha o alvo', en: 'Pick a target' },
    'spell.unlock': { pt: 'Nova habilidade', en: 'New ability' },
    'howto.aim': { pt: 'Tiro automático. Mova o mouse para mirar.', en: 'Auto fire. Move the mouse to aim.' },
    'howto.cast': { pt: 'Pressione 1 ou 2 e clique no alvo. 3 age na hora.', en: 'Press 1 or 2, then click a target. 3 acts at once.' },
    'howto.grow': { pt: 'Use seus ganhos para melhorar a defesa.', en: 'Spend your gains to improve the defense.' },
    'refund.all': { pt: 'Reembolsar tudo', en: 'Refund all' },
    'refund.confirm': { pt: 'Confirmar reembolso', en: 'Confirm refund' },
    'tooltip.recovery': { pt: 'Recuperação Imunológica · Nutrientes ×2 por 3 min · após 3 derrotas', en: 'Immune Recovery · Nutrients ×2 for 3 min · after 3 defeats' },
    'tooltip.wallPulse': { pt: 'Pulso da barreira · empurra invasores', en: 'Barrier pulse · pushes invaders back' },
    'tooltip.invaders': { pt: 'Invasores eliminados / total da fase', en: 'Invaders defeated / stage total' },
    'tooltip.immunities': { pt: 'Imunidades · 0 a 3 por fase', en: 'Immunities · 0 to 3 per stage' },
    'tooltip.severe': { pt: 'Infecção Severa · 3 Imunidades na fase', en: 'Severe Infection · 3 Immunities in the stage' },
    'language': { pt: 'Idioma', en: 'Language' }
  };
  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  D.I18N = {
    langs: ['pt', 'en'],
    lang: function () {
      var l = stored();
      return l === 'en' ? 'en' : 'pt';
    },
    setLang: function (l) {
      if (l !== 'pt' && l !== 'en') return;
      try { localStorage.setItem(KEY, l); } catch (e) {}
      document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
      D.I18N.applyStatic();
    },
    t: function (key) {
      var s = STRINGS[key];
      if (!s) return key;
      return s[D.I18N.lang()] || s.pt;
    },
    // Atualiza os textos estáticos que existem no index.html (botões de poder).
    applyStatic: function () {
      var map = { fire: 'spell.fire.name', ice: 'spell.ice.name', lightning: 'spell.lightning.name' };
      document.querySelectorAll('[data-spell]').forEach(function (el) {
        var key = el.dataset.spell;
        var b = el.querySelector('b');
        if (b) b.textContent = D.I18N.t(map[key]).toUpperCase();
        el.setAttribute('aria-label', D.I18N.t(map[key]) + ', ' + (key === 'fire' ? '1' : key === 'ice' ? '2' : '3'));
        el.title = D.I18N.t('spell.' + key + '.micro');
      });
      var hint = document.getElementById('spell-hint');
      if (hint && !document.querySelector('.spell.selected')) {
        hint.textContent = D.I18N.lang() === 'en'
          ? 'AUTO FIRE · MOUSE/TOUCH TO AIM'
          : 'DISPARO AUTOMÁTICO · MOUSE/TOQUE PARA MIRAR';
      }
    }
  };
  document.documentElement.lang = D.I18N.lang() === 'en' ? 'en' : 'pt-BR';
})(window.Defender);
