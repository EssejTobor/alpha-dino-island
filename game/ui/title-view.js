window.DinoIsland.createTitleView = function (game) {
  "use strict";
  function titleView(){
    game.reset(824163);game.equipment.land();game.setPhase("title");game.equipment.showArm(false);
    const a=game.wildlife.actors.find(b=>b.active&&!b.spec.aquatic);
    game.camera.position.set(-7,game.park.ground(-7,44)+2.3,44);
    if(a){game.wildlife.point(a,game.lookPoint);game.camera.lookAt(game.lookPoint);game.camera.rotateY(.22);}
    else game.camera.lookAt(0,game.park.ground(0,30)+2,30);
    game.camera.updateMatrixWorld();game.worldMenu();
  }
  return {titleView};
};
