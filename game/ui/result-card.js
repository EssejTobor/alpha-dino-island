window.DinoIsland.createResultCard = function (screen) {
  "use strict";
  function result(e) {
    screen.el("result-type").lastChild.textContent=e.success?(e.actor.spec.predator?" Stunned":" Healed"):(e.actor.spec.predator?" Predator alert":" Rescue");
    screen.el("retry-rescue").hidden=e.success || e.actor.spec.predator;
    if(e.success || e.actor.spec.predator || e.hinted) screen.nameLine(screen.el("result-name"),e.actor.spec);
    else screen.el("result-name").textContent="Try another letter";
    screen.el("result-detail").textContent=e.message;
  }
  return {result};
};
