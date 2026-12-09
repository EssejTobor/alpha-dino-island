window.DinoIsland.createDrawFrame = function (game) {
  "use strict";
  function renderView(){
    for(const actor of game.wildlife.actors){
      if(actor.active && actor.model.setViewDistance)
        actor.model.setViewDistance(game.camera.position.distanceTo(actor.position),game.quality);
    }
    game.renderer.render(game.scene,game.camera);
    const encounter=game.r.encounter;
    const phase=game.r.phase==="paused"?game.r.prior:game.r.phase;
    if(!encounter?.foregroundPortrait || (phase!=="question" && phase!=="result")) return;
    const mesh=encounter.actor.model.mesh,mask=game.camera.layers.mask,meshMask=mesh.layers.mask;
    const background=game.scene.background,autoClear=game.renderer.autoClear,shadowUpdate=game.renderer.shadowMap.autoUpdate;
    try{
      mesh.layers.enable(game.portraitLayer);game.camera.layers.set(game.portraitLayer);
      game.scene.background=null;game.renderer.autoClear=false;game.renderer.shadowMap.autoUpdate=false;
      game.renderer.clearDepth();game.renderer.render(game.scene,game.camera);
    }finally{
      game.camera.layers.mask=mask;mesh.layers.mask=meshMask;game.scene.background=background;
      game.renderer.autoClear=autoClear;game.renderer.shadowMap.autoUpdate=shadowUpdate;
    }
  }
  return {renderView};
};
