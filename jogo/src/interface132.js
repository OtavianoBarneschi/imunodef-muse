// Shared presentation only. Balances remain owned by the existing profile/economy.
(function(D){
'use strict';D.VERSION='V1.32';
const P=D.UI.prototype;
const resources=D.Resources132=[
 {key:'gold',name:'Nutrientes',icon:'nutrientes',value:p=>p.gold},
 {key:'fragments',name:'Antígenos',icon:'fragmentos',value:p=>p.fragments.available},
 {key:'yellow',name:'Imunidades',icon:'estrela_amarela',value:p=>p.yellow.available},
 {key:'red',name:'Adaptações',icon:'estrela_vermelha',value:p=>p.red.available}
];
P.resources132=function(battle=false){return `<div class="resources132 ${battle?'battle-resources132':''}" aria-label="Recursos disponíveis">${resources.filter(r=>!battle||['gold','fragments'].includes(r.key)).map(r=>`<span class="resource132" data-resource132="${r.key}" title="${r.name}"><img src="${D.Assets.url(r.icon)}" alt="${r.name}"><b>${D.Economy.format(r.value(this.app.profile))}</b></span>`).join('')}</div>`;};
P.syncResources132=function(){for(const host of document.querySelectorAll('[data-resource132]')){const r=resources.find(r=>r.key===host.dataset.resource132),value=D.Economy.format(r.value(this.app.profile));const b=host.querySelector('b');if(b.textContent!==value)b.textContent=value;host.setAttribute('aria-label',r.name+': '+value);}};
P.wallet=function(){return this.resources132().replace('class="resources132 ','class="shop-wallet resources132 ');};
for(const name of ['home','shop','emitters','redStars']){
 const original=P[name];P[name]=function(...args){const result=original.apply(this,args);
 const header=this.overlay.querySelector('.campaign-header,.topbar,.talent-header');
 if(header){header.querySelectorAll('.shop-wallet,.wallet,.resources132').forEach(el=>el.remove());
 header.querySelector('.meta .fragment-icon')?.remove();
 // Arsenal's old meta contains only its antigen balance.
 const meta=header.querySelector('.meta');if(name==='emitters'&&meta)meta.querySelectorAll(':scope > b').forEach(el=>el.remove());
 (meta||header).insertAdjacentHTML('afterbegin',this.resources132());}
 if(name==='home'){const red=header?.querySelector('[data-resource132="red"]');if(red){red.setAttribute('role','button');red.tabIndex=0;red.onclick=()=>this.shop('red');red.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();red.click();}};}}
 if(header)buttons(header);this.syncResources132();return result;};
}
const hud=P.hud;P.hud=function(...args){const result=hud.apply(this,args),top=document.querySelector('.hud-top');if(top&&!top.querySelector('.resources132'))top.querySelector('.currency').insertAdjacentHTML('afterend',this.resources132(true));this.syncResources132();return result;};
// Reusable semantic variants; decorative game controls keep their original geometry/art.
function buttons(root){for(const b of root.querySelectorAll('button')){
 if(b.matches('.node,.talent-node,.stage-node,[data-node],[data-stage],.spell,.forge-attribute'))continue;
 b.classList.add('game-button132');
 if(b.matches('.primary,[data-popup-play],[data-play]'))b.classList.add('action-primary132');
 if(b.matches('.buy,.panel-buy,[data-buy],[data-buy-red],[data-confirm-red130],[data-equip],[data-roll],[data-confirm]'))b.classList.add('action-buy132');
 if(b.matches('[data-action="reset"],[data-reset],[data-action="confirm-reset"],[data-action="confirm-reset-profile"],[data-action="reset-confirm"]'))b.classList.add('action-danger132');
 }}
const show=P.show;P.show=function(...args){const result=show.apply(this,args);buttons(this.overlay);return result;};
for(const name of ['menu','pause','result','stagePopup']){const original=P[name];P[name]=function(...args){const result=original.apply(this,args);buttons(this.overlay);return result;};}
// Reward events repaint the same component before the next frame.
const connect=D.Mobile126.connect;D.Mobile126.connect=function(app,...args){if(!app.resourcesConnected132){app.resourcesConnected132=true;const event=app.event;app.event=function(...values){const result=event.apply(this,values);app.ui.syncResources132();return result;};}const result=connect.call(this,app,...args);buttons(document.getElementById('entry126'));return result;};
})(window.Defender);
