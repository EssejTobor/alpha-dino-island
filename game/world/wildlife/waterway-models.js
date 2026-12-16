/* Axial stations are [Z, height, half-width, half-depth] as fractions of
   game length. +Z is forward. Eye and limb positions use the same units.
   Span is measured from the joint. Beat is cruising radians per second.
   Markings give the number of bars, their depth and the strength of pale flecks. */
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
    // The same rings recur across both sides of the skull and flippers.
    // Resolve each sampled axial section once while sculpting.
    const stations=new Map();
    function at(z){
      const bin=Math.round(z*10000);
      if(stations.has(bin))return stations.get(bin);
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
      const sample=[point(1,lo),point(2,lo),point(3,lo)];
      stations.set(bin,sample);
      return sample;
    }

    const root=s.bone("trunk",-1,0,0,0);
    // A travelling bend needs the skin at a joint to follow both adjacent
    // segments. The station spacing describes shape, never weight falloff.
    const tail=[],spine=[];
    let parent=root;
    for(const z of d.tail){
      const joint=s.bone("tail "+(tail.length+1),parent,0,at(z)[0]*L,z*L);
      spine.unshift({z,front:parent,rear:joint,width:Math.min(.047,.48*((spine[0]?.z??0)-z))});
      tail.push(joint);
      parent=joint;
    }
    const fluke=finned?s.bone("tail fin",parent,0,0,-.371*L):null;
    if(finned)spine.unshift({z:-.371,front:parent,rear:fluke,width:.014});
    const headZ=d.headZ??d.eye-.065;
    const neck=[],paddles=[];
    for(const z of long?[d.fore+.03,.14,.24,.332]:[headZ-.085]){
      const joint=s.bone("neck "+(neck.length+1),neck.at(-1)?.joint??root,0,at(z)[0]*L,z*L);
      neck.push({joint,z});
    }
    const head=s.bone("skull",neck.at(-1).joint,0,at(headZ)[0]*L,headZ*L);
    for(const [i,{z,joint}] of [...neck,{joint:head,z:headZ}].entries())
      spine.push({z,front:joint,rear:neck[i-1]?.joint??root,width:long?.035:.028});

    function joint(z){
      for(const {z:center,front,rear,width} of spine){
        if(z<=center-width)return rear;
        if(z<center+width)return [rear,front,smooth(center-width,center+width,z)];
      }
      return head;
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
        const scuff=.11*Math.cos(23*z+5*v)+.08*Math.sin(61*z-26*c)+.06*spot;
        color=blend(color,sideTone,(.41*ribs+.21+scuff)*smooth(0,.66,v));
        color=blend(color,belly,.61*smooth(.16,0,Math.abs(v-.03)));
      }else{
        color=blend(color,shadow,smooth(-.55,.1,bar)*strength*(finned?.48:.86));
        color=blend(color,belly,.105*strength*smooth(.13,.99,spot));
        color=blend(color,shadow,.68*smooth(.19,0,Math.abs(boundary-.16))*smooth(.12,.31,z));
        if(finned)color=blend(color,belly,.34*smooth(.15,.01,Math.abs(boundary+.04)));
      }
      if(turtle){
        const beak=smooth(.419,.469,z)*smooth(.81,.16,v);
        color=blend(color,blend([.105,.075,.045],[.364,.241,.134],smooth(-.68,.31,v)),beak);
      }
      return scale(color,.93+.07*spot+.05*bar);
    }
    const sides=distant?(turtle?24:16):(turtle?60:40);
    const rows=body.map(([z,y,w,h])=>[0,y*L,z*L,w*L,h*L,root]);
    s.hide=turtle?.73:croc?.95:newt?.28:fish?.41:.19;
    s.tube(rows,coat,sides,distant?2:6,.94,true);
    for(let i=0;i<s.positions.length/3;i++){
      const z=s.positions[3*i+2]/L,binding=joint(z);
      // Negative U marks the patterned skin. V records the height on this section,
      // independent of how far the neck curves above the centreline.
      s.uvs[2*i]=z-2;
      s.uvs[2*i+1]=Math.sin(2*Math.PI*(i%(sides+1))/sides);
      const [a,b,f]=Array.isArray(binding)?binding:[binding,0,0];
      s.joints[4*i]=a;s.joints[4*i+1]=b;
      s.weights[4*i]=1-f;s.weights[4*i+1]=f;
    }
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
    const startZ=d.eye-(fish?.065:swift?.007:d.iris*1.18);
    const lipDrop=z=>(swift?.22:fish?.095:turtle?.26:.19)*smooth(startZ,d.eye+.003,z);
    function mouth(){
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
        const dy=h*lipDrop(z/L);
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
          const lower=s.vertex(-width,y-dy,z,shadow,jaw,z/L-2,0);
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
        const steps=distant?6:14;
        for(const j of [head,jaw])for(let col=0;col<=steps;col++){
          const u=2*col/steps-1,arch=(1-u*u)*open;
          const lobe=.1+.17*Math.sin(Math.PI*Math.abs(u));
          const relief=arch*Math.min(width,h)*(j===head?.49:fish?.034:lobe);
          const lip=turtle?0x564534:fish?0x322936:0x482931;
          const pigment=col===0||col===steps?lip:fish?0x231926:j===head?0x46252a:Math.abs(u)<.63?0x934d4d:0x622f34;
          s.vertex(u*width,y-dy+relief,z,pigment,j,0,0);
        }
        if(previous!==undefined)for(let i=0;i<steps;i++){
          const a=previous+i,b=base+i,c=a+steps+1,d=b+steps+1;
          s.indices.push(a,a+1,b,b,a+1,b+1,c,d,c+1,d,d+1,c+1);
        }
        previous=base;
      }
      const lip=edges.map(([a])=>s.positions.slice(3*a,3*a+3).map(x=>x/L));
      // A thin web at the corner closes the throat in a side view. Skin it
      // across both jaws so it unfolds with the bite without moving the lip.
      const lastWeb=Math.ceil((lip.length-1)*(fish?.41:croc?.12:.15));
      for(const side of [-1,1])for(let k=0;k<=lastWeb;k++){
        const [width,y,z]=lip[k],a=s.positions.length/3;
        for(let j=0;j<=5;j++){
          const f=j/5,crease=Math.sin(Math.PI*f);
          const inset=k/lastWeb*crease;
          const shift=(fish?.004:.009)*inset;
          const color=fish?0x252831:j===0||j===5?0x95494b:0x763c3d;
          s.vertex(side*width*(1-.085*inset)*L,y*L,(z-shift)*L,color,[head,jaw,f],0,0);
          if(!j||!k)continue;
          const b=a+j;
          if(side===1)s.indices.push(b-7,b-1,b,b-7,b,b-6);
          else s.indices.push(b-7,b,b-1,b-7,b-6,b);
        }
      }
      if(!distant && !newt){
        for(const sign of [-1,1])for(const bone of [head,jaw]){
          const roll=lip.map(([x,y,z],i)=>{
            const f=i/(lip.length-1);
            const thickness=(fish?.0031:turtle?.0018:swift?.00084:d.iris*.12)*
              (.03+smooth(0,.16,f)*smooth(1,.83,f));
            return [sign*x,y+(bone===head?1:-1)*thickness*.64,z,thickness,thickness*.93];
          });
          const lipColor=turtle?[.127,.083,.045]:bone===head?scale(tipColor,.76):scale(sideTone,.74);
          tube(roll,bone,lipColor,9,1);
        }
      }
      if(!distant && (croc || shape==="pliosaur" || long || swift)){
        // Space the teeth along the actual lip, including the front curve.
        const count=long?11:swift?26:croc?22:d.toothRows;
        const distance=[0];
        for(let i=1;i<lip.length;i++){
          const a=lip[i-1],b=lip[i];
          distance.push(distance[i-1]+Math.hypot(b[0]-a[0],b[2]-a[2]));
        }
        const upper=(t,c)=>blend([.32,.23,.15],[.91,.82,.64],smooth(.06,.85,t)*(.92+.08*c));
        for(const sign of [-1,1])for(const lower of [false,true]){
          if(lower && (long || swift))continue;
          for(let i=0;i<count-(lower?2:0);i++){
            const f=.079+.921*(i+(lower?.96:.49)+.083*Math.sin(12.85*i))/count;
            const target=f*distance.at(-1);
            const j=distance.findIndex(value=>value>=target);
            const [w,y,edgeZ]=blend(lip[j-1],lip[j],(target-distance[j-1])/(distance[j]-distance[j-1]));
            const normalX=(lip[j][2]-lip[j-1][2])/(distance[j]-distance[j-1]);
            const normalZ=(lip[j-1][0]-lip[j][0])/(distance[j]-distance[j-1]);
            const canine=croc?.18:smooth(.17,0,Math.abs(f-(d.canine??.6)));
            const size=(swift?.0042:d.iris*(long?.62:croc?.81:1.05))*
              (.55+.16*Math.cos(i*1.83)+.41*f+.48*canine)*(lower?.64:1);
            const dir=lower?1:-1;
            const radius=size*(long||swift?.187:.241);
            const inset=radius*(lower?1.85:1.37);
            const x=sign*(w-inset*normalX),z=edgeZ-inset*normalZ;
            const inward=(lower?-.07:.14)*size;
            tube([[x-sign*radius*normalX,y-dir*size*.23,z-radius*normalZ,radius*.83,radius*.86],
              [x,y,z,radius,radius],[x+sign*inward*.47,y+dir*size*.58,z-size*.045,radius*.64,radius*.68],
              [x-sign*inward*.48,y+dir*size,z-size*.177,radius*.08,radius*.08]],lower?jaw:head,upper,8,1);
          }
        }
      }
      return jaw;
    }
    const jaw=mouth();
    s.hide=.63;

    // Soften visible joints by following the body's normal where an orbit
    // or fin roots into the main volume. Keep the outer silhouette sharp.
    const joins=[],closure=[];
    function join(index,weight){
      if(weight<=0)return;
      const x=s.positions[3*index]/L,y=s.positions[3*index+1]/L,z=s.positions[3*index+2]/L;
      const [cy,w0,h0]=at(z);
      const u=x/w0,v=(y-cy)/h0;
      const slope=delta=>{
        const [y,w,h]=at(z+delta);
        return (u*u*w/w0+v*(y+v*h)/h0);
      };
      const normal=new T.Vector3(u/w0,v/h0,(slope(-.002)-slope(.002))/.004).normalize();
      joins.push({index,weight,normal});
    }
    const power=x=>Math.sign(x)*Math.abs(x)**.94;
    // Follow the skull's curvature. A circular opening on the high,
    // nearly horizontal amphibian skull faces up. A fish's faces sideways.
    function face(side){
      const r=d.iris,z=d.eye;
      const theta=croc?.86:newt?1.16:swift?.41:.46;
      function onSkull(angle,z,out){
        const [mid,width,depth]=at(z);
        const c=power(Math.cos(angle)),v=power(Math.sin(angle)),a=Math.atan2(v*width,c*depth);
        return [side*(width*c+out*Math.cos(a)),mid+depth*(v-lipDrop(z)*(1-Math.abs(v)))+out*Math.sin(a),z];
      }
      if(distant){
        oval(...onSkull(theta,z,-.37*r),r*.85,r*.85,r,head,shadow,0,8,5);
        return;
      }
      // Each ring is [radius, relief, skin response]. Pigment runs from
      // the pupil out through a striated iris to the eyelid and bony rim.
      const iris=new T.Color(d.irisTone).toArray();
      const rings=[[.001,.58,-1],[.31,.55,-1],[.49,.48,-1],[.53,.46,-1],[.60,.42,-1],
        [.76,.31,-1],[.82,.27,-1],[.89,.245,-1],[.91,.26,0],[.98,.325,.12],
        [1.12,.343,.36],[1.21,.274,.4],[1.31,.287,.44],[1.52,.158,.46],[1.85,-.126,.42]];
      // Keep the cornea round even where the skull tapers steeply.
      const center=new T.Vector3(...onSkull(theta,z,0));
      const tangent=(angle0,z0,angle1,z1)=>new T.Vector3(...onSkull(angle0,z0,0))
        .sub(new T.Vector3(...onSkull(angle1,z1,0))).normalize();
      const upDir=tangent(theta+.05,z,theta-.05,z);
      const normal=upDir.clone().cross(tangent(theta,z+r*.48,theta,z-r*.48)).normalize().multiplyScalar(side);
      const frontDir=normal.clone().cross(upDir).multiplyScalar(side);
      function socket(height,forward,lift){
        return center.clone().addScaledVector(upDir,height*r).addScaledVector(frontDir,forward*r)
          .addScaledVector(normal,r*lift).toArray();
      }
      const n=40,begin=s.positions.length/3;
      const [,w,h]=at(z);
      const arc=r/Math.hypot(Math.sin(theta)*w,Math.cos(theta)*h);
      for(const [k,[radius,lift,skin]] of rings.entries()){
        s.hide=skin;
        for(let i=0;i<n;i++){
          const angle=i*Math.PI*2/n,up=Math.cos(angle),along=Math.sin(angle);
          const pupillary=k<4?(croc?.56:1.04):1;
          const forward=along*radius*pupillary;
          const height=up*radius*(fish||swift?.92:.8)-.07*forward;
          const relief=lift+(k>8 && !fish?.085*up:0);
          const follow=smooth(.96,1.58,radius);
          const point=blend(socket(height,forward,relief),onSkull(theta+height*arc,z+forward*r,relief*r),follow);
          const glow=.61-.35*up+.22*Math.cos(angle*13)+.14*Math.sin(angle*29);
          const angleOnHead=theta+height*arc;
          const lid=coat(0,Math.cos(angleOnHead),Math.sin(angleOnHead),...scale(point,L));
          let tint=k<3?0x081014:k<=5?scale(iris,glow*(k===3?.62:k===4?1.08:.77)):
            k<8?0x10181d:k===8?shadow:k===11?scale(lid,.51):lid;
          if(k===1 && (i===4 || i===5))tint=0xa5c3c8;
          const index=s.vertex(point[0]*L,point[1]*L,point[2]*L,tint,head,point[2]-2,Math.sin(angleOnHead));
          join(index,smooth(1.17,1.52,radius));
          if(!fish && k<13){
            const shut=socket(-.12-forward*.07,forward,.53-.24*forward*forward);
            closure.push([index,scale(blend(point,shut,1-smooth(.919,1.31,radius)),L)]);
          }
          if(k===0)continue;
          const a=begin+(k-1)*n+i,b=begin+(k-1)*n+(i+1)%n;
          if(side===1)s.indices.push(a,a+n,b,b,a+n,b+n);
          else s.indices.push(a,b,a+n,b,b+n,a+n);
        }
      }
      s.hide=.33;
      if(!fish){
        const nasal=croc?.48:newt?.457:swift?.324:turtle?.463:z+(.496-z)*.38;
        const direction=croc?1.10:newt?1.27:.84;
        const base=onSkull(direction,nasal,-r*.085);
        oval(...base,r*.34,r*.29,r*.49,head,back,.1,12,7);
        oval(...onSkull(direction,nasal,r*.087),r*.22,r*.164,r*.37,head,0x0b1515,.1,12,7);
      }
      if(fish){
        const gill=[],rim=[];
        for(let j=0;j<=12;j++){
          const v=j/8-.75,z=.218+.053*v*v,[cy,w,h]=at(z);
          const radius=.0001+.004*Math.sin(j/12*Math.PI);
          const x=w*(1-Math.abs(v)**(2/.94))**.47;
          gill.push([side*(x+.001),cy+h*v,z,radius,radius]);
          rim.push([side*(x-.0008),cy+h*v,z+radius*2.14,radius*1.96,radius*1.6]);
        }
        tube(gill,neck[0].joint,shadow,9,2);
        tube(rim,neck[0].joint,t=>blend(belly,tipColor,smooth(.12,.88,t)),10,2);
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
      const leg=croc || newt;
      const wrist=horn?null:s.bone("tip "+name,paddle,side*(base+span*(leg?.69:.48))*L,
        (axis-(leg?.044:.023))*L,(z-span*(leg?.17:.114))*L);
      if(!horn)paddles.push({paddle,wrist,rear,side});
      if(!horn && (croc||newt)){
        const x=t=>side*(base+t*span);
        const start=s.positions.length/3;
        s.hide=newt?.21:.81;
        const trunk=joint(z),parent=Array.isArray(trunk)?trunk[1]:trunk;
        const color=(u,c,v)=>blend(tipColor,sideTone,.48+.29*c+.21*Math.sin(u*19));
        const k=rear?1:.84;
        s.tube([[x(0),axis,z,.031,.035,parent],[x(.34),axis-.014,z+.014,.026*k,.026*k,paddle],
          [x(.53),axis-.032,z+.018,.018*k,.02*k,paddle],[x(.63),axis-.038,z+.002,.014*k,.015*k,paddle],
          [x(.69),axis-.044,z-.019,.015,.014,wrist],[x(.74),axis-.047,z-.042,.010*k,.01*k,wrist],
          [x(.77),axis-.048,z-.057,.016*k,.007,wrist],[x(.78),axis-.049,z-.067,.015*k,.005,wrist],
          [x(.79),axis-.05,z-.072,.001,.001,wrist]].map(([x,y,z,w,h,j])=>[x*L,y*L,z*L,w*L,h*L,j]),
          color,distant?7:14,distant?1:4);
        for(let i=start;i<s.positions.length/3;i++){
          const x=s.positions[3*i]/L,y=s.positions[3*i+1]/L,z=s.positions[3*i+2]/L;
          const [cy,w,h]=at(z),edge=Math.hypot(x/w,(y-cy)/h);
          const fade=smooth(1.35,.9,edge);
          if(fade){
            const color=coat(0,x/w,(y-cy)/h,x*L,y*L,z*L);
            for(let c=0;c<3;c++)s.colors[i*3+c]+=fade*(color[c]-s.colors[i*3+c]);
            join(i,fade);
          }
          s.uvs[2*i]=z-2;
          s.uvs[2*i+1]=(y-cy)/h;
        }
        const toes=croc&&!rear?5:4;
        if(!distant)for(let j=0;j<toes;j++){
          const u=2*j/(toes-1)-1,length=.041-.01*u*u;
          const rx=x(.79)+side*.013*u*k,tx=x(.84)+side*(.032*u+.009)*k;
          tube([[rx,axis-.049,z-.062,.0042,.004],[rx,axis-.048,z-.072,.0036,.0032],
            [(tx+rx)*.5,axis-.048,z-.063-.62*length,.003,.0025],
            [tx,axis-.054,z-.063-length,.0014,.0012]],wrist,color,7,2);
        }
        return;
      }
      const start=s.positions.length/3,rings=distant?8:17,sides=distant?8:16;
      for(let k=0;k<=rings;k++){
        const t=k/rings;
        const x=side*(base+span*t);
        const cy=horn?axis+.018*t:axis-.046*t+.018*Math.sin(2*Math.PI*t)*t;
        const sweep=horn?.64:turtle && !rear?.49:finned?.87:long?.48:rear?.44:.57;
        const cz=z-span*sweep*(.28*t+.72*t*t);
        const breadth=horn?.071:(turtle?(rear?.059:.079):finned?.041:long?.045:.054)*Math.min(1,span/.16);
        const chord=breadth*(.76+.45*Math.sin(t*3.39))*Math.sqrt(1-t)+.00015;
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
          s.hide=horn?.26:finned?.21:turtle?.75:.26+.59*smooth(.02,-.87,c);
          const a0=s.vertex(x*L,py*L,pz*L,tint,joint,pz-2,v*(horn?.81:.37));
          if(t<.55){
            const [cy,w,h]=at(pz),dist=Math.hypot(x/w,(py-cy)/h);
            const fade=smooth(horn?1.53:1.35,.93,dist);
            if(fade>0){
              const profile=(py-cy)/h;
              s.uvs[2*a0+1]+=fade*(profile-s.uvs[2*a0+1]);
              const body=coat(0,x/w,profile,x*L,py*L,pz*L);
              for(let c=0;c<3;c++)s.colors[a0*3+c]+=fade*(body[c]-s.colors[a0*3+c]);
              join(a0,fade);
            }
          }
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
    // Vertical foils in horizontal sections. A single continuous surface
    // crosses the tail fork. The lower lobe in the ichthyosaur is deeper.
    function fin(sections,bone){
      const n=distant?10:20;
      for(const [k,[y,leading,trailing,radius]] of sections.entries()){
        const start=s.positions.length/3;
        for(let j=0;j<n;j++){
          const a=2*Math.PI*j/n,c=Math.cos(a),v=Math.sin(a);
          const z=trailing+(leading-trailing)*(.5+.5*c);
          const stripe=fish?.22*Math.pow(Math.cos(80*y-17*z),6):0;
          const color=blend(tipColor,shadow,.1+.57*smooth(.13,.98,Math.abs(c))+stripe);
          s.vertex(radius*L*v*(.92+.36*c),y*L,z*L,color,bone,0,0);
          if(k===0)continue;
          const u=start+j,q=start+(j+1)%n;
          s.indices.push(u-n,q-n,u,q-n,q,u);
        }
      }
    }
    if(finned){
      s.hide=fish?.32:.14;
      fin(fish?[[.071,-.071,-.239,.014],[.098,-.078,-.229,.011],[.128,-.105,-.213,.009],
        [.157,-.152,-.208,.007],[.171,-.191,-.214,.004],[.174,-.218,-.218,0]]:
        [[.105,.045,-.125,.018],[.131,.009,-.112,.014],[.155,-.009,-.092,.013],
          [.182,-.033,-.086,.009],[.21,-.069,-.102,.005],[.225,-.106,-.112,.002],[.226,-.118,-.118,0]],root);
      const sections=[[0,-.354,-.432,.024],[.026,-.358,-.433,.02],[.052,-.374,-.44,.016],
        [.084,-.399,-.451,.013],[.113,-.430,-.47,.009],[.135,-.463,-.488,.005],[.145,-.49,-.497,.002],[.147,-.5,-.5,0]];
      const lobe=sign=>sections.map(([y,a,b,r])=>[y*sign*(fish?1.17:sign===1?.91:1.05)-.004,a,b,r]);
      fin([...lobe(-1).reverse(),...lobe(1).slice(1)],fluke);
    }
    if(croc && !distant){
      // Paired osteoderms follow the same spine weights as their bed.
      // Raised keels, shallow pitting and a low lip meet at each rear edge.
      const n=8;
      for(let i=0;i<19;i++)for(const side of [-1,1]){
        const center=.195-i*.028;
        for(let j=0;j<=n;j++){
          const v=j/n,z=center+.014*(1-2*v),[cy,w,h]=at(z);
          const start=s.positions.length/3,weight=joint(z);
          for(let k=0;k<=n;k++){
            const u=k/n,q=.738*u;
            const keel=Math.exp(-((u-.56)**2)/.017),rise=.005+keel*.009*(.63+.37*v);
            const edge=Math.min(1,10*Math.min(v,1-v,u,1-u));
            const texture=.0013*Math.cos(k*5.73+i*8)*Math.sin(i*4.1+j*2.46);
            const relief=edge*(rise+texture)-(1-edge)*.0028;
            const tint=blend(shadow,tipColor,.37+edge*.47+keel*.13);
            s.vertex(side*q*w*L,(cy+h*Math.sqrt(1-q*q)+relief)*L,z*L,tint,weight,u,v);
            if(!(j&&k))continue;
            const a=start+k,b=a-n-1;
            if(side>0)s.indices.push(b-1,b,a,a,a-1,b-1);
            else s.indices.push(b-1,a,b,a,b-1,a-1);
          }
        }
      }
    }
    const geometry=s.finish();
    const normals=geometry.attributes.normal,v=new T.Vector3();
    for(const {index,weight,normal} of joins){
      v.fromBufferAttribute(normals,index).lerp(normal,weight).normalize();
      normals.setXYZ(index,v.x,v.y,v.z);
    }
    if(closure.length){
      const closed=geometry.attributes.position.clone();
      for(const [i,xyz] of closure)closed.setXYZ(i,...xyz);
      geometry.morphAttributes.position=[closed];
    }
    return {geometry,joints:s.bones,tail,fluke,neck,head,paddles,jaw};
  }

  function stroke(bones,rig,d,motion){
    const {phase:p,effort,stun,bite,bank,look=0}=motion;
    const turtle=d.shape==="turtle",long=d.shape==="longneck",legs=d.shape==="croc" || d.shape==="newt";
    const fish=d.shape==="fish" || d.shape==="dolphin";
    const swing=legs?.16:fish?.134:turtle?.033:.042;
    for(const [i,index] of rig.tail.entries()){
      const f=i/Math.max(1,rig.tail.length-1);
      bones[index].rotation.y=Math.sin(p+.17-f*1.65)*swing*(.57+.83*f)*effort+bank*.72/rig.tail.length;
    }
    if(fish)bones[rig.fluke].rotation.y=Math.sin(p-2.12)*.28*effort;
    for(let i=0;i<rig.neck.length;i++){
      const neck=bones[rig.neck[i].joint],wave=p*.42+i*.52;
      const focus=look*(long?.054:fish?.008:.066);
      neck.rotation.y=Math.sin(wave)*(long?.039:.023)*(1-stun)-bank*.19+focus;
      neck.rotation.z=bank*(long?-.11:-.15);
      neck.rotation.x=(Math.cos(wave*.72)*(long?.019:.023)-.03*Math.abs(focus))*(1-stun)+stun*.061-bite*.11;
    }
    bones[rig.head].rotation.y=.024*Math.sin(p*.49+1.2)*(1-stun)+look*(fish?.016:.095);
    bones[rig.head].rotation.z=-bank*.26+look*(turtle?.13:long?.087:.048);
    bones[rig.head].rotation.x=.029*Math.sin(p*.65)+stun*.079+bite*.096;
    const gape=d.shape==="fish"?.134:turtle?.021:fish?.013:legs?.019:.028;
    const inspect=Math.abs(look)*(turtle?.08:legs?.042:long?.067:.025);
    bones[rig.jaw].rotation.x=gape*(1+.47*Math.sin(p*.76))+.43*bite+.034*stun+inspect;
    if(legs||d.shape==="pliosaur"){
      const turn=look*(1-bite)*(1-stun);
      bones[rig.head].rotation.y+=turn*(legs?.12:.087);
      bones[rig.head].rotation.x-=Math.abs(turn)*(d.shape==="newt"?.15:.046);
      bones[rig.jaw].rotation.x+=Math.abs(turn)*(legs?.075:.137);
    }
    for(const {paddle,wrist,side,rear} of rig.paddles){
      // Front and rear hydrofoils pitch as they change direction. Closer
      // pairs follow sooner. The rear pair on a turtle steers through a
      // much shallower arc. Feet tuck in on a fast tail-powered retreat.
      const lag=!rear?0:legs?Math.PI:turtle?1.8:Math.min(1.8,(d.fore-d.hind)*5.2);
      const angle=p-lag+(legs && side===1?Math.PI:0);
      const wave=Math.sin(angle),returning=Math.cos(angle);
      const amp=legs?.13:fish?.071:turtle?(rear?.13:.59):rear?.39:.47;
      const fold=legs?smooth(.8,1.36,effort):0;
      const fin=bones[paddle],tip=bones[wrist];
      const lift=turtle && !rear?wave+.19*Math.cos(2*angle):wave;
      const trim=(motion.drift||0)*(rear?.06:.16)*(1+.32*Math.sin(p*.47+side));
      fin.rotation.z=side*(amp*lift*effort-.24*stun+trim)+(fish?.61:.34)*bank;
      fin.rotation.y=side*(returning*(legs?.36:fish?.063:.129)*effort*(1-fold)+.43*fold+.17*stun);
      fin.rotation.x=returning*(legs?.084:fish?.075:-.24)*effort;
      if(tip){
        tip.rotation.z=side*(Math.sin(angle-.85)*amp*.49*effort-.11*stun);
        tip.rotation.y=legs?side*(.21*Math.cos(angle-.46)+fold*.16):0;
        tip.rotation.x=(legs?.155:-.15)*Math.cos(angle-.49)*effort;
      }
    }
  }

  // Keep one CPU template per original swimmer species. The last live copy
  // releases the GPU buffers. Three.js can upload the arrays again on return.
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
    // Keep the relief and scale detail from the island material. Local
    // section coordinates let each pattern bend along the neck and tail.
    const skin=material.onBeforeCompile,baseKey=material.customProgramCacheKey();
    const pattern=new T.Vector4(...d.markings,variant);
    material.customProgramCacheKey=()=>baseKey+"-swimmer-"+d.shape;
    material.onBeforeCompile=shader=>{
      skin(shader);
      shader.uniforms.marinePattern={value:pattern};
      shader.vertexShader=shader.vertexShader.replace("#include <common>",
        "#include <common>\nvarying vec2 marineUV;").replace("#include <begin_vertex>",
        "#include <begin_vertex>\nmarineUV=uv;");
      shader.fragmentShader=shader.fragmentShader.replace("#include <common>",
        "#include <common>\nvarying vec2 marineUV; uniform vec4 marinePattern;")
        .replace("#include <metalnessmap_fragment>",`
          #include <metalnessmap_fragment>
          if(marineUV.x<0. && skinPoint.w>0.){
            float z=marineUV.x+2.,h=marineUV.y;
            float seed=marinePattern.w*6.28;
            float mantle=smoothstep(-.31,.24,h)*smoothstep(.02,.21,skinPoint.w);
            float warp=.54*sin(29.*z+h*3.+seed)+.42*cos(z*52.-h*2.)+2.13*n.x;
            float bar=cos(6.28*marinePattern.x*z+warp*1.26+2.5*h+seed);
            float saddle=smoothstep(.24,.62,bar+1.3*grain.x)*(1.-smoothstep(.22,.42,z));
            float flank=(1.-smoothstep(.09,.16,abs(h-.23-.09*warp)));
            vec2 site=skinPoint.zy/hideShape.x+vec2(.48,.55)*skinPoint.x/hideShape.x;
            vec2 freckle=texture2D(skinTile,site*(1.71+marinePattern.x*.076)+.02*seed).ba;
            float spots=smoothstep(.58,.91,freckle.x*.73+.26*grain.y+.19*tile.g+.18*freckle.y);
            spots*=1.-smoothstep(.27,.46,z);
            vec3 bodyTone=diffuseColor.rgb*(1.-marinePattern.y*mantle*saddle);
            bodyTone*=1.-.43*flank*smoothstep(.20,.35,z);
            bodyTone+=vec3(.34,.325,.25)*mantle*spots*marinePattern.z;
            bodyTone*=1.+.17*(freckle.y-.5)*mantle;
            // Broken lateral line and pale rims along the backs of the
            // river animals and pliosaurs. Each uses its own band spacing.
            ${["croc","newt","pliosaur"].includes(d.shape)?`
              float rim=1.-smoothstep(.025,.23,abs(bar-.4+.25*grain.x));
              float pearl=smoothstep(.32,.77,freckle.x+.24*grain.x);
              bodyTone+=vec3(.14,.117,.071)*mantle*rim*pearl;
              bodyTone+=vec3(.133,.121,.086)*flank*pearl*smoothstep(.2,.66,freckle.y);
              bodyTone*=1.-mantle*.27*smoothstep(.64,.85,freckle.y)*pearl;
            `:""}
            diffuseColor.rgb=bodyTone;
            roughnessFactor=max(.39,roughnessFactor-.13*mantle);
          }
        `);
    };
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
      if(mesh.morphTargetInfluences){
        I.blinkEyes(material,t,offset,state);
        mesh.morphTargetInfluences[0]=material.userData.blink.value;
      }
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
        rig.geometry.dispose();rig.distant?.dispose();
      }
    }
    return {group,mesh,previewHit,animate,setViewDistance,dispose};
  };
})();
