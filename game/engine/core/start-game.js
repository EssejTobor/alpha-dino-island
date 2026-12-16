(() => {
  "use strict";
  const I=window.DinoIsland;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const angle=v=>Math.atan2(Math.sin(v),Math.cos(v));
  I.start=(T,renderer,scene,camera,setResolution)=>{
    const game = {I, clamp, angle, T, renderer, scene, camera, applyQuality, soundToggle, setPhase, reset, start, tick,
      editorMode:location.hash==="#editor"};
    Object.assign(game,
      window.DinoIsland.createNavigation(game),
      window.DinoIsland.createFlight(game),
      window.DinoIsland.createWorldSession(game),
      window.DinoIsland.createScore(game),
      window.DinoIsland.createControls(game),
      window.DinoIsland.createEncounterView(game),
      window.DinoIsland.createNotifications(game),
      window.DinoIsland.createMedicalSupplies(game),
      window.DinoIsland.createEncounters(game),
      window.DinoIsland.createGauntlet(game),
      window.DinoIsland.createGameMenu(game),
      window.DinoIsland.createHearts(game),
      window.DinoIsland.createCalls(game),
      window.DinoIsland.createReturnHome(game),
      window.DinoIsland.createWalking(game),
      window.DinoIsland.createInspection(game),
      window.DinoIsland.createDrawFrame(game),
      window.DinoIsland.createGameLoop(game),
      window.DinoIsland.createTitleView(game)
    );

    game.S = I.settings;
    game.ui = I.makeInterface();
    game.$ = game.ui.el;
    game.park = I.makePark(T,scene,824163);
    game.wildlife = I.makeWildlife(T,scene,game.park);
    game.equipment = I.makeEquipment(T,scene,camera,game.park);
    game.pilot = I.makePilot(game.park,game.equipment);
    game.dive = I.makeDive(T,scene,camera,game.park);
    game.travelMode = ()=>game.dive.active?"submarine":game.pilot.mode;
    game.subObserver = ()=>({...game.dive.pose,diving:true,piloting:true});
    game.liftHeld = false;
    game.diveCourse = [];
    game.visitor = I.createHugVisitor(T,scene,game.park);
    game.player = {x:0,z:48,yaw:0,pitch:0};
    game.worldId = null;
    game.sequence = 0;
    game.nextCheckpoint = 0;
    game.hugPending = false;
    game.portableStatus = "";
    game.input = {walk:false,x:0,y:0};
    game.held = new Set();
    game.shiftKeys = new Set();
    game.aPoint = new T.Vector3();
    game.lookPoint = new T.Vector3();
    game.testPoint = new T.Vector3();
    game.dir = new T.Vector3();
    game.r = {phase:"loading",prior:null,seed:0,health:game.S.health,score:0,streak:0,charms:0,completed:new Set(),time:0,protection:0,elapsed:0,arrival:0,encounter:null,relay:null};
    game.encounterSerial = 0;
    game.phaseClock = 0;
    game.toastUntil = 0;
    game.walked = 0;
    game.rafCount = 0;
    game.best = 0;
    game.muted = false;
    game.quality = "standard";
    game.sensitivity = 1;
    game.storage = true;
    game.pace = "expedition";
    game.trackSightings = false;
    game.trackedId = null;
    game.nextBearing = 0;
    game.walkSpeed = ()=>game.pace==="stroll"?game.S.strollSpeed:game.S.walkSpeed;
    game.best=Math.max(0,Number(game.read("best"))||0);game.muted=game.read("muted")==="true";
    if(game.read("pace")==="stroll") game.pace="stroll";
    game.$("pace").value=game.pace;
    const savedQuality = game.read("quality");if(Object.hasOwn(game.S.quality,savedQuality)) game.quality=savedQuality;
    const savedSensitivity = Number(game.read("sensitivity"));if(savedSensitivity>=.5 && savedSensitivity<=1.5) game.sensitivity=savedSensitivity;
    game.$("sensitivity").value=String(Math.round(game.sensitivity*100));game.$("quality").value=game.quality;
    function applyQuality(){setResolution(game.quality);game.park.setQuality?.(game.quality);}
    applyQuality();game.equipment.setMuted(game.muted);game.ui.sound(game.muted);
    function soundToggle(){game.muted=!game.muted;game.equipment.unlockAudio();game.equipment.setMuted(game.muted);game.ui.sound(game.muted);game.save("muted",game.muted);}
    function setPhase(phase){
      game.clearInput();game.r.phase=phase;game.phaseClock=0;game.ui.phase(phase);
      game.equipment.showArm(!game.dive.active && (["explore","frame","question","relay"].includes(phase) || (phase==="paused" && game.r.prior!=="arrival" && game.pilot.mode==="foot")));
    }
    game.supplyMeshes = Array.from({length:game.S.pickupCount},game.makeSupply);
    game.supplies = [];
    function reset(seed,watershedX,placement,version=I.generatorVersion){
      const next=seed===undefined?(crypto.getRandomValues(new Uint32Array(1))[0]):seed>>>0;
      game.resetFooting();
      game.park.reset(next,watershedX);game.dive.reset("mini");game.visitor.clear();
      game.diveCourse=[game.dive.berth,{x:game.dive.berth.x,z:game.park.watershed.route[0].z},...game.park.watershed.route];
      game.$("dive-course").value="lake";
      Object.assign(game.r,{seed:next,prior:null,health:game.S.health,score:0,streak:0,charms:0,time:0,protection:0,elapsed:0,arrival:0,encounter:null,relay:null});
      game.r.completed.clear();game.trackSightings=false;game.trackedId=null;game.nextBearing=0;Object.assign(game.player,game.park.start,{pitch:0});
      game.clearInput();game.toastUntil=0;game.walked=0;game.resetCalls();game.equipment.reset();game.pilot.reset();
      game.park.stream(game.player.x,game.player.z);
      game.generatorVersion=version;
      game.population=placement||I.placementDefaults;
      game.wildlife.reset(next,game.player,null,0,game.population,version);game.resetSupplies(next);
      game.sequence=0;game.nextCheckpoint=8;game.hugPending=false;game.portableStatus="";
      game.park.relays.forEach(p=>game.park.setRelayPower?.(p.id,0));
      game.ui.stats(game.r);game.$("toast").hidden=true;
    }
    game.files = I.worldFiles;
    function start(flight,seed){
      if(game.editorMode) return game.editor.play();
      if(game.worldId) game.checkpoint();
      game.equipment.unlockAudio();game.equipment.suspend(false);reset(seed);
      game.worldId=game.newWorldId();game.worldName="";
      if(flight){setPhase("arrival");game.equipment.arrival(0);}else game.land();
      game.checkpoint();
    }
    game.subEmitter = new T.Vector3();
    function tick(dt){
      const distance=game.turnAndWalk(dt);game.walked+=distance;game.r.time+=dt;
      game.park.stream(game.player.x,game.player.z);
      game.visitAfterStreak(dt);
      game.placeCamera();
      const attacker=game.wildlife.step(dt,game.r.time,game.player,game.r.protection);
      if (game.takeWildlifeBite(attacker)) return distance;
      game.collectMedicalSupply();
      game.callNearby(dt);
      if(game.r.time>=game.nextCheckpoint) game.checkpoint();
      return distance;
    }
    game.connectInput();
    game.connectMenus();
    // In a thicket the animal itself can intersect the cover. The gauntlet can
    // still show its frozen portrait after a successful shot, with natural depth
    // between the animal's own limbs. Ordinary exploration uses the normal scene.
    game.portraitLayer = 1;
    scene.traverse(object=>{if(object.isLight) object.layers.enable(game.portraitLayer);});
    if(game.editorMode) game.editor=I.openWorldEditor(game);
    else game.titleView();
    game.last = performance.now();
    requestAnimationFrame(game.loop);
    game.installInspection();
  };
})();
