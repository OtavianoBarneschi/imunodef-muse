// V1.17 presentation adapter. All transactions and simulations remain V1.16.
(function(D){
'use strict';D.VERSION='V1.17';const P=D.UI.prototype;
const show=P.show;P.show=function(html,kind){show.call(this,html,kind);this.overlay.dataset.view=this.lastView||'panel';
 this.overlay.querySelectorAll('.red-card,.emitter-option,.node,.special-options button').forEach(el=>{el.removeAttribute('title');});
 this.overlay.querySelectorAll('.red-card').forEach(card=>{card.tabIndex=0;card.setAttribute('aria-label',card.innerText);});
};
const pause=P.pause;P.pause=function(){pause.call(this);this.overlay.classList.add('pause117');};
const popup=P.stagePopup;P.stagePopup=function(){popup.call(this);this.overlay.querySelector('.stage-popup')?.classList.toggle('hard117',this.app.profile.mode==='hard');};
const result=P.result;P.result=function(r){result.call(this,r);const scene=this.overlay.querySelector('.outcome');if(!scene)return;
 scene.classList.add(r.victory?'cinema117':'organic117');
 if(r.victory){const controls=document.createElement('div');controls.className='result-controls117';scene.querySelectorAll('.outcome-actions>button').forEach(button=>controls.append(button));scene.append(controls);}
 scene.querySelector('h2').textContent=r.victory?(r.mode==='hard'?'Vitória na Infecção Severa!':'Vitória Imunológica!'):'Barreira comprometida';
 const total=r.fragmentEarned??this.app.game?.fragmentEarned;if(total!=null){const slot=document.createElement('div');slot.className='fragment-result117';slot.innerHTML=`<img src="assets/interface/fragmentos.webp" alt="Antígenos"><b data-count133="${D.Economy.amount(total)}">+0</b><small>Antígenos obtidos</small>`;scene.querySelector('.outcome-rewards').append(slot);}
};
})(window.Defender);
