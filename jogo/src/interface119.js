(function(D){
'use strict';D.VERSION='V1.19';const P=D.UI.prototype;
const esc=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const home=P.home;
P.home=function(){
 home.call(this);const version=this.overlay.querySelector('.release-tag');if(version)version.textContent=D.VERSION;const p=this.app.profile,board=this.overlay.querySelector('.map-board');if(!board)return;
 const unlocked=D.endlessUnlocked(p),blocked=!!p.battle&&p.battle.mode!=='endless',portal=document.createElement('button');
 portal.className='endless-portal119'+(!unlocked?' locked':'');portal.dataset.endless='';portal.setAttribute('aria-label',unlocked?'Endless, sobrevivência sem fim':'Endless bloqueado. Vença a fase 3.');portal.setAttribute('aria-disabled',String(!unlocked||blocked));
 portal.innerHTML=`<span class="portal-art119"><img src="assets/interface/portal_endless.webp" alt="" draggable="false">${!unlocked?'<i aria-hidden="true">🔒</i>':''}</span><b>Endless</b>${!unlocked?'<small>Vença a fase 3</small>':''}`;
 portal.onclick=()=>{if(!unlocked){D.Audio.event('unavailable');this.toast('Endless · vença a fase 3');return;}if(blocked){this.toast('Retome ou encerre a batalha atual.');return;}D.Audio.event('select');this.endlessMenu();};board.append(portal);
};
const pause=P.pause;P.pause=function(){pause.call(this);if(this.app.game?.rulesVersion<19){const root=this.overlay.querySelector('.modal');if(root){const note=document.createElement('small');note.className='season-preserved119';note.textContent='Tentativa anterior preservada. Novos efeitos dos emissores na próxima batalha.';root.append(note);}}};
const perks={
 basic:[['Equilibrado','Sem bônus ou penalidades.','nucleo_secretor','neutral']],
 power:[['Perfuração ×2','Dobra o bônus de perfuração dos talentos.','talento_perfuracao_molecular','benefit'],['+1 alvo mínimo','Sem talentos, atravessa o primeiro inimigo e atinge mais um.','talento_perfuracao_molecular','benefit'],['Dano: 50%','Cada anticorpo causa 50% do dano padrão.','status_dano','penalty'],['Febre: 20% → Redes','Cada Febre tem 20% de ativar Neutrófilos com propagação.','propagacao_icone','benefit']],
 hurricane:[['Disparos ×2','Dispara duas vezes mais rápido.','status_velocidade','benefit'],['Dano: 50%','Cada anticorpo causa 50% do dano padrão.','status_dano','penalty'],['Oxidação · 10 s','Ativa Oxidação a cada 10 s sobre um grupo de invasores. Recarga manual independente.','oxidacao_potencia','benefit']],
 phantom:[['Anticorpos ×2','Dobra os anticorpos por disparo, inclusive extras probabilísticos.','talento_anticorpos_multiplos','benefit'],['Cadência: −50%','Opera com 50% da frequência padrão de disparo.','status_velocidade','penalty'],['Neutrófilos · 10 s','Ativa Neutrófilos a cada 10 s sobre as ameaças mais próximas da barreira.','neutrofilos_area','benefit']],
 thermal:[['Crítico: +10%','Adiciona 10% à chance crítica, até 100%.','impacto_critico','benefit'],['Febre · 15 s','Ativa Febre a cada 15 s. Recarga manual independente.','febre_icone','benefit'],['Integridade: −30%','Reduz a integridade-base e dos talentos em 30%. Evoluções fixas de HP são preservadas.','icone_integridade_celular','penalty']]
};
const emitters=P.emitters;
P.emitters=function(){
 emitters.call(this);const p=this.app.profile,id=this.emitterSelection||p.bow,s=D.stats({...p,bow:id}),root=this.overlay.querySelector('.emitter118');if(!root)return;root.classList.add('emitter119');root.dataset.emitterId=id;
 const layout=root.querySelector('.forge-layout'),hero=root.querySelector('.forge-hero'),evolution=root.querySelector('.forge-evolution'),list=root.querySelector('.forge-list'),content=document.createElement('div');content.className='forge-content119';content.append(hero,evolution);layout.prepend(content);layout.append(list);
 const guaranteed=s.arrows*s.arrowFactor+(s.specialArrows||0),expected=(s.arrows+s.extraArrowChance)*s.arrowFactor+(s.specialArrows||0),f=D.format;
 const rows=[['ATK',f(s.damage,2),'Dano de cada anticorpo, antes das resistências.'],['Disparos/s',f(1/s.interval,2),'Quantidade de disparos por segundo.'],['Anticorpos',f(guaranteed),`${guaranteed} garantidos por disparo${s.extraArrowChance?`; ${f(s.extraArrowChance*100)}% de +${s.arrowFactor}`:''}.`],['DPS direto',f(s.damage*expected/s.interval,2),'Dano teórico dos anticorpos. Não inclui crítico, habilidades, perfuração ou sentinela.'],['Crítico',f(s.critical*100)+'%','Chance efetiva de acerto crítico, limitada a 100%.'],['Integridade',f(s.maxHp)+' HP','Integridade máxima efetiva da barreira com os bônus deste emissor.']];
 root.querySelector('.forge-attributes').innerHTML=rows.map(([label,value,hint])=>`<button type="button" class="forge-attribute stat-hint119" data-hint="${esc(hint)}" aria-label="${esc(label+': '+value)}"><small>${label}</small><b>${value}</b></button>`).join('');
 const chips=document.createElement('div');chips.className='emitter-perks119';chips.setAttribute('aria-label','Efeitos especiais');chips.innerHTML=(D.PERKS131||perks)[id].map(([label,hint,art,tone])=>`<button type="button" class="perk119 ${tone}" data-hint="${esc(hint)}">${D.Assets.markup(art,'','perk-art119')}<span>${label}</span></button>`).join('');hero.querySelector('h2').after(chips);this.bindHints119(root);D.Assets.decorate();
};
let active=null;
function closeHint(){if(!active)return;active.trigger.removeAttribute('aria-describedby');active.trigger.setAttribute('aria-expanded','false');active.tip.remove();active=null;}
const show=P.show,hide=P.hide;
P.show=function(...args){closeHint();return show.apply(this,args);};P.hide=function(...args){closeHint();return hide.apply(this,args);};
P.bindHints119=function(root){
 const open=trigger=>{
  closeHint();const tip=document.createElement('div');tip.className='emitter-hint119';tip.id='emitter-hint119';tip.setAttribute('role','tooltip');tip.textContent=trigger.dataset.hint;document.body.append(tip);trigger.setAttribute('aria-describedby',tip.id);trigger.setAttribute('aria-expanded','true');active={trigger,tip};
  const box=trigger.getBoundingClientRect(),size=tip.getBoundingClientRect(),vw=innerWidth,vh=innerHeight,margin=8;
  const candidates=[{x:box.x+(box.width-size.width)/2,y:box.y-size.height-margin},{x:box.x+(box.width-size.width)/2,y:box.bottom+margin},{x:box.right+margin,y:box.y+(box.height-size.height)/2},{x:box.x-size.width-margin,y:box.y+(box.height-size.height)/2}];
  const buttons=[...root.querySelectorAll('[data-roll],[data-equip],[data-refund-evolution],[data-emitter]')].map(el=>el.getBoundingClientRect());
  for(const position of candidates){position.x=Math.max(8,Math.min(vw-size.width-8,position.x));position.y=Math.max(8,Math.min(vh-size.height-8,position.y));position.score=buttons.reduce((n,b)=>n+Math.max(0,Math.min(position.x+size.width,b.right)-Math.max(position.x,b.x))*Math.max(0,Math.min(position.y+size.height,b.bottom)-Math.max(position.y,b.y)),0);}
  const position=candidates.sort((a,b)=>a.score-b.score)[0];tip.style.left=position.x+'px';tip.style.top=position.y+'px';
 };
 root.querySelectorAll('[data-hint]').forEach(trigger=>{
  let pointer='';trigger.setAttribute('aria-expanded','false');
  trigger.addEventListener('pointerdown',e=>pointer=e.pointerType);
  trigger.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')open(trigger);});
  trigger.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&document.activeElement!==trigger&&active?.trigger===trigger)closeHint();});
  trigger.addEventListener('focus',()=>{if(pointer!=='touch')open(trigger);});
  trigger.addEventListener('blur',()=>{if(active?.trigger===trigger)closeHint();});
  trigger.addEventListener('click',e=>{if(pointer==='touch'||e.detail===0){if(active?.trigger===trigger)closeHint();else open(trigger);}});
  trigger.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){closeHint();e.preventDefault();e.stopPropagation();}});
 });
};
document.addEventListener('pointerdown',e=>{if(active&&!active.trigger.contains(e.target))closeHint();});document.addEventListener('scroll',closeHint,true);window.addEventListener('resize',closeHint);
})(window.Defender);
