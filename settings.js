(() => {
  "use strict";
  const island = window.DinoIsland = window.DinoIsland || {};
  island.settings = Object.freeze({
    eye: 1.35, walkSpeed: 6.5, strollSpeed: 3.85, runMultiplier: 1.55, playerRadius: 0.4, fov: 63,
    deadZone: 0.105, yawSpeed: 1.73, pitchSpeed: 0.94, maxPitch: 0.99,
    reach: 27, assistAngle: 0.075, relayReach: 10, biteRange: 3.15, warningSeconds: 1.05, strikeSeconds: .48,
    arrivalSeconds: 18, recoverySeconds: 6, health: 3, streakGoal: 5,
    predatorPoints: 100, herbivorePoints: 50, fullHealthBonus: 50, relayPoints: 10,
    populationLimit: 10, replenishSeconds: 12, pickupCount: 3,
    quality: {low: 0.68, standard: 1, high: 1.5}
  });
  island.random = seed => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), seed | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
})();
