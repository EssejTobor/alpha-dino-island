"use strict";
// Authoring-only conversion of the two supplied GLBs. The portable game reads classic scripts.
const fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process");
global.window={};require("../../game/engine/dependencies/three-r187.classic.js");
const T=window.FlightThree, archive=require("./model-archive.cjs");
const {root, speciesArt} = require("./game-files.cjs");
function convert(key,file) {
  const model=fs.readFileSync(path.join(archive,file)),end=20+model.readUInt32LE(12);
  const g=JSON.parse(model.toString("utf8",20,end)),bin=model.subarray(end+8);
  const components={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
  const readers={5121:["readUInt8",1],5123:["readUInt16LE",2],5125:["readUInt32LE",4],5126:["readFloatLE",4]};
  function values(id){
    const a=g.accessors[id],v=g.bufferViews[a.bufferView],n=components[a.type];
    const [fn,w]=readers[a.componentType],offset=(v.byteOffset||0)+(a.byteOffset||0);
    return Array.from({length:a.count*n},(_,i)=>bin[fn](offset+Math.floor(i/n)*(v.byteStride||n*w)+(i%n)*w));
  }
  const objects=g.nodes.map(n=>{
    const o=new T.Object3D();
    if(n.matrix)new T.Matrix4().fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);
    else{if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);}
    return o;
  });
  g.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>objects[i].add(objects[c])));
  objects.filter(o=>!o.parent).forEach(o=>o.updateMatrixWorld(true));
  const textures=[],textureIds=new Map();
  function texture(id){
    if(textureIds.has(id))return textureIds.get(id);
    const v=g.bufferViews[g.images[id].bufferView],a=v.byteOffset||0;
    const output=execFileSync("ffmpeg",["-v","error","-i","pipe:0","-vf","scale=768:768:force_original_aspect_ratio=decrease","-c:v","libwebp","-quality","82","-frames:v","1","-f","webp","pipe:1"],{input:bin.subarray(a,a+v.byteLength),maxBuffer:5000000});
    // A non-seekable FFmpeg pipe may append a trailing size word. Chromium requires an exact RIFF envelope.
    const size=output.readUInt32LE(16),webp=output.subarray(0,20+size+(size%2));
    if(webp.toString("ascii",12,16)!=="VP8 ")throw Error("Unexpected WebP chunk");
    webp.writeUInt32LE(webp.length-8,4);
    const i=textures.push("data:image/webp;base64,"+webp.toString("base64"))-1;
    textureIds.set(id,i);return i;
  }
  const info={textures,parts:[]},skins=g.skins;
  const b64=typed=>Buffer.from(typed.buffer,typed.byteOffset,typed.byteLength).toString("base64");
  for(let i=0;i<g.nodes.length;i++){
    const node=g.nodes[i];
    if(node.mesh===undefined)continue;
    for(const p of g.meshes[node.mesh].primitives){
      const attr=p.attributes, original=g.materials[p.material],pos=values(attr.POSITION),norm=values(attr.NORMAL);
      if(!skins){
        const m=objects[i].matrixWorld,normalMatrix=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3();
        for(let j=0;j<pos.length;j+=3){
          v.fromArray(pos,j).applyMatrix4(m).toArray(pos,j);
          v.fromArray(norm,j).applyMatrix3(normalMatrix).normalize().toArray(norm,j);
        }
      }
      const part={name:original.name,texture:texture(g.textures[original.pbrMetallicRoughness.baseColorTexture.index].source),
        glass:original.alphaMode==="BLEND",p:b64(Float32Array.from(pos)),n:b64(Int8Array.from(norm,v=>Math.round(v*127))),
        uv:b64(Float32Array.from(values(attr.TEXCOORD_0))),i:b64(Uint16Array.from(values(p.indices)))};
      if(pos.length/3>65535)throw Error("Increase index width");
      if(skins){
        part.j=b64(Uint8Array.from(values(attr.JOINTS_0)));part.w=b64(Uint8Array.from(values(attr.WEIGHTS_0),v=>Math.round(v*255)));
      }
      info.parts.push(part);
    }
  }
  if(skins){
    const skin=skins[0],inv=values(skin.inverseBindMatrices);
    const ids=new Map(skin.joints.map((n,i)=>[n,i]));
    info.bones=skin.joints.map((id,i)=>{
      const obj=objects[id],parent=objects.indexOf(obj.parent);
      return [g.nodes[id].name,ids.get(parent)??-1,obj.position.toArray(),obj.quaternion.toArray(),obj.scale.toArray(),inv.slice(i*16,i*16+16)];
    });
    const clip=g.animations.find(a=>a.name==="sk98_move_mosasaurswimcasual");
    info.clip=clip.name;
    info.tracks=clip.channels.filter(c=>ids.has(c.target.node)).map(c=>{
      const s=clip.samplers[c.sampler],times=values(s.input),data=values(s.output);
      if(s.interpolation && s.interpolation!=="LINEAR")throw Error("Unsupported swim interpolation");
      return [ids.get(c.target.node),c.target.path,b64(Float32Array.from(times)),b64(Float32Array.from(data))];
    });
  }
  const outputFile = key === "atlantic-explorer" ? "game/world/vehicles/submarine/explorer-model.js" : speciesArt[key];
  const target = path.join(root, outputFile);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,"window.DinoIsland.oceanArchive ||= {};\nwindow.DinoIsland.oceanArchive["+JSON.stringify(key)+"]="+JSON.stringify(info)+";\n");
  console.log(key,fs.statSync(target).size,"bytes",info.parts.length,"parts",textures.length,"textures");
}
convert("tylosaurus","jurassic_park_the_game_-_tylosaurus.glb");
convert("atlantic-explorer","atlantic_explorer_submarinefbx.glb");
