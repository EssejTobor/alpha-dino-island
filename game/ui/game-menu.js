window.DinoIsland.createGameMenu = function (game) {
  "use strict";
  function pause(){
    if(!["arrival","explore","piloting","submarine","frame","question","relay"].includes(game.r.phase)) return;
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
  }

  function connectMenus() {
    // Let the browser follow the link while this tab stays at the exhibit.
    game.$("open-studio").addEventListener("click",event=>{
      if(game.r.phase!=="explore" || !game.park.inStudioGallery(game.player))event.preventDefault();
      else pause();
    });
    const actions={start:()=>game.start(true),skip:game.land,mute:game.soundToggle,"menu-sound":game.soundToggle,pause,"map-button":pause,resume,restart:async()=>{if(await game.leaveWorld()){game.worldId=null;game.start(false);}},
      replay:async()=>{if(await game.leaveWorld()){game.worldId=null;game.titleView();game.$("world-library").showModal();}},again:game.returnHome,ok:game.submit,"leave-animal":game.continueExploring,"leave-relay":game.continueExploring};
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
      game.worldMenu=game.I.connectWorldLibrary(game);
      game.$("open-title").onclick=game.$("open-menu").onclick=()=>game.$("world-file").click();
      game.$("world-file").onchange=async event=>{const file=event.target.files[0];event.target.value="";if(!file)return;try{if(file.size>32*1024*1024)throw Error("This file exceeds the world size limit.");const data=JSON.parse(await file.text());game.files.validate(data,w=>game.wildlife.validateSave(w));if(!await game.leaveWorld())return;game.restore(data,true);game.notice("Opened a separate copy of your world.");}catch(error){game.notice("Could not open world. "+error.message);}};
    }
    window.addEventListener("pagehide",()=>{
      if(game.worldId && !game.editorMode)game.database.closing(game.checkpoint(false));
    });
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
      if(expanded)game.$("open-notebook").click();
    });
    game.$("open-notebook").addEventListener("click",()=>{
      const button=game.$("open-notebook"),pages=game.$("notebook-pages");
      if(game.r.phase!=="paused" || game.r.prior!=="explore") return;
      pages.hidden=!pages.hidden;
      button.textContent=pages.hidden?"View discoveries":"Hide discoveries";
      button.setAttribute("aria-expanded",String(!pages.hidden));
    });
    game.$("quality").addEventListener("change",()=>{game.quality=game.$("quality").value;game.applyQuality();game.save("quality",game.quality);});
    game.$("sensitivity").addEventListener("input",()=>{game.sensitivity=Number(game.$("sensitivity").value)/100;game.save("sensitivity",game.sensitivity);});
  }
  return {pause, resume, connectMenus};
};
