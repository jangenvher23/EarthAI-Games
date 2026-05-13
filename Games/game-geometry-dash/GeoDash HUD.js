let game;
let store;
let root = null;
let rootParented = false;
let attemptText = null;
let progressText = null;
let statusText = null;
let hintText = null;
let lastAttempt = "";
let lastProgress = "";
let lastStatus = "";

function parentRootToCamera() {
    if (!root || rootParented || !game || !game.uiCamera) return;
    game.uiCamera.add(root);
    rootParented = true;
}

function setStatus(status) {
    if (!statusText || !hintText) return;
    if (status === "win") {
        statusText.setProperties({text: "Level Complete!", color: 0xf7ff6a, visibility: "visible"});
        hintText.setProperties({text: "Tap or press jump to restart", visibility: "visible"});
        progressText.setProperties({text: "100%"});
        return;
    }
    if (status === "dead") {
        statusText.setProperties({text: "Crashed", color: 0xff8080, visibility: "visible"});
        hintText.setProperties({text: "Retrying...", visibility: "visible"});
        return;
    }
    statusText.setProperties({visibility: "hidden"});
    hintText.setProperties({visibility: "hidden"});
}

this.init = function (_game) {
    game = _game;
    store = this.erth.store;
    UIKitPointerEvents.initialize(game);

    root = new UIKit.Fullscreen(game.renderer, {
        pointerEvents: "none",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "stretch",
        padding: 18, visibility: "visible",
    });

    let topRow = new UIKit.Container({
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        visibility: "visible",
    });

    attemptText = new UIKit.Text({
        text: "Attempt 1",
        fontSize: 26,
        fontWeight: "bold",
        color: 0xffffff, visibility: "visible",
    });

    progressText = new UIKit.Text({
        text: "0%",
        fontSize: 22,
        fontWeight: "bold",
        color: 0xffffff, visibility: "visible",
    });

    topRow.add(attemptText);
    topRow.add(progressText);

    let bottomColumn = new UIKit.Container({
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        height: 120,
        visibility: "visible",
    });

    statusText = new UIKit.Text({
        text: "",
        fontSize: 34,
        fontWeight: "bold",
        color: 0xffffff, visibility: "visible",
    });
    statusText.setProperties({visibility: "hidden"});

    hintText = new UIKit.Text({
        text: "",
        fontSize: 18,
        color: 0xdde6ff, visibility: "visible",
    });
    hintText.setProperties({visibility: "hidden"});

    bottomColumn.add(statusText);
    bottomColumn.add(hintText);

    root.add(topRow);
    root.add(bottomColumn);

    UIKitPointerEvents.registerRoot(root);
    parentRootToCamera();
};

this.update = function (deltaTime) {
    if (!root || !store) return;
    if (!rootParented) parentRootToCamera();

    let attempt = "Attempt " + String(store.get("geodash_attempt") || 1);
    let progress = String(store.get("geodash_progress") || "0%");
    let status = String(store.get("geodash_status") || "playing");

    if (attempt !== lastAttempt && attemptText) {
        attemptText.setProperties({text: attempt});
        lastAttempt = attempt;
    }
    if (progress !== lastProgress && progressText) {
        progressText.setProperties({text: progress});
        lastProgress = progress;
    }
    if (status !== lastStatus) {
        setStatus(status);
        lastStatus = status;
    }

    UIKitPointerEvents.update(deltaTime);
};

this.dispose = function () {
    if (root) {
        UIKitPointerEvents.unregisterRoot(root);
        root.removeFromParent();
        root.dispose();
        root = null;
    }
    attemptText = null;
    progressText = null;
    statusText = null;
    hintText = null;
    lastAttempt = "";
    lastProgress = "";
    lastStatus = "";
    rootParented = false;
    store = null;
    game = null;
    UIKitPointerEvents.deinitialize();
};