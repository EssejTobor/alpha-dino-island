/* Axial stations are [Z, height, half-width, half-depth] as fractions of
   game length. +Z is forward. Eye and limb positions use the same units.
   Span is measured from the joint. Beat is cruising radians per second. */
(() => {
  "use strict";
  const I=window.DinoIsland;
  const clamp=t=>Math.max(0,Math.min(1,t));
  function smooth(a,b,x){
    const t=clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  }
  const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const scale=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];

  function sculpt(T,d,L,distant=false){
    const s=new I.CreatureSculpt(T),{shape,body}=d;
    const turtle=shape==="turtle",long=shape==="longneck",newt=shape==="newt",croc=shape==="croc";
    const fish=shape==="fish",swift=shape==="dolphin",finned=fish||swift;
    const [belly,sideTone,back]=[d.light,d.flank,d.top].map(c=>new T.Color(c).toArray());
    const shadow=scale(back,.35),tipColor=blend(back,sideTone,.44);
    s.textureScale=2/L;
    const tube=(rows,bone,paint,n=10,steps=2)=>s.tube(rows.map(p=>[...p.map(v=>v*L),bone]),
      paint,distant?Math.min(n,8):n,distant?Math.min(steps,2):steps);
    const oval=(x,y,z,w,h,r,bone,col,a=0,n=12,k=7)=>s.oval(x*L,y*L,z*L,w*L,h*L,r*L,bone,col,a,n,k);

    // Attachment points follow the same Catmull-Rom curve as the body shell.
    function at(z){
      let j=1;
      while(j<body.length-1 && body[j][0]<z)j++;
      const a=body[Math.max(j-2,0)],b=body[j-1],c=body[j],e=body[Math.min(j+1,body.length-1)];
      function point(i,t){
        return .5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-e[i])*t*t+
          (-a[i]+3*b[i]-3*c[i]+e[i])*t*t*t);
      }
      let lo=0,hi=1;
      for(let n=0;n<10;n++){
        const m=(lo+hi)/2;
        if(point(0,m)<z)lo=m;else hi=m;
      }
      return [point(1,lo),point(2,lo),point(3,lo)];
    }

    const root=s.bone("trunk",-1,0,0,0);
    const tailBase=turtle?-.35:long?-.265:-.136;
    const tail=s.bone("tail",root,0,0,L*tailBase);
    const tip=s.bone("tail tip",tail,0,0,L*(turtle?-.414:long?-.367:-.302));
    const fluke=finned?s.bone("tail fin",tip,0,0,-.369*L):tip;
    const headZ=d.headZ??d.eye-.065;
    const neck=[],paddles=[];
    for(const z of long?[d.fore+.03,.14,.24,.332]:[headZ-.085]){
      const joint=s.bone("neck "+(neck.length+1),neck.at(-1)?.joint??root,0,at(z)[0]*L,z*L);
      neck.push({joint,z});
    }
    const head=s.bone("skull",neck.at(-1).joint,0,at(headZ)[0]*L,headZ*L);
    function joint(z){
      if(z>=headZ)return head;
      for(let n=neck.length-1;n>=0;n--)if(z>=neck[n].z)return neck[n].joint;
      if(z>=tailBase)return root;
      if(finned && z<-.36)return fluke;
      return z<(turtle?-.41:long?-.36:-.294)?tip:tail;
    }

    function coat(u,c,v,x,y,z){
      z/=L;x/=L;y/=L;
      const broken=.057*Math.sin(z*47+x*18)+.046*Math.sin(z*102+y*31);
      const bar=Math.cos(z*(long?91:73)+Math.sin(5*v+z*12)+v*2.3+.56*Math.sin(x*23));
      const spot=Math.sin(153*z+Math.cos(v*9))*Math.cos(80*x+v*4);
      const boundary=v+broken;
      let color=blend(belly,sideTone,smooth(-.52,-.08,boundary));
      color=blend(color,back,smooth(-.15,.58,boundary));
      const strength=smooth(-.36,.48,boundary)*smooth(.49,.32,z);
      if(turtle && z<.252 && z>-.366){
        const ribs=Math.pow(Math.cos(c*Math.PI*2.8),12);
        color=blend(color,shadow,.52*smooth(.1,.46,v));
        color=blend(color,sideTone,(.54*ribs+.17*bar+.16)*smooth(0,.66,v));
        color=blend(color,belly,.61*smooth(.16,0,Math.abs(v-.03)));
      }else{
        color=blend(color,shadow,smooth(-.55,.1,bar)*strength*(finned?.48:.86));
        color=blend(color,belly,.105*strength*smooth(.13,.99,spot));
        color=blend(color,shadow,.68*smooth(.19,0,Math.abs(boundary-.16))*smooth(.12,.31,z));
        if(finned)color=blend(color,belly,.34*smooth(.15,.01,Math.abs(boundary+.04)));
      }
      return scale(color,.93+.07*spot+.05*bar);
    }
    const sides=distant?(turtle?24:16):(turtle?48:36);
    const rows=body.map(([z,y,w,h])=>[0,y*L,z*L,w*L,h*L,joint(z)]);
    s.hide=turtle?.86:finned?.41:.68;
    s.tube(rows,coat,sides,distant?2:5,.94,true);
    if(turtle){
      for(let i=0;i<s.positions.length/3;i++){
        const z=s.positions[3*i+2]/L,angle=2*Math.PI*(i%(sides+1))/sides;
        const rim=smooth(-.36,-.25,z)*smooth(.256,.18,z);
        s.positions[3*i+1]+=L*rim*.012*smooth(.22,.7,Math.sin(angle))*Math.pow(Math.cos(Math.cos(angle)*Math.PI*2.8),12);
        s.positions[3*i]*=1+rim*.05*Math.pow(Math.cos(angle),32);
      }
    }

    // Separate the ventral half-rings at the mouth. Use the existing skin
    // edge for both lips so the lower one follows the hinge all the way round.
    function mouth(){
      const startZ=d.eye-(fish?.065:swift?.009:d.iris*1.18);
      const first=s.seams.findIndex(([a])=>s.positions[3*a+2]>=startZ*L);
      const hinge=s.seams[first][0];
      const jaw=s.bone("lower jaw",head,0,s.positions[3*hinge+1],s.positions[3*hinge+2]);
      const edges=s.seams.slice(first);
      s.seams.length=first;
      s.hide=0;
      let previous;
      for(const [k,[right,end]] of edges.entries()){
        const z=s.positions[right*3+2],left=right+sides/2;
        const y=s.positions[3*right+1],h=s.positions[(right+sides/4)*3+1]-y;
        const width=s.positions[3*right],open=smooth(0,2,k);
        const dy=h*(swift?.29:fish?.045:.19)*open;
        for(let j=right;j<=end;j++){
          const v=(s.positions[j*3+1]-y)/(h||1);
          s.positions[j*3+1]-=dy*(1-Math.abs(v));
          if(Math.abs(v)<.01){
            const tint=blend(sideTone,shadow,open*.9);
            for(let q=0;q<3;q++)s.colors[j*3+q]=tint[q];
          }
          s.joints[j*4]=head;s.joints[j*4+1]=jaw;
          s.weights[j*4+1]=j>left && k>0?1:0;
          s.weights[j*4]=1-s.weights[j*4+1];
        }
        // The right seam already has two vertices. Split the opposite edge.
        if(k>0){
          const lower=s.vertex(-width,y-dy,z,shadow,jaw,0,0);
          const strip=((first+k)*sides+sides/2)*6;
          if(k<edges.length-1)s.indices[strip]=lower;
          else{
            // Sculpt closes both ends with alternate nose and tail triangles.
            // Give the nose cap its own lower centre. Otherwise it stretches
            // a thin strip of skin between the jaws when the mouth opens.
            const chin=s.vertex(0,y-dy,z,shadow,jaw,0,0);
            for(let j=0;j<sides/2;j++)s.indices[strip+j*6]=chin;
            s.indices[strip+1]=lower;
          }
          const prior=strip-6*sides;
          s.indices[prior+2]=s.indices[prior+5]=lower;
        }
        const base=s.positions.length/3;
        // A curved palate and tongue meet at the hinge and taper into the lips.
        for(const j of [head,jaw])for(let col=-3;col<=3;col++){
          const arch=(1-(col/3)**2)*open;
          const relief=arch*Math.min(width,h)*(j===head?.38:.061);
          const pigment=fish?0x322936:j===head?0x47262b:Math.abs(col)<2?0x995e53:0x713c3c;
          s.vertex(col*width/3,y-dy+relief,z,pigment,j,0,0);
        }
        if(previous!==undefined)for(let i=0;i<6;i++){
          const a=previous+i,b=base+i;
          s.indices.push(a,a+1,b,b,a+1,b+1,a+7,b+7,a+8,b+7,b+8,a+8);
        }
        previous=base;
      }
      if(!distant && (croc || shape==="pliosaur" || long || swift)){
        // Space the teeth along the actual lip, including the front curve.
        const count=long?9:swift?18:15;
        const lip=edges.map(([a])=>s.positions.slice(3*a,3*a+3).map(x=>x/L));
        const distance=[0];
        for(let i=1;i<lip.length;i++){
          const a=lip[i-1],b=lip[i];
          distance.push(distance[i-1]+Math.hypot(b[0]-a[0],b[2]-a[2]));
        }
        for(const sign of [-1,1])for(let i=0;i<count;i++){
          const f=.125+.875*(i+.5)/count,target=f*distance.at(-1);
          const j=distance.findIndex(value=>value>=target);
          const [w,y,z]=blend(lip[j-1],lip[j],(target-distance[j-1])/(distance[j]-distance[j-1]));
          const size=(swift?.0037:d.iris*(long?.48:.99))*(.69+.2*Math.cos(i*2.4)+.24*f);
          const x=sign*(w-.09*size);
          tube([[x,y+.18*size,z,size*.28,size*.26],[x+sign*size*.08,y-size*.59,z,size*.17,size*.14],
            [x-sign*size*.065,y-size,z-size*.17,.0001,.0001]],head,0xf5e1b4,6,1);
          if((croc || shape==="pliosaur") && i>2 && i<count-2){
            const base=sign*(w-.35*size);
            tube([[base,y-.14*size,z,size*.21,size*.21],[base+sign*size*.09,y+size*.54,z-.16*size,.0001,.0001]],
              jaw,0xe3cd98,7,1);
          }
        }
      }
      return jaw;
    }
    const jaw=mouth();
    s.hide=.63;

    function face(side){
      const r=d.iris,z=d.eye,[mid,width,depth]=at(z);
      const v=croc?.64:newt?.46:swift?.31:.36;
      const x=width*Math.sqrt(1-v*v)-r*.42,y=mid+depth*v;
      if(distant){
        oval(side*(x+.35*r),y,z,r,r,r,head,shadow,0,8,5);
        return;
      }
      I.sculptEye(s,head,side,x*L,y*L,z*L,r*.78*L,r*1.04*L,r*L,[belly,tipColor,back,shadow]);
      if(!fish){
        const nasal=croc?.473:newt?.455:swift?.333:z+(.496-z)*.67;
        const [y,w,h]=at(nasal);
        oval(side*.55*w,y+h*.84,nasal,r*.26,r*.11,r*.33,head,0x253131,.18,9,6);
      }
      if(fish){
        const gill=[];
        for(let j=0;j<=12;j++){
          const v=j/8-.75,z=.218+.053*v*v,[cy,w,h]=at(z);
          const radius=.0001+.004*Math.sin(j/12*Math.PI);
          gill.push([side*(w*Math.sqrt(1-v*v)+.001),cy+h*v,z,radius,radius]);
        }
        tube(gill,neck[0].joint,shadow,9,2);
      }
    }

    // Each hydrofoil has a rounded leading edge, fine trailing edge and a
    // flexible wrist. A swept, flattened section stays stable through the stroke.
    function limb(side,rear,horn=false){
      const z=horn?.325:rear?d.hind:d.fore;
      if(z===undefined)return;
      const span=horn?.254:rear?d.rearSpan:d.span;
      const [y,w,h]=at(z),base=w*.67,axis=horn?y:y-h*(turtle?.39:.32);
      const name=(rear?"hind ":"fore ")+side;
      const paddle=horn?head:s.bone(name,root,side*base*L,axis*L,z*L);
      const wrist=horn || croc || newt?null:s.bone("tip "+name,paddle,side*(base+span*.48)*L,(axis-.023)*L,(z-span*.114)*L);
      if(!horn)paddles.push({paddle,wrist,rear,side});
      if(!horn && (croc||newt)){
        const x=t=>side*(base+t*span);
        tube([[x(0),axis,z,.023,.032],[x(.38),axis-.018,z+.018,.022,.028],
          [x(.65),axis-.047,z-.012,.017,.024],[x(.87),axis-.052,z-.04,.012,.022],
          [x(.96),axis-.052,z-.049,.011,.016],[x(1.04),axis-.052,z-.055,.001,.001]],paddle,tipColor,14,4);
        if(!distant)for(const j of [-1,0,1,2])tube([[x(.89+j*.038),axis-.052,z-.045+j*.004,.006,.006],
          [x(1.066+j*.125),axis-.057,z-.087+j*.011,.001,.001]],paddle,tipColor,7,2);
        return;
      }
      const start=s.positions.length/3,rings=distant?8:17,sides=distant?8:16;
      for(let k=0;k<=rings;k++){
        const t=k/rings;
        const x=side*(base+span*t);
        const cy=horn?axis+.018*t:axis-.046*t+.018*Math.sin(2*Math.PI*t)*t;
        const sweep=horn?.64:turtle && !rear?.49:finned?.97:.72;
        const cz=z-span*sweep*(.28*t+.72*t*t);
        const breadth=horn?.071:(turtle?(rear?.066:.071):finned?.036:.047)*Math.min(1,span/.16);
        const chord=breadth*(.77+.42*Math.sin(t*3.9))*Math.sqrt(1-t)+.00015;
        const depth=((horn?.037:.021)*(1-t)+.001)*Math.min(1,span/.16);
        const joint=horn?head:[paddle,wrist,smooth(.28,.78,t)];
        for(let j=0;j<=sides;j++){
          const a=j/sides*2*Math.PI,v=Math.sin(a),c=Math.cos(a);
          const py=cy+v*depth*(.89+.32*c),pz=cz+c*chord;
          const rim=smooth(.48,.96,c);
          let tint=blend(belly,horn?back:tipColor,smooth(-.61,.13,v));
          tint=blend(tint,back,smooth(.68,1,t)*.89);
          tint=blend(tint,sideTone,.23*(1+Math.sin(c*16+t*20))*smooth(.04,.81,v));
          tint=blend(tint,belly,.35*rim);
          const a0=s.vertex(x*L,py*L,pz*L,tint,joint,t*span*7,j/sides*2);
          if(j===0)s.seams.push([a0,a0+sides]);
        }
        if(k===rings)break;
        for(let j=0;j<sides;j++){
          const a=start+k*(sides+1)+j,b=a+sides+1;
          if(side<0)s.indices.push(a,a+1,b,a+1,b+1,b);
          else s.indices.push(a,b,a+1,a+1,b,b+1);
        }
      }
    }
    for(const side of [-1,1]){
      face(side);
      limb(side,false);limb(side,true);
      if(newt)limb(side,false,true);
    }
    if(finned){
      const paint=(t,c,v)=>blend(tipColor,shadow,.79*smooth(.26,1,t)+.2*Math.abs(v));
      tube([[0,.079,-.053,.022,.096],[0,.146,-.053,.014,.061],
        [0,.196,-.064,.009,.033],[0,.246,-.108,.0004,.001]],root,paint,16,4);
      for(const sign of [-1,1]){
        const h=sign*(fish?.159:sign===1?.154:.133);
        tube([[0,-.003,-.389,.021,.041],[0,h*.32,-.405,.016,.04],
          [0,h*.67,-.441,.008,.029],[0,h*.91,-.477,.005,.013],
          [0,h,-.5,.0005,.001]],fluke,paint,16,4);
      }
    }
    if(croc && !distant)for(let i=0;i<19;i++){
      const z=.18-i*.032,[y,w,h]=at(z);
      for(const side of [-1,1])oval(side*w*.38,y+h*.86,z,w*.225,.013,.019,
        joint(z),tipColor,-.20,9,6);
    }
    const geometry=s.finish();
    I.addEyelids(s,geometry);
    return {geometry,joints:s.bones,tail,tip,fluke,neck,head,paddles,jaw};
  }

  function stroke(bones,rig,d,motion){
    const {phase:p,effort,stun,bite,bank}=motion;
    const turtle=d.shape==="turtle",long=d.shape==="longneck",legs=d.shape==="croc" || d.shape==="newt";
    const fish=d.shape==="fish" || d.shape==="dolphin";
    const swing=legs?.265:fish?.16:turtle?.028:.047;
    bones[rig.tail].rotation.y=Math.sin(p+.17)*swing*effort-bank*.42;
    bones[rig.tip].rotation.y=Math.sin(p-.92)*swing*1.54*effort-bank*.24;
    if(fish)bones[rig.fluke].rotation.y=Math.sin(p-1.7)*.27*effort;
    for(let i=0;i<rig.neck.length;i++){
      const neck=bones[rig.neck[i].joint],wave=p*.42+i*.52;
      neck.rotation.y=Math.sin(wave)*(long?.044:.031)*(1-stun)-bank*.19;
      neck.rotation.x=Math.cos(wave*.72)*(long?.019:.031)*(1-stun)+stun*.061-bite*.11;
    }
    bones[rig.head].rotation.y=.035*Math.sin(p*.49+1.2)*(1-stun);
    bones[rig.head].rotation.x=.029*Math.sin(p*.65)+stun*.079+bite*.096;
    const gape=d.shape==="fish"?.134:turtle?.036:.027;
    bones[rig.jaw].rotation.x=gape*(1+.47*Math.sin(p*.76))+.43*bite+.034*stun;
    for(const {paddle,wrist,side,rear} of rig.paddles){
      const angle=p-(rear?(long?1.19:1.4):0)+(legs && side===1?Math.PI:0);
      const wave=Math.sin(angle),returning=Math.cos(angle);
      const amp=legs?.16:fish?.077:turtle?(rear?.123:.61):rear?.38:.48;
      const fin=bones[paddle],tip=bones[wrist];
      const lift=turtle && !rear?wave+.19*Math.cos(2*angle):wave;
      fin.rotation.z=side*(amp*lift*effort-.24*stun)+bank*.46;
      fin.rotation.y=side*(returning*(legs?.38:fish?.063:.129)*effort+.17*stun);
      fin.rotation.x=returning*(legs?.084:fish?.075:.24)*effort;
      if(tip){
        tip.rotation.z=side*(Math.sin(angle-.85)*amp*.49*effort-.11*stun);
        tip.rotation.x=.14*returning*effort;
      }
    }
  }

  // Share geometry among live copies, but release the last swimmer's buffers.
  const pools=new WeakMap();
  I.makeWaterwayAnimal=function(T,key,variant=.5){
    const d=I.waterwayBuilds[key];
    if(!d)return null;
    const spec=I.species[key],L=spec.length;
    let pool=pools.get(T);
    if(!pool){pool={rigs:new Map()};pools.set(T,pool);}
    let rig=pool.rigs.get(key);
    if(!rig){rig=sculpt(T,d,L);rig.users=0;pool.rigs.set(key,rig);}
    rig.users++;
    const smoothSkin=["fish","dolphin","longneck","pliosaur"].includes(d.shape);
    const material=I.animalSkin(T,{
      width:L*Math.max(...d.body.map(p=>p[2])),
      hideStyle:{patches:.63,contrast:smoothSkin?.49:.68,stripes:6.3,
        fine:smoothSkin?1.58:.96,relief:smoothSkin?.31:.85}
    },variant);
    const warmth=variant-.5;
    material.color.setRGB(1.08+warmth*.21,1.06+warmth*.06,1.04-warmth*.17);
    const group=new T.Group(),mesh=new T.SkinnedMesh(rig.geometry,material);
    const bones=rig.joints.map(b=>{const node=new T.Bone();node.name=b.name;return node;});
    rig.joints.forEach((b,i)=>{
      const p=rig.joints[b.parent];
      bones[i].position.set(b.x-(p?.x||0),b.y-(p?.y||0),b.z-(p?.z||0));
      (bones[b.parent]||mesh).add(bones[i]);
    });
    const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.boundingSphere=rig.geometry.boundingSphere.clone();mesh.boundingSphere.radius*=1.22;
    group.add(mesh);group.name=mesh.name=spec.name;
    const sphere=new T.Sphere(),hit=new T.Vector3();
    function previewHit(ray,out){
      let best=Infinity;
      for(const [z,y,w,h] of d.body){
        sphere.center.set(0,y*L,z*L);mesh.localToWorld(sphere.center);sphere.radius=Math.max(w,h)*L*group.scale.x;
        if(ray.intersectSphere(sphere,hit)){
          const distance=hit.distanceTo(ray.origin);
          if(distance<best){best=distance;out.copy(hit);}
        }
      }
      return best;
    }
    function animate(t,speed,state,offset=0,motion){
      if(d.shape!=="fish")I.blinkEyes(material,t,offset,state);
      stroke(bones,rig,d,motion??{phase:t*d.beat+offset,effort:1,stun:0,bite:0,bank:0});
    }
    // Preserve the detailed surface through the whole interaction range.
    // The two meshes use the same joint order and the very same live skeleton.
    const fullRange=(I.settings?.reach||0)+.7*L+2;
    function setViewDistance(distance,quality){
      const threshold=Math.max(fullRange,quality==="low"?34:quality==="high"?53:42);
      const close=mesh.geometry===rig.geometry;
      if(close && distance>threshold+6){
        rig.distant??=sculpt(T,d,L,true).geometry;
        mesh.geometry=rig.distant;
      }else if(!close && distance<threshold)mesh.geometry=rig.geometry;
    }
    function dispose(){
      skeleton.dispose();material.dispose();
      if(--rig.users===0){
        rig.geometry.dispose();rig.distant?.dispose();pool.rigs.delete(key);
        if(!pool.rigs.size)pools.delete(T);
      }
    }
    return {group,mesh,previewHit,animate,setViewDistance,dispose};
  };
})();
