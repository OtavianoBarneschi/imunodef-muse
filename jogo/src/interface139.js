(function(D){
  'use strict';
  D.VERSION='V1.40';
  const show=D.UI.prototype.show;
  D.UI.prototype.show=function(...args){const result=show.apply(this,args);D.Mobile126.refresh?.();return result;};
  const shop=D.UI.prototype.shop;
  D.UI.prototype.shop=function(...args){
    const result=shop.apply(this,args);
    const screen=this.overlay.querySelector('.heroic-talents121');
    const actions=screen?.querySelector('.refund-actions133');
    if(!actions||screen.querySelector('.refund139'))return result;
    const menu=document.createElement('details');
    menu.className='refund139';
    menu.innerHTML='<summary aria-label="Reembolsar talentos"><span aria-hidden="true">&#8630;</span><span class="refund-label139">Reembolsar</span></summary>';
    menu.append(actions);
    screen.querySelector('.topbar .meta').prepend(menu);
    screen.classList.add('compact-refund139');
    D.Mobile126.refresh?.();
    screen.addEventListener('click',event=>{if(!menu.contains(event.target))menu.open=false;});
    screen.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.open){event.preventDefault();event.stopPropagation();menu.open=false;menu.querySelector('summary').focus();}},true);
    return result;
  };
})(window.Defender);
