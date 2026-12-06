(function (D) {
  const canvas = document.getElementById("game"),
    arena = document.getElementById("arena");
  const hud = document.getElementById("hud");
  function fitBattlefield() {
    if (D.Mobile126?.fit(canvas, arena, hud)) return;
    canvas.width=1200;canvas.height=700;
    const scale = Math.min(arena.clientWidth / canvas.width, arena.clientHeight / canvas.height);
    const width = canvas.width * scale, height = canvas.height * scale;
    for (const el of [canvas, hud]) Object.assign(el.style, {
      width: width + "px", height: height + "px",
      left: (arena.clientWidth - width) / 2 + "px",
      top: (arena.clientHeight - height) / 2 + "px"
    });
  }
  new ResizeObserver(fitBattlefield).observe(arena);
  document.addEventListener("fullscreenchange", fitBattlefield);
  fitBattlefield();
  // Vitals belong to the top HUD, independently of the centered hotbar.
  hud.append(document.querySelector(".vitals"));
  const app = {
    profile: D.Save.load(),
    game: null,
    selected: null,
    aim: { x: 800, y: 350 },
    pointer: null,
    spellPointer: null,
  };
  app.ui = new D.UI(app);
  app.renderer = new D.Renderer(canvas);
  // Lote Muse: aplica o idioma salvo (PT/EN) aos botões de poder.
  D.I18N?.applyStatic();
  const intro = window.IMUnoDEFIntro;
  const firstProfile = app.profile;
  let firstBattle = intro.firstExperience(D.Save.key);
  if (firstBattle) window.IMUnoDEFCinema.preload();
  app.replayIntro = () => {
    if (intro.play(arena, { replay: true }) && firstBattle) {
      firstBattle = false;
      intro.claim();
    }
  };
  D.Audio.load(app.profile.sound);
  app.profile.sound=D.Audio.enabled;
  app.event = (type, value) => {
    D.BattleVisual141.event(app.renderer, app.game, type, value);
    if (type === 'auxShot144') return;
    const game = app.game;
    if (type === 'boss') D.BossDeath151.preload(value.bossStage || game.stage);
    const customDefeat = type === 'bossDefeat130' && D.BossDeath151.start(game, value);
    if (type === 'finish' && value.victory && !value.delayed130) {
      const delay = D.BossDeath151.finish(game, performance.now() / 1000);
      if (delay > 0) {
        app.selected = null; app.pointer = null; app.spellPointer = null;
        setTimeout(() => {
          if (app.game === game) app.event('finish', {...value, delayed130:true});
        }, delay);
        return;
      }
    }
    if(type==="pause"){D.Audio.silence();return;}
    if(type==="finish")D.Audio.silence();
    if(type==="numericLimit"){app.ui.numericLimit();return;}
    if(type==="saveFailure"){D.Audio.silence();app.ui.pause();app.ui.toast('Batalha pausada: falha ao salvar. Exporte seu progresso.');return;}
    if(["paused","abandoned"].includes(app.game?.state))return;
    if (customDefeat) {
      if (D.Audio.enabled && D.Audio.volume) D.Soundtrack142.duck();
      D.Audio.play(D.BossDeath151.soundId(value.bossStage || game.stage), {gain:.68, priority:5, maxDelay:95});
    } else if (type !== 'bossReward' && (type !== "finish" || !value.victory)) {
      D.Audio.event(type, value);
    }
    if(type==="ready"){const el=document.querySelector(`[data-spell="${value}"]`);el?.classList.add("just-ready");setTimeout(()=>el?.classList.remove("just-ready"),650);}
    if(type==="criticalWall")app.ui.announce("INTEGRIDADE CRÍTICA");
    if (type === "finish") {
      app.selected = null;
      app.pointer = null;
      app.spellPointer = null;
      app.ui.result(value);
      if(value.recoveryActivated)app.ui.announceRecovery133();
    }
    if(type === "biofilmBacilli")app.ui.announce(`BIOFILME-MÃE · +${value} BACILOS`);
    if(type === "summon")app.ui.announce(`COLÔNIA ALFA · +${value} INVASORES ADICIONAIS`);
    if (type === "bossReward") app.ui.announce(`CHEFE VENCIDO · +${value.toLocaleString("pt-BR")} NUTRIENTES`);
    if (type === "boss")
      app.ui.announce(
        `${D.bossName(value.bossStage||app.game.stage).toUpperCase()} SE APROXIMA`,
      );
  };
  app.start = () => {
    if (D.Mobile126?.blocked || intro.active) return;
    if (D.Save.rejected) {
      app.ui.toast(
        "Exporte o save rejeitado ou guarde o backup antes de iniciar.",
      );
      return;
    }
    if (firstBattle) {
      firstBattle = false;
      const p = app.profile;
      if (intro.claim() && p === firstProfile && !p.battle && !p.kills && !p.victories) {
        if (intro.play(arena, { finish: () => {
          if (!D.Mobile126?.blocked) app.start();
          else if (app.ui.overlay.querySelector('.campaign-screen')) app.ui.stagePopup();
        } })) return;
      }
    }
    if (
      app.game &&
      (app.game.state === "running" || app.game.state === "paused")
    )
      app.game.abandon();
    app.profile.battle = null;
    app.game = new D.Battle(app.profile, app.event);
    D.BossDeath151.prepare(app.game);
    const rankingGame=app.game;
    rankingGame.rankRequest = D.Ranking118.start(rankingGame).then(()=>{if(app.game===rankingGame&&rankingGame.rankError)app.ui.toast(rankingGame.rankError+' Seu progresso local continua salvo.');});
    app.game.aim = app.aim;
    app.selected = null;
    app.ui.hide();
    app.game.save();
    D.Audio.unlock();
    D.Soundtrack142.phase(app.game);
  };
  app.selectStage = (stage) => {
    if (app.profile.battle) {
      D.Audio.event("unavailable");app.ui.toast(
        "Encerre ou retome a tentativa atual antes de escolher outra fase.",
      );
      return;
    }
    if (
      !Number.isInteger(stage) ||
      stage < 1 ||
      stage > app.profile.highestUnlocked
    )
      return;
    if(app.profile.mode==='endless')app.profile.mode='normal';
    app.profile.stage = stage;
    app.profile.mode=app.profile.ratings[stage-1]===3?"hard":"normal";
    D.Save.write(app.profile);
    app.ui.home();
  };
  app.resume = () => {
    if (D.Mobile126?.blocked) return;
    if (!app.game || !["paused", "running"].includes(app.game.state)) {
      if (!app.profile.battle) {
        app.start();
        return;
      }
      app.game = new D.Battle(app.profile, app.event, app.profile.battle);
      D.BossDeath151.prepare(app.game);
      app.game.aim = app.aim;
    }
    app.resumedAt=performance.now();
    app.game.resume();
    app.ui.hide();
    D.Audio.unlock();
  };
  app.pause = () => {
    if (app.game?.state === "running") {
      app.game.pause();
      app.selected = null;
      app.pointer = null;
      app.spellPointer = null;
      app.ui.pause();
    }
  };
  app.home = () => {
    if (app.game?.state === "running") app.game.pause();
    app.selected = null;
    app.ui.home();
  };
  app.openShop = () => {
    if (app.profile.battle) {
      app.ui.toast(
        "Retome a batalha ou encerre a tentativa na pausa para comprar melhorias.",
      );
      if (app.game?.state === "paused") app.ui.pause();
      return;
    }
    app.game = null;
    app.selected = null;
    app.ui.shop();
  };
  app.cast=(key,point=app.aim)=>{
    if(!app.game || app.game.state!=="running" || app.game.cooldowns[key]>0)return false;
    if(!app.game.cast(key,point?.x,point?.y)){app.ui.toast("Escolha um alvo no campo de batalha.");return false;}
    app.selected=null;app.ui.hud();return true;
  };
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    const result = {
      x: D.clamp(((e.clientX - r.left) / r.width) * 1200, 160, 1190),
      y: D.clamp(((e.clientY - r.top) / r.height) * 700, 85, 620),
    };
    return e.pointerType==="touch"?D.Mobile127.snapAim(result):result;
  };
  arena.addEventListener("pointerdown", (e) => {
    if (D.Mobile126?.blocked || app.game?.state !== "running" || e.target.closest("#overlay")) return;
    D.Audio.unlock();
    const spell = e.target.closest("[data-spell]");
    if (spell) {
      e.preventDefault();
      if (app.spellPointer || app.pointer !== null) return;
      if (D.Mobile126.active && spell.dataset.spell==='lightning') { D.Mobile127.cast(app,spell.dataset.spell); return; }
      if (!D.selectSpell(app, spell.dataset.spell)) return;
      app.spellPointer = {
        id: e.pointerId,
        key: spell.dataset.spell,
        x: e.clientX,
        y: e.clientY,
        moved: false,
      };
      app.selected = spell.dataset.spell;
      arena.setPointerCapture(e.pointerId);
      return;
    }
    if (e.target !== canvas || app.pointer !== null || app.spellPointer) return;
    e.preventDefault();
    app.aim = point(e);
    app.game.aim = app.aim;
    if (app.selected) {
      app.cast(app.selected, app.aim);
      if (e.pointerType !== "touch") {
        app.pointer = e.pointerId;
        arena.setPointerCapture(e.pointerId);
      }
      return;
    }
    app.pointer = e.pointerId;
    arena.setPointerCapture(e.pointerId);
  });
  arena.addEventListener("pointermove", (e) => {
    if (D.Mobile126?.blocked || app.game?.state !== "running") return;
    if (app.spellPointer?.id === e.pointerId) {
      app.spellPointer.moved ||=
        Math.hypot(
          e.clientX - app.spellPointer.x,
          e.clientY - app.spellPointer.y,
        ) > 10;
      app.aim = point(e);
      app.game.aim = app.aim;
    } else if (
      app.pointer === e.pointerId ||
      (e.target === canvas && !app.pointer)
    ) {
      app.aim = point(e);
      app.game.aim = app.aim;
    }
  });
  const release = (e) => {
    if (app.spellPointer?.id === e.pointerId) {
      const s = app.spellPointer;
      app.spellPointer = null;
      if (!s.moved && D.Mobile126.active && app.game?.state === "running") {
        D.Mobile127.cast(app,s.key);app.selected=null;
      } else if (s.moved && app.game?.state === "running") {
        const r = canvas.getBoundingClientRect(),
          y = ((e.clientY - r.top) / r.height) * 700,
          x = ((e.clientX - r.left) / r.width) * 1200;
        if (x > 160 && x < 1200 && y > 80 && y < 625) app.cast(s.key, { x, y });
        else app.selected = null;
      }
    }
    if (app.pointer === e.pointerId) {
      app.pointer = null;
    }
  };
  arena.addEventListener("pointerup", release);
  arena.addEventListener("lostpointercapture", (e) => {
    if(app.spellPointer?.id===e.pointerId){app.spellPointer=null;app.selected=null;}
    if(app.pointer===e.pointerId)app.pointer=null;
  });
  arena.addEventListener("pointercancel", (e) => {
    if (app.pointer === e.pointerId) {
      app.pointer = null;
    }
    if (app.spellPointer?.id === e.pointerId) {
      app.spellPointer = null;
      app.selected = null;
    }
  });
  arena.addEventListener("contextmenu", (e) => e.preventDefault());
  document.querySelectorAll("[data-spell]").forEach((el) =>
    el.addEventListener("keydown", (e) => {
      if (
        (e.key === "Enter" || e.key === " ") &&
        app.game?.state === "running"
      ) {
        e.preventDefault();
        if (!e.repeat) D.selectSpell(app, el.dataset.spell);
      }
    }),
  );
  document.getElementById("pause").onclick = app.pause;
  document.getElementById("help").onclick = () => {
    if (app.game?.state === "running") app.game.pause();
    app.ui.help();
  };
  document.getElementById("sound").onclick = () => {
    app.profile.sound = !app.profile.sound;
    D.Audio.set({enabled:app.profile.sound});
    D.Audio.unlock();
    D.Save.write(app.profile);
  };
  document.getElementById("audio-volume").oninput=e=>D.Audio.set({volume:Number(e.target.value)/100});
  document.getElementById("audio-volume").value=Math.round(D.Audio.volume*100);
  document.getElementById("fullscreen").onclick = () => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : arena.requestFullscreen?.();
    request?.catch(() => app.ui.toast("Use a tela cheia do seu navegador."));
  };
  document.addEventListener("keydown", (e) => {
    if (intro.active || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.matches("input,textarea,select")) return;
    if (["Escape", "p", "P"].includes(e.key)) {
      e.preventDefault();
      if (app.game?.state === "running") app.pause();
      else if (app.game?.state === "paused") app.resume();
    }
    if (app.game?.state === "running" && ["1", "2", "3"].includes(e.key)) {
      e.preventDefault();
      D.selectSpell(app, ["fire", "ice", "lightning"][Number(e.key) - 1]);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) app.pause();
  });
  window.addEventListener("blur", () => {
    app.pause();
    app.pointer = null;
  });
  window.addEventListener("pagehide", () => {
    app.game?.save();
  });
  const portrait = window.matchMedia(
    "(orientation: portrait) and (max-width: 700px)",
  );
  portrait.addEventListener("change", () => {
    if (portrait.matches) app.pause();
  });
  // Expose an observation-only debug snapshot in the DOM for reproducible QA.
  let last = performance.now(),
    hudTimer = 0;
  function frame(now) {
    const elapsed = Math.max(0,(now-Math.max(last,app.resumedAt||0))/1000);
    const dt = app.game?.mode==='endless'?elapsed:Math.min(elapsed,0.05);
    last = now;
    // Firing is a property of active combat, independent of pointer pressure.
    if (app.game) app.game.shooting = app.game.state === "running" &&
      !document.hidden && !D.Mobile126?.blocked && !app.ui.overlay.classList.contains("visible");
    if (!D.Mobile126?.blocked) app.game?.update(dt);
    if (!intro.active && !D.Mobile126?.blocked && !document.hidden) app.renderer.draw(app.game, app.profile, app.aim, app.selected, now / 1000);
    hudTimer += dt;
    if (hudTimer > 0.08) {
      hudTimer = 0;
      app.ui.hud();
      arena.dataset.state = app.game?.state || "menu";
      arena.dataset.enemies = app.game?.enemies.length || 0;
      arena.dataset.kills = app.game?.kills || 0;
    }
    requestAnimationFrame(frame);
  }
  document.getElementById("save-backup").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([D.Save.rejected || JSON.stringify(app.profile)], {
        type: "application/json",
      }),
    );
    a.download = "IMUnoDEF-V1.16-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  document.getElementById("save-continue").onclick = () => {
    if (D.Save.rejected) {
      try {
        localStorage.setItem(
          D.Save.key + "-rejected-" + Date.now(),
          D.Save.rejected,
        );
      } catch {
        app.ui.toast(
          "Não foi possível guardar backup. Exporte antes de continuar.",
        );
        return;
      }
    }
    D.Save.rejected = null;
    D.Save.message = "";
    D.Save.write(app.profile);
  };
  app.ui.home();
  app.ui.hud();
  if(D.Save.available&&D.Save.message.startsWith('Save migrado'))app.ui.toast(D.Save.message);
  window.defenderApp = app;
  D.Mobile126?.connect(app, fitBattlefield);
  D.Ranking118.flush(app.profile);
  window.addEventListener('online', () => {
    D.Ranking118.flush(app.profile);
    app.ui.retryRanking140?.();
  });
  requestAnimationFrame(frame);
})(window.Defender);
