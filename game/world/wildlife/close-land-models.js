/* Supplied land animals. Local data scripts are fetched only at encounter distance. */
(() => {
  "use strict";
  const I=window.DinoIsland,previous=I.makeCreature;
  const keys=new Set(["anky","baryonyx","brachio","carno","gallimimus","iguanodon","indoraptor","pachycephalosaurus","raptor","rex","spino","stego","styracosaurus","titanosaurus","trike"]);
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
      color:new T.Color().fromArray(m.color),map:maps[m.map]||null,roughness:m.roughness??.83,metalness:0,side:T.DoubleSide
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
  // The actor stops immediately. Settle its last visible stride into the
  // braced pose using display time only, then leave the skeleton untouched.
  function settle(model){
    const pose=model.animate;
    let transition,previous,elapsed=0,lastRig,lastGeometry;
    model.animate=(time,speed,state,phase,terrain,frame)=>{
      const bones=model.mesh.skeleton.bones;
      if(state!=="stunned"||previous===undefined||time<previous||lastRig!==bones||lastGeometry!==model.mesh.geometry){
        lastRig=bones;lastGeometry=model.mesh.geometry;
        transition=null;previous=time;
        return pose(time,speed,state,phase,terrain);
      }
      const dt=frame??time-previous;
      previous=time;
      if(!transition){
        const start=bones.map(b=>[b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
        pose(time,speed,state,phase,terrain);
        transition=bones.map((b,i)=>[b,...start[i],b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
        elapsed=0;
      }
      if(elapsed>=.46)return;
      elapsed+=Math.max(0,dt);
      const u=Math.min(elapsed/.46,1),blend=u*u*(3-2*u);
      for(const [b,p,q,s,end,turn,size] of transition){
        b.position.lerpVectors(p,end,blend);
        b.quaternion.slerpQuaternions(q,turn,blend);
        b.scale.lerpVectors(s,size,blend);
      }
      if(u===1)transition=[];
    };
  }
  // Studio can inspect the full-resolution candidate without altering the island's asset selection.
  I.makeLandStudy=(T,key,variant)=>previous(T,key,variant);
  I.makeCreature=(T,key,variant)=>I.landDesigns[key]?.archiveStudy?
    previous(T,key,variant):supplied(T,key,variant);
  I.makeArchiveStudy=supplied;
  function supplied(T,key,variant){
    const model=key==="spino"?I.createSpino(T,resources):previous(T,key,variant),spec=I.species[key];
    const profile=I.originalBuilds[key]||I.landDesigns[key];
    if(spec?.predator&&(profile?.display||profile?.attention)&&model?.mesh?.skeleton)settle(model);
    if(!keys.has(key))return model;
    const mesh=model.mesh,geometry=mesh.geometry,material=mesh.material,release=model.dispose;
    // Asset loading may finish between animation and draw, or while the
    // game is paused on a question. Repose immediately at the same tick.
    const animate=model.animate;
    let lastPose;
    function refit(close){
      model.setLandGeometry?.(close);
      if(lastPose)animate(...lastPose.slice(0,5),0);
    }
    if(model.setLandGeometry)model.animate=(...args)=>{lastPose=args;animate(...args);};
    let used=null,loading=false,near=false,disposed=false,failed=false,local;
    function uninstall(){
      if(!used)return;
      local?.forEach(m=>m.dispose());local=null;
      mesh.geometry=geometry;mesh.material=material;delete mesh.userData.archiveSource;
      if(!disposed)refit(false);
      used.users--;used.lastUse=performance.now();used=null;trim();
    }
    function install(asset){
      // Other residents can be waiting on this same local script.
      if(disposed||!near||used){queueMicrotask(trim);return;}
      const {g,materials}=resources(T,asset);
      if(profile?.eyeShell)local=materials.map(source=>{
        const copy=source.clone();
        I.finishArchiveSkin(T,copy,profile,material.userData);
        const t=(variant??.5)-.5;
        copy.color.multiply(new T.Color(1+t*.18,1+t*.04,1-t*.17));
        return copy;
      });
      used=asset;asset.users++;mesh.geometry=g;mesh.material=local||materials;mesh.userData.archiveSource=asset.source;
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
