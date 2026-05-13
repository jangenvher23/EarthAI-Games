/*
{
    targetSceneId: string // default scene ID if not provided in the event
}
*/

const script = this;

let gameManager = null;

// Scene load event handler
function handleLoadScene(eventName, data = {}) {
    // Take the scene ID from the event or from the script attributes in the editor
    const sceneId = data.sceneId || script.attributes?.targetSceneId;
    
    if (!sceneId) {
        console.warn('[SceneLoader] No sceneId provided for transition. Set targetSceneId attribute or pass it in data.');
        return;
    }

    console.log(`[SceneLoader] Loading scene: ${sceneId}`);
    
    // Here you can save required state to sessionStorage before transition,
    // for example: sessionStorage.setItem('player_hp', gameManager.health);

    // Remove the page unload warning handler
    window.onbeforeunload = null;
    
    // Hack to bypass the editor unsaved changes check (TopNav.tsx)
    if (gameManager && gameManager.scene && gameManager.scene.userData) {
        // Set the last save time into the future so the editor assumes nothing needs saving
        gameManager.scene.userData.lastSaveTime = Date.now() + 1000;
        gameManager.scene.userData.lastEditTime = Date.now();
    }

    // Hard redirect to load the new scene
    window.location.href = `/play/${sceneId}`;
}

// Bind the function so it preserves context and can be unsubscribed on dispose
const onGlobalLoadScene = handleLoadScene.bind(this);

script.init = function(game) {
    gameManager = game;
    EventBus.instance.subscribe('global:load_scene', onGlobalLoadScene);
};

script.dispose = function() {
    EventBus.instance.unsubscribe('global:load_scene', onGlobalLoadScene);
};

script.onEvent = function(msg, data) {
    // Allows triggers to send a message to this object
    // Example: sendEventToTarget('scene:load', { sceneId: "12345" })
    if (msg === 'scene:load') {
        handleLoadScene(msg, data);
    }
};