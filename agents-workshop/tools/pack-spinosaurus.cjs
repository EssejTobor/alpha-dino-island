"use strict";
const fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process");
const archive=require("./model-archive.cjs");
const file="spinosaurus Water.glb",data=fs.readFileSync(path.join(archive,file));
const n=data.readUInt32LE(12),doc=JSON.parse(data.subarray(20,20+n)),bin=data.subarray(28+n);
if(!doc.asset.extras.source.endsWith("4f2332ee93874d59a55fb60ed2873ec2"))throw Error("Expected Julian Johnson-Mortimer's Spinosaurus");
function buffer(id){
  const v=doc.bufferViews[id],start=v.byteOffset||0;
  return bin.subarray(start,start+v.byteLength);
}
function read(id){
  const a=doc.accessors[id],src=buffer(a.bufferView),T=({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType];
  if(doc.bufferViews[a.bufferView].byteStride&&doc.bufferViews[a.bufferView].byteStride!==({VEC2:8,VEC3:12})[a.type])throw Error("Unexpected layout");
  return new T(src.buffer,src.byteOffset+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3})[a.type]);
}
const parts=doc.meshes.map(m=>{
  const p=m.primitives[0];
  return {p:read(p.attributes.POSITION),uv:read(p.attributes.TEXCOORD_0),norm:read(p.attributes.NORMAL),idx:read(p.indices),id:p.material};
});

// Workshop only. Supply meshoptimizer@0.24.0 via NODE_PATH and ffmpeg on PATH.
// Both distance levels use the same unposed sculpt, UVs and joint order.
const {MeshoptSimplifier:S}=require("meshoptimizer");
const output=path.resolve(__dirname,"../../game/world/wildlife/species/spinosaurus");
const mix=(a,b,t)=>a+(b-a)*t;
function ease(a,b,x){
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
}
// Trace the curled spine from the hips to the paddle. Arc length becomes
// distance along the bind pose. The sail stays joined at the base.
const pathXZ=[[150,0],[144,-260],[145,-500],[152,-655],[180,-800],[218,-900],
  [272,-1000],[369,-1100],[528,-1200],[745,-1295],[970,-1340],[1197,-1365]];
const center=[[0,150],[320,127],[680,105],[930,117],[1230,150],[1500,130],[1800,87],[2110,29]];
function torso(z){
  const i=center.findIndex(([d])=>d>z),[a,x]=center[i-1],[b,y]=center[i];
  return mix(x,y,(z-a)/(b-a));
}
function straighten(x,z){
  if(z>=0)return [x-torso(z),z];
  let best=Infinity,out,d=0;
  for(let i=1;i<pathXZ.length;i++){
    const [a,b]=pathXZ[i-1],[c,e]=pathXZ[i],len=Math.hypot(c-a,e-b),u=(c-a)/len,v=(e-b)/len;
    const h=Math.max(0,Math.min(len,(x-a)*u+(z-b)*v));
    const r=Math.hypot(x-a-h*u,z-b-h*v);
    if(r<best){best=r;out=[(z-b)*u-(x-a)*v,-d-h];}
    d+=len;
  }
  return out;
}
const bones=[];
function bone(name,parent,x,y,z){
  return bones.push([name,parent,x,y,z])-1;
}
const root=bone("body",-1,0,2.6,0),neck=bone("neck",root,0,2.78,3.1);
const skull=bone("skull",neck,0,2.85,4.76),jaw=bone("jaw",skull,0,2.62,5.23);
const tail=Array.from({length:9},(_,i)=>bone("tail"+i,i?bones.length-1:root,0,2.32,-.54-.68*i));
const limbs=[-1,1].map(side=>{
  const joint=(name,parent,x,y,z)=>bone(name+(side<0?"L":"R"),parent,x*side,y,z);
  const arm=joint("arm",root,.58,2.26,2.97),elbow=joint("elbow",arm,.68,1.83,3.19);
  const hand=joint("hand",elbow,.68,1.42,3.75);
  const hip=joint("hip",root,.54,2.64,.14),knee=joint("knee",hip,.66,1.58,.67);
  const hock=joint("hock",knee,.66,.89,-.32),foot=joint("foot",hock,.66,.225,-.08);
  return {arm,elbow,hand,hip,knee,hock,foot};
});
function skin(id,x,y,z,side){
  let joints=[],weights=[];
  function blend(a,b,t){
    const w=Math.round(255*t);
    joints=[a,b,0,0];weights=[255-w,w,0,0];
  }
  const unit=.003,base=865;
  let [X,Z]=straighten(x,z),Y=(y-base)*unit;
  X*=unit;Z*=unit;
  if(side){
    // Use the extended forelimb and bent hindlimb on both sides so
    // neither foot inherits the trailing pose of the swimming sculpture.
    const b=limbs[side===1?1:0];
    if(z>600){
      X=side*(torso(z)-x)*unit;
      if(y>1570)blend(root,b.arm,ease(1710,1570,y));
      else if(z<1180)blend(b.arm,b.elbow,ease(1590,1420,y));
      else blend(b.elbow,b.hand,ease(1430,1300,y));
    }else{
      const shin=ease(1545,1320,y)*ease(245,-120,z);
      const ankle=ease(1385,1210,y)*ease(0,-160,z);
      const toe=ease(1170,1030,y);
      const s=(y-1310)*unit,t=(z+223)*unit;
      const u=(y-1095)*unit,v=(z+211)*unit;
      // Rotate each segment around its own joint before weighting it.
      X=side*((x-150)*unit-ease(1630,1380,y)*.085-ease(1310,1120,y)*.29);
      Y=mix(mix(Y,.89+s*.89+t*.47,shin),.89+s*.94+t*.33,ankle);
      Z=mix(mix(Z,.14+(z-47)*unit+ease(1750,1400,y)*.13,-.32+t*.89-s*.47,shin),-.32+t*.94-s*.33,ankle);
      Y=mix(Y,Math.max(.005,.134+v*.41+u*.23),toe);
      Z=mix(Z,-.08-u*1.23+v*.06,toe);
      if(y>1600)blend(root,b.hip,ease(1975,1600,y));
      else if(ankle<.01)blend(b.hip,b.knee,shin);
      else if(y>1180)blend(b.knee,b.hock,ankle);
      else blend(b.hock,b.foot,toe);
    }
  }else if(Z<0){
    const t=Math.max(0,Math.min(9,(-Z-.18)/.68)),i=Math.floor(t);
    blend(i?tail[i-1]:root,tail[Math.min(i,8)],t-i);
  }else if(Z<4.02)blend(root,neck,ease(2.52,3.95,Z));
  else if(Z<5.1)blend(neck,skull,ease(4.09,5.06,Z));
  else{
    const lip=1758-(z-1770)*.28;
    blend(skull,jaw,ease(1735,1880,z)*ease(lip+6,lip-7,y));
  }
  return {p:[X,Y,Z],joints,weights};
}


function components(p,idx){
  const parent=Array.from({length:p.length/3},(_,i)=>i),seen=new Map();
  function find(i){return parent[i]===i?i:parent[i]=find(parent[i]);}
  for(let i=0;i<parent.length;i++){
    const k=p[i*3]+","+p[i*3+1]+","+p[i*3+2];
    if(seen.has(k))parent[i]=seen.get(k);else seen.set(k,i);
  }
  for(let i=0;i<idx.length;i+=3){
    const a=find(idx[i]);parent[find(idx[i+1])]=parent[find(idx[i+2])]=a;
  }
  const groups=new Map();
  for(let i=0;i<parent.length;i++){
    const k=find(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i);
  }
  return [...groups.values()];
}

// The upper limbs are open at the torso. Walk each shared border in
// the same direction and match the two sides by distance along the rim.
const keyAt=(p,i)=>p.subarray(i*3,i*3+3).join(",");
function borders(){
  const links=new Map(),body=parts.find(m=>m.id===2);
  for(const {p,id} of parts)if(id===1)
    for(let i=0;i<p.length/3;i++)links.set(keyAt(p,i),new Set());
  for(let i=0;i<body.idx.length;i+=3)for(let j=0;j<3;j++){
    const a=keyAt(body.p,body.idx[i+j]),b=keyAt(body.p,body.idx[i+(j+1)%3]);
    if(!links.has(a)||!links.has(b))continue;
    // An edge shared by two triangles is inside the body patch.
    if(links.get(a).has(b)){links.get(a).delete(b);links.get(b).delete(a);}
    else{links.get(a).add(b);links.get(b).add(a);}
  }
  const rings={},match=new Map();
  for(const [k,n] of links)if(n.size){
    if(n.size!==2)throw Error("Unexpected limb seam");
    const [x,,z]=k.split(",").map(Number),side=x>100?1:-1;
    (rings[side*(z>600?2:1)]??=[]).push(k);
  }
  function trace(keys){
    const top=keys.sort((a,b)=>+b.split(",")[1]-a.split(",")[1])[0];
    const result=[top];
    let last=top,k=[...links.get(top)].sort((a,b)=>+b.split(",")[2]-a.split(",")[2])[0];
    while(k!==top){
      result.push(k);
      if(result.length>keys.length)throw Error("Open seam");
      const next=[...links.get(k)].find(other=>other!==last);
      last=k;k=next;
    }
    if(result.length!==keys.length)throw Error("Multiple rings");
    return result;
  }
  for(const source of [1,-2]){
    const a=trace(rings[source]),b=trace(rings[-source]);
    const count=Math.min(a.length,b.length);
    for(const [ring,sign] of [[a,1],[b,-1]]){
      for(let i=0;i<ring.length;i++){
        const j=Math.round(Math.floor(i*count/ring.length)*a.length/count);
        match.set(ring[i],[a[j].split(",").map(Number),sign*Math.sign(source)]);
      }
    }
  }
  return match;
}
const rims=borders();
function geometry(far){
  const pos=[],uv=[],joint=[],weight=[],index=[],groups=[];
  for(let id=0;id<6;id++){
    const start=index.length;
    for(const part of parts.filter(m=>m.id===id)){
      const p=part.p,ratio=(far?[.04,.026,.018,.023,.15,.2]:[.21,.12,.085,.11,.65,.85])[id];
      const tri=S.simplifyWithAttributes(new Uint32Array(part.idx),p,3,part.uv,2,[.02,.02],null,
        3*Math.max(1,Math.floor(part.idx.length*ratio/3)),.04,["LockBorder"])[0];
      const remap=new Map(),teeth=new Map();
      if(id===4)for(const tooth of components(p,part.idx)){
        const z=tooth.reduce((s,i)=>s+p[i*3+2],0)/tooth.length;
        if(z<1690)continue;
        const y=tooth.reduce((s,i)=>s+p[i*3+1],0)/tooth.length;
        for(const i of tooth)teeth.set(i,y<1758-.28*(z-1770)?jaw:skull);
      }
      function push(i,side){
        const key=i*3+side;
        if(!remap.has(key)){
          remap.set(key,pos.length/3);
          const rim=id===1||id===2?rims.get(keyAt(p,i)):null;
          const v=rim?skin(1,...rim[0],side||rim[1]):skin(id,p[3*i],p[3*i+1],p[3*i+2],side);
          if(teeth.has(i)){v.joints=[teeth.get(i),0,0,0];v.weights=[255,0,0,0];}
          pos.push(...v.p);uv.push(part.uv[i*2],part.uv[i*2+1]);
          joint.push(...v.joints);weight.push(...v.weights);
        }
        index.push(remap.get(key));
      }
      for(let i=0;i<tri.length;i+=3){
        const a=tri[i],b=tri[i+1],c=tri[i+2],x=p[a*3],z=p[a*3+2];
        if((id===1||id===4)&&z<1450){
          const side=z<600?1:-1;
          if((x-100)*side<0)continue;
          push(a,side);push(b,side);push(c,side);
          push(a,-side);push(c,-side);push(b,-side);
        }else{push(a,0);push(b,0);push(c,0);}
      }
    }
    groups.push([start,index.length-start,id]);
  }
  const encode=(T,a)=>Buffer.from(new T(a).buffer).toString("base64"),wide=pos.length/3>65535;
  console.log({far,vertices:pos.length/3,triangles:index.length/3});
  return {file,groups,wide,position:encode(Float32Array,pos),uv:encode(Float32Array,uv),
    joint:encode(Uint8Array,joint),weight:encode(Uint8Array,weight),index:encode(wide?Uint32Array:Uint16Array,index)};
}
function texture(i,size){
  const image=doc.images[doc.textures[i].source];
  const bytes=execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-i","pipe:0","-vf","scale="+size+":"+size,
    "-frames:v","1","-c:v","libwebp","-quality","89","-f","webp","pipe:1"],{input:buffer(image.bufferView),maxBuffer:16e6});
  // Some ffmpeg builds append a size fixup when writing to a pipe.
  const sizeVP8=bytes.readUInt32LE(16),end=20+sizeVP8+(sizeVP8&1);
  if(bytes.toString("ascii",12,16)!=="VP8 "||end>bytes.length)throw Error("Unexpected WebP");
  bytes.writeUInt32LE(end-8,4);
  return "data:image/webp;base64,"+bytes.subarray(0,end).toString("base64");
}
S.ready.then(()=>{
  for(const far of [true,false]){
    const model=geometry(far);
    if(far)model.bones=bones;
    model.maps=(far?[256,256,256,256,64,64]:[2048,1536,2048,1536,512,512]).map((size,i)=>texture(i,size));
    model.mats=doc.materials.map((m,map)=>({map,roughness:[.71,.77,.74,.7,.48,.28][map],color:map===5?[.58,.58,.58]:[1,1,1]}));
    const prefix=far?"window.DinoIsland.spinoBind=":'window.DinoIsland.registerLandArt("spino",';
    fs.writeFileSync(path.join(output,far?"bind.js":"model.js"),
      "// Julian Johnson-Mortimer, CC BY 4.0. See CREDITS.md and pack-spinosaurus.cjs.\n"+prefix+JSON.stringify(model)+(far?";\n":");\n"));
  }
});

