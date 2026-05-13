// M3D - Coin
// Collectible coin with proximity detection.
// Uses findBehaviors + onEvent for communication (no EventBus).

let game;
this._collected = false;
this._tmpVec = new THREE.Vector3();
this._startPos = new THREE.Vector3();

this.init = function (_game) {
    game = _game;
};

this.onStart = function () {
    this._collected = false;
    this._startPos.copy(this.target.position);
    this.target.visible = true;
};

this.update = function (deltaTime) {
    if (this._collected) return;
    if (!game || !game.player) return;

    let collectRadius = this.getAttribute("collectRadius") || 1.2;
    let dist = this._tmpVec.copy(this.target.position).sub(game.player.position).length();

    if (dist < collectRadius) {
        this._collected = true;
        this.target.visible = false;

        // Notify game manager via onEvent
        let gameBehaviors = this.erth.behaviors.findAll("m3d.game");
        for (let i = 0; i < gameBehaviors.length; i++) {
            gameBehaviors[i].onEvent("coinCollected", {});
        }
        EventBus.instance.send("consumable.collected", { position: this.target.position });
    }
};

this.onEvent = function (msg, data) {
    if (msg === "reset") {
        this._collected = false;
        this.target.visible = true;
        this.target.position.copy(this._startPos);
    }
};
