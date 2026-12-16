/* Materialize the supplied Jurassic models from classic, offline data scripts.
   The terrain, encounters and identification rules still use the species registry. */
(() => {
  "use strict";
  const island=window.DinoIsland;
  const original=island.makeCreature;
  const resources=new Map();
  const typed={5123:Uint16Array,5125:Uint32Array,5126:Float32Array};

  function texture(T,uri,name,color) {
    const map=new T.TextureLoader().load(uri);
    map.name=name;
    map.flipY=false;
    map.wrapS=map.wrapT=T.RepeatWrapping;
    if (color) map.colorSpace=T.SRGBColorSpace;
    return map;
  }

  function load(T,key) {
    if (resources.has(key)) return resources.get(key);
    const data=island.hybridAssets[key];
    const text=atob(data.geometry), bytes=new Uint8Array(text.length);
    for (let i=0; i<text.length; i++) bytes[i]=text.charCodeAt(i);
    const geometry=new T.BufferGeometry();
    geometry.name=data.mesh;
    let inverseBinds;
    for (const [name,field] of Object.entries(data.fields)) {
      const array=new typed[field.type](bytes.buffer,field.offset,field.count*field.size);
      if (name==="inverseBind") {
        inverseBinds=Array.from({length:field.count},(_,i)=>new T.Matrix4().fromArray(array,i*16));
      } else {
        const attribute=new T.BufferAttribute(array,field.size);
        if (name==="index") geometry.setIndex(attribute);
        else geometry.setAttribute(name,attribute);
      }
    }
    geometry.computeBoundingSphere();
    const source=data.material;
    const material=new T.MeshStandardMaterial({
      name:source.name,roughness:source.roughness,metalness:source.metalness,
      side:source.doubleSided?T.DoubleSide:T.FrontSide,
      map:texture(T,source.map,source.name+" albedo",true),
      normalMap:source.normalMap?texture(T,source.normalMap,source.name+" normal",false):null
    });
    // Lift the dark source pigments before daylight and shadows are applied.
    // Scaling all channels equally preserves the markings' hue. Reflectance
    // stays below white so the teeth and sunlit scales retain detail.
    const response=key==="alphahybrid"?"0.115":"0.480";
    const sampleMap="#include <map_fragment>";
    const diffuseSkin=[sampleMap,
      "float pigment = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b);",
      "diffuseColor.rgb /= mix("+response+", 1.0, pigment);"
    ].join("\n");
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace(sampleMap,diffuseSkin);
    };
    material.customProgramCacheKey=()=>"hybrid-hide-"+key;
    const profile=island.landDesigns[key];
    if(profile.eyeShell)island.finishArchiveSkin(T,material,{eyeShell:profile.eyeShell,quills:true});
    const shared={data,geometry,material,inverseBinds};
    resources.set(key,shared);
    return shared;
  }

  island.makeCreature=function makeCreature(T,key,variant) {
    if (key!=="alphahybrid" && key!=="deltacrest") return original(T,key,variant);
    if (!island.hybridAssets?.[key] || !island.makeHybridMotion) return original(T,key,variant);
    const {data,geometry,material,inverseBinds}=load(T,key);
    const entry=island.species[key], group=new T.Group(), modelRoot=new T.Group();
    group.name=entry.name;
    group.add(modelRoot);
    const scale=entry.length/(data.max[2]-data.min[2]);
    modelRoot.scale.setScalar(scale);
    modelRoot.position.y=-data.min[1]*scale;

    const bones=data.joints.map(joint=>{
      const bone=new T.Bone();
      bone.name=joint.name;
      bone.matrix.fromArray(joint.matrix).decompose(bone.position,bone.quaternion,bone.scale);
      return bone;
    });
    for (let i=0; i<bones.length; i++) {
      const parent=data.joints[i].parent;
      (parent<0?modelRoot:bones[parent]).add(bones[i]);
    }
    const mesh=new T.SkinnedMesh(geometry,material);
    mesh.name=data.mesh;
    mesh.castShadow=mesh.receiveShadow=true;
    // Include the gait and lunges in the culling bound without skinning the
    // entire animal a second time to measure its bounds during a frame.
    mesh.boundingSphere=geometry.boundingSphere.clone();
    mesh.boundingSphere.radius*=1.45;
    modelRoot.add(mesh);
    const skeleton=new T.Skeleton(bones,inverseBinds.slice());
    const skull=skeleton.getBoneByName(data.skull);
    const getBoneByName=skeleton.getBoneByName.bind(skeleton);
    skeleton.getBoneByName=name=>name==="skull"?skull:getBoneByName(name);
    // Vertex attributes and the original inverse binds share mesh space.
    // The same normalization parent moves both the mesh and its skeleton.
    mesh.bind(skeleton,new T.Matrix4());
    group.updateMatrixWorld(true);
    const motion=island.makeHybridMotion(T,key,group,modelRoot);
    return {group,mesh,animate:motion.animate,setGroundSampler:motion.setGroundSampler,
      dispose(){skeleton.dispose();}};
  };
})();
