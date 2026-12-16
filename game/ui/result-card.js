window.DinoIsland.createResultCard = function () {
  "use strict";
  function result(e) {
    const predator=e.actor.spec.predator;
    if(!e.success) return predator ? "Bitten · One heart lost" : "Right-click the animal to try again.";
    const action=predator ? "Stunned" : "Rescued";
    const health=e.gained ? " · Half a heart restored" : "";
    return action+" · +"+e.points+" points"+health+e.bonus;
  }
  return {result};
};
