(function(D){
'use strict';D.VERSION='V1.18';const P=D.UI.prototype,E=D.Economy;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art=k=>D.Assets.markup(D.Assets.talents[k]||'status_efeito_especial','','roll-icon');
const time=t=>`${Math.floor(t/60).toString().padStart(2,'0')}:${Math.floor(t%60).toString().padStart(2,'0')}`;
const fmt=n=>Number(n).toLocaleString('pt-BR');
const local=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const endpoint=local?'https://imunodef.pages.dev/api/endless/':'/api/endless/';
const api=async(path,body)=>{
 let r;try{r=await fetch(endpoint+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:(()=>{try{const id=JSON.parse(localStorage.getItem('imunodef-ranking18'));return id?.token?{Authorization:'Bearer '+id.token}:{};}catch{return {};}})(),body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000)});}
 catch(error){throw Error(error.name==='TimeoutError'?'O ranking demorou a responder. Tente novamente.':'Sem conexão com o ranking online. Verifique a internet e tente novamente.');}
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Ranking global indisponível: servidor não configurado.');
 const j=await r.json();if(!r.ok){const error=Error(j.error||'Não foi possível consultar o ranking.');error.status=r.status;throw error;}return j;
};
let identityRequest;
D.Ranking118={api,identity(){if(identityRequest)return identityRequest;identityRequest=(async()=>{let id;try{id=JSON.parse(localStorage.getItem('imunodef-ranking18'));}catch{}if(id?.token)return id;id=await api('identity',{});localStorage.setItem('imunodef-ranking18',JSON.stringify(id));return id;})().finally(()=>identityRequest=null);return identityRequest;},
 async start(g){
  if(g.mode!=='endless'||g.rulesVersion<19||g.rankTicket)return;
  try{let id=await this.identity(),ticket;try{ticket=await api('start',{token:id.token,balance:D.balanceForRules(g.rulesVersion)});}catch(error){if(error.status!==401)throw error;localStorage.removeItem('imunodef-ranking18');id=await this.identity();ticket=await api('start',{token:id.token,balance:D.balanceForRules(g.rulesVersion)});}
   g.rankTicket=ticket;
   // A slow response may arrive after defeat: update this run only, without restoring its battle snapshot.
   const m=D.rankingMeta(g.profile,D.balanceForRules(g.rulesVersion));
   for(const record of [m.best,m.pending])if(record?.id===g.rankLocalId125){record.id=ticket.id;record.online=true;}
   if(['running','paused'].includes(g.state))g.save();else D.Save.write(g.profile);
  }catch(error){g.rankError=error.message;}
 }
};

// Identity/ticket is optional and never blocks offline play or changes combat RNG.
const menu=P.endlessMenu;P.endlessMenu=function(){
 menu.call(this);const root=this.overlay.querySelector('.endless-modal');if(!root)return;
 this.lastView='endless';
 root.querySelector('p').textContent=this.app.profile.battle?.rulesVersion<19?'Tentativa anterior · regras e recordes preservados':'Fibonacci até 89/s · a ameaça continua evoluindo';
 const b=document.createElement('button');b.className='secondary';b.dataset.ranking='';b.textContent='🏆 Ranking Endless';root.querySelector('.stack').append(b);b.onclick=()=>this.ranking118();


};
// Sentinel availability is already shown by its gameplay visuals.
P.emitters=function(){
 this.lastView='shop';this.tab='bows';const p=this.app.profile,id=this.emitterSelection||p.bow,b=D.CONFIG.bows.find(x=>x.id===id),owned=p.owned.includes(id),old=p.specializations[id]||[],rolls=p.history.v118?.rolls[id]||[],level=old.length||rolls.length,legacy=!!old.length,s=D.stats({...p,bow:id}),quote=D.evolutionQuote(p,id),cost=D.EVOLUTION_COSTS[level];
 const options=owned&&!legacy&&level<5?D.eligibleRolls(p,id,level):[];
 this.show(`<section id="screen" class="live-screen emitter116 emitter118 ${level===5?'supreme-emitter':''}"><header class="topbar"><button class="back" data-action="home" aria-label="Mapa">←</button>${D.Assets.markup('logo_imunodef','IMUnoDEF','logo')}<h1>Arsenal</h1><div class="meta"><img class="fragment-icon" src="assets/interface/fragmentos.webp" alt="Antígenos"><b>${E.format(p.fragments.available)}</b><button class="quiet" data-menu aria-label="Menu"><svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 17h14M8 4v6m8 4v6"/></svg></button></div></header><nav class="evolution-nav"><button data-action="shop">Talentos</button><button class="active" data-bows>Arsenal</button><button data-red>Adaptações</button></nav><div class="forge-layout"><nav class="forge-list" aria-label="Emissores">${D.CONFIG.bows.map(x=>`<button class="emitter-option ${id===x.id?'selected':''}" data-emitter="${x.id}">${D.Assets.markup(D.EmitterForms.get(p,x.id).asset,x.name,'asset')}<span>${x.name}<small>${p.bow===x.id?'Equipado':p.owned.includes(x.id)?'Adquirido':`${x.fragmentCost} Antígenos`}</small></span></button>`).join('')}</nav><section class="forge-hero"><div class="forge-art level-${level}">${D.EmitterForms.portrait(p,id,b.name)}</div><h2>${b.name}</h2><div class="evolution-steps">${D.EVOLUTION_NAMES.map((n,i)=>`<span class="${i<level?'earned':''} ${i===4?'supreme':''}">${i<level?'◆':'◇'}<small>${n}</small></span>`).join('')}</div><button class="buy" data-equip ${p.battle||p.bow===id||!owned&&E.amount(p.fragments.available)<BigInt(b.fragmentCost)?'disabled':''}>${p.bow===id?'Equipado':owned?'Equipar':`Adquirir · ${b.fragmentCost} Antígenos`}</button></section><section class="forge-evolution"><div class="forge-attributes">${[['Dano',D.format(s.damage,2)],['Disparos/s',D.format(1/s.interval,2)],['Crítico',D.format(s.critical*100)+'%'],['Integridade',D.format(s.maxHp)+' HP']].map(([k,v])=>`<div class="forge-attribute"><small>${k}</small><b>${v}</b></div>`).join('')}</div><div class="acquired-specials">${legacy?old.map(k=>`<span>${D.Assets.markup(D.SPECIALIZATIONS[k].art,'','roll-icon')}${D.SPECIALIZATIONS[k].gain}</span>`).join(''):rolls.map(x=>`<span>${art(x.key)}${esc(x.label)}</span>`).join('')}</div>${legacy?'<p>Especializações legadas preservadas.</p>':level===5?'<div class="supreme-seal"><span>✧</span><h3>Evolução Suprema</h3></div>':`<div class="forge-next"><b>EVOLUÇÃO ${D.EVOLUTION_NAMES[level]}</b><span>${D.rollCategory(level)==='gold'?'Bônus de combate':'Bônus de habilidade'}</span></div><div class="roll-preview118">${options.map(k=>`<span aria-label="${esc(D.CONFIG.upgrades[k].name)}">${art(k)}</span>`).join('')}</div><button class="buy" data-roll ${!owned||p.battle||!options.length||E.amount(p.fragments.available)<BigInt(cost)?'disabled':''}>Evoluir · ${cost} Antígenos</button>`}${quote.invested?`<button class="quiet" data-refund-evolution ${p.battle?'disabled':''}>${legacy?'Converter evoluções legadas':'Reembolsar evoluções'} · ${fmt(quote.returned)} Antígenos</button>`:''}</section></div></section>`,'talent-screen');
 this.overlay.querySelector('[data-menu]').onclick=event=>this.menu(event.currentTarget);
 this.overlay.querySelector('[data-bows]').onclick=()=>this.emitters();this.overlay.querySelector('[data-red]').onclick=()=>this.shop('red');
 this.overlay.querySelectorAll('[data-emitter]').forEach(el=>el.onclick=()=>{this.emitterSelection=el.dataset.emitter;this.emitters();});
 this.overlay.querySelector('[data-equip]').onclick=()=>{if(D.buyBow(p,id)){D.Audio.event('equip');this.emitters();this.hud();}else this.toast('Compra cancelada. Verifique o salvamento.');};
 this.overlay.querySelector('[data-roll]')?.addEventListener('click',async()=>{if(!await D.withEvolutionLock(()=>D.rollEvolution(p,id,level))){this.toast('Evolução cancelada. Verifique o salvamento.');return;}const result=p.history.v118.rolls[id].at(-1);this.reveal118(id,level,result,options);this.hud();});
 this.overlay.querySelector('[data-refund-evolution]')?.addEventListener('click',()=>{
  this.show(`<div class="modal narrow refund118"><h2>${legacy?'Converter especializações?':'Reembolsar evoluções?'}</h2><b class="refund-value118">${fmt(quote.returned)}</b><p>Antígenos recuperados · 80%</p><small>Taxa definitiva: ${fmt(quote.fee)} Antígenos · 20%<br>${legacy?'As especializações legadas serão removidas para permitir sorteios.':'Todos os bônus sorteados serão removidos.'}<br>Emissor adquirido permanece seu.</small><div class="stack"><button class="primary" data-confirm-refund>Confirmar reembolso</button><button class="secondary" data-cancel>Voltar</button></div></div>`);
  this.overlay.querySelector('[data-cancel]').onclick=()=>this.emitters();this.overlay.querySelector('[data-confirm-refund]').onclick=async()=>{if(await D.withEvolutionLock(()=>D.refundEvolution(p,id,legacy))){this.emitters();this.hud();D.Audio.event('buy');}else this.toast('Reembolso cancelado. Backup e saldo preservados.');};
 });
};
P.reveal118=function(id,level,result,options){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 this.show(`<div class="modal narrow evolution-reveal118 ${level===4?'supreme118':''}" role="status"><div class="eyebrow">EVOLUÇÃO ${D.EVOLUTION_NAMES[level]}</div><div class="roulette-window118"><div class="roulette118">${[...Array(3)].flatMap(()=>options).concat([result.key]).map(k=>art(k)).join('')}</div></div><h2 class="roll-result118">${esc(result.label)}</h2><button class="primary" data-keep disabled>Continuar</button></div>`);
 const strip=this.overlay.querySelector('.roulette118'),icons=strip.children;requestAnimationFrame(()=>{strip.style.transform=`translateY(-${(icons.length-1)*86}px)`;});
 const keep=this.overlay.querySelector('[data-keep]');keep.onclick=()=>this.emitters();setTimeout(()=>{if(!keep.isConnected)return;this.overlay.querySelector('.evolution-reveal118').classList.add('revealed');keep.disabled=false;D.Audio.event(level===4?'reward':'buy');keep.focus();},reduced?50:1550);
};
const rankingQueuePrefix = 'imunodef-ranking-pending:';
const submissions = new Map();
const queuedRecord = id => rankingQueuePrefix + id;
function rankingName() {
 try { return localStorage.getItem('imunodef-ranking-name') || 'Defensor'; }
 catch { return 'Defensor'; }
}
function submitRanking(record, profile) {
 if (submissions.has(record.id)) return submissions.get(record.id);
 try { localStorage.setItem(queuedRecord(record.id), JSON.stringify(record)); } catch {}
 const clearPending = () => {
  const meta = D.rankingMeta(profile, record.balance);
  if (meta.pending?.id !== record.id) return;
  meta.pending = null;
  if (window.defenderApp?.profile === profile) D.Save.write(profile);
 };
 const send = async () => {
  const identity = await D.Ranking118.identity();
  const reply = await api('submit', {
   token: identity.token, runId: record.id, kills: record.kills,
   time: record.time, balance: record.balance, name: rankingName()
  });
  clearPending();
  return reply;
 };
 const request = send().catch(error => {
  // Expired, invalid and already-conflicting tickets can't be retried.
  if (![400,401,409].includes(error.status)) throw error;
  clearPending();
  try { localStorage.removeItem(queuedRecord(record.id)); } catch {}
  throw error;
 }).then(reply => {
  try { localStorage.removeItem(queuedRecord(record.id)); } catch {}
  return reply;
 }).finally(() => submissions.delete(record.id));
 submissions.set(record.id, request);
 return request;
}
D.Ranking118.flush = async profile => {
 const records = new Map();
 for (const key of ['v118','v119','v131']) {
  const pending = profile.history[key]?.pending;
  if (pending?.online) records.set(pending.id, pending);
 }
 try {
  for (const key of Object.keys(localStorage).filter(key => key.startsWith(rankingQueuePrefix))) {
   const pending = JSON.parse(localStorage.getItem(key));
   if (pending?.id && pending.online) records.set(pending.id, pending);
  }
 } catch {}
 for (const record of records.values()) {
  try { await submitRanking(record, profile); }
  catch (error) { if (![400,401,409].includes(error.status)) break; }
 }
};
P.ranking118=async function(back) {
 const returnTo = back || (this.lastView==='result' && this.lastEndlessResult
  ? () => this.result(this.lastEndlessResult) : () => this.endlessMenu());
 this.lastView='ranking';
 this.show(`<div class="modal ranking118"><h2>🏆 Ranking Endless</h2><div data-ranking-body role="status">Consultando o ranking global…</div><div class="stack"><button class="secondary" data-ranking-back>Voltar</button></div></div>`,'endless-ranking140');
 const slot=this.overlay.querySelector('[data-ranking-body]');
 this.overlay.querySelector('[data-ranking-back]').onclick=returnTo;
 try {
  await D.Ranking118.flush(this.app.profile);
  const data=await api('ranking');
  if(!slot.isConnected)return;
  slot.innerHTML=`<div class="my-rank118"><b>Minha posição: ${data.me?'#'+fmt(data.me.position):'—'}</b><span>Meu recorde: ${data.me?fmt(data.me.kills):'—'}</span></div>${data.me?`<form class="rank-name118"><label>Nome <input maxlength="20" minlength="2" required value="${esc(data.me.name)}" aria-label="Nome no ranking"></label><button class="quiet">Salvar nome</button></form>`:''}<ol class="rank-list118">${data.top.map((x,i)=>`<li class="${i<3?'podium118':''} ${i<10?'topten118':''} ${x.mine?'mine118':''}"><b>${i<3?['🥇','🥈','🥉'][i]:'#'+fmt(x.position)}</b><span>${esc(x.name)}</span><strong>${fmt(x.kills)}</strong><small>${time(x.time)}</small></li>`).join('')}</ol>${!data.top.length?'<p>O ranking ainda está vazio.</p>':''}`;
  slot.querySelector('.rank-name118')?.addEventListener('submit',async event => {
   event.preventDefault();
   const form=event.currentTarget,button=form.querySelector('button');
   button.disabled=true;
   try {
    const identity=await D.Ranking118.identity(), name=form.querySelector('input').value;
    const reply=await api('name',{token:identity.token,name});
    try { localStorage.setItem('imunodef-ranking-name',reply.name); } catch {}
    if (slot.isConnected) this.ranking118(returnTo);
   } catch(error) { if(slot.isConnected){this.toast(error.message);button.disabled=false;} }
  });
 } catch(error) {
  if(!slot.isConnected)return;
  slot.innerHTML=`<div class="rank-error118">${esc(error.message)}</div><button class="quiet" data-rank-retry>Tentar conexão</button>`;
  slot.querySelector('[data-rank-retry]').onclick=()=>this.ranking118(returnTo);
 }
};
const result=P.result;
P.result=function(r) {
 if(r.mode!=='endless')return result.call(this,r);
 this.lastEndlessResult=r;
 this.lastView='result';
 const g=this.app.game, p=this.app.profile;
 const best=Math.max(g.kills,...['v118','v119','v131'].map(key=>p.history[key]?.best?.kills||0));
 const celebrate=!!g.newPersonalBest && g.kills===best;
 this.show(`<section class="endless-result118 ${celebrate?'new-record118':''}"><img class="endless-logo118" src="assets/update129/logo.png" alt="IMUnoDEF"><div class="endless-tissue118" aria-hidden="true"><img src="assets/barreira/barreira_critica.webp" alt=""><img src="assets/personagens/nucleo_secretor.webp" alt=""></div><div class="endless-summary118"><div class="eyebrow">ENDLESS</div><h1>${time(g.time)}</h1><span>TEMPO SOBREVIVIDO</span><div class="endless-kills118"><b>${fmt(r.kills)}</b><span>INVASORES ELIMINADOS</span></div><div class="record-banner118">${celebrate?'✧ RECORDE PESSOAL':`RECORDE PESSOAL · ${fmt(best)}`}</div><div class="rank-confirm118"><div data-rank-status role="status">Salvando no ranking…</div><button type="button" class="quiet" data-rank-retry hidden>Tentar novamente</button></div><div class="endless-rewards118"><span>+${E.format(r.gold)}<small>Nutrientes</small></span><span>+${E.format(g.fragmentEarned)}<small>Antígenos</small></span></div><div class="endless-actions118"><button class="primary" data-action="talents">Talentos</button><button class="secondary" data-action="retry">Tentar novamente</button><button class="secondary" data-share>Compartilhar</button><button class="secondary" data-ranking>🏆 Ranking</button><button class="quiet" data-action="home">Mapa</button></div><label class="share-name140"><input name="shareName" type="checkbox"> Incluir nome ao compartilhar</label></div></section>`,'endless-scene118');
 const status=this.overlay.querySelector('[data-rank-status]'), retry=this.overlay.querySelector('[data-rank-retry]');
 const showRank = async () => {
  retry.hidden=true;
  status.textContent='Salvando no ranking…';
  try {
   await g.rankRequest;
   if (!g.rankTicket) {
    status.textContent='Partida salva localmente. Inicie uma partida com conexão para entrar no ranking.';
    return;
   }
   const record={...g.rankTicket,kills:g.kills,time:g.time,online:true};
   if (!g.rankReply140) g.rankReply140=await submitRanking(record,p);
   const {runPosition,position}=g.rankReply140;
   g.confirmedPosition=runPosition;
   status.innerHTML=`<small>Posição da partida</small><strong>#${fmt(runPosition)}</strong>${position!==runPosition?`<small>Seu recorde está em #${fmt(position)}</small>`:''}`;
   if(runPosition<=10)status.closest('.endless-result118')?.classList.add('elite-record118');
  } catch(error) {
   const permanent=[400,401,409].includes(error.status);
   status.textContent=permanent
    ? 'Ranking não confirmado. Pontuação salva localmente.' : 'Envio pendente. Tentaremos quando a conexão voltar.';
   retry.hidden=permanent;
  }
 };
 retry.onclick=showRank;
 this.retryRanking140=()=>{if(status.isConnected&&!retry.hidden)showRank();};
 this.overlay.querySelector('[data-ranking]').onclick=()=>this.ranking118();
 this.overlay.querySelector('[data-share]').onclick=()=>this.share118(g,status);
 if(celebrate)D.Audio.event('reward');
 showRank();
};
P.share118=async function(g,status){
 const name=this.overlay.querySelector('[name="shareName"]')?.checked ? rankingName() : '';
 const text=`IMUnoDEF · ${time(g.time)} · ${fmt(g.kills)} inimigos eliminados${g.confirmedPosition?' · #'+g.confirmedPosition+' global':''}${name?' · '+name:''}\nhttps://imunodef.pages.dev/`;
 try{await D.Assets.group(['logo_imunodef','nucleo_secretor']);const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=600;const c=canvas.getContext('2d');c.fillStyle='#102c37';c.fillRect(0,0,1000,600);const image=D.Assets.getImage('nucleo_secretor');if(image){c.globalAlpha=.22;c.drawImage(image,620,220,340,340);c.globalAlpha=1;}const logo=D.Assets.getImage('logo_imunodef');if(logo)c.drawImage(logo,60,25,240,240*logo.naturalHeight/logo.naturalWidth);c.fillStyle='#f5dfaf';c.font='bold 104px sans-serif';c.fillText(time(g.time),60,265);c.font='22px sans-serif';c.fillText('TEMPO SOBREVIVIDO',65,310);c.font='bold 48px sans-serif';c.fillText(`${fmt(g.kills)} ELIMINAÇÕES`,60,400);c.font='24px sans-serif';if(g.confirmedPosition)c.fillText(`#${g.confirmedPosition} GLOBAL`,60,460);if(name)c.fillText(name,60,510);c.fillStyle='#b5cfce';c.font='18px sans-serif';c.fillText('imunodef.pages.dev · Endless',60,565);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png')),file=new File([blob],'IMUnoDEF-Endless.png',{type:'image/png'});
  if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],text});return;}
  if(navigator.share){await navigator.share({text});return;}
  let copied=false;try{await navigator.clipboard.writeText(text);copied=true;}catch{}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);if(status.isConnected)status.textContent=copied?'Resultado copiado · cartão salvo':text;
 }catch(e){if(e.name!=='AbortError'&&status.isConnected)status.textContent='Compartilhamento indisponível. Tente novamente.';}
};
const hud=P.hud;P.hud=function(){hud.call(this);const g=this.app.game;if(g?.mode==='endless')document.querySelector('#wave-label').textContent=`∞ ${time(g.time)} · ${g.endless.rate(Math.floor(g.time)+1)} invasores/s · ${fmt(g.kills)} eliminados`;};
// Draw code-native plasmocyte and distinct Y-shaped support antibodies.
D.Renderer.prototype.paintEnemyLayer118=function(c,game,visible){
 const settled=[],moving=[];for(const e of visible)(e.x===D.CONFIG.wallX+e.radius*.65&&!['boss','dragon'].includes(e.type)?settled:moving).push(e);
 let cache=this.wallCrowd118;if(!cache){const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=700;this.wallCrowd118=cache={canvas,state:new Map(),tick:-1};}
 const tick=Math.floor(game.time*8),old=cache.state,added=[];let retained=0,changed=false;
 for(const e of settled){const s=old.get(e.id);if(!s){added.push(e);continue;}retained++;if(s[0]!==e.hp||s[1]!==!!e.flash||s[2]!==!!e.freeze||s[3]!==!!e.stun)changed=true;}
 const dirty=cache.tick!==tick||cache.revision!==D.Assets.revision||cache.stage!==this.stage||retained!==old.size||changed;
 const layer=cache.canvas.getContext('2d');
 if(dirty){layer.clearRect(0,0,1200,700);for(const e of settled.toSorted((a,b)=>a.y-b.y))this.enemy(layer,e,game.time);cache.tick=tick;cache.revision=D.Assets.revision;cache.stage=this.stage;}
 else for(const e of added)this.enemy(layer,e,game.time);
 cache.state=new Map(settled.map(e=>[e.id,[e.hp,!!e.flash,!!e.freeze,!!e.stun]]));
 // Every settled creature remains in the composite. Arrivals are composited immediately; hit/death/removal changes
 // invalidate it immediately; only idle breathing poses are held for 125 ms.
 c.drawImage(cache.canvas,0,0);for(const e of moving.sort((a,b)=>a.y-b.y))if(!['boss','dragon'].includes(e.type))this.enemy(c,e,game.time);
};
})(window.Defender);
