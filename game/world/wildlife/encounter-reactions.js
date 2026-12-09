window.DinoIsland.createEncounterReactions = function (wildlife) {
  "use strict";
  function engage(a){
    if(a.record.status==="down") wildlife.book.deadline(a.record,0);
  }

  function ageRescues(time,player){
    for(const r of wildlife.book.attempts){
      if(Math.hypot(r.x-player.x,r.z-player.z)>wildlife.S.reach) wildlife.book.deadline(r,time+15);
    }
    for(const r of wildlife.book.deadlines){
      if(time<r.deadline) continue;
      const a=wildlife.actors.find(b=>b.record===r);
      if(a) wildlife.retire(a);else wildlife.book.retire(r);
    }
  }

  function resolve(a,success,time) {
    if(!a.active || a.resolved) return false;
    const r=a.record;
    a.goal=null;a.prey=null;a.attack=null;a.facing=null;a.turnSpeed=0;a.speed=0;
    if(a.spec.predator){
      a.resolved=true;a.tutorial=false;r.tutorial=false;
      r.status=success?"stunned":"retreat";a.state=success?"stunned":"bite";r.end=time+(success?5:4);
      if(!success) a.bitePoseUntil=time+wildlife.S.strikeSeconds;
    }else if(r.status==="down" || a.state==="down"){
      r.attempted=!success;r.status="down";wildlife.book.deadline(r,0);
      if(success){
        r.status="healed";r.end=time+35;a.wounds=0;a.state="graze";
        a.nextThink=time+1;
        // A pending bite aimed before the question must not land on the
        // newly rescued animal when simulation resumes.
        for(const hunter of wildlife.actors){
          if(hunter.prey!==a && hunter.attack?.target!==a) continue;
          hunter.prey=null;hunter.attack=null;hunter.goal=null;
          hunter.state="recover";hunter.until=time+1.5;
        }
      }else r.status="down";
    }else return false;
    if(success) wildlife.discovered.add(a.key);
    wildlife.remember(a);return true;
  }
  return {engage, ageRescues, resolve};
};
