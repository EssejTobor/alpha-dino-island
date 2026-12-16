// An encounter sets an individual's initial condition. Later motion belongs to
// habits and hunting. A returning individual never rolls its initial state again.
(() => {
  "use strict";
  const I=window.DinoIsland;
  const entries=I.encounters=Object.freeze({
    grazing:{label:"Grazing",state:"graze",seconds:6},
    travelling:{label:"Travelling",state:"wander",seconds:12,travel:14},
    resting:{label:"Resting",state:"idle",seconds:10},
    roaming:{label:"Roaming predator",state:"wander",seconds:8,travel:8},
    injured:{label:"Injured",state:"down"}
  });
  const habitatTags={
    river:["delta","marsh"],forest:["forest","valley"],ridge:["pass","plaza"],
    meadow:["valley","delta","plaza"],beach:["marsh","delta"]
  };

  I.makeEncounters=(seed,rules)=>{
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

  I.beginEncounter=(wildlife,a,time)=>{
    const r=a.record;
    if(!r.encounter || r.status!=="alive" || r.started)return;
    const entry=entries[r.encounter];
    r.started=true;
    a.state=entry.state;
    a.nextThink=time+entry.seconds;
    if(!entry.travel)return;
    // Pick a clear initial path. Never freeze a distant predator while camp is safe.
    for(const distance of [entry.travel,4,2]){
      for(let i=0;i<12;i++){
        const angle=a.yaw+i*Math.PI/6;
        const dx=Math.sin(angle),dz=Math.cos(angle);
        let clear=true;
        for(let step=1;step<=distance;step++){
          const x=r.x+dx*step,z=r.z+dz*step;
          if(wildlife.park.isSafe(x,z)||!wildlife.park.walkable(x,z,wildlife.radius(a))){
            clear=false;break;
          }
        }
        if(!clear)continue;
        a.goal={x:r.x+dx*distance,z:r.z+dz*distance};
        a.yaw=a.group.rotation.y=angle;
        return;
      }
    }
    a.state="idle";a.nextThink=time+.5;
  };
})();
