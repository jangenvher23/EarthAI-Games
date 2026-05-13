// Mario5 - Enemy
// Attach to enemy objects. Patrols, gets stomped, becomes shell (Koopa).

let game;
this._direction = -1; // -1 = left, 1 = right
this._velocityY = 0;
this._isDead = false;
this._isShell = false;
this._shellSpeed = 0;
this._deathTimer = 0;
this._startPos = new THREE.Vector3();
this._patrolStart = 0;
this._raycaster = new THREE.Raycaster();
this._downDir = new THREE.Vector3(0, -1, 0);
this._rayOrigin = new THREE.Vector3();
this._tmpVec = new THREE.Vector3();
this._originalScale = new THREE.Vector3();
this._piranhaTimer = 0;
this._piranhaBaseY = 0;
this._lastRestartSeq = 0;

this.init = function (_game) {
    game = _game;
};

this.onStart = function () {
    this._startPos.copy(this.target.position);
    this._patrolStart = this.target.position.x;
    this._originalScale.copy(this.target.scale);
    this._piranhaBaseY = this.target.position.y;
    this._lastRestartSeq = this.erth.store.get("mario.restartSeq") || 0;
};

this.update = function (deltaTime) {
    let restartSeq = this.erth.store.get("mario.restartSeq") || 0;
    if (restartSeq !== this._lastRestartSeq) {
        this._lastRestartSeq = restartSeq;
        this.onEvent("reset", {});
    }
    if (this._isDead) {
        this._deathTimer -= deltaTime;
        if (this._deathTimer <= 0) {
            this.target.visible = false;
        }
        return;
    }

    let state = this.erth.store.get("mario.state");
    if (state !== "playing") return;

    let type = this.getAttribute("enemyType") || "goomba";

    if (type === "piranha") {
        this._updatePiranha(deltaTime);
        return;
    }

    if (this._isShell) {
        this._updateShell(deltaTime);
        return;
    }

    let moveSpeed = this.getAttribute("moveSpeed") || 2;
    let patrolDist = this.getAttribute("patrolDistance") || 5;
    let avoidEdges = this.getAttribute("avoidEdges");
    if (avoidEdges === undefined) avoidEdges = true;
    let gravity = this.getAttribute("gravity") || 25;

    // Patrol movement
    this.target.position.x += this._direction * moveSpeed * deltaTime;

    // Patrol bounds
    if (Math.abs(this.target.position.x - this._patrolStart) > patrolDist) {
        this._direction *= -1;
    }

    // Edge detection
    if (avoidEdges) {
        this._rayOrigin.copy(this.target.position);
        this._rayOrigin.x += this._direction * 0.6;
        this._rayOrigin.y += 0.1;
        this._raycaster.set(this._rayOrigin, this._downDir);
        this._raycaster.far = 1.5;
        this._raycaster.near = 0;
        let sceneChildren = game.scene ? game.scene.children : [];
        let hits = this._raycaster.intersectObjects(sceneChildren, true);
        let hasGround = false;
        for (let i = 0; i < hits.length; i++) {
            if (!this._isChildOf(hits[i].object, this.target)) {
                hasGround = true;
                break;
            }
        }
        if (!hasGround) {
            this._direction *= -1;
            this.target.position.x += this._direction * moveSpeed * deltaTime * 2;
        }
    }

    // Gravity
    this._rayOrigin.copy(this.target.position);
    this._rayOrigin.y += 0.1;
    this._raycaster.set(this._rayOrigin, this._downDir);
    this._raycaster.far = 0.8;
    this._raycaster.near = 0;
    let sceneChildren = game.scene ? game.scene.children : [];
    let gHits = this._raycaster.intersectObjects(sceneChildren, true);
    let onGround = false;
    for (let i = 0; i < gHits.length; i++) {
        if (!this._isChildOf(gHits[i].object, this.target)) {
            onGround = true;
            this._velocityY = 0;
            this.target.position.y = gHits[i].point.y + 0.5;
            break;
        }
    }
    if (!onGround) {
        this._velocityY -= gravity * deltaTime;
        this.target.position.y += this._velocityY * deltaTime;
    }

    // Optional facing flip (disabled by default for non-symmetric enemy models).
    let rotateToMovement = this.getAttribute("rotateToMovement");
    if (rotateToMovement === undefined || rotateToMovement === null) rotateToMovement = false;
    if (rotateToMovement) {
        this.target.rotation.y = this._direction > 0 ? 0 : Math.PI;
    }
};

this._updatePiranha = function (deltaTime) {
    // Piranha plant: bob up and down from pipe
    this._piranhaTimer += deltaTime;
    let cycle = Math.sin(this._piranhaTimer * 1.5);
    this.target.position.y = this._piranhaBaseY + Math.max(0, cycle) * 1.5;
};

this._updateShell = function (deltaTime) {
    if (Math.abs(this._shellSpeed) < 0.1) return;
    this.target.position.x += this._shellSpeed * deltaTime;

    // Shell kills other enemies on contact
    let enemies = this.erth.behaviors.findAll("mario5.enemy");
    for (let i = 0; i < enemies.length; i++) {
        if (enemies[i] === this || enemies[i]._isDead) continue;
        let dist = this._tmpVec.copy(this.target.position).sub(enemies[i].target.position).length();
        if (dist < 1.0) {
            enemies[i].onEvent("killed", { source: "shell" });
        }
    }
};

this._notifyEnemyKilledOnce = function (source) {
    if (!this.target) return;
    if (!this.target.userData) this.target.userData = {};
    if (this.target.userData.mario5KillCounted) return;
    this.target.userData.mario5KillCounted = true;
    let kills = 0;
    if (this.erth && this.erth.store) {
        kills = this.erth.store.get("mario.enemyKills") || 0;
        kills += 1;
        this.erth.store.set("mario.enemyKills", kills);
    }
    let gameBehaviors = [];
    let g1 = this.erth.behaviors.findAll("mario5.game") || [];
    let g2 = this.erth.behaviors.findAll("game") || [];
    for (let i = 0; i < g1.length; i++) gameBehaviors.push(g1[i]);
    for (let j = 0; j < g2.length; j++) if (gameBehaviors.indexOf(g2[j]) < 0) gameBehaviors.push(g2[j]);
    for (let g = 0; g < gameBehaviors.length; g++) {
        gameBehaviors[g].onEvent("enemyKilled", { source: source || "unknown" });
    }
};

this.onEvent = function (msg, data) {
    if (msg === "stomped") {
        if (this._isDead) return;
        // Classic Mario rule requested: any stomp removes enemy.
        this._isDead = true;
        this._isShell = false;
        this._shellSpeed = 0;
        this._deathTimer = 0.3;
        this.target.visible = false;
        this._notifyEnemyKilledOnce("stomp");
        console.error("[mario5.enemy] stomped -> removed", {
            enemy: this.target ? (this.target.name || "(unnamed)") : "(none)"
        });
    } else if (msg === "killed") {
        if (this._isDead) return;
        this._isDead = true;
        this._deathTimer = 0.3;
        this.target.visible = false;
        this._notifyEnemyKilledOnce(data && data.source ? data.source : "unknown");
        console.error("[mario5.enemy] killed -> removed", {
            enemy: this.target ? (this.target.name || "(unnamed)") : "(none)",
            source: data && data.source ? data.source : "unknown"
        });
    } else if (msg === "reset") {
        this._isDead = false;
        this._isShell = false;
        this._shellSpeed = 0;
        this._velocityY = 0;
        this._deathTimer = 0;
        this._direction = -1;
        this.target.visible = true;
        this.target.position.copy(this._startPos);
        this.target.scale.copy(this._originalScale);
        if (!this.target.userData) this.target.userData = {};
        this.target.userData.mario5KillCounted = false;
        this.target.userData.mario5Dead = false;
        if (this.target.traverse) {
            this.target.traverse((child) => {
                if (!child.userData) child.userData = {};
                child.userData.mario5Dead = false;
                child.userData.mario5KillCounted = false;
                child.visible = true;
            });
        }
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
