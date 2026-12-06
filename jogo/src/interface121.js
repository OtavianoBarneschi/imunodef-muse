// V1.21: presentation only; retain the existing transaction and ranking handlers.
(function(D){
'use strict';D.VERSION='V1.21';const P=D.UI.prototype;
const art=(id,cls='' )=>`<img class="${cls}" src="${id==='fragmentos'?'assets/interface/fragmentos.webp':D.Assets.url(id)}" alt="">`;
const groups=[['Anticorpos',['strength','agility','critChance','critDamage']],['Especialização',['multishot','piercing','power']],['Barreira',['wall','wallDamage','wallPulse']],['Oxidação',['fireDamage','fireArea','fireExtra']],['Neutrófilos',['iceArea','iceDuration','icePropagation']],['Febre',['feverPower','feverRepulsion']]];
const home=P.home;P.home=function(){home.call(this);const root=this.overlay.querySelector('.campaign-screen');if(!root)return;root.classList.add('adventure121');root.querySelector('.release-tag').textContent=D.VERSION;
const p=this.app.profile,region=D.region(p.stage),board=root.querySelector('.map-board');
const title=document.createElement('div');title.className='region-title121';title.innerHTML=`<small>CAMPANHA · ${p.mode==='hard'?'INFECÇÃO SEVERA':'NORMAL'}</small><h1>${region.name}</h1>`;board.append(title);
const nav = document.createElement('nav');
nav.className = 'regions121';
nav.ariaLabel = 'Regiões';
for (const entry of D.CONFIG.campaign.regions) {
  const button = document.createElement('button');
  const label = document.createElement('span');
  label.className = 'region-label143';
  label.textContent = entry.name;
  button.append(label);
  const nutrients = D.Balance138.stages[entry.from - 1].nutrients;
  if (nutrients > 1) {
    const badge = document.createElement('span');
    badge.className = 'region-nutrients143';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = nutrients + '×';
    badge.insertAdjacentHTML('beforeend', art('nutrientes'));
    button.setAttribute('aria-description', nutrients + ' vezes os Nutrientes base');
    button.append(badge);
  }
  button.disabled = p.highestUnlocked < entry.from;
  button.setAttribute('aria-pressed', String(entry.id === region.id));
  button.onclick = () => { D.Audio.event('select'); this.app.selectStage(entry.from); };
  nav.append(button);
}
root.querySelector('.campaign-header').after(nav);
const points=[[14,70],[30,58],[46,72],[63,48],[79,32],[88,66]];const visible=[];
board.querySelectorAll('[data-stage]').forEach(el=>{const n=+el.dataset.stage,inRegion=n>=region.from&&n<=region.to;el.hidden=!inRegion;if(!inRegion)return;const [x,y]=points[n-region.from];visible.push([x,y]);el.style.left=x+'%';el.style.top=y+'%';if(D.isBoss(n))el.insertAdjacentHTML('beforeend',`<span class="boss-name121">${D.bossName(n)}</span>`);});
const svg=board.querySelector('.map-path');svg.innerHTML=visible.slice(1).map(([x,y],i)=>{const [a,b]=visible[i];return `<path class="${region.from+i+1<=p.highestUnlocked?'released':'blocked'}" d="M${a},${b} C${(a+x)/2},${b} ${(a+x)/2},${y} ${x},${y}"/>`;}).join('');
};
const shop=P.shop;P.shop=function(tab){shop.call(this,tab);const root=this.overlay.querySelector('#screen.live-screen'),tree=root?.querySelector('.tree');if(!tree)return;this.treeObserver?.disconnect();root.classList.add('heroic-talents121');
const selected=this.talentSelection||'strength',family=groups.findIndex(([,keys])=>keys.includes(selected)),[name,keys]=groups[Math.max(0,family)];
const viewport=root.querySelector('.tree-viewport'),nodes=[...tree.querySelectorAll('[data-node]')];const nav=document.createElement('nav');nav.className='families121';nav.ariaLabel='Famílias de talentos';groups.forEach(([label,ks],i)=>{const b=document.createElement('button');b.innerHTML=art(D.Assets.talents[ks[0]])+`<span>${label}</span>`;b.setAttribute('aria-pressed',String(i===family));b.onclick=()=>{this.talentSelection=ks[0];D.Audio.event('select');this.shop();this.overlay.querySelector('.families121 [aria-pressed="true"]')?.focus({preventScroll:true});};nav.append(b);});
const focus=document.createElement('section');focus.className='talent-focus121';focus.innerHTML=`<small>EVOLUÇÃO IMUNOLÓGICA</small><h1>${name}</h1><div class="talent-medal121">${art(D.Assets.talents[selected])}</div><div class="family-wallet121">${art(D.CONFIG.upgrades[selected].currency==='gold'?'nutrientes':'estrela_amarela')}<b>${D.CONFIG.upgrades[selected].currency==='gold'?D.Economy.format(this.app.profile.gold):this.app.profile.yellow.available}</b><span>${D.CONFIG.upgrades[selected].currency==='gold'?'Nutrientes':'Imunidades'}</span></div>`;
const row=document.createElement('div');row.className='family-nodes121';keys.forEach(k=>row.append(nodes.find(n=>n.dataset.node===k)));focus.append(row);viewport.replaceChildren(nav,focus);viewport.removeAttribute('tabindex');viewport.removeAttribute('aria-label');
const buy=root.querySelector('[data-buy]');if(buy){buy.insertAdjacentHTML('beforeend','<span>Melhorar</span>');const actions=document.createElement('div');actions.className='talent-actions';const batch=root.querySelector('.inspector .batch');(batch||buy).before(actions);if(batch)actions.append(batch);actions.append(buy);}root.querySelector('.talent-explanation')?.remove();
};
const result=P.result;P.result=function(r){result.call(this,r);const scene=this.overlay.querySelector('.outcome,.endless-result118');if(!scene)return;
if(r.mode==='endless'){scene.classList.add('lab-result121');const rewards=scene.querySelectorAll('.endless-rewards118>span');rewards.forEach((el,i)=>el.insertAdjacentHTML('afterbegin',art(i?'fragmentos':'nutrientes'))); // fragment is an existing SVG, outside the registry
const fragment=rewards[1]?.querySelector('img');if(fragment)fragment.src='assets/interface/fragmentos.webp';
return;}
if(r.victory){scene.classList.add('heroic-victory121');scene.querySelector('.outcome-content>h2').textContent=r.mode==='hard'?'Vitória na Infecção Severa!':'Vitória Imunológica!';scene.querySelectorAll('.outcome-rewards small').forEach(el=>el.textContent=el.textContent.replace(' obtidos','').replace('Novas ','').replace('Nova ',''));}
};
})(window.Defender);
