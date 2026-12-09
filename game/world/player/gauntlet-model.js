(() => {
  "use strict";
  const metalwork = window.DinoIsland.metalwork;
  function makeGauntlet(T, camera, finishes) {
    const group = new T.Group();
    group.name = "Field induction gauntlet";
    camera.add(group);
    const g = metalwork(T, group, finishes);
    const glove = 0x303d3e, rubber = 0x192728, metal = 0x83928c, rim = 0xb5bba5;
    const shell = 0x536658, orange = 0xc17a36, cyan = 0x63e4df;
    const cuff = (z, far, r, other, color, sides = 28, finish) => g.rod([0, 0, z], [0, 0, far], r, other, color, sides, finish);
    cuff(0.74, 0.18, 0.153, 0.114, 0x424e42, 28);
    for (let n = 0; n < 7; n++) {
      const z = 0.31 + n * 0.053;
      g.torus([0, 0, z], 0.121 + n * 0.003, 0.007, n % 3 ? 0x3d483d : 0x58604e, [0.018, -0.04, 0]);
    }
    cuff(0.34, 0.25, 0.143, 0.14, rubber);
    cuff(0.31, 0.23, 0.147, 0.144, metal, 28, "alloy");
    cuff(0.29, 0.265, 0.149, 0.149, orange);
    cuff(0.246, 0.032, 0.143, 0.115, shell);
    cuff(0.24, 0.229, 0.145, 0.145, rim, 28, "alloy");
    cuff(0.215, 0.205, 0.141, 0.14, 0x33433e);
    cuff(0.11, 0.075, 0.135, 0.13, rubber);
    cuff(0.094, 0.082, 0.137, 0.134, cyan, 32, "light");
    cuff(0.057, 0.025, 0.124, 0.124, metal, 28, "alloy");
    // Stamped cooling slots and alternating light/dark stitching catch the raking light.
    for (let i = 0; i < 9; i++) {
      const angle = 1.7 + i * 0.25;
      const x = Math.cos(angle), y = Math.sin(angle);
      g.rod([x * 0.132, y * 0.132, 0.121], [x * 0.14, y * 0.14, 0.18], 0.0067, 0.0067, rubber, 7);
      g.rod([x * 0.135, y * 0.135, 0.138], [x * 0.139, y * 0.139, 0.167], 0.0026, 0.0026, metal, 7);
    }
    g.oval([0, -0.012, -0.095], [0.100, 0.061, 0.154], glove);
    // Relaxed spread fingers leave the emitter distinct from a barrel.
    for (let i = 0; i < 4; i++) {
      const x = -0.070 + 0.047 * i, spread = x * 0.19;
      const extended = [0.109, 0.12, 0.11, 0.082][i];
      const joint = [x + spread, -0.025 - i * 0.003, -0.20 - extended * 0.52];
      const tip = [x + spread * 1.7, -0.048 - i * 0.004, -0.20 - extended];
      g.rod([x, 0.004, -0.16], joint, 0.024, 0.021, glove);
      g.rod(joint, tip, 0.021, 0.015, rubber);
      g.oval(joint, [0.022, 0.020, 0.032], glove);
      g.oval(tip, [0.016, 0.016, 0.019], glove);
      g.oval([x, 0.023, -0.171], [0.025, 0.023, 0.040], shell);
      g.oval([x + spread * 0.56, 0.010, -0.209], [0.018, 0.014, 0.023], metal);
    }
    g.rod([-0.076, -0.017, -0.074], [-0.122, -0.04, -0.122], 0.036, 0.027, glove);
    g.rod([-0.122, -0.04, -0.122], [-0.133, -0.057, -0.174], 0.027, 0.022, glove);
    g.oval([-0.132, -0.055, -0.172], [0.023, 0.024, 0.033], glove);
    g.oval([-0.105, -0.006, -0.101], [0.027, 0.026, 0.049], shell, [0, 0.6, 0]);
    g.oval([0, 0.046, -0.083], [0.085, 0.043, 0.114], rubber);
    g.oval([0, 0.057, -0.084], [0.083, 0.041, 0.112], rim);
    g.oval([0, 0.068, -0.087], [0.079, 0.039, 0.107], shell);
    // The wrist-mounted resonator has an exposed ceramic winding and three porcelain clamps.
    const faceAngle = -1.20;
    const ring = (radius, tube, y, z, color, finish) =>
      g.torus([0, y, z], radius, tube, color, [faceAngle, 0, 0], finish);
    g.oval([0, 0.095, -0.088], [0.060, 0.015, 0.060], rubber, [0.34, 0, 0]);
    ring(0.058, 0.009, 0.099, -0.087, metal);
    ring(0.048, 0.0055, 0.104, -0.084, cyan, "light");
    ring(0.038, 0.0030, 0.107, -0.083, 0x5ab7b3, "light");
    g.oval([0, 0.108, -0.084], [0.026, 0.009, 0.026], 0xa8fcdf, [0.33, 0, 0], "light");
    for (const side of [-1, 1]) {
      g.rod([side * 0.052, 0.102, 0.216], [side * 0.050, 0.075, -0.054], 0.012, 0.010, rubber);
      g.rod([side * 0.052, 0.111, 0.209], [side * 0.053, 0.083, 0.036], 0.005, 0.005, rim);
      g.rod([side * 0.074, 0.069, -0.102], [side * 0.061, 0.059, -0.155], 0.011, 0.008, orange);
      for (let i = 0; i < 3; i++) g.oval([side * 0.069, 0.101, 0.134 + 0.035 * i], [0.0055, 0.0045, 0.0055], rim);
    }
    g.box([0, 0.125, 0.147], [0.086, 0.027, 0.117], rubber, [-0.10, 0, 0]);
    g.box([0, 0.141, 0.148], [0.073, 0.012, 0.097], metal, [-0.10, 0, 0]);
    g.box([0, 0.148, 0.149], [0.062, 0.006, 0.077], 0x253b3b, [-0.10, 0, 0]);
    for (let i = 0; i < 4; i++) {
      g.box([-0.01 + i * 0.006, 0.15 + i * 0.0013, 0.121 + i * 0.015], [0.019 + i * 0.008, 0.004, 0.005], cyan, [0, 0, 0], "light");
    }
    g.finish(false);
    group.scale.set(0.78, 0.78, 0.83);
    group.position.set(0.438, -0.389, -0.60);
    group.rotation.set(0.20, 0.29, -0.19);
    group.visible = false;
    return group;
  }
  window.DinoIsland.makeGauntlet = makeGauntlet;
})();
