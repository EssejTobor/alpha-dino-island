(() => {
  "use strict";
  const TAU = window.DinoIsland.geometryMath.TAU;
  const mix = window.DinoIsland.geometryMath.mix;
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
  window.DinoIsland.metalwork = metalwork;
})();
