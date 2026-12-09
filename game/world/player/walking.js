window.DinoIsland.createWalking = function (game) {
  "use strict";
  function turnAndWalk(dt){
    const steer=v=>Math.sign(v)*Math.pow(game.clamp((Math.abs(v)-game.S.deadZone)/(1-game.S.deadZone),0,1),1.25);
    game.player.yaw=game.angle(game.player.yaw-steer(game.input.x)*game.S.yawSpeed*game.sensitivity*dt);
    game.player.pitch=game.clamp(game.player.pitch-steer(game.input.y)*game.S.pitchSpeed*game.sensitivity*dt,-game.S.maxPitch,game.S.maxPitch);
    if(!game.input.walk) return 0;
    const beforeX=game.player.x,beforeZ=game.player.z;
    const travel=game.walkSpeed()*(game.shiftKeys.size?game.S.runMultiplier:1)*dt;
    const x=beforeX-Math.sin(game.player.yaw)*travel,z=beforeZ-Math.cos(game.player.yaw)*travel;
    if(game.park.walkable(x,z,game.S.playerRadius)){game.player.x=x;game.player.z=z;}
    else if(game.park.walkable(x,beforeZ,game.S.playerRadius)) game.player.x=x;
    else if(game.park.walkable(beforeX,z,game.S.playerRadius)) game.player.z=z;
    return Math.hypot(game.player.x-beforeX,game.player.z-beforeZ);
  }
  return {turnAndWalk};
};
