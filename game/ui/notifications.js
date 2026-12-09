window.DinoIsland.createNotifications = function (game) {
  "use strict";
  function toast(message,seconds=2){game.$("toast").textContent=message;game.$("toast").hidden=false;game.toastUntil=game.r.time+seconds;}
  return {toast};
};
