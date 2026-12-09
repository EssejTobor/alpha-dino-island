(() => {
  "use strict";
  const HOME={x:23.5,y:-.44,z:73,yaw:Math.PI,pitch:-.11};
  const EXIT={x:19,z:70,yaw:Math.atan2(-4.5,-3),pitch:-.20};
  window.DinoIsland.berth = {home: HOME, exit: EXIT, canBoard: p => Math.abs(p.x-19)<1.55 && p.z>=66 && p.z<=73.2};
})();
