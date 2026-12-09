/* Swimming rigs and shelf routes for the two supplied marine reptiles. */
(() => {
  "use strict";
  const I=window.DinoIsland;
  const previous=I.makeCreature;
  I.makeCreature=function(T,key,variant){
    if(!I.species[key]?.aquatic)return previous(T,key,variant);
    if(key==="tylosaurus")return I.makeTylosaurus(T);
    const native=I.makeWaterwayAnimal?.(T,key);
    if(native)return native;
    const group=new T.Group(),skin=I.makeSafariSkin(T,key,group);
    group.name=I.species[key].name;
    const joints=[];
    const moss=key==="mosasaurus";
    // HUD prediction follows the main moving bones. Actual shots test the
    // complete skinned mesh once per trigger press, including eyes and fins.
    const outline=moss?[
      ["bip_head_06",.59],["bip_neck_05",.75],["bip_spine_2_04",.88],
      ["bip_spine_1_03",.92],["bip_spine_0_02",.83],["bip_pelvis_01",.73],
      ["bip_tail_1_026",.61],["bip_tail_2_027",.44],["bip_tail_3_028",.36],["bip_tail_4_029",.34]
    ]:[["Head",.47],["Spine",.92],["Tail",.5]];
    const volumes=outline.map(([name,radius])=>({bone:skin.mesh.skeleton.getBoneByName(name),radius}));
    const sphere=new T.Sphere(),intersection=new T.Vector3();
    function previewHit(ray,out){
      let distance=Infinity;
      for(const volume of volumes){
        sphere.center.setFromMatrixPosition(volume.bone.matrixWorld);
        sphere.radius=volume.radius*group.scale.x;
        if(!ray.intersectSphere(sphere,intersection))continue;
        const d=intersection.distanceTo(ray.origin);
        if(d<distance){distance=d;out.copy(intersection);}
      }
      return distance;
    }
    // Axes are expressed in swim space. Adapt them to each artist's bind frame once.
    for(const bone of skin.bones){
      const n=bone.name;
      let axis, amplitude, delay=0;
      if(moss && /^bip_tail/.test(n)){
        const i=joints.filter(j=>j.tail).length;
        axis="y";amplitude=.12+i*.013;delay=-i*.51;
      }else if(moss && /bip_spine/.test(n)){axis="y";amplitude=.028;delay=.7;}
      else if(moss && /bip_(upperarm|hip)_/.test(n)){
        axis="z";amplitude=n.includes("_l_")?.095:-.095;delay=n.includes("hip")?-1.4:0;
      }else if(moss && /bip_jaw/.test(n)){axis="x";amplitude=.045;delay=1.6;}
      else if(!moss && /Leg|Hand/.test(n)){
        axis="z";amplitude=n.startsWith("Left")?.30:-.30;delay=n.endsWith("B")?-1.65:0;
      }else if(!moss && /Tail|Head|Spine/.test(n)){
        axis="y";amplitude=n==="Tail"?.16:n==="Head"?.07:.045;delay=n==="Tail"?-.9:.4;
      }else continue;
      const localAxis=new T.Vector3(Number(axis==="x"),Number(axis==="y"),Number(axis==="z"));
      localAxis.applyQuaternion(bone.getWorldQuaternion(new T.Quaternion()).invert()).normalize();
      joints.push({bone,axis:localAxis,rest:bone.quaternion.clone(),amplitude,delay,tail:/bip_tail/.test(n)});
    }
    const rotation=new T.Quaternion();
    function animate(t,speed,state,offset){
      const phase=t*(moss?1.9:2.5)+offset;
      for(const j of joints){
        const angle=Math.sin(phase+j.delay)*j.amplitude*(state==="retreat"?1.6:1);
        j.bone.quaternion.copy(j.rest).multiply(rotation.setFromAxisAngle(j.axis,angle));
      }
    }
    return {group,mesh:skin.mesh,animate,previewHit,dispose:skin.dispose};
  };

})();
