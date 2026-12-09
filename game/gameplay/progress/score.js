window.DinoIsland.createScore = function (game) {
  "use strict";
  function award(points){game.r.score+=points;if(game.r.score>game.best){game.best=game.r.score;game.save("best",game.best);}}

  function letterOutcome(correct){
    game.r.streak=correct?game.r.streak+1:0;
    let message="";
    if(correct && game.r.streak===game.S.streakGoal) game.hugPending=true;
    if(correct && game.r.streak%game.S.streakGoal===0){
      if(game.r.health<game.S.health){game.r.health=Math.min(game.S.health,game.r.health+1);message=" Five in a row restored health.";}
      else{award(game.S.fullHealthBonus);message=" Five in a row! +"+game.S.fullHealthBonus+" bonus points.";}
    }
    return message;
  }

  function sighting(){
    if(!game.trackSightings) return null;
    const animal=game.wildlife.actors.find(a=>a.active && a.id===game.trackedId);
    if(animal && !animal.resolved && animal.state!=="down" && !game.wildlife.discovered.has(animal.key)) return animal;
    const next=game.wildlife.newSighting(game.player);
    game.trackedId=next?.id??null;
    return next;
  }

  function refreshNotebook(){
    const browsing=game.r.prior==="explore";
    game.ui.notebook(game.wildlife.discovered,browsing,game.trackSightings);
    game.ui.map(game.dive.active?game.dive.pose:game.pilot.mode==="foot"?game.player:game.pilot.aircraft,browsing?sighting():null,
      game.pilot.mode==="foot"?game.pilot.aircraft:game.pilot.site);
  }

  function visitAfterStreak(dt) {
    if(game.hugPending && !game.visitor.active && game.visitor.start(game.player)){game.hugPending=false;game.checkpoint();}
    game.visitor.update(dt,game.player);
  }
  return {award, letterOutcome, sighting, refreshNotebook, visitAfterStreak};
};
