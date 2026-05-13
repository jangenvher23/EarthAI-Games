let game;
let snapshotInterval;
let lastSnapshotBase64 = null;
let snapshotCamera;
let snapshotRenderer;
let zoomLevel = 40;
let target;
let width;
let height;
// Called only once when the behavior is instantiated.
this.init = function (_game) {
    game = _game;
    // Added a hidden snapshot renderer (not attached to DOM).
    // Attaching to DOM will cause flickering on screen ob every snapshot taken.
    // snapshotRenderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true });
    // snapshotRenderer.setSize(window.innerWidth, window.innerHeight);
    width = 1280; //window.innerWidth;
    height = 720; //window.innerHeight;
    target = new THREE.WebGLRenderTarget(width, height);
    target.texture.colorSpace = game.renderer.outputColorSpace;
    zoomLevel = this.attributes.zoomLevel;
};

this.dispose = function () {
    EventBus.instance.unsubscribe("login.success", onLoginSuccess);
    if (snapshotInterval) clearInterval(snapshotInterval);
};

this.onAdded = function () {
    EventBus.instance.subscribe("login.success", onLoginSuccess);
};

this.onRemoved = function () {
    EventBus.instance.unsubscribe("login.success", onLoginSuccess);
    if (snapshotInterval) clearInterval(snapshotInterval);
};

function onLoginSuccess(event, data) {
    if(globalThis.ftueProgress[0] <= 4) return;
    // Position were the same from onStartBehavior (To fetch initial-view of garden for snapshot).
    const { x, y, z } = game.player.userData.startPosition || { x: 0, y: 0, z: 0 };
    
    // Added snapshot camera.
    snapshotCamera = new THREE.PerspectiveCamera(
        zoomLevel,
        1280 / 720,
        0.1,
        1000
    );

    // Position the snapshot camera in front of the farm
    // Look at the farm side view (can be adjust/rotated below..)
    // snapshotCamera.position.set(x * 0.45, y + 10, z + 18);
    // snapshotCamera.lookAt(new THREE.Vector3(x, y, z));

    snapshotCamera.position.set(x * 0.15, y + 12, z);
    snapshotCamera.lookAt(new THREE.Vector3(x, y + 5, z));

    loadUserSnapshot();

    if (snapshotInterval) clearInterval(snapshotInterval);
    snapshotInterval = setInterval(() => {
        snapshotGardenView();
    }, 120000);
    //adjusted to 2 minutes
}

async function takeSnapshot() {
    if (!snapshotCamera || !game?.scene) return null;
    // Render scene into hidden renderer (not the main screen).
    // ++ Convert snapshott to base64 image.
    // snapshotRenderer.render(game.scene, snapshotCamera);

    game.renderer.setRenderTarget(target);
    game.renderer.render(game.scene, snapshotCamera);
    game.renderer.setRenderTarget(null);

    const pixels = await game.renderer.readRenderTargetPixelsAsync(target, 0, 0, width, height);
    const flipY = game.renderer.backend.isWebGLBackend;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    const imageData = ctx.createImageData(width, height);
    
    if (flipY) {
      const rowSize = width * 4;

      for (let y = 0; y < height; y++) {
        const src = (height - 1 - y) * rowSize;
        const dst = y * rowSize;

        imageData.data.set(
          pixels.subarray(src, src + rowSize),
          dst
        );
      }
    } else {
      imageData.data.set(pixels);
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.6);
}

function snapshotGardenView(immediateSave = false) {
    if(globalThis.ftueProgress[0] <= 4) return;
    requestAnimationFrame(async () => {
        lastSnapshotBase64 = await takeSnapshot();
        
        if (lastSnapshotBase64 && globalThis.userModel) {
            if (immediateSave) {
                saveSnapshotToBE(lastSnapshotBase64);
            } else {
                setTimeout(() => {
                    saveSnapshotToBE(lastSnapshotBase64);
                    //loadUserSnapshot();
                }, 5000);
            }
        }
    });
}

function saveSnapshotToBE(imageBase64) {
    if (!globalThis.userModel || !game?.player?.userData?.sendWsMessage) return;
    const userEmail = globalThis.userModel.email;
    const userName = globalThis.userModel.name;
    
    game.player.userData.sendWsMessage("api:snapshot:save", {
        email: userEmail,
        name: userName,
        image: imageBase64
    }, (response) => {
        if (response.success) {
            console.log(">>> GARDEN SNAPSHOT: Saved successfully!");
        } else {
            console.error(">>> Failed to save snapshot:", response.message);
        }
    });
}

function loadUserSnapshot() {
    if (!globalThis.userModel || !game?.player?.userData?.sendWsMessage) return;

    const userEmail = globalThis.userModel.email;
    
    game.player.userData.sendWsMessage("api:snapshot:get", {
        email: userEmail
    }, (response) => {
        if (response.success && response.data && response.data.image) {
            lastSnapshotBase64 = response.data.image;
            console.log(">>> User snapshot successfully loaded!");

            setTimeout(() => {
                EventBus.instance.send("toggle-snapshot", {
                    toggle: true,
                    image: lastSnapshotBase64
                });
            }, 1000);
        } else {
            console.info(">>> GARDEN SNAPSHOT: No existing snapshot found for user");
            lastSnapshotBase64 = null;
        }
    });
}

globalThis.getLastSnapshot = () => lastSnapshotBase64;
globalThis.takeSnapshot = takeSnapshot;
globalThis.snapshotGardenView = snapshotGardenView;
