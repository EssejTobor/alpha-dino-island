// The water sculpt has no authored skeleton. Both mesh levels share this rig.
(() => {
  "use strict";
  const I=window.DinoIsland,bind=I.spinoBind.bones,asset={data:I.spinoBind};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,u)=>a+(b-a)*u;
  const tau=2*Math.PI;
  I.createSpino=function(T,resources){
    const {g,materials}=resources(T,asset);
    const group=new T.Group(),mesh=new T.SkinnedMesh(g,materials);
    const bones=[],rig={};
    for(const [name,parent,x,y,z] of bind){
      const joint=rig[name]=new T.Bone();
      joint.name=name;
      joint.position.set(x,y,z);
      if(parent>=0){
        const p=bind[parent];
        joint.position.sub(new T.Vector3(p[2],p[3],p[4]));
      }
      (bones[parent]||mesh).add(joint);
      bones.push(joint);
    }
    mesh.bind(new T.Skeleton(bones));mesh.castShadow=mesh.receiveShadow=true;
    // Stable bounds for ray tests even on the first frame after a reload.
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,2.6,0),7.8);
    group.add(mesh);
    let sample,depth=0,swim=0,last=0,cycle=0,effort=0,threat=0,snap=0,dip=0;
    function ground(x,z){
      if(!sample)return 0;
      const s=group.scale.x,sin=Math.sin(group.rotation.y),cos=Math.cos(group.rotation.y);
      return (sample(group.position.x+s*(z*sin+x*cos),group.position.z+s*(z*cos-x*sin))-group.position.y)/s;
    }
    function animate(time,speed=0,state="idle",phase=0){
      const dt=clamp(time-last,0,.2),still=state==="stunned";
      last=time;
      const t=still?0:time,step=still?0:speed;
      const respond=(v,target,rate)=>still?0:mix(v,target,1-Math.exp(-dt*rate));
      effort=respond(effort,clamp(step/.84,0,1),10);
      threat=respond(threat,+(state==="warn"||state==="alert"),6);
      snap=respond(snap,+(state==="strike"||state==="bite"),16);
      dip=respond(dip,+(state==="feed"||state==="stalk"),5);
      const wet=clamp(depth/I.spinoWater.draft,0,1),run=clamp((step-1.05)/1.43,0,1);
      const stride=2.14+run*.95;
      cycle=(cycle+dt*mix(step/stride,.42+step*.18,swim))%1;
      const wave=tau*cycle,breath=Math.sin(t*1.85+phase),walk=effort*(1-swim);
      const bob=.028*breath-.052*walk*Math.cos(wave*2)+.063*swim*Math.sin(wave);
      // The snout is six metres ahead of the hips. Look up the bank
      // before the feet arrive, then brace on the forelimbs at the lip.
      const front=ground(0,3.15),rear=ground(0,-3.15),ahead=ground(0,5.9);
      const climb=clamp(Math.max(front-.46,(ahead-1.75)*.61)/3.6,0,.61);
      const pitch=climb-clamp((rear-1.08)/3.2,0,.49);
      const brace=clamp(Math.max(front-.83-3.4*climb,ground(0,1.45)-1.38-1.5*climb,
        rear-1.48+3.2*Math.min(pitch,0)),0,2.55);
      const rise=brace+(still?-.22:bob-.1*run*(1-swim)-.12*snap);
      const sway=.065*Math.sin(wave)*walk+.074*swim*Math.sin(wave-.4);
      rig.body.position.set(sway,2.6+rise,0);
      rig.body.rotation.x=-pitch;
      rig.body.rotation.y=swim*.068*Math.sin(wave)+walk*.023*Math.sin(wave);
      const bank=clamp((ahead-1.55-5.3*climb-brace)/3,0,.42)-.52*climb;
      rig.neck.rotation.set(-.13-.24*wet-.13*threat+.23*dip*(1-wet)+.115*snap-bank+.023*breath,
        .072*Math.sin(t*.89+phase)*(1-threat-snap*.3)-rig.body.rotation.y*1.4,0);
      rig.skull.rotation.set(.045+.12*wet+.07*threat+.1*snap+.035*Math.sin(t*1.68+phase),.03*breath,.035*Math.sin(t*.84+phase));
      rig.jaw.rotation.x=.004+.003*breath+.055*threat+.065*snap+.015*dip*(1+Math.sin(t*6));
      const lift=clamp((ground(0,-5.85)-.86+5.35*pitch-brace)/5,0,.82);
      for(let i=0;i<9;i++){
        const f=i/8,beat=wave-i*.59;
        rig["tail"+i].rotation.set((i===0?.045+lift:0)+.008*Math.sin(t*1.75-i*.4),
          (.017+.021*walk)*Math.sin(t*1.44-i*.53+phase)+(.035*walk+swim*(.087+.084*f))*Math.sin(beat),0);
      }
      for(const side of [-1,1]){
        const key=side<0?"L":"R",u=(cycle+(side<0?.5:0))%1;
        const beat=tau*u,stroke=Math.sin(beat),swing=clamp((u-.56)/.44,0,1);
        const height=Math.sin(Math.PI*swing)**2;
        const reach=(u<.56?.28-u:-.28+.56*swing*swing*(3-2*swing))*stride*effort;
        const pad=ground(side*.66,reach+.075);
        const toes=ground(side*.66,reach+.49);
        const floor=clamp(Math.max(pad,toes-.09),-.44,.82);
        const raised=.011+floor+height*effort*(.245+.14*run+.16*wet);
        // Find the knee from the planted foot and the two segment lengths.
        // Positive X rotation sweeps the lower leg backwards.
        const y=2.64+rise-(.89+raised),z=reach-.46;
        const l1=Math.hypot(1.06,.53),l2=Math.hypot(.69,.99);
        const d=clamp(Math.hypot(y,z),.55,l1+l2-.002);
        const bend=Math.acos(clamp((d*d-l1*l1-l2*l2)/(2*l1*l2),-1,1));
        const hip=Math.atan2(.53,1.06)-Math.atan2(z,y)-Math.atan2(l2*Math.sin(bend),l1+l2*Math.cos(bend));
        const knee=bend-Math.atan2(.99,.69)-Math.atan2(.53,1.06);
        // Fold the knee before sweeping the toes back past the riverbed.
        const kick=.10*stroke,tuck=swim*(1-swim)*4;
        rig["hip"+key].rotation.set(mix(hip,.93+kick,swim)-.21*tuck+pitch,-rig.body.rotation.y,
          mix(-side*.013-sway*.43,side*.16,swim));
        rig["knee"+key].rotation.x=mix(knee,-.33+.12*Math.sin(beat-.85),swim)+.46*tuck;
        rig["hock"+key].rotation.x=mix(-hip-knee,1.05+.09*Math.sin(beat-1.3),swim)-.14*tuck;
        rig["foot"+key].rotation.x=mix(.23*height,.97+.19*Math.sin(beat-1.8),swim)-.71*tuck;
        // Pull the claws back toward the chest as they meet a bank.
        const lip=ground(side*.83,3.8);
        const pull=clamp((lip-rise-.54-2.23*climb)*.93,0,1.08);
        const strokeAngle=.26+.35*climb+.25*walk*stroke+.61*swim+.29*swim*stroke-.32*snap;
        rig["arm"+key].rotation.set(strokeAngle+pull,0,side*(.06+.25*swim));
        rig["elbow"+key].rotation.x=.19+.095*breath+.28*swim*Math.cos(beat);
        rig["hand"+key].rotation.x=-.18+.13*Math.sin(beat-1)*effort;
      }
    }
    animate(0);
    const volumes=[[rig.body,.97],[rig.neck,.59],[rig.skull,.39],[rig.tail1,.69],[rig.tail3,.55],[rig.tail5,.44]];
    const sphere=new T.Sphere(),hit=new T.Vector3();
    function previewHit(ray,out){
      let best=Infinity;
      for(const [joint,r] of volumes){
        sphere.center.setFromMatrixPosition(joint.matrixWorld);
        sphere.radius=r*group.scale.x;
        if(!ray.intersectSphere(sphere,hit))continue;
        const d=hit.distanceTo(ray.origin);
        if(d<best){best=d;out.copy(hit);}
      }
      return best;
    }
    return {group,mesh,animate,previewHit,setGroundSampler(fn){sample=fn;},
      setWater(d,w){depth=d;swim=w;},dispose(){mesh.skeleton.dispose();}};
  };
})();
