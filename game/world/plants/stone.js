window.DinoIsland.createStone = function (world) {
  "use strict";
  function stone(x, z, size, low = false, collide = true) {
    const y = world.ground(x, z), hh = size * world.range(.51, low ? .67 : .94);
    world.part(world.solidGeo.rock, world.mineral, world.choose(["#939387", "#909781", "#939880", "#858d7f", "#a4a38a"]),
      x, y + hh * .12, z, size * world.range(.87, 1.13), hh, size * world.range(.77, 1.12), world.range(-.3, .3), world.range(0, world.TAU), world.range(-.3, .3));
    if (collide && size >= .67) {
      world.circle(x, z, size * .75, y - .3, y + hh * .93, true, true);
      if (size > 1.6) world.shadeSpots.push([x + size * .3, z - size * .17, size, size * .74, .77]);
    }
  }
  return {stone};
};
