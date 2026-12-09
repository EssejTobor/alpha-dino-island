"use strict";
// Header-only inspection of the local source GLBs. No source geometry or textures enter the report.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"../.."),dir=require("./model-archive.cjs");
const manifest=new Set(require("../tools/playable-files.cjs"));
const used=new Map([
  ["allosaurus_rigged.glb","game/world/wildlife/species/allosaurus/model.js"],
  ["atlantic_explorer_submarinefbx.glb","game/world/vehicles/submarine/explorer-model.js"],
  ["baryonyx.glb","game/world/wildlife/species/baryonyx/model.js"],
  ["brachiosaurus_ar_card.glb","game/world/wildlife/species/brachiosaurus/model.js"],
  ["carnotaurus.glb","game/world/wildlife/species/carnotaurus/model.js"],
  ["dino_-_ankylosaurus.glb","game/world/wildlife/species/ankylosaurus/model.js"],
  ["gallimimus.glb","game/world/wildlife/species/gallimimus/model.js"],
  ["giganotosaurus_jurassic_world.glb","game/world/wildlife/species/giganotosaurus/model.js"],
  ["godzilla_minus_one_-_godzillasaurus.glb","game/world/wildlife/species/godzilla/model.js"],
  ["Helicopter.glb","game/world/vehicles/helicopter/as350-model.js"],
  ["iguanodon.glb","game/world/wildlife/species/iguanodon/model.js"],
  ["indominus_rex_jurassic_world.glb","game/world/wildlife/species/indominus-rex/model.js"],
  ["indoraptor.glb","game/world/wildlife/species/indoraptor/model.js"],
  ["jurassic_park_the_game_-_tylosaurus.glb","game/world/wildlife/species/tylosaurus/model.js"],
  ["jwa_distortus_rex.glb","game/world/wildlife/species/distortus-rex/model.js"],
  ["mosasaurus.glb","game/world/wildlife/species/mosasaurus/model.js"],
  ["pachycephalosaurus_animation.glb","game/world/wildlife/species/pachycephalosaurus/model.js"],
  ["Plesiosaurus.glb","game/world/wildlife/species/plesiosaurus/model.js"],
  ["Stegosaurus.glb","game/world/wildlife/species/stegosaurus/model.js"],
  ["styracosaurus_animated.glb","game/world/wildlife/species/styracosaurus/model.js"],
  ["titanosaurus.glb","game/world/wildlife/species/titanosaurus/model.js"],
  ["triceratops.glb","game/world/wildlife/species/triceratops/model.js"],
  ["two-person-mini-submarine.glb","game/world/vehicles/submarine/mini-sub-model.js"],
  ["tyrannosaurus_rex.glb","game/world/wildlife/species/tyrannosaurus-rex/model.js"],
  ["velociraptor.glb","game/world/wildlife/species/velociraptor/model.js"]
]);
function header(file){
  const fd=fs.openSync(path.join(dir,file),"r");
  try{
    const h=Buffer.alloc(20);
    assert.equal(fs.readSync(fd,h,0,h.length,0),h.length);
    assert.equal(h.toString("ascii",0,4),"glTF");
    assert.equal(h.readUInt32LE(4),2);
    assert.equal(h.toString("ascii",16,20),"JSON");
    const text=Buffer.alloc(h.readUInt32LE(12));
    assert.equal(fs.readSync(fd,text,0,text.length,20),text.length);
    return JSON.parse(text.toString("utf8"));
  }finally{fs.closeSync(fd);}
}
const files=fs.readdirSync(dir).filter(f=>f.toLowerCase().endsWith(".glb")).sort();
const models=files.map(file=>{
  const data=header(file),credit=data.asset.extras||{},primitives=data.meshes.flatMap(m=>m.primitives);
  const triangles=primitives.reduce((total,p)=>{
    const n=data.accessors[p.indices??p.attributes.POSITION].count;
    return total+((p.mode??4)===4?n/3:p.mode===5||p.mode===6?Math.max(0,n-2):0);
  },0);
  const packaged=used.get(file)||null;
  if(packaged) assert.ok(manifest.has(packaged) && fs.statSync(path.join(root,packaged)).size>0,"Missing game asset: "+packaged);
  return {file,bytes:fs.statSync(path.join(dir,file)).size,triangles,skins:data.skins?.length||0,
    animationClips:data.animations?.length||0,firstClip:data.animations?.[0]?.name||null,
    packaged,creator:credit.author||credit.creator||null,license:credit.license||null,
    source:credit.source||null};
});
const destination=path.join(root,"agents-workshop/checks","archive-update");
fs.mkdirSync(destination,{recursive:true});
fs.writeFileSync(path.join(destination,"source-inventory.json"),JSON.stringify({inspectedAt:new Date().toISOString(),files:files.length,models},null,2)+"\n");
console.log(files.length,"GLB headers verified;",models.filter(m=>m.packaged).length,"assets represented in playable files.");
