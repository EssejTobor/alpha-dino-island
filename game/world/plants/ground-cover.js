window.DinoIsland.createGroundCover = function (world) {
  "use strict";
  function leavesGeometry(build) {
    const pos = [], colors = [], coords = [], ix = [];
    function v(x, y, z, shade, u = .5, t = .4) {
      pos.push(x, y, z); colors.push(shade * .96, shade, shade * .85); coords.push(u, t);
      return pos.length / 3 - 1;
    }
    build(v, (a, b, c) => ix.push(a, b, c));
    const g = new world.T.BufferGeometry();
    g.setAttribute("position", new world.T.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new world.T.Float32BufferAttribute(colors, 3));
    g.setAttribute("uv", new world.T.Float32BufferAttribute(coords, 2));
    g.setIndex(ix); g.computeVertexNormals(); return g;
  }

  function pinnate(v, tri, angle, len, lift, droop, pairs, width, seed) {
    const cs = Math.cos(angle), sn = Math.sin(angle);
    const point = (a, y, z, shade, u, t) => v(a * cs + z * sn, y, z * cs - a * sn, shade, u, t);
    const arch = t => lift * Math.sin(t * 1.68) - droop * t * t;
    let prior = null;
    for (let j = 0; j <= pairs; j++) {
      const t = j / pairs, taper = .02 * (1 - t * .87);
      const l = point(-taper * len, arch(t), t * len, .60 + .30 * t);
      const r = point(taper * len, arch(t) + .012, t * len, .80 + .16 * t);
      if (prior) { tri(prior[0], l, prior[1]); tri(prior[1], l, r); }
      prior = [l, r];
    }
    for (let j = 1; j <= pairs; j++) for (const side of [-1, 1]) {
      const t = (.35 + j * .91 + (side < 0 ? .12 : 0)) / (pairs + .9);
      const length = width * (.14 + .87 * Math.sin(Math.PI * t) ** .67) * (1 + .13 * Math.sin(j * 8.6 + seed));
      const rootZ = t * len, rootY = arch(t);
      const ahead = len * (.046 + .12 * (1 - t)), blade = len * .47 / pairs;
      const liftTip = length * (-.14 - .51 * t + .18 * Math.sin(j + side));
      const a = point(0, rootY, rootZ - .012 * len, .60, .5, 0);
      const b = point(side * length * .50, rootY + length * .11, rootZ + ahead * .44 - blade, .82, 0, .46);
      const c = point(side * length, rootY + liftTip, rootZ + ahead * 1.38, .95, .5, 1);
      const d = point(side * length * .47, rootY + length * .16, rootZ + ahead * .51 + blade, .72, 1, .46);
      const e = point(side * length * .45, rootY + length * .21, rootZ + ahead * .55, .95, .5, .47);
      tri(a, b, e); tri(b, c, e); tri(e, c, d); tri(a, e, d);
    }
  }

  function makeGroundCover() {
    const palmFrond = leavesGeometry((v, tri) => pinnate(v, tri, 0, 1, .34, .53, 23, .235, 3));
    const fern = leavesGeometry((v, tri) => {
      const rng = world.random(251);
      for (let i = 0; i < 7; i++) {
        const len = .78 + rng() * .46;
        pinnate(v, tri, i / 7 * world.TAU + rng() * .3, len, .61 + rng() * .36, .24 + rng() * .36, 9, .20 + rng() * .07, i);
      }
    });
    const banana = leavesGeometry((v, tri) => {
      const rng = world.random(526);
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * world.TAU + rng() * .28, cs = Math.cos(a), sn = Math.sin(a);
        const len = .72 + rng() * .61, tall = .56 + rng() * .75, broad = .14 + rng() * .15;
        const twist = (rng() - .5) * .85;
        const p = (u, y, r, shade, s, t) => v(u * cs + sn * r, y, r * cs - u * sn, shade, s, t);
        let prev;
        for (let j = 0; j <= 12; j++) {
          const t = j / 12, bladeT = world.clamp((t - .20) / .80, 0, 1);
          const w = broad * Math.sin(Math.PI * bladeT) ** .72 + .009 * (1 - t);
          const y = Math.sin(t * (2.05 + .25 * (i % 3))) * tall - .17 * t * t, r = len * (t * t + t) / 2;
          const l = p(-w * (j === 8 && i % 2 ? .22 : 1), y - w * (.39 - twist), r, .75 + .19 * t, 0, bladeT);
          const m = p(0, y + .019, r, .88 + .10 * t, .5, bladeT);
          const u = p(w * (j === 6 && i % 3 ? .33 : 1), y - w * (.42 + twist), r - w * .2, .64 + .24 * t, 1, bladeT);
          if (prev) {
            tri(prev[0], l, m); tri(prev[0], m, prev[1]);
            tri(prev[1], m, u); tri(prev[1], u, prev[2]);
          }
          prev = [l, m, u];
        }
      }
    });
    function grassGeometry(count, wet) {
      return leavesGeometry((v, tri) => {
        const rng = world.random(wet ? 622 : 532);
        for (let i = 0; i < count; i++) {
          const a = rng() * world.TAU, sn = Math.sin(a), cs = Math.cos(a);
          const d = Math.sqrt(rng()) * (wet ? .38 : .26), x = sn * d, z = cs * d;
          const h = (wet ? 1.65 : .6) * (.39 + rng() * .65), w = wet ? .048 : .033;
          const l = v(x - cs * w, 0, z + sn * w, .40), r = v(x + cs * w, 0, z - sn * w, .47);
          const m = v(x + sn * h * .15, h * .70, z + cs * h * .15, .72);
          const n = v(x + sn * h * .16 + cs * w * .77, h * .69, z + cs * h * .16 - sn * w * .77, .84);
          const tip = v(x + sn * h * .34, h, z + cs * h * .34, .94);
          tri(l, m, r); tri(r, m, n); tri(m, tip, n);
          if (wet && i % 4 === 0) {
            const t = v(x + sn * h * .34 - cs * .032, h * 1.07, z + cs * h * .34 + sn * .032, .53);
            const q = v(x + sn * h * .34 + cs * .033, h * 1.10, z + cs * h * .34 - sn * .033, .61);
            const u = v(x + sn * h * .34, h * 1.17, z + cs * h * .34, .75);
            tri(tip, t, q); tri(t, u, q);
          }
        }
      });
    }
    const grass = grassGeometry(11, false), reeds = grassGeometry(16, true);
    return {palmFrond, fern, banana, grass, reeds};
  }
  return {leavesGeometry, makeGroundCover};
};
