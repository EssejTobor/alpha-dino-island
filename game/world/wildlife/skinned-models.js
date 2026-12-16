/* Local wildlife artwork and the five-letter visitor. Data scripts load on demand. */
(() => {
  "use strict";
  const I=window.DinoIsland;
  const oldFactory=I.makeCreature, packages=I.safariPackages=Object.create(null);
  const pending=new Map(),shared=new Map();
  function load(key) {
    if(packages[key])return Promise.resolve(packages[key]);
    if(pending.has(key))return pending.get(key);
    const request=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src=I.speciesArt[key];
      script.onload=()=>{script.remove();resolve(packages[key]);};
      script.onerror=()=>{script.remove();pending.delete(key);reject(Error("Missing local art: "+key));};
      document.head.append(script);
    });
    pending.set(key,request);
    return request;
  }
  function resources(T,key) {
    if(shared.has(key))return shared.get(key);
    const data=packages[key],raw=atob(data.geometry),bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    const types={Float32Array,Uint16Array,Uint8Array,Int8Array,Uint32Array};
    const geometry=new T.BufferGeometry();
    let inverse;
    for(const [name,f] of Object.entries(data.fields)){
      const values=new types[f.type](bytes.buffer,f.offset,f.count);
      if(name==="inverse"){inverse=Array.from({length:f.count/16},(_,i)=>new T.Matrix4().fromArray(values,i*16));continue;}
      const attr=new T.BufferAttribute(values,f.size,f.normalized);
      if(name==="index")geometry.setIndex(attr);
      else geometry.setAttribute(name,attr);
    }
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    function makeMaterial(image){
    const texture=new T.TextureLoader().load(image);
    texture.flipY=false;texture.colorSpace=T.SRGBColorSpace;
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    const material=new T.MeshStandardMaterial({map:texture,roughness:.86,metalness:0});
    // Keep the source markings legible under the dark side of the island canopy.
    const lowReflectance=key==="giganotosaurus"?"0.37":"0.57";
    material.onBeforeCompile=shader=>{
      const token="#include <map_fragment>";
      shader.fragmentShader=shader.fragmentShader.replace(token,[token,
        "float pigment = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b);",
        "diffuseColor.rgb /= mix("+lowReflectance+", 1.0, pigment);"].join("\n"));
    };
    material.customProgramCacheKey=()=>"safari-hide-"+key;
    const profile=I.landDesigns[key];
    if(profile?.eyeShell)I.finishArchiveSkin(T,material,profile);
    return material;
    }
    const material=!data.texture?new T.MeshStandardMaterial({vertexColors:true,roughness:.83}):data.groups?[data.texture,...data.extraTextures].map(makeMaterial):makeMaterial(data.texture);
    if(data.groups)for(const [start,count,index] of data.groups)geometry.addGroup(start,count,index);
    const result={geometry,material,inverse,bones:data.bones,users:0,lastUsed:0};
    shared.set(key,result);
    return result;
  }
  function instance(T,key,group) {
    const asset=resources(T,key);asset.users++;
    const {geometry,material,bones:spec,inverse}=asset;
    const root=new T.Group();
    group.add(root);
    const box=geometry.boundingBox,h=box.max.y-box.min.y;
    const aquatic=I.species[key]?.aquatic, zUp=key==="plesiosaurus";
    const scale=key==="godzilla"?1.72/h:I.species[key].length/(zUp?h:box.max.z-box.min.z);
    root.scale.setScalar(scale);
    if(zUp)root.rotation.x=-Math.PI/2;
    const visualCenter=zUp?(box.max.z+box.min.z)/2:(box.max.y+box.min.y)/2;
    root.position.y=-(aquatic?visualCenter:box.min.y)*scale;
    const bones=spec.map(([name,,matrix])=>{
      const bone=new T.Bone();bone.name=name;
      bone.matrix.fromArray(matrix).decompose(bone.position,bone.quaternion,bone.scale);
      return bone;
    });
    spec.forEach(([,p],i)=>(p<0?root:bones[p]).add(bones[i]));
    const mesh=new T.SkinnedMesh(geometry,material),skeleton=new T.Skeleton(bones,inverse.slice());
    mesh.name=key==="godzilla"?"Godzillasaurus":I.species[key].name;
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.boundingSphere=geometry.boundingSphere.clone();mesh.boundingSphere.radius*=1.4;
    root.add(mesh);
    mesh.bind(skeleton,new T.Matrix4());
    group.updateWorldMatrix(true,true);
    const skull=bones.find(b=>/^(bip_head_|def_c_head_joint_|DEF\.HEAD_UP_01_|Head$)/.test(b.name));
    const find=skeleton.getBoneByName.bind(skeleton);
    skeleton.getBoneByName=n=>n==="skull"?skull:find(n);
    return {mesh,root,bones,dispose(){
      group.remove(root);skeleton.dispose();asset.users--;asset.lastUsed=performance.now();
      const idle=[...shared.entries()].filter(([,entry])=>entry.users===0).sort((a,b)=>b[1].lastUsed-a[1].lastUsed);
      for(const [cold,value] of idle.slice(2)){
        value.geometry.dispose();
        for(const m of [value.material].flat()){m.map?.dispose();m.dispose();}
        shared.delete(cold);
      }
    }};
  }
  I.makeSafariSkin=instance;
  I.makeCreature=function(T,key,variant) {
    if(key!=="giganotosaurus" && key!=="allosaurus")return oldFactory(T,key,variant);
    const group=new T.Group();group.name=I.species[key].name;
    let skin=null,proxy=null,ground=null,dead=false,loading=false;
    let detailed=key==="giganotosaurus";
    function makeProxy(){
      if(proxy)return;
      proxy=oldFactory(T,key,variant);group.add(proxy.group);
      if(ground)proxy.setGroundSampler?.(ground);
    }
    function install(){
      if(dead || !detailed || skin)return;
      const baked=instance(T,key,group);
      try{
        skin=Object.assign(baked,I.makeHybridMotion(T,key,group,baked.root));
        if(ground)skin.setGroundSampler(ground);
      }catch(error){baked.dispose();skin=null;throw error;}
      if(proxy){group.remove(proxy.group);proxy.dispose();proxy=null;}
    }
    function requestDetail(){
      if(skin || loading)return;
      if(packages[key]){install();return;}
      loading=true;
      load(key).then(install).catch(e=>console.warn(e.message)).finally(()=>{loading=false;});
    }
    const model={group,get mesh(){return skin?.mesh||proxy.mesh;},
      setGroundSampler(fn){ground=fn;(skin||proxy).setGroundSampler(fn);},
      animate(...args){(skin||proxy).animate(...args);},
      dispose(){dead=true;skin?.dispose();proxy?.dispose();}
    };
    if(key==="allosaurus")model.setViewDistance=(distance,quality)=>{
      const threshold=quality==="low"?17:30;
      detailed=distance<(threshold+(detailed?6:0));
      if(detailed)requestDetail();
      else if(skin){skin.dispose();skin=null;makeProxy();}
    };
    makeProxy();if(detailed)requestDetail();
    return model;
  };
  I.loadSafariSkin = load;
})();
