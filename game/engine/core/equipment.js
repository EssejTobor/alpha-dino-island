/* The expedition's aircraft, charm gauntlet, and original synthesized sounds. */
(() => {
  "use strict";

  const island = window.DinoIsland ||= {};
  const TAU = Math.PI * 2;
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, value) => {
    const t = clamp((value - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const {makeAircraft, makeFlightDeck, makeGauntlet, makeBursts, makeAudio} = island;
  island.makeEquipment = function makeEquipment(T, scene, camera, park) {
    const equipment = {TAU, clamp, mix, smooth, camera, park};
    Object.assign(equipment,
      window.DinoIsland.createArrivalFlight(equipment),
      window.DinoIsland.createAircraftPose(equipment),
      window.DinoIsland.createGauntletMotion(equipment),
      window.DinoIsland.createSpatialSound(equipment)
    );

    if (!camera.parent) scene.add(camera);
    const finishes = {
      paint: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, metalness: 0.18, side: T.DoubleSide, emissive: 0x0a100f }),
      alloy: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.36, side: T.DoubleSide, emissive: 0x0b100e }),
      light: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: T.DoubleSide }),
      glass: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.20, metalness: 0.16, transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide })
    };
    equipment.deck = makeFlightDeck(T,camera);
    equipment.heli = makeAircraft(T,scene);
    equipment.arm = makeGauntlet(T, camera, finishes);
    park.setAircraftShell?.(equipment.heli.group);
    equipment.armRest = equipment.arm.position.clone();
    equipment.wristRest = equipment.arm.rotation.clone();
    equipment.bursts = makeBursts(T, scene, equipment.arm);
    equipment.audio = makeAudio();
    equipment.pad = new T.Vector3(6, park.ground(6, 50), 50);
    equipment.exit = new T.Vector3(0, park.ground(0, 48) + 1.35, 48);
    equipment.stops = [
      [0, -43, 26.7, 162], [3.6, -32, 25.4, 128], [7.7, -16.5, 18.7, 94],
      [11.3, 0.8, 10.2, 69], [13.4, 5.0, 5.2, 56.3], [15.1, 6, 1.3, 50.7],
      [16.25, 6, 0.035, 50], [18, 6, 0.035, 50]
    ];
    equipment.at = new T.Vector3();
    equipment.ahead = new T.Vector3();
    equipment.aim = new T.Vector3();
    equipment.seat = new T.Vector3();
    equipment.lastPosition = new T.Vector3();
    equipment.cameraRight = new T.Vector3();
    equipment.audioDir = new T.Vector3();
    equipment.up = new T.Vector3(0, 1, 0);
    equipment.rotorAngle = 0;
    equipment.spool = 0;
    equipment.clock = 0;
    equipment.gait = 0;
    equipment.walkBlend = 0;
    equipment.charge = 0;
    equipment.flinch = 0;
    equipment.flying = false;
    equipment.suspended = false;
    equipment.birdClock = 0;
    equipment.birdCount = 0;
    equipment.stepClock = 0;
    function reset() {
      equipment.flying = false; equipment.spool = equipment.charge = equipment.flinch = equipment.stepClock = equipment.birdClock = equipment.birdCount = 0;
      equipment.clock = equipment.gait = equipment.walkBlend = 0; equipment.arm.visible = false;
      equipment.bursts.clear(); equipment.bursts.wash(0, 0, 0, 0, 0);
      equipment.parkHeli(); equipment.spin(0.38); equipment.audio.rotorLevel(0);
      equipment.lastPosition.copy(camera.position);
    }
    reset();
    return {
      arrival: equipment.arrival, land: equipment.land, update: equipment.update, sound: equipment.sound, reset, flightPose: equipment.flightPose,
      showArm(visible) { equipment.arm.visible = !!visible; },
      pulse(target, kind, emitter) { equipment.charge = 1; equipment.bursts.pulse(target, kind, emitter); },
      unlockAudio: equipment.audio.unlock, setMuted: equipment.audio.setMuted,
      suspend(value) { equipment.suspended = !!value; equipment.audio.suspend(value); }
    };
  };
})();
