window.DinoIsland.createHunting = function (wildlife) {
  "use strict";
  function nearbyVisible(a,predicate,range) {
    let best=null,dist=range;
    for(const b of wildlife.actors){
      if(a===b || b.spec.aquatic || !b.active || b.resolved || b.charmed || b.state==="down") continue;
      const d=wildlife.flat(b.position,a.position.x,a.position.z);
      if(d<dist && predicate(b) && seesAnimal(a,b)){best=b;dist=d;}
    }
    return best;
  }

  function sight(a,point,eyeY) {
    wildlife.probeA.copy(a.position);wildlife.probeA.y+=a.shore?(2.5+a.shore.swim)*a.scale:Math.min(2,a.spec.reachHeight*a.scale);
    wildlife.probeB.set(point.x,eyeY,point.z);
    return wildlife.park.clearSight(wildlife.probeA,wildlife.probeB);
  }

  function seesAnimal(a,b) {
    const height=b.shore?b.position.y+(2.5+b.shore.swim)*b.scale:
      wildlife.park.ground(b.position.x,b.position.z)+Math.min(2,b.spec.reachHeight*b.scale);
    return sight(a,b.position,height);
  }

  function away(a,from,range) {
    const dx=a.position.x-from.x,dz=a.position.z-from.z,d=Math.hypot(dx,dz)||1;
    return {x:a.position.x+dx/d*range,z:a.position.z+dz/d*range};
  }

  function reach(a) {return wildlife.clamp(a.spec.length*.42*a.scale,.8,6);}

  function bearing(a,p) {return Math.atan2(p.x-a.position.x,p.z-a.position.z);}

  function prepareAttack(a,target,point,time) {
    a.goal=null;a.facing=bearing(a,point);
    // Other hunters can keep approaching, but take turns striking the same
    // individual. A charm, a miss or a retired patrol releases that turn.
    const occupied=wildlife.actors.some(b=>b!==a && b.active && !b.resolved &&
      (b.state==="warn" || b.state==="strike") && b.attack &&
      b.attack.target===target && b.attack.id===target?.id);
    if(occupied){a.state="stalk";return;}
    a.attack={target,id:target?.id};a.state="warn";
    a.until=time+(target?wildlife.clamp(.35+a.spec.length*.026,.40,.72):wildlife.S.warningSeconds);
  }

  function contact(a,b,time) {
    const deflect=b.state==="defend" && b.spec.length>=a.spec.length*.58 &&
      Math.abs(wildlife.turnDelta(bearing(b,a.position)+(wildlife.defenses[b.key]||0)-b.yaw))<.85;
    if(b.spec.predator || deflect){
      const loser=b.spec.predator?b:a;
      const opponent=loser===a?b:a;
      loser.state="retreat";loser.retreatFrom={x:opponent.position.x,z:opponent.position.z};
      loser.until=time+3.5;loser.attack=null;loser.prey=null;
      loser.goal=away(loser,loser.retreatFrom,8);
      return false;
    }
    b.wounds++;
    b.state=b.wounds>=(b.key==="brachio"?4:2)?"down":"flinch";
    b.until=time+(b.state==="down"?5:.62);b.goal=null;b.facing=null;
    return b.state==="down";
  }

  function decidePredator(a,time,player,protectedUntil,d) {
    const seesPlayer=!player.piloting && !player.diving && !wildlife.park.isSafe(player.x,player.z) &&
      d<a.spec.alertRange*a.temper && sight(a,player,wildlife.park.playerGround(player.x,player.z)+wildlife.S.eye);
    if(a.state==="warn"){
      const victim=a.attack?.target;
      const valid=a.attack && (!victim || (victim.active && victim.id===a.attack.id && !victim.resolved && victim.state!=="down"));
      const p=victim?.position||player;
      a.goal=null;a.facing=valid?bearing(a,p):null;
      if(time<a.until && valid){
        if(victim && wildlife.flat(a.position,p.x,p.z)>reach(a)*.65+wildlife.radius(victim)) a.goal=p;
        return null;
      }
      const inReach=wildlife.flat(a.position,p.x,p.z)<=reach(a)+(victim?wildlife.radius(victim):wildlife.S.playerRadius)+.45;
      const aligned=Math.abs(wildlife.turnDelta(a.facing-a.yaw))<.7;
      const connects=valid && inReach && aligned && (victim?seesAnimal(a,victim):seesPlayer && time>=protectedUntil);
      a.prey=null;
      if(!connects) a.attack=null;
      a.state=connects?"strike":"recover";a.until=time+(connects?wildlife.S.strikeSeconds:.65);
      if(connects && victim){a.meal=contact(a,victim,time);}
      return connects && !victim?a:null;
    }
    if(a.state==="strike"){
      if(time<a.until) return null;
      a.attack=null;
      a.state=a.meal?"feed":"recover";a.until=time+(a.meal?4.2:.95);a.meal=false;
    }
    if(a.state==="recover" && time<a.until) return null;
    if(seesPlayer){
      a.prey=null;
      if(time<protectedUntil){
        a.state="alert";a.goal=d<6.5?away(a,player,6):null;return null;
      }
      if(d<=reach(a)+wildlife.S.playerRadius){
        prepareAttack(a,null,player,time);return null;
      }
      a.state=d<8.5?"chase":"stalk";a.goal=player;return null;
    }
    if(a.state==="feed" && time<a.until) {a.goal=null;return null;}
    if(a.state==="retreat" && a.retreatFrom && time<a.until){
      a.goal=away(a,a.retreatFrom,6);return null;
    }
    // Close rivals can drive one another off. Hunting normally targets a
    // herbivore. A conflict never earns points or starts a letter question.
    const rival=nearbyVisible(a,b=>b.spec.predator && b.spec.length<a.spec.length*.7 &&
      b.state!=="retreat" && b.state!=="warn" && b.state!=="strike",reach(a)+.55);
    const previous=a.prey;
    const tracking=previous?.active && previous.id===a.preyId && !previous.resolved && previous.state!=="down" &&
      !previous.spec.predator && !(previous.record.status==="healed" && previous.record.end>time) && wildlife.flat(a.position,previous.position.x,previous.position.z)<32 && seesAnimal(a,previous);
    const prey=rival||(tracking?previous:nearbyVisible(a,b=>!b.spec.predator && !(b.record.status==="healed" && b.record.end>time),29*a.temper));
    if(prey && wildlife.flat(a.position,a.home.x,a.home.z)<35){
      a.prey=prey;a.preyId=prey.id;
      const range=reach(a)+wildlife.radius(prey);
      const close=wildlife.flat(a.position,prey.position.x,prey.position.z);
      if(close<=range && Math.abs(wildlife.turnDelta(bearing(a,prey.position)-a.yaw))<.6 && time>4){
        prepareAttack(a,prey,prey.position,time);return null;
      }
      a.state="chase";a.goal=prey.position;return null;
    }
    a.prey=null;
    if(!["wander","idle"].includes(a.state) || time>=a.nextThink) wildlife.roam(a,time);
    return null;
  }
  return {nearbyVisible, away, reach, bearing, decidePredator};
};
