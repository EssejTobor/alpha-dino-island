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

  // Each axial section is [z, centre height, half breadth, half depth].
  const builds = {
    rex: {
      outline: [[-6.1,2.43,.012,.014],[-5.48,2.49,.085,.105],[-4.6,2.48,.16,.22],[-3.45,2.6,.28,.36],[-2.45,2.85,.42,.52],[-1.55,3.04,.64,.74],[-.75,3.06,.89,.94],[.15,2.98,.98,1.04],[1.02,2.91,.89,1.02],[1.85,3.02,.69,.82],[2.34,3.34,.51,.66],[2.7,3.65,.43,.58],[3.15,3.82,.45,.53],[3.52,3.86,.31,.39]],
      skull: [3.07,3.80,1.95,.57,.68], hip: [-.54,2.98,.63], fore: [1.60,2.85,.70],
      tail: [-1.32,-2.85,-4.50], neck: 1.85, stride: 2.3, width: .95,
      pigments: [0xd5be89,0x9a8257,0x617456,0x343f36,0xc4ad7c], bands: 6.4
    },
    raptor: {
      outline: [[-1.22,.66,.003,.004],[-1,.65,.018,.022],[-.75,.62,.026,.034],[-.55,.58,.045,.051],[-.33,.57,.073,.083],[-.17,.59,.118,.137],[.01,.585,.145,.165],[.19,.57,.143,.15],[.31,.59,.105,.115],[.38,.71,.065,.085],[.405,.8,.054,.065],[.475,.84,.067,.068],[.52,.84,.045,.042]],
      skull: [.443,.844,.38,.079,.090], hip: [-.095,.56,.094], fore: [.255,.565,.103],
      tail: [-.22,-.59,-.94], neck: .30, stride: .53, width: .15,
      pigments: [0xeee1b3,0xbb8951,0x925839,0x35454a,0xddbb7a], bands: 8
    },
    spino: {
      outline: [[-7.15,1.82,.012,.025],[-6.55,1.72,.07,.20],[-5.9,1.65,.12,.44],[-5,1.66,.17,.53],[-4.05,1.9,.24,.62],[-3.12,2.03,.37,.62],[-2.1,2.15,.54,.69],[-1,2.18,.76,.81],[.1,2.17,.84,.84],[1.02,2.20,.82,.79],[1.8,2.33,.63,.66],[2.51,2.55,.48,.49],[3.17,2.78,.36,.40],[3.83,2.95,.32,.35],[4.18,2.98,.27,.29]],
      skull: [3.77,3.0,1.98,.315,.34], hip: [-.75,2.09,.56], fore: [1.45,2.23,.62],
      tail: [-1.82,-3.65,-5.22], neck: 1.68, stride: 1.74, width: .84,
      pigments: [0xd1caa3,0x809980,0x4b6c63,0x334c48,0xc8b58a], bands: 8.3
    },
    carno: {
      outline: [[-3.73,1.91,.009,.014],[-3.12,1.91,.083,.12],[-2.43,1.91,.16,.22],[-1.81,2,.26,.34],[-1.22,2.14,.4,.51],[-.53,2.18,.57,.68],[.22,2.13,.61,.70],[.78,2.13,.55,.64],[1.17,2.23,.43,.53],[1.42,2.51,.35,.43],[1.73,2.69,.305,.37],[1.96,2.72,.30,.31]],
      skull: [1.70,2.71,.88,.344,.405], hip: [-.34,2.12,.41], fore: [.95,2.13,.43],
      tail: [-1.03,-2.05,-2.84], neck: 1.03, stride: 1.69, width: .61,
      pigments: [0xd8bf91,0xae7959,0x915638,0x594839,0xc79972], bands: 7.4
    },
    trike: {
      outline: [[-3.45,1.31,.012,.015],[-2.91,1.31,.11,.15],[-2.3,1.39,.25,.32],[-1.74,1.61,.48,.58],[-1.12,1.80,.81,.79],[-.37,1.83,1.05,.94],[.41,1.82,1.10,1.0],[1.13,1.81,.94,.91],[1.64,1.80,.69,.68],[2.0,1.79,.53,.56],[2.28,1.78,.43,.47]],
      skull: [1.87,1.66,1.48,.53,.48], hip: [-1.0,1.79,.66], fore: [1.07,1.78,.78],
      tail: [-1.39,-2.04,-2.72], neck: 1.33, stride: 1.43, width: 1.06,
      pigments: [0xc9ae78,0xa48458,0x7b674a,0x5b5344,0xc39e69], bands: 5
    },
    stego: {
      outline: [[-4.28,1.22,.012,.02],[-3.85,1.25,.093,.115],[-3.33,1.29,.16,.19],[-2.75,1.4,.24,.27],[-2.11,1.56,.35,.39],[-1.54,1.75,.55,.61],[-.97,1.91,.74,.84],[-.32,1.91,.88,.95],[.36,1.76,.85,.90],[.94,1.59,.66,.71],[1.42,1.36,.43,.51],[1.84,1.15,.27,.32],[2.28,1.01,.17,.2],[2.64,.96,.12,.14]],
      skull: [2.45,.94,.68,.188,.173], hip: [-.82,1.84,.54], fore: [1.05,1.42,.50],
      tail: [-1.41,-2.49,-3.42], neck: 1.49, stride: 1.32, width: .90,
      pigments: [0xc7b485,0x92946a,0x6b7955,0x465b45,0xc3a469], bands: 6.3
    },
    anky: {
      outline: [[-3.95,.89,.056,.052],[-3.6,.91,.16,.15],[-3.21,.92,.13,.12],[-2.7,.94,.16,.15],[-2.19,1.02,.27,.22],[-1.71,1.15,.51,.34],[-1.15,1.29,.9,.53],[-.50,1.35,1.11,.62],[.24,1.35,1.18,.65],[.89,1.32,1.04,.60],[1.43,1.27,.73,.49],[1.82,1.19,.47,.36],[2.12,1.11,.36,.26]],
      skull: [1.79,1.09,.93,.42,.27], hip: [-.98,1.35,.71], fore: [1.04,1.26,.71],
      tail: [-1.33,-2.23,-3.13], neck: 1.48, stride: 1.0, width: 1.17,
      pigments: [0xc9b085,0x958765,0x6d7253,0x545641,0xb5a274], bands: 5.5
    },
    brachio: {
      outline: [[-8.55,2.06,.028,.031],[-7.56,2.16,.10,.13],[-6.22,2.45,.19,.23],[-5.01,2.84,.31,.39],[-3.84,3.31,.51,.59],[-2.71,3.64,.87,.92],[-1.57,3.92,1.26,1.40],[-.30,4.01,1.49,1.70],[.90,4.25,1.52,1.81],[1.90,4.63,1.33,1.68],[2.67,5.18,1.01,1.36],[3.16,5.93,.73,.92],[3.59,7.12,.57,.66],[3.97,8.43,.44,.52],[4.36,9.64,.355,.435],[4.85,10.65,.30,.36],[5.43,11.33,.28,.32],[5.96,11.64,.255,.30],[6.27,11.68,.24,.26]],
      skull: [5.94,11.64,1.0,.315,.35], hip: [-1.56,3.9,.94], fore: [1.76,4.67,1.02],
      tail: [-2.48,-4.49,-6.65], neck: 2.55, stride: 2.8, width: 1.52,
      pigments: [0xd4c5a7,0x9a9a80,0x72877e,0x586862,0xc8ba9a], bands: 8.3
    }
  };

  function species(name, letter, predator, habitat, walkSpeed, runSpeed, alertRange, turnRate, reachHeight, radius, length, model) {
    return Object.freeze({name,letter,predator,habitat,walkSpeed,runSpeed,alertRange,turnRate,reachHeight,radius,length,model,enabled:true});
  }
  island.species = Object.freeze({
    rex: species("Tyrannosaurus rex","T",true,"plaza",1.55,3.45,14,.72,3.0,1.02,11.0,"rex"),
    raptor: species("Velociraptor","V",true,"plaza",.91,3.65,10,1.92,.60,.27,2.05,"raptor"),
    spino: species("Spinosaurus","S",true,"marsh",1.05,2.48,13,.59,2.28,1.02,12.9,"spino"),
    carno: species("Carnotaurus","C",true,"marsh",1.68,3.90,17,.97,2.10,.77,6.32,"carno"),
    trike: species("Triceratops","T",false,"valley",.83,2.47,11,.85,1.80,1.12,7.30,"trike"),
    stego: species("Stegosaurus","S",false,"valley",.66,1.68,10,.72,1.78,.95,7.42,"stego"),
    anky: species("Ankylosaurus","A",false,"valley",.61,1.46,9,.83,1.29,1.18,6.85,"anky"),
    brachio: species("Brachiosaurus","B",false,"valley",.83,1.63,12,.40,4.25,1.58,16.1,"brachio")
  });
  island.expansionSpecies = Object.freeze([
    ["Allosaurus","dinosaur"],["Giganotosaurus","dinosaur"],["Titanosaurus","dinosaur"],
    ["Parasaurolophus","dinosaur"],["Pachycephalosaurus","dinosaur"],
    ["Mosasaurus","marine reptile"],["Alpha Hybrid","fictional hybrid"]
  ].map(([name,kind]) => Object.freeze({name,kind,letter:name[0],enabled:false})));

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
          this.vertex(x,y,z,col,p[5],distance*2.5,side/sides*Math.max(1,Math.round(Math.PI*(p[3]+p[4])*2.5)));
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
    rex:[[0,-.04,.60,.48],[.13,.04,.90,.82],[.28,.10,1,.94],[.42,.065,.94,.82],[.59,-.02,.83,.69],[.76,-.015,.76,.65],[.88,.015,.79,.68],[.958,.02,.72,.63],[.993,.005,.57,.51],[1.012,-.015,.065,.085]],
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
    s.tube(profile.map(([u,b,a,r])=>[0,y+h*b,z+l*u,w*a,h*r,skull]),headColor,rex?36:24,rex?5:3,rex?.56:key==="carno"?.63:.90,true);
    if (rex) {
      for (let i=first;i<s.positions.length;i+=3) {
        const u=(s.positions[i+2]-z)/l,v=(s.positions[i+1]-y)/h;
        const brow=Math.exp(-(((u-.287)/.145)**2+((v-(.49+.060*Math.cos(u*14)))/.185)**2));
        const socket=Math.exp(-(((u-.30)/.095)**2+((v-.32)/.145)**2));
        const cheek=Math.exp(-(((u-.26)/.14)**2+((v+.26)/.22)**2));
        s.positions[i]*=1+.20*brow-.083*socket+.08*cheek;
        s.positions[i+1]+=h*.066*brow;
      }
    }
    const lower=rex ? [
      [-.035,-.42,.36,.23],[.065,-.57,.66,.39],[.18,-.72,.86,.45],[.34,-.82,.91,.39],
      [.53,-.88,.76,.32],[.74,-.83,.63,.29],[.90,-.79,.65,.25],[.97,-.76,.53,.20],
      [.987,-.74,.32,.15],[.991,-.73,.045,.045]
    ].map(([u,cy,width,depth])=>[0,y+h*cy,z+l*u,w*width,h*depth,jaw]) : profile.map(([u,b,a,r])=>{
      const deep=key==="carno"?.26:.157;
      const chin=(.59+.49*Math.sin(Math.PI*u))*deep;
      const rise=(key==="raptor"?.17:.04)*smooth(.80,1,u);
      return [0,y+h*(b-r-chin+.10+rise),z+l*(u*.981+.006),w*a*.89,h*chin*(u>1?.15:1),jaw];
    });
    s.tube(lower,(t,c,v)=>tint(pal[0],pal[1],smooth(-.70,.72,v)*.75),22,3,rex?.65:.78,true);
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
    const teeth=key==="rex"?10:key==="raptor"?7:12;
    for (const side of [-1,1]) {
      // Baseline directly follows the lower profile of the maxilla at that tooth.
      for (let i=0;i<teeth;i++) {
        const u=.42+i*.525/(teeth-1);
        let j=1; while (profile[j][0]<u && j<profile.length-1)j++;
        const a=profile[j-1],b=profile[j],f=(u-a[0])/(b[0]-a[0]);
        const width=mix(a[2],b[2],f)*w,ry=mix(a[3],b[3],f)*h;
        const by=y+mix(a[1],b[1],f)*h-ry*.75,px=side*width*.74,pz=z+u*l;
        const r=h*(key==="rex"?.050:.043)*(i%3===1?1.13:.88);
        horn(s,skull,[[px,by,pz,r,r*1.26],[px,by-h*.15,pz-r*.22,r*.67,r*.83],[px-side*r*.19,by-h*(i%3===1?.34:.265),pz-r*.57,.001,.001]],0xd0c6a8,0xede1bf,7);
      }
      const eyeU=key==="spino"?.265:.30, ex=w*(key==="carno"?1.003:rex?1.038:.985),ey=y+h*(rex?.293:.34),ez=z+eyeU*l;
      const eyeScale=rex?.73:key==="carno"?.78:1;
      eye(s,skull,side,ex,ey,ez,w*.103*eyeScale,h*.131*eyeScale,l*.063*eyeScale,pal);
      if (rex || key==="raptor") {
        // The upper lid overlaps the iris. Lower folds tie the orbit to the cheek.
        const rx=w*.103*eyeScale,ry=h*.131*eyeScale,rz=l*.063*eyeScale;
        for (const lid of [-1,1]) {
          const rows=[];
          for (let j=0;j<=6;j++) {
            const f=j/6,arch=Math.sin(f*Math.PI),thick=ry*(.08+.17*arch);
            rows.push([side*(ex+rx*(.28+.56*arch)),ey+ry*(lid*(.13+.59*arch)+.21*(f-.5)),
              ez+(f-.5)*rz*2.06,thick,thick*(lid===1?1.40:.76)]);
          }
          s.tube(rowsWithBone(rows,skull),tint(pal[1],pal[3],lid===1?.32:.62),9,2);
        }
      }
      if (!rex) {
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
      const nostrilU=key==="spino"?.55:.83;
      let j=1; while (profile[j][0]<nostrilU)j++;
      const a=profile[j-1],b=profile[j],q=(nostrilU-a[0])/(b[0]-a[0]);
      const nx=w*mix(a[2],b[2],q)*.95, ny=y+h*mix(a[1]+.25*a[3],b[1]+.25*b[3],q);
      s.oval(side*nx,ny,z+l*nostrilU,w*.055,h*.066,l*.047,skull,0x443e32,-.13,10,5);
      if (rex) {
        for (let k=0;k<10;k++) {
          const u=.48+.048*k,row=Math.max(1,profile.findIndex(p=>p[0]>=u));
          const a=profile[row-1],b=profile[row],q=(u-a[0])/(b[0]-a[0]);
          const v=-.35+.12*Math.sin(k*2.32);
          const width=w*mix(a[2],b[2],q)*(1-Math.abs(v)**(2/.56))**.28;
          const sy=y+h*(mix(a[1],b[1],q)+mix(a[3],b[3],q)*v);
          s.oval(side*(width-.003),sy,z+l*u,w*.017,h*.023,l*.014,skull,tint(pal[1],pal[3],.74),-.2,8,4);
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
            const [cy,width,depth]=outlineAt(d,pz),rib=.012+.028*Math.sin(f*Math.PI);
            rows.push([side*(width*Math.cos(theta)-rib*.34),cy-depth*Math.sin(theta),pz,rib,rib*1.33]);
          }
          s.tube(rowsWithBone(rows,rig.neck),tint(pal[1],pal[2],.36+i*.07),9,2);
        }
      }
    }
  }
  function eye(s,bone,side,x,y,z,rx,ry,rz,pal) {
    s.oval(side*x,y,z,rx,ry*1.18,rz*1.23,bone,tint(pal[3],0x302c25,.60),-.13,14,7);
    s.oval(side*(x+rx*.64),y+.02*ry,z,rx*.67,ry*.83,rz*.78,bone,0xcf9a40,0,14,7);
    s.oval(side*(x+rx*1.11),y,z+.05*rz,rx*.36,ry*.62,rz*.38,bone,0x262723,0,12,7);
    s.oval(side*(x+rx*1.41),y+.24*ry,z+.17*rz,rx*.08,ry*.145,rz*.105,bone,0xfff1bc,0,8,5);
  }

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
      const cxY=y+.51,cxZ=z+.19,tilt=-.64;
      const ca=Math.cos(tilt),sa=Math.sin(tilt);
      s.oval(0,cxY,cxZ,1.03,.99,.195,skull,(t,c,v,x,cy,cz)=>{
        const rim=smooth(.70,1,Math.hypot(x/.98,(cy-cxY)/.93));
        const pattern=.5+.5*Math.sin(Math.atan2(x,(cy-cxY)+.13)*15);
        const spot=Math.exp(-(((Math.abs(x)-.49)/.20)**2+((cy-cxY-.27)/.27)**2));
        return tint(tint(tint(0x54736d,0xab9366,pattern*.61),0x435c56,spot*.89),0xc6aa79,.91*rim);
      },tilt,30,19);
      for (let k=-6;k<=6;k++) {
        const a=k*.237,xx=Math.sin(a),yy=Math.cos(a);
        const base=[xx*.98,cxY+.96*yy*ca,cxZ+.96*yy*sa];
        horn(s,skull,[[...base,.09,.097],[xx*1.035,cxY+1.03*yy*ca,cxZ+1.03*yy*sa,.067,.073],
          [xx*1.092,cxY+1.10*yy*ca,cxZ+1.10*yy*sa-.025,.012,.012]],0xc8af7d,0xd8c99b,8);
      }
      for (const side of [-1,1]) {
        horn(s,skull,[[side*.36,y+.29,z+.56,.14,.145],[side*.40,y+.49,z+.78,.14,.135],
          [side*.44,y+.71,z+1.09,.091,.088],[side*.47,y+.85,z+1.40,.047,.046],
          [side*.48,y+.93,z+1.61,.006,.006]],0xb8a581,0xebe0bd,14);
      }
      horn(s,skull,[[0,y+.028,z+1.13,.13,.15],[0,y+.14,z+1.21,.105,.115],
        [0,y+.30,z+1.29,.055,.06],[0,y+.41,z+1.32,.006,.007]],0xb6a481,0xe7d3a7);
    }
    if (anky) {
      for (const side of [-1,1]) for (const [ay,az,dx,dy] of [[.18,.15,.33,.19],[-.12,.42,.27,-.12]]) {
        horn(s,skull,[[side*.31,y+ay,z+az,.15,.17],[side*.44,y+ay+dy*.30,z+az-.07,.11,.12],
          [side*(.36+dx),y+ay+dy,z+az-.21,.009,.009]],0xb4a27e,0x736c56);
      }
      for (let i=0;i<5;i++) s.oval((i%2-.5)*.12,y+.25-i*.025,z+.26+i*.097,.12,.067,.105,skull,0x939276);
    }
  }

  function makeLeg(s,key,d,rig,side,front) {
    const predator=island.species[key].predator, pillar=key==="brachio", agile=key==="raptor";
    const base=front?d.fore:d.hip, z=base[0],h=base[1],x=base[2]*side;
    const kneeZ=z+h*(predator?.235:front?-.082:.124), kneeY=h*(predator?.56:.55);
    const hockZ=z+h*(predator?-.095:front?.02:-.065), hockY=h*(predator?.31:.24);
    const ballZ=z+h*(predator?.057:front?.045:-.025), ballY=h*(predator?.051:.078);
    const kneeX=x*1.14, hockX=x*1.065,ballX=x*1.085;
    const thick=predator ? d.width*(agile?.50:.53) : d.width*(pillar?.405:front?.355:.395);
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
      const count=pillar?(front?1:3):3;
      for (let n=0;n<count;n++) {
        const toe=count===1 ? -side*.50 : n-(count-1)/2;
        s.oval(ballX+toe*wide*.53,ballY*.43,ballZ+toeDepth*(.88-.14*Math.abs(toe)),
          wide*(pillar?.20:.25),ballY*.31,toeDepth*.35,ball,0xab9c79,.24,9,6);
      }
    }
    return {hip,knee,hock,ball,h,z,x,ballX,ballY,ballZ,front,side};
  }

  function plume(s,bone,base,tip,width,flat,tones) {
    const rows=[];
    for (const [t,size] of [[0,.04],[.20,.67],[.45,1],[.69,.85],[.88,.48],[1,.018]]) {
      rows.push([mix(base[0],tip[0],t),mix(base[1],tip[1],t)+width*.16*Math.sin(t*Math.PI),
        mix(base[2],tip[2],t),width*flat[0]*size,width*flat[1]*size,bone]);
    }
    s.tube(rows,(t,u,v)=>{
      const vane=tint(tones[0],tones[1],smooth(.24,.9,t));
      const bar=smooth(.62,.92,Math.cos(t*19+u*.78))*smooth(.20,.60,t)*.45;
      return tint(tint(vane,tones[1],bar),tones[2],smooth(.75,.99,Math.abs(u))*.28);
    },8,2);
  }
  function makeArms(s,key,d,rig) {
    const [z,y,x]=d.fore, agile=key==="raptor",swimmer=key==="spino",tiny=key==="carno";
    const span=agile?.37:swimmer?1.56:tiny?.34:.87, c=d.pigments;
    for (const side of [-1,1]) {
      const sx=x*side, arm=s.bone("forelimb",rig.body,sx,y,z);
      rig.arms.push(arm);
      const elbow=[side*(x+span*.10),y-span*.38,z-span*.24];
      const wrist=[side*(x+span*.20),y-span*.64,z+span*.06];
      s.hide=.85;
      s.tube(rowsWithBone([
        [sx*.93,y+span*.12,z,span*.17,span*.18],[sx,y,z,span*.19,span*.23],
        [...elbow,span*.105,span*.13],[mix(elbow[0],wrist[0],.4),mix(elbow[1],wrist[1],.4),mix(elbow[2],wrist[2],.4),span*.11,span*.12],
        [...wrist,span*.076,span*.086]
      ],arm),tint(c[1],c[2],.29),13,3);
      s.hide=0;
      const count=tiny?4:key==="rex"?2:3;
      for (let i=0;i<count;i++) {
        const shift=(i-(count-1)*.5);
        const px=wrist[0]+shift*span*.027,py=wrist[1]-.055*span,pz=wrist[2]+shift*.047*span;
        horn(s,arm,[[wrist[0],wrist[1],wrist[2],span*.062,span*.055],
          [px,py,pz+span*.065,span*.044,span*.037],
          [px+side*span*.018,py-span*.12,pz+span*(agile?.32:.19),span*.025,span*.030],
          [px-side*span*.015,py-span*(agile?.26:.20),pz+span*(agile?.32:.20),.002,.002]],
        tint(c[1],c[3],.35),0x514b3c,8);
      }
      if (agile) {
        for (let i=0;i<10;i++) {
          const f=i/9,base=[mix(elbow[0],wrist[0],f)+side*.015,mix(elbow[1],wrist[1],f),mix(elbow[2],wrist[2],f)];
          const tip=[base[0]+side*(.024+.068*f),base[1]-.031-.14*f,base[2]-.135-.20*f-.013*Math.cos(i*2)];
          plume(s,arm,base,tip,.041*(1-.19*f),[.32,1],[0x795b45,0x394e51,0xc6aa76]);
          if (i<8) plume(s,arm,[base[0]+side*.009,base[1]+.009,base[2]+.013],
            [mix(base[0],tip[0],.64)+side*.012,mix(base[1],tip[1],.55),mix(base[2],tip[2],.58)],
            .027,[.39,1],[0xa8754b,0x665744,0xc7a57c]);
        }
        for (let i=0;i<6;i++) {
          const f=i/5,base=[mix(sx,elbow[0],f)+side*.018,mix(y,elbow[1],f),mix(z,elbow[2],f)];
          plume(s,arm,base,[base[0]+side*.014,base[1]-.048,base[2]-.143],.027,[.45,1],[0xa96944,0x596363,0xd4bc82]);
        }
      }
    }
  }

  function raptorFeathers(s,d,rig) {
    const backTones=[0x936a46,0x475753,0xcba676],tailTones=[0x9c714a,0x374d51,0xcfb48a];
    for (const side of [-1,1]) {
      for (let i=0;i<15;i++) {
        const f=i/14,z=-1.09+.70*f,h=outlineAt(d,z),span=.13+.18*Math.sin(.3+f*2.3)+.016*Math.sin(i*1.9);
        plume(s,rig.spine(z),[side*h[1]*.64,h[0]+.005,z],
          [side*(h[1]+span*(.44+.18*f)),h[0]-.029-span*.078,z-span],.044,[1,.27],tailTones);
      }
      for (let i=0;i<12;i++) {
        const f=i/11,z=-.28+.65*f,h=outlineAt(d,z);
        plume(s,rig.spine(z),[side*h[1]*.61,h[0]+h[2]*.65,z],
          [side*h[1]*.88,h[0]+h[2]*.20,z-.113],.027,[.58,1],backTones);
      }
      for (let i=0;i<6;i++) {
        const base=[side*.041,.846+i*.003,.483+i*.014];
        plume(s,rig.skull,base,[base[0]+side*.015,base[1]+.045-i*.008,base[2]-.084],
          .014,[.62,1],[0xb38659,0x6e5647,0xd7b980]);
      }
    }
  }
  function spinoSail(s,d,rig) {
    const contour=[[-2.75,2.69],[-2.44,3.16],[-2.02,3.60],[-1.62,3.99],[-1.23,4.25],
      [-.78,4.38],[-.33,4.42],[.10,4.39],[.52,4.25],[.88,4.14],[1.24,4.14],[1.59,4.0],[1.93,3.64],[2.17,3.14]];
    const rows=contour.map(([z,top])=>{
      const [y,,h]=outlineAt(d,z),bottom=y+h*.72;
      return [0,(bottom+top)*.5,z,.11,Math.max(.05,(top-bottom)*.5),rig.spine(z)];
    });
    s.tube(rows,(t,c,v,x,py,pz)=>{
      const ribs=.50+.50*Math.sin(t*76+v*.86);
      const base=tint(0x586d58,0xb77c4b,smooth(-.82,.30,v));
      return tint(tint(base,0x864e36,ribs*.46),0xc9965c,smooth(.75,1,v)*.55);
    },18,4,.90);
    for (let i=2;i<contour.length-2;i++) {
      const [z,top]=contour[i], [y,,h]=outlineAt(d,z),floor=y+h*.92, bone=rig.spine(z);
      for (const side of [-1,1]) s.tube(rowsWithBone([
        [side*.085,floor,z-.10,.024,.029],[side*.106,mix(floor,top,.42),z-.064,.032,.038],
        [side*.077,mix(floor,top,.77),z-.025,.023,.027],[side*.018,top-.026,z,.009,.012]
      ],bone),tint(0x966b48,0xcca271,i%2?.35:.58),8,2);
    }
  }
  function stegoPlates(s,d,rig) {
    const sizes=[[-2.95,.19],[-2.60,.33],[-2.25,.51],[-1.91,.67],[-1.56,.84],[-1.20,1.01],
      [-.82,1.11],[-.43,1.08],[-.04,1.01],[.35,.93],[.70,.82],[1.05,.67],[1.38,.52],[1.69,.38],[1.95,.25],[2.17,.15]];
    sizes.forEach(([z,h],i)=>{
      const [cy,r,ry]=outlineAt(d,z),side=i%2?1:-1,x=side*Math.min(.15,r*.22),y=cy+ry*.91;
      const bone=rig.spine(z), w=.08+h*.105, span=.09+h*.28;
      s.tube(rowsWithBone([
        [x,y-.10,z,w*.81,span*.71],[x+side*h*.055,y+h*.14,z-.018,w,span*.99],
        [x+side*h*.13,y+h*.46,z-.074,w*.60,span*1.12],[x+side*h*.19,y+h*.75,z-.11,w*.34,span*.73],
        [x+side*h*.21,y+h*.985,z-.16,w*.085,span*.10],[x+side*h*.21,y+h,z-.17,.005,.007]
      ],bone),(f,u,v,px,py,pz)=>{
        const grain=.5+.5*Math.sin(v*16+pz*3+Math.sin(f*5)*1.1);
        const rust=tint(0x716951,0xbc794c,smooth(0,.41,f));
        return tint(tint(rust,0x704839,grain*.38+smooth(.69,1,f)*.40),0xddaa6b,(1-grain)*(.2+.12*f));
      },12,3,.84);
    });
    for (const z of [-3.43,-3.85]) for (const side of [-1,1]) {
      const [y,r,h]=outlineAt(d,z);
      horn(s,rig.spine(z),[[side*r*.63,y+h*.41,z,.092,.101],
        [side*(r+.12),y+h+.12,z-.062,.088,.09],[side*(r+.30),y+h+.33,z-.17,.045,.050],
        [side*(r+.49),y+h+.48,z-.30,.005,.006]],0xc1ad86,0xe2d0a8);
    }
  }
  function ankyArmor(s,d,rig) {
    for (let row=0;row<10;row++) {
      const z=-1.64+row*.358,[cy,w,h]=outlineAt(d,z),bone=rig.spine(z);
      for (let col=-2;col<=2;col++) {
        const q=col*.33+(row%2?.038:-.03),x=w*q, y=cy+h*Math.sqrt(1-q*q);
        const size=(.145+.15*w)*(1-Math.abs(q)*.18),depth=.216+.037*Math.sin(row*2+col);
        const keel=.083+.038*(1-Math.abs(q))+.022*Math.cos(row*3.3+col);
        s.tube(rowsWithBone([[x,y-.057,z,size,depth],[x+q*.016,y+.006,z,size*1.02,depth],
          [x+q*.034,y+keel*.56,z-.031,size*.66,depth*.69],[x+q*.061,y+keel*.91,z-.075,size*.19,depth*.23],
          [x+q*.063,y+keel,z-.080,.012,.014]],bone),
        f=>tint(tint(0x646951,0xb3a781,smooth(0,.30,f)),0x77806a,smooth(.35,1,f)*.87),8,2,.65);
      }
      if (row%2===0||row===9) for (const side of [-1,1]) {
        horn(s,bone,[[side*w*.90,cy+h*.26,z,.115,.16],[side*(w+.06),cy+h*.32,z-.035,.104,.13],
          [side*(w+.28),cy+h*.52,z-.14,.049,.06],[side*(w+.39),cy+h*.58,z-.22,.007,.008]],0xb3a179,0x857b5e);
      }
    }
    for (const side of [-1,1]) {
      s.oval(side*.165,.91,-3.70,.29,.245,.505,rig.tail[2],
        (t,c,v)=>tint(0x857e66,0xb5a888,.26+.35*(v+1)*.5),0,15,9);
    }
  }
  function scales(s,key,d,rig) {
    if (key==="carno"||key==="rex"||key==="spino") {
      const span=key==="rex"?4.9:key==="spino"?3.2:3.35;
      for (let i=0;i<17;i++) {
        const z=-span*.61+span*i/16,[y,r,h]=outlineAt(d,z),bone=rig.spine(z);
        for (const side of [-1,1]) {
          const heightRatio=key==="carno"?.82:.73,x=r*Math.sqrt(1-heightRatio**2)*side;
          const sz=d.width*(key==="carno"?.10:.065)*(.80+.20*Math.sin(i*3+1));
          s.oval(x,y+h*heightRatio,z,sz*1.09,sz*.74,sz*1.45,bone,tint(d.pigments[2],d.pigments[4],i%3===0?.23:.11),0,8,4);
        }
      }
    }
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
  const caches=new WeakMap();
  function modelTemplate(T,key,cache) {
    if (cache.models[key]) return cache.models[key];
    const d=builds[key],s=new Sculpt(T),rig={legs:[],arms:[]};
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
    cache.models[key]={geometry,rig,bones:s.bones};
    return cache.models[key];
  }
  const signedAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));

  // A footprint lives in park coordinates until toe-off. Solve the leg back
  // to that print so a turning body cannot drag its planted foot sideways.
  function makeFeet(T,bones,legs) {
    const feet=legs.map(l=>{
      const thigh=bones[l.knee].position.clone(),shin=bones[l.hock].position.clone();
      const hipToAnkle=thigh.clone().add(shin).normalize();
      const bend=thigh.clone().addScaledVector(hipToAnkle,-thigh.dot(hipToAnkle)).normalize();
      return {l,upper:thigh.length(),lower:shin.length(),thigh:thigh.normalize(),
        shin:shin.normalize(),bend,x:0,z:0,yaw:0,swing:1,wasStance:true};
    });
    const axis=new T.Vector3(),knee=new T.Vector3(),direction=new T.Vector3(),ankle=new T.Vector3();
    const ankleRotation=new T.Quaternion(),shinRotation=new T.Quaternion(),angles=new T.Euler(0,0,0,"YXZ");
    function solve(foot,x,y,z,yaw,pitch,roll,hipHeight) {
      const l=foot.l,hip=bones[l.hip];
      ankleRotation.setFromEuler(angles.set(pitch,yaw,roll,"YXZ"));
      ankle.copy(bones[l.ball].position).applyQuaternion(ankleRotation).multiplyScalar(-1);
      ankle.x+=x;ankle.y+=y;ankle.z+=z;
      const dx=ankle.x-l.x,dz=ankle.z-l.z,reach=(foot.upper+foot.lower)*.996;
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
    return {feet,solve};
  }
  function markHide(material,d,key,variant) {
    // Pigment is evaluated before skinning so that the broken bars follow a
    // flexing shoulder continuously across the leg and trunk.
    material.onBeforeCompile=shader=>{
      shader.uniforms.hideWidth={value:d.width};
      shader.uniforms.hideVariant={value:variant*2.3};
      shader.uniforms.hidePatches={value:({brachio:.86,trike:.74,anky:.80,carno:.51,stego:.35,spino:.21})[key]||0};
      shader.vertexShader=shader.vertexShader.replace("#include <common>",[
        "#include <common>","attribute float hideWeight;","varying float vHideWeight;","varying vec3 vHidePoint;"
      ].join("\n")).replace("#include <begin_vertex>",[
        "#include <begin_vertex>","vHideWeight = hideWeight;","vHidePoint = position;"
      ].join("\n"));
      shader.fragmentShader=shader.fragmentShader.replace("#include <common>",[
        "#include <common>","varying float vHideWeight;","varying vec3 vHidePoint;","uniform float hideWidth;","uniform float hideVariant;","uniform float hidePatches;"
      ].join("\n")).replace("#include <color_fragment>",[
        "#include <color_fragment>",
        "vec3 p = vHidePoint / hideWidth;",
        "float flow = p.z*5.40 + p.y*1.42 + 1.53*sin(p.y*1.86 + p.z*.59 + hideVariant) + .51*sin(p.z*2.14 - p.y*.92);",
        "float finger = sin(flow) + .21*cos(flow*2.22 + p.y*.93);",
        "float breaks = .43 + .57*smoothstep(-.80,.60,cos(p.y*2.13 - p.z*1.2 + .47*sin(p.z*3.2)));",
        "float bars = smoothstep(.22,.79,finger)*breaks;",
        "float pale = smoothstep(-.34,.01,finger)*(1.0-smoothstep(.03,.36,finger))*breaks;",
        "float blotch = sin(p.z*3.76 + .89*cos(p.y*2.92)) * cos(p.y*2.80 + .94*sin(p.z*2.05));",
        "bars = mix(bars,smoothstep(-.10,.59,blotch)*breaks,hidePatches);",
        "pale = mix(pale,smoothstep(-.24,-.03,blotch)*(1.0-smoothstep(-.01,.27,blotch))*breaks*.85,hidePatches);",
        "float marks = vHideWeight * (.57 + .43*smoothstep(.3,2.6,p.y));",
        "diffuseColor.rgb *= mix(vec3(1.0),vec3(.32,.40,.38),bars*marks*.89);",
        "diffuseColor.rgb += vec3(.052,.047,.028)*pale*marks;",
        "float folds = sin(p.z*22.0+p.y*5.8+2.6*cos(p.y*2.2+p.z*.94));",
        "diffuseColor.rgb *= 1.0-.095*vHideWeight*smoothstep(.61,.96,folds)*breaks;"
      ].join("\n"));
    };
    material.customProgramCacheKey=()=>"island-hide-v2";
  }
  island.makeCreature = function makeCreature(T,speciesKey,variant=.5) {
    const entry=island.species[speciesKey];
    if (!entry) throw new Error("Unknown island animal: "+speciesKey);
    let cache=caches.get(T);
    if (!cache) {cache={models:Object.create(null),textures:makeSkinTexture(T)};caches.set(T,cache);}
    const key=entry.model,d=builds[key],template=modelTemplate(T,key,cache),r=template.rig;
    const n=Number.isFinite(variant)?clamp(variant,0,1):.5;
    const group=new T.Group();group.name=entry.name;
    const material=new T.MeshStandardMaterial({
      vertexColors:true,roughness:.86,metalness:0,map:cache.textures.color,bumpMap:cache.textures.bump,
      bumpScale:key==="raptor"?.0025:.010
    });
    markHide(material,d,key,n);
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
    const {feet,solve}=makeFeet(T,bones,r.legs);
    const pivotRadius=Math.max(pace*.46,...r.legs.map(l=>Math.hypot(l.ballX,l.ballZ)));
    let ground=null,lastX=NaN,lastZ=NaN,lastYaw=NaN,turn=0,previewX=0,previewZ=0;
    let lastTime=null,gait=n*.61,blend=0,posture=0,startState=0,currentState="",lastPhase=null;
    function animate(time,speed=0,state="idle",phase=0) {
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
      if (reset) {gait=(phase/tau+.61*n)%1;blend=0;posture=0;}
      if (state!==currentState || reset) {startState=time;currentState=state;}
      lastTime=time;
      const age=Math.max(0,time-startState),calm=state==="calm";
      const moving=Math.hypot(vx,vz)/scale,pivot=Math.abs(yawSpeed)*pivotRadius;
      const footSpeed=Math.max(moving,pivot);
      const approach=1-Math.exp(-dt*8);
      turn=reset?0:mix(turn,yawSpeed,approach);
      blend+= (clamp(footSpeed/(entry.walkSpeed*.63),0,1)-blend)*approach;
      gait=(gait+dt*footSpeed/pace)%1;
      const height=(wx,wz)=>ground?ground(wx,wz):baseY;
      const localHeight=(lx,lz)=>(height(x+(cos*lx+sin*lz)*scale,z+(cos*lz-sin*lx)*scale)-baseY)/scale;
      const slopeX=clamp((localHeight(d.width,0)-localHeight(-d.width,0))/(2*d.width),-.5,.5);
      const slopeZ=clamp((localHeight(0,pace)-localHeight(0,-pace))/(2*pace),-.5,.5);
      const warning=state==="warn",strike=state==="strike"||state==="bite",recover=state==="recover";
      const brace=warning?smooth(0,.33,age):0;
      const defend=state==="defend"?smooth(0,.24,age):0;
      const flinch=state==="flinch"?Math.sin(Math.PI*clamp(age/.48,0,1)):0;
      const down=state==="down"?smooth(0,1.15,age):0;
      const duration=key==="raptor"?.36:key==="rex"?.52:.40;
      const lunge=strike?Math.sin(Math.PI*clamp(age/duration,0,1)):0;
      const recoil=recover?(1-smooth(0,.46,age)):0;
      // The raptor bounds off its hind feet. Larger hunters keep their feet
      // loaded and drive the bite from the ribcage and neck.
      const pounce=key==="raptor"?lunge:0;
      bones[r.root].position.set(0,pounce*.13,pounce*.19);
      const breathing=Math.sin(time*(key==="raptor"?2.7:1.28)+offset)*(1-.83*down);
      body.scale.set(1+breathing*.009,1+breathing*.006,1);
      const drop=d.hip[1]*(brace*.055+defend*.075+flinch*.060+recoil*.030+blend*.024+down*.39);
      body.position.y=d.hip[1]+slopeZ*d.hip[0]-drop+blend*d.hip[1]*.016*Math.sin(gait*tau*2-.55);
      body.position.z=d.hip[0]+d.width*(lunge*(key==="rex"?.32:.23)-brace*.07);
      body.rotation.x=-Math.atan(slopeZ)*.86+lunge*(key==="carno"?.16:.055)+down*.075;
      body.rotation.z=Math.atan(slopeX)*.78+blend*.027*Math.sin(gait*tau)-turn*.031+(flinch*.10+down*.15)*(n>.5?1:-1);
      const low=calm?.23:state==="graze"?(key==="brachio"?.07:.31):state==="feed"?.40:state==="stalk"?.12:
        warning?(key==="carno"?.25:key==="spino"?.15:key==="rex"?-.09:.08):
        state==="alert"?-.14:state==="flee"?(key==="brachio"?-.21:-.10):0;
      posture+=(low-posture)*approach;
      const graze=state==="graze"||state==="feed";
      const reach=key==="brachio"?.61:1;
      const watching=state==="alert"||state==="stalk"||warning||state==="chase";
      const defensiveHead=key==="trike"?.41:key==="brachio"?-.17:.12;
      const reachDown=key==="spino"?.42:key==="carno"?.21:.12;
      neck.rotation.x=reach*(posture+(graze?.057:.014)*Math.sin(time*(graze?1.9:1.25)+offset))+reachDown*lunge-recoil*.10+defend*defensiveHead-flinch*.15+down*(key==="brachio"?.67:.18);
      neck.rotation.y=(calm?.026:graze?.085:.044)*Math.sin(time*.73+offset)*(1-down)+turn*(key==="brachio"?.065:.13)+down*.34;
      const scan=Math.sin(time*(key==="raptor"?1.64:.67)+offset*1.9);
      head.rotation.y=(watching?.145:.085)*(key==="raptor"?Math.tanh(3*scan):scan)*(1-down)-neck.rotation.y*.17+turn*.09+flinch*.20;
      head.rotation.x=posture*(entry.predator?.40:.63)+.018*Math.sin(time*1.68+offset)+.12*lunge+defend*defensiveHead*.36;
      if (r.high!==r.neck) {
        bones[r.high].rotation.y=.048*Math.sin(time*.43+offset)+posture*.10;
        bones[r.high].rotation.x=.04*Math.sin(time*.49)+posture*.23+down*.54;
      }
      jaw.rotation.x=entry.predator ?
        .038+.021*(1+breathing)+(state==="feed"?.12*(1+Math.sin(time*4.2)):0)+brace*.17+lunge*.48 :
        (graze?.022:.009)*(1+Math.sin(time*(graze?3.7:1.69)+offset))*(1-down);
      r.tail.forEach((joint,i)=>{
        const b=bones[joint];
        b.rotation.y=(.034+i*.024)*Math.sin(time*(calm?.52:.82)-i*.66+offset)*(1-down)
          +blend*(.035+i*.018)*Math.sin(gait*tau-i*.68)-turn*(.09-i*.015);
        if ((key==="anky"||key==="stego") && defend) {
          const sweep=key==="anky"?.86:1.12;
          b.rotation.y+=Math.sin(clamp(age/sweep,0,1)*tau)*(.23+i*.078);
        }
        b.rotation.x=.014*Math.sin(time*.74-i*.62+offset)-posture*.045;
      });
      r.arms.forEach((joint,i)=>{
        bones[joint].rotation.x=blend*.14*Math.sin(gait*tau+i*Math.PI)+posture*.19-lunge*.25;
        bones[joint].rotation.z=(i?1:-1)*(key==="raptor"?(brace*.22+lunge*.65):0);
      });
      feet.forEach((foot,i)=>{
        const l=foot.l,f=(gait+legPhase[i])%1,stance=f<.60;
        const homeX=x+(cos*l.ballX+sin*l.ballZ)*scale,homeZ=z+(cos*l.ballZ-sin*l.ballX)*scale;
        if (reset) {foot.x=homeX;foot.z=homeZ;foot.yaw=yaw;foot.swing=1;foot.wasStance=stance;}
        const separation=Math.hypot(foot.x-homeX,foot.z-homeZ)/scale;
        const overdue=separation>pace*.53;
        const settle=footSpeed<.015 && separation>pace*.13 && feet.every(other=>other.swing>=1);
        if (!reset && foot.swing>=1 && ((foot.wasStance&&!stance)||overdue||settle)) {
          foot.fromX=foot.x;foot.fromZ=foot.z;foot.fromYaw=foot.yaw;foot.swing=0;
          foot.duration=clamp(.40*pace/Math.max(.01,footSpeed),.095,key==="raptor"?.22:.43);
          const ahead=foot.duration*1.55,heading=yaw+clamp(yawSpeed*ahead,-.72,.72);
          foot.toX=x+vx*ahead+(Math.cos(heading)*l.ballX+Math.sin(heading)*l.ballZ)*scale;
          foot.toZ=z+vz*ahead+(Math.cos(heading)*l.ballZ-Math.sin(heading)*l.ballX)*scale;
          foot.toYaw=heading;
        }
        foot.wasStance=stance;
        let lift=0;
        const swinging=foot.swing<1;
        if (swinging) {
          foot.swing=Math.min(1,foot.swing+dt/foot.duration);
          const progress=smooth(0,1,foot.swing);
          foot.x=mix(foot.fromX,foot.toX,progress);foot.z=mix(foot.fromZ,foot.toZ,progress);
          foot.yaw=foot.fromYaw+signedAngle(foot.toYaw-foot.fromYaw)*progress;
          lift=Math.sin(Math.PI*foot.swing)*l.h*(entry.predator?.145:.095);
        }
        if (reset || swinging || !ground) {
          foot.floor=height(foot.x,foot.z);
          const span=l.h*scale*(entry.predator?.215:.12),s=Math.sin(foot.yaw),c=Math.cos(foot.yaw);
          const forward=(height(foot.x+s*span,foot.z+c*span)-foot.floor)/span;
          const right=(height(foot.x+c*span,foot.z-s*span)-foot.floor)/span;
          foot.pitch=-Math.atan(clamp(forward,-.65,.65));
          foot.roll=Math.atan(clamp(right,-.65,.65)*Math.cos(foot.pitch));
          foot.pad=l.ballY*Math.sqrt(1+Math.tan(foot.pitch)**2+Math.tan(foot.roll)**2);
        }
        const wx=(foot.x-x)/scale,wz=(foot.z-z)/scale;
        const footY=(foot.floor-baseY)/scale+foot.pad+lift;
        const hipY=l.h+l.x*slopeX+l.z*slopeZ-drop;
        solve(foot,cos*wx-sin*wz,footY,sin*wx+cos*wz,signedAngle(foot.yaw-yaw),
          foot.pitch,foot.roll,hipY);
      });
    }
    animate(0,0,"idle");
    return {group,mesh,animate,setGroundSampler(fn){ground=fn;previewX=0;previewZ=0;lastX=NaN;},
      dispose(){skeleton.dispose();material.dispose();}};
  };
})();
