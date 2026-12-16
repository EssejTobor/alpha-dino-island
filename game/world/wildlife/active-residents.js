window.DinoIsland.nearestResidents = function (choices,capacity) {
  choices.sort((a,b)=>a.distance-b.distance || a.r.id.localeCompare(b.r.id));
  return new Set(choices.slice(0,capacity).map(c=>c.r));
};
window.DinoIsland.residentRange=function(r,player,awake=false){
  const settings=window.DinoIsland.settings;
  const distance=Math.hypot(r.x-player.x,r.z-player.z);
  const extra=player.extraSight && r.slot<3 ? player.extraSight : 0;
  return {r,distance,within:distance<=(awake?settings.wildlifeSleep:settings.wildlifeSight)+extra,
    moving:distance<=settings.wildlifeMotion};
};
window.DinoIsland.createActiveResidents = function (wildlife) {
  "use strict";
  function visibleToPlayer(x,z,player,height=2) {
    const dx=x-player.x, dz=z-player.z, distance=Math.hypot(dx,dz);
    if(distance < 13) return true;
    const inFront=(-Math.sin(player.yaw)*dx-Math.cos(player.yaw)*dz)/distance>.38;
    if(!inFront || distance>190) return false;
    wildlife.probeA.set(player.x,player.piloting?player.y+1.4:wildlife.park.playerGround(player.x,player.z)+wildlife.S.eye,player.z);
    wildlife.probeB.set(x,wildlife.park.ground(x,z)+height,z);
    return wildlife.park.clearSight(wildlife.probeA,wildlife.probeB);
  }

  function wake(r,time,player){
    const spec=wildlife.I.species[r.key];
    const variant=wildlife.I.random(r.homeX*101+r.homeZ*73+r.slot*31)();
    const model=wildlife.I.makeCreature(wildlife.T,r.key,variant);
    model.setGroundSampler?.(wildlife.park.ground);
    const {group}=model;
    group.position.set(r.x,wildlife.park.ground(r.x,r.z),r.z);
    group.rotation.y=r.yaw;
    const scale=.97+variant*.06;
    group.scale.setScalar(scale);
    const state=r.status==="down"?"down":r.status==="stunned"?"stunned":r.status==="retreat"?"retreat":spec.predator?"idle":"graze";
    const a={record:r,id:r.id,key:r.key,slot:r.slot,active:true,group,model,position:group.position,spec,
      state,home:{x:r.homeX,z:r.homeZ},yaw:r.yaw,scale,temper:.93+variant*.17,
      resolved:r.status==="stunned" || r.status==="retreat",charmed:false,
      speed:0,tick:0,nextThink:time+1+variant*2,until:0,goal:null,prey:null,wounds:r.wounds,
      animPhase:variant*6.28,attack:null,facing:null,retreatFrom:null,turnSpeed:0,meal:false,detourTime:0,
      braceUntil:0,nextBrace:0};
    if(a.key==="spino")a.shore=wildlife.I.createSpinoShore(wildlife,a);
    if(spec.aquatic)wildlife.I.wakeSwimmer(wildlife.park,a);
    a.distant=!spec.aquatic && !wildlife.I.residentRange(r,player).moving;
    if(!spec.aquatic && !a.distant)wildlife.I.beginEncounter(wildlife,a,time);
    model.animate(0,0,a.state,a.animPhase);
    if(state==="down"){a.tick=2;model.animate(a.tick,0,state,a.animPhase);}
    wildlife.scene.add(group);wildlife.actors.push(a);r.waiting=false;
  }

  function remember(a){
    const r=a.record;
    if(r.status==="retired") return;
    wildlife.book.move(r,a.position.x,a.position.z,a.yaw);
    r.wounds=a.wounds;
    if(a.state==="down") r.status="down";
  }

  function sleep(a){
    remember(a);
    a.active=false;
    wildlife.scene.remove(a.group);a.model.dispose();
    for(const b of wildlife.actors){
      if(b.prey===a) b.prey=null;
      if(b.attack?.target===a){b.attack=null;b.meal=false;}
      if(b.goal===a.position) b.goal=null;
    }
  }

  function sync(player,time=0){
    const awake=new Set();
    for(const a of wildlife.actors)if(a.active){remember(a);awake.add(a.record);}
    const candidates=new Set(wildlife.book.around(player.x,player.z,wildlife.S.wildlifeSight+(player.extraSight||0)));
    for(const r of awake)candidates.add(r);
    const choices=[];
    for(const r of candidates){
      const range=wildlife.I.residentRange(r,player,awake.has(r));
      if(!range.within)continue;
      if(r.waiting && (visibleToPlayer(r.x,r.z,player,wildlife.I.species[r.key].reachHeight) ||
        wildlife.actors.some(a=>a.active && wildlife.flat(a.position,r.x,r.z)<wildlife.radius(a)+1.5)))continue;
      choices.push({r,distance:range.distance-(awake.has(r)?7:0)});
    }
    const wanted=wildlife.I.nearestResidents(choices,wildlife.capacity);
    for(let i=wildlife.actors.length-1;i>=0;i--){
      const a=wildlife.actors[i];
      if(a.active && wanted.delete(a.record)){
        if(!a.spec.aquatic){
          const distant=!wildlife.I.residentRange(a.record,player).moving;
          if(a.distant && !distant)wildlife.I.beginEncounter(wildlife,a,time);
          a.distant=distant;
        }
        continue;
      }
      sleep(a);wildlife.actors.splice(i,1);
    }
    for(const r of wanted) wake(r,time,player);
    wildlife.lastCell=wildlife.park.chunkAt(player.x,player.z).key;
  }

  function retire(a){
    a.active=false;a.group.visible=false;a.goal=null;a.prey=null;wildlife.book.retire(a.record);
  }

  function depart(time){
    for(const r of wildlife.book.attempts) wildlife.book.deadline(r,time+15);
  }
  return {visibleToPlayer, remember, sync, retire, depart};
};
