(function(D){
 'use strict';
 const E=D.Economy,P=D.UI.prototype;
 const fragment='<img class="fragment-icon" src="assets/interface/fragmentos.webp" alt="Antígenos">';
 const art=id=>D.Assets.markup(id,'','special-icon');
 const icons={arrows:'talento_anticorpos_multiplos',piercing:'talento_perfuracao_molecular',rate:'status_velocidade',damage:'status_dano',fireArea:'explosao_oxidativa_area',iceArea:'neutrofilos_area',fever:'febre_repulsao'};
 const fragments=p=>`<span class="fragment-balance" title="Antígenos Antigênicos">${fragment}<b data-fragment-balance>${E.format(p.fragments.available)}</b></span>`;
 const priorHome=P.home,priorHud=P.hud,priorResult=P.result,priorPause=P.pause;
 const priorPopup=P.stagePopup;
 P.stagePopup=function(){if(this.app.profile.battle?.mode==='endless'){this.endlessMenu();return;}priorPopup.call(this);};
 P.home=function(){
  priorHome.call(this);

 };
 P.endlessMenu=function(){
  const p=this.app.profile;if(!D.endlessUnlocked(p))return;
  if(p.battle&&p.battle.mode!=='endless'){this.toast('Retome ou encerre a batalha atual.');return;}
  this.show(`<div class="modal narrow endless-modal"><div class="endless-sigil">∞</div><div class="eyebrow">SOBREVIVÊNCIA</div><h2>Endless</h2><p>Invasores ×2 velocidade<br>Fibonacci · até 89 invasores/s</p>${fragments(p)}<div class="stack"><button class="primary" data-endless-play>${p.battle?'Retomar':'Defender'} ∞</button><button class="text-button" data-action="home">Voltar ao mapa</button></div></div>`);
  this.overlay.querySelector('[data-endless-play]').onclick=()=>{
   if(p.battle){this.app.resume();return;}
   const oldMode=p.mode;p.mode='endless';
   if(!D.Save.write(p)){p.mode=oldMode;this.toast('Não foi possível salvar.');return;}
   this.app.start();
  };
 };
 P.emitters=function(){
  this.lastView='shop';this.tab='bows';
  const p=this.app.profile,id=this.emitterSelection||p.bow,b=D.CONFIG.bows.find(b=>b.id===id),owned=p.owned.includes(id),equipped=p.bow===id,choices=p.specializations[id]||[],level=choices.length;
  const s=D.stats({...p,bow:id}),base=D.stats({...p,bow:id,specializations:{...p.specializations,[id]:[]}}),pierce=s.pierceFactor===2?Math.max(1,2*s.piercing):s.piercing;
  const stats=[['Dano',D.format(s.damage,2),base.damage,s.damage],['Disparos/s',D.format(1/s.interval,2),1/base.interval,1/s.interval],['Anticorpos',String(s.arrows*s.arrowFactor+(s.specialArrows||0)),base.arrows*base.arrowFactor,s.arrows*s.arrowFactor+(s.specialArrows||0)],['Perfuração',String(pierce+(s.specialPiercing||0)),pierce,pierce+(s.specialPiercing||0)]];
  if(!D.SPECIALIZATIONS[this.specialChoice]||choices.includes(this.specialChoice))this.specialChoice=Object.keys(D.SPECIALIZATIONS).find(k=>!choices.includes(k));
  const selected=this.specialChoice,next=D.EVOLUTION_COSTS[level],canEvolve=owned&&level<5&&!p.battle&&E.amount(p.fragments.available)>=BigInt(next||0);
  this.show(`<section id="screen" class="live-screen emitter116 ${level===5?'supreme-emitter':''}"><header class="topbar"><button class="back" data-action="home" aria-label="Mapa">‹</button>${D.Assets.markup('logo_imunodef','IMUnoDEF','logo')}<h1>Arsenal</h1><div class="meta">${fragments(p)}<button class="quiet" data-menu aria-label="Menu">☰</button></div></header><nav class="evolution-nav"><button data-action="shop">Talentos</button><button class="active" data-bows>Arsenal</button><button data-red>Adaptações</button></nav><div class="forge-layout"><nav class="forge-list" aria-label="Arsenal">${D.CONFIG.bows.map(b=>`<button class="emitter-option ${b.id===id?'selected':''}" data-emitter="${b.id}">${D.Assets.markup(D.Assets.bows[b.id],b.name,'asset')}<span>${b.name}<small>${p.bow===b.id?'Equipado':p.owned.includes(b.id)?'Adquirido':`${b.fragmentCost} Antígenos`}</small></span></button>`).join('')}</nav><section class="forge-hero"><div class="forge-art level-${level}">${D.Assets.markup(D.Assets.bows[id],b.name,'forge-emitter-art')}</div><h2>${b.name}</h2><p>${b.desc}</p><div class="evolution-steps" aria-label="${level} de 5 evoluções">${D.EVOLUTION_NAMES.map((name,i)=>`<span class="${level>i?'earned':''} ${i===4?'supreme':''}" title="Evolução ${name}">${level>i?'◆':'◇'}<small>${name}</small></span>`).join('')}</div><p class="forge-rank">${level===5?'Evolução Suprema':level?'Evolução '+D.EVOLUTION_NAMES[level-1]:'Emissor original'}</p><button class="buy" data-equip ${equipped||p.battle||!owned&&E.amount(p.fragments.available)<BigInt(b.fragmentCost)?'disabled':''}>${equipped?'Equipado':owned?'Equipar':`Comprar e equipar · ${b.fragmentCost} Antígenos`}</button></section><section class="forge-evolution"><div class="forge-attributes">${stats.map(([label,value,old,current])=>`<div class="forge-attribute ${current>old?'boosted':''}"><small>${label}</small><b>${value}</b>${current>old?`<em>↑ ${D.format(old,2)}</em>`:''}</div>`).join('')}</div><div class="acquired-specials">${choices.length?choices.map(k=>`<span>${art(icons[k])}${D.SPECIALIZATIONS[k].gain}</span>`).join(''):'<span>Cinco evoluções. Sua escolha.</span>'}</div>${!owned?'<div class="forge-locked">Adquira este Emissor para especializar.</div>':level===5?'<div class="supreme-seal"><span>✧</span><h3>Evolução Suprema</h3><p>Cinco especializações ativas</p></div>':`<div class="forge-next"><span class="eyebrow">EVOLUÇÃO ${D.EVOLUTION_NAMES[level]}</span><span>${fragment} ${E.format(next)}</span></div><div class="special-options" role="group" aria-label="Escolha uma especialização">${Object.entries(D.SPECIALIZATIONS).map(([key,option])=>`<button data-special="${key}" aria-pressed="${selected===key}" ${choices.includes(key)?'disabled':''}>${art(icons[key])}<span><b>${option.name}</b><small>${choices.includes(key)?'✓ Adquirido':option.gain}</small></span></button>`).join('')}</div><div class="forge-confirm"><span data-choice-preview>${D.SPECIALIZATIONS[selected]?.gain||''}</span><button class="buy" data-evolve ${!canEvolve?'disabled':''}>Evoluir ${D.EVOLUTION_NAMES[level]} · ${next} Antígenos</button></div>`}</section></div></section>`,'talent-screen');
  this.overlay.querySelector('[data-menu]').onclick=event=>this.menu(event.currentTarget);this.overlay.querySelector('[data-bows]').onclick=()=>this.shop('bows');this.overlay.querySelector('[data-red]').onclick=()=>this.shop('red');
  this.overlay.querySelectorAll('[data-emitter]').forEach(el=>el.onclick=()=>{this.emitterSelection=el.dataset.emitter;this.specialChoice=null;D.Audio.event('select');this.emitters();});
  this.overlay.querySelector('[data-equip]').onclick=()=>{if(D.buyBow(p,id)){D.Audio.event('equip');this.emitters();this.hud();}else this.toast('Compra cancelada. Verifique o salvamento.');};
  this.overlay.querySelectorAll('[data-special]').forEach(el=>el.onclick=()=>{this.specialChoice=el.dataset.special;D.Audio.event('select');this.emitters();this.overlay.querySelector(`[data-special="${this.specialChoice}"]`)?.focus({preventScroll:true});});
  this.overlay.querySelector('[data-evolve]')?.addEventListener('click',()=>{
   if(performance.now()<(this.evolveUntil||0))return;this.evolveUntil=performance.now()+400;
   if(D.evolve(p,id,selected,level)){D.Audio.event('buy');this.emitters();this.overlay.querySelector('.forge-art')?.classList.add('evolved-now');this.hud();this.toast(level===4?'Evolução Suprema!':`Evolução ${D.EVOLUTION_NAMES[level]} adquirida`);}else this.toast('Evolução cancelada. Verifique saldo e salvamento.');
  });
 };
 P.pause=function(){priorPause.call(this);if(this.app.game?.mode==='endless'){const title=this.overlay.querySelector('.eyebrow');if(title)title.textContent=`ENDLESS · ${Math.floor(this.app.game.time)} s`;}};
 P.result=function(r){
  if(r.mode!=='endless'){priorResult.call(this,r);return;}
  this.lastView='result';const g=this.app.game;
  this.show(`<div class="modal narrow endless-modal"><div class="endless-sigil">∞</div><div class="eyebrow">ENDLESS</div><h2>${Math.floor(g.time)} segundos</h2><p>${r.kills} invasores eliminados</p><div class="endless-rewards"><b>+${E.format(r.gold)} Nutrientes</b><span>${fragment} +${E.format(g.fragmentEarned)} Antígenos</span></div><div class="stack"><button class="primary" data-action="shop">Evoluir Arsenal</button><button class="secondary" data-action="retry">Tentar novamente</button><button class="text-button" data-action="home">Mapa</button></div></div>`);
  this.overlay.querySelector('[data-action="shop"]').onclick=()=>{this.tab='bows';this.app.openShop();};
 };
 P.numericLimit=function(){this.pause();this.toast('Limite numérico do motor atingido. Batalha pausada.');};
 P.hud=function(){priorHud.call(this);const g=this.app.game;if(g?.mode==='endless')document.querySelector('#stage').textContent='∞';};
})(window.Defender);
