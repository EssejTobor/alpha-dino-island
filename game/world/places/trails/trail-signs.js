window.DinoIsland.createTrailSigns = function (world) {
  "use strict";
  function insignia(ctx, x, y, size, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = .065; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.arc(0, -.06, .65, Math.PI * 1.19, Math.PI * 1.84); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-.8, .47); ctx.lineTo(-.2, -.36); ctx.lineTo(.02, -.08);
    ctx.lineTo(.29, -.54); ctx.lineTo(.83, .47); ctx.lineTo(.50, .47);
    ctx.lineTo(.24, -.12); ctx.lineTo(.06, .19); ctx.lineTo(-.19, -.07);
    ctx.lineTo(-.54, .47); ctx.closePath(); ctx.fill();
    ctx.fillRect(-.74, .62, 1.48, .055); ctx.restore();
  }

  function placard(x, y, z, w, h, az, title, caption, opts = {}) {
    const cw = Math.min(1024, Math.max(384, Math.round(w / h * 200))), ch = 200;
    const tex = world.texture(cw, ch, (ctx) => {
      const bg = opts.bg || "#223d34", ink = opts.ink || "#f4ebcb", accent = opts.accent || "#e0ac69";
      ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = accent; ctx.fillRect(0, 0, cw, 5);
      ctx.strokeStyle = "#bfba9155"; ctx.lineWidth = 1.6; ctx.strokeRect(8, 10, cw - 16, ch - 19);
      const rng = world.random(392);
      for (let i = 0; i < cw * .45; i++) {
        ctx.fillStyle = i % 2 ? "rgba(206,197,147,.08)" : "rgba(4,18,11,.13)";
        ctx.fillRect(rng() * cw, rng() * ch, rng() * 17 + 1, rng() * 1.7 + .5);
      }
      let pad = 24;
      if (opts.logo) { insignia(ctx, 84, 95, 64, accent); pad = 170; }
      const maxWidth = cw - pad - 20;
      ctx.fillStyle = ink; ctx.textBaseline = "middle"; ctx.textAlign = "left";
      let fontSize = caption ? 76 : 92;
      const family = '"Arial Narrow", "Segoe UI", Arial, sans-serif';
      ctx.font = "800 " + fontSize + "px " + family;
      while (ctx.measureText(title).width > maxWidth && fontSize > 22) {
        fontSize -= 2; ctx.font = "800 " + fontSize + "px " + family;
      }
      ctx.fillText(title, pad, caption ? 87 : 102);
      if (caption) {
        ctx.fillStyle = accent;
        ctx.font = "600 25px Consolas, monospace"; ctx.fillText(caption, pad + 2, 150, maxWidth);
      }
      for (const xx of [15, cw - 15]) for (const yy of [18, ch - 17]) {
        ctx.fillStyle = "#a2a18e"; ctx.beginPath(); ctx.arc(xx, yy, 2, 0, world.TAU); ctx.fill();
      }
    });
    const mat = new world.T.MeshLambertMaterial({map: tex, color: 0xffffff, emissive: 0x1a1c15, emissiveIntensity: .24});
    if(world.tileSigns)world.tileSigns.push(mat);
    const mesh = new world.T.Mesh(world.solidGeo.plane, mat);
    mesh.scale.set(w, h, 1); mesh.position.set(x, y, z); mesh.rotation.y = az; world.layer.add(mesh);
  }

  function yardPost(x, z, h, col = world.iron) {
    const y = world.ground(x, z);
    world.box(x, y + .18, z, .68, .4, .72, world.concrete, 0, 0, 0, world.rough);
    world.box(x, y + h / 2, z, .33, h, .32, col);
    world.box(x, y + h - .15, z, .38, .18, .38, world.amber);
    return y + h;
  }

  function fence(ax, az, bx, bz, count, gaps = [], high = 2.45) {
    const anchors = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count, x = world.mix(ax, bx, t), z = world.mix(az, bz, t), y = world.ground(x, z);
      yardPost(x, z, high); world.circle(x, z, .24, y, y + high);
      anchors.push([x, y, z]);
    }
    for (let i = 0; i < count; i++) {
      const [x1, y1, z1] = anchors[i], [x2, y2, z2] = anchors[i + 1];
      if (gaps.includes(i)) {
        world.rod([x1, y1 + high - .1, z1], [world.mix(x1, x2, .38), y1 + .38, world.mix(z1, z2, .38)], .045, world.rust);
        continue;
      }
      const dx = x2 - x1, dz = z2 - z1, ang = Math.atan2(-dz, dx), len = Math.hypot(dx, dz);
      world.box((x1 + x2) / 2, (y1 + y2) / 2 + .20, (z1 + z2) / 2, len, .45, .34, "#857f68", ang, 0, (y2 - y1) / len, world.rough);
      for (let j = 0; j < 4; j++) {
        const dy = .72 + j * (high - .82) / 3;
        world.rod([x1, y1 + dy, z1], [x2, y2 + dy, z2], j === 3 ? .055 : .027, world.ironLight);
      }
      world.block((x1 + x2) / 2, (z1 + z2) / 2, len, .2, Math.min(y1, y2), Math.max(y1, y2) + high, ang);
    }
  }

  function localSite(x, z, az, y = world.ground(x, z)) {
    const cs = Math.cos(az), sn = Math.sin(az);
    const at = (a, b, c) => [x + cs * a + sn * c, y + b, z - sn * a + cs * c];
    return {
      at,
      box(a, b, c, w, h, d, col, roll = 0, mat = world.surface) {
        world.box(...at(a, b, c), w, h, d, col, az, 0, roll, mat);
      },
      rod(a, b, r, col, material = world.surface) { world.rod(at(...a), at(...b), r, col, world.solidGeo.fine, material); },
      block(a, c, w, d, lo, hi) {
        const p = at(a, 0, c);
        world.block(p[0], p[2], w, d, y + lo, y + hi, az);
      },
      sign(a, b, c, w, h, title, subtitle, opts) {
        placard(...at(a, b, c), w, h, az, title, subtitle, opts);
      }
    };
  }

  function trailSign(x, z, yaw, title, caption, pass = false) {
    const s = localSite(x, z, yaw), tone = pass ? "#774d39" : "#304f42";
    s.box(0, 1.08, 0, .19, 2.16, .2, world.darkWood, 0, world.deckWood);
    s.box(0, 1.79, 0, 3.55, .88, .18, world.iron);
    s.sign(0, 1.79, .105, 3.43, .78, title, caption, {bg: tone, accent: pass ? "#ead0a1" : "#d6c682"});
    s.block(0, 0, 3.55, .22, 0, 2.25);
  }
  return {placard, fence, localSite, trailSign};
};
