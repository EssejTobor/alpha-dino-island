window.DinoIsland.createBoardwalk = function (world) {
  "use strict";
  function makeDeckWood() {
    const deckWood = new world.T.MeshLambertMaterial({
      map: world.texture(256, 96, (ctx, w, h) => {
        const rng = world.random(86126);
        ctx.fillStyle = "#cabda1"; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 520; i++) {
          const x = rng() * w, y = rng() * h, len = 3 + rng() ** 2 * 129;
          ctx.strokeStyle = i % 4 ? "rgba(81,73,54,.23)" : "rgba(244,232,190,.57)";
          ctx.lineWidth = .6 + rng() * 1.1;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len * .5, y + rng() * 2.5, x + len, y + rng()); ctx.stroke();
        }
        for (const x of [15, w - 14]) for (const y of [16, h - 16]) {
          ctx.fillStyle = "#493f38"; ctx.beginPath(); ctx.arc(x, y, 2.3, 0, world.TAU); ctx.fill();
          ctx.fillStyle = "#b9b29a"; ctx.fillRect(x - 1, y - 1, 2, 1);
        }
      }, true)
    });
    deckWood.userData.parkCast = true;
    return {deckWood};
  }

  function boardwalk(d, index) {
    const yaw = Math.atan2(d.dx, d.dz), cx = (d.ax + d.bx) / 2, cz = (d.az + d.bz) / 2;
    const s = world.localSite(cx, cz, yaw, d.y), half = d.width / 2, boards = Math.ceil(d.len / .34);
    for (let i = 0; i < boards; i++) {
      const c = -.5 * d.len + (i + .5) * d.len / boards;
      s.box(0, -.063, c, d.width + .06, .126, d.len / boards - .013,
        ["#b6a57d", "#b09e78", "#b9ae8d", "#a8a083", "#bcac8a"][(i + index) % 5], 0, world.deckWood);
    }
    for (const side of [-1, 1]) {
      const a = side * (half - .15);
      s.box(a, -.32, 0, .22, .40, d.len, "#5c5b49");
      const bays = Math.ceil(d.len / 3.2);
      for (let j = 0; j <= bays; j++) {
        const c = -d.len * .5 + j * d.len / bays, p = s.at(a, 0, c);
        const bottom = Math.min(world.soilHeight(p[0], p[2]) - .22, d.y - .50);
        world.rod([p[0], bottom, p[2]], [p[0], d.y + 1.01, p[2]], .105, world.darkWood, world.solidGeo.cylinder, world.bark);
        s.box(a, .89, c, .25, .13, .25, j % 3 ? "#939879" : world.amber);
        if (j < bays && !(index===1 && side===1 && j>=bays-2)) s.rod([a, .70, c], [a, .70, c + d.len / bays], .043, "#777e67");
      }
      const opening=index===1 && side===1?2*d.len/bays:0;
      s.box(a, .97, -opening/2, .145, .105, d.len-opening+.17, "#c3b18a", 0, world.deckWood);
      s.block(a, -opening/2, .16, d.len-opening, -.15, 1.04);
      if(opening) {
        const z=d.len/2-1.8;
        for(const dz of [-.33,.33])s.rod([a+.24,-2.25,z+dz],[a+.24,.40,z+dz],.045,"#bbbdad");
        for(let i=0;i<8;i++)s.rod([a+.24,-.06-i*.30,z-.33],[a+.24,-.06-i*.30,z+.33],.034,"#b6a77b");
        for(const c of [z-1.4,z+1.3])s.box(a+.25,-.65,c,.27,1.02,.27,"#465654");
      }
    }
    // The graduated flood staff is read from the walkway; the lowest marks sit in the channel.
    const side = -half - .33, station = s.at(side, 0, 0), base = world.soilHeight(station[0], station[2]);
    s.box(side, (base - d.y + 1.52) * .5, 0, .21, 1.52 + d.y - base, .16, "#e4d7ad");
    for (let i = 0; i < 13; i++) s.box(side - .005, 1.39 - i * .23, .09, i % 2 ? .105 : .18, .052, .04, world.rust);
  }
  return {makeDeckWood, boardwalk};
};
