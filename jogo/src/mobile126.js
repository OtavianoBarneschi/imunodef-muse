// Presentation boundary: CSS pixels, backing pixels and simulation units are independent.
(function(D){
'use strict';
D.VERSION='V1.26';
const root=document.documentElement, media=matchMedia('(any-pointer: coarse)'), compact=matchMedia('(max-width: 1024px) and (max-height: 600px)');
const M=D.Mobile126={active:false,blocked:false,entered:false,fullscreen:'idle',orientation:'idle'};
const isMobile=()=>media.matches||compact.matches;
M.fit=(canvas,arena,hud)=>{
 M.active=isMobile();root.classList.toggle('mobile126',M.active);
 if(!M.active)return false;
 const r=getComputedStyle(arena),left=parseFloat(r.paddingLeft)||0,right=parseFloat(r.paddingRight)||0,top=parseFloat(r.paddingTop)||0,bottom=parseFloat(r.paddingBottom)||0;
 const rail=parseFloat(r.getPropertyValue("--battle-rail141"))||76;
 const width=Math.max(1,arena.clientWidth-left-right-rail),height=Math.max(1,arena.clientHeight-top-bottom-48);
 const dpr=Math.min(2,window.devicePixelRatio||1);
 const w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;const renderer=window.defenderApp?.renderer;if(renderer)renderer.wallCrowd118=null;}
 Object.assign(canvas.style,{width:width+'px',height:height+'px',left:left+'px',top:(top+48)+'px'});
 Object.assign(hud.style,{width:'100%',height:'100%',left:'0',top:'0'});
 M.projection={width,height,dpr,sx:w/1200,sy:h/700};return true;
};
const home=D.UI.prototype.home;
D.UI.prototype.home=function(...args){
 home.apply(this,args);if(!isMobile())return;
 const positions=[[12,67],[29,48],[45,70],[62,48],[78,65],[89,45]];
 [...this.overlay.querySelectorAll('[data-stage]')].filter(el=>!el.hidden).forEach((el,i)=>{el.style.left=positions[i][0]+'%';el.style.top=positions[i][1]+'%';});
 const svg=this.overlay.querySelector('.map-path');
 if(svg){const nodes=[...this.overlay.querySelectorAll('[data-stage]')].filter(el=>!el.hidden);svg.innerHTML=nodes.slice(1).map((el,i)=>{const [a,b]=positions[i],[x,y]=positions[i+1];return `<path class="${+el.dataset.stage<=this.app.profile.highestUnlocked?'released':'blocked'}" d="M${a},${b} C${(a+x)/2},${b} ${(a+x)/2},${y} ${x},${y}"/>`;}).join('');}
};
const draw=D.Renderer.prototype.draw;
D.Renderer.prototype.draw=function(...args){
 if(!M.active){this.mobileRatio126=0;return draw.apply(this,args);}
 const {sx,sy}=M.projection||{sx:1,sy:1};
 this.mobileRatio126=sx/sy;
 const c=this.c;c.save();c.setTransform(sx,0,0,sy,0,0);
 try{return draw.apply(this,args);}finally{c.restore();}
};
// Project positions across the whole battlefield, but keep illustrated units isotropic.
for(const name of ['enemy','bow']){
 const original=D.Renderer.prototype[name];
 D.Renderer.prototype[name]=function(c,...args){
  if(!this.mobileRatio126)return original.call(this,c,...args);
  const p=name==='enemy'?args[0]:D.CONFIG.origin;
  c.save();c.translate(p.x,p.y);c.scale(1/this.mobileRatio126,1);c.translate(-p.x,-p.y);
  try{return original.call(this,c,...args);}finally{c.restore();}
 };
}
M.requestPresentation=async()=>{
 const arena=document.getElementById('arena');
 // Fullscreen must be requested inside the original user gesture. Rejection is a normal fallback.
 try{if(!document.fullscreenElement&&arena.requestFullscreen){await arena.requestFullscreen({navigationUI:'hide'});M.fullscreen='entered';}else M.fullscreen=document.fullscreenElement?'entered':'unsupported';}catch{M.fullscreen='unavailable';}
 try{if(screen.orientation?.lock){await screen.orientation.lock('landscape');M.orientation='locked';}else M.orientation='unsupported';}catch{M.orientation='unavailable';}
};
M.connect=(app,fit)=>{
 if(M.connectedApp===app){M.refresh?.();return;}
 M.connectedApp=app;
 const arena=document.getElementById('arena'),rotate=document.getElementById('rotate');
 rotate.innerHTML='<div class="rotate-phone126" aria-hidden="true">↻</div><b>GIRE O CELULAR</b><span>Jogue na horizontal</span>';
 rotate.setAttribute('role','status');
 const gate=document.createElement('section');gate.id='entry126';gate.setAttribute('aria-label','IMUnoDEF Mobile');
 gate.innerHTML='<img class="entry-logo126" src="assets/update129/logo.png" alt="IMUnoDEF"><p>A defesa começa em você.</p><button class="primary" id="play126">JOGAR</button><small>Toque para entrar · jogue na horizontal</small>';
 arena.append(gate);
 const tools=document.createElement('nav');tools.className='mobile-tools126';tools.setAttribute('aria-label','Opções da partida');
 tools.innerHTML='<button aria-label="Tela cheia" data-mobile-fullscreen>⛶</button><button aria-label="Como jogar" data-mobile-help>?</button>';
 document.getElementById('hud').append(tools);
 tools.querySelector('[data-mobile-fullscreen]').onclick=()=>M.requestPresentation();tools.querySelector('[data-mobile-help]').onclick=()=>{app.pause();app.ui.help();};
 let scheduled=false;
 function refresh(){
  scheduled=false;
  // visualViewport can retain portrait dimensions after OS suspension or keyboard/zoom.
  // The layout viewport is the coordinate system used by the arena and CSS.
  const width=window.innerWidth||document.documentElement.clientWidth;
  const height=window.innerHeight||document.documentElement.clientHeight;
  root.style.setProperty('--mobile-height126',height+'px');
  root.style.setProperty('--mobile-width126',width+'px');
  fit();
  const portrait=M.active&&height>width;
  const portraitPanel = document.querySelector(
    '.live-screen, #refund-title, .settings-modal, .credits120-panel, .help-preview141, .evolution-reveal118, .refund118'
  );
  const talentPortrait=portrait&&!!portraitPanel;
  root.classList.toggle('talent-portrait139',talentPortrait);
  const block=M.active&&(!M.entered||(portrait&&!talentPortrait));
  if(block&&app.game?.state==='running')app.pause();
  M.blocked=block;
  root.classList.toggle('portrait126',portrait);root.classList.toggle('entered126',M.entered);
  rotate.inert=!portrait||talentPortrait;gate.inert=!M.active||M.entered;
  document.getElementById('overlay').inert=block;
  if(block){app.pointer=null;app.spellPointer=null;app.selected=null;}
 }
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(refresh);}};
 gate.querySelector('button').onclick=()=>{M.entered=true;D.Audio.unlock();M.requestPresentation();refresh();};
 // Recheck immediately on return, then after bounded layout settling. No polling loop.
 let settling=[];
 const recover=()=>{settling.forEach(clearTimeout);settling=[];refresh();if(!document.hidden)settling=[80,250,700].map(ms=>setTimeout(refresh,ms));};
 M.refresh=refresh;
 addEventListener('resize',schedule);addEventListener('orientationchange',recover);
 addEventListener('pageshow',recover);addEventListener('focus',recover);
 document.addEventListener('visibilitychange',recover);
 document.addEventListener('fullscreenchange',recover);
 window.visualViewport?.addEventListener('resize',schedule);screen.orientation?.addEventListener('change',schedule);media.addEventListener('change',schedule);compact.addEventListener('change',schedule);
 // Touch users can reveal the same explanations provided by desktop title tooltips.
 arena.addEventListener('click',e=>{if(!M.active)return;const target=e.target.closest('[title]');if(target?.title&&!target.matches('button:disabled'))app.ui.toast(target.title);});
 refresh();
};
})(window.Defender);
