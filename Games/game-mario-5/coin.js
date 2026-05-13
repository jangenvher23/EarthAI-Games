// Mario5 - Coin
// Attach to each coin object (gold cylinder). Collects on proximity.

let game;
this._tmpVec = new THREE.Vector3();
this._tmpCoinBox = new THREE.Box3();
this._tmpPlayerBox = new THREE.Box3();
this._collected = false;
this._warnedMissingPlayer = false;
this._cachedPlayerBehavior = null;
this._spawnRiseTime = 0;
this._spawnRiseDuration = 0.22;
this._spawnRiseSpeed = 3.8;
this._pendingSpawnPos = null;
this._startPos = new THREE.Vector3();
this._hasStartPos = false;
this._lastRestartSeq = 0;

this._findPlayerObject = function (uuid) {
    // Prefer active player behavior target when available.
    if (!this._cachedPlayerBehavior || !this._cachedPlayerBehavior.target || !this._cachedPlayerBehavior.target.position) {
        let players = this.erth.behaviors.findAll("mario5.player");
        this._cachedPlayerBehavior = players && players.length > 0 ? players[0] : null;
    }
    if (this._cachedPlayerBehavior && this._cachedPlayerBehavior.target && this._cachedPlayerBehavior.target.position) {
        return this._cachedPlayerBehavior.target;
    }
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

this.onStart = function () {
    if (!this.target && this.gameObject && this.gameObject._internal && this.gameObject._internal.three) {
        this.target = this.gameObject._internal.three;
    }
    if (this.target && this.target.position) {
        this._startPos.copy(this.target.position);
        this._hasStartPos = true;
    }
    this._lastRestartSeq = this.erth.store.get("mario.restartSeq") || 0;
};

this.update = function (deltaTime) {
    let restartSeq = this.erth.store.get("mario.restartSeq") || 0;
    if (restartSeq !== this._lastRestartSeq) {
        this._lastRestartSeq = restartSeq;
        this.onEvent("reset", {});
    }
    if (this._collected) return;
    if (!this.target && this.gameObject && this.gameObject._internal && this.gameObject._internal.three) {
        this.target = this.gameObject._internal.three;
    }
    if (!this.target || !this.target.position) return;

    if (this._pendingSpawnPos) {
        this.target.position.set(this._pendingSpawnPos.x, this._pendingSpawnPos.y, this._pendingSpawnPos.z);
        this.target.visible = true;
        this._pendingSpawnPos = null;
    }

    let playerUuid = this.erth.store.get("mario.playerUuid");
    if (!playerUuid) return;

    let state = this.erth.store.get("mario.state");
    if (state !== "playing") return;

    if (this._spawnRiseTime > 0) {
        this._spawnRiseTime -= deltaTime;
        this.target.position.y += this._spawnRiseSpeed * deltaTime;
    }

    let player = this._findPlayerObject(playerUuid);
    if (!player) {
        if (!this._warnedMissingPlayer) {
            this._warnedMissingPlayer = true;
        }
        return;
    }

    let collectRadius = this.getAttribute("collectRadius") || 1.2;
    let dist = this._tmpVec.copy(player.position).sub(this.target.position).length();
    let intersects = false;
    this._tmpPlayerBox.setFromObject(player);
    this._tmpCoinBox.setFromObject(this.target);
    if (isFinite(this._tmpPlayerBox.min.y) && isFinite(this._tmpCoinBox.min.y)) {
        intersects = this._tmpPlayerBox.intersectsBox(this._tmpCoinBox);
    }

    if (dist < collectRadius || intersects) {
        this._collect();
    }
};

this._collect = function () {
    this._collected = true;
    if (this.target) this.target.visible = false;

    let gameBehaviors = this.erth.behaviors.findAll("mario5.game");
    if (gameBehaviors.length > 0) {
        for (let i = 0; i < gameBehaviors.length; i++) {
            gameBehaviors[i].onEvent("coinCollected", {});
        }
        return;
    }

    // Fallback when no game manager behavior is active.
    let coins = this.erth.store.get("mario.coins") || 0;
    let score = this.erth.store.get("mario.score") || 0;
    coins += 1;
    score += 200;
    this.erth.store.set("mario.coins", coins);
    this.erth.store.set("mario.score", score);
};

this.onEvent = function (msg, data) {
    if (msg === "reset") {
        this._collected = false;
        this._spawnRiseTime = 0;
        this._pendingSpawnPos = null;
        if (this.target) {
            this.target.visible = true;
            if (this._hasStartPos) this.target.position.copy(this._startPos);
        }
    } else if (msg === "spawnFromBlock") {
        this._collected = false;
        this._spawnRiseTime = this._spawnRiseDuration;
        if (data && data.x !== undefined && data.y !== undefined && data.z !== undefined) {
            this._pendingSpawnPos = { x: data.x, y: data.y, z: data.z };
        }
        if (!this.target && this.gameObject && this.gameObject._internal && this.gameObject._internal.three) {
            this.target = this.gameObject._internal.three;
        }
        if (this.target) {
            this.target.visible = true;
            if (this._pendingSpawnPos) {
                this.target.position.set(this._pendingSpawnPos.x, this._pendingSpawnPos.y, this._pendingSpawnPos.z);
                this._pendingSpawnPos = null;
            }
        }
    }
};
