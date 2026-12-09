window.DinoIsland.createSpatialSound = function (equipment) {
  "use strict";
  function sound(kind, position) {
    if (kind === "bite") equipment.flinch = 1;
    let pan = 0;
    if (position && Number.isFinite(position.x)) {
      equipment.cameraRight.set(1, 0, 0).applyQuaternion(equipment.camera.quaternion);
      pan = equipment.cameraRight.dot(equipment.audioDir.copy(position).sub(equipment.camera.position).normalize());
    }
    equipment.audio.sound(kind, pan);
  }
  return {sound};
};
