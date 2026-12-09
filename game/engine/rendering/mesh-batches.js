window.DinoIsland.createMeshBatches = function (world) {
  "use strict";
  function emit(geom, mat, color, detail) {
    if(world.omitPlant) return;
    world.transform.updateMatrix();
    if(world.captureHome || world.capturePlant){
      if(!geom.boundingBox)geom.computeBoundingBox();
      world.partBounds.copy(geom.boundingBox).applyMatrix4(world.transform.matrix);
      if(world.captureHome)world.homeAir.push(world.partBounds.clone());else world.plantBounds.union(world.partBounds);
    }
    const key = geom.id + "|" + mat.id + "|" + (detail ? "fine" : "");
    if (!world.batches.has(key)) world.batches.set(key, {geom, mat, matrices: [], colors: [], detail});
    const batch = world.batches.get(key);
    batch.matrices.push(world.transform.matrix.clone());
    batch.colors.push(new world.T.Color(color));
  }

  function part(geom, mat, color, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, detail = false) {
    world.transform.position.set(x, y, z); world.transform.scale.set(sx, sy, sz);
    world.transform.rotation.set(rx, ry, rz, "YXZ");
    emit(geom, mat, color, detail);
  }

  function box(x, y, z, w, h, d, color, az = 0, ax = 0, rz = 0, mat = world.surface) {
    part(world.solidGeo.box, mat, color, x, y, z, w, h, d, ax, az, rz);
  }

  function rod(a, b, radius, color, geom = world.solidGeo.fine, mat = world.surface) {
    world.direction.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const len = world.direction.length();
    world.transform.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    world.transform.scale.set(radius, len, radius);
    world.transform.quaternion.setFromUnitVectors(world.up, world.direction.normalize());
    emit(geom, mat, color, false);
  }

  function finishBatches() {
    for (const {geom, mat, matrices, colors, detail} of world.batches.values()) {
      const mesh = new world.T.InstancedMesh(geom, mat, matrices.length);
      for (let i = 0; i < matrices.length; i++) {
        mesh.setMatrixAt(i, matrices[i]); mesh.setColorAt(i, colors[i]);
      }
      mesh.computeBoundingSphere();
      mesh.castShadow = !detail && (mat.userData.parkCast || mat === world.surface || mat === world.rough || mat === world.mineral || mat === world.bark ||
        mat === world.crownMat || mat === world.crownSurface || (mat === world.leaf && geom !== world.grass && geom !== world.reeds));
      mesh.receiveShadow = !mat.transparent;
      if ((mat === world.leaf && (geom === world.banana || geom === world.fern || geom === world.palmFrond || geom === world.reeds))
        || mat === world.bark || mat === world.figBark || mat === world.mineral
        || mat === world.crownSurface || mat === world.crownMat) world.portraitBatches.push(mesh);
      world.layer.add(mesh);
      if (detail) world.detailedBatches.push(mesh);
    }
    world.batches.clear();
  }
  return {part, box, rod, finishBatches};
};
