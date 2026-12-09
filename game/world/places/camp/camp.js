window.DinoIsland.createCamp = function (world) {
  "use strict";
  function gateway() {
    const z = 29.6, floor = world.ground(0, z), top = floor + 6.45;
    for (const x of [-8.15, 8.15]) {
      const y = world.ground(x, z);
      world.box(x, y + .75, z, 2.5, 1.7, 2.9, world.concrete, 0, 0, 0, world.rough);
      world.box(x, (y + top) / 2, z, 1.40, top - y + .42, 1.73, "#8a856d", 0, 0, 0, world.rough);
      for (const dz of [-.95, .95]) {
        world.box(x, (y + top) / 2 + .15, z + dz, .83, top - y, .15, world.iron);
        for (let i = 0; i < 3; i++) world.box(x, y + 1.0 + i * .49, z + dz * 1.09, .82, .19, .04, world.amber, 0, 0, -.34);
      }
      world.box(x, top + .28, z, 2.16, .48, 2.36, world.iron);
      world.box(x, top + .64, z, .88, .25, .88, world.ironLight);
      world.part(world.solidGeo.cylinder, world.lamp, "#ef995e", x, top + .87, z, .23, .30, .23);
      world.block(x, z, 2.5, 2.9, y - .1, top + .55);
    }
    for (const zz of [z - .76, z + .76]) {
      world.box(0, top + .25, zz, 18.1, .18, .17, world.iron);
      world.box(0, top - .89, zz, 18.1, .14, .17, world.iron);
      for (let x = -8.4, i = 0; x < 8.3; x += 1.5, i++) {
        world.rod([x, top + (i % 2 ? .21 : -.85), zz], [x + 1.52, top + (i % 2 ? -.85 : .21), zz], .062, world.ironLight);
      }
    }
    world.box(0, top - .30, z + .85, 10.8, 1.70, .38, world.iron);
    world.placard(0, top - .28, z + 1.07, 10.58, 1.51, 0, "ALPHA DINO ISLAND", "COASTAL RESERVE   /   FIELD STATION 01", {logo: true});
    world.placard(0, top - .28, z - .84, 7.5, 1.3, Math.PI, "ARRIVAL CAMP", "HELIPAD   /   SUPPLY RELAY", {logo: true});
    world.fence(-26, 32, -9.4, 29.8, 4, [2]); world.fence(9.4, 29.8, 25, 27, 4, [1]);
  }

  function rover() {
    const x = -20, z = 35, az = .56, s = world.localSite(x, z, az);
    s.block(0, 0, 1.86, 3.98, 0, 2.06);
    s.box(0, .73, 0, 1.84, .46, 3.9, "#a7935e");
    s.box(0, .48, .02, 1.85, .18, 4.2, world.iron); s.box(0, 1.0, 1.20, 1.78, .24, 1.24, "#ae995e");
    s.box(0, 1.43, -.18, 1.55, .84, 1.56, "#567b78");
    for (const a of [-.81, .81]) for (const c of [-.98, .60]) s.box(a, 1.47, c, .09, .96, .095, world.iron);
    s.box(0, 1.99, -.24, 1.90, .15, 2.01, "#d2c49b");
    for (const a of [-.6, .6]) s.box(a, 2.13, -.24, .09, .1, 1.90, world.darkWood);
    s.box(0, .84, 2.0, 1.18, .29, .1, world.iron);
    for (let i = 0; i < 7; i++) s.box(-.45 + i * .15, .86, 2.06, .055, .20, .03, "#9c9b84");
    for (const a of [-.70, .70]) {
      s.box(a, .95, 2.0, .27, .18, .10, "#e5d6a0");
      s.box(a, .84, -1.99, .23, .14, .10, world.rust);
    }
    for (const a of [-1, 1]) for (const c of [-1.30, 1.32]) {
      const p = s.at(a * .89, .48, c);
      world.part(world.solidGeo.cylinder, world.surface, "#323a32", ...p, .46, .29, .46, 0, az, Math.PI / 2);
      const h = s.at(a * 1.05, .48, c);
      world.part(world.solidGeo.cylinder, world.rough, "#858472", ...h, .23, .04, .23, 0, az, Math.PI / 2);
    }
    s.sign(0, .87, -2.02, .85, .25, "R–07", "", {bg: "#b0a271", ink: "#263a32"});
    world.shadeSpots.push([x + .55, z - .4, 2.1, 1.4, .65]);
  }

  function buildCamp() {
    world.layer=world.home;
    world.helipad(); world.captureHome=true; gateway(); world.lodge(); rover();
    world.relays.forEach((r,i)=>world.relay(r,[.82,.32,-.64][i]));
    world.decks.forEach(world.boardwalk);
    world.trailSign(-5.6,24,.18,"RIVER TRAIL","BOARDWALK  ↑     /     ←  MEADOW LOOP");
    world.trailSign(16,55,-1.15,"OCEAN BERTH","RESEARCH DOCK  →");
    world.trailSign(-5,-5,.08,"FERN RIVER","CROSS TO THE CANOPY TRAIL  ↑");
    for(const [x,z,h] of [[-10,38,7.8],[11,38,9.7],[-15,24,9.2],[18,22,8.4],[-15,57,8.8],[25,59,7.3]]) world.palm(x,z,h);
    world.captureHome=false;world.finishBatches();
    world.layer=world.staticLayer;
  }
  return {buildCamp};
};
