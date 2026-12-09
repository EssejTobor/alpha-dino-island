window.DinoIsland.createArrivalFlight = function (equipment) {
  "use strict";
  function path(seconds, out) {
    const t = equipment.clamp(seconds, 0, 18);
    let i = 0;
    while (i < equipment.stops.length - 2 && t > equipment.stops[i + 1][0]) i++;
    const p = equipment.stops[i], q = equipment.stops[i + 1];
    const a = equipment.stops[Math.max(i - 1, 0)], b = equipment.stops[Math.min(i + 2, equipment.stops.length - 1)];
    const d = q[0] - p[0], f = (t - p[0]) / d, f2 = f * f, f3 = f2 * f;
    const value = key => {
      const before = (q[key] - a[key]) / (q[0] - a[0]) * d;
      const after = (b[key] - p[key]) / (b[0] - p[0]) * d;
      return (2 * f3 - 3 * f2 + 1) * p[key] + (f3 - 2 * f2 + f) * before +
        (-2 * f3 + 3 * f2) * q[key] + (f3 - f2) * after;
    };
    return out.set(value(1), equipment.pad.y + Math.max(0.035, value(2)), value(3));
  }

  function arrival(seconds) {
    const t = equipment.clamp(seconds, 0, 18);
    equipment.flying = true;
    equipment.deck.group.visible=false;equipment.heli.group.visible=true;
    equipment.arm.visible = false;
    path(t, equipment.at); path(Math.min(16.15, t + 0.10), equipment.ahead);
    const yaw = t < 15.65 ? Math.atan2(equipment.at.x - equipment.ahead.x, equipment.at.z - equipment.ahead.z) * (1 - equipment.smooth(12.3, 15.65, t)) : 0;
    const airborne = 1 - equipment.smooth(13.6, 16.25, t);
    equipment.heli.group.position.copy(equipment.at);
    equipment.heli.group.rotation.set(0.032 * airborne, yaw, -0.043 * Math.sin(t * 0.32) * airborne, "YXZ");
    equipment.spin(t * 26.2 + Math.max(0, t - 15.8) * -1.8);
    equipment.audio.rotorLevel(0.92 - equipment.smooth(15, 18, t) * 0.22);
    equipment.bursts.wash(equipment.at.x, equipment.pad.y, equipment.at.z, t, equipment.smooth(12.8, 14.75, t) * (1 - equipment.smooth(16.2, 18.4, t)));

    const board = equipment.smooth(2.65, 9.4, t);
    equipment.seat.set(equipment.mix(-4.9, -1.43, board), equipment.mix(3.70, 2.07, board), equipment.mix(9.3, 0.65, board));
    equipment.seat.applyAxisAngle(equipment.up, yaw).add(equipment.at);
    const stepOff = equipment.smooth(15.8, 18, t);
    equipment.camera.position.copy(equipment.seat).lerp(equipment.exit, stepOff);
    // Keep the shore, gate and distant valley in view as the aircraft banks and settles.
    const sight = equipment.smooth(1, 13, t);
    equipment.aim.set(equipment.mix(-23, 0, sight), equipment.pad.y + equipment.mix(2.8, 2.1, sight), equipment.mix(-14, -43, sight));
    equipment.aim.sub(equipment.camera.position).normalize().lerp(equipment.ahead.set(0, 0, -1), stepOff).normalize().add(equipment.camera.position);
    equipment.camera.up.set(0, 1, 0);
    equipment.camera.lookAt(equipment.aim);
    equipment.lastPosition.copy(equipment.camera.position);
  }
  return {arrival};
};
