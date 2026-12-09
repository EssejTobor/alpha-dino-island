window.DinoIsland.createSightLines = function (world) {
  "use strict";
  function buildPortraitIndex() {
    world.portraitCells = new Map();
    const masks = new Map();
    for (const mesh of world.portraitBatches) {
      const geometry = mesh.geometry;
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      mesh.updateWorldMatrix(true,false);
      const mat = mesh.material;
      let mask;
      if (mat.alphaTest > 0 && mat.map) {
        const map = mat.map;
        if (!masks.has(map)) {
          const canvas = map.image;
          map.updateMatrix();
          masks.set(map,canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height));
        }
        mask = masks.get(map);
      }
      const count = mesh.isInstancedMesh ? mesh.count : 1;
      for (let i = 0; i < count; i++) {
        const matrix = new world.T.Matrix4();
        if (mesh.isInstancedMesh) {mesh.getMatrixAt(i,matrix); matrix.premultiply(mesh.matrixWorld);}
        else matrix.copy(mesh.matrixWorld);
        const bounds = geometry.boundingBox.clone().applyMatrix4(matrix);
        const item = {mesh, geometry, material:mat, matrix, bounds, mask};
        for (let a = Math.floor(bounds.min.x / 12); a <= Math.floor(bounds.max.x / 12); a++) {
          for (let b = Math.floor(bounds.min.z / 12); b <= Math.floor(bounds.max.z / 12); b++) {
            const k = world.cellKey(a,b);
            if (!world.portraitCells.has(k)) world.portraitCells.set(k,[]);
            world.portraitCells.get(k).push(item);
          }
        }
      }
    }
    world.portraitBatches.length = 0;
  }

  function drawnLeaf(ob,hit) {
    // A crown card has transparent gaps between its leaves. Sample the same cutout as the renderer.
    const uv = ob.material.map.transformUv(world.portraitUV.copy(hit.uv));
    const {width,height,data} = ob.mask;
    const u = world.clamp(uv.x * width - .5,0,width - 1), v = world.clamp(uv.y * height - .5,0,height - 1);
    const x = Math.floor(u), y = Math.floor(v), xx = Math.min(x + 1,width - 1), yy = Math.min(y + 1,height - 1);
    const alpha = (px,py) => data[(py * width + px) * 4 + 3];
    return world.mix(world.mix(alpha(x,y),alpha(xx,y),u-x),world.mix(alpha(x,yy),alpha(xx,yy),u-x),v-y) >= ob.material.alphaTest * 255;
  }

  function portraitClear(from,to) {
    if (!world.clearSight(from,to)) return false;
    if (!world.portraitCells) buildPortraitIndex();
    world.portraitRay.ray.origin.copy(from);
    const dir = world.portraitRay.ray.direction.subVectors(to,from), distance = dir.length();
    if (distance < .001) return true;
    dir.multiplyScalar(1 / distance); world.portraitRay.near = 0; world.portraitRay.far = distance;
    world.portraitSegment.min.copy(from).min(to); world.portraitSegment.max.copy(from).max(to);
    const seen = new Set();
    for (let a = Math.floor(world.portraitSegment.min.x / 12); a <= Math.floor(world.portraitSegment.max.x / 12); a++) {
      for (let b = Math.floor(world.portraitSegment.min.z / 12); b <= Math.floor(world.portraitSegment.max.z / 12); b++) {
        const cell = world.portraitCells.get(world.cellKey(a,b)); if (!cell) continue;
        for (const ob of cell) {
          if (seen.has(ob)) continue; seen.add(ob);
          if (!ob.mesh.visible || !world.portraitSegment.intersectsBox(ob.bounds) || !world.portraitRay.ray.intersectsBox(ob.bounds)) continue;
          world.portraitProbe.geometry = ob.geometry; world.portraitProbe.material = ob.material;
          world.portraitProbe.matrixWorld.copy(ob.matrix); world.portraitHits.length = 0;
          world.portraitProbe.raycast(world.portraitRay,world.portraitHits);
          if (world.portraitHits.length && (!ob.mask || world.portraitHits.some(hit => drawnLeaf(ob,hit)))) return false;
        }
      }
    }
    return true;
  }
  return {portraitClear};
};
