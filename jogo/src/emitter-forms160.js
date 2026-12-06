// Visual forms follow the existing evolution ledger, including legacy specializations.
(function (D) {
  'use strict';
  const assets = D.Assets;
  // Fractions of the trimmed sprite measured at the output socket, in I–Supreme order.
  const sockets = {
    basic: [[.74,.70], [.78,.73], [.71,.73], [.73,.71], [.67,.72]],
    power: [[.81,.52], [.84,.52], [.86,.52], [.85,.50], [.88,.51]],
    hurricane: [[.80,.53], [.79,.50], [.80,.50], [.83,.48], [.87,.49]],
    phantom: [[.89,.47], [.89,.47], [.89,.46], [.89,.46], [.90,.46]],
    thermal: [[.76,.33], [.76,.34], [.78,.38], [.79,.35], [.75,.36]],
  };
  const families = {};
  for (const [id, anchors] of Object.entries(sockets)) {
    const aura = id + '-aura';
    assets.registry[aura] = {file: 'evolucoes160/' + aura + '.webp'};
    families[id] = [{asset: assets.bows[id]}];
    anchors.forEach((anchor, index) => {
      const asset = id + '-' + (index + 1);
      assets.registry[asset] = {file: 'evolucoes160/' + asset + '.webp'};
      families[id].push({asset, anchor, aura: index === 4 ? aura : null});
    });
  }
  function get(profile, id) {
    const level = profile.specializations?.[id]?.length || profile.history?.v118?.rolls?.[id]?.length || 0;
    return families[id][Math.min(5, level)];
  }
  function portrait(profile, id, name) {
    const form = get(profile, id);
    const aura = form.aura ? '<img alt="" aria-hidden="true" class="emitter-aura160" src="' + assets.url(form.aura) + '">' : '';
    return aura + assets.markup(form.asset, name, 'forge-emitter-art');
  }
  D.EmitterForms = {get, portrait};
})(window.Defender);
