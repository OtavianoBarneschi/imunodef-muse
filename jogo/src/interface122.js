(function(D){
'use strict';D.VERSION='V1.22';
// Remove purchase dependencies, retaining the existing prices and transaction ledger.
for(const u of Object.values(D.CONFIG.upgrades))u.requires=null;
D.unlocked=(p,key)=>!!D.CONFIG.upgrades[key];
// The old dependency also gated the innate 5% critical chance. Removing purchase
// prerequisites must not grant that combat bonus to an uninvested legacy profile.
const stats=D.stats;D.stats=function(p,...args){const s=stats.call(this,p,...args);if(p.levels.strength<5&&!p.levels.critChance)s.critical=Math.max(0,s.critical-.05);return s;};
const P=D.UI.prototype,shop=P.shop;
P.shop=function(tab){
 const key=this.talentSelection||'strength',q=D.quote(this.app.profile,key,10),ten=D.CONFIG.upgrades[key]?.currency==='gold'&&q?.count===10&&q.affordable;
 if(this.batch===10&&!ten)this.batch=1;
 this.tenVisible122=!!ten;
 shop.call(this,tab);
 const root=this.overlay.querySelector('.heroic-talents121');if(!root)return;
 const control=root.querySelector('[data-batch="10"]');if(control&&!ten)control.remove();
 root.querySelectorAll('.tree-links,.talent-links,.tree-legend,.node-lock').forEach(n=>n.remove());
 root.querySelectorAll('.node.locked').forEach(n=>n.classList.remove('locked'));
};
const hud=P.hud;P.hud=function(...args){hud.apply(this,args);if(!this.overlay.querySelector('.heroic-talents121'))return;const key=this.talentSelection||'strength',q=D.quote(this.app.profile,key,10),ten=!!(D.CONFIG.upgrades[key]?.currency==='gold'&&q?.count===10&&q.affordable);if(ten!==this.tenVisible122)this.shop();};
const emitters=P.emitters;P.emitters=function(...args){emitters.apply(this,args);this.overlay.querySelector('#screen')?.classList.add('lab-arsenal122');};
const red=P.redStars;P.redStars=function(...args){red.apply(this,args);this.overlay.querySelector('#screen')?.classList.add('lab-red122');};
})(window.Defender);
