// Mario5 - Game Manager
// Attach to an empty object. Manages score, lives, coins, power-ups, and game flow.

let game;
let erth;
const LOG_TAG = "[mario5.game]";
this._log = function() {};
this._state = "idle";
this._score = 0;
this._coins = 0;
this._lives = 3;
this._level = 1;
this._marioState = "small"; // small | big | fire
this._restartTimer = null;
this._comboCount = 0;
this._comboTimer = 0;
this._timeLeft = 400;
this._timeElapsed = 0;
this._enemyKills = 0;
this._warnedNoInput = false;
this._idleAutoStartSeenInput = false;
this._gameOverShownAt = 0;
this._lastGameOverReason = "dead";
this._lastRestartSeq = 0;

this.init = function (_game) {
    game = _game;
    erth = this.erth;
    let behavior = this;
    this._log = function () {
        if (!behavior.getAttribute("debugLogs")) return;
        let args = Array.prototype.slice.call(arguments);
        console.log(LOG_TAG, behavior.gameObject ? behavior.gameObject.name : "?", "·", ...args);
    };
    this._log("init");
};

this.onStart = function () {
    this._lives = this.getAttribute("totalLives") || 3;
    this._level = this.getAttribute("startLevel") || 1;
    this._score = 0;
    this._coins = 0;
    this._marioState = "small";
    this._timeLeft = this.getAttribute("levelTime") || 400;
    this._timeElapsed = 0;
    this._enemyKills = 0;

    this.erth.store.set("mario.state", "idle");
    this.erth.store.set("mario.score", 0);
    this.erth.store.set("mario.coins", 0);
    this.erth.store.set("mario.lives", this._lives);
    this.erth.store.set("mario.level", this._level);
    this.erth.store.set("mario.marioState", "small");
    this.erth.store.set("mario.invincible", false);
    this.erth.store.set("mario.startRequested", false);
    this.erth.store.set("mario.startPulse", false);
    this.erth.store.set("mario.startMessage", "PRESS ENTER OR SPACE TO START");
    this.erth.store.set("mario.timeLeft", this._timeLeft);
    this.erth.store.set("mario.timeElapsed", this._timeElapsed);
    this.erth.store.set("mario.enemyKills", 0);
    if (this.erth.store.get("mario.restartSeq") === undefined || this.erth.store.get("mario.restartSeq") === null) {
        this.erth.store.set("mario.restartSeq", 0);
    }
    this._lastRestartSeq = this.erth.store.get("mario.restartSeq") || 0;
    this._log("onStart", "lives=", this._lives, "level=", this._level);

    let autoStart = this.getAttribute("autoStart");
    if (autoStart === undefined) autoStart = false;
    if (autoStart) {
        this._startGame();
    } else {
        this._state = "idle";
        this.erth.store.set("mario.state", "idle");
    }
};

this.update = function (deltaTime) {
    let restartSeq = this.erth.store.get("mario.restartSeq") || 0;
    if (restartSeq !== this._lastRestartSeq) {
        this._lastRestartSeq = restartSeq;
        this._state = "idle";
        this._score = 0;
        this._coins = 0;
        this._enemyKills = 0;
        this._comboCount = 0;
        this._comboTimer = 0;
        this._timeLeft = this.getAttribute("levelTime") || 400;
        this._timeElapsed = 0;
        this._marioState = "small";
        this.erth.store.set("mario.state", "idle");
        this.erth.store.set("mario.score", 0);
        this.erth.store.set("mario.coins", 0);
        this.erth.store.set("mario.enemyKills", 0);
        this.erth.store.set("mario.timeLeft", this._timeLeft);
        this.erth.store.set("mario.timeElapsed", 0);
        this.erth.store.set("mario.startRequested", false);
        this.erth.store.set("mario.startPulse", false);
        this.erth.store.set("mario.gameOverReason", "");
        this.erth.store.set("mario.marioState", "small");
        this.erth.store.set("mario.invincible", false);
        return;
    }
    if (this._state !== "playing") {
        if (!game || !game.inputManager) {
            if (!this._warnedNoInput) {
                this._warnedNoInput = true;
                console.error("[mario5.game] inputManager is missing; start input may not be detected.");
            }
        } else if (this._state === "idle") {
            // Idle only: movement or jump can start game.
            const im = game.inputManager;
            const hasDirectionalIntent = Math.abs(im.getMotion("forward") || 0) > 0.05 || Math.abs(im.getMotion("lateral") || 0) > 0.05;
            const hasStartIntent = !!im.getAction("marioStart")
                || !!im.getAction("marioJump")
                || !!im.getAction("jump")
                || !!im.getAction("primary");
            if (hasDirectionalIntent || hasStartIntent) {
                this._idleAutoStartSeenInput = true;
                this._startGame();
                return;
            }
        }
        let startPulse = this.erth.store.get("mario.startPulse");
        if (startPulse && (this._state === "idle" || this._state === "gameOver" || this._state === "levelComplete")) {
            this.erth.store.set("mario.startPulse", false);
            this._startGame();
        }
        return;
    }

    // Combo timer decay
    if (this._comboTimer > 0) {
        this._comboTimer -= deltaTime;
        if (this._comboTimer <= 0) {
            this._comboCount = 0;
        }
    }

    // Level timer only ticks while actively playing.
    this._timeLeft -= deltaTime;
    if (this._timeLeft < 0) this._timeLeft = 0;
    this._timeElapsed += deltaTime;
    this.erth.store.set("mario.timeLeft", this._timeLeft);
    this.erth.store.set("mario.timeElapsed", this._timeElapsed);
    if (this._timeLeft <= 0) {
        this._onPlayerDied();
    }
};

this.onEvent = function (msg, data) {
    if (msg === "coinCollected") {
        this._onCoinCollected(data);
    } else if (msg === "enemyStomped" || msg === "enemyKilled") {
        console.error("[mario5.game] enemy defeat event", {
            msg: msg,
            source: data && data.source ? data.source : "unknown",
            state: this._state
        });
        this._onEnemyDefeated(data);
    } else if (msg === "playerDied") {
        this._onPlayerDied();
    } else if (msg === "powerUpCollected") {
        this._onPowerUp(data);
    } else if (msg === "playerDamaged") {
        this._onPlayerDamaged();
    } else if (msg === "blockHit") {
        this._onBlockHit(data);
    } else if (msg === "flagReached") {
        this._onFlagReached(data);
    } else if (msg === "startGame") {
        if (this._state === "idle" || this._state === "gameOver" || this._state === "levelComplete") {
            this._startGame();
        }
    }
};

this._startGame = function () {
    if (this._state === "gameOver" || this._state === "levelComplete") {
        this._lives = this.getAttribute("totalLives") || 3;
        this._score = 0;
        this._coins = 0;
        this._level = this.getAttribute("startLevel") || 1;
        this._marioState = "small";
        this._enemyKills = 0;
        this.erth.store.set("mario.score", 0);
        this.erth.store.set("mario.coins", 0);
        this.erth.store.set("mario.lives", this._lives);
        this.erth.store.set("mario.level", this._level);
        this.erth.store.set("mario.marioState", "small");
        this.erth.store.set("mario.enemyKills", 0);
    }
    this._state = "playing";
    this._comboCount = 0;
    this._comboTimer = 0;
    this._timeLeft = this.getAttribute("levelTime") || 400;
    this._timeElapsed = 0;
    this.erth.store.set("mario.state", "playing");
    this.erth.store.set("mario.startRequested", true);
    this.erth.store.set("mario.startPulse", false);
    this.erth.store.set("mario.timeLeft", this._timeLeft);
    this.erth.store.set("mario.timeElapsed", this._timeElapsed);
    this.erth.store.set("mario.gameOverReason", "");
    console.log("[Mario5] World " + this._level + " - Lives: " + this._lives);
    this._log("startGame", "world=", this._level);

    // Always respawn entities on explicit start to avoid stale dead/player states.
    this._respawnPlayer();
};

this._onCoinCollected = function (data) {
    if (this._state !== "playing") return;
    this._coins += 1;
    this._addScore(200);
    this.erth.store.set("mario.coins", this._coins);

    let coinsPerLife = this.getAttribute("coinsPerLife") || 100;
    if (this._coins >= coinsPerLife) {
        this._coins -= coinsPerLife;
        this._lives += 1;
        this.erth.store.set("mario.coins", this._coins);
        this.erth.store.set("mario.lives", this._lives);
        console.log("[Mario5] 1-UP! Lives: " + this._lives);
    }
};

this._onEnemyDefeated = function (data) {
    if (this._state !== "playing") return;
    // Combo scoring: 100, 200, 400, 800, 1000
    this._comboCount++;
    this._comboTimer = 1.0;
    this._enemyKills += 1;
    this.erth.store.set("mario.enemyKills", this._enemyKills);
    console.error("[mario5.game] enemy kill counted", {
        kills: this._enemyKills,
        source: data && data.source ? data.source : "unknown"
    });
    let comboScores = [100, 200, 400, 800, 1000, 2000, 4000, 8000];
    let idx = Math.min(this._comboCount - 1, comboScores.length - 1);
    this._addScore(comboScores[idx]);
};

this._onPlayerDied = function () {
    if (this._state !== "playing") return;
    this._lives -= 1;
    this._marioState = "small";
    this.erth.store.set("mario.lives", this._lives);
    this.erth.store.set("mario.marioState", "small");

    console.log("[Mario5] Mario died! Lives: " + this._lives + " | Score: " + this._score);

    this._lastGameOverReason = this._lives <= 0 ? "gameover" : "dead";
    this._gameOver();
};

this._onPlayerDamaged = function () {
    if (this._state !== "playing") return;
    if (this._marioState === "small") {
        // Small mario dies
        this._onPlayerDied();
    } else {
        // Big/fire mario shrinks
        this._marioState = "small";
        this.erth.store.set("mario.marioState", "small");
        // Notify player to shrink
        let players = this.erth.behaviors.findAll("mario5.player");
        for (let i = 0; i < players.length; i++) {
            players[i].onEvent("shrink", {});
        }
    }
};

this._onPowerUp = function (data) {
    if (this._state !== "playing") return;
    let type = (data && data.type) || "mushroom";

    if (type === "mushroom" && this._marioState === "small") {
        this._marioState = "big";
        this._addScore(1000);
        this.erth.store.set("mario.marioState", "big");
        let players = this.erth.behaviors.findAll("mario5.player");
        for (let i = 0; i < players.length; i++) {
            players[i].onEvent("grow", {});
        }
    } else if (type === "fireFlower") {
        this._marioState = "fire";
        this._addScore(1000);
        this.erth.store.set("mario.marioState", "fire");
        let players = this.erth.behaviors.findAll("mario5.player");
        for (let i = 0; i < players.length; i++) {
            players[i].onEvent("fireMode", {});
        }
    } else if (type === "star") {
        this._addScore(1000);
        this.erth.store.set("mario.invincible", true);
        let players = this.erth.behaviors.findAll("mario5.player");
        for (let i = 0; i < players.length; i++) {
            players[i].onEvent("starPower", {});
        }
    } else if (type === "oneUp") {
        this._lives += 1;
        this.erth.store.set("mario.lives", this._lives);
        console.log("[Mario5] 1-UP! Lives: " + this._lives);
    }
};

this._onBlockHit = function (data) {
    if (this._state !== "playing") return;
    if (data && data.contents === "coin") {
        this._onCoinCollected({});
    }
};

this._onFlagReached = function (data) {
    if (this._state !== "playing") return;
    this._state = "levelComplete";
    let bonus = (data && data.bonus) ? (parseInt(data.bonus, 10) || 0) : 0;
    if (bonus > 0) this._addScore(bonus);
    this._addScore(5000);
    this.erth.store.set("mario.state", "levelComplete");
    this.erth.store.set("mario.gameOverReason", "finish");
    console.log("[Mario5] Level Complete! Score: " + this._score);
};

this._addScore = function (points) {
    this._score += points;
    this.erth.store.set("mario.score", this._score);
};

this._respawnPlayer = function () {
    this._state = "playing";
    this._timeLeft = this.getAttribute("levelTime") || 400;
    this._timeElapsed = 0;
    this.erth.store.set("mario.state", "playing");
    this.erth.store.set("mario.startRequested", true);
    this.erth.store.set("mario.timeLeft", this._timeLeft);
    this.erth.store.set("mario.timeElapsed", this._timeElapsed);

    let players = this.erth.behaviors.findAll("mario5.player");
    for (let i = 0; i < players.length; i++) {
        players[i].onEvent("respawn", {});
    }

    // Reset enemies
    let enemies = this.erth.behaviors.findAll("mario5.enemy");
    for (let i = 0; i < enemies.length; i++) {
        enemies[i].onEvent("reset", {});
    }

    // Reset blocks
    let blocks = this.erth.behaviors.findAll("mario5.block");
    for (let i = 0; i < blocks.length; i++) {
        blocks[i].onEvent("reset", {});
    }

    // Reset coins
    let coins = this.erth.behaviors.findAll("mario5.coin");
    for (let i = 0; i < coins.length; i++) {
        coins[i].onEvent("reset", {});
    }

    // Reset powerups
    let powerups = this.erth.behaviors.findAll("mario5.powerUp");
    for (let i = 0; i < powerups.length; i++) {
        powerups[i].onEvent("reset", {});
    }

    console.log("[Mario5] Respawned. World " + this._level);
    this._log("respawn", "world=", this._level);
};

this._gameOver = function () {
    this._state = "gameOver";
    this._gameOverShownAt = Date.now();
    this.erth.store.set("mario.state", "gameOver");
    this.erth.store.set("mario.gameOverReason", this._lastGameOverReason);
    console.log("[Mario5] GAME OVER! Final Score: " + this._score);
};

this.onStop = function () {
    this._state = "idle";
    this._log("onStop");
    if (this._restartTimer) {
        clearTimeout(this._restartTimer);
        this._restartTimer = null;
    }
};
