"use strict";
// Rebuild the two file://-safe assets from the original model packages.
// Node and FFmpeg are authoring tools. The player opens the generated scripts.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
global.window = {};
require("../../game/engine/dependencies/three-r187.classic.js");
const T = window.FlightThree;
const root = path.resolve(__dirname,"../..");
const source = require("./model-archive.cjs");
const {speciesArt} = require("./game-files.cjs");

const assets = [
  {file:"indominus_rex_jurassic_world", output:"indominus", key:"alphahybrid", skull:"def_c_head_joint_073"},
  {file:"jwa_distortus_rex", output:"distortus", key:"deltacrest", skull:"Bone_Head_023"}
];
const components = {SCALAR:1, VEC2:2, VEC3:3, VEC4:4, MAT4:16};
const bytes = {5123:2, 5125:4, 5126:4};
const attributes = {position:"POSITION", normal:"NORMAL", uv:"TEXCOORD_0", tangent:"TANGENT", skinIndex:"JOINTS_0", skinWeight:"WEIGHTS_0"};

function sourceMatrix(node) {
  if (node.matrix) return new T.Matrix4().fromArray(node.matrix);
  return new T.Matrix4().compose(new T.Vector3(...(node.translation||[0,0,0])),
    new T.Quaternion(...(node.rotation||[0,0,0,1])), new T.Vector3(...(node.scale||[1,1,1])));
}

function pack(asset) {
  const file = fs.readFileSync(path.join(source,asset.file+".glb"));
  assert.equal(file.toString("ascii",0,4),"glTF");
  assert.equal(file.readUInt32LE(4),2);
  assert.equal(file.readUInt32LE(8),file.length);
  const jsonEnd = 20+file.readUInt32LE(12);
  const doc = JSON.parse(file.toString("utf8",20,jsonEnd));
  const binary = file.subarray(jsonEnd+8);
  assert.equal(doc.meshes.length,1);
  assert.equal(doc.meshes[0].primitives.length,1);
  assert.equal(doc.skins.length,1);
  const primitive = doc.meshes[0].primitives[0], skin=doc.skins[0];
  assert.equal(primitive.mode,4);
  const chunks=[], fields={};
  let length=0;

  function extract(accessorId) {
    const accessor=doc.accessors[accessorId], view=doc.bufferViews[accessor.bufferView];
    const width=components[accessor.type], size=bytes[accessor.componentType]*width;
    assert.ok(size && (!view.byteStride || view.byteStride===size));
    const from=(view.byteOffset||0)+(accessor.byteOffset||0);
    return binary.subarray(from,from+size*accessor.count);
  }
  function store(name,accessorId) {
    const accessor=doc.accessors[accessorId], data=extract(accessorId);
    const padding=(4-length%4)%4;
    if (padding) {chunks.push(Buffer.alloc(padding)); length+=padding;}
    fields[name]={offset:length,type:accessor.componentType,size:components[accessor.type],count:accessor.count};
    chunks.push(data);
    length+=data.length;
  }
  for (const [name,field] of Object.entries(attributes)) {
    if (Object.hasOwn(primitive.attributes,field)) store(name,primitive.attributes[field]);
  }
  store("index",primitive.indices);
  store("inverseBind",skin.inverseBindMatrices);

  const parents=[],jointIndex=new Map(skin.joints.map((node,index)=>[node,index]));
  for (const [node,info] of doc.nodes.entries()) for (const child of info.children||[]) parents[child]=node;
  const indices=extract(primitive.attributes.JOINTS_0), weights=extract(primitive.attributes.WEIGHTS_0);
  const weighted=new Set();
  for (let i=0; i<indices.length/2; i++) if (weights.readFloatLE(i*4)>0) weighted.add(indices.readUInt16LE(i*2));
  const inverses=extract(skin.inverseBindMatrices);
  const inverse=new Float32Array(inverses.buffer,inverses.byteOffset,inverses.length/4);
  const rest=new Map();
  function restWorld(node) {
    if (rest.has(node)) return rest.get(node);
    const joint=jointIndex.get(node);
    let matrix;
    // The files store preview poses apart from the skinned vertex rest pose.
    // Inverse binds recover the actual rest of weighted joints. Unweighted
    // controllers and tips use the authored local transform. In particular,
    // the upper limbs of Indominus drive their weighted twist-bone children.
    if (weighted.has(joint)) {
      matrix=new T.Matrix4().fromArray(inverse,joint*16).invert();
    } else {
      matrix=sourceMatrix(doc.nodes[node]);
      if (parents[node]!==undefined) matrix.premultiply(restWorld(parents[node]));
    }
    rest.set(node,matrix);
    return matrix;
  }
  const joints=skin.joints.map(node=>{
    const parent=jointIndex.get(parents[node])??-1;
    const matrix=restWorld(node).clone();
    if (parent>=0) matrix.premultiply(restWorld(skin.joints[parent]).clone().invert());
    return {name:doc.nodes[node].name,parent,matrix:matrix.toArray().map(v=>Number(v.toPrecision(10)))};
  });
  assert.ok(joints.some(bone=>bone.name===asset.skull));

  const material=doc.materials[primitive.material];
  const pbr=material.pbrMetallicRoughness;
  function png(texture) {
    const img=doc.images[doc.textures[texture.index].source],view=doc.bufferViews[img.bufferView];
    assert.equal(img.mimeType,"image/png");
    return "data:image/png;base64,"+binary.subarray(view.byteOffset,view.byteOffset+view.byteLength).toString("base64");
  }
  let albedo=png(pbr.baseColorTexture);
  if (asset.key==="alphahybrid") {
    // The extracted package supplies a 2048px skin. Its GLB has a 1024px copy.
    const original=path.join(source,asset.file,"textures","Indominus_Rex_D_baseColor.png");
    // A seekable file lets the WebP muxer finish the RIFF size header.
    const scratch=fs.mkdtempSync(path.join(os.tmpdir(),"alpha-hybrid-texture-"));
    const skinFile=path.join(scratch,"skin.webp");
    try {
      execFileSync("ffmpeg",["-v","error","-i",original,"-frames:v","1","-c:v","libwebp",
        "-quality","95","-compression_level","6",skinFile]);
      const webp=fs.readFileSync(skinFile);
      assert.equal(webp.toString("ascii",8,12),"WEBP");
      assert.equal(webp.readUInt32LE(4)+8,webp.length);
      albedo="data:image/webp;base64,"+webp.toString("base64");
    } finally {
      if (fs.existsSync(skinFile)) fs.unlinkSync(skinFile);
      fs.rmdirSync(scratch);
    }
  }
  const bounds=doc.accessors[primitive.attributes.POSITION];
  const result={mesh:doc.meshes[0].name,skull:asset.skull,min:bounds.min,max:bounds.max,joints,fields,
    geometry:Buffer.concat(chunks).toString("base64"),material:{name:material.name,
      roughness:pbr.roughnessFactor,metalness:pbr.metallicFactor,doubleSided:material.doubleSided,
      map:albedo,normalMap:material.normalTexture?png(material.normalTexture):null}};
  const credit=doc.asset.extras;
  assert.ok(credit.author && credit.source && credit.license);
  const preamble="/* "+credit.title+" by "+credit.author+". "+credit.license+" "+credit.source+
    "\n   Adapted for local play. See CREDITS.md and agents-workshop/tools/pack-hybrid-assets.cjs. */\n";
  const output=path.join(root,speciesArt[asset.key]);
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,preamble+"window.DinoIsland.hybridAssets ||= Object.create(null);\n"+
    "window.DinoIsland.hybridAssets["+JSON.stringify(asset.key)+"] = "+JSON.stringify(result)+";\n");
  console.log(asset.output,joints.length+" joints",fields.index.count/3+" triangles",fs.statSync(output).size+" bytes");
}
for (const asset of assets) pack(asset);
