"use strict";
const fs=require("node:fs"),path=require("node:path");
const {launch,open,root}=require("./browser.cjs");
(async()=>{
 const browser=await launch();
 try{
  const {page}=await open(browser,root,{viewport:{width:1200,height:880}});
  await page.evaluate(async(keys)=>{
   const I=window.DinoIsland,T=window.FlightThree;
   document.body.replaceChildren();document.body.style.cssText="background:#b1c7c1;display:block;margin:0";
   const render=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
   const surface=render.domElement;surface.style.cssText="position:fixed;inset:0;z-index:20";document.body.append(surface);render.setSize(1200,880);render.setPixelRatio(1);
   render.setScissorTest(true);render.setClearColor(0xaebfb6);
   for(let i=0;i<keys.length;i++){
    const key=keys[i],scene=new T.Scene(),cam=new T.PerspectiveCamera(29,300/220,.01,1000);
    const a=I.makeCreature(T,key,.5);scene.add(a.group);a.setViewDistance(1,"standard");
    for(let k=0;k<500&&!a.mesh.userData.archiveSource;k++)await new Promise(r=>setTimeout(r,20));
    if(!a.mesh.userData.archiveSource)throw Error("Unloaded "+key);
    await Promise.all(a.mesh.material.filter(m=>m.map).map(async m=>{
      const texture=m.map,until=Date.now()+7000;
      while(!texture.image&&Date.now()<until)await new Promise(r=>setTimeout(r,20));
      if(!texture.image)throw Error(key+" missing source texture");await texture.image.decode();
    }));
    const timeout=Date.now()+5000;
    while(a.mesh.material.some(m=>m.map&&!m.map.image)&&Date.now()<timeout)await new Promise(r=>setTimeout(r,25));
    a.animate(.5,0,"idle");
    const geo=a.mesh.geometry;geo.computeBoundingBox();
    const size=geo.boundingBox.getSize(new T.Vector3()),center=geo.boundingBox.getCenter(new T.Vector3());
    const dist=Math.max(size.z*1.65,size.y*2.65);
    cam.position.copy(center).add(new T.Vector3(dist,.14*dist,.13*dist));cam.lookAt(center);
    scene.add(new T.HemisphereLight(0xffffff,0xa5a3a0,2.5));const sun=new T.DirectionalLight(0xffede0,2);sun.position.set(5,9,6);scene.add(sun);
    const x=i%4*300,y=Math.floor(i/4)*220;render.setViewport(x,880-y-220,300,220);render.setScissor(x,880-y-220,300,220);render.render(scene,cam);
    const label=document.createElement("b");label.style.cssText="position:fixed;z-index:40;color:#263f35;font:16px sans-serif;left:"+(x+10)+"px;top:"+(y+4)+"px";label.textContent=I.species[key].name;document.body.append(label);
    a.dispose();
   }
  },["anky","baryonyx","brachio","carno","gallimimus","iguanodon","indoraptor","pachycephalosaurus","raptor","rex","stego","styracosaurus","titanosaurus","trike"]);
  const dir=path.join(root,"proof","model-update");fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:path.join(dir,"land-art.jpg"),quality:93});
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
