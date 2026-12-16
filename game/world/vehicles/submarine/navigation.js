window.DinoIsland.createNavigation = function (game) {
  "use strict";
  function waterWaypoint(p,towardLake){
    const route=game.diveCourse;
    let best=Infinity,index=0,fraction=0;
    for(let i=0;i<route.length-1;i++){
      const a=route[i],b=route[i+1],dx=b.x-a.x,dz=b.z-a.z;
      const t=game.clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);
      const d=(p.x-a.x-t*dx)**2+(p.z-a.z-t*dz)**2;
      if(d<best){best=d;index=i;fraction=t;}
    }
    const a=route[index],b=route[index+1],length=Math.hypot(b.x-a.x,b.z-a.z)||1;
    const t=game.clamp(fraction+(towardLake?1:-1)*10/length,0,1);
    if(t===1 && towardLake && index+2<route.length && Math.hypot(p.x-b.x,p.z-b.z)<3)return route[index+2];
    if(t===0 && !towardLake && index>0 && Math.hypot(p.x-a.x,p.z-a.z)<3)return route[index-1];
    return {x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)};
  }

  function boardSub(){
    if(game.r.phase!=="explore" || !game.dive.board(game.player)) return;
    game.wildlife.depart(game.r.time);game.visitor.clear();
    game.equipment.unlockAudio();game.setPhase("submarine");game.checkpoint();
    game.toast("Steer with the course arrow toward Heron Lake",5);
  }

  function dockSub(){
    if(game.r.phase!=="submarine") return;
    const exit=game.dive.dock();
    if(!exit){game.toast("Surface beside the beach dock");return;}
    game.resetFooting();
    Object.assign(game.player,exit);game.park.stream(exit.x,exit.z);
    game.wildlife.sync(game.player,game.r.time);game.placeCamera();game.setPhase("explore");
    game.r.protection=game.r.time+game.S.recoverySeconds;game.checkpoint();game.toast("On foot · Beach dock");
  }

  function cruise(dt){
    const parts=Math.max(1,Math.ceil(dt/.035)),step=dt/parts;
    for(let i=0;i<parts;i++){
      game.r.time+=step;
      game.dive.step(step,{x:game.input.x,y:game.input.y,forward:game.input.walk,vertical:game.liftHeld?(game.shiftKeys.size?-1:1):0,sensitivity: game.sensitivity});
      game.wildlife.step(step,game.r.time,game.subObserver(),Infinity);
    }
    const p=game.dive.pose, water=game.park.waterAt(p.x,p.z);
    const depth=Math.max(0,Math.round(water.surface-p.y));
    const distance=Math.round(Math.hypot(p.x-game.dive.berth.x,p.z-game.dive.berth.z));
    const towardLake=game.$("dive-course").value==="lake";
    const waypoint=waterWaypoint(p,towardLake),end=towardLake?game.park.watershed.lake:game.dive.berth;
    const turn=game.angle(Math.atan2(p.x-waypoint.x,p.z-waypoint.z)-p.yaw);
    const bearing=Math.abs(turn)<.28?"↑":Math.abs(turn)>2.72?"↶":turn>0?"←":"→";
    const remaining=Math.round(Math.hypot(p.x-end.x,p.z-end.z));
    game.$("water-status").textContent=remaining<7?(towardLake?"At the lake":"Beach berth"):bearing+"  "+remaining+" m";
    game.$("dive-depth").textContent=depth?depth+" m deep":"Surface";
    game.$("dock-sub").disabled=!game.dive.canDock();
    game.ui.field(p,distance<16?"Research dock":water.habitat==="marine" && distance<54?"Coastal shelf":game.park.area(p.x,p.z),false);
    game.ui.aim(game.wildlife.target(game.camera,true,true),game.camera,game.T);
    game.equipment.update(dt,game.r.time,{phase:"submarine"});game.park.animate(game.r.time);
    if(!game.$("toast").hidden && game.r.time>=game.toastUntil) game.$("toast").hidden=true;
    if(game.r.time>=game.nextCheckpoint) game.checkpoint();
  }
  return {boardSub, dockSub, cruise};
};
