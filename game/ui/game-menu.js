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
    // Let the browser follow the link while this tab stays at the exhibit.
    game.$("open-studio").addEventListener("click",event=>{
      if(game.r.phase!=="explore" || !game.park.inStudioGallery(game.player))event.preventDefault();
      else pause();
    });
    const actions={start:()=>game.start(true),skip:game.land,mute:game.soundToggle,"menu-sound":game.soundToggle,pause,"map-button":pause,resume,restart:async()=>{if(await game.leaveWorld()){game.worldId=null;game.start(false);}},
      replay:async()=>{if(await game.leaveWorld()){game.worldId=null;game.titleView();game.$("world-library").showModal();}},again:game.returnHome,hint:game.revealHint,ok:game.submit,continue:game.continueExploring,"leave-animal":game.continueExploring,"leave-relay":game.continueExploring};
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
      const library=game.$("world-library"),list=game.$("world-list");
      const status=game.$("library-status"),seed=game.$("new-seed");
      game.$("saved-worlds").onclick=()=>{game.worldMenu();library.showModal();};
      game.$("close-library").onclick=()=>library.close();
      list.onchange=()=>{seed.value=list.selectedOptions[0].dataset.seed;};
      game.$("seed-form").onsubmit=event=>{
        event.preventDefault();
        library.close();game.start(true,Number(seed.value));
      };
      game.$("continue-world").onclick=async()=>{
        const id=list.value;
        try{
          const data=await game.database.read(id);
          if(library.open && list.value===id){game.restore(data);library.close();}
        }catch{status.textContent="Could not open this world. Try a portable copy.";}
      };
      game.$("delete-world").onclick=async()=>{
        const id=list.value;
        if(!id || !window.confirm("Delete "+list.selectedOptions[0].textContent+" from this browser? Portable copies will stay."))return;
        game.$("world-choices").hidden=true;
        try{
          await game.database.remove(id);await game.worldMenu("World deleted from this browser.");
        }catch{await game.worldMenu("Could not delete the selected world.");}
      };
      game.$("open-title").onclick=game.$("open-menu").onclick=()=>game.$("world-file").click();
      game.$("world-file").onchange=async event=>{const file=event.target.files[0];event.target.value="";if(!file)return;try{if(file.size>32*1024*1024)throw Error("This file exceeds the world size limit.");const data=JSON.parse(await file.text());game.files.validate(data,w=>game.wildlife.validateSave(w));if(!await game.leaveWorld())return;game.restore(data,true);game.notice("Opened portable checkpoint "+data.checkpoint+".");}catch(error){game.notice("Could not open world. "+error.message);}};
    }
    game.$("retry-rescue").onclick=()=>{const e=game.r.encounter;if(game.r.phase!=="result" || !e || e.success || e.actor.spec.predator) return;e.locked=false;e.hinted=false;e.retry=false;game.wildlife.engage(e.actor);game.showQuestion();};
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
