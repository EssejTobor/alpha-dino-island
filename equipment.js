/* The expedition's aircraft, charm gauntlet, and original synthesized sounds. */
(() => {
  "use strict";

  const island = window.DinoIsland ||= {};
  const TAU = Math.PI * 2;
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, value) => {
    const t = clamp((value - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // Pack rigid details sharing a finish into a single draw call.
  function metalwork(T, group, materials) {
    const bins = new Map();
    const matrix = new T.Matrix4(), normalMatrix = new T.Matrix3();
    const vector = new T.Vector3(), normal = new T.Vector3(), axis = new T.Vector3();
    const color = new T.Color(), quaternion = new T.Quaternion(), euler = new T.Euler();
    const unitY = new T.Vector3(0, 1, 0);
    const boxGeometry = new T.BoxGeometry(1, 1, 1);
    const sphereGeometry = new T.SphereGeometry(1, 16, 9);

    function part(geometry, tint, center, scale = [1, 1, 1], rotation = [0, 0, 0], finish = "paint") {
      if (!bins.has(finish)) bins.set(finish, { positions: [], normals: [], colors: [] });
      const data = bins.get(finish);
      const p = geometry.getAttribute("position"), n = geometry.getAttribute("normal"), indices = geometry.index;
      if (rotation.isQuaternion) quaternion.copy(rotation);
      else quaternion.setFromEuler(euler.set(...rotation));
      matrix.compose(vector.fromArray(center), quaternion, axis.fromArray(scale));
      normalMatrix.getNormalMatrix(matrix);
      color.set(tint);
      const count = indices ? indices.count : p.count;
      for (let i = 0; i < count; i++) {
        const j = indices ? indices.getX(i) : i;
        vector.fromBufferAttribute(p, j).applyMatrix4(matrix);
        normal.fromBufferAttribute(n, j).applyNormalMatrix(normalMatrix);
        data.positions.push(vector.x, vector.y, vector.z);
        data.normals.push(normal.x, normal.y, normal.z);
        data.colors.push(color.r, color.g, color.b);
      }
    }
    const box = (c, size, color, rotation, finish) => part(boxGeometry, color, c, size, rotation, finish);
    const oval = (c, size, color, rotation, finish) => part(sphereGeometry, color, c, size, rotation, finish);
    function rod(a, b, radiusA, radiusB, color, sides = 10, finish) {
      const start = new T.Vector3(...a), end = new T.Vector3(...b);
      const length = end.distanceTo(start);
      const q = new T.Quaternion().setFromUnitVectors(unitY, end.clone().sub(start).normalize());
      const geometry = new T.CylinderGeometry(radiusB, radiusA, length, sides);
      part(geometry, color, start.lerp(end, 0.5).toArray(), undefined, q, finish);
      geometry.dispose();
    }
    function torus(center, major, minor, color, rotation = [0, 0, 0], finish, scale) {
      const geometry = new T.TorusGeometry(major, minor, 7, 40);
      part(geometry, color, center, scale, rotation, finish);
      geometry.dispose();
    }
    function face(points, tint, finish) {
      const faces = [];
      for (let i = 1; i < points.length - 1; i++) faces.push(...points[0], ...points[i], ...points[i + 1]);
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.Float32BufferAttribute(faces, 3));
      geometry.computeVertexNormals();
      part(geometry, tint, [0, 0, 0], undefined, undefined, finish);
      geometry.dispose();
    }
    // Each section is [z, width, bottom, top].
    function hull(sections, tint) {
      const positions = [], indices = [], sides = 24;
      sections.forEach(([z, width, bottom, top], k) => {
        for (let i = 0; i < sides; i++) {
          const angle = TAU * i / sides;
          positions.push(Math.cos(angle) * width, mix(bottom, top, (1 + Math.sin(angle)) / 2), z);
          if (!k) continue;
          const a = (k - 1) * sides + i, b = (k - 1) * sides + (i + 1) % sides;
          indices.push(a, b, b + sides, a, b + sides, a + sides);
        }
      });
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      part(geometry, tint, [0, 0, 0]);
      geometry.dispose();
    }
    function finish(cast = true) {
      bins.forEach((data, name) => {
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.Float32BufferAttribute(data.positions, 3));
        geo.setAttribute("normal", new T.Float32BufferAttribute(data.normals, 3));
        geo.setAttribute("color", new T.Float32BufferAttribute(data.colors, 3));
        geo.computeBoundingSphere();
        const mesh = new T.Mesh(geo, materials[name]);
        mesh.castShadow = cast && name !== "glass" && name !== "light";
        mesh.receiveShadow = cast && name !== "glass";
        group.add(mesh);
      });
      boxGeometry.dispose();
      sphereGeometry.dispose();
    }
    return { box, oval, rod, torus, face, hull, finish };
  }

  function makeAircraft(T,scene){
    const data=island.as350;
    const group=new T.Group(),rotor=new T.Group(),tailRotor=new T.Group();
    group.name="AS350 B2 coastal survey helicopter";
    rotor.name="Main rotor";tailRotor.name="Tail rotor";
    // Anchor the skids to ground and the blade groups to their actual shaft centers.
    const origin=new T.Vector3(.091059,.043035,-1.248695);
    const mainPin=new T.Vector3(.091059,3.30,-1.578695);
    const tailPin=new T.Vector3(.207867,2.028401,4.536288);
    rotor.position.copy(mainPin).sub(origin);tailRotor.position.copy(tailPin).sub(origin);
    const texture=new T.TextureLoader().load(data.color);
    texture.colorSpace=T.SRGBColorSpace;texture.flipY=false;
    const material=new T.MeshStandardMaterial({map:texture,roughness:.65,metalness:.12,
      side:T.DoubleSide,emissive:0x0b1110});
    function decode(encoded,Type){
      return new Type(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
    }
    for(const part of data.parts){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute("position",new T.BufferAttribute(decode(part.p,Float32Array),3));
      geometry.setAttribute("normal",new T.BufferAttribute(decode(part.n,Float32Array),3));
      geometry.setAttribute("uv",new T.BufferAttribute(decode(part.uv,Float32Array),2));
      geometry.setIndex(new T.BufferAttribute(decode(part.i,Uint32Array),1));
      const isMain=part.name.startsWith("rotor_pales"),isTail=part.name.startsWith("rotor_anticouple");
      const pin=isMain?mainPin:isTail?tailPin:origin;
      geometry.translate(-pin.x,-pin.y,-pin.z);
      const mesh=new T.Mesh(geometry,material);mesh.name=part.name;mesh.castShadow=true;mesh.receiveShadow=true;
      (isMain?rotor:isTail?tailRotor:group).add(mesh);
    }
    group.add(rotor,tailRotor);scene.add(group);
    return {group,rotor,tailRotor};
  }

  // A low glare shield leaves both side windows clear when looking down at wildlife.
  function makeFlightDeck(T,camera){
    const group=new T.Group();group.name="Pilot instruments";camera.add(group);group.visible=false;
    const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    const body=metalwork(T,group,{paint:material});
    body.box([0,-.72,-1.11],[1.23,.19,.18],0x384540,[-.11,0,0]);
    body.box([0,-.63,-1.12],[1.32,.05,.23],0x263630);
    body.rod([-.98,-.72,-1.18],[-1.33,.78,-1.42],.021,.025,0x58655b);
    body.rod([.98,-.72,-1.18],[1.33,.78,-1.42],.021,.025,0x58655b);
    const needles=[];
    for(const x of [-.30,.30]){
      body.oval([x,-.585,-1.04],[.12,.119,.024],0x202d2a);
      body.torus([x,-.585,-1.014],.104,.006,0x829184);
      for(let j=0;j<11;j++){
        const a=(j-5)*.42;
        body.rod([x+Math.sin(a)*.083,-.585+Math.cos(a)*.083,-1.01],
          [x+Math.sin(a)*.095,-.585+Math.cos(a)*.095,-1.01],.0024,.0024,j>8?0xe19c59:0xd8d6ad,5);
      }
      const pivot=new T.Group();pivot.position.set(x,-.585,-1.008);group.add(pivot);
      const needle=new T.Mesh(new T.BoxGeometry(.005,.077,.003),new T.MeshBasicMaterial({color:0xf8c47a}));
      needle.position.y=.035;pivot.add(needle);needles.push(pivot);
    }
    body.finish(false);
    return {group,update(height,speed){
      needles[0].rotation.z=2.1-clamp(height/35,0,1)*4.2;
      needles[1].rotation.z=2.1-clamp(speed/18,0,1)*4.2;
    }};
  }

  function makeGauntlet(T, camera, finishes) {
    const group = new T.Group();
    group.name = "Field induction gauntlet";
    camera.add(group);
    const g = metalwork(T, group, finishes);
    const glove = 0x303d3e, rubber = 0x192728, metal = 0x83928c, rim = 0xb5bba5;
    const shell = 0x536658, orange = 0xc17a36, cyan = 0x63e4df;
    const cuff = (z, far, r, other, color, sides = 28, finish) => g.rod([0, 0, z], [0, 0, far], r, other, color, sides, finish);
    cuff(0.74, 0.18, 0.153, 0.114, 0x424e42, 28);
    for (let n = 0; n < 7; n++) {
      const z = 0.31 + n * 0.053;
      g.torus([0, 0, z], 0.121 + n * 0.003, 0.007, n % 3 ? 0x3d483d : 0x58604e, [0.018, -0.04, 0]);
    }
    cuff(0.34, 0.25, 0.143, 0.14, rubber);
    cuff(0.31, 0.23, 0.147, 0.144, metal, 28, "alloy");
    cuff(0.29, 0.265, 0.149, 0.149, orange);
    cuff(0.246, 0.032, 0.143, 0.115, shell);
    cuff(0.24, 0.229, 0.145, 0.145, rim, 28, "alloy");
    cuff(0.215, 0.205, 0.141, 0.14, 0x33433e);
    cuff(0.11, 0.075, 0.135, 0.13, rubber);
    cuff(0.094, 0.082, 0.137, 0.134, cyan, 32, "light");
    cuff(0.057, 0.025, 0.124, 0.124, metal, 28, "alloy");
    // Stamped cooling slots and alternating light/dark stitching catch the raking light.
    for (let i = 0; i < 9; i++) {
      const angle = 1.7 + i * 0.25;
      const x = Math.cos(angle), y = Math.sin(angle);
      g.rod([x * 0.132, y * 0.132, 0.121], [x * 0.14, y * 0.14, 0.18], 0.0067, 0.0067, rubber, 7);
      g.rod([x * 0.135, y * 0.135, 0.138], [x * 0.139, y * 0.139, 0.167], 0.0026, 0.0026, metal, 7);
    }
    g.oval([0, -0.012, -0.095], [0.100, 0.061, 0.154], glove);
    // Relaxed spread fingers leave the emitter distinct from a barrel.
    for (let i = 0; i < 4; i++) {
      const x = -0.070 + 0.047 * i, spread = x * 0.19;
      const extended = [0.109, 0.12, 0.11, 0.082][i];
      const joint = [x + spread, -0.025 - i * 0.003, -0.20 - extended * 0.52];
      const tip = [x + spread * 1.7, -0.048 - i * 0.004, -0.20 - extended];
      g.rod([x, 0.004, -0.16], joint, 0.024, 0.021, glove);
      g.rod(joint, tip, 0.021, 0.015, rubber);
      g.oval(joint, [0.022, 0.020, 0.032], glove);
      g.oval(tip, [0.016, 0.016, 0.019], glove);
      g.oval([x, 0.023, -0.171], [0.025, 0.023, 0.040], shell);
      g.oval([x + spread * 0.56, 0.010, -0.209], [0.018, 0.014, 0.023], metal);
    }
    g.rod([-0.076, -0.017, -0.074], [-0.122, -0.04, -0.122], 0.036, 0.027, glove);
    g.rod([-0.122, -0.04, -0.122], [-0.133, -0.057, -0.174], 0.027, 0.022, glove);
    g.oval([-0.132, -0.055, -0.172], [0.023, 0.024, 0.033], glove);
    g.oval([-0.105, -0.006, -0.101], [0.027, 0.026, 0.049], shell, [0, 0.6, 0]);
    g.oval([0, 0.046, -0.083], [0.085, 0.043, 0.114], rubber);
    g.oval([0, 0.057, -0.084], [0.083, 0.041, 0.112], rim);
    g.oval([0, 0.068, -0.087], [0.079, 0.039, 0.107], shell);
    // The wrist-mounted resonator has an exposed ceramic winding and three porcelain clamps.
    const faceAngle = -1.20;
    const ring = (radius, tube, y, z, color, finish) =>
      g.torus([0, y, z], radius, tube, color, [faceAngle, 0, 0], finish);
    g.oval([0, 0.095, -0.088], [0.060, 0.015, 0.060], rubber, [0.34, 0, 0]);
    ring(0.058, 0.009, 0.099, -0.087, metal);
    ring(0.048, 0.0055, 0.104, -0.084, cyan, "light");
    ring(0.038, 0.0030, 0.107, -0.083, 0x5ab7b3, "light");
    g.oval([0, 0.108, -0.084], [0.026, 0.009, 0.026], 0xa8fcdf, [0.33, 0, 0], "light");
    for (const side of [-1, 1]) {
      g.rod([side * 0.052, 0.102, 0.216], [side * 0.050, 0.075, -0.054], 0.012, 0.010, rubber);
      g.rod([side * 0.052, 0.111, 0.209], [side * 0.053, 0.083, 0.036], 0.005, 0.005, rim);
      g.rod([side * 0.074, 0.069, -0.102], [side * 0.061, 0.059, -0.155], 0.011, 0.008, orange);
      for (let i = 0; i < 3; i++) g.oval([side * 0.069, 0.101, 0.134 + 0.035 * i], [0.0055, 0.0045, 0.0055], rim);
    }
    g.box([0, 0.125, 0.147], [0.086, 0.027, 0.117], rubber, [-0.10, 0, 0]);
    g.box([0, 0.141, 0.148], [0.073, 0.012, 0.097], metal, [-0.10, 0, 0]);
    g.box([0, 0.148, 0.149], [0.062, 0.006, 0.077], 0x253b3b, [-0.10, 0, 0]);
    for (let i = 0; i < 4; i++) {
      g.box([-0.01 + i * 0.006, 0.15 + i * 0.0013, 0.121 + i * 0.015], [0.019 + i * 0.008, 0.004, 0.005], cyan, [0, 0, 0], "light");
    }
    g.finish(false);
    group.scale.set(0.78, 0.78, 0.83);
    group.position.set(0.438, -0.389, -0.60);
    group.rotation.set(0.20, 0.29, -0.19);
    group.visible = false;
    return group;
  }

  function particleMap(T, soft) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d");
    const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 31);
    glow.addColorStop(0, "rgba(255,255,255,0.94)");
    glow.addColorStop(soft ? 0.38 : 0.17, soft ? "rgba(255,255,255,0.57)" : "rgba(255,255,255,0.94)");
    glow.addColorStop(soft ? 0.75 : 0.43, "rgba(255,255,255,0.14)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 64, 64);
    if (!soft) {
      ctx.fillStyle = "rgba(255,255,255,.72)";
      ctx.beginPath();
      ctx.moveTo(32, 5); ctx.lineTo(35, 27); ctx.lineTo(46, 32); ctx.lineTo(35, 35);
      ctx.lineTo(32, 55); ctx.lineTo(29, 35); ctx.lineTo(16, 32); ctx.lineTo(29, 28); ctx.closePath(); ctx.fill();
    }
    return new T.CanvasTexture(c);
  }

  function particleCloud(T, scene, count, size, color, map, additive) {
    const geometry = new T.BufferGeometry();
    const data = new Float32Array(count * 3);
    const attribute = new T.BufferAttribute(data, 3);
    attribute.setUsage(T.DynamicDrawUsage);
    geometry.setAttribute("position", attribute);
    const material = new T.PointsMaterial({ color, size, map, transparent: true, depthWrite: false,
      blending: additive ? T.AdditiveBlending : T.NormalBlending, toneMapped: false });
    const points = new T.Points(geometry, material);
    points.frustumCulled = false;
    points.visible = false;
    scene.add(points);
    return { points, material, data, attribute };
  }

  function makeBursts(T, scene, arm) {
    const ringShape = new T.RingGeometry(0.944, 1, 64);
    const rings = Array.from({ length: 4 }, (_, i) => {
      const m = new T.MeshBasicMaterial({ color: i % 2 ? 0xc3ffee : 0x44e6e3, transparent: true,
        side: T.DoubleSide, depthWrite: false, toneMapped: false });
      const ring = new T.Mesh(ringShape, m);
      ring.visible = false;
      scene.add(ring);
      return ring;
    });
    const strandCount = 64, strandData = new Float32Array(strandCount * 3);
    const strandGeometry = new T.BufferGeometry();
    const strandAttribute = new T.BufferAttribute(strandData, 3);
    strandAttribute.setUsage(T.DynamicDrawUsage);
    strandGeometry.setAttribute("position", strandAttribute);
    const strand = new T.Line(strandGeometry, new T.LineBasicMaterial({
      color: 0x96ffee, transparent: true, depthWrite: false, toneMapped: false
    }));
    strand.visible = false;
    strand.frustumCulled = false;
    scene.add(strand);
    const sparks = particleCloud(T, scene, 40, 0.18, 0x8ffff1, particleMap(T, false), true);
    const dust = particleCloud(T, scene, 48, 1.25, 0xc9ad7c, particleMap(T, true), false);
    const origin = new T.Vector3(), target = new T.Vector3(), dir = new T.Vector3();
    const right = new T.Vector3(), up = new T.Vector3(), pos = new T.Vector3();
    const unitZ = new T.Vector3(0, 0, 1), worldUp = new T.Vector3(0, 1, 0);
    const muzzle = new T.Vector3(0, 0.105, -0.18);
    let kind = "", age = 0, length = 0;

    function clear() {
      kind = "";
      for (const mesh of rings) mesh.visible = false;
      strand.visible = false;
      sparks.points.visible = false;
    }
    function pulse(end, type, emitter) {
      clear();
      if (!end || !Number.isFinite(end.x)) return;
      age = 0;
      kind = type;
      if(emitter) origin.copy(emitter);
      else {
        arm.updateWorldMatrix(true, false);
        arm.localToWorld(origin.copy(muzzle));
      }
      target.copy(end);
      length = target.distanceTo(origin);
      if (length < 0.01) { clear(); return; }
      dir.copy(target).sub(origin).normalize();
      right.crossVectors(dir, worldUp);
      if (right.lengthSq() < 0.001) right.set(1, 0, 0);
      right.normalize();
      up.crossVectors(right, dir).normalize();
      for (const mesh of rings) mesh.quaternion.setFromUnitVectors(unitZ, dir);
      advance(0);
    }
    function advance(dt) {
      if (!kind) return;
      age += dt;
      const charm = kind === "charm", endTime = charm ? 2.0 : 0.71;
      if (age >= endTime) { clear(); return; }
      const t = age / endTime;
      for (let i = 0; i < rings.length; i++) {
        const u = (t - i * (charm ? 0.10 : 0.075)) / (charm ? 0.61 : 0.75);
        const mesh = rings[i];
        mesh.visible = u >= 0 && u <= 1;
        if (!mesh.visible) continue;
        if (charm) {
          mesh.position.copy(target).addScaledVector(dir, -0.13 - u * 0.32);
          mesh.position.y += (u - 0.5) * 0.22;
          mesh.quaternion.setFromUnitVectors(unitZ, dir);
          mesh.rotateX(Math.sin(i + t * 1.8) * 0.24);
          mesh.scale.setScalar((0.28 + 1.55 * u) * Math.min(1.45, 0.65 + length * 0.035));
        } else {
          mesh.position.lerpVectors(origin, target, 1 - (1 - u) * (1 - u));
          mesh.scale.setScalar(0.078 + 0.52 * u);
        }
        mesh.material.opacity = (charm ? 0.56 : 0.9) * (1 - smooth(0.38, 1, u));
      }
      strand.visible = !charm && t < 0.63;
      if (strand.visible) {
        const head = Math.min(1, t * 2.45 + 0.08), tail = Math.max(0, head - (0.32 + t * 0.20));
        for (let i = 0; i < strandCount; i++) {
          const u = mix(tail, head, i / (strandCount - 1));
          const a = u * 26 - t * 10, r = (0.012 + u * 0.105) * Math.sin(i / (strandCount - 1) * Math.PI);
          pos.lerpVectors(origin, target, u).addScaledVector(right, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r);
          pos.toArray(strandData, i * 3);
        }
        strandAttribute.needsUpdate = true;
        strand.material.opacity = (1 - t) * 0.90;
      }
      sparks.points.visible = charm;
      if (charm) {
        for (let i = 0; i < sparks.data.length / 3; i++) {
          const a = i * 2.399963 + t * (1.1 + (i % 8) / 16);
          const r = (0.18 + (i % 13) * 0.087) * (0.5 + t);
          const h = Math.sin(i * 5.32) * 0.58 + (0.35 + (i % 9) * 0.12) * t;
          pos.copy(target).addScaledVector(right, Math.cos(a) * r).addScaledVector(dir, Math.sin(a) * r);
          pos.y += h;
          pos.toArray(sparks.data, i * 3);
        }
        sparks.attribute.needsUpdate = true;
        sparks.material.opacity = (1 - smooth(0.44, 1, t)) * 0.87;
      }
    }
    function wash(x, groundY, z, t, strength) {
      dust.points.visible = strength > 0.02;
      if (!dust.points.visible) return;
      const d = dust.data;
      for (let i = 0; i < d.length / 3; i++) {
        const u = (i * 0.61803399 + t * (0.30 + i % 4 * 0.021)) % 1;
        const a = i * 2.399963 + u * 0.25;
        const r = 1.45 + u * (3.6 + i % 6 * 0.28);
        d[i * 3] = x + Math.cos(a) * r;
        d[i * 3 + 1] = groundY + 0.15 + Math.sin(u * Math.PI) * (0.24 + i % 5 * 0.09);
        d[i * 3 + 2] = z + Math.sin(a) * r;
      }
      dust.attribute.needsUpdate = true;
      dust.material.opacity = strength * 0.24;
    }
    return { pulse, advance, wash, clear };
  }

  function makeAudio() {
    let ctx, master, rotorBus, wind, noise, muted = false, suspended = false;
    let desiredRotor = 0, lastRotor = -1, serial = 0;
    function volume() {
      if (master) master.gain.setTargetAtTime(muted || suspended ? 0 : 0.54, ctx.currentTime, 0.035);
    }
    function rotorLevel(level) {
      desiredRotor = clamp(level, 0, 1);
      if (!rotorBus || (Math.abs(lastRotor - desiredRotor) < 0.02 && desiredRotor !== 0)) return;
      if (lastRotor === desiredRotor) return;
      lastRotor = desiredRotor;
      rotorBus.gain.setTargetAtTime(desiredRotor * 0.42, ctx.currentTime, 0.13);
      wind.gain.setTargetAtTime(0.048 + desiredRotor * 0.021, ctx.currentTime, 0.45);
    }
    function disconnectAfter(source, nodes) {
      source.onended = () => { source.disconnect(); for (const node of nodes) node.disconnect(); };
    }
    function unlock() {
      try {
        if (!ctx) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) return;
          ctx = new Context();
          master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
          rotorBus = ctx.createGain(); rotorBus.gain.value = 0; rotorBus.connect(master);
          wind = ctx.createGain(); wind.gain.value = 0.048; wind.connect(master);
          noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
          const samples = noise.getChannelData(0);
          let random = 319, last = 0;
          for (let i = 0; i < samples.length; i++) {
            random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
            const white = random / 2147483648 - 1;
            last = 0.91 * last + 0.09 * white;
            samples[i] = 0.37 * white + 1.8 * last;
          }
          const bed = ctx.createBufferSource(), surf = ctx.createBiquadFilter();
          bed.buffer = noise; bed.loop = true;
          surf.type = "lowpass"; surf.frequency.value = 1150; surf.Q.value = 0.35;
          bed.connect(surf); surf.connect(wind); bed.start();
          const rotorNoise = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
          rotorNoise.buffer = noise; rotorNoise.loop = true;
          filter.type = "lowpass"; filter.frequency.value = 560; filter.Q.value = 0.75;
          const chop = ctx.createGain(); chop.gain.value = 0.46;
          const bladePass = ctx.createOscillator(), depth = ctx.createGain();
          depth.gain.value = 0.37; bladePass.frequency.value = 18.8;
          bladePass.connect(depth); depth.connect(chop.gain);
          rotorNoise.connect(filter); filter.connect(chop); chop.connect(rotorBus);
          rotorNoise.start(0, 1.73); bladePass.start();
          const motor = ctx.createOscillator(), motorLevel = ctx.createGain();
          motor.type = "triangle"; motor.frequency.value = 76; motorLevel.gain.value = 0.16;
          motor.connect(motorLevel); motorLevel.connect(rotorBus); motor.start();
          rotorLevel(desiredRotor);
        }
        volume();
        if (ctx.state === "suspended") {
          const result = ctx.resume();
          if (result && typeof result.catch === "function") result.catch(() => {});
        }
      } catch {
        // Browsers and managed profiles may decline both construction and resume.
        master = rotorBus = wind = null;
      }
    }
    function route(output, pan, nodes) {
      if (typeof ctx.createStereoPanner === "function" && pan) {
        const stereo = ctx.createStereoPanner(); stereo.pan.value = clamp(pan, -0.83, 0.83);
        output.connect(stereo); stereo.connect(master); nodes.push(stereo);
      } else output.connect(master);
    }
    function tone(startHz, endHz, duration, level, wave = "sine", delay = 0, pan = 0) {
      const source = ctx.createOscillator(), envelope = ctx.createGain(), now = ctx.currentTime + delay;
      source.type = wave;
      source.frequency.setValueAtTime(startHz, now);
      source.frequency.exponentialRampToValueAtTime(endHz, now + duration);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(level, now + Math.min(0.033, duration / 3));
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(envelope); const nodes = [envelope]; route(envelope, pan, nodes);
      disconnectAfter(source, nodes);
      source.start(now); source.stop(now + duration + 0.02);
    }
    function rustle(startHz, endHz, duration, level, pan = 0) {
      const source = ctx.createBufferSource(), envelope = ctx.createGain(), filter = ctx.createBiquadFilter();
      const now = ctx.currentTime;
      source.buffer = noise;
      filter.type = "lowpass"; filter.Q.value = 0.63;
      filter.frequency.setValueAtTime(startHz, now);
      filter.frequency.exponentialRampToValueAtTime(endHz, now + duration);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(level, now + 0.024);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(filter); filter.connect(envelope);
      const nodes = [filter, envelope]; route(envelope, pan, nodes);
      disconnectAfter(source, nodes);
      source.start(now, (serial++ * 0.177) % 1.8, duration);
    }
    function sound(kind, pan = 0) {
      if (!master || muted || suspended || ctx.state !== "running") return;
      try {
        switch (kind) {
          case "shot":
            tone(285, 885, 0.29, 0.13, "sine");
            tone(570, 1270, 0.21, 0.033, "triangle", 0.025);
            break;
          case "charm": case "pickup": case "relay": {
            const root = kind === "charm" ? 330 : kind === "pickup" ? 392 : 440;
            tone(root, root * 1.004, 0.57, 0.115, "sine", 0, pan);
            tone(root * 1.5, root * 1.498, 0.71, 0.092, "sine", 0.12, pan);
            if (kind === "charm") tone(root * 2, root * 1.998, 0.76, 0.072, "sine", 0.25, pan);
            break;
          }
          case "bite":
            rustle(940, 210, 0.34, 0.38, pan); tone(125, 65, 0.45, 0.11, "triangle", 0, pan);
            break;
          case "wrong": tone(313, 246, 0.29, 0.075, "sine"); break;
          case "step":
            rustle(1150, 210, 0.17, 0.24, pan); tone(88, 51, 0.12, 0.075);
            break;
          case "call":
            rustle(510, 240, 0.68, 0.20, pan);
            tone(118, 77, 0.85, 0.091, "triangle", 0, pan);
            tone(167, 99, 0.58, 0.049, "triangle", 0.13, pan);
            break;
          case "bird":
            tone(1030, 1690, 0.15, 0.033, "sine", 0, pan);
            tone(1570, 1120, 0.21, 0.024, "sine", 0.20, pan);
            break;
        }
      } catch { /* Audio cannot interrupt an expedition. */ }
    }
    return {
      unlock, sound, rotorLevel,
      setMuted(value) { muted = !!value; volume(); },
      suspend(value) { suspended = !!value; volume(); }
    };
  }

  island.makeEquipment = function makeEquipment(T, scene, camera, park) {
    if (!camera.parent) scene.add(camera);
    const finishes = {
      paint: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, metalness: 0.18, side: T.DoubleSide, emissive: 0x0a100f }),
      alloy: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.36, side: T.DoubleSide, emissive: 0x0b100e }),
      light: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: T.DoubleSide }),
      glass: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.20, metalness: 0.16, transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide })
    };
    const deck = makeFlightDeck(T,camera), heli = makeAircraft(T,scene), arm = makeGauntlet(T, camera, finishes);
    park.setAircraftShell?.(heli.group);
    const armRest = arm.position.clone(), wristRest = arm.rotation.clone();
    const bursts = makeBursts(T, scene, arm), audio = makeAudio();
    const pad = new T.Vector3(6, park.ground(6, 50), 50), exit = new T.Vector3(0, park.ground(0, 48) + 1.35, 48);
    const stops = [
      [0, -43, 26.7, 162], [3.6, -32, 25.4, 128], [7.7, -16.5, 18.7, 94],
      [11.3, 0.8, 10.2, 69], [13.4, 5.0, 5.2, 56.3], [15.1, 6, 1.3, 50.7],
      [16.25, 6, 0.035, 50], [18, 6, 0.035, 50]
    ];
    const at = new T.Vector3(), ahead = new T.Vector3(), aim = new T.Vector3(), seat = new T.Vector3();
    const lastPosition = new T.Vector3(), cameraRight = new T.Vector3(), audioDir = new T.Vector3();
    const up = new T.Vector3(0, 1, 0);
    let rotorAngle = 0, spool = 0, clock = 0, gait = 0, walkBlend = 0, charge = 0, flinch = 0;
    let flying = false, suspended = false, birdClock = 0, birdCount = 0, stepClock = 0;

    function path(seconds, out) {
      const t = clamp(seconds, 0, 18);
      let i = 0;
      while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
      const p = stops[i], q = stops[i + 1];
      const a = stops[Math.max(i - 1, 0)], b = stops[Math.min(i + 2, stops.length - 1)];
      const d = q[0] - p[0], f = (t - p[0]) / d, f2 = f * f, f3 = f2 * f;
      const value = key => {
        const before = (q[key] - a[key]) / (q[0] - a[0]) * d;
        const after = (b[key] - p[key]) / (b[0] - p[0]) * d;
        return (2 * f3 - 3 * f2 + 1) * p[key] + (f3 - 2 * f2 + f) * before +
          (-2 * f3 + 3 * f2) * q[key] + (f3 - f2) * after;
      };
      return out.set(value(1), pad.y + Math.max(0.035, value(2)), value(3));
    }
    function spin(angle) {
      rotorAngle = angle % TAU;
      heli.rotor.rotation.y = rotorAngle;
      heli.tailRotor.rotation.x = angle * 3.3;
    }
    function parkHeli() {
      deck.group.visible=false;heli.group.visible=true;
      heli.group.position.copy(pad);
      heli.group.position.y += 0.054;
      heli.group.rotation.set(0, 0, 0);
    }
    function arrival(seconds) {
      const t = clamp(seconds, 0, 18);
      flying = true;
      deck.group.visible=false;heli.group.visible=true;
      arm.visible = false;
      path(t, at); path(Math.min(16.15, t + 0.10), ahead);
      const yaw = t < 15.65 ? Math.atan2(at.x - ahead.x, at.z - ahead.z) * (1 - smooth(12.3, 15.65, t)) : 0;
      const airborne = 1 - smooth(13.6, 16.25, t);
      heli.group.position.copy(at);
      heli.group.rotation.set(0.032 * airborne, yaw, -0.043 * Math.sin(t * 0.32) * airborne, "YXZ");
      spin(t * 26.2 + Math.max(0, t - 15.8) * -1.8);
      audio.rotorLevel(0.92 - smooth(15, 18, t) * 0.22);
      bursts.wash(at.x, pad.y, at.z, t, smooth(12.8, 14.75, t) * (1 - smooth(16.2, 18.4, t)));

      const board = smooth(2.65, 9.4, t);
      seat.set(mix(-4.9, -1.43, board), mix(3.70, 2.07, board), mix(9.3, 0.65, board));
      seat.applyAxisAngle(up, yaw).add(at);
      const stepOff = smooth(15.8, 18, t);
      camera.position.copy(seat).lerp(exit, stepOff);
      // Keep the shore, gate and distant valley in view as the aircraft banks and settles.
      const sight = smooth(1, 13, t);
      aim.set(mix(-23, 0, sight), pad.y + mix(2.8, 2.1, sight), mix(-14, -43, sight));
      aim.sub(camera.position).normalize().lerp(ahead.set(0, 0, -1), stepOff).normalize().add(camera.position);
      camera.up.set(0, 1, 0);
      camera.lookAt(aim);
      lastPosition.copy(camera.position);
    }
    function land() {
      spool = flying ? 1 : 0;
      flying = false;
      parkHeli();
      bursts.wash(0, 0, 0, 0, 0);
      audio.rotorLevel(spool * 0.62);
      lastPosition.copy(camera.position);
    }
    function flightPose(pose,mode,dt,speed){
      flying=false;
      const piloting=mode!=="foot",ground=park.ground(pose.x,pose.z);
      deck.group.visible=piloting;heli.group.visible=!piloting;
      // The concrete pad and its painted surface sit 5.2 cm above the soil sampler.
      const onApron=Math.hypot(pose.x-2,pose.z-48)<9.7;
      heli.group.position.set(pose.x,pose.y+(onApron?.054*(1-smooth(.05,1,pose.y-ground)):0),pose.z);
      heli.group.rotation.set(0,pose.yaw,0,"YXZ");
      if(!piloting){spool=0;audio.rotorLevel(0);bursts.wash(0,0,0,0,0);return;}
      arm.visible=false;clock+=dt;
      spool=Math.min(1,spool+dt*1.8);spin(rotorAngle+dt*(21+speed*.18)*spool);
      audio.rotorLevel(spool*(mode==="boarded"?.44:.72+speed*.009));
      deck.update(pose.y-ground,speed);
      seat.set(.38,1.93,-1.68).applyAxisAngle(up,pose.yaw);
      camera.position.copy(heli.group.position).add(seat);
      camera.rotation.set(pose.pitch,pose.yaw,0,"YXZ");camera.updateMatrixWorld();
      bursts.wash(pose.x,ground,pose.z,clock,spool*(1-smooth(.8,4.8,pose.y-ground))*.62);
      lastPosition.copy(camera.position);
    }
    function reset() {
      flying = false; spool = charge = flinch = stepClock = birdClock = birdCount = 0;
      clock = gait = walkBlend = 0; arm.visible = false;
      bursts.clear(); bursts.wash(0, 0, 0, 0, 0);
      parkHeli(); spin(0.38); audio.rotorLevel(0);
      lastPosition.copy(camera.position);
    }
    function update(dt, time, status = {}) {
      if (suspended) return;
      dt = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.14);
      clock += dt;
      bursts.advance(dt);
      if (flying) return;
      if (spool > 0) {
        spool = Math.max(0, spool - dt * 0.29);
        spin(rotorAngle + dt * 24.4 * spool);
        audio.rotorLevel(spool * 0.62);
      }
      heli.group.visible=heli.group.position.distanceToSquared(camera.position)<145*145;
      const looking = status.phase === "exploring" || status.phase === "explore";
      const moving = !!status.walking && looking;
      walkBlend += ((moving ? 1 : 0) - walkBlend) * Math.min(1, dt * 7);
      gait += dt * (moving ? 9.6 : 2.2);
      charge = Math.max(0, charge - dt * 2.75);
      flinch = Math.max(0, flinch - dt * 2.4);
      if (arm.visible) {
        const aimed = status.aimed ? 1 : 0;
        arm.position.set(armRest.x + Math.sin(gait) * 0.007 * walkBlend - aimed * 0.004,
          armRest.y + Math.cos(gait * 2) * 0.006 * walkBlend + 0.0023 * Math.sin(clock * 1.7) - flinch * 0.026,
          armRest.z + charge * 0.016);
        arm.rotation.set(wristRest.x + walkBlend * 0.018 * Math.cos(gait) - charge * 0.028 - flinch * 0.064,
          wristRest.y + 0.012 * walkBlend * Math.sin(gait), wristRest.z - flinch * 0.055);
      }
      if (moving) {
        stepClock += dt;
        if (stepClock > 0.46 && camera.position.distanceToSquared(lastPosition) > 0.00002) {
          stepClock = 0;
          audio.sound("step", Math.sin(gait) * 0.20);
        }
      } else stepClock = 0.24;
      if (looking) {
        birdClock += dt;
        if (birdClock > 8.5 + (birdCount % 3) * 3.2) {
          birdClock = 0; birdCount++;
          audio.sound("bird", Math.sin(birdCount * 2.67) * 0.76);
        }
      }
      lastPosition.copy(camera.position);
    }
    function sound(kind, position) {
      if (kind === "bite") flinch = 1;
      let pan = 0;
      if (position && Number.isFinite(position.x)) {
        cameraRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
        pan = cameraRight.dot(audioDir.copy(position).sub(camera.position).normalize());
      }
      audio.sound(kind, pan);
    }
    reset();
    return {
      arrival, land, update, sound, reset, flightPose,
      showArm(visible) { arm.visible = !!visible; },
      pulse(target, kind, emitter) { charge = 1; bursts.pulse(target, kind, emitter); },
      unlockAudio: audio.unlock, setMuted: audio.setMuted,
      suspend(value) { suspended = !!value; audio.suspend(value); }
    };
  };
})();
