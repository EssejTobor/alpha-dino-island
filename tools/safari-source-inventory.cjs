"use strict";
// Header-only inspection of the local downloaded GLBs. No source geometry or textures enter the report.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),dir=require("./model-archive.cjs");
const manifest=new Set(require("./playable-files.cjs"));
const used=new Map([
  ["allosaurus_rigged.glb","safari-assets/allosaurus.js"],
  ["atlantic_explorer_submarinefbx.glb","ocean-assets/atlantic-explorer.js"],
  ["baryonyx.glb","archive-assets/baryonyx.js"],
  ["brachiosaurus_ar_card.glb","archive-assets/brachio.js"],
  ["carnotaurus.glb","archive-assets/carno.js"],
  ["dino_-_ankylosaurus.glb","archive-assets/anky.js"],
  ["gallimimus.glb","archive-assets/gallimimus.js"],
  ["giganotosaurus_jurassic_world.glb","safari-assets/giganotosaurus.js"],
  ["godzilla_minus_one_-_godzillasaurus.glb","safari-assets/godzilla.js"],
  ["Helicopter.glb","aircraft-assets/as350.js"],
  ["iguanodon.glb","archive-assets/iguanodon.js"],
  ["indominus_rex_jurassic_world.glb","hybrid-assets/indominus.js"],
  ["indoraptor.glb","archive-assets/indoraptor.js"],
  ["jurassic_park_the_game_-_tylosaurus.glb","ocean-assets/tylosaurus.js"],
  ["jwa_distortus_rex.glb","hybrid-assets/distortus.js"],
  ["mosasaurus.glb","safari-assets/mosasaurus.js"],
  ["pachycephalosaurus_animation.glb","archive-assets/pachycephalosaurus.js"],
  ["Plesiosaurus.glb","safari-assets/plesiosaurus.js"],
  ["Stegosaurus.glb","archive-assets/stego.js"],
  ["styracosaurus_animated.glb","archive-assets/styracosaurus.js"],
  ["titanosaurus.glb","archive-assets/titanosaurus.js"],
  ["triceratops.glb","archive-assets/trike.js"],
  ["two-person-mini-submarine.glb","submarine-model.js"],
  ["tyrannosaurus_rex.glb","archive-assets/rex.js"],
  ["velociraptor.glb","archive-assets/raptor.js"]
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
const destination=path.join(root,"proof","archive-update");
fs.mkdirSync(destination,{recursive:true});
fs.writeFileSync(path.join(destination,"source-inventory.json"),JSON.stringify({inspectedAt:new Date().toISOString(),files:files.length,models},null,2)+"\n");
console.log(files.length,"GLB headers verified;",models.filter(m=>m.packaged).length,"assets represented in playable files.");
