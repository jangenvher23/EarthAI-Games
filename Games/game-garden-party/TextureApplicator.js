let texturePrompt;
let generateTimeout;

let player;
// Called only once when the behavior is instantiated
this.init = function(game) {
    player = game.player;

    texturePrompt = this.attributes.texturePrompt;
    generateTimeout = this.attributes.generateTimeout * 1000;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    document.addEventListener("keyup", onKeyUp);
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    document.removeEventListener("keyup", onKeyUp);
}

function onKeyUp(event) {
    if (globalThis.enabledDebugMode && event.shiftKey && event.code === 'KeyF')
        generateFenceTexture();
    if (globalThis.enabledDebugMode && event.shiftKey && event.code === "KeyG")
        resetFenceTexture();
}

async function generateFenceTexture() {
    const textureLink = await generateImage(texturePrompt);
    if (!textureLink)
        return;

    player.userData.updateFenceTexture(textureLink, "no-color");
}

async function generateImage(prompt) {
    return new Promise((resolve, reject) => {
        player.userData.sendWsMessage("api:aiTexture:create", { prompt: prompt, timeout: generateTimeout }, (response) => {
        if (!response.success)
            resolve(undefined);

        resolve(response.data);
        });
    });
}

function resetFenceTexture() {
    player.userData.updateFenceTexture("default", "no-color");
}