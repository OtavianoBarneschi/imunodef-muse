(function(D){
 const E=D.Economy,groups=[['Anticorpos','#a1c7d5',['strength','agility','critChance','critDamage']],['Especialização','#b7acd1',['multishot','piercing','power']],['Barreira','#a2c7ac',['wall','wallDamage','wallPulse']],['Oxidação','#d5b196',['fireDamage','fireArea','fireExtra']],['Neutrófilos','#9dc7d0',['iceArea','iceDuration','icePropagation']],['Febre','#d3a2ae',['feverPower','feverRepulsion']]];
 D.talentGain=(p,key,n)=>{
  const f=D.format,l=p.levels,gain={strength:()=>`+${f((1.05**n-1)*100,2)}% de dano`,agility:()=>`+${f((1.05**n-1)*100,2)}% de velocidade`,critChance:()=>`+${f(n)} %`,critDamage:()=>`+${f(10*n)} % do dano normal`,multishot:()=>`+${10*n} % de anticorpo extra`,piercing:()=>`+${10*n} % de perfuração`,power:()=>`+${n} px`,wall:()=>`+${10*n} HP`,wallDamage:()=>`+${n} dano/s`,wallPulse:()=>`−${f(.1*n)} s`,fireDamage:()=>`+${D.starGain(p,key,n)} de dano`,fireArea:()=>`+${D.starGain(p,key,n)} px`,fireExtra:()=>`+${20*n} % de explosão extra`,iceArea:()=>`+${8*n} px`,iceDuration:()=>`+${f(D.starGain(p,key,n))} s`,icePropagation:()=>l[key]<10?'+10% de propagação':'+10% de duração dupla',feverRepulsion:()=>`+${f(D.starGain(p,key,n))} px`,feverPower:()=>{const units=D.feverPotencyUnits(l[key]+n)-D.feverPotencyUnits(l[key]);return `+${units}% comuns · +${f(.3*units,1)}% chefes`;}};
  return n?gain[key]():'Concluído';
 };
 const art=(key,cls)=>D.Assets.talents[key]?D.Assets.markup(D.Assets.talents[key],'',cls):'<span class="pending-art">Febre<small>arte pendente</small></span>';
 D.UI.prototype.confirmRefund=function(kind){
  if(!['nutrients','stars','immunities','red'].includes(kind))return;
  const p=this.app.profile,q=D.refundQuote(p);if(p.battle){this.toast('Encerre a batalha para reembolsar melhorias.');return;}
  this.pendingRefund=kind;
  const labels={nutrients:'Nutrientes',stars:'Imunidades e Adaptações',immunities:'Imunidades',red:'Adaptações'};
  const balances={
   nutrients:[['Nutrientes',q.gold,'']],
   immunities:[['Imunidades',q.yellow,'yellow-star']],
   red:[['Adaptações',q.red,'red-star']]
  };
  balances.stars=[...balances.immunities,...balances.red];
  const amount=balances[kind].some(([,value])=>value>0);
  this.show(`<div class="modal narrow" role="dialog" aria-modal="true" aria-labelledby="refund-title"><h2 id="refund-title">Reembolsar ${labels[kind]}?</h2><p>Devolução integral:</p><p>${balances[kind].map(([name,value,style])=>`<b class="${style}">${E.format(value)} ${name}</b>`).join('<br>')}</p><p>Equipamentos e campanha preservados.</p><div class="stack"><button class="primary" data-action="confirm-refund" ${amount?'':'disabled'}>Confirmar reembolso</button><button class="secondary" data-action="shop">Cancelar</button></div></div>`);
  this.overlay.querySelector('[data-action="shop"]').focus();
 };
 D.UI.prototype.drawTalentEdges=function(){
  const board=this.overlay.querySelector('.talent-groups'),svg=this.overlay.querySelector('.talent-links');if(!board||!svg)return;
  const r=board.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);
  svg.innerHTML=Object.entries(D.CONFIG.upgrades).filter(([,u])=>u.requires).map(([key,u])=>{
   const a=board.querySelector(`[data-talent="${u.requires[0]}"]`).getBoundingClientRect(),b=board.querySelector(`[data-talent="${key}"]`).getBoundingClientRect(),x=a.x+a.width/2-r.x,y=a.y+a.height/2-r.y,X=b.x+b.width/2-r.x,Y=b.y+b.height/2-r.y;
   return `<path d="M${x},${y} C${x},${(y+Y)/2} ${X},${(y+Y)/2} ${X},${Y}" class="${D.unlocked(this.app.profile,key)?'open':''}"/>`;
  }).join('');
 };
 D.UI.prototype.talentPanel=function(){
  const host=this.overlay.querySelector('.talent-inspector');if(!host)return;
  const p=this.app.profile,key=this.talentSelection,u=D.CONFIG.upgrades[key];
  if(!u){host.innerHTML='<div class="inspector-empty"><p>Selecione um talento</p><small>Os detalhes aparecem aqui.</small></div>';return;}
  const batch=u.currency==='gold'?(this.batch||1):1,q=D.quote(p,key,batch),ready=D.unlocked(p,key),reason=!ready?`Requer ${D.CONFIG.upgrades[u.requires[0]].name} ${u.requires[1]}`:!q.count?'Concluído':!q.affordable?`${u.currency==='gold'?'Nutrientes':'Imunidades'} insuficientes`:p.battle?'Encerre a batalha':'';
  const currency=u.currency==='gold'?(q.cost===1n?'Nutriente':'Nutrientes'):(q.cost===1n?'Imunidade':'Imunidades');
  host.innerHTML=`<div class="inspector-icon">${art(key,'inspector-art')}</div><h3>${u.name}</h3><p class="inspector-gain">${q.count?D.talentGain(p,key,q.count):''}</p><p class="inspector-current">Atual: ${D.upgradeEffect(p,key).replace(/^[^:]+: /,'')}</p>${u.currency==='gold'?`<div class="batch-switch" aria-label="Quantidade de compra">${[1,10].map(n=>`<button data-batch="${n}" aria-pressed="${batch===n}" class="${batch===n?'active':''}">${n}×</button>`).join('')}</div>`:''}${q.count?`<button class="panel-buy" data-upgrade="${key}" aria-disabled="${!!reason}">[${E.format(q.cost)} ${currency}]</button>`:''}<p class="panel-status" role="status">${reason}</p>${['feverPower','icePropagation'].includes(key)?`<small class="asset-note">${key==='feverPower'?'Febre causa metade do efeito na Infecção Severa.':'Congela também fora da área.'}</small>`:''}`;
  host.querySelectorAll('[data-batch]').forEach(el=>el.onclick=()=>{this.batch=Number(el.dataset.batch);D.Audio.event('select');this.talentPanel();});
  const button=host.querySelector('[data-upgrade]');if(button)button.onclick=()=>{
   if(reason){D.Audio.event('unavailable');host.classList.remove('denied');void host.offsetWidth;host.classList.add('denied');return;}
   this.purchaseLocks ||= {};if(performance.now()<(this.purchaseLocks[key]||0))return;this.purchaseLocks[key]=performance.now()+450;
   if(D.buyUpgrade(p,key,batch)){D.Audio.event('buy');this.justImproved=key;this.shop();this.overlay.querySelector(`[data-upgrade="${key}"]`)?.focus();this.hud();}
   else{D.Audio.event('unavailable');this.talentPanel();this.toast('Compra cancelada. Verifique o armazenamento.');}
  };
 };
 D.UI.prototype.bowComparison=function(id){
  const p=this.app.profile,from=D.stats(p),to=D.stats({...p,bow:id}),f=D.format,rows=[];
  for(const [key,label,format] of [['damage','Dano',v=>f(v)],['interval','Disparos/s',v=>f(1/v,2)],['maxHp','Integridade',v=>f(v)+' HP']])if(from[key]!==to[key])rows.push(`${label}: ${format(from[key])} → ${format(to[key])}`);
  const count=s=>`${s.arrows*s.arrowFactor}${s.extraArrowChance?`–${(s.arrows+1)*s.arrowFactor}`:''}`;
  const pierce=s=>{const value=n=>s.pierceFactor===2?Math.max(1,2*n):n;return `${value(s.piercing)}${s.pierceChance?`–${value(s.piercing+1)}`:''}`;};
  if(count(from)!==count(to))rows.push(`Anticorpos/disparo: ${count(from)} → ${count(to)}`);
  if(pierce(from)!==pierce(to))rows.push(`Alvos adicionais: ${pierce(from)} → ${pierce(to)}`);
  if(!!from.bow.thermal!==!!to.bow.thermal)rows.push(`Febre automática: ${to.bow.thermal?'5–20 s':'desativada'}`);
  return rows.length?rows.join('<br>'):'Mesmos atributos finais.';
 };
 D.UI.prototype.shop=function(tab=this.tab){
  this.tab=['gold','yellow'].includes(tab)?'gold':['red','bows'].includes(tab)?tab:'gold';this.lastView='shop';const p=this.app.profile;let content='';
  if(this.tab==='bows')content=`<div class="arsenal-content"><div class="bow-grid">${D.CONFIG.bows.map(b=>`<article class="bow-card ${p.bow===b.id?'equipped':''}"><div class="bow-drawing">${D.Assets.bows[b.id]?D.Assets.markup(D.Assets.bows[b.id],b.name,'emitter-art'):'<span class="provisional-emitter">Termogênico<small>PROVISÓRIO · ARTE PENDENTE</small></span>'}</div><h3>${b.name}</h3><p>${b.desc}</p><div class="bow-comparison">${p.bow===b.id?'Equipado':this.bowComparison(b.id)}</div><button data-bow="${b.id}" aria-disabled="${!!(p.battle||p.bow===b.id||!p.owned.includes(b.id)&&E.amount(p.gold)<BigInt(b.cost))}">${p.bow===b.id?'Equipado':p.owned.includes(b.id)?'Equipar':`Comprar e equipar · ${E.format(b.cost)} Nutrientes`}</button></article>`).join('')}</div></div>`;
  else if(this.tab==='red')content=`<div class="future-powers">${D.Assets.markup('estrela_vermelha','Adaptações','reserve-art')}<h3>Adaptações</h3><p>Conquistadas: ${p.red.earned}/22 · Disponíveis: ${p.red.available}</p><p>A primeira vitória em cada fase em Infecção Severa concede uma Adaptação.<br>Sem compras nesta versão.</p></div>`;
  else content=`<div class="talent-workspace"><div class="talent-groups"><svg class="talent-links" aria-hidden="true"></svg>${groups.map(([name,color,keys])=>`<section class="talent-cluster" style="--group:${color}"><h3>${name}</h3><div class="cluster-nodes">${keys.map(key=>{const u=D.CONFIG.upgrades[key],ready=D.unlocked(p,key),state=p.levels[key]>0?'acquired':ready?'available':'locked';return `<button data-talent="${key}" class="talent-icon ${state} ${key===this.talentSelection?'selected':''} ${key===this.justImproved?'just-improved':''}" aria-label="${u.name}, ${state==='acquired'?'adquirido':ready?'disponível':'bloqueado'}" title="${u.name}" aria-pressed="${key===this.talentSelection}">${art(key,'node-art')}</button>`;}).join('')}</div></section>`).join('')}<div class="icon-legend"><span>Tracejado: bloqueado</span><span>Duplo: adquirido</span><span>Cantos: selecionado</span></div></div><aside class="talent-inspector" aria-label="Detalhes do talento"></aside></div>`;
  this.show(`<section class="talent-sanctum progression-shop"><header class="talent-header"><div><div class="eyebrow">IMUnoDEF · EVOLUÇÃO</div><h2>Melhorias</h2></div>${this.wallet()}<button class="sanctum-nav" data-action="refund" ${p.battle?'disabled':''}>Reembolsar tudo</button><button class="sanctum-nav" data-action="home">Voltar ao mapa</button></header><nav class="shop-tabs">${Object.entries({gold:'Talentos',red:'Adaptações',bows:'Emissores'}).map(([id,label])=>`<button data-shop-tab="${id}" class="${this.tab===id?'active':''}">${label}</button>`).join('')}</nav><div class="shop-content">${content}</div></section>`,'talent-screen');this.justImproved=null;
  this.overlay.querySelectorAll('[data-shop-tab]').forEach(el=>el.onclick=()=>{D.Audio.event('select');this.shop(el.dataset.shopTab);});
  this.overlay.querySelectorAll('[data-talent]').forEach(el=>el.onclick=()=>{this.talentSelection=el.dataset.talent;D.Audio.event('select');this.overlay.querySelectorAll('[data-talent]').forEach(node=>{node.classList.toggle('selected',node===el);node.setAttribute('aria-pressed',String(node===el));});this.talentPanel();});
  this.overlay.querySelectorAll('[data-bow]').forEach(el=>el.onclick=()=>{if(el.getAttribute('aria-disabled')==='true'){D.Audio.event('unavailable');this.toast(p.battle?'Encerre a batalha':p.bow===el.dataset.bow?'Já equipado':'Nutrientes insuficientes');return;}if(D.buyBow(p,el.dataset.bow)){D.Audio.event('equip');this.shop();this.overlay.querySelector(`[data-bow="${p.bow}"]`)?.focus();this.hud();}else{D.Audio.event('unavailable');this.toast('Não foi possível salvar o equipamento.');}});
  if(this.tab==='gold'){this.talentPanel();this.treeObserver=new ResizeObserver(()=>this.drawTalentEdges());this.treeObserver.observe(this.overlay.querySelector('.talent-groups'));requestAnimationFrame(()=>this.drawTalentEdges());}
 };
})(window.Defender);
