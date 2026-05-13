let game;
let ui = {};
let rootParented = false;
let hudBehavior = null;
let prevStartPressed = false;
let warnedNoManager = false;
let startKeyPulse = false;
let keyHandler = null;
let lastW = -1;
let lastH = -1;
let lastScale = -1;
let lastState = "";
let frozenGameOverElapsed = null;
let lastRestartRequestMs = 0;

function formatElapsedTime(totalSeconds) {
    let safe = Math.max(0, Math.floor(totalSeconds || 0));
    let mm = Math.floor(safe / 60);
    let ss = safe % 60;
    return ("0" + mm).slice(-2) + ":" + ("0" + ss).slice(-2);
}

function findObjectByName(name) {
    if (game && game.scene && game.scene.getObjectByName) return game.scene.getObjectByName(name);
    if (game && game.scene && game.scene._internal && game.scene._internal.three && game.scene._internal.three.getObjectByName) {
        return game.scene._internal.three.getObjectByName(name);
    }
    return null;
}

function getViewport() {
    let renderer = game && game.renderer ? game.renderer : null;
    if (renderer && renderer.getSize) {
        let size = renderer.getSize(new THREE.Vector2());
        return { w: Math.max(1, Math.floor(size.x)), h: Math.max(1, Math.floor(size.y)) };
    }
    return {
        w: Math.max(1, (typeof window !== "undefined" ? window.innerWidth : 1024) || 1024),
        h: Math.max(1, (typeof window !== "undefined" ? window.innerHeight : 512) || 512)
    };
}

function ensureRootParented(self) {
    if (!ui.root) return false;
    if (self && self.gameObject && self.gameObject.uuid) {
        let owner = self.erth.store.get("mario.hudOwner");
        if (!owner) {
            self.erth.store.set("mario.hudOwner", self.gameObject.uuid);
        } else if (owner !== self.gameObject.uuid) {
            ui.root.setProperties({ visibility: "hidden" });
            return false;
        }
    }
    // Never attach HUD to gameplay camera; that can alter camera behavior.
    let desiredCamera = (game && game.uiCamera) ? game.uiCamera : null;
    if (!desiredCamera) return false;
    if (!rootParented || ui.root.parent !== desiredCamera) {
        desiredCamera.add(ui.root);
        rootParented = true;
    }
    ui.root.setProperties({ visibility: "visible" });
    return true;
}

function requestStartOrRestart() {
    if (!hudBehavior || !hudBehavior.erth || !hudBehavior.erth.store) return;
    let now = Date.now();
    if (now - lastRestartRequestMs < 450) return;
    lastRestartRequestMs = now;
    hudBehavior.erth.store.set("mario.startPulse", true);
    let managers = [];
    let seen = [];
    let addManagers = function (list) {
        for (let i = 0; i < list.length; i++) {
            if (seen.indexOf(list[i]) >= 0) continue;
            seen.push(list[i]);
            managers.push(list[i]);
        }
    };
    addManagers(hudBehavior.erth.behaviors.findAll("mario5.game") || []);
    addManagers(hudBehavior.erth.behaviors.findAll("game") || []);
    addManagers(hudBehavior.erth.behaviors.findAll("mario5.gameManager") || []);
    addManagers(hudBehavior.erth.behaviors.findAll("gameManager") || []);
    for (let i = 0; i < managers.length; i++) {
        managers[i].onEvent("startGame", {});
    }
    if (managers.length > 0) return;

    // Fallback path when no game-manager behavior is discoverable.
    // Ensures restart button / any-key always performs a full reset.
    let store = hudBehavior.erth.store;
    let fullTime = 400;
    let currentLevelTime = store.get("mario.timeLeft");
    if (typeof currentLevelTime === "number" && isFinite(currentLevelTime) && currentLevelTime > 30) {
        fullTime = currentLevelTime;
    }
    store.set("mario.state", "idle");
    store.set("mario.startRequested", false);
    store.set("mario.startPulse", false);
    store.set("mario.gameOverReason", "");
    store.set("mario.invincible", false);
    store.set("mario.marioState", "small");
    store.set("mario.score", 0);
    store.set("mario.coins", 0);
    store.set("mario.enemyKills", 0);
    store.set("mario.timeElapsed", 0);
    store.set("mario.timeLeft", fullTime);
    store.set("mario.restartSeq", (store.get("mario.restartSeq") || 0) + 1);

    let dispatchReset = function (ids, eventName) {
        let list = [];
        let used = [];
        for (let i = 0; i < ids.length; i++) {
            let found = hudBehavior.erth.behaviors.findAll(ids[i]) || [];
            for (let j = 0; j < found.length; j++) {
                if (used.indexOf(found[j]) >= 0) continue;
                used.push(found[j]);
                list.push(found[j]);
            }
        }
        for (let k = 0; k < list.length; k++) {
            list[k].onEvent(eventName, {});
        }
        return list.length;
    };

    let players = dispatchReset(["mario5.player", "player"], "respawn");
    let enemies = dispatchReset(["mario5.enemy", "enemy"], "reset");
    let blocks = dispatchReset(["mario5.block", "block"], "reset");
    let coins = dispatchReset(["mario5.coin", "coin"], "reset");
    let powerups = dispatchReset(["mario5.powerUp", "powerUp"], "reset");
    // No hard page reload: use store restart sequence for in-game reset handlers.
}

function buildUi(self) {
    ui.root = new UIKit.Fullscreen(game.renderer, {
        pointerEvents: "auto",
        renderOrder: 9999,
        visibility: "visible"
    });
    UIKitPointerEvents.initialize(game);
    UIKitPointerEvents.registerRoot(ui.root);

    ui.panel = new UIKit.Container({
        positionType: "absolute",
        pointerEvents: "none",
        backgroundColor: "rgba(10, 14, 26, 0.62)",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.14)",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-start"
    });
    ui.root.add(ui.panel);

    ui.coinsText = new UIKit.Text({
        text: "Coins: 0",
        color: "#ffd700",
        fontWeight: "bold",
        fontSize: 19,
        positionType: "relative",
        visibility: "visible"
    });
    ui.timeText = new UIKit.Text({
        text: "Time: 00:00",
        color: "#ffffff",
        fontWeight: "bold",
        fontSize: 19,
        positionType: "relative",
        visibility: "visible"
    });
    ui.enemyText = new UIKit.Text({
        text: "Enemies Killed: 0",
        color: "#ff9f43",
        fontWeight: "bold",
        fontSize: 19,
        positionType: "relative",
        visibility: "visible"
    });
    ui.panel.add(ui.timeText);
    ui.panel.add(ui.coinsText);
    ui.panel.add(ui.enemyText);

    ui.idleBanner = new UIKit.Container({
        positionType: "absolute",
        pointerEvents: "none",
        backgroundColor: "rgba(0, 0, 0, 0.25)",
        visibility: "hidden"
    });
    ui.root.add(ui.idleBanner);

    ui.idleText = new UIKit.Text({
        text: "PRESS ENTER OR SPACE TO START",
        color: "#ffffff",
        fontWeight: "bold",
        fontSize: 11,
        textAlign: "center",
        width: "100%",
        positionType: "absolute",
        visibility: "visible",
        whiteSpace: "nowrap"
    });
    ui.idleBanner.add(ui.idleText);

    ui.gameOverCard = new UIKit.Container({
        positionType: "absolute",
        pointerEvents: "auto",
        backgroundColor: "rgba(0, 0, 0, 0.68)",
        borderWidth: 2,
        borderColor: "rgba(255, 255, 255, 0.22)",
        visibility: "hidden"
    });
    ui.root.add(ui.gameOverCard);

    ui.gameOverTitle = new UIKit.Text({ color: "#ff6666", fontWeight: "bold", fontSize: 42, textAlign: "center", width: "100%", positionType: "absolute", visibility: "visible" });
    ui.gameOverTime = new UIKit.Text({ color: "#ffffff", fontWeight: "bold", fontSize: 20, textAlign: "center", width: "100%", positionType: "absolute", visibility: "visible" });
    ui.gameOverScore = new UIKit.Text({ color: "#ffffff", fontWeight: "bold", fontSize: 34, textAlign: "center", width: "100%", positionType: "absolute", visibility: "visible" });
    ui.gameOverCoins = new UIKit.Text({ color: "#ffd700", fontWeight: "bold", fontSize: 20, textAlign: "center", width: "100%", positionType: "absolute", visibility: "visible" });
    ui.gameOverEnemies = new UIKit.Text({ color: "#ff9f43", fontWeight: "bold", fontSize: 20, textAlign: "center", width: "100%", positionType: "absolute", visibility: "visible" });
    ui.gameOverCard.add(ui.gameOverTitle);
    ui.gameOverCard.add(ui.gameOverTime);
    ui.gameOverCard.add(ui.gameOverScore);
    ui.gameOverCard.add(ui.gameOverCoins);
    ui.gameOverCard.add(ui.gameOverEnemies);

    ui.restartButton = new UIKit.Container({
        positionType: "absolute",
        backgroundColor: "rgba(255, 255, 255, 0.10)",
        borderWidth: 2,
        borderColor: "rgba(255, 255, 255, 0.34)",
        pointerEvents: "auto",
        cursor: "pointer",
        onClick: function(e) {
            if (e && e.stopPropagation) e.stopPropagation();
            requestStartOrRestart();
        }
    });
    ui.gameOverCard.add(ui.restartButton);

    ui.restartText = new UIKit.Text({
        text: "RESTART",
        color: "#ffffff",
        fontWeight: "bold",
        fontSize: 18,
        textAlign: "center",
        width: "100%",
        positionType: "absolute",
        visibility: "visible"
    });
    ui.restartButton.add(ui.restartText);

    ui.restartHint = new UIKit.Text({
        text: "",
        color: "#cccccc",
        fontWeight: "bold",
        fontSize: 12,
        textAlign: "center",
        width: "100%",
        positionType: "absolute",
        visibility: "visible"
    });
    ui.gameOverCard.add(ui.restartHint);

    ui.levelCompleteText = new UIKit.Text({
        text: "LEVEL COMPLETE!",
        color: "#66ff66",
        fontWeight: "bold",
        fontSize: 64,
        textAlign: "center",
        positionType: "absolute",
        visibility: "hidden"
    });
    ui.root.add(ui.levelCompleteText);
}

function applyLayout(scale) {
    if (!ui.root) return;
    let vp = getViewport();
    let w = vp.w;
    let h = vp.h;
    if (w === lastW && h === lastH && scale === lastScale) return;
    lastW = w;
    lastH = h;
    lastScale = scale;

    let sx = w / 1024;
    let sy = h / 512;
    let scx = sx * scale;
    let scy = sy * scale;

    let panelW = 176 * scx;
    let panelH = 72 * scy;
    ui.panel.setProperties({
        positionLeft: 20 * scx,
        positionTop: 18 * scy,
        width: panelW,
        height: panelH,
        borderWidth: Math.max(1, 1.5 * scy),
        paddingLeft: 8 * scx,
        paddingTop: 4 * scy,
        gap: Math.max(1, 1.5 * scy)
    });
    let hudFont = Math.max(8, 16 * scy);
    ui.coinsText.setProperties({
        positionType: "relative",
        fontSize: hudFont
    });
    ui.timeText.setProperties({
        positionType: "relative",
        fontSize: hudFont
    });
    ui.enemyText.setProperties({
        positionType: "relative",
        fontSize: hudFont
    });

    let startW = w * 0.2448; // 20% smaller from current width.
    let startH = 23 * scy;
    ui.idleBanner.setProperties({
        positionLeft: (w - startW) * 0.5,
        positionTop: h * 0.39,
        width: startW,
        height: startH
    });
    ui.idleText.setProperties({
        positionType: "absolute",
        positionLeft: 0,
        positionTop: (startH * 0.5) - (5.5 * scy),
        fontSize: Math.max(7, 12 * scy)
    });

    // 30% smaller than previous card size.
    let cardW = w * 0.434;
    let cardH = h * 0.392;
    let cardX = (w - cardW) * 0.5;
    let cardY = h * 0.2;
    ui.gameOverCard.setProperties({
        positionLeft: cardX,
        positionTop: cardY,
        width: cardW,
        height: cardH
    });

    let goTitleSize = Math.max(11, 42 * scy);
    let goBodySize = Math.max(9, 20 * scy * 0.75);
    let goBtnTextSize = Math.max(8, 18 * scy * 0.85);
    let goHintSize = Math.max(8, 12 * scy);
    ui.gameOverTitle.setProperties({ positionType: "absolute", positionLeft: 0, positionTop: cardH * 0.10, fontSize: goTitleSize });
    ui.gameOverTime.setProperties({ positionType: "absolute", positionLeft: 0, positionTop: cardH * 0.34, fontSize: goBodySize });
    ui.gameOverCoins.setProperties({ positionType: "absolute", positionLeft: 0, positionTop: cardH * 0.46, fontSize: goBodySize });
    ui.gameOverEnemies.setProperties({ positionType: "absolute", positionLeft: 0, positionTop: cardH * 0.58, fontSize: goBodySize });

    let btnW = cardW * 0.312;
    let btnH = Math.max(14, 25.5 * scy);
    let btnX = cardW * 0.5 - btnW * 0.5;
    let btnY = cardH * 0.67 + (4 * scy);
    ui.restartButton.setProperties({ positionLeft: btnX, positionTop: btnY, width: btnW, height: btnH });
    ui.restartText.setProperties({
        positionType: "absolute",
        positionLeft: 0,
        positionTop: 0,
        width: btnW,
        height: btnH,
        textAlignVertical: "center",
        fontSize: goBtnTextSize
    });
    ui.restartHint.setProperties({ positionType: "absolute", positionLeft: 0, positionTop: cardH * 0.88, fontSize: goHintSize });

    ui.levelCompleteText.setProperties({
        positionLeft: 0,
        positionTop: h * 0.5 - (32 * scy),
        width: w,
        fontSize: Math.max(16, 64 * scy)
    });
}

function setStateVisibility(state) {
    if (state !== "gameOver" && state !== "levelComplete") frozenGameOverElapsed = null;
    lastState = state;
    ui.idleBanner.setProperties({ visibility: state === "idle" ? "visible" : "hidden" });
    ui.gameOverCard.setProperties({ visibility: (state === "gameOver" || state === "levelComplete") ? "visible" : "hidden" });
    ui.gameOverScore.setProperties({ visibility: "hidden" });
    ui.levelCompleteText.setProperties({ visibility: "hidden" });
}

this.init = function(_game) {
    game = _game;
    hudBehavior = this;
    buildUi(this);
    ensureRootParented(this);

    keyHandler = function(e) {
        if (!e || !e.code) return;
        let state = hudBehavior && hudBehavior.erth && hudBehavior.erth.store ? (hudBehavior.erth.store.get("mario.state") || "idle") : "idle";
        if (state === "idle") {
            requestStartOrRestart();
            startKeyPulse = true;
        }
    };
    if (typeof window !== "undefined" && window.addEventListener) {
        window.addEventListener("keydown", keyHandler);
    }
};

this.update = function(deltaTime) {
    if (!ui.root) return;
    UIKitPointerEvents.update(deltaTime || 0.016);
    if (!ensureRootParented(this)) return;

    let state = this.erth.store.get("mario.state") || "idle";
    let coins = this.erth.store.get("mario.coins") || 0;
    let enemyKills = this.erth.store.get("mario.enemyKills") || 0;
    let elapsedRaw = this.erth.store.get("mario.timeElapsed");
    let elapsed = Math.max(0, elapsedRaw || 0);
    let scale = this.getAttribute("hudScale") || 1;
    applyLayout(scale);

    let isEndPopup = state === "gameOver" || state === "levelComplete";
    if (!isEndPopup) frozenGameOverElapsed = null;
    if (isEndPopup && frozenGameOverElapsed === null) frozenGameOverElapsed = elapsed;
    let shownElapsed = isEndPopup ? frozenGameOverElapsed : elapsed;
    ui.timeText.setProperties({ text: "Time: " + formatElapsedTime(shownElapsed) });
    ui.coinsText.setProperties({ text: "Coins: " + coins });
    ui.enemyText.setProperties({ text: "Enemies Killed: " + enemyKills });

    if (isEndPopup) {
        let reason = this.erth.store.get("mario.gameOverReason") || "dead";
        let isFinish = state === "levelComplete" || reason === "finish";
        let blinkOn = Math.floor(Date.now() / 220) % 2 === 0;
        let title = isFinish ? "CONGRATULATIONS" : "YOU DIED";
        let titleColorA = isFinish ? "#66ff66" : "#ff6666";
        let titleColorB = isFinish ? "#b8ffb8" : "#ffb3b3";
        ui.gameOverTitle.setProperties({ text: title, color: blinkOn ? titleColorA : titleColorB });
        ui.gameOverTime.setProperties({ text: "Time: " + formatElapsedTime(shownElapsed) });
        ui.gameOverCoins.setProperties({ text: "Coins: " + coins });
        ui.gameOverEnemies.setProperties({ text: "Enemies Killed: " + enemyKills });
    }

    setStateVisibility(state);

    let im = game && game.inputManager ? game.inputManager : null;
    let startPressed = false;
    if (im) {
        startPressed = !!im.getAction("marioStart")
            || !!im.getAction("marioJump")
            || !!im.getAction("jump")
            || !!im.getAction("primary");
    }
    if (startKeyPulse) {
        startPressed = true;
        startKeyPulse = false;
    }
    if (state === "idle" && startPressed && !prevStartPressed) {
        requestStartOrRestart();
    }
    prevStartPressed = startPressed;
};

this.onStop = function() {
    prevStartPressed = false;
};

this.dispose = function() {
    if (typeof window !== "undefined" && window.removeEventListener && keyHandler) {
        window.removeEventListener("keydown", keyHandler);
    }
    keyHandler = null;
    if (ui.root) {
        try { UIKitPointerEvents.unregisterRoot(ui.root); } catch (_e) {}
        if (ui.root.parent) ui.root.parent.remove(ui.root);
        ui.root.dispose();
    }
    let owner = this.erth && this.erth.store ? this.erth.store.get("mario.hudOwner") : null;
    if (owner && this.gameObject && owner === this.gameObject.uuid) {
        this.erth.store.set("mario.hudOwner", "");
    }
    ui = {};
    hudBehavior = null;
    rootParented = false;
    lastW = -1;
    lastH = -1;
    lastScale = -1;
    lastState = "";
};
