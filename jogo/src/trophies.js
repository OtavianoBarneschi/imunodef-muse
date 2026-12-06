(function (D) {
  'use strict';

  // IDs are stable across builds, including a future Steam edition.
  const catalog = [
    ['first_defense', 'Primeira Defesa', 'Vencer a primeira fase.', 'phases', 1],
    ['biofilm', 'Quebrando o Biofilme', 'Derrotar o Biofilme-Mãe.', 'boss5', 1],
    ['fungal_control', 'Controle Fúngico', 'Derrotar o Colosso Fúngico.', 'boss10', 1],
    ['production_end', 'Fim da Produção', 'Derrotar a Célula-Fábrica.', 'boss16', 1],
    ['colony_fall', 'Queda da Colônia', 'Derrotar a Colônia Alfa.', 'boss22', 1],
    ['body_protected', 'Corpo Protegido', 'Completar toda a campanha.', 'phases', 22],
    ['perfect_defense', 'Defesa Perfeita', 'Conquistar 3 estrelas em uma fase.', 'bestRating', 3],
    ['acquired_immunity', 'Imunidade Adquirida', 'Conquistar 15 estrelas.', 'stars', 15],
    ['superior_immunity', 'Imunidade Superior', 'Conquistar 33 estrelas.', 'stars', 33],
    ['absolute_immunity', 'Imunidade Absoluta', 'Conquistar todas as 66 estrelas.', 'stars', 66],
    ['beyond_limits', 'Além dos Limites', 'Vencer 1 fase na Infecção Severa (Hard).', 'hard', 1],
    ['elite_defense', 'Defesa de Elite', 'Vencer 10 fases diferentes na Infecção Severa (Hard).', 'hard', 10],
    ['unbeatable_system', 'Sistema Imbatível', 'Vencer todas as 22 fases na Infecção Severa (Hard).', 'hard', 22],
    ['pathogen_hunter', 'Caçador de Patógenos', 'Eliminar 1.000 inimigos.', 'kills', 1000],
    ['exterminator', 'Exterminador', 'Eliminar 10.000 inimigos.', 'kills', 10000],
    ['mass_extinction', 'Extinção em Massa', 'Eliminar 100.000 inimigos.', 'kills', 100000],
    ['oxidative_stress', 'Estresse Oxidativo', 'Eliminar 20 inimigos com uma única ativação de Oxidação.', 'oxidation', 20],
    ['relentless_net', 'Rede Implacável', 'Imobilizar 100 inimigos simultaneamente.', 'network', 100],
    ['extreme_fever', 'Febre Extrema', 'Reduzir a vida de 150 inimigos com uma única Febre.', 'fever', 150],
    ['coordinated_response', 'Resposta Coordenada', 'Utilizar as três habilidades em um intervalo de 3 segundos.', 'combo', 3],
    ['natural_evolution', 'Evolução Natural', 'Comprar o primeiro talento.', 'talents', 1],
    ['continuous_adaptation', 'Adaptação Contínua', 'Adquirir 20 níveis de talentos.', 'talents', 20],
    ['specialization', 'Especialização', 'Adquirir 100 níveis de talentos.', 'talents', 100],
    ['vaccinated', 'Vacinado', 'Adquirir 200 níveis de talentos.', 'talents', 200],
    ['immune_arsenal', 'Arsenal Imunológico', 'Desbloquear todos os emissores.', 'emitters', 5],
    ['nutrient_reserve', 'Reserva Nutritiva', 'Receber 50.000 Nutrientes ao longo do jogo.', 'nutrients', 50000],
    ['accelerated_metabolism', 'Metabolismo Acelerado', 'Receber 100.000 Nutrientes ao longo do jogo.', 'nutrients', 100000],
    ['supreme_metabolism', 'Metabolismo Supremo', 'Receber 500.000 Nutrientes ao longo do jogo.', 'nutrients', 500000]
  ].map(([id, name, requirement, metric, goal], slot) => ({ id, name, requirement, metric, goal, slot }));

  const prerequisite = {
    superior_immunity: 'acquired_immunity',
    absolute_immunity: 'superior_immunity',
    elite_defense: 'beyond_limits',
    unbeatable_system: 'elite_defense',
    exterminator: 'pathogen_hunter',
    mass_extinction: 'exterminator',
    continuous_adaptation: 'natural_evolution',
    specialization: 'continuous_adaptation',
    vaccinated: 'specialization',
    accelerated_metabolism: 'nutrient_reserve',
    supreme_metabolism: 'accelerated_metabolism'
  };
  const isSealed = (id, unlocked) => !!prerequisite[id] && !unlocked.has(prerequisite[id]);

  const bosses = [5, 10, 16, 22];
  const recordKeys = ['oxidation', 'network', 'fever', 'combo', 'talents'];
  const spellKeys = ['fire', 'ice', 'lightning'];
  const knownIds = new Set(catalog.map(trophy => trophy.id));
  const blank = () => ({ unlocked: [], bosses: [], records: {} });
  const integer = value => Number.isSafeInteger(value) && value >= 0;

  function validate(history) {
    if (history === undefined) return true;
    return !!history && Array.isArray(history.unlocked) && Array.isArray(history.bosses) &&
      new Set(history.unlocked).size === history.unlocked.length &&
      history.unlocked.every(id => knownIds.has(id)) &&
      new Set(history.bosses).size === history.bosses.length &&
      history.bosses.every(stage => bosses.includes(stage)) &&
      !!history.records && !Array.isArray(history.records) && typeof history.records === 'object' &&
      Object.entries(history.records).every(([key, value]) => recordKeys.includes(key) &&
        integer(value) && (key !== 'combo' || value <= 3));
  }

  function validateCasts(battle) {
    const casts = battle.trophyCasts;
    return casts === undefined || (!!casts && !Array.isArray(casts) && typeof casts === 'object' &&
      Object.entries(casts).every(([key, value]) => spellKeys.includes(key) &&
        Number.isFinite(value) && value >= 0 && value <= battle.time));
  }

  function record(profile, key, value) {
    if (value <= (profile.history.trophies?.records[key] ?? 0)) return;
    (profile.history.trophies ??= blank()).records[key] = value;
  }

  function boss(profile, stage) {
    if (!bosses.includes(stage)) return;
    const history = profile.history.trophies ??= blank();
    if (!history.bosses.includes(stage)) history.bosses.push(stage);
  }

  function measures(profile) {
    const history = profile.history.trophies;
    const values = {
      phases: profile.completed.length,
      bestRating: Math.max(...profile.ratings),
      stars: profile.yellow.earned,
      hard: profile.hardWins.filter(Boolean).length,
      kills: profile.kills,
      emitters: profile.owned.length,
      nutrients: D.Economy.amount(profile.economy.earned),
      ...history?.records
    };
    for (const stage of bosses) {
      values['boss' + stage] = Number(profile.rewardedBosses.includes(stage) ||
        profile.completed.includes(stage) || !!history?.bosses.includes(stage));
    }
    return values;
  }

  function sync(profile) {
    record(profile, 'talents', Object.values(profile.levels).reduce((sum, value) => sum + value, 0));
    const values = measures(profile);
    const unlocked = new Set(profile.history.trophies?.unlocked);
    for (const trophy of catalog) {
      if (!isSealed(trophy.id, unlocked) && values[trophy.metric] >= trophy.goal) unlocked.add(trophy.id);
    }
    if (unlocked.size) (profile.history.trophies ??= blank()).unlocked = [...unlocked];
  }

  function merge(profile, source) {
    const old = source.history.trophies;
    if (!old) return;
    const history = profile.history.trophies ??= blank();
    history.unlocked = [...new Set([...history.unlocked, ...old.unlocked])];
    for (const stage of old.bosses) boss(profile, stage);
    for (const [key, value] of Object.entries(old.records)) record(profile, key, value);
  }

  function entries(profile) {
    const values = measures(profile);
    const unlocked = new Set(profile.history.trophies?.unlocked);
    return catalog.map(trophy => {
      const earned = unlocked.has(trophy.id);
      if (!earned && isSealed(trophy.id, unlocked)) {
        return { id: 'sealed-' + trophy.slot, slot: trophy.slot, state: 'sealed' };
      }
      const value = earned ? trophy.goal : Math.min(trophy.goal, Number(values[trophy.metric] ?? 0));
      const bossAvailable = trophy.metric.startsWith('boss') &&
        profile.highestUnlocked >= Number(trophy.metric.slice(4));
      return { ...trophy, value, state: earned ? 'unlocked' : value || bossAvailable ? 'progress' : 'locked' };
    });
  }

  function spell(battle, key, count) {
    const profile = battle.profile;
    if (key === 'fire') record(profile, 'oxidation', count);
    if (key === 'ice') record(profile, 'network', count);
    if (key === 'lightning') record(profile, 'fever', count);
  }

  function manualCast(battle, key) {
    if ((battle.profile.history.trophies?.records.combo ?? 0) === 3) return;
    battle.trophyCasts[key] = battle.time;
    const withinWindow = spellKeys.filter(spell => battle.time - (battle.trophyCasts[spell] ?? -Infinity) <= 3 + 1e-9);
    record(battle.profile, 'combo', withinWindow.length);
  }

  D.Trophies = { validate, validateCasts, sync, merge, entries, boss, spell, manualCast };
})(window.Defender);
