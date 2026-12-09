(() => {
  "use strict";
  const smooth = window.DinoIsland.geometryMath.smooth;
  const mix = window.DinoIsland.geometryMath.mix;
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
  window.DinoIsland.makeBursts = makeBursts;
})();
