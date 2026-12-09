window.DinoIsland.createAircraftPose = function (equipment) {
  "use strict";
  function spin(angle) {
    equipment.rotorAngle = angle % equipment.TAU;
    equipment.heli.rotor.rotation.y = equipment.rotorAngle;
    equipment.heli.tailRotor.rotation.x = angle * 3.3;
  }

  function parkHeli() {
    equipment.deck.group.visible=false;equipment.heli.group.visible=true;
    equipment.heli.group.position.copy(equipment.pad);
    equipment.heli.group.position.y += 0.054;
    equipment.heli.group.rotation.set(0, 0, 0);
  }

  function land() {
    equipment.spool = equipment.flying ? 1 : 0;
    equipment.flying = false;
    parkHeli();
    equipment.bursts.wash(0, 0, 0, 0, 0);
    equipment.audio.rotorLevel(equipment.spool * 0.62);
    equipment.lastPosition.copy(equipment.camera.position);
  }

  function flightPose(pose,mode,dt,speed){
    equipment.flying=false;
    const piloting=mode!=="foot",ground=equipment.park.ground(pose.x,pose.z);
    equipment.deck.group.visible=piloting;equipment.heli.group.visible=!piloting;
    // The concrete pad and its painted surface sit 5.2 cm above the soil sampler.
    const onApron=Math.hypot(pose.x-2,pose.z-48)<9.7;
    equipment.heli.group.position.set(pose.x,pose.y+(onApron?.054*(1-equipment.smooth(.05,1,pose.y-ground)):0),pose.z);
    equipment.heli.group.rotation.set(0,pose.yaw,0,"YXZ");
    if(!piloting){equipment.spool=0;equipment.audio.rotorLevel(0);equipment.bursts.wash(0,0,0,0,0);return;}
    equipment.arm.visible=false;equipment.clock+=dt;
    equipment.spool=Math.min(1,equipment.spool+dt*1.8);spin(equipment.rotorAngle+dt*(21+speed*.18)*equipment.spool);
    equipment.audio.rotorLevel(equipment.spool*(mode==="boarded"?.44:.72+speed*.009));
    equipment.deck.update(pose.y-ground,speed);
    equipment.seat.set(.38,1.93,-1.68).applyAxisAngle(equipment.up,pose.yaw);
    equipment.camera.position.copy(equipment.heli.group.position).add(equipment.seat);
    equipment.camera.rotation.set(pose.pitch,pose.yaw,0,"YXZ");equipment.camera.updateMatrixWorld();
    equipment.bursts.wash(pose.x,ground,pose.z,equipment.clock,equipment.spool*(1-equipment.smooth(.8,4.8,pose.y-ground))*.62);
    equipment.lastPosition.copy(equipment.camera.position);
  }
  return {spin, parkHeli, land, flightPose};
};
