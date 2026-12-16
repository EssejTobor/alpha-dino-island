// World-space reservations use only the seed and fixed geography. Loading order,
// graphics quality and active residents never decide whether a neighbour wins.
(() => {
  "use strict";
  const I=window.DinoIsland, size=I.chunkSize;
  const clearance=6; // maximum adjustment of a site to avoid vegetation, in metres
  const minimumStart=31;
  I.placementDefaults=Object.freeze({stride:4,gap:62,occupancy:96,opening:85,predators:24,injured:33,travelling:35,resting:28,groups:0,size:3});

  I.populationLimits={stride:[3,9],gap:[40,110],opening:[0,100],occupancy:[0,100],predators:[0,100],injured:[0,100],travelling:[0,100],resting:[0,100],groups:[0,100],size:[2,3]};
  I.validPopulationSettings=values=>Object.entries(I.populationLimits).every(([key,[min,max]])=>{
    const n=values?.[key];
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
  I.makeSites=(park,seed,rules)=>{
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
  I.siteAdjustment=clearance;
})();
