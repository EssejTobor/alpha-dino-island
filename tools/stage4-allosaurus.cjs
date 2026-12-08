"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url"),{launch,root}=require("./browser.cjs");
async function main(){
  const out=path.join(root,"proof","stage-4","art"),b=await launch();
  try{
    const ctx=await b.newContext({offline:true,viewport:{width:900,height:560}}),p=await ctx.newPage();
    const errors=[];p.on("pageerror",e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.join(root,"README.md")).href);await p.setContent("<style>body{margin:0}</style>");
    for(const f of ["vendor/three-r187.classic.js","settings.js","creatures.js","expedition-models.js","watershed-species.js","expedition-species.js","hybrid-motion.js","safari-models.js","safari-assets/allosaurus.js"])
      await p.addScriptTag({url:pathToFileURL(path.join(root,f)).href});
    const result=await p.evaluate(()=>{
      const I=DinoIsland,T=FlightThree,s=new T.Scene(),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      const camera=new T.PerspectiveCamera(37,900/560,.04,90);r.setSize(900,560);document.body.append(r.domElement);
      s.background=new T.Color(0xb3c8ae);
      s.add(new T.HemisphereLight(0xffedda,0xadbdb1,2));
      const sun=new T.DirectionalLight(0xffebcd,2);sun.position.set(-4,10,5);s.add(sun);
      const plane=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x819677}));
      plane.rotation.x=-Math.PI/2;s.add(plane);
      const model=I.makeCreature(T,"allosaurus",.5);s.add(model.group);model.setGroundSampler(()=>0);
      const tris=()=>model.mesh.geometry.index.count/3,proxy=tris();
      model.setViewDistance(8,"low");
      const bones=model.mesh.skeleton.bones.length,skull=model.mesh.skeleton.getBoneByName("skull"),v=new T.Vector3();
      if(!skull)throw Error("Missing skull");
      const near=tris(),floors=[],skullPositions=[];
      for(let i=0;i<36;i++){
        model.group.position.z=i*.045;model.animate(i/30,1.35,"roam",.2);model.group.updateWorldMatrix(true,true);
        skullPositions.push(skull.getWorldPosition(v).toArray());let min=Infinity;
        for(let j=0;j<model.mesh.geometry.attributes.position.count;j++)min=Math.min(min,model.mesh.localToWorld(model.mesh.getVertexPosition(j,v)).y);
        floors.push(min);
      }
      camera.position.set(-9,2.1,6.4);camera.lookAt(0,1.43,1);r.render(s,camera);
      const finalSkull=skullPositions.at(-1),maxPenetration=Math.max(0,-Math.min(...floors)),maxGap=Math.max(...floors);
      window.switchFar=()=>{model.setViewDistance(34,"low");model.animate(1.3,0,"idle",.2);r.render(s,camera);return tris();};
      return {proxy,near,bones,finalSkull,maxPenetration,maxGap};
    });
    fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,"allosaurus-supplied.jpg"),quality:92});
    result.far=await p.evaluate(()=>switchFar());assert.equal(result.proxy,result.far);assert.equal(result.near,28082);
    assert.ok(result.bones===117 && result.maxGap<.13 && result.maxPenetration<.13,JSON.stringify(result));
    assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,"allosaurus-rig.json"),JSON.stringify(result,null,2));
    console.log(result);
  }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
