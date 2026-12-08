"use strict";

// Read the same collision surface that ordinary play uses. Navigation issues only
// real pointer movements and button presses. It never writes the player's pose.
const assert = require("node:assert/strict");
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const angle = n => Math.atan2(Math.sin(n), Math.cos(n));
const point = p => ({ x: +p.x.toFixed(2), z: +p.z.toFixed(2) });
const phaseIsEncounter = s => s.phase === "frame" || s.phase === "question";
const four = [[1,0],[0,-1],[-1,0],[0,1]];
const eight = [...four,[1,1],[-1,1],[1,-1],[-1,-1]];

// Runs inside the browser, entirely read-only. Square metres use the original
// check's four-neighbour, one-metre grid and 0.4 m player radius. The wider
// clearance layer is used only for choosing turns with a moving mouse.
function observeGrid() {
  const I = window.IslandInspection;
  const bounds = window.DinoIsland.parkMap?.bounds || {minX:-160,maxX:116,minZ:-179,maxZ:72};
  const minX = Math.floor(bounds.minX)-14, maxX = Math.ceil(bounds.maxX)+14;
  const minZ = Math.floor(bounds.minZ)-14, maxZ = Math.ceil(bounds.maxZ)+14;
  const width = maxX - minX + 1, height = maxZ - minZ + 1;
  const index = (x, z) => (z - minZ) * width + x - minX;
  const pass = new Uint8Array(width * height), seen = new Uint8Array(width * height);
  const queue = new Int32Array(width * height), regions = {};
  const x = Math.round(I.state().player.x), z = Math.round(I.state().player.z);
  let head = 0, tail = 1, clipped = false;
  queue[0] = index(x,z); seen[queue[0]] = 1; pass[queue[0]] = 1;
  const offsets = [[1,0],[-1,0],[0,1],[0,-1]];
  while (head < tail) {
    const k = queue[head++], cx = minX + k % width, cz = minZ + Math.floor(k / width);
    if (cx === minX || cx === maxX || cz === minZ || cz === maxZ) clipped = true;
    const area = I.areaAt(cx, cz);
    regions[area] = (regions[area] || 0) + 1;
    if (I.walkable(cx, cz, 0.88)) pass[k] = 2;
    for (const [dx,dz] of offsets) {
      const nx = cx + dx, nz = cz + dz;
      if (nx < minX || nx > maxX || nz < minZ || nz > maxZ) continue;
      const n = index(nx,nz);
      if (seen[n]) continue;
      seen[n] = 1;
      if (I.walkable(nx, nz, 0.4)) { pass[n] = 1; queue[tail++] = n; }
    }
  }
  const nearConnected = p => {
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (pass[index(Math.round(p.x) + dx, Math.round(p.z) + dz)]) return true;
    }
    return false;
  };
  const rows = [];
  for (let j = 0; j < height; j++) {
    let row = "";
    for (let i = 0; i < width; i++) row += "#-."[pass[j * width + i]];
    rows.push(row);
  }
  const invalidHomes = [];
  for (const [key, sites] of Object.entries(I.habitats)) for (const p of sites) {
    if (!I.walkable(p.x, p.z, 0.4) || !nearConnected(p)) invalidHomes.push({key,x:p.x,z:p.z});
  }
  return { minX, minZ, width, height, rows, regions, connectedSquareMetres: tail, clipped, invalidHomes };
}

class TrailGrid {
  constructor(grid) { Object.assign(this, grid); }
  index(p) { return (Math.round(p.z) - this.minZ) * this.width + Math.round(p.x) - this.minX; }
  xy(index) { return {x:this.minX + index % this.width, z:this.minZ + Math.floor(index / this.width)}; }
  pass(p, wide = true) {
    const char = this.rows[Math.round(p.z) - this.minZ]?.[Math.round(p.x) - this.minX];
    return char === "." || (!wide && char === "-");
  }
  nearest(p, wide) {
    if (this.pass(p, wide)) return this.index(p);
    for (let r = 1; r <= 8; r++) {
      let id = -1, d = Infinity;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const q = {x:Math.round(p.x) + dx, z:Math.round(p.z) + dz}, gap = distance(p, q);
        if (gap < d && this.pass(q, wide)) { id = this.index(q); d = gap; }
      }
      if (id >= 0) return id;
    }
    return -1;
  }
  direct(a, b, wide) {
    const steps = Math.max(1, Math.ceil(distance(a,b) / 0.42));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (!this.pass({x:a.x + (b.x-a.x)*t,z:a.z + (b.z-a.z)*t},wide)) return false;
    }
    return true;
  }
  route(start, end, wide = true) {
    if (distance(start,end) < 0.95) return [];
    if (this.direct(start,end,wide)) return [end];
    const a = this.nearest(start,wide), b = this.nearest(end,wide);
    if (a < 0 || b < 0) return wide ? this.route(start,end,false) : null;
    const prev = new Int32Array(this.width * this.height).fill(-2), queue = new Int32Array(prev.length);
    let head = 0, tail = 1; queue[0] = a; prev[a] = -1;
    while (head < tail && prev[b] === -2) {
      const k = queue[head++], p = this.xy(k);
      for (const [dx,dz] of eight) {
        const q = {x:p.x+dx,z:p.z+dz}, n = this.index(q);
        if (prev[n] !== -2 || !this.pass(q,wide)) continue;
        if (dx && dz && (!this.pass({x:p.x+dx,z:p.z},wide) || !this.pass({x:p.x,z:p.z+dz},wide))) continue;
        prev[n] = k; queue[tail++] = n;
      }
    }
    if (prev[b] === -2) return wide ? this.route(start,end,false) : null;
    const steps = [];
    for (let n=b; n>=0; n=prev[n]) steps.push(this.xy(n));
    steps.reverse();
    const result = [];
    let previous = start;
    for (let i = 0; i < steps.length;) {
      let next = i;
      while (next + 1 < steps.length && this.direct(previous,steps[next + 1],wide)) next++;
      previous = steps[next]; result.push(previous); i = next + 1;
    }
    return result;
  }
}

class MouseDriver {
  constructor(page, report) {
    this.page = page; this.report = report; this.size = page.viewportSize();
    this.held = false; this.previous = null;
    Object.assign(report, { positionSamples: 0, metresWalked: 0, maximumActiveAnimals: 0, areas: [], states: [] });
    this.seenStates = new Set(); this.actorHistory = new Map(); report.wildlifeMotion = {};
  }
  async sample() {
    const s = await this.page.evaluate(() => {
      const d = window.IslandInspection, s = d.state();
      const eye = d.ground(s.player.x,s.player.z) + 1.35, from = [s.player.x,eye,s.player.z];
      return { ...s, eye, aim:d.aim(), actors:s.actors.filter(a=>a.active).map(a=>{
        const targetY = a.y + (d.specs[a.key]?.height ?? 1.4);
        return {...a,targetY,visible:d.sight(from,[a.x,targetY,a.z])};
      }) };
    });
    const last = this.previous;
    if (last && last.seed === s.seed) {
      const walked = distance(s.player,last.player);
      assert.ok(walked <= (s.time-last.time)*6.52 + 0.055, "Player jumped outside the ordinary movement budget");
      this.report.metresWalked += walked;
    }
    assert.ok(s.actors.length <= 10, "More than ten live animals");
    this.report.maximumActiveAnimals = Math.max(this.report.maximumActiveAnimals,s.actors.length);
    this.report.positionSamples++;
    if (s.phase === "explore" && this.report.areas.at(-1)?.name !== s.area) {
      this.report.areas.push({name:s.area, ...point(s.player), time:+s.time.toFixed(2)});
    }
    for (const a of s.actors) {
      this.seenStates.add(a.state);
      const previous=this.actorHistory.get(a.id), rows=this.report.wildlifeMotion;
      const m=rows[a.key] ||= {states:[],walkingMetres:0,maxSpeed:0,maxGrade:0};
      if(!m.states.includes(a.state)) m.states.push(a.state);
      m.maxSpeed=Math.max(m.maxSpeed,a.speed||0);
      if(previous && previous.tick < a.tick) {
        const moved=distance(a,previous);
        m.walkingMetres+=moved;
        if(moved>.07) m.maxGrade=Math.max(m.maxGrade,Math.abs(a.y-previous.y)/moved);
      }
      this.actorHistory.set(a.id,a);
    }
    this.previous = s; this.onObservation?.(s); return s;
  }
  async center() { await this.page.mouse.move(this.size.width/2,this.size.height/2); }
  async hold(want) {
    if (this.held === want) return;
    if (want) await this.page.mouse.down({button:"left"});
    else await this.page.mouse.up({button:"left"});
    this.held = want;
  }
  async stop() { await this.hold(false); await this.center(); }
  async shoot() {
    await this.stop();
    await this.page.mouse.down({button:"right"}); await this.page.mouse.up({button:"right"});
  }
  async steer(s, target, walking) {
    const dx=target.x-s.player.x, dz=target.z-s.player.z;
    const yaw=angle(Math.atan2(-dx,-dz)-s.player.yaw);
    const pitch=(target.y==null?0:Math.atan2(target.y-s.eye,Math.hypot(dx,dz)))-s.player.pitch;
    const axis=(error,rate) => Math.abs(error)<0.012 ? 0 :
      -Math.sign(error)*(0.105 + 0.895 * Math.min(0.94, Math.abs(error)*4.1/rate) ** 0.8);
    await this.page.mouse.move(Math.round(this.size.width/2*(1+axis(yaw,1.73))),
      Math.round(this.size.height/2*(1+Math.max(-0.58,Math.min(0.63,axis(pitch,0.94))))));
    await this.hold(walking && Math.abs(yaw) < 0.60);
  }
  async go(goal, react, seconds = 18) {
    let s=await this.sample(), path=this.grid.route(s.player,goal);
    assert.ok(path,"No walkable route from "+JSON.stringify(point(s.player))+" to "+JSON.stringify(point(goal)));
    let i=0, lastMove=Date.now(), lastPoint=s.player, retry=false;
    const limit=Date.now()+seconds*1000;
    while (i<path.length && Date.now()<limit) {
      s=await this.sample();
      if (await react(s)) {await this.stop();return "event";}
      if (s.phase!=="explore") throw Error("Unexpected mode while walking: "+s.phase);
      if (distance(s.player,path[i]) < (i===path.length-1?1.05:0.85)) {i++;continue;}
      if (distance(lastPoint,s.player)>0.28) {lastMove=Date.now();lastPoint=s.player;}
      if (Date.now()-lastMove>4600) {
        if(retry) throw Error("Walking stalled at "+JSON.stringify(point(s.player))+" toward "+JSON.stringify(point(path[i])));
        path=this.grid.route(s.player,goal,false);assert.ok(path);i=0;retry=true;lastMove=Date.now();
      }
      await this.steer(s,path[i],true);await this.page.waitForTimeout(80);
    }
    await this.stop();return i===path.length?"arrived":"walking";
  }
  async lock(id, beforeShot) {
    await this.stop();
    const limit=Date.now()+8500;
    while (Date.now()<limit) {
      const s=await this.sample();
      if (phaseIsEncounter(s)) return true;
      if(s.phase!=="explore") return false;
      const a=s.actors.find(v=>v.id===id && !v.resolved);
      if (!a || !a.visible || distance(s.player,a)>26.6) return false;
      if(s.aim?.id===id) {
        await this.center(); await beforeShot?.(s,a);
        const current=await this.sample();
        if(phaseIsEncounter(current)) return true;
        if(current.aim?.id!==id) continue;
        await this.shoot();
        const shot=await this.sample();
        if(phaseIsEncounter(shot)) return true;
        if(shot.phase!=="explore") return false;
        // An animal can turn between seeing the reticle and a real mouse press.
        // A miss leaves the trail open and can be aimed again normally.
        this.report.missedPulses=(this.report.missedPulses||0)+1;
        await this.page.waitForTimeout(180);
        continue;
      }
      await this.steer(s,{x:a.x,y:a.targetY,z:a.z},false);await this.page.waitForTimeout(65);
    }
    await this.center();return false;
  }
}

module.exports = { observeGrid, TrailGrid, MouseDriver, distance, point, phaseIsEncounter };
