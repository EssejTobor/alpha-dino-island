"use strict";
// Authoring only. Keep the six source meshes and their shared color texture.
const fs=require("node:fs"),path=require("node:path");
const {execFileSync}=require("node:child_process");
const root=path.resolve(__dirname,"../.."),source=require("./model-archive.cjs");
const glb=fs.readFileSync(path.join(source,"Helicopter.glb")),len=glb.readUInt32LE(12);
const doc=JSON.parse(glb.toString("utf8",20,20+len)),bin=glb.subarray(28+len);
function bytes(view){return bin.subarray(view.byteOffset||0,(view.byteOffset||0)+view.byteLength);}
function attribute(id,size,type){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],offset=a.byteOffset||0;
  if(a.componentType!==type || (v.byteStride && v.byteStride!==size*4)) throw Error("Unexpected aircraft accessor");
  const raw=bytes(v).subarray(offset,offset+size*4*a.count);
  return raw.toString("base64");
}
const parts=doc.meshes.map(m=>{
  const p=m.primitives[0],attr=p.attributes;
  return {name:m.name,p:attribute(attr.POSITION,3,5126),n:attribute(attr.NORMAL,3,5126),uv:attribute(attr.TEXCOORD_0,2,5126),i:attribute(p.indices,1,5125)};
});
const texture=bytes(doc.bufferViews[doc.images[0].bufferView]);
const base=execFileSync("ffmpeg",["-v","error","-i","pipe:0","-vf","scale=1024:1024","-c:v","libwebp","-quality","88","-frames:v","1","-f","webp","pipe:1"],{input:texture,maxBuffer:4e6});
// FFmpeg cannot seek back to fill the RIFF size on stdout. The VP8 chunk
// already carries its complete length; finish that envelope for browser decoders.
const image=base.subarray(0,20+base.readUInt32LE(16)+(base.readUInt32LE(16)%2));
image.writeUInt32LE(image.length-8,4);
const payload={parts,color:"data:image/webp;base64,"+image.toString("base64")};
const directory=path.join(root,"game/world/vehicles/helicopter");
fs.mkdirSync(directory,{recursive:true});
fs.writeFileSync(path.join(directory,"as350-model.js"),"/* AS350 B2 by ArcheoteryxFr, CC BY 4.0. See CREDITS.md. */\nwindow.DinoIsland.as350="+JSON.stringify(payload)+";\n");
