window.DinoIsland.createGameMenu = function (game) {
  "use strict";
  function pause(){
    if(!["arrival","explore","piloting","submarine","frame","question","result","relay"].includes(game.r.phase)) return;
    game.r.prior=game.r.phase;game.r.priorClock=game.phaseClock;
    game.setPhase("paused");game.equipment.suspend(true);game.refreshNotebook();game.checkpoint();
    game.$("world-status").textContent=game.portableStatus || "Use Save World to take this beach to another computer.";
    game.$("best").textContent="Best "+game.best;game.$("storage-note").hidden=game.storage;
  }

  function resume(){
    if(game.r.phase!=="paused") return;
    const from=game.r.prior,elapsed=game.r.priorClock;game.r.prior=null;
    game.last=performance.now();
    game.equipment.unlockAudio();game.equipment.suspend(false);game.setPhase(from);game.phaseClock=elapsed;
    if(from==="question") game.ui.question(game.r.encounter);
    if(from==="relay"){game.ui.relay(game.r.relay.target,game.r.completed,game.r.relay.message);game.ui.answer(game.r.relay.answer);}
    if(from==="result" && game.r.health && !game.$("continue").disabled) game.$("continue").focus({preventScroll:true});
  }

  function connectMenus() {
    const actions={start:()=>game.start(true),skip:game.land,mute:game.soundToggle,"menu-sound":game.soundToggle,pause,"map-button":pause,resume,restart:()=>game.start(false),replay:()=>{game.checkpoint();game.worldId=null;game.titleView();},again:game.returnHome,hint:game.revealHint,ok:game.submit,continue:game.continueExploring,"leave-animal":game.continueExploring,"leave-relay":game.continueExploring};
    if(game.editorMode) actions.replay=()=>game.editor.show();
    for(const [id,fn] of Object.entries(actions)) game.$(id).addEventListener("click",fn);
    game.$("sub-hull").onchange=()=>{
      if(game.r.phase==="explore" && game.dive.canBoard(game.player)){game.dive.selectHull(game.$("sub-hull").value);game.checkpoint();}
    };
    game.$("board-sub").onclick=game.boardSub;game.$("dock-sub").onclick=game.dockSub;
    game.$("board").onclick=game.board;game.$("land-aircraft").onclick=game.requestLanding;
    game.$("field-home").onclick=game.$("home").onclick=game.returnHome;
    if(game.editorMode){
      for(const id of ["export-world","choose-folder","open-menu","open-title","world-file"]) game.$(id).hidden=true;
      game.$("restart").textContent="Restart test";
      game.$("replay").textContent="Back to editor";
    }else{
      game.$("export-world").onclick=game.exportWorld;
      game.$("choose-folder").hidden=typeof window.showDirectoryPicker!=="function";
      game.$("choose-folder").onclick=async()=>{try{await game.files.chooseDirectory();await game.saveToFolder(game.checkpoint(false));}catch{game.notice("Use Save World to download a portable copy.");}};
      game.$("continue-world").onclick=()=>{try{game.restore(game.files.list().find(w=>w.worldId===game.$("world-list").value));}catch(error){game.notice(error.message);}};
      game.$("open-title").onclick=game.$("open-menu").onclick=()=>game.$("world-file").click();
      game.$("world-file").onchange=async event=>{const file=event.target.files[0];event.target.value="";if(!file)return;try{if(file.size>32*1024*1024)throw Error("This file exceeds the world size limit.");const data=JSON.parse(await file.text());game.files.validate(data,w=>game.wildlife.validateSave(w));if(game.worldId) game.checkpoint();game.restore(data);game.notice("Opened portable checkpoint "+data.checkpoint+".");}catch(error){game.notice("Could not open world. "+error.message);}};
    }
    game.$("retry-rescue").onclick=()=>{const e=game.r.encounter;if(game.r.phase!=="result" || !e || e.success || e.actor.spec.predator) return;e.locked=false;e.hinted=false;e.retry=false;game.wildlife.engage(e.actor);game.showQuestion();};
    window.addEventListener("pagehide",()=>{game.checkpoint(false);});
    game.$("lamps").addEventListener("click",event=>{
      if(game.r.phase!=="relay" || !event.target.dataset.letter) return;
      game.r.relay.target=event.target.dataset.letter;game.r.relay.answer="";game.r.relay.message="";
      game.ui.answer("");game.ui.relay(game.r.relay.target,game.r.completed,"");game.$("answer").focus({preventScroll:true});
    });
    game.$("pace").addEventListener("change",()=>{
      game.pace=game.$("pace").value==="stroll"?"stroll":"expedition";game.save("pace",game.pace);
    });
    game.$("track-sighting").addEventListener("click",()=>{
      if(game.r.phase!=="paused" || game.r.prior!=="explore") return;
      const expanded=!game.$("notebook-pages").hidden;
      game.trackSightings=!game.trackSightings;game.trackedId=null;game.nextBearing=0;game.refreshNotebook();
      if(expanded){game.$("notebook-pages").hidden=false;game.$("open-notebook").setAttribute("aria-expanded","true");}
    });
    game.$("open-notebook").addEventListener("click",()=>{
      const button=game.$("open-notebook"),pages=game.$("notebook-pages");
      if(game.r.phase!=="paused" || game.r.prior!=="explore") return;
      pages.hidden=!pages.hidden;button.setAttribute("aria-expanded",String(!pages.hidden));
    });
    game.$("quality").addEventListener("change",()=>{game.quality=game.$("quality").value;game.applyQuality();game.save("quality",game.quality);});
    game.$("sensitivity").addEventListener("input",()=>{game.sensitivity=Number(game.$("sensitivity").value)/100;game.save("sensitivity",game.sensitivity);});
  }
  return {pause, resume, connectMenus};
};
