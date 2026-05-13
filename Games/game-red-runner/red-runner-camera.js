// Red Runner - Camera
// Attach to the scene camera. Follows the player with smooth tracking.

let game;
this.camera = undefined;
this._targetPos = new THREE.Vector3();
this._shakeIntensity = 0;
this._shakeDecay = 5;

this.init = function (_game) {
    game = _game;

    this.camera = game.camera;

    // If we want to manually adjust the camera position
    // We'll need to pause the cameraControl script
    game.cameraControl.pause();
};

this.onStart = function() {
    this.erth.store.set("redRunner.cameraId", this.id);
};

this.update = function (deltaTime) {
    let playerUuid = this.erth.store.get("redRunner.playerUuid");
    if (!playerUuid) return;

    let player = game.scene
        ? game.scene.getObjectByProperty("uuid", playerUuid)
        : null;
    if (!player) return;

    let offsetX = this.getAttribute("offsetX") || -2;
    let offsetY = this.getAttribute("offsetY") || 4;
    let offsetZ = this.getAttribute("offsetZ") || 12;
    let smoothSpeed = this.getAttribute("smoothSpeed") || 5;
    let lookAt = this.getAttribute("lookAtPlayer");
    if (lookAt === undefined) lookAt = true;

    // Target camera position
    this._targetPos.set(
        player.position.x + offsetX,
        player.position.y + offsetY,
        player.position.z + offsetZ,
    );

    // Smooth follow
    let alpha = Math.min(1, smoothSpeed * deltaTime);
    this.camera.position.lerp(this._targetPos, alpha);

    // Screen shake
    if (this._shakeIntensity > 0.01) {
        this.camera.position.x +=
            (Math.random() - 0.5) * this._shakeIntensity;
        this.camera.position.y +=
            (Math.random() - 0.5) * this._shakeIntensity;
        this._shakeIntensity *= Math.max(
            0,
            1 - this._shakeDecay * deltaTime,
        );
    }

    // Look at player
    if (lookAt) {
        this.camera.lookAt(player.position);
    }
};

this.onEvent = function (msg, data) {
    if (msg === "shake") {
        this._shakeIntensity = (data && data.intensity) || 0.5;
    }
};
