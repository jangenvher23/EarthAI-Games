const self = this;
let vfx = null;
let game = null;
const vfxOffset = new THREE.Vector3();

this.init = function (_game) {
  game = _game;
  vfx = _game.scene.getObjectByProperty("uuid", getAttributes("vfx"));
  vfx.userData.disableCameraCollision = true;
  vfxOffset.copy(getAttributes("vfxOffset"));
}

this.onStart = function () {
  requestAnimationFrame(() => {
    self.target.add(vfx);
    vfx.position.copy(vfxOffset);
  });
}

function getAttributes(attributeName) {
  return self.attributes[attributeName];
}