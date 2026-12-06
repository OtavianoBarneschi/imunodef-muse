(function(D){
'use strict';D.VERSION='V1.29';
const M=D.Mobile127={};
// Count real targets in the unchanged spell radius. No simulation RNG is consumed.
M.clusterTarget=(g,key)=>{
 const radius=D.battleSpellStats(g,key).radius,targets=g.enemies.filter(e=>!e.dead&&e.hp>0&&(key!=='fire'||D.acceptsDamage(e,D.Damage.ABILITY)));
 if(!targets.length)return null;
 const clamp=p=>({x:D.clamp(p.x,160,1190),y:D.clamp(p.y,85,620)}),grid=new Map();
 for(const e of targets){const id=Math.floor(e.x/radius)+','+Math.floor(e.y/radius);if(!grid.has(id))grid.set(id,[]);grid.get(id).push(e);}
 const candidates=targets.length<=128?targets.map(clamp):[...grid.values()].sort((a,b)=>b.length-a.length||a[0].id-b[0].id).slice(0,64).flatMap(group=>[clamp(group[0]),clamp(group.reduce((p,e)=>({x:p.x+e.x/group.length,y:p.y+e.y/group.length}),{x:0,y:0}))]);
 let best=null,hits=-1;
 for(const p of candidates){let count=0;const x=Math.floor(p.x/radius),y=Math.floor(p.y/radius);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const e of grid.get((x+i)+','+(y+j))||[])if((e.x-p.x)**2+(e.y-p.y)**2<=radius**2)count++;
  if(count>hits||count===hits&&(p.x<best.x||p.x===best.x&&p.y<best.y)){best=p;hits=count;}
 }return hits>0?best:null;
};
M.frontTarget=(g,key)=>{
 let best=null;
 for(const e of g.enemies){if(e.dead||e.hp<=0)continue;
  if(!best||e.x-e.radius*.65<best.x-best.radius*.65||(e.x-e.radius*.65===best.x-best.radius*.65&&e.id<best.id))best=e;
 }
 return best?{x:D.clamp(best.x,160,1190),y:D.clamp(best.y,85,620)}:null;
};
M.cast=(app,key)=>{
 if(!D.Mobile126.active||!app.game||app.game.state!=='running'||app.game.cooldowns[key]>0)return false;
 const point=key==='lightning'?app.aim:M.frontTarget(app.game,key);
 if(!point)return false;
 return app.cast(key,point);
};
M.snapAim=(point)=>{
 const app=window.defenderApp;if(!D.Mobile126.active||!app?.game)return point;
 let target=null,best=Infinity;
 for(const e of app.game.enemies){if(e.dead||e.hp<=0)continue;const distance=Math.hypot(e.x-point.x,e.y-point.y),radius=e.radius*1.15;if(distance<=radius&&distance<best){best=distance;target=e;}}
 return target?{x:D.clamp(target.x,160,1190),y:D.clamp(target.y,85,620)}:point;
};
const enemy=D.Renderer.prototype.enemy;
D.Renderer.prototype.enemy=function(c,e,...args){
 if(!D.Mobile126.active)return enemy.call(this,c,e,...args);
 c.save();c.translate(e.x,e.y);c.scale(1.15,1.15);c.translate(-e.x,-e.y);
 try{return enemy.call(this,c,e,...args);}finally{c.restore();}
};
// Combat messages never cover the battlefield; menu and persistence warnings still work.
for(const method of ['toast','announce']){
 const old=D.UI.prototype[method];D.UI.prototype[method]=function(...args){if(this.app.game?.state==='running'&&!this.overlay.classList.contains('visible'))return;return old.apply(this,args);};
}
const result=D.UI.prototype.result;
D.UI.prototype.result=function(...args){
 result.apply(this,args);if(!D.Mobile126.active)return;
 const scene=this.overlay.querySelector('.outcome,.endless-result118');if(!scene)return;
 scene.classList.add('mobile-result127');
 // Remove the old illustration from document flow, rather than scrolling past it.
 for(const image of scene.querySelectorAll('.outcome-art,.endless-tissue118'))image.setAttribute('aria-hidden','true');
 const content=scene.querySelector('.outcome-content,.endless-summary118');content.classList.add('result-body127');
 for(const details of content.querySelectorAll('details')){
  const summary=details.querySelector('summary'),button=document.createElement('button');button.className='result-info127';button.textContent=summary?.textContent||'Detalhes';summary?.remove();
  const sheet=document.createElement('section');sheet.className='result-sheet127';sheet.hidden=true;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.ariaLabel=button.textContent;
  const close=document.createElement('button');close.className='result-close127';close.textContent='Fechar';sheet.append(close,...details.childNodes);details.remove();scene.append(sheet,button);
  const toggle=open=>{sheet.hidden=!open;content.inert=open;button.inert=open;if(open)close.focus({preventScroll:true});else button.focus({preventScroll:true});};button.onclick=()=>toggle(true);close.onclick=()=>toggle(false);sheet.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();toggle(false);}};
 }
};
})(window.Defender);
