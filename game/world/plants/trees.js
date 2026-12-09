window.DinoIsland.createTrees = function (world) {
  "use strict";
  function makeTreeCrowns() {
    const crownMap = world.texture(256, 256, (ctx, w, h) => {
      const rng = world.random(903);
      // Branches split into sprays. The alpha-cut silhouette keeps glimpses of sky through the crowns.
      function spray(x, y, angle, length, depth) {
        const nx = x + Math.cos(angle) * length, ny = y + Math.sin(angle) * length;
        ctx.strokeStyle = depth > 2 ? "#74775e" : "#9b9f80";
        ctx.lineWidth = depth * 1.05; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
        if (depth > 0) {
          spray(nx, ny, angle - .29 - rng() * .56, length * (.58 + rng() * .16), depth - 1);
          spray(nx, ny, angle + .25 + rng() * .61, length * (.59 + rng() * .17), depth - 1);
        }
        if (depth <= 2) for (let i = 0; i < 9; i++) {
          const px = nx + (rng() - .5) * 24, py = ny + (rng() - .5) * 20;
          const v = Math.round(129 + rng() * 95);
          ctx.fillStyle = "rgb(" + v + "," + Math.min(255, v + 12) + "," + (v - 17) + ")";
          ctx.beginPath(); ctx.ellipse(px, py, 2.0 + rng() * 3.2, 1.8 + rng() * 1.9, rng() * Math.PI, 0, world.TAU); ctx.fill();
        }
      }
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) spray(127 + i % 2 * 4, 218, -Math.PI / 2 + (i - 3) * .29, 50 + rng() * 21, 4);
      const edge = ctx.createRadialGradient(128, 132, 94, 128, 128, 127);
      edge.addColorStop(0, "white"); edge.addColorStop(.72, "rgba(255,255,255,.86)"); edge.addColorStop(1, "transparent");
      ctx.globalCompositeOperation = "destination-in"; ctx.fillStyle = edge; ctx.fillRect(0, 0, w, h);
    });
    const crownMat = new world.T.MeshLambertMaterial({map: crownMap, alphaTest: .42, side: world.T.DoubleSide});
    const crownSkin = world.texture(256, 192, (ctx, w, h) => {
      const rng = world.random(228);
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 1700; i++) {
        const x = rng() * w, y = rng() * h, grain = world.tileNoise(x / w, y / h, 12, 51);
        const light = Math.round(68 + rng() * 50 + grain * 100);
        ctx.fillStyle = "rgb(" + (light - 6) + "," + (light + 12) + "," + (light - 3) + ")";
        const r = 2.4 + rng() * 4.8, a = rng() * Math.PI;
        for (const ox of x < 8 ? [0, w] : x > w - 8 ? [0, -w] : [0]) {
          ctx.beginPath(); ctx.ellipse(x + ox, y, r, r * .59, a, 0, world.TAU); ctx.fill();
        }
      }
    }, true);
    crownSkin.repeat.set(2, 1);
    const crownSurface = new world.T.MeshLambertMaterial({map: crownSkin, alphaTest: .52, side: world.T.DoubleSide});
    const canopy = new world.T.SphereGeometry(1, 12, 8);
    const canopyVerts = canopy.attributes.position;
    for (let i = 0; i < canopyVerts.count; i++) {
      const x = canopyVerts.getX(i), y = canopyVerts.getY(i), z = canopyVerts.getZ(i);
      const f = .76 + .35 * world.noise(x * 3.45 + y * 2 + 18, z * 3.1 - y * 2);
      canopyVerts.setXYZ(i, x * f, y * f + .135 * Math.sin(x * 5.4 + z * 2.0), z * f);
    }
    canopy.computeVertexNormals();
    const palmColors = ["#729650", "#849950", "#628749", "#4c8052", "#929f56", "#62804e"];
    const fernColors = ["#5d8e53", "#8a9f4e", "#70915a", "#4c7962", "#829f5c", "#597d4f"];
    const bushColors = ["#6e8a53", "#628653", "#818f57", "#56734f", "#92a160", "#5e8150"];
    return {crownMat, crownSurface, canopy, palmColors, fernColors, bushColors};
  }

  function broadTree(x, z, h) {
    const y = world.ground(x, z), az = world.range(0, world.TAU), radius = h * world.range(.03, .046);
    const tx = x + world.range(-.44, .44), tz = z + world.range(-.41, .41), top = y + h * .66;
    world.rod([x, y - .2, z], [tx, top + h * .12, tz], radius, "#807961", world.solidGeo.trunk, world.bark);
    for (let i = 0; i < 4; i++) {
      const a = az + i * world.TAU / 4, ux = Math.sin(a), uz = Math.cos(a), r = h * world.range(.15, .24);
      const by = top + h * world.range(-.09, .13), bx = tx + r * ux, bz = tz + r * uz;
      world.rod([tx, y + h * .48, tz], [bx, by, bz], radius * .54, "#76745c", world.solidGeo.trunk, world.bark);
      const scale = h * world.range(.22, .34), tint = world.choose(world.bushColors);
      world.part(world.canopy, world.crownSurface, tint, bx, by + scale * .32, bz, scale * .97, scale * .56, scale * .91, 0, a);
      for (let j = 0; j < 3; j++) {
        const yaw = a + j * world.TAU / 3;
        world.part(world.solidGeo.plane, world.crownMat, tint, bx + Math.sin(yaw) * scale * .25, by + scale * .34,
          bz + Math.cos(yaw) * scale * .25, scale * 2.75, scale * 2.05, 1, world.range(-.52, .56), yaw, world.range(-.30, .30));
      }
      world.rod([x + ux * radius * 2.9, y + .04, z + uz * radius * 2.9], [x, y + radius * 3.8, z],
        radius * .43, "#807a61", world.solidGeo.trunk, world.bark);
    }
    world.circle(x, z, radius * 1.06, y, top);
    world.shadeSpots.push([x + h * .32, z - h * .18, h * .48, h * .33, .58]);
  }

  function makeCanopyParts() {
    const figGrain = world.texture(192, 256, (ctx,w,h) => {
      const rng = world.random(9874); ctx.fillStyle = "#b9b7a0"; ctx.fillRect(0,0,w,h);
      for (let i = 0; i < 330; i++) {
        const x = rng() * w, y = rng() * h, length = 6 + rng() ** 2 * 144, width = .55 + rng() ** 2 * 3.8;
        const hook = (rng() - .5) * 8, phase = rng() * world.TAU;
        for (const ty of [y,y - h]) {
          ctx.beginPath(); ctx.moveTo(x,ty);
          ctx.bezierCurveTo(x + hook + Math.sin(phase) * 3,ty + length * .23,x - hook,ty + length * .65,x + hook * .45,ty + length);
          ctx.strokeStyle = i % 4 ? "rgba(54,63,47,.34)" : "rgba(233,223,187,.66)"; ctx.lineWidth = width; ctx.stroke();
        }
      }
      for (let i = 0; i < 1450; i++) {
        const x = rng() * w, y = rng() * h, r = .32 + rng() ** 2 * 2.65;
        ctx.fillStyle = i % 3 ? "rgba(180,186,142,.29)" : "rgba(79,87,61,.32)";
        ctx.beginPath(); ctx.ellipse(x,y,r,r * (.4 + rng()),rng() * world.TAU,0,world.TAU); ctx.fill();
      }
    },true);
    const figBark = new world.T.MeshLambertMaterial({map:figGrain}); figBark.userData.parkCast = true;
    const figTrunk = (() => {
      const p = [], tex = [], ix = [], rings = [[-.12,1.93],[.06,1.36],[.20,.80],[.42,.67],[.68,.54],[.84,.41],[1,.30]], sides = 18;
      for (let j = 0; j < rings.length; j++) for (let i = 0; i <= sides; i++) {
        const [y, r] = rings[j], a = (i % sides) * world.TAU / sides;
        const buttress = (1 + Math.cos(a * 6 + .32)) ** 2 * Math.max(0, .39 - y) * 1.55;
        const radius = r + buttress + .085 * Math.sin(3 * a + y * 2);
        p.push(Math.cos(a) * radius + .43 * y * y, y, Math.sin(a) * radius - .26 * y);
        tex.push(i / sides * 2, y * 2.5);
        if (j < rings.length - 1 && i < sides) {
          const k = j * (sides + 1) + i, next = k + sides + 1;
          ix.push(k, next, k + 1, k + 1, next, next + 1);
        }
      }
      const g = new world.T.BufferGeometry(); g.setIndex(ix);
      g.setAttribute("position", new world.T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new world.T.Float32BufferAttribute(tex, 2));
      g.computeVertexNormals(); return g;
    })();
    const creeper = world.leavesGeometry((v, tri) => {
      let pair;
      for (let i = 0; i <= 13; i++) {
        const t = i / 13, x = .072 * Math.sin(t * 8.2) + .027 * Math.sin(t * 17), z = .047 * Math.sin(t * 7.1 + .45);
        const left = v(x - .005, -t, z, .70), right = v(x + .005, -t, z + .002, .75);
        if (pair) {tri(pair[0], left, right); tri(pair[0], right, pair[1]);}
        pair = [left, right];
        if (i === 0 || i > 10) continue;
        const side = i % 2 ? 1 : -1, tip = v(x + side * .060, -t - .061, z + .022, .93, .5, 1);
        const margin = v(x + side * .039, -t - .004, z + .018, .87, .15, .5);
        const back = v(x + side * .024, -t - .049, z - .009, .76, .88, .5);
        tri(left, margin, tip); tri(left, tip, back);
      }
    });
    const forestColors = ["#557652", "#779252", "#66894e", "#7a984f", "#5d7f4d", "#8a9e53"];
    return {figBark, figTrunk, creeper, forestColors};
  }

  function canopyTree(x, z, height) {
    const y = world.soilHeight(x, z), w = height * world.range(.034, .061), yaw = world.range(0, world.TAU), fork = y + height * .55;
    world.part(world.figTrunk, world.figBark, world.choose(["#a29b85", "#858269", "#9b8d75", "#817c65"]), x, y, z, w, height * .84, w, 0, yaw);
    const shade = world.choose(world.forestColors), span = height * world.range(.21, .31);
    for (let j = 0; j < 5; j++) {
      const a = yaw + j * world.TAU / 5 + world.range(-.26, .26), ux = Math.sin(a), uz = Math.cos(a);
      const r = span * world.range(.63, 1.09), bx = x + ux * r, bz = z + uz * r, by = y + height * world.range(.72,.92);
      const elbow = [x + ux * r * .45, fork + height * .12, z + uz * r * .45];
      world.rod([x, fork - height * world.range(.02,.15), z], elbow, w * .45, "#918977", world.solidGeo.trunk, world.figBark);
      world.rod(elbow, [bx, by, bz], w * .32, "#918773", world.solidGeo.trunk, world.figBark);
      const crown = span * world.range(.77, 1.17), tint = j % 2 ? shade : world.choose(world.forestColors);
      world.part(world.canopy, world.crownSurface, tint, bx, by, bz, crown * 1.17, crown * .59, crown * 1.11, 0, a);
      for (let k = 0; k < 2; k++) world.part(world.solidGeo.plane, world.crownMat, tint, bx + ux * crown * .21,
        by - crown * .08, bz + uz * crown * .21, crown * 2.75, crown * 1.98, 1, -.35 + k * .19, a + k * 1.57);
      if (j % 2 === 0 && world.rand() < .62) {
        const length = height * world.range(.30, .54);
        world.part(world.creeper, world.leaf, "#8a9858", bx + ux * crown * .35, by - .6, bz + uz * crown * .35,
          length, length, length, 0, a);
      }
    }
    world.circle(x, z, w * 1.43, y - .2, fork + height * .2);
    world.shadeSpots.push([x + height * .24, z - height * .19, span * 1.76, span * 1.37, .51]);
  }
  return {makeTreeCrowns, broadTree, makeCanopyParts, canopyTree};
};
