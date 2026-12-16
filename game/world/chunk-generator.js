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
  const habitats = island.habitats;
  const relays = island.relays;
  const supplies = island.supplies;
  function onDeck(s, x, z) {
    if (x < s.minX - 2.3 || x > s.maxX + 2.3 || z < s.minZ - 2.3 || z > s.maxZ + 2.3) return false;
    const t = along(s, x, z);
    return t >= 0 && t <= 1 && Math.abs((x - s.ax) * s.nx + (z - s.az) * s.nz) <= s.width / 2;
  }
  const decks = [{...segment(0,-26,0,-6),width:4.6,y:1.52},{...segment(19,59,19,73),width:3.3,y:1.48}];
  const isSafe = island.isSafe;
  const allPlaces=[{name:"Beach Base",x:0,z:48},{name:"Visitor Center",x:-29,z:44},
    {name:"Submarine Berth",x:19,z:71},{name:"Fern River",x:0,z:-16}];
  const map=island.parkMap={bounds:{},regions:[],landmarks:[],trails:[],shorelines:[]};
  island.makePark = function makePark(T, scene, seed = 1) {
    const world = {TAU, clamp, mix, smooth, random, noise, tileNoise, segment, relays, supplies, onDeck, decks, allPlaces, map, T, scene, buildWatershed};
    Object.assign(world,
      window.DinoIsland.createCamp(world),
      window.DinoIsland.createHelipad(world),
      window.DinoIsland.createVisitorCentre(world),
      window.DinoIsland.createTrailSigns(world),
      window.DinoIsland.createBoardwalk(world),
      window.DinoIsland.createBridge(world),
      window.DinoIsland.createLakeClearing(world),
      window.DinoIsland.createNavigationBuoys(world),
      window.DinoIsland.createRiverbank(world),
      window.DinoIsland.createTrees(world),
      window.DinoIsland.createGroundCover(world),
      window.DinoIsland.createPalm(world),
      window.DinoIsland.createStone(world),
      window.DinoIsland.createAtmosphere(world),
      window.DinoIsland.createGround(world),
      window.DinoIsland.createParkMaterials(world),
      window.DinoIsland.createMeshBatches(world),
      window.DinoIsland.createTerrainHorizon(world),
      window.DinoIsland.createChunkStreaming(world),
      window.DinoIsland.createSightLines(world),
      window.DinoIsland.createClearance(world),
      window.DinoIsland.createHullClearance(world),
      window.DinoIsland.createVegetation(world),
      window.DinoIsland.createMapData(world)
    );

    world.terrain = island.makeSafariTerrain(seed);
    world.tideBridge = world.bridgeDeck();
    world.tileSigns = null;
    world.rand = random(0xadc781);
    world.range = (a, b) => mix(a, b, world.rand());
    world.choose = values => values[Math.floor(world.rand() * values.length)];
    world.layer = new T.Group();
    world.layer.name = "Alpha reserve";
    scene.add(world.layer);
    world.waterY = -.48;
    world.obstacles = [];
    world.boxes = [];
    world.allSolids = {boxes: world.boxes, obstacles: world.obstacles};
    world.emptyCell = {boxes: [], obstacles: []};
    world.relayHeads = [];
    world.waterUniform = {value: 0};
    world.dynamicGroups = [];
    world.detailedBatches = [];
    world.backdrop = [];
    world.submerged = false;
    const {stoneGrain, cliffGrain, surface, rough, mineral, bark, leaf, lamp, solidGeo} = world.makeParkMaterials();
    world.cliffGrain = cliffGrain;
    world.surface = surface;
    world.rough = rough;
    world.mineral = mineral;
    world.bark = bark;
    world.leaf = leaf;
    world.lamp = lamp;
    world.solidGeo = solidGeo;
    world.batches = new Map();
    world.portraitBatches = [];
    world.transform = new T.Object3D();
    world.up = new T.Vector3(0, 1, 0);
    world.direction = new T.Vector3();
    world.parkedAircraft = {x:6,z:50,yaw:0};
    world.airCells = new Map();
    world.homeAir = [];
    world.partBounds = new T.Box3();
    world.plantBounds = new T.Box3();
    world.captureHome = false;
    world.capturePlant = false;
    world.omitPlant = false;
    world.tileSize = world.terrain.size;
    world.gridStep = world.terrain.step;
    world.intervals = world.tileSize / world.gridStep;
    world.chunks = new Map();
    world.centerKey = "";
    world.qualityLow = false;
    world.bedMaterial = new T.MeshLambertMaterial({map:stoneGrain, vertexColors:true});
    world.palette = Object.fromEntries(Object.entries({meadow:"#8d995c",forest:"#647949",ridge:"#a78960",
      beach:"#d3c193",path:"#bc9b72",mud:"#797d55",stone:"#a38968"}).map(([key,value])=>[key,new T.Color(value)]));
    world.tint = new T.Color();
    Object.assign(world, world.makeHorizon());
    world.cellKey = (i,j) => i+","+j;
    world.iron = "#33423b";
    world.ironLight = "#5a675b";
    world.concrete = "#aaa58c";
    world.timber = "#7e6346";
    world.darkWood = "#594d38";
    world.amber = "#cd9a56";
    world.rust = "#a34e39";
    world.shadeSpots = [];
    world.aircraftShell = null;
    world.submarineShell = null;
    world.aircraftRay = new T.Raycaster();
    world.aircraftHits = [];
    world.portraitRay = new T.Raycaster();
    world.portraitProbe = new T.Mesh();
    world.portraitHits = [];
    world.portraitSegment = new T.Box3();
    world.portraitUV = new T.Vector2();
    Object.assign(world, world.makeGroundCover());
    Object.assign(world, world.makeTreeCrowns());
    Object.assign(world, world.makeDeckWood());
    Object.assign(world, world.makeCanopyParts());
    world.leaf.onBeforeCompile = shader => {
      shader.uniforms.islandBreeze = world.waterUniform;
      shader.vertexShader = "uniform float islandBreeze;\n" + shader.vertexShader.replace("#include <begin_vertex>", [
        "#include <begin_vertex>", "#ifdef USE_INSTANCING",
        "float rootPhase=dot(instanceMatrix[3].xz,vec2(.24,.17));",
        "float sway=(sin(islandBreeze*.82+rootPhase)+.33*sin(islandBreeze*1.31+rootPhase*1.5))*.013;",
        "transformed.x+=sway*(abs(position.y)*.64+abs(position.z)*.43);", "#endif"
      ].join("\n"));
    };
    world.home = new T.Group(); world.home.name="Beach field station"; scene.add(world.home);
    world.atmosphere();
    world.staticLayer = world.layer;
    world.buildCamp();
    world.homeObstacles = world.obstacles.slice();
    world.homeBoxes = world.boxes.slice();
    world.homePortrait = world.portraitBatches.slice();
    world.shadeSpots.length=0;
    world.sightingLane = (x,z)=>z>=11 && z<=52 && x>-13 && x<9;
    function buildWatershed(tile){
      const w=world.terrain.watershed,b=w.bridge,l=w.landing;
      const owns=p=>Math.floor(p.x/world.tileSize)===tile.cx && Math.floor(p.z/world.tileSize)===tile.cz;
      world.buildBridge(tile, w, b, owns);
      world.markHeronLake(l, owns);
      const feeder={x:w.anchorX+12,z:world.terrain.riverAt(w.anchorX+12)};
      if(owns(feeder))world.trailSign(feeder.x,feeder.z-.9,1.45,"SHALLOWS","RESEARCH SUB  /  STAY IN MAIN CHANNEL");
      world.plantBanks(tile, w, b);
      world.markWaterCourse(w, owns);
    }
    function reset(seed,anchorX=168){
      if((seed>>>0) !== world.terrain.seed || anchorX!==world.terrain.watershed.anchorX){
        world.terrain=island.makeSafariTerrain(seed,anchorX);world.tideBridge=world.bridgeDeck();
        world.sea.material.uniforms.anchor.value=anchorX;for(const tile of world.chunks.values())world.evict(tile);
        world.centerKey="";
      }
      world.stream(0,48);
    }
    world.homeSite = {id:"home",name:"Beach helipad",x:6,z:50,y:1.52,exit:{x:0,z:48}};
    world.bearings = Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)]);
    function area(x,z) {
      if(onDeck(world.tideBridge,x,z))return "Tidegate Bridge";
      const w=world.terrain.watershed;
      if(Math.hypot(x-w.lake.x,z-w.lake.z)<35)return "Heron Lake";
      if(world.terrain.inBasin(x,z) && Math.abs(x-world.terrain.channel(z))<20 && z>w.lake.z && z<83)
        return z>28?"Tidegate Estuary":"Willow Channel";
      if(Math.hypot(x-w.landing.x,z-w.landing.z)<14)return "Heron Lake clearing";
      if(onDeck(decks[1],x,z))return "Submarine Berth";
      if(isSafe(x,z))return "Beach Base";
      if(z>36 && x < -14 && x > -42)return "Visitor Center";
      return {beach:"Ocean Beach",river:"Fern River",ocean:"Open Ocean",meadow:"Sunbreak Meadow",
        ridge:"Redstone Ridge",forest:"Canopy Forest"}[world.terrain.biome(x,z)];
    }
    reset(world.terrain.seed);
    return {start: {x: 0, z: 48, yaw: 0}, map, habitats, relays, supplies, ground: world.ground, walkable: world.walkable, walkingSurface: world.walkingSurface, clearSight: world.clearSight, portraitClear: world.portraitClear,
      inStudioGallery:world.inStudioGallery, playerGround:world.playerGround,
      get terrain(){return world.terrain;},
      get watershed(){return world.terrain.watershed;},waterAt: world.waterAt,waterClear:world.clearSight,hullFloor: world.hullFloor,underwater: world.underwater,setSubmarineShell:shell=>{world.submarineShell=shell;},
      flightStream: world.flightStream,flightFloor: world.flightFloor,landingSite: world.landingSite,validLanding: world.validLanding,setAircraftShell:mesh=>{world.aircraftShell=mesh;},
      setParkedAircraft:p=>{world.parkedAircraft=p?{x:p.x,z:p.z,yaw:p.yaw||0}:null;},
      isSafe, area, siteSolids:world.siteSolids, animate: world.animate, setQuality: world.setQuality, setRelayPower: world.setRelayPower, chunkSize:world.tileSize, reset, stream: world.stream,
      chunkAt:(x,z)=>world.terrain.chunkAt(x,z), activeChunks:()=>Array.from(world.chunks.values(),({cx,cz,key})=>({cx,cz,key})),
      routeAt:z=>world.terrain.routeAt(z),biome:(x,z)=>world.terrain.biome(x,z), terrainStats:()=>({seed:world.terrain.seed,
        chunks:world.chunks.size, detailedArea:world.chunks.size*world.tileSize**2, solids:world.boxes.length+world.obstacles.length,
        terrainVertices:world.chunks.size*(world.intervals+1)**2, bridges:decks.map(d=>({x:d.ax,z:d.az,endZ:d.bz,width:d.width,y:d.y}))})};
  };
})();
