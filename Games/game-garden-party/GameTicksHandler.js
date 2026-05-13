const secondsToTick = 1;
let animationId;

let lastTick = 0;

const gameLoops = new Map();

let camera;
let renderer;

// Called only once when the behavior is instantiated
this.init = function(game) {
    globalThis.gameLoops = gameLoops;
    camera = game.camera;
    renderer = game.renderer;
}

this.onAdded = function() {
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    globalThis.gameLoops.clear();
    stopGameLoop();
}

// Called every frame to update the behavior
this.update = function(deltaTime) {

}

//#region Tick Handling
function gameLoop(timestamp) {
    const now = timestamp / 1000;

    if (now - lastTick >= secondsToTick) {
        lastTick = now;
        for (const value of gameLoops.values())
            value();
    }
    animationId = requestAnimationFrame(gameLoop);
}

function stopGameLoop() {
    cancelAnimationFrame(animationId);
}
//#endregion

animationId = requestAnimationFrame(gameLoop);