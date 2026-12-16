window.DinoIsland.createGround = function (world) {
  "use strict";
  function groundColor(x,z,y){
      const shade=world.noise(x*.17,z*.17),cover=world.terrain.cover(x,z);
      world.tint.copy(world.palette.meadow).lerp(world.palette.forest,cover*.92)
        .lerp(world.palette.ridge,world.smooth(3.4,7.2,y)*.8)
        .lerp(world.palette.mud,world.smooth(7,2,Math.abs(z-world.terrain.riverAt(x))))
        .lerp(world.palette.beach,world.smooth(13,1.5,world.terrain.coastAt(x)-z))
        .lerp(world.palette.path,world.smooth(3.3,1.6,world.terrain.trail(x,z)+(shade-.5)*1.1));
      world.tint.multiplyScalar(.82+.3*shade);
      if ((z>world.terrain.coastAt(x) || world.terrain.inBasin(x,z)) && y<world.terrain.surface(x,z)) {
        const sandbars = .5+.5*Math.sin(z*1.16 + x*.7 + 2.2*Math.sin(x*.31) + 1.8*Math.sin(z*.41));
        world.tint.multiplyScalar(.79+.28*sandbars+.17*shade);
      }
  }

  function makeBed(tile) {
    const pos=[], uv=[], colors=[], normals=[], indices=[], h=tile.heights;
    for(let j=0;j<=world.intervals;j++) for(let i=0;i<=world.intervals;i++){
      const x=tile.cx*world.tileSize+i*world.gridStep,z=tile.cz*world.tileSize+j*world.gridStep,y=world.terrain.height(x,z);
      const k=j*(world.intervals+1)+i;
      h[k]=y;pos.push(x,y,z);uv.push(x*.46,z*.46);
      const nx=world.terrain.height(x-.75,z)-world.terrain.height(x+.75,z),nz=world.terrain.height(x,z-.75)-world.terrain.height(x,z+.75);
      const norm=Math.hypot(nx,1.5,nz);
      normals.push(nx/norm,1.5/norm,nz/norm);
      groundColor(x,z,y);colors.push(world.tint.r,world.tint.g,world.tint.b);
      if(i<world.intervals && j<world.intervals){const c=k+world.intervals+1;indices.push(k,c,k+1,k+1,c,c+1);}
    }
    const geom=new world.T.BufferGeometry();
    geom.setAttribute("position",new world.T.Float32BufferAttribute(pos,3));
    geom.setAttribute("normal",new world.T.Float32BufferAttribute(normals,3));
    geom.setAttribute("uv",new world.T.Float32BufferAttribute(uv,2));
    geom.setAttribute("color",new world.T.Float32BufferAttribute(colors,3));geom.setIndex(indices);geom.computeBoundingSphere();
    const mesh=new world.T.Mesh(geom,world.bedMaterial);mesh.name="Ground "+tile.key;mesh.receiveShadow=true;tile.group.add(mesh);
    return geom;
  }

  function soilHeight(x,z){
    const cx=Math.floor(x/world.tileSize),cz=Math.floor(z/world.tileSize);
    const tile=world.chunks.get(cx+","+cz);
    if(!tile) return world.terrain.soil(x,z);
    // A step just below zero can round to the last vertex of the previous
    // tile. Sample the last cell at its far edge, never beyond its vertices.
    const tx=(x-cx*world.tileSize)/world.gridStep,tz=(z-cz*world.tileSize)/world.gridStep;
    const i=Math.min(world.intervals-1,Math.floor(tx)),j=Math.min(world.intervals-1,Math.floor(tz));
    const u=tx-i,v=tz-j,k=j*(world.intervals+1)+i,h=tile.heights;
    const b=h[k+1],c=h[k+world.intervals+1];
    if(u+v<1)return h[k]+(b-h[k])*u+(c-h[k])*v;
    const d=h[k+world.intervals+2];return d+(c-d)*(1-u)+(b-d)*(1-v);
  }

  function ground(x,z){
    const bed=soilHeight(x,z);
    if(world.onDeck(world.tideBridge,x,z))return Math.max(bed,world.tideBridge.y);
    for(const deck of world.decks) if(world.onDeck(deck,x,z))return Math.max(bed,deck.y);
    return bed;
  }

  function block(x, z, w, d, bottom, top, angle = 0, sight = true, walk = true) {
    world.boxes.push({x, z, hw: w / 2, hd: d / 2, c: Math.cos(angle), s: Math.sin(angle),
      bound: Math.hypot(w, d) / 2, bottom, top, sight, walk});
  }

  function circle(x, z, r, bottom, top, sight = true, rock = false) {
    if(!world.omitPlant)world.obstacles.push({x, z, r, bottom, top, sight, rock});
  }

  function indexSolids() {
    // Walking and animal steering only need nearby solids. Expand each bin to cover the largest indexed querying radius.
    world.solidCells = new Map();
    for (const kind of ["boxes", "obstacles"]) for (const ob of world.allSolids[kind]) {
      if (ob.walk === false) continue;
      const reach = (ob.bound ?? ob.r) + 3;
      for (let i = Math.floor((ob.x - reach) / 12); i <= Math.floor((ob.x + reach) / 12); i++) {
        for (let j = Math.floor((ob.z - reach) / 12); j <= Math.floor((ob.z + reach) / 12); j++) {
          const key = world.cellKey(i,j);
          if (!world.solidCells.has(key)) world.solidCells.set(key, {boxes: [], obstacles: []});
          world.solidCells.get(key)[kind].push(ob);
        }
      }
    }
  }

  function supportHeight(x, z, radius, fixed, feet, floor) {
    const items = fixed || (world.solidCells && radius <= 3 ? world.solidCells.get(world.cellKey(Math.floor(x / 12), Math.floor(z / 12))) || world.emptyCell : world.allSolids);
    for (const ob of items.boxes) {
      const dx = x - ob.x, dz = z - ob.z;
      if (ob.walk === false || Math.abs(dx) > ob.bound + radius || Math.abs(dz) > ob.bound + radius) continue;
      const u = Math.abs(dx * ob.c - dz * ob.s) - ob.hw;
      const v = Math.abs(dx * ob.s + dz * ob.c) - ob.hd;
      if (u <= radius && v <= radius && Math.hypot(Math.max(0, u), Math.max(0, v)) <= radius) return null;
    }
    for (const ob of items.obstacles) {
      if ((x - ob.x) ** 2 + (z - ob.z) ** 2 >= (radius + ob.r) ** 2) continue;
      if (!ob.rock || feet < ob.top) return null;
      floor = Math.max(floor, ob.top);
    }
    return floor;
  }

  // Let walkers wade across inland channels without raising the actual bed
  // used by the submarine. Beyond the coast they need the bottom or a deck.
  const wadingDepth=.55;
  function playerGround(x,z){
    return Math.max(ground(x,z),world.terrain.surface(x,z)-wadingDepth);
  }
  function footing(x,z,wading,clearance){
    const y=ground(x,z),water=world.terrain.surface(x,z);
    if(!wading)return y<water+clearance?null:y;
    if(y>=water-wadingDepth)return y;
    return z>world.terrain.coastAt(x)?null:water-wadingDepth;
  }
  function onDeck(x,z){
    return world.onDeck(world.tideBridge,x,z) || world.decks.some(deck=>world.onDeck(deck,x,z));
  }
  function walkingSurface(x, z, radius, feet, fixed, wading=true) {
    const y=footing(x,z,wading,.22);
    if(y===null)return null;
    if(!fixed && world.parkedAircraft){
      const p=world.parkedAircraft,dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
      if(Math.abs(dx*c-dz*s)<1.37+radius && Math.abs(dx*s+dz*c)<2.65+radius) return null;
    }
    // Submerged stones below the wading floor can't block a step.
    if(wading && y<world.terrain.surface(x,z))feet=Math.max(feet,y);
    const floor = supportHeight(x, z, radius, fixed, feet, y);
    if (floor === null) return null;
    for (const [dx, dz] of [[radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
      const px=x+dx,pz=z+dz,h=footing(px,pz,wading,.14);
      if(h===null)return null;
      if(Math.abs(h-y)>radius*.86+.18){
        // Climb the steep banks but never step sideways up onto a bridge.
        if(!wading || !world.terrain.onBank(x,z) || onDeck(x,z) || onDeck(px,pz))return null;
      }
    }
    return floor;
  }

  function walkable(x, z, radius = .38, fixed) {
    return walkingSurface(x, z, radius, -Infinity, fixed, false) !== null;
  }

  function clearSight(from, to) {
    if(world.hullBlocks(from,to) || world.subBlocks(from,to))return false;
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
    // Intersect solid volumes only between the endpoints. Relay lenses sit in front of their housings.
    const near = .018, far = .965, len2 = dx * dx + dz * dz;
    const xmin = Math.min(from.x,to.x), xmax = Math.max(from.x,to.x), zmin = Math.min(from.z,to.z), zmax = Math.max(from.z,to.z);
    const ymin = Math.min(from.y,to.y), ymax = Math.max(from.y,to.y);
    for (const ob of world.boxes) {
      if (!ob.sight || ob.x + ob.bound < xmin || ob.x - ob.bound > xmax || ob.z + ob.bound < zmin || ob.z - ob.bound > zmax || ob.top < ymin || ob.bottom > ymax) continue;
      const x = from.x - ob.x, z = from.z - ob.z;
      let lo = near, hi = far;
      const axes = [[x * ob.c - z * ob.s, dx * ob.c - dz * ob.s, -ob.hw, ob.hw],
        [x * ob.s + z * ob.c, dx * ob.s + dz * ob.c, -ob.hd, ob.hd],
        [from.y, dy, ob.bottom, ob.top]];
      for (const [origin, ray, min, max] of axes) {
        if (Math.abs(ray) < .00001) { if (origin < min || origin > max) { lo = 2; break; } }
        else {
          const a = (min - origin) / ray, b = (max - origin) / ray;
          lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b));
          if (lo > hi) break;
        }
      }
      if (lo <= hi) return false;
    }
    if (len2 > .001) for (const ob of world.obstacles) {
      if (!ob.sight || ob.x + ob.r < xmin || ob.x - ob.r > xmax || ob.z + ob.r < zmin || ob.z - ob.r > zmax || ob.top < ymin || ob.bottom > ymax) continue;
      const t = world.clamp(((ob.x - from.x) * dx + (ob.z - from.z) * dz) / len2, near, far);
      const y = from.y + dy * t;
      if (y < ob.bottom || y > ob.top) continue;
      if ((from.x + dx * t - ob.x) ** 2 + (from.z + dz * t - ob.z) ** 2 < ob.r ** 2) return false;
    }
    const steps = Math.ceil(Math.sqrt(len2) / 1.45);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const x=from.x+dx*t,z=from.z+dz*t,y=from.y+dy*t;
      const bed=world.onDeck(world.tideBridge,x,z) && y<world.tideBridge.y-.54?soilHeight(x,z):ground(x,z);
      if(y<bed+.04)return false;
    }
    return true;
  }
  return {groundColor, makeBed, soilHeight, ground, playerGround, block, circle, indexSolids, walkable, walkingSurface, clearSight};
};
