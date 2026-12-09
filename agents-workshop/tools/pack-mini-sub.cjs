"use strict";
// Package the supplied interleaved mesh without fetch, GLTFLoader or unpacking at play time.
const fs = require("node:fs");
const path = require("node:path");
const archive = require("./model-archive.cjs");
const source = fs.readFileSync(path.join(archive,"two-person-mini-submarine.glb"));
const length = source.readUInt32LE(12);
const doc = JSON.parse(source.toString("utf8",20,20+length));
const binary = source.subarray(28+length);
function read(id,components,type,width) {
  const accessor = doc.accessors[id], view = doc.bufferViews[accessor.bufferView];
  if (accessor.componentType !== type) throw Error("Unexpected submarine accessor type");
  const start = (view.byteOffset||0)+(accessor.byteOffset||0), size=components*width;
  const data = Buffer.alloc(accessor.count*size);
  for(let i=0;i<accessor.count;i++){
    const a=start+i*(view.byteStride||size);
    binary.copy(data,i*size,a,a+size);
  }
  return data.toString("base64");
}
const parts=doc.meshes[0].primitives.map(p=>{
  const m=doc.materials[p.material];
  return {name:m.name,rgba:m.pbrMetallicRoughness.baseColorFactor,emission:m.emissiveFactor,
    p:read(p.attributes.POSITION,3,5126,4),n:read(p.attributes.NORMAL,3,5126,4),i:read(p.indices,1,5123,2)};
});
fs.writeFileSync(path.join(__dirname,"../..","game/world/vehicles/submarine/mini-sub-model.js"),
  "/* Two Person Mini Submarine by vinish.dev, CC BY 4.0. See CREDITS.md. */\nwindow.DinoIsland.submarineParts="+JSON.stringify(parts)+";\n");
