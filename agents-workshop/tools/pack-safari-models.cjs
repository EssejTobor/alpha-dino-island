"use strict";
// Authoring only. The delivered classic scripts work offline and preserve the source skins.
const fs = require("node:fs"), path = require("node:path");
const {execFileSync} = require("node:child_process");
global.window = {};
require("../../game/engine/dependencies/three-r187.classic.js");
const T = window.FlightThree;
const root = path.resolve(__dirname,"../..");
const {speciesArt} = require("./game-files.cjs");
const sources = {
  godzilla: "godzilla_minus_one_-_godzillasaurus.glb",
  giganotosaurus: "giganotosaurus_jurassic_world.glb",
  allosaurus: "allosaurus_rigged.glb",
  mosasaurus: "mosasaurus.glb",
  plesiosaurus: "Plesiosaurus.glb"
};
const width = {VEC2:2,VEC3:3,VEC4:4,SCALAR:1,MAT4:16};
const read = {5121:["readUInt8",1],5123:["readUInt16LE",2],5125:["readUInt32LE",4],5126:["readFloatLE",4]};
function pack(key,file) {
  const src = fs.readFileSync(path.join(require("./model-archive.cjs"),file));
  const end = 20+src.readUInt32LE(12);
  const doc = JSON.parse(src.toString("utf8",20,end)),bin = src.subarray(end+8);
  function numbers(id) {
    const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],n=width[a.type];
    const [fn,size]=read[a.componentType],offset=(v.byteOffset||0)+(a.byteOffset||0);
    return Array.from({length:a.count*n},(_,i)=>bin[fn](offset+Math.floor(i/n)*(v.byteStride||size*n)+(i%n)*size));
  }
  const positions=[],normals=[],uv=[],weights=[],indices=[],joints=[];
  const weighted=new Set(), groups=[], colors=[];
  for(const m of doc.meshes) for(const p of m.primitives){
    if(key==="allosaurus" && m.name.includes("Crystalline"))continue;
    let attr=Object.fromEntries(Object.entries(p.attributes).map(([n,id])=>[n,numbers(id)]));
    let triangles=numbers(p.indices);
    if(key==="allosaurus"){
      attr=require("./cluster-allosaurus.cjs")(T,m.name,attr,triangles);
      triangles=attr.indices;for(const v of attr.COLOR)colors.push(Math.round(v*255));
    }
    groups.push([indices.length,triangles.length,p.material]);
    const base=positions.length/3;
    for(const v of attr.POSITION)positions.push(v);
    for(const v of attr.NORMAL)normals.push(Math.round(Math.max(-1,Math.min(1,v))*127));
    for(const v of attr.TEXCOORD_0)uv.push(v);
    for(const v of triangles)indices.push(base+v);
    const j=attr.JOINTS_0,w=attr.WEIGHTS_0;
    for(let i=0;i<j.length;i+=4){
      const row=w.slice(i,i+4).map(v=>Math.round(v*255));
      const max=row.indexOf(Math.max(...row));
      row[max]+=255-row.reduce((sum,v)=>sum+v,0);
      for(let n=0;n<4;n++){joints.push(j[i+n]);weights.push(row[n]);if(row[n])weighted.add(j[i+n]);}
    }
  }
  const fields={},buffers=[];
  let bytes=0;
  function field(name,array,size,normalized=false) {
    const padding=(4-bytes%4)%4;
    if(padding){buffers.push(Buffer.alloc(padding));bytes+=padding;}
    fields[name]={offset:bytes,count:array.length,type:array.constructor.name,size,normalized};
    buffers.push(Buffer.from(array.buffer,array.byteOffset,array.byteLength));
    bytes+=array.byteLength;
  }
  field("position",Float32Array.from(positions),3);
  field("normal",Int8Array.from(normals),3,true);
  if(uv.length)field("uv",Float32Array.from(uv),2);
  if(colors.length)field("color",Uint8Array.from(colors),3,true);
  field("skinIndex",Uint16Array.from(joints),4);
  field("skinWeight",Uint8Array.from(weights),4,true);
  field("index",positions.length/3>65535?Uint32Array.from(indices):Uint16Array.from(indices),1);
  const skin=doc.skins[0],inverse=numbers(skin.inverseBindMatrices);
  const parents=new Map(),byNode=new Map(skin.joints.map((node,i)=>[node,i])),rest=new Map();
  doc.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>parents.set(c,i)));
  function restMatrix(id) {
    if(rest.has(id))return rest.get(id);
    const i=byNode.get(id),n=doc.nodes[id];
    let m=new T.Matrix4();
    if(weighted.has(i) || (i!==undefined && ["mosasaurus","plesiosaurus"].includes(key))) m.fromArray(inverse,i*16).invert();
    else {
      if(n.matrix)m.fromArray(n.matrix);
      else m.compose(new T.Vector3(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),new T.Vector3(...(n.scale||[1,1,1])));
      if(parents.has(id))m.premultiply(restMatrix(parents.get(id)));
    }
    rest.set(id,m);return m;
  }
  const bones=skin.joints.map(id=>{
    const parent=parents.get(id),matrix=restMatrix(id).clone(),p=byNode.get(parent)??-1;
    if(p>=0)matrix.premultiply(restMatrix(parent).clone().invert());
    return [doc.nodes[id].name,p,matrix.toArray().map(v=>Number(v.toPrecision(9)))];
  });
  field("inverse",Float32Array.from(inverse),16);
  function packTexture(material){
  const tex=material.pbrMetallicRoughness?.baseColorTexture||material.extensions.KHR_materials_pbrSpecularGlossiness.diffuseTexture;
  const texView=doc.bufferViews[doc.images[doc.textures[tex.index].source].bufferView];
  const scratch=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"safari-skin-"));
  const output=path.join(scratch,"skin.webp");
  let texture;
  try {
    execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-i","pipe:0","-vf","scale=1024:1024:force_original_aspect_ratio=decrease","-c:v","libwebp","-quality","84",output],{input:bin.subarray(texView.byteOffset,texView.byteOffset+texView.byteLength)});
    texture=fs.readFileSync(output);
    if(texture.toString("ascii",8,12)!=="WEBP"||texture.readUInt32LE(4)+8!==texture.length)throw Error("Incomplete WebP");
  } finally {
    if(fs.existsSync(output))fs.unlinkSync(output);
    fs.rmdirSync(scratch);
  }
  return "data:image/webp;base64,"+texture.toString("base64");
  }
  const textures=colors.length?[]:doc.materials.map(packTexture);
  const info={credit:doc.asset.extras,bones,fields,texture:textures[0],geometry:Buffer.concat(buffers).toString("base64")};
  if(textures.length>1){info.extraTextures=textures.slice(1);info.groups=groups;}
  const target=path.join(root,speciesArt[key]);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,"window.DinoIsland.safariPackages["+JSON.stringify(key)+"]="+JSON.stringify(info)+";\n");
  console.log(key,indices.length/3,"triangles",bytes,"geometry bytes",textures.length,"materials");
}
for(const key of (process.argv.length>2?process.argv.slice(2):Object.keys(sources)))pack(key,sources[key]);
