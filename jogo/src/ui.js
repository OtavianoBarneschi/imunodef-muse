(function(D){
 const $=id=>document.getElementById(id),fmt=D.Economy.format;
 class UI{
  constructor(app){this.app=app;this.overlay=$('overlay');this.tab='gold';this.batch=1;this.trophyProfile=app.profile;this.knownTrophies=new Set(app.profile.history.trophies?.unlocked);}
  audioControls(){return `<div class="audio-controls"><button data-audio-toggle aria-label="${D.Audio.enabled?'Silenciar efeitos':'Ativar efeitos'}">Efeitos ${D.Audio.enabled?'ligados':'desligados'}</button><label>Efeitos <input data-volume type="range" min="0" max="100" value="${Math.round(D.Audio.volume*100)}" aria-label="Volume dos efeitos"></label></div>`;}
  bindAudioControls(){this.overlay.querySelectorAll('[data-audio-toggle]').forEach(el=>el.onclick=()=>{this.app.profile.sound=!D.Audio.enabled;D.Audio.set({enabled:this.app.profile.sound});D.Save.write(this.app.profile);el.textContent=`Efeitos ${D.Audio.enabled?'ligados':'desligados'}`;el.setAttribute('aria-label',D.Audio.enabled?'Silenciar efeitos':'Ativar efeitos');D.Audio.unlock();});this.overlay.querySelectorAll('[data-volume]').forEach(el=>el.oninput=()=>D.Audio.set({volume:Number(el.value)/100}));}
  setupMapNavigation(){const view=this.overlay.querySelector('.map-viewport');if(!view)return;
   let drag=null;
   view.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop};view.setPointerCapture(e.pointerId);});
   view.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){view.scrollLeft=drag.left+drag.x-e.clientX;view.scrollTop=drag.top+drag.y-e.clientY;}});
   view.addEventListener('pointerup',()=>drag=null);view.addEventListener('pointercancel',()=>drag=null);
   view.addEventListener('keydown',e=>{if(e.target!==view||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();view.scrollBy({left:e.key==='ArrowLeft'?-120:e.key==='ArrowRight'?120:0,top:e.key==='ArrowUp'?-100:e.key==='ArrowDown'?100:0});});
   requestAnimationFrame(()=>{const current=view.querySelector('.current');if(current){view.scrollLeft=current.offsetLeft-view.clientWidth/2;view.scrollTop=current.offsetTop-view.clientHeight/2;}});
  }
  wallet(){const p=this.app.profile;return `<div class="shop-wallet"><span title="Nutrientes">● ${fmt(p.gold)}</span><span class="yellow-star" title="Imunidades">★ ${p.yellow.available}</span><span class="red-star" title="Adaptações">★ ${p.red.available}</span></div>`;}
  show(html,kind='panel'){clearTimeout(this.announceTimer);$('announcement').classList.remove('visible');$('announcement').textContent='';this.closeStagePopup?.();clearTimeout(this.toastTimer);$('toast').classList.remove('visible');this.treeObserver?.disconnect();this.overlay.innerHTML=html;this.overlay.className='overlay visible '+kind;$('hud').inert=true;D.Assets.decorate();this.bindAudioControls();this.overlay.querySelectorAll('[data-action]').forEach(el=>el.onclick=()=>this.action(el.dataset.action));}
  hide(){clearTimeout(this.toastTimer);$('toast').classList.remove('visible');this.overlay.className='overlay';this.overlay.innerHTML='';$('hud').inert=false;}
  action(action){const a=this.app;
   if(['start','retry'].includes(action))a.start();
   if(action==='talents'){this.tab='gold';a.openShop();}if(action==='resume')a.resume();if(action==='shop')a.openShop();if(action==='home')a.home();
   if(action==='restart'){a.game?.abandon();a.start();}
   if(action==='leave-shop'){a.game?.abandon();a.openShop();}
   if(action==='reset')this.show(`<div class="modal narrow"><h2>Começar do zero?</h2><p>O perfil V1.16 será guardado em backup antes de reiniciar. Os saves da V1.7 continuam separados.</p><div class="stack"><button class="primary" data-action="reset-confirm">Guardar backup e reiniciar</button><button class="secondary" data-action="home">Cancelar</button></div></div>`);
   if(action==='reset-confirm'){const p=D.Save.reset(a.profile);if(p){a.game=null;a.profile=p;a.selected=null;this.home();}else this.toast('Não foi possível guardar o backup. Reinício cancelado.');}
   if(action==='close-help'){if(a.game?.state==='paused')this.pause();else this.home();}
   if(action==='refund-nutrients')this.confirmRefund('nutrients');
   if(action==='refund-immunities')this.confirmRefund('immunities');
   if(action==='refund-stars')this.confirmRefund('stars');
   if(action==='refund-red')this.confirmRefund('red');
   if(action==='confirm-refund'){
    if(performance.now()<(this.refundLock||0))return;this.refundLock=performance.now()+450;
    const kind=this.pendingRefund;this.pendingRefund=null;
    const refund={nutrients:D.refundNutrients,immunities:D.refundImmunities,red:D.refundRed,stars:D.refundStars}[kind];
    if(refund?.(a.profile)){this.shop(this.tab);this.toast('Talentos reembolsados. Progresso preservado.');}else{this.shop(this.tab);this.toast('Nada reembolsado. Verifique a batalha e o salvamento.');}
   }
  }
  home(){this.lastView='home';const p=this.app.profile,r=D.region(p.stage),ongoing=!!p.battle,rank=p.ratings[p.stage-1],hard=p.hardWins[p.stage-1];
   const points=D.CONFIG.campaign.points;
   const paths=points.slice(1).map(([x,y],i)=>{const [a,b]=points[i],mx=(a+x)/2;return `<path class="${i+2<=p.highestUnlocked?'released':'blocked'}" d="M ${a} ${b} C ${mx} ${b} ${mx} ${y} ${x} ${y}"/>`;}).join('');
   const regionMasks='';
   this.show(`<section class="campaign-screen"><header class="campaign-header"><div>${D.Assets.markup('logo_imunodef','IMUnoDEF','brand-art')}<h2>Uma jornada. Três escolhas.</h2></div>${this.wallet()}${this.audioControls()}</header><nav class="region-tabs" aria-label="Biomas">${D.CONFIG.campaign.regions.map(region=>`<button data-region="${region.from}" class="${r.id===region.id?'active':''}" ${p.highestUnlocked<region.from?'disabled':''}>${region.name}<small>${region.from}–${region.to}</small></button>`).join('')}</nav><div class="campaign-body"><div class="map-viewport" tabindex="0" aria-label="Mapa. Use as setas ou arraste para navegar."><div class="map-board"><div class="tissue-map" aria-label="Mapa de campanha ilustrado"></div>${regionMasks}<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="map-path" aria-hidden="true">${paths}</svg>${D.CONFIG.campaign.points.map(([x,y],i)=>{
    const stage=i+1,locked=stage>p.highestUnlocked,n=p.ratings[i];return `<button class="stage-node ${D.isBoss(stage)?'boss-node':''} ${n?'done':''} ${stage===p.stage?'current':''} ${stage===p.highestUnlocked&&!n?'next-stage':''} ${locked?'locked':''} ${p.hardWins[i]?'hard-complete':''}" style="left:${x}%;top:${y}%" data-stage="${stage}" aria-current="${stage===p.stage?'step':'false'}" aria-disabled="${locked}" aria-label="Fase ${stage}, ${D.region(stage).name}, ${locked?'bloqueada':n?'concluída':'disponível'}, ${n} ${n===1?'Imunidade conquistada':'Imunidades conquistadas'}, Infecção Severa ${p.hardWins[i]?'concluído':n===3?'disponível':'bloqueado'}"><span>${stage}</span>${D.isBoss(stage)?`<small class="boss-badge">${D.Assets.markup(D.Assets.bosses[stage],D.bossName(stage),'boss-map-art')}</small>`:''}${p.hardWins[i]?D.Assets.markup('emblema_hard','Infecção Severa concluída','map-hard-badge'):''}<em class="stage-rating">${'★'.repeat(n)}${''}</em></button>`;
   }).join('')}</div></div></div><footer class="campaign-footer"><span>V1.16 · ${p.campaignCompleted?'Campanha concluída':'22 fases'} · Progresso preservado</span><button class="text-button" data-action="reset">Começar do zero</button></footer></section>`,'map-screen');
   this.overlay.querySelectorAll('[data-stage]').forEach(el=>el.onclick=()=>{if(this.app.profile.battle){this.stagePopup();return;}if(el.getAttribute('aria-disabled')==='true'){D.Audio.event('unavailable');this.toast('Fase bloqueada');return;}D.Audio.event('select');const stage=Number(el.dataset.stage);this.app.selectStage(stage);this.stagePopup();});
   this.setupMapNavigation();
   this.overlay.querySelectorAll('[data-region]').forEach(el=>el.onclick=()=>this.app.selectStage(Number(el.dataset.region)));

  }
  stagePopup(){
   const p=this.app.profile,rank=p.ratings[p.stage-1],ongoing=!!p.battle;
   this.closeStagePopup?.();const background=this.overlay.querySelector('.campaign-screen'),opener=this.overlay.querySelector(`[data-stage="${p.stage}"]`);
   const shade=document.createElement('div');shade.className='stage-shade';
   shade.innerHTML=`<section class="stage-popup" role="dialog" aria-modal="true" aria-labelledby="stage-title"><button class="stage-close" aria-label="Fechar fase">×</button><div class="eyebrow">${D.region(p.stage).name}</div><h2 id="stage-title">Fase ${String(p.stage).padStart(2,'0')}</h2>${D.isBoss(p.stage)?`<div class="popup-boss">${D.Assets.markup(D.Assets.bosses[p.stage],D.bossName(p.stage),'popup-boss-art')}<b>${D.bossName(p.stage)}</b></div>`:''}<div class="stage-best yellow-star" aria-label="${rank} de 3 imunidades" title="${D.I18N?D.I18N.t('tooltip.immunities'):'Imunidades · 0 a 3 por fase'}">${'★'.repeat(rank)}${'☆'.repeat(3-rank)}${p.hardWins[p.stage-1]?'<span class="red-star"> ★</span>':''}</div><div class="mode-switch" aria-label="Dificuldade"><button data-popup-mode="normal" aria-pressed="${p.mode==='normal'}" ${ongoing?'disabled':''}><img class="severe-star133" src="${D.Assets.url('estrela_amarela')}" alt=""><span>Normal</span></button><button data-popup-mode="hard" title="${D.I18N?D.I18N.t('tooltip.severe'):'Infecção Severa · 3 Imunidades na fase'}" aria-pressed="${p.mode==='hard'}" ${ongoing?'disabled':''} ${rank<3?'aria-disabled="true" aria-describedby="hard-requirement128"':''}>${rank<3?'🔒 ':''}<img class="severe-star133" src="${D.Assets.url('estrela_vermelha')}" alt=""><span>Infecção Severa</span></button>${rank<3?'<span id="hard-requirement128" class="hard-requirement128" role="tooltip" hidden>Conquiste 3 Imunidades para desbloquear</span>':''}</div>${[2,3].includes(p.stage)&&p.mode==='normal'?`<div class="unlock-notice162" role="status">${D.Assets.markup(D.CONFIG.spells[p.stage===2?'ice':'lightning'].icon,D.CONFIG.spells[p.stage===2?'ice':'lightning'].name,'unlock-icon162')}<div><b>${D.I18N?D.I18N.t('spell.unlock'):'Nova habilidade'} · ${D.CONFIG.spells[p.stage===2?'ice':'lightning'].name}</b><span>${D.spellMicro(p.stage===2?'ice':'lightning')}</span></div></div>`:''}<button class="primary" data-popup-play>${ongoing?'Retomar batalha':'Defender'} ↗</button></section>`;
   this.overlay.append(shade);background.inert=true;D.Assets.decorate();
   const close=()=>{
    background.inert=false;
    shade.remove();
    document.removeEventListener('keydown',keys,true);
    this.closeStagePopup=null;
    opener?.focus({preventScroll:true});
    queueMicrotask(()=>D.Soundtrack142?.sync(this.app));
   };
   const keys=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();const tip=shade.querySelector('[role="tooltip"]');if(tip&&!tip.hidden){tip.hidden=true;return;}close();}if(e.key==='Tab'){const all=[...shade.querySelectorAll('button:not(:disabled)')],first=all[0],last=all.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};
   this.closeStagePopup=close;document.addEventListener('keydown',keys,true);shade.onclick=e=>{if(e.target===shade)close();};shade.querySelector('.stage-close').onclick=close;
   const hard=shade.querySelector('[data-popup-mode="hard"]'),tip=shade.querySelector('[role="tooltip"]');
   if(tip){
    let hover=false,focus=false,touched=false;
    const sync=()=>{tip.hidden=!(hover||focus||touched);};
    hard.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;sync();}};
    hard.onpointerleave=()=>{hover=false;sync();};
    hard.onfocus=()=>{focus=true;sync();};hard.onblur=()=>{focus=false;touched=false;sync();};
    hard.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();hover=focus=touched=false;sync();}};
   }
   const popup=shade.querySelector('.stage-popup');
   const modes=shade.querySelectorAll('[data-popup-mode]');
   const syncMode=()=>{
    const severe=p.mode==='hard'&&rank>=3;
    popup.classList.toggle('hard117',severe);
    const play=popup.querySelector('[data-popup-play]');
    play.textContent = severe
      ? 'Infecção Severa'
      : (ongoing ? 'Retomar batalha' : 'Iniciar ▸');
    play.setAttribute('aria-label', (ongoing ? 'Retomar batalha' : 'Iniciar batalha') + (severe ? ' em Infecção Severa' : ''));
    for(const mode of modes)mode.setAttribute('aria-pressed',String(mode.dataset.popupMode===p.mode));
    D.Soundtrack142?.sync(this.app);
   };
   syncMode();
   modes.forEach(b=>b.onclick=()=>{
    if(b.getAttribute('aria-disabled')==='true'){tip.hidden=false;return;}
    p.mode=b.dataset.popupMode;D.Save.write(p);syncMode();
   });
   shade.querySelector('[data-popup-play]').onclick=()=>{close();ongoing?this.app.resume():this.app.start();};shade.querySelector('.stage-close').focus();
  }
  pause(){this.lastView='pause';this.show(`<div class="modal narrow"><div class="eyebrow">FASE ${this.app.game.stage} · ${this.app.game.mode==='hard'?'INFECÇÃO SEVERA':'NORMAL'}</div><h2>Defesa em pausa</h2>${this.audioControls()}<div class="stack"><button class="primary" data-action="resume">Continuar batalha ▶</button><button class="secondary" data-action="restart">Recomeçar fase</button><button class="secondary" data-action="leave-shop">Encerrar e comprar melhorias</button><button class="text-button" data-action="home">Salvar e voltar ao mapa</button></div><p class="fine">Recomeçar encerra a tentativa. Nutrientes conquistados permanecem.</p></div>`);}
  help(){this.show(`<div class="modal help-modal"><h2>Mire. Resista. Escolha.</h2><p>Patógeno Refratário: imune ao dano de Oxidação e Febre; anticorpos e barreira causam dano. Bacilo Âncora: imune a todo empurrão. Ambos podem ser congelados. Bacilo: muito veloz e frágil. Cisto microbiano blindado: recebe dano de Febre e resiste à Oxidação e aos Neutrófilos. Chefes permanecem congelados pela metade do tempo.</p><div class="help-grid"><article><b>01 / Anticorpos</b><p>Disparos automáticos. Mova o mouse ou toque e arraste para mirar. Nutrientes evoluem talentos. Antígenos compram e especializam Emissores. Derrote o chefe da fase 5 pela primeira vez para liberar o Plasmócito Sentinela: ele aparece e dispara automaticamente nas batalhas seguintes.</p></article><article><b>02 / Habilidades</b><p>1: Oxidação em área. 2: Redes de Neutrófilos, sem dano. 3: Febre global imediata. Recargas independentes: ${Object.values(D.CONFIG.spells).map(s=>s.cooldown).join(", ")} s.</p></article><article><b>03 / Classificação</b><p>Na vitória normal: zero dano concede 3; até 40% do HP inicial em dano acumulado, 2; acima, 1. Só a diferença para seu recorde é concedida. ★★★ desbloqueia a Infecção Severa da fase.</p></article><article><b>04 / Escolhas</b><p>66 Imunidades possíveis para evoluir habilidades. Primeira vitória de cada fase em Infecção Severa: 1 Adaptação; melhorias especiais. Cada recurso investido pode ser reembolsado separadamente fora da batalha.</p></article></div><button class="primary" data-action="close-help">Entendi ✓</button></div>`);}
  result(r){
   if(r.victory){const unlocked=r.mode==='normal'&&r.stage<22&&r.previous===0;D.Audio.event(r.red||r.yellow?'reward':'finish',r);if(unlocked)setTimeout(()=>{if(this.lastView==='result')D.Audio.event('unlock');},380);}
   this.lastView='result';this.show(`<div class="modal result-modal"><div class="eyebrow">${D.region(r.stage).name} · FASE ${r.stage} · ${r.mode==='hard'?'INFECÇÃO SEVERA':'NORMAL'}</div><h2>${r.victory?'A barreira resiste.':'Volte mais forte.'}</h2>${r.victory&&r.mode==='normal'?`<div class="result-rating yellow-star">${'★'.repeat(r.rating)}${''}</div><p>Tentativa: ${r.rating} ★ · Melhor anterior: ${r.previous} ★<br>+${r.yellow} ${r.yellow===1?'Imunidade':'Imunidades'}${r.hardUnlocked?'<br>Infecção Severa desta fase desbloqueado.':''}${r.previous===0&&r.stage<22?`<br>Fase ${r.stage+1} liberada${D.region(r.stage).id!==D.region(r.stage+1).id?' · '+D.region(r.stage+1).name:''}.`:''}</p>`:`<p>${r.victory?`+${r.red} Adaptação${r.red?' · primeira vitória Infecção Severa':' · recompensa já conquistada'}`:'Derrota: nenhuma Imunidade concedida.'}</p>`}<p>Dano acumulado: ${D.format(r.damageTaken)} / ${D.format(r.initialMaxHp)} HP inicial</p><div class="result-stats"><span><small>NUTRIENTES</small><b>+${fmt(r.gold)}</b></span><span><small>INVASORES</small><b>${r.kills} / ${D.stageTotal(r.stage)}</b></span><span><small>INVASORES ADICIONAIS</small><b>${r.summonKills}</b></span></div><div class="result-actions"><button class="primary" data-action="shop">Melhorias ↗</button><button class="secondary" data-action="${r.victory?'home':'retry'}">${r.victory?'Voltar ao mapa':'Tentar novamente'} ↗</button></div><button class="text-button" data-action="home">Mapa da campanha</button></div>`);}
  toast(message){const toast=$('toast');toast.replaceChildren();const icon=document.createElement('span');icon.className='toast-icon';icon.setAttribute('aria-hidden','true');icon.textContent=/reembolsad|importad|salvo/i.test(message)?'✓':/cancel|inválid|possível/i.test(message)?'!':'◆';const text=document.createElement('span');text.className='toast-text';text.textContent=message;toast.append(icon,text);$('toast').classList.add('visible');clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3500);}
  announce(text){$('announcement').textContent=text;$('announcement').classList.add('visible');clearTimeout(this.announceTimer);this.announceTimer=setTimeout(()=>{$('announcement').classList.remove('visible');$('announcement').textContent='';},2400);}
  hud(){const a=this.app,p=a.profile,g=a.game,s=g?.stats||D.stats(p),hp=g?.hp??s.maxHp;
   $('wall-ward').hidden=!g||g.state!=='running';$('wall-ward').textContent=g?`⟡ ${D.format(Math.max(0,s.wallPulseInterval-g.wallPulseTimer))} s`:'';$('wall-ward').title=D.I18N?D.I18N.t('tooltip.wallPulse'):'Pulso da barreira · empurra invasores';
   $('gold').textContent=fmt(p.gold);$('yellow').textContent=p.yellow.available;$('red').textContent=p.red.available;
   $('stage').textContent=g?.mode==='endless'?'∞':String(g&&g.state!=='abandoned'?g.stage:p.stage).padStart(2,'0')+(g?.mode==='hard'?' H':'');
   $('hp-text').textContent=`${Math.ceil(hp)} / ${s.maxHp}`;$('hp-fill').style.width=`${hp/s.maxHp*100}%`;$('hp-fill').classList.toggle('critical',hp/s.maxHp<.3);
   $('wave-fill').style.width=g?.mode==='endless'?'100%':`${g?g.kills/g.schedule.length*100:0}%`;$('wave-label').textContent=g?.mode==='endless'?`∞ ${Math.floor(g.time)} s · ${D.Endless.rate(Math.floor(g.time)+1)} invasores/s · ${g.kills} eliminados`:g?`${g.kills} / ${g.schedule.length} invasores${g.enemies.some(e=>e.summoned&&!e.dead)?' · '+g.enemies.filter(e=>e.summoned&&!e.dead).length+' reforços':''}`:'Escolha sua próxima defesa';$('wave-label').title=D.I18N?D.I18N.t('tooltip.invaders'):'Invasores eliminados / total da fase';
   $('sound').classList.toggle('off',!p.sound);$('sound').setAttribute('aria-label',p.sound?'Desativar som':'Ativar som');
   document.querySelectorAll('.spell').forEach(el=>{const key=el.dataset.spell,c=D.CONFIG.spells[key],cd=g?.cooldowns[key]||0,locked=g?g.stage<D.spellUnlockStage(key):false;el.classList.toggle('selected',a.selected===key);el.classList.toggle('unavailable',cd>0||locked);el.classList.toggle('locked162',locked);el.querySelector('small').textContent=locked?`🔒 ${D.I18N?D.I18N.t('spell.locked'): 'Fase'} ${D.spellUnlockStage(key)}`:cd>0?`${D.format(cd)} s`:(D.I18N?D.I18N.t('spell.ready'):'Pronta');el.querySelector('i').style.height=locked?'0%':`${(1-cd/(g?.spellCooldown(key)||c.cooldown))*100}%`;el.setAttribute('aria-pressed',String(a.selected===key));el.title=D.spellMicro(key);});
   $('spell-hint').textContent=a.selected?`${D.CONFIG.spells[a.selected].name.toUpperCase()} · ${D.spellMicro(a.selected).toUpperCase()} · ${(D.I18N?D.I18N.t('spell.chooseTarget'):'ESCOLHA O ALVO')}`:g?.stats.bow.thermal?`FEBRE AUTO · ${D.format(g.autoFeverTimer)} s`:'DISPARO AUTOMÁTICO · MOUSE/TOQUE: MIRAR';
   const warning=$('save-warning');warning.hidden=D.Save.available&&!D.Save.rejected;warning.querySelector('span').textContent=D.Save.message||'Salvamento indisponível. Baixe um backup.';$('save-status').textContent=D.Save.available?'PROGRESSO SALVO NESTE NAVEGADOR':'SALVAMENTO INDISPONÍVEL';
  }
 }
 D.UI=UI;
})(window.Defender);
