// Mario5 - Camera
// Attach to the scene camera. Classic side-scroller follow with optional back-scroll lock.

let game;
this._targetPos = new THREE.Vector3();
this._maxX = -Infinity;
const _tmpLookTarget = new THREE.Vector3();
this._warnedNoPlayer = false;
this._warnedNoCamera = false;
this._startCamPos = new THREE.Vector3();
this._startLookTarget = new THREE.Vector3();
this._lastRestartSeq = 0;

this._findPlayerObject = function (uuid) {
    if (game && game.scene && game.scene.getObjectByProperty) {
        return game.scene.getObjectByProperty("uuid", uuid);
    }
    if (game && game.scene && game.scene._internal && game.scene._internal.three && game.scene._internal.three.getObjectByProperty) {
        return game.scene._internal.three.getObjectByProperty("uuid", uuid);
    }
    if (game && game.scene && game.scene.getObjectByName) {
        return game.scene.getObjectByName("Mario");
    }
    if (game && game.scene && game.scene._internal && game.scene._internal.three && game.scene._internal.three.getObjectByName) {
        return game.scene._internal.three.getObjectByName("Mario");
    }
    return null;
};

this.init = function (_game) {
    game = _game;
};

this.onStart = function () {
    this._maxX = -Infinity;
    this._lastRestartSeq = this.erth.store.get("mario.restartSeq") || 0;
    let cam = game && game.camera ? game.camera : null;
    if (cam) {
        this._startCamPos.copy(cam.position);
        this._startLookTarget.set(cam.position.x, cam.position.y, cam.position.z - 1);
    }
};

this.update = function (deltaTime) {
    let restartSeq = this.erth.store.get("mario.restartSeq") || 0;
    if (restartSeq !== this._lastRestartSeq) {
        this._lastRestartSeq = restartSeq;
        this._maxX = -Infinity;
        let camOnReset = game && game.camera ? game.camera : null;
        if (camOnReset) {
            camOnReset.position.copy(this._startCamPos);
            camOnReset.lookAt(this._startLookTarget);
        }
    }
    let state = this.erth.store.get("mario.state") || "idle";
    let playerUuid = this.erth.store.get("mario.playerUuid");
    let player = this._findPlayerObject(playerUuid);
    if (!player) {
        if (state === "playing" && !this._warnedNoPlayer) {
            this._warnedNoPlayer = true;
            console.error("[mario5.camera] Player object not found during playing state.");
        }
        return;
    }

    let offsetX = this.getAttribute("offsetX") || 0;
    let offsetY = this.getAttribute("offsetY") || 3;
    let offsetZ = this.getAttribute("offsetZ") || 18;
    let smoothSpeed = this.getAttribute("smoothSpeed") || 5;
    let lockBack = this.getAttribute("lockScrollBack");
    if (lockBack === undefined) lockBack = true;
    let vertFollow = this.getAttribute("verticalFollow") || 0.3;

    // Target position follows player with frontal gameplay framing.
    let targetX = player.position.x + offsetX;

    // Lock back-scrolling (classic Mario)
    if (lockBack) {
        if (targetX > this._maxX) {
            this._maxX = targetX;
        }
        targetX = Math.max(targetX, this._maxX);
    }

    // Vertical: only partially follow mario vertically
    let targetY = offsetY + player.position.y * vertFollow;

    let cam = game && game.camera ? game.camera : null;
    if (!cam) {
        if (!this._warnedNoCamera) {
            this._warnedNoCamera = true;
            console.error("[mario5.camera] game.camera is missing.");
        }
        return;
    }

    this._targetPos.set(targetX, targetY, player.position.z + offsetZ);

    // Keep start camera stable on player before run begins.
    if (state === "idle") {
        cam.position.copy(this._targetPos);
        this._maxX = targetX;
    } else if (state === "playing" && this._maxX === -Infinity) {
        this._maxX = targetX;
    }

    // Smooth follow
    let alpha = Math.min(1, smoothSpeed * deltaTime);
    if (state !== "idle") cam.position.lerp(this._targetPos, alpha);

    // Front-facing camera, similar to GeoDash framing.
    _tmpLookTarget.set(
        targetX,
        targetY,
        player.position.z
    );
    cam.lookAt(_tmpLookTarget);
};

this.onEvent = function (msg, data) {
    if (msg === "reset") {
        this._maxX = -Infinity;
        let cam = game && game.camera ? game.camera : null;
        if (cam) {
            cam.position.copy(this._startCamPos);
            cam.lookAt(this._startLookTarget);
        }
    }
};
