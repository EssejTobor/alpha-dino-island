window.DinoIsland.createVisitorCentre = function (world) {
  "use strict";
  function bench(x, z, az) {
    const s = world.localSite(x, z, az);
    for (const a of [-.81, .81]) for (const c of [-.22, .22]) s.box(a, .23, c, .1, .46, .1, world.iron);
    for (const c of [-.24, -.08, .08, .24]) s.box(0, .49, c, 2.05, .095, .135, world.timber);
    for (const a of [-.81, .81]) s.box(a, .67, -.27, .1, .75, .09, world.iron);
    for (const h of [.77, .96]) s.box(0, h, -.28, 2.12, .15, .09, world.timber);
    s.block(0, 0, 2.1, .65, 0, 1);
  }

  function lodge() {
    const s = world.localSite(-29, 44, 1.16, 1.52);
    const facade = 3.55;
    s.box(0, .15, 0, 19.6, .43, 9.7, world.concrete, 0, world.rough);
    s.box(0, 1.65, -1, 17.5, 3.15, 6.8, "#9d9681", 0, world.rough);
    s.block(0, -.7, 17.8, 8.35, 0, 5.8);
    const windowReflection = world.texture(768, 256, (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h), rng = world.random(735);
      sky.addColorStop(0, "#90b0ad"); sky.addColorStop(.49, "#c1c8b2"); sky.addColorStop(1, "#506c62");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      for (let row = 0; row < 3; row++) {
        const y = 130 + row * 27;
        ctx.fillStyle = ["#76968b", "#577a65", "#375b4b"][row];
        ctx.beginPath(); ctx.moveTo(0, h);
        for (let i = 0; i <= w; i += 2) {
          const canopy = 21 * Math.sin(i * .008 + row * 7) + 16 * world.noise(i * .044, row + 4) + 7 * rng();
          ctx.lineTo(i, y + canopy);
        }
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      }
      for (let j = 0; j < 360; j++) {
        ctx.strokeStyle = j % 3 ? "rgba(215,224,199,.12)" : "rgba(45,57,41,.19)";
        const x = rng() * w, y = rng() * h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + .45, y + 2 + rng() ** 2 * 44); ctx.stroke();
      }
    });
    windowReflection.wrapS = world.T.RepeatWrapping;
    const glazing = new world.T.MeshPhongMaterial({map: windowReflection, shininess: 65, specular: 0x859c91,
      emissive: 0x344b47, emissiveIntensity: .33});
    glazing.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace("#include <uv_vertex>",
        "#include <uv_vertex>\n#ifdef USE_INSTANCING\nvMapUv.x=vMapUv.x*.13+dot(instanceMatrix[3].xz,vec2(.055,-.035));\n#endif");
    };
    const glass = ["#d7e1d2", "#cedac8", "#d4e4d0", "#cbdad2", "#d8e4cd"];
    for (let i = 0; i < 11; i++) {
      const a = -8.0 + i * 1.6;
      const cap = 3.92 + (1 - Math.abs((a + 1.2) / 11)) * 2.5;
      s.box(a, (cap + .89) / 2, facade, 1.55, cap - .89, .18, glass[i % 5], 0, glazing);
      s.box(a - .78, (cap + .32) / 2, facade + .11, .105, cap - .29, .14, world.iron);
      s.box(a, 2.49, facade + .11, 1.57, .105, .15, world.iron);
      s.box(a, .69, facade + .08, 1.62, 1.12, .2, world.darkWood);
      for (let j = 0; j < 4; j++) s.box(a, .36 + j * .2, facade + .20, 1.57, .064, .035, world.timber);
    }
    // Two patinated roofs meet at an offset ridge, with the rafters exposed at the eaves.
    const ridge = -1.5, height = 8.8, ends = [[-11.5, 3.88], [11, 4.85]];
    for (const [edge, low] of ends) {
      const angle = Math.atan((height - low) / (ridge - edge));
      const length = Math.hypot(ridge - edge, height - low);
      const mid = (ridge + edge) / 2, my = (height + low) / 2;
      s.box(mid, my, -.48, length + .25, .30, 12.9, "#596d60", angle);
      s.box(mid, my - .12, 5.98, length + .28, .41, .29, "#815f45", angle);
      s.box(mid, my + .11, 6.01, length + .32, .12, .37, "#b3a077", angle);
      for (let c = -6.55; c < 5.95; c += .68) s.box(mid, my + .2, c, length, .067, .07, "#748375", angle);
      for (let c = -5.5; c < 5.95; c += 2.65) {
        s.rod([edge, low - .08, c], [ridge, height - .08, c], .14, world.timber);
        s.rod([edge * .82, low - .4, c], [ridge, 4.1, c], .10, world.darkWood);
      }
    }
    for (const a of [-8.45, -3.0, 3.0, 8.45]) {
      s.rod([a, .29, 5.5], [a * .87, 4.6, 5.5], .18, world.timber);
      const p = s.at(a, 0, 5.5); world.circle(p[0], p[2], .22, 1.52, 7.0);
    }
    s.box(0, 3.55, 5.53, 9.1, 1.37, .20, world.iron);
    s.sign(0, 3.55, 5.66, 8.9, 1.23, "VISITOR CENTER", "FIELD GALLERY  /  BEACH BASE", {logo: true});
    for (const a of [-8.3, 7.8]) {
      const p = s.at(a, 0, 8.1), py = world.ground(p[0], p[2]);
      world.rod([p[0], py, p[2]], [p[0], py + 5.9, p[2]], .075, world.iron);
      s.box(a + .67, 4.45, 8.1, 1.24, 2.55, .052, a < 0 ? world.rust : "#a89b5b", -.04);
      s.sign(a + .67, 4.48, 8.15, 1.13, 1.5, "ADI", "RESERVE", {bg: a < 0 ? "#974e3c" : "#817847"});
    }
    bench(-17.3, 49.0, 1.55); bench(-18.0, 40.8, 1.3);
    world.fence(-40, 50, -35, 59, 3, [1], 1.72);
    world.shadeSpots.push([-37, -7, 11, 5.7, .78]);
  }

  function relay(r, az) {
    const s = world.localSite(r.x, r.z, az), y = world.ground(r.x, r.z);
    s.box(0, .12, 0, 1.64, .29, 1.12, world.concrete, 0, world.rough);
    s.box(0, .51, -.1, .96, .79, .73, world.iron);
    s.box(0, 1.44, -.11, 1.35, 1.19, .84, "#9c9b7a");
    s.box(0, 1.52, .33, 1.18, .91, .11, world.iron);
    s.sign(0, 1.61, .397, 1.05, .52, "A–Z", "SUPPLY RELAY", {bg: "#263c33", accent: "#efbd73"});
    for (const a of [-.43, -.22, 0, .22, .43]) s.box(a, 1.09, .41, .13, .09, .06, world.amber);
    s.box(0, 2.12, -.12, 1.48, .17, .96, world.ironLight);
    s.rod([-.48, 2.1, -.23], [-.48, 2.82, -.23], .034, world.iron);
    for (let j = 0; j < 6; j++) s.box(0, 1.20 + j * .092, -.557, .80, .042, .034, world.ironLight);
    s.box(.39, 1.94, -.557, .19, .065, .035, world.amber);
    const p = s.at(0, 2.26, -.12);
    const head = new world.T.Mesh(new world.T.CylinderGeometry(.22, .28, .28, 12), new world.T.MeshBasicMaterial({color: "#d9ab5a"}));
    head.position.set(...p); world.layer.add(head); world.relayHeads.push({r, head});
    // Players can sight the lens from any angle. The housing remains a walking obstacle.
    world.boxes.push({x: r.x, z: r.z, hw: .72, hd: .5, c: Math.cos(az), s: Math.sin(az),
      bound: .9, bottom: y, top: y + 2.23, sight: false});
  }

  function setRelayPower(id, count) {
    const item = world.relayHeads.find(entry => entry.r.id === id);
    if (item) {
      item.head.material.color.set(count ? "#80f6b8" : "#d9ab5a");
      item.head.scale.y = count ? 1.38 : 1;
    }
  }
  return {lodge, relay, setRelayPower};
};
