(() => {
  "use strict";
  const camp=Object.freeze({x:-2,z:50,rx:17,rz:11.3});
  window.DinoIsland.campBoundary=camp;
  window.DinoIsland.isSafe=(x,z)=>((x-camp.x)/camp.rx)**2+((z-camp.z)/camp.rz)**2<1;
})();
