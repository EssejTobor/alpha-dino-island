window.DinoIsland.createHabits = function (wildlife) {
  "use strict";
  function roam(a,time) {
    if(wildlife.random()<.52) {
      a.state=a.spec.predator?"idle":"graze";a.goal=null;
    } else {
      const angle=wildlife.random()*Math.PI*2,range=2+wildlife.random()*8;
      const x=a.home.x+Math.sin(angle)*range,z=a.home.z+Math.cos(angle)*range;
      if(wildlife.park.walkable(x,z,wildlife.radius(a)) && (!a.spec.predator || !wildlife.park.isSafe(x,z))) {
        a.state="wander";a.goal={x,z};
      } else {a.state="idle";a.goal=null;}
    }
    a.nextThink=time+2.8+wildlife.random()*4;
  }

  function decide(a,time,player,protectedUntil) {
    a.facing=null;
    const d=wildlife.flat(a.position,player.x,player.z);
    if(a.resolved) {
      if(a.record.status==="stunned"){
        if(time<a.record.end){a.goal=null;return null;}
        a.record.status="retreat";a.record.end=time+4;
      }
      if(time<(a.bitePoseUntil || 0)){a.state="bite";a.goal=null;return null;}
      if(time>=a.record.end){wildlife.retire(a);return null;}
      a.state="retreat";a.goal=wildlife.away(a,player,12);
      return null;
    }
    if(a.tutorial && (wildlife.park.isSafe(player.x,player.z) || d>18)){
      a.state="alert";a.goal=null;return null;
    }
    if(a.tutorial) a.tutorial=false;
    if(a.spec.predator) return wildlife.decidePredator(a,time,player,protectedUntil,d);
    if(a.state==="down"){a.goal=null;return null;}
    if(a.state==="flinch" && time<a.until) return null;
    const threat=wildlife.nearbyVisible(a,b=>b.spec.predator && b.state!=="feed" && b.state!=="retreat",11.5);
    const hunted=threat?.prey===a && threat.preyId===a.id;
    const nearHome=wildlife.flat(a.position,a.home.x,a.home.z)<22;
    if(threat && (nearHome || hunted)){
      // Only a direct witness refreshes this short-lived alarm. Neighbours
      // can follow its escape, without tracking a predator through a wall.
      const alarm=a.alarm ||= {};
      alarm.witness=a.id;alarm.until=time+1.4;alarm.x=threat.position.x;alarm.z=threat.position.z;
      const bracing=Object.hasOwn(wildlife.defenses,a.key) && hunted &&
        wildlife.flat(a.position,threat.position.x,threat.position.z)<wildlife.reach(threat)+wildlife.radius(a)+1.7;
      if(bracing && (time<a.braceUntil || time>=a.nextBrace)){
        if(time>=a.nextBrace){
          a.braceUntil=time+2.1;a.nextBrace=time+9+a.temper*3;
        }
        a.state="defend";a.goal=null;a.facing=wildlife.bearing(a,threat.position)+wildlife.defenses[a.key];return null;
      }
      a.state="flee";a.goal=wildlife.away(a,threat.position,7);return null;
    }
    if(nearHome){
      const witness=wildlife.nearbyVisible(a,b=>!b.spec.predator && b.alarm?.witness===b.id && time<b.alarm.until &&
        (b.state==="flee" || b.state==="defend"),8);
      if(witness){a.state="flee";a.goal=wildlife.away(a,witness.alarm,5);return null;}
    }
    if(!["wander","graze","idle"].includes(a.state) || time>=a.nextThink) roam(a,time);
    return null;
  }
  return {roam, decide};
};
