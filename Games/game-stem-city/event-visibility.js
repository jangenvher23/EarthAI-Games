/*
Event Visibility Toggler
Toggles visibility of objects based on local or global events.

attributes = {
    events: array({
        eventName: string, // The name of the event to listen to
        isGlobal: boolean, // If true, listens on global EventBus. If false, listens on this object (local)
        targetId: string, // Target object UUID or name. Leave empty to target the object this script is attached to
        setVisibility: boolean // Toggle state: true to show, false to hide
    })
}
*/

const script = this;

const defaults = {
    events: []
};

let gameManager = null;
let globalEventTokens = [];

script.init = function(game) {
    gameManager = game;
    const eventsList = script.attributes?.events || defaults.events;

    eventsList.forEach(evtConfig => {
        if (evtConfig.isGlobal && evtConfig.eventName) {
            const token = EventBus.instance.subscribe(evtConfig.eventName, (msg, data) => handleEventTrigger(evtConfig, data));
            globalEventTokens.push({ token, eventName: evtConfig.eventName });
        }
    });
};

script.dispose = function() {
    globalEventTokens.forEach(item => EventBus.instance.unsubscribe(item.token));
    globalEventTokens = [];
    gameManager = null;
};

// Handle local events directed to this object
script.onEvent = function(msg, data) {
    const eventsList = script.attributes?.events || defaults.events;
    
    eventsList.forEach(evtConfig => {
        if (!evtConfig.isGlobal && evtConfig.eventName === msg) {
            handleEventTrigger(evtConfig, data);
        }
    });
};

script.update = function(deltaTime) {
    // Nothing needed on tick
};

function handleEventTrigger(evtConfig, data) {
    let targetObject = script.target;

    // Resolve target object if targetId is provided
    if (evtConfig.targetId && evtConfig.targetId.trim() !== "") {
        targetObject = gameManager.scene.getObjectByProperty('uuid', evtConfig.targetId);
        if (!targetObject) {
            // Fallback to searching by name
            targetObject = gameManager.scene.getObjectByName(evtConfig.targetId);
        }
    }

    if (targetObject) {
        targetObject.visible = !!evtConfig.setVisibility;
        // console.log(`[EventVisibility] Triggered '${evtConfig.eventName}', set visibility of '${targetObject.name}' to ${!!evtConfig.setVisibility}`);
    } else {
        console.warn(`[EventVisibility] Could not find target object '${evtConfig.targetId}' for event '${evtConfig.eventName}'`);
    }
}
