/* The playable reserve, in metres. Every visible asset is drawn or built locally. */
(() => {
  "use strict";
  const island = window.DinoIsland ||= {};
  const TAU = Math.PI * 2;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const mix = (a, b, t) => a + (b - a) * t;
  function smooth(a, b, n) {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function lattice(x, z) {
    let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z);
    const fx = smooth(0, 1, x - ix), fz = smooth(0, 1, z - iz);
    return mix(mix(lattice(ix, iz), lattice(ix + 1, iz), fx),
      mix(lattice(ix, iz + 1), lattice(ix + 1, iz + 1), fx), fz);
  }
  function tileNoise(u, v, cells, seed) {
    const x = u * cells, z = v * cells, ix = Math.floor(x), iz = Math.floor(z);
    const fx = smooth(0, 1, x - ix), fz = smooth(0, 1, z - iz);
    const sample = (a, b) => lattice((a % cells + cells) % cells + seed, (b % cells + cells) % cells + seed * 3);
    return mix(mix(sample(ix, iz), sample(ix + 1, iz), fx), mix(sample(ix, iz + 1), sample(ix + 1, iz + 1), fx), fz);
  }
  function segment(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az, len2 = dx * dx + dz * dz, len = Math.sqrt(len2);
    return {ax, az, bx, bz, dx, dz, len2, len, nx: -dz / len, nz: dx / len,
      minX: Math.min(ax, bx), maxX: Math.max(ax, bx), minZ: Math.min(az, bz), maxZ: Math.max(az, bz)};
  }
  function along(s, x, z) { return ((x - s.ax) * s.dx + (z - s.az) * s.dz) / s.len2; }
  function segmentDistance(s, x, z) {
    const t = clamp(along(s, x, z), 0, 1);
    return Math.hypot(x - s.ax - t * s.dx, z - s.az - t * s.dz);
  }
  const points = coords => coords.map(([x, z]) => ({x, z}));
  const habitats = {
    rex: points([[-23, -16], [-34, -24], [-21, -27]]),
    raptor: points([[0, 38], [12, 21], [19, 12], [-9, 22]]),
    spino: points([[47, -10], [50, -17], [47, -23]]),
    carno: points([[26, -25], [21, -12], [32, -26]]),
    trike: points([[-25, 5], [-18, -4], [-29, -10]]),
    stego: points([[-20, -47], [-11, -44], [-29, -41]]),
    anky: points([[15, 7], [19, -4], [24, 5]]),
    brachio: points([[6, -54], [14, -52], [8, -62]]),
    deltaHerd: points([[-40, -97], [-30, -97], [-26, -111], [-37, -115], [-19, -110]]),
    deltaRidge: points([[47, -87], [52, -95], [60, -83], [51, -78]]),
    passShelf: points([[-74, -88], [-77, -96], [-83, -93], [-85, -84]]),
    passFern: points([[-94, -68], [-102, -64], [-110, -72], [-99, -57]]),
    forestClearing: points([[-148, -123], [-156, -120], [-159, -133], [-146, -133]]),
    forestCanopy: points([[-184, -126], [-193, -129], [-192, -137], [-181, -138]])
  };
  const relays = [
    {id: "camp-relay", x: -5, z: 45, height: 1.56},
    {id: "plaza-relay", x: -30, z: 8.5, height: 1.56},
    {id: "marsh-relay", x: 41, z: 9, height: 1.56}
  ];
  const supplies = points([[-15, 37], [-29, 10.8], [-40, -17], [-12, -52],
    [26, -36], [45, 4], [24, 21], [9, -21]]).map((p, i) => ({...p, id: i ? "supply-site-" + (i + 1) : "ranger-cache"}));
  function onDeck(s, x, z) {
    if (x < s.minX - 2.3 || x > s.maxX + 2.3 || z < s.minZ - 2.3 || z > s.maxZ + 2.3) return false;
    const t = along(s, x, z);
    return t >= 0 && t <= 1 && Math.abs((x - s.ax) * s.nx + (z - s.az) * s.nz) <= s.width / 2;
  }
  const decks = [{...segment(0,-26,0,-6),width:4.6,y:1.52},{...segment(19,59,19,73),width:3.3,y:1.48}];
  const isSafe = (x,z) => ((x+2)/17)**2+((z-50)/11.3)**2<1;
  const allPlaces=[{name:"Beach Base",x:0,z:48},{name:"Visitor Center",x:-29,z:44},
    {name:"Submarine Berth",x:19,z:71},{name:"Fern River",x:0,z:-16}];
  const map=island.parkMap={bounds:{},regions:[],landmarks:[],trails:[],shorelines:[]};
  island.makePark = function makePark(T, scene, seed = 1) {
    let terrain = island.makeSafariTerrain(seed);
    function bridgeDeck(){
      const p=terrain.watershed.bridge;
      return {...segment(p.x-21,p.z,p.x+21,p.z),width:4.6,y:2.6};
    }
    let tideBridge=bridgeDeck(),tileSigns=null;
    let rand = random(0xadc781);
    const range = (a, b) => mix(a, b, rand());
    const choose = values => values[Math.floor(rand() * values.length)];
    let layer = new T.Group();
    layer.name = "Alpha reserve";
    scene.add(layer);
    const waterY = -.48;
    const obstacles = [];
    const boxes = [];
    const allSolids = {boxes, obstacles}, emptyCell = {boxes: [], obstacles: []};
    let solidCells;
    const relayHeads = [];
    const waterUniform = {value: 0};
    const dynamicGroups = [];
    const detailedBatches = [];
    const backdrop=[];
    let sea, skyDome, submerged = false;
    let sunLight;
    function texture(width, height, draw, repeat = false) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      draw(ctx, width, height);
      const tex = new T.CanvasTexture(canvas);
      tex.colorSpace = T.SRGBColorSpace;
      if (repeat) {
        tex.wrapS = tex.wrapT = T.RepeatWrapping;
        tex.anisotropy = 4;
      }
      return tex;
    }
    const stoneGrain = texture(256, 256, (ctx, w, h) => {
      const pixels = ctx.createImageData(w, h);
      const rng = random(34);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const k = (i + j * w) * 4;
        const u = i / w, v = j / h;
        const n = 181 + 40 * rng() + 24 * tileNoise(u, v, 7, 85) + 23 * tileNoise(u, v, 26, 27);
        pixels.data[k] = n; pixels.data[k + 1] = n; pixels.data[k + 2] = n - 3; pixels.data[k + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
      for (let i = 0; i < 2300; i++) {
        const x = rng() * w, y = rng() * h, size = .4 + rng() ** 2 * 2;
        ctx.fillStyle = i % 2 ? "rgba(45,45,34,.2)" : "rgba(255,252,220,.5)";
        ctx.beginPath(); ctx.ellipse(x, y, size * 1.6, size * .65, rng() * 3, 0, TAU); ctx.fill();
      }
    }, true);
    const cliffGrain = texture(256, 256, (ctx, w, h) => {
      const im = ctx.createImageData(w, h), rng = random(108);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = x / w, v = y / h, broad = tileNoise(u, v, 5, 84);
        const fault = tileNoise(u + broad * .065, v + broad * .05, 13, 47);
        const chip = tileNoise(u, v, 28, 66), moss = smooth(.51, .76, broad + chip * .09);
        const seam = (1 - smooth(.014, .060, Math.abs(fault - .48))) * 40;
        const lit = 124 + 70 * broad + 51 * chip + 16 * rng() - seam, k = (y * w + x) * 4;
        im.data[k] = lit + 9 * (1 - moss); im.data[k + 1] = lit + 8 * moss;
        im.data[k + 2] = lit - 9 * moss; im.data[k + 3] = 255;
      }
      ctx.putImageData(im, 0, 0);
    }, true);
    const barkMap = texture(96, 256, (ctx, w, h) => {
      const rng = random(91);
      ctx.fillStyle = "#c5c2b3"; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        const x = rng() * w, y = rng() * h;
        ctx.fillStyle = i % 3 ? "rgba(55,62,44,.27)" : "rgba(245,248,201,.53)";
        ctx.fillRect(x, y, .5 + rng() * 2, 2 + rng() * 24);
      }
      for (let y = 0; y < h; y += 14) {
        ctx.strokeStyle = "rgba(66,60,40,.36)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(w / 2, y + 4, w, y); ctx.stroke();
      }
    }, true);
    const surface = new T.MeshLambertMaterial({color: 0xffffff});
    const rough = new T.MeshLambertMaterial({color: 0xffffff, map: stoneGrain});
    const mineral = new T.MeshLambertMaterial({color: 0xffffff, map: cliffGrain});
    const bark = new T.MeshLambertMaterial({color: 0xffffff, map: barkMap});
    const leafSkin = texture(96, 192, (ctx, w, h) => {
      const pixels = ctx.createImageData(w, h), rng = random(628);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const u = i / w, v = j / h, s = Math.abs(u - .5) * 2;
        const veins = Math.sin((v + s * .145 + Math.sin(s * 4.5) * .02) * 124);
        const mid = Math.exp(-s * s * 1250), side = smooth(.71, 1, veins);
        const light = 182 + 43 * (1 - s) + 15 * side + 30 * mid + 12 * rng() + 11 * tileNoise(u, v, 7, 10);
        const k = (i + j * w) * 4;
        pixels.data[k] = light; pixels.data[k + 1] = light + 5; pixels.data[k + 2] = light - 7; pixels.data[k + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
    });
    const leaf = new T.MeshPhongMaterial({color: 0xffffff, map: leafSkin, vertexColors: true, side: T.DoubleSide,
      specular: 0x31452c, shininess: 17});
    const lamp = new T.MeshBasicMaterial({color: 0xffc06c});
    const solidGeo = {
      box: new T.BoxGeometry(1, 1, 1),
      cylinder: new T.CylinderGeometry(1, 1, 1, 12),
      trunk: new T.CylinderGeometry(.68, 1, 1, 9),
      fine: new T.CylinderGeometry(.8, 1, 1, 6),
      thin: new T.CylinderGeometry(.85, 1, 1, 4),
      rock: new T.SphereGeometry(1, 12, 8),
      plane: new T.PlaneGeometry(1, 1)
    };
    const rockPos = solidGeo.rock.attributes.position;
    for (let i = 0; i < rockPos.count; i++) {
      const x = rockPos.getX(i), y = rockPos.getY(i), z = rockPos.getZ(i);
      const scale = .82 + .31 * noise(3.2 + x * 4 + y, 4 + z * 5 + y);
      rockPos.setXYZ(i, x * scale, clamp(y * scale, -.77, .79) + .065 * x, z * scale);
    }
    solidGeo.rock.computeVertexNormals();
    const batches = new Map(), portraitBatches = [];
    const transform = new T.Object3D(), up = new T.Vector3(0, 1, 0), direction = new T.Vector3();
    let parkedAircraft={x:6,z:50,yaw:0};
    const airCells=new Map(),homeAir=[], partBounds=new T.Box3(),plantBounds=new T.Box3();
    let captureHome=false,capturePlant=false,omitPlant=false;
    function addAirBounds(bounds){
      const minI=Math.floor((bounds.min.x-9)/12), maxI=Math.floor((bounds.max.x+9)/12);
      const minJ=Math.floor((bounds.min.z-9)/12), maxJ=Math.floor((bounds.max.z+9)/12);
      for(let i=minI;i<=maxI;i++)for(let j=minJ;j<=maxJ;j++){
        const key=i+","+j;
        if(!airCells.has(key))airCells.set(key,[]);
        airCells.get(key).push(bounds);
      }
    }
    function overlaps(bounds,x,z,r){
      const dx=Math.max(bounds.min.x-x,0,x-bounds.max.x),dz=Math.max(bounds.min.z-z,0,z-bounds.max.z);
      return dx*dx+dz*dz<=r*r;
    }
    function emit(geom, mat, color, detail) {
      if(omitPlant) return;
      transform.updateMatrix();
      if(captureHome || capturePlant){
        if(!geom.boundingBox)geom.computeBoundingBox();
        partBounds.copy(geom.boundingBox).applyMatrix4(transform.matrix);
        if(captureHome)homeAir.push(partBounds.clone());else plantBounds.union(partBounds);
      }
      const key = geom.id + "|" + mat.id + "|" + (detail ? "fine" : "");
      if (!batches.has(key)) batches.set(key, {geom, mat, matrices: [], colors: [], detail});
      const batch = batches.get(key);
      batch.matrices.push(transform.matrix.clone());
      batch.colors.push(new T.Color(color));
    }
    function part(geom, mat, color, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, detail = false) {
      transform.position.set(x, y, z); transform.scale.set(sx, sy, sz);
      transform.rotation.set(rx, ry, rz, "YXZ");
      emit(geom, mat, color, detail);
    }
    function box(x, y, z, w, h, d, color, az = 0, ax = 0, rz = 0, mat = surface) {
      part(solidGeo.box, mat, color, x, y, z, w, h, d, ax, az, rz);
    }
    function rod(a, b, radius, color, geom = solidGeo.fine, mat = surface) {
      direction.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const len = direction.length();
      transform.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      transform.scale.set(radius, len, radius);
      transform.quaternion.setFromUnitVectors(up, direction.normalize());
      emit(geom, mat, color, false);
    }
    function finishBatches() {
      for (const {geom, mat, matrices, colors, detail} of batches.values()) {
        const mesh = new T.InstancedMesh(geom, mat, matrices.length);
        for (let i = 0; i < matrices.length; i++) {
          mesh.setMatrixAt(i, matrices[i]); mesh.setColorAt(i, colors[i]);
        }
        mesh.computeBoundingSphere();
        mesh.castShadow = !detail && (mat.userData.parkCast || mat === surface || mat === rough || mat === mineral || mat === bark ||
          mat === crownMat || mat === crownSurface || (mat === leaf && geom !== grass && geom !== reeds));
        mesh.receiveShadow = !mat.transparent;
        if ((mat === leaf && (geom === banana || geom === fern || geom === palmFrond || geom === reeds))
          || mat === bark || mat === figBark || mat === mineral
          || mat === crownSurface || mat === crownMat) portraitBatches.push(mesh);
        layer.add(mesh);
        if (detail) detailedBatches.push(mesh);
      }
      batches.clear();
    }
    const tileSize = terrain.size, gridStep = terrain.step, intervals = tileSize / gridStep;
    const chunks = new Map();
    let centerKey = "", qualityLow = false;
    const bedMaterial = new T.MeshLambertMaterial({map:stoneGrain, vertexColors:true});
    const palette = Object.fromEntries(Object.entries({meadow:"#8d995c",forest:"#647949",ridge:"#a78960",
      beach:"#d3c193",path:"#bc9b72",mud:"#797d55",stone:"#a38968"}).map(([key,value])=>[key,new T.Color(value)]));
    const tint = new T.Color();
    function groundColor(x,z,y){
        const shade=noise(x*.17,z*.17),cover=terrain.cover(x,z);
        tint.copy(palette.meadow).lerp(palette.forest,cover*.92)
          .lerp(palette.ridge,smooth(3.4,7.2,y)*.8)
          .lerp(palette.mud,smooth(7,2,Math.abs(z-terrain.riverAt(x))))
          .lerp(palette.beach,smooth(13,1.5,terrain.coastAt(x)-z))
          .lerp(palette.path,smooth(3.3,1.6,terrain.trail(x,z)+(shade-.5)*1.1));
        tint.multiplyScalar(.82+.3*shade);
        if ((z>terrain.coastAt(x) || terrain.inBasin(x,z)) && y<terrain.surface(x,z)) {
          const sandbars = .5+.5*Math.sin(z*1.16 + x*.7 + 2.2*Math.sin(x*.31) + 1.8*Math.sin(z*.41));
          tint.multiplyScalar(.79+.28*sandbars+.17*shade);
        }
    }
    // A coarse ring keeps the coastline continuous when the arrival camera looks beyond the nine detailed tiles.
    // Its inner row uses the exact same 1.5-m vertices as the edge of the walking surface.
    const horizonGeometry=new T.BufferGeometry(), ringOffsets=[0,6,18,36,60,90,132,186,250];
    const sideSteps=intervals*3,ringCount=sideSteps*4,ringVertices=ringOffsets.length*ringCount;
    const ringPositions=new Float32Array(ringVertices*3),ringColors=new Float32Array(ringVertices*3);
    const ringUvs=new Float32Array(ringVertices*2),ringIndices=[];
    for(let row=1;row<ringOffsets.length;row++)for(let i=0;i<ringCount;i++){
      const a=(row-1)*ringCount+i,b=(row-1)*ringCount+(i+1)%ringCount;
      ringIndices.push(a,b,a+ringCount,b,b+ringCount,a+ringCount);
    }
    horizonGeometry.setIndex(ringIndices);
    horizonGeometry.setAttribute("position",new T.BufferAttribute(ringPositions,3));
    horizonGeometry.setAttribute("color",new T.BufferAttribute(ringColors,3));
    horizonGeometry.setAttribute("uv",new T.BufferAttribute(ringUvs,2));
    const horizonLand=new T.Mesh(horizonGeometry,bedMaterial);
    horizonLand.name="Distant coastline";horizonLand.frustumCulled=false;layer.add(horizonLand);
    function extendHorizon(cx,cz){
      const x0=(cx+.5)*tileSize,z0=(cz+.5)*tileSize;
      for(let row=0;row<ringOffsets.length;row++){
        const extent=1.5*tileSize+ringOffsets[row];
        for(let side=0;side<4;side++)for(let j=0;j<sideSteps;j++){
          const d=extent*(2*j/sideSteps-1);
          const x=x0+[d,extent,-d,-extent][side],z=z0+[-extent,d,extent,-d][side];
          const k=row*ringCount+side*sideSteps+j,y=terrain.height(x,z);
          ringPositions.set([x,y,z],k*3);ringUvs.set([x*.46,z*.46],k*2);
          groundColor(x,z,y);ringColors.set([tint.r,tint.g,tint.b],k*3);
        }
      }
      for(const attr of ["position","color","uv"])horizonGeometry.attributes[attr].needsUpdate=true;
      horizonGeometry.computeVertexNormals();
    }
    function makeBed(tile) {
      const pos=[], uv=[], colors=[], normals=[], indices=[], h=tile.heights;
      for(let j=0;j<=intervals;j++) for(let i=0;i<=intervals;i++){
        const x=tile.cx*tileSize+i*gridStep,z=tile.cz*tileSize+j*gridStep,y=terrain.height(x,z);
        const k=j*(intervals+1)+i;
        h[k]=y;pos.push(x,y,z);uv.push(x*.46,z*.46);
        const nx=terrain.height(x-.75,z)-terrain.height(x+.75,z),nz=terrain.height(x,z-.75)-terrain.height(x,z+.75);
        const norm=Math.hypot(nx,1.5,nz);
        normals.push(nx/norm,1.5/norm,nz/norm);
        groundColor(x,z,y);colors.push(tint.r,tint.g,tint.b);
        if(i<intervals && j<intervals){const c=k+intervals+1;indices.push(k,c,k+1,k+1,c,c+1);}
      }
      const geom=new T.BufferGeometry();
      geom.setAttribute("position",new T.Float32BufferAttribute(pos,3));
      geom.setAttribute("normal",new T.Float32BufferAttribute(normals,3));
      geom.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      geom.setAttribute("color",new T.Float32BufferAttribute(colors,3));geom.setIndex(indices);geom.computeBoundingSphere();
      const mesh=new T.Mesh(geom,bedMaterial);mesh.name="Ground "+tile.key;mesh.receiveShadow=true;tile.group.add(mesh);
      return geom;
    }
    function soilHeight(x,z){
      const cx=Math.floor(x/tileSize),cz=Math.floor(z/tileSize);
      const tile=chunks.get(cx+","+cz);
      if(!tile) return terrain.soil(x,z);
      const tx=(x-cx*tileSize)/gridStep,tz=(z-cz*tileSize)/gridStep,i=Math.floor(tx),j=Math.floor(tz);
      const u=tx-i,v=tz-j,k=j*(intervals+1)+i,h=tile.heights;
      const b=h[k+1],c=h[k+intervals+1];
      if(u+v<1)return h[k]+(b-h[k])*u+(c-h[k])*v;
      const d=h[k+intervals+2];return d+(c-d)*(1-u)+(b-d)*(1-v);
    }
    function ground(x,z){
      const bed=soilHeight(x,z);
      if(onDeck(tideBridge,x,z))return Math.max(bed,tideBridge.y);
      for(const deck of decks) if(onDeck(deck,x,z))return Math.max(bed,deck.y);
      return bed;
    }
    function block(x, z, w, d, bottom, top, angle = 0, sight = true, walk = true) {
      boxes.push({x, z, hw: w / 2, hd: d / 2, c: Math.cos(angle), s: Math.sin(angle),
        bound: Math.hypot(w, d) / 2, bottom, top, sight, walk});
    }
    function circle(x, z, r, bottom, top, sight = true) {
      if(!omitPlant)obstacles.push({x, z, r, bottom, top, sight});
    }
    const cellKey = (i,j) => i+","+j;
    function indexSolids() {
      // Walking and animal steering only need nearby solids. Expand each bin to cover the largest indexed querying radius.
      solidCells = new Map();
      for (const kind of ["boxes", "obstacles"]) for (const ob of allSolids[kind]) {
        if (ob.walk === false) continue;
        const reach = (ob.bound ?? ob.r) + 3;
        for (let i = Math.floor((ob.x - reach) / 12); i <= Math.floor((ob.x + reach) / 12); i++) {
          for (let j = Math.floor((ob.z - reach) / 12); j <= Math.floor((ob.z + reach) / 12); j++) {
            const key = cellKey(i,j);
            if (!solidCells.has(key)) solidCells.set(key, {boxes: [], obstacles: []});
            solidCells.get(key)[kind].push(ob);
          }
        }
      }
    }
    function hitsSolid(x, z, radius) {
      const items = solidCells && radius <= 3 ? solidCells.get(cellKey(Math.floor(x / 12), Math.floor(z / 12))) || emptyCell : allSolids;
      for (const ob of items.boxes) {
        const dx = x - ob.x, dz = z - ob.z;
        if (ob.walk === false || Math.abs(dx) > ob.bound + radius || Math.abs(dz) > ob.bound + radius) continue;
        const u = Math.abs(dx * ob.c - dz * ob.s) - ob.hw;
        const v = Math.abs(dx * ob.s + dz * ob.c) - ob.hd;
        if (u <= radius && v <= radius && Math.hypot(Math.max(0, u), Math.max(0, v)) <= radius) return true;
      }
      for (const ob of items.obstacles) {
        if ((x - ob.x) ** 2 + (z - ob.z) ** 2 < (radius + ob.r) ** 2) return true;
      }
      return false;
    }
    function walkable(x, z, radius = .38) {
      const y = ground(x, z);
      if(parkedAircraft){
        const p=parkedAircraft,dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
        if(Math.abs(dx*c-dz*s)<1.37+radius && Math.abs(dx*s+dz*c)<2.65+radius) return false;
      }
      if (y < terrain.surface(x,z) + .22 || hitsSolid(x, z, radius)) return false;
      for (const [dx, dz] of [[radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
        const h = ground(x + dx, z + dz);
        if (h < terrain.surface(x+dx,z+dz) + .14 || Math.abs(h - y) > radius * .86 + .18) return false;
      }
      return true;
    }
    function atmosphere() {
      scene.background = new T.Color("#bacfc2");
      scene.fog = new T.FogExp2(0xbbcbbc, .0102);
      const skyNoise = texture(384, 384, (ctx, w, h) => {
        const pixels = ctx.createImageData(w, h);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const k = (i + j * w) * 4;
          const x = i / w, y = j / h;
          const a = .46 * tileNoise(x, y, 6, 67) + .28 * tileNoise(x, y, 13, 92)
            + .16 * tileNoise(x, y, 26, 29) + .07 * tileNoise(x, y, 59, 71) + .03 * tileNoise(x, y, 110, 33);
          const n = clamp((a - .21) * 437, 0, 255);
          pixels.data[k] = pixels.data[k + 1] = pixels.data[k + 2] = n; pixels.data[k + 3] = 255;
        }
        ctx.putImageData(pixels, 0, 0);
      }, true);
      skyNoise.colorSpace = T.NoColorSpace || "";
      const skyMat = new T.ShaderMaterial({
        side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
        uniforms: {cloudMap: {value: skyNoise}, zenith: {value: new T.Color("#4c889c")},
          horizon: {value: new T.Color("#e3dec1")}, cloud: {value: new T.Color("#f8ead1")}},
        vertexShader: [
          "varying vec3 vDir;", "void main(){ vDir = position;",
          "vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0); gl_Position=clip.xyww; }"
        ].join("\n"),
        fragmentShader: [
          "varying vec3 vDir; uniform sampler2D cloudMap; uniform vec3 zenith,horizon,cloud;",
          "void main(){ vec3 dir=normalize(vDir); float h=max(0.,dir.y);",
          "vec3 sky=mix(horizon,zenith,pow(smoothstep(-.08,.94,h),.56));",
          "vec2 uv=dir.xz/(.24+h)*vec2(.17,.24)+vec2(.16,.42);",
          "float n=texture2D(cloudMap,uv).r*.80+texture2D(cloudMap,uv*2.3+vec2(.3,.1)).r*.20;",
          "float bank=smoothstep(.47,.77,n)*smoothstep(.02,.18,h)*(1.-smoothstep(.81,1.,h));",
          "sky=mix(sky,cloud*(.81+.24*n),bank*.9);",
          "float s=max(0.,dot(dir,normalize(vec3(-.76,.48,.34))));",
          "sky+=vec3(.32,.20,.085)*pow(s,18.)+vec3(.9,.77,.49)*smoothstep(.9993,.9997,s);",
          "gl_FragColor=vec4(sky,1.);", "#include <tonemapping_fragment>", "#include <colorspace_fragment>", "}"
        ].join("\n")
      });
      const sky = new T.Mesh(new T.SphereGeometry(1, 32, 16), skyMat);
      skyDome = sky;
      sky.frustumCulled = false; sky.renderOrder = -1000; layer.add(sky);
      const hemi = new T.HemisphereLight(0xd3e8f0, 0x8b876d, 1.15);
      const sun = new T.DirectionalLight(0xffe4b7, 2.43);
      sunLight = sun;
      sun.position.set(-61, 62, 34); sun.target.position.set(0, 1, -8);
      sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, {left: -84, right: 84, top: 79, bottom: -80, near: .2, far: 233});
      sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.00018; sun.shadow.normalBias = .047;
      scene.add(hemi, sun, sun.target);
      // Eroded rock spurs rise north of the reserve. The southern approach stays over open water.
      for (let band = 0; band < 3; band++) {
        const p = [], c = [], ix = [], uv = [], count = 268, rows = 17;
        const base = new T.Color(["#849b97", "#597c70", "#466b50"][band]);
        const rockTint = new T.Color(["#a2ada3", "#899a87", "#919479"][band]), tint = new T.Color();
        for (let i = 0; i <= count; i++) {
          const t = mix(-2.05, 1.98, i / count), taper = smooth(1.94, 1.32, Math.abs(t));
          const ridge = 336 - band * 42 + 88 * smooth(-.37, -.91, t) + 18 * Math.sin(t * 3.6 + band) + 6.3 * Math.sin(t * 13 - band);
          const summit = Math.exp(-((t + .41 - band * .085) ** 2) / .037) * (54 - band * 7)
            + Math.exp(-((t - .83 + band * .15) ** 2) / .063) * (44 - band * 7)
            + Math.exp(-((t + 1.28 - band * .06) ** 2) / .076) * 28;
          const broken = 14 * noise(t * 8 + 16, band + .46) + 5.4 * noise(t * 37, band + 12);
          const peak = (15 + summit + broken + 7 * Math.sin(t * 9 - band)) * taper * 1.38;
          for (let r = 0; r <= rows; r++) {
            const u = r / rows, spur = Math.sin(t * 25 + u * 2 + Math.sin(t * 5 + band) * 2);
            const rad = ridge - (1 - u) * (56 - band * 5) + spur * Math.sin(Math.PI * u) * 5.1;
            const x = Math.sin(t) * rad, z = -Math.cos(t) * rad;
            const notch = noise(t * 35 + 14 + u * 1.8, u * 2.8 + band);
            const folds = Math.sin(t * 29 + u * 3 + Math.sin(t * 6 - u * 4)) * .5 + .5;
            const rise = u < .81 ? (u / .81) ** .98 : mix(1, .34, (u - .81) / .19);
            const hill = peak * rise * (.72 + .23 * notch + .14 * folds) - Math.sin(u * Math.PI) * peak * (.15 + .25 * (1 - notch));
            const y = -3.2 + hill + 4.6 * (noise(x * .095, z * .095) - .5) * taper * rise;
            p.push(x, y, z);
            uv.push(x * .028 + z * .013, (y * .044 - z * .011) + folds * .15);
            const exposed = smooth(.42, .82, u) * smooth(.33, .77, notch + folds * .2);
            tint.copy(base).lerp(rockTint, exposed * .78);
            tint.multiplyScalar(.73 + .20 * notch + .20 * folds + .13 * noise(x * .21, z * .21));
            c.push(tint.r, tint.g, tint.b);
          }
          if (i < count) for (let k = 0; k < rows; k++) {
            const a = i * (rows + 1) + k, b = a + rows + 1;
            ix.push(a, b, a + 1, a + 1, b, b + 1);
          }
        }
        const geom = new T.BufferGeometry();
        geom.setAttribute("position", new T.Float32BufferAttribute(p, 3));
        geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
        geom.setAttribute("color", new T.Float32BufferAttribute(c, 3)); geom.setIndex(ix); geom.computeVertexNormals();
        const horizon=new T.Mesh(geom,new T.MeshLambertMaterial({map:cliffGrain,vertexColors:true,side:T.DoubleSide}));
        backdrop.push(horizon);layer.add(horizon);
      }
      const seaMat = new T.ShaderMaterial({
        side: T.DoubleSide, transparent:true,
        uniforms: {anchor:{value:terrain.watershed.anchorX},clock: waterUniform, fogColor: {value: scene.fog.color}, waveNoise: {value: skyNoise},
          waterDeep: {value: new T.Color("#326c70")}, waterLight: {value: new T.Color("#94b6a9")}},
        vertexShader: [
          "uniform float anchor; varying vec3 vWorld; void main(){vec4 p=modelMatrix*vec4(position,1.);",
          "p.y+=.88*(1.-smoothstep(-43.,68.,p.z))*(1.-smoothstep(38.,67.,abs(p.x-anchor)))*smoothstep(-93.,-80.,p.z);vWorld=p.xyz;",
          "gl_Position=projectionMatrix*viewMatrix*p;}"
        ].join("\n"),
        fragmentShader: [
          "varying vec3 vWorld; uniform float anchor; uniform float clock; uniform sampler2D waveNoise; uniform vec3 fogColor,waterDeep,waterLight;",
          "void main(){vec2 p=vWorld.xz;float dist=distance(vWorld,cameraPosition);",
          "float slow=texture2D(waveNoise,p*.013+clock*.0015).r;",
          "vec2 uv=p*vec2(.043,.085)+vec2(slow*.16,clock*.009);",
          "float wave=texture2D(waveNoise,uv).r;float w=wave*.67+texture2D(waveNoise,uv*1.96-clock*.0027).r*.33;",
          "vec3 eye=normalize(cameraPosition-vWorld);float fres=pow(1.-max(0.,eye.y),3.);",
          "vec3 color=mix(waterDeep,waterLight,.12+.29*fres+.30*slow+.16*w);",
          "float fresh=(1.-smoothstep(12.,59.,abs(p.x-anchor)))*(1.-smoothstep(-32.,64.,p.y))*smoothstep(-93.,-78.,p.y);",
          "color=mix(color,color*vec3(.85,1.07,.85),fresh);",
          "float ripple=sin(p.y*7.+w*10.+clock*.75);",
          "color+=vec3(.16,.17,.135)*pow(max(0.,ripple),6.)*smoothstep(.59,.78,w)*(1.-smoothstep(15.,80.,dist));",
          "if(!gl_FrontFacing){float glint=pow(.5+.5*sin(p.x*1.2+p.y*.83+w*14.+clock*.65),9.);",
          "color=mix(vec3(.08,.40,.44),vec3(.45,.75,.66),w*.70+glint*.30);}",
          "float f=1.-exp(-(gl_FrontFacing?.000055:.0009)*dist*dist);",
          "float alpha=gl_FrontFacing?mix(.48,1.,smoothstep(3.,9.,distance(p,vec2(23.5,73.)))):1.;",
          // A near bank is clear enough to recognize a swimmer; grazing angles retain the surface reflection.
          "float inlet=(1.-smoothstep(44.,62.,abs(p.x-anchor)))*smoothstep(-91.,-78.,p.y)*(1.-smoothstep(71.,88.,p.y));",
          "if(gl_FrontFacing)alpha=mix(alpha,.27+.30*fres,inlet*(1.-smoothstep(25.,58.,dist)));",
          "gl_FragColor=vec4(mix(color,fogColor,min(.98,f)),alpha);",
          "#include <tonemapping_fragment>", "#include <colorspace_fragment>", "}"
        ].join("\n")
      });
      const water = new T.Mesh(new T.PlaneGeometry(610, 610, 100, 100), seaMat);
      sea=water;water.rotation.x = -Math.PI / 2; water.position.y = waterY; layer.add(water);
    }
    const iron = "#33423b", ironLight = "#5a675b", concrete = "#aaa58c";
    const timber = "#7e6346", darkWood = "#594d38", amber = "#cd9a56", rust = "#a34e39";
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
      const tex = texture(cw, ch, (ctx) => {
        const bg = opts.bg || "#223d34", ink = opts.ink || "#f4ebcb", accent = opts.accent || "#e0ac69";
        ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = accent; ctx.fillRect(0, 0, cw, 5);
        ctx.strokeStyle = "#bfba9155"; ctx.lineWidth = 1.6; ctx.strokeRect(8, 10, cw - 16, ch - 19);
        const rng = random(392);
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
          ctx.fillStyle = "#a2a18e"; ctx.beginPath(); ctx.arc(xx, yy, 2, 0, TAU); ctx.fill();
        }
      });
      const mat = new T.MeshLambertMaterial({map: tex, color: 0xffffff, emissive: 0x1a1c15, emissiveIntensity: .24});
      if(tileSigns)tileSigns.push(mat);
      const mesh = new T.Mesh(solidGeo.plane, mat);
      mesh.scale.set(w, h, 1); mesh.position.set(x, y, z); mesh.rotation.y = az; layer.add(mesh);
    }
    function yardPost(x, z, h, col = iron) {
      const y = ground(x, z);
      box(x, y + .18, z, .68, .4, .72, concrete, 0, 0, 0, rough);
      box(x, y + h / 2, z, .33, h, .32, col);
      box(x, y + h - .15, z, .38, .18, .38, amber);
      return y + h;
    }
    function fence(ax, az, bx, bz, count, gaps = [], high = 2.45) {
      const anchors = [];
      for (let i = 0; i <= count; i++) {
        const t = i / count, x = mix(ax, bx, t), z = mix(az, bz, t), y = ground(x, z);
        yardPost(x, z, high); circle(x, z, .24, y, y + high);
        anchors.push([x, y, z]);
      }
      for (let i = 0; i < count; i++) {
        const [x1, y1, z1] = anchors[i], [x2, y2, z2] = anchors[i + 1];
        if (gaps.includes(i)) {
          rod([x1, y1 + high - .1, z1], [mix(x1, x2, .38), y1 + .38, mix(z1, z2, .38)], .045, rust);
          continue;
        }
        const dx = x2 - x1, dz = z2 - z1, ang = Math.atan2(-dz, dx), len = Math.hypot(dx, dz);
        box((x1 + x2) / 2, (y1 + y2) / 2 + .20, (z1 + z2) / 2, len, .45, .34, "#857f68", ang, 0, (y2 - y1) / len, rough);
        for (let j = 0; j < 4; j++) {
          const dy = .72 + j * (high - .82) / 3;
          rod([x1, y1 + dy, z1], [x2, y2 + dy, z2], j === 3 ? .055 : .027, ironLight);
        }
        block((x1 + x2) / 2, (z1 + z2) / 2, len, .2, Math.min(y1, y2), Math.max(y1, y2) + high, ang);
      }
    }
    function helipad() {
      const x = 2, z = 48, y = 1.52;
      part(solidGeo.cylinder, rough, "#696f64", x, y + .006, z, 9.7, .072, 9.7);
      const tex = texture(768, 768, (ctx, w, h) => {
        const rng = random(814);
        ctx.translate(w / 2, h / 2); ctx.beginPath(); ctx.arc(0, 0, w * .493, 0, TAU); ctx.clip();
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
        ctx.beginPath(); ctx.arc(0, 0, 341, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = "#e7dfb3"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 237, 0, TAU); ctx.stroke();
        ctx.fillStyle = "#e4dcbb"; ctx.font = "bold 265px Arial"; ctx.textAlign = "center"; ctx.fillText("H", 0, 94);
        ctx.font = "bold 26px Consolas, monospace"; ctx.fillText("ALPHA   /   01", 0, 303);
        for (let i = 0; i < 1700; i++) {
          ctx.fillStyle = "#6a706a99"; ctx.fillRect(rng() * w - w / 2, rng() * h - h / 2, rng() * 9, 1 + rng() * 3);
        }
      });
      const pad = new T.Mesh(solidGeo.plane, new T.MeshLambertMaterial({map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}));
      pad.position.set(x, y + .052, z); pad.rotation.x = -Math.PI / 2; pad.scale.set(19.4, 19.4, 1); layer.add(pad);
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * TAU, px = x + 9.43 * Math.sin(a), pz = z + 9.43 * Math.cos(a);
        part(solidGeo.cylinder, surface, iron, px, y + .08, pz, .16, .15, .16);
        part(solidGeo.cylinder, lamp, "#ffffff", px, y + .19, pz, .10, .11, .10);
      }
      // The parked aircraft owns its walking collider and can leave this pad.
    }
    function gateway() {
      const z = 29.6, floor = ground(0, z), top = floor + 6.45;
      for (const x of [-8.15, 8.15]) {
        const y = ground(x, z);
        box(x, y + .75, z, 2.5, 1.7, 2.9, concrete, 0, 0, 0, rough);
        box(x, (y + top) / 2, z, 1.40, top - y + .42, 1.73, "#8a856d", 0, 0, 0, rough);
        for (const dz of [-.95, .95]) {
          box(x, (y + top) / 2 + .15, z + dz, .83, top - y, .15, iron);
          for (let i = 0; i < 3; i++) box(x, y + 1.0 + i * .49, z + dz * 1.09, .82, .19, .04, amber, 0, 0, -.34);
        }
        box(x, top + .28, z, 2.16, .48, 2.36, iron);
        box(x, top + .64, z, .88, .25, .88, ironLight);
        part(solidGeo.cylinder, lamp, "#ef995e", x, top + .87, z, .23, .30, .23);
        block(x, z, 2.5, 2.9, y - .1, top + .55);
      }
      for (const zz of [z - .76, z + .76]) {
        box(0, top + .25, zz, 18.1, .18, .17, iron);
        box(0, top - .89, zz, 18.1, .14, .17, iron);
        for (let x = -8.4, i = 0; x < 8.3; x += 1.5, i++) {
          rod([x, top + (i % 2 ? .21 : -.85), zz], [x + 1.52, top + (i % 2 ? -.85 : .21), zz], .062, ironLight);
        }
      }
      box(0, top - .30, z + .85, 10.8, 1.70, .38, iron);
      placard(0, top - .28, z + 1.07, 10.58, 1.51, 0, "ALPHA DINO ISLAND", "COASTAL RESERVE   /   FIELD STATION 01", {logo: true});
      placard(0, top - .28, z - .84, 7.5, 1.3, Math.PI, "ARRIVAL CAMP", "HELIPAD   /   SUPPLY RELAY", {logo: true});
      fence(-26, 32, -9.4, 29.8, 4, [2]); fence(9.4, 29.8, 25, 27, 4, [1]);
    }
    const shadeSpots = [];
    function localSite(x, z, az, y = ground(x, z)) {
      const cs = Math.cos(az), sn = Math.sin(az);
      const at = (a, b, c) => [x + cs * a + sn * c, y + b, z - sn * a + cs * c];
      return {
        at,
        box(a, b, c, w, h, d, col, roll = 0, mat = surface) {
          box(...at(a, b, c), w, h, d, col, az, 0, roll, mat);
        },
        rod(a, b, r, col, material = surface) { rod(at(...a), at(...b), r, col, solidGeo.fine, material); },
        block(a, c, w, d, lo, hi) {
          const p = at(a, 0, c);
          block(p[0], p[2], w, d, y + lo, y + hi, az);
        },
        sign(a, b, c, w, h, title, subtitle, opts) {
          placard(...at(a, b, c), w, h, az, title, subtitle, opts);
        }
      };
    }
    function bench(x, z, az) {
      const s = localSite(x, z, az);
      for (const a of [-.81, .81]) for (const c of [-.22, .22]) s.box(a, .23, c, .1, .46, .1, iron);
      for (const c of [-.24, -.08, .08, .24]) s.box(0, .49, c, 2.05, .095, .135, timber);
      for (const a of [-.81, .81]) s.box(a, .67, -.27, .1, .75, .09, iron);
      for (const h of [.77, .96]) s.box(0, h, -.28, 2.12, .15, .09, timber);
      s.block(0, 0, 2.1, .65, 0, 1);
    }
    function lodge() {
      const s = localSite(-29, 44, 1.16, 1.52);
      const facade = 3.55;
      s.box(0, .15, 0, 19.6, .43, 9.7, concrete, 0, rough);
      s.box(0, 1.65, -1, 17.5, 3.15, 6.8, "#9d9681", 0, rough);
      s.block(0, -.7, 17.8, 8.35, 0, 5.8);
      const windowReflection = texture(768, 256, (ctx, w, h) => {
        const sky = ctx.createLinearGradient(0, 0, 0, h), rng = random(735);
        sky.addColorStop(0, "#90b0ad"); sky.addColorStop(.49, "#c1c8b2"); sky.addColorStop(1, "#506c62");
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
        for (let row = 0; row < 3; row++) {
          const y = 130 + row * 27;
          ctx.fillStyle = ["#76968b", "#577a65", "#375b4b"][row];
          ctx.beginPath(); ctx.moveTo(0, h);
          for (let i = 0; i <= w; i += 2) {
            const canopy = 21 * Math.sin(i * .008 + row * 7) + 16 * noise(i * .044, row + 4) + 7 * rng();
            ctx.lineTo(i, y + canopy);
          }
          ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
        }
        for (let j = 0; j < 360; j++) {
          ctx.strokeStyle = j % 3 ? "rgba(215,224,199,.12)" : "rgba(45,57,41,.19)";
          const x = rng() * w, y = rng() * h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + .45, y + 2 + rng() ** 2 * 44); ctx.stroke();
        }
      });
      windowReflection.wrapS = T.RepeatWrapping;
      const glazing = new T.MeshPhongMaterial({map: windowReflection, shininess: 65, specular: 0x859c91,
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
        s.box(a - .78, (cap + .32) / 2, facade + .11, .105, cap - .29, .14, iron);
        s.box(a, 2.49, facade + .11, 1.57, .105, .15, iron);
        s.box(a, .69, facade + .08, 1.62, 1.12, .2, darkWood);
        for (let j = 0; j < 4; j++) s.box(a, .36 + j * .2, facade + .20, 1.57, .064, .035, timber);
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
          s.rod([edge, low - .08, c], [ridge, height - .08, c], .14, timber);
          s.rod([edge * .82, low - .4, c], [ridge, 4.1, c], .10, darkWood);
        }
      }
      for (const a of [-8.45, -3.0, 3.0, 8.45]) {
        s.rod([a, .29, 5.5], [a * .87, 4.6, 5.5], .18, timber);
        const p = s.at(a, 0, 5.5); circle(p[0], p[2], .22, 1.52, 7.0);
      }
      s.box(0, 3.55, 5.53, 9.1, 1.37, .20, iron);
      s.sign(0, 3.55, 5.66, 8.9, 1.23, "VISITOR CENTER", "FIELD GALLERY  /  BEACH BASE", {logo: true});
      for (const a of [-8.3, 7.8]) {
        const p = s.at(a, 0, 8.1), py = ground(p[0], p[2]);
        rod([p[0], py, p[2]], [p[0], py + 5.9, p[2]], .075, iron);
        s.box(a + .67, 4.45, 8.1, 1.24, 2.55, .052, a < 0 ? rust : "#a89b5b", -.04);
        s.sign(a + .67, 4.48, 8.15, 1.13, 1.5, "ADI", "RESERVE", {bg: a < 0 ? "#974e3c" : "#817847"});
      }
      bench(-17.3, 49.0, 1.55); bench(-18.0, 40.8, 1.3);
      fence(-40, 50, -35, 59, 3, [1], 1.72);
      shadeSpots.push([-37, -7, 11, 5.7, .78]);
    }
    function rover() {
      const x = -20, z = 35, az = .56, s = localSite(x, z, az);
      s.block(0, 0, 1.86, 3.98, 0, 2.06);
      s.box(0, .73, 0, 1.84, .46, 3.9, "#a7935e");
      s.box(0, .48, .02, 1.85, .18, 4.2, iron); s.box(0, 1.0, 1.20, 1.78, .24, 1.24, "#ae995e");
      s.box(0, 1.43, -.18, 1.55, .84, 1.56, "#567b78");
      for (const a of [-.81, .81]) for (const c of [-.98, .60]) s.box(a, 1.47, c, .09, .96, .095, iron);
      s.box(0, 1.99, -.24, 1.90, .15, 2.01, "#d2c49b");
      for (const a of [-.6, .6]) s.box(a, 2.13, -.24, .09, .1, 1.90, darkWood);
      s.box(0, .84, 2.0, 1.18, .29, .1, iron);
      for (let i = 0; i < 7; i++) s.box(-.45 + i * .15, .86, 2.06, .055, .20, .03, "#9c9b84");
      for (const a of [-.70, .70]) {
        s.box(a, .95, 2.0, .27, .18, .10, "#e5d6a0");
        s.box(a, .84, -1.99, .23, .14, .10, rust);
      }
      for (const a of [-1, 1]) for (const c of [-1.30, 1.32]) {
        const p = s.at(a * .89, .48, c);
        part(solidGeo.cylinder, surface, "#323a32", ...p, .46, .29, .46, 0, az, Math.PI / 2);
        const h = s.at(a * 1.05, .48, c);
        part(solidGeo.cylinder, rough, "#858472", ...h, .23, .04, .23, 0, az, Math.PI / 2);
      }
      s.sign(0, .87, -2.02, .85, .25, "R–07", "", {bg: "#b0a271", ink: "#263a32"});
      shadeSpots.push([x + .55, z - .4, 2.1, 1.4, .65]);
    }
    function relay(r, az) {
      const s = localSite(r.x, r.z, az), y = ground(r.x, r.z);
      s.box(0, .12, 0, 1.64, .29, 1.12, concrete, 0, rough);
      s.box(0, .51, -.1, .96, .79, .73, iron);
      s.box(0, 1.44, -.11, 1.35, 1.19, .84, "#9c9b7a");
      s.box(0, 1.52, .33, 1.18, .91, .11, iron);
      s.sign(0, 1.61, .397, 1.05, .52, "A–Z", "SUPPLY RELAY", {bg: "#263c33", accent: "#efbd73"});
      for (const a of [-.43, -.22, 0, .22, .43]) s.box(a, 1.09, .41, .13, .09, .06, amber);
      s.box(0, 2.12, -.12, 1.48, .17, .96, ironLight);
      s.rod([-.48, 2.1, -.23], [-.48, 2.82, -.23], .034, iron);
      for (let j = 0; j < 6; j++) s.box(0, 1.20 + j * .092, -.557, .80, .042, .034, ironLight);
      s.box(.39, 1.94, -.557, .19, .065, .035, amber);
      const p = s.at(0, 2.26, -.12);
      const head = new T.Mesh(new T.CylinderGeometry(.22, .28, .28, 12), new T.MeshBasicMaterial({color: "#d9ab5a"}));
      head.position.set(...p); layer.add(head); relayHeads.push({r, head});
      // Players can sight the lens from any angle. The housing remains a walking obstacle.
      boxes.push({x: r.x, z: r.z, hw: .72, hd: .5, c: Math.cos(az), s: Math.sin(az),
        bound: .9, bottom: y, top: y + 2.23, sight: false});
    }
    function setRelayPower(id, count) {
      const item = relayHeads.find(entry => entry.r.id === id);
      if (item) {
        item.head.material.color.set(count ? "#80f6b8" : "#d9ab5a");
        item.head.scale.y = count ? 1.38 : 1;
      }
    }
    let aircraftShell=null,submarineShell=null;
    const aircraftRay=new T.Raycaster(),aircraftHits=[];
    function hullBlocks(from,to){
      if(!parkedAircraft || !aircraftShell)return false;
      const p=parkedAircraft;
      if(Math.max(from.x,to.x)<p.x-8 || Math.min(from.x,to.x)>p.x+8 ||
          Math.max(from.z,to.z)<p.z-8 || Math.min(from.z,to.z)>p.z+8)return false;
      const y=aircraftShell.position.y;
      if(Math.max(from.y,to.y)<y || Math.min(from.y,to.y)>y+4)return false;
      aircraftRay.ray.origin.copy(from);
      const direction=aircraftRay.ray.direction.subVectors(to,from);
      const distance=direction.length();
      if(distance<.01)return false;
      direction.multiplyScalar(1/distance);
      aircraftRay.near=.01;aircraftRay.far=distance-.01;
      // Direct shell children include the solid cabin, skids and tail boom.
      // Spinning blade groups are intentionally outside this sight test.
      aircraftShell.updateWorldMatrix(true,true);aircraftHits.length=0;
      aircraftRay.intersectObjects(aircraftShell.children,false,aircraftHits);
      return aircraftHits.length>0;
    }
    function subBlocks(from,to) {
      const shell=submarineShell;
      if(!shell?.visible)return false;
      const p=shell.position,reach=2.65;
      if(Math.max(from.x,to.x)<p.x-reach || Math.min(from.x,to.x)>p.x+reach ||
         Math.max(from.z,to.z)<p.z-reach || Math.min(from.z,to.z)>p.z+reach ||
         Math.max(from.y,to.y)<p.y-1.14 || Math.min(from.y,to.y)>p.y+1.23)return false;
      aircraftRay.ray.origin.copy(from);
      const ray=aircraftRay.ray.direction.subVectors(to,from),distance=ray.length();
      if(distance<.03)return false;
      ray.multiplyScalar(1/distance);aircraftRay.near=.012;aircraftRay.far=distance-.012;
      shell.updateWorldMatrix(true,true);aircraftHits.length=0;
      aircraftRay.intersectObject(shell,true,aircraftHits);
      return aircraftHits.length>0;
    }
    function clearSight(from, to) {
      if(hullBlocks(from,to) || subBlocks(from,to))return false;
      const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
      // Intersect solid volumes only between the endpoints. Relay lenses sit in front of their housings.
      const near = .018, far = .965, len2 = dx * dx + dz * dz;
      const xmin = Math.min(from.x,to.x), xmax = Math.max(from.x,to.x), zmin = Math.min(from.z,to.z), zmax = Math.max(from.z,to.z);
      const ymin = Math.min(from.y,to.y), ymax = Math.max(from.y,to.y);
      for (const ob of boxes) {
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
      if (len2 > .001) for (const ob of obstacles) {
        if (!ob.sight || ob.x + ob.r < xmin || ob.x - ob.r > xmax || ob.z + ob.r < zmin || ob.z - ob.r > zmax || ob.top < ymin || ob.bottom > ymax) continue;
        const t = clamp(((ob.x - from.x) * dx + (ob.z - from.z) * dz) / len2, near, far);
        const y = from.y + dy * t;
        if (y < ob.bottom || y > ob.top) continue;
        if ((from.x + dx * t - ob.x) ** 2 + (from.z + dz * t - ob.z) ** 2 < ob.r ** 2) return false;
      }
      const steps = Math.ceil(Math.sqrt(len2) / 1.45);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const x=from.x+dx*t,z=from.z+dz*t,y=from.y+dy*t;
        const bed=onDeck(tideBridge,x,z) && y<tideBridge.y-.54?soilHeight(x,z):ground(x,z);
        if(y<bed+.04)return false;
      }
      return true;
    }
    let portraitCells;
    const portraitRay = new T.Raycaster(), portraitProbe = new T.Mesh(), portraitHits = [];
    const portraitSegment = new T.Box3(), portraitUV = new T.Vector2();
    // Framing runs only when a pulse already hit an animal. Normal aims, hunts and walking keep their cheaper solid tests.
    function buildPortraitIndex() {
      portraitCells = new Map();
      const masks = new Map();
      for (const mesh of portraitBatches) {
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
          const matrix = new T.Matrix4();
          if (mesh.isInstancedMesh) {mesh.getMatrixAt(i,matrix); matrix.premultiply(mesh.matrixWorld);}
          else matrix.copy(mesh.matrixWorld);
          const bounds = geometry.boundingBox.clone().applyMatrix4(matrix);
          const item = {mesh, geometry, material:mat, matrix, bounds, mask};
          for (let a = Math.floor(bounds.min.x / 12); a <= Math.floor(bounds.max.x / 12); a++) {
            for (let b = Math.floor(bounds.min.z / 12); b <= Math.floor(bounds.max.z / 12); b++) {
              const k = cellKey(a,b);
              if (!portraitCells.has(k)) portraitCells.set(k,[]);
              portraitCells.get(k).push(item);
            }
          }
        }
      }
      portraitBatches.length = 0;
    }
    function drawnLeaf(ob,hit) {
      // A crown card has transparent gaps between its leaves. Sample the same cutout as the renderer.
      const uv = ob.material.map.transformUv(portraitUV.copy(hit.uv));
      const {width,height,data} = ob.mask;
      const u = clamp(uv.x * width - .5,0,width - 1), v = clamp(uv.y * height - .5,0,height - 1);
      const x = Math.floor(u), y = Math.floor(v), xx = Math.min(x + 1,width - 1), yy = Math.min(y + 1,height - 1);
      const alpha = (px,py) => data[(py * width + px) * 4 + 3];
      return mix(mix(alpha(x,y),alpha(xx,y),u-x),mix(alpha(x,yy),alpha(xx,yy),u-x),v-y) >= ob.material.alphaTest * 255;
    }
    function portraitClear(from,to) {
      if (!clearSight(from,to)) return false;
      if (!portraitCells) buildPortraitIndex();
      portraitRay.ray.origin.copy(from);
      const dir = portraitRay.ray.direction.subVectors(to,from), distance = dir.length();
      if (distance < .001) return true;
      dir.multiplyScalar(1 / distance); portraitRay.near = 0; portraitRay.far = distance;
      portraitSegment.min.copy(from).min(to); portraitSegment.max.copy(from).max(to);
      const seen = new Set();
      for (let a = Math.floor(portraitSegment.min.x / 12); a <= Math.floor(portraitSegment.max.x / 12); a++) {
        for (let b = Math.floor(portraitSegment.min.z / 12); b <= Math.floor(portraitSegment.max.z / 12); b++) {
          const cell = portraitCells.get(cellKey(a,b)); if (!cell) continue;
          for (const ob of cell) {
            if (seen.has(ob)) continue; seen.add(ob);
            if (!ob.mesh.visible || !portraitSegment.intersectsBox(ob.bounds) || !portraitRay.ray.intersectsBox(ob.bounds)) continue;
            portraitProbe.geometry = ob.geometry; portraitProbe.material = ob.material;
            portraitProbe.matrixWorld.copy(ob.matrix); portraitHits.length = 0;
            portraitProbe.raycast(portraitRay,portraitHits);
            if (portraitHits.length && (!ob.mask || portraitHits.some(hit => drawnLeaf(ob,hit)))) return false;
          }
        }
      }
      return true;
    }
    // Build fronds and blades as connected surfaces. Each species of plant reuses its geometry.
    function leavesGeometry(build) {
      const pos = [], colors = [], coords = [], ix = [];
      function v(x, y, z, shade, u = .5, t = .4) {
        pos.push(x, y, z); colors.push(shade * .96, shade, shade * .85); coords.push(u, t);
        return pos.length / 3 - 1;
      }
      build(v, (a, b, c) => ix.push(a, b, c));
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(coords, 2));
      g.setIndex(ix); g.computeVertexNormals(); return g;
    }
    function pinnate(v, tri, angle, len, lift, droop, pairs, width, seed) {
      const cs = Math.cos(angle), sn = Math.sin(angle);
      const point = (a, y, z, shade, u, t) => v(a * cs + z * sn, y, z * cs - a * sn, shade, u, t);
      const arch = t => lift * Math.sin(t * 1.68) - droop * t * t;
      let prior = null;
      for (let j = 0; j <= pairs; j++) {
        const t = j / pairs, taper = .02 * (1 - t * .87);
        const l = point(-taper * len, arch(t), t * len, .60 + .30 * t);
        const r = point(taper * len, arch(t) + .012, t * len, .80 + .16 * t);
        if (prior) { tri(prior[0], l, prior[1]); tri(prior[1], l, r); }
        prior = [l, r];
      }
      for (let j = 1; j <= pairs; j++) for (const side of [-1, 1]) {
        const t = (.35 + j * .91 + (side < 0 ? .12 : 0)) / (pairs + .9);
        const length = width * (.14 + .87 * Math.sin(Math.PI * t) ** .67) * (1 + .13 * Math.sin(j * 8.6 + seed));
        const rootZ = t * len, rootY = arch(t);
        const ahead = len * (.046 + .12 * (1 - t)), blade = len * .47 / pairs;
        const liftTip = length * (-.14 - .51 * t + .18 * Math.sin(j + side));
        const a = point(0, rootY, rootZ - .012 * len, .60, .5, 0);
        const b = point(side * length * .50, rootY + length * .11, rootZ + ahead * .44 - blade, .82, 0, .46);
        const c = point(side * length, rootY + liftTip, rootZ + ahead * 1.38, .95, .5, 1);
        const d = point(side * length * .47, rootY + length * .16, rootZ + ahead * .51 + blade, .72, 1, .46);
        const e = point(side * length * .45, rootY + length * .21, rootZ + ahead * .55, .95, .5, .47);
        tri(a, b, e); tri(b, c, e); tri(e, c, d); tri(a, e, d);
      }
    }
    const palmFrond = leavesGeometry((v, tri) => pinnate(v, tri, 0, 1, .34, .53, 23, .235, 3));
    const fern = leavesGeometry((v, tri) => {
      const rng = random(251);
      for (let i = 0; i < 7; i++) {
        const len = .78 + rng() * .46;
        pinnate(v, tri, i / 7 * TAU + rng() * .3, len, .61 + rng() * .36, .24 + rng() * .36, 9, .20 + rng() * .07, i);
      }
    });
    const banana = leavesGeometry((v, tri) => {
      const rng = random(526);
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * TAU + rng() * .28, cs = Math.cos(a), sn = Math.sin(a);
        const len = .72 + rng() * .61, tall = .56 + rng() * .75, broad = .14 + rng() * .15;
        const twist = (rng() - .5) * .85;
        const p = (u, y, r, shade, s, t) => v(u * cs + sn * r, y, r * cs - u * sn, shade, s, t);
        let prev;
        for (let j = 0; j <= 12; j++) {
          const t = j / 12, bladeT = clamp((t - .20) / .80, 0, 1);
          const w = broad * Math.sin(Math.PI * bladeT) ** .72 + .009 * (1 - t);
          const y = Math.sin(t * (2.05 + .25 * (i % 3))) * tall - .17 * t * t, r = len * (t * t + t) / 2;
          const l = p(-w * (j === 8 && i % 2 ? .22 : 1), y - w * (.39 - twist), r, .75 + .19 * t, 0, bladeT);
          const m = p(0, y + .019, r, .88 + .10 * t, .5, bladeT);
          const u = p(w * (j === 6 && i % 3 ? .33 : 1), y - w * (.42 + twist), r - w * .2, .64 + .24 * t, 1, bladeT);
          if (prev) {
            tri(prev[0], l, m); tri(prev[0], m, prev[1]);
            tri(prev[1], m, u); tri(prev[1], u, prev[2]);
          }
          prev = [l, m, u];
        }
      }
    });
    function grassGeometry(count, wet) {
      return leavesGeometry((v, tri) => {
        const rng = random(wet ? 622 : 532);
        for (let i = 0; i < count; i++) {
          const a = rng() * TAU, sn = Math.sin(a), cs = Math.cos(a);
          const d = Math.sqrt(rng()) * (wet ? .38 : .26), x = sn * d, z = cs * d;
          const h = (wet ? 1.65 : .6) * (.39 + rng() * .65), w = wet ? .048 : .033;
          const l = v(x - cs * w, 0, z + sn * w, .40), r = v(x + cs * w, 0, z - sn * w, .47);
          const m = v(x + sn * h * .15, h * .70, z + cs * h * .15, .72);
          const n = v(x + sn * h * .16 + cs * w * .77, h * .69, z + cs * h * .16 - sn * w * .77, .84);
          const tip = v(x + sn * h * .34, h, z + cs * h * .34, .94);
          tri(l, m, r); tri(r, m, n); tri(m, tip, n);
          if (wet && i % 4 === 0) {
            const t = v(x + sn * h * .34 - cs * .032, h * 1.07, z + cs * h * .34 + sn * .032, .53);
            const q = v(x + sn * h * .34 + cs * .033, h * 1.10, z + cs * h * .34 - sn * .033, .61);
            const u = v(x + sn * h * .34, h * 1.17, z + cs * h * .34, .75);
            tri(tip, t, q); tri(t, u, q);
          }
        }
      });
    }
    const grass = grassGeometry(11, false), reeds = grassGeometry(16, true);
    const crownMap = texture(256, 256, (ctx, w, h) => {
      const rng = random(903);
      // Branches split into sprays. The alpha-cut silhouette keeps glimpses of sky through the crowns.
      function spray(x, y, angle, length, depth) {
        const nx = x + Math.cos(angle) * length, ny = y + Math.sin(angle) * length;
        ctx.strokeStyle = depth > 2 ? "#74775e" : "#9b9f80";
        ctx.lineWidth = depth * 1.05; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
        if (depth > 0) {
          spray(nx, ny, angle - .29 - rng() * .56, length * (.58 + rng() * .16), depth - 1);
          spray(nx, ny, angle + .25 + rng() * .61, length * (.59 + rng() * .17), depth - 1);
        }
        if (depth <= 2) for (let i = 0; i < 9; i++) {
          const px = nx + (rng() - .5) * 24, py = ny + (rng() - .5) * 20;
          const v = Math.round(129 + rng() * 95);
          ctx.fillStyle = "rgb(" + v + "," + Math.min(255, v + 12) + "," + (v - 17) + ")";
          ctx.beginPath(); ctx.ellipse(px, py, 2.0 + rng() * 3.2, 1.8 + rng() * 1.9, rng() * Math.PI, 0, TAU); ctx.fill();
        }
      }
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) spray(127 + i % 2 * 4, 218, -Math.PI / 2 + (i - 3) * .29, 50 + rng() * 21, 4);
      const edge = ctx.createRadialGradient(128, 132, 94, 128, 128, 127);
      edge.addColorStop(0, "white"); edge.addColorStop(.72, "rgba(255,255,255,.86)"); edge.addColorStop(1, "transparent");
      ctx.globalCompositeOperation = "destination-in"; ctx.fillStyle = edge; ctx.fillRect(0, 0, w, h);
    });
    const crownMat = new T.MeshLambertMaterial({map: crownMap, alphaTest: .42, side: T.DoubleSide});
    const crownSkin = texture(256, 192, (ctx, w, h) => {
      const rng = random(228);
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 1700; i++) {
        const x = rng() * w, y = rng() * h, grain = tileNoise(x / w, y / h, 12, 51);
        const light = Math.round(68 + rng() * 50 + grain * 100);
        ctx.fillStyle = "rgb(" + (light - 6) + "," + (light + 12) + "," + (light - 3) + ")";
        const r = 2.4 + rng() * 4.8, a = rng() * Math.PI;
        for (const ox of x < 8 ? [0, w] : x > w - 8 ? [0, -w] : [0]) {
          ctx.beginPath(); ctx.ellipse(x + ox, y, r, r * .59, a, 0, TAU); ctx.fill();
        }
      }
    }, true);
    crownSkin.repeat.set(2, 1);
    const crownSurface = new T.MeshLambertMaterial({map: crownSkin, alphaTest: .52, side: T.DoubleSide});
    const canopy = new T.SphereGeometry(1, 12, 8);
    const canopyVerts = canopy.attributes.position;
    for (let i = 0; i < canopyVerts.count; i++) {
      const x = canopyVerts.getX(i), y = canopyVerts.getY(i), z = canopyVerts.getZ(i);
      const f = .76 + .35 * noise(x * 3.45 + y * 2 + 18, z * 3.1 - y * 2);
      canopyVerts.setXYZ(i, x * f, y * f + .135 * Math.sin(x * 5.4 + z * 2.0), z * f);
    }
    canopy.computeVertexNormals();
    const palmColors = ["#729650", "#849950", "#628749", "#4c8052", "#929f56", "#62804e"];
    const fernColors = ["#5d8e53", "#8a9f4e", "#70915a", "#4c7962", "#829f5c", "#597d4f"];
    const bushColors = ["#6e8a53", "#628653", "#818f57", "#56734f", "#92a160", "#5e8150"];
    function stone(x, z, size, low = false, collide = true) {
      const y = ground(x, z), hh = size * range(.51, low ? .67 : .94);
      part(solidGeo.rock, mineral, choose(["#939387", "#909781", "#939880", "#858d7f", "#a4a38a"]),
        x, y + hh * .12, z, size * range(.87, 1.13), hh, size * range(.77, 1.12), range(-.3, .3), range(0, TAU), range(-.3, .3));
      if (collide && size >= .67) {
        circle(x, z, size * .75, y - .3, y + hh * .93);
        if (size > 1.6) shadeSpots.push([x + size * .3, z - size * .17, size, size * .74, .77]);
      }
    }
    function palm(x, z, h, lean = 1) {
      const y = ground(x, z), a = range(0, TAU), bend = h * range(.038, .13) * lean;
      const dx = Math.sin(a) * bend, dz = Math.cos(a) * bend, rad = h * range(.027, .042);
      const pts = [[x, y - .18, z], [x + dx * .25, y + h * .36, z + dz * .25],
        [x + dx * .72, y + h * .72, z + dz * .72], [x + dx, y + h, z + dz]];
      for (let i = 0; i < 3; i++) rod(pts[i], pts[i + 1], rad * (1 - i * .12), i === 2 ? "#78805c" : "#867e61", solidGeo.trunk, bark);
      // The palm beside the pad has a trimmed crown to clear the tail during takeoff.
      const [tx, ty, tz] = pts[3], base = range(0, TAU), span = h * range(.40, .51) * (x===11 && z===38 ? .58 : 1);
      for (let i = 0; i < 9; i++) {
        const angle = base + i * (TAU / 9) + range(-.17, .17), len = span * range(.79, 1.09);
        part(palmFrond, leaf, choose(palmColors), tx, ty - .13, tz, len, len, len,
          i % 3 === 0 ? range(-.42, -.18) : range(-.14, .30), angle, range(-.25, .25));
      }
      part(solidGeo.rock, bark, "#74724f", tx, ty - .29, tz, rad * 1.77, rad * 2.58, rad * 1.73, 0, a);
      circle(x, z, rad * .93, y, y + h * .82);
      shadeSpots.push([x + h * .27, z - h * .15, span * .91, span * .66, .65]);
    }
    function broadTree(x, z, h) {
      const y = ground(x, z), az = range(0, TAU), radius = h * range(.03, .046);
      const tx = x + range(-.44, .44), tz = z + range(-.41, .41), top = y + h * .66;
      rod([x, y - .2, z], [tx, top + h * .12, tz], radius, "#807961", solidGeo.trunk, bark);
      for (let i = 0; i < 4; i++) {
        const a = az + i * TAU / 4, ux = Math.sin(a), uz = Math.cos(a), r = h * range(.15, .24);
        const by = top + h * range(-.09, .13), bx = tx + r * ux, bz = tz + r * uz;
        rod([tx, y + h * .48, tz], [bx, by, bz], radius * .54, "#76745c", solidGeo.trunk, bark);
        const scale = h * range(.22, .34), tint = choose(bushColors);
        part(canopy, crownSurface, tint, bx, by + scale * .32, bz, scale * .97, scale * .56, scale * .91, 0, a);
        for (let j = 0; j < 3; j++) {
          const yaw = a + j * TAU / 3;
          part(solidGeo.plane, crownMat, tint, bx + Math.sin(yaw) * scale * .25, by + scale * .34,
            bz + Math.cos(yaw) * scale * .25, scale * 2.75, scale * 2.05, 1, range(-.52, .56), yaw, range(-.30, .30));
        }
        rod([x + ux * radius * 2.9, y + .04, z + uz * radius * 2.9], [x, y + radius * 3.8, z],
          radius * .43, "#807a61", solidGeo.trunk, bark);
      }
      circle(x, z, radius * 1.06, y, top);
      shadeSpots.push([x + h * .32, z - h * .18, h * .48, h * .33, .58]);
    }
    const deckWood = new T.MeshLambertMaterial({
      map: texture(256, 96, (ctx, w, h) => {
        const rng = random(86126);
        ctx.fillStyle = "#cabda1"; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 520; i++) {
          const x = rng() * w, y = rng() * h, len = 3 + rng() ** 2 * 129;
          ctx.strokeStyle = i % 4 ? "rgba(81,73,54,.23)" : "rgba(244,232,190,.57)";
          ctx.lineWidth = .6 + rng() * 1.1;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len * .5, y + rng() * 2.5, x + len, y + rng()); ctx.stroke();
        }
        for (const x of [15, w - 14]) for (const y of [16, h - 16]) {
          ctx.fillStyle = "#493f38"; ctx.beginPath(); ctx.arc(x, y, 2.3, 0, TAU); ctx.fill();
          ctx.fillStyle = "#b9b29a"; ctx.fillRect(x - 1, y - 1, 2, 1);
        }
      }, true)
    });
    deckWood.userData.parkCast = true;
    function boardwalk(d, index) {
      const yaw = Math.atan2(d.dx, d.dz), cx = (d.ax + d.bx) / 2, cz = (d.az + d.bz) / 2;
      const s = localSite(cx, cz, yaw, d.y), half = d.width / 2, boards = Math.ceil(d.len / .34);
      for (let i = 0; i < boards; i++) {
        const c = -.5 * d.len + (i + .5) * d.len / boards;
        s.box(0, -.063, c, d.width + .06, .126, d.len / boards - .013,
          ["#b6a57d", "#b09e78", "#b9ae8d", "#a8a083", "#bcac8a"][(i + index) % 5], 0, deckWood);
      }
      for (const side of [-1, 1]) {
        const a = side * (half - .15);
        s.box(a, -.32, 0, .22, .40, d.len, "#5c5b49");
        const bays = Math.ceil(d.len / 3.2);
        for (let j = 0; j <= bays; j++) {
          const c = -d.len * .5 + j * d.len / bays, p = s.at(a, 0, c);
          const bottom = Math.min(soilHeight(p[0], p[2]) - .22, d.y - .50);
          rod([p[0], bottom, p[2]], [p[0], d.y + 1.01, p[2]], .105, darkWood, solidGeo.cylinder, bark);
          s.box(a, .89, c, .25, .13, .25, j % 3 ? "#939879" : amber);
          if (j < bays && !(index===1 && side===1 && j>=bays-2)) s.rod([a, .70, c], [a, .70, c + d.len / bays], .043, "#777e67");
        }
        const opening=index===1 && side===1?2*d.len/bays:0;
        s.box(a, .97, -opening/2, .145, .105, d.len-opening+.17, "#c3b18a", 0, deckWood);
        s.block(a, -opening/2, .16, d.len-opening, -.15, 1.04);
        if(opening) {
          const z=d.len/2-1.8;
          for(const dz of [-.33,.33])s.rod([a+.24,-2.25,z+dz],[a+.24,.40,z+dz],.045,"#bbbdad");
          for(let i=0;i<8;i++)s.rod([a+.24,-.06-i*.30,z-.33],[a+.24,-.06-i*.30,z+.33],.034,"#b6a77b");
          for(const c of [z-1.4,z+1.3])s.box(a+.25,-.65,c,.27,1.02,.27,"#465654");
        }
      }
      // The graduated flood staff is read from the walkway; the lowest marks sit in the channel.
      const side = -half - .33, station = s.at(side, 0, 0), base = soilHeight(station[0], station[2]);
      s.box(side, (base - d.y + 1.52) * .5, 0, .21, 1.52 + d.y - base, .16, "#e4d7ad");
      for (let i = 0; i < 13; i++) s.box(side - .005, 1.39 - i * .23, .09, i % 2 ? .105 : .18, .052, .04, rust);
    }
    function trailSign(x, z, yaw, title, caption, pass = false) {
      const s = localSite(x, z, yaw), tone = pass ? "#774d39" : "#304f42";
      s.box(0, 1.08, 0, .19, 2.16, .2, darkWood, 0, deckWood);
      s.box(0, 1.79, 0, 3.55, .88, .18, iron);
      s.sign(0, 1.79, .105, 3.43, .78, title, caption, {bg: tone, accent: pass ? "#ead0a1" : "#d6c682"});
      s.block(0, 0, 3.55, .22, 0, 2.25);
    }
    const figGrain = texture(192, 256, (ctx,w,h) => {
      const rng = random(9874); ctx.fillStyle = "#b9b7a0"; ctx.fillRect(0,0,w,h);
      for (let i = 0; i < 330; i++) {
        const x = rng() * w, y = rng() * h, length = 6 + rng() ** 2 * 144, width = .55 + rng() ** 2 * 3.8;
        const hook = (rng() - .5) * 8, phase = rng() * TAU;
        for (const ty of [y,y - h]) {
          ctx.beginPath(); ctx.moveTo(x,ty);
          ctx.bezierCurveTo(x + hook + Math.sin(phase) * 3,ty + length * .23,x - hook,ty + length * .65,x + hook * .45,ty + length);
          ctx.strokeStyle = i % 4 ? "rgba(54,63,47,.34)" : "rgba(233,223,187,.66)"; ctx.lineWidth = width; ctx.stroke();
        }
      }
      for (let i = 0; i < 1450; i++) {
        const x = rng() * w, y = rng() * h, r = .32 + rng() ** 2 * 2.65;
        ctx.fillStyle = i % 3 ? "rgba(180,186,142,.29)" : "rgba(79,87,61,.32)";
        ctx.beginPath(); ctx.ellipse(x,y,r,r * (.4 + rng()),rng() * TAU,0,TAU); ctx.fill();
      }
    },true);
    const figBark = new T.MeshLambertMaterial({map:figGrain}); figBark.userData.parkCast = true;
    const figTrunk = (() => {
      const p = [], tex = [], ix = [], rings = [[-.12,1.93],[.06,1.36],[.20,.80],[.42,.67],[.68,.54],[.84,.41],[1,.30]], sides = 18;
      for (let j = 0; j < rings.length; j++) for (let i = 0; i <= sides; i++) {
        const [y, r] = rings[j], a = (i % sides) * TAU / sides;
        const buttress = (1 + Math.cos(a * 6 + .32)) ** 2 * Math.max(0, .39 - y) * 1.55;
        const radius = r + buttress + .085 * Math.sin(3 * a + y * 2);
        p.push(Math.cos(a) * radius + .43 * y * y, y, Math.sin(a) * radius - .26 * y);
        tex.push(i / sides * 2, y * 2.5);
        if (j < rings.length - 1 && i < sides) {
          const k = j * (sides + 1) + i, next = k + sides + 1;
          ix.push(k, next, k + 1, k + 1, next, next + 1);
        }
      }
      const g = new T.BufferGeometry(); g.setIndex(ix);
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(tex, 2));
      g.computeVertexNormals(); return g;
    })();
    const creeper = leavesGeometry((v, tri) => {
      let pair;
      for (let i = 0; i <= 13; i++) {
        const t = i / 13, x = .072 * Math.sin(t * 8.2) + .027 * Math.sin(t * 17), z = .047 * Math.sin(t * 7.1 + .45);
        const left = v(x - .005, -t, z, .70), right = v(x + .005, -t, z + .002, .75);
        if (pair) {tri(pair[0], left, right); tri(pair[0], right, pair[1]);}
        pair = [left, right];
        if (i === 0 || i > 10) continue;
        const side = i % 2 ? 1 : -1, tip = v(x + side * .060, -t - .061, z + .022, .93, .5, 1);
        const margin = v(x + side * .039, -t - .004, z + .018, .87, .15, .5);
        const back = v(x + side * .024, -t - .049, z - .009, .76, .88, .5);
        tri(left, margin, tip); tri(left, tip, back);
      }
    });
    const forestColors = ["#557652", "#779252", "#66894e", "#7a984f", "#5d7f4d", "#8a9e53"];
    function canopyTree(x, z, height) {
      const y = soilHeight(x, z), w = height * range(.034, .061), yaw = range(0, TAU), fork = y + height * .55;
      part(figTrunk, figBark, choose(["#a29b85", "#858269", "#9b8d75", "#817c65"]), x, y, z, w, height * .84, w, 0, yaw);
      const shade = choose(forestColors), span = height * range(.21, .31);
      for (let j = 0; j < 5; j++) {
        const a = yaw + j * TAU / 5 + range(-.26, .26), ux = Math.sin(a), uz = Math.cos(a);
        const r = span * range(.63, 1.09), bx = x + ux * r, bz = z + uz * r, by = y + height * range(.72,.92);
        const elbow = [x + ux * r * .45, fork + height * .12, z + uz * r * .45];
        rod([x, fork - height * range(.02,.15), z], elbow, w * .45, "#918977", solidGeo.trunk, figBark);
        rod(elbow, [bx, by, bz], w * .32, "#918773", solidGeo.trunk, figBark);
        const crown = span * range(.77, 1.17), tint = j % 2 ? shade : choose(forestColors);
        part(canopy, crownSurface, tint, bx, by, bz, crown * 1.17, crown * .59, crown * 1.11, 0, a);
        for (let k = 0; k < 2; k++) part(solidGeo.plane, crownMat, tint, bx + ux * crown * .21,
          by - crown * .08, bz + uz * crown * .21, crown * 2.75, crown * 1.98, 1, -.35 + k * .19, a + k * 1.57);
        if (j % 2 === 0 && rand() < .62) {
          const length = height * range(.30, .54);
          part(creeper, leaf, "#8a9858", bx + ux * crown * .35, by - .6, bz + uz * crown * .35,
            length, length, length, 0, a);
        }
      }
      circle(x, z, w * 1.43, y - .2, fork + height * .2);
      shadeSpots.push([x + height * .24, z - height * .19, span * 1.76, span * 1.37, .51]);
    }
    leaf.onBeforeCompile = shader => {
      shader.uniforms.islandBreeze = waterUniform;
      shader.vertexShader = "uniform float islandBreeze;\n" + shader.vertexShader.replace("#include <begin_vertex>", [
        "#include <begin_vertex>", "#ifdef USE_INSTANCING",
        "float rootPhase=dot(instanceMatrix[3].xz,vec2(.24,.17));",
        "float sway=(sin(islandBreeze*.82+rootPhase)+.33*sin(islandBreeze*1.31+rootPhase*1.5))*.013;",
        "transformed.x+=sway*(abs(position.y)*.64+abs(position.z)*.43);", "#endif"
      ].join("\n"));
    };
    const home = new T.Group(); home.name="Beach field station"; scene.add(home);
    atmosphere();
    const staticLayer=layer;
    layer=home;
    helipad(); captureHome=true; gateway(); lodge(); rover();
    relays.forEach((r,i)=>relay(r,[.82,.32,-.64][i]));
    decks.forEach(boardwalk);
    trailSign(-5.6,24,.18,"RIVER TRAIL","BOARDWALK  ↑     /     ←  MEADOW LOOP");
    trailSign(16,55,-1.15,"OCEAN BERTH","RESEARCH DOCK  →");
    trailSign(-5,-5,.08,"FERN RIVER","CROSS TO THE CANOPY TRAIL  ↑");
    for(const [x,z,h] of [[-10,38,7.8],[11,38,9.7],[-15,24,9.2],[18,22,8.4],[-15,57,8.8],[25,59,7.3]]) palm(x,z,h);
    captureHome=false;finishBatches();
    layer=staticLayer;
    const homeObstacles=obstacles.slice(), homeBoxes=boxes.slice(), homePortrait=portraitBatches.slice();
    shadeSpots.length=0;
    const sightingLane=(x,z)=>z>=11 && z<=52 && x>-13 && x<9;
    function buildWatershed(tile){
      const w=terrain.watershed,b=w.bridge,l=w.landing;
      const owns=p=>Math.floor(p.x/tileSize)===tile.cx && Math.floor(p.z/tileSize)===tile.cz;
      if(owns(b)){
        const y=tideBridge.y,half=2.30;
        box(b.x,y-.14,b.z,42,.28,4.60,"#ac9980",0,0,0,deckWood);
        for(const side of [-1,1]){
          const z=b.z+side*half;
          for(const dx of [-19,19]){
            const bottom=soilHeight(b.x+dx,z)-.24;
            box(b.x+dx,(bottom+y)/2,z,1.1,y-bottom,1.25,"#908b76",0,0,0,mineral);
          }
          // Ochre bowstring trusses leave the navigable opening completely clear.
          let last=[b.x-21,y+.48,z];
          for(let j=1;j<=12;j++){
            const t=j/12,x=b.x-21+42*t, arch=y+.48+3.1*Math.sin(t*Math.PI);
            rod(last,[x,arch,z],.16,"#b7673b");
            rod([last[0],y+.18,z],[x,arch,z],.074,"#cf8550");
            rod([x,y+.12,z],[x,arch,z],.075,"#d09d6c");
            last=[x,arch,z];
          }
          box(b.x,y+.64,z,42,.12,.16,"#ebbc7e");
          box(b.x,y-.24,z,42,.54,.28,"#795640");
          block(b.x,z,42,.19,y-.50,y+1.05);
        }
        tile.air.push(new T.Box3(new T.Vector3(b.x-21,y-.5,b.z-2.5),new T.Vector3(b.x+21,y+3.8,b.z+2.5)));
      }
      if(owns(w.footRoute[5]))trailSign(w.footRoute[5].x+2,32,-1.16,"TIDEGATE BRIDGE","HERON LAKE  →");
      if(owns(l))trailSign(l.x-10,l.z+10,0,"HERON LAKE","LANDING MEADOW  /  TIDEGATE TRAIL");
      const feeder={x:w.anchorX+12,z:terrain.riverAt(w.anchorX+12)};
      if(owns(feeder))trailSign(feeder.x,feeder.z-.9,1.45,"SHALLOWS","RESEARCH SUB  /  STAY IN MAIN CHANNEL");
      // Reeds, lilies and rounded submerged stones mark slow freshwater along the banks.
      const baseX=tile.cx*tileSize,baseZ=tile.cz*tileSize;
      if(baseX+48>w.anchorX-55 && baseX<w.anchorX+55 && baseZ<58 && baseZ+48>-82){
        const rng=random(terrain.decorationSeed(tile.cx,tile.cz)^0x74b82f);
        for(let j=0;j<140;j++){
          const x=baseX+48*rng(),z=baseZ+48*rng(),y=terrain.surface(x,z),bed=soilHeight(x,z);
          const depth=y-bed;
          if(depth<-.35 || depth>3.8 || Math.abs(z-b.z)<3.6 && Math.abs(x-b.x)<23)continue;
          const az=rng()*TAU,h=.75+.66*rng();
          if(depth<1.30) {
            part(reeds,leaf,"#899747",x,bed,z,h,h+Math.max(0,depth)*.54,h,0,az,0);
            if(depth>.10 && depth<1.05){
              for(let k=0;k<4;k++){
                const px=x+.64*rng()-.32,pz=z+.64*rng()-.32,r=.15+.22*rng();
                part(solidGeo.cylinder,surface,k%2?"#879e64":"#69905b",px,y+.017+.004*k,pz,r,.014,r*.86,0,rng()*TAU);
              }
            }
          }else {
            const r=.35+.80*rng();
            part(solidGeo.rock,mineral,"#969479",x,bed,z,r,r*.55,r*.84,.12,az);
            part(reeds,leaf,"#82975e",x+.4,bed,z+.28,h*.49,h*.52,h*.49,0,az);
            circle(x,z,r*.85,bed-.10,bed+r*.52);
          }
        }
      }
      // Port/starboard pairs are visible above the surface and from the cockpit.
      for(let i=1;i<w.route.length-1;i+=2){
        const p=w.route[i];
        for(const side of [-1,1]){
          const x=p.x+side*(p.z>43?8:5.5),z=p.z;
          if(!owns({x,z}))continue;
          const y=terrain.surface(x,z),bed=soilHeight(x,z),color=side===1?"#e4914c":"#56b69d";
          part(solidGeo.cylinder,surface,color,x,y+.08,z,.48,.31,.48);
          rod([x,y+.10,z],[x,y+1.58,z],.095,"#e3d9a7");
          part(solidGeo.cylinder,lamp,color,x,y+1.28,z,.18,.34,.18);
          rod([x,bed,z],[x,y-.12,z],.028,"#7f8975");
          for(let n=0;n<3;n++)part(solidGeo.cylinder,surface,color,x,y-1.2-n,z,.12,.14,.12);
        }
      }
    }
    function decorate(tile) {
      buildWatershed(tile);
      rand=random(terrain.decorationSeed(tile.cx,tile.cz));
      const baseX=tile.cx*tileSize,baseZ=tile.cz*tileSize;
      // This separate stream leaves the onshore decoration sequence stable for older worlds.
      const marineRandom = random(terrain.decorationSeed(tile.cx,tile.cz) ^ 0x2de5c9);
      if (baseZ+tileSize>69) for (let n=0;n<38;n++) {
        const x=baseX+marineRandom()*tileSize,z=baseZ+marineRandom()*tileSize;
        const bed=soilHeight(x,z);
        if (z<terrain.coastAt(x)+6 || bed>-3.1 || Math.hypot(x-22,z-73)<8) continue;
        const h=.52+marineRandom()*1.5, turn=marineRandom()*TAU;
        if (n%4===0) {
          const r=.8+marineRandom()*1.25;
          part(solidGeo.rock,mineral,"#8e9784",x,bed+.15,z,r,h*.67,r*.8,.12,turn,-.08);
          circle(x,z,r*1.15,bed-.2,bed+.18+h*.78);
          // Colonies of tube sponges create a different silhouette from the tall ribbon kelp.
          for(let j=0;j<5;j++) {
            const a=turn+j*2.4, w=.12+marineRandom()*.15, ht=.24+marineRandom()*.40;
            const px=x+.48*r*Math.sin(a),pz=z+.48*r*Math.cos(a),py=bed+h*.48;
            part(solidGeo.trunk,surface,j%2?"#bf795e":"#d59a64",px,py+ht*.45,pz,w,ht,w,0,turn,.12);
            part(solidGeo.cylinder,surface,"#523e33",px-ht*.055,py+ht*.96,pz,w*.59,.014,w*.59,0,turn,.12);
          }
        } else {
          for(let j=0;j<4;j++){
            const a=turn+j*1.8,s=h*(.65+.5*marineRandom());
            part(banana,leaf,j%2?"#778e49":"#99a458",x+.18*Math.sin(a),bed-.04,z+.18*Math.cos(a),
              .19*s,s*.85,.18*s,.32*Math.cos(a),a,.28*Math.sin(a));
          }
        }
      }
      const pads=[];
      for(let sz=Math.floor((baseZ-25)/terrain.sector);sz<=Math.floor((baseZ+tileSize+25)/terrain.sector);sz++)
        for(let sx=Math.floor((baseX-25)/terrain.sector);sx<=Math.floor((baseX+tileSize+25)/terrain.sector);sx++){
          const pad=terrain.landingPatch(sx,sz);if(pad)pads.push(pad);
        }
      for(let n=0;n<125;n++){
        const x=baseX+range(.1,tileSize-.1),z=baseZ+range(.1,tileSize-.1);
        const y=soilHeight(x,z), tree=n<26, trail=terrain.oldTrail(x,z);
        if(trail<(tree?5:3.6) || Math.abs(z-terrain.riverAt(x))<3 || y<-.22)continue;
        if(sightingLane(x,z) || (z>24 && z<63 && x>-44 && x<31) || (Math.abs(x-19)<4 && z>58 && z<77))continue;
        if(supplies.some(p=>Math.hypot(x-p.x,z-p.z)<2.3) || relays.some(p=>Math.hypot(x-p.x,z-p.z)<2.3))continue;
        const density=terrain.cover(x,z);
        if(tree && (rand()> .13 + density*.72 || y<.26))continue;
        // Keep the decoration RNG sequence stable outside the reserved flight footprint.
        const w=terrain.watershed;
        omitPlant=terrain.footDistance(x,z)<(tree?5.2:3.4) || Math.hypot(x-w.landing.x,z-w.landing.z)<(tree?25:15) ||
          [w.showcase.allosaurus,w.showcase.pachycephalosaurus,w.showcase.titanosaurus].some(p=>Math.hypot(x-p.x,z-p.z)<7) ||
          pads.some(pad=>Math.hypot(x-pad.x,z-pad.z)<(tree?25:15));
        capturePlant=!omitPlant;plantBounds.makeEmpty();
        if(tree){
          const ht=range(4.9,9.5)*(1+.24*density);
          if(terrain.coastAt(x)-z<17 || (density<.52 && rand()<.36)) palm(x,z,ht);
          else if(density>.63 && n%3===0)canopyTree(x,z,ht*1.33);
          else broadTree(x,z,ht);
        } else if(n%9===0){
          stone(x,z,range(.45,1.65));
        } else {
          const sz=range(.45,1.2),wet=Math.abs(z-terrain.riverAt(x))<7;
          const geom=wet?reeds:(n%4===0?fern:(n%11===0?banana:grass));
          part(geom,leaf,choose(fernColors),x,y-.02,z,sz,sz,sz,0,range(0,TAU),0,n%4!==0&&!wet);
        }
        if(!plantBounds.isEmpty())tile.air.push(plantBounds.clone());
        capturePlant=false;omitPlant=false;
      }
    }
    function loadTile(cx,cz){
      const key=cx+","+cz,tile={cx,cz,key,air:[],group:new T.Group(),heights:new Float32Array((intervals+1)**2)};
      tile.group.name="Safari tile "+key;
      tile.bed=makeBed(tile);chunks.set(key,tile);staticLayer.add(tile.group);
      const os=obstacles.length,bs=boxes.length,ps=portraitBatches.length,ds=detailedBatches.length;
      layer=tile.group;tileSigns=tile.signs=[];decorate(tile);tileSigns=null;finishBatches();layer=staticLayer;
      tile.obstacles=obstacles.splice(os);tile.boxes=boxes.splice(bs);tile.portraits=portraitBatches.splice(ps);
      tile.details=detailedBatches.splice(ds);tile.details.forEach(mesh=>mesh.visible=!qualityLow);
      shadeSpots.length=0;
    }
    function evict(tile){
      staticLayer.remove(tile.group);
      tile.bed.dispose();
      for(const mat of tile.signs){mat.map.dispose();mat.dispose();}
      tile.group.traverse(mesh=>{if(mesh.isInstancedMesh)mesh.dispose();});
      chunks.delete(tile.key);
    }
    function updateMap(cx,cz){
      const left=(cx-1)*tileSize,right=(cx+2)*tileSize,north=(cz-1)*tileSize,south=(cz+2)*tileSize;
      Object.assign(map.bounds,{minX:left,maxX:right,minZ:north,maxZ:south});
      const shore=[[left,north],[right,north]];
      for(let x=right;x>=left;x-=2)shore.push([x,clamp(terrain.coastAt(x),north,south)]);
      map.shorelines=[shore];map.trails=[[],[]];
      for(let z=north;z<=Math.min(60,south);z+=2){
        const x=terrain.routeAt(z);map.trails[0].push([x,z]);map.trails[1].push([x+terrain.forkWidth(z),z]);
      }
      const w=terrain.watershed;
      map.waterways=[{points:w.route.map(p=>[p.x,p.z]),width:14}];
      map.lakes=[{...w.lake,rx:23,rz:20}];
      map.trails.push(w.footRoute.map(p=>[p.x,p.z]));
      map.regions=[...allPlaces,{name:"Tidegate",...w.bridge},{name:"Heron Lake",...w.lake}].filter(p=>p.x>left+4&&p.x<right-4&&p.z>north+4&&p.z<south-4);
      map.landmarks=map.regions;
    }
    function stream(x,z) {
      const {cx,cz,key}=terrain.chunkAt(x,z);
      if(key===centerKey)return;
      const wanted=new Set();
      for(let j=cz-1;j<=cz+1;j++)for(let i=cx-1;i<=cx+1;i++)wanted.add(i+","+j);
      for(const tile of chunks.values())if(!wanted.has(tile.key))evict(tile);
      for(let j=cz-1;j<=cz+1;j++)for(let i=cx-1;i<=cx+1;i++)if(!chunks.has(i+","+j))loadTile(i,j);
      boxes.length=0;obstacles.length=0;portraitBatches.length=0;
      boxes.push(...homeBoxes);obstacles.push(...homeObstacles);portraitBatches.push(...homePortrait);
      for(const tile of chunks.values()){
        boxes.push(...tile.boxes);obstacles.push(...tile.obstacles);portraitBatches.push(...tile.portraits);
      }
      portraitCells=null;
      airCells.clear();for(const box of homeAir)addAirBounds(box);
      for(const tile of chunks.values())for(const box of tile.air)addAirBounds(box);
      indexSolids();updateMap(cx,cz);extendHorizon(cx,cz);centerKey=key;

      sea.position.x=cx*tileSize;sea.position.z=cz*tileSize;
      home.visible=Math.abs(x)<154&&Math.abs(z-25)<155;
    }
    function reset(seed,anchorX=168){
      if((seed>>>0) !== terrain.seed || anchorX!==terrain.watershed.anchorX){
        terrain=island.makeSafariTerrain(seed,anchorX);tideBridge=bridgeDeck();
        sea.material.uniforms.anchor.value=anchorX;for(const tile of chunks.values())evict(tile);
        centerKey="";
      }
      stream(0,48);
    }
    const homeSite={id:"home",name:"Beach helipad",x:6,z:50,y:1.52,exit:{x:0,z:48}};
    const bearings=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)]);
    function flightFloor(x,z){
      // The 3 m inner disc covers the skids/hull. Tail and rotor overhang the
      // center out to 8.8 m with at least 1.2 m underside clearance.
      let floor=Math.max(terrain.surface(x,z),ground(x,z));
      for(const [c,s] of bearings){
        floor=Math.max(floor,ground(x+c*2.8,z+s*2.8),ground(x+c*5.5,z+s*5.5)-1.2,ground(x+c*8.8,z+s*8.8)-1.2);
      }
      const near=airCells.get(Math.floor(x/12)+","+Math.floor(z/12));
      if(near)for(const box of near){
        if(box.max.y+.16<=floor || !overlaps(box,x,z,8.8))continue;
        const top=box.max.y+.16-(overlaps(box,x,z,3)?0:1.2);
        floor=Math.max(floor,top);
      }
      return floor;
    }
    function flightStream(x,z,dx=0,dz=0){
      // 12 m of lead plus the always-ready neighbouring tile covers rotor
      // sweep, a reversal and a full second of travel at cruise speed.
      const scale=12/Math.max(1,Math.hypot(dx,dz));
      stream(x+dx*scale,z+dz*scale);
    }
    function validLanding(site){
      if(!site || !chunks.has(terrain.chunkAt(site.x,site.z).key))return false;
      const reference=site.id==="home"?homeSite:site.id==="lake-clearing"?terrain.watershed.landing:terrain.landingPatch(Math.floor(site.x/terrain.sector),Math.floor(site.z/terrain.sector));
      if(!reference || reference.id!==site.id || reference.x!==site.x || reference.z!==site.z)return false;
      if(flightFloor(site.x,site.z)>site.y+.14 || !walkable(site.exit.x,site.exit.z,.4))return false;
      return true;
    }
    function landingSite(x,z,skipId){
      // Enumerate sectors in increasing lower-bound distance. The coast has
      // no land in rows south of zero, even when the aircraft is far offshore.
      const size=terrain.sector,seen=new Set(),pending=[];
      let best=skipId==="home"?null:homeSite,dist=best?Math.hypot(best.x-x,best.z-z):Infinity;
      const lakeSite=terrain.watershed.landing,ld=Math.hypot(lakeSite.x-x,lakeSite.z-z);
      if(lakeSite.id!==skipId && ld<dist){best=lakeSite;dist=ld;}
      function enqueue(cx,cz){
        const id=cx+","+cz;
        if(cz>0 || seen.has(id))return;
        seen.add(id);
        const left=cx*size,top=cz*size;
        const bound=Math.hypot(Math.max(left+21-x,0,x-left-75),Math.max(top+21-z,0,z-top-75));
        if(bound<=dist)pending.push({cx,cz,bound});
      }
      enqueue(Math.floor(x/size),Math.min(0,Math.floor(z/size)));
      while(pending.length){
        pending.sort((a,b)=>b.bound-a.bound);
        const {cx,cz,bound}=pending.pop();
        if(bound>dist)break;
        const pad=terrain.landingPatch(cx,cz);
        if(pad && pad.id!==skipId){
          const d=Math.hypot(pad.x-x,pad.z-z);
          if(d<dist || d===dist && pad.id<best.id){best=pad;dist=d;}
        }
        enqueue(cx+1,cz);enqueue(cx-1,cz);enqueue(cx,cz+1);enqueue(cx,cz-1);
      }
      return best;
    }
    function waterAt(x,z) {
      const bed=soilHeight(x,z),surface=terrain.surface(x,z),depth=Math.max(0,surface-bed);
      const habitat=depth>.09?terrain.habitat(x,z):"land";
      return {bed,surface,depth,habitat,navigable:habitat!=="feeder" && depth>=2.7};
    }
    // Three enclosing discs cover the mini sub's beam, nose and propeller.
    function hullFloor(x,z,yaw) {
      let floor=-Infinity;
      const dx=Math.sin(yaw),dz=Math.cos(yaw);
      for (const along of [-1.33,0,1.33]) {
        const cx=x+dx*along, cz=z+dz*along, radius=along===0?1.33:.99;
        for(const [u,v] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[.71,.71],[-.71,.71],[.71,-.71],[-.71,-.71]]) {
          floor=Math.max(floor,soilHeight(cx+u*radius,cz+v*radius));
        }
        if(terrain.habitat(cx,cz)==="feeder" && terrain.surface(cx,cz)-soilHeight(cx,cz)<2.7)return Infinity;
        if (Math.abs(cx-19)<1.7+radius && cz>=59-radius && cz<=73+radius) return Infinity;
        const bin=solidCells?.get(cellKey(Math.floor(cx/12),Math.floor(cz/12)));
        if (bin) for(const ob of bin.obstacles) {
          if(Math.hypot(cx-ob.x,cz-ob.z)<radius+ob.r) floor=Math.max(floor,ob.top);
        }
      }
      return floor+1.16;
    }
    function underwater(yes) {
      if (submerged===yes) return;
      submerged=yes;
      skyDome.visible=!yes;
      for(const mesh of backdrop) mesh.visible=!yes;
      scene.background.set(yes?"#458a91":"#bacfc2");
      scene.fog.color.set(yes?"#458a91":"#bbcbbc");
      scene.fog.density=yes?.033:.0102;
    }
    function area(x,z) {
      if(onDeck(tideBridge,x,z))return "Tidegate Bridge";
      const w=terrain.watershed;
      if(Math.hypot(x-w.lake.x,z-w.lake.z)<35)return "Heron Lake";
      if(terrain.inBasin(x,z) && Math.abs(x-terrain.channel(z))<20 && z>w.lake.z && z<83)
        return z>28?"Tidegate Estuary":"Willow Channel";
      if(Math.hypot(x-w.landing.x,z-w.landing.z)<14)return "Heron Lake clearing";
      if(onDeck(decks[1],x,z))return "Submarine Berth";
      if(isSafe(x,z))return "Beach Base";
      if(z>36 && x < -14 && x > -42)return "Visitor Center";
      return {beach:"Ocean Beach",river:"Fern River",ocean:"Open Ocean",meadow:"Sunbreak Meadow",
        ridge:"Redstone Ridge",forest:"Canopy Forest"}[terrain.biome(x,z)];
    }
    reset(terrain.seed);
    function animate(time) {
      waterUniform.value = time;
      const camera = scene.children.find(child => child.isPerspectiveCamera);
      if(camera)for(const mesh of backdrop)mesh.position.set(camera.position.x,0,camera.position.z);
      if (camera && camera.position.y < 28) {
        const x = Math.round(camera.position.x / 12) * 12, z = Math.round(camera.position.z / 12) * 12;
        if (sunLight.target.position.x !== x || sunLight.target.position.z !== z) {
          sunLight.target.position.set(x, 1, z); sunLight.position.set(x - 61, 62, z + 42);
        }
      }
      for (const mist of dynamicGroups) mist.mesh.position.y = mist.y + .09 * Math.sin(time * .7 + mist.phase);
    }
    function setQuality(quality) {
      const low = quality === "low" || quality === "Low" || quality === "economy";
      qualityLow=low;for(const tile of chunks.values())for(const mesh of tile.details)mesh.visible=!low;
      for (const mesh of detailedBatches) mesh.visible = !low;
      for (const mist of dynamicGroups) mist.mesh.visible = !low || mist.phase < 4;
    }
    return {start: {x: 0, z: 48, yaw: 0}, map, habitats, relays, supplies, ground, walkable, clearSight, portraitClear,
      get watershed(){return terrain.watershed;},waterAt,waterClear:clearSight,hullFloor,underwater,setSubmarineShell:shell=>{submarineShell=shell;},
      flightStream,flightFloor,landingSite,validLanding,setAircraftShell:mesh=>{aircraftShell=mesh;},
      setParkedAircraft:p=>{parkedAircraft=p?{x:p.x,z:p.z,yaw:p.yaw||0}:null;},
      isSafe, area, animate, setQuality, setRelayPower, chunkSize:tileSize, reset, stream,
      chunkAt:(x,z)=>terrain.chunkAt(x,z), activeChunks:()=>Array.from(chunks.values(),({cx,cz,key})=>({cx,cz,key})),
      routeAt:z=>terrain.routeAt(z),biome:(x,z)=>terrain.biome(x,z), terrainStats:()=>({seed:terrain.seed,
        chunks:chunks.size, detailedArea:chunks.size*tileSize**2, solids:boxes.length+obstacles.length,
        terrainVertices:chunks.size*(intervals+1)**2, bridges:decks.map(d=>({x:d.ax,z:d.az,endZ:d.bz,width:d.width,y:d.y}))})};
  };
})();
