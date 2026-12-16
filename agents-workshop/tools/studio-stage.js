/* One renderer, one live game animal. Nothing here boots a world or reads a save. */
window.createStudioStage=function(canvas) {
  "use strict";
  const T=window.FlightThree,I=window.DinoIsland,V=T.Vector3;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.01,450);
  const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(),rim=new T.DirectionalLight();
  scene.add(hemi,sun,sun.target,rim);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00017;sun.shadow.radius=3;
  const sky=document.createElement("canvas");sky.width=1152;sky.height=768;
  const background=new T.CanvasTexture(sky);
  background.colorSpace=T.SRGBColorSpace;scene.background=background;
  const floor=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShadowMaterial({opacity:.28,color:0x12211e}));
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
  const shadowTile=document.createElement("canvas");shadowTile.width=shadowTile.height=128;
  const ctx=shadowTile.getContext("2d"),edge=ctx.createRadialGradient(64,64,0,64,64,64);
  edge.addColorStop(0,"rgba(0,0,0,.52)");edge.addColorStop(.38,"rgba(0,0,0,.27)");edge.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=edge;ctx.fillRect(0,0,128,128);
  const shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,map:new T.CanvasTexture(shadowTile),opacity:.68}));
  shade.rotation.x=-Math.PI/2;
  const grid=new T.GridHelper(100,100,0xffefd8,0xf3f4e0);
  grid.material.transparent=true;grid.material.opacity=.21;grid.material.depthWrite=false;
  const deck=new T.Group();deck.add(floor,shade,grid);scene.add(deck);
  const person=new T.Group(),clay=new T.MeshStandardMaterial({color:0xf6d295,roughness:.85});
  // Standing 1.70 m silhouette with rounded shoulders and a narrow waist.
  function limb(pos,end,radius){
    const a=new V(...pos),b=new V(...end),axis=b.clone().sub(a);
    const m=new T.Mesh(new T.CapsuleGeometry(radius,axis.length(),5,12),clay);
    m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),axis.normalize());
    m.castShadow=true;person.add(m);return m;
  }
  limb([0,1.55,0],[0,1.61,0],.09);
  limb([0,1.28,0],[0,1.53,0],.058);
  limb([0,.91,0],[0,1.27,0],.148).scale.x=1.16;
  for(const sign of [-1,1]){
    limb([.138*sign,1.33,0],[.24*sign,1.085,0],.061);
    limb([.24*sign,1.085,0],[.245*sign,.814,.04],.045);
    limb([.081*sign,.87,0],[.091*sign,.49,.02],.085);
    limb([.091*sign,.49,.02],[.11*sign,.085,0],.064);
    limb([.11*sign,.06,-.02],[.11*sign,.06,.126],.06);
  }
  scene.add(person);
  const palettes={
    day:["#34443f","#72877a","#a6ac90","#6c7967",0xffedcf,2.58,0xe0f4ff,1.72,2.3],
    warm:["#4b3733","#996852","#e8ba7f","#765e49",0xffc486,3.15,0xffedd1,1.6,2.3],
    island:["#345162","#7aa4b0","#aeb79a","#627257",0xffe4b7,2.43,0xd3e8f0,1.15,0],
    rim:["#101b29","#1a3545","#39545c","#1a2f3d",0xaccfff,1.14,0x9bbbec,1.19,4.1]
  };
  function light(value){
    lighting=value;
    const p=palettes[value],sea=!!spec?.aquatic,island=value==="island";
    hemi.color.set(p[6]);hemi.groundColor.set(island?0x8b876d:sea?0x6595ae:0xc0a07a);hemi.intensity=p[7];
    sun.color.set(p[4]);sun.intensity=p[5];rim.color.set(sea?0x5cefff:0xdef7ff);rim.intensity=p[8];
    sun.position.set(...(island?[-61,61,42]:value==="warm"?[7,4,7]:[5,8,5])).normalize().multiplyScalar(span*2.4).add(center);
    sun.target.position.copy(center);rim.position.set(-6,4,-4);
    const c=sky.getContext("2d"),g=c.createLinearGradient(0,0,0,768);
    const stops=sea?value==="rim"?["#16485e","#134458","#0a2838","#081d26"]:["#0e4156","#247c89","#135269","#072b3d"]:p;
    [0,.39,.69,1].forEach((y,i)=>g.addColorStop(y,stops[i]));
    c.fillStyle=g;c.fillRect(0,0,1152,768);
    if(sea){
      const rand=I.random(7001);
      for(let i=0;i<19;i++){
        const x=rand()*1152,y=rand()*768;
        const ray=c.createLinearGradient(x,0,x-210,660);
        ray.addColorStop(0,"rgba(185,253,240,.056)");ray.addColorStop(1,"transparent");
        c.fillStyle=ray;c.beginPath();c.moveTo(x,0);c.lineTo(x+rand()*83,0);
        c.lineTo(x-132,y+240);c.lineTo(x-330,y+240);c.fill();
      }
      for(let i=0;i<370;i++){
        c.fillStyle="rgba(213,255,252,"+(rand()*.26)+")";
        c.beginPath();c.arc(rand()*1152,rand()*768,rand()*1.75,0,Math.PI*2);c.fill();
      }
    }
    const glow=c.createRadialGradient(593,405,62,593,405,720);
    glow.addColorStop(0,"rgba(255,250,217,.11)");glow.addColorStop(1,"rgba(5,18,15,.43)");
    c.fillStyle=glow;c.fillRect(0,0,1152,768);
    background.needsUpdate=true;
  }
  let travel=0,lastTime=0;
  let model,spec,key,helper,span=1,token=0,lighting="day",details;
  let yaw=1.02,pitch=.15,zoom=1,view="angle",faceRadius=.1;
  const center=new V(),size=new V(),target=new V(),pan=new V(),direction=new V();
  const options={grid:false,person:false,bones:false,wire:false,contact:false,clay:false};
  const neutral=new T.MeshStandardMaterial({color:0xcebfa7,roughness:.84,side:T.DoubleSide});
  const originals=new Map();
  // Sample the deformed model itself, including the tail and the jaw. Bone
  // heights miss contact failures on meshes fitted to a different skeleton.
  const dots=new T.BufferGeometry(),samples=4096,point=new V();
  const positions=new T.BufferAttribute(new Float32Array(3*samples),3);
  const colours=new T.BufferAttribute(new Float32Array(3*samples),3);
  dots.setAttribute("position",positions);dots.setAttribute("color",colours);
  const trace=new T.Points(dots,new T.PointsMaterial({vertexColors:true,size:4,sizeAttenuation:false,depthTest:false,depthWrite:false}));
  trace.visible=false;trace.frustumCulled=false;trace.renderOrder=12;scene.add(trace);
  let clearance=null,dirty=true;
  function contacts(){
    if(!dirty||!trace.visible)return;
    dirty=false;let count=0,min=Infinity;
    for(const mesh of originals.keys()){
      const total=mesh.geometry.attributes.position.count;
      for(let i=0;i<total;i++){
        mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
        min=Math.min(min,point.y);
        if(point.y>.025||count===samples)continue;
        positions.setXYZ(count,point.x,point.y,point.z);
        if(point.y<-.015)colours.setXYZ(count,1,.043,.023);
        else colours.setXYZ(count,.06,1,.53);
        count++;
      }
    }
    dots.setDrawRange(0,count);positions.needsUpdate=colours.needsUpdate=true;clearance=min;
  }
  function setupFloor(){
    deck.position.set(0,spec.aerial?-span*.49:spec.aquatic?center.y-Math.max(size.y*.8,span*.17):0,center.z);
    floor.scale.setScalar(span*10);
    shade.scale.set(Math.max(size.x*1.65,span*.3),size.z*.93,1);
    shade.position.y=.001;
    shade.material.opacity=spec.aquatic?.22:.65;
    floor.visible=!spec.aquatic;
    person.position.set(-size.x*.5-.38,deck.position.y,center.z+size.z*.32);
    const d=span*.83;
    Object.assign(sun.shadow.camera,{left:-d,right:d,top:d,bottom:-d,near:.03,far:span*5});
    sun.shadow.normalBias=span*.0013;sun.shadow.camera.updateProjectionMatrix();
    light(lighting);
  }
  function display(){
    trace.visible=!!model&&options.contact&&!spec.aquatic&&!spec.aerial;dirty=true;
    grid.visible=options.grid||trace.visible;person.visible=options.person;
    if(!model)return;
    for(const [m,source] of originals){
      m.material=options.clay?neutral:source;
      for(const mat of [m.material].flat())mat.wireframe=options.wire;
    }
    if(helper)helper.visible=options.bones;
  }
  // A translucent surface lets families see both the sail and the kick.
  let water;
  function showWater(depth,t){
    if(!water&&depth>0){
      const sheet=document.createElement("canvas");sheet.width=sheet.height=512;
      const c=sheet.getContext("2d"),wash=c.createRadialGradient(256,256,0,256,256,256);
      wash.addColorStop(0,"#57c7cf99");wash.addColorStop(.72,"#218e9db0");wash.addColorStop(1,"#379caa00");
      c.fillStyle=wash;c.fillRect(0,0,512,512);
      c.strokeStyle="#ccf9ff70";
      for(let n=0;n<65;n++){
        const x=256+165*Math.cos(n*4.1)*Math.sqrt(n/65),y=256+175*Math.sin(n*4.1)*Math.sqrt(n/65);
        c.beginPath();c.ellipse(x,y,4+n%10,1,0,0,Math.PI);c.stroke();
      }
      const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
      water=new T.Mesh(new T.PlaneGeometry(16,24),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false}));
      water.rotation.x=-Math.PI/2;scene.add(water);
    }
    if(!water)return;
    water.visible=depth>0;
    water.position.set(.05*Math.sin(t),depth*model.group.scale.x,.16*Math.cos(t*1.5));
  }
  function release(){
    if(water)water.visible=false;
    if(helper){scene.remove(helper);helper.dispose();helper=null;}
    if(!model)return;
    // The local art loader can return a shared material on the next selection.
    for(const [m,source] of originals){
      m.material=source;
      for(const mat of [source].flat())mat.wireframe=false;
    }
    originals.clear();trace.visible=false;clearance=null;
    scene.remove(model.group);model.dispose();model=null;
  }
  const wait=()=>new Promise(resolve=>setTimeout(resolve,16));
  async function install(id,entry,detail,variant) {
    const start=performance.now();
    const ticket=++token;
    release();
    key=id;spec=entry;details=null;
    const archiveStudy=I.landDesigns[id]?.archiveStudy;
    const study=detail==="study"&&!archiveStudy,visitor=entry.visitor;
    if(visitor||study||id==="giganotosaurus"||(id==="allosaurus"&&detail==="near"))
      await I.loadSafariSkin(id);
    if(ticket!==token)return;
    if(visitor){
      const group=new T.Group(),skin=I.makeSafariSkin(T,id,group);
      const pose=I.makeVisitorPose(T,skin);
      model={group,mesh:skin.mesh,animate(t,v,state){
        if(state!=="visit")return;
        const elapsed=t%4;
        const travelled=Math.min(3.82,Math.max(0,elapsed-.17)*3.2);
        group.position.y=pose(travelled,3.82-travelled,Math.max(0,elapsed-.17-3.82/3.2));
      },dispose:skin.dispose};
    }else if(study) model=I.makeReferencePlesiosaurus(T);
    else if(detail==="study"&&archiveStudy)model=I.makeArchiveStudy(T,id,variant);
    else if(detail==="candidate") model=I.makeLandStudy(T,id,variant);
    else model=I.makeCreature(T,id,variant);
    const a=model;
    a.group.scale.setScalar(visitor?1:.97+.06*variant);
    a.setViewDistance?.(detail==="far"?500:1,"standard");
    const timeout=performance.now()+12000;
    if(detail===(archiveStudy?"study":"near")&&!entry.aquatic&&a.setViewDistance&&I.speciesArt[id]&&id!=="allosaurus"){
      while(!a.mesh.userData.archiveSource){
        if(ticket!==token)return;
        if(performance.now()>timeout)throw Error("No close model for "+entry.name);
        await wait();
      }
    }
    const textures=new Set(),geometry=new Set(),materials=new Set();
    a.group.traverse(m=>{
      if(!m.isMesh)return;
      originals.set(m,m.material);
      geometry.add(m.geometry);
      for(const mat of [m.material].flat()){
        materials.add(mat);
        for(const tex of [mat.map,mat.normalMap,mat.bumpMap,mat.roughnessMap])if(tex)textures.add(tex);
      }
    });
    for(const t of textures){
      while(!t.image){
        if(ticket!==token)return;
        if(performance.now()>timeout)throw Error("A local image failed to load");
        await wait();
      }
      await t.image.decode?.();
    }
    if(ticket!==token)return;
    a.setGroundSampler?.(()=>0);
    lastTime=travel=0;
    a.animate(0,0,spec.aerial?"glide":spec.aquatic?"swim":"idle",variant*6.28);
    a.group.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(a.group,true);
    bounds.getCenter(center);bounds.getSize(size);
    if(![size.x,size.y,size.z].every(n=>Number.isFinite(n)&&n>0))throw Error("Empty model");
    span=Math.max(size.z,size.y,size.x);
    scene.add(a.group);
    helper=new T.SkeletonHelper(a.group);helper.material.depthTest=false;helper.renderOrder=10;
    scene.add(helper);setupFloor();display();
    faceRadius=(I.originalBuilds[id]?.skull[2]||I.landDesigns[id]?.headLength||span*.17);
    const tri=[...geometry].reduce((n,g)=>n+(g.index?.count||g.attributes.position.count)/3,0);
    const bytes=[...geometry].reduce((n,g)=>n+Object.values(g.attributes).reduce((k,v)=>k+v.array.byteLength,g.index?.array.byteLength||0),0);
    details={triangles:tri,bones:a.mesh.skeleton?.bones.length||0,materials:materials.size,
      textures:textures.size,loadMs:performance.now()-start,
      bytes,width:size.x,height:size.y,length:size.z,adaptive:!!a.setViewDistance,source:a.mesh.userData.archiveSource};
    return details;
  }
  function preset(v){
    view=v;
    yaw=({front:0,side:Math.PI/2,back:Math.PI,angle:1.02,face:1.09})[view];
    pitch=v==="front"?.045:v==="side"?.053:v==="face"&&I.waterwayBuilds[key]?.shape==="newt"?.92:.134;
    zoom=1;pan.set(0,0,0);
  }
  function draw(minimum=0){
    if(!model||!details)return;
    const a=model.group;
    a.updateMatrixWorld(true);target.copy(center);contacts();
    let framing=Math.max(size.y*1.54,size.x*(spec.aerial?1.19:.87),span*.34,(size.z+.21*size.x)*1.23/camera.aspect);
    if(view==="face"){
      const skull=model.mesh.skeleton?.getBoneByName("skull");
      if(skull){
        skull.getWorldPosition(target);
        const muzzle=new V(0,0,1).applyQuaternion(skull.getWorldQuaternion(new T.Quaternion()));
        if(!spec.aquatic&&(I.originalBuilds[key]||I.landDesigns[key]&&!I.speciesArt[key]))
          target.addScaledVector(muzzle,faceRadius*.42);
      }else target.z+=size.z*.354;
      const swimmer=I.waterwayBuilds[key];
      if(swimmer&&skull){
        const reach=(.5-(swimmer.headZ??swimmer.eye-.065))*spec.length;
        target.addScaledVector(new V(0,0,1).applyQuaternion(skull.getWorldQuaternion(new T.Quaternion())),reach*.46);
        faceRadius=Math.max(span*.088,reach*(swimmer.shape==="newt"?1.54:.77));
      }
      // A transferred skull pivot can lie below a supplied animal's mouth.
      // Find the centre of the muzzle on the posed mesh instead.
      if(details.source&&!spec.aquatic){
        const m=model.mesh,t=new V();let n=0;
        for(let i=0;i<m.geometry.attributes.position.count;i+=3){
          m.getVertexPosition(i,point).applyMatrix4(m.matrixWorld);
          if(point.distanceToSquared(target)<faceRadius**2*1.28){t.add(point);n++;}
        }
        if(n)target.lerp(t.divideScalar(n),.78);
      }
      framing=Math.max(faceRadius*1.65,faceRadius*2.05/camera.aspect);
      if(spec.aerial){
        target.z+=span*.069;
        target.y-=span*.045;
        framing*=1.34;
      }
    }else if(options.person){
      framing=Math.max(framing,2.55,(size.z+1.25)*1.32/camera.aspect);
      target.y=Math.max(center.y,deck.position.y+.85);
    }
    target.add(pan);
    if(view!=="face")framing=Math.max(framing,minimum);
    const distance=.5*framing/Math.tan(camera.fov*Math.PI/360)/zoom;
    direction.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    camera.position.copy(target).addScaledVector(direction,distance);
    camera.lookAt(target);person.rotation.y=yaw-.42;
    renderer.render(scene,camera);
  }
  function magnify(f){zoom=Math.max(.32,Math.min(9,zoom*f));}
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  let drag;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button!==0};
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
    if(drag.pan){
      const delta=camera.position.distanceTo(target)*.52/canvas.clientHeight;
      pan.addScaledVector(new V(1,0,0).applyQuaternion(camera.quaternion),-x*delta);
      pan.addScaledVector(new V(0,1,0).applyQuaternion(camera.quaternion),y*delta);
    }else{
      yaw-=x*.009;pitch=Math.max(-1.4,Math.min(1.42,pitch+y*.008));
      canvas.dispatchEvent(new Event("orbit"));
    }
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-.0012*e.deltaY));};
  return {install,preset,magnify,draw,light,
    toggle(k,v){options[k]=v;display();},
    pose(t,v,state,phase){
      if(!model)return;
      if(key==="spino"){
        const {draft,cruise}=I.spinoWater;
        const progress=Math.min(1,Math.max(0,.55-.78*Math.cos(t*Math.PI/4)));
        const depth=state==="swim"?draft:state==="wade"?draft*.43:state==="cross"?draft*progress:0;
        const swim=I.spinoWater.blend(depth);
        model.setWater(depth,swim);showWater(depth,t);
        if(["swim","wade","cross"].includes(state))v=spec.walkSpeed+(cruise-spec.walkSpeed)*swim;
        trace.visible=options.contact&&!swim;
      }
      // Give the island foot solver real forward travel on a level path.
      // Only the display is recentered, after the planted feet are solved.
      if(model.setGroundSampler){
        travel+=v*(t-lastTime);lastTime=t;
        model.group.position.z=travel;
      }
      model.animate(t,v,state,phase);
      dirty=true;
      if(model.setGroundSampler)model.group.position.z=0;
    },
    sync(other){
      const otherView=other.cameraState;
      yaw=otherView.yaw;pitch=otherView.pitch;zoom=otherView.zoom;
      view=otherView.view;pan.copy(otherView.pan).multiplyScalar(span/otherView.span);
    },
    get cameraState(){return {yaw,pitch,zoom,view,pan,span};},
    get framing(){return Math.max(size.y*1.54,size.x*.87,span*.34,(size.z+.21*size.x)*1.23/camera.aspect);},
    get memory(){return {...renderer.info.memory};},
    get clearance(){return trace.visible?clearance:null;},
    get model(){return model;},
    clear(){token++;release();details=null;},
    dispose(){
      token++;release();observer.disconnect();background.dispose();sun.shadow.dispose();neutral.dispose();
      scene.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose();});
      renderer.dispose();
    }
  };
};
