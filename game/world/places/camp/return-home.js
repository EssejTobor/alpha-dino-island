window.DinoIsland.createReturnHome = function (game) {
  "use strict";
  function land(){
    game.resetFooting();
    game.equipment.land();game.pilot.reset();Object.assign(game.player,game.park.start,{pitch:-.048});game.placeCamera();
    game.setPhase("explore");game.ui.field(game.player,game.park.area(game.player.x,game.player.z),true);
  }

  function returnHome(){
    if(game.r.encounter?.locked && !game.r.encounter.success && game.r.encounter.actor.spec.predator){
      game.r.health=Math.max(0,game.r.health-1);game.equipment.sound("bite");
      if(!game.r.health){game.r.encounter=null;game.ui.stats(game.r);game.over();game.checkpoint();return;}
    }
    game.wildlife.depart(game.r.time);game.visitor.clear();game.r.encounter=null;game.r.relay=null;
    if(!game.r.health) game.r.health=game.S.health;
    game.r.protection=game.r.time+game.S.recoverySeconds;
    game.park.stream(game.park.start.x,game.park.start.z);
    game.equipment.unlockAudio();game.equipment.suspend(false);
    game.dive.reset();land();game.wildlife.sync(game.player,game.r.time);game.ui.stats(game.r);game.checkpoint();game.toast("Home · Beach "+game.r.seed);
  }
  return {land, returnHome};
};
