window.DinoIsland.createGauntletMotion = function (equipment) {
  "use strict";
  function update(dt, time, status = {}) {
    if (equipment.suspended) return;
    dt = equipment.clamp(Number.isFinite(dt) ? dt : 0, 0, 0.14);
    equipment.clock += dt;
    equipment.bursts.advance(dt);
    if (equipment.flying) return;
    if (equipment.spool > 0) {
      equipment.spool = Math.max(0, equipment.spool - dt * 0.29);
      equipment.spin(equipment.rotorAngle + dt * 24.4 * equipment.spool);
      equipment.audio.rotorLevel(equipment.spool * 0.62);
    }
    equipment.heli.group.visible=equipment.heli.group.position.distanceToSquared(equipment.camera.position)<145*145;
    const looking = status.phase === "exploring" || status.phase === "explore";
    const moving = !!status.walking && looking;
    equipment.walkBlend += ((moving ? 1 : 0) - equipment.walkBlend) * Math.min(1, dt * 7);
    equipment.gait += dt * (moving ? 9.6 : 2.2);
    equipment.charge = Math.max(0, equipment.charge - dt * 2.75);
    equipment.flinch = Math.max(0, equipment.flinch - dt * 2.4);
    if (equipment.arm.visible) {
      const aimed = status.aimed ? 1 : 0;
      equipment.arm.position.set(equipment.armRest.x + Math.sin(equipment.gait) * 0.007 * equipment.walkBlend - aimed * 0.004,
        equipment.armRest.y + Math.cos(equipment.gait * 2) * 0.006 * equipment.walkBlend + 0.0023 * Math.sin(equipment.clock * 1.7) - equipment.flinch * 0.026,
        equipment.armRest.z + equipment.charge * 0.016);
      equipment.arm.rotation.set(equipment.wristRest.x + equipment.walkBlend * 0.018 * Math.cos(equipment.gait) - equipment.charge * 0.028 - equipment.flinch * 0.064,
        equipment.wristRest.y + 0.012 * equipment.walkBlend * Math.sin(equipment.gait), equipment.wristRest.z - equipment.flinch * 0.055);
    }
    if (moving) {
      equipment.stepClock += dt;
      if (equipment.stepClock > 0.46 && equipment.camera.position.distanceToSquared(equipment.lastPosition) > 0.00002) {
        equipment.stepClock = 0;
        equipment.audio.sound("step", Math.sin(equipment.gait) * 0.20);
      }
    } else equipment.stepClock = 0.24;
    if (looking) {
      equipment.birdClock += dt;
      if (equipment.birdClock > 8.5 + (equipment.birdCount % 3) * 3.2) {
        equipment.birdClock = 0; equipment.birdCount++;
        equipment.audio.sound("bird", Math.sin(equipment.birdCount * 2.67) * 0.76);
      }
    }
    equipment.lastPosition.copy(equipment.camera.position);
  }
  return {update};
};
