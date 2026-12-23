// World-space reservations use only the seed and fixed geography. Loading order,
// graphics quality and active residents never decide whether a neighbour wins.
(() => {
  "use strict";
  const I=window.DinoIsland, size=I.chunkSize;
  const adjustment=3, clearance=2*adjustment; // both neighbours can shift to avoid cover
  const minimumStart=31;
  // Generator 7 (December 17): about 10% more open-country sites, twice the
  // predators of generator 6 and most remaining animals injured, so a
  // healthy grazer is the rare case. Letters respond to what the family saw.
  I.generatorVersion=7;
  I.placementDefaults=Object.freeze({stride:1.35,gap:40,occupancy:98,opening:100,predators:32,injured:78,travelling:35,resting:28,groups:0,size:3});

  I.populationLimits={stride:[1.35,9],gap:[40,110],opening:[0,100],occupancy:[0,100],predators:[0,100],injured:[0,100],travelling:[0,100],resting:[0,100],groups:[0,100],size:[2,3]};
  I.validPopulationSettings=(values,version=I.generatorVersion)=>Object.entries(I.populationLimits).every(([key,[min,max]])=>{
    const n=values?.[key];
    if(key==="stride" && n<3)return version>=6 && (n===1.5 || n===2) || version>=7 && n===1.35;
    return Number.isInteger(n) && n>=min && n<=max;
  });

  function noise(seed,x,z,stream){
    let h=seed^0xf19b34b7;
    for(const n of [x,z,stream]){
      h=Math.imul(h^n,0x85ebca6b);
      h=Math.imul(h^(h>>>13),0xc2b2ae35);
      h^=h>>>16;
    }
    return I.random(h>>>0);
  }
  I.siteRandom=noise;
  I.minimumStart=minimumStart;
  I.siteAdjustment=adjustment;

  // Anchor nearby discoveries to the geography, never to the player's route.
  // A second, staggered pattern continues across open country in every direction.
  I.makeSites=(park,seed,rules,version=I.generatorVersion)=>{
    const {start,terrain}=park, cache=new Map();
    // Old saves keep their spacing and opening even beyond explored land.
    const meadow=version>=5;
    const denser=version>=6;
    const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
    const dry=p=>terrain.height(p.x,p.z)>terrain.surface(p.x,p.z)+.18;
    const ordinary=p=>distance(p,start)>=(meadow?90:100) &&
      Math.hypot(p.x+23,p.z-47)>=(meadow?38:94) && dry(p);
    const belongs=(p,cx,cz)=>Math.floor(p.x/size)===cx && Math.floor(p.z/size)===cz;
    // The family layout uses 3,456 square metres per proposal. Keep rows
    // at least one cell plus both 2 m offsets apart so each has a home.
    const pitch=size*Math.sqrt(rules.stride/Math.sqrt(.75));
    const step=meadow ? Math.max(size+4,Math.round(pitch*.68)) : pitch;
    const interval=Math.max(rules.gap+8,meadow ? step : Math.round(pitch*.72));
    const columnWidth=meadow ? size*size*rules.stride/step : step*Math.sqrt(.75);
    const phase=noise(seed,0,0,56)()*step;
    const offset=(denser?94:meadow?101:109)+noise(seed,0,0,52)()*(meadow?3:10);
    const reservations=new Map();
    const reserve=p=>reservations.set(park.chunkAt(p.x,p.z).key,p);

    const intro=noise(seed,0,0,50);
    if(rules.occupancy && intro()*100<rules.opening){
      // Keep the first animal in the opening through the gate, off the path.
      const bearing=intro()-.5, d=39+intro()*6;
      const angle=meadow ? (bearing<0?-1:1)*(.10+.10*Math.abs(bearing)) : bearing*1.12;
      const p={x:start.x+d*Math.sin(angle),z:start.z-d*Math.cos(angle),approach:true,rank:4};
      if(meadow)p.lane=0;
      if(dry(p))reserve(p);
      // Both directions lead to another possible sighting from the gate.
      if(meadow)for(const side of [-1,1]){
        const r=noise(seed,side,0,58);
        if(r()*100>=rules.occupancy)continue;
        const x=denser ? side*(54+r()*4) : side<0 ? p.x-60-r()*3 : 78+r()*6;
        const z=16+r()*11;
        const q={x,z,approach:true,rank:4,lane:side};
        if(dry(q) && distance(p,q)>=rules.gap+clearance)reserve(q);
      }
    }

    // Lay out the finite lakeside walk by distance along its bends. Skip
    // unsuitable banks or bridges. The lake gets no guaranteed residents.
    const route=park.watershed.footRoute;
    const total=route.slice(1).reduce((m,b,i)=>m+distance(route[i],b),0);
    const first=(denser?115:meadow?166:115)+noise(seed,1,0,52)()*5, last=total-2;
    const stride=(last-first)/Math.max(1,Math.floor((last-first)/interval));
    let next=first,at=0,idx=0;
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i],length=distance(a,b);
      while(next<=at+length){
        const along=next-at, index=idx++,r=noise(seed,1,index,53);
        next+=stride;
        if(r()*100>=rules.occupancy)continue;
        const width=(11+6*r())*(r()<.5?1:-1);
        for(const side of [width,-width]){
          const p={x:a.x+((b.x-a.x)*along-(b.z-a.z)*side)/length,
            z:a.z+((b.z-a.z)*along+(b.x-a.x)*side)/length,
            trail:1,index,rank:2+r()};
          if(!ordinary(p) || reservations.has(park.chunkAt(p.x,p.z).key))continue;
          reserve(p);break;
        }
      }
      at+=length;
    }

    function proposal(cx,cz){
      const key=cx+","+cz;
      if(cache.has(key))return cache.get(key);
      let p=reservations.get(key);
      // One possible station per interval along the inland trail. Check both
      // sides before giving up on a patch of water. Only the home cell emits it.
      if(!p && Math.abs(cx)<=1 && cz<0){
        const n=Math.round((start.z-(cz+.5)*size-offset)/interval);
        if(n>=0){
          const r=noise(seed,0,n,53),z=start.z-offset-n*interval+(r()-.5)*2;
          if(r()*100<rules.occupancy){
            const width=(10+6*r())*(r()<.5?1:-1);
            const fork=terrain.forkWidth(z), x=park.routeAt(z);
            for(const dx of fork>0?[fork*.5,width,-width]:[width,-width]){
              const q={x:x+dx,z,trail:2,index:n,rank:3+r()};
              if(!ordinary(q))continue;
              if(belongs(q,cx,cz))p=q;
              break;
            }
          }
        }
      }
      if(!p){
        // The trail takes the centre column. Stagger the next columns
        // beside it so discarding a close neighbour cannot empty a whole strip.
        const x=(cx+.5)*size, inset=denser?0:Math.sign(x)*(meadow?-10:21);
        const col=Math.round((x-inset)/columnWidth);
        const base=meadow && Math.abs(col)===1 ? 21+noise(seed,col,0,59)()*7 : phase+(col&1)*step/2;
        const row=Math.round(((cz+.5)*size-base)/step);
        const r=noise(seed,col,row,57),angle=r()*2*Math.PI,jitter=10*Math.sqrt(r());
        // Limit motion along a row to 2 m before adjusting for footing.
        const q={x:inset+col*columnWidth+Math.cos(angle)*jitter,
          z:base+row*step+Math.sin(angle)*(meadow?2:jitter),rank:r()};
        if(col && belongs(q,cx,cz) && r()*100<rules.occupancy && ordinary(q))p=q;
      }
      cache.set(key,p||null);
      return p;
    }
    // Leave breathing room beside both paths. The same neighbours take part
    // regardless of which cells are loaded, even across a planning boundary.
    const flank=Math.max(rules.gap+clearance,denser?46:meadow?60:76);
    const reach=Math.ceil(flank/size);
    return (cx,cz)=>{
      const p=proposal(cx,cz);
      if(!p || p.approach)return p;
      for(let x=cx-reach;x<=cx+reach;x++)for(let z=cz-reach;z<=cz+reach;z++){
        if(x===cx && z===cz)continue;
        const q=proposal(x,z);
        if(!q || q.rank<p.rank || (q.rank===p.rank && (x>cx || x===cx && z>cz)))continue;
        const separation=!p.trail && q.trail?flank:rules.gap+clearance;
        if(distance(q,p)<separation)return null;
      }
      return p;
    };
  };
})();
