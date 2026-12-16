"use strict";
// Pack kenchoo's four mesh primitives, hierarchy, base colour and one clip.
// Static head parts use rigid weights on their original attachment nodes.
const fs=require("node:fs"),path=require("node:path");
const b=fs.readFileSync(process.argv[2]),n=b.readUInt32LE(12);
const g=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n);
if(!g.asset.extras.source.endsWith("9c11a18eabe740e2850a0ab1c4c90eba"))throw Error("Expected kenchoo's animated Quetzalcoatlus");
function buffer(id){
  const v=g.bufferViews[id];
  return bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
}
function field(id){
  const a=g.accessors[id],v=g.bufferViews[a.bufferView];
  const Type=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType];
  const size=({VEC2:2,VEC3:3,VEC4:4,MAT4:16,SCALAR:1})[a.type];
  const data=buffer(a.bufferView),out=new Type(a.count*size);
  for(let i=0;i<a.count;i++){
    const start=(a.byteOffset||0)+i*(v.byteStride||Type.BYTES_PER_ELEMENT*size);
    out.set(new Type(data.buffer,data.byteOffset+start,size),i*size);
  }
  return Array.from(out);
}
const skin=g.skins[0],inv=field(skin.inverseBindMatrices);
const rig=g.nodes.map((node,id)=>{
  const j=skin.joints.indexOf(id);
  return {name:node.name,children:node.children,position:node.translation,rotation:node.rotation,scale:node.scale,
    mat:node.matrix,bind:j===-1?undefined:inv.slice(16*j,16*j+16)};
});
const pos=[],uv=[],norm=[],ix=[],joints=[],weights=[];
for(const [id,node] of g.nodes.entries())if(node.mesh!==undefined){
  const m=g.meshes[node.mesh].primitives[0],a=m.attributes,p=field(a.POSITION),base=pos.length/3;
  pos.push(...p);uv.push(...field(a.TEXCOORD_0));norm.push(...field(a.NORMAL));
  ix.push(...field(m.indices).map(i=>i+base));
  if(a.JOINTS_0!==undefined){
    joints.push(...field(a.JOINTS_0).map(j=>skin.joints[j]));
    weights.push(...field(a.WEIGHTS_0));
  }else for(let i=0;i<p.length;i+=3){joints.push(id,0,0,0);weights.push(1,0,0,0);}
}
const anim=g.animations[0],tracks=[];
for(const ch of anim.channels){
  const sam=anim.samplers[ch.sampler],q=field(sam.output),t=field(sam.input);
  const size=q.length/t.length;
  if(q.every((x,i)=>Math.abs(x-q[i%size])<1e-6))continue;
  tracks.push([ch.target.node,ch.target.path,t,q]);
}
const encode=a=>Buffer.from(a.buffer).toString("base64");
const result={rig,tracks,duration:Math.max(...tracks.map(t=>t[2].at(-1))),
  p:encode(new Float32Array(pos)),n:encode(new Float32Array(norm)),uv:encode(new Float32Array(uv)),
  ix:encode(new Uint16Array(ix)),j:encode(new Uint8Array(joints)),w:encode(new Float32Array(weights)),
  image:"data:image/jpeg;base64,"+buffer(g.images[g.textures[0].source].bufferView).toString("base64")};
const file=path.join(__dirname,"../../game/world/wildlife/species/quetzalcoatlus/model.js");
fs.writeFileSync(file,"// Adapted from kenchoo, CC BY 4.0. See CREDITS.md.\nwindow.DinoIsland.flightArt="+
  JSON.stringify(result,(k,v)=>typeof v==="number"?+v.toFixed(7):v)+";\n");
console.log(pos.length/3,ix.length/3,tracks.length,result.duration);
