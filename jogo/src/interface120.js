// V1.20 presentation. All existing transactions / result handlers are retained.
(function(D){
'use strict';D.VERSION='V1.20';const P=D.UI.prototype,reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function bloom(host,targets=[{x:.5,y:.32,size:240,delay:0}],duration=950){
 if(!host||reduced())return;const canvas=document.createElement('canvas');canvas.className='reward-vfx120';canvas.ariaHidden='true';host.append(canvas);const start=performance.now();
 const tick=now=>{if(!canvas.isConnected)return;const rect=host.getBoundingClientRect();canvas.width=Math.max(1,Math.round(rect.width));canvas.height=Math.max(1,Math.round(rect.height));const c=canvas.getContext('2d');for(const t of targets){const phase=(now-start-t.delay)/650;if(phase>=0&&phase<1)D.Visual120.atlas(c,'reward-flower',phase,rect.width*t.x,rect.height*t.y,t.size,t.size,.65);}if(now-start<duration)requestAnimationFrame(tick);else canvas.remove();};D.PremiumReady120.then(()=>requestAnimationFrame(tick));
}
const result=P.result;P.result=function(r){result.call(this,r);const scene=this.overlay.querySelector('.outcome,.endless-result118');if(!scene)return;scene.classList.add('premium120');
 if(r.mode==='endless'){if(scene.classList.contains('new-record118'))bloom(scene,[{x:.58,y:.4,size:250,delay:150}]);return;}
 const win=!!r.victory,content=scene.querySelector('.outcome-content'),art=scene.querySelector('.outcome-art');
 // Bring the real, already-bound buttons into the result flow at every resolution.
 const controls=scene.querySelector('.result-controls117');if(controls)content.append(controls);
 const first=win&&r.previous===0,boss=win&&[5,10,16,22].includes(r.stage);
 const seal=document.createElement('div');seal.className='result-seal120';seal.textContent=boss?'AMEAÇA PRINCIPAL ELIMINADA':first?'PRIMEIRA DEFESA CONCLUÍDA':win?'DEFESA CONCLUÍDA':'A DEFESA TERMINOU';content.prepend(seal);
 const emitter=D.EmitterForms.get(this.app.profile,this.app.profile.bow).asset,defender=art?.querySelector('.outcome-defender');if(defender&&emitter)defender.src=D.Assets.url(emitter);
 if(boss){scene.classList.add('boss-victory120');}
 scene.querySelectorAll('.earned-stars img').forEach((el,i)=>el.style.setProperty('--arrival',`${735+i*280}ms`));
 if(win)bloom(scene,[{x:.24,y:.45,size:boss?360:260,delay:0},{x:.63,y:.42,size:135,delay:350},{x:.7,y:.42,size:130,delay:460}],1250);
};
const reveal=P.reveal118;P.reveal118=function(...args){reveal.apply(this,args);const scene=this.overlay.querySelector('.evolution-reveal118');scene?.classList.add('evolution120');if(scene&&!reduced()){const observer=new MutationObserver(()=>{if(scene.classList.contains('revealed')){observer.disconnect();if(scene.isConnected)bloom(scene,[{x:.5,y:.38,size:args[1]===4?340:245,delay:0}]);}});observer.observe(scene,{attributes:true,attributeFilter:['class']});setTimeout(()=>observer.disconnect(),2400);}};
const menu=P.menu;P.menu=function(...args){menu.apply(this,args);const stack=this.overlay.querySelector('.settings-modal .stack');if(!stack)return;const button=document.createElement('button');button.className='quiet credits120 game-button132';button.innerHTML='<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v16H5zM8 8h8m-8 4h8m-8 4h5"/></svg><span>Arte e áudio · créditos</span>';button.onclick=()=>{const nodes=[...this.overlay.childNodes],className=this.overlay.className;nodes.forEach(n=>n.remove());this.show('<div class="modal narrow credits120-panel"><h2>Arte & áudio</h2><p>IMUnoDEF · ilustrações biológicas originais do projeto.</p><p><b>Sinestesia Studio</b><br>Hit Animation, Hit Animation 2 e 2D Explosion Animations 2.</p><p><b>Kenney</b><br>Impact Sounds, Interface Sounds, Sci-fi Sounds e Music Jingles.</p><small>Recursos externos CC0 1.0 · adaptados para IMUnoDEF.<br>Fontes, licenças e arquivos na documentação de auditoria.</small><button class="primary" data-credits-back>Voltar</button></div>');this.overlay.querySelector('[data-credits-back]').onclick=()=>{this.overlay.replaceChildren(...nodes);this.overlay.className=className;button.focus();};};stack.append(button);};
// Visual feedback reuses existing successful/denied audio events, after transactions.
const event=D.Audio.event;D.Audio.event=function(type,...args){event.call(this,type,...args);if(!['buy','equip','unavailable'].includes(type))return;const panel=document.querySelector('#overlay .inspector,#overlay .forge-detail,#overlay .emitter118,#overlay .modal');if(!panel)return;panel.classList.remove('purchase120','denied120');void panel.offsetWidth;panel.classList.add(type==='unavailable'?'denied120':'purchase120');if(type==='buy'&&!document.querySelector('.evolution-reveal118'))bloom(panel,[{x:.5,y:.65,size:105,delay:0}],700);};
})(window.Defender);
