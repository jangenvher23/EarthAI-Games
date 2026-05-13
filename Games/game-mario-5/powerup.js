// Mario5 - Power Up
// Place above a question block, initially hidden. Activates when block is hit.

let game;
this._active = false;
this._collected = false;
this._direction = 1;
this._velocityY = 0;
this._riseTimer = 0;
this._startPos = new THREE.Vector3();
this._raycaster = new THREE.Raycaster();
this._downDir = new THREE.Vector3(0, -1, 0);
this._rayOrigin = new THREE.Vector3();
this._lastRestartSeq = 0;

this.init = function (_game) {
    game = _game;
};

this.onStart = function () {
    this._startPos.copy(this.target.position);
    this.target.visible = false; // Hidden until block is hit
    this._lastRestartSeq = this.erth.store.get("mario.restartSeq") || 0;
};

this.update = function (deltaTime) {
    let restartSeq = this.erth.store.get("mario.restartSeq") || 0;
    if (restartSeq !== this._lastRestartSeq) {
        this._lastRestartSeq = restartSeq;
        this.onEvent("reset", {});
    }
    if (!this._active || this._collected) return;

    let state = this.erth.store.get("mario.state");
    if (state !== "playing") return;

    let type = this.getAttribute("powerUpType") || "mushroom";
    let moveSpeed = this.getAttribute("moveSpeed") || 3;

    // Rise from block first
    if (this._riseTimer > 0) {
        this._riseTimer -= deltaTime;
        this.target.position.y += 2 * deltaTime;
        return;
    }

    // Fire flower and 1-UP don't move
    if (type === "fireFlower") return;

    // Star bounces
    if (type === "star") {
        this.target.position.x += moveSpeed * this._direction * deltaTime;
        this._velocityY -= 20 * deltaTime;
        this.target.position.y += this._velocityY * deltaTime;

        // Ground check
        this._rayOrigin.copy(this.target.position);
        this._rayOrigin.y += 0.1;
        this._raycaster.set(this._rayOrigin, this._downDir);
        this._raycaster.far = 0.6;
        let sceneChildren = game.scene ? game.scene.children : [];
        let hits = this._raycaster.intersectObjects(sceneChildren, true);
        for (let i = 0; i < hits.length; i++) {
            if (!this._isChildOf(hits[i].object, this.target)) {
                this._velocityY = 8; // Bounce
                this.target.position.y = hits[i].point.y + 0.5;
                break;
            }
        }
        return;
    }

    // Mushroom / 1-UP: slide horizontally
    if (type === "mushroom" || type === "oneUp") {
        this.target.position.x += moveSpeed * this._direction * deltaTime;

        // Gravity
        this._velocityY -= 25 * deltaTime;
        this.target.position.y += this._velocityY * deltaTime;

        // Ground check
        this._rayOrigin.copy(this.target.position);
        this._rayOrigin.y += 0.1;
        this._raycaster.set(this._rayOrigin, this._downDir);
        this._raycaster.far = 0.6;
        let sceneChildren = game.scene ? game.scene.children : [];
        let hits = this._raycaster.intersectObjects(sceneChildren, true);
        for (let i = 0; i < hits.length; i++) {
            if (!this._isChildOf(hits[i].object, this.target)) {
                this._velocityY = 0;
                this.target.position.y = hits[i].point.y + 0.5;
                break;
            }
        }
    }
};

this.onEvent = function (msg, data) {
    if (msg === "activate") {
        if (this._active || this._collected) return;
        this._active = true;
        this.target.visible = true;
        this._riseTimer = 0.5;
        // Override type if specified by block
        if (data && data.type) {
            // Update visual color based on type
            let type = data.type;
            if (this.target.material && this.target.material.color) {
                if (type === "mushroom") this.target.material.color.setHex(0xE74C3C);
                else if (type === "fireFlower") this.target.material.color.setHex(0xFF6600);
                else if (type === "star") this.target.material.color.setHex(0xFFFF00);
                else if (type === "oneUp") this.target.material.color.setHex(0x00CC00);
            }
        }
    } else if (msg === "collect") {
        if (this._collected || !this._active) return;
        this._collected = true;
        this.target.visible = false;
        let type = this.getAttribute("powerUpType") || "mushroom";
        let gameBehaviors = this.erth.behaviors.findAll("mario5.game");
        for (let i = 0; i < gameBehaviors.length; i++) {
            gameBehaviors[i].onEvent("powerUpCollected", { type: type });
        }
    } else if (msg === "reset") {
        this._active = false;
        this._collected = false;
        this._velocityY = 0;
        this._riseTimer = 0;
        this._direction = 1;
        this.target.visible = false;
        this.target.position.copy(this._startPos);
    }
};

this._isChildOf = function (child, parent) {
    let current = child;
    while (current) {
        if (current === parent) return true;
        current = current.parent;
    }
    return false;
};
