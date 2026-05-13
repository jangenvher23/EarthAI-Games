// Red Runner - Obstacle
// Attach to each obstacle (saw, spike, mace). Kills the player on proximity.

let game;
this._tmpVec = new THREE.Vector3();
this._hasKilled = false;

this.init = function(_game) {
    game = _game;
};

this.onStart = function() {
    this.erth.store.set("redRunner.obstaclesId", this.id);
};

this.update = function(deltaTime) {
    if (this._hasKilled) return;

    let playerUuid = this.erth.store.get("redRunner.playerUuid");
    if (!playerUuid) return;

    let state = this.erth.store.get("redRunner.state");
    if (state !== "playing") return;

    let player = game.scene
        ? game.scene.getObjectByProperty("uuid", playerUuid)
        : null;
    if (!player) return;

    let killRadius = this.getAttribute("killRadius") || 1.0;

    // Distance-based collision
    let dist = this._tmpVec
        .copy(player.position)
        .sub(this.target.position)
        .length();

    if (dist < killRadius) {
        this._hasKilled = true;

        // Kill the player
        const playerScriptId = this.erth.store.get("redRunner.playerId");
        let playerBehaviors = this.erth.behaviors.findAll(playerScriptId);
        for (let i = 0; i < playerBehaviors.length; i++) {
            playerBehaviors[ i ].onEvent("die", {});
        }

        // Shake the camera
        const cameraScriptId = this.erth.store.get("redRunner.cameraId");
        let cameraBehaviors = this.erth.behaviors.findAll(cameraScriptId);
        for (let i = 0; i < cameraBehaviors.length; i++) {
            cameraBehaviors[ i ].onEvent("shake", { intensity: 0.4 });
        }
    }
};

this.onEvent = function(msg, data) {
    if (msg === "reset") {
        this._hasKilled = false;
    }
};
