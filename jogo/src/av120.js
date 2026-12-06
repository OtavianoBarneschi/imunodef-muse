// Cosmetic renderer only. No simulation, collision, reward, save or RNG writes.
(function(D){
'use strict';const R=D.Renderer.prototype,baseFX=R.fx,baseDraw=R.draw,media=matchMedia('(prefers-reduced-motion:reduce)');
const V=D.Visual120={draws:0,skipped:0,limit:56,important:0,ms:16,
 atlas(c,id,phase,x,y,width,height=width,alpha=1,angle=0){const spec=D.Premium120.find(r=>r.id===id&&r.kind==='atlas'),im=D.Assets.getImage('av120_'+id);if(!im||!spec)return false;const frame=Math.min(spec.frames-1,Math.max(0,Math.floor(Math.min(.999,phase)*spec.frames))),s=spec.size;c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=alpha;c.drawImage(im,frame%spec.cols*s,Math.floor(frame/spec.cols)*s,s,s,-width/2,-height/2,width,height);c.restore();return true;},
 begin(g,time){this.draws=0;this.important=0;this.skipped=0;this.reduced=media.matches;const delta=this.previousTime==null?16:Math.min(80,Math.max(0,(time-this.previousTime)*1000));this.previousTime=time;if(delta>0)this.ms=this.ms*.94+delta*.06;this.limit=this.reduced?16:this.ms>30?20:this.ms>22?32:56;this.crowded=!!g&&g.enemies.length>700;if(this.crowded)this.limit=Math.min(this.limit,24);},
 allow(important){if(important){if(this.important++<12)return true;}else if(this.draws++<this.limit)return true;this.skipped++;return false;}
};
R.draw=function(g,p,aim,selected,time){V.begin(g,time);return baseDraw.call(this,g,p,aim,selected,time);};
R.fx=function(c,fx){
 const phase=Math.max(0,1-fx.life/fx.maxLife),age=fx.maxLife-fx.life,r=fx.radius,crit=fx.type==='hit'&&fx.color==='#fff5a0';
 const important=['fire','ice','fever','propagation','wallPulse','defensePulse','summon'].includes(fx.type)||crit;
 if(!['hit','death','fall','fire','ice','fever','propagation','wallPulse','defensePulse','arc','claw'].includes(fx.type))return baseFX.call(this,c,fx);
 if(!V.allow(important))return;
 const p=V.reduced?.27:phase;
 if(fx.type==='hit'){
  if(age>(crit?.29:.19))return;const span=crit?.29:.19;
  if(!V.atlas(c,crit?'critical':'impact',V.reduced?.3:age/span,fx.x,fx.y,crit?77:43,crit?77:43,V.reduced?.32:crit?.85:.7,(fx.x+fx.y)%7*.19))baseFX.call(this,c,fx);return;
 }
 if(fx.type==='fall'){
  if(V.crowded||V.reduced)return;const t=Math.min(1,age/.24);if(t>=1)return;c.save();c.translate(fx.x,fx.y);c.globalAlpha=(1-t)*.72;c.scale(1-t*.55,1-t*.45);this.enemy(c,{...fx.enemy,x:0,y:0,flash:0},0);c.restore();return;
 }
 if(fx.type==='death'){if(age>.36)return;if(!V.atlas(c,'dissolve',V.reduced?.4:age/.36,fx.x,fx.y,Math.min(125,r*3.3),Math.min(125,r*3.3),V.reduced?.25:.75))baseFX.call(this,c,fx);return;}
 if(fx.type==='fire'||fx.type==='ice'){
  const id=fx.type==='fire'?'burst':'containment',art=fx.type==='fire'?'explosao_oxidativa_area':'redes_neutrofilos_area';if(!D.Assets.getImage('av120_'+id))return baseFX.call(this,c,fx);
  c.save();c.globalAlpha=V.reduced?.28:.38*Math.min(1,fx.life*3);D.Assets.draw(c,art,fx.x,fx.y,r*2,r*2);c.restore();V.atlas(c,id,p,fx.x,fx.y,r*2.15,r*2.15,V.reduced?.25:.76);
  if(fx.type==='ice'&&!V.reduced)for(let i=0;i<3;i++){const a=i*2.094+.4;V.atlas(c,'containment',Math.min(.99,phase+.1*i),fx.x+Math.cos(a)*r*.58,fx.y+Math.sin(a)*r*.58,r*.85,r*.85,.36,a);}return;
 }
 if(fx.type==='fever'){
  // Lote Muse: Febre era invisível no playtest — efeito de campo inteiro,
  // mais forte e mais longo (vida 1,1 s em combat.js). Sem texto.
  c.save();c.globalAlpha=(1-phase)*(V.reduced?.12:.45);D.Assets.draw(c,'febre_global',fx.x,fx.y,1080,630);c.restore();
  c.save();c.globalAlpha=(1-phase)*.16;c.fillStyle='#ff5a3c';c.fillRect(120,80,1080,560);c.restore();
  const count=V.reduced?2:6;for(let i=0;i<count;i++)V.atlas(c,'heat',p,300+i*180,300+(i%2)*110,250,250,V.reduced?.12:.4);return;
 }
 if(fx.type==='propagation'){c.save();c.globalAlpha=(1-phase)*.48;D.Assets.draw(c,'propagacao_rede',fx.x,fx.y,1000,550);c.restore();V.atlas(c,'containment',p,fx.x,fx.y,Math.min(r*2,370),Math.min(r*2,370),.35);return;}
 if(fx.type==='wallPulse'||fx.type==='defensePulse'){
  const id=fx.type==='wallPulse'?'impact':'containment';if(!D.Assets.getImage('av120_'+id))return baseFX.call(this,c,fx);V.atlas(c,id,p,fx.x,fx.y,fx.type==='wallPulse'?105:170,fx.type==='wallPulse'?105:170,V.reduced?.22:.65);if(fx.type==='defensePulse'&&!V.reduced)for(const dy of [-130,130])V.atlas(c,id,p,fx.x,fx.y+dy,140,140,.33);return;
 }
 if(['arc','claw'].includes(fx.type)&&!V.atlas(c,fx.type==='claw'?'impact':'critical',p,fx.x,fx.y,82,82,.55,.5))baseFX.call(this,c,fx);
};
})(window.Defender);
