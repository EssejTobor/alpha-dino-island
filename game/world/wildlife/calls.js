window.DinoIsland.createCalls = function (game) {
  "use strict";
  function callNearby() {
    if(game.r.time>=game.callAt){
      game.callAt=game.r.time+12+(Math.sin(game.r.time*8)+1)*4;
      const caller=game.wildlife.actors.find(a=>a.active && !a.charmed && Math.hypot(game.player.x-a.position.x,game.player.z-a.position.z)<40);
      if(caller) game.equipment.sound("call",caller.position);
    }
  }
  return {callNearby};
};
