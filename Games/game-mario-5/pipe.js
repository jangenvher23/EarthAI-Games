// Mario5 - Pipe
// Attach to green pipe cylinder objects. Warps mario when pressing Down.

let game;
this._tmpVec = new THREE.Vector3();
this._cooldown = 0;

this.init = function (_game) {
    game = _game;
};

this.update = function (deltaTime) {
    let isEntrance = this.getAttribute("isEntrance");
    if (isEntrance === false) return;

    if (this._cooldown > 0) {
        this._cooldown -= deltaTime;
        return;
    }

    let state = this.erth.store.get("mario.state");
    if (state !== "playing") return;

    let playerUuid = this.erth.store.get("mario.playerUuid");
    if (!playerUuid) return;

    let player = game.scene
        ? game.scene.getObjectByProperty("uuid", playerUuid)
        : null;
    if (!player) return;

    let triggerRadius = this.getAttribute("triggerRadius") || 1;

    // Check if player is on top of pipe and pressing down
    let dist = this._tmpVec.copy(player.position).sub(this.target.position);
    let horizDist = Math.sqrt(dist.x * dist.x + dist.z * dist.z);

    if (horizDist < triggerRadius && dist.y > 0.5 && dist.y < 2.0) {
        // Check for down key press from shared store and input manager fallback
        let downPressed = !!this.erth.store.get("mario.inputDown");
        if (!downPressed && game && game.inputManager) {
            downPressed = !!game.inputManager.getAction("marioDown");
        }

        if (downPressed) {
            let destX = this.getAttribute("destinationX") || 0;
            let destY = this.getAttribute("destinationY") || 2;
            player.position.set(destX, destY, player.position.z);
            this._cooldown = 1;
            console.log("[Mario5] Pipe warp to (" + destX + ", " + destY + ")");
        }
    }
};
