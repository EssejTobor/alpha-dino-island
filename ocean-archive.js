/* Offline art for Tylosaurus and Atlantic Explorer. See build docs/ASSET-CREDITS.md. */
(() => {
  "use strict";
  const I=window.DinoIsland, cache=new Map();
  const decode=(Type,base64)=>new Type(Uint8Array.from(atob(base64),c=>c.charCodeAt(0)).buffer);
  function surface(T,key){
    if(cache.has(key))return cache.get(key);
    const source=I.oceanArchive[key], geometry=new T.BufferGeometry();
    const materials=source.textures.map((image,i)=>{
      const map=new T.TextureLoader().load(image);
      map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.wrapS=map.wrapT=T.RepeatWrapping;
      const glass=source.parts.some(p=>p.texture===i && p.glass);
      return new T.MeshStandardMaterial({map,roughness:glass?.18:.78,metalness:glass?.16:.04,
        transparent:glass,opacity:glass?.50:1,depthWrite:!glass});
    });
    const p=[],n=[],uv=[],weights=[],joints=[],indices=[];
    for(let i=0;i<materials.length;i++){
      const start=indices.length;
      for(const part of source.parts.filter(part=>part.texture===i)){
        const base=p.length/3;
        for(const v of decode(Float32Array,part.p))p.push(v);
        for(const v of decode(Int8Array,part.n))n.push(v);
        for(const v of decode(Float32Array,part.uv))uv.push(v);
        for(const v of decode(Uint16Array,part.i))indices.push(base+v);
        if(part.j){
          for(const v of decode(Uint8Array,part.j))joints.push(v);
          for(const v of decode(Uint8Array,part.w))weights.push(v);
        }
      }
      geometry.addGroup(start,indices.length-start,i);
    }
    geometry.setAttribute("position",new T.Float32BufferAttribute(p,3));
    geometry.setAttribute("normal",new T.Int8BufferAttribute(n,3,true));
    geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    if(joints.length){
      geometry.setAttribute("skinIndex",new T.Uint8BufferAttribute(joints,4));
      geometry.setAttribute("skinWeight",new T.Uint8BufferAttribute(weights,4,true));
    }
    geometry.setIndex(indices);geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const asset={geometry,materials};cache.set(key,asset);return asset;
  }
  function center(T,mesh,length) {
    const b=mesh.geometry.boundingBox,s=length/(b.max.z-b.min.z);
    const root=new T.Group();root.add(mesh);root.scale.setScalar(s);
    root.position.copy(b.getCenter(new T.Vector3())).multiplyScalar(-s);
    return root;
  }
  I.makeAtlanticExplorer=T=>{
    const {geometry,materials}=surface(T,"atlantic-explorer");
    const mesh=new T.Mesh(geometry,materials);
    mesh.name="Atlantic Explorer";mesh.castShadow=mesh.receiveShadow=true;
    return center(T,mesh,4.42);
  };
  I.makeTylosaurus=T=>{
    const key="tylosaurus",data=I.oceanArchive[key],{geometry,materials}=surface(T,key);
    const mesh=new T.SkinnedMesh(geometry,materials);
    mesh.name="Tylosaurus";mesh.castShadow=mesh.receiveShadow=true;
    const bones=data.bones.map(([name,,pos,rot,scl])=>{
      const b=new T.Bone();b.name=name;b.position.fromArray(pos);b.quaternion.fromArray(rot);b.scale.fromArray(scl);return b;
    });
    const body=center(T,mesh,I.species[key].length),group=new T.Group();group.add(body);
    data.bones.forEach(([,parent],i)=>(parent<0?mesh:bones[parent]).add(bones[i]));
    const inverses=data.bones.map(b=>new T.Matrix4().fromArray(b[5]));
    const skeleton=new T.Skeleton(bones,inverses);
    mesh.bind(skeleton,new T.Matrix4());
    mesh.boundingSphere=geometry.boundingSphere.clone();mesh.boundingSphere.radius*=1.25;
    function closestRest(target){
      let best=Infinity,pick=0;
      inverses.forEach((mat,i)=>{
        const d=new T.Vector3().setFromMatrixPosition(mat.clone().invert()).distanceToSquared(target);
        if(d<best){best=d;pick=i;}
      });return bones[pick];
    }
    const skull=closestRest(new T.Vector3(0,3,6));
    const lookup=skeleton.getBoneByName.bind(skeleton);
    skeleton.getBoneByName=name=>name==="skull"?skull:lookup(name);
    const tracks=data.tracks.map(([i,path,times,values])=>{
      const rot=path==="rotation",property=rot?"quaternion":path==="translation"?"position":"scale";
      const Track=rot?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
      return new Track(bones[i].uuid+"."+property,decode(Float32Array,times),decode(Float32Array,values));
    });
    const mixer=new T.AnimationMixer(mesh);
    mixer.clipAction(new T.AnimationClip(data.clip,-1,tracks)).play();
    const landmarks=[[-10,.36],[-6,.50],[-2,.70],[1,.84],[3.7,.72],[6,.50]]
      .map(([z,r])=>({bone:closestRest(new T.Vector3(0,2.8,z)),r}));
    const sphere=new T.Sphere(),hit=new T.Vector3();
    function previewHit(ray,out){
      let nearest=Infinity;
      for(const {bone,r} of landmarks){
        sphere.center.setFromMatrixPosition(bone.matrixWorld);sphere.radius=r*group.scale.x;
        if(ray.intersectSphere(sphere,hit)){
          const d=hit.distanceTo(ray.origin);if(d<nearest){nearest=d;out.copy(hit);}
        }
      }return nearest;
    }
    return {group,mesh,previewHit,animate(t,s,state,offset){mixer.setTime(t*(state==="retreat"?1.65:1)+offset);},
      dispose(){mixer.stopAllAction();mixer.uncacheRoot(mesh);skeleton.dispose();}};
  };
})();