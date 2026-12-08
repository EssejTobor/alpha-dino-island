(() => {
  "use strict";
  const I=window.DinoIsland;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const bearing=v=>Math.atan2(Math.sin(v),Math.cos(v));
  const MAX_SPEED=5, VERTICAL_SPEED=2, SURFACE_OFFSET=.04;
  // The supplied mesh measures 4.425 by 2.60 by 2.35 metres.
  const HOME={x:23.5,y:-.44,z:73,yaw:Math.PI,pitch:-.11};
  const EXIT={x:19,z:70,yaw:Math.atan2(-4.5,-3),pitch:-.20};

  function exterior(T) {
    const group=new T.Group();
    group.name="Two-person research submersible";
    const bytes=v=>Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer;
    for(const p of I.submarineParts){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute("position",new T.BufferAttribute(new Float32Array(bytes(p.p)),3));
      geometry.setAttribute("normal",new T.BufferAttribute(new Float32Array(bytes(p.n)),3));
      geometry.setIndex(new T.BufferAttribute(new Uint16Array(bytes(p.i)),1));
      const glass=p.name==="Acrylic";
      const material=new T.MeshStandardMaterial({color:new T.Color(...p.rgba.slice(0,3)),
        roughness:glass?.15:.56,metalness:glass?.15:.16,transparent:glass,
        opacity:glass?.27:1,depthWrite:!glass,side:glass?T.DoubleSide:T.FrontSide});
      if(p.emission) material.emissive.setRGB(...p.emission);
      const mesh=new T.Mesh(geometry,material);
      mesh.position.y=-1.13; mesh.name=p.name; mesh.receiveShadow=true; mesh.castShadow=!glass;
      group.add(mesh);
    }
    return group;
  }

  function flightDeck(T,camera){
    const group=new T.Group();
    group.name="Submersible viewport";camera.add(group);
    const metal=new T.MeshStandardMaterial({color:0x22383b,metalness:.33,roughness:.48});
    const paint=new T.MeshStandardMaterial({color:0xd7a437,metalness:.13,roughness:.44});
    function tube(coords,radius,material){
      const curve=new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p)));
      group.add(new T.Mesh(new T.TubeGeometry(curve,48,radius,8,false),material));
    }
    // The dome's lower flange and rails leave the central sight line open.
    const rim=[[-1.03,.55,-.80],[-.92,.22,-.83],[-.82,-.14,-.87],[-.66,-.39,-.9],
      [0,-.49,-.92],[.66,-.39,-.90],[.82,-.14,-.87],[.92,.22,-.83],[1.03,.55,-.80]];
    tube(rim,.036,metal);
    tube(rim.map(([x,y,z])=>[x,y-.036,z-.006]),.016,paint);
    const panel=new T.Mesh(new T.BoxGeometry(.67,.19,.13),metal);
    panel.rotation.x=-.24;panel.position.set(0,-.476,-.89);group.add(panel);
    const canvas=document.createElement("canvas");canvas.width=768;canvas.height=144;
    const ctx=canvas.getContext("2d"),texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    const screen=new T.Mesh(new T.PlaneGeometry(.615,.115),new T.MeshBasicMaterial({map:texture,toneMapped:false}));
    screen.position.set(0,-.453,-.817);screen.rotation.x=-.24;group.add(screen);
    const lamp=new T.SpotLight(0xc8f9e8,24,34,.57,.76,.75);
    lamp.position.set(0,-.3,-.06);lamp.target.position.set(0,-1,-13);
    group.add(lamp,lamp.target);
    let cache="";
    function display(depth,heading,distance){
      const d=depth.toFixed(1),h=String(Math.round((heading+360)%360)%360).padStart(3,"0"),r=Math.round(distance);
      const key=[d,h,r].join("/");
      if(key===cache)return;
      cache=key;ctx.fillStyle="#0b282b";ctx.fillRect(0,0,768,144);
      for(const [x,title,value] of [[27,"DEPTH",d+" m"],[300,"HEADING",h+"°"],[550,"BERTH",r+" m"]]){
        ctx.fillStyle="#80b6af";ctx.font="bold 24px sans-serif";ctx.fillText(title,x,43);
        ctx.fillStyle="#d6f6d7";ctx.font="bold 48px monospace";ctx.fillText(value,x,105);
      }
      ctx.fillStyle="#567d75";ctx.fillRect(264,24,2,88);ctx.fillRect(515,24,2,88);texture.needsUpdate=true;
    }
    return {group,display,setHull(key){paint.color.setHex(key==="atlantic"?0x8ac8c8:0xd7a437);}};
  }

  I.makeDive=(T,scene,camera,park)=>{
    const shell=new T.Group(),mini=exterior(T),cabin=flightDeck(T,camera);
    let hull="mini",atlantic=null;shell.add(mini);
    function selectHull(key){
      if(active || (key!=="mini" && key!=="atlantic") || hull===key)return;
      if(key==="atlantic" && !atlantic)atlantic=I.makeAtlanticExplorer(T);
      shell.remove(hull==="mini"?mini:atlantic);hull=key;
      shell.add(hull==="mini"?mini:atlantic);cabin.setHull(hull);
    }
    scene.add(shell);park.setSubmarineShell(shell);
    const pose={...HOME},lastSafe={...HOME};
    let active=false,submerged=false,speed=0;
    function clearInput(){speed=0;}
    function paintShell(){
      shell.position.set(pose.x,pose.y,pose.z);shell.rotation.y=pose.yaw+Math.PI;
      shell.visible=!active;cabin.group.visible=active;
    }
    function placeCamera(){
      if(!active)return;
      const sin=Math.sin(pose.yaw),cos=Math.cos(pose.yaw);
      camera.position.set(pose.x-sin*1.22,pose.y+.30,pose.z-cos*1.22);
      camera.rotation.set(pose.pitch,pose.yaw,0,"YXZ");
      camera.updateMatrixWorld(true);
      const surface=park.waterAt(pose.x,pose.z).surface;
      if(camera.position.y<surface-.07)submerged=true;
      else if(camera.position.y>surface+.07)submerged=false;
      park.underwater(submerged);
      cabin.display(Math.max(0,surface-pose.y),-pose.yaw*180/Math.PI,Math.hypot(pose.x-HOME.x,pose.z-HOME.z));
    }
    function reset(key=hull){
      active=false;selectHull(key);submerged=false;clearInput();Object.assign(pose,HOME);Object.assign(lastSafe,HOME);
      paintShell();park.underwater(false);
    }
    function valid(p){
      return p && ["x","y","z","pitch","yaw"].every(k=>Number.isFinite(p[k])) &&
        Math.abs(p.x)<=1e7 && Math.abs(p.z)<=1e7 && Math.abs(p.pitch)<=1.06 &&
        p.y>=park.hullFloor(p.x,p.z,p.yaw)-.001 && p.y<=park.waterAt(p.x,p.z).surface+SURFACE_OFFSET+.001;
    }
    function restore(record,safe,aboard){
      reset(record?.hull==="atlantic"?"atlantic":"mini");if(!aboard)return;
      for(const p of [record,safe,HOME]){
        if(!p || !Number.isFinite(p.x) || !Number.isFinite(p.z) || Math.abs(p.x)>1e7 || Math.abs(p.z)>1e7)continue;
        park.stream(p.x,p.z);
        if(valid(p)){Object.assign(pose,{x:p.x,y:p.y,z:p.z,pitch:p.pitch,yaw:bearing(p.yaw)});break;}
      }
      active=true;Object.assign(lastSafe,pose);paintShell();placeCamera();
    }
    function canBoard(p){return !active && Math.abs(p.x-19)<1.55 && p.z>=66 && p.z<=73.2;}
    function board(p){
      if(!canBoard(p))return false;
      active=true;clearInput();paintShell();placeCamera();return true;
    }
    function canDock(){return active && Math.hypot(pose.x-HOME.x,pose.z-HOME.z)<=9 && pose.y>=HOME.y-1.45;}
    function dock(){
      if(!canDock() || !park.walkable(EXIT.x,EXIT.z))return null;
      reset();return {...EXIT};
    }
    function step(dt,input){
      if(!active)return;
      const t=Math.min(.25,dt),n=Math.max(1,Math.ceil(t/.04)),tick=t/n;
      const settings=I.settings;
      const steer=v=>Math.sign(v)*Math.pow(clamp((Math.abs(v)-settings.deadZone)/(1-settings.deadZone),0,1),1.25);
      const turn=-steer(input.x||0)*settings.yawSpeed*(input.sensitivity||1);
      const pitch=-steer(input.y||0)*settings.pitchSpeed*(input.sensitivity||1);
      for(let i=0;i<n;i++){
        const max=park.waterAt(pose.x,pose.z).surface+SURFACE_OFFSET;
        const yaw=bearing(pose.yaw+turn*tick);
        if(park.hullFloor(pose.x,pose.z,yaw)<=pose.y+.001)pose.yaw=yaw;
        pose.pitch=clamp(pose.pitch+pitch*tick,-1.04,.86);
        const floor=park.hullFloor(pose.x,pose.z,pose.yaw);
        pose.y=clamp(pose.y+(input.vertical||0)*VERTICAL_SPEED*tick,floor,max);
        speed=input.forward?Math.min(MAX_SPEED,speed+8*tick):0;
        const x=pose.x-Math.sin(pose.yaw)*speed*tick,z=pose.z-Math.cos(pose.yaw)*speed*tick;
        if(speed && park.hullFloor(x,z,pose.yaw)<=pose.y){pose.x=x;pose.z=z;}
        else if(speed)speed=0;
      }
      park.stream(pose.x,pose.z);Object.assign(lastSafe,pose);
      paintShell();placeCamera();
    }
    reset();
    return {pose,lastSafe,berth:{...HOME,id:"home-berth"},get active(){return active;},
      get hull(){return hull;},selectHull,canDock,canBoard,board,dock,reset,restore,step,placeCamera,clearInput,
      setCabinVisible(show){cabin.group.visible=active && show;}};
  };
})();
