(() => {
  "use strict";
  const I = window.DinoIsland;
  const finite = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
  const integer = (n, min, max) => Number.isInteger(n) && finite(n,min,max);
  const pose = p => p && finite(p.x,-1e7,1e7) && finite(p.z,-1e7,1e7) &&
    finite(p.yaw,-100,100) && finite(p.pitch,-1.58,1.58);
  const ids = (list, test) => Array.isArray(list) && list.length <= 256 &&
    list.every(test) && new Set(list).size === list.length;
  const validId = id => typeof id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(id);
  function validTravel(w){
    const h=w.helicopter;
    const modes=["foot","boarded","airborne","landing","submarine"];
    const waterPose=p=>pose(p) && finite(p.y,-300,100);
    if(!waterPose(w.submarine) || w.submarine.berthId!=="home" || !waterPose(w.lastSafeWater)) return false;
    return modes.includes(w.mode) && finite(h?.y,-100,300) &&
      (h.siteId===null || (typeof h.siteId==="string" && h.siteId.length>0 && h.siteId.length<=120));
  }
  function validate(w, validWildlife) {
    if(w?.formatVersion!==5 || ![3,4,5,6,I.generatorVersion].includes(w.generatorVersion) || w.catalogueVersion!==2)
      throw Error("This world needs the game version that created it. Its file is unchanged.");
    if(!I.validPopulationSettings(w.population,w.generatorVersion))throw Error("Invalid wildlife settings.");
    if(!integer(w.watershedX,168,1e7) || (w.watershedX-168)%144!==0)
      throw Error("The world file has an invalid watershed location.");
    if (!validId(w.worldId) || !integer(w.seed,0,4294967295) || !integer(w.checkpoint,1,Number.MAX_SAFE_INTEGER) ||
        !finite(w.time,0,1e10) || !pose(w.player) || !pose(w.lastSafeFoot) || !pose(w.home) || !pose(w.helicopter) ||
        !validTravel(w) || !integer(w.healthUnits,0,6) || !integer(w.score,0,1e12) ||
        !integer(w.streak,0,1e10) || !integer(w.encounters,0,1e10) ||
        !finite(w.protection,0,1e10) || typeof w.hugPending !== "boolean" ||
        !ids(w.letters,l=>typeof l==="string" && /^[A-Z]$/.test(l)) ||
        !ids(w.supplies,validId) || !validWildlife(w.wildlife))
      throw Error("The world file contains incomplete or invalid data.");
    return w;
  }
  const filename = w => "Dino-Island-"+w.worldId+".json";
  function download(w) {
    const url=URL.createObjectURL(new Blob([JSON.stringify(w)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download=filename(w);a.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  // Writes run in checkpoint order. Closing the writable publishes the complete file.
  let directory=null, queue=Promise.resolve();
  function write(w) {
    if(!directory) return Promise.resolve(false);
    const target=directory, body=JSON.stringify(w);
    const task=queue.then(async()=>{
      const handle=await target.getFileHandle(filename(w),{create:true});
      const stream=await handle.createWritable();
      try {await stream.write(body);await stream.close();}
      catch(error){try{await stream.abort();}catch{} throw error;}
      return true;
    });
    queue=task.catch(()=>{});
    return task;
  }
  async function chooseDirectory(){
    const handle=await window.showDirectoryPicker({mode:"readwrite"});
    directory=handle;
  }
  I.worldFiles={validate,download,write,chooseDirectory,
    hasDirectory:()=>!!directory,releaseDirectory:()=>{directory=null;}};
})();
