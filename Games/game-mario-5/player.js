// Mario5 - Player
// Attach to the player box. Full Mario-style movement with variable jump, run, stomp, and power-ups.

let game;
this._velocityX = 0;
this._velocityY = 0;
this._isGrounded = false;
this._isDead = false;
this._facing = 1; // 1 = right, -1 = left
this._jumpHeld = false;
this._jumpTime = 0;
this._maxJumpTime = 0.25;
this._isInvincible = false;
this._invincibleTimer = 0;
this._flickerTimer = 0;
this._starTimer = 0;
this._startPos = new THREE.Vector3();
this._raycaster = new THREE.Raycaster();
this._downDir = new THREE.Vector3(0, -1, 0);
this._rightDir = new THREE.Vector3(1, 0, 0);
this._leftDir = new THREE.Vector3(0, 0, 0);
this._rayOrigin = new THREE.Vector3();
this._tmpVec = new THREE.Vector3();
this._tmpBox = new THREE.Box3();
this._tmpDeadZoneBox = new THREE.Box3();
this._tmpEnemyBox = new THREE.Box3();
this._keys = {};
this._onKeyDown = null;
this._onKeyUp = null;
this._groundFriction = 0.85;
this._airFriction = 0.93;
this._isBig = false;
this._warnedNoInput = false;
this._footOffset = 0.5;
this._headOffset = 0.7;
this._sideRayHeight = 0.5;
this._groundBaseY = null;
this._deadZones = [];
this._lastDeadZoneScan = -999999;
this._deadZoneTopY = null;
this._flagPoles = [];
this._lastFlagPoleScan = -999999;
this._flagTriggered = false;
this._lastHeadDebugTs = 0;
this._lastEnemyDebugTs = 0;
this._enemyStompGraceUntil = 0;
this._emergencyCoins = [];
this._tmpEmergencyCoinBox = new THREE.Box3();
this._lastRestartSeq = 0;
this._baseScale = new THREE.Vector3(1, 1, 1);
const _upDir = new THREE.Vector3(0, 1, 0);
// Locomotion clips
this._locomotionAnimState = null;

this._sceneChildren = function () {
    if (game && game.scene && game.scene.children) return game.scene.children;
    if (game && game.scene && game.scene._internal && game.scene._internal.three && game.scene._internal.three.children) {
        return game.scene._internal.three.children;
    }
    return [];
};

this._getBehaviorObject = function (behavior) {
    if (!behavior) return null;
    if (behavior.target && behavior.target.position) return behavior.target;
    if (behavior.gameObject && behavior.gameObject._internal && behavior.gameObject._internal.three) {
        return behavior.gameObject._internal.three;
    }
    return null;
};

this._sceneRoot = function () {
    if (game && game.scene && game.scene._internal && game.scene._internal.three) return game.scene._internal.three;
    if (game && game.scene && game.scene.isObject3D) return game.scene;
    return null;
};

this._getLocomotionAnimRoot = function () {
    if (!this.target) return null;
    let byName = this.getAttribute("animRoot");
    if (byName && this.target.getObjectByName) {
        let named = this.target.getObjectByName(String(byName));
        if (named) return named;
    }
    return this.target;
};

this._getClipNamesForLocomotion = function (animRoot) {
    if (!animRoot) return [];
    let clips = (animRoot._obj && animRoot._obj.animations) || animRoot.animations || [];
    let out = [];
    for (let i = 0; i < clips.length; i++) {
        if (clips[i] && clips[i].name) out.push(clips[i].name);
    }
    return out;
};

this._pickLocomotionClipName = function (preferredList, clipNames) {
    let lowerMap = {};
    for (let i = 0; i < clipNames.length; i++) {
        lowerMap[clipNames[i].toLowerCase()] = clipNames[i];
    }
    for (let p = 0; p < preferredList.length; p++) {
        let pref = preferredList[p];
        if (!pref) continue;
        let hit = lowerMap[String(pref).toLowerCase()];
        if (hit) return hit;
    }
    for (let p2 = 0; p2 < preferredList.length; p2++) {
        let pref = String(preferredList[p2] || "").toLowerCase();
        if (!pref) continue;
        for (let c = 0; c < clipNames.length; c++) {
            let cn = clipNames[c].toLowerCase();
            if (cn.indexOf(pref) >= 0) return clipNames[c];
        }
    }
    return null;
};

this._updateLocomotionAnimations = function (input) {
    let enabled = this.getAttribute("locomotionAnimations");
    if (enabled === false || enabled === "false") return;
    if (!game || !game.animationController || !this.target) return;
    let animRoot = this._getLocomotionAnimRoot();
    if (!animRoot) return;
    let clipNames = this._getClipNamesForLocomotion(animRoot);
    if (!clipNames.length) return;

    let idle = this._pickLocomotionClipName(
        [this.getAttribute("animIdle"), "Idle", "idle", "Breathing", "T-Pose", "TPose"],
        clipNames
    );
    let walk = this._pickLocomotionClipName(
        [this.getAttribute("animWalk"), "Walk", "walk", "Walking", "SlowWalk"],
        clipNames
    );
    let run = this._pickLocomotionClipName(
        [this.getAttribute("animRun"), "Run", "run", "Running", "Sprint"],
        clipNames
    );
    let jump = this._pickLocomotionClipName(
        [this.getAttribute("animJump"), "Jump", "jump", "TakeOff", "Start_Jump"],
        clipNames
    );
    let fall = this._pickLocomotionClipName(
        [this.getAttribute("animFall"), "Fall", "fall", "Falling", "Airborne"],
        clipNames
    );

    let moveLeft = input.moveLeft;
    let moveRight = input.moveRight;
    let runKey = input.runKey;
    let velX = input.velocityX !== undefined ? input.velocityX : 0;
    let moving = (moveLeft || moveRight) && !(moveLeft && moveRight);
    if (!moving && this._isGrounded && Math.abs(velX) > 0.2) moving = true;
    let grounded = this._isGrounded;
    let vy = this._velocityY;

    let state = "idle";
    let clip = idle;
    let loop = true;

    if (!grounded) {
        if (vy > 0.35 && jump) {
            state = "jump";
            clip = jump;
            loop = false;
        } else if (fall) {
            state = "fall";
            clip = fall;
            loop = true;
        } else if (jump) {
            state = "air";
            clip = jump;
            loop = true;
        } else {
            state = "air_idle";
            clip = idle;
            loop = true;
        }
    } else if (moving) {
        let walkSpeedAttr = this.getAttribute("walkSpeed") || 5;
        let runAnimBySpeed = Math.abs(velX) > walkSpeedAttr * 0.92;
        let wantRun = (runKey || runAnimBySpeed) && run;
        if (wantRun) {
            state = "run";
            clip = run;
        } else if (walk) {
            state = "walk";
            clip = walk;
        } else if (run) {
            state = "run";
            clip = run;
        } else {
            state = "idle";
            clip = idle;
        }
    } else {
        state = "idle";
        clip = idle;
    }

    if (!clip) return;
    if (state === this._locomotionAnimState) return;

    this._locomotionAnimState = state;
    let speed = this.getAttribute("animSpeed");
    if (speed === undefined || speed === null) speed = 1;
    let fade = this.getAttribute("animFade");
    if (fade === undefined || fade === null) fade = 0.2;
    game.animationController.playAnimation(animRoot, clip, speed, !loop, fade);
};

this._refreshBodyOffsets = function () {
    if (!this.target || !this._tmpBox) return;
    let configuredFoot = this.getAttribute("footOffset");
    let configuredHead = this.getAttribute("headOffset");
    this._tmpBox.setFromObject(this.target);
    if (!isFinite(this._tmpBox.min.y) || !isFinite(this._tmpBox.max.y)) return;
    let minToOrigin = this.target.position.y - this._tmpBox.min.y;
    let maxToOrigin = this._tmpBox.max.y - this.target.position.y;
    if (!isFinite(minToOrigin) || !isFinite(maxToOrigin)) return;
    this._footOffset = Math.max(0.25, configuredFoot !== undefined && configuredFoot !== null ? configuredFoot : minToOrigin);
    this._headOffset = Math.max(0.45, configuredHead !== undefined && configuredHead !== null ? configuredHead : maxToOrigin);
    this._sideRayHeight = Math.max(0.35, Math.min(1.25, this._footOffset * 0.8));
};

this._isGroundLikeObject = function (obj) {
    let current = obj;
    while (current) {
        let n = (current.name || "").toLowerCase();
        if (
            n.indexOf("ground") >= 0 ||
            n.indexOf("floor") >= 0 ||
            n.indexOf("platform") >= 0 ||
            n.indexOf("block") >= 0 ||
            n.indexOf("pipe") >= 0 ||
            n.indexOf("stair") >= 0 ||
            n.indexOf("tile") >= 0
        ) {
            return true;
        }
        current = current.parent;
    }
    return false;
};

this._isValidCollisionObject = function (obj) {
    if (!obj) return false;
    // Ignore hidden/spent objects (consumed blocks should not collide).
    let cursor = obj;
    while (cursor) {
        if (cursor.visible === false) return false;
        if (cursor.userData && cursor.userData.mario5Spent) return false;
        cursor = cursor.parent;
    }
    // Dead zones are kill volumes, never solid walkable geometry.
    if (this._isDeadZoneObject(obj)) return false;
    // Coins should be collectible only, never solid.
    if (this._isCoinObject(obj)) return false;
    if (!this._isChildOf(obj, this.target)) return true;
    return this._isGroundLikeObject(obj);
};

this._isCoinObject = function (obj) {
    const hasCoinToken = (value) => {
        if (value === undefined || value === null) return false;
        if (Array.isArray(value)) {
            for (let i = 0; i < value.length; i++) {
                if (hasCoinToken(value[i])) return true;
            }
            return false;
        }
        let text = String(value).toLowerCase();
        if (!text) return false;
        return text === "coin" || text.indexOf("coin_") >= 0 || text.indexOf("coin-") >= 0;
    };
    const hasBlockToken = (value) => {
        if (value === undefined || value === null) return false;
        let text = String(value).toLowerCase();
        if (!text) return false;
        return text.indexOf("block") >= 0 || text.indexOf("qblock") >= 0 || text.indexOf("brick") >= 0;
    };

    let current = obj;
    let foundCoinToken = false;
    while (current) {
        // Question/brick blocks that contain "coin" in name must remain solid.
        if (hasBlockToken(current.name || "")) return false;
        if (hasCoinToken(current.name || "")) foundCoinToken = true;
        let ud = current.userData || {};
        if (hasBlockToken(ud.tag) || hasBlockToken(ud.tags) || hasBlockToken(ud.Tags)) return false;
        if (hasBlockToken(current.tag) || hasBlockToken(current.tags)) return false;
        if (hasCoinToken(ud.tag) || hasCoinToken(ud.tags) || hasCoinToken(ud.Tags)) foundCoinToken = true;
        if (hasCoinToken(current.tag) || hasCoinToken(current.tags)) foundCoinToken = true;
        current = current.parent;
    }
    return foundCoinToken;
};

this._isDeadZoneObject = function (obj) {
    const hasDeadZoneToken = (value) => {
        if (value === undefined || value === null) return false;
        if (Array.isArray(value)) {
            for (let i = 0; i < value.length; i++) {
                if (hasDeadZoneToken(value[i])) return true;
            }
            return false;
        }
        let text = String(value).toLowerCase();
        if (!text) return false;
        return text === "deadzone" || text.indexOf("deadzone") >= 0 || text.indexOf("dead_zone") >= 0;
    };

    let current = obj;
    while (current) {
        let name = current.name || "";
        if (hasDeadZoneToken(name)) return true;
        let ud = current.userData || {};
        if (hasDeadZoneToken(ud.tag)) return true;
        if (hasDeadZoneToken(ud.tags)) return true;
        if (hasDeadZoneToken(ud.Tags)) return true; // Some projects store tags with uppercase key.
        if (hasDeadZoneToken(current.tag)) return true;
        if (hasDeadZoneToken(current.tags)) return true;
        current = current.parent;
    }
    return false;
};

this._collectDeadZones = function (force) {
    let now = Date.now();
    if (!force && now - this._lastDeadZoneScan < 250) return;
    this._lastDeadZoneScan = now;
    this._deadZones = [];
    this._deadZoneTopY = null;
    let seen = {};
    let registerDeadZone = (obj) => {
        if (!obj || !obj.uuid || seen[obj.uuid]) return;
        seen[obj.uuid] = true;
        this._deadZones.push(obj);
        this._tmpDeadZoneBox.setFromObject(obj);
        if (isFinite(this._tmpDeadZoneBox.max.y)) {
            if (this._deadZoneTopY === null || this._tmpDeadZoneBox.max.y > this._deadZoneTopY) {
                this._deadZoneTopY = this._tmpDeadZoneBox.max.y;
            }
        }
    };
    let root = this._sceneRoot();
    if (root && root.traverse) {
        root.traverse((obj) => {
            if (this._isDeadZoneObject(obj)) registerDeadZone(obj);
        });
    } else {
        let sceneChildren = this._sceneChildren();
        for (let i = 0; i < sceneChildren.length; i++) {
            let child = sceneChildren[i];
            if (!child) continue;
            if (child.traverse) {
                child.traverse((obj) => {
                    if (this._isDeadZoneObject(obj)) registerDeadZone(obj);
                });
            } else if (this._isDeadZoneObject(child)) {
                registerDeadZone(child);
            }
        }
    }
    if (this._deadZones.length === 0) return;
};

this._scanGroundBaselineY = function () {
    let root = this._sceneRoot();
    if (!root) return null;
    let found = false;
    let minTopY = Infinity;
    root.traverse((obj) => {
        if ((!obj.isMesh && !obj.isSkinnedMesh) || !obj.geometry) return;
        if (!this._isGroundLikeObject(obj)) return;
        this._tmpBox.setFromObject(obj);
        if (!isFinite(this._tmpBox.max.y)) return;
        if (this._tmpBox.max.y < minTopY) minTopY = this._tmpBox.max.y;
        found = true;
    });
    return found ? minTopY : null;
};

this._resolveGroundBaseY = function () {
    if (!this.target) return;
    let sceneChildren = this._sceneChildren();
    this._rayOrigin.copy(this.target.position);
    this._rayOrigin.y += Math.max(2, this._headOffset + 1);
    this._raycaster.set(this._rayOrigin, this._downDir);
    this._raycaster.near = 0;
    this._raycaster.far = this.getAttribute("deathProbeDistance") || 250;
    let hits = this._raycaster.intersectObjects(sceneChildren, true);
    for (let i = 0; i < hits.length; i++) {
        if (this._isValidCollisionObject(hits[i].object)) {
            this._groundBaseY = hits[i].point.y;
            return;
        }
    }
    this._groundBaseY = this._scanGroundBaselineY();
};

this._checkDeadZoneCollision = function () {
    if (!this.target) return false;
    this._collectDeadZones(false);
    if (!this._deadZones || this._deadZones.length === 0) return false;
    this._tmpBox.setFromObject(this.target);
    if (!isFinite(this._tmpBox.min.y) || !isFinite(this._tmpBox.max.y)) return false;

    // Global kill-plane fallback: if player falls to/below deadzone top.
    let deadZoneTouchOffset = this.getAttribute("deadZoneTouchOffset");
    if (deadZoneTouchOffset === undefined || deadZoneTouchOffset === null) deadZoneTouchOffset = 0.35;
    if (this._deadZoneTopY !== null && this._tmpBox.min.y <= this._deadZoneTopY + deadZoneTouchOffset) return true;

    for (let i = 0; i < this._deadZones.length; i++) {
        let zone = this._deadZones[i];
        this._tmpDeadZoneBox.setFromObject(zone);
        if (!isFinite(this._tmpDeadZoneBox.min.y) || !isFinite(this._tmpDeadZoneBox.max.y)) continue;
        if (this._tmpBox.intersectsBox(this._tmpDeadZoneBox)) return true;
        let xzOverlap =
            this._tmpBox.max.x >= this._tmpDeadZoneBox.min.x &&
            this._tmpBox.min.x <= this._tmpDeadZoneBox.max.x &&
            this._tmpBox.max.z >= this._tmpDeadZoneBox.min.z &&
            this._tmpBox.min.z <= this._tmpDeadZoneBox.max.z;
        if (xzOverlap && this._tmpBox.min.y <= this._tmpDeadZoneBox.max.y + 0.05) return true;
    }
    return false;
};

this._isFlagPoleObject = function (obj) {
    const hasFlagPoleToken = (value) => {
        if (value === undefined || value === null) return false;
        if (Array.isArray(value)) {
            for (let i = 0; i < value.length; i++) {
                if (hasFlagPoleToken(value[i])) return true;
            }
            return false;
        }
        let text = String(value).toLowerCase();
        return text === "flagpole" || text.indexOf("flagpole") >= 0 || text.indexOf("flag_pole") >= 0;
    };

    let current = obj;
    while (current) {
        if (hasFlagPoleToken(current.name || "")) return true;
        let ud = current.userData || {};
        if (hasFlagPoleToken(ud.tag) || hasFlagPoleToken(ud.tags) || hasFlagPoleToken(ud.Tags)) return true;
        if (hasFlagPoleToken(current.tag) || hasFlagPoleToken(current.tags)) return true;
        current = current.parent;
    }
    return false;
};

this._collectFlagPoles = function (force) {
    let now = Date.now();
    if (!force && now - this._lastFlagPoleScan < 500) return;
    this._lastFlagPoleScan = now;
    this._flagPoles = [];
    let seen = {};
    let root = this._sceneRoot();
    if (!root || !root.traverse) return;
    root.traverse((obj) => {
        if (!obj || !obj.uuid || seen[obj.uuid]) return;
        if (!this._isFlagPoleObject(obj)) return;
        seen[obj.uuid] = true;
        this._flagPoles.push(obj);
    });
};

this._checkFlagPoleCollision = function () {
    if (this._flagTriggered || !this.target) return false;
    let state = this.erth.store.get("mario.state");
    if (state !== "playing") return false;
    this._collectFlagPoles(false);
    if (!this._flagPoles || this._flagPoles.length === 0) return false;

    this._tmpBox.setFromObject(this.target);
    if (!isFinite(this._tmpBox.min.y) || !isFinite(this._tmpBox.max.y)) return false;
    let triggerRadius = this.getAttribute("flagTriggerRadius") || 1.6;
    for (let i = 0; i < this._flagPoles.length; i++) {
        let flagObj = this._flagPoles[i];
        this._tmpDeadZoneBox.setFromObject(flagObj);
        if (!isFinite(this._tmpDeadZoneBox.min.y) || !isFinite(this._tmpDeadZoneBox.max.y)) continue;
        if (this._tmpBox.intersectsBox(this._tmpDeadZoneBox)) return true;

        let dx = this.target.position.x - flagObj.position.x;
        let dz = this.target.position.z - flagObj.position.z;
        let horizDist = Math.sqrt(dx * dx + dz * dz);
        let yOverlap = this._tmpBox.max.y >= this._tmpDeadZoneBox.min.y && this._tmpBox.min.y <= this._tmpDeadZoneBox.max.y;
        if (horizDist < triggerRadius && yOverlap) return true;
    }
    return false;
};

this._debugHeadLog = function (msg, data) {
    let now = Date.now();
    if (now - this._lastHeadDebugTs < 150) return;
    this._lastHeadDebugTs = now;
};

this._extractTrailingNumber = function (name) {
    if (!name) return null;
    let m = String(name).match(/(\d+)\D*$/);
    if (!m) return null;
    return parseInt(m[1], 10);
};

this._findCoinBehaviorForBlockName = function (blockName, blockPos) {
    let coins = this.erth.behaviors.findAll("mario5.coin");
    if (!coins || coins.length === 0) return null;
    let blockIndex = this._extractTrailingNumber(blockName || "");
    let best = null;
    let bestScore = -999999;
    for (let i = 0; i < coins.length; i++) {
        let c = coins[i];
        if (!c || !c.target || !c.target.position) continue;
        let score = 0;
        let coinName = c.target.name || "";
        let coinIndex = this._extractTrailingNumber(coinName);
        if (blockIndex !== null && coinIndex !== null && blockIndex === coinIndex) score += 1000;
        if (blockPos) {
            let d = this._tmpVec.copy(c.target.position).sub(blockPos).length();
            score += Math.max(0, 20 - d * 10);
        }
        if (c._collected) score -= 100;
        if (score > bestScore) {
            bestScore = score;
            best = c;
        }
    }
    return best;
};

this._consumeObjectPhysics = function (obj) {
    if (!obj) return;
    if (!obj.userData) obj.userData = {};
    obj.userData.mario5Spent = true;
    obj.visible = false;
    obj.scale.set(0, 0, 0);
    if (obj.traverse) {
        obj.traverse((child) => {
            if (!child.userData) child.userData = {};
            child.userData.mario5Spent = true;
            child.visible = false;
            if (child.scale) child.scale.set(0, 0, 0);
        });
    }
};

this._findCoinBlockAncestor = function (obj) {
    let current = obj;
    while (current) {
        let n = (current.name || "").toLowerCase();
        let isCoinBlock = (n.indexOf("qblock") >= 0 || n.indexOf("block") >= 0) && n.indexOf("coin") >= 0;
        if (isCoinBlock) return current;
        current = current.parent || null;
    }
    return null;
};

this._isEnemyLikeObject = function (obj) {
    let current = obj;
    while (current) {
        let n = (current.name || "").toLowerCase();
        if (
            n.indexOf("goomba") >= 0 ||
            n.indexOf("koopa") >= 0 ||
            n.indexOf("spiny") >= 0 ||
            n.indexOf("piranha") >= 0 ||
            n.indexOf("enemy") >= 0
        ) {
            return true;
        }
        current = current.parent || null;
    }
    return false;
};

this._getEnemyRootObject = function (obj) {
    if (!obj) return null;
    let current = obj;
    let lastEnemyLike = obj;
    while (current && current.parent) {
        if (!this._isEnemyLikeObject(current.parent)) break;
        current = current.parent;
        lastEnemyLike = current;
    }
    return lastEnemyLike || obj;
};

this._markEnemyHierarchyDead = function (enemyObj) {
    if (!enemyObj) return;
    let root = this._getEnemyRootObject(enemyObj) || enemyObj;
    if (!root.userData) root.userData = {};
    root.userData.mario5Dead = true;
    root.visible = false;
    if (root.traverse) {
        root.traverse((child) => {
            if (!child.userData) child.userData = {};
            child.userData.mario5Dead = true;
            child.visible = false;
        });
    }
};

this._collectEnemyCandidates = function () {
    let candidates = [];
    let seen = {};
    let addCandidate = (behavior, obj, source) => {
        if (!obj) return;
        let rootObj = this._getEnemyRootObject(obj) || obj;
        if (!rootObj.uuid || seen[rootObj.uuid]) return;
        seen[rootObj.uuid] = true;
        candidates.push({ behavior: behavior || null, object: rootObj, source: source || "unknown" });
    };

    let b1 = this.erth.behaviors.findAll("mario5.enemy") || [];
    for (let i = 0; i < b1.length; i++) addCandidate(b1[i], this._getBehaviorObject(b1[i]), "mario5.enemy");

    let b2 = this.erth.behaviors.findAll("enemy") || [];
    for (let i = 0; i < b2.length; i++) addCandidate(b2[i], this._getBehaviorObject(b2[i]), "enemy");

    if (candidates.length === 0) {
        let root = this._sceneRoot();
        if (root && root.traverse) {
            root.traverse((obj) => {
                if (!obj || !obj.position) return;
                if (!this._isEnemyLikeObject(obj)) return;
                if (this._isChildOf(obj, this.target)) return;
                addCandidate(null, obj, "scene-scan");
            });
        }
    }
    return candidates;
};

this._killEnemyObjectFallback = function (enemyObj) {
    if (!enemyObj) return;
    this._markEnemyHierarchyDead(enemyObj);
    if (enemyObj.scale) enemyObj.scale.y = Math.max(0.01, enemyObj.scale.y * 0.2);
};

this._notifyEnemyKilledOnce = function (enemyObj, source) {
    if (!enemyObj) return;
    let root = this._getEnemyRootObject(enemyObj) || enemyObj;
    if (!root.userData) root.userData = {};
    if (root.userData.mario5KillCounted) return;
    root.userData.mario5KillCounted = true;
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

this._directHeadBumpFallback = function (hitObj, hitPoint) {
    if (!hitObj) return false;
    let coinBlock = this._findCoinBlockAncestor(hitObj);
    if (!coinBlock) return false;
    if (coinBlock.userData && coinBlock.userData.mario5Spent) return true;

    let blockName = coinBlock.name || "QBlock_Coin";
    let blockPos = coinBlock.position ? coinBlock.position.clone() : (hitPoint ? hitPoint.clone() : null);
    this._consumeObjectPhysics(coinBlock);

    let coinBehavior = this._findCoinBehaviorForBlockName(blockName, blockPos);
    if (coinBehavior && blockPos) {
        coinBehavior.onEvent("spawnFromBlock", {
            x: blockPos.x,
            y: blockPos.y + 0.8,
            z: blockPos.z
        });
        this._debugHeadLog("direct block fallback spawned coin", { block: blockName, coin: coinBehavior.target ? coinBehavior.target.name : "(unknown)" });
        return true;
    }
    // Guaranteed visual fallback when scene coin behavior path fails.
    if (!coinBlock.parent) return false;
    let coin = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.55, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xe6dc1a })
    );
    coin.name = blockName + "_EmergencyCoin";
    let px = blockPos ? blockPos.x : (hitPoint ? hitPoint.x : 0);
    let py = blockPos ? blockPos.y : (hitPoint ? hitPoint.y : 0);
    let pz = blockPos ? blockPos.z : (hitPoint ? hitPoint.z : 0);
    coin.position.set(px, py + 0.8, pz);
    coinBlock.parent.add(coin);
    this._emergencyCoins.push({
        mesh: coin,
        life: 8.0,
        rise: 0.25,
        speed: 3.2
    });
    return true;
};

this._updateEmergencyCoins = function (deltaTime) {
    if (this._emergencyCoins.length === 0 || !this.target) return;
    this._tmpBox.setFromObject(this.target);
    for (let i = this._emergencyCoins.length - 1; i >= 0; i--) {
        let ec = this._emergencyCoins[i];
        if (!ec || !ec.mesh) {
            this._emergencyCoins.splice(i, 1);
            continue;
        }
        ec.life -= deltaTime;
        if (ec.rise > 0) {
            let step = Math.min(ec.rise, deltaTime);
            ec.rise -= step;
            ec.mesh.position.y += ec.speed * step;
        }
        ec.mesh.rotation.y += 7.5 * deltaTime;

        let collect = false;
        let dist = this._tmpVec.copy(this.target.position).sub(ec.mesh.position).length();
        if (dist < 1.25) {
            collect = true;
        } else {
            this._tmpEmergencyCoinBox.setFromObject(ec.mesh);
            if (isFinite(this._tmpBox.min.y) && isFinite(this._tmpEmergencyCoinBox.min.y)) {
                collect = this._tmpBox.intersectsBox(this._tmpEmergencyCoinBox);
            }
        }

        if (collect) {
            let gameBehaviors = this.erth.behaviors.findAll("mario5.game");
            if (gameBehaviors.length > 0) {
                for (let g = 0; g < gameBehaviors.length; g++) {
                    gameBehaviors[g].onEvent("coinCollected", { source: "emergency-player" });
                }
            } else {
                let coins = this.erth.store.get("mario.coins") || 0;
                let score = this.erth.store.get("mario.score") || 0;
                this.erth.store.set("mario.coins", coins + 1);
                this.erth.store.set("mario.score", score + 200);
            }
            if (ec.mesh.parent) ec.mesh.parent.remove(ec.mesh);
            if (ec.mesh.geometry) ec.mesh.geometry.dispose();
            if (ec.mesh.material && ec.mesh.material.dispose) ec.mesh.material.dispose();
            this._emergencyCoins.splice(i, 1);
            continue;
        }
        if (ec.life <= 0) {
            if (ec.mesh.parent) ec.mesh.parent.remove(ec.mesh);
            if (ec.mesh.geometry) ec.mesh.geometry.dispose();
            if (ec.mesh.material && ec.mesh.material.dispose) ec.mesh.material.dispose();
            this._emergencyCoins.splice(i, 1);
        }
    }
};

this.init = function (_game) {
    game = _game;
};

this.onStart = function () {
    if (!this.target && this.gameObject && this.gameObject._internal && this.gameObject._internal.three) {
        this.target = this.gameObject._internal.three;
    }
    if (!this.target) return;
    this._refreshBodyOffsets();
    this._resolveGroundBaseY();
    this._collectDeadZones(true);
    this._collectFlagPoles(true);
    this._flagTriggered = false;
    this._startPos.copy(this.target.position);
    this._baseScale.copy(this.target.scale);
    this._lastRestartSeq = this.erth.store.get("mario.restartSeq") || 0;
    this.erth.store.set("mario.playerUuid", this.target.uuid);
    this._locomotionAnimState = null;

    // Keyboard polled via InputManager (see config.inputs). Variable-jump edge detection done in update().
    this._prevJumpHeld = false;
    this._keys = {};
    this._onKeyDown = (event) => {
        if (!event || !event.key) return;
        this._keys[event.key.toLowerCase()] = true;
    };
    this._onKeyUp = (event) => {
        if (!event || !event.key) return;
        this._keys[event.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
};

this.update = function (deltaTime) {
    if (!this.target && this.gameObject && this.gameObject._internal && this.gameObject._internal.three) {
        this.target = this.gameObject._internal.three;
    }
    if (!this.target) return;
    let restartSeq = this.erth.store.get("mario.restartSeq") || 0;
    if (restartSeq !== this._lastRestartSeq) {
        this._lastRestartSeq = restartSeq;
        this.onEvent("respawn", {});
    }
    let state = this.erth.store.get("mario.state") || "idle";
    if (state !== "playing") {
        // Prevent pre-start physics drift/fall before a run is active.
        this._velocityX = 0;
        this._velocityY = 0;
        this._jumpHeld = false;
        return;
    }
    if (state === "gameOver" || state === "levelComplete") {
        this._velocityX = 0;
        this._velocityY = 0;
        this._jumpHeld = false;
        return;
    }
    this._refreshBodyOffsets();
    if (this._groundBaseY === null) this._resolveGroundBaseY();
    if (this._isDead) return;

    let walkSpeed = this.getAttribute("walkSpeed") || 5;
    let runSpeed = this.getAttribute("runSpeed") || 9;
    let jumpForce = this.getAttribute("jumpForce") || 14;
    let gravity = this.getAttribute("gravity") || 35;
    let groundCheckDist = this.getAttribute("groundCheckDistance") || 0.6;
    let deathYAttr = this.getAttribute("deathY");
    let deathYOffset = this.getAttribute("deathGroundOffset");
    if (deathYOffset === undefined || deathYOffset === null) deathYOffset = 3;
    let deathYDefault = this._groundBaseY !== null ? this._groundBaseY - deathYOffset : this._startPos.y - 8;
    let deathY = deathYAttr === undefined || deathYAttr === null ? deathYDefault : deathYAttr;
    let maxFall = this.getAttribute("maxFallSpeed") || -20;

    // ---- Input ----
    // Poll InputManager directly
    const im = game?.inputManager;
    if (!im && !this._warnedNoInput) {
        this._warnedNoInput = true;
    }
    const keyLeft = !!(this._keys["arrowleft"] || this._keys["a"]);
    const keyRight = !!(this._keys["arrowright"] || this._keys["d"]);
    const keyJump = !!(this._keys["arrowup"] || this._keys["w"] || this._keys[" "] || this._keys["space"]);
    const keyRun = !!(this._keys["shift"] || this._keys["shiftleft"] || this._keys["shiftright"]);
    const keyDown = !!(this._keys["arrowdown"] || this._keys["s"]);

    let moveLeft = im ? !!im.getAction("marioLeft") : false;
    let moveRight = im ? !!im.getAction("marioRight") : false;
    let jumpKey = im ? !!im.getAction("marioJump") : false;
    let runKey = im ? !!im.getAction("marioRun") : false;
    let downKey = im ? !!im.getAction("marioDown") : false;

    // InputManager fallbacks for projects without custom mario action bindings.
    if (im) {
        const lateral = im.getMotion("lateral") || 0;
        if (!moveLeft && lateral < -0.1) moveLeft = true;
        if (!moveRight && lateral > 0.1) moveRight = true;
        if (!jumpKey) jumpKey = !!im.getAction("jump") || !!im.getAction("primary");
    }

    moveLeft = moveLeft || keyLeft;
    moveRight = moveRight || keyRight;
    jumpKey = jumpKey || keyJump;
    runKey = runKey || keyRun;
    downKey = downKey || keyDown;

    // If both are pressed, neutralize horizontal movement.
    if (moveLeft && moveRight) {
        moveLeft = false;
        moveRight = false;
    }
    let locomotionInput = { moveLeft: moveLeft, moveRight: moveRight, runKey: runKey };
    this.erth.store.set("mario.inputDown", downKey);
    // Variable-jump cut: when jump is released, clear _jumpHeld
    if (this._prevJumpHeld && !jumpKey) {
        this._jumpHeld = false;
    }
    this._prevJumpHeld = jumpKey;

    let speed = runKey ? runSpeed : walkSpeed;
    let accel = this._isGrounded ? 25 : 12;
    let friction = this._isGrounded ? this._groundFriction : this._airFriction;

    // ---- Horizontal movement ----
    if (moveRight) {
        this._velocityX += accel * deltaTime;
        this._facing = 1;
    } else if (moveLeft) {
        this._velocityX -= accel * deltaTime;
        this._facing = -1;
    } else {
        this._velocityX *= friction;
        if (Math.abs(this._velocityX) < 0.1) this._velocityX = 0;
    }
    // Clamp speed
    this._velocityX = Math.max(-speed, Math.min(speed, this._velocityX));
    locomotionInput.velocityX = this._velocityX;

    // ---- Ground detection via raycast ----
    this._rayOrigin.copy(this.target.position);
    this._rayOrigin.y += Math.max(0.1, this._headOffset * 0.2);
    this._raycaster.set(this._rayOrigin, this._downDir);
    // Extend probe based on current fall step to avoid tunneling through thin surfaces.
    let fallStep = Math.max(0, -this._velocityY * deltaTime);
    this._raycaster.far = Math.max(groundCheckDist, this._footOffset + groundCheckDist + fallStep + 0.2);
    this._raycaster.near = 0;

    let sceneChildren = this._sceneChildren();
    let hits = this._raycaster.intersectObjects(sceneChildren, true);

    let groundHit = null;
    for (let i = 0; i < hits.length; i++) {
        if (this._isValidCollisionObject(hits[i].object)) {
            groundHit = hits[i];
            break;
        }
    }

    let wasGrounded = this._isGrounded;
    if (groundHit && this._velocityY <= 0) {
        this._isGrounded = true;
        this._groundBaseY = groundHit.point.y;
        this._velocityY = 0;
        this.target.position.y = groundHit.point.y + this._footOffset + 0.01;
        this._jumpTime = 0;
    } else {
        this._isGrounded = false;
    }

    // ---- Head bump detection (hitting blocks from below) ----
    if (this._velocityY > 0) {
        this._rayOrigin.copy(this.target.position);
        let headOffset = this._isBig ? this._headOffset + 0.3 : this._headOffset;
        this._rayOrigin.y += Math.max(0.1, headOffset - 0.15);
        this._raycaster.set(this._rayOrigin, _upDir);
        // Dynamic upward probe length prevents tunneling through block bottoms.
        let upStep = Math.max(0, this._velocityY * deltaTime) + 0.45;
        this._raycaster.far = Math.max(0.65, upStep);
        this._raycaster.near = 0;
        let headHits = this._raycaster.intersectObjects(sceneChildren, true);
        for (let h = 0; h < headHits.length; h++) {
            if (this._isValidCollisionObject(headHits[h].object)) {
                this._velocityY = 0;
                let safeY = headHits[h].point.y - headOffset - 0.03;
                if (isFinite(safeY) && this.target.position.y > safeY) {
                    this.target.position.y = safeY;
                }
                this._debugHeadLog("head bump hit", {
                    object: headHits[h].object ? (headHits[h].object.name || "(unnamed)") : "(none)",
                    hitY: headHits[h].point ? headHits[h].point.y : null
                });
                // Notify blocks (each block self-filters by ownership check).
                let blocks = this.erth.behaviors.findAll("mario5.block");
                let hitObj = headHits[h].object || null;
                let hitUuid = hitObj ? hitObj.uuid : null;
                let handled = false;
                for (let b = 0; b < blocks.length; b++) {
                    if (!blocks[b]) continue;
                    let didHandle = blocks[b].onEvent("headBump", {
                        isBig: this._isBig,
                        sourceObject: hitObj,
                        sourceObjectUuid: hitUuid,
                        hitPoint: headHits[h].point ? headHits[h].point.clone() : null
                    });
                    if (didHandle === true) {
                        handled = true;
                        break;
                    }
                }

                if (!handled) {
                    let bestDist = 999999;
                    let chosenBlock = null;
                    for (let b = 0; b < blocks.length; b++) {
                        if (!blocks[b] || !blocks[b].target || !blocks[b].target.position) continue;
                        let blockDist = this._tmpVec.copy(headHits[h].point).sub(blocks[b].target.position).length();
                        if (blockDist < bestDist) {
                            bestDist = blockDist;
                            chosenBlock = blocks[b];
                        }
                    }
                    if (chosenBlock) {
                        chosenBlock.onEvent("headBump", {
                            isBig: this._isBig,
                            sourceObject: null,
                            sourceObjectUuid: null,
                            hitPoint: headHits[h].point ? headHits[h].point.clone() : null
                        });
                        handled = true;
                    }
                }
                if (!handled) {
                    this._directHeadBumpFallback(hitObj, headHits[h].point || null);
                }
                break;
            }
        }
    }

    // ---- Jumping (variable height) ----
    if (jumpKey && this._isGrounded && this._jumpTime === 0) {
        this._velocityY = jumpForce;
        this._isGrounded = false;
        this._jumpHeld = true;
        this._jumpTime = deltaTime;
    } else if (this._jumpHeld && jumpKey && this._jumpTime > 0 && this._jumpTime < this._maxJumpTime) {
        // Hold to jump higher
        this._velocityY = jumpForce;
        this._jumpTime += deltaTime;
    } else if (!jumpKey) {
        this._jumpHeld = false;
    }

    // ---- Gravity ----
    if (!this._isGrounded) {
        this._velocityY -= gravity * deltaTime;
        if (this._velocityY < maxFall) this._velocityY = maxFall;
    }

    // ---- Apply movement ----
    this.target.position.x += this._velocityX * deltaTime;
    this.target.position.y += this._velocityY * deltaTime;

    // Post-move ceiling correction: if we still clip into a ceiling, snap back below it.
    if (this._velocityY >= 0) {
        this._rayOrigin.copy(this.target.position);
        let headOffset = this._isBig ? this._headOffset + 0.3 : this._headOffset;
        this._rayOrigin.y += Math.max(0.1, headOffset - 0.1);
        this._raycaster.set(this._rayOrigin, _upDir);
        this._raycaster.far = 0.35;
        this._raycaster.near = 0;
        let postHeadHits = this._raycaster.intersectObjects(sceneChildren, true);
        for (let ph = 0; ph < postHeadHits.length; ph++) {
            if (!this._isValidCollisionObject(postHeadHits[ph].object)) continue;
            let safeY = postHeadHits[ph].point.y - headOffset - 0.04;
            if (isFinite(safeY) && this.target.position.y > safeY) {
                this.target.position.y = safeY;
                this._velocityY = 0;
                this._debugHeadLog("ceiling penetration corrected", {
                    object: postHeadHits[ph].object ? (postHeadHits[ph].object.name || "(unnamed)") : "(none)",
                    safeY: safeY
                });
            }
            break;
        }
    }

    // Dedicated dead zone support (name/tag deadzone).
    if (this._checkDeadZoneCollision()) {
        this._die("deadzone");
        return;
    }

    // Face travel direction so walk/run clips match motion
    let rotateToMovement = this.getAttribute("rotateToMovement");
    if (rotateToMovement === undefined || rotateToMovement === null) rotateToMovement = true;
    if (rotateToMovement) {
        let faceSign = this._facing;
        if (!locomotionInput.moveLeft && !locomotionInput.moveRight && Math.abs(this._velocityX) > 0.12) {
            faceSign = this._velocityX > 0 ? 1 : -1;
        }
        let baseDeg = this.getAttribute("facingBaseDegrees");
        if (baseDeg === undefined || baseDeg === null) baseDeg = 90;
        let baseYaw = Number(baseDeg) * (Math.PI / 180);
        let yawExtra = this.getAttribute("facingYawOffset");
        if (yawExtra === undefined || yawExtra === null) yawExtra = 0;
        let yawDeg = this.getAttribute("facingYawDegrees");
        if (yawDeg !== undefined && yawDeg !== null) yawExtra += Number(yawDeg) * (Math.PI / 180);
        this.target.rotation.y = (faceSign > 0 ? baseYaw : baseYaw + Math.PI) + Number(yawExtra);
    }

    // ---- Wall collision (simple side raycasts) ----
    this._checkWallCollision(deltaTime);

    // ---- Enemy stomp detection ----
    this._checkEnemyCollisions();

    // ---- Power-up collection ----
    this._checkPowerUpCollisions();
    this._updateEmergencyCoins(deltaTime);

    // GLTF locomotion ( Character: idle, walk, run, jump, fall)
    this._updateLocomotionAnimations(locomotionInput);

    // ---- Flagpole finish ----
    if (this._checkFlagPoleCollision()) {
        this._flagTriggered = true;
        let gameBehaviors = this.erth.behaviors.findAll("mario5.game");
        if (gameBehaviors.length > 0) {
            for (let g = 0; g < gameBehaviors.length; g++) {
                gameBehaviors[g].onEvent("flagReached", {});
            }
        } else {
            // Fallback if manager behavior is missing.
            this.erth.store.set("mario.state", "levelComplete");
            this.erth.store.set("mario.gameOverReason", "finish");
        }
        return;
    }

    // ---- Invincibility flicker ----
    if (this._invincibleTimer > 0) {
        this._invincibleTimer -= deltaTime;
        this._flickerTimer += deltaTime;
        this.target.visible = Math.floor(this._flickerTimer * 10) % 2 === 0;
        if (this._invincibleTimer <= 0) {
            this._isInvincible = false;
            this.target.visible = true;
        }
    }

    // ---- Star power timer ----
    if (this._starTimer > 0) {
        this._starTimer -= deltaTime;
        if (this._starTimer <= 0) {
            this.erth.store.set("mario.invincible", false);
        }
    }

    // ---- Fall death ----
    if (this.target.position.y < deathY) this._die("fall");
};

this._checkWallCollision = function (deltaTime) {
    let halfWidth = 0.4;
    // Right wall
    if (this._velocityX > 0) {
        this._rayOrigin.copy(this.target.position);
        this._rayOrigin.y += this._sideRayHeight;
        this._raycaster.set(this._rayOrigin, new THREE.Vector3(1, 0, 0));
        this._raycaster.far = halfWidth + 0.1;
        this._raycaster.near = 0;
        let sceneChildren = this._sceneChildren();
        let hits = this._raycaster.intersectObjects(sceneChildren, true);
        for (let i = 0; i < hits.length; i++) {
            if (this._isValidCollisionObject(hits[i].object)) {
                this._velocityX = 0;
                this.target.position.x = hits[i].point.x - halfWidth;
                break;
            }
        }
    }
    // Left wall
    if (this._velocityX < 0) {
        this._rayOrigin.copy(this.target.position);
        this._rayOrigin.y += this._sideRayHeight;
        this._raycaster.set(this._rayOrigin, new THREE.Vector3(-1, 0, 0));
        this._raycaster.far = halfWidth + 0.1;
        this._raycaster.near = 0;
        let sceneChildren = this._sceneChildren();
        let hits = this._raycaster.intersectObjects(sceneChildren, true);
        for (let i = 0; i < hits.length; i++) {
            if (this._isValidCollisionObject(hits[i].object)) {
                this._velocityX = 0;
                this.target.position.x = hits[i].point.x + halfWidth;
                break;
            }
        }
    }
};

this._checkEnemyCollisions = function () {
    let candidates = this._collectEnemyCandidates();
    let stompBounce = this.getAttribute("stompBounce") || 10;
    let isStarPowered = this.erth.store.get("mario.invincible");
    let stompWindow = this.getAttribute("stompWindow") || 0.25;
    let stompMaxAbove = this.getAttribute("stompMaxAbove") || 0.55;
    let stompHorizontalRadius = this.getAttribute("stompHorizontalRadius") || 0.95;
    let contactRadius = this.getAttribute("enemyContactRadius") || 0.9;
    let verticalContact = this.getAttribute("enemyVerticalContact") || 1.0;
    // How far the player's lowest bbox point may dip below the enemy's top and still count as a stomp (fast falls tunnel otherwise).
    let stompMaxPenetration = this.getAttribute("stompMaxPenetration");
    if (stompMaxPenetration === undefined || stompMaxPenetration === null) stompMaxPenetration = 1.15;
    // Stomp if vertical speed is below this (landing frame / tiny upward motion), not only strict "descending".
    let stompApproachMaxVy = this.getAttribute("stompApproachMaxVy");
    if (stompApproachMaxVy === undefined || stompApproachMaxVy === null) stompApproachMaxVy = 0.18;
    // Positive Y bias for stomp math only — simulates a slightly taller hurtbox without scaling the visible model.
    let stompFeetBias = this.getAttribute("stompFeetBias");
    if (stompFeetBias === undefined || stompFeetBias === null) stompFeetBias = 0.12;
    this._tmpBox.setFromObject(this.target);
    if (!isFinite(this._tmpBox.min.y) || !isFinite(this._tmpBox.max.y)) return;

    let now = Date.now();
    if (now < this._enemyStompGraceUntil) return;
    if (now - this._lastEnemyDebugTs > 1200) {
        this._lastEnemyDebugTs = now;
        //console.error("[mario5.player] enemy collision scan", { enemies: candidates.length });
    }

    for (let i = 0; i < candidates.length; i++) {
        let enemyBehavior = candidates[i].behavior;
        let enemyObj = candidates[i].object;
        if (!enemyObj || (enemyObj.userData && enemyObj.userData.mario5Dead)) continue;
        if (enemyBehavior && enemyBehavior._isDead) continue;
        let enemyHitObj = (enemyBehavior && enemyBehavior.target) ? enemyBehavior.target : enemyObj;
        this._tmpEnemyBox.setFromObject(enemyHitObj);
        let overlaps = false;
        if (isFinite(this._tmpEnemyBox.min.y) && isFinite(this._tmpEnemyBox.max.y)) {
            overlaps = this._tmpBox.intersectsBox(this._tmpEnemyBox);
        }

        let enemyTop = this._tmpEnemyBox.max.y;
        let playerBottom = this._tmpBox.min.y + stompFeetBias;
        let playerCenterX = (this._tmpBox.min.x + this._tmpBox.max.x) * 0.5;
        let playerCenterY = (this._tmpBox.min.y + this._tmpBox.max.y) * 0.5;
        let enemyCenterX = (this._tmpEnemyBox.min.x + this._tmpEnemyBox.max.x) * 0.5;
        let enemyCenterY = (this._tmpEnemyBox.min.y + this._tmpEnemyBox.max.y) * 0.5;
        let horizDist = Math.abs(playerCenterX - enemyCenterX);
        let vertAbs = Math.abs(playerCenterY - enemyCenterY);
        let xOverlap = Math.min(this._tmpBox.max.x, this._tmpEnemyBox.max.x) - Math.max(this._tmpBox.min.x, this._tmpEnemyBox.min.x);
        let fromAbove = playerBottom - enemyTop;
        let stompWindowEffective = Math.max(stompWindow, 0.5);
        let hasStompXAlignment = xOverlap > -0.08 || horizDist < stompHorizontalRadius;
        let approachingForStomp = this._velocityY < stompApproachMaxVy;
        // Only allow deep penetration (fast stomp / tunneling) when clearly moving down; beside-enemy cases stay strict.
        let fallingOntoEnemy = this._velocityY < -0.06;
        let minFromAbove = fallingOntoEnemy ? -stompMaxPenetration : -stompWindowEffective;
        let inStompVerticalBand = fromAbove <= stompMaxAbove + 0.2 && fromAbove >= minFromAbove;
        let centerAboveEnemy = playerCenterY >= enemyCenterY - 0.28;
        let isStomp =
            approachingForStomp && hasStompXAlignment && inStompVerticalBand && centerAboveEnemy;
        let sideContact = horizDist < contactRadius && vertAbs < verticalContact;
        if (sideContact && isStomp) sideContact = false;
        let contact = overlaps || sideContact || isStomp;
        if (!contact) continue;

        if (isStarPowered) {
            // Star power kills on contact
            if (enemyBehavior && enemyBehavior.onEvent) {
                enemyBehavior.onEvent("killed", { source: "star" });
            } else {
                this._killEnemyObjectFallback(enemyObj);
                this._notifyEnemyKilledOnce(enemyObj, "star");
            }
            //console.error("[mario5.player] enemy collision: star kill", { enemy: enemyObj.name || "(unnamed)" });
        } else if (isStomp) {
            // Stomping: mario above enemy, moving downward
            this._markEnemyHierarchyDead(enemyObj);
            if (enemyBehavior && enemyBehavior.onEvent) {
                enemyBehavior.onEvent("stomped", {});
            } else {
                this._killEnemyObjectFallback(enemyObj);
                this._notifyEnemyKilledOnce(enemyObj, "stomp");
            }
            this._velocityY = stompBounce;
            this._enemyStompGraceUntil = now + 220;
            // console.error("[mario5.player] enemy collision: stomp", {
            //     enemy: enemyObj.name || "(unnamed)",
            //     playerBottom: playerBottom,
            //     enemyTop: enemyTop
            // });
            return;
        } else {
            // console.error("[mario5.player] enemy collision: player dies", {
            //     enemy: enemyObj.name || "(unnamed)",
            //     playerBottom: playerBottom,
            //     enemyTop: enemyTop,
            //     velocityY: this._velocityY
            // });
            this._die("enemy");
            return;
        }
    }
};

this._checkPowerUpCollisions = function () {
    let powerUps = this.erth.behaviors.findAll("mario5.powerUp");
    for (let i = 0; i < powerUps.length; i++) {
        let pu = powerUps[i];
        if (pu._collected) continue;
        let dist = this._tmpVec.copy(this.target.position).sub(pu.target.position).length();
        if (dist < 1.2) {
            pu.onEvent("collect", {});
        }
    }
};


this._takeDamage = function () {
    let gameBehaviors = this.erth.behaviors.findAll("mario5.game");
    for (let g = 0; g < gameBehaviors.length; g++) {
        gameBehaviors[g].onEvent("playerDamaged", {});
    }
    this._isInvincible = true;
    this._invincibleTimer = this.getAttribute("invincibleTime") || 2;
    this._flickerTimer = 0;
};

this._die = function (reason) {
    if (this._isDead) return;
    // Force HUD/game-over UI to react immediately on death frame.
    this.erth.store.set("mario.state", "gameOver");
    this.erth.store.set("mario.gameOverReason", "dead");
    this._isDead = true;
    this._velocityX = 0;
    this._velocityY = 0;
    this._isBig = false;

    let gameBehaviors = this.erth.behaviors.findAll("mario5.game");
    for (let i = 0; i < gameBehaviors.length; i++) {
        gameBehaviors[i].onEvent("playerDied", {});
    }
};

this.onEvent = function (msg, data) {
    if (msg === "respawn") {
        this._isDead = false;
        this._velocityX = 0;
        this._velocityY = 0;
        this._enemyStompGraceUntil = 0;
        this._isGrounded = false;
        this._isBig = false;
        this._isInvincible = false;
        this.target.visible = true;
        this.target.position.copy(this._startPos);
        this.target.scale.copy(this._baseScale);
        this._refreshBodyOffsets();
        this._resolveGroundBaseY();
        this._collectDeadZones(true);
        this._collectFlagPoles(true);
        this._flagTriggered = false;
        this._locomotionAnimState = null;
    } else if (msg === "grow") {
        this._isBig = true;
        this.target.scale.set(this._baseScale.x, this._baseScale.y * 1.5, this._baseScale.z);
        this.target.position.y += Math.max(0.12, this._baseScale.y * 0.5);
    } else if (msg === "shrink") {
        this._isBig = false;
        this.target.scale.copy(this._baseScale);
        this._isInvincible = true;
        this._invincibleTimer = this.getAttribute("invincibleTime") || 2;
        this._flickerTimer = 0;
    } else if (msg === "fireMode") {
        this._isBig = true;
        this.target.scale.set(this._baseScale.x, this._baseScale.y * 1.5, this._baseScale.z);
    } else if (msg === "starPower") {
        this._starTimer = 10;
        this.erth.store.set("mario.invincible", true);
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

this.onStop = function () {
    if (this._onKeyDown) window.removeEventListener("keydown", this._onKeyDown);
    if (this._onKeyUp) window.removeEventListener("keyup", this._onKeyUp);
    this._onKeyDown = null;
    this._onKeyUp = null;
};
