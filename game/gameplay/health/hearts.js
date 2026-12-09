window.DinoIsland.createHearts = function (game) {
  "use strict";
  function over(){
    game.$("final-score").textContent=String(game.r.score);game.$("final-best").textContent=String(game.best);game.$("final-charms").textContent=String(game.r.charms);
    game.setPhase("over");game.equipment.suspend(true);
  }

  function takeWildlifeBite(attacker) {
    if(attacker && game.r.time>=game.r.protection && !game.park.isSafe(game.player.x,game.player.z)){
      game.r.health=Math.max(0,game.r.health-1);game.r.protection=game.r.time+game.S.recoverySeconds;
      game.ui.stats(game.r);game.equipment.sound("bite");
      if(!game.r.health){over();game.checkpoint();return true;}
      game.toast("Bitten · One heart lost",2.4);
    }
    return false;
  }

  function collectMedicalSupply() {
    for(const p of game.supplies){
      if(!p.used && game.r.health<game.S.health && Math.hypot(game.player.x-p.x,game.player.z-p.z)<1.65){
        p.used=true;p.mesh.visible=false;game.r.health=Math.min(game.S.health,game.r.health+1);game.ui.stats(game.r);game.equipment.sound("pickup");game.toast("Medical supply · One heart restored",2.6);break;
      }
    }
  }
  return {over, takeWildlifeBite, collectMedicalSupply};
};
