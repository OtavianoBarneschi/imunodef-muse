(function(D){
const E=D.Economy,C=D.CONFIG,ASSET='assets/';
let profile,selected,batch,root,view='a';
const files={feverPower:'v112/assets_principais/habilidades/febre_icone',feverRepulsion:'v112/assets_principais/habilidades/febre_repulsao',strength:'interface/talento_strength',agility:'interface/talento_agility',critChance:'interface/talento_critChance',critDamage:'efeitos/impacto_critico',multishot:'interface/talento_anticorpos_multiplos',piercing:'interface/talento_perfuracao_molecular',power:'interface/talento_impulso_molecular',wall:'interface/icone_integridade_celular',wallDamage:'interface/talento_wallDamage',wallPulse:'interface/talento_wallPulse',fireDamage:'habilidades/oxidacao_potencia',fireArea:'habilidades/explosao_oxidativa_area',fireExtra:'habilidades/oxidacao_explosoes_extras',iceArea:'habilidades/neutrofilos_area',iceDuration:'habilidades/neutrofilos_duracao',icePropagation:'v112/assets_principais/habilidades/propagacao_icone'};
const bows={thermal:'v112/assets_principais/emissores/emissor_termogenico',basic:'emissores/emissor_igg',power:'emissores/emissor_alta_afinidade',hurricane:'emissores/emissor_secrecao_acelerada',phantom:'emissores/emissor_complexo_igm'};
const short={strength:'Dano',agility:'Velocidade',critChance:'Chance crítica',critDamage:'Dano crítico',multishot:'Extras',piercing:'Perfuração',power:'Repulsão',wall:'Integridade',wallDamage:'Dano',wallPulse:'Recarga',fireDamage:'Dano',fireArea:'Área',fireExtra:'Extras',iceArea:'Área',iceDuration:'Duração',icePropagation:'Propagação',feverPower:'Potência',feverRepulsion:'Repulsão'};
const symbols={back:'M15 5 8 12l7 7M8 12h13',arrow:'M4 12h15m-6-6 6 6-6 6',lock:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',check:'m5 12 4 4L19 6',info:'M12 11v6m0-10v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',pause:'M9 5v14M15 5v14',close:'m6 6 12 12M6 18 18 6',sound:'M4 9h4l5-5v16l-5-5H4zm13-1a6 6 0 0 1 0 8',settings:'M5 7h14M5 17h14M8 4v6m8 4v6',target:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5'};
symbols.map='M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16';
symbols.fullscreen='M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6';
const svg=(name)=>`<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[name]||symbols.info}"/></svg>`;
const img=(file,alt='',cls='')=>`<img class="asset ${cls}" src="${ASSET+file}.${file.startsWith('v112/')?'png':'webp'}" alt="${alt}">`;
const art=key=>files[key]?img(files[key]):'<span class="pending">FEB<small>ARTE PENDENTE</small></span>';
const coin=(kind)=>`<span class="coin ${kind}" role="img" aria-label="${kind==='gold'?'Nutrientes':kind==='yellow'?'Imunidades':'Adaptações'}">${kind==='gold'?img('v112/assets_principais/interface/nutrientes'):img('interface/estrela_'+(kind==='yellow'?'amarela':'vermelha'))}</span>`;
function state(key){if(profile.levels[key]>=C.upgrades[key].max)return 'complete';if(!D.unlocked(profile,key))return 'locked';if(!D.quote(profile,key,C.upgrades[key].currency==='gold'?batch:1).affordable)return 'insufficient';return profile.levels[key]?'acquired':'available';}
const stateLabels={complete:'Concluído',locked:'Bloqueado',insufficient:'Saldo insuficiente',acquired:'Adquirido',available:'Disponível'};
function node(key,x,y,showBadge=false){const s=state(key),selectedClass=key===selected?' selected':'';return `<button class="node ${s}${selectedClass}" data-node="${key}" style="left:${x}%;top:${y}%" aria-label="${C.upgrades[key].name}, ${stateLabels[s]}, nível ${profile.levels[key]}, ${C.upgrades[key].currency==='gold'?'Nutrientes':'Imunidades'}" aria-pressed="${key===selected}" title="${C.upgrades[key].name}">${art(key)}${showBadge?`<span class="resource-badge">${coin(C.upgrades[key].currency)}</span>`:''}<span class="state-mark" aria-label="Nível ${profile.levels[key]}">${profile.levels[key]}${C.upgrades[key].currency==='gold'?'':'/'+C.upgrades[key].max}</span>${s==='locked'?`<span class="node-lock">${svg('lock')}</span>`:''}<span class="node-caption">${short[key]}</span></button>`;}
const caption=(title,x,y)=>`<h3 class="cluster-title" style="left:${x}%;top:${y}%">${title}</h3>`;
const legend=()=>'<div class="tree-legend"><span><i class="legend-dot"></i> Disponível</span><span><i class="legend-dot sel"></i> Seleção</span><span><i class="legend-dot lock"></i> Bloqueio</span><span><i class="legend-dot poor"></i> Sem saldo</span><span><i class="legend-dot done">✓</i> Concluído</span></div>';
function treeA(){return `<div class="tree a"><svg class="tree-links" aria-hidden="true"></svg><section class="currency-area gold-area"><div class="area-head">${coin('gold')}<h2>Nutrientes</h2><span class="amount" data-balance="gold">${E.format(profile.gold)}</span></div><div class="area-graph">${caption('Anticorpos',2,4)}${node('strength',17,20)}${node('agility',83,20)}${node('critChance',50,17)}${node('critDamage',50,38)}${caption('Especialização',2,47)}${node('multishot',17,60)}${node('piercing',50,60)}${node('power',83,60)}${caption('Barreira',2,76)}${node('wall',17,88)}${node('wallDamage',50,88)}${node('wallPulse',83,88)}</div></section><section class="currency-area yellow-area"><div class="area-head">${coin('yellow')}<h2>Imunidades</h2><span class="amount" data-balance="yellow">${profile.yellow.available}</span></div><div class="area-graph">${caption('Oxidação',1,4)}${node('fireDamage',16,20)}${node('fireArea',50,20)}${node('fireExtra',84,20)}${caption('Neutrófilos',1,38)}${node('iceArea',16,54)}${node('iceDuration',50,54)}${node('icePropagation',84,54)}${caption('Febre',1,76)}${node('feverPower',32,88)}${node('feverRepulsion',70,88)}</div></section></div>`;}
function gain(key,n){const f=D.format;
 if(key==='feverPower'){
  const level=profile.levels[key],units=D.feverPotencyUnits(level+n)-D.feverPotencyUnits(level);
  return `+${units}%<small>comuns · +${f(.3*units,1)}% chefes</small>`;
 }
 return {strength:`Dano +${f((1.05**n-1)*100,2)}%`,agility:`+${f((1.05**n-1)*100,2)}%`,critChance:`+${n}%`,critDamage:`+${10*n}%`,multishot:`+${10*n}%<small>anticorpo extra</small>`,piercing:`+${10*n}%<small>perfuração</small>`,power:`+${n} px`,wall:`+${10*n} HP`,wallDamage:`+${n}<small>dano/s</small>`,wallPulse:`−${f(.1*n)} s`,fireDamage:`+${D.starGain(profile,key,n)}<small>dano</small>`,fireArea:`+${D.starGain(profile,key,n)} px`,fireExtra:`+${20*n}%<small>explosão extra</small>`,iceArea:`+${8*n} px`,iceDuration:`+${f(D.starGain(profile,key,n))} s`,icePropagation:`+${10*n}%<small>${profile.levels.icePropagation<10?'propagação':'duração dupla'}</small>`,feverRepulsion:`+${f(D.starGain(profile,key,n))} px`}[key];}
function current(key){const l=profile.levels,s=D.stats(profile),f=D.format;
 if(key==='multishot')return `${s.arrows} + ${f(s.extraArrowChance*100)}% extra`;
 if(key==='piercing')return `${s.piercing} + ${f(s.pierceChance*100)}% extra`;
 if(key==='fireExtra')return `${Math.floor(l.fireExtra/5)} + ${l.fireExtra%5*20}% extra`;
 if(key==='feverPower'){const a=D.spellStats(profile,'lightning');return `${D.format(a.commonPercent*100,1)}% / ${D.format(a.bossPercent*100,1)}%`}
 if(key==='icePropagation'){const a=D.spellStats(profile,'ice');return `${f(a.propagation*100)}% / ${f(a.doubleDuration*100)}%`}
 return D.upgradeEffect(profile,key).replace(/^[^:]+: /,'');
}
function panel(){const key=selected,u=C.upgrades[key],q=D.quote(profile,key,u.currency==='gold'?batch:1),s=state(key),blocked=s==='locked',done=s==='complete',poor=!q.affordable;
 const requirement=blocked?`<span>${svg('lock')}</span> ${art(u.requires[0])}<span>${C.upgrades[u.requires[0]].name}</span><span class="require-pips" aria-label="${profile.levels[u.requires[0]]} de ${u.requires[1]} melhorias necessárias">${Array.from({length:u.requires[1]},(_,i)=>`<i class="${i<profile.levels[u.requires[0]]?'filled':''}"></i>`).join('')}</span>`:'';
 return `<aside class="inspector" aria-label="Detalhes do talento"><div class="section-label">${done?'Concluído':'Talento selecionado'}</div><div class="inspect-hero">${art(key)}</div><h2>${u.name}</h2>${done?`<div class="gain">${svg('check')}</div>`:`<div class="gain">${gain(key,q.count)}</div>`}<p class="current">Atual: <b data-current>${current(key)}</b></p>${!done?`<p class="next">Próximo: ${D.upgradeEffect(profile,key,q.count)}</p>`:''}${u.currency==='gold'&&!done?`<div class="batch" aria-label="Quantidade">${[1,10].map(n=>`<button data-batch="${n}" class="${batch===n?'active':''}" aria-pressed="${batch===n}">${n}×</button>`).join('')}</div>`:''}${!done?`<button class="buy" data-buy aria-label="Comprar ${u.name}" ${blocked||poor?'disabled':''}>${blocked?svg('lock'):''}<span class="cost">${coin(u.currency)}<b>${E.format(q.cost)}</b></span></button>`:'<div class="status-strip">✓ Concluído</div>'}<div class="panel-status" role="status">${blocked?requirement:poor&&!done?'Saldo insuficiente':''}</div>${D.talentDescription[key]?`<p class="talent-explanation">${D.talentDescription[key]}</p>`:''}</aside>`;
}
function drawEdges(){const board=root.querySelector('.tree');if(!board)return;const r=board.getBoundingClientRect(),edges=board.querySelector('.tree-links');edges.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);edges.innerHTML=Object.entries(C.upgrades).filter(([,u])=>u.requires).map(([k,u])=>{const a=board.querySelector(`[data-node="${u.requires[0]}"]`).getBoundingClientRect(),b=board.querySelector(`[data-node="${k}"]`).getBoundingClientRect(),x=a.x+a.width/2-r.x,y=a.y+a.height/2-r.y,X=b.x+b.width/2-r.x,Y=b.y+b.height/2-r.y;const bend=view==='a'&&u.requires[0]==='strength'&&k==='multishot'?`M${x} ${y} C${x+100} ${y+(Y-y)*.35} ${x+100} ${y+(Y-y)*.65} ${X} ${Y}`:view==='b'&&u.requires[0]==='strength'&&k==='multishot'?`M${x} ${y} C${x} ${y-70} ${X} ${Y-70} ${X} ${Y}`:`M${x} ${y} C${(x+X)/2} ${Math.abs(y-Y)<15?y-70:y} ${(x+X)/2} ${Math.abs(y-Y)<15?Y-70:Y} ${X} ${Y}`;return `<path data-from="${u.requires[0]}" data-to="${k}" d="${bend}" class="${D.unlocked(profile,k)?'':'locked'}"/>`;}).join('');}
const oldHome=D.UI.prototype.home,oldHud=D.UI.prototype.hud,oldAction=D.UI.prototype.action;
D.UI.prototype.action=function(action){if(action==='shop')this.tab='gold';oldAction.call(this,action);};
function sync(ui){profile=ui.app.profile;selected=ui.talentSelection||'strength';batch=ui.batch||1;root=ui.overlay;}
const wallet=()=>`<div class="wallet">${coin('gold')}<b>${E.format(profile.gold)}</b>${coin('yellow')}<b>${profile.yellow.available}</b></div>`;
const refundActions=()=>`<nav class="refund-actions133" aria-label="Reembolso de talentos">${[
 ['refund-nutrients','nutrientes','Reembolsar nutrientes'],
 ['refund-immunities','estrela_amarela','Reembolsar imunidades'],
 ['refund-red','estrela_vermelha','Reembolsar Adaptações']
].map(([action,icon,label])=>`<button data-action="${action}"><img src="${D.Assets.url(icon)}" alt="">${label}</button>`).join('')}</nav>`;
const header=(title)=>`<header class="topbar"><button class="back" data-action="home" aria-label="Mapa">${svg('back')}</button>${D.Assets.markup('logo_imunodef','IMUnoDEF','logo')}<h1>${title}</h1><div class="meta">${title==='Talentos'?'':wallet()}<button class="quiet" data-menu aria-label="Menu">${svg('settings')}</button></div></header><nav class="evolution-nav" aria-label="Melhorias"><button data-action="shop">Talentos</button><button data-go-bows>Arsenal</button><button data-go-red>Adaptações</button></nav>${title==='Talentos'?refundActions():''}`;
D.UI.prototype.menu=function(opener=document.activeElement){
 if(this.settingsContext)return;
 const context={nodes:[...this.overlay.childNodes],className:this.overlay.className,lastView:this.lastView,focus:opener,observer:this.treeObserver,scroll:[this.overlay,...this.overlay.querySelectorAll('*')].filter(n=>n.scrollTop||n.scrollLeft).map(n=>({node:n,top:n.scrollTop,left:n.scrollLeft}))};
 context.nodes.forEach(n=>n.remove());this.settingsContext=context;
 this.show(
  `<section class="modal settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title">
    <header class="settings-heading">
      <span class="settings-emblem" aria-hidden="true">${svg('settings')}</span>
      <h2 id="settings-title">Configurações</h2>
      <button class="settings-close" type="button" data-close-settings aria-label="Fechar configurações">${svg('close')}</button>
    </header>
    <div class="settings-layout">
      <section class="settings-audio" aria-labelledby="settings-audio-title">
        <h3 id="settings-audio-title">${svg('sound')} Áudio</h3>
        ${this.audioControls()}
      </section>
      <section class="settings-language162" aria-labelledby="settings-language-title">
        <h3 id="settings-language-title">Idioma / Language</h3>
        <div class="lang-switch162" role="group" aria-label="Idioma / Language">
          <button type="button" data-lang="pt" aria-pressed="${D.I18N && D.I18N.lang() === 'pt'}">PT</button>
          <button type="button" data-lang="en" aria-pressed="${D.I18N && D.I18N.lang() === 'en'}">EN</button>
        </div>
      </section>
      <div class="stack settings-actions" role="group" aria-label="Opções do jogo">
        <button type="button" data-help>${svg('info')}<span>Como jogar</span></button>
        <button type="button" data-fullscreen>${svg('fullscreen')}<span>Tela cheia</span></button>
        <button type="button" data-action="home">${svg('map')}<span>Voltar ao mapa</span></button>
      </div>
    </div>
   </section>`,
  'settings-screen'
 );
 const dialog=this.overlay.querySelector('.settings-modal');
 const close=dialog.querySelector('[data-close-settings]');
 close.onclick=()=>this.closeSettings();
 close.focus({preventScroll:true});
 dialog.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close.click();}
  if(event.key!=='Tab')return;
  const controls=[...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled)')];
  const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
 this.overlay.querySelector('[data-help]').onclick=()=>{this.settingsContext=null;this.help();};
 this.overlay.querySelector('[data-fullscreen]').onclick=()=>document.querySelector('#fullscreen').click();
 dialog.querySelectorAll('[data-lang]').forEach(b=>{b.onclick=()=>{D.I18N?.setLang(b.dataset.lang);dialog.querySelectorAll('[data-lang]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};});
 this.overlay.querySelector('[data-action="home"]').addEventListener('click',()=>{this.settingsContext=null;});
};
D.UI.prototype.closeSettings=function(){const c=this.settingsContext;if(!c)return;this.settingsContext=null;this.overlay.replaceChildren(...c.nodes);this.overlay.className=c.className;this.lastView=c.lastView;this.treeObserver=c.observer;D.Mobile126.refresh?.();const tree=this.overlay.querySelector('.tree');if(tree&&this.treeObserver)this.treeObserver.observe(tree);for(const s of c.scroll){s.node.scrollTop=s.top;s.node.scrollLeft=s.left;}c.focus?.focus({preventScroll:true});};
function bindMenu(ui){ui.overlay.querySelectorAll('[data-menu]').forEach(b=>b.onclick=()=>ui.menu(b));ui.overlay.querySelectorAll('[data-go-bows]').forEach(b=>b.onclick=()=>ui.shop('bows'));ui.overlay.querySelectorAll('[data-go-red]').forEach(b=>b.onclick=()=>ui.shop('red'));}
D.UI.prototype.shop=function(tab){if(tab)this.tab=tab;this.lastView='shop';sync(this);if(this.tab==='bows'){this.emitters();return;}if(this.tab==='red'){this.redStars();return;}this.tab='gold';const scroll=this.overlay.querySelector('.tree-viewport')?.scrollTop||0;
this.show(`<section id="screen" class="live-screen">${header('Talentos')}<section class="workspace"><div class="tree-viewport" tabindex="0" aria-label="Talentos; arraste ou use as setas para explorar">${treeA()}</div>${panel()}</section></section>`,'talent-screen');this.overlay.querySelector('.tree-viewport').scrollTop=scroll;
this.overlay.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>{this.talentSelection=b.dataset.node;D.Audio.event('select');this.shop();this.overlay.querySelector(`[data-node="${this.talentSelection}"]`)?.focus({preventScroll:true});});
this.overlay.querySelectorAll('[data-batch]').forEach(b=>b.onclick=()=>{this.batch=+b.dataset.batch;this.shop();});
this.overlay.querySelector('[data-buy]')?.addEventListener('click',()=>{if(performance.now()<(this.purchaseUntil||0))return;this.purchaseUntil=performance.now()+300;if(D.buyUpgrade(this.app.profile,this.talentSelection||'strength',C.upgrades[selected].currency==='gold'?batch:1)){D.Audio.event('buy');this.shop();this.overlay.querySelector(`[data-node="${selected}"]`)?.classList.add('just-improved');this.overlay.querySelectorAll('[data-balance]').forEach(b=>b.classList.add('balance-updated'));this.overlay.querySelector('[data-buy]')?.focus({preventScroll:true});this.hud();}});
bindMenu(this);this.treeObserver=new ResizeObserver(drawEdges);this.treeObserver.observe(this.overlay.querySelector('.tree'));requestAnimationFrame(drawEdges);
};
D.UI.prototype.emitters=function(){sync(this);const id=this.emitterSelection||profile.bow,b=C.bows.find(b=>b.id===id),owned=profile.owned.includes(id),equipped=profile.bow===id,poor=E.amount(profile.gold)<BigInt(b.cost);
const attributes=[['Dano',`${b.damage*100}%`,'v112/assets_principais/interface/status_dano'],['Velocidade',`${b.rate*100}%`,'v112/assets_principais/interface/status_velocidade'],['Perfuração',id==='power'?'200%':'100%','interface/talento_perfuracao_molecular'],['Efeito Especial',id==='phantom'?'Dobro de anticorpos':id==='thermal'?'Febre automática (5–20 s) · Integridade 50%':'—','v112/assets_principais/interface/status_efeito_especial']];
this.show(`<section id="screen" class="live-screen">${header('Arsenal')}<section class="emitter-layout"><nav class="emitter-list">${C.bows.map(b=>`<button class="emitter-option ${b.id===id?'selected':''}" data-emitter="${b.id}">${img(bows[b.id])}<span>${b.name}${b.id===profile.bow?'<small> · Equipado</small>':''}</span></button>`).join('')}</nav><div class="emitter-show">${img(bows[id],b.name)}<h2>${b.name}</h2></div><aside class="emitter-stats">${attributes.map(([name,value,icon])=>`<div class="attribute" data-attribute="${name}">${img(icon)}<span><small>${name}</small><b>${value}</b></span></div>`).join('')}<p class="emitter-cost">${b.cost?`${coin('gold')} ${E.format(b.cost)}`:'Gratuito'}</p><button class="buy" data-equip ${equipped||profile.battle||!owned&&poor?'disabled':''}>${equipped?'Equipado':owned?'Equipar':'Comprar e equipar'}</button>${!owned&&poor?'<span>Saldo insuficiente</span>':''}</aside></section></section>`,'talent-screen');
this.overlay.querySelectorAll('[data-emitter]').forEach(el=>el.onclick=()=>{this.emitterSelection=el.dataset.emitter;D.Audio.event('select');this.emitters();});this.overlay.querySelector('[data-equip]').onclick=()=>{if(D.buyBow(this.app.profile,id)){D.Audio.event('equip');this.emitters();this.hud();}};bindMenu(this);
};
D.UI.prototype.redStars=function(){sync(this);this.lastView='shop';this.tab='red';const unlocked=D.redUnlocked(profile);
this.show(`<section id="screen" class="live-screen red-screen">${header('Adaptações')}<div class="red-summary">${coin('red')}<b>${profile.red.available}</b><span>Adaptações disponíveis</span><button class="refund-red-button" data-action="refund-red" ${profile.battle||!profile.red.invested?'disabled':''}>Reembolsar adaptações</button></div>${unlocked?`<div class="red-grid">${Object.values(C.redUpgrades).map(u=>{const owned=D.hasRed(profile,u.id);return `<article class="red-card ${owned?'acquired':''}">${D.Assets.markup(u.art,'','red-upgrade-art')}<div><h2>${u.name}</h2><p>${u.desc}</p></div><button data-buy-red="${u.id}" ${owned||profile.battle||profile.red.available<u.cost?'disabled':''}>${owned?'✓ Adquirido':`${coin('red')} ${u.cost}`}</button></article>`;}).join('')}</div>`:`<div class="red-locked">${svg('lock')}${coin('red')}<h2>Vença 1 fase na Infecção Severa</h2><p>Uma vitória libera as Adaptações.</p></div>`}</section>`,'talent-screen');
bindMenu(this);this.overlay.querySelectorAll('[data-buy-red]').forEach(b=>b.onclick=()=>{if(D.buyRed(this.app.profile,b.dataset.buyRed)){D.Audio.event('buy');this.redStars();this.hud();}else this.toast('Compra cancelada. Verifique o saldo e o salvamento.');});
};
D.UI.prototype.home=function(){oldHome.call(this);this.overlay.querySelector('.campaign-header h2')?.remove();this.overlay.querySelector('.region-tabs')?.remove();const header=this.overlay.querySelector('.campaign-header');header.querySelector('.audio-controls')?.remove();const menu=document.createElement('button');menu.className='quiet';menu.dataset.menu='';menu.innerHTML=svg('settings');menu.ariaLabel='Menu';menu.onclick=()=>this.menu(menu);header.append(menu);const p=this.app.profile;this.overlay.querySelector('.shop-wallet').innerHTML=`${coin('gold')} ${E.format(p.gold)} ${coin('yellow')} ${p.yellow.available} <button class="quiet" data-adapt>${coin('red')} ${p.red.available}</button>`;this.overlay.querySelector('[data-adapt]').onclick=()=>this.shop('red');this.overlay.querySelector('.campaign-footer')?.remove();const talents=document.createElement('button');talents.textContent='Talentos';talents.className='quiet';talents.onclick=()=>this.shop('gold');header.append(talents);const version=document.createElement('span');version.className='release-tag';version.textContent='V1.17';header.append(version);this.overlay.querySelectorAll('.stage-node.locked').forEach(n=>n.insertAdjacentHTML('beforeend',`<span class="stage-lock">${svg('lock')}</span>`));};
D.UI.prototype.hud=function(){oldHud.call(this);const g=this.app.game;document.querySelector('#pause').title='Pausa e opções';document.querySelectorAll('.spell').forEach(b=>{const key=b.dataset.spell,cd=g?.cooldowns[key]||0;b.removeAttribute('title');b.setAttribute('aria-label',`${C.spells[key].name}, tecla ${['fire','ice','lightning'].indexOf(key)+1}`);b.setAttribute('aria-disabled',String(cd>0));});};
D.UI.prototype.result=function(r){this.lastView='result';this.resultData=r;clearTimeout(this.resultTimer);if(r.victory)D.Soundtrack142.victory(r);else D.Audio.event('finish',r);const region=D.region(r.stage),win=r.victory,normal=r.mode==='normal';
this.show(`<section class="outcome ${win?'won':'lost'}" data-step="0"><div class="outcome-art">${img('barreira/'+(win?'barreira_integra':'barreira_critica'),'Barreira '+(win?'protegida':'comprometida'),'outcome-barrier')}${img('emissores/emissor_igg','','outcome-defender')}${img('personagens/'+({5:'boss_biofilme_mae',10:'boss_colosso_fungico',16:'boss_celula_fabrica',22:'boss_colonia_alfa'}[r.stage]||'virus_espinhoso'),'Ameaça','outcome-threat')}${win?img('efeitos/impacto_critico','','outcome-impact'):''}</div><div class="outcome-content"><div class="eyebrow">${region.name} · ${r.stage} · ${normal?'Normal':'Infecção Severa'}</div><h2>${win?'Ameaça neutralizada':'Barreira comprometida'}</h2><div class="outcome-rank reveal rank">${win&&normal?`<span>Classificação obtida</span><div class="earned-stars">${Array(r.rating).fill(img('interface/estrela_amarela','Imunidade de classificação')).join('')}</div>${r.rating>r.previous?'<b>Novo recorde</b>':''}`:win?`${img('interface/emblema_hard','Infecção Severa concluída','hard-award')}<b>Infecção Severa concluída</b>`:'<b>A ameaça avançou</b>'}</div><div class="outcome-rewards reveal rewards"><div>${coin('gold')}<b data-count133="${E.amount(r.gold)}">+0</b><small>Nutrientes obtidos</small></div>${r.yellow?`<div>${coin('yellow')}<b>+${r.yellow}</b><small>Novas Imunidades</small></div>`:win&&normal?'<small>Sem novas Imunidades</small>':''}${r.red?`<div>${coin('red')}<b>+${r.red}</b><small>Nova Adaptação</small></div>`:win&&!normal?'<small>Adaptação já conquistada</small>':''}</div><p class="outcome-unlock reveal rewards">${win&&r.stage===22&&normal?'Campanha concluída':r.hardUnlocked?'Infecção Severa liberado':win&&r.previous===0&&r.stage<22&&normal?`Fase ${r.stage+1} liberada`:''}</p><div class="outcome-actions reveal actions"><button class="buy" data-result-action="talents">Melhorar talentos ${svg('arrow')}</button><button class="quiet" data-result-action="${win?'home':'retry'}">${win?'Continuar':'Tentar novamente'}</button><button class="quiet" data-result-action="home">Mapa</button><details><summary>Detalhes</summary><p>Dano acumulado: ${D.format(r.damageTaken)} / ${r.initialMaxHp} HP</p><p>Invasores: ${r.kills} / ${r.total??D.stageTotal(r.stage)} · Invasores adicionais: ${r.summonKills}</p>${normal?`<p>Melhor anterior: ${r.previous} ★ · Novas Imunidades: ${r.yellow}</p>`:''}</details></div></div><button class="outcome-skip">Pular animação</button></section>`,'result-screen');
const scene=this.overlay.querySelector('.outcome'),skipButton=scene.querySelector('.outcome-skip');
let step=0,armedAt=Infinity,countDone=false,stopCount;
const countFinished=()=>{countDone=true;skipButton.hidden=step>=3;};
const advance=()=>{
 scene.dataset.step=++step;
 if(step===2){stopCount=D.animateRewards133(scene,countFinished);}
 if(step===3){
  armedAt=performance.now()+350;
  skipButton.hidden=countDone;
  return;
 }
 this.resultTimer=setTimeout(advance,400);
};
const skip=()=>{
 if(step===3&&countDone)return;
 clearTimeout(this.resultTimer);
 step=3;scene.dataset.step=3;armedAt=performance.now()+350;
 if(stopCount)stopCount();else D.finishRewards133(scene);
 countFinished();
};
skipButton.onclick=e=>{e.stopPropagation();skip();};
scene.addEventListener('pointerup',e=>{if(!countDone&&!e.target.closest('button,details'))skip();});
scene.addEventListener('keydown',e=>{if(!countDone&&e.target===scene&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();skip();}});
scene.querySelectorAll('[data-result-action]').forEach(b=>b.onclick=()=>{if(performance.now()<armedAt)return;this.action(b.dataset.resultAction);});
scene.tabIndex=-1;scene.focus();
// Let presentation adapters attach the Antigen counter before a reduced-motion skip.
if(matchMedia('(prefers-reduced-motion:reduce)').matches)queueMicrotask(skip);
else this.resultTimer=setTimeout(advance,350);
};
})(window.Defender);
