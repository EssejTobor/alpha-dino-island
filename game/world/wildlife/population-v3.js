// Existing version 3 worlds must keep their original population even on first
// visits to unexplored land or water. New worlds never enter these selectors.
(() => {
  "use strict";
  const I=window.DinoIsland, size=I.chunkSize, clearance=6;
  const noise=I.siteRandom, legacy={};
  I.populationV3=legacy;
  legacy.siteAdjustment=clearance;
  legacy.makeSites=(park,seed,rules)=>{
    const start=park.start;
    const landmarks=new Map();
    for(const key of ["allosaurus","titanosaurus","pachycephalosaurus"]){
      const p=park.watershed?.showcase[key];
      if(p)landmarks.set(Math.floor(p.x/size)+","+Math.floor(p.z/size),{...p,landmark:key,rank:3});
    }
    // The entire approach shares one chance. No retries on the first step or
    // when looking around. The species and activity follow the normal rules.
    const arrival=noise(seed,0,0,13);
    const side=arrival()<.5?-1:1;
    const beach=arrival()*100<rules.opening && rules.occupancy>0 ?
      {x:side*(3+arrival()*5),z:6+arrival()*8,approach:true,rank:2}:null;
    const offset=Math.floor(noise(seed,0,0,7)()*rules.stride);
    const rowShift=Math.ceil(rules.stride/2);

    function proposal(cx,cz){
      const key=cx+","+cz;
      if(landmarks.has(key))return landmarks.get(key);
      // Cover camp, Visitor Center and the next row revealed by leaving camp.
      if(cx>=-2 && cx<=1 && cz>=-1 && cz<=2){
        return cz===0 && cx===(side<0?-1:0)?beach:null;
      }
      // Stagger opportunities so a row of three tiles can host at most one.
      if((cx+rowShift*cz+offset)%rules.stride!==0)return null;
      const rng=noise(seed,cx,cz,1);
      if(rng()*100>=rules.occupancy)return null;
      let x=(cx+.25+.5*rng())*size,z=(cz+.25+.5*rng())*size;
      // Move an existing opportunity toward the trail. Keep its owner and
      // leave walking room on the path. The next row sits farther out.
      const trail=cz<=-2 && (cx===-1 || cx===0);
      if(trail){
        const sign=cx===0?1:-1;
        z=(cz+.38+.24*rng())*size;
        const lateral=sign*park.routeAt(z)+8+9*rng();
        x=sign*Math.max(5,Math.min(39,lateral));
      }else if(cz<=-2 && (cx===1 || cx===-2)){
        x=Math.sign(x)*(78+10*rng());
      }
      if(Math.hypot(x-start.x,z-start.z)<100)return null;
      if(park.terrain && park.terrain.height(x,z)<park.terrain.surface(x,z)-1)return null;
      return {x,z,trail,rank:rng()+(trail?1:0)};
    }
    return function site(cx,cz){
      const p=proposal(cx,cz);
      if(!p || p.landmark || p.approach)return p;
      const required=rules.gap+2*clearance;
      const reach=Math.ceil(required/size);
      for(let i=cx-reach;i<=cx+reach;i++)for(let j=cz-reach;j<=cz+reach;j++){
        if(i===cx && j===cz)continue;
        const q=proposal(i,j);
        if(!q || q.rank<p.rank)continue;
        if(q.rank===p.rank && (i>cx || i===cx && j>cz))continue;
        if(Math.hypot(q.x-p.x,q.z-p.z)<required)return null;
      }
      return p;
    };
  };

  const habitatTags={
    river:["delta","marsh"],forest:["forest","valley"],ridge:["pass","plaza"],
    meadow:["valley","delta","plaza"],beach:["marsh","delta"]
  };

  legacy.makeEncounters=(seed,rules)=>{
    const land=Object.keys(I.species).filter(k=>I.species[k].enabled && !I.species[k].aquatic && !I.species[k].aerial);
    return function choose(cx,cz,biome,trail=false){
      // Separate streams keep a change in activity odds from rerolling species.
      const rand=I.siteRandom(seed,cx,cz,2);
      const predatorShare=rules.predators/100;
      let chance=rand();
      // Pair neighbouring trail opportunities. One samples the lower half
      // of the distribution and one the upper half, in seed-chosen order.
      // This reduces long runs of healthy sightings at the same overall odds.
      if(trail){
        const row=Math.floor((-cz-2)/2);
        const first=I.siteRandom(seed,0,Math.floor(row/2),17)()<.5?0:1;
        chance=(chance+((row+first)%2))/2;
      }
      const predator=chance<predatorShare;
      const pool=land.filter(k=>I.species[k].predator===predator);
      const tags=habitatTags[biome]||[];
      const local=pool.filter(k=>tags.includes(I.species[k].habitat));
      const choices=local.length && rand()<.75?local:pool;
      const key=choices[Math.floor(rand()*choices.length)];
      const roll=I.siteRandom(seed,cx,cz,5);
      let encounter;
      if(predator)encounter="roaming";
      else if((trail?(chance-predatorShare)/(1-predatorShare):roll())*100<rules.injured)encounter="injured";
      else if(roll()*100<rules.travelling)encounter="travelling";
      else encounter=roll()*100<rules.resting?"resting":"grazing";
      return {key,encounter};
    };
  };


  legacy.marineSpawn=function(park,seed,cx,cz,slot,serial){
    if(!park.waterAt || slot<3 || slot>4)return null;
    if(park.watershed && slot===3){
      for(const key of ["sarcosuchus","diplocaulus"]){
        const p=park.watershed.showcase[key];
        if(Math.floor(p.x/I.chunkSize)===cx && Math.floor(p.z/I.chunkSize)===cz && park.waterAt(p.x,p.z).depth>1.1)
          return {key,x:p.x,z:p.z,swimPhase:0};
      }
    }
    const shelf=cx===0 && cz===2;
    const rng=I.random((seed^Math.imul(cx,2246822519)^Math.imul(cz,3266489917)^Math.imul(slot,6673)^serial)>>>0);
    if(!shelf && slot===4)return null;
    const x=shelf?(slot===3?22:13):cx*I.chunkSize+14+rng()*20;
    const z=shelf?(slot===3?99:111):cz*I.chunkSize+17+rng()*16;
    const water=park.waterAt(x,z),habitat=water.habitat || "marine";
    if(["lake","estuary","stream"].includes(habitat)){
      if(water.depth<3)return null;
      const key=habitat==="estuary"?"sarcosuchus":"diplocaulus";
      return {x,z,key,swimPhase:rng()*Math.PI*2};
    }
    if(cz<2 || habitat!=="marine" || water.depth<7 || !shelf && rng()>.42)return null;
    const ocean=Object.keys(I.species).filter(k=>I.species[k].aquatic && I.species[k].habitat==="ocean");
    const key=shelf?(slot===3?"mosasaurus":"plesiosaurus"):ocean[Math.floor(rng()*ocean.length)];
    return {x,z,key,swimPhase:shelf?(slot===3?0:1):rng()*Math.PI*2};
  };

})();
