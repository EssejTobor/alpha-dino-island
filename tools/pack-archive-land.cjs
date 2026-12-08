"use strict";
// Developer-side conversion. Sample the supplied meshes, preserve UV seams and fit their hides
// to the game's articulated encounter rigs so terrain walking and injury poses keep working.
const fs=require("node:fs"), path=require("node:path"), {execFileSync}=require("node:child_process");
const archive=require("./model-archive.cjs"), root=path.resolve(__dirname,"..");
global.window={};
for(const script of ["vendor/three-r187.classic","settings","creatures","expedition-models","watershed-species","expedition-species"])require(path.join(root,script+".js"));
const T=window.FlightThree, I=window.DinoIsland;
const sources={
  "anky": "dino_-_ankylosaurus",
  "baryonyx": "baryonyx",
  "brachio": "brachiosaurus_ar_card",
  "carno": "carnotaurus",
  "gallimimus": "gallimimus",
  "iguanodon": "iguanodon",
  "indoraptor": "indoraptor",
  "pachycephalosaurus": "pachycephalosaurus_animation",
  "raptor": "velociraptor",
  "rex": "tyrannosaurus_rex",
  "stego": "Stegosaurus",
  "styracosaurus": "styracosaurus_animated",
  "titanosaurus": "titanosaurus",
  "trike": "triceratops"
};
const sizes={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4};
const readers={5120:"readInt8",5121:"readUInt8",5122:"readInt16LE",5123:"readUInt16LE",5125:"readUInt32LE",5126:"readFloatLE"};
const widths={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
function pack(key){
  const file=sources[key]+".glb",buffer=fs.readFileSync(path.join(archive,file));
  const docEnd=20+buffer.readUInt32LE(12), doc=JSON.parse(buffer.toString("utf8",20,docEnd)),bin=buffer.subarray(docEnd+8);
  function accessor(id){
    const a=doc.accessors[id],v=doc.bufferViews[a.bufferView], sz=sizes[a.componentType],offset=(v.byteOffset||0)+(a.byteOffset||0);
    return (i,k=0)=>bin[readers[a.componentType]](offset+i*(v.byteStride||sz*widths[a.type])+k*sz);
  }
  const nodes=doc.nodes.map(n=>{
    const o=new T.Object3D();
    if(n.matrix)o.applyMatrix4(new T.Matrix4().fromArray(n.matrix));
    else{o.position.fromArray(n.translation||[0,0,0]);o.quaternion.fromArray(n.rotation||[0,0,0,1]);o.scale.fromArray(n.scale||[1,1,1]);}
    return o;
  });
  doc.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>nodes[i].add(nodes[c])));
  const clip=doc.animations?.find(a=>/^(Idle|Steg\|Idle1A|sk92_idle_triceratops|sk90_idle_trex)$/i.test(a.name))||doc.animations?.[0];
  for(const ch of clip?.channels||[]){
    const o=nodes[ch.target.node],which={translation:o.position,rotation:o.quaternion,scale:o.scale}[ch.target.path];
    if(!which)continue;
    const sample=accessor(clip.samplers[ch.sampler].output);
    which.fromArray(Array.from({length:which.isQuaternion?4:3},(_,k)=>sample(0,k)));
  }
  nodes.forEach(n=>n.updateWorldMatrix(true,false));
  const mats=[],maps=[],mapIndex=new Map(),sourceMaterials=new Map();
  function material(id){
    if(sourceMaterials.has(id))return sourceMaterials.get(id);
    const m=doc.materials[id],pbr=m.extensions?.KHR_materials_pbrSpecularGlossiness || m.pbrMetallicRoughness || {};
    const tex=pbr.baseColorTexture||pbr.diffuseTexture;
    const s={color:(pbr.baseColorFactor||pbr.diffuseFactor||[1,1,1]).slice(0,3),map:-1};
    if(tex){
      const img=doc.textures[tex.index].source;
      if(!mapIndex.has(img)){
        const view=doc.bufferViews[doc.images[img].bufferView],start=view.byteOffset||0;
        let data=execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-i","pipe:0","-vf","scale='min(1024,iw)':'min(1024,ih)':force_original_aspect_ratio=decrease","-frames:v","1","-c:v","libwebp","-quality","86","-f","webp","pipe:1"],{input:bin.subarray(start,start+view.byteLength),maxBuffer:16*1024*1024});
        // ffmpeg cannot seek backwards on stdout to finalize its RIFF length.
        if(data.toString("ascii",8,12)!=="WEBP")throw Error("Invalid WebP in "+file);
        let end=12;
        while(end+8<=data.length){
          const size=data.readUInt32LE(end+4);
          if(end+8+size>data.length)throw Error("Incomplete WebP chunk in "+file);
          end+=8+size+(size%2);
        }
        data=data.subarray(0,end);data.writeUInt32LE(end-8,4);
        mapIndex.set(img,maps.length);maps.push("data:image/webp;base64,"+data.toString("base64"));
      }
      s.map=mapIndex.get(img);
    }
    let result=mats.findIndex(v=>JSON.stringify(v)===JSON.stringify(s));
    if(result<0){result=mats.length;mats.push(s);}
    sourceMaterials.set(id,result);return result;
  }
  const parts=[],box=new T.Box3();
  for(let n=0;n<doc.nodes.length;n++){
    const node=doc.nodes[n],i=node.mesh;if(i==null)continue;
    if(key==="iguanodon"&&i===2 ||key==="stego"&&i<4 ||key==="baryonyx"&&i!==4 ||key==="raptor"&&i===5)continue;
    const posed=["raptor","styracosaurus"].includes(key);
    const skin=posed&&doc.skins?.[node.skin],inverse=skin&&accessor(skin.inverseBindMatrices);
    const joints=skin&&skin.joints.map((ji,bi)=>new T.Matrix4().multiplyMatrices(nodes[ji].matrixWorld,new T.Matrix4().fromArray(Array.from({length:16},(_,k)=>inverse(bi,k)))));
    for(const p of doc.meshes[i].primitives){
      const pos=accessor(p.attributes.POSITION),uv=p.attributes.TEXCOORD_0!=null&&accessor(p.attributes.TEXCOORD_0);
      const joint=joints&&accessor(p.attributes.JOINTS_0),weight=joints&&accessor(p.attributes.WEIGHTS_0);
      const mat=doc.materials[p.material];
      const transform=(mat.pbrMetallicRoughness?.baseColorTexture||mat.extensions?.KHR_materials_pbrSpecularGlossiness?.diffuseTexture)?.extensions?.KHR_texture_transform;
      const count=doc.accessors[p.attributes.POSITION].count,verts=new Float32Array(count*3),uvs=new Float32Array(count*2);
      const tmp=new T.Vector3(),out=new T.Vector3(),part=new T.Vector3();
      for(let v=0;v<count;v++){
        tmp.set(pos(v,0),pos(v,1),pos(v,2));out.copy(tmp);
        if(joints){out.set(0,0,0);for(let k=0;k<4;k++){const w=weight(v,k);if(w)out.addScaledVector(part.copy(tmp).applyMatrix4(joints[joint(v,k)]),w);}}
        else if(posed || key==="iguanodon")out.applyMatrix4(nodes[n].matrixWorld);
        if(key==="anky")out.set(-out.x,out.z,out.y);
        if(key==="brachio"||key==="raptor"||key==="baryonyx")out.set(-out.x,out.y,-out.z);
        if(key==="gallimimus")out.set(-out.z,out.y,out.x);
        box.expandByPoint(out);out.toArray(verts,3*v);
        if(uv){
          const u=uv(v,0)*(transform?.scale?.[0]??1),t=uv(v,1)*(transform?.scale?.[1]??1);
          const a=transform?.rotation||0;
          uvs[2*v]=(transform?.offset?.[0]||0)+Math.cos(a)*u-Math.sin(a)*t;
          uvs[2*v+1]=(transform?.offset?.[1]||0)+Math.sin(a)*u+Math.cos(a)*t;
        }
      }
      parts.push({verts,uvs,index:p.indices!=null?Array.from({length:doc.accessors[p.indices].count},(_,idx)=>accessor(p.indices)(idx)):Array.from({length:count},(_,idx)=>idx),mat:material(p.material)});
    }
  }
  const model=I.makeCreature(T,key,.5),proxy=model.mesh.geometry;
  proxy.computeBoundingBox();const target=proxy.boundingBox;
  const srcSize=box.getSize(new T.Vector3()),targetSize=target.getSize(new T.Vector3());
  const vertex=proxy.attributes.position, joints=proxy.attributes.skinIndex, weights=proxy.attributes.skinWeight;
  const near=nearestVertexTree(vertex);
  const groups=[],positions=[],texcoords=[],jointList=[],weightList=[],indices=[];
  const total=parts.reduce((n,p)=>n+p.index.length/3,0);
  const quant=total>90000?srcSize.z*.0065:total>48000?srcSize.z*.003:0;
  const mean=new Map();
  const voxel=p=>p.map(n=>Math.round(n/quant)).join(",");
  if(quant)for(const part of parts)for(let i=0;i<part.verts.length;i+=3){
    const p=Array.from(part.verts.subarray(i,i+3)),id=voxel(p),c=mean.get(id)||[0,0,0,0];
    c[0]+=p[0];c[1]+=p[1];c[2]+=p[2];c[3]++;mean.set(id,c);
  }
  const lattice=new Map();
  function influences(coords){
    const dims=[16,28,48],v=coords.map((n,k)=>(n-target.min.getComponent(k))/targetSize.getComponent(k)*dims[k]);
    const lo=v.map(Math.floor),frac=v.map((n,k)=>n-lo[k]),sum=new Map();
    for(let mask=0;mask<8;mask++){
      const ix=lo.map((n,k)=>n+((mask>>k)&1)),id=ix.join(",");
      if(!lattice.has(id))lattice.set(id,near(...ix.map((n,k)=>target.min.getComponent(k)+n/dims[k]*targetSize.getComponent(k))));
      const best=lattice.get(id),mix=frac.reduce((s,f,k)=>s*((mask>>k)&1?f:1-f),1);
      for(let k=0;k<4;k++){const j=joints.getComponent(best,k);sum.set(j,(sum.get(j)||0)+weights.getComponent(best,k)*mix);}
    }
    const top=[...sum].sort((a,b)=>b[1]-a[1]).slice(0,4),mass=top.reduce((s,row)=>s+row[1],0);
    const ws=Array.from({length:4},(_,k)=>Math.round(255*(top[k]?.[1]||0)/mass));
    ws[0]+=255-ws.reduce((a,b)=>a+b,0);weightList.push(...ws);
    jointList.push(...Array.from({length:4},(_,k)=>top[k]?.[0]||0));
  }
  for(const part of parts.sort((a,b)=>a.mat-b.mat)){
    const remap=[],cells=new Map(),step=quant;
    for(let i=0;i<part.verts.length/3;i++){
      const p=Array.from(part.verts.subarray(3*i,3*i+3)),u=part.uvs[2*i],v=part.uvs[2*i+1];
      // Cluster within UV neighborhoods as well as space to preserve island seams.
      const cell=step?[...p.map(n=>Math.round(n/step)),Math.round(u*45),Math.round(v*45)].join(","):i;
      let dst=cells.get(cell);
      if(dst===undefined){
        dst=positions.length/3;cells.set(cell,dst);
        const center=step?mean.get(voxel(p)):null;
        const coords=p.map((val,k)=>center?center[k]/center[3]:val).map((n,k)=>target.min.getComponent(k)+(n-box.min.getComponent(k))/srcSize.getComponent(k)*targetSize.getComponent(k));
        positions.push(...coords);texcoords.push(u,v);
        influences(coords);
      }
      remap.push(dst);
    }
    const start=indices.length;
    for(let i=0;i<part.index.length;i+=3){
      const a=remap[part.index[i]],b=remap[part.index[i+1]],c=remap[part.index[i+2]];
      if(a!==b&&a!==c&&b!==c)indices.push(a,b,c);
    }
    const prev=groups.at(-1);
    if(prev&&prev[2]===part.mat)prev[1]+=indices.length-start;
    else groups.push([start,indices.length-start,part.mat]);
  }
  const enc=a=>Buffer.from(a.buffer).toString("base64");
  const data={file,mats,maps,groups,position:enc(Float32Array.from(positions)),uv:enc(Float32Array.from(texcoords)),joint:enc(Uint8Array.from(jointList)),weight:enc(Uint8Array.from(weightList)),wide:positions.length/3>65535};
  data.index=enc((data.wide?Uint32Array:Uint16Array).from(indices));
  const dest=path.join(root,"archive-assets");fs.mkdirSync(dest,{recursive:true});
  fs.writeFileSync(path.join(dest,key+".js"),"window.DinoIsland.registerLandArt("+JSON.stringify(key)+","+JSON.stringify(data)+");\n");
  console.log(key,indices.length/3,"triangles",positions.length/3,"vertices",maps.length,"maps");
  model.dispose();
}
function nearestVertexTree(attribute){
  const point=Array.from({length:attribute.count},(_,i)=>[attribute.getX(i),attribute.getY(i),attribute.getZ(i)]);
  function build(ids,axis){
    if(!ids.length)return null;
    ids.sort((a,b)=>point[a][axis]-point[b][axis]);const i=ids.length>>1,next=(axis+1)%3;
    return {id:ids[i],axis,left:build(ids.slice(0,i),next),right:build(ids.slice(i+1),next)};
  }
  const tree=build(point.map((_,i)=>i),0);
  return (x,y,z)=>{
    const target=[x,y,z];let distance=Infinity,best=0;
    function visit(n){
      if(!n)return;
      const p=point[n.id],d=(p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2,delta=target[n.axis]-p[n.axis];
      if(d<distance){distance=d;best=n.id;}
      visit(delta<0?n.left:n.right);
      if(delta*delta<distance)visit(delta<0?n.right:n.left);
    }
    visit(tree);return best;
  };
}
for(const key of process.argv.length>2?process.argv.slice(2):Object.keys(sources))pack(key);
