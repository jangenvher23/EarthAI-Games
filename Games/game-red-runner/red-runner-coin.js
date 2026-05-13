// Red Runner - Coin
// Attach to each coin object. Collects when the player is nearby.

let game;
this._tmpVec = new THREE.Vector3();
this._collected = false;

this.init = function (_game) {
  game = _game;
};

this.onStart = function () {
  this.erth.store.set("redRunner.coinsId", this.id);
};

this.update = function (deltaTime) {
  if (this._collected) return;

  let playerUuid = this.erth.store.get("redRunner.playerUuid");
  if (!playerUuid) return;

  let state = this.erth.store.get("redRunner.state");
  if (state !== "playing") return;

  let player = game.scene
    ? game.scene.getObjectByProperty("uuid", playerUuid)
    : null;
  if (!player) return;

  let collectRadius = this.getAttribute("collectRadius") || 1.5;

  // Distance-based collection
  let dist = this._tmpVec
    .copy(player.position)
    .sub(this.target.position)
    .length();

  if (dist < collectRadius) {
    this._collect();
  }
};

this._collect = function () {
  this._collected = true;
  this.target.visible = false;

  let coinValue = this.getAttribute("coinValue") || 1;

  // Notify game manager
  const gameManagerScriptId = this.erth.store.get("redRunner.gameManagerId");
  let gameBehaviors = this.erth.behaviors.findAll(gameManagerScriptId);
  for (let i = 0; i < gameBehaviors.length; i++) {
    gameBehaviors[i].onEvent("coinCollected", { value: coinValue });
  }
};

this.onEvent = function (msg, data) {
  if (msg === "reset") {
    this._collected = false;
    this.target.visible = true;
  }
};
