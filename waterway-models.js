/* Each row specifies body stations as [axial position, height, half-width,
   half-depth]. Distances are fractions of total length, nose pointing +Z. */
(() => {
  "use strict";
  const I=window.DinoIsland;
  const animals={
    sarcosuchus:{shape:"croc",top:0x566b45,light:0xd8bb83,flank:0x908358,
      body:[[-.50,0,.002,.006],[-.34,.014,.032,.045],[-.15,0,.068,.063],[.04,.008,.103,.078],[.17,.008,.079,.062],[.25,.014,.062,.042],[.33,.01,.041,.023],[.46,0,.029,.021],[.50,.004,.017,.014]]},
    diplocaulus:{shape:"newt",top:0x9b5140,light:0xe5bc83,flank:0x93674b,
      body:[[-.50,0,.005,.006],[-.34,.012,.033,.051],[-.15,0,.067,.061],[.06,0,.091,.065],[.21,0,.072,.045],[.33,.003,.164,.055],[.45,0,.108,.037],[.50,0,.010,.009]]},
    ichthyosaurus:{shape:"dolphin",top:0x335b6e,light:0xd1d8bc,flank:0x638c94,
      body:[[-.50,0,.005,.012],[-.31,.006,.027,.035],[-.17,0,.075,.097],[.012,.015,.106,.129],[.17,.018,.078,.095],[.26,.013,.050,.057],[.36,0,.025,.028],[.50,.006,.003,.006]]},
    elasmosaurus:{shape:"longneck",top:0x596979,light:0xe1cda7,flank:0x8a8983,
      body:[[-.50,0,.004,.005],[-.36,0,.039,.027],[-.23,0,.103,.067],[-.085,0,.113,.071],[.044,.004,.056,.045],[.17,.033,.023,.025],[.31,.06,.016,.019],[.42,.076,.015,.014],[.47,.078,.030,.022],[.50,.073,.004,.005]]},
    liopleurodon:{shape:"pliosaur",top:0x48584c,light:0xd9c89a,flank:0x85907b,
      body:[[-.50,0,.003,.005],[-.36,0,.034,.032],[-.19,-.006,.096,.072],[-.01,.006,.118,.092],[.14,.013,.081,.061],[.23,.024,.067,.053],[.32,.021,.074,.060],[.46,.005,.045,.032],[.50,.009,.012,.011]]},
    kronosaurus:{shape:"pliosaur",top:0x674944,light:0xd5be9d,flank:0x978375,
      body:[[-.50,0,.003,.008],[-.33,0,.041,.048],[-.19,0,.089,.088],[-.02,.01,.121,.105],[.14,.019,.085,.073],[.20,.019,.074,.068],[.29,.028,.088,.079],[.44,.015,.052,.048],[.50,.009,.020,.015]]},
    archelon:{shape:"turtle",top:0x575f45,light:0xd9bf91,flank:0x9a8e66,
      body:[[-.50,0,.002,.005],[-.32,.006,.061,.036],[-.25,.014,.175,.071],[-.08,.027,.235,.113],[.08,.023,.228,.117],[.23,.008,.160,.085],[.30,.006,.066,.047],[.406,.006,.070,.071],[.48,-.004,.049,.04],[.50,-.017,.012,.018]]},
    leedsichthys:{shape:"fish",top:0x4a6972,light:0xd4d4b3,flank:0x829e9b,
      body:[[-.50,0,.004,.014],[-.34,-.003,.027,.053],[-.20,-.001,.070,.110],[0,.009,.114,.145],[.18,.013,.112,.132],[.34,.005,.099,.115],[.46,-.014,.074,.084],[.50,-.025,.017,.026]]}
  };
  I.makeWaterwayAnimal=function(T,key){
    const design=animals[key];
    if(!design)return null;
    const spec=I.species[key],s=new I.CreatureSculpt(T);
    const L=spec.length, shape=design.shape;
    s.textureScale=1;
    const root=s.bone("trunk",-1,0,0,0),tail=s.bone("tail",root,0,0,-.17*L),
      tip=s.bone("tail tip",tail,0,0,-.34*L),neck=s.bone("neck",root,0,0,.16*L),
      headZ=shape==="longneck"?.41:shape==="croc"?.25:.29;
    const head=s.bone("skull",neck,0,0,headZ*L),paddles=[];
    const joint=z=>z<-.32?tip:z<-.14?tail:z>headZ?head:z>.17?neck:root;
    const rows=design.body.map(([z,y,w,h])=>[0,y*L,z*L,w*L,h*L,joint(z)]);
    const shade=(u,c,v)=>v<-.25?design.light:v>.45 && Math.sin(u*63+v*1.8)>.62?design.flank:design.top;
    s.tube(rows,shade,22,4,.88,true);
    function tube(points,j,color,n=11){
      s.tube(points.map(p=>[...p.map(v=>v*L),j]),color,n,3);
    }
    const isFish=shape==="fish"||shape==="dolphin";
    const long=shape==="longneck";
    const fourFeet=shape==="croc" || shape==="newt";
    for(const side of [-1,1]){
      const eyeRow=shape==="newt"?design.body.at(-2):shape==="croc"?design.body[5]:design.body.at(-3);
      const eyeX=eyeRow[2]*.88,eyeY=eyeRow[1]+eyeRow[3]*.44,eyeZ=eyeRow[0]+.003;
      s.oval(side*eyeX*L,eyeY*L,eyeZ*L,L*.011,L*.014,L*.013,head,0xd8be65,0,12,7);
      s.oval(side*(eyeX+.008)*L,eyeY*L,eyeZ*L,L*.006,L*.009,L*.007,head,0x19282c,0,10,6);
      if(shape==="croc" || shape==="pliosaur" || shape==="dolphin"){
        const snout=design.body.filter(p=>p[0]>headZ-.01);
        const seam=snout.map(([z,y,w,h])=>[side*w*1.006,y-h*.11,z,.0035,.004]);
        tube(seam,head,0x322f29,8);
        if(shape!=="dolphin")for(let j=1;j<snout.length;j++){
          const a=snout[j-1],b=snout[j];
          for(const t of [.16,.52,.82]){
            const z=a[0]+(b[0]-a[0])*t,w=a[2]+(b[2]-a[2])*t,h=a[3]+(b[3]-a[3])*t;
            const y=a[1]+(b[1]-a[1])*t;
            tube([[side*w,y,z,.0028,.0028],[side*(w+.0008),y-.012-h*.17,z+.001,.0008,.0006]],
              head,0xe0d6ad,6);
          }
        }
      }
      if(shape==="newt")tube([[side*.07,.009,.34,.04,.06],[side*.18,.022,.32,.037,.051],
        [side*.30,.027,.22,.016,.038],[side*.36,.024,.15,.002,.004]],head,design.flank);
      const fore=long?-.09:shape==="turtle"?.17:.105;
      for(const [z,rear] of [[fore,false],[-.16,true]]){
        if(isFish && rear)continue;
        const startX=design.body.reduce((a,b)=>Math.abs(a[0]-z)<Math.abs(b[0]-z)?a:b)[2]*.78;
        const paddle=s.bone((rear?"rear":"fore")+" flipper "+side,root,side*startX*L,-.028*L,z*L);
        paddles.push({paddle,rear,side});
        const span=(fourFeet?.125:shape==="turtle"?.32:.205)*(rear?.79:1);
        tube([[side*startX,-.025,z,.035,.031],[side*(startX+span*.38),-.055,z-.021,.039,.028],
          [side*(startX+span*.74),fourFeet?-.093:-.069,z-span*.24,.037,fourFeet?.019:.016],
          [side*(startX+span),-.081,z-span*(fourFeet?.1:.68),fourFeet?.027:.003,.006]],paddle,design.flank);
        if(fourFeet){
          for(const t of [-1,0,1])tube([[side*(startX+span*.93),-.082,z-.019,.009,.008],
            [side*(startX+span*1.2),-.088,z-.017+t*.024,.003,.003]],paddle,design.light,7);
        }
      }
    }
    if(isFish){
      tube([[0,.06,-.045,.023,.088],[0,.14,-.065,.015,.056],[0,.25,-.105,.003,.005]],root,design.top);
      for(const sign of [-1,1])tube([[0,0,-.39,.024,.044],[0,.074*sign,-.43,.020,.047],
        [0,.155*sign,-.49,.008,.029],[0,.185*sign,-.54,.002,.003]],tip,design.top);
    }
    if(shape==="croc")for(let i=0;i<18;i++){
      const z=.18-i*.032;
      const j=design.body.findIndex(row=>row[0]>=z);
      const a=design.body[j-1],b=design.body[j],f=(z-a[0])/(b[0]-a[0]);
      const y=a[1]+(b[1]-a[1])*f,w=a[2]+(b[2]-a[2])*f,h=a[3]+(b[3]-a[3])*f;
      for(const side of [-1,1])s.oval(side*w*.38*L,(y+h*.89)*L,z*L,w*.22*L,.013*L,.017*L,
        joint(z),design.flank,-.20,9,6);
    }
    if(shape==="turtle")for(const side of [-1,0,1]){
      tube([[side*.051,.061,-.27,.012,.010],[side*.084,.132,-.05,.014,.012],
        [side*.069,.113,.15,.011,.010],[side*.048,.074,.23,.003,.006]],root,design.flank);
    }
    const group=new T.Group(),geometry=s.finish(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.76});
    const mesh=new T.SkinnedMesh(geometry,mat);
    const bones=s.bones.map(b=>{const node=new T.Bone();node.name=b.name;return node;});
    s.bones.forEach((b,i)=>{
      const p=s.bones[b.parent];bones[i].position.set(b.x-(p?.x||0),b.y-(p?.y||0),b.z-(p?.z||0));
      (bones[b.parent]||mesh).add(bones[i]);
    });
    const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);mesh.castShadow=true;mesh.receiveShadow=true;
    group.add(mesh);group.name=spec.name;
    const sphere=new T.Sphere(),hit=new T.Vector3();
    function previewHit(ray,out){
      let best=Infinity;
      for(const [z,y,w,h] of design.body){
        sphere.center.set(0,y*L,z*L);mesh.localToWorld(sphere.center);sphere.radius=Math.max(w,h)*L*group.scale.x;
        if(ray.intersectSphere(sphere,hit)){
          const distance=hit.distanceTo(ray.origin);
          if(distance<best){best=distance;out.copy(hit);}
        }
      }
      return best;
    }
    function animate(t,speed,state,offset){
      const phase=t*(shape==="turtle"?.96:shape==="newt"?2.6:isFish?2.1:1.58)+offset,flow=state==="retreat"?1.55:1;
      bones[tail].rotation.y=Math.sin(phase)*.20*flow;bones[tip].rotation.y=Math.sin(phase-.72)*.32*flow;
      bones[neck].rotation.y=Math.sin(phase+.7)*(long?.13:.035);
      bones[head].rotation.x=Math.sin(phase*.62)*.04;
      for(const p of paddles){
        const beat=phase+(p.rear?1.55:0)+(fourFeet && p.side>0?Math.PI:0);
        bones[p.paddle].rotation.z=p.side*Math.sin(beat)*(fourFeet?.14:.29);
        bones[p.paddle].rotation.y=p.side*Math.cos(beat)*(fourFeet?.34:.21);
      }
    }
    return {group,mesh,previewHit,animate,dispose(){geometry.dispose();skeleton.dispose();mat.dispose();}};
  };
})();