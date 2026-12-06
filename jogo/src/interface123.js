// UI-only integration of supplied artwork. No transactions or simulation hooks.
(function(D){
'use strict';D.VERSION='V1.25';const P=D.UI.prototype;
const image=(id,cls)=>`<img class="${cls}" src="${D.Assets.url(id)}" alt="">`;
function decorate(root){
 root.querySelectorAll('[data-ranking],.ranking118 h2').forEach(el=>{if(el.querySelector('.ranking-art123'))return;el.textContent=el.textContent.replace('🏆','').trim();el.insertAdjacentHTML('afterbegin',image('medalha_ranking','ranking-art123'));});
 const seal=root.querySelector('.supreme-seal');if(seal&&!seal.querySelector('img')){seal.querySelector('span')?.remove();seal.insertAdjacentHTML('afterbegin',image('emblema_supremo','supreme-art123'));}
 const reveal=root.querySelector('.supreme118');if(reveal&&!reveal.querySelector('.supreme-art123'))reveal.insertAdjacentHTML('afterbegin',image('emblema_supremo','supreme-art123'));
}
const show=P.show;P.show=function(...args){show.apply(this,args);decorate(this.overlay);};
const result=P.result;P.result=function(r){result.call(this,r);decorate(this.overlay);const banner=this.overlay.querySelector('.new-record118 .record-banner118');if(banner)banner.insertAdjacentHTML('afterbegin',image('emblema_recorde','record-art123'));};
})(window.Defender);

(function (D) {
  const home = D.UI.prototype.home;
  D.UI.prototype.home = function () {
    home.call(this);
    const screen = this.overlay.querySelector('.campaign-screen');
    if (!screen) return;
    const region = D.region(this.app.profile.stage);
    const art = D.Assets.url(D.Assets.regions[region.id]);
    screen.style.setProperty('--campaign-tissue', 'url("' + art + '")');
  };
})(window.Defender);
