(function(D){
'use strict';const P=D.UI.prototype;
const icon=id=>D.Assets.markup(id,'','resource129');
function tabs(ui){
 for(const b of ui.overlay.querySelectorAll('.evolution-nav button')){
  const text=b.textContent.trim();
  if(text===b.closest('#screen').querySelector('.topbar h1')?.textContent.trim())b.setAttribute('aria-current','page');
  if(text==='Talentos')b.innerHTML=icon('nutrientes')+icon('estrela_amarela')+'<span>Talentos</span>';
  if(text==='Arsenal')b.innerHTML=icon('fragmentos')+'<span>Arsenal</span>';
  if(text==='Adaptações')b.innerHTML=icon('estrela_vermelha')+'<span>Adaptações</span>';
 }
 D.Assets.decorate();
}
for(const name of ['shop','emitters','redStars']){const original=P[name];P[name]=function(...args){const result=original.apply(this,args);tabs(this);return result;};}
P.pause=function(){
 this.lastView='pause';const g=this.app.game;
 this.show(`<section class="pause129" role="dialog" aria-modal="true" aria-labelledby="pause-title129"><div class="eyebrow">FASE ${String(g.stage).padStart(2,'0')} · ${g.mode==='hard'?'INFECÇÃO SEVERA':g.mode==='endless'?'ENDLESS':'NORMAL'}</div><div class="pause-emblem129" aria-hidden="true">Ⅱ</div><h2 id="pause-title129">Defesa em pausa</h2><button class="primary" data-action="resume">Continuar batalha ▸</button><div class="pause-options129"><button data-action="restart">Recomeçar fase</button><button data-action="leave-shop">Melhorar defesa</button><button data-action="home">Salvar e voltar ao mapa</button></div><div class="pause-audio129">${this.audioControls()}</div><small>Ao recomeçar, os Nutrientes conquistados permanecem.</small></section>`,'pause-screen129');
 this.overlay.querySelector('[data-action="resume"]')?.focus();
};
})(window.Defender);
