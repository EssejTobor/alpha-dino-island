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
  // Project onto the supplied bind-space sockets, including single-material
  // skins. The lens inherits the motion of the face and needs no extra mesh.
  function finish(T,mat,profile,signals){
    const eye=profile.eyeShell;
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{
        socket:{value:new T.Vector4(...eye.center,eye.radius)},
        irisTint:{value:new T.Color(eye.iris)},rimTint:{value:new T.Color(eye.lid)},
        closure:signals.blink,aim:signals.gaze
      });
      shader.vertexShader="varying vec3 bindPoint;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>","#include <begin_vertex>\nbindPoint=vec3(abs(position.x),position.yz);");
      shader.fragmentShader=`
        varying vec3 bindPoint;
        uniform vec4 socket;
        uniform vec3 irisTint,rimTint;
        uniform float closure,aim;
      `+shader.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec3 rel=(bindPoint-socket.xyz)/socket.w;
        vec2 q=rel.zy;
        float shell=(1.-smoothstep(.70,1.04,length(q*vec2(.88,1.15))))*(1.-smoothstep(1.,2.2,abs(rel.x)));
        vec2 ray=q-vec2(.093*aim,-.025);
        float r=length(ray);
        float fiber=.88+.11*sin(37.*atan(ray.y,ray.x)+8.*r);
        vec3 lens=mix(vec3(.006,.004,.002),irisTint*fiber*(.80-.73*ray.y),
          smoothstep(.225,.27,r)*(1.-smoothstep(.47,.61,r)));
        float gap=.53-.59*closure-.51*q.x*q.x;
        float lid=1.-smoothstep(gap-.04,gap+.04,abs(q.y+.09*closure+.085*q.x));
        float glint=1.-smoothstep(.042,.112,length(ray-vec2(.15,.145)));
        float wet=shell*lid;
        vec3 p=bindPoint;
        float freckles=sin(p.y*96.+sin(p.z*72.))*sin(p.z*85.+p.x*42.);
        diffuseColor.rgb*=1.+.065*freckles;
        ${profile.sunburst?`
          float band=sin(6.*p.z+2.*sin(3.*p.y)+p.x*4.);
          float throat=1.-smoothstep(2.74,3.1,p.y+.09*sin(4.*p.z));
          vec3 paint=mix(vec3(.084,.145,.089),vec3(.48,.21,.043),smoothstep(.21,.91,band));
          paint=mix(paint,vec3(.59,.42,.22),throat*.68);
          float face=smoothstep(3.12,3.56,p.z);
          paint=mix(paint,vec3(.50,.27,.075),face*smoothstep(3.03,3.18,p.y));
          paint=mix(paint,vec3(.065,.041,.023),smoothstep(3.98,4.09,p.z));
          diffuseColor.rgb=mix(diffuseColor.rgb,paint*(.91+.14*freckles),.52+.27*face);
        `:""}
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(rimTint*(.73+.31*q.y),lens,lid),shell);
      `).replace("#include <emissivemap_fragment>",`
        #include <emissivemap_fragment>
        totalEmissiveRadiance+=wet*(glint*vec3(1.,.96,.84)+.26*lens);
      `).replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(.81,.19,wet);
      `);
    };
    mat.customProgramCacheKey=()=>profile.sunburst?"sunburst-eye":"archive-eye";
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
    const profile=I.originalBuilds[key]||I.landDesigns[key];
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
        finish(T,copy,profile,material.userData);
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
