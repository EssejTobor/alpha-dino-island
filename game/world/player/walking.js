window.DinoIsland.createWalking = function (game) {
  "use strict";
  // Feet use world metres. null means ordinary walking on the terrain.
  let feet=null,verticalSpeed=0,airborne=false,safeFoot=null;
  function resetFooting(){
    feet=null;verticalSpeed=0;airborne=false;safeFoot=null;
  }
  function footHeight(){
    return feet??game.park.playerGround(game.player.x,game.player.z);
  }
  function jump(){
    if(game.r.phase!=="explore" || airborne)return;
    feet=footHeight();
    safeFoot??={x:game.player.x,z:game.player.z};
    verticalSpeed=game.S.jumpSpeed;
    airborne=true;
  }
  // A saved world needs a walkable position even mid-jump or atop a stone.
  function walkingCheckpoint(){
    return {...game.player,...safeFoot};
  }

  function stepTo(x,z){
    const p=game.player;
    let deflected=false;
    // Project inward motion onto the animal's side. A glancing approach
    // slides along the body, while a head-on approach stops at its edge.
    for(const a of game.wildlife.actors){
      if(!a.active || a.spec.aquatic)continue;
      const hit=game.wildlife.playerContact(a,x,z);
      if(!hit)continue;
      const old=game.wildlife.playerContact(a,p.x,p.z);
      // An older save can already be inside the footprint. Let the player
      // walk out without snapping them to the far side of the animal.
      if(old){
        if(hit.depth>old.depth)return null;
        continue;
      }
      const push=hit.depth+.001;
      x+=hit.x*push;z+=hit.z*push;
      deflected=true;
    }
    // A deflection cannot push the player through another animal or scenery.
    if(deflected)for(const a of game.wildlife.actors){
      if(!a.active || a.spec.aquatic)continue;
      const hit=game.wildlife.playerContact(a,x,z);
      if(hit && hit.depth>=(game.wildlife.playerContact(a,p.x,p.z)?.depth??0))return null;
    }
    const floor=game.park.walkingSurface(x,z,game.S.playerRadius,feet??-Infinity);
    if(floor!==null){p.x=x;p.z=z;}
    return floor;
  }

  function turnAndWalk(dt){
    const steer=v=>Math.sign(v)*Math.pow(game.clamp((Math.abs(v)-game.S.deadZone)/(1-game.S.deadZone),0,1),1.25);
    game.player.yaw=game.angle(game.player.yaw-steer(game.input.x)*game.S.yawSpeed*game.sensitivity*dt);
    game.player.pitch=game.clamp(game.player.pitch-steer(game.input.y)*game.S.pitchSpeed*game.sensitivity*dt,-game.S.maxPitch,game.S.maxPitch);
    if(!game.input.walk && feet===null)return 0;
    const beforeX=game.player.x,beforeZ=game.player.z;
    let floor=null;
    if(game.input.walk){
      const travel=game.walkSpeed()*(game.shiftKeys.size?game.S.runMultiplier:1)*dt;
      const x=beforeX-Math.sin(game.player.yaw)*travel,z=beforeZ-Math.cos(game.player.yaw)*travel;
      floor=stepTo(x,z)??stepTo(x,beforeZ)??stepTo(beforeX,z);
    }
    if(feet!==null){
      const {x,z}=game.player;
      const ground=game.park.playerGround(x,z);
      floor??=game.park.walkingSurface(x,z,game.S.playerRadius,feet)??ground;
      if(floor===ground)safeFoot={x,z};
      feet+=verticalSpeed*dt-.5*game.S.gravity*dt*dt;
      verticalSpeed-=game.S.gravity*dt;
      airborne=feet>floor;
      if(!airborne){
        if(floor===ground)resetFooting();
        else{feet=floor;verticalSpeed=0;}
      }
    }
    return Math.hypot(game.player.x-beforeX,game.player.z-beforeZ);
  }
  return {turnAndWalk,jump,footHeight,resetFooting,walkingCheckpoint,isAirborne:()=>airborne};
};
