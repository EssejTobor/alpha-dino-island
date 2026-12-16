window.DinoIsland.createCalls = function (game) {
  "use strict";
  // Count only time spent exploring on foot. Distant voices need no nearby resident.
  let distantIn;
  function resetCalls(){
    game.callAt=16;
    distantIn=23+Math.random()*14;
  }
  function callNearby(dt) {
    distantIn-=dt;
    if(distantIn<=0){
      game.equipment.sound("distant-call");
      distantIn=45+Math.random()*45;
      game.callAt=Math.max(game.callAt,game.r.time+8);
    }
    if(game.r.time>=game.callAt){
      game.callAt=game.r.time+12+(Math.sin(game.r.time*8)+1)*4;
      const caller=game.wildlife.actors.find(a=>a.active && !a.charmed && Math.hypot(game.player.x-a.position.x,game.player.z-a.position.z)<40);
      if(caller){
        game.equipment.sound("call",caller.position);
        distantIn=Math.max(distantIn,3);
      }
    }
  }
  return {callNearby,resetCalls};
};
