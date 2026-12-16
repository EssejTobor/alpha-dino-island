window.DinoIsland.createVisitorCentre = function (world) {
  "use strict";
  const centerX=-29, centerZ=44, yaw=1.16, facade=3.55, rail=.55, rear=-2.1, halfWidth=2.4;
  const cs=Math.cos(yaw), sn=Math.sin(yaw);
  function inStudioGallery(player) {
    const dx=player.x-centerX, dz=player.z-centerZ;
    const depth=dx*sn+dz*cs;
    return depth>rail && depth<facade && Math.abs(dx*cs-dz*sn)<halfWidth;
  }

  function exhibit(s) {
    // The visitor walks between the two wings. The back wall keeps the
    // exhibit accessible only from the open entrance facing Beach Base.
    const wing=8.9-halfWidth;
    for(const side of [-1,1]){
      const x=side*(halfWidth+wing/2);
      s.box(x,1.8,-.5,wing,3.6,8,"#9d9681",0,world.rough);
      s.block(x,-.7,wing,8.35,0,5.8);
      s.box(side*halfWidth,1.75,.72,.14,3.5,5.8,world.darkWood);
      for(let i=0;i<22;i++)s.box(side*2.325,1.76,-1.95+i*.255,.075,2.85,.218,world.timber);
      for(const h of [.52,2.98])s.box(side*2.27,h,.7,.11,.065,5.7,world.amber);
      s.box(side*2.36,1.61,facade,.2,3.22,.34,world.iron);
      s.box(side*2.36,1.61,facade+.18,.064,2.55,.03,"#ffcb74",0,world.lamp);
      s.box(side*1.92,.383,.89,.055,.018,5.65,world.amber);
    }
    s.box(0,1.8,rear-1.2,2*halfWidth,3.6,2.4,world.iron);
    // Stop a continuous walk at a comfortable viewing distance. Keep the
    // space behind the rail out of both walking and wildlife placement.
    s.block(0,(rail-4.875)/2,2*halfWidth,rail+4.875,0,5.8);
    for(const x of [-1.92,0,1.92])s.box(x,.68,rail-.06,.085,.65,.085,world.iron);
    s.box(0,1.01,rail-.06,4.58,.1,.13,world.timber);
    s.box(0,1.06,rail-.06,4.58,.012,.07,world.amber);
    s.box(0,3.28,.7,4.8,.23,5.98,world.darkWood);
    for(const z of [-1,.8,2.6])s.box(0,3.15,z,3.95,.055,.105,"#ffe2ab",0,world.lamp);
    s.box(0,1.79,rear+.07,4.39,2.31,.16,world.timber);
    s.box(0,1.79,rear+.17,4.27,2.19,.07,world.iron);
    const poster=world.texture(1536,768,ctx=>{
      const sky=ctx.createLinearGradient(0,0,1050,680);
      sky.addColorStop(0,"#409987");sky.addColorStop(1,"#102d30");
      ctx.fillStyle=sky;ctx.fillRect(0,0,1536,768);
      ctx.fillStyle="#ffca73";ctx.beginPath();ctx.arc(329,341,221,0,world.TAU);ctx.fill();
      const shape=(path,color)=>{ctx.fillStyle=color;ctx.fill(new Path2D(path));};
      shape("M0 375L94 418L208 335L349 471L489 393L635 532L821 600L0 688Z","#417c6c");
      shape("M0 480Q180 408 397 528T786 633L1100 768H0Z","#24584d");
      shape("M0 512Q113 514 212 453C264 411 323 412 364 418C408 419 376 222 435 147Q451 120 482 128L522 152Q536 175 497 171L463 172C418 277 508 397 444 501L452 626L468 643H409L398 530L377 634H335L356 523Q318 533 284 521L260 601L277 629H219L217 537L178 633H126L181 497Q92 537 0 522Z","#102d30");
      shape("M0 621Q267 568 575 647T1536 632V768H0Z","#102d30");
      ctx.fillStyle="#ffcf84";ctx.font="bold 33px Segoe UI";ctx.fillText("BEACH BASE    /    INTERACTIVE EXHIBIT",664,184,788);
      ctx.fillRect(667,221,89,7);
      ctx.fillStyle="#fff3d7";ctx.font="800 147px Segoe UI";
      ctx.fillText("Dinosaur",654,389);ctx.fillText("Studio",654,530);
      ctx.fillStyle="#b8e9d4";ctx.font="500 42px Segoe UI";ctx.fillText("Choose an animal and look around.",664,685,797);
    });
    const screen=new world.T.Mesh(world.solidGeo.plane,new world.T.MeshBasicMaterial({map:poster}));
    screen.position.set(...s.at(0,1.79,rear+.21));screen.rotation.y=yaw;
    screen.scale.set(4.16,2.08,1);world.layer.add(screen);
  }
  function bench(x, z, az) {
    const s = world.localSite(x, z, az);
    for (const a of [-.81, .81]) for (const c of [-.22, .22]) s.box(a, .23, c, .1, .46, .1, world.iron);
    for (const c of [-.24, -.08, .08, .24]) s.box(0, .49, c, 2.05, .095, .135, world.timber);
    for (const a of [-.81, .81]) s.box(a, .67, -.27, .1, .75, .09, world.iron);
    for (const h of [.77, .96]) s.box(0, h, -.28, 2.12, .15, .09, world.timber);
    s.block(0, 0, 2.1, .65, 0, 1);
  }

  function lodge() {
    const s = world.localSite(centerX, centerZ, yaw, 1.52);
    s.box(0, .15, 0, 19.6, .43, 9.7, world.concrete, 0, world.rough);
    exhibit(s);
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
      if(Math.abs(a)<halfWidth){
        s.box(a,(cap+3.18)/2,facade,1.58,cap-3.18,.18,glass[i%5],0,glazing);
        continue;
      }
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
    s.sign(0, 3.55, 5.66, 8.9, 1.23, "VISITOR CENTER", "DINOSAUR STUDIO  /  WALK INSIDE", {logo: true});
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
  return {lodge, relay, setRelayPower, inStudioGallery};
};
