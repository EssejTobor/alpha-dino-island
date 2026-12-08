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
        if (k===rings) break;
        for (let j=0;j<sides;j++) {
          const a=start+k*(sides+1)+j,b=a+sides+1;
          this.indices.push(a,a+1,b, a+1,b+1,b);
        }
      }
    }
    oval(x,y,z,rx,ry,rz,bone,paint,tilt=0,sides=12,rings=8) {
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
  function eye(s,bone,side,x,y,z,rx,ry,rz,pal) {
    s.oval(side*x,y,z,rx,ry*1.18,rz*1.23,bone,tint(pal[3],0x302c25,.60),-.13,14,7);
    s.oval(side*(x+rx*.64),y+.02*ry,z,rx*.67,ry*.83,rz*.78,bone,0xcf9a40,0,14,7);
    s.oval(side*(x+rx*1.11),y,z+.05*rz,rx*.36,ry*.62,rz*.38,bone,0x262723,0,12,7);
    s.oval(side*(x+rx*1.41),y+.24*ry,z+.17*rz,rx*.08,ry*.145,rz*.105,bone,0xfff1bc,0,8,5);
  }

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
      [ballX,ballY,ballZ,thick*(predator?.37:.58),thick*(predator?.42:.64),ball]
    ],legPaint,16,3);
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
      s.oval(ballX,ballY*.64,ballZ+wide*.17,wide,ballY*.65,toeDepth,ball,tint(c[1],c[3],.32),0,14,8);
      const knuckle=d.family==="delta"&&front;
      const count=knuckle?4:pillar?(front?1:3):3;
      for (let n=0;n<count;n++) {
        const toe=count===1 ? -side*.50 : n-(count-1)/2;
        if(knuckle){
          const ex=ballX+toe*wide*.63,ez=ballZ+toeDepth*(1.71-.25*Math.abs(toe));
          s.tube(rowsWithBone([[ballX+toe*wide*.36,ballY*.85,ballZ+wide*.23,wide*.28,wide*.33],
            [mix(ballX,ex,.75),ballY*.80,mix(ballZ,ez,.65),wide*.26,wide*.28],
            [ex,ballY*.38,ez,wide*.212,wide*.22],
            [ex+toe*wide*.025,ballY*.24,ez-wide*.13,wide*.15,wide*.15]],ball),tint(c[1],c[3],.37),10,2);
          horn(s,ball,[[ex,ballY*.23,ez-wide*.10,wide*.13,wide*.12],
            [ex+toe*wide*.02,ballY*.235,ez-wide*.29,wide*.073,wide*.076],
            [ex+toe*wide*.03,ballY*.43,ez-wide*.39,.001,.001]],0x9d9377,0x544f44,8);
        } else s.oval(ballX+toe*wide*.53,ballY*.43,ballZ+toeDepth*(.88-.14*Math.abs(toe)),
          wide*(pillar?.20:.25),ballY*.31,toeDepth*.35,ball,0xab9c79,.24,9,6);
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

  function plume(s,bone,base,tip,width,flat,tones) {
    const rows=[];
    for (const [t,size] of [[0,.04],[.20,.67],[.45,1],[.69,.85],[.88,.48],[1,.018]]) {
      rows.push([mix(base[0],tip[0],t),mix(base[1],tip[1],t)+width*.16*Math.sin(t*Math.PI),
        mix(base[2],tip[2],t),width*flat[0]*size,width*flat[1]*size,bone]);
    }
    s.tube(rows,(t,u,v)=>tint(tint(tones[0],tones[1],smooth(.3,1,t)),tones[2],smooth(.79,.99,Math.abs(u))*.46),8,1);
  }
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
    const thick=d.width*(d.family==="hunter"?.25:d.family==="raptor"?.265:d.family==="alpha"?.33:delta?.265:.26);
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
        plume(s,t<.5?lower:hand,b,end,length*.069,[.16,1],tones);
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
  function makeSkinTexture(T) {
    // Tiled cellular height field gives the surface shallow, irregular pebbles.
    const n=128,cells=14,features=[],albedo=new Uint8Array(n*n*4),height=new Uint8Array(n*n*4);
    const rand=(x,y)=>{const v=Math.sin(x*91.23+y*37.11+4.7)*19493.13;return v-Math.floor(v);};
    for (let j=0;j<cells;j++) for (let i=0;i<cells;i++)
      features.push([.18+.64*rand(i,j),.17+.66*rand(i+41,j-29)]);
    for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
      const fx=x/n*cells,fy=y/n*cells, ix=Math.floor(fx),iy=Math.floor(fy);
      let nearest=4,next=5;
      for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++) {
        const xx=ix+dx,yy=iy+dy,point=features[((yy+cells)%cells)*cells+(xx+cells)%cells];
        const distance=(xx+point[0]-fx)**2+(yy+point[1]-fy)**2;
        if (distance<nearest) {next=nearest;nearest=distance;} else if(distance<next) next=distance;
      }
      const edge=smooth(.025,.38,Math.sqrt(next)-Math.sqrt(nearest));
      const p=(x+y*n)*4;
      const mottling=6*Math.sin(tau*x/n*2+.6*Math.sin(tau*y/n*3))+4*Math.sin(tau*(x+y)/n*3);
      const m=207+35*edge+9*rand(x,y)+mottling,b=67+120*edge+32*rand(y+12,x);
      for (let k=0;k<3;k++) {albedo[p+k]=m;height[p+k]=b;}
      albedo[p+3]=height[p+3]=255;
    }
    function texture(bytes) {
      const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);
      t.wrapS=t.wrapT=T.RepeatWrapping; t.magFilter=T.LinearFilter;
      t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
      return t;
    }
    const color=texture(albedo); color.colorSpace=T.SRGBColorSpace;
    return {color,bump:texture(height)};
  }
  const angleOf=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function groundContacts(T,bones,rig) {
    const feet=rig.legs.map(l=>{
      const a=bones[l.knee].position.clone(),b=bones[l.hock].position.clone(),axis=a.clone().add(b).normalize();
      return {l,thigh:a.length(),shin:b.length(),pole:a.clone().addScaledVector(axis,-a.dot(axis)).normalize(),
        bindUpper:a.normalize(),bindLower:b.normalize(),x:0,z:0,yaw:0,progress:1,stance:true};
    });
    const ankle=new T.Vector3(),axis=new T.Vector3(),knee=new T.Vector3(),v=new T.Vector3(),
      lowerRot=new T.Quaternion(),soleRot=new T.Quaternion(),angles=new T.Euler(0,0,0,"YXZ");
    function solve(f,x,y,z,yaw,pitch,roll,hipY) {
      const l=f.l,hip=bones[l.hip],a=f.thigh,b=f.shin;
      soleRot.setFromEuler(angles.set(pitch,yaw,roll,"YXZ"));
      ankle.copy(bones[l.ball].position).applyQuaternion(soleRot).multiplyScalar(-1);
      ankle.x+=x;ankle.y+=y;ankle.z+=z;
      const max=(a+b)*.997,flat=(ankle.x-l.x)**2+(ankle.z-l.z)**2;
      hip.position.y=Math.min(hipY,ankle.y+Math.sqrt(Math.max(0,max*max-flat)));
      axis.subVectors(ankle,hip.position);
      const dist=clamp(axis.length(),Math.abs(a-b)+.00001,max);axis.normalize();
      const along=(a*a+dist*dist-b*b)/(2*dist);
      knee.copy(f.pole).addScaledVector(axis,-f.pole.dot(axis)).normalize()
        .multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along))).addScaledVector(axis,along);
      hip.quaternion.setFromUnitVectors(f.bindUpper,v.copy(knee).normalize());
      lowerRot.setFromUnitVectors(f.bindLower,v.copy(axis).multiplyScalar(dist).sub(knee).normalize());
      bones[l.knee].quaternion.copy(hip.quaternion).invert().multiply(lowerRot);
      bones[l.hock].quaternion.copy(lowerRot).invert().multiply(soleRot);
    }
    return {feet,solve};
  }
  function fieldMarks(material,d,tone) {
    // Shader-space detail follows unposed skin coordinates through each joint.
    material.onBeforeCompile=shader=>{
      shader.uniforms.markSettings={value:{x:d.width,y:d.bands,z:tone*2.7,
        w:d.family==="armor"||d.family==="sauropod"||d.family==="frill"?.75:.20}};
      shader.uniforms.markStrength={value:d.family==="alpha"?.27:d.family==="delta"?.51:1};
      shader.vertexShader=shader.vertexShader.replace("#include <common>",
        "#include <common>\nattribute float hideWeight; varying float pigmentMask; varying vec3 pigmentPoint;")
        .replace("#include <begin_vertex>","#include <begin_vertex>\npigmentMask=hideWeight; pigmentPoint=position;");
      shader.fragmentShader=shader.fragmentShader.replace("#include <common>",
        "#include <common>\nuniform vec4 markSettings; uniform float markStrength; varying float pigmentMask; varying vec3 pigmentPoint;")
        .replace("#include <color_fragment>",[
          "#include <color_fragment>",
          "vec3 pt=pigmentPoint/markSettings.x;",
          "float phase=pt.z*(2.1+.39*markSettings.y)+pt.y*1.36+1.28*sin(pt.y*1.98+pt.z*.72+markSettings.z);",
          "float bars=sin(phase+.38*sin(phase*1.74));",
          "float spots=sin(pt.z*3.72+.84*cos(pt.y*2.89))*cos(pt.y*2.84+.87*sin(pt.z*2.23));",
          "float field=mix(bars,spots,markSettings.w);",
          "float torn=.39+.61*smoothstep(-.71,.67,cos(pt.y*2.19-pt.z*1.29+.38*sin(pt.z*3.0)));",
          "float mask=pigmentMask*torn*markStrength;",
          "diffuseColor.rgb*=mix(vec3(1.),vec3(.37,.44,.40),mask*smoothstep(.18,.70,field)*.83);",
          "diffuseColor.rgb+=vec3(.048,.044,.030)*mask*smoothstep(-.31,-.04,field)*(1.-smoothstep(.01,.25,field));"
        ].join("\n"));
    };
    material.customProgramCacheKey=()=>"expedition-dermis";
  }
  function skeletonProfile(spec) {
    const d={...spec};
    const {tail:t,hipHeight:h,width:w,depth:r,trunk:b,shoulder:c,headZ:z,headY:y,tipY}=d;
    const neck=b*(d.family==="delta"?.67:.53), low=d.family==="armor" || d.family==="spike";
    const longNeck=d.family==="sauropod",nr=d.family==="delta"?.64:d.family==="alpha"?.53:longNeck?(d.landmark==="arched neck"?.37:.295):low?.34:d.family==="bird"||d.family==="claw"?.24:.41;
    d.hip=[-b*.21,h,w*.70];d.fore=[b*.33,c,w*(low?.72:.67)];
    d.neck=neck; d.skull=[z,y,d.headLength,d.headWidth,d.headDepth];
    d.tailLength=t;d.tail=[-b*.48,-t*.56,-t*.79];
    const neckMid=mix(neck,z,.53),neckArch=longNeck?(d.landmark==="arched neck"?.27:.11):d.family==="duckbill"?-.09:0;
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
    s.tube(d.outline.map(([z,y,rx,ry])=>[0,y,z,rx,ry,spine(z)]),skinPaint(d),24,4);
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
  function duckHead(s,d,rig) {
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d, {tube,crest}=skullTools(s,d,rig);
    const pal=d.pigments,bill=d.landmark==="wide bill"?1.25:d.landmark==="thumb spike"?.68:.88;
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
    if(d.landmark==="swept crest") {
      crest([[0,.67,.39,.48,.53],[0,.99,.33,.55,.54],[0,1.34,.17,.47,.49],
        [0,1.66,-.10,.36,.39],[0,1.92,-.44,.31,.31],[0,2.06,-.76,.28,.27],
        [0,2.06,-.98,.22,.22],[0,2.01,-1.05,.04,.05]],d.accent,pal[2],20);
      for (const side of [-1,1]) crest([[side*.28,.94,.32,.12,.10],[side*.32,1.36,.12,.096,.10],
        [side*.23,1.72,-.17,.07,.073],[side*.18,1.94,-.48,.066,.063],[side*.12,2.06,-.83,.025,.03]],
        0xdec58c,d.accent,8);
    } else if(d.landmark==="hatchet crest") {
      // A tall, thin blade projects forward. A separate caudal prong gives
      // Lambeosaurus a broken profile next to the tubular Parasaurolophus.
      crest([[0,.74,.22,.47,.40],[0,1.13,.23,.52,.53],[0,1.60,.22,.43,.61],
        [0,1.99,.28,.37,.66],[0,2.22,.40,.25,.49],[0,2.28,.53,.025,.08]],d.accent,pal[2],18);
      crest([[0,1.05,.17,.37,.32],[0,1.18,.02,.34,.31],[0,1.39,-.18,.25,.24],
        [0,1.47,-.36,.14,.12],[0,1.53,-.47,.019,.025]],d.accent,pal[2],14);
    } else if(d.landmark==="helmet crest") {
      s.oval(0,y+h*.98,z+l*.18,w*.47,h*.99,l*.33,rig.skull,d.accent,-.14,22,14);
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
    if(d.landmark==="nose horn")crest([[0,.46,.74,.26,.20],[0,1.01,.74,.22,.16],[0,1.51,.70,.03,.02]],d.accent,0xe4c793,12);
    if(d.landmark==="median horn"){
      crest([[0,.74,.43,.52,.37],[0,1.05,.42,.49,.35],[0,1.39,.40,.35,.252],
        [0,1.59,.36,.18,.14],[0,1.70,.32,.021,.022]],d.accent,0xc2a777,14);
    } else if(blade||long||d.feathers==="coat"){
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
  function indominusHead(s,d,r) {
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d,{tube,crest}=skullTools(s,d,r),p=d.pigments;
    const skullPaint=(t,cs,v,xv,yv,zv)=>{
      const u=(zv-z)/l,yy=(yv-y)/h;
      function hollow(uc,yc,rx,ry){return 1-smooth(.31,1.05,Math.hypot((u-uc)/rx,(yy-yc)/ry));}
      const fenestra=Math.max(hollow(.081,.01,.081,.43),hollow(.411,.04,.133,.47),hollow(.602,.06,.082,.30));
      let c=tint(p[1],p[2],smooth(.08,.89,v)*.41);
      c=tint(c,p[0],.39*smooth(-.08,-.74,v));
      return tint(c,0x39453f,fenestra*smooth(.39,.79,Math.abs(cs))*.96);
    };
    s.hide=.65;
    tube([[0,-.01,-.15,.38,.43],[0,.045,-.03,.78,.80],[0,.17,.095,.98,1.06],
      [0,.18,.20,1.07,1.07],[0,.08,.31,.99,.89],[0,.035,.43,.82,.73],
      [0,.044,.57,.71,.655],[0,.054,.72,.65,.65],[0,.12,.835,.66,.69],
      [0,.10,.935,.612,.632],[0,.039,.992,.48,.52],[0,-.075,1.012,.28,.26],[0,-.1,1.015,.024,.03]],
      r.skull,skullPaint,32,5,.73,true);
    s.hide=0;filmJaw(s,d,r,false);
    for(const side of [-1,1]){
      // A deep orbital shelf and two facial openings give the head its
      // three upright bars, a feature of the 2015 film model.
      s.oval(side*w*.995,y+h*.29,z+l*.224,w*.087,h*.325,l*.085,r.skull,0x57605b,-.23,15,9);
      eye(s,r.skull,side,w*1.059,y+h*.32,z+l*.229,w*.072,h*.148,l*.043,p);
      crest([[side*.82,.53,.07,.165,.19],[side*1.00,.76,.154,.23,.26],
        [side*1.08,.76,.22,.225,.247],[side*1.014,.60,.30,.18,.18],[side*.88,.36,.35,.06,.13]],
        0xbcc3b3,0x88978c,13);
      crest([[side*.85,.68,.19,.26,.25],[side*1.01,.99,.13,.26,.22],
        [side*1.13,1.18,.042,.18,.17],[side*1.22,1.33,-.04,.052,.068],
        [side*1.24,1.35,-.07,.016,.024]],p[1],0x88968b,12);
      crest([[side*.93,.40,.32,.093,.076],[side*.94,.16,.35,.094,.084],
        [side*.88,-.14,.36,.08,.081],[side*.83,-.45,.40,.057,.068]],p[1],p[0],9);
      crest([[side*.77,.39,.52,.06,.07],[side*.79,.12,.54,.063,.071],[side*.78,-.26,.56,.052,.064],
        [side*.72,-.39,.60,.020,.035]],p[1],p[0],9);
      s.oval(side*w*.608,y+h*.33,z+l*.885,w*.064,h*.115,l*.057,r.skull,0x90998c,-.24,13,7);
      s.oval(side*w*.644,y+h*.336,z+l*.889,w*.041,h*.072,l*.047,r.skull,0x465046,-.24,13,7);
      for(let j=0;j<8;j++){
        const u=j/7,zz=.024+u*.40,yy=.62+.27*Math.sin(u*Math.PI),xx=.66+.17*Math.sin(u*Math.PI);
        crest([[side*xx,yy,zz,.15,.13],[side*(xx+.09),yy+.17,zz-.012,.14,.105],
          [side*(xx+.20),yy+.32,zz-.052,.069,.060],[side*(xx+.27),yy+.36,zz-.079,.012,.011]],
          tint(p[1],p[2],u*.49),0x828a7f,8);
      }
      for(let j=0;j<5;j++){
        const u=j/4,xx=.79+.13*u,yy=.15+.35*u,zz=.05-.14*u;
        crest([[side*xx,yy,zz,.039,.049],[side*(xx+.11),yy+.18,zz-.087,.027,.031],
          [side*(xx+.26),yy+.46,zz-.23,.006,.006]],0x9da69b,0x656f67,7);
      }
    }
  }
  function distortusHead(s,d,r) {
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d,{tube,crest}=skullTools(s,d,r),p=d.pigments;
    s.hide=.63;
    tube([[0,-.12,-.18,.52,.56],[0,-.025,-.035,.93,.87],[0,.03,.12,1.13,1.00],
      [.025,.06,.27,1.14,.83],[.037,.014,.44,1.005,.72],[.045,-.02,.63,.88,.63],
      [.035,.04,.78,.843,.65],[.01,.06,.90,.84,.655],[0,.005,.975,.707,.56],
      [-.013,-.065,1.01,.39,.31],[0,-.10,1.016,.035,.05]],r.skull,
      (t,cs,v)=>tint(tint(p[0],p[1],smooth(-.73,.075,v)),p[2],smooth(.08,.81,v)*.62),30,4,.68,true);
    s.hide=0;filmJaw(s,d,r,true);
    // The distended, stretched-skinned sac sits on top of the skull. The
    // shallow asymmetry keeps it from looking like a ceratopsian horn.
    tube([[.03,.43,-.31,.12,.16],[.045,.63,-.21,.70,.72],[.072,.92,-.04,1.015,1.02],
      [.065,1.045,.12,1.13,1.12],[.036,1.10,.31,1.21,1.20],[-.027,1.16,.48,1.26,1.245],
      [-.072,1.19,.64,1.22,1.26],[-.078,1.16,.765,1.14,1.24],[-.058,1.04,.86,1.01,1.15],
      [-.035,.78,.916,.86,.85],[-.017,.51,.954,.62,.52],[0,.34,.975,.38,.31],
      [0,.23,.982,.14,.15],[0,.21,.985,.02,.02]],r.skull,
      (t,cs,v,xx,yy,zz)=>{
        const s1=(zz-z)/l,s2=(yy-y)/h,vein=Math.sin(s1*30+1.25*Math.sin(s2*3.8)+cs*4.2);
        let c=tint(p[1],0xb2a48a,.23+.33*smooth(-.23,.88,v));
        c=tint(c,0x937b65,.19*smooth(.64,.97,vein)*smooth(.17,.86,Math.abs(cs)));
        return tint(c,p[4],.055*(.5+.5*Math.sin(s1*35+s2*14)));
      },32,5,.95,true);
    for(const side of [-1,1]){
      const shift=side===1?.03:-.03;
      const socketX=w*(1.03+shift);
      s.oval(side*socketX,y+h*.20,z+l*.407,w*.10,h*.28,l*.094,r.skull,tint(p[3],0x4c4136,.48),-.12,14,8);
      eye(s,r.skull,side,socketX+w*.055,y+h*.195,z+l*.414,w*.072,h*.134,l*.042,p);
      s.oval(side*w*.826,y+h*.175,z+l*.881,w*.044,h*.081,l*.038,r.skull,0x594f43,-.19,11,6);
      for(let j=0;j<5;j++){
        const u=j/4,xx=.96+.09*Math.sin(u*Math.PI),zz=.10-u*.15,yy=.13-u*.134;
        crest([[side*xx,yy+.24,zz,.10,.084],[side*(xx+.11),yy+.04,zz-.03,.135,.09],
          [side*(xx+.07),yy-.27,zz-.04,.093,.068],[side*(xx-.08),yy-.43,zz-.052,.029,.033]],p[1],p[2],10);
      }
    }
  }
  function armoredHead(s,d,r){
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d,{tube,crest}=skullTools(s,d,r),
      p=d.pigments,frill=d.family==="frill",zuul=d.family==="armor",curl=d.landmark==="curled frill";
    const rear=zuul?1.21:1,snout=zuul?.99:frill?.57:.54;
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
      if(zuul){
        crest([[side*.76,.45,.16,.47,.37],[side*1.05,.67,.04,.36,.29],
          [side*1.33,.80,-.11,.22,.17],[side*1.48,.81,-.22,.026,.025]],d.accent,0xcfb68d,13);
        crest([[side*.81,-.39,.16,.34,.29],[side*1.13,-.54,.05,.23,.22],
          [side*1.31,-.65,-.08,.13,.12],[side*1.43,-.70,-.15,.018,.027]],d.accent,0xcab48d,10);
      }
    }
    if(!frill) return;
    const frillWidth=w*(curl?1.46:1.62),frillHeight=h*(curl?2.18:2.22),tilt=curl?-.64:-.55,
      fz=z-l*.105,fy=y+h*.83,ca=Math.cos(tilt),sa=Math.sin(tilt);
    s.oval(0,fy,fz,frillWidth,frillHeight,l*.116,r.skull,
      (t,c,v,x,yy,zz)=>{
        const mottling=.5+.5*Math.sin(x/frillWidth*8.5+yy/h*2.4);
        return tint(tint(p[2],d.accent,.53+.29*mottling),p[4],smooth(.50,.93,t)*.22);
      },tilt,28,15);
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
    crest([[0,.47,.61,.43,.42],[0,.85,.63,.40,.39],[0,1.31,.67,.30,.31],
      [0,curl?1.88:1.57,.67,.16,.14],[0,curl?2.14:1.76,.66,.016,.022]],
      d.accent,0xd9c29a,14);
    for(const side of [-1,1]) crest([[side*.73,.53,.34,.26,.25],[side*.91,.78,.36,.21,.20],
      [side*1.03,.96,.40,.13,.13],[side*1.10,1.09,.435,.018,.018]],p[2],p[4],11);
  }
  function backArmor(s,d,r) {
    const p=d.pigments,steg=d.family==="spike";
    if(steg){
      // Blades transition from flatter dorsal plates to the long paired
      // defensive spines of the hindquarters and tail.
      for(let n=0;n<11;n++){
        const u=n/10,z=mix(d.trunk*.55,-d.tailLength*.94,u),[y,w,h]=outlineAt(d,z),bone=r.spine(z);
        for(const side of [-1,1]){
          const spike=n>=4,baseX=side*w*(spike?.30:.18),baseY=y+h*(spike?.86:.96);
          const length=d.depth*(spike?1.27+.43*Math.sin(u*Math.PI):.71+.46*u);
          const root=d.width*(spike?.123:.075),deep=d.width*(spike?.20:.31)*(1.2-.29*u);
          horn(s,bone,[[baseX,baseY,z,root,deep],
            [baseX+side*length*.077,baseY+length*.24,z-length*.068,root*1.09,deep*(spike?.80:1.17)],
            [baseX+side*length*(spike?.28:.14),baseY+length*.64,z-length*(spike?.34:.15),root*.55,deep*.61],
            [baseX+side*length*(spike?.48:.23),baseY+length*(spike?.83:.97),z-length*(spike?.78:.40),.001,.001]],
            tint(p[2],d.accent,.45),0xd1ad76,11);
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
      const u=n/13,z=mix(d.trunk*.59,-d.tailLength*.78,u),[y,w,h]=outlineAt(d,z),bone=r.spine(z);
      for(const side of [-1,1]) for(const row of [0,1,2]){
        const theta=.24+row*.51,x=side*w*Math.sin(theta),yy=y+h*Math.cos(theta),radius=d.width*(.151-.024*u);
        const lateral=row===2,tail=u>.60,size=(lateral&&tail?2.4:lateral?1.59:1)*(1-.31*u);
        horn(s,bone,[[x*.98,yy,z,radius*1.05,radius*1.23],
          [x+side*radius*size*(lateral?.46:.13),yy+radius*size*.54,z-radius*.12,radius*.85,radius*1.04],
          [x+side*radius*size*(lateral?1.48:.31),yy+radius*size*.99,z-radius*size*.96,.001,.001]],
          tint(d.accent,p[2],.46),tint(p[4],0xd6c3a2,.38),9);
      }
    }
    const z=-d.tailLength*.933,[y]=outlineAt(d,z),bone=r.tail[2];
    for(const side of [-1,1]) s.oval(side*d.width*.173,y,z,d.width*.318,d.depth*.235,d.tailLength*.110,
      bone,tint(d.accent,p[2],side===1?.48:.59),.05,16,9);
  }
  function filamentCoat(s,d,r) {
    const heavy=d.feathers==="coat",rows=heavy?100:41,around=heavy?23:11,p=d.pigments;
    // Small overlapping tufts follow the skin's local normal. Staggering
    // their roots and angles prevents the long rows from reading as armor.
    const hash=(x,y)=>{const n=Math.sin(x*89.42+y*163.13)*19783.5;return n-Math.floor(n);};
    const tail=-d.tailLength*(heavy?.72:.60),end=mix(d.neck,d.headZ,heavy?.90:.63);
    for(let i=0;i<rows;i++) for(let j=0;j<around;j++){
      const n=hash(i+1,j+2),m=hash(i+72,j+21),u=(i+.080+.74*n)/rows,z=mix(tail,end,u);
      const theta=mix(heavy?-1.91:-1.27,heavy?1.91:1.27,(j+.13+.74*m)/around);
      const sn=Math.sin(theta),cs=Math.cos(theta),[cy,w,h]=outlineAt(d,z),bone=r.spine(z);
      const width=Math.min(w,d.width)*(heavy?.052:.073)*(.63+.52*n),length=d.width*(heavy?.33:.21)*(.59+.62*m);
      const x=w*sn*.982,y=cy+h*cs*.984,raise=length*(.19+.26*n),drift=(m-.5)*length*.36;
      const root=tint(p[2],p[1],.18+.26*n),tip=tint(root,n>.67?p[4]:p[3],.12+.14*m);
      const a=s.vertex(x-cs*width,y+sn*width,z,root,bone,0,0);
      const b=s.vertex(x+cs*width,y-sn*width,z,root,bone,1,0);
      const ridge=s.vertex(x+sn*raise*.75+cs*drift*.28,y+cs*raise*.75-sn*drift*.28,z-length*.38,
        tint(root,tip,.4),bone,.5,.40);
      const c=s.vertex(x+sn*raise+cs*drift,y+cs*raise-sn*drift,z-length,tip,bone,.5,1);
      s.indices.push(a,b,ridge,b,c,ridge,c,a,ridge);
    }
  }
  function plumage(s,d,r){
    const p=d.pigments,tex=[p[2],p[3],d.accent||p[4]];
    filamentCoat(s,d,r);
    if(d.feathers==="wing"){
      for (const side of [-1,1]) for(let j=0;j<10;j++){
        const t=j/9,z=mix(-d.tailLength*.66,-d.tailLength*.985,t),[y,w]=outlineAt(d,z),l=d.width*(.48+.50*t);
        plume(s,r.spine(z),[side*w*.54,y,z],[side*(w*.65+l*(.41+.43*t)),y+l*.09,z-l*1.95],
          l*.23,[1,.31],tex);
      }
    }
  }
  function indominusScutes(s,d,r) {
    const p=d.pigments;
    // Low irregular osteoderms track the spine; a few narrow quills on the
    // nape stand proud of the scale armor visible in the 2015 creature.
    for(let i=0;i<37;i++) for(const side of [-1,1]){
      const u=(i+(side===1?.35:0))/37,z=mix(-d.tailLength*.82,d.headZ*.96,u),
        [cy,w,h]=outlineAt(d,z),bone=r.spine(z),rear=smooth(.08,.67,u);
      for(let row=0;row<2;row++){
        const phase=i*2.07+row*.91+side*.37,n=.5+.5*Math.sin(phase),angle=row?.70+.09*n:.20+.09*n,
          x=side*w*Math.sin(angle),y=cy+h*Math.cos(angle),
          radius=d.width*(.075+.064*rear)*(.74+.42*n),height=radius*(row?.81:1.61)*(.71+.58*rear);
        horn(s,bone,[[x*.995,y-radius*.06,z,radius*.85,radius*1.19],
          [x+side*radius*.15,y+height*.31,z-radius*.15,radius*.89,radius*1.05],
          [x+side*radius*.33,y+height*.69,z-radius*.59,radius*.38,radius*.55],
          [x+side*radius*.46,y+height*.85,z-radius*1.04,.002,.002]],tint(p[2],p[1],.56),p[0],9);
      }
      if(u>.67&&i%2===0){
        const xx=side*w*.55,yy=cy+h*.84,len=d.width*(.29+.24*Math.sin(u*Math.PI));
        horn(s,bone,[[xx,yy,z,len*.080,len*.065],
          [xx+side*len*.16,yy+len*.33,z-len*.18,len*.049,len*.044],
          [xx+side*len*.41,yy+len*.76,z-len*.61,len*.024,len*.02],
          [xx+side*len*.62,yy+len,z-len*.97,.001,.001]],p[1],0x727d74,7);
      }
    }
  }
  function distortusFolds(s,d,r) {
    const p=d.pigments;
    for(let n=0;n<20;n++)for(const side of [-1,1]){
      const u=n/19,z=mix(-d.trunk*.43,d.headZ*.89,u),[cy,w,h]=outlineAt(d,z),bone=r.spine(z);
      const wrinkle=(.046+.029*Math.sin(n*.87+.55))*d.width;
      const section=[];
      for(let j=0;j<=7;j++){
        const f=j/7,theta=mix(.38,1.91,f),x=side*w*Math.sin(theta)*.995,
          y=cy+h*Math.cos(theta)*.998,zz=z+d.width*(.15*Math.sin(f*Math.PI)-.20*f);
        const width=wrinkle*(.10+.90*Math.sin(f*Math.PI));
        section.push([x,y,zz,width*.47,width,bone]);
      }
      s.tube(section,tint(p[1],p[2],.32+.11*Math.sin(n*.72)),7,2);
    }
  }
  function ornament(s,d,rig) {
    if(d.family==="armor"||d.family==="spike"){backArmor(s,d,rig);return;}
    if(d.family==="alpha"){indominusScutes(s,d,rig);return;}
    if(d.family==="delta"){distortusFolds(s,d,rig);return;}
    if(d.feathers){plumage(s,d,rig);return;}
    // Small overlapping scutes break the dorsal highlight.
    for (let i=0;i<20;i++) {
      const z=mix(-d.tailLength*.53,d.trunk*.54,i/19),[cy,w,h]=outlineAt(d,z);
      const r=d.width*(.034+.018*Math.sin(i*.7+.5));
      s.oval(0,cy+h*.995,z,r*1.13,r*.62,r*1.85,rig.spine(z),tint(d.pigments[2],d.pigments[4],.23),0,8,4);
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
    if(["brow crests","brow ridges","double crest","five horns","horned frill","nasal horn"].includes(mark)){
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
  function template(T,key,data,cache) {
    const shared=cache.models.get(key);
    if(shared){cache.models.delete(key);cache.models.set(key,shared);return shared;}
    const d=skeletonProfile(data),s=new Sculpt(T),rig={legs:[],arms:[]};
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
    if(!cache){cache={models:new Map(),textures:makeSkinTexture(T)};cacheByRenderer.set(T,cache);}
    const model=template(T,key,data,cache),{d,rig:r}=model;
    model.users++;
    let disposed=false;
    const group=new T.Group();group.name=entry.name;
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:0,map:cache.textures.color,
      bumpMap:cache.textures.bump,bumpScale:Math.min(.012,d.width*.018)});
    const tone=Number.isFinite(variant)?clamp(variant,0,1):.5;
    material.color.setRGB(.93+tone*.13,.99,1.04-tone*.11);
    fieldMarks(material,d,tone);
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
    const {feet,solve}=groundContacts(T,bones,r),habit=habits[d.habit];
    const pace=d.stride,turnRadius=Math.max(pace*.4,...r.legs.map(l=>Math.hypot(l.ballX,l.ballZ)));
    let ground=null,last=null,gait=tone*.63,locomotion=0,lower=0,lastYaw=0,turnAmount=0,previous="",stateSince=0;
    let lastX=NaN,lastZ=NaN,beltX=0,beltZ=0,headLag=0;
    function animate(time,speed=0,state="idle",phase=0,terrain) {
      const yaw=terrain?.yaw??group.rotation.y,scale=Math.max(.08,terrain?.scale??group.scale.x),sy=Math.sin(yaw),cy=Math.cos(yaw);
      const getGround=typeof terrain==="function"?terrain:terrain?.ground||ground;
      const originX=terrain?.x??group.position.x,originZ=terrain?.z??group.position.z;
      const dx=originX-lastX,dz=originZ-lastZ;
      const reset=last===null||time<last||!Number.isFinite(lastX)||Math.hypot(dx,dz)>Math.max(1.2,pace*1.5)*scale;
      const dt=reset?0:clamp(time-last,0,.12);
      if(reset){gait=(phase/tau+tone*.63)%1;locomotion=0;lower=0;turnAmount=0;headLag=0;beltX=0;beltZ=0;}
      if(state!==previous||reset){previous=state;stateSince=time;}
      last=time;lastX=originX;lastZ=originZ;
      const blend=1-Math.exp(-dt*8),yawSpeed=dt?clamp(angleOf(yaw-lastYaw)/dt,-4,4):0;
      lastYaw=yaw;
      turnAmount+=(yawSpeed-turnAmount)*blend;
      let vx=dt?dx/dt:0,vz=dt?dz/dt:0;
      if(!getGround&&speed>0&&Math.abs(vx)+Math.abs(vz)<.001){vx=sy*speed;vz=cy*speed;beltX+=vx*dt;beltZ+=vz*dt;}
      const x=originX+beltX,z=originZ+beltZ,w=phase+tone*2;
      const footSpeed=Math.max(Math.hypot(vx,vz)/scale,Math.abs(yawSpeed)*turnRadius);
      locomotion+=(clamp(footSpeed/(entry.walkSpeed*.65),0,1)-locomotion)*blend;
      gait=(gait+dt*footSpeed/pace)%1;
      const age=Math.max(0,time-stateSince),wave=Math.sin(gait*tau),air=Math.sin(time*(d.hipHeight<1?2.4:1.35)+w);
      const calm=state==="calm",graze=state==="graze"||state==="feed",warn=state==="warn",
        alarm=warn||state==="alert"||state==="chase"||state==="stalk",escape=state==="retreat"||state==="flee";
      const brace=warn?smooth(0,.37,age):0;
      const attack=state==="bite"||state==="strike"?Math.sin(Math.PI*clamp(age/(d.habit==="pounce"?.31:d.habit==="heave"?.56:.42),0,1)):0;
      const recoil=state==="recover"?(1-smooth(0,.55,age)):0;
      const defend=state==="defend"?smooth(0,.26,age):0;
      const down=state==="down"?smooth(0,1.08,age):0;
      const flinch=state==="flinch"?Math.sin(Math.PI*clamp(age/.48,0,1)):0;
      const reach=d.family==="sauropod"?Math.min(.29,(d.headY-d.headDepth)/(d.headZ-d.neck+d.headLength)*.54):.33;
      const low=calm?reach*.58:graze?reach:state==="stalk"?.105:alarm?-.11:escape?-.15:0;
      lower+=(low-lower)*blend;
      const dart=d.habit==="dart"||d.habit==="pounce"||d.habit==="peck";
      const raw=Math.sin(time*habit.rate+w*1.3),glance=dart||d.habit==="track"?Math.tanh(raw*2.8):raw;
      const browseNod=(graze?.92:.36)*habit.bob*Math.sin(time*(habit.rate*1.8)+w);
      const heavy=d.habit==="heave",weaponHead=d.family==="frill"||d.habit==="rush";
      const defenseHead=weaponHead?.39:d.family==="sauropod"?-.095:.12;
      const alertShift=d.habit==="rush"?.29:d.habit==="pounce"?.17:d.habit==="track"?-.19:heavy?.21:-.15;
      const sink=d.hipHeight*(brace*(heavy?.083:.046)+defend*.063+recoil*.036+down*.39+flinch*.053);
      body.scale.set(1+air*.009,1+air*.006,1);
      body.position.y=d.hipHeight-sink+(heavy?.024:.013)*d.hipHeight*locomotion*Math.sin(gait*tau*2);
      body.position.z=d.hip[0]+d.width*(attack*(d.habit==="pounce"?.58:.36)-brace*.12-recoil*.12);
      body.rotation.x=.066*attack-.037*brace+.057*down;
      body.rotation.z=.023*locomotion*wave-.031*turnAmount+(flinch*.104+down*.22)*(tone>.5?1:-1);
      const stepPitch=heavy?.076*locomotion*Math.sin(gait*tau*2-.91):0;
      headLag+=(stepPitch-headLag)*(1-Math.exp(-dt*(heavy?4.1:9)));
      neck.rotation.x=lower+browseNod+brace*alertShift+attack*(d.habit==="pounce"?-.15:.19)
        -recoil*.115+defend*defenseHead-flinch*.13+down*(d.family==="sauropod"?.36:.23)+headLag;
      upper.rotation.x=lower*.27+.013*air+attack*.073+defend*defenseHead*.28;
      neck.scale.z=1+attack*(heavy?.20:.13)-brace*.043;
      head.rotation.x=lower*.28+habit.bob*(.45*Math.sin(time*habit.rate*2.1+w)+.69*locomotion*Math.sin(gait*tau))
        +attack*.19+brace*(weaponHead?.10:-.04)+recoil*.075+headLag*.55;
      neck.rotation.y=habit.glance*.30*Math.sin(time*habit.rate+w)+turnAmount*(heavy?.054:.096)+down*.26;
      upper.rotation.y=habit.glance*.18*Math.sin(time*habit.rate+w+.63)+turnAmount*.034;
      head.rotation.y=habit.glance*glance*(calm?.49:alarm?.59:1)+turnAmount*(heavy?.058:.15)-flinch*.21;
      head.rotation.z=(d.habit==="listen"||d.habit==="call"?.052:.021)*Math.sin(time*habit.rate*.70+w)-turnAmount*.045;
      jaw.rotation.x=(heavy?.12:entry.predator?.033:.006)+(graze?.046:.010)*(1+Math.sin(time*(graze?3.35:1.25)+w))
        +brace*(heavy?.32:.15)+attack*(heavy?.74:.48)+recoil*.07;
      if(d.habit==="call"&&!calm&&!graze) jaw.rotation.x+=.089*smooth(.72,.99,raw);
      if(d.habit==="nuzzle"||d.habit==="pluck"||d.habit==="peck"){
        neck.rotation.x+=habit.bob*(1+Math.sin(time*habit.rate*.72+w))*(graze?1.5:.46);
      }
      if(d.habit==="rake"&&graze) upper.rotation.y+=.13*Math.sin(time*.77+w);
      if(d.habit==="reach"&&!graze) upper.rotation.x-=.057*(1+Math.sin(time*.38+w));
      if(d.family==="frill"&&defend) head.rotation.y*=.20;
      for(let i=0;i<r.tail.length;i++){
        const t=bones[r.tail[i]];t.rotation.y=habit.tail*((.025+i*.027)*Math.sin(time*(calm?.48:.74)+w-i*.57)
          +locomotion*(.034+i*.020)*Math.sin(gait*tau-i*.48))-turnAmount*(.068+i*.012);
        if(defend&&(d.family==="spike"||d.family==="armor")) t.rotation.y+=
          Math.sin(Math.PI*2*clamp(age/(d.family==="spike"?1.21:.85),0,1))*(.27+i*.09);
        t.rotation.x=.012*Math.sin(time*.61+w-i*.6)-attack*(.04+i*.016)+brace*.032;
      }
      for(const arm of r.arms){
        const side=arm.side,osc=wave*side,raise=d.feathers==="wing"?.205:d.arm>.8?.14:0;
        const pluck=d.habit==="pluck"?(.046+.096*Math.max(0,Math.sin(time*1.95+w+side)))*(graze?1.5:1):0;
        const inner=heavy?.091*Math.sin(time*1.9+w+side*1.4):0;
        const grasp=d.habit==="track"?.106*(.5+.5*Math.sin(time*.89+w+side*1.1)):0;
        bones[arm.upper].rotation.x=-raise+.093*locomotion*osc-pluck+inner-grasp
          -brace*.16-attack*(d.habit==="track"?.35:.25)+(calm&&d.habit==="track"?.16:0);
        bones[arm.upper].rotation.z=side*(.028+brace*.14+attack*(d.habit==="pounce"?.52:.18)+defend*.07);
        bones[arm.lower].rotation.x=.072*locomotion*osc+pluck*.93-grasp*.79+inner*.52;
        bones[arm.hand].rotation.y=side*(-grasp*.94+pluck*.90+brace*.13+attack*.22);
      }
      const base=getGround?getGround(x,z):group.position.y;
      const sx=getGround?clamp((getGround(x+cy*d.width*scale,z-sy*d.width*scale)-getGround(x-cy*d.width*scale,z+sy*d.width*scale))/(2*d.width*scale),-.54,.54):0;
      const sz=getGround?clamp((getGround(x+sy*pace*scale,z+cy*pace*scale)-getGround(x-sy*pace*scale,z-cy*pace*scale))/(2*pace*scale),-.54,.54):0;
      body.rotation.x-=Math.atan(sz)*.79;body.rotation.z+=Math.atan(sx)*.73;body.position.y+=sz*d.hip[0];
      for(let i=0;i<feet.length;i++){
        const foot=feet[i],l=foot.l,stance=(gait+offsets[i])%1<.62;
        const restZ=l.ballZ+l.side*l.h*(l.front?-.019:.028);
        const homeX=x+(cy*l.ballX+sy*restZ)*scale,homeZ=z+(cy*restZ-sy*l.ballX)*scale;
        if(reset){foot.x=homeX;foot.z=homeZ;foot.yaw=yaw;foot.progress=1;foot.stance=stance;}
        const error=Math.hypot(foot.x-homeX,foot.z-homeZ)/scale;
        const settle=footSpeed<.012&&error>pace*.145&&feet.every(other=>other.progress>=1);
        if(!reset&&foot.progress>=1&&((foot.stance&&!stance)||error>pace*.52||settle)){
          foot.fromX=foot.x;foot.fromZ=foot.z;foot.fromYaw=foot.yaw;foot.progress=0;
          foot.duration=clamp(.38*pace/Math.max(.015,footSpeed),.095,d.hipHeight<1?.25:.43);
          const ahead=foot.duration*1.48,next=yaw+clamp(yawSpeed*ahead,-.62,.62);
          foot.toX=x+vx*ahead+(Math.cos(next)*l.ballX+Math.sin(next)*restZ)*scale;
          foot.toZ=z+vz*ahead+(Math.cos(next)*restZ-Math.sin(next)*l.ballX)*scale;foot.toYaw=next;
        }
        foot.stance=stance;let lift=0;
        const swing=foot.progress<1;
        if(swing){
          foot.progress=Math.min(1,foot.progress+dt/foot.duration);
          const u=smooth(0,1,foot.progress);
          foot.x=mix(foot.fromX,foot.toX,u);foot.z=mix(foot.fromZ,foot.toZ,u);
          foot.yaw=foot.fromYaw+angleOf(foot.toYaw-foot.fromYaw)*u;
          lift=Math.sin(Math.PI*foot.progress)*l.h*(d.biped?.143:.092);
        }
        if(reset||swing||foot.floor===undefined||!getGround){
          foot.floor=getGround?getGround(foot.x,foot.z):base;
          const sample=l.h*(d.biped?.18:.12)*scale,ss=Math.sin(foot.yaw),cc=Math.cos(foot.yaw);
          foot.pitch=getGround?-Math.atan(clamp((getGround(foot.x+ss*sample,foot.z+cc*sample)-foot.floor)/sample,-.60,.60)):0;
          foot.roll=getGround?Math.atan(clamp((getGround(foot.x+cc*sample,foot.z-ss*sample)-foot.floor)/sample,-.60,.60)):0;
          foot.pad=l.ballY*Math.sqrt(1+Math.tan(foot.pitch)**2+Math.tan(foot.roll)**2);
        }
        const wx=(foot.x-x)/scale,wz=(foot.z-z)/scale;
        if(d.habit==="step"&&l.front&&l.side===1&&locomotion<.12&&state!=="flee"){
          lift+=l.h*.22*smooth(.78,.98,Math.sin(time*1.07+w));
        }
        solve(foot,cy*wx-sy*wz,(foot.floor-base)/scale+foot.pad+lift,sy*wx+cy*wz,angleOf(foot.yaw-yaw),
          foot.pitch,foot.roll,l.h+sx*l.x+sz*l.z+(body.position.y-d.hipHeight-sz*d.hip[0]));
      }
    }
    animate(0,0,"idle");
    return {group,mesh,animate,setGroundSampler(fn){ground=fn;last=null;},dispose(){
      if(disposed)return;
      disposed=true;skeleton.dispose();material.dispose();model.users--;trimTemplates(cache);
    }};
  };
})();
