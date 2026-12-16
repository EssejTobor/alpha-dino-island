/* Original animal meshes, rigs, pigments and gait cycles. World units are metres.
   The bind pose faces +Z. Model sections run from the tail towards the skull. */
(() => {
  "use strict";
  const island = window.DinoIsland ||= {};
  const tau = Math.PI * 2;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;
  function smooth(lo, hi, value) {
    const t = clamp((value - lo) / (hi - lo), 0, 1);
    return t * t * (3 - 2 * t);
  }

  const builds = island.originalBuilds;
  const colorCache = new Map();
  function pigment(hex) {
    if (typeof hex !== "number") return hex;
    if (!colorCache.has(hex)) {
      const channel = (c) => {
        const s = c / 255;
        return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
      };
      colorCache.set(hex,[channel(hex >> 16 & 255),channel(hex >> 8 & 255),channel(hex & 255)]);
    }
    return colorCache.get(hex);
  }
  function tint(a,b,t) {
    a = pigment(a); b = pigment(b);
    return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
  }
  function cat(a,b,c,d,t) {
    const t2=t*t, t3=t2*t;
    return .5 * (2*b + (c-a)*t + (2*a-5*b+4*c-d)*t2 + (d-a+3*(b-c))*t3);
  }
  function outlineAt(build,z) {
    const s=build.outline;
    let i=1;
    while (i < s.length-1 && z>s[i][0]) i++;
    const t=clamp((z-s[i-1][0])/(s[i][0]-s[i-1][0]),0,1);
    return [mix(s[i-1][1],s[i][1],t),mix(s[i-1][2],s[i][2],t),mix(s[i-1][3],s[i][3],t)];
  }

  // Accumulating colour and two-bone weights here makes every piece of anatomy
  // part of one draw. The master geometry is reused by all animals of a species.
  class Sculpt {
    constructor(T) {
      this.T=T;
      this.positions=[]; this.colors=[]; this.uvs=[]; this.joints=[]; this.weights=[];
      this.indices=[]; this.seams=[]; this.bones=[]; this.hideWeights=[]; this.hide=0; this.haunches=[];
    }
    bone(name,parent,x,y,z) {
      this.bones.push({name,parent,x,y,z});
      return this.bones.length-1;
    }
    vertex(x,y,z,color,bone,u,v) {
      const i=this.positions.length/3;
      this.positions.push(x,y,z); this.colors.push(...pigment(color)); this.uvs.push(u,v); this.hideWeights.push(this.hide);
      if (Array.isArray(bone)) {
        this.joints.push(bone[0],bone[1],0,0);
        this.weights.push(1-bone[2],bone[2],0,0);
      } else {
        this.joints.push(bone,0,0,0); this.weights.push(1,0,0,0);
      }
      return i;
    }
    // Rows contain a centre, two cross-section radii and the binding joint.
    tube(rows, paint, sides=14, divisions=3, exponent=1, axial=false) {
      if(this.distant){
        sides=Math.max(5,Math.round(sides*.61));
        divisions=Math.max(1,Math.floor(divisions*.58));
      }
      const rings=(rows.length-1)*divisions, start=this.positions.length/3;
      const centers=[];
      for (let k=0;k<=rings;k++) {
        const j=Math.min(rows.length-2,Math.floor(k/divisions)), f=k/divisions-j;
        const a=rows[Math.max(0,j-1)], b=rows[j], c=rows[j+1], d=rows[Math.min(j+2,rows.length-1)];
        const p=[];
        for (let q=0;q<5;q++) p.push(cat(a[q],b[q],c[q],d[q],f));
        p[3]=Math.max(.0005,p[3]); p[4]=Math.max(.0005,p[4]);
        p[5]=b[5]===c[5] ? b[5] : [b[5],c[5],smooth(0,1,f)];
        centers.push(p);
      }
      let distance=0;
      for (let k=0;k<=rings;k++) {
        const p=centers[k], prev=centers[Math.max(0,k-1)], next=centers[Math.min(rings,k+1)];
        distance+=Math.hypot(p[0]-prev[0],p[1]-prev[1],p[2]-prev[2]);
        let tx=next[0]-prev[0],ty=next[1]-prev[1],tz=next[2]-prev[2];
        if (axial) {tx=0;ty=0;tz=1;}
        const tl=Math.hypot(tx,ty,tz)||1; tx/=tl;ty/=tl;tz/=tl;
        let ux=1-tx*tx,uy=-tx*ty,uz=-tx*tz;
        if (Math.abs(tx)>.98) {ux=-ty*tx;uy=1-ty*ty;uz=-ty*tz;}
        const ul=Math.hypot(ux,uy,uz)||1; ux/=ul;uy/=ul;uz/=ul;
        const vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux;
        for (let side=0;side<=sides;side++) {
          const angle=tau * side/sides, cs=Math.cos(angle), sn=Math.sin(angle);
          const across=Math.sign(cs)*Math.abs(cs)**exponent*p[3];
          const around=Math.sign(sn)*Math.abs(sn)**exponent*p[4];
          const x=p[0]+ux*across+vx*around, y=p[1]+uy*across+vy*around, z=p[2]+uz*across+vz*around;
          const col=typeof paint==="function" ? paint(k/rings,cs,sn,x,y,z) : paint;
          this.vertex(x,y,z,col,p[5],distance*2.5,side/sides*Math.max(1,Math.round(Math.PI*(p[3]+p[4])*2.5)));
        }
        this.seams.push([start+k*(sides+1),start+k*(sides+1)+sides]);
        // Close the muzzle and the open ends of limbs.
        if (k===rings) {
          const rim=start+k*(sides+1);
          const center=this.vertex(...p.slice(0,3),this.colors.slice(rim*3,rim*3+3),p[5],0,0);
          const first=centers[0];
          const base=this.vertex(...first.slice(0,3),this.colors.slice(start*3,start*3+3),first[5],0,0);
          for(let i=0;i<sides;i++)this.indices.push(center,rim+i,rim+i+1,base,start+i+1,start+i);
          break;
        }
        for (let j=0;j<sides;j++) {
          const a=start+k*(sides+1)+j,b=a+sides+1;
          this.indices.push(a,a+1,b, a+1,b+1,b);
        }
      }
    }
    oval(x,y,z,rx,ry,rz,bone,paint,tilt=0,sides=12,rings=8) {
      if(this.distant){sides=Math.max(6,Math.round(sides*.57));rings=Math.max(4,Math.round(rings*.6));}
      const start=this.positions.length/3, ca=Math.cos(tilt),sa=Math.sin(tilt);
      for (let j=0;j<=rings;j++) {
        const lat=(j/rings-.5)*Math.PI, h=Math.sin(lat),r=Math.max(.0001,Math.cos(lat));
        for (let k=0;k<=sides;k++) {
          const angle=tau*k/sides,c=Math.cos(angle),s=Math.sin(angle);
          const ly=h*ry,lz=s*r*rz,px=x+c*r*rx,py=y+ly*ca-lz*sa,pz=z+ly*sa+lz*ca;
          const col=typeof paint==="function" ? paint(j/rings,c,h,px,py,pz) : paint;
          this.vertex(px,py,pz,col,bone,k/sides*Math.max(1,Math.round((rx+rz)*5)),j/rings*Math.max(1,Math.round(ry*5)));
        }
        this.seams.push([start+j*(sides+1),start+j*(sides+1)+sides]);
        if (j===rings) break;
        for (let k=0;k<sides;k++) {
          const a=start+j*(sides+1)+k,b=a+sides+1;
          this.indices.push(a,b,a+1, a+1,b,b+1);
        }
      }
    }
    finish() {
      const T=this.T,g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(this.positions,3));
      g.setAttribute("color",new T.Float32BufferAttribute(this.colors,3));
      g.setAttribute("uv",new T.Float32BufferAttribute(this.uvs,2));
      g.setAttribute("hideWeight",new T.Float32BufferAttribute(this.hideWeights,1));
      g.setAttribute("skinIndex",new T.Uint16BufferAttribute(this.joints,4));
      g.setAttribute("skinWeight",new T.Float32BufferAttribute(this.weights,4));
      g.setIndex(this.indices); g.computeVertexNormals();
      const n=g.attributes.normal;
      for (const [a,b] of this.seams) {
        const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b);
        const inv=1/(Math.hypot(x,y,z)||1);
        n.setXYZ(a,x*inv,y*inv,z*inv); n.setXYZ(b,x*inv,y*inv,z*inv);
      }
      // Blend the shoulder into the larger ribcage where the two surfaces meet.
      for (const section of this.haunches) {
        for (let i=section.start;i<section.end;i++) {
          const x=this.positions[i*3], y=this.positions[i*3+1],z=this.positions[i*3+2];
          if (y<section.h*.76) continue;
          const [cy,w,h]=outlineAt(section.d,z),off=y-cy;
          const r=Math.hypot(x/w,off/h),f=smooth(.76,1.02,y/section.h)*(1-smooth(.99,1.28,r));
          const nx=x/(w*w),ny=off/(h*h),norm=Math.hypot(nx,ny)||1;
          const a=mix(n.getX(i),nx/norm,f),b=mix(n.getY(i),ny/norm,f),c=n.getZ(i)*(1-f);
          const length=Math.hypot(a,b,c)||1;n.setXYZ(i,a/length,b/length,c/length);
        }
      }
      g.computeBoundingBox(); g.computeBoundingSphere();
      island.addEyelids(this,g);
      return g;
    }
  }

  function skinPaint(d,style) {
    const [belly,side,back,ink,light]=d.pigments.map(pigment);
    return (t,cs,v,x,y,z) => {
      const broken=Math.sin(z*2.9+y*1.5)*.12+Math.sin(z*6.2-x*1.3)*.055;
      let c=tint(belly,side,smooth(-.83,-.035,v+broken));
      c=tint(c,back,.88*smooth(-.08,.71,v+broken));
      const whorl=(z/d.width)*d.bands*.45 + Math.cos(v*4.3+t*8)*.94;
      const wave=style==="brachio" ? Math.sin(whorl*.72)+.66*Math.sin(v*7+t*10) :
        Math.sin(whorl+.42*Math.sin(whorl*2.1));
      const mark=smooth(.13,.73,wave), shoulder=smooth(-.43,.27,v+broken);
      c=tint(c,ink,mark*shoulder*(style==="raptor"?.86:.75));
      c=tint(c,light,smooth(-.15,.19,wave)*(1-mark)*shoulder*.30);
      const speckle=.03+.03*Math.sin(x*29+y*17)*Math.cos(z*21-y*15);
      return tint(c,light,speckle);
    };
  }
  function rowsWithBone(rows,bone) { return rows.map(p=>[...p,bone]); }
  function horn(s,bone,coords,tone=0xd5c19a,tip=0x746858,sides=10) {
    s.tube(rowsWithBone(coords,bone),t=>tint(tone,tip,smooth(.45,1,t)*.9),sides,2);
  }
  function makeTrunk(s,key,d,rig) {
    const root=s.bone("ground",-1,0,0,0);
    const body=s.bone("ribcage",root,0,d.hip[1],d.hip[0]);
    const tail=[];
    d.tail.forEach((z,i)=>tail.push(s.bone("tail"+i,i?tail[i-1]:body,0,outlineAt(d,z)[0],z)));
    const neck=s.bone("neck",body,0,outlineAt(d,d.neck)[0],d.neck);
    const high=key==="brachio" ? s.bone("upper neck",neck,0,8.1,3.9) : neck;
    const [z,y,l,,h]=d.skull;
    const skull=s.bone("skull",high,0,y,z);
    const jaw=s.bone("jaw",skull,0,y-.22*h,z+.13*l);
    Object.assign(rig,{root,body,tail,neck,high,skull,jaw});
    function spine(z) {
      if (z<=d.tail[2]) return tail[2];
      if (z<=d.tail[1]) return tail[1];
      if (z<=d.tail[0]) return tail[0];
      if (z<d.neck) return body;
      if (key==="brachio" && z>=3.96) return high;
      return neck;
    }
    rig.spine=spine;
    s.hide=1;
    s.tube(d.outline.map(([z,y,w,h])=>[0,y,z,w,h,spine(z)]),skinPaint(d,key),24,5);
    s.hide=0;
  }

  // Cross-sections sculpt a separate maxilla and hinged jaw. The notch in the
  // spinosaur snout, broad rex muzzle and tall carnotaur cheek are independent.
  const snouts = {
    rex:[[0,-.09,.64,.56],[.12,.0,.94,.82],[.25,.065,1,.97],[.33,.09,.955,.96],
      [.41,.056,.88,.81],[.53,-.002,.77,.65],[.65,-.071,.69,.64],[.79,-.125,.68,.66],
      [.895,-.163,.67,.665],[.958,-.192,.61,.57],[.992,-.192,.43,.42],[1.01,-.189,.02,.04]],
    carno:[[0,.10,.78,.71],[.16,.22,.97,.96],[.32,.20,1,.98],[.52,.14,.89,.87],[.72,.01,.84,.75],[.89,-.05,.78,.62],[.98,-.12,.57,.43],[1.014,-.15,.04,.04]],
    raptor:[[0,.0,.62,.59],[.13,.10,.92,.77],[.28,.14,1,.85],[.44,.10,.82,.65],[.60,.01,.59,.46],[.78,-.005,.49,.37],[.94,.01,.39,.28],[1.0,.11,.09,.12],[1.015,.13,.015,.03]],
    spino:[[0,.0,.67,.77],[.17,.17,.98,.92],[.31,.12,.91,.80],[.45,-.02,.64,.53],[.58,-.075,.51,.43],[.73,-.10,.44,.35],[.84,-.12,.52,.40],[.94,-.11,.64,.50],[.997,-.115,.27,.32],[1.006,-.11,.03,.035]]
  };
  function carnivoreHead(s,key,d,rig) {
    const [z,y,l,w,h]=d.skull,{skull,jaw}=rig, pal=d.pigments;
    const profile=snouts[key];
    const headColor=(t,c,v,x,cy,cz)=>{
      const u=(cz-z)/l;
      let col=tint(pal[0],pal[1],smooth(-.76,-.10,v));
      col=tint(col,pal[2],smooth(.10,.83,v)*.80);
      const cheek=smooth(.48,.86,Math.sin(u*26+v*3.0))*smooth(-.46,.21,v)*smooth(.92,.59,u);
      col=tint(col,pal[3],cheek*.59);
      const eyeBand=Math.exp(-((v-.35-.19*Math.sin(u*9))**2)*13)*smooth(.71,.35,u);
      const jawLine=Math.exp(-((v+.38-.13*Math.cos(u*14))**2)*19);
      col=tint(col,pal[3],eyeBand*(key==="raptor"?.78:.61));
      return tint(col,pal[4],jawLine*.50);
    };
    s.hide=.77;
    const rex=key==="rex",first=s.positions.length;
    s.tube(profile.map(([u,b,a,r])=>[0,y+h*b,z+l*u,w*a,h*r,skull]),headColor,rex?44:26,rex?6:4,rex?.74:key==="carno"?.63:.90,true);
    if (rex) {
      for (let i=first;i<s.positions.length;i+=3) {
        const u=(s.positions[i+2]-z)/l,v=(s.positions[i+1]-y)/h;
        const brow=Math.exp(-(((u-.287)/.145)**2+((v-(.49+.060*Math.cos(u*14)))/.185)**2));
        const socket=Math.exp(-(((u-.30)/.095)**2+((v-.32)/.145)**2));
        const cheek=Math.exp(-(((u-.26)/.14)**2+((v+.26)/.22)**2));
        const hollow=Math.exp(-(((u-.53)/.17)**2+((v-.05)/.35)**2));
        const nasal=Math.exp(-(((u-.77)/.24)**2+((v-.49)/.17)**2));
        s.positions[i]*=1+.19*brow-.139*socket+.11*cheek-.14*hollow+.058*nasal;
        s.positions[i+1]+=h*(.094*brow+.043*nasal);
      }
    }
    const lower=rex ? [
      [-.028,-.46,.45,.23],[.065,-.55,.72,.48],[.18,-.68,.84,.54],[.34,-.77,.85,.49],
      [.49,-.81,.75,.36],[.64,-.864,.69,.27],[.79,-.918,.62,.25],[.90,-.905,.58,.25],
      [.971,-.82,.44,.16],[.985,-.80,.045,.026]
    ].map(([u,cy,width,depth])=>[0,y+h*cy,z+l*u,w*width,h*depth,jaw]) : profile.map(([u,b,a,r])=>{
      const deep=key==="carno"?.26:.157;
      const chin=(.59+.49*Math.sin(Math.PI*u))*deep;
      const rise=(key==="raptor"?.17:.04)*smooth(.80,1,u);
      return [0,y+h*(b-r-chin+.10+rise),z+l*(u*.981+.006),w*a*.89,h*chin*(u>1?.15:1),jaw];
    });
    s.tube(lower,(t,c,v)=>tint(pal[0],pal[1],smooth(-.70,.72,v)*.75),26,4,.78,true);
    s.hide=0;
    if (rex) {
      s.tube(rowsWithBone([
        [0,y-h*.59,z+l*.10,w*.61,h*.22],[0,y-h*.68,z+l*.33,w*.69,h*.26],
        [0,y-h*.69,z+l*.56,w*.57,h*.20],[0,y-h*.65,z+l*.78,w*.46,h*.15],
        [0,y-h*.59,z+l*.94,w*.34,h*.11],[0,y-h*.57,z+l*.968,w*.04,h*.025]
      ],skull),0x493931,16,2,.77,true);
      s.tube(rowsWithBone([[0,y-h*.60,z+l*.22,w*.31,h*.12],[0,y-h*.61,z+l*.44,w*.47,h*.13],
        [0,y-h*.65,z+l*.75,w*.36,h*.085],[0,y-h*.65,z+l*.88,w*.08,h*.026]],jaw),0x826159,14,2,.9,true);
    } else {
      s.tube(profile.slice(1,-1).map(([u,b,a,r])=>[0,y+h*(b-r+.085),z+l*u,w*a*.78,h*.064,skull]),0x58463e,14,2,1,true);
    }
    const teeth=rex?12:key==="raptor"?7:key==="spino"?17:12;
    for (const side of [-1,1]) {
      // Baseline directly follows the lower profile of the maxilla at that tooth.
      for (let i=0;i<teeth;i++) {
        const u=.42+i*(key==="raptor"?.445:.525)/(teeth-1);
        let j=1; while (profile[j][0]<u && j<profile.length-1)j++;
        const a=profile[j-1],b=profile[j],f=(u-a[0])/(b[0]-a[0]);
        const width=mix(a[2],b[2],f)*w,ry=mix(a[3],b[3],f)*h;
        const by=y+mix(a[1],b[1],f)*h-ry*(rex?.74:.67),px=side*width*(rex?.57:.66),pz=z+u*l;
        const r=h*(rex?.061:.043)*(1+.14*Math.sin(i*2.43));
        horn(s,skull,[[px,by,pz,r,r*1.26],[px,by-h*.15,pz-r*.22,r*.67,r*.83],[px-side*r*.19,by-h*(i%3===1?.34:.265),pz-r*.57,.001,.001]],0xd0c6a8,0xede1bf,7);
      }
      const eyeU=key==="spino"?.265:.30, ex=w*(key==="carno"?1.003:rex?.989:.985),ey=y+h*(rex?.293:.34),ez=z+eyeU*l;
      if(rex){
        // Raised lacrimal, low ridge over the nose and a flexible lip margin.
        const at=rows=>rowsWithBone(rows.map(([u,v,a,b,c])=>[side*w*a,y+h*v,z+l*u,w*b,h*c]),skull);
        s.hide=.88;
        s.tube(at([[.106,.43,.72,.04,.05],[.19,.58,.862,.103,.092],[.24,.67,.89,.109,.128],
          [.305,.66,.877,.11,.126],[.38,.5,.862,.087,.088],[.44,.38,.73,.035,.042]]),
          (t,c,v)=>tint(pal[2],0xc17e41,smooth(.1,.8,v)*.61),15,4);
        s.tube(at([[.35,.6,.56,.05,.055],[.48,.51,.46,.135,.07],[.64,.43,.425,.108,.087],
          [.81,.392,.34,.103,.065],[.91,.34,.31,.071,.05],[.99,.072,.32,.024,.02]]),
          (t,c,v)=>tint(pal[2],pal[4],.27*smooth(-.21,.91,v)),14,4);
        s.tube(at([[.24,-.56,.68,.03,.03],[.37,-.635,.69,.11,.103],[.52,-.544,.532,.114,.09],
          [.64,-.609,.49,.101,.094],[.79,-.667,.469,.096,.092],[.908,-.704,.414,.107,.083],
          [.967,-.662,.31,.088,.077],[.986,-.575,.045,.045,.067]]),
          (t,c,v)=>tint(pal[1],pal[3],.78*smooth(.35,-.78,v)),12,3);
        s.hide=0;
      }
      const eyeScale=rex?.72:key==="carno"?.78:key==="raptor"?1.21:1;
      eye(s,skull,side,ex,ey,ez,w*.103*eyeScale,h*.131*eyeScale,l*.063*eyeScale,pal);
      if (!rex && key!=="raptor") {
        s.hide=.54;
        s.tube(rowsWithBone([
          [side*w*.74,ey+h*.08,ez-l*.178,h*.07,h*.10],
          [side*w*.945,ey+h*.19,ez-l*.071,h*.090,h*.115],
          [side*w*1.00,ey+h*.135,ez+l*.035,h*.073,h*.099],
          [side*w*.92,ey+h*.049,ez+l*.134,h*.049,h*.073],
          [side*w*.81,ey-h*.014,ez+l*.22,h*.023,h*.044]
        ],skull),tint(pal[2],pal[4],.17),11,3,.67);
        s.hide=0;
      }
      const nostrilU=key==="spino"?.55:rex?.885:.83;
      let j=1; while (profile[j][0]<nostrilU)j++;
      const a=profile[j-1],b=profile[j],q=(nostrilU-a[0])/(b[0]-a[0]);
      const nx=w*mix(a[2],b[2],q)*.981, ny=y+h*mix(a[1]+.25*a[3],b[1]+.25*b[3],q);
      s.oval(side*nx,ny,z+l*nostrilU,w*.047,h*.059,l*.038,skull,0x443e32,-.13,10,5);
      if (rex) {
        for (let k=0;k<10;k++) {
          const u=.48+.048*k,row=Math.max(1,profile.findIndex(p=>p[0]>=u));
          const a=profile[row-1],b=profile[row],q=(u-a[0])/(b[0]-a[0]);
          const v=-.35+.12*Math.sin(k*2.32);
          const width=w*mix(a[2],b[2],q)*(1-Math.abs(v)**(2/.74))**.37;
          const sy=y+h*(mix(a[1],b[1],q)+mix(a[3],b[3],q)*v);
          s.oval(side*(width-.003),sy,z+l*u,w*.014,h*.013,l*.007,skull,tint(pal[1],pal[3],.74),-.2,8,4);
        }
      }
      if (key==="carno") {
        horn(s,skull,[
          [side*w*.75,y+h*.80,ez+.015,w*.38,w*.52],
          [side*w*1.03,y+h*1.13,ez,w*.34,w*.45],
          [side*w*1.40,y+h*1.38,ez-.035,w*.18,w*.26],
          [side*w*1.61,y+h*1.52,ez-.07,.008,.009]
        ],0xd5b781,0x795d44,12);
      }
    }
    if (key==="spino") {
      s.tube(rowsWithBone([
        [0,y+.13,z+l*.16,.055,.09],[0,y+.28,z+l*.27,.06,.12],
        [0,y+.24,z+l*.36,.038,.076],[0,y+.10,z+l*.44,.022,.05]
      ],skull),0x976845,12,2);
    }
    if (rex) {
      for (const side of [-1,1]) {
        // Skin gathers behind the hinge where the thick throat meets the jaw.
        for (let i=0;i<3;i++) {
          const rows=[];
          for (let j=0;j<6;j++) {
            const f=j/5,theta=.12+1.03*f,pz=z-.38+.12*i+.19*f;
            const [cy,width,depth]=outlineAt(d,pz),rib=.009+.015*Math.sin(f*Math.PI);
            rows.push([side*(width*Math.cos(theta)-rib*.8),cy-depth*Math.sin(theta),pz,rib,rib*1.33]);
          }
          s.hide=.84;
          s.tube(rowsWithBone(rows,rig.neck),tint(pal[1],pal[2],.36+i*.07),9,2);
          s.hide=0;
        }
      }
    }
  }
  const eye=island.sculptEye;

  function herbivoreHead(s,key,d,rig) {
    const [z,y,l,w,h]=d.skull,{skull,jaw}=rig,pal=d.pigments;
    const anky=key==="anky",brachio=key==="brachio",trike=key==="trike";
    const profile=brachio ?
      [[0,.08,.67,.77],[.19,.24,.98,.98],[.34,.28,.96,1.11],[.49,.07,.79,.83],[.68,-.21,.67,.57],[.86,-.32,.70,.49],[.97,-.39,.60,.42],[1.02,-.39,.19,.20]] :
      [[0,.12,.68,.78],[.16,.17,.95,.99],[.37,.085,1,.95],[.57,-.07,anky?.83:.75,.79],[.78,-.23,anky?.62:.49,.54],[.92,-.29,anky?.49:.32,.47],[1.0,-.34,.10,.24]];
    const color=(t,c,v)=>tint(tint(pal[0],pal[1],smooth(-.72,.01,v)),pal[2],smooth(-.1,.8,v)*.72);
    s.hide=.9;
    s.tube(profile.map(([u,b,a,r])=>[0,y+h*b,z+l*u,w*a,h*r,skull]),color,20,4,anky?.82:1);
    s.tube(rowsWithBone([[0,y-h*.32,z+l*.31,w*.76,h*.51],[0,y-h*.64,z+l*.50,w*.65,h*.35],
      [0,y-h*.78,z+l*.75,w*(anky?.48:.40),h*.24],[0,y-h*.72,z+l*.91,w*.30,h*.20],
      [0,y-h*.68,z+l*.99,w*.08,h*.11]],jaw),tint(pal[0],pal[1],.28),16,3);
    s.hide=0;
    const beak=brachio?tint(pal[1],pal[3],.25):0x746c53;
    s.tube(rowsWithBone([
      [0,y-h*.29,z+l*.77,w*(anky?.56:.40),h*.39],[0,y-h*.33,z+l*.89,w*(anky?.50:.35),h*.44],
      [0,y-h*.45,z+l*.99,w*.21,h*.32],[0,y-h*(trike?.97:.68),z+l*1.014,w*.035,h*.07]
    ],skull),beak,18,3);
    for (const side of [-1,1]) {
      const u=trike?.48:.36, ex=w*(trike?.90:.977);
      eye(s,skull,side,ex,y+.30*h,z+l*u,w*.085,h*.123,l*.052,pal);
      s.oval(side*ex,y+h*.46,z+l*(u-.012),w*.069,h*.10,l*.081,skull,tint(pal[1],pal[0],.20),-.14);
      s.oval(side*w*(brachio?.67:anky?.60:.47),y-h*.14,z+l*.76,w*.036,h*.077,l*.037,skull,0x514c3c);
    }
    if (trike) {
      // The sloping parietal shield carries an irregular rim of epoccipitals.
      const cxY=y+.56,cxZ=z+.145,tilt=-.44;
      const ca=Math.cos(tilt),sa=Math.sin(tilt);
      s.hide=.39;
      const start=s.positions.length;
      s.oval(0,cxY,cxZ,1.05,1.025,.155,skull,(t,c,v,x,cy,cz)=>{
        const dy=(cy-cxY)*ca+(cz-cxZ)*sa;
        const radius=Math.hypot(x/1.05,dy/1.025);
        const angle=Math.atan2(Math.abs(x),dy+.34);
        const ray=.5+.5*Math.sin(angle*25+2*Math.sin(radius*6));
        const spot=Math.hypot((Math.abs(x)-.49)/.248,(dy-.43)/.32);
        let col=tint(0x334549,0x99533d,(.6+.4*ray)*smooth(.2,.89,radius));
        col=tint(col,0xe8ae64,smooth(1.14,.82,spot));
        col=tint(col,0x9a3f2d,smooth(.82,.6,spot));
        col=tint(col,0x3e3032,smooth(.57,.24,spot));
        return tint(col,0xc29760,smooth(.888,1,radius));
      },tilt,60,36);
      for(let i=start;i<s.positions.length;i+=3){
        const x=s.positions[i],height=s.positions[i+1]-cxY;
        // The edge curves around the cheek, dipping slightly at the midline.
        s.positions[i+2]+=.15*x*x;
        s.positions[i+1]-=.115*Math.exp(-((x/.22)**2))*smooth(.48,.94,height);
      }
      s.hide=.18;
      for (let k=-6;k<=6;k++) {
        const a=k*.237,xx=Math.sin(a),yy=Math.cos(a);
        const lift=.15*xx*xx,notch=.115*Math.exp(-((xx/.22)**2));
        const base=[xx*.966,cxY+.94*yy*ca-notch,cxZ+.94*yy*sa+lift];
        horn(s,skull,[[...base,.09,.097],[xx*1.043,cxY+1.02*yy*ca-notch,cxZ+1.02*yy*sa+lift,.077,.076],
          [xx*1.125,cxY+1.114*yy*ca-notch,cxZ+1.114*yy*sa+lift-.025,.012,.012]],0xc8af7d,0xd8c99b,8);
      }
      for (const side of [-1,1]) {
        s.oval(side*.367,y+.365,z+.61,.222,.242,.285,skull,tint(pal[1],pal[2],.69),-.29,20,14);
        const hornRows=[[side*.345,y+.32,z+.56,.195,.196],[side*.405,y+.51,z+.745,.165,.165],
          [side*.462,y+.655,z+1.045,.121,.12],[side*.503,y+.727,z+1.372,.076,.075],
          [side*.515,y+.82,z+1.69,.037,.036],[side*.498,y+.921,z+1.89,.003,.003]];
        s.tube(rowsWithBone(hornRows,skull),(t,c,v)=>{
          const growth=.065*Math.sin(t*121+c*.94)*(1-t);
          const base=tint(0x73523e,0xedce96,smooth(.01,.32,t)+growth);
          return tint(base,0x443939,smooth(.57,.98,t));
        },20,12);
      }
      horn(s,skull,[[0,y+.028,z+1.13,.13,.15],[0,y+.14,z+1.21,.105,.115],
        [0,y+.30,z+1.29,.055,.06],[0,y+.41,z+1.32,.006,.007]],0xd4b783,0x5b4938);
      s.hide=0;
    }
    if (anky) {
      for (const side of [-1,1]) for (const [ay,az,dx,dy] of [[.18,.15,.33,.19],[-.12,.42,.27,-.12]]) {
        horn(s,skull,[[side*.31,y+ay,z+az,.15,.17],[side*.44,y+ay+dy*.30,z+az-.07,.11,.12],
          [side*(.36+dx),y+ay+dy,z+az-.21,.009,.009]],0xb4a27e,0x736c56);
      }
      for (let i=0;i<5;i++) s.oval((i%2-.5)*.12,y+.25-i*.025,z+.26+i*.097,.12,.067,.105,skull,0x939276);
    }
  }

  // Continue each loaded ankle all the way down to a rounded heel and flat
  // sole. A single tube keeps the skin and normals continuous across the pad.
  island.footSections=function footSections(x,y,z,thick,ball,pillar,front) {
    const width=thick*(pillar?.69:.67);
    const length=width*(front?1.03:pillar?1.14:1.23);
    return [[x,y*1.09,z,width*.88,length*.84,ball],
      [x,y*.60,z,width*.98,length*.99,ball],
      [x,y*.29,z,width,length,ball],
      [x,y*.064,z,width*.91,length*.91,ball],
      [x,0,z,width*.72,length*.74,ball]];
  };
  island.footNails=function footNails(s,x,y,z,thick,ball,pillar,front,side,count) {
    const width=thick*(pillar?.69:.67),length=width*(front?1.03:pillar?1.14:1.23);
    const nailWidth=width*(count===1?.205:count===4?.218:.273);
    for(let n=0;n<count;n++){
      const offset=count===1?-side*.61:(n-(count-1)/2)*(count===4?.43:.54);
      const center=x+offset*width,tip=z+length*(1.27-.45*offset*offset);
      const root=tip-length*.58,flare=offset*width*.19;
      const paint=(t,u,v)=>tint(0x493f37,0xaf9470,clamp(.43+.23*v+.18*t+.035*Math.sin(u*18+t*3),0,1));
      s.tube(rowsWithBone([
        [center-flare,y*.49,root,nailWidth*.76,y*.39],
        [center,y*.394,mix(root,tip,.43),nailWidth,y*.354],
        [center+flare*.55,y*.265,mix(root,tip,.83),nailWidth*.83,y*.242],
        [center+flare,y*.17,tip,nailWidth*.47,y*.128],
        [center+flare,y*.154,tip+length*.04,nailWidth*.03,y*.018]
      ],ball),paint,10,2,.84,true);
    }
  };
  function makeLeg(s,key,d,rig,side,front) {
    const predator=island.species[key].predator, pillar=key==="brachio", agile=key==="raptor";
    const base=front?d.fore:d.hip, z=base[0],h=base[1],x=base[2]*side;
    const kneeZ=z+h*(predator?.235:pillar?(front?-.034:.063):front?-.082:.124), kneeY=h*(predator?.56:pillar?.51:.55);
    const hockZ=z+h*(predator?-.095:pillar?(front?.017:-.027):front?.02:-.065), hockY=h*(predator?.31:.24);
    const ballZ=z+h*(predator?.057:pillar?(front?.025:-.010):front?.045:-.025), ballY=h*(predator?.051:.078);
    const kneeX=x*(pillar?1.062:1.14), hockX=x*1.065,ballX=x*1.085;
    const thick=predator ? d.width*(agile?.53:.60) : d.width*(pillar?.455:front?.39:.43);
    const hip=s.bone("limb",rig.root,x,h,z);
    const knee=s.bone("knee",hip,kneeX,kneeY,kneeZ),hock=s.bone("ankle",knee,hockX,hockY,hockZ);
    const ball=s.bone("foot",hock,ballX,ballY,ballZ);
    const c=d.pigments;
    const legPaint=(t,u,v,px,py,pz)=>{
      const band=(.5+.5*Math.sin(py/(h+.001)*48 + pz*.7))*smooth(.53,.88,t);
      return tint(tint(c[1],c[2],.30+.26*u*side),c[3],.15*band+.20*smooth(.78,1,t));
    };
    const start=s.positions.length/3;
    s.hide=1;
    s.tube([
      [x*.53,h*1.17,z-h*.060,thick*.16,thick*.23,hip],
      [x*.79,h*1.11,z-h*.039,thick*.68,thick*.87,hip],
      [x,h*.97,z,thick*.98,thick*(predator?1.28:1.03),hip],
      [mix(x,kneeX,.50),mix(h,kneeY,.48),mix(z,kneeZ,.46),thick*.86,thick*(predator?1.12:.89),hip],
      [kneeX,kneeY,kneeZ,thick*.63,thick*.70,knee],
      [mix(kneeX,hockX,.46),mix(kneeY,hockY,.42),mix(kneeZ,hockZ,.40),thick*.62,thick*.71,knee],
      [hockX,hockY,hockZ,thick*(predator?.33:.49),thick*(predator?.37:.58),hock],
      [mix(hockX,ballX,.58),mix(hockY,ballY,.53),mix(hockZ,ballZ,.50),thick*(predator?.30:.53),thick*(predator?.35:.56),hock],
      ...(predator ? [[ballX,ballY,ballZ,thick*.37,thick*.42,ball]] :
        island.footSections(ballX,ballY,ballZ,thick,ball,pillar,front))
    ],legPaint,16,3);
    s.haunches.push({start,end:s.positions.length/3,h,d});
    s.hide=0;
    if (predator) {
      const pad=Math.min(ballY*.945,thick*.35);
      s.oval(ballX,ballY,ballZ,thick*.42,pad,thick*.455,ball,tint(c[1],c[3],.48),0,16,10);
      const toeLength=h*(agile?.29:.225),breadth=h*(agile?.033:.039);
      for (const toe of [-1,0,1]) {
        const raised=agile && toe===-side;
        const ex=ballX+toe*h*(raised?.10:.105),ez=ballZ+toeLength*(toe===0?1.0:raised?.55:.79);
        const ey=raised ? h*.119 : breadth*.60;
        s.tube(rowsWithBone([
          [ballX+toe*breadth*.60,ballY,ballZ-breadth*.35,breadth*1.28,breadth*1.12],
          [mix(ballX,ex,.43),raised?ballY*1.05:breadth*.90,mix(ballZ,ez,.37),breadth,breadth*.85],
          [mix(ballX,ex,.74),ey+breadth*.12,mix(ballZ,ez,.70),breadth*.74,breadth*.65],
          [ex,ey,ez,breadth*.60,breadth*.50]
        ],ball),tint(c[1],c[3],.55),9,2);
        if (raised) {
          horn(s,ball,[[ex,ey,ez,breadth*.86,breadth],[ex,ey+h*.045,ez+h*.026,breadth*.64,breadth*.80],
            [ex,ey+h*.012,ez+h*.059,breadth*.38,breadth*.49],[ex,ey-h*.040,ez+h*.068,.001,.001]],0x5a4d39,0xbba885,9);
        } else {
          horn(s,ball,[[ex,ey,ez,breadth*.65,breadth*.56],[ex,ey+breadth*.18,ez+breadth,breadth*.43,breadth*.44],
            [ex+toe*breadth*.24,breadth*.19,ez+breadth*2.0,.001,.001]],0x796c50,0x524a3a,8);
        }
      }
      horn(s,hock,[[hockX,h*.17,mix(hockZ,ballZ,.54),breadth*.72,breadth*.71],
        [hockX,h*.141,mix(hockZ,ballZ,.54)-h*.043,breadth*.42,breadth*.49],
        [hockX,h*.123,mix(hockZ,ballZ,.54)-h*.060,.001,.001]],c[2],0x5a4c38,8);
    } else {
      const count=pillar&&front?1:key==="trike"&&!front?4:3;
      island.footNails(s,ballX,ballY,ballZ,thick,ball,pillar,front,side,count);
    }
    return {hip,knee,hock,ball,h,z,x,ballX,ballY,ballZ,front,side};
  }

  const plume=island.featherBuilder(tint);
  function makeArms(s,key,d,rig) {
    const [z,y,x]=d.fore, agile=key==="raptor",swimmer=key==="spino",tiny=key==="carno";
    const span=agile?.337:swimmer?1.56:tiny?.34:1.012, c=d.pigments;
    for (const side of [-1,1]) {
      const sx=x*side, arm=s.bone("forelimb",rig.body,sx,y,z);
      rig.arms.push(arm);
      const elbow=[side*(x+span*.10),y-span*.405,z-span*(agile?.205:.24)];
      const wrist=[side*(x+span*.20),y-span*.69,z+span*(agile?.09:.17)];
      s.hide=.85;
      s.tube(rowsWithBone([
        [sx*.93,y+span*.12,z,span*.17,span*.18],[sx,y,z,span*.19,span*.23],
        [...elbow,span*.105,span*.13],[mix(elbow[0],wrist[0],.4),mix(elbow[1],wrist[1],.4),mix(elbow[2],wrist[2],.4),span*.11,span*.12],
        [...wrist,span*.076,span*.086]
      ],arm),tint(c[1],c[2],.29),13,3);
      s.hide=0;
      s.oval(...wrist,span*.081,span*.091,span*.089,arm,c[1],0,12,8);
      const count=tiny?4:key==="rex"?2:3;
      for (let i=0;i<count;i++) {
        const shift=(i-(count-1)*.5);
        const px=wrist[0]+shift*span*.049,py=wrist[1]-(.055+shift*.071)*span,pz=wrist[2]+shift*.088*span;
        horn(s,arm,[[wrist[0],wrist[1],wrist[2],span*.062,span*.055],
          [px,py,pz+span*.065,span*.044,span*.037],
          [px+side*span*.018,py-span*.097,pz+span*(agile?.32:.237),span*.025,span*.030],
          [px-side*span*.015,py-span*(agile?.26:.23),pz+span*(agile?.32:.197),.002,.002]],
        tint(c[1],c[3],.35),0x514b3c,8);
      }
      if (agile) {
        for (let i=0;i<10;i++) {
          const f=i/9,base=[mix(elbow[0],wrist[0],f)+side*.015,mix(elbow[1],wrist[1],f),mix(elbow[2],wrist[2],f)];
          const tip=[base[0]+side*(.024+.068*f),base[1]-.031-.14*f,base[2]-.135-.20*f-.013*Math.cos(i*2)];
          plume(s,arm,base,tip,.041*(1-.19*f),[.32,1],[0x965333,0x103243,0xf0ca91]);
          if (i<8) plume(s,arm,[base[0]+side*.009,base[1]+.009,base[2]+.013],
            [mix(base[0],tip[0],.64)+side*.012,mix(base[1],tip[1],.55),mix(base[2],tip[2],.58)],
            .027,[.39,1],[0x98522f,0x34797b,0xd9bc8f]);
        }
        for (let i=0;i<6;i++) {
          const f=i/5,base=[mix(sx,elbow[0],f)+side*.018,mix(y,elbow[1],f),mix(z,elbow[2],f)];
          plume(s,arm,base,[base[0]+side*.014,base[1]-.048,base[2]-.143],.027,[.45,1],[0xb05a2e,0x344b56,0xe6b571]);
        }
      }
    }
  }

  const raptorFeathers = window.DinoIsland.createRaptorFeathers(outlineAt, plume);
  const spinoSail = window.DinoIsland.createSpinoSail(outlineAt, tint, smooth, rowsWithBone, mix);
  const stegoPlates = window.DinoIsland.createStegoPlates(outlineAt, rowsWithBone, tint, smooth, horn);
  const ankyArmor = window.DinoIsland.createAnkyArmor(outlineAt, rowsWithBone, tint, smooth, horn);
  function scales(s,key,d,rig) {
    if (key==="carno"||key==="rex"||key==="spino") {
      const span=key==="rex"?4.9:key==="spino"?3.2:3.35;
      for (let i=0;i<17;i++) {
        const z=-span*.61+span*i/16,[y,r,h]=outlineAt(d,z),bone=rig.spine(z);
        for (const side of [-1,1]) {
          const heightRatio=key==="carno"?.82:.73,x=r*Math.sqrt(1-heightRatio**2)*side;
          const sz=d.width*(key==="carno"?.10:.049)*(.80+.20*Math.sin(i*3+1));
          s.oval(x,y+h*heightRatio,z,sz*1.09,sz*.74,sz*1.45,bone,tint(d.pigments[2],d.pigments[4],i%3===0?.23:.11),0,8,4);
        }
      }
    }
  }

  const caches=new WeakMap();
  function modelTemplate(T,key,cache,distant=false) {
    const id=distant?key+"-far":key;
    if (cache.models[id]) return cache.models[id];
    const d=builds[key],s=new Sculpt(T),rig={legs:[],arms:[]};
    s.distant=distant;
    makeTrunk(s,key,d,rig);
    if (island.species[key].predator) {
      carnivoreHead(s,key,d,rig);
      makeArms(s,key,d,rig);
    } else herbivoreHead(s,key,d,rig);
    for (const side of [-1,1]) {
      rig.legs.push(makeLeg(s,key,d,rig,side,false));
      if (!island.species[key].predator) rig.legs.push(makeLeg(s,key,d,rig,side,true));
    }
    if (key==="raptor") raptorFeathers(s,d,rig);
    if (key==="spino") spinoSail(s,d,rig);
    if (key==="stego") stegoPlates(s,d,rig);
    if (key==="anky") ankyArmor(s,d,rig);
    scales(s,key,d,rig);
    const geometry=s.finish();
    return cache.models[id]={geometry,rig,bones:s.bones};
  }
  const signedAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));

  // Both island rigs use the same visual transitions. The resident keeps its
  // real state throughout. A rescue may already be grazing or walking while
  // the front legs brace and the hindquarters finish pushing up.
  island.makeLandPose=function makeLandPose(T,d,head,neck,key) {
    const height=d.hip[1],size=clamp(Math.sqrt(height/2),.76,1.28);
    const [skullZ,,length,,depth]=d.skull;
    const probe=new T.Vector3();
    // Near meshes transferred to an island rig have different proportions.
    // Allow for their longer jaws and lower knees at both drawing distances.
    const archive=Boolean(island.speciesArt[key]);
    const jawOffset=d.jawOffset??depth*(archive?2.46:1.18);
    let previous="",fellAt=0,roseAt=-Infinity,held=0,thawedAt=-Infinity;
    let hurtAt=-Infinity,releaseAt=-Infinity,releaseWeight=0;
    const pose={down:0,neckDown:0,lift:0,push:0,stun:0,hurt:0,guard:0,archive};
    pose.update=(state,time,reset)=>{
      if(reset){
        // Arrival and exploration use different clocks. A grazer already
        // resting on the ground must not stand up as the helicopter lands.
        if(previous==="down"&&state===previous&&pose.down===1)fellAt=time-2;
        else previous="";
        roseAt=thawedAt=hurtAt=releaseAt=-Infinity;held=pose.down=pose.guard=0;
      }
      if(state!==previous){
        if(state==="down")fellAt=time;
        if(state==="flinch")hurtAt=time;
        if(state==="down"||state==="stunned")hurtAt=-Infinity;
        if(previous==="warn"||previous==="defend"){
          releaseAt=time;
          releaseWeight=pose.guard;
        }
        if(previous==="down"){roseAt=time;held=pose.down;}
        if(previous==="stunned")thawedAt=time;
        previous=state;
      }
      const fall=state==="down",age=(time-roseAt)/size;
      pose.down=fall?smooth(0,1.08*size,time-fellAt):held*(1-smooth(.26,1.46,age));
      pose.neckDown=fall?pose.down:held*(1-smooth(.04,d.supports?.brace?1.26:.93,age));
      pose.lift=fall?0:held*smooth(.05,.78,age)*(1-smooth(1.35,2.04,age));
      pose.push=fall?0:held*smooth(.25,.81,age)*(1-smooth(.81,1.49,age));
      pose.stun=state==="stunned"?1:1-smooth(0,.48,time-thawedAt);
      // A flinch leaves a few uneven steps. Never feed the pose back into
      // travel speed, wounds, timers, targeting or the outcome of the hit.
      pose.hurt=smooth(.08,.45,time-hurtAt)*(1-smooth(1.35,3.95,time-hurtAt));
      pose.guard=state==="stunned"?0:releaseWeight*(1-smooth(0,state==="strike"?.14:.27,time-releaseAt));
    };
    // The same neck angle can clear a tall browser but bury a long low
    // muzzle. Test the beak at its actual reach, including yaw and slope.
    pose.clearMuzzle=(ground,baseY,scale,offset=jawOffset)=>{
      probe.set(0,-offset,length*.94);
      head.localToWorld(probe);
      const clearance=(probe.y-(ground?ground(probe.x,probe.z):baseY))/scale;
      if(clearance<.028*height){
        const reach=skullZ-d.neck+length*.94;
        neck.rotation.x-=Math.min(.48,(.028*height-clearance)/reach*1.10);
      }
    };
    return pose;
  };

  // A supplied mesh can have an entirely different stance from the distant
  // rig used to pack it. Use its own leg landmarks, all in bind-space metres.
  // A chain runs from hip to knee to ankle to the centre of the foot. Positive
  // X is mirrored unless the source has an explicitly staggered left leg.
  const contactCache=new WeakMap();
  function fitContactSkin(T,geometry,legs,profile,rig) {
    if(contactCache.has(geometry))return contactCache.get(geometry);
    const {position:p,skinIndex:j,skinWeight:w}=geometry.attributes;
    const soles=legs.map(()=>new Map());
    const oldLegs=new Set(legs.flatMap(({l})=>[l.hip,l.knee,l.hock,l.ball]));
    const v=new T.Vector3(),delta=new T.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      if(profile.adjust){
        profile.adjust(v,i,p.count);
        p.setXYZ(i,v.x,v.y,v.z);
      }
      // Discard obsolete leg bindings even above the hips. On a staggered
      // mesh they can pull a strip of the back along with a swinging shin.
      for(let n=i*4;n<i*4+4;n++)if(oldLegs.has(j.array[n]))j.array[n]=rig.body;
      // In these imported heads the legacy jaw weights include parts of
      // the orbit. Keep each tooth row rigid and only blend at the cheek.
      const head=profile.head;
      if(head&&v.z>head.start&&v.y>head.hinge[1]*.70){
        const join=smooth(head.start,head.full,v.z);
        let jaw=0;
        if(i<head.teethEnd&&p.count===head.count)jaw=i>=head.lowerTeeth[0]&&i<head.lowerTeeth[1]?1:0;
        else {
          const y=head.lip(v.z);
          jaw=smooth(head.hinge[2],head.corner,v.z)*(1-smooth(y-head.feather,y+head.feather,v.y));
        }
        const a=Math.round(join*jaw*255),b=Math.round(join*255)-a;
        j.setXYZW(i,a>b?rig.jaw:rig.skull,a>b?rig.skull:rig.jaw,rig.neck,0);
        w.array[4*i]=Math.max(a,b);w.array[4*i+1]=Math.min(a,b);
        w.array[4*i+2]=255-a-b;w.array[4*i+3]=0;
        continue;
      }
      const side=v.x<0?-1:1;
      let chosen=-1,distance=Infinity;
      // Match by the centre line of the shank, rather than by proximity to
      // another animal's mesh. A heel can otherwise follow the opposite wrist.
      for(let k=0;k<legs.length;k++){
        const {l,points}=legs[k];
        if(l.side!==side||v.y>points[0].y*1.07)continue;
        const section=v.y>points[1].y?0:v.y>points[2].y?1:2;
        const a=points[section],b=points[section+1];
        const t=clamp((v.y-a.y)/(b.y-a.y),0,1);
        const dx=v.x-mix(a.x,b.x,t),dz=v.z-mix(a.z,b.z,t);
        const r=Math.hypot(dx,dz)/points[0].y;
        if(r<distance){distance=r;chosen=k;}
      }
      if(chosen<0)continue;
      const {l,points}=legs[chosen];
      const [hip,knee,ankle,ball]=points,frac=v.y/hip.y;
      const distal=1-smooth(.17,.39,frac);
      const radius=.13*(profile.bulk||1)+.21*distal,extent=.32*(profile.bulk||1)+.14*distal;
      const middle=smooth(.36,.60,frac)*(1-smooth(.10,.65,Math.abs(v.x/hip.x)));
      const influence=(1-smooth(.51,1.07,frac))*(1-smooth(radius,extent,distance))*(1-middle);
      if(influence<=0)continue;
      // Ease across both articulations. The whole sole and claws stay rigid
      // while planted, including features with seams in the texture atlas.
      const joint=v.y>knee.y-(knee.y-ankle.y)*.48;
      const upper=joint?l.hip:l.knee,lower=joint?l.knee:l.ball;
      const pivot=joint?knee:ankle;
      const half=hip.y*(joint?.15:.10);
      const blend=smooth(pivot.y-half,pivot.y+half,v.y);
      if(influence===1){
        const byte=Math.round(255*blend),high=byte>=128;
        j.setXYZW(i,high?upper:lower,high?lower:upper,0,0);
        w.array[4*i]=high?byte:255-byte;w.array[4*i+1]=255-w.array[4*i];
        w.array[4*i+2]=w.array[4*i+3]=0;
        if(!joint&&byte===0){
          // Keep one low point in each patch of the sole. At runtime these
          // sample uneven ground only as the foot moves or changes detail.
          delta.subVectors(v,ball);
          const cell=Math.round(delta.x/(hip.y*.085))+","+Math.round(delta.z/(hip.y*.085));
          const cells=soles[chosen];
          if(!cells.has(cell)||cells.get(cell).y>delta.y)cells.set(cell,delta.clone());
        }
      }else{
        const weights=new Map([[upper,blend*influence],[lower,(1-blend)*influence]]);
        for(let n=0;n<4;n++){
          const old=j.getComponent(i,n);
          weights.set(old,(weights.get(old)||0)+w.getComponent(i,n)*(1-influence));
        }
        const top=Array.from(weights).sort((a,b)=>b[1]-a[1]).slice(0,4);
        const mass=top.reduce((sum,row)=>sum+row[1],0);
        let remaining=255;
        for(let n=0;n<4;n++){
          const val=Math.round((top[n]?.[1]||0)*255/mass);
          j.array[4*i+n]=top[n]?.[0]||0;w.array[4*i+n]=val;remaining-=val;
        }
        w.array[4*i]+=remaining;
      }
    }
    if(profile.adjust){
      p.needsUpdate=true;
      geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
    }
    j.needsUpdate=w.needsUpdate=true;
    const result=soles.map(cells=>{
      const patches=[...cells.values()];
      const floor=Math.min(...patches.map(point=>point.y));
      return patches.filter(point=>point.y<floor+.055);
    });
    contactCache.set(geometry,result);
    return result;
  }

  // A footprint lives in park coordinates until toe-off. Solve the leg back
  // to that print so a turning body cannot drag its planted foot sideways.
  island.makeLandFeet=function makeLandFeet(T,mesh,rig,d) {
    const {bones,boneInverses}=mesh.skeleton;
    const profile=d.supports;
    const restAt=id=>new T.Vector3().setFromMatrixPosition(boneInverses[id].clone().invert());
    const head=profile?.head;
    const skullRest=head&&restAt(rig.skull),jawRest=head&&restAt(rig.jaw);
    function configure(foot,l,points) {
      const [hip,knee,hock,ball]=points;
      const thigh=knee.clone().sub(hip),shin=hock.clone().sub(knee);
      const hipToAnkle=thigh.clone().add(shin).normalize();
      const bend=thigh.clone().addScaledVector(hipToAnkle,-thigh.dot(hipToAnkle)).normalize();
      foot.upper=thigh.length();foot.lower=shin.length();
      foot.thigh=thigh.normalize();foot.shin=shin.normalize();foot.bend=bend;
      foot.l={...l,x:hip.x,h:hip.y,z:hip.z,ballX:ball.x,ballY:ball.y,ballZ:ball.z};
      foot.points=points;
    }
    const feet=rig.legs.map(l=>{
      const rest=[l.hip,l.knee,l.hock,l.ball].map(restAt);
      const foot={rest,x:0,z:0,yaw:0,swing:1,wasStance:true,progress:1,stance:true};
      configure(foot,l,rest);
      return foot;
    });
    function setLandGeometry(close){
      if(!profile)return;
      const group=mesh.parent,scale=group.scale.x*mesh.scale.x;
      for(const [i,foot] of feet.entries()){
        const old=foot.l,l=rig.legs[i],label=l.front?"fore":"hind";
        const chain=(l.side<0&&profile.left?.[label])||profile[label];
        const points=close?chain.map(([x,y,z])=>new T.Vector3(x*l.side,y,z)):foot.rest;
        configure(foot,l,points);
        for(const [n,id] of [l.hip,l.knee,l.hock,l.ball].entries()){
          const p=points[n];
          boneInverses[id].makeTranslation(-p.x,-p.y,-p.z);
          if(n)bones[id].position.subVectors(p,points[n-1]);
          else bones[id].position.add(p).sub(foot.previousHip||foot.rest[0]);
        }
        foot.previousHip=points[0];
        // Translate the whole active stride to the new footprint, preserving
        // its progress and heading even for a switch in mid-swing.
        const dx=(foot.l.ballX-old.ballX)*scale,dz=(foot.l.ballZ-old.ballZ)*scale;
        const s=Math.sin(group.rotation.y),c=Math.cos(group.rotation.y);
        for(const [u,v] of [["x","z"],["fromX","fromZ"],["toX","toZ"]]){
          if(foot[u]===undefined)continue;
          foot[u]+=dx*c+dz*s;foot[v]+=dz*c-dx*s;
        }
        foot.floor=undefined;
      }
      if(head){
        const pivot=close?new T.Vector3(...head.base):skullRest;
        const hinge=close?new T.Vector3(...head.hinge):jawRest;
        bones[rig.skull].position.subVectors(pivot,restAt(rig.neck));
        bones[rig.jaw].position.subVectors(hinge,pivot);
        boneInverses[rig.skull].makeTranslation(-pivot.x,-pivot.y,-pivot.z);
        boneInverses[rig.jaw].makeTranslation(-hinge.x,-hinge.y,-hinge.z);
      }
      const soles=close?fitContactSkin(T,mesh.geometry,feet,profile,rig):null;
      feet.forEach((foot,i)=>{foot.sole=soles?.[i];});
      mesh.boundingBox=null;
      mesh.boundingSphere=mesh.geometry.boundingSphere.clone();mesh.boundingSphere.radius*=1.25;
    }
    const axis=new T.Vector3(),knee=new T.Vector3(),direction=new T.Vector3(),ankle=new T.Vector3();
    const ankleRotation=new T.Quaternion(),shinRotation=new T.Quaternion(),angles=new T.Euler(0,0,0,"YXZ");
    function support(foot,ground,scale,rollOff) {
      if(!foot.sole?.length)return;
      ankleRotation.setFromEuler(angles.set(foot.pitch+rollOff,foot.yaw,foot.roll,"YXZ"));
      let y=-Infinity;
      for(const patch of foot.sole){
        direction.copy(patch).applyQuaternion(ankleRotation).multiplyScalar(scale);
        const floor=ground?ground(foot.x+direction.x,foot.z+direction.z):foot.floor;
        y=Math.max(y,floor-direction.y);
      }
      foot.pad=(y-foot.floor)/scale;
    }
    function solve(foot,x,y,z,yaw,pitch,roll,hipHeight) {
      const l=foot.l,hip=bones[l.hip];
      ankleRotation.setFromEuler(angles.set(pitch,yaw,roll,"YXZ"));
      ankle.copy(bones[l.ball].position).applyQuaternion(ankleRotation).multiplyScalar(-1);
      ankle.x+=x;ankle.y+=y;ankle.z+=z;
      const dx=ankle.x-hip.position.x,dz=ankle.z-hip.position.z,reach=(foot.upper+foot.lower)*.996;
      const vertical=Math.sqrt(Math.max(0,reach*reach-dx*dx-dz*dz));
      hip.position.y=Math.min(hipHeight,ankle.y+vertical);
      axis.subVectors(ankle,hip.position);
      const distance=clamp(axis.length(),Math.abs(foot.upper-foot.lower)+.00001,reach);
      axis.normalize();
      const along=(foot.upper**2+distance**2-foot.lower**2)/(2*distance);
      knee.copy(foot.bend).addScaledVector(axis,-foot.bend.dot(axis)).normalize();
      knee.multiplyScalar(Math.sqrt(Math.max(0,foot.upper**2-along**2))).addScaledVector(axis,along);
      hip.quaternion.setFromUnitVectors(foot.thigh,direction.copy(knee).normalize());
      direction.copy(axis).multiplyScalar(distance).sub(knee).normalize();
      shinRotation.setFromUnitVectors(foot.shin,direction);
      bones[l.knee].quaternion.copy(hip.quaternion).invert().multiply(shinRotation);
      bones[l.hock].quaternion.copy(shinRotation).invert().multiply(ankleRotation);
    }
    return {feet,solve,support,setLandGeometry:profile?setLandGeometry:undefined};
  };
  island.makeCreature = function makeCreature(T,speciesKey,variant=.5) {
    const entry=island.species[speciesKey];
    if (!entry) throw new Error("Unknown island animal: "+speciesKey);
    let cache=caches.get(T);
    if (!cache) {cache={models:Object.create(null)};caches.set(T,cache);}
    const key=entry.model,d=builds[key],adaptive=!!d.hideStyle;
    const template=modelTemplate(T,key,cache,adaptive),r=template.rig;
    const n=Number.isFinite(variant)?clamp(variant,0,1):.5;
    const group=new T.Group();group.name=entry.name;
    const material=island.animalSkin(T,d,n);
    const mesh=new T.SkinnedMesh(template.geometry,material);
    mesh.name=key+" skin";mesh.castShadow=true;mesh.receiveShadow=true;
    const bones=template.bones.map(p=>{const b=new T.Bone();b.name=p.name;return b;});
    template.bones.forEach((p,i)=>{
      const parent=p.parent>=0?template.bones[p.parent]:null;
      bones[i].position.set(p.x-(parent?.x||0),p.y-(parent?.y||0),p.z-(parent?.z||0));
      (parent?bones[p.parent]:mesh).add(bones[i]);
    });
    const skeleton=new T.Skeleton(bones);
    mesh.bind(skeleton);mesh.boundingSphere=template.geometry.boundingSphere.clone();
    mesh.boundingSphere.radius*=1.18;
    group.add(mesh);mesh.scale.setScalar(.974+.052*n);
    const body=bones[r.body],neck=bones[r.neck],head=bones[r.skull],jaw=bones[r.jaw];
    const pace=d.stride,legPhase=r.legs.map(l=>(l.side===1?.5:0)+(l.front?.68:0));
    const {feet,solve,support,setLandGeometry}=island.makeLandFeet(T,mesh,r,d);
    const pose=island.makeLandPose(T,d,head,neck,key);
    const biped=entry.predator,weight=clamp(d.hip[1]/4,0,1);
    const pivotRadius=Math.max(pace*.46,...r.legs.map(l=>Math.hypot(l.ballX,l.ballZ)));
    let ground=null,lastX=NaN,lastZ=NaN,lastYaw=NaN,turn=0,previewX=0,previewZ=0;
    let lastTime=null,gait=n*.61,blend=0,posture=0,startState=0,currentState="",lastPhase=null,run=0;
    function animate(time,speed=0,state="idle",phase=0) {
      island.blinkEyes(material,time,phase+n,state);
      if(state==="stunned" && currentState===state && time>=lastTime && Number.isFinite(lastX)){
        if(feet[0].floor!==undefined)return;
        // A detail switch reprojects the same frozen pose.
        time=lastTime;
      }
      const dt=lastTime===null?0:clamp(time-lastTime,0,.12);
      const offset=n*2.93+phase;
      if (lastPhase!==phase) {
        const warmth=.60*n+.40*(.5+.5*Math.sin(phase));
        material.color.setRGB(.91+.17*warmth,.99-.045*Math.abs(warmth-.5),1.055-.15*warmth);
        lastPhase=phase;
      }
      const scale=group.scale.x*mesh.scale.x,yaw=group.rotation.y;
      const sin=Math.sin(yaw),cos=Math.cos(yaw),baseY=group.position.y;
      let x=group.position.x+previewX,z=group.position.z+previewZ;
      // A standalone model preview can supply a walking speed without moving
      // its group. Give that viewer a virtual floor passing below the animal.
      if (!ground && speed>0 && x===lastX && z===lastZ) {
        previewX+=sin*speed*dt;previewZ+=cos*speed*dt;
        x=group.position.x+previewX;z=group.position.z+previewZ;
      }
      const dx=x-lastX,dz=z-lastZ;
      const reset=!Number.isFinite(lastX)||time<lastTime||Math.hypot(dx,dz)>Math.max(1.2,pace*1.5)*scale;
      const yawStep=reset?0:signedAngle(yaw-lastYaw),vx=reset||!dt?0:dx/dt,vz=reset||!dt?0:dz/dt;
      const yawSpeed=dt?clamp(yawStep/dt,-4,4):0;
      lastX=x;lastZ=z;lastYaw=yaw;
      if (reset) {gait=(phase/tau+.61*n)%1;blend=run=0;posture=0;}
      pose.update(state,time,reset);
      if (state!==currentState || reset) {startState=time;currentState=state;}
      lastTime=time;
      const age=Math.max(0,time-startState),calm=state==="calm";
      const moving=Math.hypot(vx,vz)/scale,pivot=Math.abs(yawSpeed)*pivotRadius;
      const footSpeed=Math.max(moving,pivot);
      const approach=1-Math.exp(-dt*(11-5*weight));
      turn=reset?0:mix(turn,yawSpeed,approach);
      blend+= (clamp(footSpeed/(entry.walkSpeed*.63),0,1)-blend)*approach;
      run=mix(run,smooth(entry.walkSpeed,entry.runSpeed,moving),approach);
      const stride=pace*(1+run*(biped?.38:.16));
      gait=(gait+dt*footSpeed/stride)%1;
      const height=(wx,wz)=>ground?ground(wx,wz):baseY;
      const localHeight=(lx,lz)=>(height(x+(cos*lx+sin*lz)*scale,z+(cos*lz-sin*lx)*scale)-baseY)/scale;
      const slopeX=clamp((localHeight(d.width,0)-localHeight(-d.width,0))/(2*d.width),-.5,.5);
      const slopeZ=clamp((localHeight(0,pace)-localHeight(0,-pace))/(2*pace),-.5,.5);
      const warning=state==="warn",strike=state==="strike"||state==="bite",recover=state==="recover";
      if(warning||state==="defend")pose.guard=smooth(0,warning?.33:.24,age);
      const brace=entry.predator?pose.guard:0,defend=entry.predator?0:pose.guard;
      const flinch=state==="flinch"?Math.sin(Math.PI*clamp(age/.48,0,1)):0;
      const {down,neckDown,push,lift:lookUp,stun}=pose;
      const active=1-Math.max(down,stun);
      const breathTime=time*(key==="raptor"?2.65:1.69-.71*weight)+offset;
      const breathing=Math.sin(breathTime+.18*Math.sin(breathTime*.55));
      const checkAround=state==="idle"||state==="graze"?smooth(.65,.96,Math.sin(time*(.93-.41*weight)+offset)):0;
      const duration=key==="raptor"?.36:key==="rex"?.52:.40;
      const lunge=strike?Math.sin(Math.PI*clamp(age/duration,0,1)):0;
      const recoil=recover?(1-smooth(0,.46,age)):0;
      // The raptor bounds off its hind feet. Larger hunters keep their feet
      // loaded and drive the bite from the ribcage and neck.
      const pounce=key==="raptor"?lunge:0;
      bones[r.root].position.set(0,pounce*.13,pounce*.19);
      body.scale.set(1+breathing*(.015+.011*down),1+breathing*(.010+.014*down),1);
      const wave=Math.sin(gait*tau),step=Math.sin(gait*tau*2-.55);
      const side=n>.5?1:-1,limp=pose.hurt*(.55+.45*wave*side*blend);
      const drop=d.hip[1]*(brace*.079+defend*.080+flinch*.060+recoil*.030+blend*.024+down*(mesh.userData.archiveSource&&d.supports?d.supports.kneel??.355:.355)+stun*.13+limp*.061);
      body.position.x=d.width*(-blend*(biped?.085:.046)*wave*active+limp*side*.074);
      body.position.y=d.hip[1]+slopeZ*d.hip[0]-drop+d.hip[1]*(blend*(.018+run*.011)*step*active+.012*down*breathing);
      body.position.z=d.hip[0]+d.width*(lunge*(key==="rex"?.32:.23)-brace*.07);
      body.rotation.x=-Math.atan(slopeZ)*.86+lunge*(key==="carno"?.16:.055)+down*.016-push*.065+stun*.085+run*.032;
      body.rotation.y=blend*(biped?.028:.019)*Math.sin(gait*tau-.66)*active;
      body.rotation.z=Math.atan(slopeX)*.78+blend*.031*wave-turn*.031+(flinch*.10+down*.098+limp*.077)*side;
      const low=calm?.23:state==="graze"?(key==="brachio"?.15:.42):state==="feed"?.40:state==="stalk"?.12:
        warning?(key==="carno"?.25:key==="spino"?.15:key==="rex"?-.09:.08):
        state==="alert"?-.14:state==="flee"?(key==="brachio"?-.21:-.10):0;
      posture+=((low*(1-.94*checkAround)-.14*checkAround)*(1-lookUp)*(1-neckDown)-posture)*approach;
      const graze=state==="graze"||state==="feed";
      const reach=key==="brachio"?.61:1;
      const watching=state==="alert"||state==="stalk"||warning||state==="chase";
      const defensiveHead=key==="trike"?.41:key==="brachio"?-.17:.12;
      const reachDown=key==="spino"?.39:key==="carno"?.21:.12;
      const scanTime=time*(key==="raptor"?1.67:.90-weight*.37)+offset*1.9;
      const scan=Math.sin(scanTime+.36*Math.sin(scanTime*.71));
      const focus=key==="raptor"?Math.tanh(3.8*scan):scan;
      const nod=(graze?.055:.019)*Math.sin(time*(graze?1.9:1.25)+offset)*active;
      neck.rotation.x=reach*(posture+nod)+reachDown*lunge-recoil*.10+defend*defensiveHead-flinch*.15
        +neckDown*((key==="brachio"?.66:.19)-breathing*.038)-lookUp*.17+stun*.25+blend*.014*step;
      neck.rotation.y=(calm?.028:graze?.085:.063)*Math.sin(scanTime-.34)*(1-neckDown)+turn*(key==="brachio"?.065:.13)+neckDown*.32;
      head.rotation.y=(watching?.094:.14)*focus*active-neck.rotation.y*.17+turn*.09+flinch*.20;
      head.rotation.x=posture*(entry.predator?.40:.63)+.018*Math.sin(time*1.68+offset)+.12*lunge+defend*defensiveHead*.36
        -.021*step*blend-.063*lookUp+stun*.102+limp*.125;
      head.rotation.z=-body.rotation.z*.59+focus*(key==="raptor"?.119:.045)*active+stun*.27+neckDown*.11;
      if (r.high!==r.neck) {
        bones[r.high].rotation.y=.082*Math.sin(scanTime-.19)+posture*.10;
        bones[r.high].rotation.x=.054*Math.sin(time*.49+offset)+posture*.23+neckDown*.54-.046*lookUp;
        head.rotation.x-=bones[r.high].rotation.x*.55;
      }
      jaw.rotation.x=entry.predator ?
        .018+.016*(1+breathing)+(state==="feed"?.12*(1+Math.sin(time*4.2)):0)+brace*.29+lunge*.48+stun*.16 :
        (graze?.042:.009)*(1+Math.sin(time*(graze?4.7:1.69)+offset))*active*(1-lookUp)+down*(.035+.02*breathing);
      if(d.display){
        const [rate,tilt,chew]=d.display;
        const beat=time*rate*(.92+.16*n)+offset;
        const looking=(watching||strike||defend||flinch?0:active)*(1-blend)*(1-lookUp);
        const glance=smooth(.34,.93,Math.sin(beat))*Math.tanh(3*Math.cos(.51*beat))*looking;
        head.rotation.y+=glance*.17;
        head.rotation.z+=glance*tilt;
        head.rotation.x-=Math.abs(glance)*.067;
        jaw.rotation.x+=looking*chew*(graze?1:.53)*smooth(.06,.75,Math.cos(beat))*(.5+.5*Math.sin(beat*6.47));
      }
      if((!entry.predator&&(down||graze||defend||calm))||(d.lowSnout&&strike))
        pose.clearMuzzle(ground,baseY,scale,mesh.userData.archiveSource?d.supports?.jawOffset:undefined);
      r.tail.forEach((joint,i)=>{
        const b=bones[joint];
        b.rotation.y=(.034+i*.024)*Math.sin(time*(calm?.52:.95-.4*weight)-i*.66+offset)*active
          +blend*(.035+i*.018)*Math.sin(gait*tau-i*.68)*active-turn*(.09-i*.015);
        if ((key==="anky"||key==="stego") && state==="defend") {
          const sweep=key==="anky"?.86:1.12;
          b.rotation.y+=Math.sin(clamp(age/sweep,0,1)*tau)*(.23+i*.078);
        }
        b.rotation.x=.014*Math.sin(time*.74-i*.62+offset)-posture*.045+.028*push-stun*.087;
        if(i===0&&mesh.userData.archiveSource&&d.supports?.tailLift)b.rotation.x+=d.supports.tailLift*(down+.28*push);
      });
      r.arms.forEach((joint,i)=>{
        bones[joint].rotation.x=blend*.14*Math.sin(gait*tau+i*Math.PI)+posture*.19-lunge*.25;
        bones[joint].rotation.z=(i?1:-1)*(key==="raptor"?(brace*.22+lunge*.65):0);
      });
      feet.forEach((foot,i)=>{
        const l=foot.l,f=(gait+legPhase[i])%1,stance=f<(biped?.60:.64);
        // A long-legged browser steps out before folding, then gathers
        // the feet back beneath its weight as the chest rises.
        const braced=foot.sole&&d.supports.brace&&(state==="down"?age>((l.side>0)===l.front?.21:0):down>.46);
        const homeZLocal=l.ballZ+(braced?l.h*d.supports.brace*(l.front?1:-1):0);
        const homeX=x+(cos*l.ballX+sin*homeZLocal)*scale,homeZ=z+(cos*homeZLocal-sin*l.ballX)*scale;
        if (reset||state==="stunned") {foot.x=homeX;foot.z=homeZ;foot.yaw=yaw;foot.swing=1;foot.wasStance=stance;}
        const separation=Math.hypot(foot.x-homeX,foot.z-homeZ)/scale;
        const overdue=separation>stride*(key==="raptor"?.38:.47);
        const settle=footSpeed<.015 && separation>pace*.13 && (d.supports?.brace||feet.every(other=>other.swing>=1));
        const supported=feet.every(other=>other.l.front!==l.front||other.swing>=1);
        if (!reset && supported && foot.swing>=1 && ((foot.wasStance&&!stance)||overdue||settle)) {
          foot.fromX=foot.x;foot.fromZ=foot.z;foot.fromYaw=foot.yaw;foot.swing=0;
          foot.duration=clamp((biped?.40:.36)*stride/Math.max(.01,footSpeed),.06,.31+.45*weight);
          if(d.supports?.brace&&settle)foot.duration=.34+.12*weight;
          const ahead=foot.duration*(1.64-(l.side===side?.22*pose.hurt:0)),heading=yaw+clamp(yawSpeed*ahead,-.72,.72);
          foot.toX=x+vx*ahead+(Math.cos(heading)*l.ballX+Math.sin(heading)*homeZLocal)*scale;
          foot.toZ=z+vz*ahead+(Math.cos(heading)*homeZLocal-Math.sin(heading)*l.ballX)*scale;
          foot.toYaw=heading;
        }
        foot.wasStance=stance;
        let lift=0;
        const swinging=foot.swing<1;
        if (swinging) {
          // Do not leave a short leg reaching for a walking target when
          // a chase begins mid-step. Finish the swing at running cadence.
          const period=key==="raptor"?Math.min(foot.duration,.34*stride/Math.max(.01,footSpeed)):foot.duration;
          foot.swing=Math.min(1,foot.swing+dt/period);
          const progress=smooth(.14,.86,foot.swing);
          foot.x=mix(foot.fromX,foot.toX,progress);foot.z=mix(foot.fromZ,foot.toZ,progress);
          foot.yaw=foot.fromYaw+signedAngle(foot.toYaw-foot.fromYaw)*progress;
          lift=Math.sin(Math.PI*foot.swing)**1.45*l.h*(entry.predator?.113+run*.053:.078+run*.022);
        }
        const rollOff=(biped?.19:.08)*Math.sin(foot.swing*tau)*Math.sin(foot.swing*Math.PI);
        if (reset || state==="stunned" || swinging || !ground || foot.floor===undefined) {
          foot.floor=height(foot.x,foot.z);
          const span=l.h*scale*(entry.predator?.215:.12),s=Math.sin(foot.yaw),c=Math.cos(foot.yaw);
          const forward=(height(foot.x+s*span,foot.z+c*span)-foot.floor)/span;
          const right=(height(foot.x+c*span,foot.z-s*span)-foot.floor)/span;
          foot.pitch=-Math.atan(clamp(forward,-.65,.65));
          foot.roll=Math.atan(clamp(right,-.65,.65)*Math.cos(foot.pitch));
          foot.pad=l.ballY*Math.sqrt(1+Math.tan(foot.pitch)**2+Math.tan(foot.roll)**2);
          support(foot,ground,scale,rollOff);
          foot.pad+=d.padOffset??0;
        }
        const wx=(foot.x-x)/scale,wz=(foot.z-z)/scale;
        const footY=(foot.floor-baseY)/scale+foot.pad+lift;
        const hipY=l.h+l.x*slopeX+l.z*slopeZ-drop+(l.front?push*.065*(l.z-d.hip[0]):0);
        bones[l.hip].position.x=l.x+body.position.x+(l.z-d.hip[0])*body.rotation.y;
        bones[l.hip].position.z=l.z-l.x*body.rotation.y;
        solve(foot,cos*wx-sin*wz,footY,sin*wx+cos*wz,signedAngle(foot.yaw-yaw),
          foot.pitch+rollOff,foot.roll,hipY);
      });
    }
    animate(0,0,"idle");
    // Both levels have identical joint order and bind pose. A change of
    // geometry therefore preserves stance, planted feet and the current blink.
    function setViewDistance(distance,quality){
      const range=quality==="low"?14:quality==="high"?45:31;
      const near=distance<range+(mesh.userData.originalDetail?5:0);
      if(near===!!mesh.userData.originalDetail)return;
      mesh.geometry=near?modelTemplate(T,key,cache).geometry:template.geometry;
      mesh.userData.originalDetail=near;
      mesh.boundingBox=null;
      mesh.boundingSphere=mesh.geometry.boundingSphere.clone();
      mesh.boundingSphere.radius*=1.18;
    }
    return {group,mesh,animate,setLandGeometry,setViewDistance:adaptive?setViewDistance:undefined,setGroundSampler(fn){ground=fn;previewX=0;previewZ=0;lastX=NaN;},
      dispose(){skeleton.dispose();material.dispose();}};
  };
})();
