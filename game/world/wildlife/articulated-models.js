/* Standalone expansion rigs. Authored axial profiles face +Z in metres.
   Surface construction and foot IK use the first playable's proven mesh conventions. */
(() => {
  "use strict";
  const island=window.DinoIsland;
  const tau = Math.PI * 2;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;
  function smooth(lo, hi, value) {
    const t = clamp((value - lo) / (hi - lo), 0, 1);
    return t * t * (3 - 2 * t);
  }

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
        sides=Math.max(5,Math.round(sides*.63));
        divisions=Math.max(1,Math.floor(divisions*.6));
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
          const texels=2.5*this.textureScale;
          this.vertex(x,y,z,col,p[5],distance*texels,side/sides*Math.max(1,Math.round(Math.PI*(p[3]+p[4])*texels)));
        }
        this.seams.push([start+k*(sides+1),start+k*(sides+1)+sides]);
        if (k===rings) {
          const rim=start+k*(sides+1),first=centers[0];
          const center=this.vertex(...p.slice(0,3),this.colors.slice(rim*3,rim*3+3),p[5],0,0);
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

  island.CreatureSculpt=Sculpt;

  function skinPaint(d) {
    const [belly,side,back,ink,light]=d.pigments.map(pigment);
    return (t,cs,v,x,y,z) => {
      const broken=Math.sin(z*2.9+y*1.5)*.12+Math.sin(z*6.2-x*1.3)*.055;
      let c=tint(belly,side,smooth(-.83,-.035,v+broken));
      c=tint(c,back,.88*smooth(-.08,.71,v+broken));
      const whorl=(z/d.width)*d.bands*.45 + Math.cos(v*4.3+t*8)*.94;
      const wave=d.family==="sauropod" ? Math.sin(whorl*.72)+.66*Math.sin(v*7+t*10) :
        Math.sin(whorl+.42*Math.sin(whorl*2.1));
      const mark=smooth(.13,.73,wave), shoulder=smooth(-.43,.27,v+broken);
      c=tint(c,ink,mark*shoulder*(d.family==="alpha"?.24:d.family==="delta"?.43:d.family==="raptor"?.86:.75));
      c=tint(c,light,smooth(-.15,.19,wave)*(1-mark)*shoulder*.30);
      const speckle=.03+.03*Math.sin(x*29+y*17)*Math.cos(z*21-y*15);
      return tint(c,light,speckle);
    };
  }
  function rowsWithBone(rows,bone) { return rows.map(p=>[...p,bone]); }
  function horn(s,bone,coords,tone=0xd5c19a,tip=0x746858,sides=10) {
    s.tube(rowsWithBone(coords,bone),t=>tint(tone,tip,smooth(.45,1,t)*.9),sides,2);
  }
  const eye=island.sculptEye;

  function makeLeg(s,d,rig,side,front) {
    const predator=d.biped || d.family==="delta" && !front, pillar=d.family==="sauropod", agile=d.sickle;
    const base=front?d.fore:d.hip, z=base[0],h=base[1],x=base[2]*side;
    const outerArm=d.family==="delta"&&front;
    const kneeZ=z+h*(outerArm?-.268:predator?.235:pillar?(front?-.030:.085):front?-.082:.124), kneeY=h*(outerArm?.615:predator?.56:.55);
    const hockZ=z+h*(outerArm?.298:predator?-.095:pillar?(front?.012:-.035):front?.02:-.065), hockY=h*(outerArm?.17:predator?.31:.24);
    const ballZ=z+h*(outerArm?.409:predator?.057:front?.045:-.025), ballY=h*(outerArm?.060:predator?.051:.078);
    const kneeX=x*(outerArm?1.46:1.14), hockX=x*(outerArm?1.31:1.065),ballX=x*(outerArm?1.32:1.085);
    const thick=predator ? d.width*(agile?.50:.53) : d.width*(pillar?.448:d.family==="delta"&&front?.50:front?.355:.395);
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
      [mix(hockX,ballX,.58),mix(hockY,ballY,.53),mix(hockZ,ballZ,.50),thick*(predator?.25:.49),thick*(predator?.28:.48),hock],
      ...(predator||outerArm ? [[ballX,ballY,ballZ,thick*(predator?.37:.58),thick*(predator?.42:.64),ball]] :
        island.footSections(ballX,ballY,ballZ,thick,ball,pillar,front))
    ],legPaint,d.face?24:16,d.face?5:3);
    if(d.face) {
      // Keep the upper thigh broad, expose the patella, then narrow into
      // opposing calf bellies and an Achilles tendon above the ankle.
      for(let i=start*3;i<s.positions.length;i+=3){
        const t=s.positions[i+1]/h,px=s.positions[i],pz=s.positions[i+2];
        const gauss=(v,w)=>Math.exp(-(((t-v)/w)**2));
        const muscle=.094*gauss(.824,.16)+.083*gauss(.42,.079)-.072*gauss(.63,.044);
        const extensor=.106*gauss(.592,.052)-.11*gauss(.419,.069);
        s.positions[i]+=side*thick*muscle*smooth(.45,.93,side*px/Math.abs(x));
        s.positions[i+2]+=thick*(front?-1:1)*extensor+thick*.014*gauss(.59,.20)*Math.sin(t*142+pz);
      }
    }
    s.haunches.push({start,end:s.positions.length/3,h,d});
    s.hide=0;
    if (predator) {
      const toeLength=h*(agile?.29:.225),breadth=h*(agile?.027:.032);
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
      const wide=thick*(pillar?.64:.67),toeDepth=wide*(pillar?1.05:1.17);
      if(outerArm){
        s.oval(ballX,ballY*.64,ballZ+wide*.17,wide,ballY*.65,toeDepth,ball,tint(c[1],c[3],.32),0,14,8);
        for (let n=0;n<4;n++) {
          const toe=n-1.5;
          const ex=ballX+toe*wide*.63,ez=ballZ+toeDepth*(1.71-.25*Math.abs(toe));
          s.tube(rowsWithBone([[ballX+toe*wide*.36,ballY*.85,ballZ+wide*.23,wide*.28,wide*.33],
            [mix(ballX,ex,.75),ballY*.80,mix(ballZ,ez,.65),wide*.26,wide*.28],
            [ex,ballY*.38,ez,wide*.212,wide*.22],
            [ex+toe*wide*.025,ballY*.24,ez-wide*.13,wide*.15,wide*.15]],ball),tint(c[1],c[3],.37),10,2);
          horn(s,ball,[[ex,ballY*.23,ez-wide*.10,wide*.13,wide*.12],
            [ex+toe*wide*.02,ballY*.235,ez-wide*.29,wide*.073,wide*.076],
            [ex+toe*wide*.03,ballY*.43,ez-wide*.39,.001,.001]],0x9d9377,0x544f44,8);
        }
      }else{
        const count=front&&d.family==="duckbill"?0:pillar&&front?1:d.family==="frill"&&!front?4:3;
        island.footNails(s,ballX,ballY,ballZ,thick,ball,pillar,front,side,count);
      }
      if(front && d.landmark==="thumb spike") {
        const bx=ballX-side*wide*.58,by=ballY*.83,bz=ballZ+wide*.48;
        horn(s,ball,[[bx,by,bz,wide*.37,wide*.41],
          [bx-side*wide*.40,by+wide*.56,bz+wide*.41,wide*.26,wide*.31],
          [bx-side*wide*.77,by+wide*1.31,bz+wide*.68,wide*.15,wide*.17],
          [bx-side*wide*1.02,by+wide*1.82,bz+wide*.84,.001,.001]],0xc9b18c,0x665a45,12);
      }
    }
    return {hip,knee,hock,ball,h,x,z,ballX,ballY,ballZ,front,side};
  }

  const plume=island.featherBuilder(tint);
  function forearm(s,d,r,side){
    const p=d.pigments,delta=d.family==="delta",wing=d.feathers==="wing",small=d.family==="smallbeak";
    const length=d.hipHeight*d.arm, h=d.shoulder, z=d.trunk*(delta?.505:.33);
    const x=d.width*(delta?.48:.74)*side;
    const longArms=d.arm>=.80;
    const start=[x,h*(delta?.81:.95),z], elbow=[x*1.32,start[1]-length*(wing?.20:.34),z-length*(wing?.27:.18)],
      wrist=[x*1.47,start[1]-length*(wing?.235:longArms?.45:.59),z+length*(d.family==="claw"?.31:wing?.135:.21)],
      palm=[x*1.52,start[1]-length*(wing?.31:longArms?.53:.67),z+length*(wing?.25:.37)];
    const upper=s.bone(delta?"inner shoulder":"shoulder",r.body,...start),lower=s.bone("elbow",upper,...elbow),
      hand=s.bone("wrist",lower,...wrist);
    const thick=d.width*(d.landmark==="scythe claws"?.41:d.family==="claw"&&d.face?.32:d.family==="hunter"?.25:d.family==="raptor"?.265:d.family==="alpha"?.33:delta?.265:.26);
    s.hide=.91;
    s.tube([[start[0]*.66,start[1]+thick*.57,start[2],thick*.63,thick*.66,upper],
      [...start,thick,thick*1.05,upper],
      [mix(x,elbow[0],.46),mix(start[1],elbow[1],.5),mix(z,elbow[2],.5),thick*.78,thick*.84,upper],
      [...elbow,thick*.65,thick*.64,lower],
      [mix(elbow[0],wrist[0],.42),mix(elbow[1],wrist[1],.44),mix(elbow[2],wrist[2],.39),thick*.60,thick*.58,lower],
      [...wrist,thick*.36,thick*.39,hand],[...palm,thick*.40,thick*.47,hand]],tint(p[1],p[2],.32),12,3);
    s.hide=0;
    const count=d.fingers||3,curved=d.family==="claw",grasp=d.family==="alpha";
    for(let j=0;j<count;j++){
      const f=j-(count-1)*.5,thumb=grasp&&j===0,
        fingerSize=length*(curved?.49:grasp?.295:small?.24:.275)*(1-Math.abs(f)*.095);
      const bx=palm[0]+f*thick*.24*side,by=palm[1]+f*thick*.24,bz=palm[2]-Math.abs(f)*thick*.19;
      const ex=bx+(thumb?-.48:.15+f*.084)*fingerSize*side,ey=by-fingerSize*(curved?.37:.25)+f*thick*.11,ez=bz+fingerSize*(thumb?.39:.77);
      s.tube(rowsWithBone([[bx,by,bz,thick*.225,thick*.235],
        [mix(bx,ex,.49),mix(by,ey,.48)+thick*.044,mix(bz,ez,.54),thick*.168,thick*.165],
        [ex,ey,ez,thick*.136,thick*.149]],hand),tint(p[1],p[3],.45),8,2);
      horn(s,hand,[[ex,ey,ez,thick*.155,thick*.18],
        [ex+side*f*.018*fingerSize,ey-fingerSize*.028,ez+fingerSize*(curved?.39:.19),thick*.102,thick*.137],
        [ex+side*f*.027*fingerSize,ey-fingerSize*(curved?.28:.15),ez+fingerSize*(curved?.63:.31),thick*.055,thick*.076],
        [ex+side*f*.028*fingerSize,ey-fingerSize*(curved?.50:.30),ez+fingerSize*(curved?.62:.31),.001,.001]],
        0xc2ad86,0x584e40,9);
    }
    if(wing){
      const tones=[p[2],p[3],d.accent||p[4]],count=13;
      for(let j=0;j<count;j++){
        const t=j/(count-1),b=[mix(elbow[0],palm[0],t),mix(elbow[1],palm[1],t),mix(elbow[2],palm[2],t)];
        const end=[b[0]+side*length*(.055+.13*t),b[1]-length*(.07+.11*t),
          b[2]-length*(.29+.49*t)];
        plume(s,t<.5?lower:hand,b,end,length*.058,[.16,1],tones);
        if(j<10) plume(s,t<.5?lower:hand,[b[0]+side*length*.012,b[1]+length*.023,b[2]+length*.014],
          [mix(b[0],end[0],.66)+side*length*.02,mix(b[1],end[1],.64),mix(b[2],end[2],.68)],
          length*.051,[.21,1],[p[1],p[2],p[4]]);
      }
    }
    if(grasp) for(let i=0;i<6;i++){
      const u=(i+.3)/6,bx=mix(elbow[0],wrist[0],u),by=mix(elbow[1],wrist[1],u),bz=mix(elbow[2],wrist[2],u),len=d.width*(.20+.13*Math.sin(u*Math.PI));
      horn(s,lower,[[bx+side*thick*.47,by+.28*thick,bz,thick*.056,thick*.08],
        [bx+side*(thick*.50+len*.41),by+len*.31,bz-len*.49,thick*.047,thick*.041],
        [bx+side*(thick*.53+len*.67),by+len*.68,bz-len,.001,.001]],0x9caa9d,0x767d72,7);
    }
    return {upper,lower,hand,side};
  }
  const angleOf=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function skeletonProfile(spec) {
    const d={...spec};
    const {tail:t,hipHeight:h,width:w,depth:r,trunk:b,shoulder:c,headZ:z,headY:y,tipY}=d;
    const neck=b*(d.family==="delta"?.67:.53), low=d.family==="armor" || d.family==="spike";
    const longNeck=d.family==="sauropod",nr=d.family==="delta"?.64:d.family==="alpha"?.53:longNeck?(d.landmark==="arched neck"?.37:.295):low?.34:d.family==="bird"||d.family==="claw"?.24:.41;
    d.hip=[-b*.21,h,w*.70];d.fore=[b*.33,c,w*(low?.72:.67)];
    d.neck=neck; d.skull=[z,y,d.headLength,d.headWidth,d.headDepth];
    d.tailLength=t;d.tail=[-b*.48,-t*.56,-t*.79];
    const neckMid=mix(neck,z,.53),neckArch=longNeck?(d.neckCurve??(d.landmark==="arched neck"?.27:.11)):d.family==="duckbill"?-.09:0;
    const neckMidY=mix(c,y,d.family==="bird"?.36:.49)+neckArch*r;
    const rump=-b*.50;
    d.outline=[
      [-t,tipY,w*.013,r*.015],[mix(-t,rump,.22),mix(tipY,h,.12),w*.079,r*.089],
      [mix(-t,rump,.49),mix(tipY,h,.35),w*.182,r*.23],[mix(-t,rump,.75),mix(tipY,h,.62),w*.34,r*.395],
      [-b*.50,h*.97,w*.60,r*.68],[-b*.28,h*1.01,w*.88,r*.88],
      [-b*.05,h,w,r],[b*.17,mix(h,c,.53),w*1.025,r*1.02],
      [b*.36,c,w*(longNeck?.95:.89),r*(longNeck?.99:.94)],[neck,c+.025*h,w*(longNeck?.65:.60),r*(longNeck?.71:.66)],
      [mix(neck,z,.20),mix(c,neckMidY,.40),w*(nr+.07),r*(nr+(longNeck?.12:.17))],
      [neckMid,neckMidY,w*nr,r*(nr+.08)],[mix(neck,z,.78),mix(neckMidY,y,.64),w*nr*.76,r*(nr+.045)*.79],
      [z,y,d.headWidth*.72,d.headDepth*.75],[z+d.headLength*.20,y,d.headWidth*.52,d.headDepth*.57]
    ];
    return d;
  }
  function trunk(s,d,rig) {
    const root=s.bone("ground",-1,0,0,0),body=s.bone("ribcage",root,0,d.hipHeight,d.hip[0]);
    const tail=[];
    for (const z of d.tail) tail.push(s.bone("tail "+tail.length,tail.length?tail[tail.length-1]:body,0,outlineAt(d,z)[0],z));
    const neck=s.bone("neck",body,0,outlineAt(d,d.neck)[0],d.neck);
    const upperZ=mix(d.neck,d.headZ,.51);
    const upper=s.bone("upper neck",neck,0,outlineAt(d,upperZ)[0],upperZ);
    const skull=s.bone("skull",upper,0,d.headY,d.headZ);
    const jaw=s.bone("lower jaw",skull,0,d.headY-d.headDepth*.24,d.headZ+.13*d.headLength);
    function spine(z) {
      if (z<=d.tail[2]) return tail[2];
      if (z<=d.tail[1]) return tail[1];
      if (z<=d.tail[0]) return tail[0];
      if (z>=upperZ) return upper;
      return z>=d.neck?neck:body;
    }
    Object.assign(rig,{root,body,tail,neck,upper,skull,jaw,spine});
    s.hide=1;
    const start=s.positions.length/3;
    s.tube(d.outline.map(([z,y,rx,ry])=>[0,y,z,rx,ry,spine(z)]),skinPaint(d),d.face?36:24,d.face?6:4);
    if(d.face) {
      // Shape the scapular blade, flank, rib margin and throat into the
      // trunk itself. The neck keeps its existing centreline and weights.
      for(let i=start*3;i<s.positions.length;i+=3){
        const x=s.positions[i],y=s.positions[i+1],z=s.positions[i+2];
        const [cy,w,h]=outlineAt(d,z),a=(y-cy)/h,u=z/d.trunk;
        const gauss=t=>Math.exp(-t*t);
        const shoulder=gauss((u-.29+.107*a)/.079)*gauss((a-.12)/.65);
        const flank=gauss((u+.068+.042*a)/.121)*gauss((a+.17)/.55);
        const fold=(.008*Math.sin(u*110+a*6)+.016*Math.cos(u*62+a*4))*gauss((u-.46)/.13);
        const ribs=.012*Math.cos(108*u+2*a*a)*gauss((u-.136)/.114);
        s.positions[i]=x*(1+.094*shoulder-.084*flank+fold+ribs);
        const throat=gauss((z-d.headZ+.29*d.headLength)/(.58*d.headLength));
        s.positions[i+1]-=h*(.30*throat*gauss((a+1)/.56)+.058*gauss((a+.88)/.48)*gauss((u-.16)/.22));
      }
    }
    s.hide=0;
  }
  // Local skull coordinates express breadth, height and distance along the
  // muzzle independently, so a crest stays on the head throughout a turn.
  function skullTools(s,d,rig) {
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d;
    const point=([x,yy,zz,a,b])=>[x*w,y+yy*h,z+zz*l,a*w,b*h];
    function tube(path,bone,color,sides=15,divisions=3,exp=1,axial=false) {
      s.tube(rowsWithBone(path.map(point),bone),color,sides,divisions,exp,axial);
    }
    function crest(path,color,tip,sides=14) {
      s.tube(rowsWithBone(path.map(point),rig.skull),(t,c,v)=>tint(tint(color,tip,smooth(.11,.96,t)),d.pigments[0],.16*smooth(.15,1,v)),sides,3);
    }
    return {point,tube,crest};
  }
  // Cross-sections of a continuous muzzle. Skin, lip and keratin meet on
  // the same surface. Relief is in skull coordinates, before skinning.
  function portrait(s,d,r) {
    const {headY:y,headZ:z,headWidth:w,headDepth:h,headLength:l,pigments:p}=d;
    const {tube,crest}=skullTools(s,d,r);
    const {orbit:[ez,ey],naris:[nz,ny],bill,iris,mask,bridge,chin,beak}=d.face;
    const grazer=d.family==="duckbill",giant=d.family==="sauropod",shield=d.family==="frill",
      heavy=d.family==="armor",bird=d.family==="bird"||d.family==="claw",hunter=!beak&&!giant;
    const er=Math.min(w*.206,h*.177,l*.058)*(bird?1.32:hunter?1.04:giant?1.18:1.09);
    const bell=(a,b)=>Math.exp(-a*a-b*b);
    const hook=shield||bird;
    const lip=u=>-.38-chin*smooth(.23,.81,u)+(hook?-.105:.076)*smooth(.81,1,u)-.054*bell((u-.38)/.16,0);
    const noseHeight=grazer?-.155:shield?-.075:bird?-.082:giant?.085:hunter?bridge*.69:-.04;
    // Width, crown height and the lip line are independent. This lets a
    // square dental battery and a narrow cutting edge share the same jaw rig.
    const outline=[
      [-.115,.38,.46],[.015,.79,.91],[.115,.976,1.075],[ez,1,1.09],
      [.385,.893,.87],[.54,.71,bridge],[.69,.78*bill+.095,mix(bridge,noseHeight,.59)],
      [.805,bill*.97,noseHeight+.062],[.90,bill,noseHeight],
      [.96,bill*(grazer||giant?.92:.84),noseHeight-.097],[.993,bill*.54,mix(noseHeight,lip(1),.54)],
      [1.013,.009,lip(1)+.018]];
    function contour(u,j) {
      let i=1;
      while(i<outline.length-1&&outline[i][0]<u)i++;
      const a=outline[i-1],b=outline[i];
      return cat(outline[Math.max(0,i-2)][j],a[j],b[j],outline[Math.min(i+1,outline.length-1)][j],
        clamp((u-a[0])/(b[0]-a[0]),0,1));
    }
    function sample(u,v) {
      const radius=contour(u,1),top=contour(u,2),bottom=lip(u)-.11*(1-smooth(.75,1,u));
      const a=(2*v-top-bottom)/Math.max(.001,top-bottom);
      const side=Math.pow(Math.max(0,1-Math.abs(a)**2.72),.41);
      const ox=(u-ez)*l/er,oy=(v-ey)*h/er,orbit=Math.hypot(ox,oy);
      const dx=(u-nz)/.044,dy=(v-ny+(.68*(u-nz)))/.085,nose=Math.hypot(dx,dy,3.8*(1-side));
      const brow=bell(ox/2.1,(oy-1.05+.19*ox)/.75),socket=bell(ox/1.22,oy/1.21);
      const cheek=bell((u-.28+.048*v)/.145,(v+.28)/.41);
      const hollow=bell((u-.53)/.154,(v-.11+.52*(u-.5))/.33);
      const ridge=bell((u-.50)/.17,(v-.40+.81*(u-.45))/.14);
      const edge=bell((v-lip(u)-.05)/.07,0);
      const wrinkle=Math.cos(orbit*13+.65*Math.sin(ox*3))*bell((orbit-2.05)/.64,0);
      const nasolabial=bell((nose-1.33)/.53,0);
      const dxSkin=.144*brow-.049*socket+.104*cheek-.103*hollow+.052*ridge+.023*edge+
        .013*wrinkle+.052*nasolabial-.102*bell(dx,dy);
      return {x:side*(radius+dxSkin),nose,orbit,brow,cheek,hollow,ridge,edge,wrinkle,nasolabial};
    }
    const steps=s.distant?35:100,sides=s.distant?20:60;
    const start=s.positions.length/3;
    for(let i=0;i<=steps;i++){
      const u=mix(-.115,1.013,i/steps),bottom=lip(u)-.11*(1-smooth(.75,1,u)),top=contour(u,2);
      for(let j=0;j<=sides;j++){
        const theta=tau*j/sides,sn=Math.sin(theta),cs=Math.cos(theta);
        const v=mix(bottom,top,(sn+1)*.5);
        const q=sample(u,v),x=Math.sign(cs)*q.x;
        const stripe=bell((v-ey-.35*(ez-u)-.095*Math.sin(u*15))/.239,(u-ez)/.32);
        const blaze=bell((v-ey-.39+.53*u)/.117,(u-ez)/.39);
        const keratin=beak?smooth(beak-.032,beak+.016,u-.113*(v+.36)+.024*Math.cos(v*8)):0;
        let col=tint(p[0],p[1],smooth(-.58,.06,v+.13*Math.sin(u*10)));
        col=tint(col,p[2],smooth(.0,.85,v)*.88);
        col=tint(col,p[3],clamp(.83*stripe+.46*q.hollow+.13*q.cheek+.24*q.wrinkle,0,.9));
        // The orbital marking narrows behind the eye. Small broken cheek
        // scales mirror on the two sides and follow the line of the mouth.
        const trail=bell((v-ey+.19-.38*(u-ez))/.081,(u-ez+.135)/.224);
        const scales=bell((v-lip(u)-.148-.031*Math.sin(u*37))/.047,(u-.44)/.28);
        col=tint(col,mask,Math.min(.96,.82*blaze+.38*q.ridge+.65*trail));
        col=tint(col,p[0],scales*(.38+.34*Math.sin(u*112)));
        col=tint(col,p[4],.22*q.brow+.34*q.nasolabial);
        col=tint(col,tint(0x34271e,0xc89962,.23+.47*smooth(-.94,.18,v)+.095*Math.sin(v*43+u*9)),keratin);
        col=tint(col,0x201814,.78*smooth(.16,-.02,v-lip(u))*smooth(.23,.57,u));
        col=tint(col,0x130f0c,smooth(1.28,.62,q.nose));
        col=tint(col,p[3],.76*smooth(2.9,1.66,q.orbit));
        col=tint(col,mask,.46*bell((q.orbit-1.88)/.29,(v-ey-.15)/.22));
        s.hide=.61-.56*keratin;
        s.vertex(w*x,y+v*h,z+u*l,col,r.skull,u,j/sides);
        if(j<sides&&i<steps){
          const a=start+i*(sides+1)+j,b=a+sides+1;
          s.indices.push(a,a+1,b,a+1,b+1,b);
        }
      }
      s.seams.push([start+i*(sides+1),start+i*(sides+1)+sides]);
    }
    // The back ring is buried in the neck. Close the tip with a small cap.
    const end=start+steps*(sides+1),tip=s.vertex(0,y+(lip(1)+.003)*h,z+1.014*l,p[3],r.skull,1,.5);
    for(let j=0;j<sides;j++)s.indices.push(tip,end+j,end+j+1);
    s.hide=.48;
    const jaw=[[-.07,.39,.24],[.04,.66,.46],[.16,.836,.51],[.28,.846,.447],[.42,.728,.35],[.59,.651,.26],
      [.76,bill*.78,.20],[.89,bill*.88,.18],[.96,bill*.69,.14],[.993,bill*.19,.052],[.996,.007,.008]];
    tube(jaw.map(([u,b,deep])=>[0,lip(u)-deep*.44-(hunter?.085:.042),hook?u*.946:u,b,deep]),r.jaw,
      (t,c,v,x,yy,zz)=>{
        const u=(zz-z)/l;
        let col=tint(p[0],p[1],.83*smooth(-.75,.31,v));
        if(beak)col=tint(col,0x896748,.85*smooth(beak-.085,beak+.044,u));
        return tint(col,0x31201a,.92*smooth(.38,.89,v)*smooth(.26,.57,u));
      },32,5,.68,true);
    s.hide=0;
    tube([[0,-.46,.21,.49,.13],[0,lip(.51)-.06,.51,.41,.083],
      [0,lip(.76)-.08,.76,bill*.54,.064],[0,lip(.94)-.09,.94,bill*.49,.055],
      [0,lip(.98)-.105,.98,.015,.02]].map(([x,a,u,b,c])=>[x,a,hook?.87*u:u,b,c]),r.jaw,0x582e28,16,3,.79,true);
    for(const side of [-1,1]){
      orbitalSurface(side);
      if(d.landmark==="tooth rake"){
        for(let j=0;j<14;j++)s.oval(side*w*(.04+j*.085),y+h*(lip(.975)-.085),
          z+l*(.988-.042*(j/13)**2),w*.04,h*.122,l*.015,r.skull,0xe8d7af,0,8,5);
      }else if(hunter||giant&&d.landmark!=="arched neck"){
        const n=hunter?16:7;
        for(let j=0;j<n;j++){
          const t=j/(n-1),u=mix(hunter?.405:.823,.969,t);
          const x=side*w*contour(u,1)*.63,root=y+h*(lip(u)+.051),zz=z+l*u;
          const len=h*(hunter?.22:.145)*(.71+.28*Math.sin(3.2*t)+.12*Math.cos(4*j));
          const rad=Math.min(len*.34,l*(hunter?.014:.008));
          horn(s,r.skull,[[x,root,zz,rad,rad],[x,root-len*.45,zz,rad*.79,rad*.77],
            [x-side*rad*.26,root-len,zz-rad*(hunter?.86:.08),rad*.12,rad*.1]],0xceb68e,0xf5e1b9,9);
        }
      }
    }
    // The sclera, iris, pupil and wet cornea share a curved disk. Its rim
    // follows the actual orbital wall. Both lids meet over it as it closes.
    function orbitalSurface(side) {
      const segments=s.distant?16:48;
      const layers=[.0001,.23,.399,.44,.53,.68,.77,.84,.94,1,1.13,1.27,1.49,1.72,1.94,2.12];
      const first=s.positions.length/3;
      for(const [k,radius] of layers.entries()){
        for(let j=0;j<=segments;j++){
          const a=tau*j/segments,dx=Math.cos(a)*radius,dy=Math.sin(a)*radius;
          const open=dy*(.755+.245*smooth(1,1.8,radius))-.104*dx;
          const u=ez+dx*er/l,v=ey+open*er/h;
          const q=sample(u,v);
          const dome=.98-.54*radius*radius;
          const lift=k<9?dome:[.55,.62,.45,.09,-.14,-.22,-.28][k-9];
          const height=er*lift;
          const grain=.48+.18*Math.sin(a*25)+.17*Math.cos(a*13)+.06*Math.cos(a*46);
          let col=k<4?0x080605:k<8?tint(0x421f0d,iris,clamp((grain+.22)*(1-.55*dy),0,1)):0x1e140f;
          if(k>9)col=tint(p[3],p[1],.13+.13*grain+.09*dy);
          s.hide=k<9?-1:.29;
          const index=s.vertex(side*(w*q.x+height),y+v*h,z+u*l,col,r.skull,dx,dy);
          (s.blinks ||= []).push([index,-dy*er*.755*(1-smooth(.99,1.91,radius))]);
          if(j<segments&&k<layers.length-1){
            const b=index+segments+1;
            if(side>0)s.indices.push(index,index+1,b,index+1,b+1,b);
            else s.indices.push(index,b,index+1,index+1,b,b+1);
          }
        }
        s.seams.push([first+k*(segments+1),first+k*(segments+1)+segments]);
      }
    }
    if(d.landmark==="beak crest"){
      s.hide=.48;
      crest([[0,.31,.31,.45,.27],[0,.79,.294,.52,.32],[0,1.07,.304,.47,.32],[0,1.43,.26,.25,.25],
        [0,1.51,.13,.016,.02]],d.accent,p[2],18);
    }
    if(d.landmark==="longirostrine"||d.feathers==="coat"){
      s.hide=.38;
      for(let i=0;i<6;i++){
        const u=.41+i*.054;
        s.oval(0,y+h*(contour(u,2)-.038),z+l*u,w*.165,h*(.154-i*.012),l*.04,r.skull,
          tint(d.accent,p[2],.47+i*.08),.05,12,7);
      }
    }
    s.hide=0;
  }

  function duckHead(s,d,rig) {
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d, {tube,crest}=skullTools(s,d,rig);
    const pal=d.pigments,bill=d.landmark==="wide bill"?1.25:d.landmark==="thumb spike"?.68:.88;
    if(d.face)portrait(s,d,rig);
    else{
      s.hide=.74;
      tube([[0,0,-.04,.48,.55],[0,.10,.10,.87,.88],[0,.08,.27,1,.99],
        [0,-.07,.43,.82,.78],[0,-.32,.59,.63,.56],[0,-.49,.72,.61,.39],
        [0,-.55,.86,bill,.30],[0,-.54,.965,bill*.96,.24],[0,-.56,1.008,bill*.49,.13],[0,-.56,1.013,.05,.04]],
        rig.skull,(t,c,v)=>tint(tint(pal[0],pal[1],smooth(-.65,.07,v)),pal[2],smooth(.15,.78,v)*.78),22,4,.80,true);
      tube([[0,-.34,.05,.55,.39],[0,-.64,.29,.83,.33],[0,-.84,.54,.59,.25],
        [0,-.81,.74,.53,.16],[0,-.79,.90,bill*.82,.145],[0,-.74,.986,bill*.55,.105],[0,-.73,1.0,.05,.03]],
        rig.jaw,tint(pal[0],pal[1],.38),18,3,.74,true);
      s.hide=0;
      tube([[0,-.55,.74,bill*.62,.21],[0,-.54,.85,bill*1.015,.29],[0,-.53,.95,bill*1.008,.265],
        [0,-.55,1.014,bill*.50,.135],[0,-.61,1.018,.035,.035]],
        rig.skull,tint(0x746a54,pal[0],.32),18,3,.6,true);
      for (const side of [-1,1]) {
        eye(s,rig.skull,side,w*.972,y+h*.25,z+l*.265,w*.085,h*.137,l*.059,pal);
        s.oval(side*w*.64,y-h*.23,z+l*.638,w*.031,h*.079,l*.037,rig.skull,0x493c31,-.12,9,5);
      }
    }
    if(d.landmark==="swept crest") {
      s.hide=.42;
      crest([[0,.13,.32,.53,.42],[0,.64,.338,.59,.55],[0,.99,.30,.55,.54],[0,1.34,.17,.47,.49],
        [0,1.66,-.10,.36,.39],[0,1.92,-.44,.31,.31],[0,2.06,-.76,.28,.27],
        [0,2.06,-.98,.22,.22],[0,2.01,-1.05,.04,.05]],d.accent,pal[2],20);
      s.hide=.06;
      for (const side of [-1,1]) crest([[side*.32,.61,.34,.095,.12],[side*.47,.94,.31,.12,.10],[side*.431,1.36,.12,.096,.10],
        [side*.337,1.72,-.17,.08,.081],[side*.30,1.94,-.48,.066,.063],[side*.243,2.06,-.83,.025,.03]],
        0xf8cc73,d.accent,10);
      s.hide=0;
    } else if(d.landmark==="hatchet crest") {
      // A tall, thin blade projects forward. A separate caudal prong gives
      // Lambeosaurus a broken profile next to the tubular Parasaurolophus.
      crest([[0,.35,.22,.65,.58],[0,.86,.22,.59,.50],[0,1.13,.23,.52,.53],[0,1.60,.22,.43,.61],
        [0,1.99,.28,.37,.66],[0,2.22,.40,.25,.49],[0,2.28,.53,.025,.08]],d.accent,pal[2],18);
      crest([[0,1.05,.17,.37,.32],[0,1.18,.02,.34,.31],[0,1.39,-.18,.25,.24],
        [0,1.47,-.36,.14,.12],[0,1.53,-.47,.019,.025]],d.accent,pal[2],14);
    } else if(d.landmark==="helmet crest") {
      s.oval(0,y+h*.88,z+l*.18,w*.58,h*1.09,l*.347,rig.skull,d.face?
        (t,c,v)=>tint(tint(pal[2],d.accent,smooth(-.36,.55,v)),pal[4],smooth(.66,1,v)):d.accent,-.14,22,14);
    } else if(d.landmark==="orbital ridge") {
      crest([[0,.65,.15,.61,.30],[0,.88,.24,.78,.32],
        [0,.95,.34,.73,.27],[0,.72,.45,.23,.16],[0,.55,.51,.03,.05]],d.accent,pal[2],16);
    } else if(d.landmark==="thumb spike"){
      // Deep, strongly muscled cheeks and a narrower cropping beak.
      for(const side of [-1,1]) s.oval(side*w*.74,y-h*.37,z+l*.36,
        w*.26,h*.43,l*.194,rig.jaw,tint(pal[1],pal[2],.22),-.18,12,8);
    }
  }
  function sauropodHead(s,d,r) {
    if(d.face)return portrait(s,d,r);
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d;
    const {tube}=skullTools(s,d,r),p=d.pigments,rake=d.landmark==="tooth rake",tall=d.landmark==="arched neck";
    const endWidth=rake?1.47:tall?.78:.65, noseDepth=tall?.70:.46;
    s.hide=.65;
    tube([[0,-.02,-.10,.49,.56],[0,.08,.04,.80,.84],[0,.20,.24,1,1],
      [0,.12,.42,.84,.91],[0,-.02,.57,.75,.66],[0,-.13,.73,endWidth*.72,noseDepth],
      [0,-.25,.88,endWidth,noseDepth*.89],[0,-.28,.965,endWidth*.96,noseDepth*.76],
      [0,-.31,1.01,endWidth*(rake?.78:.22),noseDepth*.37],[0,-.34,1.014,.02,.02]],
      r.skull,(t,c,v)=>tint(tint(p[0],p[1],smooth(-.78,-.04,v)),p[2],smooth(.08,.74,v)*.85),20,3,rake?.61:.83,true);
    s.hide=0;
    tube([[0,-.46,.11,.64,.32],[0,-.63,.35,.65,.35],[0,-.68,.64,.52,.21],
      [0,-.74,.86,endWidth*.88,.166],[0,-.72,.977,endWidth*.84,.13],
      [0,-.66,1.007,endWidth*.22,.048],[0,-.64,1.008,.02,.02]],r.jaw,tint(p[1],p[0],.48),18,3,.69,true);
    for(const sign of [-1,1]){
      eye(s,r.skull,sign,w*.969,y+h*.40,z+l*.255,w*.078,h*.147,l*.049,p);
      s.oval(sign*w*.71,y+h*.44,z+l*.51,w*.085,h*.14,l*.078,r.skull,tint(p[2],p[3],.65),-.25,10,6);
    }
    if(rake){
      // The transverse dental arcade is broad right across the end of the jaws.
      for(let j=-8;j<=8;j++){
        const x=j*w*.139,zz=z+l*(.984-.045*(j/8)**2);
        s.oval(x,y-h*.60,zz,w*.055,h*.116,l*.026,r.skull,0xd4c5a2,.10,7,4);
      }
    } else if(!tall){
      for(const sign of [-1,1]) for(let j=0;j<5;j++){
        const u=j/4,xx=sign*w*(.57-.33*u);
        horn(s,r.skull,[[xx,y-h*.51,z+l*(.86+.11*u),w*.033,h*.047],
          [xx,y-h*.74,z+l*(.87+.11*u),.001,.001]],0xd8c9a8,0xad9c7e,6);
      }
    }
  }
  function smallHead(s,d,r) {
    if(d.face)return portrait(s,d,r);
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d;
    const {tube}=skullTools(s,d,r),p=d.pigments,tusk=d.family==="smallbeak",wing=d.family==="bird";
    const beak=wing?.65:tusk?.76:.53, tip=tint(p[3],0x7a6852,.56);
    if(d.landmark==="beak crest")s.oval(0,y+h*.86,z+l*.43,w*.49,h*.82,l*.22,r.skull,d.accent,-.13,18,11);
    s.hide=.66;
    tube([[0,-.01,-.07,.47,.52],[0,.11,.08,.92,.93],[0,.18,.25,1.04,1.04],
      [0,.14,.38,.94,.99],[0,.03,.55,.75,.76],[0,-.13,.70,beak,.52],
      [0,-.25,.92,beak*.72,.34],[0,-.34,1.01,.025,.045]],
      r.skull,(t,c,v)=>tint(p[1],p[2],smooth(-.15,.85,v)*.91),18,3,.88,true);
    s.hide=0;
    tube([[0,-.13,.65,beak*.88,.40],[0,-.17,.77,beak*1.01,.45],
      [0,-.26,.925,beak*.77,.355],[0,-.34,.989,beak*.41,.21],
      [0,wing?-.36:-.53,1.014,.025,.035]],r.skull,tip,14,3,.75,true);
    tube([[0,-.39,.07,.53,.34],[0,-.61,.29,.86,.37],[0,-.69,.51,.64,.30],
      [0,-.66,.75,beak*.85,.18],[0,-.58,.947,beak*.50,.105],[0,-.47,.987,.035,.035]],
      r.jaw,tint(p[0],p[1],.29),16,3,.88,true);
    for(const side of [-1,1]){
      eye(s,r.skull,side,w*.998,y+h*.34,z+l*.292,w*.101,h*(tusk?.21:.18),l*.067,p);
      s.oval(side*w*beak*.9,y+h*.028,z+l*.742,w*.047,h*.078,l*.045,r.skull,0x403b30,-.18,8,4);
      if(tusk) horn(s,r.skull,[[side*w*.81,y-h*.24,z+l*.55,w*.14,h*.19],
        [side*w*.85,y-h*.70,z+l*.565,w*.115,h*.12],[side*w*.88,y-h*.99,z+l*.54,w*.071,h*.060],
        [side*w*.87,y-h*1.15,z+l*.52,.001,.001]],0xe5d6ac,0xbaab8c,9);
    }
  }
  function hunterHead(s,d,r){
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d;
    const {tube,crest}=skullTools(s,d,r),p=d.pigments,blade=d.landmark==="blade skull",
      long=["longirostrine","fish snout"].includes(d.landmark),raptor=d.family==="raptor",weak=raptor||long;
    const snout=blade?.66:long?.48:raptor?.56:.74,depth=weak?.52:blade?.62:.85;
    const skullPaint=(t,c,v)=>tint(tint(p[0],p[1],smooth(-.83,-.04,v)),p[2],smooth(.16,.86,v)*.87);
    if(d.face)portrait(s,d,r);
    else {
    s.hide=.82;
    tube([[0,-.015,-.105,.40,.61],[0,.05,.012,.77,.91],[0,.14,.12,.966,1.02],
      [0,.13,.25,1.015,.94],[0,.094,.386,.85,.78],[0,.045,.54,snout*1.07,depth*1.05],
      [0,.055,.73,snout,depth],[0,.048,.894,snout*.94,depth*.95],[0,.00,.975,snout*.78,depth*.83],
      [0,-.066,1.008,snout*.49,depth*.57],[0,-.083,1.014,.035,.044]],r.skull,skullPaint,24,3,blade?.72:.79,true);
    s.hide=0;
    const jawTone=tint(p[1],p[0],.38);
    tube([[0,-.34,-.019,.52,.41],[0,-.54,.088,.85,.56],[0,-.75,.234,.88,.52],
      [0,-.75,.38,.74,.39],[0,-.71,.55,snout*.94,.31],[0,-.69,.75,snout*.92,.30],
      [0,-.69,.90,snout*.83,.265],[0,-.62,.975,snout*.62,.18],[0,-.52,.998,.04,.04]],
      r.jaw,jawTone,20,3,.72,true);
    tube([[0,-.385,.20,.71,.19],[0,-.465,.40,.725,.19],[0,-.47,.66,snout*.92,.16],
      [0,-.48,.88,snout*.88,.14],[0,-.45,.982,snout*.56,.06],[0,-.43,.996,.037,.032]],
      r.jaw,0x4a3933,16,2,.68,true);
    for(const side of [-1,1]){
      s.oval(side*w*.74,y-h*.15,z+l*.17,w*.261,h*.67,l*.143,r.skull,tint(p[1],p[2],.20),-.23,15,9);
      eye(s,r.skull,side,w*.989,y+h*.36,z+l*.255,w*.079,h*(weak?.152:.118),l*(weak?.050:.041),p);
      crest([[side*.87,.46,.15,.12,.15],[side*.99,.53,.225,.168,.19],
        [side*1.01,.52,.29,.15,.18],[side*.91,.42,.35,.082,.102],[side*.80,.28,.39,.028,.055]],
        d.accent||p[2],p[2],10);
      s.oval(side*w*snout*.96,y+h*.21,z+l*.872,w*.048,h*.105,l*.044,r.skull,tint(p[3],0x292821,.66),-.12,9,6);
      const count=weak?13:15;
      for(let i=0;i<count;i++){
        const t=i/(count-1),u=.39+t*.565,xx=side*w*(snout*mix(1.01,.73,t)+.094*(1-t));
        const top=y-h*mix(.61,.45,t), zz=z+l*u, scale=(.74+.26*Math.sin(i*2.01+1));
        horn(s,r.skull,[[xx,top+h*.025,zz,w*.072*scale,h*.091*scale],
          [xx,top-h*.11*scale,zz,w*.047*scale,h*.053*scale],
          [xx,top-h*(weak?.22:.27)*scale,zz-l*.016,.001,.001]],0xe2d5b3,0xc5b696,7);
      }
    }
    }
    if(d.landmark==="nose horn")crest([[0,.46,.74,.26,.20],[0,1.01,.74,.22,.16],[0,1.51,.70,.03,.02]],d.accent,0xe4c793,12);
    if(d.landmark==="median horn"){
      crest([[0,d.face?.45:.74,.43,.52,.37],[0,1.05,.42,.49,.35],[0,1.39,.40,.35,.252],
        [0,1.59,.36,.18,.14],[0,1.70,.32,.021,.022]],d.accent,0xc2a777,14);
    } else if(!d.face&&(blade||long||d.feathers==="coat")){
      for(const side of [-1,1]){
        const n=long?5:4;
        for(let i=0;i<n;i++){
          const u=i/n,x=side*w*(.42-.10*u),zz=z+l*(.33+.47*u);
          s.oval(x,y+h*(.78-.18*u),zz,w*(long?.113:.16),
            h*(long?.145:.17)*(1-u*.34),l*(blade?.13:.076),r.skull,
            tint(d.accent||p[2],p[2],u*.65),-.24,10,6);
        }
      }
    }
  }
  function filmTeeth(s,d,r,bulbous) {
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d;
    const top=bulbous?18:21;
    for(const side of [-1,1]) for(const upper of [true,false]){
      const n=upper?top:top-2, bone=upper?r.skull:r.jaw;
      for(let j=0;j<n;j++){
        const u=(j+(upper?0:.49))/(n-.05),v=.27+.708*u,noise=.5+.5*Math.sin(j*2.61+side*.4);
        const breadth=bulbous?(1.06-.28*u):(.94-.34*u+.04*Math.sin(u*2.8));
        const xx=side*w*breadth*(upper?.79:.76);
        const zz=z+l*v,rootY=y+h*((upper?-.55:-.80)+.063*u+.032*Math.sin(u*5.2));
        const size=(.125+.205*Math.sin(u*.96*Math.PI)+.115*noise)*(upper?1:.82);
        const canine=(j%5===2?1.25:.93),dir=upper?-1:1,len=h*size*canine,root=w*(.040+.021*noise);
        const offset=upper?.01:-.007;
        horn(s,bone,[[xx,rootY-dir*h*.026,zz,root,root*.91],
          [xx+side*w*.01,rootY+dir*len*.30,zz+l*offset,root*.72,root*.73],
          [xx+side*w*.002,rootY+dir*len*.71,zz-l*.008,root*.35,root*.39],
          [xx-side*w*.024,rootY+dir*len,zz-l*(upper?.024:.014),.001,.001]],
          0xd6c8a4,0xede8cd,8);
      }
    }
  }
  function filmJaw(s,d,r,bulbous) {
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d,{tube}=skullTools(s,d,r),p=d.pigments;
    const front=bulbous?.73:.57,over=bulbous?1.004:1.034;
    tube([[0,-.29,-.08,.48,.38],[0,-.57,.035,.87,.57],[0,-.80,.18,.96,.58],[0,-.93,.32,.87,.45],
      [0,-.965,.48,.73,.31],[0,-.92,.65,front*1.09,.31],[0,-.85,.81,front,.31],[0,-.74,.942,front*.98,.295],
      [0,-.63,over,front*.48,.17],[0,-.62,over+.009,.025,.029]],
      r.jaw,(t,c,v)=>tint(tint(p[0],p[1],smooth(-.65,.15,v)),p[2],.37*smooth(.15,.78,v)),21,3,.71,true);
    tube([[0,-.53,.14,.69,.12],[0,-.58,.36,.80,.14],[0,-.61,.60,front*1.13,.14],
      [0,-.56,.83,front*.91,.12],[0,-.52,.962,front*.78,.09],[0,-.50,.993,.025,.025]],
      r.jaw,bulbous?0x734c43:0x754f4a,17,2,.75,true);
    s.oval(0,y-h*.56,z+l*.51,w*.58,h*.09,l*.37,r.jaw,bulbous?0x9d6a5c:0x9d7b6e,0,15,7);
    filmTeeth(s,d,r,bulbous);
  }
  const indominusHead = window.DinoIsland.createIndominusHead(skullTools, smooth, tint, filmJaw, eye);
  const distortusHead = window.DinoIsland.createDistortusHead(skullTools, tint, smooth, filmJaw, eye);
  function armoredHead(s,d,r){
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d,{tube,crest}=skullTools(s,d,r),
      p=d.pigments,frill=d.family==="frill",zuul=d.family==="armor",curl=d.landmark==="curled frill";
    const rear=zuul?1.21:1,snout=zuul?.99:frill?.57:.54;
    if(d.face)portrait(s,d,r);
    else {
    s.hide=.72;
    tube([[0,0,-.10,.47,.49],[0,.05,.04,rear*.88,.85],[0,.12,.23,rear,1.08],
      [0,.08,.39,.87,.94],[0,-.08,.57,.72,.75],[0,-.24,.75,snout,.57],
      [0,-.36,.91,snout*.84,.45],[0,-.43,.989,snout*.47,.21],[0,-.52,1.013,.024,.045]],
      r.skull,(t,c,v)=>tint(tint(p[0],p[1],smooth(-.91,-.01,v)),p[2],smooth(.05,.83,v)*.81),
      20,3,zuul?.68:.8,true);
    s.hide=0;
    tube([[0,-.55,.49,.57,.34],[0,-.51,.71,snout*.92,.42],
      [0,-.45,.86,snout*.98,.44],[0,-.46,.955,snout*.73,.34],[0,-.66,1.011,.12,.14],
      [0,-.75,1.013,.03,.04]],r.skull,tint(p[3],0xb3a180,.56),16,3,.7,true);
    tube([[0,-.37,.06,.57,.37],[0,-.73,.32,.83,.41],[0,-.91,.56,.60,.29],
      [0,-.89,.75,snout*.80,.20],[0,-.83,.92,snout*.65,.14],[0,-.80,.98,.04,.06]],r.jaw,
      tint(p[0],p[1],.40),17,3,.79,true);
    for(const side of [-1,1]){
      eye(s,r.skull,side,w*(zuul?1.18:.984),y+h*.24,z+l*.245,w*.078,h*.135,l*.048,p);
      s.oval(side*w*snout*.975,y-h*.145,z+l*.777,w*.047,h*.09,l*.042,r.skull,0x4a4333,-.14,9,5);
    }
    }
    for(const side of [-1,1]){
      if(zuul){
        crest([[side*.71,.53,d.face?.074:.16,.46,.34],[side*1.05,.67,.04,.36,.29],
          [side*1.33,.80,-.11,.22,.17],[side*1.48,.81,-.22,.026,.025]],d.accent,0xcfb68d,13);
        crest([[side*(d.face?.62:.81),-.39,.16,.34,.29],[side*1.13,-.54,.05,.23,.22],
          [side*1.31,-.65,-.08,.13,.12],[side*1.43,-.70,-.15,.018,.027]],d.accent,0xcab48d,10);
      }
    }
    if(!frill) return;
    const frillWidth=w*(curl?1.46:1.62),frillHeight=h*(curl?2.18:2.22),tilt=curl?-.64:-.55,
      fz=z-l*.105,fy=y+h*.83,ca=Math.cos(tilt),sa=Math.sin(tilt);
    s.hide=.41;
    s.oval(0,fy,fz,frillWidth,frillHeight,l*.116,r.skull,
      (t,c,shade,x,yy,zz)=>{
        const u=Math.abs(x/frillWidth),v=((yy-fy)*ca+(zz-fz)*sa)/frillHeight;
        const radius=Math.hypot(u,v),angle=Math.atan2(u,v+.29);
        const rib=.5+.5*Math.sin(angle*26+1.72*Math.sin(radius*7.4));
        const disc=Math.hypot((u-.45)/.29,(v-.47)/.30);
        const border=smooth(.775,.96,radius+.032*rib);
        let col=tint(p[2],d.accent,(.43+.49*rib)*smooth(.21,.74,radius+.29));
        col=tint(col,p[4],smooth(1.10,.83,disc));
        col=tint(col,d.frillEye||p[3],smooth(.82,.36,disc));
        return tint(col,d.frillEdge||p[3],border);
      },tilt,52,30);
    s.hide=.21;
    for(let i=0;i<=10;i++){
      const angle=mix(-1.47,1.47,i/10),sx=Math.sin(angle),up=Math.cos(angle);
      const x=frillWidth*sx,yy=fy+frillHeight*up*ca,zz=fz+frillHeight*up*sa;
      const crown=d.landmark==="six long spikes"?[1,2,4,6,8,9].includes(i):!curl&&(i===3||i===7),size=crown?.91:curl?.40:.24;
      const base=w*(crown?.29:.235), reach=h*size*2.42;
      horn(s,r.skull,[[x*.94,yy-h*.11,zz,base,base*.88],
        [x+sx*reach*.22,yy+up*reach*.29,zz-reach*(curl?.04:.14),base*.83,base*.77],
        [x+sx*reach*.44,yy+up*reach*.67,zz+(curl?.22:-.42)*reach,base*.48,base*.41],
        [x+sx*reach*(curl?.42:.61),yy+up*reach*(curl?.79:1),zz+(curl?.66:-.65)*reach,.001,.001]],
        tint(d.accent,p[4],.34),0xd3c19b,11);
    }
    crest([[0,d.face?-.16:.37,.61,.43,.42],[0,.85,.63,.40,.39],[0,1.31,.67,.30,.31],
      [0,curl?1.88:1.57,.67,.16,.14],[0,curl?2.14:1.76,.66,.016,.022]],
      tint(p[2],d.accent,.43),0xe4c28a,16);
    for(const side of [-1,1]) crest([[side*.73,.53,.34,.26,.25],[side*.91,.78,.36,.21,.20],
      [side*1.03,.96,.40,.13,.13],[side*1.10,1.09,.435,.018,.018]],p[2],p[4],11);
  }
  function backArmor(s,d,r) {
    s.hide=.36;
    const p=d.pigments,steg=d.family==="spike";
    if(steg){
      // Blades transition from flatter dorsal plates to the long paired
      // defensive spines of the hindquarters and tail.
      for(let n=0;n<11;n++){
        const u=n/10,z=mix(d.trunk*.55,-d.tailLength*.94,u),[y,w,h]=outlineAt(d,z),bone=island.spineWeight(d,r,z);
        for(const side of [-1,1]){
          const spike=n>=4,baseX=side*w*(spike?.29:.18),baseY=y+h*(spike?.73:.83);
          const length=d.depth*(spike?.95+.39*Math.sin(u*Math.PI):.59+.46*u);
          const lean=smooth(.38,1,u);
          const root=d.width*(spike?.123:.075),deep=d.width*(spike?.20:.31)*(1.2-.29*u);
          horn(s,bone,[[baseX,baseY,z,root,deep],
            [baseX+side*length*.077,baseY+length*.24,z-length*.068,root*1.09,deep*(spike?.80:1.17)],
            [baseX+side*length*(spike?.26:.14),baseY+length*(.64-.27*lean),z-length*(spike?.34+.24*lean:.15),root*.55,deep*.61],
            [baseX+side*length*(spike?.43+.15*lean:.23),baseY+length*(spike?.92-.55*lean:.93),z-length*(spike?.54+.54*lean:.40),.001,.001]],
            tint(p[2],d.accent,spike?.54:.91),spike?0xf0ce8b:0x452a29,15);
        }
      }
      for(const side of [-1,1]){
        const z=d.trunk*.32,[y,w,h]=outlineAt(d,z),l=d.depth*1.62;
        horn(s,r.body,[[side*w*.78,y+h*.40,z,d.width*.23,d.width*.24],
          [side*(w*.81+l*.35),y+h*.42,z-l*.17,d.width*.18,d.width*.16],
          [side*(w*.83+l*.76),y+h*.46,z-l*.39,d.width*.076,d.width*.079],
          [side*(w*.83+l),y+h*.47,z-l*.65,.001,.001]],d.accent,0xd1bc90,12);
      }
      return;
    }
    for(let n=0;n<14;n++){
      const u=n/13,z=mix(d.trunk*.59,-d.tailLength*.78,u),[y,w,h]=outlineAt(d,z),bone=island.spineWeight(d,r,z);
      for(const side of [-1,1]) for(const row of [0,1,2]){
        if(row===2&&u>.85)continue;
        const theta=.22+row*.535,x=side*w*Math.sin(theta),yy=y+h*Math.cos(theta);
        const lateral=row===2,tail=u>.58;
        const radius=Math.min(w*.41,d.width*.18)*(1+.12*Math.cos(n*5.2+row*2));
        const size=lateral?(tail?2.15:1.94):1.04;
        const tone=tint(p[2],d.accent,.23+.15*Math.sin(n*.9+row));
        // Embed each basal plate into its supporting segment. The keel tapers
        // towards the tail, with longer, outward-directed spines on the flanks.
        s.oval(x*.94,yy-.36*radius,z,radius*1.22,radius*.89,radius*1.55,bone,
          (t,c,v)=>tint(tone,p[3],.57*smooth(.36,-.63,v)),0,11,7);
        horn(s,bone,[[x*.93,yy-radius*.41,z,radius*1.09,radius*1.29],
          [x+side*radius*size*(lateral?.39:.10),yy+radius*size*.42,z-radius*.23,radius*.75,radius*.89],
          [x+side*radius*size*(lateral?1.23:.21),yy+radius*size*.81,z-radius*size*1.2,.001,.001]],
          tone,tint(p[4],0xf8cf91,.64),10);
      }
    }
    const z=-d.tailLength*.933,[y]=outlineAt(d,z),bone=r.tail[2];
    for(const side of [-1,1]) s.oval(side*d.width*.173,y,z,d.width*.318,d.depth*.235,d.tailLength*.110,
      bone,(t,c,v)=>tint(p[3],d.accent,.37+.23*v+.12*c),.05,24,14);
    s.hide=0;
  }
  function filamentCoat(s,d,r) {
    const heavy=d.feathers==="coat",rows=s.distant?(heavy?42:22):heavy?135:d.face?94:62,
      around=s.distant?(heavy?12:7):heavy?30:d.face?19:15,p=d.pigments;
    // Small overlapping tufts follow the skin's local normal. Staggering
    // their roots and angles prevents the long rows from reading as armor.
    const hash=(x,y)=>{const n=Math.sin(x*89.42+y*163.13)*19783.5;return n-Math.floor(n);};
    const tail=-d.tailLength*(heavy?.72:.60),end=mix(d.neck,d.headZ,d.face?.98:heavy?.90:.63);
    const prev=s.hide;
    if(d.face)s.hide=-2;
    for(let i=0;i<rows;i++) for(let j=0;j<around;j++){
      const n=hash(i+1,j+2),m=hash(i+72,j+21),u=(i+.080+.74*n)/rows,z=mix(tail,end,u);
      const theta=mix(heavy?-1.91:d.face?-1.63:-1.27,heavy?1.91:d.face?1.63:1.27,(j+.13+.74*m)/around);
      const sn=Math.sin(theta),cs=Math.cos(theta),[cy,w,h]=outlineAt(d,z),bone=island.spineWeight(d,r,z);
      const width=Math.min(w,d.width)*(heavy?.084:.107)*(.68+.62*n),
        length=d.width*(heavy?.37:.24)*(.67+.66*m);
      const x=w*sn*.982,y=cy+h*cs*.984,raise=length*(.19+.26*n),drift=(m-.5)*length*.36;
      const shoulder=Math.cos(z*5.7/d.width+.91*cs+Math.sin(u*8));
      const root=tint(p[2],p[1],.16+.23*n+.24*(1-cs));
      const tip=tint(root,shoulder>.54?p[4]:p[3],.22+.36*m);
      const a=s.vertex(x-cs*width,y+sn*width,z,root,bone,d.face?-1:0,0);
      const b=s.vertex(x+cs*width,y-sn*width,z,root,bone,1,0);
      const ridge=s.vertex(x+sn*raise*.75+cs*drift*.28,y+cs*raise*.75-sn*drift*.28,z-length*.38,
        tint(root,tip,.4),bone,d.face?0:.5,.40);
      const c=s.vertex(x+sn*raise+cs*drift,y+cs*raise-sn*drift,z-length,tip,bone,d.face?0:.5,1);
      s.indices.push(a,b,ridge,b,c,ridge,c,a,ridge);
    }
    s.hide=prev;
  }
  function plumage(s,d,r){
    const p=d.pigments,tex=[p[2],p[3],d.accent||p[4]];
    filamentCoat(s,d,r);
    if(d.feathers==="coat"){
      // Shorter overlapping vanes at the nape change the profile in motion.
      for(const side of [-1,1])for(let i=0;i<(s.distant?6:15);i++){
        const u=i/(s.distant?6:15),z=mix(d.neck,d.headZ,u),[y,w,h]=outlineAt(d,z);
        const len=d.width*(.38+.12*Math.cos(15*u));
        const bone=island.spineWeight(d,r,z);
        plume(s,bone,[side*w*.53,y+h*.61,z],
          [side*(w+.054),y+h*.89+len*.41,z-len],d.width*.119,[.32,1],tex);
      }
    }
    if(d.feathers==="wing"){
      for (const side of [-1,1]) for(let j=0;j<10;j++){
        const t=j/9,z=mix(-d.tailLength*.66,-d.tailLength*.985,t),[y,w]=outlineAt(d,z),l=d.width*(.48+.50*t);
        plume(s,island.spineWeight(d,r,z),[side*w*.54,y,z],[side*(w*.65+l*(.41+.43*t)),y+l*.09,z-l*1.95],
          l*.23,[1,.31],tex);
      }
    }
  }
  const indominusScutes = window.DinoIsland.createIndominusScutes(mix, outlineAt, smooth, horn, tint);
  const distortusFolds = window.DinoIsland.createDistortusFolds(mix, outlineAt, tint);
  function ornament(s,d,rig) {
    if(d.family==="armor"||d.family==="spike"){backArmor(s,d,rig);return;}
    if(d.family==="alpha"){indominusScutes(s,d,rig);return;}
    if(d.family==="delta"){distortusFolds(s,d,rig);return;}
    if(d.feathers){plumage(s,d,rig);return;}
    if(d.backRidge){
      const rows=[];
      for(let i=0;i<=36;i++){
        const t=i/36,z=mix(-d.tailLength*.405,d.headZ*.894,t);
        const [y,w,h]=outlineAt(d,z),height=d.depth*(.33+.067*Math.sin(9*t))*Math.sin(Math.PI*t)**.59;
        rows.push([0,y+h*.91+height*.43,z,w*.088,height*.57+.14*h,rig.spine(z)]);
      }
      s.hide=.58;
      s.tube(rows,(t,c,v)=>tint(d.pigments[2],d.backRidge,.21+.66*smooth(-.24,.99,v)),16,2,1,true);
      for(let i=0;i<26;i++){
        const t=i/26,z=-d.tailLength*mix(.88,.348,t),[y,w,h]=outlineAt(d,z),b=island.spineWeight(d,rig,z);
        const size=d.depth*(.036+.088*t),base=sz=>y+h+sz*size;
        horn(s,b,[[0,base(-.56),z,size*.32,size*.86],[0,base(.38),z-size*.13,size*.3,size*.7],
          [0,base(1),z-size*.58,.002,.003]],d.pigments[2],d.backRidge,9);
      }
      s.hide=0;return;
    }
    // Small overlapping scutes break the dorsal highlight.
    for (let i=0;i<20;i++) {
      const z=mix(-d.tailLength*.53,d.trunk*.54,i/19),[cy,w,h]=outlineAt(d,z);
      const r=d.width*(.034+.018*Math.sin(i*.7+.5));
      if(z<d.neck*.78 && z>d.tail[0])
        s.oval(0,cy+h*.968,z,r*1.17,r*.96,r*1.94,rig.spine(z),tint(d.pigments[2],d.pigments[4],.23),0,9,6);
    }
  }
  function watershedMarks(s,d,r){
    const {headY:y,headZ:z,headLength:l,headWidth:w,headDepth:h}=d;
    const mark=d.landmark,color=d.accent || d.pigments[4];
    if(mark==="dome" || mark==="nasal arch" || mark==="box skull"){
      const dome=mark==="dome",arch=mark==="nasal arch";
      s.oval(0,y+h*.69,z+l*(arch?.64:.23),w*(dome?1.2:.84),h*(dome?1.55:.68),
        l*(arch?.33:.42),r.skull,color,0,20,12);
    }
    if(mark==="double crest"&&d.face) {
      // Paired, thin longitudinal blades grow from the bridge.
      s.hide=.36;
      for(const sign of [-1,1]) {
        const blade=[[.16,.76,.14],[.235,1.12,.36],[.32,1.22,.42],[.44,1.07,.49],
          [.58,.84,.43],[.69,.64,.272],[.77,.46,.055]].map(([u,v,g])=>
          [sign*w*(.61-u*.4),y+h*v,z+l*u,w*.081,h*g,r.skull]);
        s.tube(blade,(t,c,v)=>tint(tint(pigment(d.pigments[2]),0xbf532b,smooth(-1,.4,v)),
          0xe5ba73,smooth(.62,.99,v)),16,5,.83,true);
      }
      s.hide=0;
    }else if(["brow crests","brow ridges","double crest","five horns","horned frill","nasal horn"].includes(mark)){
      const nasal=mark==="nasal horn",crest=mark==="double crest";
      for(const side of nasal?[0]:[-1,1]){
        const x=side*w*.74,baseZ=z+l*(nasal?.71:.25);
        horn(s,r.skull,[[x,y+h*.58,baseZ,w*.23,l*(crest?.31:.11)],
          [x*1.16,y+h*1.3,baseZ+l*.05,w*.22,l*(crest?.26:.09)],
          [x*1.4,y+h*(crest?1.95:1.8),baseZ+l*.27,.012,.01]],color,d.pigments[4]);
      }
    }
    if(mark==="tall frill" || mark==="five horns" || mark==="horned frill")
      s.oval(0,y+h*1.2,z-.18*l,w*1.7,h*2.85,l*.10,r.skull,color,-.36,22,14);
    if(mark==="paired neck spines" || mark==="dorsal sail" || mark==="raised spine" || mark==="armoured back" || mark==="shoulder spikes"){
      const neck=mark==="paired neck spines",wide=mark==="shoulder spikes",armor=mark==="armoured back";
      for(let i=0;i<11;i++){
        const u=i/10,zz=mix(neck?d.trunk*.34:-d.tailLength*.45,neck?z*.87:d.trunk*.53,u);
        const [cy,rx,ry]=outlineAt(d,zz),length=d.depth*(armor?.17:wide?.82:neck?.95:mark==="dorsal sail"?1.45:.58)*(.30+.70*Math.sin(Math.PI*u));
        for(const side of neck || wide || armor?[-1,1]:[0]){
          const x=side*rx*(wide?.74:.3);
          horn(s,r.spine(zz),[[x,cy+ry*.8,zz,d.width*(armor?.23:.135),d.trunk*.13],
            [x+side*length*.27,cy+ry+length*.62,zz-d.trunk*.03,d.width*.085,d.trunk*(neck?.012:.095)],
            [x+side*length*.68,cy+ry+length,zz-d.trunk*.08,.005,.009]],color,d.pigments[2]);
        }
      }
    }
    if(mark==="tail mace" || mark==="heavy club"){
      const zz=-d.tailLength*.86,[cy]=outlineAt(d,zz);
      s.oval(0,cy,zz,d.width*.78,d.width*.5,d.width*1.36,r.spine(zz),color,0,16,9);
    }
  }
  const cacheByRenderer=new WeakMap();
  const coldTemplates=5,coldBytes=16*1024*1024;
  function trimTemplates(cache){
    let idle=0,bytes=0;
    for(const m of cache.models.values())if(!m.users){idle++;bytes+=m.bytes;}
    for(const [key,m] of cache.models){
      if(idle<=coldTemplates && bytes<=coldBytes)break;
      if(m.users)continue;
      cache.models.delete(key);m.geometry.dispose();bytes-=m.bytes;idle--;
    }
  }
  island.expeditionCacheStats=(T=window.FlightThree)=>{
    const all=Array.from(cacheByRenderer.get(T)?.models.values() || []),cold=all.filter(m=>m.users===0);
    return {templates:all.length,active:all.length-cold.length,idle:cold.length,
      idleBytes:cold.reduce((sum,m)=>sum+m.bytes,0),idleLimit:coldTemplates,byteLimit:coldBytes};
  };
  function template(T,key,data,cache,distant=false) {
    if(distant)key+="-far";
    const shared=cache.models.get(key);
    if(shared){cache.models.delete(key);cache.models.set(key,shared);return shared;}
    const d=skeletonProfile(data),s=new Sculpt(T),rig={legs:[],arms:[]};
    s.distant=distant;
    s.textureScale=clamp(.62/d.width,.84,5.0);
    trunk(s,d,rig);
    if(d.family==="duckbill") duckHead(s,d,rig);
    else if(d.family==="sauropod") sauropodHead(s,d,rig);
    else if(["smallbeak","bird","claw"].includes(d.family)) smallHead(s,d,rig);
    else if(["spike","frill","armor"].includes(d.family)) armoredHead(s,d,rig);
    else if(d.family==="alpha") indominusHead(s,d,rig);
    else if(d.family==="delta") distortusHead(s,d,rig);
    else hunterHead(s,d,rig);
    for(const side of [-1,1]){
      rig.legs.push(makeLeg(s,d,rig,side,false));
      if(!d.biped) rig.legs.push(makeLeg(s,d,rig,side,true));
      if(d.biped||d.family==="delta") rig.arms.push(forearm(s,d,rig,side));
    }
    ornament(s,d,rig);
    watershedMarks(s,d,rig);
    const geometry=s.finish();
    const bytes=Object.values(geometry.attributes).reduce((sum,v)=>sum+v.array.byteLength,geometry.index.array.byteLength);
    const result={geometry,bones:s.bones,rig,d,bytes,users:0};
    cache.models.set(key,result);
    return result;
  }
  // Scan range, scan speed, head bob and tail flexion are independent of
  // travel speed. Two large grazing animals can share a site and move differently.
  function motion(glance,rate,bob,tail) {return {glance,rate,bob,tail};}
  const habits={
    listen:motion(.21,.71,.029,1), step:motion(.10,.58,.024,.77),
    survey:motion(.16,.59,.022,.81), sweep:motion(.14,.44,.017,1.46),
    browse:motion(.14,.66,.047,.84), pluck:motion(.17,1.24,.085,1.1),
    peck:motion(.22,1.72,.077,1.34), reach:motion(.084,.37,.014,.73),
    flank:motion(.23,.60,.030,1.12), call:motion(.15,.75,.041,.96),
    nuzzle:motion(.15,.79,.053,.83), rake:motion(.24,.70,.025,.78),
    dart:motion(.26,1.53,.058,1.38), trail:motion(.19,1.05,.041,1.16),
    rush:motion(.105,.67,.029,.79), pounce:motion(.28,1.52,.064,1.35),
    bow:motion(.11,.61,.052,.78), present:motion(.15,.61,.040,.73),
    ruffle:motion(.18,.71,.035,.94), brace:motion(.115,.52,.027,.71),
    track:motion(.29,.92,.026,1.17), heave:motion(.13,.46,.057,.72)
  };
  island.makeExpeditionCreature=function makeExpeditionCreature(T,key,entry,data,variant=.5) {
    let cache=cacheByRenderer.get(T);
    if(!cache){cache={models:new Map()};cacheByRenderer.set(T,cache);}
    const adaptive=!island.speciesArt[key]&&!entry.fictional;
    let model=template(T,key,data,cache,adaptive);
    const {d,rig:r}=model;
    model.users++;
    let disposed=false;
    const group=new T.Group();group.name=entry.name;
    const tone=Number.isFinite(variant)?clamp(variant,0,1):.5;
    const material=island.animalSkin(T,d,tone);
    material.color.setRGB(.93+tone*.13,.99,1.04-tone*.11);
    const mesh=new T.SkinnedMesh(model.geometry,material);
    mesh.name=entry.name+" skin";mesh.castShadow=true;mesh.receiveShadow=true;
    const bones=model.bones.map(v=>{const b=new T.Bone();b.name=v.name;return b;});
    model.bones.forEach((v,i)=>{
      const p=v.parent<0?null:model.bones[v.parent];
      bones[i].position.set(v.x-(p?.x||0),v.y-(p?.y||0),v.z-(p?.z||0));
      (p?bones[v.parent]:mesh).add(bones[i]);
    });
    const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);
    mesh.boundingSphere=model.geometry.boundingSphere.clone();mesh.boundingSphere.radius*=1.25;group.add(mesh);
    const body=bones[r.body],neck=bones[r.neck],upper=bones[r.upper],head=bones[r.skull],jaw=bones[r.jaw];
    const offsets=r.legs.map(leg=>(leg.side===1?.5:0)+(leg.front?.67:0));
    const {feet,solve,support,setLandGeometry}=island.makeLandFeet(T,mesh,r,d),habit=habits[d.habit];
    const pose=island.makeLandPose(T,d,head,neck,key);
    const weight=clamp(d.hipHeight/4,0,1);
    const pace=d.stride,turnRadius=Math.max(pace*.4,...r.legs.map(l=>Math.hypot(l.ballX,l.ballZ)));
    let ground=null,last=null,gait=tone*.63,locomotion=0,lower=0,lastYaw=0,turnAmount=0,previous="",stateSince=0;
    let lastX=NaN,lastZ=NaN,beltX=0,beltZ=0,headLag=0,run=0;
    function animate(time,speed=0,state="idle",phase=0,terrain) {
      if(state==="stunned"&&previous===state&&last!==null&&time>=last){
        if(feet[0].floor!==undefined)return;
        time=last;
      }
      island.blinkEyes(material,time,phase+tone,state);
      const yaw=terrain?.yaw??group.rotation.y,scale=Math.max(.08,terrain?.scale??group.scale.x),sy=Math.sin(yaw),cy=Math.cos(yaw);
      const getGround=typeof terrain==="function"?terrain:terrain?.ground||ground;
      const originX=terrain?.x??group.position.x,originZ=terrain?.z??group.position.z;
      const dx=originX-lastX,dz=originZ-lastZ;
      const reset=last===null||time<last||!Number.isFinite(lastX)||Math.hypot(dx,dz)>Math.max(1.2,pace*1.5)*scale;
      const dt=reset?0:clamp(time-last,0,.12);
      if(reset){gait=(phase/tau+tone*.63)%1;run=locomotion=0;lower=0;turnAmount=0;headLag=0;beltX=0;beltZ=0;}
      pose.update(state,time,reset);
      const {down,neckDown,push,lift:lookUp,stun}=pose;
      const active=1-Math.max(down,stun);
      if(state!==previous||reset){previous=state;stateSince=time;}
      last=time;lastX=originX;lastZ=originZ;
      const blend=1-Math.exp(-dt*(11-5*weight)),yawSpeed=dt?clamp(angleOf(yaw-lastYaw)/dt,-4,4):0;
      lastYaw=yaw;
      turnAmount+=(yawSpeed-turnAmount)*blend;
      let vx=dt?dx/dt:0,vz=dt?dz/dt:0;
      if(!getGround&&speed>0&&Math.abs(vx)+Math.abs(vz)<.001){vx=sy*speed;vz=cy*speed;beltX+=vx*dt;beltZ+=vz*dt;}
      const x=originX+beltX,z=originZ+beltZ,w=phase+tone*2;
      const footSpeed=Math.max(Math.hypot(vx,vz)/scale,Math.abs(yawSpeed)*turnRadius);
      locomotion+=(clamp(footSpeed/(entry.walkSpeed*.65),0,1)-locomotion)*blend;
      run=mix(run,smooth(entry.walkSpeed,entry.runSpeed,Math.hypot(vx,vz)/scale),blend);
      const stride=pace*(1+run*(d.biped?.38:.16));
      gait=(gait+dt*footSpeed/stride)%1;
      const age=Math.max(0,time-stateSince),wave=Math.sin(gait*tau);
      const breathTime=time*(d.hipHeight<1?2.4:1.78-.79*weight)+w;
      const air=Math.sin(breathTime+.18*Math.sin(breathTime*.55));
      const calm=state==="calm",graze=state==="graze"||state==="feed",warn=state==="warn",
        alarm=warn||state==="alert"||state==="chase"||state==="stalk",escape=state==="retreat"||state==="flee";
      if(warn||state==="defend")pose.guard=smooth(0,warn?.37:.26,age);
      const brace=entry.predator?pose.guard:0,defend=entry.predator?0:pose.guard;
      const attack=state==="bite"||state==="strike"?Math.sin(Math.PI*clamp(age/(d.habit==="pounce"?.31:d.habit==="heave"?.56:.42),0,1)):0;
      const recoil=state==="recover"?(1-smooth(0,.55,age)):0;
      const flinch=state==="flinch"?Math.sin(Math.PI*clamp(age/.48,0,1)):0;
      const reach=d.family==="sauropod"?Math.min(.31,(d.headY-d.headDepth)/(d.headZ-d.neck+d.headLength)*.62):
        d.family==="duckbill"||d.family==="bird"?.54:.38;
      const low=calm?reach*.58:graze?reach:state==="stalk"?.105:alarm?-.11:escape?-.15:0;
      // A feeding animal occasionally holds a high, tilted listening pose.
      // The neck starts the turn and the crest follows a fraction later.
      const listening=d.habit==="listen";
      const pause=graze||state==="idle"?smooth(.55,.95,Math.sin(time*(listening?1.06:.77-.25*weight)+w)):0;
      const inspect=pause*(listening?.27:.10);
      lower+=((low*(1-pause)-inspect)*(1-lookUp)*(1-neckDown)-lower)*blend;
      const dart=d.habit==="dart"||d.habit==="pounce"||d.habit==="peck";
      const scan=time*habit.rate+w*1.3;
      const raw=Math.sin(scan+.36*Math.sin(scan*.69)),glance=dart||d.habit==="track"?Math.tanh(raw*3.45):raw;
      const browseNod=(graze?.92:.36)*habit.bob*Math.sin(time*(habit.rate*1.8)+w)*active*(1-pause);
      const heavy=d.habit==="heave",weaponHead=d.family==="frill"||d.habit==="rush";
      const defenseHead=weaponHead?.39:d.family==="sauropod"?-.095:.12;
      const alertShift=d.habit==="rush"?.29:d.habit==="pounce"?.17:d.habit==="track"?-.19:heavy?.21:-.15;
      const crouch=d.kneelDrop??(pose.archive?.22:d.family==="spike"?.285:d.biped?.33:.36);
      const side=tone>.5?1:-1,limp=pose.hurt*(.55+.45*wave*side*locomotion);
      const sink=d.hipHeight*(brace*(heavy?.083:.062)+defend*.063+recoil*.036+down*crouch+flinch*.053+stun*.12+limp*.061);
      body.scale.set(1+air*(.015+.011*down),1+air*(.010+.014*down),1);
      body.position.x=d.width*(-locomotion*(d.biped?.085:.046)*wave*active+limp*side*.074);
      body.position.y=d.hipHeight-sink+d.hipHeight*((heavy?.024:.016+run*.011)*locomotion*Math.sin(gait*tau*2)*active+.012*down*air);
      body.position.z=d.hip[0]+d.width*(attack*(d.habit==="pounce"?.58:.36)-brace*.12-recoil*.12);
      body.rotation.x=.066*attack-.037*brace+.015*down-push*.055+.074*stun+run*.029;
      body.rotation.y=locomotion*(d.biped?.028:.019)*Math.sin(gait*tau-.66)*active;
      body.rotation.z=.028*locomotion*wave-.031*turnAmount+(flinch*.104+down*.095+limp*.077)*side;
      const stepPitch=heavy?.076*locomotion*Math.sin(gait*tau*2-.91):0;
      headLag+=(stepPitch-headLag)*(1-Math.exp(-dt*(heavy?4.1:9)));
      neck.rotation.x=lower+browseNod+brace*alertShift+attack*(d.habit==="pounce"?-.15:.19)
        -recoil*.115+defend*defenseHead-flinch*.13+neckDown*(reach*.90-.038*air)+headLag-lookUp*.146+stun*.255;
      upper.rotation.x=lower*.27+.013*air+attack*.073+defend*defenseHead*.28;
      neck.scale.z=1+attack*(heavy?.20:.13)-brace*.043;
      head.rotation.x=lower*.28+habit.bob*(.45*Math.sin(time*habit.rate*2.1+w)+.69*locomotion*Math.sin(gait*tau))
        +attack*.19+brace*(weaponHead?.10:-.04)+recoil*.075+headLag*.55-lookUp*.06+stun*.10+limp*.125;
      neck.rotation.y=habit.glance*.30*Math.sin(scan+.24)*active+turnAmount*(heavy?.054:.096)+neckDown*.28;
      upper.rotation.y=habit.glance*.18*Math.sin(scan+.10)*active+turnAmount*.034;
      head.rotation.y=habit.glance*glance*(calm?.49:alarm?.59:1)*active+turnAmount*(heavy?.058:.15)-flinch*.21;
      head.rotation.z=(listening?.065+pause*.155:dart?.082:.026)*Math.sin(time*habit.rate*.70+w)*active
        -turnAmount*.045-body.rotation.z*.55+stun*.27+neckDown*.11;
      jaw.rotation.x=(heavy?.12:entry.predator?.033:.006)+(graze?.046:.010)*(1+Math.sin(time*(graze?3.75:1.25)+w))*active*(1-pause)*(1-lookUp)
        +brace*(heavy?.32:.22)+attack*(heavy?.74:.48)+recoil*.07+stun*.16+down*(.029+.024*air);
      if(d.habit==="call"&&!calm&&!graze) jaw.rotation.x+=.089*smooth(.72,.99,raw)*active;
      if(d.habit==="nuzzle"||d.habit==="pluck"||d.habit==="peck"){
        neck.rotation.x+=habit.bob*(1+Math.sin(time*habit.rate*.72+w))*(graze?1.5:.46)*active*(1-pause);
      }
      if(d.habit==="rake"&&graze) upper.rotation.y+=.13*Math.sin(time*.77+w);
      if(d.habit==="reach"&&!graze) upper.rotation.x-=.057*(1+Math.sin(time*.38+w))*active;
      if(d.family==="frill"&&defend) head.rotation.y*=.20;
      // A short attention shift followed by a slower neck catch-up. Stop
      // applying it during a reaction, before resolving the muzzle and feet.
      if(d.display){
        const [rate,tilt,chew]=d.display;
        const watch=active*(1-lookUp)*(1-locomotion*.86)*(alarm||escape||defend||attack?0:1);
        const beat=time*rate*(.93+.14*tone)+w;
        const turn=smooth(.49,.94,Math.sin(beat))*Math.tanh(3*Math.cos(.47*beat+w));
        const catchUp=smooth(.49,.94,Math.sin(beat-.31))*Math.tanh(3*Math.cos(.47*beat+w));
        head.rotation.y+=watch*(turn*.18-.09*catchUp);
        head.rotation.z+=watch*turn*tilt;
        upper.rotation.y+=watch*catchUp*.092;
        neck.rotation.x-=watch*Math.abs(turn)*(.028+.06*Math.abs(tilt));
        const bite=watch*(graze?1:.45)*smooth(.15,.78,Math.cos(beat*.78+w));
        jaw.rotation.x+=bite*chew*(.5+.5*Math.sin(beat*5.7));
        jaw.rotation.y=entry.predator?0:bite*.029*Math.sin(beat*5.7+.8);
        // Each resting gesture starts at a different point in the animal's
        // breathing cycle. Let the head lead a longer, slower neck motion.
        const rest=watch*(graze||calm?0:1);
        const lift=rest*smooth(.19,.94,Math.cos(beat+w));
        const nod=rest*smooth(.38,.96,Math.cos(beat+w-.43));
        if(d.habit==="bow"||d.habit==="present"){
          const bow=d.habit==="bow";
          upper.rotation.x+=lift*(bow?.115:-.061);
          head.rotation.x+=nod*(bow?.075:-.12);
          head.rotation.y+=nod*(bow?-.122:.18);
        }else if(d.habit==="nuzzle"){
          neck.rotation.x+=lift*.086;
          head.rotation.y+=nod*.19;
          head.rotation.z-=lift*.114;
        }else if(d.habit==="sweep"||d.habit==="rake"){
          neck.rotation.y+=lift*(d.habit==="rake"?.07:.118);
          upper.rotation.y-=nod*.071;
          head.rotation.x+=nod*.117;
        }else if(d.habit==="reach"){
          neck.rotation.x-=lift*.098;
          upper.rotation.x+=nod*.043;
          head.rotation.y-=nod*.195;
          jaw.rotation.x+=nod*.108;
        }else if(d.habit==="trail"||d.habit==="dart"){
          head.rotation.y+=rest*.136*Math.sin(beat*2.4)*Math.abs(turn);
          upper.rotation.x-=lift*.075;
          jaw.rotation.x+=nod*.074;
        }else if(d.habit==="call"){
          upper.rotation.x-=lift*.071;
          jaw.rotation.x+=nod*.186;
        }else if(d.habit==="step"||d.habit==="pluck"){
          head.rotation.x+=lift*.108;
          jaw.rotation.x+=nod*(.092+.066*Math.cos(beat*8.));
          head.rotation.z+=nod*.086;
        }else if(d.habit==="flank"||d.habit==="track"){
          neck.rotation.y-=lift*.12;
          head.rotation.y-=nod*.115;
        }
      }
      for(let i=0;i<r.tail.length;i++){
        const t=bones[r.tail[i]];t.rotation.y=habit.tail*active*((.025+i*.027)*Math.sin(time*(calm?.48:.74)+w-i*.57)
          +locomotion*(.034+i*.020)*Math.sin(gait*tau-i*.48))-turnAmount*(.068+i*.012);
        if(state==="defend"&&(d.family==="spike"||d.family==="armor")) t.rotation.y+=
          Math.sin(Math.PI*2*clamp(age/(d.family==="spike"?1.21:.85),0,1))*(.27+i*.09);
        t.rotation.x=.012*Math.sin(time*.61+w-i*.6)-attack*(.04+i*.016)+brace*.032+push*.025-stun*.072;
      }
      for(const arm of r.arms){
        const side=arm.side,osc=wave*side;
        // Carry scythe claws forward, high enough to clear a rising slope.
        const raise=d.feathers==="wing"?.085:d.family==="claw"&&d.arm>.94?.57:d.arm>1?.29:d.arm>.8?.14:0;
        const pluck=d.habit==="pluck"?(.046+.096*Math.max(0,Math.sin(time*1.95+w+side)))*(graze?1.5:1):0;
        const inner=heavy?.091*Math.sin(time*1.9+w+side*1.4):0;
        const grasp=d.habit==="track"?.106*(.5+.5*Math.sin(time*.89+w+side*1.1)):0;
        bones[arm.upper].rotation.x=-raise+.093*locomotion*osc-pluck+inner-grasp
          -brace*.16-attack*(d.habit==="track"?.35:.25)+(calm&&d.habit==="track"?.16:0);
        bones[arm.upper].rotation.z=side*(.028+brace*.14+attack*(d.habit==="pounce"?.52:.18)+defend*.07+down*(d.feathers==="wing"?.74:.31));
        bones[arm.lower].rotation.x=.072*locomotion*osc+pluck*.93-grasp*.79+inner*.52-down*(d.family==="claw"?.48:.08);
        bones[arm.hand].rotation.y=side*(-grasp*.94+pluck*.90+brace*.13+attack*.22);
      }
      const base=getGround?getGround(x,z):group.position.y;
      const sx=getGround?clamp((getGround(x+cy*d.width*scale,z-sy*d.width*scale)-getGround(x-cy*d.width*scale,z+sy*d.width*scale))/(2*d.width*scale),-.54,.54):0;
      const sz=getGround?clamp((getGround(x+sy*pace*scale,z+cy*pace*scale)-getGround(x-sy*pace*scale,z-cy*pace*scale))/(2*pace*scale),-.54,.54):0;
      body.rotation.x-=Math.atan(sz)*.79;body.rotation.z+=Math.atan(sx)*.73;body.position.y+=sz*d.hip[0];
      if(!entry.predator&&(down||graze||defend||calm))pose.clearMuzzle(getGround,base,scale);
      for(let i=0;i<feet.length;i++){
        const foot=feet[i],l=foot.l,stance=(gait+offsets[i])%1<.62;
        const restZ=l.ballZ+l.side*l.h*(l.front?-.019:.028);
        const homeX=x+(cy*l.ballX+sy*restZ)*scale,homeZ=z+(cy*restZ-sy*l.ballX)*scale;
        if(reset||state==="stunned"){foot.x=homeX;foot.z=homeZ;foot.yaw=yaw;foot.progress=1;foot.stance=stance;}
        const error=Math.hypot(foot.x-homeX,foot.z-homeZ)/scale;
        const settle=footSpeed<.012&&error>pace*.145&&feet.every(other=>other.progress>=1);
        const supported=feet.every(other=>other.l.front!==l.front||other.progress>=1);
        if(!reset&&supported&&foot.progress>=1&&((foot.stance&&!stance)||error>stride*.47||settle)){
          foot.fromX=foot.x;foot.fromZ=foot.z;foot.fromYaw=foot.yaw;foot.progress=0;
          foot.duration=clamp(.38*stride/Math.max(.015,footSpeed),.05,.31+.45*weight);
          const ahead=foot.duration*(1.64-(l.side===side?.22*pose.hurt:0)),next=yaw+clamp(yawSpeed*ahead,-.62,.62);
          foot.toX=x+vx*ahead+(Math.cos(next)*l.ballX+Math.sin(next)*restZ)*scale;
          foot.toZ=z+vz*ahead+(Math.cos(next)*restZ-Math.sin(next)*l.ballX)*scale;foot.toYaw=next;
        }
        foot.stance=stance;let lift=0;
        const swing=foot.progress<1;
        if(swing){
          foot.progress=Math.min(1,foot.progress+dt/foot.duration);
          const u=smooth(.14,.86,foot.progress);
          foot.x=mix(foot.fromX,foot.toX,u);foot.z=mix(foot.fromZ,foot.toZ,u);
          foot.yaw=foot.fromYaw+angleOf(foot.toYaw-foot.fromYaw)*u;
          lift=Math.sin(Math.PI*foot.progress)**1.45*l.h*(d.biped?.113+run*.053:.078+run*.022);
        }
        const rollOff=(d.toeRoll??(d.biped?.19:.08))*Math.sin(foot.progress*tau)*Math.sin(foot.progress*Math.PI);
        if(reset||state==="stunned"||swing||foot.floor===undefined||!getGround){
          foot.floor=getGround?getGround(foot.x,foot.z):base;
          const sample=l.h*(d.biped?.18:.12)*scale,ss=Math.sin(foot.yaw),cc=Math.cos(foot.yaw);
          foot.pitch=getGround?-Math.atan(clamp((getGround(foot.x+ss*sample,foot.z+cc*sample)-foot.floor)/sample,-.60,.60)):0;
          foot.roll=getGround?Math.atan(clamp((getGround(foot.x+cc*sample,foot.z-ss*sample)-foot.floor)/sample,-.60,.60)):0;
          foot.pad=l.ballY*Math.sqrt(1+Math.tan(foot.pitch)**2+Math.tan(foot.roll)**2);
          support(foot,getGround,scale,rollOff);
        }
        const wx=(foot.x-x)/scale,wz=(foot.z-z)/scale;
        if(d.habit==="step"&&l.front&&l.side===1&&locomotion<.12&&(state==="idle"||state==="graze")&&!lookUp&&!down){
          lift+=l.h*.22*smooth(.78,.98,Math.sin(time*1.07+w));
        }
        const frontLift=l.front?push*.055*(l.z-d.hip[0]):0;
        bones[l.hip].position.x=l.x+body.position.x+(l.z-d.hip[0])*body.rotation.y;
        bones[l.hip].position.z=l.z-l.x*body.rotation.y;
        const slope=Math.min(1,12*Math.hypot(foot.pitch,foot.roll));
        const offset=mesh.userData.archiveSource?(d.padOffset??0)*slope:0;
        solve(foot,cy*wx-sy*wz,(foot.floor-base)/scale+foot.pad+lift+offset,sy*wx+cy*wz,angleOf(foot.yaw-yaw),
          foot.pitch+rollOff,foot.roll,l.h+sx*l.x+sz*l.z+(body.position.y-d.hipHeight-sz*d.hip[0])+frontLift);
      }
    }
    animate(0,0,"idle");
    function setViewDistance(distance,quality){
      const near=distance<(quality==="low"?14:quality==="high"?45:31)+(mesh.userData.originalDetail?5:0);
      if(disposed||near===!!mesh.userData.originalDetail)return;
      const next=template(T,key,data,cache,!near);
      next.users++;model.users--;model=next;
      mesh.geometry=model.geometry;mesh.userData.originalDetail=near;
      mesh.boundingBox=null;mesh.boundingSphere=model.geometry.boundingSphere.clone();
      mesh.boundingSphere.radius*=1.25;
      trimTemplates(cache);
    }
    return {group,mesh,animate,setLandGeometry,setViewDistance:adaptive?setViewDistance:undefined,
      setGroundSampler(fn){ground=fn;last=null;},dispose(){
      if(disposed)return;
      disposed=true;skeleton.dispose();material.dispose();model.users--;trimTemplates(cache);
    }};
  };
})();
