(function(D){
  "use strict";
  D.VERSION="V1.36";
  const P=D.UI.prototype;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const icon=(id,alt="")=>`<img src="${D.Assets.url(id)}" alt="${alt}">`;
  const format=D.Economy.format;

  D.finishRewards133=scene=>{
    for(const node of scene.querySelectorAll("[data-count133]"))node.textContent="+"+format(node.dataset.count133);
  };
  D.animateRewards133=(scene,done)=>{
    const nodes=Array.from(scene.querySelectorAll("[data-count133]"),node=>({node,target:BigInt(node.dataset.count133)}));
    const largest=nodes.reduce((max,{target})=>target>max?target:max,0n);
    let frame;
    const finish=(pulse=false)=>{
      cancelAnimationFrame(frame);
      scene.classList.remove("reward-counting133");
      D.finishRewards133(scene);
      if(pulse)scene.classList.add("reward-complete133");
      done();
    };
    if(reduced.matches||largest===0n){finish();return finish;}
    const duration=Math.min(1500,800+130*largest.toString().length);
    let start;
    scene.classList.add("reward-counting133");
    const tick=time=>{
      if(!scene.isConnected)return;
      if(reduced.matches){finish();return;}
      start??=time;
      const progress=Math.min(1,(time-start)/duration);
      if(progress===1){finish(true);return;}
      const fraction=BigInt(Math.floor((1-(1-progress)**3)*10000));
      for(const {node,target} of nodes){
        const value="+"+format(target*fraction/10000n);
        if(node.textContent!==value)node.textContent=value;
      }
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return finish;
  };

  const result=P.result;
  P.result=function(r){
    result.call(this,r);
    const scene=this.overlay.querySelector(".endless-result118");
    if(!scene)return;
    const values=[r.gold,r.fragmentEarned??this.app.game.fragmentEarned];
    scene.querySelectorAll(".endless-rewards118>span").forEach((el,i)=>{
      const count=document.createElement("b");
      count.dataset.count133=D.Economy.amount(values[i]);
      count.textContent="+0";
      const label=el.querySelector("small");
      for(const child of el.childNodes)if(child.nodeType===Node.TEXT_NODE)child.remove();
      el.insertBefore(count,label);
    });
    const skip=document.createElement("button");
    skip.className="outcome-skip game-button132";
    skip.textContent="Pular animação";
    scene.append(skip);
    skip.onclick=D.animateRewards133(scene,()=>{skip.hidden=true;}).bind(null,false);
  };

  P.syncRecovery133=function(){
    clearTimeout(this.recoveryTimer133);
    clearTimeout(this.recoveryRemoval133);
    const remaining=D.Recovery133.remaining(this.app.profile);
    if(!remaining){
      if(this.recoveryBadge133){
        const badge=this.recoveryBadge133;
        badge.classList.remove("recovery-visible133");
        this.recoveryRemoval133=setTimeout(()=>{
          badge.remove();
          this.recoveryBadge133=null;
        },260);
      }
      return;
    }
    let badge=this.recoveryBadge133;
    if(!badge){
      badge=this.recoveryBadge133=document.createElement("div");
      badge.className="recovery-badge133";
      badge.innerHTML=icon("nutrientes","Nutrientes")+'<b>×2</b><span aria-hidden="true">·</span><time></time>';
      badge.title=D.I18N?D.I18N.t('tooltip.recovery'):'Recuperação Imunológica · Nutrientes ×2 por 3 min · após 3 derrotas';
    }
    const battle=!this.overlay.classList.contains("visible");
    const header=this.overlay.querySelector(".campaign-header,.topbar,.talent-header");
    const target=battle?document.querySelector(".hud-top"):(header||this.overlay);
    if(badge.parentElement!==target)target.append(badge);
    badge.classList.toggle("recovery-floating133",!battle&&!header);
    badge.classList.toggle("recovery-ending133",remaining<=10000);
    const seconds=Math.ceil(remaining/1000);
    const time=badge.querySelector("time");
    time.textContent=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
    time.dateTime="PT"+seconds+"S";
    badge.classList.add("recovery-visible133");
    this.recoveryTimer133=setTimeout(()=>this.syncRecovery133(),remaining%1000||1000);
  };

  P.announceRecovery133=function(){
    const arena=document.getElementById("arena");
    arena.querySelector(".recovery-notice133")?.remove();
    const notice=document.createElement("aside");
    notice.className="recovery-notice133";
    notice.setAttribute("role","status");
    notice.innerHTML=icon("nutrientes")+'<div><b>RECUPERAÇÃO IMUNOLÓGICA</b><strong>Nutrientes ×2</strong><small>Ativo por 3 minutos</small></div>';
    arena.append(notice);
    D.Audio.event("unlock");
    setTimeout(()=>notice.remove(),2800);
  };

  for(const name of ["show","hide"]){
    const original=P[name];
    P[name]=function(...args){
      const result=original.apply(this,args);
      this.syncRecovery133();
      return result;
    };
  }
  const connect=D.Mobile126.connect;
  D.Mobile126.connect=function(app,...args){
    const result=connect.call(this,app,...args);
    if(!app.recoveryConnected133){
      app.recoveryConnected133=true;
      const sync=()=>app.ui.syncRecovery133();
      window.addEventListener("pageshow",sync);
      window.addEventListener("focus",sync);
      document.addEventListener("visibilitychange",sync);
    }
    return result;
  };

  const fx=D.Renderer.prototype.fx;
  D.Renderer.prototype.fx=function(c,e){
    if(e.type!=="biofilmSplit")return fx.call(this,c,e);
    const V=D.Visual120;
    if(!V.allow(true))return;
    const t=D.clamp(1-e.life/e.maxLife,0,1);
    const size=e.radius*3.3;
    if(!V.reduced){
      const art=D.Assets.bosses[5],spread=t*(2-t)*e.radius*.92;
      for(let i=0;i<5;i++){
        const angle=i*2*Math.PI/5-.4,dx=Math.cos(angle),dy=Math.sin(angle);
        c.save();
        c.translate(e.x+dx*spread,e.y+dy*spread);
        c.beginPath();
        c.ellipse(dx*size*.19,dy*size*.19,size*.32,size*.23,angle,0,2*Math.PI);
        c.clip();
        c.globalAlpha*=1-t;
        D.Assets.draw(c,art,0,0,size,size);
        c.restore();
      }
    }
    V.atlas(c,"dissolve",V.reduced?.4:t,e.x,e.y,size,size,(1-t)*.64);
  };
})(window.Defender);
