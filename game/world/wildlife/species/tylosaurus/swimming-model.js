(() => {
  "use strict";
  const I=window.DinoIsland, surface=I.packedSurface, center=I.centerPackedMesh, decode=I.decodePackedArray;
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
