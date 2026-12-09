window.DinoIsland.createLakeClearing = function (world) {
  "use strict";
  function markHeronLake(landing, owns) {
    if(owns(landing))world.trailSign(landing.x-10,landing.z+10,0,"HERON LAKE","LANDING MEADOW  /  TIDEGATE TRAIL");
  }
  return {markHeronLake};
};
