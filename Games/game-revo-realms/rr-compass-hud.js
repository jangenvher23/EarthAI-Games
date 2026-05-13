let game;
let uiParented = false;
this.init = function (_game) {
  game = _game;
  this._container = null;
  this._arrow = null;
  this._label = null;
  this._relativeAngle = 0;
  this._frameCount = 0;
};

this._ensureUiParented = function () {
  if (!this._container || uiParented || !game || !game.uiCamera) return;
  game.uiCamera.add(this._container);
  uiParented = true;
};

this.onStart = async function () {
  let mapSize = this.getAttribute("mapSize");
  this._distThreshold = mapSize / 2;

  this._container = new UIKit.Fullscreen(game.renderer || game.app?.renderer || game.uiCamera, {
    width: "100%",
    height: "100%",
    positionType: "absolute", visibility: "visible"
  });
  this._container.setProperties({ visibility: "hidden" });

  let compassPanel = new UIKit.Container({
    positionType: "absolute",
    top: 20,
    right: 20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(16,20,28,0.65)",
    alignItems: "center",
    justifyContent: "center", visibility: "visible"
  });

  this._arrow = new UIKit.Text({
    text: "↑",
    color: "#ffffff",
    fontSize: 32,
    transformRotateZ: 0, visibility: "visible"
  });
  this._label = new UIKit.Text({
    positionType: "absolute",
    bottom: -14,
    text: "CENTER",
    color: "#bfc9dc",
    fontSize: 10, visibility: "visible"
  });

  compassPanel.add(this._arrow, this._label);
  this._container.add(compassPanel);
  this._ensureUiParented();
};

this.update = function (deltaTime) {
  // Throttle to every ~16 frames like source
  this._frameCount++;
  if (this._frameCount % 16 !== 0) return;
  if (!this._container) return;
  this._ensureUiParented();

  let px = this.erth.store.get("rr_playerX") || 0;
  let pz = this.erth.store.get("rr_playerZ") || 0;
  let yaw = this.erth.store.get("rr_playerYaw") || 0;

  let isFarX = Math.abs(px) > this._distThreshold;
  let isFarZ = Math.abs(pz) > this._distThreshold;
  let isFar = isFarX || isFarZ;
  this._container.setProperties({ visibility: isFar ? "visible" : "hidden" });

  if (!isFar || !this._arrow) return;

  let angleToCenter = Math.atan2(-px, -pz);
  let rawAngle = angleToCenter - yaw;

  // Unwrap to prevent big jumps
  let diff = rawAngle - this._relativeAngle;
  this._relativeAngle += ((diff + Math.PI) % (2 * Math.PI)) - Math.PI;

  this._arrow.setProperties({ transformRotateZ: -this._relativeAngle });
};

this.onStop = function () {
  if (this._container && this._container.parent) this._container.parent.remove(this._container);
  if (this._container) this._container.dispose();
  if (this._compassTex) {
    this._compassTex.dispose();
    this._compassTex = null;
  }
  if (this._arrowTex) {
    this._arrowTex.dispose();
    this._arrowTex = null;
  }
  this._container = null;
  this._arrow = null;
  this._label = null;
  uiParented = false;
};
