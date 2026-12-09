(() => {
  "use strict";
  const I=window.DinoIsland;
  const cellSize=I.chunkSize;
  const residentsPerCell = 2, residentsAtStart = 3;
  const predatorChance = .43, habitatMatchChance = .55;
  const coordLimit=1e8;
  const finite=v=>Number.isFinite(v) && Math.abs(v)<=coordLimit;
  const cellKey=(x,z)=>Math.floor(x/cellSize)+","+Math.floor(z/cellSize);
  const cellPattern=/^-?(?:0|[1-9]\d*),-?(?:0|[1-9]\d*)$/;
  const states=new Set(["alive","down","healed","stunned","retreat","retired"]);
  function hash(seed,cx,cz,slot,gen) {
    let h=(seed^0xf19b34b7)>>>0;
    for(const n of [1,cx,cz,slot,gen]){
      h=Math.imul(h^(n|0),0x85ebca6b);
      h=Math.imul(h^(h>>>13),0xc2b2ae35);
      h^=h>>>16;
    }
    return h>>>0;
  }
  function validSave(data){
    if(!data || !Array.isArray(data.regions) || !Array.isArray(data.residents) || !Array.isArray(data.discovered)) return false;
    const regions=new Set(data.regions);
    if(regions.size!==data.regions.length || !data.regions.every(k=>typeof k==="string" && cellPattern.test(k))) return false;
    const ids=new Set();
    for(const r of data.residents){
      if(!r || !regions.has(r.origin) || typeof r.id!=="string" || ids.has(r.id) ||
        !Number.isSafeInteger(r.slot) || r.slot<0 || r.slot>4 || !Number.isSafeInteger(r.serial) || r.serial<0 ||
        r.id!==r.origin+"/"+r.slot+":"+r.serial || !Object.hasOwn(I.species,r.key) ||
        !states.has(r.status) || ![r.x,r.z,r.homeX,r.homeZ,r.yaw,r.end,r.deadline].every(finite) ||
        r.end<0 || r.deadline<0 || r.cell!==cellKey(r.x,r.z) || r.origin!==cellKey(r.homeX,r.homeZ) ||
        !Number.isInteger(r.wounds) || r.wounds<0 || r.wounds>4 ||
        ![r.attempted,r.waiting,r.tutorial].every(v=>typeof v==="boolean")) return false;
      if(Boolean(I.species[r.key].aquatic)!==(r.slot>=3) || (r.slot>=3 && !Number.isFinite(r.swimPhase)))return false;
      if((r.status==="down" || r.status==="healed") && I.species[r.key].predator) return false;
      if((r.status==="retreat" || r.status==="stunned") && !I.species[r.key].predator) return false;
      ids.add(r.id);
    }
    return data.discovered.every(k=>typeof k==="string" && Object.hasOwn(I.species,k));
  }
  I.makeResidentBook=(park,seed,saved)=>{
    const regions=new Set(saved?.regions || []);
    const records=new Map();
    const cells=new Map();
    const deadlines=new Set(),attempts=new Set();
    const vacant=new Map();
    const species=Object.keys(I.species).filter(k=>I.species[k].enabled && !I.species[k].aquatic);
    // Keep the original campsite distribution reproducible across catalogue revisions.
    const initial=species.filter(k=>!I.species[k].shoreExpansion);
    function bucket(cell){
      if(!cells.has(cell)) cells.set(cell,new Set());
      return cells.get(cell);
    }
    function insert(r){
      records.set(r.id,r);
      if(r.status!=="retired") bucket(r.cell).add(r);
      if(r.deadline) deadlines.add(r);
      if(r.attempted && !r.deadline && r.status==="down") attempts.add(r);
    }
    function vacancy(r){
      if(!vacant.has(r.origin)) vacant.set(r.origin,new Set());
      vacant.get(r.origin).add(r);
    }
    for(const r of saved?.residents || []) insert({...r});
    for(const r of records.values()){
      if(r.status==="retired" && !records.has(r.origin+"/"+r.slot+":"+(r.serial+1))) vacancy(r);
    }
    function move(r,x,z,yaw) {
      const next=cellKey(x,z);
      if(next!==r.cell){
        cells.get(r.cell)?.delete(r);
        bucket(next).add(r);r.cell=next;
      }
      r.x=x;r.z=z;r.yaw=yaw;
    }
    function deadline(r,at){
      r.deadline=at;
      if(at) deadlines.add(r);else deadlines.delete(r);
      if(!at && r.attempted && r.status==="down") attempts.add(r);else attempts.delete(r);
    }
    const habitatTags={
      river:["delta","marsh"],forest:["forest","valley"],ridge:["pass","plaza"],
      meadow:["valley","delta","plaza"],beach:["marsh","delta"]
    };
    function candidate(cx,cz,slot,serial){
      const rng=I.random(hash(seed,cx,cz,slot,serial));
      const first=cx===0 && cz===0 && serial===0;
      const grazer=cx===-1 && cz===0 && slot===0 && serial===0;
      const special=first && slot<2 || grazer;
      const wantsPredator=special?!grazer && slot===0:rng()<predatorChance;
      const choices=(first || special?initial:species).filter(k=>I.species[k].predator===wantsPredator);
      const origin=cx+","+cz;
      if(slot===0 && park.watershed){
        for(const key of ["allosaurus","titanosaurus","pachycephalosaurus"]){
          const p=park.watershed.showcase[key];
          if(cellKey(p.x,p.z)!==origin)continue;
          const down=serial===0 && key!=="allosaurus";
          return {id:origin+"/"+slot+":"+serial,origin,cell:origin,slot,serial,key,x:p.x,z:p.z,
            homeX:p.x,homeZ:p.z,yaw:1.33,status:down?"down":"alive",wounds:0,end:0,deadline:0,
            attempted:false,waiting:serial>0,tutorial:false};
        }
      }
      if(slot>=3){
        const site=I.marineSpawn(park,seed,cx,cz,slot,serial);
        if(!site)return null;
        const {key,x,z,swimPhase}=site;
        return {id:origin+"/"+slot+":"+serial,origin,cell:origin,slot,serial,key,
          x,z,homeX:x,homeZ:z,yaw:Math.PI/2,swimPhase,status:"alive",wounds:0,end:0,
          deadline:0,attempted:false,waiting:serial>0,tutorial:false};
      }
      for(let n=0;n<35;n++){
        const x=special?(grazer?-9:slot===0?0:3):cx*cellSize+3+rng()*(cellSize-6);
        const z=special?(grazer?20:slot===0?35:17):cz*cellSize+3+rng()*(cellSize-6);
        const habitat=habitatTags[park.biome(x,z)] || [];
        const local=choices.filter(k=>habitat.includes(I.species[k].habitat));
        const pool=!special && local.length && rng()<habitatMatchChance ? local : choices;
        const key=pool[Math.floor(rng()*pool.length)];
        const spec=I.species[key],radius=Math.max(.28,Math.min(1.25,spec.radius*.65));
        if(!special && spec.shoreExpansion && park.ground){
          const reach=Math.min(2.2,spec.length*.17);
          const rise=Math.abs(park.ground(x+reach,z)-park.ground(x-reach,z))+
            Math.abs(park.ground(x,z+reach)-park.ground(x,z-reach));
          if(rise>reach*(spec.length>10?.52:1.12))continue;
        }
        if(!park.walkable(x,z,radius) || (!special && (park.isSafe(x,z) || (Math.abs(x)<8 && z>10 && z<43)))) continue;
        return {id:origin+"/"+slot+":"+serial,origin,cell:cellKey(x,z),slot,serial,key,
          x,z,homeX:x,homeZ:z,yaw:special?1.16:rng()*6.28,
          status:special && slot===1?"down":"alive",wounds:0,end:0,deadline:0,attempted:false,waiting:serial>0,tutorial:first && slot===0};
      }
      return null;
    }
    const marineRegions=new Set();
    function visit(c){
      const vacancies=vacant.get(c.key);
      if(vacancies){
        for(const r of vacancies) replenish(r);
        vacant.delete(c.key);
      }
      if(!marineRegions.has(c.key)){
        marineRegions.add(c.key);
        for(const slot of [3,4]){
          if(records.has(c.key+"/"+slot+":0"))continue;
          const r=candidate(c.cx,c.cz,slot,0);
          if(r)insert(r);
        }
      }
      if(regions.has(c.key)) return;
      regions.add(c.key);
      const count=c.cx===0 && c.cz===0?residentsAtStart:residentsPerCell;
      for(let i=0;i<count;i++){
        const r=candidate(c.cx,c.cz,i,0);
        if(r) insert(r);
      }
    }
    function retire(r){
      if(r.status==="retired") return;
      r.status="retired";r.end=0;deadline(r,0);vacancy(r);
      cells.get(r.cell)?.delete(r);
    }
    function replenish(r) {
      const [cx,cz]=r.origin.split(",").map(Number);
      const next=candidate(cx,cz,r.slot,r.serial+1);
      if(next) insert(next);
    }
    function list(cell){return cells.get(cell) || [];}
    function encode(discovered) {
      return {regions:[...regions],residents:[...records.values()].map(r=>({...r})),discovered:[...discovered]};
    }
    return {visit,records,list,move,deadline,deadlines,attempts,retire,replenish,encode};
  };
  I.validateResidents=validSave;
})();
