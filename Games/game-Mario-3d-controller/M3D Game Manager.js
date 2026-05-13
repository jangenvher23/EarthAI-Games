// M3D - Game Manager
// Attach to an empty object. Receives events via onEvent() (no EventBus).
// Coin behaviors call: findBehaviors("m3d.game").forEach(b => b.onEvent("coinCollected", {}))

let game;
this._coins = 0;
this._lives = 3;

this.init = function (_game) {
    game = _game;
};

this.onStart = function () {
    this._coins = 0;
    this._lives = 3;

    this.erth.store.set("m3d.coins", 0);
    this.erth.store.set("m3d.lives", this._lives);

    console.log("[M3D] Game started — Lives: " + this._lives);
};

this.onEvent = function (msg, data) {
    if (msg === "coinCollected") {
        this._onCoinCollected();
    }
};

this._onCoinCollected = function () {
    this._coins += 1;
    this.erth.store.set("m3d.coins", this._coins);

    console.log("[M3D] Coin collected! Total: " + this._coins);

    let coinsPerLife = this.getAttribute("coinsPerLife") || 50;
    if (this._coins >= coinsPerLife) {
        this._coins -= coinsPerLife;
        this._lives += 1;
        this.erth.store.set("m3d.coins", this._coins);
        this.erth.store.set("m3d.lives", this._lives);
        console.log("[M3D] Extra life! Lives: " + this._lives);
    }
};

this.onStop = function () {
    // No cleanup needed — no EventBus subscriptions
};
