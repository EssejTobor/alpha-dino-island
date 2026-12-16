/* Generation 2 preserves the original beach terrain outside its new watershed. Coordinates and dimensions are in metres, positive Z points seaward. */
(() => {
  "use strict";
  const island = window.DinoIsland ||= {};
  const size = island.chunkSize, step = 1.5;
  const clamp = n => Math.max(0, Math.min(1, n));
  function smooth(a, b, n) {
    const t = clamp((n - a) / (b - a));
    return t * t * (3 - 2 * t);
  }
  function hash(seed, x, z, purpose) {
    let v = seed ^ Math.imul(x, 0x27d4eb2d) ^ Math.imul(z, 0x165667b1) ^ Math.imul(purpose, 0x85ebca6b);
    v = Math.imul(v ^ (v >>> 16), 0x7feb352d);
    v = Math.imul(v ^ (v >>> 15), 0x846ca68b);
    return (v ^ (v >>> 16)) >>> 0;
  }
  function chunkAt(x, z) {
    const cx = Math.floor(x / size), cz = Math.floor(z / size);
    return {cx, cz, key: cx + "," + cz};
  }
  // A migrated watershed occupies three whole unvisited coastal columns. Its
  // saved anchor fixes the layout even after the player explores farther east.
  island.watershedAnchor=function(regions=[]){
    const occupied=new Set();
    for(const key of regions){
      const [cx,cz]=key.split(",").map(Number);
      if(cx>=2 && cz>=-3 && cz<=2) occupied.add(Math.floor((cx-2)/3));
    }
    let band=0;
    while(occupied.has(band)) band++;
    return 168+144*band;
  };
  island.makeSafariTerrain = function makeSafariTerrain(worldSeed,anchorX=168) {
    const seed = worldSeed >>> 0;
    const phase = [0, 1, 2, 3, 4].map(i => hash(seed, 0, i, 1) / 4294967296 * Math.PI * 2);
    const sin = Math.sin;
    const routeAt = z => smooth(-27, -82, z) * (14 * sin(z * .022 + phase[2]) + 9 * sin(z * .043 + phase[0]));
    function forkWidth(z) {
      if (z <= -31 && z >= -102) return 18 * sin(Math.PI * (-z - 31) / 71);
      if (z <= 19 && z >= 1) return -13 * sin(Math.PI * (19 - z) / 18);
      return 0;
    }
    function oldTrail(x, z) {
      if (z > 60) return Math.min(15, Math.abs(x - 19)) + Math.max(0, z - 68);
      const path = routeAt(z);
      const lodgeWalk = Math.abs(z - 42) + Math.max(0, -23 - x, x);
      const berthWalk = Math.abs(x - (z - 47) * 1.12) + Math.max(0, 47 - z, z - 65);
      return Math.min(Math.abs(x - path), Math.abs(x - path - forkWidth(z)), lodgeWalk, berthWalk);
    }
    const coastAt = x => 67 + smooth(18, 75, Math.abs(x)) * (7 * sin(x * .027 + phase[0]) + 4 * sin(x * .077 + phase[3]));
    const riverAt = x => -16 + 4.5 * (sin(.047*x+phase[1])-sin(phase[1])) + 3.5 * (sin(.061*x+phase[4])-sin(phase[4]));
    function cover(x, z) {
      return clamp(.43 + .28*sin(x*.041+phase[2]) * sin(z*.037+phase[3]) + .23*sin(z*.018-x*.019+phase[4])
        + .34*smooth(-40,-76,z) * Math.exp(-Math.pow((x-routeAt(z))/28, 2)));
    }
    const at=(x,z)=>({x,z});
    const channel=z=>anchorX+6*sin((z-18)*.053+phase[0])+3.7*sin(z*.087+phase[3]);
    const lake=at(channel(-53),-53), mouth=at(channel(65),65), bridge=at(channel(25),25);
    const landing={id:"lake-clearing",name:"Heron Lake clearing",x:anchorX+42,z:-52,y:2.60,
      exit:{x:anchorX+37,z:-52}};
    const route=[99,78,65,49,36,25,12,-2,-16,-30,-42,-53].map(z=>at(channel(z),z));
    const left=at(bridge.x-23,25),right=at(bridge.x+23,25);
    const footRoute=[at(0,48),at(0,57.8),at(31,57.8),at(50,45),at(anchorX-34,45),left,
      right,at(anchorX+35,11),at(anchorX+37,-23),landing.exit];
    const showcase={allosaurus:at(anchorX-32,32),titanosaurus:at(anchorX+32,5),
      pachycephalosaurus:at(anchorX+33,-73),sarcosuchus:at(channel(30)+2.5,30),diplocaulus:at(lake.x+10,lake.z+2)};
    const watershed={anchorX,route,footRoute,bridge,landing,lake,mouth,showcase};
    const footSegments=footRoute.slice(1).map((p,i)=>{
      const a=footRoute[i],dx=p.x-a.x,dz=p.z-a.z;
      return {a,dx,dz,inv:1/(dx*dx+dz*dz),minZ:Math.min(a.z,p.z)-8,maxZ:Math.max(a.z,p.z)+8};
    });
    function footDistance(x,z){
      if(z<-62 || z>65 || x<-8 || x>anchorX+53)return 99;
      let near=99;
      for(const s of footSegments){
        if(z<s.minZ || z>s.maxZ)continue;
        const dx=x-s.a.x,dz=z-s.a.z,t=clamp((dx*s.dx+dz*s.dz)*s.inv);
        near=Math.min(near,Math.hypot(dx-t*s.dx,dz-t*s.dz));
      }
      return near;
    }
    const trail=(x,z)=>Math.min(oldTrail(x,z),footDistance(x,z));
    const inBasin=(x,z)=>Math.abs(x-anchorX)<69 && z<101 && z>-94;
    // Low coastal relief gives the inlet an 88 cm rise from sea to lake.
    const surface=(x,z)=>-.48+.88*smooth(68,-43,z)*smooth(67,38,Math.abs(x-anchorX))*smooth(-93,-80,z);
    const lakeDistance=(x,z)=>Math.hypot((x-lake.x)/23,(z-lake.z)/20);
    const streamWidth=z=>6.7+5*smooth(32,71,z);
    // Include the sloping margins of the channels, even on the dry side.
    function onBank(x,z){
      return Math.abs(z-riverAt(x))<8 || (inBasin(x,z) &&
        (lakeDistance(x,z)<1.32 || (z>lake.z && z<coastAt(x) && Math.abs(x-channel(z))<streamWidth(z)+7)));
    }
    function habitat(x,z){
      if(inBasin(x,z)){
        if(lakeDistance(x,z)<1.10)return "lake";
        if(z>lake.z && z<84 && Math.abs(x-channel(z))<streamWidth(z)+3.4)
          return z>22?"estuary":"stream";
        if(Math.abs(z-riverAt(x))<4.4)return "feeder";
      }
      return z>coastAt(x)-1?"marine":"land";
    }
    function originalHeight(x, z) {
      const coast = coastAt(x) - z, river = Math.abs(z-riverAt(x));
      const camp = Math.max(smooth(33, 45, Math.abs(x)), smooth(25, 5, z));
      const roll = .75*sin(.07*x+.034*z+phase[0])+.58*sin(.052*z-.043*x+phase[2]);
      const ridge = Math.pow(.5+.5*sin(.028*x-.033*z+phase[1]),3) * (1.7+4.1*smooth(-28,-80,z));
      const wild = 2.05+roll+ridge;
      let h = 1.52 + camp * (wild-1.52);
      const approaches = smooth(5.5, 2.6, Math.abs(x)) * smooth(14, 7.5, river);
      h += (1.52-h)*approaches;
      h = -1.78+(h+1.78)*smooth(1.75,6.5,river);
      const beach = -2.8 + (h + 2.8) * smooth(-5.5, 6.5, coast);
      if (coast >= -2) return beach;
      // All offshore heights are sampled from absolute world coordinates, including tile edges.
      const offshore = -coast;
      const shelf = 8.8 * smooth(2, 31, offshore) + 12.5 * smooth(29, 65, offshore);
      const swell = sin(x*.084 + phase[2]) + .8*sin(z*.11 + phase[0]) + .6*sin((x+z)*.16);
      return beach - shelf + smooth(8, 40, offshore) * swell;
    }
    function height(x,z){
      const original=originalHeight(x,z);
      if(!inBasin(x,z))return original;
      let y=original;
      // A continuous channel is carved from a coordinate function shared by both banks.
      const offset=Math.abs(x-channel(z)),width=streamWidth(z);
      const influence=smooth(width+5,width-1.1,offset)*smooth(-62,-44,z)*smooth(100,82,z);
      const basin=smooth(1.22,.84,lakeDistance(x,z));
      y=Math.min(y,original+influence*(-8.9+.45*sin(x*.2+z*.15)-original),
        original+basin*(-11.1+1.1*sin(z*.12+phase[2])-original));
      // Grade the trail across the banks, leaving a full open span under the bridge.
      const bridgeGap=Math.abs(z-bridge.z)<7 && Math.abs(x-bridge.x)<17;
      const bank=bridgeGap?0:smooth(6,2.3,footDistance(x,z))*smooth(95,116,x-anchorX+168);
      y+=bank*(2.60-y);
      const deckBanks=smooth(7,2.6,Math.abs(z-bridge.z))*smooth(25,21,Math.abs(x-bridge.x));
      y+=deckBanks*(Math.min(2.60,y)-y);
      const flat=smooth(14,10.4,Math.hypot(x-landing.x,z-landing.z));
      y+=flat*(landing.y-y);
      for(const p of [showcase.allosaurus,showcase.titanosaurus,showcase.pachycephalosaurus]){
        const d2=(x-p.x)**2+(z-p.z)**2;
        if(d2<45)y+=smooth(6.7,3.2,Math.sqrt(d2))*(2.6-y);
      }
      return y;
    }
    function soil(x,z) {
      const gx=Math.floor(x/step)*step, gz=Math.floor(z/step)*step;
      const u=(x-gx)/step, v=(z-gz)/step, b=height(gx+step,gz), c=height(gx,gz+step);
      if (u+v<1) {
        const a=height(gx,gz);
        return a+(b-a)*u+(c-a)*v;
      }
      const d=height(gx+step,gz+step);
      return d+(c-d)*(1-u)+(b-d)*(1-v);
    }
    function biome(x,z) {
      const aquatic=habitat(x,z);
      if(aquatic==="lake" || aquatic==="stream" || aquatic==="estuary")return "river";
      const coast = coastAt(x)-z;
      if (coast < -1) return "ocean";
      if (coast < 10) return "beach";
      if (Math.abs(z-riverAt(x)) < 7) return "river";
      if (cover(x,z) > .53) return "forest";
      if (height(x,z) > 4) return "ridge";
      return "meadow";
    }
    // One naturally level landing meadow per qualifying 96 m sector. The chosen
    // patch uses the same unmodified height field as worlds created on foot.
    const sector = 96, padCache = new Map();
    function landingPatch(sx,sz){
      if(sz>0) return null;
      const id="clearing/"+sx+"/"+sz;
      if(padCache.has(id)) return padCache.get(id);
      const roll=hash(seed,sx,sz,7),x0=sx*sector,z0=sz*sector;
      let best=null, bestGrade=Infinity;
      for(let i=0;i<25;i++){
        const k=(i+roll%25)%25;
        const x=x0+21+(k%5)*13.5,z=z0+21+Math.floor(k/5)*13.5;
        if(Math.abs(x)<55 && z>-38 && z<80 || coastAt(x)-z<13 || Math.abs(riverAt(x)-z)<16) continue;
        const y=soil(x,z);
        let skidHigh=y,skidLow=y,rim=0;
        for(const dx of [-2.5,0,2.5])for(const dz of [-2.5,0,2.5]){
          const h=soil(x+dx,z+dz);skidHigh=Math.max(skidHigh,h);skidLow=Math.min(skidLow,h);
        }
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4;
          rim=Math.max(rim,Math.abs(soil(x+9*Math.cos(a),z+9*Math.sin(a))-y));
        }
        const grade=skidHigh-skidLow+rim*.12;
        if(skidHigh-skidLow>.22 || rim>.70 || grade>=bestGrade) continue;
        bestGrade=grade;
        best={id,name:biome(x,z)==="forest"?"Forest clearing":biome(x,z)==="ridge"?"Ridge clearing":"Meadow clearing",
          x,z,y:skidHigh,exit:{x:x-4,z}};
      }
      if(padCache.size>=128)padCache.delete(padCache.keys().next().value);
      padCache.set(id,best);
      return best;
    }
    return {sector,landingPatch,seed,watershed,habitat,surface,onBank,oldTrail,footDistance,inBasin,channel, size, step, height, soil, trail, routeAt, forkWidth, riverAt, coastAt, cover, biome, chunkAt,
      decorationSeed:(cx,cz) => hash(seed,cx,cz,2)};
  };
})();
