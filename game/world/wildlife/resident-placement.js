(() => {
  "use strict";
  const I=window.DinoIsland, size=I.chunkSize;
  const cellKey=(x,z)=>Math.floor(x/size)+","+Math.floor(z/size);

  function resident(origin,slot,serial,key,x,z,yaw,status="alive"){
    return {id:origin+"/"+slot+":"+serial,origin,cell:origin,slot,serial,key,
      x,z,homeX:x,homeZ:z,yaw,status,wounds:0,end:0,deadline:0,attempted:false,waiting:serial>0};
  }

  // From generator 7, history(x,z) reports the letters the family has seen
  // and those already placed nearby, so new land can respond to the outing.
  I.makePopulation=(park,seed,trial,version=I.generatorVersion,history=null)=>{
    const rules=trial||I.placementDefaults;
    const legacy=version===3;
    const generator=legacy?I.populationV3:I;
    const site=generator.makeSites(park,seed,rules,version);
    const choose=generator.makeEncounters(seed,rules,site,version,history);
    const swimmer=legacy?I.populationV3.marineSpawn.bind(null,park,seed):I.makeWaterPopulation(park,seed);
    function candidate(cx,cz,slot,serial){
      if(slot<3)return null;
      const point=swimmer(cx,cz,slot,serial);
      if(!point)return null;
      const {key,x,z,swimPhase}=point;
      if(Math.hypot(x-park.start.x,z-park.start.z)<I.minimumStart+6)return null;
      return {...resident(cx+","+cz,slot,serial,key,x,z,Math.PI/2),swimPhase};
    }

    function fits(c,spec,x,z){
      if(cellKey(x,z)!==c.key || park.isSafe(x,z) ||
        Math.hypot(x-park.start.x,z-park.start.z)<I.minimumStart)return false;
      if(!legacy && park.terrain.height(x,z)<=park.terrain.surface(x,z)+.18)return false;
      const radius=Math.min(1.65,Math.max(.4,spec.radius*.65));
      if(!park.walkable(x,z,radius,park.siteSolids(c)))return false;
      const span=Math.min(2.2,spec.length*.17);
      const rise=Math.abs(park.ground(x+span,z)-park.ground(x-span,z))+
        Math.abs(park.ground(x,z+span)-park.ground(x,z-span));
      return rise<span*(spec.length>10?.66:1.12);
    }
    function land(c,insert){
      const {cx,cz,key:origin}=c;
      const p=site(cx,cz);
      if(!p)return;
      if(legacy && p.landmark){
        const hunter=I.species[p.landmark].predator;
        const r=resident(origin,0,0,p.landmark,p.x,p.z,1.33,hunter?"alive":"down");
        r.encounter=hunter?"roaming":"injured";
        insert(r);
        return;
      }
      const {key,encounter}=legacy?choose(cx,cz,park.biome(p.x,p.z),p.trail):choose(cx,cz);
      const spec=I.species[key];
      if(!spec)return;
      const position=I.siteRandom(seed,cx,cz,3);
      for(let i=0;i<16;i++){
        const a=position()*Math.PI*2,d=generator.siteAdjustment*Math.sqrt(i/15);
        const x=p.x+d*Math.cos(a),z=p.z+d*Math.sin(a);
        if(!fits(c,spec,x,z))continue;
        const r=resident(origin,0,0,key,x,z,position()*Math.PI*2);
        r.encounter=encounter;
        if(encounter==="injured")r.status="down";
        insert(r);
        if(!p.approach && !spec.predator && r.status==="alive")addGroup(c,r,spec,insert);
        return;
      }
    }
    // Experimental social encounters consume a site. Never add a second site
    // at the same location, and never group animals on the arrival route.
    function addGroup(c,r,spec,insert){
      const rand=I.siteRandom(seed,c.cx,c.cz,4);
      if(rand()*100>=rules.groups)return;
      const spacing=Math.max(4,spec.length*.88);
      const members=[r];
      for(let i=1;i<rules.size;i++){
        const yaw=rand()*Math.PI*2;
        const x=r.x+Math.cos(yaw)*spacing,z=r.z+Math.sin(yaw)*spacing;
        if(!fits(c,spec,x,z)||members.some(m=>Math.hypot(m.x-x,m.z-z)<spacing*.9))continue;
        r.groupId=r.id;
        const member={...resident(c.key,i,0,r.key,x,z,yaw),groupId:r.id,encounter:r.encounter};
        insert(member);members.push(member);
      }
    }
    return {land,candidate};
  };
})();
