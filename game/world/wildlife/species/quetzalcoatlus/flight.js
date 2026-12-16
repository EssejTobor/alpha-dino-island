// The same textured skeleton drives the island and the Studio.
(()=>{
  "use strict";
  const I=window.DinoIsland,previous=I.makeCreature;
  const key="quetzalcoatlus";
  function make(T,variant=.5){
    const data=I.flightArt;
    const group=new T.Group(),body=new T.Group(),geometry=new T.BufferGeometry();
    body.rotation.y=Math.PI;
    body.scale.setScalar(I.species[key].wingspan/3.34);
    const raw=(s,Type)=>new Type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
    for(const [name,src,count] of [["position","p",3],["normal","n",3],["uv","uv",2],["skinIndex","j",4],["skinWeight","w",4]])
      geometry.setAttribute(name,new T.BufferAttribute(raw(data[src],src==="j"?Uint8Array:Float32Array),count));
    geometry.setIndex(new T.BufferAttribute(raw(data.ix,Uint16Array),1));
    const bones=data.rig.map((r,i)=>{
      const b=new T.Bone();b.name=i===20?"skull":"wingJoint"+i;
      if(r.mat)new T.Matrix4().fromArray(r.mat).decompose(b.position,b.quaternion,b.scale);
      if(r.position)b.position.fromArray(r.position);
      if(r.rotation)b.quaternion.fromArray(r.rotation);
      if(r.scale)b.scale.fromArray(r.scale);
      return b;
    });
    data.rig.forEach((r,i)=>r.children?.forEach(j=>bones[i].add(bones[j])));
    const skeleton=new T.Skeleton(bones,data.rig.map(r=>r.bind?new T.Matrix4().fromArray(r.bind):new T.Matrix4()));
    const map=new T.TextureLoader().load(data.image);map.flipY=false;map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;
    const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.79});
    material.color.setRGB(.94+.12*variant,1,1.06-.12*variant);
    const mesh=new T.SkinnedMesh(geometry,material);
    mesh.name="Quetzalcoatlus";mesh.add(bones[0]);mesh.normalizeSkinWeights();
    mesh.bind(skeleton,new T.Matrix4());mesh.castShadow=true;mesh.frustumCulled=false;
    body.add(mesh);group.add(body);
    const tracks=data.tracks.map(([id,type,times,values])=>{
      const b=bones[id],rotation=type==="rotation",property=rotation?"quaternion":type==="scale"?"scale":"position";
      const Track=rotation?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
      const curve=new Track(property,times,values).createInterpolant();
      const level=b[property].clone().fromArray(curve.evaluate(1));
      return [b[property],curve,level,rotation];
    });
    function animate(time,speed,state,phase=0){
      const cadence=state==="climb"?1.46:1;
      const u=(time*cadence+phase+1)%data.duration;
      const glide=state==="glide"?1:state==="soar"?
        Math.max(0,Math.min(1,.68+1.4*Math.cos(time*.52+phase))):0;
      for(const [dst,curve,level,rotation] of tracks){
        dst.fromArray(curve.evaluate(u));
        if(rotation)dst.slerp(level,glide);else dst.lerp(level,glide);
      }
      body.rotation.z=.045*Math.sin(time*.92+phase)*glide;
      body.rotation.x=(state==="climb"?-.18:0)+.019*Math.cos(time*1.17+phase);
      body.position.y=.22*Math.sin(time*1.3+phase);
    }
    return {group,mesh,animate,dispose(){geometry.dispose();map.dispose();material.dispose();skeleton.dispose();}};
  }
  I.makeCreature=(T,id,variant)=>id===key?make(T,variant):previous(T,id,variant);
  // A single observation flight over the coast. Position depends only on
  // the seed and saved outing clock, independent of land population rolls.
  I.createCoastalFlight=function(T,scene,park,discovered){
    let bird,origin,phase,altitude;
    const radius=44,rate=I.species[key].walkSpeed/radius;
    function reset(seed){
      if(bird){scene.remove(bird.group);bird.dispose();bird=null;}
      origin=park.start;
      phase=I.random(seed^0x7350ac)()*Math.PI*2;
      altitude=park.ground(origin.x,origin.z)+20;
      for(let i=0;i<40;i++){
        const a=i*Math.PI/20;
        altitude=Math.max(altitude,park.ground(origin.x+radius*Math.sin(a),origin.z-radius*Math.cos(a))+18);
      }
    }
    function step(t,p){
      const angle=t*rate+phase,x=origin.x+radius*Math.sin(angle),z=origin.z-radius*Math.cos(angle);
      const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
      if(p.diving||d>(p.piloting?I.settings.wildlifeAirSight:140)){if(bird)bird.group.visible=false;return;}
      if(!bird){bird=make(T);scene.add(bird.group);}
      const root=bird.group;
      root.visible=true;
      root.position.set(x,altitude+2*Math.sin(2*angle),z);
      root.rotation.set(-Math.atan(4*Math.cos(2*angle)/radius),Math.PI/2-angle,Math.atan(rate*rate*radius/9.81),"YXZ");
      bird.animate(t,10,"soar",phase);
      if(!discovered.has(key)&&d<62&&d>10&&-dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw)>.86*d){
        const eye={x:p.x,y:park.playerGround(p.x,p.z)+1.6,z:p.z};
        const elevation=Math.atan2(root.position.y-eye.y,d);
        if(Math.abs(elevation-p.pitch)<.44&&park.clearSight(eye,root.position))discovered.add(key);
      }
    }
    return {reset,step,get group(){return bird?.group;}};
  };
})();
