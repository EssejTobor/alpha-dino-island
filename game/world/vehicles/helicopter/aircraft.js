(() => {
  "use strict";
  const metalwork = window.DinoIsland.metalwork;
  const clamp = window.DinoIsland.geometryMath.clamp;
  function makeAircraft(T,scene){
    const data=window.DinoIsland.as350;
    const group=new T.Group(),rotor=new T.Group(),tailRotor=new T.Group();
    group.name="AS350 B2 coastal survey helicopter";
    rotor.name="Main rotor";tailRotor.name="Tail rotor";
    // Anchor the skids to ground and the blade groups to their actual shaft centers.
    const origin=new T.Vector3(.091059,.043035,-1.248695);
    const mainPin=new T.Vector3(.091059,3.30,-1.578695);
    const tailPin=new T.Vector3(.207867,2.028401,4.536288);
    rotor.position.copy(mainPin).sub(origin);tailRotor.position.copy(tailPin).sub(origin);
    const texture=new T.TextureLoader().load(data.color);
    texture.colorSpace=T.SRGBColorSpace;texture.flipY=false;
    const material=new T.MeshStandardMaterial({map:texture,roughness:.65,metalness:.12,
      side:T.DoubleSide,emissive:0x0b1110});
    function decode(encoded,Type){
      return new Type(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
    }
    for(const part of data.parts){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute("position",new T.BufferAttribute(decode(part.p,Float32Array),3));
      geometry.setAttribute("normal",new T.BufferAttribute(decode(part.n,Float32Array),3));
      geometry.setAttribute("uv",new T.BufferAttribute(decode(part.uv,Float32Array),2));
      geometry.setIndex(new T.BufferAttribute(decode(part.i,Uint32Array),1));
      const isMain=part.name.startsWith("rotor_pales"),isTail=part.name.startsWith("rotor_anticouple");
      const pin=isMain?mainPin:isTail?tailPin:origin;
      geometry.translate(-pin.x,-pin.y,-pin.z);
      const mesh=new T.Mesh(geometry,material);mesh.name=part.name;mesh.castShadow=true;mesh.receiveShadow=true;
      (isMain?rotor:isTail?tailRotor:group).add(mesh);
    }
    group.add(rotor,tailRotor);scene.add(group);
    return {group,rotor,tailRotor};
  }
  function makeFlightDeck(T,camera){
    const group=new T.Group();group.name="Pilot instruments";camera.add(group);group.visible=false;
    const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    const body=metalwork(T,group,{paint:material});
    body.box([0,-.72,-1.11],[1.23,.19,.18],0x384540,[-.11,0,0]);
    body.box([0,-.63,-1.12],[1.32,.05,.23],0x263630);
    body.rod([-.98,-.72,-1.18],[-1.33,.78,-1.42],.021,.025,0x58655b);
    body.rod([.98,-.72,-1.18],[1.33,.78,-1.42],.021,.025,0x58655b);
    const needles=[];
    for(const x of [-.30,.30]){
      body.oval([x,-.585,-1.04],[.12,.119,.024],0x202d2a);
      body.torus([x,-.585,-1.014],.104,.006,0x829184);
      for(let j=0;j<11;j++){
        const a=(j-5)*.42;
        body.rod([x+Math.sin(a)*.083,-.585+Math.cos(a)*.083,-1.01],
          [x+Math.sin(a)*.095,-.585+Math.cos(a)*.095,-1.01],.0024,.0024,j>8?0xe19c59:0xd8d6ad,5);
      }
      const pivot=new T.Group();pivot.position.set(x,-.585,-1.008);group.add(pivot);
      const needle=new T.Mesh(new T.BoxGeometry(.005,.077,.003),new T.MeshBasicMaterial({color:0xf8c47a}));
      needle.position.y=.035;pivot.add(needle);needles.push(pivot);
    }
    body.finish(false);
    return {group,update(height,speed){
      needles[0].rotation.z=2.1-clamp(height/35,0,1)*4.2;
      needles[1].rotation.z=2.1-clamp(speed/18,0,1)*4.2;
    }};
  }
  window.DinoIsland.makeAircraft = makeAircraft;
  window.DinoIsland.makeFlightDeck = makeFlightDeck;
})();
