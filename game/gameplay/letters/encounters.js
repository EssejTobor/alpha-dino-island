window.DinoIsland.createEncounters = function (game) {
  "use strict";
  function showQuestion(){
    const e=game.r.encounter;e.answer="";game.ui.question(e);game.setPhase("question");
  }

  function firstUnused(after){
    const chars=game.ui.alphabet, index=after==null?-1:chars.indexOf(after);
    for(let i=1;i<=26;i++){const c=chars[(index+i)%26];if(!game.r.completed.has(c)) return c;}
    return chars[(index+1)%26];
  }

  function beginRelay(relay){
    if(game.r.phase!=="explore") return;
    game.r.relay={station:relay,target:firstUnused(),answer:"",message:""};
    game.setPhase("relay");game.ui.relay(game.r.relay.target,game.r.completed,"");game.ui.answer("");
    game.testPoint.set(relay.x,game.park.ground(relay.x,relay.z)+relay.height,relay.z);
    game.equipment.pulse(game.testPoint,"shot");game.equipment.sound("relay");
  }

  function revealHint(){
    if(game.r.phase!=="question") return;
    game.r.encounter.hinted=true;game.ui.question(game.r.encounter);
    game.$("answer").focus({preventScroll:true});
  }

  function submit(){
    if(game.r.phase==="relay"){
      const q=game.r.relay;if(!q?.answer) return;
      const bonus=game.letterOutcome(q.answer===q.target);
      if(q.answer!==q.target){q.message="Try again. Find "+q.target+".";game.equipment.sound("wrong");}
      else{
        const wasNew=!game.r.completed.has(q.target);
        if(wasNew){game.r.completed.add(q.target);game.award(game.S.relayPoints);game.ui.stats(game.r);}
        q.message=q.target+" is lit."+(wasNew?" +"+game.S.relayPoints+" points":"");
        game.park.relays.forEach(p=>game.park.setRelayPower?.(p.id,game.r.completed.size));
        game.equipment.sound("relay");q.target=firstUnused(q.target);
      }
      q.message+=bonus;q.answer="";game.ui.answer("");game.ui.relay(q.target,game.r.completed,q.message);game.ui.stats(game.r);game.checkpoint();return;
    }
    const e=game.r.encounter;
    if(game.r.phase!=="question" || !e || e.locked || !e.answer) return;
    e.locked=true;
    const a=e.actor,correct=e.answer===a.spec.letter;
    e.success=correct;
    game.wildlife.resolve(a,correct,game.r.time);
    if(correct){
      const points=a.spec.predator?game.S.predatorPoints:game.S.herbivorePoints;
      game.award(points);game.r.charms++;
      if(!a.spec.predator){
        const gained=Math.min(.5,game.S.health-game.r.health);
        game.r.health+=gained;
        e.message=gained?"Back on its feet. Half a heart restored.":"Back on its feet. Your hearts are full.";
      }else e.message="Frozen for five seconds.";
      e.message+=" +"+points+" points.";
      game.wildlife.point(a,game.aPoint);game.rayPulse(game.aPoint,"charm");game.equipment.sound("charm");
    }else{
      e.message=a.spec.predator?(game.dive.active?"It will strike once and swim away when you continue.":"It will bite once and run when you return to the trail."):"Try again, ask Dad for a hint, or return to the trail.";
      game.equipment.sound("wrong");
    }
    e.message+=game.letterOutcome(correct);
    game.ui.stats(game.r);game.setPhase("result");game.ui.result(e);game.$("continue").disabled=false;
    game.checkpoint();
  }

  function continueExploring(){
    if(!["question","result","relay"].includes(game.r.phase)) return;
    if(game.r.phase==="question" && game.r.encounter.actor.spec.predator) return;
    const e=game.r.encounter;
    if(e){
      game.r.protection=game.r.time+game.S.recoverySeconds;
      if(!game.dive.active){game.player.yaw=e.fromYaw;game.player.pitch=e.fromPitch;}
      if(e.locked && !e.success && e.actor.spec.predator){
        game.r.health=Math.max(0,game.r.health-1);game.equipment.sound("bite");game.ui.stats(game.r);
      }
    }
    game.r.encounter=null;game.r.relay=null;
    if(game.dive.active){game.dive.setCabinVisible(true);game.dive.placeCamera();}else game.placeCamera();
    if(!game.r.health){game.over();game.checkpoint();return;}
    game.setPhase(game.dive.active?"submarine":"explore");game.checkpoint();
    if(e?.locked && !e.success && e.actor.spec.predator) game.toast("Bitten · One heart lost");
  }
  return {showQuestion, beginRelay, revealHint, submit, continueExploring};
};
