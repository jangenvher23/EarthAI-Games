// Mario5 - Flag
// Attach to the flagpole object. Triggers level completion on contact.

let game;
this._triggered = false;
this._tmpVec = new THREE.Vector3();
this._tmpPlayerBox = new THREE.Box3();
this._tmpFlagBox = new THREE.Box3();

this._findPlayerObject = function (uuid) {
    if (game && game.scene && game.scene.getObjectByProperty) {
        let byUuid = game.scene.getObjectByProperty("uuid", uuid);
        if (byUuid) return byUuid;
    }
    if (game && game.scene && game.scene._internal && game.scene._internal.three && game.scene._internal.three.getObjectByProperty) {
        let byUuidInternal = game.scene._internal.three.getObjectByProperty("uuid", uuid);
        if (byUuidInternal) return byUuidInternal;
    }
    if (game && game.scene && game.scene.getObjectByName) {
        let byName = game.scene.getObjectByName("Mario");
        if (byName) return byName;
    }
    if (game && game.scene && game.scene._internal && game.scene._internal.three && game.scene._internal.three.getObjectByName) {
        return game.scene._internal.three.getObjectByName("Mario");
    }
    return null;
};

this.init = function (_game) {
    game = _game;
};

this.update = function (deltaTime) {
    if (this._triggered) return;
    if (!this.target && this.gameObject && this.gameObject._internal && this.gameObject._internal.three) {
        this.target = this.gameObject._internal.three;
    }
    if (!this.target || !this.target.position) return;

    let state = this.erth.store.get("mario.state");
    if (state !== "playing") return;

    let playerUuid = this.erth.store.get("mario.playerUuid");
    if (!playerUuid) return;

    let player = this._findPlayerObject(playerUuid);
    if (!player) return;

    let triggerRadius = this.getAttribute("triggerRadius") || 1.5;

    let dist = this._tmpVec.copy(player.position).sub(this.target.position);
    let horizDist = Math.sqrt(dist.x * dist.x + dist.z * dist.z);
    this._tmpPlayerBox.setFromObject(player);
    this._tmpFlagBox.setFromObject(this.target);
    let intersects = false;
    if (isFinite(this._tmpPlayerBox.min.y) && isFinite(this._tmpFlagBox.min.y)) {
        intersects = this._tmpPlayerBox.intersectsBox(this._tmpFlagBox);
    }

    if (horizDist < triggerRadius || intersects) {
        this._triggered = true;

        // Height bonus: higher on pole = more points
        let poleHeight = this.getAttribute("poleHeight") || 8;
        let heightRatio = Math.max(0, Math.min(1, dist.y / poleHeight));
        let bonus = Math.floor(heightRatio * 5000);

        let gameBehaviors = this.erth.behaviors.findAll("mario5.game");
        for (let g = 0; g < gameBehaviors.length; g++) {
            gameBehaviors[g].onEvent("flagReached", { bonus: bonus });
        }

        console.log("[Mario5] Flag reached! Height bonus: " + bonus);
    }
};

this.onEvent = function (msg, data) {
    if (msg === "reset") {
        this._triggered = false;
    }
};
