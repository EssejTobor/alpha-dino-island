window.DinoIsland.createPalm = function (world) {
  "use strict";
  function palm(x, z, h, lean = 1) {
    const y = world.ground(x, z), a = world.range(0, world.TAU), bend = h * world.range(.038, .13) * lean;
    const dx = Math.sin(a) * bend, dz = Math.cos(a) * bend, rad = h * world.range(.027, .042);
    const pts = [[x, y - .18, z], [x + dx * .25, y + h * .36, z + dz * .25],
      [x + dx * .72, y + h * .72, z + dz * .72], [x + dx, y + h, z + dz]];
    for (let i = 0; i < 3; i++) world.rod(pts[i], pts[i + 1], rad * (1 - i * .12), i === 2 ? "#78805c" : "#867e61", world.solidGeo.trunk, world.bark);
    // The palm beside the pad has a trimmed crown to clear the tail during takeoff.
    const [tx, ty, tz] = pts[3], base = world.range(0, world.TAU), span = h * world.range(.40, .51) * (x===11 && z===38 ? .58 : 1);
    for (let i = 0; i < 9; i++) {
      const angle = base + i * (world.TAU / 9) + world.range(-.17, .17), len = span * world.range(.79, 1.09);
      world.part(world.palmFrond, world.leaf, world.choose(world.palmColors), tx, ty - .13, tz, len, len, len,
        i % 3 === 0 ? world.range(-.42, -.18) : world.range(-.14, .30), angle, world.range(-.25, .25));
    }
    world.part(world.solidGeo.rock, world.bark, "#74724f", tx, ty - .29, tz, rad * 1.77, rad * 2.58, rad * 1.73, 0, a);
    world.circle(x, z, rad * .93, y, y + h * .82);
    world.shadeSpots.push([x + h * .27, z - h * .15, span * .91, span * .66, .65]);
  }
  return {palm};
};
