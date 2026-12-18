(() => {
  "use strict";
  const I=window.DinoIsland;
  const cellSize=I.chunkSize;
  const coordLimit=1e8;
  const finite=v=>Number.isFinite(v) && Math.abs(v)<=coordLimit;
  const cellKey=(x,z)=>Math.floor(x/cellSize)+","+Math.floor(z/cellSize);
  const cellPattern=/^-?(?:0|[1-9]\d*),-?(?:0|[1-9]\d*)$/;
  const states=new Set(["alive","down","healed","stunned","retreat","retired"]);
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
        ![r.attempted,r.waiting].every(v=>typeof v==="boolean")) return false;
      if(r.encounter!==undefined && (!Object.hasOwn(I.encounters,r.encounter) ||
        r.slot>=3 || (r.encounter==="roaming")!==I.species[r.key].predator))return false;
      if(r.started!==undefined && typeof r.started!=="boolean")return false;
      if(r.seen!==undefined && typeof r.seen!=="boolean")return false;
      if(I.species[r.key].aerial || Boolean(I.species[r.key].aquatic)!==(r.slot>=3) || (r.slot>=3 && !Number.isFinite(r.swimPhase)))return false;
      if((r.status==="down" || r.status==="healed") && I.species[r.key].predator) return false;
      if((r.status==="retreat" || r.status==="stunned") && !I.species[r.key].predator) return false;
      ids.add(r.id);
    }
    return data.discovered.every(k=>typeof k==="string" && Object.hasOwn(I.species,k));
  }
  I.makeResidentBook=(park,seed,saved,experiment=null,version=I.generatorVersion)=>{
    const regions=new Set(saved?.regions || []);
    const records=new Map();
    const cells=new Map();
    const deadlines=new Set(),attempts=new Set();
    const vacant=new Map();
    // Letters the family has met anywhere, and unseen letters already waiting
    // within 250 m of a new site. Generator 7 uses both to avoid repeats.
    function history(x,z){
      const seen=new Map(),near=new Map();
      for(const r of records.values()){
        const letter=I.species[r.key].letter;
        if(r.seen)seen.set(letter,(seen.get(letter)||0)+1);
        else if(r.status!=="retired" && Math.hypot(r.homeX-x,r.homeZ-z)<250)
          near.set(letter,(near.get(letter)||0)+1);
      }
      return {seen,near};
    }
    const population=I.makePopulation(park,seed,experiment,version,history);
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
      if(r.slot<3)return;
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
    const marineRegions=new Set(version===3?[]:regions);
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
          const r=population.candidate(c.cx,c.cz,slot,0);
          if(r)insert(r);
        }
      }
      if(regions.has(c.key)) return;
      regions.add(c.key);
      population.land(c,insert);
    }
    function retire(r){
      if(r.status==="retired") return;
      r.status="retired";r.end=0;deadline(r,0);vacancy(r);
      cells.get(r.cell)?.delete(r);
    }
    function replenish(r) {
      const [cx,cz]=r.origin.split(",").map(Number);
      const next=population.candidate(cx,cz,r.slot,r.serial+1);
      if(next) insert(next);
    }
    // Plan the next strip before it enters view. Visit only once, including
    // empty cells. Query residents by current location, never by birthplace.
    function around(x,z,radius=I.settings.wildlifeSight){
      const {cx,cz}=park.chunkAt(x,z);
      const cells=park.activeChunks(),detailed=new Set(cells.map(c=>c.key));
      const span=Math.ceil(radius/cellSize);
      for(let i=cx-span;i<=cx+span;i++)for(let j=cz-span;j<=cz+span;j++){
        const key=i+","+j;
        if(detailed.has(key))continue;
        const dx=Math.max(0,i*cellSize-x,x-(i+1)*cellSize);
        const dz=Math.max(0,j*cellSize-z,z-(j+1)*cellSize);
        if(dx*dx+dz*dz<=radius*radius)cells.push({cx:i,cz:j,key});
      }
      for(const cell of cells)visit(cell);
      return cells.flatMap(c=>Array.from(list(c.key)));
    }
    function list(cell){return cells.get(cell) || [];}
    function encode(discovered) {
      return {regions:[...regions],residents:[...records.values()].map(r=>({...r})),discovered:[...discovered]};
    }
    return {visit,around,records,list,move,deadline,deadlines,attempts,retire,replenish,encode};
  };
  I.validateResidents=validSave;
})();
