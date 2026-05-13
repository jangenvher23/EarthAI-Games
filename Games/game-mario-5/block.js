// Mario5 - Block
// Attach to block objects (cubes). Reacts to head-bump from below.

let game;
this._hitCount = 0;
this._isSpent = false;
this._bounceTimer = 0;
this._originalY = 0;
this._originalColor = null;
this._startPos = new THREE.Vector3();
this._tmpVec = new THREE.Vector3();
this._tmpPlayerBox = new THREE.Box3();
this._tmpCoinBox = new THREE.Box3();
this._spawnedPickups = [];
this._lastRestartSeq = 0;

this.init = function (_game) {
    game = _game;
};

this.onStart = function () {
    this._originalY = this.target.position.y;
    this._startPos.copy(this.target.position);

    let type = this.getAttribute("blockType") || "question";
    if (type === "hidden") this.target.visible = false;

    if (this.target.material && this.target.material.color) {
        this._originalColor = this.target.material.color.getHex();
    }
    this._lastRestartSeq = this.erth.store.get("mario.restartSeq") || 0;
};

this.update = function (deltaTime) {
    let restartSeq = this.erth.store.get("mario.restartSeq") || 0;
    if (restartSeq !== this._lastRestartSeq) {
        this._lastRestartSeq = restartSeq;
        this.onEvent("reset", {});
    }
    if (this._bounceTimer > 0) {
        this._bounceTimer -= deltaTime * 8;
        let bounceOffset = Math.sin(this._bounceTimer * Math.PI) * 0.3;
        this.target.position.y = this._originalY + Math.max(0, bounceOffset);
        if (this._bounceTimer <= 0) this.target.position.y = this._originalY;
    }
    this._updateSpawnedPickups(deltaTime);
};

this.onEvent = function (msg, data) {
    if (msg === "headBump") {
        if (data && (data.sourceObject || data.sourceObjectUuid)) {
            let owns = this._ownsObject(data.sourceObject, data.sourceObjectUuid);
            if (!owns) return false;
        }
        this._onHit(data);
        return true;
    }
    if (msg === "reset") {
        this._hitCount = 0;
        this._isSpent = false;
        this._bounceTimer = 0;
        this.target.position.copy(this._startPos);
        this.target.visible = this.getAttribute("blockType") !== "hidden";
        this.target.scale.set(1, 1, 1);
        this._markSpentRecursive(false);
        if (this._originalColor !== null && this.target.material && this.target.material.color) {
            this.target.material.color.setHex(this._originalColor);
        }
        this._clearSpawnedPickups();
    }
    return false;
};

this._ownsObject = function (obj, uuid) {
    if (!this.target) return false;
    if (obj && obj === this.target) return true;
    if (uuid && this.target.uuid === uuid) return true;
    let cursor = obj || null;
    while (cursor) {
        if (cursor === this.target) return true;
        cursor = cursor.parent || null;
    }
    return false;
};

this._onHit = function (data) {
    if (this._isSpent) return;

    let type = this.getAttribute("blockType") || "question";
    let contents = this.getAttribute("contents") || "coin";
    let maxHits = this.getAttribute("maxHits") || 1;

    if (type === "hidden") this.target.visible = true;

    if (type === "brick") {
        // Bricks do not disappear on head bump in this ruleset.
        this._bounceTimer = 1;
        return;
    }

    this._hitCount++;
    this._bounceTimer = 1;
    let releasedCoin = this._releaseContents(contents);

    if (this._hitCount >= maxHits) {
        this._isSpent = true;
        if (contents === "coin" || releasedCoin) {
            this._consumeBlock();
        } else if (this.target.material && this.target.material.color) {
            this.target.material.color.setHex(0x654321);
            this._markSpentRecursive(true);
        }
    }
};

this._consumeBlock = function () {
    this.target.visible = false;
    this.target.scale.set(0, 0, 0);
    this._markSpentRecursive(true);
};

this._markSpentRecursive = function (spent) {
    if (!this.target) return;
    let mark = (obj) => {
        if (!obj.userData) obj.userData = {};
        obj.userData.mario5Spent = !!spent;
    };
    mark(this.target);
    if (this.target.traverse) this.target.traverse((obj) => mark(obj));
};

this._releaseContents = function (contents) {
    if (contents === "coin") return this._activateCoinFromScene();

    let marioState = this.erth.store.get("mario.marioState") || "small";
    let actualType = contents;
    if (contents === "mushroom" && marioState !== "small") actualType = "fireFlower";

    let powerUps = this.erth.behaviors.findAll("mario5.powerUp");
    for (let i = 0; i < powerUps.length; i++) {
        let pu = powerUps[i];
        if (pu._collected || pu._active) continue;
        let dist = this._tmpVec.copy(this.target.position).sub(pu.target.position).length();
        if (dist < 2) {
            pu.onEvent("activate", { type: actualType });
            break;
        }
    }
    return false;
};

this._activateCoinFromScene = function () {
    let coins = this.erth.behaviors.findAll("mario5.coin");
    let blockName = this.target && this.target.name ? this.target.name : "";
    let blockIndex = this._extractTrailingNumber(blockName);
    let exactCoinName = blockIndex !== null ? ("Coin_" + blockIndex) : null;

    // 1) Strict behavior match: QBlock_CoinN -> Coin_N
    if (coins && coins.length > 0 && exactCoinName) {
        for (let i = 0; i < coins.length; i++) {
            let coin = coins[i];
            if (!coin || !coin.target) continue;
            if ((coin.target.name || "") === exactCoinName) {
                coin.onEvent("spawnFromBlock", {
                    x: this.target.position.x,
                    y: this.target.position.y + 0.8,
                    z: this.target.position.z
                });
                return true;
            }
        }
    }

    // 2) Scene-object fallback by exact name, even without coin behavior.
    let sceneRoot = null;
    if (game && game.scene && game.scene._internal && game.scene._internal.three) sceneRoot = game.scene._internal.three;
    if (!sceneRoot && game && game.scene && game.scene.isObject3D) sceneRoot = game.scene;
    if (sceneRoot && exactCoinName && sceneRoot.getObjectByName) {
        let sceneCoin = sceneRoot.getObjectByName(exactCoinName);
        if (sceneCoin && sceneCoin.position) {
            sceneCoin.visible = true;
            sceneCoin.position.set(this.target.position.x, this.target.position.y + 0.8, this.target.position.z);
            if (!sceneCoin.userData) sceneCoin.userData = {};
            sceneCoin.userData.mario5SpawnedFromBlock = true;
            return true;
        }
    }

    // 3) Score-only fallback when there are no coin behaviors.
    if (!coins || coins.length === 0) {
        this._spawnPickupMesh(this.target.position.x, this.target.position.y + 0.8, this.target.position.z);
        return true;
    }
    let bestCoin = null;
    let bestScore = -999999;

    for (let i = 0; i < coins.length; i++) {
        let coin = coins[i];
        if (!coin || !coin.target || !coin.target.position) continue;

        let score = 0;
        let coinName = coin.target.name || "";
        let coinIndex = this._extractTrailingNumber(coinName);
        if (blockIndex !== null && coinIndex !== null && blockIndex === coinIndex) score += 1000;

        let dist = this._tmpVec.copy(coin.target.position).sub(this.target.position).length();
        score += Math.max(0, 20 - dist * 10);
        if (coin._collected) score -= 100;

        if (score > bestScore) {
            bestScore = score;
            bestCoin = coin;
        }
    }

    if (!bestCoin) {
        return this._spawnPickupMesh(this.target.position.x, this.target.position.y + 0.8, this.target.position.z);
    }
    bestCoin.onEvent("spawnFromBlock", {
        x: this.target.position.x,
        y: this.target.position.y + 0.8,
        z: this.target.position.z
    });
    return true;
};

this._spawnPickupMesh = function (x, y, z) {
    if (!this.target || !this.target.parent) return false;
    let mesh = null;

    // Try to clone look from an existing scene coin for visual parity.
    let sceneRoot = null;
    if (game && game.scene && game.scene._internal && game.scene._internal.three) sceneRoot = game.scene._internal.three;
    if (!sceneRoot && game && game.scene && game.scene.isObject3D) sceneRoot = game.scene;
    if (sceneRoot && sceneRoot.getObjectByName) {
        let template = sceneRoot.getObjectByName("Coin_1");
        if (template && template.geometry && template.material) {
            mesh = new THREE.Mesh(template.geometry.clone(), template.material.clone());
        }
    }
    // Square fallback matching the visible scene style.
    if (!mesh) {
        mesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.55, 0.08),
            new THREE.MeshBasicMaterial({ color: 0xe6dc1a })
        );
    }

    mesh.name = (this.target.name || "QBlock_Coin") + "_Pickup";
    mesh.position.set(x, y, z);
    this.target.parent.add(mesh);
    this._spawnedPickups.push({
        mesh: mesh,
        life: 8.0,
        rise: 0.25,
        speed: 3.2
    });
    return true;
};

this._updateSpawnedPickups = function (deltaTime) {
    if (this._spawnedPickups.length === 0) return;
    let players = this.erth.behaviors.findAll("mario5.player");
    let playerObj = players && players.length > 0 ? players[0].target : null;
    for (let i = this._spawnedPickups.length - 1; i >= 0; i--) {
        let sp = this._spawnedPickups[i];
        if (!sp || !sp.mesh) {
            this._spawnedPickups.splice(i, 1);
            continue;
        }
        sp.life -= deltaTime;
        if (sp.rise > 0) {
            let step = Math.min(sp.rise, deltaTime);
            sp.rise -= step;
            sp.mesh.position.y += sp.speed * step;
        }
        sp.mesh.rotation.y += 7.5 * deltaTime;

        let collected = false;
        if (playerObj && playerObj.position) {
            let d = this._tmpVec.copy(playerObj.position).sub(sp.mesh.position).length();
            if (d < 1.25) {
                collected = true;
            } else {
                this._tmpPlayerBox.setFromObject(playerObj);
                this._tmpCoinBox.setFromObject(sp.mesh);
                if (isFinite(this._tmpPlayerBox.min.y) && isFinite(this._tmpCoinBox.min.y)) {
                    collected = this._tmpPlayerBox.intersectsBox(this._tmpCoinBox);
                }
            }
        }

        if (collected) {
            let gameBehaviors = this.erth.behaviors.findAll("mario5.game");
            if (gameBehaviors.length > 0) {
                for (let g = 0; g < gameBehaviors.length; g++) {
                    gameBehaviors[g].onEvent("coinCollected", { source: "block-mesh" });
                }
            } else {
                let coins = this.erth.store.get("mario.coins") || 0;
                let score = this.erth.store.get("mario.score") || 0;
                this.erth.store.set("mario.coins", coins + 1);
                this.erth.store.set("mario.score", score + 200);
            }
            this._removePickupAt(i);
            continue;
        }

        if (sp.life <= 0) {
            this._removePickupAt(i);
        }
    }
};

this._removePickupAt = function (idx) {
    let sp = this._spawnedPickups[idx];
    if (!sp) return;
    if (sp.mesh) {
        if (sp.mesh.parent) sp.mesh.parent.remove(sp.mesh);
        if (sp.mesh.geometry) sp.mesh.geometry.dispose();
        if (sp.mesh.material) {
            if (Array.isArray(sp.mesh.material)) {
                for (let i = 0; i < sp.mesh.material.length; i++) {
                    if (sp.mesh.material[i] && sp.mesh.material[i].dispose) sp.mesh.material[i].dispose();
                }
            } else if (sp.mesh.material.dispose) {
                sp.mesh.material.dispose();
            }
        }
    }
    this._spawnedPickups.splice(idx, 1);
};

this._clearSpawnedPickups = function () {
    for (let i = this._spawnedPickups.length - 1; i >= 0; i--) {
        this._removePickupAt(i);
    }
};

this._extractTrailingNumber = function (name) {
    if (!name) return null;
    let m = String(name).match(/(\d+)\D*$/);
    if (!m) return null;
    return parseInt(m[1], 10);
};
