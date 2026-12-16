/* Supplied land animals. Local data scripts are fetched only at encounter distance. */
(() => {
  "use strict";
  const I=window.DinoIsland,previous=I.makeCreature;
  const keys=new Set(["anky","baryonyx","brachio","carno","gallimimus","iguanodon","indoraptor","pachycephalosaurus","raptor","rex","stego","styracosaurus","titanosaurus","trike"]);
  const pending=new Map(),library=new Map();
  I.registerLandArt=(key,data)=>{library.set(key,{data,users:0,lastUse:performance.now(),resources:null});};
  function request(key){
    if(library.has(key))return Promise.resolve(library.get(key));
    if(pending.has(key))return pending.get(key);
    const promise=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src=I.speciesArt[key];
      script.onload=()=>{script.remove();pending.delete(key);const asset=library.get(key);if(asset)resolve(asset);else reject(Error("Invalid supplied land model: "+key));};
      script.onerror=()=>{script.remove();pending.delete(key);reject(Error("Missing supplied land model: "+key));};
      document.head.append(script);
    });
    pending.set(key,promise);return promise;
  }
  function array(encoded,Type){
    const raw=atob(encoded),buf=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i);
    return new Type(buf.buffer);
  }
  function resources(T,asset){
    if(asset.resources)return asset.resources;
    const d=asset.data,g=new T.BufferGeometry();
    g.setAttribute("position",new T.BufferAttribute(array(d.position,Float32Array),3));
    g.setAttribute("uv",new T.BufferAttribute(array(d.uv,Float32Array),2));
    g.setAttribute("skinIndex",new T.BufferAttribute(array(d.joint,Uint8Array),4));
    g.setAttribute("skinWeight",new T.BufferAttribute(array(d.weight,Uint8Array),4,true));
    g.setIndex(new T.BufferAttribute(array(d.index,d.wide?Uint32Array:Uint16Array),1));
    g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
    d.groups.forEach(([start,count,id])=>g.addGroup(start,count,id));
    const maps=d.maps.map(src=>{
      const t=new T.TextureLoader().load(src);t.flipY=false;t.colorSpace=T.SRGBColorSpace;
      t.wrapS=t.wrapT=T.RepeatWrapping;return t;
    });
    const materials=d.mats.map(m=>new T.MeshStandardMaterial({
      color:new T.Color().fromArray(m.color),map:maps[m.map]||null,roughness:.83,metalness:0,side:T.DoubleSide
    }));
    asset.resources={g,maps,materials};asset.source=d.file;asset.data=null;
    return asset.resources;
  }
  function trim(){
    const cold=[...library.entries()].filter(([,a])=>!a.users).sort((a,b)=>b[1].lastUse-a[1].lastUse);
    for(const [key,a] of cold.slice(2)){
      a.resources?.g.dispose();a.resources?.maps.forEach(m=>m.dispose());a.resources?.materials.forEach(m=>m.dispose());library.delete(key);
    }
  }
  // Studio can inspect the full-resolution candidate without altering the island's asset selection.
  I.makeLandStudy=(T,key,variant)=>previous(T,key,variant);
  I.makeCreature=(T,key,variant)=>{
    const model=previous(T,key,variant);
    if(!keys.has(key))return model;
    const mesh=model.mesh,geometry=mesh.geometry,material=mesh.material,release=model.dispose;
    // Asset loading may finish between animation and draw, or while the
    // game is paused on a question. Repose immediately at the same tick.
    const animate=model.animate;
    let lastPose;
    function refit(close){
      model.setLandGeometry?.(close);
      if(lastPose)animate(...lastPose);
    }
    if(model.setLandGeometry)model.animate=(...args)=>{lastPose=args;animate(...args);};
    let used=null,loading=false,near=false,disposed=false,failed=false;
    function uninstall(){
      if(!used)return;
      mesh.geometry=geometry;mesh.material=material;delete mesh.userData.archiveSource;
      if(!disposed)refit(false);
      used.users--;used.lastUse=performance.now();used=null;trim();
    }
    function install(asset){
      // Other residents can be waiting on this same local script.
      if(disposed||!near||used){queueMicrotask(trim);return;}
      const {g,materials}=resources(T,asset);
      used=asset;asset.users++;mesh.geometry=g;mesh.material=materials;mesh.userData.archiveSource=asset.source;
      refit(true);
    }
    model.setViewDistance=(distance,quality)=>{
      const range=quality==="low"?19:quality==="high"?46:34;
      near=distance<range+(near?6:0);
      if(!near){uninstall();return;}
      if(used||loading||failed)return;
      if(library.has(key)){install(library.get(key));return;}
      loading=true;request(key).then(install).catch(e=>{failed=true;console.warn(e.message);}).finally(()=>{loading=false;});
    };
    model.dispose=()=>{disposed=true;uninstall();release();};
    return model;
  };
})();
