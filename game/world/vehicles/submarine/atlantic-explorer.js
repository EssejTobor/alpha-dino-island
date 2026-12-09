(() => {
  "use strict";
  const I=window.DinoIsland, surface=I.packedSurface, center=I.centerPackedMesh;
  I.makeAtlanticExplorer=T=>{
    const {geometry,materials}=surface(T,"atlantic-explorer");
    const mesh=new T.Mesh(geometry,materials);
    mesh.name="Atlantic Explorer";mesh.castShadow=mesh.receiveShadow=true;
    return center(T,mesh,4.42);
  };
})();
