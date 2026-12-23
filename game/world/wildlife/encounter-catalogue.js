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
  // Decide danger before choosing a letter. Paired path rolls spread
  // opportunities out without changing the configured predator probability.
  function activity(seed,rules,x,z,p){
    const role=I.siteRandom(seed,x,z,51);
    let roll=role();
    if(p.lane!==undefined){
      // Spread the three meadow rolls evenly. At the family setting only
      // one can be a predator, whichever way the child turns first.
      roll=(I.siteRandom(seed,0,0,55)()+(p.lane+1)/3)%1;
    }else if(p.trail){
      const pair=Math.floor(p.index/2);
      const swap=I.siteRandom(seed,p.trail,pair,54)()<.5?1:0;
      roll=(roll+(p.index+swap)%2)/2;
    }
    const predators=rules.predators/100;
    if(roll<predators)return "roaming";
    if(roll<predators+(1-predators)*rules.injured/100)return "injured";
    if(role()*100<rules.travelling)return "travelling";
    return role()*100<rules.resting?"resting":"grazing";
  }

  // Generators 4 to 6 assign initials without replacement locally. Each 288
  // by 432 m area is shuffled independently, including sites beyond the view.
  I.makeEncounters=(seed,rules,site,version=I.generatorVersion,history=null)=>{
    const species=I.species, pools=[new Map(),new Map()];
    for(const key of Object.keys(species).sort()){
      const s=species[key];
      if(!s.enabled || s.aquatic || s.aerial)continue;
      const pool=pools[+s.predator];
      if(!pool.has(s.letter))pool.set(s.letter,[]);
      pool.get(s.letter).push(key);
    }
    const letters=pools.map(pool=>[...pool.keys()].sort());
    const plans=new Map(), width=6, depth=9;
    // Some letters occur only among predators. Give those letters a better
    // chance during an already selected predator encounter. Never add a threat.
    const weight=(role,l)=>role && !pools[0].has(l)?3:1;
    function initial(role,used,draw){
      const options=letters[role], fresh=options.filter(l=>!used.has(l));
      const deck=fresh.length?fresh:options;
      let ticket=draw*deck.reduce((sum,l)=>sum+weight(role,l),0);
      return deck.find(l=>(ticket-=weight(role,l))<0);
    }
    function plan(left,top){
      const items=[],used=new Set();
      for(let x=left;x<left+width;x++)for(let z=top;z<top+depth;z++){
        const p=site(x,z);
        if(p)items.push({x,z,p,order:I.siteRandom(seed,x,z,30)()});
      }
      items.sort((a,b)=>a.order-b.order || a.z-b.z || a.x-b.x);
      for(const {x,z,p} of items){
        const encounter=activity(seed,rules,x,z,p);
        const role=+(encounter==="roaming");
        const letter=initial(role,used,I.siteRandom(seed,x,z,31)());
        const group=pools[role].get(letter);
        const key=group?.[Math.floor(I.siteRandom(seed,x,z,32)()*group.length)];
        if(key)used.add(letter);
        plans.set(x+","+z,{key,encounter});
      }
    }
    // Generator 7 decides a site's letter when the family first comes near
    // it. Each sighting of a letter makes it less likely on land generated
    // afterwards, and an unseen animal nearby discourages a close repeat.
    // The save then keeps whatever was chosen.
    if(version>=7)return (cx,cz)=>{
      const p=site(cx,cz);
      if(!p)return null;
      const encounter=activity(seed,rules,cx,cz,p);
      const role=+(encounter==="roaming"), options=letters[role];
      const {seen,near}=history?history(p.x,p.z):{seen:new Map(),near:new Map()};
      const chance=l=>weight(role,l)/(1+3*(seen.get(l)||0)+2*(near.get(l)||0));
      let ticket=I.siteRandom(seed,cx,cz,31)()*options.reduce((sum,l)=>sum+chance(l),0);
      const letter=options.find(l=>(ticket-=chance(l))<0) || options[options.length-1];
      const group=pools[role].get(letter);
      return {key:group[Math.floor(I.siteRandom(seed,cx,cz,32)()*group.length)],encounter};
    };
    return (cx,cz)=>{
      const id=cx+","+cz;
      if(!plans.has(id))plan(Math.floor((cx+3)/width)*width-3,Math.floor((cz+depth-1)/depth)*depth-depth+1);
      return plans.get(id);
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
