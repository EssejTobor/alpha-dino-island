window.DinoIsland.createHelipad = function (world) {
  "use strict";
  function helipad() {
    const x = 2, z = 48, y = 1.52;
    world.part(world.solidGeo.cylinder, world.rough, "#696f64", x, y + .006, z, 9.7, .072, 9.7);
    const tex = world.texture(768, 768, (ctx, w, h) => {
      const rng = world.random(814);
      ctx.translate(w / 2, h / 2); ctx.beginPath(); ctx.arc(0, 0, w * .493, 0, world.TAU); ctx.clip();
      ctx.fillStyle = "#73776d"; ctx.fillRect(-w / 2, -h / 2, w, h);
      for (let i = 0; i < 16000; i++) {
        ctx.fillStyle = i % 2 ? "#383d3a30" : "#e3dac832";
        ctx.fillRect(rng() * w - w / 2, rng() * h - h / 2, 1 + rng() * 4, 1 + rng() * 2);
      }
      ctx.strokeStyle = "#393e3680"; ctx.lineWidth = 2;
      for (let r = -280; r < 340; r += 105) {
        ctx.beginPath(); ctx.moveTo(r, -400); ctx.lineTo(r, 400); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-400, r); ctx.lineTo(400, r); ctx.stroke();
      }
      ctx.strokeStyle = "#dfc37e"; ctx.lineWidth = 9; ctx.setLineDash([54, 9]);
      ctx.beginPath(); ctx.arc(0, 0, 341, 0, world.TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = "#e7dfb3"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 237, 0, world.TAU); ctx.stroke();
      ctx.fillStyle = "#e4dcbb"; ctx.font = "bold 265px Arial"; ctx.textAlign = "center"; ctx.fillText("H", 0, 94);
      ctx.font = "bold 26px Consolas, monospace"; ctx.fillText("ALPHA   /   01", 0, 303);
      for (let i = 0; i < 1700; i++) {
        ctx.fillStyle = "#6a706a99"; ctx.fillRect(rng() * w - w / 2, rng() * h - h / 2, rng() * 9, 1 + rng() * 3);
      }
    });
    const pad = new world.T.Mesh(world.solidGeo.plane, new world.T.MeshLambertMaterial({map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}));
    pad.position.set(x, y + .052, z); pad.rotation.x = -Math.PI / 2; pad.scale.set(19.4, 19.4, 1); world.layer.add(pad);
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * world.TAU, px = x + 9.43 * Math.sin(a), pz = z + 9.43 * Math.cos(a);
      world.part(world.solidGeo.cylinder, world.surface, world.iron, px, y + .08, pz, .16, .15, .16);
      world.part(world.solidGeo.cylinder, world.lamp, "#ffffff", px, y + .19, pz, .10, .11, .10);
    }
    // The parked aircraft owns its walking collider and can leave this pad.
  }
  return {helipad};
};
