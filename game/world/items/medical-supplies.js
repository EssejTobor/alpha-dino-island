window.DinoIsland.createMedicalSupplies = function (game) {
  "use strict";
  function makeSupply(){
    const group=new game.T.Group();
    function box(x,y,z,w,h,d,color){
      const mesh=new game.T.Mesh(new game.T.BoxGeometry(w,h,d),new game.T.MeshStandardMaterial({color,roughness:.78}));
      mesh.position.set(x,y,z);group.add(mesh);
    }
    box(0,.28,0,.93,.48,.55,0x977549);box(0,.55,0,1,.11,.61,0xc4ab7b);
    box(-.35,.3,0,.08,.56,.61,0x364c40);box(.35,.3,0,.08,.56,.61,0x364c40);
    for(const side of [-1,1]){
      box(0,.33,side*.282,.36,.105,.023,0xfcf1d7);box(0,.33,side*.282,.105,.34,.023,0xfcf1d7);
    }
    box(0,.61,0,.12,.015,.38,0xfbf0cd);box(0,.61,0,.4,.015,.11,0xfbf0cd);
    game.scene.add(group);return group;
  }

  function resetSupplies(seed){
    const rand=game.I.random(seed^0x5c9f23);
    const choices=game.park.supplies.filter(p=>game.park.walkable(p.x,p.z,.25)).map(p=>({p,rank:rand()})).sort((a,b)=>a.rank-b.rank).map(e=>e.p);
    const cache=choices.findIndex(p=>/cache|hidden/i.test(p.id));
    if(cache>0) choices.unshift(choices.splice(cache,1)[0]);
    game.supplies=choices.slice(0,game.S.pickupCount).map((p,i)=>{const mesh=game.supplyMeshes[i];mesh.position.set(p.x,game.park.ground(p.x,p.z),p.z);mesh.rotation.y=rand()*Math.PI;mesh.visible=true;return {...p,mesh,used:false};});
    for(let i=game.supplies.length;i<game.supplyMeshes.length;i++) game.supplyMeshes[i].visible=false;
  }
  return {makeSupply, resetSupplies};
};
